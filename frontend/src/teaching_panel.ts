import type {TeachingTarget,TeachingPlan,State} from './types';

const nodes=new Map<string,HTMLElement>();
const $=<T extends HTMLElement=HTMLElement>(selector:string):T=>{let node=nodes.get(selector);if(!node){node=document.querySelector<HTMLElement>(selector)!;nodes.set(selector,node);}return node as T;};
const paintText=(selector:string,value:string)=>{const node=$(selector);if(node.textContent!==value)node.textContent=value;};
const disable=(selector:string,value:boolean)=>{const node=$<HTMLButtonElement|HTMLInputElement>(selector);if(node.disabled!==value)node.disabled=value;};

export class TeachingPanel {
  onToggle=()=>{};onReset=()=>{};onRecover=()=>{};onPlan=()=>{};onRehearse=()=>{};onExecute=()=>{};onAdd=()=>{};
  onPose=(pose:number[])=>{};onJoint=(joint:number,value:number)=>{};onSelectJoint=(joint:number)=>{};
  private focused=false;private poseInputs:HTMLInputElement[]=[];private poseUnits:HTMLElement[]=[];
  constructor(){
    const title=document.querySelector('.viewer-pane .pane-header h2')!;
    title.insertAdjacentHTML('afterend','<button id="teach-toggle" class="teaching-toggle" aria-pressed="false" title="编辑末端和关节姿态"><i data-lucide="hand"></i>交互示教</button>');
    document.querySelector('.viewer-pane .stage-wrap')!.insertAdjacentHTML('afterend',`
      <section id="teaching-panel" class="teaching-panel hidden" aria-label="交互示教目标">
        <div class="teaching-status-row"><span id="target-status" role="status">正在建立目标</span><small id="target-source">虚拟目标</small><span class="top-spacer"></span><small id="target-latency"></small><button id="target-recover" class="hidden" title="用最近通过校验的关节姿态恢复虚拟手柄">找回手柄</button><button id="target-reset" title="重新以当前姿态为起点和目标"><i data-lucide="rotate-ccw"></i>重置</button></div>
        <div class="target-pose-inputs">${['X','Y','Z','RX','RY','RZ'].map((label,i)=>`<label>${label}<span><input data-target-axis="${i}" aria-label="目标 ${label}" type="number" step="${i<3?'1':'.5'}"><small data-target-unit="${i}">${i<3?'mm':'°'}</small></span></label>`).join('')}</div>
        <div class="target-joint-row"><label for="target-joint-index">关节</label><select id="target-joint-index" aria-label="选择目标关节">${[1,2,3,4,5,6].map(j=>`<option value="${j}">J${j}</option>`).join('')}</select><input id="target-joint-slider" type="range" step=".1" aria-label="目标关节角度"><input id="target-joint-value" type="number" step=".1" aria-label="目标关节角度数值"><small id="target-joint-unit">°</small><small class="target-joint-hint">可直接拖关节环</small></div>
        <div class="target-plan-actions"><select id="target-path-kind" aria-label="目标轨迹类型"><option value="joint">关节路径</option><option value="linear">笛卡尔直线</option></select><button id="target-plan" class="primary hidden"><i data-lucide="route"></i>规划并预演</button><button id="target-rehearse" title="重新播放并核验当前缓存轨迹"><i data-lucide="rotate-ccw"></i>重播</button><button id="target-execute" class="orange hidden"><i data-lucide="play"></i><span>执行真机</span></button><button id="target-add-block" title="将当前有效目标加入积木程序"><i data-lucide="list-plus"></i>加入程序</button></div>
        <p id="target-plan-info" class="target-plan-info">拖动箭头或圆环设置目标，再规划轨迹。目标编辑不会驱动真机。</p>
      </section>`);
    document.querySelector('.gizmo-switch')!.insertAdjacentHTML('afterend','<select id="gizmo-space" aria-label="拖动坐标系"><option value="world">基座坐标</option><option value="local">工具坐标</option></select>');
    $('#teach-toggle').onclick=()=>this.onToggle();$('#target-reset').onclick=()=>this.onReset();$('#target-recover').onclick=()=>this.onRecover();$('#target-plan').onclick=()=>this.onPlan();$('#target-rehearse').onclick=()=>this.onRehearse();$('#target-execute').onclick=()=>this.onExecute();$('#target-add-block').onclick=()=>this.onAdd();
    this.poseInputs=Array.from(document.querySelectorAll<HTMLInputElement>('[data-target-axis]'));this.poseUnits=Array.from(document.querySelectorAll<HTMLElement>('[data-target-unit]'));
    this.poseInputs.forEach(input=>{
      input.onfocus=()=>{this.focused=true;};input.onblur=()=>{this.focused=false;};
      input.onchange=()=>this.commitPose();input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();this.commitPose();input.blur();}};
    });
    $('#target-joint-index').onchange=()=>this.onSelectJoint(Number($<HTMLSelectElement>('#target-joint-index').value));
    const jointInput=(input:HTMLInputElement)=>this.onJoint(Number($<HTMLSelectElement>('#target-joint-index').value),Number(input.value));
    $<HTMLInputElement>('#target-joint-slider').oninput=e=>jointInput(e.target as HTMLInputElement);
    $<HTMLInputElement>('#target-joint-value').onchange=e=>jointInput(e.target as HTMLInputElement);
  }
  configureJoints(count:number){$<HTMLSelectElement>('#target-joint-index').innerHTML=Array.from({length:count},(_,i)=>`<option value="${i+1}">J${i+1}</option>`).join('');}
  commitPose(){const pose=this.poseInputs.map(el=>Number(el.value));if(pose.every(Number.isFinite))this.onPose(pose);}
  setJoint(joint:number){$<HTMLSelectElement>('#target-joint-index').value=String(joint);}
  get kind(){return $<HTMLSelectElement>('#target-path-kind').value as 'joint'|'linear';}
  update(t:TeachingTarget|null,p:TeachingPlan|null,state:State|undefined,permitted:boolean,pending:boolean,pose:number[]|null,unit:string,limits:number[][],dragging=false){
    $('#teaching-panel').classList.toggle('hidden',!t);$('#teach-toggle').setAttribute('aria-pressed',String(!!t));$('#teach-toggle').classList.toggle('active',!!t);
    disable('#teach-toggle',!permitted);
    const available=permitted&&!state?.estop&&!state?.vision?.collision&&!['running','paused'].includes(state?.run.status||'');
    for(const selector of ['#gizmo-all','#target-reset'])disable(selector,!available);
    disable('#gizmo-translate',!available||dragging);
    const recover=$<HTMLButtonElement>('#target-recover');
    recover.classList.toggle('hidden',!t || (t.status==='valid' && !pending));
    if(recover.disabled!==(!available||dragging))recover.disabled=!available||dragging;
    if(!t)return;
    const valid=t.status==='valid'&&t.solved_seq===t.seq&&t.solution_seq===t.seq&&!pending&&!dragging;
    const inMargin=(t.boundary_axes?.length??0)>0;
    const status=dragging?'editing':pending?'solving':t.status;
    paintText('#target-status',status==='editing'?'拖动目标中…':status==='solving'?'正在求解目标':status==='valid'?'目标可达':`目标未通过 · ${t.reason||'请缩小移动或调整朝向'}`);
    if($('#target-status').dataset.status!==status)$('#target-status').dataset.status=status;paintText('#target-source',`起点：${t.source==='real'?'真机反馈':'仿真当前姿态'}`);
    paintText('#target-latency',t.solve_ms===undefined?'':`IK ${t.solve_ms.toFixed(1)} ms`);
    if(pose&&!this.focused)this.poseInputs.forEach((el,i)=>{const value=pose[i].toFixed(i<3?1:unit==='rad'?3:1);if(el.value!==value)el.value=value;});
    this.poseUnits.forEach((el,i)=>{const value=i<3?'mm':unit==='rad'?'rad':'°';if(el.textContent!==value)el.textContent=value;});
    this.poseInputs.forEach(el=>{if(el.disabled!==!available)el.disabled=!available;});
    const j=Number($<HTMLSelectElement>('#target-joint-index').value)-1,factor=unit==='rad'?Math.PI/180:1;
    for(const selector of ['#target-joint-slider','#target-joint-value']){const input=$<HTMLInputElement>(selector);disable(selector,!available);const min=String((limits[j]?.[0]??-180)*factor),max=String((limits[j]?.[1]??180)*factor),step=unit==='rad'?'.001':'.1',value=(t.q[j]*factor).toFixed(unit==='rad'?3:1);if(input.min!==min)input.min=min;if(input.max!==max)input.max=max;if(input.step!==step)input.step=step;if(document.activeElement!==input&&input.value!==value)input.value=value;}
    paintText('#target-joint-unit',unit==='rad'?'rad':'°');
    const busy=!!state&&['running','paused'].includes(state.run.status),same=!!p&&p.target_id===t.id&&p.seq===t.seq&&p.status!=='invalid';
    const real=t.source==='real';
    $('#target-plan').classList.toggle('hidden',!real);
    disable('#target-plan',!real||!available||!valid||inMargin||busy);
    disable('#target-rehearse',!available||!same||p?.status==='rehearsing'||busy);
    disable('#target-path-kind',!available);
    $('#target-execute').classList.toggle('hidden',!real);
    disable('#target-execute',!real||!available||!valid||inMargin||busy||!same||
      p?.status!=='rehearsed'||!state?.motion_allowed);
    disable('#target-add-block',!available||!valid||busy);
    if(same&&p.purpose==='return_zero'&&real){paintText('#target-plan-info', '归零目标（°） '+p.goal.q.map(v=>v.toFixed(2)).join(' / ')+(p.status==='rehearsed'?' · 预演通过，可确认执行真机。':p.status==='rehearsing'?' · 正在预演。':' · 已规划。'));}
    else if(same){paintText('#target-plan-info',p.status==='rehearsing'?`正在完整预演 ${p.duration.toFixed(2)} s 轨迹；当前反馈不变。`:p.status==='rehearsed'?`已完整预演 · ${p.duration.toFixed(2)} s · 执行沿用此计划。${real&&!state?.motion_allowed?'当前仅开放只读反馈。':''}`:`轨迹已规划 · ${p.duration.toFixed(2)} s${real?' · 预演通过后可执行。':''}`);}
    else if(inMargin)paintText('#target-plan-info',t.boundary_axes!.map(j=>'J'+j).join('、')+' 仍在关节限位的余量带内。可继续向内拖动，进入软件限位范围后即可规划。');
    else paintText('#target-plan-info',status==='invalid'?'可拖回范围内，或点“找回手柄”回到最近可达姿态。':state?.vision?'MuJoCo 跟随网页拖动目标。碰撞时停止。':real?'执行真机前先规划并预演。':'可将当前姿态加入积木程序，再从顶部运行。');
  }
}
