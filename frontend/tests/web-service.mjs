import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const origin=process.env.SERVICE_URL||'http://127.0.0.1:4193';
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1500,height:940}});
 const errors=[],sent=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
 page.on('websocket',ws=>ws.on('framesent',({payload})=>sent.push(JSON.parse(payload.toString()).type)));
 page.setDefaultTimeout(15000);
 await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
 const config=await (await page.request.get(origin+'/api/config')).json();
 assert.equal(config.hardware_requested,false);
 assert.equal(config.motion_allowed,false);
 await page.goto(origin);
 try{
  await page.locator('[data-tab=vision]').first().click();
  const workspace=await page.locator('.blocklyWorkspace').first().elementHandle();
  await page.click('#open-browser-physics');
  await page.waitForFunction(()=>document.querySelector('#web-status')?.textContent.includes('接触'));
  await page.waitForFunction(()=>document.querySelector('#obb-count')?.textContent==='3');
  await page.evaluate(()=>{
   window.pickerChanges=0;
   new MutationObserver(records=>window.pickerChanges+=records.length).observe(
    document.querySelector('#robot-select'),{attributes:true,attributeFilter:['disabled']});
  });
  await page.screenshot({path:'/tmp/web-obb.png'});
  await page.click('#python-tab');
  for(const view of ['teaching','sdk','full']){
   const button=page.locator('.python-views [data-view='+view+']');
   await button.click();
   await page.waitForFunction(()=>document.querySelector('#python-code')?.innerText.includes('import '));
   console.log(view,await page.locator('#python-code').evaluate(e=>e.innerText.length));
  }
  await page.locator('[data-tab=vision]').first().click();
  await page.locator('#camera-wrist').locator('..').locator('summary').click();
  await page.locator('#camera-overhead').locator('..').locator('summary').click();
  const wrist=page.locator('#camera-wrist');
  await page.waitForFunction(()=>!!document.querySelector('#camera-wrist')?.dataset.time);
  const first=await wrist.evaluate(c=>[Number(c.dataset.time),c.toDataURL()]);
  await page.locator('[data-axis="0"]').press('End');
  await page.waitForFunction(t=>Number(document.querySelector('#camera-wrist')?.dataset.time)>t+.25,first[0]);
  assert.notEqual(await wrist.evaluate(c=>c.toDataURL()),first[1]);
  await page.waitForFunction(t=>Number(document.querySelector('#camera-overhead')?.dataset.time)>t+.25,first[0]);
  await wrist.scrollIntoViewIfNeeded();
  await page.screenshot({path:'/tmp/live-piper.png'});
  await page.click('#vision-enable');
  await page.waitForFunction(()=>document.querySelector('#web-status')?.textContent.includes('接触'));
  sent.length=0;
  assert(await page.locator('[data-mode=real]').isDisabled());
  await page.selectOption('#web-scene','park');
  await page.click('#choose-goal');
  await page.locator('#ground-picker').click({button:'right'});
  assert.equal(await page.locator('#ground-picker').count(),0);
  await page.click('#choose-goal');
  const layer=page.locator('#ground-picker');
  const b=await layer.boundingBox();
  const x=b.x+b.width*.72,y=b.y+b.height*.58;
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x+52,y-20,{steps:6});
  const goal=JSON.parse(await layer.getAttribute('data-goal'));
  console.log('requested',goal);
  await page.screenshot({path:'/tmp/park-target.png'});
  await page.mouse.up();
  await page.waitForFunction(()=>document.querySelector('[data-axis]')?.disabled);
  await page.waitForFunction(()=>!document.querySelector('[data-axis]')?.disabled,null,{timeout:60000});
  const actual=(await page.locator('#web-status').innerText()).split(' · ').at(-1).split(' / ').map(Number);
  console.log('actual',actual);
  assert(Math.hypot(actual[0]-goal[0],actual[1]-goal[1])<.0031);
  assert(Math.abs(Math.atan2(Math.sin(actual[2]-goal[2]),Math.cos(actual[2]-goal[2])))<.0061);
  await page.click('[data-drive=dock]');
  await page.waitForFunction(()=>document.querySelector('[data-axis]')?.disabled);
  await page.click('#stop');
  await page.waitForFunction(()=>!document.querySelector('[data-axis]')?.disabled);
  await page.screenshot({path:'/tmp/arm-service.png'});
  assert(sent.length>0&&sent.every(t=>t==='heartbeat'),JSON.stringify([...new Set(sent)]));
  assert.equal(await page.evaluate(()=>window.pickerChanges),0);
  await page.click('#vision-disable');
  await page.waitForFunction(()=>!document.body.classList.contains('web-static'));
  assert(await workspace.evaluate(el=>el.isConnected));
  assert.equal(await page.locator('body').getAttribute('data-mode'),'sim');
  assert.deepEqual(errors,[]);
  console.log('same workspace, simulation only, service frames', [...new Set(sent)]);
 }finally{console.log((await page.locator('body').innerText({timeout:2000}).catch(()=>'' )).slice(-200));}
}finally{await browser.close();}
