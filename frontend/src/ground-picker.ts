import * as T from 'three';
import type {Viewer} from './viewer';

// A transparent input layer keeps orbit and TCP handlers out of the gesture.
export function selectGround(view:Viewer,world:T.Group,z:number,finish:(goal?:number[])=>void){
 const canvas=view.renderer.domElement;
 const layer=document.createElement('div');
 layer.id='ground-picker';
 layer.style.cssText='position:absolute;inset:0;z-index:8;cursor:crosshair;touch-action:none';
 canvas.parentElement!.append(layer);
 const marker=new T.Group();
 const ring=new T.Mesh(new T.RingGeometry(.09,.125,48),new T.MeshBasicMaterial({color:0xff8500,side:T.DoubleSide,depthTest:false}));
 ring.renderOrder=99;
 const arrow=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(),.48,0xff7800,.15,.12);
 for(const part of [arrow.line,arrow.cone]){
  (part.material as T.Material).depthTest=false;part.renderOrder=100;
 }
 marker.add(arrow,ring);marker.visible=false;world.add(marker);
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,0,1),-z);
 const point=(event:PointerEvent)=>{
  const b=canvas.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2(2*(event.clientX-b.left)/b.width-1,1-2*(event.clientY-b.top)/b.height),view.camera);
  const hit=ray.ray.intersectPlane(plane,new T.Vector3());
  return hit&&world.worldToLocal(hit);
 };
 let pointer=-1,start:T.Vector3|undefined,closed=false;
 function close(goal?:number[]){
  if(closed)return;
  closed=true;window.removeEventListener('keydown',escape,true);
  layer.remove();marker.removeFromParent();arrow.dispose();ring.geometry.dispose();ring.material.dispose();
  finish(goal);
 }
 function escape(e:KeyboardEvent){if(e.key==='Escape')close();}
 window.addEventListener('keydown',escape,true);
 layer.oncontextmenu=e=>{e.preventDefault();close();};
 layer.onpointerdown=e=>{
  if(e.button!==0||pointer!==-1)return;
  const hit=point(e);if(!hit)return;
  start=hit;pointer=e.pointerId;layer.setPointerCapture(pointer);
  marker.position.copy(start);marker.position.z+=.01;marker.visible=true;arrow.visible=false;
 };
 function drag(e:PointerEvent){
  if(!start||pointer!==e.pointerId)return;
  const end=point(e);if(!end)return;
  const delta=end.sub(start);arrow.visible=delta.length()>.035;
  if(!arrow.visible)return;
  const yaw=Math.atan2(delta.y,delta.x);
  marker.rotation.z=yaw;
  const goal=[start.x,start.y,yaw];
  layer.dataset.goal=JSON.stringify(goal);
  return goal;
 }
 layer.onpointermove=e=>{drag(e);};
 layer.onpointerup=e=>{
  if(pointer!==e.pointerId)return;
  const goal=drag(e);
  if(goal)close(goal);
  else{pointer=-1;start=undefined;marker.visible=false;}
 };
 layer.onpointercancel=()=>close();
 return ()=>close();
}
