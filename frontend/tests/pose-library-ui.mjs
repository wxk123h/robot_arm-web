import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import crypto from 'node:crypto';

const root=path.resolve('..'),base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8021';
assert.notEqual(new URL(base).port,'8000','Use the isolated Mock service');
const output=path.join(root,'reports/pose-library-ui');await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:1000},acceptDownloads:true});page.setDefaultTimeout(20000);
const sent=[],received=[],errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('websocket',ws=>{
 ws.on('framesent',event=>{try{sent.push({at:Date.now(),message:JSON.parse(String(event.payload))});}catch{}});
 ws.on('framereceived',event=>{try{const m=JSON.parse(String(event.payload));if(m.type==='preview')received.push(m);}catch{}});
});
const report={url:base,hardware_tested:false,method:'Real UI mouse/keyboard, stored PNGs and actual rendered URDF reference samples',checks:[],errors};
const check=async(name,fn)=>{try{const data=await fn();report.checks.push({name,ok:true,...data});console.log('PASS',name);}catch(e){report.checks.push({name,ok:false,error:String(e),stack:e.stack});console.error('FAIL',name,e);await page.screenshot({path:path.join(output,'failure-'+name+'.png')}).catch(()=>{});}};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const read=key=>page.evaluate(k=>window.__piperQA[k](),key);
const stored=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('piper-blocks-project-v1')));
const hash=value=>crypto.createHash('sha256').update(value).digest('hex');
const qEqual=(a,b)=>a.length===6&&a.every((x,i)=>Math.abs(x-b[i])<1e-6);
const targetShape=t=>t?{id:t.id,seq:t.seq,q:t.q,gripper:t.gripper,xyz:t.xyz,quat:t.quat}:null;
const card=name=>page.locator('[data-pose]').filter({has:page.getByRole('button',{name:'浏览姿态 '+name,exact:true})});
const preview=name=>page.getByRole('button',{name:'浏览姿态 '+name,exact:true});
const load=async p=>{await page.locator('#import-file').setInputFiles({name:'pose-test.piper.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(p))});await pause(200);};
async function waitImage(name){await page.waitForFunction(n=>{const p=JSON.parse(localStorage.getItem('piper-blocks-project-v1'))?.poses?.[n];return p?.thumbnail?.startsWith('data:image/png;base64,')&&p.thumbnailPoseKey;},name);}
async function waitReference(name,pose){await page.waitForFunction(({name,pose})=>{const ref=window.__piperQA.getPoseReference(),draw=window.__piperQA.getRenderedState()?.referencePreview;return ref?.key===name&&draw?.visible&&draw.q.every((x,i)=>Math.abs(x-pose.q[i])<1e-6)&&Math.abs(draw.gripper-pose.gripper)<1e-6;},{name,pose});}
const pixel='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6m8AAAAASUVORK5CYII=';
const name='姿态库测试_'+Date.now();
const poses={A:{q:[0,30,-30,0,0,0],gripper:0,thumbnail:pixel},B:{q:[25,55,-65,10,20,-10],gripper:70,thumbnail:pixel},C:{q:[0,30,-30,0,0,0],gripper:70}};
const sample={schema:1,name,poses,functions:{},program:[{op:'print',value:'pose library fixture'}]};
let thumbnails={},referenceBaseline;
try{
 const health=await (await page.request.get(base+'/api/health')).json();assert.equal(health.hardware_requested,false);
 await page.goto(base+'/?qa=1');await page.locator('#onboarding-done').waitFor({state:'visible'});await page.locator('#onboarding-done').click();
 await page.locator('#model-loading').waitFor({state:'hidden'});await page.waitForFunction(()=>window.__piperQA?.getState()?.mode==='sim');
 if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
 await load(sample);await page.locator('[data-tab="poses"]').click();

 await check('imported_old_and_missing_images_are_regenerated_per_pose',async()=>{
  for(const key of ['A','B','C'])await waitImage(key);
  const p=await stored();thumbnails=Object.fromEntries(['A','B','C'].map(k=>[k,p.poses[k].thumbnail]));
  assert.notEqual(thumbnails.A,pixel);assert.notEqual(thumbnails.B,pixel);assert.notEqual(thumbnails.A,thumbnails.B);assert.notEqual(thumbnails.A,thumbnails.C);
  const dimensions=await page.locator('.pose-thumbnail').evaluateAll(images=>images.map(img=>({width:img.naturalWidth,height:img.naturalHeight,fit:getComputedStyle(img).objectFit})));
  assert.equal(dimensions.length,3);assert.ok(dimensions.every(x=>x.width>=200&&x.height>=120&&x.fit==='contain'));
  for(const key of ['A','B','C'])await fs.writeFile(path.join(output,'thumbnail-'+key+'.png'),Buffer.from(thumbnails[key].split(',')[1],'base64'));
  return {dimensions,hashes:Object.fromEntries(Object.entries(thumbnails).map(([k,v])=>[k,hash(v)])),same_joints_different_gripper_images:true};
 });

 await check('canvas_pose_label_orbits_without_selecting_library_pose',async()=>{
  await preview('B').click();await waitReference('B',poses.B);
  const position=(await read('getRenderedState')).referencePreview.xyz;
  await page.locator('#exit-pose-reference').click();await page.locator('[data-tab="state"]').click();await pause(200);
  const before=await read('getRenderedState'),box=await page.locator('#stage canvas').boundingBox();
  const cam=new PerspectiveCamera(38,box.width/box.height,.01,20);
  cam.position.fromArray(before.camera.position);cam.quaternion.fromArray(before.camera.quaternion);cam.updateMatrixWorld();
  const v=new Vector3().fromArray(position).multiplyScalar(.001);v.z+=.035;v.project(cam);
  const x=box.x+(v.x+1)*box.width/2,y=box.y+(1-v.y)*box.height/2;
  assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)===document.querySelector('#stage canvas'),[x,y]),true);
  await page.mouse.click(x,y);assert.equal(await read('getPoseReference'),null);
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+64,y+25,{steps:12});await page.mouse.up();await pause(200);
  assert.equal(await read('getPoseReference'),null);assert.notDeepEqual((await read('getRenderedState')).camera.position,before.camera.position);
  assert.equal(await page.locator('.pose-preview-trigger').count(),0);
  await page.locator('[data-tab="poses"]').click();
 });
 await check('mouse_a_b_a_is_display_only_and_preserves_edit_target',async()=>{
  referenceBaseline={target:targetShape(await read('getTarget')),state:await read('getState')};const offset=sent.length;
  for(const key of ['A','B','A']){await preview(key).click();await waitReference(key,poses[key]);}
  assert.deepEqual(targetShape(await read('getTarget')),referenceBaseline.target);const state=await read('getState');
  assert.deepEqual(state.sim.q,referenceBaseline.state.sim.q);assert.equal(state.sim.gripper,referenceBaseline.state.sim.gripper);
  const commands=sent.slice(offset).map(x=>x.message.type).filter(x=>x!=='heartbeat');assert.deepEqual(commands,[]);
  assert.equal(await page.locator('#target-execute').isDisabled(),true);await page.screenshot({path:path.join(output,'pose-a-reference.png')});
  return {sequence:['A','B','A'],sent_non_heartbeat_commands:commands,target_unchanged:true,mock_unchanged:true};
 });

 await check('keyboard_switch_keeps_focus_and_existing_card_nodes',async()=>{
  const a=await preview('A').elementHandle();await preview('A').focus();await page.keyboard.press('ArrowDown');await waitReference('B',poses.B);
  assert.equal(await page.evaluate(()=>document.activeElement.closest('[data-pose]').dataset.pose),'B');
  await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');await waitReference('A',poses.A);
  assert.equal(await a.evaluate(node=>node===document.activeElement&&node.isConnected),true);
  return {focus:'A',card_node_preserved:true};
 });

 await check('exit_reference_restores_editing_model_and_target',async()=>{
  await page.locator('#exit-pose-reference').click();await page.waitForFunction(()=>window.__piperQA.getPoseReference()===null&&!window.__piperQA.getRenderedState()?.referencePreview);
  assert.deepEqual(targetShape(await read('getTarget')),referenceBaseline.target);
  await page.waitForFunction(q=>window.__piperQA.getRenderedState()?.ghost.q.every((x,i)=>Math.abs(x-q[i])<1e-5),referenceBaseline.target.q);
  return {restored_q:referenceBaseline.target.q};
 });

 await check('manual_pose_gets_its_own_png_while_other_pose_is_displayed',async()=>{
  await preview('B').click();await waitReference('B',poses.B);await page.locator('[data-view="front"]').click();
  await page.locator('#manual-pose').click();await page.locator('#manual-name').fill('Manual');const q=[-15,45,-60,12,-15,8];
  for(let i=0;i<6;i++)await page.locator('#manual-q'+i).fill(String(q[i]));await page.locator('#manual-grip').fill('20');await page.locator('#manual-save').click();await waitImage('Manual');
  const p=await stored();assert.deepEqual(p.poses.Manual.q,q);assert.equal(p.poses.Manual.gripper,20);assert.notEqual(p.poses.Manual.thumbnail,thumbnails.B);
  assert.equal((await read('getPoseReference')).key,'B');await preview('Manual').click();await waitReference('Manual',p.poses.Manual);
  return {saved_q:q,gripper:20,thumbnail_hash:hash(p.poses.Manual.thumbnail)};
 });

 await check('record_target_generates_correct_stored_thumbnail',async()=>{
  await page.locator('#exit-pose-reference').click();const target=await read('getTarget');await page.locator('#record-ghost').click();await page.locator('#pose-name').fill('Recorded');await page.locator('#save-pose').click();await waitImage('Recorded');
  const p=await stored();assert.deepEqual(p.poses.Recorded.q,target.q);assert.equal(p.poses.Recorded.gripper,target.gripper);
  await preview('Recorded').click();await waitReference('Recorded',p.poses.Recorded);await page.locator('#exit-pose-reference').click();
  return {q:p.poses.Recorded.q,gripper:p.poses.Recorded.gripper,png_bytes:Buffer.from(p.poses.Recorded.thumbnail.split(',')[1],'base64').length};
 });

 await check('program_record_updates_library_with_actual_recorded_pose_png',async()=>{
  const p=await stored();p.program=[{op:'enable',id:'e'},{op:'speed',value:100,id:'s'},{op:'movej',pose:'B',id:'move'},{op:'gripper',width:15,effort:.2,id:'grip'},{op:'record',name:'ProgramRecorded',id:'rec'},{op:'print',value:'record complete',id:'end'}];delete p.workspace;
  await load(p);await page.locator('#run').click();await page.waitForFunction(()=>window.__piperQA.getState()?.run.status==='completed',null,{timeout:30000});
  await page.locator('[data-tab="poses"]').click();await waitImage('ProgramRecorded');const saved=await stored();const pose=saved.poses.ProgramRecorded;
  assert.ok(pose.q.every((x,i)=>Math.abs(x-poses.B.q[i])<=.5));assert.ok(Math.abs(pose.gripper-15)<.1);assert.notEqual(pose.thumbnail,saved.poses.B.thumbnail);
  await preview('ProgramRecorded').click();await waitReference('ProgramRecorded',pose);await page.locator('#exit-pose-reference').click();
  return {recorded_q:pose.q,recorded_gripper:pose.gripper,thumbnail_hash:hash(pose.thumbnail)};
 });

 await check('reference_browse_does_not_discard_existing_trajectory_replay',async()=>{
  await page.locator('#replay').click();await page.locator('#scrub').fill('350');await page.locator('#scrub').dispatchEvent('input');await pause(250);
  const trace=received.at(-1);assert.ok(trace?.trace?.length);const time=.35*trace.duration,expected=trace.trace.find(x=>x.t>=time)||trace.trace.at(-1);
  const before=await read('getRenderedState');assert.ok(qEqual(before.ghost.q,expected.q),JSON.stringify({phase:'before-reference',expected:expected.q,actual:before.ghost.q}));
  await page.locator('[data-tab="poses"]').click();await preview('A').click();await waitReference('A',poses.A);
  assert.equal(await page.locator('#exit-pose-reference').innerText(),'回到轨迹回放');await page.locator('#exit-pose-reference').click();await pause(250);
  const after=await read('getRenderedState');assert.ok(qEqual(after.ghost.q,expected.q),JSON.stringify({phase:'after-reference',expected:expected.q,actual:after.ghost.q}));
  return {expected_sample_q:expected.q,replay_q:before.ghost.q,restored_q:after.ghost.q};
 });

 await check('reload_preserves_generated_images_and_pose_data',async()=>{
  const before=await stored();await page.reload();await page.locator('#model-loading').waitFor({state:'hidden'});await page.waitForFunction(()=>window.__piperQA?.getState());assert.equal(await page.locator('#onboarding-done').isVisible(),false);await page.locator('[data-tab="poses"]').click();
  const after=await stored();assert.deepEqual(after.poses,before.poses);await preview('B').click();await waitReference('B',after.poses.B);await page.screenshot({path:path.join(output,'refreshed-pose-library.png')});
  return {pose_count:Object.keys(after.poses).length,images_persisted:true};
 });

 await check('download_and_server_save_include_pose_images',async()=>{
  await page.locator('#files').click();const downloadPromise=page.waitForEvent('download');await page.locator('#download-project').click();const dl=await downloadPromise;
  const downloadPath=path.join(output,'saved-project.piper.json');await dl.saveAs(downloadPath);const exported=JSON.parse(await fs.readFile(downloadPath,'utf8'));
  for(const p of Object.values(exported.poses)){assert.ok(p.thumbnail.startsWith('data:image/png;base64,'));assert.ok(p.thumbnailPoseKey);}
  await page.locator('#save-server').click();await page.waitForFunction(()=>!document.querySelector('#dialog').open);
  const response=await page.request.get(base+'/api/projects/'+encodeURIComponent(name+'.piper.json'));assert.equal(response.status(),200);const server=await response.json();assert.deepEqual(server.poses,exported.poses);
  return {download_pose_count:Object.keys(exported.poses).length,server_pose_count:Object.keys(server.poses).length};
 });

 await check('rename_and_delete_keep_reference_selection_consistent',async()=>{
  await preview('B').click();const image=(await stored()).poses.B.thumbnail;await card('B').locator('[data-pose-action="rename"]').click();await page.locator('#rename-value').fill('B_renamed');await page.locator('#rename-save').click();
  await waitReference('B_renamed',poses.B);const saved=await stored();assert.equal(saved.poses.B,undefined);assert.equal(saved.poses.B_renamed.thumbnail,image);
  await card('B_renamed').locator('[data-pose-action="delete"]').click();await page.locator('#confirm-dialog').click();await page.waitForFunction(()=>window.__piperQA.getPoseReference()===null);
  assert.equal((await stored()).poses.B_renamed,undefined);assert.equal(await preview('B_renamed').count(),0);
  return {renamed_thumbnail_preserved:true,deleted_reference_cleared:true};
 });
 report.script_assets=await page.evaluate(()=>[...document.querySelectorAll('script[src]')].map(x=>x.src));
 report.pass=report.checks.every(x=>x.ok)&&errors.length===0;
}catch(e){report.fatal=String(e);report.pass=false;console.error(e);}
finally{
 await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();
 // Only this isolated test's uniquely named server file is removed.
 await fs.rm(path.join(root,'projects',name+'.piper.json'),{force:true});
 if(!report.pass)process.exitCode=1;
}
