"""Run an exported program through the same rehearsal and motion interlock as the web UI."""
import argparse
import asyncio
import json
import os
import subprocess
import sys
from pathlib import Path

from .connections import ROOT, resolve_launch
from .interpreter import validate_project
from .runtime import Runtime
from .safety import ProgramError
from .classroom import motion_service
from getpass import getpass



def _readable(value):
    """Drop Blockly-only fields (random ids, workspace) from the embedded project."""
    if isinstance(value,dict):return {k:_readable(v) for k,v in value.items() if k!='id'}
    if isinstance(value,list):return [_readable(v) for v in value]
    return value


def render_python(project):
    """Export the validated project through the same runtime as the web UI."""
    agx=project.get('robot_id') in ('piper','piper_x','nero')
    mapping=('move_j(deg→rad); move_gripper_m(mm→m, N)' if agx
             else 'JointCtrl(deg×1000); GripperCtrl(mm×1000, N·m×1000)')
    keep=('schema','name','robot_id','poses','program','functions','gripper_effort_unit')
    data=_readable({k:project[k] for k in keep if k in project})
    text=json.dumps(data,ensure_ascii=False,indent=2)
    # 内嵌可读 JSON；仅在包含三引号时才退回 repr 转义，避免出现整屏的 \n。
    block=('PROJECT = json.loads('+repr(text)+')\n') if '"""' in text else ('PROJECT = json.loads(r"""\n'+text+'\n""")\n')
    return (
        '#!/usr/bin/env python3\n'
        '# 进入项目根目录，将 .venv/bin 加到 PATH 前，再用 python 运行本文件。\n'
        '# 默认仿真。传入 --real 才请求真机执行。\n'
        '# 底层接口映射 '+mapping+'。\n'
        'import json\nimport sys\nfrom pathlib import Path\n'
        'sys.path.insert(0, str(Path.cwd()))\n'
        'from backend.export_runner import main\n\n'
        +block+
        '\nif __name__ == "__main__":\n    main(PROJECT)\n'
    )

def main(project, *, hardware_factory=None):
    parser=argparse.ArgumentParser(description='运行导出的机械臂工程，默认本机仿真')
    parser.add_argument('--real',action='store_true',help='请求真机执行，先完成仿真预演')
    parser.add_argument('--profile');parser.add_argument('--can')
    args=parser.parse_args()
    if args.real and hardware_factory and args.can and not args.profile:
        parser.error('独立脚本覆盖 CAN 接口时，请同时指定该设备的 --profile。')
    if args.profile and hardware_factory:
        args.profile=str(Path(args.profile).expanduser().resolve())
    validate_project(project,project.get('robot_id','piper'),allow_grasp=False)

    async def execute():
        robot=project.get('robot_id','piper')
        hardware=None
        if args.real:
            connection=resolve_launch(robot,True,True,args.can,args.profile)
            if args.can is None:
                check = ([sys.executable, str(ROOT/'scripts/can_tools.py'), 'check']
                         if hardware_factory else [str(ROOT/'can_check.sh')])
                await asyncio.to_thread(subprocess.run,check+['--robot',robot],check=True)
            if hardware_factory:
                hardware=hardware_factory(connection)
            else:
                from .app import create_hardware
                os.environ.update(PIPER_HARDWARE='1',PIPER_ALLOW_MOTION='1',
                                  PIPER_PROFILE=connection['profile'],PIPER_CAN=connection['interface'],PIPER_ROBOT=robot)
                hardware=create_hardware()
        rt=Runtime(hardware=hardware,robot_id=robot)
        rt.owner='python';rt.sessions['python']='local'
        async def beat():
            while True:
                await rt.command('python',{'type':'heartbeat'})
                await asyncio.sleep(.08)
        with motion_service(rt):
            heartbeat=asyncio.create_task(beat())
            try:
                await rt.start_services()
                if hardware:
                    await asyncio.to_thread(hardware.connect)
                    await asyncio.sleep(.3)
                    start=rt.interaction.snapshot('real')
                    rt.sim.q[:]=start['q'];rt.sim.target[:]=start['q']
                    rt.sim.gripper=rt.sim.gripper_target=start['gripper']
                print('开始仿真…',flush=True)
                await rt.launch('python',project,'sim')
                total=float((rt.preview or {}).get('duration',0))
                print(f'计划时长 {total:.1f} 秒',flush=True)
                shown=0.0;last_state=0.0;loop=asyncio.get_running_loop()
                while not rt.task.done():
                    await asyncio.sleep(.05)
                    elapsed=float(rt.run.get('elapsed',0))
                    if elapsed-shown>=1:
                        shown=elapsed
                        print(f'执行中 {elapsed:.1f} / {total:.1f} 秒',flush=True)
                    if loop.time()-last_state>=.1:
                        last_state=loop.time()
                        s=rt.sim.read_state()
                        print('STATE '+json.dumps({'q':[round(float(v),2) for v in s.q]}),flush=True)
                await rt.task
                if rt.run['status']!='completed':
                    raise RuntimeError('仿真未完成：'+str(list(rt.logs)[-1:]))
                print('仿真完成。关节范围和预计时长',rt.preview['ranges'],rt.preview['duration'])
                if hardware:
                    print('仿真预演通过，开始真机执行…',flush=True)
                    await rt.launch('python',project,'real',confirmed=True)
                    await rt.task
                    if hardware_factory and rt.run['status']!='completed':
                        raise RuntimeError('真机程序未完成：'+str(list(rt.logs)[-1:]))
                print(json.dumps(rt.run,ensure_ascii=False))
            finally:
                heartbeat.cancel()
                await asyncio.gather(heartbeat,return_exceptions=True)
                await rt.shutdown()
    try:asyncio.run(execute())
    except KeyboardInterrupt:print('已中断，退出执行。')
