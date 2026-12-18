import {fresh,gripperReading} from './station-status';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {SixDofMarker,type GizmoMode,type GizmoSpace,type HandleScreenPoint} from './six-dof-marker';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'meshoptimizer/meshopt_decoder_reference.js';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

import URDFLoader,{URDFRobot} from 'urdf-loader';
import type {Pose,RobotProfile} from './types';
import {previewJoints,positionServoStep,poseServoStep,rotationError,poseRotationWeight} from './pose-preview';

type ElbowGeometry={angle:number;xyz:number[];center:number[];axis:number[];u:number[];v:number[];radius:number};
const DEFAULT_PROFILE:RobotProfile={id:'piper',name:'PiPER',dof:6,urdf:'/urdf/piper/piper.urdf',joint_names:Array.from({length:6},(_,i)=>'joint'+(i+1)),link_names:Array.from({length:6},(_,i)=>'link'+(i+1)),flange_link:'link6',gripper_max:70,gripper_joints:[{name:'joint7',multiplier:.0005},{name:'joint8',multiplier:-.0005}],initial_q:[0,0,0,0,0,0],home_q:[0,2,-2,0,0,0],zero_q:[0,0,0,0,0,0],tcp_mm:[0,0,135.8]};
type TeachingTargetView={id:string;source:string;seq:number;solved_seq:number;solution_seq:number;continuation_step?:number;input_kind?:'pose'|'elbow'|'joints';status:string;q:number[];gripper:number;xyz:number[];quat:number[];reason?:string;elbow?:ElbowGeometry|null};
type RenderedRobot={q:number[];xyz:number[];quat:number[];gripper:number;visible:boolean;alpha:number;depthWrite:boolean;role:string};
type RealDragConstraint='position'|'locked'|'rotate';
type RealDragRequest={drag_id:string;constraint:RealDragConstraint;xyz:number[];quat:number[];begin:boolean};
export type RenderedState={frame:number;rendered_at:number;dragging:boolean;input_kind:string|null;input_serial:number;input_seq:number;input_at:number;solution_seq:number;solution_received_at:number;target_id:string|null;target_seq:number;status:string|null;marker:{xyz:number[];quat:number[]};tcpAxes:{xyz:number[];quat:number[]};predicted:boolean;ghost:RenderedRobot|null;reference:RenderedRobot|null;real:RenderedRobot|null;referencePreview:RenderedRobot|null;camera:{position:number[];quaternion:number[];target:number[]};references_independent:boolean;render_pixel_ratio:number;pointer_moves_seen:number};

