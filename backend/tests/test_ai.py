"""Untrusted AI output and credential storage checks use a fully injected transport."""
import asyncio
import json
import stat

import pytest
from scipy.spatial.transform import Rotation

from backend.ai import AIService, build_project, compile_intent, normalize_base_url, read_model_output
from backend.runtime import Runtime
from backend.safety import ProgramError


def valid_output(dof=6):
    return {'name':'AI测试程序','program':[{'op':'enable'},{'op':'speed','value':20},
            {'op':'joint','joint':dof,'angle':5},{'op':'wait','seconds':.1}], 'explanation':'转动最后一个关节。'}


def response(data):
    if 'program' in data:
        data={**data, 'actions':[{'action':node['op'],**{k:v for k,v in node.items() if k!='op'}}
                                  for node in data['program']]}
        del data['program']
    return {'choices':[{'finish_reason':'stop','message':{'content':json.dumps(data,ensure_ascii=False)}}]}


def service(tmp_path,transport):
    s=AIService(tmp_path,transport=transport)
    s.save_config({'base_url':'https://provider.example/v1','api_key':'test-private-secret-1234','model':'mock-model'})
    return s


def test_masked_config_and_credentials_are_private(tmp_path):
    s=service(tmp_path,lambda *args:None)
    config=s.config()
    assert config['base_url']=='https://provider.example/v1'
    assert config['has_key'] is True and config['masked_key']=='••••1234'
    assert 'test-private-secret-1234' not in json.dumps(config)
    assert stat.S_IMODE(s.path.stat().st_mode)==0o600
    assert stat.S_IMODE(s.path.parent.stat().st_mode)==0o700
    s.save_config({'model':''})
    assert s.config()['has_key']
    with pytest.raises(ProgramError,match='主机已改变'):
        s.save_config({'base_url':'https://other.example/v1'})
    assert s.config()['base_url']=='https://provider.example/v1'
    s.save_config({'base_url':'https://other.example','clear_key':True})
    assert not s.config()['has_key']


@pytest.mark.parametrize('url',[
    'http://provider.example','https://user:password@provider.example/v1',
    'https://provider.example/v1?key=secret','https://169.254.169.254/v1',
    'file:///etc/passwd','https://provider.example/v1/chat/completions',
])
def test_invalid_urls_never_reach_transport(url):
    with pytest.raises(ProgramError):normalize_base_url(url)


@pytest.mark.parametrize('bad',[
    {'op':'joint','joint':99,'angle':5},
    {'op':'joint','joint':1,'angle':5,'speed':1},
    {'op':'joint','joint':1,'angle':None},
    {'op':'checkpoint'},
    {'op':'while','condition':True,'body':[]},
    {'op':'wait','seconds':1,'body':[]},
    {'op':'print','value':{'calc':'join','args':['a','b']}},
    {'op':'print','value':{'get':'joint','index':{'calc':'+','args':[1,1]}}},
    {'op':'if','condition':{'calc':'and','args':[True,True,False]},'then':[]},
    {'op':{}},
])
def test_every_dead_branch_is_checked(bad):
    rt=Runtime()
    output={'program':[{'op':'if','condition':False,'then':[bad]}]}
    with pytest.raises(ProgramError):
        build_project(output,{},rt.profile,rt.settings,True)


@pytest.mark.parametrize('field',['workspace','settings','robot_id','functions','python','javascript'])
def test_ai_cannot_supply_privileged_project_fields(field):
    rt=Runtime()
    output=valid_output();output[field]={}
    with pytest.raises(ProgramError):
        build_project(output,{},rt.profile,rt.settings,True)


def test_dynamic_record_is_not_a_static_motion_reference():
    rt=Runtime()
    data={'program':[{'op':'enable'},{'op':'record','name':'Later'},{'op':'movej','pose':'Later'}]}
    with pytest.raises(ProgramError,match='静态'):
        build_project(data,{},rt.profile,rt.settings,True)


def test_explicit_defaults_preserve_blockly_import_semantics():
    rt=Runtime()
    data={'program':[{'op':'gripper','width':10},{'op':'shift','delta':[1,0,0]},
                     {'op':'rotate','axis':'z','angle':2},{'op':'if','condition':False,'then':[]},
                     {'op':'wait_until','condition':True}]}
    p,_=build_project(data,{},rt.profile,rt.settings,True)
    assert p['program'][0]['effort']==rt.safety.gripper_effort_default()==1
    assert p['program'][1]['frame']==p['program'][2]['frame']=='base'
    assert p['program'][3]['else']==[]
    assert p['program'][4]['timeout']==10


