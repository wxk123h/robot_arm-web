import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8021';
const url=new URL(base);
if(!['localhost','127.0.0.1'].includes(url.hostname)||!['8021','8022'].includes(url.port))throw Error('Use isolated Mock');
const out=fileURLToPath(new URL('../../reports/zero-action/',import.meta.url));
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const result={cases:[],errors:[]};
try {
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const health=await(await page.request.get(base+'/api/health')).json();assert.equal(health.hardware_requested,false);
 await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
 page.on('pageerror',e=>result.errors.push(String(e)));
 await page.goto(base+'/?qa=1');
 const waitRun=status=>page.waitForFunction(s=>window.__piperQA.getState().run.status===s,status,{timeout:20000});
 for(const model of ['piper','nero','midi']){
  if(model!=='piper')await page.locator('#robot-select').selectOption(model);
  await page.waitForFunction(m=>window.__piperQA?.getState()?.robot_id===m,model);
  await page.locator('#model-loading').waitFor({state:'hidden'});
  const profile=await page.evaluate(()=>window.__piperQA.getRobot());
  const start=profile.home_q.slice();start[0]=9;
  const p={schema:1,robot_id:model,name:'零位动作验收',poses:{},program:[{op:'enable'},{op:'speed',value:100},{op:'movej',q:start},{op:'gripper',width:23,effort:.3}]};
  await page.locator('#import-file').setInputFiles({name:'zero-test.piper.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(p))});
  await page.locator('#run').click();await waitRun('running');await waitRun('completed');
  const initial=await page.evaluate(()=>window.__piperQA.getState().sim);
  assert.ok(initial.q[0]>8);
  await page.locator('#view-model-zero').click();await waitRun('running');
  await page.waitForFunction(()=>{const q=window.__piperQA.getState().sim.q;return q[0]>0.01&&q[0]<8;});
  await waitRun('completed');
  await page.waitForFunction(goal=>window.__piperQA.getState().sim.q.every((v,i)=>Math.abs(v-goal[i])<1e-8)&&window.__piperQA.getRenderedState().ghost.q.every((v,i)=>Math.abs(v-goal[i])<.02),profile.zero_q);
  const end=await page.evaluate(()=>window.__piperQA.getState().sim);
  if(model==='piper'){
   await page.waitForFunction(()=>document.querySelector('#ee-quat-1')?.textContent==='0.7071'
    &&document.querySelector('#ee-quat-3')?.textContent==='0.7071');
   assert.equal(await page.locator('#ee-4').textContent(),'90.0');
  }
  assert.equal(end.gripper,initial.gripper);
  assert.equal(await page.evaluate(()=>window.__piperQA.getPoseReference()),null);
  result.cases.push({model,start_deg:initial.q,end_deg:end.q,gripper_mm:end.gripper});
 }
 assert.deepEqual(result.errors,[]);result.pass=true;
}finally{await browser.close();await fs.writeFile(out+'report.json',JSON.stringify(result,null,2));}
console.log(JSON.stringify(result));
