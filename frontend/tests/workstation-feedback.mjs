import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium} from 'playwright';

const variant=process.argv[2]||'mock';
assert.ok(['mock','observe','station'].includes(variant));
const site=process.env.PIPER_TEST_URL||({mock:'http://127.0.0.1:8185',observe:'http://127.0.0.1:8184',station:'http://127.0.0.1:8186'}[variant]);
const addr=new URL(site);assert.ok(['localhost','127.0.0.1'].includes(addr.hostname)&&addr.port!=='8000');
const cfg=await (await fetch(site+'/api/config')).json();
if(variant==='mock')assert.equal(cfg.hardware_requested,false);
if(variant==='observe'){assert.equal(cfg.robot.id,'piper_x');assert.equal(cfg.hardware_requested,true);assert.equal(cfg.motion_allowed,false);}
if(variant==='station'){assert.equal(cfg.connection.runtime.interface,'mock-classroom');assert.equal(cfg.motion_allowed,true);}
const out=new URL('../../reports/feedback-ui/',import.meta.url);await fs.mkdir(out,{recursive:true});
const counters=()=>fs.readFile('/sys/class/net/can_piper/statistics/tx_packets','utf8').then(v=>Number(v));
const report={variant,errors:[],checks:[],requests:[],asset:'',physical:variant==='observe'};
if(variant==='observe')report.physical_tx_before=await counters();
const browser=await chromium.launch({executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1530,height:990}});page.setDefaultTimeout(18000);
 page.on('pageerror',e=>report.errors.push(String(e)));
 page.on('websocket',socket=>{socket.on('framereceived',ev=>{
   const m=JSON.parse(ev.payload);if(m.type==='error'||m.type==='run') (report.events??=[]).push({type:m.type,status:m.status,msg:m.msg});
 });socket.on('framesent',ev=>{
   const m=JSON.parse(ev.payload);if(m.type!=='heartbeat')report.requests.push({type:m.type,mode:m.mode,width:m.width,effort:m.effort});
 });});
 await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));await page.goto(site+'/?qa=1');
 await page.locator('#model-loading').waitFor({state:'hidden'});await page.waitForFunction(()=>window.__piperQA.getState());
 report.asset=await page.locator('script[src]').first().getAttribute('src');
 assert.equal(await page.locator('.axis-legend').innerText().then(s=>s.replace(/\s+/g,' ')),'坐标轴 X 红 Y 绿 Z 蓝');
 const state=()=>page.evaluate(()=>window.__piperQA.getState());
 if(variant==='mock'){
   const basic=page.locator('.blocklyToolboxCategory').filter({has:page.getByText('基础',{exact:true})});
   await basic.click();
   const flyout=page.locator('.blocklyFlyout');
   await flyout.getByText('回到起始位',{exact:true}).waitFor({state:'visible'});
   assert.equal(await flyout.getByText('回到参考休息位',{exact:true}).count(),0);
   await basic.click();
   assert.deepEqual(cfg.settings.workspace_max,[800,800,920]);
 }
 if(variant==='observe'){
   assert.equal(await page.locator('#takeover').isVisible(),false,'Use a dedicated receive-only fixture for this test.');
   await page.waitForFunction(()=>window.__piperQA.getState().real?.connected);
   await page.locator('button[data-mode="observe"]').click();
   await page.waitForFunction(()=>window.__piperQA.getState().mode==='observe'&&document.querySelector('[data-f="jaw-source"]')?.textContent==='真机反馈');
   assert.equal(await page.locator('#jaw-slider').isDisabled(),true);
   assert.equal(await page.locator('button[data-mode="real"]').isDisabled(),true);
   await page.waitForFunction(()=>document.querySelector('[data-f="health"]').textContent.includes('0x')&&document.querySelector('[data-f="flange"]').textContent.includes('法兰'));
   const real=(await state()).real, shown=Number(await page.locator('#gripper-value').innerText());
   assert.ok(Math.abs(shown-real.gripper)<.2);
   assert.match(await page.locator('[data-f="compare-source"]').innerText(),/真机实测/);
   await page.waitForFunction(()=>document.querySelector('.view-legend').textContent.includes('真机反馈'));
   report.display={width_mm:shown,unit:real.gripper_effort_unit,measured_effort:real.gripper_effort,age_ms:real.feedback_age_ms,joints_deg:real.q,comparison:(await state()).comparison};
   await page.screenshot({path:new URL('actual-readonly.png',out).pathname});
   const geom=await page.evaluate(()=>window.__piperQA.getRenderedState());
   assert.ok(geom.real?.visible&&geom.real.alpha>=.98);
   if(geom.ghost?.visible)assert.ok(geom.ghost.alpha<=.4);
   report.checks.push('measured joint, CAN flange, gripper width, force and status; solid measured arm; action unavailable');
   const harmless=new Set(['target_begin','set_mode','target_clear']);assert.ok(report.requests.every(m=>harmless.has(m.type)));
 }else{
   if(variant==='station'){
      await page.locator('button[data-mode="real"]').click();await page.waitForFunction(()=>window.__piperQA.getState().mode==='real');
   }else{
     await page.waitForFunction(()=>window.__piperQA.getTarget()?.status==='valid');
     await page.locator('#target-joint-index').selectOption('1');
     await page.locator('#target-joint-slider').evaluate(slider=>{
       slider.value='15';
       slider.dispatchEvent(new Event('input',{bubbles:true}));
     });
     await page.waitForFunction(()=>{
       const qa=window.__piperQA,arm=qa.getRenderedState()?.ghost;
       return Math.abs(qa.getTarget()?.q[0]-15)<.01&&Math.abs(arm?.q[0]-15)<.01&&Math.abs(qa.getState().sim.q[0]-15)>1;
     });
   }
   const power=page.locator('#jaw-effort');
   const slider=page.locator('#jaw-slider'),input=page.locator('#jaw-width');
   for(const field of [slider,input]){
     assert.equal(await field.getAttribute('min'),'3');
     assert.equal(await field.getAttribute('max'),'65');
   }
   if(variant==='station'){
     await page.waitForFunction(()=>document.querySelector('#jaw-effort')?.max==='3');
     assert.equal(await power.inputValue(),'1');
     await power.fill('3.01');
     assert.equal(await power.evaluate(input=>input.validity.rangeOverflow),true);
   }
   const before=await state();
   const goal=variant==='station'?29:52;
   const effort=variant==='station'?3:.2;
   await power.fill(String(effort));
   await page.locator('#jaw-slider').fill('6');
   await page.waitForFunction(()=>window.__piperQA.getState().gripper_setpoint===6);
   await page.locator('#jaw-slider').fill(String(goal));
   await page.waitForFunction(goal=>{
      const s=window.__piperQA.getState();
      return s.run.operation==='gripper'&&s.run.status==='completed'&&Math.abs((s.mode==='real'?s.real:s.sim).gripper-goal)<=.5;
   },goal);
   const end=await state(),src=variant==='station'?'real':'sim';assert.deepEqual(end[src].q,before[src].q);
   assert.equal(end[src].enabled,before[src].enabled);
   const target=await page.evaluate(()=>window.__piperQA.getTarget());
   if(target&&target.source===src)assert.ok(Math.abs(target.gripper-goal)<=.5);
   assert.deepEqual(report.requests.filter(m=>m.type==='gripper_move').map(m=>[m.width,m.effort]),[[6,effort],[goal,effort]]);
   assert.equal(report.requests.some(m=>m.type==='gripper_preview'||m.type==='gripper_execute'),false);
   const box=await slider.boundingBox();
   assert.ok(box);
   const y=box.y+box.height/2;
   const model=variant==='station'?'real':'ghost';
   const rendered=await page.evaluate(()=>window.__piperQA.getRenderedState());
   await page.evaluate(()=>window.__piperQA.startRenderCapture());
   await page.mouse.move(box.x+box.width*.3,y);
   await page.mouse.down();
   await page.waitForFunction(goal=>window.__piperQA.getState().gripper_setpoint!==goal,goal);
   const first=await slider.inputValue().then(Number);
   await page.mouse.move(box.x+box.width*.7,y,{steps:4});
   const last=await slider.inputValue().then(Number);
   assert.ok(last>first);
   await page.waitForFunction(last=>window.__piperQA.getState().gripper_setpoint===last,last);
   await page.mouse.up();
   await page.waitForFunction(last=>{
     const s=window.__piperQA.getState();
     return s.run.status==='completed'&&Math.abs((s.mode==='real'?s.real:s.sim).gripper-last)<=.5;
   },last);
   assert.ok(report.requests.filter(m=>m.type==='gripper_move').every(m=>m.effort===effort));
   assert.deepEqual((await state())[src].q,before[src].q);
   const frames=await page.evaluate(()=>window.__piperQA.stopRenderCapture());
   assert.ok(frames.some(f=>Math.abs(f[model].gripper-goal)>2));
   for(const frame of frames){
     const arm=frame[model];
     assert.ok(arm.visible&&arm.alpha>=.98&&arm.role==='primary','夹爪拖动期间机械臂应保持实心');
     assert.ok(arm.q.every((q,i)=>Math.abs(q-rendered[model].q[i])<.01),'夹爪拖动期间显示的关节角不应跳变');
     assert.ok(frame.tcpAxes.xyz.every((v,i)=>Math.abs(v-rendered.tcpAxes.xyz[i])<.1),'夹爪拖动期间 TCP 不应跳变');
   }
   for(const [button,width] of [['#jaw-close',3],['#jaw-open',65]]){
     await page.locator(button).click();
     await page.waitForFunction(width=>{
       const s=window.__piperQA.getState();
       return s.gripper_setpoint===width&&s.run.status==='completed';
     },width);
   }
   assert.deepEqual(report.requests.filter(m=>m.type==='gripper_move').slice(-2).map(m=>m.width),[3,65]);
   await page.screenshot({path:new URL(variant+'-reached.png',out).pathname});
   report.display={before_mm:before[src].gripper,end_mm:(await state())[src].gripper,target_mm:65,joints_unchanged:true};
   report.checks.push('mouse drag updates the jaw before release, preserves effort and reports the latest measured width');
   report.checks.push('the arm stays opaque at its current pose and TCP throughout the jaw drag');
   if(variant==='mock'){
     await page.locator('#level').selectOption('standard');
     const jaw=page.locator('.blocklyToolboxCategory').filter({has:page.getByText('夹爪',{exact:true})});
     await jaw.click();
     const flyout=page.locator('.blocklyFlyout');
     await flyout.getByText('夹爪张开',{exact:true}).waitFor({state:'visible'});
     assert.equal(await flyout.getByText('1',{exact:true}).count(),3);
     await jaw.click();

     const custom={type:'p_gripper',inputs:{WIDTH:{shadow:{type:'math_number',fields:{NUM:70}}},
       EFFORT:{shadow:{type:'math_number',fields:{NUM:1.25}}}}};
     const close={type:'p_close',fields:{FORCE:'0.2'},next:{block:custom}};
     const open={type:'p_open',fields:{FORCE:3},next:{block:close}};
     const legacyOpen={type:'p_open',next:{block:open}};
     const start={type:'p_start',x:30,y:30,next:{block:legacyOpen}};
     const project={schema:1,robot_id:'piper',name:'夹爪边界回归',poses:{},program:[],
       workspace:{blocks:{languageVersion:0,blocks:[start]}}};
     await page.locator('#import-file').setInputFiles({
       name:'jaw-limit.piper.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project)),
     });
     await page.locator('.piper-invalid').waitFor({state:'visible'});
     await page.locator('#json-editor').click();
     const compiled=JSON.parse(await page.locator('#json-content').inputValue());
     assert.deepEqual(compiled.program.filter(node=>node.op==='gripper').map(node=>[node.width,node.effort]),[[65,.3],[65,3],[3,.2],[70,1.25]]);
     report.checks.push('Blockly opens to 65 mm, closes to 3 mm and flags an out-of-range literal');
     report.checks.push('all three gripper blocks default to 1 and keep existing project efforts');
   }
 }
 assert.deepEqual(report.errors,[]);report.pass=true;
}catch(error){report.failure=String(error);report.stack=error.stack;process.exitCode=1;console.error(error);}
finally{await browser.close();
 if(variant==='observe'){report.physical_tx_after=await counters();if(report.physical_tx_after!==report.physical_tx_before){report.pass=false;process.exitCode=1;}}
 await fs.writeFile(new URL(variant+'.json',out),JSON.stringify(report,null,2));console.log(variant,report.pass,report.checks);}
