import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8032';
assert.ok(['localhost','127.0.0.1'].includes(new URL(base).hostname));assert.notEqual(new URL(base).port,'8000');
const out=path.resolve('../reports/robots-ui');await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1540,height:1000},acceptDownloads:true});page.setDefaultTimeout(15000);
const report={url:base,hardware_tested:false,checks:[],errors:[]};
const legacy={schema:1,name:'PiPER独立恢复点',poses:{旧姿态:{q:[0,0,0,0,0,0],gripper:25}},program:[{op:'print',value:'legacy'}]};
await page.addInitScript(p=>{localStorage.setItem('piper-onboarded','1');if(!sessionStorage.getItem('robots-ui-seeded')){localStorage.setItem('piper-blocks-project-v1',JSON.stringify(p));sessionStorage.setItem('robots-ui-seeded','1');}},legacy);
page.on('pageerror',e=>report.errors.push(String(e)));
const waitRobot=async id=>{await page.waitForFunction(id=>window.__piperQA?.getRobot().id===id&&window.__piperQA?.getState()?.robot_id===id,id);await page.locator('#model-loading').waitFor({state:'hidden'});await page.waitForTimeout(200);};
const stored=()=>page.evaluate(()=>{const id=window.__piperQA.getRobot().id;return JSON.parse(localStorage.getItem(id==='piper'?'piper-blocks-project-v1':'piper-blocks-project-v1-'+id));});
const load=async project=>{await page.locator('#import-file').setInputFiles({name:'fixture.piper.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});await page.waitForTimeout(200);};
const check=async(name,fn)=>{await fn();report.checks.push({name,ok:true});console.log('PASS',name);};
try{
 const config=await(await page.request.get(base+'/api/config')).json();assert.equal(config.robot.id,'piper');assert.equal(config.hardware_requested,false);assert.deepEqual(config.robots.map(r=>r.id).sort(),['midi','nero','piper']);
 await page.goto(base+'/?qa=1');await waitRobot('piper');
 await check('legacy_piper_project_and_bottom_zero',async()=>{assert.ok((await page.locator('#project-title').innerText()).includes(legacy.name));assert.equal(await page.locator('.joint-row').count(),6);assert.equal(await page.locator('.viewer-actions #view-model-zero').innerText(),'归零');assert.deepEqual((await page.evaluate(()=>window.__piperQA.getRenderedState())).ghost.q,[0,0,0,0,0,0]);});
 await page.locator('#robot-select').selectOption('nero');await waitRobot('nero');
 await check('nero_seven_joint_controls_and_independent_default',async()=>{assert.deepEqual((await page.evaluate(()=>window.__piperQA.getRenderedState())).ghost.q,[0,0,0,0,0,0,0]);assert.equal(await page.locator('.joint-row').count(),7);assert.equal(await page.locator('#target-joint-index option').count(),7);assert.ok(!(await page.locator('#project-title').innerText()).includes(legacy.name));assert.equal((await stored()).robot_id,'nero');});
 const profile=await page.evaluate(()=>window.__piperQA.getRobot());
 await check('manual_seven_joint_pose_png',async()=>{
  await page.locator('[data-tab="poses"]').click();await page.locator('#manual-pose').click();assert.equal(await page.locator('[id^="manual-q"]').count(),7);
  await page.locator('#manual-name').fill('NERO七轴点');await page.locator('#manual-q6').fill('8');await page.locator('#manual-save').click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('piper-blocks-project-v1-nero'))?.poses?.['NERO七轴点']?.thumbnail?.startsWith('data:image/png;base64,'));
  const pose=(await stored()).poses['NERO七轴点'];assert.equal(pose.q.length,7);assert.equal(pose.q[6],8);
  await page.getByRole('button',{name:'浏览姿态 NERO七轴点',exact:true}).click();await page.waitForFunction(()=>window.__piperQA.getRenderedState().referencePreview?.q[6]===8);await page.locator('#exit-pose-reference').click();
 });
 const p=await stored(),q=[...profile.home_q];q[6]=5;p.name='NERO独立工程';p.program=[{op:'enable',id:'enable'},{op:'speed',value:100,id:'speed'},{op:'movej',q,id:'all-seven'},{op:'wait_until',condition:{calc:'<=',args:[{calc:'abs',args:[{calc:'-',args:[{get:'joint',index:7},5]}]},.5]},timeout:2,id:'joint-seven-condition'},{op:'print',value:{get:'joint',index:7},id:'joint-seven-sensor'}];delete p.workspace;
 await load(p);
 await check('seven_joint_blocks_conditions_and_sensors_roundtrip',async()=>{
  await page.locator('#json-editor').click();const compiled=JSON.parse(await page.locator('#json-content').inputValue());assert.equal(compiled.program[2].q.length,7);assert.equal(compiled.program[2].q[6],5);assert.equal(compiled.program[3].condition.args[0].args[0].args[0].index,7);assert.equal(compiled.program[4].value.index,7);await page.locator('#json-apply').click();
  await page.locator('#run').click();await page.waitForFunction(()=>window.__piperQA.getState().run.status==='completed',null,{timeout:30000});assert.ok(Math.abs((await page.evaluate(()=>window.__piperQA.getState())).sim.q[6]-5)<.5);
 });
 await check('nero_file_contains_robot_and_png',async()=>{await page.locator('#files').click();const event=page.waitForEvent('download');await page.locator('#download-project').click();const dl=await event;const file=path.join(out,'nero.piper.json');await dl.saveAs(file);const saved=JSON.parse(await fs.readFile(file));assert.equal(saved.robot_id,'nero');assert.equal(saved.poses['NERO七轴点'].q.length,7);assert.ok(saved.poses['NERO七轴点'].thumbnail);await page.locator('.dialog-head button').click();});
 await page.locator('#robot-select').selectOption('piper');await waitRobot('piper');
 await check('switch_back_restores_piper_only',async()=>{assert.ok((await page.locator('#project-title').innerText()).includes(legacy.name));assert.equal(await page.locator('.joint-row').count(),6);const p=await stored();assert.ok(p.poses['旧姿态']);assert.ok(!p.poses['NERO七轴点']);});
 await page.locator('#robot-select').selectOption('nero');await waitRobot('nero');
 await check('switch_back_restores_nero_and_rejects_piper_import',async()=>{assert.ok((await page.locator('#project-title').innerText()).includes('NERO独立工程'));assert.ok((await stored()).poses['NERO七轴点']);const before=await stored();await load(legacy);assert.deepEqual((await stored()).poses,before.poses);assert.ok((await page.locator('#toast').innerText()).includes('另一种机械臂'));});
 await page.locator('#toast').waitFor({state:'hidden'});await page.locator('[data-tab="poses"]').click();await page.getByRole('button',{name:'浏览姿态 NERO七轴点',exact:true}).click();await page.waitForFunction(()=>window.__piperQA.getRenderedState().referencePreview?.q[6]===8);await page.screenshot({path:path.join(out,'nero-workbench.png')});await page.locator('#exit-pose-reference').click();
 await page.locator('#robot-select').selectOption('midi');await waitRobot('midi');
 await check('midi_six_joint_model_and_reference_point_labels',async()=>{
  assert.equal(await page.locator('.joint-row').count(),6);assert.equal(await page.locator('#target-joint-index option').count(),6);assert.ok((await page.locator('#panel').innerText()).includes('模型未定义夹指开合关节'));assert.ok((await page.locator('#ee-panel-title').innerText()).includes('末端参考点'));
  const model=await page.evaluate(()=>window.__piperQA.getRobot());assert.deepEqual((await page.evaluate(()=>window.__piperQA.getRenderedState())).ghost.q,[0,0,0,0,0,0]);assert.equal(model.gripper_joints.length,0);assert.equal((await stored()).robot_id,'midi');assert.ok((await page.locator('#project-title').innerText()).includes('MIDI'));
 });
 await check('midi_manual_pose_and_independent_file',async()=>{
  await page.locator('[data-tab="poses"]').click();await page.locator('#manual-pose').click();assert.equal(await page.locator('[id^="manual-q"]').count(),6);await page.locator('#manual-name').fill('MIDI六轴点');await page.locator('#manual-q5').fill('6');await page.locator('#manual-save').click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('piper-blocks-project-v1-midi'))?.poses?.['MIDI六轴点']?.thumbnail?.startsWith('data:image/png;base64,'));
  const p=await stored();assert.equal(p.poses['MIDI六轴点'].q.length,6);assert.equal(p.poses['MIDI六轴点'].q[5],6);
  await page.getByRole('button',{name:'浏览姿态 MIDI六轴点',exact:true}).click();await page.waitForFunction(()=>Math.abs((window.__piperQA.getRenderedState().referencePreview?.q[5]??Infinity)-6)<1e-6);await page.screenshot({path:path.join(out,'midi-workbench.png')});await page.locator('#exit-pose-reference').click();
  await page.locator('#files').click();const event=page.waitForEvent('download');await page.locator('#download-project').click();const dl=await event,file=path.join(out,'midi.piper.json');await dl.saveAs(file);assert.equal(JSON.parse(await fs.readFile(file)).robot_id,'midi');await page.locator('.dialog-head button').click();
 });
 await check('midi_all_joint_motion_and_condition_execute',async()=>{
  const model=await page.evaluate(()=>window.__piperQA.getRobot()),p=await stored(),q=model.home_q.slice();q[5]=6;p.name='MIDI独立工程';p.program=[{op:'enable'},{op:'speed',value:100},{op:'movej',q},{op:'wait_until',condition:{calc:'<=',args:[{calc:'abs',args:[{calc:'-',args:[{get:'joint',index:6},6]}]},.5]},timeout:2},{op:'print',value:{get:'joint',index:6}}];delete p.workspace;
  await load(p);await page.locator('#run').click();await page.waitForFunction(()=>window.__piperQA.getState().run.status==='completed',null,{timeout:30000});assert.ok(Math.abs((await page.evaluate(()=>window.__piperQA.getState())).sim.q[5]-6)<.5);
 });
 await check('three_model_selector_has_visible_triangle_and_focus',async()=>{
  assert.equal(await page.locator('#robot-select option').count(),4);
  const triangle=await page.locator('.robot-select-wrap').evaluate(node=>{const s=getComputedStyle(node,'::after');return {content:s.content,top:s.borderTopWidth,left:s.borderLeftWidth,pointer:s.pointerEvents};});assert.equal(triangle.top,'5px');assert.equal(triangle.left,'4px');assert.equal(triangle.pointer,'none');
  await page.keyboard.press('Tab');await page.locator('#robot-select').focus();const focus=await page.locator('#robot-select').evaluate(node=>({focused:document.activeElement===node,border:getComputedStyle(node).borderColor,shadow:getComputedStyle(node).boxShadow}));assert.equal(focus.focused,true);assert.notEqual(focus.shadow,'none');await page.waitForTimeout(200);await page.locator('.topbar').screenshot({path:path.join(out,'three-model-selector.png')});
 });
 await page.locator('#robot-select').selectOption('piper');await waitRobot('piper');assert.ok((await stored()).poses['旧姿态']);assert.ok(!(await stored()).poses['MIDI六轴点']);
 await page.locator('#robot-select').selectOption('midi');await waitRobot('midi');
 await check('three_model_storage_stays_independent',async()=>{const p=await stored();assert.ok(p.poses['MIDI六轴点']);assert.ok(!p.poses['NERO七轴点']);assert.ok(!p.poses['旧姿态']);});
 assert.deepEqual(report.errors,[]);report.script_assets=await page.locator('script[src]').evaluateAll(nodes=>nodes.map(n=>n.src));report.pass=true;
}catch(e){report.pass=false;report.failure=String(e);report.stack=e.stack;report.failure_state=await page.evaluate(()=>({robot:window.__piperQA?.getRobot(),state:window.__piperQA?.getState(),rendered:window.__piperQA?.getRenderedState()})).catch(()=>null);console.error(e);await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});process.exitCode=1;}
finally{await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));await browser.close();}
