// Offline rendering check. Only the real viewer and local URDF/meshes are served to Chromium.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { JSDOM } from 'jsdom';
import { createHash } from 'node:crypto';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const reports=path.join(root,'reports/piper-visual');
await fs.mkdir(reports,{recursive:true});
const manifest=JSON.parse(await fs.readFile(path.join(root,'vendor/model-provenance.json'),'utf8'));
const modelDir=path.join(root,'frontend/public/urdf/piper');
const urdf=async file=>new JSDOM(await fs.readFile(file,'utf8'),{contentType:'application/xml'}).window.document;
const sourceURDF=await urdf(path.join(root,'vendor/piper_description.original.urdf'));
const webURDF=await urdf(path.join(modelDir,'piper.urdf'));
function signature(element){
 const attrs=Object.fromEntries([...element.attributes].filter(a=>a.name!=='filename').map(a=>[a.name,a.value]));
 return [element.tagName,attrs,[...element.children].map(signature)];
}
assert.deepEqual(signature(webURDF.documentElement),signature(sourceURDF.documentElement));
for(const row of manifest.files){
 const link=webURDF.querySelector(`link[name="${row.name}"]`);
 assert.equal(link.querySelector('visual mesh').getAttribute('filename'),row.output_file);
 assert.equal(link.querySelector('collision mesh').getAttribute('filename'),row.collision_file);
 for(const [name, expected] of [[row.output_file,row.glb_sha256],[row.collision_file,row.collision_sha256]]){
  assert.equal(createHash('sha256').update(await fs.readFile(path.join(modelDir,name))).digest('hex'),expected);
 }
}
const roots={after:root};
if(process.env.PIPER_BASELINE_ROOT)roots.before=path.resolve(process.env.PIPER_BASELINE_ROOT);
const browser=await chromium.launch({headless:true,executablePath:process.env.PIPER_CHROMIUM||'/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--enable-unsafe-swiftshader']});
const report={urdf_nonmesh_fields_equal:true,collision_files_verified:manifest.files.length,mode:'offline WebGL, same renderer and camera for both versions', pose_deg:[5,60,-52,8,20,0], gripper_mm:40,results:{}};
try{
 for(const [tag,source] of Object.entries(roots)){
  const src=`import {Viewer} from './src/viewer.ts';import * as T from 'three';
  window.v=new Viewer(document.querySelector('#stage'));
  v.onError=message=>window.loadError=message;
  v.onReady=()=>{window.loadedAt=performance.now();};
  window.pose=(q,width)=>{
   v.setPoseReference({q,gripper:width}); v.apply(v.ghost,q,width);
   const center=new T.Vector3(.18,0,.27);
   v.controls.target.copy(center);v.camera.position.copy(center).add(new T.Vector3(.38,-1,.35).normalize().multiplyScalar(.94));v.controls.update();
   v.renderer.render(v.scene,v.camera);
  };
  window.readMeshData=()=>{
   const links={};
   for(const [name,link] of Object.entries(v.ghost.links)){
    const mesh=link.children.flatMap(visual=>visual.isURDFVisual?[visual]:[]).flatMap(visual=>{
     const list=[];visual.traverse(o=>{if(o.isMesh)list.push(o);});return list;
    })[0];
    if(!mesh)continue;
    const geom=mesh.geometry, position=geom.getAttribute('position'),normal=geom.getAttribute('normal'),color=geom.getAttribute('color');
    const palette=new Set(), shade=new T.Color();let minN=Infinity,maxN=0;
    for(let i=0;i<position.count;i++){
     const mag=Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i));
     minN=Math.min(mag,minN);maxN=Math.max(mag,maxN);
     if(color)palette.add(shade.setRGB(color.getX(i),color.getY(i),color.getZ(i)).getHexString());
    }
    links[name]={faces:(geom.index?geom.index.count:position.count)/3,indexed:!!geom.index,
     cad_color_channel:mesh.material.vertexColors,colors:[...palette].sort(),min_normal:minN,max_normal:maxN};
   }
   return links;
  };`;
  const bundle=await build({stdin:{contents:src,resolveDir:path.join(source,'frontend'),loader:'js'},bundle:true,format:'iife',write:false,logLevel:'silent',minify:true});
  const page=await browser.newPage({viewport:{width:720,height:510}});
  const errors=[];
  page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text());});
  page.on('pageerror',e=>errors.push(String(e)));
  const csp="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'";
  await page.route('**/*',route=>{
   const request=new URL(route.request().url()), p=request.pathname;
   if(request.hostname!=='piper-visual.test')throw Error('Unexpected external request: '+request.hostname);
   if(p==='/')return route.fulfill({contentType:'text/html',headers:{'content-security-policy':csp},body:'<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0}#stage{height:100vh;width:100vw}</style><div id="stage"></div><script src="/viewer.js"></script>'});
   if(p==='/viewer.js')return route.fulfill({contentType:'text/javascript',body:Buffer.from(bundle.outputFiles[0].contents)});
   if(/^\/urdf\/piper\/[\w.-]+$/.test(p))return route.fulfill({path:path.join(source,'frontend/public',p)});
   return route.fulfill({status:404,body:''});
  });
  await page.goto('http://piper-visual.test/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.v?.loaded||window.loadError,null,{timeout:25000});
  const err=await page.evaluate(()=>window.loadError);assert.ok(!err,err);
  await page.evaluate(([angles,width])=>window.pose(angles,width),[report.pose_deg,report.gripper_mm]);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const data=await page.evaluate(()=>({links:window.readMeshData(),ready_after_ms:window.loadedAt}));
  assert.equal(Object.keys(data.links).length,10);
  if(tag==='after')for(const row of manifest.files){
   const link=data.links[row.name];assert.ok(link.indexed&&link.cad_color_channel,row.name);
   assert.equal(link.faces,row.output_faces);assert.deepEqual(link.colors,row.palette_srgb);
   assert.ok(link.min_normal>0.999&&link.max_normal<1.001,row.name);
  }
  await page.screenshot({path:path.join(reports,tag+'.png')});
  const png=await page.evaluate(([q,gripper])=>window.v.renderPoseThumbnail({q,gripper}),[report.pose_deg,report.gripper_mm]);
  await fs.writeFile(path.join(reports,tag+'-thumbnail.png'),Buffer.from(png.split(',')[1],'base64'));
  assert.deepEqual(errors,[]);report.results[tag]={...data,errors};
  await page.close();
 }
 if(roots.before){
  const images=await Promise.all(['before','after'].map(async s=>(await fs.readFile(path.join(reports,s+'.png'))).toString('base64')));
  const page=await browser.newPage({viewport:{width:1440,height:555},deviceScaleFactor:1});
  await page.setContent('<meta charset="utf-8"><style>body{margin:0;display:flex;font:600 20px system-ui;color:#27364e}figure{margin:0;width:720px}figcaption{height:45px;padding:9px 18px}img{display:block;width:100%}</style>'+images.map((im,i)=>'<figure><figcaption>'+['原网页 · PiPER','更新后 · 松灵标准 PiPER 彩色模型'][i]+'</figcaption><img src="data:image/png;base64,'+im+'"></figure>').join(''));
  await page.screenshot({path:path.join(reports,'comparison.png')});
 }
 report.pass=true;
 await fs.writeFile(path.join(reports,'viewer.json'),JSON.stringify(report,null,2)+'\n');
 console.log('Verified CAD material, normals, indexed geometry and rendered thumbnails for 10 links.');
}finally{await browser.close();}
