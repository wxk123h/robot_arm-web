"""Jaw-only movement with independent measured feedback."""
import asyncio
import math
import secrets
import time

from .drivers.mock import MockDriver
from .safety import ProgramError


def effort_unit(robot):
    return 'N' if robot in ('piper_x', 'nero') else 'N·m'


def station_effort_unit(rt):
    return getattr(rt.hardware,'gripper_effort_unit',None) or effort_unit(rt.robot_id)


def contains_gripper(value):
    if isinstance(value,list):return any(contains_gripper(item) for item in value)
    return isinstance(value,dict) and (value.get('op')=='gripper' or any(contains_gripper(item) for item in value.values()))


def project_effort_unit(project,robot_id):
    unit=project.get('gripper_effort_unit',effort_unit(robot_id))
    if unit not in ('N','N·m'):raise ProgramError('GRIPPER_UNIT','工程夹爪单位应为 N 或 N·m。')
    return unit


def verify_effort_contract(rt,project):
    if rt.hardware and (contains_gripper(project.get('program')) or contains_gripper(project.get('functions'))):
        expected=station_effort_unit(rt);specified=project_effort_unit(project,rt.robot_id)
        if expected!=specified:
            raise ProgramError('GRIPPER_UNIT',f'工程夹爪参数单位为 {specified}，工位接口使用 {expected}。请用当前工位单位新建工程并重新填写夹爪参数。')


def fresh_width(sample):
    age=sample.gripper_feedback_age_ms
    return sample.gripper_mode in (None,'width') and age is not None and math.isfinite(age) and 0 <= age <= 100 and math.isfinite(sample.gripper)


