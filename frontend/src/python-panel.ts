import type {Project,State} from './types';

type Hooks = {
  browserSimulation?:()=>boolean;
  simulate?:(project:Project)=>void;
  robot:string;
  project:()=>Project;
  state:()=>State|undefined;
  owner:()=>boolean;
  api:(path:string,method?:string,data?:unknown)=>Promise<Response>;
  notify:(message:string,level?:string)=>void;
  download:(filename:string,text:string,type:string)=>void;
  locate:(id:string)=>void;
  confirm:(preview:any,start:(code?:string)=>void)=>void;
  beforeRun:()=>void;
};

type Snapshot = {
  source:string;
  filename:string;
  digest:string;
  lines:Record<string,string>;
  project:Project;
  view:string;
};

export class PythonPanel {
  private root?:HTMLElement;
  private snapshot?:Snapshot;
  private view='teaching';
  private revision=0;
  private refreshTimer?:number;
  private pollTimer?:number;
  private active?:HTMLElement;
  private rows=new Map<string,HTMLElement>();
  private pending=false;
  private selected:string|null=null;

  constructor(private hooks:Hooks){}

  private get<T extends HTMLElement=HTMLElement>(id:string){
    return this.root!.querySelector<T>('#'+id)!;
  }

  leave(){
    this.revision++;
    clearTimeout(this.refreshTimer);
    clearTimeout(this.pollTimer);
    this.snapshot=undefined;
    this.root=undefined;
    this.active=undefined;
    this.rows.clear();
  }

  mount(panel:HTMLElement){
    panel.innerHTML=`
      <section class="python-panel">
        <div class="panel-heading"><h3>Python 程序</h3><button id="refresh-python">更新代码</button></div>
        <div class="python-views" role="group" aria-label="代码视图">
          <button data-view="teaching">教学</button>
          ${this.hooks.robot==='midi'?'':'<button data-view="sdk">SDK</button><button data-view="full">完整</button>'}
        </div>
        <div class="button-row">
          <button class="primary" id="run-python" disabled>运行</button>
          <button id="copy-python" disabled>复制</button>
          <button id="download-python" disabled>下载 .py</button>
        </div>
        <p class="panel-caption" id="python-hint"></p>
        <button id="download-python-package" class="full" hidden>下载教学包</button>
        <pre class="code-preview" id="python-code" aria-label="Python 源代码"></pre>
        <pre class="code-preview" id="python-output" role="status" hidden></pre>
      </section>`;
    this.root=panel.querySelector<HTMLElement>('.python-panel')!;
    for(const button of this.root.querySelectorAll<HTMLButtonElement>('[data-view]')){
      button.onclick=()=>{
        this.view=button.dataset.view!;
        void this.refresh();
      };
    }
    this.get('refresh-python').onclick=()=>void this.refresh();
    this.get('run-python').onclick=()=>void this.start();
    this.get('download-python').onclick=()=>{
      const file=this.snapshot;
      if(file)this.hooks.download(file.filename,file.source,'text/x-python');
    };
    this.get('download-python-package').onclick=async()=>{
      const file=this.snapshot;
      if(!file||file.view!=='teaching')return;
      try{
        const response=await this.hooks.api('/api/python/teaching-package','POST',
          {project:file.project,digest:file.digest,view:file.view});
        const url=URL.createObjectURL(await response.blob());
        const link=document.createElement('a');
        link.href=url;
        link.download=file.filename.replace(/\.py$/,'.zip');
        link.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
      }catch(error){this.hooks.notify(String(error),'error');}
    };
    this.get('copy-python').onclick=async()=>{
      if(!this.snapshot)return;
      try{
        await navigator.clipboard.writeText(this.snapshot.source);
        this.hooks.notify('已复制当前 Python 文件。');
      }catch{this.hooks.notify('复制失败，请下载文件。','error');}
    };
    this.get('python-code').onclick=event=>{
      const line=(event.target as HTMLElement).closest<HTMLElement>('[data-block]');
      if(!line?.dataset.block)return;
      this.hooks.locate(line.dataset.block);
      this.select(line.dataset.block);
    };
    void this.refresh();
  }

  changed(){
    if(!this.root)return;
    this.invalidate();
    clearTimeout(this.refreshTimer);
    this.refreshTimer=window.setTimeout(()=>void this.refresh(),220);
  }

  private invalidate(){
    this.revision++;
    this.snapshot=undefined;
    this.rows.clear();
    this.active=undefined;
    this.get('python-code').textContent='正在生成代码…';
    this.get('download-python-package').hidden=true;
    this.get<HTMLButtonElement>('copy-python').disabled=true;
    this.get<HTMLButtonElement>('download-python').disabled=true;
    this.update();
  }

