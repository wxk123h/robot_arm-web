import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1280,height:810}});
page.on('pageerror',e=>console.error(String(e)));
page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,150));});
page.on('dialog',async d=>{console.error(d.message());await d.dismiss()});
page.setDefaultTimeout(75000);
await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
try{
 await page.goto(process.env.PARCEL_URL||'http://127.0.0.1:48317/');
 await page.locator('[data-tab=vision]').click();
 assert.equal(await page.locator('#browser-scene option[value=parcel]').count(),1);
 await page.screenshot({path:'/tmp/factory-selector.png'});
 const policy=page.waitForResponse(r=>r.url().includes('/assets/parcel.worker-'));
 if(process.env.NATIVE==='1'){
  await page.selectOption('#native-scene','parcel');
  await page.click('#vision-enable');
 }else {
  await page.selectOption('#browser-scene','parcel');
  await page.click('#open-browser-physics');
 }
 const headers=(await policy).headers();
 assert.match(headers['content-security-policy'],/'wasm-unsafe-eval'/);
 assert.equal(headers['cache-control'],'no-store');
 const action=key=>page.locator('#parcel-lab [data-act='+key+']').click();
 await page.waitForFunction(()=>document.querySelector('.parcel-readout')?.innerText.includes('已暂停'));
 if(process.env.NATIVE==='1')await page.screenshot({path:'/tmp/parcel-global-full.png'});
 const range=page.locator('[name=armRate]');
 assert.equal(await range.inputValue(),'5');
 await range.press('End');assert.equal(await range.inputValue(),'5.8');
 await range.press('ArrowLeft');assert.equal(await range.inputValue(),'5');
 await range.press('Home');
 await range.press('ArrowRight');assert.equal(await range.inputValue(),'5.8');
 await range.press('ArrowRight');assert.equal(await range.inputValue(),'5.8');
 if(process.env.NATIVE!=='1'){
  const bounds=await page.locator('.parcel-view').boundingBox();
  assert.ok(bounds.x>200&&bounds.width>300&&bounds.width<850);
 }
 await action('blocks');await action('advanced');await page.screenshot({path:'/tmp/factory-blocks.png'});await action('execute');
 await page.waitForFunction(()=>document.querySelector('.parcel-readout')?.innerText.includes('接触'));
 await page.screenshot({path:process.env.NATIVE==='1'?'/tmp/parcel-global.png':'/tmp/parcel-inline.png'});
 await page.waitForFunction(()=>document.querySelector('.parcel-stats')?.innerText.includes('白袋 1'));
 const stats=await page.locator('.parcel-stats').innerText();
 console.log(stats);
 assert.match(stats,/漏抓 0.*错分 0/);
 await action('pause');await action('reset');
 await page.waitForFunction(()=>document.querySelector('.parcel-stats')?.innerText.includes('上料 0'));
 await action('close');assert.equal(await page.locator('#parcel-lab').count(),0);
}catch(e){
 console.log(await page.locator('.parcel-readout').allTextContents());
 await page.screenshot({path:'/tmp/parcel-fail.png'});throw e;
}finally{await browser.close()}
