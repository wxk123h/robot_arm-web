"""Software-only measurements. No inference of physical accuracy or safety latency."""
import asyncio,json,time,statistics,sys
from pathlib import Path
import numpy as np
import websockets
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from backend.kinematics import Kinematics
from backend.config import ROOT

async def main():
    k=Kinematics();rng=np.random.default_rng(123);timings=[];positions=[];orientations=[]
    from scipy.spatial.transform import Rotation as R
    for _ in range(200):
        q=rng.uniform(k.lower+12,k.upper-12);target=k.fk(q);begin=time.perf_counter();solution=k.ik(target,q+rng.normal(0,1,6));timings.append((time.perf_counter()-begin)*1000)
        actual=k.fk(solution);positions.append(np.linalg.norm(actual[:3,3]-target[:3,3])*1000);orientations.append(np.rad2deg(np.linalg.norm(R.from_matrix(actual[:3,:3]@target[:3,:3].T).as_rotvec())))
    result={'scope':'local software / model consistency only; not physical measurements','ik':{'seed_strategy':'Random q with 12 degree margin; seed q plus normal noise std 1 degree','cases':200,'median_ms':float(np.median(timings)),'p95_ms':float(np.percentile(timings,95)),'max_position_residual_mm':max(positions),'max_orientation_residual_deg':max(orientations)}}
    async with websockets.connect('ws://127.0.0.1:8000/ws',origin='http://127.0.0.1:8000') as ws:
        welcome=json.loads(await ws.recv())
        assert welcome['type']=='welcome' and welcome['client']==welcome['owner'],'Another browser controls this test service'
        async def beat():
            while True:await ws.send(json.dumps({'type':'heartbeat'}));await asyncio.sleep(.06)
        b=asyncio.create_task(beat());stamps=[]
        try:
            while len(stamps)<151:
                message=json.loads(await ws.recv())
                if message['type']=='state':
                    assert message['real'] is None,'Refuse benchmarks while hardware is present';stamps.append(time.perf_counter())
            periods=np.diff(stamps)*1000;result['websocket']={'state_messages':len(stamps),'mean_hz':1000/float(np.mean(periods)),'p95_interval_ms':float(np.percentile(periods,95))}
            p={'schema':1,'name':'bounded software latency test','poses':{},'program':[{'op':'enable'},{'op':'speed','value':100},{'op':'joint','joint':1,'angle':10}]}
            await ws.send(json.dumps({'type':'run','project':p,'mode':'sim'}))
            while True:
                m=json.loads(await ws.recv())
                if m['type']=='run' and m.get('status')=='running':break
            await asyncio.sleep(.15);begin=time.perf_counter();await ws.send(json.dumps({'type':'estop'}))
            while True:
                m=json.loads(await ws.recv())
                if m['type']=='estop' and m['active']:break
            result['mock_estop_websocket_ack_ms']=(time.perf_counter()-begin)*1000
            await ws.send(json.dumps({'type':'estop_clear','confirmed':True}))
        finally:b.cancel();await asyncio.gather(b,return_exceptions=True)
    result['hardware_commands_sent']=False
    (ROOT/'reports/software-benchmark.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps(result,ensure_ascii=False,indent=2))
asyncio.run(main())
