import {transform} from 'esbuild';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

const source=await fs.readFile('src/pose-library-preview.ts','utf8');
const {code}=await transform(source,{loader:'ts',format:'esm',target:'es2022'});
const {PoseLibraryPreview,poseThumbnailKey,hasPoseThumbnail,configurePoseLibraryRobot}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a6m8AAAAASUVORK5CYII=';
const pose=(j=0,g=35)=>({q:[j,30,-30,0,0,0],gripper:g});
const checks=[];
const test=async(name,fn)=>{try{await fn();checks.push({name,ok:true});}catch(error){checks.push({name,ok:false,error:String(error)});throw error;}};
function fixture(initial={A:pose()}){
 let library=initial,ready=true;const rendered=[],shown=[],saved=[],errors=[];
 const manager=new PoseLibraryPreview({getPoses:()=>library,ready:()=>ready,show:p=>shown.push(structuredClone(p)),
  render:async p=>{rendered.push(structuredClone(p));return PNG;},saved:(name,p)=>saved.push({name,pose:structuredClone(p)}),error:(name,error)=>errors.push({name,error:String(error)})});
 return {manager,rendered,shown,saved,errors,get library(){return library;},set library(value){library=value;},set ready(value){ready=value;}};
}
await test('reference_a_b_a_is_local_snapshot_only',async()=>{
 const f=fixture({A:pose(),B:pose(30,70)});const before=structuredClone(f.library);
 for(const name of ['A','B','A'])f.manager.show(f.library[name],name,name);
 assert.deepEqual(f.library,before);assert.equal(f.rendered.length,0);assert.deepEqual(f.manager.snapshot().pose,pose());
 const snapshot=f.manager.snapshot();snapshot.pose.q[0]=999;assert.equal(f.manager.snapshot().pose.q[0],0);
 f.manager.exit();assert.equal(f.manager.snapshot(),null);assert.equal(f.shown.at(-1),null);
});
await test('legacy_image_is_regenerated_from_entry_q_and_gripper',async()=>{
 const f=fixture({A:{...pose(12,5),thumbnail:PNG},B:pose(12,70)});await f.manager.ensureAll();
 assert.deepEqual(f.rendered,[pose(12,5),pose(12,70)]);assert.ok(hasPoseThumbnail(f.library.A));assert.ok(hasPoseThumbnail(f.library.B));
 assert.notEqual(f.library.A.thumbnailPoseKey,f.library.B.thumbnailPoseKey);
});
await test('new_piper_visual_refreshes_saved_piper_images_only',async()=>{
 for(const [robot,dof] of [['midi',6],['nero',7],['piper',6]]){
  configurePoseLibraryRobot(robot,dof);
  const entry={q:Array(dof).fill(3),gripper:22,thumbnail:PNG};
  entry.thumbnailPoseKey=JSON.stringify(['robot-pose-png-v4',robot,entry.q,entry.gripper]);
  const f=fixture({A:entry});await f.manager.ensureAll();
  assert.equal(f.rendered.length,robot==='piper'?1:0);assert.ok(hasPoseThumbnail(entry));
  assert.deepEqual(entry.q,Array(dof).fill(3));assert.equal(entry.gripper,22);
 }
});
await test('same_pose_render_is_deduplicated',async()=>{
 const f=fixture({A:pose(),B:pose()});await Promise.all([f.manager.ensure('A'),f.manager.ensure('B')]);
 assert.equal(f.rendered.length,1);assert.ok(hasPoseThumbnail(f.library.A)&&hasPoseThumbnail(f.library.B));
});
await test('queued_old_pose_cannot_overwrite_changed_data',async()=>{
 const f=fixture();const pending=f.manager.ensure('A');f.library.A.q[0]=20;
 assert.equal(await pending,false);assert.equal(f.library.A.thumbnail,undefined);await f.manager.ensure('A');
 assert.deepEqual(f.rendered,[pose(),pose(20)]);assert.equal(f.library.A.thumbnailPoseKey,poseThumbnailKey(pose(20)));
});
await test('deleted_or_renamed_entries_do_not_receive_stale_writes',async()=>{
 const f=fixture();const old=f.library.A,pending=f.manager.ensure('A');delete f.library.A;f.library.Renamed=old;
 assert.equal(await pending,false);await f.manager.ensure('Renamed');assert.equal(f.saved[0].name,'Renamed');assert.equal(f.rendered.length,1);
});
await test('save_snapshot_has_complete_pngs_without_mutating_source',async()=>{
 const f=fixture();const source={schema:1,poses:{A:pose(7,10)},program:[]};const saved=await f.manager.prepareSnapshot(source);
 assert.ok(hasPoseThumbnail(saved.poses.A));assert.equal(source.poses.A.thumbnail,undefined);assert.deepEqual(f.rendered,[pose(7,10)]);
});
await test('ready_is_needed_only_when_images_are_missing',async()=>{
 const f=fixture();f.ready=false;
 assert.deepEqual(await f.manager.prepareSnapshot({poses:{},program:[]}),{poses:{},program:[]});
 const complete=pose();complete.thumbnail=PNG;complete.thumbnailPoseKey=poseThumbnailKey(complete);
 assert.ok(hasPoseThumbnail((await f.manager.prepareSnapshot({poses:{A:complete}})).poses.A));
 await assert.rejects(f.manager.prepareSnapshot({poses:{A:pose()}}),/模型尚未加载/);assert.equal(f.rendered.length,0);
});
await fs.mkdir('../reports/pose-library-ui',{recursive:true});
await fs.writeFile('../reports/pose-library-ui/state-tests.json',JSON.stringify({scope:'state/cache/snapshot logic with fake PNG renderer, not visual acceptance',checks,pass:checks.every(x=>x.ok)},null,2)+'\n');
console.log(`${checks.length}/${checks.length} pose-library state checks passed`);
