import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// Run an isolated backend.tests.classroom_station:app on localhost:8057 first.
const base='http://127.0.0.1:8057';
const root=fileURLToPath(new URL('../../',import.meta.url));
const settings=await fetch(base+'/api/config').then(r=>r.json());
assert.equal(settings.connection.runtime.interface,'mock-classroom','Requires the isolated in-memory classroom fixture');
const readme=await fs.readFile(root+'README.md','utf8');
const pin=readme.match(/真机固定解锁码为 `([^`]+)`/)?.[1];
assert.ok(pin,'README must provide the unlock code');
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const report={fixture:'in-memory arm',physical_can:false,checks:[],page_errors:[]};
const out=root+'reports/classroom-ui/';
await fs.mkdir(out,{recursive:true});
try {
 const page=await browser.newPage({viewport:{width:1500,height:950}});
 page.setDefaultTimeout(12000);page.on('pageerror',e=>report.page_errors.push(String(e)));
 await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
 await page.goto(base+'/?qa=1');
 await page.waitForFunction(()=>window.__piperQA?.getState()?.real?.connected);
 await page.locator('#model-loading').waitFor({state:'hidden'});
 const waitRun=status=>page.waitForFunction(s=>window.__piperQA.getState().run.status===s,status,{timeout:20000});
 const setMode=async mode=>{await page.locator('button[data-mode="'+mode+'"]').click();await page.waitForFunction(m=>window.__piperQA.getState().mode===m,mode);};
 const openConfirm=async()=>{await page.locator('#run').click();await page.locator('#clear-area').check();await page.locator('#physical-stop').check();};
 async function rehearse(angle){
  await setMode('sim');
  const project={schema:1,robot_id:'piper',name:'课堂网页验收',poses:{},program:[
   {op:'enable',id:'e'},{op:'speed',value:100,id:'s'},{op:'joint',joint:1,angle,id:'j'},{op:'wait',seconds:.3,id:'w'}]};
  await page.locator('#import-file').setInputFiles({name:'classroom.piper.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});
  await page.locator('#sync-real').click();
  await page.waitForFunction(()=>{const s=window.__piperQA.getState();return s.sim.q.every((q,i)=>Math.abs(q-s.real.q[i])<.05);});
  await page.locator('#run').click();await waitRun('running');await waitRun('completed');await setMode('real');
 }
 await rehearse(6);
 const measuredBefore=await page.evaluate(()=>window.__piperQA.getState().real.q);
 await page.locator('#motion-lock').click();await page.locator('#motion-pin').fill(pin.toLowerCase());
 await page.locator('#submit-unlock').click();
 await page.waitForFunction(()=>document.querySelector('#toast').textContent.includes('不正确'));
 assert.deepEqual(await page.evaluate(()=>window.__piperQA.getState().real.q),measuredBefore);
 assert.equal(await page.locator('#motion-lock').getAttribute('aria-pressed'),'false');
 report.checks.push('wrong_pin_no_motion');
 await page.locator('#motion-lock').click();await page.locator('#motion-pin').fill(pin);await page.locator('#submit-unlock').click();
 await page.waitForFunction(()=>document.querySelector('#motion-lock').getAttribute('aria-pressed')==='true');
 assert.deepEqual(await page.evaluate(()=>window.__piperQA.getState().real.q),measuredBefore);
 await page.screenshot({path:out+'unlocked.png'});
 await openConfirm();assert.equal(await page.locator('#motion-pin').count(),0);
 await page.locator('#real-start').click();await waitRun('running');await waitRun('completed');
 assert.equal(await page.locator('#motion-lock').getAttribute('aria-pressed'),'false');
 assert.ok(Math.abs(await page.evaluate(()=>window.__piperQA.getState().real.q[0])-6)<.5);
 report.checks.push('toolbar_unlock_one_execution_relocks');
 await rehearse(9);await openConfirm();
 assert.equal(await page.locator('#motion-pin').getAttribute('type'),'text');
 assert.notEqual(await page.locator('#motion-pin').getAttribute('inputmode'),'numeric');
 await page.screenshot({path:out+'confirm-before-code.png'});
 await page.locator('#motion-pin').fill(pin);await page.locator('#real-start').click();await waitRun('running');await waitRun('completed');
 assert.ok(Math.abs(await page.evaluate(()=>window.__piperQA.getState().real.q[0])-9)<.5);
 assert.equal(await page.locator('#motion-lock').getAttribute('aria-pressed'),'false');
 report.checks.push('inline_pin_one_execution_relocks');
 await page.locator('#settings').click();assert.equal(await page.locator('#setting-max_velocity').isDisabled(),true);
 await page.locator('#dialog-estop').click();await page.waitForFunction(()=>window.__piperQA.getState().estop);
 await page.locator('.dialog-head button').click();await page.locator('#estop').click();await page.locator('#confirm-dialog').click();
 await page.locator('#motion-pin').fill(pin);await page.locator('#submit-unlock').click();
 await page.waitForFunction(()=>!window.__piperQA.getState().estop && !window.__piperQA.getState().motion_unlocked);
 assert.ok(['stopped','idle'].includes(await page.evaluate(()=>window.__piperQA.getState().run.status)));
 report.checks.push('dialog_stop_needs_no_pin_clear_does_not_restart');
 const persisted=await page.evaluate(()=>JSON.stringify(localStorage)+JSON.stringify(sessionStorage)+JSON.stringify(window.__piperQA.getState()));
 assert.equal(persisted.includes(pin),false);assert.equal(JSON.stringify(settings).includes(pin),false);
 assert.deepEqual(report.page_errors,[]);
 report.checks.push('pin_absent_from_browser_storage_config_and_status');
 report.asset=await page.locator('script[src]').first().getAttribute('src');report.pass=true;
} finally {
 await fs.writeFile(out+'report.json',JSON.stringify(report,null,2));await browser.close();
}
console.log(report.checks);
