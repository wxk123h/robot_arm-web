import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8041';
const url=new URL(base);
assert.ok(['127.0.0.1','localhost'].includes(url.hostname)&&url.port!=='8000','Use an isolated local Mock');
const output=path.resolve('../reports/connection-settings');
await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
page.setDefaultTimeout(15000);
const report={url:base,method:'Actual Mock page with connection metadata API fixtures',checks:[],page_errors:[],hardware_tested:false};
const sent=[];
page.on('pageerror',error=>report.page_errors.push(String(error)));
page.on('websocket',socket=>socket.on('framesent',frame=>{try{sent.push(JSON.parse(String(frame.payload)));}catch{}}));
let fixture=null;
await page.route(base+'/api/config',async route=>{
 const response=await route.fetch();
 const data=await response.json();
 await route.fulfill({response,json:fixture?{...data,connection:fixture}:data});
});
await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
try{
 const health=await(await page.request.get(base+'/api/health')).json();
 assert.equal(health.hardware_requested,false);
 await page.goto(base+'/?qa=1');
 await page.waitForFunction(()=>window.__piperQA?.getState());
 const original=await(await page.request.get(base+'/api/config')).json();
 const robot=original.robot.id;
 if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
 await page.locator('#settings').click();
 await page.waitForFunction(()=>document.querySelector('#connection-configured-interface')?.textContent==='待绑定');
 await page.locator('.connection-commands summary').click();
 const unbound=await page.locator('.connection-commands pre').innerText();
 assert.ok(unbound.includes('./can_list.sh'));
 assert.ok(unbound.includes(`./can_bind.sh --robot ${robot} --help`));
 assert.ok(!unbound.includes('--device can0'));
 report.checks.push({name:'unbound_mapping_has_readonly_discovery_and_binding_help',ok:true});

 await page.locator('#setting-max_velocity').fill('42');
 fixture={robot_id:robot,configured_interface:'can_piper',bitrate:1000000,bound:true,hardware_profile:`config/hardware/${robot}.json`,match:{device_path:'devices/test-usb-port',serial:'test-adapter-serial',dev_id:'0x0'},runtime:{hardware_requested:true,interface:'can_override',profile:`config/hardware/${robot}-local.json`,mode:'sim',robot_id:robot},profile:{exists:true,commissioned:false}};
 await page.locator('#connection-refresh').click();
 await page.waitForFunction(()=>document.querySelector('#connection-configured-interface')?.textContent==='can_piper');
 assert.equal(await page.locator('#connection-runtime-interface').innerText(),'can_override');
 assert.ok((await page.locator('#connection-identity').innerText()).includes('test-adapter-serial'));
 assert.ok((await page.locator('.connection-notice').innerText()).includes('--can'));
 assert.equal(await page.locator('#setting-max_velocity').inputValue(),'42');
 await page.locator('.connection-commands summary').click();
 const bound=await page.locator('.connection-commands pre').innerText();
 assert.ok(bound.includes(`./can_check.sh --robot ${robot}`));
 assert.ok(bound.includes(`./can_up.sh --robot ${robot} --apply`));
 assert.ok(bound.includes(`./start.sh --robot ${robot} --hardware`));
 await page.screenshot({path:path.join(output,'bound-connection-settings.png')});
 report.checks.push({name:'binding_runtime_override_and_commands_displayed_without_changing_motion_inputs',ok:true});

 fixture={...fixture,error:'连接配置格式错误，请检查文件。'};
 await page.locator('#connection-refresh').click();
 await page.waitForFunction(()=>document.querySelector('#connection-details .connection-error')?.textContent?.includes('连接配置格式错误'));
 assert.equal(await page.locator('#setting-max_velocity').inputValue(),'42');
 assert.ok(await page.locator('#settings-save').isEnabled());
 report.checks.push({name:'connection_config_error_keeps_motion_form_usable',ok:true});

 fixture=null;
 await page.locator('#settings-save').click();
 await page.waitForFunction(()=>!document.querySelector('#dialog').open);
 await page.waitForFunction(()=>window.__piperQA.getState());
 const saved=sent.filter(message=>message.type==='settings').at(-1);
 assert.equal(saved.settings.max_velocity,42);
 assert.deepEqual(Object.keys(saved.settings).sort(),Object.keys(original.settings).sort());
 report.checks.push({name:'motion_save_payload_excludes_connection_fields',ok:true});
 // Restore this isolated Mock's setting after verifying the normal save entry.
 await page.locator('#settings').click();
 await page.locator('#setting-max_velocity').fill(String(original.settings.max_velocity));
 await page.locator('#settings-save').click();
 for(let attempt=0;attempt<20;attempt++){
  const restored=await(await page.request.get(base+'/api/config')).json();
  if(restored.settings.max_velocity===original.settings.max_velocity)break;
  assert.ok(attempt<19,'Failed to restore isolated Mock setting');
  await page.waitForTimeout(50);
 }
 assert.deepEqual(report.page_errors,[]);
 assert.deepEqual(sent.filter(message=>!['heartbeat','settings','target_begin','takeover'].includes(message.type)),[]);
 report.pass=true;
 console.log('PASS',report.checks.length,'connection settings checks');
}catch(error){
 report.pass=false;report.failure=String(error);report.stack=error.stack;process.exitCode=1;
 await page.screenshot({path:path.join(output,'failure.png')}).catch(()=>{});
 console.error(error);
}finally{
 await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));
 await browser.close();
}
