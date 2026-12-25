"""Native MuJoCo controls on the existing owner-authenticated web service."""
import asyncio
import importlib.util
import os
import time

import numpy as np
from fastapi import Request

from .interpreter import Context
from .piper_vision import (CANDIDATE_ANGLES, LAYOUTS, OBJECTS, TRAY_CENTER, bench_offset, TRAY_HALF, WORKCELL_API_VERSION,
                           PiperVisionDriver, WORKCELL_HOME, grasp_plan_with_heading, observe, verify_grasp, workcell_direction)
from .safety import ProgramError

PHASES = {
    'approach':'移动到取物上方', 'descend':'下探', 'closed':'确认双指接触',
    'lift':'抬升', 'lifted':'确认离桌', 'transfer':'运送工件', 'lower':'降低至放置区',
    'retreat':'释放并撤离', 'placed':'确认工件放稳',
}


def register_vision_workcell(app, rt, authorize, read_body):
    def require_scene():
        if rt.robot_id not in WORKCELL_HOME or rt.hardware_registry or rt.mode != 'sim':
            raise ProgramError('PIPER_VISION_MODE', 'MuJoCo 工位支持纯仿真模式下的 PiPER、PiPER X 和 NERO。')

    def current():
        if rt.vision is None:
            raise ProgramError('PIPER_VISION_MODE', '请先启用 MuJoCo 视觉工位。')
        return rt.vision

    frame_lock = asyncio.Lock()

    @app.get('/api/vision/capabilities')
    async def capabilities():
        return {'native':bool(os.getenv('PIPER_MUJOCO_PYTHON') or importlib.util.find_spec('mujoco')),'version':WORKCELL_API_VERSION,'robots':list(WORKCELL_HOME)}

    @app.get('/api/vision/frame')
    async def camera_frame(request: Request):
        owner = authorize(request)
        require_scene()
        driver = current()
        async with frame_lock:
            if owner != rt.owner or driver is not rt.vision:
                raise ProgramError('CANCELLED', '工位或控制权已改变。')
            if driver.scene=='park':
                return {'detections':{},'time':driver.scene_state()['time']}
            frame = await asyncio.to_thread(observe, driver)
            if owner != rt.owner or driver is not rt.vision:
                raise ProgramError('CANCELLED', '工位或控制权已改变。')
            if not rt.busy:
                color = request.query_params.get('color')
                angle = request.query_params.get('tilt')
                if color in frame['detections'] and angle in map(str,CANDIDATE_ANGLES):
                    frame['detections'][color]['tilt'] = int(angle)
                await asyncio.to_thread(driver.overlay,frame['detections'])
            return frame

    @app.post('/api/vision/workcell')
    async def workcell(request: Request):
        owner = authorize(request)
        require_scene()
        payload = await read_body(request)
        if not isinstance(payload, dict) or payload.get('action') not in ('enable','reset','disable','grasp','recover','display','park_task'):
            raise ProgramError('PIPER_VISION_ACTION', '未知工位操作。')
        action = payload['action']
        async with rt.command_lock:
            rt.require_owner(owner)
            require_scene()
            if action == 'park_task':
                if rt.busy or rt.estop or rt.interaction.rehearsing:
                    raise ProgramError('RUN_BUSY','请在仿真空闲且急停解除后启动任务。')
                driver=current()
                if driver.error or driver.measured.get('driving'):
                    raise ProgramError('PARK_TASK','请在车辆停稳且工位无故障时启动。')
                rt.soft_pause=rt.soft_stop=rt.in_motion=False
                rt.speed_override=rt.actual_override=1.
                rt.interaction.invalidate('开始园区运送',clear=True)
                if driver.scene!='park' or rt.robot_id!='piper':
                    raise ProgramError('PARK_TASK','固定路线任务只适用于 SCOUT MINI 园区。')
                rt.stop_requested=rt.pause_requested=rt.single_step=False
                rt.deadline=time.monotonic()+rt.settings.max_runtime
                rt.run={'status':'running','operation':'park-warehouse03','cycle':1,'block':None,
                        'completed':[],'elapsed':0,'vision_phase':'准备固定路线任务'}
                from .park_task import run_park_task
                rt.task=asyncio.create_task(run_park_task(rt,driver,rt.generation))
                await rt.emit({'type':'run',**rt.run})
                return {'active':True,'task':'park-warehouse03'}
            if action == 'display':
                driver = current()
                options = await asyncio.to_thread(driver.configure_display, payload.get('changes'))
                await rt.emit(rt.state())
                return {'active':True, 'display':options}
            if action == 'recover':
                driver = current()
                if rt.estop or rt.interaction.rehearsing or not driver.scene_state().get('collision'):
                    raise ProgramError('PIPER_VISION_RECOVER','请在工位碰撞停止且软件急停已解除时归零。')
                if rt.busy:
                    await rt.hard_stop('碰撞后归零，已终止原任务。')
                rt.require_owner(owner)
                if rt.estop or rt.vision is not driver:
                    raise ProgramError('CANCELLED','工位状态已改变。')
                driver.recover_zero(rt.profile['zero_q'])
                rt.set_vision_driver(driver)
                await rt.emit(rt.state())
                return {'active':True,'recovered':True}
            if rt.busy or rt.estop or rt.interaction.rehearsing:
                raise ProgramError('RUN_BUSY', '请在仿真空闲且急停解除后操作工位。')
            if action == 'grasp':
                driver = current()
                tilt = payload.get('tilt')
                if tilt is not None and tilt not in CANDIDATE_ANGLES:
                    raise ProgramError('PIPER_VISION_TARGET','候选角度无效')
                color = payload.get('color')
                if not isinstance(color,str) or color not in OBJECTS:
                    raise ProgramError('PIPER_VISION_TARGET', '请选择一个工件。')
                state = driver.read_state()
                if not driver.scene_state().get('docked',True):
                    raise ProgramError('PIPER_VISION_TARGET','请先在园区窗口点击「到达抓取区」，停稳后再抓放。')
                if state.error:
                    raise ProgramError('PIPER_VISION_COLLISION', state.error+'。请使用「解除碰撞并归零」或重置摆位。')
                driver.hold()
                rt.interaction.invalidate('开始视觉抓取', clear=True)
                rt.stop_requested = rt.pause_requested = rt.single_step = False
                rt.soft_pause = rt.soft_stop = rt.in_motion = False
                rt.speed_override = rt.actual_override = 1.
                rt.deadline = time.monotonic()+rt.settings.max_runtime
                rt.run = {'status':'running','operation':'vision-grasp','cycle':1,'block':None,
                          'completed':[],'elapsed':0,'vision_color':color,'vision_phase':'采集 RGB-D'}
                rt.task = asyncio.create_task(run_grasp(rt, driver, color, rt.generation, tilt))
                await rt.emit({'type':'run',**rt.run})
            else:
                layout = payload.get('layout', 'standard')
                if not isinstance(layout,str) or layout not in LAYOUTS:
                    raise ProgramError('PIPER_VISION_LAYOUT', '请选择标准或移位工位。')
                async with frame_lock:
                    rt.require_owner(owner)
                    require_scene()
                    if rt.estop or rt.busy or rt.interaction.rehearsing:
                        raise ProgramError('CANCELLED', '工位状态已改变。')
                    if action == 'disable':
                        rt.set_vision_driver(None)
                    elif action == 'enable' and rt.vision:
                        return {'active':True}
                    else:
                        if action == 'reset':
                            driver = current()
                            if driver.process.poll() is None:
                                driver.reset(layout)
                                rt.set_vision_driver(driver)
                                await rt.emit(rt.state())
                                return {'active':True}
                        robot_id = rt.robot_id
                        scene = payload.get('scene','desk')
                        if scene not in ('desk','park') or (scene=='park' and robot_id!='piper'):
                            raise ProgramError('PIPER_VISION_MODE','该机型不支持所选场景')
                        replacement = await asyncio.to_thread(PiperVisionDriver,rt.kin,rt.settings.max_velocity,layout,show_viewer=True,scene=scene)
                        if owner != rt.owner or rt.estop or rt.busy or rt.robot_id != robot_id:
                            replacement.close()
                            raise ProgramError('CANCELLED','启动期间工位或控制权已改变。')
                        if replacement.error:
                            replacement.close()
                            raise ProgramError('PIPER_VISION_MODEL', replacement.error)
                        rt.set_vision_driver(replacement)
            await rt.emit(rt.state())
            return {'active':rt.vision is not None}