export class Viewer{
 scene=new T.Scene();camera=new T.PerspectiveCamera(38,1,.01,20);renderer:T.WebGLRenderer;controls:OrbitControls;transform:SixDofMarker;
 ghost?:URDFRobot;real?:URDFRobot;reference?:URDFRobot;group=new T.Group();grid=new T.GridHelper(2,20,0xc9ccd1,0xe3e5e8);axes=new T.AxesHelper(.14);tcpAxes=new T.AxesHelper(.09);
 target=new T.Mesh(new T.SphereGeometry(.012,18,12),new T.MeshBasicMaterial({color:0x2f6bff}));
 markerGroup=new T.Group();workspaceBox?:T.LineSegments;trail?:T.Line;trailPoints:{point:T.Vector3;time:number}[]=[];wholeTrail=false;trailEnabled=true;
 q=[0,0,0,0,0,0];targetQ=this.q.slice();realQ=this.q.slice();targetReal=this.q.slice();grip=35;realGrip=35;targetGrip=35;
 mode='sim';allowInteraction=false;tcp=[0,0,.1358];onJoint=(joint:number,delta:number)=>{};onJointTarget=(q:number[])=>{};onTargetGesture=(active:boolean)=>{};onJointSelected=(joint:number)=>{};onIK=(xyz:number[],quat?:number[])=>{};onElbow=(_angle:number)=>{};onReady=()=>{};onError=(msg:string)=>{};
 selectedJoint=1;rotateRing:T.Mesh;ray=new T.Raycaster();pointer=new T.Vector2();lastIK=0;lastDragEnd=0;dragging=false;fps=0;frames=0;lastFPS=performance.now();loaded=false;stage:HTMLElement;frameHandle=0;
 jointLabels=new T.Group();angleUnit='deg';failure?:T.Line;gizmoMode:GizmoMode='combined';gizmoSpace:GizmoSpace='world';modeColour=0x2f6bff;mismatch=false;dark=false;onGizmoMode=(mode:string)=>{};
 private teaching?:TeachingTargetView;private markerInitialized=false;private localTargetDirty=false;
 private cartesianGoal=false;
 private lastTargetSeq=-1;private lastSolutionSeq=-1;private previewQ:number[]|null=null;private playbackQ:number[]|null=null;private previewGrip:number|null=null;private playbackGrip:number|null=null;
 private simQ=this.q.slice();private simGrip=35;private referenceQ=this.q.slice();private referenceGrip=35;
 private jointSelected=false;private jointDragBase:number[]|null=null;private localJointQ:number[]|null=null;
 private lastFrame=performance.now();
 private viewSize=new T.Vector2();
 private resizePending=false;
 private appliedPose=new WeakMap<URDFRobot,{q:number[];gripper:number}>();
 private jointLimits:number[][]=[];
 private robotMeshCache=new WeakMap<URDFRobot,T.Mesh[]>();
 private sampleCache=new WeakMap<T.BufferGeometry,T.Vector3[]>();
 private qaJointPoints=new WeakMap<URDFRobot,Map<number,{mesh:T.Mesh;point:T.Vector3}>>();
 private solidForMaterial=new WeakMap<T.Material,T.MeshStandardMaterial>();
 private armMaterials=new WeakMap<T.Mesh,{solid:T.MeshStandardMaterial;reference:T.MeshBasicMaterial}>();
 private running=false;private gripperMoving=false;private renderFrame=0;private renderedState:RenderedState|null=null;
 private inputSerial=0;private inputSeq=0;private inputAt=0;private inputKind:string|null=null;private solutionReceivedAt=0;private gestureStartSerial=0;
 private gestureStartedAt=0;private predictedPose=false;
 onPositionCommit=(_q:number[],_errorMm:number,_errorDeg?:number)=>{};
 onPositionSample=(_q:number[])=>{};
 onPositionProgress=(_errorMm:number,_errorDeg?:number)=>{};
 lockTranslationOrientation=false;
 onRealDragStep=(_request:RealDragRequest)=>false;
 onRealDragEnd=(_id:string)=>{};
 onRealDragInterrupted=(_message:string)=>{};
 private realDrag?:{id:string;constraint:RealDragConstraint;deadline:number;sentAt:number;sentInput:number;waiting:boolean;started:boolean};
 private nativeActive=false;
 private handles=false;
 get nativeDisplay(){return this.nativeActive;}
 set nativeDisplay(value:boolean){
  this.nativeActive=value;
  this.handles=!value;
  this.transform.setEnabled(this.allowInteraction&&this.handles);
  this.stage.closest('.stage-wrap')?.classList.toggle('native-scene',value);
  for(const child of this.scene.children){
   if(child instanceof T.Mesh&&child.material instanceof T.ShadowMaterial)child.visible=!value;
  }
 }
 toggleNativeHandles(){
  if(!this.nativeDisplay)return;
  this.handles=!this.handles;
  this.transform.setEnabled(this.allowInteraction&&this.handles);
  return this.handles;
 }
 private visionActive=false;
 private positionDrag?:{center:T.Vector3;radius:number;deadline:number;rotating:boolean;
  anchor:T.Vector3;lockedRotation?:T.Quaternion};
 private positionWorkspace?:T.Box3;
 positionErrorMm=0;
 private positionErrorDeg:number|undefined;
 private captureActive=false;private captureLimit=1800;private captureFrames:RenderedState[]=[];private captureIndex=0;
 private poseReference:Pose|null=null;private requestedInteraction=false;private targetWasVisible=false;
 private referenceVisibility:{markers:boolean;trail:boolean;failure:boolean}|null=null;
 private thumbnailQueue:Promise<unknown>=Promise.resolve();
 private poseRevisions=new WeakMap<URDFRobot,number>();
 private renderedRobotCache=new WeakMap<URDFRobot,{revision:number;matrix:number[];tcp:number[];value:RenderedRobot}>();
 private trailBuffer:T.BufferAttribute|undefined;private lastTrailUpdate=0;
 private basePixelRatio=Math.min(devicePixelRatio,2);
 private tcpRotation=new T.Quaternion();private modelLoadEpoch=0;private showElbow=true;
 constructor(container:HTMLElement,public profile:RobotProfile=DEFAULT_PROFILE){
  this.resetProfile(profile);
  this.stage=container;this.renderer=new T.WebGLRenderer({antialias:true,alpha:false});this.renderer.setPixelRatio(this.basePixelRatio);this.renderer.setClearColor(0xf3f4f6);this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.renderer.shadowMap.autoUpdate=false;this.renderer.shadowMap.needsUpdate=true;this.renderer.outputColorSpace=T.SRGBColorSpace;container.append(this.renderer.domElement);
  this.camera.up.set(0,0,1);this.camera.position.set(.8,-.85,.7);this.controls=new OrbitControls(this.camera,this.renderer.domElement);this.controls.target.set(.15,0,.28);this.controls.enableDamping=true;this.controls.dampingFactor=.12;this.controls.maxDistance=3;this.controls.minDistance=.25;
  const pmrem=new T.PMREMGenerator(this.renderer);this.scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;this.scene.environmentIntensity=.4;pmrem.dispose();this.scene.add(new T.HemisphereLight(0xffffff,0xc8ccd2,1.6));const key=new T.DirectionalLight(0xffffff,3);key.position.set(1,-1,2);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-1;key.shadow.camera.right=1;key.shadow.camera.top=1;key.shadow.camera.bottom=-1;key.shadow.bias=-.0002;this.scene.add(key);
  const fill=new T.DirectionalLight(0xd9e5ff,1.2);fill.position.set(-1,.5,.6);this.scene.add(fill);this.scene.add(this.group);this.grid.rotation.x=Math.PI/2;this.grid.position.z=-.003;this.scene.add(this.grid,this.axes,this.tcpAxes,this.markerGroup);
  const floor=new T.Mesh(new T.PlaneGeometry(4,4),new T.ShadowMaterial({opacity:.09}));floor.receiveShadow=true;floor.position.z=-.002;this.scene.add(floor);
  this.target.name='teaching-target';this.target.visible=false;const targetAxes=new T.AxesHelper(.06);(targetAxes.material as T.Material).depthTest=false;targetAxes.renderOrder=6;this.target.add(targetAxes);this.scene.add(this.target);this.transform=new SixDofMarker(this.camera,this.renderer.domElement);this.scene.add(this.transform.getHelper(),this.transform.jointRoot,this.transform.elbowRoot);this.transform.setEnabled(false);
  this.jointLabels.visible=false;this.scene.add(this.jointLabels);this.makeJointLabels();
  this.rotateRing=this.transform.jointRing;
  const actions=document.querySelector('.viewer-actions');if(actions){const button=document.createElement('button');button.id='elbow-toggle';button.textContent='肘部冗余';button.title='保持末端位置和方向，拖动紫色肘部环调整手臂形态';button.classList.toggle('hidden',this.profile.dof!==7);button.setAttribute('aria-pressed','true');button.onclick=()=>{this.showElbow=!this.showElbow;button.setAttribute('aria-pressed',String(this.showElbow));this.updateElbowHandle();};actions.prepend(button);}

  this.transform.canStart=()=>this.allowInteraction&&!this.positionDrag?.deadline&&
   !this.realDrag?.deadline&&(this.mode!=='real'||!!this.real?.visible)&&
   !(this.mode==='sim'&&this.teaching?.source==='sim'&&
     (this.teaching.status!=='valid'||this.inputSeq>this.lastSolutionSeq));
  // The user grabbed the visible mesh. Anchor the gesture to its displayed
  // TCP, even when the last requested marker is far outside the viewport.
  this.transform.onEffectorGrab=()=>{
   if(this.teaching && !this.previewQ && !this.playbackQ) this.anchorGoalHandle(this.q);
  };
  this.transform.pickEffector=ray=>{
   if(!this.teachingActive||!this.ghost?.visible)return null;
   const hit=ray.intersectObjects(this.robotMeshes(this.ghost),false)[0];if(!hit)return null;
   let node:T.Object3D|null=hit.object;while(node){if(node.name===this.profile.flange_link||node.name.startsWith('gripper')||(this.profile.id==='piper'&&['link7','link8'].includes(node.name)))return hit.point;if(this.profile.link_names.includes(node.name))break;node=node.parent;}return null;
  };
  this.transform.onPoseInput=()=>{
   if(!this.streamPointerPose())return;
   this.noteInput();
   this.localTargetDirty=true;
   if(this.positionDrag)return;
   this.emitIK(true);
  };
  this.transform.onChange=()=>{
   this.ensureMarker();this.localTargetDirty=true;this.localJointQ=null;this.previewQ=null;this.playbackQ=null;this.clearFailure();
   if(this.realDrag){this.noteInput();return;}
   if(this.positionDrag)return;
   if(!this.streamPointerPose()){
    this.noteInput();
    this.emitIK();
   }
  };
  this.transform.onElbowChange=angle=>{if(this.allowInteraction){this.noteInput();this.onElbow(angle);}};
  this.transform.onJointChange=angle=>{
   if(!this.jointDragBase||!this.allowInteraction)return;
   this.noteInput();
   const q=this.jointDragBase.slice();q[this.selectedJoint-1]=angle;
   this.localJointQ=q;this.targetQ=q.slice();this.q=q.slice();this.cartesianGoal=false;this.localTargetDirty=true;
   this.previewQ=null;this.playbackQ=null;this.setMarkerFromQ(q);this.clearFailure();this.onJointTarget(q.slice());
  };
  this.transform.onGesture=(active,kind,cancelled)=>{
   this.dragging=active;this.controls.enabled=!active;
   if(active){
    this.inputKind=this.transform.activeKind;this.gestureStartSerial=this.inputSerial;
    this.gestureStartedAt=performance.now();
    // Consume residual orbit inertia without moving the camera after picking.
    // OrbitControls.update() with damping disabled applies all remaining motion.
    if(this.controls.enableDamping){
     const eye=this.camera.position.clone(),orientation=this.camera.quaternion.clone(),focus=this.controls.target.clone();
     this.controls.enableDamping=false;this.controls.update();
     this.camera.position.copy(eye);this.camera.quaternion.copy(orientation);this.controls.target.copy(focus);
     this.camera.updateMatrixWorld(true);this.controls.enableDamping=true;
    }
    this.ensureMarker();this.previewQ=null;this.playbackQ=null;
    if(kind==='free'||kind==='translate'||kind==='rotate'){
     if(this.mode==='real'){
      const id=Array.from(crypto.getRandomValues(new Uint32Array(2)),n=>n.toString(16)).join('-');
      this.realDrag={id,constraint:kind==='rotate'?'rotate':this.lockTranslationOrientation?'locked':'position',
       deadline:0,sentAt:-Infinity,sentInput:0,waiting:false,started:false};
     }else this.beginPositionDrag(kind==='rotate');
    }
    if(kind==='joint')this.jointDragBase=(this.predictedPose?this.targetQ:this.q).slice();
   }else{
    this.lastDragEnd=performance.now();
    if(this.realDrag){
     if(cancelled||this.inputSerial===this.gestureStartSerial)this.finishRealDrag();
     else{
      this.realDrag.deadline=performance.now()+1400;
      this.dragging=true;
      this.controls.enabled=false;
     }
     return;
    }
    if(this.positionDrag){
     if(cancelled||!this.allowInteraction||this.inputSerial===this.gestureStartSerial){
      this.finishPositionDrag(false);
     }else{
      this.releasePositionDrag();
     }
     return;
    }
    if(!cancelled&&this.allowInteraction&&this.inputSerial>this.gestureStartSerial){if(kind==='joint'&&this.localJointQ)this.onJointTarget(this.localJointQ.slice());else if(kind!=='joint'&&kind!=='elbow'){this.emitIK(true);const check=()=>{if(!this.lockTranslationOrientation&&this.teaching?.status==='invalid')this.snapTargetToFlange();};if(!this.lockTranslationOrientation){check();setTimeout(check,260);}}}
    this.jointDragBase=null;
   }
   this.styleArms();this.onTargetGesture(active);
  };
  this.renderer.domElement.addEventListener('dblclick',e=>this.pick(e,true));this.renderer.domElement.addEventListener('click',e=>this.pick(e,false));
  this.renderer.domElement.tabIndex=0;this.renderer.domElement.setAttribute('aria-label','三维视图：直接拖动夹爪或中心方块在屏幕平面移动；按住拖动时用 Shift 或滚轮调整深度。拖箭头沿轴平移，拖圆环旋转，点选连杆后拖金色关节环。方向键旋转视角，加减号缩放。');this.renderer.domElement.addEventListener('keydown',e=>{if(this.dragging)return;const offset=this.camera.position.clone().sub(this.controls.target);if(['ArrowLeft','ArrowRight'].includes(e.key)){offset.applyAxisAngle(new T.Vector3(0,0,1),e.key=='ArrowLeft'?.12:-.12);}else if(['ArrowUp','ArrowDown'].includes(e.key)){offset.z+=e.key=='ArrowUp'?.08:-.08;}else if(['+','-','='].includes(e.key)){offset.multiplyScalar(e.key=='-'?1.1:.9);}else return;e.preventDefault();this.camera.position.copy(this.controls.target).add(offset);this.controls.update();});
  new ResizeObserver(()=>this.resize()).observe(container);this.resize();this.animate();void this.load();
 }
 private resetProfile(profile:RobotProfile){
  this.profile=profile;this.tcp=profile.tcp_mm.map(v=>v/1000);this.tcpRotation.setFromEuler(new T.Euler(...((profile as RobotProfile&{tcp_rpy_deg?:number[]}).tcp_rpy_deg||[0,0,0]).map(v=>T.MathUtils.degToRad(v)) as [number,number,number],'ZYX'));
  this.q=profile.initial_q.slice();this.targetQ=this.q.slice();this.realQ=this.q.slice();this.targetReal=this.q.slice();this.simQ=this.q.slice();this.referenceQ=this.q.slice();this.selectedJoint=1;
 }
 setJointLimits(limits:number[][]){
  this.jointLimits=limits;
  for(const model of [this.ghost,this.reference,this.real]){
   if(!model)continue;
   this.profile.joint_names.forEach((name,index)=>{
    const joint=model.joints[name],bounds=limits[index];
    if(!joint||!bounds)return;
    joint.limit.lower=T.MathUtils.degToRad(bounds[0]);
    joint.limit.upper=T.MathUtils.degToRad(bounds[1]);
   });
   this.appliedPose.delete(model);
  }
 }
 private makeJointLabels(){
  this.jointLabels.traverse(o=>{if(o instanceof T.Sprite){(o.material as T.SpriteMaterial).map?.dispose();o.material.dispose();}});this.jointLabels.clear();
  for(let i=0;i<this.profile.dof;i++){const canvas=document.createElement('canvas');canvas.width=192;canvas.height=48;const label=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),depthTest:false}));label.scale.set(.085,.02125,1);label.userData.canvas=canvas;label.userData.index=i;this.jointLabels.add(label);}
 }
 async configureRobot(profile:RobotProfile){
  this.clearTeaching();this.setPoseReference(null);this.clearTrail();this.loaded=false;this.group.clear();this.ghost=undefined;this.real=undefined;this.reference=undefined;this.resetProfile(profile);this.makeJointLabels();this.renderedState=null;
  await this.load();
 }
 async load(){
  const epoch=++this.modelLoadEpoch,profile=this.profile;
  try{
   const manager=new T.LoadingManager();const meshesDone=new Promise<void>((resolve,reject)=>{manager.onLoad=()=>resolve();manager.onError=url=>reject(new Error('模型资源加载失败：'+url));});const gltf=new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);const loader=new URDFLoader(manager);
   loader.loadMeshCb=(url,_manager,done)=>{gltf.load(url,g=>done(g.scene),undefined,e=>done(new T.Group(),e as Error));};
   const robot=await loader.loadAsync(profile.urdf);
   // URDFLoader's load callback precedes child mesh downloads; wait for manager completion.
   await meshesDone;if(epoch!==this.modelLoadEpoch)return;
   // Older visuals need generated normals. Official PiPER GLBs contain indexed CAD normals.
   robot.traverse(o=>{if(o instanceof T.Mesh&&!o.geometry.attributes.normal)o.geometry=toCreasedNormals(o.geometry,Math.PI/6);});
   this.ghost=robot;this.real=robot.clone() as URDFRobot;this.reference=robot.clone() as URDFRobot;
   this.setJointLimits(this.jointLimits);
   // Preserve the original angles in measured feedback, including out-of-limit samples.
   for(const name of profile.joint_names)this.real.joints[name].ignoreLimits=true;

   this.ghost.name='goal-arm';this.real.name='real-feedback-arm';this.reference.name='sim-current-reference';
   this.group.add(this.ghost,this.real,this.reference);this.real.visible=false;this.reference.visible=false;
   const edgesByGeometry=new Map<T.BufferGeometry,T.EdgesGeometry>();
   for(const arm of [this.ghost,this.real,this.reference]){
    arm.traverse(o=>{
     if(!(o instanceof T.Mesh))return;
     const original=o.material as T.MeshStandardMaterial;
     let solid=this.solidForMaterial.get(original);
     if(!solid){
      solid=(profile.id==='piper'||profile.id==='piper_x')?original.clone():new T.MeshStandardMaterial({
       metalness:.35,roughness:.45,color:original.color?.clone()||new T.Color(0xa7adb5),map:original.map||null});
      if(profile.id==='nero'&&solid.color.getHex()<0x161616)solid.color.setRGB(.035,.035,.04);
      this.solidForMaterial.set(original,solid);
      this.solidForMaterial.set(solid,solid);
     }
     const reference=new T.MeshBasicMaterial({color:0x8b99ac,transparent:true,opacity:.045,depthWrite:false});
     this.solidForMaterial.set(reference,solid);
     this.armMaterials.set(o,{solid,reference});o.material=solid;o.castShadow=true;o.receiveShadow=true;
     let edgeGeometry=edgesByGeometry.get(o.geometry);
     if(!edgeGeometry){edgeGeometry=new T.EdgesGeometry(o.geometry,60);edgesByGeometry.set(o.geometry,edgeGeometry);}
     const edges=new T.LineSegments(edgeGeometry,new T.LineBasicMaterial({transparent:true,opacity:.18,depthWrite:false}));
     edges.visible=false;o.add(edges);
    });
   }
   this.updateArmVisibility(true);
   this.apply(this.ghost,this.q,this.grip);this.apply(this.real,this.q,this.grip);this.apply(this.reference,this.q,this.grip);
   if(profile.id==='nero'){
    this.controls.target.set(-.20,.015,.43);
    this.camera.position.set(.07,1.42,.76);
    this.controls.update();
   }else if(profile.id!=='piper'){
    const box=new T.Box3().setFromObject(this.ghost),center=box.getCenter(new T.Vector3());
    this.controls.target.copy(center);
    this.camera.position.copy(center).add(new T.Vector3(.95,-1.05,.8).normalize().multiplyScalar(box.getSize(new T.Vector3()).length()*1.9));
    this.controls.update();
   }
   this.loaded=true;this.onReady();
  }catch(e){this.onError(String(e));}
 }
 apply(robot:URDFRobot,q:number[],gripper:number){
  const previous=this.appliedPose.get(robot);if(previous&&previous.gripper===gripper&&q.every((v,i)=>v===previous.q[i]))return;
  q.forEach((v,i)=>robot.setJointValue(this.profile.joint_names[i],T.MathUtils.degToRad(v)));for(const joint of this.profile.gripper_joints)robot.setJointValue(joint.name,gripper*joint.multiplier);robot.updateMatrixWorld(true);
  this.appliedPose.set(robot,{q:q.slice(),gripper});if(robot.userData.castsShadow!==false)this.renderer.shadowMap.needsUpdate=true;
  this.poseRevisions.set(robot,(this.poseRevisions.get(robot)||0)+1);
 }
 get teachingActive(){return !!this.teaching||this.markerInitialized;}
 applyPhysics(q:number[],grip:number,jaws:number[]){
  this.referenceQ=q.slice();this.referenceGrip=grip;
  if(!this.reference)return;
  this.apply(this.reference,q,grip);
  if(this.profile.id==='piper')this.profile.gripper_joints.forEach((joint,i)=>this.reference!.setJointValue(joint.name,jaws[i]));
  else jaws.forEach((v,i)=>this.reference!.setJointValue('gripper_joint'+(i+1),v));
  this.reference.updateMatrixWorld(true);
 }
 setState(state:any){
  const visionChanged=this.visionActive!==!!state.vision;
  this.visionActive=!!state.vision;
  const running=['running','paused'].includes(state.run.status);
  const gripperMoving=running&&state.run.operation==='gripper';
  const executionChanged=this.running!==running||this.gripperMoving!==gripperMoving;
  this.running=running;this.gripperMoving=gripperMoving;
  const modeChanged=this.mode!==state.mode;this.mode=state.mode;this.simQ=state.sim.q.slice();this.simGrip=state.sim.gripper;
  if(this.realDrag){
   if(this.mode!=='real'||running||state.estop||!state.motion_allowed)this.finishRealDrag();
   else if(!state.real?.connected||state.real.error||!fresh(state.real.feedback_age_ms)){
    this.finishRealDrag();
    this.onRealDragInterrupted(state.real?.error||'真机反馈中断，已结束拖动。请检查连接后重新拖动。');
   }
  }
  if(this.positionDrag&&(state.mode!=='sim'||running||visionChanged))this.finishPositionDrag(false);
  if(!this.teaching){
   const realQ=Array.isArray(state.real?.q)&&state.real.q.length===this.profile.dof?state.real.q:null;
   this.targetQ=(state.mode==='real'&&realQ?realQ:state.sim.q).slice();
   this.targetGrip=state.mode==='real'&&state.gripper_setpoint!=null?state.gripper_setpoint:state.sim.gripper;
  }
  const visible=!!state.real&&fresh(state.real.feedback_age_ms)&&state.real.q?.length===this.profile.dof&&state.real.q.every(Number.isFinite);
  if(visible){
   this.targetReal=state.real.q.slice();
   const jaw=gripperReading(state.real,state.protocol_info?.protocol==='V3');
   if(jaw.width!==null)this.realGrip=jaw.width;
   // Unknown or angle-only gripper feedback has no width conversion.
   const fingers=this.profile.id==='piper'?['link7','link8']:['gripper_link1','gripper_link2'];
   if(this.real&&this.profile.gripper_joints.length)for(const name of fingers){const link=this.real.links[name];if(link)link.visible=jaw.width!==null;}
  }
  const changed=!!this.real&&this.real.visible!==visible;
  if(this.real)this.real.visible=visible;
  const mismatch=visible&&Math.max(...this.targetQ.map((q,i)=>Math.abs(q-state.real.q[i])))>5;
  const changedMismatch=this.mismatch!==mismatch;this.mismatch=mismatch;
  this.playbackQ=null;this.updateArmVisibility(changed||changedMismatch||executionChanged||modeChanged||visionChanged);
 }
 setGhost(q:number[],gripper?:number){this.playbackQ=q.slice();this.playbackGrip=gripper??null;}
 setTarget(q:number[]){if(this.mode==='real'&&!this.teachingActive)this.targetQ=q.slice();}
 setInteractionPermission(allowed:boolean){
  this.requestedInteraction=allowed;allowed=allowed&&!this.poseReference;
  if(this.allowInteraction===allowed)return;
  this.allowInteraction=allowed;this.transform.setEnabled(allowed&&(!this.nativeDisplay||this.handles));
  if(!allowed)this.finishRealDrag();
  if(!allowed&&this.positionDrag)this.finishPositionDrag(false);
  if(!allowed){this.controls.enabled=true;this.transform.setJoint(null);}
  else this.updateJointHandle();
 }
 setTeachingTarget(t:TeachingTargetView|null){
  if(!t){this.clearTeaching();return;}
  const first=this.teaching?.id!==t.id;
  if(first&&this.positionDrag)this.finishPositionDrag(false);
  const oldStep=this.teaching?.continuation_step??0,step=t.continuation_step??0;
  if(!first&&(t.seq<this.lastTargetSeq||step<oldStep))return;
  if(first){this.lastTargetSeq=-1;this.lastSolutionSeq=-1;this.previewQ=null;this.playbackQ=null;}
  const wasActive=this.teachingActive;this.teaching={...t,q:t.q.slice(),xyz:t.xyz.slice(),quat:t.quat.slice()};
  const matches=this.markerMatches(t.xyz,t.quat);
  // A server result may update the arm, but never overwrite a newer local pointer pose.
  if(!this.markerInitialized||(!this.dragging&&!this.localTargetDirty&&t.seq>this.lastTargetSeq)){
   this.target.position.fromArray(t.xyz.map(v=>v/1000));this.target.quaternion.fromArray(t.quat).normalize();this.markerInitialized=true;
  }
  if(matches&&!this.dragging)this.localTargetDirty=false;
  if(this.localJointQ&&t.q.every((v,i)=>Math.abs(v-this.localJointQ![i])<.001)&&!this.jointDragBase)this.localJointQ=null;
  const solutionSeq=t.solution_seq??t.solved_seq;
  if(!this.localJointQ&&solutionSeq>=this.lastSolutionSeq&&t.q.length===this.profile.dof&&t.q.every(Number.isFinite)){
   if(first||solutionSeq>this.lastSolutionSeq||step>oldStep)this.solutionReceivedAt=performance.now();
   const ik=t.input_kind==='pose'||t.input_kind==='elbow';
   // Recovery acknowledges the last IK q via a joint message. Keep following
   // that same q at its existing rate even if more than one frame is pending.
   if(first||ik||t.q.some((v,i)=>Math.abs(v-this.targetQ[i])>1e-7))this.cartesianGoal=ik;
   this.targetQ=t.q.slice();this.targetGrip=t.gripper;this.lastSolutionSeq=solutionSeq;
  }
  this.lastTargetSeq=Math.max(this.lastTargetSeq,t.seq);this.target.visible=!this.poseReference;
  if(!this.localTargetDirty||matches){
   (this.target.material as T.MeshBasicMaterial).color.setHex(t.status==='invalid'?0xe5484d:t.status==='solving'?0xd4a42d:this.modeColour);
   if(t.status!=='invalid')this.clearFailure();
  }
  this.updateArmVisibility(first||!wasActive);
 }
 clearTeaching(){
  this.finishRealDrag();
  if(this.positionDrag)this.finishPositionDrag(false);
  this.hideGizmo();this.teaching=undefined;this.markerInitialized=false;this.localTargetDirty=false;this.cartesianGoal=false;
  this.lastTargetSeq=-1;this.lastSolutionSeq=-1;this.previewQ=null;this.playbackQ=null;this.previewGrip=null;this.playbackGrip=null;this.localJointQ=null;this.jointDragBase=null;
  this.inputSeq=0;this.inputAt=0;this.solutionReceivedAt=0;
  this.jointSelected=false;this.transform.setJoint(null);this.clearFailure();this.target.visible=false;
  this.targetQ=this.simQ.slice();this.targetGrip=this.simGrip;this.updateArmVisibility(true);
 }
 setTeachingPreview(q:number[]|null,gripper?:number){this.previewQ=q?.slice()||null;this.previewGrip=q?gripper??null:null;}
 setExternalPose(q:number[]){this.previewQ=q.slice();}
 clearExternalPose(){this.previewQ=null;}
 /** Main supplies the transport sequence; QA receives no setters. */
 noteInputSequence(seq:number){if(Number.isFinite(seq))this.inputSeq=seq;}
 private streamPointerPose(){
  // The simulation stream already coalesces unsent goals; it can work while WebGL draws.
  return this.mode==='sim'&&!!this.teaching&&this.allowInteraction;
 }
 receiveRealDrag(id:string,reached:boolean,error=false){
  const session=this.realDrag;
  if(!session||session.id!==id)return;
  session.waiting=false;
  if(error||(reached&&session.deadline&&session.sentInput===this.inputSerial))this.finishRealDrag();
 }
 private finishRealDrag(){
  const session=this.realDrag;
  if(!session)return;
  this.realDrag=undefined;
  this.dragging=false;
  this.controls.enabled=true;
  if(session.started)this.onRealDragEnd(session.id);
  this.transform.cancel();
  this.onTargetGesture(false);
 }
 private advanceRealDrag(now:number){
  const session=this.realDrag;
  if(!session)return;
  if(session.waiting&&now-session.sentAt>250){
   this.finishRealDrag();
   this.onRealDragInterrupted('等待真机拖动回执超时，已结束拖动。请检查连接后重新拖动。');
   return;
  }
  if(session.deadline&&now>=session.deadline){
   this.finishRealDrag();return;
  }
  if(session.waiting||this.inputSerial===this.gestureStartSerial||now-session.sentAt<20)return;
  if(this.onRealDragStep({drag_id:session.id,constraint:session.constraint,begin:!session.started,
     xyz:this.target.position.toArray().map(v=>v*1000),quat:this.target.quaternion.toArray()})){
   session.sentAt=now;session.sentInput=this.inputSerial;session.started=true;session.waiting=true;
  }else this.finishRealDrag();
 }
 get positionDragActive(){return !!this.positionDrag;}
 /** Start the same local simulation used by a mouse gesture, including on the test page. */
 beginPositionDrag(rotating=false){
  const arm=this.ghost;
  if(this.positionDrag||this.mode!=='sim'||this.teaching?.source!=='sim'||!this.allowInteraction||
     !arm||this.jointLimits.length!==this.profile.dof)return false;
  const chain=this.profile.joint_names.map(name=>arm.joints[name].getWorldPosition(new T.Vector3()));
  const flange=arm.links[this.profile.flange_link];
  chain.push(flange.localToWorld(new T.Vector3().fromArray(this.tcp)));
  const radius=chain.slice(1).reduce((sum,point,i)=>sum+point.distanceTo(chain[i]),0);
  const lockedRotation=!rotating&&this.lockTranslationOrientation
   ?flange.getWorldQuaternion(new T.Quaternion()).multiply(this.tcpRotation).normalize():undefined;
  this.positionDrag={center:chain[0],radius,deadline:0,rotating,
   anchor:this.target.position.clone(),lockedRotation};
  if(lockedRotation)this.target.quaternion.copy(lockedRotation);
  this.positionErrorMm=0;this.positionErrorDeg=undefined;
  this.localTargetDirty=true;
  this.dragging=true;this.controls.enabled=false;
  return true;
 }
 releasePositionDrag(){
  if(this.positionDrag)this.positionDrag.deadline=performance.now()+1400;
  this.dragging=!!this.positionDrag;
  this.controls.enabled=!this.dragging;
 }
 private finishPositionDrag(commit:boolean){
  if(!this.positionDrag)return;
  this.positionDrag=undefined;
  this.dragging=false;
  this.controls.enabled=true;
  const accepted=commit&&this.allowInteraction&&this.mode==='sim'&&this.teaching?.source==='sim';
  const q=accepted?this.q.slice():(this.teaching?.q??this.targetQ).slice();
  this.q=q.slice();this.targetQ=q.slice();this.cartesianGoal=false;
  this.anchorGoalHandle(q);
  this.styleArms();
  this.onTargetGesture(false);
  if(accepted)this.onPositionCommit(q,this.positionErrorMm,this.positionErrorDeg);
 }
 private advancePositionDrag(now:number,dt:number){
  const session=this.positionDrag,arm=this.ghost;
  if(!session||!arm)return;
  if(this.mode!=='sim'||!this.allowInteraction||this.teaching?.source!=='sim'){
   this.finishPositionDrag(false);return;
  }
  const before=this.q;
  const goal=session.rotating?session.anchor.clone():this.target.position.clone();
  const goalRotation=session.lockedRotation??this.target.quaternion;
  const constrainRotation=session.rotating||!!session.lockedRotation;
  const radial=goal.clone().sub(session.center);
  if(radial.length()>session.radius)goal.copy(session.center).add(radial.setLength(session.radius));
  this.positionWorkspace?.clampPoint(goal,goal);
  const joints=this.profile.joint_names.map(name=>arm.joints[name]);
  const flange=arm.links[this.profile.flange_link];
  const tcp=()=>flange.localToWorld(new T.Vector3().fromArray(this.tcp));
  const rotation=()=>flange.getWorldQuaternion(new T.Quaternion()).multiply(this.tcpRotation).normalize();
  const weight=poseRotationWeight(session.rotating);
  const cost=(p:T.Vector3,r:T.Quaternion)=>p.distanceToSquared(goal)+
   (constrainRotation?weight**2*rotationError(r,goalRotation).lengthSq():0);
  const substeps=Math.max(1,Math.ceil(Math.min(dt,.05)/.016));
  for(let i=0;i<substeps;i++){
   const current=tcp(),currentRotation=rotation(),previous=this.q.slice();
   const stepTime=Math.min(dt,.05)/substeps;
   const candidate=constrainRotation
    ?poseServoStep(joints,previous,this.jointLimits,current,currentRotation,goal,goalRotation,stepTime,session.rotating)
    :positionServoStep(joints,previous,this.jointLimits,current,goal,stepTime);
   if(candidate.some(value=>!Number.isFinite(value)))break;
   let accepted=false;
   const beforeCost=cost(current,currentRotation);
   // Keep the stationary component close to its initial value; at the edge
   // of the reachable set accept only steps that preserve or improve it.
   const heldLimit=Math.max(.001,current.distanceTo(session.anchor));
   const rotationLimit=session.lockedRotation
    ?Math.max(T.MathUtils.degToRad(.1),rotationError(currentRotation,goalRotation).length()):Infinity;
   for(const scale of [1,.5,.25,.125,.0625]){
    const nextQ=previous.map((q,j)=>q+(candidate[j]-q)*scale);
    this.apply(arm,nextQ,this.targetGrip);
    const next=tcp(),nextRotation=rotation();
    if((!this.positionWorkspace||this.positionWorkspace.containsPoint(next))&&
       cost(next,nextRotation)<=beforeCost+1e-12&&
       (!session.rotating||next.distanceTo(session.anchor)<=heldLimit+1e-8)&&
       (!session.lockedRotation||rotationError(nextRotation,goalRotation).length()<=rotationLimit+1e-8)){
     this.q=nextQ;accepted=true;break;
    }
   }
   if(!accepted){this.apply(arm,previous,this.targetGrip);break;}
  }
  const actual=tcp(),actualRotation=rotation();
  this.positionErrorMm=actual.distanceTo(this.target.position)*1000;
  this.positionErrorDeg=constrainRotation?T.MathUtils.radToDeg(rotationError(actualRotation,goalRotation).length()):undefined;
  if(this.q!==before)this.onPositionSample(this.q);
  this.onPositionProgress(this.positionErrorMm,this.positionErrorDeg);
  if(!constrainRotation)this.target.quaternion.copy(actualRotation);
  const reached=actual.distanceTo(goal)<=.0005&&(this.positionErrorDeg??0)<=.1;
  if(session.deadline&&(reached||now>=session.deadline))this.finishPositionDrag(true);
 }
 private pointerPreview(now:number){
  if(this.positionDrag)return;
  if(!this.dragging||!this.streamPointerPose()||!this.ghost?.visible||
     this.inputSeq<=this.lastSolutionSeq||this.teaching?.status==='invalid'||
     this.previewQ||this.playbackQ||this.poseReference||this.running||
     this.jointLimits.length!==this.profile.dof||
     !['free','translate','rotate'].includes(this.transform.activeKind??'')||
     now-Math.max(this.solutionReceivedAt,this.gestureStartedAt)>180)return;
  const joints=this.profile.joint_names.map(name=>this.ghost!.joints[name]);
  return previewJoints(joints,this.q,this.targetQ,this.jointLimits,
   this.tcpAxes.position,this.tcpAxes.quaternion,this.target.position,this.target.quaternion);
 }
 private noteInput(){this.inputSerial++;this.inputAt=this.transform.lastInputAt||performance.now();this.inputKind=this.transform.activeKind;}
 get hasPoseReference(){return this.poseReference!==null;}
 setPoseReference(pose:Pose|null){
  if(!pose&&!this.poseReference)return;
  if(pose&&(pose.q.length!==this.profile.dof||!pose.q.every(Number.isFinite)||!Number.isFinite(pose.gripper)))throw new Error('参考姿态需要对应机型的有限关节角和有限夹爪开度。');
  if(pose&&!this.poseReference){this.targetWasVisible=this.target.visible;this.referenceVisibility={markers:this.markerGroup.visible,trail:this.trail?.visible??true,failure:this.failure?.visible??true};}
  this.poseReference=pose?{q:pose.q.slice(),gripper:pose.gripper}:null;
  if(pose){this.transform.cancel();this.target.visible=false;this.markerGroup.visible=false;if(this.trail)this.trail.visible=false;if(this.failure)this.failure.visible=false;}
  else{this.target.visible=this.targetWasVisible&&(this.teachingActive||!!this.failure);if(this.referenceVisibility){this.markerGroup.visible=this.referenceVisibility.markers;if(this.trail)this.trail.visible=this.referenceVisibility.trail;if(this.failure)this.failure.visible=this.referenceVisibility.failure;}this.referenceVisibility=null;}
  this.setInteractionPermission(this.requestedInteraction);this.updateArmVisibility(true);
 }
 setGizmoSpace(space:GizmoSpace){this.gizmoSpace=space;this.transform.setSpace(space);}
 private markerMatches(xyz:number[],quat:number[]){
  if(!this.markerInitialized)return false;
  return this.target.position.distanceToSquared(new T.Vector3(...xyz.map(v=>v/1000) as [number,number,number]))<1e-12&&
   1-Math.abs(this.target.quaternion.dot(new T.Quaternion().fromArray(quat).normalize()))<1e-9;
 }
 private ensureMarker(){
  if(this.markerInitialized)return;
  const useReal=this.mode!=='sim'&&this.real?.visible,arm=useReal?this.real:this.ghost;if(!arm)return;
  this.targetQ=(useReal?this.realQ:this.q).slice();this.targetGrip=useReal?this.realGrip:this.grip;
  this.target.position.copy(arm.links[this.profile.flange_link].localToWorld(new T.Vector3(...this.tcp as [number,number,number])));
  arm.links[this.profile.flange_link].getWorldQuaternion(this.target.quaternion).multiply(this.tcpRotation);this.markerInitialized=true;this.target.visible=true;this.updateArmVisibility(true);
 }
 anchorGoalHandle(q:number[]){
  this.localTargetDirty=false;
  this.localJointQ=null;
  this.setMarkerFromQ(q);
  if(this.ghost&&this.cartesianGoal&&q.some((v,i)=>Math.abs(v-this.q[i])>1e-7))this.apply(this.ghost,this.q,this.grip);
  this.transform.update();
 }
 private setMarkerFromQ(q:number[]){
  if(!this.ghost)return;this.apply(this.ghost,q,this.targetGrip);
  this.target.position.copy(this.ghost.links[this.profile.flange_link].localToWorld(new T.Vector3(...this.tcp as [number,number,number])));
  this.ghost.links[this.profile.flange_link].getWorldQuaternion(this.target.quaternion).multiply(this.tcpRotation);this.markerInitialized=true;this.target.visible=true;
 }
 private updateArmVisibility(force=false){
  const showVisionFeedback=this.visionActive&&this.mode==='sim'&&!this.poseReference;
  const changed=!!this.reference?.visible!==showVisionFeedback;
  if(this.reference)this.reference.visible=showVisionFeedback;
  if(this.ghost)this.ghost.visible=(this.mode==='sim'&&(!showVisionFeedback||!this.nativeDisplay&&this.teachingActive&&!this.running))||!!this.poseReference;
  if(force||changed)this.styleArms();
 }
 setModeColour(mode:string){const colour=mode=='real'?0xf07a1a:mode=='observe'?0x12a37f:0x2f6bff;if(colour==this.modeColour&&this.ghost?.userData.styled)return;this.modeColour=colour;this.styleArms();(this.target.material as T.MeshBasicMaterial).color.setHex(this.modeColour);if(this.trail)(this.trail.material as T.LineBasicMaterial).color.setHex(colour);}
 /** While editing, the target arm keeps its original visual material. Current
  * references use a light unlit wash + outline and never write depth over it.
  * Execution reverses that emphasis to the moving actual feedback/current arm.
  */
 styleArms(){
  const editing=!!this.poseReference||this.teachingActive&&(!this.running||this.gripperMoving);
  const hardwareView=!!this.real?.visible&&this.mode!=='sim'&&!this.poseReference;
  const localVisionDrag=!this.nativeDisplay&&this.visionActive&&!!this.positionDrag;
  const paint=(arm:URDFRobot|undefined,primary:boolean)=>{if(!arm)return;const casts=primary&&!(editing&&this.dragging);arm.userData.castsShadow=casts;arm.userData.visualRole=primary?'primary':'reference';
   arm.traverse(o=>{if(!(o instanceof T.Mesh))return;const materials=this.armMaterials.get(o);if(!materials)return;
    const goalOverlay=hardwareView&&arm===this.ghost;
    const visionOverlay=this.visionActive&&(arm===this.ghost||arm===this.reference);
    // 仿真模式下真机反馈臂用蓝色半透明显示，和实心仿真姿态区分。
    const realOverlay=this.mode==='sim'&&arm===this.real;
    materials.reference.color.setHex(realOverlay?0x2f6bff:goalOverlay?0x397bff:0x8b99ac);
    materials.reference.opacity=realOverlay?.55:visionOverlay?.24:goalOverlay?(this.mismatch?.30:.10):.045;
    o.material=primary?materials.solid:materials.reference;let owner:T.Object3D|null=o;while(owner&&!['base_link','arm_base','gripper_base',...this.profile.link_names].includes(owner.name))owner=owner.parent;
    o.visible=owner?.name!=='base_link'||primary;
    o.castShadow=casts;o.receiveShadow=primary;
    for(const child of o.children)if(child instanceof T.LineSegments){child.visible=!primary;const material=child.material as T.LineBasicMaterial;material.color.setHex(this.dark?0x8797ad:0x697d99);material.opacity=.18;material.depthWrite=false;material.depthTest=true;}
   });
  };
  paint(this.ghost,!hardwareView&&(!this.visionActive||localVisionDrag||!!this.poseReference)&&(editing||(!this.teachingActive&&this.mode==='sim')));
  paint(this.reference,!localVisionDrag&&(this.visionActive||(!editing&&this.teachingActive&&this.teaching?.source==='sim')));
  paint(this.real,hardwareView);
  if(this.ghost)this.ghost.userData.styled=true;this.renderer.shadowMap.needsUpdate=true;
 }
 setTheme(dark:boolean){this.dark=dark;this.renderer.setClearColor(dark?0x0f1012:0xf3f4f6);this.scene.remove(this.grid);this.grid.dispose();this.grid=new T.GridHelper(2,20,dark?0x3a3e45:0xc9ccd1,dark?0x24272c:0xe3e5e8);this.grid.rotation.x=Math.PI/2;this.grid.position.z=-.003;this.scene.add(this.grid);this.styleArms();}
 setWorkspace(lo:number[],hi:number[],tableZ=lo[2]){if(this.workspaceBox){this.scene.remove(this.workspaceBox);this.workspaceBox.geometry.dispose();}const box=new T.Box3(new T.Vector3(...lo.map(v=>v/1000) as [number,number,number]),new T.Vector3(...hi.map(v=>v/1000) as [number,number,number]));this.positionWorkspace=box.clone();this.positionWorkspace.min.z=Math.max(this.positionWorkspace.min.z,tableZ/1000);this.workspaceBox=new T.Box3Helper(box,0x96a8c5);this.workspaceBox.visible=false;this.scene.add(this.workspaceBox);}
 showGizmo(mode:GizmoMode='combined'){if(!this.allowInteraction)return;this.ensureMarker();this.gizmoMode=mode;this.transform.setMode(mode);this.transform.setSpace(this.gizmoSpace);this.target.visible=true;this.transform.attach(this.target);this.onGizmoMode(mode);}
 hideGizmo(){this.transform.detach();this.target.visible=this.teachingActive||!!this.failure;this.onGizmoMode('');}
 emitIK(force=false){const now=performance.now();if(!force&&now-this.lastIK<18)return;this.lastIK=now;if(this.allowInteraction)this.onIK(this.target.position.toArray().map(x=>x*1000),this.target.quaternion.clone().normalize().toArray());}
 snapTargetToFlange(){
  const arm=this.real?.visible?this.real:this.ghost;if(!arm)return;
  const link=arm.links[this.profile.flange_link];if(!link)return;
  this.target.position.copy(link.localToWorld(new T.Vector3(...this.tcp as [number,number,number])));
  link.getWorldQuaternion(this.target.quaternion).multiply(this.tcpRotation);
  this.markerInitialized=true;this.target.visible=true;this.localTargetDirty=false;
  this.transform.update();this.emitIK(true);
 }
 ikResult(ok:boolean){(this.target.material as T.MeshBasicMaterial).color.set(ok?this.modeColour:0xe5484d);}
 showFailure(start:number[],end:number[]){if(this.teachingActive)return;this.clearFailure();const a=new T.Vector3(...start.map(v=>v/1000) as [number,number,number]),b=new T.Vector3(...end.map(v=>v/1000) as [number,number,number]);this.failure=new T.Line(new T.BufferGeometry().setFromPoints([a,b]),new T.LineBasicMaterial({color:0xe5484d,depthTest:false}));this.failure.renderOrder=10;this.scene.add(this.failure);this.target.visible=true;this.target.position.copy(b);this.ikResult(false);}
 clearFailure(){if(this.failure){this.scene.remove(this.failure);this.failure.geometry.dispose();(this.failure.material as T.Material).dispose();this.failure=undefined;}}
 view(name:string){
  if(this.dragging)this.transform.cancel();
  const facing=this.profile.id==='nero'?-1:1;
  const offsets:Record<string,[number,number,number]>={
   front:[facing,0,.35],side:[0,-facing,.35],top:[0,0,1.4],
   iso:facing<0?[.27,1.405,.33]:[.95,-1.05,.8]
  };
  this.camera.position.copy(this.controls.target).add(new T.Vector3(...offsets[name]));
  this.controls.update();
 }
 pick(e:MouseEvent,focus:boolean){if(this.dragging||performance.now()-this.lastDragEnd<300)return;const rect=this.renderer.domElement.getBoundingClientRect();this.pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);this.ray.setFromCamera(this.pointer,this.camera);const arm=this.jointArm();const hits=arm?this.ray.intersectObjects(this.robotMeshes(arm),false):[];if(!hits.length)return;let o:T.Object3D|null=hits[0].object;
  while(o){if(this.profile.link_names.includes(o.name)){this.selectJoint(this.profile.link_names.indexOf(o.name)+1);break;}o=o.parent;}
  if(focus){this.controls.target.copy(hits[0].point);this.camera.position.sub(hits[0].point).normalize().multiplyScalar(.5).add(hits[0].point);}
 }
 selectJoint(joint:number){
  if(!Number.isInteger(joint)||joint<1||joint>this.profile.dof)return;
  if(this.selectedJoint!==joint)this.transform.cancel();
  this.selectedJoint=joint;this.jointSelected=true;this.updateJointHandle();this.onJointSelected(joint);
 }
 private jointArm(){return !this.teachingActive&&this.mode!=='sim'&&this.real?.visible?this.real:this.ghost;}
 private robotMeshes(arm:URDFRobot){
  let meshes=this.robotMeshCache.get(arm);if(!meshes){meshes=[];arm.traverse(o=>{if(o instanceof T.Mesh)meshes!.push(o);});this.robotMeshCache.set(arm,meshes);}
  // Raycaster also visits invisible LineSegments when recursing. Use only
  // the actual mesh surfaces, so decorative outlines cannot dominate picking.
  return meshes.filter(mesh=>mesh.visible);
 }
 private updateJointHandle(){
  const arm=this.jointArm(),joint=arm?.joints[this.profile.joint_names[this.selectedJoint-1]];
  if(!this.jointSelected||!this.allowInteraction||!joint){this.transform.setJoint(null);return;}
  const quaternion=joint.getWorldQuaternion(new T.Quaternion());
  const angle=T.MathUtils.radToDeg(joint.jointValue[0]);
  this.transform.setJoint({position:joint.getWorldPosition(new T.Vector3()),axis:joint.axis.clone().applyQuaternion(quaternion),angle,
   lower:T.MathUtils.radToDeg(joint.limit.lower),upper:T.MathUtils.radToDeg(joint.limit.upper)});
 }
 private updateElbowHandle(){
  const elbow=this.teaching?.elbow;
  if(!this.showElbow||!this.profile.elbow_link||!elbow||!this.allowInteraction||this.poseReference||this.running){this.transform.setElbow(null);return;}
  this.transform.setElbow({position:new T.Vector3().fromArray(elbow.center).multiplyScalar(.001),axis:new T.Vector3().fromArray(elbow.axis),u:new T.Vector3().fromArray(elbow.u),radius:elbow.radius*.001,angle:elbow.angle,lower:-Infinity,upper:Infinity});
 }
 /** Page CSS pixels for real pointer QA; no state mutation or synthetic motion. */
 getHandleScreenPositions():Record<string,HandleScreenPoint>{
  this.updateJointHandle();const result=this.transform.getHandleScreenPositions(),arm=this.jointArm();if(!arm)return result;
  const rect=this.renderer.domElement.getBoundingClientRect(),ray=new T.Raycaster();arm.updateMatrixWorld(true);
  const meshes=this.robotMeshes(arm);let previous=this.qaJointPoints.get(arm);if(!previous){previous=new Map();this.qaJointPoints.set(arm,previous);}
  const owner=(object:T.Object3D)=>{let o:T.Object3D|null=object;while(o){if(this.profile.link_names.includes(o.name))return o.name;o=o.parent;}return '';};
  for(let i=1;i<=this.profile.dof;i++){
   const tryPoint=(mesh:T.Mesh,point:T.Vector3)=>{const projected=point.clone().applyMatrix4(mesh.matrixWorld).project(this.camera);if(projected.z>1||projected.z<-1)return false;
    ray.setFromCamera(new T.Vector2(projected.x,projected.y),this.camera);const hit=ray.intersectObjects(meshes,false)[0];
    if(!hit||owner(hit.object)!==this.profile.link_names[i-1])return false;
    const x=rect.left+(projected.x+1)*rect.width/2,y=rect.top+(1-projected.y)*rect.height/2;
    if(x>rect.left+5&&x<rect.right-5&&y>rect.top+5&&y<rect.bottom-5){result['joint'+i]={x,y};previous!.set(i,{mesh,point});return true;}return false;
   };
   const cached=previous.get(i);if(cached&&tryPoint(cached.mesh,cached.point))continue;
   for(const mesh of meshes.filter(mesh=>owner(mesh)===this.profile.link_names[i-1])){
    let samples=this.sampleCache.get(mesh.geometry);
    if(!samples){const positions=mesh.geometry.attributes.position,step=Math.max(3,Math.floor(positions.count/216)*3);samples=[];
     for(let n=0;n+2<positions.count;n+=step)samples.push(new T.Vector3().fromBufferAttribute(positions,n).add(new T.Vector3().fromBufferAttribute(positions,n+1)).add(new T.Vector3().fromBufferAttribute(positions,n+2)).multiplyScalar(1/3));
     this.sampleCache.set(mesh.geometry,samples);
    }
    if(samples.some(point=>tryPoint(mesh,point)))break;
   }
  }
  // Fixed body/finger probes remain in the report even when blocked. The
  // convenience alias is only a real mesh point accepted by pointerDown's
  // complete arbitration, never a centre-handle substitute.
  for(const part of this.profile.id==='piper'?['gripper_base','link7','link8']:['gripper_base','gripper_link1','gripper_link2',this.profile.flange_link]){
   const mesh=meshes.find(mesh=>{let node:T.Object3D|null=mesh;while(node){if(node.name===part)return true;node=node.parent;}return false;});if(!mesh)continue;
   mesh.geometry.computeBoundingBox();const box=mesh.geometry.boundingBox!,center=box.getCenter(new T.Vector3());
   const fixed:[string,T.Vector3][]=[['center',center],['x_min',center.clone().setX(box.min.x)],['x_max',center.clone().setX(box.max.x)],['y_min',center.clone().setY(box.min.y)],['y_max',center.clone().setY(box.max.y)],['z_min',center.clone().setZ(box.min.z)],['z_max',center.clone().setZ(box.max.z)]];
   const positions=mesh.geometry.attributes.position,index=mesh.geometry.index,count=index?.count??positions.count,triangles=Math.floor(count/3);
   for(let k=0;k<6;k++){const triangle=Math.min(triangles-1,Math.floor(k*triangles/6)),point=new T.Vector3();for(let j=0;j<3;j++)point.add(new T.Vector3().fromBufferAttribute(positions,index?index.getX(triangle*3+j):triangle*3+j));fixed.push(['surface_'+k,point.multiplyScalar(1/3)]);}
   for(const [name,point] of fixed){
    const projected=point.clone().applyMatrix4(mesh.matrixWorld).project(this.camera),x=rect.left+(projected.x+1)*rect.width/2,y=rect.top+(1-projected.y)*rect.height/2,hit=this.transform.getScreenHit(x,y);
    const probe:HandleScreenPoint={x,y,dragTo:{x:x+18,y:y-12},hit:!!hit?.effector,source:part+'/'+name,...(!hit?.effector?{blockedBy:hit?(hit.kind==='free'?'center':hit.kind+'-'+hit.axis):'occluded-or-empty'}:{})};
    result['effector_'+part+'_'+name]=probe;
    if(!result.effector&&probe.hit&&projected.z>=-1&&projected.z<=1&&x>rect.left+8&&x<rect.right-8&&y>rect.top+8&&y<rect.bottom-8)result.effector={...probe};
   }
  }
  return result;
 }
 poses(_poses:Record<string,Pose>){this.markerGroup.clear();}

 clearTrail(){this.trailPoints=[];this.lastTrailUpdate=0;this.trailBuffer=undefined;if(this.trail){this.trail.geometry.dispose();(this.trail.material as T.Material).dispose();this.scene.remove(this.trail);this.trail=undefined;}}
 private updateTrail(point:T.Vector3,now:number){
  if(!this.trailEnabled||this.poseReference||now-this.lastTrailUpdate<50)return;this.lastTrailUpdate=now;
  let changed=false;
  if(!this.trailPoints.length||this.trailPoints[this.trailPoints.length-1].point.distanceToSquared(point)>1e-6){this.trailPoints.push({point:point.clone(),time:now});changed=true;}
  let expired=Math.max(0,this.trailPoints.length-10000);
  if(!this.wholeTrail)while(expired<this.trailPoints.length&&now-this.trailPoints[expired].time>5000)expired++;
  if(expired){this.trailPoints.splice(0,expired);changed=true;}
  if(!changed)return;
  if(!this.trail){
   this.trailBuffer=new T.BufferAttribute(new Float32Array(10000*3),3).setUsage(T.DynamicDrawUsage);
   const geometry=new T.BufferGeometry().setAttribute('position',this.trailBuffer);geometry.setDrawRange(0,0);
   this.trail=new T.Line(geometry,new T.LineBasicMaterial({color:this.modeColour,transparent:true,opacity:.55}));this.trail.frustumCulled=false;this.scene.add(this.trail);
  }
  const buffer=this.trailBuffer!;for(let i=0;i<this.trailPoints.length;i++){const p=this.trailPoints[i].point;buffer.setXYZ(i,p.x,p.y,p.z);}
  buffer.clearUpdateRanges();buffer.addUpdateRange(0,this.trailPoints.length*3);buffer.needsUpdate=true;this.trail.geometry.setDrawRange(0,this.trailPoints.length);
 }
 private readRenderedRobot(arm:URDFRobot|undefined):RenderedRobot|null{
  if(!arm)return null;
  const matrix=arm.links[this.profile.flange_link].matrixWorld.elements,revision=this.poseRevisions.get(arm)||0,mesh=this.robotMeshes(arm)[0],material=mesh?.material as T.Material|undefined;
  const alpha=material?.opacity??0,depthWrite=material?.depthWrite??false,role=String(arm.userData.visualRole||'unknown'),cached=this.renderedRobotCache.get(arm);
  if(cached&&cached.revision===revision&&cached.value.visible===arm.visible&&cached.value.alpha===alpha&&cached.value.depthWrite===depthWrite&&cached.value.role===role&&this.tcp.every((v,i)=>v===cached.tcp[i])&&matrix.every((v,i)=>v===cached.matrix[i]))return cached.value;
  const [x,y,z]=this.tcp;
  const value:RenderedRobot={q:this.profile.joint_names.map(name=>T.MathUtils.radToDeg(arm.joints[name].jointValue[0])),
   xyz:[(matrix[0]*x+matrix[4]*y+matrix[8]*z+matrix[12])*1000,(matrix[1]*x+matrix[5]*y+matrix[9]*z+matrix[13])*1000,(matrix[2]*x+matrix[6]*y+matrix[10]*z+matrix[14])*1000],
   quat:new T.Quaternion().setFromRotationMatrix(arm.links[this.profile.flange_link].matrixWorld).multiply(this.tcpRotation).normalize().toArray(),gripper:this.profile.gripper_joints.length?(arm.joints[this.profile.gripper_joints[0].name]?.jointValue[0]||0)/this.profile.gripper_joints[0].multiplier:this.appliedPose.get(arm)?.gripper??0,
   visible:arm.visible,alpha,depthWrite,role};
  this.renderedRobotCache.set(arm,{revision,matrix:matrix.slice(),tcp:this.tcp.slice(),value});return value;
 }
 private afterRender(){
  if(!this.renderedState)this.renderedState={frame:0,rendered_at:0,dragging:false,input_kind:null,input_serial:0,input_seq:0,input_at:0,solution_seq:-1,solution_received_at:0,target_id:null,target_seq:-1,status:null,
   marker:{xyz:[0,0,0],quat:[0,0,0,1]},tcpAxes:{xyz:[0,0,0],quat:[0,0,0,1]},predicted:false,ghost:null,reference:null,real:null,referencePreview:null,camera:{position:[0,0,0],quaternion:[0,0,0,1],target:[0,0,0]},references_independent:false,render_pixel_ratio:this.basePixelRatio,pointer_moves_seen:0};
  const snapshot=this.renderedState;
  snapshot.frame=++this.renderFrame;snapshot.rendered_at=performance.now();snapshot.dragging=this.dragging;snapshot.input_kind=this.inputKind;snapshot.input_serial=this.inputSerial;snapshot.input_seq=this.inputSeq;snapshot.input_at=this.inputAt;
  snapshot.solution_seq=this.lastSolutionSeq;snapshot.solution_received_at=this.solutionReceivedAt;snapshot.target_id=this.teaching?.id??null;snapshot.target_seq=this.teaching?.seq??-1;snapshot.status=this.teaching?.status??null;
  this.target.position.toArray(snapshot.marker.xyz);for(let i=0;i<3;i++)snapshot.marker.xyz[i]*=1000;this.target.quaternion.toArray(snapshot.marker.quat);
  this.tcpAxes.position.toArray(snapshot.tcpAxes.xyz);for(let i=0;i<3;i++)snapshot.tcpAxes.xyz[i]*=1000;
  this.tcpAxes.quaternion.toArray(snapshot.tcpAxes.quat);snapshot.predicted=this.predictedPose;
  snapshot.ghost=this.readRenderedRobot(this.ghost);snapshot.reference=this.readRenderedRobot(this.reference);snapshot.real=this.readRenderedRobot(this.real);snapshot.referencePreview=this.poseReference?snapshot.ghost:null;
  this.camera.position.toArray(snapshot.camera.position);this.camera.quaternion.toArray(snapshot.camera.quaternion);this.controls.target.toArray(snapshot.camera.target);
  snapshot.references_independent=!!this.ghost&&!!this.reference&&!!this.real&&this.ghost.joints.joint1!==this.reference.joints.joint1&&this.ghost.joints.joint1!==this.real.joints.joint1&&this.ghost.links[this.profile.flange_link]!==this.reference.links[this.profile.flange_link];
  snapshot.render_pixel_ratio=this.renderer.getPixelRatio();snapshot.pointer_moves_seen=this.transform.pointerMovesSeen;
  if(this.captureActive){
   // Robot snapshots are immutable and reused only while their actual matrices
   // are unchanged. Allocate frame history only when QA explicitly captures it.
   const captured:RenderedState={...snapshot,marker:{xyz:snapshot.marker.xyz.slice(),quat:snapshot.marker.quat.slice()},tcpAxes:{xyz:snapshot.tcpAxes.xyz.slice(),quat:snapshot.tcpAxes.quat.slice()},camera:{position:snapshot.camera.position.slice(),quaternion:snapshot.camera.quaternion.slice(),target:snapshot.camera.target.slice()}};
   if(this.captureFrames.length<this.captureLimit)this.captureFrames.push(captured);else{this.captureFrames[this.captureIndex]=captured;this.captureIndex=(this.captureIndex+1)%this.captureLimit;}
  }
 }
 /** Lightweight read-only UI view of the last actual draw, not backend intent. */
 getRenderedGoal(){return this.renderedState?.ghost||null;}
 /** Last completed draw, read from actual URDF transforms, never backend q. */
 getRenderedState(){return this.renderedState?structuredClone(this.renderedState):null;}
 startRenderCapture(maxFrames=1800){
  if(new URL(location.href).searchParams.get('qa')!=='1')return false;
  this.captureLimit=Math.max(1,Math.min(3600,Number.isFinite(maxFrames)?Math.floor(maxFrames):1800));this.captureFrames=[];this.captureIndex=0;this.captureActive=true;return true;
 }
 stopRenderCapture(){
  this.captureActive=false;const frames=this.captureFrames.length===this.captureLimit?[...this.captureFrames.slice(this.captureIndex),...this.captureFrames.slice(0,this.captureIndex)]:this.captureFrames.slice();
  this.captureFrames=[];this.captureIndex=0;return structuredClone(frames);
 }
 copyTeachingArm(){
  if(!this.ghost||!this.loaded)throw new Error('机械臂模型仍在加载。');
  const robot=this.ghost.clone() as URDFRobot;robot.visible=true;
  robot.traverse(o=>{if(o instanceof T.Mesh){o.visible=true;o.material=this.solidForMaterial.get(o.material as T.Material)||o.material;}else if(o instanceof T.LineSegments)o.visible=false;});
  return {robot,setPose:(q:number[],width:number)=>this.apply(robot,q,width)};
 }
 renderPoseThumbnail(pose:Pose):Promise<string>{
  const copy={q:pose.q.slice(),gripper:pose.gripper};
  const job=this.thumbnailQueue.then(async()=>{
   while(this.dragging)await new Promise(resolve=>window.setTimeout(resolve,50));
   await new Promise<void>(resolve=>{if(window.requestIdleCallback)window.requestIdleCallback(()=>resolve(),{timeout:500});else window.setTimeout(resolve,0);});
   if(!this.ghost)throw new Error('模型尚未加载，无法生成姿态缩略图。');
   const robot=this.ghost.clone() as URDFRobot;
   // MuJoCo feedback can hide the source robot in the main scene.
   robot.visible=true;
   robot.traverse(o=>{
    if(o instanceof T.Mesh){
     o.visible=true;o.material=this.solidForMaterial.get(o.material as T.Material)||o.material;
     o.castShadow=false;o.receiveShadow=false;
    }else if(o instanceof T.LineSegments)o.visible=false;
   });
   this.apply(robot,copy.q,copy.gripper);
   const scene=new T.Scene();scene.environment=this.scene.environment;scene.environmentIntensity=.4;scene.background=new T.Color(this.dark?0x0f1012:0xf3f4f6);scene.add(robot,new T.HemisphereLight(0xffffff,0xc8ccd2,1.6));
   const key=new T.DirectionalLight(0xffffff,3);key.position.set(1,-1,2);scene.add(key);const fill=new T.DirectionalLight(0xd9e5ff,1.2);fill.position.set(-1,.5,.6);scene.add(fill);
   const width=320,height=200,direction=new T.Vector3(.95,-1.05,.8).normalize(),right=new T.Vector3(0,0,1).cross(direction).normalize(),up=direction.clone().cross(right).normalize();
   const points:number[]=[],point=new T.Vector3();let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity,minZ=Infinity,maxZ=-Infinity;
   // Fit the actual mesh vertices in the unchanged viewing direction, not the
   // much larger circumscribed sphere or empty corners of a world-space box.
   robot.traverse(object=>{if(!(object instanceof T.Mesh)||!object.visible)return;const positions=object.geometry.attributes.position;
    for(let i=0;i<positions.count;i++){point.fromBufferAttribute(positions,i).applyMatrix4(object.matrixWorld);const x=point.dot(right),y=point.dot(up),z=point.dot(direction);points.push(x,y,z);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);}
   });
   const tanV=Math.tan(T.MathUtils.degToRad(17.5)),tanH=tanV*width/height,limitX=tanH*(1-24/width),limitY=tanV*(1-20/height),cz=(minZ+maxZ)/2;
   let cx=(minX+maxX)/2,cy=(minY+maxY)/2,distance=.3;
   const fit=()=>{distance=.05;for(let i=0;i<points.length;i+=3){const x=points[i]-cx,y=points[i+1]-cy,z=points[i+2]-cz;distance=Math.max(distance,z+Math.abs(x)/limitX,z+Math.abs(y)/limitY,z+.02);}};
   for(let iteration=0;iteration<3;iteration++){
    fit();let left=Infinity,other=-Infinity,bottom=Infinity,top=-Infinity;
    for(let i=0;i<points.length;i+=3){const depth=distance-(points[i+2]-cz),x=(points[i]-cx)/(depth*tanH),y=(points[i+1]-cy)/(depth*tanV);left=Math.min(left,x);other=Math.max(other,x);bottom=Math.min(bottom,y);top=Math.max(top,y);}
    cx+=(left+other)/2*distance*tanH;cy+=(bottom+top)/2*distance*tanV;
   }
   fit();const center=right.clone().multiplyScalar(cx).addScaledVector(up,cy).addScaledVector(direction,cz),camera=new T.PerspectiveCamera(35,width/height,.01,20);camera.up.set(0,0,1);camera.position.copy(center).addScaledVector(direction,distance);camera.lookAt(center);
   const renderTarget=new T.WebGLRenderTarget(width,height);renderTarget.texture.colorSpace=T.SRGBColorSpace;
   const oldTarget=this.renderer.getRenderTarget(),viewport=this.renderer.getViewport(new T.Vector4()),scissor=this.renderer.getScissor(new T.Vector4()),scissorTest=this.renderer.getScissorTest(),autoClear=this.renderer.autoClear;
   const colour=this.renderer.getClearColor(new T.Color()),alpha=this.renderer.getClearAlpha(),shadowEnabled=this.renderer.shadowMap.enabled,shadowDirty=this.renderer.shadowMap.needsUpdate;
   try{
    this.renderer.shadowMap.enabled=false;this.renderer.autoClear=true;this.renderer.setRenderTarget(renderTarget);this.renderer.setScissorTest(false);this.renderer.render(scene,camera);
    const pixels=new Uint8Array(width*height*4);this.renderer.readRenderTargetPixels(renderTarget,0,0,width,height,pixels);
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const context=canvas.getContext('2d')!,data=context.createImageData(width,height);
    for(let y=0;y<height;y++)data.data.set(pixels.subarray((height-1-y)*width*4,(height-y)*width*4),y*width*4);
    context.putImageData(data,0,0);return canvas.toDataURL('image/png');
   }finally{
    this.renderer.setRenderTarget(oldTarget);this.renderer.setViewport(viewport);this.renderer.setScissor(scissor);this.renderer.setScissorTest(scissorTest);this.renderer.setClearColor(colour,alpha);this.renderer.autoClear=autoClear;this.renderer.shadowMap.enabled=shadowEnabled;this.renderer.shadowMap.needsUpdate=shadowDirty;
    renderTarget.dispose();
   }
  });this.thumbnailQueue=job.catch(()=>{});return job;
 }
 screenshot(){this.renderer.render(this.scene,this.camera);this.afterRender();const c=document.createElement('canvas');c.width=240;c.height=160;const ctx=c.getContext('2d')!;ctx.fillStyle=this.dark?'#0f1012':'#f3f4f6';ctx.fillRect(0,0,240,160);const source=this.renderer.domElement,scale=Math.min(240/source.width,160/source.height);ctx.drawImage(source,(240-source.width*scale)/2,(160-source.height*scale)/2,source.width*scale,source.height*scale);return c.toDataURL('image/png');}
 resize(){
  const w=this.stage.clientWidth,h=this.stage.clientHeight;
  if(!w||!h||this.viewSize.x===w&&this.viewSize.y===h){this.resizePending=false;return;}
  if(this.dragging){
   // The pointer gesture uses the original canvas projection until release.
   this.resizePending=true;
   return;
  }
  this.resizePending=false;
  this.viewSize.set(w,h);
  this.renderer.setSize(w,h);
  this.camera.aspect=w/h;
  this.camera.updateProjectionMatrix();
 }
 animate=()=>{this.frameHandle=requestAnimationFrame(this.animate);const now=performance.now(),elapsed=now-this.lastFrame,dt=Math.min(.1,Math.max(.001,elapsed/1000));this.lastFrame=now;this.transform.flushInput();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(this.positionDrag)this.advancePositionDrag(now,dt);
  if(this.realDrag)this.advanceRealDrag(now);
  if(this.resizePending&&!this.dragging)this.resize();
  const armExecuting=this.running&&!this.gripperMoving;
  let alpha=this.playbackQ!==null||this.teachingActive&&!armExecuting?1:reduce?1:1-Math.exp(-dt/.065);
  const predicted=this.pointerPreview(now);
  this.predictedPose=!!predicted;
  const referenceAlpha=reduce?1:1-Math.exp(-dt/.065),displayQ=this.positionDrag?this.q:(this.previewQ||this.playbackQ||predicted||this.targetQ);
  // Several valid IK updates may coalesce before one rendered frame. Follow
  // only the virtual Cartesian goal at a bounded rate, preserving the joint
  // vector's direction. Driver feedback, replay and joint editing keep their
  // own display semantics.
  if((this.cartesianGoal||predicted)&&!armExecuting&&!this.poseReference&&!this.previewQ&&!this.playbackQ&&!this.localJointQ){
   const span=Math.max(...displayQ.map((v,i)=>Math.abs(v-this.q[i])));
   if(span>0)alpha=Math.min(1,6/span,150*dt/span);
  }
  const displayGrip=this.previewQ?this.previewGrip??this.targetGrip:this.playbackQ?this.playbackGrip??this.targetGrip:this.targetGrip;
  const blend=(from:number,to:number,k:number)=>Math.abs(from-to)<.00001?to:T.MathUtils.lerp(from,to,k);
  // An executing program uses the same simulated feedback as the joint panel.
  const simExecuting=this.mode==='sim'&&armExecuting;
  const simJawMoving=this.mode==='sim'&&this.gripperMoving;
  this.q=simExecuting?this.simQ.slice():this.q.map((q,i)=>blend(q,displayQ[i],alpha));
  this.realQ=this.targetReal.slice();this.grip=simExecuting||simJawMoving?this.simGrip:blend(this.grip,displayGrip,alpha);
  if(!this.nativeDisplay){
   this.referenceQ=this.referenceQ.map((q,i)=>blend(q,this.simQ[i],referenceAlpha));
   this.referenceGrip=blend(this.referenceGrip,this.simGrip,referenceAlpha);
  }
  if(this.ghost){this.apply(this.ghost,this.poseReference?.q||this.q,this.poseReference?.gripper??this.grip);if(this.real?.visible)this.apply(this.real,this.realQ,this.realGrip);if(this.reference?.visible&&!this.nativeDisplay)this.apply(this.reference,this.referenceQ,this.referenceGrip);
   const arm=this.poseReference?this.ghost:this.mode==='real'&&this.real?.visible?this.real:(this.visionActive||this.running)&&this.reference?.visible?this.reference:!this.teachingActive&&this.mode=='observe'&&this.real?.visible?this.real:this.ghost;
   const flange=arm.links[this.profile.flange_link].matrixWorld;
   const p=this.tcpAxes.position.fromArray(this.tcp).applyMatrix4(flange);
   this.tcpAxes.quaternion.setFromRotationMatrix(flange).multiply(this.tcpRotation).normalize();
   if(!this.poseReference&&!this.dragging&&!this.failure&&(!this.teaching||this.mode==='real'&&arm===this.real)){this.target.position.copy(p);this.target.quaternion.copy(this.tcpAxes.quaternion);}
   if(this.jointLabels.visible&&this.frames%4==0)for(const obj of this.jointLabels.children){const label=obj as T.Sprite,i=label.userData.index,canvas=label.userData.canvas as HTMLCanvasElement,ctx=canvas.getContext('2d')!;ctx.clearRect(0,0,192,48);ctx.fillStyle='#fffffff0';ctx.fillRect(0,0,192,48);ctx.fillStyle='#3a3d42';ctx.font='24px sans-serif';const q=T.MathUtils.radToDeg(arm.joints[this.profile.joint_names[i]].jointValue[0]);ctx.fillText(`J${i+1} ${(this.angleUnit=='rad'?q*Math.PI/180:q).toFixed(this.angleUnit=='rad'?3:1)}${this.angleUnit=='rad'?' rad':'°'}`,8,33);(label.material as T.SpriteMaterial).map!.needsUpdate=true;arm.links[this.profile.link_names[i]].getWorldPosition(label.position);label.position.z+=.025;}
   this.updateTrail(p,now);
  }
  if(!this.dragging)this.controls.update();this.updateJointHandle();this.updateElbowHandle();this.transform.update();
  const hidden=this.nativeDisplay&&!this.handles;
  const visible=this.target.visible;
  if(hidden)this.target.visible=false;
  this.renderer.render(this.scene,this.camera);this.target.visible=visible;this.afterRender();this.frames++;if(performance.now()-this.lastFPS>=1000){this.fps=Math.round(this.frames*1000/(performance.now()-this.lastFPS));this.frames=0;this.lastFPS=performance.now();}
 };
}
