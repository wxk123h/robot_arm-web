import type {RobotProfile,State,EffortUnit,ProtocolInfo} from './types';
import {fresh,gripperReading,protocolSummary,renderProtocol} from './station-status';

type Context={
  state:()=>State|undefined; robot:()=>RobotProfile; settings:()=>{gripper_effort:number;gripper_effort_default?:number|null}; widthLimits:()=>[number,number];
  controlled:()=>boolean; hardwareConfigured:()=>boolean; commandUnit:()=>EffortUnit; protocol:()=>ProtocolInfo|null; send:(message:Record<string,unknown>)=>void; notify:(message:string,level?:string)=>void;
};
const format=(v:unknown,digits=1)=>typeof v==='number'&&Number.isFinite(v)?v.toFixed(digits):'—';
const sources:Record<string,string>={teaching:'示教目标',sim_command:'仿真执行目标',real_command:'真机执行目标',simulation:'仿真姿态'};

export class FeedbackPanel{
 private root:HTMLElement|null=null;
 private width:number|null=null;
 private effort:number|null=null;
 private pendingMove?:number;
 private lastUnit:EffortUnit|null=null;
 private robotId='';
 private elements=new Map<string,HTMLElement>();
 constructor(private ctx:Context){}

 mount(root:HTMLElement){
  this.cancelPending();
  this.root=root;this.elements.clear();
  const robot=this.ctx.robot(),state=this.ctx.state(),settings=this.ctx.settings();
  const [minWidth,maxWidth]=this.ctx.widthLimits();
  const maxEffort=state?.direct_gripper_effort_max??settings.gripper_effort;
  const defaultEffort=state?.direct_gripper_effort_default??settings.gripper_effort_default??settings.gripper_effort;
  if(this.robotId!==robot.id){this.robotId=robot.id;this.width=null;this.effort=null;}
  const unit=this.ctx.commandUnit();
  if(this.lastUnit!==unit){this.effort=null;this.lastUnit=unit;}
  const initial=state?.mode==='real'||state?.mode==='observe'?state.real:state?.sim;
  const initialWidth=this.width!==null&&Number.isFinite(this.width)?this.width:gripperReading(initial).width??35;
  this.width=Math.max(minWidth,Math.min(initialWidth,maxWidth));this.effort=Math.min(this.effort??defaultEffort,maxEffort);
  root.innerHTML=`<details id="station-protocol-card" class="device-card hidden" open><summary>固件与协议<span data-f="protocol-label"></span></summary><div id="station-protocol-details"></div></details><details class="device-card jaw" open><summary>夹爪控制<span data-f="jaw-source">—</span></summary>
   <div class="jaw-telemetry"><div><small>当前开度</small><b id="gripper-value" data-f="width">—</b> mm</div><div data-f="angle-row" class="hidden"><small>实测角度</small><b data-f="angle">—</b> °</div><div><small data-f="effort-name">力度反馈</small><b data-f="effort">—</b> <span data-f="feedback-unit"></span></div></div>
   <div class="jaw-health" data-f="health"></div><div class="jaw-aux" data-f="jaw-compare"></div>
   <div class="jaw-fields"><label>目标开度 (mm)<input id="jaw-width" type="number" min="${minWidth}" max="${maxWidth}" step="0.1" value="${this.width}"></label>
   <label><span data-f="command-label">${unit==='N'?'夹持力':'夹爪扭矩'} (${unit})</span><input id="jaw-effort" type="number" min="0" max="${maxEffort}" step="any" value="${this.effort}"></label></div>
   <input id="jaw-slider" type="range" aria-label="目标夹爪开度" min="${minWidth}" max="${maxWidth}" step="0.1" value="${this.width}">
   <div class="jaw-actions"><button id="jaw-close" type="button">合拢</button><button id="jaw-open" type="button">张开</button></div></details>
   <details class="device-card feedback-compare" ${this.ctx.hardwareConfigured()?'open':''}><summary>目标与反馈<span data-f="compare-source">—</span></summary>
   <p data-f="compare-name" class="panel-caption"></p><table><thead><tr><th>关节</th><th>目标</th><th>反馈</th><th>目标 − 反馈</th></tr></thead>
   <tbody>${robot.joint_names.map((_,i)=>`<tr><th>J${i+1}</th><td data-f="goal-${i}">—</td><td data-f="meas-${i}">—</td><td data-f="delta-${i}">—</td></tr>`).join('')}</tbody></table>
   <p data-f="limits" class="joint-limit-warning hidden" role="status"></p><p data-f="tcp" class="feedback-numbers"></p><p data-f="flange" class="panel-caption"></p></details>`;
  for(const node of Array.from(root.querySelectorAll<HTMLElement>('[data-f]')))this.elements.set(node.dataset.f!,node);
  const input=root.querySelector<HTMLInputElement>('#jaw-width')!,slider=root.querySelector<HTMLInputElement>('#jaw-slider')!,power=root.querySelector<HTMLInputElement>('#jaw-effort')!;
  const setWidth=(v:number)=>{this.width=v;input.value=String(v);slider.value=String(v);};
  const move=(mode:string|undefined)=>{
   this.cancelPending();
   const state=this.ctx.state();
   if(!state?.direct_gripper_available||!root.isConnected||slider.disabled||!this.ctx.controlled()||mode!==state.mode||state.mode==='observe')return;
   if(!input.reportValidity()||!power.reportValidity()||!Number.isFinite(input.valueAsNumber)||!Number.isFinite(power.valueAsNumber)){
    this.ctx.notify('请填写当前工位范围内的开度和力度。','error');return;
   }
   this.ctx.send({type:'gripper_move',mode:state.mode,width:input.valueAsNumber,effort:power.valueAsNumber});
  };
  input.oninput=()=>{this.width=input.valueAsNumber;if(Number.isFinite(this.width))slider.value=input.value;};
  input.onchange=()=>move(this.ctx.state()?.mode);
  slider.oninput=()=>{
   setWidth(slider.valueAsNumber);
   if(this.pendingMove===undefined){
    const mode=this.ctx.state()?.mode;
    this.pendingMove=window.setTimeout(()=>move(mode),50);
   }
  };
  slider.onchange=()=>move(this.ctx.state()?.mode);
  power.oninput=()=>{this.effort=power.valueAsNumber;};
  root.querySelector<HTMLButtonElement>('#jaw-close')!.onclick=()=>{setWidth(minWidth);move(this.ctx.state()?.mode);};
  root.querySelector<HTMLButtonElement>('#jaw-open')!.onclick=()=>{setWidth(maxWidth);move(this.ctx.state()?.mode);};
 }