async def run_grasp(rt, driver, color, generation, tilt=None):
    ctx = Context({'schema':1,'program':[]}, rt.kin, driver.read_state, rt.settings)

    async def phase(name):
        rt.run['vision_phase'] = PHASES[name]
        await rt.emit({'type':'run', **rt.run})

    async def verify(stage, error):
        await phase(stage)
        stable, attempts = 0, 15 if stage=='placed' else 2
        for _ in range(attempts):
            await rt.checkpoint()
            stable = stable+1 if verify_grasp(driver,color,stage) else 0
            if stable >= (3 if stage=='placed' else 2):
                rt.run['completed'].append(stage)
                return
            await rt.delay(.10,ctx)
        raise ProgramError('PIPER_VISION_GRASP',error)

    try:
        frame = await asyncio.to_thread(observe, driver)
        detection = frame['detections'].get(color)
        if detection is None:
            raise ProgramError('PIPER_VISION_TARGET', '当前 RGB-D 图像中未识别到所选工件。')
        if np.all(np.abs(np.asarray(detection['top_m'])[:2]-bench_offset(rt.robot_id)-TRAY_CENTER*workcell_direction(rt.robot_id)) < TRAY_HALF):
            raise ProgramError('PIPER_VISION_TARGET', '所选工件已经位于放置区，请重置工位。')
        rt.run['vision_target_mm'] = (1000*np.asarray(detection['top_m'])).tolist()
        rt.run['vision_camera'] = detection['camera']
        plan,heading = await asyncio.to_thread(grasp_plan_with_heading,rt.settings,driver.read_state().q,detection,rt.robot_id,tilt)
        detection['tilt'] = tilt
        detection['grasp_heading_rad'] = heading
        rt.run['vision_yaw_deg'] = float(np.rad2deg(heading))
        pick_q = next(path[-1] for name, path in plan if name == 'descend')
        await asyncio.to_thread(driver.overlay,frame['detections'],np.asarray(pick_q).tolist())
        if generation != rt.generation:
            raise asyncio.CancelledError()
        await rt.checkpoint()
        driver.enable()
        driver.send_gripper(65, 3)
        await rt.wait_vision_open(driver, 65, ctx)
        for name, path in plan:
            await phase(name)
            if name == 'retreat':
                driver.send_gripper(65, 3)
                await rt.wait_vision_open(driver, 65, ctx)
                await rt.delay(.15, ctx)
            await rt.move(path, ctx)
            # The arm stays on servo targets while the object and pads settle.
            await rt.delay(.25, ctx)
            if name == 'descend':
                driver.send_gripper(3, 3)
                await rt.delay(.55, ctx)
                await verify('closed', '夹爪闭合后未确认双指接触。')
            if name == 'lift':
                await verify('lifted', '工件未在夹持下离桌至少 25 mm。')
        await verify('placed', '工件释放后未停在放置区。')
        driver.hold()
        rt.run['status'] = 'completed'
        await rt.log('MuJoCo 视觉抓放完成，已确认双指接触、抬升和放置。')
    except asyncio.CancelledError:
        driver.hold(stop_gripper=True)
        rt.run['status'] = 'stopped'
    except ProgramError as error:
        driver.hold(stop_gripper=True)
        rt.run['status'] = 'error'
        rt.run['vision_phase'] = error.msg
        await rt.log(error.msg, 'error')
        await rt.emit(error.payload())
    except Exception as error:
        driver.hold(stop_gripper=True)
        rt.run['status'] = 'error'
        rt.run['vision_phase'] = '视觉抓放中止：'+str(error)
        await rt.log(rt.run['vision_phase'], 'error')
    finally:
        rt.in_motion = False
        rt.pause_requested = rt.single_step = False
        if rt.task is asyncio.current_task():
            rt.task = None
        await rt.emit({'type':'run', **rt.run})
        await rt.emit(rt.state())
