import assert from 'node:assert/strict';
import fs from 'node:fs';
import { build } from 'esbuild';
import mj from '@mujoco/mujoco';

const p=JSON.parse(fs.readFileSync('web-assets/park/manifest.json'));
const compiled=await build({entryPoints:['src/physics.worker.ts'],bundle:true,format:'esm',write:false,
 plugins:[{name:'mujoco-test',setup(b){
  b.onResolve({filter:/^@mujoco\/mujoco$/},()=>({path:'test',namespace:'mj'}));
  b.onLoad({filter:/.*/,namespace:'mj'},()=>({contents:'export default globalThis.testMuJoCo'}));
  b.onResolve({filter:/\.wasm\?url$/},()=>({path:'test',namespace:'wasm'}));
  b.onLoad({filter:/.*/,namespace:'wasm'},()=>({contents:'export default ""'}));
 }}]});
let tick,frame,error,t=0;
const api=await mj();
globalThis.testMuJoCo=async()=>api;
globalThis.self=globalThis;
globalThis.setInterval=(fn,ms)=>{assert.equal(ms,8);tick=fn};
globalThis.performance={now:()=>t};
globalThis.fetch=async url=>new Response(fs.readFileSync('web-assets/park/'+new URL(url).pathname.split('/').at(-1)));
if(process.env.RECOVERY||process.env.LOADED_ESCAPE){
 // In-memory fixture: place the near cargo face 2 mm inside the bumper.
 const read=globalThis.fetch;
 globalThis.fetch=async url=>String(url).endsWith('/desk.xml')?new Response(
  (await (await read(url)).text()).replace('pos="-2.75 0.12 0.093502"',process.env.LOADED_ESCAPE?'pos="1.6 -0.86 0.093502"':'pos="-4.242 0.12 0.093502"')
 ):read(url);
}
globalThis.postMessage=msg=>{
 if(msg.type==='frame')frame=msg;
 if(msg.type==='failure')error=msg.message;
};
await import('data:text/javascript;base64,'+Buffer.from(compiled.outputFiles[0].contents).toString('base64'));
const command=(seq,opts)=>self.onmessage({data:{seq,instance:1,scene:'park',...opts}});
command(1,{type:'load',base:'http://localhost/',manifest:p,layout:'standard'});
for(let i=0;!tick&&!error&&i<300;i++)await new Promise(r=>setTimeout(r,10));
assert(tick,error??'worker did not load');
for(let i=0;i<20;i++){t+=40;tick();}
if(process.env.RECOVERY){
 assert.match(frame.collision,/工位碰撞/);
 const before=frame.base.slice();
 error=null;
 command(2,{type:'drive',destination:'point',point:[-4.7,0,0]});
 assert.match(error,/受阻/);
 assert.deepEqual(frame.base,before);
 error=null;
 command(3,{type:'drive',destination:'point',point:[-5.6,0,before[2]]});
 assert.equal(error,null);
 assert.equal(frame.collision,'');
 assert.equal(frame.base[0],-5.6);
 command(4,{type:'joints',q:frame.q.map((v,i)=>i?v:v+10)});
 for(let i=0;i<20;i++){t+=40;tick();}
 const base=frame.base.slice(),parts=frame.poses;
 assert(Math.abs(frame.q[0]-p.q[0]*180/Math.PI)>5);
 command(5,{type:'arm-reset'});
 assert.equal(error,null);
 assert.deepEqual(frame.base,base);
 assert.deepEqual(frame.poses,parts);
 frame.q.forEach((v,i)=>assert(Math.abs(v-p.q[i]*180/Math.PI)<1e-6));
 assert.equal(frame.run.status,'stopped');
 const time=frame.time;
 for(let i=0;i<50;i++){t+=40;tick();}
 assert(!error&&!frame.collision&&frame.time>time+1.9);
 console.log('PASS collision, blocked destination, escape, arm-only reset and continued physics');
 process.exit(0);
}
command(2,{type:'nav-rate',value:Number(process.env.NAV_SPEED??1)});command(3,{type:'park-task'});
let phase,low=Infinity,high=-Infinity,count=0;
const post=p.visuals.nodes.find(n=>n.name==='blue_grasp_post').frame;
for(let i=0;i<7500&&!error;i++){
 t+=40;tick();
 if(frame.run.vision_phase?.startsWith('夹持')&&frame.run.completed.includes('blue_grasped')){
  const z=frame.visualFrames[post][2];
  low=Math.min(low,z);high=Math.max(high,z);count++;
 }
 if(frame.run.vision_phase!==phase){phase=frame.run.vision_phase;console.log(frame.time,phase,frame.base);}
 if(frame.run.status==='completed'||frame.run.status==='error')break;
}
if(process.env.LOADED_ESCAPE){
 assert.match(frame.collision,/工位碰撞/);
 assert.equal(frame.heldPart,0);
 const [x,y,r]=frame.base, wheel=p.geoms.findIndex(g=>g.name==='red');
 const start=frame.poses[wheel][0];
 error=null;
 command(4,{type:'drive',destination:'point',point:[x-.35,y,r]});
 assert(!error&&!frame.collision,error);
 assert(Math.abs(frame.poses[wheel][0]-start+.35)<1e-5);
 for(let i=0;i<25;i++){t+=40;tick();}
 assert(!frame.collision&&frame.heldPart===0);
 console.log('PASS loaded escape');
 process.exit(0);
}
assert.equal(frame.run.status,'completed',JSON.stringify({error,base:frame.base,time:frame.time,run:frame.run,q:frame.q,jaws:frame.jaws}));
assert.deepEqual(frame.run.completed,['red_grasped','red_placed','blue_grasped','blue_placed']);

console.log({low,high,count});
assert(count>100&&low>.23);
for(let i=0;i<125;i++){t+=40;tick();}
assert(!error&&!frame.collision);
assert(p.park_collision_geoms.some(id=>frame.contacts.some(([a,b])=>[a,b].includes(id)&&[a,b].includes(p.warehouse_floor))));
