/**
 * Trusted Chromium input benchmark. CDP move commands are pipelined at a fixed
 * wall-clock cadence, not awaited one-by-one. Received DOM events are counted
 * independently, so requested rate is never presented as delivered rate.
 * PIPER_BENCH_STAGE=baseline|after node frontend/tests/fast-drag-benchmark.mjs
 */
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8013';
assert.ok(['8013','8014'].includes(new URL(base).port),'Only isolated comparison ports are authorized');
const stage=process.env.PIPER_BENCH_STAGE||'baseline';assert.ok(['baseline','after'].includes(stage));
const variant=process.env.PIPER_BENCH_VARIANT||'large';assert.ok(['large','reachable'].includes(variant));
const reportName=(variant==='large'?'':variant+'-')+stage;
const specs=variant==='reachable'?[{name:'reachable_center_ball',key:'center',scale:Number(process.env.PIPER_REACHABLE_SCALE||.12)}]:[{name:'fast_x_axis',key:'tx',scale:2},{name:'fast_center_ball',key:'center',scale:.9}];
const out=path.join(root,'reports/fast-drag');await fs.mkdir(out,{recursive:true});
const report={stage,variant,started_at:new Date().toISOString(),url:base,viewport:{width:1440,height:900},recording:false,hardware_tested:false,cases:[],errors:[],external_requests:[],
 method:'Chromium CDP trusted mouse events, fixed 8 ms producer cadence without per-move ACK waits. Actual DOM receipt, published input sequence and post-render URDF samples measured separately.',
 caveats:['Headless Chromium with software WebGL is not a native desktop input latency measurement.','Frames missing relative to idle cadence are estimates, not hardware display-drop counters.','Only input sequences with an observed browser-side timestamp contribute to input-to-mesh latency.']};
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
report.browser=await browser.version();
const context=await browser.newContext({viewport:report.viewport});const page=await context.newPage();
const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');
const wire=[];
for(const [event,direction] of [['Network.webSocketFrameSent','sent'],['Network.webSocketFrameReceived','received']])cdp.on(event,e=>{try{const message=JSON.parse(e.response.payloadData);if(!['heartbeat','pong'].includes(message.type))wire.push({direction,cdp_timestamp:e.timestamp,message});}catch{}});
page.on('pageerror',e=>report.errors.push(String(e)));
page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
page.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))report.external_requests.push(r.url());});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const maxDiff=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
const qdist=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a.reduce((s,v,i)=>s+v*b[i],0)/Math.hypot(...a)/Math.hypot(...b))));
function stats(a){const s=a.filter(Number.isFinite).sort((a,b)=>a-b);return s.length?{n:s.length,min:s[0],p50:s[Math.floor(s.length*.5)],p95:s[Math.min(s.length-1,Math.floor(s.length*.95))],max:s.at(-1),mean:s.reduce((a,b)=>a+b,0)/s.length}:null;}
const qa=(method,...args)=>page.evaluate(({method,args})=>window.__piperQA[method](...args),{method,args});
async function until(fn,label,timeout=12000){const started=Date.now();while(Date.now()-started<timeout){const v=await fn();if(v)return v;await sleep(50);}throw new Error('Timed out: '+label);}
async function settle(){return until(async()=>{const t=await qa('getTarget');return t&&t.status!=='solving'&&!t.stream_pending&&t.solved_seq===t.seq&&(t.local_seq??t.seq)<=t.solved_seq&&t;},'latest target result');}
async function reset(){const before=await qa('getTarget');if(before)await page.locator('#target-reset').click();else await page.locator('#teach-toggle').click();await until(async()=>{const t=await qa('getTarget');return t&&t.id!==before?.id&&t.status==='valid';},'new target');await page.locator('[data-view="iso"]').click();await page.locator('#gizmo-space').selectOption('world');await page.locator('#gizmo-all').click();await sleep(250);return{target:await qa('getTarget'),rendered:await qa('getRenderedState'),state:await qa('getState')};}
async function installObserver(){
 await page.evaluate(()=>{
  if(window.__fastDragObserver)return;
  const d={active:false,events:[],inputs:[],raf:[],last:null,seen:new Set(),rafId:0};
  const observeSequence=(source)=>{if(!d.active||!d.last)return;const t=window.__piperQA?.getTarget();if(!t)return;const key=t.id+':'+t.local_seq;if(!d.seen.has(key)){d.seen.add(key);d.inputs.push({target_id:t.id,seq:t.local_seq,input_at:d.last.timeStamp,received_at:d.last.at,mapped_at:performance.now(),source,kind:d.last.type});}};
  const listener=e=>{if(!d.active||e.target!==document.querySelector('#stage canvas'))return;const row={type:e.type,at:performance.now(),timeStamp:e.timeStamp,x:e.clientX,y:e.clientY,buttons:e.buttons,trusted:e.isTrusted,coalesced:e.getCoalescedEvents?.().length||0};d.events.push(row);if(e.type!=='pointermove'||e.buttons===1)d.last=row;queueMicrotask(()=>observeSequence('pointer-microtask'));};
  for(const name of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,listener,true);
  const frame=t=>{if(d.active){d.raf.push({timestamp:t,at:performance.now()});observeSequence('raf');}d.rafId=requestAnimationFrame(frame);};d.rafId=requestAnimationFrame(frame);
  window.__fastDragObserver=d;
 });
}
async function startObserver(){await page.evaluate(()=>{const d=window.__fastDragObserver;d.events=[];d.inputs=[];d.raf=[];d.seen.clear();d.last=null;d.active=true;});}
async function stopObserver(){return page.evaluate(()=>{const d=window.__fastDragObserver;d.active=false;return{events:d.events,inputs:d.inputs,raf:d.raf};});}
async function idle(capture){await startObserver();if(capture)await qa('startRenderCapture',3600);await sleep(1600);const observer=await stopObserver(),frames=capture?await qa('stopRenderCapture'):[];return{capture,raf_intervals_ms:stats(observer.raf.slice(1).map((r,i)=>r.timestamp-observer.raf[i].timestamp)),render_intervals_ms:stats(frames.slice(1).map((r,i)=>r.rendered_at-frames[i].rendered_at))};}
async function trustedEvent(type,x,y,buttons,button='none'){return cdp.send('Input.dispatchMouseEvent',{type,x,y,buttons,button,pointerType:'mouse',...(type==='mousePressed'||type==='mouseReleased'?{clickCount:1}:{})});}
async function pump(from,toVector,{duration=3200,interval=8,cycles=4,endFraction=.4}={}){
 await trustedEvent('mouseMoved',from.x,from.y,0);await trustedEvent('mousePressed',from.x,from.y,1,'left');
 const start=performance.now(),n=Math.round(duration/interval),pending=[],dispatch=[];
 for(let i=1;i<=n;i++){
  const desired=start+i*duration/n;await sleep(Math.max(0,desired-performance.now()));
  const u=i/n,s=Math.sin(Math.PI*2*cycles*u)+endFraction*u,x=from.x+toVector.x*s,y=from.y+toVector.y*s,at=performance.now();
  const promise=trustedEvent('mouseMoved',x,y,1,'left').then(()=>{dispatch[i-1].ack_ms=performance.now()-at;});
  dispatch.push({index:i,planned_ms:i*duration/n,actual_ms:at-start,lateness_ms:at-desired,x,y,ack_ms:null});pending.push(promise);
 }
 const last=dispatch.at(-1),upSent=performance.now();
 const up=trustedEvent('mouseReleased',last.x,last.y,0,'left');
 await Promise.all([...pending,up]);
 return{duration_ms:duration,producer_interval_ms:interval,requested_moves:n,producer_actual_duration_ms:upSent-start,ack_wait_after_up_ms:performance.now()-upSent,dispatch};
}
function analyze(observer,frames,producer,start,final,idleMs){
 const down=observer.events.find(e=>e.type==='pointerdown'),up=observer.events.find(e=>e.type==='pointerup');assert.ok(down&&up,'Missing real down/up events');
 const moves=observer.events.filter(e=>e.type==='pointermove'&&e.buttons===1&&e.at>=down.at&&e.at<=up.at);
 assert.ok(moves.every(e=>e.trusted),'Mouse events must be browser-trusted');
 assert.ok(!observer.events.some(e=>e.type==='pointermove'&&e.buttons===1&&e.at>up.at+1),'Pipelined move arrived after pointer-up');
 const held=frames.filter(f=>f.dragging&&f.rendered_at>=down.at&&f.rendered_at<=up.at+2);assert.ok(held.length>2);
 const inputMap=new Map(observer.inputs.map(i=>[i.target_id+':'+i.seq,i]));
 const meshTimes=[],inputMesh=[],receivedMesh=[],responseMesh=[],tcpError=[],orientationError=[],jointSteps=[];let missing=0,last=held[0],lastMeshAt=down.at,maxFreeze=0;
 const statuses={};
 for(const f of held){
  statuses[f.status]=(statuses[f.status]||0)+1;tcpError.push(dist(f.marker.xyz,f.ghost.xyz));orientationError.push(qdist(f.marker.quat,f.ghost.quat));
  const moved=dist(last.ghost.xyz,f.ghost.xyz)>.005||qdist(last.ghost.quat,f.ghost.quat)>.00005;
  if(moved){meshTimes.push(f.rendered_at);lastMeshAt=f.rendered_at;
   const input=inputMap.get(f.target_id+':'+(f.predicted?f.input_seq:f.solution_seq));if(input){inputMesh.push(f.rendered_at-input.input_at);receivedMesh.push(f.rendered_at-input.received_at);}else missing++;
   if(f.solution_received_at)responseMesh.push(f.rendered_at-f.solution_received_at);
  }
  if(tcpError.at(-1)>.5)maxFreeze=Math.max(maxFreeze,f.rendered_at-lastMeshAt);
  jointSteps.push(maxDiff(last.ghost.q,f.ghost.q));last=f;
 }
 const intervals=held.slice(1).map((f,i)=>f.rendered_at-held[i].rendered_at),meshIntervals=meshTimes.slice(1).map((t,i)=>t-meshTimes[i]);
 const lastRequested=producer.dispatch.at(-1);
 assert.ok(Math.abs(up.x-lastRequested.x)<1&&Math.abs(up.y-lastRequested.y)<1,'Mouse-up did not retain the final requested screen point');
 assert.equal(final.target.id,start.target.id);assert.deepEqual(final.target.start,start.target.start);assert.ok(maxDiff(final.state.sim.q,start.state.sim.q)<1e-9);
 return{actual_pointer_moves:moves.length,actual_pointer_rate_hz:moves.length*1000/(up.at-down.at),actual_hold_ms:up.at-down.at,coalesced_events_reported:moves.reduce((n,e)=>n+e.coalesced,0),trusted_pointer_events:observer.events.every(e=>e.trusted),
  pointer_interval_ms:stats(moves.slice(1).map((m,i)=>m.at-moves[i].at)),pointer_event_queue_ms:stats(moves.map(e=>e.at-e.timeStamp)),
  producer_lateness_ms:stats(producer.dispatch.map(d=>d.lateness_ms)),cdp_ack_ms:stats(producer.dispatch.map(d=>d.ack_ms)),
  held_render_frames:held.length,frame_interval_ms:stats(intervals),frame_intervals_over_50_ms:intervals.filter(x=>x>50).length,frame_intervals_over_100_ms:intervals.filter(x=>x>100).length,frame_intervals_over_200_ms:intervals.filter(x=>x>200).length,
  estimated_missing_frames_vs_idle:intervals.reduce((n,x)=>n+Math.max(0,Math.round(x/idleMs)-1),0),
  predicted_frames:held.filter(f=>f.predicted).length,
  tcp_axes_alignment_mm_max:Math.max(0,...held.filter(f=>f.tcpAxes).map(f=>dist(f.tcpAxes.xyz,f.ghost.xyz))),
  actual_mesh_updates:meshTimes.length,mesh_update_interval_ms:stats(meshIntervals),mesh_intervals_over_100_ms:meshIntervals.filter(x=>x>100).length,mesh_intervals_over_200_ms:meshIntervals.filter(x=>x>200).length,max_no_mesh_update_with_error_ms:maxFreeze,
  input_to_mesh_ms:stats(inputMesh),received_pointer_to_mesh_ms:stats(receivedMesh),solution_receipt_to_mesh_ms:stats(responseMesh),latency_samples_without_input_mapping:missing,
  marker_mesh_error_mm:stats(tcpError),marker_mesh_orientation_error_rad:stats(orientationError),joint_step_deg:stats(jointSteps),statuses,
  render_pixel_ratio:stats(held.map(f=>f.render_pixel_ratio)),
  renderer_dom_pointer_counter_delta:Number.isFinite(held.at(-1).pointer_moves_seen)&&Number.isFinite(held[0].pointer_moves_seen)?held.at(-1).pointer_moves_seen-held[0].pointer_moves_seen:null,
  reference_motion_mm:Math.max(...held.map(f=>dist(f.reference.xyz,held[0].reference.xyz))),camera_motion_m:Math.max(...held.map(f=>dist(f.camera.position,held[0].camera.position))),
  final_target_status:final.target.status,final_seq:final.target.seq,final_solved_seq:final.target.solved_seq,final_marker_mesh_error_mm:dist(final.rendered.marker.xyz,final.rendered.ghost.xyz),final_render_pixel_ratio:final.rendered.render_pixel_ratio??null,last_pointer_up:up};
}
try{
 await page.goto(base+'/?qa=1');await page.waitForFunction(()=>window.__piperQA?.getState()?.mode==='sim');
 if(await page.locator('#onboarding-done').isVisible())await page.locator('#onboarding-done').click();
 if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
 await page.locator('#model-loading').waitFor({state:'hidden'});await page.locator('#viewer-max').click();
 assert.ok(!(await qa('getState')).real?.connected);report.script_assets=await page.locator('script[src]').evaluateAll(nodes=>nodes.map(n=>n.src));report.device_pixel_ratio=await page.evaluate(()=>devicePixelRatio);
 await installObserver();await reset();await sleep(500);
 // Warm the existing solver once, using a real small gesture; then restore the
 // same current-state start before all measured runs.
 {const h=(await qa('getHandleScreenPositions')).tx;await trustedEvent('mouseMoved',h.x,h.y,0);await trustedEvent('mousePressed',h.x,h.y,1,'left');await trustedEvent('mouseMoved',h.x+(h.dragTo.x-h.x)*.2,h.y+(h.dragTo.y-h.y)*.2,1,'left');await trustedEvent('mouseReleased',h.x+(h.dragTo.x-h.x)*.2,h.y+(h.dragTo.y-h.y)*.2,0,'left');await settle();}
 await reset();report.idle_without_capture=await idle(false);report.idle_with_capture=await idle(true);
 const idleMs=report.idle_without_capture.raf_intervals_ms.p50;
 for(const spec of specs){
  const start=await reset(),h=(await qa('getHandleScreenPositions'))[spec.key];assert.ok(h?.hit&&h.dragTo,`${spec.key} must be an actual hittable handle`);
  const vector={x:(h.dragTo.x-h.x)*spec.scale,y:(h.dragTo.y-h.y)*spec.scale};
  const wireStart=wire.length;await startObserver();await qa('startRenderCapture',3600);
  const producer=await pump(h,vector);await settle();await sleep(500);
  const final={target:await qa('getTarget'),rendered:await qa('getRenderedState'),state:await qa('getState')};
  const observer=await stopObserver(),frames=await qa('stopRenderCapture'),metrics=analyze(observer,frames,producer,start,final,idleMs);
  const wires=wire.slice(wireStart),sent=wires.filter(e=>e.direction==='sent'&&e.message.type==='target_update');
  const completed=new Map();for(const row of wires){const t=row.message.target;if(row.direction==='received'&&t?.solved_seq===t?.seq&&t?.status!=='solving'&&Number.isFinite(t?.solve_ms))completed.set(t.id+':'+t.seq,t.solve_ms);}
  const release=sent.filter(e=>e.message.phase==='release').at(-1);assert.ok(release,'A final release target was not emitted');
  assert.notEqual(final.rendered.predicted,true,'A local prediction survived release');
  assert.ok(metrics.tcp_axes_alignment_mm_max<.001,'TCP axes diverged from the rendered arm');
  assert.ok(dist(final.rendered.marker.xyz,release.message.xyz)<.05,'Final marker does not retain the released input');
  const invalidCompleted=[...new Set(wires.filter(e=>e.direction==='received'&&e.message.target?.status==='invalid'&&e.message.target?.seq===e.message.target?.solved_seq).map(e=>e.message.target.id+':'+e.message.target.seq))];
  const detail={name:spec.name,key:spec.key,scale:spec.scale,start,handle:h,vector,producer:{...producer,dispatch:undefined},metrics,final,invalid_completed_solutions:invalidCompleted,
    target_updates_sent:sent.length,automatic_recoveries:wires.filter(e=>e.direction==='sent'&&e.message.type==='target_joints').length,
    solve_ms_unique_completed:stats([...completed.values()]),solve_ms_message_weighted:stats(wires.filter(e=>e.direction==='received'&&e.message.target?.solve_ms!==undefined).map(e=>e.message.target.solve_ms))};
  await fs.writeFile(path.join(out,`${reportName}-${spec.name}-raw.json`),JSON.stringify({observer,frames,producer,wire:wires},null,2));
  report.cases.push(detail);console.log(JSON.stringify({case:spec.name,asset:report.script_assets,metrics},null,2));
  if(variant==='reachable'){assert.equal(invalidCompleted.length,0,'The bounded trajectory still returned an invalid solution');assert.equal(metrics.statuses.invalid||0,0);assert.equal(final.target.status,'valid');}
 }
 const forbidden=wire.filter(e=>e.direction==='sent'&&(['enable','plan_execute','run','jog','set_ghost','gripper'].includes(e.message.type)||e.message.mode==='real'));assert.deepEqual(forbidden,[]);report.no_driver_commands=true;
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.external_requests,[]);
 if(stage==='after'){
  const baseline=JSON.parse(await fs.readFile(path.join(out,(variant==='large'?'':variant+'-')+'baseline.json'),'utf8'));
  report.comparison=report.cases.map(c=>{const b=baseline.cases.find(x=>x.name===c.name);assert.deepEqual(c.start.target.start,b.start.target.start);assert.ok(dist(c.start.rendered.camera.position,b.start.rendered.camera.position)<1e-8);assert.ok(dist(c.start.rendered.camera.target,b.start.rendered.camera.target)<1e-8);assert.ok(maxDiff(c.start.rendered.camera.quaternion,b.start.rendered.camera.quaternion)<1e-8);assert.ok(maxDiff(c.start.rendered.ghost.q,b.start.rendered.ghost.q)<1e-6);assert.ok(dist(c.final.rendered.marker.xyz,b.final.rendered.marker.xyz)<.05,'Final pointer endpoint changed between versions');return{name:c.name,same_start_and_camera:true,same_final_pointer_goal:true,before:b.metrics,after:c.metrics};});
 }
}catch(error){report.failure=String(error);process.exitCode=1;console.error(error);await page.screenshot({path:path.join(out,reportName+'-failure.png')}).catch(()=>{});}
finally{
 try{if(await qa('getTarget')&&!await page.locator('#teach-toggle').isDisabled())await page.locator('#teach-toggle').click();}catch{}
 report.finished_at=new Date().toISOString();report.completed=!report.failure&&report.cases.length===specs.length;
 await fs.writeFile(path.join(out,reportName+'.json'),JSON.stringify(report,null,2));await browser.close();
 console.log(JSON.stringify({stage,variant,completed:report.completed,failure:report.failure,report:path.join(out,reportName+'.json')},null,2));
}
