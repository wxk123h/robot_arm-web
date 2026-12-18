import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.COURSE_URL||'http://127.0.0.1:18849';
assert.equal(new URL(base).hostname,'127.0.0.1');
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1500,height:960}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.setDefaultTimeout(12000);
try{
 const config=await (await page.request.get(base+'/api/config')).json();
 assert.equal(config.hardware_requested,false);
 await page.addInitScript(()=>localStorage.setItem('piper-onboarded','1'));
 await page.goto(base+'/?qa=1');
 const wait=id=>page.waitForFunction(id=>window.__piperQA?.getState()?.robot_id===id&&window.__piperQA.getState().mode==='sim'&&!document.querySelector('#robot-select').disabled,id);
 await wait(config.robot.id);
 for(const id of ['piper','piper_x','nero','midi']){
  if(await page.inputValue('#robot-select')!==id)await page.selectOption('#robot-select',id);
  await wait(id);
  await page.click('#courses');
  assert.equal(await page.locator('[data-lesson]').count(),9);
  await page.click('[data-lesson="5"]');
  assert.equal(await page.locator('[data-practice]').count(),0);
  await page.click('[data-lesson="2"]');
  assert.equal(await page.locator('#course-lab').count(),id==='midi'?0:1);
  await page.click('#dialog form button');
  await page.click('#examples');
  const files=await page.locator('[data-example]').evaluateAll(bs=>bs.map(b=>b.dataset.example));
  await page.click('#dialog form button');
  if(id==='piper'){assert.ok(files.includes('12-mujoco-sort.piper.json'));continue;}
  const desktop=id!=='midi';
  assert.equal(files.filter(f=>f.startsWith(id+'-')).length,desktop?7:8);
  if(desktop){
   assert.ok(files.includes('12-mujoco-sort.piper.json'));
   await page.click('#courses');
   await page.click('[data-lesson="4"]');
   await page.click('#course-lab');
   await page.click('#open-browser-physics');
   await page.waitForFunction(()=>document.querySelector('#candidate-note')?.textContent.startsWith('3'),null,{timeout:30000});
   assert.equal(await page.locator('[data-axis]').count(),id==='nero'?8:7);
   assert.equal(await page.locator('#web-scene option').count(),1);
   for(const index of [2,3,4,6,8]){
    await page.click('#courses');
    await page.click('[data-lesson="'+index+'"]');
    const title=await page.innerText('[data-practice]');
    await page.click('[data-practice]');
    await page.click('#confirm-dialog');
    const key='piper-blocks-project-v1-'+id;
    await page.waitForFunction(([key,title])=>JSON.parse(localStorage.getItem(key))?.name.includes(title.slice(2)),[key,title]);
    const project=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
    assert.equal(project.robot_id,id);
    if(index===8)assert.equal(Object.keys(project.functions).length,3);
    console.log(id,project.name);
   }
   await page.click('[data-tab=vision]');
   await page.click('#vision-disable');
  }
  if(process.env.DESK_ONLY)continue;
  const samples=desktop?[]:[[2,'255'],[3,'30'],[4,'64'],[6,'120'],[8,'蓝色未检出']];
  for(const [index,expected] of [...samples,[0],[1,id==='nero'?'J7':'J3'],[7,'程序末尾']]){
   await page.click('#courses');
   await page.click('[data-lesson="'+index+'"]');
   await page.click('[data-practice]');
   await page.click('#confirm-dialog');
   const key='piper-blocks-project-v1-'+id;
   await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key))?.name===document.querySelector('#project-title').textContent.trim(),key);
   const p=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
   assert.equal(p.robot_id,id);
   if(index<2)assert.equal(p.program.find(a=>a.op==='movej').q.length,id==='nero'?7:6);
   assert.ok(!JSON.stringify(p.program).includes('capture_rgbd'));
   await page.click('[data-tab=logs]');
   const count=await page.locator('#log-list').getByText('程序完成，共 1 次。',{exact:true}).count();
   await page.click('#run');
   await page.locator('#log-list').getByText('程序完成，共 1 次。',{exact:true}).nth(count).waitFor({state:'attached',timeout:65000});
   await page.waitForFunction(()=>['completed','error'].includes(window.__piperQA.getState()?.run.status),null,{timeout:30000});
   const logs=(await page.innerText('#log-list')).split('程序完成，共 1 次。').at(-2);
   console.log(id,index,p.name,logs.slice(-95));
   assert.equal(await page.evaluate(()=>window.__piperQA.getState().run.status),'completed');
   if(expected)assert.ok(logs.includes(expected));
  }
 }
 assert.deepEqual(errors,[]);
} catch(e){console.error(errors,await page.locator('body').innerText().then(t=>t.slice(-450)));throw e;}
finally{await browser.close();}
