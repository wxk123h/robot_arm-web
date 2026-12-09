"""Preflight and execute all examples with accelerated MockDriver, never CAN."""
import asyncio,json,sys,time,tracemalloc
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from backend.runtime import Runtime
from backend.config import ROOT
from backend.interpreter import preflight
from backend.drivers.base import ArmState
async def main():
    results=[]
    source=ROOT/('reports/compiled-examples' if '--compiled' in sys.argv else 'examples')
    for path in sorted(source.glob('*.piper.json')):
        rt=Runtime(time_scale=100);rt.owner='test';data=json.loads(path.read_text());start=time.perf_counter()
        async def heartbeat():
            while True:await rt.command('test',{'type':'heartbeat'});await asyncio.sleep(.05)
        await rt.start_services();beat=asyncio.create_task(heartbeat())
        try:
            await rt.launch('test',data);await asyncio.wait_for(rt.task,60)
            result={'example':path.name,'status':rt.run['status'],'wall_s':round(time.perf_counter()-start,3),'planned_s':rt.preview['duration'],'commands':rt.sim.commands,'hardware_commands_sent':False,'last_logs':[x['msg'] for x in list(rt.logs)[-3:]]}
            if rt.run['status']!='completed':result['error']='执行未完成'
            print(json.dumps(result,ensure_ascii=False),flush=True);results.append(result)
        finally:beat.cancel();await asyncio.gather(beat,return_exceptions=True);await rt.shutdown()
    (ROOT/('reports/mock-compiled-examples.json' if '--compiled' in sys.argv else 'reports/mock-examples.json')).write_text(json.dumps(results,ensure_ascii=False,indent=2))
    return all(r['status']=='completed' for r in results)
if __name__=='__main__':sys.exit(0 if asyncio.run(main()) else 1)
