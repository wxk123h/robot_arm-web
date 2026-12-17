import * as T from 'three';
import type {Viewer} from './viewer';

// Both MuJoCo and Three.js look along local -Z, with local +Y up.
export function renderSensor(view:Viewer,world:T.Group,sample:any,buffer?:T.WebGLRenderTarget){
 const width=640,height=480;
 const cam=new T.PerspectiveCamera(sample.fovy,width/height,.025,12);
 const [x,y,z,a,b,c,d,e,f,g,h,i]=sample.camera;
 world.updateWorldMatrix(true,true);
 cam.matrixAutoUpdate=false;
 cam.matrix.set(a,b,c,x,d,e,f,y,g,h,i,z,0,0,0,1).premultiply(world.matrixWorld);
 cam.matrixWorldNeedsUpdate=true;
 const renderer=view.renderer,old=renderer.getRenderTarget();
 const target=buffer??new T.WebGLRenderTarget(width,height,{colorSpace:T.SRGBColorSpace});
 const hidden:T.Object3D[]=[];
 const hide=(o:T.Object3D)=>{if(o.visible){hidden.push(o);o.visible=false;}};
 try{
  for(const child of view.scene.children){
   if(child!==world&&child!==view.group&&!(child instanceof T.Light))hide(child);
  }
  world.traverse(o=>{if(o.userData.courseOverlay||o.name==='camera_link_visual'||o.name==='overhead_d435_visual')hide(o);});
  renderer.setRenderTarget(target);
  renderer.render(view.scene,cam);
  const raw=new Uint8Array(width*height*4),rgb=new Uint8ClampedArray(raw.length);
  renderer.readRenderTargetPixels(target,0,0,width,height,raw);
  for(let y=0;y<height;y++)rgb.set(raw.subarray(y*width*4,(y+1)*width*4),(height-y-1)*width*4);
  return {width,height,rgb};
 }finally{
  renderer.setRenderTarget(old);if(!buffer)target.dispose();
  for(const o of hidden)o.visible=true;
 }
}
