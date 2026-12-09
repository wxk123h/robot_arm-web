"""Exercise the common motion interlock with in-memory devices only."""
import asyncio
import json
import time
from contextlib import asynccontextmanager

import pytest

from backend.config import Settings
from backend.drivers.mock import MockDriver
from backend.runtime import Runtime
from backend.safety import ProgramError
from backend.classroom import MOTION_UNLOCK_CODE, allow_unlock_transport, motion_service


class ClassroomArm(MockDriver):
    allow_motion = True
    halted = False
    halt_reason = None
    age_ms = 0
    can_name = 'mock-classroom'

    def __init__(self, dof=6):
        super().__init__([0.0]*dof)
        self.enables = 0
        self.disables = 0

    def read_state(self):
        state = super().read_state()
        state.feedback_age_ms = self.age_ms
        return state

    def enable(self):
        self.enables += 1
        super().enable()

    def disable(self):
        self.disables += 1
        super().disable()

    def _guard(self, enabled=True):
        if not self.allow_motion or self.halted or self.age_ms > 100:
            raise ProgramError('MOCK_GUARD','模拟反馈保护')

    def renew_lease(self): pass
    def keepalive(self): pass
    def clear_halt(self): self.halted=False


@asynccontextmanager
async def station(model='piper'):
    arm = ClassroomArm(7 if model=='nero' else 6)
    rt = Runtime(arm, robot_id=model, time_scale=100)
    rt.motion_lock.set_active(True)
    rt.owner = 'student'
    await rt.command('student',{'type':'heartbeat'})
    try:
        yield rt, arm
    finally:
        await rt.shutdown()


def lesson(model='piper'):
    return {'schema':1,'name':'课堂程序','robot_id':model,'poses':{},
            'program':[{'op':'enable'},{'op':'speed','value':100},{'op':'joint','joint':1,'angle':2}]}


async def test_simulation_settings_are_separate_from_motion_station(tmp_path,monkeypatch):
    import backend.config as cfg
    monkeypatch.setattr(cfg,'ROOT',tmp_path)
    path=cfg.settings_path('piper');path.parent.mkdir(parents=True)
    path.write_text('{"speed":35,"require_simulation":false,"confirm_every_run":false}')
    original=path.read_bytes()
    sim=Runtime();sim.owner='student'
    next_settings=sim.settings.model_dump();next_settings['speed']=65
    await sim.command('student',{'type':'settings','settings':next_settings})
    assert path.read_bytes()==original
    assert Runtime().settings.speed==65
    teacher=Runtime(ClassroomArm());teacher.owner='student'
    assert teacher.settings.speed==35 and teacher.settings.require_simulation and teacher.settings.confirm_every_run
    with pytest.raises(ProgramError,match='工位基准设置'):
        await teacher.command('student',{'type':'settings','settings':next_settings})
    with pytest.raises(ProgramError,match='固定保护'):
        await sim.command('student',{'type':'settings','settings':{**next_settings,'require_simulation':False}})
    assert path.read_bytes()==original


async def test_expired_owner_stops_active_hardware_and_cannot_resume():
    async with station() as (rt,arm):
        rt.mode='real';rt.run['status']='running';rt.task=asyncio.create_task(asyncio.sleep(10))
        rt.heartbeats['student']=time.monotonic()-1
        await rt.start_services()
        for _ in range(20):
            if not rt.busy:break
            await asyncio.sleep(.02)
        assert not rt.busy and rt.run['status']=='error'
        with pytest.raises(ProgramError,match='没有可继续'):await rt.command('student',{'type':'resume'})
        assert arm.commands==0


async def test_sync_button_prepares_exact_measured_start_without_actuation():
    async with station('nero') as (rt,arm):
        arm.q[3]=arm.target[3]=27.5
        arm.gripper=arm.gripper_target=19
        await rt.command('student',{'type':'target_begin','source':'real','sync_sim':True})
        assert rt.interaction.target['start']=={'q':arm.read_state().q,'gripper':19}
        assert rt.sim.read_state().q==arm.read_state().q and rt.sim.gripper==19
        assert arm.enables==arm.commands==0


