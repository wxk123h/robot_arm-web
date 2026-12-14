import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8058';
const url=new URL(base);
assert.ok(['localhost','127.0.0.1'].includes(url.hostname)&&url.port!=='8000','Use an isolated local Mock.');
const out=path.resolve('../reports/ai-ui');await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const report={method:'Actual Blockly/Mock UI with AI API and display-only mode fixtures',checks:[],errors:[]};
const context=await browser.newContext({viewport:{width:1540,height:1000},acceptDownloads:true});
await context.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
let config={base_url:'',model:'',reasoning_effort:'max',has_key:false,masked_key:''};
let delayed=null,pretendReal=false,switches=0,malformed=false;
const sent=[],requests=[];
await context.routeWebSocket(u=>new URL(u).pathname==='/ws',client=>{
 const server=client.connectToServer();
 client.onMessage(raw=>{const m=JSON.parse(String(raw));sent.push({type:m.type,mode:m.mode});if(m.type==='set_mode'&&m.mode==='sim'){pretendReal=false;switches++;}server.send(raw);});
 server.onMessage(raw=>{const m=JSON.parse(String(raw));if(m.type==='state'&&pretendReal)m.mode='real';client.send(JSON.stringify(m));});
});
const result=()=>({
 intent:{actions:[{action:'rotate',frame:'tool',quaternion:[0,0,0,1]}]},
 project:{schema:1,robot_id:'piper',name:'AI 生成测试',level:3,functions:{},poses:{},program:[
  {op:'enable'},{op:'speed',value:30},{op:'joint',joint:1,angle:5},{op:'wait',seconds:.1},{op:'joint',joint:1,angle:0},
  {op:'rotate',frame:'tool',quat:[0,0,0,1]},
  ...(malformed?[{op:'wait',seconds:.1,unexpected_field:'must not disappear'}]:[])
 ]},summary:'J1 转到 5° 后返回，先验证仿真。',python:"# Preview only\nraise RuntimeError('This text must never execute')\n",preview:{duration:2.1,ranges:[[-1,5],[0,0],[0,0],[0,0],[0,0],[0,0]],warnings:[]}
});
await context.route('**/api/ai/**',async route=>{
 const request=route.request(),pathname=new URL(request.url()).pathname;
 const data=request.method()==='POST'?request.postDataJSON():undefined;
 requests.push({path:pathname,data});
 let body;
 if(pathname.endsWith('/config')){
  if(data){if('api_key' in data){config.has_key=true;config.masked_key='••••test';}if(data.clear_key){config.has_key=false;config.masked_key='';}config={...config,base_url:data.base_url,model:data.model,reasoning_effort:data.reasoning_effort||config.reasoning_effort};}
  body=config;
 }else if(pathname.endsWith('/models'))body={models:[{id:'deepseek-flash'},{id:'gpt-6.2-sol'}]};
 else{
  body=result();
  if(delayed)await delayed.promise;
 }
 try{await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});}catch{}
});
const page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',e=>report.errors.push(String(e)));
const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('piper-blocks-project-v1')));
const normalized=project=>JSON.stringify({program:project.program.map(({id,...n})=>n),poses:project.poses});
const menu=async value=>{
 if(await page.locator('#ai-menu').inputValue()!=='ai')await page.locator('#ai-menu').selectOption('ai');
 if(value==='settings')await page.locator('#ai-open-settings').click();
 if(value==='restore')await page.locator('#ai-open-restore').click();
};
const close=()=>page.locator('#ai-menu').selectOption('blockly');
async function generate(){
 await menu('generate');await page.locator('#ai-generate').waitFor();
 await page.locator('#ai-prompt').fill('让 J1 转到 5 度，然后 回到零度。');
 await page.locator('#ai-prompt').press('End');await page.keyboard.type(' repeat 2');
 assert.equal(await page.evaluate(()=>window.__piperQA.getState().estop),false);
 await page.locator('#ai-generate').click();
}
function hold(){let release;const promise=new Promise(r=>release=r);delayed={promise,release};return delayed;}
try{
 const health=await(await page.request.get(base+'/api/health')).json();assert.equal(health.hardware_requested,false);
 assert.equal(health.robot_id,'piper','Start the isolated fixture with the PiPER model for this test.');
 await page.goto(base+'/?qa=1');await page.waitForFunction(()=>window.__piperQA?.getState());await page.locator('#model-loading').waitFor({state:'hidden'});
 if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
 await page.waitForFunction(()=>!document.querySelector('#ai-menu').disabled);
 const original=await read();
 assert.deepEqual(await page.locator('#ai-menu option').allTextContents(),['Blockly','AI 编程']);
 assert.equal(await page.locator('#ai-menu').inputValue(),'blockly');
 assert.ok(await page.locator('#blockly').isVisible());assert.equal(await page.locator('#ai-open-settings').isVisible(),false);
 await menu('settings');
 await page.waitForFunction(()=>!document.querySelector('#ai-base-url').disabled);
 assert.equal(await page.locator('#ai-base-url').inputValue(),'');
 assert.equal(await page.locator('#ai-model').inputValue(),'');
 await page.locator('#ai-base-url').fill('https://api.deepseek.com');
 await page.locator('#ai-key').fill('synthetic-ui-test-key');
 await page.locator('#ai-model').fill('deepseek-flash');
 assert.equal(await page.locator('#ai-effort').isVisible(),false);
 await page.locator('#ai-models').click();
 await page.waitForFunction(()=>document.querySelector('#ai-status').textContent.includes('连接成功'));
 assert.equal(await page.locator('#ai-key').inputValue(),'');
 assert.ok((await page.locator('#ai-status').textContent()).includes('deepseek-flash'));
 assert.deepEqual(await page.locator('#ai-model-list option').allTextContents(),['deepseek-flash','gpt-6.2-sol']);
 await page.locator('#ai-model').fill('gpt-6.2-sol');
 assert.equal(await page.locator('#ai-effort').isVisible(),true);
 assert.equal(await page.locator('#ai-effort').inputValue(),'max');
 await page.locator('#ai-effort').selectOption('low');
 await page.locator('#ai-model').fill('deepseek-flash');
 await page.locator('#ai-save').click();await page.waitForFunction(()=>document.querySelector('#ai-status').textContent.includes('已保存'));
 const storage=await page.evaluate(()=>JSON.stringify(localStorage)+JSON.stringify(sessionStorage));
 assert.equal(storage.includes('synthetic-ui-test-key'),false);await close();
 await menu('settings');await page.waitForFunction(()=>document.querySelector('#ai-key').placeholder.includes('已保存'));
 assert.equal(await page.locator('#ai-model').inputValue(),'deepseek-flash');
 assert.equal(await page.locator('#ai-base-url').inputValue(),'https://api.deepseek.com');await close();
 report.checks.push('repeatable_api_menu_config_models_and_key_storage');

 await generate();await page.locator('#ai-apply').waitFor();
 assert.equal(normalized(await read()),normalized(original));
 assert.equal(await page.locator('#ai-show-intent').getAttribute('aria-selected'),'true');
 assert.equal(JSON.parse(await page.locator('#ai-code').inputValue()).actions[0].action,'rotate');
 await page.locator('#ai-show-blocks').click();
 assert.deepEqual(JSON.parse(await page.locator('#ai-code').inputValue()).program.at(-1).quat,[0,0,0,1]);
 await page.locator('#ai-show-python').click();assert.ok((await page.locator('#ai-code').inputValue()).includes('never execute'));
 await page.screenshot({path:out+'/generated-preview.png'});
 pretendReal=true;await page.waitForFunction(()=>window.__piperQA.getState().mode==='real');
 await page.locator('#ai-apply').click();await page.waitForFunction(()=>window.__piperQA.getState().run.status==='completed',null,{timeout:30000});
 assert.equal(await page.evaluate(()=>window.__piperQA.getState().mode),'sim');assert.ok(switches>0);
 assert.equal(sent.some(m=>m.type==='run'&&m.mode==='real'),false);
 const generated=await read();assert.equal(generated.name,'AI 生成测试');assert.equal(generated.program.length,6);
 assert.deepEqual(generated.program.at(-1).quat,[0,0,0,1]);
 await page.screenshot({path:out+'/applied-blocks.png'});
 report.checks.push('review_then_actual_blocks_forced_simulation_without_python_execution');
 await menu('restore');await page.locator('#ai-restore').click();
 assert.equal(normalized(await read()),normalized(original));
 report.checks.push('restore_original_program_after_simulation');

 const wait=hold();await generate();await page.locator('#ai-cancel').click();wait.release();delayed=null;await page.waitForTimeout(300);
 assert.equal(await page.locator('#ai-workspace').isVisible(),false);assert.equal(normalized(await read()),normalized(original));
 report.checks.push('closed_pending_generation_cannot_apply_late_result');

 malformed=true;await generate();await page.locator('#ai-apply').waitFor();await page.locator('#ai-apply').click();
 await page.waitForFunction(()=>document.querySelector('#ai-status').textContent.includes('改变了生成程序'));
 assert.equal(normalized(await read()),normalized(original));await page.locator('#ai-back').click();await close();malformed=false;
 report.checks.push('lossy_blockly_import_rolls_back_original_workspace');

 const stale=hold();await generate();
 const observer=await context.newPage();await observer.goto(base+'/?qa=1');await observer.locator('#readonly').waitFor();
 await observer.locator('#ai-menu').selectOption('ai');
 assert.equal(await observer.locator('#ai-generate').isDisabled(),true);
 await observer.locator('#ai-open-settings').click();
 assert.equal(await observer.locator('#ai-save').isDisabled(),true);
 assert.equal(await observer.locator('#ai-effort').inputValue(),'max');
 assert.ok((await observer.locator('#ai-status').innerText()).includes('持有控制权'));
 report.checks.push('read_only_window_keeps_settings_locked_and_shows_default_max');
 await observer.locator('#takeover').click();await observer.locator('#confirm-dialog').click();
 await page.waitForFunction(()=>document.body.classList.contains('is-readonly'));
 stale.release();delayed=null;
 await page.waitForFunction(()=>document.querySelector('#ai-status').textContent.includes('已变化'));
 assert.equal(normalized(await read()),normalized(original));await observer.close();
 report.checks.push('ownership_change_invalidates_pending_generation');

 assert.deepEqual(report.errors,[]);report.asset=await page.locator('script[src]').first().getAttribute('src');report.pass=true;
}catch(e){report.failure=String(e);report.stack=e.stack;process.exitCode=1;console.error(e);await page.screenshot({path:out+'/failure.png'}).catch(()=>{});}
finally{if(delayed)delayed.release();await fs.writeFile(out+'/report.json',JSON.stringify(report,null,2));await browser.close();}
console.log(report.checks);
