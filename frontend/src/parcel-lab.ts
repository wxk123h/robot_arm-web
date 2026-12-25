import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {nativeScene} from './native-scene';
import {defaults,allowedRates,graspAngles} from './parcel';
import {width,height} from './parcel-camera';
import {parcelBlocks} from './parcel-blocks';
import './parcel.css';

type Api=(path:string,method:string,data:object)=>Promise<Response>;
const settings=[
 ['speed','带速 mm/s',0,150],['interval','上料间隔 s',2,15],['count','总件数（0 连续）',0,100],
 ['ratio','白袋占比 %',0,100],['angle','随机偏角 ±°',0,45],['offset','横向偏移 ±mm',0,24],['seed','随机种子',1,999999]
] as const;

export async function openParcel(robot:string,native:boolean,api:Api,ready:()=>boolean){
 if(document.getElementById('parcel-lab')||!ready())throw Error('请先取得控制权并退出其他工位，切换到空闲仿真');
 const root=document.createElement('div');
 root.id='parcel-lab';
 root.className=native?'parcel-native':'parcel-inline';
 root.innerHTML=`<section class="parcel-center"><header><strong>快递工厂 · ${robot.toUpperCase()}　${native?'原生':'浏览器'} MuJoCo</strong>
 <button data-act="blocks">积木实验</button><button data-act="home">复位视角</button><button data-act="close">退出工位</button></header>
 <div class="parcel-view"><canvas></canvas><div class="parcel-camera">全局相机 RGB-D · 俯视抓取区<canvas width="${width}" height="${height}"></canvas></div>
 <div class="parcel-readout">正在装载工厂和机械臂…</div>
 <section class="parcel-editor" hidden><div></div><footer><button data-act="basic">基础示例</button><button data-act="advanced">高级示例</button><button data-act="execute" class="primary">运行积木</button><button data-act="back">返回场景</button></footer></section></div>
 </section>
 <aside><h3>快递分拣</h3>
 <label class="arm-speed">机械臂速度<input type="range" name="armRate" aria-label="机械臂速度" min="5" max="5.8" step=".8" value="5"><small>已验收档位 5.0×、5.8×</small></label>
 <div class="parcel-stats">等待就绪</div>
 <div class="parcel-actions"><button class="primary" data-act="run">自动分拣</button><button data-act="single">单次抓取</button>
 <button data-act="pause">启动 / 暂停</button><button data-act="stop">本轮后停止</button>
 <button data-act="white">添加白袋</button><button data-act="black">添加黑袋</button>
 <button data-act="feed">启动上料</button><button data-act="reset">重置工位</button></div>
 <h3>GraspNet · 几何候选</h3><label>夹取倾角<select name="graspAngle">${graspAngles.map((a,i)=>`<option value="${a}" ${a===0?'selected':''}>候选 ${i+1} · 倾角偏移 ${a}°</option>`).join('')}</select></label><label><input type="checkbox" name="graspCandidates" checked>显示抓取候选</label><small>候选由 RGB-D 点云主方向生成，绿线为当前夹取方向，紫线为备选方向。选择从下一次抓取生效，不含神经网络推理。</small>
 <h3>抓取实验</h3>
 <label>抓取策略<select name="strategy"><option value="follow">预测＋随动</option><option value="predict">预测拦截</option><option value="fixed">固定拦截点</option><option value="none">无补偿</option></select></label>
 <label>带面方向<select name="direction"><option value="1">向右 →</option><option value="-1">向左 ←</option></select></label>
 ${settings.map(([key,title,min,max])=>`<label>${title}<input type="number" name="${key}" min="${min}" max="${max}" value="${defaults[key]}" required></label>`).join('')}
 <button data-act="apply">应用参数</button>
 <label>识别框与预测点<input type="checkbox" name="markers" checked></label>
 <small>调速从下次抓取生效，带速单独设置。单次抓取等待带上来件，可手动添加。落箱停稳后自动回收。Esc 暂停物理仿真。</small>
 </aside>`;
 const lock=(value:boolean)=>root.querySelectorAll<HTMLButtonElement>('button:not([data-act=close])').forEach(b=>b.disabled=value);
 lock(true);
 const host=native?document.body:document.querySelector<HTMLElement>('.workbench')!;
 host.append(root);
 const toolbar=document.querySelector<HTMLElement>('.controlbar')!;
 if(!native)toolbar.inert=true;
 const el=<E extends HTMLElement=HTMLElement>(s:string)=>root.querySelector<E>(s)!;
 const readout=el('.parcel-readout'),panel=el('.parcel-editor'),view=el('.parcel-view');
 el<HTMLSelectElement>('[name=graspAngle]').onchange=e=>worker?.postMessage({type:'graspAngle',value:Number((e.target as HTMLSelectElement).value)});
 el<HTMLInputElement>('[name=graspCandidates]').onchange=e=>worker?.postMessage({type:'graspPreview',visible:(e.target as HTMLInputElement).checked});
 const image=el<HTMLCanvasElement>('.parcel-camera canvas').getContext('2d')!;
 const instance=robot+'-'+Date.now();
 const rpc=async(msg:object)=>(await api('/api/parcel','POST',{...msg,instance})).json();
 let closed=false,opened=false,worker:Worker|undefined,blocks:ReturnType<typeof parcelBlocks>|undefined;
 let assets:Awaited<ReturnType<typeof nativeScene>>|undefined;
 const canvas=el<HTMLCanvasElement>('.parcel-view>canvas');
 const renderer=new T.WebGLRenderer({canvas,antialias:true});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
 const scene=new T.Scene();scene.background=new T.Color(0xbacbd4);
 const cam=new T.PerspectiveCamera(41,1,.005,16);cam.up.set(0,0,1);
 if(native)cam.up.set(robot==='nero'?1:-1,0,0);
 const controls=new OrbitControls(cam,canvas);controls.maxDistance=4;controls.minDistance=.2;
 const dir=robot==='nero'?-1:1,offset=dir<0?-.14:0;
 function home(){
  controls.target.set(offset+dir*.30,0,.21);
  const scale=Math.max(1,1.17/cam.aspect);
  if(native){
   cam.position.set(offset+dir*.27,0,1.12);
   controls.target.set(cam.position.x,0,.062);
   cam.up.set(-dir,0,0);cam.fov=66;cam.updateProjectionMatrix();
  }else cam.position.copy(controls.target).addScaledVector(new T.Vector3(dir*1.15,-dir*.49,.91),scale);
  controls.update();
 }
 home();
 const light=new T.DirectionalLight(0xffffff,2.25);light.position.set(dir*.9,-.6,2.7);light.castShadow=true;
 Object.assign(light.shadow.camera,{left:-1,right:1,top:1,bottom:-1,near:.2,far:5});light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.001;
 scene.add(light,new T.HemisphereLight(0xffffff,0xc3d1e3,1.65));
 const marker=new T.Group();scene.add(marker);
 const outline=new T.EdgesGeometry(new T.BoxGeometry(.091,.046,.036));
 const graspLayer=new T.Group();scene.add(graspLayer);
 const graspLines=graspAngles.map((_,index)=>{
  const pts=[new T.Vector3(-.035,0,.012),new T.Vector3(.035,0,.012),new T.Vector3(-.035,-.025,.012),new T.Vector3(-.035,.025,.012),new T.Vector3(.035,-.025,.012),new T.Vector3(.035,.025,.012),new T.Vector3(0,0,.012),new T.Vector3(0,0,.052)];
  const g=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:index===1?0x00ed56:0xab47ff,transparent:true,opacity:index===1?1:.48,depthTest:false}));
  g.renderOrder=101;graspLayer.add(g);return g;
 });
 const frames=[0x2de5ea,0xffbd35].map(color=>{
  const box=new T.LineSegments(outline,new T.LineBasicMaterial({color,depthTest:false}));
  box.renderOrder=100;marker.add(box);return box;
 });
 function paint(){if(!closed)renderer.render(scene,cam);}
 controls.addEventListener('change',paint);
 let initialView=true;
 const resize=new ResizeObserver(()=>{
  if(!view.clientHeight)return;
  cam.aspect=view.clientWidth/view.clientHeight;cam.updateProjectionMatrix();
  if(initialView){home();initialView=false;}
  renderer.setSize(view.clientWidth,view.clientHeight,false);paint();
 });resize.observe(view);
 let lastReady=performance.now(),interrupted=false;
 const guard=window.setInterval(()=>{
  if(ready()){lastReady=performance.now();return;}
  worker?.postMessage({type:'hold'});
  if(!interrupted&&performance.now()-lastReady>2000){
   interrupted=true;fail('服务断开、控制权或工位状态已改变，仿真已停止');
  }
 },300);
 function close(){
  if(closed)return;
  closed=true;clearInterval(guard);worker?.terminate();resize.disconnect();
  if(opened)void rpc({close:true}).catch(()=>{});
  assets?.dispose();controls.dispose();outline.dispose();frames.forEach(f=>f.material.dispose());graspLines.forEach(f=>{f.geometry.dispose();f.material.dispose();});
  if(!native)toolbar.inert=false;
  renderer.dispose();renderer.forceContextLoss();blocks?.dispose();root.remove();
 }
 function fail(e:unknown){
  lock(true);worker?.terminate();worker=undefined;
  if(opened){void rpc({close:true}).catch(()=>{});opened=false;}
  readout.textContent=String(e)+'　请退出后重新打开';
 }
 function config(){
  const cfg={...defaults,graspAngle:Number(el<HTMLSelectElement>('[name=graspAngle]').value)};
  for(const [key] of settings){
   const input=el<HTMLInputElement>('[name='+key+']');
   if(!input.reportValidity())throw Error('请检查参数范围');
   cfg[key]=input.valueAsNumber;
  }
  cfg.armRate=el<HTMLInputElement>('[name=armRate]').valueAsNumber;
  cfg.direction=+el<HTMLSelectElement>('[name=direction]').value;
  cfg.strategy=el<HTMLSelectElement>('[name=strategy]').value;
  return cfg;
 }
 function update(v:any){
  if(closed||interrupted)return;
  lock(false);assets!.update(v.frames);
  const o=v.target??v.items[0],s=v.stats;
  marker.visible=el<HTMLInputElement>('[name=markers]').checked&&!!o;
  const preview=v.grasp;
  graspLines.forEach((line,i)=>{
   line.visible=el<HTMLInputElement>('[name=graspCandidates]').checked&&!!preview?.visible;
   if(preview){
    line.position.set(preview.x,preview.y,.091);
    line.rotation.set(0,-(preview.pitch+graspAngles[i])*Math.PI/180,preview.yaw,'ZYX');
    const selected=graspAngles[i]===preview.active;
    line.material.color.setHex(selected?0x00ed56:0xab47ff);
    line.material.opacity=selected?1:.48;
   }
  });
  const y=o?o.y+(v.time-o.time)*v.speed:0;
  if(o){
   frames.forEach((box,i)=>{
    box.position.set(offset+dir*o.x/1000,dir*(i?v.prediction:y)/1000,.08);
    box.rotation.z=o.yaw;box.visible=i?!!v.target:!v.target||v.time-o.time<v.contactTime+.05;
   });
  }
  if(v.rgb){
   image.putImageData(new ImageData(v.rgb,width,height),0,0);
   if(el<HTMLInputElement>('[name=markers]').checked){
    for(const item of v.items){
     image.save();image.translate(item.col,item.row);
     image.rotate(-item.yaw);image.strokeStyle='#22fff0';image.strokeRect(-23*item.scale,-45*item.scale,46*item.scale,90*item.scale);image.restore();
    }
   }
  }
  else image.clearRect(0,0,width,height);
  readout.textContent=`${v.paused?'已暂停':v.phase}　${v.time.toFixed(2)} s　${v.speed} mm/s`+
   (o?`\n#${o.id} · ${o.white?'白袋':'黑袋'}　X / Y ${o.x.toFixed(1)} / ${o.y.toFixed(1)} mm　偏角 ${(o.yaw*180/Math.PI).toFixed(1)}°　估速 ${o.velocity.toFixed(1)} mm/s`:'')+
   (v.target?`\n预计接触 Y ${v.prediction.toFixed(1)} mm　预测时长 ${v.contactTime.toFixed(2)} s　补偿 ${(v.prediction-o.y).toFixed(1)} mm`:v.note?'\n'+v.note:'');
  const rate=(n:number,k:number)=>k?(100*n/k).toFixed(1)+'%':'—';
  el('.parcel-stats').textContent=`上料 ${s.total}　尝试 ${s.tries}　抬升 ${s.lifts}\n白袋 ${s.white}　黑袋 ${s.black}　漏抓 ${s.miss}　错分 ${s.wrong}\n抓起率 ${rate(s.lifts,s.tries)}　分类 ${rate(s.white+s.black,s.white+s.black+s.wrong)}\n正确入箱 / 上料 ${rate(s.white+s.black,s.total)}`;
  el('[data-act=feed]').textContent=v.feeding?'停止上料':'启动上料';
  el('[data-act=pause]').textContent=v.paused?'继续仿真':'暂停仿真';
  paint();
 }
 const slider=el<HTMLInputElement>('[name=armRate]');
 let sliderRate=defaults.armRate;
 slider.oninput=()=>{
  const requested=slider.valueAsNumber;
  if(!allowedRates.includes(requested)){
   const next=allowedRates.findIndex(value=>value>requested);
   slider.value=String(requested>sliderRate?allowedRates[Math.max(0,next)]:allowedRates[Math.max(0,next-1)]);
  }
  sliderRate=slider.valueAsNumber;
  worker?.postMessage({type:'armRate',value:sliderRate});
 };
 root.onclick=e=>{
  const action=(e.target as HTMLElement).closest('button')?.dataset.act;
  if(!action)return;
  try{
   if(action==='close')return close();
   if(action==='reset'){el<HTMLSelectElement>('[name=graspAngle]').value='0';slider.value=String(defaults.armRate);sliderRate=defaults.armRate;worker?.postMessage({type:'armRate',value:defaults.armRate});}
   if(action==='home')return home();
   if(action==='blocks'){
    panel.hidden=false;blocks??=parcelBlocks(el('.parcel-editor>div'),robot);return;
   }
   if(action==='back'){panel.hidden=true;return;}
   if(action==='basic'||action==='advanced')return blocks?.example(action==='advanced');
   if(!worker)throw Error('请等待工位加载完成');
   if(['run','single','execute','apply'].includes(action)){
    const cfg=action==='execute'?blocks!.compile(config()):config();
    if(action==='execute'){
     panel.hidden=true;
     for(const key of ['speed','interval','strategy'] as const)el<HTMLInputElement>('[name='+key+']').value=String(cfg[key]);
    }
    worker.postMessage({type:action==='apply'?'apply':'run',cfg,single:action==='single'});
   }else if(action==='white'||action==='black')worker.postMessage({type:'add',white:action==='white'});
   else worker.postMessage({type:action});
  }catch(e){window.alert(String(e));}
 };
 try{
  const base=new URL('./web-assets/'+(robot==='piper'?'':robot+'/'),location.href).href;
  const p=await fetch(base+'parcel.json').then(r=>r.json());
  assets=await nativeScene(base,p.visuals);
  if(closed){assets.dispose();return;}
  scene.add(assets.group);
  if(native){await rpc({open:true});opened=true;}
  if(closed||interrupted){if(opened)await rpc({close:true});return;}
  worker=new Worker(new URL('./parcel.worker.ts',import.meta.url),{type:'module'});
  let latest:any,scheduled=false;
  worker.onmessage=async({data:v})=>{
   try{
    if(v.error)return fail(v.error);
    if(v.rpc){const value=await rpc(v.rpc);worker?.postMessage({type:'result',value});return;}
    latest=v;
    if(!scheduled){
     scheduled=true;
     requestAnimationFrame(()=>{
      scheduled=false;
      if(!worker||closed)return;
      try{update(latest);}catch(e){fail(e);}
     });
    }
   }catch(e){fail(e);}
  };
  worker.onerror=e=>fail(e.message);
  worker.postMessage({type:'boot',p,base,native});
 }catch(e){fail(e);}
}
