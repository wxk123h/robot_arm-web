import {defineConfig} from 'vite';
export default defineConfig(({mode})=>({
 base:mode==='static'?'./':'/',
 worker:{format:'es'},
 server:{proxy:{'/api':'http://127.0.0.1:8000','/ws':{target:'ws://127.0.0.1:8000',ws:true}}},
 build:{chunkSizeWarningLimit:1400,rollupOptions:{
  input:mode==='static'?['index.html']:['index.html','tcp-drag-test.html'],
  output:{manualChunks:{blockly:['blockly'],three:['three','urdf-loader']}}
 }}
}));
