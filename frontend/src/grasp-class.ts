import type {Project,RobotProfile,State} from './types';
import type {Viewer} from './viewer';
import {GraspReplay,type GraspFrame,type GraspResult,type GraspKind,type GraspScene} from './grasp-class-view';
import './grasp-class.css';

type Engine='mujoco'|'bullet';
type PhysicsEngines={default:Engine;mujoco:{available:boolean;version:string};bullet:{available:boolean}};

type Options={robot:RobotProfile;viewer:Viewer;getState:()=>State|undefined;controlled:()=>boolean;project:()=>Project;
 api:(path:string,method?:string,data?:unknown,signal?:AbortSignal)=>Promise<Response>;load:(p:Project)=>void;confirmReplace:(fn:()=>void)=>void};
const labels:Record<GraspKind,string>={held:'双指夹住',lifted:'夹持离桌 ≥25 mm',placed:'释放到目标区'};

export function isGraspLesson(p:Project){
 const walk=(nodes:any[]):boolean=>nodes.some(n=>n.op==='grasp_check'||['body','then','else'].some(k=>Array.isArray(n[k])&&walk(n[k])));
 return p.simulation_scene==='grasp-table-v1'||walk(p.program)||Object.values(p.functions||{}).some((f:any)=>walk(f.body||[]));
}

export function graspMotionPreview(project:Project):Project{
 const motion=structuredClone(project);
 delete motion.simulation_scene;
 // Keep the block ID and breakpoint for highlighting and stepping through the original program.
 const walk=(nodes:Project['program'])=>{
  for(const node of nodes){
   if(node.op==='grasp_check'){
    node.op='checkpoint';
    delete node.kind;
   }
   for(const key of ['body','then','else'])if(Array.isArray(node[key]))walk(node[key]);
  }
 };
 walk(motion.program);
 for(const fn of Object.values(motion.functions||{}))walk(fn.body||[]);
 return motion;
}

