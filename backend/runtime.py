import asyncio,copy,time,secrets,json
from collections import deque
import numpy as np
from scipy.spatial.transform import Rotation
from .config import load_settings,load_student_settings,Settings,save_student_settings
from .models import robot_profile
from .kinematics import Kinematics,cartesian_drag_step
from .safety import Safety,ProgramError,finite,sdk_speed_percent
from .planner import Planner,simulation_motion_samples
from .interpreter import Context,MOTION_OPS,motion_target,preflight,digest,validate_project,CONDITION_POLL_SECONDS
from .drivers.mock import MockDriver
from .interaction import Interaction
from .classroom import MotionLock, motion_requested
from .gripper_control import GripperControl, station_effort_unit, verify_effort_contract
from .joint_trajectories import JointTrajectories
from .block_resources import BlockResources
from .feedback_view import compare_state

_NO_CONDITION=object()
TCP_DRAG_STEP_INTERVAL=.01
TCP_DRAG_INPUT_TIMEOUT=.3

class Runtime:
    def __init__(self,hardware=None,settings=None,time_scale=1,robot_id='piper'):
        self.profile=robot_profile(robot_id);self.robot_id=robot_id
        self.motion_lock=MotionLock()
        self.settings=settings or (load_settings(robot_id) if motion_requested(hardware) else load_student_settings(robot_id))
        self.hardware=hardware
        self.sdk_speed=getattr(hardware,'joint_speed',20)
        self.reconfigure()
        self.sim=MockDriver(self.profile['initial_q'])
        self._vision_previous=None
        self.hardware_registry={getattr(hardware,'robot_id',robot_id):hardware} if hardware is not None else {}
        self.model_sessions={};self.mode='sim';self.owner=None;self.clients={}
        self.heartbeats={};self.owner_lock=asyncio.Lock();self.command_lock=asyncio.Lock()
        self.task=None;self.broadcaster=None;self.monitor=None;self.run={'status':'idle','block':None,'elapsed':0,'cycle':0}
        self.estop=False;self.pause_requested=False;self.stop_requested=False;self.single_step=False
        self.generation=0;self.receipts={};self.preview=None;self.logs=deque(maxlen=1000);self.time_scale=time_scale
        self.sessions={};self.speed_override=1.;self.actual_override=1.
        self.in_motion=False;self.soft_pause=False;self.soft_stop=False;self.deadline=float('inf')
        self.ghost_target=None
        self.interaction=Interaction(self)
        self.grip_control=GripperControl(self)
        self.joint_trajectories=JointTrajectories(self)
        self.command_q=None;self.gripper_setpoint=None
        self.tcp_drag=None
        self._tcp_drag_started=asyncio.Event()
    def reconfigure(self):
        self.config_revision=getattr(self,'config_revision',0)+1
        self.kin=Kinematics(self.settings.tcp_mm,robot_id=self.robot_id);self.safety=Safety(self.kin,self.settings);self.planner=Planner(self.kin,self.safety,model_zero=not motion_requested(self.hardware))
    async def select_robot(self,client,robot_id):
        self.require_owner(client);profile=robot_profile(robot_id)
        if self.busy or self.interaction.rehearsing:raise ProgramError('RUN_BUSY','请停止程序和预演后切换机械臂。')
        if self.estop:raise ProgramError('ESTOP_ACTIVE','请先明确解除急停，再切换机械臂。')
        if robot_id==self.robot_id:return
        if self.joint_trajectories.capture:
            await self.joint_trajectories.stop()
        # Construct and validate everything before changing the active session.
        previous=self.model_sessions.get(robot_id)
        device=self.hardware_registry.get(robot_id)
        settings=previous['settings'] if previous else (load_settings(robot_id) if motion_requested(device) else load_student_settings(robot_id))
        kin=Kinematics(settings.tcp_mm,robot_id=robot_id);safety=Safety(kin,settings)
        sim=previous['sim'] if previous else MockDriver(profile['initial_q'])
        safety.feedback(sim.read_state().q)
        if self.hardware:self.hardware.hold()
        self.motion_lock.clear();self.generation+=1;self.interaction.invalidate('已切换机械臂',clear=True)
        if self.vision:
            self.set_vision_driver(None)
        self.model_sessions[self.robot_id]={'settings':self.settings,'sim':self.sim}
        self.robot_id=robot_id;self.profile=profile;self.settings=settings;self.kin=kin;self.safety=safety;self.planner=Planner(kin,safety,model_zero=not motion_requested(device))
        self.sim=sim;self.hardware=self.hardware_registry.get(robot_id);self.mode='sim';self.config_revision+=1
        self.sdk_speed=getattr(self.hardware,'joint_speed',20)
        self.grip_control.reset();self.command_q=None;self.gripper_setpoint=None
        self.preview=None;self.ghost_target=None;self.receipts.clear();self.stop_requested=False
        self.run={'status':'idle','block':None,'elapsed':0,'cycle':0}
        await self.emit({'type':'robot_selected','robot_id':robot_id})
        await self.emit(self.state())

    @property
    def vision(self):
        return self.sim if self._vision_previous is not None else None

    def set_vision_driver(self, driver):
        old = self.vision
        if driver:
            if old is None:
                self._vision_previous = self.sim
            self.sim = driver
        elif old is not None:
            self.sim, self._vision_previous = self._vision_previous, None
        if old is not None and old is not driver:
            old.close()
        self.generation += 1
        self.stop_requested = False
        self.pause_requested = False
        self.grip_control.reset()
        self.preview = self.ghost_target = self.command_q = self.gripper_setpoint = None
        self.receipts.clear()
        self.interaction.invalidate('仿真场景已切换', clear=True)
        self.run = {'status':'idle','block':None,'elapsed':0,'cycle':0}

    @property
    def busy(self):return self.task is not None and not self.task.done()
    @property
    def driver(self):return self.hardware if self.mode=='real' else self.sim
    @staticmethod
    def enqueue(item,event):
        # Wake the sender when a result arrives; coalesce only replaceable updates.
        kind=event.get('type')
        if kind=='state':
            item['state']=event
        elif kind in ('target_state','target_preview','target_error'):
            item.setdefault('replaceable',{})[kind]=event
        elif item['queue'].full():
            item['overflow']=True
        else:
            item['queue'].put_nowait(event)
        item['ready'].set()

    async def emit(self,event):
        for item in self.clients.values():
            self.enqueue(item,event)
    async def log(self,msg,level='info'):
        event={'type':'log','t':time.time(),'msg':str(msg)[:2000],'level':level};self.logs.append(event);await self.emit(event)
    def protocol_info(self):
        if self.hardware is not None and hasattr(self.hardware,'protocol_info'):
            return self.hardware.protocol_info()
        return None

    def state(self):
        sim=self.sim.read_state();real=self.hardware.read_state() if self.hardware else None
        display=real if self.mode in ('real','observe') and real else sim
        pose,quat=self.kin.pose(display.q,include_quat=True)
        return {'type':'state','t':time.time(),'robot_id':self.robot_id,'mode':self.mode,'q':display.q,'gripper':display.gripper,'ee':pose,'ee_quat':quat,
            'enabled':display.enabled,'err':display.error,'sim':sim.dict(),'real':real.dict() if real else None,'owner':self.owner,'run':self.run,
            'estop':self.estop,'speed':self.settings.speed*self.speed_override,'sdk_speed':self.sdk_speed,
            'active_sdk_speed':getattr(self.hardware,'joint_speed',self.sdk_speed),
            'motion_allowed':bool(self.hardware and self.hardware.allow_motion),'ghost_target':self.ghost_target,
            'protocol_info':self.protocol_info(),'gripper_command_unit':station_effort_unit(self),'direct_gripper_available':True,
            'direct_gripper_effort_max':self.safety.gripper_effort_limit(),
            'direct_gripper_effort_default':self.safety.gripper_effort_default(),
            'vision':self.vision.scene_state() if self.vision else None,
            'comparison':compare_state(self,sim,real),'gripper_setpoint':self.gripper_setpoint,'gripper_action':self.grip_control.last,
            'motion_unlocked':self.motion_lock.unlocked(self.owner,self.robot_id),'joint_trajectory':self.joint_trajectories.state(),**self.interaction.state()}
    async def start_services(self):
        async def broadcast():
            deadline=asyncio.get_running_loop().time()
            while True:
                await self.emit(self.state());deadline+=.05
                await asyncio.sleep(max(0,deadline-asyncio.get_running_loop().time()))
                if asyncio.get_running_loop().time()-deadline>.1:deadline=asyncio.get_running_loop().time()
        async def watchdog():
            next_check=time.monotonic()
            while True:
                delay=max(0.,next_check-time.monotonic())
                if self.tcp_drag is None:
                    try:
                        await asyncio.wait_for(self._tcp_drag_started.wait(),delay)
                    except asyncio.TimeoutError:
                        pass
                    self._tcp_drag_started.clear()
                else:
                    await asyncio.sleep(delay)
                now=time.monotonic()
                next_check=now+.025
                drag=self.tcp_drag
                if drag:
                    await self.follow_tcp_drag(now)
                    # A browser update can advance between ticks. Schedule from
                    # the latest step and avoid catch-up writes after a stall.
                    if self.tcp_drag is drag:
                        last_step=drag['last_step']
                        next_check=now+TCP_DRAG_STEP_INTERVAL
                        if last_step is not None and now-last_step<TCP_DRAG_STEP_INTERVAL:
                            next_check=last_step+TCP_DRAG_STEP_INTERVAL
                heartbeat_age=time.monotonic()-self.heartbeats.get(self.owner,0)
                missing_heartbeat=heartbeat_age>.3
                # GPU/software rendering can briefly stall the controlling tab. A strictly
                # simulated session has no motor writer. The real-control lease stays at 300 ms.
                virtual_only=self.mode=='sim' and not any(motion_requested(d) for d in self.hardware_registry.values())
                simulation_timeout=.8 if virtual_only else .3
                if self.motion_lock.unlocked(self.owner,self.robot_id) and (missing_heartbeat or not self._has_fresh_feedback(self.motion_station)):
                    self.motion_lock.clear()
                if self.busy and self.mode=='real' and missing_heartbeat:
                    await self.hard_stop('控制心跳中断，已终止真机执行。恢复后须重新预演并解锁。',error=True)
                    continue
                if self.busy and heartbeat_age>simulation_timeout and not self.pause_requested:
                    # Lost owner: immediate hold; no auto-resume on reconnection.
                    if self.run.get('operation')=='vision-grasp':
                        await self.hard_stop('控制心跳中断，已停止视觉抓放。',error=True)
                        continue
                    self.pause_requested=True;self.driver.hold();self.run['status']='paused';await self.log('控制窗口心跳中断，程序已暂停。恢复连接后需明确继续。','warning')
                if self.mode=='real' and self.hardware and self.hardware.halted and self.busy:
                    await self.hard_stop('驱动保护：'+str(self.hardware.halt_reason),error=True)
        self.broadcaster=asyncio.create_task(broadcast());self.monitor=asyncio.create_task(watchdog())
    async def shutdown(self):
        await self.hard_stop('服务正在关闭')
        try:await self.joint_trajectories.stop()
        except ProgramError as error:await self.log(error.msg,'error')
        await self.interaction.close()
        for task in (self.broadcaster,self.monitor):
            if task:task.cancel()
        await asyncio.gather(*(t for t in (self.broadcaster,self.monitor) if t),return_exceptions=True)
        self.sim.close()
        for hardware in self.hardware_registry.values():await asyncio.to_thread(hardware.close)
    def require_owner(self,client):
        if client!=self.owner:raise ProgramError('READ_ONLY','另一窗口拥有控制权。需要控制时请明确接管。')
    async def attach(self,ws,client):
        async with self.owner_lock:
            # A closed tab can leave its id as owner; do not keep a tombstone forever.
            if self.owner is not None and self.owner not in self.clients:self.owner=None
            if self.owner is None:self.owner=client
            self.clients[client]={'ws':ws,'queue':asyncio.Queue(maxsize=256),'ready':asyncio.Event(),'state':None,'overflow':False}
            self.heartbeats[client]=time.monotonic();self.sessions[client]=secrets.token_urlsafe(32)
        await self.emit({'type':'ownership','owner':self.owner})
        return self.sessions[client]
    async def detach(self,client):
        self.clients.pop(client,None);self.sessions.pop(client,None);self.heartbeats.pop(client,None)
        if client==self.owner:
            self.end_tcp_drag()
            self.motion_lock.clear()
            if self.busy and self.mode=='real':
                await self.hard_stop('控制窗口已断开，真机执行已终止。')
            if self.busy and self.run.get('operation')=='vision-grasp':
                await self.hard_stop('控制窗口已断开，视觉抓放已终止。')
            self.interaction.invalidate('控制窗口已断开')
            self.pause_requested=True
            if self.vision:self.vision.hold(stop_gripper=True)
            if self.busy:self.driver.hold();self.run['status']='paused'
            # Keep owner tombstone during paused run; a new tab must explicitly take over, cancelling it.
            if not self.busy:self.owner=next(iter(self.clients),None)
        await self.emit({'type':'ownership','owner':self.owner})
    async def take_over(self,client):
        async with self.owner_lock:
            await self.hard_stop('控制权已切换，旧程序已停止')
            self.owner=client;self.heartbeats[client]=time.monotonic()
            await self.emit({'type':'ownership','owner':client})
    async def hard_stop(self,reason='已停止',error=False):
        self.motion_lock.clear()
        self.generation+=1;self.stop_requested=True;self.receipts.clear();self.grip_control.ticket=None
        self.tcp_drag=None
        self.interaction.invalidate(reason)
        try:
            if self.vision:self.vision.hold(stop_gripper=True)
            else:self.driver.hold()
        except Exception as e:await self.log(f'保持位置命令失败：{e}。请使用实体急停。','error')
        self.sim.set_paused(False)
        task=self.task
        if task and task is not asyncio.current_task() and not task.done():
            task.cancel();await asyncio.gather(task,return_exceptions=True)
        self.run={**self.run,'status':'error' if error else 'stopped'}
        await self.emit({'type':'run',**self.run});await self.log(reason,'error' if error else 'info')
    async def emergency_stop(self):
        self.estop=True
        await self.hard_stop('软件急停已锁存。发送已中止；有新鲜反馈时请求保持位置。物理停止请使用实体急停。')
        for device in self.hardware_registry.values():
            device.halted=True
            if self.driver is not device:
                try:device.hold()
                except Exception as exc:await self.log(f'保持位置请求失败：{exc}，请现场检查实体急停。','error')
        await self.emit({'type':'estop','active':True})
    @property
    def motion_station(self):
        return next((device for device in self.hardware_registry.values() if device.allow_motion),None)

    def _has_fresh_feedback(self,device=None):
        device=self.hardware if device is None else device
        if not device:
            return False
        try:
            state=device.read_state()
            age=state.feedback_age_ms
            return state.connected and not state.error and age is not None and 0<=age<=100
        except (OSError,RuntimeError,ValueError,TypeError):
            return False

    def _check_contact(self,client,device=None):
        if time.monotonic()-self.heartbeats.get(client,-float('inf'))>.3:
            raise ProgramError('LEASE_EXPIRED','当前控制窗口心跳已过期，请重新连接并解锁。')
        if not self._has_fresh_feedback(device):
            raise ProgramError('FEEDBACK_STALE','真机反馈无效或超过 100 ms。')

    def _start_matches(self,observed,expected):
        return (np.max(np.abs(np.asarray(observed['q'])-expected['q']))<=self.settings.tolerance
                and abs(observed['gripper']-expected['gripper'])<=1)

    async def _clear_estop(self,client,code):
        if not self.estop:
            return
        device=self.motion_station
        if device:
            self._check_contact(client,device)
            self.motion_lock.consume(client,self.robot_id,code)
        self.receipts.clear()
        for driver in self.hardware_registry.values():
            driver.clear_halt()
        self.estop=False
        await self.emit({'type':'estop','active':False})

    def _prepare_direct(self):
        """Manual control: clear a stale halt when feedback is healthy, then run the normal guards."""
        hardware=self.hardware
        if hardware is None:raise ProgramError('MOTION_LOCKED','未连接真机。')
        if getattr(hardware,'halted',False) and not hardware.read_state().error:
            hardware.clear_halt()
        hardware._guard(False)

    def end_tcp_drag(self):
        drag=self.tcp_drag
        self.tcp_drag=None
        if drag and drag['driver'] is self.hardware and self.mode=='real':
            self.hardware.hold()

    def tcp_drag_current(self,drag,now):
        return (drag['driver'] is self.hardware and drag['owner']==self.owner
                and drag['generation']==self.generation and drag['revision']==self.config_revision
                and now-drag['last']<=TCP_DRAG_INPUT_TIMEOUT
                and now-drag['started']<=self.settings.max_runtime)

    async def follow_tcp_drag(self,now):
        drag=self.tcp_drag
        if not drag:return
        try:
            if (not self.tcp_drag_current(drag,now) or self.mode!='real'
                    or self.estop or self.busy or self.run['status']=='paused' or self.interaction.rehearsing):
                raise ProgramError('CANCELLED','真机拖动会话已结束，请重新拖动。')
            if self.command_lock.locked():return
            self._check_contact(drag['owner'],drag['driver'])
            drag['driver']._guard(False)
            self.advance_tcp_drag(drag,now)
        except Exception as error:
            try:self.end_tcp_drag()
            except Exception as hold_error:await self.log(f'拖动停止时保持位置失败：{hold_error}。','error')
            message=error.msg if isinstance(error,ProgramError) else f'拖动失败：{error}'
            await self.emit({'type':'tcp_drag_result','drag_id':drag['id'],'error':message})

    async def step_tcp_drag(self,client,msg):
        driver=self.hardware
        if self.mode!='real' or driver is None or not driver.allow_motion:
            raise ProgramError('MOTION_LOCKED','当前服务未开放真机拖动。')
        if self.estop or self.busy or self.run['status']=='paused' or self.interaction.rehearsing:
            raise ProgramError('RUN_BUSY','请在真机空闲且急停已解除时拖动。')
        now=time.monotonic()
        ident=msg.get('drag_id')
        constraint=msg.get('constraint')
        if not isinstance(ident,str) or not 1<=len(ident)<=80 or constraint not in ('position','rotate','locked'):
            raise ProgramError('INVALID_POSE','真机拖动目标无效。')
        xyz=finite(msg.get('xyz'),3)/1000
        orientation=None
        if constraint=='rotate':
            quat=finite(msg.get('quat'),4)
            if np.linalg.norm(quat)<1e-6:
                raise ProgramError('INVALID_POSE','末端朝向无效。')
            orientation=Rotation.from_quat(quat).as_matrix()
        self._check_contact(client,driver)
        driver._guard(False)
        drag=self.tcp_drag
        if msg.get('begin') is True:
            q=self.safety.feedback(driver.read_state().q)
            self.end_tcp_drag()
            drag={'id':ident,'constraint':constraint,'driver':driver,'owner':client,'last':now,'started':now,
                  'command':q,'xyz':xyz,'orientation':orientation,'last_step':None,'reached':False,
                  'generation':self.generation,'revision':self.config_revision,'anchor':self.kin.fk(q)}
            self.tcp_drag=drag
            self._tcp_drag_started.set()
            self.receipts.clear()
            self.grip_control.ticket=None
            self.interaction.invalidate_plan()
        elif (not drag or drag['id']!=ident or drag['constraint']!=constraint
              or not self.tcp_drag_current(drag,now)):
            raise ProgramError('CANCELLED','拖动会话已结束，请重新拖动。')
        else:
            drag['last']=now
            if not np.array_equal(xyz,drag['xyz']) or not np.array_equal(orientation,drag['orientation']):
                drag.update(xyz=xyz,orientation=orientation,reached=False)
        self.advance_tcp_drag(drag,now)
        await self.emit({'type':'tcp_drag_result','drag_id':ident,'reached':drag['reached']})

    def advance_tcp_drag(self,drag,now):
        elapsed=TCP_DRAG_STEP_INTERVAL if drag['last_step'] is None else now-drag['last_step']
        if elapsed<TCP_DRAG_STEP_INTERVAL:return
        drag['last_step']=now
        driver=drag['driver']
        state=driver.read_state()
        q=self.safety.feedback(state.q)
        command=drag['command']
        candidate,reached=cartesian_drag_step(
            self.kin,self.safety,command,drag['xyz'],drag['orientation'],drag['anchor'],drag['constraint'],
            measured=q,lead_limit=3.)
        if np.max(np.abs(candidate-command))>1e-5:
            if not state.enabled:
                if 'enable_at' not in drag:
                    driver.enable()
                    drag['enable_at']=now
                elif now-drag['enable_at']>.8:
                    raise ProgramError('NOT_ENABLED','拖动使能未在 0.8 秒内确认。')
            else:
                driver.send_joints(candidate)
                drag['command']=candidate
        drag['reached']=reached

    async def _ensure_enabled(self):
        hardware=self.hardware
        if hardware.read_state().enabled:return
        hardware.enable()
        deadline=time.monotonic()+.8
        while time.monotonic()<deadline:
            if hardware.read_state().enabled:return
            await asyncio.sleep(.02)
        raise ProgramError('NOT_ENABLED','六轴使能未在 0.8 秒内确认，请重试。')

    def sync_sim_start(self,start):
        # Copy a measured starting pose without calling an actuator.
        if self.vision:raise ProgramError('PIPER_VISION_SYNC','MuJoCo 工位请用场景重置选择起点。')
        self.sim.q[:]=start['q']
        self.sim.target[:]=start['q']
        self.sim.gripper=self.sim.gripper_target=start['gripper']
        self.motion_lock.clear()
        self.receipts.clear()

    def start_snapshot(self,mode):
        return copy.deepcopy(self.hardware.read_state() if mode=='real' and self.hardware else self.sim.read_state())
    async def prepare(self,project,mode='sim',cycles=1,resources=None):
        if mode=='real':verify_effort_contract(self,project)
        validate_project(project,self.robot_id)
        start=self.start_snapshot(mode);planner=self.planner;settings=self.settings
        sdk_speed=self.sdk_speed if mode=='real' else None
        generation=self.generation
        if type(cycles) is not int or not 1<=cycles<=1000:raise ProgramError('CYCLE_LIMIT','循环次数需为 1～1000。')
        resources = resources or BlockResources(self.vision if mode == 'sim' else None)
        def prepare_cycles():
            resources.prepare(project, self.joint_trajectories, planner, mode == 'real')
            current=start;result=None;deadline=time.perf_counter()+15
            for cycle in range(cycles):
                if time.perf_counter()>deadline:raise ProgramError('PREVIEW_CANCELLED','循环预演超过计算预算，请减少次数。')
                part=preflight(project,planner,settings,current,lambda:generation!=self.generation,
                               elapsed_start=result['duration'] if result is not None else 0,sdk_speed=sdk_speed,
                               fast_simulation=mode=='sim' and not self.vision, resources=resources)
                if result is None:result=part
                else:
                    offset=result['duration'];result['trace'].extend({**f,'t':f['t']+offset} for f in part['trace'])
                    result['steps'].extend({**s,'start':s['start']+offset} for s in part['steps'])
                    result['duration']+=part['duration'];result['end']=part['end']
                    result['condition_checks'].extend(part['condition_checks'])
                    result['warnings']=list(dict.fromkeys(result['warnings']+part['warnings']))
                    result['ranges']=[[min(a[0],b[0]),max(a[1],b[1])] for a,b in zip(result['ranges'],part['ranges'])]
                if result['duration']>settings.max_runtime or len(result['trace'])>30000:raise ProgramError('RUNTIME_LIMIT','循环总时间或轨迹量超过上限。')
                from .drivers.base import ArmState
                current=ArmState(**part['end'])
            result['hash']+=f':cycles{cycles}';result['cycles']=cycles
            return result
        result=await asyncio.to_thread(prepare_cycles)
        return result
    async def launch(self,client,project,mode='sim',single=False,cycles=1,from_block=None,confirmed=False,*,unlock_code=None,python_program=None):
        self.require_owner(client)
        if self.estop:raise ProgramError('ESTOP_ACTIVE','请先确认并解除软件急停。')
        if self.busy:raise ProgramError('RUN_BUSY','已有程序运行或暂停。请先停止。')
        if self.interaction.rehearsing:raise ProgramError('RUN_BUSY','请先结束独立 Mock 预演。')
        if mode not in ('sim','real'):raise ProgramError('MODE','观察模式不执行程序。')
        if type(cycles) is not int or not 1<=cycles<=1000:raise ProgramError('CYCLE_LIMIT','循环次数需为 1～1000。')
        if mode=='real' and (not self.hardware or not self.hardware.allow_motion):raise ProgramError('MOTION_LOCKED','未开放真机运动；请先按手册完成硬件验收。')
        if from_block:
            if mode!='sim':raise ProgramError('SIM_ONLY','从此处运行仅用于仿真；真机需完整预演。')
            project=copy.deepcopy(project);nodes=project['program'];indices=[i for i,n in enumerate(nodes) if n.get('id')==from_block]
            if not indices:raise ProgramError('START_BLOCK','只能从顶层语句开始。')
            project['program']=[{'op':'enable','id':'start-enable'}]+nodes[indices[0]:]
        if self.vision:
            self.vision.hold()
            self.interaction.invalidate('开始准备积木程序', clear=True)
        stamp=self.generation
        review_revision=self.motion_lock.revision
        resources = BlockResources(self.vision if mode == 'sim' else None)
        preview=await self.prepare(project,mode,cycles,resources)
        resources.detections = None
        if resources.tracks and (self.joint_trajectories.capture or self.joint_trajectories.saving):
            raise ProgramError('JOINT_BUSY', '请先结束轨迹录制和保存。')
        if stamp!=self.generation or self.estop or client!=self.owner:raise ProgramError('CANCELLED','准备期间任务已取消。')
        if preview['duration']>self.settings.max_runtime:raise ProgramError('RUNTIME_LIMIT','循环总时长超过设置上限。')
        if mode=='real':
            receipt=self.receipts.get(preview['hash'])
            if review_revision!=self.motion_lock.revision:
                raise ProgramError('CANCELLED','预演期间真机授权状态已改变。')
            current=self.interaction.snapshot('real')
            if receipt and (not self._start_matches(preview['start'],receipt['start']) or not self._start_matches(current,receipt['start'])):
                await self.log('真机起始姿态与最近一次仿真起点不同，已按程序内容直接执行；建议先归零。','info')
            if type(single) is not bool:
                raise ProgramError('MODE','单步标志必须是布尔值。')
            if confirmed is not True:
                raise ProgramError('CONFIRM_REQUIRED','请先核对并确认本次真机执行的现场条件。')
            self._check_contact(client)
            self.hardware._guard(False)
            self.motion_lock.consume(client,self.robot_id,unlock_code)
        else:
            self.motion_lock.clear()
        self.mode=mode;self.preview=preview;self.pause_requested=False;self.stop_requested=False;self.single_step=single
        self.interaction.invalidate('开始积木程序执行，原目标计划已失效')
        self.speed_override=1;self.actual_override=1
        self.soft_pause=False;self.soft_stop=False;self.in_motion=False;self.deadline=time.monotonic()+self.settings.max_runtime
        self.run={'status':'running','block':None,'elapsed':0,'cycle':0,'total_duration':preview['duration'],'steps':len(preview['steps']),'completed':[]}
        await self.emit({'type':'preview',**preview})
        self.command_q=None
        if python_program:
            self.run['python_id'] = python_program.run_id
        self.task=asyncio.create_task(self.execute(project,preview,cycles,stamp,resources,python_program))
    async def return_zero(self,client,requested_mode):
        self.require_owner(client)
        if requested_mode!=self.mode or self.mode not in ('sim','real'):
            raise ProgramError('ZERO_MODE','请在仿真或真机模式使用归零。')
        if self.interaction.rehearsing:
            raise ProgramError('RUN_BUSY','请先完成或停止预演。')
        source=self.mode
        if source=='real' and (not self.hardware or not self.hardware.allow_motion):
            raise ProgramError('MOTION_LOCKED','当前服务未开放真机运动。')
        await self.interaction.begin(client,source,returning_zero=True)
        target=self.interaction.target
        max_error=np.max(np.abs(np.asarray(target['q'])-target['start']['q']))
        if max_error <= (self.settings.tolerance if source=='real' else 1e-9):
            await self.interaction.clear(client)
            await self.emit({'type':'zero_done','already_at_goal':True,'q':target['start']['q']})
            return
        if source=='real':
            goal=self.safety.joints(np.asarray(target['q'],dtype=float))
            self.planner.check_joint_path(np.asarray(target['start']['q']),goal)
            self._prepare_direct()
            await self._ensure_enabled()
            self.hardware.send_joints(goal)
            await self.interaction.clear(client)
            await self.emit({'type':'zero_done','already_at_goal':False,'q':list(goal)})
            return
        seq=target['seq']
        try:
            await self.interaction.prepare(client,{'target_id':target['id'],'seq':seq,'speed':100},returning_zero=True)
        except ProgramError:
            if self.interaction.target is target and target['seq']==seq:
                self.interaction.invalidate('归零规划已取消',clear=True)
                await self.interaction.emit_target()
                await self.interaction.emit_plan()
            raise
        plan=self.interaction.plan
        if source=='real':
            await self.interaction.rehearse(client,plan['id'])
        else:
            await self.launch_plan(client,plan['id'],'sim')

    async def launch_plan(self,client,plan_id,mode='sim',confirmed=False,*,unlock_code=None):
        self.require_owner(client)
        if self.estop:raise ProgramError('ESTOP_ACTIVE','请先确认并解除软件急停。')
        if self.busy or self.interaction.rehearsing:raise ProgramError('RUN_BUSY','请先停止当前执行或结束预演。')
        if mode not in ('sim','real'):raise ProgramError('MODE','执行模式必须是 sim 或 real。')
        plan,qs=self.interaction.get_plan(client,plan_id)
        if mode=='real' and (not self.hardware or not self.hardware.allow_motion):raise ProgramError('MOTION_LOCKED','未开放真机运动；请先按手册完成硬件验收。')
        start=self.interaction.snapshot(mode)
        mismatch=(np.max(np.abs(np.array(start['q'])-plan['start']['q']))>self.settings.tolerance
                  or abs(start['gripper']-plan['start']['gripper'])>1)
        if mismatch:
            if mode=='real':
                await self.log('当前真机起始姿态与缓存计划起点不同，已按计划直接执行；建议先归零。','info')
            else:
                raise ProgramError('START_CHANGED','当前起始姿态与缓存计划不一致，请重新创建目标、规划和预演。')
        if mode=='real':
            if plan['source']!='real':
                raise ProgramError('PLAN_SOURCE','请从真实反馈创建目标并规划。')
            if confirmed is not True:
                raise ProgramError('CONFIRM_REQUIRED','请先查看轨迹、关节范围和时长，再确认执行。')
            self._check_contact(client)
            self.hardware._guard(False)
            self.motion_lock.consume(client,self.robot_id,unlock_code)
        else:
            self.motion_lock.clear()
        stamp=self.generation
        self.mode=mode;self.pause_requested=False;self.stop_requested=False;self.single_step=False
        self.speed_override=1;self.actual_override=1;self.soft_pause=False;self.soft_stop=False;self.in_motion=False
        self.deadline=time.monotonic()+self.settings.max_runtime
        self.preview={**copy.deepcopy(plan),'hash':'target:'+plan_id,'steps':[{'block':'target','op':plan['kind'],'start':0,'duration':plan['duration']}]}
        self.ghost_target=list(plan['goal']['q'])
        self.run={'status':'running','block':'target','elapsed':0,'cycle':1,'total_duration':plan['duration'],'steps':1,'completed':[]}
        self.command_q=None
        path=self.interaction.sdk_path if mode=='real' else qs
        self.task=asyncio.create_task(self.execute_plan(path,stamp,plan.get('purpose')=='return_zero',plan['source']))
        await self.emit({'type':'run',**self.run})
    async def execute_plan(self,qs,stamp,returning_zero=False,source=None):
        # Same execution loop, guards, feedback checks and arrival checks as AST
        # motion, but use the exact server-side samples the user previewed.
        driver=self.driver
        ctx=Context({'schema':1,'program':[]},self.kin,driver.read_state,self.settings)
        try:
            await self.checkpoint()
            if stamp!=self.generation:raise asyncio.CancelledError()
            self.safety.feedback(driver.read_state().q)
            driver.enable();deadline=time.monotonic()+3
            while not driver.read_state().enabled:
                await self.checkpoint()
                if time.monotonic()>deadline:raise ProgramError('ENABLE_TIMEOUT','使能超时：未收到全部关节使能反馈。')
                await asyncio.sleep(.02)
            sim_zero=returning_zero and source=='sim' and isinstance(driver,MockDriver)
            if self.mode=='real':
                await self.move_at_sdk_speed(qs,ctx)
            else:
                await self.move(qs,ctx,sim_zero=sim_zero)
            self.run['status']='completed';self.run['completed']=['target'];driver.hold()
            if returning_zero:
                self.interaction.invalidate('归零完成',clear=True)
                await self.interaction.emit_target()
                await self.interaction.emit_plan()
                await self.emit({'type':'zero_done','q':driver.read_state().q})
            await self.log('归零动作完成。' if returning_zero else '缓存目标轨迹执行完成。')
        except asyncio.CancelledError:
            driver.hold()
        except ProgramError as e:
            driver.hold();self.run['status']='error';self.receipts.clear();self.interaction.invalidate('目标执行失败')
            await self.emit(e.payload());await self.log(e.msg,'error')
        except Exception as e:
            driver.hold();self.run['status']='error';self.receipts.clear();self.interaction.invalidate('目标执行失败')
            await self.emit(ProgramError('INTERNAL',f'执行失败，已停止：{type(e).__name__}: {e}').payload())
        finally:
            self.in_motion=False
            await self.emit({'type':'run',**self.run})
    async def checkpoint(self,allow_step=False):
        await asyncio.sleep(0)
        if self.stop_requested or self.estop:raise asyncio.CancelledError()
        if time.monotonic()>self.deadline:raise ProgramError('RUNTIME_LIMIT','实际运行时间已达到上限。')
        while self.pause_requested:
            self.run['status']='paused'
            if self.hardware and self.mode=='real':self.hardware.keepalive()
            await asyncio.sleep(.02)
            if self.stop_requested or self.estop:raise asyncio.CancelledError()
            if time.monotonic()>self.deadline:raise ProgramError('RUNTIME_LIMIT','暂停时间计入总时长，已达到上限。')
        self.run['status']='running'
        if self.vision and self.vision.error:
            raise ProgramError('PIPER_VISION_COLLISION',self.vision.error)
        if self.mode=='real':
            self._check_contact(self.owner)
            s=self.hardware.read_state()
            if s.error or self.hardware.halted:raise ProgramError('DRIVER_ERROR',s.error or self.hardware.halt_reason)
            self.hardware.keepalive()
    async def delay(self,seconds,ctx=None,condition=_NO_CONDITION):
        has_condition=condition is not _NO_CONDITION
        if isinstance(seconds,bool) or not isinstance(seconds,(int,float)) or not np.isfinite(seconds) or not 0<=seconds<=300:raise ProgramError('WAIT_LIMIT','等待时间必须为 0～300 秒内有限数值。')
        if has_condition and (ctx is None or not 0<seconds<=30):raise ProgramError('WAIT_LIMIT','条件等待超时必须为大于 0 且不超过 30 秒的有限数值。')
        end=0
        while True:
            await self.checkpoint()
            if ctx and ctx.elapsed>self.settings.max_runtime:raise ProgramError('RUNTIME_LIMIT','程序计时已达到总时长上限。')
            if has_condition and ctx.condition(condition):return
            if end>=seconds:break
            tick=min(CONDITION_POLL_SECONDS,seconds-end)
            end=seconds if seconds-end<=CONDITION_POLL_SECONDS else round(end+tick,12)
            if self.time_scale!=1 and isinstance(self.driver,MockDriver):self.driver.advance(tick)
            if ctx:ctx.elapsed=round(ctx.elapsed+tick,12);self.run['elapsed']=ctx.elapsed
            await asyncio.sleep(tick/self.time_scale)
        if has_condition:raise ProgramError('WAIT_TIMEOUT','等待条件未满足，已停止。请检查传感数值和条件。')
    async def wait_vision_open(self, driver, width, ctx):
        # A contact signal can confirm closure, never release.
        for _ in range(500):
            await self.checkpoint()
            if self.vision is not driver:
                raise asyncio.CancelledError()
            state = driver.read_state()
            if state.error:
                raise ProgramError('PIPER_VISION_COLLISION', state.error)
            if abs(state.gripper - width) < 1.:
                return
            await self.delay(.02, ctx)
        raise ProgramError('PIPER_VISION_RELEASE', '夹爪未张开到位，已停止。')

    async def move(self,qs,ctx,*,sim_zero=False,arrival_tolerance=None):
        pos=0.;driver=self.driver;self.in_motion=True
        tolerance=1e-5 if sim_zero else (self.settings.tolerance if arrival_tolerance is None else arrival_tolerance)
        final_q=qs[-1]
        outside=np.flatnonzero(np.max(np.abs(qs-final_q),axis=1)>tolerance)
        tail_start=int(outside[-1])+1 if outside.size else 0
        while pos<len(qs)-1:
            await self.checkpoint()
            s=driver.read_state()
            if s.error:raise ProgramError('DRIVER_ERROR',s.error)
            if not s.enabled:raise ProgramError('NOT_ENABLED','机械臂未使能或使能反馈已丢失。')
            feedback=self.safety.feedback(s.q)
            # Only trim the final part of the path when the feedback is already at the goal.
            if pos>=tail_start and not self.soft_stop and np.max(np.abs(feedback-final_q))<=tolerance:
                driver.hold()
                break
            # Speed override is rate-limited; never exceeds the validated trajectory speed.
            goal=0 if self.soft_pause or self.soft_stop else self.speed_override
            rate=self.settings.acceleration*.3/self.settings.max_velocity*.02
            self.actual_override+=max(-rate,min(rate,goal-self.actual_override))
            if self.actual_override<1e-5:
                driver.hold()
                if self.soft_stop:await self.hard_stop('程序已减速停止');raise asyncio.CancelledError()
                self.pause_requested=True;self.soft_pause=False;await self.checkpoint();continue
            pos=min(len(qs)-1,pos+self.actual_override);i=int(pos);f=pos-i
            target=qs[i]*(1-f)+qs[min(i+1,len(qs)-1)]*f
            if sim_zero and driver is self.sim:
                self.safety.feedback(target)
            else:
                self.safety.path_sample(target,qs[0])
            self.safety.tracking(target,s.q)
            driver.send_joints(target)
            self.command_q=target.tolist()
            if self.time_scale!=1 and isinstance(driver,MockDriver):driver.advance(.02)
            ctx.elapsed=round(ctx.elapsed+.02,12);self.run['elapsed']=ctx.elapsed
            await asyncio.sleep(.02/self.time_scale)
        self.in_motion=False
        if self.soft_stop:await self.hard_stop('程序已到达段末并停止');raise asyncio.CancelledError()
        if self.soft_pause:self.pause_requested=True;self.soft_pause=False;driver.hold();await self.checkpoint()
        await self.checkpoint()
        deadline=time.monotonic()+self.settings.arrival_timeout/self.time_scale
        while np.max(np.abs(np.array(driver.read_state().q)-final_q))>tolerance:
            paused_at=time.monotonic() if self.pause_requested else None
            await self.checkpoint()
            if paused_at is not None:deadline+=time.monotonic()-paused_at
            if time.monotonic()>deadline:raise ProgramError('ARRIVAL_TIMEOUT','未在规定时间内到位。可能受阻或跟随不足，请检查机械臂。')
            if self.time_scale!=1 and isinstance(driver,MockDriver):driver.advance(.02)
            ctx.elapsed=round(ctx.elapsed+.02,12);self.run['elapsed']=ctx.elapsed
            await asyncio.sleep(.02/self.time_scale)
        if sim_zero and driver is self.sim:
            self.sim.q[:]=qs[-1]

    async def move_at_sdk_speed(self,qs,ctx):
        driver=self.hardware
        self.in_motion=True
        try:
            for index,target in enumerate(qs[1:],1):
                sent_speed=None
                deadline=None
                while True:
                    if self.soft_stop:
                        await self.hard_stop('程序已停止')
                        raise asyncio.CancelledError()
                    if self.soft_pause:
                        driver.hold()
                        self.pause_requested=True
                        self.soft_pause=False
                        sent_speed=None
                        deadline=None
                    await self.checkpoint()
                    if self.soft_stop or self.soft_pause:continue
                    state=driver.read_state()
                    if not state.enabled:
                        raise ProgramError('NOT_ENABLED','机械臂未使能或使能反馈已丢失。')
                    measured=self.safety.feedback(state.q)
                    error=np.max(np.abs(measured-target))
                    if error<=1e-7 or ((index==len(qs)-1 or sent_speed is not None) and error<=self.settings.tolerance):
                        break
                    if sent_speed!=driver.joint_speed:
                        self.planner.check_joint_path(measured,target)
                        driver.send_joints(target)
                        self.command_q=target.tolist()
                        sent_speed=driver.joint_speed
                        if deadline is None:
                            deadline=time.monotonic()+self.settings.arrival_timeout/self.time_scale
                    if time.monotonic()>deadline:
                        raise ProgramError('ARRIVAL_TIMEOUT','未在规定时间内到位。可能受阻或跟随不足，请检查机械臂。')
                    await asyncio.sleep(.02/self.time_scale)
                    if self.time_scale!=1 and isinstance(driver,MockDriver):driver.advance(.02)
                    ctx.elapsed=round(ctx.elapsed+.02,12);self.run['elapsed']=ctx.elapsed
        finally:
            self.in_motion=False

    async def _actions(self, ctx, project, python_program):
        if python_program:
            async for action in python_program.actions(ctx, self):
                yield action
        else:
            for action in ctx.walk(project['program']):
                yield action

    async def execute(self,project,preview,cycles,stamp,resources=None,python_program=None):
        start_time=time.monotonic();ctx=None
        sdk_driver=self.hardware if self.mode=='real' else None
        try:
            for cycle in range(cycles):
                ctx=Context(project,self.kin,self.driver.read_state,self.settings);ctx.elapsed=self.run['elapsed'];self.run['cycle']=cycle+1
                if sdk_driver:
                    ctx.speed=self.sdk_speed
                    sdk_driver.joint_speed=self.sdk_speed
                ctx.resources = resources
                async for action in self._actions(ctx, project, python_program):
                    await self.checkpoint();bid=action.get('id');op=action['op'];self.run['block']=bid
                    if action.get('breakpoint'):
                        self.pause_requested=True;self.driver.hold();await self.log('已到达断点。');await self.checkpoint()
                    await self.emit({'type':'run',**self.run})
                    if time.monotonic()-start_time>self.settings.max_runtime or ctx.elapsed>self.settings.max_runtime:raise ProgramError('RUNTIME_LIMIT','实际运行时间已达到上限。')
                    if op == 'trajectory':
                        if not self.driver.read_state().enabled:
                            raise ProgramError('MISSING_ENABLE', '轨迹回放前需要使能机械臂。')
                        start = self.driver.read_state().q
                        self.run['trajectory_id'] = action['trajectory_id']
                        if sdk_driver:
                            points = resources.tracks[action['trajectory_id']]
                            planner = self.planner
                            bank = self.joint_trajectories
                            await asyncio.to_thread(planner.check_joint_path, np.asarray(start), np.asarray(points[0][1]))
                            _, schedule = await asyncio.to_thread(bank.schedule, points, action.get('speed', 1),
                                                                 self.settings.max_velocity)
                            timed = [(t, sample[1]) for t, sample in zip(schedule, points)]
                            await self.checkpoint()
                            bank._sample(sdk_driver, self.kin.dof)
                            await bank.play_points(sdk_driver, timed, self.kin.dof)
                            ctx.elapsed = self.run['elapsed']
                        else:
                            approach, path = await asyncio.to_thread(resources.paths, self.planner, start, action)
                            await self.move(approach, ctx)
                            await self.move(path, ctx)
                        self.run.pop('trajectory_id', None)
                    elif op == 'capture_rgbd':
                        await asyncio.to_thread(resources.capture)
                    elif op in MOTION_OPS:
                        options={'geometry':True,'sdk_speed':self.sdk_speed} if sdk_driver else {}
                        qs=await asyncio.to_thread(motion_target,action,ctx,self.driver.read_state(),self.planner,**options)
                        self.ghost_target=qs[-1].tolist()
                        if self.generation!=stamp:raise asyncio.CancelledError()
                        exact_zero=op=='zero' and self.mode=='sim' and self.planner.model_zero and not self.vision
                        if sdk_driver:
                            previous_speed,slider_speed=sdk_driver.joint_speed,self.sdk_speed
                            if 'speed' in action:sdk_driver.joint_speed=sdk_speed_percent(action['speed'])
                            await self.move_at_sdk_speed(qs,ctx)
                            if 'speed' in action and slider_speed==self.sdk_speed:
                                sdk_driver.joint_speed=previous_speed
                        else:
                            await self.move(qs if self.vision else simulation_motion_samples(qs),ctx,sim_zero=exact_zero)
                    elif op=='enable':
                        self.safety.feedback(self.driver.read_state().q)
                        self.driver.enable();deadline=time.monotonic()+3
                        while not self.driver.read_state().enabled:
                            await self.checkpoint()
                            if time.monotonic()>deadline:raise ProgramError('ENABLE_TIMEOUT','使能超时：未收到全部关节使能反馈。')
                            await asyncio.sleep(.02)
                    elif op=='disable':
                        if self.mode=='real':raise ProgramError('DISABLE_CONFIRM','程序内失能不允许自动执行。请停止程序、扶住机械臂，再使用设备面板失能。')
                        self.driver.disable()
                    elif op=='speed':
                        ctx.speed=float(action['value'])
                        if sdk_driver:sdk_driver.joint_speed=sdk_speed_percent(action['value'])
                    elif op=='gripper':
                        width,effort=self.safety.gripper(action['width'],action.get('effort',self.safety.gripper_effort_default()))
                        opening = self.vision and self.mode == 'sim' and width > self.driver.read_state().gripper
                        self.driver.send_gripper(float(width),float(effort))
                        self.gripper_setpoint=float(width)
                        if opening:
                            await self.wait_vision_open(self.driver, width, ctx)
                        else:
                            await self.delay(.8,ctx)
                    elif op=='wait':await self.delay(action['seconds'],ctx)
                    elif op=='wait_until':await self.delay(action.get('timeout',10),ctx,action['condition'])
                    elif op=='checkpoint' and action.get('condition_poll') is True:await self.delay(CONDITION_POLL_SECONDS,ctx)
                    elif op=='print':
                        value = action.get('value', '')
                        if python_program:
                            python_program.log(value)
                        await self.log(value)
                    elif op=='record':
                        s=self.driver.read_state();p={'q':s.q,'gripper':s.gripper};ctx.project.setdefault('poses',{})[action['name']]=p
                        await self.emit({'type':'pose_recorded','name':action['name'],'pose':p})
                    if resources and resources.scene and (op in MOTION_OPS or op in ('trajectory','gripper')):
                        resources.view_changed = True
                    if bid and bid not in self.run['completed']:self.run['completed'].append(bid)
                    if self.single_step and op!='checkpoint':
                        self.pause_requested=True;self.driver.hold()
                if cycle<cycles-1:await self.log(f'第 {cycle+1} 次完成，准备下一次。')
            self.run['status']='completed';self.driver.hold()
            if self.mode=='sim':
                self.receipts={key:value for key,value in self.receipts.items() if time.monotonic()-value['time']<1800}
                while len(self.receipts)>=64:self.receipts.pop(next(iter(self.receipts)))
                self.receipts[preview['hash']]={'start':preview['start'],'time':time.monotonic()}
            await self.log(f'程序完成，共 {cycles} 次。')
        except asyncio.CancelledError:
            self.driver.hold()
        except ProgramError as e:
            self.driver.hold();self.run['status']='error';self.receipts.clear();e.block=e.block or self.run.get('block');await self.emit(e.payload());await self.log(e.msg,'error')
        except Exception as e:
            self.driver.hold();self.run['status']='error';self.receipts.clear();await self.emit(ProgramError('INTERNAL',f'执行失败，已停止：{type(e).__name__}: {e}',self.run.get('block')).payload())
        finally:
            if python_program:
                python_program.stop()
            if sdk_driver:sdk_driver.joint_speed=self.sdk_speed
            self.in_motion=False
            self.run.pop('trajectory_id', None)
            await self.emit({'type':'run',**self.run})
        return self.run['status']
    async def command(self,client,msg,*,intake_revision=None):
        typ=msg.get('type')
        if typ=='heartbeat':
            now=time.monotonic()
            if client==self.owner and now-self.heartbeats.get(client,now)>.3:
                self.motion_lock.clear()
                if self.mode=='real' and self.busy:
                    await self.hard_stop('控制心跳中断，已终止真机执行。',error=True)
            self.heartbeats[client]=now
            if client==self.owner and self.hardware:self.hardware.renew_lease()
            sent=msg.get('sent')
            if client in self.clients and isinstance(sent,(int,float)) and np.isfinite(sent) and not self.clients[client]['queue'].full():
                self.enqueue(self.clients[client],{'type':'pong','sent':sent})
            return
        if typ=='estop':await self.emergency_stop();return
        if typ in ('motion_unlock','motion_lock'):
            self.require_owner(client)
            if typ=='motion_lock':
                self.motion_lock.clear()
            else:
                device=self.motion_station if self.estop else self.hardware
                if device is None or not device.allow_motion:
                    raise ProgramError('MOTION_LOCKED','仿真或只读服务不能解锁真机。')
                if self.busy and not self.pause_requested:
                    raise ProgramError('RUN_BUSY','等待本次执行结束后再解锁。')
                self._check_contact(client,device)
                self.motion_lock.unlock(client,self.robot_id,msg.get('unlock_code'))
            await self.emit(self.state())
            return
        if typ=='takeover':
            if msg.get('confirmed') is not True:raise ProgramError('CONFIRM_REQUIRED','接管会停止当前程序，请确认。')
            await self.take_over(client);return
        self.require_owner(client)
        if typ=='sdk_speed':
            if self.mode!='real' or not self.hardware or not self.hardware.allow_motion:
                raise ProgramError('MODE','请切换到真机模式后调整 SDK 速度。')
            self.sdk_speed=sdk_speed_percent(msg.get('value'))
            self.hardware.joint_speed=self.sdk_speed
            await self.emit(self.state())
            return
        if typ=='tcp_drag_end':
            if self.tcp_drag and self.tcp_drag['id']==msg.get('drag_id'):
                self.end_tcp_drag()
            return
        if typ=='tcp_drag':
            if self.command_lock.locked():
                raise ProgramError('RUN_BUSY','当前有设备命令正在处理。')
            async with self.command_lock:
                try:await self.step_tcp_drag(client,msg)
                except Exception:
                    drag=self.tcp_drag
                    if drag and drag['owner']==client and drag['id']==msg.get('drag_id'):
                        try:self.end_tcp_drag()
                        except Exception as error:await self.log(f'保持位置命令失败：{error}。','error')
                    raise
            return
        if typ=='gripper_move':
            if self.command_lock.locked() or self.tcp_drag:
                raise ProgramError('RUN_BUSY','请先结束当前机械臂操作，再调整夹爪。')
            async with self.command_lock:
                await self.grip_control.move(client,msg)
            return
        if typ in ('run','plan_execute','return_zero','sync_real','gripper_preview','robot_select','settings'):
            self.grip_control.ticket=None
        if typ in ('target_begin','target_update','target_joints','target_clear','target_elbow'):
            if typ=='target_begin':await self.interaction.begin(client,msg.get('source','auto'),sync_sim=msg.get('sync_sim') is True)
            elif typ=='target_clear':await self.interaction.clear(client)
            else:await self.interaction.update(client,msg,typ=='target_joints',typ=='target_elbow')
            return
        if typ in ('stop','pause','resume','step','estop_clear'):
            if typ=='stop':
                self.motion_lock.clear()
                self.interaction.invalidate('已停止目标交互')
                if self.in_motion and not self.pause_requested:self.soft_stop=True
                else:await self.hard_stop()
            elif typ=='pause':
                self.end_tcp_drag()
                if self.busy and (self.run.get('operation') in ('gripper','vision-grasp') or
                                  (self.mode=='real' and (self.run.get('operation')=='joint-trajectory' or self.run.get('trajectory_id')))):
                    reason={'gripper':'已停止夹爪操作。','joint-trajectory':'已停止关节轨迹回放。',
                            'vision-grasp':'已停止视觉抓放。'}.get(self.run.get('operation'),'已停止关节轨迹回放。')
                    await self.hard_stop(reason)
                    return
                self.motion_lock.clear()
                if self.mode=='sim' and self.busy:
                    self.sim.set_paused(True)
                    self.pause_requested=True
                    self.run['status']='paused'
                    await self.emit({'type':'run',**self.run})
                elif self.in_motion:self.soft_pause=True
                else:self.pause_requested=True;self.driver.hold();self.run['status']='paused'
            elif typ in ('resume','step'):
                if self.estop:raise ProgramError('ESTOP_ACTIVE','先解除急停。')
                if not self.busy:raise ProgramError('NO_RUN','没有可继续的程序。')
                if self.mode=='real':
                    if not self.pause_requested or self.run['status']!='paused':
                        raise ProgramError('NO_RUN','请等待真机程序进入暂停状态。')
                    self._check_contact(client);self.hardware._guard(False)
                    self.motion_lock.consume(client,self.robot_id,msg.get('unlock_code'))
                if self.mode=='sim':self.sim.set_paused(False)
                self.single_step=typ=='step';self.pause_requested=False
            else:
                if msg.get('confirmed') is not True:raise ProgramError('CONFIRM_REQUIRED','请确认现场已安全。')
                await self._clear_estop(client,msg.get('unlock_code'))
            return
        if typ=='speed_override':
            v=float(msg['value'])
            if not np.isfinite(v) or not .1<=v<=1:raise ProgramError('SPEED_LIMIT','运行中倍率只能在 10%～100% 内。')
            self.speed_override=v;return
        async with self.command_lock:
            self.require_owner(client)
            if self.tcp_drag:
                self.end_tcp_drag()
            if intake_revision is not None and self.motion_lock.revision!=intake_revision:
                raise ProgramError('CANCELLED','等待处理期间，真机授权已锁定。')
            if typ=='robot_select':await self.select_robot(client,msg.get('robot_id'))
            elif typ=='gripper_preview':await self.grip_control.preview(client,msg)
            elif typ=='gripper_execute':await self.grip_control.execute(client,msg)
            elif typ=='joint_trajectory_play':await self.joint_trajectories.launch(client,msg)
            elif typ=='return_zero':await self.return_zero(client,msg.get('mode'))
            elif typ=='target_plan':await self.interaction.prepare(client,msg)
            elif typ=='plan_rehearse':await self.interaction.rehearse(client,msg.get('plan_id'))
            elif typ=='plan_execute':await self.launch_plan(client,msg.get('plan_id'),msg.get('mode','sim'),msg.get('confirmed',False),unlock_code=msg.get('unlock_code'))
            elif typ=='run':await self.launch(client,msg['project'],msg.get('mode','sim'),msg.get('single',False),msg.get('cycles',1),msg.get('from_block'),msg.get('confirmed',False),unlock_code=msg.get('unlock_code'))
            elif typ=='preview':
                result=await self.prepare(msg['project'],msg.get('mode','sim'),msg.get('cycles',1));await self.emit({'type':'preview',**result})
            elif typ=='set_mode':
                if self.busy:raise ProgramError('RUN_BUSY','停止程序后才能切换模式。')
                mode=msg['mode']
                if mode not in ('sim','real'):raise ProgramError('MODE','模式无效。')
                if mode!='sim' and (not self.hardware or not self.hardware.read_state().connected):raise ProgramError('NOT_CONNECTED','未收到真实机械臂反馈，只能使用仿真。')
                if mode=='real' and not self.hardware.allow_motion:raise ProgramError('MOTION_LOCKED','只读观察服务未开放运动。')
                if mode!=self.mode:
                    self.motion_lock.clear();self.grip_control.reset();self.command_q=None;self.gripper_setpoint=None
                self.mode=mode
            elif typ in ('jog','set_ghost','sync_real','ik'):
                if self.estop:raise ProgramError('SIM_IDLE_ONLY','请先解除急停。')
                real=self.mode=='real'
                if typ=='sync_real':
                    if self.busy or self.mode!='sim' or self.interaction.rehearsing:
                        raise ProgramError('SIM_IDLE_ONLY','请在仿真空闲时同步真机起点。')
                    self.sync_sim_start(self.interaction.snapshot('real'))
                    self.interaction.invalidate('模拟起点已同步，请重新规划',clear=True)
                    await self.emit(self.state());return
                if self.busy or (not real and self.mode!='sim'):
                    raise ProgramError('SIM_IDLE_ONLY','请在仿真或真机空闲状态下调整。')
                if self.interaction.rehearsing:raise ProgramError('RUN_BUSY','请先结束独立 Mock 预演。')
                stamp=self.generation;session=self.sessions.get(client);revision=self.config_revision
                if real:
                    if not self.hardware or not self.hardware.allow_motion:
                        raise ProgramError('MOTION_LOCKED','当前服务未开放真机运动。')
                    q=np.asarray(self.interaction.snapshot('real')['q'],dtype=float)
                else:
                    q=self.sim.read_state().q
                if typ=='jog':
                    index=Context.index(msg['joint'],self.kin.dof);q[index]+=float(msg['delta'])
                elif typ=='set_ghost':q=msg['q']
                else:
                    target=self.kin.fk(q);xyz=np.asarray(msg['xyz'],dtype=float)
                    if xyz.shape!=(3,) or not np.isfinite(xyz).all():raise ProgramError('INVALID_POSE','末端目标无效。')
                    target[:3,3]=xyz/1000
                    if msg.get('quat') is not None:
                        # Optional TCP orientation from the 3D gizmo, base frame, (x,y,z,w).
                        quat=np.asarray(msg['quat'],dtype=float)
                        if quat.shape!=(4,) or not np.isfinite(quat).all() or np.linalg.norm(quat)<1e-6:raise ProgramError('INVALID_POSE','末端朝向无效。')
                        target[:3,:3]=Rotation.from_quat(quat/np.linalg.norm(quat)).as_matrix()
                    cancelled=lambda:stamp!=self.generation or client!=self.owner or self.estop or session!=self.sessions.get(client) or revision!=self.config_revision
                    q=await asyncio.to_thread(self.kin.ik,target,q,cancelled=cancelled)
                if stamp!=self.generation or client!=self.owner or self.estop or session!=self.sessions.get(client) or revision!=self.config_revision:
                    raise ProgramError('CANCELLED','调整期间已停止或控制权已改变。')
                q=self.safety.joints(q)
                if real:
                    self._prepare_direct()
                    await self._ensure_enabled()
                    self.hardware.send_joints(q)
                else:
                    self.interaction.invalidate('模拟起点已改变，请重新创建目标')
                    self.sim.enable();self.sim.send_joints(q);self.receipts.clear()
                await self.emit({'type':'ik_result','ok':True,'q':list(q)})
            elif typ=='settings':
                if self.vision:raise ProgramError('PIPER_VISION_SETTINGS','请先退出 MuJoCo 工位，再修改运动与 TCP 设置。')
                if self.busy:raise ProgramError('RUN_BUSY','运行期间不能修改安全设置。')
                raw=msg['settings']
                if not isinstance(raw,dict) or any(raw.get(k,True) is not True for k in ('require_simulation','confirm_every_run')):
                    raise ProgramError('CLASSROOM_SAFETY','真机完整预演与逐次授权是课堂固定保护。')
                self.motion_lock.clear()
                updated=Settings.model_validate(raw)
                save_student_settings(self.robot_id,updated)
                self.settings=updated;self.reconfigure();self.receipts.clear()
                self.interaction.invalidate('安全设置已改变，请重新创建目标')
                await self.emit({'type':'settings','settings':self.settings.model_dump(),'gripper_width_limits':self.safety.gripper_width_limits()})
            elif typ=='disable':
                if self.busy:raise ProgramError('RUN_BUSY','先停止程序。')
                if msg.get('confirmed') is not True:raise ProgramError('CONFIRM_REQUIRED','失能可能下落，请先扶住机械臂。')
                if self.mode=='observe':raise ProgramError('READ_ONLY','观察模式不允许失能。切换到已授权真机模式后操作。')
                if self.mode=='real':
                    self._check_contact(client)
                    self.motion_lock.consume(client,self.robot_id,msg.get('unlock_code'))
                self.driver.disable()
            else:raise ProgramError('UNKNOWN_MESSAGE','不支持的操作。')
