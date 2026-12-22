// Optical frame: image right along the belt, image down across the belt.
// Only calibrated RGB and depth pixels enter the detector.
export const width=224,height=56;
export function camera(mj:any,m:any,d:any,id:number,dir=1,benchX=0){
 const n=width*height,f=height/2/Math.tan(m.cam_fovy[id]*Math.PI/360)*4;
 const eye=Array.from<number>(d.cam_xpos.slice(3*id,3*id+3)),R=d.cam_xmat.slice(9*id,9*id+9);
 const rays:number[]=[],scale:number[]=[];
 for(let i=0;i<n;i++){
  const u=(i%width+.5-width/2)/f,v=(height/2-Math.floor(i/width)-.5)/f;
  const s=Math.hypot(u,v,1);scale.push(s);
  for(let j=0;j<9;j+=3)rays.push((R[j]*u+R[j+1]*v-R[j+2])/s);
 }
 const ids=new mj.IntBuffer(n),range=new mj.DoubleBuffer(n),normals=new mj.DoubleBuffer(n*3);
 return ()=>{
  mj.mj_multiRay(m,d,eye,rays,[1,1,1,0,0,0],true,-1,ids,range,normals,n,2);
  const distances=range.GetView(),hits=ids.GetView(),rgba=m.geom_rgba;
  const rgb=new Uint8ClampedArray(n*4),depth=new Float32Array(n);
  // Keep the hit point in world coordinates. The survey camera is translated
  // and can face either belt direction, so pixel offsets alone are not a
  // valid factory X/Y coordinate.
  const points=new Float32Array(n*3);
  for(let i=0;i<n;i++){
   const h=hits[i];
   if(h<0)continue;
   depth[i]=distances[i]/scale[i];
   for(let j=0;j<3;j++)points[3*i+j]=eye[j]+rays[3*i+j]*distances[i];
   for(let k=0;k<4;k++)rgb[i*4+k]=255*rgba[4*h+k];
  }
  return {rgb,items:detect(rgb,depth,points,dir,benchX,f)};
 };
}

function detect(rgb:Uint8ClampedArray,depth:Float32Array,points:Float32Array,dir:number,benchX:number,f:number){
 const mask=depth.map((s,i)=>{
  const z=points[3*i+2];
  if(!rgb[4*i+3]||z<.083||z>.099)return 0;
  const r=rgb[4*i],g=rgb[4*i+1],b=rgb[4*i+2];
  return r>243&&g>243&&b>243?1:Math.max(r,g,b)<30?2:0;
 });
 const items=[];
 for(let i=0;i<mask.length;i++){
  const color=mask[i];if(!color)continue;
  const queue=[i];mask[i]=0;
  let col=0,row=0,zDepth=0,x=0,y=0,xx=0,yy=0,xy=0;
  for(let j=0;j<queue.length;j++){
   const a=queue[j],wx=dir*(points[3*a]-benchX)*1000,wy=dir*points[3*a+1]*1000;
   col+=a%width+.5;row+=Math.floor(a/width)+.5;zDepth+=depth[a];
   x+=wx;y+=wy;xx+=wx*wx;yy+=wy*wy;xy+=wx*wy;
   for(const k of [a-1,a+1,a-width,a+width])if(mask[k]===color&&Math.abs(k%width-a%width)<=1){
    queue.push(k);mask[k]=0;
   }
  }
  const n=queue.length;
  x/=n;y/=n;
  if(n<40||n>600||Math.abs(x-395)>32||Math.abs(y)>264)continue;
  items.push({x,y,col:col/n,row:row/n,scale:f*n/(1000*zDepth),yaw:Math.atan2(2*(xy/n-x*y),xx/n-x*x-yy/n+y*y)/2,white:color===1});
 }
 return items;
}
