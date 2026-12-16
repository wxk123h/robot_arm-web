import asyncio,copy,json,time
import numpy as np
import pytest
from scipy.spatial.transform import Rotation as R
from backend.config import Settings,ROOT
from backend.kinematics import Kinematics
from backend.safety import ProgramError,Safety
from backend.planner import Planner
from backend.interpreter import Context,preflight,validate_project,digest
from backend.drivers.base import ArmState
from backend.drivers.mock import MockDriver
from backend.runtime import Runtime

@pytest.fixture
def stack():
    s=Settings();k=Kinematics();return s,k,Planner(k,Safety(k,s))
def project(program,**kwargs):return {'schema':1,'poses':{},'program':program,**kwargs}
def test_fk_known_zero_reference(stack):
    _,k,_=stack
    # Independent URDF homogeneous composition at q=0.
    t=np.eye(4)
    for origin in k.origins:t=t@origin
    assert np.allclose(k.fk([0]*6),t@k.tcp,atol=1e-12)
def test_ik_roundtrip_randomized(stack):
    _,k,p=stack;rng=np.random.default_rng(72)
    for _ in range(80):
        q=rng.uniform(k.lower+10,k.upper-10);target=k.fk(q)
        found=k.ik(target,q+rng.normal(0,2,6));actual=k.fk(found)
        assert np.linalg.norm(actual[:3,3]-target[:3,3])<.00016
        assert np.linalg.norm(R.from_matrix(actual[:3,:3]@target[:3,:3].T).as_rotvec())<.0011
def test_ik_unreachable(stack):
    _,k,_=stack;t=k.fk([0,30,-30,0,0,0]);t[0,3]=3
    with pytest.raises(ProgramError,match='不可达'):k.ik(t,[0,30,-30,0,0,0])
def test_joint_speed_acceleration_endpoints(stack):
    s,k,p=stack;start=[0,30,-30,0,0,0];end=[30,60,-70,10,20,10];qs=p.joint(start,end,30)
    assert np.allclose(qs[0],start) and np.allclose(qs[-1],end)
    assert np.max(np.abs(np.diff(qs,axis=0)/.02))<=s.max_velocity*.3+.01
    assert np.max(np.abs(np.diff(qs,n=2,axis=0)/.02**2))<=s.acceleration*.5+.2
def test_cartesian_path_within_half_mm(stack):
    _,k,p=stack;q=[0,55,-75,0,35,0];t=k.fk(q);start=t[:3,3].copy();t[2,3]-=.025
    qs=p.linear(q,t,30)
    points=np.array([k.fk(a)[:3,3] for a in qs]);assert np.max(np.linalg.norm(points[:,:2]-start[:2],axis=1))<.0005
@pytest.mark.parametrize('q',[[0]*6,[151,30,-30,0,0,0],[0,float('nan'),-30,0,0,0],[0,30,-30,0,0]])
def test_joint_invalid(q,stack):
    with pytest.raises(ProgramError):stack[2].safety.joints(q)
@pytest.mark.parametrize('w,e',[(71,.3),(-1,.3),(20,1),(float('inf'),.1)])
def test_gripper_limits(w,e,stack):
    with pytest.raises(ProgramError):stack[2].safety.gripper(w,e)
def test_tracking_boundary(stack):
    stack[2].safety.tracking([2,30,-30,0,0,0],[0,30,-30,0,0,0])
    with pytest.raises(ProgramError):stack[2].safety.tracking([2.001,30,-30,0,0,0],[0,30,-30,0,0,0])
def test_table_and_workspace(stack):
    s,k,p=stack;s.table_z=500
    with pytest.raises(ProgramError,match='TCP'):p.safety.joints([0,30,-30,0,0,0])
def test_explicit_enable_required(stack):
    s,k,p=stack
    with pytest.raises(ProgramError,match='使能'):preflight(project([{'op':'joint','joint':1,'angle':10}]),p,s,ArmState())
@pytest.mark.parametrize('data',[project([{'op':'exec','code':'print(1)'}]),project([{'op':'if','condition':False,'then':[{'op':'evil'}]}])])
def test_whitelist_both_branches(data):
    with pytest.raises(ProgramError):validate_project(data)
def test_loops_functions_variables(stack):
    s,k,p=stack;state=ArmState();ctx=Context(project([{'op':'set','name':'sum','value':0},{'op':'for','name':'i','start':1,'end':5,'step':1,'body':[{'op':'change','name':'sum','value':{'var':'i'}}]}]),k,lambda:state,s)
    list(ctx.walk(ctx.project['program']));assert ctx.vars['sum']==15
def test_runtime_sensor_branch(stack):
    s,k,p=stack;state=ArmState(gripper=6);ctx=Context(project([]),k,lambda:state,s)
    assert ctx.value({'calc':'>','args':[{'get':'gripper'},5]})
    state.gripper=0;assert not ctx.value({'calc':'>','args':[{'get':'gripper'},5]})
@pytest.mark.parametrize('expr',[{'calc':'/','args':[1,0]},{'calc':'eval','args':['1+1']},{'get':'joint','index':0},{'calc':'item','args':[[1,2],4]}])
def test_expression_failures(expr,stack):
    s,k,_=stack
    with pytest.raises(ProgramError):Context(project([]),k,lambda:ArmState(),s).value(expr)
def test_infinite_loop_is_bounded(stack):
    s,k,p=stack;s.max_iterations=5
    with pytest.raises(ProgramError,match='次数'):preflight(project([{'op':'while','condition':True,'body':[]}]),p,s,ArmState())
def test_missing_pose(stack):
    s,k,p=stack
    with pytest.raises(ProgramError,match='姿态'):preflight(project([{'op':'enable'},{'op':'movej','pose':'不存在'}]),p,s,ArmState())
