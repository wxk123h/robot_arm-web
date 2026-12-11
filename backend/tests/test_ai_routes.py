"""Exercise the session boundary and stale-result rejection without external model calls."""
import asyncio
import importlib
import httpx
import pytest
from backend.runtime import Runtime

PROJECT={'schema':1,'robot_id':'piper','name':'AI request','poses':{},'program':[]}
GENERATED={'schema':1,'robot_id':'piper','name':'AI result','poses':{},
           'program':[{'op':'enable'},{'op':'joint','joint':1,'angle':5}]}

class FakeAI:
    def __init__(self):
        self.entered=asyncio.Event()
        self.released=asyncio.Event()
        self.released.set()
    def config(self):return {'base_url':'https://example.invalid/v1','model':'fixture','has_key':True,'masked_key':'••••test'}
    def save_config(self,data):return self.config()
    async def models(self):return {'models':[{'id':'fixture'}]}
    async def generate(self,*args,**kwargs):
        self.entered.set()
        await self.released.wait()
        return {'project':GENERATED,'summary':'J1 changes','preview':{'duration':1,'ranges':[[0,5]]*6,'warnings':[]}}

@pytest.fixture
def fixture(monkeypatch):
    module=importlib.import_module('backend.app')
    service=FakeAI()
    monkeypatch.setattr(module,'AIService',lambda root:service)
    rt=Runtime()
    rt.owner='a';rt.sessions['a']='fixture-current-token'
    app=module.create_app(rt)
    return rt,service,app

async def test_ai_http_uses_current_control_window_and_never_creates_motion(fixture):
    rt,service,app=fixture
    headers={'X-Piper-Session':'fixture-current-token'}
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app),base_url='http://testserver') as client:
        for method,path,payload in [
            ('GET','/api/ai/config',None),('POST','/api/ai/config',{}),
            ('POST','/api/ai/models',{}),('POST','/api/ai/generate',{'prompt':'J1','project':PROJECT})]:
            response=await client.request(method,path,json=payload)
            assert response.status_code==403
        assert (await client.get('/api/ai/config',headers=headers)).json()['has_key']
        assert (await client.post('/api/ai/models',headers=headers,json={})).json()=={'models':[{'id':'fixture'}]}
        result=(await client.post('/api/ai/generate',headers=headers,json={'prompt':'J1','project':PROJECT})).json()
        assert result['project']==GENERATED
        assert result['python_filename']=='piper_sdk.py'
        assert 'arm.move_joint(1, 5)' in result['python']
        assert 'from backend' not in result['python']
        compile(result['python'],'preview.py','exec')
        assert not rt.sim.enabled and rt.sim.commands==0 and not rt.receipts and rt.mode=='sim'
        wrong={**PROJECT,'robot_id':'nero'}
        assert (await client.post('/api/ai/generate',headers=headers,json={'prompt':'J1','project':wrong})).status_code==400

@pytest.mark.parametrize('change',['owner','robot','stop'])
async def test_ai_inflight_result_cannot_apply_to_changed_runtime(fixture,change):
    rt,service,app=fixture
    service.released.clear()
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app),base_url='http://testserver') as client:
        task=asyncio.create_task(client.post('/api/ai/generate',headers={'X-Piper-Session':'fixture-current-token'},
                                           json={'prompt':'J1','project':PROJECT}))
        await asyncio.wait_for(service.entered.wait(),1)
        if change=='owner':await rt.command('b',{'type':'takeover','confirmed':True})
        elif change=='robot':await rt.command('a',{'type':'robot_select','robot_id':'nero'})
        else:await rt.command('a',{'type':'stop'})
        service.released.set()
        response=await task
        assert response.status_code==400 and response.json()['code']=='AI_STALE'
        assert rt.sim.commands==0 and not rt.receipts