async def test_emergency_clear_on_motion_station_stays_locked_until_local_decision():
    async with station('midi') as (rt,arm):
        await rt.command('student',{'type':'robot_select','robot_id':'nero'})
        await rt.command('observer',{'type':'estop'})
        assert rt.estop and arm.halted
        with pytest.raises(ProgramError,match='解锁'):
            await rt.command('student',{'type':'estop_clear','confirmed':True})
        assert rt.estop and arm.halted
        await rt.command('student',{'type':'estop_clear','confirmed':True,'unlock_code':MOTION_UNLOCK_CODE})
        assert not rt.estop and not arm.halted and not rt.busy
        assert not rt.receipts and arm.enables==arm.commands==0


async def rehearse(rt):
    project=lesson(rt.robot_id)
    await rt.launch('student',project)
    await rt.task
    await rt.command('student',{'type':'heartbeat'})
    return {'type':'run','mode':'real','confirmed':True,'project':project}


@pytest.mark.parametrize('robot',['piper','nero','midi'])
@pytest.mark.parametrize('inline',[False,True])
async def test_correct_pin_unlocks_both_ui_paths_once(robot,inline):
    async with station(robot) as (rt,arm):
        action=await rehearse(rt)
        for bad in [None, '00000000', 'arm-on', 'ARM_ON', 'ARM–ON']:
            with pytest.raises(ProgramError,match='解锁码'):
                await rt.command('student',{**action,'unlock_code':bad})
        assert arm.enables==arm.commands==0
        if inline:
            await rt.command('student',{**action,'unlock_code':MOTION_UNLOCK_CODE})
        else:
            await rt.command('student',{'type':'motion_unlock','unlock_code':MOTION_UNLOCK_CODE})
            assert rt.state()['motion_unlocked'] and arm.enables==arm.commands==0
            await rt.command('student',action)
        assert not rt.state()['motion_unlocked']
        await rt.task
        assert rt.run['status']=='completed' and arm.enables==1 and arm.commands>0
        arm.q[:]=0;arm.target[:]=0
        await rt.command('student',{'type':'heartbeat'})
        with pytest.raises(ProgramError,match='解锁'):await rt.command('student',action)
        assert arm.enables==1


@pytest.mark.parametrize('event',['stop','estop','detach','takeover','switch','manual_lock','expiry','target'])
async def test_unused_pin_unlock_is_revoked(event):
    async with station() as (rt,arm):
        await rt.command('student',{'type':'motion_unlock','unlock_code':MOTION_UNLOCK_CODE})
        if event=='detach':await rt.detach('student')
        elif event=='takeover':await rt.command('other',{'type':'takeover','confirmed':True})
        elif event=='switch':await rt.command('student',{'type':'robot_select','robot_id':'nero'})
        elif event=='manual_lock':await rt.command('student',{'type':'motion_lock'})
        elif event=='expiry':rt.motion_lock.expires=time.monotonic()-1
        elif event=='target':await rt.command('student',{'type':'target_begin','source':'real'})
        else:await rt.command('observer' if event=='estop' else 'student',{'type':event})
        assert not rt.state()['motion_unlocked'] and arm.enables==arm.commands==0


async def test_unlock_cannot_replace_rehearsal_and_fresh_feedback():
    async with station() as (rt,arm):
        with pytest.raises(ProgramError,match='完整仿真'):
            await rt.launch('student',lesson(),'real',confirmed=True,unlock_code=MOTION_UNLOCK_CODE)
        action=await rehearse(rt)
        await rt.command('student',{'type':'motion_unlock','unlock_code':MOTION_UNLOCK_CODE})
        arm.age_ms=150
        with pytest.raises(ProgramError,match='反馈'):await rt.command('student',action)
        arm.age_ms=0;arm.q[0]=arm.target[0]=20
        with pytest.raises(ProgramError,match='起始姿态'):await rt.command('student',action)
        assert arm.enables==arm.commands==0