def test_digest_includes_poses_settings(stack):
    s,_,_=stack;p=project([{'op':'enable'}]);original=digest(p,s);p['poses']['a']={'q':[0,30,-30,0,0,0]};assert digest(p,s)!=original
    original=digest(p,s);s.speed=20;assert digest(p,s)!=original
@pytest.mark.parametrize('path',sorted((ROOT/'examples').glob('*.piper.json')),ids=lambda p:p.stem)
def test_all_examples_preflight(path,stack):
    s,k,p=stack
    example=json.loads(path.read_text())
    if path.name=='12-mujoco-sort.piper.json':
        # Plain model preflight must refuse a vision project without a station.
        rt=Runtime()
        with pytest.raises(ProgramError) as error:
            preflight(example,rt.planner,rt.settings,rt.start_snapshot("sim"))
        assert error.value.code=='OBB_SCENE'
        return
    result=preflight(example,p,s,ArmState())
    assert result['duration']>0 and result['trace']

async def beat(rt,owner='a'):
    while True:await rt.command(owner,{'type':'heartbeat'});await asyncio.sleep(.04)
async def wait_status(rt,status,timeout=2):
    end=time.monotonic()+timeout
    while rt.run['status']!=status and time.monotonic()<end:await asyncio.sleep(.01)
    assert rt.run['status']==status
async def test_simulation_receipt_after_success():
    rt=Runtime(time_scale=20);rt.owner='a';b=asyncio.create_task(beat(rt));await rt.start_services()
    p=project([{'op':'enable'},{'op':'speed','value':100},{'op':'joint','joint':1,'angle':3}])
    try:
        await rt.launch('a',p);await rt.task;assert rt.run['status']=='completed';assert rt.preview['hash'] in rt.receipts
        assert abs(rt.sim.read_state().q[0]-3)<.5
    finally:b.cancel();await asyncio.gather(b,return_exceptions=True);await rt.shutdown()
async def test_estop_preempts_trajectory_and_invalidates_receipt():
    rt=Runtime();rt.owner='a';b=asyncio.create_task(beat(rt));await rt.start_services()
    try:
        await rt.launch('a',project([{'op':'enable'},{'op':'joint','joint':1,'angle':30}]))
        await asyncio.sleep(.15);await rt.emergency_stop();count=rt.sim.commands;await asyncio.sleep(.1)
        assert rt.sim.commands==count;assert rt.estop and not rt.receipts
        with pytest.raises(ProgramError):await rt.launch('a',project([{'op':'enable'}]))
        await rt.command('a',{'type':'estop_clear','confirmed':True});assert not rt.estop
    finally:b.cancel();await asyncio.gather(b,return_exceptions=True);await rt.shutdown()
async def test_watchdog_no_automatic_resume():
    rt=Runtime();rt.owner='a';await rt.start_services();await rt.command('a',{'type':'heartbeat'})
    try:
        await rt.launch('a',project([{'op':'enable'},{'op':'joint','joint':1,'angle':30}]))
        await wait_status(rt,'paused',1);count=rt.sim.commands;await rt.command('a',{'type':'heartbeat'});await asyncio.sleep(.1)
        assert rt.run['status']=='paused' and rt.sim.commands==count
    finally:await rt.shutdown()
async def test_only_owner_can_move_observer_can_estop():
    rt=Runtime();rt.owner='a'
    with pytest.raises(ProgramError):await rt.command('b',{'type':'jog','joint':1,'delta':1})
    await rt.command('b',{'type':'estop'});assert rt.estop
async def test_prepare_cancelled_cannot_launch_later():
    rt=Runtime();rt.owner='a';original=rt.prepare
    async def slow(*args):await asyncio.sleep(.1);return await original(*args)
    rt.prepare=slow;task=asyncio.create_task(rt.launch('a',project([{'op':'enable'}])))
    await asyncio.sleep(.02);await rt.hard_stop()
    with pytest.raises(ProgramError,match='取消'):await task
    assert rt.sim.commands==0 and not rt.sim.enabled
async def test_single_step_and_takeover():
    rt=Runtime();rt.owner='a';b=asyncio.create_task(beat(rt));await rt.start_services()
    try:
        await rt.launch('a',project([{'op':'enable'},{'op':'wait','seconds':.1},{'op':'print','value':'done'}]),single=True)
        await wait_status(rt,'paused');assert rt.sim.enabled
        await rt.command('a',{'type':'step'});await asyncio.sleep(.03);await wait_status(rt,'paused')
        await rt.command('b',{'type':'takeover','confirmed':True});assert rt.owner=='b' and not rt.busy
    finally:b.cancel();await asyncio.gather(b,return_exceptions=True);await rt.shutdown()

async def test_drag_ik_follows_tcp_orientation():
    from scipy.spatial.transform import Rotation
    rt=Runtime();rt.owner='a';events=[];rt.emit=lambda e:events.append(e) or asyncio.sleep(0)
    q0=rt.sim.read_state().q;start=rt.kin.fk(q0)
    goal=start[:3,:3]@Rotation.from_euler('y',20,degrees=True).as_matrix()
    await rt.command('a',{'type':'ik','xyz':(start[:3,3]*1000).tolist(),'quat':Rotation.from_matrix(goal).as_quat().tolist()})
    reached=rt.kin.fk(events[-1]['q'])
    assert events[-1]['type']=='ik_result'
    assert np.degrees(Rotation.from_matrix(goal.T@reached[:3,:3]).magnitude())<0.2
    assert np.linalg.norm(reached[:3,3]-start[:3,3])<0.001
    with pytest.raises(ProgramError,match='朝向'):await rt.command('a',{'type':'ik','xyz':[0,0,0],'quat':[0,0,0,0]})
