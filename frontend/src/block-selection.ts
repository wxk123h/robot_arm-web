import * as B from 'blockly';

type Point = {x:number; y:number};
type Drag = {id:number; start:Point; candidates?:{id:string; bounds:DOMRect}[]};

export class BlockSelection {
 private ids=new Set<string>();
 private drag?:Drag;
 private marquee:HTMLDivElement;
 private toolbar:HTMLDivElement;
 private count:HTMLSpanElement;
 private detachButton:HTMLButtonElement;
 private deleteButton:HTMLButtonElement;

 constructor(private workspace:B.WorkspaceSvg,private container:HTMLElement){
  this.marquee=document.createElement('div');
  this.marquee.className='piper-selection-box';
  this.marquee.hidden=true;
  this.marquee.setAttribute('aria-hidden','true');
  this.toolbar=document.createElement('div');
  this.toolbar.className='piper-selection-toolbar';
  this.toolbar.setAttribute('role','group');
  this.toolbar.setAttribute('aria-label','批量积木操作');
  this.toolbar.hidden=true;
  this.count=document.createElement('span');
  this.count.setAttribute('role','status');
  this.detachButton=this.button('分离',()=>this.detach(),'从原积木链分离所选组');
  this.deleteButton=this.button('删除',()=>this.remove(),'删除所选积木及其中的内容，可撤销');
  this.toolbar.prepend(this.count);
  this.button('取消选择',()=>this.clear());
  container.append(this.marquee,this.toolbar);

  container.addEventListener('pointerdown',event=>this.start(event),true);
  container.addEventListener('pointermove',event=>this.move(event));
  container.addEventListener('pointerup',event=>this.finish(event));
  container.addEventListener('pointercancel',event=>this.finish(event,false));
  container.addEventListener('lostpointercapture',event=>this.finish(event,false));
  document.addEventListener('pointerdown',event=>{
   if(!container.contains(event.target as Node))this.clear();
  },true);
  window.addEventListener('keydown',event=>{
   if(event.key!=='Delete'&&event.key!=='Backspace')return;
   if(!this.ids.size||!this.editable()||document.querySelector('dialog[open]'))return;
   if(event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable]'))return;
   event.preventDefault();
   event.stopImmediatePropagation();
   this.remove();
  },true);
  workspace.addChangeListener(event=>{
   if(event instanceof B.Events.BlockDelete){
    this.select(new Set([...this.ids].filter(id=>workspace.getBlockById(id))));
   }
  });
 }

 private button(label:string,action:()=>void,title=label){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.title=title;
  button.onclick=action;
  this.toolbar.append(button);
  return button;
 }

 private selectable(block:B.BlockSvg){
  return !block.isShadow()&&(block.isDeletable()||block.isMovable())&&block.type!=='p_start';
 }

 private editable(){
  return !this.workspace.options.readOnly&&!this.container.closest('.is-readonly');
 }

 private blocks(){
  return [...this.ids].map(id=>this.workspace.getBlockById(id))
   .filter((block):block is B.BlockSvg=>!!block&&this.selectable(block));
 }

 private select(ids:Set<string>){
  for(const id of this.ids){
   if(!ids.has(id))this.workspace.getBlockById(id)?.getSvgRoot()?.classList.remove('piper-selected-block');
  }
  for(const id of ids){
   if(!this.ids.has(id))this.workspace.getBlockById(id)?.getSvgRoot()?.classList.add('piper-selected-block');
  }
  this.ids=ids;
  const blocks=this.blocks();
  this.toolbar.hidden=blocks.length===0;
  this.count.textContent=`已选 ${blocks.length} 块`;
  this.detachButton.disabled=!blocks.some(block=>block.isMovable()&&
   [block.getParent(),block.getNextBlock()].some(neighbor=>neighbor&&!ids.has(neighbor.id)));
  this.deleteButton.disabled=!blocks.some(block=>block.isDeletable());
 }

 clear(){
  if(this.ids.size)this.select(new Set());
 }

