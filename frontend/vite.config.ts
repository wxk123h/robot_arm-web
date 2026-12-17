import {defineConfig} from 'vite';
export default defineConfig(({mode})=>({
 base:mode==='static'?'./':'/',
 worker:{format:'es',plugins:()=>[{
  name:'mujoco-static-bindings',
  transform(code,id){
   if(!id.endsWith('/@mujoco/mujoco/mujoco.js'))return;
   // Embind 3.10.0 emits JS at runtime. Marshal the same synchronous calls with closures.
   const result=code.replace('new Function(...args, invokerFnBody)(...closureArgs)',`function(...values){
    checkArgCount(values.length,minArgs,expectedArgCount,humanName,throwBindingError);
    const cleanup=[],wire=[cppTargetFunc];
    try{
     for(let i=isClassMethodFunc?1:2;i<argCount;i++){
      const type=argTypes[i],v=type.toWireType(cleanup,i===1?this:values[i-2]);
      wire.push(v);
     }
     const raw=cppInvokerFunc(...wire);
     if(returns)return argTypes[0].fromWireType(raw);
    }finally{runDestructors(cleanup);}
   }`).replace('new Function(...params, functionBody)(...args)',`function(obj,func,destructorsRef,pointer){
    const values=types.map(type=>{
     const value=type.readValueFromPointer(pointer);
     pointer+=type.argPackAdvance;
     return value;
    });
    const result=kind===1?Reflect.construct(func,values):func.apply(obj,values);
    if(!retType.isVoid)return emval_returnValue(retType,destructorsRef,result);
   }`);
   if(result===code||result.includes('new Function('))throw Error('请核对 MuJoCo Embind 版本');
   return result;
  }
 }]},
 server:{proxy:{'/api':'http://127.0.0.1:8000','/ws':{target:'ws://127.0.0.1:8000',ws:true}}},
 build:{chunkSizeWarningLimit:1400,rollupOptions:{
  input:mode==='static'?['index.html']:['index.html','tcp-drag-test.html'],
  output:{manualChunks:{blockly:['blockly'],three:['three','urdf-loader']}}
 }}
}));
