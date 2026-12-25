import {dockPickRadius,selectedPose} from './navigation';
import {candidateAngles} from './grasp';
import './web.css';
import {selectGround} from './ground-picker';
import {renderSensor} from './sensor-render';
import {nativeScene} from './native-scene';
import * as T from 'three';
import type {Viewer} from './viewer';

export class LocalWorkcell {
 private worker?:Worker;
 private instance=0;
 get activeScene(){return this.scene;}
 private world=new T.Group();
 private art?:Awaited<ReturnType<typeof nativeScene>>;
 private theme=4;
 private desk:any;
 private get robot(){return this.desk.config.robot;}
 private get trackKey(){return this.robot.id==='piper'?'piper-web-tracks':'web-tracks-'+this.robot.id;}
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
      !Array.isArray(file.samples)||!file.samples.every((s:any)=>Number.isFinite(s.t)&&Array.isArray(s.q)&&s.q.length===this.robot.dof&&s.q.every(Number.isFinite)))throw Error('无效轨迹');
   if(tracks[id]&&JSON.stringify(tracks[id])!==JSON.stringify(file))throw Error('轨迹 ID 冲突 '+id);
   tracks[id]=file;
  }
  localStorage.setItem(this.trackKey,JSON.stringify(tracks));delete project.webTracks;
 }
 private tracks():any{return JSON.parse(localStorage.getItem(this.trackKey)||'{}');}
 private frame:any;
 private meshes:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]=[];
 private status='等待加载';
 private manual=false;
 private images:any;
 private boxes:T.LineSegments<T.EdgesGeometry,T.LineBasicMaterial>[]=[];
 private showBoxes=true;
 private aids={frustum:true,projection:true};
 private guides=new Map<string,T.LineSegments<T.BufferGeometry,T.LineBasicMaterial>>();
 private cameraGuides(frame:any){
  const draw=(key:keyof typeof this.aids,points:T.Vector3[],color:number)=>{
   let lines=this.guides.get(key);
   if(!lines){
    lines=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color}));
    lines.userData.courseOverlay=true;
    lines.frustumCulled=false;
    this.world.add(lines);
    this.guides.set(key,lines);
   }
   lines.visible=this.aids[key]&&points.length>0;
   if(!lines.visible)return;
   if(lines.geometry.getAttribute('position')?.count!==points.length){
    lines.geometry.dispose();
    lines.geometry=new T.BufferGeometry();
   }
   lines.geometry.setFromPoints(points);
  };
  const edges:T.Vector3[]=[],rays:T.Vector3[]=[];
  for(const name of ['overhead','wrist']){
   const {camera,fovy}=frame.cameras[name];
   const [x,y,z,a,b,c,d,e,f,g,h,i]=camera;
   const origin=new T.Vector3(x,y,z),rotation=new T.Matrix3().set(a,b,c,d,e,f,g,h,i);
   const distance=name==='wrist'?.35:.573,half=distance*Math.tan(fovy*Math.PI/360);
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
    new T.Vector3(u*half*4/3,v*half,-distance).applyMatrix3(rotation).add(origin));
   corners.forEach((p,j)=>edges.push(origin,p,p,corners[(j+1)%4]));
   for(const [color,o] of Object.entries<any>(this.images?.[name]?.detections??{})){
    if(name==='wrist'&&this.images.overhead.detections[color])continue;
    rays.push(origin,new T.Vector3(o.x/1000,o.y/1000,o.top));
   }
  }
  draw('frustum',edges,0x19bdff);
  draw('projection',rays,0xff8700);
 }
 private showCandidates=false;
 private selectedTilt=candidateAngles[0];
 private candidateColor='red';
 private candidates:T.Group[]=[];
 private displayCandidates(){
  let count=0;
  for(const g of this.candidates){
   g.visible=this.showCandidates&&g.name===this.candidateColor;
   if(g.visible)count+=g.children.length;
   for(const grip of g.children)if(grip instanceof T.LineSegments){
    const selected=grip.userData.tilt===this.selectedTilt;
    grip.material.color.setHex(selected?0x00ed56:0xab47ff);
    grip.material.opacity=selected?1:.45;
    grip.renderOrder=selected?26:25;
   }
  }
  const selector=this.panel?.querySelector<HTMLSelectElement>('#candidate-angle');
  if(selector)selector.hidden=!this.showCandidates;
  const pick=this.panel?.querySelector('#web-pick');
  if(pick)pick.textContent=this.showCandidates?'抓放所选候选':'视觉抓放';
  const note=this.panel?.querySelector('#candidate-note');
  if(note)note.textContent=!this.showCandidates?'OBB 几何示意 · 未运行 GraspNet':count?
   count+' 个候选 · 绿色已选 '+this.selectedTilt+'° · OBB 几何生成':'未检测到所选工件，请采集 RGB-D';
 }
 showLesson(view:string){
  if(!this.panel)return;
  this.showCandidates=view==='grasp';
  if(this.showCandidates){
   this.candidateColor='blue';
   this.panel.querySelector<HTMLSelectElement>('#web-color')!.value='blue';
  }
  this.panel.querySelector<HTMLInputElement>('#show-candidates')!.checked=this.showCandidates;
  this.displayCandidates();
  if(view==='mask'||view==='depth'){
   const mode=this.panel.querySelector<HTMLSelectElement>('#sensor-mode')!;
   mode.value=view;mode.dispatchEvent(new Event('change'));
   this.panel.querySelector<HTMLCanvasElement>('#camera-overhead')!.closest('details')!.open=true;
  }else{
   const toggle=this.panel.querySelector<HTMLInputElement>('#show-obb')!;
   if(!toggle.checked)toggle.click();
   this.panel.querySelector('#candidate-note')?.scrollIntoView({block:'center'});
  }
 }
 private addCandidates(mesh:T.Object3D,box:T.LineSegments,o:any){
  // Keep the closing axis along local Y. Rotation about Y changes only the approach.
  const group=new T.Group();
  group.name=box.name;group.userData.courseOverlay=true;
  group.matrixAutoUpdate=false;
  group.matrix.copy(box.matrix).multiply(new T.Matrix4().makeRotationZ(o.yaw-o.heading));
  const half=o.breadth/2+.005;
  for(const angle of candidateAngles){
   const points=[ [0,-half,0],[0,-half,.05],[0,-half,.05],[0,half,.05],
    [0,half,.05],[0,half,0],[0,0,.05],[0,0,.085] ];
   const geometry=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p)));
   const grip=new T.LineSegments(geometry,new T.LineBasicMaterial({
    color:angle?0xab47ff:0x00ed56,depthTest:false,depthWrite:false,transparent:true
   }));
   grip.userData.tilt=angle;grip.rotation.y=T.MathUtils.degToRad(angle);grip.renderOrder=25;
   group.add(grip);
  }
  mesh.add(group);this.candidates.push(group);
 }
 private cancelPick?:()=>void;
 private beginPick(){
  if(this.cancelPick){this.cancelPick();return;}
  if(!this.canPick())return;
  const button=this.panel!.querySelector<HTMLButtonElement>('#choose-goal')!;
  button.textContent='取消选点';button.setAttribute('aria-pressed','true');
  const z=this.p.visuals.nodes.find((n:any)=>n.name==='road').pose[2];
  this.cancelPick=selectGround(this.viewer,this.world,z,goal=>{
   this.cancelPick=undefined;button.textContent='三维选点';button.setAttribute('aria-pressed','false');
   if(goal&&this.canPick()){
    this.arrow=this.frame.collision?goal:selectedPose(this.frame.base,goal);this.drawMap();
    this.command({type:'drive',destination:'point',point:goal});
   }
  });
 }
 private canPick(){
  return this.scene==='park'&&!!this.frame&&!this.frame.paused&&!this.state.estop&&
   !this.viewer.dragging&&!this.hasRecording&&!['running','paused'].includes(this.state.run.status)&&
   !!this.panel?.querySelector('#choose-goal')&&!document.hidden;
 }
 private clearBoxes(){
  for(const group of this.candidates){
   group.removeFromParent();
   for(const child of group.children)if(child instanceof T.LineSegments){
    child.geometry.dispose();child.material.dispose();
   }
  }
  this.candidates=[];this.displayCandidates();
  for(const box of this.boxes){for(const child of box.children)if(child instanceof T.ArrowHelper)child.dispose();box.removeFromParent();box.geometry.dispose();box.material.dispose();}
  this.boxes=[];
 }
 private measureBoxes(f:any){
  this.clearBoxes();
  // Estimate in world space. Only after measurement attach the overlay to its moving object.
  const measured={...f.wrist.detections,...f.overhead.detections};
  for(const [name,o] of Object.entries<any>(measured)){
   const mesh=this.meshes[this.p.geoms.findIndex((g:any)=>g.name===name)];
   if(!mesh||o.top<=o.support)continue;
   const size=new T.BoxGeometry(o.length,o.breadth,o.top-o.support);
   const box=new T.LineSegments(new T.EdgesGeometry(size),new T.LineBasicMaterial({
    color:0x00ffde,depthTest:false,depthWrite:false,transparent:true,opacity:.95
   }));
   size.dispose();
   box.matrixAutoUpdate=false;
   box.matrix.makeRotationZ(o.heading).setPosition(o.x/1000,o.y/1000,(o.top+o.support)/2)
    .premultiply(mesh.matrix.clone().invert());
   box.name=name;
   const direction=o.yaw-o.heading;
   for(const sign of [-1,1]){
    const axis=new T.ArrowHelper(new T.Vector3(-Math.sin(direction)*sign,Math.cos(direction)*sign,0),
     new T.Vector3(0,0,(o.top-o.support)/2+.002),o.breadth/2+.016,0xff6b00,.012,.010);
    for(const item of [axis.line,axis.cone]){
     const mat=item.material as T.Material;mat.transparent=true;mat.depthTest=false;mat.depthWrite=false;item.renderOrder=20;
    }
    box.add(axis);
   }
   box.visible=this.showBoxes;box.renderOrder=15;
   mesh.add(box);this.boxes.push(box);this.addCandidates(mesh,box,o);
  }
  this.displayCandidates();
  this.viewer.renderer.domElement.dataset.obbCount=String(this.boxes.length);
 }
 private rgbBuffer?:T.WebGLRenderTarget;
 private lastRgb=0;
 private rgbRequest=0;
 private nextCamera=0;
 private queueRgb(){
  if(this.rgbRequest)return;
  this.rgbRequest=requestAnimationFrame(()=>{this.rgbRequest=0;this.liveRgb();});
 }
 private liveRgb(){
  if(!this.frame||!this.panel?.isConnected||document.hidden||this.frame.paused||
    this.panel.querySelector<HTMLSelectElement>('#sensor-mode')?.value!=='rgb')return;
  const now=performance.now();
  if(now-this.lastRgb<65)return;
  this.lastRgb=now;
  for(let i=0;i<2;i++){
   const name=['overhead','wrist'][this.nextCamera++%2];
   const canvas=this.panel.querySelector<HTMLCanvasElement>('#camera-'+name);
   if(!canvas?.closest('details')?.open)continue;
   this.rgbBuffer??=new T.WebGLRenderTarget(640,480,{colorSpace:T.SRGBColorSpace});
   const {width,height,rgb}=renderSensor(this.viewer,this.world,this.frame.cameras[name],this.rgbBuffer);
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
   canvas.getContext('2d')!.putImageData(new ImageData(rgb,width,height),0,0);
   canvas.dataset.time=String(this.frame.time);
   break;
  }
 }
 private drawImages(){
  if(!this.images||!this.panel)return;
  for(const name of ['overhead','wrist']){
   const canvas=this.panel.querySelector<HTMLCanvasElement>('#camera-'+name);
   if(!canvas)continue;
   const sample=this.images[name];
   const mode=this.panel.querySelector<HTMLSelectElement>('#sensor-mode')?.value;
   const {rgb,width,height,depth}=mode==='rgb'&&sample.preview?sample.preview:sample;
   canvas.width=width;canvas.height=height;
   if(this.panel.querySelector<HTMLSelectElement>('#sensor-mode')?.value==='depth'){
    const pixels=new Uint8ClampedArray(width*height*4);
    for(let i=0;i<depth.length;i++){
     const t=Math.max(0,Math.min(1,depth[i]/.8));
     pixels.set(depth[i]>0?[245*(1-t),220*Math.sin(t*Math.PI),225*t+25,255]:[0,0,0,255],4*i);
    }
    canvas.getContext('2d')!.putImageData(new ImageData(pixels,width,height),0,0);
    continue;
   }
   canvas.getContext('2d')!.putImageData(new ImageData(rgb,width,height),0,0);
  }
  const out=this.panel.querySelector('#detections');
  if(out){
   const detections=this.images.detections;
   const rows=['red','yellow','blue'].map(key=>{
    const v=detections[key];
    const label={red:'红',yellow:'黄',blue:'蓝'}[key];
    const cells=[v?.x,v?.y,v?.z].map(n=>'<td>'+(Number.isFinite(n)?n.toFixed(1):'—')+'</td>').join('');
    return `<tr><th scope="row"><i class="${key}"></i>${label}</th>${cells}</tr>`;
   });
   out.innerHTML=`<table><caption>工件坐标（mm）<span>${this.images.time.toFixed(2)} s</span></caption>
    <thead><tr><th>颜色</th><th>X</th><th>Y</th><th>Z</th></tr></thead>
    <tbody>${rows.join('')}</tbody></table>`;
  }
 }
 private layout='standard';
 private state:any;
 private panel?:HTMLElement;
 onmessage?: (e:{data:string})=>void;
 readyState=1;
 bufferedAmount=0;
 private listeners=new AbortController();
 get hasRecording(){return this.recording||this.samples.length>0;}
 dispose(){
  this.listeners.abort();this.onmessage=undefined;this.viewer.transform.cancel();
  this.reset();document.body.classList.remove('web-static');
 }
 constructor(private p:any,private viewer:Viewer,private warn:(s:string)=>void,private leave?:()=>void,private scene='desk'){
  document.body.classList.add('web-static');
  for(const el of document.querySelectorAll<HTMLButtonElement>('#gizmo-all,#gizmo-translate')){
   el.addEventListener('click',event=>{
    if(!this.viewer.nativeDisplay)return;
    const bar=el.closest('.gizmo-switch')!;
    const current=bar.getAttribute('data-active');
    if(!current||current===el.id){
     const enabled=this.viewer.toggleNativeHandles();
     bar.setAttribute('data-active',enabled?el.id:'');
     if(!enabled)event.stopImmediatePropagation();
    }else bar.setAttribute('data-active',el.id);
   },{capture:true,signal:this.listeners.signal});
  }
  this.desk=p;
  this.state={...p.state,owner:'local',enabled:true};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.command({type:'freeze'});},{signal:this.listeners.signal});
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
  this.cancelPick?.();this.arrow=undefined;
  this.viewer.grid.visible=true;
  this.worker?.terminate();this.worker=undefined;this.instance++;
  cancelAnimationFrame(this.rgbRequest);this.rgbRequest=0;
  this.rgbBuffer?.dispose();this.rgbBuffer=undefined;
  this.clearBoxes();delete this.viewer.renderer.domElement.dataset.obbCount;
  this.guides.clear();
  this.frame=null;this.images=null;
  this.panel?.querySelectorAll<HTMLCanvasElement>('[id^=camera-]').forEach(el=>el.getContext('2d')?.clearRect(0,0,el.width,el.height));
  const out=this.panel?.querySelector('#detections');if(out)out.textContent='';
  this.art?.dispose();this.art=undefined;this.viewer.nativeDisplay=false;
  for(const group of [this.world]){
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
  const base=new URL(this.scene==='desk'?'./web-assets/'+(this.robot.id==='piper'?'':this.robot.id+'/'):'./web-assets/park/',document.baseURI).href;
  try{
   const config=this.scene==='desk'?this.desk:await fetch(base+'manifest.json').then(r=>r.json());
   if(ticket!==this.instance)return;
   this.p=config;
  }catch(e){if(ticket===this.instance)this.fail(String(e));return;}
  try{
   const art=await nativeScene(base,this.p.visuals);
   if(ticket!==this.instance){art.dispose();return;}
   this.art=art;art.theme(this.theme);this.world.add(art.group);
  }catch(e){if(ticket===this.instance)this.fail(String(e));return;}
  this.viewer.scene.add(this.world);
  this.viewer.grid.visible=false;
  this.viewer.nativeDisplay=true;
  document.querySelector('.gizmo-switch')?.setAttribute('data-active','');
  const park=this.scene==='park';
  this.viewer.camera.position.set(...(park?[-1.54,-1.57,1.06]:this.robot.id==='nero'?[-.98,1.34,.89]:[.98,-1.34,.89]) as [number,number,number]);
  this.viewer.controls.target.set(this.robot.id==='nero'?-.18+(this.p.benchX??0)/2:.18,0,park?.015:.23);
  this.viewer.controls.update();
  const w=this.worker=new Worker(new URL('./physics.worker.ts',import.meta.url),{type:'module'});
  w.onerror=e=>{if(w===this.worker)this.fail(e.message||'Worker 加载失败');};
  w.onmessage=({data:f})=>{
   if(f.instance!==this.instance||f.scene!==this.scene)return;
   if(f.type==='images'){
    this.measureBoxes(f);
    if(f.time===this.frame?.time){
     for(const sensor of [f.overhead,f.wrist])sensor.preview=renderSensor(this.viewer,this.world,sensor);
    }
    this.images=f;if(this.frame)this.cameraGuides(this.frame);this.drawImages();return;
   }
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
     mesh.visible=color[3]!==0;
     mesh.castShadow=mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;this.world.add(mesh);return mesh;
    });
   }
   if(f.base.length){
    const [x,y,r]=f.base;
    this.world.rotation.z=-r;
    this.world.position.set(-x*Math.cos(r)-y*Math.sin(r)-.045,x*Math.sin(r)-y*Math.cos(r),0);
   }
   this.art?.update(f.visualFrames);
   f.poses.forEach(([x,y,z,a,b,c,d,e,g,h,i,j]:number[],k:number)=>{
    const m=this.meshes[k];m.matrix.set(a,b,c,x,d,e,g,y,h,i,j,z,0,0,0,1);m.matrixWorldNeedsUpdate=true;
   });
   const moved=this.frame&&this.frame.q.some((v:number,i:number)=>Math.abs(f.q[i]-v)>.0001);
   this.frame=f;this.cameraGuides(f);
   if(this.recording&&!f.paused&&(!this.samples.length||f.time>this.samples.at(-1).time)){
    this.samples.push({q:f.q,time:f.time,t:f.time-(this.samples[0]?.time??f.time)});
    this.state.joint_trajectory.sample_count=this.samples.length;
   }
   Object.assign(this.state,{run:f.run,enabled:f.enabled});
   const {q,gripper,ee,quat,time,collision}=f;
   Object.assign(this.state,{q,gripper,ee,ee_quat:quat,vision:{time,collision,api_version:5},err:collision||null});
   Object.assign(this.state.sim,{q,gripper,enabled:true,source:'mujoco'});
   this.status=collision||(f.heldPart>=0&&f.run.status==='stopped'?'已脱离，仍夹持工件。恢复机械臂初始姿态可松开。':f.paused?'已暂停':(f.run.operation==='park-warehouse03'&&f.run.status!=='error'?f.run.vision_phase:undefined)??time.toFixed(2)+' s · 接触 '+f.contacts.length);
   this.emit(this.state);
   this.viewer.applyPhysics(q,gripper,f.jaws);
   this.queueRgb();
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
  ctx.beginPath();ctx.arc(-.045,0,dockPickRadius,0,2*Math.PI);
  ctx.lineWidth=.04;ctx.strokeStyle='#00816e';ctx.stroke();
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
  if(!this.canPick())this.cancelPick?.();
  if(!panel?.querySelector('#web-status'))return;
  this.drawMap();
  panel.querySelector<HTMLButtonElement>('#choose-goal')!.disabled=!this.canPick();
  panel.querySelector<HTMLButtonElement>('#park-arm-reset')!.disabled=!this.canPick();
  panel.querySelector<HTMLElement>('#park-recovery')!.hidden=!this.frame?.collision;
  panel.querySelector<HTMLSelectElement>('#native-theme')!.hidden=this.scene==='park';
  const count=panel.querySelector('#obb-count');
  if(count)count.textContent=String(this.boxes.length);
  panel.querySelector('#web-status')!.textContent=this.status+(this.frame?.base.length?' · '+this.frame.base.map((n:number)=>n.toFixed(4)).join(' / '):'');
  const park=this.scene==='park';
  panel.querySelector<HTMLElement>('#nav-controls')!.hidden=!park;
  const color=panel.querySelector<HTMLSelectElement>('#web-color')!;
  color.closest('.vision-actions')!.toggleAttribute('hidden',park);
  for(const key of ['web-layout','show-obb','show-candidates','candidate-angle','candidate-note','detections'])
   panel.querySelector('#'+key)?.classList.toggle('hidden',park);

  panel.querySelectorAll<HTMLButtonElement>('[data-drive],[data-park-task],#web-pick,#web-sense,#candidate-angle,#show-candidates,#web-color').forEach(el=>el.disabled=!this.frame||!!this.frame.collision||this.state.estop||['running','paused'].includes(this.state.run.status));
  panel.querySelector<HTMLButtonElement>('#web-resume')!.hidden=!this.frame?.paused;
  panel.querySelectorAll<HTMLInputElement>('[data-axis]').forEach((el,i)=>{
   const v=i===this.robot.dof?this.state.gripper:this.state.q[i];
   el.disabled=!this.frame||['running','paused'].includes(this.state.run.status)||!!this.frame.paused||!!this.frame.collision||this.state.estop;
   if(!el.matches(':active'))el.value=String(v);
   el.nextElementSibling!.textContent=v.toFixed(2)+(i===this.robot.dof?' mm':'°');
  });
 }
 mount(panel:HTMLElement){
  this.panel=panel;
  panel.innerHTML=`<section class="vision-workcell"><h3>MuJoCo · ${this.robot.name}</h3>
  <select aria-label="仿真场景" id="web-scene"><option value="desk">${this.robot.name} 桌面工位</option>${this.robot.id==='piper'?'<option value="park">SCOUT MINI + PiPER 工业园区</option>':''}</select>
  <div id="nav-controls" hidden><div class="vision-actions"><button data-drive="dock">到达抓取区</button><button data-park-task>抓取轮子和车架，固定路线投放到 03</button><button data-drive="home">返回起点</button></div><label class="nav-speed">车速 <input id="nav-speed" type="range" min="50" max="135" value="100" step="5"><output>100%</output></label><button id="choose-goal" class="primary" aria-pressed="false">三维选点</button>
  <button id="park-arm-reset">恢复机械臂初始姿态</button>
  <small id="park-recovery" hidden>碰撞已停机。三维选点可将底盘移至无碰撞位置。复位仅重置机械臂和夹爪，工件会松开。</small>
  <small>在地面按住左键设置位置，拖出朝向，松开导航。右键取消。</small>
  <details><summary>定点导航</summary>
  <canvas id="park-map" width="400" height="300" title="拖出目标位置和朝向" style="touch-action:none;width:100%;cursor:crosshair"></canvas>
  <small>从底盘中心拖动可原地转向</small><button data-drive="point">前往箭头位置</button></details></div>
  <select id="native-theme" aria-label="工位环境"><option value="4">工业教学实验室</option><option value="5">智能制造工作站</option><option value="2">摄影棚</option></select>
  <select aria-label="工件摆位" id="web-layout"><option value="standard">标准摆位</option><option value="shifted">移位摆位</option></select>
  <div class="vision-actions"><button id="vision-enable" class="primary">加载 / 重置</button><button id="vision-disable">退出工位</button>
  <button id="web-resume">恢复</button></div><p id="web-status" role="status"></p>
  ${[...this.p.config.limits,this.p.config.gripper_width_limits].map(([a,b],i)=>`<label style="display:grid;grid-template-columns:36px minmax(50px,1fr) 80px;align-items:center;gap:6px;margin:6px 0">${i===this.robot.dof?'夹爪':'J'+(i+1)}<input style="width:100%" type="range" data-axis="${i}" min="${a}" max="${b}" step="0.01"><output style="text-align:right;font-variant-numeric:tabular-nums"></output></label>`).join('')}
  <div class="vision-actions"><select id="web-color" aria-label="抓取工件">${this.scene==='park'?'<option value="red">黑色轮子</option><option value="blue">黑色车架</option>':'<option value="red">红方块</option><option value="blue">蓝长方块</option><option value="yellow">黄圆柱</option>'}</select>
  <button id="web-pick" class="primary">视觉抓放</button><button id="web-sense">采集 RGB-D</button></div>
  <label><input type="checkbox" id="show-frustum"> 相机视锥体</label>
  <label><input type="checkbox" id="show-projection"> 相机投影线</label>
  <label><input type="checkbox" id="show-obb" ${this.showBoxes?'checked':''}> 工件 OBB · <span id="obb-count">0</span></label>
  <small>${this.scene==='park'?'黑色轮子和车架可在固定路线任务中送往 03 仓库。':'橙色双箭头为短轴或对称件夹取方向'}</small>
  <label><input type="checkbox" id="show-candidates" ${this.showCandidates?'checked':''}> GraspNet · 抓取候选示意</label>
  <select aria-label="选择抓取候选" id="candidate-angle">${candidateAngles.map((a,i)=>`<option value="${a}">候选 ${i+1} · 倾角 ${a}°</option>`).join('')}</select>
  <small id="candidate-note"></small>
  <div id="detections"></div>
  <select id="sensor-mode" aria-label="相机通道"><option value="rgb">实时 RGB · 640 × 480</option><option value="mask">采集帧 · 识别输入 · 320 × 240</option><option value="depth">深度 · 近红远蓝 0–800 mm</option></select>
  <details><summary>俯视相机</summary><canvas id="camera-overhead" width="256" height="192" style="width:100%"></canvas></details>
  <details><summary>腕部相机</summary><canvas id="camera-wrist" width="256" height="192" style="width:100%"></canvas></details></section>`;
  this.drawImages();
  for(const camera of panel.querySelectorAll<HTMLCanvasElement>('[id^=camera-]')){
   const details=camera.closest('details')!;
   details.ontoggle=()=>{
    if(details.open){
     this.lastRgb=0;this.liveRgb();
     camera.scrollIntoView({block:'nearest'});
    }
   };
  }
  panel.querySelector<HTMLButtonElement>('#web-sense')!.onclick=()=>this.command({type:'sense'});
  panel.querySelector<HTMLButtonElement>('#web-pick')!.onclick=()=>{
   if(this.hasRecording){this.warn('请先保存轨迹');return;}
   this.command({type:'pick',tilt:this.showCandidates?this.selectedTilt:undefined,color:panel.querySelector<HTMLSelectElement>('#web-color')!.value});
  };
  panel.querySelector<HTMLSelectElement>('#sensor-mode')!.onchange=()=>{
   if(!this.images&&panel.querySelector<HTMLSelectElement>('#sensor-mode')!.value!=='rgb'){
    panel.querySelectorAll<HTMLCanvasElement>('[id^=camera-]').forEach(c=>c.getContext('2d')?.clearRect(0,0,c.width,c.height));
    this.command({type:'sense'});
   }else this.drawImages();
  };
  const color=panel.querySelector<HTMLSelectElement>('#web-color')!;
  color.value=this.candidateColor;
  color.onchange=()=>{this.candidateColor=color.value;this.displayCandidates();};
  const selector=panel.querySelector<HTMLSelectElement>('#candidate-angle')!;
  selector.value=String(this.selectedTilt);
  selector.onchange=()=>{this.selectedTilt=Number(selector.value);this.displayCandidates();};
  const candidates=panel.querySelector<HTMLInputElement>('#show-candidates')!;
  candidates.onchange=()=>{this.showCandidates=candidates.checked;this.displayCandidates();};
  this.displayCandidates();
  for(const key of ['frustum','projection'] as const){
   const aid=panel.querySelector<HTMLInputElement>('#show-'+key)!;
   aid.checked=this.aids[key];
   aid.onchange=()=>{
    this.aids[key]=aid.checked;
    if(this.frame)this.cameraGuides(this.frame);
   };
  }
  const toggle=panel.querySelector<HTMLInputElement>('#show-obb')!;
  toggle.onchange=()=>{
   this.showBoxes=toggle.checked;
   this.boxes.forEach(box=>box.visible=this.showBoxes);
   if(!this.boxes.length&&this.showBoxes)this.command({type:'sense'});
  };
  const scene=panel.querySelector<HTMLSelectElement>('#web-scene')!;
  scene.value=this.scene;
  scene.onchange=()=>{
   if(this.recording||this.samples.length){scene.value=this.scene;this.warn('请先保存轨迹');return;}
   this.scene=scene.value;void this.start();
  };
  panel.querySelector<HTMLButtonElement>('#park-arm-reset')!.onclick=()=>{
   if(this.canPick()){this.cancelPick?.();this.command({type:'arm-reset'});}
  };
  panel.querySelector<HTMLButtonElement>('#choose-goal')!.onclick=()=>this.beginPick();
  panel.querySelector<HTMLButtonElement>('[data-park-task]')!.onclick=()=>this.command({type:'park-task'});
  const navSpeed=panel.querySelector<HTMLInputElement>('#nav-speed')!;
  const navSpeedOutput=navSpeed.nextElementSibling as HTMLOutputElement;
  navSpeed.oninput=()=>{navSpeedOutput.value=navSpeed.value+'%';this.command({type:'nav-rate',value:navSpeed.valueAsNumber/100});};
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
   if(point){this.arrow=selectedPose(this.frame.base,point);this.drawMap();}
   this.command({type:'drive',destination,point});
  });
  const theme=panel.querySelector<HTMLSelectElement>('#native-theme')!;
  theme.value=String(this.theme);
  theme.onchange=()=>{this.theme=Number(theme.value);this.art?.theme(this.theme);this.viewer.renderer.shadowMap.needsUpdate=true;};
  const layout=panel.querySelector<HTMLSelectElement>('#web-layout')!;
  layout.value=this.layout;layout.onchange=()=>{this.layout=layout.value;this.start();};
  panel.querySelector<HTMLButtonElement>('#vision-enable')!.onclick=()=>this.start();
  panel.querySelector<HTMLButtonElement>('#vision-disable')!.onclick=()=>{if(this.samples.length||this.recording){this.warn('请先保存轨迹');return;}if(this.leave){this.leave();return;}this.reset();this.status='已退出';this.update();};
  panel.querySelector<HTMLButtonElement>('#web-resume')!.onclick=()=>this.command({type:'resume'});
  panel.querySelectorAll<HTMLInputElement>('[data-axis]').forEach((el,i)=>el.oninput=()=>{
   this.manual=true;
   const q=this.state.q.slice();q[i]=el.valueAsNumber;
   this.command(i===this.robot.dof?{type:'grip',width:q[i]}:{type:'joints',q});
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
  if(c.type==='set_mode'){this.warn('请先退出浏览器工位');return;}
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
    localStorage.setItem(this.trackKey,JSON.stringify(tracks));
    this.samples=[];capture.unsaved=false;capture.revision++;
    return Response.json({file});
   }else{
    if(!Object.hasOwn(tracks,key))throw Error('轨迹不存在');
    if(method==='DELETE')delete tracks[key];else tracks[key].name=data.name;
    localStorage.setItem(this.trackKey,JSON.stringify(tracks));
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
