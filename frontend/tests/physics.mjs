import fs from 'node:fs';
import {build} from 'esbuild';
import assert from 'node:assert/strict';
const bundle=await build({entryPoints:['src/physics.worker.ts'],bundle:true,write:false,platform:'node',format:'esm',
 plugins:[{name:'wasm',setup(b){b.onResolve({filter:/wasm\?url$/},()=>({path:'wasm',namespace:'local'}));b.onLoad({filter:/.*/,namespace:'local'},()=>({contents:'export default '+JSON.stringify(process.cwd()+'/node_modules/@mujoco/mujoco/mujoco.wasm')}));}}]});
const lifts=new Set();
let rejection='';
let now=0,advance,frame,last,seq=0;
const scene=process.env.SCENE||'desk';
const assets=new URL('../web-assets/'+(scene==='park'?'park/':''),import.meta.url);
const manifest=JSON.parse(fs.readFileSync(new URL('manifest.json',assets)));
globalThis.self=globalThis;
globalThis.performance={now:()=>now};
globalThis.fetch=async url=>new Response(fs.readFileSync(url));
const timer=globalThis.setInterval;
globalThis.setInterval=(cb,ms)=>ms===8?advance=cb:timer(cb,ms);
globalThis.postMessage=f=>{
 if(f.type==='failure'){rejection=f.message;return;}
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
while(!advance)await new Promise(r=>setTimeout(r,5));
function step(){now+=40;advance();}
for(let i=0;i<10;i++)step();
function execute(type,c){
 send(type,c);step();
 while(frame.run.status==='running'&&now<180000)step();
 assert.equal(frame.run.status,'completed');
}
send('run',{project:{schema:1,program:[{op:'wait',seconds:.2},{op:'joint',joint:1,angle:40}]}});
step();send('pause');step();const paused=frame.time;step();assert.equal(frame.time,paused);
send('stop');for(let i=0;i<12;i++)step();assert.equal(frame.run.status,'stopped');assert(Math.abs(frame.q[0])<2);
if(scene==='park'){
 const before=frame.base;
 send('drive',{point:[-2.75,.12,0]});
 assert.match(rejection,/碰撞/);rejection='';
 step();assert(Math.hypot(frame.base[0]-before[0],frame.base[1]-before[1])<.0001);
 execute('drive',{destination:'dock'});
}
const project=JSON.parse(fs.readFileSync('web-assets/12-mujoco-sort.piper.json'));
execute('run',{project,tracks:{}});
assert.equal(lifts.size,3);
for(let i=0;i<15;i++)step();
manifest.geoms.slice(-3).forEach((g,i)=>{
 const [x,y,z,...r]=frame.poses.at(i-3);
 const extent=k=>g.cylinder?g.size[0]:g.size.reduce((s,v,j)=>s+Math.abs(r[k+j])*v,0);
 assert(Math.abs(x-[.211,.320,.429][i])+extent(0)<.051);
 assert(Math.abs(y-.137)+extent(3)<.045);
 assert(Math.abs(z-.076-(g.cylinder?g.size[1]:g.size[2]))<.003);
});
console.log(frame.poses.slice(-3).map(a=>a.slice(0,3)));
if(scene==='park'){
 execute('drive',{destination:'home'});
 assert(Math.hypot(frame.base[0]+5,frame.base[1])<.003);
}
assert.equal(rejection,'');
