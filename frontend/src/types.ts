import type {JointTrajectoryState} from './joint-trajectories';

export type RobotProfile={id:string;name:string;dof:number;urdf:string;joint_names:string[];link_names:string[];flange_link:string;gripper_max:number;gripper_effort_max?:number;gripper_joints:{name:string;multiplier:number}[];initial_q:number[];home_q:number[];zero_q:number[];tcp_mm:number[];tcp_rpy_deg?:number[];elbow_link?:string};
export type Instruction={op:string;id?:string;[key:string]:any};
export type Pose={q:number[];gripper:number;thumbnail?:string};
export type EffortUnit='N'|'N·m';
export type ProtocolInfo={state:string;selection:string;protocol:string|null;sdk_version:string|null;sdk_class?:string|null;firmware:string|null;detected_firmware?:string|null;expected_firmware?:string|null;reason?:string|null;query_count:number;evidence?:string|null;write_available?:boolean};
export type Project={schema:1;gripper_effort_unit?:EffortUnit;robot_id?:string;name:string;description?:string;program:Instruction[];poses:Record<string,Pose>;functions?:Record<string,any>;workspace?:any;settings?:any;tutorial?:any[];level?:number;props?:string[];[key:string]:any};
export type TeachingTarget={id:string;source:'sim'|'real';start:{q:number[];gripper:number};seq:number;solved_seq:number;solution_seq:number;continuation_step?:number;input_kind?:'pose'|'elbow'|'joints';boundary_axes?:number[];status:'solving'|'valid'|'invalid';q:number[];gripper:number;xyz:number[];quat:number[];ee?:number[];reason?:string;solve_ms?:number;[key:string]:any};
export type TeachingPlan={id:string;target_id:string;seq:number;source:'sim'|'real';kind:'joint'|'linear';duration:number;start:{q:number[];gripper:number};goal:{q:number[];gripper:number};ranges:number[][];trace?:{t:number;q:number[];gripper:number;block?:string}[];status:'ready'|'rehearsing'|'rehearsed'|'invalid';[key:string]:any};
export type FeedbackComparison={reference:string;source:'hardware'|'simulation';fresh:boolean;feedback_age_ms:number|null;target_q:number[];outside_urdf?:number[];outside_software_limits?:number[];measured_q:number[]|null;delta_q:number[]|null;tcp_mm:number|null;rotation_deg:number|null};
export type WorkcellDisplay = {
  theme: 'lab' | 'factory' | 'studio';
  view: 'default' | 'front' | 'top' | 'wide';
  grid: boolean;
  base: boolean;
  tcp: boolean;
  workspace: boolean;
  frustum: boolean;
  projection: boolean;
  obb: boolean;
  ghost: boolean;
  trail: boolean;
};
export type VisionScene={display?:WorkcellDisplay;layout:string;api_version:number;collision:string|null;cameras:string[];rgb_windows:string[];time:number;tcp_m:number[];objects:Record<string,{xyz:number[];quat:number[];forces_n:number[];clearance_mm:number}>};
export type State={vision?:VisionScene|null;protocol_info?:ProtocolInfo|null;gripper_command_unit?:EffortUnit;direct_gripper_available?:boolean;direct_gripper_effort_max?:number;direct_gripper_effort_default?:number;comparison?:FeedbackComparison;gripper_setpoint?:number|null;motion_unlocked?:boolean;robot_id?:string;type:string;mode:string;q:number[];gripper:number;ee:number[];ee_quat?:number[];enabled:boolean;err:string|null;sim:any;real:any;owner:string;run:any;estop:boolean;speed:number;sdk_speed?:number;active_sdk_speed?:number;motion_allowed:boolean;target?:TeachingTarget|null;target_plan?:TeachingPlan|null;joint_trajectory?:JointTrajectoryState};
