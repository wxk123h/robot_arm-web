import asyncio,time
import pytest
from backend.config import Settings
from backend.kinematics import Kinematics
from backend.interpreter import Context,preflight
from backend.drivers.base import ArmState
from backend.drivers.mock import MockDriver
from backend.classroom import MOTION_UNLOCK_CODE
from backend.runtime import Runtime
from backend.safety import ProgramError

def context():return Context({'schema':1,'poses':{},'program':[]},Kinematics(),lambda:ArmState(),Settings())
def test_return_function_scope_and_motion_rejection():
    c=context();c.vars['x']=99;c.project['functions']={'plus':{'args':['x','y'],'body':[],'return':{'calc':'+','args':[{'var':'x'},{'var':'y'}]}}}
    assert c.value({'call':'plus','args':[2,3]})==5 and c.vars['x']==99 and 'y' not in c.vars
    c.project['functions']['plus']['body']=[{'op':'joint','joint':1,'angle':1}]
    with pytest.raises(ProgramError,match='只能计算'):c.value({'call':'plus','args':[2,3]})
@pytest.mark.parametrize('where,index,expected',[('FROM_START',2,20),('FROM_END',1,30),('FIRST',1,10),('LAST',1,30)])
def test_list_get_modes(where,index,expected):
    c=context();c.vars['a']=[10,20,30];assert c.value({'calc':'list_get','args':[{'var':'a'},'GET',where,index]})==expected

def test_zero_based_list_access_and_mutation_preserve_legacy_indices():
    c=context()
    c.vars['a']=[10,20,30]
    where='FROM_START_ZERO'
    assert c.value({'calc':'list_get','args':[{'var':'a'},'GET',where,0]})==10
    assert c.value({'calc':'list_get','args':[{'var':'a'},'GET','FROM_START',1]})==10
    assert c.value({'calc':'list_sublist','args':[{'var':'a'},where,0,where,1]})==[10,20]
    list(c.walk([{'op':'list_set','list':{'var':'a'},'where':where,'index':0,'mode':'SET','value':40}]))
    list(c.walk([{'op':'list_set','list':{'var':'a'},'where':where,'index':3,'mode':'INSERT','value':50}]))
    list(c.walk([{'op':'list_remove','list':{'var':'a'},'where':where,'index':0}]))
    assert c.vars['a']==[20,30,50]
    for index in (-1,3,0.5,True):
        with pytest.raises(ProgramError,match='从 0 开始'):
            c.list_get(c.vars['a'],'GET',where,index)
def test_list_mutation_and_sublist():
    c=context();c.vars['a']=[1,2,3]
    list(c.walk([{'op':'list_set','list':{'var':'a'},'where':'LAST','mode':'INSERT','value':4}]))
    assert c.vars['a']==[1,2,3,4]
    list(c.walk([{'op':'list_remove','list':{'var':'a'},'where':'FROM_END','index':2}]))
    assert c.vars['a']==[1,2,4]
    assert c.value({'calc':'list_sublist','args':[{'var':'a'},'FROM_START',2,'LAST',1]})==[2,4]
    assert c.value({'calc':'list_get','args':[{'var':'a'},'GET_REMOVE','FIRST',1]})==1
    assert c.vars['a']==[2,4]
def test_lists_bounded_and_math():
    c=context()
    with pytest.raises(ProgramError):c.value({'calc':'list_repeat','args':[0,1001]})
    assert c.value({'calc':'list_sort','args':[[3,1,2],'NUMERIC',1]})==[1,2,3]
    assert c.value({'calc':'list_reverse','args':[[1,2]]})==[2,1]
    assert c.value({'calc':'list_split','args':['a,b',',','SPLIT']})==['a','b']
    assert c.value({'pose_ref':'A','offset':[1,2,3]})=={'pose':'A','offset':[1,2,3]}
async def test_cycle_preview_includes_transition_and_hash():
    r=Runtime();p={'schema':1,'poses':{},'program':[{'op':'enable'},{'op':'joint','joint':1,'angle':4}]}
    once=await r.prepare(p,cycles=1);twice=await r.prepare(p,cycles=2)
    assert once['hash']!=twice['hash'];assert twice['duration']>once['duration']
    assert twice['duration']<2*once['duration'] # second iteration starts at its previous endpoint
    assert twice['cycles']==2

class FakeReal(MockDriver):
    allow_motion=True;halted=False;halt_reason=None
    def renew_lease(self):pass
    def _guard(self,enabled=True):pass
    def keepalive(self):pass
    def clear_halt(self):self.halted=False

async def test_real_gate_hash_start_and_confirmation_without_hardware():
    r=Runtime(hardware=FakeReal(),time_scale=20);r.sim=MockDriver([0,30,-30,0,0,0]);r.owner='a';await r.start_services()
    p={'schema':1,'poses':{},'program':[{'op':'enable'},{'op':'speed','value':100},{'op':'joint','joint':1,'angle':2}]}
    async def beat():
        while True:await r.command('a',{'type':'heartbeat'});await asyncio.sleep(.03)
    b=asyncio.create_task(beat())
    try:
        with pytest.raises(ProgramError,match='完整仿真'):await r.launch('a',p,'real',confirmed=True)
        await r.launch('a',p,'sim');await r.task;assert r.run['status']=='completed'
        with pytest.raises(ProgramError,match='确认'):await r.launch('a',p,'real')
        with pytest.raises(ProgramError,match='完整仿真'):await r.launch('a',p,'real',cycles=2,confirmed=True)
        r.hardware.q[0]=10;r.hardware.target[0]=10
        with pytest.raises(ProgramError,match='起始姿态'):await r.launch('a',p,'real',confirmed=True)
        r.hardware.q[0]=0;r.hardware.target[0]=0
        r.motion_lock.set_active(True)
        with pytest.raises(ProgramError,match='解锁'):
            await r.launch('a',p,'real',confirmed=True)
        assert r.hardware.commands==0
        await r.launch('a',p,'real',confirmed=True,unlock_code=MOTION_UNLOCK_CODE)
        await r.task;assert r.run['status']=='completed' and r.hardware.commands>0
    finally:b.cancel();await asyncio.gather(b,return_exceptions=True);await r.shutdown()
