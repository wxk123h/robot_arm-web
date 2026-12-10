import './tcp-drag-test.css';
import {createIcons,Play,RotateCcw} from 'lucide';
import {Vector3} from 'three';
import {Viewer} from './viewer';
import type {RobotProfile} from './types';

const SEED=[0,25,-45,8,22,0];
const MOTION_MS=1800;
const POSITION_TOLERANCE=.5;
const ORIENTATION_TOLERANCE=.1;

const element=<T extends HTMLElement>(id:string)=>document.getElementById(id)! as T;
const stage=element<HTMLDivElement>('test-stage');
const state=element<HTMLOutputElement>('test-state');
const live=element<HTMLParagraphElement>('test-live');
const modes=element<HTMLFieldSetElement>('test-mode');
const run=element<HTMLButtonElement>('test-run');
const reset=element<HTMLButtonElement>('test-reset');
const axis=element<HTMLSelectElement>('test-axis');
const travel=element<HTMLInputElement>('test-travel');
const results=element<HTMLTableSectionElement>('test-results');
const frame=()=>new Promise<number>(resolve=>requestAnimationFrame(resolve));
const distance=(a:number[],b:number[])=>Math.hypot(...a.map((v,i)=>v-b[i]));
const rotationDistance=(a:number[],b:number[])=>{
 const cosine=Math.abs(a.reduce((sum,value,i)=>sum+value*b[i],0))/(Math.hypot(...a)*Math.hypot(...b));
 return Math.acos(Math.min(1,cosine))*360/Math.PI;
};

type Measurement={locked:boolean;p95:number;pause:number;position:number;orientation:number;reached:boolean};

function renderMeasurement(row:Measurement){
 const tr=results.insertRow();
 tr.dataset.mode=row.locked?'locked':'position';
 for(const value of [row.locked?'锁定四元数':'仅位置',`${row.p95.toFixed(2)} mm`,`${Math.round(row.pause)} ms`,
                     `${row.position.toFixed(2)} mm`,`${row.orientation.toFixed(3)}°`]){
  tr.insertCell().textContent=value;
 }
 const result=tr.insertCell();
 result.textContent=row.reached?'到达':'未到达';
 result.dataset.result=row.reached?'pass':'miss';
}

async function measure(viewer:Viewer,locked:boolean,offset:Vector3):Promise<Measurement>{
 while(!viewer.getRenderedState()?.ghost)await frame();
 const start=viewer.getRenderedState()!.ghost!;
 const origin=viewer.target.position.clone();
 const destination=origin.clone().add(offset).toArray().map(v=>v*1000);
 viewer.lockTranslationOrientation=locked;
 if(!viewer.beginPositionDrag())throw new Error('仿真模型尚未就绪');
 const began=await frame(),errors:number[]=[];
 let previous=start.q,lastMove=began,pause=0;
 for(let now=began;;now=await frame()){
  const sample=viewer.getRenderedState()!;
  const actual=sample.ghost!;
  const error=distance(actual.xyz,sample.marker.xyz);
  if(errors.length){
   if(actual.q.some((angle,i)=>Math.abs(angle-previous[i])>.01))lastMove=now;
   if(error>1)pause=Math.max(pause,now-lastMove);
  }
  errors.push(error);
  previous=actual.q;
  const progress=Math.min(1,(now-began)/MOTION_MS);
  viewer.target.position.copy(origin).addScaledVector(offset,progress);
  if(progress===1)break;
 }
 viewer.releasePositionDrag();
 while(viewer.dragging)await frame();
 const final=viewer.getRenderedState()!.ghost!;
 const position=distance(final.xyz,destination),orientation=rotationDistance(final.quat,start.quat);
 errors.sort((a,b)=>a-b);
 return {locked,p95:errors[Math.ceil(errors.length*.95)-1],pause,position,orientation,
         reached:position<=POSITION_TOLERANCE&&(!locked||orientation<=ORIENTATION_TOLERANCE)};
}

