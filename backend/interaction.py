"""Virtual teaching goals. Editing/planning never writes to an arm driver."""
import asyncio
import copy
import secrets
import time

import numpy as np
from scipy.spatial.transform import Rotation

from .drivers.mock import MockDriver
from .interpreter import digest
from .planner import DT
from .safety import ProgramError, finite
from .kinematics import (DRAG_IK_BUDGET, RELEASE_IK_BUDGET, TEACHING_RATE_DEG_S,
                         TEACHING_MAX_JOINT_STEP_DEG, pose_delta, teaching_joint_window, teaching_waypoint)


class Interaction:
    def __init__(self, runtime):
        self.rt = runtime
        self.target = None
        self.plan = None
        self.qs = None
        self.sdk_path = None
        self.epoch = 0
        self.pending = None
        self.worker = None
        self.last_solution_time = 0
        self.rehearsal = None
        self.receipt_time = None
        self.target_config = None
        self.plan_config = None
        self.plan_owner = None

    def config_key(self):
        return (self.rt.config_revision, digest({}, self.rt.settings))

    @property
    def rehearsing(self):
        return self.rehearsal is not None and not self.rehearsal.done()

    def invalidate_plan(self):
        if self.rt.motion_lock.unlocked(self.rt.owner,self.rt.robot_id):
            self.rt.motion_lock.clear()
        if self.plan is not None:
            self.plan['status'] = 'invalid'
        self.receipt_time = None
        self.qs = None
        self.sdk_path = None

    def invalidate(self, reason, clear=False):
        # Do not cancel to_thread's awaiter: its bounded worker must finish before
        # another solve starts. Its cancellation predicate observes this epoch.
        self.epoch += 1
        self.pending = None
        self.invalidate_plan()
        if self.target is not None:
            self.target['status'] = 'invalid'
            self.target['reason'] = reason
        if clear:
            self.target = None
            self.plan = None

    async def close(self):
        self.invalidate('交互已关闭', clear=True)
        tasks = [t for t in (self.worker, self.rehearsal) if t is not None]
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)

    def state(self):
        plan = None if self.plan is None else {k: v for k, v in self.plan.items() if k != 'trace'}
        return {'target': copy.deepcopy(self.target), 'target_plan': copy.deepcopy(plan)}

    async def emit_target(self):
        await self.rt.emit({'type': 'target_state', 'target': copy.deepcopy(self.target)})

    async def emit_plan(self):
        if self.plan is not None:
            await self.rt.emit({'type': 'target_plan', 'plan': copy.deepcopy(self.plan)})

    def require_edit(self, client):
        self.rt.require_owner(client)
        if self.rt.estop:
            raise ProgramError('ESTOP_ACTIVE', '先解除软件急停，再编辑目标。')
        if self.rt.busy:
            raise ProgramError('RUN_BUSY', '请停止当前执行后再编辑或规划目标。')

    def snapshot(self, source):
        if source not in ('sim', 'real'):
            raise ProgramError('MODE', '目标来源必须是 sim 或 real。')
        if source == 'real':
            if self.rt.hardware is None:
                raise ProgramError('NOT_CONNECTED', '没有真实机械臂反馈。')
            state = copy.deepcopy(self.rt.hardware.read_state())
            if state.gripper_mode not in (None,'width'):
                raise ProgramError('GRIPPER_MODE','夹爪当前未提供宽度模式的毫米反馈，无法同步作业起点。')
            age = state.feedback_age_ms
            if not state.connected or age is None or not np.isfinite(age) or age > 100 or state.error:
                raise ProgramError('FEEDBACK_STALE', state.error or '真实机械臂反馈缺失或已过期。')
        else:
            state = copy.deepcopy(self.rt.sim.read_state())
        self.rt.safety.feedback(state.q)
        self.rt.safety.gripper_feedback(state.gripper)
        return {'q': list(state.q), 'gripper': float(state.gripper)}

    def matches(self, client, target_id, epoch, config):
        return (client == self.rt.owner and not self.rt.estop and self.epoch == epoch
                and self.target is not None and self.target['id'] == target_id
                and config == self.config_key())

    async def begin(self, client, source='auto', *, sync_sim=False, returning_zero=False):
        self.require_edit(client)
        if source == 'auto':
            source = 'real' if self.rt.mode in ('observe', 'real') else 'sim'
        start = self.snapshot(source)
        if sync_sim:
            if source!='real' or self.rt.mode!='sim' or self.rehearsing:
                raise ProgramError('SIM_IDLE_ONLY','请在仿真空闲时同步真机起点。')
            self.rt.sync_sim_start(start)
        goal = start['q']
        if returning_zero:
            goal=self.rt.safety.feedback(self.rt.planner.zero_goal(start['q'],exact=source=='sim')).tolist()
        self.invalidate('已创建新目标', clear=True)
        self.target_config = self.config_key()
        pose = self.rt.kin.fk(goal)
        self.last_solution_time = time.monotonic()
        self.target = {'id': secrets.token_hex(12), 'source': source, 'start': start,
                       'seq': 0, 'solved_seq': 0, 'solution_seq': 0, 'continuation_step': 0, 'continuation_seq': 0, 'status': 'valid',
                       'q': list(goal), 'gripper': start['gripper'],
                       'xyz': (pose[:3, 3] * 1000).tolist(),
                       'quat': Rotation.from_matrix(pose[:3, :3]).as_quat().tolist(),
                       'ee': self.rt.kin.pose(goal)}
        self.update_elbow()
        await self.emit_target()

    def update_elbow(self):
        if self.target is None or self.rt.kin.dof!=7:return
        try:
            geometry=self.rt.kin.elbow_geometry(self.target['q'])
            self.target['elbow']=geometry;self.target['elbow_angle']=geometry['angle']
        except ProgramError:
            self.target['elbow']=None;self.target.pop('elbow_angle',None)

    async def clear(self, client):
        self.rt.require_owner(client)
        self.invalidate('虚拟目标已清除', clear=True)
        await self.emit_target()

    def get_target(self, target_id):
        if self.target is None or self.target['id'] != target_id:
            raise ProgramError('TARGET_STALE', '目标已失效，请重新开始示教。')
        if self.target_config != self.config_key():
            raise ProgramError('TARGET_STALE', '安全设置或模型已改变，请重新创建目标。')
        return self.target

    async def update(self, client, msg, joints=False, elbow=False):
        self.require_edit(client)
        target = self.get_target(msg.get('target_id'))
        seq = msg.get('seq')
        if isinstance(seq, bool) or not isinstance(seq, int) or not 0 <= seq < 2**53:
            raise ProgramError('TARGET_SEQUENCE', '目标序号必须是非负整数。')
        if seq <= target['seq']:
            return  # Out-of-order packets cannot move the goal backwards.
        phase = msg.get('phase', 'release')
        if phase not in ('drag', 'release'):
            raise ProgramError('TARGET_PHASE', '目标阶段必须是 drag 或 release。')
        elbow_angle=None
        if elbow:
            if self.rt.kin.dof!=7:raise ProgramError('ELBOW_MODEL','此型号没有七轴冗余肘部手柄。')
            elbow_angle=float(finite([msg.get('angle')],1)[0])
            pose=np.eye(4);pose[:3,3]=np.array(target['xyz'])/1000;pose[:3,:3]=Rotation.from_quat(target['quat']).as_matrix();q=None
            xyz=list(target['xyz']);quat=list(target['quat'])
        elif joints:
            q = finite(msg.get('q'), self.rt.kin.dof)
            pose = self.rt.kin.fk(q)
            xyz = (pose[:3, 3] * 1000).tolist()
            quat = Rotation.from_matrix(pose[:3, :3]).as_quat().tolist()
        else:
            xyz = finite(msg.get('xyz'), 3).tolist()
            quat = finite(msg.get('quat'), 4)
            norm = np.linalg.norm(quat)
            if norm < 1e-6 or not np.isfinite(norm):
                raise ProgramError('INVALID_POSE', '末端朝向无效。')
            quat = (quat / norm).tolist()
            pose = np.eye(4)
            pose[:3, 3] = np.array(xyz) / 1000
            pose[:3, :3] = Rotation.from_quat(quat).as_matrix()
            q = None
        self.invalidate_plan()
        target.update(seq=seq, status='solving', xyz=xyz, quat=quat)
        target.pop('reason', None)
        self.pending = (client, target['id'], self.epoch, self.target_config, seq, pose, q, phase, elbow_angle)
        if self.worker is None or self.worker.done():
            self.worker = asyncio.create_task(self.solve_pending())
        await self.emit_target()

    async def solve_pending(self):
        while self.pending is not None:
            request = self.pending
            self.pending = None
            await self.solve_request(*request)

    async def solve_request(self, client, target_id, epoch, config, seq, pose, absolute_q, phase, elbow_angle):
        cancelled = lambda: not self.matches(client, target_id, epoch, config)
        superseded = lambda: self.target is None or self.target['seq'] > seq
        if cancelled():return
        kin,safety=self.rt.kin,self.rt.safety
        kind='joints' if absolute_q is not None else 'elbow' if elbow_angle is not None else 'pose'
        started=time.perf_counter()
        try:
            if kind=='pose':safety.workspace(pose[:3,3]*1000)
            # Each published step is a verified configuration. An intermediate
            # TCP is never a receipt for the requested final marker.
            for _ in range(512):
                target=self.target
                seed=np.array(target['q'],dtype=float)
                reached=True
                if kind=='pose':
                    current=kin.fk(seed)
                    waypoint,reached=teaching_waypoint(current,pose)
                    deadline=time.perf_counter()+(DRAG_IK_BUDGET if phase=='drag' else RELEASE_IK_BUDGET)
                    # Coalesced mouse events can be far apart on a low-FPS
                    # client. Try smaller Cartesian waypoints on the same branch.
                    for refinement in range(4):
                        limit=teaching_joint_window(current,waypoint)
                        try:
                            q=await asyncio.to_thread(kin.ik,waypoint,seed,
                                    robust=True,cancelled=cancelled,superseded=superseded,phase=phase,deadline=deadline)
                            break
                        except ProgramError as exc:
                            translation,rotation=pose_delta(current,waypoint)
                            if (exc.code!='IK_CONTINUITY' or refinement==3 or superseded() or
                                    (np.linalg.norm(translation)<=.002 and np.linalg.norm(rotation)<=np.deg2rad(1.25))):
                                raise
                            waypoint=waypoint.copy()
                            waypoint[:3,3]=current[:3,3]+translation/2
                            waypoint[:3,:3]=Rotation.from_rotvec(rotation/2).as_matrix()@current[:3,:3]
                            reached=False
                elif kind=='elbow':
                    current_angle=kin.elbow_geometry(seed)['angle']
                    change=(elbow_angle-current_angle+180)%360-180
                    step=np.clip(change,-3.,3.)
                    reached=abs(change)<=3.
                    limit=min(TEACHING_MAX_JOINT_STEP_DEG,.65+2.2*abs(step))
                    q=await asyncio.to_thread(kin.elbow_ik,pose,seed,current_angle+step,
                                cancelled=cancelled,joint_window=limit,
                                deadline=time.perf_counter()+(.06 if phase=='drag' else .15))
                else:
                    q=absolute_q
                if cancelled():return
                delta=float(np.max(np.abs(q-seed)))
                if kind!='joints' and delta>limit+1e-7:
                    raise ProgramError('IK_CONTINUITY','新解超出相邻关节步长，已保留最近姿态。')
                if kind=='pose':
                    q=safety.path_sample(q,seed)
                else:
                    held=np.flatnonzero(np.abs(q-seed)<1e-7).tolist()
                    q=safety.partial_joints(q,seed,held)
                if kind!='joints':
                    delay=self.last_solution_time+delta/TEACHING_RATE_DEG_S-time.monotonic()
                    if delay>0:await asyncio.sleep(delay)
                    if cancelled():return
                self.last_solution_time=time.monotonic()
                # Keep a newly edited point in a pre-existing margin visible
                # without treating it as an executable endpoint. Unchanged axes
                # at the captured boundary already follow partial_joints rules.
                moved=np.abs(q-np.asarray(target['start']['q']))>1e-7
                margin_axes=np.flatnonzero(moved & ((q<safety.lower-1e-5)|(q>safety.upper+1e-5)))+1
                target.update(q=q.tolist(),ee=kin.pose(q),input_kind=kind,boundary_axes=margin_axes.tolist(),
                              continuation_step=target['continuation_step']+1,continuation_seq=seq,
                              solve_ms=(time.perf_counter()-started)*1000)
                self.update_elbow()
                if reached:
                    target.update(solved_seq=seq,solution_seq=seq)
                    if not superseded():target.update(status='valid')
                driver = self.rt.vision
                if (driver and target['source']=='sim'
                        and not superseded() and not self.rt.busy
                        and not self.rt.command_lock.locked() and not margin_axes.size):
                    driver.enable()
                    driver.send_joints(q)
                await self.emit_target()
                if reached or superseded():return
            raise ProgramError('IK_CONTINUITY','连续关节路径过长，请分段调整目标。')
        except ProgramError as exc:
            error=exc
        except Exception as exc:
            error=ProgramError('IK_FAILED',f'目标求解失败：{type(exc).__name__}')
        if not cancelled() and not superseded():
            self.target.update(solved_seq=seq,status='invalid',reason=error.msg,
                               solve_ms=(time.perf_counter()-started)*1000)
            await self.emit_target()

    async def prepare(self, client, msg, *, returning_zero=False):
        self.require_edit(client)
        target = self.get_target(msg.get('target_id'))
        seq = msg.get('seq')
        if (isinstance(seq, bool) or not isinstance(seq, int)
                or seq != target['seq'] or target['status'] != 'valid'
                or target['solved_seq'] != seq or target['solution_seq'] != seq):
            raise ProgramError('TARGET_UNSOLVED', '请等待当前目标求解成功后再规划。')
        if target.get('boundary_axes'):
            axes='、'.join(f'J{i}' for i in target['boundary_axes'])
            raise ProgramError('JOINT_LIMIT',f'{axes} 仍在零位限位余量带，请继续向允许范围内拖动后再规划。')
        kind = msg.get('kind', 'joint')
        if kind not in ('joint', 'linear'):
            raise ProgramError('PLAN_KIND', '规划类型必须是 joint 或 linear。')
        speed = finite([msg.get('speed', 100)], 1)[0]
        if not 1 <= speed <= 100:
            raise ProgramError('SPEED_LIMIT', '规划速度需在 1%～100% 之间。')
        target = copy.deepcopy(target)
        epoch, config = self.epoch, self.config_key()
        planner = self.rt.planner
        self.invalidate_plan()
        def build():
            sdk = target['source']=='real'
            scaled_speed = sdk_speed if sdk else float(speed) * planner.safety.settings.speed / 100
            if returning_zero and target['source']=='sim':
                return planner.simulation_zero(target['start']['q'],scaled_speed),None
            if kind == 'linear':
                pose = np.eye(4)
                pose[:3, 3] = np.array(target['xyz']) / 1000
                pose[:3, :3] = Rotation.from_quat(target['quat']).as_matrix()
                if sdk:
                    path=planner.linear(target['start']['q'],pose,geometry=True)
                    return planner.time_linear_path(path,scaled_speed),path
                return planner.linear(target['start']['q'],pose,scaled_speed),None
            held=np.flatnonzero(np.abs(np.asarray(target['q'])-target['start']['q'])<1e-7).tolist()
            samples=planner.joint(target['start']['q'],target['q'],scaled_speed,held_axes=held)
            return samples,samples[[0,-1]] if sdk else None
        sdk_speed=self.rt.sdk_speed
        qs, sdk_path = await asyncio.to_thread(build)
        if (not self.matches(client, target['id'], epoch, config)
                or self.target['seq'] != seq or self.rt.busy):
            raise ProgramError('PLAN_CANCELLED', '规划期间目标或控制状态已改变。')
        qs = np.array(qs, dtype=float, copy=True)
        qs.setflags(write=False)
        if sdk_path is not None:sdk_path.setflags(write=False)
        duration = (len(qs) - 1) * DT
        if duration > self.rt.settings.max_runtime:
            raise ProgramError('RUNTIME_LIMIT', '计划超过允许运行时长。')
        stride = max(1, int(np.ceil(len(qs) / 3000)))
        indices = sorted(set(range(0, len(qs), stride)) | {len(qs) - 1})
        gripper = target['gripper']
        self.plan = {'id': secrets.token_hex(12), 'target_id': target['id'], 'seq': seq,
                     'source': target['source'], 'kind': kind, 'duration': duration,
                     'start': copy.deepcopy(target['start']),
                     'goal': {'q': qs[-1].tolist(), 'gripper': gripper},
                     'ranges': np.array([qs.min(axis=0), qs.max(axis=0)]).T.tolist(),
                     'trace': [{'t': round(i * DT, 6), 'q': qs[i].tolist(),
                                'gripper': gripper, 'block': 'target'} for i in indices],
                     'status': 'ready'}
        if returning_zero:self.plan['purpose']='return_zero'
        self.qs, self.plan_config, self.plan_owner = qs, config, client
        self.sdk_path=sdk_path
        self.receipt_time = None
        await self.emit_plan()

    def get_plan(self, client, plan_id):
        self.rt.require_owner(client)
        if (self.plan is None or self.plan['id'] != plan_id or self.qs is None
                or self.plan['status'] == 'invalid' or client != self.plan_owner
                or self.plan_config != self.config_key() or self.target is None
                or self.target['id'] != self.plan['target_id']
                or self.target['seq'] != self.plan['seq'] or self.rt.estop):
            raise ProgramError('PLAN_STALE', '计划已失效，请重新规划和预演。')
        return self.plan, self.qs

    async def rehearse(self, client, plan_id):
        self.require_edit(client)
        plan, qs = self.get_plan(client, plan_id)
        if self.rehearsing:
            raise ProgramError('RUN_BUSY', '已有独立 Mock 预演，请等待完成或停止。')
        epoch, config = self.epoch, self.config_key()
        self.receipt_time = None
        plan['status'] = 'rehearsing'
        self.rehearsal = asyncio.create_task(self.run_rehearsal(client, plan, qs, epoch, config))
        await self.emit_plan()

    async def run_rehearsal(self, client, plan, qs, epoch, config):
        mock = MockDriver(plan['start']['q'], plan['start']['gripper'])
        mock.enable()
        safety = self.rt.safety
        last_frame = 0.
        last_q = list(plan['start']['q'])
        success = False
        def check():
            if (not self.matches(client, plan['target_id'], epoch, config)
                    or self.plan is not plan or self.qs is not qs
                    or self.target['seq'] != plan['seq']):
                raise asyncio.CancelledError()
        try:
            for index, q in enumerate(qs[1:], 1):
                check()
                state = mock.read_state()
                if plan.get('purpose')=='return_zero' and plan['source']=='sim':
                    safety.feedback(q)
                else:
                    safety.path_sample(q,plan['start']['q'])
                safety.tracking(q, state.q)
                mock.send_joints(q)
                if self.rt.time_scale != 1:
                    mock.advance(DT)
                await asyncio.sleep(DT / self.rt.time_scale)
                last_q = mock.read_state().q
                now = time.monotonic()
                if now - last_frame >= .03:
                    await self.rt.emit({'type': 'target_preview', 'plan_id': plan['id'],
                                        'q': last_q, 'gripper': mock.gripper,
                                        'progress': index / (len(qs) - 1), 'done': False})
                    last_frame = now
            deadline = time.monotonic() + self.rt.settings.arrival_timeout / self.rt.time_scale
            while np.max(np.abs(np.array(mock.read_state().q) - qs[-1])) > self.rt.settings.tolerance:
                check()
                if time.monotonic() > deadline:
                    raise ProgramError('ARRIVAL_TIMEOUT', '独立 Mock 预演未在规定时间内到位。')
                if self.rt.time_scale != 1:
                    mock.advance(DT)
                await asyncio.sleep(DT / self.rt.time_scale)
            check()
            last_q = mock.read_state().q
            self.receipt_time = time.monotonic()
            plan['status'] = 'rehearsed'
            success = True
        except asyncio.CancelledError:
            pass
        except Exception as exc:
            if self.plan is plan:
                self.invalidate_plan()
                await self.rt.emit({'type': 'target_error', 'code': getattr(exc, 'code', 'REHEARSAL_FAILED'),
                                    'msg': str(exc), 'target_id': plan['target_id'], 'seq': plan['seq']})
        finally:
            mock.close()
            if not success and self.plan is plan:
                self.invalidate_plan()
            await self.rt.emit({'type': 'target_preview', 'plan_id': plan['id'], 'q': last_q,
                                'gripper': mock.gripper, 'progress': 1 if success else 0, 'done': True})
            if self.plan is plan:
                await self.emit_plan()
