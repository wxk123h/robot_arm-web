// Plain project operations keep the exercises editable and exportable.
const log=(value:unknown)=>({op:'print',value});
const measure=(metric:string,color='blue')=>({get:'obb',color,metric});
const sample=(...body:unknown[])=>[{op:'capture_rgbd'},
 {op:'if',condition:measure('visible'),then:body,else:[log('未识别到蓝长方块，请检查遮挡')]}];
const joint=(index:number)=>({get:'joint',index});
const line=(x:unknown,y:unknown)=>({op:'movel',xyz:[x,y,450]});
const trig=(fn:string)=>({calc:'*',args:[20,{calc:fn,args:[{var:'角度'}]}]});
const ready=[{op:'enable'},{op:'speed',value:30}];
function lesson(id:string,name:string,description:string,program:unknown[],level=2){
 return {file:id+'.piper.json',name,description,level,program,schema:1,robot_id:'piper',poses:{}};
}
export const labs=[
 lesson('03-arc','直线与圆弧 · 弦长实验','先沿 X 走直线，再用 20 mm 半径的四分之一圆比较采样步长。',[
  ...ready,{op:'movej',q:[0,55,-75,0,35,0]},line(300,0),line(320,0),{op:'for',name:'角度',start:10,end:90,step:10,
   body:[line({calc:'+',args:[300,trig('cos')]},trig('sin'))]}],3),
 lesson('02-ik','IK · 末端与关节','重置桌面工位后，比较两次定位的 J2、J3 角度。',[
  ...ready,{op:'movej',q:[0,55,-75,0,35,0]},line(310,0),log('第一点 J2、J3 / °'),log(joint(2)),log(joint(3)),
  line(325,0),log('第二点 J2、J3 / °'),log(joint(2)),log(joint(3))]),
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
 lesson('01-action','Action · 目标与反馈','本地流程类比。比较 J1 目标和到位读数，再观察任务终态。',[
  ...ready,{op:'set',name:'目标角',value:10},log('目标 J1 / °'),log({var:'目标角'}),
  {op:'joint',joint:1,angle:{var:'目标角'}},log('到位反馈 J1 / °'),log(joint(1)),{op:'wait',seconds:2},log('已执行到程序末尾')])
];
const legacy=new Set('01-hello 02-wave 03-nod 04-teach 05-pick-place 06-square 07-circle 08-pallet 09-tower 10-dance 11-react'.split(' ').map(id=>id+'.piper.json'));
export function library(items:{file:string}[]){
 return [...labs,...items.filter(item=>!legacy.has(item.file))];
}
