import {confirmControllerContact} from './control-heartbeat';
type Role = 'leader' | 'follower';
type Station = {
  robot_id:string; model:string; mode:string; interface:string|null; hardware_write_service:boolean;
  stream:string; blocked:Record<Role,string|null>; profile_firmware:string|null; reported_firmware:string|null;
  last_request:{role:Role; sdk_result:'invoked'|'uncertain'|'blocked'; time:number; matching_ack:boolean}|null;
};
type Review = Station & {preview_id:string; role:Role; can_id:number; role_byte:number; offsets:number[]};
type Options = {
  openDialog:(title:string,html:string)=>void;
  api:(path:string,method?:string,data?:unknown)=>Promise<Response>;
  robotId:string; unlocked:()=>boolean; controlSocket:()=>WebSocket|null;
};

const names:Record<Role,string>={leader:'示教主臂',follower:'运动从臂'};
const busLabels:Record<string,string>={
  leader_targets:'收到主臂目标帧',
  arm_feedback:'收到关节及夹爪反馈帧',
  mixed:'同一接口同时收到控制帧和反馈帧',
  incomplete:'尚无完整的新鲜目标或反馈帧',
};
const hex=(value:number)=>'0x'+value.toString(16).toUpperCase().padStart(2,'0');

export function nativeRoleEntry(robotId:string){
  return ['piper','piper_x'].includes(robotId)?'<button type="button" id="native-role-open">主从臂设置</button>':'';
}


