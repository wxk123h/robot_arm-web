import {chromium} from 'playwright';
import {createServer} from 'vite';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs/promises';
const root=fileURLToPath(new URL('../',import.meta.url));
const server=await createServer({root,configFile:false,server:{host:'127.0.0.1',port:8027,strictPort:true,hmr:false}});
let browser;
try {
 await server.listen();
 browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox']});
 const page=await browser.newPage();await page.goto('http://127.0.0.1:8027/tests/slot-matrix.html');
 await page.waitForFunction(()=>window.slotMatrix?.ready);
 const checks=await page.evaluate(async()=>{
  const {editor}=window.slotMatrix,ws=editor.workspace,checks=[];
  const settle=async()=>{await new Promise(r=>requestAnimationFrame(r));await new Promise(r=>setTimeout(r,30));};
  const equal=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify({got:a,wanted:b}));};
  for(const [op,input] of [['if','IF0'],['while','BOOL'],['wait_until','CONDITION']]){
   const node={op,id:'owner',condition:{calc:'>=',args:[{get:'joint',index:2},17]}};
   if(op==='wait_until')node.timeout=9;else node[op==='if'?'then':'body']=[{op:'print',id:'body',value:'保留'}];
   const p={schema:1,name:'原工程',poses:{},program:[node]};editor.load(p);await settle();
   const record=()=>editor.compile(p).program;
   const original=record(),owner=ws.getBlockById('owner');
   for(const choice of ['GRIPPER','TIME','AND','TCP','JOINT_AT','FALSE','CLEAR']){
    owner.getField('RESELECT_'+input).setValue(choice);await settle();equal(ws.getTopBlocks(false).length,1);checks.push(op+':'+choice);
    if(choice==='GRIPPER'){
     const after=record(); ws.undo(false);await settle();equal(record(),original);ws.undo(true);await settle();equal(record(),after);checks.push(op+':undo/redo');
    }
   }
   equal(owner.getInputTargetBlock(input).getFieldValue('VALUE'),'UNSET');ws.undo(false);await settle();equal(record()[0].condition,false);
   const serialized=editor.serialize();equal(JSON.stringify(serialized).includes('RESELECT_'),false);editor.load({...p,workspace:serialized});await settle();equal(!!ws.getBlockById('owner').getField('RESELECT_'+input),true);checks.push(op+':reload');
  }
  return checks;
 });
 await fs.writeFile(new URL('../../reports/condition-history.json',import.meta.url),JSON.stringify({passed:checks},null,2));console.log(checks.length+' checks passed');
}finally{await browser?.close();await server.close();}
