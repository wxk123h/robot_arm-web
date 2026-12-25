/** Run from frontend. NATIVE=1 uses the Python stepper instead of WASM physics. */
import init from '@mujoco/mujoco';
import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {build} from 'esbuild';
import assert from 'node:assert/strict';
const src=await build({entryPoints:['src/parcel.ts'],bundle:true,write:false,format:'esm'});
const {Station}=await import('data:text/javascript;base64,'+Buffer.from(src.outputFiles[0].contents).toString('base64'));
const mj=await init();
const names=process.argv.slice(2);
for(const robot of names.length?names:['piper','piper_x','nero']){
 const root='web-assets/'+(robot==='piper'?'':robot+'/');
 const p=JSON.parse(fs.readFileSync(root+'parcel.json'));
 for(const f of [...Object.keys(p.assets),p.xml])mj.FS.writeFile('/'+f,fs.readFileSync(root+f));
 const m=mj.MjModel.from_xml_path('/'+p.xml),d=new mj.MjData(m);
 const native=process.env.NATIVE==='1';
 const child=native?spawn('.venv/bin/python',['-u','-c',`from backend.parcel_native import Parcel
import sys,json
w=Parcel(sys.argv[1])
for line in sys.stdin: print(json.dumps(w.step(json.loads(line))))`,robot],{cwd:'..',stdio:['pipe','pipe','inherit']}):null;
 const lines=child?createInterface({input:child.stdout})[Symbol.asyncIterator]():null;
 try{
  const s=new Station(mj,m,d,p);
  const continuous=process.env.CONTINUOUS==='1';
  s.auto=true;s.feeding=continuous;
  if(!continuous)s.add(true);
  const speed=+(process.env.SPEED??40);
  s.cfg.armRate=+(process.env.RATE||5);s.cfg.speed=speed;s.cfg.direction=+(process.env.DIR??1);s.cfg.strategy=process.env.STRATEGY||'follow';
  s.cfg.graspAngle=Number(process.env.GRASP_ANGLE??0);
  const steps=Math.ceil((8+(speed?212/speed:0))/.04);
  let err=0,peak={};
  for(let i=0;i<(continuous?2040:steps*2);i++){
   if(!continuous&&i===steps)s.add(false);
   const a=s.tick();
   for(let j=0;j<p.config.robot.dof;j++)peak[s.phase]=Math.max(peak[s.phase]||0,Math.round(Math.abs(d.ctrl[j]-a.q[j])*180/Math.PI/.04));
   if(s.target&&s.phase==='提前接近'&&Math.abs(d.time-s.target.time)<.001){
    const dir=robot==='nero'?-1:1;
    err=Math.max(err,Math.min(...p.objects.map((a,id)=>(id%2===0)===s.target.white&&Math.abs(d.qpos[a+2]-.078)<.003?Math.hypot(s.target.x-dir*(d.qpos[a]-p.benchX)*1000,s.target.y-dir*d.qpos[a+1]*1000):Infinity)));
   }
   if(child){
    child.stdin.write(JSON.stringify(a)+'\n');
    s.sync(a,JSON.parse((await lines.next()).value));
   }else s.advance(a);
  }
  console.log(JSON.stringify({robot,native,speed,armRate:s.cfg.armRate,strategy:s.cfg.strategy,direction:s.cfg.direction,peak,err,...s.stats,note:s.note}));
  assert.ok(Math.max(...Object.values(peak))<=Math.ceil(45.1*s.cfg.armRate));
  if(continuous){assert.ok(err<5);assert.deepEqual(s.stats,{total:10,tries:10,lifts:10,white:5,black:5,wrong:0,miss:0});}else if(speed===40&&s.cfg.strategy==='follow'){
   assert.ok(err<5);
   assert.deepEqual(s.stats,{total:2,tries:2,lifts:2,white:1,black:1,wrong:0,miss:0});
  }
 }finally{child?.stdin.end();d.delete();m.delete();}
}
