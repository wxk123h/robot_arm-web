import {wrap} from './navigation';

export const candidateAngles=[-20,-25,-30];
// XYZ in base millimetres, OBB heading in radians, robot RPY in degrees.
export function grasp(color:string,obs:any,plan:(a:any,seed?:number[])=>number[][],start:number[],tilt?:number,robotId='piper',benchX=0){
 const tray:Record<string,number>={red:211,blue:320,yellow:429};
 if(!obs||!Object.hasOwn(tray,color))throw Error('目标不可见');
 const dir=robotId==='nero'?-1:1;
 const {x,y,z,yaw}=obs,dx=dir*tray[color]+benchX*1000,dy=dir*137;
 if(dir*y>88)throw Error('目标已进入托盘区');
 const az=Math.atan2(y,x),delta=Math.atan2(dy,dx)-az;
 const angles=[yaw,yaw+Math.PI];
 // Only the two equivalent wrist flips preserve the displayed closing axis.
 angles.sort((a,b)=>Math.abs(wrap(a-az-(dir===1?Math.PI:0)))-Math.abs(wrap(b-az-(dir===1?Math.PI:0))));
 if(tilt!==undefined&&(!candidateAngles.includes(tilt)||!(obs.breadth>0&&obs.breadth<=.055)))throw Error('候选无效或预开口超过 65 mm');
 const automatic=robotId==='nero'?[-20,-25,-30,0,15]:[15,0,24,-15,35,-35];
 const releaseHeight=z+(robotId==='nero'?20:16);
 for(const heading of angles)for(const pitch of tilt===undefined?automatic:[Math.cos(heading-yaw)>0?tilt:-tilt]){
  const pose=(op:string,xyz:number[],a:number)=>({op,xyz,rpy:[-180,pitch,wrap(a)*180/Math.PI]});
  const high=pose('movej_xyz',[x,y,162],heading),drop=pose('movej_xyz',[dx,dy,162],heading+delta);
  const segments=[high,pose('movel',[x,y,z],heading),{...high,op:'movel'},drop,
   pose('movel',[dx,dy,releaseHeight],heading+delta),{...drop,op:'movel'}];
  let seed=start;
  try{
   for(const segment of segments){
    const path=plan(segment,seed);
    for(const q of path){
     if(segment.op==='movel'&&q.some((v,i)=>Math.abs(v-seed[i])>12))throw Error('关节跳变');
     seed=q;
    }
   }
  }catch(error){
   if(!(error instanceof Error&&/TCP 超出|关节跳变/.test(error.message)))throw error;
   continue;
  }
  const grip=(width:number)=>({op:'gripper',width});
  const check={op:'wait_until',condition:{get:'holding'},timeout:1};
  return {schema:1,robot_id:robotId,program:[{op:'enable'},grip(65),segments[0],segments[1],grip(3),check,
   segments[2],check,segments[3],segments[4],grip(65),{op:'wait',seconds:.15},segments[5],{op:'movej',q:start}]};
 }
 throw Error(tilt===undefined?'没有找到连续可达的抓放姿态':'所选候选路径不可达，请重新选择');
}
