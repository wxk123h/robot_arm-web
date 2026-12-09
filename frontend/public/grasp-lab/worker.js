'use strict';
importScripts('./ammo.wasm.js','./physics.js');
self.onmessage=async function(event){
  try{
    const native=await Ammo({locateFile:()=>new URL('./ammo.wasm.wasm',self.location.href).href});
    self.postMessage({ok:true,result:PiperGraspPhysics.simulate(native,event.data)});
  }catch(error){self.postMessage({ok:false,error:error instanceof Error?error.message:String(error)});}
};
