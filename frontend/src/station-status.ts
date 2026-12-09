import type {EffortUnit,Project,ProtocolInfo} from './types';

export function stationUnit(robotId:string,declared:unknown):EffortUnit{
 if(declared==='N'||declared==='N·m')return declared;
 return ['piper_x','nero'].includes(robotId)?'N':'N·m';
}

function containsAction(value:unknown,op:string,blockTypes:string[]):boolean{
 if(Array.isArray(value))return value.some(item=>containsAction(item,op,blockTypes));
 if(!value||typeof value!=='object')return false;
 const data=value as Record<string,unknown>;
 if(data.op===op||typeof data.type==='string'&&blockTypes.includes(data.type))return true;
 return Object.values(data).some(item=>containsAction(item,op,blockTypes));
}
export function hasGripper(program:Project){
 return [program.program,program.functions,program.workspace].some(data=>containsAction(data,'gripper',['p_gripper','p_open','p_close']));
}
export function projectUnit(project:Project,robotId:string,current:EffortUnit):EffortUnit{
 if(robotId!=='piper_x')return current;
 if(!hasGripper(project))return current;
 if(project.gripper_effort_unit===undefined)return 'N'; // X projects predating the piper_sdk adapter used pyAgxArm.
 if(project.gripper_effort_unit==='N'||project.gripper_effort_unit==='N·m')return project.gripper_effort_unit;
 throw new Error('工程夹爪单位无效，请在源工程中核对 N 或 N·m。');
}

export const fresh=(age:unknown):boolean=>typeof age==='number'&&Number.isFinite(age)&&age>=0&&age<=100;
export function gripperReading(sample:any,requireMode=false){
 const current=!!sample&&fresh(sample.gripper_report_age_ms??sample.gripper_feedback_age_ms);
 const widthFresh=!!sample&&fresh(sample.gripper_feedback_age_ms);
 const mode=current?(sample.gripper_mode??(!requireMode&&widthFresh?'width':null)):null;
 return {
  current,mode,
  width:mode==='width'&&widthFresh&&Number.isFinite(sample?.gripper)?sample.gripper as number:null,
  angle:mode==='angle'&&Number.isFinite(sample?.gripper_angle_deg)?sample.gripper_angle_deg as number:null,
  effort:current&&Number.isFinite(sample?.gripper_effort)?sample.gripper_effort as number:null,
  unit:current&&(sample.gripper_effort_unit==='N'||sample.gripper_effort_unit==='N·m')?sample.gripper_effort_unit as EffortUnit:null,
  age:current?(sample.gripper_report_age_ms??sample.gripper_feedback_age_ms) as number:null
 };
}

export function protocolSummary(info:ProtocolInfo|null|undefined):string{
 if(!info)return '—';
 if(info.state==='error')return '判定失败';
 if(info.state==='detecting')return '读取固件中';
 if(!info.protocol)return '等待判定';
 return info.protocol+(info.protocol==='V3'?' · 只读硬锁':info.write_available?' · 可写工位':' · 只读');
}

/** Compose the same evidence for the status pane and the device dialog. */
export function renderProtocol(host:HTMLElement|null,info:ProtocolInfo|null|undefined){
 if(!host)return;
 const signature=JSON.stringify(info||null);
 if(host.dataset.protocolSignature===signature)return;
 host.dataset.protocolSignature=signature;
 host.classList.toggle('hidden',!info);
 if(!info){host.replaceChildren();return;}
 const labels:Record<string,string>={pending:'等待连接',detecting:'读取固件中',ready:'已就绪',error:'判定失败'};
 const evidence:Record<string,string>={firmware_query:'本服务收到的固件查询应答',cached_firmware:'复用同一 CAN 设备的已核实应答',profile:'工位配置指定'};
 const data:[string,string][]=[
  ['协议',protocolSummary(info)],['判定',labels[info.state]||info.state],
  ['选择方式',info.selection==='auto'?'自动识别':String(info.selection||'—')],
  ['实测固件',info.detected_firmware||info.firmware||'未读取'],
  ['SDK',info.sdk_version?'piper_sdk '+info.sdk_version+(info.sdk_class?' · '+info.sdk_class:''):'—'],
  ['依据',evidence[info.evidence||'']||'等待有效证据'],
  ['固件查询',info.query_count>0?`本服务已查询 ${info.query_count} 次`:(info.selection==='auto'?'本服务尚未查询':'0 次 · 被动接收')],
  ['写入',info.write_available?'已开放，运动仍需预演':'仅观察与仿真']
 ];
 if(info.expected_firmware)data.push(['配置预期',info.expected_firmware]);
 if(info.reason)data.push(['说明',info.reason]);
 const list=document.createElement('dl');list.className='protocol-fields';
 for(const [name,value] of data){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=name;dd.textContent=value;list.append(dt,dd);}
 host.replaceChildren(list);
}
