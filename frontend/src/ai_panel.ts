import type {Project} from './types';

type AIConfig={base_url:string;model:string;reasoning_effort:string;has_key:boolean;masked_key?:string};
type AIResult={project:Project;summary:string;python:string;preview:{duration:number;ranges?:number[][];warnings?:string[]}};
type Draft={result:AIResult;fingerprint:string;context:string};
type Options={
 request:(path:string,data?:unknown,signal?:AbortSignal)=>Promise<any>;
 getProject:()=>Project;
 contextToken:()=>string;
 available:()=>boolean;
 resizeEditor:()=>void;
 notify:(message:string,level?:string)=>void;
 applyAndSimulate:(project:Project,signal:AbortSignal)=>Promise<void>;
 restore:()=>void;
 canRestore:()=>boolean;
};

const $=<T extends HTMLElement=HTMLElement>(selector:string)=>document.querySelector<T>(selector)!;
const escapeHTML=(value:unknown)=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));

/** Derivative images and Blockly view positions do not change the generation context. */
export function aiProjectFingerprint(project:Project):string{
 const {workspace,...data}=project;
 const poses=Object.fromEntries(Object.entries(data.poses||{}).map(([name,pose])=>{
  const {thumbnail,thumbnailPoseKey,...stored}=pose as typeof pose&{thumbnailPoseKey?:string};
  return [name,stored];
 }));
 return JSON.stringify({...data,poses});
}

export class AIProgramming {
 private epoch=0;
 private controller:AbortController|null=null;
 private config:AIConfig|null=null;
 private prompt='';
 private draft:Draft|null=null;

 private includeCurrent=true;

 constructor(private options:Options){
  const picker=$<HTMLSelectElement>('#ai-menu');
  picker.value='blockly';
  picker.onchange=()=>this.selectMode(picker.value==='ai'?'ai':'blockly');
  $('#ai-compose').onclick=()=>{this.draft=null;void this.generate();};
  $('#ai-open-settings').onclick=()=>void this.settings();
  $('#ai-open-restore').onclick=()=>this.restore();
 }

 private rememberInput(){
  const prompt=document.querySelector<HTMLTextAreaElement>('#ai-prompt');
  const reference=document.querySelector<HTMLInputElement>('#ai-reference');
  if(prompt)this.prompt=prompt.value;
  if(reference)this.includeCurrent=reference.checked;
 }

 private selectMode(mode:'blockly'|'ai'){
  this.rememberInput();this.cancel();
  $<HTMLSelectElement>('#ai-menu').value=mode;
  $('.editor-pane').classList.toggle('ai-mode',mode==='ai');
  $('#ai-workspace').classList.toggle('hidden',mode==='blockly');
  if(mode==='ai')void this.generate();
  else{
   $('#ai-screen').replaceChildren();
   requestAnimationFrame(()=>this.options.resizeEditor());
  }
 }
 private cancel(){
  this.epoch++;
  this.controller?.abort();this.controller=null;
 }

 private open(title:string,body:string){
  this.rememberInput();this.cancel();
  $('#ai-screen').innerHTML='<h3 class="ai-screen-title">'+escapeHTML(title)+'</h3>'+body;
  $('#ai-open-settings').setAttribute('aria-pressed',String(title==='AI API 设置'));
  $('#ai-compose').setAttribute('aria-pressed',String(title==='自然语言生成积木'||title==='查看 AI 生成结果'));
  $<HTMLButtonElement>('#ai-open-restore').disabled=!this.options.canRestore()||!this.options.available();

  return this.epoch;
 }

 private error(error:unknown){
  if(error instanceof DOMException&&error.name==='AbortError')return;
  const status=document.querySelector<HTMLElement>('#ai-status');
  if(status){status.textContent=String(error instanceof Error?error.message:error);status.className='ai-status error';}
 }

 private async request(path:string,data?:unknown){
  this.controller?.abort();const controller=new AbortController();this.controller=controller;
  try{return await this.options.request(path,data,controller.signal);}
  finally{if(this.controller===controller)this.controller=null;}
 }

