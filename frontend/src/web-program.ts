const ops=new Set('capture_rgbd movej_xyz movel enable disable home zero rest speed wait wait_until print movej joint relative_joint gripper record set change repeat while for if call checkpoint trajectory'.split(' '));
function requireValue(ok:any,message:string){if(!ok)throw Error(message);}
function count(n:number){requireValue(Number.isInteger(n)&&n>=0&&n<=1000,'循环次数超限');return n;}
export function program(c:any,read:()=>any,robotId='piper'){
 const {project:p,tracks}=c;
 requireValue(p.schema===1&&(p.robot_id||'piper')===robotId,'工程版本或机型不匹配');
 requireValue(!c.from_block&&!c.single,'暂不支持从指定积木开始或单步');
 const vars=new Map(),functions=new Map<string,any>(Object.entries(p.functions||{}));
 const poses=new Map<string,any>(Object.entries(p.poses||{}));
 function check(nodes:any[],depth=0){
  requireValue(Array.isArray(nodes)&&depth<=32,'积木嵌套过深');
  for(const n of nodes){
   requireValue(ops.has(n.op),'静态版不支持积木 '+n.op);
   if(n.op==='call')requireValue(functions.has(n.name)&&(functions.get(n.name).args||[]).length===(n.args||[]).length,'函数不存在或参数错误 '+n.name);
   if(n.op==='trajectory')requireValue(tracks[n.trajectory_id]?.samples?.length>1,'缺少轨迹 '+n.trajectory_id);
   for(const key of ['body','then','else'])if(n[key])check(n[key],depth+1);
  }
 }
 check(p.program);
 functions.forEach(f=>check(f.body||[]));
 let budget=20000;
 function bool(x:any){requireValue(typeof x==='boolean','需要布尔条件');return x;}
 function value(x:any):any{
  if(x===null||typeof x!=='object')return x;
  if(Array.isArray(x))return x.map(value);
  if('var' in x){requireValue(vars.has(x.var),'变量未定义 '+x.var);return vars.get(x.var);}
  if(x.get){
   const s=read();
   if(x.get==='joint')return s.q[value(x.index??1)-1];
   if(x.get==='gripper')return s.gripper;
   if(x.get==='time')return s.elapsed;
   if(x.get==='obb'){
    const result=s.detections[x.color];
    if(x.metric==='visible')return !!result;
    if(!result)throw Error('当前没有可用识别结果 '+x.color);
    if(x.metric==='camera')return result.camera;
    if(x.metric==='yaw'&&x.color==='yellow')throw Error('直立圆柱没有唯一长轴方向');
    // Convert sensor metres and radians at the Blockly boundary only.
    const metrics:Record<string,number>={x:result.x,y:result.y,z:result.z,
     length:result.length*1000,width:result.breadth*1000,height:(result.top-result.support)*1000,
     top_z:result.top*1000,yaw:result.heading*180/Math.PI};
    if(!Number.isFinite(metrics[x.metric]))throw Error('未知 OBB 指标 '+x.metric);
    return metrics[x.metric];
   }
   if(x.get==='holding')return s.holding;
   throw Error('未支持的传感量 '+x.get);
  }
  if(x.calc==='and')return x.args.every((v:any)=>bool(value(v)));
  if(x.calc==='or')return x.args.some((v:any)=>bool(value(v)));
  const [a,b]=(x.args||[]).map(value);
  switch(x.calc){
   case '+':return a+b;case '-':return a-b;case '*':return a*b;case '/':return a/b;case '%':return a%b;
   case '==':return a===b;case '!=':return a!==b;case '>':return a>b;case '<':return a<b;
   case '>=':return a>=b;case '<=':return a<=b;case 'not':return !bool(a);
   case 'sin':return Math.sin(a*Math.PI/180);case 'cos':return Math.cos(a*Math.PI/180);
   case 'neg':return -a;case 'abs':return Math.abs(a);
   default:throw Error('未支持的表达式 '+JSON.stringify(x).slice(0,80));
  }
 }
 function* walk(nodes:any[],depth=0):Generator<any>{
  requireValue(depth<=12,'函数调用超限');
  for(const n of nodes){
   requireValue(--budget>=0,'程序执行次数超限');
   const {op,name,id}=n;
   switch(op){
    case 'call':{
     const f=functions.get(name),params=f.args||[],args=(n.args||[]).map(value);
     const saved=params.map((k:string)=>[k,vars.has(k),vars.get(k)]);
     params.forEach((k:string,i:number)=>vars.set(k,args[i]));
     yield* walk(f.body,depth+1);
     for(const [key,had,v] of saved)had?vars.set(key,v):vars.delete(key);
     break;
    }
    case 'if':yield* walk((bool(value(n.condition))?n.then:n.else)||[],depth);break;
    case 'for':case 'repeat':case 'while':{
     const start=value(n.start),step=value(n.step);
     if(op==='for')requireValue(Number.isFinite(step)&&step!==0,'循环步长无效');
     const size=op==='repeat'?count(value(n.count)):op==='for'?count(Math.max(0,Math.floor((value(n.end)-start)/step)+1)):1001;
     for(let i=0;i<size;i++){
      if(op==='while'&&bool(value(n.condition))===!!n.until)break;
      requireValue(i<1000,'条件循环超限');
      if(op==='for')vars.set(name,start+i*step);
      yield {op:'checkpoint',id};
      yield* walk(n.body||[],depth);
     }
     break;
    }
    case 'set':case 'change':vars.set(name,op==='change'?(vars.get(name)||0)+value(n.value):value(n.value));break;
    case 'record':poses.set(name,read());break;
    case 'trajectory':for(let i=0;i<count(n.times??1);i++)yield {op,id,samples:tracks[n.trajectory_id].samples};break;
    case 'movej':{
     const ref=n.pose;
     if(ref?.offset?.some((v:number)=>v!==0))throw Error('暂不支持点位偏移');
     const q=ref?poses.get(ref.pose_ref??ref)?.q:value(n.q);
     requireValue(q,'示教点不存在');yield {op,q,id};break;
    }
    case 'wait_until':yield {op,id,test:()=>bool(value(n.condition)),timeout:value(n.timeout??10)};break;
    default:yield Object.fromEntries(Object.entries(n).map(([k,v])=>[k,value(v)]));
   }
  }
 }
 function* run(){
  for(let i=0;i<count(c.cycles??1);i++)yield* walk(p.program);
 }
 return run();
}
