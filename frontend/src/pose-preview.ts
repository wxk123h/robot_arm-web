import {Matrix4,Quaternion,Vector3} from 'three';

const DAMPING=.004;
const ROTATION_WEIGHT=.18;
const MAX_PREVIEW_LEAD_DEG=2;

function solve(matrix:number[][],rhs:number[]){
 for(let col=0;col<rhs.length;col++){
  // J Jᵀ + λ²I is positive definite.
  const pivot=matrix[col][col];
  if(!Number.isFinite(pivot)||pivot<1e-12)return;
  for(let row=col+1;row<rhs.length;row++){
   const factor=matrix[row][col]/pivot;
   if(!factor)continue;
   for(let i=col+1;i<rhs.length;i++)matrix[row][i]-=factor*matrix[col][i];
   rhs[row]-=factor*rhs[col];
  }
 }
 for(let row=rhs.length-1;row>=0;row--){
  for(let col=row+1;col<rhs.length;col++)rhs[row]-=matrix[row][col]*rhs[col];
  rhs[row]/=matrix[row][row];
 }
 return rhs;
}

type PreviewJoint={axis:Vector3; matrixWorld:Matrix4};

export function rotationError(rotation:Quaternion,goal:Quaternion){
 const error=goal.clone().multiply(rotation.clone().invert()).normalize();
 if(error.w<0)error.set(-error.x,-error.y,-error.z,-error.w);
 const angular=new Vector3(error.x,error.y,error.z);
 const length=angular.length();
 if(length>1e-10)angular.multiplyScalar(2*Math.atan2(length,error.w)/length);
 return angular;
}

export const poseRotationWeight=(rotating:boolean)=>rotating?.18:.5;

/** Incremental six-dimensional IK. The non-dragged component is weighted
 * more strongly, and the caller checks the actual FK before accepting a step. */
export function poseServoStep(joints:PreviewJoint[],q:number[],limits:number[][],
 tcp:Vector3,rotation:Quaternion,goal:Vector3,goalRotation:Quaternion,dt:number,rotating:boolean){
 const translation=goal.clone().sub(tcp),angular=rotationError(rotation,goalRotation);
 if(translation.length()<.00005&&angular.length()<.0002)return q.slice();
 const weight=poseRotationWeight(rotating);
 // Bound the requested correction so a distant target cannot overwhelm the
 // component the operator is holding fixed.
 const ep=translation.clampLength(0,.012),er=angular.clampLength(0,.07);
 const gain=Math.min(1,Math.max(.3,45*dt));
 const error=[...ep.multiplyScalar(gain).toArray(),...er.multiplyScalar(weight*gain).toArray()];
 const axis=new Vector3(),origin=new Vector3(),offset=new Vector3(),linear=new Vector3();
 const columns=joints.map(joint=>{
  axis.copy(joint.axis).transformDirection(joint.matrixWorld);
  origin.setFromMatrixPosition(joint.matrixWorld);
  linear.crossVectors(axis,offset.subVectors(tcp,origin));
  return [linear.x,linear.y,linear.z,axis.x*weight,axis.y*weight,axis.z*weight];
 });
 const gram=error.map((_,i)=>error.map((_,j)=>columns.reduce((sum,column)=>sum+column[i]*column[j],0)));
 // The Cholesky pivots of JJᵀ give a cheap, scale-normalized singularity indicator.
 const l=gram.map(row=>row.map(()=>0));
 const mean=Math.max(gram.reduce((sum,row,i)=>sum+row[i],0)/6,1e-12);
 let normalizedDet=1;
 for(let i=0;i<6;i++){
  for(let j=0;j<=i;j++){
   let value=gram[i][j];
   for(let k=0;k<j;k++)value-=l[i][k]*l[j][k];
   if(i===j){l[i][j]=Math.sqrt(Math.max(value,0));normalizedDet*=Math.max(value,0)/mean;}
   else l[i][j]=l[j][j]>1e-10?value/l[j][j]:0;
  }
 }
 const singularity=Math.max(0,Math.min(1,1-Math.sqrt(Math.max(0,normalizedDet))/.004));
 const damping=.0015+.018*singularity**2;
 for(let i=0;i<6;i++)gram[i][i]+=damping*damping;
 const solution=solve(gram,error);
 if(!solution)return q.slice();
 const maxStep=150*dt;
 const delta=columns.map(column=>column.reduce((sum,value,j)=>sum+value*solution[j],0)*180/Math.PI);
 // Uniform scaling keeps the intended task direction when a joint reaches its speed cap.
 const factor=Math.min(1,maxStep/Math.max(1e-12,...delta.map(Math.abs)));
 return q.map((angle,i)=>Math.max(limits[i][0],Math.min(limits[i][1],angle+delta[i]*factor)));
}

