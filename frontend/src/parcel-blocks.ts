import * as B from 'blockly';
import type {defaults,Formula} from './parcel';

const number=(name:string,value:number,min:number,max:number)=>({type:'field_number',name,value,min,max,precision:1});
const dropdown=(name:string,options:string[][])=>({type:'field_dropdown',name,options});
const bins=[['左箱','-1'],['右箱','1']];
const value=(name:string)=>({type:'input_value',name,check:'Number'});
const defs=[
 {type:'parcel_start',message0:'启动传送带 %1 mm/s　间隔 %2 秒',args0:[number('SPEED',40,0,150),number('DELAY',8,2,15)]},
 {type:'parcel_detect',message0:'循环读取全局 RGB-D　跟踪 %1',args0:[dropdown('FILTER',[['全部','both'],['仅白袋','white'],['仅黑袋','black']])]},
 {type:'parcel_basic',message0:'动态抓取并按颜色分拣'},
 {type:'parcel_predict',message0:'预测位移 mm = %1',args0:[value('DELTA')]},
 {type:'parcel_grip',message0:'夹取方式 %1',args0:[dropdown('MODE',[['跟随下降','follow'],['预测拦截','predict'],['固定点','fixed'],['无补偿','none']])]},
 {type:'parcel_sort',message0:'如果是白袋放入 %1　否则放入 %2',args0:[dropdown('WHITE',bins),dropdown('BLACK',bins)]}
].map((d,i)=>({...d,colour:[199,174,213,264,224,37][i],...(i?{previousStatement:null}:{}),...([2,5].includes(i)?{}:{nextStatement:null})}));
const exprDefs=[
 {type:'parcel_measure',message0:'%1',args0:[dropdown('KEY',[['设定带速 mm/s','speed'],['视觉估速 mm/s','velocity'],['距接触 s','seconds'],['观测 Y mm','y']])]},
 {type:'parcel_number',message0:'%1',args0:[{type:'field_number',name:'NUM',value:1}]},
 {type:'parcel_math',message0:'%1 %2 %3',args0:[value('A'),dropdown('OP',[['×','*'],['＋','+'],['−','-'],['÷','/']]),value('B')],inputsInline:true},
].map(d=>({...d,colour:262,output:'Number'}));
function expression(b:B.Block|null,depth=0):Formula{
 if(!b||!b.isEnabled()||depth>10)throw Error('请连接完整的数值表达式，嵌套不超过 10 层');
 if(b.type==='parcel_number')return Number(b.getFieldValue('NUM'));
 if(b.type==='parcel_measure')return b.getFieldValue('KEY');
 if(b.type!=='parcel_math')throw Error('无效的运算积木');
 return [b.getFieldValue('OP'),expression(b.getInputTargetBlock('A'),depth+1),expression(b.getInputTargetBlock('B'),depth+1)];
}
export function parcelBlocks(node:HTMLElement,robot:string){
 if(!B.Blocks.parcel_start)B.defineBlocksWithJsonArray([...defs,...exprDefs]);
 const ws=B.inject(node,{media:'./blockly-media/',toolbox:{kind:'flyoutToolbox',contents:[...defs,...exprDefs].map(d=>({kind:'block',type:d.type}))},
  zoom:{controls:true,startScale:.8},move:{scrollbars:true,drag:true},trashcan:true, sounds:false});
 const key='parcel-blocks-v2-'+robot;
 function example(advanced:boolean){
  ws.clear();
  let tail:B.BlockSvg|undefined;
  for(const i of advanced?[0,1,3,4,5]:[0,1,2]){
   const b=ws.newBlock(defs[i].type);b.initSvg();b.render();
   if(i===3){
    const product=ws.newBlock('parcel_math');product.initSvg();product.render();
    for(const [input,key] of [['A','speed'],['B','seconds']]){
     const field=ws.newBlock('parcel_measure');field.setFieldValue(key,'KEY');field.initSvg();field.render();
     product.getInput(input)!.connection!.connect(field.outputConnection!);
    }
    b.getInput('DELTA')!.connection!.connect(product.outputConnection!);
   }
   if(tail)tail.nextConnection!.connect(b.previousConnection!);else b.moveBy(24,24);
   tail=b;
  }
 }
 try{
  const data=localStorage.getItem(key);
  if(data)B.serialization.workspaces.load(JSON.parse(data),ws);else example(true);
 }catch{example(true);}
 const resize=new ResizeObserver(()=>B.svgResize(ws));resize.observe(node);
 function save(){localStorage.setItem(key,JSON.stringify(B.serialization.workspaces.save(ws)));}
 function compile(cfg:typeof defaults){
  const top=ws.getTopBlocks(true);
  const chain:B.Block[]=[];
  for(let b:B.Block|null=top[0];b;b=b.getNextBlock())if(b.isEnabled())chain.push(b);
  const sequence=chain.map(b=>defs.findIndex(d=>d.type===b.type)).join();
  if(top.length!==1||!['0,1,2','0,1,3,4,5'].includes(sequence))throw Error('请连接启动、识别，再接基础分拣，或依次接预测、夹取和分类积木');
  const [start,detect,predict,grip,sort]=chain;
  save();
  return {...cfg,speed:+start.getFieldValue('SPEED'),interval:+start.getFieldValue('DELAY'),
   filter:detect.getFieldValue('FILTER'),strategy:grip?.getFieldValue('MODE')??'follow',
   formula:sort?expression(predict.getInputTargetBlock('DELTA')):null,whiteBin:sort?+sort.getFieldValue('WHITE'):-1,blackBin:sort?+sort.getFieldValue('BLACK'):1};
 }
 return {example,compile,dispose(){resize.disconnect();try{save();}finally{ws.dispose();}}};
}
