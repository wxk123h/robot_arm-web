import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import type {Viewer} from './viewer';

export type GraspFrame={t:number;q:number[];width:number;p:number[];r:number[];clearance_mm:number;left_n:number;right_n:number;held:boolean;lifted:boolean;placed:boolean;on_table:boolean};
export type GraspScene={table_z:number;table_center:number[];table_size:number[];goal:number[];goal_half:number};
export type GraspKind='held'|'lifted'|'placed';
export type GraspResult={engine?:string;engine_version?:string;native_steps?:number;solver_hz?:number;frames:GraspFrame[];checks:{t:number;kind:GraspKind;block:string|null;pass:boolean}[];events:{t:number;kind:GraspKind}[];pass:boolean;held:boolean;lifted:boolean;placed:boolean;max_clearance_mm:number};

export class GraspReplay {
 private scene=new T.Scene();
 private camera=new T.PerspectiveCamera(36,1,.01,5);
 private overlay=document.createElement('div');
 private controls:OrbitControls;
 private cube:T.Mesh;
 private arm:ReturnType<Viewer['copyTeachingArm']>;
 private resources:(T.BufferGeometry|T.Material)[]=[];
 private index=-1;
 private started=performance.now();
 time=0;
 playing=true;
 constructor(private viewer:Viewer,private result:GraspResult,settings:GraspScene,engineLabel:string,private record:(f:GraspFrame)=>void){
  this.arm=viewer.copyTeachingArm();
  this.overlay.className='grasp-interactive';
  const badge=document.createElement('span');badge.textContent='桌面接触仿真 · '+engineLabel;this.overlay.append(badge);
  const host=viewer.stage.parentElement!;
  host.classList.add('grasp-replaying');host.closest('.viewer-pane')?.classList.add('has-class-replay');host.append(this.overlay);
  this.controls=new OrbitControls(this.camera,this.overlay);
  this.controls.minDistance=.30;this.controls.maxDistance=2;
  const [x,y]=settings.table_center;
  const center=new T.Vector3(x*.55,y*.55,settings.table_z+.15);
  this.camera.up.set(0,0,1);this.camera.position.copy(center).add(new T.Vector3(x<0?-.75:.66,-.85,.53));
  this.controls.target.copy(center);this.controls.update();
  this.scene.background=new T.Color(0xf3f4f6);
  this.scene.environment=viewer.scene.environment;this.scene.environmentIntensity=.48;
  this.scene.add(this.arm.robot,new T.HemisphereLight(0xffffff,0xc7c7d0,1.5));
  const light=new T.DirectionalLight(0xffffff,3);light.position.set(.8,-1,1.8);this.scene.add(light);
  const box=(width:number,height:number,depth:number,color:number)=>{
   const geometry=new T.BoxGeometry(width,height,depth),material=new T.MeshStandardMaterial({color,roughness:.73});
   this.resources.push(geometry,material);const mesh=new T.Mesh(geometry,material);this.scene.add(mesh);return mesh;
  };
  const table=box(settings.table_size[0],settings.table_size[1],.028,0xc9bca9);table.position.set(x,y,settings.table_z-.014);
  const target=box(settings.goal_half*2,settings.goal_half*2,.0004,0x84bc99);
  target.position.set(settings.goal[0],settings.goal[1],settings.table_z+.0002);
  this.cube=box(.032,.032,.032,0xcb5742);
  viewer.classroomDraw=()=>this.draw();this.seek(0);
 }
 get duration(){return this.result.frames.at(-1)!.t;}
 seek(time:number){
  this.time=Math.max(0,Math.min(this.duration,time));
  this.started=performance.now()-this.time*1000;
  this.draw();
 }
 toggle(){
  if(this.time>=this.duration-.001){this.time=0;this.playing=true;}
  else this.playing=!this.playing;
  this.started=performance.now()-this.time*1000;this.draw();
 }
 private draw(){
  if(this.playing){
   this.time=Math.min(this.duration,(performance.now()-this.started)/1000);
   if(this.time>=this.duration)this.playing=false;
  }
  // Output samples normally span eight 240 Hz solver steps; the last can be shorter.
  const i=this.time>=this.duration?this.result.frames.length-1:Math.min(this.result.frames.length-1,Math.floor(this.time*30+.00001));
  const f=this.result.frames[i];
  if(i!==this.index){this.index=i;this.arm.setPose(f.q,f.width);this.cube.position.fromArray(f.p);this.cube.quaternion.fromArray(f.r);this.record(f);}
  const width=this.viewer.stage.clientWidth,height=this.viewer.stage.clientHeight;
  if(height>0&&this.camera.aspect!==width/height){this.camera.aspect=width/height;this.camera.updateProjectionMatrix();}
  this.viewer.renderer.render(this.scene,this.camera);
 }
 dispose(){
  this.viewer.classroomDraw=undefined;this.controls.dispose();this.overlay.closest('.viewer-pane')?.classList.remove('has-class-replay');this.overlay.parentElement?.classList.remove('grasp-replaying');this.overlay.remove();
  this.scene.clear();for(const r of this.resources)r.dispose();
 }
}