async def test_cancellation_while_checking_pin_protected_program(monkeypatch):
    async with station() as (rt,arm):
        action=await rehearse(rt)
        await rt.command('student',{'type':'motion_unlock','unlock_code':MOTION_UNLOCK_CODE})
        entered=asyncio.Event();release=asyncio.Event();original=rt.prepare
        async def slow(*args):
            entered.set();await release.wait();return await original(*args)
        monkeypatch.setattr(rt,'prepare',slow)
        execution=asyncio.create_task(rt.command('student',action))
        await asyncio.wait_for(entered.wait(),1)
        await rt.command('observer',{'type':'estop'})
        release.set()
        with pytest.raises(ProgramError):await execution
        assert not rt.state()['motion_unlocked'] and arm.enables==arm.commands==0


async def test_mistyped_code_can_be_corrected_and_stop_is_always_available():
    async with station() as (rt,arm):
        with pytest.raises(ProgramError,match='不正确'):
            await rt.command('student',{'type':'motion_unlock','unlock_code':'arm-on'})
        await rt.command('student',{'type':'motion_unlock','unlock_code':MOTION_UNLOCK_CODE})
        assert rt.state()['motion_unlocked'] and not arm.commands
        await rt.command('observer',{'type':'estop'})
        assert rt.estop and not rt.state()['motion_unlocked']
        assert arm.enables==arm.commands==0


async def test_manual_disable_and_resume_are_separately_locked():
    async with station() as (rt,arm):
        rt.mode='real'
        with pytest.raises(ProgramError,match='解锁'):await rt.command('student',{'type':'disable','confirmed':True})
        await rt.command('student',{'type':'disable','confirmed':True,'unlock_code':MOTION_UNLOCK_CODE})
        assert arm.disables==1 and not rt.state()['motion_unlocked']
        rt.task=asyncio.create_task(asyncio.sleep(10))
        rt.run['status']='paused';rt.pause_requested=True
        for kind in ['resume','step']:
            with pytest.raises(ProgramError,match='解锁'):await rt.command('student',{'type':kind})
            await rt.command('student',{'type':kind,'unlock_code':MOTION_UNLOCK_CODE})
            assert not rt.pause_requested and not rt.state()['motion_unlocked']
            rt.pause_requested=True
        rt.task.cancel();await asyncio.gather(rt.task,return_exceptions=True)


async def test_readonly_and_sim_never_issue_a_code(tmp_path):
    for arm in [None,ClassroomArm()]:
        if arm:arm.allow_motion=False
        rt=Runtime(arm);rt.owner='a'
        with motion_service(rt,tmp_path):
            assert not (tmp_path/'.runtime/teacher/unlock-code').exists()
            with pytest.raises(ProgramError,match='只读'):
                await rt.command('a',{'type':'motion_unlock','unlock_code':MOTION_UNLOCK_CODE})


def test_documented_code_survives_service_restart(tmp_path):
    from pathlib import Path
    readme = (Path(__file__).resolve().parents[2]/'README.md').read_text()
    assert f'`{MOTION_UNLOCK_CODE}`' in readme.splitlines()[2]
    for _ in range(2):
        rt=Runtime(ClassroomArm())
        with motion_service(rt,tmp_path):
            with pytest.raises(RuntimeError,match='已有'):
                with motion_service(Runtime(ClassroomArm()),tmp_path):pass
            rt.motion_lock.unlock('a','piper',MOTION_UNLOCK_CODE)
            assert rt.motion_lock.unlocked('a','piper') and not rt.motion_lock.unlocked('b','piper')
        assert not rt.motion_lock.unlocked('a','piper')
        assert not list(tmp_path.rglob('unlock-code'))


@pytest.mark.parametrize('scheme,peer,host,allowed',[
    ('ws','127.0.0.1','localhost:8000',True),('ws','::1','[::1]:8000',True),
    ('ws','192.0.2.5','192.0.2.1:8000',False),('ws','127.0.0.1','classroom.example',False),
    ('wss','192.0.2.5','classroom.example',True),
])
def test_pin_transport(scheme,peer,host,allowed):
    assert allow_unlock_transport(scheme,peer,host) is allowed
