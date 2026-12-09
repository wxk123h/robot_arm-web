"""Exercise model selection through the public websocket and scoped file APIs."""
import importlib
from fastapi.testclient import TestClient
from backend.runtime import Runtime

def test_switch_scopes_server_files_and_nero_export(tmp_path,monkeypatch):
    module=importlib.import_module('backend.app')
    app=module.create_app(Runtime())
    monkeypatch.setattr(module,'ROOT',tmp_path)
    (tmp_path/'projects').mkdir()
    with TestClient(app) as client,client.websocket_connect('/ws') as ws:
        welcome=ws.receive_json()
        headers={'X-Piper-Session':welcome['session']}
        for model,n in [('nero',7),('piper_x',6),('midi',6),('piper',6),('nero',7)]:
            ws.send_json({'type':'robot_select','robot_id':model})
            for _ in range(100):
                event=ws.receive_json()
                if event['type']=='robot_selected':break
            else:raise AssertionError('No model-switch acknowledgment')
            config=client.get('/api/config').json()
            assert config['robot']['id']==model and len(config['limits'])==n
            data={'schema':1,'name':'same','robot_id':model,'program':[],'poses':{'A':{'q':[0]*n,'gripper':35}}}
            result=client.post('/api/projects/same',headers=headers,json=data)
            assert result.status_code==200,result.text
            assert client.get('/api/projects/same').json()==data
            exported=client.post('/api/export-python',headers=headers,json=data)
            assert exported.status_code==200,exported.text
            compile(exported.text,'robot_program.py','exec')
            other='nero' if model=='piper' else 'piper'
            assert client.post('/api/projects/wrong',headers=headers,json={**data,'robot_id':other}).status_code==400
        assert (tmp_path/'projects/same.piper.json').exists()
        assert (tmp_path/'projects/nero/same.piper.json').exists()
        assert (tmp_path/'projects/midi/same.piper.json').exists()
        assert (tmp_path/'projects/piper_x/same.piper.json').exists()
