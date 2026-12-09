/** Real browser acceptance for the pose-arrival Boolean predicate.
 * Only port 8021, temporary Mock; no direct workspace/robot setters.
 * Normal project imports provide repeatable data; menus, drag/drop, edits,
 * rename, persistence, and execution use user-facing controls.
 */
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8021';
assert.ok(['127.0.0.1','localhost','[::1]'].includes(new URL(base).hostname),'Use only a local isolated Mock');
assert.equal(new URL(base).port,'8021','Only the isolated Mock test service is permitted');
const out=path.join(root,'reports/pose-condition-ui');await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const context=await browser.newContext({viewport:{width:1600,height:1000}});const page=await context.newPage();
const events=[],sent=[],socketUrls=[];page.on('websocket',socket=>{socketUrls.push(socket.url());socket.on('framereceived',frame=>{try{events.push(JSON.parse(String(frame.payload)));}catch{}});socket.on('framesent',frame=>{try{sent.push(JSON.parse(String(frame.payload)));}catch{}});});
const report={started_at:new Date().toISOString(),url:base,checks:[],errors:[],external_requests:[],hardware_tested:false,
  method:'Normal project import, mouse drag and keyboard entry. Blockly model access is read-only geometry/connection inspection. Compilation is read through the normal JSON editor.'};
