"""Shared Blockly trajectories and independent classroom contact solvers."""
import asyncio
import copy

import numpy as np
from fastapi import Request
from scipy.spatial.transform import Rotation

from .drivers.base import ArmState
from .interpreter import preflight, without_pose_images
from .kinematics import Kinematics
from .models import robot_profile
from . import grasp_mujoco
from .planner import Planner
from .safety import ProgramError, Safety

# Measured in degrees of each model's own URDF. The two physical obstacles are
# positioned from the corresponding teaching poses, independent of program edits.
FIXTURES = {
    'piper': ([0,74.68,-55.88,0,61.2,0], [0,79.25,-43.19,0,43.94,0]),
    'piper_x': ([0,55,-37,40,0,0], [0,69,-37,40,0,0]),
    'nero': ([0,24,0,100,0,0,0], [0,35,0,100,0,0,0]),
}
SCENE_ID = 'grasp-table-v1'


def fixture_poses(robot):
    if robot not in FIXTURES:
        raise ProgramError('GRASP_MODEL', '当前机械臂缺少可建模的独立平行夹指。')
    high, low = FIXTURES[robot]
    return {'取物上方':list(high), '取物':list(low),
            '放物上方':[24,*high[1:]], '放物':[24,*low[1:]]}


def example(robot):
    poses = {name:{'q':q,'gripper':65} for name,q in fixture_poses(robot).items()}
    move = lambda pose: {'op':'movej','pose':pose}
    grip = lambda width: {'op':'gripper','width':width,'effort':.45}
    check = lambda kind: {'op':'grasp_check','kind':kind}
    min_width=robot_profile(robot).get('gripper_command_limits',(0,65))[0]
    actions = [{'op':'enable'},{'op':'speed','value':100},grip(65),move('取物上方'),move('取物'),
               grip(min_width),check('held'),move('取物上方'),check('lifted'),move('放物上方'),
               move('放物'),grip(65),move('放物上方'),{'op':'wait','seconds':.4},check('placed')]
    for i,action in enumerate(actions):action['id']=f'grasp-{i+1}'
    return {'schema':1,'name':'桌面方块抓放实验','robot_id':robot,'level':2,'simulation_scene':SCENE_ID,
            'description':'验证双指夹住、离桌 25 mm 和放入目标区三个物理结果。',
            'poses':poses,'program':actions,'functions':{},'props':['32 mm 课堂仿真方块']}


def reads_gripper(value):
    if isinstance(value,list):return any(reads_gripper(x) for x in value)
    return isinstance(value,dict) and (value.get('get')=='gripper' or any(reads_gripper(x) for x in value.values()))


