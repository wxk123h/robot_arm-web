import type {State} from './types';

type JointTrajectorySource = 'joint_feedback' | 'simulated_joints' | 'mujoco_joint_feedback';

export type JointTrajectoryFile = {
 source: JointTrajectorySource;
 id: string;
 name: string;
 sample_count: number;
 sample_hz: number;
 duration: number;
};
export type JointTrajectoryState = {
 source: JointTrajectorySource | null;
 recording: boolean;
 saving: boolean;
 unsaved: boolean;
 sample_count: number;
 sample_hz: number;
 revision: number;
};

type Hooks = {
 state: () => State | undefined;
 owner: () => boolean;
 api: (path: string, method?: string, body?: unknown) => Promise<Response>;
 notify: (message: string, level?: string) => void;
 nameFile: (file: JointTrajectoryFile) => void;
 confirmReplay: (file: JointTrajectoryFile) => void;
 confirmDelete: (file: JointTrajectoryFile) => void;
 setTracks: (files: JointTrajectoryFile[]) => void;
 insert: (id: string) => void;
};

const endpoint='/api/joint-trajectories';
const sourceLabels: Record<JointTrajectorySource,string> = {
 joint_feedback:'真机',simulated_joints:'仿真',mujoco_joint_feedback:'仿真'
};

export class JointTrajectoriesPanel {
 private root?: HTMLElement;
 private files: JointTrajectoryFile[]=[];
 private selected='';
 private requestedRevision=-1;
 private request=0;
 private pending=false;

 constructor(private hooks: Hooks){}

 mount(root: HTMLElement){
  this.root=root;
  root.innerHTML=`
   <div class="panel-heading"><h3>关节轨迹</h3><button type="button" id="joint-trajectory-record" role="switch" aria-checked="false" disabled>录制关节</button></div>
   <p class="panel-caption" id="joint-trajectory-status" aria-live="polite"></p>
   <div class="button-row joint-trajectory-actions">
    <select id="joint-trajectory-files" aria-label="选择关节轨迹文件"><option value="">选择轨迹文件</option></select>
    <button type="button" id="joint-trajectory-play" disabled>真机回放</button>
    <button type="button" id="joint-trajectory-insert" disabled>加入程序</button>
    <button type="button" id="joint-trajectory-delete" title="删除选中的轨迹文件" disabled>删除</button>
   </div>
   <p class="panel-caption" id="joint-trajectory-detail"></p>`;
  const select=this.element<HTMLSelectElement>('files');
  select.onchange=()=>{this.selected=select.value;this.update();};
  this.element<HTMLButtonElement>('record').onclick=()=>void this.toggle();
  this.element<HTMLButtonElement>('play').onclick=()=>{
   const selected=this.files.find(file=>file.id===this.selected);
   if(selected)this.hooks.confirmReplay(selected);
  };
  this.element<HTMLButtonElement>('insert').onclick=()=>{
   if(this.selected)this.hooks.insert(this.selected);
  };
  this.element<HTMLButtonElement>('delete').onclick=()=>{
   const selected=this.files.find(file=>file.id===this.selected);
   if(selected)this.hooks.confirmDelete(selected);
  };
  this.showFiles();
  this.update();
 }

 private element<T extends HTMLElement>(key: string): T {
  return this.root!.querySelector<T>('#joint-trajectory-'+key)!;
 }

 private showFiles(){
  const select=this.element<HTMLSelectElement>('files');
  const options=this.files.map(file=>{
   const option=new Option(file.name,file.id);
   option.classList.toggle('measured-track',file.source==='joint_feedback');
   return option;
  });
  select.replaceChildren(new Option('选择轨迹文件',''),...options);
  select.value=this.selected;
 }

 async reload(){
  if(!this.hooks.owner())return;
  const request=++this.request;
  try{
   const files=await (await this.hooks.api(endpoint)).json() as JointTrajectoryFile[];
   if(request!==this.request||!this.hooks.owner())return;
   this.files=files;
   this.hooks.setTracks(files);
   if(this.root?.isConnected){this.showFiles();this.update();}
  }catch(error){
   if(request===this.request)this.hooks.notify(String(error),'error');
  }
 }

