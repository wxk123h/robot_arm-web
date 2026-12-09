/** End-to-end validation on a dedicated, physically receive-only X service.
 * All execution frames are asserted to be simulation-only before transmission.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium} from 'playwright';
const base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8184',u=new URL(base);
assert.ok(['localhost','127.0.0.1'].includes(u.hostname)&&u.port==='8184');
const cfg=await(await fetch(base+'/api/config')).json();
assert.equal(cfg.hardware_requested,true);assert.equal(cfg.motion_allowed,false);assert.equal(cfg.robot.id,'piper_x');
const out=new URL('../../reports/feedback-ui/',import.meta.url);await fs.mkdir(out,{recursive:true});
const meter=async name=>Number(await fs.readFile('/sys/class/net/can_piper/statistics/'+name,'utf8'));
const result={mode:'read-only live CAN with isolated simulated motion',hardware_motion_allowed:false,tx_before:await meter('tx_packets'),rx_before:await meter('rx_packets'),allowed_requests:[],errors:[]};
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
try{
 const page=await browser.newPage({viewport:{width:1260,height:800}});page.setDefaultTimeout(20000);
 // Refuse any outgoing commands outside the simulation scenario in the browser itself.
 // Keep the high-rate measurement stream on its ordinary, direct WebSocket.
 await page.addInitScript(()=>{
  const permitted=new Set(['heartbeat','target_begin','target_clear','set_mode','run','resume']);
  const send=WebSocket.prototype.send;
  WebSocket.prototype.send=function(raw){
   const m=JSON.parse(raw);
   if(!permitted.has(m.type)||'unlock_code' in m||m.mode==='real'||m.type==='run'&&m.mode!=='sim')
    throw new Error('Rejected unexpected simulation-test request '+m.type);
   return send.call(this,raw);
  };
 });
 let beat=0;result.longest_browser_heartbeat_ms=0;
 page.on('websocket',ws=>{
  ws.on('framesent',e=>{const m=JSON.parse(e.payload);if(m.type==='heartbeat'){
   const now=Date.now();if(beat)result.longest_browser_heartbeat_ms=Math.max(result.longest_browser_heartbeat_ms,now-beat);beat=now;
  }else result.allowed_requests.push({type:m.type,mode:m.mode,...(m.type==='run'?{program:m.project?.program}: {})});});
  ws.on('framereceived',e=>{const m=JSON.parse(e.payload);if(['error','target_error','log','run'].includes(m.type))
   (result.service_events??=[]).push({type:m.type,status:m.status,code:m.code,message:m.msg});});
 });
 await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
 page.on('pageerror',e=>result.errors.push(String(e)));await page.goto(base+'/?qa=1');
 await page.locator('#model-loading').waitFor({state:'hidden'});await page.waitForFunction(()=>window.__piperQA?.getState()?.real?.connected);
 assert.equal(await page.locator('#takeover').isVisible(),false);
 result.asset=await page.locator('script[src]').first().getAttribute('src');
 if(await page.evaluate(()=>window.__piperQA.getState().mode!=='sim'))await page.locator('button[data-mode="sim"]').click();
 await page.waitForFunction(()=>window.__piperQA.getState().mode==='sim');
 const measured=await page.evaluate(()=>window.__piperQA.getState().real);
 const outside=await page.evaluate(()=>window.__piperQA.getState().comparison.outside_urdf);
 result.outside_urdf_at_start=outside;
 let anchor=measured;
 if(outside.length){
   await page.waitForFunction(()=>document.querySelector('#sync-real').disabled);
   const saved=JSON.parse(await fs.readFile(new URL('../../reports/physical-web-rx.json',import.meta.url),'utf8'));
   const frame=saved.observations[0];anchor={q:frame.q_deg,gripper:frame.gripper_mm};
   result.simulated_start_source='earlier measured in-bounds sample from this X; current measurements retained unchanged';
   const setup={schema:1,robot_id:'piper_x',name:'从已采集的X合法起点仿真',gripper_effort_unit:cfg.gripper_command_unit,poses:{'已采集实测':{q:anchor.q,gripper:anchor.gripper}},program:[{op:'enable'},{op:'speed',value:100},{op:'movej',pose:'已采集实测'},{op:'gripper',width:anchor.gripper,effort:.2}]};
   await page.locator('#import-file').setInputFiles({name:'captured-start.piper.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(setup))});
   await page.locator('#run').click();
   await page.waitForFunction(()=>['running','paused','completed','error'].includes(window.__piperQA.getState().run.status)||document.querySelector('#toast.error')?.classList.contains('hidden')===false);
   for(let i=0;i<3;i++){
    await page.waitForFunction(()=>['completed','paused','error'].includes(window.__piperQA.getState().run.status)||!!document.querySelector('#toast.error:not(.hidden)'),null,{timeout:30000});
    const s=await page.evaluate(()=>window.__piperQA.getState());
    if(s.run.status==='completed')break;
    assert.ok(s.mode==='sim'&&s.run.status==='paused'&&!s.estop,JSON.stringify(result.service_events?.slice(-5)));
    await page.locator('#pause').click();await page.waitForFunction(()=>window.__piperQA.getState().run.status!=='paused');
   }
 }else{
   await page.locator('#sync-real').click();result.simulated_start_source='fresh measured pose';
 }
 await page.waitForFunction(p=>{const {sim}=window.__piperQA.getState();return sim.q.every((x,i)=>Math.abs(x-p.q[i])<.5)&&Math.abs(sim.gripper-p.gripper)<.5;},anchor);
 const before=await page.evaluate(()=>window.__piperQA.getState());result.before={real_q:before.real.q,sim_q:before.sim.q,real_gripper_mm:before.real.gripper};
 const j=anchor.q[0],angle=j>0?j-3:j+3;
 const jaw=anchor.gripper<50?anchor.gripper+8:anchor.gripper-8;
 const project={schema:1,robot_id:'piper_x',name:'实测起点的虚拟开合验收',gripper_effort_unit:cfg.gripper_command_unit,poses:{},program:[{op:'enable'},{op:'speed',value:30},{op:'joint',joint:1,angle},{op:'gripper',width:jaw,effort:.2},{op:'wait',seconds:.2}]};
 await page.locator('#import-file').setInputFiles({name:'virtual-x.piper.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});
 await page.locator('#run').click();
 await page.waitForFunction(()=>['running','paused'].includes(window.__piperQA.getState().run.status));
 for(let i=0;i<3;i++){
  await page.waitForFunction(()=>['completed','paused','error'].includes(window.__piperQA.getState().run.status),null,{timeout:30000});
  const s=await page.evaluate(()=>window.__piperQA.getState());
  if(s.run.status==='completed')break;
  assert.ok(s.mode==='sim'&&s.run.status==='paused'&&!s.estop);await page.locator('#pause').click();await page.waitForFunction(()=>window.__piperQA.getState().run.status!=='paused');
 }
 const end=await page.evaluate(()=>window.__piperQA.getState());
 assert.equal(end.mode,'sim');assert.equal(end.run.status,'completed');
 assert.ok(Math.abs(end.sim.q[0]-angle)<.5&&Math.abs(end.sim.gripper-jaw)<.5);
 result.after={real_q:end.real.q,sim_q:end.sim.q,real_gripper_mm:end.real.gripper,sim_gripper_mm:end.sim.gripper,
     max_real_joint_delta_deg:Math.max(...end.real.q.map((v,i)=>Math.abs(v-before.real.q[i]))),actual_width_delta_mm:end.real.gripper-before.real.gripper};
 await page.screenshot({path:new URL('physical-start-sim-only.png',out).pathname});
 assert.equal(result.allowed_requests.filter(r=>r.type==='run'&&r.mode==='sim').length,outside.length?2:1);assert.deepEqual(result.errors,[]);
 result.pass=true;
}catch(e){result.failure=String(e);result.stack=e.stack;process.exitCode=1;console.error(e);}
finally{await browser.close();result.tx_after=await meter('tx_packets');result.rx_after=await meter('rx_packets');
 if(result.tx_after!==result.tx_before){result.pass=false;process.exitCode=1;}
 await fs.writeFile(new URL('live-simulation.json',out),JSON.stringify(result,null,2));console.log(result.pass,result.after,'host TX',result.tx_before,result.tx_after);}
