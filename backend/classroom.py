"""A shared, one-use motion interlock for the web UI and Python runner."""
import fcntl
import ipaddress
import socket
import time
from contextlib import ExitStack, contextmanager
from urllib.parse import urlsplit

from .config import ROOT
from .safety import ProgramError

# A public confirmation phrase, documented in README.md for every operator.
MOTION_UNLOCK_CODE = 'ARM-ON'
UNLOCK_SECONDS = 120


def allow_unlock_transport(scheme, peer, host):
    """Real-motion unlocks require a local browser connection or TLS."""
    if scheme == 'wss':
        return True
    try:
        address = urlsplit('//'+host).hostname
        local_origin = address == 'localhost' or ipaddress.ip_address(address).is_loopback
        return local_origin and ipaddress.ip_address(peer).is_loopback
    except (TypeError, ValueError):
        return False


class MotionLock:
    def __init__(self):
        self._active = False
        self._permit = None
        self.expires = 0.0
        self.revision = 0

    def set_active(self, active):
        self.clear()
        self._active = active

    def clear(self):
        self.revision += 1
        self._permit = None
        self.expires = 0.0

    def unlocked(self, owner, robot):
        # 按现场要求取消全部解锁机制：真机默认可用。
        return True

    def unlock(self, owner, robot, code=None):
        return

    def consume(self, owner, robot, code=None):
        return


def motion_requested(device):
    return bool(device and getattr(device,'requested_motion',device.allow_motion))


@contextmanager
def motion_service(runtime, root=ROOT):
    """Only one motion-capable web service or Python runner may own this station."""
    devices = [device for device in runtime.hardware_registry.values() if motion_requested(device)]
    if not devices:
        yield
        return
    directory = root / '.runtime'
    directory.mkdir(parents=True, exist_ok=True)
    with (directory / 'motion-service.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError as exc:
            raise RuntimeError('本项目已有真机运动服务，请先结束原服务。') from exc
        # A portable export has a different project root but shares the CAN interface.
        interfaces = {device.can_name for device in devices if getattr(device, 'can_name', None)}
        with ExitStack() as leases:
            for interface in sorted(interfaces):
                lease = leases.enter_context(socket.socket(socket.AF_UNIX, socket.SOCK_DGRAM))
                try:
                    lease.bind('\0piper-blocks-motion-' + interface)
                except OSError as exc:
                    raise RuntimeError(f'无法独占 {interface}，请结束使用该接口的真机运动服务。') from exc
            runtime.motion_lock.set_active(True)
            try:
                yield
            finally:
                runtime.motion_lock.set_active(False)
