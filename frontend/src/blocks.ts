import {attachFunctionFold} from './function_fold';
import * as B from 'blockly';
import 'blockly/blocks';
import {fillValueSockets, migrateLiteralInputs, readLiteral, toolboxSockets} from './editable_inputs';
import type {EffortUnit} from './types';
import {conditionChoices,compilePredicate,identifyPredicate,syncConditionMenus,setConditionPoseNames,configureConditionJoints} from './conditions';
import * as Zh from 'blockly/msg/zh-hans';
import type {Instruction,Project} from './types';
import {BlockSelection} from './block-selection';
B.setLocale(Zh as unknown as Record<string,string>);
Object.assign(B.Msg,{
 CONTROLS_WHILEUNTIL_OPERATOR_WHILE:'当条件成立时重复',
 CONTROLS_WHILEUNTIL_OPERATOR_UNTIL:'重复直到条件成立',
 CONTROLS_REPEAT_INPUT_DO:'每轮执行',
 CONTROLS_WHILEUNTIL_INPUT_DO:'每轮执行',
 CONTROLS_IF_MSG_THEN:'成立时执行',
 CONTROLS_FOR_INPUT_DO:'每轮执行',
 CONTROLS_WHILEUNTIL_TOOLTIP_WHILE:'每轮开始先判断。条件成立才执行，开始时不成立则一次也不执行。',
 CONTROLS_WHILEUNTIL_TOOLTIP_UNTIL:'每轮开始先判断。条件尚未成立才执行，成立后退出。',
 MATH_NUMBER_TOOLTIP:'一个可修改的数字。可以接到角度、速度、等待时间或算式的数字输入口。',
 TEXT_TEXT_TOOLTIP:'引号内是文字。可以接到「打印」，在日志中显示这段文字。',
 LISTS_CREATE_WITH_INPUT_WITH:'把这些值排成一个列表',
 LISTS_CREATE_WITH_TOOLTIP:'按从上到下的顺序收集数据。例如 10、20、30 排成 [10, 20, 30]。点齿轮可增减项。',
 LISTS_CREATE_WITH_CONTAINER_TITLE_ADD:'列表中的项',
 LISTS_CREATE_WITH_ITEM_TITLE:'一项',
 LISTS_LENGTH_TITLE:'%1 有几项',
 LISTS_LENGTH_TOOLTIP:'数出列表中的项数。例如 [10, 20, 30] 有 3 项。接到数字输入口或「打印」查看结果。',
 LISTS_ISEMPTY_TITLE:'%1 一项也没有吗',
 LISTS_ISEMPTY_TOOLTIP:'列表没有任何值时，判断为真。可以接到「如果」。',
 LISTS_GET_INDEX_INPUT_IN_LIST:'从列表',
 LISTS_GET_INDEX_GET:'读出',
 LISTS_GET_INDEX_GET_REMOVE:'取出并删除',
 LISTS_GET_INDEX_REMOVE:'删除',
 LISTS_GET_INDEX_FROM_START:'下标',
 LISTS_GET_INDEX_FROM_END:'从尾数第几项',
 LISTS_GET_INDEX_TOOLTIP_GET_FROM:'例：[10, 20, 30] 的下标 0 对应 10。',
 LISTS_INDEX_FROM_START_TOOLTIP:'正向下标从 0 开始，倒数序号从 1 开始。',
 LISTS_GET_SUBLIST_START_FROM_START:'从下标',
 LISTS_GET_SUBLIST_END_FROM_START:'到下标',
 LISTS_GET_SUBLIST_TOOLTIP:'截取列表的一段，包含两端。正向下标从 0 开始，倒数从 1 开始。',
 LISTS_SET_INDEX_INPUT_IN_LIST:'在列表',
 LISTS_SET_INDEX_SET:'改写',
 LISTS_SET_INDEX_INSERT:'插入到',
 LISTS_SET_INDEX_INPUT_TO:'填入',
 LISTS_SET_INDEX_TOOLTIP_SET_FROM:'接入保存列表的变量，再填写下标和新值。例如把下标 0 的值改为 25。',
 LISTS_SET_INDEX_TOOLTIP_INSERT_FROM:'接入保存列表的变量，在指定位置插入新值。原来那项和后面的各项依次后移。',
 LISTS_REPEAT_TITLE:'把 %1 重复 %2 项，组成列表',
 LISTS_REVERSE_MESSAGE0:'把 %1 的顺序倒过来',
 LISTS_SORT_ORDER_ASCENDING:'从小到大',
 LISTS_SORT_ORDER_DESCENDING:'从大到小',
 LISTS_SPLIT_LIST_FROM_TEXT:'把文字拆成列表',
 LISTS_SPLIT_TEXT_FROM_LIST:'把列表拼成文字',
 PROCEDURES_DEFNORETURN_TITLE:'定义动作函数',
 PROCEDURES_DEFNORETURN_DO:'调用时执行',
 PROCEDURES_DEFRETURN_TITLE:'定义计算函数',
 PROCEDURES_DEFNORETURN_TOOLTIP:'把一组动作收进一个有名字的函数。把动作放进函数，在主程序接上「调用」后才执行。',
 PROCEDURES_DEFRETURN_TOOLTIP:'把算式接到「交回结果」。调用时会得到一个值，可以接到角度、条件或「打印」。',
 PROCEDURES_DEFRETURN_RETURN:'交回结果',
 PROCEDURES_CALLNORETURN_TOOLTIP:'执行「%1」里的动作。像其他动作积木一样，接在主程序下方。',
 PROCEDURES_CALLRETURN_TOOLTIP:'计算「%1」的结果。把这块插进需要结果的输入口，例如角度或「打印」。',
 PROCEDURES_CALL_BEFORE_PARAMS:'输入',
 PROCEDURES_CREATE_DO:'创建调用「%1」积木',
 PROCEDURES_MUTATORARG_TITLE:'输入的名字',
 PROCEDURES_MUTATORARG_TOOLTIP:'给传入函数的值起一个名字，例如“角度”。调用时会出现同名输入口。',
});
let poseNames:()=>string[]=()=>[];
let gripperUnit='N·m',gripperMin=3,gripperMax=65,gripperDefaultEffort=1,gripperMaxEffort=3,robotKey='piper';
let jointCount=6,initialQ=[0,30,-30,0,0,0];
const jointNumbers=()=>Array.from({length:jointCount},(_,i)=>i+1);
export function configureBlocksRobot(count:number,q:number[],widthLimits:[number,number]=[3,65],robotId='piper',unit?:EffortUnit,effortLimits:[number,number]=[1,3]){
 jointCount=count;robotKey=robotId;[gripperMin,gripperMax]=widthLimits;
 [gripperDefaultEffort,gripperMaxEffort]=effortLimits;
 gripperUnit=unit||(['nero','piper_x'].includes(robotId)?'N':'N·m');initialQ=q.slice();configureConditionJoints(count);
}
let functionDefinitions:Record<string,any>={};
const colours={base:'#596170',joint:'#355FBA',cart:'#087786',gripper:'#916310',sensor:'#6B4BB7',logic:'#52617D',loop:'#377249',math:'#526370',variable:'#914563'};
const num=(name:string)=>({type:'input_value',name,check:'Number'});
const field=(name:string,value:number,min=-1000,max=1000)=>({type:'field_number',name,value,min,max,precision:.1});
const dropdown=(name:string,options:string[][])=>({type:'field_dropdown',name,options});
const joint=()=>({type:'field_dropdown',name:'J',options:()=>jointNumbers().map(n=>['J'+n,''+n])});
const listVariable=()=>({type:'field_variable',name:'VAR',variable:'巡检角度'});
const definition=(type:string,message0:string,args0:any[],colour:string,extra:any={})=>({type,message0,args0,colour,previousStatement:null,nextStatement:null,inputsInline:true,...extra});
const positionFields=['X','Y','Z'];
const quaternionFields=['QX','QY','QZ','QW'];
const directionFields=['DX','DY','DZ'];
const coordinateFrame=()=>dropdown('FRAME',[['基座','base'],['工具','tool']]);
function cartesianRows(type:string,title:string,rows:(string|[string,string])[],frame=false){
 B.Blocks[type]={init:function(this:B.Block){
  const heading=this.appendEndRowInput();
  if(frame)heading.appendField('沿').appendField(new B.FieldDropdown(coordinateFrame().options as [string,string][]),'FRAME');
  heading.appendField(title);
  for(const row of rows){
   if(typeof row==='string')this.appendEndRowInput().appendField(row);
   else{
    const [name,label]=row;
    this.appendValueInput(name).setCheck('Number')
     .appendField(new B.FieldLabel(label.padEnd(2,'\u00a0'),'piper-axis-label'));
    this.appendEndRowInput();
   }
  }
  this.setPreviousStatement(true);
  this.setNextStatement(true);
  this.setColour(colours.cart);
  this.setInputsInline(true);
 }};
}
const positionRows:[string,string][]=positionFields.map(name=>[name,name]);
const quaternionRows:[string,string][]=quaternionFields.map(name=>[name,name.slice(1).toLowerCase()]);
const directionRows:[string,string][]=directionFields.map(name=>[name,name.slice(1).toLowerCase()]);
cartesianRows('p_shift','坐标系相对移动',['位移 mm',...positionRows],true);
cartesianRows('p_xyz','末端直线移动',['位置 mm',...positionRows]);
cartesianRows('p_pose6','末端直线移动',['位置 mm',...positionRows,'朝向 °',['RX','RX'],['RY','RY'],['RZ','RZ']]);
cartesianRows('p_pose_quat','基座直线移动',['位置 mm',...positionRows,'四元数',...quaternionRows]);
cartesianRows('p_pose_direction','基座直线移动',['位置 mm',...positionRows,'工具 +Z 方向',...directionRows]);
cartesianRows('p_rotate_quat','坐标系相对旋转',['四元数',...quaternionRows],true);
let tracks: {id:string; name:string}[] = [];
const trackOptions = (id?: string): [string,string][] => {
 const choices: [string,string][] = [['选择关节轨迹','__none__']];
 const counts = new Map<string, number>();
 for(const file of tracks)counts.set(file.name,(counts.get(file.name)??0)+1);
 for(const file of tracks){
  const name=counts.get(file.name)!>1 ? file.name+' · '+file.id.slice(-6) : file.name;
  choices.push([name,file.id]);
 }
 if(id && id!=='__none__'&&!tracks.some(file=>file.id===id)){
  choices.push(['轨迹未找到 · '+id.slice(-6),id]);
 }
 return choices;
};

