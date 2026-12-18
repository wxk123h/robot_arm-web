import {Navigation,pointRoute} from './navigation';
import {solver} from './ik';
import {grasp} from './grasp';
import {capture} from './rgbd';
import init from '@mujoco/mujoco';
import url from '@mujoco/mujoco/mujoco.wasm?url';
import {Matrix4,Quaternion,Euler} from 'three';

import {program} from './web-program';
const rad=Math.PI/180;
let seq=0, receive:(cmd:any)=>void=()=>{};
self.onmessage=({data:c})=>{
 if(c.seq<=seq)return;
 seq=c.seq;
 if(c.type==='load')void load(c).catch(e=>postMessage({...c,type:'failure',message:String(e)}));
 else receive(c);
};

async function load({base,manifest:p,instance,scene,layout}:any){
 const mj=await init({locateFile:()=>url});
 if(mj.mj_versionString()!==p.version)throw Error('MuJoCo 版本不符');
 await Promise.all([...Object.keys(p.assets),p.xml].map(async name=>{
   const res=await fetch(new URL(name,base));
   if(!res.ok)throw Error(name+' 加载失败');
   mj.FS.writeFile('/'+name,new Uint8Array(await res.arrayBuffer()));
 }));
 const model=mj.MjModel.from_xml_path('/'+p.xml),d=new mj.MjData(model);
 const force=new mj.DoubleBuffer(6);
 const send=(data:any)=>postMessage({...data,instance,scene,seq});
 const robot=p.config.robot,dof=robot.dof,dir=robot.id==='nero'?-1:1;
 const goal=[...p.q];
 const qpos=()=>p.addresses.map((a:number)=>d.qpos[a]);
 p.addresses.forEach((a:number,i:number)=>d.qpos[a]=d.ctrl[i]=goal[i]);
 p.objects.forEach((a:number,i:number)=>{
  const [x,y,r]=p.layouts[layout][i];
  d.qpos[a]+=dir*x;d.qpos[a+1]+=dir*y;d.qpos[a+3]=Math.cos(r/2);d.qpos[a+6]=Math.sin(r/2);
 });
 const probe=new mj.MjData(model);
 function validatePoint(point:number[],from:number[]){
  const [x,y,yaw]=point;
  if(!point.every(Number.isFinite)||x< -6.5||x>.1||Math.abs(y)>2.6)throw Error('目标超出园区范围');
  probe.qpos.set(d.qpos);
  const [sx,sy,sr]=from,heading=Math.atan2(y-sy,x-sx);
  const check=(px:number,py:number,r:number)=>{
   probe.qpos[p.base[0]]=px;probe.qpos[p.base[1]]=py;probe.qpos[p.base[2]]=r;
   mj.mj_fwdPosition(model,probe);
   const list=probe.contact;
   let hit=false;
   for(let i=0;i<probe.ncon;i++){
    const c=list.get(i)!;
    const [a,b]=c.geom;
    if(c.efc_address>=0&&!(a===p.road&&p.tires.includes(b)||b===p.road&&p.tires.includes(a))&&!(allowed.has(a)&&allowed.has(b)))hit=true;
    c.delete();
   }
   list.delete();
   if(hit)throw Error('路线与园区模型碰撞，请重新选点');
  };
  const turn=(px:number,py:number,a:number,b:number)=>{
   const delta=Math.atan2(Math.sin(b-a),Math.cos(b-a));
   for(let i=0;i<=80;i++)check(px,py,a+delta*i/80);
  };
  if(point[3]===0){turn(sx,sy,sr,yaw);return [sx,sy,yaw];}
  turn(sx,sy,sr,heading);
  const steps=Math.ceil(Math.hypot(x-sx,y-sy)/.015);
  for(let i=1;i<=steps;i++)check(sx+(x-sx)*i/steps,sy+(y-sy)*i/steps,heading);
  turn(x,y,heading,yaw??heading);
  return [x,y,yaw??heading];
 }
 const pose=()=>p.base.map((a:number)=>d.qpos[a]);
 let nav:Navigation|undefined,step=0;
 if(p.base.length)d.qpos[p.base[0]]=-5;
 mj.mj_forward(model,d);
 let rate=1;
 let paused=false,collision='',last=performance.now(),report=-100,credit=0;
 const hold=()=>qpos().forEach((v:number,i:number)=>goal[i]=d.ctrl[i]=v);
 const allowed=new Set([...p.pads,...p.fingers,...p.geoms.map((g:any)=>g.id)]);
 function contacts(){
  const result=[];
  const list=d.contact;
  for(let i=0;i<d.ncon;i++){
   const c=list.get(i)!;
   if(c.efc_address>=0){
    const [a,b]=c.geom;
    mj.mj_contactForce(model,d,i,force);
    result.push([a,b,force.GetView()[0],c.dist]);
    if([a,b].some(id=>p.pads.includes(id)||p.fingers.includes(id)))peakDepth=Math.max(peakDepth,-c.dist);
    if((a===p.road&&p.tires.includes(b))||(b===p.road&&p.tires.includes(a))){c.delete();continue;}
    if(!allowed.has(a)||!allowed.has(b)||[a,b].some(id=>p.pads.includes(id)||p.fingers.includes(id))&&
      [a,b].some(id=>p.geoms.some((g:any)=>g.id===id&&/^(desk|tray)/.test(g.name))))
      collision='工位碰撞 '+a+' / '+b;
   }
   c.delete();
  }
  list.delete();
  return result;
 }
 let job:Generator<any>|undefined,action:any,started=0,begin=0,speed=1,enabled=true;
 const run:any={status:'idle',elapsed:0,cycle:0};
 const waypointTolerance=(robot.id==='nero' ? .25 : .7)*rad;
 const arrivalTolerance=(robot.id==='nero' ? .12 : .5)*rad;
 const plan=solver(mj,model,d,p);
 let detections:any={},autoSense=!p.base.length;
 let peakDepth=0;
 function sense(){
  const [x,y,r]=pose();
  if(p.base.length&&(Math.hypot(x+.045,y)>.003||Math.abs(Math.sin(r/2))>.003))throw Error('请先到达抓取区');
  const overhead=capture(mj,model,d,p.cameras.overhead,dir,p.benchX),wrist=capture(mj,model,d,p.cameras.wrist,dir,p.benchX);
  detections=structuredClone({...wrist.detections,...overhead.detections});
  for(const [color,item] of Object.entries<any>(detections)){
   item.camera=overhead.detections[color]?'全局':'腕部';
   if(!p.base.length)continue;
   const dx=item.x-x*1000,dy=item.y-y*1000;
   item.x=dx*Math.cos(r)+dy*Math.sin(r)-45;
   item.y=dy*Math.cos(r)-dx*Math.sin(r);item.yaw-=r;item.heading-=r;
  }
  snapshot();
  send({type:'images',time:d.time,overhead,wrist,detections});
 }
 const measured=()=>({detections,q:qpos().slice(0,dof).map((v:number)=>v/rad),gripper:(qpos()[dof]-qpos()[dof+1])*1000,
  elapsed:d.time-begin,holding:p.geoms.some((g:any)=>p.pads.every((pad:number)=>contacts().some(([a,b,f])=>f>.08&&((a===pad&&b===g.id)||(b===pad&&a===g.id)))))});
 function finish(status:string,message?:string){
  if(status!=='completed')hold();
  nav=undefined;d.ctrl.fill(0,dof+2);job=action=undefined;run.status=status;run.block=null;speed=1;
  if(message)send({type:'failure',message});
 }
 function setJoints(q:number[]){
  if(!Array.isArray(q)||q.length!==dof||!q.every((v,i)=>Number.isFinite(v)&&v>=p.config.limits[i][0]&&v<=p.config.limits[i][1]))throw Error('关节超限');
  q.forEach((v,i)=>goal[i]=v*rad);
 }
 function tick(){
  if(!job)return;
  run.elapsed=d.time-begin;
  if(run.elapsed>600)throw Error('运行超时');
  if(!action){
   const next=job.next();
   if(next.done){finish('completed');return;}
   action=next.value;started=d.time;run.block=action.id;
   const a=action;
   switch(a.op){
    case 'capture_rgbd':sense();break;
    case 'enable':enabled=true;break;
    case 'disable':enabled=false;hold();break;
    case 'speed':if(!(a.value>0&&a.value<=100))throw Error('速度无效');speed=a.value/100;break;
    case 'print':send({type:'log',t:Date.now()/1000,level:'info',msg:String(a.text??a.value)});break;
    case 'checkpoint':break;
    case 'wait':if(!(a.seconds>=0&&a.seconds<=600))throw Error('等待时间无效');return;
    case 'wait_until':return;
    default:{
     if(!enabled)throw Error('机械臂未使能');
     if(a.op==='movej_xyz'||a.op==='movel'){
      a.path=plan(a);a.index=0;setJoints(a.path[0]);
     }else if(a.op==='gripper'){
      if(!(a.width>=0&&a.width<=robot.gripper_max))throw Error('夹爪开度无效');
      a.closing=a.width<measured().gripper;goal[dof]=a.width/2000;goal[dof+1]=-goal[dof];
     }else if(a.op==='joint'||a.op==='relative_joint'){
      const q=measured().q;
      if(!Number.isInteger(a.joint)||a.joint<1||a.joint>dof)throw Error('关节编号无效');
      q[a.joint-1]=a.angle+(a.op==='joint'?0:q[a.joint-1]);setJoints(q);
     }else if(a.op==='trajectory'){a.index=0;setJoints(a.samples[0].q);}
     else setJoints(a.q??p.config.robot[a.op+'_q']);
     return;
    }
   }
   action=null;return;
  }
  const t=d.time-started;
  if(action.op==='wait'){if(t>=action.seconds)action=null;return;}
  if(action.op==='wait_until'){if(action.test())action=null;else if(t>action.timeout)throw Error('条件等待超时');return;}
  if(action.op==='trajectory'){
   const a=action;
   while(a.index+1<a.samples.length&&a.samples[a.index+1].t<=t)setJoints(a.samples[++a.index].q);
   if(a.index+1<a.samples.length)return;
   if(t>a.samples[a.index].t+10)throw Error('轨迹回放超时');
  }else if(t>10/speed)throw Error('动作到位超时 '+action.op+' '+JSON.stringify(goal.map((v,i)=>Math.round((v-qpos()[i])/rad*100)/100)));
  const q=qpos();
  if(action.path&&action.index+1<action.path.length){
   if(goal.slice(0,dof).every((v,i)=>Math.abs(v-q[i])<waypointTolerance))setJoints(action.path[++action.index]);
   return;
  }
  if(action.op==='gripper'?Math.abs(q[dof]-q[dof+1]-2*goal[dof])<.001||(action.closing&&measured().holding):
    goal.slice(0,dof).every((v,i)=>Math.abs(v-q[i])<arrivalTolerance))action=null;
 }
 function snapshot(){
  mj.mj_forward(model,d);
  const j=p.tcp*9,m=d.site_xmat.subarray(j,j+9);
  const rotation=new Matrix4().set(m[0],m[1],m[2],0,m[3],m[4],m[5],0,m[6],m[7],m[8],0,0,0,0,1);
  const xyz=Array.from(d.site_xpos.slice(p.tcp*3,p.tcp*3+3),v=>Number(v)*1000);
  const quat=new Quaternion().setFromRotationMatrix(rotation).toArray();
  const base=pose();
  if(base.length){
   const [bx,by,r]=base,cs=Math.cos(r),sn=Math.sin(r);
   const x=xyz[0]-1000*bx,y=xyz[1]-1000*by;
   xyz[0]=cs*x+sn*y-45;xyz[1]=-sn*x+cs*y;
   rotation.premultiply(new Matrix4().makeRotationZ(-r));
   new Quaternion().setFromRotationMatrix(rotation).toArray(quat);
  }
  const angles=new Euler().setFromRotationMatrix(rotation,'ZYX');
  const q=qpos();
  send({type:'frame',peakDepth,jaws:q.slice(dof,dof+2),run,base,enabled,time:d.time,paused,collision,q:q.slice(0,dof).map((v:number)=>v/rad),
    gripper:(q[dof]-q[dof+1])*1000,ee:[...xyz,angles.x/rad,angles.y/rad,angles.z/rad],quat,
    cameras:Object.fromEntries(Object.entries<number>(p.cameras).map(([name,id])=>[name,{
     fovy:model.cam_fovy[id],camera:[...d.cam_xpos.slice(id*3,id*3+3),...d.cam_xmat.slice(id*9,id*9+9)]
    }])),
    visualFrames:p.visuals.moving.map((id:number)=>[...d.geom_xpos.slice(id*3,id*3+3),...d.geom_xmat.slice(id*9,id*9+9)]),
    poses:p.geoms.map(({id}:any)=>[...d.geom_xpos.slice(id*3,id*3+3),...d.geom_xmat.slice(id*9,id*9+9)]),
    contacts:contacts()});
 }
 receive=c=>{
  if(c.instance!==instance||c.scene!==scene)return;
  if(c.type==='rate'){rate=c.value;return;}
  if(c.type==='stop'){finish('stopped');if(run.programPause){paused=false;run.programPause=false;}}
  else if(c.type==='pause'&&(job||nav)){paused=true;run.programPause=true;run.status='paused';}
  else if(c.type==='resume'){paused=false;run.programPause=false;if(job||nav)run.status='running';last=performance.now();}
  else if(c.type==='freeze'||c.type==='resume'){paused=c.type==='freeze';last=performance.now();}
  else if(paused||collision)send({type:'failure',message:collision||'仿真已暂停'});
  else if(job||nav)send({type:'failure',message:'程序执行中'});
  else if(c.type==='sense'||c.type==='target_update'){
   try{
    if(c.type==='sense')sense();
    else {const q=plan(c)[0];setJoints(q);send({type:'solution',q,request:c});}
   }catch(e){send({type:'failure',message:String(e),request:c});}
  }
  else if(c.type==='drive'&&p.base.length){
   let path:number[][]|undefined;
   try{
    if(c.point){
     let from=pose();
     path=pointRoute(from,c.point,p.visuals.nodes);
     for(const waypoint of path)from=validatePoint(waypoint,from);
    }
   }catch(e){send({type:'failure',message:String(e)});return;}
   detections={};
   hold();nav=new Navigation(c.destination,c.point,path);run.status='running';begin=d.time;step=0;
  }
  else if(c.type==='pick'){
   try{
    sense();
    const project=grasp(c.color,detections[c.color],plan,measured().q,c.tilt,robot.id,p.benchX);
    job=program({project,tracks:{}},measured,robot.id);begin=d.time;run.status='running';run.cycle=1;
   }catch(e){finish('error',String(e));}
  }
  else if(c.type==='run'){
   try{job=program(c,measured,robot.id);begin=d.time;run.status='running';run.cycle=1;}
   catch(e){finish('error',String(e));}
  }
  else if(c.type==='joints'&&c.q.length===dof&&c.q.every((v:number,i:number)=>Number.isFinite(v)&&v>=p.config.limits[i][0]&&v<=p.config.limits[i][1]))
   c.q.forEach((v:number,i:number)=>goal[i]=v*rad);
  else if(c.type==='grip'&&c.width>=0&&c.width<=robot.gripper_max){goal[dof]=c.width/2000;goal[dof+1]=-goal[dof];}
  else send({type:'failure',message:'超出关节范围'});
 };
 snapshot();
 setInterval(()=>{
  const now=performance.now();
  credit=paused||collision?0:Math.min(40,credit+(now-last)*rate);last=now;
  while(credit>=2){
   try{
    if(nav&&step++%10===0){
     nav.step(pose(),d.ctrl);run.elapsed=d.time-begin;
     if(nav.done){
      finish('completed');
      const [x,y,r]=pose();
      autoSense=Math.hypot(x+.045,y)<=.003&&Math.abs(Math.sin(r/2))<=.003;
     }
    }
    tick();
   }catch(e){finish('error',String(e));}
   // Keep the seven axes on the same joint-space segment. Independent
   // saturation lets shorter moves finish early and dips the wrist into the tray.
   const armStep=.002*rad*45*speed;
   let fraction=1;
   if(robot.id==='nero'&&job){
    for(let i=0;i<dof;i++){
     const distance=Math.abs(goal[i]-d.ctrl[i]);
     if(distance>armStep)fraction=Math.min(fraction,armStep/distance);
    }
   }
   goal.forEach((v,i)=>{
    if(i<dof&&fraction<1){
     d.ctrl[i]+=(v-d.ctrl[i])*fraction;
     return;
    }
    const step=i<dof?armStep:.00008;
    d.ctrl[i]+=Math.max(-step,Math.min(step,v-d.ctrl[i]));
   });
   mj.mj_step(model,d);credit-=2;
   contacts();
   if(collision){finish('error',collision);break;}
  }
  if(autoSense&&!job&&!nav&&!paused&&!collision&&d.time>=.25){
   autoSense=false;
   try{sense();}catch(e){send({type:'failure',message:String(e)});}
  }
  if(now-report>=33){snapshot();report=now;}
 },8);
}
