import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';

// Drive the production picker and pointer handlers with Chromium's native input.
// The empty scene makes a grazing-angle regression independent of arm geometry.
const frontend = fileURLToPath(new URL('../', import.meta.url));
const testBaseline=process.env.PIPER_MARKER_BASELINE==='1';
const source=process.env.PIPER_MARKER_MODULE || './src/six-dof-marker.ts';
const bundle=await build({stdin:{resolveDir:frontend,contents:`
 import * as T from 'three';
 import {SixDofMarker} from ${JSON.stringify(source)};
 const canvas=document.querySelector('canvas');
 const camera=new T.PerspectiveCamera(38,1,.01,20);
 const marker=new SixDofMarker(camera,canvas);
 const point=new T.Object3D();
 window.marker={
  setup(pos,mode,center=[0,0,0],scale=1){
   marker.detach();point.position.set(...center);point.quaternion.identity();point.updateMatrixWorld(true);
   camera.up.set(0,0,1);camera.position.set(...pos);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
   marker.setSize(scale);marker.setMode(mode);marker.attach(point);marker.update();
  },
  hit:(x,y)=>marker.getScreenHit(x,y),
  handles:()=>marker.getHandleScreenPositions(),
  read:()=>{marker.flushInput();return {q:point.quaternion.toArray(),p:point.position.toArray(),kind:marker.activeKind}},
  // Work from the actual direction of the selected projected axis.
  axisDrag:(h,distance)=>{
   const dx=h.dragTo.x-h.x,dy=h.dragTo.y-h.y,scale=distance/Math.hypot(dx,dy);
   return [h.x+dx*scale,h.y+dy*scale];
  },
 };
 `},bundle:true,write:false,format:'iife',logLevel:'silent'});
const chrome=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox']});
const report={driver:'Chromium pointer input against the production SixDofMarker',unit:'CSS pixels',cases:[]};
try{
 const page=await chrome.newPage({viewport:{width:820,height:820}});
 await page.setContent('<style>body{margin:0}canvas{width:800px;height:800px;touch-action:none}</style><canvas></canvas>');
 await page.addScriptTag({content:bundle.outputFiles[0].text});
 const qa=(method,...args)=>page.evaluate(({method,args})=>window.marker[method](...args),{method,args});
 const angle=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a.reduce((s,x,i)=>s+x*b[i],0))))*180/Math.PI;
 const displacement=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))*1000;
 async function measure(name,from,to,kind){
  await page.mouse.move(from.x,from.y);
  const initial=await qa('read');
  await page.mouse.down();
  assert.equal((await qa('read')).kind,kind,name+' must select its real handle');
  await page.mouse.move(to[0],to[1]);
  const moved=await qa('read');
  await page.mouse.up();
  const px=Math.hypot(to[0]-from.x,to[1]-from.y);
  return {name,px,moved_mm:displacement(initial.p,moved.p),rotated_deg:angle(initial.q,moved.q)};
 }
 for(const [name,pos] of [['near-along-axis',[1,.16,.04]],['diagonal',[.6,-1,.6]]]){
  await qa('setup',pos,'translate');
  const h=(await qa('handles')).tx;
  assert.ok(h?.hit,name+' axis should be hittable');
  report.cases.push(await measure(name,h,await qa('axisDrag',h,2),'translate'));
 }
 // Half hidden, narrow ellipse: the visible branch must stay local even when
 // the pointer crosses its projected major axis near the tip.
 await qa('setup',[1,-.035,.045],'rotate');
 const handles=await qa('handles');
 let large=null;
 for(const [key,h] of Object.entries(handles)){
  if(!/^r[yz]_\d+$/.test(key)||!h.hit)continue;
  for(const delta of [[0,-2],[0,2],[2,0],[-2,0]]){
   await qa('setup',[1,-.035,.045],'rotate');
   if((await qa('hit',h.x,h.y))?.axis!==key[1].toUpperCase())continue;
   const record=await measure(key+'@'+delta.join(','),h,[h.x+delta[0],h.y+delta[1]],'rotate');
   if(!large||record.rotated_deg>large.rotated_deg)large=record;
  }
 }
 assert.ok(large,'Need a visible grazing-angle ring sample');report.cases.push({...large,name:'grazing-ring / '+large.name});
 // Look along Z and make a clean 220-degree turn across the atan2 branch cut.
 await qa('setup',[.001,0,1],'rotate');
 const face=(await qa('handles')).rz;
 const vz=Math.hypot(face.x-400,face.y-400);
 await page.mouse.move(face.x,face.y);await page.mouse.down();assert.equal((await qa('read')).kind,'rotate');
 let last=(await qa('read')).q,sum=0,max=0;
 const start=Math.atan2(face.y-400,face.x-400);
 for(let deg=4;deg<=220;deg+=4){
  const a=start-deg*Math.PI/180;
  await page.mouse.move(400+vz*Math.cos(a),400+vz*Math.sin(a));const q=(await qa('read')).q;
  const d=angle(last,q);sum+=d;max=Math.max(max,d);last=q;
 }
 await page.mouse.up();report.cases.push({name:'face-on crossing 180 degrees',angle_travelled_deg:sum,max_step_deg:max});
 if(!testBaseline){
  assert.ok(report.cases[0].moved_mm<=4.2,'Near-view-axis input amplified above the 2x world/pixel limit');
  assert.ok(report.cases[1].moved_mm>.5,'Diagonal translation stopped working');
  assert.ok(large.rotated_deg<=8,'Grazing ring jumped for a two-pixel move');
  assert.ok(sum>208 && sum<232 && max<7,'Normal rotation lost angle or flipped at the branch cut');
 }
 report.pass=true;
}finally{
 await chrome.close();
 const dir=new URL('../../reports/marker-continuity/',import.meta.url);await fs.mkdir(dir,{recursive:true});
 await fs.writeFile(new URL(testBaseline?'before.json':'after.json',dir),JSON.stringify(report,null,2));
 console.log(JSON.stringify(report));
}
