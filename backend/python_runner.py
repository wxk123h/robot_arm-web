"""Run only server-generated action functions on the station's existing command loop."""
import asyncio
import hashlib
import inspect
import secrets
import threading
from types import CodeType, FunctionType
from collections import deque
from dataclasses import dataclass

from .agilex_blocks import Arm
from .interpreter import validate_project, without_pose_images
from .safety import ProgramError
from .sdk_export import Compiler, SUPPORTED_ROBOTS, editable_header, render_sdk_python


@dataclass
class Source:
    text: str
    program: str
    lines: dict
    filename: str

    @property
    def digest(self):
        return hashlib.sha256(self.text.encode()).hexdigest()

    def response(self):
        return dict(source=self.text, digest=self.digest, lines=self.lines, filename=self.filename)


def render_source(project, view):
    robot = project.get('robot_id', 'piper')
    validate_project(project, robot)
    compiler = Compiler(project.get('functions', {}), project.get('program', []))
    if view == 'teaching':
        program = compiler.program(project)
        poses = without_pose_images(project).get('poses', {})
        header = editable_header(robot, project.get('name', '新工程'), poses)
        text = f"""# 关节角用度，位置用毫米。
{program}


{header}


if __name__ == '__main__':
    import sys
    from pathlib import Path
    sys.path.append(str(Path.cwd()))
    from backend.agilex_blocks import preview
    preview(run, ROBOT_ID, POSES)
"""
    elif view in ('sdk', 'full') and robot in SUPPORTED_ROBOTS:
        text = render_sdk_python(project, compact=False, linked=view == 'sdk', compiler=compiler)
        program = compiler.source
    else:
        raise ProgramError('PYTHON_VIEW', '当前机型不支持此 Python 视图。')
    compile(text, '<export>', 'exec')
    offset = text[:text.index(program)].count('\n')
    lines = {line + offset: block for line, block in compiler.line_blocks.items()}
    return Source(text, program, lines, f'{robot}_{view}.py')


class StationArm(Arm):
    """Synchronous Python calls rendezvous with the asynchronous station, one at a time."""
    def __init__(self, ctx, runtime, submit):
        self.context = ctx
        self.driver = runtime.driver
        self.settings = ctx.settings
        self.variables = ctx.vars
        self.pure_depth = 0
        self.submit = submit

    def checkpoint(self, **kwargs):
        self.submit('checkpoint')

    def _action(self, op, **values):
        if self.pure_depth:
            raise ProgramError('PURE_FUNCTION_ONLY', '返回值函数只能用于计算。')
        self.submit(op, **values)

    def enable(self):
        self._action('enable')

    def disable(self):
        self._action('disable')

    def set_speed(self, percent):
        self._action('speed', value=percent)

    def _move(self, op, **params):
        self._action(op, **params)

    def gripper(self, width, effort=None):
        if effort is None:
            self._action('gripper', width=width)
        else:
            self._action('gripper', width=width, effort=effort)

    def _wait(self, seconds, condition=None):
        if condition is None:
            self._action('wait', seconds=seconds)
        else:
            if type(seconds) not in (int, float) or not 0 < seconds <= 30:
                raise ProgramError('WAIT_LIMIT', '条件等待时间应大于 0 且不超过 30 秒。')
            deadline = self.context.elapsed + seconds
            while not self.condition(condition):
                remaining = deadline - self.context.elapsed
                if remaining <= 1e-9:
                    raise ProgramError('WAIT_TIMEOUT', '等待条件未满足，已停止。')
                self._action('wait', seconds=min(remaining, .02))

    def print_value(self, value):
        self._action('print', value=value)

    def record_pose(self, name):
        self._action('record', name=name)

    def breakpoint(self):
        self._action('checkpoint', breakpoint=True)

    def play_trajectory(self, trajectory_id, times=1, speed=1):
        for _ in range(times):
            self._action('trajectory', trajectory_id=trajectory_id, speed=speed)

    def capture_rgbd(self):
        self._action('capture_rgbd')


class PythonProgram:
    def __init__(self, source):
        self.run_id = secrets.token_hex(8)
        self.filename = source.filename
        self.lines = source.lines
        self.output = deque(maxlen=200)
        self.stopped = threading.Event()
        self.ack = threading.Event()
        # Only the compiler's generated function definitions are loaded here. Never
        # accept Python text from the client or run the downloaded hardware main().
        namespace = {'__builtins__': {'range': range, 'locals': locals, 'int': int}}
        offset = source.text[:source.text.index(source.program)].count('\n')
        definitions = compile('\n' * offset + source.program, self.filename, 'exec')
        for function in definitions.co_consts:
            if isinstance(function, CodeType):
                namespace[function.co_name] = FunctionType(function, namespace)
        self.run = namespace['run']

    def log(self, value):
        self.output.append(str(value)[:2000])

    def stop(self):
        self.stopped.set()
        self.ack.set()

    async def actions(self, ctx, runtime):
        loop = asyncio.get_running_loop()
        queue = asyncio.Queue()

        def submit(op, **values):
            frame = inspect.currentframe().f_back
            while frame and frame.f_code.co_filename != self.filename:
                frame = frame.f_back
            block = self.lines.get(frame.f_lineno) if frame else None
            self.ack.clear()
            if self.stopped.is_set():
                raise asyncio.CancelledError()
            loop.call_soon_threadsafe(queue.put_nowait, dict(op=op, id=block, **values))
            self.ack.wait()
            if self.stopped.is_set():
                raise asyncio.CancelledError()

        worker = asyncio.create_task(asyncio.to_thread(self.run, StationArm(ctx, runtime, submit)))
        worker.add_done_callback(lambda task: queue.put_nowait(None))
        try:
            while True:
                action = await queue.get()
                if action is None:
                    await worker
                    return
                yield action
                self.ack.set()
        finally:
            self.stop()
            await asyncio.gather(worker, return_exceptions=True)


class PythonRuns:
    def __init__(self):
        self.runs = {}

    def track(self, program, runtime):
        item = {'status': 'running', 'returncode': None, 'program': program}
        self.runs[program.run_id] = item
        for key in list(self.runs)[:-20]:
            self.runs.pop(key)

        def done(task):
            item['status'] = 'finished'
            succeeded = not task.cancelled() and task.exception() is None and task.result() == 'completed'
            item['returncode'] = 0 if succeeded else 1
        runtime.task.add_done_callback(done)

    def status(self, run_id):
        item = self.runs.get(run_id)
        if not item:
            return None
        return {'status': item['status'], 'returncode': item['returncode'],
                'output': '\n'.join(item['program'].output)[-20000:]}
