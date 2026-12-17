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
  for(const id of ['#show-frustum','#show-projection']){
   const aid=page.locator(id);
   assert(await aid.isChecked());
   await aid.uncheck();
   await aid.check();
  }
  if(process.env.SORT){
   await page.waitForFunction(()=>document.querySelector('#obb-count')?.textContent==='3');
   await page.screenshot({path:'/tmp/obb-ready.png'});
   await page.uncheck('#show-obb');
   await page.check('#show-obb');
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
  const stage=page.locator('#stage canvas').first();
  const pixels=async()=>{
   const png=await stage.screenshot();
   return page.evaluate(async encoded=>{
    const img=new Image();
    img.src='data:image/png;base64,'+encoded;await img.decode();
    const ctx=document.createElement('canvas').getContext('2d');
    ctx.drawImage(img,0,0,160,120);
    const data=ctx.getImageData(0,0,160,120).data;
    return new Set(new Uint32Array(data.buffer)).size;
   },png.toString('base64'));
  };
  assert(await pixels()>100);
  for(const theme of ['5','2','4']){
   await page.selectOption('#native-theme',theme);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   assert(await pixels()>100);
   await stage.screenshot({path:'/tmp/piper-theme-'+theme+'.png'});
  }
  await page.click('#gizmo-all');
  assert.equal(await page.locator('.gizmo-switch').getAttribute('data-active'),'gizmo-all');
  await page.click('#gizmo-all');
  assert.equal(await page.locator('.gizmo-switch').getAttribute('data-active'),'');
  await page.click('#web-sense');
  await page.waitForFunction(()=>document.querySelector('#detections')?.textContent.includes('蓝'));
  await page.locator('details').filter({hasText:'俯视相机'}).locator('summary').click();
  await page.locator('#camera-overhead').screenshot({path:'/tmp/piper-overhead.png'});
  assert.equal(await page.locator('#camera-overhead').evaluate(c=>c.width),640);
  await page.selectOption('#sensor-mode','depth');
  assert.equal(await page.locator('#camera-overhead').evaluate(c=>c.width),320);
  await page.selectOption('#sensor-mode','rgb');
  assert(await page.locator('#camera-overhead').evaluate(c=>new Set(c.getContext('2d').getImageData(0,0,256,192).data).size>7));
  await page.locator('#run').click();
  await page.waitForFunction(()=>parseFloat(document.querySelector('[data-axis="0"]+output').textContent)<-14);
  for(let i=0;i<Number(process.env.SWITCHES||2);i++){
   await page.selectOption('#web-scene',i%2?'desk':'park');
   await page.waitForFunction(()=>document.querySelector('#web-status')?.textContent.includes('接触'));
   if(i===0){
    await page.screenshot({path:'/tmp/web-park.png'});
    await stage.screenshot({path:'/tmp/piper-park.png'});
   }
   assert.equal(page.workers().length,1);
   console.log('switch',i+1,await page.evaluate(()=>performance.memory?.usedJSHeapSize));
  }
  const missing='**/web-assets/*.bin';
  await page.route(missing,route=>route.fulfill({status:404,body:''}));
  await page.click('#vision-enable');
  await page.waitForFunction(()=>document.querySelector('#web-status')?.textContent.includes('加载失败'));
  await page.unroute(missing);
  await page.click('#vision-enable');
  await page.waitForFunction(()=>document.querySelector('#web-status')?.textContent.includes('接触'));
  await page.setViewportSize({width:390,height:844});
  assert(await pixels()>100);
  await page.screenshot({path:'/tmp/web-mobile.png'});
  assert(await page.locator('#stage canvas').first().isVisible());
  }
  assert.deepEqual(errors,[]);
 }finally{
  await page.screenshot({path:'/tmp/web-desk.png'});
  console.log((await page.locator('body').innerText()).slice(-400));
 }
}finally{await browser.close();}
