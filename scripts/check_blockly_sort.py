"""Run only the native PiPER MuJoCo station. No SDK or hardware driver."""
import asyncio
import json
import sys
from pathlib import Path

from backend.runtime import Runtime
from backend.piper_vision import OBJECTS, PiperVisionDriver, verify_grasp


async def check(path):
    project = json.loads(path.read_text())
    runtime = Runtime()
    runtime.owner = 'sort-test'
    station = PiperVisionDriver(runtime.kin, runtime.settings.max_velocity, 'standard')
    runtime.set_vision_driver(station)

    async def sample():
        # Keep the same periodic event-loop wakeups as the web broadcaster.
        while True:
            await asyncio.sleep(.02)

    sampler = asyncio.create_task(sample())
    try:
        await runtime.launch('sort-test', project, mode='sim')
        while not runtime.task.done():
            await asyncio.sleep(.05)
        status = await runtime.task
        station.read_state()
        objects = station.scene_state()['objects']
        result = {c: {'placed': bool(verify_grasp(station, c, 'placed')),
                      'center_mm': [round(x*1000, 3) for x in objects[c]['xyz']]}
                  for c in OBJECTS}
        print(json.dumps({'file': path.name, 'layout':'standard', 'status': status,
                          'last_block':runtime.run['block'], 'objects': result},
                         ensure_ascii=False, indent=2), flush=True)
        if status != 'completed' or not all(v['placed'] for v in result.values()):
            raise RuntimeError(list(runtime.logs)[-3:])
    finally:
        sampler.cancel()
        await asyncio.gather(sampler, return_exceptions=True)
        runtime.set_vision_driver(None)


if __name__ == '__main__':
    source = Path(sys.argv[1]) if len(sys.argv)>1 else Path('examples/12-mujoco-sort.piper.json')
    asyncio.run(check(source))
