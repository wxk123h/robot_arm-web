import fs from 'node:fs';
import init from '@mujoco/mujoco';
import {Navigation,wrap} from '../src/navigation.ts';
import assert from 'node:assert/strict';
const mj=await init();
const read=name=>fs.readFileSync('web-assets/park/'+name);
const p=JSON.parse(read('manifest.json'));
for(const name of [...Object.keys(p.assets),p.xml])mj.FS.writeFile('/'+name,read(name));
const m=mj.MjModel.from_xml_path('/'+p.xml),d=new mj.MjData(m);
d.qpos[p.base[0]]=-5;
p.addresses.forEach((a,i)=>d.qpos[a]=d.ctrl[i]=p.q[i]);
const pose=()=>p.base.map(i=>d.qpos[i]);
for(const direction of ['dock','home']){
 const nav=new Navigation(direction);
 for(let i=0;i<4501&&!nav.done;i++){
  if(i%500===0)console.log(i,pose());
  nav.step(pose(),d.ctrl);
  for(let k=0;k<10;k++)mj.mj_step(m,d);
 }
 const [x,y,yaw]=pose();
 console.log(direction,d.time,pose());
 assert(nav.done&&Math.hypot(x+(direction==='dock'?.045:5),y)<=.003&&Math.abs(wrap(yaw))<=.006);
}
d.delete();m.delete();
