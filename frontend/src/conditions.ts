import * as B from 'blockly';

const colour = '#52617D';
let jointCount=6;
export function configureConditionJoints(count:number){jointCount=count;}
let poseNames:()=>string[]=()=>[];
export function setConditionPoseNames(names:()=>string[]) { poseNames=names; }
const validPoseName=(name:unknown):name is string=>typeof name==='string'&&name.trim().length>0&&name.length<=80&&name!=='__none__';

// Keep a named reference from imported projects, including names created later
// by a record block. A missing name must not silently become the first pose.
class PoseConditionNameField extends B.FieldDropdown {
  private referencedName?:string;
  constructor() {
    super(function(this:B.FieldDropdown):[string,string][] {
      const names=[...new Set(poseNames().filter(validPoseName))];
      const recorded=[...new Set((this.getSourceBlock()?.workspace.getAllBlocks(false)??[])
        .filter(block=>block.type==='p_record').map(block=>block.getFieldValue('NAME')).filter(validPoseName))];
      const current=(this as PoseConditionNameField).referencedName??this.getValue();
      const options:[string,string][]=[['选择姿态','__none__'],...names.map((name):[string,string]=>[name,name])];
      for(const name of recorded)if(!names.includes(name))options.push([name+'（程序记录）',name]);
      if(validPoseName(current)&&!names.includes(current)&&!recorded.includes(current))options.push([current+'（运行时查找）',current]);
      return options;
    });
  }
  protected override doClassValidation_(value:string):string|null {
    if(value!=='__none__'&&!validPoseName(value))return null;
    this.referencedName=value;
    this.getOptions(false);
    return super.doClassValidation_(value)??null;
  }
}
const joint = {type:'field_dropdown', name:'J', options:()=>Array.from({length:jointCount},(_,i)=>['J'+(i+1),String(i+1)] as [string,string])};
const order = {type:'field_dropdown', name:'OP', options:[['≥','>='],['≤','<='],['>','>'],['<','<']]};
const number = (name:string,value:number,min?:number)=>({type:'field_number',name,value,min});
const predicate = (type:string,message0:string,args0:unknown[],tooltip:string)=>({
  type,message0,args0,tooltip,output:'Boolean',colour,inputsInline:true,
});

export const conditionChoices = [
  ['关节到达角度','JOINT_AT','p_joint_at'],
  ['已移动到姿态','POSE_AT','p_pose_at'],
  ['关节角度比较','JOINT_TEST','p_joint_test'],
  ['夹爪是否夹持物体','HOLDING','p_holding'],
  ['夹爪开度比较','GRIPPER','p_gripper_test'],
  ['末端坐标比较','TCP','p_tcp_test'],
  ['运行时间达到','TIME','p_time_test'],
] as const;

B.defineBlocksWithJsonArray([
  predicate('p_joint_at','%1 到达 %2 °（允许误差 ± %3 °）',
    [joint,number('TARGET',30),number('TOL',0.5,0.001)],
    '用当前关节反馈判断。目标 30°、误差 ±0.5° 时，29.5° 到 30.5°（含边界）均成立。'),
  predicate('p_joint_test','%1 当前角度 %2 %3 °',[joint,order,number('TARGET',30)],'每次判断时读取指定关节的角度。'),
  predicate('p_holding','夹爪是否夹持物体',[],'仅原生 MuJoCo 工位。两侧指垫对同一工件的接触力均超过 0.08 N。不能保证后续不会滑落。'),
  predicate('p_gripper_test','夹爪开度 %1 %2 mm',[order,number('TARGET',5,0)],'比较当前开度与阈值。开度本身不能证明已经抓牢。'),
  predicate('p_tcp_test','末端 %1 %2 %3 mm',[
    {type:'field_dropdown',name:'AXIS',options:[['X','1'],['Y','2'],['Z','3']]}, order, number('TARGET',100)],
    '以当前关节反馈和工具偏移计算基座坐标系中的 TCP 位置。'),
  predicate('p_time_test','运行时间达到 %1 秒',[number('TARGET',1,0)],'运行时间大于或等于设定秒数时成立。'),
]);