 async settings(){
  this.draft=null;
  const epoch=this.open('AI API 设置',`
   <section class="ai-panel">
    <p class="panel-caption">支持 OpenAI 兼容接口。密钥由本机服务保存，生成时会发送所选机型、运动参数与需求。</p>
    <label class="form-field">API 地址<input id="ai-base-url" type="url" maxlength="512" autocomplete="off" placeholder="https://服务地址/v1"></label>
    <label class="form-field">API 密钥<input id="ai-key" type="password" autocomplete="new-password" spellcheck="false" placeholder="输入 API 密钥"></label>
    <label class="form-field">模型<input id="ai-model" list="ai-model-list" maxlength="200" autocomplete="off" placeholder="读取模型后选择，也可手工填写"></label>
    <datalist id="ai-model-list"></datalist>
    <label class="form-field" id="ai-effort-field">Luna 推理强度<select id="ai-effort">${['none','minimal','low','medium','high','xhigh','max'].map(level=>'<option value="'+level+'">'+level+'</option>').join('')}</select></label>
    <div id="ai-status" class="ai-status" role="status">正在读取配置…</div>
    <div class="ai-settings-actions"><button id="ai-models" type="button">测试并读取模型</button><button id="ai-delete-key" type="button">删除密钥</button><button id="ai-save" type="button" class="primary">保存配置</button></div>
   </section>`);
  const busy=(value:boolean)=>document.querySelectorAll<HTMLInputElement|HTMLButtonElement>('.ai-settings-actions button,.ai-panel input,.ai-panel select').forEach(input=>input.disabled=value);
  $<HTMLSelectElement>('#ai-effort').value='max';
  busy(true);
  if(!this.options.available()){
   $('#ai-status').textContent='请在持有控制权的窗口、程序停止时打开 API 设置。';
   return;
  }
  try{
   const config=await this.request('/api/ai/config');
   if(epoch!==this.epoch)return;
   this.config=config;
   $<HTMLInputElement>('#ai-base-url').value=config.base_url||'https://newapi.it-sys.mammotion.com/v1';
   $<HTMLInputElement>('#ai-model').value=config.model||'';
   $<HTMLSelectElement>('#ai-effort').value=config.reasoning_effort||'max';
   const model=$<HTMLInputElement>('#ai-model');
   const updateEffort=()=>$('#ai-effort-field').classList.toggle('hidden',!this.isLuna(model.value));
   model.oninput=updateEffort;updateEffort();
   this.paintKey();
   $('#ai-status').textContent=config.has_key?'密钥已保存，可读取模型或保存修改。':'填写接口和密钥后读取模型。';
  }catch(error){if(epoch===this.epoch)this.error(error);}
  finally{if(epoch===this.epoch)busy(false);}
  if(epoch!==this.epoch)return;
  const save=async()=>{
   const key=$<HTMLInputElement>('#ai-key');
   const payload={base_url:$<HTMLInputElement>('#ai-base-url').value.trim(),model:$<HTMLInputElement>('#ai-model').value.trim(),reasoning_effort:$<HTMLSelectElement>('#ai-effort').value,...(key.value?{api_key:key.value}:{})};
   const config=await this.request('/api/ai/config',payload);
   if(epoch!==this.epoch)return false;
   key.value='';this.config=config;this.paintKey();return true;
  };
  const operate=async(action:()=>Promise<void>)=>{
   if(!this.options.available()){this.error(new Error('控制权或运行状态已变化，请重新打开配置。'));return;}
   busy(true);
   try{await action();}catch(error){if(epoch===this.epoch)this.error(error);}
   finally{if(epoch===this.epoch)busy(false);}
  };
  $('#ai-save').onclick=()=>void operate(async()=>{
   if(await save())$('#ai-status').textContent='API 配置已保存。';
  });
  $('#ai-models').onclick=()=>void operate(async()=>{
   if(!await save())return;
   $('#ai-status').textContent='正在测试连接并读取模型…';
   const result=await this.request('/api/ai/models',{});
   if(epoch!==this.epoch)return;
   const models=(Array.isArray(result)?result:result.models||[]) as {id:string}[];
   $('#ai-model-list').innerHTML=models.map(model=>`<option value="${escapeHTML(model.id)}"></option>`).join('');
   if(!$<HTMLInputElement>('#ai-model').value&&models.length){
    const model=$<HTMLInputElement>('#ai-model');model.value=models.find(m=>this.isLuna(m.id))?.id||models[0].id;
    model.dispatchEvent(new Event('input'));
   }
   $('#ai-status').textContent=models.length?`连接成功，已读取 ${models.length} 个模型。选择模型后点“保存配置”。`:'连接成功，接口未返回模型列表，可手动填写。';
  });
  $('#ai-delete-key').onclick=()=>void operate(async()=>{
   if(!this.config)return;
   const config=await this.request('/api/ai/config',{base_url:this.config.base_url,model:this.config.model,clear_key:true});
   if(epoch!==this.epoch)return;
   this.config=config;$<HTMLInputElement>('#ai-key').value='';this.paintKey();
   $('#ai-status').textContent='保存的密钥已删除。';
  });
 }