def compile_lesson(robot, settings, project, offset_y_mm, cancelled=None):
    poses=fixture_poses(robot)
    if type(offset_y_mm) not in (int,float) or not np.isfinite(offset_y_mm) or abs(offset_y_mm)>100:
        raise ProgramError('GRASP_OFFSET','方块侧移量需在 ±100 mm 内。')
    if not isinstance(project,dict):raise ProgramError('PROJECT_FORMAT','请输入积木程序。')
    project=without_pose_images(project)
    if reads_gripper(project.get('program',[])) or reads_gripper(project.get('functions',{})):
        raise ProgramError('GRASP_SENSOR_BRANCH','本实验按预检轨迹做接触验证。请用方块核验积木检查实测接触，或去除依赖夹爪开度的表达式。')
    settings=settings.model_copy(deep=True,update={'max_runtime':min(120.,settings.max_runtime)})
    kin=Kinematics(settings.tcp_mm,robot_id=robot)
    plan=Planner(kin,Safety(kin,settings),model_zero=True)
    # Contact pads are tied to the installed jaw frame, including if a student
    # has chosen an offset TCP for Cartesian program statements.
    jaw=Kinematics(robot_id=robot)
    start=ArmState(q=poses['取物上方'],gripper=min(65.,settings.gripper_max))
    data=preflight(copy.deepcopy(project),plan,settings,start,cancelled=cancelled,grasp_class=True)
    if any(c.get('result')=='unresolved_in_model' for c in data['condition_checks']):
        raise ProgramError('GRASP_CONDITION','预演中有未满足的等待条件，先修正程序后再做接触验证。')
    pick,drop=(jaw.fk(poses[n]) for n in ('取物','放物'))
    xy=pick[:2,3];target=drop[:3,3]
    table_z=float(pick[2,3]-.016)
    table_center=(xy+target[:2])/2
    scene={'table_z':table_z,'table_center':table_center.tolist(),
           'table_size':(np.abs(target[:2]-xy)+[.27,.32]).tolist(),
           'block':[float(xy[0]),float(xy[1]+offset_y_mm/1000),table_z+.016],
           'block_rot':[0,0,0,1],'goal':target.tolist(),'goal_half':.048,
           'max_width_mm':jaw.profile['gripper_max'],'max_grip_force_n':3.5}
    trace=[{'t':0,'q':start.q,'gripper':start.gripper},*data['trace']]
    samples=[]
    for row in trace:
        t=jaw.fk(row['q'])
        sample={'t':row['t'],'q':row['q'],'p':t[:3,3].tolist(),
                'r':Rotation.from_matrix(t[:3,:3]).as_quat().tolist(),'width':row['gripper']}
        if samples and row['t']==samples[-1]['t']:
            samples[-1]=sample
        else:samples.append(sample)
    cmds=[];checks=[]
    for x in data['steps']:
        if x['op']=='gripper':cmds.append({'t':x['start'],'width':x['width'],'effort_fraction':x['effort_fraction']})
        if x['op']=='disable':
            raise ProgramError('GRASP_DISABLE','桌面实验只建模使能后的夹爪电机，请从该仿真程序移除失能积木。',x['block'])
        if x['op']=='grasp_check':checks.append({'t':x['start'],'kind':x['kind'],'block':x['block']})
    return {'robot':robot,'scene':scene,'samples':samples,'commands':cmds,'checks':checks,'duration':data['duration']}


def register_grasp_class(app, rt, authorize, read_body):
    lock=asyncio.Lock()

    @app.get('/api/classroom/grasp/example')
    async def get_example():
        return example(rt.robot_id)

    @app.get('/api/classroom/grasp/engines')
    async def engines():
        return {'default':'mujoco','mujoco':{'available':grasp_mujoco.available(),'version':grasp_mujoco.VERSION},
                'bullet':{'available':True,'runtime':'browser-wasm'}}

    async def run_lesson(request, use_native):
        authorize(request)
        data=await read_body(request)
        if not isinstance(data,dict):raise ProgramError('GRASP_INPUT','请提供程序和场景参数。')
        if rt.mode!='sim' or rt.busy or rt.estop or rt.interaction.rehearsing:
            raise ProgramError('GRASP_MODE','请在空闲的仿真模式中打开抓放实验。')
        if lock.locked():raise ProgramError('GRASP_BUSY','另一次课堂轨迹仍在计算，请稍后重试。')
        identity=(rt.robot_id,rt.owner,rt.config_revision,rt.generation)
        stale=lambda: (rt.robot_id,rt.owner,rt.config_revision,rt.generation)!=identity or rt.mode!='sim' or rt.estop or rt.busy
        async with lock:
            lesson=await asyncio.to_thread(compile_lesson,rt.robot_id,rt.settings,data.get('project'),data.get('offset_y_mm',0),stale)
            if stale():raise ProgramError('GRASP_CANCELLED','机型、模式或控制权已变化，重新验证当前程序。')
            if not use_native:return lesson
            result=await asyncio.to_thread(grasp_mujoco.simulate,lesson,stale)
            if stale():raise ProgramError('GRASP_CANCELLED','机型、模式或控制权已变化，重新验证当前程序。')
            return {'engine':'mujoco','robot':lesson['robot'],'scene':lesson['scene'],'result':result}

    @app.post('/api/classroom/grasp/mujoco')
    async def mujoco_preview(request: Request):
        return await run_lesson(request,True)

    @app.post('/api/classroom/grasp/trajectory')
    async def bullet_trajectory(request: Request):
        return await run_lesson(request,False)
