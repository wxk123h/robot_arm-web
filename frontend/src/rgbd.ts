// Pixel centres, camera -Z forward, Y up. Depth is optical-axis distance in metres.
export function capture(mj:any,m:any,d:any,id:number,dir=1,benchX=0){
 const width=320,height=240,count=width*height;
 const f=height/2/Math.tan(m.cam_fovy[id]*Math.PI/360);
 const eye=Array.from<number>(d.cam_xpos.slice(id*3,id*3+3)),R=d.cam_xmat.slice(id*9,id*9+9);
 const rays:number[]=[],lengths:number[]=[];
 for(let i=0;i<count;i++){
  const x=(i%width+.5-width/2)/f,y=(height/2-Math.floor(i/width)-.5)/f;
  const length=Math.hypot(x,y,1);lengths.push(length);
  for(let j=0;j<9;j+=3)rays.push((R[j]*x+R[j+1]*y-R[j+2])/length);
 }
 const ids=new mj.IntBuffer(count),range=new mj.DoubleBuffer(count),normals=new mj.DoubleBuffer(3*count);
 const rgb=new Uint8ClampedArray(count*4),depth=new Float32Array(count);
 const clouds:Record<string,number[][]>={red:[],yellow:[],blue:[]};
 try{
  mj.mj_multiRay(m,d,eye,rays,[1,1,1,0,0,0],true,m.cam_bodyid[id],ids,range,normals,count,2);
  const distances=range.GetView(),hits=ids.GetView(),colors=m.geom_rgba;
  for(let i=0;i<count;i++){
   const h=hits[i],s=distances[i];
   rgb[4*i+3]=255;
   if(h<0||s<=0)continue;
   depth[i]=s/lengths[i];
   const [r,g,b]=colors.subarray(h*4,h*4+3);
   rgb.set([255*r,255*g,255*b],4*i);
   const color=r>.75&&g<.2&&b<.2?'red':b>.78&&r<.15&&g<.3?'blue':r>.78&&g>.6&&b<.16?'yellow':'';
   if(color)clouds[color].push(eye.map((v,j)=>v+rays[i*3+j]*lengths[i]*depth[i]));
  }
 }finally{ids.delete();range.delete();normals.delete();}
 const detections:Record<string,any>={};
 for(const [color,cloud] of Object.entries(clouds)){
  const top=cloud.reduce((h,v)=>Math.max(h,v[2]),-Infinity);
  const points=cloud.filter(v=>top-v[2]<.001);
  if(points.length<12||top<.075||top>.13)continue;
  let area=Infinity;
  for(let k=0;k<90;k++){
   const a=k*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
   const u=points.map(([x,y])=>x*c+y*s),v=points.map(([x,y])=>y*c-x*s);
   const l=Math.min(...u),r=Math.max(...u),b=Math.min(...v),t=Math.max(...v);
   const size=(r-l)*(t-b);
   if(size>=area)continue;
   area=size;
   const x=((l+r)*c-(b+t)*s)/2,y=((l+r)*s+(b+t)*c)/2;
   if(dir*(x-benchX)<.13||dir*(x-benchX)>.53||Math.abs(y)>.19)continue;
   const pixel=(eye[2]-top)/f;
   const support=dir*y>.088?.076:.062;
   detections[color]={top,support,length:Math.max(r-l,t-b)+pixel,breadth:Math.min(r-l,t-b)+pixel,
    heading:a+(r-l<t-b?-Math.PI/2:0),x:x*1000,y:y*1000,z:(top+.062)*500,visible:true,
    yaw:dir<0&&color!=='yellow'?Math.PI+(color==='red'?(a>Math.PI/4?a-Math.PI/2:a):a+(r-l<t-b?-Math.PI/2:0)):color==='yellow'?Math.atan2(y,x):color==='red'&&a>Math.PI/4?a-Math.PI/2:color==='red'?a:a+(r-l<t-b?-Math.PI/2:0),width:Math.min(r-l,t-b)*1000};
  }
 }
 return {width,height,rgb,depth,detections,camera:[...eye,...R],fovy:m.cam_fovy[id]};
}
