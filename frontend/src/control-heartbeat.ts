export function confirmControllerContact(socket:WebSocket|null){
  if(!socket||socket.readyState!==WebSocket.OPEN)throw new Error('请在当前桌面控制窗口提交。');
  return new Promise<void>((resolve,reject)=>{
    const sent=performance.now()+.00001;
    const finish=(ok:boolean)=>{
      clearTimeout(timer);socket.removeEventListener('message',receive);socket.removeEventListener('close',closed);
      if(ok)resolve();else reject(new Error('控制窗口心跳未获确认，请核对连接后重新预览。'));
    };
    const receive=(event:MessageEvent)=>{
      const reply=JSON.parse(event.data);
      if(reply.type==='pong'&&reply.sent===sent)finish(true);
    };
    const closed=()=>finish(false);
    const timer=window.setTimeout(closed,1500);
    socket.addEventListener('message',receive);socket.addEventListener('close',closed);
    try{socket.send(JSON.stringify({type:'heartbeat',sent}));}catch{closed();}
  });
}
