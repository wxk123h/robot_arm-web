export const wrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
const clip=(v:number,k:number)=>Math.max(-k,Math.min(k,v));
export class Navigation{
 private path:number[][];
 private settle=0;
 private elapsed=0;
 done=false;
 constructor(destination:string,point?:number[]){
  this.path=point?[point]:destination==='dock'?[
   [-4.15,-1.08],[-1.95,-1.08],[-1.16,0],[-.045,0,0]
  ]:[[-1.22,0,0,-1],[-1.65,1.38],[-5.48,1.38],[-5.62,0],[-5,0,0]];
 }
 step([x,y,yaw]:number[],ctrl:Float64Array){
  ctrl.fill(0,8);
  if(this.done)return;
  if(++this.elapsed>4500)throw Error('导航超时');
  const [gx,gy,theta,sign=1]=this.path[0],dx=gx-x,dy=gy-y,r=Math.hypot(dx,dy);
  const final=this.path.length===1;
  const turning=r<(final?.0018:.025);
  const e=wrap((turning?theta??yaw:Math.atan2(dy,dx)+(sign<0?Math.PI:0))-yaw);
  if(turning&&Math.abs(e)<.0025){
   if(++this.settle>=(final?25:4)){this.path.shift();this.done=!this.path.length;this.settle=0;}
   return;
  }
  this.settle=0;
  const v=turning||Math.abs(e)>.2?0:sign*Math.min(.63,3*r);
  const w=clip((v?6:20)*e,2.6);
  for(let i=8;i<12;i++)ctrl[i]=(v+(i<10?-1:1)*.20825*w)/.08;
 }
}
