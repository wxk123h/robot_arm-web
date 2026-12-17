import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:1440,height:850}});
 p.on('pageerror',console.error);
 await p.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
 await p.goto('http://127.0.0.1:4193/?qa=1');
 await p.click('#examples');
 await p.click('[data-example="08-grasp.piper.json"]');
 await p.waitForFunction(()=>document.querySelector('#candidate-note')?.textContent.startsWith('3'));
 assert(await p.isChecked('#show-candidates'));
 await p.selectOption('#candidate-angle','-25');
 await p.click('#web-pick');
 await p.waitForFunction(()=>window.__piperQA.getState().run.status==='running');
 await p.waitForFunction(()=>window.__piperQA.getState().run.status==='completed',null,{timeout:60000});
 console.log('selected pick completed');
 await p.click('#examples');
 await p.click('[data-example="07-obb.piper.json"]');
 for(let i=0;i<3;i++){
  await p.click('#run');
  await p.click('[data-tab=logs]');
  await p.waitForFunction(n=>document.querySelectorAll('.log-entry').length>=n,6*(i+1));
  await p.click('[data-tab=state]');
 }
 await p.click('[data-tab=logs]');
 const [top,gap]=await p.locator('#panel').evaluate(e=>[e.scrollTop,e.scrollHeight-e.clientHeight-e.scrollTop]);
 console.log('scroll',top,gap);
 assert(top>0&&gap<2);
}finally{await browser.close();}
