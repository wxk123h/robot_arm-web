import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import path from 'node:path';
const base='http://127.0.0.1:8033',out=path.resolve('../reports/nero-viewer');await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});const page=await browser.newPage({viewport:{width:1540,height:1000}});const report={checks:[],errors:[],hardware_tested:false};const sent=[];page.on('pageerror',e=>report.errors.push(String(e)));page.on('websocket',s=>s.on('framesent',f=>{try{sent.push(JSON.parse(f.payload));}catch{}}));await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
const qa=key=>page.evaluate(k=>window.__piperQA[k](),key);const waitRobot=async id=>{await page.waitForFunction(id=>window.__piperQA?.getRobot().id===id,id);await page.locator('#model-loading').waitFor({state:'hidden'});await page.waitForFunction(()=>window.__piperQA.getTarget()?.status==='valid');};
const check=async(n,fn)=>{await fn();report.checks.push({name:n,ok:true});console.log('PASS',n);};
async function editJoint(joint,angle){
 await page.locator('#target-joint-index').selectOption(String(joint));
 const input=page.locator('#target-joint-value');
 await input.fill(String(angle));await input.press('Tab');
 await page.waitForFunction(({joint,angle})=>{
  const api=window.__piperQA,t=api.getTarget(),r=api.getRenderedState();
  return t?.status==='valid'&&t.solution_seq===t.seq&&Math.abs(t.q[joint-1]-angle)<.001&&Math.abs(r.ghost.q[joint-1]-angle)<.01;
 },{joint,angle});
}
try{
 const health=await (await page.request.get(base+'/api/health')).json();assert.equal(health.hardware_requested,false);
 await page.goto(base+'/?qa=1');await page.locator('#model-loading').waitFor({state:'hidden'});if((await qa('getRobot')).id!=='nero')await page.locator('#robot-select').selectOption('nero');await waitRobot('nero');
 report.asset=await page.locator('script[src]').first().getAttribute('src');
 const previousId=(await qa('getTarget')).id;
 await page.locator('#target-reset').click();await page.waitForFunction(id=>{const t=window.__piperQA.getTarget();return t?.status==='valid'&&t.id!==id;},previousId);
 await check('actual_seven_joint_model_tcp_and_tool_orientation',async()=>{const t=await qa('getTarget'),r=await qa('getRenderedState');assert.equal(r.ghost.q.length,7);assert.ok(Math.hypot(...r.ghost.xyz.map((v,i)=>v-t.xyz[i]))<.02);assert.ok(1-Math.abs(r.ghost.quat.reduce((x,v,i)=>x+v*t.quat[i],0))<1e-8);report.initial={target:t,render:r};});
 await check('straight_zero_pose_has_no_elbow_swivel',async()=>{
  const t=await qa('getTarget');
  assert.deepEqual(t.q,[0,0,0,0,0,0,0]);assert.equal(t.elbow,null);assert.equal((await qa('getHandleScreenPositions')).elbow,undefined);
 });
 await check('joint_seven_is_independent_of_gripper',async()=>{const initial=await qa('getRenderedState');await editJoint(7,7);assert.ok(Math.abs((await qa('getRenderedState')).ghost.gripper-initial.ghost.gripper)<1e-6);assert.equal((await qa('getTarget')).elbow,null);});
 await check('bend_arm_from_zero_using_joint_editor',async()=>{
  await editJoint(2,-30);await editJoint(4,60);await editJoint(6,10);
  const bent=await qa('getTarget');assert.deepEqual(bent.q,[0,-30,0,60,0,10,7]);
  assert.ok(bent.elbow.radius>100);assert.deepEqual((await qa('getState')).sim.q,[0,0,0,0,0,0,0]);report.bent_radius_mm=bent.elbow.radius;
 });
 await check('elbow_ring_changes_arm_while_tcp_stays_fixed',async()=>{const before=await qa('getTarget');const handles=await qa('getHandleScreenPositions');assert.ok(handles.elbow?.hit,'elbow handle must have visible real pointer hit');const h=handles.elbow;await page.mouse.move(h.x,h.y);await page.mouse.down();await page.mouse.move(h.dragTo.x,h.dragTo.y,{steps:12});await page.mouse.up();await page.waitForFunction(seq=>{const t=window.__piperQA.getTarget();return t.seq>seq&&t.status==='valid'&&t.seq===t.solved_seq;},before.seq,{timeout:20000});const after=await qa('getTarget');await page.waitForFunction(()=>{const r=window.__piperQA.getRenderedState(),t=window.__piperQA.getTarget();return r.ghost.q.every((x,i)=>Math.abs(x-t.q[i])<1e-6);});const actual=await qa('getRenderedState');assert.ok(Math.hypot(...actual.ghost.xyz.map((v,i)=>v-before.xyz[i]))<.15);assert.ok(1-Math.abs(actual.ghost.quat.reduce((sum,v,i)=>sum+v*before.quat[i],0))<5e-7);assert.ok(sent.some(x=>x.type==='target_elbow'));assert.ok(Math.max(...after.q.map((v,i)=>Math.abs(v-before.q[i])))>.2);assert.ok(Math.hypot(...after.xyz.map((v,i)=>v-before.xyz[i]))<.02);assert.ok(1-Math.abs(after.quat.reduce((s,v,i)=>s+v*before.quat[i],0))<1e-8);report.elbow={before,after,actual,handle:h};});
 await page.screenshot({path:path.join(out,'nero-after-elbow.png')});await check('no_script_errors',async()=>assert.deepEqual(report.errors,[]));
 assert.ok(sent.every(m=>!['run','plan_execute','jog','enable','set_ghost','gripper'].includes(m.type)&&m.mode!=='real'));
 report.no_driver_commands=true;report.pass=true;
}catch(e){report.pass=false;report.failure=String(e);report.stack=e.stack;console.error(e);await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});process.exitCode=1;}finally{await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));await browser.close();}