page.on('pageerror',e=>report.errors.push(String(e)));
page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
page.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))report.external_requests.push(r.url());});
await context.route('**/*',route=>{const url=new URL(route.request().url());return url.origin===new URL(base).origin||['data:','blob:','about:'].includes(url.protocol)?route.continue():route.abort('blockedbyclient');});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let moduleUrl;
async function inspect(id=null,flyout=false){return page.evaluate(async({moduleUrl,id,flyout})=>{
  const mod=await import(moduleUrl),Workspace=Object.values(mod).find(v=>typeof v?.getAll==='function');
  if(!Workspace)throw new Error('Installed Blockly does not export Workspace inspection');
  const workspaces=Workspace.getAll().filter(w=>w.rendered&&Boolean(w.isFlyout)===flyout&&w.getParentSvg&&document.querySelector('#blockly').contains(w.getParentSvg()));
  const block=id?workspaces.map(w=>w.getBlockById(id)).find(Boolean):null;
  if(!id)return workspaces.flatMap(w=>w.getAllBlocks(false).map(b=>({id:b.id,type:b.type,shadow:b.isShadow(),parent:b.getParent()?.id||null})));
  if(!block)throw new Error('Block not found: '+id);
  const rect=e=>{if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};};
  const connection=c=>{if(!c)return null;const p=c.getOffsetInBlock(),v=new DOMPoint(p.x,p.y).matrixTransform(c.getSourceBlock().getSvgRoot().getScreenCTM());return{x:v.x,y:v.y,target:c.targetBlock()?.id||null};};
  const svg=block.getSvgRoot(),body=svg.querySelector(':scope > path.blocklyPath'),r=body.getBoundingClientRect();let grab=null;
  for(let y=r.y+3;y<r.y+r.height-2&&!grab;y+=3)for(let x=r.x+4;x<r.x+r.width-3;x+=4){const e=document.elementFromPoint(x,y);if(e===body){grab={x,y};break;}}
  return{id:block.id,type:block.type,shadow:block.isShadow(),text:svg.textContent,outputCheck:block.outputConnection?.getCheck(),rect:rect(svg),grab,
    output:connection(block.outputConnection),previous:connection(block.previousConnection),next:connection(block.nextConnection),
    inputs:Object.fromEntries(block.inputList.filter(i=>i.connection).map(i=>[i.name,{...connection(i.connection),type:i.type,shadowState:i.connection.getShadowState()}])),
    fields:Object.fromEntries(block.inputList.flatMap(i=>i.fieldRow.filter(f=>f.name).map(f=>[f.name,{value:f.getValue(),rect:rect(f.getSvgRoot()),options:typeof f.getOptions==='function'?f.getOptions(false).map(([label,value])=>({label:typeof label==='string'?label:label.textContent,value})):null}])))};
},{moduleUrl,id,flyout});}
async function field(blockId,name,value){const b=await inspect(blockId),r=b.fields[name]?.rect;assert.ok(r,`${blockId}.${name} has a visible field`);await page.mouse.click(r.x+r.width/2,r.y+r.height/2);const input=page.locator('.blocklyHtmlInput');await input.waitFor({state:'visible'});await input.fill(String(value));await input.press('Enter');await sleep(100);}
async function inputBlock(parent,name){const b=await inspect(parent);assert.ok(b.inputs[name]?.target,`${parent}.${name} has an editable child`);return b.inputs[name].target;}
async function editInput(parent,name,value){const id=await inputBlock(parent,name),b=await inspect(id);await field(id,b.fields.VALUE?'VALUE':b.fields.NUM?'NUM':'TEXT',value);return id;}
async function dragInto(sourceId,parentId,inputName,{statement=false,flyout=false}={}){
  const source=await inspect(sourceId,flyout);assert.ok(source.grab,`No visible body to drag: ${sourceId}`);
  let c=statement?source.previous:source.output;assert.ok(c,'Expected source connection');
  const grip={x:source.grab.x,y:source.grab.y},offset={x:grip.x-c.x,y:grip.y-c.y};
  await page.mouse.move(grip.x,grip.y);await page.mouse.down();
  try{
    await page.mouse.move(grip.x+32,grip.y+22,{steps:4});await sleep(120);
    const destination=(await inspect(parentId)).inputs[inputName];assert.ok(destination,'Expected target socket');
    await page.mouse.move(destination.x+offset.x,destination.y+offset.y,{steps:14});await sleep(180);
  }finally{await page.mouse.up();}
  await sleep(350);
}
async function compile(){await page.locator('#json-editor').click();await page.locator('#json-content').waitFor({state:'visible'});const p=JSON.parse(await page.locator('#json-content').inputValue());await page.locator('.dialog-head button').click();return p;}
async function load(project){if(await page.locator('#dialog').isVisible())await page.locator('.dialog-head button').click();await page.locator('#import-file').setInputFiles({name:'pose-condition-qa.piper.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});await sleep(300);}
async function check(name,fn){try{const detail=await fn();report.checks.push({name,ok:true,...detail});console.log('PASS',name);}catch(e){report.checks.push({name,ok:false,error:String(e),stack:e.stack});process.exitCode=1;console.error('FAIL',name,e.message);await page.screenshot({path:path.join(out,`failure-${name}.png`)}).catch(()=>{});throw e;}}
async function until(fn,label,timeout=10000){const start=Date.now();while(Date.now()-start<timeout){const v=await fn();if(v)return v;await sleep(60);}throw new Error('Timed out: '+label);}
async function choose(id,name,value,screenshot){const b=await inspect(id),f=b.fields[name],option=f?.options?.find(o=>String(o.value)===String(value));assert.ok(option,`${id}.${name} offers ${value}`);const r=f.rect;await page.mouse.click(r.x+r.width/2,r.y+r.height/2);const menu=page.locator('.blocklyDropDownDiv');await menu.waitFor({state:'visible'});if(screenshot){await sleep(350);await page.screenshot({path:path.join(out,screenshot)});}const item=menu.getByText(option.label,{exact:true});await item.scrollIntoViewIfNeeded();const hit=await item.evaluate(element=>{const row=element.closest('[role=menuitem], .blocklyMenuItem')||element;const r=row.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,under=document.elementFromPoint(x,y);return{x,y,owned:row===under||row.contains(under),row:row.textContent,under:under?.textContent};});assert.ok(hit.owned,'Menu item is clipped or obstructed: '+JSON.stringify(hit));await page.mouse.click(hit.x,hit.y);await sleep(180);return option.label;}
async function pickCondition(parent,input,choice,screenshot){const shadow=await inputBlock(parent,input);assert.equal((await inspect(shadow)).type,'p_input_boolean');await choose(shadow,'VALUE',choice,screenshot);return until(async()=>{const id=await inputBlock(parent,input),b=await inspect(id);return b.type!=='p_input_boolean'&&!b.shadow&&b;},'ordinary editable predicate created');}
const number=n=>({shadow:{type:'math_number',fields:{NUM:n}}});
const text=s=>({shadow:{type:'text',fields:{TEXT:s}}});
const b=(type,id,fields={},inputs={},extra={})=>({type,id,fields,inputs,...extra});
const print=(id,value)=>({block:b('p_print',id,{}, {VALUE:text(value)})});
const poses={A:{q:[0,30,-30,0,0,0],gripper:35},B:{q:[12,30,-30,0,0,0],gripper:10},G:{q:[0,30,-30,0,0,0],gripper:70}};
const at=(pose,tolerance=.5)=>({get:'at_pose',pose,tolerance});
const items=[
 b('controls_whileUntil','qa_loop',{MODE:'UNTIL'},{DO:print('keep_loop_body','KEEP_LOOP_BODY')}),
 b('controls_if','qa_if',{}, {DO0:print('keep_if_then','KEEP_IF_THEN'),ELSE:print('keep_if_else','KEEP_IF_ELSE')},{extraState:{hasElse:true}}),
 b('p_wait_until','qa_wait',{}, {TIMEOUT:number(2)}),
];
for(let i=0;i<items.length-1;i++)items[i].next={block:items[i+1]};
const fixture={schema:1,name:'姿态条件浏览器验收',level:3,poses,program:[],workspace:{blocks:{languageVersion:0,blocks:[{type:'p_start',id:'pose_conditions_start',x:470,y:35,next:{block:items[0]}}]}}};
const choiceTypes={POSE_AT:'p_pose_at',JOINT_AT:'p_joint_at',TIME:'p_time_test',AND:'logic_operation',CLEAR:'p_input_boolean'};
const stripConditions=value=>Array.isArray(value)?value.map(stripConditions):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).filter(([key])=>key!=='condition').map(([key,v])=>[key,stripConditions(v)])):value;
async function replace(parent,input,choice,screenshot){
 const child=await inspect(await inputBlock(parent,input));
 await choose(child.type==='p_input_boolean'?child.id:parent,child.type==='p_input_boolean'?'VALUE':'RESELECT_'+input,choice,screenshot);
 if(choiceTypes[choice])await until(async()=>{const next=await inspect(await inputBlock(parent,input));return next.type===choiceTypes[choice]&&next;},`${choice} replacement`);
 return inspect(await inputBlock(parent,input));
}
async function noOrphans(){const blocks=await inspect();assert.deepEqual(blocks.filter(x=>!x.parent&&!x.shadow).map(x=>x.type),['p_start'],'Condition replacement orphaned blocks');}
async function maximizeEditor(){if(!await page.evaluate(()=>document.body.classList.contains('maximize-editor')))await page.locator('#editor-max').click();}
async function ready(){
 await page.waitForFunction(()=>document.querySelector('#connection-text')?.textContent.includes('本地已连接'));
 if(await page.locator('#onboarding-done').isVisible())await page.locator('#onboarding-done').click();
 if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
 await page.locator('#model-loading').waitFor({state:'hidden'});
 moduleUrl=await page.evaluate(()=>performance.getEntriesByType('resource').find(e=>/\/assets\/blockly-[^/]+\.js/.test(e.name))?.name);assert.ok(moduleUrl);
 const state=await page.evaluate(()=>window.__piperQA.getState());assert.equal(state.mode,'sim');assert.ok(!state.real?.connected);
}
function semanticProject(){
 const allPoses=structuredClone(poses);
 for(let i=0;i<6;i++){allPoses['OFF_J'+(i+1)]={q:poses.A.q.map((q,j)=>q+(i===j?2:0)),gripper:35};}
 const branch=(id,condition,yes,no)=>({op:'if',id,condition,then:[{op:'print',value:yes}],else:[{op:'print',value:no}]});
 return {schema:1,name:'姿态条件Mock真假分支',level:3,poses:allPoses,program:[
  {op:'enable'},{op:'speed',value:100},{op:'movej',pose:'A'},{op:'gripper',width:5,effort:.2},
  branch('run_at_a',at('A'),'POSE_TRUE_A','POSE_WRONG_A'),
  branch('run_not_b',at('B'),'POSE_WRONG_B','POSE_FALSE_B'),
  ...[1,2,3,4,5,6].map(j=>branch('run_off_j'+j,at('OFF_J'+j),'POSE_WRONG_J'+j,'POSE_FALSE_J'+j)),
  branch('run_grip_ignored',at('G'),'POSE_GRIPPER_IGNORED','POSE_WRONG_GRIPPER'),
  {op:'movej',pose:'B'},{op:'wait_until',id:'run_wait_b',condition:at('B'),timeout:2},
  branch('run_at_b',at('B'),'POSE_TRUE_B','POSE_WRONG_REACHED_B'),
  branch('run_not_a',at('A'),'POSE_WRONG_REACHED_A','POSE_FALSE_A_AFTER'),
  {op:'print',value:'POSE_DONE'},
 ]};
}
let baseline;
try{
 await page.goto(base+'/?qa=1');await ready();
 const config=await(await page.request.get(base+'/api/config')).json();assert.equal(config.hardware_requested,false);
 report.script_assets=await page.locator('script[src]').evaluateAll(nodes=>nodes.map(n=>n.src));report.blockly_module=moduleUrl;
 await maximizeEditor();await load(fixture);
 await check('pose_condition_in_all_three_levels',async()=>{
  const levels=[];for(const level of ['beginner','standard','advanced']){
   await page.locator('#level').selectOption(level);const category=await page.getByText('条件',{exact:true}).boundingBox();assert.ok(category);await page.mouse.click(category.x+category.width/2,category.y+category.height/2);await sleep(180);
   const entries=await inspect(null,true);const entry=entries.find(x=>x.type==='p_pose_at');assert.ok(entry,`${level} has no pose predicate`);
   const rendered=await inspect(entry.id,true);assert.ok(rendered.text.includes('已移动到姿态'));assert.deepEqual(rendered.outputCheck,['Boolean']);levels.push({level,type:entry.type,text:rendered.text});
  }
  await page.screenshot({path:path.join(out,'condition-category.png')});return{levels};
 });
 await check('real_drag_inserts_editable_pose_predicate',async()=>{
  const source=(await inspect(null,true)).find(x=>x.type==='p_pose_at');await dragInto(source.id,'qa_loop','BOOL',{flyout:true});
  const child=await inspect(await inputBlock('qa_loop','BOOL'));assert.equal(child.type,'p_pose_at');assert.equal(child.shadow,false);assert.deepEqual(child.outputCheck,['Boolean']);
  assert.equal(Number(child.fields.TOL.value),.5);for(const pose of ['A','B','G'])assert.ok(child.fields.POSE.options.some(o=>o.value===pose));
  await choose(child.id,'POSE','A');await page.screenshot({path:path.join(out,'dragged-pose-condition.png')});return{block:child.id,default_tolerance:.5,selected_pose:'A'};
 });
 await check('if_wait_and_occupied_menu_offer_pose_at',async()=>{
  const choices=[];for(const [parent,input] of [['qa_if','IF0'],['qa_wait','CONDITION']]){
   const shadow=await inspect(await inputBlock(parent,input));assert.ok(shadow.fields.VALUE.options.some(o=>o.value==='POSE_AT'&&o.label==='已移动到姿态'));
   const child=await pickCondition(parent,input,'POSE_AT',parent==='qa_if'?'pose-condition-menu.png':undefined);await choose(child.id,'POSE',parent==='qa_if'?'B':'A');choices.push({parent,input,type:child.type});
  }
  const menu=(await inspect('qa_loop')).fields.RESELECT_BOOL;assert.ok(menu.options.some(o=>o.value==='POSE_AT'&&o.label==='已移动到姿态'));
  baseline=await compile();assert.deepEqual(baseline.program.map(n=>n.condition),[at('A'),at('B'),at('A')]);await noOrphans();return{choices,ast:baseline.program.map(n=>n.condition)};
 });
 await check('pose_dropdown_and_tolerance_compile_exact_ast',async()=>{
  const id=await inputBlock('qa_loop','BOOL');await choose(id,'POSE','B');await field(id,'TOL',.25);
  let p=await compile();assert.deepEqual(p.program[0].condition,at('B',.25));assert.deepEqual(stripConditions(p.program),stripConditions(baseline.program));
  await choose(id,'POSE','A');p=await compile();assert.deepEqual(p.program[0].condition,at('A',.25));assert.equal(await inputBlock('qa_loop','BOOL'),id);
  return{switched_without_recreating_block:true,condition:p.program[0].condition};
 });
 await check('switch_condition_away_and_back_preserves_bodies',async()=>{
  const before=await inputBlock('qa_loop','BOOL');const joint=await replace('qa_loop','BOOL','JOINT_AT');assert.equal(joint.type,'p_joint_at');
  const restored=await replace('qa_loop','BOOL','POSE_AT');assert.equal(restored.type,'p_pose_at');await choose(restored.id,'POSE','B');await field(restored.id,'TOL',.75);
  const p=await compile();assert.deepEqual(p.program[0].condition,at('B',.75));assert.deepEqual(stripConditions(p.program),stripConditions(baseline.program));await noOrphans();
  assert.ok(!(await inspect()).some(x=>x.id===before));return{new_block:restored.id,condition:p.program[0].condition,bodies_preserved:true};
 });
 await check('save_refresh_then_edit_pose_condition_again',async()=>{
  const before=await compile();await page.locator('#files').click();await page.locator('#save-server').click();await sleep(250);await page.reload();await ready();await maximizeEditor();
  const after=await compile();assert.deepEqual(after.program,before.program);
  const child=await inspect(await inputBlock('qa_loop','BOOL'));assert.equal(child.type,'p_pose_at');assert.equal(child.shadow,false);assert.equal(child.fields.POSE.value,'B');assert.equal(Number(child.fields.TOL.value),.75);
  await choose(child.id,'POSE','A');await field(child.id,'TOL',.5);await replace('qa_wait','CONDITION','TIME');const restored=await replace('qa_wait','CONDITION','POSE_AT');await choose(restored.id,'POSE','A');
  const final=await compile();assert.deepEqual(final.program[0].condition,at('A'));assert.deepEqual(final.program[2].condition,at('A'));assert.deepEqual(stripConditions(final.program),stripConditions(baseline.program));
  await fs.writeFile(path.join(out,'persisted-project.json'),JSON.stringify(final,null,2));await page.screenshot({path:path.join(out,'refreshed-and-edited.png')});return{program_roundtrip_equal:true,editable_after_refresh:true};
 });
 await check('rename_pose_updates_nested_condition_reference',async()=>{
  const and=await replace('qa_if','IF0','AND');const pose=await replace(and.id,'A','POSE_AT');await choose(pose.id,'POSE','B');await replace(and.id,'B','TRUE');
  let p=await compile();assert.deepEqual(p.program[1].condition,{calc:'and',args:[at('B'),true]});
  if(await page.evaluate(()=>document.body.classList.contains('maximize-editor')))await page.locator('#editor-max').click();
  await page.locator('[data-tab="poses"]').click();await page.locator('[data-pose-action="rename"][data-name="B"]').click();await page.locator('#rename-value').fill('B_renamed');await page.locator('#rename-save').click();await sleep(250);await maximizeEditor();
  p=await compile();assert.ok(p.poses.B_renamed&&!p.poses.B);assert.deepEqual(p.program[1].condition,{calc:'and',args:[at('B_renamed'),true]});
  const operator=await inspect(await inputBlock('qa_if','IF0'));const child=await inspect(await inputBlock(operator.id,'A'));assert.equal(child.type,'p_pose_at');assert.equal(child.fields.POSE.value,'B_renamed');assert.ok(child.fields.POSE.options.some(o=>o.value==='B_renamed'));
  await fs.writeFile(path.join(out,'renamed-project.json'),JSON.stringify(p,null,2));return{nested_reference:p.program[1].condition,selected_pose:child.fields.POSE.value};
 });
 await check('mock_branches_compare_every_joint_and_ignore_gripper',async()=>{
  await load(semanticProject());const p=await compile();const predicates=(await inspect()).filter(x=>x.type==='p_pose_at');assert.equal(predicates.length,12);
  await fs.writeFile(path.join(out,'mock-project.json'),JSON.stringify(p,null,2));events.length=0;await page.locator('#run').click();
  await until(()=>events.some(e=>e.type==='run'&&e.status==='completed'),'pose-condition Mock program completion',30000);
  const logs=events.filter(e=>e.type==='log').map(e=>String(e.msg));const expected=['POSE_TRUE_A','POSE_FALSE_B',...[1,2,3,4,5,6].map(j=>'POSE_FALSE_J'+j),'POSE_GRIPPER_IGNORED','POSE_TRUE_B','POSE_FALSE_A_AFTER','POSE_DONE'];
  for(const message of expected)assert.equal(logs.filter(x=>x===message).length,1,message+' occurs exactly once');assert.ok(!logs.some(x=>x.startsWith('POSE_WRONG')));
  const final=await page.evaluate(()=>window.__piperQA.getState());assert.equal(final.mode,'sim');assert.ok(!final.real?.connected);assert.ok(final.sim.q.every((v,i)=>Math.abs(v-poses.B.q[i])<=.5));
  assert.ok(events.some(e=>e.type==='state'&&Math.abs(e.sim?.gripper-5)<.5),'Mock feedback actually reached a different gripper width');
  await fs.writeFile(path.join(out,'runtime-events.json'),JSON.stringify(events,null,2));
  if(await page.evaluate(()=>document.body.classList.contains('maximize-editor')))await page.locator('#editor-max').click();await page.locator('[data-tab="logs"]').click();await page.screenshot({path:path.join(out,'mock-branch-results.png')});
  return{logs,final_mock_q:final.sim.q,all_six_single_joint_mismatches_false:true,gripper_only_difference_true:true};
 });
 await check('no_js_errors_external_requests_or_hardware_commands',async()=>{
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.external_requests,[]);assert.ok(socketUrls.every(url=>new URL(url).host===new URL(base).host));
  assert.ok(!sent.some(m=>m.mode==='real'||m.type==='enable_real'||m.type==='disable'));
  return{page_errors:0,external_requests:0,hardware_tested:false,socket_urls:socketUrls};
 });
}catch(error){report.failure=String(error);process.exitCode=1;}finally{
 report.pass=!report.failure&&report.checks.every(c=>c.ok);report.finished_at=new Date().toISOString();
 await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));await browser.close();console.log(JSON.stringify({pass:report.pass,checks:report.checks.length,failure:report.failure,report:path.join(out,'report.json')},null,2));
}
