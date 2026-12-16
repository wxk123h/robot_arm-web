import * as B from 'blockly';
import {conditionChoices} from './conditions';

const prompts = {
  p_input_number: '输入数值',
  p_input_value: '输入值',
  p_input_list: '输入列表',
} as const;

// An unfinished field must stay unfinished after opening an existing project.
// A numeric zero here could turn an incomplete motion into an executable one.
for (const [type, prompt] of Object.entries(prompts)) {
  B.defineBlocksWithJsonArray([{
    type, message0: '%1', args0: [{type: 'field_input', name: 'VALUE', text: prompt}],
    output: type === 'p_input_number' ? 'Number' : type === 'p_input_list' ? 'Array' : null,
    colour: '#526370', tooltip: '点击输入，或把值积木拖到这里替换。',
  }]);
}
B.defineBlocksWithJsonArray([{
  type: 'p_input_boolean', message0: '%1', colour: '#52617D', output: 'Boolean',
  args0: [{type:'field_dropdown', name:'VALUE', options:[['选择或拖入判断','UNSET'],...conditionChoices.map(([label,key])=>[label,key]),['恒为真','TRUE'],['恒为假','FALSE']]}],
  extensions:['piper_choose_condition'], tooltip:'选择一个机器人判断，或从“条件”拖入积木。',
}]);

export function readLiteral(block: B.Block) {
  const raw = String(block.getFieldValue('VALUE'));
  const value = raw.trim();
  if (block.type === 'p_input_boolean') {
    if (value === 'TRUE' || value === 'FALSE') return value === 'TRUE';
    throw new Error('请选择判断，例如“关节到达角度”，或从“条件”拖入判断积木。');
  }
  if (!value || value === prompts[block.type as keyof typeof prompts]) {
    throw new Error('还有未填写的参数。点击占位文字输入，或拖入相应类型的值积木。');
  }
  if (block.type === 'p_input_number') {
    const number = Number(value);
    if (!Number.isFinite(number)) throw new Error('数字参数必须是有限数值：' + raw);
    return number;
  }
  if (block.type === 'p_input_list') {
    let list:unknown;
    try { list = JSON.parse(value); } catch { /* Show the same example for invalid JSON and non-list JSON. */ }
    if (!Array.isArray(list)) throw new Error('列表请按 [1,2,3] 格式输入，或拖入列表积木。');
    return list.map(checkLiteral);
  }
  const allowed = block.outputConnection?.targetConnection?.getCheck();
  if (allowed?.includes('String') && allowed.includes('Array')) {
    // Text-or-list sockets (e.g. length) accept numeric-looking text as text.
    if (!value.startsWith('[')) return raw;
    const list = JSON.parse(value);
    if (!Array.isArray(list)) throw new Error('列表请按 [1,2,3] 格式输入。');
    return list.map(checkLiteral);
  }
  // An untyped input accepts ordinary text. Quoted JSON strings preserve numeric-looking text.
  try { return checkLiteral(JSON.parse(value)); } catch { return raw; }
}

function checkLiteral(value:unknown):unknown {
  if (Array.isArray(value)) return value.map(checkLiteral);
  if (typeof value === 'string' || typeof value === 'boolean' ||
      (typeof value === 'number' && Number.isFinite(value))) return value;
  throw new Error('仅支持文字、数字、布尔值和列表。');
}

export function fillValueSockets(block:B.Block) {
  for (const input of block.inputList) {
    const socket = input.connection;
    if (!socket || socket.type !== B.ConnectionType.INPUT_VALUE) continue;
    const fallback = socket.getShadowState()?.type ?? socket.getShadowDom()?.getAttribute('type');
    const checks = socket.getCheck();
    // A mutator can change a socket from String to Array while an old fallback
    // still exists in its serialized state. Keep only a compatible fallback.
    if (fallback && socket.targetBlock()) {
      const output = literalTypes[fallback];
      if (!output || !checks || checks.includes(output)) continue;
    }
    const shadow = shadowFor(checks);
    if (shadow) socket.setShadowState(shadow);
  }
}

const literalTypes:Record<string,string> = {
  math_number:'Number', p_input_number:'Number', logic_boolean:'Boolean',
  p_input_boolean:'Boolean', text:'String', p_input_list:'Array', p_pose_value:'Pose',
};

function shadowFor(check: string[] | null) {
  const typed:Record<string,string> = {Number:'p_input_number', Boolean:'p_input_boolean', Pose:'p_pose_value', String:'text', Array:'p_input_list'};
  if (check?.length === 1) return typed[check[0]] ? {type:typed[check[0]]} : null;
  return {type:'p_input_value'};
}

