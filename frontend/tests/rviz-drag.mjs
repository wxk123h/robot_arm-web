/**
 * Continuous real-pointer / rendered-mesh acceptance; no application setters.
 * PIPER_TEST_URL=http://127.0.0.1:8013 node frontend/tests/rviz-drag.mjs
 * Optional PIPER_DRAG_CASE is a case-name regex for a targeted rerun.
 * Frame samples come from actual URDF objects after renderer.render().
 * This does not compare native RViz pixels, timing, or subjective hand feel.
 */
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const url=new URL(process.env.PIPER_TEST_URL||'http://127.0.0.1:8013');
assert.ok(['127.0.0.1','localhost','[::1]'].includes(url.hostname));
assert.equal(url.port,'8013','This suite is authorized only for the isolated port 8013');
url.searchParams.set('qa','1');
const filter=process.env.PIPER_DRAG_CASE?new RegExp(process.env.PIPER_DRAG_CASE):null;
const out=path.join(root,'reports/rviz-drag');
await fs.mkdir(path.join(out,'frames'),{recursive:true});
await fs.mkdir(path.join(out,'video-raw'),{recursive:true});
const criteria={hold_duration_ms:2000,min_mesh_translation_changes:8,min_mesh_rotation_changes:3,
  normal_tracking_p95_mm:5,delayed_tracking_p95_mm:10,max_mesh_update_gap_ms:700,
  solid_goal_alpha:0.98,max_reference_alpha:0.4,max_reference_motion_mm:0.01,
  max_camera_translation_m:0.000001,max_camera_rotation_rad:0.00001};
const report={started_at:new Date().toISOString(),url:url.href,criteria,cases:[],errors:[],external_requests:[],
  requested_case_filter:process.env.PIPER_DRAG_CASE||null,expected_full_suite_cases:43,
  playwright_browser_cache:process.env.PLAYWRIGHT_BROWSERS_PATH||'default',
  native_rviz_tested:false,hardware_tested:false,
  performance_measured_with_video_recording:true,
  evidence_scope:'Real browser pointer events; per-RAF rendered URDF TCP, quaternion, joints, material and camera samples; video',
  network_model:'Application WebSocket message delay/drop, not a measurement of native TCP packet loss'};
const frames=[],timers=new Set();
let activeCaseData={};
const network={active:false,delay_ms:100,drop_request_every:5,drop_response_every:4,requests:0,responses:0};
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const maxDiff=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
const qdist=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a.reduce((s,v,i)=>s+v*b[i],0)/Math.hypot(...a)/Math.hypot(...b))));
const qmul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
function signedAngle(a,b,axis){let d=qmul(b,[-a[0],-a[1],-a[2],a[3]]);if(d[3]<0)d=d.map(v=>-v);return 2*Math.atan2(d[axis],d[3]);}
function stats(values){const s=[...values].filter(Number.isFinite).sort((a,b)=>a-b);return s.length?{n:s.length,min:s[0],median:s[Math.floor(s.length/2)],p95:s[Math.min(s.length-1,Math.floor(s.length*.95))],max:s.at(-1),mean:s.reduce((a,b)=>a+b,0)/s.length}:null;}
const browser=await chromium.launch({headless:true,
  executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  args:['--no-sandbox','--enable-unsafe-swiftshader']});
