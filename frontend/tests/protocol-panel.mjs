// Offline approval of the production UI with synthetic device packets.
// Neither the browser nor the fixture process connects to CAN or the running web service.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {transform} from 'esbuild';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const dist=process.env.PIPER_TEST_DIST||path.join(root,'frontend/dist');
const out=path.join(root,'reports/protocol-ui');
await fs.mkdir(out,{recursive:true});
const helpers=await transform(await fs.readFile(path.join(root,'frontend/src/station-status.ts'),'utf8'),{loader:'ts',format:'esm'});
const {projectUnit,gripperReading}=await import('data:text/javascript;base64,'+Buffer.from(helpers.code).toString('base64'));
assert.equal(projectUnit({program:[],functions:{sub:{body:[{op:'gripper',width:5,effort:.2}]}}},'piper_x','N·m'),'N');
assert.equal(projectUnit({program:[],workspace:{blocks:{blocks:[{type:'p_gripper'}]}}},'piper_x','N·m'),'N');
assert.equal(projectUnit({program:[],gripper_effort_unit:'N'},'piper_x','N·m'),'N·m');
assert.equal(gripperReading({gripper:23,gripper_feedback_age_ms:0,gripper_report_age_ms:2,gripper_mode:null},true).width,null);
assert.equal(gripperReading({gripper:23,gripper_feedback_age_ms:0,gripper_mode:null},false).width,23);
const prep=`
import json,os
assert os.environ['PIPER_HARDWARE']=='0' and os.environ['PIPER_ALLOW_MOTION']=='0'
from backend.runtime import Runtime
from backend.models import robot_profiles
from backend.connections import connection_metadata
rt=Runtime(robot_id='piper_x')
assert rt.hardware is None
cfg={'settings':rt.settings.model_dump(),'robot':rt.profile,'robots':robot_profiles(),'limits':list(zip(rt.safety.lower,rt.safety.upper)),
'connection':connection_metadata('piper_x'),'station_settings_locked':True,'hardware_requested':True,'motion_allowed':False,'gripper_command_unit':'N·m'}
print(json.dumps({'config':cfg,'state':rt.state()},default=float))
`;
const {config,state}=JSON.parse(execFileSync(path.join(root,'.venv/bin/python'),['-c',prep],{cwd:root,encoding:'utf8',
 env:{...process.env,PIPER_HARDWARE:'0',PIPER_ALLOW_MOTION:'0',PYTHONDONTWRITEBYTECODE:'1'}}));
const site='http://piper-protocol.test';
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const report={transport:'offline browser, synthetic WebSocket feedback, no CAN',checks:[],errors:[]};
const ctx=await browser.newContext({viewport:{width:1560,height:960}});
const proto={selection:'auto',state:'ready',protocol:'V3',sdk_version:'0.6.1',sdk_class:'C_PiperInterface_V3',detected_firmware:'S-V1.8-12',firmware:'S-V1.8-12',
 expected_firmware:null,evidence:'firmware_query',query_count:1,write_available:false,reason:'V3 当前只开放反馈与仿真。'};
config.protocol_info=proto;config.connection.runtime={...config.connection.runtime,hardware_requested:true,robot_id:'piper_x',interface:'fixture',mode:'observe',motion_allowed:false};
const rawQ=[1,25,-45,96.475,4,-151.227];
state.mode='observe';state.ghost_target=null;state.owner='visual-test';state.motion_allowed=false;state.protocol_info=structuredClone(proto);state.gripper_command_unit='N·m';state.q=rawQ;
state.real={...state.sim,q:rawQ,feedback_age_ms:3,connected:true,enabled:false,source:'piper_x',gripper:31.75,
 gripper_mode:'width',gripper_report_age_ms:2,gripper_feedback_age_ms:2,gripper_effort:0.36,gripper_effort_unit:'N·m',gripper_angle_deg:null,
 gripper_enabled:false,gripper_fault:false,gripper_status_code:0,flange_pose:[210,1,230,-90,0,-90],flange_feedback_age_ms:2};