  private async refresh(){
    if(!this.root)return;
    clearTimeout(this.refreshTimer);
    this.invalidate();
    const version=this.revision;
    const view=this.view;
    for(const button of this.root.querySelectorAll('[data-view]')){
      button.setAttribute('aria-pressed',String(button.getAttribute('data-view')===view));
    }
    try{
      const project=this.hooks.project();
      const result=await (await this.hooks.api('/api/python/source','POST',{project,view})).json();
      if(version!==this.revision)return;
      this.snapshot={...result,view,project};
      this.draw(this.snapshot!);
      const packageButton=this.get('download-python-package');
      packageButton.hidden=view!=='teaching';
      packageButton.textContent=result.source.includes('arm.play_trajectory(')?'下载教学包（含引用轨迹）':'下载教学包（含运行库）';
      this.get<HTMLButtonElement>('copy-python').disabled=false;
      this.get<HTMLButtonElement>('download-python').disabled=false;
      this.update();
    }catch(error){
      if(version===this.revision)this.get('python-code').textContent=String(error);
    }
  }

  private draw(file:Snapshot){
    const code=this.get('python-code');
    const fragment=document.createDocumentFragment();
    const lines=file.source.split('\n');
    lines.forEach((text,index)=>{
      const row=document.createElement('span');
      row.dataset.line=String(index+1);
      row.textContent=text+(index===lines.length-1?'':'\n');
      const id=file.lines[index+1];
      if(id){
        this.rows.set(id,row);
        row.dataset.block=id;
        row.title='点击定位积木';
      }
      fragment.append(row);
    });
    code.replaceChildren(fragment);
    code.scrollTop=code.scrollLeft=0;
    this.showLine(this.selected);
  }

  select(id:string|null){
    this.selected=id;
    this.showLine(id);
  }

  private showLine(id?:string|null){
    const row=id?this.rows.get(id):undefined;
    if(row===this.active)return;
    this.active?.classList.remove('current-line');
    this.active=row;
    if(row){
      row.classList.add('current-line');
      const code=this.get('python-code');
      const top=row.offsetTop;
      if(top<code.scrollTop||top+row.offsetHeight>code.scrollTop+code.clientHeight)
        code.scrollTop=top-code.clientHeight/3;
    }
  }

  update(){
    if(!this.root)return;
    const state=this.hooks.state();
    const busy=['running','paused'].includes(state?.run.status);
    const run=this.get<HTMLButtonElement>('run-python');
    const mode=state?.mode==='real'?'真机':state?.vision?'MuJoCo':'仿真';
    const caption=this.hooks.browserSimulation?.()?'运行积木':mode+'运行';
    if(run.textContent!==caption)run.textContent=caption;
    run.disabled=!this.snapshot||!state||!this.hooks.owner()||busy||this.pending||state.estop||
      state.mode==='observe'||(state.mode==='real'&&!state.motion_allowed);
    if(busy)this.showLine(state?.run.block);
    const hint=this.get('python-hint');
    const message=this.hooks.browserSimulation?.()?'Python 可复制或下载，仿真执行对应积木。':this.snapshot?.source.includes('arm.read_obb(')||this.snapshot?.source.includes('arm.capture_rgbd(')
      ?'视觉积木需在网页打开原生 MuJoCo 工位后运行。':
      this.view==='teaching'?'单文件在项目根目录预演，教学包可解压后独立预演。':
      this.view==='sdk'?'显示机型 SDK 调用。下载后在项目根目录用 --preview 预演。':
      '含运动学、驱动及工位配置。下载后可用 --preview 预演。';
    if(hint.textContent!==message)hint.textContent=message;
  }

  private output(message:string){
    if(!this.root)return;
    const node=this.get('python-output');
    node.hidden=false;
    node.textContent=message;
    node.scrollTop=node.scrollHeight;
  }

  private async start(){
    const file=this.snapshot;
    if(!file||this.pending)return;
    const mode=this.hooks.state()?.mode;
    if(this.hooks.browserSimulation?.()){
      this.hooks.beforeRun();this.hooks.simulate?.(file.project);return;
    }
    const request={project:file.project,view:file.view,digest:file.digest,mode};
    const submit=async(code?:string)=>{
      if(file!==this.snapshot||mode!==this.hooks.state()?.mode){
        this.hooks.notify('工程或工位已变化，请重新运行。','error');
        return;
      }
      this.pending=true;
      this.update();
      const root=this.root;
      try{
        this.hooks.beforeRun();
        this.output('正在准备…');
        const result=await (await this.hooks.api('/api/python/run','POST',
          {...request,confirmed:mode==='real',unlock_code:code})).json();
        if(root===this.root)void this.poll(result.id);
      }catch(error){
        this.output(String(error));
        this.hooks.notify(String(error),'error');
      }finally{this.pending=false;this.update();}
    };
    if(mode!=='real')return submit();
    this.pending=true;
    this.update();
    try{
      const preview=await (await this.hooks.api('/api/python/preview','POST',request)).json();
      if(file===this.snapshot)this.hooks.confirm(preview,code=>void submit(code));
    }catch(error){this.output(String(error));}
    finally{this.pending=false;this.update();}
  }

  private async poll(id:string){
    clearTimeout(this.pollTimer);
    const root=this.root;
    try{
      const result=await (await this.hooks.api('/api/python/run/'+id)).json();
      if(root!==this.root)return;
      const running=result.status==='running';
      this.output([result.output,running?'运行中…':result.returncode===0?'运行完成':'运行中止，请查看日志。'].filter(Boolean).join('\n'));
      if(running)this.pollTimer=window.setTimeout(()=>void this.poll(id),250);
    }catch(error){if(root===this.root)this.output(String(error));}
  }
}
