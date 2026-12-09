import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';

// The two loopback fixtures run only the Mock driver. Public UI drives every gesture.
const version = process.argv[2] || 'candidate';
assert.ok(['baseline','candidate'].includes(version));
const base='http://127.0.0.1:'+(version==='baseline'?'8071':'8072');
const out=new URL('../../reports/handle-continuity/',import.meta.url);
await fs.mkdir(out,{recursive:true});
const health=await (await fetch(base+'/api/health')).json();
assert.ok(health.mode==='sim' && health.hardware_requested===false);
const browser=await chromium.launch({
  executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader'],
});
const report={version,hardware:false,asset:'',setup_sim_resumes:0,cases:[],errors:[]};
const page=await browser.newPage({viewport:{width:1420,height:880}});
page.setDefaultTimeout(18000);
page.on('pageerror',e=>report.errors.push(String(e)));
await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
const snapshots=[];
page.on('websocket', ws=>ws.on('framereceived',({payload})=>{
  const m=JSON.parse(payload);
  if(m.type==='target_state' && m.target)snapshots.push(m.target);
}));
const qa=(name,...args)=>page.evaluate(([method,...params])=>window.__piperQA[method](...params),[name,...args]);
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const diff=(a,b)=>Math.max(...a.map((x,i)=>Math.abs(x-b[i])));
const euclid=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const angle=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a.reduce((s,x,i)=>s+x*b[i],0))/(Math.hypot(...a)*Math.hypot(...b))))*180/Math.PI;
const rounded=x=>Number(x.toFixed(3));
const waitGoal=()=>page.waitForFunction(()=>{
  const t=window.__piperQA.getTarget();
  return t&&t.status!=='solving'&&!t.stream_pending&&t.seq===t.solved_seq&&t.local_seq<=t.seq;
});
async function reset(){
  const t=await qa('getTarget');
  await page.locator(t?'#target-reset':'#teach-toggle').click();
  await page.waitForFunction(id=>{
    const t=window.__piperQA.getTarget();
    return t&&t.id!==id&&t.status==='valid';
  },t?.id);
  await page.locator('#gizmo-all').click();
  await page.locator('#gizmo-space').selectOption('world');
}
async function simulatedPose(robot, q){
  const project={schema:1,robot_id:robot,name:'拖动连续性验收',poses:{},program:[{op:'enable'},{op:'speed',value:100},{op:'movej',q}]};
  await page.locator('#import-file').setInputFiles({name:'drag-check.piper.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});
  await page.locator('#run').click();
  await page.waitForFunction(()=>['running','paused'].includes(window.__piperQA.getState().run.status));
  for(let attempt=0;;attempt++){
    await page.waitForFunction(()=>['completed','paused','error','stopped'].includes(window.__piperQA.getState().run.status),null,{timeout:45000});
    const state=await qa('getState');
    if(state.run.status==='completed'){assert.ok(diff(state.sim.q,q)<.5);break;}
    assert.ok(attempt<2&&state.run.status==='paused'&&state.mode==='sim'&&!state.real?.connected&&!state.estop,
              'Fixture pose setup interrupted: '+state.run.status);
    // A loaded software renderer can pause the Mock setup through its normal heartbeat guard.
    // Exercise the real resume control only in this dedicated simulation.
    await page.locator('#pause').click();report.setup_sim_resumes++;
    await page.waitForFunction(()=>window.__piperQA.getState().run.status!=='paused');
  }
  await reset();
}
async function capturePiper(label){
  await page.locator('[data-view="iso"]').click();
  const wasActive=!!await qa('getTarget');
  if(wasActive)await page.locator('#teach-toggle').click();
  await page.waitForFunction(()=>!window.__piperQA.getTarget());
  // Zoom equally in both runs. Restore the preset before the next pointer case.
  const canvas=page.locator('#stage canvas');
  await canvas.hover();await page.mouse.wheel(0,-160);await pause(460);
  await canvas.screenshot({path:new URL(version+'-piper-'+label+'.png',out).pathname});
  await page.locator('[data-view="iso"]').click();
  if(wasActive)await reset();
}
async function gesture(robot,posture,key,reverse=false){
  await reset();
  let point=null,view='';
  const cameras=[['iso','all',0],['side','all',0],['iso','single',420],['side','single',420],['front','single',420],['top','single',360]];
  for(const [camera,gizmo,zoom] of cameras){
    if(gizmo==='single')await page.locator(key[0]==='t'?'#gizmo':'#gizmo-rotate').click();
    await page.locator('[data-view="'+camera+'"]').click();
    if(zoom){await page.locator('#stage canvas').hover();await page.mouse.wheel(0,zoom);}
    await pause(zoom?260:45);
    const h=(await qa('getHandleScreenPositions'))[key];
    if(h?.hit&&h.dragTo&&Math.hypot(h.dragTo.x-h.x,h.dragTo.y-h.y)>.1){point=h;view=camera+(zoom?'-wide':'');break;}
  }
  assert.ok(point,'no pickable '+robot+' '+key);
  const start=await qa('getTarget');
  const state=await qa('getState');
  assert.equal(state.mode,'sim');
  const dx=point.dragTo.x-point.x,dy=point.dragTo.y-point.y,length=Math.hypot(dx,dy);
  const px=(reverse?-1:1)*(key[0]==='r'?2.5:3.0);
  const path=[.32,.64,1];
  const index=snapshots.length;
  await qa('startRenderCapture',280);
  await page.mouse.move(point.x,point.y);
  await page.mouse.down();
  await page.waitForFunction(()=>window.__piperQA.getRenderedState()?.dragging);
  for(const f of path){await page.mouse.move(point.x+dx*px*f/length,point.y+dy*px*f/length);await pause(38);}
  await pause(110);await page.mouse.up();
  await waitGoal();await pause(170);
  const frames=await qa('stopRenderCapture');
  const end=await qa('getTarget'),after=await qa('getState');
  const stream=snapshots.slice(index).filter(t=>t.id===start.id);
  assert.ok(stream.some(t=>t.seq>start.seq),robot+' '+key+' must produce a target update');
  assert.ok(frames.some(f=>f.dragging));
  const vs=[start.q,...stream.map(t=>t.q)];
  const drawn=[start.q,...frames.filter(f=>f?.ghost?.q).map(f=>f.ghost.q)];
  const delta=qs=>Math.max(...qs.slice(1).map((q,i)=>diff(q,qs[i])),0);
  const row={
    robot,posture,key,view,input_px:Math.abs(px),reversed:reverse,
    max_requested_mm:rounded(Math.max(...stream.map(t=>euclid(t.xyz,start.xyz)))),
    max_requested_deg:rounded(Math.max(...stream.map(t=>angle(t.quat,start.quat)))),
    max_accepted_joint_step_deg:rounded(delta(vs)),max_drawn_joint_step_deg:rounded(delta(drawn)),
    net_accepted_joint_change_deg:rounded(diff(end.q,start.q)),end_status:end.status,
    rejected:stream.some(t=>t.status==='invalid'),had_intermediate_display:frames.some(f=>f.dragging&&f.ghost&&diff(f.ghost.q,start.q)>.01),
    held_frames:frames.filter(f=>f.dragging).length,sim_joint_change_deg:rounded(diff(state.sim.q,after.sim.q)),
  };
  assert.equal(row.sim_joint_change_deg,0);
  report.cases.push(row);
  await fs.writeFile(new URL(version+'.json',out),JSON.stringify(report,null,2));
}
try{
  await page.goto(base+'/?qa=1');
  report.asset=await page.locator('script[src]').first().getAttribute('src');
  await page.waitForFunction(()=>window.__piperQA?.getState()?.mode==='sim');
  await page.locator('#model-loading').waitFor({state:'hidden'});
  await page.locator('#viewer-max').click();
  const working={piper:[10,42,-42,14,23,-18],nero:[8,-32,9,60,8,27,-8],midi:[8,32,-45,6,15,-8]};
  for(const robot of ['piper','nero','midi']){
    if((await qa('getRobot')).id!==robot)await page.locator('#robot-select').selectOption(robot);
    await page.waitForFunction(id=>window.__piperQA?.getState()?.robot_id===id&&window.__piperQA?.getRobot().id===id,robot);
    await page.locator('#model-loading').waitFor({state:'hidden'});
    await page.waitForFunction(()=>window.__piperQA.getTarget()?.status==='valid');
    if(robot==='piper')await capturePiper('zero');
    for(const key of ['tx','ty','tz','rx','ry','rz'])await gesture(robot,'zero',key);
    if(robot==='piper'){
      await simulatedPose(robot,[0,30,-30,0,0,0]);
      for(const key of ['ty','rz'])await gesture(robot,'wrist-singularity',key);
    }
    await simulatedPose(robot,working[robot]);
    if(robot==='piper')await capturePiper('bent');
    for(const key of ['tx','ty','tz','rx','ry','rz'])await gesture(robot,'working',key);
    const viable=report.cases.filter(r=>r.robot===robot&&r.posture==='working'&&r.net_accepted_joint_change_deg>.03);
    assert.ok(viable.some(r=>r.key[0]==='t')&&viable.some(r=>r.key[0]==='r'),robot+' should follow translation and rotation');
    console.log(robot,report.cases.filter(r=>r.robot===robot).length,'gestures');
  }
  assert.deepEqual(report.errors,[]);
  if(version==='candidate'){
    for(const row of report.cases){
      assert.ok(row.max_accepted_joint_step_deg<=6.001,JSON.stringify(row));
      assert.ok(row.max_drawn_joint_step_deg<=6.001,JSON.stringify(row));
    }
  }
  report.complete=true;
}catch(error){
  report.failure=String(error);report.stack=error.stack;process.exitCode=1;console.error(error);
  await page.screenshot({path:new URL(version+'-failure.png',out).pathname}).catch(()=>{});
}finally{
  await fs.writeFile(new URL(version+'.json',out),JSON.stringify(report,null,2));
  await browser.close();
}
