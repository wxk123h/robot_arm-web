import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const base=process.env.COURSE_URL||'http://127.0.0.1:18849';
assert.equal(new URL(base).hostname,'127.0.0.1');
const native=process.argv[2]==='native';
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:900}});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
const click=selector=>page.click(selector);
const state=()=>page.evaluate(()=>window.__piperQA.getState());
try{
 const config=await (await page.request.get(base+'/api/config')).json();
 assert.equal(config.hardware_requested,false);
 const id=config.robot.id;
 assert(['nero','piper_x'].includes(id));
 await page.addInitScript(()=>{
  localStorage.setItem('piper-onboarded','1');
  window.Worker=class extends Worker{
   constructor(...args){
    super(...args);
    this.addEventListener('message',({data})=>{
     if(data.type==='frame')window.deskFrame=data;
    });
   }
  };
 });
 await page.goto(base+'/?qa=1');
 await page.waitForFunction(id=>window.__piperQA?.getState()?.robot_id===id,id);
 assert.equal((await state()).mode,'sim');
 await click('#courses');
 if(native){
  await click('[data-lesson="4"]');
  await click('#course-lab');
  await click('#vision-enable');
  await page.waitForFunction(()=>window.__piperQA.getState().vision?.time>0);
  console.log(id,'native opened');
  await page.selectOption('#vision-view','top');
  await page.waitForFunction(()=>window.__piperQA.getState().vision.display.view==='top');
  await page.selectOption('#vision-theme','studio');
  await page.waitForFunction(()=>window.__piperQA.getState().vision.display.theme==='studio');
  await click('#vision-home-view');
  await page.waitForFunction(()=>window.__piperQA.getState().vision.display.view==='default');
  await click('#vision-reset');
  await page.selectOption('#vision-color','blue');
  await page.selectOption('#native-tilt','-30');
  await click('#vision-grasp');
 }else{
  await click('[data-lesson="8"]');
  await click('[data-practice="12-mujoco-sort"]');
  await click('#confirm-dialog');
  await page.waitForFunction(()=>document.querySelector('#project-title').textContent.includes('三色视觉分拣'));
  await click('[data-tab=vision]');
  await click('#open-browser-physics');
  await page.waitForFunction(()=>document.querySelector('#obb-count')?.textContent==='3');
  await click('#run');
 }
 await page.waitForFunction(()=>window.__piperQA.getState().run.status==='running');
 console.log(id,'running');
 await page.waitForFunction(()=>['error','completed','stopped'].includes(window.__piperQA.getState().run.status),null,{timeout:220000});
 const final=await state();
 assert.equal(final.run.status,'completed',JSON.stringify(final.run));
 const colors=native?['blue']:['red','blue','yellow'];
 const frame=await page.evaluate(()=>window.deskFrame);
 const direction=id==='nero'?-1:1;
 for(const [i,color] of colors.entries()){
  const [x,y,z]=native?final.vision.objects[color].xyz:frame.poses.slice(-3)[i];
  const target=direction*({red:.211,blue:.320,yellow:.429}[color]+(id==='nero'?.14:0));
  console.log(id,color,x,y,z);
  assert(Math.hypot(x-target,y-direction*.137)<.02);
  assert(Math.abs(z-({red:.092,blue:.096,yellow:.101}[color]))<.003);
 }
 assert.deepEqual(errors,[]);
 await click('#vision-disable');
 await page.waitForFunction(()=>!window.__piperQA.getState()?.vision);
 console.log(id,'exited');
}catch(error){
 console.error(errors,await page.locator('body').innerText().then(t=>t.slice(-450)));
 throw error;
}finally{await browser.close();}
