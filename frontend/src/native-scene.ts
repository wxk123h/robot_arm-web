import * as T from 'three';

function pose(m:T.Matrix4,[x,y,z,a,b,c,d,e,f,g,h,i]:number[]){
 return m.set(a,b,c,x,d,e,f,y,g,h,i,z,0,0,0,1);
}

export async function nativeScene(base:string,visuals:any){
 const response=await fetch(base+visuals.file);
 if(!response.ok)throw Error('场景网格加载失败');
 const binary=await response.arrayBuffer();
 const group=new T.Group(),moving:T.Mesh[]=[],geometries=new Map<string,T.BufferGeometry>();
 const materials=new Map<string,T.MeshStandardMaterial>(),textures=new Map<string,T.Texture>();
 const loader=new T.TextureLoader();
 const batches=new Map<string,any[]>();
 const themed=new Map<T.Object3D,number>();
 function dispose(){
  group.removeFromParent();
  for(const m of group.children)if(m instanceof T.InstancedMesh)m.dispose();
  for(const resource of [...materials.values(),...textures.values(),...geometries.values()])resource.dispose();
 }
 try{
  for(const node of visuals.nodes){
   const {kind,mesh,size,texture,group:id}=node;
   if(texture&&!textures.has(texture)){
    const map=await loader.loadAsync(base+texture);
    map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.anisotropy=4;textures.set(texture,map);
   }
   const key=mesh??kind+size;
   if(!geometries.has(key)){
    const [x,y,z]=size;
    let geometry:T.BufferGeometry;
    switch(kind){
     case 'plane':geometry=new T.PlaneGeometry(2*(x||6),2*(y||6));break;
     case 'box':geometry=new T.BoxGeometry(2*x,2*y,2*z);break;
     case 'cylinder':geometry=new T.CylinderGeometry(x,x,2*y,40).rotateX(Math.PI/2);break;
     case 'capsule':geometry=new T.CapsuleGeometry(x,2*y,8,24).rotateX(Math.PI/2);break;
     case 'sphere':geometry=new T.SphereGeometry(x);break;
     case 'ellipsoid':geometry=new T.SphereGeometry(1).scale(x,y,z);break;
     case 'mesh':{
      const {offset,count,stride}=visuals.shapes[mesh];
      const buffer=new T.InterleavedBuffer(new Float32Array(binary,offset,count),stride);
      geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0));
      geometry.setAttribute('normal',new T.InterleavedBufferAttribute(buffer,3,3));
      if(stride===8)geometry.setAttribute('uv',new T.InterleavedBufferAttribute(buffer,2,6));
      break;
     }
     default:throw Error('未知形状 '+kind);
    }
    geometries.set(key,geometry);
   }
   const materialKey=node.mat+node.color;
   if(!materials.has(materialKey)){
    const metal=/aluminium|metal/.test(node.mat);
    materials.set(materialKey,new T.MeshStandardMaterial({
     color:new T.Color().fromArray(node.color).convertSRGBToLinear(),
     metalness:metal?.48:.06,roughness:metal?.38:.72,map:textures.get(texture)??null,
     side:texture&&!node.name.endsWith('_walls')?T.DoubleSide:T.FrontSide
    }));
   }
   const batch=[key,materialKey,id,node.frame<0?'static':node.frame].join(':');
   if(!batches.has(batch))batches.set(batch,[]);
   batches.get(batch)!.push({node,geometry:geometries.get(key)!,material:materials.get(materialKey)!});
  }
  for(const batch of batches.values()){
   const {node,geometry,material}=batch[0];
   const obj=batch.length===1?new T.Mesh(geometry,material):new T.InstancedMesh(geometry,material,batch.length);
   if(obj instanceof T.InstancedMesh)batch.forEach(({node},i)=>obj.setMatrixAt(i,pose(new T.Matrix4(),node.pose)));
   else pose(obj.matrix,node.pose);
   obj.matrixAutoUpdate=false;obj.name=node.name||node.parent;
   obj.castShadow=node.kind!=='plane'&&!node.name.endsWith('_walls');
   obj.receiveShadow=true;
   if(node.frame>=0)moving[node.frame]=obj;
   if([2,4,5].includes(node.group))themed.set(obj,node.group);
   group.add(obj);
  }
 }catch(e){dispose();throw e;}
 return {group,dispose,
  theme(id:number){for(const [obj,n] of themed)obj.visible=n===id;},
  update(frames:number[][]){
   moving.forEach((obj,i)=>{pose(obj.matrix,frames[i]);obj.matrixWorldNeedsUpdate=true;});
  }
 };
}