// Build flyout examples from the installed block's real input checks. Cache only the
// socket descriptors, never a user's field values, variable IDs or pose names.
const templates = new Map<string,Record<string,{shadow:{type:string}}>>();
export function toolboxSockets(type:string) {
  const cached = templates.get(type);
  if (cached) return cached;
  const inputs:Record<string,{shadow:{type:string}}> = {};
  B.Events.disable();
  const workspace = new B.Workspace();
  try {
    const prototype = workspace.newBlock(type);
    for (const input of prototype.inputList) {
      const connection = input.connection;
      if (connection?.type !== B.ConnectionType.INPUT_VALUE) continue;
      const shadow = shadowFor(connection.getCheck());
      if (shadow) inputs[input.name] = {shadow};
    }
  } finally {
    workspace.dispose();
    B.Events.enable();
  }
  templates.set(type, inputs);
  return inputs;
}
// Previously, imported literal parameters were stored as standalone child blocks.
// Preserve their value as an editable fallback so replacing one leaves no orphan.
const frontIndexFields:Record<string,Record<string,string>> = {
  lists_getIndex:{AT:'WHERE'},lists_setIndex:{AT:'WHERE'},lists_getSublist:{AT1:'WHERE1',AT2:'WHERE2'},
};

export function migrateLiteralInputs(state:any) {
  const copy=structuredClone(state);
  const legacyListIndices=copy.listIndexBase!==0;
  delete copy.listIndexBase;

  function zeroBasedIndex(source:any, shadow:boolean) {
    const number=source.type==='math_number'?source.fields?.NUM:source.type==='p_input_number'?source.fields?.VALUE:undefined;
    if ((typeof number==='number'||typeof number==='string'&&number.trim())&&Number.isFinite(Number(number))) {
      const shifted=Number(number)-1;
      return source.type==='math_number'
        ? {...source,fields:{...source.fields,NUM:shifted}}
        : {...source,fields:{...source.fields,VALUE:String(shifted)}};
    }
    if(source.type==='p_input_number')return source;
    // A saved index can be a variable or expression. Subtract one when it is evaluated.
    return {type:'math_arithmetic',fields:{OP:'MINUS'},inputs:{
      A:shadow?{shadow:source}:{block:source},
      B:{shadow:{type:'math_number',fields:{NUM:1}}},
    }};
  }

  function visit(block:any) {
    if (!block) return;
    if(block.type==='p_open'&&block.fields?.FORCE===undefined){
      block.fields={...block.fields,FORCE:.3};
    }
    if(block.type==='p_move_value'){
      const source=block.inputs?.POSE;
      const pose=source?.block??source?.shadow;
      const mode=block.fields?.MODE??'movej';
      if(pose?.type==='p_pose_value'||pose?.type==='p_pose_offset_value'){
        const offset=pose.type==='p_pose_offset_value';
        block.type=offset?'p_offset_pose':mode==='linear_pose'?'p_linear_pose':'p_pose';
        block.fields={POSE:pose.fields?.POSE??'__none__',...(offset?{MODE:mode}:{})};
        block.inputs=offset?pose.inputs:{};
      }
    }
    const orientations:Record<string,string>={p_xyz:'keep',p_pose6:'rpy',p_pose_quat:'quat',p_pose_direction:'tool_z'};
    if(Object.hasOwn(orientations,block.type)){
      block.fields={MODE:'movel',ATT:orientations[block.type]};
      block.type='p_cartesian';
    }
    if(['p_pose','p_linear_pose','p_offset_pose'].includes(block.type)){
      const offset=block.type==='p_offset_pose';
      block.fields={...block.fields,MODE:offset?(block.fields?.MODE??'linear_pose'):block.type==='p_pose'?'movej':'linear_pose',OFFSET:offset?'on':'off'};
      block.type='p_teach';
    }
    for (const [name, entry] of Object.entries(block.inputs ?? {}) as [string,any][]) {
      const child = entry.block;
      if (child && !entry.shadow && ['math_number','text','logic_boolean'].includes(child.type)
          && Object.keys(child).every(k=>['type','fields','id'].includes(k))) {
        entry.shadow = {type:child.type,fields:child.fields};
        delete entry.block;
      } else visit(child);
      if(entry.shadow&&entry.shadow!==child)visit(entry.shadow);
      const where=frontIndexFields[block.type]?.[name];
      if(legacyListIndices&&where&&(block.fields?.[where]??'FROM_START')==='FROM_START'){
        if(entry.block)entry.block=zeroBasedIndex(entry.block,false);
        if(entry.shadow)entry.shadow=zeroBasedIndex(entry.shadow,true);
      }
      // Older projects saved fixed truth values in control-flow slots. Keep
      // the chosen truth value and give that same slot the condition picker.
      const controlSlots:Record<string,RegExp> = {
        controls_if:/^IF[0-9]+$/, controls_whileUntil:/^BOOL$/, p_wait_until:/^CONDITION$/,
        logic_operation:/^[AB]$/, logic_negate:/^BOOL$/,
      };
      if(controlSlots[block.type]?.test(name) && entry.shadow?.type==='logic_boolean'){
        entry.shadow={type:'p_input_boolean',fields:{VALUE:entry.shadow.fields?.BOOL ?? 'TRUE'}};
      }
    }
    visit(block.next?.block);
  }
  if(copy.blocks?.blocks){
    // A detached named-pose value has no executable parent.
    copy.blocks.blocks=copy.blocks.blocks.filter((block:any)=>block.type!=='p_pose_value');
    for(const block of copy.blocks.blocks)visit(block);
  }
  return copy;
}