 update(){
  const state=this.hooks.state(), capture=state?.joint_trajectory, owner=this.hooks.owner();
  if(!owner)this.requestedRevision=-1;
  if(owner&&capture&&this.requestedRevision!==capture.revision){
   this.requestedRevision=capture.revision;
   void this.reload();
  }
  if(!this.root?.isConnected)return;
  const active=!!capture?.recording, occupied=['running','paused'].includes(state?.run.status);
  const record=this.element<HTMLButtonElement>('record');
  const sim=state?.mode==='sim';
  const driverReady=sim?!!state?.sim?.connected&&!state.sim.error:!!state?.real?.connected;
  const available=driverReady&&!state?.estop&&state?.target_plan?.status!=='rehearsing'&&!occupied;
  const source=sim?'仿真':'真机';
  record.setAttribute('aria-checked',String(active));
  record.textContent=active?'停止并保存':capture?.unsaved?'重试保存':'录制关节';
  record.disabled=!owner||this.pending||!capture||!!capture.saving||(!(active||capture.unsaved)&&!available);
  const file=this.files.find(item=>item.id===this.selected);
  const play=this.element<HTMLButtonElement>('play');
  play.textContent=sim?'仿真回放':'真机回放';
  play.disabled=!owner||!file||!available||active||this.pending||!!capture?.saving||
   (!sim&&(file.source!=='joint_feedback'||!state?.motion_allowed||state.mode!=='real'));
  const select=this.element<HTMLSelectElement>('files');
  select.disabled=!owner||!this.files.length;
  select.classList.toggle('measured-track',file?.source==='joint_feedback');
  const status=this.element('status');
  const statusText=capture?.saving?'正在保存…':active
   ?`录制中 · ${capture.source?sourceLabels[capture.source]:source} · ${capture.sample_count} 点 · ${capture.sample_hz.toFixed(1)} Hz`
   :capture?.unsaved?'保存失败，录制内容仍保留。'
   :sim?'拖动末端手柄或调整关节即可记录示教目标。'
   :state?.real?.connected?'目标 100 Hz，按真实关节反馈到达速率记录。':'连接真机后即可记录关节反馈。';
  if(status.textContent!==statusText)status.textContent=statusText;
  const detail=this.element('detail');
  const playing=occupied&&file?.id===state?.run.trajectory_id;
  this.element<HTMLButtonElement>('delete').disabled=!owner||!file||this.pending||playing;
  const detailText=file?`${sourceLabels[file.source]} · ${file.sample_count} 点 · ${file.duration.toFixed(2)} s · ${file.sample_hz.toFixed(1)} Hz`:'';
  if(detail.textContent!==detailText)detail.textContent=detailText;
  this.element<HTMLButtonElement>('insert').disabled=!owner||!file||occupied||this.pending||active;
 }

 async rename(id: string, name: string){
  await this.hooks.api(`${endpoint}/${id}/rename`,'POST',{name});
  this.selected=id;
  await this.reload();
 }

 async delete(id: string){
  await this.hooks.api(`${endpoint}/${id}`,'DELETE');
  this.files=this.files.filter(file=>file.id!==id);
  if(this.selected===id)this.selected='';
  if(this.root?.isConnected){this.showFiles();this.update();}
  await this.reload();
 }

 private async toggle(){
  const capture=this.hooks.state()?.joint_trajectory;
  if(this.pending||!capture)return;
  this.pending=true;
  this.update();
  try{
   if(capture.recording||capture.unsaved){
    const {file}=await (await this.hooks.api(endpoint+'/stop','POST')).json();
    if(file){
     this.selected=file.id;
     await this.reload();
     this.hooks.nameFile(file);
    }else this.hooks.notify('有效关节采样少于两点，没有可保存的轨迹。');
   }else await this.hooks.api(endpoint+'/start','POST',
    {mode:this.hooks.state()?.mode==='sim'?'sim':'real'});
  }catch(error){this.hooks.notify(String(error),'error');}
  finally{this.pending=false;this.update();}
 }
}
