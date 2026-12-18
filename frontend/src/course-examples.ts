// Plain project operations keep the exercises editable and exportable.
const log=(value:unknown)=>({op:'print',value});
const measure=(metric:string,color='blue')=>({get:'obb',color,metric});
const sample=(...body:unknown[])=>[{op:'capture_rgbd'},
 {op:'if',condition:measure('visible'),then:body,else:[log('未识别到蓝长方块，请检查遮挡')]}];
const joint=(index:number)=>({get:'joint',index});

const trig=(fn:string)=>({calc:'*',args:[20,{calc:fn,args:[{var:'角度'}]}]});
const ready=[{op:'enable'},{op:'speed',value:30}];
function lesson(id:string,name:string,description:string,program:unknown[],level=2){
 return {file:id+'.piper.json',name,description,level,program,schema:1,robot_id:'piper',poses:{}};
}
// Base-frame centres (mm) near FK(q) using each model's default tool.
export const paths:Record<string,{q:number[],center:number[]}> = {
 piper:{q:[0,55,-75,0,35,0],center:[300,0,450]},
 piper_x:{q:[0,40,-50,0,15,0],center:[304,-46,490]},
 nero:{q:[0,-30,0,60,0,10,0],center:[-66,30,790]},
 midi:{q:[0,65,-70,0,-25,0],center:[112,-5,301]}
};
const calc=(calc:string,...args:unknown[])=>({calc,args});
const set=(name:string,value:unknown)=>({op:'set',name,value});
const read=(name:string)=>({var:name});
const decide=(condition:unknown,yes:string,no:string)=>({op:'if',condition,then:[log(yes)],else:[log(no)]});
function motion(id:string){
 const {q,center:[x,y,z]}=paths[id];
 const line=(x:unknown,y:unknown)=>({op:'movel',xyz:[x,y,z]});
 const start=[...ready,{op:'movej',q}];
 const axes=id==='nero'?[2,4,7]:[2,3];
 const feedback=(point:string)=>[log(point+' '+axes.map(j=>'J'+j).join('、')+' / °'),...axes.map(j=>log(joint(j)))];
 return [
 lesson('03-arc','直线与圆弧 · 弦长实验','先沿 X 走直线，再用 20 mm 半径的四分之一圆比较采样步长。',[
  ...start,line(x,y),line(x+20,y),{op:'for',name:'角度',start:10,end:90,step:10,
   body:[line(calc('+',x,trig('cos')),y===0?trig('sin'):calc('+',y,trig('sin')))]}],3),
 lesson('02-ik','IK · 末端与关节',(id==='piper'?'重置桌面工位后，':'')+'比较两次定位的关节角，单位为度。',[
  ...start,line(x+10,y),...feedback('第一点'),line(x+25,y),...feedback('第二点')])];
}
const vision=[
 lesson('04-rgbd','视觉提取 · 颜色与可见性','采集一帧，逐色判断。对照相机识别输入和日志。',[
  {op:'capture_rgbd'},...['red','blue','yellow'].map((color,i)=>{
   const name=['红','蓝','黄'][i];
   return {op:'if',condition:measure('visible',color),then:[log(name+'色可见')],else:[log(name+'色未检出')]};
  })]),
 lesson('07-obb','OBB · 长宽与方向','测量蓝长方块，比较长轴角与夹爪闭合轴。',sample(
  log('长、宽、高 / mm'),...['length','width','height'].map(k=>log(measure(k))),log('长轴角 / °'),log(measure('yaw')))),
 lesson('08-grasp','GraspNet · 抓取候选','运行积木检查开口。进入浏览器 MuJoCo，选择绿色候选并单独执行抓放。',sample(
  {op:'set',name:'预开口',value:{calc:'+',args:[measure('width'),10]}},log('预开口 / mm'),log({var:'预开口'}),
  {op:'if',condition:{calc:'<=',args:[{var:'预开口'},65]},then:[log('宽度通过，仍需检查可达性与碰撞')],else:[log('超过教学阈值')]}) ,3),
 lesson('05-camera','手眼 · 相机与基座坐标','读取检测来源和基座系 XYZ，结合深度图讨论外参。',sample(
  log('来源相机'),log(measure('camera')),log('基座 XYZ / mm'),...['x','y','z'].map(k=>log(measure(k))))),
];
const action=lesson('01-action','Action · 目标与反馈','本地流程类比。比较 J1 目标和到位读数，再观察任务终态。',[
  ...ready,{op:'set',name:'目标角',value:10},log('目标 J1 / °'),log({var:'目标角'}),
  {op:'joint',joint:1,angle:{var:'目标角'}},log('到位反馈 J1 / °'),log(joint(1)),{op:'wait',seconds:2},log('已执行到程序末尾')]);