class TrackField extends B.FieldDropdown {
 constructor(){super(()=>trackOptions());}
 protected doClassValidation_(value?:string):string|null {
  if(value && /^[a-f0-9]{24}$/.test(value))return value;
  return super.doClassValidation_(value);
 }
 protected doValueUpdate_(value:string){
  this.menuGenerator_=()=>trackOptions(value);
  this.getOptions(false);
  super.doValueUpdate_(value);
 }
 refresh(){
  this.doValueUpdate_(this.getValue()||'__none__');
  this.forceRerender();
 }
}
B.Blocks.p_trajectory={init:function(this:B.Block){
 this.appendDummyInput().appendField('回放').appendField<string>(new TrackField(),'TRACK');
 this.appendDummyInput().appendField('重复').appendField(new B.FieldNumber(1,1,100,1),'TIMES')
  .appendField('次  倍速').appendField(new B.FieldNumber(1,.25,2,.05),'SPEED');
 this.setInputsInline(false);
 this.setPreviousStatement(true);
 this.setNextStatement(true);
 this.setColour(colours.joint);
 this.setTooltip('先使能。引用本机轨迹库，重命名后仍可用。真机仅接受真机轨迹。');
}};
const workpiece=()=>dropdown('COLOR',[['红方块','red'],['蓝长方块','blue'],['黄圆柱','yellow']]);
const poseChoice=()=>new B.FieldDropdown(()=>[['选择姿态','__none__'],...poseNames().map(name=>[name,name] as [string,string])]);
function recordingNames(nodes:Instruction[]):string[]{
 return nodes.flatMap(node=>node.op==='record'?[node.name]:
  ['body','then','else'].flatMap(key=>Array.isArray(node[key])?recordingNames(node[key]):[]));
}
B.defineBlocksWithJsonArray([
 definition('p_start','程序开始',[],colours.base,{previousStatement:undefined,hat:'cap',deletable:false}),
 definition('p_capture_rgbd','更新 RGB-D 识别',[],colours.sensor,
  {tooltip:'采集原生 MuJoCo 当前画面。全局相机被遮挡时由腕部相机补充。'}),
 {type:'p_obb_visible',tooltip:'移动后再次判断可见性会更新识别。物体放入托盘后仍可能可见，每种物体只抓一次时请用如果。',message0:'识别到 %1',args0:[workpiece()],output:'Boolean',colour:colours.sensor},
 {type:'p_obb_camera',message0:'%1 的识别相机',args0:[workpiece()],output:'String',colour:colours.sensor},
 {type:'p_obb',message0:'%1 OBB %2',args0:[workpiece(),dropdown('METRIC',[
  ['中心 X mm','x'],['中心 Y mm','y'],['中心 Z mm','z'],['顶面 Z mm','top_z'],
  ['长 mm','length'],['宽 mm','width'],['高 mm','height'],['长轴角 °','yaw']
 ])],output:'Number',colour:colours.sensor,
 tooltip:'基座系。长轴角从 +X 向 +Y 为正。直立圆柱无唯一长轴。移动后请更新识别。'},
 definition('p_enable','使能机械臂',[],colours.base),definition('p_home','回到起始位',[],colours.base),definition('p_zero','关节归零',[],colours.base),definition('p_rest','回到参考休息位',[],colours.base),
 definition('p_speed','设置速度 %1 %%',[num('VALUE')],colours.base),definition('p_wait','等待 %1 秒',[num('SECONDS')],colours.base),
 definition('p_wait_until','等待 %1 成立，最多 %2 秒',[{type:'input_value',name:'CONDITION',check:'Boolean'},num('TIMEOUT')],colours.base,{tooltip:'反复检查条件，成立后执行下一块，超时则停止并报告。'}),
 definition('p_print','打印 %1',[{type:'input_value',name:'VALUE'}],colours.base),definition('p_disable','失能机械臂 ⚠ 可能下落',[],colours.base),
 definition('p_joint','%1 转到 %2 °',[joint(),num('ANGLE')],colours.joint),definition('p_relative','%1 转动 %2 °',[joint(),num('ANGLE')],colours.joint),

 definition('p_direction','末端向 %1 移动 %2 mm',[dropdown('DIR',[['上','z+'],['下','z-'],['前','x+'],['后','x-'],['左','y+'],['右','y-']]),num('DIST')],colours.cart),
 definition('p_rotate','末端绕 %1 系 %2 旋转 %3 °',[dropdown('FRAME',[['基座','base'],['工具','tool']]),dropdown('AXIS',[['X','x'],['Y','y'],['Z','z']]),num('ANGLE')],colours.cart),

 definition('p_record','记录当前姿态为 %1',[{type:'field_input',name:'NAME',text:'新姿态'}],colours.sensor,
  {tooltip:'接在主程序中。执行到这里时，把当时的关节角和夹爪开度保存到姿态库。后续可按这个名字使用姿态。'}),
 definition('p_save_list','保存列表 %1 内容 %2',[listVariable(),{type:'input_value',name:'VALUE',check:'Array'}],colours.variable,
  {tooltip:'给一组值起个名字。后面的积木可以按这个名字读取同一个列表'}),
 {type:'p_read_list',message0:'列表 %1 的下标 %2',args0:[listVariable(),num('INDEX')],output:null,colour:colours.variable,
  tooltip:'从选中的列表读取一个值。下标 0 是第一个，可以把取出的值接到关节角度输入框'},

]);
for(const [type,action] of [['p_open','张开'],['p_close','闭合']]){
 B.Blocks[type]={init:function(this:B.Block){
  const defaultEffort=type==='p_close'&&robotKey!=='piper'?Math.min(.2,gripperMaxEffort):gripperDefaultEffort;
  this.appendDummyInput().appendField('夹爪'+action).appendField(gripperUnit==='N'?'夹持力':'扭矩')
   .appendField(new B.FieldNumber(defaultEffort,0,gripperMaxEffort),'FORCE').appendField(gripperUnit,'EFFORT_UNIT');
  this.setPreviousStatement(true);this.setNextStatement(true);this.setColour(colours.gripper);
  this.setTooltip(()=>`${action}到 ${type==='p_open'?gripperMax:gripperMin} mm，最大力度 ${gripperMaxEffort} ${gripperUnit}`);
 }};
}
B.Blocks.p_gripper={init:function(this:B.Block){this.appendValueInput('WIDTH').setCheck('Number').appendField('夹爪开到');this.appendValueInput('EFFORT').setCheck('Number').appendField('mm 力度');this.appendDummyInput().appendField(gripperUnit,'EFFORT_UNIT');this.setPreviousStatement(true);this.setNextStatement(true);this.setColour(colours.gripper);this.setInputsInline(true);this.setTooltip(()=>`目标开度 ${gripperMin}～${gripperMax} mm`);}};
B.Blocks.p_movej={init:function(this:B.Block){for(const n of jointNumbers())this.appendValueInput('Q'+n).setCheck('Number').appendField(n===1?'关节绝对移动 MoveJ · J1':'J'+n);this.setPreviousStatement(true);this.setNextStatement(true);this.setColour(colours.joint);this.setInputsInline(false);}};
B.Blocks.p_sensor={init:function(this:B.Block){
 this.appendDummyInput().appendField('读取').appendField(new B.FieldDropdown(()=>[
  ...jointNumbers().map(n=>['J'+n+' 角度 °','j'+n] as [string,string]),['夹爪开度 mm','gripper'],
  ...['X mm','Y mm','Z mm','RX °','RY °','RZ °'].map((label,i)=>[(robotKey==='midi'?'末端参考点 ':'TCP ')+label,'e'+(i+1)] as [string,string]),
  ['运行时间 s','time'],
 ]),'SENSOR');
 this.setOutput(true,'Number');this.setColour(colours.sensor);
 this.setTooltip('在运行时读取当前数值。可插入「打印」、算式或大小比较，例如判断 J1 角度是否大于 20°。');
}};
B.Blocks.p_pose_value={init:function(this:B.Block){
 this.appendDummyInput().appendField('使用姿态').appendField(poseChoice(),'POSE');
 this.setOutput(true,'Pose');this.setColour(colours.sensor);
 this.setTooltip('选择姿态库中的名字，或选择前面「记录当前姿态」积木的名字。把它插入「移动到姿态值」的姿态输入口。');
}};
B.Blocks.p_pose_offset_value={init:function(this:B.Block){
 this.appendDummyInput().appendField('姿态加偏移').appendField(poseChoice(),'POSE');
 for(const axis of positionFields)this.appendValueInput(axis).setCheck('Number').appendField(axis+' mm');
 this.setOutput(true,'Pose');this.setColour(colours.sensor);
 this.setTooltip('以所选姿态为基准，在基座坐标系中加上 XYZ 偏移。例：Z 加 10 mm，末端目标向上 10 mm。将它插入「移动到姿态值」。');
}};
B.Blocks.p_move_value={init:function(this:B.Block){
 this.appendValueInput('POSE').setCheck('Pose').appendField('移动到姿态值');
 this.appendDummyInput().appendField(new B.FieldDropdown([['关节运动','movej'],['直线运动','linear_pose']]),'MODE');
 this.setPreviousStatement(true);this.setNextStatement(true);this.setColour(colours.joint);
 this.setTooltip('插入「使用姿态」或「姿态加偏移」。直线运动要求末端沿直线到达，关节运动允许各关节同时转向目标。');
}};
for(const [type,text,colour,offset] of [['p_pose','移动到姿态',colours.joint,false],['p_linear_pose','直线移动到姿态',colours.cart,false],['p_offset_pose','直线移动到姿态',colours.cart,true]] as const){
 B.Blocks[type]={init:function(this:B.Block){
  this.appendEndRowInput().appendField(offset?'移动到姿态并偏移':text).appendField(poseChoice(),'POSE');
  if(offset){
   this.appendEndRowInput().appendField(new B.FieldDropdown([['直线运动','linear_pose'],['关节运动','movej']]),'MODE').appendField('偏移 mm');
   for(const axis of positionFields){
    this.appendValueInput(axis).setCheck('Number').appendField(new B.FieldLabel(axis,'piper-axis-label'));
    this.appendEndRowInput();
   }
   this.setInputsInline(true);
  }
  this.setPreviousStatement(true);this.setNextStatement(true);this.setColour(colour);
  this.setTooltip(offset?'选好基准姿态，填入沿基座坐标轴的偏移，例如 Z 填 10 表示向上 10 mm':'直接从下拉框选择已记录的姿态');
 }};
}
const attitudeInputs:Record<string,string[]>={keep:[],rpy:['RX','RY','RZ'],quat:quaternionFields,tool_z:directionFields};
class AxisMenu extends B.FieldDropdown {
 override isSerializable(){return false;}
 constructor(b:B.Block,axis:string){
  super(()=>{
   const variables=b.workspace.getVariableMap().getVariablesOfType('');
   const match=(name:string)=>name.toUpperCase().replace(/\s/g,'').endsWith(axis+'坐标')||name.toUpperCase()===axis;
   return [[axis,'menu'],['手填数值','number'],...variables.slice().sort((a,c)=>Number(match(c.getName()))-Number(match(a.getName())))
    .map(v=>[v.getName(),'var:'+v.getId()] as [string,string])] as [string,string][];
  },choice=>{
   if(choice==='menu'||b.isInFlyout||!b.isEditable())return null;
   const old=b.getInputTargetBlock(axis);
   queueMicrotask(()=>{
    if(b.isDisposed()||b.getInputTargetBlock(axis)!==old)return;
    const slot=b.getInput(axis)!.connection!;
    const id=choice.slice(4),ws=b.workspace;
    if(choice!=='number'&&!ws.getVariableMap().getVariableById(id))return;
    const group=B.Events.getGroup();
    if(!group)B.Events.setGroup(true);
    try{
     if(old?.type==='variables_get'&&choice!=='number'){old.setFieldValue(id,'VAR');return;}
     if(old&&!old.isShadow())old.dispose(false);
     if(choice==='number'){fillValueSockets(b);return;}
     const value=ws.newBlock('variables_get') as B.BlockSvg;
     value.setFieldValue(id,'VAR');value.initSvg();value.render();
     slot.connect(value.outputConnection!);
    }finally{B.Events.setGroup(group);}
   });
   return null;
  });
 }
}
function numericRows(b:B.Block,names:string[]){
 for(const name of names){
  const input=b.appendValueInput(name).setCheck('Number');
  if(positionFields.includes(name))input.appendField(new AxisMenu(b,name),'PICK_'+name);
  else input.appendField(new B.FieldLabel(name,'piper-axis-label'));
  b.appendEndRowInput('row_'+name);
 }
}
function switchRows(b:B.Block,options:[string,string][],rows:Record<string,string[]>){
 let current=options[0][1];
 return new B.FieldDropdown(options,(next:string)=>{
  if(current===next)return next;
  for(const name of rows[current]){
   b.removeInput(name);
   b.removeInput('row_'+name);
  }
  numericRows(b,rows[next]);
  current=next;
  if(B.Events.isEnabled())fillValueSockets(b);
  return next;
 });
}
function motionMenu(joint:string,linear:string){
 return new B.FieldDropdown([['关节移动 MoveJ',joint],['直线移动 MoveL',linear]]);
}
B.Blocks.p_cartesian={init:function(this:B.Block){
 this.appendEndRowInput().appendField('笛卡尔绝对移动 · 基座系');
 this.appendEndRowInput().appendField('运动方式').appendField(motionMenu('movej_xyz','movel'),'MODE');
 this.appendEndRowInput().appendField('位置 mm');
 numericRows(this,positionFields);
 this.appendEndRowInput().appendField('朝向').appendField(switchRows(this,[
  ['保持当前','keep'],['欧拉角 RPY °','rpy'],['四元数 XYZW','quat'],['工具 +Z 方向','tool_z']
 ],attitudeInputs),'ATT');
 this.setPreviousStatement(true);this.setNextStatement(true);this.setColour(colours.cart);this.setInputsInline(true);
 this.setTooltip('基座系 TCP 目标。MoveJ 先求逆解再做关节运动，MoveL 让 TCP 位置沿直线移动。工具 +Z 方向不限定绕轴旋转。');
}};
B.Blocks.p_teach={init:function(this:B.Block){
 this.appendEndRowInput().appendField('移动到示教点').appendField(poseChoice(),'POSE');
 this.appendEndRowInput().appendField('运动方式').appendField(motionMenu('movej','linear_pose'),'MODE');
 this.appendEndRowInput().appendField(switchRows(this,[['无偏移','off'],['基座系偏移 mm','on']],{off:[],on:positionFields}),'OFFSET');
 this.setPreviousStatement(true);this.setNextStatement(true);this.setColour(colours.joint);this.setInputsInline(true);
 this.setTooltip('无偏移时 MoveJ 直接回到记录的关节角。偏移沿基座 XYZ 叠加，保持示教点朝向。');
}};
const shadow=(v:number)=>({shadow:{type:'math_number',fields:{NUM:v}}});
const block=(type:string,inputs?:any,fields?:Record<string,string|number>)=>({kind:'block',type,inputs:{...toolboxSockets(type),...inputs},...fields&&{fields}});
const label=(text:string)=>({kind:'label',text});
const textShadow=(value:string)=>({shadow:{type:'text',fields:{TEXT:value}}});
const angleList={
 type:'lists_create_with',
 extraState:{itemCount:3},
 inputs:{ADD0:shadow(10),ADD1:shadow(20),ADD2:shadow(30)},
};
const sampleList={shadow:{type:'p_input_list',fields:{VALUE:'[10, 20, 30]'}}};
const mathExamples=()=>[
 label('数字和算式'),block('math_number',undefined,{NUM:5}),block('math_arithmetic',{A:shadow(5),B:shadow(10)}),
 block('math_single',{NUM:shadow(25)}),block('math_trig',{NUM:shadow(30)}),block('math_round',{NUM:shadow(3.6)}),
 block('math_modulo',{DIVIDEND:shadow(7),DIVISOR:shadow(3)}),block('math_random_int',{FROM:shadow(1),TO:shadow(5)}),block('math_random_float'),
 label('文字'),block('text',undefined,{TEXT:'完成'}),
];
const listExamples=()=>[
 label('机械臂示例'),
 {kind:'button',text:'插入 J1 逐点巡检',callbackkey:'PIPER_LIST_INSPECTION'},
 label('命名和读取'),
 block('p_save_list',{VALUE:{shadow:angleList}}),
 block('p_read_list',{INDEX:shadow(0)}),
 label('直接使用列表'),
 {kind:'block',...angleList},
 block('lists_getIndex',{VALUE:sampleList,AT:shadow(0)}),
 block('lists_length',{VALUE:sampleList}),
 block('lists_isEmpty',{VALUE:sampleList}),
 label('修改和整理'),
 block('lists_setIndex',{AT:shadow(0),TO:shadow(25)}),
 block('lists_repeat',{ITEM:shadow(10),NUM:shadow(3)}),
 block('lists_getSublist',{LIST:sampleList,AT1:shadow(0),AT2:shadow(1)}),
 block('lists_reverse',{LIST:sampleList}),
 block('lists_sort',{LIST:sampleList}),
 block('lists_split',{INPUT:textShadow('10,20,30'),DELIM:textShadow(',')}),
];
const toolbox=(level:string):any=>({kind:'categoryToolbox',contents:[
 {kind:'category',name:'基础',colour:colours.base,contents:[block('p_enable'),block('p_home'),block('p_zero'),block('p_speed',{VALUE:shadow(30)}),block('p_wait',{SECONDS:shadow(1)}),block('p_wait_until',{TIMEOUT:shadow(10)}),block('controls_if'),...(level!='beginner'?[block('p_print',{VALUE:{shadow:{type:'text',fields:{TEXT:'完成'}}}})]:[]),...(level=='advanced'?[block('p_disable')]:[])]},
 {kind:'category',name:'关节控制',colour:colours.joint,contents:[
  block('p_movej',Object.fromEntries(initialQ.map((v,i)=>['Q'+(i+1),shadow(v)]))),
  block('p_joint',{ANGLE:shadow(30)}),block('p_relative',{ANGLE:shadow(10)}),block('p_trajectory')]},
 {kind:'category',name:'笛卡尔控制',colour:colours.cart,contents:[
  block('p_cartesian',{X:shadow(250),Y:shadow(0),Z:shadow(300)}),
  block('p_direction',{DIST:shadow(10)}),block('p_shift',{X:shadow(10),Y:shadow(0),Z:shadow(0)}),
  block('p_rotate',{ANGLE:shadow(5)}),...(level==='advanced'?[block('p_rotate_quat')]:[])]},
 {kind:'category',name:'示教点',colour:colours.joint,contents:[block('p_record'),block('p_teach')]},
 {kind:'category',name:'夹爪',colour:colours.gripper,contents:[block('p_open'),block('p_close'),...(level!='beginner'?[block('p_gripper',{WIDTH:shadow(Math.min(35,gripperMax)),EFFORT:shadow(gripperDefaultEffort)})]:[])]},
 ...(level!='beginner'?[{kind:'category',name:'感知',colour:colours.sensor,contents:[
  ...(robotKey==='midi'?[]:[
   label('MuJoCo · RGB-D'),block('p_capture_rgbd'),block('p_obb_visible'),block('p_obb'),block('p_obb_camera')
  ]),
  ...(robotKey==='piper'?[label('课堂观察 · 先采集并判断可见，再打印'),
   ...['width','yaw','x'].map(METRIC=>block('p_print',{VALUE:{block:{type:'p_obb',fields:{COLOR:'blue',METRIC}}}})),
   block('p_print',{VALUE:{block:{type:'p_obb_camera',fields:{COLOR:'blue'}}}})
  ]:[]),
  label('读取数值 · 插入打印或算式'),block('p_sensor'),

 ]}]:[]),
 {kind:'category',name:'循环',colour:colours.loop,contents:[block('controls_repeat_ext',{TIMES:shadow(2)}),block('controls_whileUntil'),...(level!='beginner'?[block('controls_for',{FROM:shadow(1),TO:shadow(9),BY:shadow(1)})]:[])]},
 {kind:'category',name:'条件',colour:colours.logic,contents:[
   ...conditionChoices.map(([, ,type])=>block(type)),
   ...['logic_compare','logic_operation','logic_negate'].map(type=>block(type)),
   ...(level==='advanced'?[block('logic_boolean')]:[])
 ]},
 ...(level==='beginner'?[{kind:'category',name:'数值',colour:colours.math,contents:[block('math_number'),block('math_arithmetic')]}]:[]),
 ...(level!='beginner'?[
 {kind:'category',name:'数学',colour:colours.math,contents:mathExamples()}]:[]),
 ...(level=='advanced'?[
 {kind:'category',name:'变量',colour:colours.variable,custom:'VARIABLE'},
 {kind:'category',name:'列表',colour:colours.variable,contents:listExamples()},
 {kind:'category',name:'函数',colour:colours.base,custom:'PIPER_FUNCTIONS'}]:[])
]});