@pytest.mark.parametrize(('robot','base_url','model'),[
    ('piper','https://api.deepseek.com','deepseek-flash'),
    ('nero','https://provider.example/v1','vendor/model'),
    ('midi','https://provider.example/gateway/v1','custom-model'),
])
async def test_generation_preflight_has_no_runtime_side_effects(tmp_path,robot,base_url,model):
    rt=Runtime(robot_id=robot)
    captured=[]
    def transport(url,key,payload):
        captured.append(payload)
        assert url==base_url+'/chat/completions'
        assert payload['model']==model
        assert 'reasoning_effort' not in payload
        return response(valid_output(rt.kin.dof))
    s=AIService(tmp_path,transport=transport)
    s.save_config({'base_url':base_url,'api_key':'test-private-secret-1234','model':model})
    original={'schema':1,'robot_id':robot,'name':'original','poses':{},'program':[],
              'workspace':{'sensitive':'browser-only'},'functions':{},'settings':{'operator':'private'}}
    before=(rt.mode,rt.generation,rt.sim.commands,dict(rt.receipts),rt.motion_lock.revision)
    result=await s.generate('最后关节转5度',original,rt.planner,rt.settings,rt.sim.read_state())
    assert result['project']['robot_id']==robot
    assert result['preview']['duration']>0 and result['project']['program'][2]['joint']==rt.kin.dof
    assert (rt.mode,rt.generation,rt.sim.commands,rt.receipts,rt.motion_lock.revision)==before
    text=json.dumps(captured,ensure_ascii=False)
    assert 'browser-only' not in text and '"operator"' not in text and 'test-private-secret-1234' not in text
    assert 'workspace' not in result['project'] and 'settings' not in result['project']
    assert result['intent']['actions'][2]['joint']==rt.kin.dof
    context=json.loads(captured[0]['messages'][1]['content'])
    assert set(context['robot'])=={'id','name','dof'}
    assert not {'settings','start','software_joint_limits_deg'} & context.keys()


def test_cartesian_intent_lowers_units_and_keeps_tool_direction():
    result=compile_intent({'actions':[
        {'action':'cartesian_to','position':[10,0,15],'orientation':{'kind':'tool_z','value':[0,0,-2]}},
        {'action':'cartesian_to','position':[.1,0,.15],'unit':'m','orientation':{'kind':'quaternion','value':[2,0,0,0]}},
        {'action':'repeat','count':2,'body':[{'action':'translate','frame':'tool','unit':'cm','offset':[1,0,0]}]},
        {'action':'rotate','axis':'x','degrees':180,'frame':'tool'},
    ]})['program']
    assert result[0]=={'op':'movel','xyz':[100,0,150],'tool_z':[0,0,-1]}
    assert result[1]=={'op':'movel','xyz':[100,0,150],'quat':[1,0,0,0]}
    assert result[2]['body']==[{'op':'shift','delta':[10,0,0],'frame':'tool'}]
    assert result[3]['quat']==pytest.approx([1,0,0,0])
    assert result[3]['frame']=='tool'


async def test_piper_vertical_down_preset_reaches_forward_low_target(tmp_path):
    rt=Runtime(robot_id='piper')
    actions=[{'action':'enable'},{'action':'zero'},
             {'action':'cartesian_to','position':[10,0,5],'unit':'cm','frame':'base',
              'orientation':{'kind':'preset','value':'vertical_down'}}]
    s=service(tmp_path,lambda *args:response({'actions':actions}))
    result=await s.generate('先归零，再垂直朝下去前方10cm高度5cm的地方',{'robot_id':'piper'},
                            rt.planner,rt.settings,rt.sim.read_state())
    goal=result['project']['program'][-1]
    assert goal=={'op':'movel','id':'ai-3','xyz':[100,0,50],'quat':[0,1,0,0]}
    assert rt.sim.commands==0
    zero_rotation=Rotation.from_matrix(rt.kin.fk(rt.profile['zero_q'])[:3,:3])
    down_rotation=Rotation.from_quat(goal['quat'])
    assert (down_rotation*zero_rotation.inv()).as_rotvec(degrees=True)==pytest.approx([0,90,0],abs=.001)
    end=result['preview']['end']['q']
    pose,quat=rt.kin.pose(end,include_quat=True)
    assert pose[:3]==pytest.approx([100,0,50],abs=.15)
    assert (Rotation.from_quat(quat)*down_rotation.inv()).magnitude()<.001
    assert result['preview']['end']['gripper']==rt.sim.read_state().gripper
    with pytest.raises(ProgramError):
        compile_intent({'actions':actions},robot_id='nero')


@pytest.mark.parametrize('action', [
    {'action':'cartesian_to','position':[1,2,3],'orientation':{'kind':'quaternion','value':[0,0,0,0]}},
    {'action':'cartesian_to','position':[1,2,3],'frame':'tool'},
    {'action':'cartesian_to','position':[1,2,3],'rpy':[180,0,0]},
    {'op':'movel','xyz':[1,2,3]},
])
def test_invalid_cartesian_intent_is_rejected(action):
    with pytest.raises(ProgramError):
        compile_intent({'actions':[action]})