async function initialize(){
 createIcons({icons:{Play,RotateCcw},attrs:{'stroke-width':1.8}});
 type Config={robot:RobotProfile;limits:number[][];settings:{
  tcp_mm:number[];workspace_min:number[];workspace_max:number[];table_z:number}};
 const response=await fetch('/api/config');
 if(!response.ok)throw new Error('无法读取 PiPER 配置');
 const config:Config=await response.json();
 if(config.robot.id!=='piper')throw new Error('请在工作台选中 PiPER 后重新打开测试页');
 const viewer=new Viewer(stage,{...config.robot,initial_q:SEED});
 viewer.setJointLimits(config.limits);
 const settings=config.settings;
 viewer.tcp=settings.tcp_mm.map(v=>v/1000);
 viewer.setWorkspace(settings.workspace_min,settings.workspace_max,settings.table_z);
 viewer.trailEnabled=false;
 let busy=false,serial=0;

 const manualMode=()=>modes.querySelector<HTMLInputElement>('input:checked')!.value==='locked';
 const syncControls=()=>{
  const unavailable=!viewer.loaded||viewer.dragging||busy;
  modes.disabled=run.disabled=reset.disabled=unavailable;
  axis.disabled=travel.disabled=busy;
 };
 const applySeed=(q:number[]=SEED)=>{
  viewer.clearTeaching();
  viewer.q=q.slice();
  viewer.setState({mode:'sim',run:{status:'idle'},sim:{q,gripper:35},real:null});
  viewer.anchorGoalHandle(q);
  viewer.setTeachingTarget({id:String(++serial),source:'sim',seq:0,solved_seq:0,solution_seq:0,status:'valid',
   q,gripper:35,xyz:viewer.target.position.toArray().map(v=>v*1000),quat:viewer.target.quaternion.toArray()});
  viewer.setInteractionPermission(true);
  viewer.showGizmo('translate');
 };

 viewer.onError=message=>{state.textContent=message;};
 viewer.onReady=()=>{
  viewer.setGizmoSpace('world');
  viewer.lockTranslationOrientation=manualMode();
  applySeed();
  syncControls();
  state.textContent='PiPER 仿真';
 };
 viewer.onTargetGesture=active=>{
  if(busy)return;
  syncControls();
  state.textContent=active?'手动拖动':'PiPER 仿真';
 };
 viewer.onPositionProgress=(position,orientation)=>{
  const message=`位置偏差 ${position.toFixed(1)} mm · 朝向偏差 ${orientation===undefined?'—':orientation.toFixed(3)+'°'}`;
  if(live.textContent!==message)live.textContent=message;
 };
 viewer.onPositionCommit=q=>{
  if(!busy)applySeed(q);
 };
 modes.onchange=()=>{viewer.lockTranslationOrientation=manualMode();applySeed();};
 reset.onclick=()=>applySeed();
 element<HTMLFormElement>('test-form').onsubmit=async event=>{
  event.preventDefault();
  const amount=travel.valueAsNumber;
  if(busy||viewer.dragging||!viewer.loaded)return;
  if(!Number.isFinite(amount)||amount===0){state.textContent='请输入非零位移';return;}
  const offset=new Vector3().setComponent(Number(axis.value),amount/1000);
  busy=true;
  syncControls();
  results.replaceChildren();
  // Disable physical pointer gestures during deterministic replay, while retaining the servo.
  stage.style.pointerEvents='none';
  try{
   for(const locked of [false,true]){
    applySeed();
    state.textContent=locked?'测量中 · 锁定四元数':'测量中 · 仅位置';
    await frame();
    await frame();
    renderMeasurement(await measure(viewer,locked,offset));
   }
   state.textContent=`已完成 · ${'XYZ'[Number(axis.value)]} ${amount} mm`;
  }catch(error){
   state.textContent=error instanceof Error?error.message:String(error);
  }finally{
   applySeed();
   viewer.lockTranslationOrientation=manualMode();
   busy=false;
   stage.style.pointerEvents='';
   syncControls();
  }
 };
}

void initialize().catch(error=>{state.textContent=error instanceof Error?error.message:String(error);});
