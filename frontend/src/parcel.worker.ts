import init from '@mujoco/mujoco';
import url from '@mujoco/mujoco/mujoco.wasm?url';
import {Station,allowedRates,graspAngles} from './parcel';

let receive=(msg:any)=>{};
self.onmessage=({data})=>{
 if(data.type==='boot')void boot(data).catch(fail);
 else receive(data);
};
function fail(e:unknown){
 const message=String(e);
 postMessage({error:/blocked by CSP|Content Security Policy/i.test(message)
  ?'工厂 Worker 的安全策略阻止了 WebAssembly。请重启项目服务，再按 Ctrl+Shift+R 强制刷新页面。'
  :message});
}

async function boot({p,base,native}:any){
 const mj=await init({locateFile:()=>url});
 if(mj.mj_versionString()!==p.version)throw Error('MuJoCo 版本不符');
 await Promise.all([...Object.keys(p.assets),p.xml].map(async name=>{
  const r=await fetch(new URL(name,base));
  if(!r.ok)throw Error('模型加载失败 '+name);
  mj.FS.writeFile('/'+name,new Uint8Array(await r.arrayBuffer()));
 }));
 const m=mj.MjModel.from_xml_path('/'+p.xml),d=new mj.MjData(m);
 const station=new Station(mj,m,d,p);
 let paused=true,pending:any,reset=false,showGrasp=true,previewDirty=false;
 let resolve:(v:any)=>void;
 function rpc(msg:any){
  return new Promise<any>(res=>{resolve=res;postMessage({rpc:msg});});
 }
 function render(){
  const frames=p.visuals.moving.map((i:number)=>[...d.geom_xpos.slice(i*3,i*3+3),...d.geom_xmat.slice(i*9,i*9+9)]);
  const {stats,phase,items,rgb,note,target,prediction,contactTime,auto,feeding,speed}=station;
  postMessage({frames,stats,phase,items,rgb,note,target,prediction,contactTime,auto,feeding,speed,grasp:station.graspPreview(),time:d.time,paused});
 }
 receive=msg=>{
  switch(msg.type){
   case 'result':resolve(msg.value);break;
   case 'run':pending=msg.cfg;station.single=msg.single;station.auto=true;station.feeding=!msg.single;paused=false;break;
   case 'stop':station.auto=false;station.feeding=false;break;
   case 'feed':station.feeding=!station.feeding;if(station.feeding)paused=false;break;
   case 'armRate':
    if(allowedRates.includes(msg.value)){
     station.cfg.armRate=msg.value;
     if(pending)pending.armRate=msg.value;
    }
    break;
   case 'graspAngle':
    previewDirty=true;
    if(graspAngles.includes(msg.value)){
     station.cfg.graspAngle=msg.value;
     if(pending)pending.graspAngle=msg.value;
    }
    break;
   case 'graspPreview':showGrasp=msg.visible===true;previewDirty=true;break;
   case 'apply':pending=msg.cfg;break;
   case 'add':station.add(msg.white);paused=false;break;
   case 'hold':paused=true;break;
   case 'pause':paused=!paused;break;
   case 'reset':reset=true;paused=true;break;
  }
 };
 station.feeding=false;
 render();
 let last=performance.now();
 async function loop(){
  const start=performance.now();
  if(reset){
   reset=false;pending=null;
   if(native)await rpc({reset:true});
   station.reset();
  }
  if(pending&&!station.target){Object.assign(station.cfg,pending);pending=null;}
  if(!paused){
   const action=station.tick();
   if(native){previewDirty=false;station.sync(action,await rpc({...action,grasp:showGrasp?station.graspPreview():null}));}
   else station.advance(action);
   last=start;
  }else if(native&&(previewDirty||start-last>3000)){previewDirty=false;await rpc({grasp:showGrasp?station.graspPreview():null});last=start;}
  render();
  setTimeout(()=>void loop().catch(fail),Math.max(1,(paused?120:40)-(performance.now()-start)));
 }
 await loop();
}