const calc=(op:string,args:any[])=>({calc:op,args});
const storedListWhere=(where:string)=>where==='FROM_START'?'FROM_START_ZERO':where;
const blockListWhere=(where:string)=>where==='FROM_START_ZERO'?'FROM_START':where;
function blockListIndex(where:string,index:any){
 if(where!=='FROM_START')return index??(where==='FROM_START_ZERO'?0:1);
 return typeof index==='number'?index-1:index==null?0:calc('-',[index,1]);
}
function variableName(b:B.Block,field='VAR'){return b.workspace.getVariableById(b.getFieldValue(field))?.getName()||b.getFieldValue(field);}
export function expression(b:B.Block|null):any{
 if(!b)throw new Error('有积木输入尚未连接，请补全参数。');const v=(n:string)=>expression(b.getInputTargetBlock(n));const f=(n:string)=>b.getFieldValue(n);
 const predicate=compilePredicate(b);if(predicate!==undefined)return predicate;
 switch(b.type){
 case 'p_input_value':case 'p_input_number':case 'p_input_list':case 'p_input_boolean':return readLiteral(b);
 case 'math_number':return Number(f('NUM'));case 'text':return f('TEXT');case 'logic_boolean':return f('BOOL')=='TRUE';case 'variables_get':return {var:variableName(b)};
 case 'math_arithmetic':return calc(({ADD:'+',MINUS:'-',MULTIPLY:'*',DIVIDE:'/',POWER:'**'} as any)[f('OP')],[v('A'),v('B')]);
 case 'math_modulo':return calc('%',[v('DIVIDEND'),v('DIVISOR')]);
 case 'logic_compare':return calc(({EQ:'==',NEQ:'!=',LT:'<',LTE:'<=',GT:'>',GTE:'>='} as any)[f('OP')],[v('A'),v('B')]);
 case 'logic_operation':return calc(f('OP').toLowerCase(),[v('A'),v('B')]);case 'logic_negate':return calc('not',[v('BOOL')]);
 case 'math_single':case 'math_trig':case 'math_round':if(f('OP')=='POW10')return calc('**',[10,v('NUM')]);return calc(({ROOT:'sqrt',ABS:'abs',NEG:'neg',LN:'ln',LOG10:'log10',EXP:'exp',SIN:'sin',COS:'cos',TAN:'tan',ASIN:'asin',ACOS:'acos',ATAN:'atan',ROUND:'round',ROUNDUP:'ceil',ROUNDDOWN:'floor'} as any)[f('OP')],[v('NUM')]);
 case 'math_random_int':return calc('random',[v('FROM'),v('TO')]);case 'math_random_float':return calc('random_float',[]);
 case 'p_obb_visible':case 'p_obb_camera':case 'p_obb':
  return {get:'obb',color:f('COLOR'),metric:b.type==='p_obb'?f('METRIC'):b.type==='p_obb_visible'?'visible':'camera'};
 case 'p_sensor':{const s=f('SENSOR');return s[0]=='j'?{get:'joint',index:+s[1]}:s[0]=='e'?{get:'ee',index:+s[1]}:{get:s};}
 case 'lists_create_with':return Array.from({length:(b as any).itemCount_},(_,i)=>v('ADD'+i));case 'lists_length':return calc('length',[v('VALUE')]);case 'lists_isEmpty':return calc('empty',[v('VALUE')]);
 case 'lists_getIndex':return calc('list_get',[v('VALUE'),f('MODE'),storedListWhere(f('WHERE')),b.getInput('AT')?.connection?v('AT'):1]);
 case 'p_read_list':return calc('list_get',[{var:variableName(b)},'GET','FROM_START_ZERO',v('INDEX')]);
 case 'lists_repeat':return calc('list_repeat',[v('ITEM'),v('NUM')]);case 'lists_reverse':return calc('list_reverse',[v('LIST')]);case 'lists_sort':return calc('list_sort',[v('LIST'),f('TYPE'),Number(f('DIRECTION'))]);case 'lists_split':return calc('list_split',[v('INPUT'),v('DELIM'),f('MODE')]);case 'lists_getSublist':return calc('list_sublist',[v('LIST'),storedListWhere(f('WHERE1')),b.getInput('AT1')?.connection?v('AT1'):1,storedListWhere(f('WHERE2')),b.getInput('AT2')?.connection?v('AT2'):1]);
 case 'procedures_callreturn':return {call:f('NAME'),args:((b as any).arguments_||[]).map((_:any,i:number)=>v('ARG'+i))};
 case 'p_pose_value':case 'p_pose_offset_value':{
  const name=f('POSE');
  if(name==='__none__')throw new Error('请选择姿态，或先记录一个姿态。');
  return {pose_ref:name,...(b.type==='p_pose_offset_value'?{offset:positionFields.map(v)}:{})};
 }
 default:throw new Error('未支持的表达式：'+b.type);
 }
}
function statements(b:B.Block|null):Instruction[]{
 const out:Instruction[]=[];
 for(;b;b=b.getNextBlock()){
  if(!b.isEnabled())continue;const current=b;const v=(n:string)=>expression(current.getInputTargetBlock(n)),f=(n:string)=>current.getFieldValue(n),body=(n:string)=>statements(current.getInputTargetBlock(n));
  let a:Instruction={op:'checkpoint',id:b.id};
  switch(b.type){
   case 'p_capture_rgbd':a.op='capture_rgbd';break;
   case 'p_trajectory':
    if(f('TRACK')==='__none__')throw new Error('请先选择要回放的关节轨迹。');
    a={...a,op:'trajectory',trajectory_id:f('TRACK'),times:Number(f('TIMES')),speed:Number(f('SPEED'))};
    break;
   case 'p_start':continue;case 'p_enable':a.op='enable';break;case 'p_disable':a.op='disable';break;case 'p_home':a.op='home';break;case 'p_zero':a.op='zero';break;case 'p_rest':a.op='rest';break;
   case 'p_speed':a={...a,op:'speed',value:v('VALUE')};break;case 'p_wait':a={...a,op:'wait',seconds:v('SECONDS')};break;case 'p_wait_until':a={...a,op:'wait_until',condition:v('CONDITION'),timeout:v('TIMEOUT')};break;case 'p_print':a={...a,op:'print',value:v('VALUE')};break;
   case 'p_cartesian':{
    const att=f('ATT');
    a={...a,op:f('MODE'),xyz:positionFields.map(v)};
    if(att!=='keep')a[att]=attitudeInputs[att].map(v);
    break;
   }
   case 'p_move_value':a={...a,op:f('MODE'),pose:v('POSE')};break;
   case 'p_teach':case 'p_pose':case 'p_linear_pose':case 'p_offset_pose':{
    const pose=f('POSE');
    if(pose==='__none__')throw new Error('请选择姿态，或先记录一个姿态。');
    if(b.type==='p_teach'&&f('OFFSET')==='off')a={...a,op:f('MODE'),pose};
    else if(b.type!=='p_offset_pose'&&b.type!=='p_teach')a={...a,op:b.type==='p_pose'?'movej':'linear_pose',pose};
    else{
     const offset=positionFields.map(v);
     a=f('MODE')==='movej'?{...a,op:'movej',pose:{pose_ref:pose,offset}}:{...a,op:'linear_pose',pose,offset};
    }
    break;
   }
   case 'p_joint':case 'p_relative':a={...a,op:b.type=='p_joint'?'joint':'relative_joint',joint:+f('J'),angle:v('ANGLE')};break;
   case 'p_movej':a={...a,op:'movej',q:jointNumbers().map(i=>v('Q'+i))};break;
   case 'p_direction':{const dir=f('DIR');let d:any[]=[0,0,0];d['xyz'.indexOf(dir[0])]=dir[1]=='+'?v('DIST'):calc('neg',[v('DIST')]);a={...a,op:'shift',delta:d,frame:'base'};break;}
   case 'p_shift':a={...a,op:'shift',delta:['X','Y','Z'].map(v),frame:f('FRAME')};break;
   case 'p_xyz':case 'p_pose6':case 'p_pose_quat':case 'p_pose_direction':
    a={...a,op:'movel',xyz:positionFields.map(v)};
    if(b.type==='p_pose6')a.rpy=['RX','RY','RZ'].map(v);
    if(b.type==='p_pose_quat')a.quat=quaternionFields.map(v);
    if(b.type==='p_pose_direction')a.tool_z=directionFields.map(v);
    break;
   case 'p_rotate':a={...a,op:'rotate',frame:f('FRAME'),axis:f('AXIS'),angle:v('ANGLE')};break;
   case 'p_rotate_quat':a={...a,op:'rotate',frame:f('FRAME'),quat:quaternionFields.map(v)};break;
   case 'p_open':case 'p_close':a={...a,op:'gripper',width:b.type==='p_open'?gripperMax:gripperMin,effort:+f('FORCE')};break;case 'p_gripper':a={...a,op:'gripper',width:v('WIDTH'),effort:v('EFFORT')};break;
   case 'p_record':a={...a,op:'record',name:f('NAME')};break;
   case 'variables_set':case 'p_save_list':a={...a,op:'set',name:variableName(b),value:v('VALUE')};break;case 'math_change':a={...a,op:'change',name:variableName(b),value:v('DELTA')};break;
   case 'lists_getIndex':a={...a,op:'list_remove',list:v('VALUE'),where:storedListWhere(f('WHERE')),index:b.getInput('AT')?.connection?v('AT'):1};break;
   case 'lists_setIndex':a={...a,op:'list_set',list:v('LIST'),where:storedListWhere(f('WHERE')),mode:f('MODE'),index:b.getInput('AT')?.connection?v('AT'):1,value:v('TO')};break;
   case 'controls_repeat_ext':a={...a,op:'repeat',count:v('TIMES'),body:body('DO')};break;
   case 'controls_whileUntil':a={...a,op:'while',condition:v('BOOL'),until:f('MODE')=='UNTIL',body:body('DO')};break;
   case 'controls_for':a={...a,op:'for',name:variableName(b),start:v('FROM'),end:v('TO'),step:v('BY'),body:body('DO')};break;
   case 'controls_if':{a={...a,op:'if',condition:v('IF0'),then:body('DO0'),else:body('ELSE')};const finalElse=a.else;let n=a;for(let i=1;b.getInput('IF'+i);i++){const branch={op:'if',id:b.id,condition:v('IF'+i),then:body('DO'+i),else:finalElse};n.else=[branch];n=branch;}break;}
   case 'procedures_callnoreturn':a={...a,op:'call',name:f('NAME'),args:((b as any).arguments_||[]).map((_:any,i:number)=>v('ARG'+i))};break;
   default:throw new Error('不能执行积木：'+b.type);
  }
  if(b.data==='breakpoint')a.breakpoint=true;out.push(a);
 }
 return out;
}

