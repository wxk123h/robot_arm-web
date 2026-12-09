import * as B from 'blockly';
import {Editor, expression} from '../src/blocks.ts';

const poses = {A:{q:[0,30,-30,0,0,0],gripper:35},B:{q:[5,35,-35,0,0,0],gripper:20}};
const editor = new Editor(document.querySelector('#editor'),()=>Object.keys(poses));
const ws = editor.workspace;
// Blockly 12 dispatches queued events after animation frames. A pair of 0 ms
// timers can race mutation/field events; settle through actual render turns.
const settle = async()=>{for(let i=0;i<2;i++){await new Promise(r=>requestAnimationFrame(r));await new Promise(r=>setTimeout(r,0));}};
const clone = x=>structuredClone(x);
const fail = (condition,message)=>{if(!condition)throw new Error(message);};
const equal = (a,b,message)=>fail(JSON.stringify(a)===JSON.stringify(b),`${message}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`);
const baseProject = ()=>({schema:1,name:'输入矩阵',poses:clone(poses),program:[],functions:{matrixAction:{args:['a','b'],body:[]},matrixValue:{args:['a','b'],body:[],return:0}}});
const preservedDefaults={p_speed:{VALUE:30},p_wait:{SECONDS:1},p_wait_until:{TIMEOUT:10},p_print:{VALUE:'完成'},p_joint:{ANGLE:30},p_relative:{ANGLE:10},p_movej:{Q1:0,Q2:30,Q3:-30,Q4:0,Q5:0,Q6:0},p_direction:{DIST:10},p_xyz:{X:250,Y:0,Z:300},p_shift:{X:10,Y:0,Z:0},p_rotate:{ANGLE:5},p_offset_pose:{X:0,Y:0,Z:10},p_gripper:{WIDTH:35,EFFORT:.3},p_pose_offset_value:{X:0,Y:0,Z:10},controls_repeat_ext:{TIMES:2},controls_for:{FROM:1,TO:9,BY:1}};
const normalize = x=>Array.isArray(x)?x.map(normalize):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().filter(k=>!['id','workspace'].includes(k)).map(k=>[k,normalize(x[k])])):x;
let result;
async function check(name,body,metadata={}){
 const row={name,...metadata};
 try{Object.assign(row,await body()||{});row.ok=true;}catch(error){row.ok=false;row.error=String(error);row.stack=error?.stack;console.warn('MATRIX_FAIL',name,String(error));}
 result.checks.push(row);return row;
}
async function reset(){editor.load(baseProject());ws.getVariable('矩阵变量')||ws.createVariable('矩阵变量');await settle();}
async function append(spec){
 let b;
 if(spec.xml)b=B.Xml.domToBlock(B.utils.xml.textToDom(spec.xml),ws);
 else{const state=clone(spec);delete state.kind;b=B.serialization.blocks.append(state,ws);}
 await settle();return b;
}
async function mutate(block,state){
 const old=B.Xml.domToText(block.mutationToDom?.()||B.utils.xml.createElement('mutation'));
 block.loadExtraState(state);
 const next=B.Xml.domToText(block.mutationToDom?.()||B.utils.xml.createElement('mutation'));
 B.Events.fire(new B.Events.BlockChange(block,'mutation',null,old,next));
 block.render();await settle();
}
function outputType(connection){const c=connection.getCheck();if(c?.includes('Pose'))return 'Pose';if(c?.includes('Number'))return 'Number';if(c?.includes('Boolean'))return 'Boolean';if(c?.includes('Array'))return 'Array';if(c?.includes('String'))return 'String';return 'Any';}
function literalEdit(block){
 switch(block.type){
  case 'p_input_number':block.setFieldValue('12.5','VALUE');return 12.5;
  case 'math_number':block.setFieldValue('12.5','NUM');return 12.5;
  case 'p_input_boolean':block.setFieldValue('FALSE','VALUE');return false;
  case 'logic_boolean':block.setFieldValue('FALSE','BOOL');return false;
  case 'p_input_list':block.setFieldValue('[1,true,"矩阵"]','VALUE');return [1,true,'矩阵'];
  case 'p_input_value':block.setFieldValue('matrix text','VALUE');return 'matrix text';
  case 'text':block.setFieldValue('matrix text','TEXT');return 'matrix text';
  case 'p_pose_value':block.setFieldValue('B','POSE');return {pose_ref:'B'};
  default:throw new Error('Unknown editable shadow '+block.type);
 }
}
async function fillShadows(block){
 for(const child of block.getDescendants(false))if(child.isShadow())literalEdit(child);
 await settle();
}
async function replacement(type){
 const blocks={Number:'math_arithmetic',Boolean:'logic_compare',Array:'lists_create_with',String:'text',Pose:'p_pose_offset_value',Any:'variables_get'};
 const b=editor.newBlock(blocks[type]);await settle();
 if(type==='Any')b.setFieldValue(ws.getVariable('矩阵变量').getId(),'VAR');
 await fillShadows(b);return b;
}
function inspectStructural(block){
 const entries=[];
 for(const input of block.inputList){
  const c=input.connection;if(!c||c.type===B.ConnectionType.INPUT_VALUE)continue;
  fail(!c.getShadowState()&&!c.getShadowDom(),`${block.type}.${input.name}: statement must not have shadow`);
  fail(!c.targetBlock()||!c.targetBlock().isShadow(),`${block.type}.${input.name}: statement contains value shadow`);
  entries.push(input.name);
 }
 if(block.nextConnection)fail(!block.nextConnection.getShadowState()&&!block.nextConnection.getShadowDom(),`${block.type}.next: must not have shadow`);
 return entries;
}
async function testSocket(block,name){
 const connection=block.getInput(name)?.connection;
 fail(connection?.type===B.ConnectionType.INPUT_VALUE,`${block.type}.${name} disappeared`);
 const initial=connection.targetBlock();
 const diagnostic=()=>JSON.stringify({check:connection.getCheck(),shadowState:connection.getShadowState(),targetType:connection.targetBlock()?.type,fields:Object.fromEntries(block.inputList.flatMap(i=>i.fieldRow.filter(f=>f.name).map(f=>[f.name,f.getValue()])))});
 fail(initial,`${block.type}.${name}: empty value socket ${diagnostic()}`);
 fail(initial.isShadow(),`${block.type}.${name}: initial editable value is not a shadow (${initial.type})`);
 fail(connection.getShadowState()||connection.getShadowDom(),`${block.type}.${name}: no restore state`);
 let unfilledRejected=false;
 if(initial.type.startsWith('p_input_')||(initial.type==='p_pose_value'&&initial.getFieldValue('POSE')==='__none__')){
  try{expression(initial);}catch{unfilledRejected=true;}
  fail(unfilledRejected,'unfilled editable field compiled as a value: '+diagnostic());
 }
 const expected=literalEdit(initial);await settle();equal(expression(initial),expected,'typed literal expression');
 const fallback=expression(initial);const kind=outputType(connection);
 const compatible=await replacement(kind);
 fail(ws.connectionChecker.doTypeChecks(connection,compatible.outputConnection),'compatible block rejected by type checker');
 connection.connect(compatible.outputConnection);await settle();
 fail(connection.targetBlock()===compatible,'compatible replacement did not connect');
 fail(!ws.getBlockById(initial.id),'displaced shadow became an orphan instead of being disposed');
 compatible.outputConnection.disconnect();await settle();
 const restored=connection.targetBlock();fail(restored?.isShadow(),'removing compatible block did not restore editable shadow');
 equal(expression(restored),fallback,'restored literal value changed');compatible.dispose(false);await settle();
 let wrong='not-applicable: untyped accepts all output types';
 const checks=connection.getCheck();
 if(checks?.length){
  const wrongType=checks.includes('Boolean')?'math_number':'logic_boolean';
  const bad=editor.newBlock(wrongType);await settle();
  if(ws.connectionChecker.doTypeChecks(connection,bad.outputConnection)){
   bad.dispose(false);throw new Error(`${block.type}.${name}: wrong ${wrongType} accepted for ${checks}`);
  }
  try{connection.connect(bad.outputConnection);}catch{/* Rejection is expected. */}
  fail(connection.targetBlock()!==bad,'wrong-type value actually connected');bad.dispose(false);wrong=wrongType+' rejected';
 }
 return {input:name,check:checks,initial_shadow:initial.type,manual_value:fallback,replacement:compatible.type,restored:true,wrong_type:wrong,unfilled_rejected:unfilledRejected};
}
async function compileSubject(block){
 if(block.outputConnection){
  const print=editor.newBlock('p_print');await settle();print.getInput('VALUE').connection.connect(block.outputConnection);
  ws.getTopBlocks(false).find(b=>b.type==='p_start').nextConnection.connect(print.previousConnection);
 }else if(block.previousConnection){ws.getTopBlocks(false).find(b=>b.type==='p_start').nextConnection.connect(block.previousConnection);}
 await settle();return editor.compile(baseProject());
}
async function testBlock(spec,label,configure){
 await reset();const b=await append(spec);const defaults=[];
 if(!spec.xml)for(const [name,expected] of Object.entries(preservedDefaults[b.type]||{}))if(spec.inputs?.[name]?.shadow){
  equal(expression(b.getInputTargetBlock(name)),expected,'original toolbox default changed');defaults.push(name);
 }
 const expectation=configure?await configure(b):null;
 let poseUnsetRejected=false;
 if(['p_pose_value','p_pose_at'].includes(b.type)&&b.getFieldValue('POSE')==='__none__'){
  try{expression(b);}catch{poseUnsetRejected=true;}
  fail(poseUnsetRejected,'unselected pose compiled');
  if(!expectation?.unselectedPose)b.setFieldValue(b.type==='p_pose_at'?'A':'B','POSE');
 }
 const slots=[];const values=b.inputList.filter(i=>i.connection?.type===B.ConnectionType.INPUT_VALUE).map(i=>i.name);
 const structural=inspectStructural(b);
 for(const name of values)slots.push(await testSocket(b,name));
 // Check that value outputs also cannot enter statement or next connections.
 const probe=editor.newBlock('math_number');await settle();
 for(const c of [...b.inputList.map(i=>i.connection).filter(c=>c?.type===B.ConnectionType.NEXT_STATEMENT),b.nextConnection].filter(Boolean))
  fail(!ws.connectionChecker.canConnect(c,probe.outputConnection,false),'value output accepted into statement/next');
 probe.dispose(false);await fillShadows(b);
 if(expectation?.unselectedPose){let rejected=false;try{await compileSubject(b);}catch(e){rejected=String(e).includes('姿态');}fail(rejected,'unselected pose not rejected by compiler');}
 else await compileSubject(b);
 return {block:b.type,label,value_socket_count:slots.length,slots,statement_inputs:structural,next_unfilled:!!b.nextConnection,preserved_defaults:defaults,unselected_pose_rejected:poseUnsetRejected};
}
function specification(entry){
 if(entry instanceof Element)return entry.tagName.toLowerCase()==='block'?{xml:B.Xml.domToText(entry),type:entry.getAttribute('type')}:null;
 return entry?.kind==='block'||entry?.type?clone(entry):null;
}
async function inventory(){
 const specs=new Map();
 for(const level of ['beginner','standard','advanced']){
  await reset();editor.setLevel(level);await settle();const categories=[];
  for(const item of ws.getToolbox().getToolboxItems()){
   if(!item.getContents)continue;
   const content=item.getContents();const entries=typeof content==='string'?ws.getToolboxCategoryCallback(content)?.(ws):content;
   const definitions=(entries||[]).map(specification).filter(Boolean);
   const types=definitions.map(x=>x.type);categories.push({name:item.getName(),types,custom:typeof content==='string'?content:null});
   for(const spec of definitions){specs.set(spec.type,spec);result.inventory.instances.push({level,category:item.getName(),spec});}
   await check(`flyout:${level}:${item.getName()}`,async()=>{
    ws.getToolbox().setSelectedItem(item);await settle();const fly=ws.getFlyout().getWorkspace();
    const roots=fly.getTopBlocks(false);fail(roots.length>0||types.length===0,'flyout did not create any blocks');
    const empty=[];for(const b of roots)for(const i of b.inputList)if(i.connection?.type===B.ConnectionType.INPUT_VALUE&&!i.connection.targetBlock())empty.push(b.type+'.'+i.name);
    fail(empty.length===0,'empty flyout value sockets: '+empty.join(','));
    return {types:roots.map(b=>b.type),value_sockets:roots.reduce((n,b)=>n+b.inputList.filter(i=>i.connection?.type===B.ConnectionType.INPUT_VALUE).length,0)};
   });
  }
  result.inventory.levels.push({level,categories,types:[...new Set(categories.flatMap(c=>c.types))].sort()});
 }
 return specs;
}
async function mutations(){
 for(const count of [0,1,5,2])await check(`mutation:lists_create_with:${count}`,()=>testBlock({type:'lists_create_with'},`items=${count}`,b=>mutate(b,{itemCount:count})));
 for(const state of [{elseIfCount:0,hasElse:true},{elseIfCount:3,hasElse:true},{elseIfCount:1,hasElse:false}])
  await check('mutation:controls_if:'+JSON.stringify(state),()=>testBlock({type:'controls_if'},JSON.stringify(state),b=>mutate(b,state)));
 for(const type of ['procedures_callnoreturn','procedures_callreturn'])for(const count of [0,1,4])
  await check(`mutation:${type}:params=${count}`,()=>testBlock({type,extraState:{name:type==='procedures_callreturn'?'matrixValue':'matrixAction',params:['a','b']}},'params='+count,async b=>{
   const def=ws.getTopBlocks(false).find(x=>x.type===(type==='procedures_callreturn'?'procedures_defreturn':'procedures_defnoreturn'));
   await mutate(def,{params:Array.from({length:count},(_,i)=>({name:'arg'+i}))});
   // Blockly's procedure mutation updates existing callers and emits its own event.
   fail(b.inputList.filter(i=>i.name.startsWith('ARG')).length===count,'call arguments did not follow definition mutation');
  }));
}
async function fieldVariants(specs){
 for(const [type,spec] of specs){
  await reset();const block=await append(spec);const fields=[];
  for(const input of block.inputList)for(const f of input.fieldRow){
   if(!f.name||!(f instanceof B.FieldDropdown)||f instanceof B.FieldVariable)continue;
   const options=f.getOptions(false).filter(x=>typeof x[1]==='string');fields.push({name:f.name,values:options.map(x=>x[1])});
  }
  let variants=[{}];for(const f of fields)variants=variants.flatMap(row=>f.values.map(value=>({...row,[f.name]:value})));
  for(const values of variants){
   if(!Object.keys(values).length)continue;
   await check(`fields:${type}:${JSON.stringify(values)}`,()=>testBlock(spec,JSON.stringify(values),async b=>{
    for(const [name,value] of Object.entries(values))b.setFieldValue(value,name);await settle();
    for(const [name,value] of Object.entries(values))equal(b.getFieldValue(name),value,'field roundtrip');
    return {unselectedPose:['p_pose_value','p_pose_at'].includes(type)&&values.POSE==='__none__'};
   }),{fields:values});
  }
 }
}
async function legacyImports(){
 for(const [type,field,value] of [['math_number','NUM',42],['logic_boolean','BOOL','TRUE'],['text','TEXT','旧工程文字']])await check('legacy_literal:'+type,async()=>{
  const project=baseProject();project.functions={};project.workspace={blocks:{languageVersion:0,blocks:[{type:'p_start',id:'legacy-start',next:{block:{type:'p_print',id:'legacy-parent',inputs:{VALUE:{block:{type,id:'legacy-child',fields:{[field]:value}}}}}}}]}};
  editor.load(project);await settle();const parent=ws.getBlockById('legacy-parent');const child=parent.getInputTargetBlock('VALUE');
  fail(child.isShadow(),'legacy literal was not migrated to replaceable shadow');equal(child.getFieldValue(field),value,'legacy value changed');
  const expected=expression(child),replacement=editor.newBlock('p_sensor');await settle();parent.getInput('VALUE').connection.connect(replacement.outputConnection);await settle();
  fail(ws.getTopBlocks(false).length===1,'replacing imported constant left an orphan');editor.compile(project);
  replacement.outputConnection.disconnect();replacement.dispose(false);await settle();equal(expression(parent.getInputTargetBlock('VALUE')),expected,'legacy fallback not restored');editor.compile(project);
  return {type,value,replace_and_restore:true};
 });
}
async function examples(projects){
 for(const {file,project} of projects)await check('example_roundtrip:'+file,async()=>{
  editor.load(project);await settle();const once=editor.compile(project);const state=editor.serialize();
  editor.load({...once,workspace:state});await settle();const twice=editor.compile(once);
  equal(normalize(twice.program),normalize(once.program),'serialized program changed');equal(normalize(twice.functions),normalize(once.functions),'serialized functions changed');
  const astOnly=clone(once);delete astOnly.workspace;editor.load(astOnly);await settle();const third=editor.compile(astOnly);
  equal(normalize(third.program),normalize(once.program),'AST reimport changed program');equal(normalize(third.functions),normalize(once.functions),'AST reimport changed functions');
  const holes=[];for(const b of ws.getAllBlocks(false))for(const i of b.inputList)if(i.connection?.type===B.ConnectionType.INPUT_VALUE&&!i.connection.targetBlock())holes.push(b.type+'.'+i.name);
  fail(!holes.length,'example contains empty sockets: '+holes.join(','));
  return {file,program_statements:once.program.length,workspace_and_ast_roundtrip:true};
 });
}
window.slotMatrix={editor,Blockly:B,ready:true,run:async projects=>{
 result={scope:'Real Editor + Blockly 12 WorkspaceSvg and production compiler; fixture only, no backend or hardware',checks:[],inventory:{levels:[],instances:[]}};
 const specs=await inventory();console.log('MATRIX_PROGRESS inventory',specs.size);
 for(const item of result.inventory.instances)await check(`toolbox:${item.level}:${item.category}:${item.spec.type}`,()=>testBlock(item.spec,item.level));
 await check('project:p_start',async()=>{await reset();const b=ws.getTopBlocks(false).find(b=>b.type==='p_start');inspectStructural(b);return {block:'p_start',value_socket_count:0};});
 console.log('MATRIX_PROGRESS toolbox done');await mutations();console.log('MATRIX_PROGRESS mutations done');
 await fieldVariants(specs);console.log('MATRIX_PROGRESS fields done');await legacyImports();await examples(projects);
 result.counts={checks:result.checks.length,passed:result.checks.filter(x=>x.ok).length,failed:result.checks.filter(x=>!x.ok).length,unique_toolbox_types:specs.size,
  tested_value_socket_cases:result.checks.reduce((n,x)=>n+(x.value_socket_count||0),0),examples:result.checks.filter(x=>x.name.startsWith('example_roundtrip:')).length};
 result.pass=result.counts.failed===0;return result;
}};
