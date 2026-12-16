"""Shared action API for short classroom exports and the web station."""
from contextlib import contextmanager
import argparse
import math
import time

import numpy as np

from ..config import load_student_settings
from ..drivers.mock import MockDriver
from ..interpreter import Context, motion_target
from ..kinematics import Kinematics
from ..planner import Planner
from ..safety import Safety, finite, sdk_speed_percent

_PERIOD = .02
_MISSING = object()
POSES = {}


class Arm:
    def __init__(self, driver, settings, *, preview, kin=None, poses=None):
        self.driver = driver
        self.settings = settings
        self.preview = preview
        self.kin = kin if kin is not None else Kinematics()
        self.safety = Safety(self.kin, settings)
        self.planner = Planner(self.kin, self.safety)
        self.context = Context({'poses': POSES if poses is None else poses}, self.kin, driver.read_state, settings)
        self.context.speed = getattr(driver, 'joint_speed', 20)
        self.variables = self.context.vars
        self.deadline = time.monotonic() + (15 if preview else settings.max_runtime)
        self.pure_depth = 0
        self.trace = []

    def checkpoint(self, *, enabled=False, count=True):
        """检查运行时限和执行步数，真机运行时同时检查反馈。"""
        self.context.count += int(count)
        if self.context.count > self.settings.max_iterations * 20:
            raise RuntimeError('程序执行步数超过上限。')
        if time.monotonic() > self.deadline or self.context.elapsed > self.settings.max_runtime:
            raise RuntimeError('程序运行超时。')
        if not self.preview:
            with self.driver.lock:
                self.driver._guard(enabled)
                self.driver.keepalive()

    def _motion_allowed(self):
        if self.pure_depth:
            raise RuntimeError('有返回值的函数只允许计算。')
        self.checkpoint()

    def enable(self):
        """使能关节，准备执行动作。"""
        self._motion_allowed()
        self.safety.feedback(self.driver.read_state().q)
        self.driver.enable()
        deadline = time.monotonic() + 3
        while not self.driver.read_state().enabled:
            self.checkpoint()
            if time.monotonic() > deadline:
                raise RuntimeError('等待六轴或七轴使能反馈超时。')
            time.sleep(_PERIOD)

    def disable(self):
        self._motion_allowed()
        self.driver.hold()
        if not self.preview:
            raise RuntimeError('真机程序内失能需由现场操作员完成。')
        self.driver.disable()

    def set_speed(self, percent):
        """设置后续动作的 SDK 速度档，最高 50%。"""
        self._motion_allowed()
        self.context.speed = sdk_speed_percent(percent)

    def _move(self, op, **params):
        self._motion_allowed()
        if not self.preview:
            self.driver.hold()
        start = self.driver.read_state()
        if not start.enabled:
            raise RuntimeError('运动前需要使能。')
        points = motion_target({'op': op, **params}, self.context, start, self.planner,
                               geometry=not self.preview, sdk_speed=self.context.speed)
        if self.preview:
            duration = (len(points) - 1) * _PERIOD
            if self.context.elapsed + duration > self.settings.max_runtime:
                raise RuntimeError('规划总时长超过设置上限。')
            self.trace.append((op, points[-1].tolist()))
            self.driver.q[:] = points[-1]
            self.driver.target[:] = points[-1]
            self.context.elapsed += duration
            self.checkpoint()
            return
        self.driver.joint_speed = sdk_speed_percent(params.get('speed', self.context.speed))
        started = time.monotonic()
        for point in points[1:]:
            self.checkpoint(enabled=True, count=False)
            measured = self.safety.feedback(self.driver.read_state().q)
            if np.max(np.abs(measured - point)) <= 1e-7:
                continue
            self.planner.check_joint_path(measured, point)
            self.driver.send_joints(point)
            deadline = time.monotonic() + self.settings.arrival_timeout
            while True:
                self.checkpoint(enabled=True, count=False)
                measured = self.safety.feedback(self.driver.read_state().q)
                if np.max(np.abs(measured - point)) <= self.settings.tolerance:
                    break
                if time.monotonic() > deadline:
                    raise RuntimeError('关节到位等待超时。')
                time.sleep(_PERIOD)
        self.context.elapsed += time.monotonic() - started

    def home(self, **options):
        self._move('home', **options)

    def zero(self, **options):
        """按所选机型的零位移动各关节。"""
        self._move('zero', **options)

    def rest(self, **options):
        self._move('rest', **options)

    def move_j(self, target, **options):
        """移动到姿态名或一组关节角。角度单位是度。"""
        key = 'pose' if isinstance(target, (str, dict)) else 'q'
        self._move('movej', **{key: target}, **options)

    def move_joint(self, joint, angle, **options):
        """将指定关节转到 angle 度。关节编号从 1 开始。"""
        self._move('joint', joint=joint, angle=angle, **options)

    def move_joint_by(self, joint, angle, **options):
        """让指定关节在当前角度上再转 angle 度。"""
        self._move('relative_joint', joint=joint, angle=angle, **options)

    def move_j_xyz(self, xyz, **options):
        """基座 XYZ 毫米和可选朝向经逆解后执行关节移动。"""
        self._move('movej_xyz', xyz=xyz, **options)

    def move_linear(self, xyz, **options):
        """沿直线路径移动到 xyz，位置单位是毫米。"""
        self._move('movel', xyz=xyz, **options)

    def move_to_pose_linear(self, pose, **options):
        """沿直线路径移动到指定姿态。"""
        self._move('linear_pose', pose=pose, **options)

    def shift(self, delta, **options):
        """按 delta 的 XYZ 分量平移末端，单位是毫米。"""
        self._move('shift', delta=delta, **options)

    def rotate(self, axis, angle, **options):
        """把末端绕指定轴旋转 angle 度。"""
        self._move('rotate', axis=axis, angle=angle, **options)

    def rotate_quaternion(self, quat, **options):
        """用 [x, y, z, w] 四元数表示末端的相对旋转。"""
        self._move('rotate', quat=quat, **options)

    def gripper(self, width, effort=None):
        """设置夹爪开度 width，单位是毫米。"""
        self._motion_allowed()
        self.checkpoint(enabled=True)
        if not self.driver.read_state().enabled:
            raise RuntimeError('夹爪运动前需要使能。')
        width, effort = self.safety.gripper(width, self.safety.gripper_effort_default() if effort is None else effort)
        self.driver.send_gripper(float(width), float(effort))
        if self.preview:
            self.driver.gripper = float(width)
            self.trace.append(('gripper', [float(width), float(effort)]))
        self.wait(.8)

    def capture_rgbd(self):
        self._motion_allowed()
        if self.context.resources is None:
            raise RuntimeError('RGB-D 需要网页连接原生 MuJoCo 工位。')
        self.context.resources.capture()

    def is_holding(self):
        """原生 MuJoCo 中两指是否同时夹住同一工件。"""
        return self.context.value({'get':'holding'})

    def read_obb(self, color, metric):
        """读取本次采集的 OBB，长度用毫米，长轴角度用度。"""
        return self.context.value({'get': 'obb', 'color': color, 'metric': metric})

    def play_trajectory(self, trajectory_id, times=1, speed=1):
        """按本机轨迹库 ID 回放，倍速受关节速度上限约束。"""
        self._motion_allowed()
        if not self.preview:
            raise RuntimeError('真机轨迹请通过网页工位确认并回放。')
        if not self.driver.read_state().enabled:
            raise RuntimeError('轨迹回放前需要使能机械臂。')
        from backend.block_resources import BlockResources
        from backend.joint_trajectories import JointTrajectories
        action = {'op': 'trajectory', 'trajectory_id': trajectory_id, 'times': times, 'speed': speed}
        resources = BlockResources()
        resources.prepare({'program': [action]}, JointTrajectories(None), self.planner, False)
        for _ in range(times):
            approach, track = resources.paths(self.planner, self.driver.read_state().q, action)
            self.driver.q[:] = self.driver.target[:] = track[-1]
            self.context.elapsed += (len(approach) + len(track) - 2) * _PERIOD
            self.trace.append(('trajectory', track[-1].tolist()))
            self.checkpoint()

    def wait(self, seconds):
        """等待指定秒数后继续。"""
        self._wait(seconds)

    def wait_until(self, condition, timeout):
        """反复检查 condition，超过 timeout 秒仍未满足就停止程序。"""
        self._wait(timeout, condition)

    def _wait(self, seconds, condition=None):
        self._motion_allowed()
        lower, upper = (0, 300) if condition is None else (0, 30)
        if (type(seconds) not in (int, float) or not lower <= seconds <= upper
                or (condition is not None and seconds == 0)):
            raise ValueError('等待时间超出允许范围。')
        if condition is None and self.preview:
            self.context.elapsed += seconds
            self.checkpoint(count=False)
            return
        elapsed = 0.0
        while True:
            self.checkpoint()
            if condition is not None and self.condition(condition):
                return
            if elapsed >= seconds:
                break
            tick = min(seconds - elapsed, _PERIOD)
            if not self.preview:
                time.sleep(tick)
            elapsed = min(seconds, round(elapsed + tick, 12))
            self.context.elapsed += tick
        if condition is not None:
            raise TimeoutError('等待条件超时。')

    def breakpoint(self):
        self._motion_allowed()
        if self.preview:
            return
        self.driver.hold()
        if input('已停在断点。输入 CONTINUE 继续：').strip() != 'CONTINUE':
            raise RuntimeError('程序在断点结束。')
        self.checkpoint()

    def pose_reference(self, name, offset):
        return {'pose': name, 'offset': offset}

    def record_pose(self, name):
        self._motion_allowed()
        state = self.driver.read_state()
        self.context.project['poses'][name] = {'q': list(state.q), 'gripper': state.gripper}

    def at_pose(self, name, tolerance):
        return self.context.value({'get': 'at_pose', 'pose': name, 'tolerance': tolerance})

    def read_joint(self, index):
        return self.context.value({'get': 'joint', 'index': index})

    def read_tcp(self, index):
        return self.context.value({'get': 'ee', 'index': index})

    def read_gripper(self):
        return self.context.value({'get': 'gripper'})

    def read_time(self):
        return self.context.elapsed

    def boolean(self, value):
        return self.context.boolean(value)

    def condition(self, evaluate):
        self.checkpoint()
        previous = self.context._condition_state
        if previous is None:
            self.context._condition_state = self.driver.read_state()
        try:
            return self.boolean(evaluate())
        finally:
            self.context._condition_state = previous

    def calculate(self, op, *args):
        return self.context.calculate(op, args)

    def variable(self, name):
        return self.context.value({'var': name})

    def set_variable(self, name, value):
        self.checkpoint()
        self.variables[name] = value

    def save_variables(self, namespace, names):
        self.variables.update({original: namespace[name] for original, name in names.items() if name in namespace})

    def change_variable(self, name, amount):
        self.set_variable(name, self.variables.get(name, 0) + amount)

    def print_value(self, value):
        self._motion_allowed()
        print(value)

    def list_set(self, items, where, index, mode, value):
        self.checkpoint()
        insert = mode == 'INSERT'
        i = self.context.list_index(items, where, index, insert)
        if insert:
            if len(items) >= 1000:
                raise ValueError('列表最多 1000 项。')
            items.insert(i, value)
        else:
            items[i] = value

    def list_remove(self, items, where, index):
        self.checkpoint()
        items.pop(self.context.list_index(items, where, index))

    def repeat_count(self, count):
        self.checkpoint()
        if type(count) not in (int, float) or count != int(count) or not 0 <= count <= self.settings.max_iterations:
            raise ValueError('循环次数超出范围。')
        return int(count)

    def check_repeat_step(self, index):
        """每次循环开始时检查次数和运行时限。index 从 0 开始。"""
        self.checkpoint()
        if index >= self.settings.max_iterations:
            raise RuntimeError('循环次数超出范围。')

    def repeat(self, count):
        """检查重复次数，并生成从 0 到 count - 1 的序号。"""
        for index in range(self.repeat_count(count)):
            self.check_repeat_step(index)
            yield index

    def inclusive_range(self, start, end, step):
        start, end, step = finite([start, end, step], 3)
        if not step:
            raise ValueError('循环步长不能为零。')
        for i in self.repeat(max(0, math.floor((end - start) / step) + 1)):
            yield float(start + i * step)

    def while_condition(self, evaluate, *, until=False):
        until = self.boolean(until)
        for i in range(self.settings.max_iterations + 1):
            if self.condition(evaluate) == until:
                return
            if i == self.settings.max_iterations:
                raise RuntimeError('条件循环达到次数上限。')
            if not self.pure_depth:
                self._wait(_PERIOD)
            yield i

    def while_step(self, index):
        """检查当前循环轮次，并返回下一轮的序号。"""
        self.check_repeat_step(index)
        if not self.pure_depth:
            self._wait(_PERIOD)
        return index + 1

    @contextmanager
    def function_scope(self, name, parameters, args, *, pure):
        self.checkpoint()
        if len(args) != len(parameters) or self.context.call_depth >= 12:
            raise RuntimeError(f'函数 {name!r} 参数数量错误或调用过深。')
        saved = {key: self.variables.get(key, _MISSING) for key in parameters}
        self.variables.update(zip(parameters, args))
        self.context.call_depth += 1
        self.pure_depth += int(pure)
        try:
            yield
        finally:
            self.context.call_depth -= 1
            self.pure_depth -= int(pure)
            for key, value in saved.items():
                if value is _MISSING:
                    self.variables.pop(key, None)
                else:
                    self.variables[key] = value

    def function_value(self, function, *args):
        self.pure_depth += 1
        try:
            return function(*args)
        finally:
            self.pure_depth -= 1


def preview(run, robot_id, poses, arm_class=Arm):
    """Run a local kinematic rehearsal without opening a CAN device."""
    parser = argparse.ArgumentParser(description='机械臂教学程序 · 本地运动预演')
    parser.add_argument('--preview', action='store_true', help='本地预演（默认）')
    parser.parse_args()
    settings = load_student_settings(robot_id)
    kin = Kinematics(settings.tcp_mm, robot_id=robot_id)
    driver = MockDriver(kin.profile['initial_q'])
    arm = arm_class(driver, settings, preview=True, kin=kin, poses=poses)
    run(arm)
    print(f'预演完成，{len(arm.trace)} 个运动目标，计划时长 {arm.context.elapsed:.2f} s。')
    return arm
