import './web.css';
import * as T from 'three';
import type {Viewer} from './viewer';

export class LocalWorkcell {
 private worker?:Worker;
 private instance=0;
 private scene='desk';
 private world=new T.Group();
 private vehicle=new T.Group();
 private desk:any;
 private serial=0;
 private target=0;
 private samples:any[]=[];
 private recording=false;
 pack(project:any){
  const tracks=this.tracks(),selected:any={};
  JSON.stringify([project.program,project.functions],(k,v)=>{
   if(k==='trajectory_id'){
    if(!Object.hasOwn(tracks,v))throw Error('缺少轨迹 '+v);
    selected[v]=tracks[v];
   }
   return v;
  });
  if(Object.keys(selected).length)project.webTracks=selected;
 }
 unpack(project:any){
  if(!project.webTracks)return;
  const tracks=this.tracks();
  for(const [id,file] of Object.entries<any>(project.webTracks)){
   if(!/^[0-9a-f-]{36}$/i.test(id)||id!==file.id||typeof file.name!=='string'||
      !Array.isArray(file.samples)||!file.samples.every((s:any)=>Number.isFinite(s.t)&&Array.isArray(s.q)&&s.q.length===6&&s.q.every(Number.isFinite)))throw Error('无效轨迹');
   if(tracks[id]&&JSON.stringify(tracks[id])!==JSON.stringify(file))throw Error('轨迹 ID 冲突 '+id);
   tracks[id]=file;
  }
  localStorage.setItem('piper-web-tracks',JSON.stringify(tracks));delete project.webTracks;
 }
 private tracks():any{return JSON.parse(localStorage.getItem('piper-web-tracks')||'{}');}
 private frame:any;
 private meshes:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]=[];
 private status='等待加载';
 private manual=false;
 private images:any;
 private drawImages(){
  if(!this.images||!this.panel)return;
  for(const name of ['overhead','wrist']){
   const canvas=this.panel.querySelector<HTMLCanvasElement>('#camera-'+name);
   if(!canvas)continue;
   const {rgb,width,height}=this.images[name];
   canvas.getContext('2d')!.putImageData(new ImageData(rgb,width,height),0,0);
  }
  const out=this.panel.querySelector('#detections');
  if(out)out.textContent=this.images.time.toFixed(2)+' s · '+Object.entries<any>(this.images.detections)
   .map(([k,v])=>({red:'红',blue:'蓝',yellow:'黄'}[k]+' '+[v.x,v.y,v.z].map(n=>n.toFixed(1)).join(', '))).join(' · ')+' mm';
 }
 private layout='standard';
 private state:any;
 private panel?:HTMLElement;
 onmessage?: (e:{data:string})=>void;
 readyState=1;
 bufferedAmount=0;
 constructor(private p:any,private viewer:Viewer,private warn:(s:string)=>void){
  document.body.classList.add('web-static');
  this.desk=p;
  this.state={...p.state,owner:'local',enabled:true};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.command({type:'freeze'});});
  queueMicrotask(()=>{
   this.emit({type:'welcome',owner:'local',client:'local',session:'local'});
   this.emit(this.state);
  });
 }
 private emit(m:any){this.onmessage?.({data:JSON.stringify(m)});}
 private command(c:any){
  this.worker?.postMessage({...c,scene:this.scene,instance:this.instance,seq:++this.serial});
 }
 private reset(){
  this.viewer.grid.visible=true;
  this.worker?.terminate();this.worker=undefined;this.instance++;
  this.frame=null;this.images=null;
  this.panel?.querySelectorAll<HTMLCanvasElement>('[id^=camera-]').forEach(el=>el.getContext('2d')?.clearRect(0,0,el.width,el.height));
  const out=this.panel?.querySelector('#detections');if(out)out.textContent='';
  for(const group of [this.world,this.vehicle]){
   group.removeFromParent();
   for(const child of group.children as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]){child.geometry.dispose();child.material.dispose();}
   group.clear();group.position.set(0,0,0);group.rotation.set(0,0,0);
  }
  for(const m of this.meshes){m.removeFromParent();m.geometry.dispose();m.material.dispose();}
  this.meshes=[];
  this.state={...this.p.state,owner:'local',enabled:true,estop:this.state.estop};
  this.emit(this.state);
 }
 private async start(){
  if(this.recording||this.samples.length){this.warn('请先保存录制轨迹');return;}
  this.reset();
  this.status='正在加载 MuJoCo…';this.update();
  const ticket=this.instance;
  const base=new URL(this.scene==='desk'?'./web-assets/':'./web-assets/park/',document.baseURI).href;
  try{
   const config=this.scene==='desk'?this.desk:await fetch(base+'manifest.json').then(r=>r.json());
   if(ticket!==this.instance)return;
   this.p=config;
  }catch(e){if(ticket===this.instance)this.fail(String(e));return;}
  this.viewer.scene.add(this.world,this.vehicle);
  if(this.scene==='park'){
   this.viewer.grid.visible=false;
   for(const g of this.p.env){
    const [a,b,c]=g.size;
    const m=new T.Mesh(new T.BoxGeometry(2*a,2*b,g.plane?.002:2*c),new T.MeshStandardMaterial({color:new T.Color().fromArray(g.color).convertSRGBToLinear()}));
    const [u,v,w,h,i,j,k,l,n]=g.rot;
    m.matrixAutoUpdate=false;m.matrix.set(u,v,w,g.pos[0],h,i,j,g.pos[1],k,l,n,g.pos[2],0,0,0,1);
    this.world.add(m);
   }
   const part=(geometry:T.BufferGeometry,color:number,x:number,y:number,z:number)=>{
    const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color}));m.position.set(x-.045,y,z);this.vehicle.add(m);
   };
   part(new T.BoxGeometry(.56,.34,.142),0x27313d,0,0,-.166);
   part(new T.BoxGeometry(.33,.24,.096),0xd8dfe3,0,0,-.048);
   for(const x of [-.16,.16])for(const y of [-.208,.208]){
    part(new T.CylinderGeometry(.08,.08,.075,32),0x1a2027,x,y,-.2665);
    part(new T.CylinderGeometry(.046,.046,.078,24),0x9babb7,x,y,-.2665);
   }
   this.viewer.camera.position.set(-1.45,-1.6,1.15);this.viewer.controls.target.set(.28,0,.12);
  }
  const w=this.worker=new Worker(new URL('./physics.worker.ts',import.meta.url),{type:'module'});
  w.onerror=e=>{if(w===this.worker)this.fail(e.message||'Worker 加载失败');};
  w.onmessage=({data:f})=>{
   if(f.instance!==this.instance||f.scene!==this.scene)return;
   if(f.type==='images'){this.images=f;this.drawImages();return;}
   if(f.type==='solution'){
    this.send(JSON.stringify({...f.request,type:'target_joints',solution:true,q:f.q}));return;
   }
   if(f.type==='failure'&&f.request?.type==='target_update'){
    this.emit({type:'target_error',msg:f.message,seq:f.request.seq});
    this.send(JSON.stringify({type:'target_begin'}));this.warn(f.message);return;
   }
   if(f.type==='log'){this.emit(f);return;}
   if(f.type==='failure'){this.fail(f.message);return;}
   if(!this.frame){
    if(document.hidden)this.command({type:'freeze'});
    this.meshes=this.p.geoms.map(({size:[x,y,z],color,cylinder}:any)=>{
     const geometry=cylinder?new T.CylinderGeometry(x,x,y*2,36).rotateX(Math.PI/2):new T.BoxGeometry(x*2,y*2,z*2);
     const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color:new T.Color().fromArray(color).convertSRGBToLinear()}));
     mesh.matrixAutoUpdate=false;this.world.add(mesh);return mesh;
    });
   }
   if(f.base.length){
    const [x,y,r]=f.base;
    this.world.rotation.z=-r;
    this.world.position.set(-x*Math.cos(r)-y*Math.sin(r)-.045,x*Math.sin(r)-y*Math.cos(r),0);
   }
   f.poses.forEach(([x,y,z,a,b,c,d,e,g,h,i,j]:number[],k:number)=>{
    const m=this.meshes[k];m.matrix.set(a,b,c,x,d,e,g,y,h,i,j,z,0,0,0,1);m.matrixWorldNeedsUpdate=true;
   });
   const moved=this.frame&&this.frame.q.some((v:number,i:number)=>Math.abs(f.q[i]-v)>.0001);
   this.frame=f;
   if(this.recording&&!f.paused&&(!this.samples.length||f.time>this.samples.at(-1).time)){
    this.samples.push({q:f.q,time:f.time,t:f.time-(this.samples[0]?.time??f.time)});
    this.state.joint_trajectory.sample_count=this.samples.length;
   }
   Object.assign(this.state,{run:f.run,enabled:f.enabled});
   const {q,gripper,ee,quat,time,collision}=f;
   Object.assign(this.state,{q,gripper,ee,ee_quat:quat,vision:{time,collision,api_version:5},err:collision||null});
   Object.assign(this.state.sim,{q,gripper,enabled:true,source:'mujoco'});
   this.status=collision||(f.paused?'已暂停':time.toFixed(2)+' s · 接触 '+f.contacts.length);
   this.emit(this.state);
   if(moved&&!this.viewer.dragging&&this.target&&f.run.status!=='running'&&this.manual){
    this.send(JSON.stringify({type:'target_begin'}));
   }
   this.update();
  };
  this.command({type:'load',manifest:this.p,base,layout:this.layout});
 }
 private fail(s:string){if(!this.frame)this.reset();this.warn(s);this.status=s;this.update();}
 private arrow?:number[];
 private drawMap(){
  const canvas=this.panel?.querySelector<HTMLCanvasElement>('#park-map');
  if(!canvas||this.scene!=='park')return;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#eef2f5';ctx.fillRect(0,0,400,300);
  ctx.save();ctx.translate(350,150);ctx.scale(50,-50);
  ctx.fillStyle='#637487';
  for(const [x,y,w,h] of [[-2.75,.12,.96,1.02],[-5.85,2.35,1.12,.74],[-1.4,-2.48,1.22,.64],[.334,0,.396,.382]])ctx.fillRect(x-w/2,y-h/2,w,h);
  const mark=([x,y,r]:number[],color:string)=>{
   ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.fillStyle=color;
   ctx.beginPath();ctx.moveTo(.33,0);ctx.lineTo(-.22,.18);ctx.lineTo(-.12,0);ctx.lineTo(-.22,-.18);ctx.fill();ctx.restore();
  };
  if(this.frame?.base.length)mark(this.frame.base,'#1566df');
  if(this.arrow)mark(this.arrow,'#cc5400');
  ctx.restore();
 }
 private update(){
  const panel=this.panel;
  if(!panel?.querySelector('#web-status'))return;
  this.drawMap();
  panel.querySelector('#web-status')!.textContent=this.status+(this.frame?.base.length?' · '+this.frame.base.map((n:number)=>n.toFixed(4)).join(' / '):'');
  panel.querySelector<HTMLElement>('#nav-controls')!.hidden=this.scene!=='park';
  panel.querySelectorAll<HTMLButtonElement>('[data-drive],#web-pick,#web-sense').forEach(el=>el.disabled=!this.frame||this.state.estop||['running','paused'].includes(this.state.run.status));
  panel.querySelector<HTMLButtonElement>('#web-resume')!.hidden=!this.frame?.paused;
  panel.querySelectorAll<HTMLInputElement>('[data-axis]').forEach((el,i)=>{
   const v=i===6?this.state.gripper:this.state.q[i];
   el.disabled=!this.frame||['running','paused'].includes(this.state.run.status)||!!this.frame.paused||!!this.frame.collision||this.state.estop;
   if(!el.matches(':active'))el.value=String(v);
   el.nextElementSibling!.textContent=v.toFixed(2)+(i===6?' mm':'°');
  });
 }
 mount(panel:HTMLElement){
  this.panel=panel;
  panel.innerHTML=`<section class="vision-workcell"><h3>MuJoCo · PiPER</h3>
  <select aria-label="仿真场景" id="web-scene"><option value="desk">PiPER 桌面工位</option><option value="park">SCOUT MINI + PiPER 工业园区</option></select>
  <div id="nav-controls" hidden><div class="vision-actions"><button data-drive="dock">到达抓取区</button><button data-drive="home">返回起点</button></div><details><summary>定点导航</summary>
  <canvas id="park-map" width="400" height="300" title="拖出目标位置和朝向" style="touch-action:none;width:100%;cursor:crosshair"></canvas>
  <button data-drive="point">前往箭头位置</button></details></div>
  <select aria-label="工件摆位" id="web-layout"><option value="standard">标准摆位</option><option value="shifted">移位摆位</option></select>
  <div class="vision-actions"><button id="vision-enable" class="primary">加载 / 重置</button><button id="vision-disable">退出工位</button>
  <button id="web-resume">恢复</button></div><p id="web-status" role="status"></p>
  ${[...this.p.config.limits,[3,65]].map(([a,b],i)=>`<label style="display:grid;grid-template-columns:36px minmax(50px,1fr) 80px;align-items:center;gap:6px;margin:6px 0">${i===6?'夹爪':'J'+(i+1)}<input style="width:100%" type="range" data-axis="${i}" min="${a}" max="${b}" step="0.01"><output style="text-align:right;font-variant-numeric:tabular-nums"></output></label>`).join('')}
  <div class="vision-actions"><select id="web-color" aria-label="抓取工件"><option value="red">红方块</option><option value="blue">蓝长方块</option><option value="yellow">黄圆柱</option></select>
  <button id="web-pick" class="primary">视觉抓放</button><button id="web-sense">采集 RGB-D</button></div>
  <p id="detections"></p>
  <details><summary>俯视相机</summary><canvas id="camera-overhead" width="256" height="192" style="width:100%"></canvas></details>
  <details><summary>腕部相机</summary><canvas id="camera-wrist" width="256" height="192" style="width:100%"></canvas></details></section>`;
  this.drawImages();
  panel.querySelector<HTMLButtonElement>('#web-sense')!.onclick=()=>this.command({type:'sense'});
  panel.querySelector<HTMLButtonElement>('#web-pick')!.onclick=async()=>{
   const color=panel.querySelector<HTMLSelectElement>('#web-color')!.value,instance=this.instance;
   try{
    const project=await (await this.api('/api/examples/12-mujoco-sort.piper.json','GET',null)).json();
    if(instance!==this.instance)return;
    project.program=[...project.program.slice(0,5),project.program.find((n:any)=>n.condition?.color===color)];
    this.send(JSON.stringify({type:'run',project}));
   }catch(e){this.warn(String(e));}
  };
  const scene=panel.querySelector<HTMLSelectElement>('#web-scene')!;
  scene.value=this.scene;
  scene.onchange=()=>{
   if(this.recording||this.samples.length){scene.value=this.scene;this.warn('请先保存轨迹');return;}
   this.scene=scene.value;void this.start();
  };
  const map=panel.querySelector<HTMLCanvasElement>('#park-map')!;
  const xy=(ev:PointerEvent)=>{
   const b=map.getBoundingClientRect();
   return [(ev.clientX-b.left)*8/b.width-7,3-(ev.clientY-b.top)*6/b.height];
  };
  map.onpointerdown=ev=>{map.setPointerCapture(ev.pointerId);this.arrow=[...xy(ev),0];this.drawMap();};
  map.onpointermove=ev=>{
   if(!map.hasPointerCapture(ev.pointerId)||!this.arrow)return;
   const [x,y]=xy(ev);this.arrow[2]=Math.atan2(y-this.arrow[1],x-this.arrow[0]);this.drawMap();
  };
  panel.querySelectorAll<HTMLButtonElement>('[data-drive]').forEach(el=>el.onclick=()=>{
   const destination=el.dataset.drive,point=destination==='point'?this.arrow:undefined;
   if(destination==='point'&&!point){this.warn('请先选择目标');return;}
   this.command({type:'drive',destination,point});
  });
  const layout=panel.querySelector<HTMLSelectElement>('#web-layout')!;
  layout.value=this.layout;layout.onchange=()=>{this.layout=layout.value;this.start();};
  panel.querySelector<HTMLButtonElement>('#vision-enable')!.onclick=()=>this.start();
  panel.querySelector<HTMLButtonElement>('#vision-disable')!.onclick=()=>{if(this.samples.length||this.recording){this.warn('请先保存轨迹');return;}this.reset();this.status='已退出';this.update();};
  panel.querySelector<HTMLButtonElement>('#web-resume')!.onclick=()=>this.command({type:'resume'});
  panel.querySelectorAll<HTMLInputElement>('[data-axis]').forEach((el,i)=>el.oninput=()=>{
   this.manual=true;
   const q=this.state.q.slice();q[i]=el.valueAsNumber;
   this.command(i===6?{type:'grip',width:q[i]}:{type:'joints',q});
  });
  if(!this.worker)this.start();else this.update();
 }
 send(raw:string){
  const c=JSON.parse(raw),s=this.state;
  if(['stop','estop','estop_clear'].includes(c.type)){
   if(c.type!=='stop')s.estop=c.type==='estop';
   this.command({type:'stop'});this.emit(s);this.emit({type:'estop',active:s.estop});return;
  }
  if(c.type==='return_zero'){this.send(JSON.stringify({type:'run',project:{schema:1,program:[{op:'enable'},{op:'zero'}]}}));return;}
  if(c.type==='settings'||c.type==='speed_override'){
   const speed=c.type==='settings'?c.settings.speed:c.value*this.p.config.settings.speed;
   if(speed>0&&speed<=100){s.speed=speed;this.command({type:'rate',value:speed/100});}
   return;
  }
  if(c.type==='motion_lock'){s.motion_unlocked=false;return;}
  if(c.type==='target_clear')return;
  if(c.type==='pause'||c.type==='resume'){this.command(c);return;}
  if(c.type==='run'||c.type==='joint_trajectory_play'){
   if(!this.frame||s.estop||this.recording){this.warn('请进入 MuJoCo 并停止录制或解除急停');return;}
   this.manual=false;
   const project=c.project??{schema:1,program:[{op:'trajectory',trajectory_id:c.id}]};
   this.command({...c,type:'run',project,tracks:this.tracks()});return;
  }
  if(c.type==='target_update'&&this.frame&&!s.estop){this.command(c);return;}
  if(c.type==='target_joints')this.manual=false;
  if(c.type==='target_begin'||c.type==='target_joints'){
   if(c.type==='target_begin')this.target++;
   else if(this.frame&&!s.estop&&!c.solution)this.command({type:'joints',q:c.q});
   const seq=c.seq||0;
   this.emit({type:'target_state',target:{id:'local'+this.target,source:'sim',start:{q:s.q,gripper:s.gripper},
    seq,solved_seq:seq,solution_seq:seq,status:'valid',q:c.q||s.q,gripper:s.gripper,xyz:c.xyz||s.ee.slice(0,3),quat:c.quat||s.ee_quat,ee:s.ee}});
   return;
  }
  if(c.type==='gripper_move'&&this.frame&&!s.estop){this.command({type:'grip',width:c.width});return;}
  this.warn('静态工位暂不支持 '+c.type);
 }
 async api(path:string,method:string,data:any){
  if(path.startsWith('/api/joint-trajectories')){
   const tracks=this.tracks(),key=path.split('/')[3],capture=this.state.joint_trajectory;
   if(!key)return Response.json(Object.values(tracks));
   if(key==='start'){
    if(!this.frame||this.recording||this.samples.length)throw Error('请检查工位与未保存轨迹');
    this.recording=true;
    Object.assign(capture,{source:'mujoco_joint_feedback',recording:true,sample_count:0,sample_hz:30});
   }else if(key==='stop'){
    this.recording=false;capture.recording=false;
    if(this.samples.length<2){this.samples=[];return Response.json({file:null});}
    capture.unsaved=true;
    const id=crypto.randomUUID(),file={id,source:'mujoco_joint_feedback',name:'仿真轨迹 '+new Date().toLocaleString(),
     duration:this.samples.at(-1).t,sample_count:this.samples.length,sample_hz:30,samples:this.samples};
    tracks[id]=file;
    localStorage.setItem('piper-web-tracks',JSON.stringify(tracks));
    this.samples=[];capture.unsaved=false;capture.revision++;
    return Response.json({file});
   }else{
    if(!Object.hasOwn(tracks,key))throw Error('轨迹不存在');
    if(method==='DELETE')delete tracks[key];else tracks[key].name=data.name;
    localStorage.setItem('piper-web-tracks',JSON.stringify(tracks));
   }
   return Response.json({});
  }
  if(path==='/api/examples')return fetch('./web-assets/examples.json');
  if(path.startsWith('/api/examples/')&&method==='GET')return fetch('./web-assets/'+path.split('/').pop());
  if(path==='/api/projects'||path.startsWith('/api/projects/')){
   const key='web-project:'+path.slice(14);
   if(method==='POST'){localStorage.setItem(key,JSON.stringify(data));return Response.json({saved:data.name});}
   if(path==='/api/projects')return Response.json(Object.keys(localStorage).filter(k=>k.startsWith('web-project:')).map(k=>({name:decodeURIComponent(k.slice(12)),file:decodeURIComponent(k.slice(12))})));
   return new Response(localStorage.getItem(key));
  }
  throw Error('静态版不可用 '+path);
 }
}
