import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8019';
assert.equal(new URL(base).port,'8019','Only the isolated Mock test service is permitted');
const out=path.join(root,'reports/reselect-ui');await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const context=await browser.newContext({viewport:{width:1600,height:1000}});const page=await context.newPage();
const events=[];page.on('websocket',socket=>socket.on('framereceived',frame=>{try{events.push(JSON.parse(String(frame.payload)));}catch{}}));
const report={started_at:new Date().toISOString(),url:base,checks:[],errors:[],external_requests:[],hardware_tested:false,
  method:'Normal project import, mouse drag and keyboard entry. Blockly model access is read-only geometry/connection inspection. Compilation is read through the normal JSON editor.'};
page.on('pageerror',e=>report.errors.push(String(e)));
page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
page.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))report.external_requests.push(r.url());});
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
async function load(project){if(await page.locator('#dialog').isVisible())await page.locator('.dialog-head button').click();await page.locator('#import-file').setInputFiles({name:'slots-qa.piper.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});await sleep(300);}
async function check(name,fn){try{const detail=await fn();report.checks.push({name,ok:true,...detail});console.log('PASS',name);}catch(e){report.checks.push({name,ok:false,error:String(e),stack:e.stack});process.exitCode=1;console.error('FAIL',name,e.message);await page.screenshot({path:path.join(out,`failure-${name}.png`)}).catch(()=>{});throw e;}}
async function until(fn,label,timeout=10000){const start=Date.now();while(Date.now()-start<timeout){const v=await fn();if(v)return v;await sleep(60);}throw new Error('Timed out: '+label);}
async function choose(id,name,value,screenshot){const b=await inspect(id),f=b.fields[name],option=f?.options?.find(o=>String(o.value)===String(value));assert.ok(option,`${id}.${name} offers ${value}`);const r=f.rect;await page.mouse.click(r.x+r.width/2,r.y+r.height/2);const menu=page.locator('.blocklyDropDownDiv');await menu.waitFor({state:'visible'});if(screenshot){await sleep(350);await page.screenshot({path:path.join(out,screenshot)});}const item=menu.getByText(option.label,{exact:true});await item.scrollIntoViewIfNeeded();const hit=await item.evaluate(element=>{const row=element.closest('[role=menuitem], .blocklyMenuItem')||element;const r=row.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,under=document.elementFromPoint(x,y);return{x,y,owned:row===under||row.contains(under),row:row.textContent,under:under?.textContent};});assert.ok(hit.owned,'Menu item is clipped or obstructed: '+JSON.stringify(hit));await page.mouse.click(hit.x,hit.y);await sleep(180);return option.label;}
async function pickCondition(parent,input,choice,screenshot){const shadow=await inputBlock(parent,input);assert.equal((await inspect(shadow)).type,'p_input_boolean');await choose(shadow,'VALUE',choice,screenshot);return until(async()=>{const id=await inputBlock(parent,input),b=await inspect(id);return b.type!=='p_input_boolean'&&!b.shadow&&b;},'ordinary editable predicate created');}
const number=n=>({shadow:{type:'math_number',fields:{NUM:n}}});
const text=s=>({shadow:{type:'text',fields:{TEXT:s}}});
const b=(type,id,fields={},inputs={},extra={})=>({type,id,fields,inputs,...extra});
const print=(id,value)=>({block:b('p_print',id,{}, {VALUE:text(value)})});
const joint=(id,target=30,tolerance=.5)=>({block:b('p_joint_at',id,{J:'1',TARGET:target,TOL:tolerance})});
const items=[
 b('controls_whileUntil','qa_loop',{MODE:'WHILE'},{BOOL:joint('old_loop_condition'),DO:print('keep_loop_body','KEEP_LOOP_BODY')}),
 b('controls_if','qa_if',{}, {IF0:joint('old_if_condition'),DO0:print('keep_if_then','KEEP_IF_THEN'),IF1:{block:b('p_time_test','keep_elseif_condition',{TARGET:2})},DO1:print('keep_elseif_body','KEEP_ELSEIF_BODY'),ELSE:print('keep_if_else','KEEP_IF_ELSE')},{extraState:{elseIfCount:1,hasElse:true}}),
 b('p_wait_until','qa_wait',{}, {CONDITION:joint('old_wait_condition'),TIMEOUT:number(3)}),
 b('controls_whileUntil','qa_until',{MODE:'UNTIL'},{BOOL:{block:{type:'logic_boolean',fields:{BOOL:'TRUE'}}},DO:print('keep_until_body','KEEP_UNTIL_BODY')}),
];
for(let i=0;i<items.length-1;i++)items[i].next={block:items[i+1]};
const legacy={schema:1,name:'判断重新选择验收',level:3,poses:{},program:[],workspace:{blocks:{languageVersion:0,blocks:[{type:'p_start',id:'reselect_start',x:70,y:25,next:{block:items[0]}}]}}};
const choiceTypes={JOINT_AT:'p_joint_at',JOINT_TEST:'p_joint_test',GRIPPER:'p_gripper_test',TCP:'p_tcp_test',TIME:'p_time_test',AND:'logic_operation',OR:'logic_operation',NOT:'logic_negate',COMPARE:'logic_compare',CLEAR:'p_input_boolean'};
let baseline,beforeIfRest,gripperId,timeId;
function stripConditions(value){if(Array.isArray(value))return value.map(stripConditions);if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).filter(([k])=>k!=='condition').map(([k,v])=>[k,stripConditions(v)]));return value;}
async function noOrphans(){const blocks=await inspect();const tops=blocks.filter(x=>!x.parent&&!x.shadow);assert.deepEqual(tops.map(x=>x.type),['p_start'],'Replacement left an orphan condition or disconnected action stack');return blocks.length;}
async function sameBodies(){const p=await compile();assert.deepEqual(stripConditions(p.program),stripConditions(baseline.program),'An action body, branch or loop mode changed');assert.deepEqual(p.program[1].else,beforeIfRest,'Changing IF0 damaged elseif/else');await noOrphans();return p;}
async function replace(parent,input,choice,screenshot){
 const child=await inspect(await inputBlock(parent,input));
 if(child.type==='p_input_boolean')await choose(child.id,'VALUE',choice,screenshot);
 else await choose(parent,'RESELECT_'+input,choice,screenshot);
 if(choiceTypes[choice])await until(async()=>{const next=await inspect(await inputBlock(parent,input));return next.type===choiceTypes[choice]&&next;},`${choice} replacement`);
 await sleep(150);return inspect(await inputBlock(parent,input));
}
async function shortcut(key){const rect=await page.locator('#blockly').boundingBox();await page.mouse.click(rect.x+rect.width-90,rect.y+70);await page.keyboard.press(key);await sleep(350);}
try{
 await page.goto(base+'/?qa=1');await page.waitForFunction(()=>document.querySelector('#connection-text')?.textContent.includes('本地已连接'));
 if(await page.locator('#onboarding-done').isVisible())await page.locator('#onboarding-done').click();
 if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
 await page.locator('#model-loading').waitFor({state:'hidden'});
 const state=await page.evaluate(()=>window.__piperQA.getState());assert.equal(state.mode,'sim');assert.ok(!state.real?.connected);
 moduleUrl=await page.evaluate(()=>performance.getEntriesByType('resource').find(e=>/\/assets\/blockly-[^/]+\.js/.test(e.name))?.name);assert.ok(moduleUrl);
 report.script_assets=await page.locator('script[src]').evaluateAll(nodes=>nodes.map(n=>n.src));report.blockly_module=moduleUrl;
 await page.locator('#editor-max').click();await load(legacy);baseline=await compile();beforeIfRest=structuredClone(baseline.program[1].else);
 await check('legacy_occupied_conditions_expose_reselect_menus',async()=>{
  const menus=[];for(const [parent,input] of [['qa_loop','BOOL'],['qa_if','IF0'],['qa_wait','CONDITION']]){
   const field=(await inspect(parent)).fields['RESELECT_'+input];assert.ok(field?.rect?.width>0,`${parent} lacks a visible reselect menu`);
   for(const choice of ['JOINT_AT','GRIPPER','TCP','TIME','JOINT_TEST','AND','OR','NOT','COMPARE','CLEAR','TRUE','FALSE'])assert.ok(field.options.some(o=>o.value===choice),`${parent} lacks ${choice}`);
   menus.push({parent,input,options:field.options});
  }await noOrphans();return{menus,legacy_workspace_had_no_reselect_fields:true};
 });
 await check('edited_joint_can_change_to_gripper_then_time',async()=>{
  const old=await inputBlock('qa_loop','BOOL');await field(old,'TARGET',12.5);await field(old,'TOL',.25);
  const gripper=await replace('qa_loop','BOOL','GRIPPER','occupied-slot-reselect-menu.png');gripperId=gripper.id;await field(gripper.id,'TARGET',7.5);
  let p=await sameBodies();assert.deepEqual(p.program[0].condition,{calc:'>=',args:[{get:'gripper'},7.5]});
  const time=await replace('qa_loop','BOOL','TIME');timeId=time.id;p=await sameBodies();assert.deepEqual(p.program[0].condition,{calc:'>=',args:[{get:'time'},1]});
  assert.ok(!(await inspect()).some(x=>x.id===old||x.id===gripperId));return{edited_joint:{target:12.5,tolerance:.25},gripper_target:7.5,current_type:time.type};
 });
 await check('single_ctrl_z_and_redo_restore_whole_replacement',async()=>{
  await shortcut('Control+z');let current=await inspect(await inputBlock('qa_loop','BOOL'));assert.equal(current.type,'p_gripper_test');assert.equal(Number(current.fields.TARGET.value),7.5);await sameBodies();
  await shortcut('Control+Shift+z');current=await inspect(await inputBlock('qa_loop','BOOL'));assert.equal(current.type,'p_time_test');assert.equal(Number(current.fields.TARGET.value),1);await sameBodies();
  return{undo_restored_type:'p_gripper_test',undo_restored_target:7.5,redo_restored_type:current.type};
 });
 await check('clear_restores_empty_picker_and_can_select_again',async()=>{
  const previous=await inputBlock('qa_loop','BOOL');const empty=await replace('qa_loop','BOOL','CLEAR');assert.equal(empty.type,'p_input_boolean');assert.equal(empty.fields.VALUE.value,'UNSET');
  assert.ok(!(await inspect()).some(x=>x.id===previous));await noOrphans();
  const next=await replace('qa_loop','BOOL','JOINT_AT');assert.equal(next.type,'p_joint_at');assert.equal(next.shadow,false);await sameBodies();return{clear_value:'UNSET',reselected_type:next.type};
 });
 await check('if_wait_and_legacy_until_can_change_locally',async()=>{
  const ifBefore=await inputBlock('qa_if','IF0');await replace('qa_if','IF0','TCP');await field(await inputBlock('qa_if','IF0'),'TARGET',200);
  await replace('qa_wait','CONDITION','FALSE');let p=await sameBodies();assert.equal(p.program[2].condition,false);
  await replace('qa_wait','CONDITION','TRUE');p=await sameBodies();assert.equal(p.program[2].condition,true);
  const until=await replace('qa_until','BOOL','JOINT_TEST');assert.equal(until.type,'p_joint_test');p=await sameBodies();assert.equal(p.program[3].until,true);
  assert.ok(!(await inspect()).some(x=>x.id===ifBefore));return{if_type:'p_tcp_test',wait_condition:true,until_type:until.type,elseif_and_else_preserved:true};
 });
 await check('nested_local_reselect_and_and_or_preserve_siblings',async()=>{
  let op=await replace('qa_loop','BOOL','AND');await replace(op.id,'A','JOINT_AT');await field(await inputBlock(op.id,'A'),'TARGET',10);
  await replace(op.id,'B','TIME');await field(await inputBlock(op.id,'B'),'TARGET',2.5);
  const sibling=await inputBlock(op.id,'B'),before=(await sameBodies()).program[0].condition.args[1];
  await replace(op.id,'A','GRIPPER');await field(await inputBlock(op.id,'A'),'TARGET',4.5);
  let p=await sameBodies();assert.equal(await inputBlock(op.id,'B'),sibling);assert.deepEqual(p.program[0].condition.args[1],before);
  const children=p.program[0].condition.args;
  op=await replace('qa_loop','BOOL','OR');p=await sameBodies();assert.equal(p.program[0].condition.calc,'or');assert.deepEqual(p.program[0].condition.args,children);
  op=await replace('qa_loop','BOOL','AND');p=await sameBodies();assert.equal(p.program[0].condition.calc,'and');assert.deepEqual(p.program[0].condition.args,children);
  await page.screenshot({path:path.join(out,'nested-local-replacement.png')});return{condition:p.program[0].condition,unaffected_sibling_id:sibling};
 });
 await check('not_and_comparison_can_replace_prior_predicate',async()=>{
  const not=await replace('qa_wait','CONDITION','NOT');await replace(not.id,'BOOL','TIME');await field(await inputBlock(not.id,'BOOL'),'TARGET',.5);
  let p=await sameBodies();assert.deepEqual(p.program[2].condition,{calc:'not',args:[{calc:'>=',args:[{get:'time'},.5]}]});
  const compare=await replace('qa_wait','CONDITION','COMPARE');await editInput(compare.id,'A','1');await editInput(compare.id,'B','2');
  p=await sameBodies();assert.deepEqual(p.program[2].condition,{calc:'==',args:[1,2]});return{comparison:p.program[2].condition};
 });
 await check('save_refresh_recreates_menus_without_serializing_commands',async()=>{
  const before=await sameBodies();await page.locator('#files').click();await page.locator('#save-server').click();await sleep(300);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('piper-blocks-project-v1')));
  assert.ok(!JSON.stringify(saved.workspace).includes('RESELECT_'),'Transient menu command fields were serialized');
  await page.reload();await page.waitForFunction(()=>document.querySelector('#connection-text')?.textContent.includes('本地已连接'));
  if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
  await page.locator('#editor-max').click();await sleep(250);
  const after=await sameBodies();assert.deepEqual(after.program,before.program);
  const reselected=await replace('qa_if','IF0','JOINT_TEST');assert.equal(reselected.type,'p_joint_test');const final=await sameBodies();
  await fs.writeFile(path.join(out,'final-project.json'),JSON.stringify(final,null,2));await page.screenshot({path:path.join(out,'persisted-and-reselected.png')});
  return{program_roundtrip_equal:true,reselect_fields_serialized:false,post_refresh_reselect_type:reselected.type};
 });
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.external_requests,[]);
}catch(e){report.failure=String(e);process.exitCode=1;}finally{
 report.pass=!report.failure&&report.checks.every(c=>c.ok);report.finished_at=new Date().toISOString();
 await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));await browser.close();console.log(JSON.stringify({pass:report.pass,checks:report.checks.length,failure:report.failure,report:path.join(out,'report.json')},null,2));
}
