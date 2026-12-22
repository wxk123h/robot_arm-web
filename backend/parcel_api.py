"""Owner-only parcel viewer. No commands are forwarded to the robot driver."""
import asyncio
import json

from fastapi import Request

from .config import ROOT
from .piper_vision import native_python
from .safety import ProgramError


def register_parcel(app,rt,authorize,read_body):
    process = identity = None

    async def close():
        nonlocal process,identity
        child,process,identity = process,None,None
        if child and child.returncode is None:
            child.stdin.close()
            try:
                await asyncio.wait_for(child.wait(),2)
            except asyncio.TimeoutError:
                child.kill()
                await child.wait()

    app.state.close_parcel = close

    @app.post('/api/parcel')
    async def parcel(request:Request):
        nonlocal process,identity
        owner = authorize(request)
        msg = await read_body(request)
        async with rt.command_lock:
            rt.require_owner(owner)
            if not isinstance(msg,dict):
                raise ProgramError('PARCEL','无效的工位请求')
            key = (owner,rt.robot_id,msg.get('instance'))
            if msg.get('close'):
                if key == identity:
                    await close()
                return {}
            if (rt.mode!='sim' or rt.hardware_registry or rt.estop or rt.busy or rt.vision
                    or rt.robot_id not in ('piper','piper_x','nero') or rt.interaction.rehearsing):
                raise ProgramError('PARCEL','请先切换到空闲的纯仿真模式')
            opening = msg.get('open')
            if not opening and (key!=identity or not process or process.returncode is not None):
                raise ProgramError('PARCEL','原生工位已退出，请重新打开')
            try:
                if opening:
                    await close()
                    process = await asyncio.create_subprocess_exec(
                        native_python(),'-u','-m','backend.parcel_native',rt.robot_id,
                        cwd=ROOT,stdin=asyncio.subprocess.PIPE,stdout=asyncio.subprocess.PIPE)
                    identity = key
                else:
                    process.stdin.write(json.dumps(msg,allow_nan=False).encode()+b'\n')
                    await process.stdin.drain()
                line = await asyncio.wait_for(process.stdout.readline(),12 if opening else 3)
                if not line:
                    raise RuntimeError('请核对原生 MuJoCo 3.10.0 和图形桌面，或重新打开窗口')
                return json.loads(line)
            except Exception as exc:
                await close()
                raise ProgramError('PARCEL',f'原生快递工位已停止，{exc}') from exc
