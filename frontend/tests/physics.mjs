import fs from 'node:fs';
import {build} from 'esbuild';
import assert from 'node:assert/strict';
const bundle=await build({entryPoints:['src/physics.worker.ts'],bundle:true,write:false,platform:'node',format:'esm',
 plugins:[{name:'wasm',setup(b){b.onResolve({filter:/wasm\?url$/},()=>({path:'wasm',namespace:'local'}));b.onLoad({filter:/.*/,namespace:'local'},()=>({contents:'export default '+JSON.stringify(process.cwd()+'/node_modules/@mujoco/mujoco/mujoco.wasm')}));}}]});
const lifts=new Set(),aligned=new Set();
let seen={};
const released=new Set();
let rejection='';
let now=0,advance,frame,last,seq=0;
const robot=process.env.ROBOT||'piper',dir=robot==='nero'?-1:1;
const scene=process.env.SCENE||'desk';
const assets=new URL('../web-assets/'+(robot==='piper'?'':robot+'/')+(scene==='park'?'park/':''),import.meta.url);
const manifest=JSON.parse(fs.readFileSync(new URL('manifest.json',assets)));
globalThis.self=globalThis;
globalThis.performance={now:()=>now};
globalThis.fetch=async url=>new Response(fs.readFileSync(url));
const timer=globalThis.setInterval;
globalThis.setInterval=(cb,ms)=>ms===8?advance=cb:timer(cb,ms);
globalThis.postMessage=f=>{
 if(f.type==='failure'){rejection=f.message;return;}
 if(f.type==='images')seen=f.detections;
 if(f.type==='images'&&!lifts.size){
  for(const sensor of [f.overhead,f.wrist]){
   manifest.geoms.slice(-3).forEach((g,i)=>{
    const [x,y]=frame.poses.at(i-3),obs=sensor.detections[g.name];
    assert(obs&&Math.hypot(x*1000-obs.x,y*1000-obs.y)<5,g.name+' 定位误差超限');
   });
  }
 }
 if(f.type!=='frame')return;
 frame=structuredClone(f);
 manifest.geoms.slice(-3).forEach((g,i)=>{
  if(process.env.PICK&&!aligned.has(g.name)&&manifest.pads.every(id=>f.contacts.some(([a,b,v])=>[a,b].includes(id)&&[a,b].includes(g.id)&&v>.08))){
   const [x,y,z,w]=f.quat;
   const angle=Math.atan2(1-2*(x*x+z*z),2*(x*y-w*z));
   const mismatch=Math.asin(Math.abs(Math.sin(angle-seen[g.name].yaw-Math.PI/2)))*180/Math.PI;
   console.log('alignment',g.name,mismatch);
   assert(mismatch<2);aligned.add(g.name);
  }
  if(lifts.has(g.name)&&dir*f.ee[1]>100&&f.ee[2]<115&&f.gripper>=64)released.add(g.name);
  if(lifts.has(g.name)&&dir*f.ee[1]>100&&f.ee[2]>120&&f.gripper>55)assert(released.has(g.name),'抬升前未张开 '+g.name);
  const z=f.poses.at(i-3)[2],h=g.cylinder?g.size[1]:g.size[2];
  if(z-h-.062>=.025&&manifest.pads.every(id=>f.contacts.filter(([a,b])=>[a,b].includes(id)&&[a,b].includes(g.id)).reduce((s,c)=>s+c[2],0)>.08))lifts.add(g.name);
 });
 if(frame.collision)throw Error(frame.collision);
 if(last!==f.run.block){last=f.run.block;console.log(f.time.toFixed(2),last,f.gripper.toFixed(1));}
};
import {pathToFileURL} from 'node:url';
const temp=fs.mkdtempSync('/tmp/piper-test-')+'/worker.mjs';
fs.writeFileSync(temp,bundle.outputFiles[0].contents);
await import(pathToFileURL(temp).href);
function send(type,data={}){self.onmessage({data:{type,instance:1,scene,seq:++seq,...data}});}
send('load',{base:assets.href,manifest,layout:process.env.LAYOUT||'standard'});
while(!advance&&!rejection)await new Promise(r=>setTimeout(r,5));
if(rejection)throw Error(rejection);
function step(){now+=40;advance();}
for(let i=0;i<10;i++)step();
function execute(type,c){
 send(type,c);step();
 while(frame.run.status==='running'&&now<180000)step();
 assert.equal(frame.run.status,'completed',rejection);
}
send('run',{project:{robot_id:robot,schema:1,program:[{op:'wait',seconds:.2},{op:'joint',joint:1,angle:40}]}});
step();send('pause');step();const paused=frame.time;step();assert.equal(frame.time,paused);
send('stop');for(let i=0;i<12;i++)step();assert.equal(frame.run.status,'stopped');assert(Math.abs(frame.q[0]-manifest.q[0]*180/Math.PI)<2);
if(scene==='park'){
 const before=frame.base;
 send('drive',{point:[-2.75,.12,0]});
 assert.match(rejection,/碰撞/);rejection='';
 step();assert(Math.hypot(frame.base[0]-before[0],frame.base[1]-before[1])<.0001);
 if(process.env.DETOUR){
  for(const point of [[-1.45,0,0],[-5,0,0]]){
   execute('drive',{point});
   assert(Math.hypot(frame.base[0]-point[0],frame.base[1]-point[1])<.003);
   assert(Math.abs(Math.atan2(Math.sin(frame.base[2]),Math.cos(frame.base[2])))<.006);
   console.log('detour',frame.base);
  }
 }
 execute('drive',{destination:'dock'});
}
const colors=['red','yellow','blue'];
const selected=process.env.PICK&&process.env.PICK_COLOR?[process.env.PICK_COLOR]:colors;
assert(selected.every(color=>colors.includes(color)));
const project=process.env.PICK?null:JSON.parse(fs.readFileSync((robot==='piper'?'web-assets':'../examples/'+robot)+'/12-mujoco-sort.piper.json'));
if(process.env.PICK){
 for(const color of selected)execute('pick',{color,tilt:process.env.TILT?Number(process.env.TILT):undefined});
}else execute('run',{project,tracks:{}});
for(const color of selected){
 assert(lifts.has(color),color+' 未离桌');
 assert(released.has(color),color+' 未确认低位释放');
 if(process.env.PICK)assert(aligned.has(color),color+' 闭合轴未对齐');
}
for(let i=0;i<15;i++)step();
manifest.geoms.slice(-3).forEach((g,i)=>{
 if(!selected.includes(g.name))return;
 const [x,y,z,...r]=frame.poses.at(i-3);
 const extent=k=>g.cylinder?g.size[0]:g.size.reduce((s,v,j)=>s+Math.abs(r[k+j])*v,0);
 assert(Math.abs(dir*(x-(manifest.benchX??0))-[.211,.320,.429][i])+extent(0)<.051);
 assert(Math.abs(dir*y-.137)+extent(3)<.045);
 assert(Math.abs(z-.076-(g.cylinder?g.size[1]:g.size[2]))<.003);
});
console.log(frame.poses.slice(-3).map(a=>a.slice(0,3)));
if(scene==='park'){
 execute('drive',{destination:'home'});
 assert(Math.hypot(frame.base[0]+5,frame.base[1])<.003);
}
assert.equal(rejection,'');
console.log('peak finger penetration mm',frame.peakDepth*1000);
assert(frame.peakDepth>0&&frame.peakDepth<.0006);