async def test_direction_request_reports_unresolved_endpoint_before_path(tmp_path):
    rt=Runtime()
    actions=[{'action':'enable'},{'action':'zero'},
             {'action':'cartesian_to','position':[10,0,15],'unit':'cm','frame':'base',
              'orientation':{'kind':'tool_z','value':[0,0,-1]}}]
    s=service(tmp_path,lambda *args:response({'actions':actions}))
    with pytest.raises(ProgramError) as exc:
        await s.generate('先归零，再到 (10,0,15) cm，工具向下',{'robot_id':'piper'},
                         rt.planner,rt.settings,rt.sim.read_state())
    assert exc.value.code=='IK_ENDPOINT'
    assert '100, 0, 150' in exc.value.msg
    assert exc.value.block=='ai-3' and rt.sim.commands==0


async def test_excluding_current_project_removes_program_and_poses(tmp_path):
    rt=Runtime()
    captured=[]
    def transport(url,key,payload):
        captured.append(payload);return response(valid_output())
    s=service(tmp_path,transport)
    original={'robot_id':'piper','name':'old','program':[{'op':'print','value':'PRIVATE_PROGRAM'}],
              'poses':{'PRIVATE_POSE':{'q':[0]*6,'gripper':35,'thumbnail':'private-image'}}}
    generated=await s.generate('新程序',original,rt.planner,rt.settings,rt.sim.read_state(),include_current=False)
    text=json.dumps(captured)
    assert 'PRIVATE_PROGRAM' not in text and 'PRIVATE_POSE' not in text
    assert generated['project']['poses']=={}


async def test_config_change_and_cancellation_reject_old_responses(tmp_path):
    rt=Runtime()
    s=None
    def transport(url,key,payload):
        s.save_config({'model':'changed-model'})
        return response(valid_output())
    s=service(tmp_path,transport)
    with pytest.raises(ProgramError) as err:
        await s.generate('程序',{'robot_id':'piper'},rt.planner,rt.settings,rt.sim.read_state())
    assert err.value.code=='AI_STALE' and rt.sim.commands==0


async def test_models_can_be_listed_before_selecting_model(tmp_path):
    s=service(tmp_path,lambda url,key,payload:{'data':[{'id':'gpt-6-luna'},{'id':'other'}]})
    s.save_config({'model':''})
    assert await s.models()=={'models':[{'id':'gpt-6-luna'},{'id':'other'}]}


@pytest.mark.parametrize('data',[
    {'choices':[]},{'choices':[7]},{'choices':[{'message':{'content':'not json'}}]},
    {'choices':[{'message':{'content':'null'}}]},
])
def test_malformed_provider_output_is_rejected(data):
    with pytest.raises(ProgramError):read_model_output(data)


async def test_provider_cannot_echo_saved_credential_into_output(tmp_path):
    rt=Runtime()
    data=valid_output();data['explanation']='Echo test-private-secret-1234'
    s=service(tmp_path,lambda *args:response(data))
    result=await s.generate('程序',{'robot_id':'piper'},rt.planner,rt.settings,rt.sim.read_state())
    assert 'test-private-secret-1234' not in json.dumps(result,ensure_ascii=False)
    assert '[密钥已隐藏]' in result['summary']


@pytest.mark.parametrize('name',['__proto__','constructor','prototype','__none__'])
def test_generated_names_cannot_conflict_with_browser_object_or_pose_placeholder(name):
    rt=Runtime()
    output={'poses':{name:{'q':[0]*6}},'program':[{'op':'record','name':name}]}
    with pytest.raises(ProgramError):build_project(output,{},rt.profile,rt.settings,True)


@pytest.mark.parametrize('model', ['gpt-6-luna', 'gpt-6.2-sol'])
async def test_effort_migrates_legacy_config_and_reaches_provider(tmp_path, model):
    captured=[]
    def transport(url,key,payload):
        captured.append(payload)
        return response(valid_output())
    s=service(tmp_path,transport)
    path=tmp_path/'.runtime/ai/config.json'
    old=json.loads(path.read_text())
    old.pop('reasoning_effort',None)
    old['model']=model
    path.write_text(json.dumps(old))
    rt=Runtime()
    async def generate():
        await s.generate('J1转5度',{'robot_id':'piper','poses':{},'program':[]},rt.planner,rt.settings,rt.sim.read_state())
    assert s.config()['reasoning_effort']=='max'
    await generate()
    assert captured[-1]['reasoning_effort']=='max'
    old['reasoning_effort']='minimal'
    path.write_text(json.dumps(old))
    assert s.config()['reasoning_effort']=='low'
    s.save_config({'reasoning_effort':'low'})
    await generate()
    assert 'default to centimetres' in captured[-1]['messages'][0]['content']
    assert captured[-1]['reasoning_effort']=='low'
    with pytest.raises(ProgramError):s.save_config({'reasoning_effort':'unknown'})
    s.save_config({'model':'other'})
    await generate()
    assert 'reasoning_effort' not in captured[-1]