class GripperControl:
    def __init__(self, runtime):
        self.rt=runtime
        self.ticket=None
        self.last=None
        self.live_target=None

    def reset(self):
        self.ticket=None
        self.last=None
        self.live_target=None

    def _source(self,client,mode,*,retarget=False):
        rt=self.rt
        rt.require_owner(client)
        if mode!=rt.mode or mode not in ('sim','real'):
            raise ProgramError('READ_ONLY','观察模式只读。请在仿真或已开放的真机模式操作。')
        if rt.estop or (rt.busy and not retarget) or rt.interaction.rehearsing or (rt.interaction.target or {}).get('status')=='solving':
            raise ProgramError('RUN_BUSY','请先停止当前执行或预演，并确认急停状态。')
        if mode=='real':
            if not rt.hardware or not rt.hardware.allow_motion:
                raise ProgramError('MOTION_LOCKED','当前服务只读。')
            rt._check_contact(client)
        state=rt.driver.read_state()
        if not fresh_width(state) or state.error or state.gripper_fault:
            raise ProgramError('GRIPPER_FEEDBACK','夹爪反馈缺失、超过 100 ms 或报告故障。')
        return state

    def direct_effort_limit(self,mode):
        hardware = self.rt.hardware
        if mode == 'real' and hardware and hardware.allow_motion:
            limit = getattr(hardware, 'manual_gripper_effort_limit', None)
            if limit is not None:
                return limit
        return self.rt.settings.gripper_effort

    def direct_effort_default(self,mode):
        hardware = self.rt.hardware
        if mode == 'real' and hardware and hardware.allow_motion:
            default = getattr(hardware, 'manual_gripper_effort_default', None)
            if default is not None:
                return default
        return self.rt.settings.gripper_effort

    def _target(self,msg,*,effort_limit=None):
        if any(isinstance(msg.get(key),bool) for key in ('width','effort')):
            raise ProgramError('GRIPPER_LIMIT','开度和力度需要填写有限数值。')
        width,effort=self.rt.safety.gripper(msg.get('width'),msg.get('effort'),effort_limit=effort_limit)
        return float(width),float(effort)

    async def move(self,client,msg):
        rt=self.rt
        mode=msg.get('mode')
        live=self.live_target if rt.busy and rt.run.get('direct_gripper') and rt.run['status']=='running' else None
        self._source(client,mode,retarget=live is not None)
        width,effort=self._target(msg,effort_limit=self.direct_effort_limit(mode))
        if mode=='real':
            protocol=rt.protocol_info() or {}
            if protocol.get('protocol')=='V3':
                raise ProgramError('GRIPPER_MODE','当前夹爪协议不支持直接下发毫米开度。')
            rt.hardware._guard(False)
        self.ticket=None
        if live is not None:
            live.update(width=width,effort=effort)
            return
        await self._launch(client,{'mode':mode,'width':width,'effort':effort,'unit':station_effort_unit(rt)},direct=True)

    async def preview(self,client,msg):
        self.ticket=None
        rt=self.rt;mode=msg.get('mode')
        start=self._source(client,mode)
        width,effort=self._target(msg)
        # The mock jaw follows the request without enabling or moving any arm joints.
        sim=MockDriver(start.q,start.gripper)
        sim.send_gripper_only(width,effort)
        duration=0.
        while abs(sim.gripper-width)>.1 and duration<2:
            sim.advance(.02);duration+=.02
        if abs(sim.gripper-width)>.1:
            raise ProgramError('GRIPPER_PREVIEW','仿真夹爪未到达目标。')
        receipt={'id':secrets.token_hex(12),'mode':mode,'robot_id':rt.robot_id,'start_width':float(start.gripper),
                 'width':float(width),'effort':float(effort),'unit':station_effort_unit(rt),'duration':round(duration,2)}
        request_id=msg.get('request_id','')
        if not isinstance(request_id,str) or len(request_id)>100:raise ProgramError('GRIPPER_PREVIEW','请求标识无效。')
        receipt['request_id']=request_id
        self.ticket=(client,rt.config_revision,rt.generation,time.monotonic(),receipt)
        if client in rt.clients:rt.enqueue(rt.clients[client],{'type':'gripper_preview',**receipt})

    async def execute(self,client,msg):
        rt=self.rt;mode=msg.get('mode')
        start=self._source(client,mode)
        ticket=self.ticket
        self.ticket=None
        if not ticket:
            raise ProgramError('SIM_REQUIRED','请先预演这次夹爪开合。')
        owner,revision,generation,stamp,receipt=ticket
        if (owner!=client or revision!=rt.config_revision or generation!=rt.generation or time.monotonic()-stamp>120
                or receipt['id']!=msg.get('id') or rt.robot_id!=receipt['robot_id'] or mode!=receipt['mode']
                or abs(start.gripper-receipt['start_width'])>1):
            raise ProgramError('START_CHANGED','夹爪起点或工位已变化，请重新预演。')
        if mode=='real':
            if msg.get('confirmed') is not True:raise ProgramError('CONFIRM_REQUIRED','请确认夹爪附近和负载均已检查。')
            rt.motion_lock.consume(client,rt.robot_id,msg.get('unlock_code'))
            rt.hardware._guard(False)
        await self._launch(client,receipt)

    async def _launch(self,client,receipt,*,direct=False):
        rt=self.rt
        rt.interaction.invalidate_plan()
        rt.receipts.clear()
        rt.stop_requested=False;rt.pause_requested=False;rt.in_motion=False;rt.soft_stop=False;rt.soft_pause=False
        rt.deadline=time.monotonic()+(rt.settings.max_runtime if direct else min(10.,rt.settings.arrival_timeout))
        self.live_target=receipt if direct else None
        rt.command_q=None
        rt.run={'status':'running','operation':'gripper','block':'gripper-only','elapsed':0.,'completed':[],'cycle':1}
        if direct:rt.run['direct_gripper']=True
        rt.task=asyncio.create_task(self._run(receipt,client,rt.generation,rt.driver))
        await rt.interaction.emit_plan()
        await rt.emit({'type':'run',**rt.run})

    async def _run(self,receipt,owner,generation,driver):
        rt=self.rt;start=time.monotonic();sent=None;issued_at=start
        teaching=rt.interaction.target
        try:
            await rt.checkpoint()
            if rt.owner!=owner or rt.generation!=generation or rt.mode!=receipt['mode'] or rt.driver is not driver:
                raise ProgramError('CANCELLED','控制权或运行模式已变化，夹爪操作已取消。')
            was_enabled=driver.read_state().gripper_enabled is True
            while True:
                await rt.checkpoint()
                state=driver.read_state()
                if not fresh_width(state) or state.gripper_fault or state.error:
                    raise ProgramError('GRIPPER_FEEDBACK','夹爪反馈中断或故障，操作已停止。')
                fresh_after=state.gripper_received_at is not None and state.gripper_received_at>issued_at
                if sent is not None and fresh_after and was_enabled and state.gripper_enabled is False:
                    raise ProgramError('GRIPPER_DISABLED','夹爪已失能，本次操作已结束。')
                if sent is not None and fresh_after and state.gripper_enabled is True:was_enabled=True
                target=(receipt['width'],receipt['effort'])
                if target!=sent:
                    driver.send_gripper_only(*target)
                    issued_at=time.monotonic()
                    sent=target
                    self.last={key:receipt[key] for key in ('mode','width','effort','unit')}
                    rt.gripper_setpoint=target[0]
                elif fresh_after and state.gripper_enabled is True:
                    if abs(state.gripper-target[0])<=.5:break
                if time.monotonic()-issued_at>=min(4.,rt.settings.arrival_timeout*.9):
                    rt.run.update(status='stopped',elapsed=round(time.monotonic()-start,3))
                    return
                rt.run['elapsed']=round(time.monotonic()-start,3)
                await asyncio.sleep(.02)
            rt.run.update(status='completed',completed=['gripper-only'])
            await rt.log(f'夹爪开度到位：目标 {receipt["width"]:.1f} mm，反馈 {state.gripper:.1f} mm。')
        except asyncio.CancelledError:
            raise
        except Exception as exc:
            err=exc if isinstance(exc,ProgramError) else ProgramError('GRIPPER_DRIVER',f'夹爪驱动调用失败：{type(exc).__name__}')
            rt.run['status']='error'
            await rt.emit(err.payload());await rt.log(err.msg,'error')
        finally:
            if self.live_target is receipt:self.live_target=None
            try:
                if sent:
                    driver.hold()
                    measured=driver.read_state()
                    if teaching is not None and rt.interaction.target is teaching and teaching['source']==receipt['mode'] and fresh_width(measured):
                        teaching['start']['gripper']=teaching['gripper']=measured.gripper
                        teaching['continuation_step']+=1
                        await rt.interaction.emit_target()
            except Exception as exc:
                rt.run['status']='error'
                err=ProgramError('GRIPPER_HOLD',f'夹爪停止保持未确认（{type(exc).__name__}）。请核对现场状态。')
                await rt.emit(err.payload());await rt.log(err.msg,'error')
            await rt.emit({'type':'run',**rt.run})