state.comparison={source:'hardware',fresh:true,reference:'simulation',target_q:[0,0,0,0,0,0],measured_q:rawQ,delta_q:rawQ.map(v=>-v),outside_urdf:[4,6],tcp_mm:4,rotation_deg:2,feedback_age_ms:3};
const stationKey='piper-blocks-project-v1-piper_x';
const received=[];let socket,closed=false,dropConnections=false;
await ctx.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
await ctx.route(site+'/**',async route=>{
 const url=new URL(route.request().url());const endpoint=url.pathname;
 if(endpoint==='/api/config'){await route.fulfill({json:config});return;}
 if(endpoint.startsWith('/api/')){await route.fulfill({json:[]});return;}
 const filename=path.join(dist,endpoint==='/'?'index.html':decodeURIComponent(endpoint.slice(1)));
 if(!filename.startsWith(path.resolve(dist)+path.sep)){await route.abort();return;}
 try{await route.fulfill({path:filename});}catch{await route.fulfill({status:404,body:''});}
});
await ctx.routeWebSocket(/\/ws(?:\?|$)/,client=>{
 if(dropConnections)return;
 socket=client;client.onMessage(raw=>{
  const m=JSON.parse(String(raw));received.push(m.type);
  if(m.type==='heartbeat')client.send(JSON.stringify({type:'pong',sent:m.sent}));
 });
 client.send(JSON.stringify({type:'welcome',owner:'visual-test',client:'visual-test',session:'synthetic'}));
 client.send(JSON.stringify(state));
});
const page=await ctx.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>report.errors.push(String(e)));
const pump=setInterval(()=>{if(socket&&!closed)socket.send(JSON.stringify(state));},130);
const text=k=>page.locator('[data-f="'+k+'"]').innerText();
const project=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),stationKey);
const importProject=p=>page.locator('#import-file').setInputFiles({name:'x.piper.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(p))});
const waitProject=name=>page.waitForFunction(([key,n])=>JSON.parse(localStorage.getItem(key))?.name===n,[stationKey,name]);
try{
 await page.goto(site+'/?qa=1');
 await page.locator('#model-loading').waitFor({state:'hidden'});
 await page.waitForFunction(()=>window.__piperQA?.getState()?.protocol_info?.protocol==='V3');
 await page.waitForFunction(()=>Math.abs(window.__piperQA.getRenderedState()?.real?.q[3]-96.475)<.0001);
 const rendered=await page.evaluate(()=>window.__piperQA.getRenderedState());
 assert.ok(Math.abs(rendered.real.q[5]+151.227)<.0001);assert.ok(Math.abs(rendered.ghost.q[3])<=89);
 assert.ok((await text('limits')).includes('J4 96.475°')&&(await text('limits')).includes('J6 -151.227°'));
 assert.equal(await page.locator('#sync-real').isDisabled(),true);
 assert.equal(await page.locator('button[data-mode="real"]').isDisabled(),true);
 assert.ok((await text('command-label')).includes('N·m'));assert.equal(await text('feedback-unit'),'N·m');assert.equal(await text('width'),'31.8');
 report.checks.push('Raw outside-URDF measured model, strict ghost and sync blocked');
 const card=page.locator('#station-protocol-details');
 await card.waitFor();assert.ok((await card.innerText()).includes('S-V1.8-12')&&(await card.innerText()).includes('V3 硬锁'));
 await page.locator('#connection').click();const diag=page.locator('#device-protocol');
 assert.ok((await diag.innerText()).includes('piper_sdk 0.6.1')&&(await diag.innerText()).includes('已查询 1 次'));
 assert.equal(await page.locator('#disable-arm').isDisabled(),true);
 Object.assign(state.protocol_info,{state:'error',evidence:null,reason:'测试：未收到固件应答',protocol:null});
 await page.waitForFunction(()=>document.querySelector('#device-protocol')?.textContent.includes('未收到固件应答'));
 Object.assign(state.protocol_info,proto,{evidence:'cached_firmware'});
 await page.waitForFunction(()=>document.querySelector('#device-protocol')?.textContent.includes('复用同一 CAN'));
 Object.assign(state.protocol_info,{state:'ready',selection:'V2',protocol:'V2',sdk_class:'C_PiperInterface_V2',firmware:null,detected_firmware:null,evidence:'profile',query_count:0,reason:null});
 await page.waitForFunction(()=>document.querySelector('#device-protocol')?.textContent.includes('0 次 · 被动接收'));
 assert.ok((await diag.innerText()).includes('未读取')&&(await diag.innerText()).includes('V2'));
 Object.assign(state.protocol_info,proto);
 await page.keyboard.press('Escape');
 report.checks.push('Protocol failure, firmware, SDK, query evidence and V3 hardware lock in both panels');
 Object.assign(state.real,{gripper_mode:'angle',gripper_feedback_age_ms:null,gripper_angle_deg:26.75});
 await page.waitForFunction(()=>document.querySelector('[data-f="angle"]')?.textContent==='26.8');
 assert.equal(await text('width'),'—');assert.equal(await text('effort'),'0.360');assert.equal(await text('feedback-unit'),'N·m');
 Object.assign(state.real,{gripper_mode:'unknown',gripper_angle_deg:null});
 await page.waitForFunction(()=>document.querySelector('[data-f="health"]')?.textContent.includes('未知夹爪模式'));
 assert.equal(await text('width'),'—');assert.equal(await page.locator('[data-f="angle-row"]').isVisible(),false);
 Object.assign(state.real,{gripper_report_age_ms:350,gripper_feedback_age_ms:350,gripper_mode:'width'});
 await page.waitForFunction(()=>document.querySelector('[data-f="health"]')?.textContent.includes('等待新鲜反馈'));
 assert.equal(await text('width'),'—');assert.equal(await text('effort'),'—');
 report.checks.push('V3 angular, unknown and stale gripper reports never use cached millimetres');
 Object.assign(state.real,{gripper_report_age_ms:2,gripper_feedback_age_ms:2,gripper_effort_unit:'N',gripper_mode:'width'});
 await page.waitForFunction(()=>document.querySelector('[data-f="feedback-unit"]')?.textContent==='N');
 assert.ok((await text('command-label')).includes('N·m'));
 const old={schema:1,robot_id:'piper_x',name:'旧夹爪值',level:3,poses:{},program:[{op:'enable'},{op:'repeat',count:2,body:[{op:'gripper',width:18,effort:.42,id:'legacy-grip'}]}]};
 await importProject(old);await waitProject(old.name);
 let loaded=await project();assert.equal(loaded.gripper_effort_unit,'N');assert.equal(loaded.program[1].body[0].effort,.42);
 const node=page.locator('#blockly [data-id="legacy-grip"]').first();
 assert.equal(await node.locator('text').filter({hasText:/^N$/}).count(),1);
 assert.ok(await page.locator('#project-unit-context').isVisible());
 await page.locator('#files').click();await page.locator('#new-project').click();await page.locator('#confirm-dialog').click();
 await waitProject('新工程');const blank=await project();assert.equal(blank.gripper_effort_unit,'N·m');
 await importProject({...old,name:'本工位新值',gripper_effort_unit:blank.gripper_effort_unit});await waitProject('本工位新值');
 loaded=await project();assert.equal(loaded.program[1].body[0].effort,.42);assert.equal(loaded.gripper_effort_unit,'N·m');
 assert.equal(await node.locator('text').filter({hasText:/^N·m$/}).count(),1);
 assert.equal(await page.locator('#project-unit-context').isVisible(),false);
 report.checks.push('Legacy nested X gripper retains N; fresh project and explicit ordinary X gripper retain workstation N·m');
 assert.deepEqual(report.errors,[]);
 assert.ok(!received.some(t=>['gripper_execute','run','plan_execute','disable'].includes(t)));
 report.asset=await page.locator('script[src]').first().getAttribute('src');
 Object.assign(state.real,{gripper_mode:'angle',gripper_report_age_ms:3,gripper_feedback_age_ms:null,gripper_effort_unit:'N·m',gripper_angle_deg:27});
 await page.waitForFunction(()=>document.querySelector('[data-f="angle"]')?.textContent==='27.0');
 await page.screenshot({path:path.join(out,'synthetic-x.png')});
 await page.locator('#record-ghost').click();
 assert.equal(await page.locator('#pose-name').count(),0);
 assert.ok((await page.locator('#toast').innerText()).includes('毫米开度'));
 dropConnections=true;closed=true;socket.close({code:1000});
 await page.waitForFunction(()=>document.querySelector('#connection-text')?.textContent.includes('中断'));
 await page.locator('[data-tab="poses"]').click();await page.locator('[data-tab="state"]').click();
 assert.equal(await text('width'),'—');assert.equal(await text('effort'),'—');assert.equal(await text('angle'),'—');
 report.checks.push('No stale angle on remount after disconnect; raw-angle feedback cannot be recorded as a width pose');
 assert.deepEqual(report.errors,[]);report.pass=true;
}catch(error){report.failure=String(error);report.stack=error.stack;process.exitCode=1;await page.screenshot({path:path.join(out,'failure.png')}).catch(()=>{});}
finally{closed=true;clearInterval(pump);await browser.close();await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));}
console.log(JSON.stringify(report));
