import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const base=process.env.PIPER_TEST_URL||'http://127.0.0.1:8015';
assert.equal(new URL(base).port,'8015','Only the isolated Mock test service is permitted');
const out=path.join(root,'reports/slots-ui');await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const context=await browser.newContext({viewport:{width:1600,height:1000}});const page=await context.newPage();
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
  return{id:block.id,type:block.type,shadow:block.isShadow(),rect:rect(svg),grab,
    output:connection(block.outputConnection),previous:connection(block.previousConnection),next:connection(block.nextConnection),
    inputs:Object.fromEntries(block.inputList.filter(i=>i.connection).map(i=>[i.name,{...connection(i.connection),type:i.type,shadowState:i.connection.getShadowState()}])),
    fields:Object.fromEntries(block.inputList.flatMap(i=>i.fieldRow.filter(f=>f.name).map(f=>[f.name,{value:f.getValue(),rect:rect(f.getSvgRoot())}])))};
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
const number=n=>({shadow:{type:'math_number',fields:{NUM:n}}});
const oldNumber=n=>({block:{type:'math_number',fields:{NUM:n}}});
const wait={type:'p_wait',id:'qa_wait',inputs:{SECONDS:oldNumber(.2)}};
const repeat={type:'controls_repeat_ext',id:'qa_repeat',inputs:{TIMES:oldNumber(2)},next:{block:wait}};
const list={type:'p_print',id:'qa_list_print',inputs:{VALUE:{block:{type:'lists_length',id:'qa_length'}}},next:{block:repeat}};
const parking={type:'p_print',id:'qa_parking',inputs:{VALUE:number(7)},next:{block:list}};
const absDonor={type:'p_print',id:'qa_abs_donor',inputs:{VALUE:{...number(8),block:{type:'math_single',id:'qa_abs',fields:{OP:'ABS'},inputs:{NUM:oldNumber(-3)}}}},next:{block:parking}};
const donor={type:'p_print',id:'qa_donor',inputs:{VALUE:{...number(99),block:{type:'math_arithmetic',id:'qa_math',fields:{OP:'ADD'},inputs:{B:oldNumber(2)}}}},next:{block:absDonor}};
const pose={type:'p_pose6',id:'qa_pose',inputs:Object.fromEntries([['Y',0],['Z',300],['RX',0],['RY',0],['RZ',0]].map(([k,v])=>[k,oldNumber(v)])),next:{block:donor}};
const fixture={schema:1,name:'空槽鼠标验收',level:3,poses:{},program:[],workspace:{blocks:{languageVersion:0,blocks:[{type:'p_start',id:'qa_start',x:40,y:30,next:{block:pose}}]}}};
try{
  await page.goto(base);await page.waitForFunction(()=>document.querySelector('#connection-text')?.textContent.includes('本地已连接'));
  if(await page.locator('#onboarding-done').isVisible())await page.locator('#onboarding-done').click();
  if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
  await page.locator('#model-loading').waitFor({state:'hidden'});
  moduleUrl=await page.evaluate(()=>performance.getEntriesByType('resource').find(e=>/\/assets\/blockly-[^/]+\.js/.test(e.name))?.name);assert.ok(moduleUrl);
  report.blockly_module=moduleUrl;report.script_assets=await page.locator('script[src]').evaluateAll(nodes=>nodes.map(n=>n.src));
  await page.locator('#editor-max').click();await load(fixture);
  await check('old_empty_slots_accept_real_keyboard_input',async()=>{
    const x=await inputBlock('qa_pose','X'),a=await inputBlock('qa_math','A'),array=await inputBlock('qa_length','VALUE');
    assert.equal((await inspect(x)).type,'p_input_number');assert.equal((await inspect(a)).type,'p_input_number');
    assert.ok(['p_input_list','p_input_value'].includes((await inspect(array)).type),'The length input accepts both String and Array and may use a generic literal shadow');
    await editInput('qa_pose','X','12.5');await editInput('qa_math','A','8.25');await editInput('qa_length','VALUE','[1,2,3]');
    const p=await compile();assert.equal(p.program[0].xyz[0],12.5);assert.deepEqual(p.program[1].value,{calc:'+',args:[8.25,2]});assert.deepEqual(p.program[4].value,{calc:'length',args:[[1,2,3]]});
    await fs.writeFile(path.join(out,'typed-project.json'),JSON.stringify(p,null,2));await page.screenshot({path:path.join(out,'typed-slots.png')});return{pose_x:p.program[0].xyz[0],math:p.program[1].value,list:p.program[4].value};
  });
  await check('drag_expression_into_pose_socket',async()=>{
    await dragInto('qa_math','qa_pose','X');assert.equal(await inputBlock('qa_pose','X'),'qa_math');
    const p=await compile();assert.deepEqual(p.program[0].xyz[0],{calc:'+',args:[8.25,2]});assert.equal(p.program[1].value,99);
    await page.screenshot({path:path.join(out,'expression-in-pose.png')});return{compiled_x:p.program[0].xyz[0],donor_fallback:p.program[1].value};
  });
  await check('detach_expression_restores_typed_value_and_editability',async()=>{
    await dragInto('qa_math','qa_parking','VALUE');assert.equal(await inputBlock('qa_parking','VALUE'),'qa_math');
    const restored=await inspect(await inputBlock('qa_pose','X'));assert.equal(restored.type,'p_input_number');assert.equal(restored.fields.VALUE.value,'12.5');
    await editInput('qa_pose','X','14.75');const p=await compile();assert.equal(p.program[0].xyz[0],14.75);assert.deepEqual(p.program[3].value,{calc:'+',args:[8.25,2]});
    return{restored:'12.5',edited_and_compiled:p.program[0].xyz[0]};
  });
  await check('arithmetic_operand_accepts_and_releases_nested_expression',async()=>{
    await dragInto('qa_abs','qa_math','A');assert.equal(await inputBlock('qa_math','A'),'qa_abs');let p=await compile();assert.deepEqual(p.program[3].value,{calc:'+',args:[{calc:'abs',args:[-3]},2]});
    await dragInto('qa_abs','qa_abs_donor','VALUE');assert.equal((await inspect(await inputBlock('qa_math','A'))).fields.VALUE.value,'8.25');
    p=await compile();assert.deepEqual(p.program[3].value,{calc:'+',args:[8.25,2]});return{restored_operand:8.25,nested_expression_dragged_with_mouse:true};
  });
  await check('real_statement_drag_nests_action_in_repeat',async()=>{
    await dragInto('qa_wait','qa_repeat','DO',{statement:true});assert.equal(await inputBlock('qa_repeat','DO'),'qa_wait');
    const p=await compile(),loop=p.program.find(n=>n.op==='repeat');assert.equal(loop.count,2);assert.equal(loop.body.length,1);assert.equal(loop.body[0].op,'wait');assert.equal(loop.body[0].seconds,.2);assert.equal(p.program.filter(n=>n.op==='wait').length,0);
    await page.screenshot({path:path.join(out,'nested-action.png')});return{compiled_loop:loop};
  });
  await check('normal_save_reload_preserves_values_and_connections',async()=>{
    const before=await compile();await page.locator('#files').click();await page.locator('#save-server').click();await sleep(300);
    const list=await(await page.request.get(base+'/api/projects')).json();assert.ok(list.some(p=>p.name==='空槽鼠标验收'));
    await page.reload();await page.waitForFunction(()=>document.querySelector('#connection-text')?.textContent.includes('本地已连接'));
    if(await page.locator('#takeover').isVisible()){await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
    await sleep(500);const after=await compile();assert.deepEqual(after.program,before.program);assert.equal((await inspect(await inputBlock('qa_pose','X'))).fields.VALUE.value,'14.75');assert.equal(await inputBlock('qa_repeat','DO'),'qa_wait');
    await fs.writeFile(path.join(out,'final-project.json'),JSON.stringify(after,null,2));return{project:after.name,program_roundtrip_equal:true};
  });
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.external_requests,[]);
}catch(e){report.failure=String(e);process.exitCode=1;}finally{
  report.pass=!report.failure&&report.checks.every(c=>c.ok);report.finished_at=new Date().toISOString();
  await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));await browser.close();console.log(JSON.stringify({pass:report.pass,checks:report.checks.length,failure:report.failure,report:path.join(out,'report.json')},null,2));
}
