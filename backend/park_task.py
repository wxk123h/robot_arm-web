"""Fixed park route that picks a black wheel and the LIMO chassis."""
import asyncio
import math
import numpy as np
from scipy.spatial.transform import Rotation

from .interpreter import Context
from .safety import ProgramError

DOCK = (-.045, 0., 0.)
WAREHOUSE = (2.84, -3.4, -math.pi/2)
BOX_Y = -3.88
PARTS = (('red', 2.78, .014), ('blue', 2.84, .106))


def arm_xyz(world, base):
    bx, by, yaw = map(float, base)
    mount_x = bx + .045*math.cos(yaw)
    mount_y = by + .045*math.sin(yaw)
    dx, dy = world[0]-mount_x, world[1]-mount_y
    return np.array([math.cos(yaw)*dx+math.sin(yaw)*dy,
                     -math.sin(yaw)*dx+math.cos(yaw)*dy, world[2]])


def goal(xyz, yaw, pitch=10.):
    value = np.eye(4)
    value[:3,:3] = Rotation.from_euler('ZYX',[yaw,math.radians(pitch),math.pi]).as_matrix()
    value[:3,3] = xyz
    return value


async def run_park_task(rt, driver, generation):
    ctx = Context({'schema':1,'program':[]}, rt.kin, driver.read_state, rt.settings)
    rt.run.update(status='running', operation='park-warehouse03', cycle=1, completed=[])

    async def phase(text):
        rt.run['vision_phase'] = text
        await rt.emit({'type':'run', **rt.run})

    async def navigate(operation, text, part=None):
        await phase(text)
        driver.start_drive(operation)
        deadline = asyncio.get_running_loop().time()+100
        while True:
            await rt.checkpoint()
            if generation != rt.generation or rt.vision is not driver:
                raise asyncio.CancelledError()
            driver.read_state()
            if driver.error:
                raise ProgramError('PARK_NAVIGATION',driver.error)
            if part and min(driver.scene_state()['objects'][part]['forces_n']) <= .08:
                raise ProgramError('PARK_CARRY','行驶时失去双指夹持。')
            if operation in ('dock','return03') and driver.scene_state()['docked']:
                return
            base = np.asarray(driver.scene_state()['base'])
            if operation == 'warehouse03' and np.linalg.norm(base[:2]-WAREHOUSE[:2]) < .045 and not driver.measured['driving']:
                return
            if asyncio.get_running_loop().time()>deadline:
                raise ProgramError('PARK_NAVIGATION','固定路线未在限定时间内到达目标。')
            await rt.delay(.02,ctx)

    async def move_path(path):
        await rt.move(path,ctx,arrival_tolerance=2.0)

    def path_to(xyz, yaw, current, *, pitch=10., linear=False):
        target=goal(xyz,yaw,pitch)
        if linear:
            return rt.planner.linear(current,target,65)
        solved=rt.kin.ik(target,current)
        return rt.planner.joint(current,solved,55)

    async def grasp(name):
        sample=driver.scene_state()['objects'][name]
        base=driver.scene_state()['base']
        center=arm_xyz(sample.get('grasp_xyz',sample['xyz']),base)
        rotation=Rotation.from_quat(sample['quat'])
        preferred=float(rotation.as_euler('ZYX')[0])
        current=np.asarray(driver.read_state().q,dtype=float)
        last_error=None
        selected=None
        for yaw in (preferred+math.pi,preferred,preferred+math.pi/2,preferred-math.pi/2):
            for pitch in (0.,15.,24.,-15.,35.,-35.):
                high=center.copy();high[2]+=.105
                try:
                    approach=path_to(high,yaw,current,pitch=pitch)
                    lower=path_to(center,yaw,approach[-1],pitch=pitch,linear=True)
                    lift_goal=center.copy();lift_goal[2]+=(.08 if name=='blue' else .13)
                    lift=path_to(lift_goal,yaw,lower[-1],pitch=pitch,linear=True)
                    selected=(approach,lower,lift)
                    break
                except ProgramError as error:
                    last_error=error
            if selected is not None:break
        if selected is None:
            raise ProgramError('PARK_PICK_IK','工件抓取姿态不可达。'+(last_error.msg if last_error else ''))
        await phase('打开夹爪并接近'+('黑色轮子' if name=='red' else '黑色车架'))
        driver.send_gripper(65,3.)
        await rt.wait_vision_open(driver,65,ctx)
        await move_path(selected[0]);await move_path(selected[1])
        driver.send_gripper(3,3.)
        stable=0
        for _ in range(30):
            await rt.checkpoint()
            driver.read_state()
            state=driver.scene_state()['objects'][name]
            stable=stable+1 if min(state['forces_n'])>.08 else 0
            if stable>=3:break
            await rt.delay(.04,ctx)
        if stable<3:
            raise ProgramError('PARK_GRASP','未确认夹爪同时接触工件两侧。')
        await move_path(selected[2])
        state=driver.scene_state()['objects'][name]
        lift_min=.035 if name=='blue' else .07
        if min(state['forces_n'])<=.08 or state['xyz'][2] < sample['xyz'][2]+lift_min:
            raise ProgramError('PARK_LIFT','夹持后未确认工件抬升。')
        rt.run.setdefault('completed',[]).append(name+'_grasped')

    async def place(name, x):
        base=driver.scene_state()['base']
        target=arm_xyz([x,-3.80,.16 if name=='blue' else .135],base)
        current=np.asarray(driver.read_state().q,dtype=float)
        selected=None
        for yaw in (math.pi, math.pi+math.atan2(target[1],target[0]), 0.):
            for pitch in (24.,15.,35.,0.,-15.,-35.):
                try:
                    approach=path_to(target,yaw,current,pitch=pitch)
                    retreat=path_to(target+np.array([0.,0.,.0 if name=='blue' else .10]),yaw,approach[-1],pitch=pitch,linear=True)
                    selected=(approach,retreat)
                    break
                except ProgramError:
                    pass
            if selected:break
        if not selected:
            raise ProgramError('PARK_PLACE_IK','箱口上方无可达投放姿态。')
        approach,retreat=selected
        await phase('放入 03 仓库接收箱')
        await move_path(approach)
        driver.send_gripper(65,3.)
        await rt.wait_vision_open(driver,65,ctx)
        await move_path(retreat)
        for _ in range(10):
            await rt.checkpoint();driver.read_state();await rt.delay(.025,ctx)
        state=driver.scene_state()['objects'][name]
        z_ok=(.024 < state['xyz'][2] < .085) if name=='red' else (.080 < state['xyz'][2] < .135)
        if abs(state['xyz'][0]-x)>.19 or abs(state['xyz'][1]-BOX_Y)>.18 or not z_ok or state['speed_m_s']>.025 or max(state['forces_n'])>.08:
            raise ProgramError('PARK_PLACE','工件未稳定落入 03 仓库箱内，任务停止。')
        rt.run.setdefault('completed',[]).append(name+'_placed')

    try:
        if driver.scene!='park':
            raise ProgramError('PARK_TASK','固定路线任务只适用于 SCOUT MINI 园区。')
        if not driver.scene_state()['docked']:
            await navigate('dock','车辆驶向仿真台抓取区')
        driver.enable()
        for index,(name,x,_) in enumerate(PARTS):
            await grasp(name)
            await navigate('warehouse03','沿固定路线驶入 03 仓库',name)
            await place(name,x)
            driver.hold()
            if index+1<len(PARTS):
                await navigate('return03','沿固定路线返回仿真台')
        driver.hold()
        rt.run['status']='completed'
        rt.run['vision_phase']='轮子和车架均已放入 03 仓库箱'
        await rt.log('SCOUT MINI 固定路线任务完成，两个物体均已确认放入 03 仓库箱。')
    except asyncio.CancelledError:
        driver.hold(stop_gripper=True)
        rt.run['status']='stopped'
    except ProgramError as error:
        driver.hold(stop_gripper=True)
        rt.run['status']='error';rt.run['vision_phase']=error.msg
        await rt.log(error.msg,'error');await rt.emit(error.payload())
    except Exception as error:
        driver.hold(stop_gripper=True)
        rt.run['status']='error';rt.run['vision_phase']='固定路线任务中止：'+str(error)
        await rt.log(rt.run['vision_phase'],'error')
    finally:
        rt.in_motion=False
        if rt.task is asyncio.current_task():rt.task=None
        await rt.emit({'type':'run',**rt.run});await rt.emit(rt.state())