export function openLinkagePanel({openDialog,api,robotId,unlocked,controlSocket}:Options){
  openDialog('原生主从臂设置',`<section id="native-linkage" class="connection-settings">
    <div class="connection-summary"><dl>
      <div><dt>当前工位</dt><dd data-station>读取中…</dd></div>
      <div><dt>接收数据</dt><dd data-stream>读取中…</dd></div>
      <div class="connection-wide"><dt>最近一次实体设置</dt><dd data-last>读取中…</dd></div>
    </dl></div>
    <label class="form-field">当前单独接线的臂<select id="native-role">
      <option value="leader">示教主臂 · 提供关节和夹爪目标</option>
      <option value="follower">运动从臂 · 跟随主臂目标</option>
    </select></label>
    <div class="dialog-actions"><button id="native-preview" type="button">预览角色配置</button></div>
    <div id="native-review" hidden>
      <p id="native-command"></p><p id="native-limits" class="muted"></p>
      <div id="native-write" hidden>
        <label class="check-row"><input type="checkbox" id="native-isolated">已核对实物型号和接口，当前总线仅接这一条臂，其它控制端已退出</label>
        <label class="check-row"><input type="checkbox" id="native-supported">已支撑机械臂，准备更改实体臂角色</label>
        <label class="form-field" id="native-pin-label">真机解锁码<input id="native-pin" type="password" autocomplete="off" maxlength="32" placeholder="见 README 开头，区分大小写"></label>
        <div class="dialog-actions"><button id="native-apply" class="primary orange" disabled>写入当前实体臂</button></div>
      </div>
    </div>
    <p id="native-status" role="status" aria-live="polite"></p>
    <details><summary>两臂接线与验证</summary><p>逐臂单独接线并配置。完成后断电，将两臂接入同一条 CAN 总线，再先给从臂上电、后给主臂上电。主臂改为从臂后按官方步骤重新上电。</p>
    <p>主臂发布关节和夹爪目标，从臂上报关节实测与夹爪开度。帧类型可用于检查联动方向。现场确认跟随前请核对安装与行程。原生联动使用实体急停，网页软件急停只停止网页任务。</p></details>
  </section>`);
  const root=document.querySelector<HTMLElement>('#native-linkage')!;
  const el=<T extends HTMLElement=HTMLElement>(query:string)=>root.querySelector<T>(query)!;
  const select=el<HTMLSelectElement>('#native-role');
  const previewButton=el<HTMLButtonElement>('#native-preview'),apply=el<HTMLButtonElement>('#native-apply');
  const isolated=el<HTMLInputElement>('#native-isolated'),supported=el<HTMLInputElement>('#native-supported');
  const pin=el<HTMLInputElement>('#native-pin'),status=el('#native-status');
  let latest:Station|null=null,review:Review|null=null,revision=0,sending=false,fetching=false;

  function paint(){
    if(!latest)return;
    el('[data-station]').textContent=latest.model+' · '+(latest.interface||'无硬件接口')+' · '+(latest.hardware_write_service?'可写服务':'只读或仿真服务');
    el('[data-stream]').textContent=busLabels[latest.stream]||'状态未知';
    const last=latest.last_request;
    const outcome=last?.sdk_result==='invoked'?'已调用 SDK':last?.sdk_result==='blocked'?'驱动检查拒绝，未提交':'调用结果待核对';
    el('[data-last]').textContent=last?
      `${new Date(last.time*1000).toLocaleTimeString()} · ${names[last.role]} · ${outcome}${last.sdk_result==='blocked'?'':' · '+(last.matching_ack?'收到 0x470 设置应答（未读回角色）':'尚未收到匹配的设置应答')}`:
      '本次服务尚无设置记录';
    if(!review)return;
    const reason=latest.blocked[review.role];
    el('#native-limits').textContent=reason||'本次只调用原生角色设置。设置应答与上电后的实际角色分别核对。';
    el('#native-write').hidden=!!reason;
    el('#native-pin-label').hidden=unlocked();
    apply.disabled=sending||!!reason||!isolated.checked||!supported.checked||(!unlocked()&&!pin.value.trim());
  }
  function reset(){
    revision++;review=null;
    el('#native-review').hidden=true;isolated.checked=false;supported.checked=false;pin.value='';
    status.textContent='';
  }
  async function refresh(){
    if(fetching||!root.isConnected||sending)return;
    fetching=true;
    const snapshot=revision;
    try{
      const info:Station=await(await api('/api/linkage')).json();
      if(!root.isConnected||snapshot!==revision)return;
      if(info.robot_id!==robotId){reset();previewButton.disabled=true;status.textContent='机型已切换，请重新打开设置。';return;}
      latest=info;paint();
    }catch(error){if(root.isConnected&&snapshot===revision){latest=null;apply.disabled=true;status.textContent=String(error);}}
    finally{fetching=false;}
  }
  select.onchange=reset;
  for(const node of [isolated,supported,pin])node.oninput=paint;
  previewButton.onclick=async()=>{
    reset();
    const current=revision;
    previewButton.disabled=true;
    try{
      const result:Review=await(await api('/api/linkage/preview','POST',{robot_id:robotId,role:select.value})).json();
      if(!root.isConnected||current!==revision)return;
      latest=result;review=result;
      const call=robotId==='piper_x'?(result.role==='leader'?'set_leader_mode()':'set_follower_mode()'):`MasterSlaveConfig(${hex(result.role_byte)}, 0, 0, 0)`;
      el('#native-command').textContent=`${result.model} · ${names[result.role]} · ${call}。CAN ${hex(result.can_id)}，反馈、控制和联动目标三项地址偏移均设为 0x00（默认）。`;
      el('#native-review').hidden=false;paint();
    }catch(error){if(root.isConnected&&current===revision)status.textContent=String(error);}
    finally{if(root.isConnected)previewButton.disabled=false;}
  };
  apply.onclick=async()=>{
    if(!review||sending||apply.disabled)return;
    const data={robot_id:robotId,preview_id:review.preview_id,confirmed:supported.checked,single_arm_confirmed:isolated.checked,
                ...(pin.value.trim()?{unlock_code:pin.value.trim()}:{})};
    pin.value='';sending=true;apply.disabled=true;previewButton.disabled=true;select.disabled=true;revision++;
    try{
      await confirmControllerContact(controlSocket());
      if(!root.isConnected||!root.closest('dialog[open]'))return;
      const info:Station=await(await api('/api/linkage/apply','POST',data)).json();
      if(root.isConnected){latest=info;reset();paint();status.textContent='已调用原生角色设置。请核对上方应答和接收数据，再按接线步骤验证。';}
    }catch(error){
      if(root.isConnected){reset();status.textContent=String(error);}
    }finally{
      sending=false;
      if(root.isConnected){select.disabled=false;previewButton.disabled=false;void refresh();}
    }
  };
  void refresh();
  const timer=window.setInterval(()=>{
    if(!root.isConnected||!root.closest('dialog[open]')){clearInterval(timer);pin.value='';return;}
    void refresh();
  },700);
}
