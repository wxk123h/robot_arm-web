import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8013';
assert.equal(new URL(base).port,'8013','Only isolated Mock port 8013 is authorized');
const stage=process.env.PIPER_IK_STAGE||'fixed';assert.ok(['baseline','fixed'].includes(stage));
const out=path.join(root,'reports/ik-recovery');await fs.mkdir(out,{recursive:true});
const report={stage,started_at:new Date().toISOString(),url:base,cases:[],errors:[],external_requests:[],hardware_tested:false};
const records=[],timers=new Set();let feedbackDelay=0,heldInvalidFrames=null,backendSocket;
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const context=await browser.newContext({viewport:{width:1440,height:900}}),page=await context.newPage();
page.setDefaultTimeout(12000);
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const maxDiff=(a,b)=>Math.max(...a.map((x,i)=>Math.abs(x-b[i])));
page.on('pageerror',e=>report.errors.push(String(e)));
page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
page.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))report.external_requests.push(r.url());});
await page.routeWebSocket(url=>new URL(url).pathname==='/ws',client=>{
 const server=client.connectToServer();backendSocket=server;
 const pass=(direction,raw,destination)=>{
  let message;try{message=JSON.parse(String(raw));}catch{return destination.send(raw);}
  if(['heartbeat','pong'].includes(message.type))return destination.send(raw);
  const row={at:Date.now(),direction,message,delivered_at:null};records.push(row);
  const deliver=()=>{row.delivered_at=Date.now();try{destination.send(raw);}catch{}};
  if(direction==='received'&&heldInvalidFrames&&message.target?.status==='invalid')heldInvalidFrames.push(deliver);
  else if(direction==='received'&&feedbackDelay&&message.target){const timer=setTimeout(()=>{timers.delete(timer);deliver();},feedbackDelay);timers.add(timer);}
  else{row.delivered_at=Date.now();destination.send(raw);}
 };
 client.onMessage(raw=>pass('sent',raw,server));server.onMessage(raw=>pass('received',raw,client));
});
const qa=(method,...args)=>page.evaluate(({method,args})=>{const api=window.__piperQA;if(typeof api?.[method]!=='function')throw new Error('Missing read-only QA '+method);return api[method](...args);},{method,args});
async function until(fn,label,timeout=12000){const start=Date.now();let last;while(Date.now()-start<timeout){last=await fn();if(last)return last;await sleep(60);}throw new Error('Timed out: '+label);}
async function settled(status){return until(async()=>{const t=await qa('getTarget');return t&&t.solved_seq===t.seq&&(t.local_seq??t.seq)<=t.solved_seq&&!t.stream_pending&&t.status!=='solving'&&(!status||t.status===status)&&t;},'latest target '+(status||'settled'));}
async function snapshot(){return{target:await qa('getTarget'),rendered:await qa('getRenderedState'),state:await qa('getState'),plan:await qa('getPlan')};}
async function reset(){
 const delay=feedbackDelay;feedbackDelay=0;await sleep(delay+80);const old=await qa('getTarget');
 if(old)await page.locator('#target-reset').click();else await page.locator('#teach-toggle').click();
 await until(async()=>{const t=await qa('getTarget');return t&&t.id!==old?.id&&t.status==='valid';},'fresh target');
 await page.locator('[data-view="iso"]').click();await page.locator('#gizmo-all').click();await page.locator('#gizmo-space').selectOption('world');
 if(stage==='fixed'){
  // From the folded geometric zero an arbitrary screen-plane motion can be
  // singular. Establish an interior wrist and elbow posture with the normal
  // joint editor; the simulated reference stays still throughout the test.
  for(const [joint,angle] of [[2,39],[3,-46],[4,12],[5,30]]){
   await page.locator('#target-joint-index').selectOption(String(joint));
   const input=page.locator('#target-joint-value');await input.fill(String(angle));await input.press('Tab');
   await page.waitForFunction(([j,desired])=>{const t=window.__piperQA.getTarget();return t?.status==='valid'&&t.solution_seq===t.seq&&Math.abs(t.q[j-1]-desired)<.001;},[joint,angle]);
  }
  await page.waitForFunction(()=>{const api=window.__piperQA,t=api.getTarget();return api.getRenderedState().ghost.q.every((x,i)=>Math.abs(x-t.q[i])<.01);});
 }
 await sleep(200);return snapshot();
}
const point=(handles,key)=>{const p=handles[key];assert.ok(p&&Number.isFinite(p.x)&&Number.isFinite(p.y),`Missing ${key}`);return p;};
const offset=(from,scale)=>{assert.ok(from.dragTo);return{x:from.x+(from.dragTo.x-from.x)*scale,y:from.y+(from.dragTo.y-from.y)*scale};};
async function movePath(from,to,steps=12,duration=700){const start=Date.now();for(let i=1;i<=steps;i++){await page.mouse.move(from.x+(to.x-from.x)*i/steps,from.y+(to.y-from.y)*i/steps);await sleep(Math.max(0,start+duration*i/steps-Date.now()));}}
async function smallDrag(key,scale=.5){const from=point(await qa('getHandleScreenPositions'),key),to=offset(from,scale),started=Date.now();let held;await page.mouse.move(from.x,from.y);await page.mouse.down();try{await movePath(from,to);held=await snapshot();}finally{await page.mouse.up();}const released=Date.now(),target=await settled();await sleep(120);return{started,released,from,to,held,target,snapshot:await snapshot()};}
async function invalidGesture({waitInvalid=true,outside=true,quick=false}={}){
 const from=point(await qa('getHandleScreenPositions'),'tx'),d={x:from.dragTo.x-from.x,y:from.dragTo.y-from.y},viewport=page.viewportSize();
 const limits=[55];if(d.x>0)limits.push((viewport.width-10-from.x)/d.x);else if(d.x<0)limits.push((10-from.x)/d.x);if(d.y>0)limits.push((viewport.height-10-from.y)/d.y);else if(d.y<0)limits.push((10-from.y)/d.y);
 const far=offset(from,Math.min(...limits)*.97),canvas=await page.locator('#stage canvas').boundingBox(),started=Date.now();
 await qa('startRenderCapture',1200);await page.mouse.move(from.x,from.y);await page.mouse.down();let held;
 try{
  // A single native pointer event outside the workspace leaves the last safe
  // joint solution inside the branch selected above, so the next valid grab
  // tests recovery rather than the reachability of a new boundary posture.
  if(stage==='fixed')await page.mouse.move(far.x,far.y);
  else await movePath(from,far,quick?5:12,quick?220:850);
  if(outside&&far.y<=canvas.y+canvas.height){await page.mouse.move(far.x,Math.min(viewport.height-5,canvas.y+canvas.height+18));far.y=Math.min(viewport.height-5,canvas.y+canvas.height+18);}
  if(waitInvalid)await settled('invalid');held=await snapshot();
 }finally{await page.mouse.up();}
 const released=Date.now();return{started,released,from,far,canvas,release_outside_canvas:far.x<canvas.x||far.x>canvas.x+canvas.width||far.y<canvas.y||far.y>canvas.y+canvas.height,held};
}
function virtualOnly(before,after){assert.equal(after.target.id,before.target.id,'Recovery reset target identity');assert.deepEqual(after.target.start,before.target.start,'Recovery changed the frozen start');assert.ok(maxDiff(before.state.sim.q,after.state.sim.q)<1e-9,'Virtual edit moved current Mock state');assert.equal(after.state.mode,'sim');assert.ok(!after.state.real?.connected);}
async function saveCapture(name){const samples=await qa('stopRenderCapture');await fs.writeFile(path.join(out,`${stage}-${name}-frames.json`),JSON.stringify(samples,null,2));return samples;}
async function check(name,fn){try{const details=await fn();report.cases.push({name,ok:true,...details});console.log('PASS',name);}catch(e){report.cases.push({name,ok:false,error:String(e),snapshot:await snapshot().catch(()=>null)});process.exitCode=1;console.error('FAIL',name,e.message);await page.screenshot({path:path.join(out,`${stage}-failure-${name}.png`)}).catch(()=>{});throw e;}}
const sent=(type,since=0)=>records.filter(r=>r.direction==='sent'&&r.at>=since&&r.message.type===type);
async function alignedRecovery(before,expectedQ){
 const t=await settled('valid');await sleep(130);const after=await snapshot();virtualOnly(before,after);
 assert.equal(after.rendered.dragging,false,'Gesture stayed captured after mouse-up');
 assert.ok(distance(after.rendered.marker.xyz,after.rendered.ghost.xyz)<.5,'Recovered ball is still detached from rendered FK');
 if(expectedQ)assert.ok(maxDiff(t.q,expectedQ)<.00001,'Recovery did not preserve the most recent valid joint solution');
 return after;
}
async function numericX(value){const input=page.locator('[data-target-axis="0"]');assert.ok(!await input.isDisabled());await input.fill(String(value));await input.press('Tab');}
try{
 await page.goto(base+'/?qa=1');await page.waitForFunction(()=>window.__piperQA?.getState()?.mode==='sim');
 if(await page.locator('#onboarding-done').isVisible())await page.locator('#onboarding-done').click();
 if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
 await page.locator('#model-loading').waitFor({state:'hidden'});await page.locator('#viewer-max').click();
 report.script_assets=await page.locator('script[src]').evaluateAll(nodes=>nodes.map(n=>n.src));
 assert.ok(!(await qa('getState')).real?.connected);
 assert.equal((await qa('getRobot')).id,'piper');
 if(stage==='baseline')await check('release_unreachable_then_regrab_actual_gripper',async()=>{
  await reset();await smallDrag('tx',.75);const before=await snapshot();
  const gesture=await invalidGesture({waitInvalid:true,outside:true});const releasedTarget=await settled('invalid');await sleep(300);const afterRelease=await snapshot();
  assert.equal(afterRelease.rendered.dragging,false);virtualOnly(before,afterRelease);
  const gap=distance(afterRelease.rendered.marker.xyz,afterRelease.rendered.ghost.xyz);assert.ok(gap>100,'Baseline did not produce a clear ball/gripper separation');
  await page.screenshot({path:path.join(out,'baseline-separated-after-release.png')});
  const handle=point(await qa('getHandleScreenPositions'),'effector');assert.equal(handle.hit,true,'Regrab must hit real gripper geometry');
  const retry=await smallDrag('effector',-.25),afterRetry=retry.snapshot;
  const moved=distance(afterRelease.rendered.ghost.xyz,afterRetry.rendered.ghost.xyz);
  const markerMoved=distance(afterRelease.rendered.marker.xyz,afterRetry.rendered.marker.xyz);
  virtualOnly(before,afterRetry);await saveCapture('release-and-regrab');
  assert.equal(afterRetry.target.status,'invalid');assert.ok(moved<.1&&markerMoved>1,'Expected to reproduce marker moving while actual gripper stays stuck');
  await page.screenshot({path:path.join(out,'baseline-regrab-still-invalid.png')});
  report.baseline_reproduced=true;
  return{gesture,before,after_release:afterRelease,after_regrab:afterRetry,marker_mesh_gap_mm:gap,regrab_mesh_movement_mm:moved,regrab_marker_movement_mm:markerMoved,release_seq:releasedTarget.seq};
 });
 if(stage==='fixed'){
  await check('failed_release_recovers_same_target_and_allows_gripper_and_ball_regrab',async()=>{
   await reset();await smallDrag('tx',.75);const before=await snapshot();
   backendSocket.send(JSON.stringify({type:'target_plan',target_id:before.target.id,seq:before.target.seq}));
   const oldPlan=await until(async()=>{const p=await qa('getPlan');return p?.status==='ready'&&p;},'cached goal plan',20000);
   const gesture=await invalidGesture({waitInvalid:true,outside:true});assert.equal(gesture.held.target.status,'invalid');assert.equal(gesture.release_outside_canvas,true);
   const recovered=await alignedRecovery(before,gesture.held.target.q);
   const recoveries=sent('target_joints',gesture.released-30);assert.equal(recoveries.length,1,'One failed release should cause one virtual recovery');
   assert.equal(recoveries[0].message.target_id,before.target.id);assert.ok(maxDiff(recoveries[0].message.q,gesture.held.target.q)<.00001);
   const nowPlan=await qa('getPlan');assert.ok(!nowPlan||nowPlan.id!==oldPlan.id||nowPlan.status==='invalid');assert.ok(await page.locator('#target-rehearse').isDisabled());
   assert.equal(point(await qa('getHandleScreenPositions'),'effector').hit,true);
   const gripper=await smallDrag('effector',-.25);assert.equal(gripper.target.status,'valid');assert.equal(gripper.held.rendered.dragging,true);
   const gripperMotion=distance(recovered.rendered.ghost.xyz,gripper.held.rendered.ghost.xyz);assert.ok(gripperMotion>.5,'Actual gripper failed to follow during the new gesture');
   assert.equal(point(await qa('getHandleScreenPositions'),'center').hit,true);
   const ball=await smallDrag('center',-.15);assert.equal(ball.target.status,'valid');assert.equal(ball.held.rendered.dragging,true);
   const ballMotion=distance(gripper.snapshot.rendered.ghost.xyz,ball.held.rendered.ghost.xyz);assert.ok(ballMotion>.5,'Actual FK failed to follow the re-grabbed ball');
   virtualOnly(before,ball.snapshot);await saveCapture('automatic-and-regrab');await page.screenshot({path:path.join(out,'fixed-recovered-and-regrabbed.png')});
   return{gesture,recovered,old_plan_id:oldPlan.id,old_plan_invalidated:true,recovery_command:recoveries[0].message,gripper_regrab_mesh_motion_while_held_mm:gripperMotion,ball_regrab_mesh_motion_while_held_mm:ballMotion,after_regrabs:ball.snapshot};
  });
  await check('late_failed_release_feedback_still_recovers_once',async()=>{
   await reset();await smallDrag('tx',.75);const before=await snapshot();feedbackDelay=600;
   const gesture=await invalidGesture({waitInvalid:false,outside:true,quick:true});
   const release=sent('target_update',gesture.started).filter(r=>r.message.phase==='release').at(-1);assert.ok(release);
   const after=await alignedRecovery(before);
   const failure=records.find(r=>r.direction==='received'&&r.delivered_at>=gesture.released&&r.message.target?.id===before.target.id&&r.message.target.seq===release.message.seq&&r.message.target.solved_seq===release.message.seq&&r.message.target.status==='invalid');
   assert.ok(failure,'No delayed matching release failure was observed');
   const recoveries=sent('target_joints',gesture.released-30);assert.equal(recoveries.length,1);assert.ok(maxDiff(recoveries[0].message.q,failure.message.target.q)<.00001);
   await sleep(850);const stable=await snapshot();virtualOnly(before,stable);assert.equal(stable.target.status,'valid');assert.ok(distance(after.rendered.marker.xyz,stable.rendered.marker.xyz)<.05);
   await saveCapture('late-failure');
   return{delay_ms:600,release_seq:release.message.seq,failed_release_delivered_after_up_ms:failure.delivered_at-gesture.released,recovery_command:recoveries[0].message,after:stable};
  });
  await check('valid_release_keeps_requested_pose_without_recovery',async()=>{
   const before=await reset();feedbackDelay=350;await qa('startRenderCapture',900);const move=await smallDrag('tx',.5);
   assert.equal(move.target.status,'valid');assert.ok(distance(move.held.rendered.marker.xyz,move.snapshot.rendered.marker.xyz)<.05,'Valid release snapped the marker back');
   assert.ok(distance(before.rendered.ghost.xyz,move.snapshot.rendered.ghost.xyz)>5);assert.equal(sent('target_joints',move.started).length,0,'Valid release incorrectly triggered recovery');
   virtualOnly(before,move.snapshot);await saveCapture('valid-release');return{requested_marker:move.held.rendered.marker.xyz,final_marker:move.snapshot.rendered.marker.xyz,automatic_recoveries:0};
  });
  await check('numeric_invalid_goal_stays_editable_until_recover_button',async()=>{
   await reset();await smallDrag('tx',.75);const before=await snapshot(),started=Date.now();await qa('startRenderCapture',900);
   await numericX(2000);await settled('invalid');await sleep(650);let invalid=await snapshot();assert.equal(invalid.target.status,'invalid');assert.ok(Math.abs(invalid.rendered.marker.xyz[0]-2000)<.05);
   await numericX(2100);await settled('invalid');invalid=await snapshot();assert.ok(Math.abs(invalid.rendered.marker.xyz[0]-2100)<.05);assert.equal(sent('target_joints',started).length,0,'Numeric input must not auto-recover');
   await page.locator('#target-recover').waitFor({state:'visible'});assert.ok(!await page.locator('#target-recover').isDisabled());
   await page.screenshot({path:path.join(out,'fixed-numeric-invalid-editable.png')});await page.locator('#target-recover').click();
   const recovered=await alignedRecovery(before,invalid.target.q);assert.equal(sent('target_joints',started).length,1);await saveCapture('manual-button');
   return{invalid_input_x_mm:2100,preserved_until_explicit_click:true,before,invalid,recovered};
  });
  await check('stale_failed_release_cannot_overwrite_new_valid_numeric_goal',async()=>{
   await reset();await smallDrag('tx',.75);const before=await snapshot();feedbackDelay=600;heldInvalidFrames=[];
   const newX=Number((before.target.xyz[0]-2).toFixed(1));
   const gesture=await invalidGesture({waitInvalid:false,outside:true,quick:true});await numericX(newX);
   const target=await settled('valid');
   // Deliver the earlier failure after the new valid receipt, independent of
   // machine frame rate. A fixed delay alone sometimes arrives before typing.
   const old=heldInvalidFrames;heldInvalidFrames=null;assert.ok(old.length>0,'Need an actual old IK failure to replay');
   const release=sent('target_update',gesture.started).find(r=>r.message.phase==='release'&&r.message.seq<target.seq);
   assert.ok(release&&records.some(r=>r.direction==='received'&&r.delivered_at===null&&r.message.target?.seq===release.message.seq&&r.message.target.status==='invalid'));
   old.forEach(deliver=>deliver());await sleep(850);
   const after=await snapshot();virtualOnly(before,after);assert.equal(after.target.status,'valid');assert.ok(Math.abs(after.rendered.marker.xyz[0]-newX)<.05);
   assert.equal(sent('target_joints',gesture.started).length,0,'Old failed release recovered over a newer input');await saveCapture('stale-release');
   return{failed_release_seq:release.message.seq,replayed_invalid_frames:old.length,new_valid_seq:target.seq,new_numeric_x_mm:newX,automatic_recoveries:0,after};
  });
 }
 const forbidden=records.filter(r=>r.direction==='sent'&&(['enable','plan_execute','run','jog','set_ghost','gripper'].includes(r.message.type)||r.message.mode==='real'));
 assert.deepEqual(forbidden,[]);report.no_driver_commands=true;
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.external_requests,[]);
}catch(e){report.failure=String(e);process.exitCode=1;}finally{
 feedbackDelay=0;for(const timer of timers)clearTimeout(timer);timers.clear();
 try{if(await qa('getTarget')&&!await page.locator('#teach-toggle').isDisabled())await page.locator('#teach-toggle').click();}catch{}
 report.finished_at=new Date().toISOString();report.pass=!report.failure&&report.cases.every(c=>c.ok);report.websocket=records.filter(r=>r.direction==='sent'||r.message.type!=='state');
 await fs.writeFile(path.join(out,stage+'.json'),JSON.stringify(report,null,2));await browser.close();
 console.log(JSON.stringify({stage,pass:report.pass,baseline_reproduced:report.baseline_reproduced,failure:report.failure,report:path.join(out,stage+'.json')},null,2));
}
