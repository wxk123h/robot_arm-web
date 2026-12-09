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
   const m=JSON.parse(ev.payload);if(m.type!=='heartbeat')report.requests.push({type:m.type,mode:m.mode});
 });});
 await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));await page.goto(site+'/?qa=1');
 await page.locator('#model-loading').waitFor({state:'hidden'});await page.waitForFunction(()=>window.__piperQA.getState());
 report.asset=await page.locator('script[src]').first().getAttribute('src');
 const state=()=>page.evaluate(()=>window.__piperQA.getState());
 const original=await state();
 if(variant==='observe'){
   assert.equal(await page.locator('#takeover').isVisible(),false,'Use a dedicated receive-only fixture for this test.');
   await page.waitForFunction(()=>window.__piperQA.getState().real?.connected);
   await page.locator('button[data-mode="observe"]').click();
   await page.waitForFunction(()=>window.__piperQA.getState().mode==='observe'&&document.querySelector('[data-f="jaw-source"]')?.textContent==='真机反馈');
   assert.equal(await page.locator('#jaw-apply').isDisabled(),true);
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
   }
   const before=await state();
   await page.locator('#jaw-close').click();assert.equal(await page.locator('#jaw-width').inputValue(),'0');
   await page.locator('#jaw-open').click();assert.equal(Number(await page.locator('#jaw-width').inputValue()),cfg.settings.gripper_max);
   const goal=variant==='station'?29:52;
   await page.locator('#jaw-width').fill(String(goal));await page.locator('#jaw-effort').fill('0.2');
   assert.deepEqual(report.requests.filter(m=>m.type==='gripper_preview'||m.type==='gripper_execute'),[]);
   await page.locator('#jaw-apply').click();
   if(variant==='station'){
     await page.locator('#jaw-confirm').waitFor();
     assert.equal(await page.locator('#jaw-confirm').isDisabled(),true);
     const mid=(await state()).real;assert.deepEqual(mid.q,before.real.q);assert.equal(mid.gripper,before.real.gripper);
     const text=await fs.readFile(new URL('../../README.md',import.meta.url),'utf8');const pin=text.match(/真机固定解锁码为 `([^`]+)`/)?.[1];assert.ok(pin);
     await page.locator('#jaw-area').check();await page.locator('#motion-pin').fill(pin);
     await page.screenshot({path:new URL('fixture-confirm.png',out).pathname});
     await page.locator('#jaw-confirm').click();
   }
   await page.waitForFunction(goal=>{
      const s=window.__piperQA.getState();
      return s.run.operation==='gripper'&&s.run.status==='completed'&&Math.abs((s.mode==='real'?s.real:s.sim).gripper-goal)<=.5;
   },goal);
   const end=await state(),src=variant==='station'?'real':'sim';assert.deepEqual(end[src].q,before[src].q);
   assert.equal(end[src].enabled,before[src].enabled);assert.equal(end.motion_unlocked,false);
   const target=await page.evaluate(()=>window.__piperQA.getTarget());
   if(target&&target.source===src)assert.ok(Math.abs(target.gripper-goal)<=.5);
   assert.equal(report.requests.filter(m=>m.type==='gripper_execute').length,1);
   await page.screenshot({path:new URL(variant+'-reached.png',out).pathname});
   report.display={before_mm:before[src].gripper,end_mm:end[src].gripper,target_mm:goal,joints_unchanged:true};
   report.checks.push('preset editing sends nothing, verified target, one jaw-only operation and measured arrival');
 }
 assert.deepEqual(report.errors,[]);report.pass=true;
}catch(error){report.failure=String(error);report.stack=error.stack;process.exitCode=1;console.error(error);}
finally{await browser.close();
 if(variant==='observe'){report.physical_tx_after=await counters();if(report.physical_tx_after!==report.physical_tx_before){report.pass=false;process.exitCode=1;}}
 await fs.writeFile(new URL(variant+'.json',out),JSON.stringify(report,null,2));console.log(variant,report.pass,report.checks);}