report.browser=await browser.version();
const context=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:path.join(out,'video-raw'),size:{width:1440,height:900}}});
let page=await context.newPage(),initialMock;
const video=page.video();
const local=u=>{const parsed=new URL(u);return parsed.host===url.host||['data:','blob:','about:'].includes(parsed.protocol);};
page.on('pageerror',e=>report.errors.push(String(e)));
page.on('console',message=>{if(message.type()==='error')report.errors.push(message.text());});
page.on('request',request=>{if(!local(request.url()))report.external_requests.push(request.url());});
await context.route('**/*',route=>local(route.request().url())?route.continue():route.abort('blockedbyclient'));
await page.routeWebSocket(()=>true,client=>{
  assert.ok(local(client.url()),'No external WebSocket is permitted');
  const server=client.connectToServer();
  const transmit=(direction,raw,destination)=>{
    let message;try{message=JSON.parse(String(raw));}catch{return destination.send(raw);}
    if(['heartbeat','pong'].includes(message.type))return destination.send(raw);
    const entry={at:Date.now(),direction,message,delivered_at:null,dropped:false};frames.push(entry);
    const request=direction==='sent'&&['target_update','target_joints'].includes(message.type);
    const response=direction==='received'&&(['target_state','target_error'].includes(message.type)||(message.type==='state'&&message.target));
    if(network.active&&(request||response)){
      const index=request?++network.requests:++network.responses,every=request?network.drop_request_every:network.drop_response_every;
      if(every&&index%every===0){entry.dropped=true;return;}
      const timer=setTimeout(()=>{timers.delete(timer);entry.delivered_at=Date.now();try{destination.send(raw);}catch{}},network.delay_ms);timers.add(timer);
    }else{entry.delivered_at=Date.now();destination.send(raw);}
  };
  client.onMessage(raw=>transmit('sent',raw,server));server.onMessage(raw=>transmit('received',raw,client));
});
const qa=(method,...args)=>page.evaluate(({method,args})=>{
  const api=window.__piperQA;if(typeof api?.[method]!=='function')throw new Error(`Missing sampling API ${method}`);return api[method](...args);
},{method,args});
async function until(fn,label,timeout=15000){const start=Date.now();while(Date.now()-start<timeout){const value=await fn();if(value)return value;await sleep(60);}throw new Error(`Timed out: ${label}`);}
async function settled(){return until(async()=>{const t=await qa('getTarget');return t&&t.solved_seq===t.seq&&!t.stream_pending&&t.status!=='solving'&&t;},'latest target settled',20000);}
async function reset(){
  network.active=false;await sleep(140);
  const before=await qa('getTarget');
  if(before)await page.locator('#target-reset').click();else await page.locator('#teach-toggle').click();
  await until(async()=>{const t=await qa('getTarget');return t&&t.id!==before?.id&&t.status==='valid'&&t;},'fresh valid teaching target');
  await page.locator('#gizmo-space').selectOption('world');
  await page.locator('#gizmo-all').click();await sleep(220);
}
const point=(h,key)=>{const p=h[key];assert.ok(p&&Number.isFinite(p.x)&&Number.isFinite(p.y),`Missing projected ${key}`);return p;};
const offset=(p,scale=1)=>{assert.ok(p.dragTo, 'A real projected dragTo point is required');return{x:p.x+(p.dragTo.x-p.x)*scale,y:p.y+(p.dragTo.y-p.y)*scale};};
async function pathSegment(from,to,duration,steps=24){
  const start=Date.now();
  for(let i=1;i<=steps;i++){
    await page.mouse.move(from.x+(to.x-from.x)*i/steps,from.y+(to.y-from.y)*i/steps);
    await sleep(Math.max(0,start+duration*i/steps-Date.now()));
  }
}
async function captureGesture(name,from,body,{tail=250}={}){
  await qa('startRenderCapture',1800);await page.mouse.move(from.x,from.y);await sleep(100);
  const started=Date.now();await page.mouse.down();
  let error,heldEnd;
  try{await body();await sleep(tail);heldEnd=await qa('getRenderedState');}
  catch(e){error=e;}
  finally{await page.mouse.up();}
  const released=Date.now();await sleep(350);
  const samples=await qa('stopRenderCapture');
  assert.ok(Array.isArray(samples),'stopRenderCapture must return actual rendered frames');
  const file=path.join(out,'frames',`${name}.json`);
  await fs.writeFile(file,JSON.stringify({name,started,released,samples},null,2));
  activeCaseData.frame_file=path.relative(root,file);
  let measured;
  try{measured=metrics(samples);activeCaseData.metrics=measured;}catch(measurementError){activeCaseData.measurement_error=String(measurementError);if(!error)error=measurementError;}
  if(error)throw error;
  return {started,released,heldEnd,samples,frame_file:path.relative(root,file),metrics:measured};
}
function metrics(samples){
  const held=samples.filter(f=>f.dragging);
  assert.ok(held.length>=2,'No actual rendered frames were captured while the pointer was held');
  for(const f of held)assert.ok(f.ghost?.xyz?.length===3&&f.ghost?.q?.length===6&&f.camera?.position?.length===3,'Rendered URDF/camera sample is incomplete');
  const first=held[0],tcpChanges=[],poseChanges=[],jointSteps=[],cameraMotion=[],cameraRotation=[],errorsMm=[],errorsRad=[];
  let previous=first;
  for(const f of held){
    errorsMm.push(dist(f.marker.xyz,f.ghost.xyz));errorsRad.push(qdist(f.marker.quat,f.ghost.quat));
    cameraMotion.push(dist(first.camera.position,f.camera.position));cameraRotation.push(qdist(first.camera.quaternion,f.camera.quaternion));
    if(f!==first){
      const moved=dist(previous.ghost.xyz,f.ghost.xyz),turned=qdist(previous.ghost.quat,f.ghost.quat);
      if(moved>0.03)tcpChanges.push(f.rendered_at);
      if(moved>0.03||turned>0.0004)poseChanges.push(f.rendered_at);
      jointSteps.push(maxDiff(previous.ghost.q,f.ghost.q));
    }
    previous=f;
  }
  const gaps=poseChanges.slice(1).map((t,i)=>t-poseChanges[i]);
  const ref=held.filter(f=>f.reference?.visible);
  return {frames_held:held.length,held_ms:held.at(-1).rendered_at-first.rendered_at,
    rendered_tcp_changes:tcpChanges.length,rendered_pose_changes:poseChanges.length,
    rendered_tcp_displacement_mm:dist(first.ghost.xyz,held.at(-1).ghost.xyz),
    rendered_orientation_change_rad:qdist(first.ghost.quat,held.at(-1).ghost.quat),
    mesh_update_interval_ms:stats(gaps),mesh_joint_step_deg:stats(jointSteps),
    marker_to_mesh_mm:stats(errorsMm),marker_to_mesh_rad:stats(errorsRad),
    goal_visible_frames:held.filter(f=>f.ghost.visible).length,
    goal_alpha_min:Math.min(...held.map(f=>f.ghost.alpha)),goal_depth_write:held.every(f=>f.ghost.depthWrite!==false),
    reference_visible_frames:ref.length,reference_alpha_max:ref.length?Math.max(...ref.map(f=>f.reference.alpha)):null,
    reference_motion_mm:ref.length?Math.max(...ref.map(f=>dist(ref[0].reference.xyz,f.reference.xyz))):null,
    reference_joint_motion_deg:ref.length?Math.max(...ref.map(f=>maxDiff(ref[0].reference.q,f.reference.q))):null,
    camera_motion_m:Math.max(...cameraMotion),camera_rotation_rad:Math.max(...cameraRotation),
    input_serials:[...new Set(held.map(f=>f.input_serial))].length,
    solution_sequences:[...new Set(held.map(f=>f.solution_seq))].length,
    final_held_mesh_error_mm:dist(held.at(-1).marker.xyz,held.at(-1).ghost.xyz)};
}
function stableReferenceAndCamera(m){
  assert.ok(m.camera_motion_m<=criteria.max_camera_translation_m,`Camera moved ${m.camera_motion_m} m during target drag`);
  assert.ok(m.camera_rotation_rad<=criteria.max_camera_rotation_rad,`Camera rotated ${m.camera_rotation_rad} rad during target drag`);
  assert.ok(m.reference_visible_frames>0,'Current-state reference disappeared');
  assert.ok(m.reference_motion_mm<=criteria.max_reference_motion_mm,'Current-state reference moved while only editing a goal');
  assert.ok(m.reference_joint_motion_deg<0.00001,'Reference joint values changed');
}
function followsWhileHeld(m,{delayed=false,rotation=false,short=false}={}){
  stableReferenceAndCamera(m);
  assert.equal(m.goal_visible_frames,m.frames_held,'Rendered goal was hidden while dragging');
  assert.ok(m.goal_alpha_min>=criteria.solid_goal_alpha,`Goal is not the solid visual subject: alpha=${m.goal_alpha_min}`);
  assert.ok(m.goal_depth_write,'Solid goal does not write depth');
  assert.ok(m.reference_alpha_max<=criteria.max_reference_alpha,`Reference alpha ${m.reference_alpha_max} can obscure the goal`);
  if(!short)assert.ok(m.held_ms>=criteria.hold_duration_ms,'Continuous drag was too short');
  const changes=rotation?m.rendered_pose_changes:m.rendered_tcp_changes,min=short?criteria.min_mesh_rotation_changes:criteria.min_mesh_translation_changes;
  assert.ok(changes>=min,`Rendered mesh changed only ${changes} times while held; marker motion is insufficient evidence`);
  assert.ok(m.mesh_update_interval_ms?.max<=criteria.max_mesh_update_gap_ms,`Mesh update gap ${m.mesh_update_interval_ms?.max} ms`);
  assert.ok(m.marker_to_mesh_mm.p95<=(delayed?criteria.delayed_tracking_p95_mm:criteria.normal_tracking_p95_mm),`While-held p95 TCP tracking error ${m.marker_to_mesh_mm.p95} mm`);
}
async function check(name,fn){
  if(filter&&!filter.test(name))return;
  const start=Date.now();activeCaseData={};
  try{const detail=await fn();report.cases.push({name,ok:true,elapsed_ms:Date.now()-start,...detail});console.log('PASS',name);}
  catch(error){
    report.cases.push({name,ok:false,elapsed_ms:Date.now()-start,...activeCaseData,error:String(error),stack:error.stack,
      target:await qa('getTarget').catch(()=>null),rendered:await qa('getRenderedState').catch(()=>null)});
    process.exitCode=1;console.error('FAIL',name,error.message);
    await page.screenshot({path:path.join(out,`failure-${name}.png`)}).catch(()=>{});
    if((await page.locator('#connection-text').innerText().catch(()=>'' )).includes('中断')){
      report.infrastructure_failure='The isolated service disconnected during this run; remaining cases were not executed.';
      throw new Error(report.infrastructure_failure);
    }
  }
  await fs.writeFile(path.join(out,'report.partial.json'),JSON.stringify(report,null,2));
}
async function viewFor(axis,kind){
  const view=kind==='oblique'?'iso':kind==='face'?{x:'front',y:'side',z:'top'}[axis]:{x:'side',y:'front',z:'front'}[axis];
  await page.locator(`[data-view="${view}"]`).click();
  if(kind==='grazing'&&axis==='z'){
    await page.locator('#stage canvas').focus();for(let i=0;i<3;i++)await page.keyboard.press('ArrowDown');
  }
  await sleep(200);
}
function facing(sample,axis){const i='xyz'.indexOf(axis),v=sample.marker.xyz.map((value,j)=>value/1000-sample.camera.position[j]);return Math.abs(v[i]/Math.hypot(...v));}

