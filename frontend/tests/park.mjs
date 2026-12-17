import fs from 'node:fs';
import init from '@mujoco/mujoco';
import {Navigation,wrap,pointRoute,picksDock} from '../src/navigation.ts';
import assert from 'node:assert/strict';
const mj=await init();
const read=name=>fs.readFileSync('web-assets/park/'+name);
const p=JSON.parse(read('manifest.json'));
for(const name of [...Object.keys(p.assets),p.xml])mj.FS.writeFile('/'+name,read(name));
const m=mj.MjModel.from_xml_path('/'+p.xml),d=new mj.MjData(m);
d.qpos[p.base[0]]=-5;
p.addresses.forEach((a,i)=>d.qpos[a]=d.ctrl[i]=p.q[i]);
const pose=()=>p.base.map(i=>d.qpos[i]);
for(const direction of ['dock','dock','home','point']){
 const point=[.03,.02,.03];
 assert(picksDock(point)&&!picksDock([-.31,0,0]));
 let peak=0,samples=0;
 const nav=direction==='point'?new Navigation(direction,point,pointRoute(pose(),point,p.visuals.nodes)):new Navigation(direction);
 for(let i=0;i<4501&&!nav.done;i++){
  if(i%500===0)console.log(i,pose());
  nav.step(pose(),d.ctrl);
  for(let k=0;k<10;k++){
   mj.mj_step(m,d);
   const [px,py,a]=pose();
   if(direction!=='home'&&Math.hypot(px+.045,py)<.1){
    peak=Math.max(peak,Math.abs(wrap(a))*180/Math.PI);
    samples++;
   }
  }
 }
 if(direction!=='home'){
  console.log('last 10cm peak degrees',peak);
  assert(samples>0&&peak<1);
 }
 const [x,y,yaw]=pose();
 console.log(direction,d.time,pose());
 assert(nav.done&&Math.hypot(x+(direction==='home'?5:.045),y)<=.003&&Math.abs(wrap(yaw))<=.006);
}
for(const angle of [.15,0]){
 const [x,y]=pose(),point=[x+.04,y,angle];
 const nav=new Navigation('point',point,pointRoute(pose(),point,p.visuals.nodes));
 for(let i=0;i<650&&!nav.done;i++){
  nav.step(pose(),d.ctrl);
  assert.equal(d.ctrl[8]+d.ctrl[10],0);
  for(let k=0;k<10;k++)mj.mj_step(m,d);
 }
 const [u,v,r]=pose();
 console.log('spin',angle,Math.hypot(u-x,v-y),wrap(r-angle));
 assert(nav.done&&Math.hypot(u-x,v-y)<.003&&Math.abs(wrap(r-angle))<.006);
}
for(const y of [1.90,2.05,2.20]){
 mj.mj_resetData(m,d);
 p.addresses.forEach((a,i)=>d.qpos[a]=d.ctrl[i]=p.q[i]);
 p.base.forEach((a,i)=>d.qpos[a]=[-3.25,y,1.75][i]);
 const target=[-2.6,-1.12,-.9];
 const path=pointRoute(pose(),target,p.visuals.nodes);
 assert(path.length>1);
 let moving=false;
 const nav=new Navigation('point',target,path);
 for(let i=0;i<4500&&!nav.done;i++){
  nav.step(pose(),d.ctrl);
  if(Math.hypot(pose()[0]-target[0],pose()[1]-target[1])>.05){
   const forward=d.ctrl[8]+d.ctrl[10]>1e-6;
   if(moving)assert(forward);
   moving ||= forward;
  }
  for(let k=0;k<10;k++){
   mj.mj_step(m,d);
   const [x,b]=pose();
   assert(Math.hypot(Math.max(0,Math.abs(x+2.75)-.48),Math.max(0,Math.abs(b-.12)-.51))>.43);
  }
 }
 const [x,b,r]=pose();
 console.log('cargo',y,x,b,wrap(r));
 assert(nav.done&&Math.hypot(x-target[0],b-target[1])<.01&&Math.abs(wrap(r-target[2]))<.01);
}
d.delete();m.delete();
