import {chromium} from 'playwright';
import {createServer} from 'vite';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const server=await createServer({configFile:false,logLevel:'error',server:{host:'127.0.0.1',port:0,hmr:false}});
let browser;
try{
 await server.listen();
 browser=await chromium.launch({executablePath:process.env.PIPER_CHROMIUM||process.env.HOME+'/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox']});
 const page=await browser.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log(m.text().slice(0,120))});
 await page.route('**/fixture.html',r=>r.fulfill({contentType:'text/html',body:'<html><head><link rel="icon" href="data:,"></head><body></body></html>'}));await page.goto(server.resolvedUrls.local[0]+'fixture.html');
 const project=JSON.parse(await fs.readFile('../examples/12-mujoco-sort.piper.json','utf8'));
 const legacy={...project,program:[],functions:{},workspace:{blocks:{languageVersion:0,blocks:[
  {type:'p_start',next:{block:{type:'p_pose6',next:{block:{type:'p_offset_pose',fields:{POSE:'A',MODE:'movej'}}}}}}
 ]}}};
 const output=await page.evaluate(async({project,legacy})=>{
  const {Editor}=await import('/src/blocks.ts');
  const el=document.createElement('div');el.style='position:absolute;inset:0';document.body.appendChild(el);
  const e=new Editor(el,()=>['A']);e.setLevel('advanced');
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  const round=p=>{e.load(p);const a=e.compile(p);e.load(a);return e.compile(a)};
  const blocks=t=>e.workspace.getBlocksByType(t,false);
  const modes=[{},{quat:[0,0,0,1]},{rpy:[1,2,3]},{tool_z:[0,0,-1]}];
  for(const op of ['movej_xyz','movel'])for(const orientation of modes){
   const m={op,xyz:[200,50,300],...orientation};
   const p=round({...project,functions:{},program:[m]});
   const {id,...out}=p.program[0];check(JSON.stringify(out)===JSON.stringify(m),JSON.stringify(out));
  }
  const b=blocks('p_cartesian')[0];b.setFieldValue('quat','ATT');
  check(b.getInputTargetBlock('QW')&&!b.getInput('DZ'),'dynamic sockets');
  for(const op of ['movej','linear_pose']){
   const p=round({...project,functions:{},program:[op==='movej'?{op,pose:{pose_ref:'A',offset:[1,2,3]}}:{op,pose:'A',offset:[1,2,3]}]});
   const t=blocks('p_teach')[0];check(t.getFieldValue('OFFSET')==='on'&&p.program[0].op===op,'teach');
   t.setFieldValue('off','OFFSET');check(e.compile(p).program[0].pose==='A','offset off');
  }
  e.load(legacy);check(!blocks('p_pose6').length&&!blocks('p_offset_pose').length,'legacy');
  const result=round(project);
  const target=blocks('p_cartesian').find(b=>b.getInputTargetBlock('X')?.type==='math_number');
  const menu=target.getField('PICK_X');
  const [label,id]=menu.getOptions(false)[2];
  check(menu.getOptions(false).slice(2,5).map(([name])=>name).sort().join()===
   ['红方块X坐标','黄圆柱X坐标','蓝长方块X坐标'].sort().join(),'axis preference');
  menu.setValue(id);await Promise.resolve();
  check(target.getInputTargetBlock('X').getField('VAR').getText()===label,'variable picker');
  menu.setValue('number');await Promise.resolve();
  check(target.getInputTargetBlock('X').isShadow(),'restore literal');
  e.load(result);
  check(blocks('p_holding').length===6&&blocks('p_cartesian').length===18,'sort blocks');
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const definitions=blocks('procedures_defnoreturn').sort((a,b)=>a.getRelativeToSurfaceXY().y-b.getRelativeToSurfaceXY().y);
  definitions.slice(1).forEach((b,i)=>{
   const prev=definitions[i];
   check(b.getRelativeToSurfaceXY().y>=prev.getRelativeToSurfaceXY().y+prev.getHeightWidth().height,'overlapping functions');
  });
  window.foldTest={e,project,first:definitions[0].id,next:definitions[1].id,y:definitions[1].getRelativeToSurfaceXY().y};
  return result;
 },{project,legacy});
 const normalize=x=>JSON.parse(JSON.stringify(x,(k,v)=>['id','workspace'].includes(k)?undefined:v));
 assert.deepEqual(normalize(output),normalize(project));
 const toggle=()=>page.locator('.piper-function-fold:visible').first().click({timeout:3000});
 await toggle();
 const folded=await page.evaluate(()=>{
  const {e,project,first,next,y}=window.foldTest;
  const block=id=>e.workspace.getBlockById(id);
  if(!block(first).isCollapsed()||block(next).getRelativeToSurfaceXY().y>=y)throw Error('fold/compact failed');
  const saved=e.compile(project);e.load(saved);
  if(!block(first).isCollapsed())throw Error('fold not restored');
  return e.compile(saved);
 });
 assert.deepEqual(normalize(folded),normalize(project));
 await toggle();
 await page.evaluate(()=>{
  const {e,first,next,y}=window.foldTest;
  const block=id=>e.workspace.getBlockById(id);
  if(block(first).isCollapsed()||Math.abs(block(next).getRelativeToSurfaceXY().y-y)>2)throw Error('expand failed');
 });
 await page.evaluate(async()=>{
  const {e,project,first}=window.foldTest;
  const settle=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  await settle();
  e.workspace.undo(false);await settle();
  if(!e.workspace.getBlockById(first).isCollapsed())throw Error('undo expand failed');
  const defs=()=>e.workspace.getBlocksByType('procedures_defnoreturn',false);
  for(const b of defs())if(!b.isCollapsed()){
   b.getIcons().find(i=>String(i.getType())==='piper_function_fold').onClick();
   await settle();
  }
  const map=()=>e.minimap.toDataURL();
  const collapsed=map();
  e.load(e.compile(project));await settle();
  if(map()!==collapsed)throw Error('minimap changed on reload');
  const ctx=e.minimap.getContext('2d');
  const pixels=ctx.getImageData(0,0,112,74).data;
  const rows=Array.from({length:74},(_,y)=>pixels.slice((y*112+60)*4,(y+1)*112*4).some(v=>v));
  const left=Array.from({length:74},(_,y)=>pixels.slice(y*112*4,(y*112+50)*4).some(v=>v));
  if(left.filter((v,i)=>v&&!left[i-1]).length!==1)throw Error('main program is fragmented in minimap');
  if(rows.filter((v,i)=>v&&!rows[i-1]).length!==3)throw Error('expected three separate function headers');
  const calc={...project,program:[],functions:{计算高度:{args:[],body:[],return:{calc:'+',args:[10,20]}}}};
  e.load(calc);window.foldTest.calc=calc;
  await settle();
 });
 await toggle();
 const calc=await page.evaluate(()=>{
  const {e,calc}=window.foldTest;
  const saved=e.compile(calc);e.load(saved);
  if(!e.workspace.getBlocksByType('procedures_defreturn',false)[0].isCollapsed())throw Error('return block not folded');
  return e.compile(saved).functions;
 });
 assert.deepEqual(calc['计算高度'].return,{calc:'+',args:[10,20]});
 assert.deepEqual(errors,[]);
 if(process.argv[2])await fs.writeFile(process.argv[2],JSON.stringify(output));
 console.log('Blockly round trip passed');
}finally{await browser?.close();await server.close()}