export class GraspClassPanel{
 private panel:HTMLElement|null=null;
 private replay?:GraspReplay;
 private worker?:Worker;
 private request?:AbortController;
 private generation=0;
 private frame?:GraspFrame;
 private result?:GraspResult;
 private offset=0;
 private message='';
 private working=false;
 private activeAllowed?:boolean;
 private engine:Engine='mujoco';
 private engines?:PhysicsEngines;
 private loadingEngines=false;
 get engineLabel(){return this.engine==='mujoco'?'MuJoCo'+(this.engines?' '+this.engines.mujoco.version:''):'Bullet';}
 private deadline?:number;
 get replaying(){return !!this.replay;}
 constructor(private options:Options){}
 private allowed(){const s=this.options.getState();return !!s&&s.mode==='sim'&&!s.estop&&!['running','paused'].includes(s.run.status)&&s.target_plan?.status!=='rehearsing'&&this.options.controlled();}
 mount(panel:HTMLElement){
  this.panel=panel;
  panel.innerHTML='<section class="grasp-controls"><h3>桌面方块抓放</h3><p>用当前积木验证 32 mm 方块能否被夹住、抬起并放进绿色区域。可在夹爪分类插入方块核验积木。</p><label>接触引擎<select id="grasp-engine"><option value="mujoco" selected>MuJoCo</option><option value="bullet">Bullet · 浏览器</option></select></label><label>方块位置<select id="grasp-offset"><option value="0">标准位置</option><option value="80">向基座 Y 侧移 80 mm · 空抓实验</option></select></label><div class="grasp-actions"><button id="grasp-example">载入示例积木</button><button id="grasp-verify" class="primary">验证当前积木</button></div><p id="grasp-status" role="status" aria-live="polite"></p><div id="grasp-output"></div></section>';
  const engine=this.el<HTMLSelectElement>('#grasp-engine');engine.value=this.engine;
  engine.onchange=()=>{this.engine=engine.value==='bullet'?'bullet':'mujoco';this.invalidate();};
  this.loadEngines();
  const offset=this.el<HTMLSelectElement>('#grasp-offset');offset.value=String(this.offset);
  offset.onchange=()=>{this.offset=Number(offset.value);this.invalidate();};
  this.el('#grasp-example').onclick=()=>this.options.confirmReplace(()=>void this.example());
  this.el('#grasp-verify').onclick=()=>void this.validate();
  this.refresh();if(this.result)this.paintResult();else if(this.frame)this.paintFrame(this.frame);
 }
 private el<E extends HTMLElement=HTMLElement>(id:string){return this.panel!.querySelector<E>(id)!;}
 private async loadEngines(){
  if(this.engines||this.loadingEngines)return;
  this.loadingEngines=true;
  try{this.engines=await (await this.options.api('/api/classroom/grasp/engines')).json();}
  catch(e){this.message=String(e);}
  finally{this.loadingEngines=false;this.refresh();}
 }
 private acceptResult(result:GraspResult,scene:GraspScene){
  this.result=result;
  this.replay=new GraspReplay(this.options.viewer,result,scene,this.engineLabel,f=>{this.frame=f;this.paintFrame(f);});
  this.message=result.pass?'验证通过，方块已被抬起并放稳。':!result.held?'验证未通过，未形成稳定的双指接触。':!result.lifted?'验证未通过，方块未在夹持下离桌 25 mm。':!result.placed?'验证未通过，方块未在释放后停稳于目标区。':'验证未通过，有核验积木的执行时刻未满足条件。';
  this.paintResult();
 }
 private async example(){
  try{
   this.invalidate();
   const epoch=this.generation,r=await this.options.api('/api/classroom/grasp/example');
   const p=await r.json();if(epoch!==this.generation||!this.allowed()||p.robot_id!==this.options.robot.id)return;
   this.options.load(p);this.message='示例已载入，可以直接验证，也可以先更改工作区积木。';this.refresh();
  }catch(e){this.message=String(e);this.refresh();}
 }
 private refresh(){
  if(!this.panel)return;
  const allowed=this.allowed();this.activeAllowed=allowed;
  const unsupported=this.engine==='mujoco'&&this.engines?.mujoco.available===false;
  this.el<HTMLButtonElement>('#grasp-verify').disabled=!allowed||unsupported||this.working||!this.options.viewer.loaded;
  const selector=this.el<HTMLSelectElement>('#grasp-engine');
  selector.options[0].text=this.engines?(this.engines.mujoco.available?'MuJoCo '+this.engines.mujoco.version+' · 本机':'MuJoCo · 当前服务器不可用'):'MuJoCo';
  selector.disabled=!allowed||this.working;
  this.el<HTMLButtonElement>('#grasp-example').disabled=!allowed||this.working;
  this.el<HTMLSelectElement>('#grasp-offset').disabled=!allowed||this.working;
  this.el('#grasp-status').textContent=!allowed?'请在拥有控制权的空闲仿真窗口中进行实验。':unsupported?'此服务器的 MuJoCo 库不可用。可选择 Bullet，或按手册安装匹配本机架构的 MuJoCo 教学库。':this.message;
 }
 stateChanged(){
  if(!this.panel)return;
  const allowed=this.allowed();
  if(!allowed&&(this.working||this.replay))this.invalidate();
  if(this.activeAllowed!==allowed||(!this.working&&this.el<HTMLButtonElement>('#grasp-verify').disabled&&allowed&&this.options.viewer.loaded))this.refresh();
 }
 invalidate(){
  this.generation++;clearTimeout(this.deadline);this.request?.abort();this.request=undefined;this.worker?.terminate();this.worker=undefined;
  this.replay?.dispose();this.replay=undefined;this.result=undefined;this.frame=undefined;this.working=false;this.message='';
  if(this.panel){this.el('#grasp-output').replaceChildren();this.refresh();}
 }
 leave(){this.panel=null;this.invalidate();}
 async validate(){
  if(!this.panel||!this.allowed()||this.working||this.engine==='mujoco'&&this.engines?.mujoco.available===false)return;
  this.invalidate();this.working=true;this.message='正在校验积木并计算接触…';this.refresh();
  const epoch=this.generation;const controller=new AbortController();this.request=controller;
  try{
   const project=this.options.project();delete project.workspace;
   const native=this.engine==='mujoco';
   const data=await (await this.options.api(native?'/api/classroom/grasp/mujoco':'/api/classroom/grasp/trajectory','POST',{project,offset_y_mm:this.offset},controller.signal)).json();
   if(this.generation!==epoch||!this.allowed())return;
   if(native){
    if(data.result?.engine!=='mujoco'||!(data.result.native_steps>0))throw new Error('MuJoCo 未返回已完成的动力学步。');
    this.working=false;this.acceptResult(data.result,data.scene);this.refresh();return;
   }
   const worker=new Worker('/grasp-lab/worker.js');this.worker=worker;
   const timer=window.setTimeout(()=>{if(this.generation===epoch){this.invalidate();this.message='物理计算超时，请缩短程序后重试。';this.refresh();}},30000);
   this.deadline=timer;
   const done=()=>{clearTimeout(timer);if(this.deadline===timer)this.deadline=undefined;worker.terminate();if(this.worker===worker)this.worker=undefined;};
   worker.onmessage=ev=>{
    done();if(this.generation!==epoch||!this.allowed())return;
    this.working=false;
    try{
     if(!ev.data.ok)throw Error(ev.data.error);
     this.acceptResult(ev.data.result as GraspResult,data.scene as GraspScene);
    }catch(e){this.message=String(e);}
    this.refresh();
   };
   worker.onerror=e=>{done();if(this.generation===epoch){this.working=false;this.message='接触求解器加载失败：'+e.message;this.refresh();}};
   worker.postMessage(data);
  }catch(e){if(this.generation===epoch){this.working=false;this.message=String(e);this.refresh();}}
 }
 private paintResult(){
  if(!this.panel||!this.result||!this.replay)return;
  const output=this.el('#grasp-output'),result=this.result;
  output.innerHTML='<div class="grasp-timeline"><button id="grasp-play" aria-label="回放控制">暂停</button><input id="grasp-scrub" type="range" min="0" step=".01" aria-label="抓放实验回放时间"><output id="grasp-time"></output></div><button id="grasp-finish" class="grasp-finish">结束回放</button><div class="grasp-readings"><div>实际夹爪开度<strong id="grasp-width"></strong></div><div>物块底面离桌<strong id="grasp-height"></strong></div><div>左 / 右接触力<strong id="grasp-contact"></strong></div></div><ul class="grasp-checks"></ul>';
  this.el('#grasp-finish').onclick=()=>this.invalidate();
  const list=output.querySelector('ul')!;
  const checks=result.checks.length?result.checks:(['held','lifted','placed'] as const).map(kind=>({kind,pass:result[kind],t:-1}));
  for(const c of checks){
   const item=document.createElement('li');item.dataset.passed=String(c.pass);
   item.textContent=(c.t<0?'':c.t.toFixed(2)+' s · ')+labels[c.kind]+'　'+(c.pass?'通过':'未通过');list.append(item);
  }
  const scrub=this.el<HTMLInputElement>('#grasp-scrub');scrub.max=String(this.replay.duration);
  scrub.oninput=()=>{if(this.replay){this.replay.playing=false;this.replay.seek(Number(scrub.value));if(this.frame)this.paintFrame(this.frame);}};
  this.el('#grasp-play').onclick=()=>{this.replay?.toggle();if(this.frame)this.paintFrame(this.frame);};
  if(this.frame)this.paintFrame(this.frame);
 }
 private paintFrame(f:GraspFrame){
  if(!this.panel?.querySelector('#grasp-width'))return;
  this.el('#grasp-width').textContent=f.width.toFixed(1)+' mm';this.el('#grasp-height').textContent=f.clearance_mm.toFixed(1)+' mm';
  this.el('#grasp-contact').textContent=f.left_n.toFixed(2)+' / '+f.right_n.toFixed(2)+' N';
  this.el('#grasp-time').textContent=f.t.toFixed(1)+' s';this.el<HTMLInputElement>('#grasp-scrub').value=String(f.t);
  this.el('#grasp-play').textContent=this.replay?.playing?'暂停':'播放';
 }
}
