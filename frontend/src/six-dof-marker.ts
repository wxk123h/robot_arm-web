import * as T from 'three';

export type GizmoMode='combined'|'translate'|'rotate';
export type GizmoSpace='world'|'local';
type Axis='X'|'Y'|'Z';
type HandleKind='translate'|'rotate'|'joint'|'free'|'elbow';
export type HandleScreenPoint={x:number;y:number;dragTo?:{x:number;y:number};hit?:boolean;source?:string;blockedBy?:string};
type Handle={kind:HandleKind;axis:Axis;node:T.Group;picker:T.Mesh;materials:T.MeshBasicMaterial[];colour:number};
type JointHandle={position:T.Vector3;axis:T.Vector3;angle:number;lower:number;upper:number};
type ElbowHandle=JointHandle&{u:T.Vector3;radius:number};
type ViewRect={left:number;top:number;width:number;height:number};
type Gesture={
 pointer:number;kind:HandleKind;axis:T.Vector3;origin:T.Vector3;
 position:T.Vector3;quaternion:T.Quaternion;plane:T.Plane;startPoint:T.Vector3;
 rotationU:T.Vector3;rotationV:T.Vector3;rotationCenter:T.Vector3;radius:number;angle:number;
 startMouse:T.Vector2;lastMouse:T.Vector2;axisGain:T.Vector2;depthAxis:T.Vector3;shiftMode:boolean;rotationOffset:T.Vector2;
 rotationFallback:boolean;rotationDegenerate:boolean;startJoint:number;lower:number;upper:number;
 rect:ViewRect;
};
const AXES:Record<Axis,T.Vector3>={X:new T.Vector3(1,0,0),Y:new T.Vector3(0,1,0),Z:new T.Vector3(0,0,1)};
const COLOURS:Record<Axis,number>={X:0xe75b58,Y:0x3aa76d,Z:0x4385ed};

/** One pointer owner for all six pose handles and the selected URDF joint ring.
 * Object transforms are world based; joint values are absolute degrees.
 * Picking uses wider invisible meshes, never another object's click handler.
 */
export class SixDofMarker{
 object?:T.Object3D;
 readonly root=new T.Group();
 readonly jointRoot=new T.Group();
 readonly elbowRoot=new T.Group();
 readonly jointRing:T.Mesh;
 mode:GizmoMode='combined';space:GizmoSpace='world';enabled=true;dragging=false;
 onPoseInput=()=>{};
 onChange=()=>{};
 onJointChange=(_angle:number)=>{};
 onElbowChange=(_angle:number)=>{};
 onGesture=(_active:boolean,_kind:HandleKind,_cancelled=false)=>{};
 canStart=()=>true;
 onEffectorGrab=()=>{};
 pickEffector:(_ray:T.Raycaster)=>T.Vector3|null=()=>null;
 private handles:Handle[]=[];
 private jointHandle:Handle;
 private elbowHandle:Handle;private elbow?:ElbowHandle;private elbowDot:T.Mesh;
 private freeHandle:Handle;
 private joint?:JointHandle;
 private gesture?:Gesture;
 private hovered?:Handle;
 private ray=new T.Raycaster();
 private pointer=new T.Vector2();
 private objectScale=new T.Vector3();
 private size=1;
 private jointRequested=false;
 private rect:ViewRect|undefined;
 private pendingElbow:number|undefined;
 private pendingChange=false;private pendingJoint:number|undefined;
 private pendingHover:{clientX:number;clientY:number}|null=null;
 lastInputAt=0;pointerMovesSeen=0;