 private start(event:PointerEvent){
  if(event.pointerType!=='mouse'||event.button!==0||!(event.target instanceof Element)||this.drag)return;
  if(!this.editable()){this.clear();return;}
  if((event.ctrlKey||event.metaKey)&&!event.target.closest('.blocklyFlyout,.blocklyEditableText')){
   const blockId=event.target.closest('[data-id]')?.getAttribute('data-id');
   const block=blockId?this.workspace.getBlockById(blockId):null;
   if(block&&this.selectable(block)){
    event.preventDefault();
    event.stopPropagation();
    this.workspace.hideChaff();
    B.getSelected()?.unselect();
    this.workspace.markFocused();
    const updated=new Set(this.ids);
    if(updated.has(block.id))updated.delete(block.id);
    else updated.add(block.id);
    this.select(updated);
    return;
   }
  }
  if(event.target.closest('.piper-selection-toolbar')||event.shiftKey)return;
  this.clear();
  if(!event.target.matches('.blocklyMainBackground')||this.workspace.isDragging())return;
  event.preventDefault();
  event.stopPropagation();
  this.workspace.hideChaff();
  B.getSelected()?.unselect();
  this.workspace.markFocused();
  this.drag={id:event.pointerId,start:{x:event.clientX,y:event.clientY}};
  this.container.setPointerCapture(event.pointerId);
 }

 private move(event:PointerEvent){
  const drag=this.drag;
  if(!drag||event.pointerId!==drag.id)return;
  const {x,y}=drag.start;
  if(!drag.candidates){
   if(Math.hypot(event.clientX-x,event.clientY-y)<4)return;
   drag.candidates=this.workspace.getAllBlocks(false).filter(block=>this.selectable(block))
    .map(block=>({id:block.id,bounds:block.pathObject.svgPath.getBoundingClientRect()}));
  }
  const area=this.container.getBoundingClientRect();
  const currentX=Math.max(area.left,Math.min(area.right,event.clientX));
  const currentY=Math.max(area.top,Math.min(area.bottom,event.clientY));
  const left=Math.min(x,currentX), top=Math.min(y,currentY);
  const right=Math.max(x,currentX), bottom=Math.max(y,currentY);
  Object.assign(this.marquee.style,{left:`${left-area.left}px`,top:`${top-area.top}px`,
   width:`${right-left}px`,height:`${bottom-top}px`});
  this.marquee.hidden=false;
  const inside=drag.candidates.filter(({bounds})=>bounds.width>0&&bounds.height>0&&
   bounds.left>=left-1&&bounds.right<=right+1&&bounds.top>=top-1&&bounds.bottom<=bottom+1);
  this.select(new Set(inside.map(block=>block.id)));
 }

 private finish(event:PointerEvent,keep=true){
  if(this.drag?.id!==event.pointerId)return;
  if(keep)this.move(event);
  this.drag=undefined;
  this.marquee.hidden=true;
  if(!keep)this.clear();
  if(this.container.hasPointerCapture(event.pointerId))this.container.releasePointerCapture(event.pointerId);
 }

 private separateContainers(blocks:B.BlockSvg[]){
  const selected=new Set(blocks);
  return blocks.filter(block=>{
   let child=block;
   for(let parent=child.getParent();parent;parent=child.getParent()){
    if(parent.getNextBlock()!==child&&selected.has(parent))return false;
    child=parent;
   }
   return true;
  });
 }

 private detach(){
  const blocks=this.separateContainers(this.blocks().filter(block=>block.isMovable()));
  const selected=new Set<B.Block>(blocks);
  this.grouped(()=>{
   for(const head of blocks){
    const parent=head.getParent();
    if(parent&&selected.has(parent)&&parent.getNextBlock()===head)continue;
    if(head.outputConnection?.isConnected()){
     head.unplug();
     head.moveBy(36,18);
     continue;
    }
    let tail:B.Block=head;
    let next=tail.getNextBlock();
    while(next&&selected.has(next)){tail=next;next=tail.getNextBlock();}
    const before=head.previousConnection?.targetConnection;
    const after=tail.nextConnection?.targetConnection;
    if(!before&&!after)continue;
    tail.nextConnection?.targetConnection?.disconnect();
    head.previousConnection?.targetConnection?.disconnect();
    if(before&&after&&this.workspace.connectionChecker.canConnect(before,after,false))before.connect(after);
    head.moveBy(36,18);
   }
  });
  this.select(this.ids);
 }

 private remove(){
  const blocks=this.separateContainers(this.blocks().filter(block=>block.isDeletable()));
  this.clear();
  this.grouped(()=>{
   for(const block of blocks)if(!block.isDisposed())block.dispose(true);
  });
 }

 private grouped(action:()=>void){
  if(this.workspace.isDragging()||!this.editable())return;
  const previous=B.Events.getGroup();
  B.Events.setGroup(true);
  try{action();}finally{B.Events.setGroup(previous);}
 }
}
