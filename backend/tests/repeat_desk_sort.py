"""Run with python -m backend.tests.repeat_desk_sort nero 5 in a dedicated process."""
import asyncio
import json
import sys
from unittest.mock import patch

from backend.config import ROOT
from backend.piper_vision import PiperVisionDriver, verify_grasp
from backend.runtime import Runtime


async def repeat(robot, rounds):
    project = json.loads((ROOT / 'examples' / robot / '12-mujoco-sort.piper.json').read_text())
    runtime = Runtime(robot_id=robot)
    runtime.owner = 'offline'
    clock = 0.
    driver = PiperVisionDriver(runtime.kin, runtime.settings.max_velocity, clock=lambda: clock)
    sleep = asyncio.sleep

    async def advance(seconds):
        nonlocal clock
        clock += seconds
        if seconds:
            driver.read_state()
        await sleep(0)

    # Run planning synchronously to keep all model reads on the simulation clock.
    async def inline(function, *args, **kwargs):
        return function(*args, **kwargs)

    try:
        for trial in range(rounds):
            driver.reset('standard')
            runtime.set_vision_driver(driver)
            with patch('asyncio.sleep', advance), patch('asyncio.to_thread', inline):
                await runtime.launch('offline', project)
                await runtime.task
            assert runtime.run['status'] == 'completed', list(runtime.logs)[-2:]
            objects = driver.scene_state()['objects']
            for color in ('red', 'blue', 'yellow'):
                assert verify_grasp(driver, color, 'placed'), objects[color]
            print(json.dumps({'robot': robot, 'round': trial+1,
                              'xyz_m': {c: obj['xyz'] for c, obj in objects.items()}}), flush=True)
    finally:
        driver.close()


if __name__ == '__main__':
    asyncio.run(repeat(sys.argv[1], int(sys.argv[2])))
