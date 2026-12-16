import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1500,height:940}});
 page.setDefaultTimeout(12000);
 const errors=[];
 page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message);});
 page.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url());});
 page.on('websocket',s=>errors.push(s.url()));
 page.on('request',r=>{if(r.url().includes('/api/'))errors.push(r.url());});
 await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
 if(!process.env.SORT)await page.addInitScript(()=>localStorage.setItem('piper-blocks-project-v1',JSON.stringify({
  schema:1,name:'Web Test',robot_id:'piper',poses:{},program:[{op:'enable'},{op:'call',name:'测试'}],
  functions:{测试:{args:[],body:[{op:'if',condition:true,then:[{op:'wait',seconds:.1},{op:'joint',joint:1,angle:-15}],else:[]}]}}
 })));
 await page.goto('http://127.0.0.1:4187/');
 try{
  await page.locator('[data-tab=vision]').first().click();
  await page.waitForFunction(()=>document.querySelector('#web-status')?.textContent.includes('接触'));
  if(process.env.SORT){
   await page.click('#run');
   await page.waitForFunction(()=>document.querySelector('[data-axis]')?.disabled);
   await page.waitForFunction(()=>document.body.innerText.includes('积木执行完成'),null,{timeout:125000});
   assert.deepEqual(errors,[]);
   console.log('default program completed',await page.locator('#web-status').innerText());
   await page.screenshot({path:'/tmp/web-sorted.png'});
  }else{
  const axis=page.locator('[data-axis="0"]');
  const b=await axis.boundingBox();
  await page.mouse.move(b.x+b.width*.5,b.y+b.height/2);
  await page.mouse.down();
  await page.mouse.move(b.x+b.width*.56,b.y+b.height/2,{steps:5});
  await page.mouse.up();
  await page.waitForFunction(()=>parseFloat(document.querySelector('[data-axis="0"]+output').textContent)>10);
  console.log(await page.locator('#web-status').innerText(),await page.locator('[data-axis]+output').allTextContents());
  assert(await page.locator('.blocklyWorkspace').first().isVisible());
  await page.screenshot({path:'/tmp/web-desktop.png'});
  await page.click('#web-sense');
  await page.waitForFunction(()=>document.querySelector('#detections')?.textContent.includes('蓝'));
  assert(await page.locator('#camera-overhead').evaluate(c=>new Set(c.getContext('2d').getImageData(0,0,256,192).data).size>7));
  await page.locator('#run').click();
  await page.waitForFunction(()=>parseFloat(document.querySelector('[data-axis="0"]+output').textContent)<-14);
  for(let i=0;i<Number(process.env.SWITCHES||2);i++){
   await page.selectOption('#web-scene',i%2?'desk':'park');
   await page.waitForFunction(()=>document.querySelector('#web-status')?.textContent.includes('接触'));
   if(i===0)await page.screenshot({path:'/tmp/web-park.png'});
   assert.equal(page.workers().length,1);
   console.log('switch',i+1,await page.evaluate(()=>performance.memory?.usedJSHeapSize));
  }
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'/tmp/web-mobile.png'});
  assert(await page.locator('#stage canvas').first().isVisible());
  }
  assert.deepEqual(errors,[]);
 }finally{
  await page.screenshot({path:'/tmp/web-desk.png'});
  console.log((await page.locator('body').innerText()).slice(-400));
 }
}finally{await browser.close();}