B.Blocks.p_pose_at={init:function(this:B.Block) {
  this.appendDummyInput().appendField('已移动到姿态').appendField(new PoseConditionNameField(),'POSE')
    .appendField('允许误差 ±').appendField(new B.FieldNumber(.5,0,1e9),'TOL').appendField('°');
  this.setOutput(true,'Boolean');this.setColour(colour);this.setInputsInline(true);
  this.setTooltip('按运行时姿态库的全部关节角逐轴判断，包含误差边界；不判断夹爪，也不会下发移动。运行中先记录的同名姿态也可使用。');
}};

const calc=(op:string,...args:unknown[])=>({calc:op,args});
export function compilePredicate(b:B.Block) {
  const target=Number(b.getFieldValue('TARGET'));
  const axis=()=>({get:'joint',index:Number(b.getFieldValue('J'))});
  switch(b.type){
    case 'p_holding': return {get:'holding'};
    case 'p_pose_at': {
      const pose=b.getFieldValue('POSE'),tolerance=b.getFieldValue('TOL');
      if(!validPoseName(pose))throw new Error('请选择要判断的姿态；此条件不会移动机械臂。');
      if(typeof tolerance!=='number'||!Number.isFinite(tolerance)||tolerance<0||tolerance>1e9)
        throw new Error('姿态允许误差必须是非负有限角度。');
      return {get:'at_pose',pose,tolerance};
    }
    case 'p_joint_at': return calc('<=',calc('abs',calc('-',axis(),target)),Number(b.getFieldValue('TOL')));
    case 'p_joint_test': return calc(b.getFieldValue('OP'),axis(),target);
    case 'p_tcp_test': return calc(b.getFieldValue('OP'),{get:'ee',index:Number(b.getFieldValue('AXIS'))},target);
    case 'p_gripper_test': return calc(b.getFieldValue('OP'),{get:'gripper'},target);
    case 'p_time_test': return calc('>=',{get:'time'},target);
  }
}

// Restore a readable robot predicate when importing an AST without a workspace.
// Only recognize an exact shape representable by its fields; leave other expressions intact.
export function identifyPredicate(x:any):{type:string;fields:Record<string,number|string>}|undefined {
  if(x?.get==='holding')return {type:'p_holding',fields:{}};
  if(x?.get==='at_pose') {
    const tolerance=x.tolerance===undefined?.5:x.tolerance;
    if(validPoseName(x.pose)&&typeof tolerance==='number'&&Number.isFinite(tolerance)&&tolerance>=0&&tolerance<=1e9)
      return {type:'p_pose_at',fields:{POSE:x.pose,TOL:tolerance}};
    throw new Error('姿态判断需要有效名称和非负有限角度误差。');
  }
  if (!Array.isArray(x?.args)||x.args.length!==2||!['>=','<=','>','<'].includes(x.calc)) return;
  const [a,value]=x.args;
  if (typeof value!=='number'||!Number.isFinite(value)) return;
  const jointId=(n:unknown)=>Number.isInteger(n)&&Number(n)>=1&&Number(n)<=jointCount;
  const diff=a?.calc==='abs'&&a.args?.length===1?a.args[0]:null;
  if(x.calc==='<='&&value>=0.001&&diff?.calc==='-'&&diff.args?.length===2){
    const [sensor,angle]=diff.args;
    if(sensor?.get==='joint'&&jointId(sensor.index)&&Number.isFinite(angle))
      return {type:'p_joint_at',fields:{J:sensor.index,TARGET:angle,TOL:value}};
  }
  if(a?.get==='joint'&&jointId(a.index))return {type:'p_joint_test',fields:{J:a.index,OP:x.calc,TARGET:value}};
  if(a?.get==='ee'&&[1,2,3].includes(a.index))return {type:'p_tcp_test',fields:{AXIS:a.index,OP:x.calc,TARGET:value}};
  if(a?.get==='gripper'&&value>=0)return {type:'p_gripper_test',fields:{OP:x.calc,TARGET:value}};
  if(a?.get==='time'&&x.calc==='>='&&value>=0)return {type:'p_time_test',fields:{TARGET:value}};
}