/** Position-only incremental servo for the simulated teaching model. */
export function positionServoStep(joints:PreviewJoint[],q:number[],limits:number[][],
 tcp:Vector3,goal:Vector3,dt:number){
 const error=new Vector3().subVectors(goal,tcp);
 if(error.length()<.00015)return q.slice();
 const axis=new Vector3(),origin=new Vector3(),offset=new Vector3(),linear=new Vector3();
 const columns=joints.map(joint=>{
  axis.copy(joint.axis).transformDirection(joint.matrixWorld);
  origin.setFromMatrixPosition(joint.matrixWorld);
  return linear.crossVectors(axis,offset.subVectors(tcp,origin)).toArray();
 });
 const gram=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>
  columns.reduce((sum,column)=>sum+column[i]*column[j],0)));
 const [a,b,c]=gram;
 const det=a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]);
 const scale=Math.max((a[0]+b[1]+c[2])/3,1e-9);
 const singularity=Math.max(0,Math.min(1,1-Math.max(det,0)/Math.max(scale**3,1e-12)/.08));
 const damping=.018+(.075-.018)*singularity**2;
 for(let i=0;i<3;i++)gram[i][i]+=damping**2;
 const solution=solve(gram,error.multiplyScalar(Math.min(.65,Math.max(.08,12*dt))).toArray());
 if(!solution)return q.slice();
 const maxStep=150*dt;
 return q.map((angle,i)=>{
  const delta=columns[i].reduce((sum,value,j)=>sum+value*solution[j],0)*180/Math.PI;
  return Math.max(limits[i][0],Math.min(limits[i][1],angle+Math.max(-maxStep,Math.min(maxStep,delta))));
 });
}

/** One damped display step near the last confirmed solution. */
export function previewJoints(
 joints:PreviewJoint[],current:number[],confirmed:number[],limits:number[][],
 tcp:Vector3,rotation:Quaternion,goal:Vector3,goalRotation:Quaternion,
){
 const translation=new Vector3().subVectors(goal,tcp);
 const errorRotation=new Quaternion().copy(goalRotation).multiply(rotation.clone().invert());
 if(errorRotation.w<0)errorRotation.set(-errorRotation.x,-errorRotation.y,-errorRotation.z,-errorRotation.w);
 const angular=new Vector3(errorRotation.x,errorRotation.y,errorRotation.z);
 const length=angular.length(), angle=2*Math.atan2(length,errorRotation.w);
 // Hand back large or stalled moves to the measured solver.
 if(translation.lengthSq()>.02**2||angle>.12||translation.lengthSq()+angle**2<1e-12)return;
 if(length>1e-10)angular.multiplyScalar(ROTATION_WEIGHT*angle/length);
 const error=[translation.x,translation.y,translation.z,angular.x,angular.y,angular.z];
 const axis=new Vector3(), origin=new Vector3(), offset=new Vector3(), linear=new Vector3();
 const columns=joints.map(joint=>{
  axis.copy(joint.axis).transformDirection(joint.matrixWorld);
  origin.setFromMatrixPosition(joint.matrixWorld);
  linear.crossVectors(axis,offset.subVectors(tcp,origin));
  return [linear.x,linear.y,linear.z,axis.x*ROTATION_WEIGHT,axis.y*ROTATION_WEIGHT,axis.z*ROTATION_WEIGHT];
 });
 const gram=error.map((_,i)=>error.map((_,j)=>columns.reduce((sum,column)=>sum+column[i]*column[j],i===j?DAMPING**2:0)));
 const solution=solve(gram,error);
 if(!solution)return;
 const delta=columns.map(column=>column.reduce((sum,value,i)=>sum+value*solution[i],0)*180/Math.PI);
 if(delta.some(value=>!Number.isFinite(value)))return;
 const result=current.map((q,i)=>q+delta[i]);
 // Never display guessed joints beyond the software range or far from a verified branch.
 if(result.some((q,i)=>Math.abs(q-confirmed[i])>MAX_PREVIEW_LEAD_DEG||
                      q<limits[i][0]||q>limits[i][1]))return;
 return result;
}
