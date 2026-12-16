import * as B from 'blockly';

function isDefinition(block:B.Block){
 return block.type==='procedures_defnoreturn'||block.type==='procedures_defreturn';
}

// Native collapse keeps the statement and return connections intact, including
// when Blockly serializes the workspace or replays an undo group.
class FunctionFold extends B.icons.Icon {
 static readonly type=new B.icons.IconType<FunctionFold>('piper_function_fold');
 constructor(private readonly definition:B.BlockSvg){super(definition);}
 override getType(){return FunctionFold.type;}
 override getWeight(){return -100;}
 override getSize(){return new B.utils.Size(24,24);}
 override isShownWhenCollapsed(){return true;}
 override initView(listener:(e:PointerEvent)=>void){
  if(this.svgRoot)return;
  super.initView(listener);
  const root=this.svgRoot!;
  root.classList.add('piper-function-fold');
  root.setAttribute('role','button');
  root.style.cursor='pointer';
  B.utils.dom.createSvgElement('rect',{width:24,height:24,rx:6,fill:'#fff','fill-opacity':.22},root);
  B.utils.dom.createSvgElement('path',{fill:'none',stroke:'white','stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round'},root);
  this.updateCollapsed();
 }
 override updateCollapsed(){
  if(!this.svgRoot)return;
  const folded=this.definition.isCollapsed();
  const tip=folded?'展开函数':'折叠函数';
  this.setTooltip(tip);
  this.svgRoot.setAttribute('aria-label',tip);
  this.svgRoot.setAttribute('aria-expanded',String(!folded));
  this.svgRoot.querySelector('path')!.setAttribute('d',folded?'M10 6 L16 12 L10 18':'M6 10 L12 16 L18 10');
 }
 override onClick(){
  const b=this.definition,ws=b.workspace;
  const group=B.Events.getGroup();
  if(!group)B.Events.setGroup(true);
  try{
   const origin=b.getRelativeToSurfaceXY(),height=b.getHeightWidth().height;
   b.setCollapsed(!b.isCollapsed());
   B.renderManagement.triggerQueuedRenders(ws);
   const delta=b.getHeightWidth().height-height;
   // Only shift subsequent definitions in the same column, leaving the
   // main program and manually arranged columns alone.
   for(const other of ws.getTopBlocks(false)){
    const pos=other.getRelativeToSurfaceXY();
    if(isDefinition(other)&&Math.abs(pos.x-origin.x)<2&&pos.y>origin.y&&other.isMovable()){
     other.moveBy(0,delta);
    }
   }
  }finally{B.Events.setGroup(group);}
 }
}

export function attachFunctionFold(block:B.BlockSvg){
 if(isDefinition(block)&&!block.workspace.isFlyout&&!block.isInsertionMarker()&&!block.getIcon(FunctionFold.type)){
  block.addIcon(new FunctionFold(block));
 }
}