 private isLuna(model:string){return model.trim().split('/').at(-1)?.toLowerCase()==='gpt-6-luna';}

 private paintKey(){
  const key=$<HTMLInputElement>('#ai-key');
  key.placeholder=this.config?.has_key?`已保存 ${this.config.masked_key||'••••'}，留空保留`:'输入 API 密钥';
 }

 async generate(){
  if(this.draft&&this.sameContext(this.draft)){this.result(this.draft);return;}
  this.draft=null;
  const epoch=this.open('自然语言生成积木',`
   <section class="ai-panel">
    <div class="ai-model-row"><span id="ai-active-model">正在读取模型…</span></div>
    <label class="form-field">描述动作<textarea id="ai-prompt" rows="5" maxlength="4000" placeholder="例如：让 J1 转到 20 度，等待 1 秒，再转回 0 度，重复两次。"></textarea></label>
    <label class="check-row"><input id="ai-reference" type="checkbox" checked>参考当前程序与姿态库</label>
    <p class="panel-caption">勾选后会把当前积木指令和姿态数据发给所配置的 API。生成结果先校验，确认应用后再仿真。</p>
    <div id="ai-status" class="ai-status" role="status"></div>
    <div class="dialog-actions"><button id="ai-cancel" type="button">返回 Blockly</button><button id="ai-generate" type="button" class="primary" disabled>生成并校验</button></div>
   </section>`);
  $<HTMLTextAreaElement>('#ai-prompt').value=this.prompt;
  $<HTMLInputElement>('#ai-reference').checked=this.includeCurrent;
  $('#ai-cancel').onclick=()=>this.selectMode('blockly');
  if(!this.options.available()){
   $('#ai-active-model').textContent='生成暂不可用';
   $('#ai-status').textContent='可以先填写需求。请在持有控制权的窗口、程序停止时点“编写需求”生成。';
   return;
  }
  try{
   const config=await this.request('/api/ai/config');
   if(epoch!==this.epoch)return;
   this.config=config;
   $('#ai-active-model').textContent=config.model?'模型 · '+config.model+(this.isLuna(config.model)?' · 推理强度 '+(config.reasoning_effort||'max'):''):'尚未选择模型';
   $<HTMLButtonElement>('#ai-generate').disabled=!config.has_key||!config.model;
   if(!config.has_key||!config.model)$('#ai-status').textContent='请先在 API 设置中保存密钥和模型。';
  }catch(error){if(epoch===this.epoch)this.error(error);}
  if(epoch!==this.epoch)return;
  $('#ai-generate').onclick=()=>void this.runGeneration(epoch);
 }

 private async runGeneration(epoch:number){
  const prompt=$<HTMLTextAreaElement>('#ai-prompt').value.trim();
  this.prompt=prompt;
  if(!prompt){this.error(new Error('请先描述要完成的动作。'));return;}
  if(!this.options.available()){this.error(new Error('请先取得控制权并停止当前执行。'));return;}
  let source:Project;
  try{source=this.options.getProject();}
  catch(error){this.error(error);return;}
  const draftContext={fingerprint:aiProjectFingerprint(source),context:this.options.contextToken()};
  const reference=$<HTMLInputElement>('#ai-reference').checked;
  $<HTMLButtonElement>('#ai-generate').disabled=true;

  $('#ai-status').textContent='正在生成并校验，请稍候。返回可取消等待。';
  try{
   const result:AIResult=await this.request('/api/ai/generate',{prompt,project:source,include_current:reference});
   if(epoch!==this.epoch)return;
   const draft={result,...draftContext};
   if(!this.sameContext(draft))throw new Error('工程、机型、参数或控制窗口已变化，请重新生成。');
   this.draft=draft;this.result(draft);
  }catch(error){if(epoch===this.epoch)this.error(error);}
  finally{
   if(epoch===this.epoch){$<HTMLButtonElement>('#ai-generate').disabled=false;}
  }
 }

