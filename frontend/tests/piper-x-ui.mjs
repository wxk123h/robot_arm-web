import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium} from 'playwright';

const site = process.env.PIPER_TEST_URL || 'http://127.0.0.1:8183';
const address = new URL(site);
assert.ok(['localhost','127.0.0.1'].includes(address.hostname) && address.port !== '8000');
const health = await (await fetch(site+'/api/health')).json();
assert.equal(health.hardware_requested,false);
const output = new URL('../../reports/x-browser/',import.meta.url);
await fs.mkdir(output,{recursive:true});
const browser = await chromium.launch({
  executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader'],
});
const report = {hardware:false,checks:[],errors:[],sim_resume_count:0};
const page = await browser.newPage({viewport:{width:1470,height:930}});
page.setDefaultTimeout(14000);
page.on('pageerror',e=>report.errors.push(String(e)));
const received=new Set();
page.on('response',res=>{
  const path=new URL(res.url()).pathname;
  if(path.startsWith('/urdf/piper_x/') && path.endsWith('.visual.glb') && res.ok())received.add(path);
});
await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
try{
  await page.goto(site+'/?qa=1');
  const qa=key=>page.evaluate(k=>window.__piperQA[k](),key);
  const select=async id=>{
    await page.waitForFunction(()=>window.__piperQA?.getState());
    if((await qa('getRobot')).id!==id)await page.locator('#robot-select').selectOption(id);
    await page.waitForFunction(id=>window.__piperQA?.getRobot().id===id && window.__piperQA.getState()?.robot_id===id,id);
    await page.locator('#model-loading').waitFor({state:'hidden'});
    await page.waitForFunction(()=>window.__piperQA.getTarget()?.status==='valid');
  };
  await select('piper_x');
  report.asset=await page.locator('script[src]').first().getAttribute('src');
  assert.deepEqual(await page.locator('#robot-select option').evaluateAll(opts=>opts.map(o=>o.value)),['piper','piper_x','nero','midi']);
  const robot=await qa('getRobot'), zero=await qa('getRenderedState'),target=await qa('getTarget');
  assert.equal(robot.urdf,'/urdf/piper_x/piper_x.urdf');
  assert.ok(zero.ghost.q.every(a=>Math.abs(a)<.0001));assert.equal(zero.ghost.q.length,6);
  assert.ok(Math.hypot(...zero.ghost.xyz.map((x,i)=>x-target.xyz[i]))<.001);
  assert.equal(received.size,11);
  const config=await(await page.request.get(site+'/api/config')).json();
  assert.ok(Math.abs(config.limits[3][1]-87)<.001&&Math.abs(config.limits[4][1]-87)<.001);
  assert.equal(config.robot.gripper_max,100);
  report.zero_tcp_mm=zero.ghost.xyz;report.loaded_visuals=Array.from(received).sort();
  report.checks.push('model chooser, distinct X URDF, zero-angle render matches backend FK and X-specific limits');
  await page.screenshot({path:new URL('zero.png',output).pathname});
  async function finishMockRun(){
    await page.waitForFunction(()=>['running','paused'].includes(window.__piperQA.getState().run.status));
    for(let attempts=0;;attempts++){
      await page.waitForFunction(()=>['completed','error','stopped','paused'].includes(window.__piperQA.getState().run.status),null,{timeout:40000});
      const state=await qa('getState');
      if(state.run.status==='completed')return;
      assert.ok(attempts<4 && state.mode==='sim' && !state.real?.connected && !state.estop && state.run.status==='paused',JSON.stringify(state.run));
      // The real heartbeat guard can pause a busy software-rendered Mock test.
      await page.locator('#pause').click();report.sim_resume_count++;
      await page.waitForFunction(()=>window.__piperQA.getState().run.status!=='paused');
    }
  }
  const run=async steps=>{
    const project={schema:1,robot_id:'piper_x',name:'PiPER X 夹爪与姿态检验',poses:{},program:[{op:'enable'},{op:'speed',value:100},...steps]};
    await page.locator('#import-file').setInputFiles({name:'x-case.piper.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});
    await page.locator('#run').click();
    await finishMockRun();
  };
  const q=[5,25,-45,10,25,-10];
  await run([{op:'movej',q},{op:'gripper',width:15,effort:.4}]);
  await page.waitForFunction(()=>Math.abs(window.__piperQA.getRenderedState().ghost.gripper-15)<.5);
  const narrow=await qa('getRenderedState'), beforeGripperOnly=(await qa('getState')).sim.q;
  assert.ok(narrow.ghost.q.every((v,i)=>Math.abs(v-q[i])<.5));
  await run([{op:'gripper',width:75,effort:.4}]);
  await page.waitForFunction(()=>Math.abs(window.__piperQA.getRenderedState().ghost.gripper-75)<.5);
  const wide=await qa('getRenderedState'), feedback=(await qa('getState')).sim;
  assert.ok(wide.ghost.q.every((v,i)=>Math.abs(v-beforeGripperOnly[i])<.03));
  assert.ok(Math.abs(feedback.gripper-wide.ghost.gripper)<.3);
  report.observed_width_mm=[narrow.ghost.gripper,wide.ghost.gripper];report.bent_q_deg=wide.ghost.q;
  report.checks.push('Blockly simulation moves the X model, then changes gripper width with fixed six-joint feedback');
  await page.screenshot({path:new URL('open-gripper.png',output).pathname});
  await page.locator('#view-model-zero').click();
  await finishMockRun();
  assert.ok((await qa('getState')).sim.q.every(v=>v===0));
  assert.ok(Math.abs((await qa('getState')).sim.gripper-75)<.5);
  await select('piper');assert.ok(Math.abs((await qa('getState')).sim.gripper-35)<.05);
  await select('piper_x');assert.ok(Math.abs((await qa('getState')).sim.gripper-75)<.5);
  report.checks.push('X zero action, retained gripper width and model-isolated simulation state');
  assert.deepEqual(report.errors,[]);report.pass=true;
} catch(e){report.failure=String(e);report.stack=e.stack;process.exitCode=1;}
finally{await fs.writeFile(new URL('report.json',output),JSON.stringify(report,null,2));await browser.close();}
console.log(JSON.stringify(report));
