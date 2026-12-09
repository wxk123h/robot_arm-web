"""Browser acceptance fixture. All reads, role configuration and motion counters live in memory."""
import os
import threading
from pathlib import Path

from fastapi.staticfiles import StaticFiles

if os.getenv('PIPER_HARDWARE') != '0' or os.getenv('PIPER_ALLOW_MOTION') != '0':
    raise RuntimeError('Native-role UI fixture requires both hardware settings to be explicitly disabled.')

from backend.app import create_app
from backend.runtime import Runtime
from backend.tests.test_native_linkage import Arm


class StationArm(Arm):
    can_name = 'mock-native-browser'

    def __init__(self):
        super().__init__()
        self.stop_event = threading.Event()

    def connect(self): pass
    def reconnect_receive(self): pass
    def close(self):
        self.stop_event.set()
        super().close()


arm = StationArm()
rt = Runtime(arm)
app = create_app(rt)
frontend = next(route for route in app.router.routes if route.name == 'frontend')
app.router.routes.remove(frontend)


@app.get('/__fixture/native')
def events():
    return {'fixture':arm.can_name, 'role_calls':arm.role_calls, 'joint_or_gripper_commands':arm.commands,
            'enables':arm.enables, 'disables':arm.disables}


if os.getenv('PIPER_NATIVE_TEST_DIST'):
    frontend.app=StaticFiles(directory=Path(os.environ['PIPER_NATIVE_TEST_DIST']), html=True)
app.router.routes.append(frontend)