 constructor(private camera:T.PerspectiveCamera,private canvas:HTMLCanvasElement){
  this.root.name='teaching-six-dof';this.root.visible=false;
  this.jointRoot.name='teaching-joint-ring';this.jointRoot.visible=false;
  this.freeHandle=this.handle('free','Z',0xe8eef8);
  const centre=this.mesh(new T.BoxGeometry(.14,.14,.14),0xe8eef8);centre.renderOrder=26;
  this.freeHandle.node.add(centre);this.freeHandle.materials.push(centre.material);
  this.freeHandle.picker.geometry=new T.SphereGeometry(.13,12,8);this.root.add(this.freeHandle.node);
  for(const axis of ['X','Y','Z'] as Axis[]){
   const arrow=this.handle('translate',axis,COLOURS[axis]);
   const shaft=this.mesh(new T.CylinderGeometry(.012,.012,.67,8),COLOURS[axis]);shaft.position.y=.535;
   const tip=this.mesh(new T.ConeGeometry(.055,.18,14),COLOURS[axis]);tip.position.y=.96;
   shaft.renderOrder=24;tip.renderOrder=24;
   arrow.node.add(shaft,tip);arrow.materials.push(shaft.material,tip.material);
   arrow.node.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),AXES[axis]);
   arrow.picker.geometry=new T.CylinderGeometry(.065,.065,.95,8);arrow.picker.position.y=.59;
   this.root.add(arrow.node);
   const ring=this.handle('rotate',axis,COLOURS[axis]);
   const radius=.69+(['X','Y','Z'].indexOf(axis))*.035;
   const visual=this.mesh(new T.TorusGeometry(radius,.012,8,96),COLOURS[axis]);
   visual.material.transparent=true;visual.material.opacity=.82;
   ring.node.add(visual);ring.materials.push(visual.material);
   ring.node.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),AXES[axis]);
   ring.picker.geometry=new T.TorusGeometry(radius,.045,6,72);
   this.root.add(ring.node);
  }
  this.jointHandle=this.handle('joint','Z',0xedae39);
  this.jointRing=this.mesh(new T.TorusGeometry(1,.018,8,96),0xedae39);
  this.jointRing.name='joint-drag-handle';this.jointHandle.node.add(this.jointRing);
  this.jointHandle.materials.push(this.jointRing.material as T.MeshBasicMaterial);
  this.jointHandle.picker.geometry=new T.TorusGeometry(1,.075,6,72);
  this.jointRoot.add(this.jointHandle.node);
  this.elbowRoot.name='teaching-elbow-swivel';this.elbowRoot.visible=false;
  this.elbowHandle=this.handle('elbow','Z',0x9a65df);
  const elbowRing=this.mesh(new T.TorusGeometry(1,.018,8,96),0x9a65df);elbowRing.material.transparent=true;elbowRing.material.opacity=.65;this.elbowHandle.node.add(elbowRing);this.elbowHandle.materials.push(elbowRing.material);
  this.elbowHandle.picker.geometry=new T.TorusGeometry(1,.09,8,96);
  this.elbowDot=this.mesh(new T.SphereGeometry(.11,16,12),0xb784fa);this.elbowHandle.node.add(this.elbowDot);this.elbowHandle.materials.push(this.elbowDot.material as T.MeshBasicMaterial);this.elbowRoot.add(this.elbowHandle.node);
  // Capture phase wins over OrbitControls only when a real handle was hit.
  this.canvas.addEventListener('pointerdown',this.pointerDown,true);
  this.canvas.addEventListener('pointermove',this.pointerMove,true);
  this.canvas.addEventListener('pointerup',this.pointerUp,true);
  this.canvas.addEventListener('pointercancel',this.pointerCancel,true);
  this.canvas.addEventListener('lostpointercapture',this.lostCapture);
  this.canvas.addEventListener('wheel',this.wheel,{capture:true,passive:false});
  window.addEventListener('blur',this.cancel);
  document.addEventListener('visibilitychange',this.visibilityChange);
 }
 private mesh(geometry:T.BufferGeometry,colour:number){
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color:colour,depthTest:false,depthWrite:false,toneMapped:false}));
  mesh.renderOrder=20;return mesh;
 }
 private handle(kind:HandleKind,axis:Axis,colour:number){
  const node=new T.Group();node.name=`${kind}-${axis}`;
  const picker=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({visible:false}));
  picker.name=`pick-${kind}-${axis}`;node.add(picker);
  const result:Handle={kind,axis,node,picker,materials:[],colour};this.handles.push(result);return result;
 }
 getHelper(){return this.root;}
 get activeKind(){return this.gesture?.kind??null;}
 setSize(value:number){this.size=value;}
 attach(object:T.Object3D){this.object=object;this.root.visible=true;this.update();return this;}
 detach(){this.cancel();this.object=undefined;this.root.visible=false;this.setHover(undefined);return this;}
 setMode(mode:GizmoMode){if(this.mode!==mode)this.cancel();this.mode=mode;this.update();}
 setSpace(space:GizmoSpace){if(this.space!==space)this.cancel();this.space=space;this.update();}
 setEnabled(value:boolean){if(this.enabled===value)return;if(!value)this.cancel();this.enabled=value;this.update();}
 setJoint(handle:JointHandle|null){
  if(!handle&&!this.jointRequested&&!this.joint)return;
  this.jointRequested=!!handle;
  // Keep the rotation plane frozen for the entire gesture, including parent FK updates.
  if(!this.gesture&&handle)this.joint={...handle,position:handle.position.clone(),axis:handle.axis.clone().normalize()};
  if(!handle&&!this.gesture)this.joint=undefined;
 }
 setElbow(handle:ElbowHandle|null){
  if(this.gesture?.kind==='elbow')return;
  this.elbow=handle?{...handle,position:handle.position.clone(),axis:handle.axis.clone().normalize(),u:handle.u.clone().normalize()}:undefined;
 }
 private availableHandles(){return this.handles.filter(h=>h.kind==='elbow'?this.elbowRoot.visible:h.kind==='joint'?this.jointRoot.visible:this.root.visible&&h.node.visible);}
 private pixelsToWorld(point:T.Vector3,pixels:number){
  return Math.max(.00001,this.camera.position.distanceTo(point)*2*Math.tan(T.MathUtils.degToRad(this.camera.fov/2))*pixels/Math.max(1,(this.gesture?.rect||this.rect)?.height||this.canvas.clientHeight));
 }
 update(){
  this.rect=this.gesture?.rect||this.canvas.getBoundingClientRect();
  if(this.object){
   this.object.updateWorldMatrix(true,false);
   if(this.space==='local')this.object.matrixWorld.decompose(this.root.position,this.root.quaternion,this.objectScale);
   else{this.root.position.setFromMatrixPosition(this.object.matrixWorld);this.root.quaternion.identity();}
   this.root.scale.setScalar(this.pixelsToWorld(this.root.position,82*this.size));
  }
  this.root.visible=!!this.object&&this.enabled;
  for(const h of this.handles)if(h.kind!=='joint'&&h.kind!=='elbow')h.node.visible=h.kind==='free'||this.mode==='combined'||this.mode===h.kind;
  this.jointRoot.visible=this.enabled&&this.jointRequested&&!!this.joint;
  if(this.joint){
   this.jointRoot.position.copy(this.joint.position);
   this.jointRoot.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),this.joint.axis);
   this.jointRoot.scale.setScalar(this.pixelsToWorld(this.joint.position,50*this.size));
  }
  this.elbowRoot.visible=this.enabled&&!!this.elbow&&this.elbow.radius>.005;
  if(this.elbow){
   const e=this.elbow,v=new T.Vector3().crossVectors(e.axis,e.u).normalize(),basis=new T.Matrix4().makeBasis(e.u,v,e.axis);
   this.elbowRoot.position.copy(e.position);this.elbowRoot.quaternion.setFromRotationMatrix(basis);this.elbowRoot.scale.setScalar(e.radius);
   const angle=T.MathUtils.degToRad(e.angle);this.elbowDot.position.set(Math.cos(angle),Math.sin(angle),0);
  }
  this.root.updateMatrixWorld(true);this.jointRoot.updateMatrixWorld(true);this.elbowRoot.updateMatrixWorld(true);
 }
 private setRay(event:{clientX:number;clientY:number}){
  const rect=this.gesture?.rect||this.rect||this.canvas.getBoundingClientRect();
  this.pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
  this.ray.setFromCamera(this.pointer,this.camera);
 }
 private pick(event:{clientX:number;clientY:number}){
  if(!this.enabled)return undefined;this.update();this.setRay(event);
  const available=this.availableHandles();
  const hit=this.pickHit(this.ray,available);
  const point=this.object?this.pickEffector(this.ray):null;
  if(point){
   // Keep the generous hit padding in empty space, but do not let invisible
   // padding steal a click on the robot. Actual visible control surfaces still
   // win, so a ring drawn over the gripper remains directly rotatable.
   const controls=available.flatMap(handle=>handle.node.children.filter(o=>o instanceof T.Mesh&&o!==handle.picker));
   const visibleHits=this.ray.intersectObjects(controls,false);
   const visible=visibleHits.find(h=>h.object.parent===this.freeHandle.node)||visibleHits.find(h=>available.some(a=>a.kind==='translate'&&h.object.parent===a.node))||visibleHits[0];
   if(visible){const handle=available.find(h=>visible.object.parent===h.node)!;return {handle,point:visible.point,effector:false};}
   return {handle:this.freeHandle,point,effector:true};
  }
  if(hit)return {handle:available.find(h=>h.picker===hit.object)!,point:hit.point,effector:false};
  return undefined;
 }
 private pickHit(ray:T.Raycaster,handles:Handle[]){
  const hits=ray.intersectObjects(handles.map(h=>h.picker),false);
  // Arrows are drawn above the rings; the same priority avoids a far-facing
  // arrow being unclickable where a nearer ring crosses its projection.
  return hits.find(hit=>hit.object===this.freeHandle.picker)||hits.find(hit=>handles.some(h=>h.kind==='translate'&&h.picker===hit.object))||hits[0];
 }
 private setHover(handle:Handle|undefined){
  if(this.hovered===handle)return;
  if(this.hovered)for(const material of this.hovered.materials)material.color.setHex(this.hovered.colour);
  this.hovered=handle;
  if(handle)for(const material of handle.materials)material.color.setHex(0xffd96a);
  this.canvas.style.cursor=handle?'grab':'';
 }
 private screen(point:T.Vector3){
  const p=point.clone().project(this.camera),rect=this.gesture?.rect||this.rect||this.canvas.getBoundingClientRect();
  return new T.Vector2(rect.left+(p.x+1)*rect.width/2,rect.top+(1-p.y)*rect.height/2);
 }
 /** Read-only QA locations in page CSS pixels. Every point is checked against
  * the same picker used by real pointer events; dragTo is a small real gesture.
  */
 getHandleScreenPositions():Record<string,HandleScreenPoint>{
  this.update();const result:Record<string,HandleScreenPoint>={};
  const available=this.availableHandles();
  for(const handle of available){
   if(handle.kind==='free'){
    const point=this.screen(this.root.position);result.center={x:point.x,y:point.y,dragTo:{x:point.x+18,y:point.y-12},hit:this.pick({clientX:point.x,clientY:point.y})?.handle===handle};continue;
   }
   const radius=handle.kind==='joint'||handle.kind==='elbow'?1:.69+(['X','Y','Z'].indexOf(handle.axis))*.035;
   const candidates=handle.kind==='translate'?[new T.Vector3(0,.98,0),new T.Vector3(0,.88,0)]:
    Array.from({length:32},(_,i)=>new T.Vector3(Math.cos((i+.35)*Math.PI/16)*radius,Math.sin((i+.35)*Math.PI/16)*radius,0));
   for(const local of candidates){
    const world=handle.node.localToWorld(local.clone()),point=this.screen(world),rect=this.canvas.getBoundingClientRect();
    if(point.x<rect.left+6||point.x>rect.right-6||point.y<rect.top+6||point.y>rect.bottom-6)continue;
    const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((point.x-rect.left)/rect.width*2-1,-(point.y-rect.top)/rect.height*2+1),this.camera);
    const hit=this.pickHit(ray,available);if(hit?.object!==handle.picker)continue;
    let next:T.Vector3;
    if(handle.kind==='translate'){
     const axis=AXES[handle.axis].clone().applyQuaternion(this.root.quaternion);
     next=world.clone().addScaledVector(axis,.018);
    }else{
     next=handle.node.localToWorld(local.clone().applyAxisAngle(new T.Vector3(0,0,1),.15));
    }
    const dragTo=this.screen(next),key=handle.kind==='elbow'?'elbow':handle.kind==='joint'?'joint':`${handle.kind==='translate'?'t':'r'}${handle.axis.toLowerCase()}`;
    if(dragTo.distanceTo(point)<3&&handle.kind!=='translate')continue;
    result[key]={x:point.x,y:point.y,dragTo:{x:dragTo.x,y:dragTo.y},hit:true};break;
   }
   // Fixed ring samples are deliberately NOT filtered for a favourable view.
   // The browser suite must see occluded / overlapping / edge-on samples too.
   if(handle.kind==='rotate')for(let degrees=0;degrees<360;degrees+=15){
    const angle=T.MathUtils.degToRad(degrees),local=new T.Vector3(Math.cos(angle)*radius,Math.sin(angle)*radius,0);
    const point=this.screen(handle.node.localToWorld(local.clone())),next=this.screen(handle.node.localToWorld(local.clone().applyAxisAngle(new T.Vector3(0,0,1),.15)));
    result[`r${handle.axis.toLowerCase()}_${degrees}`]={x:point.x,y:point.y,dragTo:{x:next.x,y:next.y},hit:this.pick({clientX:point.x,clientY:point.y})?.handle===handle};
   }
  }
  return result;
 }
 getScreenHit(x:number,y:number){const hit=this.pick({clientX:x,clientY:y});return hit?{kind:hit.handle.kind,axis:hit.handle.axis,effector:hit.effector}:null;}
 isEffectorScreenPoint(x:number,y:number){return !!this.getScreenHit(x,y)?.effector;}
 private pointerDown=(event:PointerEvent)=>{
  if(event.button!==0||this.gesture||!this.enabled)return;
  const hit=this.pick(event);if(!hit||!this.canStart())return;
  const kind=hit.handle.kind,joint=kind==='joint'?this.joint:kind==='elbow'?this.elbow:undefined;
  if(!joint&&!this.object)return;
  if(hit.effector)this.onEffectorGrab();
  const origin=joint?joint.position.clone():this.object!.getWorldPosition(new T.Vector3());
  const quaternion=this.object?.getWorldQuaternion(new T.Quaternion())||new T.Quaternion();
  const axis=joint?joint.axis.clone():AXES[hit.handle.axis].clone();
  if(!joint&&this.space==='local')axis.applyQuaternion(quaternion);
  // RViz rotate(): the circle plane passes through the actual grab point;
  // its centre is the projection of that point onto the frozen rotation axis.
  const rotationCenter=origin.clone().addScaledVector(axis,hit.point.clone().sub(origin).dot(axis));
  const normal=axis.clone(),planePoint=rotationCenter.clone();
  if(kind==='free'){this.camera.getWorldDirection(normal);planePoint.copy(hit.point);}
  else if(kind==='translate'){
   normal.copy(this.camera.position).sub(origin);normal.addScaledVector(axis,-normal.dot(axis));
   if(normal.lengthSq()<1e-8){normal.copy(this.camera.up);normal.addScaledVector(axis,-normal.dot(axis));}
   normal.normalize();planePoint.copy(origin);
  }
  const plane=new T.Plane().setFromNormalAndCoplanarPoint(normal,planePoint);
  const startPoint=this.ray.ray.intersectPlane(plane,new T.Vector3())||hit.point.clone();
  // The projected axis is nearly a point when viewed end-on. Its exact inverse
  // would turn one pixel into centimetres. Freeze a bounded inverse at grab:
  // one pixel represents at most two screen-plane pixels of world displacement.
  const pixel=this.pixelsToWorld(hit.point,1);
  const axisGain=this.screen(hit.point.clone().addScaledVector(axis,pixel))
    .sub(this.screen(hit.point.clone().addScaledVector(axis,-pixel))).multiplyScalar(.5);
  axisGain.multiplyScalar(pixel/Math.max(.25,axisGain.lengthSq()));
  const incidence=Math.abs(this.camera.position.clone().sub(rotationCenter).normalize().dot(axis));
  const rotationU=hit.point.clone().sub(rotationCenter),radius=Math.max(.0001,rotationU.length());
  if(rotationU.lengthSq()<1e-10)rotationU.set(1,0,0);rotationU.normalize();
  const rotationV=new T.Vector3().crossVectors(axis,rotationU).normalize();
  const gesture:Gesture={pointer:event.pointerId,kind,axis,origin,position:origin.clone(),quaternion,
   plane,startPoint,rotationU,rotationV,rotationCenter,radius,angle:0,
   startMouse:new T.Vector2(event.clientX,event.clientY),lastMouse:new T.Vector2(event.clientX,event.clientY),axisGain,depthAxis:this.ray.ray.direction.clone(),shiftMode:!!event.shiftKey,
   rotationOffset:new T.Vector2(),
   rotationFallback:incidence<.25,rotationDegenerate:incidence<.001,
   startJoint:joint?.angle||0,lower:joint?.lower??-Infinity,upper:joint?.upper??Infinity,rect:{left:this.rect!.left,top:this.rect!.top,width:this.rect!.width,height:this.rect!.height}};
  if((kind==='rotate'||kind==='joint'||kind==='elbow')&&gesture.rotationFallback){
   // At grazing incidence, use the actual visible circle rather than the
   // thick picker's front surface, whose tiny axial offset is ill-conditioned.
   gesture.rotationCenter.copy(origin);gesture.radius=kind==='elbow'?this.elbowRoot.scale.x:kind==='joint'?this.jointRoot.scale.x:(.69+(['X','Y','Z'].indexOf(hit.handle.axis))*.035)*this.root.scale.x;
   const initial=this.projectedRotation(gesture,new T.Vector2(event.clientX,event.clientY),Math.PI/2);
   gesture.rotationU.applyAxisAngle(axis,initial);gesture.rotationV.crossVectors(axis,gesture.rotationU).normalize();
   gesture.rotationOffset.set(event.clientX,event.clientY).sub(this.screen(gesture.rotationCenter.clone().addScaledVector(gesture.rotationU,gesture.radius)));
  }
  this.gesture=gesture;
  this.pendingHover=null;this.pendingElbow=undefined;this.pendingChange=false;this.pendingJoint=undefined;
  this.dragging=true;this.setHover(hit.handle);this.canvas.style.cursor='grabbing';
  event.preventDefault();event.stopImmediatePropagation();
  this.canvas.setPointerCapture(event.pointerId);this.onGesture(true,kind);
 };
 private setWorldPosition(position:T.Vector3){
  if(this.object)this.object.position.copy(this.object.parent?this.object.parent.worldToLocal(position.clone()):position);
 }
 private moveFree(event:PointerEvent,g:Gesture){
  if(!this.object)return;
  if(event.shiftKey){
   const dx=event.clientX-g.lastMouse.x,dy=event.clientY-g.lastMouse.y;
   const pixels=Math.abs(dx)>Math.abs(dy)?dx:-dy;
   const delta=g.depthAxis.clone().multiplyScalar(pixels*this.pixelsToWorld(g.startPoint,1));
   const position=this.object.getWorldPosition(new T.Vector3()).add(delta);
   g.plane.setFromNormalAndCoplanarPoint(g.plane.normal,g.startPoint.clone().add(delta));
   this.setWorldPosition(position);g.position.copy(position);
   this.ray.ray.intersectPlane(g.plane,g.startPoint);g.shiftMode=true;
  }else{
   if(g.shiftMode){
    const ray=new T.Raycaster(),rect=g.rect;
    ray.setFromCamera(new T.Vector2((g.lastMouse.x-rect.left)/rect.width*2-1,-(g.lastMouse.y-rect.top)/rect.height*2+1),this.camera);
    ray.ray.intersectPlane(g.plane,g.startPoint);this.object.getWorldPosition(g.position);g.shiftMode=false;
   }
   const point=this.ray.ray.intersectPlane(g.plane,new T.Vector3());if(!point)return;
   // Retain the original surface-to-TCP offset instead of snapping TCP to mouse.
   this.setWorldPosition(g.position.clone().add(point).sub(g.startPoint));
  }
  g.lastMouse.set(event.clientX,event.clientY);this.queueChange();
 }
 private projectedRotation(g:Gesture,mouse:T.Vector2,halfWindow:number){
  // A ray/plane intersection is ill-conditioned near an edge-on circle. Search
  // the projected circle locally around the preceding signed angle, preserving
  // the angular branch through +/-pi rather than flipping to its far side.
  const px=mouse.x-g.rotationOffset.x,py=mouse.y-g.rotationOffset.y,point=new T.Vector3(),rect=g.rect;
  const score=(angle:number)=>{
   point.copy(g.rotationCenter).addScaledVector(g.rotationU,Math.cos(angle)*g.radius).addScaledVector(g.rotationV,Math.sin(angle)*g.radius).project(this.camera);
   const dx=rect.left+(point.x+1)*rect.width/2-px,dy=rect.top+(1-point.y)*rect.height/2-py;
   return dx*dx+dy*dy+.002*(angle-g.angle)**2;
  };
  const count=Math.max(1,Math.ceil(halfWindow/(Math.PI/40))),step=halfWindow/count;
  let best=g.angle,cost=score(best);
  for(let i=-count;i<=count;i++){const angle=g.angle+i*step,value=score(angle);if(value<cost){best=angle;cost=value;}}
  let lo=Math.max(g.angle-halfWindow,best-step),hi=Math.min(g.angle+halfWindow,best+step);
  for(let i=0;i<10;i++){const a=lo+(hi-lo)/3,b=hi-(hi-lo)/3;if(score(a)<score(b))hi=b;else lo=a;}
  const refined=(lo+hi)/2;return score(refined)<cost?refined:best;
 }
 private pointerMove=(event:PointerEvent)=>{
  const g=this.gesture;
  if(!g){if(event.buttons===0)this.pendingHover={clientX:event.clientX,clientY:event.clientY};return;}
  if(event.pointerId!==g.pointer)return;
  if(event.type==='pointermove')this.pointerMovesSeen++;
  event.preventDefault();event.stopImmediatePropagation();this.setRay(event);
  if(g.kind==='free'){this.moveFree(event,g);return;}
  const mouse=new T.Vector2(event.clientX,event.clientY);
  const travel=mouse.distanceTo(g.lastMouse);
  if(travel===0)return;
  if(g.kind==='translate'){
   const distance=g.axisGain.dot(mouse.clone().sub(g.startMouse));
   this.setWorldPosition(g.position.clone().addScaledVector(g.axis,distance));this.queueChange();
  }else{
   // A circle viewed exactly edge-on has no observable angular branch. Keep
   // capture (and Orbit disabled) but hold the pose instead of inventing a turn.
   if(g.rotationDegenerate){g.lastMouse.set(event.clientX,event.clientY);return;}
   const radial=this.ray.ray.intersectPlane(g.plane,new T.Vector3())?.sub(g.rotationCenter);
   const denominator=Math.abs(this.ray.ray.direction.dot(g.axis));
   // Measured mouse motion bounds the signed arc; the opposite side of a
   // foreshortened ring can project to the very same pixel.
   const maxTurn=Math.min(Math.PI/2,2*travel*this.pixelsToWorld(g.rotationCenter,1)/g.radius);
   let next:number|undefined;
   if(!g.rotationFallback&&denominator>.12&&radial&&radial.length()>g.radius*.1){
    const raw=Math.atan2(radial.dot(g.rotationV),radial.dot(g.rotationU));
    next=raw+Math.PI*2*Math.round((g.angle-raw)/(Math.PI*2));
    if(Math.abs(next-g.angle)>maxTurn)next=undefined;
   }
   g.angle=next??this.projectedRotation(g,mouse,maxTurn);
   if(g.kind==='elbow'){this.pendingElbow=g.startJoint+T.MathUtils.radToDeg(g.angle);if(this.elbow)this.elbow.angle=this.pendingElbow;this.lastInputAt=performance.now();}
   else if(g.kind==='joint'){this.pendingJoint=T.MathUtils.clamp(g.startJoint+T.MathUtils.radToDeg(g.angle),g.lower,g.upper);this.lastInputAt=performance.now();}
   else if(this.object){
    const orientation=new T.Quaternion().setFromAxisAngle(g.axis,g.angle).multiply(g.quaternion);
    if(this.object.parent)orientation.premultiply(this.object.parent.getWorldQuaternion(new T.Quaternion()).invert());
    this.object.quaternion.copy(orientation).normalize();this.queueChange();
   }
  }
  g.lastMouse.set(event.clientX,event.clientY);
 };
 private queueChange(){
  this.pendingChange=true;
  this.lastInputAt=performance.now();
  this.onPoseInput();
 }
 /** Commit only the latest intent once per rendered frame. Raw pointer geometry
  * still advances continuously, preserving rotation winding and depth modifiers.
  */
 flushInput(){
  if(!this.enabled){this.pendingElbow=undefined;this.pendingChange=false;this.pendingJoint=undefined;this.pendingHover=null;return;}
  const elbow=this.pendingElbow;this.pendingElbow=undefined;
  const joint=this.pendingJoint,changed=this.pendingChange;this.pendingJoint=undefined;this.pendingChange=false;
  if(elbow!==undefined)this.onElbowChange(elbow);
  else if(joint!==undefined)this.onJointChange(joint);else if(changed)this.onChange();
  if(!this.gesture&&this.pendingHover){const event=this.pendingHover;this.pendingHover=null;this.setHover(this.pick(event)?.handle);}
 }
 private wheel=(event:WheelEvent)=>{
  const g=this.gesture;if(!g||g.kind!=='free'||!this.object)return;
  event.preventDefault();event.stopImmediatePropagation();
  const pixels=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?this.canvas.clientHeight:1);
  const delta=g.depthAxis.clone().multiplyScalar(pixels*.1*this.pixelsToWorld(g.startPoint,1));
  const position=this.object.getWorldPosition(new T.Vector3()).add(delta);
  this.setWorldPosition(position);g.position.copy(position);
  g.plane.setFromNormalAndCoplanarPoint(g.plane.normal,g.startPoint.clone().add(delta));
  this.setRay({clientX:g.lastMouse.x,clientY:g.lastMouse.y});this.ray.ray.intersectPlane(g.plane,g.startPoint);
  this.queueChange();
 };
 private pointerUp=(event:PointerEvent)=>{
  if(!this.gesture||event.pointerId!==this.gesture.pointer)return;
  event.preventDefault();event.stopImmediatePropagation();
  if(event.clientX!==this.gesture.lastMouse.x||event.clientY!==this.gesture.lastMouse.y)this.pointerMove(event);
  this.flushInput();this.finish(false);
 };
 private pointerCancel=(event:PointerEvent)=>{if(this.gesture?.pointer===event.pointerId){event.stopImmediatePropagation();this.finish(true);}};
 private lostCapture=(event:PointerEvent)=>{if(this.gesture?.pointer===event.pointerId)this.finish(true);};
 private visibilityChange=()=>{if(document.hidden)this.cancel();};
 cancel=()=>{if(this.gesture)this.finish(true);};
 private finish(cancelled:boolean){
  const g=this.gesture;if(!g)return;if(!cancelled)this.flushInput();this.pendingElbow=undefined;this.pendingChange=false;this.pendingJoint=undefined;this.pendingHover=null;this.gesture=undefined;this.dragging=false;
  if(this.canvas.hasPointerCapture(g.pointer))this.canvas.releasePointerCapture(g.pointer);
  this.canvas.style.cursor='';this.setHover(undefined);this.onGesture(false,g.kind,cancelled);this.update();
 }
 dispose(){
  this.cancel();this.canvas.removeEventListener('pointerdown',this.pointerDown,true);
  this.canvas.removeEventListener('pointermove',this.pointerMove,true);this.canvas.removeEventListener('pointerup',this.pointerUp,true);
  this.canvas.removeEventListener('pointercancel',this.pointerCancel,true);this.canvas.removeEventListener('lostpointercapture',this.lostCapture);this.canvas.removeEventListener('wheel',this.wheel,true);
  window.removeEventListener('blur',this.cancel);document.removeEventListener('visibilitychange',this.visibilityChange);
  for(const root of [this.root,this.jointRoot,this.elbowRoot])root.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();(o.material as T.Material).dispose();}});
 }
}