try{
  await page.goto(url.href);await page.waitForFunction(()=>window.__piperQA?.getState()?.mode==='sim');
  if(await page.locator('#onboarding-done').isVisible())await page.locator('#onboarding-done').click();
  if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
  await page.locator('#model-loading').waitFor({state:'hidden'});
  const state=await qa('getState');assert.ok(!state.real?.connected,'Only a Mock-only service is allowed');initialMock=state.sim.q;
  for(const method of ['getRenderedState','startRenderCapture','stopRenderCapture'])assert.ok(await page.evaluate(m=>typeof window.__piperQA?.[m]==='function',method),`Missing ${method}`);
  report.script_assets=await page.locator('script[src]').evaluateAll(nodes=>nodes.map(node=>node.src));
  await page.locator('#viewer-max').click();

  for(const key of ['tx','tz'])await check(`held_actual_mesh_${key}`,async()=>{
    await reset();await viewFor('x','oblique');const h=await qa('getHandleScreenPositions'),from=point(h,key),to=offset(from,2.2);
    const run=await captureGesture(`held_actual_mesh_${key}`,from,()=>pathSegment(from,to,3200,28));
    followsWhileHeld(run.metrics);await page.screenshot({path:path.join(out,`held-actual-mesh-${key}.png`)});
    return {frame_file:run.frame_file,metrics:run.metrics};
  });
  for(const key of ['center','effector'])await check(`free_screen_plane_${key}`,async()=>{
    await reset();await viewFor('x','oblique');const h=await qa('getHandleScreenPositions');
    // Revisit the original gripper-base point; do not replace the regression
    // with a convenient center handle or silently pick an easier mesh point.
    const from=point(h,key==='effector'?'effector_gripper_base_center':key),to=offset(from,1.1);
    activeCaseData.projected_handle=from;
    if(key==='effector')activeCaseData.fixed_effector_probes=Object.fromEntries(Object.entries(h).filter(([name])=>name.startsWith('effector_')));
    assert.equal(from.hit,true,`${key} fixed grab point is occluded by another control; this is not proof of mesh grabbing`);
    const run=await captureGesture(`free_screen_plane_${key}`,from,()=>pathSegment(from,to,3200,28));
    followsWhileHeld(run.metrics);
    const held=run.samples.filter(f=>f.dragging),first=held[0].marker,last=held.at(-1).marker;
    assert.ok(held.filter(f=>f.input_serial>held[0].input_serial).every(f=>f.input_kind==='free'),'The pointer grabbed a rotation/axis control instead of the requested free target');
    assert.ok(first.xyz.filter((v,i)=>Math.abs(v-last.xyz[i])>0.5).length>=2,'Free plane drag collapsed to one world axis');
    assert.ok(qdist(first.quat,last.quat)<0.0001,'Free translation changed orientation');
    return{frame_file:run.frame_file,metrics:run.metrics,projected_handle:from,
      ...(key==='effector'?{fixed_effector_probes:activeCaseData.fixed_effector_probes}:{} )};
  });

  for(const axis of ['x','y','z'])for(const perspective of ['face','oblique','grazing'])for(const angle of [30,105,195,285]){
    const name=`ring_${axis}_${perspective}_${angle}`;
    await check(name,async()=>{
      await reset();await viewFor(axis,perspective);await page.locator('#gizmo-rotate').click();
      const h=await qa('getHandleScreenPositions'),from=point(h,`r${axis}_${angle}`),before=await qa('getRenderedState');
      const normalDot=facing(before,axis),ambiguous=from.hit!==true,degenerate=normalDot<0.035;
      const classification=degenerate?'strict_edge_on_safety':ambiguous?'projected_overlap_safety':normalDot<0.2?'near_side_operable':'unobstructed_operable';
      Object.assign(activeCaseData,{classification,fixed_angle_deg:angle,normal_dot_view:normalDot,projected_hit:from.hit});
      const to=offset(from,0.65),run=await captureGesture(name,from,()=>pathSegment(from,to,850,7),{tail:180});
      stableReferenceAndCamera(run.metrics);
      const held=run.samples.filter(f=>f.dragging),i='xyz'.indexOf(axis);
      const increments=held.slice(1).map((f,j)=>signedAngle(held[j].marker.quat,f.marker.quat,i));
      const angleMoved=increments.reduce((a,b)=>a+b,0),gain=angleMoved/(0.15*0.65);
      assert.ok(Math.max(...increments.map(Math.abs))<0.55,'Rotation made an unbounded jump');
      if(!ambiguous&&!degenerate){
        followsWhileHeld(run.metrics,{rotation:true,short:true});
        assert.ok(angleMoved>0.005,'Rotation has the wrong sign or did not move');
        assert.ok(gain>=(normalDot<0.2?0.25:0.5)&&gain<=(normalDot<0.2?2.5:1.6),`Discontinuous angular gain ${gain}`);
        assert.ok(dist(held[0].marker.xyz,held.at(-1).marker.xyz)<0.05,'Rotation moved the target position');
      }
      return{classification,fixed_angle_deg:angle,normal_dot_view:normalDot,projected_hit:from.hit,
        signed_rotation_rad:angleMoved,angular_gain:gain,frame_file:run.frame_file,metrics:run.metrics};
    });
  }

  await check('rotation_across_pi_without_camera_or_marker_jump',async()=>{
    await reset();await viewFor('x','face');await page.locator('#gizmo-rotate').click();
    const h=await qa('getHandleScreenPositions'),points=[];
    for(let a=30;a<=390;a+=15)points.push(point(h,`rx_${a%360}`));
    const run=await captureGesture('rotation_across_pi_without_camera_or_marker_jump',points[0],async()=>{
      for(let i=1;i<points.length;i++)await pathSegment(points[i-1],points[i],135,1);
    },{tail:200});
    stableReferenceAndCamera(run.metrics);
    const held=run.samples.filter(f=>f.dragging),deltas=held.slice(1).map((f,i)=>signedAngle(held[i].marker.quat,f.marker.quat,0));
    const total=deltas.reduce((a,b)=>a+b,0);
    assert.ok(total>5.8&&total<6.8,`One full pointer turn yielded ${total} rad`);
    assert.ok(Math.min(...deltas)>-0.08,'Rotation reversed at the atan2 wrap');
    assert.ok(Math.max(...deltas)<0.6,'Rotation jumped across the wrap');
    return{total_unwrapped_rad:total,increment_rad:stats(deltas),frame_file:run.frame_file,metrics:run.metrics,
      scope:'Marker continuity and camera safety; full-turn IK feasibility is reported separately'};
  });

  await check('reachable_invalid_reachable_without_release',async()=>{
    await reset();await viewFor('x','oblique');const h=await qa('getHandleScreenPositions'),from=point(h,'tx');
    const vector={x:from.dragTo.x-from.x,y:from.dragTo.y-from.y},viewport=page.viewportSize();
    const limits=[50];
    if(vector.x>0)limits.push((viewport.width-10-from.x)/vector.x);else if(vector.x<0)limits.push((10-from.x)/vector.x);
    if(vector.y>0)limits.push((viewport.height-10-from.y)/vector.y);else if(vector.y<0)limits.push((10-from.y)/vector.y);
    const farScale=Math.min(...limits)*0.98,near=offset(from,1),far=offset(from,farScale),back=offset(from,1.2),phases=[];
    const run=await captureGesture('reachable_invalid_reachable_without_release',from,async()=>{
      await pathSegment(from,near,800,8);await sleep(180);phases.push({name:'first_reachable',target:await qa('getTarget'),rendered:await qa('getRenderedState')});
      await pathSegment(near,far,800,8);
      const rejected=await until(async()=>{const t=await qa('getTarget');return t?.status==='invalid'&&t.solved_seq===t.seq&&!t.stream_pending&&(t.local_seq??t.seq)<=t.solved_seq&&t;},'latest invalid target while still held',5000);
      phases.push({name:'invalid',target:rejected,rendered:await qa('getRenderedState')});
      await pathSegment(far,back,900,9);
      const recovered=await until(async()=>{const t=await qa('getTarget');return t?.status==='valid'&&t.solved_seq===t.seq&&!t.stream_pending&&(t.local_seq??t.seq)<=t.solved_seq&&t;},'latest reachable recovery before release',6000);
      await sleep(350);phases.push({name:'recovered',target:recovered,rendered:await qa('getRenderedState')});
    },{tail:100});
    stableReferenceAndCamera(run.metrics);
    assert.ok(phases.every(p=>p.rendered.dragging),'A phase was verified only after release');
    assert.equal(phases[0].target.status,'valid');assert.equal(phases[1].target.status,'invalid');assert.equal(phases[2].target.status,'valid');
    assert.ok(dist(phases[2].rendered.marker.xyz,phases[2].rendered.ghost.xyz)<3,'Rendered arm did not recover before mouse-up');
    return{phases,far_scale:farScale,frame_file:run.frame_file,metrics:run.metrics};
  });

  await check('delayed_dropped_feedback_does_not_gate_input',async()=>{
    await reset();await viewFor('x','oblique');const h=await qa('getHandleScreenPositions'),from=point(h,'tx'),to=offset(from,2);
    network.requests=network.responses=0;network.active=true;
    let run;try{run=await captureGesture('delayed_dropped_feedback_does_not_gate_input',from,()=>pathSegment(from,to,3400,30),{tail:500});}finally{network.active=false;}
    followsWhileHeld(run.metrics,{delayed:true});
    const sent=frames.filter(f=>f.direction==='sent'&&f.at>=run.started&&f.at<=run.released&&f.message.type==='target_update');
    assert.ok(sent.length>=8,'Input stopped streaming under delayed feedback');
    const first=sent[0],solved=frames.filter(f=>f.direction==='received'&&f.delivered_at>=first.at&&!f.dropped)
      .find(f=>{const t=f.message.target;return t?.id===first.message.target_id&&t.solved_seq>=first.message.seq;});
    const beforeFirstSolved=sent.filter(f=>!solved||f.at<solved.delivered_at);
    assert.ok(beforeFirstSolved.length>=2,'Input waited for the previous IK reply before sending the next target');
    await settled();
    return{network:{one_way_delay_ms:network.delay_ms,drop_request_every:network.drop_request_every,drop_response_every:network.drop_response_every},
      sent_while_held:sent.length,sent_before_first_solved_feedback:beforeFirstSolved.length,
      dropped_requests:sent.filter(f=>f.dropped).length,frame_file:run.frame_file,metrics:run.metrics};
  });
}catch(error){report.fatal=String(error);process.exitCode=1;console.error(error);}
finally{
  network.active=false;for(const timer of timers)clearTimeout(timer);timers.clear();
  try{
    const final=await qa('getState');report.mock_driver_unchanged=initialMock?maxDiff(initialMock,final.sim.q)<0.000001:null;
    assert.ok(report.mock_driver_unchanged,'Editing tests mutated the current Mock driver');
    if(await qa('getTarget')){
      if(await page.locator('#teach-toggle').isDisabled())report.cleanup_unavailable='Target editing is disabled; no control command was sent.';
      else{await page.locator('#teach-toggle').click();await until(async()=>!(await qa('getTarget')),'clear QA target');}
    }
  }catch(error){report.cleanup_error=String(error);process.exitCode=1;}
  report.finished_at=new Date().toISOString();
  report.network_observations={sent_targets:frames.filter(f=>f.direction==='sent'&&['target_update','target_joints'].includes(f.message.type)),
    dropped_count:frames.filter(f=>f.dropped).length};
  report.ring_observation_counts=report.cases.filter(c=>c.name.startsWith('ring_')).reduce((counts,c)=>{
    const key=c.classification||'failed_before_classification';counts[key]=(counts[key]||0)+1;return counts;
  },{});
  report.pass=!report.fatal&&!report.cleanup_error&&report.cases.length>0&&report.cases.every(c=>c.ok)&&report.errors.length===0&&report.external_requests.length===0;
  if(!report.pass)process.exitCode=1;
  await context.close();
  if(video){
    try{await video.saveAs(path.join(out,'actual-rendered-arm-drag.webm'));
      assert.ok((await fs.stat(path.join(out,'actual-rendered-arm-drag.webm'))).size>0,'Recorded video is empty');
      report.video='reports/rviz-drag/actual-rendered-arm-drag.webm';
    }catch(error){report.video_error=String(error);report.pass=false;process.exitCode=1;}
  }
  await browser.close();
  await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify({pass:report.pass,cases:report.cases.length,failed:report.cases.filter(c=>!c.ok).map(c=>c.name),report:path.join(out,'report.json'),video:report.video},null,2));
}
