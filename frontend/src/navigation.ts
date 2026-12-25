export const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
export const dockPickRadius=.25;
export const picksDock=(point:number[])=>point.length===3&&point.every(Number.isFinite)&&Math.hypot(point[0]+.045,point[1])<=dockPickRadius;
export const spinTarget=(start:number[],goal:number[])=>Math.hypot(start[0]-goal[0],start[1]-goal[1])<=.12;
export function selectedPose(start:number[],goal:number[]){
 if(spinTarget(start,goal))return [start[0],start[1],goal[2]];
 return picksDock(goal)?[-.045,0,0]:goal;
}
export function pointRoute(start:number[],goal:number[],nodes:any[]){
 if(spinTarget(start,goal))return [[...selectedPose(start,goal),0]];
 if(!picksDock(goal))return route(start,goal,nodes);
 const dock=[-.045,0,0];
 // Approach from the aisle, keeping the final segment parallel to the bay.
 if(start[0]>=-1.16&&start[0]<=0&&Math.abs(start[1])<.06)return [dock];
 return [...route(start,[-1.16,0,0],nodes),dock];
}
const clip=(v:number,k:number)=>Math.max(-k,Math.min(k,v));
// Shortest route on the visibility graph of inflated cargo rectangles.
export function route(start:number[],goal:number[],nodes:any[]){
 const boxes=nodes.filter(g=>/^cargo\d+$/.test(g.name)).map(g=>[
  g.pose[0],g.pose[1],g.size[0]+.43,g.size[1]+.43
 ]);
 const clear=(a:number[],b:number[])=>boxes.every(([x,y,h,w])=>{
  let lo=0,hi=1;
  for(const [i,c,r] of [[0,x,h],[1,y,w]]){
   const d=b[i]-a[i],s=c-a[i];
   if(Math.abs(d)<1e-9){if(Math.abs(s)>r)return true;continue;}
   const u=(s-r)/d,v=(s+r)/d;
   lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
  }
  return lo>hi;
 });
 const points=[start,goal];
 for(const [x,y,h,w] of boxes)for(const i of [-1,1])for(const j of [-1,1]){
  const a=x+i*(h+.09),b=y+j*(w+.09);
  if(a>=-6.5&&a<=.1&&Math.abs(b)<=2.6)points.push([a,b]);
 }
 const dist=points.map(()=>Infinity),previous=points.map(()=>-1),done=new Set<number>();
 dist[0]=0;
 while(!done.has(1)){
  let best=Infinity,u=-1;
  dist.forEach((d,i)=>{if(!done.has(i)&&d<best){best=d;u=i;}});
  if(u<0)throw Error('目标与货箱安全范围碰撞或无可行路径');
  done.add(u);
  const a=points[u];
  points.forEach((b,i)=>{
   if(done.has(i)||!clear(a,b))return;
   const next=best+Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(next<dist[i]){dist[i]=next;previous[i]=u;}
  });
 }
 const path:number[][]=[];
 for(let i=1;i!==0;i=previous[i])path.unshift(points[i]);
 return path;
}
export class Navigation{
 private path:number[][];
 private flowing=false;
 private moving=false;
 private settle=0;
 private fixed=false;
 private stage:'align'|'drive'|'stop'='align';
 private startPose?:number[];
 private cruise=0;
 private elapsed=0;
 private speedScale=1;
 done=false;
 constructor(destination:string,point?:number[],path?:number[][]){
  this.flowing=!!(point&&path&&path.length>1&&!picksDock(point));
  this.fixed=!point&&!path;
  // Absolute axis, endpoint, driving sign. Reverse out of each bay before turning.
  const X=0,Y=Math.PI/2;
  const approach=[[X,-.78],[Y,0],[X,-.116]];
  this.path=path??(point?[point]:destination==='warehouse03'?
   [[X,-.42,-1],[-Y,.86],[X,2.96],[-Y,3.40]]:
   destination==='return03'?[[-Y,.86,-1],[X,-.78,-1],[Y,0],[X,-.116]]:
   destination==='home'?[[X,-.78,-1],[-Y,1.03],[X,-5,-1],[Y,0],[X,-5]]:
   [[-Y,1.03],...approach]);
 }
 private follow(x:number,y:number,yaw:number,ctrl:Float64Array){
  // Project onto a fixed line instead of chasing the bearing at zero range.
  const [heading,end,sign=1]=this.path[0],c=Math.cos(heading),s=Math.sin(heading);
  const along=x*c+y*s,left=end-along;
  const err=wrap(heading-yaw);
  let v=0,w=0;
  if(this.stage==='align'){
   if(Math.abs(err)<.003){
    if(++this.settle>=10){
     this.stage='drive';this.settle=0;
     this.startPose=[x,y];
    }
   }else {this.settle=0;w=clip(17*err,3);}
  }else if(this.stage==='drive'){
   const [sx,sy]=this.startPose!;
   const cross=(y-sy)*c-(x-sx)*s;
   if(sign*left<=.0016){
    this.stage='stop';this.cruise=0;
   }else{
    this.cruise=Math.min(this.cruise+.034,.8*this.speedScale,Math.sqrt(2.1*Math.abs(left)),3.6*Math.abs(left));
    v=sign*this.cruise;
    w=clip(18*(err-sign*clip(cross*4,.06)*Math.min(1,Math.abs(left)*6)),1);
   }
  }else if(++this.settle>=18){
   this.path.shift();this.done=!this.path.length;this.stage='align';this.settle=0;
  }
  for(let i=8;i<12;i++)ctrl[i]=(v+(i<10?-1:1)*.20825*w)/.08;
 }
 setSpeedScale(value:number){this.speedScale=Math.max(.5,Math.min(1.35,value));}
 step([x,y,yaw]:number[],ctrl:Float64Array){
  ctrl.fill(0,8);
  if(this.done)return;
  if(++this.elapsed>4500)throw Error('导航超时');
  if(this.fixed){
   if(this.elapsed===1&&this.path.length===4&&this.path[0][0]===-Math.PI/2&&x>=-1.16&&x<=0&&Math.abs(y)<.06)this.path=this.path.slice(-1);
   this.follow(x,y,yaw,ctrl);return;
  }
  if(this.flowing){
   // Track a moving lookahead through visible corners without settling at them.
   while(this.path.length>1&&Math.hypot(this.path[0][0]-x,this.path[0][1]-y)<.13)this.path.shift();
   const [u,v]=this.path[0],sign=this.path[0][3]??1,r=Math.hypot(u-x,v-y);
   if(this.path.length>1||r>.18){
    const e=wrap(Math.atan2(v-y,u-x)+(sign<0?Math.PI:0)-yaw);
    if(Math.abs(e)<.15)this.moving=true;
    const speed=this.moving?sign*Math.min(.55,1.4*r)*Math.max(.14,Math.cos(e))*this.speedScale:0;
    const w=clip(17*e,3.1)*this.speedScale;
    for(let i=8;i<12;i++)ctrl[i]=(speed+(i<10?-1:1)*.20825*w)/.08;
    return;
   }
  }
  const [gx,gy,theta,sign=1]=this.path[0],dx=gx-x,dy=gy-y,r=Math.hypot(dx,dy);
  const final=this.path.length===1;
  // Follow the station axis with bounded cross-track correction. A bearing
  // to the exact target becomes singular when the remaining distance vanishes.
  if(final&&sign===1&&gx===-.045&&gy===0&&theta===0){
   const heading=wrap(-yaw);
   if((r<.08&&Math.abs(heading)<.12)){
    this.done=++this.settle>=25;
    return;
   }
   this.settle=0;
   // Leave space to correct a lateral offset if starting beside the dock.
   if(Math.abs(dx)<.05&&Math.abs(dy)>.0025){
    this.path.unshift([-.65,y,0,-1]);
    return;
   }
   const correction=clip(Math.atan2(dy,.14),.35)*clip(dx/.09,1);
   const error=wrap(heading+correction);
   const speed=(Math.abs(error)>.30?0:clip(2.4*dx,.36))*this.speedScale;
   const turn=clip(18*error,2.2)*this.speedScale;
   for(let i=8;i<12;i++)ctrl[i]=(speed+(i<10?-1:1)*.20825*turn)/.08;
   return;
  }
  const turning=sign===0||r<(final?.0018:.025);
  const e=wrap((turning?theta??yaw:Math.atan2(dy,dx)+(sign<0?Math.PI:0))-yaw);
  const finalHeadingError=wrap((theta??yaw)-yaw);
  if(final&&gx===2.84&&gy===-3.4&&r<.045&&Math.abs(finalHeadingError)<.18){
   this.done=++this.settle>=5;
   return;
  }
  if(turning&&Math.abs(e)<.0025){
   if(++this.settle>=(final?25:4)){this.path.shift();this.done=!this.path.length;this.settle=0;}
   return;
  }
  this.settle=0;
  const v=(turning||Math.abs(e)>.2?0:sign*Math.min(.82,3.4*r))*this.speedScale;
  const w=clip((v?6:20)*e,2.6)*this.speedScale;
  for(let i=8;i<12;i++)ctrl[i]=(v+(i<10?-1:1)*.20825*w)/.08;
 }
}