 cancelPending(){
  if(this.pendingMove!==undefined)clearTimeout(this.pendingMove);
  this.pendingMove=undefined;
 }

 private text(key:string,value:string){const node=this.elements.get(key);if(node&&node.textContent!==value)node.textContent=value;}
 update(state:State,angleUnit:string){
  if(!this.root?.isConnected)return;
  const real=state.real,sim=state.sim,sample=state.mode==='sim'?sim:real,isReal=state.mode!=='sim';
  const unit=this.ctx.commandUnit(),protocol=this.ctx.protocol();
  const previous=this.lastUnit;this.lastUnit=unit;
  const power=this.root.querySelector<HTMLInputElement>('#jaw-effort')!;
  const settings=this.ctx.settings();
  const defaultEffort=state.direct_gripper_effort_default??settings.gripper_effort_default??settings.gripper_effort;
  const maxEffort=String(state.direct_gripper_effort_max??settings.gripper_effort);
  if(previous!==unit||power.max!==maxEffort){
   this.cancelPending();
   power.max=maxEffort;
   this.effort=defaultEffort;
   power.value=String(defaultEffort);
  }
  this.text('command-label',(unit==='N'?'夹持力':'夹爪扭矩')+' ('+unit+')');
  const read=gripperReading(sample,isReal&&protocol?.protocol==='V3');
  const observed=gripperReading(real,protocol?.protocol==='V3');
  this.text('jaw-source',isReal?'真机反馈':'仿真反馈');
  this.text('width',format(read.width));this.text('angle',format(read.angle));
  this.elements.get('angle-row')!.classList.toggle('hidden',read.mode!=='angle');
  this.text('effort-name',read.unit==='N'?'夹持力反馈':read.unit==='N·m'?'扭矩反馈':'力度反馈');
  this.text('effort',read.unit?format(read.effort,3):'—');this.text('feedback-unit',read.unit||'');
  const modeText=read.mode==='angle'?'角度模式 · 毫米开度未知':read.mode==='unknown'?'未知夹爪模式':read.mode==='width'?'行程模式':'等待模式反馈';
  const quality=!read.current?'等待新鲜反馈':[
   sample.gripper_fault?'夹爪故障':sample.gripper_enabled==null?'使能状态未知':sample.gripper_enabled?'夹爪已使能':'夹爪未使能',
   format(read.age,0)+' ms',Number.isInteger(sample.gripper_status_code)?'状态 0x'+sample.gripper_status_code.toString(16).toUpperCase().padStart(2,'0'):''
  ].filter(Boolean).join(' · ');
  this.text('health',!state.direct_gripper_available?'当前后台版本不支持拖拽，请重启网页服务':isReal?modeText+' · '+quality:'运动学仿真，仅反馈开度');
  const info:string[]=[];
  if(!isReal&&real){
   if(observed.mode==='angle')info.push('真机夹爪角度 '+format(observed.angle)+'° · 毫米开度未知');
   else if(observed.mode==='unknown')info.push('真机夹爪模式未知 · 毫米开度未知');
   else info.push('真机开度 '+(observed.width!==null?format(observed.width)+' mm':'—'));
   if(observed.effort!==null&&observed.unit)info.push('真机'+(observed.unit==='N'?'夹持力 ':'扭矩 ')+format(observed.effort,3)+' '+observed.unit);
  }
  if(state.gripper_setpoint!=null)info.push('已下发'+(isReal?'真机':'仿真')+'目标 '+format(state.gripper_setpoint)+' mm');
  this.text('jaw-compare',info.join(' · '));
  const card=this.root.querySelector<HTMLElement>('#station-protocol-card')!;
  card.classList.toggle('hidden',!protocol);this.text('protocol-label',protocolSummary(protocol));
  renderProtocol(this.root.querySelector('#station-protocol-details'),protocol);
  const direct=state.run.status==='running'&&state.run.operation==='gripper'&&state.run.direct_gripper===true;
  const locked=!state.direct_gripper_available||!this.ctx.controlled()||state.mode==='observe'||state.estop||(!direct&&['running','paused'].includes(state.run.status))||state.target_plan?.status==='rehearsing'||state.target?.status==='solving'||read.width===null||(isReal&&(!state.motion_allowed||protocol?.protocol==='V3'||!real?.connected||!!real.error||!!real.gripper_fault));
  if(locked)this.cancelPending();
  for(const element of this.root.querySelectorAll<HTMLInputElement|HTMLButtonElement>('.jaw input,.jaw button'))if(element.disabled!==locked)element.disabled=locked;
  const c=state.comparison;if(!c)return;
  this.text('compare-source',c.source==='hardware'?'真机实测':'仿真反馈');
  const angular=(value:unknown)=>typeof value==='number'?format(angleUnit==='rad'?value*Math.PI/180:value,angleUnit==='rad'?3:2):'—';
  const angle=angleUnit==='rad'?'rad':'°';
  this.text('compare-name',(sources[c.reference]||'目标')+' · '+angle+' · '+(c.fresh?'反馈 '+format(c.feedback_age_ms,0)+' ms':'等待新鲜关节反馈'));
  c.target_q.forEach((v:number,i:number)=>{this.text('goal-'+i,angular(v));this.text('meas-'+i,angular(c.measured_q?.[i]));this.text('delta-'+i,angular(c.delta_q?.[i]));});
  const outside=c.source==='hardware'&&c.fresh?(c.outside_software_limits??c.outside_urdf??[]):[];
  const raw=outside.map(n=>'J'+n+' '+format(c.measured_q?.[n-1],3)+'°');
  this.elements.get('limits')!.classList.toggle('hidden',!raw.length);
  this.text('limits',raw.length?'实测超出软件关节限位：'+raw.join('、')+'。显示原始反馈，已停用同步。':'');
  this.text('tcp',c.fresh?'TCP 正解偏差 '+format(c.tcp_mm,2)+' mm · 姿态偏差 '+angular(c.rotation_deg)+' '+angle:'TCP 偏差 —');
  const flange=real?.flange_pose;
  this.text('flange',Array.isArray(flange)&&fresh(real.flange_feedback_age_ms)?'CAN 法兰 XYZ (mm)　'+flange.slice(0,3).map((v:number)=>format(v,2)).join(' / '):'');
 }
 disconnected(){
  this.cancelPending();
  for(const key of this.elements.keys())if(key.startsWith('meas-')||key.startsWith('delta-')||['width','angle','effort','tcp','flange','jaw-compare'].includes(key))this.text(key,'—');
  this.elements.get('limits')?.classList.add('hidden');this.text('limits','');this.elements.get('angle-row')?.classList.add('hidden');
  this.text('health','服务已断开，等待新反馈');this.text('compare-source','反馈中断');this.text('compare-name','等待重新连接');
  this.root?.querySelectorAll<HTMLInputElement|HTMLButtonElement>('.jaw input,.jaw button').forEach(el=>el.disabled=true);
 }
}