export class Editor{
 workspace:B.WorkspaceSvg;level='beginner';onChange=()=>{};themes!:{light:B.Theme;dark:B.Theme};
 onListExample=()=>{};
 onSelect:(id:string|null)=>void=()=>{};
 private selection:BlockSelection;
 private importingPoseNames:string[]=[];
 setTheme(dark:boolean){this.workspace.setTheme(this.themes[dark?'dark':'light']);}
 minimap:HTMLCanvasElement;limits:number[][]=[];
 constructor(element:HTMLElement,names:()=>string[]){
  poseNames=()=>[...new Set([...names(),...this.importingPoseNames,
   ...(this.workspace?.getBlocksByType('p_record',false).map(block=>block.getFieldValue('NAME').trim())||[]),
  ])].filter(name=>name&&name!=='__none__');
  setConditionPoseNames(poseNames);
  const blockStyles={loop_blocks:{colourPrimary:colours.loop},logic_blocks:{colourPrimary:colours.logic},math_blocks:{colourPrimary:colours.math},variable_blocks:{colourPrimary:colours.variable},procedure_blocks:{colourPrimary:colours.base},list_blocks:{colourPrimary:colours.variable},text_blocks:{colourPrimary:colours.base}};const fontStyle={family:'Inter, Noto Sans CJK SC, sans-serif',size:12,weight:'500'};
  // AgileX neutral greys. Dark theme is a real Blockly theme (block colours stay true) instead of a CSS invert filter.
  this.themes={light:B.Theme.defineTheme('piper',{name:'piper',base:B.Themes.Classic,blockStyles,componentStyles:{workspaceBackgroundColour:'#fafafb',toolboxBackgroundColour:'#ffffff',toolboxForegroundColour:'#3a3d42',flyoutBackgroundColour:'#f0f1f3',flyoutForegroundColour:'#3a3d42',flyoutOpacity:1,scrollbarColour:'#c3c6cb',insertionMarkerColour:'#2f6bff',insertionMarkerOpacity:.35},fontStyle}),
   dark:B.Theme.defineTheme('piper-dark',{name:'piper-dark',base:B.Themes.Classic,blockStyles,componentStyles:{workspaceBackgroundColour:'#141518',toolboxBackgroundColour:'#17181b',toolboxForegroundColour:'#d7d9dc',flyoutBackgroundColour:'#1d1f23',flyoutForegroundColour:'#d7d9dc',flyoutOpacity:1,scrollbarColour:'#41444a',insertionMarkerColour:'#4c82ff',insertionMarkerOpacity:.45},fontStyle})};
  const theme=this.themes[document.documentElement.dataset.theme=='dark'?'dark':'light'];
  this.workspace=B.inject(element,{toolbox:toolbox(this.level),theme,renderer:'zelos',media:'./blockly-media/',grid:{spacing:24,length:2,colour:'#d6dce7',snap:true},zoom:{controls:true,wheel:true,startScale:.82,maxScale:1.5,minScale:.35},trashcan:true,move:{scrollbars:true,drag:true,wheel:true},sounds:false});
  this.selection=new BlockSelection(this.workspace,element);
  const dynamicSlots = (item:B.utils.toolbox.FlyoutItemInfo) => {
   if (!('type' in item) || !item.type) return item;
   const names:string[] = item.type === 'variables_set' ? ['VALUE'] :
     item.type === 'procedures_defreturn' ? ['RETURN'] :
     item.type.startsWith('procedures_call') ? (item.extraState?.params ?? []).map((_:unknown,i:number)=>'ARG'+i) : [];
   const inputs = Object.fromEntries(names.map(name=>[name,{shadow:{type:'p_input_value'}}]));
   return {...item, inputs:{...inputs,...item.inputs}};
  };
  this.workspace.registerToolboxCategoryCallback('VARIABLE', w=>B.Variables.flyoutCategory(w,false).map(dynamicSlots));
  this.workspace.registerButtonCallback('PIPER_LIST_INSPECTION',()=>this.onListExample());
  this.workspace.registerToolboxCategoryCallback('PIPER_FUNCTIONS',w=>{
   const calls=B.Procedures.flyoutCategory(w,false).filter(item=>'type' in item&&item.type?.startsWith('procedures_call'));
   return [
    label('封装动作'),
    block('procedures_defnoreturn',{STACK:{block:{type:'p_wait',inputs:{SECONDS:shadow(1)}}}},{NAME:'暂停一下'}),
    label('计算并交回结果'),
    {...block('procedures_defreturn',{RETURN:{shadow:{type:'math_arithmetic',inputs:{A:shadow(5),B:shadow(10)}}}},{NAME:'计算结果'}),
     extraState:{hasStatements:false}},
    ...(calls.length?[label('调用已定义的函数'),...calls.map(dynamicSlots)]:[]),
   ];
  });
  this.minimap=document.createElement('canvas');this.minimap.className='workspace-minimap';this.minimap.width=112;this.minimap.height=74;this.minimap.title='积木概览 · 点击定位';this.minimap.tabIndex=0;this.minimap.setAttribute('aria-label','积木迷你地图，按 Enter 整理积木');element.append(this.minimap);this.minimap.onkeydown=e=>{if(e.key=='Enter')this.arrange();};
  this.workspace.addChangeListener(event => {
   if(event instanceof B.Events.Selected){
    let block=event.newElementId?this.workspace.getBlockById(event.newElementId):null;
    while(block?.outputConnection && block.getParent())block=block.getParent();
    this.onSelect(block?.id??null);
   }
   if (event instanceof B.Events.BlockMove) {
    for (const id of [event.oldParentId,event.newParentId]) {
     const parent=id && this.workspace.getBlockById(id);
     if (parent) syncConditionMenus(parent);
    }
   }
   // A paste, a flyout drag or a mutator can introduce new input connections.
   const ids = event instanceof B.Events.BlockCreate ? event.ids ?? [] :
     event instanceof B.Events.BlockChange && (event.element === 'mutation' || event.element === 'field') ? [event.blockId] : [];
   for (const id of ids) {
    const block = id && this.workspace.getBlockById(id);
    if (block && !block.isShadow()) { attachFunctionFold(block); fillValueSockets(block); syncConditionMenus(block); }
   }
  });
  this.workspace.addChangeListener(e=>{if(!e.isUiEvent&&!this.workspace.isDragging()){this.drawMinimap();this.validateNumbers();this.onChange();}});
  B.ContextMenuRegistry.registry.register({id:'piper_breakpoint',scopeType:B.ContextMenuRegistry.ScopeType.BLOCK,weight:10,displayText:'设置 / 取消断点',preconditionFn:s=>s.block?.previousConnection?'enabled':'hidden',callback:s=>{const b=s.block!;b.data=b.data==='breakpoint'?null:'breakpoint';b.setWarningText(b.data?'断点：运行到此处将暂停。':null,'breakpoint');this.onChange();}});
  B.ContextMenuRegistry.registry.register({id:'piper_from_here',scopeType:B.ContextMenuRegistry.ScopeType.BLOCK,weight:11,displayText:'从这里仿真运行',preconditionFn:s=>s.block?.previousConnection?'enabled':'hidden',callback:s=>window.dispatchEvent(new CustomEvent('piper-run-from',{detail:s.block!.id}))});
 }
 setGripperUnit(unit:EffortUnit){
  if(gripperUnit===unit)return;
  gripperUnit=unit;
  for(const b of this.workspace.getAllBlocks(false))b.getField('EFFORT_UNIT')?.setValue(unit);
  this.workspace.updateToolbox(toolbox(this.level));
 }
 setLevel(level:string){this.level=level;this.workspace.updateToolbox(toolbox(level));}
 setTracks(files:{name:string;id:string}[]){
  tracks=files;
  for(const block of this.workspace.getBlocksByType('p_trajectory',false)){
   (block.getField('TRACK') as TrackField).refresh();
  }
 }
 insertTrajectory(id:string){
  const starts=this.workspace.getTopBlocks(false).filter(block=>block.type==='p_start');
  const connection=starts.length===1?starts[0].lastConnectionInStack(false):null;
  if(!connection)throw new Error('请保留一个可接动作的「程序开始」。');
  const group=B.Events.getGroup();
  B.Events.setGroup(true);
  try{
   let previous:B.Block|null=connection.getSourceBlock();
   while(previous&&!['p_enable','p_disable'].includes(previous.type))previous=previous.getPreviousBlock();
   const first=this.appendInstructions([
    ...(previous?.type==='p_enable'?[]:[{op:'enable'}]),
    {op:'trajectory',trajectory_id:id,times:1,speed:1}
   ])!;
   connection.connect(first.previousConnection!);
   this.workspace.centerOnBlock(first.id);
  }finally{B.Events.setGroup(group);}
 }
 insertListExample(){
  const starts=this.workspace.getTopBlocks(false).filter(block=>block.type==='p_start');
  const connection=starts.length===1?starts[0].lastConnectionInStack(false):null;
  if(!connection)throw new Error('请保留一个可接动作的「程序开始」。');
  const unusedName=(name:string)=>{
   let candidate=name;
   for(let number=2;B.Variables.nameUsedWithAnyType(candidate,this.workspace);number++)candidate=name+number;
   return candidate;
  };
  const angles=unusedName('巡检角度');
  const index=unusedName('巡检下标');
  let lastEnable: B.Block|null=connection.getSourceBlock();
  while(lastEnable&&!['p_enable','p_disable'].includes(lastEnable.type))lastEnable=lastEnable.getPreviousBlock();
  const actions:Instruction[]=[
   ...(lastEnable?.type==='p_enable'?[]:[{op:'enable'}]),
   {op:'set',name:angles,value:[-20,0,20,0]},
   {op:'for',name:index,start:0,end:calc('-',[calc('length',[{var:angles}]),1]),step:1,body:[
    {op:'joint',joint:1,angle:calc('list_get',[{var:angles},'GET','FROM_START_ZERO',{var:index}])},
    {op:'wait',seconds:.5},
   ]},
  ];
  const group=B.Events.getGroup();
  B.Events.setGroup(true);
  try{
   const example=this.appendInstructions(actions)!;
   connection.connect(example.previousConnection!);
   this.workspace.getToolbox()?.clearSelection();
   this.workspace.centerOnBlock(example.id);
  }finally{B.Events.setGroup(group);}
 }
 compile(project:Project):Project{
  const tops=this.workspace.getTopBlocks(true);const starts=tops.filter(b=>b.type=='p_start');
  if(starts.length!=1)throw new Error('请保留一个“程序开始”，把动作积木连接在它下方。');
  const orphans=tops.filter(b=>b.type!='p_start'&&!['procedures_defnoreturn','procedures_defreturn'].includes(b.type)&&b.isEnabled());
  if(orphans.length)throw new Error('有 '+orphans.length+' 组积木未连接到程序开始。');
  const functions:Record<string,any>={};for(const b of tops.filter(b=>['procedures_defnoreturn','procedures_defreturn'].includes(b.type))){functions[b.getFieldValue('NAME')]={args:(b as any).arguments_||[],body:statements(b.getInputTargetBlock('STACK')),...(b.type=='procedures_defreturn'?{return:expression(b.getInputTargetBlock('RETURN'))}:{})};}
  return {...project,program:statements(starts[0]),functions,workspace:this.serialize()};
 }
 load(project:Project){
  this.selection.clear();
  this.importingPoseNames=[...recordingNames(project.program),...Object.values(project.functions||{}).flatMap(fn=>recordingNames(fn.body||[]))];
  B.Events.disable();this.workspace.clear();functionDefinitions=project.functions||{};
  try{
   if(project.workspace)B.serialization.workspaces.load(migrateLiteralInputs(project.workspace),this.workspace);
   else{
    let y=30;for(const [name,fn] of Object.entries(project.functions||{})){const b=this.newBlock('return' in fn?'procedures_defreturn':'procedures_defnoreturn',{NAME:name});if(fn.args?.length)(b as any).loadExtraState({params:fn.args.map((name:string)=>({name}))});if('return' in fn)this.attach(b,'RETURN',fn.return);const head=this.appendInstructions(fn.body);if(head)b.getInput('STACK')!.connection!.connect(head.previousConnection!);B.renderManagement.triggerQueuedRenders(this.workspace);b.moveBy(480,y);y+=b.getHeightWidth().height+60;}
    const start=this.newBlock('p_start',{},'program-start');const first=this.appendInstructions(project.program);if(first)start.nextConnection!.connect(first.previousConnection!);start.moveBy(28,28);
   }
   for(const b of this.workspace.getAllBlocks(false)){attachFunctionFold(b);fillValueSockets(b);syncConditionMenus(b);b.getField('EFFORT_UNIT')?.setValue(gripperUnit);}
  }finally{this.importingPoseNames=[];B.Events.enable();this.resize();this.drawMinimap();this.validateNumbers();}
  const entry=this.workspace.getBlocksByType('p_start',false)[0];
  if(entry)void B.renderManagement.finishQueuedRenders().then(()=>{
   if(entry.isDisposed()||this.workspace.isDragging())return;
   const {x,y}=entry.getRelativeToSurfaceXY();
   this.workspace.scroll(22-x*this.workspace.scale,24-y*this.workspace.scale);
  });
 }
 newBlock(type:string,fields:Record<string,any>={},id?:string){const b=this.workspace.newBlock(type,id);for(const [key,value] of Object.entries(fields))b.setFieldValue(String(value),key);b.initSvg();b.render();return b;}
 attach(b:B.Block,name:string,x:any){const connection=b.getInput(name)?.connection;if(!connection)return;if(typeof x==='number'||typeof x==='string'||typeof x==='boolean'){
   const literal=typeof x==='number'?{type:'math_number',fields:{NUM:x}}:typeof x==='string'?{type:'text',fields:{TEXT:x}}:{type:'p_input_boolean',fields:{VALUE:x?'TRUE':'FALSE'}};
   connection.setShadowState(literal);return;
  }const e=this.exprBlock(x);connection.connect(e.outputConnection!);}
 exprBlock(x:any):B.Block{
  if(typeof x=='number')return this.newBlock('math_number',{NUM:x});if(typeof x=='string')return this.newBlock('text',{TEXT:x});if(typeof x=='boolean')return this.newBlock('logic_boolean',{BOOL:x?'TRUE':'FALSE'});
  if(Array.isArray(x)){const b=this.newBlock('lists_create_with');(b as any).loadExtraState({itemCount:x.length});x.forEach((v,i)=>this.attach(b,'ADD'+i,v));return b;}
  if(x?.var){const variable=this.workspace.getVariable(x.var)||this.workspace.createVariable(x.var);return this.newBlock('variables_get',{VAR:variable!.getId()});}
  const predicate=identifyPredicate(x);if(predicate)return this.newBlock(predicate.type,predicate.fields);
  if(x?.get==='obb'){
   const type=x.metric==='visible'?'p_obb_visible':x.metric==='camera'?'p_obb_camera':'p_obb';
   return this.newBlock(type,{COLOR:x.color,...(type==='p_obb'?{METRIC:x.metric}:{})});
  }
  if(x?.get)return this.newBlock('p_sensor',{SENSOR:x.get=='joint'?'j'+x.index:x.get=='ee'?'e'+x.index:x.get});
  if(x?.call){const b=this.newBlock('procedures_callreturn');(b as any).loadExtraState({name:x.call,params:functionDefinitions[x.call]?.args||[]});(x.args||[]).forEach((v:any,i:number)=>this.attach(b,'ARG'+i,v));return b;}
  if(x?.pose_ref){const b=this.newBlock(x.offset?'p_pose_offset_value':'p_pose_value',{POSE:x.pose_ref});x.offset?.forEach((v:any,i:number)=>this.attach(b,'XYZ'[i],v));return b;}
  const op=x?.calc,a=x?.args||[];let b:B.Block;let ins:string[]=[];
  const mathOps:any={'+':'ADD','-':'MINUS','*':'MULTIPLY','/':'DIVIDE','**':'POWER'},compare:any={'==':'EQ','!=':'NEQ','<':'LT','<=':'LTE','>':'GT','>=':'GTE'};
  if(mathOps[op]){b=this.newBlock('math_arithmetic',{OP:mathOps[op]});ins=['A','B'];}
  else if(compare[op]){b=this.newBlock('logic_compare',{OP:compare[op]});ins=['A','B'];}
  else if(['and','or'].includes(op)){b=this.newBlock('logic_operation',{OP:op.toUpperCase()});ins=['A','B'];}
  else if(op=='not'){b=this.newBlock('logic_negate');ins=['BOOL'];}
  else if(['sin','cos','tan','asin','acos','atan'].includes(op)){b=this.newBlock('math_trig',{OP:op.toUpperCase()});ins=['NUM'];}
  else if(op=='random'){b=this.newBlock('math_random_int');ins=['FROM','TO'];}
  else if(op=='random_float'){b=this.newBlock('math_random_float');}
  else if(op=='%'){b=this.newBlock('math_modulo');ins=['DIVIDEND','DIVISOR'];}
  else if(['length','empty'].includes(op)){b=this.newBlock(op=='length'?'lists_length':'lists_isEmpty');ins=['VALUE'];}
  else if(op=='item'){b=this.newBlock('lists_getIndex',{MODE:'GET',WHERE:'FROM_START'});this.attach(b,'VALUE',a[0]);this.attach(b,'AT',blockListIndex('FROM_START',a[1]));return b;}
  else if(op=='list_get'&&a[0]?.var&&a[1]==='GET'&&a[2]==='FROM_START_ZERO'){
   const variable=this.workspace.getVariable(a[0].var)||this.workspace.createVariable(a[0].var);
   b=this.newBlock('p_read_list',{VAR:variable.getId()});this.attach(b,'INDEX',a[3]??0);return b;
  }
  else if(op=='list_get'){b=this.newBlock('lists_getIndex',{MODE:a[1],WHERE:blockListWhere(a[2])});this.attach(b,'VALUE',a[0]);if(b.getInput('AT')?.connection)this.attach(b,'AT',blockListIndex(a[2],a[3]));return b;}
  else if(op=='list_repeat'){b=this.newBlock('lists_repeat');ins=['ITEM','NUM'];}
  else if(op=='list_reverse'){b=this.newBlock('lists_reverse');ins=['LIST'];}
  else if(op=='list_sort'){b=this.newBlock('lists_sort',{TYPE:a[1],DIRECTION:a[2]});this.attach(b,'LIST',a[0]);return b;}
  else if(op=='list_split'){b=this.newBlock('lists_split',{MODE:a[2]});this.attach(b,'INPUT',a[0]);this.attach(b,'DELIM',a[1]);return b;}
  else if(op=='list_sublist'){b=this.newBlock('lists_getSublist',{WHERE1:blockListWhere(a[1]),WHERE2:blockListWhere(a[3])});this.attach(b,'LIST',a[0]);if(b.getInput('AT1')?.connection)this.attach(b,'AT1',blockListIndex(a[1],a[2]));if(b.getInput('AT2')?.connection)this.attach(b,'AT2',blockListIndex(a[3],a[4]));return b;}
  else if(['round','ceil','floor'].includes(op)){b=this.newBlock('math_round',{OP:({round:'ROUND',ceil:'ROUNDUP',floor:'ROUNDDOWN'} as any)[op]});ins=['NUM'];}
  else{const single=({sqrt:'ROOT',abs:'ABS',neg:'NEG',ln:'LN',log10:'LOG10',exp:'EXP'} as any)[op];if(!single)throw new Error('表达式暂不能显示为积木：'+op);b=this.newBlock('math_single',{OP:single});ins=['NUM'];}
  ins.forEach((key,i)=>this.attach(b,key,a[i]??0));return b;
 }
 appendInstructions(nodes:Instruction[]):B.Block|null{
  let first:B.Block|null=null,last:B.Block|null=null;
  for(const a of nodes){let b:B.Block;const create=(type:string,fields:any={})=>this.newBlock(type,fields,a.id);const input=(key:string,v:any)=>this.attach(b,key,v);
   switch(a.op){
    case 'capture_rgbd':b=create('p_capture_rgbd');break;
    case 'trajectory':b=create('p_trajectory',{TRACK:a.trajectory_id,TIMES:a.times??1,SPEED:a.speed??1});break;
    case 'enable':case 'disable':case 'home':case 'zero':case 'rest':b=create('p_'+a.op);break;
    case 'speed':b=create('p_speed');input('VALUE',a.value);break;case 'wait':b=create('p_wait');input('SECONDS',a.seconds);break;
    case 'wait_until':b=create('p_wait_until');input('CONDITION',a.condition);input('TIMEOUT',a.timeout||10);break;
    case 'print':b=create('p_print');input('VALUE',a.value);break;
    case 'joint':case 'relative_joint':b=create(a.op=='joint'?'p_joint':'p_relative',{J:a.joint});input('ANGLE',a.angle);break;
    case 'movej':case 'linear_pose':{
     const name=typeof a.pose==='string'?a.pose:a.pose?.pose_ref;
     const explicitOffset=a.op==='linear_pose'?a.offset:undefined;
     const poseOffset=a.pose?.offset;
     const offset=poseOffset&&explicitOffset
      ?positionFields.map((_,i)=>calc('+',[poseOffset[i],explicitOffset[i]]))
      :poseOffset??explicitOffset;
     if(typeof name==='string'){
      if(offset){
       b=create('p_teach',{POSE:name,MODE:a.op,OFFSET:'on'});
       positionFields.forEach((axis,i)=>input(axis,offset[i]));
      }else b=create('p_teach',{POSE:name,MODE:a.op});
     }else if(a.pose&&typeof a.pose==='object'){
      b=create('p_move_value',{MODE:a.op});input('POSE',a.pose);
     }else{
      b=create('p_movej');a.q.forEach((v:any,i:number)=>input('Q'+(i+1),v));
     }
     break;
    }
    case 'shift':b=create('p_shift',{FRAME:a.frame||'base'});a.delta.forEach((v:any,i:number)=>input('XYZ'[i],v));break;
    case 'movej_xyz':case 'movel':
     b=create('p_cartesian',{MODE:a.op,ATT:a.quat?'quat':a.tool_z?'tool_z':a.rpy?'rpy':'keep'});
     positionFields.forEach((name,i)=>input(name,a.xyz[i]));
     if(a.quat)quaternionFields.forEach((name,i)=>input(name,a.quat[i]));
     if(a.tool_z)directionFields.forEach((name,i)=>input(name,a.tool_z[i]));
     if(a.rpy)['RX','RY','RZ'].forEach((name,i)=>input(name,a.rpy[i]));
     break;
    case 'rotate':
     if(a.quat){
      b=create('p_rotate_quat',{FRAME:a.frame||'base'});
      quaternionFields.forEach((name,i)=>input(name,a.quat[i]));
     }else{
      b=create('p_rotate',{FRAME:a.frame||'base',AXIS:a.axis||'z'});
      input('ANGLE',a.angle);
     }
     break;
    case 'gripper':b=create('p_gripper');input('WIDTH',a.width);input('EFFORT',a.effort??gripperDefaultEffort);break;
    case 'record':b=create('p_record',{NAME:a.name});break;
    case 'set':case 'change':{const variable=this.workspace.getVariable(a.name)||this.workspace.createVariable(a.name);b=create(a.op==='change'?'math_change':Array.isArray(a.value)?'p_save_list':'variables_set',{VAR:variable.getId()});input(a.op==='set'?'VALUE':'DELTA',a.value);break;}
    case 'repeat':b=create('controls_repeat_ext');input('TIMES',a.count);break;
    case 'for':{const variable=this.workspace.getVariable(a.name)||this.workspace.createVariable(a.name);b=create('controls_for',{VAR:variable!.getId()});input('FROM',a.start);input('TO',a.end);input('BY',a.step);break;}
    case 'while':b=create('controls_whileUntil',{MODE:a.until?'UNTIL':'WHILE'});input('BOOL',a.condition);break;
    case 'if':b=create('controls_if');(b as any).loadExtraState({hasElse:true});input('IF0',a.condition);for(const [key,nodes] of [['DO0',a.then],['ELSE',a.else]] as any){const head=this.appendInstructions(nodes||[]);if(head)b.getInput(key)!.connection!.connect(head.previousConnection!);}break;
    case 'call':b=create('procedures_callnoreturn');(b as any).loadExtraState({name:a.name,params:functionDefinitions[a.name]?.args||[]});(a.args||[]).forEach((v:any,i:number)=>input('ARG'+i,v));break;
    case 'list_remove':{const where=a.where||'FROM_START';b=create('lists_getIndex',{MODE:'REMOVE',WHERE:blockListWhere(where)});input('VALUE',a.list);if(b.getInput('AT')?.connection)input('AT',blockListIndex(where,a.index));break;}
    case 'list_set':{const where=a.where||'FROM_START';b=create('lists_setIndex',{MODE:a.mode||'SET',WHERE:blockListWhere(where)});input('LIST',a.list||{var:a.name});input('TO',a.value);if(b.getInput('AT')?.connection)input('AT',blockListIndex(where,a.index));break;}
    default:throw new Error('导入指令不支持：'+a.op);
   }
   if(a.body){const head=this.appendInstructions(a.body);if(head)b.getInput('DO')!.connection!.connect(head.previousConnection!);}
   if(a.breakpoint){b.data='breakpoint';b.setWarningText('断点');}
   if(!first)first=b;if(last)last.nextConnection!.connect(b.previousConnection!);last=b;
  }
  return first;
 }
 highlight(id:string|null){this.workspace.highlightBlock(id);}
 error(id:string,msg:string){const b=this.workspace.getBlockById(id);b?.setWarningText(msg,'runtime');this.highlight(id);if(b)this.workspace.centerOnBlock(id);}
 resize(){B.svgResize(this.workspace);}
 serialize(){return {...B.serialization.workspaces.save(this.workspace),listIndexBase:0};}
 undo(redo=false){this.workspace.undo(redo);}
 arrange(){this.workspace.cleanUp();}
 search(text:string){const hits=this.workspace.getAllBlocks(false).filter(b=>b.toString().includes(text));if(hits[0]){this.workspace.centerOnBlock(hits[0].id);this.highlight(hits[0].id);}return hits.length;}
 validateNumbers(){
  for(const block of this.workspace.getAllBlocks(false)){
   let warning:string|null=null;
   if(block.type==='p_gripper'){
    const width=block.getInputTargetBlock('WIDTH');
    if(width?.type==='math_number'){
     const value=Number(width.getFieldValue('NUM'));
     if(value<gripperMin||value>gripperMax)warning=`夹爪开度 ${gripperMin}～${gripperMax} mm`;
    }
   }
   if(['p_gripper','p_open','p_close'].includes(block.type)){
    const effort=block.type==='p_gripper'?block.getInputTargetBlock('EFFORT'):null;
    const value=block.type!=='p_gripper'?Number(block.getFieldValue('FORCE')):
     effort?.type==='math_number'?Number(effort.getFieldValue('NUM')):NaN;
    if(value<0||value>gripperMaxEffort)warning=[warning,`夹爪力度 0～${gripperMaxEffort} ${gripperUnit}`].filter(Boolean).join('\n');
   }
   if(this.limits.length&&['p_joint','p_movej'].includes(block.type)){
    const single=block.type==='p_joint';
    const joints=single?[Number(block.getFieldValue('J'))]:jointNumbers();
    for(const joint of joints){
     const angle=block.getInputTargetBlock(single?'ANGLE':'Q'+joint);
     if(angle?.type!=='math_number')continue;
     const value=Number(angle.getFieldValue('NUM')),[low,high]=this.limits[joint-1];
     if(value<low||value>high)warning=`J${joint} 范围 ${low.toFixed(1)}°～${high.toFixed(1)}°。`;
    }
   }
   block.setWarningText(warning,'input-limit');
   block.getSvgRoot()?.classList.toggle('piper-invalid',!!warning);
  }
 }
 private minimapPending=false;
 drawMinimap(){
  if(this.minimapPending)return;
  this.minimapPending=true;
  void B.renderManagement.finishQueuedRenders().then(()=>{
   this.minimapPending=false;
   this.paintMinimap();
  });
 }
 private paintMinimap(){
  const canvas=this.minimap,ctx=canvas.getContext('2d')!;
  canvas.style.background='var(--surface, #fff)';
  canvas.style.opacity='1';
  canvas.style.left=((this.workspace.getToolbox()?.getWidth()??0)+10)+'px';
  ctx.clearRect(0,0,112,74);
  canvas.onclick=null;
  // A collapsed block hides its inputs, but not the next statement.
  const visible:B.BlockSvg[]=[];
  const pending=this.workspace.getTopBlocks(false);
  while(pending.length){
   const b=pending.pop()!;
   if(b.isInsertionMarker())continue;
   visible.push(b);
   if(b.isCollapsed()){
    const next=b.getNextBlock();
    if(next)pending.push(next);
   }else pending.push(...b.getChildren(false));
  }
  const rects=visible
   .map(b=>({b,p:b.getRelativeToSurfaceXY(),w:b.width,h:b.height}))
   .filter(r=>r.w>0&&r.h>0);
  if(!rects.length)return;
  const minX=Math.min(...rects.map(r=>r.p.x)),minY=Math.min(...rects.map(r=>r.p.y));
  const width=Math.max(...rects.map(r=>r.p.x+r.w))-minX;
  const height=Math.max(...rects.map(r=>r.p.y+r.h))-minY;
  const scale=Math.min(102/width,64/height);
  const points=rects.map(({b,p,w,h})=>{
   const x=(112-width*scale)/2+(p.x-minX)*scale,y=(74-height*scale)/2+(p.y-minY)*scale;
   ctx.fillStyle=b.getColour();
   const rw=Math.max(1,w*scale),rh=Math.max(1,h*scale);
   const outline=b.getSvgRoot().querySelector(':scope > path.blocklyPath')?.getAttribute('d');
   if(outline){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    const shape=new Path2D(outline);
    ctx.fill(shape);
    ctx.strokeStyle=b.getColour();ctx.lineWidth=.65/scale;ctx.stroke(shape);ctx.restore();
   }else ctx.fillRect(x,y,rw,rh);
   return {x,y,rw,rh,b};
  });
  canvas.onclick=e=>{
   const distance=(p:typeof points[number])=>Math.hypot(p.x-e.offsetX,p.y-e.offsetY);
   const nearest=points.slice().reverse().find(p=>e.offsetX>=p.x&&e.offsetX<=p.x+p.rw&&e.offsetY>=p.y&&e.offsetY<=p.y+p.rh)
    ??points.reduce((a,b)=>distance(a)<distance(b)?a:b);
   this.workspace.centerOnBlock(nearest.b.id);this.highlight(nearest.b.id);
  };
 }
}