 private sameContext(draft:Draft){
  try{return this.options.available()&&this.options.contextToken()===draft.context&&aiProjectFingerprint(this.options.getProject())===draft.fingerprint;}
  catch{return false;}
 }

 private result(draft:Draft){
  const result=draft.result,preview=result.preview;
  this.open('查看 AI 生成结果',`
   <section class="ai-panel ai-result">
    <p id="ai-summary"></p>
    <p class="ai-validation">程序校验通过 · 预计 ${Number(preview.duration).toFixed(2)} 秒 · ${result.project.program.length} 条顶层指令</p>
    ${(preview.warnings||[]).length?'<ul class="ai-warnings">'+preview.warnings!.map(w=>'<li>'+escapeHTML(w)+'</li>').join('')+'</ul>':''}
    <div class="ai-result-tabs" role="tablist" aria-label="生成代码"><button id="ai-show-blocks" type="button" role="tab" aria-selected="true">积木指令</button><button id="ai-show-python" type="button" role="tab" aria-selected="false">Python</button></div>
    <textarea id="ai-code" class="ai-code" spellcheck="false" readonly aria-label="生成代码预览"></textarea>
    <div class="ai-code-actions"><button id="ai-download-python" type="button">下载 Python</button></div>
    <div id="ai-status" class="ai-status" role="status">应用后替换工作区并执行仿真，可在 AI 面板恢复生成前程序。</div>
    <div class="dialog-actions"><button id="ai-back" type="button">修改需求</button><button id="ai-apply" type="button" class="primary">应用为积木并仿真</button></div>
   </section>`);
  $('#ai-summary').textContent=result.summary||'已根据需求生成程序。';
  const show=(python:boolean)=>{
   $<HTMLTextAreaElement>('#ai-code').value=python?result.python:JSON.stringify({program:result.project.program,poses:result.project.poses},null,2);
   $('#ai-show-python').setAttribute('aria-selected',String(python));$('#ai-show-blocks').setAttribute('aria-selected',String(!python));
  };
  show(false);$('#ai-show-python').onclick=()=>show(true);$('#ai-show-blocks').onclick=()=>show(false);
  $('#ai-download-python').onclick=()=>{
   const url=URL.createObjectURL(new Blob([result.python],{type:'text/x-python'})),a=document.createElement('a');
   a.href=url;a.download='ai_robot_program.py';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  $('#ai-back').onclick=()=>{this.draft=null;void this.generate();};
  $('#ai-apply').onclick=()=>void this.apply(draft);
 }

 private async apply(draft:Draft){
  if(!this.sameContext(draft)){this.error(new Error('工程、机型、参数或控制权已变化，请重新生成。'));return;}
  $<HTMLButtonElement>('#ai-apply').disabled=true;
  const epoch=this.epoch,controller=new AbortController();this.controller=controller;
  try{
   await this.options.applyAndSimulate(draft.result.project,controller.signal);
   if(epoch!==this.epoch)return;
   this.controller=null;

   this.draft=null;this.selectMode('blockly');
   this.options.notify('已生成积木并开始仿真。');
  }catch(error){
   if(epoch!==this.epoch)return;
   this.error(error);
   $<HTMLButtonElement>('#ai-open-restore').disabled=!this.options.canRestore();
   const button=document.querySelector<HTMLButtonElement>('#ai-apply');if(button)button.disabled=false;
  }finally{if(this.controller===controller)this.controller=null;}
 }

 private restore(){
  if(!this.options.canRestore())return;
  this.open('恢复生成前程序','<p>恢复到最近一次 AI 应用前的积木与姿态库。</p><div class="dialog-actions"><button id="ai-restore-cancel" type="button">返回</button><button id="ai-restore" type="button" class="primary">恢复程序</button></div>');
  $('#ai-restore-cancel').onclick=()=>void this.generate();
  $('#ai-restore').onclick=()=>{
   try{this.options.restore();this.draft=null;this.selectMode('blockly');this.options.notify('已恢复生成前程序。');}
   catch(error){this.error(error);}
  };
 }
}
