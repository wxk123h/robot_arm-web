"""Robot geometry profiles shared by the planner and browser."""
import copy
from .safety import ProgramError

# Preserve the PiPER TCP zero position and set its orientation to Ry(90 deg).
PIPER_ZERO_Q = [0.003805, 1.782505, -4.333019, -0.024381, 7.546917, 0.024378]

PROFILES={
    'piper':{'id':'piper','name':'PiPER','dof':6,'gripper_max':70,'urdf':'/urdf/piper/piper.urdf',
             'joint_names':[f'joint{i}' for i in range(1,7)],'link_names':[f'link{i}' for i in range(1,7)],
             'flange_link':'link6','gripper_joints':[{'name':'joint7','multiplier':.0005},{'name':'joint8','multiplier':-.0005}],
             'initial_q':[0]*6,'home_q':[0,2,-2,0,0,0],'rest_q':[0,30,-30,0,0,0],'zero_q':PIPER_ZERO_Q,
             'gripper_visual':True,'tcp_mm':[0,0,135.8],'tcp_rpy_deg':[0,0,0],'elbow_link':None},
    'piper_x':{'id':'piper_x','name':'PiPER X','dof':6,'gripper_max':100,'urdf':'/urdf/piper_x/piper_x.urdf',
               'joint_names':[f'joint{i}' for i in range(1,7)],'link_names':[f'link{i}' for i in range(1,7)],
               'flange_link':'link6','gripper_joints':[{'name':'gripper','multiplier':.001}],'gripper_visual':True,
               'initial_q':[0]*6,'home_q':[0,2,-2,0,0,0],'rest_q':[0,40,-50,0,15,0],'zero_q':[0]*6,
               'settings_defaults':{'workspace_min':[-850,-850,-100],'workspace_max':[850,850,950]},
               'tcp_mm':[0,0,142.5],'tcp_rpy_deg':[0,0,89.99999846476551],'elbow_link':None},
    'nero':{'id':'nero','name':'NERO','dof':7,'gripper_max':100,'urdf':'/urdf/nero/nero.urdf',
            'joint_names':[f'joint{i}' for i in range(1,8)],'link_names':[f'link{i}' for i in range(1,8)],
            'flange_link':'link7','gripper_joints':[{'name':'gripper','multiplier':.001}],
            'initial_q':[0]*7,'home_q':[0,-30,0,60,0,10,0],'rest_q':[0,-30,0,60,0,10,0],'zero_q':[0]*7,
            'settings_defaults':{'workspace_min':[-900,-900,-150],'workspace_max':[900,900,1100]},'gripper_visual':True,'tcp_mm':[174.99999999805706, -0.0005289415348679327, -23.50052894153488],'tcp_rpy_deg':[-90.00021045914971, 0.0, -90.00021045914971],'elbow_link':'link4'},
    'midi':{'id':'midi','name':'MIDI','dof':6,'gripper_max':80,'urdf':'/urdf/midi/midi.urdf',
            'joint_names':[f'joint{i}' for i in range(1,7)],'link_names':[f'Link{i}' for i in range(1,7)],
            'flange_link':'Link6','gripper_joints':[],'gripper_visual':False,
            'initial_q':[0]*6,'home_q':[0,35,-45,0,0,0],'rest_q':[0,35,-45,0,0,0],'zero_q':[0]*6,
            'tcp_mm':[0,0,0],'tcp_rpy_deg':[0,0,0],'elbow_link':None},
}

def robot_profile(robot_id='piper'):
    if robot_id not in PROFILES:raise ProgramError('ROBOT_MODEL','未知机械臂型号。')
    return copy.deepcopy(PROFILES[robot_id])

def robot_profiles():return [robot_profile(name) for name in PROFILES]
