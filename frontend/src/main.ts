import {courseLabs,library} from './course-examples';
import {courses} from './courses';
import {confirmControllerContact} from './control-heartbeat';
import {VisionWorkcellPanel} from './vision-workcell';
import {FeedbackPanel} from './feedback-panel';
import {nativeRoleEntry,openLinkagePanel} from './linkage-panel';
import {createIcons,icons} from 'lucide';
import {fresh,gripperReading,hasGripper,projectUnit,renderProtocol,stationUnit} from './station-status';
import {Editor,configureBlocksRobot} from './blocks';
import {Viewer} from './viewer';
import {Quaternion,Euler,MathUtils} from 'three';
import {TargetStream} from './target_stream';
import {TeachingPanel} from './teaching_panel';
import {PythonPanel} from './python-panel';
import {JointTrajectoriesPanel,type JointTrajectoryFile} from './joint-trajectories';
import {AIProgramming} from './ai_panel';
import type {Project,State,Pose,TeachingTarget,TeachingPlan,RobotProfile} from './types';
import {PoseLibraryPreview,hasPoseThumbnail,type PoseView,configurePoseLibraryRobot} from './pose-library-preview';
import './style.css';

import {LocalWorkcell} from './local-workcell';
async function bootstrap(){
const manifest=import.meta.env.MODE==='static'?await fetch('./web-assets/manifest.json').then(r=>r.json()):null;
let local:LocalWorkcell|undefined;
const runtimeConfig=manifest?.config??await fetch('/api/config').then(async response=>{if(!response.ok)throw new Error('无法读取机械臂配置');return response.json();});
const robot:RobotProfile=runtimeConfig.robot;
const labs=courseLabs(robot.id);
const gripperWidthLimits=(cfg:{gripper_width_limits?:[number,number];settings:{gripper_max:number}}):[number,number]=>{
 const [min,max]=robot.id==='piper'?[3,65]:[0,robot.gripper_max];
 return cfg.gripper_width_limits??[min,Math.min(cfg.settings.gripper_max,max)];
};
const gripperEffortLimits=(settings:{gripper_effort:number;gripper_effort_default?:number|null}):[number,number]=>{
 const max=Math.min(settings.gripper_effort,robot.gripper_effort_max??1);
 return [Math.min(settings.gripper_effort_default??.3,max),max];
};
const jointNumbers=()=>Array.from({length:robot.dof},(_,i)=>i+1);
let activeProjectUnit=stationUnit(robot.id,runtimeConfig.gripper_command_unit);
configureBlocksRobot(robot.dof,robot.home_q,gripperWidthLimits(runtimeConfig),robot.id,activeProjectUnit,gripperEffortLimits(runtimeConfig.settings));
configurePoseLibraryRobot(robot.id,robot.dof);
const $=<T extends HTMLElement=HTMLElement>(s:string)=>document.querySelector<T>(s)!;
const paintText=(selector:string,value:string)=>{const node=$(selector);if(node.textContent!==value)node.textContent=value;};
const esc=(x:any)=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const icon=(name:string)=>`<i data-lucide="${name}" aria-hidden="true"></i>`;
const refreshIcons=()=>createIcons({icons,attrs:{'stroke-width':1.6,width:17,height:17}});
let project:Project={schema:1,robot_id:robot.id,name:'Hello '+robot.name,program:[],poses:{}};
let config:any=runtimeConfig, state:State|undefined, client='',session='',owner='',socket:WebSocket,tab='state',dirty=false,preview:any=null,playback=false,realPending=false;
let logs:{t:number;msg:string;level:string}[]=[],loadLock=false,lastStatus='',history:number[][]=[],lastHistory=0,latency=0;
let autoDirectTarget=true,lastStatePaint=0,statePaintTimer:number|undefined,lastTeachingPaint=0,teachingPaintTimer:number|undefined,lastRunPaintKey='';
let angleUnit=localStorage.getItem('piper-angle-unit')||'deg';
const angleLabel=()=>angleUnit=='rad'?'rad':'°';
const angleDisplay=(v:number)=>angleUnit=='rad'?v*Math.PI/180:v;
const angleDegrees=(v:number)=>angleUnit=='rad'?v*180/Math.PI:v;
const angleString=(v:number)=>angleDisplay(v).toFixed(angleUnit=='rad'?3:1);
let reconnectDelay=500,heartbeatTimer:number,tabTimer:number,connectionTimer:number,ready=false;
let teachingTarget:TeachingTarget|null=null,teachingPlan:TeachingPlan|null=null,beginRequested=false,autoRehearse=false;
let pendingGizmo:'combined'|'translate'|'rotate'='combined',lastTeachingUI='',closedTargetId:string|null=null,beginPreviousId:string|null=null;
let stopPending=false,stopDeliveryUnknown=false;let selectedPose:string|null=null;const storageKey=robot.id==='piper'?'piper-blocks-project-v1':'piper-blocks-project-v1-'+robot.id;
const MAX_PROJECT_FILE_BYTES=16*1024*1024;
let localImagesOmitted=false,quotaNoticeShown=false;
function projectWithoutPoseImages(source:Project):Project{
 return {...source,poses:Object.fromEntries(Object.entries(source.poses||{}).map(([name,pose])=>{
  const {thumbnail,thumbnailPoseKey,...data}=pose as Pose&{thumbnailPoseKey?:string};return [name,data];
 }))};
}
function compactProjectJSON(source:Project):string{
 const json=JSON.stringify(source);
 if(new TextEncoder().encode(json).byteLength>MAX_PROJECT_FILE_BYTES)throw new Error('含预览图的工程文件超过 16 MiB，请减少姿态图片或拆分工程。');
 return json;
}

$('#app').innerHTML=`
 <header class="topbar"><a class="brand" href="/" aria-label="Piper Blocks 首页"><img src="/agilex-logo-cn.png" alt="松灵机器人 AGILE·X" width="420" height="129"><span class="brand-name">${esc(robot.name)} <b>Blocks</b></span></a><span class="header-divider"></span><label class="robot-picker"><span>机械臂</span><span class="robot-select-wrap"><select id="robot-select" aria-label="选择机械臂">${config.robots.map((model:RobotProfile)=>`<option value="${esc(model.id)}" ${model.id===robot.id?'selected':''}>${esc(model.name)} · ${model.dof} 轴</option>`).join('')}</select></span></label><button id="project-title" class="project-title" title="重命名工程">Hello Piper ${icon('chevron-down')}</button><span id="save-indicator" class="saved">已保存到本机</span><div class="top-spacer"></div><button id="courses" class="quiet" title="配套课程" aria-label="配套课程">${icon('graduation-cap')} 课程</button><button id="examples" class="quiet">${icon('library-big')} 示例库</button><button id="files" class="icon-button" title="工程文件">${icon('folder-open')}</button><button id="theme" class="icon-button" title="切换主题">${icon('sun-moon')}</button><button id="settings" class="icon-button" title="设置">${icon('settings-2')}</button><button id="estop" class="estop" title="软件急停 · 空格 / Esc">${icon('octagon-pause')} <span>急停</span><kbd>Esc</kbd></button></header>
 <section class="controlbar"><div class="mode-switch" role="group" aria-label="运行模式"><button data-mode="sim" class="active">${icon('box')} 仿真</button><button data-mode="real" title="完成实机验收后可用">${icon('bot')} 真机</button></div><span class="control-divider"></span><button id="run" class="primary">${icon('play')} <span>仿真运行</span><kbd>F5</kbd></button><button id="pause" class="quiet" title="暂停 / 继续 · F6">${icon('pause')} <span>暂停</span></button><button id="step" class="quiet" title="执行下一块积木 · F10">${icon('step-forward')} 单步</button><button id="stop" class="quiet" title="停止 · Shift+F5">${icon('square')} 停止</button><label class="speed-control"><span id="speed-label">速度</span> <input id="speed" type="range" min="10" max="50" step="1" value="30"><output id="speed-value">30%</output></label><label class="loop-control" title="有限次循环；受总时长限制"><input id="loop" type="checkbox">${icon('repeat')} <input id="cycles" type="number" value="3" min="1" max="1000" aria-label="循环次数">次</label><div class="top-spacer"></div><button id="connection" class="connection"><span class="status-dot"></span><span id="connection-text">正在连接服务</span>${icon('chevron-down')}</button></section>
 <div id="banner" class="banner hidden" role="alert"></div><div id="readonly" class="readonly hidden">${icon('eye')} 另一窗口拥有控制权，本窗口只读。<button id="takeover">接管并停止旧程序</button></div>
 <main class="workbench">
  <section class="pane editor-pane" aria-label="积木编辑器"><div class="pane-header"><h2>${icon('blocks')} 编排程序</h2><span class="ai-menu-wrap"><select id="ai-menu" aria-label="编程方式"><option value="blockly" selected>Blockly</option><option value="ai">AI 编程</option></select></span><select id="level" aria-label="积木难度"><option value="beginner">入门</option><option value="standard">标准</option><option value="advanced">高级</option></select><div class="top-spacer"></div><button id="search" class="icon-button" title="搜索积木 · Ctrl+K">${icon('search')}</button><button id="json-editor" class="icon-button" title="键盘编辑工程 JSON">${icon('file-code-2')}</button><button id="arrange" class="icon-button" title="整理积木">${icon('list-tree')}</button><button id="editor-max" class="icon-button" title="最大化积木区">${icon('maximize-2')}</button></div><div id="blockly"></div><section id="ai-workspace" class="hidden" aria-label="AI 编程面板"><nav class="ai-workspace-nav" aria-label="AI 编程功能"><button type="button" id="ai-compose">编写需求</button><button type="button" id="ai-open-settings">API 设置</button><button type="button" id="ai-open-restore">恢复上次程序</button></nav><div id="ai-screen"></div></section><div class="editor-footer"><span id="block-count">0 个积木</span><span id="project-unit-context" class="hidden" title="此工程保留原力度单位，若要使用当前工位单位，可在工程文件中新建并重新填写夹爪动作。"></span><span>点参数填写 · 拖入值积木替换</span><button id="undo" title="撤销 · Ctrl+Z">${icon('undo-2')}</button><button id="redo" title="重做 · Ctrl+Y">${icon('redo-2')}</button></div><div class="resize-handle" data-resize="editor"></div></section>
  <section class="pane viewer-pane" aria-label="机械臂三维视图"><div class="pane-header"><h2>${icon('scan')} 运动预演</h2><span id="mode-pill" class="mode-pill">仿真 · 不连接硬件</span><div class="top-spacer"></div><button id="view-options" class="icon-button" title="辅助显示">${icon('sliders-horizontal')}</button><button id="viewer-max" class="icon-button" title="最大化三维视图">${icon('maximize-2')}</button></div><div class="stage-wrap"><div id="stage"></div><div class="model-label"><span>${esc(robot.name)}</span><small>${robot.dof} 轴${robot.id==='midi'?'机械臂 · Modelv3':'协作机械臂 · 平行夹爪'}</small></div><div class="view-cube" aria-label="相机视角"><button data-view="front">前</button><button data-view="top">顶</button><button data-view="side">侧</button><button data-view="iso" class="isometric">等轴</button></div><div class="view-legend"><span class="legend-ghost"></span>幽灵 · 预演<span class="legend-real"></span>实体 · 真实反馈</div><div class="axis-legend" aria-label="坐标轴 X 红色 Y 绿色 Z 蓝色"><span>坐标轴</span><span class="axis-x">X 红</span><span class="axis-y">Y 绿</span><span class="axis-z">Z 蓝</span></div><div id="model-loading" class="model-loading">${icon('loader-circle')} 加载本地模型</div><div class="viewer-actions"><button id="view-model-zero" type="button" title="仿真执行关节归零；真机先规划并预演">归零</button><div class="gizmo-switch" role="group" aria-label="末端拖动"><button id="gizmo-all" aria-pressed="false" title="拖动箭头平移 TCP，拖动圆环调整朝向">${icon('move-3d')} 六轴手柄</button><button id="gizmo-translate" aria-pressed="false" title="锁定拖动起点的 TCP 朝向，只沿 XYZ 平移">${icon('move')} 三轴平移</button></div><button id="sync-real">${icon('refresh-cw')} 同步真机</button><button id="record-ghost">${icon('bookmark-plus')} 记录姿态</button></div><div class="stage-footer"><span id="tcp-coordinate">TCP —</span><span id="fps">— fps</span><span id="stage-quat" title="四元数 [x, y, z, w]"></span></div></div><div class="viewer-note">${icon('info')} 拖动旋转视角 · 右键平移 · 抓住末端自由拖动 · 点选连杆拖关节环</div><div class="resize-handle" data-resize="viewer"></div></section>
  <aside class="pane inspector"><nav class="tabs" aria-label="信息面板"><button data-tab="state" class="active">状态</button><button data-tab="poses">姿态</button><button data-tab="logs">日志</button>${robot.id!=='midi'?'<button data-tab="vision">mujoco</button>':''}<button data-tab="python" id="python-tab">Python</button></nav><div id="panel" class="panel-content"></div><div class="inspector-footer"><span id="source-label">模拟反馈</span><span id="delay">本地服务</span></div></aside>
 </main>
 <footer class="timeline"><button id="replay" class="icon-button" title="回放仿真轨迹">${icon('rotate-ccw')}</button><div class="timeline-label"><strong id="run-status">准备就绪</strong><small id="time-label">0.0 / 0.0 s</small></div><div class="timeline-track"><div id="timeline-segments"></div><input id="scrub" type="range" min="0" max="1000" value="0" aria-label="回放时间轴"><div id="playhead"></div></div><span id="timeline-tip">先在屏幕上看见，再让真机动</span><span id="cycle-label"></span></footer>
 <div id="toast" role="status" class="toast hidden"></div><dialog id="dialog"><header class="classroom-dialog-head"><h2 id="dialog-title"></h2><button type="button" id="dialog-estop">软件急停</button><form method="dialog" class="dialog-head"><button class="icon-button" aria-label="关闭">${icon('x')}</button></form></header><div id="dialog-body"></div></dialog><input id="import-file" type="file" accept=".json,.piper.json" hidden>
`;
refreshIcons();
const currentStationUnit=()=>stationUnit(robot.id,state?.gripper_command_unit??config.gripper_command_unit);
const currentProtocol=()=>state?state.protocol_info??null:config.protocol_info??null;
const feedbackPanel=new FeedbackPanel({state:()=>state,robot:()=>robot,settings:()=>config.settings,widthLimits:()=>gripperWidthLimits(config),commandUnit:currentStationUnit,protocol:currentProtocol,controlled:()=>controlled()&&socket?.readyState===WebSocket.OPEN,hardwareConfigured:()=>!!config.hardware_requested,send,notify:toast});
const editor=new Editor($('#blockly'),()=>Object.keys(project.poses));
let viewer:Viewer;
try{viewer=new Viewer($('#stage'),robot);viewer.onError=msg=>{$('#model-loading').textContent=msg;toast(msg,'error');};viewer.onReady=()=>{$('#model-loading').classList.add('hidden');performance.mark('piper-model-ready');viewer.poses(project.poses);void poseLibrary.ensureAll();maybeStartDirectTarget();};}catch(e){$('#model-loading').textContent='WebGL 不可用，请在浏览器启用硬件加速。';throw e;}
async function launchParcel(native:boolean){
 const {openParcel}=await import('./parcel-lab');
 await openParcel(robot.id,native,api,()=>manifest?!state?.estop&&!['running','paused'].includes(state?.run.status):!!serviceReady()&&!local);
}
const visionWorkcell=new VisionWorkcellPanel({state:()=>state,controlled,api,openFactory:()=>launchParcel(true)});
let thumbnailSaveTimer:number|undefined;

const thumbnailErrors=new Set<string>();
const poseLibrary=new PoseLibraryPreview({
 getPoses:()=>project.poses,ready:()=>viewer.loaded,
 show:pose=>viewer.setPoseReference(pose),render:pose=>viewer.renderPoseThumbnail(pose),
 saved:(name,pose)=>{updatePoseThumbnail(name,pose);clearTimeout(thumbnailSaveTimer);thumbnailSaveTimer=window.setTimeout(()=>saveLocal(),200);},
 error:(name,error)=>{if(!thumbnailErrors.has(name)){thumbnailErrors.add(name);addLog({t:Date.now()/1000,level:'warning',msg:`姿态“${name}”缩略图生成失败：${String(error)}`});}},
});
const poseReferenceBar=document.createElement('div');poseReferenceBar.id='pose-reference-bar';poseReferenceBar.className='pose-reference-bar hidden';
poseReferenceBar.innerHTML='<div><strong id="pose-reference-label"></strong><small>仅模型参考 · 不移动机械臂</small></div><button id="exit-pose-reference" type="button">回到编辑</button>';
$('.stage-wrap').before(poseReferenceBar);$('#exit-pose-reference').onclick=()=>exitPoseReference();
function isPoseReferenceActive(){return poseLibrary.reference!==null;}
function getPoseReference(){return poseLibrary.snapshot();}
function showPoseReference(pose:PoseView,label:string,key?:string){
 try{poseLibrary.show(pose,label,key);selectedPose=key??null;updatePoseReferenceUI();updateTeachingUI(true);}
 catch(error){toast(String(error),'error');}
}
function exitPoseReference(){
 if(!isPoseReferenceActive())return;
 poseLibrary.exit();if(!playback&&state)viewer.setState(state);updatePoseReferenceUI();updateTeachingUI(true);
}
function updatePoseReferenceUI(){
 const reference=poseLibrary.reference;poseReferenceBar.classList.toggle('hidden',!reference);
 $('#pose-reference-label').textContent=reference?(reference.key?`姿态浏览 · ${reference.label}`:reference.label):'';
 $('#exit-pose-reference').textContent=playback?'回到轨迹回放':'回到编辑';
 document.body.classList.toggle('pose-reference-active',!!reference);
 document.querySelectorAll<HTMLElement>('[data-pose]').forEach(card=>{
  const active=!!reference?.key&&card.dataset.pose===reference.key;
  card.classList.toggle('selected',active);card.dataset.previewing=String(active);
  card.querySelector('.pose-preview-trigger')?.setAttribute('aria-pressed',String(active));
 });
}
function updatePoseThumbnail(name:string,pose:Pose){
 if(tab!=='poses')return;
 for(const card of document.querySelectorAll<HTMLElement>('[data-pose]'))if(card.dataset.pose===name){
  const image=card.querySelector<HTMLImageElement>('.pose-thumbnail');if(image){image.src=pose.thumbnail||'';image.classList.remove('hidden');}
  card.querySelector('.pose-thumbnail-pending')?.classList.add('hidden');
 }
}
// 解锁机制已按现场要求取消：真机默认可用，界面不再提供锁定/解锁按钮。
function codeField(){
 return '<label class="form-field classroom-code">真机解锁码<input id="motion-pin" type="text" maxlength="32" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="见 README 开头，区分大小写"></label>';
}
function clearCodeField(){
 const input=document.querySelector<HTMLInputElement>('#motion-pin');
 if(input)input.value='';
}
function readCode(){
 const input=document.querySelector<HTMLInputElement>('#motion-pin');
 if(!input)return undefined;
 if(!input.value.trim()){
  toast('请输入 README 中的固定解锁码。','error');
  input.focus();return null;
 }
 const code=input.value.trim();input.value='';return code;
}
function motionDialog(title:string,buttonText:string,action:any){
 openDialog(title,codeField()+'<div class="dialog-actions"><button id="cancel-unlock" type="button">返回</button><button id="submit-unlock" type="button" class="primary"></button></div>');
 paintText('#submit-unlock',buttonText);
 $('#cancel-unlock').onclick=closeDialog;
 $('#submit-unlock').onclick=()=>{
  const code=readCode();if(!code)return;
  closeDialog();send({...action,unlock_code:code});
 };
 $<HTMLInputElement>('#motion-pin').focus();
}
function sendProtected(action:any,_label?:string){
 send(action);
}
const teachingPanel=new TeachingPanel();
teachingPanel.configureJoints(robot.dof);
const jointTrajectories=new JointTrajectoriesPanel({
 state:()=>state,owner:()=>!!client&&controlled()&&socket?.readyState===WebSocket.OPEN,
 api,notify:toast,nameFile:nameJointTrajectory,confirmReplay:confirmJointReplay,confirmDelete:confirmJointDelete,
 setTracks:files=>editor.setTracks(files),
 insert:id=>{
  if(!controlled())return;
  try{editor.insertTrajectory(id);toast('轨迹已加入程序。');}
  catch(error){toast(String(error),'error');}
 }
});
const pythonPanel=new PythonPanel({
 browserSimulation:()=>!!local,
 simulate:source=>send({type:'run',project:source}),
 robot:robot.id,api,notify:toast,download,owner:()=>!!client&&controlled()&&socket?.readyState===WebSocket.OPEN,
 project:()=>{
  const current=projectWithoutPoseImages(currentProject());
  delete current.workspace;
  delete current.target;
  return current;
 },
 state:()=>state,confirm:confirmReal,
 locate:id=>{editor.highlight(id);editor.workspace.centerOnBlock(id);},
 beforeRun:()=>{
  exitPoseReference();playback=false;clearTeachingLocal();
  viewer.clearTrail();viewer.clearFailure();
 }
});
editor.onSelect=id=>pythonPanel.select(id);
const targetStream=new TargetStream(send);
targetStream.onSequence=seq=>viewer.noteInputSequence(seq);
targetStream.canTransmit=()=>canEditTarget()&&socket.bufferedAmount<65536;
let teachingInputFrame:number|undefined;
targetStream.onChange=()=>{
 if(!viewer.dragging){updateTeachingUI();return;}
 if(teachingInputFrame!==undefined)return;
 teachingInputFrame=requestAnimationFrame(()=>{
  teachingInputFrame=undefined;
  updateTeachingUI();
 });
};
targetStream.onTimeout=()=>{if(teachingTarget){$('#target-status').textContent='求解尚未返回，可继续调整目标或重置。';}};
viewer.onIK=(xyz,quat)=>{if(state?.mode==='real'){if(!realDirectAllowed())return;send({type:'ik',xyz,quat:quat||viewer.target.quaternion.toArray()});return;}if(!canEditTarget())return;if(!teachingTarget)return;playback=false;viewer.setTeachingPreview(null);targetStream.pose(xyz,quat||viewer.target.quaternion.toArray());};
viewer.onRealDragStep=request=>{
 if(!realDirectAllowed())return false;
 send({type:'tcp_drag',...request});
 return true;
};
viewer.onRealDragEnd=id=>{
 if(socket?.readyState===WebSocket.OPEN&&controlled())send({type:'tcp_drag_end',drag_id:id});
};
viewer.onRealDragInterrupted=message=>toast(message,'error');
viewer.onJointTarget=q=>{if(state?.mode==='real'){if(!realDirectAllowed())return;send({type:'set_ghost',q});return;}if(!canEditTarget())return;if(!teachingTarget)return;playback=false;viewer.setTeachingPreview(null);targetStream.joints(q);};
viewer.onPositionSample=q=>{
 if((state?.vision||state?.joint_trajectory?.source==='simulated_joints')&&
    teachingTarget?.source==='sim'&&targetStream.dragging&&canEditTarget())targetStream.joints(q);
};
viewer.onPositionCommit=(q,errorMm,errorDeg)=>{
 if(state?.mode!=='sim'||teachingTarget?.source!=='sim'||!canEditTarget())return;
 targetStream.commitDragJoints(q);
 if(errorMm>2||(errorDeg??0)>.5)toast(`已提交当前逼近姿态，位置偏差 ${errorMm.toFixed(1)} mm${errorDeg===undefined?'':`，朝向偏差 ${errorDeg.toFixed(2)}°`}，等待校验。`);
};
let lastPositionStatus=0;
viewer.onPositionProgress=(errorMm,errorDeg)=>{
 if(performance.now()-lastPositionStatus<80)return;
 lastPositionStatus=performance.now();
 $('#target-latency').textContent=`位置偏差 ${errorMm.toFixed(1)} mm${errorDeg===undefined?'':` · ${errorDeg.toFixed(2)}°`}`;
};
viewer.onElbow=(angle:number)=>{if(!teachingTarget||!canEditTarget())return;playback=false;viewer.setTeachingPreview(null);targetStream.elbow(angle);};
viewer.onJointSelected=joint=>{teachingPanel.setJoint(joint);updateTeachingUI(true);};
viewer.onTargetGesture=active=>{playback=false;targetStream.setDragging(active);if(active)viewer.setTeachingPreview(null);updateTeachingUI(true);};
viewer.onGizmoMode=mode=>{
 $('#gizmo-all').setAttribute('aria-pressed',String(mode==='combined'));
 $('#gizmo-translate').setAttribute('aria-pressed',String(mode==='translate'));
};
function showTeachingGizmo(mode:'combined'|'translate'|'rotate'){
 viewer.lockTranslationOrientation=mode==='translate';
 viewer.showGizmo(mode);
}
teachingPanel.onToggle=()=>{autoDirectTarget=false;if(teachingTarget){send({type:'target_clear'});clearTeachingLocal();}else beginTeaching();};
teachingPanel.onReset=()=>beginTeaching();
teachingPanel.onRecover=()=>restoreLastValidGoal();
teachingPanel.onPlan=()=>{exitPoseReference();if(!validTarget())return;autoRehearse=true;send({type:'target_plan',target_id:teachingTarget!.id,seq:teachingTarget!.seq,kind:teachingPanel.kind,speed:100});$('#target-plan-info').textContent='正在校验并规划完整轨迹…';};
teachingPanel.onRehearse=()=>{exitPoseReference();if(teachingPlan){playback=false;send({type:'plan_rehearse',plan_id:teachingPlan.id});}};
teachingPanel.onExecute=executeTeachingPlan;
teachingPanel.onAdd=addTargetToProgram;
teachingPanel.onPose=pose=>{if(!teachingTarget||!canEditTarget())return;const q=new Quaternion().setFromEuler(new Euler(...pose.slice(3).map(v=>MathUtils.degToRad(angleDegrees(v))) as [number,number,number],'ZYX'));viewer.target.position.fromArray(pose.slice(0,3).map(v=>v/1000));viewer.target.quaternion.copy(q);targetStream.pose(pose.slice(0,3),q.toArray());};
teachingPanel.onSelectJoint=joint=>{viewer.selectJoint(joint);updateTeachingUI(true);};
teachingPanel.onJoint=(joint,value)=>{if(state?.mode==='real'){if(!realDirectAllowed())return;const q=[...(state.real?.q||state.q)];q[joint-1]=angleDegrees(value);send({type:'set_ghost',q});return;}if(!teachingTarget||!canEditTarget())return;const q=[...(targetStream.intent?.type==='target_joints'?targetStream.intent.q:teachingTarget.q)];q[joint-1]=angleDegrees(value);targetStream.joints(q);};
refreshIcons();
function maybeStartDirectTarget(){if(autoDirectTarget&&ready&&viewer.loaded&&state&&canEditTarget()){autoDirectTarget=false;if(!teachingTarget||teachingTarget.status==='invalid')beginTeaching();}}
function canEditTarget(){return controlled()&&socket?.readyState===WebSocket.OPEN&&!viewer.hasPoseReference&&!state?.estop&&!state?.vision?.collision&&!['running','paused'].includes(state?.run.status||'');}
function validTarget(){return !!teachingTarget&&canEditTarget()&&!viewer.dragging&&!targetStream.waiting&&teachingTarget.status==='valid'&&teachingTarget.solved_seq===teachingTarget.seq&&teachingTarget.solution_seq===teachingTarget.seq&&teachingTarget.seq>=targetStream.seq&&teachingPlan?.status!=='rehearsing';}
function beginTeaching(source:'auto'|'sim'|'real'='auto',mode:'combined'|'translate'|'rotate'='combined'){
 if(!canEditTarget()){toast('先取得控制权并停止当前执行，再编辑虚拟目标。');return;}
 playback=false;autoRehearse=false;beginPreviousId=teachingTarget?.id||null;beginRequested=true;pendingGizmo=mode;targetStream.clear();viewer.setTeachingPreview(null);send({type:'target_begin',source,sync_sim:source==='real'&&state?.mode==='sim'});
}
function clearTeachingLocal(){closedTargetId=teachingTarget?.id||closedTargetId;teachingTarget=null;teachingPlan=null;beginRequested=false;autoRehearse=false;targetStream.clear();viewer.clearTeaching();updateTeachingUI(true);}
function restoreLastValidGoal(){
 const t=teachingTarget;
 if(!t||beginRequested||targetStream.id!==t.id||viewer.dragging||!canEditTarget())return;
 targetStream.releasedGesture=null;
 autoRehearse=false;
 viewer.setTeachingPreview(null);
 viewer.anchorGoalHandle(t.q);
 // This message edits only the virtual goal. Re-validate the last successful
 // joint solution; any future execution requires a fresh plan and rehearsal.
 targetStream.restore(t.q);
 updateTeachingUI(true);
}
function receiveTarget(t:TeachingTarget|null,authoritative=false){
 if(!t){if(authoritative&&!beginRequested)clearTeachingLocal();return;}
 if((beginRequested&&t.id===beginPreviousId)||t.id===closedTargetId)return;
 const isNew=teachingTarget?.id!==t.id;
 if(!isNew&&teachingTarget){
  const previous=teachingTarget,step=t.continuation_step??0,previousStep=previous.continuation_step??0;
  if(t.seq<previous.seq||step<previousStep||t.solved_seq<previous.solved_seq||t.solution_seq<previous.solution_seq)return;
  if(t.seq===previous.seq&&t.status==='solving'&&previous.status!=='solving')return;
  if(!beginRequested&&targetStream.id===t.id&&step===previousStep&&t.seq===previous.seq&&t.solved_seq===previous.solved_seq&&t.solution_seq===previous.solution_seq&&t.status===previous.status&&t.reason===previous.reason)return;
 }
 if(isNew){teachingPlan=null;viewer.clearTeaching();}if(isNew||targetStream.id!==t.id)targetStream.begin(t.id,t.seq,t);
 teachingTarget=t;targetStream.receive(t);viewer.setTeachingTarget(t);viewer.setInteractionPermission(canEditTarget()||realDirectAllowed());
 if(isNew||beginRequested){beginRequested=false;showTeachingGizmo(pendingGizmo);viewer.poses(project.poses);}
 if(teachingPlan&&(teachingPlan.target_id!==t.id||teachingPlan.seq!==t.seq)){teachingPlan={...teachingPlan,status:'invalid'};viewer.setTeachingPreview(null);}
 const release=targetStream.releasedGesture;
 if(release && release.id===t.id && release.seq===t.seq && t.solved_seq===t.seq &&
    targetStream.seq===t.seq && !viewer.dragging && !targetStream.dragging && t.status!=='solving'){
   targetStream.releasedGesture=null;
   if(t.status==='invalid' && t.solution_seq<t.seq && !beginRequested && canEditTarget()){
     restoreLastValidGoal();
     toast('松手位置无有效解，手柄已退回最近可达姿态，可继续拖动。');
   }
 }
 updateTeachingUI(isNew);
}
function receiveTeachingPlan(p:TeachingPlan|null,fromState=false){
 if(!p)return;
 if(!teachingTarget||p.target_id!==teachingTarget.id||p.seq!==teachingTarget.seq)return;
 if(fromState&&teachingPlan?.id===p.id&&p.status!=='invalid')return;
 teachingPlan=teachingPlan?.id===p.id?{...teachingPlan,...p,trace:p.trace||teachingPlan.trace}:p;
 if(p.status==='invalid'){viewer.setTeachingPreview(null);autoRehearse=false;}
 if(p.trace){preview={duration:p.duration,trace:p.trace,steps:[{block:'target-motion',op:'目标轨迹',start:0,duration:p.duration}]};drawTimeline();}
 if(autoRehearse&&p.status==='ready'){autoRehearse=false;send({type:'plan_rehearse',plan_id:p.id});}
 updateTeachingUI(true);
}
function updateTeachingUI(force=false){
 const now=performance.now();
 const permitted=controlled()&&socket?.readyState===WebSocket.OPEN;
 viewer.setInteractionPermission(canEditTarget()||realDirectAllowed());
 const sync=$<HTMLButtonElement>('#sync-real'),actual=state?.real;
 const out=state?.comparison?.source==='hardware'&&state.comparison.fresh?(state.comparison.outside_software_limits??state.comparison.outside_urdf??[]):[];
 const width=gripperReading(actual,currentProtocol()?.protocol==='V3').width;
 sync.disabled=!canEditTarget()||!actual?.connected||!fresh(actual?.feedback_age_ms)||!!actual?.error||width===null||out.length>0;
 sync.title=out.length?'实际 '+out.map(n=>'J'+n).join('、')+' 角度超出软件关节范围，无法同步':width===null?'等待毫米开度与关节反馈':'用当前实机反馈设置仿真起点';
 const zeroButton=$<HTMLButtonElement>('#view-model-zero');
 zeroButton.disabled=!permitted||!state||state.mode==='observe'||state.estop||viewer.dragging||['running','paused'].includes(state.run.status)||teachingPlan?.status==='rehearsing';
 const key=[!!state?.vision,teachingTarget?.id,teachingTarget?.seq,teachingTarget?.solved_seq,teachingTarget?.continuation_step,teachingTarget?.status,teachingPlan?.id,teachingPlan?.status,targetStream.seq,targetStream.waiting,permitted,state?.mode,state?.estop,state?.run.status,state?.real?.connected,angleUnit,viewer.selectedJoint,viewer.dragging,viewer.hasPoseReference].join('|');
 if(!force&&key===lastTeachingUI)return;
 if(!force&&now-lastTeachingPaint<50){if(teachingPaintTimer===undefined)teachingPaintTimer=window.setTimeout(()=>{teachingPaintTimer=undefined;updateTeachingUI();},50-(now-lastTeachingPaint));return;}
 clearTimeout(teachingPaintTimer);teachingPaintTimer=undefined;lastTeachingPaint=now;lastTeachingUI=key;
 let pose:number[]|null=null;
 if(teachingTarget){const e=new Euler().setFromQuaternion(viewer.target.quaternion,'ZYX');pose=[...viewer.target.position.toArray().map(v=>v*1000),...[e.x,e.y,e.z].map(v=>angleDisplay(MathUtils.radToDeg(v)))];}
 teachingPanel.update(teachingTarget,teachingPlan,state,permitted&&!viewer.hasPoseReference,targetStream.waiting||!!teachingTarget&&targetStream.seq>teachingTarget.solved_seq,pose,angleUnit,config?.limits||[],viewer.dragging);
 const record=$<HTMLButtonElement>('#record-ghost');
 record.disabled=(state?.vision?(!permitted||!!state.err):teachingTarget?!validTarget():!permitted);
 document.querySelector('.viewer-pane')?.classList.toggle('teaching-active',!!teachingTarget);
 const hardwareView=state?.mode!=='sim'&&!!state?.real?.connected&&!viewer.hasPoseReference;
 const localVisionDrag=!!state?.vision&&viewer.positionDragActive;
 const legend=$('.view-legend'),legendKey=[teachingTarget?.source||'program',hardwareView,!!state?.vision,localVisionDrag].join('|');
 if(legend.dataset.legendKey!==legendKey){
  legend.dataset.legendKey=legendKey;
  legend.innerHTML=state?.vision?(localVisionDrag
   ?'<span class="legend-real"></span>实体 · 拖拽目标 <span class="legend-ghost"></span>虚影 · MuJoCo 反馈'
   :'<span class="legend-ghost"></span>虚影 · 目标 <span class="legend-real"></span>实体 · MuJoCo 反馈'):hardwareView?'<span class="legend-real"></span>实体 · 真机反馈':
   '<span class="legend-real"></span>仿真姿态<span class="legend-ghost"></span>真机反馈';
 }
}
function addTargetToProgram(){
 exitPoseReference();
 if(!validTarget()){toast('请等待当前目标求解成功。');return;}
 try{const p=currentProject();let n=Object.keys(p.poses).length+1;while(p.poses['示教目标 '+n])n++;const name='示教目标 '+n;p.poses[name]={q:[...teachingTarget!.q],gripper:teachingTarget!.gripper};
 if(!p.program.length||p.program[0].op!=='enable')p.program.unshift({op:'enable'});
 p.program.push({op:teachingPanel.kind==='linear'?'linear_pose':'movej',pose:name});delete p.workspace;loadProject(p);toast('当前目标已记录并加入程序末尾。');
 }catch(e){toast(String(e),'error');}
}
function executeTeachingPlan(){
 exitPoseReference();
 if(!validTarget()||teachingTarget?.source!=='real'||teachingPlan?.status!=='rehearsed')return;
 const p=teachingPlan;
 openDialog(p.purpose==='return_zero'?'执行已预演的归零动作':'执行已预演的目标轨迹',`${p.purpose==='return_zero'?'<p>按当前软件限位计算的归零目标（°）为 '+p.goal.q.map(v=>v.toFixed(2)).join(' / ')+'。</p>':''}<p>将从真机当前反馈位置执行已预演的 <strong>${p.duration.toFixed(2)} 秒</strong>轨迹。执行前会检查并等待使能反馈。</p><div class="range-grid">${p.ranges.map((r,i)=>`<div><span>J${i+1}</span><b>${r[0].toFixed(1)}° ～ ${r[1].toFixed(1)}°</b></div>`).join('')}</div><label class="check-row"><input id="target-confirm-area" type="checkbox">周围无人、无障碍，负载与安装已核对；实体急停可触及</label><p class="muted">此规划检查限位和工作空间；不包含碰撞检测。</p>${state?.motion_unlocked?'':codeField()}<div class="dialog-actions"><button id="target-confirm-cancel">返回</button><button id="target-confirm-execute" class="primary orange" disabled>${state?.motion_unlocked?'执行本次':'解锁并执行本次'}</button></div>`);
 const check=()=>{$<HTMLButtonElement>('#target-confirm-execute').disabled=!$<HTMLInputElement>('#target-confirm-area').checked;};$('#target-confirm-area').onchange=check;$('#target-confirm-cancel').onclick=closeDialog;
 $('#target-confirm-execute').onclick=()=>{
  if(teachingPlan?.id!==p.id||!validTarget()){closeDialog();toast('目标已变化，请重新预演。');return;}
  const code=readCode();if(code===null)return;
  closeDialog();send({type:'plan_execute',plan_id:p.id,mode:'real',confirmed:true,unlock_code:code});
 };
}
if(new URL(location.href).searchParams.get('qa')==='1')Object.defineProperty(window,'__piperQA',{value:Object.freeze({getRobot:()=>structuredClone(robot),getPoseReference,getHandleScreenPositions:()=>viewer.getHandleScreenPositions(),getTarget:()=>teachingTarget?structuredClone({...teachingTarget,marker_xyz:viewer.target.position.toArray().map(v=>v*1000),marker_quat:viewer.target.quaternion.toArray(),local_seq:targetStream.seq,stream_pending:targetStream.waiting}):null,getPlan:()=>teachingPlan?structuredClone(teachingPlan):null,getState:()=>state?structuredClone(state):null,getRenderedState:()=>viewer.getRenderedState(),startRenderCapture:(limit=1800)=>viewer.startRenderCapture(limit),stopRenderCapture:()=>viewer.stopRenderCapture()})});

function toast(message:string,level='info'){const el=$('#toast');el.textContent=message;el.className='toast '+level;clearTimeout(tabTimer);tabTimer=window.setTimeout(()=>el.classList.add('hidden'),5000);}
function openDialog(title:string,html:string){$('#dialog-title').textContent=title;$('#dialog-body').innerHTML=html;refreshIcons();const d=$<HTMLDialogElement>('#dialog');if(!d.open)d.showModal();}
function rememberOnboarding(){const dialog=$<HTMLDialogElement>('#dialog');if(dialog.dataset.onboarding==='1'){try{localStorage.setItem('piper-onboarded','1');}catch{}delete dialog.dataset.onboarding;}}
function closeDialog(){rememberOnboarding();$<HTMLDialogElement>('#dialog').close();}
$('#dialog').addEventListener('close',()=>{rememberOnboarding();clearCodeField();});
function confirmAction(title:string,body:string,label:string,callback:()=>void){openDialog(title,`<p>${body}</p><div class="dialog-actions"><button id="cancel-dialog">返回</button><button id="confirm-dialog" class="primary">${label}</button></div>`);$('#cancel-dialog').onclick=closeDialog;$('#confirm-dialog').onclick=()=>{closeDialog();callback();};}
function send(message:any){
 if(['stop','pause','estop','set_mode','takeover'].includes(message.type))feedbackPanel.cancelPending();
 const payload=message.project?{...message,project:projectWithoutPoseImages(message.project)}:message;
 if(local&&message.type!=='heartbeat'){local.send(JSON.stringify(payload));return;}
 if(['drive','pick','sense','joints','grip','freeze'].includes(message.type))return;
 if(!socket||socket.readyState!==WebSocket.OPEN){toast('服务未连接。请确认 start.sh 仍在运行。','error');return;}
 socket.send(JSON.stringify(payload));
}
function controlled(){return client===owner;}
function realDirectAllowed(){return state?.mode==='real'&&controlled()&&socket?.readyState===WebSocket.OPEN&&!state?.estop&&!['running','paused'].includes(state?.run?.status||'');}
function currentProject(){return {...editor.compile(project),robot_id:robot.id,target:teachingTarget?{q:[...teachingTarget.q],gripper:teachingTarget.gripper}:null,...(robot.id==='piper_x'?{gripper_effort_unit:activeProjectUnit}:{})};}
function paintUnitContext(){
 const note=$<HTMLElement>('#project-unit-context');if(!note)return;
 const mismatch=robot.id==='piper_x'&&activeProjectUnit!==currentStationUnit();
 note.classList.toggle('hidden',!mismatch);
 if(mismatch)note.textContent='工程夹爪 '+activeProjectUnit+' · 工位 '+currentStationUnit();
}
function setProjectUnit(unit:typeof activeProjectUnit){
 activeProjectUnit=unit;editor.setGripperUnit(unit);paintUnitContext();
}
function saveLocal(){
 if(loadLock||!ready||!controlled())return;
 if(retiredAutosave!==null){
  try{localStorage.setItem(storageKey+'-retired-grasp',retiredAutosave);retiredAutosave=null;}
  catch{$('#save-indicator').textContent='本机空间不足，当前工程未保存';return;}
 }
 try{project=currentProject();}catch{project={...project,workspace:editor.serialize()};}
 try{
  localStorage.setItem(storageKey,JSON.stringify(project));dirty=false;
  if(Object.values(project.poses).every(hasPoseThumbnail))localImagesOmitted=false;
  $('#save-indicator').textContent=localImagesOmitted?'工程已保存 · 预览图可重建':'已保存到本机';
  $('#save-indicator').title=localImagesOmitted?'完整程序、工作区和姿态已保存；预览图按全部关节角度与夹爪开度重新生成。':'';
 }catch{
  try{
   // setItem replaces atomically: never delete the last recovery point first.
   // Retain images in memory and in explicit exports; only this local fallback
   // omits derived PNGs, keeping all program/workspace/pose data intact.
   localStorage.setItem(storageKey,JSON.stringify(projectWithoutPoseImages(project)));
   dirty=false;localImagesOmitted=true;$('#save-indicator').textContent='工程已保存 · 预览图刷新后重建';
   $('#save-indicator').title='本机图片缓存空间不足。程序、工作区、关节与夹爪数据均已保存；刷新后会重建预览图。';
   if(!quotaNoticeShown){quotaNoticeShown=true;toast('图片缓存空间不足，完整工程已保存；预览图会在刷新后按姿态重建。');}
  }catch{dirty=true;$('#save-indicator').textContent='未保存到本机';toast('本机存储已满，请下载工程文件。','error');}
 }
}
function changed(){if(loadLock)return;
 pythonPanel.changed();
 if(robot.id==='piper_x'&&activeProjectUnit!==currentStationUnit()&&
    !editor.workspace.getAllBlocks(false).some(b=>['p_gripper','p_open','p_close'].includes(b.type)))setProjectUnit(currentStationUnit());
 if(state?.motion_unlocked && controlled())send({type:'motion_lock'});dirty=true;$('#save-indicator').textContent='有未保存修改';$('#block-count').textContent=editor.workspace.getAllBlocks(false).length+' 个积木';preview=null;}
editor.onChange=changed;
editor.onListExample=()=>{
 if(!ready||!controlled()||['running','paused'].includes(state?.run.status||'')){
  toast('请在可编辑的空闲窗口中插入示例。');return;
 }
 try{
  editor.insertListExample();
  toast('J1 逐点巡检已加入程序末尾。可先用仿真运行。');
 }catch(error){toast(String(error),'error');}
};
let retiredAutosave:string|null=null;
function isRetiredGraspLesson(project:Project){
 const containsCheck=(nodes:unknown):boolean=>Array.isArray(nodes)&&nodes.some(node=>
  node&&typeof node==='object'&&(node.op==='grasp_check'||containsCheck(node.body)||
   containsCheck(node.then)||containsCheck(node.else)));
 return project?.simulation_scene==='grasp-table-v1'||containsCheck(project?.program)||
  Object.values(project?.functions||{}).some(fn=>containsCheck(fn?.body));
}
function loadProject(next:Project,save=true){if(isRetiredGraspLesson(next)){toast('此工程使用已移除的桌面方块核验实验。','error');return;}if((next.robot_id||'piper')!==robot.id){toast('该工程属于另一种机械臂，请先在顶栏切换机械臂。','error');return;}if(Object.values(next.poses||{}).some(p=>!Array.isArray(p.q)||p.q.length!==robot.dof)){toast('姿态关节数量与当前机械臂不符。','error');return;}if(state&&['running','paused'].includes(state.run.status)){toast('请先停止当前程序再打开工程。');return;}loadLock=true;try{if(next.schema!=1||!Array.isArray(next.program)||!next.poses)throw new Error('文件不是受支持的 .piper.json 工程。');local?.unpack(next);const nextUnit=projectUnit(next,robot.id,currentStationUnit());exitPoseReference();selectedPose=null;thumbnailErrors.clear();setProjectUnit(nextUnit);project={...next,robot_id:robot.id,...(robot.id==='piper_x'?{gripper_effort_unit:nextUnit}:{})};$('#project-title').innerHTML=esc(project.name)+icon('chevron-down');editor.load(project);setLevel(project.level&&project.level>=3?'advanced':project.level==2?'standard':'beginner');preview=null;playback=false;viewer.clearTrail();viewer.poses(project.poses);void poseLibrary.ensureAll();renderTab();}catch(e){toast(String(e),'error');}finally{loadLock=false;refreshIcons();changed();if(save)saveLocal();}}
function setLevel(level:string){$<HTMLSelectElement>('#level').value=level;editor.setLevel(level);$('#python-tab').classList.remove('hidden');}
async function api(path:string,method='GET',data?:any,signal?:AbortSignal){const conversion=!manifest&&method==='POST'&&['/api/python/source','/api/python/teaching-package'].includes(path);
 const serviceExample=!manifest&&method==='GET'&&path.startsWith('/api/examples');
 if(local&&!conversion&&!serviceExample)return local.api(path,method,data);
 // Identical example filenames can refer to different robots after a model switch.
 const res=await fetch(path,{method,signal,cache:serviceExample?'no-store':'default',headers:{'Content-Type':'application/json','X-Piper-Session':session},...(data?{body:JSON.stringify(data)}:{})});if(!res.ok){const err=await res.json();throw new Error(err.msg||err.detail||'请求失败');}return res;}
function download(name:string,content:string,type='application/json'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
let serviceState:State|undefined,serviceSeen=0,entering=false;
function serviceReady(){
 const s=serviceState;
 return socket.readyState===WebSocket.OPEN&&client&&s?.owner===client&&performance.now()-serviceSeen<1000
  &&s.mode==='sim'&&!s.vision&&!s.estop&&!['running','paused'].includes(s.run.status)
  &&!s.joint_trajectory?.recording&&!s.joint_trajectory?.unsaved;
}
function exitBrowser(){
 if(!local||manifest)return;
 if(local.hasRecording||state?.estop||!serviceReady()){
  toast('请保存轨迹，并确认服务已连接、拥有控制权且处于空闲仿真。','error');return;
 }
 local.dispose();local=undefined;
 clearTeachingLocal();clearRunPreview();state=undefined;
 autoDirectTarget=false;viewer.setInteractionPermission(false);
 receiveMessage(serviceState);switchTab('state');
}
async function enterBrowser(scene='desk'){
 if(entering||local)return;
 entering=true;
 try{
  if(!serviceReady()||viewer.dragging||teachingPlan?.status==='rehearsing')throw Error('请先取得控制权，退出原生工位，并切换到空闲仿真。');
  const res=await fetch('./web-assets/'+(robot.id==='piper'?'':robot.id+'/')+'manifest.json');
  if(!res.ok)throw Error('缺少网页场景资源，请先运行 backend.export_web 并重启服务。');
  const model=await res.json();
  if(!serviceReady()||tab!=='vision'||viewer.dragging||robot.id==='midi'||model.config.robot.id!==robot.id)throw Error('状态已变更，取消切换。');
  saveLocal();feedbackPanel.cancelPending();visionWorkcell.leave();clearTeachingLocal();clearRunPreview();state=undefined;
  local=new LocalWorkcell(model,viewer,msg=>toast(msg,'error'),exitBrowser,scene);
  local.onmessage=e=>{
   const m=JSON.parse(e.data);
   if(m.type==='welcome')return;
   if(m.type==='state')m.owner=client;
   receiveMessage(m);
  };
  renderTab();
 }catch(e){toast(String(e),'error');}
 finally{entering=false;}
}
function connect(){
 if(manifest){
  document.querySelectorAll<HTMLElement>('[data-mode="real"],[data-mode="observe"],[data-tab="python"]').forEach(el=>el.style.display='none');
  local=new LocalWorkcell(manifest,viewer,msg=>toast(msg,'error'));
  socket=local as unknown as WebSocket;
 }else{
 const token=new URL(location.href).searchParams.get('access')||'';socket=new WebSocket(`${location.protocol=='https:'?'wss':'ws'}://${location.host}/ws${token?'?access='+encodeURIComponent(token):''}`);
 socket.onopen=()=>{reconnectDelay=500;clearInterval(heartbeatTimer);heartbeatTimer=window.setInterval(()=>send({type:'heartbeat',sent:performance.now()}),80);};
 socket.onclose=()=>{
  serviceState=undefined;
  if(local&&!manifest)local.send('{"type":"stop"}');
  feedbackPanel.disconnected();if(state?.real){state.real={...state.real,connected:false,feedback_age_ms:null,gripper_report_age_ms:null,gripper_feedback_age_ms:null,gripper_mode:null,gripper_angle_deg:null,gripper_effort:null,gripper_status_code:null,gripper_enabled:null,gripper_fault:null,flange_feedback_age_ms:null};if(state.comparison)Object.assign(state.comparison,{fresh:false,measured_q:null,delta_q:null,tcp_mm:null,rotation_deg:null});viewer.setState(state);}if(stopPending||state?.mode==='real'){stopPending=true;stopDeliveryUnknown=true;showEstop(!!state?.estop);}if(state)state.motion_unlocked=false;targetStream.clear();viewer.setInteractionPermission(false);beginRequested=false;autoRehearse=false;updateTeachingUI(true);clearInterval(heartbeatTimer);$('#connection-text').textContent='服务连接中断';$('#connection').classList.remove('connected');clearTimeout(connectionTimer);connectionTimer=window.setTimeout(connect,reconnectDelay);reconnectDelay=Math.min(10000,reconnectDelay*2);};
 }
 socket.onmessage=e=>{
  const m=JSON.parse(e.data);
  if(!manifest&&m.type==='state'){serviceState=m;serviceSeen=performance.now();}
  if(!manifest&&local){
   if(m.type==='welcome'){client=m.client;session=m.session;}
   if(m.type==='state'&&(m.estop||m.mode!=='sim'||m.owner!==client))local.send('{"type":"stop"}');
   return;
  }
  receiveMessage(m);
 };
}
function receiveMessage(m:any){
 switch(m.type){
 case 'pong':latency=Math.max(0,performance.now()-m.sent);break;
 case 'robot_selected':saveLocal();ready=false;location.reload();break;
 case 'welcome':client=m.client;owner=m.owner;session=m.session;updateOwnership();break;
 case 'ownership':owner=m.owner;updateOwnership();break;
 case 'state':if(m.robot_id&&m.robot_id!==robot.id){saveLocal();ready=false;location.reload();return;}
  const visionChanged=!!state?.vision!==!!m.vision||m.vision&&state?.vision&&m.vision.time<state.vision.time;
  if(visionChanged){clearRunPreview();clearTeachingLocal();autoDirectTarget=true;}
  if(state?.vision?.collision&&!m.vision?.collision)autoDirectTarget=true;
  state=m;owner=m.owner;updateState();break;
 case 'target_state':receiveTarget(m.target,true);break;
 case 'zero_done':clearTeachingLocal();autoDirectTarget=true;toast(m.already_at_goal?'当前关节已在归零目标。':'归零动作完成。');break;
 case 'target_plan':receiveTeachingPlan(m.plan);break;
 case 'target_preview':if(teachingPlan&&teachingTarget&&teachingPlan.id===m.plan_id&&teachingTarget.seq===teachingPlan.seq){viewer.setTeachingPreview(m.done?null:m.q,m.gripper);if(!m.done){$('#time-label').textContent=(m.progress*teachingPlan.duration).toFixed(1)+' / '+teachingPlan.duration.toFixed(1)+' s';$('#playhead').style.left=(m.progress*100)+'%';}}break;
 case 'target_error':if(!m.target_id||m.target_id===teachingTarget?.id){
   targetStream.reject(m.seq);autoRehearse=false;beginRequested=false;if(m.seq===undefined||m.seq>=targetStream.seq){$('#target-plan-info').textContent=m.msg;addLog({t:Date.now()/1000,msg:m.msg,level:'warning'});}}break;
 case 'run':
  if(m.operation==='vision-grasp'||m.operation==='joint-trajectory'){
   if(m.status==='running'&&(state?.run.operation!==m.operation||
      !['running','paused'].includes(state?.run.status))){clearRunPreview();clearTeachingLocal();}
   if(['completed','error','stopped'].includes(m.status)){clearTeachingLocal();autoDirectTarget=true;}
  }
  if(state)state.run=m;updateRun(m);updateTeachingUI();break;
 case 'preview':preview=m;drawTimeline();
  for(const message of m.warnings||[])addLog({t:Date.now()/1000,level:'warning',msg:message});
  if(m.condition_checks?.some((check:any)=>check.result==='unresolved_in_model')){
    $('#timeline-tip').textContent='模型中等待条件未成立，后续时间为估计';toast('模型中等待条件未成立。实际执行将按反馈等待，超时会停止。');
  }
  if(realPending){realPending=false;confirmReal(m);}break;
 case 'error':toast(m.msg,'error');addLog({t:Date.now()/1000,msg:m.msg,level:'error'});if(m.block)editor.error(m.block,m.msg);if(m.code=='IK_UNREACHABLE'){viewer.ikResult(false);if(m.target)viewer.showFailure(m.segment_start||state?.ee.slice(0,3)||m.target,m.target);}realPending=false;break;
 case 'log':addLog(m);break;
 case 'estop':showEstop(m.active);if(m.active){targetStream.clear();viewer.setInteractionPermission(false);}updateTeachingUI(true);break;
 case 'settings':config.settings=m.settings;config.gripper_width_limits=m.gripper_width_limits;configureBlocksRobot(robot.dof,robot.home_q,gripperWidthLimits(config),robot.id,activeProjectUnit,gripperEffortLimits(m.settings));editor.setLevel(editor.level);editor.validateNumbers();toast('设置已保存，之前的预演记录已失效。');viewer.tcp=m.settings.tcp_mm.map((x:number)=>x/1000);viewer.setWorkspace(m.settings.workspace_min,m.settings.workspace_max,m.settings.table_z);if(tab==='state')renderTab();break;
 case 'pose_recorded':project.poses[m.name]=m.pose;viewer.poses(project.poses);void poseLibrary.ensure(m.name);saveLocal();if(tab=='poses')renderTab();break;
 case 'ik_result':viewer.ikResult(m.ok);if(m.ok)viewer.clearFailure();break;
 case 'tcp_drag_result':viewer.receiveRealDrag(m.drag_id,m.reached,!!m.error);if(m.error)toast(m.error,'error');break;
 }
}
function syncRobotPicker(){
 const picker=$<HTMLSelectElement>('#robot-select');
 const locked=!!local||!controlled()||['running','paused'].includes(state?.run.status||'')||teachingPlan?.status==='rehearsing';
 if(picker.disabled!==locked)picker.disabled=locked;
}
function updateOwnership(){const readonly=!!owner&&client!=owner;$('#readonly').classList.toggle('hidden',!readonly);document.body.classList.toggle('is-readonly',readonly);for(const el of document.querySelectorAll<HTMLButtonElement>('#run,#pause,#step,[data-mode],#json-editor,#arrange,#undo,#redo,#project-title,#settings'))el.disabled=readonly;editor.workspace.options.readOnly=readonly;syncRobotPicker();if(readonly){targetStream.clear();autoRehearse=false;viewer.setInteractionPermission(false);}updateTeachingUI();}
function showEstop(active:boolean){
 if(active){stopPending=false;stopDeliveryUnknown=false;}
 document.body.classList.toggle('estopped',active);
 paintText('#estop span',active?'解除急停':'急停');
 $<HTMLButtonElement>('#dialog-estop').disabled=active;
 $('#banner').classList.toggle('hidden',!active&&!stopPending);
 if(active)paintText('#banner','软件急停已锁存。请在现场检查机械臂是否停稳。');
 else if(stopPending)paintText('#banner',stopDeliveryUnknown?'通信曾中断，尚未确认软件急停。请核对现场，必要时按实体急停。':'软件急停已请求，等待服务端确认。');
}
function updateState(){visionWorkcell.update();
 if(!state)return;const s=state;
 jointTrajectories.update();
 pythonPanel.update();
 if(s.gripper_command_unit&&config.gripper_command_unit!==s.gripper_command_unit){
  config.gripper_command_unit=s.gripper_command_unit;
  if(!editor.workspace.getAllBlocks(false).some(b=>['p_gripper','p_open','p_close'].includes(b.type)))setProjectUnit(currentStationUnit());
  else paintUnitContext();
 }
 renderProtocol(document.querySelector('#device-protocol'),currentProtocol());
 const disableDevice=document.querySelector<HTMLButtonElement>('#disable-arm');
 if(disableDevice)disableDevice.disabled=!s.motion_allowed||s.mode!=='real'||!s.real?.connected;

 syncRobotPicker();
 // Permission changes cannot wait for the throttled text/layout paint.
 viewer.setInteractionPermission(canEditTarget()||realDirectAllowed());if(!controlled()||s.estop){targetStream.clear();autoRehearse=false;}
 if(!playback){viewer.setState(s);viewer.setModeColour(s.mode);}
 if(s.target!==undefined)receiveTarget(s.target);if(s.target_plan!==undefined)receiveTeachingPlan(s.target_plan,true);
 maybeStartDirectTarget();
 const delay=Math.max(0,66-(performance.now()-lastStatePaint));
 if(delay){if(statePaintTimer===undefined)statePaintTimer=window.setTimeout(()=>{statePaintTimer=undefined;paintStateUI();},delay);}else paintStateUI();
}
function targetVisual(){
 if(!state)return null;
 const showSimTeachingDuringGripper=state.mode==='sim'&&state.run.operation==='gripper';
 if(!viewer.hasPoseReference&&(!teachingTarget||(!showSimTeachingDuringGripper&&['running','paused'].includes(state.run.status))))return null;
 const rendered=viewer.getRenderedGoal();
 if(viewer.hasPoseReference&&rendered){const orientation=new Euler().setFromQuaternion(new Quaternion().fromArray(rendered.quat),'ZYX');return {q:rendered.q,ee:[...rendered.xyz,MathUtils.radToDeg(orientation.x),MathUtils.radToDeg(orientation.y),MathUtils.radToDeg(orientation.z)],quat:rendered.quat,gripper:rendered.gripper};}
 if(!teachingTarget)return null;
 if(!rendered)return {q:teachingTarget.q,ee:teachingTarget.ee||state.ee,quat:teachingTarget.quat,gripper:teachingTarget.gripper};
 const orientation=new Euler().setFromQuaternion(new Quaternion().fromArray(rendered.quat),'ZYX');
 return {q:rendered.q,ee:[...rendered.xyz,MathUtils.radToDeg(orientation.x),MathUtils.radToDeg(orientation.y),MathUtils.radToDeg(orientation.z)],quat:rendered.quat,gripper:teachingTarget.gripper};
}
function quaternionComponent(value:number|undefined){
 return value===undefined?'—':(Math.abs(value)<.00005?0:value).toFixed(4);
}
function paintStateUI(){if(!state)return;lastStatePaint=performance.now();const s=state;
 paintSpeed();
 updateOwnership();showEstop(s.estop);const localMode=s.mode;
 if(document.body.dataset.mode!==localMode)document.body.dataset.mode=localMode;document.querySelectorAll('[data-mode]').forEach(b=>{b.classList.toggle('active',(b as HTMLElement).dataset.mode==localMode);if((b as HTMLElement).dataset.mode!='sim')(b as HTMLButtonElement).disabled=!controlled()||!s.real?.connected||((b as HTMLElement).dataset.mode=='real'&&!s.motion_allowed);});
 paintText('#mode-pill',localMode=='sim'?state?.vision?'MuJoCo · 物理仿真':'仿真 · 不驱动真机':localMode=='observe'?'观察 · 只读反馈':'真机 · 直接执行');paintText('#run span',localMode=='real'?'真机运行':'仿真运行');$('#run').classList.toggle('real',localMode=='real');
 $('#connection').classList.add('connected');paintText('#connection-text',s.real?.connected?`CAN 已连接 · ${s.real.enabled?'已使能':'未使能'}`:fresh(s.real?.feedback_age_ms)?'CAN 关节反馈 · 等待完整状态':config.hardware_requested?'本地已连接 · 等待 CAN 反馈':'本地已连接 · 无真机');
 paintText('#source-label',viewer.hasPoseReference?'模型参考':localMode=='sim'?state?.vision?'MuJoCo · 实际仿真反馈':'模拟反馈 · 无动力学':'CAN 真实反馈');paintText('#delay','往返 '+Math.round(latency)+' ms');paintText('#fps',viewer.fps+' fps');
 updateTeachingUI();
 const shown=targetVisual();paintText('#tcp-coordinate',(viewer.hasPoseReference?'参考 ':shown?'目标 ':'当前 ')+(robot.id==='midi'?'末端参考点 ':'TCP ')+(shown?.ee||s.ee).slice(0,3).map((v:number)=>v.toFixed(1)).join(' / ')+' mm');
 const quat=shown?.quat||s.ee_quat;
 paintText('#stage-quat','四元数 '+(quat?'['+quat.map(quaternionComponent).join(', ')+']':'—'));
 updateRun(s.run);
 if(tab=='state')updateStatePanel();
 if(Date.now()-lastHistory>100){history.push(shown?.q||s.q);if(history.length>100)history.shift();lastHistory=Date.now();if(tab=='state')drawChart();}
}
function clearRunPreview(){
 preview=null;playback=false;viewer.clearTrail();
 $('#timeline-segments').replaceChildren();
 $('#timeline-tip').textContent='';
}
function updateRun(run:any){const names:any={idle:'准备就绪',running:'正在执行',paused:'已暂停',completed:'运行完成',stopped:'已停止',error:'执行异常'};paintText('#run-status',names[run.status]||run.status);paintText('#pause span',run.status=='paused'?(state?.mode==='real'?'继续真机':'继续'):'暂停');paintText('#cycle-label',run.cycle?'第 '+run.cycle+' 次':'');
 const visionRun=run.operation==='vision-grasp';
 const duration=visionRun?0:preview?.duration||run.total_duration||0,elapsed=Number(run.elapsed||0),finished=run.status==='completed';
 if(visionRun)paintText('#timeline-tip',run.vision_phase||'视觉抓放');
 else if(run.operation==='joint-trajectory')paintText('#timeline-tip',state?.mode==='sim'?'仿真关节轨迹回放':'真机关节轨迹回放');
 const timeLabel=$('#time-label');
 timeLabel.title=duration?`预计 ${duration.toFixed(1)} s`:'';
 paintText('#time-label',finished?`实际 ${elapsed.toFixed(1)} s`:`${elapsed.toFixed(1)} / ${duration.toFixed(1)} s`);
 if(!playback){const progress=finished?1:(duration?Math.min(1,elapsed/duration):0);$<HTMLInputElement>('#scrub').value=String(progress*1000);$('#playhead').style.left=(progress*100)+'%';}
 if(run.block&&['running','paused','error'].includes(run.status))editor.highlight(run.block);const runPaintKey=[run.status,run.block,run.completed?.length].join('|');if(lastRunPaintKey!==runPaintKey){lastRunPaintKey=runPaintKey;const completed=new Set(run.completed||[]);for(const b of editor.workspace.getAllBlocks(false))b.getSvgRoot()?.classList.toggle('block-complete',completed.has(b.id));}
 if(lastStatus!==run.status){if(run.status=='completed'){toast(run.operation==='joint-trajectory'?'关节轨迹回放完成。':visionRun?'视觉抓放通过。':state?.mode==='real'?'真机程序执行完成，请核对现场状态。':state?.vision?(run.block==='target'?'MuJoCo 示教动作完成。':'MuJoCo 积木执行完成。'):'仿真轨迹已完成，可拖动底部时间轴回看。');editor.highlight(null);}lastStatus=run.status;}
 for(const el of document.querySelectorAll<HTMLElement>('.timeline-segment'))el.classList.toggle('done',run.completed?.includes(el.dataset.block));
}
function drawTimeline(){if(!preview)return;$('#timeline-segments').replaceChildren();for(const step of preview.steps){if(!step.duration)continue;const el=document.createElement('div');el.className='timeline-segment';el.dataset.block=step.block;el.style.width=(step.duration/preview.duration*100)+'%';el.title=`${step.op} · ${step.duration.toFixed(1)} s`;el.onclick=()=>editor.highlight(step.block);$('#timeline-segments').append(el);}$('#timeline-tip').textContent='已校验轨迹 · '+preview.steps.length+' 步';}
async function run(single=false,from_block?:string){
 if(!controlled()){toast('此窗口只读，请先接管控制权。');return;}
 try{
  project=currentProject();
  const mode=state?.mode==='real'?'real':'sim';
  exitPoseReference();playback=false;saveLocal();
  if(teachingTarget&&mode==='sim'){send({type:'target_clear'});clearTeachingLocal();}
  viewer.clearTrail();viewer.clearFailure();
  const cycles=$<HTMLInputElement>('#loop').checked?Number($<HTMLInputElement>('#cycles').value):1;
  if(mode==='real'){
   realPending=true;send({type:'preview',project,mode,cycles});
  }else{
   send({type:'run',mode,project,single,cycles,from_block});
  }
 }catch(e){toast(String(e),'error');}
}
function confirmReal(p:any,submit?:(code?:string)=>void){openDialog('开始真机运行',`<p>机械臂将执行 <strong>${p.duration.toFixed(1)} 秒</strong>的程序。请确认以下关节范围和现场条件。</p>${p.warnings?.length?'<ul>'+p.warnings.map((w:string)=>'<li>'+esc(w)+'</li>').join('')+'</ul>':''}<div class="range-grid">${p.ranges.map((r:number[],i:number)=>`<div><span>J${i+1}</span><b>${r[0].toFixed(1)}° ～ ${r[1].toFixed(1)}°</b></div>`).join('')}</div><label class="check-row"><input type="checkbox" id="clear-area">周围无人、无障碍物，夹爪与负载已检查；实体急停可触及</label><p class="muted">运动学预演不验证碰撞、接触或负载能力。</p>${state?.motion_unlocked?'':codeField()}<div class="dialog-actions"><button id="real-cancel">返回</button><button id="real-start" class="primary orange" disabled>${state?.motion_unlocked?'执行本次':'解锁并执行本次'}</button></div>`);const update=()=>{$<HTMLButtonElement>('#real-start').disabled=!$<HTMLInputElement>('#clear-area').checked;};$('#clear-area').onchange=update;$('#real-cancel').onclick=closeDialog;$('#real-start').onclick=()=>{const code=readCode();if(code===null)return;closeDialog();if(submit){submit(code);return;}send({type:'run',mode:'real',confirmed:true,project:currentProject(),cycles:p.cycles||1,unlock_code:code});};}
function switchTab(name:string){if(tab==='vision'&&name!=='vision')visionWorkcell.leave();tab=name;document.querySelectorAll('[data-tab]').forEach(el=>el.classList.toggle('active',(el as HTMLElement).dataset.tab==name));renderTab();}
function renderTab(){const panel=$('#panel');
 pythonPanel.leave();
 if(tab==='vision'){
  (local??visionWorkcell).mount(panel);
  if(!local&&robot.id!=='midi'&&!panel.querySelector('#open-browser-physics')){
   const entry=document.createElement('section');
   entry.className='vision-workcell browser-stations';
   entry.innerHTML=`<h3>MuJoCo 浏览器工位</h3>
    <select id="browser-scene" aria-label="浏览器仿真场景">
     <option value="desk">桌面工位</option>
     <option value="parcel">浏览器工厂 · 快递动态分拣</option>
     ${robot.id==='piper'?'<option value="park">SCOUT MINI + PiPER 工业园区</option>':''}
    </select>
    <div class="vision-actions"><button id="open-browser-physics" class="primary">${icon('box')} 打开浏览器工位</button></div>`;
   entry.querySelector('button')!.onclick=()=>{
    const scene=entry.querySelector('select')!.value;
    if(scene==='parcel')void launchParcel(false).catch(e=>toast(String(e),'error'));
    else void enterBrowser(scene);
   };
   panel.prepend(entry);refreshIcons();
  }
  if(local){
   const selector=panel.querySelector<HTMLSelectElement>('#web-scene')!;
   selector.add(new Option('浏览器工厂 · 快递动态分拣','parcel'),1);
   selector.addEventListener('change',event=>{
    if(selector.value!=='parcel')return;
    event.stopImmediatePropagation();
    selector.value=local!.activeScene;
    if(local!.hasRecording||state?.estop||['running','paused'].includes(state?.run.status||'')){
     toast('请先停止任务并保存轨迹。','error');return;
    }
    if(!manifest){exitBrowser();if(local)return;switchTab('vision');}
    void launchParcel(false).catch(e=>toast(String(e),'error'));
   },true);
  }
  return;
 }
 if(tab=='state'){
  panel.innerHTML=`<div id="feedback-controls"></div><div class="panel-heading"><h3 id="joint-panel-title">关节状态</h3><span class="unit-tag">${angleLabel()} / mm</span></div><p id="state-panel-caption" class="panel-caption">显示各轴角度。示教调整在三维视图下方完成。</p><div class="joint-list">${jointNumbers().map((n,i)=>`<div class="joint-row"><div><span class="joint-label">J${n}</span><span class="joint-name">${robot.id==='piper'?['基座旋转','大臂','小臂','腕部旋转','腕部俯仰','末端旋转'][i]:robot.id==='nero'?['基座旋转','肩部俯仰','上臂旋转','肘部俯仰','前臂旋转','腕部俯仰','末端旋转'][i]:''}</span><output id="joint-value-${n}">—</output><small>${angleLabel()}</small></div></div>`).join('')}</div>${robot.id==='midi'?'<p class="panel-caption">模型未定义夹指开合关节。末端参考点取 Link6，工具偏移待标定。</p>':''}<div class="panel-heading section-border"><h3 id="ee-panel-title">末端位姿</h3><span class="unit-tag">基座坐标系</span></div><div class="ee-grid">${['X','Y','Z','RX','RY','RZ'].map((n,i)=>`<div><label>${n}</label><b id="ee-${i}">—</b><small>${i<3?'mm':angleLabel()}</small></div>`).join('')}</div><div class="panel-heading"><h3>四元数</h3><span class="unit-tag">[x, y, z, w]</span></div><div class="ee-grid ee-quat">${['x','y','z','w'].map((label,i)=>`<div><label>${label}</label><b id="ee-quat-${i}">—</b></div>`).join('')}</div><div class="panel-heading section-border"><h3>最近 10 秒</h3><span class="unit-tag">关节角</span></div><canvas id="joint-chart" width="320" height="100"></canvas><details class="telemetry"><summary>设备诊断</summary><pre id="diagnostics">未连接真机，不显示模拟温度。</pre></details><div class="tip-card">${icon('shield-check')}<div><strong>先完成预演</strong><p>运动预演检查关节范围和工作空间。PiPER 原生 mujoco 工位可模拟物理接触。</p></div></div>`;
  feedbackPanel.mount($('#feedback-controls'));
  updateStatePanel();
 }else if(tab=='poses'){
  renderPoseLibrary(panel);
 }else if(tab=='logs'){
  panel.innerHTML=`<div class="panel-heading"><h3>运行日志</h3><button id="export-log" class="icon-button" title="导出日志">${icon('download')}</button></div><div class="log-list" id="log-list"></div>`;logs.forEach(appendLog);panel.scrollTop=panel.scrollHeight;$('#export-log').onclick=()=>download('piper-log.txt',logs.map(l=>new Date(l.t*1000).toLocaleTimeString()+' '+l.msg).join('\n'),'text/plain');
 }else{
  pythonPanel.mount(panel);
 }
 refreshIcons();
}
function safeThumbnail(value:string){return /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(value)?value:'';}
function renderPoseLibrary(panel:HTMLElement){
 const entries=Object.entries(project.poses),editable=controlled();
 panel.innerHTML=`<div class="panel-heading"><h3>姿态库 <span class="count">${entries.length}</span></h3><button id="manual-pose" class="icon-button" title="手动输入姿态" ${editable?'':'disabled'}>${icon('plus')}</button></div><button id="record-pose" class="full primary" ${editable?'':'disabled'}>${icon('bookmark-plus')} 记录${state?.mode=='observe'?'真机':'幽灵'}当前姿态 <kbd>R</kbd></button><p class="panel-caption pose-library-help">点选卡片浏览模型，不执行动作。Enter 浏览，↑ / ↓ 切换；回到编辑后可继续调整目标。</p><div class="pose-list">${entries.map(([name,p],i)=>{
  const imageReady=hasPoseThumbnail(p);
  return `<article class="pose-card pose-browse-card" draggable="${editable}" data-pose="${esc(name)}"><button type="button" class="pose-preview-trigger" aria-label="浏览姿态 ${esc(name)}" aria-pressed="false"><span class="pose-card-title"><span class="pose-index">${i+1}</span><strong>${esc(name)}</strong><span class="pose-browse-hint">查看</span></span><span class="pose-thumbnail-frame"><img class="pose-thumbnail ${imageReady?'':'hidden'}" alt="${esc(name)} 的关节与夹爪预览" ${imageReady?'src="'+safeThumbnail(p.thumbnail!)+'"':''} draggable="false"><span class="pose-thumbnail-pending ${imageReady?'hidden':''}">正在生成该姿态预览…</span></span><span class="pose-values">${p.q.map(v=>angleString(v)+angleLabel()).join(' · ')}<br>夹爪 ${(p.gripper??35).toFixed(1)} mm</span></button><div class="pose-card-actions"><button data-pose-action="block" data-name="${esc(name)}" ${editable?'':'disabled'}>${icon('blocks')} 加入程序</button><button data-pose-action="rename" data-name="${esc(name)}" title="重命名" ${editable?'':'disabled'}>${icon('pencil')}</button><button data-pose-action="up" data-name="${esc(name)}" title="上移姿态" ${editable?'':'disabled'}>${icon('chevron-up')}</button><button data-pose-action="down" data-name="${esc(name)}" title="下移姿态" ${editable?'':'disabled'}>${icon('chevron-down')}</button><button data-pose-action="delete" data-name="${esc(name)}" title="删除姿态" ${editable?'':'disabled'}>${icon('trash-2')}</button></div></article>`;
 }).join('')||`<div class="empty-state">${icon('map-pin')}<strong>还没有姿态</strong><p>记录当前姿态或手动输入全部关节角度后，即可保存并浏览。</p></div>`}</div><button id="sequence" class="full" ${editable&&entries.length?'':'disabled'}>${icon('list-plus')} 生成顺序运动积木</button>`;

 if(robot.id!=='midi'||state?.mode==='sim'){
  panel.insertAdjacentHTML('afterbegin','<section class="joint-trajectories-panel" aria-label="关节轨迹"></section>');
  jointTrajectories.mount(panel.querySelector<HTMLElement>('.joint-trajectories-panel')!);
 }
 $('#record-pose').onclick=recordPose;$('#manual-pose').onclick=manualPose;$('#sequence').onclick=()=>addSequence(Object.keys(project.poses));
 const cards=[...panel.querySelectorAll<HTMLElement>('[data-pose]')];
 for(const [index,card] of cards.entries()){
  const name=card.dataset.pose!,trigger=card.querySelector<HTMLButtonElement>('.pose-preview-trigger')!;
  trigger.onclick=()=>{const pose=project.poses[name];if(pose)showPoseReference(pose,name,name);};
  card.onclick=event=>{if(!(event.target as HTMLElement).closest('button'))trigger.click();};
  trigger.onkeydown=event=>{
   if(!['ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
   event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?cards.length-1:Math.max(0,Math.min(cards.length-1,index+(event.key==='ArrowDown'?1:-1)));
   const button=cards[next].querySelector<HTMLButtonElement>('.pose-preview-trigger')!;button.focus();button.click();
  };
 }
 panel.querySelectorAll<HTMLButtonElement>('[data-pose-action]').forEach(button=>button.onclick=event=>{event.stopPropagation();poseAction(button.dataset.poseAction!,button.dataset.name!);});
 let dragging='';for(const card of cards){card.ondragstart=event=>{if(!controlled()){event.preventDefault();return;}dragging=card.dataset.pose!;};card.ondragover=event=>{if(controlled())event.preventDefault();};card.ondrop=event=>{event.preventDefault();if(!controlled())return;const names=Object.keys(project.poses),from=names.indexOf(dragging),to=names.indexOf(card.dataset.pose!);if(from>=0&&to>=0){names.splice(from,1);names.splice(to,0,dragging);project.poses=Object.fromEntries(names.map(name=>[name,project.poses[name]]));saveLocal();renderTab();}};}
 updatePoseReferenceUI();void poseLibrary.ensureAll();
}
function nameJointTrajectory(file:JointTrajectoryFile){
 openDialog('命名关节轨迹',`<label class="form-field">轨迹名称<input id="joint-trajectory-name" maxlength="80" value="${esc(file.name.replace(/（(?:仿真|真机|实机)）$/,''))}"></label><div class="dialog-actions"><button id="joint-trajectory-name-cancel">保留默认名称</button><button id="joint-trajectory-name-save" class="primary">保存名称</button></div>`);
 const input=$<HTMLInputElement>('#joint-trajectory-name'), save=$<HTMLButtonElement>('#joint-trajectory-name-save');
 $('#joint-trajectory-name-cancel').onclick=closeDialog;
 input.focus();input.select();
 save.onclick=async()=>{
  const name=input.value.trim();
  if(!name){input.focus();return;}
  save.disabled=true;
  try{await jointTrajectories.rename(file.id,name);if(save.isConnected)closeDialog();}
  catch(error){toast(String(error),'error');}
  finally{save.disabled=false;}
 };
}
function confirmJointDelete(file:JointTrajectoryFile){
 openDialog('删除关节轨迹',`<p>将从本机删除轨迹「${esc(file.name)}」。</p><div class="dialog-actions"><button id="joint-trajectory-delete-cancel">取消</button><button id="joint-trajectory-delete-confirm" class="orange">删除文件</button></div>`);
 const remove=$<HTMLButtonElement>('#joint-trajectory-delete-confirm');
 $('#joint-trajectory-delete-cancel').onclick=closeDialog;
 remove.onclick=async()=>{
  remove.disabled=true;
  try{
   await jointTrajectories.delete(file.id);
   if(remove.isConnected)closeDialog();
   toast('轨迹文件已删除。');
  }catch(error){toast(String(error),'error');}
  finally{remove.disabled=false;}
 };
}
function confirmJointReplay(file:JointTrajectoryFile){
 if(state?.mode==='sim'&&controlled()){
  exitPoseReference();
  send({type:'joint_trajectory_play',id:file.id,mode:'sim'});
  return;
 }
 if(state?.mode!=='real'||file.source!=='joint_feedback')return;
 openDialog('回放真机关节轨迹',`<p><strong>${esc(file.name)}</strong> · ${file.sample_count} 点。机械臂会先向记录的第一帧移动，收到到位反馈后按录制间隔发送后续各点。</p><label class="check-row"><input type="checkbox" id="joint-trajectory-area">已检查从当前位置到第一帧及整段轨迹的空间，实体急停可触及</label>${state?.motion_unlocked?'':codeField()}<div class="dialog-actions"><button id="joint-trajectory-cancel">返回</button><button id="joint-trajectory-confirm" class="primary orange" disabled>执行真机回放</button></div>`);
 const check=$<HTMLInputElement>('#joint-trajectory-area'), go=$<HTMLButtonElement>('#joint-trajectory-confirm');
 $('#joint-trajectory-cancel').onclick=closeDialog;
 check.onchange=()=>{go.disabled=!check.checked;};
 go.onclick=async()=>{
  const code=readCode();if(code===null)return;
  go.disabled=true;
  try{
   await confirmControllerContact(socket);
   if(!go.isConnected||!$<HTMLDialogElement>('#dialog').open||!check.checked||
      state?.mode!=='real'||!state.motion_allowed||!controlled())return;
   closeDialog();
   send({type:'joint_trajectory_play',id:file.id,mode:'real',confirmed:true,unlock_code:code});
  }catch(error){toast(String(error),'error');}
  finally{go.disabled=!check.checked;}
 };
}
function validPoseName(name:string){return !!name&&name.length<=80&&!['__proto__','constructor','prototype'].includes(name);}
function updateStatePanel(){if(!state||tab!='state'||!document.querySelector("#joint-panel-title"))return;const goal=targetVisual(),q=goal?.q||state.q,ee=goal?.ee||state.ee;$('#joint-panel-title').textContent=goal?'目标关节 · 预览':'当前关节状态';$('#ee-panel-title').textContent=(goal?'目标':'当前')+(robot.id==='midi'?'末端参考点':'末端位姿');$('#state-panel-caption').textContent=goal?'显示当前示教目标的各轴角度。':'显示当前反馈的各轴角度。';for(let i=0;i<robot.dof;i++){const output=$('#joint-value-'+(i+1));if(!output)return;output.textContent=angleString(q[i]);}for(let i=0;i<6;i++)$('#ee-'+i).textContent=i<3?ee[i].toFixed(1):angleString(ee[i]);const quat=goal?.quat||state.ee_quat;for(let i=0;i<4;i++){paintText('#ee-quat-'+i,quaternionComponent(quat?.[i]));}feedbackPanel.update(state,angleUnit);$('#diagnostics').textContent=state.real?`固件：${state.real.firmware||'未查询 / 未知'}\n反馈：${state.real.hz?.toFixed(1)||'—'} Hz\n年龄：${state.real.feedback_age_ms??'—'} ms\n温度：${state.real.temperatures.join(' / ')} ℃\n电流：${state.real.currents.join(' / ')} A\n错误：${state.real.error||'无'}`:'未连接真机，不显示模拟温度。';}
function drawChart(){const canvas=$<HTMLCanvasElement>('#joint-chart');if(!canvas)return;const c=canvas.getContext('2d')!;c.clearRect(0,0,320,100);c.strokeStyle='#e1e6ee';for(const y of [20,50,80]){c.beginPath();c.moveTo(0,y);c.lineTo(320,y);c.stroke();}['#3564c0','#7090be','#109b98','#9b861a','#8067b1','#6b8395','#bb7052'].slice(0,robot.dof).forEach((colour,j)=>{c.strokeStyle=colour;c.lineWidth=1.5;c.beginPath();history.forEach((q,i)=>{const x=i*320/100,y=50-q[j]*.24;i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();});}
function addLog(log:any){logs.push(log);if(logs.length>1000)logs.shift();if(tab=='logs'){appendLog(log);const list=$('#log-list');if(list.childElementCount>1000)list.firstElementChild?.remove();const panel=$('#panel');panel.scrollTop=panel.scrollHeight;}}
function appendLog(log:any){const row=document.createElement('div');row.className='log-entry '+log.level;const time=document.createElement('time');time.textContent=new Date(log.t*1000).toLocaleTimeString();const p=document.createElement('p');p.textContent=log.msg;row.append(time,p);$('#log-list').append(row);}
function recordPose(){if(!state)return;if(!controlled()){toast('只读窗口不能修改工程。');return;}exitPoseReference();if(teachingTarget&&!validTarget()&&!state.vision){toast('当前目标尚未求解成功，请继续调整或等待。');return;}const actualSource=!teachingTarget&&state.mode==='observe';
 if(actualSource&&(!fresh(state.real?.feedback_age_ms)||gripperReading(state.real,currentProtocol()?.protocol==='V3').width===null||(state.comparison?.outside_software_limits??state.comparison?.outside_urdf)?.length)){
  toast('记录姿态需要在限位内的关节角和新鲜的毫米开度反馈。','error');return;
 }
 const sources:Array<[string,any]>=[];
 if(state.vision)sources.push(['sim',state.sim]);
 if(teachingTarget&&validTarget())sources.push(['target',{q:[...teachingTarget.q],gripper:teachingTarget.gripper,connected:true}]);
 if(state.real?.connected)sources.push(['real',state.real]);
 if(!state.vision)sources.push(['sim',state.sim]);
 if(!sources.length){toast('没有可记录的反馈。');return;}
 const sourceLabel=(k:string)=>k==='target'?'目标（虚影）':k==='real'?'真机反馈':state?.vision?'MuJoCo 当前反馈':'仿真';
 const picker=sources.length>1?`<label class="form-field">来源<select id="pose-source">${sources.map(([k])=>`<option value="${k}">${sourceLabel(k)}</option>`).join('')}</select></label>`:'';
 openDialog('记录姿态',`<p>选择来源后保存全部关节角度与夹爪开度。</p>${picker}<label class="form-field">姿态名称<input id="pose-name" value="姿态 ${Object.keys(project.poses).length+1}" maxlength="80"></label><div class="dialog-actions"><button id="save-pose" class="primary">保存姿态</button></div>`);
 $('#save-pose').onclick=()=>{const key=$<HTMLSelectElement>('#pose-source')?.value||sources[0][0];const s=sources.find(([k])=>k===key)?.[1]||sources[0][1];const name=$<HTMLInputElement>('#pose-name').value.trim();if(!validPoseName(name)){toast('请输入有效名称。');return;}if(project.poses[name]){toast('名称已存在，请换一个名称。');return;}project.poses[name]={q:[...s.q],gripper:s.gripper};selectedPose=name;closeDialog();viewer.poses(project.poses);void poseLibrary.ensure(name);changed();saveLocal();switchTab('poses');};}
function manualPose(){if(!controlled()){toast('只读窗口不能修改工程。');return;}openDialog('输入姿态',`<label class="form-field">名称<input id="manual-name" value="自定义姿态"></label><div class="manual-grid">${robot.home_q.map((v,i)=>`<label>J${i+1} (${angleLabel()})<input type="number" id="manual-q${i}" value="${angleDisplay(v)}" step=".1" min="${angleDisplay(config.limits[i][0])}" max="${angleDisplay(config.limits[i][1])}"></label>`).join('')}</div><label class="form-field">夹爪开度 (mm)<input id="manual-grip" type="number" min="0" max="${config.settings.gripper_max}" value="${Math.min(35,config.settings.gripper_max)}"></label><div class="dialog-actions"><button id="manual-save" class="primary">保存姿态</button></div>`);$('#manual-save').onclick=()=>{const name=$<HTMLInputElement>('#manual-name').value.trim(),q=jointNumbers().map(n=>n-1).map(i=>angleDegrees(Number($<HTMLInputElement>('#manual-q'+i).value))),gripper=Number($<HTMLInputElement>('#manual-grip').value);if(!validPoseName(name)||project.poses[name]||q.some((v,i)=>!Number.isFinite(v)||v<config.limits[i][0]||v>config.limits[i][1])||!Number.isFinite(gripper)||gripper<0||gripper>config.settings.gripper_max){toast('检查名称、关节限位和夹爪开度。','error');return;}project.poses[name]={q,gripper};selectedPose=name;closeDialog();viewer.poses(project.poses);void poseLibrary.ensure(name);saveLocal();renderTab();};}
function addSequence(names:string[]){try{const p=currentProject();p.program.push(...names.map(pose=>({op:'movej',pose})));delete p.workspace;loadProject(p);toast('姿态运动已添加到程序末尾。');}catch(e){toast(String(e),'error');}}
function renameLibraryPose(oldName:string,newName:string){
 const wasBrowsing=poseLibrary.reference?.key===oldName;
 const poses=Object.fromEntries(Object.entries(project.poses).map(([key,pose])=>[key===oldName?newName:key,pose]));
 // Keep block IDs, layout and unfinished inputs when renaming a library entry.
 // Replace only pose references, not variable names, print strings or arbitrary text.
 const next={...project,poses,workspace:editor.serialize()};
 const rewrite=(node:any)=>{
  if(!node||typeof node!=='object')return;
  if(node.fields?.POSE===oldName)node.fields.POSE=newName;
  if(node.type==='p_record'&&node.fields?.NAME===oldName)node.fields.NAME=newName;
  if(node.pose===oldName)node.pose=newName;
  if(node.pose_ref===oldName)node.pose_ref=newName;
  if(node.op==='record'&&node.name===oldName)node.name=newName;
  for(const value of Object.values(node))rewrite(value);
 };
 next.program=structuredClone(project.program);next.functions=structuredClone(project.functions||{});
 rewrite(next.workspace);rewrite(next.program);rewrite(next.functions);
 loadProject(next);selectedPose=newName;if(wasBrowsing)showPoseReference(project.poses[newName],newName,newName);
}
function poseAction(action:string,name:string){if(action==='preview'||action==='move'){if(project.poses[name])showPoseReference(project.poses[name],name,name);return;}if(!controlled()){toast('只读窗口不能修改工程。');return;}if(action=='up'||action=='down'){const keys=Object.keys(project.poses),i=keys.indexOf(name),j=i+(action=='up'?-1:1);if(j>=0&&j<keys.length){[keys[i],keys[j]]=[keys[j],keys[i]];project.poses=Object.fromEntries(keys.map(k=>[k,project.poses[k]]));saveLocal();renderTab();}return;}if(action=='block'){exitPoseReference();addSequence([name]);}else if(action=='delete')confirmAction('删除姿态',`删除“${esc(name)}”后，引用它的积木需要重新选择姿态。`,'删除姿态',()=>{if(poseLibrary.reference?.key===name)exitPoseReference();if(selectedPose===name)selectedPose=null;delete project.poses[name];viewer.poses(project.poses);changed();saveLocal();renderTab();});else{openDialog('重命名姿态',`<input id="rename-value" value="${esc(name)}" maxlength="80"><div class="dialog-actions"><button id="rename-save" class="primary">保存名称</button></div>`);$('#rename-save').onclick=()=>{const newName=$<HTMLInputElement>('#rename-value').value.trim();if(!validPoseName(newName)||project.poses[newName]){toast('名称无效或已存在。');return;}renameLibraryPose(name,newName);closeDialog();};}}
async function readExample(file:string){
 const lab=labs.find(l=>l.file===file);
 return lab?structuredClone(lab):await(await api('/api/examples/'+encodeURIComponent(file))).json();
}
function openPractice(p:Project,file:string){
 loadProject(p);
 if(robot.id!=='midi'&&file.endsWith('08-grasp.piper.json')&&project.name===p.name){
  switchTab('vision');
  if(!local)visionWorkcell.showGrasp();
  if(local)local.showLesson('grasp');
  else $('#open-browser-physics').onclick=async()=>{await enterBrowser();local?.showLesson('grasp');};
 }else switchTab('state');
}
async function showExamples(){try{const items=await(await api('/api/examples')).json();const examples=library(items,labs);openDialog('示例库 · 从第一步到完整任务',`<p class="muted">${robot.id==='piper'?'配套实验请使用浏览器 MuJoCo 桌面工位，运行前重置，结果见日志。':robot.id!=='midi'?'视觉实验请使用浏览器或原生 MuJoCo 桌面工位。三色分拣先重置到标准摆位。':'配套实验请使用普通仿真，视觉练习使用示例数据，结果见日志。'}</p><div class="example-grid">${examples.map((e:any,i:number)=>`<button class="example-card" data-example="${esc(e.file)}"><div class="example-art">${e.preview?`<img src="${esc(e.preview)}" alt="${esc(e.name)} 运动预览">`:icon(['bot','hand','move','map-pinned','package','square','circle','layers-3','blocks','music-2','git-branch'][i%11])}<span class="example-number">${String(robot.id==='piper'&&i>=5?i+2:i+1).padStart(2,'0')}</span></div><div class="example-content"><small>${'★'.repeat(e.level)} · ${e.duration?Math.round(e.duration)+' 秒':'有限程序'}</small><h3>${esc(e.name)}</h3><p>${esc(e.description)}</p><span>打开示例 ${icon('book-open')}</span></div></button>`).join('')}</div>`);document.querySelectorAll<HTMLElement>('[data-example]').forEach(b=>b.onclick=async()=>{const p=await readExample(b.dataset.example!);closeDialog();openPractice(p,b.dataset.example!);});}catch(e){toast(String(e),'error');}}
async function projectWithPoseImages(){
 const source=currentProject();await poseLibrary.ensureAll();const snapshot=await poseLibrary.prepareSnapshot(source);local?.pack(snapshot);compactProjectJSON(snapshot);saveLocal();return snapshot;
}
async function fileMenu(){
 openDialog('工程文件',`<div class="file-actions"><button id="new-project">${icon('file-plus')} 新建空白工程</button><button id="download-project">${icon('download')} 下载 .piper.json</button><button id="open-project">${icon('upload')} 打开本地工程</button><button id="save-server">${icon('hard-drive')} 保存到 projects/</button><button id="save-example">${icon('library-big')} 另存为示例</button></div><h3>此电脑上的工程</h3><div id="server-projects">正在读取…</div>`);
 $('#download-project').onclick=async()=>{
  const button=$<HTMLButtonElement>('#download-project');button.disabled=true;
  try{const snapshot=await projectWithPoseImages();download(snapshot.name+'.piper.json',compactProjectJSON(snapshot));}
  catch(error){toast(String(error),'error');}finally{button.disabled=false;}
 };
 $<HTMLButtonElement>('#new-project').disabled=!controlled()||!!state&&['running','paused'].includes(state.run.status);
 $('#new-project').onclick=()=>confirmAction('新建空白工程','当前工作区将替换为空白工程。原工程如需保留，请先保存。','新建',()=>loadProject({schema:1,name:'新工程',robot_id:robot.id,poses:{},program:[]}));
 $('#open-project').onclick=()=>$<HTMLInputElement>('#import-file').click();
 const save=async(folder:string)=>{
  const button=$<HTMLButtonElement>(folder==='projects'?'#save-server':'#save-example');button.disabled=true;
  try{const snapshot=await projectWithPoseImages();const result=await(await api('/api/'+folder+'/'+encodeURIComponent(snapshot.name),'POST',snapshot)).json();toast('已保存 '+result.saved);closeDialog();}
  catch(error){toast(String(error),'error');}finally{button.disabled=false;}
 };
 $('#save-server').onclick=()=>save('projects');$('#save-example').onclick=()=>save('examples');
 try{const projects=await(await api('/api/projects')).json();$('#server-projects').innerHTML=projects.map((p:any)=>`<button class="server-file" data-file="${esc(p.file)}">${icon('file-json')} ${esc(p.name)}</button>`).join('')||'<p class="muted">尚未保存工程。点击上方按钮保存到此电脑。</p>';document.querySelectorAll<HTMLElement>('[data-file]').forEach(b=>b.onclick=async()=>{const p=await(await api('/api/projects/'+encodeURIComponent(b.dataset.file!))).json();closeDialog();loadProject(p);});refreshIcons();}
 catch(error){$('#server-projects').textContent=String(error);}
}
function connectionDetails(connection:any){
 const c=connection||{},running=c.runtime||{},profile=c.profile||{};
 const configured=String(c.configured_interface||''),active=String(running.interface||'');
 const binding=Object.entries(c.match||{}).filter(([,value])=>value!==null&&value!=='').map(([key,value])=>`${key} = ${value}`).join(' · ');
 const runtimeName=config.robots?.find((item:RobotProfile)=>item.id===running.robot_id)?.name||running.robot_id||robot.name;
 const mode=running.hardware_requested?`${runtimeName} · ${running.mode==='real'?'真机执行模式':'已请求硬件接收'}`:'仿真运行';
 const profileStatus=profile.error?String(profile.error):profile.exists?(profile.commissioned?'配置已标记验收':'待现场验收'):'待创建验收配置';
 const commands=c.bound
  ?[`./can_check.sh --robot ${robot.id}`,`./can_up.sh --robot ${robot.id}`,`./can_up.sh --robot ${robot.id} --apply`,`./start.sh --robot ${robot.id} --hardware`]
  :['./can_list.sh',`./can_bind.sh --robot ${robot.id} --help`];
 const override=running.hardware_requested&&running.robot_id===robot.id&&configured&&active&&configured!==active;
 return `${c.error?`<p class="connection-error">${esc(c.error)}</p>`:''}<div class="connection-summary"><dl><div><dt>配置接口</dt><dd id="connection-configured-interface">${esc(configured||'待绑定')}</dd></div><div><dt>总线速率</dt><dd>${esc(c.bitrate?`${Number(c.bitrate).toLocaleString()} bit/s`:'—')}</dd></div><div><dt>当前启动</dt><dd>${esc(mode)}</dd></div><div><dt>实际接口</dt><dd id="connection-runtime-interface">${esc(running.hardware_requested?active||'—':'—')}</dd></div><div class="connection-wide"><dt>绑定设备</dt><dd id="connection-identity">${esc(binding||'运行 can_list.sh，确认 USB-CAN 后保存绑定。')}</dd></div><div class="connection-wide"><dt>验收配置</dt><dd>${esc(c.hardware_profile||`config/hardware/${robot.id}.json`)}<small>${esc(profileStatus)}</small></dd></div>${running.hardware_requested&&running.profile?`<div class="connection-wide"><dt>启动配置</dt><dd>${esc(running.profile)}</dd></div>`:''}</dl>${override?`<p class="connection-notice">本次实际接口由 --can 指定为 ${esc(active)}。</p>`:''}</div><details class="connection-commands"><summary>终端准备与检查</summary><p>${c.bound?'在项目目录运行。can_up.sh 先预览，添加 --apply 后才配置接口。启动命令打开硬件接收。':'在项目目录运行 can_list.sh，确认设备身份，再按绑定帮助填写实际接口。'}</p><pre>${commands.map(esc).join('\n')}</pre></details>`;
}
async function refreshConnectionDetails(){
 const target=document.querySelector<HTMLElement>('#connection-details');if(!target)return;
 try{
  const next=await(await api('/api/config')).json();
  if(!target.isConnected||next.robot?.id!==robot.id)return;
  config.connection=next.connection;target.innerHTML=connectionDetails(next.connection);
 }catch(error){if(target.isConnected)target.innerHTML=`<p class="connection-error">连接配置读取失败。${esc(String(error))}</p>`;}
}
function settingsDialog(){const s=config.settings;openDialog('设置',`<section class="connection-settings" aria-labelledby="connection-heading"><div class="connection-heading"><h3 id="connection-heading">设备连接 · ${esc(robot.name)}</h3>${nativeRoleEntry(robot.id)}<button id="connection-refresh" type="button">刷新连接配置</button></div><div id="connection-details">${connectionDetails(config.connection)}</div></section><h3>运动与工作空间</h3><p class="muted">这里保存本机参数；修改后需重新预演。 工作空间和桌面高度约束 TCP。</p><div class="settings-grid">${[['max_velocity','仿真关节速度 (°/s)'],['acceleration','仿真加速度 (°/s²)'],['tolerance','到位阈值 (°)'],['arrival_timeout','到位超时 (s)'],['table_z','桌面 Z (mm)'],['gripper_effort',currentStationUnit()==='N'?'夹爪夹持力上限 (N)':'夹爪力度上限 (N·m)'],['gripper_max','夹爪最大开度 (mm)'],['max_runtime','单次总时长上限 (s)']].map(([key,label])=>`<label class="form-field">${label}<input type="number" step="any" id="setting-${key}" data-setting="${key}" value="${s[key]}"></label>`).join('')}</div><label class="form-field">状态与手动输入角度单位<select id="angle-unit"><option value="deg" ${angleUnit=='deg'?'selected':''}>度 (°)</option><option value="rad" ${angleUnit=='rad'?'selected':''}>弧度 (rad)</option></select><small>积木、工程和通信保持度，避免改变现有程序含义。</small></label><h3>工作空间 (mm)</h3><div class="settings-grid">${['workspace_min','workspace_max','tcp_mm'].map((key)=>`<label class="form-field">${key=='workspace_min'?'XYZ 下限':key=='workspace_max'?'XYZ 上限':'TCP 偏移（法兰坐标系）'}<input id="setting-${key}" value="${s[key].join(', ')}"></label>`).join('')}</div><p class="muted">真机执行须完整预演、现场确认及一次网页解锁。</p><div class="dialog-actions"><button id="settings-save" class="primary">保存并重新校验</button></div>`);if(config.station_settings_locked){
 document.querySelectorAll<HTMLInputElement>('[data-setting],#setting-workspace_min,#setting-workspace_max,#setting-tcp_mm').forEach(el=>el.disabled=true);
 }$('#connection-refresh').onclick=()=>void refreshConnectionDetails();void refreshConnectionDetails();$('#settings-save').onclick=()=>{angleUnit=$<HTMLSelectElement>('#angle-unit').value;localStorage.setItem('piper-angle-unit',angleUnit);viewer.angleUnit=angleUnit;if(false){closeDialog();renderTab();return;}const next={...s};document.querySelectorAll<HTMLInputElement>('[data-setting]').forEach(el=>next[el.dataset.setting!]=Number(el.value));for(const key of ['workspace_min','workspace_max','tcp_mm'])next[key]=$<HTMLInputElement>('#setting-'+key).value.split(/[,，\s]+/).filter(Boolean).map(Number);next.require_simulation=true;next.confirm_every_run=true;send({type:'settings',settings:next});closeDialog();renderTab();};}
function onboarding(){openDialog('先预演，再运行',`<div class="onboarding"><div>${icon('blocks')}<h3>拖出动作积木</h3><p>把动作连接到“程序开始”。入门档只显示常用积木。</p></div><div>${icon('box')}<h3>观察幽灵预演</h3><p>蓝色模型显示程序轨迹。完成后可拖动底部时间轴回看。</p></div><div>${icon('octagon-pause')}<h3>认识软件急停</h3><p>右上角按钮、空格或 Esc 均会锁存软件急停；不能代替实体急停。</p></div></div><div class="dialog-actions"><button id="onboarding-done" class="primary">开始使用 ${esc(robot.name)}</button></div>`);$('#dialog').dataset.onboarding='1';$('#onboarding-done').onclick=closeDialog;}

for(const selector of ['#loop','#cycles']){
 $(selector).addEventListener('change',()=>{if(state?.motion_unlocked && controlled())send({type:'motion_lock'});});
}
$('#run').onclick=()=>run();$('#pause').onclick=()=>{if(state?.mode==='real' && state.run.status==='paused')sendProtected({type:'resume'},'继续真机');else send({type:state?.run.status==='paused'?'resume':'pause'});};$('#step').onclick=()=>{if(state&&['running','paused'].includes(state.run.status)){if(state.mode==='real')sendProtected({type:'step'},'真机单步');else send({type:'step'});}else void run(true);};$('#stop').onclick=()=>{playback=false;send({type:'stop'});};
function emergency(){if(state?.estop){confirmAction('解除软件急停',config.connection?.runtime?.motion_allowed?'确认现场安全，输入解锁码后解除锁存。解除后回到空闲。':'确认现场安全后解除。恢复后需重新运行。','解除急停',()=>config.connection?.runtime?.motion_allowed?sendProtected({type:'estop_clear',confirmed:true},'解除急停'):send({type:'estop_clear',confirmed:true}));}else{stopPending=true;stopDeliveryUnknown=socket?.readyState!==WebSocket.OPEN;send({type:'estop'});showEstop(false);}}
$('#dialog-estop').onclick=()=>{if(!state?.estop)emergency();};$('#estop').onclick=emergency;$('#takeover').onclick=()=>confirmAction('接管控制权','接管会停止原窗口正在执行或暂停的程序。','停止并接管',()=>send({type:'takeover',confirmed:true}));
document.querySelectorAll<HTMLElement>('[data-mode]').forEach(b=>b.onclick=()=>{playback=false;send({type:'set_mode',mode:b.dataset.mode});});
document.querySelectorAll<HTMLElement>('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab!));

document.querySelectorAll<HTMLElement>('[data-view]').forEach(b=>b.onclick=()=>viewer.view(b.dataset.view!));
document.querySelector('#courses')?.addEventListener('click',()=>courses(robot,labs,openDialog,file=>{
 const idle=()=>state?.mode==='sim'&&!['running','paused'].includes(state.run.status)&&controlled();
 if(!idle()){toast('请在取得控制权的空闲仿真中打开练习。','error');return;}
 confirmAction('打开课程示例','将替换当前编辑区并自动保存到本机。请先导出需要保留的工程。不会自动运行。','替换并打开',async()=>{
  try{
   const p=await readExample(file);
   if(!idle())throw Error('仿真状态已变化，请重新打开。');
   openPractice(p,file);
  }catch(e){toast(String(e),'error');}
 });
},view=>{
 closeDialog();switchTab('vision');
 if(!local&&view==='grasp')visionWorkcell.showGrasp();
 if(local)local.showLesson(view);
 else $('#open-browser-physics').onclick=async()=>{await enterBrowser();local?.showLesson(view);};
}));
$('#examples').onclick=showExamples;$('#files').onclick=fileMenu;$('#settings').onclick=settingsDialog;
const toggleGizmo=(mode:'combined'|'translate'|'rotate')=>{
 if(!canEditTarget()||viewer.dragging)return;
 if(!teachingTarget){beginTeaching('auto',mode);return;}
 playback=false;
 viewer.setTeachingPreview(null);
 showTeachingGizmo(mode);
};
$('#gizmo-all').onclick=()=>toggleGizmo('combined');
$('#gizmo-translate').onclick=()=>toggleGizmo('translate');
$('#gizmo-space').onchange=()=>viewer.setGizmoSpace($<HTMLSelectElement>('#gizmo-space').value as 'world'|'local');
$('#sync-real').onclick=()=>beginTeaching('real');
$('#record-ghost').onclick=recordPose;
$('#view-model-zero').onclick=()=>{
 if(!controlled()||!state||state.mode==='observe'||state.estop||viewer.dragging||['running','paused'].includes(state.run.status)||teachingPlan?.status==='rehearsing')return;
 exitPoseReference();playback=false;autoRehearse=false;targetStream.clear();viewer.setTeachingPreview(null);
 send({type:'return_zero',mode:state.mode});
};
$('#level').onchange=()=>setLevel($<HTMLSelectElement>('#level').value);
$('#undo').onclick=()=>editor.undo();$('#redo').onclick=()=>editor.undo(true);$('#arrange').onclick=()=>editor.arrange();
$('#json-editor').onclick=()=>{try{const p=currentProject();delete p.workspace;openDialog('键盘编辑工程 JSON',`<p class="muted">可用键盘编辑完整工程，应用后重新生成积木。仅接受受支持的白名单指令。</p><textarea id="json-content" class="json-program-editor" aria-label="工程 JSON">${esc(JSON.stringify(p,null,2))}</textarea><div class="dialog-actions"><button id="json-apply" class="primary">校验并应用到积木</button></div>`);$('#json-apply').onclick=()=>{try{const value=JSON.parse($<HTMLTextAreaElement>('#json-content').value);delete value.workspace;closeDialog();loadProject(value);}catch(e){toast('JSON 无效：'+String(e),'error');}};}catch(e){toast(String(e),'error');}};
$('#search').onclick=()=>{openDialog('搜索积木',`<input id="search-text" placeholder="输入积木文字，如 夹爪"><div class="dialog-actions"><button id="search-go" class="primary">定位积木</button></div>`);$('#search-go').onclick=()=>{const n=editor.search($<HTMLInputElement>('#search-text').value);closeDialog();toast(n?`找到 ${n} 个匹配积木，已定位第一个。`:'工作区中没有匹配积木。');};};
$('#project-title').onclick=()=>{openDialog('重命名工程',`<input id="name-value" value="${esc(project.name)}" maxlength="70"><div class="dialog-actions"><button id="name-save" class="primary">保存名称</button></div>`);$('#name-save').onclick=()=>{const value=$<HTMLInputElement>('#name-value').value.trim();if(value){project.name=value;$('#project-title').innerHTML=esc(value)+icon('chevron-down');saveLocal();closeDialog();refreshIcons();}};};
$('#robot-select').onchange=()=>{const select=$<HTMLSelectElement>('#robot-select'),next=select.value;select.value=robot.id;if(next===robot.id)return;if(!controlled()||['running','paused'].includes(state?.run.status||'')||teachingPlan?.status==='rehearsing'){toast('请先停止执行或预演，再切换机械臂。');return;}saveLocal();if(dirty){toast('当前工程尚未保存，请先下载工程后再切换。','error');return;}select.disabled=true;send({type:'robot_select',robot_id:next});};
$('#theme').onclick=()=>{const dark=document.documentElement.dataset.theme!='dark';document.documentElement.dataset.theme=dark?'dark':'light';viewer.setTheme(dark);editor.setTheme(dark);localStorage.setItem('piper-theme',dark?'dark':'light');};
let paintedSpeed='';
function paintSpeed(){
 const slider=$<HTMLInputElement>('#speed'),real=state?.mode==='real';
 const value=real?(state?.active_sdk_speed??config.sdk_speed??20):(state?.speed??config.settings.speed);
 const key=`${real}|${value}`;
 if(key===paintedSpeed)return;
 paintedSpeed=key;
 slider.min=real?'1':'10';
 slider.max=real?String(config.sdk_speed_max??50):'100';
 slider.value=String(value);
 paintText('#speed-label',real?'SDK 速度':'仿真速度');
 paintText('#speed-value',slider.value+'%');
 slider.title=real?'真机 SDK 速度档。程序中的设置速度积木可切换档位。':'仿真速度倍率';
}
$('#speed').oninput=()=>{
 const value=Number($<HTMLInputElement>('#speed').value);
 paintText('#speed-value',value+'%');
 if(state?.mode==='real'){send({type:'sdk_speed',value});return;}
 if(state&&['running','paused'].includes(state.run.status)){send({type:'speed_override',value:Math.min(1,value/config.settings.speed)});}
 else if(config){send({type:'settings',settings:{...config.settings,speed:value}});}
};
$('#scrub').oninput=()=>{if(!preview||['running','paused'].includes(state?.run.status||'')){return;}exitPoseReference();playback=true;$('#timeline-tip').textContent='程序轨迹回放 · 仅显示';const t=Number($<HTMLInputElement>('#scrub').value)/1000*preview.duration;const frame=preview.trace.find((f:any)=>f.t>=t)||preview.trace.at(-1);if(frame){viewer.setGhost(frame.q,frame.gripper);editor.highlight(frame.block);$('#playhead').style.left=(t/preview.duration*100)+'%';$('#time-label').textContent=t.toFixed(1)+' / '+preview.duration.toFixed(1)+' s';}};
$('#replay').onclick=()=>{if(!preview){toast('完成一次预演后即可回放。');return;}const slider=$<HTMLInputElement>('#scrub');slider.value='0';slider.dispatchEvent(new Event('input'));};
$('#view-options').onclick=()=>{openDialog('三维辅助显示',`<div class="view-settings">${[['grid','地面网格（10 cm）',viewer.grid.visible],['axes','基座坐标轴',viewer.axes.visible],['tcp',robot.id==='midi'?'末端参考坐标轴':'TCP 坐标轴',viewer.tcpAxes.visible],['trail','末端轨迹尾迹',viewer.trailEnabled],['whole','保留整段尾迹',viewer.wholeTrail],['box','工作空间限制盒',viewer.workspaceBox?.visible],['angles','关节角浮标',viewer.jointLabels.visible]].map(([key,label,on])=>`<label class="check-row"><input data-view-setting="${key}" type="checkbox" ${on?'checked':''}>${label}</label>`).join('')}</div>`);document.querySelectorAll<HTMLInputElement>('[data-view-setting]').forEach(el=>el.onchange=()=>{const value=el.checked;switch(el.dataset.viewSetting){case 'grid':viewer.grid.visible=value;break;case 'axes':viewer.axes.visible=value;break;case 'tcp':viewer.tcpAxes.visible=value;break;case 'trail':viewer.trailEnabled=value;if(!value)viewer.clearTrail();break;case 'whole':viewer.wholeTrail=value;break;case 'box':if(viewer.workspaceBox)viewer.workspaceBox.visible=value;break;case 'angles':viewer.jointLabels.visible=value;break;case 'marks':viewer.markerGroup.visible=value;}});};
document.addEventListener('click',e=>{if((e.target as Element)?.closest?.('#native-role-open'))openLinkagePanel({openDialog,api,robotId:robot.id,unlocked:()=>!!state?.motion_unlocked,controlSocket:()=>controlled()?socket:null});});
$('#connection').onclick=()=>{
 const info=currentProtocol();
 openDialog('设备与服务',`<div class="device-status">${icon('cable')}<h3>${state?.real?.connected?'已收到 '+esc(robot.name)+' 实机反馈':'尚未连接真实机械臂'}</h3><p>${config.hardware_requested?'已打开所选机型的 CAN 工位。':'当前使用本地仿真。'}</p><div id="device-protocol"></div><pre>${esc(state?.real?.error||(config.hardware_requested?'等待或查看右栏反馈。':'实机观察可按手册用 ./start.sh --hardware 启动。'))}</pre></div><div class="dialog-actions">${nativeRoleEntry(robot.id)}<button id="reconnect">重新连接网页服务</button><button id="disable-arm" ${!state?.motion_allowed||state.mode!=='real'||!state?.real?.connected?'disabled':''}>失能机械臂</button></div>`);
 renderProtocol(document.querySelector('#device-protocol'),info);
 $('#reconnect').onclick=()=>{closeDialog();socket.close();};
 $('#disable-arm').onclick=()=>confirmAction('扶住机械臂后失能','失能后可能因重力下落。请先扶住机械臂或确认它已可靠支撑。','确认支撑并失能',()=>sendProtected({type:'disable',confirmed:true},'失能'));
};
$('#import-file').onchange=async e=>{const input=e.target as HTMLInputElement,file=input.files?.[0];if(!file)return;if(file.size>MAX_PROJECT_FILE_BYTES){toast('工程文件超过 16 MiB。','error');input.value='';return;}try{const p=JSON.parse(await file.text());closeDialog();loadProject(p);}catch(err){toast('无法打开工程：'+String(err),'error');}finally{input.value='';}};
for(const pane of ['editor','viewer'])$('#'+pane+'-max').onclick=()=>{document.body.classList.toggle('maximize-'+pane);editor.resize();viewer.resize();};
document.querySelectorAll<HTMLElement>('[data-resize]').forEach(handle=>{handle.tabIndex=0;handle.setAttribute('role','separator');handle.setAttribute('aria-label','调整栏宽：左右方向键，Enter 恢复');handle.onkeydown=e=>{if(e.key=='Enter'){handle.dispatchEvent(new MouseEvent('dblclick'));return;}if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const which=handle.dataset.resize!,pane=which=='editor'?$('.editor-pane'):$('.viewer-pane');const percent=pane.getBoundingClientRect().width/$('.workbench').clientWidth*100+(e.key=='ArrowRight'?2:-2);document.documentElement.style.setProperty('--'+which+'-width',Math.max(23,Math.min(55,percent))+'%');editor.resize();}};handle.ondblclick=()=>{document.documentElement.style.removeProperty('--editor-width');document.documentElement.style.removeProperty('--viewer-width');editor.resize();};handle.onpointerdown=e=>{const which=handle.dataset.resize!,start=e.clientX;const initial=(which=='editor'?$('.editor-pane'):$('.viewer-pane')).getBoundingClientRect().width;handle.setPointerCapture(e.pointerId);handle.onpointermove=ev=>{const percent=(initial+ev.clientX-start)/$('.workbench').clientWidth*100;document.documentElement.style.setProperty('--'+which+'-width',Math.max(23,Math.min(55,percent))+'%');editor.resize();};handle.onpointerup=()=>handle.onpointermove=null;};});
window.addEventListener('keydown',e=>{
 const factory=document.getElementById('parcel-lab');
 if(factory){
  if(e.key==='Escape'||e.code==='Space'&&!(e.target instanceof HTMLInputElement)){
   e.preventDefault();
   const btn=factory.querySelector<HTMLButtonElement>('[data-act=pause]');
   if(btn?.textContent==='暂停仿真')btn.click();
  }
  return;
 }
 const editing=['INPUT','TEXTAREA','SELECT'].includes((e.target as HTMLElement).tagName)||(e.target as HTMLElement).isContentEditable;if(e.key==='Escape'&&$<HTMLDialogElement>('#dialog').open&&$('#dialog').dataset.onboarding==='1')closeDialog();if((e.code=='Space'&&!editing)||e.key=='Escape'){e.preventDefault();if(!state?.estop)emergency();return;}if(e.key=='Enter'&&e.target instanceof HTMLInputElement&&e.target.type=='checkbox'){e.preventDefault();e.target.checked=!e.target.checked;e.target.dispatchEvent(new Event('change',{bubbles:true}));return;}if((e.target as HTMLElement).closest('#ai-workspace')){if(e.key==='F5'&&e.shiftKey){e.preventDefault();send({type:'stop'});return;}if(['F5','F6','F10'].includes(e.key))e.preventDefault();return;}if(e.key=='F5'){e.preventDefault();e.shiftKey?send({type:'stop'}):void run();}else if(e.key=='F6'){e.preventDefault();$('#pause').click();}else if(e.key=='F10'){e.preventDefault();$('#step').click();}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=='k'){e.preventDefault();$('#search').click();}else if(!editing&&e.key.toLowerCase()=='r'){recordPose();}else if(!editing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&['w','e'].includes(e.key.toLowerCase())){toggleGizmo(e.key.toLowerCase()=='w'?'translate':'rotate');}},true);
window.addEventListener('piper-run-from',e=>run(false,(e as CustomEvent).detail));
window.addEventListener('beforeunload',()=>saveLocal());setInterval(()=>{if(dirty)saveLocal();},10000);
let aiPreviousProject:Project|null=null;
const aiRecoveryKey=storageKey+'-before-ai';
try{
 const stored=JSON.parse(localStorage.getItem(aiRecoveryKey)||'null');
 if(stored?.schema===1&&(stored.robot_id||'piper')===robot.id&&Array.isArray(stored.program)&&stored.poses)aiPreviousProject=stored;
}catch{}
function aiAvailable(){
 return ready&&controlled()&&socket?.readyState===WebSocket.OPEN&&!state?.estop&&!['running','paused'].includes(state?.run.status||'')&&teachingPlan?.status!=='rehearsing';
}
function aiContextToken(){return JSON.stringify([robot.id,client,owner,config.settings]);}
function aiProject(){
 const p=projectWithoutPoseImages(currentProject());delete p.workspace;return p;
}
function aiSemantics(value:any):any{
 if(Array.isArray(value))return value.map(aiSemantics);
 if(!value||typeof value!=='object')return value;
 const data={...value};if(typeof data.op==='string')delete data.id;
 if(data.op==='if'&&data.else===undefined)data.else=[];
 if(['repeat','while','for'].includes(data.op)&&data.body===undefined)data.body=[];
 if(data.op==='while'&&data.until===undefined)data.until=false;
 if(data.op==='wait_until'&&data.timeout===undefined)data.timeout=10;
 if(['shift','rotate'].includes(data.op)&&data.frame===undefined)data.frame='base';
 if(data.op==='rotate'&&data.axis===undefined&&!data.quat)data.axis='z';
 if((data.pose_ref||data.op==='linear_pose')&&Array.isArray(data.offset)&&data.offset.every((n:any)=>n===0))delete data.offset;
 return Object.fromEntries(Object.keys(data).sort().map(key=>[key,aiSemantics(data[key])]));
}
function aiProgramIdentity(p:Project){return JSON.stringify(aiSemantics({robot_id:p.robot_id||'piper',...(p.robot_id==='piper_x'&&hasGripper(p)?{gripper_effort_unit:projectUnit(p,robot.id,currentStationUnit())}:{}),program:p.program,poses:projectWithoutPoseImages(p).poses,functions:p.functions||{}}));}
async function applyAiAndSimulate(candidate:Project,signal:AbortSignal){
 if(signal.aborted)throw new DOMException('已取消应用。','AbortError');
 if(!aiAvailable())throw new Error('控制权或运行状态已变化，请停止后重新生成。');
 const before=structuredClone(currentProject()),identity=aiProgramIdentity(candidate),station=aiContextToken();
 let installed=false;
 const rollback=()=>{if(installed)loadProject(before);};
 try{
  if(state?.mode!=='sim'){
   send({type:'set_mode',mode:'sim'});
   const deadline=performance.now()+6000;
   while(state?.mode!=='sim'){
    if(signal.aborted)throw new DOMException('已取消应用。','AbortError');
    if(!aiAvailable()||aiContextToken()!==station)throw new Error('切换到仿真前，状态或控制权已变化。');
    if(performance.now()>deadline)throw new Error('未能切换到仿真，请核对连接后重试。');
    await new Promise(resolve=>setTimeout(resolve,50));
   }
  }
  if(signal.aborted)throw new DOMException('已取消应用。','AbortError');
  if(!aiAvailable()||aiContextToken()!==station||aiProgramIdentity(currentProject())!==aiProgramIdentity(before))throw new Error('应用前工程或控制权已变化，请重新生成。');
  installed=true;
  loadProject({...candidate,robot_id:robot.id,workspace:undefined});
  if(aiProgramIdentity(currentProject())!==identity)throw new Error('积木转换改变了生成程序，已恢复原工程。');
  aiPreviousProject=before;
  try{localStorage.setItem(aiRecoveryKey,JSON.stringify(projectWithoutPoseImages(before)));}
  catch{toast('恢复点暂存于本页，刷新前可下载工程保留。');}
  const simulationStarted=new Promise<void>((resolve,reject)=>{
   const activeSocket=socket;
   const finish=(error?:Error)=>{clearTimeout(timer);activeSocket.removeEventListener('message',message);activeSocket.removeEventListener('close',closed);signal.removeEventListener('abort',canceled);error?reject(error):resolve();};
   const message=(event:MessageEvent)=>{
    const response=JSON.parse(event.data);
    if(response.type==='error')finish(new Error(response.msg||'仿真未启动。'));
    if(response.type==='run'&&['running','completed'].includes(response.status))finish();
   };
   const closed=()=>finish(new Error('连接已断开，仿真未启动。'));
   const canceled=()=>{if(socket===activeSocket&&controlled())send({type:'stop'});finish(new DOMException('已取消应用。','AbortError'));};
   const timer=window.setTimeout(()=>finish(new Error('等待仿真启动超时，请核对运行状态。')),20000);
   activeSocket.addEventListener('message',message);activeSocket.addEventListener('close',closed);signal.addEventListener('abort',canceled,{once:true});
  });
  void run();
  await simulationStarted;
 }catch(error){
  if(signal.aborted&&controlled()){const end=performance.now()+2000;while(['running','paused'].includes(state?.run.status||'')&&performance.now()<end)await new Promise(resolve=>setTimeout(resolve,50));}
  rollback();throw error;
 }
}
new AIProgramming({
 request:async(path,data,signal)=>(await api(path,data===undefined?'GET':'POST',data,signal)).json(),
 getProject:aiProject,contextToken:aiContextToken,available:aiAvailable,
 resizeEditor:()=>editor.resize(),notify:toast,applyAndSimulate:applyAiAndSimulate,
 canRestore:()=>!!aiPreviousProject,
 restore:()=>{if(!aiAvailable())throw new Error('请先停止执行。');if(aiPreviousProject){const original=aiPreviousProject;loadProject(original);aiPreviousProject=null;localStorage.removeItem(aiRecoveryKey);}},
});
async function init(){try{
 editor.limits=config.limits;viewer.setJointLimits(config.limits);viewer.tcp=config.settings.tcp_mm.map((v:number)=>v/1000);viewer.setWorkspace(config.settings.workspace_min,config.settings.workspace_max,config.settings.table_z);
 const theme=localStorage.getItem('piper-theme')||'light';document.documentElement.dataset.theme=theme;viewer.setTheme(theme=='dark');editor.setTheme(theme=='dark');connect();
 const fallback:Project=robot.id==='piper'?await(await api('/api/examples/12-mujoco-sort.piper.json')).json():{schema:1,robot_id:robot.id,name:'Hello '+robot.name,poses:{},program:[{op:'enable'},{op:'speed',value:30},{op:'joint',joint:robot.dof,angle:robot.home_q[robot.dof-1]+5},{op:'joint',joint:robot.dof,angle:robot.home_q[robot.dof-1]}]};
 let initial=fallback;const saved=localStorage.getItem(storageKey);if(saved){try{initial=JSON.parse(saved);}catch{toast('本机工程格式损坏，已打开初始工程。','error');}}
 ready=true;if(isRetiredGraspLesson(initial)){
  retiredAutosave=saved;
  loadProject(fallback,false);
  toast('本机保存的抓放实验已停用。已保留原工程的本机数据。','error');
 }else loadProject(initial);maybeStartDirectTarget();viewer.angleUnit=angleUnit;performance.mark('piper-app-ready');paintSpeed();if(!localStorage.getItem('piper-onboarded'))onboarding();
}catch(e){toast('初始化失败：'+String(e),'error');$('#connection-text').textContent='初始化失败，请查看日志';}}

void init();

}
void bootstrap().catch(error=>{document.querySelector('#app')!.textContent='加载机械臂工作区失败：'+String(error);});
