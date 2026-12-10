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