// A menu choice inserts a normal editable output block. The empty socket is
// restored by Blockly if the user later drags the predicate elsewhere.
B.Extensions.register('piper_choose_condition',function(this:B.Block) {
  const source=this;
  (source.getField('VALUE') as B.FieldDropdown).setValidator(choice=>{
    const spec=conditionChoices.find(([,key])=>key===choice);
    if(!spec)return choice;
    const parent=source.outputConnection?.targetConnection;
    const workspace=source.workspace;
    if(!parent||!(workspace instanceof B.WorkspaceSvg)||workspace.isFlyout||workspace.options.readOnly)return null;
    queueMicrotask(()=>{
      if(source.isDisposed()||workspace.options.readOnly||parent.targetBlock()!==source)return;
      replaceCondition(parent,source,choice);
    });
    return null;
  });
});

type ConnectedValue = {type:string; fields?: Record<string,string>};

const replacementBlocks: Record<string, ConnectedValue> = {
  ...Object.fromEntries(conditionChoices.map(([, key, type])=>[key,{type}])),
  AND:{type:'logic_operation',fields:{OP:'AND'}},
  OR:{type:'logic_operation',fields:{OP:'OR'}},
  NOT:{type:'logic_negate'}, COMPARE:{type:'logic_compare'},
  TRUE:{type:'logic_boolean',fields:{BOOL:'TRUE'}},
  FALSE:{type:'logic_boolean',fields:{BOOL:'FALSE'}},
};

function replacementOptions(): [string,string][] {
  return [
    ['换条件','MENU'], ...conditionChoices.map(([label,key]):[string,string]=>[label,key]),
    ['数值或文字比较','COMPARE'], ['两个判断都成立','AND'], ['任一判断成立','OR'],
    ['判断不成立','NOT'], ['恒为真','TRUE'], ['恒为假','FALSE'], ['清空此条件','CLEAR'],
  ];
}

/** A command menu on the owning socket survives replacement of its child.
 * A named field lets mutators and restored projects locate it. The selection
 * is an editor command and is never saved as a program field.
 */
class ConditionMenu extends B.FieldDropdown {
  override isSerializable() { return false; }
}

export function syncConditionMenus(block:B.Block) {
  if (!(block instanceof B.BlockSvg) || block.workspace.isFlyout || block.isInsertionMarker()) return;
  for (const input of block.inputList) {
    const slot=input.connection;
    if (!slot || slot.type!==B.ConnectionType.INPUT_VALUE || !slot.getCheck()?.includes('Boolean')) continue;
    const fieldName='RESELECT_'+input.name;
    const child=slot.targetBlock();
    const menu=block.getField(fieldName);
    if (!child || (child.isShadow() && child.type==='p_input_boolean')) {
      if (menu) input.removeField(fieldName);
      continue;
    }
    if (menu) continue;
    const field=new ConditionMenu(replacementOptions(),choice=>{
      const previous=slot.targetBlock();
      if (choice==='MENU' || !previous || !block.isEditable()) return null;
      queueMicrotask(()=>{
        if (block.isDisposed() || !block.isEditable() || previous.isDisposed() || slot.targetBlock()!==previous) return;
        replaceCondition(slot, previous, choice);
      });
      return null;
    });
    input.appendField(field,fieldName);
  }
}

function replaceCondition(slot:B.Connection,previous:B.Block,choice:string) {
  const workspace=previous.workspace;
  if (!(workspace instanceof B.WorkspaceSvg) || workspace.options.readOnly) return;
  const spec=replacementBlocks[choice];
  if (!spec && choice!=='CLEAR') return;
  // Choosing the active type again should not erase the user's parameters.
  if (spec?.type===previous.type) {
    for (const [name,value] of Object.entries(spec.fields??{})) {
      if (previous.getFieldValue(name)!==value) previous.setFieldValue(value,name);
    }
    return;
  }
  const group=B.Events.getGroup();
  if (!group) B.Events.setGroup(true);
  try {
    if (!previous.isShadow()) previous.dispose(false);
    if (choice==='CLEAR') {
      const restored=slot.targetBlock();
      if (restored?.type==='p_input_boolean') restored.setFieldValue('UNSET','VALUE');
      else slot.setShadowState({type:'p_input_boolean',fields:{VALUE:'UNSET'}});
    } else {
      // append records creation, fields and connection in the same undo group.
      const next=B.serialization.blocks.append(spec,workspace,{recordUndo:true});
      if (!slot.connect(next.outputConnection!)) next.dispose(false);
    }
  } finally {
    B.Events.setGroup(group);
  }
}