// Synthetic observations only. No sensor, physics or actuator operations.
const samples=[
 lesson('04-rgbd','视觉提取 · 红色阈值','使用 OpenCV HSV 样本，改变色相并查看掩膜值。',[
  set('色相',178),set('饱和度',200),set('明度',180),
  decide(calc('and',calc('or',calc('<=',read('色相'),10),calc('>=',read('色相'),170)),
   calc('and',calc('>=',read('饱和度'),80),calc('>=',read('明度'),60))),'红色掩膜 255','背景 0')]),
 lesson('07-obb','OBB · 长宽与方向','由长轴方向求短轴方向，角度按 180° 周期归一化。',[
  set('长边',60),set('短边',24),set('长轴角',120),
  decide(calc('>',read('长边'),read('短边')),'长短轴可区分','请检查尺寸或方向歧义'),
  log('短轴角 / °'),log(calc('%',calc('+',read('长轴角'),90),180))]),
 lesson('08-grasp','GraspNet · 抓取候选','比较候选开口和假设的工具上限，不控制夹爪。',[
  set('工件宽',54),set('单侧余量',5),set('假设上限',70),
  set('预开口',calc('+',read('工件宽'),calc('*',2,read('单侧余量')))),log('预开口 / mm'),log(read('预开口')),
  decide(calc('<=',read('预开口'),read('假设上限')),'开口初筛通过，仍需检查姿态与碰撞','开口不足')]),
 lesson('05-camera','手眼 · 相机与基座坐标','平行坐标轴下，从像素和深度求基座系 X。',[
  set('像素u',350),set('主点u',320),set('焦距像素',600),set('深度',400),set('相机原点X',100),
  set('相机系X',calc('/',calc('*',calc('-',read('像素u'),read('主点u')),read('深度')),read('焦距像素'))),
  log('基座 X / mm'),log(calc('+',read('相机原点X'),read('相机系X')))]),
];
const sorting=lesson('09-sort','传统视觉抓取 · 三色分拣决策','使用三色检测样本，记录目标托盘或跳过原因。',[
 ...['红','蓝','黄'].flatMap((color,i)=>[set(color+'色可见',i===1?0:1),
  decide(calc('==',read(color+'色可见'),1),color+'色 → '+(i+1)+' 号托盘',color+'色未检出，跳过')])]);
export function courseLabs(id:string){
 const labs=[...motion(id),...(id==='midi'?samples:vision),action,...(id==='midi'?[sorting]:[])];
 return labs.map(l=>({...l,robot_id:id,file:id==='piper'?l.file:id+'-'+l.file}));
}
const legacy=new Set('01-hello 02-wave 03-nod 04-teach 05-pick-place 06-square 07-circle 08-pallet 09-tower 10-dance 11-react'.split(' ').map(id=>id+'.piper.json'));
export function library(items:{file:string}[],labs:ReturnType<typeof courseLabs>){
 return [...labs,...items.filter(item=>labs[0].robot_id!=='piper'||!legacy.has(item.file))];
}
