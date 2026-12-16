"""Record joint trajectories from the workbench and replay measured hardware tracks."""

import asyncio
from datetime import datetime
import json
import math
import os
from pathlib import Path
import re
import secrets
import tempfile
import time

import numpy as np

from .config import ROOT
from .interpreter import Context
from .planner import DT
from .safety import ProgramError


SUPPORTED = {'piper': 6, 'piper_x': 6, 'nero': 7, 'midi': 6}
MEASURED = 'joint_feedback'
SIMULATED = 'simulated_joints'
MUJOCO = 'mujoco_joint_feedback'
PERIOD = .01
FRESH_SECONDS = .1
MAX_SAMPLES = 180001
MAX_BYTES = 48 * 1024 * 1024


class JointTrajectories:
    def __init__(self, runtime, folder=None):
        self.rt = runtime
        self.root = Path(folder) if folder is not None else ROOT / '.runtime' / 'joint-trajectories'
        self.capture = None
        self.saving = False
        self.unsaved = None
        self.revision = 0

    def state(self):
        points = self.capture['points'] if self.capture else ()
        duration = points[-1][0] - points[0][0] if len(points) > 1 else 0
        return {'recording': self.capture is not None, 'saving': self.saving,
                'unsaved': self.unsaved is not None, 'sample_count': len(points),
                'sample_hz': round((len(points) - 1) / duration, 2) if duration else 0,
                'revision': self.revision, 'source': self.capture['source'] if self.capture else None}

    @staticmethod
    def _sample(driver, dof):
        state = driver.read_state()
        stamp = state.joint_received_at
        now = time.monotonic()
        if (not state.connected or stamp is None or not 0 <= now - stamp <= FRESH_SECONDS
                or len(state.q) != dof or not all(math.isfinite(q) for q in state.q)):
            raise ProgramError('JOINT_FEEDBACK', '完整关节反馈缺失或超过 100 ms。')
        return state, stamp

    def _source(self):
        rt = self.rt
        if rt.mode == 'sim':
            return SIMULATED, rt.sim
        return MEASURED, rt.hardware

    def _capture_sample(self, source, driver, dof):
        if source == MEASURED:
            state,stamp = self._sample(driver,dof)
            return list(state.q),stamp
        rt = self.rt
        target = rt.interaction.target
        if not rt.busy and target and target['source'] == 'sim':
            angles = target['q']
        else:
            angles = driver.read_state().q
        if len(angles)!=dof or not all(math.isfinite(angle) for angle in angles):
            raise ProgramError('JOINT_FEEDBACK','仿真关节数据无效。')
        return list(angles),time.monotonic()

    @staticmethod
    def name_with_source(name,source):
        base = re.sub(r'(?:\s*[（(](?:仿真|实机|真机|普通仿真|MuJoCo)[）)]\s*)+$','',name).strip()
        if not base:
            raise ProgramError('JOINT_NAME','请输入轨迹名称。')
        return base+('（真机）' if source==MEASURED else '（仿真）')

    def default_name(self,created,source):
        try:
            stamp = datetime.fromisoformat(created).strftime('%m%d%H%M')
        except (TypeError,ValueError):
            return self.name_with_source('关节轨迹 '+str(created),source)
        return self.name_with_source('关节轨迹'+stamp,source)

    def _folder(self, robot):
        if robot not in SUPPORTED:
            raise ProgramError('JOINT_ROBOT', '该机型未开放关节轨迹录制与回放。')
        return self.root / robot

    def _path(self, robot, ident):
        if not isinstance(ident, str) or not re.fullmatch(r'[a-f0-9]{24}', ident):
            raise ProgramError('JOINT_FILE', '轨迹文件标识无效。')
        path = self._folder(robot) / f'{ident}.joint.jsonl'
        if path.is_symlink():
            raise ProgramError('JOINT_FILE', '轨迹路径无效。')
        return path

    @staticmethod
    def _write(path, header, rows):
        path.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile('w', dir=path.parent, encoding='utf-8', delete=False) as stream:
            temporary = Path(stream.name)
            try:
                stream.write(json.dumps(header, ensure_ascii=False, allow_nan=False) + '\n')
                for row in rows:
                    stream.write(json.dumps(row, separators=(',', ':'), allow_nan=False) + '\n')
                stream.flush()
                os.replace(temporary, path)
            finally:
                temporary.unlink(missing_ok=True)

    def _save(self, record):
        points = record['points']
        if len(points) < 2:
            return None
        first = points[0][0]
        duration = points[-1][0] - first
        source = record.get('source',MEASURED)
        header = {'schema': 1, 'id': secrets.token_hex(12), 'robot_id': record['robot'],
                  'dof': SUPPORTED[record['robot']], 'angle_unit': 'deg', 'time_unit': 's',
                  'source': source, 'name': self.default_name(record['created'],source),
                  'created': record['created'], 'sample_count': len(points), 'duration': duration,
                  'sample_hz': (len(points) - 1) / duration}
        self._write(self._path(record['robot'], header['id']), header,
                    ({'t': stamp - first, 'q': q} for stamp, q in points))
        return header

    def start(self,owner,requested_mode=None):
        rt = self.rt
        rt.require_owner(owner)
        self._folder(rt.robot_id)
        source,driver = self._source()
        mode = 'sim' if source==SIMULATED else 'real'
        if requested_mode is not None and requested_mode!=mode:
            raise ProgramError('JOINT_MODE','录制模式已改变，请刷新当前工位状态。')
        if (self.capture or self.saving or self.unsaved or rt.estop or rt.interaction.rehearsing
                or rt.busy):
            raise ProgramError('JOINT_BUSY', '请先结束当前录制、预演或待保存轨迹。')
        if source == MEASURED and rt.robot_id == 'midi':
            raise ProgramError('JOINT_ROBOT','MIDI 的关节轨迹录制仅在普通仿真中开放。')
        if driver is None:
            raise ProgramError('JOINT_FEEDBACK', '录制需要连接真机械臂。')
        q,stamp = self._capture_sample(source,driver,SUPPORTED[rt.robot_id])
        record = {'robot':rt.robot_id, 'driver':driver, 'source':source,
                  'generation':rt.generation, 'owner':owner,
                  'created':datetime.now().astimezone().isoformat(timespec='seconds'),
                  'points':[(stamp,q)]}
        self.capture = record
        record['task'] = asyncio.create_task(self._capture(record, rt.settings.max_runtime))

    async def _capture(self, record, max_runtime):
        loop = asyncio.get_running_loop()
        deadline = loop.time()
        stop_at = deadline + max_runtime
        reason = None
        try:
            while self.capture is record:
                deadline = max(deadline + PERIOD, loop.time())
                await asyncio.sleep(max(0, deadline - loop.time()))
                rt = self.rt
                source,driver = self._source()
                simulated = source != MEASURED
                if (rt.owner != record['owner'] or rt.robot_id != record['robot']
                        or driver is not record['driver'] or source != record['source'] or rt.estop
                        or (simulated and (rt.generation != record['generation'] or rt.interaction.rehearsing))
                        or time.monotonic()-rt.heartbeats.get(record['owner'],-math.inf) > (.8 if simulated else .3)):
                    reason = '控制窗口或工位已变化，录制已停止。'
                    break
                if loop.time() >= stop_at or len(record['points']) >= MAX_SAMPLES:
                    reason = '已达到录制上限。'
                    break
                if simulated and rt.busy:
                    reason = '开始运行程序，示教拖动轨迹录制已停止。'
                    break
                if simulated and (rt.interaction.target is None or rt.interaction.target['source']!='sim'):
                    continue
                q,stamp = self._capture_sample(source,driver,SUPPORTED[record['robot']])
                if simulated and q==record['points'][-1][1]:
                    continue
                last = record['points'][-1][0]
                if stamp < last:
                    reason = '反馈时间戳回退，录制已停止。'
                    break
                if stamp > last:
                    record['points'].append((stamp,q))
        except (ProgramError, OSError, RuntimeError) as error:
            reason = str(error)
        if reason is not None and self.capture is record:
            try:
                saved = await self.stop()
                await self.rt.log(reason + (' 已保存有效采样。' if saved else ' 有效采样不足。'), 'warning')
            except ProgramError as error:
                await self.rt.log(error.msg, 'error')

    async def stop(self):
        if self.saving:
            raise ProgramError('JOINT_BUSY', '轨迹正在保存。')
        record = self.capture or self.unsaved
        if record is None:
            return None
        self.capture = None
        self.saving = True
        try:
            task = record['task']
            if task is not asyncio.current_task() and not task.done():
                task.cancel()
                await asyncio.gather(task, return_exceptions=True)
            saved = await asyncio.to_thread(self._save, record)
            self.unsaved = None
            self.revision += 1
            return saved
        except (RuntimeError, ValueError, OSError) as error:
            self.unsaved = record
            raise ProgramError('JOINT_SAVE', f'保存轨迹失败，可重试。{error}') from error
        finally:
            self.saving = False

    def _header(self, stream, robot, ident):
        header = json.loads(stream.readline(4096))
        if (not isinstance(header, dict) or header.get('schema') != 1 or header.get('id') != ident
                or header.get('robot_id') != robot or header.get('dof') != SUPPORTED[robot]
                or header.get('angle_unit') != 'deg' or header.get('time_unit') != 's'
                or header.get('source') not in (MEASURED,SIMULATED,MUJOCO)):
            raise ValueError('轨迹格式、机型、轴数或单位不匹配。')
        return header

    def list(self, robot):
        result = []
        for path in self._folder(robot).glob('*.joint.jsonl'):
            try:
                if path.is_symlink():
                    continue
                with path.open(encoding='utf-8') as stream:
                    header = self._header(stream,robot,path.name.removesuffix('.joint.jsonl'))
                    try:
                        source = header['source']
                        name = self.name_with_source(header.get('name','关节轨迹'),source)
                        created = header.get('created')
                        if created and name==self.name_with_source('关节轨迹 '+created,source):
                            name = self.default_name(created,source)
                        header['name'] = name
                    except (TypeError,ProgramError):
                        header['name'] = self.name_with_source('关节轨迹',header['source'])
                    result.append(header)
            except (ValueError, OSError):
                continue
        return sorted(result, key=lambda item: item.get('created', ''), reverse=True)

    def rename(self, robot, ident, name):
        if (not isinstance(name, str) or not 1 <= len(name.strip()) <= 80
                or any(ord(char) < 32 for char in name)):
            raise ProgramError('JOINT_NAME', '轨迹名称须为 1～80 个有效字符。')
        path = self._path(robot, ident)
        try:
            with path.open(encoding='utf-8') as stream:
                header = self._header(stream, robot, ident)
                header['name'] = self.name_with_source(name,header['source'])
                self._write(path, header, (json.loads(line) for line in stream))
        except (ValueError, OSError) as error:
            raise ProgramError('JOINT_FILE', f'无法命名轨迹：{error}') from error
        self.revision += 1
        return header

    def delete(self, robot, ident):
        rt = self.rt
        if rt.busy and rt.run.get('trajectory_id') == ident:
            raise ProgramError('JOINT_BUSY', '请先停止这条轨迹的回放。')
        path = self._path(robot, ident)
        try:
            with path.open(encoding='utf-8') as stream:
                self._header(stream, robot, ident)
            path.unlink()
        except FileNotFoundError:
            # Another confirmed deletion may have removed it already.
            pass
        except (OSError, ValueError) as error:
            raise ProgramError('JOINT_FILE', f'无法删除轨迹：{error}') from error
        self.revision += 1

    def load(self, robot, ident, safety, max_runtime):
        path = self._path(robot, ident)
        dof = SUPPORTED[robot]
        try:
            if path.stat().st_size > MAX_BYTES:
                raise ValueError('轨迹文件过大。')
            with path.open(encoding='utf-8') as stream:
                header = self._header(stream, robot, ident)
                points = []
                previous = -1.
                for line in stream:
                    point = json.loads(line)
                    t, q = point['t'], point['q']
                    if (type(t) not in (int, float) or not 0 <= t <= max_runtime or t <= previous
                            or (not points and t != 0) or len(points) >= MAX_SAMPLES
                            or not isinstance(q, list) or len(q) != dof
                            or not all(type(value) in (int, float) and math.isfinite(value) for value in q)):
                        raise ValueError('采样时间或关节角无效。')
                    safety.feedback(q)
                    points.append((t, q))
                    previous = t
            if len(points) != header.get('sample_count') or len(points) < 2:
                raise ValueError('轨迹文件不完整。')
            return header, points
        except (KeyError, TypeError, ValueError, OSError) as error:
            raise ProgramError('JOINT_FILE', f'无法加载轨迹：{error}') from error

    async def launch(self, owner, msg):
        rt = self.rt
        if rt.estop or rt.busy or rt.interaction.rehearsing or self.capture or self.saving:
            raise ProgramError('JOINT_BUSY', '请先停止录制或运行，并确认急停状态。')
        mode = msg.get('mode','real')
        if mode not in ('sim','real') or rt.mode != mode:
            raise ProgramError('JOINT_MODE','请先在页面切换到对应的回放模式。')
        if mode=='real':
            if rt.robot_id=='midi' or rt.hardware is None or not rt.hardware.allow_motion:
                raise ProgramError('MOTION_LOCKED','请先进入已开放运动的真机模式。')
            if msg.get('confirmed') is not True:
                raise ProgramError('CONFIRM_REQUIRED','请确认回放轨迹与现场条件。')
        driver = rt.driver
        token = (rt.robot_id,rt.generation,rt.config_revision)
        authorization_revision = rt.motion_lock.revision
        header,points = await asyncio.to_thread(self.load,rt.robot_id,msg.get('id'),rt.safety,
                                                rt.settings.max_runtime)
        if mode=='real' and header['source']!=MEASURED:
            raise ProgramError('JOINT_SOURCE','真机回放需要真实关节反馈录制的轨迹。')

        def check():
            rt.require_owner(owner)
            if (token!=(rt.robot_id,rt.generation,rt.config_revision)
                    or (mode=='real' and authorization_revision!=rt.motion_lock.revision)
                    or rt.mode!=mode or rt.estop or rt.busy or driver is not rt.driver
                    or self.capture or self.saving or rt.interaction.rehearsing):
                raise ProgramError('CANCELLED','运行准备期间工位或授权状态已变化。')

        check()
        if mode=='real':
            rt._check_contact(owner)
            driver._guard(False)
            rt.motion_lock.consume(owner,rt.robot_id,msg.get('unlock_code'))
        else:
            state = driver.read_state()
            if state.error or not state.connected:
                raise ProgramError('JOINT_FEEDBACK',state.error or '仿真关节反馈不可用。')
            # Hold idle teaching motion while the route to the first sample is built.
            driver.hold()
            start = driver.read_state()
            if start.error:
                raise ProgramError('JOINT_FEEDBACK',start.error)
            approach,trajectory = await asyncio.to_thread(self._simulated_paths,rt.planner,start.q,points)
            check()
            rt.motion_lock.clear()
        rt.interaction.invalidate('开始关节轨迹回放，原目标已失效', clear=True)
        rt.receipts.clear()
        rt.grip_control.ticket = None
        rt.preview = None
        rt.command_q = None
        rt.pause_requested = rt.stop_requested = rt.single_step = False
        rt.in_motion = rt.soft_stop = rt.soft_pause = False
        rt.deadline = time.monotonic() + rt.settings.max_runtime
        duration = points[-1][0] if mode=='real' else (len(approach)+len(trajectory)-2)*DT
        rt.run = {'status':'running','operation':'joint-trajectory','trajectory_id':header['id'],
                  'block':None,'elapsed':0,'cycle':1,'completed':[],'total_duration':duration}
        if mode=='real':
            rt.task = asyncio.create_task(self._replay(driver,header,points))
        else:
            rt.speed_override = rt.actual_override = 1.
            rt.task = asyncio.create_task(self._replay_simulated(driver,approach,trajectory,len(points)))
        await rt.emit({'type': 'run', **rt.run})

    @staticmethod
    def schedule(points, speed, max_velocity):
        q = np.asarray([q for _,q in points])
        times = np.asarray([t for t,_ in points])
        steps = np.max(np.abs(np.diff(q,axis=0)),axis=1)/max_velocity
        return q, np.r_[0.,np.cumsum(np.maximum(np.diff(times) / speed,steps))]

    @staticmethod
    def _simulated_paths(planner,start,points,speed=1.):
        settings = planner.safety.settings
        q, schedule = JointTrajectories.schedule(points, speed, settings.max_velocity)
        approach = planner.joint(start,q[0],settings.speed)
        n = max(1,math.ceil(schedule[-1]/DT))
        if (n+len(approach)-1)*DT>settings.max_runtime:
            raise ProgramError('RUNTIME_LIMIT','到达首点和回放轨迹的总时长超过运行上限。')
        timestamps = np.minimum(np.arange(n+1)*DT,schedule[-1])
        trajectory = np.column_stack([np.interp(timestamps,schedule,axis) for axis in q.T])
        return approach,trajectory

    async def _replay_simulated(self,driver,approach,trajectory,count):
        rt = self.rt
        ctx = Context({'schema':1,'program':[]},rt.kin,driver.read_state,rt.settings)
        try:
            await rt.checkpoint()
            driver.enable()
            await rt.move(approach,ctx)
            await rt.move(trajectory,ctx)
            rt.run['status'] = 'completed'
            await rt.log(f'仿真关节轨迹回放完成，共 {count} 个原始记录点。')
        except asyncio.CancelledError:
            raise
        except Exception as error:
            rt.run['status'] = 'error'
            failure = error if isinstance(error,ProgramError) else ProgramError('JOINT_PLAY',str(error))
            await rt.emit(failure.payload())
            await rt.log(failure.msg,'error')
        finally:
            rt.in_motion = False
            if not rt.stop_requested:
                driver.hold()
            await rt.emit({'type':'run',**rt.run})

    async def _arrival(self, driver, q, issued, dof):
        rt = self.rt
        end = time.monotonic() + rt.settings.arrival_timeout
        while True:
            await rt.checkpoint()
            state, received = self._sample(driver, dof)
            driver._guard()
            error = max(abs(actual - target) for actual, target in zip(state.q, q))
            if received > issued and error <= rt.settings.tolerance:
                return
            if time.monotonic() >= end:
                raise ProgramError('JOINT_ARRIVAL', '关节目标未在规定时间内到位，回放已停止。')
            await asyncio.sleep(PERIOD)

    async def play_points(self, driver, points, dof):
        rt = self.rt
        first = points[0][1]
        driver.send_joints(first)
        issued = time.monotonic()
        rt.command_q = first
        await self._arrival(driver, first, issued, dof)

        elapsed = rt.run.get('elapsed', 0.)
        last_time = 0.
        for stamp, q in points[1:]:
            # Avoid bursts if scheduling overruns. Preserve each recorded interval.
            due = time.monotonic() + stamp - last_time
            while due > time.monotonic():
                await rt.checkpoint()
                await asyncio.sleep(max(0, min(PERIOD, due - time.monotonic())))
            await rt.checkpoint()
            driver.send_joints(q)
            issued = time.monotonic()
            rt.command_q = q
            rt.run['elapsed'] = elapsed + float(stamp)
            last_time = stamp
        await self._arrival(driver, points[-1][1], issued, dof)

    async def _replay(self, driver, header, points):
        rt = self.rt
        sent = False
        try:
            await rt.checkpoint()
            start, _ = self._sample(driver, header['dof'])
            first = points[0][1]
            rt.safety.feedback(start.q)
            # Validate the approach in joint space. The single first target uses the
            # driver's commissioned firmware speed, which enable() sets.
            count = max(1, math.ceil(max(abs(a - b) for a, b in zip(start.q, first))))
            for q in np.linspace(start.q, first, count + 1):
                rt.safety.feedback(q)
            sent = True
            driver.enable()
            enabled_by = time.monotonic() + min(3., rt.settings.arrival_timeout)
            while not driver.read_state().enabled:
                await rt.checkpoint()
                if time.monotonic() >= enabled_by:
                    raise ProgramError('ENABLE_TIMEOUT', '回放使能超时。')
                await asyncio.sleep(PERIOD)
            await rt.checkpoint()
            await self.play_points(driver, points, header['dof'])
            rt.run['status'] = 'completed'
            await rt.log(f'关节轨迹回放完成，发送 {len(points)} 个记录点。')
        except asyncio.CancelledError:
            raise
        except Exception as error:
            rt.run['status'] = 'error'
            failure = error if isinstance(error, ProgramError) else ProgramError('JOINT_PLAY', str(error))
            await rt.emit(failure.payload())
            await rt.log(failure.msg, 'error')
        finally:
            if sent and not rt.stop_requested:
                try:
                    driver.hold()
                except Exception as error:
                    rt.run['status'] = 'error'
                    await rt.log(f'保持位置失败：{error}。请核对现场状态。', 'error')
            await rt.emit({'type': 'run', **rt.run})
