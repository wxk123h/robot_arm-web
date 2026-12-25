import {solver} from './ik';
import {camera} from './parcel-camera';

const rad=Math.PI/180;
export const graspAngles=[-3,0,3];
const mix=(a:number[],b:number[],t:number)=>a.map((v,i)=>v+(b[i]-v)*t);
// Trapezoidal speed profile with 15% ramps on each end.
function ease(t:number):number{
 const r=.15;
 return t>.5?1-ease(1-t):(t<r?t*t/(2*r):t-r/2)/(1-r);
}
const dt=.04;
export type Formula=number|'speed'|'velocity'|'seconds'|'y'|['+'|'-'|'*'|'/',Formula,Formula];
function evaluate(expr:Formula,values:Record<'speed'|'velocity'|'seconds'|'y',number>):number{
 if(typeof expr==='number')return expr;
 if(typeof expr==='string')return values[expr];
 const [op,left,right]=expr,a=evaluate(left,values),b=evaluate(right,values);
 return op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:a/b;
}
export const allowedRates=[5,5.8];
export const defaults={armRate:5,speed:40,direction:1,interval:8,ratio:50,count:10,angle:12,offset:10,seed:42,strategy:'follow',formula:null as Formula|null,whiteBin:-1,blackBin:1,filter:'both',graspAngle:0};
type Item={x:number,y:number,yaw:number,white:boolean,id:number,velocity:number,time:number};
type Frame={q:number[],path:number[][],speed:number,spawn:number[][]};
export class Station{
 cfg={...defaults};auto=false;single=false;feeding=true;belt=true;
 stats={total:0,tries:0,lifts:0,white:0,black:0,wrong:0,miss:0};
 phase='等待识别';note='';items:Item[]=[];rgb?:Uint8ClampedArray;
 private force;private sense;private plan;private dir;private dof;private ctrl:number[];
 private next=0;private serial=0;private seed=0;private queue:boolean[]=[];
 private active=new Set<number>();private retired=new Map<number,number>();
 private trajectory:{q:number[],phase:string}[]=[];
 private cursor=0;
 private rate=5;
 private anchor:number[]=[];
 private grip=-1;private lifted=false;private checked=false;
 target?:Item;prediction=0;private start=0;
 graspPreview(){
  const item=this.target??this.items[0];
  if(!item)return null;
  const active=this.target?this.activeGraspAngle:this.cfg.graspAngle;
  return {x:this.p.benchX+this.dir*item.x/1000,y:this.dir*(this.target?this.prediction:item.y)/1000,
   yaw:item.yaw,pitch:this.dir===1?18:-22,active,visible:!this.target||['提前接近','下降','夹取'].includes(this.phase)};
 }
 private activeGraspAngle=0;
 constructor(private mj:any,private m:any,public d:any,public p:any){
  this.dof=p.config.robot.dof;this.dir=p.config.robot.id==='nero'?-1:1;
  this.ctrl=[...p.q];d.qpos.set(p.q);d.ctrl.set(p.q);mj.mj_forward(m,d);
  this.force=new mj.DoubleBuffer(6);
  this.plan=solver(mj,m,d,p);this.sense=camera(mj,m,d,p.camera,this.dir,p.benchX);
 }
 reset(){
  const {mj,m,d,p}=this;
  mj.mj_resetData(m,d);
  this.ctrl=[...p.q];d.qpos.set(p.q);d.ctrl.set(p.q);mj.mj_forward(m,d);
  this.cfg={...defaults};this.auto=this.single=this.feeding=false;
  this.stats={total:0,tries:0,lifts:0,white:0,black:0,wrong:0,miss:0};
  this.next=this.serial=this.seed=0;this.queue=[];this.active.clear();this.retired.clear();
  this.items=[];this.rgb=undefined;this.target=undefined;this.trajectory=[];
  this.phase='等待识别';this.note='';this.prediction=0;
 }
 add(white:boolean){this.queue.push(white);}
 private random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296;}
 get speed(){return this.belt?this.cfg.speed*this.cfg.direction:0;}
 private spawn(){
  const {cfg,d,p,dir}=this;
  const events:number[][]=[];
  const loc=(i:number)=>d.qpos.slice(p.objects[i],p.objects[i]+3);
  for(const i of this.active){
   const [,y,z]=loc(i);
   if(z<-.08||Math.abs(y)>.51){this.stats.miss++;this.retired.set(i,d.time);this.active.delete(i);}
  }
  for(const [i,time] of this.retired)if(d.time-time>=1){
   events.push([i,this.p.benchX+dir*i*.1,0,-2,0]);this.retired.delete(i);
  }
  if(!this.queue.length&&(!this.feeding||d.time<this.next||cfg.count&&this.stats.total>=cfg.count))return events;
  const y=cfg.direction*(this.speed?-.212:-.025);
  if([...this.active].some(i=>Math.abs(dir*loc(i)[1]-y)<.105))return events;
  if(!this.stats.total)this.seed=cfg.seed;
  const white=this.queue[0]??this.random()*100<cfg.ratio;
  const i=p.objects.findIndex((_:number,j:number)=>j%2===+!white&&!this.active.has(j)&&!this.retired.has(j));
  if(i<0)return events;
  this.queue.shift();this.active.add(i);
  events.push([i,p.benchX+dir*(.395+cfg.offset*(2*this.random()-1)/1000),dir*y,.081,cfg.angle*(2*this.random()-1)*rad]);
  this.stats.total++;this.next=d.time+cfg.interval;
  return events;
 }
 private track(){
  const {items,rgb}=this.sense();this.rgb=rgb;
  const t=this.d.time;
  this.items=items.map(o=>{
   const old=this.items.find(a=>o.white===a.white&&Math.abs(a.y+this.speed*(t-a.time)-o.y)<16);
   return {...o,id:old?.id??++this.serial,time:t,velocity:old&&t>old.time? .7*old.velocity+.3*(o.y-old.y)/(t-old.time):this.speed};
  }).sort((a,b)=>this.cfg.direction*(b.y-a.y));
 }
 contactTime=0;private releaseTime=0;
 private schedule(o:Item,approach=37,down=17,up=17,attempt=0):void{
  const {dir,p,dof}=this;
  const follow=this.cfg.strategy==='follow';
  const rate=this.cfg.armRate;
  const speed=this.speed/rate;
  const gripFrames=Math.floor(7*rate/5);
  const contact=(approach+down+gripFrames)/rate*dt;
  const delta=this.cfg.formula===null?this.speed*contact:evaluate(this.cfg.formula,{speed:this.speed,velocity:o.velocity,seconds:contact,y:o.y});
  if(!Number.isFinite(delta))throw Error('预测位移无效，请检查除数');
  const y=this.cfg.strategy==='none'?o.y:this.cfg.strategy==='fixed'?0:o.y+delta;
  if(Math.abs(y)>120||this.cfg.strategy==='fixed'&&Math.abs(o.y+this.speed*contact)>(this.speed?3:30))return;
  const heading=o.yaw/rad+180;
  const route:typeof this.trajectory=[];
  let seed=this.ctrl.slice(0,dof).map(v=>v/rad);
  const pose=(x:number,y:number,z:number,yaw:number)=>{
   seed=this.plan({xyz:[p.benchX*1000+dir*x,dir*y,z],rpy:[-180,(dir===1?18:-22)+this.cfg.graspAngle,yaw]},seed).at(-1)!;
   return seed.map(v=>v*rad);
  };
  let q=this.ctrl;
  const maxStep=p.config.settings.max_velocity*rad*dt;
  function segment(phase:string,n:number,to:number[]|((t:number)=>number[]),jaw:number,timed=false){
   const from=q;
   let ratio=0;
   if(!timed&&typeof to!=='function'){
    const delta=Math.max(...to.map((v,i)=>Math.abs(v-from[i])));
    n=Math.max(n,Math.ceil(delta/(maxStep*.85)));
   }
   for(let i=1;i<=n;i++){
    const t=i/n,arm=typeof to==='function'?to(t):mix(from.slice(0,dof),to,ease(t));
    ratio=Math.max(ratio,...arm.map((v,j)=>Math.abs(v-q[j])/maxStep));
    const gap=from[dof]+(jaw-from[dof])*t;
    q=[...arm,gap,-gap];route.push({phase,q});
   }
   if(!timed&&ratio>1.001)throw Error('关节速度超限，跳过');
   return ratio>1.001?Math.ceil(n*ratio):n;
  }
  const at=(ticks:number)=>y+(follow?speed*dt*ticks:0);
  const reach=segment('提前接近',approach,pose(o.x,at(-(down+gripFrames)),164,heading),.031,true);
  const lower=segment('下降',down,t=>pose(o.x,at((t-1)*down-gripFrames),164-85*ease(t),heading),.031,true);
  segment('夹取',gripFrames,t=>pose(o.x,at(-gripFrames+gripFrames*t),79,heading),.012);
  const lift=segment('抬升',up,t=>pose(o.x,at(4+Math.min(t*up,6)),79+90*ease(t),heading),.012,true);
  // Retiming changes the intercept itself. Re-solve the path with the new horizon.
  if(reach>approach||lower>down||lift>up){
   if(attempt>=4)throw Error('无法在速度限制内跟踪');
   return this.schedule(o,reach,lower,lift,attempt+1);
  }
  const side=180*(o.white?this.cfg.whiteBin:this.cfg.blackBin);
  const binYaw=heading+Math.atan2(side,218)/rad;
  // Maintain at least 232 ms for loaded transport to avoid inertial slip.
  segment('转运',Math.max(36,Math.ceil(5.8*rate)),pose(218,side,169,binYaw),.012);
  segment('放置',16,t=>pose(218,side,169-58*ease(t),binYaw),.012);
  this.releaseTime=route.length/rate*dt;
  segment('释放',10,q.slice(0,dof),.031);
  segment('撤离',16,t=>pose(218,side,111+58*ease(t),binYaw),.031);
  segment('返回',35,p.q.slice(0,dof),.03);
  this.activeGraspAngle=this.cfg.graspAngle;this.contactTime=contact;this.cursor=0;this.rate=rate;this.anchor=this.ctrl;
  this.target=o;this.prediction=y;this.trajectory=route;this.start=this.d.time;
  this.grip=-1;this.lifted=false;this.checked=false;this.stats.tries++;this.note='';
 }
 sync(frame:Frame,state:{qpos:number[],qvel:number[],time:number,marks:number}){
  this.ctrl=frame.q;
  this.d.ctrl.set(frame.q);this.d.qpos.set(state.qpos);this.d.qvel.set(state.qvel);
  this.d.time=state.time;this.d.mocap_pos[1]=state.marks;
  this.mj.mj_forward(this.m,this.d);
 }
 private verify(){
  const {d,p,dir}=this;
  const contacts=d.contact;
  let collision=false;
  for(let j=0;j<d.ncon;j++){
   const c=contacts.get(j)!;
   const [a,b]=c.geom,ta=this.m.geom_contype[a],tb=this.m.geom_contype[b];
   if(c.efc_address>=0&&((ta===2&&(tb&25))||(tb===2&&(ta&25))||(ta===1&&tb===4)||(tb===1&&ta===4)))collision=true;
   c.delete();
  }
  contacts.delete();
  if(collision)throw Error('工位碰撞，已停止');
  if(!this.target)return;
  const t=d.time-this.start;
  if(t>=this.contactTime-.1&&t<this.contactTime+.25){
   const list=d.contact,mask=new Map<number,number>();
   for(let j=0;j<d.ncon;j++){
    const c=list.get(j)!;const [a,b]=c.geom;
    if(c.efc_address>=0)for(const [u,v] of [[a,b],[b,a]]){
     const i=p.cores.indexOf(u),k=p.pads.indexOf(v);
     if(i>=0&&k>=0){
      this.mj.mj_contactForce(this.m,d,j,this.force);
      if(this.force.GetView()[0]>.08)mask.set(i,(mask.get(i)??0)|(1<<k));
     }
    }
    c.delete();
   }
   list.delete();
   for(const [i,b] of mask)if(b===3)this.grip=i;
  }
  if(!this.lifted&&this.trajectory[0]?.phase==='转运'&&this.grip<0){
   // Retreat without visiting a bin after a missed grasp.
   const from=this.ctrl,home=this.p.q;
   const n=Math.max(35,Math.ceil(Math.max(...from.map((v,i)=>Math.abs(v-home[i])))/(.85*rad*dt*p.config.settings.max_velocity)));
   this.cursor=0;this.anchor=from;this.rate=1;
   this.trajectory=Array.from({length:n},(_,i)=>({phase:'空抓撤回',q:mix(from,home,ease((i+1)/n))}));
  }
  if(this.grip<0)return;
  const i=this.grip,a=p.objects[i],z=d.qpos[a+2];
  if(!this.lifted&&t<this.contactTime+1.3&&z>.103){this.stats.lifts++;this.lifted=true;}
  if(t>this.releaseTime+.50&&!this.checked&&this.lifted&&Math.hypot(...d.qvel.slice(p.belt+1+i*6,p.belt+4+i*6))<.025){
   const x=dir*(d.qpos[a]-p.benchX),y=dir*d.qpos[a+1];
   if(Math.abs(x-.218)<.08&&Math.abs(Math.abs(y)-.18)<.085&&z<.09){
    this.checked=true;
    if((y<0)===(i%2===0))this.stats[y<0?'white':'black']++;
    else this.stats.wrong++;
    this.active.delete(i);this.retired.set(i,d.time);
   }
  }
 }
 tick():Frame{
  this.verify();
  this.track();
  if(!this.trajectory.length){
   if(this.target){
    const awaitingDrop=this.lifted&&!this.checked&&this.d.time-this.start<=this.releaseTime+1.5;
    if(!awaitingDrop){
     if(this.single){this.auto=false;this.single=false;}
     this.note=this.checked?'已落箱':'未确认落箱';this.target=undefined;
    }
   }else if(this.auto)for(const o of this.items){
    if(this.cfg.filter!=='both'&&(this.cfg.filter==='white')!==o.white)continue;
    try{this.schedule(o);}catch(e){this.note=String(e);}
    if(this.trajectory.length)break;
   }
  }
  // Sample the arm path at the 2 ms physics timestep. The camera and belt always use the original simulation clock.
  const path:number[][]=[];
  this.phase=this.trajectory[0]?.phase??'等待识别';
  if(this.trajectory.length)for(let j=0;j<20;j++){
   this.cursor+=this.rate/20;
   while(this.cursor>=1-1e-9&&this.trajectory.length){
    this.anchor=this.trajectory.shift()!.q;
    this.cursor=Math.max(0,this.cursor-1);
   }
   path.push(this.trajectory.length?mix(this.anchor,this.trajectory[0].q,this.cursor):this.anchor);
  }
  return {q:path.at(-1)??this.ctrl,path,speed:this.speed/1000,spawn:this.spawn()};
 }
 advance(a:Frame){
  const {mj,m,d,p}=this;
  for(const [i,x,y,z,r] of a.spawn){
   d.qpos.set([x,y,z,Math.cos(r/2),0,0,Math.sin(r/2)],p.objects[i]);
   const v=p.belt+1+i*6;d.qvel.fill(0,v,v+6);
  }
  for(let j=1;j<=20;j++){
   d.ctrl.set(a.path[j-1]??a.q);
   d.qpos[p.belt]=0;d.qvel[p.belt]=a.speed;
   mj.mj_step(m,d);
  }
  d.mocap_pos[1]=(d.mocap_pos[1]+this.dir*a.speed*dt+.129)%.086-.043;
  this.ctrl=a.q;
  mj.mj_forward(m,d);
 }
}
