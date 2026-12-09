import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8019';
assert.equal(new URL(base).port,'8019','Only the isolated Mock test service is permitted');
const out=path.join(root,'reports/conditions-ui');await fs.mkdir(out,{recursive:true});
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
  if(!id)return workspaces.flatMap(w=>w.getAllBlocks(false).map(b=>({id:b.id,type:b.type,shadow:b.isShadow()})));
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
async function choose(id,name,value,screenshot){const b=await inspect(id),f=b.fields[name],option=f?.options?.find(o=>String(o.value)===String(value));assert.ok(option,`${id}.${name} offers ${value}`);const r=f.rect;await page.mouse.click(r.x+r.width/2,r.y+r.height/2);const menu=page.locator('.blocklyDropDownDiv');await menu.waitFor({state:'visible'});if(screenshot)await page.screenshot({path:path.join(out,screenshot)});const item=await menu.getByText(option.label,{exact:true}).boundingBox();assert.ok(item);await page.mouse.click(item.x+item.width/2,item.y+item.height/2);await sleep(180);return option.label;}
async function pickCondition(parent,input,choice,screenshot){const shadow=await inputBlock(parent,input);assert.equal((await inspect(shadow)).type,'p_input_boolean');await choose(shadow,'VALUE',choice,screenshot);return until(async()=>{const id=await inputBlock(parent,input),b=await inspect(id);return b.type!=='p_input_boolean'&&!b.shadow&&b;},'ordinary editable predicate created');}
const number=n=>({shadow:{type:'math_number',fields:{NUM:n}}});
function block(type,id,fields={},inputs={},extra={}){return{type,id,fields,inputs,...extra};}
function chain(items){for(let i=0;i<items.length-1;i++)items[i].next={block:items[i+1]};return items[0];}
function project(name,items){return{schema:1,name,level:3,poses:{},program:[],workspace:{blocks:{languageVersion:0,blocks:[{type:'p_start',id:name+'_start',x:470,y:35,next:{block:chain(items)}}]}}};}
const emptyProject=()=>project('机器人条件入口验收',[
  block('controls_whileUntil','qa_loop',{MODE:'UNTIL'}),
  block('controls_if','qa_if',{}, {}, {extraState:{hasElse:true}}),
  block('p_wait_until','qa_wait',{}, {TIMEOUT:number(2)}),
]);
const expectedJoint=(joint,target,tolerance)=>({calc:'<=',args:[{calc:'abs',args:[{calc:'-',args:[{get:'joint',index:joint},target]}]},tolerance]});
function evalStandard(node,q){if(typeof node==='number'||typeof node==='boolean')return node;if(node.get==='joint')return q[node.index-1];const a=node.args.map(x=>evalStandard(x,q));switch(node.calc){case '-':return a[0]-a[1];case 'abs':return Math.abs(a[0]);case '<=':return a[0]<=a[1];case '>=':return a[0]>=a[1];case '<':return a[0]<a[1];case '>':return a[0]>a[1];default:throw new Error('Unexpected non-standard predicate '+JSON.stringify(node));}}
const predicate=(id,target=30,tolerance=.5)=>({block:block('p_joint_at',id,{J:'1',TARGET:target,TOL:tolerance})});
const print=(id,text)=>block('p_print',id,{}, {VALUE:{shadow:{type:'text',fields:{TEXT:text}}}});
const joint=(id,angle)=>block('p_joint',id,{J:'1'},{ANGLE:number(angle)});
const semanticProject=()=>project('条件分支Mock验收',[
  block('p_enable','sem_enable'),block('p_speed','sem_speed',{}, {VALUE:number(100)}),joint('sem_zero',0),
  block('controls_if','sem_if_false',{}, {IF0:predicate('sem_at_false'),DO0:{block:print('sem_wrong1','COND_WRONG_INITIAL_TRUE')},ELSE:{block:print('sem_false_ok','COND_INITIAL_FALSE_OK')}},{extraState:{hasElse:true}}),
  block('p_wait_until','sem_wait',{}, {CONDITION:predicate('sem_wait_zero',0),TIMEOUT:number(2)}),
  print('sem_wait_ok','COND_WAIT_OK'),
  block('controls_whileUntil','sem_until',{MODE:'UNTIL'},{BOOL:predicate('sem_until_at'),DO:{block:chain([print('sem_until_body','COND_UNTIL_BODY'),joint('sem_to_thirty',30)])}}),
  block('controls_if','sem_if_true',{}, {IF0:predicate('sem_at_true'),DO0:{block:print('sem_true_ok','COND_REACHED_TRUE_OK')},ELSE:{block:print('sem_wrong2','COND_WRONG_REACHED_FALSE')}},{extraState:{hasElse:true}}),
  block('controls_whileUntil','sem_while',{MODE:'WHILE'},{BOOL:predicate('sem_while_at'),DO:{block:chain([print('sem_while_body','COND_WHILE_BODY'),joint('sem_back_zero',0)])}}),
  print('sem_done','COND_DONE'),
]);
try{
  await page.goto(base+'/?qa=1');await page.waitForFunction(()=>document.querySelector('#connection-text')?.textContent.includes('本地已连接'));
  if(await page.locator('#onboarding-done').isVisible())await page.locator('#onboarding-done').click();
  if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
  await page.locator('#model-loading').waitFor({state:'hidden'});
  const state=await page.evaluate(()=>window.__piperQA?.getState());assert.equal(state.mode,'sim');assert.ok(!state.real?.connected,'Mock-only acceptance');
  moduleUrl=await page.evaluate(()=>performance.getEntriesByType('resource').find(e=>/\/assets\/blockly-[^/]+\.js/.test(e.name))?.name);assert.ok(moduleUrl);
  report.blockly_module=moduleUrl;report.script_assets=await page.locator('script[src]').evaluateAll(nodes=>nodes.map(n=>n.src));
  await page.locator('#editor-max').click();await load(emptyProject());
  await check('condition_category_and_robot_entries_in_every_level',async()=>{
    const levels=[];for(const level of ['beginner','standard','advanced']){
      await page.locator('#level').selectOption(level);const category=await page.getByText('条件',{exact:true}).boundingBox();assert.ok(category);await page.mouse.click(category.x+category.width/2,category.y+category.height/2);await sleep(200);
      const types=(await inspect(null,true)).map(b=>b.type);
      for(const type of ['p_joint_at','p_joint_test','p_gripper_test','p_tcp_test','p_time_test'])assert.ok(types.includes(type),`${level} lacks ${type}`);
      levels.push({level,condition_types:types.filter(t=>t.startsWith('p_'))});
    }
    await page.screenshot({path:path.join(out,'condition-category.png')});return{levels};
  });
  await check('empty_loop_if_wait_offer_readable_robot_conditions',async()=>{
    const slots=[];for(const [parent,input] of [['qa_loop','BOOL'],['qa_if','IF0'],['qa_wait','CONDITION']]){
      const b=await inspect(await inputBlock(parent,input));assert.equal(b.type,'p_input_boolean');
      const options=b.fields.VALUE.options;assert.ok(options.some(o=>o.value==='JOINT_AT'&&o.label==='关节到达角度'));
      for(const key of ['GRIPPER','TCP','TIME'])assert.ok(options.some(o=>o.value===key));
      slots.push({parent,input,text:b.text,options});
    }return{slots};
  });
  await check('real_flyout_drag_inserts_joint_arrival_predicate',async()=>{
    const source=(await inspect(null,true)).find(b=>b.type==='p_joint_at');assert.ok(source);
    await dragInto(source.id,'qa_loop','BOOL',{flyout:true});
    const b=await inspect(await inputBlock('qa_loop','BOOL'));assert.equal(b.type,'p_joint_at');assert.equal(b.shadow,false);assert.deepEqual(b.outputCheck,['Boolean']);
    assert.equal(Number(b.fields.J.value),1);assert.equal(Number(b.fields.TARGET.value),30);assert.equal(Number(b.fields.TOL.value),.5);
    assert.ok(b.text.includes('到达')&&b.text.includes('允许误差'));
    await page.screenshot({path:path.join(out,'dragged-joint-condition.png')});return{block_id:b.id,rendered_text:b.text,fields:{J:b.fields.J.value,TARGET:b.fields.TARGET.value,TOL:b.fields.TOL.value}};
  });
  await check('slot_menu_creates_editable_if_and_wait_predicates',async()=>{
    const ifBlock=await pickCondition('qa_if','IF0','JOINT_AT','condition-slot-menu.png');
    const waitBlock=await pickCondition('qa_wait','CONDITION','JOINT_AT');
    assert.equal(ifBlock.type,'p_joint_at');assert.equal(waitBlock.type,'p_joint_at');return{if_block:ifBlock.id,wait_block:waitBlock.id,ordinary_blocks:true};
  });
  await check('edited_target_tolerance_compile_to_standard_ast',async()=>{
    const id=await inputBlock('qa_loop','BOOL');await field(id,'TARGET',12.5);await field(id,'TOL',.25);
    await field(await inputBlock('qa_wait','CONDITION'),'TARGET',0);
    const p=await compile();assert.deepEqual(p.program[0].condition,expectedJoint(1,12.5,.25));assert.equal(p.program[0].until,true);
    assert.deepEqual(p.program[1].condition,expectedJoint(1,30,.5));assert.deepEqual(p.program[2].condition,expectedJoint(1,0,.5));
    const samples=[{q:12.25,expected:true},{q:12.5,expected:true},{q:12.75,expected:true},{q:12.249,expected:false},{q:12.751,expected:false}];
    for(const sample of samples)assert.equal(evalStandard(p.program[0].condition,[sample.q,0,0,0,0,0]),sample.expected);
    await fs.writeFile(path.join(out,'edited-conditions-project.json'),JSON.stringify(p,null,2));return{condition:p.program[0].condition,boundary_samples:samples};
  });
  await check('save_reload_preserves_editable_robot_predicates',async()=>{
    const before=await compile();await page.locator('#files').click();await page.locator('#save-server').click();await sleep(250);
    const saved=await(await page.request.get(base+'/api/projects')).json();assert.ok(saved.some(p=>p.name==='机器人条件入口验收'));
    await page.reload();await page.waitForFunction(()=>document.querySelector('#connection-text')?.textContent.includes('本地已连接'));
    if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
    await sleep(250);const after=await compile();assert.deepEqual(after.program,before.program);
    const b=await inspect(await inputBlock('qa_loop','BOOL'));assert.equal(b.type,'p_joint_at');assert.equal(b.shadow,false);assert.equal(Number(b.fields.TARGET.value),12.5);assert.equal(Number(b.fields.TOL.value),.25);
    return{program_roundtrip_equal:true,type:b.type,target:12.5,tolerance:.25};
  });
  await check('gripper_tcp_time_menu_predicates_compile',async()=>{
    if(!await page.evaluate(()=>document.body.classList.contains('maximize-editor')))await page.locator('#editor-max').click();
    await load(emptyProject());
    const gripper=await pickCondition('qa_loop','BOOL','GRIPPER');await field(gripper.id,'TARGET',7.5);
    const tcp=await pickCondition('qa_if','IF0','TCP');await choose(tcp.id,'AXIS','3');await choose(tcp.id,'OP','<=');await field(tcp.id,'TARGET',200);
    const time=await pickCondition('qa_wait','CONDITION','TIME');await field(time.id,'TARGET',.2);
    const p=await compile();assert.deepEqual(p.program[0].condition,{calc:'>=',args:[{get:'gripper'},7.5]});assert.deepEqual(p.program[1].condition,{calc:'<=',args:[{get:'ee',index:3},200]});assert.deepEqual(p.program[2].condition,{calc:'>=',args:[{get:'time'},.2]});
    await page.screenshot({path:path.join(out,'other-robot-conditions.png')});return{conditions:p.program.map(n=>n.condition)};
  });
  await check('mock_if_wait_until_and_while_have_meaningful_semantics',async()=>{
    await load(semanticProject());const p=await compile();
    const loops=p.program.filter(n=>n.op==='while');assert.deepEqual(loops.map(n=>n.until),[true,false]);
    await fs.writeFile(path.join(out,'mock-semantics-project.json'),JSON.stringify(p,null,2));
    events.length=0;await page.locator('#run').click();
    await until(()=>events.some(e=>e.type==='run'&&e.status==='completed'),'Mock program completion',25000);
    const logs=events.filter(e=>e.type==='log').map(e=>String(e.msg));
    for(const text of ['COND_INITIAL_FALSE_OK','COND_WAIT_OK','COND_UNTIL_BODY','COND_REACHED_TRUE_OK','COND_WHILE_BODY','COND_DONE'])assert.equal(logs.filter(msg=>msg===text).length,1,`${text} should occur exactly once`);
    assert.ok(!logs.some(msg=>msg.startsWith('COND_WRONG')));
    const final=await page.evaluate(()=>window.__piperQA.getState());assert.equal(final.mode,'sim');assert.ok(!final.real?.connected);assert.ok(Math.abs(final.sim.q[0])<=.5);
    await fs.writeFile(path.join(out,'mock-runtime-events.json'),JSON.stringify(events,null,2));
    if(await page.evaluate(()=>document.body.classList.contains('maximize-editor')))await page.locator('#editor-max').click();
    await page.locator('[data-tab="logs"]').click();await page.screenshot({path:path.join(out,'mock-branch-results.png')});return{logs,final_mock_j1_deg:final.sim.q[0],until_iterations:1,while_iterations:1};
  });
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.external_requests,[]);
}catch(e){report.failure=String(e);process.exitCode=1;}finally{
  report.pass=!report.failure&&report.checks.every(c=>c.ok);report.finished_at=new Date().toISOString();
  await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));await browser.close();console.log(JSON.stringify({pass:report.pass,checks:report.checks.length,failure:report.failure,report:path.join(out,'report.json')},null,2));
}
