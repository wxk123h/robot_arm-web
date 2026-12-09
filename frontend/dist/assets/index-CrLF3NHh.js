var d0=Object.defineProperty;var l0=(d,t,e)=>t in d?d0(d,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):d[t]=e;var m=(d,t,e)=>l0(d,typeof t!="symbol"?t+"":t,e);import{C as p0,V as k,M as Re,T as we,Q as Rt,S as ss,a as ct,R as u0,P as go,b as st,c as Bt,H as da,D as be,d as C1,e as H1,B as Aa,f as Pe,g as tt,h as la,i as is,j as g0,k as xe,G as Ft,l as Je,m as Zt,n as P1,o as e1,p as Qe,q as M0,r as pa,s as Mo,L as v0,t as t1,F as vo,u as Kt,v as ee,w as ge,x as m0,y as mo,I as f0,z as _0,O as fo,A as T0,E as y0,J as E0,K as _o,N as x0,U as L0,W as A0,X as ua,Y as To,Z as ga,_ as S0,$ as w0,a0 as b0,a1 as Y1,a2 as w1,a3 as O0,a4 as R0,a5 as I0,a6 as We,a7 as Ma,a8 as C0,a9 as H0,aa as P0,ab as k0,ac as N0,ad as D0,ae as V0,af as yo,ag as U0,ah as ns,ai as os,aj as rs,ak as hs,al as cs,am as F0,an as B0,ao as va,ap as j0,aq as G0,ar as q0,as as z0,at as X0,au as Z0,av as $0,aw as J1,ax as ds,ay as Ke,az as ls,aA as W0,aB as K0,aC as Y0,aD as J0,aE as Q0,aF as tr,aG as er,aH as ar,aI as ps}from"./three-CUHNvbho.js";import{r as sr,g as Eo,d as N1,B as ne,F as ir,E as xo,W as Lo,a as Xt,s as b1,b as Me,c as nr,C as Sa,e as or,f as rr,M as hr,T as us,h as gs,i as cr,V as dr,P as lr,j as x1,k as pr}from"./blockly-BSsSE8Ct.js";(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const n of o.addedNodes)n.tagName==="LINK"&&n.rel==="modulepreload"&&i(n)}).observe(document,{childList:!0,subtree:!0});function e(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function i(s){if(s.ep)return;s.ep=!0;const o=e(s);fetch(s.href,o)}})();function ma(d){if(!d||d.readyState!==WebSocket.OPEN)throw new Error("请在当前桌面控制窗口提交。");return new Promise((t,e)=>{const i=performance.now()+1e-5,s=p=>{clearTimeout(c),d.removeEventListener("message",o),d.removeEventListener("close",n),p?t():e(new Error("控制窗口心跳未获确认，请核对连接后重新预览。"))},o=p=>{const l=JSON.parse(p.data);l.type==="pong"&&l.sent===i&&s(!0)},n=()=>s(!1),c=window.setTimeout(n,1500);d.addEventListener("message",o),d.addEventListener("close",n);try{d.send(JSON.stringify({type:"heartbeat",sent:i}))}catch{n()}})}const Ms={type:"change"},wa={type:"start"},Ao={type:"end"},L1=new u0,vs=new go,ur=Math.cos(70*st.DEG2RAD),Tt=new k,Ct=2*Math.PI,et={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Q1=1e-6;class So extends p0{constructor(t,e=null){super(t,e),this.state=et.NONE,this.target=new k,this.cursor=new k,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Re.ROTATE,MIDDLE:Re.DOLLY,RIGHT:Re.PAN},this.touches={ONE:we.ROTATE,TWO:we.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new k,this._lastQuaternion=new Rt,this._lastTargetPosition=new k,this._quat=new Rt().setFromUnitVectors(t.up,new k(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ss,this._sphericalDelta=new ss,this._scale=1,this._panOffset=new k,this._rotateStart=new ct,this._rotateEnd=new ct,this._rotateDelta=new ct,this._panStart=new ct,this._panEnd=new ct,this._panDelta=new ct,this._dollyStart=new ct,this._dollyEnd=new ct,this._dollyDelta=new ct,this._dollyDirection=new k,this._mouse=new ct,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Mr.bind(this),this._onPointerDown=gr.bind(this),this._onPointerUp=vr.bind(this),this._onContextMenu=xr.bind(this),this._onMouseWheel=_r.bind(this),this._onKeyDown=Tr.bind(this),this._onTouchStart=yr.bind(this),this._onTouchMove=Er.bind(this),this._onMouseDown=mr.bind(this),this._onMouseMove=fr.bind(this),this._interceptControlDown=Lr.bind(this),this._interceptControlUp=Ar.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Ms),this.update(),this.state=et.NONE}update(t=null){const e=this.object.position;Tt.copy(e).sub(this.target),Tt.applyQuaternion(this._quat),this._spherical.setFromVector3(Tt),this.autoRotate&&this.state===et.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(i)&&isFinite(s)&&(i<-Math.PI?i+=Ct:i>Math.PI&&(i-=Ct),s<-Math.PI?s+=Ct:s>Math.PI&&(s-=Ct),i<=s?this._spherical.theta=Math.max(i,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+s)/2?Math.max(i,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let o=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const n=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),o=n!=this._spherical.radius}if(Tt.setFromSpherical(this._spherical),Tt.applyQuaternion(this._quatInverse),e.copy(this.target).add(Tt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let n=null;if(this.object.isPerspectiveCamera){const c=Tt.length();n=this._clampDistance(c*this._scale);const p=c-n;this.object.position.addScaledVector(this._dollyDirection,p),this.object.updateMatrixWorld(),o=!!p}else if(this.object.isOrthographicCamera){const c=new k(this._mouse.x,this._mouse.y,0);c.unproject(this.object);const p=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),o=p!==this.object.zoom;const l=new k(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(c),this.object.updateMatrixWorld(),n=Tt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;n!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(n).add(this.object.position):(L1.origin.copy(this.object.position),L1.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(L1.direction))<ur?this.object.lookAt(this.target):(vs.setFromNormalAndCoplanarPoint(this.object.up,this.target),L1.intersectPlane(vs,this.target))))}else if(this.object.isOrthographicCamera){const n=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),n!==this.object.zoom&&(this.object.updateProjectionMatrix(),o=!0)}return this._scale=1,this._performCursorZoom=!1,o||this._lastPosition.distanceToSquared(this.object.position)>Q1||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Q1||this._lastTargetPosition.distanceToSquared(this.target)>Q1?(this.dispatchEvent(Ms),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Ct/60*this.autoRotateSpeed*t:Ct/60/60*this.autoRotateSpeed}_getZoomScale(t){const e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Tt.setFromMatrixColumn(e,0),Tt.multiplyScalar(-t),this._panOffset.add(Tt)}_panUp(t,e){this.screenSpacePanning===!0?Tt.setFromMatrixColumn(e,1):(Tt.setFromMatrixColumn(e,0),Tt.crossVectors(this.object.up,Tt)),Tt.multiplyScalar(t),this._panOffset.add(Tt)}_pan(t,e){const i=this.domElement;if(this.object.isPerspectiveCamera){const s=this.object.position;Tt.copy(s).sub(this.target);let o=Tt.length();o*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*o/i.clientHeight,this.object.matrix),this._panUp(2*e*o/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const i=this.domElement.getBoundingClientRect(),s=t-i.left,o=e-i.top,n=i.width,c=i.height;this._mouse.x=s/n*2-1,this._mouse.y=-(o/c)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(Ct*this._rotateDelta.x/e.clientHeight),this._rotateUp(Ct*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(Ct*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-Ct*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(Ct*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-Ct*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(i,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(i,s)}}_handleTouchStartDolly(t){const e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,o=Math.sqrt(i*i+s*s);this._dollyStart.set(0,o)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{const i=this._getSecondPointerPosition(t),s=.5*(t.pageX+i.x),o=.5*(t.pageY+i.y);this._rotateEnd.set(s,o)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(Ct*this._rotateDelta.x/e.clientHeight),this._rotateUp(Ct*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(i,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){const e=this._getSecondPointerPosition(t),i=t.pageX-e.x,s=t.pageY-e.y,o=Math.sqrt(i*i+s*s);this._dollyEnd.set(0,o),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const n=(t.pageX+e.x)*.5,c=(t.pageY+e.y)*.5;this._updateZoomParameters(n,c)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new ct,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){const e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){const e=t.deltaMode,i={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}}function gr(d){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(d.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(d)&&(this._addPointer(d),d.pointerType==="touch"?this._onTouchStart(d):this._onMouseDown(d)))}function Mr(d){this.enabled!==!1&&(d.pointerType==="touch"?this._onTouchMove(d):this._onMouseMove(d))}function vr(d){switch(this._removePointer(d),this._pointers.length){case 0:this.domElement.releasePointerCapture(d.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Ao),this.state=et.NONE;break;case 1:const t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function mr(d){let t;switch(d.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Re.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(d),this.state=et.DOLLY;break;case Re.ROTATE:if(d.ctrlKey||d.metaKey||d.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(d),this.state=et.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(d),this.state=et.ROTATE}break;case Re.PAN:if(d.ctrlKey||d.metaKey||d.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(d),this.state=et.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(d),this.state=et.PAN}break;default:this.state=et.NONE}this.state!==et.NONE&&this.dispatchEvent(wa)}function fr(d){switch(this.state){case et.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(d);break;case et.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(d);break;case et.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(d);break}}function _r(d){this.enabled===!1||this.enableZoom===!1||this.state!==et.NONE||(d.preventDefault(),this.dispatchEvent(wa),this._handleMouseWheel(this._customWheelEvent(d)),this.dispatchEvent(Ao))}function Tr(d){this.enabled!==!1&&this._handleKeyDown(d)}function yr(d){switch(this._trackPointer(d),this._pointers.length){case 1:switch(this.touches.ONE){case we.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(d),this.state=et.TOUCH_ROTATE;break;case we.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(d),this.state=et.TOUCH_PAN;break;default:this.state=et.NONE}break;case 2:switch(this.touches.TWO){case we.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(d),this.state=et.TOUCH_DOLLY_PAN;break;case we.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(d),this.state=et.TOUCH_DOLLY_ROTATE;break;default:this.state=et.NONE}break;default:this.state=et.NONE}this.state!==et.NONE&&this.dispatchEvent(wa)}function Er(d){switch(this._trackPointer(d),this.state){case et.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(d),this.update();break;case et.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(d),this.update();break;case et.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(d),this.update();break;case et.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(d),this.update();break;default:this.state=et.NONE}}function xr(d){this.enabled!==!1&&d.preventDefault()}function Lr(d){d.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Ar(d){d.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}class Sr{constructor(t,e,i,s,o){m(this,"scene",new C1);m(this,"camera",new H1(36,1,.01,5));m(this,"overlay",document.createElement("div"));m(this,"controls");m(this,"cube");m(this,"arm");m(this,"resources",[]);m(this,"index",-1);m(this,"started",performance.now());m(this,"time",0);m(this,"playing",!0);var T;this.viewer=t,this.result=e,this.record=o,this.arm=t.copyTeachingArm(),this.overlay.className="grasp-interactive";const n=document.createElement("span");n.textContent="桌面接触仿真 · "+s,this.overlay.append(n);const c=t.stage.parentElement;c.classList.add("grasp-replaying"),(T=c.closest(".viewer-pane"))==null||T.classList.add("has-class-replay"),c.append(this.overlay),this.controls=new So(this.camera,this.overlay),this.controls.minDistance=.3,this.controls.maxDistance=2;const[p,l]=i.table_center,u=new k(p*.55,l*.55,i.table_z+.15);this.camera.up.set(0,0,1),this.camera.position.copy(u).add(new k(p<0?-.75:.66,-.85,.53)),this.controls.target.copy(u),this.controls.update(),this.scene.background=new Bt(15987958),this.scene.environment=t.scene.environment,this.scene.environmentIntensity=.48,this.scene.add(this.arm.robot,new da(16777215,13092816,1.5));const r=new be(16777215,3);r.position.set(.8,-1,1.8),this.scene.add(r);const v=(y,E,w,A)=>{const O=new Aa(y,E,w),P=new Pe({color:A,roughness:.73});this.resources.push(O,P);const R=new tt(O,P);return this.scene.add(R),R};v(i.table_size[0],i.table_size[1],.028,13221033).position.set(p,l,i.table_z-.014),v(i.goal_half*2,i.goal_half*2,4e-4,8699033).position.set(i.goal[0],i.goal[1],i.table_z+2e-4),this.cube=v(.032,.032,.032,13326146),t.classroomDraw=()=>this.draw(),this.seek(0)}get duration(){return this.result.frames.at(-1).t}seek(t){this.time=Math.max(0,Math.min(this.duration,t)),this.started=performance.now()-this.time*1e3,this.draw()}toggle(){this.time>=this.duration-.001?(this.time=0,this.playing=!0):this.playing=!this.playing,this.started=performance.now()-this.time*1e3,this.draw()}draw(){this.playing&&(this.time=Math.min(this.duration,(performance.now()-this.started)/1e3),this.time>=this.duration&&(this.playing=!1));const t=this.time>=this.duration?this.result.frames.length-1:Math.min(this.result.frames.length-1,Math.floor(this.time*30+1e-5)),e=this.result.frames[t];t!==this.index&&(this.index=t,this.arm.setPose(e.q,e.width),this.cube.position.fromArray(e.p),this.cube.quaternion.fromArray(e.r),this.record(e));const i=this.viewer.stage.clientWidth,s=this.viewer.stage.clientHeight;s>0&&this.camera.aspect!==i/s&&(this.camera.aspect=i/s,this.camera.updateProjectionMatrix()),this.viewer.renderer.render(this.scene,this.camera)}dispose(){var t,e;this.viewer.classroomDraw=void 0,this.controls.dispose(),(t=this.overlay.closest(".viewer-pane"))==null||t.classList.remove("has-class-replay"),(e=this.overlay.parentElement)==null||e.classList.remove("grasp-replaying"),this.overlay.remove(),this.scene.clear();for(const i of this.resources)i.dispose()}}const wr={held:"双指夹住",lifted:"夹持离桌 ≥25 mm",placed:"释放到目标区"};function br(d){const t=e=>e.some(i=>i.op==="grasp_check"||["body","then","else"].some(s=>Array.isArray(i[s])&&t(i[s])));return d.simulation_scene==="grasp-table-v1"||t(d.program)||Object.values(d.functions||{}).some(e=>t(e.body||[]))}class Or{constructor(t){m(this,"panel",null);m(this,"replay");m(this,"worker");m(this,"request");m(this,"generation",0);m(this,"frame");m(this,"result");m(this,"offset",0);m(this,"message","");m(this,"working",!1);m(this,"activeAllowed");m(this,"engine","mujoco");m(this,"engines");m(this,"loadingEngines",!1);m(this,"deadline");this.options=t}get engineLabel(){return this.engine==="mujoco"?"MuJoCo"+(this.engines?" "+this.engines.mujoco.version:""):"Bullet"}get replaying(){return!!this.replay}allowed(){var e;const t=this.options.getState();return!!t&&t.mode==="sim"&&!t.estop&&!["running","paused"].includes(t.run.status)&&((e=t.target_plan)==null?void 0:e.status)!=="rehearsing"&&this.options.controlled()}mount(t){this.panel=t,t.innerHTML='<section class="grasp-controls"><h3>桌面方块抓放</h3><p>用当前积木验证 32 mm 方块能否被夹住、抬起并放进绿色区域。可在夹爪分类插入方块核验积木。</p><label>接触引擎<select id="grasp-engine"><option value="mujoco" selected>MuJoCo</option><option value="bullet">Bullet · 浏览器</option></select></label><label>方块位置<select id="grasp-offset"><option value="0">标准位置</option><option value="80">向基座 Y 侧移 80 mm · 空抓实验</option></select></label><div class="grasp-actions"><button id="grasp-example">载入示例积木</button><button id="grasp-verify" class="primary">验证当前积木</button></div><p id="grasp-status" role="status" aria-live="polite"></p><div id="grasp-output"></div></section>';const e=this.el("#grasp-engine");e.value=this.engine,e.onchange=()=>{this.engine=e.value==="bullet"?"bullet":"mujoco",this.invalidate()},this.loadEngines();const i=this.el("#grasp-offset");i.value=String(this.offset),i.onchange=()=>{this.offset=Number(i.value),this.invalidate()},this.el("#grasp-example").onclick=()=>this.options.confirmReplace(()=>void this.example()),this.el("#grasp-verify").onclick=()=>void this.validate(),this.refresh(),this.result?this.paintResult():this.frame&&this.paintFrame(this.frame)}el(t){return this.panel.querySelector(t)}async loadEngines(){if(!(this.engines||this.loadingEngines)){this.loadingEngines=!0;try{this.engines=await(await this.options.api("/api/classroom/grasp/engines")).json()}catch(t){this.message=String(t)}finally{this.loadingEngines=!1,this.refresh()}}}acceptResult(t,e){this.result=t,this.replay=new Sr(this.options.viewer,t,e,this.engineLabel,i=>{this.frame=i,this.paintFrame(i)}),this.message=t.pass?"验证通过，方块已被抬起并放稳。":t.held?t.lifted?t.placed?"验证未通过，有核验积木的执行时刻未满足条件。":"验证未通过，方块未在释放后停稳于目标区。":"验证未通过，方块未在夹持下离桌 25 mm。":"验证未通过，未形成稳定的双指接触。",this.paintResult()}async example(){try{this.invalidate();const t=this.generation,i=await(await this.options.api("/api/classroom/grasp/example")).json();if(t!==this.generation||!this.allowed()||i.robot_id!==this.options.robot.id)return;this.options.load(i),this.message="示例已载入，可以直接验证，也可以先更改工作区积木。",this.refresh()}catch(t){this.message=String(t),this.refresh()}}refresh(){var s;if(!this.panel)return;const t=this.allowed();this.activeAllowed=t;const e=this.engine==="mujoco"&&((s=this.engines)==null?void 0:s.mujoco.available)===!1;this.el("#grasp-verify").disabled=!t||e||this.working||!this.options.viewer.loaded;const i=this.el("#grasp-engine");i.options[0].text=this.engines?this.engines.mujoco.available?"MuJoCo "+this.engines.mujoco.version+" · 本机":"MuJoCo · 当前服务器不可用":"MuJoCo",i.disabled=!t||this.working,this.el("#grasp-example").disabled=!t||this.working,this.el("#grasp-offset").disabled=!t||this.working,this.el("#grasp-status").textContent=t?e?"此服务器的 MuJoCo 库不可用。可选择 Bullet，或按手册安装匹配本机架构的 MuJoCo 教学库。":this.message:"请在拥有控制权的空闲仿真窗口中进行实验。"}stateChanged(){if(!this.panel)return;const t=this.allowed();!t&&(this.working||this.replay)&&this.invalidate(),(this.activeAllowed!==t||!this.working&&this.el("#grasp-verify").disabled&&t&&this.options.viewer.loaded)&&this.refresh()}invalidate(){var t,e,i;this.generation++,clearTimeout(this.deadline),(t=this.request)==null||t.abort(),this.request=void 0,(e=this.worker)==null||e.terminate(),this.worker=void 0,(i=this.replay)==null||i.dispose(),this.replay=void 0,this.result=void 0,this.frame=void 0,this.working=!1,this.message="",this.panel&&(this.el("#grasp-output").replaceChildren(),this.refresh())}leave(){this.panel=null,this.invalidate()}async validate(){var i,s;if(!this.panel||!this.allowed()||this.working||this.engine==="mujoco"&&((i=this.engines)==null?void 0:i.mujoco.available)===!1)return;this.invalidate(),this.working=!0,this.message="正在校验积木并计算接触…",this.refresh();const t=this.generation,e=new AbortController;this.request=e;try{const o=this.options.project();delete o.workspace;const n=this.engine==="mujoco",c=await(await this.options.api(n?"/api/classroom/grasp/mujoco":"/api/classroom/grasp/trajectory","POST",{project:o,offset_y_mm:this.offset},e.signal)).json();if(this.generation!==t||!this.allowed())return;if(n){if(((s=c.result)==null?void 0:s.engine)!=="mujoco"||!(c.result.native_steps>0))throw new Error("MuJoCo 未返回已完成的动力学步。");this.working=!1,this.acceptResult(c.result,c.scene),this.refresh();return}const p=new Worker("/grasp-lab/worker.js");this.worker=p;const l=window.setTimeout(()=>{this.generation===t&&(this.invalidate(),this.message="物理计算超时，请缩短程序后重试。",this.refresh())},3e4);this.deadline=l;const u=()=>{clearTimeout(l),this.deadline===l&&(this.deadline=void 0),p.terminate(),this.worker===p&&(this.worker=void 0)};p.onmessage=r=>{if(u(),!(this.generation!==t||!this.allowed())){this.working=!1;try{if(!r.data.ok)throw Error(r.data.error);this.acceptResult(r.data.result,c.scene)}catch(v){this.message=String(v)}this.refresh()}},p.onerror=r=>{u(),this.generation===t&&(this.working=!1,this.message="接触求解器加载失败："+r.message,this.refresh())},p.postMessage(c)}catch(o){this.generation===t&&(this.working=!1,this.message=String(o),this.refresh())}}paintResult(){if(!this.panel||!this.result||!this.replay)return;const t=this.el("#grasp-output"),e=this.result;t.innerHTML='<div class="grasp-timeline"><button id="grasp-play" aria-label="回放控制">暂停</button><input id="grasp-scrub" type="range" min="0" step=".01" aria-label="抓放实验回放时间"><output id="grasp-time"></output></div><button id="grasp-finish" class="grasp-finish">结束回放</button><div class="grasp-readings"><div>实际夹爪开度<strong id="grasp-width"></strong></div><div>物块底面离桌<strong id="grasp-height"></strong></div><div>左 / 右接触力<strong id="grasp-contact"></strong></div></div><ul class="grasp-checks"></ul>',this.el("#grasp-finish").onclick=()=>this.invalidate();const i=t.querySelector("ul"),s=e.checks.length?e.checks:["held","lifted","placed"].map(n=>({kind:n,pass:e[n],t:-1}));for(const n of s){const c=document.createElement("li");c.dataset.passed=String(n.pass),c.textContent=(n.t<0?"":n.t.toFixed(2)+" s · ")+wr[n.kind]+"　"+(n.pass?"通过":"未通过"),i.append(c)}const o=this.el("#grasp-scrub");o.max=String(this.replay.duration),o.oninput=()=>{this.replay&&(this.replay.playing=!1,this.replay.seek(Number(o.value)),this.frame&&this.paintFrame(this.frame))},this.el("#grasp-play").onclick=()=>{var n;(n=this.replay)==null||n.toggle(),this.frame&&this.paintFrame(this.frame)},this.frame&&this.paintFrame(this.frame)}paintFrame(t){var e,i;(e=this.panel)!=null&&e.querySelector("#grasp-width")&&(this.el("#grasp-width").textContent=t.width.toFixed(1)+" mm",this.el("#grasp-height").textContent=t.clearance_mm.toFixed(1)+" mm",this.el("#grasp-contact").textContent=t.left_n.toFixed(2)+" / "+t.right_n.toFixed(2)+" N",this.el("#grasp-time").textContent=t.t.toFixed(1)+" s",this.el("#grasp-scrub").value=String(t.t),this.el("#grasp-play").textContent=(i=this.replay)!=null&&i.playing?"暂停":"播放")}}function ms(d,t){return t==="N"||t==="N·m"?t:["piper_x","nero"].includes(d)?"N":"N·m"}function fa(d,t,e){if(Array.isArray(d))return d.some(s=>fa(s,t,e));if(!d||typeof d!="object")return!1;const i=d;return i.op===t||typeof i.type=="string"&&e.includes(i.type)?!0:Object.values(i).some(s=>fa(s,t,e))}function wo(d){return[d.program,d.functions,d.workspace].some(t=>fa(t,"gripper",["p_gripper","p_open","p_close"]))}function fs(d,t,e){if(t!=="piper_x"||!wo(d))return e;if(d.gripper_effort_unit===void 0)return"N";if(d.gripper_effort_unit==="N"||d.gripper_effort_unit==="N·m")return d.gripper_effort_unit;throw new Error("工程夹爪单位无效，请在源工程中核对 N 或 N·m。")}const ue=d=>typeof d=="number"&&Number.isFinite(d)&&d>=0&&d<=100;function Ie(d,t=!1){const e=!!d&&ue(d.gripper_report_age_ms??d.gripper_feedback_age_ms),i=!!d&&ue(d.gripper_feedback_age_ms),s=e?d.gripper_mode??(!t&&i?"width":null):null;return{current:e,mode:s,width:s==="width"&&i&&Number.isFinite(d==null?void 0:d.gripper)?d.gripper:null,angle:s==="angle"&&Number.isFinite(d==null?void 0:d.gripper_angle_deg)?d.gripper_angle_deg:null,effort:e&&Number.isFinite(d==null?void 0:d.gripper_effort)?d.gripper_effort:null,unit:e&&(d.gripper_effort_unit==="N"||d.gripper_effort_unit==="N·m")?d.gripper_effort_unit:null,age:e?d.gripper_report_age_ms??d.gripper_feedback_age_ms:null}}function bo(d){return d?d.state==="error"?"判定失败":d.state==="detecting"?"读取固件中":d.protocol?d.protocol+(d.protocol==="V3"?" · 只读硬锁":d.write_available?" · 可写工位":" · 只读"):"等待判定":"—"}function _a(d,t){if(!d)return;const e=JSON.stringify(t||null);if(d.dataset.protocolSignature===e)return;if(d.dataset.protocolSignature=e,d.classList.toggle("hidden",!t),!t){d.replaceChildren();return}const i={pending:"等待连接",detecting:"读取固件中",ready:"已就绪",error:"判定失败"},s={firmware_query:"本服务收到的固件查询应答",cached_firmware:"复用同一 CAN 设备的已核实应答",profile:"工位配置指定"},o=[["协议",bo(t)],["判定",i[t.state]||t.state],["选择方式",t.selection==="auto"?"自动识别":String(t.selection||"—")],["实测固件",t.detected_firmware||t.firmware||"未读取"],["SDK",t.sdk_version?"piper_sdk "+t.sdk_version+(t.sdk_class?" · "+t.sdk_class:""):"—"],["依据",s[t.evidence||""]||"等待有效证据"],["固件查询",t.query_count>0?`本服务已查询 ${t.query_count} 次`:t.selection==="auto"?"本服务尚未查询":"0 次 · 被动接收"],["写入",t.write_available?"已开放，运动仍需预演":"仅观察与仿真"]];t.expected_firmware&&o.push(["配置预期",t.expected_firmware]),t.reason&&o.push(["说明",t.reason]);const n=document.createElement("dl");n.className="protocol-fields";for(const[c,p]of o){const l=document.createElement("dt"),u=document.createElement("dd");l.textContent=c,u.textContent=p,n.append(l,u)}d.replaceChildren(n)}const kt=(d,t=1)=>typeof d=="number"&&Number.isFinite(d)?d.toFixed(t):"—",Rr={teaching:"示教目标",sim_command:"仿真执行目标",real_command:"真机执行目标",simulation:"仿真姿态"};class Ir{constructor(t){m(this,"root",null);m(this,"width",null);m(this,"effort",null);m(this,"request","");m(this,"lastUnit",null);m(this,"robotId","");m(this,"elements",new Map);this.ctx=t}mount(t){this.root=t,this.elements.clear();const e=this.ctx.robot(),i=this.ctx.state(),s=this.ctx.settings();this.robotId!==e.id&&(this.robotId=e.id,this.width=null,this.effort=null,this.request="");const o=this.ctx.commandUnit();this.lastUnit!==o&&(this.effort=null,this.request="",this.lastUnit=o);const n=(i==null?void 0:i.mode)==="real"||(i==null?void 0:i.mode)==="observe"?i.real:i==null?void 0:i.sim;this.width===null&&(this.width=Math.min(s.gripper_max,Math.max(0,Ie(n).width??35))),this.width=Math.min(this.width,s.gripper_max),this.effort=Math.min(this.effort??s.gripper_effort,s.gripper_effort),t.innerHTML=`<details id="station-protocol-card" class="device-card hidden" open><summary>固件与协议<span data-f="protocol-label"></span></summary><div id="station-protocol-details"></div></details><details class="device-card jaw" open><summary>夹爪控制<span data-f="jaw-source">—</span></summary>
   <div class="jaw-telemetry"><div><small>当前开度</small><b id="gripper-value" data-f="width">—</b> mm</div><div data-f="angle-row" class="hidden"><small>实测角度</small><b data-f="angle">—</b> °</div><div><small data-f="effort-name">力度反馈</small><b data-f="effort">—</b> <span data-f="feedback-unit"></span></div></div>
   <div class="jaw-health" data-f="health"></div><div class="jaw-aux" data-f="jaw-compare"></div>
   <div class="jaw-fields"><label>目标开度 (mm)<input id="jaw-width" type="number" min="0" max="${s.gripper_max}" step="0.1" value="${this.width}"></label>
   <label><span data-f="command-label">${o==="N"?"夹持力":"夹爪扭矩"} (${o})</span><input id="jaw-effort" type="number" min="0" max="${s.gripper_effort}" step="any" value="${this.effort}"></label></div>
   <input id="jaw-slider" type="range" aria-label="目标夹爪开度" min="0" max="${s.gripper_max}" step="0.1" value="${this.width}">
   <div class="jaw-actions"><button id="jaw-close" type="button">合拢</button><button id="jaw-open" type="button">张开</button><button id="jaw-apply" type="button" class="primary"></button></div></details>
   <details class="device-card feedback-compare" ${this.ctx.hardwareConfigured()?"open":""}><summary>目标与反馈<span data-f="compare-source">—</span></summary>
   <p data-f="compare-name" class="panel-caption"></p><table><thead><tr><th>关节</th><th>目标</th><th>反馈</th><th>目标 − 反馈</th></tr></thead>
   <tbody>${e.joint_names.map((r,v)=>`<tr><th>J${v+1}</th><td data-f="goal-${v}">—</td><td data-f="meas-${v}">—</td><td data-f="delta-${v}">—</td></tr>`).join("")}</tbody></table>
   <p data-f="limits" class="joint-limit-warning hidden" role="status"></p><p data-f="tcp" class="feedback-numbers"></p><p data-f="flange" class="panel-caption"></p></details>`;for(const r of Array.from(t.querySelectorAll("[data-f]")))this.elements.set(r.dataset.f,r);const c=t.querySelector("#jaw-width"),p=t.querySelector("#jaw-slider"),l=t.querySelector("#jaw-effort"),u=r=>{this.request="",this.width=r,c.value=String(r),p.value=String(r)};c.oninput=()=>{this.request="",this.width=c.valueAsNumber,Number.isFinite(this.width)&&(p.value=c.value)},p.oninput=()=>u(p.valueAsNumber),l.oninput=()=>{this.request="",this.effort=l.valueAsNumber},t.querySelector("#jaw-close").onclick=()=>u(0),t.querySelector("#jaw-open").onclick=()=>u(s.gripper_max),t.querySelector("#jaw-apply").onclick=()=>{const r=this.ctx.state();if(!(!r||!this.ctx.controlled()||r.mode==="observe")){if(!c.reportValidity()||!l.reportValidity()||!Number.isFinite(c.valueAsNumber)||!Number.isFinite(l.valueAsNumber)){this.ctx.notify("请填写当前工位范围内的开度和力度。","error");return}this.request=String(performance.now()),this.ctx.send({type:"gripper_preview",mode:r.mode,width:c.valueAsNumber,effort:l.valueAsNumber,request_id:this.request})}}}text(t,e){const i=this.elements.get(t);i&&i.textContent!==e&&(i.textContent=e)}update(t,e){var F,_t;if(!((F=this.root)!=null&&F.isConnected))return;const i=t.real,s=t.sim,o=t.mode==="sim"?s:i,n=t.mode!=="sim",c=this.ctx.commandUnit(),p=this.ctx.protocol(),l=this.lastUnit;this.lastUnit=c,l!==c&&(this.effort=this.ctx.settings().gripper_effort,this.request="",this.root.querySelector("#jaw-effort").value=String(this.effort)),this.text("command-label",(c==="N"?"夹持力":"夹爪扭矩")+" ("+c+")");const u=Ie(o,n&&(p==null?void 0:p.protocol)==="V3"),r=Ie(i,(p==null?void 0:p.protocol)==="V3");this.text("jaw-source",n?"真机反馈":"仿真反馈"),this.text("width",kt(u.width)),this.text("angle",kt(u.angle)),this.elements.get("angle-row").classList.toggle("hidden",u.mode!=="angle"),this.text("effort-name",u.unit==="N"?"夹持力反馈":u.unit==="N·m"?"扭矩反馈":"力度反馈"),this.text("effort",u.unit?kt(u.effort,3):"—"),this.text("feedback-unit",u.unit||"");const v=u.mode==="angle"?"角度模式 · 毫米开度未知":u.mode==="unknown"?"未知夹爪模式":u.mode==="width"?"行程模式":"等待模式反馈",f=u.current?[o.gripper_fault?"夹爪故障":o.gripper_enabled==null?"使能状态未知":o.gripper_enabled?"夹爪已使能":"夹爪未使能",kt(u.age,0)+" ms",Number.isInteger(o.gripper_status_code)?"状态 0x"+o.gripper_status_code.toString(16).toUpperCase().padStart(2,"0"):""].filter(Boolean).join(" · "):"等待新鲜反馈";this.text("health",n?v+" · "+f:"运动学仿真，仅反馈开度");const _=[];!n&&i&&(r.mode==="angle"?_.push("真机夹爪角度 "+kt(r.angle)+"° · 毫米开度未知"):r.mode==="unknown"?_.push("真机夹爪模式未知 · 毫米开度未知"):_.push("真机开度 "+(r.width!==null?kt(r.width)+" mm":"—")),r.effort!==null&&r.unit&&_.push("真机"+(r.unit==="N"?"夹持力 ":"扭矩 ")+kt(r.effort,3)+" "+r.unit)),t.gripper_setpoint!=null&&_.push("已下发"+(n?"真机":"仿真")+"目标 "+kt(t.gripper_setpoint)+" mm"),this.text("jaw-compare",_.join(" · ")),this.root.querySelector("#station-protocol-card").classList.toggle("hidden",!p),this.text("protocol-label",bo(p)),_a(this.root.querySelector("#station-protocol-details"),p);const y=!this.ctx.controlled()||t.mode==="observe"||t.estop||["running","paused"].includes(t.run.status)||((_t=t.target_plan)==null?void 0:_t.status)==="rehearsing"||u.width===null||n&&(!t.motion_allowed||(p==null?void 0:p.protocol)==="V3"||!(i!=null&&i.connected)||!!i.error);for(const at of this.root.querySelectorAll(".jaw input,.jaw button"))at.disabled!==y&&(at.disabled=y);const E=this.root.querySelector("#jaw-apply"),w=t.mode==="sim"?"执行仿真开合":t.mode==="observe"?"只读观察":"预演真机开合";E.textContent!==w&&(E.textContent=w);const A=t.comparison;if(!A)return;this.text("compare-source",A.source==="hardware"?"真机实测":"仿真反馈");const O=at=>typeof at=="number"?kt(e==="rad"?at*Math.PI/180:at,e==="rad"?3:2):"—",P=e==="rad"?"rad":"°";this.text("compare-name",(Rr[A.reference]||"目标")+" · "+P+" · "+(A.fresh?"反馈 "+kt(A.feedback_age_ms,0)+" ms":"等待新鲜关节反馈")),A.target_q.forEach((at,ht)=>{var ae,Yt;this.text("goal-"+ht,O(at)),this.text("meas-"+ht,O((ae=A.measured_q)==null?void 0:ae[ht])),this.text("delta-"+ht,O((Yt=A.delta_q)==null?void 0:Yt[ht]))});const I=(A.source==="hardware"&&A.fresh?A.outside_software_limits??A.outside_urdf??[]:[]).map(at=>{var ht;return"J"+at+" "+kt((ht=A.measured_q)==null?void 0:ht[at-1],3)+"°"});this.elements.get("limits").classList.toggle("hidden",!I.length),this.text("limits",I.length?"实测超出软件关节限位："+I.join("、")+"。显示原始反馈，已停用同步。":""),this.text("tcp",A.fresh?"TCP 正解偏差 "+kt(A.tcp_mm,2)+" mm · 姿态偏差 "+O(A.rotation_deg)+" "+P:"TCP 偏差 —");const N=i==null?void 0:i.flange_pose;this.text("flange",Array.isArray(N)&&ue(i.flange_feedback_age_ms)?"CAN 法兰 XYZ (mm)　"+N.slice(0,3).map(at=>kt(at,2)).join(" / "):"")}disconnected(){var t,e,i;this.request="";for(const s of this.elements.keys())(s.startsWith("meas-")||s.startsWith("delta-")||["width","angle","effort","tcp","flange","jaw-compare"].includes(s))&&this.text(s,"—");(t=this.elements.get("limits"))==null||t.classList.add("hidden"),this.text("limits",""),(e=this.elements.get("angle-row"))==null||e.classList.add("hidden"),this.text("health","服务已断开，等待新反馈"),this.text("compare-source","反馈中断"),this.text("compare-name","等待重新连接"),(i=this.root)==null||i.querySelectorAll(".jaw input,.jaw button").forEach(s=>s.disabled=!0)}received(t){const e=this.ctx.state();!e||t.robot_id!==this.robotId||t.mode!==e.mode||!this.request||t.request_id!==this.request||!this.ctx.controlled()||(this.request="",t.mode==="sim"?this.ctx.send({type:"gripper_execute",id:t.id,mode:"sim"}):this.ctx.confirm(t))}}const _s={leader:"示教主臂",follower:"运动从臂"},Cr={leader_targets:"收到主臂目标帧",arm_feedback:"收到关节及夹爪反馈帧",mixed:"同一接口同时收到控制帧和反馈帧",incomplete:"尚无完整的新鲜目标或反馈帧"},Ts=d=>"0x"+d.toString(16).toUpperCase().padStart(2,"0");function ys(d){return["piper","piper_x"].includes(d)?'<button type="button" id="native-role-open">主从臂设置</button>':""}function Hr({openDialog:d,api:t,robotId:e,unlocked:i,controlSocket:s}){d("原生主从臂设置",`<section id="native-linkage" class="connection-settings">
    <div class="connection-summary"><dl>
      <div><dt>当前工位</dt><dd data-station>读取中…</dd></div>
      <div><dt>接收数据</dt><dd data-stream>读取中…</dd></div>
      <div class="connection-wide"><dt>最近一次实体设置</dt><dd data-last>读取中…</dd></div>
    </dl></div>
    <label class="form-field">当前单独接线的臂<select id="native-role">
      <option value="leader">示教主臂 · 提供关节和夹爪目标</option>
      <option value="follower">运动从臂 · 跟随主臂目标</option>
    </select></label>
    <div class="dialog-actions"><button id="native-preview" type="button">预览角色配置</button></div>
    <div id="native-review" hidden>
      <p id="native-command"></p><p id="native-limits" class="muted"></p>
      <div id="native-write" hidden>
        <label class="check-row"><input type="checkbox" id="native-isolated">已核对实物型号和接口，当前总线仅接这一条臂，其它控制端已退出</label>
        <label class="check-row"><input type="checkbox" id="native-supported">已支撑机械臂，准备更改实体臂角色</label>
        <label class="form-field" id="native-pin-label">真机解锁码<input id="native-pin" type="password" autocomplete="off" maxlength="32" placeholder="见 README 开头，区分大小写"></label>
        <div class="dialog-actions"><button id="native-apply" class="primary orange" disabled>写入当前实体臂</button></div>
      </div>
    </div>
    <p id="native-status" role="status" aria-live="polite"></p>
    <details><summary>两臂接线与验证</summary><p>逐臂单独接线并配置。完成后断电，将两臂接入同一条 CAN 总线，再先给从臂上电、后给主臂上电。主臂改为从臂后按官方步骤重新上电。</p>
    <p>主臂发布关节和夹爪目标，从臂上报关节实测与夹爪开度。帧类型可用于检查联动方向。现场确认跟随前请核对安装与行程。原生联动使用实体急停，网页软件急停只停止网页任务。</p></details>
  </section>`);const o=document.querySelector("#native-linkage"),n=I=>o.querySelector(I),c=n("#native-role"),p=n("#native-preview"),l=n("#native-apply"),u=n("#native-isolated"),r=n("#native-supported"),v=n("#native-pin"),f=n("#native-status");let _=null,T=null,y=0,E=!1,w=!1;function A(){if(!_)return;n("[data-station]").textContent=_.model+" · "+(_.interface||"无硬件接口")+" · "+(_.hardware_write_service?"可写服务":"只读或仿真服务"),n("[data-stream]").textContent=Cr[_.stream]||"状态未知";const I=_.last_request,N=(I==null?void 0:I.sdk_result)==="invoked"?"已调用 SDK":(I==null?void 0:I.sdk_result)==="blocked"?"驱动检查拒绝，未提交":"调用结果待核对";if(n("[data-last]").textContent=I?`${new Date(I.time*1e3).toLocaleTimeString()} · ${_s[I.role]} · ${N}${I.sdk_result==="blocked"?"":" · "+(I.matching_ack?"收到 0x470 设置应答（未读回角色）":"尚未收到匹配的设置应答")}`:"本次服务尚无设置记录",!T)return;const F=_.blocked[T.role];n("#native-limits").textContent=F||"本次只调用原生角色设置。设置应答与上电后的实际角色分别核对。",n("#native-write").hidden=!!F,n("#native-pin-label").hidden=i(),l.disabled=E||!!F||!u.checked||!r.checked||!i()&&!v.value.trim()}function O(){y++,T=null,n("#native-review").hidden=!0,u.checked=!1,r.checked=!1,v.value="",f.textContent=""}async function P(){if(w||!o.isConnected||E)return;w=!0;const I=y;try{const N=await(await t("/api/linkage")).json();if(!o.isConnected||I!==y)return;if(N.robot_id!==e){O(),p.disabled=!0,f.textContent="机型已切换，请重新打开设置。";return}_=N,A()}catch(N){o.isConnected&&I===y&&(_=null,l.disabled=!0,f.textContent=String(N))}finally{w=!1}}c.onchange=O;for(const I of[u,r,v])I.oninput=A;p.onclick=async()=>{O();const I=y;p.disabled=!0;try{const N=await(await t("/api/linkage/preview","POST",{robot_id:e,role:c.value})).json();if(!o.isConnected||I!==y)return;_=N,T=N;const F=e==="piper_x"?N.role==="leader"?"set_leader_mode()":"set_follower_mode()":`MasterSlaveConfig(${Ts(N.role_byte)}, 0, 0, 0)`;n("#native-command").textContent=`${N.model} · ${_s[N.role]} · ${F}。CAN ${Ts(N.can_id)}，反馈、控制和联动目标三项地址偏移均设为 0x00（默认）。`,n("#native-review").hidden=!1,A()}catch(N){o.isConnected&&I===y&&(f.textContent=String(N))}finally{o.isConnected&&(p.disabled=!1)}},l.onclick=async()=>{if(!T||E||l.disabled)return;const I={robot_id:e,preview_id:T.preview_id,confirmed:r.checked,single_arm_confirmed:u.checked,...v.value.trim()?{unlock_code:v.value.trim()}:{}};v.value="",E=!0,l.disabled=!0,p.disabled=!0,c.disabled=!0,y++;try{if(await ma(s()),!o.isConnected||!o.closest("dialog[open]"))return;const N=await(await t("/api/linkage/apply","POST",I)).json();o.isConnected&&(_=N,O(),A(),f.textContent="已调用原生角色设置。请核对上方应答和接收数据，再按接线步骤验证。")}catch(N){o.isConnected&&(O(),f.textContent=String(N))}finally{E=!1,o.isConnected&&(c.disabled=!1,p.disabled=!1,P())}},P();const R=window.setInterval(()=>{if(!o.isConnected||!o.closest("dialog[open]")){clearInterval(R),v.value="";return}P()},700)}/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Oo=(d,t,e=[])=>{const i=document.createElementNS("http://www.w3.org/2000/svg",d);return Object.keys(t).forEach(s=>{i.setAttribute(s,String(t[s]))}),e.length&&e.forEach(s=>{const o=Oo(...s);i.appendChild(o)}),i};var Pr=([d,t,e])=>Oo(d,t,e);/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kr=d=>Array.from(d.attributes).reduce((t,e)=>(t[e.name]=e.value,t),{}),Nr=d=>typeof d=="string"?d:!d||!d.class?"":d.class&&typeof d.class=="string"?d.class.split(" "):d.class&&Array.isArray(d.class)?d.class:"",Dr=d=>d.flatMap(Nr).map(e=>e.trim()).filter(Boolean).filter((e,i,s)=>s.indexOf(e)===i).join(" "),Vr=d=>d.replace(/(\w)(\w*)(_|-|\s*)/g,(t,e,i)=>e.toUpperCase()+i.toLowerCase()),Es=(d,{nameAttr:t,icons:e,attrs:i})=>{var _;const s=d.getAttribute(t);if(s==null)return;const o=Vr(s),n=e[o];if(!n)return console.warn(`${d.outerHTML} icon name was not found in the provided icons object.`);const c=kr(d),[p,l,u]=n,r={...l,"data-lucide":s,...i,...c},v=Dr(["lucide",`lucide-${s}`,c,i]);v&&Object.assign(r,{class:v});const f=Pr([p,r,u]);return(_=d.parentNode)==null?void 0:_.replaceChild(f,d)};/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ur=["svg",a,[["path",{d:"M3.5 13h6"}],["path",{d:"m2 16 4.5-9 4.5 9"}],["path",{d:"M18 7v9"}],["path",{d:"m14 12 4 4 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fr=["svg",a,[["path",{d:"M3.5 13h6"}],["path",{d:"m2 16 4.5-9 4.5 9"}],["path",{d:"M18 16V7"}],["path",{d:"m14 11 4-4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Br=["svg",a,[["path",{d:"M21 14h-5"}],["path",{d:"M16 16v-3.5a2.5 2.5 0 0 1 5 0V16"}],["path",{d:"M4.5 13h6"}],["path",{d:"m3 16 4.5-9 4.5 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jr=["svg",a,[["circle",{cx:"16",cy:"4",r:"1"}],["path",{d:"m18 19 1-7-6 1"}],["path",{d:"m5 8 3-3 5.5 3-2.36 3.5"}],["path",{d:"M4.24 14.5a5 5 0 0 0 6.88 6"}],["path",{d:"M13.76 17.5a5 5 0 0 0-6.88-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gr=["svg",a,[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qr=["svg",a,[["path",{d:"M6 12H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"}],["path",{d:"M6 8h12"}],["path",{d:"M18.3 17.7a2.5 2.5 0 0 1-3.16 3.83 2.53 2.53 0 0 1-1.14-2V12"}],["path",{d:"M6.6 15.6A2 2 0 1 0 10 17v-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zr=["svg",a,[["path",{d:"M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1"}],["path",{d:"m12 15 5 6H7Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xs=["svg",a,[["circle",{cx:"12",cy:"13",r:"8"}],["path",{d:"M5 3 2 6"}],["path",{d:"m22 6-3-3"}],["path",{d:"M6.38 18.7 4 21"}],["path",{d:"M17.64 18.67 20 21"}],["path",{d:"m9 13 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ls=["svg",a,[["circle",{cx:"12",cy:"13",r:"8"}],["path",{d:"M5 3 2 6"}],["path",{d:"m22 6-3-3"}],["path",{d:"M6.38 18.7 4 21"}],["path",{d:"M17.64 18.67 20 21"}],["path",{d:"M9 13h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xr=["svg",a,[["path",{d:"M6.87 6.87a8 8 0 1 0 11.26 11.26"}],["path",{d:"M19.9 14.25a8 8 0 0 0-9.15-9.15"}],["path",{d:"m22 6-3-3"}],["path",{d:"M6.26 18.67 4 21"}],["path",{d:"m2 2 20 20"}],["path",{d:"M4 4 2 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const As=["svg",a,[["circle",{cx:"12",cy:"13",r:"8"}],["path",{d:"M5 3 2 6"}],["path",{d:"m22 6-3-3"}],["path",{d:"M6.38 18.7 4 21"}],["path",{d:"M17.64 18.67 20 21"}],["path",{d:"M12 10v6"}],["path",{d:"M9 13h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zr=["svg",a,[["circle",{cx:"12",cy:"13",r:"8"}],["path",{d:"M12 9v4l2 2"}],["path",{d:"M5 3 2 6"}],["path",{d:"m22 6-3-3"}],["path",{d:"M6.38 18.7 4 21"}],["path",{d:"M17.64 18.67 20 21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $r=["svg",a,[["path",{d:"M11 21c0-2.5 2-2.5 2-5"}],["path",{d:"M16 21c0-2.5 2-2.5 2-5"}],["path",{d:"m19 8-.8 3a1.25 1.25 0 0 1-1.2 1H7a1.25 1.25 0 0 1-1.2-1L5 8"}],["path",{d:"M21 3a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1z"}],["path",{d:"M6 21c0-2.5 2-2.5 2-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wr=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["polyline",{points:"11 3 11 11 14 8 17 11 17 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kr=["svg",a,[["path",{d:"M2 12h20"}],["path",{d:"M10 16v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4"}],["path",{d:"M10 8V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v4"}],["path",{d:"M20 16v1a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-1"}],["path",{d:"M14 8V7c0-1.1.9-2 2-2h2a2 2 0 0 1 2 2v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yr=["svg",a,[["path",{d:"M12 2v20"}],["path",{d:"M8 10H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2h4"}],["path",{d:"M16 10h4a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4"}],["path",{d:"M8 20H7a2 2 0 0 1-2-2v-2c0-1.1.9-2 2-2h1"}],["path",{d:"M16 14h1a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jr=["svg",a,[["path",{d:"M17 12H7"}],["path",{d:"M19 18H5"}],["path",{d:"M21 6H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qr=["svg",a,[["rect",{width:"6",height:"16",x:"4",y:"2",rx:"2"}],["rect",{width:"6",height:"9",x:"14",y:"9",rx:"2"}],["path",{d:"M22 22H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const th=["svg",a,[["rect",{width:"16",height:"6",x:"2",y:"4",rx:"2"}],["rect",{width:"9",height:"6",x:"9",y:"14",rx:"2"}],["path",{d:"M22 22V2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eh=["svg",a,[["rect",{width:"6",height:"14",x:"4",y:"5",rx:"2"}],["rect",{width:"6",height:"10",x:"14",y:"7",rx:"2"}],["path",{d:"M17 22v-5"}],["path",{d:"M17 7V2"}],["path",{d:"M7 22v-3"}],["path",{d:"M7 5V2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ah=["svg",a,[["rect",{width:"6",height:"14",x:"4",y:"5",rx:"2"}],["rect",{width:"6",height:"10",x:"14",y:"7",rx:"2"}],["path",{d:"M10 2v20"}],["path",{d:"M20 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sh=["svg",a,[["rect",{width:"6",height:"14",x:"4",y:"5",rx:"2"}],["rect",{width:"6",height:"10",x:"14",y:"7",rx:"2"}],["path",{d:"M4 2v20"}],["path",{d:"M14 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ih=["svg",a,[["rect",{width:"6",height:"14",x:"2",y:"5",rx:"2"}],["rect",{width:"6",height:"10",x:"16",y:"7",rx:"2"}],["path",{d:"M12 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nh=["svg",a,[["rect",{width:"6",height:"14",x:"2",y:"5",rx:"2"}],["rect",{width:"6",height:"10",x:"12",y:"7",rx:"2"}],["path",{d:"M22 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oh=["svg",a,[["rect",{width:"6",height:"14",x:"6",y:"5",rx:"2"}],["rect",{width:"6",height:"10",x:"16",y:"7",rx:"2"}],["path",{d:"M2 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rh=["svg",a,[["rect",{width:"6",height:"10",x:"9",y:"7",rx:"2"}],["path",{d:"M4 22V2"}],["path",{d:"M20 22V2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hh=["svg",a,[["rect",{width:"6",height:"14",x:"3",y:"5",rx:"2"}],["rect",{width:"6",height:"10",x:"15",y:"7",rx:"2"}],["path",{d:"M3 2v20"}],["path",{d:"M21 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ch=["svg",a,[["path",{d:"M3 12h18"}],["path",{d:"M3 18h18"}],["path",{d:"M3 6h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dh=["svg",a,[["path",{d:"M15 12H3"}],["path",{d:"M17 18H3"}],["path",{d:"M21 6H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lh=["svg",a,[["path",{d:"M21 12H9"}],["path",{d:"M21 18H7"}],["path",{d:"M21 6H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ph=["svg",a,[["rect",{width:"6",height:"16",x:"4",y:"6",rx:"2"}],["rect",{width:"6",height:"9",x:"14",y:"6",rx:"2"}],["path",{d:"M22 2H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uh=["svg",a,[["rect",{width:"9",height:"6",x:"6",y:"14",rx:"2"}],["rect",{width:"16",height:"6",x:"6",y:"4",rx:"2"}],["path",{d:"M2 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gh=["svg",a,[["path",{d:"M22 17h-3"}],["path",{d:"M22 7h-5"}],["path",{d:"M5 17H2"}],["path",{d:"M7 7H2"}],["rect",{x:"5",y:"14",width:"14",height:"6",rx:"2"}],["rect",{x:"7",y:"4",width:"10",height:"6",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mh=["svg",a,[["rect",{width:"14",height:"6",x:"5",y:"14",rx:"2"}],["rect",{width:"10",height:"6",x:"7",y:"4",rx:"2"}],["path",{d:"M2 20h20"}],["path",{d:"M2 10h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vh=["svg",a,[["rect",{width:"14",height:"6",x:"5",y:"14",rx:"2"}],["rect",{width:"10",height:"6",x:"7",y:"4",rx:"2"}],["path",{d:"M2 14h20"}],["path",{d:"M2 4h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mh=["svg",a,[["rect",{width:"14",height:"6",x:"5",y:"16",rx:"2"}],["rect",{width:"10",height:"6",x:"7",y:"2",rx:"2"}],["path",{d:"M2 12h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fh=["svg",a,[["rect",{width:"14",height:"6",x:"5",y:"12",rx:"2"}],["rect",{width:"10",height:"6",x:"7",y:"2",rx:"2"}],["path",{d:"M2 22h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _h=["svg",a,[["rect",{width:"14",height:"6",x:"5",y:"16",rx:"2"}],["rect",{width:"10",height:"6",x:"7",y:"6",rx:"2"}],["path",{d:"M2 2h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Th=["svg",a,[["rect",{width:"10",height:"6",x:"7",y:"9",rx:"2"}],["path",{d:"M22 20H2"}],["path",{d:"M22 4H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yh=["svg",a,[["rect",{width:"14",height:"6",x:"5",y:"15",rx:"2"}],["rect",{width:"10",height:"6",x:"7",y:"3",rx:"2"}],["path",{d:"M2 21h20"}],["path",{d:"M2 3h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Eh=["svg",a,[["path",{d:"M10 10H6"}],["path",{d:"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"}],["path",{d:"M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14"}],["path",{d:"M8 8v4"}],["path",{d:"M9 18h6"}],["circle",{cx:"17",cy:"18",r:"2"}],["circle",{cx:"7",cy:"18",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xh=["svg",a,[["path",{d:"M17.5 12c0 4.4-3.6 8-8 8A4.5 4.5 0 0 1 5 15.5c0-6 8-4 8-8.5a3 3 0 1 0-6 0c0 3 2.5 8.5 12 13"}],["path",{d:"M16 12h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lh=["svg",a,[["path",{d:"M10 17c-5-3-7-7-7-9a2 2 0 0 1 4 0c0 2.5-5 2.5-5 6 0 1.7 1.3 3 3 3 2.8 0 5-2.2 5-5"}],["path",{d:"M22 17c-5-3-7-7-7-9a2 2 0 0 1 4 0c0 2.5-5 2.5-5 6 0 1.7 1.3 3 3 3 2.8 0 5-2.2 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ah=["svg",a,[["path",{d:"M10 2v5.632c0 .424-.272.795-.653.982A6 6 0 0 0 6 14c.006 4 3 7 5 8"}],["path",{d:"M10 5H8a2 2 0 0 0 0 4h.68"}],["path",{d:"M14 2v5.632c0 .424.272.795.652.982A6 6 0 0 1 18 14c0 4-3 7-5 8"}],["path",{d:"M14 5h2a2 2 0 0 1 0 4h-.68"}],["path",{d:"M18 22H6"}],["path",{d:"M9 2h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sh=["svg",a,[["path",{d:"M12 22V8"}],["path",{d:"M5 12H2a10 10 0 0 0 20 0h-3"}],["circle",{cx:"12",cy:"5",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wh=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M16 16s-1.5-2-4-2-4 2-4 2"}],["path",{d:"M7.5 8 10 9"}],["path",{d:"m14 9 2.5-1"}],["path",{d:"M9 10h.01"}],["path",{d:"M15 10h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bh=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M8 15h8"}],["path",{d:"M8 9h2"}],["path",{d:"M14 9h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Oh=["svg",a,[["path",{d:"M2 12 7 2"}],["path",{d:"m7 12 5-10"}],["path",{d:"m12 12 5-10"}],["path",{d:"m17 12 5-10"}],["path",{d:"M4.5 7h15"}],["path",{d:"M12 16v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rh=["svg",a,[["path",{d:"M7 10H6a4 4 0 0 1-4-4 1 1 0 0 1 1-1h4"}],["path",{d:"M7 5a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1 7 7 0 0 1-7 7H8a1 1 0 0 1-1-1z"}],["path",{d:"M9 12v5"}],["path",{d:"M15 12v5"}],["path",{d:"M5 20a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3 1 1 0 0 1-1 1H6a1 1 0 0 1-1-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ih=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m14.31 8 5.74 9.94"}],["path",{d:"M9.69 8h11.48"}],["path",{d:"m7.38 12 5.74-9.94"}],["path",{d:"M9.69 16 3.95 6.06"}],["path",{d:"M14.31 16H2.83"}],["path",{d:"m16.62 12-5.74 9.94"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ch=["svg",a,[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["path",{d:"M6 8h.01"}],["path",{d:"M10 8h.01"}],["path",{d:"M14 8h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hh=["svg",a,[["rect",{x:"2",y:"4",width:"20",height:"16",rx:"2"}],["path",{d:"M10 4v4"}],["path",{d:"M2 8h20"}],["path",{d:"M6 4v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ph=["svg",a,[["path",{d:"M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"}],["path",{d:"M10 2c1 .5 2 2 2 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kh=["svg",a,[["rect",{width:"20",height:"5",x:"2",y:"3",rx:"1"}],["path",{d:"M4 8v11a2 2 0 0 0 2 2h2"}],["path",{d:"M20 8v11a2 2 0 0 1-2 2h-2"}],["path",{d:"m9 15 3-3 3 3"}],["path",{d:"M12 12v9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nh=["svg",a,[["rect",{width:"20",height:"5",x:"2",y:"3",rx:"1"}],["path",{d:"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"}],["path",{d:"m9.5 17 5-5"}],["path",{d:"m9.5 12 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dh=["svg",a,[["rect",{width:"20",height:"5",x:"2",y:"3",rx:"1"}],["path",{d:"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"}],["path",{d:"M10 12h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vh=["svg",a,[["path",{d:"M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"}],["path",{d:"M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"}],["path",{d:"M5 18v2"}],["path",{d:"M19 18v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Uh=["svg",a,[["path",{d:"M15 5H9"}],["path",{d:"M15 9v3h4l-7 7-7-7h4V9z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fh=["svg",a,[["path",{d:"M15 6v6h4l-7 7-7-7h4V6h6z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bh=["svg",a,[["path",{d:"M19 15V9"}],["path",{d:"M15 15h-3v4l-7-7 7-7v4h3v6z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jh=["svg",a,[["path",{d:"M18 15h-6v4l-7-7 7-7v4h6v6z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gh=["svg",a,[["path",{d:"M5 9v6"}],["path",{d:"M9 9h3V5l7 7-7 7v-4H9V9z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qh=["svg",a,[["path",{d:"M6 9h6V5l7 7-7 7v-4H6V9z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zh=["svg",a,[["path",{d:"M9 19h6"}],["path",{d:"M9 15v-3H5l7-7 7 7h-4v3H9z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xh=["svg",a,[["path",{d:"M9 18v-6H5l7-7 7 7h-4v6H9z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zh=["svg",a,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 20V4"}],["rect",{x:"15",y:"4",width:"4",height:"6",ry:"2"}],["path",{d:"M17 20v-6h-2"}],["path",{d:"M15 20h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $h=["svg",a,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 20V4"}],["path",{d:"M17 10V4h-2"}],["path",{d:"M15 10h4"}],["rect",{x:"15",y:"14",width:"4",height:"6",ry:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ss=["svg",a,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 20V4"}],["path",{d:"M20 8h-5"}],["path",{d:"M15 10V6.5a2.5 2.5 0 0 1 5 0V10"}],["path",{d:"M15 14h5l-5 6h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wh=["svg",a,[["path",{d:"M19 3H5"}],["path",{d:"M12 21V7"}],["path",{d:"m6 15 6 6 6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kh=["svg",a,[["path",{d:"M17 7 7 17"}],["path",{d:"M17 17H7V7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yh=["svg",a,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 20V4"}],["path",{d:"M11 4h4"}],["path",{d:"M11 8h7"}],["path",{d:"M11 12h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jh=["svg",a,[["path",{d:"m7 7 10 10"}],["path",{d:"M17 7v10H7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qh=["svg",a,[["path",{d:"M12 2v14"}],["path",{d:"m19 9-7 7-7-7"}],["circle",{cx:"12",cy:"21",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tc=["svg",a,[["path",{d:"M12 17V3"}],["path",{d:"m6 11 6 6 6-6"}],["path",{d:"M19 21H5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ec=["svg",a,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 20V4"}],["path",{d:"m21 8-4-4-4 4"}],["path",{d:"M17 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ws=["svg",a,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 20V4"}],["path",{d:"M11 4h10"}],["path",{d:"M11 8h7"}],["path",{d:"M11 12h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bs=["svg",a,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 4v16"}],["path",{d:"M15 4h5l-5 6h5"}],["path",{d:"M15 20v-3.5a2.5 2.5 0 0 1 5 0V20"}],["path",{d:"M20 18h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ac=["svg",a,[["path",{d:"M12 5v14"}],["path",{d:"m19 12-7 7-7-7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sc=["svg",a,[["path",{d:"m9 6-6 6 6 6"}],["path",{d:"M3 12h14"}],["path",{d:"M21 19V5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ic=["svg",a,[["path",{d:"M8 3 4 7l4 4"}],["path",{d:"M4 7h16"}],["path",{d:"m16 21 4-4-4-4"}],["path",{d:"M20 17H4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nc=["svg",a,[["path",{d:"M3 19V5"}],["path",{d:"m13 6-6 6 6 6"}],["path",{d:"M7 12h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oc=["svg",a,[["path",{d:"m12 19-7-7 7-7"}],["path",{d:"M19 12H5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rc=["svg",a,[["path",{d:"M3 5v14"}],["path",{d:"M21 12H7"}],["path",{d:"m15 18 6-6-6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hc=["svg",a,[["path",{d:"m16 3 4 4-4 4"}],["path",{d:"M20 7H4"}],["path",{d:"m8 21-4-4 4-4"}],["path",{d:"M4 17h16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cc=["svg",a,[["path",{d:"M17 12H3"}],["path",{d:"m11 18 6-6-6-6"}],["path",{d:"M21 5v14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dc=["svg",a,[["path",{d:"M5 12h14"}],["path",{d:"m12 5 7 7-7 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lc=["svg",a,[["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}],["rect",{x:"15",y:"4",width:"4",height:"6",ry:"2"}],["path",{d:"M17 20v-6h-2"}],["path",{d:"M15 20h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pc=["svg",a,[["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}],["path",{d:"M17 10V4h-2"}],["path",{d:"M15 10h4"}],["rect",{x:"15",y:"14",width:"4",height:"6",ry:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Os=["svg",a,[["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}],["path",{d:"M20 8h-5"}],["path",{d:"M15 10V6.5a2.5 2.5 0 0 1 5 0V10"}],["path",{d:"M15 14h5l-5 6h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uc=["svg",a,[["path",{d:"m21 16-4 4-4-4"}],["path",{d:"M17 20V4"}],["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gc=["svg",a,[["path",{d:"m5 9 7-7 7 7"}],["path",{d:"M12 16V2"}],["circle",{cx:"12",cy:"21",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mc=["svg",a,[["path",{d:"m18 9-6-6-6 6"}],["path",{d:"M12 3v14"}],["path",{d:"M5 21h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vc=["svg",a,[["path",{d:"M7 17V7h10"}],["path",{d:"M17 17 7 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rs=["svg",a,[["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}],["path",{d:"M11 12h4"}],["path",{d:"M11 16h7"}],["path",{d:"M11 20h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mc=["svg",a,[["path",{d:"M7 7h10v10"}],["path",{d:"M7 17 17 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fc=["svg",a,[["path",{d:"M5 3h14"}],["path",{d:"m18 13-6-6-6 6"}],["path",{d:"M12 7v14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _c=["svg",a,[["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}],["path",{d:"M11 12h10"}],["path",{d:"M11 16h7"}],["path",{d:"M11 20h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Is=["svg",a,[["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}],["path",{d:"M15 4h5l-5 6h5"}],["path",{d:"M15 20v-3.5a2.5 2.5 0 0 1 5 0V20"}],["path",{d:"M20 18h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tc=["svg",a,[["path",{d:"m5 12 7-7 7 7"}],["path",{d:"M12 19V5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yc=["svg",a,[["path",{d:"m4 6 3-3 3 3"}],["path",{d:"M7 17V3"}],["path",{d:"m14 6 3-3 3 3"}],["path",{d:"M17 17V3"}],["path",{d:"M4 21h16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ec=["svg",a,[["path",{d:"M12 6v12"}],["path",{d:"M17.196 9 6.804 15"}],["path",{d:"m6.804 9 10.392 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xc=["svg",a,[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lc=["svg",a,[["circle",{cx:"12",cy:"12",r:"1"}],["path",{d:"M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z"}],["path",{d:"M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ac=["svg",a,[["path",{d:"M2 10v3"}],["path",{d:"M6 6v11"}],["path",{d:"M10 3v18"}],["path",{d:"M14 8v7"}],["path",{d:"M18 5v13"}],["path",{d:"M22 10v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sc=["svg",a,[["path",{d:"M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wc=["svg",a,[["path",{d:"m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"}],["circle",{cx:"12",cy:"8",r:"6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bc=["svg",a,[["path",{d:"m14 12-8.5 8.5a2.12 2.12 0 1 1-3-3L11 9"}],["path",{d:"M15 13 9 7l4-4 6 6h3a8 8 0 0 1-7 7z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cs=["svg",a,[["path",{d:"M4 4v16h16"}],["path",{d:"m4 20 7-7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Oc=["svg",a,[["path",{d:"M9 12h.01"}],["path",{d:"M15 12h.01"}],["path",{d:"M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"}],["path",{d:"M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rc=["svg",a,[["path",{d:"M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"}],["path",{d:"M8 10h8"}],["path",{d:"M8 18h8"}],["path",{d:"M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6"}],["path",{d:"M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ic=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M12 7v10"}],["path",{d:"M15.4 10a4 4 0 1 0 0 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hs=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"m9 12 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"}],["path",{d:"M12 18V6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M7 12h5"}],["path",{d:"M15 9.4a4 4 0 1 0 0 5.2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"}],["line",{x1:"12",x2:"12.01",y1:"17",y2:"17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M8 8h8"}],["path",{d:"M8 12h8"}],["path",{d:"m13 17-5-1h1a4 4 0 0 0 0-8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["line",{x1:"12",x2:"12",y1:"16",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"8",y2:"8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"m9 8 3 3v7"}],["path",{d:"m12 11 3-3"}],["path",{d:"M9 12h6"}],["path",{d:"M9 16h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Uc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"m15 9-6 6"}],["path",{d:"M9 9h.01"}],["path",{d:"M15 15h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["line",{x1:"12",x2:"12",y1:"8",y2:"16"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M8 12h4"}],["path",{d:"M10 16V9.5a2.5 2.5 0 0 1 5 0"}],["path",{d:"M8 16h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M9 16h5"}],["path",{d:"M9 12h5a2 2 0 1 0 0-4h-3v9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M11 17V8h4"}],["path",{d:"M11 12h3"}],["path",{d:"M9 16h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["line",{x1:"15",x2:"9",y1:"9",y2:"15"}],["line",{x1:"9",x2:"15",y1:"9",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xc=["svg",a,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zc=["svg",a,[["path",{d:"M22 18H6a2 2 0 0 1-2-2V7a2 2 0 0 0-2-2"}],["path",{d:"M17 14V4a2 2 0 0 0-2-2h-1a2 2 0 0 0-2 2v10"}],["rect",{width:"13",height:"8",x:"8",y:"6",rx:"1"}],["circle",{cx:"18",cy:"20",r:"2"}],["circle",{cx:"9",cy:"20",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $c=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m4.9 4.9 14.2 14.2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wc=["svg",a,[["path",{d:"M4 13c3.5-2 8-2 10 2a5.5 5.5 0 0 1 8 5"}],["path",{d:"M5.15 17.89c5.52-1.52 8.65-6.89 7-12C11.55 4 11.5 2 13 2c3.22 0 5 5.5 5 8 0 6.5-4.2 12-10.49 12C5.11 22 2 22 2 20c0-1.5 1.14-1.55 3.15-2.11Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kc=["svg",a,[["path",{d:"M10 10.01h.01"}],["path",{d:"M10 14.01h.01"}],["path",{d:"M14 10.01h.01"}],["path",{d:"M14 14.01h.01"}],["path",{d:"M18 6v11.5"}],["path",{d:"M6 6v12"}],["rect",{x:"2",y:"6",width:"20",height:"12",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yc=["svg",a,[["rect",{width:"20",height:"12",x:"2",y:"6",rx:"2"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"M6 12h.01M18 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jc=["svg",a,[["path",{d:"M3 5v14"}],["path",{d:"M8 5v14"}],["path",{d:"M12 5v14"}],["path",{d:"M17 5v14"}],["path",{d:"M21 5v14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qc=["svg",a,[["path",{d:"M4 20h16"}],["path",{d:"m6 16 6-12 6 12"}],["path",{d:"M8 12h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const td=["svg",a,[["path",{d:"M10 4 8 6"}],["path",{d:"M17 19v2"}],["path",{d:"M2 12h20"}],["path",{d:"M7 19v2"}],["path",{d:"M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ed=["svg",a,[["path",{d:"M15 7h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"}],["path",{d:"M6 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1"}],["path",{d:"m11 7-3 5h4l-3 5"}],["line",{x1:"22",x2:"22",y1:"11",y2:"13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ad=["svg",a,[["rect",{width:"16",height:"10",x:"2",y:"7",rx:"2",ry:"2"}],["line",{x1:"22",x2:"22",y1:"11",y2:"13"}],["line",{x1:"6",x2:"6",y1:"11",y2:"13"}],["line",{x1:"10",x2:"10",y1:"11",y2:"13"}],["line",{x1:"14",x2:"14",y1:"11",y2:"13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sd=["svg",a,[["rect",{width:"16",height:"10",x:"2",y:"7",rx:"2",ry:"2"}],["line",{x1:"22",x2:"22",y1:"11",y2:"13"}],["line",{x1:"6",x2:"6",y1:"11",y2:"13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const id=["svg",a,[["rect",{width:"16",height:"10",x:"2",y:"7",rx:"2",ry:"2"}],["line",{x1:"22",x2:"22",y1:"11",y2:"13"}],["line",{x1:"6",x2:"6",y1:"11",y2:"13"}],["line",{x1:"10",x2:"10",y1:"11",y2:"13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nd=["svg",a,[["path",{d:"M10 17h.01"}],["path",{d:"M10 7v6"}],["path",{d:"M14 7h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"}],["path",{d:"M22 11v2"}],["path",{d:"M6 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const od=["svg",a,[["rect",{width:"16",height:"10",x:"2",y:"7",rx:"2",ry:"2"}],["line",{x1:"22",x2:"22",y1:"11",y2:"13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rd=["svg",a,[["path",{d:"M4.5 3h15"}],["path",{d:"M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3"}],["path",{d:"M6 14h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hd=["svg",a,[["path",{d:"M9 9c-.64.64-1.521.954-2.402 1.165A6 6 0 0 0 8 22a13.96 13.96 0 0 0 9.9-4.1"}],["path",{d:"M10.75 5.093A6 6 0 0 1 22 8c0 2.411-.61 4.68-1.683 6.66"}],["path",{d:"M5.341 10.62a4 4 0 0 0 6.487 1.208M10.62 5.341a4.015 4.015 0 0 1 2.039 2.04"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cd=["svg",a,[["path",{d:"M10.165 6.598C9.954 7.478 9.64 8.36 9 9c-.64.64-1.521.954-2.402 1.165A6 6 0 0 0 8 22c7.732 0 14-6.268 14-14a6 6 0 0 0-11.835-1.402Z"}],["path",{d:"M5.341 10.62a4 4 0 1 0 5.279-5.28"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dd=["svg",a,[["path",{d:"M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"}],["path",{d:"M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"}],["path",{d:"M12 4v6"}],["path",{d:"M2 18h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ld=["svg",a,[["path",{d:"M3 20v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8"}],["path",{d:"M5 10V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4"}],["path",{d:"M3 18h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pd=["svg",a,[["path",{d:"M2 4v16"}],["path",{d:"M2 8h18a2 2 0 0 1 2 2v10"}],["path",{d:"M2 17h20"}],["path",{d:"M6 8v9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ud=["svg",a,[["circle",{cx:"12.5",cy:"8.5",r:"2.5"}],["path",{d:"M12.5 2a6.5 6.5 0 0 0-6.22 4.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3A6.5 6.5 0 0 0 12.5 2Z"}],["path",{d:"m18.5 6 2.19 4.5a6.48 6.48 0 0 1 .31 2 6.49 6.49 0 0 1-2.6 5.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gd=["svg",a,[["path",{d:"M13 13v5"}],["path",{d:"M17 11.47V8"}],["path",{d:"M17 11h1a3 3 0 0 1 2.745 4.211"}],["path",{d:"m2 2 20 20"}],["path",{d:"M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-3"}],["path",{d:"M7.536 7.535C6.766 7.649 6.154 8 5.5 8a2.5 2.5 0 0 1-1.768-4.268"}],["path",{d:"M8.727 3.204C9.306 2.767 9.885 2 11 2c1.56 0 2 1.5 3 1.5s1.72-.5 2.5-.5a1 1 0 1 1 0 5c-.78 0-1.5-.5-2.5-.5a3.149 3.149 0 0 0-.842.12"}],["path",{d:"M9 14.6V18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Md=["svg",a,[["path",{d:"M17 11h1a3 3 0 0 1 0 6h-1"}],["path",{d:"M9 12v6"}],["path",{d:"M13 12v6"}],["path",{d:"M14 7.5c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5a2.5 2.5 0 0 1 0-5c.78 0 1.57.5 2.5.5S9.44 2 11 2s2 1.5 3 1.5 1.72-.5 2.5-.5a2.5 2.5 0 0 1 0 5c-.78 0-1.5-.5-2.5-.5Z"}],["path",{d:"M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vd=["svg",a,[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M13.916 2.314A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.74 7.327A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673 9 9 0 0 1-.585-.665"}],["circle",{cx:"18",cy:"8",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const md=["svg",a,[["path",{d:"M18.8 4A6.3 8.7 0 0 1 20 9"}],["path",{d:"M9 9h.01"}],["circle",{cx:"9",cy:"9",r:"7"}],["rect",{width:"10",height:"6",x:"4",y:"16",rx:"2"}],["path",{d:"M14 19c3 0 4.6-1.6 4.6-1.6"}],["circle",{cx:"20",cy:"16",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fd=["svg",a,[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M15 8h6"}],["path",{d:"M16.243 3.757A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673A9.4 9.4 0 0 1 18.667 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _d=["svg",a,[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742"}],["path",{d:"m2 2 20 20"}],["path",{d:"M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Td=["svg",a,[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M15 8h6"}],["path",{d:"M18 5v6"}],["path",{d:"M20.002 14.464a9 9 0 0 0 .738.863A1 1 0 0 1 20 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 8.75-5.332"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yd=["svg",a,[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M22 8c0-2.3-.8-4.3-2-6"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"}],["path",{d:"M4 2C2.8 3.7 2 5.7 2 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ed=["svg",a,[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ps=["svg",a,[["rect",{width:"13",height:"7",x:"3",y:"3",rx:"1"}],["path",{d:"m22 15-3-3 3-3"}],["rect",{width:"13",height:"7",x:"3",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ks=["svg",a,[["rect",{width:"13",height:"7",x:"8",y:"3",rx:"1"}],["path",{d:"m2 9 3 3-3 3"}],["rect",{width:"13",height:"7",x:"8",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xd=["svg",a,[["rect",{width:"7",height:"13",x:"3",y:"3",rx:"1"}],["path",{d:"m9 22 3-3 3 3"}],["rect",{width:"7",height:"13",x:"14",y:"3",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ld=["svg",a,[["rect",{width:"7",height:"13",x:"3",y:"8",rx:"1"}],["path",{d:"m15 2-3 3-3-3"}],["rect",{width:"7",height:"13",x:"14",y:"8",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ad=["svg",a,[["path",{d:"M12.409 13.017A5 5 0 0 1 22 15c0 3.866-4 7-9 7-4.077 0-8.153-.82-10.371-2.462-.426-.316-.631-.832-.62-1.362C2.118 12.723 2.627 2 10 2a3 3 0 0 1 3 3 2 2 0 0 1-2 2c-1.105 0-1.64-.444-2-1"}],["path",{d:"M15 14a5 5 0 0 0-7.584 2"}],["path",{d:"M9.964 6.825C8.019 7.977 9.5 13 8 15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sd=["svg",a,[["circle",{cx:"18.5",cy:"17.5",r:"3.5"}],["circle",{cx:"5.5",cy:"17.5",r:"3.5"}],["circle",{cx:"15",cy:"5",r:"1"}],["path",{d:"M12 17.5V14l-3-3 4-3 2 3h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wd=["svg",a,[["rect",{x:"14",y:"14",width:"4",height:"6",rx:"2"}],["rect",{x:"6",y:"4",width:"4",height:"6",rx:"2"}],["path",{d:"M6 20h4"}],["path",{d:"M14 10h4"}],["path",{d:"M6 14h2v6"}],["path",{d:"M14 4h2v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bd=["svg",a,[["path",{d:"M10 10h4"}],["path",{d:"M19 7V4a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3"}],["path",{d:"M20 21a2 2 0 0 0 2-2v-3.851c0-1.39-2-2.962-2-4.829V8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v11a2 2 0 0 0 2 2z"}],["path",{d:"M 22 16 L 2 16"}],["path",{d:"M4 21a2 2 0 0 1-2-2v-3.851c0-1.39 2-2.962 2-4.829V8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2z"}],["path",{d:"M9 7V4a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Od=["svg",a,[["circle",{cx:"12",cy:"11.9",r:"2"}],["path",{d:"M6.7 3.4c-.9 2.5 0 5.2 2.2 6.7C6.5 9 3.7 9.6 2 11.6"}],["path",{d:"m8.9 10.1 1.4.8"}],["path",{d:"M17.3 3.4c.9 2.5 0 5.2-2.2 6.7 2.4-1.2 5.2-.6 6.9 1.5"}],["path",{d:"m15.1 10.1-1.4.8"}],["path",{d:"M16.7 20.8c-2.6-.4-4.6-2.6-4.7-5.3-.2 2.6-2.1 4.8-4.7 5.2"}],["path",{d:"M12 13.9v1.6"}],["path",{d:"M13.5 5.4c-1-.2-2-.2-3 0"}],["path",{d:"M17 16.4c.7-.7 1.2-1.6 1.5-2.5"}],["path",{d:"M5.5 13.9c.3.9.8 1.8 1.5 2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rd=["svg",a,[["path",{d:"M16 7h.01"}],["path",{d:"M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20"}],["path",{d:"m20 7 2 .5-2 .5"}],["path",{d:"M10 18v3"}],["path",{d:"M14 17.75V21"}],["path",{d:"M7 18a6 6 0 0 0 3.84-10.61"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Id=["svg",a,[["path",{d:"M11.767 19.089c4.924.868 6.14-6.025 1.216-6.894m-1.216 6.894L5.86 18.047m5.908 1.042-.347 1.97m1.563-8.864c4.924.869 6.14-6.025 1.215-6.893m-1.215 6.893-3.94-.694m5.155-6.2L8.29 4.26m5.908 1.042.348-1.97M7.48 20.364l3.126-17.727"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cd=["svg",a,[["circle",{cx:"9",cy:"9",r:"7"}],["circle",{cx:"15",cy:"15",r:"7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hd=["svg",a,[["path",{d:"M3 3h18"}],["path",{d:"M20 7H8"}],["path",{d:"M20 11H8"}],["path",{d:"M10 19h10"}],["path",{d:"M8 15h12"}],["path",{d:"M4 3v14"}],["circle",{cx:"4",cy:"19",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pd=["svg",a,[["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1"}],["path",{d:"M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kd=["svg",a,[["path",{d:"m7 7 10 10-5 5V2l5 5L7 17"}],["line",{x1:"18",x2:"21",y1:"12",y2:"12"}],["line",{x1:"3",x2:"6",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nd=["svg",a,[["path",{d:"m17 17-5 5V12l-5 5"}],["path",{d:"m2 2 20 20"}],["path",{d:"M14.5 9.5 17 7l-5-5v4.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dd=["svg",a,[["path",{d:"m7 7 10 10-5 5V2l5 5L7 17"}],["path",{d:"M20.83 14.83a4 4 0 0 0 0-5.66"}],["path",{d:"M18 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vd=["svg",a,[["path",{d:"m7 7 10 10-5 5V2l5 5L7 17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ud=["svg",a,[["path",{d:"M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fd=["svg",a,[["path",{d:"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"}],["circle",{cx:"12",cy:"12",r:"4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bd=["svg",a,[["circle",{cx:"11",cy:"13",r:"9"}],["path",{d:"M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95"}],["path",{d:"m22 2-1.5 1.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jd=["svg",a,[["path",{d:"M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gd=["svg",a,[["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"m8 13 4-7 4 7"}],["path",{d:"M9.1 11h5.7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qd=["svg",a,[["path",{d:"M12 6v7"}],["path",{d:"M16 8v3"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M8 8v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zd=["svg",a,[["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"m9 9.5 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xd=["svg",a,[["path",{d:"M2 16V4a2 2 0 0 1 2-2h11"}],["path",{d:"M22 18H11a2 2 0 1 0 0 4h10.5a.5.5 0 0 0 .5-.5v-15a.5.5 0 0 0-.5-.5H11a2 2 0 0 0-2 2v12"}],["path",{d:"M5 14H4a2 2 0 1 0 0 4h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ns=["svg",a,[["path",{d:"M12 17h1.5"}],["path",{d:"M12 22h1.5"}],["path",{d:"M12 2h1.5"}],["path",{d:"M17.5 22H19a1 1 0 0 0 1-1"}],["path",{d:"M17.5 2H19a1 1 0 0 1 1 1v1.5"}],["path",{d:"M20 14v3h-2.5"}],["path",{d:"M20 8.5V10"}],["path",{d:"M4 10V8.5"}],["path",{d:"M4 19.5V14"}],["path",{d:"M4 4.5A2.5 2.5 0 0 1 6.5 2H8"}],["path",{d:"M8 22H6.5a1 1 0 0 1 0-5H8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zd=["svg",a,[["path",{d:"M12 13V7"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"m9 10 3 3 3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $d=["svg",a,[["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M8 12v-2a4 4 0 0 1 8 0v2"}],["circle",{cx:"15",cy:"12",r:"1"}],["circle",{cx:"9",cy:"12",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wd=["svg",a,[["path",{d:"M16 8.2A2.22 2.22 0 0 0 13.8 6c-.8 0-1.4.3-1.8.9-.4-.6-1-.9-1.8-.9A2.22 2.22 0 0 0 8 8.2c0 .6.3 1.2.7 1.6A226.652 226.652 0 0 0 12 13a404 404 0 0 0 3.3-3.1 2.413 2.413 0 0 0 .7-1.7"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kd=["svg",a,[["path",{d:"m20 13.7-2.1-2.1a2 2 0 0 0-2.8 0L9.7 17"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["circle",{cx:"10",cy:"8",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yd=["svg",a,[["path",{d:"m19 3 1 1"}],["path",{d:"m20 2-4.5 4.5"}],["path",{d:"M20 8v13a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H14"}],["circle",{cx:"14",cy:"8",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jd=["svg",a,[["path",{d:"M18 6V4a2 2 0 1 0-4 0v2"}],["path",{d:"M20 15v6a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H10"}],["rect",{x:"12",y:"6",width:"8",height:"5",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qd=["svg",a,[["path",{d:"M10 2v8l3-3 3 3V2"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tl=["svg",a,[["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M9 10h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const el=["svg",a,[["path",{d:"M12 21V7"}],["path",{d:"m16 12 2 2 4-4"}],["path",{d:"M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const al=["svg",a,[["path",{d:"M12 7v14"}],["path",{d:"M16 12h2"}],["path",{d:"M16 8h2"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}],["path",{d:"M6 12h2"}],["path",{d:"M6 8h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sl=["svg",a,[["path",{d:"M12 7v14"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const il=["svg",a,[["path",{d:"M12 7v6"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M9 10h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nl=["svg",a,[["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M8 11h8"}],["path",{d:"M8 7h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ol=["svg",a,[["path",{d:"M10 13h4"}],["path",{d:"M12 6v7"}],["path",{d:"M16 8V6H8v2"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rl=["svg",a,[["path",{d:"M12 13V7"}],["path",{d:"M18 2h1a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2"}],["path",{d:"m9 10 3-3 3 3"}],["path",{d:"m9 5 3-3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hl=["svg",a,[["path",{d:"M12 13V7"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"m9 10 3-3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cl=["svg",a,[["path",{d:"M15 13a3 3 0 1 0-6 0"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["circle",{cx:"12",cy:"8",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dl=["svg",a,[["path",{d:"m14.5 7-5 5"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"m9.5 7 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ll=["svg",a,[["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pl=["svg",a,[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"}],["path",{d:"m9 10 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ul=["svg",a,[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"}],["line",{x1:"15",x2:"9",y1:"10",y2:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gl=["svg",a,[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"}],["line",{x1:"12",x2:"12",y1:"7",y2:"13"}],["line",{x1:"15",x2:"9",y1:"10",y2:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ml=["svg",a,[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"}],["path",{d:"m14.5 7.5-5 5"}],["path",{d:"m9.5 7.5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vl=["svg",a,[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ml=["svg",a,[["path",{d:"M4 9V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"}],["path",{d:"M8 8v1"}],["path",{d:"M12 8v1"}],["path",{d:"M16 8v1"}],["rect",{width:"20",height:"12",x:"2",y:"9",rx:"2"}],["circle",{cx:"8",cy:"15",r:"2"}],["circle",{cx:"16",cy:"15",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fl=["svg",a,[["path",{d:"M12 6V2H8"}],["path",{d:"m8 18-4 4V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2Z"}],["path",{d:"M2 12h2"}],["path",{d:"M9 11v2"}],["path",{d:"M15 11v2"}],["path",{d:"M20 12h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _l=["svg",a,[["path",{d:"M13.67 8H18a2 2 0 0 1 2 2v4.33"}],["path",{d:"M2 14h2"}],["path",{d:"M20 14h2"}],["path",{d:"M22 22 2 2"}],["path",{d:"M8 8H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 1.414-.586"}],["path",{d:"M9 13v2"}],["path",{d:"M9.67 4H12v2.33"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tl=["svg",a,[["path",{d:"M12 8V4H8"}],["rect",{width:"16",height:"12",x:"4",y:"8",rx:"2"}],["path",{d:"M2 14h2"}],["path",{d:"M20 14h2"}],["path",{d:"M15 13v2"}],["path",{d:"M9 13v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yl=["svg",a,[["path",{d:"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"}],["path",{d:"m3.3 7 8.7 5 8.7-5"}],["path",{d:"M12 22V12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const El=["svg",a,[["path",{d:"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z"}],["path",{d:"m7 16.5-4.74-2.85"}],["path",{d:"m7 16.5 5-3"}],["path",{d:"M7 16.5v5.17"}],["path",{d:"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z"}],["path",{d:"m17 16.5-5-3"}],["path",{d:"m17 16.5 4.74-2.85"}],["path",{d:"M17 16.5v5.17"}],["path",{d:"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z"}],["path",{d:"M12 8 7.26 5.15"}],["path",{d:"m12 8 4.74-2.85"}],["path",{d:"M12 13.5V8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ds=["svg",a,[["path",{d:"M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"}],["path",{d:"M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xl=["svg",a,[["path",{d:"M16 3h3v18h-3"}],["path",{d:"M8 21H5V3h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ll=["svg",a,[["path",{d:"M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"}],["path",{d:"M9 13a4.5 4.5 0 0 0 3-4"}],["path",{d:"M6.003 5.125A3 3 0 0 0 6.401 6.5"}],["path",{d:"M3.477 10.896a4 4 0 0 1 .585-.396"}],["path",{d:"M6 18a4 4 0 0 1-1.967-.516"}],["path",{d:"M12 13h4"}],["path",{d:"M12 18h6a2 2 0 0 1 2 2v1"}],["path",{d:"M12 8h8"}],["path",{d:"M16 8V5a2 2 0 0 1 2-2"}],["circle",{cx:"16",cy:"13",r:".5"}],["circle",{cx:"18",cy:"3",r:".5"}],["circle",{cx:"20",cy:"21",r:".5"}],["circle",{cx:"20",cy:"8",r:".5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Al=["svg",a,[["path",{d:"M12 5a3 3 0 1 0-5.997.142 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588 4 4 0 0 0 7.636 2.106 3.2 3.2 0 0 0 .164-.546c.028-.13.306-.13.335 0a3.2 3.2 0 0 0 .163.546 4 4 0 0 0 7.636-2.106 4 4 0 0 0 .556-6.588 4 4 0 0 0-2.526-5.77A3 3 0 1 0 12 5"}],["path",{d:"M17.599 6.5a3 3 0 0 0 .399-1.375"}],["path",{d:"M6.003 5.125A3 3 0 0 0 6.401 6.5"}],["path",{d:"M3.477 10.896a4 4 0 0 1 .585-.396"}],["path",{d:"M19.938 10.5a4 4 0 0 1 .585.396"}],["path",{d:"M6 18a4 4 0 0 1-1.967-.516"}],["path",{d:"M19.967 17.484A4 4 0 0 1 18 18"}],["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"m15.7 10.4-.9.4"}],["path",{d:"m9.2 13.2-.9.4"}],["path",{d:"m13.6 15.7-.4-.9"}],["path",{d:"m10.8 9.2-.4-.9"}],["path",{d:"m15.7 13.5-.9-.4"}],["path",{d:"m9.2 10.9-.9-.4"}],["path",{d:"m10.5 15.7.4-.9"}],["path",{d:"m13.1 9.2.4-.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sl=["svg",a,[["path",{d:"M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"}],["path",{d:"M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"}],["path",{d:"M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"}],["path",{d:"M17.599 6.5a3 3 0 0 0 .399-1.375"}],["path",{d:"M6.003 5.125A3 3 0 0 0 6.401 6.5"}],["path",{d:"M3.477 10.896a4 4 0 0 1 .585-.396"}],["path",{d:"M19.938 10.5a4 4 0 0 1 .585.396"}],["path",{d:"M6 18a4 4 0 0 1-1.967-.516"}],["path",{d:"M19.967 17.484A4 4 0 0 1 18 18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wl=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M12 9v6"}],["path",{d:"M16 15v6"}],["path",{d:"M16 3v6"}],["path",{d:"M3 15h18"}],["path",{d:"M3 9h18"}],["path",{d:"M8 15v6"}],["path",{d:"M8 3v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bl=["svg",a,[["path",{d:"M12 12h.01"}],["path",{d:"M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"}],["path",{d:"M22 13a18.15 18.15 0 0 1-20 0"}],["rect",{width:"20",height:"14",x:"2",y:"6",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ol=["svg",a,[["path",{d:"M10 20v2"}],["path",{d:"M14 20v2"}],["path",{d:"M18 20v2"}],["path",{d:"M21 20H3"}],["path",{d:"M6 20v2"}],["path",{d:"M8 16V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v12"}],["rect",{x:"4",y:"6",width:"16",height:"10",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rl=["svg",a,[["path",{d:"M12 11v4"}],["path",{d:"M14 13h-4"}],["path",{d:"M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"}],["path",{d:"M18 6v14"}],["path",{d:"M6 6v14"}],["rect",{width:"20",height:"14",x:"2",y:"6",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Il=["svg",a,[["path",{d:"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"}],["rect",{width:"20",height:"14",x:"2",y:"6",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cl=["svg",a,[["rect",{x:"8",y:"8",width:"8",height:"8",rx:"2"}],["path",{d:"M4 10a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2"}],["path",{d:"M14 20a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hl=["svg",a,[["path",{d:"m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"}],["path",{d:"M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pl=["svg",a,[["path",{d:"M15 7.13V6a3 3 0 0 0-5.14-2.1L8 2"}],["path",{d:"M14.12 3.88 16 2"}],["path",{d:"M22 13h-4v-2a4 4 0 0 0-4-4h-1.3"}],["path",{d:"M20.97 5c0 2.1-1.6 3.8-3.5 4"}],["path",{d:"m2 2 20 20"}],["path",{d:"M7.7 7.7A4 4 0 0 0 6 11v3a6 6 0 0 0 11.13 3.13"}],["path",{d:"M12 20v-8"}],["path",{d:"M6 13H2"}],["path",{d:"M3 21c0-2.1 1.7-3.9 3.8-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kl=["svg",a,[["path",{d:"M12.765 21.522a.5.5 0 0 1-.765-.424v-8.196a.5.5 0 0 1 .765-.424l5.878 3.674a1 1 0 0 1 0 1.696z"}],["path",{d:"M14.12 3.88 16 2"}],["path",{d:"M18 11a4 4 0 0 0-4-4h-4a4 4 0 0 0-4 4v3a6.1 6.1 0 0 0 2 4.5"}],["path",{d:"M20.97 5c0 2.1-1.6 3.8-3.5 4"}],["path",{d:"M3 21c0-2.1 1.7-3.9 3.8-4"}],["path",{d:"M6 13H2"}],["path",{d:"M6.53 9C4.6 8.8 3 7.1 3 5"}],["path",{d:"m8 2 1.88 1.88"}],["path",{d:"M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nl=["svg",a,[["path",{d:"m8 2 1.88 1.88"}],["path",{d:"M14.12 3.88 16 2"}],["path",{d:"M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"}],["path",{d:"M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"}],["path",{d:"M12 20v-9"}],["path",{d:"M6.53 9C4.6 8.8 3 7.1 3 5"}],["path",{d:"M6 13H2"}],["path",{d:"M3 21c0-2.1 1.7-3.9 3.8-4"}],["path",{d:"M20.97 5c0 2.1-1.6 3.8-3.5 4"}],["path",{d:"M22 13h-4"}],["path",{d:"M17.2 17c2.1.1 3.8 1.9 3.8 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dl=["svg",a,[["path",{d:"M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"}],["path",{d:"M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"}],["path",{d:"M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"}],["path",{d:"M10 6h4"}],["path",{d:"M10 10h4"}],["path",{d:"M10 14h4"}],["path",{d:"M10 18h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vl=["svg",a,[["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2",ry:"2"}],["path",{d:"M9 22v-4h6v4"}],["path",{d:"M8 6h.01"}],["path",{d:"M16 6h.01"}],["path",{d:"M12 6h.01"}],["path",{d:"M12 10h.01"}],["path",{d:"M12 14h.01"}],["path",{d:"M16 10h.01"}],["path",{d:"M16 14h.01"}],["path",{d:"M8 10h.01"}],["path",{d:"M8 14h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ul=["svg",a,[["path",{d:"M4 6 2 7"}],["path",{d:"M10 6h4"}],["path",{d:"m22 7-2-1"}],["rect",{width:"16",height:"16",x:"4",y:"3",rx:"2"}],["path",{d:"M4 11h16"}],["path",{d:"M8 15h.01"}],["path",{d:"M16 15h.01"}],["path",{d:"M6 19v2"}],["path",{d:"M18 21v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fl=["svg",a,[["path",{d:"M8 6v6"}],["path",{d:"M15 6v6"}],["path",{d:"M2 12h19.6"}],["path",{d:"M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"}],["circle",{cx:"7",cy:"18",r:"2"}],["path",{d:"M9 18h5"}],["circle",{cx:"16",cy:"18",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bl=["svg",a,[["path",{d:"M10 3h.01"}],["path",{d:"M14 2h.01"}],["path",{d:"m2 9 20-5"}],["path",{d:"M12 12V6.5"}],["rect",{width:"16",height:"10",x:"4",y:"12",rx:"3"}],["path",{d:"M9 12v5"}],["path",{d:"M15 12v5"}],["path",{d:"M4 17h16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jl=["svg",a,[["path",{d:"M17 21v-2a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1"}],["path",{d:"M19 15V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V9"}],["path",{d:"M21 21v-2h-4"}],["path",{d:"M3 5h4V3"}],["path",{d:"M7 5a1 1 0 0 1 1 1v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1V3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gl=["svg",a,[["circle",{cx:"9",cy:"7",r:"2"}],["path",{d:"M7.2 7.9 3 11v9c0 .6.4 1 1 1h16c.6 0 1-.4 1-1v-9c0-2-3-6-7-8l-3.6 2.6"}],["path",{d:"M16 13H3"}],["path",{d:"M16 17H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ql=["svg",a,[["path",{d:"M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"}],["path",{d:"M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"}],["path",{d:"M2 21h20"}],["path",{d:"M7 8v3"}],["path",{d:"M12 8v3"}],["path",{d:"M17 8v3"}],["path",{d:"M7 4h.01"}],["path",{d:"M12 4h.01"}],["path",{d:"M17 4h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zl=["svg",a,[["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2"}],["line",{x1:"8",x2:"16",y1:"6",y2:"6"}],["line",{x1:"16",x2:"16",y1:"14",y2:"18"}],["path",{d:"M16 10h.01"}],["path",{d:"M12 10h.01"}],["path",{d:"M8 10h.01"}],["path",{d:"M12 14h.01"}],["path",{d:"M8 14h.01"}],["path",{d:"M12 18h.01"}],["path",{d:"M8 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xl=["svg",a,[["path",{d:"M11 14h1v4"}],["path",{d:"M16 2v4"}],["path",{d:"M3 10h18"}],["path",{d:"M8 2v4"}],["rect",{x:"3",y:"4",width:"18",height:"18",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zl=["svg",a,[["path",{d:"m14 18 4 4 4-4"}],["path",{d:"M16 2v4"}],["path",{d:"M18 14v8"}],["path",{d:"M21 11.354V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7.343"}],["path",{d:"M3 10h18"}],["path",{d:"M8 2v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $l=["svg",a,[["path",{d:"m14 18 4-4 4 4"}],["path",{d:"M16 2v4"}],["path",{d:"M18 22v-8"}],["path",{d:"M21 11.343V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9"}],["path",{d:"M3 10h18"}],["path",{d:"M8 2v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wl=["svg",a,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["path",{d:"M21 14V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8"}],["path",{d:"M3 10h18"}],["path",{d:"m16 20 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kl=["svg",a,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M3 10h18"}],["path",{d:"m9 16 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yl=["svg",a,[["path",{d:"M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"}],["path",{d:"M16 2v4"}],["path",{d:"M8 2v4"}],["path",{d:"M3 10h5"}],["path",{d:"M17.5 17.5 16 16.3V14"}],["circle",{cx:"16",cy:"16",r:"6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jl=["svg",a,[["path",{d:"m15.2 16.9-.9-.4"}],["path",{d:"m15.2 19.1-.9.4"}],["path",{d:"M16 2v4"}],["path",{d:"m16.9 15.2-.4-.9"}],["path",{d:"m16.9 20.8-.4.9"}],["path",{d:"m19.5 14.3-.4.9"}],["path",{d:"m19.5 21.7-.4-.9"}],["path",{d:"M21 10.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"}],["path",{d:"m21.7 16.5-.9.4"}],["path",{d:"m21.7 19.5-.9-.4"}],["path",{d:"M3 10h18"}],["path",{d:"M8 2v4"}],["circle",{cx:"18",cy:"18",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ql=["svg",a,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M3 10h18"}],["path",{d:"M8 14h.01"}],["path",{d:"M12 14h.01"}],["path",{d:"M16 14h.01"}],["path",{d:"M8 18h.01"}],["path",{d:"M12 18h.01"}],["path",{d:"M16 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tp=["svg",a,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["path",{d:"M21 17V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11Z"}],["path",{d:"M3 10h18"}],["path",{d:"M15 22v-4a2 2 0 0 1 2-2h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ep=["svg",a,[["path",{d:"M3 10h18V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7"}],["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["path",{d:"M21.29 14.7a2.43 2.43 0 0 0-2.65-.52c-.3.12-.57.3-.8.53l-.34.34-.35-.34a2.43 2.43 0 0 0-2.65-.53c-.3.12-.56.3-.79.53-.95.94-1 2.53.2 3.74L17.5 22l3.6-3.55c1.2-1.21 1.14-2.8.19-3.74Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ap=["svg",a,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M3 10h18"}],["path",{d:"M10 16h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sp=["svg",a,[["path",{d:"M16 19h6"}],["path",{d:"M16 2v4"}],["path",{d:"M21 15V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.5"}],["path",{d:"M3 10h18"}],["path",{d:"M8 2v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ip=["svg",a,[["path",{d:"M4.2 4.2A2 2 0 0 0 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 1.82-1.18"}],["path",{d:"M21 15.5V6a2 2 0 0 0-2-2H9.5"}],["path",{d:"M16 2v4"}],["path",{d:"M3 10h7"}],["path",{d:"M21 10h-5.5"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const np=["svg",a,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M3 10h18"}],["path",{d:"M10 16h4"}],["path",{d:"M12 14v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const op=["svg",a,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["path",{d:"M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8"}],["path",{d:"M3 10h18"}],["path",{d:"M16 19h6"}],["path",{d:"M19 16v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rp=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M16 2v4"}],["path",{d:"M3 10h18"}],["path",{d:"M8 2v4"}],["path",{d:"M17 14h-6"}],["path",{d:"M13 18H7"}],["path",{d:"M7 14h.01"}],["path",{d:"M17 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hp=["svg",a,[["path",{d:"M16 2v4"}],["path",{d:"M21 11.75V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7.25"}],["path",{d:"m22 22-1.875-1.875"}],["path",{d:"M3 10h18"}],["path",{d:"M8 2v4"}],["circle",{cx:"18",cy:"18",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cp=["svg",a,[["path",{d:"M11 10v4h4"}],["path",{d:"m11 14 1.535-1.605a5 5 0 0 1 8 1.5"}],["path",{d:"M16 2v4"}],["path",{d:"m21 18-1.535 1.605a5 5 0 0 1-8-1.5"}],["path",{d:"M21 22v-4h-4"}],["path",{d:"M21 8.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4.3"}],["path",{d:"M3 10h4"}],["path",{d:"M8 2v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dp=["svg",a,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["path",{d:"M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8"}],["path",{d:"M3 10h18"}],["path",{d:"m17 22 5-5"}],["path",{d:"m17 17 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lp=["svg",a,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M3 10h18"}],["path",{d:"m14 14-4 4"}],["path",{d:"m10 14 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pp=["svg",a,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M3 10h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const up=["svg",a,[["line",{x1:"2",x2:"22",y1:"2",y2:"22"}],["path",{d:"M7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16"}],["path",{d:"M9.5 4h5L17 7h3a2 2 0 0 1 2 2v7.5"}],["path",{d:"M14.121 15.121A3 3 0 1 1 9.88 10.88"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gp=["svg",a,[["path",{d:"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"}],["circle",{cx:"12",cy:"13",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mp=["svg",a,[["path",{d:"M5.7 21a2 2 0 0 1-3.5-2l8.6-14a6 6 0 0 1 10.4 6 2 2 0 1 1-3.464-2 2 2 0 1 0-3.464-2Z"}],["path",{d:"M17.75 7 15 2.1"}],["path",{d:"M10.9 4.8 13 9"}],["path",{d:"m7.9 9.7 2 4.4"}],["path",{d:"M4.9 14.7 7 18.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vp=["svg",a,[["path",{d:"m8.5 8.5-1 1a4.95 4.95 0 0 0 7 7l1-1"}],["path",{d:"M11.843 6.187A4.947 4.947 0 0 1 16.5 7.5a4.947 4.947 0 0 1 1.313 4.657"}],["path",{d:"M14 16.5V14"}],["path",{d:"M14 6.5v1.843"}],["path",{d:"M10 10v7.5"}],["path",{d:"m16 7 1-5 1.367.683A3 3 0 0 0 19.708 3H21v1.292a3 3 0 0 0 .317 1.341L22 7l-5 1"}],["path",{d:"m8 17-1 5-1.367-.683A3 3 0 0 0 4.292 21H3v-1.292a3 3 0 0 0-.317-1.341L2 17l5-1"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mp=["svg",a,[["path",{d:"m9.5 7.5-2 2a4.95 4.95 0 1 0 7 7l2-2a4.95 4.95 0 1 0-7-7Z"}],["path",{d:"M14 6.5v10"}],["path",{d:"M10 7.5v10"}],["path",{d:"m16 7 1-5 1.37.68A3 3 0 0 0 19.7 3H21v1.3c0 .46.1.92.32 1.33L22 7l-5 1"}],["path",{d:"m8 17-1 5-1.37-.68A3 3 0 0 0 4.3 21H3v-1.3a3 3 0 0 0-.32-1.33L2 17l5-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fp=["svg",a,[["path",{d:"M12 22v-4"}],["path",{d:"M7 12c-1.5 0-4.5 1.5-5 3 3.5 1.5 6 1 6 1-1.5 1.5-2 3.5-2 5 2.5 0 4.5-1.5 6-3 1.5 1.5 3.5 3 6 3 0-1.5-.5-3.5-2-5 0 0 2.5.5 6-1-.5-1.5-3.5-3-5-3 1.5-1 4-4 4-6-2.5 0-5.5 1.5-7 3 0-2.5-.5-5-2-7-1.5 2-2 4.5-2 7-1.5-1.5-4.5-3-7-3 0 2 2.5 5 4 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _p=["svg",a,[["path",{d:"M10.5 5H19a2 2 0 0 1 2 2v8.5"}],["path",{d:"M17 11h-.5"}],["path",{d:"M19 19H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2"}],["path",{d:"m2 2 20 20"}],["path",{d:"M7 11h4"}],["path",{d:"M7 15h2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vs=["svg",a,[["rect",{width:"18",height:"14",x:"3",y:"5",rx:"2",ry:"2"}],["path",{d:"M7 15h4M15 15h2M7 11h2M13 11h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tp=["svg",a,[["path",{d:"m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8"}],["path",{d:"M7 14h.01"}],["path",{d:"M17 14h.01"}],["rect",{width:"18",height:"8",x:"3",y:"10",rx:"2"}],["path",{d:"M5 18v2"}],["path",{d:"M19 18v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yp=["svg",a,[["path",{d:"M10 2h4"}],["path",{d:"m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8"}],["path",{d:"M7 14h.01"}],["path",{d:"M17 14h.01"}],["rect",{width:"18",height:"8",x:"3",y:"10",rx:"2"}],["path",{d:"M5 18v2"}],["path",{d:"M19 18v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ep=["svg",a,[["path",{d:"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"}],["circle",{cx:"7",cy:"17",r:"2"}],["path",{d:"M9 17h6"}],["circle",{cx:"17",cy:"17",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xp=["svg",a,[["path",{d:"M18 19V9a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v8a2 2 0 0 0 2 2h2"}],["path",{d:"M2 9h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H2"}],["path",{d:"M22 17v1a1 1 0 0 1-1 1H10v-9a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v9"}],["circle",{cx:"8",cy:"19",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lp=["svg",a,[["path",{d:"M2.27 21.7s9.87-3.5 12.73-6.36a4.5 4.5 0 0 0-6.36-6.37C5.77 11.84 2.27 21.7 2.27 21.7zM8.64 14l-2.05-2.04M15.34 15l-2.46-2.46"}],["path",{d:"M22 9s-1.33-2-3.5-2C16.86 7 15 9 15 9s1.33 2 3.5 2S22 9 22 9z"}],["path",{d:"M15 2s-2 1.33-2 3.5S15 9 15 9s2-1.84 2-3.5C17 3.33 15 2 15 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ap=["svg",a,[["circle",{cx:"7",cy:"12",r:"3"}],["path",{d:"M10 9v6"}],["circle",{cx:"17",cy:"12",r:"3"}],["path",{d:"M14 7v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sp=["svg",a,[["path",{d:"m3 15 4-8 4 8"}],["path",{d:"M4 13h6"}],["circle",{cx:"18",cy:"12",r:"3"}],["path",{d:"M21 9v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wp=["svg",a,[["path",{d:"m3 15 4-8 4 8"}],["path",{d:"M4 13h6"}],["path",{d:"M15 11h4.5a2 2 0 0 1 0 4H15V7h4a2 2 0 0 1 0 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bp=["svg",a,[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["circle",{cx:"8",cy:"10",r:"2"}],["path",{d:"M8 12h8"}],["circle",{cx:"16",cy:"10",r:"2"}],["path",{d:"m6 20 .7-2.9A1.4 1.4 0 0 1 8.1 16h7.8a1.4 1.4 0 0 1 1.4 1l.7 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Op=["svg",a,[["path",{d:"M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"}],["path",{d:"M2 12a9 9 0 0 1 8 8"}],["path",{d:"M2 16a5 5 0 0 1 4 4"}],["line",{x1:"2",x2:"2.01",y1:"20",y2:"20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rp=["svg",a,[["path",{d:"M22 20v-9H2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2Z"}],["path",{d:"M18 11V4H6v7"}],["path",{d:"M15 22v-4a3 3 0 0 0-3-3a3 3 0 0 0-3 3v4"}],["path",{d:"M22 11V9"}],["path",{d:"M2 11V9"}],["path",{d:"M6 4V2"}],["path",{d:"M18 4V2"}],["path",{d:"M10 4V2"}],["path",{d:"M14 4V2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ip=["svg",a,[["path",{d:"M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z"}],["path",{d:"M8 14v.5"}],["path",{d:"M16 14v.5"}],["path",{d:"M11.25 16.25h1.5L12 17l-.75-.75Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cp=["svg",a,[["path",{d:"M16.75 12h3.632a1 1 0 0 1 .894 1.447l-2.034 4.069a1 1 0 0 1-1.708.134l-2.124-2.97"}],["path",{d:"M17.106 9.053a1 1 0 0 1 .447 1.341l-3.106 6.211a1 1 0 0 1-1.342.447L3.61 12.3a2.92 2.92 0 0 1-1.3-3.91L3.69 5.6a2.92 2.92 0 0 1 3.92-1.3z"}],["path",{d:"M2 19h3.76a2 2 0 0 0 1.8-1.1L9 15"}],["path",{d:"M2 21v-4"}],["path",{d:"M7 9h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Us=["svg",a,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M7 11.207a.5.5 0 0 1 .146-.353l2-2a.5.5 0 0 1 .708 0l3.292 3.292a.5.5 0 0 0 .708 0l4.292-4.292a.5.5 0 0 1 .854.353V16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fs=["svg",a,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["rect",{x:"7",y:"13",width:"9",height:"4",rx:"1"}],["rect",{x:"7",y:"5",width:"12",height:"4",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hp=["svg",a,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M7 11h8"}],["path",{d:"M7 16h3"}],["path",{d:"M7 6h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pp=["svg",a,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M7 11h8"}],["path",{d:"M7 16h12"}],["path",{d:"M7 6h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kp=["svg",a,[["path",{d:"M11 13v4"}],["path",{d:"M15 5v4"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["rect",{x:"7",y:"13",width:"9",height:"4",rx:"1"}],["rect",{x:"7",y:"5",width:"12",height:"4",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bs=["svg",a,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M7 16h8"}],["path",{d:"M7 11h12"}],["path",{d:"M7 6h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const js=["svg",a,[["path",{d:"M9 5v4"}],["rect",{width:"4",height:"6",x:"7",y:"9",rx:"1"}],["path",{d:"M9 15v2"}],["path",{d:"M17 3v2"}],["rect",{width:"4",height:"8",x:"15",y:"5",rx:"1"}],["path",{d:"M17 13v3"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gs=["svg",a,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["rect",{x:"15",y:"5",width:"4",height:"12",rx:"1"}],["rect",{x:"7",y:"8",width:"4",height:"9",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Np=["svg",a,[["path",{d:"M13 17V9"}],["path",{d:"M18 17v-3"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M8 17V5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qs=["svg",a,[["path",{d:"M13 17V9"}],["path",{d:"M18 17V5"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M8 17v-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dp=["svg",a,[["path",{d:"M11 13H7"}],["path",{d:"M19 9h-4"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["rect",{x:"15",y:"5",width:"4",height:"12",rx:"1"}],["rect",{x:"7",y:"8",width:"4",height:"9",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zs=["svg",a,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M18 17V9"}],["path",{d:"M13 17V5"}],["path",{d:"M8 17v-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vp=["svg",a,[["path",{d:"M10 6h8"}],["path",{d:"M12 16h6"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M8 11h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xs=["svg",a,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"m19 9-5 5-4-4-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Up=["svg",a,[["path",{d:"m13.11 7.664 1.78 2.672"}],["path",{d:"m14.162 12.788-3.324 1.424"}],["path",{d:"m20 4-6.06 1.515"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["circle",{cx:"12",cy:"6",r:"2"}],["circle",{cx:"16",cy:"12",r:"2"}],["circle",{cx:"9",cy:"15",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fp=["svg",a,[["path",{d:"M12 20V10"}],["path",{d:"M18 20v-4"}],["path",{d:"M6 20V4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zs=["svg",a,[["line",{x1:"12",x2:"12",y1:"20",y2:"10"}],["line",{x1:"18",x2:"18",y1:"20",y2:"4"}],["line",{x1:"6",x2:"6",y1:"20",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $s=["svg",a,[["line",{x1:"18",x2:"18",y1:"20",y2:"10"}],["line",{x1:"12",x2:"12",y1:"20",y2:"4"}],["line",{x1:"6",x2:"6",y1:"20",y2:"14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bp=["svg",a,[["path",{d:"M12 16v5"}],["path",{d:"M16 14v7"}],["path",{d:"M20 10v11"}],["path",{d:"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"}],["path",{d:"M4 18v3"}],["path",{d:"M8 14v7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ws=["svg",a,[["path",{d:"M8 6h10"}],["path",{d:"M6 12h9"}],["path",{d:"M11 18h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ks=["svg",a,[["path",{d:"M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z"}],["path",{d:"M21.21 15.89A10 10 0 1 1 8 2.83"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ys=["svg",a,[["circle",{cx:"7.5",cy:"7.5",r:".5",fill:"currentColor"}],["circle",{cx:"18.5",cy:"5.5",r:".5",fill:"currentColor"}],["circle",{cx:"11.5",cy:"11.5",r:".5",fill:"currentColor"}],["circle",{cx:"7.5",cy:"16.5",r:".5",fill:"currentColor"}],["circle",{cx:"17.5",cy:"14.5",r:".5",fill:"currentColor"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jp=["svg",a,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M7 16c.5-2 1.5-7 4-7 2 0 2 3 4 3 2.5 0 4.5-5 5-7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gp=["svg",a,[["path",{d:"M18 6 7 17l-5-5"}],["path",{d:"m22 10-7.5 7.5L13 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qp=["svg",a,[["path",{d:"M20 6 9 17l-5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zp=["svg",a,[["path",{d:"M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z"}],["path",{d:"M6 17h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xp=["svg",a,[["path",{d:"M2 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3Z"}],["path",{d:"M12 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3Z"}],["path",{d:"M7 14c3.22-2.91 4.29-8.75 5-12 1.66 2.38 4.94 9 5 12"}],["path",{d:"M22 9c-4.29 0-7.14-2.33-10-7 5.71 0 10 4.67 10 7Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zp=["svg",a,[["path",{d:"m6 9 6 6 6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $p=["svg",a,[["path",{d:"m17 18-6-6 6-6"}],["path",{d:"M7 6v12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wp=["svg",a,[["path",{d:"m7 18 6-6-6-6"}],["path",{d:"M17 6v12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kp=["svg",a,[["path",{d:"m15 18-6-6 6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yp=["svg",a,[["path",{d:"m9 18 6-6-6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jp=["svg",a,[["path",{d:"m18 15-6-6-6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qp=["svg",a,[["path",{d:"m7 20 5-5 5 5"}],["path",{d:"m7 4 5 5 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t4=["svg",a,[["path",{d:"m7 6 5 5 5-5"}],["path",{d:"m7 13 5 5 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e4=["svg",a,[["path",{d:"m18 8 4 4-4 4"}],["path",{d:"m6 8-4 4 4 4"}],["path",{d:"M8 12h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M16 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a4=["svg",a,[["path",{d:"m9 7-5 5 5 5"}],["path",{d:"m15 7 5 5-5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s4=["svg",a,[["path",{d:"m11 17-5-5 5-5"}],["path",{d:"m18 17-5-5 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i4=["svg",a,[["path",{d:"m20 17-5-5 5-5"}],["path",{d:"m4 17 5-5-5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n4=["svg",a,[["path",{d:"m6 17 5-5-5-5"}],["path",{d:"m13 17 5-5-5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o4=["svg",a,[["path",{d:"m7 15 5 5 5-5"}],["path",{d:"m7 9 5-5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r4=["svg",a,[["path",{d:"m17 11-5-5-5 5"}],["path",{d:"m17 18-5-5-5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"4"}],["line",{x1:"21.17",x2:"12",y1:"8",y2:"8"}],["line",{x1:"3.95",x2:"8.54",y1:"6.06",y2:"14"}],["line",{x1:"10.88",x2:"15.46",y1:"21.94",y2:"14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c4=["svg",a,[["path",{d:"M10 9h4"}],["path",{d:"M12 7v5"}],["path",{d:"M14 22v-4a2 2 0 0 0-4 0v4"}],["path",{d:"M18 22V5.618a1 1 0 0 0-.553-.894l-4.553-2.277a2 2 0 0 0-1.788 0L6.553 4.724A1 1 0 0 0 6 5.618V22"}],["path",{d:"m18 7 3.447 1.724a1 1 0 0 1 .553.894V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.618a1 1 0 0 1 .553-.894L6 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d4=["svg",a,[["path",{d:"M12 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h13"}],["path",{d:"M18 8c0-2.5-2-2.5-2-5"}],["path",{d:"m2 2 20 20"}],["path",{d:"M21 12a1 1 0 0 1 1 1v2a1 1 0 0 1-.5.866"}],["path",{d:"M22 8c0-2.5-2-2.5-2-5"}],["path",{d:"M7 12v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l4=["svg",a,[["path",{d:"M17 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h14"}],["path",{d:"M18 8c0-2.5-2-2.5-2-5"}],["path",{d:"M21 16a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"}],["path",{d:"M22 8c0-2.5-2-2.5-2-5"}],["path",{d:"M7 12v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Js=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qs=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 8v8"}],["path",{d:"m8 12 4 4 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M16 12H8"}],["path",{d:"m12 8-4 4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e2=["svg",a,[["path",{d:"M2 12a10 10 0 1 1 10 10"}],["path",{d:"m2 22 10-10"}],["path",{d:"M8 22H2v-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a2=["svg",a,[["path",{d:"M12 22a10 10 0 1 1 10-10"}],["path",{d:"M22 22 12 12"}],["path",{d:"M22 16v6h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s2=["svg",a,[["path",{d:"M2 8V2h6"}],["path",{d:"m2 2 10 10"}],["path",{d:"M12 2A10 10 0 1 1 2 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i2=["svg",a,[["path",{d:"M22 12A10 10 0 1 1 12 2"}],["path",{d:"M22 2 12 12"}],["path",{d:"M16 2h6v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M8 12h8"}],["path",{d:"m12 16 4-4-4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m16 12-4-4-4 4"}],["path",{d:"M12 16V8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r2=["svg",a,[["path",{d:"M21.801 10A10 10 0 1 1 17 3.335"}],["path",{d:"m9 11 3 3L22 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m9 12 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m16 10-4 4-4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m14 16-4-4 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m10 8 4 4-4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m8 14 4-4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p4=["svg",a,[["path",{d:"M10.1 2.182a10 10 0 0 1 3.8 0"}],["path",{d:"M13.9 21.818a10 10 0 0 1-3.8 0"}],["path",{d:"M17.609 3.721a10 10 0 0 1 2.69 2.7"}],["path",{d:"M2.182 13.9a10 10 0 0 1 0-3.8"}],["path",{d:"M20.279 17.609a10 10 0 0 1-2.7 2.69"}],["path",{d:"M21.818 10.1a10 10 0 0 1 0 3.8"}],["path",{d:"M3.721 6.391a10 10 0 0 1 2.7-2.69"}],["path",{d:"M6.391 20.279a10 10 0 0 1-2.69-2.7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u2=["svg",a,[["line",{x1:"8",x2:"16",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"16",y2:"16"}],["line",{x1:"12",x2:"12",y1:"8",y2:"8"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"}],["path",{d:"M12 18V6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g4=["svg",a,[["path",{d:"M10.1 2.18a9.93 9.93 0 0 1 3.8 0"}],["path",{d:"M17.6 3.71a9.95 9.95 0 0 1 2.69 2.7"}],["path",{d:"M21.82 10.1a9.93 9.93 0 0 1 0 3.8"}],["path",{d:"M20.29 17.6a9.95 9.95 0 0 1-2.7 2.69"}],["path",{d:"M13.9 21.82a9.94 9.94 0 0 1-3.8 0"}],["path",{d:"M6.4 20.29a9.95 9.95 0 0 1-2.69-2.7"}],["path",{d:"M2.18 13.9a9.93 9.93 0 0 1 0-3.8"}],["path",{d:"M3.71 6.4a9.95 9.95 0 0 1 2.7-2.69"}],["circle",{cx:"12",cy:"12",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M17 12h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M7 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m4=["svg",a,[["path",{d:"M7 10h10"}],["path",{d:"M7 14h10"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f4=["svg",a,[["path",{d:"M12 2a10 10 0 0 1 7.38 16.75"}],["path",{d:"m16 12-4-4-4 4"}],["path",{d:"M12 16V8"}],["path",{d:"M2.5 8.875a10 10 0 0 0-.5 3"}],["path",{d:"M2.83 16a10 10 0 0 0 2.43 3.4"}],["path",{d:"M4.636 5.235a10 10 0 0 1 .891-.857"}],["path",{d:"M8.644 21.42a10 10 0 0 0 7.631-.38"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _4=["svg",a,[["path",{d:"M12 2a10 10 0 0 1 7.38 16.75"}],["path",{d:"M12 8v8"}],["path",{d:"M16 12H8"}],["path",{d:"M2.5 8.875a10 10 0 0 0-.5 3"}],["path",{d:"M2.83 16a10 10 0 0 0 2.43 3.4"}],["path",{d:"M4.636 5.235a10 10 0 0 1 .891-.857"}],["path",{d:"M8.644 21.42a10 10 0 0 0 7.631-.38"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g2=["svg",a,[["path",{d:"M15.6 2.7a10 10 0 1 0 5.7 5.7"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"M13.4 10.6 19 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"}],["path",{d:"M12 17h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M8 12h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T4=["svg",a,[["path",{d:"m2 2 20 20"}],["path",{d:"M8.35 2.69A10 10 0 0 1 21.3 15.65"}],["path",{d:"M19.08 19.08A10 10 0 1 1 4.92 4.92"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m5 5 14 14"}],["path",{d:"M13 13a3 3 0 1 0 0-6H9v2"}],["path",{d:"M9 17v-2.34"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M9 17V7h4a3 3 0 0 1 0 6H9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"10",x2:"10",y1:"15",y2:"9"}],["line",{x1:"14",x2:"14",y1:"15",y2:"9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m15 9-6 6"}],["path",{d:"M9 9h.01"}],["path",{d:"M15 15h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["polygon",{points:"10 8 16 12 10 16 10 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M8 12h8"}],["path",{d:"M12 8v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x2=["svg",a,[["path",{d:"M12 7v4"}],["path",{d:"M7.998 9.003a5 5 0 1 0 8-.005"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M22 2 2 22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"9",x2:"15",y1:"15",y2:"9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["rect",{x:"9",y:"9",width:"6",height:"6",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S2=["svg",a,[["path",{d:"M18 20a6 6 0 0 0-12 0"}],["circle",{cx:"12",cy:"10",r:"4"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b2=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m15 9-6 6"}],["path",{d:"m9 9 6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x4=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M11 9h4a2 2 0 0 0 2-2V3"}],["circle",{cx:"9",cy:"9",r:"2"}],["path",{d:"M7 21v-4a2 2 0 0 1 2-2h4"}],["circle",{cx:"15",cy:"15",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L4=["svg",a,[["path",{d:"M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z"}],["path",{d:"M19.65 15.66A8 8 0 0 1 8.35 4.34"}],["path",{d:"m14 10-5.5 5.5"}],["path",{d:"M14 17.85V10H6.15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A4=["svg",a,[["path",{d:"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"}],["path",{d:"m6.2 5.3 3.1 3.9"}],["path",{d:"m12.4 3.4 3.1 4"}],["path",{d:"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S4=["svg",a,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"m9 14 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w4=["svg",a,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v4"}],["path",{d:"M21 14H11"}],["path",{d:"m15 10-4 4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b4=["svg",a,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"M12 11h4"}],["path",{d:"M12 16h4"}],["path",{d:"M8 11h.01"}],["path",{d:"M8 16h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O4=["svg",a,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"M9 14h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R4=["svg",a,[["path",{d:"M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1Z"}],["path",{d:"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M16 4h2a2 2 0 0 1 2 2v2M11 14h10"}],["path",{d:"m17 10 4 4-4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O2=["svg",a,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1"}],["path",{d:"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-.5"}],["path",{d:"M16 4h2a2 2 0 0 1 1.73 1"}],["path",{d:"M8 18h1"}],["path",{d:"M21.378 12.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R2=["svg",a,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5.5"}],["path",{d:"M4 13.5V6a2 2 0 0 1 2-2h2"}],["path",{d:"M13.378 15.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I4=["svg",a,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"M9 14h6"}],["path",{d:"M12 17v-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C4=["svg",a,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"M9 12v-1h6v1"}],["path",{d:"M11 17h2"}],["path",{d:"M12 11v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H4=["svg",a,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"m15 11-6 6"}],["path",{d:"m9 11 6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P4=["svg",a,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 14.5 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 8 10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 9.5 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 16 10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 16.5 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 16 14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 14.5 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 12 16.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 9.5 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 8 14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 7.5 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z4=["svg",a,[["path",{d:"M12 6v6l4 2"}],["path",{d:"M16 21.16a10 10 0 1 1 5-13.516"}],["path",{d:"M20 11.5v6"}],["path",{d:"M20 21.5h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $4=["svg",a,[["path",{d:"M12.338 21.994A10 10 0 1 1 21.925 13.227"}],["path",{d:"M12 6v6l2 1"}],["path",{d:"m14 18 4 4 4-4"}],["path",{d:"M18 14v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W4=["svg",a,[["path",{d:"M13.228 21.925A10 10 0 1 1 21.994 12.338"}],["path",{d:"M12 6v6l1.562.781"}],["path",{d:"m14 18 4-4 4 4"}],["path",{d:"M18 22v-8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K4=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 16 14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y4=["svg",a,[["path",{d:"M12 12v4"}],["path",{d:"M12 20h.01"}],["path",{d:"M17 18h.5a1 1 0 0 0 0-9h-1.79A7 7 0 1 0 7 17.708"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J4=["svg",a,[["circle",{cx:"12",cy:"17",r:"3"}],["path",{d:"M4.2 15.1A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.2"}],["path",{d:"m15.7 18.4-.9-.3"}],["path",{d:"m9.2 15.9-.9-.3"}],["path",{d:"m10.6 20.7.3-.9"}],["path",{d:"m13.1 14.2.3-.9"}],["path",{d:"m13.6 20.7-.4-1"}],["path",{d:"m10.8 14.3-.4-1"}],["path",{d:"m8.3 18.6 1-.4"}],["path",{d:"m14.7 15.8 1-.4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I2=["svg",a,[["path",{d:"M12 13v8l-4-4"}],["path",{d:"m12 21 4-4"}],["path",{d:"M4.393 15.269A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.436 8.284"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q4=["svg",a,[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"M8 19v1"}],["path",{d:"M8 14v1"}],["path",{d:"M16 19v1"}],["path",{d:"M16 14v1"}],["path",{d:"M12 21v1"}],["path",{d:"M12 16v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t5=["svg",a,[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"M16 17H7"}],["path",{d:"M17 21H9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e5=["svg",a,[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"M16 14v2"}],["path",{d:"M8 14v2"}],["path",{d:"M16 20h.01"}],["path",{d:"M8 20h.01"}],["path",{d:"M12 16v2"}],["path",{d:"M12 22h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a5=["svg",a,[["path",{d:"M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973"}],["path",{d:"m13 12-3 5h4l-3 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s5=["svg",a,[["path",{d:"M10.188 8.5A6 6 0 0 1 16 4a1 1 0 0 0 6 6 6 6 0 0 1-3 5.197"}],["path",{d:"M11 20v2"}],["path",{d:"M3 20a5 5 0 1 1 8.9-4H13a3 3 0 0 1 2 5.24"}],["path",{d:"M7 19v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i5=["svg",a,[["path",{d:"M10.188 8.5A6 6 0 0 1 16 4a1 1 0 0 0 6 6 6 6 0 0 1-3 5.197"}],["path",{d:"M13 16a3 3 0 1 1 0 6H7a5 5 0 1 1 4.9-6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n5=["svg",a,[["path",{d:"m2 2 20 20"}],["path",{d:"M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"}],["path",{d:"M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o5=["svg",a,[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"m9.2 22 3-7"}],["path",{d:"m9 13-3 7"}],["path",{d:"m17 13-3 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r5=["svg",a,[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"M16 14v6"}],["path",{d:"M8 14v6"}],["path",{d:"M12 16v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h5=["svg",a,[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"M8 15h.01"}],["path",{d:"M8 19h.01"}],["path",{d:"M12 17h.01"}],["path",{d:"M12 21h.01"}],["path",{d:"M16 15h.01"}],["path",{d:"M16 19h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c5=["svg",a,[["path",{d:"M12 2v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"M20 12h2"}],["path",{d:"m19.07 4.93-1.41 1.41"}],["path",{d:"M15.947 12.65a4 4 0 0 0-5.925-4.128"}],["path",{d:"M3 20a5 5 0 1 1 8.9-4H13a3 3 0 0 1 2 5.24"}],["path",{d:"M11 20v2"}],["path",{d:"M7 19v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d5=["svg",a,[["path",{d:"M12 2v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"M20 12h2"}],["path",{d:"m19.07 4.93-1.41 1.41"}],["path",{d:"M15.947 12.65a4 4 0 0 0-5.925-4.128"}],["path",{d:"M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C2=["svg",a,[["path",{d:"M12 13v8"}],["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"m8 17 4-4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l5=["svg",a,[["path",{d:"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p5=["svg",a,[["path",{d:"M17.5 21H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"}],["path",{d:"M22 10a3 3 0 0 0-3-3h-2.207a5.502 5.502 0 0 0-10.702.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u5=["svg",a,[["path",{d:"M16.17 7.83 2 22"}],["path",{d:"M4.02 12a2.827 2.827 0 1 1 3.81-4.17A2.827 2.827 0 1 1 12 4.02a2.827 2.827 0 1 1 4.17 3.81A2.827 2.827 0 1 1 19.98 12a2.827 2.827 0 1 1-3.81 4.17A2.827 2.827 0 1 1 12 19.98a2.827 2.827 0 1 1-4.17-3.81A1 1 0 1 1 4 12"}],["path",{d:"m7.83 7.83 8.34 8.34"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g5=["svg",a,[["path",{d:"M17.28 9.05a5.5 5.5 0 1 0-10.56 0A5.5 5.5 0 1 0 12 17.66a5.5 5.5 0 1 0 5.28-8.6Z"}],["path",{d:"M12 17.66L12 22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H2=["svg",a,[["path",{d:"m18 16 4-4-4-4"}],["path",{d:"m6 8-4 4 4 4"}],["path",{d:"m14.5 4-5 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M5=["svg",a,[["polyline",{points:"16 18 22 12 16 6"}],["polyline",{points:"8 6 2 12 8 18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v5=["svg",a,[["polygon",{points:"12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"}],["line",{x1:"12",x2:"12",y1:"22",y2:"15.5"}],["polyline",{points:"22 8.5 12 15.5 2 8.5"}],["polyline",{points:"2 15.5 12 8.5 22 15.5"}],["line",{x1:"12",x2:"12",y1:"2",y2:"8.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m5=["svg",a,[["path",{d:"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"}],["polyline",{points:"7.5 4.21 12 6.81 16.5 4.21"}],["polyline",{points:"7.5 19.79 7.5 14.6 3 12"}],["polyline",{points:"21 12 16.5 14.6 16.5 19.79"}],["polyline",{points:"3.27 6.96 12 12.01 20.73 6.96"}],["line",{x1:"12",x2:"12",y1:"22.08",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f5=["svg",a,[["path",{d:"M10 2v2"}],["path",{d:"M14 2v2"}],["path",{d:"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"}],["path",{d:"M6 2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _5=["svg",a,[["path",{d:"M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"}],["path",{d:"M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"}],["path",{d:"M12 2v2"}],["path",{d:"M12 22v-2"}],["path",{d:"m17 20.66-1-1.73"}],["path",{d:"M11 10.27 7 3.34"}],["path",{d:"m20.66 17-1.73-1"}],["path",{d:"m3.34 7 1.73 1"}],["path",{d:"M14 12h8"}],["path",{d:"M2 12h2"}],["path",{d:"m20.66 7-1.73 1"}],["path",{d:"m3.34 17 1.73-1"}],["path",{d:"m17 3.34-1 1.73"}],["path",{d:"m11 13.73-4 6.93"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T5=["svg",a,[["circle",{cx:"8",cy:"8",r:"6"}],["path",{d:"M18.09 10.37A6 6 0 1 1 10.34 18"}],["path",{d:"M7 6h1v4"}],["path",{d:"m16.71 13.88.7.71-2.82 2.82"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P2=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M12 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k2=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}],["path",{d:"M15 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y5=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7.5 3v18"}],["path",{d:"M12 3v18"}],["path",{d:"M16.5 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E5=["svg",a,[["path",{d:"M10 18H5a3 3 0 0 1-3-3v-1"}],["path",{d:"M14 2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2"}],["path",{d:"M20 2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2"}],["path",{d:"m7 21 3-3-3-3"}],["rect",{x:"14",y:"14",width:"8",height:"8",rx:"2"}],["rect",{x:"2",y:"2",width:"8",height:"8",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x5=["svg",a,[["path",{d:"M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L5=["svg",a,[["path",{d:"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A5=["svg",a,[["path",{d:"M15.536 11.293a1 1 0 0 0 0 1.414l2.376 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z"}],["path",{d:"M2.297 11.293a1 1 0 0 0 0 1.414l2.377 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414L6.088 8.916a1 1 0 0 0-1.414 0z"}],["path",{d:"M8.916 17.912a1 1 0 0 0 0 1.415l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.415l-2.377-2.376a1 1 0 0 0-1.414 0z"}],["path",{d:"M8.916 4.674a1 1 0 0 0 0 1.414l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S5=["svg",a,[["rect",{width:"14",height:"8",x:"5",y:"2",rx:"2"}],["rect",{width:"20",height:"8",x:"2",y:"14",rx:"2"}],["path",{d:"M6 18h2"}],["path",{d:"M12 18h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w5=["svg",a,[["path",{d:"M3 20a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1Z"}],["path",{d:"M20 16a8 8 0 1 0-16 0"}],["path",{d:"M12 4v4"}],["path",{d:"M10 4h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b5=["svg",a,[["path",{d:"m20.9 18.55-8-15.98a1 1 0 0 0-1.8 0l-8 15.98"}],["ellipse",{cx:"12",cy:"19",rx:"9",ry:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O5=["svg",a,[["rect",{x:"2",y:"6",width:"20",height:"8",rx:"1"}],["path",{d:"M17 14v7"}],["path",{d:"M7 14v7"}],["path",{d:"M17 3v3"}],["path",{d:"M7 3v3"}],["path",{d:"M10 14 2.3 6.3"}],["path",{d:"m14 6 7.7 7.7"}],["path",{d:"m8 6 8 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N2=["svg",a,[["path",{d:"M16 2v2"}],["path",{d:"M17.915 22a6 6 0 0 0-12 0"}],["path",{d:"M8 2v2"}],["circle",{cx:"12",cy:"12",r:"4"}],["rect",{x:"3",y:"4",width:"18",height:"18",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R5=["svg",a,[["path",{d:"M16 2v2"}],["path",{d:"M7 22v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"}],["path",{d:"M8 2v2"}],["circle",{cx:"12",cy:"11",r:"3"}],["rect",{x:"3",y:"4",width:"18",height:"18",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I5=["svg",a,[["path",{d:"M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z"}],["path",{d:"M10 21.9V14L2.1 9.1"}],["path",{d:"m10 14 11.9-6.9"}],["path",{d:"M14 19.8v-8.1"}],["path",{d:"M18 17.5V9.4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C5=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 18a6 6 0 0 0 0-12v12z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H5=["svg",a,[["path",{d:"M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"}],["path",{d:"M8.5 8.5v.01"}],["path",{d:"M16 15.5v.01"}],["path",{d:"M12 12v.01"}],["path",{d:"M11 17v.01"}],["path",{d:"M7 14v.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P5=["svg",a,[["path",{d:"M2 12h20"}],["path",{d:"M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"}],["path",{d:"m4 8 16-4"}],["path",{d:"m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k5=["svg",a,[["path",{d:"m12 15 2 2 4-4"}],["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N5=["svg",a,[["line",{x1:"12",x2:"18",y1:"15",y2:"15"}],["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D5=["svg",a,[["line",{x1:"15",x2:"15",y1:"12",y2:"18"}],["line",{x1:"12",x2:"18",y1:"15",y2:"15"}],["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V5=["svg",a,[["line",{x1:"12",x2:"18",y1:"18",y2:"12"}],["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U5=["svg",a,[["line",{x1:"12",x2:"18",y1:"12",y2:"18"}],["line",{x1:"12",x2:"18",y1:"18",y2:"12"}],["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F5=["svg",a,[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B5=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M9.17 14.83a4 4 0 1 0 0-5.66"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j5=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M14.83 14.83a4 4 0 1 1 0-5.66"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G5=["svg",a,[["polyline",{points:"9 10 4 15 9 20"}],["path",{d:"M20 4v7a4 4 0 0 1-4 4H4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q5=["svg",a,[["polyline",{points:"15 10 20 15 15 20"}],["path",{d:"M4 4v7a4 4 0 0 0 4 4h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z5=["svg",a,[["polyline",{points:"14 15 9 20 4 15"}],["path",{d:"M20 4h-7a4 4 0 0 0-4 4v12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X5=["svg",a,[["polyline",{points:"14 9 9 4 4 9"}],["path",{d:"M20 20h-7a4 4 0 0 1-4-4V4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z5=["svg",a,[["polyline",{points:"10 15 15 20 20 15"}],["path",{d:"M4 4h7a4 4 0 0 1 4 4v12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $5=["svg",a,[["polyline",{points:"10 9 15 4 20 9"}],["path",{d:"M4 20h7a4 4 0 0 0 4-4V4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W5=["svg",a,[["polyline",{points:"9 14 4 9 9 4"}],["path",{d:"M20 20v-7a4 4 0 0 0-4-4H4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K5=["svg",a,[["polyline",{points:"15 14 20 9 15 4"}],["path",{d:"M4 20v-7a4 4 0 0 1 4-4h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y5=["svg",a,[["rect",{width:"16",height:"16",x:"4",y:"4",rx:"2"}],["rect",{width:"6",height:"6",x:"9",y:"9",rx:"1"}],["path",{d:"M15 2v2"}],["path",{d:"M15 20v2"}],["path",{d:"M2 15h2"}],["path",{d:"M2 9h2"}],["path",{d:"M20 15h2"}],["path",{d:"M20 9h2"}],["path",{d:"M9 2v2"}],["path",{d:"M9 20v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J5=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M10 9.3a2.8 2.8 0 0 0-3.5 1 3.1 3.1 0 0 0 0 3.4 2.7 2.7 0 0 0 3.5 1"}],["path",{d:"M17 9.3a2.8 2.8 0 0 0-3.5 1 3.1 3.1 0 0 0 0 3.4 2.7 2.7 0 0 0 3.5 1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q5=["svg",a,[["rect",{width:"20",height:"14",x:"2",y:"5",rx:"2"}],["line",{x1:"2",x2:"22",y1:"10",y2:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t3=["svg",a,[["path",{d:"m4.6 13.11 5.79-3.21c1.89-1.05 4.79 1.78 3.71 3.71l-3.22 5.81C8.8 23.16.79 15.23 4.6 13.11Z"}],["path",{d:"m10.5 9.5-1-2.29C9.2 6.48 8.8 6 8 6H4.5C2.79 6 2 6.5 2 8.5a7.71 7.71 0 0 0 2 4.83"}],["path",{d:"M8 6c0-1.55.24-4-2-4-2 0-2.5 2.17-2.5 4"}],["path",{d:"m14.5 13.5 2.29 1c.73.3 1.21.7 1.21 1.5v3.5c0 1.71-.5 2.5-2.5 2.5a7.71 7.71 0 0 1-4.83-2"}],["path",{d:"M18 16c1.55 0 4-.24 4 2 0 2-2.17 2.5-4 2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e3=["svg",a,[["path",{d:"M6 2v14a2 2 0 0 0 2 2h14"}],["path",{d:"M18 22V8a2 2 0 0 0-2-2H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a3=["svg",a,[["path",{d:"M4 9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h4a1 1 0 0 1 1 1v4a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-4a1 1 0 0 1 1-1h4a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-4a1 1 0 0 1-1-1V4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4a1 1 0 0 1-1 1z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s3=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"22",x2:"18",y1:"12",y2:"12"}],["line",{x1:"6",x2:"2",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"6",y2:"2"}],["line",{x1:"12",x2:"12",y1:"22",y2:"18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i3=["svg",a,[["path",{d:"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"}],["path",{d:"M5 21h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n3=["svg",a,[["path",{d:"m21.12 6.4-6.05-4.06a2 2 0 0 0-2.17-.05L2.95 8.41a2 2 0 0 0-.95 1.7v5.82a2 2 0 0 0 .88 1.66l6.05 4.07a2 2 0 0 0 2.17.05l9.95-6.12a2 2 0 0 0 .95-1.7V8.06a2 2 0 0 0-.88-1.66Z"}],["path",{d:"M10 22v-8L2.25 9.15"}],["path",{d:"m10 14 11.77-6.87"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o3=["svg",a,[["path",{d:"m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8"}],["path",{d:"M5 8h14"}],["path",{d:"M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0"}],["path",{d:"m12 8 1-6h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r3=["svg",a,[["circle",{cx:"12",cy:"12",r:"8"}],["line",{x1:"3",x2:"6",y1:"3",y2:"6"}],["line",{x1:"21",x2:"18",y1:"3",y2:"6"}],["line",{x1:"3",x2:"6",y1:"21",y2:"18"}],["line",{x1:"21",x2:"18",y1:"21",y2:"18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h3=["svg",a,[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3"}],["path",{d:"M3 5v14a9 3 0 0 0 18 0V5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c3=["svg",a,[["path",{d:"M11 11.31c1.17.56 1.54 1.69 3.5 1.69 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"}],["path",{d:"M11.75 18c.35.5 1.45 1 2.75 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"}],["path",{d:"M2 10h4"}],["path",{d:"M2 14h4"}],["path",{d:"M2 18h4"}],["path",{d:"M2 6h4"}],["path",{d:"M7 3a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1L10 4a1 1 0 0 0-1-1z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d3=["svg",a,[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3"}],["path",{d:"M3 12a9 3 0 0 0 5 2.69"}],["path",{d:"M21 9.3V5"}],["path",{d:"M3 5v14a9 3 0 0 0 6.47 2.88"}],["path",{d:"M12 12v4h4"}],["path",{d:"M13 20a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L12 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l3=["svg",a,[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3"}],["path",{d:"M3 5V19A9 3 0 0 0 15 21.84"}],["path",{d:"M21 5V8"}],["path",{d:"M21 12L18 17H22L19 22"}],["path",{d:"M3 12A9 3 0 0 0 14.59 14.87"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p3=["svg",a,[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3"}],["path",{d:"M3 5V19A9 3 0 0 0 21 19V5"}],["path",{d:"M3 12A9 3 0 0 0 21 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u3=["svg",a,[["path",{d:"M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z"}],["path",{d:"m12 9 6 6"}],["path",{d:"m18 9-6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g3=["svg",a,[["circle",{cx:"12",cy:"4",r:"2"}],["path",{d:"M10.2 3.2C5.5 4 2 8.1 2 13a2 2 0 0 0 4 0v-1a2 2 0 0 1 4 0v4a2 2 0 0 0 4 0v-4a2 2 0 0 1 4 0v1a2 2 0 0 0 4 0c0-4.9-3.5-9-8.2-9.8"}],["path",{d:"M3.2 14.8a9 9 0 0 0 17.6 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M3=["svg",a,[["circle",{cx:"19",cy:"19",r:"2"}],["circle",{cx:"5",cy:"5",r:"2"}],["path",{d:"M6.48 3.66a10 10 0 0 1 13.86 13.86"}],["path",{d:"m6.41 6.41 11.18 11.18"}],["path",{d:"M3.66 6.48a10 10 0 0 0 13.86 13.86"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v3=["svg",a,[["path",{d:"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0z"}],["path",{d:"M8 12h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D2=["svg",a,[["path",{d:"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0Z"}],["path",{d:"M9.2 9.2h.01"}],["path",{d:"m14.5 9.5-5 5"}],["path",{d:"M14.7 14.8h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m3=["svg",a,[["path",{d:"M12 8v8"}],["path",{d:"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0z"}],["path",{d:"M8 12h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f3=["svg",a,[["path",{d:"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41l-7.59-7.59a2.41 2.41 0 0 0-3.41 0Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _3=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"M12 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T3=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"M15 9h.01"}],["path",{d:"M9 15h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y3=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"M16 8h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M8 16h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E3=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"M16 8h.01"}],["path",{d:"M8 8h.01"}],["path",{d:"M8 16h.01"}],["path",{d:"M16 16h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x3=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"M16 8h.01"}],["path",{d:"M8 8h.01"}],["path",{d:"M8 16h.01"}],["path",{d:"M16 16h.01"}],["path",{d:"M12 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L3=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"M16 8h.01"}],["path",{d:"M16 12h.01"}],["path",{d:"M16 16h.01"}],["path",{d:"M8 8h.01"}],["path",{d:"M8 12h.01"}],["path",{d:"M8 16h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A3=["svg",a,[["rect",{width:"12",height:"12",x:"2",y:"10",rx:"2",ry:"2"}],["path",{d:"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"}],["path",{d:"M6 18h.01"}],["path",{d:"M10 14h.01"}],["path",{d:"M15 6h.01"}],["path",{d:"M18 9h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S3=["svg",a,[["path",{d:"M12 3v14"}],["path",{d:"M5 10h14"}],["path",{d:"M5 21h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w3=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b3=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M6 12c0-1.7.7-3.2 1.8-4.2"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"M18 12c0 1.7-.7 3.2-1.8 4.2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O3=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["circle",{cx:"12",cy:"12",r:"5"}],["path",{d:"M12 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R3=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I3=["svg",a,[["circle",{cx:"12",cy:"6",r:"1"}],["line",{x1:"5",x2:"19",y1:"12",y2:"12"}],["circle",{cx:"12",cy:"18",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C3=["svg",a,[["path",{d:"M15 2c-1.35 1.5-2.092 3-2.5 4.5L14 8"}],["path",{d:"m17 6-2.891-2.891"}],["path",{d:"M2 15c3.333-3 6.667-3 10-3"}],["path",{d:"m2 2 20 20"}],["path",{d:"m20 9 .891.891"}],["path",{d:"M22 9c-1.5 1.35-3 2.092-4.5 2.5l-1-1"}],["path",{d:"M3.109 14.109 4 15"}],["path",{d:"m6.5 12.5 1 1"}],["path",{d:"m7 18 2.891 2.891"}],["path",{d:"M9 22c1.35-1.5 2.092-3 2.5-4.5L10 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H3=["svg",a,[["path",{d:"m10 16 1.5 1.5"}],["path",{d:"m14 8-1.5-1.5"}],["path",{d:"M15 2c-1.798 1.998-2.518 3.995-2.807 5.993"}],["path",{d:"m16.5 10.5 1 1"}],["path",{d:"m17 6-2.891-2.891"}],["path",{d:"M2 15c6.667-6 13.333 0 20-6"}],["path",{d:"m20 9 .891.891"}],["path",{d:"M3.109 14.109 4 15"}],["path",{d:"m6.5 12.5 1 1"}],["path",{d:"m7 18 2.891 2.891"}],["path",{d:"M9 22c1.798-1.998 2.518-3.995 2.807-5.993"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P3=["svg",a,[["path",{d:"M2 8h20"}],["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["path",{d:"M6 16h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k3=["svg",a,[["path",{d:"M11.25 16.25h1.5L12 17z"}],["path",{d:"M16 14v.5"}],["path",{d:"M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.702 11.702 0 0 0-.493-3.309"}],["path",{d:"M8 14v.5"}],["path",{d:"M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.497 7.497 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N3=["svg",a,[["line",{x1:"12",x2:"12",y1:"2",y2:"22"}],["path",{d:"M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D3=["svg",a,[["path",{d:"M20.5 10a2.5 2.5 0 0 1-2.4-3H18a2.95 2.95 0 0 1-2.6-4.4 10 10 0 1 0 6.3 7.1c-.3.2-.8.3-1.2.3"}],["circle",{cx:"12",cy:"12",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V3=["svg",a,[["path",{d:"M18 20V6a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14"}],["path",{d:"M2 20h20"}],["path",{d:"M14 12v.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U3=["svg",a,[["path",{d:"M13 4h3a2 2 0 0 1 2 2v14"}],["path",{d:"M2 20h3"}],["path",{d:"M13 20h9"}],["path",{d:"M10 12v.01"}],["path",{d:"M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F3=["svg",a,[["circle",{cx:"12.1",cy:"12.1",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B3=["svg",a,[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["polyline",{points:"7 10 12 15 17 10"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j3=["svg",a,[["path",{d:"m12.99 6.74 1.93 3.44"}],["path",{d:"M19.136 12a10 10 0 0 1-14.271 0"}],["path",{d:"m21 21-2.16-3.84"}],["path",{d:"m3 21 8.02-14.26"}],["circle",{cx:"12",cy:"5",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G3=["svg",a,[["path",{d:"M10 11h.01"}],["path",{d:"M14 6h.01"}],["path",{d:"M18 6h.01"}],["path",{d:"M6.5 13.1h.01"}],["path",{d:"M22 5c0 9-4 12-6 12s-6-3-6-12c0-2 2-3 6-3s6 1 6 3"}],["path",{d:"M17.4 9.9c-.8.8-2 .8-2.8 0"}],["path",{d:"M10.1 7.1C9 7.2 7.7 7.7 6 8.6c-3.5 2-4.7 3.9-3.7 5.6 4.5 7.8 9.5 8.4 11.2 7.4.9-.5 1.9-2.1 1.9-4.7"}],["path",{d:"M9.1 16.5c.3-1.1 1.4-1.7 2.4-1.4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q3=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94"}],["path",{d:"M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32"}],["path",{d:"M8.56 2.75c4.37 6 6 9.42 8 17.72"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z3=["svg",a,[["path",{d:"M10 18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a3 3 0 0 1-3-3 1 1 0 0 1 1-1z"}],["path",{d:"M13 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1l-.81 3.242a1 1 0 0 1-.97.758H8"}],["path",{d:"M14 4h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-3"}],["path",{d:"M18 6h4"}],["path",{d:"m5 10-2 8"}],["path",{d:"m7 18 2-8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X3=["svg",a,[["path",{d:"M18.715 13.186C18.29 11.858 17.384 10.607 16 9.5c-2-1.6-3.5-4-4-6.5a10.7 10.7 0 0 1-.884 2.586"}],["path",{d:"m2 2 20 20"}],["path",{d:"M8.795 8.797A11 11 0 0 1 8 9.5C6 11.1 5 13 5 15a7 7 0 0 0 13.222 3.208"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z3=["svg",a,[["path",{d:"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $3=["svg",a,[["path",{d:"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"}],["path",{d:"M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W3=["svg",a,[["path",{d:"m2 2 8 8"}],["path",{d:"m22 2-8 8"}],["ellipse",{cx:"12",cy:"9",rx:"10",ry:"5"}],["path",{d:"M7 13.4v7.9"}],["path",{d:"M12 14v8"}],["path",{d:"M17 13.4v7.9"}],["path",{d:"M2 9v8a10 5 0 0 0 20 0V9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K3=["svg",a,[["path",{d:"M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23"}],["path",{d:"m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y3=["svg",a,[["path",{d:"M14.4 14.4 9.6 9.6"}],["path",{d:"M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z"}],["path",{d:"m21.5 21.5-1.4-1.4"}],["path",{d:"M3.9 3.9 2.5 2.5"}],["path",{d:"M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J3=["svg",a,[["path",{d:"M6 18.5a3.5 3.5 0 1 0 7 0c0-1.57.92-2.52 2.04-3.46"}],["path",{d:"M6 8.5c0-.75.13-1.47.36-2.14"}],["path",{d:"M8.8 3.15A6.5 6.5 0 0 1 19 8.5c0 1.63-.44 2.81-1.09 3.76"}],["path",{d:"M12.5 6A2.5 2.5 0 0 1 15 8.5M10 13a2 2 0 0 0 1.82-1.18"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q3=["svg",a,[["path",{d:"M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"}],["path",{d:"M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tu=["svg",a,[["path",{d:"M7 3.34V5a3 3 0 0 0 3 3"}],["path",{d:"M11 21.95V18a2 2 0 0 0-2-2 2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05"}],["path",{d:"M21.54 15H17a2 2 0 0 0-2 2v4.54"}],["path",{d:"M12 2a10 10 0 1 0 9.54 13"}],["path",{d:"M20 6V4a2 2 0 1 0-4 0v2"}],["rect",{width:"8",height:"5",x:"14",y:"6",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V2=["svg",a,[["path",{d:"M21.54 15H17a2 2 0 0 0-2 2v4.54"}],["path",{d:"M7 3.34V5a3 3 0 0 0 3 3a2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17"}],["path",{d:"M11 21.95V18a2 2 0 0 0-2-2a2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eu=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 2a7 7 0 1 0 10 10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const au=["svg",a,[["circle",{cx:"11.5",cy:"12.5",r:"3.5"}],["path",{d:"M3 8c0-3.5 2.5-6 6.5-6 5 0 4.83 3 7.5 5s5 2 5 6c0 4.5-2.5 6.5-7 6.5-2.5 0-2.5 2.5-6 2.5s-7-2-7-5.5c0-3 1.5-3 1.5-5C3.5 10 3 9 3 8Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const su=["svg",a,[["path",{d:"M6.399 6.399C5.362 8.157 4.65 10.189 4.5 12c-.37 4.43 1.27 9.95 7.5 10 3.256-.026 5.259-1.547 6.375-3.625"}],["path",{d:"M19.532 13.875A14.07 14.07 0 0 0 19.5 12c-.36-4.34-3.95-9.96-7.5-10-1.04.012-2.082.502-3.046 1.297"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iu=["svg",a,[["path",{d:"M12 22c6.23-.05 7.87-5.57 7.5-10-.36-4.34-3.95-9.96-7.5-10-3.55.04-7.14 5.66-7.5 10-.37 4.43 1.27 9.95 7.5 10z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U2=["svg",a,[["circle",{cx:"12",cy:"12",r:"1"}],["circle",{cx:"12",cy:"5",r:"1"}],["circle",{cx:"12",cy:"19",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F2=["svg",a,[["circle",{cx:"12",cy:"12",r:"1"}],["circle",{cx:"19",cy:"12",r:"1"}],["circle",{cx:"5",cy:"12",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nu=["svg",a,[["path",{d:"M5 15a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0"}],["path",{d:"M5 9a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ou=["svg",a,[["line",{x1:"5",x2:"19",y1:"9",y2:"9"}],["line",{x1:"5",x2:"19",y1:"15",y2:"15"}],["line",{x1:"19",x2:"5",y1:"5",y2:"19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ru=["svg",a,[["line",{x1:"5",x2:"19",y1:"9",y2:"9"}],["line",{x1:"5",x2:"19",y1:"15",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hu=["svg",a,[["path",{d:"m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"}],["path",{d:"M22 21H7"}],["path",{d:"m5 11 9 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cu=["svg",a,[["path",{d:"m15 20 3-3h2a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2l3 3z"}],["path",{d:"M6 8v1"}],["path",{d:"M10 8v1"}],["path",{d:"M14 8v1"}],["path",{d:"M18 8v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const du=["svg",a,[["path",{d:"M4 10h12"}],["path",{d:"M4 14h9"}],["path",{d:"M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lu=["svg",a,[["path",{d:"m21 21-6-6m6 6v-4.8m0 4.8h-4.8"}],["path",{d:"M3 16.2V21m0 0h4.8M3 21l6-6"}],["path",{d:"M21 7.8V3m0 0h-4.8M21 3l-6 6"}],["path",{d:"M3 7.8V3m0 0h4.8M3 3l6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pu=["svg",a,[["path",{d:"M15 3h6v6"}],["path",{d:"M10 14 21 3"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uu=["svg",a,[["path",{d:"m15 18-.722-3.25"}],["path",{d:"M2 8a10.645 10.645 0 0 0 20 0"}],["path",{d:"m20 15-1.726-2.05"}],["path",{d:"m4 15 1.726-2.05"}],["path",{d:"m9 18 .722-3.25"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gu=["svg",a,[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mu=["svg",a,[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{cx:"12",cy:"12",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vu=["svg",a,[["path",{d:"M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mu=["svg",a,[["path",{d:"M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"M17 18h1"}],["path",{d:"M12 18h1"}],["path",{d:"M7 18h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fu=["svg",a,[["path",{d:"M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z"}],["path",{d:"M12 12v.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _u=["svg",a,[["polygon",{points:"13 19 22 12 13 5 13 19"}],["polygon",{points:"2 19 11 12 2 5 2 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tu=["svg",a,[["path",{d:"M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1z"}],["path",{d:"M16 8 2 22"}],["path",{d:"M17.5 15H9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yu=["svg",a,[["path",{d:"M4 3 2 5v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"}],["path",{d:"M6 8h4"}],["path",{d:"M6 18h4"}],["path",{d:"m12 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"}],["path",{d:"M14 8h4"}],["path",{d:"M14 18h4"}],["path",{d:"m20 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Eu=["svg",a,[["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"M12 2v4"}],["path",{d:"m6.8 15-3.5 2"}],["path",{d:"m20.7 7-3.5 2"}],["path",{d:"M6.8 9 3.3 7"}],["path",{d:"m20.7 17-3.5-2"}],["path",{d:"m9 22 3-8 3 8"}],["path",{d:"M8 22h8"}],["path",{d:"M18 18.7a9 9 0 1 0-12 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xu=["svg",a,[["path",{d:"M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z"}],["path",{d:"M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z"}],["path",{d:"M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z"}],["path",{d:"M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z"}],["path",{d:"M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lu=["svg",a,[["path",{d:"M10 12v-1"}],["path",{d:"M10 18v-2"}],["path",{d:"M10 7V6"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M15.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v16a2 2 0 0 0 .274 1.01"}],["circle",{cx:"10",cy:"20",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Au=["svg",a,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v2"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["circle",{cx:"3",cy:"17",r:"1"}],["path",{d:"M2 17v-3a4 4 0 0 1 8 0v3"}],["circle",{cx:"9",cy:"17",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Su=["svg",a,[["path",{d:"M17.5 22h.5a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M2 19a2 2 0 1 1 4 0v1a2 2 0 1 1-4 0v-4a6 6 0 0 1 12 0v4a2 2 0 1 1-4 0v-1a2 2 0 1 1 4 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B2=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m8 18 4-4"}],["path",{d:"M8 10v8h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wu=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m14 12.5 1 5.5-3-1-3 1 1-5.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bu=["svg",a,[["path",{d:"M12 22h6a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M5 17a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"}],["path",{d:"M7 16.5 8 22l-3-1-3 1 1-5.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ou=["svg",a,[["path",{d:"M14.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M3 13.1a2 2 0 0 0-1 1.76v3.24a2 2 0 0 0 .97 1.78L6 21.7a2 2 0 0 0 2.03.01L11 19.9a2 2 0 0 0 1-1.76V14.9a2 2 0 0 0-.97-1.78L8 11.3a2 2 0 0 0-2.03-.01Z"}],["path",{d:"M7 17v5"}],["path",{d:"M11.7 14.2 7 17l-4.7-2.8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j2=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M8 18v-2"}],["path",{d:"M12 18v-4"}],["path",{d:"M16 18v-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G2=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M8 18v-1"}],["path",{d:"M12 18v-6"}],["path",{d:"M16 18v-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q2=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m16 13-3.5 3.5-2-2L8 17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z2=["svg",a,[["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M16 22h2a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3.5"}],["path",{d:"M4.017 11.512a6 6 0 1 0 8.466 8.475"}],["path",{d:"M9 16a1 1 0 0 1-1-1v-4c0-.552.45-1.008.995-.917a6 6 0 0 1 4.922 4.922c.091.544-.365.995-.917.995z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ru=["svg",a,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m3 15 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Iu=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m9 15 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cu=["svg",a,[["path",{d:"M16 22h2a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["circle",{cx:"8",cy:"16",r:"6"}],["path",{d:"M9.5 17.5 8 16.25V14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hu=["svg",a,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m5 12-3 3 3 3"}],["path",{d:"m9 18 3-3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pu=["svg",a,[["path",{d:"M10 12.5 8 15l2 2.5"}],["path",{d:"m14 12.5 2 2.5-2 2.5"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X2=["svg",a,[["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m3.2 12.9-.9-.4"}],["path",{d:"m3.2 15.1-.9.4"}],["path",{d:"M4.677 21.5a2 2 0 0 0 1.313.5H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v2.5"}],["path",{d:"m4.9 11.2-.4-.9"}],["path",{d:"m4.9 16.8-.4.9"}],["path",{d:"m7.5 10.3-.4.9"}],["path",{d:"m7.5 17.7-.4-.9"}],["path",{d:"m9.7 12.5-.9.4"}],["path",{d:"m9.7 15.5-.9-.4"}],["circle",{cx:"6",cy:"14",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ku=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M9 10h6"}],["path",{d:"M12 13V7"}],["path",{d:"M9 17h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nu=["svg",a,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["rect",{width:"4",height:"6",x:"2",y:"12",rx:"2"}],["path",{d:"M10 12h2v6"}],["path",{d:"M10 18h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Du=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M12 18v-6"}],["path",{d:"m9 15 3 3 3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vu=["svg",a,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v2"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M10.29 10.7a2.43 2.43 0 0 0-2.66-.52c-.29.12-.56.3-.78.53l-.35.34-.35-.34a2.43 2.43 0 0 0-2.65-.53c-.3.12-.56.3-.79.53-.95.94-1 2.53.2 3.74L6.5 18l3.6-3.55c1.2-1.21 1.14-2.8.19-3.74Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Uu=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["circle",{cx:"10",cy:"12",r:"2"}],["path",{d:"m20 17-1.296-1.296a2.41 2.41 0 0 0-3.408 0L9 22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fu=["svg",a,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M2 15h10"}],["path",{d:"m9 18 3-3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bu=["svg",a,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M4 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1"}],["path",{d:"M8 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ju=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1"}],["path",{d:"M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gu=["svg",a,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v6"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["circle",{cx:"4",cy:"16",r:"2"}],["path",{d:"m10 10-4.5 4.5"}],["path",{d:"m9 11 1 1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qu=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["circle",{cx:"10",cy:"16",r:"2"}],["path",{d:"m16 10-4.5 4.5"}],["path",{d:"m15 11 1 1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zu=["svg",a,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v1"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["rect",{width:"8",height:"5",x:"2",y:"13",rx:"1"}],["path",{d:"M8 13v-2a2 2 0 1 0-4 0v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xu=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["rect",{width:"8",height:"6",x:"8",y:"12",rx:"1"}],["path",{d:"M10 12v-2a2 2 0 1 1 4 0v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zu=["svg",a,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M3 15h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $u=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M9 15h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wu=["svg",a,[["path",{d:"M10.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v8.4"}],["path",{d:"M8 18v-7.7L16 9v7"}],["circle",{cx:"14",cy:"16",r:"2"}],["circle",{cx:"6",cy:"18",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ku=["svg",a,[["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M4 7V4a2 2 0 0 1 2-2 2 2 0 0 0-2 2"}],["path",{d:"M4.063 20.999a2 2 0 0 0 2 1L18 22a2 2 0 0 0 2-2V7l-5-5H6"}],["path",{d:"m5 11-3 3"}],["path",{d:"m5 17-3-3h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z2=["svg",a,[["path",{d:"m18 5-2.414-2.414A2 2 0 0 0 14.172 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2"}],["path",{d:"M21.378 12.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}],["path",{d:"M8 18h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $2=["svg",a,[["path",{d:"M12.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v9.5"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M13.378 15.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yu=["svg",a,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M3 15h6"}],["path",{d:"M6 12v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ju=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M9 15h6"}],["path",{d:"M12 18v-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qu=["svg",a,[["path",{d:"M12 17h.01"}],["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"}],["path",{d:"M9.1 9a3 3 0 0 1 5.82 1c0 2-3 3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tg=["svg",a,[["path",{d:"M20 10V7l-5-5H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M16 14a2 2 0 0 0-2 2"}],["path",{d:"M20 14a2 2 0 0 1 2 2"}],["path",{d:"M20 22a2 2 0 0 0 2-2"}],["path",{d:"M16 22a2 2 0 0 1-2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eg=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["circle",{cx:"11.5",cy:"14.5",r:"2.5"}],["path",{d:"M13.3 16.3 15 18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ag=["svg",a,[["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M4.268 21a2 2 0 0 0 1.727 1H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3"}],["path",{d:"m9 18-1.5-1.5"}],["circle",{cx:"5",cy:"14",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sg=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M8 12h8"}],["path",{d:"M10 11v2"}],["path",{d:"M8 17h8"}],["path",{d:"M14 16v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ig=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M8 13h2"}],["path",{d:"M14 13h2"}],["path",{d:"M8 17h2"}],["path",{d:"M14 17h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ng=["svg",a,[["path",{d:"M21 7h-3a2 2 0 0 1-2-2V2"}],["path",{d:"M21 6v6.5c0 .8-.7 1.5-1.5 1.5h-7c-.8 0-1.5-.7-1.5-1.5v-9c0-.8.7-1.5 1.5-1.5H17Z"}],["path",{d:"M7 8v8.8c0 .3.2.6.4.8.2.2.5.4.8.4H15"}],["path",{d:"M3 12v8.8c0 .3.2.6.4.8.2.2.5.4.8.4H11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const og=["svg",a,[["path",{d:"m10 18 3-3-3-3"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M4 11V4a2 2 0 0 1 2-2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rg=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m8 16 2-2-2-2"}],["path",{d:"M12 18h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hg=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M10 9H8"}],["path",{d:"M16 13H8"}],["path",{d:"M16 17H8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cg=["svg",a,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M2 13v-1h6v1"}],["path",{d:"M5 12v6"}],["path",{d:"M4 18h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dg=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M9 13v-1h6v1"}],["path",{d:"M12 12v6"}],["path",{d:"M11 18h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lg=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M12 12v6"}],["path",{d:"m15 15-3-3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pg=["svg",a,[["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M15 18a3 3 0 1 0-6 0"}],["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"}],["circle",{cx:"12",cy:"13",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ug=["svg",a,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["rect",{width:"8",height:"6",x:"2",y:"12",rx:"1"}],["path",{d:"m10 15.5 4 2.5v-6l-4 2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gg=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m10 11 5 3-5 3v-6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mg=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M8 15h.01"}],["path",{d:"M11.5 13.5a2.5 2.5 0 0 1 0 3"}],["path",{d:"M15 12a5 5 0 0 1 0 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vg=["svg",a,[["path",{d:"M11 11a5 5 0 0 1 0 6"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M4 6.765V4a2 2 0 0 1 2-2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-.93-.23"}],["path",{d:"M7 10.51a.5.5 0 0 0-.826-.38l-1.893 1.628A1 1 0 0 1 3.63 12H2.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h1.129a1 1 0 0 1 .652.242l1.893 1.63a.5.5 0 0 0 .826-.38z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mg=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M12 9v4"}],["path",{d:"M12 17h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fg=["svg",a,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m8 12.5-5 5"}],["path",{d:"m3 12.5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _g=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m14.5 12.5-5 5"}],["path",{d:"m9.5 12.5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tg=["svg",a,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yg=["svg",a,[["path",{d:"M20 7h-3a2 2 0 0 1-2-2V2"}],["path",{d:"M9 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l4 4v10a2 2 0 0 1-2 2Z"}],["path",{d:"M3 7.6v12.8A1.6 1.6 0 0 0 4.6 22h9.8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Eg=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 3v18"}],["path",{d:"M3 7.5h4"}],["path",{d:"M3 12h18"}],["path",{d:"M3 16.5h4"}],["path",{d:"M17 3v18"}],["path",{d:"M17 7.5h4"}],["path",{d:"M17 16.5h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xg=["svg",a,[["path",{d:"M13.013 3H2l8 9.46V19l4 2v-8.54l.9-1.055"}],["path",{d:"m22 3-5 5"}],["path",{d:"m17 3 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lg=["svg",a,[["polygon",{points:"22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ag=["svg",a,[["path",{d:"M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"}],["path",{d:"M14 13.12c0 2.38 0 6.38-1 8.88"}],["path",{d:"M17.29 21.02c.12-.6.43-2.3.5-3.02"}],["path",{d:"M2 12a10 10 0 0 1 18-6"}],["path",{d:"M2 16h.01"}],["path",{d:"M21.8 16c.2-2 .131-5.354 0-6"}],["path",{d:"M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"}],["path",{d:"M8.65 22c.21-.66.45-1.32.57-2"}],["path",{d:"M9 6.8a6 6 0 0 1 9 5.2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sg=["svg",a,[["path",{d:"M15 6.5V3a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3.5"}],["path",{d:"M9 18h8"}],["path",{d:"M18 3h-3"}],["path",{d:"M11 3a6 6 0 0 0-6 6v11"}],["path",{d:"M5 13h4"}],["path",{d:"M17 10a4 4 0 0 0-8 0v10a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wg=["svg",a,[["path",{d:"M18 12.47v.03m0-.5v.47m-.475 5.056A6.744 6.744 0 0 1 15 18c-3.56 0-7.56-2.53-8.5-6 .348-1.28 1.114-2.433 2.121-3.38m3.444-2.088A8.802 8.802 0 0 1 15 6c3.56 0 6.06 2.54 7 6-.309 1.14-.786 2.177-1.413 3.058"}],["path",{d:"M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33m7.48-4.372A9.77 9.77 0 0 1 16 6.07m0 11.86a9.77 9.77 0 0 1-1.728-3.618"}],["path",{d:"m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98M8.53 3h5.27a2 2 0 0 1 1.98 1.67l.23 1.4M2 2l20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bg=["svg",a,[["path",{d:"M2 16s9-15 20-4C11 23 2 8 2 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Og=["svg",a,[["path",{d:"M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"}],["path",{d:"M18 12v.5"}],["path",{d:"M16 17.93a9.77 9.77 0 0 1 0-11.86"}],["path",{d:"M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"}],["path",{d:"M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4"}],["path",{d:"m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rg=["svg",a,[["path",{d:"M8 2c3 0 5 2 8 2s4-1 4-1v11"}],["path",{d:"M4 22V4"}],["path",{d:"M4 15s1-1 4-1 5 2 8 2"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ig=["svg",a,[["path",{d:"M17 22V2L7 7l10 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cg=["svg",a,[["path",{d:"M7 22V2l10 5-10 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hg=["svg",a,[["path",{d:"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"}],["line",{x1:"4",x2:"4",y1:"22",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pg=["svg",a,[["path",{d:"M12 2c1 3 2.5 3.5 3.5 4.5A5 5 0 0 1 17 10a5 5 0 1 1-10 0c0-.3 0-.6.1-.9a2 2 0 1 0 3.3-2C8 4.5 11 2 12 2Z"}],["path",{d:"m5 22 14-4"}],["path",{d:"m5 18 14 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kg=["svg",a,[["path",{d:"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ng=["svg",a,[["path",{d:"M16 16v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4"}],["path",{d:"M7 2h11v4c0 2-2 2-2 4v1"}],["line",{x1:"11",x2:"18",y1:"6",y2:"6"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dg=["svg",a,[["path",{d:"M18 6c0 2-2 2-2 4v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4V2h12z"}],["line",{x1:"6",x2:"18",y1:"6",y2:"6"}],["line",{x1:"12",x2:"12",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vg=["svg",a,[["path",{d:"M10 2v2.343"}],["path",{d:"M14 2v6.343"}],["path",{d:"m2 2 20 20"}],["path",{d:"M20 20a2 2 0 0 1-2 2H6a2 2 0 0 1-1.755-2.96l5.227-9.563"}],["path",{d:"M6.453 15H15"}],["path",{d:"M8.5 2h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ug=["svg",a,[["path",{d:"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"}],["path",{d:"M6.453 15h11.094"}],["path",{d:"M8.5 2h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fg=["svg",a,[["path",{d:"M10 2v6.292a7 7 0 1 0 4 0V2"}],["path",{d:"M5 15h14"}],["path",{d:"M8.5 2h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bg=["svg",a,[["path",{d:"m3 7 5 5-5 5V7"}],["path",{d:"m21 7-5 5 5 5V7"}],["path",{d:"M12 20v2"}],["path",{d:"M12 14v2"}],["path",{d:"M12 8v2"}],["path",{d:"M12 2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jg=["svg",a,[["path",{d:"M8 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h3"}],["path",{d:"M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3"}],["path",{d:"M12 20v2"}],["path",{d:"M12 14v2"}],["path",{d:"M12 8v2"}],["path",{d:"M12 2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gg=["svg",a,[["path",{d:"m17 3-5 5-5-5h10"}],["path",{d:"m17 21-5-5-5 5h10"}],["path",{d:"M4 12H2"}],["path",{d:"M10 12H8"}],["path",{d:"M16 12h-2"}],["path",{d:"M22 12h-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qg=["svg",a,[["path",{d:"M21 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 16v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3"}],["path",{d:"M4 12H2"}],["path",{d:"M10 12H8"}],["path",{d:"M16 12h-2"}],["path",{d:"M22 12h-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zg=["svg",a,[["path",{d:"M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"}],["circle",{cx:"12",cy:"8",r:"2"}],["path",{d:"M12 10v12"}],["path",{d:"M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z"}],["path",{d:"M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xg=["svg",a,[["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5"}],["path",{d:"M12 7.5V9"}],["path",{d:"M7.5 12H9"}],["path",{d:"M16.5 12H15"}],["path",{d:"M12 16.5V15"}],["path",{d:"m8 8 1.88 1.88"}],["path",{d:"M14.12 9.88 16 8"}],["path",{d:"m8 16 1.88-1.88"}],["path",{d:"M14.12 14.12 16 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zg=["svg",a,[["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $g=["svg",a,[["path",{d:"M2 12h6"}],["path",{d:"M22 12h-6"}],["path",{d:"M12 2v2"}],["path",{d:"M12 8v2"}],["path",{d:"M12 14v2"}],["path",{d:"M12 20v2"}],["path",{d:"m19 9-3 3 3 3"}],["path",{d:"m5 15 3-3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wg=["svg",a,[["path",{d:"M12 22v-6"}],["path",{d:"M12 8V2"}],["path",{d:"M4 12H2"}],["path",{d:"M10 12H8"}],["path",{d:"M16 12h-2"}],["path",{d:"M22 12h-2"}],["path",{d:"m15 19-3-3-3 3"}],["path",{d:"m15 5-3 3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kg=["svg",a,[["circle",{cx:"15",cy:"19",r:"2"}],["path",{d:"M20.9 19.8A2 2 0 0 0 22 18V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h5.1"}],["path",{d:"M15 11v-1"}],["path",{d:"M15 17v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yg=["svg",a,[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],["path",{d:"m9 13 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jg=["svg",a,[["circle",{cx:"16",cy:"16",r:"6"}],["path",{d:"M7 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2"}],["path",{d:"M16 14v2l1 1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qg=["svg",a,[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],["path",{d:"M2 10h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tM=["svg",a,[["path",{d:"M10 10.5 8 13l2 2.5"}],["path",{d:"m14 10.5 2 2.5-2 2.5"}],["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W2=["svg",a,[["circle",{cx:"18",cy:"18",r:"3"}],["path",{d:"M10.3 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v3.3"}],["path",{d:"m21.7 19.4-.9-.3"}],["path",{d:"m15.2 16.9-.9-.3"}],["path",{d:"m16.6 21.7.3-.9"}],["path",{d:"m19.1 15.2.3-.9"}],["path",{d:"m19.6 21.7-.4-1"}],["path",{d:"m16.8 15.3-.4-1"}],["path",{d:"m14.3 19.6 1-.4"}],["path",{d:"m20.7 16.8 1-.4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eM=["svg",a,[["path",{d:"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"}],["circle",{cx:"12",cy:"13",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aM=["svg",a,[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],["path",{d:"M12 10v6"}],["path",{d:"m15 13-3 3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sM=["svg",a,[["path",{d:"M9 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v5"}],["circle",{cx:"13",cy:"12",r:"2"}],["path",{d:"M18 19c-2.8 0-5-2.2-5-5v8"}],["circle",{cx:"20",cy:"19",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iM=["svg",a,[["circle",{cx:"12",cy:"13",r:"2"}],["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],["path",{d:"M14 13h3"}],["path",{d:"M7 13h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nM=["svg",a,[["path",{d:"M11 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v1.5"}],["path",{d:"M13.9 17.45c-1.2-1.2-1.14-2.8-.2-3.73a2.43 2.43 0 0 1 3.44 0l.36.34.34-.34a2.43 2.43 0 0 1 3.45-.01c.95.95 1 2.53-.2 3.74L17.5 21Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oM=["svg",a,[["path",{d:"M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1"}],["path",{d:"M2 13h10"}],["path",{d:"m9 16 3-3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rM=["svg",a,[["path",{d:"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"}],["path",{d:"M8 10v4"}],["path",{d:"M12 10v2"}],["path",{d:"M16 10v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hM=["svg",a,[["circle",{cx:"16",cy:"20",r:"2"}],["path",{d:"M10 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v2"}],["path",{d:"m22 14-4.5 4.5"}],["path",{d:"m21 15 1 1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cM=["svg",a,[["rect",{width:"8",height:"5",x:"14",y:"17",rx:"1"}],["path",{d:"M10 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v2.5"}],["path",{d:"M20 17v-2a2 2 0 1 0-4 0v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dM=["svg",a,[["path",{d:"M9 13h6"}],["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lM=["svg",a,[["path",{d:"m6 14 1.45-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.55 6a2 2 0 0 1-1.94 1.5H4a2 2 0 0 1-2-2V5c0-1.1.9-2 2-2h3.93a2 2 0 0 1 1.66.9l.82 1.2a2 2 0 0 0 1.66.9H18a2 2 0 0 1 2 2v2"}],["circle",{cx:"14",cy:"15",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pM=["svg",a,[["path",{d:"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uM=["svg",a,[["path",{d:"M2 7.5V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-1.5"}],["path",{d:"M2 13h10"}],["path",{d:"m5 10-3 3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K2=["svg",a,[["path",{d:"M2 11.5V5a2 2 0 0 1 2-2h3.9c.7 0 1.3.3 1.7.9l.8 1.2c.4.6 1 .9 1.7.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9.5"}],["path",{d:"M11.378 13.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gM=["svg",a,[["path",{d:"M12 10v6"}],["path",{d:"M9 13h6"}],["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const MM=["svg",a,[["path",{d:"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"}],["circle",{cx:"12",cy:"13",r:"2"}],["path",{d:"M12 15v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vM=["svg",a,[["circle",{cx:"11.5",cy:"12.5",r:"2.5"}],["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],["path",{d:"M13.3 14.3 15 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mM=["svg",a,[["path",{d:"M10.7 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v4.1"}],["path",{d:"m21 21-1.9-1.9"}],["circle",{cx:"17",cy:"17",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fM=["svg",a,[["path",{d:"M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h7"}],["path",{d:"m8 16 3-3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _M=["svg",a,[["path",{d:"M9 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v.5"}],["path",{d:"M12 10v4h4"}],["path",{d:"m12 14 1.535-1.605a5 5 0 0 1 8 1.5"}],["path",{d:"M22 22v-4h-4"}],["path",{d:"m22 18-1.535 1.605a5 5 0 0 1-8-1.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const TM=["svg",a,[["path",{d:"M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z"}],["path",{d:"M20 21a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z"}],["path",{d:"M3 5a2 2 0 0 0 2 2h3"}],["path",{d:"M3 3v13a2 2 0 0 0 2 2h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yM=["svg",a,[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],["path",{d:"M12 10v6"}],["path",{d:"m9 13 3-3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const EM=["svg",a,[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],["path",{d:"m9.5 10.5 5 5"}],["path",{d:"m14.5 10.5-5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xM=["svg",a,[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const LM=["svg",a,[["path",{d:"M20 17a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3.9a2 2 0 0 1-1.69-.9l-.81-1.2a2 2 0 0 0-1.67-.9H8a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2Z"}],["path",{d:"M2 8v11a2 2 0 0 0 2 2h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AM=["svg",a,[["path",{d:"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"}],["path",{d:"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"}],["path",{d:"M16 17h4"}],["path",{d:"M4 13h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const SM=["svg",a,[["path",{d:"M12 12H5a2 2 0 0 0-2 2v5"}],["circle",{cx:"13",cy:"19",r:"2"}],["circle",{cx:"5",cy:"19",r:"2"}],["path",{d:"M8 19h3m5-17v17h6M6 12V7c0-1.1.9-2 2-2h3l5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wM=["svg",a,[["polyline",{points:"15 17 20 12 15 7"}],["path",{d:"M4 18v-2a4 4 0 0 1 4-4h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bM=["svg",a,[["line",{x1:"22",x2:"2",y1:"6",y2:"6"}],["line",{x1:"22",x2:"2",y1:"18",y2:"18"}],["line",{x1:"6",x2:"6",y1:"2",y2:"22"}],["line",{x1:"18",x2:"18",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OM=["svg",a,[["path",{d:"M5 16V9h14V2H5l14 14h-7m-7 0 7 7v-7m-7 0h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const RM=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M16 16s-1.5-2-4-2-4 2-4 2"}],["line",{x1:"9",x2:"9.01",y1:"9",y2:"9"}],["line",{x1:"15",x2:"15.01",y1:"9",y2:"9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const IM=["svg",a,[["line",{x1:"3",x2:"15",y1:"22",y2:"22"}],["line",{x1:"4",x2:"14",y1:"9",y2:"9"}],["path",{d:"M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"}],["path",{d:"M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const CM=["svg",a,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["rect",{width:"10",height:"8",x:"7",y:"8",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const HM=["svg",a,[["path",{d:"M2 7v10"}],["path",{d:"M6 5v14"}],["rect",{width:"12",height:"18",x:"10",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const PM=["svg",a,[["path",{d:"M2 3v18"}],["rect",{width:"12",height:"18",x:"6",y:"3",rx:"2"}],["path",{d:"M22 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kM=["svg",a,[["rect",{width:"18",height:"14",x:"3",y:"3",rx:"2"}],["path",{d:"M4 21h1"}],["path",{d:"M9 21h1"}],["path",{d:"M14 21h1"}],["path",{d:"M19 21h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const NM=["svg",a,[["path",{d:"M7 2h10"}],["path",{d:"M5 6h14"}],["rect",{width:"18",height:"12",x:"3",y:"10",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DM=["svg",a,[["path",{d:"M3 2h18"}],["rect",{width:"18",height:"12",x:"3",y:"6",rx:"2"}],["path",{d:"M3 22h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const VM=["svg",a,[["line",{x1:"6",x2:"10",y1:"11",y2:"11"}],["line",{x1:"8",x2:"8",y1:"9",y2:"13"}],["line",{x1:"15",x2:"15.01",y1:"12",y2:"12"}],["line",{x1:"18",x2:"18.01",y1:"10",y2:"10"}],["path",{d:"M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UM=["svg",a,[["line",{x1:"6",x2:"10",y1:"12",y2:"12"}],["line",{x1:"8",x2:"8",y1:"10",y2:"14"}],["line",{x1:"15",x2:"15.01",y1:"13",y2:"13"}],["line",{x1:"18",x2:"18.01",y1:"11",y2:"11"}],["rect",{width:"20",height:"12",x:"2",y:"6",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const FM=["svg",a,[["path",{d:"m12 14 4-4"}],["path",{d:"M3.34 19a10 10 0 1 1 17.32 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const BM=["svg",a,[["path",{d:"m14.5 12.5-8 8a2.119 2.119 0 1 1-3-3l8-8"}],["path",{d:"m16 16 6-6"}],["path",{d:"m8 8 6-6"}],["path",{d:"m9 7 8 8"}],["path",{d:"m21 11-8-8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jM=["svg",a,[["path",{d:"M6 3h12l4 6-10 13L2 9Z"}],["path",{d:"M11 3 8 9l4 13 4-13-3-6"}],["path",{d:"M2 9h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const GM=["svg",a,[["path",{d:"M9 10h.01"}],["path",{d:"M15 10h.01"}],["path",{d:"M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qM=["svg",a,[["rect",{x:"3",y:"8",width:"18",height:"4",rx:"1"}],["path",{d:"M12 8v13"}],["path",{d:"M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"}],["path",{d:"M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zM=["svg",a,[["path",{d:"M6 3v12"}],["path",{d:"M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"}],["path",{d:"M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"}],["path",{d:"M15 6a9 9 0 0 0-9 9"}],["path",{d:"M18 15v6"}],["path",{d:"M21 18h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const XM=["svg",a,[["line",{x1:"6",x2:"6",y1:"3",y2:"15"}],["circle",{cx:"18",cy:"6",r:"3"}],["circle",{cx:"6",cy:"18",r:"3"}],["path",{d:"M18 9a9 9 0 0 1-9 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y2=["svg",a,[["circle",{cx:"12",cy:"12",r:"3"}],["line",{x1:"3",x2:"9",y1:"12",y2:"12"}],["line",{x1:"15",x2:"21",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ZM=["svg",a,[["path",{d:"M12 3v6"}],["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"M12 15v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $M=["svg",a,[["circle",{cx:"5",cy:"6",r:"3"}],["path",{d:"M12 6h5a2 2 0 0 1 2 2v7"}],["path",{d:"m15 9-3-3 3-3"}],["circle",{cx:"19",cy:"18",r:"3"}],["path",{d:"M12 18H7a2 2 0 0 1-2-2V9"}],["path",{d:"m9 15 3 3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const WM=["svg",a,[["circle",{cx:"18",cy:"18",r:"3"}],["circle",{cx:"6",cy:"6",r:"3"}],["path",{d:"M13 6h3a2 2 0 0 1 2 2v7"}],["path",{d:"M11 18H8a2 2 0 0 1-2-2V9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const KM=["svg",a,[["circle",{cx:"12",cy:"18",r:"3"}],["circle",{cx:"6",cy:"6",r:"3"}],["circle",{cx:"18",cy:"6",r:"3"}],["path",{d:"M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9"}],["path",{d:"M12 12v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const YM=["svg",a,[["circle",{cx:"5",cy:"6",r:"3"}],["path",{d:"M5 9v6"}],["circle",{cx:"5",cy:"18",r:"3"}],["path",{d:"M12 3v18"}],["circle",{cx:"19",cy:"6",r:"3"}],["path",{d:"M16 15.7A9 9 0 0 0 19 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const JM=["svg",a,[["circle",{cx:"18",cy:"18",r:"3"}],["circle",{cx:"6",cy:"6",r:"3"}],["path",{d:"M6 21V9a9 9 0 0 0 9 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const QM=["svg",a,[["circle",{cx:"5",cy:"6",r:"3"}],["path",{d:"M5 9v12"}],["circle",{cx:"19",cy:"18",r:"3"}],["path",{d:"m15 9-3-3 3-3"}],["path",{d:"M12 6h5a2 2 0 0 1 2 2v7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t6=["svg",a,[["circle",{cx:"6",cy:"6",r:"3"}],["path",{d:"M6 9v12"}],["path",{d:"m21 3-6 6"}],["path",{d:"m21 9-6-6"}],["path",{d:"M18 11.5V15"}],["circle",{cx:"18",cy:"18",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e6=["svg",a,[["circle",{cx:"5",cy:"6",r:"3"}],["path",{d:"M5 9v12"}],["path",{d:"m15 9-3-3 3-3"}],["path",{d:"M12 6h5a2 2 0 0 1 2 2v3"}],["path",{d:"M19 15v6"}],["path",{d:"M22 18h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a6=["svg",a,[["circle",{cx:"6",cy:"6",r:"3"}],["path",{d:"M6 9v12"}],["path",{d:"M13 6h3a2 2 0 0 1 2 2v3"}],["path",{d:"M18 15v6"}],["path",{d:"M21 18h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s6=["svg",a,[["circle",{cx:"18",cy:"18",r:"3"}],["circle",{cx:"6",cy:"6",r:"3"}],["path",{d:"M18 6V5"}],["path",{d:"M18 11v-1"}],["line",{x1:"6",x2:"6",y1:"9",y2:"21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i6=["svg",a,[["circle",{cx:"18",cy:"18",r:"3"}],["circle",{cx:"6",cy:"6",r:"3"}],["path",{d:"M13 6h3a2 2 0 0 1 2 2v7"}],["line",{x1:"6",x2:"6",y1:"9",y2:"21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n6=["svg",a,[["path",{d:"M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"}],["path",{d:"M9 18c-4.51 2-5-2-7-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o6=["svg",a,[["path",{d:"m22 13.29-3.33-10a.42.42 0 0 0-.14-.18.38.38 0 0 0-.22-.11.39.39 0 0 0-.23.07.42.42 0 0 0-.14.18l-2.26 6.67H8.32L6.1 3.26a.42.42 0 0 0-.1-.18.38.38 0 0 0-.26-.08.39.39 0 0 0-.23.07.42.42 0 0 0-.14.18L2 13.29a.74.74 0 0 0 .27.83L12 21l9.69-6.88a.71.71 0 0 0 .31-.83Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r6=["svg",a,[["path",{d:"M5.116 4.104A1 1 0 0 1 6.11 3h11.78a1 1 0 0 1 .994 1.105L17.19 20.21A2 2 0 0 1 15.2 22H8.8a2 2 0 0 1-2-1.79z"}],["path",{d:"M6 12a5 5 0 0 1 6 0 5 5 0 0 0 6 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h6=["svg",a,[["circle",{cx:"6",cy:"15",r:"4"}],["circle",{cx:"18",cy:"15",r:"4"}],["path",{d:"M14 15a2 2 0 0 0-2-2 2 2 0 0 0-2 2"}],["path",{d:"M2.5 13 5 7c.7-1.3 1.4-2 3-2"}],["path",{d:"M21.5 13 19 7c-.7-1.3-1.5-2-3-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c6=["svg",a,[["path",{d:"M15.686 15A14.5 14.5 0 0 1 12 22a14.5 14.5 0 0 1 0-20 10 10 0 1 0 9.542 13"}],["path",{d:"M2 12h8.5"}],["path",{d:"M20 6V4a2 2 0 1 0-4 0v2"}],["rect",{width:"8",height:"5",x:"14",y:"6",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d6=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"}],["path",{d:"M2 12h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l6=["svg",a,[["path",{d:"M12 13V2l8 4-8 4"}],["path",{d:"M20.561 10.222a9 9 0 1 1-12.55-5.29"}],["path",{d:"M8.002 9.997a5 5 0 1 0 8.9 2.02"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p6=["svg",a,[["path",{d:"M18 11.5V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1.4"}],["path",{d:"M14 10V8a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"}],["path",{d:"M10 9.9V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v5"}],["path",{d:"M6 14a2 2 0 0 0-2-2a2 2 0 0 0-2 2"}],["path",{d:"M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8 2 2 0 1 1 4 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u6=["svg",a,[["path",{d:"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"}],["path",{d:"M22 10v6"}],["path",{d:"M6 12.5V16a6 3 0 0 0 12 0v-3.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g6=["svg",a,[["path",{d:"M22 5V2l-5.89 5.89"}],["circle",{cx:"16.6",cy:"15.89",r:"3"}],["circle",{cx:"8.11",cy:"7.4",r:"3"}],["circle",{cx:"12.35",cy:"11.65",r:"3"}],["circle",{cx:"13.91",cy:"5.85",r:"3"}],["circle",{cx:"18.15",cy:"10.09",r:"3"}],["circle",{cx:"6.56",cy:"13.2",r:"3"}],["circle",{cx:"10.8",cy:"17.44",r:"3"}],["circle",{cx:"5",cy:"19",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M6=["svg",a,[["path",{d:"M12 3v17a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H3"}],["path",{d:"m16 19 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J2=["svg",a,[["path",{d:"M12 3v17a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H3"}],["path",{d:"M16 19h6"}],["path",{d:"M19 22v-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v6=["svg",a,[["path",{d:"M12 3v17a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H3"}],["path",{d:"m16 16 5 5"}],["path",{d:"m16 21 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q2=["svg",a,[["path",{d:"M12 3v18"}],["path",{d:"M3 12h18"}],["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ta=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"M3 15h18"}],["path",{d:"M9 3v18"}],["path",{d:"M15 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m6=["svg",a,[["circle",{cx:"12",cy:"9",r:"1"}],["circle",{cx:"19",cy:"9",r:"1"}],["circle",{cx:"5",cy:"9",r:"1"}],["circle",{cx:"12",cy:"15",r:"1"}],["circle",{cx:"19",cy:"15",r:"1"}],["circle",{cx:"5",cy:"15",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f6=["svg",a,[["circle",{cx:"9",cy:"12",r:"1"}],["circle",{cx:"9",cy:"5",r:"1"}],["circle",{cx:"9",cy:"19",r:"1"}],["circle",{cx:"15",cy:"12",r:"1"}],["circle",{cx:"15",cy:"5",r:"1"}],["circle",{cx:"15",cy:"19",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _6=["svg",a,[["circle",{cx:"12",cy:"5",r:"1"}],["circle",{cx:"19",cy:"5",r:"1"}],["circle",{cx:"5",cy:"5",r:"1"}],["circle",{cx:"12",cy:"12",r:"1"}],["circle",{cx:"19",cy:"12",r:"1"}],["circle",{cx:"5",cy:"12",r:"1"}],["circle",{cx:"12",cy:"19",r:"1"}],["circle",{cx:"19",cy:"19",r:"1"}],["circle",{cx:"5",cy:"19",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T6=["svg",a,[["path",{d:"M3 7V5c0-1.1.9-2 2-2h2"}],["path",{d:"M17 3h2c1.1 0 2 .9 2 2v2"}],["path",{d:"M21 17v2c0 1.1-.9 2-2 2h-2"}],["path",{d:"M7 21H5c-1.1 0-2-.9-2-2v-2"}],["rect",{width:"7",height:"5",x:"7",y:"7",rx:"1"}],["rect",{width:"7",height:"5",x:"10",y:"12",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y6=["svg",a,[["path",{d:"m11.9 12.1 4.514-4.514"}],["path",{d:"M20.1 2.3a1 1 0 0 0-1.4 0l-1.114 1.114A2 2 0 0 0 17 4.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 17.828 7h1.344a2 2 0 0 0 1.414-.586L21.7 5.3a1 1 0 0 0 0-1.4z"}],["path",{d:"m6 16 2 2"}],["path",{d:"M8.2 9.9C8.7 8.8 9.8 8 11 8c2.8 0 5 2.2 5 5 0 1.2-.8 2.3-1.9 2.8l-.9.4A2 2 0 0 0 12 18a4 4 0 0 1-4 4c-3.3 0-6-2.7-6-6a4 4 0 0 1 4-4 2 2 0 0 0 1.8-1.2z"}],["circle",{cx:"11.5",cy:"12.5",r:".5",fill:"currentColor"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E6=["svg",a,[["path",{d:"M13.144 21.144A7.274 10.445 45 1 0 2.856 10.856"}],["path",{d:"M13.144 21.144A7.274 4.365 45 0 0 2.856 10.856a7.274 4.365 45 0 0 10.288 10.288"}],["path",{d:"M16.565 10.435 18.6 8.4a2.501 2.501 0 1 0 1.65-4.65 2.5 2.5 0 1 0-4.66 1.66l-2.024 2.025"}],["path",{d:"m8.5 16.5-1-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x6=["svg",a,[["path",{d:"m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9"}],["path",{d:"m18 15 4-4"}],["path",{d:"m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L6=["svg",a,[["path",{d:"M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17"}],["path",{d:"m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"}],["path",{d:"m2 16 6 6"}],["circle",{cx:"16",cy:"9",r:"2.9"}],["circle",{cx:"6",cy:"5",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A6=["svg",a,[["path",{d:"M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"}],["path",{d:"m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"}],["path",{d:"m2 15 6 6"}],["path",{d:"M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ti=["svg",a,[["path",{d:"M11 12h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 14"}],["path",{d:"m7 18 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"}],["path",{d:"m2 13 6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S6=["svg",a,[["path",{d:"M18 12.5V10a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1.4"}],["path",{d:"M14 11V9a2 2 0 1 0-4 0v2"}],["path",{d:"M10 10.5V5a2 2 0 1 0-4 0v9"}],["path",{d:"m7 15-1.76-1.76a2 2 0 0 0-2.83 2.82l3.6 3.6C7.5 21.14 9.2 22 12 22h2a8 8 0 0 0 8-8V7a2 2 0 1 0-4 0v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w6=["svg",a,[["path",{d:"M12 3V2"}],["path",{d:"m15.4 17.4 3.2-2.8a2 2 0 1 1 2.8 2.9l-3.6 3.3c-.7.8-1.7 1.2-2.8 1.2h-4c-1.1 0-2.1-.4-2.8-1.2l-1.302-1.464A1 1 0 0 0 6.151 19H5"}],["path",{d:"M2 14h12a2 2 0 0 1 0 4h-2"}],["path",{d:"M4 10h16"}],["path",{d:"M5 10a7 7 0 0 1 14 0"}],["path",{d:"M5 14v6a1 1 0 0 1-1 1H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b6=["svg",a,[["path",{d:"M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"}],["path",{d:"M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"}],["path",{d:"M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"}],["path",{d:"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O6=["svg",a,[["path",{d:"m11 17 2 2a1 1 0 1 0 3-3"}],["path",{d:"m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"}],["path",{d:"m21 3 1 11h-2"}],["path",{d:"M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"}],["path",{d:"M3 4h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R6=["svg",a,[["path",{d:"M12 2v8"}],["path",{d:"m16 6-4 4-4-4"}],["rect",{width:"20",height:"8",x:"2",y:"14",rx:"2"}],["path",{d:"M6 18h.01"}],["path",{d:"M10 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I6=["svg",a,[["path",{d:"m16 6-4-4-4 4"}],["path",{d:"M12 2v8"}],["rect",{width:"20",height:"8",x:"2",y:"14",rx:"2"}],["path",{d:"M6 18h.01"}],["path",{d:"M10 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C6=["svg",a,[["line",{x1:"22",x2:"2",y1:"12",y2:"12"}],["path",{d:"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"}],["line",{x1:"6",x2:"6.01",y1:"16",y2:"16"}],["line",{x1:"10",x2:"10.01",y1:"16",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H6=["svg",a,[["path",{d:"M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"}],["path",{d:"M14 6a6 6 0 0 1 6 6v3"}],["path",{d:"M4 15v-3a6 6 0 0 1 6-6"}],["rect",{x:"2",y:"15",width:"20",height:"4",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P6=["svg",a,[["line",{x1:"4",x2:"20",y1:"9",y2:"9"}],["line",{x1:"4",x2:"20",y1:"15",y2:"15"}],["line",{x1:"10",x2:"8",y1:"3",y2:"21"}],["line",{x1:"16",x2:"14",y1:"3",y2:"21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k6=["svg",a,[["path",{d:"m5.2 6.2 1.4 1.4"}],["path",{d:"M2 13h2"}],["path",{d:"M20 13h2"}],["path",{d:"m17.4 7.6 1.4-1.4"}],["path",{d:"M22 17H2"}],["path",{d:"M22 21H2"}],["path",{d:"M16 13a4 4 0 0 0-8 0"}],["path",{d:"M12 5V2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N6=["svg",a,[["path",{d:"M22 9a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h1l2 2h12l2-2h1a1 1 0 0 0 1-1Z"}],["path",{d:"M7.5 12h9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D6=["svg",a,[["path",{d:"M4 12h8"}],["path",{d:"M4 18V6"}],["path",{d:"M12 18V6"}],["path",{d:"m17 12 3-2v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V6=["svg",a,[["path",{d:"M4 12h8"}],["path",{d:"M4 18V6"}],["path",{d:"M12 18V6"}],["path",{d:"M21 18h-4c0-4 4-3 4-6 0-1.5-2-2.5-4-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U6=["svg",a,[["path",{d:"M4 12h8"}],["path",{d:"M4 18V6"}],["path",{d:"M12 18V6"}],["path",{d:"M17.5 10.5c1.7-1 3.5 0 3.5 1.5a2 2 0 0 1-2 2"}],["path",{d:"M17 17.5c2 1.5 4 .3 4-1.5a2 2 0 0 0-2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F6=["svg",a,[["path",{d:"M12 18V6"}],["path",{d:"M17 10v3a1 1 0 0 0 1 1h3"}],["path",{d:"M21 10v8"}],["path",{d:"M4 12h8"}],["path",{d:"M4 18V6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B6=["svg",a,[["path",{d:"M4 12h8"}],["path",{d:"M4 18V6"}],["path",{d:"M12 18V6"}],["path",{d:"M17 13v-3h4"}],["path",{d:"M17 17.7c.4.2.8.3 1.3.3 1.5 0 2.7-1.1 2.7-2.5S19.8 13 18.3 13H17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j6=["svg",a,[["path",{d:"M4 12h8"}],["path",{d:"M4 18V6"}],["path",{d:"M12 18V6"}],["circle",{cx:"19",cy:"16",r:"2"}],["path",{d:"M20 10c-2 2-3 3.5-3 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G6=["svg",a,[["path",{d:"M6 12h12"}],["path",{d:"M6 20V4"}],["path",{d:"M18 20V4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q6=["svg",a,[["path",{d:"M21 14h-1.343"}],["path",{d:"M9.128 3.47A9 9 0 0 1 21 12v3.343"}],["path",{d:"m2 2 20 20"}],["path",{d:"M20.414 20.414A2 2 0 0 1 19 21h-1a2 2 0 0 1-2-2v-3"}],["path",{d:"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 2.636-6.364"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z6=["svg",a,[["path",{d:"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X6=["svg",a,[["path",{d:"M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"}],["path",{d:"M21 16v2a4 4 0 0 1-4 4h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z6=["svg",a,[["path",{d:"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"}],["path",{d:"m12 13-1-1 2-2-3-3 2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $6=["svg",a,[["path",{d:"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"}],["path",{d:"M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66"}],["path",{d:"m18 15-2-2"}],["path",{d:"m15 18-2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W6=["svg",a,[["line",{x1:"2",y1:"2",x2:"22",y2:"22"}],["path",{d:"M16.5 16.5 12 21l-7-7c-1.5-1.45-3-3.2-3-5.5a5.5 5.5 0 0 1 2.14-4.35"}],["path",{d:"M8.76 3.1c1.15.22 2.13.78 3.24 1.9 1.5-1.5 2.74-2 4.5-2A5.5 5.5 0 0 1 22 8.5c0 2.12-1.3 3.78-2.67 5.17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K6=["svg",a,[["path",{d:"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"}],["path",{d:"M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y6=["svg",a,[["path",{d:"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J6=["svg",a,[["path",{d:"M11 8c2-3-2-3 0-6"}],["path",{d:"M15.5 8c2-3-2-3 0-6"}],["path",{d:"M6 10h.01"}],["path",{d:"M6 14h.01"}],["path",{d:"M10 16v-4"}],["path",{d:"M14 16v-4"}],["path",{d:"M18 16v-4"}],["path",{d:"M20 6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3"}],["path",{d:"M5 20v2"}],["path",{d:"M19 20v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q6=["svg",a,[["path",{d:"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t8=["svg",a,[["path",{d:"m9 11-6 6v3h9l3-3"}],["path",{d:"m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e8=["svg",a,[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}],["path",{d:"M12 7v5l4 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a8=["svg",a,[["path",{d:"M10.82 16.12c1.69.6 3.91.79 5.18.85.28.01.53-.09.7-.27"}],["path",{d:"M11.14 20.57c.52.24 2.44 1.12 4.08 1.37.46.06.86-.25.9-.71.12-1.52-.3-3.43-.5-4.28"}],["path",{d:"M16.13 21.05c1.65.63 3.68.84 4.87.91a.9.9 0 0 0 .7-.26"}],["path",{d:"M17.99 5.52a20.83 20.83 0 0 1 3.15 4.5.8.8 0 0 1-.68 1.13c-1.17.1-2.5.02-3.9-.25"}],["path",{d:"M20.57 11.14c.24.52 1.12 2.44 1.37 4.08.04.3-.08.59-.31.75"}],["path",{d:"M4.93 4.93a10 10 0 0 0-.67 13.4c.35.43.96.4 1.17-.12.69-1.71 1.07-5.07 1.07-6.71 1.34.45 3.1.9 4.88.62a.85.85 0 0 0 .48-.24"}],["path",{d:"M5.52 17.99c1.05.95 2.91 2.42 4.5 3.15a.8.8 0 0 0 1.13-.68c.2-2.34-.33-5.3-1.57-8.28"}],["path",{d:"M8.35 2.68a10 10 0 0 1 9.98 1.58c.43.35.4.96-.12 1.17-1.5.6-4.3.98-6.07 1.05"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s8=["svg",a,[["path",{d:"M10.82 16.12c1.69.6 3.91.79 5.18.85.55.03 1-.42.97-.97-.06-1.27-.26-3.5-.85-5.18"}],["path",{d:"M11.5 6.5c1.64 0 5-.38 6.71-1.07.52-.2.55-.82.12-1.17A10 10 0 0 0 4.26 18.33c.35.43.96.4 1.17-.12.69-1.71 1.07-5.07 1.07-6.71 1.34.45 3.1.9 4.88.62a.88.88 0 0 0 .73-.74c.3-2.14-.15-3.5-.61-4.88"}],["path",{d:"M15.62 16.95c.2.85.62 2.76.5 4.28a.77.77 0 0 1-.9.7 16.64 16.64 0 0 1-4.08-1.36"}],["path",{d:"M16.13 21.05c1.65.63 3.68.84 4.87.91a.9.9 0 0 0 .96-.96 17.68 17.68 0 0 0-.9-4.87"}],["path",{d:"M16.94 15.62c.86.2 2.77.62 4.29.5a.77.77 0 0 0 .7-.9 16.64 16.64 0 0 0-1.36-4.08"}],["path",{d:"M17.99 5.52a20.82 20.82 0 0 1 3.15 4.5.8.8 0 0 1-.68 1.13c-2.33.2-5.3-.32-8.27-1.57"}],["path",{d:"M4.93 4.93 3 3a.7.7 0 0 1 0-1"}],["path",{d:"M9.58 12.18c1.24 2.98 1.77 5.95 1.57 8.28a.8.8 0 0 1-1.13.68 20.82 20.82 0 0 1-4.5-3.15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i8=["svg",a,[["path",{d:"M12 6v4"}],["path",{d:"M14 14h-4"}],["path",{d:"M14 18h-4"}],["path",{d:"M14 8h-4"}],["path",{d:"M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2"}],["path",{d:"M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n8=["svg",a,[["path",{d:"M10 22v-6.57"}],["path",{d:"M12 11h.01"}],["path",{d:"M12 7h.01"}],["path",{d:"M14 15.43V22"}],["path",{d:"M15 16a5 5 0 0 0-6 0"}],["path",{d:"M16 11h.01"}],["path",{d:"M16 7h.01"}],["path",{d:"M8 11h.01"}],["path",{d:"M8 7h.01"}],["rect",{x:"4",y:"2",width:"16",height:"20",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o8=["svg",a,[["path",{d:"M5 22h14"}],["path",{d:"M5 2h14"}],["path",{d:"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"}],["path",{d:"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r8=["svg",a,[["path",{d:"M10 12V8.964"}],["path",{d:"M14 12V8.964"}],["path",{d:"M15 12a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2a1 1 0 0 1 1-1z"}],["path",{d:"M8.5 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h8=["svg",a,[["path",{d:"M13.22 2.416a2 2 0 0 0-2.511.057l-7 5.999A2 2 0 0 0 3 10v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7.354"}],["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{d:"M15 6h6"}],["path",{d:"M18 3v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ei=["svg",a,[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ai=["svg",a,[["path",{d:"M12 17c5 0 8-2.69 8-6H4c0 3.31 3 6 8 6m-4 4h8m-4-3v3M5.14 11a3.5 3.5 0 1 1 6.71 0"}],["path",{d:"M12.14 11a3.5 3.5 0 1 1 6.71 0"}],["path",{d:"M15.5 6.5a3.5 3.5 0 1 0-7 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const si=["svg",a,[["path",{d:"m7 11 4.08 10.35a1 1 0 0 0 1.84 0L17 11"}],["path",{d:"M17 7A5 5 0 0 0 7 7"}],["path",{d:"M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c8=["svg",a,[["path",{d:"M16 10h2"}],["path",{d:"M16 14h2"}],["path",{d:"M6.17 15a3 3 0 0 1 5.66 0"}],["circle",{cx:"9",cy:"11",r:"2"}],["rect",{x:"2",y:"5",width:"20",height:"14",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d8=["svg",a,[["path",{d:"M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21"}],["path",{d:"m14 19 3 3v-5.5"}],["path",{d:"m17 22 3-3"}],["circle",{cx:"9",cy:"9",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l8=["svg",a,[["path",{d:"M21 9v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7"}],["line",{x1:"16",x2:"22",y1:"5",y2:"5"}],["circle",{cx:"9",cy:"9",r:"2"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p8=["svg",a,[["line",{x1:"2",x2:"22",y1:"2",y2:"22"}],["path",{d:"M10.41 10.41a2 2 0 1 1-2.83-2.83"}],["line",{x1:"13.5",x2:"6",y1:"13.5",y2:"21"}],["line",{x1:"18",x2:"21",y1:"12",y2:"15"}],["path",{d:"M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59"}],["path",{d:"M21 15V5a2 2 0 0 0-2-2H9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u8=["svg",a,[["path",{d:"m11 16-5 5"}],["path",{d:"M11 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6.5"}],["path",{d:"M15.765 22a.5.5 0 0 1-.765-.424V13.38a.5.5 0 0 1 .765-.424l5.878 3.674a1 1 0 0 1 0 1.696z"}],["circle",{cx:"9",cy:"9",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g8=["svg",a,[["path",{d:"M16 5h6"}],["path",{d:"M19 2v6"}],["path",{d:"M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}],["circle",{cx:"9",cy:"9",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M8=["svg",a,[["path",{d:"M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21"}],["path",{d:"m14 19.5 3-3 3 3"}],["path",{d:"M17 22v-5.5"}],["circle",{cx:"9",cy:"9",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v8=["svg",a,[["path",{d:"M16 3h5v5"}],["path",{d:"M17 21h2a2 2 0 0 0 2-2"}],["path",{d:"M21 12v3"}],["path",{d:"m21 3-5 5"}],["path",{d:"M3 7V5a2 2 0 0 1 2-2"}],["path",{d:"m5 21 4.144-4.144a1.21 1.21 0 0 1 1.712 0L13 19"}],["path",{d:"M9 3h3"}],["rect",{x:"3",y:"11",width:"10",height:"10",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m8=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["circle",{cx:"9",cy:"9",r:"2"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f8=["svg",a,[["path",{d:"M18 22H4a2 2 0 0 1-2-2V6"}],["path",{d:"m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18"}],["circle",{cx:"12",cy:"8",r:"2"}],["rect",{width:"16",height:"16",x:"6",y:"2",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _8=["svg",a,[["path",{d:"M12 3v12"}],["path",{d:"m8 11 4 4 4-4"}],["path",{d:"M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T8=["svg",a,[["polyline",{points:"22 12 16 12 14 15 10 15 8 12 2 12"}],["path",{d:"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ii=["svg",a,[["path",{d:"M21 12H11"}],["path",{d:"M21 18H11"}],["path",{d:"M21 6H11"}],["path",{d:"m7 8-4 4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ni=["svg",a,[["path",{d:"M21 12H11"}],["path",{d:"M21 18H11"}],["path",{d:"M21 6H11"}],["path",{d:"m3 8 4 4-4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y8=["svg",a,[["path",{d:"M6 3h12"}],["path",{d:"M6 8h12"}],["path",{d:"m6 13 8.5 8"}],["path",{d:"M6 13h3"}],["path",{d:"M9 13c6.667 0 6.667-10 0-10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E8=["svg",a,[["path",{d:"M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x8=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 16v-4"}],["path",{d:"M12 8h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L8=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 7h.01"}],["path",{d:"M17 7h.01"}],["path",{d:"M7 17h.01"}],["path",{d:"M17 17h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A8=["svg",a,[["rect",{width:"20",height:"20",x:"2",y:"2",rx:"5",ry:"5"}],["path",{d:"M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"}],["line",{x1:"17.5",x2:"17.51",y1:"6.5",y2:"6.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S8=["svg",a,[["line",{x1:"19",x2:"10",y1:"4",y2:"4"}],["line",{x1:"14",x2:"5",y1:"20",y2:"20"}],["line",{x1:"15",x2:"9",y1:"4",y2:"20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w8=["svg",a,[["path",{d:"M20 10c0-4.4-3.6-8-8-8s-8 3.6-8 8 3.6 8 8 8h8"}],["polyline",{points:"16 14 20 18 16 22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b8=["svg",a,[["path",{d:"M4 10c0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8H4"}],["polyline",{points:"8 22 4 18 8 14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O8=["svg",a,[["path",{d:"M12 9.5V21m0-11.5L6 3m6 6.5L18 3"}],["path",{d:"M6 15h12"}],["path",{d:"M6 11h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R8=["svg",a,[["path",{d:"M21 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2Z"}],["path",{d:"M6 15v-2"}],["path",{d:"M12 15V9"}],["circle",{cx:"12",cy:"6",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I8=["svg",a,[["path",{d:"M6 5v11"}],["path",{d:"M12 5v6"}],["path",{d:"M18 5v14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C8=["svg",a,[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H8=["svg",a,[["path",{d:"M12.4 2.7a2.5 2.5 0 0 1 3.4 0l5.5 5.5a2.5 2.5 0 0 1 0 3.4l-3.7 3.7a2.5 2.5 0 0 1-3.4 0L8.7 9.8a2.5 2.5 0 0 1 0-3.4z"}],["path",{d:"m14 7 3 3"}],["path",{d:"m9.4 10.6-6.814 6.814A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P8=["svg",a,[["path",{d:"m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"}],["path",{d:"m21 2-9.6 9.6"}],["circle",{cx:"7.5",cy:"15.5",r:"5.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k8=["svg",a,[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["path",{d:"M6 8h4"}],["path",{d:"M14 8h.01"}],["path",{d:"M18 8h.01"}],["path",{d:"M2 12h20"}],["path",{d:"M6 12v4"}],["path",{d:"M10 12v4"}],["path",{d:"M14 12v4"}],["path",{d:"M18 12v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N8=["svg",a,[["path",{d:"M 20 4 A2 2 0 0 1 22 6"}],["path",{d:"M 22 6 L 22 16.41"}],["path",{d:"M 7 16 L 16 16"}],["path",{d:"M 9.69 4 L 20 4"}],["path",{d:"M14 8h.01"}],["path",{d:"M18 8h.01"}],["path",{d:"m2 2 20 20"}],["path",{d:"M20 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2"}],["path",{d:"M6 8h.01"}],["path",{d:"M8 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D8=["svg",a,[["path",{d:"M10 8h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M14 8h.01"}],["path",{d:"M16 12h.01"}],["path",{d:"M18 8h.01"}],["path",{d:"M6 8h.01"}],["path",{d:"M7 16h10"}],["path",{d:"M8 12h.01"}],["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V8=["svg",a,[["path",{d:"M12 2v5"}],["path",{d:"M6 7h12l4 9H2l4-9Z"}],["path",{d:"M9.17 16a3 3 0 1 0 5.66 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U8=["svg",a,[["path",{d:"m14 5-3 3 2 7 8-8-7-2Z"}],["path",{d:"m14 5-3 3-3-3 3-3 3 3Z"}],["path",{d:"M9.5 6.5 4 12l3 6"}],["path",{d:"M3 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H3Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F8=["svg",a,[["path",{d:"M9 2h6l3 7H6l3-7Z"}],["path",{d:"M12 9v13"}],["path",{d:"M9 22h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B8=["svg",a,[["path",{d:"M11 13h6l3 7H8l3-7Z"}],["path",{d:"M14 13V8a2 2 0 0 0-2-2H8"}],["path",{d:"M4 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4v6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j8=["svg",a,[["path",{d:"M11 4h6l3 7H8l3-7Z"}],["path",{d:"M14 11v5a2 2 0 0 1-2 2H8"}],["path",{d:"M4 15h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4v-6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G8=["svg",a,[["path",{d:"M8 2h8l4 10H4L8 2Z"}],["path",{d:"M12 12v6"}],["path",{d:"M8 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H8Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q8=["svg",a,[["path",{d:"m12 8 6-3-6-3v10"}],["path",{d:"m8 11.99-5.5 3.14a1 1 0 0 0 0 1.74l8.5 4.86a2 2 0 0 0 2 0l8.5-4.86a1 1 0 0 0 0-1.74L16 12"}],["path",{d:"m6.49 12.85 11.02 6.3"}],["path",{d:"M17.51 12.85 6.5 19.15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z8=["svg",a,[["line",{x1:"3",x2:"21",y1:"22",y2:"22"}],["line",{x1:"6",x2:"6",y1:"18",y2:"11"}],["line",{x1:"10",x2:"10",y1:"18",y2:"11"}],["line",{x1:"14",x2:"14",y1:"18",y2:"11"}],["line",{x1:"18",x2:"18",y1:"18",y2:"11"}],["polygon",{points:"12 2 20 7 4 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X8=["svg",a,[["path",{d:"m5 8 6 6"}],["path",{d:"m4 14 6-6 2-3"}],["path",{d:"M2 5h12"}],["path",{d:"M7 2h1"}],["path",{d:"m22 22-5-10-5 10"}],["path",{d:"M14 18h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z8=["svg",a,[["path",{d:"M2 20h20"}],["path",{d:"m9 10 2 2 4-4"}],["rect",{x:"3",y:"4",width:"18",height:"12",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oi=["svg",a,[["rect",{width:"18",height:"12",x:"3",y:"4",rx:"2",ry:"2"}],["line",{x1:"2",x2:"22",y1:"20",y2:"20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $8=["svg",a,[["path",{d:"M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W8=["svg",a,[["path",{d:"M7 22a5 5 0 0 1-2-4"}],["path",{d:"M7 16.93c.96.43 1.96.74 2.99.91"}],["path",{d:"M3.34 14A6.8 6.8 0 0 1 2 10c0-4.42 4.48-8 10-8s10 3.58 10 8a7.19 7.19 0 0 1-.33 2"}],["path",{d:"M5 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"}],["path",{d:"M14.33 22h-.09a.35.35 0 0 1-.24-.32v-10a.34.34 0 0 1 .33-.34c.08 0 .15.03.21.08l7.34 6a.33.33 0 0 1-.21.59h-4.49l-2.57 3.85a.35.35 0 0 1-.28.14z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K8=["svg",a,[["path",{d:"M7 22a5 5 0 0 1-2-4"}],["path",{d:"M3.3 14A6.8 6.8 0 0 1 2 10c0-4.4 4.5-8 10-8s10 3.6 10 8-4.5 8-10 8a12 12 0 0 1-5-1"}],["path",{d:"M5 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y8=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M18 13a6 6 0 0 1-6 5 6 6 0 0 1-6-5h12Z"}],["line",{x1:"9",x2:"9.01",y1:"9",y2:"9"}],["line",{x1:"15",x2:"15.01",y1:"9",y2:"9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J8=["svg",a,[["path",{d:"m16.02 12 5.48 3.13a1 1 0 0 1 0 1.74L13 21.74a2 2 0 0 1-2 0l-8.5-4.87a1 1 0 0 1 0-1.74L7.98 12"}],["path",{d:"M13 13.74a2 2 0 0 1-2 0L2.5 8.87a1 1 0 0 1 0-1.74L11 2.26a2 2 0 0 1 2 0l8.5 4.87a1 1 0 0 1 0 1.74Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ri=["svg",a,[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q8=["svg",a,[["rect",{width:"7",height:"9",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"5",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"9",x:"14",y:"12",rx:"1"}],["rect",{width:"7",height:"5",x:"3",y:"16",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tv=["svg",a,[["rect",{width:"7",height:"7",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ev=["svg",a,[["rect",{width:"7",height:"7",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1"}],["path",{d:"M14 4h7"}],["path",{d:"M14 9h7"}],["path",{d:"M14 15h7"}],["path",{d:"M14 20h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const av=["svg",a,[["rect",{width:"7",height:"18",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sv=["svg",a,[["rect",{width:"18",height:"7",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iv=["svg",a,[["rect",{width:"18",height:"7",x:"3",y:"3",rx:"1"}],["rect",{width:"9",height:"7",x:"3",y:"14",rx:"1"}],["rect",{width:"5",height:"7",x:"16",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nv=["svg",a,[["path",{d:"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"}],["path",{d:"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ov=["svg",a,[["path",{d:"M2 22c1.25-.987 2.27-1.975 3.9-2.2a5.56 5.56 0 0 1 3.8 1.5 4 4 0 0 0 6.187-2.353 3.5 3.5 0 0 0 3.69-5.116A3.5 3.5 0 0 0 20.95 8 3.5 3.5 0 1 0 16 3.05a3.5 3.5 0 0 0-5.831 1.373 3.5 3.5 0 0 0-5.116 3.69 4 4 0 0 0-2.348 6.155C3.499 15.42 4.409 16.712 4.2 18.1 3.926 19.743 3.014 20.732 2 22"}],["path",{d:"M2 22 17 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rv=["svg",a,[["path",{d:"M16 12h3a2 2 0 0 0 1.902-1.38l1.056-3.333A1 1 0 0 0 21 6H3a1 1 0 0 0-.958 1.287l1.056 3.334A2 2 0 0 0 5 12h3"}],["path",{d:"M18 6V3a1 1 0 0 0-1-1h-3"}],["rect",{width:"8",height:"12",x:"8",y:"10",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hv=["svg",a,[["path",{d:"M15 12h6"}],["path",{d:"M15 6h6"}],["path",{d:"m3 13 3.553-7.724a.5.5 0 0 1 .894 0L11 13"}],["path",{d:"M3 18h18"}],["path",{d:"M4 11h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cv=["svg",a,[["rect",{width:"8",height:"18",x:"3",y:"3",rx:"1"}],["path",{d:"M7 3v18"}],["path",{d:"M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dv=["svg",a,[["path",{d:"m16 6 4 14"}],["path",{d:"M12 6v14"}],["path",{d:"M8 8v12"}],["path",{d:"M4 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lv=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m4.93 4.93 4.24 4.24"}],["path",{d:"m14.83 9.17 4.24-4.24"}],["path",{d:"m14.83 14.83 4.24 4.24"}],["path",{d:"m9.17 14.83-4.24 4.24"}],["circle",{cx:"12",cy:"12",r:"4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pv=["svg",a,[["path",{d:"M8 20V8c0-2.2 1.8-4 4-4 1.5 0 2.8.8 3.5 2"}],["path",{d:"M6 12h4"}],["path",{d:"M14 12h2v8"}],["path",{d:"M6 20h4"}],["path",{d:"M14 20h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uv=["svg",a,[["path",{d:"M16.8 11.2c.8-.9 1.2-2 1.2-3.2a6 6 0 0 0-9.3-5"}],["path",{d:"m2 2 20 20"}],["path",{d:"M6.3 6.3a4.67 4.67 0 0 0 1.2 5.2c.7.7 1.3 1.5 1.5 2.5"}],["path",{d:"M9 18h6"}],["path",{d:"M10 22h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gv=["svg",a,[["path",{d:"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"}],["path",{d:"M9 18h6"}],["path",{d:"M10 22h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mv=["svg",a,[["path",{d:"M9 17H7A5 5 0 0 1 7 7"}],["path",{d:"M15 7h2a5 5 0 0 1 4 8"}],["line",{x1:"8",x2:"12",y1:"12",y2:"12"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vv=["svg",a,[["path",{d:"M9 17H7A5 5 0 0 1 7 7h2"}],["path",{d:"M15 7h2a5 5 0 1 1 0 10h-2"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mv=["svg",a,[["path",{d:"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"}],["path",{d:"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fv=["svg",a,[["path",{d:"M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"}],["rect",{width:"4",height:"12",x:"2",y:"9"}],["circle",{cx:"4",cy:"4",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _v=["svg",a,[["path",{d:"M11 18H3"}],["path",{d:"m15 18 2 2 4-4"}],["path",{d:"M16 12H3"}],["path",{d:"M16 6H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tv=["svg",a,[["path",{d:"m3 17 2 2 4-4"}],["path",{d:"m3 7 2 2 4-4"}],["path",{d:"M13 6h8"}],["path",{d:"M13 12h8"}],["path",{d:"M13 18h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yv=["svg",a,[["path",{d:"m3 10 2.5-2.5L3 5"}],["path",{d:"m3 19 2.5-2.5L3 14"}],["path",{d:"M10 6h11"}],["path",{d:"M10 12h11"}],["path",{d:"M10 18h11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ev=["svg",a,[["path",{d:"M16 12H3"}],["path",{d:"M16 6H3"}],["path",{d:"M10 18H3"}],["path",{d:"M21 6v10a2 2 0 0 1-2 2h-5"}],["path",{d:"m16 16-2 2 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xv=["svg",a,[["path",{d:"M10 18h4"}],["path",{d:"M11 6H3"}],["path",{d:"M15 6h6"}],["path",{d:"M18 9V3"}],["path",{d:"M7 12h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lv=["svg",a,[["path",{d:"M3 6h18"}],["path",{d:"M7 12h10"}],["path",{d:"M10 18h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Av=["svg",a,[["path",{d:"M11 12H3"}],["path",{d:"M16 6H3"}],["path",{d:"M16 18H3"}],["path",{d:"M21 12h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sv=["svg",a,[["path",{d:"M21 15V6"}],["path",{d:"M18.5 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"}],["path",{d:"M12 12H3"}],["path",{d:"M16 6H3"}],["path",{d:"M12 18H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wv=["svg",a,[["path",{d:"M10 12h11"}],["path",{d:"M10 18h11"}],["path",{d:"M10 6h11"}],["path",{d:"M4 10h2"}],["path",{d:"M4 6h1v4"}],["path",{d:"M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bv=["svg",a,[["path",{d:"M11 12H3"}],["path",{d:"M16 6H3"}],["path",{d:"M16 18H3"}],["path",{d:"M18 9v6"}],["path",{d:"M21 12h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ov=["svg",a,[["path",{d:"M21 6H3"}],["path",{d:"M7 12H3"}],["path",{d:"M7 18H3"}],["path",{d:"M12 18a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L11 14"}],["path",{d:"M11 10v4h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rv=["svg",a,[["path",{d:"M16 12H3"}],["path",{d:"M16 18H3"}],["path",{d:"M10 6H3"}],["path",{d:"M21 18V8a2 2 0 0 0-2-2h-5"}],["path",{d:"m16 8-2-2 2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Iv=["svg",a,[["rect",{x:"3",y:"5",width:"6",height:"6",rx:"1"}],["path",{d:"m3 17 2 2 4-4"}],["path",{d:"M13 6h8"}],["path",{d:"M13 12h8"}],["path",{d:"M13 18h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cv=["svg",a,[["path",{d:"M21 12h-8"}],["path",{d:"M21 6H8"}],["path",{d:"M21 18h-8"}],["path",{d:"M3 6v4c0 1.1.9 2 2 2h3"}],["path",{d:"M3 10v6c0 1.1.9 2 2 2h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hv=["svg",a,[["path",{d:"M12 12H3"}],["path",{d:"M16 6H3"}],["path",{d:"M12 18H3"}],["path",{d:"m16 12 5 3-5 3v-6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pv=["svg",a,[["path",{d:"M11 12H3"}],["path",{d:"M16 6H3"}],["path",{d:"M16 18H3"}],["path",{d:"m19 10-4 4"}],["path",{d:"m15 10 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kv=["svg",a,[["path",{d:"M3 12h.01"}],["path",{d:"M3 18h.01"}],["path",{d:"M3 6h.01"}],["path",{d:"M8 12h13"}],["path",{d:"M8 18h13"}],["path",{d:"M8 6h13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hi=["svg",a,[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nv=["svg",a,[["path",{d:"M22 12a1 1 0 0 1-10 0 1 1 0 0 0-10 0"}],["path",{d:"M7 20.7a1 1 0 1 1 5-8.7 1 1 0 1 0 5-8.6"}],["path",{d:"M7 3.3a1 1 0 1 1 5 8.6 1 1 0 1 0 5 8.6"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dv=["svg",a,[["path",{d:"M12 2v4"}],["path",{d:"m16.2 7.8 2.9-2.9"}],["path",{d:"M18 12h4"}],["path",{d:"m16.2 16.2 2.9 2.9"}],["path",{d:"M12 18v4"}],["path",{d:"m4.9 19.1 2.9-2.9"}],["path",{d:"M2 12h4"}],["path",{d:"m4.9 4.9 2.9 2.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vv=["svg",a,[["line",{x1:"2",x2:"5",y1:"12",y2:"12"}],["line",{x1:"19",x2:"22",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"2",y2:"5"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22"}],["circle",{cx:"12",cy:"12",r:"7"}],["circle",{cx:"12",cy:"12",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Uv=["svg",a,[["line",{x1:"2",x2:"5",y1:"12",y2:"12"}],["line",{x1:"19",x2:"22",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"2",y2:"5"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22"}],["path",{d:"M7.11 7.11C5.83 8.39 5 10.1 5 12c0 3.87 3.13 7 7 7 1.9 0 3.61-.83 4.89-2.11"}],["path",{d:"M18.71 13.96c.19-.63.29-1.29.29-1.96 0-3.87-3.13-7-7-7-.67 0-1.33.1-1.96.29"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fv=["svg",a,[["line",{x1:"2",x2:"5",y1:"12",y2:"12"}],["line",{x1:"19",x2:"22",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"2",y2:"5"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22"}],["circle",{cx:"12",cy:"12",r:"7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ci=["svg",a,[["circle",{cx:"12",cy:"16",r:"1"}],["rect",{width:"18",height:"12",x:"3",y:"10",rx:"2"}],["path",{d:"M7 10V7a5 5 0 0 1 9.33-2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bv=["svg",a,[["circle",{cx:"12",cy:"16",r:"1"}],["rect",{x:"3",y:"10",width:"18",height:"12",rx:"2"}],["path",{d:"M7 10V7a5 5 0 0 1 10 0v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const di=["svg",a,[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2"}],["path",{d:"M7 11V7a5 5 0 0 1 9.9-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jv=["svg",a,[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gv=["svg",a,[["path",{d:"M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"}],["polyline",{points:"10 17 15 12 10 7"}],["line",{x1:"15",x2:"3",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qv=["svg",a,[["path",{d:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"}],["polyline",{points:"16 17 21 12 16 7"}],["line",{x1:"21",x2:"9",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zv=["svg",a,[["path",{d:"M13 12h8"}],["path",{d:"M13 18h8"}],["path",{d:"M13 6h8"}],["path",{d:"M3 12h1"}],["path",{d:"M3 18h1"}],["path",{d:"M3 6h1"}],["path",{d:"M8 12h1"}],["path",{d:"M8 18h1"}],["path",{d:"M8 6h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xv=["svg",a,[["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}],["path",{d:"M11 11a2 2 0 0 0 4 0 4 4 0 0 0-8 0 6 6 0 0 0 12 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zv=["svg",a,[["path",{d:"M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2"}],["path",{d:"M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14"}],["path",{d:"M10 20h4"}],["circle",{cx:"16",cy:"20",r:"2"}],["circle",{cx:"8",cy:"20",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $v=["svg",a,[["path",{d:"m6 15-4-4 6.75-6.77a7.79 7.79 0 0 1 11 11L13 22l-4-4 6.39-6.36a2.14 2.14 0 0 0-3-3L6 15"}],["path",{d:"m5 8 4 4"}],["path",{d:"m12 15 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wv=["svg",a,[["path",{d:"M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],["path",{d:"m16 19 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kv=["svg",a,[["path",{d:"M22 15V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],["path",{d:"M16 19h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yv=["svg",a,[["path",{d:"M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z"}],["path",{d:"m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jv=["svg",a,[["path",{d:"M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],["path",{d:"M19 16v6"}],["path",{d:"M16 19h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qv=["svg",a,[["path",{d:"M22 10.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h12.5"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],["path",{d:"M18 15.28c.2-.4.5-.8.9-1a2.1 2.1 0 0 1 2.6.4c.3.4.5.8.5 1.3 0 1.3-2 2-2 2"}],["path",{d:"M20 22v.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tm=["svg",a,[["path",{d:"M22 12.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h7.5"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],["path",{d:"M18 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"}],["circle",{cx:"18",cy:"18",r:"3"}],["path",{d:"m22 22-1.5-1.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const em=["svg",a,[["path",{d:"M22 10.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h12.5"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],["path",{d:"M20 14v4"}],["path",{d:"M20 22v.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const am=["svg",a,[["path",{d:"M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h9"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],["path",{d:"m17 17 4 4"}],["path",{d:"m21 17-4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sm=["svg",a,[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const im=["svg",a,[["path",{d:"M22 17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.5C2 7 4 5 6.5 5H18c2.2 0 4 1.8 4 4v8Z"}],["polyline",{points:"15,9 18,9 18,11"}],["path",{d:"M6.5 5C9 5 11 7 11 9.5V17a2 2 0 0 1-2 2"}],["line",{x1:"6",x2:"7",y1:"10",y2:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nm=["svg",a,[["rect",{width:"16",height:"13",x:"6",y:"4",rx:"2"}],["path",{d:"m22 7-7.1 3.78c-.57.3-1.23.3-1.8 0L6 7"}],["path",{d:"M2 8v11c0 1.1.9 2 2 2h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const om=["svg",a,[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["path",{d:"m9 10 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rm=["svg",a,[["path",{d:"M19.43 12.935c.357-.967.57-1.955.57-2.935a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32.197 32.197 0 0 0 .813-.728"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"m16 18 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hm=["svg",a,[["path",{d:"M15 22a1 1 0 0 1-1-1v-4a1 1 0 0 1 .445-.832l3-2a1 1 0 0 1 1.11 0l3 2A1 1 0 0 1 22 17v4a1 1 0 0 1-1 1z"}],["path",{d:"M18 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 .601.2"}],["path",{d:"M18 22v-3"}],["circle",{cx:"10",cy:"10",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cm=["svg",a,[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["path",{d:"M9 10h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dm=["svg",a,[["path",{d:"M18.977 14C19.6 12.701 20 11.343 20 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32 32 0 0 0 .824-.738"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"M16 18h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lm=["svg",a,[["path",{d:"M12.75 7.09a3 3 0 0 1 2.16 2.16"}],["path",{d:"M17.072 17.072c-1.634 2.17-3.527 3.912-4.471 4.727a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 1.432-4.568"}],["path",{d:"m2 2 20 20"}],["path",{d:"M8.475 2.818A8 8 0 0 1 20 10c0 1.183-.31 2.377-.81 3.533"}],["path",{d:"M9.13 9.13a3 3 0 0 0 3.74 3.74"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pm=["svg",a,[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["path",{d:"M12 7v6"}],["path",{d:"M9 10h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const um=["svg",a,[["path",{d:"M19.914 11.105A7.298 7.298 0 0 0 20 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32 32 0 0 0 .824-.738"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"M16 18h6"}],["path",{d:"M19 15v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gm=["svg",a,[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["path",{d:"m14.5 7.5-5 5"}],["path",{d:"m9.5 7.5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mm=["svg",a,[["path",{d:"M19.752 11.901A7.78 7.78 0 0 0 20 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 19 19 0 0 0 .09-.077"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"m21.5 15.5-5 5"}],["path",{d:"m21.5 20.5-5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vm=["svg",a,[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["circle",{cx:"12",cy:"10",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mm=["svg",a,[["path",{d:"M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0"}],["circle",{cx:"12",cy:"8",r:"2"}],["path",{d:"M8.714 14h-3.71a1 1 0 0 0-.948.683l-2.004 6A1 1 0 0 0 3 22h18a1 1 0 0 0 .948-1.316l-2-6a1 1 0 0 0-.949-.684h-3.712"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fm=["svg",a,[["path",{d:"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"}],["path",{d:"M15 5.764v15"}],["path",{d:"M9 3.236v15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _m=["svg",a,[["path",{d:"M8 22h8"}],["path",{d:"M12 11v11"}],["path",{d:"m19 3-7 8-7-8Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tm=["svg",a,[["polyline",{points:"15 3 21 3 21 9"}],["polyline",{points:"9 21 3 21 3 15"}],["line",{x1:"21",x2:"14",y1:"3",y2:"10"}],["line",{x1:"3",x2:"10",y1:"21",y2:"14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ym=["svg",a,[["path",{d:"M8 3H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 8V5a2 2 0 0 0-2-2h-3"}],["path",{d:"M3 16v3a2 2 0 0 0 2 2h3"}],["path",{d:"M16 21h3a2 2 0 0 0 2-2v-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Em=["svg",a,[["path",{d:"M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15"}],["path",{d:"M11 12 5.12 2.2"}],["path",{d:"m13 12 5.88-9.8"}],["path",{d:"M8 7h8"}],["circle",{cx:"12",cy:"17",r:"5"}],["path",{d:"M12 18v-2h-.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xm=["svg",a,[["path",{d:"M9.26 9.26 3 11v3l14.14 3.14"}],["path",{d:"M21 15.34V6l-7.31 2.03"}],["path",{d:"M11.6 16.8a3 3 0 1 1-5.8-1.6"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lm=["svg",a,[["path",{d:"m3 11 18-5v12L3 14v-3z"}],["path",{d:"M11.6 16.8a3 3 0 1 1-5.8-1.6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Am=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"8",x2:"16",y1:"15",y2:"15"}],["line",{x1:"9",x2:"9.01",y1:"9",y2:"9"}],["line",{x1:"15",x2:"15.01",y1:"9",y2:"9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sm=["svg",a,[["path",{d:"M6 19v-3"}],["path",{d:"M10 19v-3"}],["path",{d:"M14 19v-3"}],["path",{d:"M18 19v-3"}],["path",{d:"M8 11V9"}],["path",{d:"M16 11V9"}],["path",{d:"M12 11V9"}],["path",{d:"M2 15h20"}],["path",{d:"M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.1a2 2 0 0 0 0 3.837V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5.1a2 2 0 0 0 0-3.837Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wm=["svg",a,[["line",{x1:"4",x2:"20",y1:"12",y2:"12"}],["line",{x1:"4",x2:"20",y1:"6",y2:"6"}],["line",{x1:"4",x2:"20",y1:"18",y2:"18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bm=["svg",a,[["path",{d:"m8 6 4-4 4 4"}],["path",{d:"M12 2v10.3a4 4 0 0 1-1.172 2.872L4 22"}],["path",{d:"m20 22-5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Om=["svg",a,[["path",{d:"M10 9.5 8 12l2 2.5"}],["path",{d:"m14 9.5 2 2.5-2 2.5"}],["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rm=["svg",a,[["path",{d:"M13.5 3.1c-.5 0-1-.1-1.5-.1s-1 .1-1.5.1"}],["path",{d:"M19.3 6.8a10.45 10.45 0 0 0-2.1-2.1"}],["path",{d:"M20.9 13.5c.1-.5.1-1 .1-1.5s-.1-1-.1-1.5"}],["path",{d:"M17.2 19.3a10.45 10.45 0 0 0 2.1-2.1"}],["path",{d:"M10.5 20.9c.5.1 1 .1 1.5.1s1-.1 1.5-.1"}],["path",{d:"M3.5 17.5 2 22l4.5-1.5"}],["path",{d:"M3.1 10.5c0 .5-.1 1-.1 1.5s.1 1 .1 1.5"}],["path",{d:"M6.8 4.7a10.45 10.45 0 0 0-2.1 2.1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Im=["svg",a,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}],["path",{d:"M15.8 9.2a2.5 2.5 0 0 0-3.5 0l-.3.4-.35-.3a2.42 2.42 0 1 0-3.2 3.6l3.6 3.5 3.6-3.5c1.2-1.2 1.1-2.7.2-3.7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cm=["svg",a,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}],["path",{d:"M8 12h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M16 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hm=["svg",a,[["path",{d:"M20.5 14.9A9 9 0 0 0 9.1 3.5"}],["path",{d:"m2 2 20 20"}],["path",{d:"M5.6 5.6C3 8.3 2.2 12.5 4 16l-2 6 6-2c3.4 1.8 7.6 1.1 10.3-1.7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pm=["svg",a,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}],["path",{d:"M8 12h8"}],["path",{d:"M12 8v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const km=["svg",a,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}],["path",{d:"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"}],["path",{d:"M12 17h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nm=["svg",a,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}],["path",{d:"m10 15-3-3 3-3"}],["path",{d:"M7 12h7a2 2 0 0 1 2 2v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dm=["svg",a,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}],["path",{d:"M12 8v4"}],["path",{d:"M12 16h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vm=["svg",a,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}],["path",{d:"m15 9-6 6"}],["path",{d:"m9 9 6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Um=["svg",a,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fm=["svg",a,[["path",{d:"M10 7.5 8 10l2 2.5"}],["path",{d:"m14 7.5 2 2.5-2 2.5"}],["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bm=["svg",a,[["path",{d:"M10 17H7l-4 4v-7"}],["path",{d:"M14 17h1"}],["path",{d:"M14 3h1"}],["path",{d:"M19 3a2 2 0 0 1 2 2"}],["path",{d:"M21 14v1a2 2 0 0 1-2 2"}],["path",{d:"M21 9v1"}],["path",{d:"M3 9v1"}],["path",{d:"M5 3a2 2 0 0 0-2 2"}],["path",{d:"M9 3h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jm=["svg",a,[["path",{d:"m5 19-2 2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2"}],["path",{d:"M9 10h6"}],["path",{d:"M12 7v6"}],["path",{d:"M9 17h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gm=["svg",a,[["path",{d:"M11.7 3H5a2 2 0 0 0-2 2v16l4-4h12a2 2 0 0 0 2-2v-2.7"}],["circle",{cx:"18",cy:"6",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qm=["svg",a,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"M14.8 7.5a1.84 1.84 0 0 0-2.6 0l-.2.3-.3-.3a1.84 1.84 0 1 0-2.4 2.8L12 13l2.7-2.7c.9-.9.8-2.1.1-2.8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zm=["svg",a,[["path",{d:"M19 15v-2a2 2 0 1 0-4 0v2"}],["path",{d:"M9 17H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3.5"}],["rect",{x:"13",y:"15",width:"8",height:"5",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xm=["svg",a,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"M8 10h.01"}],["path",{d:"M12 10h.01"}],["path",{d:"M16 10h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zm=["svg",a,[["path",{d:"M21 15V5a2 2 0 0 0-2-2H9"}],["path",{d:"m2 2 20 20"}],["path",{d:"M3.6 3.6c-.4.3-.6.8-.6 1.4v16l4-4h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $m=["svg",a,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"M12 7v6"}],["path",{d:"M9 10h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wm=["svg",a,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"M8 12a2 2 0 0 0 2-2V8H8"}],["path",{d:"M14 12a2 2 0 0 0 2-2V8h-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Km=["svg",a,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"m10 7-3 3 3 3"}],["path",{d:"M17 13v-1a2 2 0 0 0-2-2H7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ym=["svg",a,[["path",{d:"M21 12v3a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h7"}],["path",{d:"M16 3h5v5"}],["path",{d:"m16 8 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jm=["svg",a,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"M13 8H7"}],["path",{d:"M17 12H7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qm=["svg",a,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"M12 7v2"}],["path",{d:"M12 13h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t7=["svg",a,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"m14.5 7.5-5 5"}],["path",{d:"m9.5 7.5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e7=["svg",a,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a7=["svg",a,[["path",{d:"M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"}],["path",{d:"M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s7=["svg",a,[["line",{x1:"2",x2:"22",y1:"2",y2:"22"}],["path",{d:"M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"}],["path",{d:"M5 10v2a7 7 0 0 0 12 5"}],["path",{d:"M15 9.34V5a3 3 0 0 0-5.68-1.33"}],["path",{d:"M9 9v3a3 3 0 0 0 5.12 2.12"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const li=["svg",a,[["path",{d:"m11 7.601-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12"}],["path",{d:"M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2-2.072-.356-2.775-3.369-1.5-4.5"}],["circle",{cx:"16",cy:"7",r:"5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i7=["svg",a,[["path",{d:"M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"}],["path",{d:"M19 10v2a7 7 0 0 1-14 0v-2"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n7=["svg",a,[["path",{d:"M18 12h2"}],["path",{d:"M18 16h2"}],["path",{d:"M18 20h2"}],["path",{d:"M18 4h2"}],["path",{d:"M18 8h2"}],["path",{d:"M4 12h2"}],["path",{d:"M4 16h2"}],["path",{d:"M4 20h2"}],["path",{d:"M4 4h2"}],["path",{d:"M4 8h2"}],["path",{d:"M8 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2h-1.5c-.276 0-.494.227-.562.495a2 2 0 0 1-3.876 0C9.994 2.227 9.776 2 9.5 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o7=["svg",a,[["path",{d:"M6 18h8"}],["path",{d:"M3 22h18"}],["path",{d:"M14 22a7 7 0 1 0 0-14h-1"}],["path",{d:"M9 14h2"}],["path",{d:"M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"}],["path",{d:"M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r7=["svg",a,[["rect",{width:"20",height:"15",x:"2",y:"4",rx:"2"}],["rect",{width:"8",height:"7",x:"6",y:"8",rx:"1"}],["path",{d:"M18 8v7"}],["path",{d:"M6 19v2"}],["path",{d:"M18 19v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h7=["svg",a,[["path",{d:"M12 13v8"}],["path",{d:"M12 3v3"}],["path",{d:"M4 6a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h13a2 2 0 0 0 1.152-.365l3.424-2.317a1 1 0 0 0 0-1.635l-3.424-2.318A2 2 0 0 0 17 6z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c7=["svg",a,[["path",{d:"M8 2h8"}],["path",{d:"M9 2v1.343M15 2v2.789a4 4 0 0 0 .672 2.219l.656.984a4 4 0 0 1 .672 2.22v1.131M7.8 7.8l-.128.192A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-3"}],["path",{d:"M7 15a6.47 6.47 0 0 1 5 0 6.472 6.472 0 0 0 3.435.435"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d7=["svg",a,[["path",{d:"M8 2h8"}],["path",{d:"M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2"}],["path",{d:"M7 15a6.472 6.472 0 0 1 5 0 6.47 6.47 0 0 0 5 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l7=["svg",a,[["polyline",{points:"4 14 10 14 10 20"}],["polyline",{points:"20 10 14 10 14 4"}],["line",{x1:"14",x2:"21",y1:"10",y2:"3"}],["line",{x1:"3",x2:"10",y1:"21",y2:"14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p7=["svg",a,[["path",{d:"M8 3v3a2 2 0 0 1-2 2H3"}],["path",{d:"M21 8h-3a2 2 0 0 1-2-2V3"}],["path",{d:"M3 16h3a2 2 0 0 1 2 2v3"}],["path",{d:"M16 21v-3a2 2 0 0 1 2-2h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u7=["svg",a,[["path",{d:"M5 12h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g7=["svg",a,[["path",{d:"m9 10 2 2 4-4"}],["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}],["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M7=["svg",a,[["path",{d:"M12 17v4"}],["path",{d:"m15.2 4.9-.9-.4"}],["path",{d:"m15.2 7.1-.9.4"}],["path",{d:"m16.9 3.2-.4-.9"}],["path",{d:"m16.9 8.8-.4.9"}],["path",{d:"m19.5 2.3-.4.9"}],["path",{d:"m19.5 9.7-.4-.9"}],["path",{d:"m21.7 4.5-.9.4"}],["path",{d:"m21.7 7.5-.9-.4"}],["path",{d:"M22 13v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7"}],["path",{d:"M8 21h8"}],["circle",{cx:"18",cy:"6",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v7=["svg",a,[["circle",{cx:"19",cy:"6",r:"3"}],["path",{d:"M22 12v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"}],["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m7=["svg",a,[["path",{d:"M12 13V7"}],["path",{d:"m15 10-3 3-3-3"}],["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}],["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f7=["svg",a,[["path",{d:"M17 17H4a2 2 0 0 1-2-2V5c0-1.5 1-2 1-2"}],["path",{d:"M22 15V5a2 2 0 0 0-2-2H9"}],["path",{d:"M8 21h8"}],["path",{d:"M12 17v4"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _7=["svg",a,[["path",{d:"M10 13V7"}],["path",{d:"M14 13V7"}],["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}],["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T7=["svg",a,[["path",{d:"M10 7.75a.75.75 0 0 1 1.142-.638l3.664 2.249a.75.75 0 0 1 0 1.278l-3.664 2.25a.75.75 0 0 1-1.142-.64z"}],["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}],["rect",{x:"2",y:"3",width:"20",height:"14",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y7=["svg",a,[["path",{d:"M18 8V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h8"}],["path",{d:"M10 19v-3.96 3.15"}],["path",{d:"M7 19h5"}],["rect",{width:"6",height:"10",x:"16",y:"12",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E7=["svg",a,[["path",{d:"M5.5 20H8"}],["path",{d:"M17 9h.01"}],["rect",{width:"10",height:"16",x:"12",y:"4",rx:"2"}],["path",{d:"M8 6H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h4"}],["circle",{cx:"17",cy:"15",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x7=["svg",a,[["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}],["rect",{x:"2",y:"3",width:"20",height:"14",rx:"2"}],["rect",{x:"9",y:"7",width:"6",height:"6",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L7=["svg",a,[["path",{d:"m9 10 3-3 3 3"}],["path",{d:"M12 13V7"}],["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}],["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A7=["svg",a,[["path",{d:"m14.5 12.5-5-5"}],["path",{d:"m9.5 12.5 5-5"}],["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}],["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S7=["svg",a,[["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}],["line",{x1:"8",x2:"16",y1:"21",y2:"21"}],["line",{x1:"12",x2:"12",y1:"17",y2:"21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w7=["svg",a,[["path",{d:"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9"}],["path",{d:"M20 3v4"}],["path",{d:"M22 5h-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b7=["svg",a,[["path",{d:"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O7=["svg",a,[["path",{d:"m8 3 4 8 5-5 5 15H2L8 3z"}],["path",{d:"M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R7=["svg",a,[["path",{d:"m8 3 4 8 5-5 5 15H2L8 3z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I7=["svg",a,[["path",{d:"M12 6v.343"}],["path",{d:"M18.218 18.218A7 7 0 0 1 5 15V9a7 7 0 0 1 .782-3.218"}],["path",{d:"M19 13.343V9A7 7 0 0 0 8.56 2.902"}],["path",{d:"M22 22 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C7=["svg",a,[["path",{d:"M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H7=["svg",a,[["path",{d:"M2.034 2.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.944L8.204 7.545a1 1 0 0 0-.66.66l-1.066 3.443a.5.5 0 0 1-.944.033z"}],["circle",{cx:"16",cy:"16",r:"6"}],["path",{d:"m11.8 11.8 8.4 8.4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P7=["svg",a,[["path",{d:"M14 4.1 12 6"}],["path",{d:"m5.1 8-2.9-.8"}],["path",{d:"m6 12-1.9 2"}],["path",{d:"M7.2 2.2 8 5.1"}],["path",{d:"M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k7=["svg",a,[["path",{d:"M12.586 12.586 19 19"}],["path",{d:"M3.688 3.037a.497.497 0 0 0-.651.651l6.5 15.999a.501.501 0 0 0 .947-.062l1.569-6.083a2 2 0 0 1 1.448-1.479l6.124-1.579a.5.5 0 0 0 .063-.947z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N7=["svg",a,[["rect",{x:"5",y:"2",width:"14",height:"20",rx:"7"}],["path",{d:"M12 6v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pi=["svg",a,[["path",{d:"M5 3v16h16"}],["path",{d:"m5 19 6-6"}],["path",{d:"m2 6 3-3 3 3"}],["path",{d:"m18 16 3 3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D7=["svg",a,[["path",{d:"M19 13v6h-6"}],["path",{d:"M5 11V5h6"}],["path",{d:"m5 5 14 14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V7=["svg",a,[["path",{d:"M11 19H5v-6"}],["path",{d:"M13 5h6v6"}],["path",{d:"M19 5 5 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U7=["svg",a,[["path",{d:"M11 19H5V13"}],["path",{d:"M19 5L5 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F7=["svg",a,[["path",{d:"M19 13V19H13"}],["path",{d:"M5 5L19 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B7=["svg",a,[["path",{d:"M8 18L12 22L16 18"}],["path",{d:"M12 2V22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j7=["svg",a,[["path",{d:"m18 8 4 4-4 4"}],["path",{d:"M2 12h20"}],["path",{d:"m6 8-4 4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G7=["svg",a,[["path",{d:"M6 8L2 12L6 16"}],["path",{d:"M2 12H22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q7=["svg",a,[["path",{d:"M18 8L22 12L18 16"}],["path",{d:"M2 12H22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z7=["svg",a,[["path",{d:"M5 11V5H11"}],["path",{d:"M5 5L19 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X7=["svg",a,[["path",{d:"M13 5H19V11"}],["path",{d:"M19 5L5 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z7=["svg",a,[["path",{d:"M8 6L12 2L16 6"}],["path",{d:"M12 2V22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $7=["svg",a,[["path",{d:"M12 2v20"}],["path",{d:"m8 18 4 4 4-4"}],["path",{d:"m8 6 4-4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W7=["svg",a,[["path",{d:"M12 2v20"}],["path",{d:"m15 19-3 3-3-3"}],["path",{d:"m19 9 3 3-3 3"}],["path",{d:"M2 12h20"}],["path",{d:"m5 9-3 3 3 3"}],["path",{d:"m9 5 3-3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K7=["svg",a,[["circle",{cx:"8",cy:"18",r:"4"}],["path",{d:"M12 18V2l7 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y7=["svg",a,[["circle",{cx:"12",cy:"18",r:"4"}],["path",{d:"M16 18V2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J7=["svg",a,[["path",{d:"M9 18V5l12-2v13"}],["path",{d:"m9 9 12-2"}],["circle",{cx:"6",cy:"18",r:"3"}],["circle",{cx:"18",cy:"16",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q7=["svg",a,[["path",{d:"M9 18V5l12-2v13"}],["circle",{cx:"6",cy:"18",r:"3"}],["circle",{cx:"18",cy:"16",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tf=["svg",a,[["path",{d:"M9.31 9.31 5 21l7-4 7 4-1.17-3.17"}],["path",{d:"M14.53 8.88 12 2l-1.17 3.17"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ef=["svg",a,[["polygon",{points:"12 2 19 21 12 17 5 21 12 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const af=["svg",a,[["path",{d:"M8.43 8.43 3 11l8 2 2 8 2.57-5.43"}],["path",{d:"M17.39 11.73 22 2l-9.73 4.61"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sf=["svg",a,[["polygon",{points:"3 11 22 2 13 21 11 13 3 11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nf=["svg",a,[["rect",{x:"16",y:"16",width:"6",height:"6",rx:"1"}],["rect",{x:"2",y:"16",width:"6",height:"6",rx:"1"}],["rect",{x:"9",y:"2",width:"6",height:"6",rx:"1"}],["path",{d:"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"}],["path",{d:"M12 12V8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const of=["svg",a,[["path",{d:"M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"}],["path",{d:"M18 14h-8"}],["path",{d:"M15 18h-5"}],["path",{d:"M10 6h8v4h-8V6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rf=["svg",a,[["path",{d:"M6 8.32a7.43 7.43 0 0 1 0 7.36"}],["path",{d:"M9.46 6.21a11.76 11.76 0 0 1 0 11.58"}],["path",{d:"M12.91 4.1a15.91 15.91 0 0 1 .01 15.8"}],["path",{d:"M16.37 2a20.16 20.16 0 0 1 0 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hf=["svg",a,[["path",{d:"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"}],["path",{d:"M2 6h4"}],["path",{d:"M2 10h4"}],["path",{d:"M2 14h4"}],["path",{d:"M2 18h4"}],["path",{d:"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cf=["svg",a,[["path",{d:"M2 6h4"}],["path",{d:"M2 10h4"}],["path",{d:"M2 14h4"}],["path",{d:"M2 18h4"}],["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2"}],["path",{d:"M15 2v20"}],["path",{d:"M15 7h5"}],["path",{d:"M15 12h5"}],["path",{d:"M15 17h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const df=["svg",a,[["path",{d:"M2 6h4"}],["path",{d:"M2 10h4"}],["path",{d:"M2 14h4"}],["path",{d:"M2 18h4"}],["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2"}],["path",{d:"M9.5 8h5"}],["path",{d:"M9.5 12H16"}],["path",{d:"M9.5 16H14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lf=["svg",a,[["path",{d:"M2 6h4"}],["path",{d:"M2 10h4"}],["path",{d:"M2 14h4"}],["path",{d:"M2 18h4"}],["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2"}],["path",{d:"M16 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pf=["svg",a,[["path",{d:"M8 2v4"}],["path",{d:"M12 2v4"}],["path",{d:"M16 2v4"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v2"}],["path",{d:"M20 12v2"}],["path",{d:"M20 18v2a2 2 0 0 1-2 2h-1"}],["path",{d:"M13 22h-2"}],["path",{d:"M7 22H6a2 2 0 0 1-2-2v-2"}],["path",{d:"M4 14v-2"}],["path",{d:"M4 8V6a2 2 0 0 1 2-2h2"}],["path",{d:"M8 10h6"}],["path",{d:"M8 14h8"}],["path",{d:"M8 18h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uf=["svg",a,[["path",{d:"M8 2v4"}],["path",{d:"M12 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"16",height:"18",x:"4",y:"4",rx:"2"}],["path",{d:"M8 10h6"}],["path",{d:"M8 14h8"}],["path",{d:"M8 18h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gf=["svg",a,[["path",{d:"M12 4V2"}],["path",{d:"M5 10v4a7.004 7.004 0 0 0 5.277 6.787c.412.104.802.292 1.102.592L12 22l.621-.621c.3-.3.69-.488 1.102-.592a7.01 7.01 0 0 0 4.125-2.939"}],["path",{d:"M19 10v3.343"}],["path",{d:"M12 12c-1.349-.573-1.905-1.005-2.5-2-.546.902-1.048 1.353-2.5 2-1.018-.644-1.46-1.08-2-2-1.028.71-1.69.918-3 1 1.081-1.048 1.757-2.03 2-3 .194-.776.84-1.551 1.79-2.21m11.654 5.997c.887-.457 1.28-.891 1.556-1.787 1.032.916 1.683 1.157 3 1-1.297-1.036-1.758-2.03-2-3-.5-2-4-4-8-4-.74 0-1.461.068-2.15.192"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mf=["svg",a,[["path",{d:"M12 4V2"}],["path",{d:"M5 10v4a7.004 7.004 0 0 0 5.277 6.787c.412.104.802.292 1.102.592L12 22l.621-.621c.3-.3.69-.488 1.102-.592A7.003 7.003 0 0 0 19 14v-4"}],["path",{d:"M12 4C8 4 4.5 6 4 8c-.243.97-.919 1.952-2 3 1.31-.082 1.972-.29 3-1 .54.92.982 1.356 2 2 1.452-.647 1.954-1.098 2.5-2 .595.995 1.151 1.427 2.5 2 1.31-.621 1.862-1.058 2.5-2 .629.977 1.162 1.423 2.5 2 1.209-.548 1.68-.967 2-2 1.032.916 1.683 1.157 3 1-1.297-1.036-1.758-2.03-2-3-.5-2-4-4-8-4Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ui=["svg",a,[["path",{d:"M12 16h.01"}],["path",{d:"M12 8v4"}],["path",{d:"M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vf=["svg",a,[["path",{d:"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z"}],["path",{d:"M8 12h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gi=["svg",a,[["path",{d:"M10 15V9"}],["path",{d:"M14 15V9"}],["path",{d:"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mi=["svg",a,[["path",{d:"m15 9-6 6"}],["path",{d:"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z"}],["path",{d:"m9 9 6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mf=["svg",a,[["path",{d:"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ff=["svg",a,[["path",{d:"M3 20h4.5a.5.5 0 0 0 .5-.5v-.282a.52.52 0 0 0-.247-.437 8 8 0 1 1 8.494-.001.52.52 0 0 0-.247.438v.282a.5.5 0 0 0 .5.5H21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _f=["svg",a,[["path",{d:"M3 3h6l6 18h6"}],["path",{d:"M14 3h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tf=["svg",a,[["circle",{cx:"12",cy:"12",r:"3"}],["circle",{cx:"19",cy:"5",r:"2"}],["circle",{cx:"5",cy:"19",r:"2"}],["path",{d:"M10.4 21.9a10 10 0 0 0 9.941-15.416"}],["path",{d:"M13.5 2.1a10 10 0 0 0-9.841 15.416"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yf=["svg",a,[["path",{d:"M12 12V4a1 1 0 0 1 1-1h6.297a1 1 0 0 1 .651 1.759l-4.696 4.025"}],["path",{d:"m12 21-7.414-7.414A2 2 0 0 1 4 12.172V6.415a1.002 1.002 0 0 1 1.707-.707L20 20.009"}],["path",{d:"m12.214 3.381 8.414 14.966a1 1 0 0 1-.167 1.199l-1.168 1.163a1 1 0 0 1-.706.291H6.351a1 1 0 0 1-.625-.219L3.25 18.8a1 1 0 0 1 .631-1.781l4.165.027"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ef=["svg",a,[["path",{d:"M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z"}],["path",{d:"m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9"}],["path",{d:"M12 3v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xf=["svg",a,[["path",{d:"m16 16 2 2 4-4"}],["path",{d:"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"}],["path",{d:"m7.5 4.27 9 5.15"}],["polyline",{points:"3.29 7 12 12 20.71 7"}],["line",{x1:"12",x2:"12",y1:"22",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lf=["svg",a,[["path",{d:"M16 16h6"}],["path",{d:"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"}],["path",{d:"m7.5 4.27 9 5.15"}],["polyline",{points:"3.29 7 12 12 20.71 7"}],["line",{x1:"12",x2:"12",y1:"22",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Af=["svg",a,[["path",{d:"M12 22v-9"}],["path",{d:"M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.655 1.655 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z"}],["path",{d:"M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13"}],["path",{d:"M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.636 1.636 0 0 0 1.63 0z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sf=["svg",a,[["path",{d:"M16 16h6"}],["path",{d:"M19 13v6"}],["path",{d:"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"}],["path",{d:"m7.5 4.27 9 5.15"}],["polyline",{points:"3.29 7 12 12 20.71 7"}],["line",{x1:"12",x2:"12",y1:"22",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wf=["svg",a,[["path",{d:"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"}],["path",{d:"m7.5 4.27 9 5.15"}],["polyline",{points:"3.29 7 12 12 20.71 7"}],["line",{x1:"12",x2:"12",y1:"22",y2:"12"}],["circle",{cx:"18.5",cy:"15.5",r:"2.5"}],["path",{d:"M20.27 17.27 22 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bf=["svg",a,[["path",{d:"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"}],["path",{d:"m7.5 4.27 9 5.15"}],["polyline",{points:"3.29 7 12 12 20.71 7"}],["line",{x1:"12",x2:"12",y1:"22",y2:"12"}],["path",{d:"m17 13 5 5m-5 0 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Of=["svg",a,[["path",{d:"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"}],["path",{d:"M12 22V12"}],["path",{d:"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"}],["path",{d:"m7.5 4.27 9 5.15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rf=["svg",a,[["path",{d:"m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11Z"}],["path",{d:"m5 2 5 5"}],["path",{d:"M2 13h15"}],["path",{d:"M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const If=["svg",a,[["rect",{width:"16",height:"6",x:"2",y:"2",rx:"2"}],["path",{d:"M10 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"}],["rect",{width:"4",height:"6",x:"8",y:"16",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vi=["svg",a,[["path",{d:"M10 2v2"}],["path",{d:"M14 2v4"}],["path",{d:"M17 2a1 1 0 0 1 1 1v9H6V3a1 1 0 0 1 1-1z"}],["path",{d:"M6 12a1 1 0 0 0-1 1v1a2 2 0 0 0 2 2h2a1 1 0 0 1 1 1v2.9a2 2 0 1 0 4 0V17a1 1 0 0 1 1-1h2a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cf=["svg",a,[["path",{d:"m14.622 17.897-10.68-2.913"}],["path",{d:"M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z"}],["path",{d:"M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hf=["svg",a,[["circle",{cx:"13.5",cy:"6.5",r:".5",fill:"currentColor"}],["circle",{cx:"17.5",cy:"10.5",r:".5",fill:"currentColor"}],["circle",{cx:"8.5",cy:"7.5",r:".5",fill:"currentColor"}],["circle",{cx:"6.5",cy:"12.5",r:".5",fill:"currentColor"}],["path",{d:"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pf=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 15h18"}],["path",{d:"m15 8-3 3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mi=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M14 15h1"}],["path",{d:"M19 15h2"}],["path",{d:"M3 15h2"}],["path",{d:"M9 15h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kf=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 15h18"}],["path",{d:"m9 10 3-3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nf=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 15h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fi=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}],["path",{d:"m16 15-3-3 3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _i=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 14v1"}],["path",{d:"M9 19v2"}],["path",{d:"M9 3v2"}],["path",{d:"M9 9v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ti=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}],["path",{d:"m14 9 3 3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yi=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Df=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M15 3v18"}],["path",{d:"m8 9 3 3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ei=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M15 14v1"}],["path",{d:"M15 19v2"}],["path",{d:"M15 3v2"}],["path",{d:"M15 9v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vf=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M15 3v18"}],["path",{d:"m10 15-3-3 3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Uf=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M15 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ff=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"m9 16 3-3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xi=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M14 9h1"}],["path",{d:"M19 9h2"}],["path",{d:"M3 9h2"}],["path",{d:"M9 9h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bf=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"m15 14-3 3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jf=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gf=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}],["path",{d:"M9 15h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qf=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 15h12"}],["path",{d:"M15 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Li=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"M9 21V9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zf=["svg",a,[["path",{d:"M13.234 20.252 21 12.3"}],["path",{d:"m16 6-8.414 8.586a2 2 0 0 0 0 2.828 2 2 0 0 0 2.828 0l8.414-8.586a4 4 0 0 0 0-5.656 4 4 0 0 0-5.656 0l-8.415 8.585a6 6 0 1 0 8.486 8.486"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xf=["svg",a,[["path",{d:"M8 21s-4-3-4-9 4-9 4-9"}],["path",{d:"M16 3s4 3 4 9-4 9-4 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zf=["svg",a,[["path",{d:"M11 15h2"}],["path",{d:"M12 12v3"}],["path",{d:"M12 19v3"}],["path",{d:"M15.282 19a1 1 0 0 0 .948-.68l2.37-6.988a7 7 0 1 0-13.2 0l2.37 6.988a1 1 0 0 0 .948.68z"}],["path",{d:"M9 9a3 3 0 1 1 6 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $f=["svg",a,[["path",{d:"M5.8 11.3 2 22l10.7-3.79"}],["path",{d:"M4 3h.01"}],["path",{d:"M22 8h.01"}],["path",{d:"M15 2h.01"}],["path",{d:"M22 20h.01"}],["path",{d:"m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"}],["path",{d:"m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17"}],["path",{d:"m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7"}],["path",{d:"M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wf=["svg",a,[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kf=["svg",a,[["circle",{cx:"11",cy:"4",r:"2"}],["circle",{cx:"18",cy:"8",r:"2"}],["circle",{cx:"20",cy:"16",r:"2"}],["path",{d:"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yf=["svg",a,[["rect",{width:"14",height:"20",x:"5",y:"2",rx:"2"}],["path",{d:"M15 14h.01"}],["path",{d:"M9 6h6"}],["path",{d:"M9 10h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ai=["svg",a,[["path",{d:"M12 20h9"}],["path",{d:"M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jf=["svg",a,[["path",{d:"m10 10-6.157 6.162a2 2 0 0 0-.5.833l-1.322 4.36a.5.5 0 0 0 .622.624l4.358-1.323a2 2 0 0 0 .83-.5L14 13.982"}],["path",{d:"m12.829 7.172 4.359-4.346a1 1 0 1 1 3.986 3.986l-4.353 4.353"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qf=["svg",a,[["path",{d:"M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z"}],["path",{d:"m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18"}],["path",{d:"m2.3 2.3 7.286 7.286"}],["circle",{cx:"11",cy:"11",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Si=["svg",a,[["path",{d:"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t_=["svg",a,[["path",{d:"M12 20h9"}],["path",{d:"M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"}],["path",{d:"m15 5 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e_=["svg",a,[["path",{d:"m10 10-6.157 6.162a2 2 0 0 0-.5.833l-1.322 4.36a.5.5 0 0 0 .622.624l4.358-1.323a2 2 0 0 0 .83-.5L14 13.982"}],["path",{d:"m12.829 7.172 4.359-4.346a1 1 0 1 1 3.986 3.986l-4.353 4.353"}],["path",{d:"m15 5 4 4"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a_=["svg",a,[["path",{d:"M13 7 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L7 13"}],["path",{d:"m8 6 2-2"}],["path",{d:"m18 16 2-2"}],["path",{d:"m17 11 4.3 4.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L11 17"}],["path",{d:"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}],["path",{d:"m15 5 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s_=["svg",a,[["path",{d:"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}],["path",{d:"m15 5 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i_=["svg",a,[["path",{d:"M10.83 2.38a2 2 0 0 1 2.34 0l8 5.74a2 2 0 0 1 .73 2.25l-3.04 9.26a2 2 0 0 1-1.9 1.37H7.04a2 2 0 0 1-1.9-1.37L2.1 10.37a2 2 0 0 1 .73-2.25z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n_=["svg",a,[["line",{x1:"19",x2:"5",y1:"5",y2:"19"}],["circle",{cx:"6.5",cy:"6.5",r:"2.5"}],["circle",{cx:"17.5",cy:"17.5",r:"2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o_=["svg",a,[["circle",{cx:"12",cy:"5",r:"1"}],["path",{d:"m9 20 3-6 3 6"}],["path",{d:"m6 8 6 2 6-2"}],["path",{d:"M12 10v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r_=["svg",a,[["path",{d:"M20 11H4"}],["path",{d:"M20 7H4"}],["path",{d:"M7 21V4a1 1 0 0 1 1-1h4a1 1 0 0 1 0 12H7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h_=["svg",a,[["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"}],["path",{d:"M14.05 2a9 9 0 0 1 8 7.94"}],["path",{d:"M14.05 6A5 5 0 0 1 18 10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c_=["svg",a,[["polyline",{points:"18 2 22 6 18 10"}],["line",{x1:"14",x2:"22",y1:"6",y2:"6"}],["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d_=["svg",a,[["polyline",{points:"16 2 16 8 22 8"}],["line",{x1:"22",x2:"16",y1:"2",y2:"8"}],["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l_=["svg",a,[["line",{x1:"22",x2:"16",y1:"2",y2:"8"}],["line",{x1:"16",x2:"22",y1:"2",y2:"8"}],["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p_=["svg",a,[["path",{d:"M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"}],["line",{x1:"22",x2:"2",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u_=["svg",a,[["polyline",{points:"22 8 22 2 16 2"}],["line",{x1:"16",x2:"22",y1:"8",y2:"2"}],["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g_=["svg",a,[["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M_=["svg",a,[["line",{x1:"9",x2:"9",y1:"4",y2:"20"}],["path",{d:"M4 7c0-1.7 1.3-3 3-3h13"}],["path",{d:"M18 20c-1.7 0-3-1.3-3-3V4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v_=["svg",a,[["path",{d:"M18.5 8c-1.4 0-2.6-.8-3.2-2A6.87 6.87 0 0 0 2 9v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-8.5C22 9.6 20.4 8 18.5 8"}],["path",{d:"M2 14h20"}],["path",{d:"M6 14v4"}],["path",{d:"M10 14v4"}],["path",{d:"M14 14v4"}],["path",{d:"M18 14v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m_=["svg",a,[["path",{d:"M14.531 12.469 6.619 20.38a1 1 0 1 1-3-3l7.912-7.912"}],["path",{d:"M15.686 4.314A12.5 12.5 0 0 0 5.461 2.958 1 1 0 0 0 5.58 4.71a22 22 0 0 1 6.318 3.393"}],["path",{d:"M17.7 3.7a1 1 0 0 0-1.4 0l-4.6 4.6a1 1 0 0 0 0 1.4l2.6 2.6a1 1 0 0 0 1.4 0l4.6-4.6a1 1 0 0 0 0-1.4z"}],["path",{d:"M19.686 8.314a12.501 12.501 0 0 1 1.356 10.225 1 1 0 0 1-1.751-.119 22 22 0 0 0-3.393-6.319"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f_=["svg",a,[["path",{d:"M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4"}],["rect",{width:"10",height:"7",x:"12",y:"13",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const __=["svg",a,[["path",{d:"M2 10h6V4"}],["path",{d:"m2 4 6 6"}],["path",{d:"M21 10V7a2 2 0 0 0-2-2h-7"}],["path",{d:"M3 14v2a2 2 0 0 0 2 2h3"}],["rect",{x:"12",y:"14",width:"10",height:"7",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T_=["svg",a,[["path",{d:"M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"}],["path",{d:"M2 9v1c0 1.1.9 2 2 2h1"}],["path",{d:"M16 11h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y_=["svg",a,[["path",{d:"M14 3v11"}],["path",{d:"M14 9h-3a3 3 0 0 1 0-6h9"}],["path",{d:"M18 3v11"}],["path",{d:"M22 18H2l4-4"}],["path",{d:"m6 22-4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E_=["svg",a,[["path",{d:"M10 3v11"}],["path",{d:"M10 9H7a1 1 0 0 1 0-6h8"}],["path",{d:"M14 3v11"}],["path",{d:"m18 14 4 4H2"}],["path",{d:"m22 18-4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x_=["svg",a,[["path",{d:"M13 4v16"}],["path",{d:"M17 4v16"}],["path",{d:"M19 4H9.5a4.5 4.5 0 0 0 0 9H13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L_=["svg",a,[["path",{d:"M18 11h-4a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h4"}],["path",{d:"M6 7v13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7"}],["rect",{width:"16",height:"5",x:"4",y:"2",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A_=["svg",a,[["path",{d:"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"}],["path",{d:"m8.5 8.5 7 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S_=["svg",a,[["path",{d:"M12 17v5"}],["path",{d:"M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89"}],["path",{d:"m2 2 20 20"}],["path",{d:"M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w_=["svg",a,[["path",{d:"M12 17v5"}],["path",{d:"M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b_=["svg",a,[["path",{d:"m2 22 1-1h3l9-9"}],["path",{d:"M3 21v-3l9-9"}],["path",{d:"m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O_=["svg",a,[["path",{d:"m12 14-1 1"}],["path",{d:"m13.75 18.25-1.25 1.42"}],["path",{d:"M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12"}],["path",{d:"M18.8 9.3a1 1 0 0 0 2.1 7.7"}],["path",{d:"M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R_=["svg",a,[["path",{d:"M2 22h20"}],["path",{d:"M3.77 10.77 2 9l2-4.5 1.1.55c.55.28.9.84.9 1.45s.35 1.17.9 1.45L8 8.5l3-6 1.05.53a2 2 0 0 1 1.09 1.52l.72 5.4a2 2 0 0 0 1.09 1.52l4.4 2.2c.42.22.78.55 1.01.96l.6 1.03c.49.88-.06 1.98-1.06 2.1l-1.18.15c-.47.06-.95-.02-1.37-.24L4.29 11.15a2 2 0 0 1-.52-.38Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I_=["svg",a,[["path",{d:"M2 22h20"}],["path",{d:"M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C_=["svg",a,[["path",{d:"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H_=["svg",a,[["polygon",{points:"6 3 20 12 6 21 6 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P_=["svg",a,[["path",{d:"M9 2v6"}],["path",{d:"M15 2v6"}],["path",{d:"M12 17v5"}],["path",{d:"M5 8h14"}],["path",{d:"M6 11V8h12v3a6 6 0 1 1-12 0Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wi=["svg",a,[["path",{d:"M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z"}],["path",{d:"m2 22 3-3"}],["path",{d:"M7.5 13.5 10 11"}],["path",{d:"M10.5 16.5 13 14"}],["path",{d:"m18 3-4 4h6l-4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k_=["svg",a,[["path",{d:"M12 22v-5"}],["path",{d:"M9 8V2"}],["path",{d:"M15 8V2"}],["path",{d:"M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N_=["svg",a,[["path",{d:"M5 12h14"}],["path",{d:"M12 5v14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D_=["svg",a,[["path",{d:"M3 2v1c0 1 2 1 2 2S3 6 3 7s2 1 2 2-2 1-2 2 2 1 2 2"}],["path",{d:"M18 6h.01"}],["path",{d:"M6 18h.01"}],["path",{d:"M20.83 8.83a4 4 0 0 0-5.66-5.66l-12 12a4 4 0 1 0 5.66 5.66Z"}],["path",{d:"M18 11.66V22a4 4 0 0 0 4-4V6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V_=["svg",a,[["path",{d:"M4 3h16a2 2 0 0 1 2 2v6a10 10 0 0 1-10 10A10 10 0 0 1 2 11V5a2 2 0 0 1 2-2z"}],["polyline",{points:"8 10 12 14 16 10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U_=["svg",a,[["path",{d:"M16.85 18.58a9 9 0 1 0-9.7 0"}],["path",{d:"M8 14a5 5 0 1 1 8 0"}],["circle",{cx:"12",cy:"11",r:"1"}],["path",{d:"M13 17a1 1 0 1 0-2 0l.5 4.5a.5.5 0 1 0 1 0Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F_=["svg",a,[["path",{d:"M10 4.5V4a2 2 0 0 0-2.41-1.957"}],["path",{d:"M13.9 8.4a2 2 0 0 0-1.26-1.295"}],["path",{d:"M21.7 16.2A8 8 0 0 0 22 14v-3a2 2 0 1 0-4 0v-1a2 2 0 0 0-3.63-1.158"}],["path",{d:"m7 15-1.8-1.8a2 2 0 0 0-2.79 2.86L6 19.7a7.74 7.74 0 0 0 6 2.3h2a8 8 0 0 0 5.657-2.343"}],["path",{d:"M6 6v8"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B_=["svg",a,[["path",{d:"M22 14a8 8 0 0 1-8 8"}],["path",{d:"M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2"}],["path",{d:"M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1"}],["path",{d:"M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10"}],["path",{d:"M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j_=["svg",a,[["path",{d:"M18 8a2 2 0 0 0 0-4 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0 0 4"}],["path",{d:"M10 22 9 8"}],["path",{d:"m14 22 1-14"}],["path",{d:"M20 8c.5 0 .9.4.8 1l-2.6 12c-.1.5-.7 1-1.2 1H7c-.6 0-1.1-.4-1.2-1L3.2 9c-.1-.6.3-1 .8-1Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G_=["svg",a,[["path",{d:"M18.6 14.4c.8-.8.8-2 0-2.8l-8.1-8.1a4.95 4.95 0 1 0-7.1 7.1l8.1 8.1c.9.7 2.1.7 2.9-.1Z"}],["path",{d:"m22 22-5.5-5.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q_=["svg",a,[["path",{d:"M18 7c0-5.333-8-5.333-8 0"}],["path",{d:"M10 7v14"}],["path",{d:"M6 21h12"}],["path",{d:"M6 13h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z_=["svg",a,[["path",{d:"M18.36 6.64A9 9 0 0 1 20.77 15"}],["path",{d:"M6.16 6.16a9 9 0 1 0 12.68 12.68"}],["path",{d:"M12 2v4"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X_=["svg",a,[["path",{d:"M12 2v10"}],["path",{d:"M18.4 6.6a9 9 0 1 1-12.77.04"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z_=["svg",a,[["path",{d:"M2 3h20"}],["path",{d:"M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"}],["path",{d:"m7 21 5-5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $_=["svg",a,[["path",{d:"M13.5 22H7a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v.5"}],["path",{d:"m16 19 2 2 4-4"}],["path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2"}],["path",{d:"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W_=["svg",a,[["path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"}],["path",{d:"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"}],["rect",{x:"6",y:"14",width:"12",height:"8",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K_=["svg",a,[["path",{d:"M5 7 3 5"}],["path",{d:"M9 6V3"}],["path",{d:"m13 7 2-2"}],["circle",{cx:"9",cy:"13",r:"3"}],["path",{d:"M11.83 12H20a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2.17"}],["path",{d:"M16 16h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y_=["svg",a,[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["path",{d:"M12 9v11"}],["path",{d:"M2 9h13a2 2 0 0 1 2 2v9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J_=["svg",a,[["path",{d:"M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q_=["svg",a,[["path",{d:"M2.5 16.88a1 1 0 0 1-.32-1.43l9-13.02a1 1 0 0 1 1.64 0l9 13.01a1 1 0 0 1-.32 1.44l-8.51 4.86a2 2 0 0 1-1.98 0Z"}],["path",{d:"M12 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t9=["svg",a,[["rect",{width:"5",height:"5",x:"3",y:"3",rx:"1"}],["rect",{width:"5",height:"5",x:"16",y:"3",rx:"1"}],["rect",{width:"5",height:"5",x:"3",y:"16",rx:"1"}],["path",{d:"M21 16h-3a2 2 0 0 0-2 2v3"}],["path",{d:"M21 21v.01"}],["path",{d:"M12 7v3a2 2 0 0 1-2 2H7"}],["path",{d:"M3 12h.01"}],["path",{d:"M12 3h.01"}],["path",{d:"M12 16v.01"}],["path",{d:"M16 12h1"}],["path",{d:"M21 12v.01"}],["path",{d:"M12 21v-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e9=["svg",a,[["path",{d:"M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"}],["path",{d:"M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a9=["svg",a,[["path",{d:"M13 16a3 3 0 0 1 2.24 5"}],["path",{d:"M18 12h.01"}],["path",{d:"M18 21h-8a4 4 0 0 1-4-4 7 7 0 0 1 7-7h.2L9.6 6.4a1 1 0 1 1 2.8-2.8L15.8 7h.2c3.3 0 6 2.7 6 6v1a2 2 0 0 1-2 2h-1a3 3 0 0 0-3 3"}],["path",{d:"M20 8.54V4a2 2 0 1 0-4 0v3"}],["path",{d:"M7.612 12.524a3 3 0 1 0-1.6 4.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s9=["svg",a,[["path",{d:"M19.07 4.93A10 10 0 0 0 6.99 3.34"}],["path",{d:"M4 6h.01"}],["path",{d:"M2.29 9.62A10 10 0 1 0 21.31 8.35"}],["path",{d:"M16.24 7.76A6 6 0 1 0 8.23 16.67"}],["path",{d:"M12 18h.01"}],["path",{d:"M17.99 11.66A6 6 0 0 1 15.77 16.67"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"m13.41 10.59 5.66-5.66"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i9=["svg",a,[["path",{d:"M12 12h.01"}],["path",{d:"M7.5 4.2c-.3-.5-.9-.7-1.3-.4C3.9 5.5 2.3 8.1 2 11c-.1.5.4 1 1 1h5c0-1.5.8-2.8 2-3.4-1.1-1.9-2-3.5-2.5-4.4z"}],["path",{d:"M21 12c.6 0 1-.4 1-1-.3-2.9-1.8-5.5-4.1-7.1-.4-.3-1.1-.2-1.3.3-.6.9-1.5 2.5-2.6 4.3 1.2.7 2 2 2 3.5h5z"}],["path",{d:"M7.5 19.8c-.3.5-.1 1.1.4 1.3 2.6 1.2 5.6 1.2 8.2 0 .5-.2.7-.8.4-1.3-.5-.9-1.4-2.5-2.5-4.3-1.2.7-2.8.7-4 0-1.1 1.8-2 3.4-2.5 4.3z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n9=["svg",a,[["path",{d:"M3 12h3.28a1 1 0 0 1 .948.684l2.298 7.934a.5.5 0 0 0 .96-.044L13.82 4.771A1 1 0 0 1 14.792 4H21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o9=["svg",a,[["path",{d:"M5 16v2"}],["path",{d:"M19 16v2"}],["rect",{width:"20",height:"8",x:"2",y:"8",rx:"2"}],["path",{d:"M18 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r9=["svg",a,[["path",{d:"M4.9 16.1C1 12.2 1 5.8 4.9 1.9"}],["path",{d:"M7.8 4.7a6.14 6.14 0 0 0-.8 7.5"}],["circle",{cx:"12",cy:"9",r:"2"}],["path",{d:"M16.2 4.8c2 2 2.26 5.11.8 7.47"}],["path",{d:"M19.1 1.9a9.96 9.96 0 0 1 0 14.1"}],["path",{d:"M9.5 18h5"}],["path",{d:"m8 22 4-11 4 11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h9=["svg",a,[["path",{d:"M4.9 19.1C1 15.2 1 8.8 4.9 4.9"}],["path",{d:"M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"}],["path",{d:"M19.1 4.9C23 8.8 23 15.1 19.1 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c9=["svg",a,[["path",{d:"M20.34 17.52a10 10 0 1 0-2.82 2.82"}],["circle",{cx:"19",cy:"19",r:"2"}],["path",{d:"m13.41 13.41 4.18 4.18"}],["circle",{cx:"12",cy:"12",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d9=["svg",a,[["path",{d:"M5 15h14"}],["path",{d:"M5 9h14"}],["path",{d:"m14 20-5-5 6-6-5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l9=["svg",a,[["path",{d:"M22 17a10 10 0 0 0-20 0"}],["path",{d:"M6 17a6 6 0 0 1 12 0"}],["path",{d:"M10 17a2 2 0 0 1 4 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p9=["svg",a,[["path",{d:"M17 5c0-1.7-1.3-3-3-3s-3 1.3-3 3c0 .8.3 1.5.8 2H11c-3.9 0-7 3.1-7 7c0 2.2 1.8 4 4 4"}],["path",{d:"M16.8 3.9c.3-.3.6-.5 1-.7 1.5-.6 3.3.1 3.9 1.6.6 1.5-.1 3.3-1.6 3.9l1.6 2.8c.2.3.2.7.2 1-.2.8-.9 1.2-1.7 1.1 0 0-1.6-.3-2.7-.6H17c-1.7 0-3 1.3-3 3"}],["path",{d:"M13.2 18a3 3 0 0 0-2.2-5"}],["path",{d:"M13 22H4a2 2 0 0 1 0-4h12"}],["path",{d:"M16 9h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u9=["svg",a,[["rect",{width:"12",height:"20",x:"6",y:"2",rx:"2"}],["rect",{width:"20",height:"12",x:"2",y:"6",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g9=["svg",a,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M12 6.5v11"}],["path",{d:"M15 9.4a4 4 0 1 0 0 5.2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M9=["svg",a,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M8 12h5"}],["path",{d:"M16 9.5a4 4 0 1 0 0 5.2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v9=["svg",a,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M8 7h8"}],["path",{d:"M12 17.5 8 15h1a4 4 0 0 0 0-8"}],["path",{d:"M8 11h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m9=["svg",a,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"m12 10 3-3"}],["path",{d:"m9 7 3 3v7.5"}],["path",{d:"M9 11h6"}],["path",{d:"M9 15h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f9=["svg",a,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M8 13h5"}],["path",{d:"M10 17V9.5a2.5 2.5 0 0 1 5 0"}],["path",{d:"M8 17h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _9=["svg",a,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M8 15h5"}],["path",{d:"M8 11h5a2 2 0 1 0 0-4h-3v10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T9=["svg",a,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M10 17V7h5"}],["path",{d:"M10 11h4"}],["path",{d:"M8 15h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y9=["svg",a,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M14 8H8"}],["path",{d:"M16 12H8"}],["path",{d:"M13 16H8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E9=["svg",a,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"}],["path",{d:"M12 17.5v-11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bi=["svg",a,[["rect",{width:"20",height:"12",x:"2",y:"6",rx:"2"}],["path",{d:"M12 12h.01"}],["path",{d:"M17 12h.01"}],["path",{d:"M7 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x9=["svg",a,[["rect",{width:"20",height:"12",x:"2",y:"6",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L9=["svg",a,[["rect",{width:"12",height:"20",x:"6",y:"2",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A9=["svg",a,[["path",{d:"M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5"}],["path",{d:"M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.784 1.784 0 0 0 0-1.775l-1.226-2.12"}],["path",{d:"m14 16-3 3 3 3"}],["path",{d:"M8.293 13.596 7.196 9.5 3.1 10.598"}],["path",{d:"m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843"}],["path",{d:"m13.378 9.633 4.096 1.098 1.097-4.096"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S9=["svg",a,[["path",{d:"m15 14 5-5-5-5"}],["path",{d:"M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w9=["svg",a,[["circle",{cx:"12",cy:"17",r:"1"}],["path",{d:"M21 7v6h-6"}],["path",{d:"M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b9=["svg",a,[["path",{d:"M21 7v6h-6"}],["path",{d:"M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O9=["svg",a,[["path",{d:"M3 2v6h6"}],["path",{d:"M21 12A9 9 0 0 0 6 5.3L3 8"}],["path",{d:"M21 22v-6h-6"}],["path",{d:"M3 12a9 9 0 0 0 15 6.7l3-2.7"}],["circle",{cx:"12",cy:"12",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R9=["svg",a,[["path",{d:"M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}],["path",{d:"M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"}],["path",{d:"M16 16h5v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I9=["svg",a,[["path",{d:"M21 8L18.74 5.74A9.75 9.75 0 0 0 12 3C11 3 10.03 3.16 9.13 3.47"}],["path",{d:"M8 16H3v5"}],["path",{d:"M3 12C3 9.51 4 7.26 5.64 5.64"}],["path",{d:"m3 16 2.26 2.26A9.75 9.75 0 0 0 12 21c2.49 0 4.74-1 6.36-2.64"}],["path",{d:"M21 12c0 1-.16 1.97-.47 2.87"}],["path",{d:"M21 3v5h-5"}],["path",{d:"M22 22 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C9=["svg",a,[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],["path",{d:"M8 16H3v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H9=["svg",a,[["path",{d:"M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6Z"}],["path",{d:"M5 10h14"}],["path",{d:"M15 7v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P9=["svg",a,[["path",{d:"M17 3v10"}],["path",{d:"m12.67 5.5 8.66 5"}],["path",{d:"m12.67 10.5 8.66-5"}],["path",{d:"M9 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k9=["svg",a,[["path",{d:"M4 7V4h16v3"}],["path",{d:"M5 20h6"}],["path",{d:"M13 4 8 20"}],["path",{d:"m15 15 5 5"}],["path",{d:"m20 15-5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N9=["svg",a,[["path",{d:"m17 2 4 4-4 4"}],["path",{d:"M3 11v-1a4 4 0 0 1 4-4h14"}],["path",{d:"m7 22-4-4 4-4"}],["path",{d:"M21 13v1a4 4 0 0 1-4 4H3"}],["path",{d:"M11 10h1v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D9=["svg",a,[["path",{d:"m2 9 3-3 3 3"}],["path",{d:"M13 18H7a2 2 0 0 1-2-2V6"}],["path",{d:"m22 15-3 3-3-3"}],["path",{d:"M11 6h6a2 2 0 0 1 2 2v10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V9=["svg",a,[["path",{d:"m17 2 4 4-4 4"}],["path",{d:"M3 11v-1a4 4 0 0 1 4-4h14"}],["path",{d:"m7 22-4-4 4-4"}],["path",{d:"M21 13v1a4 4 0 0 1-4 4H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U9=["svg",a,[["path",{d:"M14 14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2"}],["path",{d:"M14 4a2 2 0 0 1 2-2"}],["path",{d:"M16 10a2 2 0 0 1-2-2"}],["path",{d:"M20 14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2"}],["path",{d:"M20 2a2 2 0 0 1 2 2"}],["path",{d:"M22 8a2 2 0 0 1-2 2"}],["path",{d:"m3 7 3 3 3-3"}],["path",{d:"M6 10V5a 3 3 0 0 1 3-3h1"}],["rect",{x:"2",y:"14",width:"8",height:"8",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F9=["svg",a,[["path",{d:"M14 4a2 2 0 0 1 2-2"}],["path",{d:"M16 10a2 2 0 0 1-2-2"}],["path",{d:"M20 2a2 2 0 0 1 2 2"}],["path",{d:"M22 8a2 2 0 0 1-2 2"}],["path",{d:"m3 7 3 3 3-3"}],["path",{d:"M6 10V5a3 3 0 0 1 3-3h1"}],["rect",{x:"2",y:"14",width:"8",height:"8",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B9=["svg",a,[["polyline",{points:"7 17 2 12 7 7"}],["polyline",{points:"12 17 7 12 12 7"}],["path",{d:"M22 18v-2a4 4 0 0 0-4-4H7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j9=["svg",a,[["polyline",{points:"9 17 4 12 9 7"}],["path",{d:"M20 18v-2a4 4 0 0 0-4-4H4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G9=["svg",a,[["polygon",{points:"11 19 2 12 11 5 11 19"}],["polygon",{points:"22 19 13 12 22 5 22 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q9=["svg",a,[["path",{d:"M12 11.22C11 9.997 10 9 10 8a2 2 0 0 1 4 0c0 1-.998 2.002-2.01 3.22"}],["path",{d:"m12 18 2.57-3.5"}],["path",{d:"M6.243 9.016a7 7 0 0 1 11.507-.009"}],["path",{d:"M9.35 14.53 12 11.22"}],["path",{d:"M9.35 14.53C7.728 12.246 6 10.221 6 7a6 5 0 0 1 12 0c-.005 3.22-1.778 5.235-3.43 7.5l3.557 4.527a1 1 0 0 1-.203 1.43l-1.894 1.36a1 1 0 0 1-1.384-.215L12 18l-2.679 3.593a1 1 0 0 1-1.39.213l-1.865-1.353a1 1 0 0 1-.203-1.422z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z9=["svg",a,[["path",{d:"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"}],["path",{d:"m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"}],["path",{d:"M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"}],["path",{d:"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X9=["svg",a,[["polyline",{points:"3.5 2 6.5 12.5 18 12.5"}],["line",{x1:"9.5",x2:"5.5",y1:"12.5",y2:"20"}],["line",{x1:"15",x2:"18.5",y1:"12.5",y2:"20"}],["path",{d:"M2.75 18a13 13 0 0 0 18.5 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z9=["svg",a,[["path",{d:"M6 19V5"}],["path",{d:"M10 19V6.8"}],["path",{d:"M14 19v-7.8"}],["path",{d:"M18 5v4"}],["path",{d:"M18 19v-6"}],["path",{d:"M22 19V9"}],["path",{d:"M2 19V9a4 4 0 0 1 4-4c2 0 4 1.33 6 4s4 4 6 4a4 4 0 1 0-3-6.65"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Oi=["svg",a,[["path",{d:"M16.466 7.5C15.643 4.237 13.952 2 12 2 9.239 2 7 6.477 7 12s2.239 10 5 10c.342 0 .677-.069 1-.2"}],["path",{d:"m15.194 13.707 3.814 1.86-1.86 3.814"}],["path",{d:"M19 15.57c-1.804.885-4.274 1.43-7 1.43-5.523 0-10-2.239-10-5s4.477-5 10-5c4.838 0 8.873 1.718 9.8 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $9=["svg",a,[["path",{d:"M20 9V7a2 2 0 0 0-2-2h-6"}],["path",{d:"m15 2-3 3 3 3"}],["path",{d:"M20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W9=["svg",a,[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K9=["svg",a,[["path",{d:"M12 5H6a2 2 0 0 0-2 2v3"}],["path",{d:"m9 8 3-3-3-3"}],["path",{d:"M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y9=["svg",a,[["path",{d:"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J9=["svg",a,[["circle",{cx:"6",cy:"19",r:"3"}],["path",{d:"M9 19h8.5c.4 0 .9-.1 1.3-.2"}],["path",{d:"M5.2 5.2A3.5 3.53 0 0 0 6.5 12H12"}],["path",{d:"m2 2 20 20"}],["path",{d:"M21 15.3a3.5 3.5 0 0 0-3.3-3.3"}],["path",{d:"M15 5h-4.3"}],["circle",{cx:"18",cy:"5",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q9=["svg",a,[["circle",{cx:"6",cy:"19",r:"3"}],["path",{d:"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"}],["circle",{cx:"18",cy:"5",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tT=["svg",a,[["rect",{width:"20",height:"8",x:"2",y:"14",rx:"2"}],["path",{d:"M6.01 18H6"}],["path",{d:"M10.01 18H10"}],["path",{d:"M15 10v4"}],["path",{d:"M17.84 7.17a4 4 0 0 0-5.66 0"}],["path",{d:"M20.66 4.34a8 8 0 0 0-11.31 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ri=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 12h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ii=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M21 9H3"}],["path",{d:"M21 15H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eT=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M21 7.5H3"}],["path",{d:"M21 12H3"}],["path",{d:"M21 16.5H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aT=["svg",a,[["path",{d:"M4 11a9 9 0 0 1 9 9"}],["path",{d:"M4 4a16 16 0 0 1 16 16"}],["circle",{cx:"5",cy:"19",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sT=["svg",a,[["path",{d:"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"}],["path",{d:"m14.5 12.5 2-2"}],["path",{d:"m11.5 9.5 2-2"}],["path",{d:"m8.5 6.5 2-2"}],["path",{d:"m17.5 15.5 2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iT=["svg",a,[["path",{d:"M6 11h8a4 4 0 0 0 0-8H9v18"}],["path",{d:"M6 15h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nT=["svg",a,[["path",{d:"M22 18H2a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4Z"}],["path",{d:"M21 14 10 2 3 14h18Z"}],["path",{d:"M10 2v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oT=["svg",a,[["path",{d:"M7 21h10"}],["path",{d:"M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"}],["path",{d:"M11.38 12a2.4 2.4 0 0 1-.4-4.77 2.4 2.4 0 0 1 3.2-2.77 2.4 2.4 0 0 1 3.47-.63 2.4 2.4 0 0 1 3.37 3.37 2.4 2.4 0 0 1-1.1 3.7 2.51 2.51 0 0 1 .03 1.1"}],["path",{d:"m13 12 4-4"}],["path",{d:"M10.9 7.25A3.99 3.99 0 0 0 4 10c0 .73.2 1.41.54 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rT=["svg",a,[["path",{d:"m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777"}],["path",{d:"M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25"}],["path",{d:"M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9"}],["path",{d:"m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2"}],["rect",{width:"20",height:"4",x:"2",y:"11",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hT=["svg",a,[["path",{d:"M4 10a7.31 7.31 0 0 0 10 10Z"}],["path",{d:"m9 15 3-3"}],["path",{d:"M17 13a6 6 0 0 0-6-6"}],["path",{d:"M21 13A10 10 0 0 0 11 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cT=["svg",a,[["path",{d:"M13 7 9 3 5 7l4 4"}],["path",{d:"m17 11 4 4-4 4-4-4"}],["path",{d:"m8 12 4 4 6-6-4-4Z"}],["path",{d:"m16 8 3-3"}],["path",{d:"M9 21a6 6 0 0 0-6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dT=["svg",a,[["path",{d:"M10 2v3a1 1 0 0 0 1 1h5"}],["path",{d:"M18 18v-6a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6"}],["path",{d:"M18 22H4a2 2 0 0 1-2-2V6"}],["path",{d:"M8 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9.172a2 2 0 0 1 1.414.586l2.828 2.828A2 2 0 0 1 22 6.828V16a2 2 0 0 1-2.01 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lT=["svg",a,[["path",{d:"M13 13H8a1 1 0 0 0-1 1v7"}],["path",{d:"M14 8h1"}],["path",{d:"M17 21v-4"}],["path",{d:"m2 2 20 20"}],["path",{d:"M20.41 20.41A2 2 0 0 1 19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 .59-1.41"}],["path",{d:"M29.5 11.5s5 5 4 5"}],["path",{d:"M9 3h6.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pT=["svg",a,[["path",{d:"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"}],["path",{d:"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"}],["path",{d:"M7 3v4a1 1 0 0 0 1 1h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ci=["svg",a,[["path",{d:"M5 7v11a1 1 0 0 0 1 1h11"}],["path",{d:"M5.293 18.707 11 13"}],["circle",{cx:"19",cy:"19",r:"2"}],["circle",{cx:"5",cy:"5",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uT=["svg",a,[["path",{d:"m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"}],["path",{d:"m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"}],["path",{d:"M7 21h10"}],["path",{d:"M12 3v18"}],["path",{d:"M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gT=["svg",a,[["path",{d:"M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"}],["path",{d:"M14 15H9v-5"}],["path",{d:"M16 3h5v5"}],["path",{d:"M21 3 9 15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const MT=["svg",a,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["path",{d:"M8 7v10"}],["path",{d:"M12 7v10"}],["path",{d:"M17 7v10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vT=["svg",a,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["circle",{cx:"12",cy:"12",r:"1"}],["path",{d:"M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mT=["svg",a,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["path",{d:"M8 14s1.5 2 4 2 4-2 4-2"}],["path",{d:"M9 9h.01"}],["path",{d:"M15 9h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fT=["svg",a,[["path",{d:"M11.246 16.657a1 1 0 0 0 1.508 0l3.57-4.101A2.75 2.75 0 1 0 12 9.168a2.75 2.75 0 1 0-4.324 3.388z"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _T=["svg",a,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["path",{d:"M7 12h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const TT=["svg",a,[["path",{d:"M17 12v4a1 1 0 0 1-1 1h-4"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M17 8V7"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M7 17h.01"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["rect",{x:"7",y:"7",width:"5",height:"5",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yT=["svg",a,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"m16 16-1.9-1.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ET=["svg",a,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["path",{d:"M7 8h8"}],["path",{d:"M7 12h10"}],["path",{d:"M7 16h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xT=["svg",a,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const LT=["svg",a,[["path",{d:"M14 22v-4a2 2 0 1 0-4 0v4"}],["path",{d:"m18 10 3.447 1.724a1 1 0 0 1 .553.894V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7.382a1 1 0 0 1 .553-.894L6 10"}],["path",{d:"M18 5v17"}],["path",{d:"m4 6 7.106-3.553a2 2 0 0 1 1.788 0L20 6"}],["path",{d:"M6 5v17"}],["circle",{cx:"12",cy:"9",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AT=["svg",a,[["path",{d:"M5.42 9.42 8 12"}],["circle",{cx:"4",cy:"8",r:"2"}],["path",{d:"m14 6-8.58 8.58"}],["circle",{cx:"4",cy:"16",r:"2"}],["path",{d:"M10.8 14.8 14 18"}],["path",{d:"M16 12h-2"}],["path",{d:"M22 12h-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ST=["svg",a,[["circle",{cx:"6",cy:"6",r:"3"}],["path",{d:"M8.12 8.12 12 12"}],["path",{d:"M20 4 8.12 15.88"}],["circle",{cx:"6",cy:"18",r:"3"}],["path",{d:"M14.8 14.8 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wT=["svg",a,[["path",{d:"M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3"}],["path",{d:"M8 21h8"}],["path",{d:"M12 17v4"}],["path",{d:"m22 3-5 5"}],["path",{d:"m17 3 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bT=["svg",a,[["path",{d:"M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3"}],["path",{d:"M8 21h8"}],["path",{d:"M12 17v4"}],["path",{d:"m17 8 5-5"}],["path",{d:"M17 3h5v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OT=["svg",a,[["path",{d:"M15 12h-5"}],["path",{d:"M15 8h-5"}],["path",{d:"M19 17V5a2 2 0 0 0-2-2H4"}],["path",{d:"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const RT=["svg",a,[["path",{d:"M19 17V5a2 2 0 0 0-2-2H4"}],["path",{d:"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const IT=["svg",a,[["path",{d:"m8 11 2 2 4-4"}],["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const CT=["svg",a,[["path",{d:"m13 13.5 2-2.5-2-2.5"}],["path",{d:"m21 21-4.3-4.3"}],["path",{d:"M9 8.5 7 11l2 2.5"}],["circle",{cx:"11",cy:"11",r:"8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const HT=["svg",a,[["path",{d:"m13.5 8.5-5 5"}],["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const PT=["svg",a,[["path",{d:"m13.5 8.5-5 5"}],["path",{d:"m8.5 8.5 5 5"}],["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kT=["svg",a,[["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const NT=["svg",a,[["path",{d:"M16 5a4 3 0 0 0-8 0c0 4 8 3 8 7a4 3 0 0 1-8 0"}],["path",{d:"M8 19a4 3 0 0 0 8 0c0-4-8-3-8-7a4 3 0 0 1 8 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hi=["svg",a,[["path",{d:"M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z"}],["path",{d:"M6 12h16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DT=["svg",a,[["rect",{x:"14",y:"14",width:"8",height:"8",rx:"2"}],["rect",{x:"2",y:"2",width:"8",height:"8",rx:"2"}],["path",{d:"M7 14v1a2 2 0 0 0 2 2h1"}],["path",{d:"M14 7h1a2 2 0 0 1 2 2v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const VT=["svg",a,[["path",{d:"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"}],["path",{d:"m21.854 2.147-10.94 10.939"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UT=["svg",a,[["line",{x1:"3",x2:"21",y1:"12",y2:"12"}],["polyline",{points:"8 8 12 4 16 8"}],["polyline",{points:"16 16 12 20 8 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const FT=["svg",a,[["line",{x1:"12",x2:"12",y1:"3",y2:"21"}],["polyline",{points:"8 8 4 12 8 16"}],["polyline",{points:"16 16 20 12 16 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const BT=["svg",a,[["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"M4.5 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-.5"}],["path",{d:"M4.5 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-.5"}],["path",{d:"M6 6h.01"}],["path",{d:"M6 18h.01"}],["path",{d:"m15.7 13.4-.9-.3"}],["path",{d:"m9.2 10.9-.9-.3"}],["path",{d:"m10.6 15.7.3-.9"}],["path",{d:"m13.6 15.7-.4-1"}],["path",{d:"m10.8 9.3-.4-1"}],["path",{d:"m8.3 13.6 1-.4"}],["path",{d:"m14.7 10.8 1-.4"}],["path",{d:"m13.4 8.3-.3.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jT=["svg",a,[["path",{d:"M6 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"}],["path",{d:"M6 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2"}],["path",{d:"M6 6h.01"}],["path",{d:"M6 18h.01"}],["path",{d:"m13 6-4 6h6l-4 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const GT=["svg",a,[["path",{d:"M7 2h13a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-5"}],["path",{d:"M10 10 2.5 2.5C2 2 2 2.5 2 5v3a2 2 0 0 0 2 2h6z"}],["path",{d:"M22 17v-1a2 2 0 0 0-2-2h-1"}],["path",{d:"M4 14a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16.5l1-.5.5.5-8-8H4z"}],["path",{d:"M6 18h.01"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qT=["svg",a,[["rect",{width:"20",height:"8",x:"2",y:"2",rx:"2",ry:"2"}],["rect",{width:"20",height:"8",x:"2",y:"14",rx:"2",ry:"2"}],["line",{x1:"6",x2:"6.01",y1:"6",y2:"6"}],["line",{x1:"6",x2:"6.01",y1:"18",y2:"18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zT=["svg",a,[["path",{d:"M20 7h-9"}],["path",{d:"M14 17H5"}],["circle",{cx:"17",cy:"17",r:"3"}],["circle",{cx:"7",cy:"7",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const XT=["svg",a,[["path",{d:"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"}],["circle",{cx:"12",cy:"12",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ZT=["svg",a,[["path",{d:"M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"}],["rect",{x:"3",y:"14",width:"7",height:"7",rx:"1"}],["circle",{cx:"17.5",cy:"17.5",r:"3.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $T=["svg",a,[["circle",{cx:"18",cy:"5",r:"3"}],["circle",{cx:"6",cy:"12",r:"3"}],["circle",{cx:"18",cy:"19",r:"3"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const WT=["svg",a,[["path",{d:"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"}],["polyline",{points:"16 6 12 2 8 6"}],["line",{x1:"12",x2:"12",y1:"2",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const KT=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["line",{x1:"3",x2:"21",y1:"9",y2:"9"}],["line",{x1:"3",x2:"21",y1:"15",y2:"15"}],["line",{x1:"9",x2:"9",y1:"9",y2:"21"}],["line",{x1:"15",x2:"15",y1:"9",y2:"21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const YT=["svg",a,[["path",{d:"M14 11a2 2 0 1 1-4 0 4 4 0 0 1 8 0 6 6 0 0 1-12 0 8 8 0 0 1 16 0 10 10 0 1 1-20 0 11.93 11.93 0 0 1 2.42-7.22 2 2 0 1 1 3.16 2.44"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const JT=["svg",a,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"M12 8v4"}],["path",{d:"M12 16h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const QT=["svg",a,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m4.243 5.21 14.39 12.472"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ty=["svg",a,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m9 12 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ey=["svg",a,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"M8 12h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M16 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ay=["svg",a,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"M12 22V2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sy=["svg",a,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"M9 12h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iy=["svg",a,[["path",{d:"m2 2 20 20"}],["path",{d:"M5 5a1 1 0 0 0-1 1v7c0 5 3.5 7.5 7.67 8.94a1 1 0 0 0 .67.01c2.35-.82 4.48-1.97 5.9-3.71"}],["path",{d:"M9.309 3.652A12.252 12.252 0 0 0 11.24 2.28a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v7a9.784 9.784 0 0 1-.08 1.264"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ny=["svg",a,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"M9 12h6"}],["path",{d:"M12 9v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oy=["svg",a,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"M9.1 9a3 3 0 0 1 5.82 1c0 2-3 3-3 3"}],["path",{d:"M12 17h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pi=["svg",a,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m14.5 9.5-5 5"}],["path",{d:"m9.5 9.5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ry=["svg",a,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hy=["svg",a,[["circle",{cx:"12",cy:"12",r:"8"}],["path",{d:"M12 2v7.5"}],["path",{d:"m19 5-5.23 5.23"}],["path",{d:"M22 12h-7.5"}],["path",{d:"m19 19-5.23-5.23"}],["path",{d:"M12 14.5V22"}],["path",{d:"M10.23 13.77 5 19"}],["path",{d:"M9.5 12H2"}],["path",{d:"M10.23 10.23 5 5"}],["circle",{cx:"12",cy:"12",r:"2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cy=["svg",a,[["path",{d:"M12 10.189V14"}],["path",{d:"M12 2v3"}],["path",{d:"M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"}],["path",{d:"M19.38 20A11.6 11.6 0 0 0 21 14l-8.188-3.639a2 2 0 0 0-1.624 0L3 14a11.6 11.6 0 0 0 2.81 7.76"}],["path",{d:"M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dy=["svg",a,[["path",{d:"M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ly=["svg",a,[["path",{d:"M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"}],["path",{d:"M3 6h18"}],["path",{d:"M16 10a4 4 0 0 1-8 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const py=["svg",a,[["path",{d:"m15 11-1 9"}],["path",{d:"m19 11-4-7"}],["path",{d:"M2 11h20"}],["path",{d:"m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"}],["path",{d:"M4.5 15.5h15"}],["path",{d:"m5 11 4-7"}],["path",{d:"m9 11 1 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uy=["svg",a,[["circle",{cx:"8",cy:"21",r:"1"}],["circle",{cx:"19",cy:"21",r:"1"}],["path",{d:"M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gy=["svg",a,[["path",{d:"M2 22v-5l5-5 5 5-5 5z"}],["path",{d:"M9.5 14.5 16 8"}],["path",{d:"m17 2 5 5-.5.5a3.53 3.53 0 0 1-5 0s0 0 0 0a3.53 3.53 0 0 1 0-5L17 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const My=["svg",a,[["path",{d:"m4 4 2.5 2.5"}],["path",{d:"M13.5 6.5a4.95 4.95 0 0 0-7 7"}],["path",{d:"M15 5 5 15"}],["path",{d:"M14 17v.01"}],["path",{d:"M10 16v.01"}],["path",{d:"M13 13v.01"}],["path",{d:"M16 10v.01"}],["path",{d:"M11 20v.01"}],["path",{d:"M17 14v.01"}],["path",{d:"M20 11v.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vy=["svg",a,[["path",{d:"m15 15 6 6m-6-6v4.8m0-4.8h4.8"}],["path",{d:"M9 19.8V15m0 0H4.2M9 15l-6 6"}],["path",{d:"M15 4.2V9m0 0h4.8M15 9l6-6"}],["path",{d:"M9 4.2V9m0 0H4.2M9 9 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const my=["svg",a,[["path",{d:"M12 22v-7l-2-2"}],["path",{d:"M17 8v.8A6 6 0 0 1 13.8 20H10A6.5 6.5 0 0 1 7 8a5 5 0 0 1 10 0Z"}],["path",{d:"m14 14-2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fy=["svg",a,[["path",{d:"m18 14 4 4-4 4"}],["path",{d:"m18 2 4 4-4 4"}],["path",{d:"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"}],["path",{d:"M2 6h1.972a4 4 0 0 1 3.6 2.2"}],["path",{d:"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _y=["svg",a,[["path",{d:"M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ty=["svg",a,[["path",{d:"M2 20h.01"}],["path",{d:"M7 20v-4"}],["path",{d:"M12 20v-8"}],["path",{d:"M17 20V8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yy=["svg",a,[["path",{d:"M2 20h.01"}],["path",{d:"M7 20v-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ey=["svg",a,[["path",{d:"M2 20h.01"}],["path",{d:"M7 20v-4"}],["path",{d:"M12 20v-8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xy=["svg",a,[["path",{d:"M2 20h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ly=["svg",a,[["path",{d:"M2 20h.01"}],["path",{d:"M7 20v-4"}],["path",{d:"M12 20v-8"}],["path",{d:"M17 20V8"}],["path",{d:"M22 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ay=["svg",a,[["path",{d:"m21 17-2.156-1.868A.5.5 0 0 0 18 15.5v.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1c0-2.545-3.991-3.97-8.5-4a1 1 0 0 0 0 5c4.153 0 4.745-11.295 5.708-13.5a2.5 2.5 0 1 1 3.31 3.284"}],["path",{d:"M3 21h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sy=["svg",a,[["path",{d:"M10 9H4L2 7l2-2h6"}],["path",{d:"M14 5h6l2 2-2 2h-6"}],["path",{d:"M10 22V4a2 2 0 1 1 4 0v18"}],["path",{d:"M8 22h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wy=["svg",a,[["path",{d:"M12 13v8"}],["path",{d:"M12 3v3"}],["path",{d:"M18 6a2 2 0 0 1 1.387.56l2.307 2.22a1 1 0 0 1 0 1.44l-2.307 2.22A2 2 0 0 1 18 13H6a2 2 0 0 1-1.387-.56l-2.306-2.22a1 1 0 0 1 0-1.44l2.306-2.22A2 2 0 0 1 6 6z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const by=["svg",a,[["path",{d:"M7 18v-6a5 5 0 1 1 10 0v6"}],["path",{d:"M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z"}],["path",{d:"M21 12h1"}],["path",{d:"M18.5 4.5 18 5"}],["path",{d:"M2 12h1"}],["path",{d:"M12 2v1"}],["path",{d:"m4.929 4.929.707.707"}],["path",{d:"M12 12v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Oy=["svg",a,[["polygon",{points:"19 20 9 12 19 4 19 20"}],["line",{x1:"5",x2:"5",y1:"19",y2:"5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ry=["svg",a,[["polygon",{points:"5 4 15 12 5 20 5 4"}],["line",{x1:"19",x2:"19",y1:"5",y2:"19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Iy=["svg",a,[["path",{d:"m12.5 17-.5-1-.5 1h1z"}],["path",{d:"M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z"}],["circle",{cx:"15",cy:"12",r:"1"}],["circle",{cx:"9",cy:"12",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cy=["svg",a,[["rect",{width:"3",height:"8",x:"13",y:"2",rx:"1.5"}],["path",{d:"M19 8.5V10h1.5A1.5 1.5 0 1 0 19 8.5"}],["rect",{width:"3",height:"8",x:"8",y:"14",rx:"1.5"}],["path",{d:"M5 15.5V14H3.5A1.5 1.5 0 1 0 5 15.5"}],["rect",{width:"8",height:"3",x:"14",y:"13",rx:"1.5"}],["path",{d:"M15.5 19H14v1.5a1.5 1.5 0 1 0 1.5-1.5"}],["rect",{width:"8",height:"3",x:"2",y:"8",rx:"1.5"}],["path",{d:"M8.5 5H10V3.5A1.5 1.5 0 1 0 8.5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hy=["svg",a,[["path",{d:"M22 2 2 22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Py=["svg",a,[["path",{d:"M11 16.586V19a1 1 0 0 1-1 1H2L18.37 3.63a1 1 0 1 1 3 3l-9.663 9.663a1 1 0 0 1-1.414 0L8 14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ky=["svg",a,[["line",{x1:"21",x2:"14",y1:"4",y2:"4"}],["line",{x1:"10",x2:"3",y1:"4",y2:"4"}],["line",{x1:"21",x2:"12",y1:"12",y2:"12"}],["line",{x1:"8",x2:"3",y1:"12",y2:"12"}],["line",{x1:"21",x2:"16",y1:"20",y2:"20"}],["line",{x1:"12",x2:"3",y1:"20",y2:"20"}],["line",{x1:"14",x2:"14",y1:"2",y2:"6"}],["line",{x1:"8",x2:"8",y1:"10",y2:"14"}],["line",{x1:"16",x2:"16",y1:"18",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ki=["svg",a,[["line",{x1:"4",x2:"4",y1:"21",y2:"14"}],["line",{x1:"4",x2:"4",y1:"10",y2:"3"}],["line",{x1:"12",x2:"12",y1:"21",y2:"12"}],["line",{x1:"12",x2:"12",y1:"8",y2:"3"}],["line",{x1:"20",x2:"20",y1:"21",y2:"16"}],["line",{x1:"20",x2:"20",y1:"12",y2:"3"}],["line",{x1:"2",x2:"6",y1:"14",y2:"14"}],["line",{x1:"10",x2:"14",y1:"8",y2:"8"}],["line",{x1:"18",x2:"22",y1:"16",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ny=["svg",a,[["rect",{width:"14",height:"20",x:"5",y:"2",rx:"2",ry:"2"}],["path",{d:"M12.667 8 10 12h4l-2.667 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dy=["svg",a,[["rect",{width:"7",height:"12",x:"2",y:"6",rx:"1"}],["path",{d:"M13 8.32a7.43 7.43 0 0 1 0 7.36"}],["path",{d:"M16.46 6.21a11.76 11.76 0 0 1 0 11.58"}],["path",{d:"M19.91 4.1a15.91 15.91 0 0 1 .01 15.8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vy=["svg",a,[["rect",{width:"14",height:"20",x:"5",y:"2",rx:"2",ry:"2"}],["path",{d:"M12 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Uy=["svg",a,[["path",{d:"M22 11v1a10 10 0 1 1-9-10"}],["path",{d:"M8 14s1.5 2 4 2 4-2 4-2"}],["line",{x1:"9",x2:"9.01",y1:"9",y2:"9"}],["line",{x1:"15",x2:"15.01",y1:"9",y2:"9"}],["path",{d:"M16 5h6"}],["path",{d:"M19 2v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fy=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M8 14s1.5 2 4 2 4-2 4-2"}],["line",{x1:"9",x2:"9.01",y1:"9",y2:"9"}],["line",{x1:"15",x2:"15.01",y1:"9",y2:"9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const By=["svg",a,[["path",{d:"M2 13a6 6 0 1 0 12 0 4 4 0 1 0-8 0 2 2 0 0 0 4 0"}],["circle",{cx:"10",cy:"13",r:"8"}],["path",{d:"M2 21h12c4.4 0 8-3.6 8-8V7a2 2 0 1 0-4 0v6"}],["path",{d:"M18 3 19.1 5.2"}],["path",{d:"M22 3 20.9 5.2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jy=["svg",a,[["line",{x1:"2",x2:"22",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"2",y2:"22"}],["path",{d:"m20 16-4-4 4-4"}],["path",{d:"m4 8 4 4-4 4"}],["path",{d:"m16 4-4 4-4-4"}],["path",{d:"m8 20 4-4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gy=["svg",a,[["path",{d:"M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"}],["path",{d:"M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"}],["path",{d:"M4 18v2"}],["path",{d:"M20 18v2"}],["path",{d:"M12 4v9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qy=["svg",a,[["path",{d:"M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"}],["path",{d:"M7 21h10"}],["path",{d:"M19.5 12 22 6"}],["path",{d:"M16.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62"}],["path",{d:"M11.25 3c.27.1.8.53.74 1.36-.05.83-.93 1.2-.98 2.02-.06.78.33 1.24.72 1.62"}],["path",{d:"M6.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.74 1.62"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zy=["svg",a,[["path",{d:"M22 17v1c0 .5-.5 1-1 1H3c-.5 0-1-.5-1-1v-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xy=["svg",a,[["path",{d:"M5 9c-1.5 1.5-3 3.2-3 5.5A5.5 5.5 0 0 0 7.5 20c1.8 0 3-.5 4.5-2 1.5 1.5 2.7 2 4.5 2a5.5 5.5 0 0 0 5.5-5.5c0-2.3-1.5-4-3-5.5l-7-7-7 7Z"}],["path",{d:"M12 18v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zy=["svg",a,[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ni=["svg",a,[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"}],["path",{d:"M20 3v4"}],["path",{d:"M22 5h-4"}],["path",{d:"M4 17v2"}],["path",{d:"M5 18H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $y=["svg",a,[["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2"}],["path",{d:"M12 6h.01"}],["circle",{cx:"12",cy:"14",r:"4"}],["path",{d:"M12 14h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wy=["svg",a,[["path",{d:"M8.8 20v-4.1l1.9.2a2.3 2.3 0 0 0 2.164-2.1V8.3A5.37 5.37 0 0 0 2 8.25c0 2.8.656 3.054 1 4.55a5.77 5.77 0 0 1 .029 2.758L2 20"}],["path",{d:"M19.8 17.8a7.5 7.5 0 0 0 .003-10.603"}],["path",{d:"M17 15a3.5 3.5 0 0 0-.025-4.975"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ky=["svg",a,[["path",{d:"m6 16 6-12 6 12"}],["path",{d:"M8 12h8"}],["path",{d:"M4 21c1.1 0 1.1-1 2.3-1s1.1 1 2.3 1c1.1 0 1.1-1 2.3-1 1.1 0 1.1 1 2.3 1 1.1 0 1.1-1 2.3-1 1.1 0 1.1 1 2.3 1 1.1 0 1.1-1 2.3-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yy=["svg",a,[["path",{d:"m6 16 6-12 6 12"}],["path",{d:"M8 12h8"}],["path",{d:"m16 20 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jy=["svg",a,[["circle",{cx:"19",cy:"5",r:"2"}],["circle",{cx:"5",cy:"19",r:"2"}],["path",{d:"M5 17A12 12 0 0 1 17 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qy=["svg",a,[["path",{d:"M16 3h5v5"}],["path",{d:"M8 3H3v5"}],["path",{d:"M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"}],["path",{d:"m15 9 6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tE=["svg",a,[["path",{d:"M3 3h.01"}],["path",{d:"M7 5h.01"}],["path",{d:"M11 7h.01"}],["path",{d:"M3 7h.01"}],["path",{d:"M7 9h.01"}],["path",{d:"M3 11h.01"}],["rect",{width:"4",height:"4",x:"15",y:"5"}],["path",{d:"m19 9 2 2v10c0 .6-.4 1-1 1h-6c-.6 0-1-.4-1-1V11l2-2"}],["path",{d:"m13 14 8-2"}],["path",{d:"m13 19 8-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eE=["svg",a,[["path",{d:"M7 20h10"}],["path",{d:"M10 20c5.5-2.5.8-6.4 3-10"}],["path",{d:"M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"}],["path",{d:"M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Di=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M17 12h-2l-2 5-2-10-2 5H7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vi=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m16 8-8 8"}],["path",{d:"M16 16H8V8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ui=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m8 8 8 8"}],["path",{d:"M16 8v8H8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fi=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M12 8v8"}],["path",{d:"m8 12 4 4 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bi=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m12 8-4 4 4 4"}],["path",{d:"M16 12H8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ji=["svg",a,[["path",{d:"M13 21h6a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6"}],["path",{d:"m3 21 9-9"}],["path",{d:"M9 21H3v-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gi=["svg",a,[["path",{d:"M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"}],["path",{d:"m21 21-9-9"}],["path",{d:"M21 15v6h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qi=["svg",a,[["path",{d:"M13 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6"}],["path",{d:"m3 3 9 9"}],["path",{d:"M3 9V3h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zi=["svg",a,[["path",{d:"M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6"}],["path",{d:"m21 3-9 9"}],["path",{d:"M15 3h6v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xi=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M8 12h8"}],["path",{d:"m12 16 4-4-4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zi=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M8 16V8h8"}],["path",{d:"M16 16 8 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $i=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M8 8h8v8"}],["path",{d:"m8 16 8-8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wi=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m16 12-4-4-4 4"}],["path",{d:"M12 16V8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ki=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M12 8v8"}],["path",{d:"m8.5 14 7-4"}],["path",{d:"m8.5 10 7 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yi=["svg",a,[["path",{d:"M4 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2"}],["path",{d:"M10 22H8"}],["path",{d:"M16 22h-2"}],["circle",{cx:"8",cy:"8",r:"2"}],["path",{d:"M9.414 9.414 12 12"}],["path",{d:"M14.8 14.8 18 18"}],["circle",{cx:"8",cy:"16",r:"2"}],["path",{d:"m18 6-8.586 8.586"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ea=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 8h7"}],["path",{d:"M8 12h6"}],["path",{d:"M11 16h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ji=["svg",a,[["path",{d:"M21 10.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.5"}],["path",{d:"m9 11 3 3L22 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qi=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m9 12 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m16 10-4 4-4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const en=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m14 16-4-4 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const an=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m10 8 4 4-4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m8 14 4-4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nn=["svg",a,[["path",{d:"M10 9.5 8 12l2 2.5"}],["path",{d:"m14 9.5 2 2.5-2 2.5"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aE=["svg",a,[["path",{d:"M10 9.5 8 12l2 2.5"}],["path",{d:"M14 21h1"}],["path",{d:"m14 9.5 2 2.5-2 2.5"}],["path",{d:"M5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2"}],["path",{d:"M9 21h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sE=["svg",a,[["path",{d:"M5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2"}],["path",{d:"M9 21h1"}],["path",{d:"M14 21h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const on=["svg",a,[["path",{d:"M8 7v7"}],["path",{d:"M12 7v4"}],["path",{d:"M16 7v9"}],["path",{d:"M5 3a2 2 0 0 0-2 2"}],["path",{d:"M9 3h1"}],["path",{d:"M14 3h1"}],["path",{d:"M19 3a2 2 0 0 1 2 2"}],["path",{d:"M21 9v1"}],["path",{d:"M21 14v1"}],["path",{d:"M21 19a2 2 0 0 1-2 2"}],["path",{d:"M14 21h1"}],["path",{d:"M9 21h1"}],["path",{d:"M5 21a2 2 0 0 1-2-2"}],["path",{d:"M3 14v1"}],["path",{d:"M3 9v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rn=["svg",a,[["path",{d:"M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z"}],["path",{d:"M5 3a2 2 0 0 0-2 2"}],["path",{d:"M19 3a2 2 0 0 1 2 2"}],["path",{d:"M5 21a2 2 0 0 1-2-2"}],["path",{d:"M9 3h1"}],["path",{d:"M9 21h2"}],["path",{d:"M14 3h1"}],["path",{d:"M3 9v1"}],["path",{d:"M21 9v2"}],["path",{d:"M3 14v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hn=["svg",a,[["path",{d:"M5 3a2 2 0 0 0-2 2"}],["path",{d:"M19 3a2 2 0 0 1 2 2"}],["path",{d:"M21 19a2 2 0 0 1-2 2"}],["path",{d:"M5 21a2 2 0 0 1-2-2"}],["path",{d:"M9 3h1"}],["path",{d:"M9 21h1"}],["path",{d:"M14 3h1"}],["path",{d:"M14 21h1"}],["path",{d:"M3 9v1"}],["path",{d:"M21 9v1"}],["path",{d:"M3 14v1"}],["path",{d:"M21 14v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"16",y2:"16"}],["line",{x1:"12",x2:"12",y1:"8",y2:"8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["circle",{cx:"12",cy:"12",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ln=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 10h10"}],["path",{d:"M7 14h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"M9 17c2 0 2.8-1 2.8-2.8V10c0-2 1-3.3 3.2-3"}],["path",{d:"M9 11.2h5.7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const un=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M8 7v7"}],["path",{d:"M12 7v4"}],["path",{d:"M16 7v9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 7v10"}],["path",{d:"M11 7v10"}],["path",{d:"m15 7 2 10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M8 16V8l4 4 4-4v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 8h10"}],["path",{d:"M7 12h10"}],["path",{d:"M7 16h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M8 12h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fn=["svg",a,[["path",{d:"M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z"}],["path",{d:"M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _n=["svg",a,[["path",{d:"M3.6 3.6A2 2 0 0 1 5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-.59 1.41"}],["path",{d:"M3 8.7V19a2 2 0 0 0 2 2h10.3"}],["path",{d:"m2 2 20 20"}],["path",{d:"M13 13a3 3 0 1 0 0-6H9v2"}],["path",{d:"M9 17v-2.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 17V7h4a3 3 0 0 1 0 6H9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A1=["svg",a,[["path",{d:"M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"}],["path",{d:"M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m15 9-6 6"}],["path",{d:"M9 9h.01"}],["path",{d:"M15 15h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const En=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 7h10"}],["path",{d:"M10 7v10"}],["path",{d:"M16 17a2 2 0 0 1-2-2V7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M12 12H9.5a2.5 2.5 0 0 1 0-5H17"}],["path",{d:"M12 7v10"}],["path",{d:"M16 7v10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ln=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m9 8 6 4-6 4Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const An=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M8 12h8"}],["path",{d:"M12 8v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sn=["svg",a,[["path",{d:"M12 7v4"}],["path",{d:"M7.998 9.003a5 5 0 1 0 8-.005"}],["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iE=["svg",a,[["path",{d:"M7 12h2l2 5 2-10h4"}],["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wn=["svg",a,[["rect",{width:"20",height:"20",x:"2",y:"2",rx:"2"}],["circle",{cx:"8",cy:"8",r:"2"}],["path",{d:"M9.414 9.414 12 12"}],["path",{d:"M14.8 14.8 18 18"}],["circle",{cx:"8",cy:"16",r:"2"}],["path",{d:"m18 6-8.586 8.586"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M16 8.9V7H8l4 5-4 5h8v-1.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const On=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["line",{x1:"9",x2:"15",y1:"15",y2:"9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rn=["svg",a,[["path",{d:"M8 19H5c-1 0-2-1-2-2V7c0-1 1-2 2-2h3"}],["path",{d:"M16 5h3c1 0 2 1 2 2v10c0 1-1 2-2 2h-3"}],["line",{x1:"12",x2:"12",y1:"4",y2:"20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const In=["svg",a,[["path",{d:"M5 8V5c0-1 1-2 2-2h10c1 0 2 1 2 2v3"}],["path",{d:"M19 16v3c0 1-1 2-2 2H7c-1 0-2-1-2-2v-3"}],["line",{x1:"4",x2:"20",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nE=["svg",a,[["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}],["rect",{x:"8",y:"8",width:"8",height:"8",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oE=["svg",a,[["path",{d:"M4 10c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2"}],["path",{d:"M10 16c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2"}],["rect",{width:"8",height:"8",x:"14",y:"14",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cn=["svg",a,[["path",{d:"m7 11 2-2-2-2"}],["path",{d:"M11 13h4"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hn=["svg",a,[["path",{d:"M18 21a6 6 0 0 0-12 0"}],["circle",{cx:"12",cy:"11",r:"4"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"M7 21v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kn=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"m15 9-6 6"}],["path",{d:"m9 9 6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rE=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hE=["svg",a,[["path",{d:"M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cE=["svg",a,[["path",{d:"M15.236 22a3 3 0 0 0-2.2-5"}],["path",{d:"M16 20a3 3 0 0 1 3-3h1a2 2 0 0 0 2-2v-2a4 4 0 0 0-4-4V4"}],["path",{d:"M18 13h.01"}],["path",{d:"M18 6a4 4 0 0 0-4 4 7 7 0 0 0-7 7c0-5 4-5 4-10.5a4.5 4.5 0 1 0-9 0 2.5 2.5 0 0 0 5 0C7 10 3 11 3 17c0 2.8 2.2 5 5 5h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dE=["svg",a,[["path",{d:"M5 22h14"}],["path",{d:"M19.27 13.73A2.5 2.5 0 0 0 17.5 13h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.66-.26-1.3-.73-1.77Z"}],["path",{d:"M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-3-3c-1.66 0-3 1-3 3s1 2 1 3.5V13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lE=["svg",a,[["path",{d:"M12 18.338a2.1 2.1 0 0 0-.987.244L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16l2.309-4.679A.53.53 0 0 1 12 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pE=["svg",a,[["path",{d:"M8.34 8.34 2 9.27l5 4.87L5.82 21 12 17.77 18.18 21l-.59-3.43"}],["path",{d:"M18.42 12.76 22 9.27l-6.91-1L12 2l-1.44 2.91"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uE=["svg",a,[["path",{d:"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gE=["svg",a,[["line",{x1:"18",x2:"18",y1:"20",y2:"4"}],["polygon",{points:"14,20 4,12 14,4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ME=["svg",a,[["line",{x1:"6",x2:"6",y1:"4",y2:"20"}],["polygon",{points:"10,4 20,12 10,20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vE=["svg",a,[["path",{d:"M11 2v2"}],["path",{d:"M5 2v2"}],["path",{d:"M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"}],["path",{d:"M8 15a6 6 0 0 0 12 0v-3"}],["circle",{cx:"20",cy:"10",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mE=["svg",a,[["path",{d:"M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"}],["path",{d:"M14 3v4a2 2 0 0 0 2 2h4"}],["path",{d:"M8 13h.01"}],["path",{d:"M16 13h.01"}],["path",{d:"M10 16s.8 1 2 1c1.3 0 2-1 2-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fE=["svg",a,[["path",{d:"M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z"}],["path",{d:"M15 3v4a2 2 0 0 0 2 2h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _E=["svg",a,[["path",{d:"m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"}],["path",{d:"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"}],["path",{d:"M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"}],["path",{d:"M2 7h20"}],["path",{d:"M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const TE=["svg",a,[["rect",{width:"20",height:"6",x:"2",y:"4",rx:"2"}],["rect",{width:"20",height:"6",x:"2",y:"14",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yE=["svg",a,[["rect",{width:"6",height:"20",x:"4",y:"2",rx:"2"}],["rect",{width:"6",height:"20",x:"14",y:"2",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const EE=["svg",a,[["path",{d:"M16 4H9a3 3 0 0 0-2.83 4"}],["path",{d:"M14 12a4 4 0 0 1 0 8H6"}],["line",{x1:"4",x2:"20",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xE=["svg",a,[["path",{d:"m4 5 8 8"}],["path",{d:"m12 5-8 8"}],["path",{d:"M20 19h-4c0-1.5.44-2 1.5-2.5S20 15.33 20 14c0-.47-.17-.93-.48-1.29a2.11 2.11 0 0 0-2.62-.44c-.42.24-.74.62-.9 1.07"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const LE=["svg",a,[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 4h.01"}],["path",{d:"M20 12h.01"}],["path",{d:"M12 20h.01"}],["path",{d:"M4 12h.01"}],["path",{d:"M17.657 6.343h.01"}],["path",{d:"M17.657 17.657h.01"}],["path",{d:"M6.343 17.657h.01"}],["path",{d:"M6.343 6.343h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AE=["svg",a,[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 3v1"}],["path",{d:"M12 20v1"}],["path",{d:"M3 12h1"}],["path",{d:"M20 12h1"}],["path",{d:"m18.364 5.636-.707.707"}],["path",{d:"m6.343 17.657-.707.707"}],["path",{d:"m5.636 5.636.707.707"}],["path",{d:"m17.657 17.657.707.707"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const SE=["svg",a,[["path",{d:"M12 8a2.83 2.83 0 0 0 4 4 4 4 0 1 1-4-4"}],["path",{d:"M12 2v2"}],["path",{d:"M12 20v2"}],["path",{d:"m4.9 4.9 1.4 1.4"}],["path",{d:"m17.7 17.7 1.4 1.4"}],["path",{d:"M2 12h2"}],["path",{d:"M20 12h2"}],["path",{d:"m6.3 17.7-1.4 1.4"}],["path",{d:"m19.1 4.9-1.4 1.4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wE=["svg",a,[["path",{d:"M10 9a3 3 0 1 0 0 6"}],["path",{d:"M2 12h1"}],["path",{d:"M14 21V3"}],["path",{d:"M10 4V3"}],["path",{d:"M10 21v-1"}],["path",{d:"m3.64 18.36.7-.7"}],["path",{d:"m4.34 6.34-.7-.7"}],["path",{d:"M14 12h8"}],["path",{d:"m17 4-3 3"}],["path",{d:"m14 17 3 3"}],["path",{d:"m21 15-3-3 3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bE=["svg",a,[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 2v2"}],["path",{d:"M12 20v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"m17.66 17.66 1.41 1.41"}],["path",{d:"M2 12h2"}],["path",{d:"M20 12h2"}],["path",{d:"m6.34 17.66-1.41 1.41"}],["path",{d:"m19.07 4.93-1.41 1.41"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OE=["svg",a,[["path",{d:"M12 2v8"}],["path",{d:"m4.93 10.93 1.41 1.41"}],["path",{d:"M2 18h2"}],["path",{d:"M20 18h2"}],["path",{d:"m19.07 10.93-1.41 1.41"}],["path",{d:"M22 22H2"}],["path",{d:"m8 6 4-4 4 4"}],["path",{d:"M16 18a4 4 0 0 0-8 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const RE=["svg",a,[["path",{d:"M12 10V2"}],["path",{d:"m4.93 10.93 1.41 1.41"}],["path",{d:"M2 18h2"}],["path",{d:"M20 18h2"}],["path",{d:"m19.07 10.93-1.41 1.41"}],["path",{d:"M22 22H2"}],["path",{d:"m16 6-4 4-4-4"}],["path",{d:"M16 18a4 4 0 0 0-8 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const IE=["svg",a,[["path",{d:"m4 19 8-8"}],["path",{d:"m12 19-8-8"}],["path",{d:"M20 12h-4c0-1.5.442-2 1.5-2.5S20 8.334 20 7.002c0-.472-.17-.93-.484-1.29a2.105 2.105 0 0 0-2.617-.436c-.42.239-.738.614-.899 1.06"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const CE=["svg",a,[["path",{d:"M11 17a4 4 0 0 1-8 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2Z"}],["path",{d:"M16.7 13H19a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H7"}],["path",{d:"M 7 17h.01"}],["path",{d:"m11 8 2.3-2.3a2.4 2.4 0 0 1 3.404.004L18.6 7.6a2.4 2.4 0 0 1 .026 3.434L9.9 19.8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const HE=["svg",a,[["path",{d:"M10 21V3h8"}],["path",{d:"M6 16h9"}],["path",{d:"M10 9.5h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const PE=["svg",a,[["path",{d:"M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"}],["path",{d:"M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5"}],["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"m18 22-3-3 3-3"}],["path",{d:"m6 2 3 3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kE=["svg",a,[["polyline",{points:"14.5 17.5 3 6 3 3 6 3 17.5 14.5"}],["line",{x1:"13",x2:"19",y1:"19",y2:"13"}],["line",{x1:"16",x2:"20",y1:"16",y2:"20"}],["line",{x1:"19",x2:"21",y1:"21",y2:"19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const NE=["svg",a,[["polyline",{points:"14.5 17.5 3 6 3 3 6 3 17.5 14.5"}],["line",{x1:"13",x2:"19",y1:"19",y2:"13"}],["line",{x1:"16",x2:"20",y1:"16",y2:"20"}],["line",{x1:"19",x2:"21",y1:"21",y2:"19"}],["polyline",{points:"14.5 6.5 18 3 21 3 21 6 17.5 9.5"}],["line",{x1:"5",x2:"9",y1:"14",y2:"18"}],["line",{x1:"7",x2:"4",y1:"17",y2:"20"}],["line",{x1:"3",x2:"5",y1:"19",y2:"21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DE=["svg",a,[["path",{d:"m18 2 4 4"}],["path",{d:"m17 7 3-3"}],["path",{d:"M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"}],["path",{d:"m9 11 4 4"}],["path",{d:"m5 19-3 3"}],["path",{d:"m14 4 6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const VE=["svg",a,[["path",{d:"M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UE=["svg",a,[["path",{d:"M12 21v-6"}],["path",{d:"M12 9V3"}],["path",{d:"M3 15h18"}],["path",{d:"M3 9h18"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const FE=["svg",a,[["path",{d:"M12 15V9"}],["path",{d:"M3 15h18"}],["path",{d:"M3 9h18"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const BE=["svg",a,[["path",{d:"M14 14v2"}],["path",{d:"M14 20v2"}],["path",{d:"M14 2v2"}],["path",{d:"M14 8v2"}],["path",{d:"M2 15h8"}],["path",{d:"M2 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H2"}],["path",{d:"M2 9h8"}],["path",{d:"M22 15h-4"}],["path",{d:"M22 3h-2a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h2"}],["path",{d:"M22 9h-4"}],["path",{d:"M5 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jE=["svg",a,[["path",{d:"M16 12H3"}],["path",{d:"M16 18H3"}],["path",{d:"M16 6H3"}],["path",{d:"M21 12h.01"}],["path",{d:"M21 18h.01"}],["path",{d:"M21 6h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const GE=["svg",a,[["path",{d:"M15 3v18"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M21 9H3"}],["path",{d:"M21 15H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qE=["svg",a,[["path",{d:"M14 10h2"}],["path",{d:"M15 22v-8"}],["path",{d:"M15 2v4"}],["path",{d:"M2 10h2"}],["path",{d:"M20 10h2"}],["path",{d:"M3 19h18"}],["path",{d:"M3 22v-6a2 2 135 0 1 2-2h14a2 2 45 0 1 2 2v6"}],["path",{d:"M3 2v2a2 2 45 0 0 2 2h14a2 2 135 0 0 2-2V2"}],["path",{d:"M8 10h2"}],["path",{d:"M9 22v-8"}],["path",{d:"M9 2v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zE=["svg",a,[["path",{d:"M12 3v18"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"M3 15h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const XE=["svg",a,[["rect",{width:"10",height:"14",x:"3",y:"8",rx:"2"}],["path",{d:"M5 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-2.4"}],["path",{d:"M8 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ZE=["svg",a,[["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2",ry:"2"}],["line",{x1:"12",x2:"12.01",y1:"18",y2:"18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $E=["svg",a,[["circle",{cx:"7",cy:"7",r:"5"}],["circle",{cx:"17",cy:"17",r:"5"}],["path",{d:"M12 17h10"}],["path",{d:"m3.46 10.54 7.08-7.08"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const WE=["svg",a,[["path",{d:"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"}],["circle",{cx:"7.5",cy:"7.5",r:".5",fill:"currentColor"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const KE=["svg",a,[["path",{d:"m15 5 6.3 6.3a2.4 2.4 0 0 1 0 3.4L17 19"}],["path",{d:"M9.586 5.586A2 2 0 0 0 8.172 5H3a1 1 0 0 0-1 1v5.172a2 2 0 0 0 .586 1.414L8.29 18.29a2.426 2.426 0 0 0 3.42 0l3.58-3.58a2.426 2.426 0 0 0 0-3.42z"}],["circle",{cx:"6.5",cy:"9.5",r:".5",fill:"currentColor"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const YE=["svg",a,[["path",{d:"M4 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const JE=["svg",a,[["path",{d:"M4 4v16"}],["path",{d:"M9 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const QE=["svg",a,[["path",{d:"M4 4v16"}],["path",{d:"M9 4v16"}],["path",{d:"M14 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tx=["svg",a,[["path",{d:"M4 4v16"}],["path",{d:"M9 4v16"}],["path",{d:"M14 4v16"}],["path",{d:"M19 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ex=["svg",a,[["path",{d:"M4 4v16"}],["path",{d:"M9 4v16"}],["path",{d:"M14 4v16"}],["path",{d:"M19 4v16"}],["path",{d:"M22 6 2 18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ax=["svg",a,[["circle",{cx:"17",cy:"4",r:"2"}],["path",{d:"M15.59 5.41 5.41 15.59"}],["circle",{cx:"4",cy:"17",r:"2"}],["path",{d:"M12 22s-4-9-1.5-11.5S22 12 22 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sx=["svg",a,[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"6"}],["circle",{cx:"12",cy:"12",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ix=["svg",a,[["path",{d:"m10.065 12.493-6.18 1.318a.934.934 0 0 1-1.108-.702l-.537-2.15a1.07 1.07 0 0 1 .691-1.265l13.504-4.44"}],["path",{d:"m13.56 11.747 4.332-.924"}],["path",{d:"m16 21-3.105-6.21"}],["path",{d:"M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z"}],["path",{d:"m6.158 8.633 1.114 4.456"}],["path",{d:"m8 21 3.105-6.21"}],["circle",{cx:"12",cy:"13",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nx=["svg",a,[["circle",{cx:"4",cy:"4",r:"2"}],["path",{d:"m14 5 3-3 3 3"}],["path",{d:"m14 10 3-3 3 3"}],["path",{d:"M17 14V2"}],["path",{d:"M17 14H7l-5 8h20Z"}],["path",{d:"M8 14v8"}],["path",{d:"m9 14 5 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ox=["svg",a,[["path",{d:"M3.5 21 14 3"}],["path",{d:"M20.5 21 10 3"}],["path",{d:"M15.5 21 12 15l-3.5 6"}],["path",{d:"M2 21h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rx=["svg",a,[["polyline",{points:"4 17 10 11 4 5"}],["line",{x1:"12",x2:"20",y1:"19",y2:"19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nn=["svg",a,[["path",{d:"M21 7 6.82 21.18a2.83 2.83 0 0 1-3.99-.01a2.83 2.83 0 0 1 0-4L17 3"}],["path",{d:"m16 2 6 6"}],["path",{d:"M12 16H4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hx=["svg",a,[["path",{d:"M14.5 2v17.5c0 1.4-1.1 2.5-2.5 2.5c-1.4 0-2.5-1.1-2.5-2.5V2"}],["path",{d:"M8.5 2h7"}],["path",{d:"M14.5 16h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cx=["svg",a,[["path",{d:"M9 2v17.5A2.5 2.5 0 0 1 6.5 22A2.5 2.5 0 0 1 4 19.5V2"}],["path",{d:"M20 2v17.5a2.5 2.5 0 0 1-2.5 2.5a2.5 2.5 0 0 1-2.5-2.5V2"}],["path",{d:"M3 2h7"}],["path",{d:"M14 2h7"}],["path",{d:"M9 16H4"}],["path",{d:"M20 16h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dx=["svg",a,[["path",{d:"M5 4h1a3 3 0 0 1 3 3 3 3 0 0 1 3-3h1"}],["path",{d:"M13 20h-1a3 3 0 0 1-3-3 3 3 0 0 1-3 3H5"}],["path",{d:"M5 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h1"}],["path",{d:"M13 8h7a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-7"}],["path",{d:"M9 7v10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lx=["svg",a,[["path",{d:"M17 22h-1a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4h1"}],["path",{d:"M7 22h1a4 4 0 0 0 4-4v-1"}],["path",{d:"M7 2h1a4 4 0 0 1 4 4v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const px=["svg",a,[["path",{d:"M17 6H3"}],["path",{d:"M21 12H8"}],["path",{d:"M21 18H8"}],["path",{d:"M3 12v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ux=["svg",a,[["path",{d:"M21 6H3"}],["path",{d:"M10 12H3"}],["path",{d:"M10 18H3"}],["circle",{cx:"17",cy:"15",r:"3"}],["path",{d:"m21 19-1.9-1.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dn=["svg",a,[["path",{d:"M5 3a2 2 0 0 0-2 2"}],["path",{d:"M19 3a2 2 0 0 1 2 2"}],["path",{d:"M21 19a2 2 0 0 1-2 2"}],["path",{d:"M5 21a2 2 0 0 1-2-2"}],["path",{d:"M9 3h1"}],["path",{d:"M9 21h1"}],["path",{d:"M14 3h1"}],["path",{d:"M14 21h1"}],["path",{d:"M3 9v1"}],["path",{d:"M21 9v1"}],["path",{d:"M3 14v1"}],["path",{d:"M21 14v1"}],["line",{x1:"7",x2:"15",y1:"8",y2:"8"}],["line",{x1:"7",x2:"17",y1:"12",y2:"12"}],["line",{x1:"7",x2:"13",y1:"16",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gx=["svg",a,[["path",{d:"M17 6.1H3"}],["path",{d:"M21 12.1H3"}],["path",{d:"M15.1 18H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mx=["svg",a,[["path",{d:"M2 10s3-3 3-8"}],["path",{d:"M22 10s-3-3-3-8"}],["path",{d:"M10 2c0 4.4-3.6 8-8 8"}],["path",{d:"M14 2c0 4.4 3.6 8 8 8"}],["path",{d:"M2 10s2 2 2 5"}],["path",{d:"M22 10s-2 2-2 5"}],["path",{d:"M8 15h8"}],["path",{d:"M2 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1"}],["path",{d:"M14 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vx=["svg",a,[["path",{d:"M2 12h10"}],["path",{d:"M9 4v16"}],["path",{d:"m3 9 3 3-3 3"}],["path",{d:"M12 6 9 9 6 6"}],["path",{d:"m6 18 3-3 1.5 1.5"}],["path",{d:"M20 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mx=["svg",a,[["path",{d:"M12 9a4 4 0 0 0-2 7.5"}],["path",{d:"M12 3v2"}],["path",{d:"m6.6 18.4-1.4 1.4"}],["path",{d:"M20 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"}],["path",{d:"M4 13H2"}],["path",{d:"M6.34 7.34 4.93 5.93"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fx=["svg",a,[["path",{d:"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _x=["svg",a,[["path",{d:"M17 14V2"}],["path",{d:"M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tx=["svg",a,[["path",{d:"M7 10v12"}],["path",{d:"M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yx=["svg",a,[["path",{d:"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"m9 12 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ex=["svg",a,[["path",{d:"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"M9 12h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xx=["svg",a,[["path",{d:"M2 9a3 3 0 1 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 1 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"M9 9h.01"}],["path",{d:"m15 9-6 6"}],["path",{d:"M15 15h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lx=["svg",a,[["path",{d:"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"M9 12h6"}],["path",{d:"M12 9v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ax=["svg",a,[["path",{d:"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"m9.5 14.5 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sx=["svg",a,[["path",{d:"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"m9.5 14.5 5-5"}],["path",{d:"m9.5 9.5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wx=["svg",a,[["path",{d:"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"M13 5v2"}],["path",{d:"M13 17v2"}],["path",{d:"M13 11v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bx=["svg",a,[["path",{d:"M10.5 17h1.227a2 2 0 0 0 1.345-.52L18 12"}],["path",{d:"m12 13.5 3.75.5"}],["path",{d:"m4.5 8 10.58-5.06a1 1 0 0 1 1.342.488L18.5 8"}],["path",{d:"M6 10V8"}],["path",{d:"M6 14v1"}],["path",{d:"M6 19v2"}],["rect",{x:"2",y:"8",width:"20",height:"13",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ox=["svg",a,[["path",{d:"m4.5 8 10.58-5.06a1 1 0 0 1 1.342.488L18.5 8"}],["path",{d:"M6 10V8"}],["path",{d:"M6 14v1"}],["path",{d:"M6 19v2"}],["rect",{x:"2",y:"8",width:"20",height:"13",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rx=["svg",a,[["path",{d:"M10 2h4"}],["path",{d:"M4.6 11a8 8 0 0 0 1.7 8.7 8 8 0 0 0 8.7 1.7"}],["path",{d:"M7.4 7.4a8 8 0 0 1 10.3 1 8 8 0 0 1 .9 10.2"}],["path",{d:"m2 2 20 20"}],["path",{d:"M12 12v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ix=["svg",a,[["path",{d:"M10 2h4"}],["path",{d:"M12 14v-4"}],["path",{d:"M4 13a8 8 0 0 1 8-7 8 8 0 1 1-5.3 14L4 17.6"}],["path",{d:"M9 17H4v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cx=["svg",a,[["line",{x1:"10",x2:"14",y1:"2",y2:"2"}],["line",{x1:"12",x2:"15",y1:"14",y2:"11"}],["circle",{cx:"12",cy:"14",r:"8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hx=["svg",a,[["rect",{width:"20",height:"12",x:"2",y:"6",rx:"6",ry:"6"}],["circle",{cx:"8",cy:"12",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Px=["svg",a,[["rect",{width:"20",height:"12",x:"2",y:"6",rx:"6",ry:"6"}],["circle",{cx:"16",cy:"12",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kx=["svg",a,[["path",{d:"M7 12h13a1 1 0 0 1 1 1 5 5 0 0 1-5 5h-.598a.5.5 0 0 0-.424.765l1.544 2.47a.5.5 0 0 1-.424.765H5.402a.5.5 0 0 1-.424-.765L7 18"}],["path",{d:"M8 18a5 5 0 0 1-5-5V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nx=["svg",a,[["path",{d:"M21 4H3"}],["path",{d:"M18 8H6"}],["path",{d:"M19 12H9"}],["path",{d:"M16 16h-6"}],["path",{d:"M11 20H9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dx=["svg",a,[["ellipse",{cx:"12",cy:"11",rx:"3",ry:"2"}],["ellipse",{cx:"12",cy:"12.5",rx:"10",ry:"8.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vx=["svg",a,[["path",{d:"M4 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16"}],["path",{d:"M2 14h12"}],["path",{d:"M22 14h-2"}],["path",{d:"M12 20v-6"}],["path",{d:"m2 2 20 20"}],["path",{d:"M22 16V6a2 2 0 0 0-2-2H10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ux=["svg",a,[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["path",{d:"M2 14h20"}],["path",{d:"M12 20v-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fx=["svg",a,[["path",{d:"M18.2 12.27 20 6H4l1.8 6.27a1 1 0 0 0 .95.73h10.5a1 1 0 0 0 .96-.73Z"}],["path",{d:"M8 13v9"}],["path",{d:"M16 22v-9"}],["path",{d:"m9 6 1 7"}],["path",{d:"m15 6-1 7"}],["path",{d:"M12 6V2"}],["path",{d:"M13 2h-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bx=["svg",a,[["rect",{width:"18",height:"12",x:"3",y:"8",rx:"1"}],["path",{d:"M10 8V5c0-.6-.4-1-1-1H6a1 1 0 0 0-1 1v3"}],["path",{d:"M19 8V5c0-.6-.4-1-1-1h-3a1 1 0 0 0-1 1v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jx=["svg",a,[["path",{d:"m10 11 11 .9a1 1 0 0 1 .8 1.1l-.665 4.158a1 1 0 0 1-.988.842H20"}],["path",{d:"M16 18h-5"}],["path",{d:"M18 5a1 1 0 0 0-1 1v5.573"}],["path",{d:"M3 4h8.129a1 1 0 0 1 .99.863L13 11.246"}],["path",{d:"M4 11V4"}],["path",{d:"M7 15h.01"}],["path",{d:"M8 10.1V4"}],["circle",{cx:"18",cy:"18",r:"2"}],["circle",{cx:"7",cy:"15",r:"5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gx=["svg",a,[["path",{d:"M9.3 6.2a4.55 4.55 0 0 0 5.4 0"}],["path",{d:"M7.9 10.7c.9.8 2.4 1.3 4.1 1.3s3.2-.5 4.1-1.3"}],["path",{d:"M13.9 3.5a1.93 1.93 0 0 0-3.8-.1l-3 10c-.1.2-.1.4-.1.6 0 1.7 2.2 3 5 3s5-1.3 5-3c0-.2 0-.4-.1-.5Z"}],["path",{d:"m7.5 12.2-4.7 2.7c-.5.3-.8.7-.8 1.1s.3.8.8 1.1l7.6 4.5c.9.5 2.1.5 3 0l7.6-4.5c.7-.3 1-.7 1-1.1s-.3-.8-.8-1.1l-4.7-2.8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qx=["svg",a,[["path",{d:"M2 22V12a10 10 0 1 1 20 0v10"}],["path",{d:"M15 6.8v1.4a3 2.8 0 1 1-6 0V6.8"}],["path",{d:"M10 15h.01"}],["path",{d:"M14 15h.01"}],["path",{d:"M10 19a4 4 0 0 1-4-4v-3a6 6 0 1 1 12 0v3a4 4 0 0 1-4 4Z"}],["path",{d:"m9 19-2 3"}],["path",{d:"m15 19 2 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zx=["svg",a,[["path",{d:"M8 3.1V7a4 4 0 0 0 8 0V3.1"}],["path",{d:"m9 15-1-1"}],["path",{d:"m15 15 1-1"}],["path",{d:"M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z"}],["path",{d:"m8 19-2 3"}],["path",{d:"m16 19 2 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xx=["svg",a,[["path",{d:"M2 17 17 2"}],["path",{d:"m2 14 8 8"}],["path",{d:"m5 11 8 8"}],["path",{d:"m8 8 8 8"}],["path",{d:"m11 5 8 8"}],["path",{d:"m14 2 8 8"}],["path",{d:"M7 22 22 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vn=["svg",a,[["rect",{width:"16",height:"16",x:"4",y:"3",rx:"2"}],["path",{d:"M4 11h16"}],["path",{d:"M12 3v8"}],["path",{d:"m8 19-2 3"}],["path",{d:"m18 22-2-3"}],["path",{d:"M8 15h.01"}],["path",{d:"M16 15h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zx=["svg",a,[["path",{d:"M3 6h18"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $x=["svg",a,[["path",{d:"M3 6h18"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wx=["svg",a,[["path",{d:"M8 19a4 4 0 0 1-2.24-7.32A3.5 3.5 0 0 1 9 6.03V6a3 3 0 1 1 6 0v.04a3.5 3.5 0 0 1 3.24 5.65A4 4 0 0 1 16 19Z"}],["path",{d:"M12 19v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Un=["svg",a,[["path",{d:"M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4"}],["path",{d:"M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3"}],["path",{d:"M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35"}],["path",{d:"M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kx=["svg",a,[["path",{d:"m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z"}],["path",{d:"M12 22v-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yx=["svg",a,[["path",{d:"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"}],["path",{d:"M7 16v6"}],["path",{d:"M13 19v3"}],["path",{d:"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jx=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["rect",{width:"3",height:"9",x:"7",y:"7"}],["rect",{width:"3",height:"5",x:"14",y:"7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qx=["svg",a,[["polyline",{points:"22 17 13.5 8.5 8.5 13.5 2 7"}],["polyline",{points:"16 17 22 17 22 11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tL=["svg",a,[["path",{d:"M14.828 14.828 21 21"}],["path",{d:"M21 16v5h-5"}],["path",{d:"m21 3-9 9-4-4-6 6"}],["path",{d:"M21 8V3h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eL=["svg",a,[["polyline",{points:"22 7 13.5 15.5 8.5 10.5 2 17"}],["polyline",{points:"16 7 22 7 22 13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fn=["svg",a,[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"}],["path",{d:"M12 9v4"}],["path",{d:"M12 17h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aL=["svg",a,[["path",{d:"M22 18a2 2 0 0 1-2 2H3c-1.1 0-1.3-.6-.4-1.3L20.4 4.3c.9-.7 1.6-.4 1.6.7Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sL=["svg",a,[["path",{d:"M13.73 4a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iL=["svg",a,[["path",{d:"M6 9H4.5a2.5 2.5 0 0 1 0-5H6"}],["path",{d:"M18 9h1.5a2.5 2.5 0 0 0 0-5H18"}],["path",{d:"M4 22h16"}],["path",{d:"M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"}],["path",{d:"M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"}],["path",{d:"M18 2H6v7a6 6 0 0 0 12 0V2Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nL=["svg",a,[["path",{d:"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"}],["path",{d:"M15 18H9"}],["path",{d:"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"}],["circle",{cx:"17",cy:"18",r:"2"}],["circle",{cx:"7",cy:"18",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oL=["svg",a,[["path",{d:"m12 10 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a8 8 0 1 0-16 0v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3l2-4h4Z"}],["path",{d:"M4.82 7.9 8 10"}],["path",{d:"M15.18 7.9 12 10"}],["path",{d:"M16.93 10H20a2 2 0 0 1 0 4H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rL=["svg",a,[["path",{d:"M10 7.75a.75.75 0 0 1 1.142-.638l3.664 2.249a.75.75 0 0 1 0 1.278l-3.664 2.25a.75.75 0 0 1-1.142-.64z"}],["path",{d:"M7 21h10"}],["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bn=["svg",a,[["path",{d:"M7 21h10"}],["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hL=["svg",a,[["rect",{width:"20",height:"15",x:"2",y:"7",rx:"2",ry:"2"}],["polyline",{points:"17 2 12 7 7 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cL=["svg",a,[["path",{d:"M21 2H3v16h5v4l4-4h5l4-4V2zm-10 9V7m5 4V7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dL=["svg",a,[["path",{d:"M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lL=["svg",a,[["path",{d:"M14 16.5a.5.5 0 0 0 .5.5h.5a2 2 0 0 1 0 4H9a2 2 0 0 1 0-4h.5a.5.5 0 0 0 .5-.5v-9a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5V8a2 2 0 0 1-4 0V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3a2 2 0 0 1-4 0v-.5a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pL=["svg",a,[["polyline",{points:"4 7 4 4 20 4 20 7"}],["line",{x1:"9",x2:"15",y1:"20",y2:"20"}],["line",{x1:"12",x2:"12",y1:"4",y2:"20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uL=["svg",a,[["path",{d:"M12 2v1"}],["path",{d:"M15.5 21a1.85 1.85 0 0 1-3.5-1v-8H2a10 10 0 0 1 3.428-6.575"}],["path",{d:"M17.5 12H22A10 10 0 0 0 9.004 3.455"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gL=["svg",a,[["path",{d:"M22 12a10.06 10.06 1 0 0-20 0Z"}],["path",{d:"M12 12v8a2 2 0 0 0 4 0"}],["path",{d:"M12 2v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ML=["svg",a,[["path",{d:"M6 4v6a6 6 0 0 0 12 0V4"}],["line",{x1:"4",x2:"20",y1:"20",y2:"20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vL=["svg",a,[["path",{d:"M9 14 4 9l5-5"}],["path",{d:"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mL=["svg",a,[["path",{d:"M21 17a9 9 0 0 0-15-6.7L3 13"}],["path",{d:"M3 7v6h6"}],["circle",{cx:"12",cy:"17",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fL=["svg",a,[["path",{d:"M3 7v6h6"}],["path",{d:"M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _L=["svg",a,[["path",{d:"M16 12h6"}],["path",{d:"M8 12H2"}],["path",{d:"M12 2v2"}],["path",{d:"M12 8v2"}],["path",{d:"M12 14v2"}],["path",{d:"M12 20v2"}],["path",{d:"m19 15 3-3-3-3"}],["path",{d:"m5 9-3 3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const TL=["svg",a,[["path",{d:"M12 22v-6"}],["path",{d:"M12 8V2"}],["path",{d:"M4 12H2"}],["path",{d:"M10 12H8"}],["path",{d:"M16 12h-2"}],["path",{d:"M22 12h-2"}],["path",{d:"m15 19-3 3-3-3"}],["path",{d:"m15 5-3-3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yL=["svg",a,[["rect",{width:"8",height:"6",x:"5",y:"4",rx:"1"}],["rect",{width:"8",height:"6",x:"11",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jn=["svg",a,[["circle",{cx:"12",cy:"10",r:"1"}],["path",{d:"M22 20V8h-4l-6-4-6 4H2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2"}],["path",{d:"M6 17v.01"}],["path",{d:"M6 13v.01"}],["path",{d:"M18 17v.01"}],["path",{d:"M18 13v.01"}],["path",{d:"M14 22v-5a2 2 0 0 0-2-2a2 2 0 0 0-2 2v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const EL=["svg",a,[["path",{d:"M15 7h2a5 5 0 0 1 0 10h-2m-6 0H7A5 5 0 0 1 7 7h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xL=["svg",a,[["path",{d:"m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71"}],["path",{d:"m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71"}],["line",{x1:"8",x2:"8",y1:"2",y2:"5"}],["line",{x1:"2",x2:"5",y1:"8",y2:"8"}],["line",{x1:"16",x2:"16",y1:"19",y2:"22"}],["line",{x1:"19",x2:"22",y1:"16",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const LL=["svg",a,[["path",{d:"m19 5 3-3"}],["path",{d:"m2 22 3-3"}],["path",{d:"M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z"}],["path",{d:"M7.5 13.5 10 11"}],["path",{d:"M10.5 16.5 13 14"}],["path",{d:"m12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AL=["svg",a,[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["polyline",{points:"17 8 12 3 7 8"}],["line",{x1:"12",x2:"12",y1:"3",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const SL=["svg",a,[["circle",{cx:"10",cy:"7",r:"1"}],["circle",{cx:"4",cy:"20",r:"1"}],["path",{d:"M4.7 19.3 19 5"}],["path",{d:"m21 3-3 1 2 2Z"}],["path",{d:"M9.26 7.68 5 12l2 5"}],["path",{d:"m10 14 5 2 3.5-3.5"}],["path",{d:"m18 12 1-1 1 1-1 1Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wL=["svg",a,[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["circle",{cx:"9",cy:"7",r:"4"}],["polyline",{points:"16 11 18 13 22 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bL=["svg",a,[["circle",{cx:"18",cy:"15",r:"3"}],["circle",{cx:"9",cy:"7",r:"4"}],["path",{d:"M10 15H6a4 4 0 0 0-4 4v2"}],["path",{d:"m21.7 16.4-.9-.3"}],["path",{d:"m15.2 13.9-.9-.3"}],["path",{d:"m16.6 18.7.3-.9"}],["path",{d:"m19.1 12.2.3-.9"}],["path",{d:"m19.6 18.7-.4-1"}],["path",{d:"m16.8 12.3-.4-1"}],["path",{d:"m14.3 16.6 1-.4"}],["path",{d:"m20.7 13.8 1-.4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OL=["svg",a,[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["circle",{cx:"9",cy:"7",r:"4"}],["line",{x1:"22",x2:"16",y1:"11",y2:"11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const RL=["svg",a,[["path",{d:"M11.5 15H7a4 4 0 0 0-4 4v2"}],["path",{d:"M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}],["circle",{cx:"10",cy:"7",r:"4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const IL=["svg",a,[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["circle",{cx:"9",cy:"7",r:"4"}],["line",{x1:"19",x2:"19",y1:"8",y2:"14"}],["line",{x1:"22",x2:"16",y1:"11",y2:"11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gn=["svg",a,[["path",{d:"M2 21a8 8 0 0 1 13.292-6"}],["circle",{cx:"10",cy:"8",r:"5"}],["path",{d:"m16 19 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qn=["svg",a,[["path",{d:"M2 21a8 8 0 0 1 10.434-7.62"}],["circle",{cx:"10",cy:"8",r:"5"}],["circle",{cx:"18",cy:"18",r:"3"}],["path",{d:"m19.5 14.3-.4.9"}],["path",{d:"m16.9 20.8-.4.9"}],["path",{d:"m21.7 19.5-.9-.4"}],["path",{d:"m15.2 16.9-.9-.4"}],["path",{d:"m21.7 16.5-.9.4"}],["path",{d:"m15.2 19.1-.9.4"}],["path",{d:"m19.5 21.7-.4-.9"}],["path",{d:"m16.9 15.2-.4-.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zn=["svg",a,[["path",{d:"M2 21a8 8 0 0 1 13.292-6"}],["circle",{cx:"10",cy:"8",r:"5"}],["path",{d:"M22 19h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const CL=["svg",a,[["path",{d:"M2 21a8 8 0 0 1 10.821-7.487"}],["path",{d:"M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}],["circle",{cx:"10",cy:"8",r:"5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xn=["svg",a,[["path",{d:"M2 21a8 8 0 0 1 13.292-6"}],["circle",{cx:"10",cy:"8",r:"5"}],["path",{d:"M19 16v6"}],["path",{d:"M22 19h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const HL=["svg",a,[["circle",{cx:"10",cy:"8",r:"5"}],["path",{d:"M2 21a8 8 0 0 1 10.434-7.62"}],["circle",{cx:"18",cy:"18",r:"3"}],["path",{d:"m22 22-1.9-1.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zn=["svg",a,[["path",{d:"M2 21a8 8 0 0 1 11.873-7"}],["circle",{cx:"10",cy:"8",r:"5"}],["path",{d:"m17 17 5 5"}],["path",{d:"m22 17-5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $n=["svg",a,[["circle",{cx:"12",cy:"8",r:"5"}],["path",{d:"M20 21a8 8 0 0 0-16 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const PL=["svg",a,[["circle",{cx:"10",cy:"7",r:"4"}],["path",{d:"M10.3 15H7a4 4 0 0 0-4 4v2"}],["circle",{cx:"17",cy:"17",r:"3"}],["path",{d:"m21 21-1.9-1.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kL=["svg",a,[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["circle",{cx:"9",cy:"7",r:"4"}],["line",{x1:"17",x2:"22",y1:"8",y2:"13"}],["line",{x1:"22",x2:"17",y1:"8",y2:"13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const NL=["svg",a,[["path",{d:"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"}],["circle",{cx:"12",cy:"7",r:"4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wn=["svg",a,[["path",{d:"M18 21a8 8 0 0 0-16 0"}],["circle",{cx:"10",cy:"8",r:"5"}],["path",{d:"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DL=["svg",a,[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["circle",{cx:"9",cy:"7",r:"4"}],["path",{d:"M22 21v-2a4 4 0 0 0-3-3.87"}],["path",{d:"M16 3.13a4 4 0 0 1 0 7.75"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kn=["svg",a,[["path",{d:"m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8"}],["path",{d:"M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7"}],["path",{d:"m2.1 21.8 6.4-6.3"}],["path",{d:"m19 5-7 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yn=["svg",a,[["path",{d:"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"}],["path",{d:"M7 2v20"}],["path",{d:"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const VL=["svg",a,[["path",{d:"M12 2v20"}],["path",{d:"M2 5h20"}],["path",{d:"M3 3v2"}],["path",{d:"M7 3v2"}],["path",{d:"M17 3v2"}],["path",{d:"M21 3v2"}],["path",{d:"m19 5-7 7-7-7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UL=["svg",a,[["path",{d:"M8 21s-4-3-4-9 4-9 4-9"}],["path",{d:"M16 3s4 3 4 9-4 9-4 9"}],["line",{x1:"15",x2:"9",y1:"9",y2:"15"}],["line",{x1:"9",x2:"15",y1:"9",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const FL=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["circle",{cx:"7.5",cy:"7.5",r:".5",fill:"currentColor"}],["path",{d:"m7.9 7.9 2.7 2.7"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor"}],["path",{d:"m13.4 10.6 2.7-2.7"}],["circle",{cx:"7.5",cy:"16.5",r:".5",fill:"currentColor"}],["path",{d:"m7.9 16.1 2.7-2.7"}],["circle",{cx:"16.5",cy:"16.5",r:".5",fill:"currentColor"}],["path",{d:"m13.4 13.4 2.7 2.7"}],["circle",{cx:"12",cy:"12",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const BL=["svg",a,[["path",{d:"M16 8q6 0 6-6-6 0-6 6"}],["path",{d:"M17.41 3.59a10 10 0 1 0 3 3"}],["path",{d:"M2 2a26.6 26.6 0 0 1 10 20c.9-6.82 1.5-9.5 4-14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jL=["svg",a,[["path",{d:"M18 11c-1.5 0-2.5.5-3 2"}],["path",{d:"M4 6a2 2 0 0 0-2 2v4a5 5 0 0 0 5 5 8 8 0 0 1 5 2 8 8 0 0 1 5-2 5 5 0 0 0 5-5V8a2 2 0 0 0-2-2h-3a8 8 0 0 0-5 2 8 8 0 0 0-5-2z"}],["path",{d:"M6 11c1.5 0 2.5.5 3 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const GL=["svg",a,[["path",{d:"m2 8 2 2-2 2 2 2-2 2"}],["path",{d:"m22 8-2 2 2 2-2 2 2 2"}],["path",{d:"M8 8v10c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2"}],["path",{d:"M16 10.34V6c0-.55-.45-1-1-1h-4.34"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qL=["svg",a,[["path",{d:"m2 8 2 2-2 2 2 2-2 2"}],["path",{d:"m22 8-2 2 2 2-2 2 2 2"}],["rect",{width:"8",height:"14",x:"8",y:"5",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zL=["svg",a,[["path",{d:"M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196"}],["path",{d:"M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const XL=["svg",a,[["path",{d:"m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"}],["rect",{x:"2",y:"6",width:"14",height:"12",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ZL=["svg",a,[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["path",{d:"M2 8h20"}],["circle",{cx:"8",cy:"14",r:"2"}],["path",{d:"M8 12h8"}],["circle",{cx:"16",cy:"14",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $L=["svg",a,[["path",{d:"M21 17v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2"}],["path",{d:"M21 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2"}],["circle",{cx:"12",cy:"12",r:"1"}],["path",{d:"M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const WL=["svg",a,[["circle",{cx:"6",cy:"12",r:"4"}],["circle",{cx:"18",cy:"12",r:"4"}],["line",{x1:"6",x2:"18",y1:"16",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const KL=["svg",a,[["path",{d:"M11.1 7.1a16.55 16.55 0 0 1 10.9 4"}],["path",{d:"M12 12a12.6 12.6 0 0 1-8.7 5"}],["path",{d:"M16.8 13.6a16.55 16.55 0 0 1-9 7.5"}],["path",{d:"M20.7 17a12.8 12.8 0 0 0-8.7-5 13.3 13.3 0 0 1 0-10"}],["path",{d:"M6.3 3.8a16.55 16.55 0 0 0 1.9 11.5"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const YL=["svg",a,[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const JL=["svg",a,[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const QL=["svg",a,[["path",{d:"M16 9a5 5 0 0 1 .95 2.293"}],["path",{d:"M19.364 5.636a9 9 0 0 1 1.889 9.96"}],["path",{d:"m2 2 20 20"}],["path",{d:"m7 7-.587.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298V11"}],["path",{d:"M9.828 4.172A.686.686 0 0 1 11 4.657v.686"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tA=["svg",a,[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eA=["svg",a,[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aA=["svg",a,[["path",{d:"m9 12 2 2 4-4"}],["path",{d:"M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v12H5V7Z"}],["path",{d:"M22 19H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sA=["svg",a,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2"}],["path",{d:"M3 11h3c.8 0 1.6.3 2.1.9l1.1.9c1.6 1.6 4.1 1.6 5.7 0l1.1-.9c.5-.5 1.3-.9 2.1-.9H21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jn=["svg",a,[["path",{d:"M17 14h.01"}],["path",{d:"M7 7h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iA=["svg",a,[["path",{d:"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"}],["path",{d:"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nA=["svg",a,[["circle",{cx:"8",cy:"9",r:"2"}],["path",{d:"m9 17 6.1-6.1a2 2 0 0 1 2.81.01L22 15V5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2"}],["path",{d:"M8 21h8"}],["path",{d:"M12 17v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qn=["svg",a,[["path",{d:"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"}],["path",{d:"m14 7 3 3"}],["path",{d:"M5 6v4"}],["path",{d:"M19 14v4"}],["path",{d:"M10 2v2"}],["path",{d:"M7 8H3"}],["path",{d:"M21 16h-4"}],["path",{d:"M11 3H9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oA=["svg",a,[["path",{d:"M15 4V2"}],["path",{d:"M15 16v-2"}],["path",{d:"M8 9h2"}],["path",{d:"M20 9h2"}],["path",{d:"M17.8 11.8 19 13"}],["path",{d:"M15 9h.01"}],["path",{d:"M17.8 6.2 19 5"}],["path",{d:"m3 21 9-9"}],["path",{d:"M12.2 6.2 11 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rA=["svg",a,[["path",{d:"M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z"}],["path",{d:"M6 18h12"}],["path",{d:"M6 14h12"}],["rect",{width:"12",height:"12",x:"6",y:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hA=["svg",a,[["path",{d:"M3 6h3"}],["path",{d:"M17 6h.01"}],["rect",{width:"18",height:"20",x:"3",y:"2",rx:"2"}],["circle",{cx:"12",cy:"13",r:"5"}],["path",{d:"M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cA=["svg",a,[["circle",{cx:"12",cy:"12",r:"6"}],["polyline",{points:"12 10 12 12 13 13"}],["path",{d:"m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05"}],["path",{d:"m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dA=["svg",a,[["path",{d:"M19 5a2 2 0 0 0-2 2v11"}],["path",{d:"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"}],["path",{d:"M7 13h10"}],["path",{d:"M7 9h10"}],["path",{d:"M9 5a2 2 0 0 0-2 2v11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lA=["svg",a,[["path",{d:"M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"}],["path",{d:"M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"}],["path",{d:"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pA=["svg",a,[["circle",{cx:"12",cy:"4.5",r:"2.5"}],["path",{d:"m10.2 6.3-3.9 3.9"}],["circle",{cx:"4.5",cy:"12",r:"2.5"}],["path",{d:"M7 12h10"}],["circle",{cx:"19.5",cy:"12",r:"2.5"}],["path",{d:"m13.8 17.7 3.9-3.9"}],["circle",{cx:"12",cy:"19.5",r:"2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uA=["svg",a,[["circle",{cx:"12",cy:"10",r:"8"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"M7 22h10"}],["path",{d:"M12 22v-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gA=["svg",a,[["path",{d:"M17 17h-5c-1.09-.02-1.94.92-2.5 1.9A3 3 0 1 1 2.57 15"}],["path",{d:"M9 3.4a4 4 0 0 1 6.52.66"}],["path",{d:"m6 17 3.1-5.8a2.5 2.5 0 0 0 .057-2.05"}],["path",{d:"M20.3 20.3a4 4 0 0 1-2.3.7"}],["path",{d:"M18.6 13a4 4 0 0 1 3.357 3.414"}],["path",{d:"m12 6 .6 1"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const MA=["svg",a,[["path",{d:"M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2"}],["path",{d:"m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06"}],["path",{d:"m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vA=["svg",a,[["circle",{cx:"12",cy:"5",r:"3"}],["path",{d:"M6.5 8a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.48 8Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mA=["svg",a,[["path",{d:"m2 22 10-10"}],["path",{d:"m16 8-1.17 1.17"}],["path",{d:"M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"}],["path",{d:"m8 8-.53.53a3.5 3.5 0 0 0 0 4.94L9 15l1.53-1.53c.55-.55.88-1.25.98-1.97"}],["path",{d:"M10.91 5.26c.15-.26.34-.51.56-.73L13 3l1.53 1.53a3.5 3.5 0 0 1 .28 4.62"}],["path",{d:"M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"}],["path",{d:"M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"}],["path",{d:"m16 16-.53.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.49 3.49 0 0 1 1.97-.98"}],["path",{d:"M18.74 13.09c.26-.15.51-.34.73-.56L21 11l-1.53-1.53a3.5 3.5 0 0 0-4.62-.28"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fA=["svg",a,[["path",{d:"M2 22 16 8"}],["path",{d:"M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"}],["path",{d:"M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"}],["path",{d:"M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"}],["path",{d:"M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"}],["path",{d:"M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"}],["path",{d:"M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"}],["path",{d:"M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _A=["svg",a,[["circle",{cx:"7",cy:"12",r:"3"}],["path",{d:"M10 9v6"}],["circle",{cx:"17",cy:"12",r:"3"}],["path",{d:"M14 7v8"}],["path",{d:"M22 17v1c0 .5-.5 1-1 1H3c-.5 0-1-.5-1-1v-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const TA=["svg",a,[["path",{d:"M12 20h.01"}],["path",{d:"M5 12.859a10 10 0 0 1 14 0"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yA=["svg",a,[["path",{d:"M12 20h.01"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const EA=["svg",a,[["path",{d:"M12 20h.01"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0"}],["path",{d:"M5 12.859a10 10 0 0 1 5.17-2.69"}],["path",{d:"M19 12.859a10 10 0 0 0-2.007-1.523"}],["path",{d:"M2 8.82a15 15 0 0 1 4.177-2.643"}],["path",{d:"M22 8.82a15 15 0 0 0-11.288-3.764"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xA=["svg",a,[["path",{d:"M12 20h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const LA=["svg",a,[["path",{d:"M12 20h.01"}],["path",{d:"M2 8.82a15 15 0 0 1 20 0"}],["path",{d:"M5 12.859a10 10 0 0 1 14 0"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AA=["svg",a,[["path",{d:"M10 2v8"}],["path",{d:"M12.8 21.6A2 2 0 1 0 14 18H2"}],["path",{d:"M17.5 10a2.5 2.5 0 1 1 2 4H2"}],["path",{d:"m6 6 4 4 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const SA=["svg",a,[["path",{d:"M12.8 19.6A2 2 0 1 0 14 16H2"}],["path",{d:"M17.5 8a2.5 2.5 0 1 1 2 4H2"}],["path",{d:"M9.8 4.4A2 2 0 1 1 11 8H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wA=["svg",a,[["path",{d:"M8 22h8"}],["path",{d:"M7 10h3m7 0h-1.343"}],["path",{d:"M12 15v7"}],["path",{d:"M7.307 7.307A12.33 12.33 0 0 0 7 10a5 5 0 0 0 7.391 4.391M8.638 2.981C8.75 2.668 8.872 2.34 9 2h6c1.5 4 2 6 2 8 0 .407-.05.809-.145 1.198"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bA=["svg",a,[["path",{d:"M8 22h8"}],["path",{d:"M7 10h10"}],["path",{d:"M12 15v7"}],["path",{d:"M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OA=["svg",a,[["rect",{width:"8",height:"8",x:"3",y:"3",rx:"2"}],["path",{d:"M7 11v4a2 2 0 0 0 2 2h4"}],["rect",{width:"8",height:"8",x:"13",y:"13",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const RA=["svg",a,[["path",{d:"m19 12-1.5 3"}],["path",{d:"M19.63 18.81 22 20"}],["path",{d:"M6.47 8.23a1.68 1.68 0 0 1 2.44 1.93l-.64 2.08a6.76 6.76 0 0 0 10.16 7.67l.42-.27a1 1 0 1 0-2.73-4.21l-.42.27a1.76 1.76 0 0 1-2.63-1.99l.64-2.08A6.66 6.66 0 0 0 3.94 3.9l-.7.4a1 1 0 1 0 2.55 4.34z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const IA=["svg",a,[["line",{x1:"3",x2:"21",y1:"6",y2:"6"}],["path",{d:"M3 12h15a3 3 0 1 1 0 6h-4"}],["polyline",{points:"16 16 14 18 16 20"}],["line",{x1:"3",x2:"10",y1:"18",y2:"18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const CA=["svg",a,[["path",{d:"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const HA=["svg",a,[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const PA=["svg",a,[["path",{d:"M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"}],["path",{d:"m10 15 5-3-5-3z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kA=["svg",a,[["path",{d:"M10.513 4.856 13.12 2.17a.5.5 0 0 1 .86.46l-1.377 4.317"}],["path",{d:"M15.656 10H20a1 1 0 0 1 .78 1.63l-1.72 1.773"}],["path",{d:"M16.273 16.273 10.88 21.83a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14H4a1 1 0 0 1-.78-1.63l4.507-4.643"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const NA=["svg",a,[["path",{d:"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DA=["svg",a,[["circle",{cx:"11",cy:"11",r:"8"}],["line",{x1:"21",x2:"16.65",y1:"21",y2:"16.65"}],["line",{x1:"11",x2:"11",y1:"8",y2:"14"}],["line",{x1:"8",x2:"14",y1:"11",y2:"11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const VA=["svg",a,[["circle",{cx:"11",cy:"11",r:"8"}],["line",{x1:"21",x2:"16.65",y1:"21",y2:"16.65"}],["line",{x1:"8",x2:"14",y1:"11",y2:"11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UA=Object.freeze(Object.defineProperty({__proto__:null,AArrowDown:Ur,AArrowUp:Fr,ALargeSmall:Br,Accessibility:jr,Activity:Gr,ActivitySquare:Di,AirVent:qr,Airplay:zr,AlarmCheck:xs,AlarmClock:Zr,AlarmClockCheck:xs,AlarmClockMinus:Ls,AlarmClockOff:Xr,AlarmClockPlus:As,AlarmMinus:Ls,AlarmPlus:As,AlarmSmoke:$r,Album:Wr,AlertCircle:Js,AlertOctagon:ui,AlertTriangle:Fn,AlignCenter:Jr,AlignCenterHorizontal:Kr,AlignCenterVertical:Yr,AlignEndHorizontal:Qr,AlignEndVertical:th,AlignHorizontalDistributeCenter:eh,AlignHorizontalDistributeEnd:ah,AlignHorizontalDistributeStart:sh,AlignHorizontalJustifyCenter:ih,AlignHorizontalJustifyEnd:nh,AlignHorizontalJustifyStart:oh,AlignHorizontalSpaceAround:rh,AlignHorizontalSpaceBetween:hh,AlignJustify:ch,AlignLeft:dh,AlignRight:lh,AlignStartHorizontal:ph,AlignStartVertical:uh,AlignVerticalDistributeCenter:gh,AlignVerticalDistributeEnd:Mh,AlignVerticalDistributeStart:vh,AlignVerticalJustifyCenter:mh,AlignVerticalJustifyEnd:fh,AlignVerticalJustifyStart:_h,AlignVerticalSpaceAround:Th,AlignVerticalSpaceBetween:yh,Ambulance:Eh,Ampersand:xh,Ampersands:Lh,Amphora:Ah,Anchor:Sh,Angry:wh,Annoyed:bh,Antenna:Oh,Anvil:Rh,Aperture:Ih,AppWindow:Hh,AppWindowMac:Ch,Apple:Ph,Archive:Dh,ArchiveRestore:kh,ArchiveX:Nh,AreaChart:Us,Armchair:Vh,ArrowBigDown:Fh,ArrowBigDownDash:Uh,ArrowBigLeft:jh,ArrowBigLeftDash:Bh,ArrowBigRight:qh,ArrowBigRightDash:Gh,ArrowBigUp:Xh,ArrowBigUpDash:zh,ArrowDown:ac,ArrowDown01:Zh,ArrowDown10:$h,ArrowDownAZ:Ss,ArrowDownAz:Ss,ArrowDownCircle:Qs,ArrowDownFromLine:Wh,ArrowDownLeft:Kh,ArrowDownLeftFromCircle:e2,ArrowDownLeftFromSquare:ji,ArrowDownLeftSquare:Vi,ArrowDownNarrowWide:Yh,ArrowDownRight:Jh,ArrowDownRightFromCircle:a2,ArrowDownRightFromSquare:Gi,ArrowDownRightSquare:Ui,ArrowDownSquare:Fi,ArrowDownToDot:Qh,ArrowDownToLine:tc,ArrowDownUp:ec,ArrowDownWideNarrow:ws,ArrowDownZA:bs,ArrowDownZa:bs,ArrowLeft:oc,ArrowLeftCircle:t2,ArrowLeftFromLine:sc,ArrowLeftRight:ic,ArrowLeftSquare:Bi,ArrowLeftToLine:nc,ArrowRight:dc,ArrowRightCircle:n2,ArrowRightFromLine:rc,ArrowRightLeft:hc,ArrowRightSquare:Xi,ArrowRightToLine:cc,ArrowUp:Tc,ArrowUp01:lc,ArrowUp10:pc,ArrowUpAZ:Os,ArrowUpAz:Os,ArrowUpCircle:o2,ArrowUpDown:uc,ArrowUpFromDot:gc,ArrowUpFromLine:Mc,ArrowUpLeft:vc,ArrowUpLeftFromCircle:s2,ArrowUpLeftFromSquare:qi,ArrowUpLeftSquare:Zi,ArrowUpNarrowWide:Rs,ArrowUpRight:mc,ArrowUpRightFromCircle:i2,ArrowUpRightFromSquare:zi,ArrowUpRightSquare:$i,ArrowUpSquare:Wi,ArrowUpToLine:fc,ArrowUpWideNarrow:_c,ArrowUpZA:Is,ArrowUpZa:Is,ArrowsUpFromLine:yc,Asterisk:Ec,AsteriskSquare:Ki,AtSign:xc,Atom:Lc,AudioLines:Ac,AudioWaveform:Sc,Award:wc,Axe:bc,Axis3D:Cs,Axis3d:Cs,Baby:Oc,Backpack:Rc,Badge:Xc,BadgeAlert:Ic,BadgeCent:Cc,BadgeCheck:Hs,BadgeDollarSign:Hc,BadgeEuro:Pc,BadgeHelp:kc,BadgeIndianRupee:Nc,BadgeInfo:Dc,BadgeJapaneseYen:Vc,BadgeMinus:Uc,BadgePercent:Fc,BadgePlus:Bc,BadgePoundSterling:jc,BadgeRussianRuble:Gc,BadgeSwissFranc:qc,BadgeX:zc,BaggageClaim:Zc,Ban:$c,Banana:Wc,Bandage:Kc,Banknote:Yc,BarChart:Zs,BarChart2:$s,BarChart3:zs,BarChart4:qs,BarChartBig:Gs,BarChartHorizontal:Bs,BarChartHorizontalBig:Fs,Barcode:Jc,Baseline:Qc,Bath:td,Battery:od,BatteryCharging:ed,BatteryFull:ad,BatteryLow:sd,BatteryMedium:id,BatteryWarning:nd,Beaker:rd,Bean:cd,BeanOff:hd,Bed:pd,BedDouble:dd,BedSingle:ld,Beef:ud,Beer:Md,BeerOff:gd,Bell:Ed,BellDot:vd,BellElectric:md,BellMinus:fd,BellOff:_d,BellPlus:Td,BellRing:yd,BetweenHorizonalEnd:Ps,BetweenHorizonalStart:ks,BetweenHorizontalEnd:Ps,BetweenHorizontalStart:ks,BetweenVerticalEnd:xd,BetweenVerticalStart:Ld,BicepsFlexed:Ad,Bike:Sd,Binary:wd,Binoculars:bd,Biohazard:Od,Bird:Rd,Bitcoin:Id,Blend:Cd,Blinds:Hd,Blocks:Pd,Bluetooth:Vd,BluetoothConnected:kd,BluetoothOff:Nd,BluetoothSearching:Dd,Bold:Ud,Bolt:Fd,Bomb:Bd,Bone:jd,Book:ll,BookA:Gd,BookAudio:qd,BookCheck:zd,BookCopy:Xd,BookDashed:Ns,BookDown:Zd,BookHeadphones:$d,BookHeart:Wd,BookImage:Kd,BookKey:Yd,BookLock:Jd,BookMarked:Qd,BookMinus:tl,BookOpen:sl,BookOpenCheck:el,BookOpenText:al,BookPlus:il,BookTemplate:Ns,BookText:nl,BookType:ol,BookUp:hl,BookUp2:rl,BookUser:cl,BookX:dl,Bookmark:vl,BookmarkCheck:pl,BookmarkMinus:ul,BookmarkPlus:gl,BookmarkX:Ml,BoomBox:ml,Bot:Tl,BotMessageSquare:fl,BotOff:_l,Box:yl,BoxSelect:hn,Boxes:El,Braces:Ds,Brackets:xl,Brain:Sl,BrainCircuit:Ll,BrainCog:Al,BrickWall:wl,Briefcase:Il,BriefcaseBusiness:bl,BriefcaseConveyorBelt:Ol,BriefcaseMedical:Rl,BringToFront:Cl,Brush:Hl,Bug:Nl,BugOff:Pl,BugPlay:kl,Building:Vl,Building2:Dl,Bus:Fl,BusFront:Ul,Cable:jl,CableCar:Bl,Cake:ql,CakeSlice:Gl,Calculator:zl,Calendar:pp,Calendar1:Xl,CalendarArrowDown:Zl,CalendarArrowUp:$l,CalendarCheck:Kl,CalendarCheck2:Wl,CalendarClock:Yl,CalendarCog:Jl,CalendarDays:Ql,CalendarFold:tp,CalendarHeart:ep,CalendarMinus:sp,CalendarMinus2:ap,CalendarOff:ip,CalendarPlus:op,CalendarPlus2:np,CalendarRange:rp,CalendarSearch:hp,CalendarSync:cp,CalendarX:lp,CalendarX2:dp,Camera:gp,CameraOff:up,CandlestickChart:js,Candy:mp,CandyCane:Mp,CandyOff:vp,Cannabis:fp,Captions:Vs,CaptionsOff:_p,Car:Ep,CarFront:Tp,CarTaxiFront:yp,Caravan:xp,Carrot:Lp,CaseLower:Ap,CaseSensitive:Sp,CaseUpper:wp,CassetteTape:bp,Cast:Op,Castle:Rp,Cat:Ip,Cctv:Cp,ChartArea:Us,ChartBar:Bs,ChartBarBig:Fs,ChartBarDecreasing:Hp,ChartBarIncreasing:Pp,ChartBarStacked:kp,ChartCandlestick:js,ChartColumn:zs,ChartColumnBig:Gs,ChartColumnDecreasing:Np,ChartColumnIncreasing:qs,ChartColumnStacked:Dp,ChartGantt:Vp,ChartLine:Xs,ChartNetwork:Up,ChartNoAxesColumn:$s,ChartNoAxesColumnDecreasing:Fp,ChartNoAxesColumnIncreasing:Zs,ChartNoAxesCombined:Bp,ChartNoAxesGantt:Ws,ChartPie:Ks,ChartScatter:Ys,ChartSpline:jp,Check:qp,CheckCheck:Gp,CheckCircle:r2,CheckCircle2:h2,CheckSquare:Ji,CheckSquare2:Qi,ChefHat:zp,Cherry:Xp,ChevronDown:Zp,ChevronDownCircle:c2,ChevronDownSquare:tn,ChevronFirst:$p,ChevronLast:Wp,ChevronLeft:Kp,ChevronLeftCircle:d2,ChevronLeftSquare:en,ChevronRight:Yp,ChevronRightCircle:l2,ChevronRightSquare:an,ChevronUp:Jp,ChevronUpCircle:p2,ChevronUpSquare:sn,ChevronsDown:t4,ChevronsDownUp:Qp,ChevronsLeft:s4,ChevronsLeftRight:a4,ChevronsLeftRightEllipsis:e4,ChevronsRight:n4,ChevronsRightLeft:i4,ChevronsUp:r4,ChevronsUpDown:o4,Chrome:h4,Church:c4,Cigarette:l4,CigaretteOff:d4,Circle:E4,CircleAlert:Js,CircleArrowDown:Qs,CircleArrowLeft:t2,CircleArrowOutDownLeft:e2,CircleArrowOutDownRight:a2,CircleArrowOutUpLeft:s2,CircleArrowOutUpRight:i2,CircleArrowRight:n2,CircleArrowUp:o2,CircleCheck:h2,CircleCheckBig:r2,CircleChevronDown:c2,CircleChevronLeft:d2,CircleChevronRight:l2,CircleChevronUp:p2,CircleDashed:p4,CircleDivide:u2,CircleDollarSign:u4,CircleDot:M4,CircleDotDashed:g4,CircleEllipsis:v4,CircleEqual:m4,CircleFadingArrowUp:f4,CircleFadingPlus:_4,CircleGauge:g2,CircleHelp:M2,CircleMinus:v2,CircleOff:T4,CircleParking:f2,CircleParkingOff:m2,CirclePause:_2,CirclePercent:T2,CirclePlay:y2,CirclePlus:E2,CirclePower:x2,CircleSlash:y4,CircleSlash2:L2,CircleSlashed:L2,CircleStop:A2,CircleUser:w2,CircleUserRound:S2,CircleX:b2,CircuitBoard:x4,Citrus:L4,Clapperboard:A4,Clipboard:P4,ClipboardCheck:S4,ClipboardCopy:w4,ClipboardEdit:R2,ClipboardList:b4,ClipboardMinus:O4,ClipboardPaste:R4,ClipboardPen:R2,ClipboardPenLine:O2,ClipboardPlus:I4,ClipboardSignature:O2,ClipboardType:C4,ClipboardX:H4,Clock:K4,Clock1:k4,Clock10:N4,Clock11:D4,Clock12:V4,Clock2:U4,Clock3:F4,Clock4:B4,Clock5:j4,Clock6:G4,Clock7:q4,Clock8:z4,Clock9:X4,ClockAlert:Z4,ClockArrowDown:$4,ClockArrowUp:W4,Cloud:l5,CloudAlert:Y4,CloudCog:J4,CloudDownload:I2,CloudDrizzle:Q4,CloudFog:t5,CloudHail:e5,CloudLightning:a5,CloudMoon:i5,CloudMoonRain:s5,CloudOff:n5,CloudRain:r5,CloudRainWind:o5,CloudSnow:h5,CloudSun:d5,CloudSunRain:c5,CloudUpload:C2,Cloudy:p5,Clover:u5,Club:g5,Code:M5,Code2:H2,CodeSquare:nn,CodeXml:H2,Codepen:v5,Codesandbox:m5,Coffee:f5,Cog:_5,Coins:T5,Columns:P2,Columns2:P2,Columns3:k2,Columns4:y5,Combine:E5,Command:x5,Compass:L5,Component:A5,Computer:S5,ConciergeBell:w5,Cone:b5,Construction:O5,Contact:R5,Contact2:N2,ContactRound:N2,Container:I5,Contrast:C5,Cookie:H5,CookingPot:P5,Copy:F5,CopyCheck:k5,CopyMinus:N5,CopyPlus:D5,CopySlash:V5,CopyX:U5,Copyleft:B5,Copyright:j5,CornerDownLeft:G5,CornerDownRight:q5,CornerLeftDown:z5,CornerLeftUp:X5,CornerRightDown:Z5,CornerRightUp:$5,CornerUpLeft:W5,CornerUpRight:K5,Cpu:Y5,CreativeCommons:J5,CreditCard:Q5,Croissant:t3,Crop:e3,Cross:a3,Crosshair:s3,Crown:i3,Cuboid:n3,CupSoda:o3,CurlyBraces:Ds,Currency:r3,Cylinder:h3,Dam:c3,Database:p3,DatabaseBackup:d3,DatabaseZap:l3,Delete:u3,Dessert:g3,Diameter:M3,Diamond:f3,DiamondMinus:v3,DiamondPercent:D2,DiamondPlus:m3,Dice1:_3,Dice2:T3,Dice3:y3,Dice4:E3,Dice5:x3,Dice6:L3,Dices:A3,Diff:S3,Disc:R3,Disc2:w3,Disc3:b3,DiscAlbum:O3,Divide:I3,DivideCircle:u2,DivideSquare:cn,Dna:H3,DnaOff:C3,Dock:P3,Dog:k3,DollarSign:N3,Donut:D3,DoorClosed:V3,DoorOpen:U3,Dot:F3,DotSquare:dn,Download:B3,DownloadCloud:I2,DraftingCompass:j3,Drama:G3,Dribbble:q3,Drill:z3,Droplet:Z3,DropletOff:X3,Droplets:$3,Drum:W3,Drumstick:K3,Dumbbell:Y3,Ear:Q3,EarOff:J3,Earth:V2,EarthLock:tu,Eclipse:eu,Edit:A1,Edit2:Si,Edit3:Ai,Egg:iu,EggFried:au,EggOff:su,Ellipsis:F2,EllipsisVertical:U2,Equal:ru,EqualApproximately:nu,EqualNot:ou,EqualSquare:ln,Eraser:hu,EthernetPort:cu,Euro:du,Expand:lu,ExternalLink:pu,Eye:Mu,EyeClosed:uu,EyeOff:gu,Facebook:vu,Factory:mu,Fan:fu,FastForward:_u,Feather:Tu,Fence:yu,FerrisWheel:Eu,Figma:xu,File:Tg,FileArchive:Lu,FileAudio:Su,FileAudio2:Au,FileAxis3D:B2,FileAxis3d:B2,FileBadge:bu,FileBadge2:wu,FileBarChart:j2,FileBarChart2:G2,FileBox:Ou,FileChartColumn:G2,FileChartColumnIncreasing:j2,FileChartLine:q2,FileChartPie:z2,FileCheck:Iu,FileCheck2:Ru,FileClock:Cu,FileCode:Pu,FileCode2:Hu,FileCog:X2,FileCog2:X2,FileDiff:ku,FileDigit:Nu,FileDown:Du,FileEdit:$2,FileHeart:Vu,FileImage:Uu,FileInput:Fu,FileJson:ju,FileJson2:Bu,FileKey:qu,FileKey2:Gu,FileLineChart:q2,FileLock:Xu,FileLock2:zu,FileMinus:$u,FileMinus2:Zu,FileMusic:Wu,FileOutput:Ku,FilePen:$2,FilePenLine:Z2,FilePieChart:z2,FilePlus:Ju,FilePlus2:Yu,FileQuestion:Qu,FileScan:tg,FileSearch:ag,FileSearch2:eg,FileSignature:Z2,FileSliders:sg,FileSpreadsheet:ig,FileStack:ng,FileSymlink:og,FileTerminal:rg,FileText:hg,FileType:dg,FileType2:cg,FileUp:lg,FileUser:pg,FileVideo:gg,FileVideo2:ug,FileVolume:vg,FileVolume2:Mg,FileWarning:mg,FileX:_g,FileX2:fg,Files:yg,Film:Eg,Filter:Lg,FilterX:xg,Fingerprint:Ag,FireExtinguisher:Sg,Fish:Og,FishOff:wg,FishSymbol:bg,Flag:Hg,FlagOff:Rg,FlagTriangleLeft:Ig,FlagTriangleRight:Cg,Flame:kg,FlameKindling:Pg,Flashlight:Dg,FlashlightOff:Ng,FlaskConical:Ug,FlaskConicalOff:Vg,FlaskRound:Fg,FlipHorizontal:jg,FlipHorizontal2:Bg,FlipVertical:qg,FlipVertical2:Gg,Flower:Xg,Flower2:zg,Focus:Zg,FoldHorizontal:$g,FoldVertical:Wg,Folder:xM,FolderArchive:Kg,FolderCheck:Yg,FolderClock:Jg,FolderClosed:Qg,FolderCode:tM,FolderCog:W2,FolderCog2:W2,FolderDot:eM,FolderDown:aM,FolderEdit:K2,FolderGit:iM,FolderGit2:sM,FolderHeart:nM,FolderInput:oM,FolderKanban:rM,FolderKey:hM,FolderLock:cM,FolderMinus:dM,FolderOpen:pM,FolderOpenDot:lM,FolderOutput:uM,FolderPen:K2,FolderPlus:gM,FolderRoot:MM,FolderSearch:mM,FolderSearch2:vM,FolderSymlink:fM,FolderSync:_M,FolderTree:TM,FolderUp:yM,FolderX:EM,Folders:LM,Footprints:AM,ForkKnife:Yn,ForkKnifeCrossed:Kn,Forklift:SM,FormInput:bi,Forward:wM,Frame:bM,Framer:OM,Frown:RM,Fuel:IM,Fullscreen:CM,FunctionSquare:pn,GalleryHorizontal:PM,GalleryHorizontalEnd:HM,GalleryThumbnails:kM,GalleryVertical:DM,GalleryVerticalEnd:NM,Gamepad:UM,Gamepad2:VM,GanttChart:Ws,GanttChartSquare:ea,Gauge:FM,GaugeCircle:g2,Gavel:BM,Gem:jM,Ghost:GM,Gift:qM,GitBranch:XM,GitBranchPlus:zM,GitCommit:Y2,GitCommitHorizontal:Y2,GitCommitVertical:ZM,GitCompare:WM,GitCompareArrows:$M,GitFork:KM,GitGraph:YM,GitMerge:JM,GitPullRequest:i6,GitPullRequestArrow:QM,GitPullRequestClosed:t6,GitPullRequestCreate:a6,GitPullRequestCreateArrow:e6,GitPullRequestDraft:s6,Github:n6,Gitlab:o6,GlassWater:r6,Glasses:h6,Globe:d6,Globe2:V2,GlobeLock:c6,Goal:l6,Grab:p6,GraduationCap:u6,Grape:g6,Grid:ta,Grid2X2:Q2,Grid2X2Plus:J2,Grid2x2:Q2,Grid2x2Check:M6,Grid2x2Plus:J2,Grid2x2X:v6,Grid3X3:ta,Grid3x3:ta,Grip:_6,GripHorizontal:m6,GripVertical:f6,Group:T6,Guitar:y6,Ham:E6,Hammer:x6,Hand:b6,HandCoins:L6,HandHeart:A6,HandHelping:ti,HandMetal:S6,HandPlatter:w6,Handshake:O6,HardDrive:C6,HardDriveDownload:R6,HardDriveUpload:I6,HardHat:H6,Hash:P6,Haze:k6,HdmiPort:N6,Heading:G6,Heading1:D6,Heading2:V6,Heading3:U6,Heading4:F6,Heading5:B6,Heading6:j6,HeadphoneOff:q6,Headphones:z6,Headset:X6,Heart:Y6,HeartCrack:Z6,HeartHandshake:$6,HeartOff:W6,HeartPulse:K6,Heater:J6,HelpCircle:M2,HelpingHand:ti,Hexagon:Q6,Highlighter:t8,History:e8,Home:ei,Hop:s8,HopOff:a8,Hospital:i8,Hotel:n8,Hourglass:o8,House:ei,HousePlug:r8,HousePlus:h8,IceCream:si,IceCream2:ai,IceCreamBowl:ai,IceCreamCone:si,IdCard:c8,Image:m8,ImageDown:d8,ImageMinus:l8,ImageOff:p8,ImagePlay:u8,ImagePlus:g8,ImageUp:M8,ImageUpscale:v8,Images:f8,Import:_8,Inbox:T8,Indent:ni,IndentDecrease:ii,IndentIncrease:ni,IndianRupee:y8,Infinity:E8,Info:x8,Inspect:fn,InspectionPanel:L8,Instagram:A8,Italic:S8,IterationCcw:w8,IterationCw:b8,JapaneseYen:O8,Joystick:R8,Kanban:I8,KanbanSquare:un,KanbanSquareDashed:on,Key:P8,KeyRound:C8,KeySquare:H8,Keyboard:D8,KeyboardMusic:k8,KeyboardOff:N8,Lamp:G8,LampCeiling:V8,LampDesk:U8,LampFloor:F8,LampWallDown:B8,LampWallUp:j8,LandPlot:q8,Landmark:z8,Languages:X8,Laptop:$8,Laptop2:oi,LaptopMinimal:oi,LaptopMinimalCheck:Z8,Lasso:K8,LassoSelect:W8,Laugh:Y8,Layers:ri,Layers2:J8,Layers3:ri,Layout:Li,LayoutDashboard:Q8,LayoutGrid:tv,LayoutList:ev,LayoutPanelLeft:av,LayoutPanelTop:sv,LayoutTemplate:iv,Leaf:nv,LeafyGreen:ov,Lectern:rv,LetterText:hv,Library:dv,LibraryBig:cv,LibrarySquare:gn,LifeBuoy:lv,Ligature:pv,Lightbulb:gv,LightbulbOff:uv,LineChart:Xs,Link:mv,Link2:vv,Link2Off:Mv,Linkedin:fv,List:kv,ListCheck:_v,ListChecks:Tv,ListCollapse:yv,ListEnd:Ev,ListFilter:Lv,ListFilterPlus:xv,ListMinus:Av,ListMusic:Sv,ListOrdered:wv,ListPlus:bv,ListRestart:Ov,ListStart:Rv,ListTodo:Iv,ListTree:Cv,ListVideo:Hv,ListX:Pv,Loader:Dv,Loader2:hi,LoaderCircle:hi,LoaderPinwheel:Nv,Locate:Fv,LocateFixed:Vv,LocateOff:Uv,Lock:jv,LockKeyhole:Bv,LockKeyholeOpen:ci,LockOpen:di,LogIn:Gv,LogOut:qv,Logs:zv,Lollipop:Xv,Luggage:Zv,MSquare:Mn,Magnet:$v,Mail:sm,MailCheck:Wv,MailMinus:Kv,MailOpen:Yv,MailPlus:Jv,MailQuestion:Qv,MailSearch:tm,MailWarning:em,MailX:am,Mailbox:im,Mails:nm,Map:fm,MapPin:vm,MapPinCheck:rm,MapPinCheckInside:om,MapPinHouse:hm,MapPinMinus:dm,MapPinMinusInside:cm,MapPinOff:lm,MapPinPlus:um,MapPinPlusInside:pm,MapPinX:Mm,MapPinXInside:gm,MapPinned:mm,Martini:_m,Maximize:ym,Maximize2:Tm,Medal:Em,Megaphone:Lm,MegaphoneOff:xm,Meh:Am,MemoryStick:Sm,Menu:wm,MenuSquare:vn,Merge:bm,MessageCircle:Um,MessageCircleCode:Om,MessageCircleDashed:Rm,MessageCircleHeart:Im,MessageCircleMore:Cm,MessageCircleOff:Hm,MessageCirclePlus:Pm,MessageCircleQuestion:km,MessageCircleReply:Nm,MessageCircleWarning:Dm,MessageCircleX:Vm,MessageSquare:e7,MessageSquareCode:Fm,MessageSquareDashed:Bm,MessageSquareDiff:jm,MessageSquareDot:Gm,MessageSquareHeart:qm,MessageSquareLock:zm,MessageSquareMore:Xm,MessageSquareOff:Zm,MessageSquarePlus:$m,MessageSquareQuote:Wm,MessageSquareReply:Km,MessageSquareShare:Ym,MessageSquareText:Jm,MessageSquareWarning:Qm,MessageSquareX:t7,MessagesSquare:a7,Mic:i7,Mic2:li,MicOff:s7,MicVocal:li,Microchip:n7,Microscope:o7,Microwave:r7,Milestone:h7,Milk:d7,MilkOff:c7,Minimize:p7,Minimize2:l7,Minus:u7,MinusCircle:v2,MinusSquare:mn,Monitor:S7,MonitorCheck:g7,MonitorCog:M7,MonitorDot:v7,MonitorDown:m7,MonitorOff:f7,MonitorPause:_7,MonitorPlay:T7,MonitorSmartphone:y7,MonitorSpeaker:E7,MonitorStop:x7,MonitorUp:L7,MonitorX:A7,Moon:b7,MoonStar:w7,MoreHorizontal:F2,MoreVertical:U2,Mountain:R7,MountainSnow:O7,Mouse:N7,MouseOff:I7,MousePointer:k7,MousePointer2:C7,MousePointerBan:H7,MousePointerClick:P7,MousePointerSquareDashed:rn,Move:W7,Move3D:pi,Move3d:pi,MoveDiagonal:V7,MoveDiagonal2:D7,MoveDown:B7,MoveDownLeft:U7,MoveDownRight:F7,MoveHorizontal:j7,MoveLeft:G7,MoveRight:q7,MoveUp:Z7,MoveUpLeft:z7,MoveUpRight:X7,MoveVertical:$7,Music:Q7,Music2:K7,Music3:Y7,Music4:J7,Navigation:sf,Navigation2:ef,Navigation2Off:tf,NavigationOff:af,Network:nf,Newspaper:of,Nfc:rf,Notebook:lf,NotebookPen:hf,NotebookTabs:cf,NotebookText:df,NotepadText:uf,NotepadTextDashed:pf,Nut:Mf,NutOff:gf,Octagon:mf,OctagonAlert:ui,OctagonMinus:vf,OctagonPause:gi,OctagonX:Mi,Omega:ff,Option:_f,Orbit:Tf,Origami:yf,Outdent:ii,Package:Of,Package2:Ef,PackageCheck:xf,PackageMinus:Lf,PackageOpen:Af,PackagePlus:Sf,PackageSearch:wf,PackageX:bf,PaintBucket:Rf,PaintRoller:If,Paintbrush:Cf,Paintbrush2:vi,PaintbrushVertical:vi,Palette:Hf,Palmtree:Un,PanelBottom:Nf,PanelBottomClose:Pf,PanelBottomDashed:mi,PanelBottomInactive:mi,PanelBottomOpen:kf,PanelLeft:yi,PanelLeftClose:fi,PanelLeftDashed:_i,PanelLeftInactive:_i,PanelLeftOpen:Ti,PanelRight:Uf,PanelRightClose:Df,PanelRightDashed:Ei,PanelRightInactive:Ei,PanelRightOpen:Vf,PanelTop:jf,PanelTopClose:Ff,PanelTopDashed:xi,PanelTopInactive:xi,PanelTopOpen:Bf,PanelsLeftBottom:Gf,PanelsLeftRight:k2,PanelsRightBottom:qf,PanelsTopBottom:Ii,PanelsTopLeft:Li,Paperclip:zf,Parentheses:Xf,ParkingCircle:f2,ParkingCircleOff:m2,ParkingMeter:Zf,ParkingSquare:Tn,ParkingSquareOff:_n,PartyPopper:$f,Pause:Wf,PauseCircle:_2,PauseOctagon:gi,PawPrint:Kf,PcCase:Yf,Pen:Si,PenBox:A1,PenLine:Ai,PenOff:Jf,PenSquare:A1,PenTool:Qf,Pencil:s_,PencilLine:t_,PencilOff:e_,PencilRuler:a_,Pentagon:i_,Percent:n_,PercentCircle:T2,PercentDiamond:D2,PercentSquare:yn,PersonStanding:o_,PhilippinePeso:r_,Phone:g_,PhoneCall:h_,PhoneForwarded:c_,PhoneIncoming:d_,PhoneMissed:l_,PhoneOff:p_,PhoneOutgoing:u_,Pi:M_,PiSquare:En,Piano:v_,Pickaxe:m_,PictureInPicture:__,PictureInPicture2:f_,PieChart:Ks,PiggyBank:T_,Pilcrow:x_,PilcrowLeft:y_,PilcrowRight:E_,PilcrowSquare:xn,Pill:A_,PillBottle:L_,Pin:w_,PinOff:S_,Pipette:b_,Pizza:O_,Plane:C_,PlaneLanding:R_,PlaneTakeoff:I_,Play:H_,PlayCircle:y2,PlaySquare:Ln,Plug:k_,Plug2:P_,PlugZap:wi,PlugZap2:wi,Plus:N_,PlusCircle:E2,PlusSquare:An,Pocket:V_,PocketKnife:D_,Podcast:U_,Pointer:B_,PointerOff:F_,Popcorn:j_,Popsicle:G_,PoundSterling:q_,Power:X_,PowerCircle:x2,PowerOff:z_,PowerSquare:Sn,Presentation:Z_,Printer:W_,PrinterCheck:$_,Projector:K_,Proportions:Y_,Puzzle:J_,Pyramid:Q_,QrCode:t9,Quote:e9,Rabbit:a9,Radar:s9,Radiation:i9,Radical:n9,Radio:h9,RadioReceiver:o9,RadioTower:r9,Radius:c9,RailSymbol:d9,Rainbow:l9,Rat:p9,Ratio:u9,Receipt:E9,ReceiptCent:g9,ReceiptEuro:M9,ReceiptIndianRupee:v9,ReceiptJapaneseYen:m9,ReceiptPoundSterling:f9,ReceiptRussianRuble:_9,ReceiptSwissFranc:T9,ReceiptText:y9,RectangleEllipsis:bi,RectangleHorizontal:x9,RectangleVertical:L9,Recycle:A9,Redo:b9,Redo2:S9,RedoDot:w9,RefreshCcw:R9,RefreshCcwDot:O9,RefreshCw:C9,RefreshCwOff:I9,Refrigerator:H9,Regex:P9,RemoveFormatting:k9,Repeat:V9,Repeat1:N9,Repeat2:D9,Replace:F9,ReplaceAll:U9,Reply:j9,ReplyAll:B9,Rewind:G9,Ribbon:q9,Rocket:z9,RockingChair:X9,RollerCoaster:Z9,Rotate3D:Oi,Rotate3d:Oi,RotateCcw:W9,RotateCcwSquare:$9,RotateCw:Y9,RotateCwSquare:K9,Route:Q9,RouteOff:J9,Router:tT,Rows:Ri,Rows2:Ri,Rows3:Ii,Rows4:eT,Rss:aT,Ruler:sT,RussianRuble:iT,Sailboat:nT,Salad:oT,Sandwich:rT,Satellite:cT,SatelliteDish:hT,Save:pT,SaveAll:dT,SaveOff:lT,Scale:uT,Scale3D:Ci,Scale3d:Ci,Scaling:gT,Scan:xT,ScanBarcode:MT,ScanEye:vT,ScanFace:mT,ScanHeart:fT,ScanLine:_T,ScanQrCode:TT,ScanSearch:yT,ScanText:ET,ScatterChart:Ys,School:LT,School2:jn,Scissors:ST,ScissorsLineDashed:AT,ScissorsSquare:wn,ScissorsSquareDashedBottom:Yi,ScreenShare:bT,ScreenShareOff:wT,Scroll:RT,ScrollText:OT,Search:kT,SearchCheck:IT,SearchCode:CT,SearchSlash:HT,SearchX:PT,Section:NT,Send:VT,SendHorizonal:Hi,SendHorizontal:Hi,SendToBack:DT,SeparatorHorizontal:UT,SeparatorVertical:FT,Server:qT,ServerCog:BT,ServerCrash:jT,ServerOff:GT,Settings:XT,Settings2:zT,Shapes:ZT,Share:WT,Share2:$T,Sheet:KT,Shell:YT,Shield:ry,ShieldAlert:JT,ShieldBan:QT,ShieldCheck:ty,ShieldClose:Pi,ShieldEllipsis:ey,ShieldHalf:ay,ShieldMinus:sy,ShieldOff:iy,ShieldPlus:ny,ShieldQuestion:oy,ShieldX:Pi,Ship:cy,ShipWheel:hy,Shirt:dy,ShoppingBag:ly,ShoppingBasket:py,ShoppingCart:uy,Shovel:gy,ShowerHead:My,Shrink:vy,Shrub:my,Shuffle:fy,Sidebar:yi,SidebarClose:fi,SidebarOpen:Ti,Sigma:_y,SigmaSquare:bn,Signal:Ly,SignalHigh:Ty,SignalLow:yy,SignalMedium:Ey,SignalZero:xy,Signature:Ay,Signpost:wy,SignpostBig:Sy,Siren:by,SkipBack:Oy,SkipForward:Ry,Skull:Iy,Slack:Cy,Slash:Hy,SlashSquare:On,Slice:Py,Sliders:ki,SlidersHorizontal:ky,SlidersVertical:ki,Smartphone:Vy,SmartphoneCharging:Ny,SmartphoneNfc:Dy,Smile:Fy,SmilePlus:Uy,Snail:By,Snowflake:jy,Sofa:Gy,SortAsc:Rs,SortDesc:ws,Soup:qy,Space:zy,Spade:Xy,Sparkle:Zy,Sparkles:Ni,Speaker:$y,Speech:Wy,SpellCheck:Yy,SpellCheck2:Ky,Spline:Jy,Split:Qy,SplitSquareHorizontal:Rn,SplitSquareVertical:In,SprayCan:tE,Sprout:eE,Square:rE,SquareActivity:Di,SquareArrowDown:Fi,SquareArrowDownLeft:Vi,SquareArrowDownRight:Ui,SquareArrowLeft:Bi,SquareArrowOutDownLeft:ji,SquareArrowOutDownRight:Gi,SquareArrowOutUpLeft:qi,SquareArrowOutUpRight:zi,SquareArrowRight:Xi,SquareArrowUp:Wi,SquareArrowUpLeft:Zi,SquareArrowUpRight:$i,SquareAsterisk:Ki,SquareBottomDashedScissors:Yi,SquareChartGantt:ea,SquareCheck:Qi,SquareCheckBig:Ji,SquareChevronDown:tn,SquareChevronLeft:en,SquareChevronRight:an,SquareChevronUp:sn,SquareCode:nn,SquareDashed:hn,SquareDashedBottom:sE,SquareDashedBottomCode:aE,SquareDashedKanban:on,SquareDashedMousePointer:rn,SquareDivide:cn,SquareDot:dn,SquareEqual:ln,SquareFunction:pn,SquareGanttChart:ea,SquareKanban:un,SquareLibrary:gn,SquareM:Mn,SquareMenu:vn,SquareMinus:mn,SquareMousePointer:fn,SquareParking:Tn,SquareParkingOff:_n,SquarePen:A1,SquarePercent:yn,SquarePi:En,SquarePilcrow:xn,SquarePlay:Ln,SquarePlus:An,SquarePower:Sn,SquareRadical:iE,SquareScissors:wn,SquareSigma:bn,SquareSlash:On,SquareSplitHorizontal:Rn,SquareSplitVertical:In,SquareSquare:nE,SquareStack:oE,SquareTerminal:Cn,SquareUser:Pn,SquareUserRound:Hn,SquareX:kn,Squircle:hE,Squirrel:cE,Stamp:dE,Star:uE,StarHalf:lE,StarOff:pE,Stars:Ni,StepBack:gE,StepForward:ME,Stethoscope:vE,Sticker:mE,StickyNote:fE,StopCircle:A2,Store:_E,StretchHorizontal:TE,StretchVertical:yE,Strikethrough:EE,Subscript:xE,Subtitles:Vs,Sun:bE,SunDim:LE,SunMedium:AE,SunMoon:SE,SunSnow:wE,Sunrise:OE,Sunset:RE,Superscript:IE,SwatchBook:CE,SwissFranc:HE,SwitchCamera:PE,Sword:kE,Swords:NE,Syringe:DE,Table:zE,Table2:VE,TableCellsMerge:UE,TableCellsSplit:FE,TableColumnsSplit:BE,TableOfContents:jE,TableProperties:GE,TableRowsSplit:qE,Tablet:ZE,TabletSmartphone:XE,Tablets:$E,Tag:WE,Tags:KE,Tally1:YE,Tally2:JE,Tally3:QE,Tally4:tx,Tally5:ex,Tangent:ax,Target:sx,Telescope:ix,Tent:ox,TentTree:nx,Terminal:rx,TerminalSquare:Cn,TestTube:hx,TestTube2:Nn,TestTubeDiagonal:Nn,TestTubes:cx,Text:gx,TextCursor:lx,TextCursorInput:dx,TextQuote:px,TextSearch:ux,TextSelect:Dn,TextSelection:Dn,Theater:Mx,Thermometer:fx,ThermometerSnowflake:vx,ThermometerSun:mx,ThumbsDown:_x,ThumbsUp:Tx,Ticket:wx,TicketCheck:yx,TicketMinus:Ex,TicketPercent:xx,TicketPlus:Lx,TicketSlash:Ax,TicketX:Sx,Tickets:Ox,TicketsPlane:bx,Timer:Cx,TimerOff:Rx,TimerReset:Ix,ToggleLeft:Hx,ToggleRight:Px,Toilet:kx,Tornado:Nx,Torus:Dx,Touchpad:Ux,TouchpadOff:Vx,TowerControl:Fx,ToyBrick:Bx,Tractor:jx,TrafficCone:Gx,Train:Vn,TrainFront:zx,TrainFrontTunnel:qx,TrainTrack:Xx,TramFront:Vn,Trash:$x,Trash2:Zx,TreeDeciduous:Wx,TreePalm:Un,TreePine:Kx,Trees:Yx,Trello:Jx,TrendingDown:Qx,TrendingUp:eL,TrendingUpDown:tL,Triangle:sL,TriangleAlert:Fn,TriangleRight:aL,Trophy:iL,Truck:nL,Turtle:oL,Tv:hL,Tv2:Bn,TvMinimal:Bn,TvMinimalPlay:rL,Twitch:cL,Twitter:dL,Type:pL,TypeOutline:lL,Umbrella:gL,UmbrellaOff:uL,Underline:ML,Undo:fL,Undo2:vL,UndoDot:mL,UnfoldHorizontal:_L,UnfoldVertical:TL,Ungroup:yL,University:jn,Unlink:xL,Unlink2:EL,Unlock:di,UnlockKeyhole:ci,Unplug:LL,Upload:AL,UploadCloud:C2,Usb:SL,User:NL,User2:$n,UserCheck:wL,UserCheck2:Gn,UserCircle:w2,UserCircle2:S2,UserCog:bL,UserCog2:qn,UserMinus:OL,UserMinus2:zn,UserPen:RL,UserPlus:IL,UserPlus2:Xn,UserRound:$n,UserRoundCheck:Gn,UserRoundCog:qn,UserRoundMinus:zn,UserRoundPen:CL,UserRoundPlus:Xn,UserRoundSearch:HL,UserRoundX:Zn,UserSearch:PL,UserSquare:Pn,UserSquare2:Hn,UserX:kL,UserX2:Zn,Users:DL,Users2:Wn,UsersRound:Wn,Utensils:Yn,UtensilsCrossed:Kn,UtilityPole:VL,Variable:UL,Vault:FL,Vegan:BL,VenetianMask:jL,Verified:Hs,Vibrate:qL,VibrateOff:GL,Video:XL,VideoOff:zL,Videotape:ZL,View:$L,Voicemail:WL,Volleyball:KL,Volume:eA,Volume1:YL,Volume2:JL,VolumeOff:QL,VolumeX:tA,Vote:aA,Wallet:iA,Wallet2:Jn,WalletCards:sA,WalletMinimal:Jn,Wallpaper:nA,Wand:oA,Wand2:Qn,WandSparkles:Qn,Warehouse:rA,WashingMachine:hA,Watch:cA,Waves:lA,WavesLadder:dA,Waypoints:pA,Webcam:uA,Webhook:MA,WebhookOff:gA,Weight:vA,Wheat:fA,WheatOff:mA,WholeWord:_A,Wifi:LA,WifiHigh:TA,WifiLow:yA,WifiOff:EA,WifiZero:xA,Wind:SA,WindArrowDown:AA,Wine:bA,WineOff:wA,Workflow:OA,Worm:RA,WrapText:IA,Wrench:CA,X:HA,XCircle:b2,XOctagon:Mi,XSquare:kn,Youtube:PA,Zap:NA,ZapOff:kA,ZoomIn:DA,ZoomOut:VA},Symbol.toStringTag,{value:"Module"}));/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const FA=({icons:d={},nameAttr:t="data-lucide",attrs:e={}}={})=>{if(!Object.values(d).length)throw new Error(`Please provide an icons object.
If you want to use all the icons you can import it like:
 \`import { createIcons, icons } from 'lucide';
lucide.createIcons({icons});\``);if(typeof document>"u")throw new Error("`createIcons()` only works in a browser environment.");const i=document.querySelectorAll(`[${t}]`);if(Array.from(i).forEach(s=>Es(s,{nameAttr:t,icons:d,attrs:e})),t==="data-lucide"){const s=document.querySelectorAll("[icon-name]");s.length>0&&(console.warn("[Lucide] Some icons were found with the now deprecated icon-name attribute. These will still be replaced for backwards compatibility, but will no longer be supported in v1.0 and you should switch to data-lucide"),Array.from(s).forEach(o=>Es(o,{nameAttr:"icon-name",icons:d,attrs:e})))}};var BA=sr();const jA=Eo(BA),{blocks:Sk,lists:wk,logic:bk,loops:Ok,math:Rk,procedures:Ik,texts:Ck,variables:Hk,variablesDynamic:Pk}=jA,Ro="#52617D";let ba=6;function GA(d){ba=d}let Io=()=>[];function qA(d){Io=d}const Oe=d=>typeof d=="string"&&d.trim().length>0&&d.length<=80&&d!=="__none__";class zA extends Me{constructor(){super(function(){var n;const e=[...new Set(Io().filter(Oe))],i=[...new Set((((n=this.getSourceBlock())==null?void 0:n.workspace.getAllBlocks(!1))??[]).filter(c=>c.type==="p_record").map(c=>c.getFieldValue("NAME")).filter(Oe))],s=this.referencedName??this.getValue(),o=[["选择姿态","__none__"],...e.map(c=>[c,c])];for(const c of i)e.includes(c)||o.push([c+"（程序记录）",c]);return Oe(s)&&!e.includes(s)&&!i.includes(s)&&o.push([s+"（运行时查找）",s]),o});m(this,"referencedName")}doClassValidation_(e){return e!=="__none__"&&!Oe(e)?null:(this.referencedName=e,this.getOptions(!1),super.doClassValidation_(e)??null)}}const to={type:"field_dropdown",name:"J",options:()=>Array.from({length:ba},(d,t)=>["J"+(t+1),String(t+1)])},aa={type:"field_dropdown",name:"OP",options:[["≥",">="],["≤","<="],[">",">"],["<","<"]]},Le=(d,t,e)=>({type:"field_number",name:d,value:t,min:e}),ze=(d,t,e,i)=>({type:d,message0:t,args0:e,tooltip:i,output:"Boolean",colour:Ro,inputsInline:!0}),s1=[["关节到达角度","JOINT_AT","p_joint_at"],["已移动到姿态","POSE_AT","p_pose_at"],["关节角度比较","JOINT_TEST","p_joint_test"],["夹爪开度比较","GRIPPER","p_gripper_test"],["末端坐标比较","TCP","p_tcp_test"],["运行时间达到","TIME","p_time_test"]];N1([ze("p_joint_at","%1 到达 %2 °（允许误差 ± %3 °）",[to,Le("TARGET",30),Le("TOL",.5,.001)],"用当前关节反馈判断。目标 30°、误差 ±0.5° 时，29.5° 到 30.5°（含边界）均成立。"),ze("p_joint_test","%1 当前角度 %2 %3 °",[to,aa,Le("TARGET",30)],"每次判断时读取指定关节的角度。"),ze("p_gripper_test","夹爪开度 %1 %2 mm",[aa,Le("TARGET",5,0)],"比较当前开度与阈值。开度本身不能证明已经抓牢。"),ze("p_tcp_test","末端 %1 %2 %3 mm",[{type:"field_dropdown",name:"AXIS",options:[["X","1"],["Y","2"],["Z","3"]]},aa,Le("TARGET",100)],"以当前关节反馈和工具偏移计算基座坐标系中的 TCP 位置。"),ze("p_time_test","运行时间达到 %1 秒",[Le("TARGET",1,0)],"运行时间大于或等于设定秒数时成立。")]);ne.p_pose_at={init:function(){this.appendDummyInput().appendField("已移动到姿态").appendField(new zA,"POSE").appendField("允许误差 ±").appendField(new ir(.5,0,1e9),"TOL").appendField("°"),this.setOutput(!0,"Boolean"),this.setColour(Ro),this.setInputsInline(!0),this.setTooltip("按运行时姿态库的全部关节角逐轴判断，包含误差边界；不判断夹爪，也不会下发移动。运行中先记录的同名姿态也可使用。")}};const de=(d,...t)=>({calc:d,args:t});function XA(d){const t=Number(d.getFieldValue("TARGET")),e=()=>({get:"joint",index:Number(d.getFieldValue("J"))});switch(d.type){case"p_pose_at":{const i=d.getFieldValue("POSE"),s=d.getFieldValue("TOL");if(!Oe(i))throw new Error("请选择要判断的姿态；此条件不会移动机械臂。");if(typeof s!="number"||!Number.isFinite(s)||s<0||s>1e9)throw new Error("姿态允许误差必须是非负有限角度。");return{get:"at_pose",pose:i,tolerance:s}}case"p_joint_at":return de("<=",de("abs",de("-",e(),t)),Number(d.getFieldValue("TOL")));case"p_joint_test":return de(d.getFieldValue("OP"),e(),t);case"p_tcp_test":return de(d.getFieldValue("OP"),{get:"ee",index:Number(d.getFieldValue("AXIS"))},t);case"p_gripper_test":return de(d.getFieldValue("OP"),{get:"gripper"},t);case"p_time_test":return de(">=",{get:"time"},t)}}function ZA(d){var o,n;if((d==null?void 0:d.get)==="at_pose"){const c=d.tolerance===void 0?.5:d.tolerance;if(Oe(d.pose)&&typeof c=="number"&&Number.isFinite(c)&&c>=0&&c<=1e9)return{type:"p_pose_at",fields:{POSE:d.pose,TOL:c}};throw new Error("姿态判断需要有效名称和非负有限角度误差。")}if(!Array.isArray(d==null?void 0:d.args)||d.args.length!==2||![">=","<=",">","<"].includes(d.calc))return;const[t,e]=d.args;if(typeof e!="number"||!Number.isFinite(e))return;const i=c=>Number.isInteger(c)&&Number(c)>=1&&Number(c)<=ba,s=(t==null?void 0:t.calc)==="abs"&&((o=t.args)==null?void 0:o.length)===1?t.args[0]:null;if(d.calc==="<="&&e>=.001&&(s==null?void 0:s.calc)==="-"&&((n=s.args)==null?void 0:n.length)===2){const[c,p]=s.args;if((c==null?void 0:c.get)==="joint"&&i(c.index)&&Number.isFinite(p))return{type:"p_joint_at",fields:{J:c.index,TARGET:p,TOL:e}}}if((t==null?void 0:t.get)==="joint"&&i(t.index))return{type:"p_joint_test",fields:{J:t.index,OP:d.calc,TARGET:e}};if((t==null?void 0:t.get)==="ee"&&[1,2,3].includes(t.index))return{type:"p_tcp_test",fields:{AXIS:t.index,OP:d.calc,TARGET:e}};if((t==null?void 0:t.get)==="gripper"&&e>=0)return{type:"p_gripper_test",fields:{OP:d.calc,TARGET:e}};if((t==null?void 0:t.get)==="time"&&d.calc===">="&&e>=0)return{type:"p_time_test",fields:{TARGET:e}}}xo.register("piper_choose_condition",function(){const d=this;d.getField("VALUE").setValidator(t=>{var o;if(!s1.find(([,n])=>n===t))return t;const i=(o=d.outputConnection)==null?void 0:o.targetConnection,s=d.workspace;return!i||!(s instanceof Lo)||s.isFlyout||s.options.readOnly||queueMicrotask(()=>{d.isDisposed()||s.options.readOnly||i.targetBlock()!==d||Co(i,d,t)}),null})});const $A={...Object.fromEntries(s1.map(([,d,t])=>[d,{type:t}])),AND:{type:"logic_operation",fields:{OP:"AND"}},OR:{type:"logic_operation",fields:{OP:"OR"}},NOT:{type:"logic_negate"},COMPARE:{type:"logic_compare"},TRUE:{type:"logic_boolean",fields:{BOOL:"TRUE"}},FALSE:{type:"logic_boolean",fields:{BOOL:"FALSE"}}};function WA(){return[["换条件","MENU"],...s1.map(([d,t])=>[d,t]),["数值或文字比较","COMPARE"],["两个判断都成立","AND"],["任一判断成立","OR"],["判断不成立","NOT"],["恒为真","TRUE"],["恒为假","FALSE"],["清空此条件","CLEAR"]]}class KA extends Me{isSerializable(){return!1}}function sa(d){var t;if(!(!(d instanceof nr)||d.workspace.isFlyout||d.isInsertionMarker()))for(const e of d.inputList){const i=e.connection;if(!i||i.type!==Sa.INPUT_VALUE||!((t=i.getCheck())!=null&&t.includes("Boolean")))continue;const s="RESELECT_"+e.name,o=i.targetBlock(),n=d.getField(s);if(!o||o.isShadow()&&o.type==="p_input_boolean"){n&&e.removeField(s);continue}if(n)continue;const c=new KA(WA(),p=>{const l=i.targetBlock();return p==="MENU"||!l||!d.isEditable()||queueMicrotask(()=>{d.isDisposed()||!d.isEditable()||l.isDisposed()||i.targetBlock()!==l||Co(i,l,p)}),null});e.appendField(c,s)}}function Co(d,t,e){const i=t.workspace;if(!(i instanceof Lo)||i.options.readOnly)return;const s=$A[e];if(!s&&e!=="CLEAR")return;if((s==null?void 0:s.type)===t.type){for(const[n,c]of Object.entries(s.fields??{}))t.getFieldValue(n)!==c&&t.setFieldValue(c,n);return}const o=Xt.getGroup();o||Xt.setGroup(!0);try{if(t.isShadow()||t.dispose(!1),e==="CLEAR"){const n=d.targetBlock();(n==null?void 0:n.type)==="p_input_boolean"?n.setFieldValue("UNSET","VALUE"):d.setShadowState({type:"p_input_boolean",fields:{VALUE:"UNSET"}})}else{const n=b1.blocks.append(s,i,{recordUndo:!0});d.connect(n.outputConnection)||n.dispose(!1)}}finally{Xt.setGroup(o)}}const Ho={p_input_number:"输入数值",p_input_value:"输入值",p_input_list:"输入列表"};for(const[d,t]of Object.entries(Ho))N1([{type:d,message0:"%1",args0:[{type:"field_input",name:"VALUE",text:t}],output:d==="p_input_number"?"Number":d==="p_input_list"?"Array":null,colour:"#526370",tooltip:"点击输入，或把值积木拖到这里替换。"}]);N1([{type:"p_input_boolean",message0:"%1",colour:"#52617D",output:"Boolean",args0:[{type:"field_dropdown",name:"VALUE",options:[["选择或拖入判断","UNSET"],...s1.map(([d,t])=>[d,t]),["恒为真","TRUE"],["恒为假","FALSE"]]}],extensions:["piper_choose_condition"],tooltip:"选择一个机器人判断，或从“条件”拖入积木。"}]);function YA(d){var s,o;const t=String(d.getFieldValue("VALUE")),e=t.trim();if(d.type==="p_input_boolean"){if(e==="TRUE"||e==="FALSE")return e==="TRUE";throw new Error("请选择判断，例如“关节到达角度”，或从“条件”拖入判断积木。")}if(!e||e===Ho[d.type])throw new Error("还有未填写的参数。点击占位文字输入，或拖入相应类型的值积木。");if(d.type==="p_input_number"){const n=Number(e);if(!Number.isFinite(n))throw new Error("数字参数必须是有限数值："+t);return n}if(d.type==="p_input_list"){let n;try{n=JSON.parse(e)}catch{}if(!Array.isArray(n))throw new Error("列表请按 [1,2,3] 格式输入，或拖入列表积木。");return n.map(O1)}const i=(o=(s=d.outputConnection)==null?void 0:s.targetConnection)==null?void 0:o.getCheck();if(i!=null&&i.includes("String")&&i.includes("Array")){if(!e.startsWith("["))return t;const n=JSON.parse(e);if(!Array.isArray(n))throw new Error("列表请按 [1,2,3] 格式输入。");return n.map(O1)}try{return O1(JSON.parse(e))}catch{return t}}function O1(d){if(Array.isArray(d))return d.map(O1);if(typeof d=="string"||typeof d=="boolean"||typeof d=="number"&&Number.isFinite(d))return d;throw new Error("仅支持文字、数字、布尔值和列表。")}function eo(d){var t,e;for(const i of d.inputList){const s=i.connection;if(!s||s.type!==Sa.INPUT_VALUE)continue;const o=((t=s.getShadowState())==null?void 0:t.type)??((e=s.getShadowDom())==null?void 0:e.getAttribute("type")),n=s.getCheck();if(o&&s.targetBlock()){const p=JA[o];if(!p||!n||n.includes(p))continue}const c=Po(n);c&&s.setShadowState(c)}}const JA={math_number:"Number",p_input_number:"Number",logic_boolean:"Boolean",p_input_boolean:"Boolean",text:"String",p_input_list:"Array",p_pose_value:"Pose"};function Po(d){const t={Number:"p_input_number",Boolean:"p_input_boolean",Pose:"p_pose_value",String:"text",Array:"p_input_list"};return(d==null?void 0:d.length)===1?t[d[0]]?{type:t[d[0]]}:null:{type:"p_input_value"}}const ao=new Map;function QA(d){const t=ao.get(d);if(t)return t;const e={};Xt.disable();const i=new or;try{const s=i.newBlock(d);for(const o of s.inputList){const n=o.connection;if((n==null?void 0:n.type)!==Sa.INPUT_VALUE)continue;const c=Po(n.getCheck());c&&(e[o.name]={shadow:c})}}finally{i.dispose(),Xt.enable()}return ao.set(d,e),e}function tS(d){var i;function t(s){var o,n,c,p;if(s){for(const[l,u]of Object.entries(s.inputs??{})){const r=u.block;r&&!u.shadow&&["math_number","text","logic_boolean"].includes(r.type)&&Object.keys(r).every(f=>["type","fields","id"].includes(f))?(u.shadow={type:r.type,fields:r.fields},delete u.block):t(r),(o={controls_if:/^IF[0-9]+$/,controls_whileUntil:/^BOOL$/,p_wait_until:/^CONDITION$/,logic_operation:/^[AB]$/,logic_negate:/^BOOL$/}[s.type])!=null&&o.test(l)&&((n=u.shadow)==null?void 0:n.type)==="logic_boolean"&&(u.shadow={type:"p_input_boolean",fields:{VALUE:((c=u.shadow.fields)==null?void 0:c.BOOL)??"TRUE"}})}t((p=s.next)==null?void 0:p.block)}}const e=structuredClone(d);for(const s of((i=e.blocks)==null?void 0:i.blocks)??[])t(s);return e}var R1={exports:{}},eS=R1.exports,so;function aS(){return so||(so=1,(function(d,t){(function(e,i){d.exports=i()})(eS,function(){var e=e||{Msg:Object.create(null)};return e.Msg.ABORT_MOVE="Abort move",e.Msg.ADD_COMMENT="添加注释",e.Msg.ALT_KEY="Alt",e.Msg.CANNOT_DELETE_VARIABLE_PROCEDURE="不能删除变量“%1”，因为它是函数“%2”定义的一部分",e.Msg.CHANGE_VALUE_TITLE="更改值：",e.Msg.CHROME_OS="ChromeOS",e.Msg.CLEAN_UP="整理块",e.Msg.CLOSE="Close",e.Msg.COLLAPSED_WARNINGS_WARNING="已收起的信息块内包含警告。",e.Msg.COLLAPSE_ALL="折叠块",e.Msg.COLLAPSE_BLOCK="折叠块",e.Msg.COLOUR_BLEND_COLOUR1="颜色1",e.Msg.COLOUR_BLEND_COLOUR2="颜色2",e.Msg.COLOUR_BLEND_HELPURL="https://meyerweb.com/eric/tools/color-blend/#:::rgbp",e.Msg.COLOUR_BLEND_RATIO="比例",e.Msg.COLOUR_BLEND_TITLE="混合",e.Msg.COLOUR_BLEND_TOOLTIP="把两种颜色以一个给定的比例(0.0-1.0)进行混合。",e.Msg.COLOUR_PICKER_HELPURL="https://zh.wikipedia.org/wiki/颜色",e.Msg.COLOUR_PICKER_TOOLTIP="从调色板中选择一种颜色。",e.Msg.COLOUR_RANDOM_HELPURL="http://randomcolour.com",e.Msg.COLOUR_RANDOM_TITLE="随机颜色",e.Msg.COLOUR_RANDOM_TOOLTIP="随机选择一种颜色。",e.Msg.COLOUR_RGB_BLUE="蓝色",e.Msg.COLOUR_RGB_GREEN="绿色",e.Msg.COLOUR_RGB_HELPURL="https://www.december.com/html/spec/colorpercompact.html",e.Msg.COLOUR_RGB_RED="红色",e.Msg.COLOUR_RGB_TITLE="颜色",e.Msg.COLOUR_RGB_TOOLTIP="通过指定红色、绿色和蓝色的量创建一种颜色。所有的值必须在0和100之间。",e.Msg.COMMAND_KEY="⌘ Command",e.Msg.CONTROLS_FLOW_STATEMENTS_HELPURL="https://github.com/google/blockly/wiki/Loops#loop-termination-blocks",e.Msg.CONTROLS_FLOW_STATEMENTS_OPERATOR_BREAK="跳出循环",e.Msg.CONTROLS_FLOW_STATEMENTS_OPERATOR_CONTINUE="继续下一轮循环",e.Msg.CONTROLS_FLOW_STATEMENTS_TOOLTIP_BREAK="跳出包含它的循环。",e.Msg.CONTROLS_FLOW_STATEMENTS_TOOLTIP_CONTINUE="跳过本轮循环的剩余部分，并继进行续下一轮循环。",e.Msg.CONTROLS_FLOW_STATEMENTS_WARNING="警告：这个块只能在循环内使用。",e.Msg.CONTROLS_FOREACH_HELPURL="https://github.com/google/blockly/wiki/Loops#for-each",e.Msg.CONTROLS_FOREACH_TITLE="遍历列表 %2 里的每一项 %1",e.Msg.CONTROLS_FOREACH_TOOLTIP="遍历列表中的每一项，将变量“%1”设为所选项，并执行一些语句。",e.Msg.CONTROLS_FOR_HELPURL="https://github.com/google/blockly/wiki/Loops#count-with",e.Msg.CONTROLS_FOR_TITLE="变量 %1 从 %2 数到 %3 每次增加 %4",e.Msg.CONTROLS_FOR_TOOLTIP="让变量“%1”记录开始数到结束数之间指定间隔的值，并执行指定的块。",e.Msg.CONTROLS_IF_ELSEIF_TOOLTIP="在这个if语句块中增加一个条件。",e.Msg.CONTROLS_IF_ELSE_TOOLTIP="在这个if语句块中添加一个最终的，包括所有其余情况的条件。",e.Msg.CONTROLS_IF_HELPURL="https://github.com/google/blockly/wiki/IfElse",e.Msg.CONTROLS_IF_IF_TOOLTIP="增加、删除或重新排列各节来重新配置这个if语句块。",e.Msg.CONTROLS_IF_MSG_ELSE="否则",e.Msg.CONTROLS_IF_MSG_ELSEIF="否则如果",e.Msg.CONTROLS_IF_MSG_IF="如果",e.Msg.CONTROLS_IF_TOOLTIP_1="如果值为真，执行一些语句。",e.Msg.CONTROLS_IF_TOOLTIP_2="如果值为真，则执行第一块语句。否则，则执行第二块语句。",e.Msg.CONTROLS_IF_TOOLTIP_3="如果第一个值为真，则执行第一块的语句。否则，如果第二个值为真，则执行第二块的语句。",e.Msg.CONTROLS_IF_TOOLTIP_4="如果第一个值为真，则执行第一块对语句。否则，如果第二个值为真，则执行语句的第二块。如果没有值为真，则执行最后一块的语句。",e.Msg.CONTROLS_REPEAT_HELPURL="https://zh.wikipedia.org/wiki/For循环",e.Msg.CONTROLS_REPEAT_INPUT_DO="执行",e.Msg.CONTROLS_REPEAT_TITLE="重复 %1 次",e.Msg.CONTROLS_REPEAT_TOOLTIP="多次执行一些语句。",e.Msg.CONTROLS_WHILEUNTIL_HELPURL="https://github.com/google/blockly/wiki/Loops#repeat",e.Msg.CONTROLS_WHILEUNTIL_OPERATOR_UNTIL="重复直到条件满足",e.Msg.CONTROLS_WHILEUNTIL_OPERATOR_WHILE="当条件满足时重复",e.Msg.CONTROLS_WHILEUNTIL_TOOLTIP_UNTIL="只要值为假，就一直循环执行一些语句。",e.Msg.CONTROLS_WHILEUNTIL_TOOLTIP_WHILE="只要值为真，就一直循环执行一些语句。",e.Msg.CONTROL_KEY="Ctrl",e.Msg.COPY_SHORTCUT="Copy (%1)",e.Msg.CUT_SHORTCUT="Cut (%1)",e.Msg.DELETE_ALL_BLOCKS="删除所有 %1 个块吗？",e.Msg.DELETE_BLOCK="删除块",e.Msg.DELETE_KEY="Del",e.Msg.DELETE_SHORTCUT="Delete block (%1)",e.Msg.DELETE_VARIABLE="删除变量“%1”",e.Msg.DELETE_VARIABLE_CONFIRMATION="要删除对变量“%2”的%1个引用吗？",e.Msg.DELETE_X_BLOCKS="删除 %1 个块",e.Msg.DIALOG_CANCEL="取消",e.Msg.DIALOG_OK="确认",e.Msg.DISABLE_BLOCK="禁用块",e.Msg.DUPLICATE_BLOCK="复制",e.Msg.DUPLICATE_COMMENT="复制注释",e.Msg.EDIT_BLOCK_CONTENTS="Edit Block contents (%1)",e.Msg.ENABLE_BLOCK="启用块",e.Msg.EXPAND_ALL="展开块",e.Msg.EXPAND_BLOCK="展开块",e.Msg.EXTERNAL_INPUTS="外部输入",e.Msg.FINISH_MOVE="Finish move",e.Msg.HELP="帮助",e.Msg.HELP_PROMPT="Press %1 for help on keyboard controls",e.Msg.INLINE_INPUTS="单行输入",e.Msg.INSERT_BLOCK="Insert Block (%1)",e.Msg.LINUX="Linux",e.Msg.LISTS_CREATE_EMPTY_HELPURL="https://github.com/google/blockly/wiki/Lists#create-empty-list",e.Msg.LISTS_CREATE_EMPTY_TITLE="创建空列表",e.Msg.LISTS_CREATE_EMPTY_TOOLTIP="返回一个列表，长度为 0，不包含任何数据记录",e.Msg.LISTS_CREATE_WITH_CONTAINER_TITLE_ADD="列表",e.Msg.LISTS_CREATE_WITH_CONTAINER_TOOLTIP="增加、删除或重新排列各部分以此重新配置这个列表块。",e.Msg.LISTS_CREATE_WITH_HELPURL="https://github.com/google/blockly/wiki/Lists#create-list-with",e.Msg.LISTS_CREATE_WITH_INPUT_WITH="创建列表，内容：",e.Msg.LISTS_CREATE_WITH_ITEM_TOOLTIP="将一个项添加到列表中。",e.Msg.LISTS_CREATE_WITH_TOOLTIP="建立一个具有任意数量项目的列表。",e.Msg.LISTS_GET_INDEX_FIRST="第一项",e.Msg.LISTS_GET_INDEX_FROM_END="倒数第#项",e.Msg.LISTS_GET_INDEX_FROM_START="#",e.Msg.LISTS_GET_INDEX_GET="取得",e.Msg.LISTS_GET_INDEX_GET_REMOVE="取得并移除",e.Msg.LISTS_GET_INDEX_HELPURL="https://github.com/google/blockly/wiki/Lists#getting-items-from-a-list",e.Msg.LISTS_GET_INDEX_LAST="最后一项",e.Msg.LISTS_GET_INDEX_RANDOM="随机的一项",e.Msg.LISTS_GET_INDEX_REMOVE="移除",e.Msg.LISTS_GET_INDEX_TAIL="",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_FIRST="返回列表中的第一项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_FROM="返回在列表中的指定位置的项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_LAST="返回列表中的最后一项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_RANDOM="返回列表中的随机一项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_FIRST="移除并返回列表中的第一项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_FROM="移除并返回列表中的指定位置的项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_LAST="移除并返回列表中的最后一项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_RANDOM="移除并返回列表中的随机一项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_REMOVE_FIRST="移除列表中的第一项",e.Msg.LISTS_GET_INDEX_TOOLTIP_REMOVE_FROM="移除在列表中的指定位置的项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_REMOVE_LAST="移除列表中的最后一项",e.Msg.LISTS_GET_INDEX_TOOLTIP_REMOVE_RANDOM="删除列表中的随机一项。",e.Msg.LISTS_GET_SUBLIST_END_FROM_END="到倒数第#项",e.Msg.LISTS_GET_SUBLIST_END_FROM_START="到第#项",e.Msg.LISTS_GET_SUBLIST_END_LAST="到最后一项",e.Msg.LISTS_GET_SUBLIST_HELPURL="https://github.com/google/blockly/wiki/Lists#getting-a-sublist",e.Msg.LISTS_GET_SUBLIST_START_FIRST="获取子列表，从第一项",e.Msg.LISTS_GET_SUBLIST_START_FROM_END="获取子列表，从倒数第#项",e.Msg.LISTS_GET_SUBLIST_START_FROM_START="获取子列表，从第#项",e.Msg.LISTS_GET_SUBLIST_TAIL="",e.Msg.LISTS_GET_SUBLIST_TOOLTIP="复制列表中指定的部分。",e.Msg.LISTS_INDEX_FROM_END_TOOLTIP="%1是最后一项。",e.Msg.LISTS_INDEX_FROM_START_TOOLTIP="%1是第一项。",e.Msg.LISTS_INDEX_OF_FIRST="寻找第一次出现的项",e.Msg.LISTS_INDEX_OF_HELPURL="https://github.com/google/blockly/wiki/Lists#finding-items-in-a-list",e.Msg.LISTS_INDEX_OF_LAST="寻找最后一次出现的项",e.Msg.LISTS_INDEX_OF_TOOLTIP="返回在列表中的第一/最后一个匹配项的索引值。如果找不到项目则返回%1。",e.Msg.LISTS_INLIST="在列表中",e.Msg.LISTS_ISEMPTY_HELPURL="https://github.com/google/blockly/wiki/Lists#is-empty",e.Msg.LISTS_ISEMPTY_TITLE="%1是空的",e.Msg.LISTS_ISEMPTY_TOOLTIP="如果改列表为空，则返回真。",e.Msg.LISTS_LENGTH_HELPURL="https://github.com/google/blockly/wiki/Lists#length-of",e.Msg.LISTS_LENGTH_TITLE="%1的长度",e.Msg.LISTS_LENGTH_TOOLTIP="返回列表的长度。",e.Msg.LISTS_REPEAT_HELPURL="https://github.com/google/blockly/wiki/Lists#create-list-with",e.Msg.LISTS_REPEAT_TITLE="建立列表使用项 %1 重复 %2 次",e.Msg.LISTS_REPEAT_TOOLTIP="建立包含指定重复次数的值的列表。",e.Msg.LISTS_REVERSE_HELPURL="https://github.com/google/blockly/wiki/Lists#reversing-a-list",e.Msg.LISTS_REVERSE_MESSAGE0="倒转%1",e.Msg.LISTS_REVERSE_TOOLTIP="倒转一个列表，返回副本。",e.Msg.LISTS_SET_INDEX_HELPURL="https://github.com/google/blockly/wiki/Lists#in-list--set",e.Msg.LISTS_SET_INDEX_INPUT_TO="值为",e.Msg.LISTS_SET_INDEX_INSERT="插入在",e.Msg.LISTS_SET_INDEX_SET="设置",e.Msg.LISTS_SET_INDEX_TOOLTIP_INSERT_FIRST="在列表的起始处添加该项。",e.Msg.LISTS_SET_INDEX_TOOLTIP_INSERT_FROM="在列表中指定位置插入项。",e.Msg.LISTS_SET_INDEX_TOOLTIP_INSERT_LAST="在列表的末尾处添加该项。",e.Msg.LISTS_SET_INDEX_TOOLTIP_INSERT_RANDOM="在列表的随机位置插入该项。",e.Msg.LISTS_SET_INDEX_TOOLTIP_SET_FIRST="设置列表中的第一项。",e.Msg.LISTS_SET_INDEX_TOOLTIP_SET_FROM="设置在列表中指定位置的项。",e.Msg.LISTS_SET_INDEX_TOOLTIP_SET_LAST="设置列表中的最后一项。",e.Msg.LISTS_SET_INDEX_TOOLTIP_SET_RANDOM="设置列表中的随机一项。",e.Msg.LISTS_SORT_HELPURL="https://github.com/google/blockly/wiki/Lists#sorting-a-list",e.Msg.LISTS_SORT_ORDER_ASCENDING="升序",e.Msg.LISTS_SORT_ORDER_DESCENDING="降序",e.Msg.LISTS_SORT_TITLE="排序%1 %2 %3",e.Msg.LISTS_SORT_TOOLTIP="排序一个列表，返回副本。",e.Msg.LISTS_SORT_TYPE_IGNORECASE="按字母（忽略大小写）",e.Msg.LISTS_SORT_TYPE_NUMERIC="按数字",e.Msg.LISTS_SORT_TYPE_TEXT="按字母",e.Msg.LISTS_SPLIT_HELPURL="https://github.com/google/blockly/wiki/Lists#splitting-strings-and-joining-lists",e.Msg.LISTS_SPLIT_LIST_FROM_TEXT="从文本制作列表",e.Msg.LISTS_SPLIT_TEXT_FROM_LIST="将列表合并为文本",e.Msg.LISTS_SPLIT_TOOLTIP_JOIN="加入文本列表至一个文本，由分隔符分隔。",e.Msg.LISTS_SPLIT_TOOLTIP_SPLIT="将文本按指定的分隔符拆分为文本组成的列表。",e.Msg.LISTS_SPLIT_WITH_DELIMITER="分隔符：",e.Msg.LOGIC_BOOLEAN_FALSE="false",e.Msg.LOGIC_BOOLEAN_HELPURL="https://github.com/google/blockly/wiki/Logic#values",e.Msg.LOGIC_BOOLEAN_TOOLTIP="返回 true 或 false。",e.Msg.LOGIC_BOOLEAN_TRUE="true",e.Msg.LOGIC_COMPARE_HELPURL="https://zh.wikipedia.org/wiki/不等",e.Msg.LOGIC_COMPARE_TOOLTIP_EQ="如果两个输入结果相等，则返回真。",e.Msg.LOGIC_COMPARE_TOOLTIP_GT="如果第一个输入结果比第二个大，则返回真。",e.Msg.LOGIC_COMPARE_TOOLTIP_GTE="如果第一个输入结果大于或等于第二个输入结果，则返回真。",e.Msg.LOGIC_COMPARE_TOOLTIP_LT="如果第一个输入结果比第二个小，则返回真。",e.Msg.LOGIC_COMPARE_TOOLTIP_LTE="如果第一个输入结果小于或等于第二个输入结果，则返回真。",e.Msg.LOGIC_COMPARE_TOOLTIP_NEQ="如果两个输入结果不相等，则返回真。",e.Msg.LOGIC_NEGATE_HELPURL="https://github.com/google/blockly/wiki/Logic#not",e.Msg.LOGIC_NEGATE_TITLE="非 %1",e.Msg.LOGIC_NEGATE_TOOLTIP="如果输入结果为false，则返回true；如果输入结果为true，则返回false。",e.Msg.LOGIC_NULL="空",e.Msg.LOGIC_NULL_HELPURL="https://en.wikipedia.org/wiki/Nullable_type",e.Msg.LOGIC_NULL_TOOLTIP="返回空值。",e.Msg.LOGIC_OPERATION_AND="并且",e.Msg.LOGIC_OPERATION_HELPURL="https://github.com/google/blockly/wiki/Logic#logical-operations",e.Msg.LOGIC_OPERATION_OR="或",e.Msg.LOGIC_OPERATION_TOOLTIP_AND="如果两个输入结果都为真，则返回真。",e.Msg.LOGIC_OPERATION_TOOLTIP_OR="如果至少有一个输入结果为真，则返回真。",e.Msg.LOGIC_TERNARY_CONDITION="断言",e.Msg.LOGIC_TERNARY_HELPURL="https://zh.wikipedia.org/wiki/条件运算符%3F:",e.Msg.LOGIC_TERNARY_IF_FALSE="如果为 false",e.Msg.LOGIC_TERNARY_IF_TRUE="如果为 true",e.Msg.LOGIC_TERNARY_TOOLTIP="检查“断言”里的条件语句。如果条件为真，则返回“如果为真”的值，否则，则返回“如果为假”的值。",e.Msg.MAC_OS="macOS",e.Msg.MATH_ADDITION_SYMBOL="+",e.Msg.MATH_ARITHMETIC_HELPURL="https://zh.wikipedia.org/wiki/算术",e.Msg.MATH_ARITHMETIC_TOOLTIP_ADD="返回两个数的和。",e.Msg.MATH_ARITHMETIC_TOOLTIP_DIVIDE="返回两个数的商。",e.Msg.MATH_ARITHMETIC_TOOLTIP_MINUS="返回两个数的差。",e.Msg.MATH_ARITHMETIC_TOOLTIP_MULTIPLY="返回两个数的积。",e.Msg.MATH_ARITHMETIC_TOOLTIP_POWER="返回第一个数的第二个数次幂。",e.Msg.MATH_ATAN2_HELPURL="https://zh.wikipedia.org/wiki/反正切2",e.Msg.MATH_ATAN2_TITLE="点(x:%1,y:%2)的方位角",e.Msg.MATH_ATAN2_TOOLTIP="返回点（X，Y）的反正切值，范围为-180到180度。",e.Msg.MATH_CHANGE_HELPURL="https://zh.wikipedia.org/wiki/加法",e.Msg.MATH_CHANGE_TITLE="给 %1 加 %2",e.Msg.MATH_CHANGE_TOOLTIP="把数加到变量“%1”。",e.Msg.MATH_CONSTANT_HELPURL="https://zh.wikipedia.org/wiki/数学常数",e.Msg.MATH_CONSTANT_TOOLTIP="返回一个以下常见常数：π (3.141…)、e (2.718…)、φ (1.618…)、根号2 (1.414…)、根号½ (0.707…)或∞ (无穷)。",e.Msg.MATH_CONSTRAIN_HELPURL="https://en.wikipedia.org/wiki/Clamping_(graphics)",e.Msg.MATH_CONSTRAIN_TITLE="将 %1 限制在 最低 %2 到最高 %3 之间",e.Msg.MATH_CONSTRAIN_TOOLTIP="把一个数限制在指定的极限（含）之间。",e.Msg.MATH_DIVISION_SYMBOL="÷",e.Msg.MATH_IS_DIVISIBLE_BY="可整除被",e.Msg.MATH_IS_EVEN="是偶数",e.Msg.MATH_IS_NEGATIVE="是负数",e.Msg.MATH_IS_ODD="是奇数",e.Msg.MATH_IS_POSITIVE="是正数",e.Msg.MATH_IS_PRIME="是质数",e.Msg.MATH_IS_TOOLTIP="检查一个数是否是偶数、奇数、质数、整数、正数、负数，或者是否能被某数整除。返回真或假。",e.Msg.MATH_IS_WHOLE="是整数",e.Msg.MATH_MODULO_HELPURL="https://zh.wikipedia.org/wiki/模除",e.Msg.MATH_MODULO_TITLE="%1 ÷ %2 的余数",e.Msg.MATH_MODULO_TOOLTIP="返回两个数相除的余数。",e.Msg.MATH_MULTIPLICATION_SYMBOL="×",e.Msg.MATH_NUMBER_HELPURL="https://zh.wikipedia.org/wiki/数",e.Msg.MATH_NUMBER_TOOLTIP="一个数。",e.Msg.MATH_ONLIST_HELPURL="",e.Msg.MATH_ONLIST_OPERATOR_AVERAGE="列表的平均",e.Msg.MATH_ONLIST_OPERATOR_MAX="列表的最大数",e.Msg.MATH_ONLIST_OPERATOR_MEDIAN="列表的中位数",e.Msg.MATH_ONLIST_OPERATOR_MIN="列表的最小数",e.Msg.MATH_ONLIST_OPERATOR_MODE="列表的众数",e.Msg.MATH_ONLIST_OPERATOR_RANDOM="列表的随机项",e.Msg.MATH_ONLIST_OPERATOR_STD_DEV="列表的标准差",e.Msg.MATH_ONLIST_OPERATOR_SUM="列表的和",e.Msg.MATH_ONLIST_TOOLTIP_AVERAGE="返回列表内数值的平均（算术平均）。",e.Msg.MATH_ONLIST_TOOLTIP_MAX="返回列表内的最大数。",e.Msg.MATH_ONLIST_TOOLTIP_MEDIAN="返回列表内数的中位数。",e.Msg.MATH_ONLIST_TOOLTIP_MIN="返回列表内的最小数。",e.Msg.MATH_ONLIST_TOOLTIP_MODE="返回列表中的出现次数最多的项的列表。",e.Msg.MATH_ONLIST_TOOLTIP_RANDOM="返回列表内的一个随机元素。",e.Msg.MATH_ONLIST_TOOLTIP_STD_DEV="返回列表的标准差。",e.Msg.MATH_ONLIST_TOOLTIP_SUM="返回列表内的所有数的和。",e.Msg.MATH_POWER_SYMBOL="^",e.Msg.MATH_RANDOM_FLOAT_HELPURL="https://zh.wikipedia.org/wiki/随机数生成器",e.Msg.MATH_RANDOM_FLOAT_TITLE_RANDOM="随机小数",e.Msg.MATH_RANDOM_FLOAT_TOOLTIP="返回一个从0.0（含）到1.0（不含）之间的随机数。",e.Msg.MATH_RANDOM_INT_HELPURL="https://zh.wikipedia.org/wiki/随机数生成器",e.Msg.MATH_RANDOM_INT_TITLE="从 %1 到 %2 范围内的随机整数",e.Msg.MATH_RANDOM_INT_TOOLTIP="返回两个指定的极限（含）之间的随机整数。",e.Msg.MATH_ROUND_HELPURL="https://zh.wikipedia.org/wiki/数值修约",e.Msg.MATH_ROUND_OPERATOR_ROUND="四舍五入",e.Msg.MATH_ROUND_OPERATOR_ROUNDDOWN="向下舍入",e.Msg.MATH_ROUND_OPERATOR_ROUNDUP="向上舍入",e.Msg.MATH_ROUND_TOOLTIP="数向上或向下取整。",e.Msg.MATH_SINGLE_HELPURL="https://zh.wikipedia.org/wiki/平方根",e.Msg.MATH_SINGLE_OP_ABSOLUTE="绝对值",e.Msg.MATH_SINGLE_OP_ROOT="平方根",e.Msg.MATH_SINGLE_TOOLTIP_ABS="返回一个数的绝对值。",e.Msg.MATH_SINGLE_TOOLTIP_EXP="返回e的一个数次幂。",e.Msg.MATH_SINGLE_TOOLTIP_LN="返回一个数的自然对数。",e.Msg.MATH_SINGLE_TOOLTIP_LOG10="返回一个数的以10为底的对数。",e.Msg.MATH_SINGLE_TOOLTIP_NEG="返回一个数的相反数。",e.Msg.MATH_SINGLE_TOOLTIP_POW10="返回10的一个数次幂。",e.Msg.MATH_SINGLE_TOOLTIP_ROOT="返回一个数的平方根。",e.Msg.MATH_SUBTRACTION_SYMBOL="-",e.Msg.MATH_TRIG_ACOS="反余弦",e.Msg.MATH_TRIG_ASIN="反正弦",e.Msg.MATH_TRIG_ATAN="反正切",e.Msg.MATH_TRIG_COS="余弦",e.Msg.MATH_TRIG_HELPURL="https://zh.wikipedia.org/wiki/三角函数",e.Msg.MATH_TRIG_SIN="正弦",e.Msg.MATH_TRIG_TAN="正切",e.Msg.MATH_TRIG_TOOLTIP_ACOS="返回一个数的反余弦。",e.Msg.MATH_TRIG_TOOLTIP_ASIN="返回一个数的反正弦。",e.Msg.MATH_TRIG_TOOLTIP_ATAN="返回一个数的反正切。",e.Msg.MATH_TRIG_TOOLTIP_COS="返回角度（非弧度）的余弦。",e.Msg.MATH_TRIG_TOOLTIP_SIN="返回角度（非弧度）的正弦。",e.Msg.MATH_TRIG_TOOLTIP_TAN="返回角度（非弧度）的正切。",e.Msg.MOVE_BLOCK="Move Block (%1)",e.Msg.MOVE_DOWN_CONSTRAINED="Move down constrained",e.Msg.MOVE_DOWN_UNCONSTRAINED="Move down, unconstrained",e.Msg.MOVE_LEFT_CONSTRAINED="Move left, constrained",e.Msg.MOVE_LEFT_UNCONSTRAINED="Move left, unconstrained",e.Msg.MOVE_RIGHT_CONSTRAINED="Move right constrained",e.Msg.MOVE_RIGHT_UNCONSTRAINED="Move right, unconstrained",e.Msg.MOVE_UP_CONSTRAINED="Move up, constrained",e.Msg.MOVE_UP_UNCONSTRAINED="Move up unconstrained",e.Msg.NEW_COLOUR_VARIABLE="创建颜色变量...",e.Msg.NEW_NUMBER_VARIABLE="创建数变量...",e.Msg.NEW_STRING_VARIABLE="创建字符串变量...",e.Msg.NEW_VARIABLE="创建变量...",e.Msg.NEW_VARIABLE_TITLE="新变量的名称：",e.Msg.NEW_VARIABLE_TYPE_TITLE="新变量的类型：",e.Msg.OPTION_KEY="⌥ Option",e.Msg.ORDINAL_NUMBER_SUFFIX="",e.Msg.PASTE_SHORTCUT="Paste (%1)",e.Msg.PROCEDURES_ALLOW_STATEMENTS="允许声明",e.Msg.PROCEDURES_BEFORE_PARAMS="与：",e.Msg.PROCEDURES_CALLNORETURN_HELPURL="https://zh.wikipedia.org/wiki/子程序",e.Msg.PROCEDURES_CALLNORETURN_TOOLTIP="运行用户定义的函数“%1”。",e.Msg.PROCEDURES_CALLRETURN_HELPURL="https://zh.wikipedia.org/wiki/子程序",e.Msg.PROCEDURES_CALLRETURN_TOOLTIP="运行用户定义的函数“%1”，并使用它的输出值。",e.Msg.PROCEDURES_CALL_BEFORE_PARAMS="与：",e.Msg.PROCEDURES_CALL_DISABLED_DEF_WARNING="无法运行用户定义函数'%1'，因为定义块已被禁用。",e.Msg.PROCEDURES_CREATE_DO="创建“%1”",e.Msg.PROCEDURES_DEFNORETURN_COMMENT="描述该功能...",e.Msg.PROCEDURES_DEFNORETURN_DO="",e.Msg.PROCEDURES_DEFNORETURN_HELPURL="https://zh.wikipedia.org/wiki/子程序",e.Msg.PROCEDURES_DEFNORETURN_PROCEDURE="做点什么",e.Msg.PROCEDURES_DEFNORETURN_TITLE="至",e.Msg.PROCEDURES_DEFNORETURN_TOOLTIP="创建没有输出值的函数。",e.Msg.PROCEDURES_DEFRETURN_HELPURL="https://zh.wikipedia.org/wiki/子程序",e.Msg.PROCEDURES_DEFRETURN_RETURN="返回",e.Msg.PROCEDURES_DEFRETURN_TOOLTIP="创建有输出值的函数。",e.Msg.PROCEDURES_DEF_DUPLICATE_WARNING="警告：此函数具有重复参数。",e.Msg.PROCEDURES_HIGHLIGHT_DEF="突出显示函数定义",e.Msg.PROCEDURES_IFRETURN_HELPURL="https://c2.com/cgi/wiki?GuardClause",e.Msg.PROCEDURES_IFRETURN_TOOLTIP="如果值为真，则返回第二个值。",e.Msg.PROCEDURES_IFRETURN_WARNING="警告：这个块只能在函数内部使用。",e.Msg.PROCEDURES_MUTATORARG_TITLE="输入名称：",e.Msg.PROCEDURES_MUTATORARG_TOOLTIP="添加函数输入。",e.Msg.PROCEDURES_MUTATORCONTAINER_TITLE="输入",e.Msg.PROCEDURES_MUTATORCONTAINER_TOOLTIP="添加、移除或重新排此函数的输入。",e.Msg.REDO="重做",e.Msg.REMOVE_COMMENT="删除注释",e.Msg.RENAME_VARIABLE="重命名变量...",e.Msg.RENAME_VARIABLE_TITLE="将所有“%1”变量重命名为:",e.Msg.SHORTCUTS_CODE_NAVIGATION="Code navigation",e.Msg.SHORTCUTS_EDITING="Editing",e.Msg.SHORTCUTS_GENERAL="General",e.Msg.START_MOVE="Start move",e.Msg.TEXT_APPEND_HELPURL="https://github.com/google/blockly/wiki/Text#text-modification",e.Msg.TEXT_APPEND_TITLE="在%1之后加上文本%2",e.Msg.TEXT_APPEND_TOOLTIP="将一些文本追加到变量“%1”里。",e.Msg.TEXT_CHANGECASE_HELPURL="https://github.com/google/blockly/wiki/Text#adjusting-text-case",e.Msg.TEXT_CHANGECASE_OPERATOR_LOWERCASE="转为小写",e.Msg.TEXT_CHANGECASE_OPERATOR_TITLECASE="转为首字母大写",e.Msg.TEXT_CHANGECASE_OPERATOR_UPPERCASE="转为大写",e.Msg.TEXT_CHANGECASE_TOOLTIP="用不同的大小写模式复制并返回这段文字。",e.Msg.TEXT_CHARAT_FIRST="获取第一个字符",e.Msg.TEXT_CHARAT_FROM_END="获取倒数第#个字符",e.Msg.TEXT_CHARAT_FROM_START="获取第#个字符",e.Msg.TEXT_CHARAT_HELPURL="https://github.com/google/blockly/wiki/Text#extracting-text",e.Msg.TEXT_CHARAT_LAST="获取最后一个字符",e.Msg.TEXT_CHARAT_RANDOM="获取随机一个字符",e.Msg.TEXT_CHARAT_TAIL="",e.Msg.TEXT_CHARAT_TITLE="在文本%1 里 %2",e.Msg.TEXT_CHARAT_TOOLTIP="返回位于指定位置的字符。",e.Msg.TEXT_COUNT_HELPURL="https://github.com/google/blockly/wiki/Text#counting-substrings",e.Msg.TEXT_COUNT_MESSAGE0="计算%1在%2里出现的次数",e.Msg.TEXT_COUNT_TOOLTIP="计算在一段文本中，某个部分文本重复出现了多少次。",e.Msg.TEXT_CREATE_JOIN_ITEM_TOOLTIP="将一个项添加到文本中。",e.Msg.TEXT_CREATE_JOIN_TITLE_JOIN="拼接",e.Msg.TEXT_CREATE_JOIN_TOOLTIP="添加、移除或重新排列各节来重新配置这个文本块。",e.Msg.TEXT_GET_SUBSTRING_END_FROM_END="到倒数第#个字符",e.Msg.TEXT_GET_SUBSTRING_END_FROM_START="到第#个字符",e.Msg.TEXT_GET_SUBSTRING_END_LAST="到最后一个字符",e.Msg.TEXT_GET_SUBSTRING_HELPURL="https://github.com/google/blockly/wiki/Text#extracting-a-region-of-text",e.Msg.TEXT_GET_SUBSTRING_INPUT_IN_TEXT="从文本",e.Msg.TEXT_GET_SUBSTRING_START_FIRST="获取子串，从第一个字符",e.Msg.TEXT_GET_SUBSTRING_START_FROM_END="获取子串，从倒数第#个字符",e.Msg.TEXT_GET_SUBSTRING_START_FROM_START="获取子串，从第#个字符",e.Msg.TEXT_GET_SUBSTRING_TAIL="",e.Msg.TEXT_GET_SUBSTRING_TOOLTIP="返回文本中指定的一部分。",e.Msg.TEXT_INDEXOF_HELPURL="https://github.com/google/blockly/wiki/Text#finding-text",e.Msg.TEXT_INDEXOF_OPERATOR_FIRST="寻找第一次出现的文本",e.Msg.TEXT_INDEXOF_OPERATOR_LAST="寻找最后一次出现的文本",e.Msg.TEXT_INDEXOF_TITLE="在文本 %1 里 %2 %3",e.Msg.TEXT_INDEXOF_TOOLTIP="返回第一个文本段在第二个文本段中的第一/最后一个匹配项的起始位置。如果未找到，则返回%1。",e.Msg.TEXT_ISEMPTY_HELPURL="https://github.com/google/blockly/wiki/Text#checking-for-empty-text",e.Msg.TEXT_ISEMPTY_TITLE="%1是空的",e.Msg.TEXT_ISEMPTY_TOOLTIP="如果给定的文本为空，则返回真。",e.Msg.TEXT_JOIN_HELPURL="https://github.com/google/blockly/wiki/Text#text-creation",e.Msg.TEXT_JOIN_TITLE_CREATEWITH="创建文本，内容：",e.Msg.TEXT_JOIN_TOOLTIP="通过串起任意数量的项以建立一段文本。",e.Msg.TEXT_LENGTH_HELPURL="https://github.com/google/blockly/wiki/Text#text-modification",e.Msg.TEXT_LENGTH_TITLE="%1的长度",e.Msg.TEXT_LENGTH_TOOLTIP="返回给定文本的字母数（包括空格）。",e.Msg.TEXT_PRINT_HELPURL="https://github.com/google/blockly/wiki/Text#printing-text",e.Msg.TEXT_PRINT_TITLE="输出%1",e.Msg.TEXT_PRINT_TOOLTIP="打印指定的文字、数或其他值。",e.Msg.TEXT_PROMPT_HELPURL="https://github.com/google/blockly/wiki/Text#getting-input-from-the-user",e.Msg.TEXT_PROMPT_TOOLTIP_NUMBER="提示用户输入一个数。",e.Msg.TEXT_PROMPT_TOOLTIP_TEXT="要求用户输入一些文本。",e.Msg.TEXT_PROMPT_TYPE_NUMBER="提示输入数并显示消息",e.Msg.TEXT_PROMPT_TYPE_TEXT="要求输入文本，并显示提示消息",e.Msg.TEXT_REPLACE_HELPURL="https://github.com/google/blockly/wiki/Text#replacing-substrings",e.Msg.TEXT_REPLACE_MESSAGE0="把%3中的%1替换为%2",e.Msg.TEXT_REPLACE_TOOLTIP="在一段文本中，将出现过的某部分文本都替换掉。",e.Msg.TEXT_REVERSE_HELPURL="https://github.com/google/blockly/wiki/Text#reversing-text",e.Msg.TEXT_REVERSE_MESSAGE0="倒转文本%1",e.Msg.TEXT_REVERSE_TOOLTIP="将文本中各个字符的顺序倒转。",e.Msg.TEXT_TEXT_HELPURL="https://zh.wikipedia.org/wiki/字符串",e.Msg.TEXT_TEXT_TOOLTIP="一个字、词或一行文本。",e.Msg.TEXT_TRIM_HELPURL="https://github.com/google/blockly/wiki/Text#trimming-removing-spaces",e.Msg.TEXT_TRIM_OPERATOR_BOTH="消除其两侧的空格",e.Msg.TEXT_TRIM_OPERATOR_LEFT="消除其左侧的空格",e.Msg.TEXT_TRIM_OPERATOR_RIGHT="消除其右侧的空格",e.Msg.TEXT_TRIM_TOOLTIP="从某一端或同时从两端删除多余的空白，并返回这段文字的一个副本。",e.Msg.TODAY="今天",e.Msg.UNDO="撤销",e.Msg.UNKNOWN="Unknown",e.Msg.UNNAMED_KEY="未命名",e.Msg.VARIABLES_DEFAULT_NAME="项目",e.Msg.VARIABLES_GET_CREATE_SET="创建“设定%1”",e.Msg.VARIABLES_GET_HELPURL="https://github.com/google/blockly/wiki/Variables#get",e.Msg.VARIABLES_GET_TOOLTIP="返回此变量的值。",e.Msg.VARIABLES_SET="赋值 %1 为 %2",e.Msg.VARIABLES_SET_CREATE_GET="创建“获得%1”",e.Msg.VARIABLES_SET_HELPURL="https://github.com/google/blockly/wiki/Variables#set",e.Msg.VARIABLES_SET_TOOLTIP="设置此变量，以使它和输入值相等。",e.Msg.VARIABLE_ALREADY_EXISTS="名字叫“%1”的变量已经存在了。",e.Msg.VARIABLE_ALREADY_EXISTS_FOR_ANOTHER_TYPE="名字叫“%1”的变量已经有了另一个类型：“%2”。",e.Msg.VARIABLE_ALREADY_EXISTS_FOR_A_PARAMETER="名为“%1”的变量已经作为参数存在于流程“%2”中。",e.Msg.WINDOWS="Windows",e.Msg.WORKSPACE_ARIA_LABEL="Blockly工作区",e.Msg.WORKSPACE_COMMENT_DEFAULT_TEXT="说点什么...",e.Msg.CONTROLS_FOREACH_INPUT_DO=e.Msg.CONTROLS_REPEAT_INPUT_DO,e.Msg.CONTROLS_FOR_INPUT_DO=e.Msg.CONTROLS_REPEAT_INPUT_DO,e.Msg.CONTROLS_IF_ELSEIF_TITLE_ELSEIF=e.Msg.CONTROLS_IF_MSG_ELSEIF,e.Msg.CONTROLS_IF_ELSE_TITLE_ELSE=e.Msg.CONTROLS_IF_MSG_ELSE,e.Msg.CONTROLS_IF_IF_TITLE_IF=e.Msg.CONTROLS_IF_MSG_IF,e.Msg.CONTROLS_IF_MSG_THEN=e.Msg.CONTROLS_REPEAT_INPUT_DO,e.Msg.CONTROLS_WHILEUNTIL_INPUT_DO=e.Msg.CONTROLS_REPEAT_INPUT_DO,e.Msg.LISTS_CREATE_WITH_ITEM_TITLE=e.Msg.VARIABLES_DEFAULT_NAME,e.Msg.LISTS_GET_INDEX_HELPURL=e.Msg.LISTS_INDEX_OF_HELPURL,e.Msg.LISTS_GET_INDEX_INPUT_IN_LIST=e.Msg.LISTS_INLIST,e.Msg.LISTS_GET_SUBLIST_INPUT_IN_LIST=e.Msg.LISTS_INLIST,e.Msg.LISTS_INDEX_OF_INPUT_IN_LIST=e.Msg.LISTS_INLIST,e.Msg.LISTS_SET_INDEX_INPUT_IN_LIST=e.Msg.LISTS_INLIST,e.Msg.MATH_CHANGE_TITLE_ITEM=e.Msg.VARIABLES_DEFAULT_NAME,e.Msg.PROCEDURES_DEFRETURN_COMMENT=e.Msg.PROCEDURES_DEFNORETURN_COMMENT,e.Msg.PROCEDURES_DEFRETURN_DO=e.Msg.PROCEDURES_DEFNORETURN_DO,e.Msg.PROCEDURES_DEFRETURN_PROCEDURE=e.Msg.PROCEDURES_DEFNORETURN_PROCEDURE,e.Msg.PROCEDURES_DEFRETURN_TITLE=e.Msg.PROCEDURES_DEFNORETURN_TITLE,e.Msg.TEXT_APPEND_VARIABLE=e.Msg.VARIABLES_DEFAULT_NAME,e.Msg.TEXT_CREATE_JOIN_ITEM_TITLE_ITEM=e.Msg.VARIABLES_DEFAULT_NAME,e.Msg.MATH_HUE="230",e.Msg.LOOPS_HUE="120",e.Msg.LISTS_HUE="260",e.Msg.LOGIC_HUE="210",e.Msg.VARIABLES_HUE="330",e.Msg.TEXTS_HUE="160",e.Msg.PROCEDURES_HUE="290",e.Msg.COLOUR_HUE="20",e.Msg.VARIABLES_DYNAMIC_HUE="310",e.Msg})})(R1)),R1.exports}var sS=aS();const iS=Eo(sS),{LOGIC_HUE:nS,LOOPS_HUE:oS,MATH_HUE:rS,TEXTS_HUE:hS,LISTS_HUE:cS,COLOUR_HUE:dS,VARIABLES_HUE:lS,VARIABLES_DYNAMIC_HUE:pS,PROCEDURES_HUE:uS,VARIABLES_DEFAULT_NAME:gS,UNNAMED_KEY:MS,TODAY:vS,DUPLICATE_BLOCK:mS,ADD_COMMENT:fS,REMOVE_COMMENT:_S,DUPLICATE_COMMENT:TS,EXTERNAL_INPUTS:yS,INLINE_INPUTS:ES,DELETE_BLOCK:xS,DELETE_X_BLOCKS:LS,DELETE_ALL_BLOCKS:AS,CLEAN_UP:SS,CLOSE:wS,COLLAPSE_BLOCK:bS,COLLAPSE_ALL:OS,EXPAND_BLOCK:RS,EXPAND_ALL:IS,DISABLE_BLOCK:CS,ENABLE_BLOCK:HS,HELP:PS,UNDO:kS,REDO:NS,CHANGE_VALUE_TITLE:DS,RENAME_VARIABLE:VS,RENAME_VARIABLE_TITLE:US,NEW_VARIABLE:FS,NEW_STRING_VARIABLE:BS,NEW_NUMBER_VARIABLE:jS,NEW_COLOUR_VARIABLE:GS,NEW_VARIABLE_TYPE_TITLE:qS,NEW_VARIABLE_TITLE:zS,VARIABLE_ALREADY_EXISTS:XS,VARIABLE_ALREADY_EXISTS_FOR_ANOTHER_TYPE:ZS,VARIABLE_ALREADY_EXISTS_FOR_A_PARAMETER:$S,DELETE_VARIABLE_CONFIRMATION:WS,CANNOT_DELETE_VARIABLE_PROCEDURE:KS,DELETE_VARIABLE:YS,COLOUR_PICKER_HELPURL:JS,COLOUR_PICKER_TOOLTIP:QS,COLOUR_RANDOM_HELPURL:tw,COLOUR_RANDOM_TITLE:ew,COLOUR_RANDOM_TOOLTIP:aw,COLOUR_RGB_HELPURL:sw,COLOUR_RGB_TITLE:iw,COLOUR_RGB_RED:nw,COLOUR_RGB_GREEN:ow,COLOUR_RGB_BLUE:rw,COLOUR_RGB_TOOLTIP:hw,COLOUR_BLEND_HELPURL:cw,COLOUR_BLEND_TITLE:dw,COLOUR_BLEND_COLOUR1:lw,COLOUR_BLEND_COLOUR2:pw,COLOUR_BLEND_RATIO:uw,COLOUR_BLEND_TOOLTIP:gw,CONTROLS_REPEAT_HELPURL:Mw,CONTROLS_REPEAT_TITLE:vw,CONTROLS_REPEAT_INPUT_DO:mw,CONTROLS_REPEAT_TOOLTIP:fw,CONTROLS_WHILEUNTIL_HELPURL:_w,CONTROLS_WHILEUNTIL_INPUT_DO:Tw,CONTROLS_WHILEUNTIL_OPERATOR_WHILE:yw,CONTROLS_WHILEUNTIL_OPERATOR_UNTIL:Ew,CONTROLS_WHILEUNTIL_TOOLTIP_WHILE:xw,CONTROLS_WHILEUNTIL_TOOLTIP_UNTIL:Lw,CONTROLS_FOR_HELPURL:Aw,CONTROLS_FOR_TOOLTIP:Sw,CONTROLS_FOR_TITLE:ww,CONTROLS_FOR_INPUT_DO:bw,CONTROLS_FOREACH_HELPURL:Ow,CONTROLS_FOREACH_TITLE:Rw,CONTROLS_FOREACH_INPUT_DO:Iw,CONTROLS_FOREACH_TOOLTIP:Cw,CONTROLS_FLOW_STATEMENTS_HELPURL:Hw,CONTROLS_FLOW_STATEMENTS_OPERATOR_BREAK:Pw,CONTROLS_FLOW_STATEMENTS_OPERATOR_CONTINUE:kw,CONTROLS_FLOW_STATEMENTS_TOOLTIP_BREAK:Nw,CONTROLS_FLOW_STATEMENTS_TOOLTIP_CONTINUE:Dw,CONTROLS_FLOW_STATEMENTS_WARNING:Vw,CONTROLS_IF_HELPURL:Uw,CONTROLS_IF_TOOLTIP_1:Fw,CONTROLS_IF_TOOLTIP_2:Bw,CONTROLS_IF_TOOLTIP_3:jw,CONTROLS_IF_TOOLTIP_4:Gw,CONTROLS_IF_MSG_IF:qw,CONTROLS_IF_MSG_ELSEIF:zw,CONTROLS_IF_MSG_ELSE:Xw,CONTROLS_IF_MSG_THEN:Zw,CONTROLS_IF_IF_TITLE_IF:$w,CONTROLS_IF_IF_TOOLTIP:Ww,CONTROLS_IF_ELSEIF_TITLE_ELSEIF:Kw,CONTROLS_IF_ELSEIF_TOOLTIP:Yw,CONTROLS_IF_ELSE_TITLE_ELSE:Jw,CONTROLS_IF_ELSE_TOOLTIP:Qw,LOGIC_COMPARE_HELPURL:tb,LOGIC_COMPARE_TOOLTIP_EQ:eb,LOGIC_COMPARE_TOOLTIP_NEQ:ab,LOGIC_COMPARE_TOOLTIP_LT:sb,LOGIC_COMPARE_TOOLTIP_LTE:ib,LOGIC_COMPARE_TOOLTIP_GT:nb,LOGIC_COMPARE_TOOLTIP_GTE:ob,LOGIC_OPERATION_HELPURL:rb,LOGIC_OPERATION_TOOLTIP_AND:hb,LOGIC_OPERATION_AND:cb,LOGIC_OPERATION_TOOLTIP_OR:db,LOGIC_OPERATION_OR:lb,LOGIC_NEGATE_HELPURL:pb,LOGIC_NEGATE_TITLE:ub,LOGIC_NEGATE_TOOLTIP:gb,LOGIC_BOOLEAN_HELPURL:Mb,LOGIC_BOOLEAN_TRUE:vb,LOGIC_BOOLEAN_FALSE:mb,LOGIC_BOOLEAN_TOOLTIP:fb,LOGIC_NULL_HELPURL:_b,LOGIC_NULL:Tb,LOGIC_NULL_TOOLTIP:yb,LOGIC_TERNARY_HELPURL:Eb,LOGIC_TERNARY_CONDITION:xb,LOGIC_TERNARY_IF_TRUE:Lb,LOGIC_TERNARY_IF_FALSE:Ab,LOGIC_TERNARY_TOOLTIP:Sb,MATH_NUMBER_HELPURL:wb,MATH_NUMBER_TOOLTIP:bb,MATH_ADDITION_SYMBOL:Ob,MATH_SUBTRACTION_SYMBOL:Rb,MATH_DIVISION_SYMBOL:Ib,MATH_MULTIPLICATION_SYMBOL:Cb,MATH_POWER_SYMBOL:Hb,MATH_TRIG_SIN:Pb,MATH_TRIG_COS:kb,MATH_TRIG_TAN:Nb,MATH_TRIG_ASIN:Db,MATH_TRIG_ACOS:Vb,MATH_TRIG_ATAN:Ub,MATH_ARITHMETIC_HELPURL:Fb,MATH_ARITHMETIC_TOOLTIP_ADD:Bb,MATH_ARITHMETIC_TOOLTIP_MINUS:jb,MATH_ARITHMETIC_TOOLTIP_MULTIPLY:Gb,MATH_ARITHMETIC_TOOLTIP_DIVIDE:qb,MATH_ARITHMETIC_TOOLTIP_POWER:zb,MATH_SINGLE_HELPURL:Xb,MATH_SINGLE_OP_ROOT:Zb,MATH_SINGLE_TOOLTIP_ROOT:$b,MATH_SINGLE_OP_ABSOLUTE:Wb,MATH_SINGLE_TOOLTIP_ABS:Kb,MATH_SINGLE_TOOLTIP_NEG:Yb,MATH_SINGLE_TOOLTIP_LN:Jb,MATH_SINGLE_TOOLTIP_LOG10:Qb,MATH_SINGLE_TOOLTIP_EXP:tO,MATH_SINGLE_TOOLTIP_POW10:eO,MATH_TRIG_HELPURL:aO,MATH_TRIG_TOOLTIP_SIN:sO,MATH_TRIG_TOOLTIP_COS:iO,MATH_TRIG_TOOLTIP_TAN:nO,MATH_TRIG_TOOLTIP_ASIN:oO,MATH_TRIG_TOOLTIP_ACOS:rO,MATH_TRIG_TOOLTIP_ATAN:hO,MATH_CONSTANT_HELPURL:cO,MATH_CONSTANT_TOOLTIP:dO,MATH_IS_EVEN:lO,MATH_IS_ODD:pO,MATH_IS_PRIME:uO,MATH_IS_WHOLE:gO,MATH_IS_POSITIVE:MO,MATH_IS_NEGATIVE:vO,MATH_IS_DIVISIBLE_BY:mO,MATH_IS_TOOLTIP:fO,MATH_CHANGE_HELPURL:_O,MATH_CHANGE_TITLE:TO,MATH_CHANGE_TITLE_ITEM:yO,MATH_CHANGE_TOOLTIP:EO,MATH_ROUND_HELPURL:xO,MATH_ROUND_TOOLTIP:LO,MATH_ROUND_OPERATOR_ROUND:AO,MATH_ROUND_OPERATOR_ROUNDUP:SO,MATH_ROUND_OPERATOR_ROUNDDOWN:wO,MATH_ONLIST_HELPURL:bO,MATH_ONLIST_OPERATOR_SUM:OO,MATH_ONLIST_TOOLTIP_SUM:RO,MATH_ONLIST_OPERATOR_MIN:IO,MATH_ONLIST_TOOLTIP_MIN:CO,MATH_ONLIST_OPERATOR_MAX:HO,MATH_ONLIST_TOOLTIP_MAX:PO,MATH_ONLIST_OPERATOR_AVERAGE:kO,MATH_ONLIST_TOOLTIP_AVERAGE:NO,MATH_ONLIST_OPERATOR_MEDIAN:DO,MATH_ONLIST_TOOLTIP_MEDIAN:VO,MATH_ONLIST_OPERATOR_MODE:UO,MATH_ONLIST_TOOLTIP_MODE:FO,MATH_ONLIST_OPERATOR_STD_DEV:BO,MATH_ONLIST_TOOLTIP_STD_DEV:jO,MATH_ONLIST_OPERATOR_RANDOM:GO,MATH_ONLIST_TOOLTIP_RANDOM:qO,MATH_MODULO_HELPURL:zO,MATH_MODULO_TITLE:XO,MATH_MODULO_TOOLTIP:ZO,MATH_CONSTRAIN_HELPURL:$O,MATH_CONSTRAIN_TITLE:WO,MATH_CONSTRAIN_TOOLTIP:KO,MATH_RANDOM_INT_HELPURL:YO,MATH_RANDOM_INT_TITLE:JO,MATH_RANDOM_INT_TOOLTIP:QO,MATH_RANDOM_FLOAT_HELPURL:tR,MATH_RANDOM_FLOAT_TITLE_RANDOM:eR,MATH_RANDOM_FLOAT_TOOLTIP:aR,MATH_ATAN2_HELPURL:sR,MATH_ATAN2_TITLE:iR,MATH_ATAN2_TOOLTIP:nR,TEXT_TEXT_HELPURL:oR,TEXT_TEXT_TOOLTIP:rR,TEXT_JOIN_HELPURL:hR,TEXT_JOIN_TITLE_CREATEWITH:cR,TEXT_JOIN_TOOLTIP:dR,TEXT_CREATE_JOIN_TITLE_JOIN:lR,TEXT_CREATE_JOIN_TOOLTIP:pR,TEXT_CREATE_JOIN_ITEM_TITLE_ITEM:uR,TEXT_CREATE_JOIN_ITEM_TOOLTIP:gR,TEXT_APPEND_HELPURL:MR,TEXT_APPEND_TITLE:vR,TEXT_APPEND_VARIABLE:mR,TEXT_APPEND_TOOLTIP:fR,TEXT_LENGTH_HELPURL:_R,TEXT_LENGTH_TITLE:TR,TEXT_LENGTH_TOOLTIP:yR,TEXT_ISEMPTY_HELPURL:ER,TEXT_ISEMPTY_TITLE:xR,TEXT_ISEMPTY_TOOLTIP:LR,TEXT_INDEXOF_HELPURL:AR,TEXT_INDEXOF_TOOLTIP:SR,TEXT_INDEXOF_TITLE:wR,TEXT_INDEXOF_OPERATOR_FIRST:bR,TEXT_INDEXOF_OPERATOR_LAST:OR,TEXT_CHARAT_HELPURL:RR,TEXT_CHARAT_TITLE:IR,TEXT_CHARAT_FROM_START:CR,TEXT_CHARAT_FROM_END:HR,TEXT_CHARAT_FIRST:PR,TEXT_CHARAT_LAST:kR,TEXT_CHARAT_RANDOM:NR,TEXT_CHARAT_TAIL:DR,TEXT_CHARAT_TOOLTIP:VR,TEXT_GET_SUBSTRING_TOOLTIP:UR,TEXT_GET_SUBSTRING_HELPURL:FR,TEXT_GET_SUBSTRING_INPUT_IN_TEXT:BR,TEXT_GET_SUBSTRING_START_FROM_START:jR,TEXT_GET_SUBSTRING_START_FROM_END:GR,TEXT_GET_SUBSTRING_START_FIRST:qR,TEXT_GET_SUBSTRING_END_FROM_START:zR,TEXT_GET_SUBSTRING_END_FROM_END:XR,TEXT_GET_SUBSTRING_END_LAST:ZR,TEXT_GET_SUBSTRING_TAIL:$R,TEXT_CHANGECASE_HELPURL:WR,TEXT_CHANGECASE_TOOLTIP:KR,TEXT_CHANGECASE_OPERATOR_UPPERCASE:YR,TEXT_CHANGECASE_OPERATOR_LOWERCASE:JR,TEXT_CHANGECASE_OPERATOR_TITLECASE:QR,TEXT_TRIM_HELPURL:tI,TEXT_TRIM_TOOLTIP:eI,TEXT_TRIM_OPERATOR_BOTH:aI,TEXT_TRIM_OPERATOR_LEFT:sI,TEXT_TRIM_OPERATOR_RIGHT:iI,TEXT_PRINT_HELPURL:nI,TEXT_PRINT_TITLE:oI,TEXT_PRINT_TOOLTIP:rI,TEXT_PROMPT_HELPURL:hI,TEXT_PROMPT_TYPE_TEXT:cI,TEXT_PROMPT_TYPE_NUMBER:dI,TEXT_PROMPT_TOOLTIP_NUMBER:lI,TEXT_PROMPT_TOOLTIP_TEXT:pI,TEXT_COUNT_MESSAGE0:uI,TEXT_COUNT_HELPURL:gI,TEXT_COUNT_TOOLTIP:MI,TEXT_REPLACE_MESSAGE0:vI,TEXT_REPLACE_HELPURL:mI,TEXT_REPLACE_TOOLTIP:fI,TEXT_REVERSE_MESSAGE0:_I,TEXT_REVERSE_HELPURL:TI,TEXT_REVERSE_TOOLTIP:yI,LISTS_CREATE_EMPTY_HELPURL:EI,LISTS_CREATE_EMPTY_TITLE:xI,LISTS_CREATE_EMPTY_TOOLTIP:LI,LISTS_CREATE_WITH_HELPURL:AI,LISTS_CREATE_WITH_TOOLTIP:SI,LISTS_CREATE_WITH_INPUT_WITH:wI,LISTS_CREATE_WITH_CONTAINER_TITLE_ADD:bI,LISTS_CREATE_WITH_CONTAINER_TOOLTIP:OI,LISTS_CREATE_WITH_ITEM_TITLE:RI,LISTS_CREATE_WITH_ITEM_TOOLTIP:II,LISTS_REPEAT_HELPURL:CI,LISTS_REPEAT_TOOLTIP:HI,LISTS_REPEAT_TITLE:PI,LISTS_LENGTH_HELPURL:kI,LISTS_LENGTH_TITLE:NI,LISTS_LENGTH_TOOLTIP:DI,LISTS_ISEMPTY_HELPURL:VI,LISTS_ISEMPTY_TITLE:UI,LISTS_ISEMPTY_TOOLTIP:FI,LISTS_INLIST:BI,LISTS_INDEX_OF_HELPURL:jI,LISTS_INDEX_OF_INPUT_IN_LIST:GI,LISTS_INDEX_OF_FIRST:qI,LISTS_INDEX_OF_LAST:zI,LISTS_INDEX_OF_TOOLTIP:XI,LISTS_GET_INDEX_HELPURL:ZI,LISTS_GET_INDEX_GET:$I,LISTS_GET_INDEX_GET_REMOVE:WI,LISTS_GET_INDEX_REMOVE:KI,LISTS_GET_INDEX_FROM_START:YI,LISTS_GET_INDEX_FROM_END:JI,LISTS_GET_INDEX_FIRST:QI,LISTS_GET_INDEX_LAST:tC,LISTS_GET_INDEX_RANDOM:eC,LISTS_GET_INDEX_TAIL:aC,LISTS_GET_INDEX_INPUT_IN_LIST:sC,LISTS_INDEX_FROM_START_TOOLTIP:iC,LISTS_INDEX_FROM_END_TOOLTIP:nC,LISTS_GET_INDEX_TOOLTIP_GET_FROM:oC,LISTS_GET_INDEX_TOOLTIP_GET_FIRST:rC,LISTS_GET_INDEX_TOOLTIP_GET_LAST:hC,LISTS_GET_INDEX_TOOLTIP_GET_RANDOM:cC,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_FROM:dC,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_FIRST:lC,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_LAST:pC,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_RANDOM:uC,LISTS_GET_INDEX_TOOLTIP_REMOVE_FROM:gC,LISTS_GET_INDEX_TOOLTIP_REMOVE_FIRST:MC,LISTS_GET_INDEX_TOOLTIP_REMOVE_LAST:vC,LISTS_GET_INDEX_TOOLTIP_REMOVE_RANDOM:mC,LISTS_SET_INDEX_HELPURL:fC,LISTS_SET_INDEX_INPUT_IN_LIST:_C,LISTS_SET_INDEX_SET:TC,LISTS_SET_INDEX_INSERT:yC,LISTS_SET_INDEX_INPUT_TO:EC,LISTS_SET_INDEX_TOOLTIP_SET_FROM:xC,LISTS_SET_INDEX_TOOLTIP_SET_FIRST:LC,LISTS_SET_INDEX_TOOLTIP_SET_LAST:AC,LISTS_SET_INDEX_TOOLTIP_SET_RANDOM:SC,LISTS_SET_INDEX_TOOLTIP_INSERT_FROM:wC,LISTS_SET_INDEX_TOOLTIP_INSERT_FIRST:bC,LISTS_SET_INDEX_TOOLTIP_INSERT_LAST:OC,LISTS_SET_INDEX_TOOLTIP_INSERT_RANDOM:RC,LISTS_GET_SUBLIST_HELPURL:IC,LISTS_GET_SUBLIST_INPUT_IN_LIST:CC,LISTS_GET_SUBLIST_START_FROM_START:HC,LISTS_GET_SUBLIST_START_FROM_END:PC,LISTS_GET_SUBLIST_START_FIRST:kC,LISTS_GET_SUBLIST_END_FROM_START:NC,LISTS_GET_SUBLIST_END_FROM_END:DC,LISTS_GET_SUBLIST_END_LAST:VC,LISTS_GET_SUBLIST_TAIL:UC,LISTS_GET_SUBLIST_TOOLTIP:FC,LISTS_SORT_HELPURL:BC,LISTS_SORT_TITLE:jC,LISTS_SORT_TOOLTIP:GC,LISTS_SORT_ORDER_ASCENDING:qC,LISTS_SORT_ORDER_DESCENDING:zC,LISTS_SORT_TYPE_NUMERIC:XC,LISTS_SORT_TYPE_TEXT:ZC,LISTS_SORT_TYPE_IGNORECASE:$C,LISTS_SPLIT_HELPURL:WC,LISTS_SPLIT_LIST_FROM_TEXT:KC,LISTS_SPLIT_TEXT_FROM_LIST:YC,LISTS_SPLIT_WITH_DELIMITER:JC,LISTS_SPLIT_TOOLTIP_SPLIT:QC,LISTS_SPLIT_TOOLTIP_JOIN:tH,LISTS_REVERSE_HELPURL:eH,LISTS_REVERSE_MESSAGE0:aH,LISTS_REVERSE_TOOLTIP:sH,ORDINAL_NUMBER_SUFFIX:iH,VARIABLES_GET_HELPURL:nH,VARIABLES_GET_TOOLTIP:oH,VARIABLES_GET_CREATE_SET:rH,VARIABLES_SET_HELPURL:hH,VARIABLES_SET:cH,VARIABLES_SET_TOOLTIP:dH,VARIABLES_SET_CREATE_GET:lH,PROCEDURES_DEFNORETURN_HELPURL:pH,PROCEDURES_DEFNORETURN_TITLE:uH,PROCEDURES_DEFNORETURN_PROCEDURE:gH,PROCEDURES_BEFORE_PARAMS:MH,PROCEDURES_CALL_BEFORE_PARAMS:vH,PROCEDURES_CALL_DISABLED_DEF_WARNING:mH,PROCEDURES_DEFNORETURN_DO:fH,PROCEDURES_DEFNORETURN_TOOLTIP:_H,PROCEDURES_DEFNORETURN_COMMENT:TH,PROCEDURES_DEFRETURN_HELPURL:yH,PROCEDURES_DEFRETURN_TITLE:EH,PROCEDURES_DEFRETURN_PROCEDURE:xH,PROCEDURES_DEFRETURN_DO:LH,PROCEDURES_DEFRETURN_COMMENT:AH,PROCEDURES_DEFRETURN_RETURN:SH,PROCEDURES_DEFRETURN_TOOLTIP:wH,PROCEDURES_ALLOW_STATEMENTS:bH,PROCEDURES_DEF_DUPLICATE_WARNING:OH,PROCEDURES_CALLNORETURN_HELPURL:RH,PROCEDURES_CALLNORETURN_TOOLTIP:IH,PROCEDURES_CALLRETURN_HELPURL:CH,PROCEDURES_CALLRETURN_TOOLTIP:HH,PROCEDURES_MUTATORCONTAINER_TITLE:PH,PROCEDURES_MUTATORCONTAINER_TOOLTIP:kH,PROCEDURES_MUTATORARG_TITLE:NH,PROCEDURES_MUTATORARG_TOOLTIP:DH,PROCEDURES_HIGHLIGHT_DEF:VH,PROCEDURES_CREATE_DO:UH,PROCEDURES_IFRETURN_TOOLTIP:FH,PROCEDURES_IFRETURN_HELPURL:BH,PROCEDURES_IFRETURN_WARNING:jH,WORKSPACE_COMMENT_DEFAULT_TEXT:GH,WORKSPACE_ARIA_LABEL:qH,COLLAPSED_WARNINGS_WARNING:zH,DIALOG_OK:XH,DIALOG_CANCEL:ZH,DELETE_SHORTCUT:$H,DELETE_KEY:WH,EDIT_BLOCK_CONTENTS:KH,INSERT_BLOCK:YH,START_MOVE:JH,FINISH_MOVE:QH,ABORT_MOVE:tP,MOVE_LEFT_CONSTRAINED:eP,MOVE_RIGHT_CONSTRAINED:aP,MOVE_UP_CONSTRAINED:sP,MOVE_DOWN_CONSTRAINED:iP,MOVE_LEFT_UNCONSTRAINED:nP,MOVE_RIGHT_UNCONSTRAINED:oP,MOVE_UP_UNCONSTRAINED:rP,MOVE_DOWN_UNCONSTRAINED:hP,MOVE_BLOCK:cP,WINDOWS:dP,MAC_OS:lP,CHROME_OS:pP,LINUX:uP,UNKNOWN:gP,CONTROL_KEY:MP,COMMAND_KEY:vP,OPTION_KEY:mP,ALT_KEY:fP,CUT_SHORTCUT:_P,COPY_SHORTCUT:TP,PASTE_SHORTCUT:yP,HELP_PROMPT:EP,SHORTCUTS_GENERAL:xP,SHORTCUTS_EDITING:LP,SHORTCUTS_CODE_NAVIGATION:AP}=iS,SP=Object.freeze(Object.defineProperty({__proto__:null,ABORT_MOVE:tP,ADD_COMMENT:fS,ALT_KEY:fP,CANNOT_DELETE_VARIABLE_PROCEDURE:KS,CHANGE_VALUE_TITLE:DS,CHROME_OS:pP,CLEAN_UP:SS,CLOSE:wS,COLLAPSED_WARNINGS_WARNING:zH,COLLAPSE_ALL:OS,COLLAPSE_BLOCK:bS,COLOUR_BLEND_COLOUR1:lw,COLOUR_BLEND_COLOUR2:pw,COLOUR_BLEND_HELPURL:cw,COLOUR_BLEND_RATIO:uw,COLOUR_BLEND_TITLE:dw,COLOUR_BLEND_TOOLTIP:gw,COLOUR_HUE:dS,COLOUR_PICKER_HELPURL:JS,COLOUR_PICKER_TOOLTIP:QS,COLOUR_RANDOM_HELPURL:tw,COLOUR_RANDOM_TITLE:ew,COLOUR_RANDOM_TOOLTIP:aw,COLOUR_RGB_BLUE:rw,COLOUR_RGB_GREEN:ow,COLOUR_RGB_HELPURL:sw,COLOUR_RGB_RED:nw,COLOUR_RGB_TITLE:iw,COLOUR_RGB_TOOLTIP:hw,COMMAND_KEY:vP,CONTROLS_FLOW_STATEMENTS_HELPURL:Hw,CONTROLS_FLOW_STATEMENTS_OPERATOR_BREAK:Pw,CONTROLS_FLOW_STATEMENTS_OPERATOR_CONTINUE:kw,CONTROLS_FLOW_STATEMENTS_TOOLTIP_BREAK:Nw,CONTROLS_FLOW_STATEMENTS_TOOLTIP_CONTINUE:Dw,CONTROLS_FLOW_STATEMENTS_WARNING:Vw,CONTROLS_FOREACH_HELPURL:Ow,CONTROLS_FOREACH_INPUT_DO:Iw,CONTROLS_FOREACH_TITLE:Rw,CONTROLS_FOREACH_TOOLTIP:Cw,CONTROLS_FOR_HELPURL:Aw,CONTROLS_FOR_INPUT_DO:bw,CONTROLS_FOR_TITLE:ww,CONTROLS_FOR_TOOLTIP:Sw,CONTROLS_IF_ELSEIF_TITLE_ELSEIF:Kw,CONTROLS_IF_ELSEIF_TOOLTIP:Yw,CONTROLS_IF_ELSE_TITLE_ELSE:Jw,CONTROLS_IF_ELSE_TOOLTIP:Qw,CONTROLS_IF_HELPURL:Uw,CONTROLS_IF_IF_TITLE_IF:$w,CONTROLS_IF_IF_TOOLTIP:Ww,CONTROLS_IF_MSG_ELSE:Xw,CONTROLS_IF_MSG_ELSEIF:zw,CONTROLS_IF_MSG_IF:qw,CONTROLS_IF_MSG_THEN:Zw,CONTROLS_IF_TOOLTIP_1:Fw,CONTROLS_IF_TOOLTIP_2:Bw,CONTROLS_IF_TOOLTIP_3:jw,CONTROLS_IF_TOOLTIP_4:Gw,CONTROLS_REPEAT_HELPURL:Mw,CONTROLS_REPEAT_INPUT_DO:mw,CONTROLS_REPEAT_TITLE:vw,CONTROLS_REPEAT_TOOLTIP:fw,CONTROLS_WHILEUNTIL_HELPURL:_w,CONTROLS_WHILEUNTIL_INPUT_DO:Tw,CONTROLS_WHILEUNTIL_OPERATOR_UNTIL:Ew,CONTROLS_WHILEUNTIL_OPERATOR_WHILE:yw,CONTROLS_WHILEUNTIL_TOOLTIP_UNTIL:Lw,CONTROLS_WHILEUNTIL_TOOLTIP_WHILE:xw,CONTROL_KEY:MP,COPY_SHORTCUT:TP,CUT_SHORTCUT:_P,DELETE_ALL_BLOCKS:AS,DELETE_BLOCK:xS,DELETE_KEY:WH,DELETE_SHORTCUT:$H,DELETE_VARIABLE:YS,DELETE_VARIABLE_CONFIRMATION:WS,DELETE_X_BLOCKS:LS,DIALOG_CANCEL:ZH,DIALOG_OK:XH,DISABLE_BLOCK:CS,DUPLICATE_BLOCK:mS,DUPLICATE_COMMENT:TS,EDIT_BLOCK_CONTENTS:KH,ENABLE_BLOCK:HS,EXPAND_ALL:IS,EXPAND_BLOCK:RS,EXTERNAL_INPUTS:yS,FINISH_MOVE:QH,HELP:PS,HELP_PROMPT:EP,INLINE_INPUTS:ES,INSERT_BLOCK:YH,LINUX:uP,LISTS_CREATE_EMPTY_HELPURL:EI,LISTS_CREATE_EMPTY_TITLE:xI,LISTS_CREATE_EMPTY_TOOLTIP:LI,LISTS_CREATE_WITH_CONTAINER_TITLE_ADD:bI,LISTS_CREATE_WITH_CONTAINER_TOOLTIP:OI,LISTS_CREATE_WITH_HELPURL:AI,LISTS_CREATE_WITH_INPUT_WITH:wI,LISTS_CREATE_WITH_ITEM_TITLE:RI,LISTS_CREATE_WITH_ITEM_TOOLTIP:II,LISTS_CREATE_WITH_TOOLTIP:SI,LISTS_GET_INDEX_FIRST:QI,LISTS_GET_INDEX_FROM_END:JI,LISTS_GET_INDEX_FROM_START:YI,LISTS_GET_INDEX_GET:$I,LISTS_GET_INDEX_GET_REMOVE:WI,LISTS_GET_INDEX_HELPURL:ZI,LISTS_GET_INDEX_INPUT_IN_LIST:sC,LISTS_GET_INDEX_LAST:tC,LISTS_GET_INDEX_RANDOM:eC,LISTS_GET_INDEX_REMOVE:KI,LISTS_GET_INDEX_TAIL:aC,LISTS_GET_INDEX_TOOLTIP_GET_FIRST:rC,LISTS_GET_INDEX_TOOLTIP_GET_FROM:oC,LISTS_GET_INDEX_TOOLTIP_GET_LAST:hC,LISTS_GET_INDEX_TOOLTIP_GET_RANDOM:cC,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_FIRST:lC,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_FROM:dC,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_LAST:pC,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_RANDOM:uC,LISTS_GET_INDEX_TOOLTIP_REMOVE_FIRST:MC,LISTS_GET_INDEX_TOOLTIP_REMOVE_FROM:gC,LISTS_GET_INDEX_TOOLTIP_REMOVE_LAST:vC,LISTS_GET_INDEX_TOOLTIP_REMOVE_RANDOM:mC,LISTS_GET_SUBLIST_END_FROM_END:DC,LISTS_GET_SUBLIST_END_FROM_START:NC,LISTS_GET_SUBLIST_END_LAST:VC,LISTS_GET_SUBLIST_HELPURL:IC,LISTS_GET_SUBLIST_INPUT_IN_LIST:CC,LISTS_GET_SUBLIST_START_FIRST:kC,LISTS_GET_SUBLIST_START_FROM_END:PC,LISTS_GET_SUBLIST_START_FROM_START:HC,LISTS_GET_SUBLIST_TAIL:UC,LISTS_GET_SUBLIST_TOOLTIP:FC,LISTS_HUE:cS,LISTS_INDEX_FROM_END_TOOLTIP:nC,LISTS_INDEX_FROM_START_TOOLTIP:iC,LISTS_INDEX_OF_FIRST:qI,LISTS_INDEX_OF_HELPURL:jI,LISTS_INDEX_OF_INPUT_IN_LIST:GI,LISTS_INDEX_OF_LAST:zI,LISTS_INDEX_OF_TOOLTIP:XI,LISTS_INLIST:BI,LISTS_ISEMPTY_HELPURL:VI,LISTS_ISEMPTY_TITLE:UI,LISTS_ISEMPTY_TOOLTIP:FI,LISTS_LENGTH_HELPURL:kI,LISTS_LENGTH_TITLE:NI,LISTS_LENGTH_TOOLTIP:DI,LISTS_REPEAT_HELPURL:CI,LISTS_REPEAT_TITLE:PI,LISTS_REPEAT_TOOLTIP:HI,LISTS_REVERSE_HELPURL:eH,LISTS_REVERSE_MESSAGE0:aH,LISTS_REVERSE_TOOLTIP:sH,LISTS_SET_INDEX_HELPURL:fC,LISTS_SET_INDEX_INPUT_IN_LIST:_C,LISTS_SET_INDEX_INPUT_TO:EC,LISTS_SET_INDEX_INSERT:yC,LISTS_SET_INDEX_SET:TC,LISTS_SET_INDEX_TOOLTIP_INSERT_FIRST:bC,LISTS_SET_INDEX_TOOLTIP_INSERT_FROM:wC,LISTS_SET_INDEX_TOOLTIP_INSERT_LAST:OC,LISTS_SET_INDEX_TOOLTIP_INSERT_RANDOM:RC,LISTS_SET_INDEX_TOOLTIP_SET_FIRST:LC,LISTS_SET_INDEX_TOOLTIP_SET_FROM:xC,LISTS_SET_INDEX_TOOLTIP_SET_LAST:AC,LISTS_SET_INDEX_TOOLTIP_SET_RANDOM:SC,LISTS_SORT_HELPURL:BC,LISTS_SORT_ORDER_ASCENDING:qC,LISTS_SORT_ORDER_DESCENDING:zC,LISTS_SORT_TITLE:jC,LISTS_SORT_TOOLTIP:GC,LISTS_SORT_TYPE_IGNORECASE:$C,LISTS_SORT_TYPE_NUMERIC:XC,LISTS_SORT_TYPE_TEXT:ZC,LISTS_SPLIT_HELPURL:WC,LISTS_SPLIT_LIST_FROM_TEXT:KC,LISTS_SPLIT_TEXT_FROM_LIST:YC,LISTS_SPLIT_TOOLTIP_JOIN:tH,LISTS_SPLIT_TOOLTIP_SPLIT:QC,LISTS_SPLIT_WITH_DELIMITER:JC,LOGIC_BOOLEAN_FALSE:mb,LOGIC_BOOLEAN_HELPURL:Mb,LOGIC_BOOLEAN_TOOLTIP:fb,LOGIC_BOOLEAN_TRUE:vb,LOGIC_COMPARE_HELPURL:tb,LOGIC_COMPARE_TOOLTIP_EQ:eb,LOGIC_COMPARE_TOOLTIP_GT:nb,LOGIC_COMPARE_TOOLTIP_GTE:ob,LOGIC_COMPARE_TOOLTIP_LT:sb,LOGIC_COMPARE_TOOLTIP_LTE:ib,LOGIC_COMPARE_TOOLTIP_NEQ:ab,LOGIC_HUE:nS,LOGIC_NEGATE_HELPURL:pb,LOGIC_NEGATE_TITLE:ub,LOGIC_NEGATE_TOOLTIP:gb,LOGIC_NULL:Tb,LOGIC_NULL_HELPURL:_b,LOGIC_NULL_TOOLTIP:yb,LOGIC_OPERATION_AND:cb,LOGIC_OPERATION_HELPURL:rb,LOGIC_OPERATION_OR:lb,LOGIC_OPERATION_TOOLTIP_AND:hb,LOGIC_OPERATION_TOOLTIP_OR:db,LOGIC_TERNARY_CONDITION:xb,LOGIC_TERNARY_HELPURL:Eb,LOGIC_TERNARY_IF_FALSE:Ab,LOGIC_TERNARY_IF_TRUE:Lb,LOGIC_TERNARY_TOOLTIP:Sb,LOOPS_HUE:oS,MAC_OS:lP,MATH_ADDITION_SYMBOL:Ob,MATH_ARITHMETIC_HELPURL:Fb,MATH_ARITHMETIC_TOOLTIP_ADD:Bb,MATH_ARITHMETIC_TOOLTIP_DIVIDE:qb,MATH_ARITHMETIC_TOOLTIP_MINUS:jb,MATH_ARITHMETIC_TOOLTIP_MULTIPLY:Gb,MATH_ARITHMETIC_TOOLTIP_POWER:zb,MATH_ATAN2_HELPURL:sR,MATH_ATAN2_TITLE:iR,MATH_ATAN2_TOOLTIP:nR,MATH_CHANGE_HELPURL:_O,MATH_CHANGE_TITLE:TO,MATH_CHANGE_TITLE_ITEM:yO,MATH_CHANGE_TOOLTIP:EO,MATH_CONSTANT_HELPURL:cO,MATH_CONSTANT_TOOLTIP:dO,MATH_CONSTRAIN_HELPURL:$O,MATH_CONSTRAIN_TITLE:WO,MATH_CONSTRAIN_TOOLTIP:KO,MATH_DIVISION_SYMBOL:Ib,MATH_HUE:rS,MATH_IS_DIVISIBLE_BY:mO,MATH_IS_EVEN:lO,MATH_IS_NEGATIVE:vO,MATH_IS_ODD:pO,MATH_IS_POSITIVE:MO,MATH_IS_PRIME:uO,MATH_IS_TOOLTIP:fO,MATH_IS_WHOLE:gO,MATH_MODULO_HELPURL:zO,MATH_MODULO_TITLE:XO,MATH_MODULO_TOOLTIP:ZO,MATH_MULTIPLICATION_SYMBOL:Cb,MATH_NUMBER_HELPURL:wb,MATH_NUMBER_TOOLTIP:bb,MATH_ONLIST_HELPURL:bO,MATH_ONLIST_OPERATOR_AVERAGE:kO,MATH_ONLIST_OPERATOR_MAX:HO,MATH_ONLIST_OPERATOR_MEDIAN:DO,MATH_ONLIST_OPERATOR_MIN:IO,MATH_ONLIST_OPERATOR_MODE:UO,MATH_ONLIST_OPERATOR_RANDOM:GO,MATH_ONLIST_OPERATOR_STD_DEV:BO,MATH_ONLIST_OPERATOR_SUM:OO,MATH_ONLIST_TOOLTIP_AVERAGE:NO,MATH_ONLIST_TOOLTIP_MAX:PO,MATH_ONLIST_TOOLTIP_MEDIAN:VO,MATH_ONLIST_TOOLTIP_MIN:CO,MATH_ONLIST_TOOLTIP_MODE:FO,MATH_ONLIST_TOOLTIP_RANDOM:qO,MATH_ONLIST_TOOLTIP_STD_DEV:jO,MATH_ONLIST_TOOLTIP_SUM:RO,MATH_POWER_SYMBOL:Hb,MATH_RANDOM_FLOAT_HELPURL:tR,MATH_RANDOM_FLOAT_TITLE_RANDOM:eR,MATH_RANDOM_FLOAT_TOOLTIP:aR,MATH_RANDOM_INT_HELPURL:YO,MATH_RANDOM_INT_TITLE:JO,MATH_RANDOM_INT_TOOLTIP:QO,MATH_ROUND_HELPURL:xO,MATH_ROUND_OPERATOR_ROUND:AO,MATH_ROUND_OPERATOR_ROUNDDOWN:wO,MATH_ROUND_OPERATOR_ROUNDUP:SO,MATH_ROUND_TOOLTIP:LO,MATH_SINGLE_HELPURL:Xb,MATH_SINGLE_OP_ABSOLUTE:Wb,MATH_SINGLE_OP_ROOT:Zb,MATH_SINGLE_TOOLTIP_ABS:Kb,MATH_SINGLE_TOOLTIP_EXP:tO,MATH_SINGLE_TOOLTIP_LN:Jb,MATH_SINGLE_TOOLTIP_LOG10:Qb,MATH_SINGLE_TOOLTIP_NEG:Yb,MATH_SINGLE_TOOLTIP_POW10:eO,MATH_SINGLE_TOOLTIP_ROOT:$b,MATH_SUBTRACTION_SYMBOL:Rb,MATH_TRIG_ACOS:Vb,MATH_TRIG_ASIN:Db,MATH_TRIG_ATAN:Ub,MATH_TRIG_COS:kb,MATH_TRIG_HELPURL:aO,MATH_TRIG_SIN:Pb,MATH_TRIG_TAN:Nb,MATH_TRIG_TOOLTIP_ACOS:rO,MATH_TRIG_TOOLTIP_ASIN:oO,MATH_TRIG_TOOLTIP_ATAN:hO,MATH_TRIG_TOOLTIP_COS:iO,MATH_TRIG_TOOLTIP_SIN:sO,MATH_TRIG_TOOLTIP_TAN:nO,MOVE_BLOCK:cP,MOVE_DOWN_CONSTRAINED:iP,MOVE_DOWN_UNCONSTRAINED:hP,MOVE_LEFT_CONSTRAINED:eP,MOVE_LEFT_UNCONSTRAINED:nP,MOVE_RIGHT_CONSTRAINED:aP,MOVE_RIGHT_UNCONSTRAINED:oP,MOVE_UP_CONSTRAINED:sP,MOVE_UP_UNCONSTRAINED:rP,NEW_COLOUR_VARIABLE:GS,NEW_NUMBER_VARIABLE:jS,NEW_STRING_VARIABLE:BS,NEW_VARIABLE:FS,NEW_VARIABLE_TITLE:zS,NEW_VARIABLE_TYPE_TITLE:qS,OPTION_KEY:mP,ORDINAL_NUMBER_SUFFIX:iH,PASTE_SHORTCUT:yP,PROCEDURES_ALLOW_STATEMENTS:bH,PROCEDURES_BEFORE_PARAMS:MH,PROCEDURES_CALLNORETURN_HELPURL:RH,PROCEDURES_CALLNORETURN_TOOLTIP:IH,PROCEDURES_CALLRETURN_HELPURL:CH,PROCEDURES_CALLRETURN_TOOLTIP:HH,PROCEDURES_CALL_BEFORE_PARAMS:vH,PROCEDURES_CALL_DISABLED_DEF_WARNING:mH,PROCEDURES_CREATE_DO:UH,PROCEDURES_DEFNORETURN_COMMENT:TH,PROCEDURES_DEFNORETURN_DO:fH,PROCEDURES_DEFNORETURN_HELPURL:pH,PROCEDURES_DEFNORETURN_PROCEDURE:gH,PROCEDURES_DEFNORETURN_TITLE:uH,PROCEDURES_DEFNORETURN_TOOLTIP:_H,PROCEDURES_DEFRETURN_COMMENT:AH,PROCEDURES_DEFRETURN_DO:LH,PROCEDURES_DEFRETURN_HELPURL:yH,PROCEDURES_DEFRETURN_PROCEDURE:xH,PROCEDURES_DEFRETURN_RETURN:SH,PROCEDURES_DEFRETURN_TITLE:EH,PROCEDURES_DEFRETURN_TOOLTIP:wH,PROCEDURES_DEF_DUPLICATE_WARNING:OH,PROCEDURES_HIGHLIGHT_DEF:VH,PROCEDURES_HUE:uS,PROCEDURES_IFRETURN_HELPURL:BH,PROCEDURES_IFRETURN_TOOLTIP:FH,PROCEDURES_IFRETURN_WARNING:jH,PROCEDURES_MUTATORARG_TITLE:NH,PROCEDURES_MUTATORARG_TOOLTIP:DH,PROCEDURES_MUTATORCONTAINER_TITLE:PH,PROCEDURES_MUTATORCONTAINER_TOOLTIP:kH,REDO:NS,REMOVE_COMMENT:_S,RENAME_VARIABLE:VS,RENAME_VARIABLE_TITLE:US,SHORTCUTS_CODE_NAVIGATION:AP,SHORTCUTS_EDITING:LP,SHORTCUTS_GENERAL:xP,START_MOVE:JH,TEXTS_HUE:hS,TEXT_APPEND_HELPURL:MR,TEXT_APPEND_TITLE:vR,TEXT_APPEND_TOOLTIP:fR,TEXT_APPEND_VARIABLE:mR,TEXT_CHANGECASE_HELPURL:WR,TEXT_CHANGECASE_OPERATOR_LOWERCASE:JR,TEXT_CHANGECASE_OPERATOR_TITLECASE:QR,TEXT_CHANGECASE_OPERATOR_UPPERCASE:YR,TEXT_CHANGECASE_TOOLTIP:KR,TEXT_CHARAT_FIRST:PR,TEXT_CHARAT_FROM_END:HR,TEXT_CHARAT_FROM_START:CR,TEXT_CHARAT_HELPURL:RR,TEXT_CHARAT_LAST:kR,TEXT_CHARAT_RANDOM:NR,TEXT_CHARAT_TAIL:DR,TEXT_CHARAT_TITLE:IR,TEXT_CHARAT_TOOLTIP:VR,TEXT_COUNT_HELPURL:gI,TEXT_COUNT_MESSAGE0:uI,TEXT_COUNT_TOOLTIP:MI,TEXT_CREATE_JOIN_ITEM_TITLE_ITEM:uR,TEXT_CREATE_JOIN_ITEM_TOOLTIP:gR,TEXT_CREATE_JOIN_TITLE_JOIN:lR,TEXT_CREATE_JOIN_TOOLTIP:pR,TEXT_GET_SUBSTRING_END_FROM_END:XR,TEXT_GET_SUBSTRING_END_FROM_START:zR,TEXT_GET_SUBSTRING_END_LAST:ZR,TEXT_GET_SUBSTRING_HELPURL:FR,TEXT_GET_SUBSTRING_INPUT_IN_TEXT:BR,TEXT_GET_SUBSTRING_START_FIRST:qR,TEXT_GET_SUBSTRING_START_FROM_END:GR,TEXT_GET_SUBSTRING_START_FROM_START:jR,TEXT_GET_SUBSTRING_TAIL:$R,TEXT_GET_SUBSTRING_TOOLTIP:UR,TEXT_INDEXOF_HELPURL:AR,TEXT_INDEXOF_OPERATOR_FIRST:bR,TEXT_INDEXOF_OPERATOR_LAST:OR,TEXT_INDEXOF_TITLE:wR,TEXT_INDEXOF_TOOLTIP:SR,TEXT_ISEMPTY_HELPURL:ER,TEXT_ISEMPTY_TITLE:xR,TEXT_ISEMPTY_TOOLTIP:LR,TEXT_JOIN_HELPURL:hR,TEXT_JOIN_TITLE_CREATEWITH:cR,TEXT_JOIN_TOOLTIP:dR,TEXT_LENGTH_HELPURL:_R,TEXT_LENGTH_TITLE:TR,TEXT_LENGTH_TOOLTIP:yR,TEXT_PRINT_HELPURL:nI,TEXT_PRINT_TITLE:oI,TEXT_PRINT_TOOLTIP:rI,TEXT_PROMPT_HELPURL:hI,TEXT_PROMPT_TOOLTIP_NUMBER:lI,TEXT_PROMPT_TOOLTIP_TEXT:pI,TEXT_PROMPT_TYPE_NUMBER:dI,TEXT_PROMPT_TYPE_TEXT:cI,TEXT_REPLACE_HELPURL:mI,TEXT_REPLACE_MESSAGE0:vI,TEXT_REPLACE_TOOLTIP:fI,TEXT_REVERSE_HELPURL:TI,TEXT_REVERSE_MESSAGE0:_I,TEXT_REVERSE_TOOLTIP:yI,TEXT_TEXT_HELPURL:oR,TEXT_TEXT_TOOLTIP:rR,TEXT_TRIM_HELPURL:tI,TEXT_TRIM_OPERATOR_BOTH:aI,TEXT_TRIM_OPERATOR_LEFT:sI,TEXT_TRIM_OPERATOR_RIGHT:iI,TEXT_TRIM_TOOLTIP:eI,TODAY:vS,UNDO:kS,UNKNOWN:gP,UNNAMED_KEY:MS,VARIABLES_DEFAULT_NAME:gS,VARIABLES_DYNAMIC_HUE:pS,VARIABLES_GET_CREATE_SET:rH,VARIABLES_GET_HELPURL:nH,VARIABLES_GET_TOOLTIP:oH,VARIABLES_HUE:lS,VARIABLES_SET:cH,VARIABLES_SET_CREATE_GET:lH,VARIABLES_SET_HELPURL:hH,VARIABLES_SET_TOOLTIP:dH,VARIABLE_ALREADY_EXISTS:XS,VARIABLE_ALREADY_EXISTS_FOR_ANOTHER_TYPE:ZS,VARIABLE_ALREADY_EXISTS_FOR_A_PARAMETER:$S,WINDOWS:dP,WORKSPACE_ARIA_LABEL:qH,WORKSPACE_COMMENT_DEFAULT_TEXT:GH},Symbol.toStringTag,{value:"Module"}));rr(SP);Object.assign(hr,{CONTROLS_WHILEUNTIL_OPERATOR_WHILE:"当条件成立时重复",CONTROLS_WHILEUNTIL_OPERATOR_UNTIL:"重复直到条件成立",CONTROLS_REPEAT_INPUT_DO:"每轮执行",CONTROLS_WHILEUNTIL_INPUT_DO:"每轮执行",CONTROLS_IF_MSG_THEN:"成立时执行",CONTROLS_FOR_INPUT_DO:"每轮执行",CONTROLS_WHILEUNTIL_TOOLTIP_WHILE:"每轮开始先判断。条件成立才执行，开始时不成立则一次也不执行。",CONTROLS_WHILEUNTIL_TOOLTIP_UNTIL:"每轮开始先判断。条件尚未成立才执行，成立后退出。"});let a1=()=>[],Ce="N·m",ko=70,Oa="piper",Ra=6,No=[0,30,-30,0,0,0];const D1=()=>Array.from({length:Ra},(d,t)=>t+1);function io(d,t,e=70,i="piper",s){Ra=d,Oa=i,ko=e,Ce=s||(["nero","piper_x"].includes(i)?"N":"N·m"),No=t.slice(),GA(d)}let ia={};const j={base:"#596170",joint:"#355FBA",cart:"#087786",gripper:"#916310",sensor:"#6B4BB7",logic:"#52617D",loop:"#377249",math:"#526370",variable:"#914563"},Ht=d=>({type:"input_value",name:d,check:"Number"}),Ae=(d,t)=>({type:"field_dropdown",name:d,options:t}),no=()=>({type:"field_dropdown",name:"J",options:()=>D1().map(d=>["J"+d,""+d])}),ut=(d,t,e,i,s={})=>({type:d,message0:t,args0:e,colour:i,previousStatement:null,nextStatement:null,inputsInline:!0,...s});xo.register("p_gripper_unit",function(){this.appendDummyInput().appendField(Ce,"EFFORT_UNIT"),this.setInputsInline(!0)});N1([ut("p_start","程序开始",[],j.base,{previousStatement:void 0,hat:"cap",deletable:!1}),ut("p_enable","使能机械臂",[],j.base),ut("p_home","回到起始位",[],j.base),ut("p_zero","关节归零",[],j.base),ut("p_rest","回到参考休息位",[],j.base),ut("p_speed","设置速度 %1 %%",[Ht("VALUE")],j.base),ut("p_wait","等待 %1 秒",[Ht("SECONDS")],j.base),ut("p_wait_until","等待 %1 成立，最多 %2 秒",[{type:"input_value",name:"CONDITION",check:"Boolean"},Ht("TIMEOUT")],j.base,{tooltip:"反复检查条件，成立后执行下一块，超时则停止并报告。"}),ut("p_print","打印 %1",[{type:"input_value",name:"VALUE"}],j.base),ut("p_disable","失能机械臂 ⚠ 可能下落",[],j.base),ut("p_joint","%1 转到 %2 °",[no(),Ht("ANGLE")],j.joint),ut("p_relative","%1 转动 %2 °",[no(),Ht("ANGLE")],j.joint),ut("p_shift","沿 %1 坐标系移动 X %2 Y %3 Z %4 mm",[Ae("FRAME",[["基座","base"],["工具","tool"]]),Ht("X"),Ht("Y"),Ht("Z")],j.cart,{inputsInline:!1}),ut("p_direction","末端向 %1 移动 %2 mm",[Ae("DIR",[["上","z+"],["下","z-"],["前","x+"],["后","x-"],["左","y+"],["右","y-"]]),Ht("DIST")],j.cart),ut("p_xyz","末端直线移动 X %1 Y %2 Z %3 mm",[Ht("X"),Ht("Y"),Ht("Z")],j.cart,{inputsInline:!1}),ut("p_pose6","末端直线移动 X %1 Y %2 Z %3 mm RX %4 RY %5 RZ %6 °",["X","Y","Z","RX","RY","RZ"].map(d=>Ht(d)),j.cart,{inputsInline:!1}),ut("p_rotate","末端绕 %1 系 %2 旋转 %3 °",[Ae("FRAME",[["基座","base"],["工具","tool"]]),Ae("AXIS",[["X","x"],["Y","y"],["Z","z"]]),Ht("ANGLE")],j.cart),ut("p_grasp_check","方块核验 %1",[Ae("KIND",[["双指夹住","held"],["夹持离桌 25 mm","lifted"],["释放到目标区","placed"]])],j.gripper,{tooltip:"在桌面抓放接触实验中检验这个时刻的物体状态。"}),ut("p_open","夹爪张开 力度 0.3",[],j.gripper,{extensions:["p_gripper_unit"]}),ut("p_close","夹爪闭合 力度 %1",[Ae("FORCE",[["低 0.2","0.2"],["中 0.35","0.35"],["高 0.5","0.5"]])],j.gripper,{extensions:["p_gripper_unit"]}),ut("p_record","记录当前姿态为 %1",[{type:"field_input",name:"NAME",text:"新姿态"}],j.sensor)]);ne.p_gripper={init:function(){this.appendValueInput("WIDTH").setCheck("Number").appendField("夹爪开到"),this.appendValueInput("EFFORT").setCheck("Number").appendField("mm 力度"),this.appendDummyInput().appendField(Ce,"EFFORT_UNIT"),this.setPreviousStatement(!0),this.setNextStatement(!0),this.setColour(j.gripper),this.setInputsInline(!0)}};ne.p_movej={init:function(){for(const d of D1())this.appendValueInput("Q"+d).setCheck("Number").appendField(d===1?"所有关节 J1":"J"+d);this.setPreviousStatement(!0),this.setNextStatement(!0),this.setColour(j.joint),this.setInputsInline(!1)}};ne.p_sensor={init:function(){this.appendDummyInput().appendField("当前").appendField(new Me(()=>[...D1().map(d=>["J"+d+" 角度 °","j"+d]),["夹爪开度 mm","gripper"],...["X mm","Y mm","Z mm","RX °","RY °","RZ °"].map((d,t)=>[(Oa==="midi"?"末端参考点 ":"TCP ")+d,"e"+(t+1)]),["运行时间 s","time"]]),"SENSOR"),this.setOutput(!0,"Number"),this.setColour(j.sensor)}};ne.p_pose_value={init:function(){this.appendDummyInput().appendField("姿态").appendField(new Me(()=>[["选择姿态","__none__"],...a1().map(d=>[d,d])]),"POSE"),this.setOutput(!0,"Pose"),this.setColour(j.sensor)}};ne.p_pose_offset_value={init:function(){this.appendDummyInput().appendField("姿态").appendField(new Me(()=>a1().length?a1().map(d=>[d,d]):[["请先记录姿态","__none__"]]),"POSE");for(const d of["X","Y","Z"])this.appendValueInput(d).setCheck("Number").appendField("偏移 "+d+" mm");this.setOutput(!0,"Pose"),this.setColour(j.sensor)}};ne.p_move_value={init:function(){this.appendValueInput("POSE").setCheck("Pose").appendField("移动到姿态值"),this.appendDummyInput().appendField(new Me([["关节运动","movej"],["直线运动","linear_pose"]]),"MODE"),this.setPreviousStatement(!0),this.setNextStatement(!0),this.setColour(j.joint)}};for(const[d,t,e,i]of[["p_pose","移动到姿态",j.joint,!1],["p_linear_pose","直线移动到姿态",j.cart,!1],["p_offset_pose","直线移动到姿态",j.cart,!0]])ne[d]={init:function(){if(this.appendDummyInput().appendField(t).appendField(new Me(()=>{const s=a1();return s.length?s.map(o=>[o,o]):[["请先记录姿态","__none__"]]}),"POSE"),i)for(const s of["X","Y","Z"])this.appendValueInput(s).setCheck("Number").appendField("偏移 "+s+" mm");this.setPreviousStatement(!0),this.setNextStatement(!0),this.setColour(e),this.setTooltip("从右侧姿态库选择已记录的位置。")}};const it=d=>({shadow:{type:"math_number",fields:{NUM:d}}}),z=(d,t)=>({kind:"block",type:d,inputs:{...QA(d),...t}}),na=d=>({kind:"categoryToolbox",contents:[{kind:"category",name:"基础",colour:j.base,contents:[z("p_enable"),z("p_home"),z("p_zero"),z("p_rest"),z("p_speed",{VALUE:it(30)}),z("p_wait",{SECONDS:it(1)}),z("p_wait_until",{TIMEOUT:it(10)}),z("controls_if"),...d!="beginner"?[z("p_print",{VALUE:{shadow:{type:"text",fields:{TEXT:"完成"}}}})]:[],...d=="advanced"?[z("p_disable")]:[]]},{kind:"category",name:"关节",colour:j.joint,contents:[z("p_pose"),z("p_joint",{ANGLE:it(30)}),z("p_relative",{ANGLE:it(10)}),...d!="beginner"?[z("p_movej",Object.fromEntries(No.map((t,e)=>["Q"+(e+1),it(t)])))]:[]]},{kind:"category",name:"末端",colour:j.cart,contents:[z("p_direction",{DIST:it(10)}),...d!="beginner"?[z("p_linear_pose"),z("p_xyz",{X:it(250),Y:it(0),Z:it(300)})]:[],...d=="advanced"?[z("p_shift",{X:it(10),Y:it(0),Z:it(0)}),z("p_rotate",{ANGLE:it(5)}),z("p_pose6"),z("p_offset_pose",{X:it(0),Y:it(0),Z:it(10)})]:[]]},{kind:"category",name:"夹爪",colour:j.gripper,contents:[z("p_open"),z("p_close"),...Oa==="midi"?[]:[z("p_grasp_check")],...d!="beginner"?[z("p_gripper",{WIDTH:it(35),EFFORT:it(.3)})]:[]]},...d!="beginner"?[{kind:"category",name:"感知",colour:j.sensor,contents:[z("p_record"),z("p_sensor"),z("p_pose_value"),z("p_pose_offset_value",{X:it(0),Y:it(0),Z:it(10)}),z("p_move_value")]}]:[],{kind:"category",name:"循环",colour:j.loop,contents:[z("controls_repeat_ext",{TIMES:it(2)}),z("controls_whileUntil"),...d!="beginner"?[z("controls_for",{FROM:it(1),TO:it(9),BY:it(1)})]:[]]},{kind:"category",name:"条件",colour:j.logic,contents:[...s1.map(([,,t])=>z(t)),...["logic_compare","logic_operation","logic_negate"].map(t=>z(t)),...d==="advanced"?[z("logic_boolean")]:[]]},...d==="beginner"?[{kind:"category",name:"数值",colour:j.math,contents:[z("math_number"),z("math_arithmetic")]}]:[],...d!="beginner"?[{kind:"category",name:"数学",colour:j.math,contents:["math_number","text","math_arithmetic","math_single","math_trig","math_round","math_modulo","math_random_int","math_random_float"].map(t=>z(t))}]:[],...d=="advanced"?[{kind:"category",name:"变量",colour:j.variable,custom:"VARIABLE"},{kind:"category",name:"列表",colour:j.variable,contents:["lists_create_with","lists_length","lists_isEmpty","lists_getIndex","lists_setIndex","lists_repeat","lists_getSublist","lists_reverse","lists_sort","lists_split"].map(t=>z(t))},{kind:"category",name:"函数",colour:j.base,custom:"PIPER_FUNCTIONS"}]:[]]}),yt=(d,t)=>({calc:d,args:t});function I1(d,t="VAR"){var e;return((e=d.workspace.getVariableById(d.getFieldValue(t)))==null?void 0:e.getName())||d.getFieldValue(t)}function Ia(d){if(!d)throw new Error("有积木输入尚未连接，请补全参数。");const t=s=>Ia(d.getInputTargetBlock(s)),e=s=>d.getFieldValue(s),i=XA(d);if(i!==void 0)return i;switch(d.type){case"p_input_value":case"p_input_number":case"p_input_list":case"p_input_boolean":return YA(d);case"math_number":return Number(e("NUM"));case"text":return e("TEXT");case"logic_boolean":return e("BOOL")=="TRUE";case"variables_get":return{var:I1(d)};case"math_arithmetic":return yt({ADD:"+",MINUS:"-",MULTIPLY:"*",DIVIDE:"/",POWER:"**"}[e("OP")],[t("A"),t("B")]);case"math_modulo":return yt("%",[t("DIVIDEND"),t("DIVISOR")]);case"logic_compare":return yt({EQ:"==",NEQ:"!=",LT:"<",LTE:"<=",GT:">",GTE:">="}[e("OP")],[t("A"),t("B")]);case"logic_operation":return yt(e("OP").toLowerCase(),[t("A"),t("B")]);case"logic_negate":return yt("not",[t("BOOL")]);case"math_single":case"math_trig":case"math_round":return e("OP")=="POW10"?yt("**",[10,t("NUM")]):yt({ROOT:"sqrt",ABS:"abs",NEG:"neg",LN:"ln",LOG10:"log10",EXP:"exp",SIN:"sin",COS:"cos",TAN:"tan",ASIN:"asin",ACOS:"acos",ATAN:"atan",ROUND:"round",ROUNDUP:"ceil",ROUNDDOWN:"floor"}[e("OP")],[t("NUM")]);case"math_random_int":return yt("random",[t("FROM"),t("TO")]);case"math_random_float":return yt("random_float",[]);case"p_sensor":{const s=e("SENSOR");return s[0]=="j"?{get:"joint",index:+s[1]}:s[0]=="e"?{get:"ee",index:+s[1]}:{get:s}}case"lists_create_with":return Array.from({length:d.itemCount_},(s,o)=>t("ADD"+o));case"lists_length":return yt("length",[t("VALUE")]);case"lists_isEmpty":return yt("empty",[t("VALUE")]);case"lists_getIndex":return yt("list_get",[t("VALUE"),e("MODE"),e("WHERE"),d.getInputTargetBlock("AT")?t("AT"):1]);case"lists_repeat":return yt("list_repeat",[t("ITEM"),t("NUM")]);case"lists_reverse":return yt("list_reverse",[t("LIST")]);case"lists_sort":return yt("list_sort",[t("LIST"),e("TYPE"),Number(e("DIRECTION"))]);case"lists_split":return yt("list_split",[t("INPUT"),t("DELIM"),e("MODE")]);case"lists_getSublist":return yt("list_sublist",[t("LIST"),e("WHERE1"),d.getInputTargetBlock("AT1")?t("AT1"):1,e("WHERE2"),d.getInputTargetBlock("AT2")?t("AT2"):1]);case"procedures_callreturn":return{call:e("NAME"),args:(d.arguments_||[]).map((s,o)=>t("ARG"+o))};case"p_pose_value":if(e("POSE")==="__none__")throw new Error("请选择姿态，或拖入姿态值积木。");return{pose_ref:e("POSE")};case"p_pose_offset_value":return{pose_ref:e("POSE"),offset:["X","Y","Z"].map(t)};default:throw new Error("未支持的表达式："+d.type)}}function Ta(d){const t=[];for(;d;d=d.getNextBlock()){if(!d.isEnabled())continue;const e=d,i=c=>Ia(e.getInputTargetBlock(c)),s=c=>e.getFieldValue(c),o=c=>Ta(e.getInputTargetBlock(c));let n={op:"checkpoint",id:d.id};switch(d.type){case"p_start":continue;case"p_enable":n.op="enable";break;case"p_disable":n.op="disable";break;case"p_home":n.op="home";break;case"p_zero":n.op="zero";break;case"p_rest":n.op="rest";break;case"p_speed":n={...n,op:"speed",value:i("VALUE")};break;case"p_wait":n={...n,op:"wait",seconds:i("SECONDS")};break;case"p_wait_until":n={...n,op:"wait_until",condition:i("CONDITION"),timeout:i("TIMEOUT")};break;case"p_print":n={...n,op:"print",value:i("VALUE")};break;case"p_move_value":n={...n,op:s("MODE"),pose:i("POSE")};break;case"p_pose":n={...n,op:"movej",pose:s("POSE")};break;case"p_linear_pose":case"p_offset_pose":n={...n,op:"linear_pose",pose:s("POSE"),...d.type=="p_offset_pose"?{offset:["X","Y","Z"].map(i)}:{}};break;case"p_joint":case"p_relative":n={...n,op:d.type=="p_joint"?"joint":"relative_joint",joint:+s("J"),angle:i("ANGLE")};break;case"p_movej":n={...n,op:"movej",q:D1().map(c=>i("Q"+c))};break;case"p_direction":{const c=s("DIR");let p=[0,0,0];p["xyz".indexOf(c[0])]=c[1]=="+"?i("DIST"):yt("neg",[i("DIST")]),n={...n,op:"shift",delta:p,frame:"base"};break}case"p_shift":n={...n,op:"shift",delta:["X","Y","Z"].map(i),frame:s("FRAME")};break;case"p_xyz":case"p_pose6":n={...n,op:"movel",xyz:["X","Y","Z"].map(i),...d.type=="p_pose6"?{rpy:["RX","RY","RZ"].map(i)}:{}};break;case"p_rotate":n={...n,op:"rotate",frame:s("FRAME"),axis:s("AXIS"),angle:i("ANGLE")};break;case"p_grasp_check":n={...n,op:"grasp_check",kind:s("KIND")};break;case"p_open":n={...n,op:"gripper",width:ko,effort:.3};break;case"p_close":n={...n,op:"gripper",width:0,effort:+s("FORCE")};break;case"p_gripper":n={...n,op:"gripper",width:i("WIDTH"),effort:i("EFFORT")};break;case"p_record":n={...n,op:"record",name:s("NAME")};break;case"variables_set":n={...n,op:"set",name:I1(d),value:i("VALUE")};break;case"math_change":n={...n,op:"change",name:I1(d),value:i("DELTA")};break;case"lists_getIndex":n={...n,op:"list_remove",list:i("VALUE"),where:s("WHERE"),index:d.getInputTargetBlock("AT")?i("AT"):1};break;case"lists_setIndex":n={...n,op:"list_set",list:i("LIST"),where:s("WHERE"),mode:s("MODE"),index:d.getInputTargetBlock("AT")?i("AT"):1,value:i("TO")};break;case"controls_repeat_ext":n={...n,op:"repeat",count:i("TIMES"),body:o("DO")};break;case"controls_whileUntil":n={...n,op:"while",condition:i("BOOL"),until:s("MODE")=="UNTIL",body:o("DO")};break;case"controls_for":n={...n,op:"for",name:I1(d),start:i("FROM"),end:i("TO"),step:i("BY"),body:o("DO")};break;case"controls_if":{n={...n,op:"if",condition:i("IF0"),then:o("DO0"),else:o("ELSE")};const c=n.else;let p=n;for(let l=1;d.getInput("IF"+l);l++){const u={op:"if",id:d.id,condition:i("IF"+l),then:o("DO"+l),else:c};p.else=[u],p=u}break}case"procedures_callnoreturn":n={...n,op:"call",name:s("NAME"),args:(d.arguments_||[]).map((c,p)=>i("ARG"+p))};break;default:throw new Error("不能执行积木："+d.type)}d.data==="breakpoint"&&(n.breakpoint=!0),t.push(n)}return t}class wP{constructor(t,e){m(this,"workspace");m(this,"level","beginner");m(this,"onChange",()=>{});m(this,"themes");m(this,"minimap");m(this,"limits",[]);a1=e,qA(e);const i={loop_blocks:{colourPrimary:j.loop},logic_blocks:{colourPrimary:j.logic},math_blocks:{colourPrimary:j.math},variable_blocks:{colourPrimary:j.variable},procedure_blocks:{colourPrimary:j.base},list_blocks:{colourPrimary:j.variable},text_blocks:{colourPrimary:j.base}},s={family:"Inter, Noto Sans CJK SC, sans-serif",size:12,weight:"500"};this.themes={light:us.defineTheme("piper",{name:"piper",base:gs.Classic,blockStyles:i,componentStyles:{workspaceBackgroundColour:"#fafafb",toolboxBackgroundColour:"#ffffff",toolboxForegroundColour:"#3a3d42",flyoutBackgroundColour:"#f0f1f3",flyoutForegroundColour:"#3a3d42",flyoutOpacity:1,scrollbarColour:"#c3c6cb",insertionMarkerColour:"#2f6bff",insertionMarkerOpacity:.35},fontStyle:s}),dark:us.defineTheme("piper-dark",{name:"piper-dark",base:gs.Classic,blockStyles:i,componentStyles:{workspaceBackgroundColour:"#141518",toolboxBackgroundColour:"#17181b",toolboxForegroundColour:"#d7d9dc",flyoutBackgroundColour:"#1d1f23",flyoutForegroundColour:"#d7d9dc",flyoutOpacity:1,scrollbarColour:"#41444a",insertionMarkerColour:"#4c82ff",insertionMarkerOpacity:.45},fontStyle:s})};const o=this.themes[document.documentElement.dataset.theme=="dark"?"dark":"light"];this.workspace=cr(t,{toolbox:na(this.level),theme:o,renderer:"zelos",media:"/blockly-media/",grid:{spacing:24,length:2,colour:"#d6dce7",snap:!0},zoom:{controls:!0,wheel:!0,startScale:.82,maxScale:1.5,minScale:.35},trashcan:!0,move:{scrollbars:!0,drag:!0,wheel:!0},sounds:!1});const n=c=>{var u;if(!("type"in c)||!c.type)return c;const p=c.type==="variables_set"?["VALUE"]:c.type==="procedures_defreturn"?["RETURN"]:c.type.startsWith("procedures_call")?(((u=c.extraState)==null?void 0:u.params)??[]).map((r,v)=>"ARG"+v):[],l=Object.fromEntries(p.map(r=>[r,{shadow:{type:"p_input_value"}}]));return{...c,inputs:{...l,...c.inputs}}};this.workspace.registerToolboxCategoryCallback("VARIABLE",c=>dr.flyoutCategory(c,!1).map(n)),this.workspace.registerToolboxCategoryCallback("PIPER_FUNCTIONS",c=>lr.flyoutCategory(c,!1).filter(p=>!("type"in p)||p.type!=="procedures_ifreturn").map(n)),this.minimap=document.createElement("canvas"),this.minimap.className="workspace-minimap",this.minimap.width=112,this.minimap.height=74,this.minimap.title="积木概览 · 点击定位",this.minimap.tabIndex=0,this.minimap.setAttribute("aria-label","积木迷你地图，按 Enter 整理积木"),t.append(this.minimap),this.minimap.onkeydown=c=>{c.key=="Enter"&&this.arrange()},this.workspace.addChangeListener(c=>{if(c instanceof Xt.BlockMove)for(const l of[c.oldParentId,c.newParentId]){const u=l&&this.workspace.getBlockById(l);u&&sa(u)}const p=c instanceof Xt.BlockCreate?c.ids??[]:c instanceof Xt.BlockChange&&(c.element==="mutation"||c.element==="field")?[c.blockId]:[];for(const l of p){const u=l&&this.workspace.getBlockById(l);u&&!u.isShadow()&&(eo(u),sa(u))}}),this.workspace.addChangeListener(c=>{!c.isUiEvent&&!this.workspace.isDragging()&&(this.drawMinimap(),this.validateNumbers(),this.onChange())}),x1.registry.register({id:"piper_breakpoint",scopeType:x1.ScopeType.BLOCK,weight:10,displayText:"设置 / 取消断点",preconditionFn:c=>{var p;return(p=c.block)!=null&&p.previousConnection?"enabled":"hidden"},callback:c=>{const p=c.block;p.data=p.data==="breakpoint"?null:"breakpoint",p.setWarningText(p.data?"断点：运行到此处将暂停。":null,"breakpoint"),this.onChange()}}),x1.registry.register({id:"piper_from_here",scopeType:x1.ScopeType.BLOCK,weight:11,displayText:"从这里仿真运行",preconditionFn:c=>{var p;return(p=c.block)!=null&&p.previousConnection?"enabled":"hidden"},callback:c=>window.dispatchEvent(new CustomEvent("piper-run-from",{detail:c.block.id}))})}setTheme(t){this.workspace.setTheme(this.themes[t?"dark":"light"])}setGripperUnit(t){var e;if(Ce!==t){Ce=t;for(const i of this.workspace.getAllBlocks(!1))(e=i.getField("EFFORT_UNIT"))==null||e.setValue(t);this.workspace.updateToolbox(na(this.level))}}setLevel(t){this.level=t,this.workspace.updateToolbox(na(t))}compile(t){const e=this.workspace.getTopBlocks(!0),i=e.filter(n=>n.type=="p_start");if(i.length!=1)throw new Error("请保留一个“程序开始”，把动作积木连接在它下方。");const s=e.filter(n=>n.type!="p_start"&&!["procedures_defnoreturn","procedures_defreturn"].includes(n.type)&&n.isEnabled());if(s.length)throw new Error("有 "+s.length+" 组积木未连接到程序开始。");const o={};for(const n of e.filter(c=>["procedures_defnoreturn","procedures_defreturn"].includes(c.type)))o[n.getFieldValue("NAME")]={args:n.arguments_||[],body:Ta(n.getInputTargetBlock("STACK")),...n.type=="procedures_defreturn"?{return:Ia(n.getInputTargetBlock("RETURN"))}:{}};return{...t,program:Ta(i[0]),functions:o,workspace:b1.workspaces.save(this.workspace)}}load(t){var e,i;Xt.disable(),this.workspace.clear(),ia=t.functions||{};try{if(t.workspace)b1.workspaces.load(tS(t.workspace),this.workspace);else{let s=30;for(const[c,p]of Object.entries(t.functions||{})){const l=this.newBlock("return"in p?"procedures_defreturn":"procedures_defnoreturn",{NAME:c});(e=p.args)!=null&&e.length&&l.loadExtraState({params:p.args.map(r=>({name:r}))}),"return"in p&&this.attach(l,"RETURN",p.return);const u=this.appendInstructions(p.body);u&&l.getInput("STACK").connection.connect(u.previousConnection),l.moveBy(400,s),s+=180}const o=this.newBlock("p_start",{},"program-start"),n=this.appendInstructions(t.program);n&&o.nextConnection.connect(n.previousConnection),o.moveBy(28,28)}for(const s of this.workspace.getAllBlocks(!1))eo(s),sa(s),(i=s.getField("EFFORT_UNIT"))==null||i.setValue(Ce)}finally{Xt.enable(),this.resize(),this.drawMinimap(),this.validateNumbers()}}newBlock(t,e={},i){const s=this.workspace.newBlock(t,i);for(const[o,n]of Object.entries(e))s.setFieldValue(String(n),o);return s.initSvg(),s.render(),s}attach(t,e,i){var n;const s=(n=t.getInput(e))==null?void 0:n.connection;if(!s)return;if(typeof i=="number"||typeof i=="string"||typeof i=="boolean"){const c=typeof i=="number"?{type:"math_number",fields:{NUM:i}}:typeof i=="string"?{type:"text",fields:{TEXT:i}}:{type:"p_input_boolean",fields:{VALUE:i?"TRUE":"FALSE"}};s.setShadowState(c);return}const o=this.exprBlock(i);s.connect(o.outputConnection)}exprBlock(t){var l,u;if(typeof t=="number")return this.newBlock("math_number",{NUM:t});if(typeof t=="string")return this.newBlock("text",{TEXT:t});if(typeof t=="boolean")return this.newBlock("logic_boolean",{BOOL:t?"TRUE":"FALSE"});if(Array.isArray(t)){const r=this.newBlock("lists_create_with");return r.loadExtraState({itemCount:t.length}),t.forEach((v,f)=>this.attach(r,"ADD"+f,v)),r}if(t!=null&&t.var){const r=this.workspace.getVariable(t.var)||this.workspace.createVariable(t.var);return this.newBlock("variables_get",{VAR:r.getId()})}const e=ZA(t);if(e)return this.newBlock(e.type,e.fields);if(t!=null&&t.get)return this.newBlock("p_sensor",{SENSOR:t.get=="joint"?"j"+t.index:t.get=="ee"?"e"+t.index:t.get});if(t!=null&&t.call){const r=this.newBlock("procedures_callreturn");return r.loadExtraState({name:t.call,params:((l=ia[t.call])==null?void 0:l.args)||[]}),(t.args||[]).forEach((v,f)=>this.attach(r,"ARG"+f,v)),r}if(t!=null&&t.pose_ref){const r=this.newBlock(t.offset?"p_pose_offset_value":"p_pose_value",{POSE:t.pose_ref});return(u=t.offset)==null||u.forEach((v,f)=>this.attach(r,"XYZ"[f],v)),r}const i=t==null?void 0:t.calc,s=(t==null?void 0:t.args)||[];let o,n=[];const c={"+":"ADD","-":"MINUS","*":"MULTIPLY","/":"DIVIDE","**":"POWER"},p={"==":"EQ","!=":"NEQ","<":"LT","<=":"LTE",">":"GT",">=":"GTE"};if(c[i])o=this.newBlock("math_arithmetic",{OP:c[i]}),n=["A","B"];else if(p[i])o=this.newBlock("logic_compare",{OP:p[i]}),n=["A","B"];else if(["and","or"].includes(i))o=this.newBlock("logic_operation",{OP:i.toUpperCase()}),n=["A","B"];else if(i=="not")o=this.newBlock("logic_negate"),n=["BOOL"];else if(["sin","cos","tan","asin","acos","atan"].includes(i))o=this.newBlock("math_trig",{OP:i.toUpperCase()}),n=["NUM"];else if(i=="random")o=this.newBlock("math_random_int"),n=["FROM","TO"];else if(i=="random_float")o=this.newBlock("math_random_float");else if(i=="%")o=this.newBlock("math_modulo"),n=["DIVIDEND","DIVISOR"];else if(["length","empty"].includes(i))o=this.newBlock(i=="length"?"lists_length":"lists_isEmpty"),n=["VALUE"];else if(i=="item")o=this.newBlock("lists_getIndex",{MODE:"GET",WHERE:"FROM_START"}),n=["VALUE","AT"];else{if(i=="list_get")return o=this.newBlock("lists_getIndex",{MODE:s[1],WHERE:s[2]}),this.attach(o,"VALUE",s[0]),o.getInput("AT")&&this.attach(o,"AT",s[3]),o;if(i=="list_repeat")o=this.newBlock("lists_repeat"),n=["ITEM","NUM"];else if(i=="list_reverse")o=this.newBlock("lists_reverse"),n=["LIST"];else{if(i=="list_sort")return o=this.newBlock("lists_sort",{TYPE:s[1],DIRECTION:s[2]}),this.attach(o,"LIST",s[0]),o;if(i=="list_split")return o=this.newBlock("lists_split",{MODE:s[2]}),this.attach(o,"INPUT",s[0]),this.attach(o,"DELIM",s[1]),o;if(i=="list_sublist")return o=this.newBlock("lists_getSublist",{WHERE1:s[1],WHERE2:s[3]}),this.attach(o,"LIST",s[0]),o.getInput("AT1")&&this.attach(o,"AT1",s[2]),o.getInput("AT2")&&this.attach(o,"AT2",s[4]),o;if(["round","ceil","floor"].includes(i))o=this.newBlock("math_round",{OP:{round:"ROUND",ceil:"ROUNDUP",floor:"ROUNDDOWN"}[i]}),n=["NUM"];else{const r={sqrt:"ROOT",abs:"ABS",neg:"NEG",ln:"LN",log10:"LOG10",exp:"EXP"}[i];if(!r)throw new Error("表达式暂不能显示为积木："+i);o=this.newBlock("math_single",{OP:r}),n=["NUM"]}}}return n.forEach((r,v)=>this.attach(o,r,s[v]??0)),o}appendInstructions(t){var s,o;let e=null,i=null;for(const n of t){let c;const p=(u,r={})=>this.newBlock(u,r,n.id),l=(u,r)=>this.attach(c,u,r);switch(n.op){case"enable":case"disable":case"home":case"zero":case"rest":c=p("p_"+n.op);break;case"speed":c=p("p_speed"),l("VALUE",n.value);break;case"wait":c=p("p_wait"),l("SECONDS",n.seconds);break;case"wait_until":c=p("p_wait_until"),l("CONDITION",n.condition),l("TIMEOUT",n.timeout||10);break;case"print":c=p("p_print"),l("VALUE",n.value);break;case"joint":case"relative_joint":c=p(n.op=="joint"?"p_joint":"p_relative",{J:n.joint}),l("ANGLE",n.angle);break;case"movej":typeof n.pose=="object"?(c=p("p_move_value",{MODE:"movej"}),l("POSE",n.pose)):n.pose?c=p("p_pose",{POSE:n.pose}):(c=p("p_movej"),n.q.forEach((u,r)=>l("Q"+(r+1),u)));break;case"linear_pose":if(typeof n.pose=="object"){c=p("p_move_value",{MODE:"linear_pose"}),l("POSE",n.pose);break}c=p(n.offset?"p_offset_pose":"p_linear_pose",{POSE:n.pose}),n.offset&&n.offset.forEach((u,r)=>l("XYZ"[r],u));break;case"shift":c=p("p_shift",{FRAME:n.frame||"base"}),n.delta.forEach((u,r)=>l("XYZ"[r],u));break;case"movel":c=p(n.rpy?"p_pose6":"p_xyz"),n.xyz.forEach((u,r)=>l("XYZ"[r],u)),(s=n.rpy)==null||s.forEach((u,r)=>l("R"+"XYZ"[r],u));break;case"rotate":c=p("p_rotate",{FRAME:n.frame||"base",AXIS:n.axis||"z"}),l("ANGLE",n.angle);break;case"grasp_check":c=p("p_grasp_check",{KIND:n.kind});break;case"gripper":c=p("p_gripper"),l("WIDTH",n.width),l("EFFORT",n.effort??.3);break;case"record":c=p("p_record",{NAME:n.name});break;case"set":case"change":{const u=this.workspace.getVariable(n.name)||this.workspace.createVariable(n.name);c=p(n.op=="set"?"variables_set":"math_change",{VAR:u.getId()}),l(n.op=="set"?"VALUE":"DELTA",n.value);break}case"repeat":c=p("controls_repeat_ext"),l("TIMES",n.count);break;case"for":{const u=this.workspace.getVariable(n.name)||this.workspace.createVariable(n.name);c=p("controls_for",{VAR:u.getId()}),l("FROM",n.start),l("TO",n.end),l("BY",n.step);break}case"while":c=p("controls_whileUntil",{MODE:n.until?"UNTIL":"WHILE"}),l("BOOL",n.condition);break;case"if":c=p("controls_if"),c.loadExtraState({hasElse:!0}),l("IF0",n.condition);for(const[u,r]of[["DO0",n.then],["ELSE",n.else]]){const v=this.appendInstructions(r||[]);v&&c.getInput(u).connection.connect(v.previousConnection)}break;case"call":c=p("procedures_callnoreturn"),c.loadExtraState({name:n.name,params:((o=ia[n.name])==null?void 0:o.args)||[]}),(n.args||[]).forEach((u,r)=>l("ARG"+r,u));break;case"list_remove":c=p("lists_getIndex",{MODE:"REMOVE",WHERE:n.where||"FROM_START"}),l("VALUE",n.list),c.getInput("AT")&&l("AT",n.index||1);break;case"list_set":c=p("lists_setIndex",{MODE:n.mode||"SET",WHERE:n.where||"FROM_START"}),l("LIST",n.list||{var:n.name}),l("TO",n.value),c.getInput("AT")&&l("AT",n.index||1);break;default:throw new Error("导入指令不支持："+n.op)}if(n.body){const u=this.appendInstructions(n.body);u&&c.getInput("DO").connection.connect(u.previousConnection)}n.breakpoint&&(c.data="breakpoint",c.setWarningText("断点")),e||(e=c),i&&i.nextConnection.connect(c.previousConnection),i=c}return e}highlight(t){this.workspace.highlightBlock(t)}error(t,e){const i=this.workspace.getBlockById(t);i==null||i.setWarningText(e,"runtime"),this.highlight(t),i&&this.workspace.centerOnBlock(t)}resize(){pr(this.workspace)}serialize(){return b1.workspaces.save(this.workspace)}undo(t=!1){this.workspace.undo(t)}arrange(){this.workspace.cleanUp()}search(t){const e=this.workspace.getAllBlocks(!1).filter(i=>i.toString().includes(t));return e[0]&&(this.workspace.centerOnBlock(e[0].id),this.highlight(e[0].id)),e.length}validateNumbers(){var t;if(this.limits.length)for(const e of this.workspace.getAllBlocks(!1)){let i=null;if(e.type=="p_joint"){const s=e.getInputTargetBlock("ANGLE");if((s==null?void 0:s.type)=="math_number"){const o=Number(e.getFieldValue("J"))-1,n=Number(s.getFieldValue("NUM")),[c,p]=this.limits[o];(n<c||n>p)&&(i=`J${o+1} 范围 ${c.toFixed(1)}°～${p.toFixed(1)}°。`)}}if(e.type=="p_movej")for(let s=0;s<Ra;s++){const o=e.getInputTargetBlock("Q"+(s+1));if((o==null?void 0:o.type)=="math_number"){const n=Number(o.getFieldValue("NUM")),[c,p]=this.limits[s];(n<c||n>p)&&(i=`J${s+1} 范围 ${c.toFixed(1)}°～${p.toFixed(1)}°。`)}}e.setWarningText(i,"input-limit"),(t=e.getSvgRoot())==null||t.classList.toggle("piper-invalid",!!i)}}drawMinimap(){const t=this.workspace.getAllBlocks(!1),e=this.minimap.getContext("2d");if(e.clearRect(0,0,112,74),!t.length)return;const i=t.map(l=>({b:l,p:l.getRelativeToSurfaceXY(),s:l.getHeightWidth()})),s=Math.min(...i.map(l=>l.p.x)),o=Math.min(...i.map(l=>l.p.y)),n=Math.max(...i.map(l=>l.p.x+l.s.width)),c=Math.max(...i.map(l=>l.p.y+l.s.height)),p=Math.min(102/Math.max(1,n-s),64/Math.max(1,c-o));for(const l of i)e.fillStyle=l.b.getColour(),e.globalAlpha=.65,e.fillRect(5+(l.p.x-s)*p,5+(l.p.y-o)*p,Math.max(1,l.s.width*p),Math.max(1,Math.min(l.s.height,28)*p));e.globalAlpha=1,this.minimap.onclick=l=>{const u=(l.offsetX-5)/p+s,r=(l.offsetY-5)/p+o,v=[...i].sort((f,_)=>Math.hypot(f.p.x-u,f.p.y-r)-Math.hypot(_.p.x-u,_.p.y-r))[0];this.workspace.centerOnBlock(v.b.id),this.highlight(v.b.id)}}}const S1={X:new k(1,0,0),Y:new k(0,1,0),Z:new k(0,0,1)},Xe={X:15162200,Y:3843949,Z:4425197};class bP{constructor(t,e){m(this,"object");m(this,"root",new Ft);m(this,"jointRoot",new Ft);m(this,"elbowRoot",new Ft);m(this,"jointRing");m(this,"mode","combined");m(this,"space","world");m(this,"enabled",!0);m(this,"dragging",!1);m(this,"onChange",()=>{});m(this,"onJointChange",t=>{});m(this,"onElbowChange",t=>{});m(this,"onGesture",(t,e,i=!1)=>{});m(this,"canStart",()=>!0);m(this,"onEffectorGrab",()=>{});m(this,"pickEffector",()=>null);m(this,"handles",[]);m(this,"jointHandle");m(this,"elbowHandle");m(this,"elbow");m(this,"elbowDot");m(this,"freeHandle");m(this,"joint");m(this,"gesture");m(this,"hovered");m(this,"ray",new Je);m(this,"pointer",new ct);m(this,"size",1);m(this,"jointRequested",!1);m(this,"rect");m(this,"pendingElbow");m(this,"pendingChange",!1);m(this,"pendingJoint");m(this,"pendingHover",null);m(this,"lastInputAt",0);m(this,"pointerMovesSeen",0);m(this,"pointerDown",t=>{var O;if(t.button!==0||this.gesture||!this.enabled)return;const e=this.pick(t);if(!e||!this.canStart())return;const i=e.handle.kind,s=i==="joint"?this.joint:i==="elbow"?this.elbow:void 0;if(!s&&!this.object)return;e.effector&&this.onEffectorGrab();const o=s?s.position.clone():this.object.getWorldPosition(new k),n=((O=this.object)==null?void 0:O.getWorldQuaternion(new Rt))||new Rt,c=s?s.axis.clone():S1[e.handle.axis].clone();!s&&this.space==="local"&&c.applyQuaternion(n);const p=o.clone().addScaledVector(c,e.point.clone().sub(o).dot(c)),l=c.clone(),u=p.clone();i==="free"?(this.camera.getWorldDirection(l),u.copy(e.point)):i==="translate"&&(l.copy(this.camera.position).sub(o),l.addScaledVector(c,-l.dot(c)),l.lengthSq()<1e-8&&(l.copy(this.camera.up),l.addScaledVector(c,-l.dot(c))),l.normalize(),u.copy(o));const r=new go().setFromNormalAndCoplanarPoint(l,u),v=this.ray.ray.intersectPlane(r,new k)||e.point.clone(),f=this.pixelsToWorld(e.point,1),_=this.screen(e.point.clone().addScaledVector(c,f)).sub(this.screen(e.point.clone().addScaledVector(c,-f))).multiplyScalar(.5);_.multiplyScalar(f/Math.max(.25,_.lengthSq()));const T=Math.abs(this.camera.position.clone().sub(p).normalize().dot(c)),y=e.point.clone().sub(p),E=Math.max(1e-4,y.length());y.lengthSq()<1e-10&&y.set(1,0,0),y.normalize();const w=new k().crossVectors(c,y).normalize(),A={pointer:t.pointerId,kind:i,axis:c,origin:o,position:o.clone(),quaternion:n,plane:r,startPoint:v,rotationU:y,rotationV:w,rotationCenter:p,radius:E,angle:0,startMouse:new ct(t.clientX,t.clientY),lastMouse:new ct(t.clientX,t.clientY),axisGain:_,depthAxis:this.ray.ray.direction.clone(),shiftMode:!!t.shiftKey,rotationOffset:new ct,rotationFallback:T<.25,rotationDegenerate:T<.001,startJoint:(s==null?void 0:s.angle)||0,lower:(s==null?void 0:s.lower)??-1/0,upper:(s==null?void 0:s.upper)??1/0,rect:{left:this.rect.left,top:this.rect.top,width:this.rect.width,height:this.rect.height}};if((i==="rotate"||i==="joint"||i==="elbow")&&A.rotationFallback){A.rotationCenter.copy(o),A.radius=i==="elbow"?this.elbowRoot.scale.x:i==="joint"?this.jointRoot.scale.x:(.69+["X","Y","Z"].indexOf(e.handle.axis)*.035)*this.root.scale.x;const P=this.projectedRotation(A,new ct(t.clientX,t.clientY),Math.PI/2);A.rotationU.applyAxisAngle(c,P),A.rotationV.crossVectors(c,A.rotationU).normalize(),A.rotationOffset.set(t.clientX,t.clientY).sub(this.screen(A.rotationCenter.clone().addScaledVector(A.rotationU,A.radius)))}this.gesture=A,this.pendingHover=null,this.pendingElbow=void 0,this.pendingChange=!1,this.pendingJoint=void 0,this.dragging=!0,this.setHover(e.handle),this.canvas.style.cursor="grabbing",t.preventDefault(),t.stopImmediatePropagation(),this.canvas.setPointerCapture(t.pointerId),this.onGesture(!0,i)});m(this,"pointerMove",t=>{var o;const e=this.gesture;if(!e){t.buttons===0&&(this.pendingHover={clientX:t.clientX,clientY:t.clientY});return}if(t.pointerId!==e.pointer)return;if(t.type==="pointermove"&&this.pointerMovesSeen++,t.preventDefault(),t.stopImmediatePropagation(),this.setRay(t),e.kind==="free"){this.moveFree(t,e);return}const i=new ct(t.clientX,t.clientY),s=i.distanceTo(e.lastMouse);if(s!==0){if(e.kind==="translate"){const n=e.axisGain.dot(i.clone().sub(e.startMouse));this.setWorldPosition(e.position.clone().addScaledVector(e.axis,n)),this.queueChange()}else{if(e.rotationDegenerate){e.lastMouse.set(t.clientX,t.clientY);return}const n=(o=this.ray.ray.intersectPlane(e.plane,new k))==null?void 0:o.sub(e.rotationCenter),c=Math.abs(this.ray.ray.direction.dot(e.axis)),p=Math.min(Math.PI/2,2*s*this.pixelsToWorld(e.rotationCenter,1)/e.radius);let l;if(!e.rotationFallback&&c>.12&&n&&n.length()>e.radius*.1){const u=Math.atan2(n.dot(e.rotationV),n.dot(e.rotationU));l=u+Math.PI*2*Math.round((e.angle-u)/(Math.PI*2)),Math.abs(l-e.angle)>p&&(l=void 0)}if(e.angle=l??this.projectedRotation(e,i,p),e.kind==="elbow")this.pendingElbow=e.startJoint+st.radToDeg(e.angle),this.elbow&&(this.elbow.angle=this.pendingElbow),this.lastInputAt=performance.now();else if(e.kind==="joint")this.pendingJoint=st.clamp(e.startJoint+st.radToDeg(e.angle),e.lower,e.upper),this.lastInputAt=performance.now();else if(this.object){const u=new Rt().setFromAxisAngle(e.axis,e.angle).multiply(e.quaternion);this.object.parent&&u.premultiply(this.object.parent.getWorldQuaternion(new Rt).invert()),this.object.quaternion.copy(u).normalize(),this.queueChange()}}e.lastMouse.set(t.clientX,t.clientY)}});m(this,"wheel",t=>{const e=this.gesture;if(!e||e.kind!=="free"||!this.object)return;t.preventDefault(),t.stopImmediatePropagation();const i=t.deltaY*(t.deltaMode===1?16:t.deltaMode===2?this.canvas.clientHeight:1),s=e.depthAxis.clone().multiplyScalar(i*.1*this.pixelsToWorld(e.startPoint,1)),o=this.object.getWorldPosition(new k).add(s);this.setWorldPosition(o),e.position.copy(o),e.plane.setFromNormalAndCoplanarPoint(e.plane.normal,e.startPoint.clone().add(s)),this.setRay({clientX:e.lastMouse.x,clientY:e.lastMouse.y}),this.ray.ray.intersectPlane(e.plane,e.startPoint),this.queueChange()});m(this,"pointerUp",t=>{!this.gesture||t.pointerId!==this.gesture.pointer||(t.preventDefault(),t.stopImmediatePropagation(),(t.clientX!==this.gesture.lastMouse.x||t.clientY!==this.gesture.lastMouse.y)&&this.pointerMove(t),this.flushInput(),this.finish(!1))});m(this,"pointerCancel",t=>{var e;((e=this.gesture)==null?void 0:e.pointer)===t.pointerId&&(t.stopImmediatePropagation(),this.finish(!0))});m(this,"lostCapture",t=>{var e;((e=this.gesture)==null?void 0:e.pointer)===t.pointerId&&this.finish(!0)});m(this,"visibilityChange",()=>{document.hidden&&this.cancel()});m(this,"cancel",()=>{this.gesture&&this.finish(!0)});this.camera=t,this.canvas=e,this.root.name="teaching-six-dof",this.root.visible=!1,this.jointRoot.name="teaching-joint-ring",this.jointRoot.visible=!1,this.freeHandle=this.handle("free","Z",15265528);const i=this.mesh(new Aa(.14,.14,.14),15265528);i.renderOrder=26,this.freeHandle.node.add(i),this.freeHandle.materials.push(i.material),this.freeHandle.picker.geometry=new la(.13,12,8),this.root.add(this.freeHandle.node);for(const o of["X","Y","Z"]){const n=this.handle("translate",o,Xe[o]),c=this.mesh(new is(.012,.012,.67,8),Xe[o]);c.position.y=.535;const p=this.mesh(new g0(.055,.18,14),Xe[o]);p.position.y=.96,c.renderOrder=24,p.renderOrder=24,n.node.add(c,p),n.materials.push(c.material,p.material),n.node.quaternion.setFromUnitVectors(new k(0,1,0),S1[o]),n.picker.geometry=new is(.065,.065,.95,8),n.picker.position.y=.59,this.root.add(n.node);const l=this.handle("rotate",o,Xe[o]),u=.69+["X","Y","Z"].indexOf(o)*.035,r=this.mesh(new xe(u,.012,8,96),Xe[o]);r.material.transparent=!0,r.material.opacity=.82,l.node.add(r),l.materials.push(r.material),l.node.quaternion.setFromUnitVectors(new k(0,0,1),S1[o]),l.picker.geometry=new xe(u,.045,6,72),this.root.add(l.node)}this.jointHandle=this.handle("joint","Z",15576633),this.jointRing=this.mesh(new xe(1,.018,8,96),15576633),this.jointRing.name="joint-drag-handle",this.jointHandle.node.add(this.jointRing),this.jointHandle.materials.push(this.jointRing.material),this.jointHandle.picker.geometry=new xe(1,.075,6,72),this.jointRoot.add(this.jointHandle.node),this.elbowRoot.name="teaching-elbow-swivel",this.elbowRoot.visible=!1,this.elbowHandle=this.handle("elbow","Z",10118623);const s=this.mesh(new xe(1,.018,8,96),10118623);s.material.transparent=!0,s.material.opacity=.65,this.elbowHandle.node.add(s),this.elbowHandle.materials.push(s.material),this.elbowHandle.picker.geometry=new xe(1,.09,8,96),this.elbowDot=this.mesh(new la(.11,16,12),12027130),this.elbowHandle.node.add(this.elbowDot),this.elbowHandle.materials.push(this.elbowDot.material),this.elbowRoot.add(this.elbowHandle.node),this.canvas.addEventListener("pointerdown",this.pointerDown,!0),this.canvas.addEventListener("pointermove",this.pointerMove,!0),this.canvas.addEventListener("pointerup",this.pointerUp,!0),this.canvas.addEventListener("pointercancel",this.pointerCancel,!0),this.canvas.addEventListener("lostpointercapture",this.lostCapture),this.canvas.addEventListener("wheel",this.wheel,{capture:!0,passive:!1}),window.addEventListener("blur",this.cancel),document.addEventListener("visibilitychange",this.visibilityChange)}mesh(t,e){const i=new tt(t,new Zt({color:e,depthTest:!1,depthWrite:!1,toneMapped:!1}));return i.renderOrder=20,i}handle(t,e,i){const s=new Ft;s.name=`${t}-${e}`;const o=new tt(new P1,new Zt({visible:!1}));o.name=`pick-${t}-${e}`,s.add(o);const n={kind:t,axis:e,node:s,picker:o,materials:[],colour:i};return this.handles.push(n),n}getHelper(){return this.root}get activeKind(){var t;return((t=this.gesture)==null?void 0:t.kind)??null}setSize(t){this.size=t}attach(t){return this.object=t,this.root.visible=!0,this.update(),this}detach(){return this.cancel(),this.object=void 0,this.root.visible=!1,this.setHover(void 0),this}setMode(t){this.mode!==t&&this.cancel(),this.mode=t,this.update()}setSpace(t){this.space!==t&&this.cancel(),this.space=t,this.update()}setEnabled(t){this.enabled!==t&&(t||this.cancel(),this.enabled=t,this.update())}setJoint(t){!t&&!this.jointRequested&&!this.joint||(this.jointRequested=!!t,!this.gesture&&t&&(this.joint={...t,position:t.position.clone(),axis:t.axis.clone().normalize()}),!t&&!this.gesture&&(this.joint=void 0))}setElbow(t){var e;((e=this.gesture)==null?void 0:e.kind)!=="elbow"&&(this.elbow=t?{...t,position:t.position.clone(),axis:t.axis.clone().normalize(),u:t.u.clone().normalize()}:void 0)}availableHandles(){return this.handles.filter(t=>t.kind==="elbow"?this.elbowRoot.visible:t.kind==="joint"?this.jointRoot.visible:this.root.visible&&t.node.visible)}pixelsToWorld(t,e){var i,s;return Math.max(1e-5,this.camera.position.distanceTo(t)*2*Math.tan(st.degToRad(this.camera.fov/2))*e/Math.max(1,((s=((i=this.gesture)==null?void 0:i.rect)||this.rect)==null?void 0:s.height)||this.canvas.clientHeight))}update(){this.rect=this.canvas.getBoundingClientRect(),this.object&&(this.object.updateWorldMatrix(!0,!1),this.object.getWorldPosition(this.root.position),this.space==="local"?this.object.getWorldQuaternion(this.root.quaternion):this.root.quaternion.identity(),this.root.scale.setScalar(this.pixelsToWorld(this.root.position,82*this.size))),this.root.visible=!!this.object&&this.enabled;for(const t of this.handles)t.kind!=="joint"&&t.kind!=="elbow"&&(t.node.visible=t.kind==="free"||this.mode==="combined"||this.mode===t.kind);if(this.jointRoot.visible=this.enabled&&this.jointRequested&&!!this.joint,this.joint&&(this.jointRoot.position.copy(this.joint.position),this.jointRoot.quaternion.setFromUnitVectors(new k(0,0,1),this.joint.axis),this.jointRoot.scale.setScalar(this.pixelsToWorld(this.joint.position,50*this.size))),this.elbowRoot.visible=this.enabled&&!!this.elbow&&this.elbow.radius>.005,this.elbow){const t=this.elbow,e=new k().crossVectors(t.axis,t.u).normalize(),i=new e1().makeBasis(t.u,e,t.axis);this.elbowRoot.position.copy(t.position),this.elbowRoot.quaternion.setFromRotationMatrix(i),this.elbowRoot.scale.setScalar(t.radius);const s=st.degToRad(t.angle);this.elbowDot.position.set(Math.cos(s),Math.sin(s),0)}this.root.updateMatrixWorld(!0),this.jointRoot.updateMatrixWorld(!0),this.elbowRoot.updateMatrixWorld(!0)}setRay(t){var i;const e=((i=this.gesture)==null?void 0:i.rect)||this.rect||this.canvas.getBoundingClientRect();this.pointer.set((t.clientX-e.left)/e.width*2-1,-(t.clientY-e.top)/e.height*2+1),this.ray.setFromCamera(this.pointer,this.camera)}pick(t){if(!this.enabled)return;this.update(),this.setRay(t);const e=this.availableHandles(),i=this.pickHit(this.ray,e),s=this.object?this.pickEffector(this.ray):null;if(s){const o=e.flatMap(p=>p.node.children.filter(l=>l instanceof tt&&l!==p.picker)),n=this.ray.intersectObjects(o,!1),c=n.find(p=>p.object.parent===this.freeHandle.node)||n.find(p=>e.some(l=>l.kind==="translate"&&p.object.parent===l.node))||n[0];return c?{handle:e.find(l=>c.object.parent===l.node),point:c.point,effector:!1}:{handle:this.freeHandle,point:s,effector:!0}}if(i)return{handle:e.find(o=>o.picker===i.object),point:i.point,effector:!1}}pickHit(t,e){const i=t.intersectObjects(e.map(s=>s.picker),!1);return i.find(s=>s.object===this.freeHandle.picker)||i.find(s=>e.some(o=>o.kind==="translate"&&o.picker===s.object))||i[0]}setHover(t){if(this.hovered!==t){if(this.hovered)for(const e of this.hovered.materials)e.color.setHex(this.hovered.colour);if(this.hovered=t,t)for(const e of t.materials)e.color.setHex(16767338);this.canvas.style.cursor=t?"grab":""}}screen(t){var s;const e=t.clone().project(this.camera),i=((s=this.gesture)==null?void 0:s.rect)||this.rect||this.canvas.getBoundingClientRect();return new ct(i.left+(e.x+1)*i.width/2,i.top+(1-e.y)*i.height/2)}getHandleScreenPositions(){var i,s;this.update();const t={},e=this.availableHandles();for(const o of e){if(o.kind==="free"){const p=this.screen(this.root.position);t.center={x:p.x,y:p.y,dragTo:{x:p.x+18,y:p.y-12},hit:((i=this.pick({clientX:p.x,clientY:p.y}))==null?void 0:i.handle)===o};continue}const n=o.kind==="joint"||o.kind==="elbow"?1:.69+["X","Y","Z"].indexOf(o.axis)*.035,c=o.kind==="translate"?[new k(0,.98,0),new k(0,.88,0)]:Array.from({length:32},(p,l)=>new k(Math.cos((l+.35)*Math.PI/16)*n,Math.sin((l+.35)*Math.PI/16)*n,0));for(const p of c){const l=o.node.localToWorld(p.clone()),u=this.screen(l),r=this.canvas.getBoundingClientRect();if(u.x<r.left+6||u.x>r.right-6||u.y<r.top+6||u.y>r.bottom-6)continue;const v=new Je;v.setFromCamera(new ct((u.x-r.left)/r.width*2-1,-(u.y-r.top)/r.height*2+1),this.camera);const f=this.pickHit(v,e);if((f==null?void 0:f.object)!==o.picker)continue;let _;if(o.kind==="translate"){const E=S1[o.axis].clone().applyQuaternion(this.root.quaternion);_=l.clone().addScaledVector(E,.018)}else _=o.node.localToWorld(p.clone().applyAxisAngle(new k(0,0,1),.15));const T=this.screen(_),y=o.kind==="elbow"?"elbow":o.kind==="joint"?"joint":`${o.kind==="translate"?"t":"r"}${o.axis.toLowerCase()}`;if(!(T.distanceTo(u)<3&&o.kind!=="translate")){t[y]={x:u.x,y:u.y,dragTo:{x:T.x,y:T.y},hit:!0};break}}if(o.kind==="rotate")for(let p=0;p<360;p+=15){const l=st.degToRad(p),u=new k(Math.cos(l)*n,Math.sin(l)*n,0),r=this.screen(o.node.localToWorld(u.clone())),v=this.screen(o.node.localToWorld(u.clone().applyAxisAngle(new k(0,0,1),.15)));t[`r${o.axis.toLowerCase()}_${p}`]={x:r.x,y:r.y,dragTo:{x:v.x,y:v.y},hit:((s=this.pick({clientX:r.x,clientY:r.y}))==null?void 0:s.handle)===o}}}return t}getScreenHit(t,e){const i=this.pick({clientX:t,clientY:e});return i?{kind:i.handle.kind,axis:i.handle.axis,effector:i.effector}:null}isEffectorScreenPoint(t,e){var i;return!!((i=this.getScreenHit(t,e))!=null&&i.effector)}setWorldPosition(t){this.object&&this.object.position.copy(this.object.parent?this.object.parent.worldToLocal(t.clone()):t)}moveFree(t,e){if(this.object){if(t.shiftKey){const i=t.clientX-e.lastMouse.x,s=t.clientY-e.lastMouse.y,o=Math.abs(i)>Math.abs(s)?i:-s,n=e.depthAxis.clone().multiplyScalar(o*this.pixelsToWorld(e.startPoint,1)),c=this.object.getWorldPosition(new k).add(n);e.plane.setFromNormalAndCoplanarPoint(e.plane.normal,e.startPoint.clone().add(n)),this.setWorldPosition(c),e.position.copy(c),this.ray.ray.intersectPlane(e.plane,e.startPoint),e.shiftMode=!0}else{if(e.shiftMode){const s=new Je,o=e.rect;s.setFromCamera(new ct((e.lastMouse.x-o.left)/o.width*2-1,-(e.lastMouse.y-o.top)/o.height*2+1),this.camera),s.ray.intersectPlane(e.plane,e.startPoint),this.object.getWorldPosition(e.position),e.shiftMode=!1}const i=this.ray.ray.intersectPlane(e.plane,new k);if(!i)return;this.setWorldPosition(e.position.clone().add(i).sub(e.startPoint))}e.lastMouse.set(t.clientX,t.clientY),this.queueChange()}}projectedRotation(t,e,i){const s=e.x-t.rotationOffset.x,o=e.y-t.rotationOffset.y,n=new k,c=t.rect,p=y=>{n.copy(t.rotationCenter).addScaledVector(t.rotationU,Math.cos(y)*t.radius).addScaledVector(t.rotationV,Math.sin(y)*t.radius).project(this.camera);const E=c.left+(n.x+1)*c.width/2-s,w=c.top+(1-n.y)*c.height/2-o;return E*E+w*w+.002*(y-t.angle)**2},l=Math.max(1,Math.ceil(i/(Math.PI/40))),u=i/l;let r=t.angle,v=p(r);for(let y=-l;y<=l;y++){const E=t.angle+y*u,w=p(E);w<v&&(r=E,v=w)}let f=Math.max(t.angle-i,r-u),_=Math.min(t.angle+i,r+u);for(let y=0;y<10;y++){const E=f+(_-f)/3,w=_-(_-f)/3;p(E)<p(w)?_=w:f=E}const T=(f+_)/2;return p(T)<v?T:r}queueChange(){this.pendingChange=!0,this.lastInputAt=performance.now()}flushInput(){var s;if(!this.enabled){this.pendingElbow=void 0,this.pendingChange=!1,this.pendingJoint=void 0,this.pendingHover=null;return}const t=this.pendingElbow;this.pendingElbow=void 0;const e=this.pendingJoint,i=this.pendingChange;if(this.pendingJoint=void 0,this.pendingChange=!1,t!==void 0?this.onElbowChange(t):e!==void 0?this.onJointChange(e):i&&this.onChange(),!this.gesture&&this.pendingHover){const o=this.pendingHover;this.pendingHover=null,this.setHover((s=this.pick(o))==null?void 0:s.handle)}}finish(t){const e=this.gesture;e&&(t||this.flushInput(),this.pendingElbow=void 0,this.pendingChange=!1,this.pendingJoint=void 0,this.pendingHover=null,this.gesture=void 0,this.dragging=!1,this.canvas.hasPointerCapture(e.pointer)&&this.canvas.releasePointerCapture(e.pointer),this.canvas.style.cursor="",this.setHover(void 0),this.onGesture(!1,e.kind,t),this.update())}dispose(){this.cancel(),this.canvas.removeEventListener("pointerdown",this.pointerDown,!0),this.canvas.removeEventListener("pointermove",this.pointerMove,!0),this.canvas.removeEventListener("pointerup",this.pointerUp,!0),this.canvas.removeEventListener("pointercancel",this.pointerCancel,!0),this.canvas.removeEventListener("lostpointercapture",this.lostCapture),this.canvas.removeEventListener("wheel",this.wheel,!0),window.removeEventListener("blur",this.cancel),document.removeEventListener("visibilitychange",this.visibilityChange);for(const t of[this.root,this.jointRoot,this.elbowRoot])t.traverse(e=>{e instanceof tt&&(e.geometry.dispose(),e.material.dispose())})}}function oo(d,t){if(t===M0)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),d;if(t===pa||t===Mo){let e=d.getIndex();if(e===null){const n=[],c=d.getAttribute("position");if(c!==void 0){for(let p=0;p<c.count;p++)n.push(p);d.setIndex(n),e=d.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),d}const i=e.count-2,s=[];if(t===pa)for(let n=1;n<=i;n++)s.push(e.getX(0)),s.push(e.getX(n)),s.push(e.getX(n+1));else for(let n=0;n<i;n++)n%2===0?(s.push(e.getX(n)),s.push(e.getX(n+1)),s.push(e.getX(n+2))):(s.push(e.getX(n+2)),s.push(e.getX(n+1)),s.push(e.getX(n)));s.length/3!==i&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");const o=d.clone();return o.setIndex(s),o.clearGroups(),o}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",t),d}function OP(d,t=Math.PI/3){const e=Math.cos(t),i=(1+1e-10)*100,s=[new k,new k,new k],o=new k,n=new k,c=new k,p=new k;function l(T){const y=~~(T.x*i),E=~~(T.y*i),w=~~(T.z*i);return`${y},${E},${w}`}const u=d.index?d.toNonIndexed():d,r=u.attributes.position,v={};for(let T=0,y=r.count/3;T<y;T++){const E=3*T,w=s[0].fromBufferAttribute(r,E+0),A=s[1].fromBufferAttribute(r,E+1),O=s[2].fromBufferAttribute(r,E+2);o.subVectors(O,A),n.subVectors(w,A);const P=new k().crossVectors(o,n).normalize();for(let R=0;R<3;R++){const I=s[R],N=l(I);N in v||(v[N]=[]),v[N].push(P)}}const f=new Float32Array(r.count*3),_=new Qe(f,3,!1);for(let T=0,y=r.count/3;T<y;T++){const E=3*T,w=s[0].fromBufferAttribute(r,E+0),A=s[1].fromBufferAttribute(r,E+1),O=s[2].fromBufferAttribute(r,E+2);o.subVectors(O,A),n.subVectors(w,A),c.crossVectors(o,n).normalize();for(let P=0;P<3;P++){const R=s[P],I=l(R),N=v[I];p.set(0,0,0);for(let F=0,_t=N.length;F<_t;F++){const at=N[F];c.dot(at)>e&&p.add(at)}p.normalize(),_.setXYZ(E+P,p.x,p.y,p.z)}}return u.setAttribute("normal",_),u}class RP extends v0{constructor(t){super(t),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new kP(e)}),this.register(function(e){return new NP(e)}),this.register(function(e){return new zP(e)}),this.register(function(e){return new XP(e)}),this.register(function(e){return new ZP(e)}),this.register(function(e){return new VP(e)}),this.register(function(e){return new UP(e)}),this.register(function(e){return new FP(e)}),this.register(function(e){return new BP(e)}),this.register(function(e){return new PP(e)}),this.register(function(e){return new jP(e)}),this.register(function(e){return new DP(e)}),this.register(function(e){return new qP(e)}),this.register(function(e){return new GP(e)}),this.register(function(e){return new CP(e)}),this.register(function(e){return new $P(e)}),this.register(function(e){return new WP(e)})}load(t,e,i,s){const o=this;let n;if(this.resourcePath!=="")n=this.resourcePath;else if(this.path!==""){const l=t1.extractUrlBase(t);n=t1.resolveURL(l,this.path)}else n=t1.extractUrlBase(t);this.manager.itemStart(t);const c=function(l){s?s(l):console.error(l),o.manager.itemError(t),o.manager.itemEnd(t)},p=new vo(this.manager);p.setPath(this.path),p.setResponseType("arraybuffer"),p.setRequestHeader(this.requestHeader),p.setWithCredentials(this.withCredentials),p.load(t,function(l){try{o.parse(l,n,function(u){e(u),o.manager.itemEnd(t)},c)}catch(u){c(u)}},i,c)}setDRACOLoader(t){return this.dracoLoader=t,this}setKTX2Loader(t){return this.ktx2Loader=t,this}setMeshoptDecoder(t){return this.meshoptDecoder=t,this}register(t){return this.pluginCallbacks.indexOf(t)===-1&&this.pluginCallbacks.push(t),this}unregister(t){return this.pluginCallbacks.indexOf(t)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(t),1),this}parse(t,e,i,s){let o;const n={},c={},p=new TextDecoder;if(typeof t=="string")o=JSON.parse(t);else if(t instanceof ArrayBuffer)if(p.decode(new Uint8Array(t,0,4))===Do){try{n[$.KHR_BINARY_GLTF]=new KP(t)}catch(r){s&&s(r);return}o=JSON.parse(n[$.KHR_BINARY_GLTF].content)}else o=JSON.parse(p.decode(t));else o=t;if(o.asset===void 0||o.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const l=new ck(o,{path:e||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){const r=this.pluginCallbacks[u](l);r.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),c[r.name]=r,n[r.name]=!0}if(o.extensionsUsed)for(let u=0;u<o.extensionsUsed.length;++u){const r=o.extensionsUsed[u],v=o.extensionsRequired||[];switch(r){case $.KHR_MATERIALS_UNLIT:n[r]=new HP;break;case $.KHR_DRACO_MESH_COMPRESSION:n[r]=new YP(o,this.dracoLoader);break;case $.KHR_TEXTURE_TRANSFORM:n[r]=new JP;break;case $.KHR_MESH_QUANTIZATION:n[r]=new QP;break;default:v.indexOf(r)>=0&&c[r]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+r+'".')}}l.setExtensions(n),l.setPlugins(c),l.parse(i,s)}parseAsync(t,e){const i=this;return new Promise(function(s,o){i.parse(t,e,s,o)})}}function IP(){let d={};return{get:function(t){return d[t]},add:function(t,e){d[t]=e},remove:function(t){delete d[t]},removeAll:function(){d={}}}}const $={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class CP{constructor(t){this.parser=t,this.name=$.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const t=this.parser,e=this.parser.json.nodes||[];for(let i=0,s=e.length;i<s;i++){const o=e[i];o.extensions&&o.extensions[this.name]&&o.extensions[this.name].light!==void 0&&t._addNodeRef(this.cache,o.extensions[this.name].light)}}_loadLight(t){const e=this.parser,i="light:"+t;let s=e.cache.get(i);if(s)return s;const o=e.json,p=((o.extensions&&o.extensions[this.name]||{}).lights||[])[t];let l;const u=new Bt(16777215);p.color!==void 0&&u.setRGB(p.color[0],p.color[1],p.color[2],ee);const r=p.range!==void 0?p.range:0;switch(p.type){case"directional":l=new be(u),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new mo(u),l.distance=r;break;case"spot":l=new m0(u),l.distance=r,p.spot=p.spot||{},p.spot.innerConeAngle=p.spot.innerConeAngle!==void 0?p.spot.innerConeAngle:0,p.spot.outerConeAngle=p.spot.outerConeAngle!==void 0?p.spot.outerConeAngle:Math.PI/4,l.angle=p.spot.outerConeAngle,l.penumbra=1-p.spot.innerConeAngle/p.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+p.type)}return l.position.set(0,0,0),te(l,p),p.intensity!==void 0&&(l.intensity=p.intensity),l.name=e.createUniqueName(p.name||"light_"+t),s=Promise.resolve(l),e.cache.add(i,s),s}getDependency(t,e){if(t==="light")return this._loadLight(e)}createNodeAttachment(t){const e=this,i=this.parser,o=i.json.nodes[t],c=(o.extensions&&o.extensions[this.name]||{}).light;return c===void 0?null:this._loadLight(c).then(function(p){return i._getNodeRef(e.cache,c,p)})}}class HP{constructor(){this.name=$.KHR_MATERIALS_UNLIT}getMaterialType(){return Zt}extendParams(t,e,i){const s=[];t.color=new Bt(1,1,1),t.opacity=1;const o=e.pbrMetallicRoughness;if(o){if(Array.isArray(o.baseColorFactor)){const n=o.baseColorFactor;t.color.setRGB(n[0],n[1],n[2],ee),t.opacity=n[3]}o.baseColorTexture!==void 0&&s.push(i.assignTexture(t,"map",o.baseColorTexture,ge))}return Promise.all(s)}}class PP{constructor(t){this.parser=t,this.name=$.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(t,e){const s=this.parser.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const o=s.extensions[this.name].emissiveStrength;return o!==void 0&&(e.emissiveIntensity=o),Promise.resolve()}}class kP{constructor(t){this.parser=t,this.name=$.KHR_MATERIALS_CLEARCOAT}getMaterialType(t){const i=this.parser.json.materials[t];return!i.extensions||!i.extensions[this.name]?null:Kt}extendMaterialParams(t,e){const i=this.parser,s=i.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const o=[],n=s.extensions[this.name];if(n.clearcoatFactor!==void 0&&(e.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&o.push(i.assignTexture(e,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(e.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&o.push(i.assignTexture(e,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(o.push(i.assignTexture(e,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){const c=n.clearcoatNormalTexture.scale;e.clearcoatNormalScale=new ct(c,c)}return Promise.all(o)}}class NP{constructor(t){this.parser=t,this.name=$.KHR_MATERIALS_DISPERSION}getMaterialType(t){const i=this.parser.json.materials[t];return!i.extensions||!i.extensions[this.name]?null:Kt}extendMaterialParams(t,e){const s=this.parser.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const o=s.extensions[this.name];return e.dispersion=o.dispersion!==void 0?o.dispersion:0,Promise.resolve()}}class DP{constructor(t){this.parser=t,this.name=$.KHR_MATERIALS_IRIDESCENCE}getMaterialType(t){const i=this.parser.json.materials[t];return!i.extensions||!i.extensions[this.name]?null:Kt}extendMaterialParams(t,e){const i=this.parser,s=i.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const o=[],n=s.extensions[this.name];return n.iridescenceFactor!==void 0&&(e.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&o.push(i.assignTexture(e,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(e.iridescenceIOR=n.iridescenceIor),e.iridescenceThicknessRange===void 0&&(e.iridescenceThicknessRange=[100,400]),n.iridescenceThicknessMinimum!==void 0&&(e.iridescenceThicknessRange[0]=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(e.iridescenceThicknessRange[1]=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&o.push(i.assignTexture(e,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(o)}}class VP{constructor(t){this.parser=t,this.name=$.KHR_MATERIALS_SHEEN}getMaterialType(t){const i=this.parser.json.materials[t];return!i.extensions||!i.extensions[this.name]?null:Kt}extendMaterialParams(t,e){const i=this.parser,s=i.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const o=[];e.sheenColor=new Bt(0,0,0),e.sheenRoughness=0,e.sheen=1;const n=s.extensions[this.name];if(n.sheenColorFactor!==void 0){const c=n.sheenColorFactor;e.sheenColor.setRGB(c[0],c[1],c[2],ee)}return n.sheenRoughnessFactor!==void 0&&(e.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&o.push(i.assignTexture(e,"sheenColorMap",n.sheenColorTexture,ge)),n.sheenRoughnessTexture!==void 0&&o.push(i.assignTexture(e,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(o)}}class UP{constructor(t){this.parser=t,this.name=$.KHR_MATERIALS_TRANSMISSION}getMaterialType(t){const i=this.parser.json.materials[t];return!i.extensions||!i.extensions[this.name]?null:Kt}extendMaterialParams(t,e){const i=this.parser,s=i.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const o=[],n=s.extensions[this.name];return n.transmissionFactor!==void 0&&(e.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&o.push(i.assignTexture(e,"transmissionMap",n.transmissionTexture)),Promise.all(o)}}class FP{constructor(t){this.parser=t,this.name=$.KHR_MATERIALS_VOLUME}getMaterialType(t){const i=this.parser.json.materials[t];return!i.extensions||!i.extensions[this.name]?null:Kt}extendMaterialParams(t,e){const i=this.parser,s=i.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const o=[],n=s.extensions[this.name];e.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&o.push(i.assignTexture(e,"thicknessMap",n.thicknessTexture)),e.attenuationDistance=n.attenuationDistance||1/0;const c=n.attenuationColor||[1,1,1];return e.attenuationColor=new Bt().setRGB(c[0],c[1],c[2],ee),Promise.all(o)}}class BP{constructor(t){this.parser=t,this.name=$.KHR_MATERIALS_IOR}getMaterialType(t){const i=this.parser.json.materials[t];return!i.extensions||!i.extensions[this.name]?null:Kt}extendMaterialParams(t,e){const s=this.parser.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const o=s.extensions[this.name];return e.ior=o.ior!==void 0?o.ior:1.5,Promise.resolve()}}class jP{constructor(t){this.parser=t,this.name=$.KHR_MATERIALS_SPECULAR}getMaterialType(t){const i=this.parser.json.materials[t];return!i.extensions||!i.extensions[this.name]?null:Kt}extendMaterialParams(t,e){const i=this.parser,s=i.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const o=[],n=s.extensions[this.name];e.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&o.push(i.assignTexture(e,"specularIntensityMap",n.specularTexture));const c=n.specularColorFactor||[1,1,1];return e.specularColor=new Bt().setRGB(c[0],c[1],c[2],ee),n.specularColorTexture!==void 0&&o.push(i.assignTexture(e,"specularColorMap",n.specularColorTexture,ge)),Promise.all(o)}}class GP{constructor(t){this.parser=t,this.name=$.EXT_MATERIALS_BUMP}getMaterialType(t){const i=this.parser.json.materials[t];return!i.extensions||!i.extensions[this.name]?null:Kt}extendMaterialParams(t,e){const i=this.parser,s=i.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const o=[],n=s.extensions[this.name];return e.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&o.push(i.assignTexture(e,"bumpMap",n.bumpTexture)),Promise.all(o)}}class qP{constructor(t){this.parser=t,this.name=$.KHR_MATERIALS_ANISOTROPY}getMaterialType(t){const i=this.parser.json.materials[t];return!i.extensions||!i.extensions[this.name]?null:Kt}extendMaterialParams(t,e){const i=this.parser,s=i.json.materials[t];if(!s.extensions||!s.extensions[this.name])return Promise.resolve();const o=[],n=s.extensions[this.name];return n.anisotropyStrength!==void 0&&(e.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(e.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&o.push(i.assignTexture(e,"anisotropyMap",n.anisotropyTexture)),Promise.all(o)}}class zP{constructor(t){this.parser=t,this.name=$.KHR_TEXTURE_BASISU}loadTexture(t){const e=this.parser,i=e.json,s=i.textures[t];if(!s.extensions||!s.extensions[this.name])return null;const o=s.extensions[this.name],n=e.options.ktx2Loader;if(!n){if(i.extensionsRequired&&i.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return e.loadTextureImage(t,o.source,n)}}class XP{constructor(t){this.parser=t,this.name=$.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(t){const e=this.name,i=this.parser,s=i.json,o=s.textures[t];if(!o.extensions||!o.extensions[e])return null;const n=o.extensions[e],c=s.images[n.source];let p=i.textureLoader;if(c.uri){const l=i.options.manager.getHandler(c.uri);l!==null&&(p=l)}return this.detectSupport().then(function(l){if(l)return i.loadTextureImage(t,n.source,p);if(s.extensionsRequired&&s.extensionsRequired.indexOf(e)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return i.loadTexture(t)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(t){const e=new Image;e.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",e.onload=e.onerror=function(){t(e.height===1)}})),this.isSupported}}class ZP{constructor(t){this.parser=t,this.name=$.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(t){const e=this.name,i=this.parser,s=i.json,o=s.textures[t];if(!o.extensions||!o.extensions[e])return null;const n=o.extensions[e],c=s.images[n.source];let p=i.textureLoader;if(c.uri){const l=i.options.manager.getHandler(c.uri);l!==null&&(p=l)}return this.detectSupport().then(function(l){if(l)return i.loadTextureImage(t,n.source,p);if(s.extensionsRequired&&s.extensionsRequired.indexOf(e)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return i.loadTexture(t)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(t){const e=new Image;e.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",e.onload=e.onerror=function(){t(e.height===1)}})),this.isSupported}}class $P{constructor(t){this.name=$.EXT_MESHOPT_COMPRESSION,this.parser=t}loadBufferView(t){const e=this.parser.json,i=e.bufferViews[t];if(i.extensions&&i.extensions[this.name]){const s=i.extensions[this.name],o=this.parser.getDependency("buffer",s.buffer),n=this.parser.options.meshoptDecoder;if(!n||!n.supported){if(e.extensionsRequired&&e.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return o.then(function(c){const p=s.byteOffset||0,l=s.byteLength||0,u=s.count,r=s.byteStride,v=new Uint8Array(c,p,l);return n.decodeGltfBufferAsync?n.decodeGltfBufferAsync(u,r,v,s.mode,s.filter).then(function(f){return f.buffer}):n.ready.then(function(){const f=new ArrayBuffer(u*r);return n.decodeGltfBuffer(new Uint8Array(f),u,r,v,s.mode,s.filter),f})})}else return null}}class WP{constructor(t){this.name=$.EXT_MESH_GPU_INSTANCING,this.parser=t}createNodeMesh(t){const e=this.parser.json,i=e.nodes[t];if(!i.extensions||!i.extensions[this.name]||i.mesh===void 0)return null;const s=e.meshes[i.mesh];for(const l of s.primitives)if(l.mode!==Vt.TRIANGLES&&l.mode!==Vt.TRIANGLE_STRIP&&l.mode!==Vt.TRIANGLE_FAN&&l.mode!==void 0)return null;const n=i.extensions[this.name].attributes,c=[],p={};for(const l in n)c.push(this.parser.getDependency("accessor",n[l]).then(u=>(p[l]=u,p[l])));return c.length<1?null:(c.push(this.parser.createNodeMesh(t)),Promise.all(c).then(l=>{const u=l.pop(),r=u.isGroup?u.children:[u],v=l[0].count,f=[];for(const _ of r){const T=new e1,y=new k,E=new Rt,w=new k(1,1,1),A=new f0(_.geometry,_.material,v);for(let O=0;O<v;O++)p.TRANSLATION&&y.fromBufferAttribute(p.TRANSLATION,O),p.ROTATION&&E.fromBufferAttribute(p.ROTATION,O),p.SCALE&&w.fromBufferAttribute(p.SCALE,O),A.setMatrixAt(O,T.compose(y,E,w));for(const O in p)if(O==="_COLOR_0"){const P=p[O];A.instanceColor=new _0(P.array,P.itemSize,P.normalized)}else O!=="TRANSLATION"&&O!=="ROTATION"&&O!=="SCALE"&&_.geometry.setAttribute(O,p[O]);fo.prototype.copy.call(A,_),this.parser.assignFinalMaterial(A),f.push(A)}return u.isGroup?(u.clear(),u.add(...f),u):f[0]}))}}const Do="glTF",Ze=12,ro={JSON:1313821514,BIN:5130562};class KP{constructor(t){this.name=$.KHR_BINARY_GLTF,this.content=null,this.body=null;const e=new DataView(t,0,Ze),i=new TextDecoder;if(this.header={magic:i.decode(new Uint8Array(t.slice(0,4))),version:e.getUint32(4,!0),length:e.getUint32(8,!0)},this.header.magic!==Do)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const s=this.header.length-Ze,o=new DataView(t,Ze);let n=0;for(;n<s;){const c=o.getUint32(n,!0);n+=4;const p=o.getUint32(n,!0);if(n+=4,p===ro.JSON){const l=new Uint8Array(t,Ze+n,c);this.content=i.decode(l)}else if(p===ro.BIN){const l=Ze+n;this.body=t.slice(l,l+c)}n+=c}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class YP{constructor(t,e){if(!e)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=$.KHR_DRACO_MESH_COMPRESSION,this.json=t,this.dracoLoader=e,this.dracoLoader.preload()}decodePrimitive(t,e){const i=this.json,s=this.dracoLoader,o=t.extensions[this.name].bufferView,n=t.extensions[this.name].attributes,c={},p={},l={};for(const u in n){const r=ya[u]||u.toLowerCase();c[r]=n[u]}for(const u in t.attributes){const r=ya[u]||u.toLowerCase();if(n[u]!==void 0){const v=i.accessors[t.attributes[u]],f=He[v.componentType];l[r]=f.name,p[r]=v.normalized===!0}}return e.getDependency("bufferView",o).then(function(u){return new Promise(function(r,v){s.decodeDracoFile(u,function(f){for(const _ in f.attributes){const T=f.attributes[_],y=p[_];y!==void 0&&(T.normalized=y)}r(f)},c,l,ee,v)})})}}class JP{constructor(){this.name=$.KHR_TEXTURE_TRANSFORM}extendTexture(t,e){return(e.texCoord===void 0||e.texCoord===t.channel)&&e.offset===void 0&&e.rotation===void 0&&e.scale===void 0||(t=t.clone(),e.texCoord!==void 0&&(t.channel=e.texCoord),e.offset!==void 0&&t.offset.fromArray(e.offset),e.rotation!==void 0&&(t.rotation=e.rotation),e.scale!==void 0&&t.repeat.fromArray(e.scale),t.needsUpdate=!0),t}}class QP{constructor(){this.name=$.KHR_MESH_QUANTIZATION}}class Vo extends B0{constructor(t,e,i,s){super(t,e,i,s)}copySampleValue_(t){const e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,o=t*s*3+s;for(let n=0;n!==s;n++)e[n]=i[o+n];return e}interpolate_(t,e,i,s){const o=this.resultBuffer,n=this.sampleValues,c=this.valueSize,p=c*2,l=c*3,u=s-e,r=(i-e)/u,v=r*r,f=v*r,_=t*l,T=_-l,y=-2*f+3*v,E=f-v,w=1-y,A=E-v+r;for(let O=0;O!==c;O++){const P=n[T+O+c],R=n[T+O+p]*u,I=n[_+O+c],N=n[_+O]*u;o[O]=w*P+A*R+y*I+E*N}return o}}const tk=new Rt;class ek extends Vo{interpolate_(t,e,i,s){const o=super.interpolate_(t,e,i,s);return tk.fromArray(o).normalize().toArray(o),o}}const Vt={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6},He={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},ho={9728:To,9729:ua,9984:A0,9985:L0,9986:x0,9987:_o},co={33071:w0,33648:S0,10497:ga},oa={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},ya={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},ie={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},ak={CUBICSPLINE:void 0,LINEAR:yo,STEP:V0},ra={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function sk(d){return d.DefaultMaterial===void 0&&(d.DefaultMaterial=new Pe({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:F0})),d.DefaultMaterial}function le(d,t,e){for(const i in e.extensions)d[i]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[i]=e.extensions[i])}function te(d,t){t.extras!==void 0&&(typeof t.extras=="object"?Object.assign(d.userData,t.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+t.extras))}function ik(d,t,e){let i=!1,s=!1,o=!1;for(let l=0,u=t.length;l<u;l++){const r=t[l];if(r.POSITION!==void 0&&(i=!0),r.NORMAL!==void 0&&(s=!0),r.COLOR_0!==void 0&&(o=!0),i&&s&&o)break}if(!i&&!s&&!o)return Promise.resolve(d);const n=[],c=[],p=[];for(let l=0,u=t.length;l<u;l++){const r=t[l];if(i){const v=r.POSITION!==void 0?e.getDependency("accessor",r.POSITION):d.attributes.position;n.push(v)}if(s){const v=r.NORMAL!==void 0?e.getDependency("accessor",r.NORMAL):d.attributes.normal;c.push(v)}if(o){const v=r.COLOR_0!==void 0?e.getDependency("accessor",r.COLOR_0):d.attributes.color;p.push(v)}}return Promise.all([Promise.all(n),Promise.all(c),Promise.all(p)]).then(function(l){const u=l[0],r=l[1],v=l[2];return i&&(d.morphAttributes.position=u),s&&(d.morphAttributes.normal=r),o&&(d.morphAttributes.color=v),d.morphTargetsRelative=!0,d})}function nk(d,t){if(d.updateMorphTargets(),t.weights!==void 0)for(let e=0,i=t.weights.length;e<i;e++)d.morphTargetInfluences[e]=t.weights[e];if(t.extras&&Array.isArray(t.extras.targetNames)){const e=t.extras.targetNames;if(d.morphTargetInfluences.length===e.length){d.morphTargetDictionary={};for(let i=0,s=e.length;i<s;i++)d.morphTargetDictionary[e[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function ok(d){let t;const e=d.extensions&&d.extensions[$.KHR_DRACO_MESH_COMPRESSION];if(e?t="draco:"+e.bufferView+":"+e.indices+":"+ha(e.attributes):t=d.indices+":"+ha(d.attributes)+":"+d.mode,d.targets!==void 0)for(let i=0,s=d.targets.length;i<s;i++)t+=":"+ha(d.targets[i]);return t}function ha(d){let t="";const e=Object.keys(d).sort();for(let i=0,s=e.length;i<s;i++)t+=e[i]+":"+d[e[i]]+";";return t}function Ea(d){switch(d){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function rk(d){return d.search(/\.jpe?g($|\?)/i)>0||d.search(/^data\:image\/jpeg/)===0?"image/jpeg":d.search(/\.webp($|\?)/i)>0||d.search(/^data\:image\/webp/)===0?"image/webp":d.search(/\.ktx2($|\?)/i)>0||d.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}const hk=new e1;class ck{constructor(t={},e={}){this.json=t,this.extensions={},this.plugins={},this.options=e,this.cache=new IP,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let i=!1,s=-1,o=!1,n=-1;if(typeof navigator<"u"){const c=navigator.userAgent;i=/^((?!chrome|android).)*safari/i.test(c)===!0;const p=c.match(/Version\/(\d+)/);s=i&&p?parseInt(p[1],10):-1,o=c.indexOf("Firefox")>-1,n=o?c.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||i&&s<17||o&&n<98?this.textureLoader=new T0(this.options.manager):this.textureLoader=new y0(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new vo(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(t){this.extensions=t}setPlugins(t){this.plugins=t}parse(t,e){const i=this,s=this.json,o=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(n){return n._markDefs&&n._markDefs()}),Promise.all(this._invokeAll(function(n){return n.beforeRoot&&n.beforeRoot()})).then(function(){return Promise.all([i.getDependencies("scene"),i.getDependencies("animation"),i.getDependencies("camera")])}).then(function(n){const c={scene:n[0][s.scene||0],scenes:n[0],animations:n[1],cameras:n[2],asset:s.asset,parser:i,userData:{}};return le(o,c,s),te(c,s),Promise.all(i._invokeAll(function(p){return p.afterRoot&&p.afterRoot(c)})).then(function(){for(const p of c.scenes)p.updateMatrixWorld();t(c)})}).catch(e)}_markDefs(){const t=this.json.nodes||[],e=this.json.skins||[],i=this.json.meshes||[];for(let s=0,o=e.length;s<o;s++){const n=e[s].joints;for(let c=0,p=n.length;c<p;c++)t[n[c]].isBone=!0}for(let s=0,o=t.length;s<o;s++){const n=t[s];n.mesh!==void 0&&(this._addNodeRef(this.meshCache,n.mesh),n.skin!==void 0&&(i[n.mesh].isSkinnedMesh=!0)),n.camera!==void 0&&this._addNodeRef(this.cameraCache,n.camera)}}_addNodeRef(t,e){e!==void 0&&(t.refs[e]===void 0&&(t.refs[e]=t.uses[e]=0),t.refs[e]++)}_getNodeRef(t,e,i){if(t.refs[e]<=1)return i;const s=i.clone(),o=(n,c)=>{const p=this.associations.get(n);p!=null&&this.associations.set(c,p);for(const[l,u]of n.children.entries())o(u,c.children[l])};return o(i,s),s.name+="_instance_"+t.uses[e]++,s}_invokeOne(t){const e=Object.values(this.plugins);e.push(this);for(let i=0;i<e.length;i++){const s=t(e[i]);if(s)return s}return null}_invokeAll(t){const e=Object.values(this.plugins);e.unshift(this);const i=[];for(let s=0;s<e.length;s++){const o=t(e[s]);o&&i.push(o)}return i}getDependency(t,e){const i=t+":"+e;let s=this.cache.get(i);if(!s){switch(t){case"scene":s=this.loadScene(e);break;case"node":s=this._invokeOne(function(o){return o.loadNode&&o.loadNode(e)});break;case"mesh":s=this._invokeOne(function(o){return o.loadMesh&&o.loadMesh(e)});break;case"accessor":s=this.loadAccessor(e);break;case"bufferView":s=this._invokeOne(function(o){return o.loadBufferView&&o.loadBufferView(e)});break;case"buffer":s=this.loadBuffer(e);break;case"material":s=this._invokeOne(function(o){return o.loadMaterial&&o.loadMaterial(e)});break;case"texture":s=this._invokeOne(function(o){return o.loadTexture&&o.loadTexture(e)});break;case"skin":s=this.loadSkin(e);break;case"animation":s=this._invokeOne(function(o){return o.loadAnimation&&o.loadAnimation(e)});break;case"camera":s=this.loadCamera(e);break;default:if(s=this._invokeOne(function(o){return o!=this&&o.getDependency&&o.getDependency(t,e)}),!s)throw new Error("Unknown type: "+t);break}this.cache.add(i,s)}return s}getDependencies(t){let e=this.cache.get(t);if(!e){const i=this,s=this.json[t+(t==="mesh"?"es":"s")]||[];e=Promise.all(s.map(function(o,n){return i.getDependency(t,n)})),this.cache.add(t,e)}return e}loadBuffer(t){const e=this.json.buffers[t],i=this.fileLoader;if(e.type&&e.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+e.type+" buffer type is not supported.");if(e.uri===void 0&&t===0)return Promise.resolve(this.extensions[$.KHR_BINARY_GLTF].body);const s=this.options;return new Promise(function(o,n){i.load(t1.resolveURL(e.uri,s.path),o,void 0,function(){n(new Error('THREE.GLTFLoader: Failed to load buffer "'+e.uri+'".'))})})}loadBufferView(t){const e=this.json.bufferViews[t];return this.getDependency("buffer",e.buffer).then(function(i){const s=e.byteLength||0,o=e.byteOffset||0;return i.slice(o,o+s)})}loadAccessor(t){const e=this,i=this.json,s=this.json.accessors[t];if(s.bufferView===void 0&&s.sparse===void 0){const n=oa[s.type],c=He[s.componentType],p=s.normalized===!0,l=new c(s.count*n);return Promise.resolve(new Qe(l,n,p))}const o=[];return s.bufferView!==void 0?o.push(this.getDependency("bufferView",s.bufferView)):o.push(null),s.sparse!==void 0&&(o.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),o.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(o).then(function(n){const c=n[0],p=oa[s.type],l=He[s.componentType],u=l.BYTES_PER_ELEMENT,r=u*p,v=s.byteOffset||0,f=s.bufferView!==void 0?i.bufferViews[s.bufferView].byteStride:void 0,_=s.normalized===!0;let T,y;if(f&&f!==r){const E=Math.floor(v/f),w="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+E+":"+s.count;let A=e.cache.get(w);A||(T=new l(c,E*f,s.count*f/u),A=new E0(T,f/u),e.cache.add(w,A)),y=new U0(A,p,v%f/u,_)}else c===null?T=new l(s.count*p):T=new l(c,v,s.count*p),y=new Qe(T,p,_);if(s.sparse!==void 0){const E=oa.SCALAR,w=He[s.sparse.indices.componentType],A=s.sparse.indices.byteOffset||0,O=s.sparse.values.byteOffset||0,P=new w(n[1],A,s.sparse.count*E),R=new l(n[2],O,s.sparse.count*p);c!==null&&(y=new Qe(y.array.slice(),y.itemSize,y.normalized)),y.normalized=!1;for(let I=0,N=P.length;I<N;I++){const F=P[I];if(y.setX(F,R[I*p]),p>=2&&y.setY(F,R[I*p+1]),p>=3&&y.setZ(F,R[I*p+2]),p>=4&&y.setW(F,R[I*p+3]),p>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}y.normalized=_}return y})}loadTexture(t){const e=this.json,i=this.options,o=e.textures[t].source,n=e.images[o];let c=this.textureLoader;if(n.uri){const p=i.manager.getHandler(n.uri);p!==null&&(c=p)}return this.loadTextureImage(t,o,c)}loadTextureImage(t,e,i){const s=this,o=this.json,n=o.textures[t],c=o.images[e],p=(c.uri||c.bufferView)+":"+n.sampler;if(this.textureCache[p])return this.textureCache[p];const l=this.loadImageSource(e,i).then(function(u){u.flipY=!1,u.name=n.name||c.name||"",u.name===""&&typeof c.uri=="string"&&c.uri.startsWith("data:image/")===!1&&(u.name=c.uri);const v=(o.samplers||{})[n.sampler]||{};return u.magFilter=ho[v.magFilter]||ua,u.minFilter=ho[v.minFilter]||_o,u.wrapS=co[v.wrapS]||ga,u.wrapT=co[v.wrapT]||ga,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==To&&u.minFilter!==ua,s.associations.set(u,{textures:t}),u}).catch(function(){return null});return this.textureCache[p]=l,l}loadImageSource(t,e){const i=this,s=this.json,o=this.options;if(this.sourceCache[t]!==void 0)return this.sourceCache[t].then(r=>r.clone());const n=s.images[t],c=self.URL||self.webkitURL;let p=n.uri||"",l=!1;if(n.bufferView!==void 0)p=i.getDependency("bufferView",n.bufferView).then(function(r){l=!0;const v=new Blob([r],{type:n.mimeType});return p=c.createObjectURL(v),p});else if(n.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+t+" is missing URI and bufferView");const u=Promise.resolve(p).then(function(r){return new Promise(function(v,f){let _=v;e.isImageBitmapLoader===!0&&(_=function(T){const y=new ns(T);y.needsUpdate=!0,v(y)}),e.load(t1.resolveURL(r,o.path),_,void 0,f)})}).then(function(r){return l===!0&&c.revokeObjectURL(p),te(r,n),r.userData.mimeType=n.mimeType||rk(n.uri),r}).catch(function(r){throw console.error("THREE.GLTFLoader: Couldn't load texture",p),r});return this.sourceCache[t]=u,u}assignTexture(t,e,i,s){const o=this;return this.getDependency("texture",i.index).then(function(n){if(!n)return null;if(i.texCoord!==void 0&&i.texCoord>0&&(n=n.clone(),n.channel=i.texCoord),o.extensions[$.KHR_TEXTURE_TRANSFORM]){const c=i.extensions!==void 0?i.extensions[$.KHR_TEXTURE_TRANSFORM]:void 0;if(c){const p=o.associations.get(n);n=o.extensions[$.KHR_TEXTURE_TRANSFORM].extendTexture(n,c),o.associations.set(n,p)}}return s!==void 0&&(n.colorSpace=s),t[e]=n,n})}assignFinalMaterial(t){const e=t.geometry;let i=t.material;const s=e.attributes.tangent===void 0,o=e.attributes.color!==void 0,n=e.attributes.normal===void 0;if(t.isPoints){const c="PointsMaterial:"+i.uuid;let p=this.cache.get(c);p||(p=new b0,Y1.prototype.copy.call(p,i),p.color.copy(i.color),p.map=i.map,p.sizeAttenuation=!1,this.cache.add(c,p)),i=p}else if(t.isLine){const c="LineBasicMaterial:"+i.uuid;let p=this.cache.get(c);p||(p=new w1,Y1.prototype.copy.call(p,i),p.color.copy(i.color),p.map=i.map,this.cache.add(c,p)),i=p}if(s||o||n){let c="ClonedMaterial:"+i.uuid+":";s&&(c+="derivative-tangents:"),o&&(c+="vertex-colors:"),n&&(c+="flat-shading:");let p=this.cache.get(c);p||(p=i.clone(),o&&(p.vertexColors=!0),n&&(p.flatShading=!0),s&&(p.normalScale&&(p.normalScale.y*=-1),p.clearcoatNormalScale&&(p.clearcoatNormalScale.y*=-1)),this.cache.add(c,p),this.associations.set(p,this.associations.get(i))),i=p}t.material=i}getMaterialType(){return Pe}loadMaterial(t){const e=this,i=this.json,s=this.extensions,o=i.materials[t];let n;const c={},p=o.extensions||{},l=[];if(p[$.KHR_MATERIALS_UNLIT]){const r=s[$.KHR_MATERIALS_UNLIT];n=r.getMaterialType(),l.push(r.extendParams(c,o,e))}else{const r=o.pbrMetallicRoughness||{};if(c.color=new Bt(1,1,1),c.opacity=1,Array.isArray(r.baseColorFactor)){const v=r.baseColorFactor;c.color.setRGB(v[0],v[1],v[2],ee),c.opacity=v[3]}r.baseColorTexture!==void 0&&l.push(e.assignTexture(c,"map",r.baseColorTexture,ge)),c.metalness=r.metallicFactor!==void 0?r.metallicFactor:1,c.roughness=r.roughnessFactor!==void 0?r.roughnessFactor:1,r.metallicRoughnessTexture!==void 0&&(l.push(e.assignTexture(c,"metalnessMap",r.metallicRoughnessTexture)),l.push(e.assignTexture(c,"roughnessMap",r.metallicRoughnessTexture))),n=this._invokeOne(function(v){return v.getMaterialType&&v.getMaterialType(t)}),l.push(Promise.all(this._invokeAll(function(v){return v.extendMaterialParams&&v.extendMaterialParams(t,c)})))}o.doubleSided===!0&&(c.side=O0);const u=o.alphaMode||ra.OPAQUE;if(u===ra.BLEND?(c.transparent=!0,c.depthWrite=!1):(c.transparent=!1,u===ra.MASK&&(c.alphaTest=o.alphaCutoff!==void 0?o.alphaCutoff:.5)),o.normalTexture!==void 0&&n!==Zt&&(l.push(e.assignTexture(c,"normalMap",o.normalTexture)),c.normalScale=new ct(1,1),o.normalTexture.scale!==void 0)){const r=o.normalTexture.scale;c.normalScale.set(r,r)}if(o.occlusionTexture!==void 0&&n!==Zt&&(l.push(e.assignTexture(c,"aoMap",o.occlusionTexture)),o.occlusionTexture.strength!==void 0&&(c.aoMapIntensity=o.occlusionTexture.strength)),o.emissiveFactor!==void 0&&n!==Zt){const r=o.emissiveFactor;c.emissive=new Bt().setRGB(r[0],r[1],r[2],ee)}return o.emissiveTexture!==void 0&&n!==Zt&&l.push(e.assignTexture(c,"emissiveMap",o.emissiveTexture,ge)),Promise.all(l).then(function(){const r=new n(c);return o.name&&(r.name=o.name),te(r,o),e.associations.set(r,{materials:t}),o.extensions&&le(s,r,o),r})}createUniqueName(t){const e=R0.sanitizeNodeName(t||"");return e in this.nodeNamesUsed?e+"_"+ ++this.nodeNamesUsed[e]:(this.nodeNamesUsed[e]=0,e)}loadGeometries(t){const e=this,i=this.extensions,s=this.primitiveCache;function o(c){return i[$.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(c,e).then(function(p){return lo(p,c,e)})}const n=[];for(let c=0,p=t.length;c<p;c++){const l=t[c],u=ok(l),r=s[u];if(r)n.push(r.promise);else{let v;l.extensions&&l.extensions[$.KHR_DRACO_MESH_COMPRESSION]?v=o(l):v=lo(new P1,l,e),s[u]={primitive:l,promise:v},n.push(v)}}return Promise.all(n)}loadMesh(t){const e=this,i=this.json,s=this.extensions,o=i.meshes[t],n=o.primitives,c=[];for(let p=0,l=n.length;p<l;p++){const u=n[p].material===void 0?sk(this.cache):this.getDependency("material",n[p].material);c.push(u)}return c.push(e.loadGeometries(n)),Promise.all(c).then(function(p){const l=p.slice(0,p.length-1),u=p[p.length-1],r=[];for(let f=0,_=u.length;f<_;f++){const T=u[f],y=n[f];let E;const w=l[f];if(y.mode===Vt.TRIANGLES||y.mode===Vt.TRIANGLE_STRIP||y.mode===Vt.TRIANGLE_FAN||y.mode===void 0)E=o.isSkinnedMesh===!0?new I0(T,w):new tt(T,w),E.isSkinnedMesh===!0&&E.normalizeSkinWeights(),y.mode===Vt.TRIANGLE_STRIP?E.geometry=oo(E.geometry,Mo):y.mode===Vt.TRIANGLE_FAN&&(E.geometry=oo(E.geometry,pa));else if(y.mode===Vt.LINES)E=new We(T,w);else if(y.mode===Vt.LINE_STRIP)E=new Ma(T,w);else if(y.mode===Vt.LINE_LOOP)E=new C0(T,w);else if(y.mode===Vt.POINTS)E=new H0(T,w);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+y.mode);Object.keys(E.geometry.morphAttributes).length>0&&nk(E,o),E.name=e.createUniqueName(o.name||"mesh_"+t),te(E,o),y.extensions&&le(s,E,y),e.assignFinalMaterial(E),r.push(E)}for(let f=0,_=r.length;f<_;f++)e.associations.set(r[f],{meshes:t,primitives:f});if(r.length===1)return o.extensions&&le(s,r[0],o),r[0];const v=new Ft;o.extensions&&le(s,v,o),e.associations.set(v,{meshes:t});for(let f=0,_=r.length;f<_;f++)v.add(r[f]);return v})}loadCamera(t){let e;const i=this.json.cameras[t],s=i[i.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return i.type==="perspective"?e=new H1(st.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):i.type==="orthographic"&&(e=new P0(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),i.name&&(e.name=this.createUniqueName(i.name)),te(e,i),Promise.resolve(e)}loadSkin(t){const e=this.json.skins[t],i=[];for(let s=0,o=e.joints.length;s<o;s++)i.push(this._loadNodeShallow(e.joints[s]));return e.inverseBindMatrices!==void 0?i.push(this.getDependency("accessor",e.inverseBindMatrices)):i.push(null),Promise.all(i).then(function(s){const o=s.pop(),n=s,c=[],p=[];for(let l=0,u=n.length;l<u;l++){const r=n[l];if(r){c.push(r);const v=new e1;o!==null&&v.fromArray(o.array,l*16),p.push(v)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',e.joints[l])}return new k0(c,p)})}loadAnimation(t){const e=this.json,i=this,s=e.animations[t],o=s.name?s.name:"animation_"+t,n=[],c=[],p=[],l=[],u=[];for(let r=0,v=s.channels.length;r<v;r++){const f=s.channels[r],_=s.samplers[f.sampler],T=f.target,y=T.node,E=s.parameters!==void 0?s.parameters[_.input]:_.input,w=s.parameters!==void 0?s.parameters[_.output]:_.output;T.node!==void 0&&(n.push(this.getDependency("node",y)),c.push(this.getDependency("accessor",E)),p.push(this.getDependency("accessor",w)),l.push(_),u.push(T))}return Promise.all([Promise.all(n),Promise.all(c),Promise.all(p),Promise.all(l),Promise.all(u)]).then(function(r){const v=r[0],f=r[1],_=r[2],T=r[3],y=r[4],E=[];for(let w=0,A=v.length;w<A;w++){const O=v[w],P=f[w],R=_[w],I=T[w],N=y[w];if(O===void 0)continue;O.updateMatrix&&O.updateMatrix();const F=i._createAnimationTracks(O,P,R,I,N);if(F)for(let _t=0;_t<F.length;_t++)E.push(F[_t])}return new N0(o,void 0,E)})}createNodeMesh(t){const e=this.json,i=this,s=e.nodes[t];return s.mesh===void 0?null:i.getDependency("mesh",s.mesh).then(function(o){const n=i._getNodeRef(i.meshCache,s.mesh,o);return s.weights!==void 0&&n.traverse(function(c){if(c.isMesh)for(let p=0,l=s.weights.length;p<l;p++)c.morphTargetInfluences[p]=s.weights[p]}),n})}loadNode(t){const e=this.json,i=this,s=e.nodes[t],o=i._loadNodeShallow(t),n=[],c=s.children||[];for(let l=0,u=c.length;l<u;l++)n.push(i.getDependency("node",c[l]));const p=s.skin===void 0?Promise.resolve(null):i.getDependency("skin",s.skin);return Promise.all([o,Promise.all(n),p]).then(function(l){const u=l[0],r=l[1],v=l[2];v!==null&&u.traverse(function(f){f.isSkinnedMesh&&f.bind(v,hk)});for(let f=0,_=r.length;f<_;f++)u.add(r[f]);return u})}_loadNodeShallow(t){const e=this.json,i=this.extensions,s=this;if(this.nodeCache[t]!==void 0)return this.nodeCache[t];const o=e.nodes[t],n=o.name?s.createUniqueName(o.name):"",c=[],p=s._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(t)});return p&&c.push(p),o.camera!==void 0&&c.push(s.getDependency("camera",o.camera).then(function(l){return s._getNodeRef(s.cameraCache,o.camera,l)})),s._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(t)}).forEach(function(l){c.push(l)}),this.nodeCache[t]=Promise.all(c).then(function(l){let u;if(o.isBone===!0?u=new D0:l.length>1?u=new Ft:l.length===1?u=l[0]:u=new fo,u!==l[0])for(let r=0,v=l.length;r<v;r++)u.add(l[r]);if(o.name&&(u.userData.name=o.name,u.name=n),te(u,o),o.extensions&&le(i,u,o),o.matrix!==void 0){const r=new e1;r.fromArray(o.matrix),u.applyMatrix4(r)}else o.translation!==void 0&&u.position.fromArray(o.translation),o.rotation!==void 0&&u.quaternion.fromArray(o.rotation),o.scale!==void 0&&u.scale.fromArray(o.scale);return s.associations.has(u)||s.associations.set(u,{}),s.associations.get(u).nodes=t,u}),this.nodeCache[t]}loadScene(t){const e=this.extensions,i=this.json.scenes[t],s=this,o=new Ft;i.name&&(o.name=s.createUniqueName(i.name)),te(o,i),i.extensions&&le(e,o,i);const n=i.nodes||[],c=[];for(let p=0,l=n.length;p<l;p++)c.push(s.getDependency("node",n[p]));return Promise.all(c).then(function(p){for(let u=0,r=p.length;u<r;u++)o.add(p[u]);const l=u=>{const r=new Map;for(const[v,f]of s.associations)(v instanceof Y1||v instanceof ns)&&r.set(v,f);return u.traverse(v=>{const f=s.associations.get(v);f!=null&&r.set(v,f)}),r};return s.associations=l(o),o})}_createAnimationTracks(t,e,i,s,o){const n=[],c=t.name?t.name:t.uuid,p=[];ie[o.path]===ie.weights?t.traverse(function(v){v.morphTargetInfluences&&p.push(v.name?v.name:v.uuid)}):p.push(c);let l;switch(ie[o.path]){case ie.weights:l=rs;break;case ie.rotation:l=hs;break;case ie.translation:case ie.scale:l=os;break;default:switch(i.itemSize){case 1:l=rs;break;case 2:case 3:default:l=os;break}break}const u=s.interpolation!==void 0?ak[s.interpolation]:yo,r=this._getArrayFromAccessor(i);for(let v=0,f=p.length;v<f;v++){const _=new l(p[v]+"."+ie[o.path],e.array,r,u);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(_),n.push(_)}return n}_getArrayFromAccessor(t){let e=t.array;if(t.normalized){const i=Ea(e.constructor),s=new Float32Array(e.length);for(let o=0,n=e.length;o<n;o++)s[o]=e[o]*i;e=s}return e}_createCubicSplineTrackInterpolant(t){t.createInterpolant=function(i){const s=this instanceof hs?ek:Vo;return new s(this.times,this.values,this.getValueSize()/3,i)},t.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function dk(d,t,e){const i=t.attributes,s=new va;if(i.POSITION!==void 0){const c=e.json.accessors[i.POSITION],p=c.min,l=c.max;if(p!==void 0&&l!==void 0){if(s.set(new k(p[0],p[1],p[2]),new k(l[0],l[1],l[2])),c.normalized){const u=Ea(He[c.componentType]);s.min.multiplyScalar(u),s.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const o=t.targets;if(o!==void 0){const c=new k,p=new k;for(let l=0,u=o.length;l<u;l++){const r=o[l];if(r.POSITION!==void 0){const v=e.json.accessors[r.POSITION],f=v.min,_=v.max;if(f!==void 0&&_!==void 0){if(p.setX(Math.max(Math.abs(f[0]),Math.abs(_[0]))),p.setY(Math.max(Math.abs(f[1]),Math.abs(_[1]))),p.setZ(Math.max(Math.abs(f[2]),Math.abs(_[2]))),v.normalized){const T=Ea(He[v.componentType]);p.multiplyScalar(T)}c.max(p)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(c)}d.boundingBox=s;const n=new j0;s.getCenter(n.center),n.radius=s.min.distanceTo(s.max)/2,d.boundingSphere=n}function lo(d,t,e){const i=t.attributes,s=[];function o(n,c){return e.getDependency("accessor",n).then(function(p){d.setAttribute(c,p)})}for(const n in i){const c=ya[n]||n.toLowerCase();c in d.attributes||s.push(o(i[n],c))}if(t.indices!==void 0&&!d.index){const n=e.getDependency("accessor",t.indices).then(function(c){d.setIndex(c)});s.push(n)}return cs.workingColorSpace!==ee&&"COLOR_0"in i&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${cs.workingColorSpace}" not supported.`),te(d,t),dk(d,t,e),Promise.all(s).then(function(){return t.targets!==void 0?ik(d,t.targets,e):d})}const $t={};$t.supported=!0;$t.ready=Promise.resolve();function Wt(d){if(!d)throw new Error("Assertion failed")}function Ca(d){return(d&1)!==0?~(d>>>1):d>>>1}$t.decodeVertexBuffer=(d,t,e,i,s)=>{Wt(i[0]===160);const o=Math.min(8192/e&-16,256),n=new Uint8Array(16),c=i.length-e,p=i.slice(c,c+e);let l=1;for(let u=0;u<t;u+=o){const v=(Math.min(t-u,o)+15&-16)>>>4,f=(v+3&-4)>>>2;for(let _=0;_<e;_++){let T=l;l+=f;for(let y=0;y<v;y++){const E=i[T]>>>((y&3)<<1)&3;(y&3)===3&&T++;const w=u+(y<<4);if(E===0)n.fill(0);else if(E===1){const A=l;l+=4;for(let O=0;O<16;O++){const P=6-((O&3)<<1);let R=i[A+(O>>>2)]>>>P&3;R===3&&(R=i[l++]),n[O]=R}}else if(E===2){const A=l;l+=8;for(let O=0;O<16;O++){const P=O&1?0:4;let R=i[A+(O>>>1)]>>>P&15;R===15&&(R=i[l++]),n[O]=R}}else n.set(i.subarray(l,l+16)),l+=16;for(let A=0;A<16;A++){const O=w+A;if(O>=t)break;const P=Ca(n[A]),R=O*e+_;d[R]=p[_]+=P}}}}if(s==="OCTAHEDRAL"){Wt(e===4||e===8);let u,r;e===4?(u=new Int8Array(d.buffer),r=127):(u=new Int16Array(d.buffer),r=32767);for(let v=0;v<4*t;v+=4){let f=u[v+0],_=u[v+1],T=u[v+2];f/=T,_/=T;const y=1-Math.abs(f)-Math.abs(_),E=Math.max(-y,0);f-=f>=0?E:-E,_-=_>=0?E:-E;const w=r/Math.hypot(f,_,y);u[v+0]=Math.round(f*w),u[v+1]=Math.round(_*w),u[v+2]=Math.round(y*w)}}else if(s==="QUATERNION"){Wt(e===8);const u=new Int16Array(d.buffer);for(let r=0;r<4*t;r+=4){const v=u[r+3],f=v&3,_=Math.SQRT1_2/(v|3);let T=u[r+0]*_,y=u[r+1]*_,E=u[r+2]*_,w=Math.sqrt(Math.max(0,1-T**2-y**2-E**2));u[r+(f+1)%4]=Math.round(T*32767),u[r+(f+2)%4]=Math.round(y*32767),u[r+(f+3)%4]=Math.round(E*32767),u[r+(f+0)%4]=Math.round(w*32767)}}else if(s==="EXPONENTIAL"){Wt((e&3)===0);const u=new Int32Array(d.buffer),r=new Float32Array(d.buffer);for(let v=0;v<e*t/4;v++){const f=u[v],_=f>>24,T=f<<8>>8;r[v]=2**_*T}}};function ft(d,t){for(let e=d.length-1;e>0;e--)d[e]=d[e-1];d[0]=t}$t.decodeIndexBuffer=(d,t,e,i)=>{Wt(i[0]===225),Wt(t%3===0),Wt(e===2||e===4);let s;e===2?s=new Uint16Array(d.buffer):s=new Uint32Array(d.buffer);const o=t/3;let n=1,c=n+o,p=i.length-16;function l(){let y=0;for(let E=0;;E+=7){const w=i[c++];if(y|=(w&127)<<E,w<128)return y}}let u=0,r=0;const v=new Uint32Array(32),f=new Uint32Array(16);function _(y){return r+=Ca(y)}let T=0;for(let y=0;y<o;y++){const E=i[n++],w=E>>>4,A=E&15;if(w<15){const O=v[(w<<1)+0],P=v[(w<<1)+1];let R=-1;if(A===0)R=u++,ft(f,R);else if(A<13)R=f[A];else if(A===13)R=--r,ft(f,R);else if(A===14)R=++r,ft(f,R);else if(A===15){const I=l();R=_(I),ft(f,R)}ft(v,P),ft(v,R),ft(v,R),ft(v,O),s[T++]=O,s[T++]=P,s[T++]=R}else{let O=-1,P=-1,R=-1;if(A<14){const I=i[p+A],N=I>>>4,F=I&15;O=u++,N===0?P=u++:P=f[N-1],F===0?R=u++:R=f[F-1],ft(f,O),N===0&&ft(f,P),F===0&&ft(f,R)}else{const I=i[c++];I===0&&(u=0);const N=I>>>4,F=I&15;A===14?O=u++:O=_(l()),N===0?P=u++:N===15?P=_(l()):P=f[N-1],F===0?R=u++:F===15?R=_(l()):R=f[F-1],ft(f,O),(N===0||N===15)&&ft(f,P),(F===0||F===15)&&ft(f,R)}ft(v,O),ft(v,P),ft(v,P),ft(v,R),ft(v,R),ft(v,O),s[T++]=O,s[T++]=P,s[T++]=R}}};$t.decodeIndexSequence=(d,t,e,i)=>{Wt(i[0]===209),Wt(e===2||e===4);let s;e===2?s=new Uint16Array(d.buffer):s=new Uint32Array(d.buffer);let o=1;function n(){let p=0;for(let l=0;;l+=7){const u=i[o++];if(p|=(u&127)<<l,u<128)return p}}const c=new Uint32Array(2);for(let p=0;p<t;p++){const l=n(),u=l&1,r=Ca(l>>>1);s[p]=c[u]+=r}};$t.decodeGltfBuffer=(d,t,e,i,s,o)=>{var n={ATTRIBUTES:$t.decodeVertexBuffer,TRIANGLES:$t.decodeIndexBuffer,INDICES:$t.decodeIndexSequence};Wt(n[s]!==void 0),n[s](d,t,e,i,o)};class lk extends C1{constructor(){super();const t=new Aa;t.deleteAttribute("uv");const e=new Pe({side:G0}),i=new Pe,s=new mo(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);const o=new tt(t,e);o.position.set(-.757,13.219,.717),o.scale.set(31.713,28.305,28.591),this.add(o);const n=new tt(t,i);n.position.set(-10.906,2.009,1.846),n.rotation.set(0,-.195,0),n.scale.set(2.328,7.905,4.651),this.add(n);const c=new tt(t,i);c.position.set(-5.607,-.754,-.758),c.rotation.set(0,.994,0),c.scale.set(1.97,1.534,3.955),this.add(c);const p=new tt(t,i);p.position.set(6.167,.857,7.803),p.rotation.set(0,.561,0),p.scale.set(3.927,6.285,3.687),this.add(p);const l=new tt(t,i);l.position.set(-2.017,.018,6.124),l.rotation.set(0,.333,0),l.scale.set(2.002,4.566,2.064),this.add(l);const u=new tt(t,i);u.position.set(2.291,-.756,-2.621),u.rotation.set(0,-.286,0),u.scale.set(1.546,1.552,1.496),this.add(u);const r=new tt(t,i);r.position.set(-2.193,-.369,-5.547),r.rotation.set(0,.516,0),r.scale.set(3.875,3.487,2.986),this.add(r);const v=new tt(t,Se(50));v.position.set(-16.116,14.37,8.208),v.scale.set(.1,2.428,2.739),this.add(v);const f=new tt(t,Se(50));f.position.set(-16.109,18.021,-8.207),f.scale.set(.1,2.425,2.751),this.add(f);const _=new tt(t,Se(17));_.position.set(14.904,12.198,-1.832),_.scale.set(.15,4.265,6.331),this.add(_);const T=new tt(t,Se(43));T.position.set(-.462,8.89,14.52),T.scale.set(4.38,5.441,.088),this.add(T);const y=new tt(t,Se(20));y.position.set(3.235,11.486,-12.541),y.scale.set(2.5,2,.1),this.add(y);const E=new tt(t,Se(100));E.position.set(0,20,0),E.scale.set(1,.1,1),this.add(E)}dispose(){const t=new Set;this.traverse(e=>{e.isMesh&&(t.add(e.geometry),t.add(e.material))});for(const e of t)e.dispose()}}function Se(d){const t=new Zt;return t.color.setScalar(d),t}const pk={id:"piper",name:"PiPER",dof:6,urdf:"/urdf/piper/piper.urdf",joint_names:Array.from({length:6},(d,t)=>"joint"+(t+1)),link_names:Array.from({length:6},(d,t)=>"link"+(t+1)),flange_link:"link6",gripper_joints:[{name:"joint7",multiplier:5e-4},{name:"joint8",multiplier:-5e-4}],initial_q:[0,0,0,0,0,0],home_q:[0,2,-2,0,0,0],zero_q:[0,0,0,0,0,0],tcp_mm:[0,0,135.8]};class uk{constructor(t,e=pk){m(this,"scene",new C1);m(this,"camera",new H1(38,1,.01,20));m(this,"renderer");m(this,"controls");m(this,"transform");m(this,"ghost");m(this,"real");m(this,"reference");m(this,"group",new Ft);m(this,"grid",new ds(2,20,13225169,14935528));m(this,"axes",new J1(.14));m(this,"tcpAxes",new J1(.09));m(this,"target",new tt(new la(.012,18,12),new Zt({color:3107839})));m(this,"markerGroup",new Ft);m(this,"workspaceBox");m(this,"trail");m(this,"trailPoints",[]);m(this,"wholeTrail",!1);m(this,"trailEnabled",!0);m(this,"q",[0,0,0,0,0,0]);m(this,"targetQ",this.q.slice());m(this,"realQ",this.q.slice());m(this,"targetReal",this.q.slice());m(this,"grip",35);m(this,"realGrip",35);m(this,"targetGrip",35);m(this,"mode","sim");m(this,"allowInteraction",!1);m(this,"tcp",[0,0,.1358]);m(this,"onJoint",(t,e)=>{});m(this,"onJointTarget",t=>{});m(this,"onTargetGesture",t=>{});m(this,"onJointSelected",t=>{});m(this,"onIK",(t,e)=>{});m(this,"onElbow",t=>{});m(this,"onReady",()=>{});m(this,"onError",t=>{});m(this,"selectedJoint",1);m(this,"rotateRing");m(this,"ray",new Je);m(this,"pointer",new ct);m(this,"lastIK",0);m(this,"lastDragEnd",0);m(this,"dragging",!1);m(this,"fps",0);m(this,"frames",0);m(this,"lastFPS",performance.now());m(this,"loaded",!1);m(this,"stage");m(this,"frameHandle",0);m(this,"jointLabels",new Ft);m(this,"angleUnit","deg");m(this,"failure");m(this,"gizmoMode","combined");m(this,"gizmoSpace","world");m(this,"modeColour",3107839);m(this,"mismatch",!1);m(this,"dark",!1);m(this,"onGizmoMode",t=>{});m(this,"teaching");m(this,"markerInitialized",!1);m(this,"localTargetDirty",!1);m(this,"cartesianGoal",!1);m(this,"lastTargetSeq",-1);m(this,"lastSolutionSeq",-1);m(this,"previewQ",null);m(this,"playbackQ",null);m(this,"previewGrip",null);m(this,"playbackGrip",null);m(this,"simQ",this.q.slice());m(this,"simGrip",35);m(this,"referenceQ",this.q.slice());m(this,"referenceGrip",35);m(this,"jointSelected",!1);m(this,"jointDragBase",null);m(this,"localJointQ",null);m(this,"lastFrame",performance.now());m(this,"appliedPose",new WeakMap);m(this,"jointLimits",[]);m(this,"robotMeshCache",new WeakMap);m(this,"sampleCache",new WeakMap);m(this,"qaJointPoints",new WeakMap);m(this,"solidForMaterial",new WeakMap);m(this,"armMaterials",new WeakMap);m(this,"running",!1);m(this,"renderFrame",0);m(this,"renderedState",null);m(this,"inputSerial",0);m(this,"inputSeq",0);m(this,"inputAt",0);m(this,"inputKind",null);m(this,"solutionReceivedAt",0);m(this,"gestureStartSerial",0);m(this,"captureActive",!1);m(this,"captureLimit",1800);m(this,"captureFrames",[]);m(this,"captureIndex",0);m(this,"poseReference",null);m(this,"requestedInteraction",!1);m(this,"targetWasVisible",!1);m(this,"referenceVisibility",null);m(this,"thumbnailQueue",Promise.resolve());m(this,"poseRevisions",new WeakMap);m(this,"renderedRobotCache",new WeakMap);m(this,"trailBuffer");m(this,"lastTrailUpdate",0);m(this,"basePixelRatio",Math.min(devicePixelRatio,2));m(this,"tcpRotation",new Rt);m(this,"modelLoadEpoch",0);m(this,"showElbow",!0);m(this,"classroomDraw");m(this,"animate",()=>{var u,r,v,f,_,T,y;this.frameHandle=requestAnimationFrame(this.animate);const t=performance.now(),e=t-this.lastFrame,i=Math.min(.1,Math.max(.001,e/1e3));if(this.lastFrame=t,this.classroomDraw){this.classroomDraw();return}this.transform.flushInput();const s=matchMedia("(prefers-reduced-motion: reduce)").matches;let o=this.playbackQ!==null||this.teachingActive&&!this.running||s?1:1-Math.exp(-i/.065);const n=s?1:1-Math.exp(-i/.065),c=this.previewQ||this.playbackQ||this.targetQ;if(this.cartesianGoal&&!this.running&&!this.poseReference&&!this.previewQ&&!this.playbackQ&&!this.localJointQ){const E=Math.max(...c.map((w,A)=>Math.abs(w-this.q[A])));E>0&&(o=Math.min(1,6/E,150*i/E))}const p=this.previewQ?this.previewGrip??this.targetGrip:this.playbackQ?this.playbackGrip??this.targetGrip:this.targetGrip,l=(E,w,A)=>Math.abs(E-w)<1e-5?w:st.lerp(E,w,A);if(this.q=this.q.map((E,w)=>l(E,c[w],o)),this.realQ=this.targetReal.slice(),this.grip=l(this.grip,p,o),this.referenceQ=this.referenceQ.map((E,w)=>l(E,this.simQ[w],n)),this.referenceGrip=l(this.referenceGrip,this.simGrip,n),this.ghost){this.apply(this.ghost,((u=this.poseReference)==null?void 0:u.q)||this.q,((r=this.poseReference)==null?void 0:r.gripper)??this.grip),(v=this.real)!=null&&v.visible&&this.apply(this.real,this.realQ,this.realGrip),(f=this.reference)!=null&&f.visible&&this.apply(this.reference,this.referenceQ,this.referenceGrip);const E=this.poseReference?this.ghost:this.running&&this.mode==="real"&&((_=this.real)!=null&&_.visible)?this.real:this.running&&((T=this.reference)!=null&&T.visible)?this.reference:!this.teachingActive&&this.mode=="observe"&&((y=this.real)!=null&&y.visible)?this.real:this.ghost,w=E.links[this.profile.flange_link],A=w.localToWorld(new k(...this.tcp));if(this.tcpAxes.position.copy(A),w.getWorldQuaternion(this.tcpAxes.quaternion).multiply(this.tcpRotation),!this.poseReference&&!this.teaching&&!this.dragging&&!this.failure&&(this.target.position.copy(A),this.target.quaternion.copy(this.tcpAxes.quaternion),this.transform.update()),this.jointLabels.visible&&this.frames%4==0)for(const O of this.jointLabels.children){const P=O,R=P.userData.index,I=P.userData.canvas,N=I.getContext("2d");N.clearRect(0,0,192,48),N.fillStyle="#fffffff0",N.fillRect(0,0,192,48),N.fillStyle="#3a3d42",N.font="24px sans-serif";const F=st.radToDeg(E.joints[this.profile.joint_names[R]].jointValue[0]);N.fillText(`J${R+1} ${(this.angleUnit=="rad"?F*Math.PI/180:F).toFixed(this.angleUnit=="rad"?3:1)}${this.angleUnit=="rad"?" rad":"°"}`,8,33),P.material.map.needsUpdate=!0,E.links[this.profile.link_names[R]].getWorldPosition(P.position),P.position.z+=.025}this.updateTrail(A,t)}this.dragging||this.controls.update(),this.updateJointHandle(),this.updateElbowHandle(),this.transform.update(),this.renderer.render(this.scene,this.camera),this.afterRender(),this.frames++,performance.now()-this.lastFPS>=1e3&&(this.fps=Math.round(this.frames*1e3/(performance.now()-this.lastFPS)),this.frames=0,this.lastFPS=performance.now())});this.profile=e,this.resetProfile(e),this.stage=t,this.renderer=new q0({antialias:!0,alpha:!1}),this.renderer.setPixelRatio(this.basePixelRatio),this.renderer.setClearColor(15987958),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=z0,this.renderer.shadowMap.autoUpdate=!1,this.renderer.shadowMap.needsUpdate=!0,this.renderer.outputColorSpace=ge,t.append(this.renderer.domElement),this.camera.up.set(0,0,1),this.camera.position.set(.8,-.85,.7),this.controls=new So(this.camera,this.renderer.domElement),this.controls.target.set(.15,0,.28),this.controls.enableDamping=!0,this.controls.dampingFactor=.12,this.controls.maxDistance=3,this.controls.minDistance=.25;const i=new X0(this.renderer);this.scene.environment=i.fromScene(new lk,.04).texture,this.scene.environmentIntensity=.4,i.dispose(),this.scene.add(new da(16777215,13159634,1.6));const s=new be(16777215,3);s.position.set(1,-1,2),s.castShadow=!0,s.shadow.mapSize.set(1024,1024),s.shadow.camera.left=-1,s.shadow.camera.right=1,s.shadow.camera.top=1,s.shadow.camera.bottom=-1,s.shadow.bias=-2e-4,this.scene.add(s);const o=new be(14280191,1.2);o.position.set(-1,.5,.6),this.scene.add(o),this.scene.add(this.group),this.grid.rotation.x=Math.PI/2,this.grid.position.z=-.003,this.scene.add(this.grid,this.axes,this.tcpAxes,this.markerGroup);const n=new tt(new Z0(4,4),new $0({opacity:.09}));n.receiveShadow=!0,n.position.z=-.002,this.scene.add(n),this.target.name="teaching-target",this.target.visible=!1;const c=new J1(.06);c.material.depthTest=!1,c.renderOrder=6,this.target.add(c),this.scene.add(this.target),this.transform=new bP(this.camera,this.renderer.domElement),this.scene.add(this.transform.getHelper(),this.transform.jointRoot,this.transform.elbowRoot),this.transform.setEnabled(!1),this.jointLabels.visible=!1,this.scene.add(this.jointLabels),this.makeJointLabels(),this.rotateRing=this.transform.jointRing;const p=document.querySelector(".viewer-actions");if(p){const l=document.createElement("button");l.id="elbow-toggle",l.textContent="肘部冗余",l.title="保持末端位置和方向，拖动紫色肘部环调整手臂形态",l.classList.toggle("hidden",this.profile.dof!==7),l.setAttribute("aria-pressed","true"),l.onclick=()=>{this.showElbow=!this.showElbow,l.setAttribute("aria-pressed",String(this.showElbow)),this.updateElbowHandle()},p.prepend(l)}this.transform.canStart=()=>this.allowInteraction,this.transform.onEffectorGrab=()=>{this.teaching&&!this.previewQ&&!this.playbackQ&&this.anchorGoalHandle(this.q)},this.transform.pickEffector=l=>{var v;if(!this.teachingActive||!((v=this.ghost)!=null&&v.visible))return null;const u=l.intersectObjects(this.robotMeshes(this.ghost),!1)[0];if(!u)return null;let r=u.object;for(;r;){if(r.name===this.profile.flange_link||r.name.startsWith("gripper")||this.profile.id==="piper"&&["link7","link8"].includes(r.name))return u.point;if(this.profile.link_names.includes(r.name))break;r=r.parent}return null},this.transform.onChange=()=>{this.noteInput(),this.ensureMarker(),this.localTargetDirty=!0,this.localJointQ=null,this.previewQ=null,this.playbackQ=null,this.clearFailure(),this.emitIK()},this.transform.onElbowChange=l=>{this.allowInteraction&&(this.noteInput(),this.onElbow(l))},this.transform.onJointChange=l=>{if(!this.jointDragBase||!this.allowInteraction)return;this.noteInput();const u=this.jointDragBase.slice();u[this.selectedJoint-1]=l,this.localJointQ=u,this.targetQ=u.slice(),this.q=u.slice(),this.cartesianGoal=!1,this.localTargetDirty=!0,this.previewQ=null,this.playbackQ=null,this.setMarkerFromQ(u),this.clearFailure(),this.onJointTarget(u.slice())},this.transform.onGesture=(l,u,r)=>{if(this.dragging=l,this.controls.enabled=!l,l){if(this.inputKind=this.transform.activeKind,this.gestureStartSerial=this.inputSerial,this.controls.enableDamping){const v=this.camera.position.clone(),f=this.camera.quaternion.clone(),_=this.controls.target.clone();this.controls.enableDamping=!1,this.controls.update(),this.camera.position.copy(v),this.camera.quaternion.copy(f),this.controls.target.copy(_),this.camera.updateMatrixWorld(!0),this.controls.enableDamping=!0}this.ensureMarker(),this.previewQ=null,this.playbackQ=null,u==="joint"&&(this.jointDragBase=this.q.slice())}else{if(this.lastDragEnd=performance.now(),!r&&this.allowInteraction&&this.inputSerial>this.gestureStartSerial){if(u==="joint"&&this.localJointQ)this.onJointTarget(this.localJointQ.slice());else if(u!=="joint"&&u!=="elbow"){this.emitIK(!0);const v=()=>{var f;((f=this.teaching)==null?void 0:f.status)==="invalid"&&this.snapTargetToFlange()};v(),setTimeout(v,260)}}this.jointDragBase=null}this.styleArms(),this.onTargetGesture(l)},this.renderer.domElement.addEventListener("dblclick",l=>this.pick(l,!0)),this.renderer.domElement.addEventListener("click",l=>this.pick(l,!1)),this.renderer.domElement.tabIndex=0,this.renderer.domElement.setAttribute("aria-label","三维视图：直接拖动夹爪或中心方块在屏幕平面移动；按住拖动时用 Shift 或滚轮调整深度。拖箭头沿轴平移，拖圆环旋转，点选连杆后拖金色关节环。方向键旋转视角，加减号缩放。"),this.renderer.domElement.addEventListener("keydown",l=>{if(this.dragging)return;const u=this.camera.position.clone().sub(this.controls.target);if(["ArrowLeft","ArrowRight"].includes(l.key))u.applyAxisAngle(new k(0,0,1),l.key=="ArrowLeft"?.12:-.12);else if(["ArrowUp","ArrowDown"].includes(l.key))u.z+=l.key=="ArrowUp"?.08:-.08;else if(["+","-","="].includes(l.key))u.multiplyScalar(l.key=="-"?1.1:.9);else return;l.preventDefault(),this.camera.position.copy(this.controls.target).add(u),this.controls.update()}),new ResizeObserver(()=>this.resize()).observe(t),this.resize(),this.animate(),this.load()}resetProfile(t){this.profile=t,this.tcp=t.tcp_mm.map(e=>e/1e3),this.tcpRotation.setFromEuler(new Ke(...(t.tcp_rpy_deg||[0,0,0]).map(e=>st.degToRad(e)),"ZYX")),this.q=t.initial_q.slice(),this.targetQ=this.q.slice(),this.realQ=this.q.slice(),this.targetReal=this.q.slice(),this.simQ=this.q.slice(),this.referenceQ=this.q.slice(),this.selectedJoint=1}setJointLimits(t){this.jointLimits=t;for(const e of[this.ghost,this.reference,this.real])e&&(this.profile.joint_names.forEach((i,s)=>{const o=e.joints[i],n=t[s];!o||!n||(o.limit.lower=st.degToRad(n[0]),o.limit.upper=st.degToRad(n[1]))}),this.appliedPose.delete(e))}makeJointLabels(){this.jointLabels.traverse(t=>{var e;t instanceof ls&&((e=t.material.map)==null||e.dispose(),t.material.dispose())}),this.jointLabels.clear();for(let t=0;t<this.profile.dof;t++){const e=document.createElement("canvas");e.width=192,e.height=48;const i=new ls(new W0({map:new K0(e),depthTest:!1}));i.scale.set(.085,.02125,1),i.userData.canvas=e,i.userData.index=t,this.jointLabels.add(i)}}async configureRobot(t){this.clearTeaching(),this.setPoseReference(null),this.clearTrail(),this.loaded=!1,this.group.clear(),this.ghost=void 0,this.real=void 0,this.reference=void 0,this.resetProfile(t),this.makeJointLabels(),this.renderedState=null,await this.load()}async load(){const t=++this.modelLoadEpoch,e=this.profile;try{const i=new Y0,s=new Promise((l,u)=>{i.onLoad=()=>l(),i.onError=r=>u(new Error("模型资源加载失败："+r))}),o=new RP(i).setMeshoptDecoder($t),n=new J0(i);n.loadMeshCb=(l,u,r)=>{o.load(l,v=>r(v.scene),void 0,v=>r(new Ft,v))};const c=await n.loadAsync(e.urdf);if(await s,t!==this.modelLoadEpoch)return;c.traverse(l=>{l instanceof tt&&!l.geometry.attributes.normal&&(l.geometry=OP(l.geometry,Math.PI/6))}),this.ghost=c,this.real=c.clone(),this.reference=c.clone(),this.setJointLimits(this.jointLimits);for(const l of e.joint_names)this.real.joints[l].ignoreLimits=!0;this.ghost.name="goal-arm",this.real.name="real-feedback-arm",this.reference.name="sim-current-reference",this.group.add(this.ghost,this.real,this.reference),this.real.visible=!1,this.reference.visible=!1;const p=new Map;for(const l of[this.ghost,this.real,this.reference])l.traverse(u=>{var y;if(!(u instanceof tt))return;const r=u.material;let v=this.solidForMaterial.get(r);v||(v=e.id==="piper"||e.id==="piper_x"?r.clone():new Pe({metalness:.35,roughness:.45,color:((y=r.color)==null?void 0:y.clone())||new Bt(10988981),map:r.map||null}),e.id==="nero"&&v.color.getHex()<1447446&&v.color.setRGB(.035,.035,.04),this.solidForMaterial.set(r,v),this.solidForMaterial.set(v,v));const f=new Zt({color:9148844,transparent:!0,opacity:.045,depthWrite:!1});this.solidForMaterial.set(f,v),this.armMaterials.set(u,{solid:v,reference:f}),u.material=v,u.castShadow=!0,u.receiveShadow=!0;let _=p.get(u.geometry);_||(_=new Q0(u.geometry,60),p.set(u.geometry,_));const T=new We(_,new w1({transparent:!0,opacity:.18,depthWrite:!1}));T.visible=!1,u.add(T)});if(this.updateArmVisibility(!0),this.apply(this.ghost,this.q,this.grip),this.apply(this.real,this.q,this.grip),this.apply(this.reference,this.q,this.grip),e.id!=="piper"){const l=new va().setFromObject(this.ghost),u=l.getCenter(new k);this.controls.target.copy(u),this.camera.position.copy(u).add(new k(.95,-1.05,.8).normalize().multiplyScalar(l.getSize(new k).length()*1.9)),this.controls.update()}this.loaded=!0,this.onReady()}catch(i){this.onError(String(i))}}apply(t,e,i){const s=this.appliedPose.get(t);if(!(s&&s.gripper===i&&e.every((o,n)=>o===s.q[n]))){e.forEach((o,n)=>t.setJointValue(this.profile.joint_names[n],st.degToRad(o)));for(const o of this.profile.gripper_joints)t.setJointValue(o.name,i*o.multiplier);t.updateMatrixWorld(!0),this.appliedPose.set(t,{q:e.slice(),gripper:i}),t.userData.castsShadow!==!1&&(this.renderer.shadowMap.needsUpdate=!0),this.poseRevisions.set(t,(this.poseRevisions.get(t)||0)+1)}}get teachingActive(){return!!this.teaching||this.markerInitialized}setState(t){var l,u,r,v;const e=["running","paused"].includes(t.run.status),i=this.running!==e;this.running=e;const s=this.mode!==t.mode;if(this.mode=t.mode,this.simQ=t.sim.q.slice(),this.simGrip=t.sim.gripper,!this.teaching){const f=((l=t.comparison)==null?void 0:l.reference)==="real_command"?t.comparison.target_q:t.ghost_target,_=Array.isArray((u=t.real)==null?void 0:u.q)&&t.real.q.length===this.profile.dof?t.real.q:null;this.targetQ=(t.mode==="real"?_||t.sim.q:f||t.sim.q).slice(),this.targetGrip=t.mode==="real"&&t.gripper_setpoint!=null?t.gripper_setpoint:t.sim.gripper}const o=!!t.real&&ue(t.real.feedback_age_ms)&&((r=t.real.q)==null?void 0:r.length)===this.profile.dof&&t.real.q.every(Number.isFinite);if(o){this.targetReal=t.real.q.slice();const f=Ie(t.real,((v=t.protocol_info)==null?void 0:v.protocol)==="V3");f.width!==null&&(this.realGrip=f.width);const _=this.profile.id==="piper"?["link7","link8"]:["gripper_link1","gripper_link2"];if(this.real&&this.profile.gripper_joints.length)for(const T of _){const y=this.real.links[T];y&&(y.visible=f.width!==null)}}const n=!!this.real&&this.real.visible!==o;this.real&&(this.real.visible=o);const c=o&&Math.max(...this.targetQ.map((f,_)=>Math.abs(f-t.real.q[_])))>5,p=this.mismatch!==c;this.mismatch=c,this.playbackQ=null,this.updateArmVisibility(n||p||i||s)}setGhost(t,e){this.playbackQ=t.slice(),this.playbackGrip=e??null}setTarget(t){this.mode==="real"&&!this.teachingActive&&(this.targetQ=t.slice())}setInteractionPermission(t){this.requestedInteraction=t,t=t&&!this.poseReference,this.allowInteraction!==t&&(this.allowInteraction=t,this.transform.setEnabled(t),t?this.updateJointHandle():(this.controls.enabled=!0,this.transform.setJoint(null)))}setTeachingTarget(t){var p,l;if(!t){this.clearTeaching();return}const e=((p=this.teaching)==null?void 0:p.id)!==t.id,i=((l=this.teaching)==null?void 0:l.continuation_step)??0,s=t.continuation_step??0;if(!e&&(t.seq<this.lastTargetSeq||s<i))return;e&&(this.lastTargetSeq=-1,this.lastSolutionSeq=-1,this.previewQ=null,this.playbackQ=null);const o=this.teachingActive;this.teaching={...t,q:t.q.slice(),xyz:t.xyz.slice(),quat:t.quat.slice()};const n=this.markerMatches(t.xyz,t.quat);(!this.markerInitialized||!this.dragging&&!this.localTargetDirty&&t.seq>this.lastTargetSeq)&&(this.target.position.fromArray(t.xyz.map(u=>u/1e3)),this.target.quaternion.fromArray(t.quat).normalize(),this.markerInitialized=!0),n&&!this.dragging&&(this.localTargetDirty=!1),this.localJointQ&&t.q.every((u,r)=>Math.abs(u-this.localJointQ[r])<.001)&&!this.jointDragBase&&(this.localJointQ=null);const c=t.solution_seq??t.solved_seq;if(!this.localJointQ&&c>=this.lastSolutionSeq&&t.q.length===this.profile.dof&&t.q.every(Number.isFinite)){(e||c>this.lastSolutionSeq||s>i)&&(this.solutionReceivedAt=performance.now());const u=t.input_kind==="pose"||t.input_kind==="elbow";(e||u||t.q.some((r,v)=>Math.abs(r-this.targetQ[v])>1e-7))&&(this.cartesianGoal=u),this.targetQ=t.q.slice(),this.targetGrip=t.gripper,this.lastSolutionSeq=c}this.lastTargetSeq=Math.max(this.lastTargetSeq,t.seq),this.target.visible=!this.poseReference,(!this.localTargetDirty||n)&&(this.target.material.color.setHex(t.status==="invalid"?15026253:t.status==="solving"?13935661:this.modeColour),t.status!=="invalid"&&this.clearFailure()),this.updateArmVisibility(e||!o),this.transform.update()}clearTeaching(){this.hideGizmo(),this.teaching=void 0,this.markerInitialized=!1,this.localTargetDirty=!1,this.cartesianGoal=!1,this.lastTargetSeq=-1,this.lastSolutionSeq=-1,this.previewQ=null,this.playbackQ=null,this.previewGrip=null,this.playbackGrip=null,this.localJointQ=null,this.jointDragBase=null,this.inputSeq=0,this.inputAt=0,this.solutionReceivedAt=0,this.jointSelected=!1,this.transform.setJoint(null),this.clearFailure(),this.target.visible=!1,this.targetQ=this.simQ.slice(),this.targetGrip=this.simGrip,this.updateArmVisibility(!0)}setTeachingPreview(t,e){this.previewQ=(t==null?void 0:t.slice())||null,this.previewGrip=t?e??null:null}setExternalPose(t){this.previewQ=t.slice()}clearExternalPose(){this.previewQ=null}noteInputSequence(t){Number.isFinite(t)&&(this.inputSeq=t)}noteInput(){this.inputSerial++,this.inputAt=this.transform.lastInputAt||performance.now(),this.inputKind=this.transform.activeKind}get hasPoseReference(){return this.poseReference!==null}setPoseReference(t){var e,i;if(!(!t&&!this.poseReference)){if(t&&(t.q.length!==this.profile.dof||!t.q.every(Number.isFinite)||!Number.isFinite(t.gripper)))throw new Error("参考姿态需要对应机型的有限关节角和有限夹爪开度。");t&&!this.poseReference&&(this.targetWasVisible=this.target.visible,this.referenceVisibility={markers:this.markerGroup.visible,trail:((e=this.trail)==null?void 0:e.visible)??!0,failure:((i=this.failure)==null?void 0:i.visible)??!0}),this.poseReference=t?{q:t.q.slice(),gripper:t.gripper}:null,t?(this.transform.cancel(),this.target.visible=!1,this.markerGroup.visible=!1,this.trail&&(this.trail.visible=!1),this.failure&&(this.failure.visible=!1)):(this.target.visible=this.targetWasVisible&&(this.teachingActive||!!this.failure),this.referenceVisibility&&(this.markerGroup.visible=this.referenceVisibility.markers,this.trail&&(this.trail.visible=this.referenceVisibility.trail),this.failure&&(this.failure.visible=this.referenceVisibility.failure)),this.referenceVisibility=null),this.setInteractionPermission(this.requestedInteraction),this.updateArmVisibility(!0)}}setGizmoSpace(t){this.gizmoSpace=t,this.transform.setSpace(t)}markerMatches(t,e){return this.markerInitialized?this.target.position.distanceToSquared(new k(...t.map(i=>i/1e3)))<1e-12&&1-Math.abs(this.target.quaternion.dot(new Rt().fromArray(e).normalize()))<1e-9:!1}ensureMarker(){var i;if(this.markerInitialized)return;const t=this.mode!=="sim"&&((i=this.real)==null?void 0:i.visible),e=t?this.real:this.ghost;e&&(this.targetQ=(t?this.realQ:this.q).slice(),this.targetGrip=t?this.realGrip:this.grip,this.target.position.copy(e.links[this.profile.flange_link].localToWorld(new k(...this.tcp))),e.links[this.profile.flange_link].getWorldQuaternion(this.target.quaternion).multiply(this.tcpRotation),this.markerInitialized=!0,this.target.visible=!0,this.updateArmVisibility(!0))}anchorGoalHandle(t){this.localTargetDirty=!1,this.localJointQ=null,this.setMarkerFromQ(t),this.ghost&&this.cartesianGoal&&t.some((e,i)=>Math.abs(e-this.q[i])>1e-7)&&this.apply(this.ghost,this.q,this.grip),this.transform.update()}setMarkerFromQ(t){this.ghost&&(this.apply(this.ghost,t,this.targetGrip),this.target.position.copy(this.ghost.links[this.profile.flange_link].localToWorld(new k(...this.tcp))),this.ghost.links[this.profile.flange_link].getWorldQuaternion(this.target.quaternion).multiply(this.tcpRotation),this.markerInitialized=!0,this.target.visible=!0)}updateArmVisibility(t=!1){var i;const e=!!((i=this.reference)!=null&&i.visible);this.reference&&(this.reference.visible=!1),this.ghost&&(this.ghost.visible=this.mode==="sim"||!!this.poseReference),(t||e)&&this.styleArms()}setModeColour(t){var i;const e=t=="real"?15759898:t=="observe"?1221503:3107839;e==this.modeColour&&((i=this.ghost)!=null&&i.userData.styled)||(this.modeColour=e,this.styleArms(),this.target.material.color.setHex(this.modeColour),this.trail&&this.trail.material.color.setHex(e))}styleArms(){var s,o;const t=!!this.poseReference||this.teachingActive&&!this.running,e=!!((s=this.real)!=null&&s.visible)&&this.mode!=="sim"&&!this.poseReference,i=(n,c)=>{if(!n)return;const p=c&&!(t&&this.dragging);n.userData.castsShadow=p,n.userData.visualRole=c?"primary":"reference",n.traverse(l=>{if(!(l instanceof tt))return;const u=this.armMaterials.get(l);if(!u)return;const r=e&&n===this.ghost,v=this.mode==="sim"&&n===this.real;u.reference.color.setHex(v?3107839:r?3767295:9148844),u.reference.opacity=v?.55:r?this.mismatch?.3:.1:.045,l.material=c?u.solid:u.reference;let f=l;for(;f&&!["base_link","arm_base","gripper_base",...this.profile.link_names].includes(f.name);)f=f.parent;l.visible=(f==null?void 0:f.name)!=="base_link"||c,l.castShadow=p,l.receiveShadow=c;for(const _ of l.children)if(_ instanceof We){_.visible=!c;const T=_.material;T.color.setHex(this.dark?8886189:6913433),T.opacity=.18,T.depthWrite=!1,T.depthTest=!0}})};i(this.ghost,!e&&(t||!this.teachingActive&&this.mode==="sim")),i(this.reference,!t&&this.teachingActive&&((o=this.teaching)==null?void 0:o.source)==="sim"),i(this.real,e),this.ghost&&(this.ghost.userData.styled=!0),this.renderer.shadowMap.needsUpdate=!0}setTheme(t){this.dark=t,this.renderer.setClearColor(t?987154:15987958),this.scene.remove(this.grid),this.grid.dispose(),this.grid=new ds(2,20,t?3817029:13225169,t?2369324:14935528),this.grid.rotation.x=Math.PI/2,this.grid.position.z=-.003,this.scene.add(this.grid),this.styleArms()}setWorkspace(t,e){this.workspaceBox&&(this.scene.remove(this.workspaceBox),this.workspaceBox.geometry.dispose());const i=new va(new k(...t.map(s=>s/1e3)),new k(...e.map(s=>s/1e3)));this.workspaceBox=new tr(i,9873605),this.workspaceBox.visible=!1,this.scene.add(this.workspaceBox)}showGizmo(t="combined"){this.allowInteraction&&(this.ensureMarker(),this.gizmoMode=t,this.transform.setMode(t),this.transform.setSpace(this.gizmoSpace),this.target.visible=!0,this.transform.attach(this.target),this.onGizmoMode(t))}hideGizmo(){this.transform.detach(),this.target.visible=this.teachingActive||!!this.failure,this.onGizmoMode("")}emitIK(t=!1){const e=performance.now();!t&&e-this.lastIK<18||(this.lastIK=e,this.allowInteraction&&this.onIK(this.target.position.toArray().map(i=>i*1e3),this.target.quaternion.clone().normalize().toArray()))}snapTargetToFlange(){var i;const t=(i=this.real)!=null&&i.visible?this.real:this.ghost;if(!t)return;const e=t.links[this.profile.flange_link];e&&(this.target.position.copy(e.localToWorld(new k(...this.tcp))),e.getWorldQuaternion(this.target.quaternion).multiply(this.tcpRotation),this.markerInitialized=!0,this.target.visible=!0,this.localTargetDirty=!1,this.transform.update(),this.emitIK(!0))}ikResult(t){this.target.material.color.set(t?this.modeColour:15026253)}showFailure(t,e){if(this.teachingActive)return;this.clearFailure();const i=new k(...t.map(o=>o/1e3)),s=new k(...e.map(o=>o/1e3));this.failure=new Ma(new P1().setFromPoints([i,s]),new w1({color:15026253,depthTest:!1})),this.failure.renderOrder=10,this.scene.add(this.failure),this.target.visible=!0,this.target.position.copy(s),this.ikResult(!1)}clearFailure(){this.failure&&(this.scene.remove(this.failure),this.failure.geometry.dispose(),this.failure.material.dispose(),this.failure=void 0)}view(t){this.dragging&&this.transform.cancel();const e=this.controls.target,i={front:[1,0,.35],side:[0,-1,.35],top:[0,0,1.4],iso:[.95,-1.05,.8]};this.camera.position.copy(e).add(new k(...i[t])),this.controls.update()}pick(t,e){if(this.dragging||performance.now()-this.lastDragEnd<300)return;const i=this.renderer.domElement.getBoundingClientRect();this.pointer.set((t.clientX-i.left)/i.width*2-1,-(t.clientY-i.top)/i.height*2+1),this.ray.setFromCamera(this.pointer,this.camera);const s=this.jointArm(),o=s?this.ray.intersectObjects(this.robotMeshes(s),!1):[];if(!o.length)return;let n=o[0].object;for(;n;){if(this.profile.link_names.includes(n.name)){this.selectJoint(this.profile.link_names.indexOf(n.name)+1);break}n=n.parent}e&&(this.controls.target.copy(o[0].point),this.camera.position.sub(o[0].point).normalize().multiplyScalar(.5).add(o[0].point))}selectJoint(t){!Number.isInteger(t)||t<1||t>this.profile.dof||(this.selectedJoint!==t&&this.transform.cancel(),this.selectedJoint=t,this.jointSelected=!0,this.updateJointHandle(),this.onJointSelected(t))}jointArm(){var t;return!this.teachingActive&&this.mode!=="sim"&&((t=this.real)!=null&&t.visible)?this.real:this.ghost}robotMeshes(t){let e=this.robotMeshCache.get(t);return e||(e=[],t.traverse(i=>{i instanceof tt&&e.push(i)}),this.robotMeshCache.set(t,e)),e.filter(i=>i.visible)}updateJointHandle(){const t=this.jointArm(),e=t==null?void 0:t.joints[this.profile.joint_names[this.selectedJoint-1]];if(!this.jointSelected||!this.allowInteraction||!e){this.transform.setJoint(null);return}const i=e.getWorldQuaternion(new Rt),s=st.radToDeg(e.jointValue[0]);this.transform.setJoint({position:e.getWorldPosition(new k),axis:e.axis.clone().applyQuaternion(i),angle:s,lower:st.radToDeg(e.limit.lower),upper:st.radToDeg(e.limit.upper)})}updateElbowHandle(){var e;const t=(e=this.teaching)==null?void 0:e.elbow;if(!this.showElbow||!this.profile.elbow_link||!t||!this.allowInteraction||this.poseReference||this.running){this.transform.setElbow(null);return}this.transform.setElbow({position:new k().fromArray(t.center).multiplyScalar(.001),axis:new k().fromArray(t.axis),u:new k().fromArray(t.u),radius:t.radius*.001,angle:t.angle,lower:-1/0,upper:1/0})}getHandleScreenPositions(){this.updateJointHandle();const t=this.transform.getHandleScreenPositions(),e=this.jointArm();if(!e)return t;const i=this.renderer.domElement.getBoundingClientRect(),s=new Je;e.updateMatrixWorld(!0);const o=this.robotMeshes(e);let n=this.qaJointPoints.get(e);n||(n=new Map,this.qaJointPoints.set(e,n));const c=p=>{let l=p;for(;l;){if(this.profile.link_names.includes(l.name))return l.name;l=l.parent}return""};for(let p=1;p<=this.profile.dof;p++){const l=(r,v)=>{const f=v.clone().applyMatrix4(r.matrixWorld).project(this.camera);if(f.z>1||f.z<-1)return!1;s.setFromCamera(new ct(f.x,f.y),this.camera);const _=s.intersectObjects(o,!1)[0];if(!_||c(_.object)!==this.profile.link_names[p-1])return!1;const T=i.left+(f.x+1)*i.width/2,y=i.top+(1-f.y)*i.height/2;return T>i.left+5&&T<i.right-5&&y>i.top+5&&y<i.bottom-5?(t["joint"+p]={x:T,y},n.set(p,{mesh:r,point:v}),!0):!1},u=n.get(p);if(!(u&&l(u.mesh,u.point)))for(const r of o.filter(v=>c(v)===this.profile.link_names[p-1])){let v=this.sampleCache.get(r.geometry);if(!v){const f=r.geometry.attributes.position,_=Math.max(3,Math.floor(f.count/216)*3);v=[];for(let T=0;T+2<f.count;T+=_)v.push(new k().fromBufferAttribute(f,T).add(new k().fromBufferAttribute(f,T+1)).add(new k().fromBufferAttribute(f,T+2)).multiplyScalar(1/3));this.sampleCache.set(r.geometry,v)}if(v.some(f=>l(r,f)))break}}for(const p of this.profile.id==="piper"?["gripper_base","link7","link8"]:["gripper_base","gripper_link1","gripper_link2",this.profile.flange_link]){const l=o.find(E=>{let w=E;for(;w;){if(w.name===p)return!0;w=w.parent}return!1});if(!l)continue;l.geometry.computeBoundingBox();const u=l.geometry.boundingBox,r=u.getCenter(new k),v=[["center",r],["x_min",r.clone().setX(u.min.x)],["x_max",r.clone().setX(u.max.x)],["y_min",r.clone().setY(u.min.y)],["y_max",r.clone().setY(u.max.y)],["z_min",r.clone().setZ(u.min.z)],["z_max",r.clone().setZ(u.max.z)]],f=l.geometry.attributes.position,_=l.geometry.index,T=(_==null?void 0:_.count)??f.count,y=Math.floor(T/3);for(let E=0;E<6;E++){const w=Math.min(y-1,Math.floor(E*y/6)),A=new k;for(let O=0;O<3;O++)A.add(new k().fromBufferAttribute(f,_?_.getX(w*3+O):w*3+O));v.push(["surface_"+E,A.multiplyScalar(1/3)])}for(const[E,w]of v){const A=w.clone().applyMatrix4(l.matrixWorld).project(this.camera),O=i.left+(A.x+1)*i.width/2,P=i.top+(1-A.y)*i.height/2,R=this.transform.getScreenHit(O,P),I={x:O,y:P,dragTo:{x:O+18,y:P-12},hit:!!(R!=null&&R.effector),source:p+"/"+E,...R!=null&&R.effector?{}:{blockedBy:R?R.kind==="free"?"center":R.kind+"-"+R.axis:"occluded-or-empty"}};t["effector_"+p+"_"+E]=I,!t.effector&&I.hit&&A.z>=-1&&A.z<=1&&O>i.left+8&&O<i.right-8&&P>i.top+8&&P<i.bottom-8&&(t.effector={...I})}}return t}poses(t){this.markerGroup.clear()}clearTrail(){this.trailPoints=[],this.lastTrailUpdate=0,this.trailBuffer=void 0,this.trail&&(this.trail.geometry.dispose(),this.trail.material.dispose(),this.scene.remove(this.trail),this.trail=void 0)}updateTrail(t,e){if(!this.trailEnabled||this.poseReference||e-this.lastTrailUpdate<50)return;this.lastTrailUpdate=e;let i=!1;(!this.trailPoints.length||this.trailPoints[this.trailPoints.length-1].point.distanceToSquared(t)>1e-6)&&(this.trailPoints.push({point:t.clone(),time:e}),i=!0);let s=Math.max(0,this.trailPoints.length-1e4);if(!this.wholeTrail)for(;s<this.trailPoints.length&&e-this.trailPoints[s].time>5e3;)s++;if(s&&(this.trailPoints.splice(0,s),i=!0),!i)return;if(!this.trail){this.trailBuffer=new Qe(new Float32Array(1e4*3),3).setUsage(er);const n=new P1().setAttribute("position",this.trailBuffer);n.setDrawRange(0,0),this.trail=new Ma(n,new w1({color:this.modeColour,transparent:!0,opacity:.55})),this.trail.frustumCulled=!1,this.scene.add(this.trail)}const o=this.trailBuffer;for(let n=0;n<this.trailPoints.length;n++){const c=this.trailPoints[n].point;o.setXYZ(n,c.x,c.y,c.z)}o.clearUpdateRanges(),o.addUpdateRange(0,this.trailPoints.length*3),o.needsUpdate=!0,this.trail.geometry.setDrawRange(0,this.trailPoints.length)}readRenderedRobot(t){var _,T;if(!t)return null;const e=t.links[this.profile.flange_link].matrixWorld.elements,i=this.poseRevisions.get(t)||0,s=this.robotMeshes(t)[0],o=s==null?void 0:s.material,n=(o==null?void 0:o.opacity)??0,c=(o==null?void 0:o.depthWrite)??!1,p=String(t.userData.visualRole||"unknown"),l=this.renderedRobotCache.get(t);if(l&&l.revision===i&&l.value.visible===t.visible&&l.value.alpha===n&&l.value.depthWrite===c&&l.value.role===p&&this.tcp.every((y,E)=>y===l.tcp[E])&&e.every((y,E)=>y===l.matrix[E]))return l.value;const[u,r,v]=this.tcp,f={q:this.profile.joint_names.map(y=>st.radToDeg(t.joints[y].jointValue[0])),xyz:[(e[0]*u+e[4]*r+e[8]*v+e[12])*1e3,(e[1]*u+e[5]*r+e[9]*v+e[13])*1e3,(e[2]*u+e[6]*r+e[10]*v+e[14])*1e3],quat:new Rt().setFromRotationMatrix(t.links[this.profile.flange_link].matrixWorld).multiply(this.tcpRotation).normalize().toArray(),gripper:this.profile.gripper_joints.length?(((_=t.joints[this.profile.gripper_joints[0].name])==null?void 0:_.jointValue[0])||0)/this.profile.gripper_joints[0].multiplier:((T=this.appliedPose.get(t))==null?void 0:T.gripper)??0,visible:t.visible,alpha:n,depthWrite:c,role:p};return this.renderedRobotCache.set(t,{revision:i,matrix:e.slice(),tcp:this.tcp.slice(),value:f}),f}afterRender(){var e,i,s;this.renderedState||(this.renderedState={frame:0,rendered_at:0,dragging:!1,input_kind:null,input_serial:0,input_seq:0,input_at:0,solution_seq:-1,solution_received_at:0,target_id:null,target_seq:-1,status:null,marker:{xyz:[0,0,0],quat:[0,0,0,1]},ghost:null,reference:null,real:null,referencePreview:null,camera:{position:[0,0,0],quaternion:[0,0,0,1],target:[0,0,0]},references_independent:!1,render_pixel_ratio:this.basePixelRatio,pointer_moves_seen:0});const t=this.renderedState;t.frame=++this.renderFrame,t.rendered_at=performance.now(),t.dragging=this.dragging,t.input_kind=this.inputKind,t.input_serial=this.inputSerial,t.input_seq=this.inputSeq,t.input_at=this.inputAt,t.solution_seq=this.lastSolutionSeq,t.solution_received_at=this.solutionReceivedAt,t.target_id=((e=this.teaching)==null?void 0:e.id)??null,t.target_seq=((i=this.teaching)==null?void 0:i.seq)??-1,t.status=((s=this.teaching)==null?void 0:s.status)??null,this.target.position.toArray(t.marker.xyz);for(let o=0;o<3;o++)t.marker.xyz[o]*=1e3;if(this.target.quaternion.toArray(t.marker.quat),t.ghost=this.readRenderedRobot(this.ghost),t.reference=this.readRenderedRobot(this.reference),t.real=this.readRenderedRobot(this.real),t.referencePreview=this.poseReference?t.ghost:null,this.camera.position.toArray(t.camera.position),this.camera.quaternion.toArray(t.camera.quaternion),this.controls.target.toArray(t.camera.target),t.references_independent=!!this.ghost&&!!this.reference&&!!this.real&&this.ghost.joints.joint1!==this.reference.joints.joint1&&this.ghost.joints.joint1!==this.real.joints.joint1&&this.ghost.links[this.profile.flange_link]!==this.reference.links[this.profile.flange_link],t.render_pixel_ratio=this.renderer.getPixelRatio(),t.pointer_moves_seen=this.transform.pointerMovesSeen,this.captureActive){const o={...t,marker:{xyz:t.marker.xyz.slice(),quat:t.marker.quat.slice()},camera:{position:t.camera.position.slice(),quaternion:t.camera.quaternion.slice(),target:t.camera.target.slice()}};this.captureFrames.length<this.captureLimit?this.captureFrames.push(o):(this.captureFrames[this.captureIndex]=o,this.captureIndex=(this.captureIndex+1)%this.captureLimit)}}getRenderedGoal(){var t;return((t=this.renderedState)==null?void 0:t.ghost)||null}getRenderedState(){return this.renderedState?structuredClone(this.renderedState):null}startRenderCapture(t=1800){return new URL(location.href).searchParams.get("qa")!=="1"?!1:(this.captureLimit=Math.max(1,Math.min(3600,Number.isFinite(t)?Math.floor(t):1800)),this.captureFrames=[],this.captureIndex=0,this.captureActive=!0,!0)}stopRenderCapture(){this.captureActive=!1;const t=this.captureFrames.length===this.captureLimit?[...this.captureFrames.slice(this.captureIndex),...this.captureFrames.slice(0,this.captureIndex)]:this.captureFrames.slice();return this.captureFrames=[],this.captureIndex=0,structuredClone(t)}copyTeachingArm(){if(!this.ghost||!this.loaded)throw new Error("机械臂模型仍在加载。");const t=this.ghost.clone();return t.visible=!0,t.traverse(e=>{e instanceof tt?(e.visible=!0,e.material=this.solidForMaterial.get(e.material)||e.material):e instanceof We&&(e.visible=!1)}),{robot:t,setPose:(e,i)=>this.apply(t,e,i)}}renderPoseThumbnail(t){const e={q:t.q.slice(),gripper:t.gripper},i=this.thumbnailQueue.then(async()=>{for(;this.dragging;)await new Promise(W=>window.setTimeout(W,50));if(await new Promise(W=>{window.requestIdleCallback?window.requestIdleCallback(()=>W(),{timeout:500}):window.setTimeout(W,0)}),!this.ghost)throw new Error("模型尚未加载，无法生成姿态缩略图。");const s=this.ghost.clone();s.traverse(W=>{W instanceof tt?(W.visible=!0,W.material=this.solidForMaterial.get(W.material)||W.material,W.castShadow=!1,W.receiveShadow=!1):W instanceof We&&(W.visible=!1)}),this.apply(s,e.q,e.gripper);const o=new C1;o.environment=this.scene.environment,o.environmentIntensity=.4,o.background=new Bt(this.dark?987154:15987958),o.add(s,new da(16777215,13159634,1.6));const n=new be(16777215,3);n.position.set(1,-1,2),o.add(n);const c=new be(14280191,1.2);c.position.set(-1,.5,.6),o.add(c);const p=320,l=200,u=new k(.95,-1.05,.8).normalize(),r=new k(0,0,1).cross(u).normalize(),v=u.clone().cross(r).normalize(),f=[],_=new k;let T=1/0,y=-1/0,E=1/0,w=-1/0,A=1/0,O=-1/0;s.traverse(W=>{if(!(W instanceof tt)||!W.visible)return;const gt=W.geometry.attributes.position;for(let b=0;b<gt.count;b++){_.fromBufferAttribute(gt,b).applyMatrix4(W.matrixWorld);const H=_.dot(r),ot=_.dot(v),lt=_.dot(u);f.push(H,ot,lt),T=Math.min(T,H),y=Math.max(y,H),E=Math.min(E,ot),w=Math.max(w,ot),A=Math.min(A,lt),O=Math.max(O,lt)}});const P=Math.tan(st.degToRad(17.5)),R=P*p/l,I=R*(1-24/p),N=P*(1-20/l),F=(A+O)/2;let _t=(T+y)/2,at=(E+w)/2,ht=.3;const ae=()=>{ht=.05;for(let W=0;W<f.length;W+=3){const gt=f[W]-_t,b=f[W+1]-at,H=f[W+2]-F;ht=Math.max(ht,H+Math.abs(gt)/I,H+Math.abs(b)/N,H+.02)}};for(let W=0;W<3;W++){ae();let gt=1/0,b=-1/0,H=1/0,ot=-1/0;for(let lt=0;lt<f.length;lt+=3){const De=ht-(f[lt+2]-F),Ve=(f[lt]-_t)/(De*R),me=(f[lt+1]-at)/(De*P);gt=Math.min(gt,Ve),b=Math.max(b,Ve),H=Math.min(H,me),ot=Math.max(ot,me)}_t+=(gt+b)/2*ht*R,at+=(H+ot)/2*ht*P}ae();const Yt=r.clone().multiplyScalar(_t).addScaledVector(v,at).addScaledVector(u,F),se=new H1(35,p/l,.01,20);se.up.set(0,0,1),se.position.copy(Yt).addScaledVector(u,ht),se.lookAt(Yt);const jt=new ar(p,l);jt.texture.colorSpace=ge;const i1=this.renderer.getRenderTarget(),Lt=this.renderer.getViewport(new ps),oe=this.renderer.getScissor(new ps),Gt=this.renderer.getScissorTest(),re=this.renderer.autoClear,ke=this.renderer.getClearColor(new Bt),ve=this.renderer.getClearAlpha(),Ne=this.renderer.shadowMap.enabled,n1=this.renderer.shadowMap.needsUpdate;try{this.renderer.shadowMap.enabled=!1,this.renderer.autoClear=!0,this.renderer.setRenderTarget(jt),this.renderer.setScissorTest(!1),this.renderer.render(o,se);const W=new Uint8Array(p*l*4);this.renderer.readRenderTargetPixels(jt,0,0,p,l,W);const gt=document.createElement("canvas");gt.width=p,gt.height=l;const b=gt.getContext("2d"),H=b.createImageData(p,l);for(let ot=0;ot<l;ot++)H.data.set(W.subarray((l-1-ot)*p*4,(l-ot)*p*4),ot*p*4);return b.putImageData(H,0,0),gt.toDataURL("image/png")}finally{this.renderer.setRenderTarget(i1),this.renderer.setViewport(Lt),this.renderer.setScissor(oe),this.renderer.setScissorTest(Gt),this.renderer.setClearColor(ke,ve),this.renderer.autoClear=re,this.renderer.shadowMap.enabled=Ne,this.renderer.shadowMap.needsUpdate=n1,jt.dispose()}});return this.thumbnailQueue=i.catch(()=>{}),i}screenshot(){this.renderer.render(this.scene,this.camera),this.afterRender();const t=document.createElement("canvas");t.width=240,t.height=160;const e=t.getContext("2d");e.fillStyle=this.dark?"#0f1012":"#f3f4f6",e.fillRect(0,0,240,160);const i=this.renderer.domElement,s=Math.min(240/i.width,160/i.height);return e.drawImage(i,(240-i.width*s)/2,(160-i.height*s)/2,i.width*s,i.height*s),t.toDataURL("image/png")}resize(){const t=this.stage.clientWidth,e=this.stage.clientHeight;t&&e&&(this.dragging&&this.transform.cancel(),this.renderer.setSize(t,e),this.camera.aspect=t/e,this.camera.updateProjectionMatrix())}}class gk{constructor(t){m(this,"id",null);m(this,"seq",0);m(this,"intent",null);m(this,"pending",null);m(this,"inFlight",null);m(this,"dragging",!1);m(this,"releasedGesture",null);m(this,"timer");m(this,"timeout");m(this,"lastSent",-1/0);m(this,"gestureChanged",!1);m(this,"continuationStep",0);m(this,"submittedPose",null);m(this,"onChange",()=>{});m(this,"onTimeout",()=>{});m(this,"onSequence",t=>{});m(this,"canTransmit",()=>!0);this.transmit=t}begin(t,e=0,i){this.clear(),this.id=t,this.seq=e,i&&(this.submittedPose={type:"target_update",xyz:[...i.xyz],quat:[...i.quat]},this.continuationStep=i.continuation_step??0)}clear(){clearTimeout(this.timer),clearTimeout(this.timeout),this.timer=void 0,this.timeout=void 0,this.pending=null,this.inFlight=null,this.intent=null,this.submittedPose=null,this.id=null,this.seq=0,this.dragging=!1,this.gestureChanged=!1,this.releasedGesture=null,this.lastSent=-1/0,this.continuationStep=0}get waiting(){return this.pending!==null||this.inFlight!==null}setDragging(t){if(t!==this.dragging){if(t){this.dragging=!0,this.gestureChanged=!1,this.releasedGesture=null;return}this.dragging=!1,this.gestureChanged&&this.intent&&this.id&&(this.intent={...this.intent,seq:++this.seq,phase:"release"},this.pending=this.intent,this.releasedGesture={id:this.id,seq:this.seq},this.onSequence(this.seq),this.flush(!0),this.onChange()),this.gestureChanged=!1}}pose(t,e){this.offer("target_update",{xyz:[...t],quat:[...e]})}joints(t){this.offer("target_joints",{q:[...t]})}elbow(t){this.offer("target_elbow",{angle:t})}restore(t){this.intent=null,this.submittedPose=null,this.joints(t),this.flush(!0)}samePose(t,e){if(!t||t.type!==e.type)return!1;if(t.type==="target_elbow")return Math.abs(t.angle-e.angle)<1e-7;if(t.type==="target_joints")return t.q.every((n,c)=>Math.abs(n-e.q[c])<1e-7);const i=Math.hypot(...t.quat),s=Math.hypot(...e.quat),o=Math.abs(t.quat.reduce((n,c,p)=>n+c*e.quat[p],0)/(i*s));return t.xyz.every((n,c)=>Math.abs(n-e.xyz[c])<1e-6)&&1-o<1e-12}offer(t,e){if(!this.id)return;const i={type:t,...e};this.samePose(this.intent||this.submittedPose,i)||(this.releasedGesture=null,this.gestureChanged=this.gestureChanged||this.dragging,this.intent={type:t,target_id:this.id,seq:++this.seq,phase:this.dragging?"drag":"release",...e},this.pending=this.intent,this.onSequence(this.seq),this.flush(),this.onChange())}flush(t=!1){if(!this.id||!this.pending)return;const e=t?0:Math.max(0,16-(performance.now()-this.lastSent));if(e>0||!this.canTransmit()){clearTimeout(this.timer),this.timer=window.setTimeout(()=>this.flush(t),Math.max(8,e));return}clearTimeout(this.timer),this.timer=void 0;const i=this.pending;this.pending=null,this.inFlight=i.seq,this.lastSent=performance.now(),this.submittedPose=i,this.transmit(i),this.watchResult(i.seq)}watchResult(t){clearTimeout(this.timeout),this.timeout=window.setTimeout(()=>{this.inFlight===t&&(this.inFlight=null,this.onTimeout(),this.flush(!0),this.onChange())},1500)}receive(t){if(t.id!==this.id)return;const e=t.continuation_step??0;this.seq=Math.max(this.seq,t.seq),this.inFlight!==null&&t.solved_seq>=this.inFlight?(this.inFlight=null,clearTimeout(this.timeout)):this.inFlight!==null&&e>this.continuationStep&&t.status==="solving"&&this.watchResult(this.inFlight),this.continuationStep=Math.max(this.continuationStep,e),this.onChange()}reject(t){(t===void 0||this.inFlight===t)&&(this.inFlight=null,clearTimeout(this.timeout),this.onChange())}}const po=new Map,nt=d=>{let t=po.get(d);return t||(t=document.querySelector(d),po.set(d,t)),t},Qt=(d,t)=>{const e=nt(d);e.textContent!==t&&(e.textContent=t)},pe=(d,t)=>{const e=nt(d);e.disabled!==t&&(e.disabled=t)};class Mk{constructor(){m(this,"onToggle",()=>{});m(this,"onReset",()=>{});m(this,"onRecover",()=>{});m(this,"onPlan",()=>{});m(this,"onRehearse",()=>{});m(this,"onExecute",()=>{});m(this,"onAdd",()=>{});m(this,"onPose",t=>{});m(this,"onJoint",(t,e)=>{});m(this,"onSelectJoint",t=>{});m(this,"focused",!1);m(this,"poseInputs",[]);m(this,"poseUnits",[]);document.querySelector(".viewer-pane .pane-header h2").insertAdjacentHTML("afterend",'<button id="teach-toggle" class="teaching-toggle" aria-pressed="false" title="编辑虚拟目标，规划预演后执行"><i data-lucide="hand"></i>交互示教</button>'),document.querySelector(".viewer-pane .stage-wrap").insertAdjacentHTML("afterend",`
      <section id="teaching-panel" class="teaching-panel hidden" aria-label="交互示教目标">
        <div class="teaching-status-row"><span id="target-status" role="status">正在建立目标</span><small id="target-source">虚拟目标</small><span class="top-spacer"></span><small id="target-latency"></small><button id="target-recover" class="hidden" title="用最近通过校验的关节姿态恢复虚拟手柄">找回手柄</button><button id="target-reset" title="重新以当前姿态为起点和目标"><i data-lucide="rotate-ccw"></i>重置</button></div>
        <div class="target-pose-inputs">${["X","Y","Z","RX","RY","RZ"].map((i,s)=>`<label>${i}<span><input data-target-axis="${s}" aria-label="目标 ${i}" type="number" step="${s<3?"1":".5"}"><small data-target-unit="${s}">${s<3?"mm":"°"}</small></span></label>`).join("")}</div>
        <div class="target-joint-row"><label for="target-joint-index">关节</label><select id="target-joint-index" aria-label="选择目标关节">${[1,2,3,4,5,6].map(i=>`<option value="${i}">J${i}</option>`).join("")}</select><input id="target-joint-slider" type="range" step=".1" aria-label="目标关节角度"><input id="target-joint-value" type="number" step=".1" aria-label="目标关节角度数值"><small id="target-joint-unit">°</small><small class="target-joint-hint">可直接拖关节环</small></div>
        <div class="target-plan-actions"><select id="target-path-kind" aria-label="目标轨迹类型"><option value="joint">关节路径</option><option value="linear">笛卡尔直线</option></select><button id="target-plan" class="primary"><i data-lucide="route"></i>规划并预演</button><button id="target-rehearse" title="重新播放并核验当前缓存轨迹"><i data-lucide="rotate-ccw"></i>重播</button><button id="target-execute"><i data-lucide="play"></i><span>执行仿真</span></button><button id="target-add-block" title="将当前有效目标加入积木程序"><i data-lucide="list-plus"></i>加入程序</button></div>
        <p id="target-plan-info" class="target-plan-info">拖动箭头或圆环设置目标，再规划轨迹。目标编辑不会驱动真机。</p>
      </section>`),document.querySelector(".gizmo-switch").insertAdjacentHTML("afterbegin",'<button id="gizmo-all" aria-pressed="false" title="同时显示位置箭头与旋转环"><i data-lucide="move-3d"></i>六轴手柄</button>'),document.querySelector(".gizmo-switch").insertAdjacentHTML("afterend",'<select id="gizmo-space" aria-label="拖动坐标系"><option value="world">基座坐标</option><option value="local">工具坐标</option></select>'),nt("#teach-toggle").onclick=()=>this.onToggle(),nt("#target-reset").onclick=()=>this.onReset(),nt("#target-recover").onclick=()=>this.onRecover(),nt("#target-plan").onclick=()=>this.onPlan(),nt("#target-rehearse").onclick=()=>this.onRehearse(),nt("#target-execute").onclick=()=>this.onExecute(),nt("#target-add-block").onclick=()=>this.onAdd(),this.poseInputs=Array.from(document.querySelectorAll("[data-target-axis]")),this.poseUnits=Array.from(document.querySelectorAll("[data-target-unit]")),this.poseInputs.forEach(i=>{i.onfocus=()=>{this.focused=!0},i.onblur=()=>{this.focused=!1},i.onchange=()=>this.commitPose(),i.onkeydown=s=>{s.key==="Enter"&&(s.preventDefault(),this.commitPose(),i.blur())}}),nt("#target-joint-index").onchange=()=>this.onSelectJoint(Number(nt("#target-joint-index").value));const e=i=>this.onJoint(Number(nt("#target-joint-index").value),Number(i.value));nt("#target-joint-slider").oninput=i=>e(i.target),nt("#target-joint-value").onchange=i=>e(i.target)}configureJoints(t){nt("#target-joint-index").innerHTML=Array.from({length:t},(e,i)=>`<option value="${i+1}">J${i+1}</option>`).join("")}commitPose(){const t=this.poseInputs.map(e=>Number(e.value));t.every(Number.isFinite)&&this.onPose(t)}setJoint(t){nt("#target-joint-index").value=String(t)}get kind(){return nt("#target-path-kind").value}update(t,e,i,s,o,n,c,p,l=!1){var O,P,R;nt("#teaching-panel").classList.toggle("hidden",!t),nt("#teach-toggle").setAttribute("aria-pressed",String(!!t)),nt("#teach-toggle").classList.toggle("active",!!t),pe("#teach-toggle",!s);const u=s&&!(i!=null&&i.estop)&&!["running","paused"].includes((i==null?void 0:i.run.status)||"");for(const I of["#gizmo","#gizmo-rotate","#gizmo-all","#target-reset"])pe(I,!u);const r=nt("#target-recover");if(r.classList.toggle("hidden",!t||t.status==="valid"&&!o),r.disabled!==(!u||l)&&(r.disabled=!u||l),!t)return;const v=t.status==="valid"&&t.solved_seq===t.seq&&t.solution_seq===t.seq&&!o&&!l,f=(((O=t.boundary_axes)==null?void 0:O.length)??0)>0,_=l?"editing":o?"solving":t.status;Qt("#target-status",_==="editing"?"拖动目标中…":_==="solving"?"正在求解目标":_==="valid"?"目标可达":`目标未通过 · ${t.reason||"请缩小移动或调整朝向"}`),nt("#target-status").dataset.status!==_&&(nt("#target-status").dataset.status=_),Qt("#target-source",`起点：${t.source==="real"?"真机反馈":"仿真当前姿态"}`),Qt("#target-latency",t.solve_ms===void 0?"":`IK ${t.solve_ms.toFixed(1)} ms`),n&&!this.focused&&this.poseInputs.forEach((I,N)=>{const F=n[N].toFixed(N<3?1:c==="rad"?3:1);I.value!==F&&(I.value=F)}),this.poseUnits.forEach((I,N)=>{const F=N<3?"mm":c==="rad"?"rad":"°";I.textContent!==F&&(I.textContent=F)}),this.poseInputs.forEach(I=>{I.disabled!==!u&&(I.disabled=!u)});const T=Number(nt("#target-joint-index").value)-1,y=c==="rad"?Math.PI/180:1;for(const I of["#target-joint-slider","#target-joint-value"]){const N=nt(I);pe(I,!u);const F=String((((P=p[T])==null?void 0:P[0])??-180)*y),_t=String((((R=p[T])==null?void 0:R[1])??180)*y),at=c==="rad"?".001":".1",ht=(t.q[T]*y).toFixed(c==="rad"?3:1);N.min!==F&&(N.min=F),N.max!==_t&&(N.max=_t),N.step!==at&&(N.step=at),document.activeElement!==N&&N.value!==ht&&(N.value=ht)}Qt("#target-joint-unit",c==="rad"?"rad":"°");const E=!!i&&["running","paused"].includes(i.run.status),w=!!e&&e.target_id===t.id&&e.seq===t.seq&&e.status!=="invalid";pe("#target-plan",!u||!v||f||E),pe("#target-rehearse",!u||!w||(e==null?void 0:e.status)==="rehearsing"||E);const A=t.source==="real";Qt("#target-execute span",A?"执行真机":"执行仿真"),nt("#target-execute").classList.toggle("orange",A),pe("#target-execute",!u||!v||f||!w||(e==null?void 0:e.status)!=="rehearsed"||E||A&&!(i!=null&&i.motion_allowed)),pe("#target-add-block",!u||!v||E),w&&e.purpose==="return_zero"&&A?Qt("#target-plan-info","归零目标（°） "+e.goal.q.map(I=>I.toFixed(2)).join(" / ")+(e.status==="rehearsed"?" · 预演通过，可确认执行真机。":e.status==="rehearsing"?" · 正在预演。":" · 已规划。")):w?Qt("#target-plan-info",e.status==="rehearsing"?`正在完整预演 ${e.duration.toFixed(2)} s 轨迹；当前反馈不变。`:e.status==="rehearsed"?`已完整预演 · ${e.duration.toFixed(2)} s · 执行沿用此计划。${A&&!(i!=null&&i.motion_allowed)?"当前仅开放只读反馈。":""}`:`轨迹已规划 · ${e.duration.toFixed(2)} s · 预演通过后可执行。`):f?Qt("#target-plan-info",t.boundary_axes.map(I=>"J"+I).join("、")+" 仍在关节限位的余量带内。可继续向内拖动，进入软件限位范围后即可规划。"):Qt("#target-plan-info",_==="invalid"?"可拖回范围内，或点“找回手柄”回到最近可达姿态。":"拖动只编辑虚拟目标；规划检查限位与工作空间，不包含碰撞检测。")}}const $e="/api/joint-trajectories";class vk{constructor(t){m(this,"root");m(this,"files",[]);m(this,"selected","");m(this,"requestedRevision",-1);m(this,"pending",!1);this.hooks=t}mount(t){this.root=t,t.innerHTML=`
   <div class="panel-heading"><h3>关节轨迹</h3><button type="button" id="joint-trajectory-record" role="switch" aria-checked="false" disabled>录制关节</button></div>
   <p class="panel-caption" id="joint-trajectory-status" aria-live="polite"></p>
   <div class="button-row joint-trajectory-actions">
    <select id="joint-trajectory-files" aria-label="选择关节轨迹文件"><option value="">选择轨迹文件</option></select>
    <button type="button" id="joint-trajectory-play" disabled>真机回放</button>
    <button type="button" id="joint-trajectory-delete" title="删除选中的轨迹文件" disabled>删除</button>
   </div>
   <p class="panel-caption" id="joint-trajectory-detail"></p>`;const e=this.element("files");e.onchange=()=>{this.selected=e.value,this.update()},this.element("record").onclick=()=>void this.toggle(),this.element("play").onclick=()=>{const i=this.files.find(s=>s.id===this.selected);i&&this.hooks.confirmReplay(i)},this.element("delete").onclick=()=>{const i=this.files.find(s=>s.id===this.selected);i&&this.hooks.confirmDelete(i)},this.showFiles(),this.update()}element(t){return this.root.querySelector("#joint-trajectory-"+t)}showFiles(){const t=this.element("files");t.replaceChildren(new Option("选择轨迹文件",""),...this.files.map(e=>new Option(e.name,e.id))),t.value=this.selected}async reload(){var e;if(!((e=this.root)!=null&&e.isConnected)||!this.hooks.owner())return;const t=this.root;try{if(this.files=await(await this.hooks.api($e)).json(),this.root!==t||!t.isConnected)return;this.showFiles(),this.update()}catch(i){this.root===t&&t.isConnected&&this.hooks.notify(String(i),"error")}}update(){var _,T,y;if(!((_=this.root)!=null&&_.isConnected))return;const t=this.hooks.state(),e=t==null?void 0:t.joint_trajectory,i=this.hooks.owner(),s=!!(e!=null&&e.recording),o=["running","paused"].includes(t==null?void 0:t.run.status),n=this.element("record"),c=!!((T=t==null?void 0:t.real)!=null&&T.connected)&&!t.estop&&!o;n.setAttribute("aria-checked",String(s)),n.textContent=s?"停止并保存":e!=null&&e.unsaved?"重试保存":"录制关节",n.disabled=!i||this.pending||!e||!!e.saving||!(s||e.unsaved)&&!c,this.element("play").disabled=!i||!this.selected||!c||s||this.pending||!(t!=null&&t.motion_allowed)||t.mode!=="real",this.element("files").disabled=!i||!this.files.length;const p=this.element("status"),l=e!=null&&e.saving?"正在保存…":s?`录制中 · ${e.sample_count} 点 · ${e.sample_hz.toFixed(1)} Hz`:e!=null&&e.unsaved?"保存失败，录制内容仍保留。":(y=t==null?void 0:t.real)!=null&&y.connected?"目标 100 Hz，按真实关节反馈到达速率记录。":"连接真机后即可记录关节反馈。";p.textContent!==l&&(p.textContent=l);const u=this.files.find(E=>E.id===this.selected),r=this.element("detail"),v=o&&(u==null?void 0:u.id)===(t==null?void 0:t.run.trajectory_id);this.element("delete").disabled=!i||!u||this.pending||v;const f=u?`${u.sample_count} 点 · ${u.duration.toFixed(2)} s · ${u.sample_hz.toFixed(1)} Hz`:"";r.textContent!==f&&(r.textContent=f),i&&e&&this.requestedRevision!==e.revision&&(this.requestedRevision=e.revision,this.reload())}async rename(t,e){await this.hooks.api(`${$e}/${t}/rename`,"POST",{name:e}),this.selected=t,await this.reload()}async delete(t){var e;await this.hooks.api(`${$e}/${t}`,"DELETE"),this.files=this.files.filter(i=>i.id!==t),this.selected===t&&(this.selected=""),(e=this.root)!=null&&e.isConnected&&(this.showFiles(),this.update()),await this.reload()}async toggle(){var e;const t=(e=this.hooks.state())==null?void 0:e.joint_trajectory;if(!(this.pending||!t)){this.pending=!0,this.update();try{if(t.recording||t.unsaved){const{file:i}=await(await this.hooks.api($e+"/stop","POST")).json();i?(this.selected=i.id,await this.reload(),this.hooks.nameFile(i)):this.hooks.notify("有效关节采样少于两点，没有可保存的轨迹。")}else await this.hooks.api($e+"/start","POST")}catch(i){this.hooks.notify(String(i),"error")}finally{this.pending=!1,this.update()}}}}const V=d=>document.querySelector(d),ca=d=>String(d??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]);function uo(d){const{workspace:t,...e}=d,i=Object.fromEntries(Object.entries(e.poses||{}).map(([s,o])=>{const{thumbnail:n,thumbnailPoseKey:c,...p}=o;return[s,p]}));return JSON.stringify({...e,poses:i})}class mk{constructor(t){m(this,"epoch",0);m(this,"controller",null);m(this,"config",null);m(this,"prompt","");m(this,"draft",null);m(this,"includeCurrent",!0);this.options=t;const e=V("#ai-menu");e.value="blockly",e.onchange=()=>this.selectMode(e.value==="ai"?"ai":"blockly"),V("#ai-compose").onclick=()=>{this.draft=null,this.generate()},V("#ai-open-settings").onclick=()=>void this.settings(),V("#ai-open-restore").onclick=()=>this.restore()}rememberInput(){const t=document.querySelector("#ai-prompt"),e=document.querySelector("#ai-reference");t&&(this.prompt=t.value),e&&(this.includeCurrent=e.checked)}selectMode(t){this.rememberInput(),this.cancel(),V("#ai-menu").value=t,V(".editor-pane").classList.toggle("ai-mode",t==="ai"),V("#ai-workspace").classList.toggle("hidden",t==="blockly"),t==="ai"?this.generate():(V("#ai-screen").replaceChildren(),requestAnimationFrame(()=>this.options.resizeEditor()))}cancel(){var t;this.epoch++,(t=this.controller)==null||t.abort(),this.controller=null}open(t,e){return this.rememberInput(),this.cancel(),V("#ai-screen").innerHTML='<h3 class="ai-screen-title">'+ca(t)+"</h3>"+e,V("#ai-open-settings").setAttribute("aria-pressed",String(t==="AI API 设置")),V("#ai-compose").setAttribute("aria-pressed",String(t==="自然语言生成积木"||t==="查看 AI 生成结果")),V("#ai-open-restore").disabled=!this.options.canRestore()||!this.options.available(),this.epoch}error(t){if(t instanceof DOMException&&t.name==="AbortError")return;const e=document.querySelector("#ai-status");e&&(e.textContent=String(t instanceof Error?t.message:t),e.className="ai-status error")}async request(t,e){var s;(s=this.controller)==null||s.abort();const i=new AbortController;this.controller=i;try{return await this.options.request(t,e,i.signal)}finally{this.controller===i&&(this.controller=null)}}async settings(){this.draft=null;const t=this.open("AI API 设置",`
   <section class="ai-panel">
    <p class="panel-caption">支持 OpenAI 兼容接口。密钥由本机服务保存，生成时会发送所选机型、运动参数与需求。</p>
    <label class="form-field">API 地址<input id="ai-base-url" type="url" maxlength="512" autocomplete="off" placeholder="https://服务地址/v1"></label>
    <label class="form-field">API 密钥<input id="ai-key" type="password" autocomplete="new-password" spellcheck="false" placeholder="输入 API 密钥"></label>
    <label class="form-field">模型<input id="ai-model" list="ai-model-list" maxlength="200" autocomplete="off" placeholder="读取模型后选择，也可手工填写"></label>
    <datalist id="ai-model-list"></datalist>
    <label class="form-field" id="ai-effort-field">Luna 推理强度<select id="ai-effort">${["none","minimal","low","medium","high","xhigh","max"].map(o=>'<option value="'+o+'">'+o+"</option>").join("")}</select></label>
    <div id="ai-status" class="ai-status" role="status">正在读取配置…</div>
    <div class="ai-settings-actions"><button id="ai-models" type="button">测试并读取模型</button><button id="ai-delete-key" type="button">删除密钥</button><button id="ai-save" type="button" class="primary">保存配置</button></div>
   </section>`),e=o=>document.querySelectorAll(".ai-settings-actions button,.ai-panel input,.ai-panel select").forEach(n=>n.disabled=o);if(V("#ai-effort").value="max",e(!0),!this.options.available()){V("#ai-status").textContent="请在持有控制权的窗口、程序停止时打开 API 设置。";return}try{const o=await this.request("/api/ai/config");if(t!==this.epoch)return;this.config=o,V("#ai-base-url").value=o.base_url||"https://newapi.it-sys.mammotion.com/v1",V("#ai-model").value=o.model||"",V("#ai-effort").value=o.reasoning_effort||"max";const n=V("#ai-model"),c=()=>V("#ai-effort-field").classList.toggle("hidden",!this.isLuna(n.value));n.oninput=c,c(),this.paintKey(),V("#ai-status").textContent=o.has_key?"密钥已保存，可读取模型或保存修改。":"填写接口和密钥后读取模型。"}catch(o){t===this.epoch&&this.error(o)}finally{t===this.epoch&&e(!1)}if(t!==this.epoch)return;const i=async()=>{const o=V("#ai-key"),n={base_url:V("#ai-base-url").value.trim(),model:V("#ai-model").value.trim(),reasoning_effort:V("#ai-effort").value,...o.value?{api_key:o.value}:{}},c=await this.request("/api/ai/config",n);return t!==this.epoch?!1:(o.value="",this.config=c,this.paintKey(),!0)},s=async o=>{if(!this.options.available()){this.error(new Error("控制权或运行状态已变化，请重新打开配置。"));return}e(!0);try{await o()}catch(n){t===this.epoch&&this.error(n)}finally{t===this.epoch&&e(!1)}};V("#ai-save").onclick=()=>void s(async()=>{await i()&&(V("#ai-status").textContent="API 配置已保存。")}),V("#ai-models").onclick=()=>void s(async()=>{var c;if(!await i())return;V("#ai-status").textContent="正在测试连接并读取模型…";const o=await this.request("/api/ai/models",{});if(t!==this.epoch)return;const n=Array.isArray(o)?o:o.models||[];if(V("#ai-model-list").innerHTML=n.map(p=>`<option value="${ca(p.id)}"></option>`).join(""),!V("#ai-model").value&&n.length){const p=V("#ai-model");p.value=((c=n.find(l=>this.isLuna(l.id)))==null?void 0:c.id)||n[0].id,p.dispatchEvent(new Event("input"))}V("#ai-status").textContent=n.length?`连接成功，已读取 ${n.length} 个模型。选择模型后点“保存配置”。`:"连接成功，接口未返回模型列表，可手动填写。"}),V("#ai-delete-key").onclick=()=>void s(async()=>{if(!this.config)return;const o=await this.request("/api/ai/config",{base_url:this.config.base_url,model:this.config.model,clear_key:!0});t===this.epoch&&(this.config=o,V("#ai-key").value="",this.paintKey(),V("#ai-status").textContent="保存的密钥已删除。")})}isLuna(t){var e;return((e=t.trim().split("/").at(-1))==null?void 0:e.toLowerCase())==="gpt-6-luna"}paintKey(){var e;const t=V("#ai-key");t.placeholder=(e=this.config)!=null&&e.has_key?`已保存 ${this.config.masked_key||"••••"}，留空保留`:"输入 API 密钥"}async generate(){if(this.draft&&this.sameContext(this.draft)){this.result(this.draft);return}this.draft=null;const t=this.open("自然语言生成积木",`
   <section class="ai-panel">
    <div class="ai-model-row"><span id="ai-active-model">正在读取模型…</span></div>
    <label class="form-field">描述动作<textarea id="ai-prompt" rows="5" maxlength="4000" placeholder="例如：让 J1 转到 20 度，等待 1 秒，再转回 0 度，重复两次。"></textarea></label>
    <label class="check-row"><input id="ai-reference" type="checkbox" checked>参考当前程序与姿态库</label>
    <p class="panel-caption">勾选后会把当前积木指令和姿态数据发给所配置的 API。生成结果先校验，确认应用后再仿真。</p>
    <div id="ai-status" class="ai-status" role="status"></div>
    <div class="dialog-actions"><button id="ai-cancel" type="button">返回 Blockly</button><button id="ai-generate" type="button" class="primary" disabled>生成并校验</button></div>
   </section>`);if(V("#ai-prompt").value=this.prompt,V("#ai-reference").checked=this.includeCurrent,V("#ai-cancel").onclick=()=>this.selectMode("blockly"),!this.options.available()){V("#ai-active-model").textContent="生成暂不可用",V("#ai-status").textContent="可以先填写需求。请在持有控制权的窗口、程序停止时点“编写需求”生成。";return}try{const e=await this.request("/api/ai/config");if(t!==this.epoch)return;this.config=e,V("#ai-active-model").textContent=e.model?"模型 · "+e.model+(this.isLuna(e.model)?" · 推理强度 "+(e.reasoning_effort||"max"):""):"尚未选择模型",V("#ai-generate").disabled=!e.has_key||!e.model,(!e.has_key||!e.model)&&(V("#ai-status").textContent="请先在 API 设置中保存密钥和模型。")}catch(e){t===this.epoch&&this.error(e)}t===this.epoch&&(V("#ai-generate").onclick=()=>void this.runGeneration(t))}async runGeneration(t){const e=V("#ai-prompt").value.trim();if(this.prompt=e,!e){this.error(new Error("请先描述要完成的动作。"));return}if(!this.options.available()){this.error(new Error("请先取得控制权并停止当前执行。"));return}let i;try{i=this.options.getProject()}catch(n){this.error(n);return}const s={fingerprint:uo(i),context:this.options.contextToken()},o=V("#ai-reference").checked;V("#ai-generate").disabled=!0,V("#ai-status").textContent="正在生成并校验，请稍候。返回可取消等待。";try{const n=await this.request("/api/ai/generate",{prompt:e,project:i,include_current:o});if(t!==this.epoch)return;const c={result:n,...s};if(!this.sameContext(c))throw new Error("工程、机型、参数或控制窗口已变化，请重新生成。");this.draft=c,this.result(c)}catch(n){t===this.epoch&&this.error(n)}finally{t===this.epoch&&(V("#ai-generate").disabled=!1)}}sameContext(t){try{return this.options.available()&&this.options.contextToken()===t.context&&uo(this.options.getProject())===t.fingerprint}catch{return!1}}result(t){const e=t.result,i=e.preview;this.open("查看 AI 生成结果",`
   <section class="ai-panel ai-result">
    <p id="ai-summary"></p>
    <p class="ai-validation">程序校验通过 · 预计 ${Number(i.duration).toFixed(2)} 秒 · ${e.project.program.length} 条顶层指令</p>
    ${(i.warnings||[]).length?'<ul class="ai-warnings">'+i.warnings.map(o=>"<li>"+ca(o)+"</li>").join("")+"</ul>":""}
    <div class="ai-result-tabs" role="tablist" aria-label="生成代码"><button id="ai-show-blocks" type="button" role="tab" aria-selected="true">积木指令</button><button id="ai-show-python" type="button" role="tab" aria-selected="false">Python</button></div>
    <textarea id="ai-code" class="ai-code" spellcheck="false" readonly aria-label="生成代码预览"></textarea>
    <div class="ai-code-actions"><button id="ai-download-python" type="button">下载 Python</button></div>
    <div id="ai-status" class="ai-status" role="status">应用后替换工作区并执行仿真，可在 AI 面板恢复生成前程序。</div>
    <div class="dialog-actions"><button id="ai-back" type="button">修改需求</button><button id="ai-apply" type="button" class="primary">应用为积木并仿真</button></div>
   </section>`),V("#ai-summary").textContent=e.summary||"已根据需求生成程序。";const s=o=>{V("#ai-code").value=o?e.python:JSON.stringify({program:e.project.program,poses:e.project.poses},null,2),V("#ai-show-python").setAttribute("aria-selected",String(o)),V("#ai-show-blocks").setAttribute("aria-selected",String(!o))};s(!1),V("#ai-show-python").onclick=()=>s(!0),V("#ai-show-blocks").onclick=()=>s(!1),V("#ai-download-python").onclick=()=>{const o=URL.createObjectURL(new Blob([e.python],{type:"text/x-python"})),n=document.createElement("a");n.href=o,n.download="ai_robot_program.py",n.click(),setTimeout(()=>URL.revokeObjectURL(o),1e3)},V("#ai-back").onclick=()=>{this.draft=null,this.generate()},V("#ai-apply").onclick=()=>void this.apply(t)}async apply(t){if(!this.sameContext(t)){this.error(new Error("工程、机型、参数或控制权已变化，请重新生成。"));return}V("#ai-apply").disabled=!0;const e=this.epoch,i=new AbortController;this.controller=i;try{if(await this.options.applyAndSimulate(t.result.project,i.signal),e!==this.epoch)return;this.controller=null,this.draft=null,this.selectMode("blockly"),this.options.notify("已生成积木并开始仿真。")}catch(s){if(e!==this.epoch)return;this.error(s),V("#ai-open-restore").disabled=!this.options.canRestore();const o=document.querySelector("#ai-apply");o&&(o.disabled=!1)}finally{this.controller===i&&(this.controller=null)}}restore(){this.options.canRestore()&&(this.open("恢复生成前程序",'<p>恢复到最近一次 AI 应用前的积木与姿态库。</p><div class="dialog-actions"><button id="ai-restore-cancel" type="button">返回</button><button id="ai-restore" type="button" class="primary">恢复程序</button></div>'),V("#ai-restore-cancel").onclick=()=>void this.generate(),V("#ai-restore").onclick=()=>{try{this.options.restore(),this.draft=null,this.selectMode("blockly"),this.options.notify("已恢复生成前程序。")}catch(t){this.error(t)}})}}const fk="robot-pose-png-v4",_k="piper-dae-v1";let xa="piper",Uo=6;function Tk(d,t){xa=d,Uo=t}const Fo=/^data:image\/png;base64,[A-Za-z0-9+/=]+$/;function La(d){const t=d.gripper===void 0?35:d.gripper;if(!Array.isArray(d.q)||d.q.length!==Uo||d.q.some(e=>typeof e!="number"||!Number.isFinite(e))||typeof t!="number"||!Number.isFinite(t)||t<0)throw new Error("姿态需包含当前机械臂的全部有限关节角和有效夹爪开度。");return{q:d.q.slice(),gripper:t}}function Ye(d){const t=La(d);return JSON.stringify([xa==="piper"?_k:fk,xa,t.q,t.gripper])}function k1(d){try{return d.thumbnailPoseKey===Ye(d)&&!!d.thumbnail&&Fo.test(d.thumbnail)}catch{return!1}}class yk{constructor(t){m(this,"reference",null);m(this,"serial",Promise.resolve());m(this,"pending",new Map);m(this,"cache",new Map);this.options=t}show(t,e,i){const s=La(t);this.reference={pose:s,label:e,key:i},this.options.show(s)}exit(){this.reference=null,this.options.show(null)}snapshot(){return this.reference?structuredClone(this.reference):null}image(t){const e=La(t),i=Ye(e),s=this.cache.get(i);if(s)return Promise.resolve(s);const o=this.pending.get(i);if(o)return o;const n=this.serial.catch(()=>{}).then(async()=>{await new Promise(p=>setTimeout(p,16));const c=await this.options.render(e);if(!Fo.test(c))throw new Error("姿态缩略图未生成有效 PNG。");for(this.cache.set(i,c);this.cache.size>32;)this.cache.delete(this.cache.keys().next().value);return c});return this.pending.set(i,n),this.serial=n,n.finally(()=>this.pending.delete(i)).catch(()=>{}),n}async ensure(t){const e=this.options.getPoses()[t];if(!e||!this.options.ready())return!1;if(k1(e))return!0;try{const i=Ye(e),s=await this.image(e),o=this.options.getPoses()[t];return o!==e||Ye(o)!==i?!1:(o.thumbnail=s,o.thumbnailPoseKey=i,this.options.saved(t,o),!0)}catch(i){return this.options.error(t,i),!1}}async ensureAll(){await Promise.all(Object.keys(this.options.getPoses()).map(t=>this.ensure(t)))}async prepareSnapshot(t){const e=structuredClone(t),i=Object.values(e.poses).filter(s=>!k1(s));if(i.length&&!this.options.ready())throw new Error("本地模型尚未加载完成，请稍后保存工程。");return await Promise.all(i.map(async s=>{s.thumbnail=await this.image(s),s.thumbnailPoseKey=Ye(s)})),e}}async function Ek(){const d=await fetch("/api/config").then(async h=>{if(!h.ok)throw new Error("无法读取机械臂配置");return h.json()}),t=d.robot,e=()=>Array.from({length:t.dof},(h,g)=>g+1);let i=ms(t.id,d.gripper_command_unit);io(t.dof,t.home_q,d.settings.gripper_max,t.id,i),Tk(t.id,t.dof);const s=h=>document.querySelector(h),o=(h,g)=>{const M=s(h);M.textContent!==g&&(M.textContent=g)},n=h=>String(h??"").replace(/[&<>"']/g,g=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[g]),c=h=>`<i data-lucide="${h}" aria-hidden="true"></i>`,p=()=>FA({icons:UA,attrs:{"stroke-width":1.6,width:17,height:17}});let l={schema:1,robot_id:t.id,name:"Hello "+t.name,program:[],poses:{}},u=d,r,v="",f="",_="",T,y="state",E=!1,w=null,A=!1,O=!1,P=[],R=0,I=!1,N="",F=[],_t=0,at=0,ht=!0,ae=0,Yt,se=0,jt,i1="",Lt=localStorage.getItem("piper-angle-unit")||"deg";const oe=()=>Lt=="rad"?"rad":"°",Gt=h=>Lt=="rad"?h*Math.PI/180:h,re=h=>Lt=="rad"?h*180/Math.PI:h,ke=h=>Gt(h).toFixed(Lt=="rad"?3:1);let ve=500,Ne,n1,W,gt=!1,b=null,H=null,ot=!1,lt=!1,De="combined",Ve="",me=null,Ha=null,fe=!1,o1=!1,he=null;const r1=t.id==="piper"?"piper-blocks-project-v1":"piper-blocks-project-v1-"+t.id,Pa=16*1024*1024;let h1=!1,ka=!1;function ce(h){return{...h,poses:Object.fromEntries(Object.entries(h.poses||{}).map(([g,M])=>{const{thumbnail:L,thumbnailPoseKey:x,...C}=M;return[g,C]}))}}function Na(h){const g=JSON.stringify(h);if(new TextEncoder().encode(g).byteLength>Pa)throw new Error("含预览图的工程文件超过 16 MiB，请减少姿态图片或拆分工程。");return g}s("#app").innerHTML=`
 <header class="topbar"><a class="brand" href="/" aria-label="Piper Blocks 首页"><img src="/icon.svg" alt=""><span class="brand-text"><span class="brand-name">${n(t.name)} <b>Blocks</b></span><span class="brand-maker">AGILE·X ROBOTICS</span></span></a><span class="header-divider"></span><label class="robot-picker"><span>机械臂</span><span class="robot-select-wrap"><select id="robot-select" aria-label="选择机械臂">${u.robots.map(h=>`<option value="${n(h.id)}" ${h.id===t.id?"selected":""}>${n(h.name)} · ${h.dof} 轴</option>`).join("")}</select></span></label><button id="project-title" class="project-title" title="重命名工程">Hello Piper ${c("chevron-down")}</button><span id="save-indicator" class="saved">已保存到本机</span><div class="top-spacer"></div><button id="examples" class="quiet">${c("library-big")} 示例库</button><button id="files" class="icon-button" title="工程文件">${c("folder-open")}</button><button id="theme" class="icon-button" title="切换主题">${c("sun-moon")}</button><button id="settings" class="icon-button" title="设置">${c("settings-2")}</button><button id="estop" class="estop" title="软件急停 · 空格 / Esc">${c("octagon-pause")} <span>急停</span><kbd>Esc</kbd></button></header>
 <section class="controlbar"><div class="mode-switch" role="group" aria-label="运行模式"><button data-mode="sim" class="active">${c("box")} 仿真</button><button data-mode="real" title="完成实机验收后可用">${c("bot")} 真机</button></div><span class="control-divider"></span><button id="run" class="primary">${c("play")} <span>仿真运行</span><kbd>F5</kbd></button><button id="pause" class="quiet" title="暂停 / 继续 · F6">${c("pause")} <span>暂停</span></button><button id="step" class="quiet" title="执行下一块积木 · F10">${c("step-forward")} 单步</button><button id="stop" class="quiet" title="停止 · Shift+F5">${c("square")} 停止</button><label class="speed-control">速度 <input id="speed" type="range" min="10" max="30" step="1" value="30"><output id="speed-value">30%</output></label><label class="loop-control" title="有限次循环；受总时长限制"><input id="loop" type="checkbox">${c("repeat")} <input id="cycles" type="number" value="3" min="1" max="1000" aria-label="循环次数">次</label><div class="top-spacer"></div><button id="connection" class="connection"><span class="status-dot"></span><span id="connection-text">正在连接服务</span>${c("chevron-down")}</button></section>
 <div id="banner" class="banner hidden" role="alert"></div><div id="readonly" class="readonly hidden">${c("eye")} 另一窗口拥有控制权，本窗口只读。<button id="takeover">接管并停止旧程序</button></div>
 <main class="workbench">
  <section class="pane editor-pane" aria-label="积木编辑器"><div class="pane-header"><h2>${c("blocks")} 编排程序</h2><span class="ai-menu-wrap"><select id="ai-menu" aria-label="编程方式"><option value="blockly" selected>Blockly</option><option value="ai">AI 编程</option></select></span><select id="level" aria-label="积木难度"><option value="beginner">入门</option><option value="standard">标准</option><option value="advanced">高级</option></select><div class="top-spacer"></div><button id="search" class="icon-button" title="搜索积木 · Ctrl+K">${c("search")}</button><button id="json-editor" class="icon-button" title="键盘编辑工程 JSON">${c("file-code-2")}</button><button id="arrange" class="icon-button" title="整理积木">${c("list-tree")}</button><button id="editor-max" class="icon-button" title="最大化积木区">${c("maximize-2")}</button></div><div id="blockly"></div><section id="ai-workspace" class="hidden" aria-label="AI 编程面板"><nav class="ai-workspace-nav" aria-label="AI 编程功能"><button type="button" id="ai-compose">编写需求</button><button type="button" id="ai-open-settings">API 设置</button><button type="button" id="ai-open-restore">恢复上次程序</button></nav><div id="ai-screen"></div></section><div class="editor-footer"><span id="block-count">0 个积木</span><span id="project-unit-context" class="hidden" title="此工程保留原力度单位，若要使用当前工位单位，可在工程文件中新建并重新填写夹爪动作。"></span><span>点参数填写 · 拖入值积木替换</span><button id="undo" title="撤销 · Ctrl+Z">${c("undo-2")}</button><button id="redo" title="重做 · Ctrl+Y">${c("redo-2")}</button></div><div class="resize-handle" data-resize="editor"></div></section>
  <section class="pane viewer-pane" aria-label="机械臂三维视图"><div class="pane-header"><h2>${c("scan")} 运动预演</h2><span id="mode-pill" class="mode-pill">仿真 · 不连接硬件</span><div class="top-spacer"></div><button id="view-options" class="icon-button" title="辅助显示">${c("sliders-horizontal")}</button><button id="viewer-max" class="icon-button" title="最大化三维视图">${c("maximize-2")}</button></div><div class="stage-wrap"><div id="stage"></div><div class="model-label"><span>${n(t.name)}</span><small>${t.dof} 轴${t.id==="midi"?"机械臂 · Modelv3":"协作机械臂 · 平行夹爪"}</small></div><div class="view-cube" aria-label="相机视角"><button data-view="front">前</button><button data-view="top">顶</button><button data-view="side">侧</button><button data-view="iso" class="isometric">等轴</button></div><div class="view-legend"><span class="legend-ghost"></span>幽灵 · 预演<span class="legend-real"></span>实体 · 真实反馈</div><div id="model-loading" class="model-loading">${c("loader-circle")} 加载本地模型</div><div class="viewer-actions"><button id="view-model-zero" type="button" title="仿真执行关节归零；真机先规划并预演">归零</button><div class="gizmo-switch" role="group" aria-label="末端拖动"><button id="gizmo" aria-pressed="false" title="拖动箭头平移末端 · W">${c("move-3d")} 移动末端 <kbd>W</kbd></button><button id="gizmo-rotate" aria-pressed="false" title="拖动圆环改变末端朝向 · E">${c("rotate-3d")} 旋转朝向 <kbd>E</kbd></button></div><button id="sync-real">${c("refresh-cw")} 同步真机</button><button id="record-ghost">${c("bookmark-plus")} 记录姿态</button></div><div class="stage-footer"><span id="tcp-coordinate">TCP —</span><span id="fps">— fps</span></div></div><div class="viewer-note">${c("info")} 拖动旋转视角 · 右键平移 · W 移动末端 · E 旋转朝向 · 抓住末端自由拖动 · 点选连杆拖关节环</div><div class="resize-handle" data-resize="viewer"></div></section>
  <aside class="pane inspector"><nav class="tabs" aria-label="信息面板"><button data-tab="state" class="active">状态</button><button data-tab="poses">姿态</button><button data-tab="logs">日志</button>${t.id!=="midi"?'<button data-tab="grasp">抓放实验</button>':""}<button data-tab="tutorial">教程</button><button data-tab="python" id="python-tab">Python</button></nav><div id="panel" class="panel-content"></div><div class="inspector-footer"><span id="source-label">模拟反馈</span><span id="delay">本地服务</span></div></aside>
 </main>
 <footer class="timeline"><button id="replay" class="icon-button" title="回放仿真轨迹">${c("rotate-ccw")}</button><div class="timeline-label"><strong id="run-status">准备就绪</strong><small id="time-label">0.0 / 0.0 s</small></div><div class="timeline-track"><div id="timeline-segments"></div><input id="scrub" type="range" min="0" max="1000" value="0" aria-label="回放时间轴"><div id="playhead"></div></div><span id="timeline-tip">先在屏幕上看见，再让真机动</span><span id="cycle-label"></span></footer>
 <div id="toast" role="status" class="toast hidden"></div><dialog id="dialog"><header class="classroom-dialog-head"><h2 id="dialog-title"></h2><button type="button" id="dialog-estop">软件急停</button><form method="dialog" class="dialog-head"><button class="icon-button" aria-label="关闭">${c("x")}</button></form></header><div id="dialog-body"></div></dialog><input id="import-file" type="file" accept=".json,.piper.json" hidden>
`,p();const Jt=()=>ms(t.id,(r==null?void 0:r.gripper_command_unit)??u.gripper_command_unit),Ue=()=>r?r.protocol_info??null:u.protocol_info??null,c1=new Ir({state:()=>r,robot:()=>t,settings:()=>u.settings,commandUnit:Jt,protocol:Ue,controlled:()=>K()&&(T==null?void 0:T.readyState)===WebSocket.OPEN,hardwareConfigured:()=>!!u.hardware_requested,send:q,notify:D,confirm:h=>{Mt("执行已预演的夹爪开合",`<p>仅驱动 ${n(t.name)} 夹爪，从 ${h.start_width.toFixed(1)} mm 到 <strong>${h.width.toFixed(1)} mm</strong>，力度 ${h.effort} ${n(h.unit)}。</p><label class="check-row"><input type="checkbox" id="jaw-area">夹爪及负载周围已清空，实体急停可触及</label>${r!=null&&r.motion_unlocked?"":l1()}<div class="dialog-actions"><button id="jaw-back">返回</button><button id="jaw-confirm" class="primary orange" disabled>执行本次开合</button></div>`),s("#jaw-back").onclick=Q;const g=s("#jaw-area"),M=s("#jaw-confirm");g.onchange=()=>{M.disabled=!g.checked},M.onclick=async()=>{const L=p1();if(L!==null){M.disabled=!0;try{if(await ma(T),!M.isConnected||!s("#dialog").open||!g.checked||(r==null?void 0:r.mode)!=="real"||t.id!==h.robot_id||!K())return;Q(),q({type:"gripper_execute",id:h.id,mode:"real",confirmed:!0,unlock_code:L})}catch(x){D(String(x),"error")}finally{M.isConnected&&(M.disabled=!g.checked)}}}}}),J=new wP(s("#blockly"),()=>Object.keys(l.poses));let S,pt;try{S=new uk(s("#stage"),t),S.onError=h=>{s("#model-loading").textContent=h,D(h,"error")},S.onReady=()=>{s("#model-loading").classList.add("hidden"),performance.mark("piper-model-ready"),S.poses(l.poses),wt.ensureAll(),B1()}}catch(h){throw s("#model-loading").textContent="WebGL 不可用，请在浏览器启用硬件加速。",h}pt=new Or({robot:t,viewer:S,getState:()=>r,controlled:K,project:Ot,api:It,load:Pt,confirmReplace:h=>Te("载入桌面方块示例","示例将替换当前工作区。原工程如需保留，可先通过文件菜单保存。","载入示例",h)});let Da,d1;const V1=new Set,wt=new yk({getPoses:()=>l.poses,ready:()=>S.loaded,show:h=>S.setPoseReference(h),render:h=>S.renderPoseThumbnail(h),saved:(h,g)=>{Go(h,g),clearTimeout(Da),Da=window.setTimeout(()=>St(),200)},error:(h,g)=>{V1.has(h)||(V1.add(h),Ge({t:Date.now()/1e3,level:"warning",msg:`姿态“${h}”缩略图生成失败：${String(g)}`}))}}),Fe=document.createElement("div");Fe.id="pose-reference-bar",Fe.className="pose-reference-bar hidden",Fe.innerHTML='<div><strong id="pose-reference-label"></strong><small>仅模型参考 · 不移动机械臂</small></div><button id="exit-pose-reference" type="button">回到编辑</button>',s(".stage-wrap").before(Fe),s("#exit-pose-reference").onclick=()=>Nt();function Bo(){return wt.reference!==null}function jo(){return wt.snapshot()}function U1(h,g,M){try{wt.show(h,g,M),he=M??null,F1(),At(!0)}catch(L){D(String(L),"error")}}function Nt(){Bo()&&(wt.exit(),!A&&r&&S.setState(r),F1(),At(!0))}function F1(){const h=wt.reference;Fe.classList.toggle("hidden",!h),s("#pose-reference-label").textContent=h?h.key?`姿态浏览 · ${h.label}`:h.label:"",s("#exit-pose-reference").textContent=A?"回到轨迹回放":"回到编辑",document.body.classList.toggle("pose-reference-active",!!h),document.querySelectorAll("[data-pose]").forEach(g=>{var L;const M=!!(h!=null&&h.key)&&g.dataset.pose===h.key;g.classList.toggle("selected",M),g.dataset.previewing=String(M),(L=g.querySelector(".pose-preview-trigger"))==null||L.setAttribute("aria-pressed",String(M))})}function Go(h,g){var M;if(y==="poses"){for(const L of document.querySelectorAll("[data-pose]"))if(L.dataset.pose===h){const x=L.querySelector(".pose-thumbnail");x&&(x.src=g.thumbnail||"",x.classList.remove("hidden")),(M=L.querySelector(".pose-thumbnail-pending"))==null||M.classList.add("hidden")}}}function l1(){return'<label class="form-field classroom-code">真机解锁码<input id="motion-pin" type="text" maxlength="32" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="见 README 开头，区分大小写"></label>'}function qo(){const h=document.querySelector("#motion-pin");h&&(h.value="")}function p1(){const h=document.querySelector("#motion-pin");if(!h)return;if(!h.value.trim())return D("请输入 README 中的固定解锁码。","error"),h.focus(),null;const g=h.value.trim();return h.value="",g}function u1(h,g){q(h)}const bt=new Mk;bt.configureJoints(t.dof);const g1=new vk({state:()=>r,owner:()=>!!v&&K()&&(T==null?void 0:T.readyState)===WebSocket.OPEN,api:It,notify:D,nameFile:Yo,confirmReplay:Qo,confirmDelete:Jo}),G=new gk(q);G.onSequence=h=>S.noteInputSequence(h),G.canTransmit=()=>Et()&&T.bufferedAmount<65536,G.onChange=()=>At(),G.onTimeout=()=>{b&&(s("#target-status").textContent="求解尚未返回，可继续调整目标或重置。")},S.onIK=(h,g)=>{if((r==null?void 0:r.mode)==="real"){if(!ye())return;q({type:"ik",xyz:h,quat:g||S.target.quaternion.toArray()});return}Et()&&b&&(A=!1,S.setTeachingPreview(null),G.pose(h,g||S.target.quaternion.toArray()))},S.onJointTarget=h=>{if((r==null?void 0:r.mode)==="real"){if(!ye())return;q({type:"set_ghost",q:h});return}Et()&&b&&(A=!1,S.setTeachingPreview(null),G.joints(h))},S.onElbow=h=>{!b||!Et()||(A=!1,S.setTeachingPreview(null),G.elbow(h))},S.onJointSelected=h=>{bt.setJoint(h),At(!0)},S.onTargetGesture=h=>{A=!1,G.setDragging(h),h&&S.setTeachingPreview(null),At(!0)},S.onGizmoMode=h=>{for(const[g,M]of[["combined","gizmo-all"],["translate","gizmo"],["rotate","gizmo-rotate"]])s("#"+M).setAttribute("aria-pressed",String(h===g))},bt.onToggle=()=>{ht=!1,b?(q({type:"target_clear"}),M1()):Be()},bt.onReset=()=>Be(),bt.onRecover=()=>Va(),bt.onPlan=()=>{Nt(),_e()&&(lt=!0,q({type:"target_plan",target_id:b.id,seq:b.seq,kind:bt.kind,speed:100}),s("#target-plan-info").textContent="正在校验并规划完整轨迹…")},bt.onRehearse=()=>{Nt(),H&&(A=!1,q({type:"plan_rehearse",plan_id:H.id}))},bt.onExecute=Xo,bt.onAdd=zo,bt.onPose=h=>{if(!b||!Et())return;const g=new Rt().setFromEuler(new Ke(...h.slice(3).map(M=>st.degToRad(re(M))),"ZYX"));S.target.position.fromArray(h.slice(0,3).map(M=>M/1e3)),S.target.quaternion.copy(g),G.pose(h.slice(0,3),g.toArray())},bt.onSelectJoint=h=>{S.selectJoint(h),At(!0)},bt.onJoint=(h,g)=>{var L,x;if((r==null?void 0:r.mode)==="real"){if(!ye())return;const C=[...((L=r.real)==null?void 0:L.q)||r.q];C[h-1]=re(g),q({type:"set_ghost",q:C});return}if(!b||!Et())return;const M=[...((x=G.intent)==null?void 0:x.type)==="target_joints"?G.intent.q:b.q];M[h-1]=re(g),G.joints(M)},p();function B1(){ht&&gt&&S.loaded&&r&&Et()&&(ht=!1,(!b||b.status==="invalid")&&Be())}function Et(){return K()&&(T==null?void 0:T.readyState)===WebSocket.OPEN&&!S.hasPoseReference&&!(r!=null&&r.estop)&&!["running","paused"].includes((r==null?void 0:r.run.status)||"")}function _e(){return!!b&&Et()&&!S.dragging&&!G.waiting&&b.status==="valid"&&b.solved_seq===b.seq&&b.solution_seq===b.seq&&b.seq>=G.seq&&(H==null?void 0:H.status)!=="rehearsing"}function Be(h="auto",g="combined"){if(!Et()){D("先取得控制权并停止当前执行，再编辑虚拟目标。");return}A=!1,lt=!1,Ha=(b==null?void 0:b.id)||null,ot=!0,De=g,G.clear(),S.setTeachingPreview(null),q({type:"target_begin",source:h,sync_sim:h==="real"&&(r==null?void 0:r.mode)==="sim"})}function M1(){me=(b==null?void 0:b.id)||me,b=null,H=null,ot=!1,lt=!1,G.clear(),S.clearTeaching(),At(!0)}function Va(){const h=b;!h||ot||G.id!==h.id||S.dragging||!Et()||(G.releasedGesture=null,lt=!1,S.setTeachingPreview(null),S.anchorGoalHandle(h.q),G.restore(h.q),At(!0))}function Ua(h,g=!1){if(!h){g&&!ot&&M1();return}if(ot&&h.id===Ha||h.id===me)return;const M=(b==null?void 0:b.id)!==h.id;if(!M&&b){const x=b,C=h.continuation_step??0,B=x.continuation_step??0;if(h.seq<x.seq||C<B||h.solved_seq<x.solved_seq||h.solution_seq<x.solution_seq||h.seq===x.seq&&h.status==="solving"&&x.status!=="solving"||!ot&&G.id===h.id&&C===B&&h.seq===x.seq&&h.solved_seq===x.solved_seq&&h.solution_seq===x.solution_seq&&h.status===x.status&&h.reason===x.reason)return}M&&(H=null,S.clearTeaching()),(M||G.id!==h.id)&&G.begin(h.id,h.seq,h),b=h,G.receive(h),S.setTeachingTarget(h),S.setInteractionPermission(Et()||ye()),(M||ot)&&(ot=!1,S.showGizmo(De),S.poses(l.poses)),H&&(H.target_id!==h.id||H.seq!==h.seq)&&(H={...H,status:"invalid"},S.setTeachingPreview(null));const L=G.releasedGesture;L&&L.id===h.id&&L.seq===h.seq&&h.solved_seq===h.seq&&G.seq===h.seq&&!S.dragging&&!G.dragging&&h.status!=="solving"&&(G.releasedGesture=null,h.status==="invalid"&&h.solution_seq<h.seq&&!ot&&Et()&&(Va(),D("松手位置无有效解，手柄已退回最近可达姿态，可继续拖动。"))),At(M)}function Fa(h,g=!1){h&&(!b||h.target_id!==b.id||h.seq!==b.seq||g&&(H==null?void 0:H.id)===h.id&&h.status!=="invalid"||(H=(H==null?void 0:H.id)===h.id?{...H,...h,trace:h.trace||H.trace}:h,h.status==="invalid"&&(S.setTeachingPreview(null),lt=!1),h.trace&&(w={duration:h.duration,trace:h.trace,steps:[{block:"target-motion",op:"目标轨迹",start:0,duration:h.duration}]},$a()),lt&&h.status==="ready"&&(lt=!1,q({type:"plan_rehearse",plan_id:h.id})),At(!0)))}function At(h=!1){var rt,mt,qt,zt,E1;const g=performance.now(),M=K()&&(T==null?void 0:T.readyState)===WebSocket.OPEN;S.setInteractionPermission(Et()||ye());const L=s("#sync-real"),x=r==null?void 0:r.real,C=((rt=r==null?void 0:r.comparison)==null?void 0:rt.source)==="hardware"&&r.comparison.fresh?r.comparison.outside_software_limits??r.comparison.outside_urdf??[]:[],B=Ie(x,((mt=Ue())==null?void 0:mt.protocol)==="V3").width;L.disabled=!Et()||!(x!=null&&x.connected)||!ue(x==null?void 0:x.feedback_age_ms)||!!(x!=null&&x.error)||B===null||C.length>0,L.title=C.length?"实际 "+C.map(Dt=>"J"+Dt).join("、")+" 角度超出软件关节范围，无法同步":B===null?"等待毫米开度与关节反馈":"用当前实机反馈设置仿真起点";const U=s("#view-model-zero");U.disabled=!M||!r||r.mode==="observe"||r.estop||S.dragging||["running","paused"].includes(r.run.status)||(H==null?void 0:H.status)==="rehearsing";const X=[b==null?void 0:b.id,b==null?void 0:b.seq,b==null?void 0:b.solved_seq,b==null?void 0:b.continuation_step,b==null?void 0:b.status,H==null?void 0:H.id,H==null?void 0:H.status,G.seq,G.waiting,M,r==null?void 0:r.mode,r==null?void 0:r.estop,r==null?void 0:r.run.status,(qt=r==null?void 0:r.real)==null?void 0:qt.connected,Lt,S.selectedJoint,S.dragging,S.hasPoseReference].join("|");if(!h&&X===Ve)return;if(!h&&g-se<50){jt===void 0&&(jt=window.setTimeout(()=>{jt=void 0,At()},50-(g-se)));return}clearTimeout(jt),jt=void 0,se=g,Ve=X;let Z=null;if(b){const Dt=new Ke().setFromQuaternion(S.target.quaternion,"ZYX");Z=[...S.target.position.toArray().map(K1=>K1*1e3),...[Dt.x,Dt.y,Dt.z].map(K1=>Gt(st.radToDeg(K1)))]}bt.update(b,H,r,M&&!S.hasPoseReference,G.waiting||!!b&&G.seq>b.solved_seq,Z,Lt,(u==null?void 0:u.limits)||[],S.dragging);const Y=s("#record-ghost");Y.dataset.targetMode!==String(!!b)&&(Y.dataset.targetMode=String(!!b),Y.innerHTML=c("bookmark-plus")+(b?"记录目标":"记录姿态"),p()),Y.disabled=b?!_e():!M,(zt=document.querySelector(".viewer-pane"))==null||zt.classList.toggle("teaching-active",!!b);const vt=(r==null?void 0:r.mode)!=="sim"&&!!((E1=r==null?void 0:r.real)!=null&&E1.connected)&&!S.hasPoseReference,xt=s(".view-legend"),dt=[(b==null?void 0:b.source)||"program",vt].join("|");xt.dataset.legendKey!==dt&&(xt.dataset.legendKey=dt,xt.innerHTML=vt?'<span class="legend-real"></span>实体 · 真机反馈':'<span class="legend-real"></span>仿真姿态<span class="legend-ghost"></span>真机反馈')}function zo(){if(Nt(),!_e()){D("请等待当前目标求解成功。");return}try{const h=Ot();let g=Object.keys(h.poses).length+1;for(;h.poses["示教目标 "+g];)g++;const M="示教目标 "+g;h.poses[M]={q:[...b.q],gripper:b.gripper},(!h.program.length||h.program[0].op!=="enable")&&h.program.unshift({op:"enable"}),h.program.push({op:bt.kind==="linear"?"linear_pose":"movej",pose:M}),delete h.workspace,Pt(h),D("当前目标已记录并加入程序末尾。")}catch(h){D(String(h),"error")}}function Xo(){if(Nt(),!_e()||!H||H.status!=="rehearsed")return;const h=H;if(h.source==="sim"){q({type:"plan_execute",plan_id:h.id,mode:"sim",confirmed:!1});return}Mt(h.purpose==="return_zero"?"执行已预演的归零动作":"执行已预演的目标轨迹",`${h.purpose==="return_zero"?"<p>按当前软件限位计算的归零目标（°）为 "+h.goal.q.map(M=>M.toFixed(2)).join(" / ")+"。</p>":""}<p>将从真机当前反馈位置执行已预演的 <strong>${h.duration.toFixed(2)} 秒</strong>轨迹。执行前会检查并等待使能反馈。</p><div class="range-grid">${h.ranges.map((M,L)=>`<div><span>J${L+1}</span><b>${M[0].toFixed(1)}° ～ ${M[1].toFixed(1)}°</b></div>`).join("")}</div><label class="check-row"><input id="target-confirm-area" type="checkbox">周围无人、无障碍，负载与安装已核对；实体急停可触及</label><p class="muted">此规划检查限位和工作空间；不包含碰撞检测。</p>${r!=null&&r.motion_unlocked?"":l1()}<div class="dialog-actions"><button id="target-confirm-cancel">返回</button><button id="target-confirm-execute" class="primary orange" disabled>${r!=null&&r.motion_unlocked?"执行本次":"解锁并执行本次"}</button></div>`);const g=()=>{s("#target-confirm-execute").disabled=!s("#target-confirm-area").checked};s("#target-confirm-area").onchange=g,s("#target-confirm-cancel").onclick=Q,s("#target-confirm-execute").onclick=()=>{if((H==null?void 0:H.id)!==h.id||!_e()){Q(),D("目标已变化，请重新预演。");return}const M=p1();M!==null&&(Q(),q({type:"plan_execute",plan_id:h.id,mode:"real",confirmed:!0,unlock_code:M}))}}new URL(location.href).searchParams.get("qa")==="1"&&Object.defineProperty(window,"__piperQA",{value:Object.freeze({getRobot:()=>structuredClone(t),getPoseReference:jo,getHandleScreenPositions:()=>S.getHandleScreenPositions(),getTarget:()=>b?structuredClone({...b,marker_xyz:S.target.position.toArray().map(h=>h*1e3),marker_quat:S.target.quaternion.toArray(),local_seq:G.seq,stream_pending:G.waiting}):null,getPlan:()=>H?structuredClone(H):null,getState:()=>r?structuredClone(r):null,getRenderedState:()=>S.getRenderedState(),startRenderCapture:(h=1800)=>S.startRenderCapture(h),stopRenderCapture:()=>S.stopRenderCapture()})});function D(h,g="info"){const M=s("#toast");M.textContent=h,M.className="toast "+g,clearTimeout(n1),n1=window.setTimeout(()=>M.classList.add("hidden"),5e3)}function Mt(h,g){s("#dialog-title").textContent=h,s("#dialog-body").innerHTML=g,p();const M=s("#dialog");M.open||M.showModal()}function Ba(){const h=s("#dialog");if(h.dataset.onboarding==="1"){try{localStorage.setItem("piper-onboarded","1")}catch{}delete h.dataset.onboarding}}function Q(){Ba(),s("#dialog").close()}s("#dialog").addEventListener("close",()=>{Ba(),qo()});function Te(h,g,M,L){Mt(h,`<p>${g}</p><div class="dialog-actions"><button id="cancel-dialog">返回</button><button id="confirm-dialog" class="primary">${M}</button></div>`),s("#cancel-dialog").onclick=Q,s("#confirm-dialog").onclick=()=>{Q(),L()}}function q(h){if(!T||T.readyState!=WebSocket.OPEN){D("服务未连接。请确认 start.sh 仍在运行。","error");return}const g=h.project?{...h,project:ce(h.project)}:h;T.send(JSON.stringify(g))}function K(){return v===_}function ye(){var h;return(r==null?void 0:r.mode)==="real"&&K()&&(T==null?void 0:T.readyState)===WebSocket.OPEN&&!(r!=null&&r.estop)&&!["running","paused"].includes(((h=r==null?void 0:r.run)==null?void 0:h.status)||"")}function Ot(){return{...J.compile(l),robot_id:t.id,target:b?{q:[...b.q],gripper:b.gripper}:null,...t.id==="piper_x"?{gripper_effort_unit:i}:{}}}function ja(){const h=s("#project-unit-context");if(!h)return;const g=t.id==="piper_x"&&i!==Jt();h.classList.toggle("hidden",!g),g&&(h.textContent="工程夹爪 "+i+" · 工位 "+Jt())}function j1(h){i=h,J.setGripperUnit(h),ja()}function St(){if(!(I||!gt||!K())){try{l=Ot()}catch{l={...l,workspace:J.serialize()}}try{localStorage.setItem(r1,JSON.stringify(l)),E=!1,Object.values(l.poses).every(k1)&&(h1=!1),s("#save-indicator").textContent=h1?"工程已保存 · 预览图可重建":"已保存到本机",s("#save-indicator").title=h1?"完整程序、工作区和姿态已保存；预览图按全部关节角度与夹爪开度重新生成。":""}catch{try{localStorage.setItem(r1,JSON.stringify(ce(l))),E=!1,h1=!0,s("#save-indicator").textContent="工程已保存 · 预览图刷新后重建",s("#save-indicator").title="本机图片缓存空间不足。程序、工作区、关节与夹爪数据均已保存；刷新后会重建预览图。",ka||(ka=!0,D("图片缓存空间不足，完整工程已保存；预览图会在刷新后按姿态重建。"))}catch{E=!0,s("#save-indicator").textContent="未保存到本机",D("本机存储已满，请下载工程文件。","error")}}}}function v1(){I||(t.id==="piper_x"&&i!==Jt()&&!J.workspace.getAllBlocks(!1).some(h=>["p_gripper","p_open","p_close"].includes(h.type))&&j1(Jt()),pt==null||pt.invalidate(),r!=null&&r.motion_unlocked&&K()&&q({type:"motion_lock"}),E=!0,s("#save-indicator").textContent="有未保存修改",s("#block-count").textContent=J.workspace.getAllBlocks(!1).length+" 个积木",w=null,Ja())}J.onChange=v1;function Pt(h){if(pt==null||pt.invalidate(),(h.robot_id||"piper")!==t.id){D("该工程属于另一种机械臂，请先在顶栏切换机械臂。","error");return}if(Object.values(h.poses||{}).some(g=>!Array.isArray(g.q)||g.q.length!==t.dof)){D("姿态关节数量与当前机械臂不符。","error");return}if(r&&["running","paused"].includes(r.run.status)){D("请先停止当前程序再打开工程。");return}I=!0;try{if(h.schema!=1||!Array.isArray(h.program)||!h.poses)throw new Error("文件不是受支持的 .piper.json 工程。");const g=fs(h,t.id,Jt());Nt(),he=null,V1.clear(),j1(g),l={...h,robot_id:t.id,...t.id==="piper_x"?{gripper_effort_unit:g}:{}},s("#project-title").innerHTML=n(l.name)+c("chevron-down"),J.load(l),Ga(l.level&&l.level>=3?"advanced":l.level==2?"standard":"beginner"),w=null,A=!1,R=0,S.clearTrail(),S.poses(l.poses),wt.ensureAll(),Ut()}catch(g){D(String(g),"error")}finally{I=!1,p(),v1(),St()}}function Ga(h){s("#level").value=h,J.setLevel(h),s("#python-tab").classList.remove("hidden"),s("#speed").max=h=="beginner"?"30":"100",+s("#speed").value>30&&h=="beginner"&&(s("#speed").value="30")}async function It(h,g="GET",M,L){const x=await fetch(h,{method:g,signal:L,headers:{"Content-Type":"application/json","X-Piper-Session":f},...M?{body:JSON.stringify(M)}:{}});if(!x.ok){const C=await x.json();throw new Error(C.msg||C.detail||"请求失败")}return x}function G1(h,g,M="application/json"){const L=document.createElement("a");L.href=URL.createObjectURL(new Blob([g],{type:M})),L.download=h,L.click(),setTimeout(()=>URL.revokeObjectURL(L.href),1e3)}function qa(){const h=new URL(location.href).searchParams.get("access")||"";T=new WebSocket(`${location.protocol=="https:"?"wss":"ws"}://${location.host}/ws${h?"?access="+encodeURIComponent(h):""}`),T.onopen=()=>{ve=500,clearInterval(Ne),Ne=window.setInterval(()=>q({type:"heartbeat",sent:performance.now()}),80)},T.onclose=()=>{c1.disconnected(),r!=null&&r.real&&(r.real={...r.real,connected:!1,feedback_age_ms:null,gripper_report_age_ms:null,gripper_feedback_age_ms:null,gripper_mode:null,gripper_angle_deg:null,gripper_effort:null,gripper_status_code:null,gripper_enabled:null,gripper_fault:null,flange_feedback_age_ms:null},r.comparison&&Object.assign(r.comparison,{fresh:!1,measured_q:null,delta_q:null,tcp_mm:null,rotation_deg:null}),S.setState(r)),(fe||(r==null?void 0:r.mode)==="real")&&(fe=!0,o1=!0,m1(!!(r!=null&&r.estop))),r&&(r.motion_unlocked=!1),G.clear(),S.setInteractionPermission(!1),ot=!1,lt=!1,At(!0),clearInterval(Ne),s("#connection-text").textContent="服务连接中断",s("#connection").classList.remove("connected"),clearTimeout(W),W=window.setTimeout(qa,ve),ve=Math.min(1e4,ve*2)},T.onmessage=g=>{var L;const M=JSON.parse(g.data);switch(M.type){case"pong":at=Math.max(0,performance.now()-M.sent);break;case"robot_selected":St(),gt=!1,location.reload();break;case"welcome":v=M.client,_=M.owner,f=M.session,q1();break;case"ownership":_=M.owner,q1();break;case"state":if(M.robot_id&&M.robot_id!==t.id){St(),gt=!1,location.reload();return}r=M,_=M.owner,Zo();break;case"gripper_preview":c1.received(M);break;case"target_state":Ua(M.target,!0);break;case"zero_done":M1(),ht=!0,D(M.already_at_goal?"当前关节已在归零目标。":"归零动作完成。");break;case"target_plan":Fa(M.plan);break;case"target_preview":H&&b&&H.id===M.plan_id&&b.seq===H.seq&&(S.setTeachingPreview(M.done?null:M.q,M.gripper),M.done||(s("#time-label").textContent=(M.progress*H.duration).toFixed(1)+" / "+H.duration.toFixed(1)+" s",s("#playhead").style.left=M.progress*100+"%"));break;case"target_error":(!M.target_id||M.target_id===(b==null?void 0:b.id))&&(G.reject(M.seq),lt=!1,ot=!1,(M.seq===void 0||M.seq>=G.seq)&&(s("#target-plan-info").textContent=M.msg,Ge({t:Date.now()/1e3,msg:M.msg,level:"warning"})));break;case"run":r&&(r.run=M),Za(M),At(),Ja();break;case"preview":w=M,$a();for(const x of M.warnings||[])Ge({t:Date.now()/1e3,level:"warning",msg:x});(L=M.condition_checks)!=null&&L.some(x=>x.result==="unresolved_in_model")&&(s("#timeline-tip").textContent="模型中等待条件未成立，后续时间为估计",D("模型中等待条件未成立。实际执行将按反馈等待，超时会停止。")),O&&(O=!1,$o(M));break;case"error":D(M.msg,"error"),Ge({t:Date.now()/1e3,msg:M.msg,level:"error"}),M.block&&J.error(M.block,M.msg),M.code=="IK_UNREACHABLE"&&(S.ikResult(!1),M.target&&S.showFailure(M.segment_start||(r==null?void 0:r.ee.slice(0,3))||M.target,M.target)),O=!1;break;case"log":Ge(M);break;case"estop":m1(M.active),M.active&&(G.clear(),S.setInteractionPermission(!1)),At(!0);break;case"settings":u.settings=M.settings,io(t.dof,t.home_q,M.settings.gripper_max,t.id,i),D("设置已保存，之前的预演记录已失效。"),S.tcp=M.settings.tcp_mm.map(x=>x/1e3),S.setWorkspace(M.settings.workspace_min,M.settings.workspace_max);break;case"pose_recorded":l.poses[M.name]=M.pose,S.poses(l.poses),wt.ensure(M.name),St(),y=="poses"&&Ut();break;case"ik_result":S.ikResult(M.ok),M.ok&&S.clearFailure();break}}}function q1(){const h=!!_&&v!=_;s("#readonly").classList.toggle("hidden",!h),document.body.classList.toggle("is-readonly",h);for(const g of document.querySelectorAll("#run,#pause,#step,[data-mode],#json-editor,#arrange,#undo,#redo,#project-title,#settings"))g.disabled=h;J.workspace.options.readOnly=h,s("#robot-select").disabled=h||!K()||["running","paused"].includes((r==null?void 0:r.run.status)||"")||(H==null?void 0:H.status)==="rehearsing",h&&(G.clear(),lt=!1,S.setInteractionPermission(!1)),At()}function m1(h){h&&(fe=!1,o1=!1),document.body.classList.toggle("estopped",h),o("#estop span",h?"解除急停":"急停"),s("#dialog-estop").disabled=h,s("#banner").classList.toggle("hidden",!h&&!fe),h?o("#banner","软件急停已锁存。请在现场检查机械臂是否停稳。"):fe&&o("#banner",o1?"通信曾中断，尚未确认软件急停。请核对现场，必要时按实体急停。":"软件急停已请求，等待服务端确认。")}function Zo(){var L;if(pt==null||pt.stateChanged(),!r)return;const h=r;g1.update(),h.gripper_command_unit&&u.gripper_command_unit!==h.gripper_command_unit&&(u.gripper_command_unit=h.gripper_command_unit,J.workspace.getAllBlocks(!1).some(x=>["p_gripper","p_open","p_close"].includes(x.type))?ja():j1(Jt())),_a(document.querySelector("#device-protocol"),Ue());const g=document.querySelector("#disable-arm");g&&(g.disabled=!h.motion_allowed||h.mode!=="real"||!((L=h.real)!=null&&L.connected)),s("#robot-select").disabled=!K()||["running","paused"].includes(h.run.status)||(H==null?void 0:H.status)==="rehearsing",S.setInteractionPermission(Et()||ye()),(!K()||h.estop)&&(G.clear(),lt=!1),A||(S.setState(h),S.setModeColour(h.mode)),h.target!==void 0&&Ua(h.target),h.target_plan!==void 0&&Fa(h.target_plan,!0),B1();const M=Math.max(0,66-(performance.now()-ae));M?Yt===void 0&&(Yt=window.setTimeout(()=>{Yt=void 0,Xa()},M)):Xa()}function za(){if(!r||!S.hasPoseReference&&(!b||["running","paused"].includes(r.run.status)))return null;const h=S.getRenderedGoal();if(S.hasPoseReference&&h){const M=new Ke().setFromQuaternion(new Rt().fromArray(h.quat),"ZYX");return{q:h.q,ee:[...h.xyz,st.radToDeg(M.x),st.radToDeg(M.y),st.radToDeg(M.z)],gripper:h.gripper}}if(!b)return null;if(!h)return{q:b.q,ee:b.ee||r.ee,gripper:b.gripper};const g=new Ke().setFromQuaternion(new Rt().fromArray(h.quat),"ZYX");return{q:h.q,ee:[...h.xyz,st.radToDeg(g.x),st.radToDeg(g.y),st.radToDeg(g.z)],gripper:b.gripper}}function Xa(){var L,x;if(!r)return;ae=performance.now();const h=r;s("#robot-select").disabled=!K()||["running","paused"].includes(h.run.status)||(H==null?void 0:H.status)==="rehearsing",q1(),m1(h.estop);const g=h.mode;document.body.dataset.mode!==g&&(document.body.dataset.mode=g),document.querySelectorAll("[data-mode]").forEach(C=>{var B;C.classList.toggle("active",C.dataset.mode==g),C.dataset.mode!="sim"&&(C.disabled=!K()||!((B=h.real)!=null&&B.connected)||C.dataset.mode=="real"&&!h.motion_allowed)}),o("#mode-pill",g=="sim"?"仿真 · 不驱动真机":g=="observe"?"观察 · 只读反馈":"真机 · 直接执行"),o("#run span",g=="real"?"真机运行":"仿真运行"),s("#run").classList.toggle("real",g=="real"),s("#connection").classList.add("connected"),o("#connection-text",(L=h.real)!=null&&L.connected?`CAN 已连接 · ${h.real.enabled?"已使能":"未使能"}`:ue((x=h.real)==null?void 0:x.feedback_age_ms)?"CAN 关节反馈 · 等待完整状态":u.hardware_requested?"本地已连接 · 等待 CAN 反馈":"本地已连接 · 无真机"),o("#source-label",pt!=null&&pt.replaying?"桌面接触仿真 · "+pt.engineLabel:S.hasPoseReference?"模型参考":g=="sim"?"模拟反馈 · 无动力学":"CAN 真实反馈"),o("#delay","往返 "+Math.round(at)+" ms"),o("#fps",S.fps+" fps"),At();const M=za();o("#tcp-coordinate",(S.hasPoseReference?"参考 ":M?"目标 ":"当前 ")+(t.id==="midi"?"末端参考点 ":"TCP ")+((M==null?void 0:M.ee)||h.ee).slice(0,3).map(C=>C.toFixed(1)).join(" / ")+" mm"),Za(h.run),y=="state"&&Wa(),Date.now()-_t>100&&(F.push((M==null?void 0:M.q)||h.q),F.length>100&&F.shift(),_t=Date.now(),y=="state"&&t0())}function Za(h){var x,C,B;o("#run-status",{idle:"准备就绪",running:"正在执行",paused:"已暂停",completed:"运行完成",stopped:"已停止",error:"执行异常"}[h.status]||h.status),o("#pause span",h.status=="paused"?(r==null?void 0:r.mode)==="real"?"继续真机":"继续":"暂停"),o("#cycle-label",h.cycle?"第 "+h.cycle+" 次":"");const M=(w==null?void 0:w.duration)||h.total_duration||0;o("#time-label",Number(h.elapsed||0).toFixed(1)+" / "+Number(M).toFixed(1)+" s"),A||(s("#scrub").value=String(M?Math.min(1e3,(h.elapsed||0)/M*1e3):0),s("#playhead").style.left=Math.min(100,M?(h.elapsed||0)/M*100:0)+"%"),h.block&&["running","paused","error"].includes(h.status)&&J.highlight(h.block);const L=[h.status,h.block,(x=h.completed)==null?void 0:x.length].join("|");if(i1!==L){i1=L;const U=new Set(h.completed||[]);for(const X of J.workspace.getAllBlocks(!1))(C=X.getSvgRoot())==null||C.classList.toggle("block-complete",U.has(X.id))}N!==h.status&&(h.status=="completed"&&(D((r==null?void 0:r.mode)==="real"?"真机程序执行完成，请核对现场状态。":"仿真轨迹已完成，可拖动底部时间轴回看。"),J.highlight(null)),N=h.status);for(const U of document.querySelectorAll(".timeline-segment"))U.classList.toggle("done",(B=h.completed)==null?void 0:B.includes(U.dataset.block))}function $a(){if(w){s("#timeline-segments").replaceChildren();for(const h of w.steps){if(!h.duration)continue;const g=document.createElement("div");g.className="timeline-segment",g.dataset.block=h.block,g.style.width=h.duration/w.duration*100+"%",g.title=`${h.op} · ${h.duration.toFixed(1)} s`,g.onclick=()=>J.highlight(h.block),s("#timeline-segments").append(g)}s("#timeline-tip").textContent="已校验轨迹 · "+w.steps.length+" 步"}}async function je(h=!1,g){if(!K()){D("此窗口只读，请先接管控制权。");return}try{if(l=Ot(),br(l)){if((r==null?void 0:r.mode)!=="sim"||!pt){D("抓放课堂工程需在仿真模式中验证。","error");return}f1("grasp"),pt.validate();return}Nt(),A=!1,St(),b&&(r==null?void 0:r.mode)!=="real"&&(q({type:"target_clear"}),M1()),S.clearTrail(),S.clearFailure(),(r==null?void 0:r.mode)=="real"?(O=!0,q({type:"preview",project:l,mode:"real",cycles:s("#loop").checked?Number(s("#cycles").value):1})):q({type:"run",mode:"sim",project:l,single:h,cycles:s("#loop").checked?Number(s("#cycles").value):1,from_block:g})}catch(M){D(String(M),"error")}}function $o(h){var M;Mt("开始真机运行",`<p>机械臂将执行 <strong>${h.duration.toFixed(1)} 秒</strong>的程序。请确认以下关节范围和现场条件。</p>${(M=h.warnings)!=null&&M.length?"<ul>"+h.warnings.map(L=>"<li>"+n(L)+"</li>").join("")+"</ul>":""}<div class="range-grid">${h.ranges.map((L,x)=>`<div><span>J${x+1}</span><b>${L[0].toFixed(1)}° ～ ${L[1].toFixed(1)}°</b></div>`).join("")}</div><label class="check-row"><input type="checkbox" id="clear-area">周围无人、无障碍物，夹爪与负载已检查；实体急停可触及</label><p class="muted">运动学预演不验证碰撞、接触或负载能力。</p>${r!=null&&r.motion_unlocked?"":l1()}<div class="dialog-actions"><button id="real-cancel">返回</button><button id="real-start" class="primary orange" disabled>${r!=null&&r.motion_unlocked?"执行本次":"解锁并执行本次"}</button></div>`);const g=()=>{s("#real-start").disabled=!s("#clear-area").checked};s("#clear-area").onchange=g,s("#real-cancel").onclick=Q,s("#real-start").onclick=()=>{const L=p1();L!==null&&(Q(),q({type:"run",mode:"real",confirmed:!0,project:Ot(),cycles:h.cycles||1,unlock_code:L}))}}function f1(h){y==="grasp"&&h!=="grasp"&&(pt==null||pt.leave()),y=h,document.querySelectorAll("[data-tab]").forEach(g=>g.classList.toggle("active",g.dataset.tab==h)),Ut()}function Ut(){const h=s("#panel");if(y==="grasp"){pt==null||pt.mount(h);return}if(y=="state"){h.innerHTML=`<div id="feedback-controls"></div><div class="panel-heading"><h3 id="joint-panel-title">关节状态</h3><span class="unit-tag">${oe()} / mm</span></div><p id="state-panel-caption" class="panel-caption">仿真空闲时，可用滑条调整幽灵。</p><div class="joint-list">${e().map((g,M)=>`<div class="joint-row"><div><span class="joint-label">J${g}</span><span class="joint-name">${t.id==="piper"?["基座旋转","大臂","小臂","腕部旋转","腕部俯仰","末端旋转"][M]:t.id==="nero"?["基座旋转","肩部俯仰","上臂旋转","肘部俯仰","前臂旋转","腕部俯仰","末端旋转"][M]:""}</span><output id="joint-value-${g}">—</output><small>${oe()}</small></div><input aria-label="J${g} 幽灵角度" id="joint-${g}" type="range" min="${Gt((u==null?void 0:u.limits[M][0])??-150)}" max="${Gt((u==null?void 0:u.limits[M][1])??150)}" step="${Lt=="rad"?.001:.1}"></div>`).join("")}</div>${t.id==="midi"?'<p class="panel-caption">模型未定义夹指开合关节。末端参考点取 Link6，工具偏移待标定。</p>':""}<div class="panel-heading section-border"><h3 id="ee-panel-title">末端位姿</h3><span class="unit-tag">基座坐标系</span></div><div class="ee-grid">${["X","Y","Z","RX","RY","RZ"].map((g,M)=>`<div><label>${g}</label><b id="ee-${M}">—</b><small>${M<3?"mm":oe()}</small></div>`).join("")}</div><div class="panel-heading section-border"><h3>最近 10 秒</h3><span class="unit-tag">关节角</span></div><canvas id="joint-chart" width="320" height="100"></canvas><details class="telemetry"><summary>设备诊断</summary><pre id="diagnostics">未连接真机，不显示模拟温度。</pre></details><div class="tip-card">${c("shield-check")}<div><strong>先完成预演</strong><p>运动预演检查关节范围和工作空间。桌面方块的接触结果可在抓放实验中验证。</p></div></div>`,c1.mount(s("#feedback-controls"));for(let g=1;g<=t.dof;g++)s("#joint-"+g).oninput=M=>{var C;if(!r)return;const x=[...r.mode==="real"?((C=r.real)==null?void 0:C.q)||r.q:(b==null?void 0:b.q)||r.sim.q];x[g-1]=re(Number(M.target.value)),r.mode==="real"?q({type:"set_ghost",q:x}):b?G.joints(x):q({type:"set_ghost",q:x})};Wa()}else if(y=="poses")Ko(h);else if(y=="logs")h.innerHTML=`<div class="panel-heading"><h3>运行日志</h3><button id="export-log" class="icon-button" title="导出日志">${c("download")}</button></div><div class="log-list" id="log-list"></div>`,P.forEach(Ka),s("#export-log").onclick=()=>G1("piper-log.txt",P.map(g=>new Date(g.t*1e3).toLocaleTimeString()+" "+g.msg).join(`
`),"text/plain");else if(y=="tutorial"){const g=l.tutorial||[{title:"认识工作区",what:"从左侧分类拖出积木，连接到程序开始下方。",why:"只有连接的积木会执行。",see:"程序形成一条完整的积木链。"},{title:"预演程序",what:"点击顶部“仿真运行”。",why:"先验证轨迹，确认运动范围。",see:"蓝色幽灵移动，当前积木高亮。",require:"completed"}],M=g[Math.min(R,g.length-1)];h.innerHTML=`<div class="tutorial-eyebrow">跟着做 · ${R+1} / ${g.length}</div><h3 class="tutorial-title">${n(M.title)}</h3><div class="tutorial-progress">${g.map((L,x)=>`<span class="${x<=R?"active":""}"></span>`).join("")}</div><div class="lesson"><h4>做什么</h4><p>${n(M.what)}</p><h4>为什么</h4><p>${n(M.why)}</p><h4>你应该看到</h4><p>${n(M.see)}</p></div><div class="tutorial-buttons"><button id="lesson-prev" ${R==0?"disabled":""}>上一步</button><button id="lesson-next" class="primary">${R==g.length-1?"完成教程":"下一步"}</button></div><div class="tip-card">${c("lightbulb")}<p>可修改积木参数再运行。参数改变后，需要重新完整仿真。</p></div><button id="onboard" class="full">重新查看界面导览</button>`,s("#lesson-prev").onclick=()=>{R=Math.max(0,R-1),Ut()},s("#lesson-next").onclick=()=>{R<g.length-1?(R++,Ut()):D("本章完成，打开示例库继续练习。")},s("#onboard").onclick=as}else{const g=["piper","piper_x","nero"].includes(t.id),M=g?"/api/export-python-sdk":"/api/export-python",L=g?`${t.id}_sdk.py`:"piper_program.py";h.innerHTML=`
   <div class="panel-heading"><h3>Python 程序</h3><button id="refresh-python" class="icon-button" title="更新代码">${c("refresh-cw")}</button></div>
   <div class="button-row">
    <button id="run-python" class="primary">▶ 运行</button>
    <select id="python-mode" aria-label="运行模式"><option value="sim">仿真</option><option value="real">真机</option></select>
    <button id="copy-python" disabled>${c("copy")} 复制</button>
   </div>
   <div class="button-row">
    <button id="download-python">${c("download")} 下载 .py</button>
   </div>
   <pre class="code-preview" id="python-code">点击刷新生成代码。</pre>
   <pre class="code-preview" id="python-output">（运行输出）</pre>`;const x=s("#python-code"),C=s("#python-output"),B=s("#copy-python"),U=s("#download-python");let X,Z=0;const Y=async()=>{const dt=++Z;X=void 0,B.disabled=!0,U.disabled=!0,x.textContent="正在生成代码…";try{const mt=await(await It(M,"POST",ce(Ot()))).text();return dt!==Z||!x.isConnected?void 0:(X=mt,x.textContent=mt,B.disabled=!1,mt)}catch(rt){if(dt!==Z||!x.isConnected)return;x.textContent=rt instanceof Error?rt.message:String(rt)}finally{dt===Z&&(U.disabled=!1)}},vt=()=>{d1&&(clearInterval(d1),d1=void 0)},xt=async()=>{const dt=s("#run-python");dt.disabled=!0,vt();try{const rt=await(await It("/api/python/run","POST",{project:ce(Ot()),mode:s("#python-mode").value})).json();C.textContent="运行中…（"+rt.path+"）",d1=window.setInterval(async()=>{try{const mt=await(await It("/api/python/run/"+rt.id)).json(),qt=(mt.output||"").split(`
`),zt=qt.filter(Dt=>Dt.startsWith("STATE ")).pop();if(zt)try{const Dt=JSON.parse(zt.slice(6));Array.isArray(Dt.q)&&S.setExternalPose(Dt.q)}catch{}const E1=qt.filter(Dt=>!Dt.startsWith("STATE ")).join(`
`);C.textContent=(E1||"（等待输出）")+(mt.status==="running"?`

[运行中]`:mt.returncode===0?`

[完成]`:`

[失败，返回码 `+mt.returncode+"]"),mt.status!=="running"&&(vt(),dt.disabled=!1,S.clearExternalPose())}catch(mt){vt(),dt.disabled=!1,D(String(mt),"error")}},250)}catch(rt){dt.disabled=!1,D(String(rt),"error")}};s("#refresh-python").onclick=Y,s("#run-python").onclick=xt,B.onclick=()=>{X&&navigator.clipboard.writeText(X).then(()=>D("代码已复制。")).catch(()=>D("复制失败，请下载文件。"))},U.onclick=async()=>{const dt=await Y();dt&&G1(L,dt,"text/x-python")},Y()}p()}function Wo(h){return/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(h)?h:""}function Ko(h){const g=Object.entries(l.poses),M=K();h.innerHTML=`<div class="panel-heading"><h3>姿态库 <span class="count">${g.length}</span></h3><button id="manual-pose" class="icon-button" title="手动输入姿态" ${M?"":"disabled"}>${c("plus")}</button></div><button id="record-pose" class="full primary" ${M?"":"disabled"}>${c("bookmark-plus")} 记录${(r==null?void 0:r.mode)=="observe"?"真机":"幽灵"}当前姿态 <kbd>R</kbd></button><p class="panel-caption pose-library-help">点选卡片浏览模型，不执行动作。Enter 浏览，↑ / ↓ 切换；回到编辑后可继续调整目标。</p><div class="pose-list">${g.map(([C,B],U)=>{const X=k1(B);return`<article class="pose-card pose-browse-card" draggable="${M}" data-pose="${n(C)}"><button type="button" class="pose-preview-trigger" aria-label="浏览姿态 ${n(C)}" aria-pressed="false"><span class="pose-card-title"><span class="pose-index">${U+1}</span><strong>${n(C)}</strong><span class="pose-browse-hint">查看</span></span><span class="pose-thumbnail-frame"><img class="pose-thumbnail ${X?"":"hidden"}" alt="${n(C)} 的关节与夹爪预览" ${X?'src="'+Wo(B.thumbnail)+'"':""} draggable="false"><span class="pose-thumbnail-pending ${X?"hidden":""}">正在生成该姿态预览…</span></span><span class="pose-values">${B.q.map(Z=>ke(Z)+oe()).join(" · ")}<br>夹爪 ${(B.gripper??35).toFixed(1)} mm</span></button><div class="pose-card-actions"><button data-pose-action="block" data-name="${n(C)}" ${M?"":"disabled"}>${c("blocks")} 加入程序</button><button data-pose-action="rename" data-name="${n(C)}" title="重命名" ${M?"":"disabled"}>${c("pencil")}</button><button data-pose-action="up" data-name="${n(C)}" title="上移姿态" ${M?"":"disabled"}>${c("chevron-up")}</button><button data-pose-action="down" data-name="${n(C)}" title="下移姿态" ${M?"":"disabled"}>${c("chevron-down")}</button><button data-pose-action="delete" data-name="${n(C)}" title="删除姿态" ${M?"":"disabled"}>${c("trash-2")}</button></div></article>`}).join("")||`<div class="empty-state">${c("map-pin")}<strong>还没有姿态</strong><p>记录当前姿态或手动输入全部关节角度后，即可保存并浏览。</p></div>`}</div><button id="sequence" class="full" ${M&&g.length?"":"disabled"}>${c("list-plus")} 生成顺序运动积木</button>`,["piper","piper_x","nero"].includes(t.id)&&(h.insertAdjacentHTML("afterbegin",'<section class="joint-trajectories-panel" aria-label="关节轨迹"></section>'),g1.mount(h.querySelector(".joint-trajectories-panel"))),s("#record-pose").onclick=X1,s("#manual-pose").onclick=e0,s("#sequence").onclick=()=>Ya(Object.keys(l.poses));const L=[...h.querySelectorAll("[data-pose]")];for(const[C,B]of L.entries()){const U=B.dataset.pose,X=B.querySelector(".pose-preview-trigger");X.onclick=()=>{const Z=l.poses[U];Z&&U1(Z,U,U)},B.onclick=Z=>{Z.target.closest("button")||X.click()},X.onkeydown=Z=>{if(!["ArrowUp","ArrowDown","Home","End"].includes(Z.key))return;Z.preventDefault();const Y=Z.key==="Home"?0:Z.key==="End"?L.length-1:Math.max(0,Math.min(L.length-1,C+(Z.key==="ArrowDown"?1:-1))),vt=L[Y].querySelector(".pose-preview-trigger");vt.focus(),vt.click()}}h.querySelectorAll("[data-pose-action]").forEach(C=>C.onclick=B=>{B.stopPropagation(),s0(C.dataset.poseAction,C.dataset.name)});let x="";for(const C of L)C.ondragstart=B=>{if(!K()){B.preventDefault();return}x=C.dataset.pose},C.ondragover=B=>{K()&&B.preventDefault()},C.ondrop=B=>{if(B.preventDefault(),!K())return;const U=Object.keys(l.poses),X=U.indexOf(x),Z=U.indexOf(C.dataset.pose);X>=0&&Z>=0&&(U.splice(X,1),U.splice(Z,0,x),l.poses=Object.fromEntries(U.map(Y=>[Y,l.poses[Y]])),St(),Ut())};F1(),wt.ensureAll()}function Yo(h){Mt("命名关节轨迹",`<label class="form-field">轨迹名称<input id="joint-trajectory-name" maxlength="80" value="${n(h.name)}"></label><div class="dialog-actions"><button id="joint-trajectory-name-cancel">保留默认名称</button><button id="joint-trajectory-name-save" class="primary">保存名称</button></div>`);const g=s("#joint-trajectory-name"),M=s("#joint-trajectory-name-save");s("#joint-trajectory-name-cancel").onclick=Q,g.focus(),g.select(),M.onclick=async()=>{const L=g.value.trim();if(!L){g.focus();return}M.disabled=!0;try{await g1.rename(h.id,L),M.isConnected&&Q()}catch(x){D(String(x),"error")}finally{M.disabled=!1}}}function Jo(h){Mt("删除关节轨迹",`<p>将从本机删除轨迹「${n(h.name)}」。</p><div class="dialog-actions"><button id="joint-trajectory-delete-cancel">取消</button><button id="joint-trajectory-delete-confirm" class="orange">删除文件</button></div>`);const g=s("#joint-trajectory-delete-confirm");s("#joint-trajectory-delete-cancel").onclick=Q,g.onclick=async()=>{g.disabled=!0;try{await g1.delete(h.id),g.isConnected&&Q(),D("轨迹文件已删除。")}catch(M){D(String(M),"error")}finally{g.disabled=!1}}}function Qo(h){Mt("回放真机关节轨迹",`<p><strong>${n(h.name)}</strong> · ${h.sample_count} 点。机械臂会先向记录的第一帧移动，收到到位反馈后按录制间隔发送后续各点。</p><label class="check-row"><input type="checkbox" id="joint-trajectory-area">已检查从当前位置到第一帧及整段轨迹的空间，实体急停可触及</label>${r!=null&&r.motion_unlocked?"":l1()}<div class="dialog-actions"><button id="joint-trajectory-cancel">返回</button><button id="joint-trajectory-confirm" class="primary orange" disabled>执行真机回放</button></div>`);const g=s("#joint-trajectory-area"),M=s("#joint-trajectory-confirm");s("#joint-trajectory-cancel").onclick=Q,g.onchange=()=>{M.disabled=!g.checked},M.onclick=async()=>{const L=p1();if(L!==null){M.disabled=!0;try{if(await ma(T),!M.isConnected||!s("#dialog").open||!g.checked||(r==null?void 0:r.mode)!=="real"||!r.motion_allowed||!K())return;Q(),q({type:"joint_trajectory_play",id:h.id,mode:"real",confirmed:!0,unlock_code:L})}catch(x){D(String(x),"error")}finally{M.disabled=!g.checked}}}}function z1(h){return!!h&&h.length<=80&&!["__proto__","constructor","prototype"].includes(h)}function Wa(){var L;if(!r||y!="state")return;const h=za(),g=(h==null?void 0:h.q)||r.q,M=(h==null?void 0:h.ee)||r.ee;s("#joint-panel-title").textContent=h?"目标关节 · 预览":"当前关节状态",s("#ee-panel-title").textContent=(h?"目标":"当前")+(t.id==="midi"?"末端参考点":"末端位姿"),s("#state-panel-caption").textContent=h?"这里显示实际绘制的目标解；拖动不会改变真实反馈。":"这里显示当前反馈；仿真空闲时可调整关节。";for(let x=0;x<t.dof;x++){const C=s("#joint-value-"+(x+1));if(!C)return;C.textContent=ke(g[x]);const B=s("#joint-"+(x+1));document.activeElement!==B&&(B.value=String(Gt(g[x]))),B.disabled=r.mode==="real"?!K()||["running","paused"].includes(r.run.status)||r.estop:h?!Et():!K()||r.mode!=="sim"||["running","paused"].includes(r.run.status)||r.estop}for(let x=0;x<6;x++)s("#ee-"+x).textContent=x<3?M[x].toFixed(1):ke(M[x]);c1.update(r,Lt),s("#diagnostics").textContent=r.real?`固件：${r.real.firmware||"未查询 / 未知"}
反馈：${((L=r.real.hz)==null?void 0:L.toFixed(1))||"—"} Hz
年龄：${r.real.feedback_age_ms??"—"} ms
温度：${r.real.temperatures.join(" / ")} ℃
电流：${r.real.currents.join(" / ")} A
错误：${r.real.error||"无"}`:"未连接真机，不显示模拟温度。"}function t0(){const h=s("#joint-chart");if(!h)return;const g=h.getContext("2d");g.clearRect(0,0,320,100),g.strokeStyle="#e1e6ee";for(const M of[20,50,80])g.beginPath(),g.moveTo(0,M),g.lineTo(320,M),g.stroke();["#3564c0","#7090be","#109b98","#9b861a","#8067b1","#6b8395","#bb7052"].slice(0,t.dof).forEach((M,L)=>{g.strokeStyle=M,g.lineWidth=1.5,g.beginPath(),F.forEach((x,C)=>{const B=C*320/100,U=50-x[L]*.24;C?g.lineTo(B,U):g.moveTo(B,U)}),g.stroke()})}function Ge(h){var g;if(P.push(h),P.length>1e3&&P.shift(),y=="logs"){Ka(h);const M=s("#log-list");M.childElementCount>1e3&&((g=M.firstElementChild)==null||g.remove()),M.scrollTop=M.scrollHeight}}function Ka(h){const g=document.createElement("div");g.className="log-entry "+h.level;const M=document.createElement("time");M.textContent=new Date(h.t*1e3).toLocaleTimeString();const L=document.createElement("p");L.textContent=h.msg,g.append(M,L),s("#log-list").append(g)}function X1(){var x,C,B,U,X,Z;if(!r)return;if(!K()){D("只读窗口不能修改工程。");return}if(Nt(),b&&!_e()){D("当前目标尚未求解成功，请继续调整或等待。");return}if(!b&&r.mode==="observe"&&(!ue((x=r.real)==null?void 0:x.feedback_age_ms)||Ie(r.real,((C=Ue())==null?void 0:C.protocol)==="V3").width===null||(X=((B=r.comparison)==null?void 0:B.outside_software_limits)??((U=r.comparison)==null?void 0:U.outside_urdf))!=null&&X.length)){D("记录姿态需要在限位内的关节角和新鲜的毫米开度反馈。","error");return}const g=[];if(b&&g.push(["target",{q:[...b.q],gripper:b.gripper,connected:!0}]),(Z=r.real)!=null&&Z.connected&&g.push(["real",r.real]),g.push(["sim",r.sim]),!g.length){D("没有可记录的反馈。");return}const M=Y=>Y==="target"?"目标（虚影）":Y==="real"?"真机反馈":"仿真",L=g.length>1?`<label class="form-field">来源<select id="pose-source">${g.map(([Y])=>`<option value="${Y}">${M(Y)}</option>`).join("")}</select></label>`:"";Mt("记录姿态",`<p>选择来源后保存全部关节角度与夹爪开度。</p>${L}<label class="form-field">姿态名称<input id="pose-name" value="姿态 ${Object.keys(l.poses).length+1}" maxlength="80"></label><div class="dialog-actions"><button id="save-pose" class="primary">保存姿态</button></div>`),s("#save-pose").onclick=()=>{var dt,rt;const Y=((dt=s("#pose-source"))==null?void 0:dt.value)||g[0][0],vt=((rt=g.find(([mt])=>mt===Y))==null?void 0:rt[1])||g[0][1],xt=s("#pose-name").value.trim();if(!z1(xt)){D("请输入有效名称。");return}if(l.poses[xt]){D("名称已存在，请换一个名称。");return}l.poses[xt]={q:[...vt.q],gripper:vt.gripper},he=xt,Q(),S.poses(l.poses),wt.ensure(xt),v1(),St(),f1("poses")}}function e0(){if(!K()){D("只读窗口不能修改工程。");return}Mt("输入姿态",`<label class="form-field">名称<input id="manual-name" value="自定义姿态"></label><div class="manual-grid">${t.home_q.map((h,g)=>`<label>J${g+1} (${oe()})<input type="number" id="manual-q${g}" value="${Gt(h)}" step=".1" min="${Gt(u.limits[g][0])}" max="${Gt(u.limits[g][1])}"></label>`).join("")}</div><label class="form-field">夹爪开度 (mm)<input id="manual-grip" type="number" min="0" max="${u.settings.gripper_max}" value="${Math.min(35,u.settings.gripper_max)}"></label><div class="dialog-actions"><button id="manual-save" class="primary">保存姿态</button></div>`),s("#manual-save").onclick=()=>{const h=s("#manual-name").value.trim(),g=e().map(L=>L-1).map(L=>re(Number(s("#manual-q"+L).value))),M=Number(s("#manual-grip").value);if(!z1(h)||l.poses[h]||g.some((L,x)=>!Number.isFinite(L)||L<u.limits[x][0]||L>u.limits[x][1])||!Number.isFinite(M)||M<0||M>u.settings.gripper_max){D("检查名称、关节限位和夹爪开度。","error");return}l.poses[h]={q:g,gripper:M},he=h,Q(),S.poses(l.poses),wt.ensure(h),St(),Ut()}}function Ya(h){try{const g=Ot();g.program.push(...h.map(M=>({op:"movej",pose:M}))),delete g.workspace,Pt(g),D("姿态运动已添加到程序末尾。")}catch(g){D(String(g),"error")}}function a0(h,g){var B;const M=((B=wt.reference)==null?void 0:B.key)===h,L=Object.fromEntries(Object.entries(l.poses).map(([U,X])=>[U===h?g:U,X])),x={...l,poses:L,workspace:J.serialize()},C=U=>{var X,Z;if(!(!U||typeof U!="object")){((X=U.fields)==null?void 0:X.POSE)===h&&(U.fields.POSE=g),U.type==="p_record"&&((Z=U.fields)==null?void 0:Z.NAME)===h&&(U.fields.NAME=g),U.pose===h&&(U.pose=g),U.pose_ref===h&&(U.pose_ref=g),U.op==="record"&&U.name===h&&(U.name=g);for(const Y of Object.values(U))C(Y)}};x.program=structuredClone(l.program),x.functions=structuredClone(l.functions||{}),C(x.workspace),C(x.program),C(x.functions),Pt(x),he=g,M&&U1(l.poses[g],g,g)}function s0(h,g){if(h==="preview"||h==="move"){l.poses[g]&&U1(l.poses[g],g,g);return}if(!K()){D("只读窗口不能修改工程。");return}if(h=="up"||h=="down"){const M=Object.keys(l.poses),L=M.indexOf(g),x=L+(h=="up"?-1:1);x>=0&&x<M.length&&([M[L],M[x]]=[M[x],M[L]],l.poses=Object.fromEntries(M.map(C=>[C,l.poses[C]])),St(),Ut());return}h=="block"?(Nt(),Ya([g])):h=="delete"?Te("删除姿态",`删除“${n(g)}”后，引用它的积木需要重新选择姿态。`,"删除姿态",()=>{var M;((M=wt.reference)==null?void 0:M.key)===g&&Nt(),he===g&&(he=null),delete l.poses[g],S.poses(l.poses),v1(),St(),Ut()}):(Mt("重命名姿态",`<input id="rename-value" value="${n(g)}" maxlength="80"><div class="dialog-actions"><button id="rename-save" class="primary">保存名称</button></div>`),s("#rename-save").onclick=()=>{const M=s("#rename-value").value.trim();if(!z1(M)||l.poses[M]){D("名称无效或已存在。");return}a0(g,M),Q()})}function Ja(){if(y!="tutorial"||!l.tutorial)return;const h=l.tutorial[R];if(!(h!=null&&h.require))return;let g=h.require=="completed"&&(r==null?void 0:r.run.status)=="completed";try{h.require!="completed"&&(g=JSON.stringify(Ot().program).includes('"op":"'+h.require+'"'))}catch{}g&&R<l.tutorial.length-1&&(R++,Ut(),D("已完成这一步，继续下一步。"))}async function i0(){try{const h=await(await It("/api/examples")).json();Mt("示例库 · 从第一步到完整任务",`<p class="muted">每个示例都可编辑、预演；真实抓取与示教需接入设备后现场验收。</p><div class="example-grid">${h.map((g,M)=>`<button class="example-card" data-example="${n(g.file)}"><div class="example-art">${g.preview?`<img src="${n(g.preview)}" alt="${n(g.name)} 运动预览">`:c(["bot","hand","move","map-pinned","package","square","circle","layers-3","blocks","music-2","git-branch"][M%11])}<span class="example-number">${String(M+1).padStart(2,"0")}</span></div><div class="example-content"><small>${"★".repeat(g.level)} · ${g.duration?Math.round(g.duration)+" 秒":"有限程序"}</small><h3>${n(g.name)}</h3><p>${n(g.description)}</p><span>打开并跟着教程做 ${c("book-open")}</span></div></button>`).join("")}</div>`),document.querySelectorAll("[data-example]").forEach(g=>g.onclick=async()=>{const M=await(await It("/api/examples/"+encodeURIComponent(g.dataset.example))).json();Q(),Pt(M),f1("tutorial")})}catch(h){D(String(h),"error")}}async function Qa(){const h=Ot();await wt.ensureAll();const g=await wt.prepareSnapshot(h);return Na(g),St(),g}async function n0(){Mt("工程文件",`<div class="file-actions"><button id="new-project">${c("file-plus")} 新建空白工程</button><button id="download-project">${c("download")} 下载 .piper.json</button><button id="open-project">${c("upload")} 打开本地工程</button><button id="save-server">${c("hard-drive")} 保存到 projects/</button><button id="save-example">${c("library-big")} 另存为示例</button></div><h3>此电脑上的工程</h3><div id="server-projects">正在读取…</div>`),s("#download-project").onclick=async()=>{const g=s("#download-project");g.disabled=!0;try{const M=await Qa();G1(M.name+".piper.json",Na(M))}catch(M){D(String(M),"error")}finally{g.disabled=!1}},s("#new-project").disabled=!K()||!!r&&["running","paused"].includes(r.run.status),s("#new-project").onclick=()=>Te("新建空白工程","当前工作区将替换为空白工程。原工程如需保留，请先保存。","新建",()=>Pt({schema:1,name:"新工程",robot_id:t.id,poses:{},program:[]})),s("#open-project").onclick=()=>s("#import-file").click();const h=async g=>{const M=s(g==="projects"?"#save-server":"#save-example");M.disabled=!0;try{const L=await Qa(),x=await(await It("/api/"+g+"/"+encodeURIComponent(L.name),"POST",L)).json();D("已保存 "+x.saved),Q()}catch(L){D(String(L),"error")}finally{M.disabled=!1}};s("#save-server").onclick=()=>h("projects"),s("#save-example").onclick=()=>h("examples");try{const g=await(await It("/api/projects")).json();s("#server-projects").innerHTML=g.map(M=>`<button class="server-file" data-file="${n(M.file)}">${c("file-json")} ${n(M.name)}</button>`).join("")||'<p class="muted">尚未保存工程。点击上方按钮保存到此电脑。</p>',document.querySelectorAll("[data-file]").forEach(M=>M.onclick=async()=>{const L=await(await It("/api/projects/"+encodeURIComponent(M.dataset.file))).json();Q(),Pt(L)}),p()}catch(g){s("#server-projects").textContent=String(g)}}function ts(h){var xt,dt;const g=h||{},M=g.runtime||{},L=g.profile||{},x=String(g.configured_interface||""),C=String(M.interface||""),B=Object.entries(g.match||{}).filter(([,rt])=>rt!==null&&rt!=="").map(([rt,mt])=>`${rt} = ${mt}`).join(" · "),U=((dt=(xt=u.robots)==null?void 0:xt.find(rt=>rt.id===M.robot_id))==null?void 0:dt.name)||M.robot_id||t.name,X=M.hardware_requested?`${U} · ${M.mode==="real"?"真机执行模式":"已请求硬件接收"}`:"仿真运行",Z=L.error?String(L.error):L.exists?L.commissioned?"配置已标记验收":"待现场验收":"待创建验收配置",Y=g.bound?[`./can_check.sh --robot ${t.id}`,`./can_up.sh --robot ${t.id}`,`./can_up.sh --robot ${t.id} --apply`,`./start.sh --robot ${t.id} --hardware`]:["./can_list.sh",`./can_bind.sh --robot ${t.id} --help`],vt=M.hardware_requested&&M.robot_id===t.id&&x&&C&&x!==C;return`${g.error?`<p class="connection-error">${n(g.error)}</p>`:""}<div class="connection-summary"><dl><div><dt>配置接口</dt><dd id="connection-configured-interface">${n(x||"待绑定")}</dd></div><div><dt>总线速率</dt><dd>${n(g.bitrate?`${Number(g.bitrate).toLocaleString()} bit/s`:"—")}</dd></div><div><dt>当前启动</dt><dd>${n(X)}</dd></div><div><dt>实际接口</dt><dd id="connection-runtime-interface">${n(M.hardware_requested&&C||"—")}</dd></div><div class="connection-wide"><dt>绑定设备</dt><dd id="connection-identity">${n(B||"运行 can_list.sh，确认 USB-CAN 后保存绑定。")}</dd></div><div class="connection-wide"><dt>验收配置</dt><dd>${n(g.hardware_profile||`config/hardware/${t.id}.json`)}<small>${n(Z)}</small></dd></div>${M.hardware_requested&&M.profile?`<div class="connection-wide"><dt>启动配置</dt><dd>${n(M.profile)}</dd></div>`:""}</dl>${vt?`<p class="connection-notice">本次实际接口由 --can 指定为 ${n(C)}。</p>`:""}</div><details class="connection-commands"><summary>终端准备与检查</summary><p>${g.bound?"在项目目录运行。can_up.sh 先预览，添加 --apply 后才配置接口。启动命令打开硬件接收。":"在项目目录运行 can_list.sh，确认设备身份，再按绑定帮助填写实际接口。"}</p><pre>${Y.map(n).join(`
`)}</pre></details>`}async function es(){var g;const h=document.querySelector("#connection-details");if(h)try{const M=await(await It("/api/config")).json();if(!h.isConnected||((g=M.robot)==null?void 0:g.id)!==t.id)return;u.connection=M.connection,h.innerHTML=ts(M.connection)}catch(M){h.isConnected&&(h.innerHTML=`<p class="connection-error">连接配置读取失败。${n(String(M))}</p>`)}}function o0(){const h=u.settings;Mt("设置",`<section class="connection-settings" aria-labelledby="connection-heading"><div class="connection-heading"><h3 id="connection-heading">设备连接 · ${n(t.name)}</h3>${ys(t.id)}<button id="connection-refresh" type="button">刷新连接配置</button></div><div id="connection-details">${ts(u.connection)}</div></section><h3>运动与工作空间</h3><p class="muted">这里保存本机参数；修改后需重新预演。 工作空间和桌面高度约束 TCP。</p><div class="settings-grid">${[["max_velocity","关节最高速度 (°/s)"],["acceleration","最高加速度 (°/s²)"],["tolerance","到位阈值 (°)"],["arrival_timeout","到位超时 (s)"],["table_z","桌面 Z (mm)"],["gripper_effort",Jt()==="N"?"夹爪夹持力上限 (N)":"夹爪力度上限 (N·m)"],["gripper_max","夹爪最大开度 (mm)"],["max_runtime","单次总时长上限 (s)"]].map(([g,M])=>`<label class="form-field">${M}<input type="number" step="any" id="setting-${g}" data-setting="${g}" value="${h[g]}"></label>`).join("")}</div><label class="form-field">状态与手动输入角度单位<select id="angle-unit"><option value="deg" ${Lt=="deg"?"selected":""}>度 (°)</option><option value="rad" ${Lt=="rad"?"selected":""}>弧度 (rad)</option></select><small>积木、工程和通信保持度，避免改变现有程序含义。</small></label><h3>工作空间 (mm)</h3><div class="settings-grid">${["workspace_min","workspace_max","tcp_mm"].map(g=>`<label class="form-field">${g=="workspace_min"?"XYZ 下限":g=="workspace_max"?"XYZ 上限":"TCP 偏移（法兰坐标系）"}<input id="setting-${g}" value="${h[g].join(", ")}"></label>`).join("")}</div><p class="muted">真机执行须完整预演、现场确认及一次网页解锁。</p><div class="dialog-actions"><button id="settings-save" class="primary">保存并重新校验</button></div>`),u.station_settings_locked&&document.querySelectorAll("[data-setting],#setting-workspace_min,#setting-workspace_max,#setting-tcp_mm").forEach(g=>g.disabled=!0),s("#connection-refresh").onclick=()=>void es(),es(),s("#settings-save").onclick=()=>{Lt=s("#angle-unit").value,localStorage.setItem("piper-angle-unit",Lt),S.angleUnit=Lt;const g={...h};document.querySelectorAll("[data-setting]").forEach(M=>g[M.dataset.setting]=Number(M.value));for(const M of["workspace_min","workspace_max","tcp_mm"])g[M]=s("#setting-"+M).value.split(/[,，\s]+/).filter(Boolean).map(Number);g.require_simulation=!0,g.confirm_every_run=!0,q({type:"settings",settings:g}),Q(),Ut()}}function as(){Mt("先预演，再运行",`<div class="onboarding"><div>${c("blocks")}<h3>拖出动作积木</h3><p>把动作连接到“程序开始”。入门档只显示常用积木。</p></div><div>${c("box")}<h3>观察幽灵预演</h3><p>蓝色模型显示程序轨迹。完成后可拖动底部时间轴回看。</p></div><div>${c("octagon-pause")}<h3>认识软件急停</h3><p>右上角按钮、空格或 Esc 均会锁存软件急停；不能代替实体急停。</p></div></div><div class="dialog-actions"><button id="onboarding-done" class="primary">开始使用 ${n(t.name)}</button></div>`),s("#dialog").dataset.onboarding="1",s("#onboarding-done").onclick=Q}for(const h of["#loop","#cycles"])s(h).addEventListener("change",()=>{r!=null&&r.motion_unlocked&&K()&&q({type:"motion_lock"})});s("#run").onclick=()=>je(),s("#pause").onclick=()=>{(r==null?void 0:r.mode)==="real"&&r.run.status==="paused"?u1({type:"resume"}):q({type:(r==null?void 0:r.run.status)==="paused"?"resume":"pause"})},s("#step").onclick=()=>{r&&["running","paused"].includes(r.run.status)?r.mode==="real"?u1({type:"step"}):q({type:"step"}):je(!0)},s("#stop").onclick=()=>{A=!1,q({type:"stop"})};function Z1(){var h,g;r!=null&&r.estop?Te("解除软件急停",(g=(h=u.connection)==null?void 0:h.runtime)!=null&&g.motion_allowed?"确认现场安全，输入解锁码后解除锁存。解除后回到空闲。":"确认现场安全后解除。恢复后需重新运行。","解除急停",()=>{var M,L;return(L=(M=u.connection)==null?void 0:M.runtime)!=null&&L.motion_allowed?u1({type:"estop_clear",confirmed:!0}):q({type:"estop_clear",confirmed:!0})}):(fe=!0,o1=(T==null?void 0:T.readyState)!==WebSocket.OPEN,q({type:"estop"}),m1(!1))}s("#dialog-estop").onclick=()=>{r!=null&&r.estop||Z1()},s("#estop").onclick=Z1,s("#takeover").onclick=()=>Te("接管控制权","接管会停止原窗口正在执行或暂停的程序。","停止并接管",()=>q({type:"takeover",confirmed:!0})),document.querySelectorAll("[data-mode]").forEach(h=>h.onclick=()=>{A=!1,q({type:"set_mode",mode:h.dataset.mode})}),document.querySelectorAll("[data-tab]").forEach(h=>h.onclick=()=>f1(h.dataset.tab)),document.querySelectorAll("[data-view]").forEach(h=>h.onclick=()=>S.view(h.dataset.view)),s("#examples").onclick=i0,s("#files").onclick=n0,s("#settings").onclick=o0;const _1=h=>{if(!b){Be("auto",h);return}Et()&&(A=!1,S.setTeachingPreview(null),S.showGizmo(h))};s("#gizmo-all").onclick=()=>_1("combined"),s("#gizmo").onclick=()=>_1("translate"),s("#gizmo-rotate").onclick=()=>_1("rotate"),s("#gizmo-space").onchange=()=>S.setGizmoSpace(s("#gizmo-space").value),s("#sync-real").onclick=()=>Be("real"),s("#record-ghost").onclick=X1,s("#view-model-zero").onclick=()=>{!K()||!r||r.mode==="observe"||r.estop||S.dragging||["running","paused"].includes(r.run.status)||(H==null?void 0:H.status)==="rehearsing"||(Nt(),A=!1,lt=!1,G.clear(),S.setTeachingPreview(null),q({type:"return_zero",mode:r.mode}))},s("#level").onchange=()=>{Ga(s("#level").value),s("#level").value=="beginner"&&u.settings.speed>30&&q({type:"settings",settings:{...u.settings,speed:30}})},s("#undo").onclick=()=>J.undo(),s("#redo").onclick=()=>J.undo(!0),s("#arrange").onclick=()=>J.arrange(),s("#json-editor").onclick=()=>{try{const h=Ot();delete h.workspace,Mt("键盘编辑工程 JSON",`<p class="muted">可用键盘编辑完整工程，应用后重新生成积木。仅接受受支持的白名单指令。</p><textarea id="json-content" class="json-program-editor" aria-label="工程 JSON">${n(JSON.stringify(h,null,2))}</textarea><div class="dialog-actions"><button id="json-apply" class="primary">校验并应用到积木</button></div>`),s("#json-apply").onclick=()=>{try{const g=JSON.parse(s("#json-content").value);delete g.workspace,Q(),Pt(g)}catch(g){D("JSON 无效："+String(g),"error")}}}catch(h){D(String(h),"error")}},s("#search").onclick=()=>{Mt("搜索积木",'<input id="search-text" placeholder="输入积木文字，如 夹爪"><div class="dialog-actions"><button id="search-go" class="primary">定位积木</button></div>'),s("#search-go").onclick=()=>{const h=J.search(s("#search-text").value);Q(),D(h?`找到 ${h} 个匹配积木，已定位第一个。`:"工作区中没有匹配积木。")}},s("#project-title").onclick=()=>{Mt("重命名工程",`<input id="name-value" value="${n(l.name)}" maxlength="70"><div class="dialog-actions"><button id="name-save" class="primary">保存名称</button></div>`),s("#name-save").onclick=()=>{const h=s("#name-value").value.trim();h&&(l.name=h,s("#project-title").innerHTML=n(h)+c("chevron-down"),St(),Q(),p())}},s("#robot-select").onchange=()=>{const h=s("#robot-select"),g=h.value;if(h.value=t.id,g!==t.id){if(!K()||["running","paused"].includes((r==null?void 0:r.run.status)||"")||(H==null?void 0:H.status)==="rehearsing"){D("请先停止执行或预演，再切换机械臂。");return}if(St(),E){D("当前工程尚未保存，请先下载工程后再切换。","error");return}h.disabled=!0,q({type:"robot_select",robot_id:g})}},s("#theme").onclick=()=>{const h=document.documentElement.dataset.theme!="dark";document.documentElement.dataset.theme=h?"dark":"light",S.setTheme(h),J.setTheme(h),localStorage.setItem("piper-theme",h?"dark":"light")},s("#speed").oninput=()=>{const h=Number(s("#speed").value);s("#speed-value").textContent=h+"%",r&&["running","paused"].includes(r.run.status)?q({type:"speed_override",value:Math.min(1,h/u.settings.speed)}):u&&q({type:"settings",settings:{...u.settings,speed:h}})},s("#scrub").oninput=()=>{if(!w||["running","paused"].includes((r==null?void 0:r.run.status)||""))return;Nt(),A=!0,s("#timeline-tip").textContent="程序轨迹回放 · 仅显示";const h=Number(s("#scrub").value)/1e3*w.duration,g=w.trace.find(M=>M.t>=h)||w.trace.at(-1);g&&(S.setGhost(g.q,g.gripper),J.highlight(g.block),s("#playhead").style.left=h/w.duration*100+"%",s("#time-label").textContent=h.toFixed(1)+" / "+w.duration.toFixed(1)+" s")},s("#replay").onclick=()=>{if(!w){D("完成一次预演后即可回放。");return}const h=s("#scrub");h.value="0",h.dispatchEvent(new Event("input"))},s("#view-options").onclick=()=>{var h;Mt("三维辅助显示",`<div class="view-settings">${[["grid","地面网格（10 cm）",S.grid.visible],["axes","基座坐标轴",S.axes.visible],["tcp",t.id==="midi"?"末端参考坐标轴":"TCP 坐标轴",S.tcpAxes.visible],["trail","末端轨迹尾迹",S.trailEnabled],["whole","保留整段尾迹",S.wholeTrail],["box","工作空间限制盒",(h=S.workspaceBox)==null?void 0:h.visible],["angles","关节角浮标",S.jointLabels.visible]].map(([g,M,L])=>`<label class="check-row"><input data-view-setting="${g}" type="checkbox" ${L?"checked":""}>${M}</label>`).join("")}</div>`),document.querySelectorAll("[data-view-setting]").forEach(g=>g.onchange=()=>{const M=g.checked;switch(g.dataset.viewSetting){case"grid":S.grid.visible=M;break;case"axes":S.axes.visible=M;break;case"tcp":S.tcpAxes.visible=M;break;case"trail":S.trailEnabled=M,M||S.clearTrail();break;case"whole":S.wholeTrail=M;break;case"box":S.workspaceBox&&(S.workspaceBox.visible=M);break;case"angles":S.jointLabels.visible=M;break;case"marks":S.markerGroup.visible=M}})},document.addEventListener("click",h=>{var g,M;(M=(g=h.target)==null?void 0:g.closest)!=null&&M.call(g,"#native-role-open")&&Hr({openDialog:Mt,api:It,robotId:t.id,unlocked:()=>!!(r!=null&&r.motion_unlocked),controlSocket:()=>K()?T:null})}),s("#connection").onclick=()=>{var g,M,L;const h=Ue();Mt("设备与服务",`<div class="device-status">${c("cable")}<h3>${(g=r==null?void 0:r.real)!=null&&g.connected?"已收到 "+n(t.name)+" 实机反馈":"尚未连接真实机械臂"}</h3><p>${u.hardware_requested?"已打开所选机型的 CAN 工位。":"当前使用本地仿真。"}</p><div id="device-protocol"></div><pre>${n(((M=r==null?void 0:r.real)==null?void 0:M.error)||(u.hardware_requested?"等待或查看右栏反馈。":"实机观察可按手册用 ./start.sh --hardware 启动。"))}</pre></div><div class="dialog-actions">${ys(t.id)}<button id="reconnect">重新连接网页服务</button><button id="disable-arm" ${!(r!=null&&r.motion_allowed)||r.mode!=="real"||!((L=r==null?void 0:r.real)!=null&&L.connected)?"disabled":""}>失能机械臂</button></div>`),_a(document.querySelector("#device-protocol"),h),s("#reconnect").onclick=()=>{Q(),T.close()},s("#disable-arm").onclick=()=>Te("扶住机械臂后失能","失能后可能因重力下落。请先扶住机械臂或确认它已可靠支撑。","确认支撑并失能",()=>u1({type:"disable",confirmed:!0}))},s("#import-file").onchange=async h=>{var L;const g=h.target,M=(L=g.files)==null?void 0:L[0];if(M){if(M.size>Pa){D("工程文件超过 16 MiB。","error"),g.value="";return}try{const x=JSON.parse(await M.text());Q(),Pt(x)}catch(x){D("无法打开工程："+String(x),"error")}finally{g.value=""}}};for(const h of["editor","viewer"])s("#"+h+"-max").onclick=()=>{document.body.classList.toggle("maximize-"+h),J.resize(),S.resize()};document.querySelectorAll("[data-resize]").forEach(h=>{h.tabIndex=0,h.setAttribute("role","separator"),h.setAttribute("aria-label","调整栏宽：左右方向键，Enter 恢复"),h.onkeydown=g=>{if(g.key=="Enter"){h.dispatchEvent(new MouseEvent("dblclick"));return}if(["ArrowLeft","ArrowRight"].includes(g.key)){g.preventDefault();const M=h.dataset.resize,x=(M=="editor"?s(".editor-pane"):s(".viewer-pane")).getBoundingClientRect().width/s(".workbench").clientWidth*100+(g.key=="ArrowRight"?2:-2);document.documentElement.style.setProperty("--"+M+"-width",Math.max(23,Math.min(55,x))+"%"),J.resize()}},h.ondblclick=()=>{document.documentElement.style.removeProperty("--editor-width"),document.documentElement.style.removeProperty("--viewer-width"),J.resize()},h.onpointerdown=g=>{const M=h.dataset.resize,L=g.clientX,x=(M=="editor"?s(".editor-pane"):s(".viewer-pane")).getBoundingClientRect().width;h.setPointerCapture(g.pointerId),h.onpointermove=C=>{const B=(x+C.clientX-L)/s(".workbench").clientWidth*100;document.documentElement.style.setProperty("--"+M+"-width",Math.max(23,Math.min(55,B))+"%"),J.resize()},h.onpointerup=()=>h.onpointermove=null}}),window.addEventListener("keydown",h=>{const g=["INPUT","TEXTAREA","SELECT"].includes(h.target.tagName)||h.target.isContentEditable;if(h.key==="Escape"&&s("#dialog").open&&s("#dialog").dataset.onboarding==="1"&&Q(),h.code=="Space"&&!g||h.key=="Escape"){h.preventDefault(),r!=null&&r.estop||Z1();return}if(h.key=="Enter"&&h.target instanceof HTMLInputElement&&h.target.type=="checkbox"){h.preventDefault(),h.target.checked=!h.target.checked,h.target.dispatchEvent(new Event("change",{bubbles:!0}));return}if(h.target.closest("#ai-workspace")){if(h.key==="F5"&&h.shiftKey){h.preventDefault(),q({type:"stop"});return}["F5","F6","F10"].includes(h.key)&&h.preventDefault();return}h.key=="F5"?(h.preventDefault(),h.shiftKey?q({type:"stop"}):je()):h.key=="F6"?(h.preventDefault(),s("#pause").click()):h.key=="F10"?(h.preventDefault(),s("#step").click()):(h.ctrlKey||h.metaKey)&&h.key.toLowerCase()=="k"?(h.preventDefault(),s("#search").click()):!g&&h.key.toLowerCase()=="r"?X1():!g&&!h.ctrlKey&&!h.metaKey&&!h.altKey&&["w","e"].includes(h.key.toLowerCase())&&_1(h.key.toLowerCase()=="w"?"translate":"rotate")},!0),window.addEventListener("piper-run-from",h=>je(!1,h.detail)),window.addEventListener("beforeunload",()=>St()),setInterval(()=>{E&&St()},1e4);let Ee=null;const $1=r1+"-before-ai";try{const h=JSON.parse(localStorage.getItem($1)||"null");(h==null?void 0:h.schema)===1&&(h.robot_id||"piper")===t.id&&Array.isArray(h.program)&&h.poses&&(Ee=h)}catch{}function qe(){return gt&&K()&&(T==null?void 0:T.readyState)===WebSocket.OPEN&&!(r!=null&&r.estop)&&!["running","paused"].includes((r==null?void 0:r.run.status)||"")&&(H==null?void 0:H.status)!=="rehearsing"}function T1(){return JSON.stringify([t.id,v,_,u.settings])}function r0(){const h=ce(Ot());return delete h.workspace,h}function W1(h){if(Array.isArray(h))return h.map(W1);if(!h||typeof h!="object")return h;const g={...h};return typeof g.op=="string"&&delete g.id,g.op==="if"&&g.else===void 0&&(g.else=[]),["repeat","while","for"].includes(g.op)&&g.body===void 0&&(g.body=[]),g.op==="while"&&g.until===void 0&&(g.until=!1),g.op==="wait_until"&&g.timeout===void 0&&(g.timeout=10),["shift","rotate"].includes(g.op)&&g.frame===void 0&&(g.frame="base"),g.op==="rotate"&&g.axis===void 0&&(g.axis="z"),(g.pose_ref||g.op==="linear_pose")&&Array.isArray(g.offset)&&g.offset.every(M=>M===0)&&delete g.offset,Object.fromEntries(Object.keys(g).sort().map(M=>[M,W1(g[M])]))}function y1(h){return JSON.stringify(W1({robot_id:h.robot_id||"piper",...h.robot_id==="piper_x"&&wo(h)?{gripper_effort_unit:fs(h,t.id,Jt())}:{},program:h.program,poses:ce(h).poses,functions:h.functions||{}}))}async function h0(h,g){if(g.aborted)throw new DOMException("已取消应用。","AbortError");if(!qe())throw new Error("控制权或运行状态已变化，请停止后重新生成。");const M=structuredClone(Ot()),L=y1(h),x=T1();let C=!1;const B=()=>{C&&Pt(M)};try{if((r==null?void 0:r.mode)!=="sim"){q({type:"set_mode",mode:"sim"});const X=performance.now()+6e3;for(;(r==null?void 0:r.mode)!=="sim";){if(g.aborted)throw new DOMException("已取消应用。","AbortError");if(!qe()||T1()!==x)throw new Error("切换到仿真前，状态或控制权已变化。");if(performance.now()>X)throw new Error("未能切换到仿真，请核对连接后重试。");await new Promise(Z=>setTimeout(Z,50))}}if(g.aborted)throw new DOMException("已取消应用。","AbortError");if(!qe()||T1()!==x||y1(Ot())!==y1(M))throw new Error("应用前工程或控制权已变化，请重新生成。");if(C=!0,Pt({...h,robot_id:t.id,workspace:void 0}),y1(Ot())!==L)throw new Error("积木转换改变了生成程序，已恢复原工程。");Ee=M;try{localStorage.setItem($1,JSON.stringify(ce(M)))}catch{D("恢复点暂存于本页，刷新前可下载工程保留。")}const U=new Promise((X,Z)=>{const Y=T,vt=qt=>{clearTimeout(mt),Y.removeEventListener("message",xt),Y.removeEventListener("close",dt),g.removeEventListener("abort",rt),qt?Z(qt):X()},xt=qt=>{const zt=JSON.parse(qt.data);zt.type==="error"&&vt(new Error(zt.msg||"仿真未启动。")),zt.type==="run"&&["running","completed"].includes(zt.status)&&vt()},dt=()=>vt(new Error("连接已断开，仿真未启动。")),rt=()=>{T===Y&&K()&&q({type:"stop"}),vt(new DOMException("已取消应用。","AbortError"))},mt=window.setTimeout(()=>vt(new Error("等待仿真启动超时，请核对运行状态。")),2e4);Y.addEventListener("message",xt),Y.addEventListener("close",dt),g.addEventListener("abort",rt,{once:!0})});je(),await U}catch(U){if(g.aborted&&K()){const X=performance.now()+2e3;for(;["running","paused"].includes((r==null?void 0:r.run.status)||"")&&performance.now()<X;)await new Promise(Z=>setTimeout(Z,50))}throw B(),U}}new mk({request:async(h,g,M)=>(await It(h,g===void 0?"GET":"POST",g,M)).json(),getProject:r0,contextToken:T1,available:qe,resizeEditor:()=>J.resize(),notify:D,applyAndSimulate:h0,canRestore:()=>!!Ee,restore:()=>{if(!qe())throw new Error("请先停止执行。");Ee&&(Pt(Ee),Ee=null,localStorage.removeItem($1))}});async function c0(){try{J.limits=u.limits,S.setJointLimits(u.limits),S.tcp=u.settings.tcp_mm.map(x=>x/1e3),S.setWorkspace(u.settings.workspace_min,u.settings.workspace_max);const h=localStorage.getItem("piper-theme")||"light";document.documentElement.dataset.theme=h,S.setTheme(h=="dark"),J.setTheme(h=="dark"),qa();let M=t.id==="piper"?await(await It("/api/examples/01-hello.piper.json")).json():{schema:1,robot_id:t.id,name:"Hello "+t.name,poses:{},program:[{op:"enable"},{op:"speed",value:30},{op:"joint",joint:t.dof,angle:t.home_q[t.dof-1]+5},{op:"joint",joint:t.dof,angle:t.home_q[t.dof-1]}]};const L=localStorage.getItem(r1);if(L)try{M=JSON.parse(L)}catch{D("本机工程格式损坏，已打开初始工程。","error")}gt=!0,Pt(M),B1(),S.angleUnit=Lt,performance.mark("piper-app-ready"),s("#speed").value=String(Math.min(30,u.settings.speed)),s("#speed-value").textContent=s("#speed").value+"%",localStorage.getItem("piper-onboarded")||as()}catch(h){D("初始化失败："+String(h),"error"),s("#connection-text").textContent="初始化失败，请查看日志"}}c0()}Ek().catch(d=>{document.querySelector("#app").textContent="加载机械臂工作区失败："+String(d)});
