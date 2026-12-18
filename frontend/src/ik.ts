import {Matrix4,Quaternion,Vector3,Euler} from 'three';
const rad=Math.PI/180;
export function solver(mj:any,m:any,d:any,p:any){
 const scratch=new mj.MjData(m),jp=new mj.DoubleBuffer(3*m.nv),jr=new mj.DoubleBuffer(3*m.nv);
 const dof=p.config.robot.dof,A:number[]=p.addresses.slice(0,dof),V=A.map((_:number,i:number)=>m.jnt_dofadr[m.actuator_trnid[2*i]]);
 function transform(data:any){
  const j=p.tcp*9,t=data.site_xmat.subarray(j,j+9);
  const matrix=new Matrix4().set(t[0],t[1],t[2],0,t[3],t[4],t[5],0,t[6],t[7],t[8],0,0,0,0,1);
  return {q:new Quaternion().setFromRotationMatrix(matrix),x:new Vector3().fromArray(data.site_xpos,p.tcp*3)};
 }
 function ik(x:Vector3,q:Quaternion){
  for(let k=0;k<100;k++){
   mj.mj_fwdPosition(m,scratch);
   const at=transform(scratch);
   const dx=x.clone().sub(at.x),dq=q.clone().multiply(at.q.invert());
   if(dx.length()<.00015&&Math.abs(dq.w)>.9999998)return A.map((i:number)=>scratch.qpos[i]/rad);
   const weight=.17,scale=2*weight*Math.sign(dq.w||1);
   const e=[dx.x,dx.y,dx.z,dq.x*scale,dq.y*scale,dq.z*scale];
   mj.mj_jacSite(m,scratch,jp,jr,p.tcp);
   const J=e.map((_,i)=>V.map((v:number)=>(i<3?jp.GetView():jr.GetView())[(i%3)*m.nv+v]*(i<3?1:weight)));
   // Solve the damped normal equations with pivoting.
   const B=A.map((_,i)=>[...A.map((_,j)=>e.reduce((s,_,l)=>s+J[l][i]*J[l][j],i===j?.00004:0)),e.reduce((s,v,l)=>s+J[l][i]*v,0)]);
   for(let i=0;i<dof;i++){
    for(let j=i+1;j<dof;j++)if(Math.abs(B[j][i])>Math.abs(B[i][i]))[B[i],B[j]]=[B[j],B[i]];
    const divisor=B[i][i];
    B[i]=B[i].map(v=>v/divisor);
    for(let j=0;j<dof;j++)if(i!==j)B[j]=B[j].map((v,l)=>v-B[i][l]*B[j][i]);
   }
   const rate=.2/Math.max(.2,...B.map(r=>Math.abs(r[dof])));
   A.forEach((a:number,i:number)=>{
    const [lo,hi]=p.config.limits[i],margin=p.config.robot.id==='nero'?6:0;
    scratch.qpos[a]=Math.min((hi-margin)*rad,Math.max((lo+margin)*rad,scratch.qpos[a]+rate*B[i][dof]));
   });
  }
  throw Error('TCP 超出可达范围或关节受限');
 }
 return function plan(a:any,seed?:number[]){
  if(!Array.isArray(a.xyz)||a.xyz.length!==3||!a.xyz.every(Number.isFinite)||a.tool_z)throw Error('无效 TCP 目标');
  scratch.qpos.set(d.qpos);
  if(seed){
   A.forEach((a:number,i:number)=>scratch.qpos[a]=seed[i]*rad);
   mj.mj_fwdPosition(m,scratch);
  }
  const from=transform(seed?scratch:d),to=new Vector3().fromArray(a.xyz).multiplyScalar(.001);
  const r=a.rpy;
  const rot=a.quat?new Quaternion().fromArray(a.quat).normalize():r?
   new Quaternion().setFromEuler(new Euler(r[0]*rad,r[1]*rad,r[2]*rad,'ZYX')):from.q.clone();
  if(p.base.length){
   const [x,y,yaw]=p.base.map((i:number)=>d.qpos[i]);
   const base=new Quaternion().setFromAxisAngle(new Vector3(0,0,1),yaw);
   to.x+=.045;to.applyQuaternion(base).add(new Vector3(x,y,0));
   if(r||a.quat)rot.premultiply(base);
  }
  const n=a.op==='movel'?Math.max(1,Math.ceil(from.x.distanceTo(to)/.003),Math.ceil(from.q.angleTo(rot)/.04)):1;
  if(n>400)throw Error('直线路径过长');
  const path=[];
  for(let i=1;i<=n;i++)path.push(ik(from.x.clone().lerp(to,i/n),from.q.clone().slerp(rot,i/n)));
  return path;
 };
}
