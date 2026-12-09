import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8042';
const url=new URL(base);
assert.ok(['localhost','127.0.0.1'].includes(url.hostname)&&url.port!=='8000','Use an isolated local Mock');
const output=path.resolve('../reports/drag-resolution');
await fs.mkdir(output,{recursive:true});
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const maxDifference=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const report={url:base,hardware_tested:false,method:'Trusted CDP joint-ring drags for 2 seconds, per-RAF actual canvas backing dimensions and post-render QA pixel ratio at deviceScaleFactor 1 and 2',cases:[],errors:[]};
try{
 const health=await(await (await browser.newContext()).request.get(base+'/api/health')).json();
 assert.equal(health.hardware_requested,false);
 for(const dpr of [1,2]){
  const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:dpr});
  const page=await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror',error=>report.errors.push(String(error)));
  await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
  const cdp=await context.newCDPSession(page);
  const dispatch=(type,x,y,buttons,button='none')=>cdp.send('Input.dispatchMouseEvent',{type,x,y,buttons,button,pointerType:'mouse',...(type==='mousePressed'||type==='mouseReleased'?{clickCount:1}:{})});
  await page.goto(base+'/?qa=1');
  await page.waitForFunction(()=>window.__piperQA?.getState());
  if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
  for(const robotId of ['piper','nero','midi']){
   const active=await page.evaluate(()=>window.__piperQA.getRobot().id);
   if(active!==robotId)await page.locator('#robot-select').selectOption(robotId);
   await page.waitForFunction(id=>window.__piperQA?.getRobot().id===id&&window.__piperQA.getState()?.robot_id===id,robotId);
   await page.locator('#model-loading').waitFor({state:'hidden'});
   await page.waitForFunction(()=>window.__piperQA.getTarget()?.status==='valid');
   const dof=await page.evaluate(()=>window.__piperQA.getRobot().dof);
   await page.locator('#target-joint-index').selectOption(String(dof));
   await page.waitForFunction(()=>window.__piperQA.getHandleScreenPositions()?.joint?.hit===true);
   const handle=await page.evaluate(()=>window.__piperQA.getHandleScreenPositions().joint);
   await page.evaluate(()=>{
    const canvas=document.querySelector('#stage canvas');
    const samples=[],events=[];
    const record=()=>{
     const state=window.__piperQA.getRenderedState(),rect=canvas.getBoundingClientRect();
     const row={at:performance.now(),width:canvas.width,height:canvas.height,css_width:rect.width,css_height:rect.height,pixel_ratio:state.render_pixel_ratio,dragging:state.dragging,input_kind:state.input_kind,q:state.ghost.q,camera:state.camera.position};
     samples.push(row);return row;
    };
    const event=event=>{if(event.target===canvas)events.push({type:event.type,trusted:event.isTrusted,at:performance.now(),buttons:event.buttons});};
    for(const type of ['pointerdown','pointermove','pointerup'])window.addEventListener(type,event,true);
    const frame=()=>{record();window.__resolutionCapture.raf=requestAnimationFrame(frame);};
    window.__resolutionCapture={samples,events,record,raf:requestAnimationFrame(frame),stop:()=>{cancelAnimationFrame(window.__resolutionCapture.raf);for(const type of ['pointerdown','pointermove','pointerup'])window.removeEventListener(type,event,true);return {samples,events};}};
   });
   await sleep(150);
   const before=await page.evaluate(()=>window.__resolutionCapture.record());
   await dispatch('mouseMoved',handle.x,handle.y,0);
   await dispatch('mousePressed',handle.x,handle.y,1,'left');
   const start=performance.now(),pending=[],count=100,duration=2000;
   const vector={x:handle.dragTo.x-handle.x,y:handle.dragTo.y-handle.y};
   for(let index=1;index<=count;index++){
    await sleep(Math.max(0,start+index*duration/count-performance.now()));
    const fraction=index/count,amount=.7*Math.sin(4*Math.PI*fraction)+.6*fraction;
    pending.push(dispatch('mouseMoved',handle.x+vector.x*amount,handle.y+vector.y*amount,1,'left'));
   }
   await Promise.all(pending);
   await dispatch('mouseReleased',handle.x+vector.x*.6,handle.y+vector.y*.6,0,'left');
   await page.waitForFunction(()=>{const target=window.__piperQA.getTarget();return target?.status==='valid'&&!target.stream_pending&&target.solved_seq===target.seq;});
   await sleep(200);
   const after=await page.evaluate(()=>window.__resolutionCapture.record());
   const capture=await page.evaluate(()=>window.__resolutionCapture.stop());
   const held=capture.samples.filter(sample=>sample.dragging);
   assert.ok(held.length>=3,`${robotId}/${dpr}: missing held rendered frames`);
   assert.ok(held.some(sample=>sample.input_kind==='joint'),`${robotId}/${dpr}: joint gesture was not active`);
   assert.ok(capture.events.some(event=>event.type==='pointerdown'&&event.trusted));
   assert.ok(capture.events.filter(event=>event.type==='pointermove'&&event.buttons===1).length>5);
   assert.ok(capture.events.every(event=>event.trusted));
   for(const sample of [before,...capture.samples,after]){
    assert.equal(sample.pixel_ratio,dpr,`${robotId}/${dpr}: render pixel ratio changed`);
    assert.ok(Math.abs(sample.width-sample.css_width*dpr)<=1,`${robotId}/${dpr}: actual canvas width changed density`);
    assert.ok(Math.abs(sample.height-sample.css_height*dpr)<=1,`${robotId}/${dpr}: actual canvas height changed density`);
   }
   const meshMotion=Math.max(...capture.samples.map(sample=>maxDifference(sample.q,before.q)));
   assert.ok(meshMotion>.1,`${robotId}/${dpr}: actual robot mesh never updated`);
   const raw=robotId+'-dpr'+dpr+'.json';
   await fs.writeFile(path.join(output,raw),JSON.stringify({before,after,capture},null,2));
   report.cases.push({robot_id:robotId,device_pixel_ratio:dpr,held_rendered_frames:held.length,held_duration_ms:held.at(-1).at-held[0].at,backing_before:[before.width,before.height],backing_after:[after.width,after.height],minimum_render_pixel_ratio:Math.min(...capture.samples.map(s=>s.pixel_ratio)),maximum_render_pixel_ratio:Math.max(...capture.samples.map(s=>s.pixel_ratio)),mesh_motion_deg:meshMotion,trusted_moves:capture.events.filter(event=>event.type==='pointermove'&&event.buttons===1).length,raw,pass:true});
   console.log('PASS',robotId,'DPR',dpr,'pixel ratio stable, mesh moved',meshMotion.toFixed(3),'deg');
  }
  await context.close();
 }
 assert.deepEqual(report.errors,[]);
 report.pass=true;
}catch(error){report.pass=false;report.failure=String(error);report.stack=error.stack;process.exitCode=1;console.error(error);}
finally{await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));await browser.close();}
