import type {TeachingTarget} from './types';

/** RViz-style feedback: publish the latest pointer intent independently of IK.
 * Only the unsent intent is coalesced. A slow result never gates mouse input.
 */
export class TargetStream {
  id:string|null=null;
  seq=0;
  intent:any=null;
  pending:any=null;
  inFlight:number|null=null;
  dragging=false;
  releasedGesture:{id:string;seq:number}|null=null;
  timer:number|undefined;
  timeout:number|undefined;
  lastSent=-Infinity;
  private gestureChanged=false;
  private continuationStep=0;
  private submittedPose:any=null;
  onChange=()=>{};
  onTimeout=()=>{};
  onSequence=(seq:number)=>{};
  canTransmit=()=>true;
  constructor(private transmit:(message:any)=>void){}
  begin(id:string,seq=0,target?:TeachingTarget){
    this.clear();this.id=id;this.seq=seq;
    if(target){this.submittedPose={type:'target_update',xyz:[...target.xyz],quat:[...target.quat]};this.continuationStep=target.continuation_step??0;}
  }
  clear(){
    clearTimeout(this.timer);clearTimeout(this.timeout);this.timer=undefined;this.timeout=undefined;
    this.pending=null;this.inFlight=null;this.intent=null;this.submittedPose=null;this.id=null;this.seq=0;
    this.dragging=false;this.gestureChanged=false;this.releasedGesture=null;this.lastSent=-Infinity;this.continuationStep=0;
  }
  get waiting(){return this.pending!==null||this.inFlight!==null;}
  setDragging(active:boolean){
    if(active===this.dragging)return;
    if(active){this.dragging=true;this.gestureChanged=false;this.releasedGesture=null;return;}
    this.dragging=false;
    if(this.gestureChanged&&this.intent&&this.id){
      this.intent={...this.intent,seq:++this.seq,phase:'release'};this.pending=this.intent;
      this.releasedGesture={id:this.id,seq:this.seq};
      this.onSequence(this.seq);this.flush(true);this.onChange();
    }
    this.gestureChanged=false;
  }
  pose(xyz:number[],quat:number[]){this.offer('target_update',{xyz:[...xyz],quat:[...quat]});}
  joints(q:number[]){this.offer('target_joints',{q:[...q]});}
  elbow(angle:number){this.offer('target_elbow',{angle});}
  commitDragJoints(q:number[]){
    if(!this.id)return;
    this.restore(q);
    this.releasedGesture={id:this.id,seq:this.seq};
  }
  restore(q:number[]){
    // A recovery click may retry a previously unacknowledged joint target.
    // Send a fresh sequence even when the last transmitted angles match.
    this.intent=null;
    this.submittedPose=null;
    this.joints(q);
    this.flush(true);
  }
  private samePose(a:any,b:any){
    if(!a||a.type!==b.type)return false;
    if(a.type==='target_elbow')return Math.abs(a.angle-b.angle)<1e-7;
    if(a.type==='target_joints')return a.q.every((q:number,i:number)=>Math.abs(q-b.q[i])<1e-7);
    const normA=Math.hypot(...a.quat),normB=Math.hypot(...b.quat);
    const dot=Math.abs(a.quat.reduce((sum:number,v:number,i:number)=>sum+v*b.quat[i],0)/(normA*normB));
    return a.xyz.every((v:number,i:number)=>Math.abs(v-b.xyz[i])<1e-6)&&1-dot<1e-12;
  }
  private offer(type:string,payload:any){
    if(!this.id)return;
    const candidate={type,...payload};
    if(this.samePose(this.intent||this.submittedPose,candidate))return;
    this.releasedGesture=null;
    this.gestureChanged=this.gestureChanged||this.dragging;
    this.intent={type,target_id:this.id,seq:++this.seq,phase:this.dragging?'drag':'release',...payload};
    this.pending=this.intent;this.onSequence(this.seq);this.flush();this.onChange();
  }
  flush(final=false){
    if(!this.id||!this.pending)return;
    const delay=final?0:Math.max(0,16-(performance.now()-this.lastSent));
    if(delay>0||!this.canTransmit()){
      clearTimeout(this.timer);this.timer=window.setTimeout(()=>this.flush(final),Math.max(8,delay));return;
    }
    clearTimeout(this.timer);this.timer=undefined;
    const message=this.pending;this.pending=null;this.inFlight=message.seq;this.lastSent=performance.now();
    this.submittedPose=message;this.transmit(message);
    this.watchResult(message.seq);
  }
  private watchResult(seq:number){
    clearTimeout(this.timeout);this.timeout=window.setTimeout(()=>{
      if(this.inFlight===seq){this.inFlight=null;this.onTimeout();this.flush(true);this.onChange();}
    },1500);
  }
  receive(target:TeachingTarget){
    if(target.id!==this.id)return;
    const step=target.continuation_step??0;
    this.seq=Math.max(this.seq,target.seq);
    if(this.inFlight!==null&&target.solved_seq>=this.inFlight){this.inFlight=null;clearTimeout(this.timeout);}
    else if(this.inFlight!==null&&step>this.continuationStep&&target.status==='solving')this.watchResult(this.inFlight);
    this.continuationStep=Math.max(this.continuationStep,step);
    this.onChange();
  }
  reject(seq?:number){
    if(seq===undefined||this.inFlight===seq){this.inFlight=null;clearTimeout(this.timeout);this.onChange();}
  }
}
