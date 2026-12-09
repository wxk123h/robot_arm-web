import type {Pose} from './types';

export type PoseView={q:number[];gripper:number};
export type PoseReference={pose:PoseView;label:string;key?:string};
type StoredPose=Pose&{thumbnailPoseKey?:string};
const THUMBNAIL_VERSION='robot-pose-png-v4';
const PIPER_THUMBNAIL_VERSION='piper-dae-v1';
let robotId='piper',jointCount=6;
export function configurePoseLibraryRobot(id:string,dof:number){robotId=id;jointCount=dof;}
const PNG=/^data:image\/png;base64,[A-Za-z0-9+/=]+$/;

export function poseView(pose:PoseView):PoseView {
 const gripper=pose.gripper===undefined?35:pose.gripper;
 if(!Array.isArray(pose.q)||pose.q.length!==jointCount||pose.q.some(v=>typeof v!=='number'||!Number.isFinite(v))||typeof gripper!=='number'||!Number.isFinite(gripper)||gripper<0)
  throw new Error('姿态需包含当前机械臂的全部有限关节角和有效夹爪开度。');
 return {q:pose.q.slice(),gripper};
}

export function poseThumbnailKey(pose:PoseView){
 const p=poseView(pose);
 const version=robotId==='piper'?PIPER_THUMBNAIL_VERSION:THUMBNAIL_VERSION;
 return JSON.stringify([version,robotId,p.q,p.gripper]);
}
export function hasPoseThumbnail(pose:Pose){
 try{return (pose as StoredPose).thumbnailPoseKey===poseThumbnailKey(pose)&&!!pose.thumbnail&&PNG.test(pose.thumbnail);}catch{return false;}
}

/** Local display and derived PNGs only. This class has no network/command API. */
export class PoseLibraryPreview {
 reference:PoseReference|null=null;
 private serial:Promise<unknown>=Promise.resolve();
 private pending=new Map<string,Promise<string>>();
 private cache=new Map<string,string>();
 constructor(private options:{
  getPoses:()=>Record<string,Pose>;
  ready:()=>boolean;
  show:(pose:PoseView|null)=>void;
  render:(pose:PoseView)=>Promise<string>;
  saved:(name:string,pose:Pose)=>void;
  error:(name:string,error:unknown)=>void;
 }){}

 show(pose:PoseView,label:string,key?:string){
  const snapshot=poseView(pose);
  this.reference={pose:snapshot,label,key};this.options.show(snapshot);
 }
 exit(){this.reference=null;this.options.show(null);}
 snapshot(){return this.reference?structuredClone(this.reference):null;}

 private image(pose:PoseView):Promise<string>{
  const snapshot=poseView(pose),key=poseThumbnailKey(snapshot);
  const cached=this.cache.get(key);if(cached)return Promise.resolve(cached);
  const pending=this.pending.get(key);if(pending)return pending;
  const job=this.serial.catch(()=>{}).then(async()=>{
   // A large imported library is rendered one pose per turn, leaving input and
   // normal canvas frames runnable. Never change the live arm to take an image.
   await new Promise<void>(resolve=>setTimeout(resolve,16));
   const png=await this.options.render(snapshot);
   if(!PNG.test(png))throw new Error('姿态缩略图未生成有效 PNG。');
   this.cache.set(key,png);
   while(this.cache.size>32)this.cache.delete(this.cache.keys().next().value!);
   return png;
  });
  this.pending.set(key,job);this.serial=job;
  void job.finally(()=>this.pending.delete(key)).catch(()=>{});
  return job;
 }

 async ensure(name:string):Promise<boolean>{
  const pose=this.options.getPoses()[name];if(!pose||!this.options.ready())return false;
  if(hasPoseThumbnail(pose))return true;
  try{
   const key=poseThumbnailKey(pose),png=await this.image(pose);
   const current=this.options.getPoses()[name];
   if(current!==pose||poseThumbnailKey(current)!==key)return false;
   current.thumbnail=png;(current as StoredPose).thumbnailPoseKey=key;
   this.options.saved(name,current);return true;
  }catch(error){this.options.error(name,error);return false;}
 }
 async ensureAll(){await Promise.all(Object.keys(this.options.getPoses()).map(name=>this.ensure(name)));}

 async prepareSnapshot<T extends {poses:Record<string,Pose>}>(source:T):Promise<T>{
  const snapshot=structuredClone(source);
  const missing=Object.values(snapshot.poses).filter(pose=>!hasPoseThumbnail(pose));
  if(missing.length&&!this.options.ready())throw new Error('本地模型尚未加载完成，请稍后保存工程。');
  await Promise.all(missing.map(async pose=>{
   pose.thumbnail=await this.image(pose);(pose as StoredPose).thumbnailPoseKey=poseThumbnailKey(pose);
  }));
  return snapshot;
 }
}
