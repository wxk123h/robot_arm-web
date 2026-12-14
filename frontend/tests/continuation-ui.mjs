import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium} from 'playwright';

// Only the WebSocket publication side is fault-injected; UI, Three.js render,
// editable plan status, local control lease and state topics are the real app.
const base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8176';
const url=new URL(base);
assert.ok(['localhost','127.0.0.1'].includes(url.hostname)&&url.port!=='8000');
const health=await(await fetch(base+'/api/health')).json();
assert.equal(health.hardware_requested,false);
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const report={facility:'Mock service with synthetic intermediate IK feedback; real browser rendering',hardware:false};
let page;
try{
 const context=await browser.newContext({viewport:{width:1376,height:880}});
 await context.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
 let browserSocket,latest,freeze=false,acknowledgeJoints;
 report.ws_open=0;report.ws_frames=0;
 const sent=[];
 await context.routeWebSocket(url=>new URL(url).pathname==='/ws',client=>{
  report.ws_open++;
  browserSocket=client;
  const server=client.connectToServer();
  client.onMessage(raw=>{
   const m=JSON.parse(raw);sent.push(m.type);
   if(acknowledgeJoints&&m.type==='target_joints'){acknowledgeJoints(m);return;}
   server.send(raw);
  });
  server.onMessage(raw=>{
   report.ws_frames++;
   const m=JSON.parse(raw);
   if(freeze&&m.type==='target_state')return;
   if(freeze&&m.type==='state')m.target=latest;
   client.send(JSON.stringify(m));
  });
 });
 page=await context.newPage();
 report.errors=[];page.on('pageerror',error=>report.errors.push(String(error)));
 page.setDefaultTimeout(10000);
 await page.goto(base+'/?qa=1');
 await page.locator('#model-loading').waitFor({state:'hidden'});
 await page.waitForFunction(()=>window.__piperQA?.getTarget()?.status==='valid');
 const original=await page.evaluate(()=>window.__piperQA.getTarget());
 const seq=original.seq+1;
 const message=(step,angle,status='solving',axes=[])=>{
  const q=original.q.slice();q[0]=angle;
  return {...original,seq,status,q,continuation_step:(original.continuation_step??0)+step,input_kind:'pose',boundary_axes:axes,
   solved_seq:status==='solving'?original.solved_seq:seq,solution_seq:status==='solving'?original.solution_seq:seq};
 };
 const publish=(t,{stale=false}={})=>{
  if(!stale)latest=t;
  browserSocket.send(JSON.stringify({type:'target_state',target:t}));
 };
 latest=original;freeze=true;
 await page.evaluate(()=>window.__piperQA.startRenderCapture(400));
 publish(message(1,4));
 await page.waitForFunction(()=>window.__piperQA.getTarget().q[0]===4);
 assert.equal(await page.locator('#target-execute').isDisabled(),true);
 publish(message(2,8));
 await page.waitForFunction(()=>window.__piperQA.getTarget().q[0]===8);
 publish(message(1,4),{stale:true});
 await page.waitForTimeout(100);
 assert.equal(await page.evaluate(()=>window.__piperQA.getTarget().q[0]),8,'Stale continuation must not roll back');
 // Simulate browser stalls and WS queue coalescing. Legal intervening joint
 // snapshots are omitted deliberately.
 publish(message(11,56,'valid',[2]));
 await page.waitForFunction(()=>window.__piperQA.getTarget().status==='valid'&&window.__piperQA.getTarget().q[0]===56);
 await page.waitForFunction(()=>document.querySelector('#target-plan-info').textContent.includes('J2'));
 assert.equal(await page.locator('#target-execute').isDisabled(),true);
 publish(message(3,12),{stale:true});
 await page.waitForFunction(()=>Math.abs(window.__piperQA.getRenderedState().ghost.q[0]-56)<.001);
 const frames=await page.evaluate(()=>window.__piperQA.stopRenderCapture());
 const q=frames.map(f=>f.ghost.q[0]),diff=q.slice(1).map((v,i)=>v-q[i]);
 report.max_render_step_deg=Math.max(...diff);
 report.intermediate_frames=q.filter(v=>v>8&&v<56).length;
 assert.ok(report.max_render_step_deg<=6.00001,'A coalesced target jumped in one rendered frame');
 assert.ok(report.intermediate_frames>5&&Math.min(...diff)>-.00001,'Goal must advance monotonically through real render frames');
 publish({...message(12,57,'valid'),seq:seq+1,solved_seq:seq+1,solution_seq:seq+1});
 await page.waitForFunction(()=>!document.querySelector('#target-add-block').disabled);
 await page.waitForFunction(()=>Math.abs(window.__piperQA.getRenderedState().ghost.q[0]-57)<.001);
 // Make a late, coalesced IK result fail at the marker after it reached an
 // intermediate q. The real recovery button resubmits that q as target_joints.
 acknowledgeJoints=m=>publish({...message(16,m.q[0],'valid'),seq:m.seq,solved_seq:m.seq,solution_seq:m.seq,input_kind:'joints'});
 await page.evaluate(()=>window.__piperQA.startRenderCapture(500));
 publish({...message(15,-38,'invalid'),reason:'目标越界',seq:seq+2,solved_seq:seq+2,solution_seq:seq+1});
 await page.waitForFunction(()=>window.__piperQA.getTarget().status==='invalid');
 report.remaining_at_recovery_deg=await page.evaluate(()=>{
  const q=window.__piperQA.getRenderedState().ghost.q[0];document.querySelector('#target-recover').click();return Math.abs(q+38);
 });
 assert.ok(report.remaining_at_recovery_deg>12,'Need a real render backlog while the recovery button is pressed');
 await page.waitForFunction(()=>window.__piperQA.getTarget().input_kind==='joints'&&Math.abs(window.__piperQA.getRenderedState().ghost.q[0]+38)<.001);
 const recovery=await page.evaluate(()=>window.__piperQA.stopRenderCapture());
 report.recovery_max_render_step_deg=Math.max(...recovery.slice(1).map((f,i)=>Math.abs(f.ghost.q[0]-recovery[i].ghost.q[0])));
 assert.ok(report.recovery_max_render_step_deg<=6.00001,'Acknowledging recovery must not teleport the visible arm');
 assert.equal(sent.filter(t=>t==='target_joints').length,1,'Exactly one virtual recovery message expected');
 // A human-entered independent joint value retains the direct editor behavior.
 await page.evaluate(()=>window.__piperQA.startRenderCapture(200));
 await page.locator('#target-joint-index').selectOption('1');
 await page.locator('#target-joint-value').fill('-15');await page.locator('#target-joint-value').press('Tab');
 await page.waitForFunction(()=>Math.abs(window.__piperQA.getRenderedState().ghost.q[0]+15)<.001);
 const direct=await page.evaluate(()=>window.__piperQA.stopRenderCapture());
 const directSteps=direct.slice(1).map((f,i)=>Math.abs(f.ghost.q[0]-direct[i].ghost.q[0]));
 assert.ok(directSteps.some(step=>Math.abs(step-23)<.01),'Explicit joint editing should display the independent value directly');
 assert.equal(await page.evaluate(()=>window.__piperQA.getState().sim.q[0]),original.start.q[0]);
 assert.ok(sent.every(t=>!['run','plan_execute','jog','set_ghost','enable'].includes(t)));
 report.checks=['same_sequence_intermediate_updates','late_frame_cannot_roll_back','unsettled_plan_disabled','margin_axes_display','coalesced_frame_step_bound','settled_plan_enabled','recovery_keeps_display_step_bound','direct_joint_edit_stays_direct','reference_feedback_stationary'];
 report.asset=await page.locator('script[src]').first().getAttribute('src');report.pass=true;
}catch(error){
 report.failure=String(error);report.snapshot=await page?.evaluate(()=>({
  title:document.title,loading:document.querySelector('#model-loading')?.textContent,
  status:document.querySelector('#connection-text')?.textContent,body:document.body.textContent?.slice(0,210),
  target:window.__piperQA?.getTarget()?.status,notice:document.querySelector('#toast')?.textContent
 })).catch(()=>null);throw error;
}finally{
 await browser.close();
 const dir=new URL('../../reports/marker-continuity/',import.meta.url);await fs.mkdir(dir,{recursive:true});
 await fs.writeFile(new URL('continuation-ui.json',dir),JSON.stringify(report,null,2));
 console.log(JSON.stringify(report));
}
