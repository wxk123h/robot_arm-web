import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {chromium} from 'playwright';

const base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8177';
const u=new URL(base);assert.ok(['localhost','127.0.0.1'].includes(u.hostname)&&u.port!=='8000');
const h=await(await fetch(base+'/api/health')).json();assert.ok(h.hardware_requested===false&&h.mode==='sim');
const out=new URL('../../reports/grasp-class/',import.meta.url);await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1550,height:950}}),report={hardware:false,errors:[],cases:[],motion_messages:[]};
page.setDefaultTimeout(16000);page.on('pageerror',e=>report.errors.push(String(e)));
page.on('websocket',ws=>ws.on('framesent',event=>{const m=JSON.parse(event.payload);if(['run','plan_execute','motion_unlock','gripper'].includes(m.type))report.motion_messages.push(m.type);}));
await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
const wait=async robot=>{
 await page.waitForFunction(r=>window.__piperQA?.getState()?.robot_id===r,robot);await page.locator('#model-loading').waitFor({state:'hidden'});
 if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
};
async function switchRobot(id){
 if(await page.locator('#robot-select').inputValue()!==id)await page.locator('#robot-select').selectOption(id);
 await wait(id);
}
async function verify(robot,variation,engine){
 let req;
 const event=page.waitForRequest(r=>r.url().endsWith(engine==='mujoco'?'/api/classroom/grasp/mujoco':'/api/classroom/grasp/trajectory'));
 if(variation==='normal'){
  await page.locator('#run').click(); // normal classroom F5/run entry point.
 }else await page.locator('#grasp-verify').click();
 const request=await event;req=request.postDataJSON();
 const payload=await (await request.response()).json();
 if(engine==='mujoco'){assert.equal(payload.result.engine,'mujoco');assert.equal(payload.result.engine_version,'3.10.0');assert.equal(payload.result.solver_hz,480);assert.ok(payload.result.native_steps>100);}
 assert.ok(req.project.program.some(a=>a.op==='grasp_check'));
 await page.waitForFunction(()=>document.querySelector('#grasp-status')?.textContent.includes('验证通过')||document.querySelector('#grasp-status')?.textContent.includes('验证未通过')||(!document.querySelector('#grasp-verify')?.disabled&&document.querySelector('#grasp-status')?.textContent.includes('Error')),null,{timeout:32000});
 const label=await page.locator('#grasp-status').innerText();assert.ok(!label.includes('Error'),label);
 const checks=await page.locator('#grasp-output .grasp-checks li').evaluateAll(items=>items.map(li=>({title:li.textContent,pass:li.dataset.passed==='true'})));
 const pass=variation==='normal';
 assert.equal(label.startsWith('验证通过'),pass,robot+variation+label);assert.ok(checks.length>=2);
 if(pass)assert.ok(checks.every(x=>x.pass));else assert.ok(checks.some(x=>!x.pass));
 if(variation==='miss')assert.ok(label.includes('双指接触'));
 if(variation==='did_not_lift')assert.ok(label.includes('未在夹持下离桌'));
 const slider=page.locator('#grasp-scrub');
 const time=pass?Number(checks[1].title.split(' s')[0]):Number(await slider.getAttribute('max'));
 if(pass)await slider.fill(String(Number(time.toFixed(2))));else await slider.press('End');
 await page.waitForTimeout(140);
 const width=await page.locator('#grasp-width').innerText(),clearance=await page.locator('#grasp-height').innerText();
 if(pass){assert.ok(parseFloat(width)>29&&parseFloat(width)<35,width);assert.ok(parseFloat(clearance)>24.5,clearance);}
 assert.ok((await page.locator('.grasp-interactive span').innerText()).includes(engine==='mujoco'?'MuJoCo 3.10.0':'Bullet'));
 if(robot==='piper_x')await page.screenshot({path:new URL((engine==='mujoco'?'':'bullet-')+variation+'.png',out).pathname});
 report.cases.push({robot,engine,variation,label,checks,width,clearance,...(engine==='mujoco'?{version:payload.result.engine_version,native_steps:payload.result.native_steps,solver_hz:payload.result.solver_hz}:{})});
}
try{
 await page.goto(base+'/?qa=1');await page.waitForFunction(()=>window.__piperQA?.getState()?.mode==='sim');
 report.asset=await page.locator('script[src]').first().getAttribute('src');
 for(const robot of ['piper_x','piper','nero']){
  await switchRobot(robot);await page.locator('[data-tab="grasp"]').click();
  assert.equal(await page.locator('#grasp-engine').inputValue(),'mujoco');
  const q=await page.evaluate(()=>window.__piperQA.getState().sim.q);
  for(const engine of ['mujoco','bullet']){
   await page.locator('#grasp-engine').selectOption(engine);
   await page.locator('#grasp-example').click();await page.locator('#confirm-dialog').click();
   await page.waitForFunction(()=>document.querySelector('#grasp-status')?.textContent.includes('示例已载入'));
   await verify(robot,'normal',engine);
   await page.locator('#grasp-offset').selectOption('80');await verify(robot,'miss',engine);
   const program=await(await fetch(base+'/api/classroom/grasp/example')).json();
   program.program=program.program.slice(0,7);
   program.program.push({op:'wait',seconds:.3,id:'short-wait'},{op:'grasp_check',kind:'lifted',id:'short-lift'});
   await page.locator('#import-file').setInputFiles({name:'no-lift.piper.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(program))});
   await page.locator('#grasp-offset').selectOption('0');await verify(robot,'did_not_lift',engine);
   assert.deepEqual(q,await page.evaluate(()=>window.__piperQA.getState().sim.q));
  }
  await page.locator('[data-tab="state"]').click();assert.equal(await page.locator('.grasp-interactive').count(),0);
 }
 await switchRobot('midi');assert.equal(await page.locator('[data-tab="grasp"]').count(),0);
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.motion_messages,[]);report.pass=true;
}catch(e){report.error=String(e);report.stack=e.stack;report.status=await page.locator('#grasp-status').textContent().catch(()=>null);console.error(e);await page.screenshot({path:new URL('debug.png',out).pathname}).catch(()=>{});process.exitCode=1;}
finally{await fs.writeFile(new URL('ui.json',out),JSON.stringify(report,null,2));await browser.close();}
console.log(JSON.stringify({pass:report.pass,checks:report.cases.length,status:report.status,error:report.error}));
