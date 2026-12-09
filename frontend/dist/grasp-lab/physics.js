/* Fixed-step Bullet contact exercise, SI units. Runs in a disposable worker. */
'use strict';
(function (scope) {
  const dt = 1 / 240, halfPad = .003, halfCube = .016, liftHeight = .025;
  // Keep the 32 mm cube in Bullet's well-conditioned size range. Public data stays in metres.
  const scale=20, large=a=>a.map(v=>v*scale), small=a=>a.map(v=>v/scale);
  const mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
  const dot = (a,b) => a.reduce((s,v,i)=>s+v*b[i],0);
  const sub = (a,b) => a.map((v,i)=>v-b[i]);
  const xyz = v => [v.x(),v.y(),v.z()];
  const quat = v => [...xyz(v),v.w()];
  const axisY = ([x,y,z,w]) => [2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w)];
  function rotation(a,b,f) {
    const signed = dot(a,b)<0 ? b.map(x=>-x):b;
    const q = mix(a,signed,f), len = Math.hypot(...q);
    return q.map(x=>x/len);
  }
  function bottom(z,[x,y,g,w]) {
    return z-halfCube*(Math.abs(2*(x*g-w*y))+Math.abs(2*(y*g+w*x))+Math.abs(1-2*(x*x+y*y)));
  }
  function simulate(A, lesson) {
    const cfg = new A.btDefaultCollisionConfiguration();
    const dispatch = new A.btCollisionDispatcher(cfg);
    const world = new A.btDiscreteDynamicsWorld(dispatch,new A.btDbvtBroadphase(),new A.btSequentialImpulseConstraintSolver(),cfg);
    const vec = new A.btVector3(0,0,0), rot = new A.btQuaternion(0,0,0,1);
    const transform = new A.btTransform(), identity = [0,0,0,1];
    const vector = a => { vec.setValue(a[0],a[1],a[2]); return vec; };
    const setPose = (p,q) => { transform.setIdentity();transform.setOrigin(vector(large(p)));rot.setValue(q[0],q[1],q[2],q[3]);transform.setRotation(rot);return transform; };
    world.setGravity(vector([0,0,-9.81*scale]));
    world.getSolverInfo().set_m_numIterations(180);
    function box(id, dimensions, mass, p, q, friction, kinematic=false) {
      const shape = new A.btBoxShape(vector(large(dimensions)));shape.setMargin(.00025*scale);
      const motion = new A.btDefaultMotionState(setPose(p,q)), inertia=new A.btVector3(0,0,0);
      if(mass)shape.calculateLocalInertia(mass,inertia);
      const body=new A.btRigidBody(new A.btRigidBodyConstructionInfo(mass,motion,shape,inertia));
      body.setFriction(friction);body.setRestitution(0);body.setUserIndex(id);
      if(kinematic)body.setCollisionFlags(body.getCollisionFlags()|2);
      body.setActivationState(4);
      // Palm is a noncolliding kinematic guide. Fingers cannot collide with one another.
      const group=id===1?1:id===2?2:id===3?4:8;
      const mask=id===1?2|8:id===2?1|8:id===3?0:1|2;
      world.addRigidBody(body,group,mask);
      return body;
    }
    const {scene, samples, commands, checks, duration}=lesson;
    if(!samples.length||duration>120||duration<0)throw Error('物理验证轨迹无效或超过 120 秒。');
    const tableZ=scene.table_z, start=samples[0], midpoint=scene.table_center;
    box(1,[scene.table_size[0]/2,scene.table_size[1]/2,.014],0,[midpoint[0],midpoint[1],tableZ-.014],identity,.68);
    const cube=box(2,[halfCube,halfCube,halfCube],.015,[scene.block[0],scene.block[1],tableZ+halfCube+.0001],scene.block_rot,1.1);
    cube.setDamping(.08,.16);
    const palm=box(3,[.001,.001,.001],0,start.p,start.r,0,true);
    const openMax=scene.max_width_mm/1000, initialWidth=start.width/1000;
    const fingers=[-1,1].map((side,i)=>{
      const pos=start.p.map((v,j)=>v+side*axisY(start.r)[j]*(initialWidth/2+halfPad));
      const body=box(4+i,[.013,halfPad,.009],.045,pos,start.r,1.5);
      const a=new A.btTransform(),b=new A.btTransform();a.setIdentity();b.setIdentity();
      const joint=new A.btGeneric6DofConstraint(palm,body,a,b,true);
      joint.setLinearLowerLimit(vector(large([0,side<0?-(openMax/2+halfPad):halfPad,0])));
      joint.setLinearUpperLimit(vector(large([0,side<0?-halfPad:openMax/2+halfPad,0])));
      joint.setAngularLowerLimit(vector([0,0,0]));joint.setAngularUpperLimit(vector([0,0,0]));
      world.addConstraint(joint,true);
      return body;
    });
    let si=0,ci=0,ki=0, targetWidth=initialWidth,force=scene.max_grip_force_n;
    let heldTime=0,liftTime=0,placeTime=0,everHeld=false,everLifted=false,everPlaced=false,maxClearance=0;
    let lastGrippedTime=-Infinity,releasedAfterLift=false;
    const frames=[],outChecks=[],events=[];
    function fingerContacts(axis) {
      let left=0,right=0,onTable=false;
      for(let i=0;i<dispatch.getNumManifolds();i++) {
        const pair=dispatch.getManifoldByIndexInternal(i);
        const a=A.castObject(pair.getBody0(),A.btCollisionObject).getUserIndex();
        const b=A.castObject(pair.getBody1(),A.btCollisionObject).getUserIndex();
        if(a!==2&&b!==2)continue;
        const other=a===2?b:a, sign=a===2?1:-1;
        for(let j=0;j<pair.getNumContacts();j++){
          const c=pair.getContactPoint(j);
          if(c.getDistance()>.0005*scale||c.getAppliedImpulse()<.000001*scale)continue;
          if(other===1){onTable=true;continue;}
          const n=sign*dot(xyz(c.get_m_normalWorldOnB()),axis);
          if(other===4&&n>.45)left=Math.max(left,c.getAppliedImpulse()/(dt*scale));
          if(other===5&&n<-.45)right=Math.max(right,c.getAppliedImpulse()/(dt*scale));
        }
      }
      return {left,right,onTable};
    }
    const count=Math.ceil((duration+.35)/dt);
    for(let i=0;i<=count;i++){
      const time=i*dt;
      while(si+1<samples.length&&samples[si+1].t<=time+1e-9)si++;
      while(ci<commands.length&&commands[ci].t<=time+1e-9){
        const c=commands[ci++],nextWidth=c.width/1000;
        if(nextWidth>2*halfCube+.006&&targetWidth<=2*halfCube+.006){
          releasedAfterLift=everLifted&&time-lastGrippedTime<=.18;
        }else if(nextWidth<2*halfCube-.001)releasedAfterLift=false;
        targetWidth=nextWidth;
        force=scene.max_grip_force_n*c.effort_fraction;
      }
      const a=samples[si],b=samples[Math.min(samples.length-1,si+1)];
      const f=b.t>a.t?Math.min(1,Math.max(0,(time-a.t)/(b.t-a.t))):0;
      const p=mix(a.p,b.p,f),r=rotation(a.r,b.r,f),axis=axisY(r);
      palm.getMotionState().setWorldTransform(setPose(p,r));
      // Independent sliding fingers: bounded motor force competes with the block
      // via Bullet contacts. The cube is never attached, translated or teleported.
      for(let j=0;j<2;j++){
        const side=j===0?-1:1,pad=fingers[j];
        const y=dot(sub(small(xyz(pad.getWorldTransform().getOrigin())),p),axis);
        const fingerSpeed=dot(small(xyz(pad.getLinearVelocity())),axis);
        const goal=side*(targetWidth/2+halfPad);
        const restoring=160*(goal-y)-1.8*fingerSpeed;
        const cap=(Math.abs(goal)>Math.abs(y))?3.5:force;
        const motor=Math.max(-cap,Math.min(cap,restoring));
        pad.applyCentralForce(vector(axis.map(v=>v*motor*scale)));
      }
      world.stepSimulation(dt,0);
      const c=fingerContacts(axis),ct=cube.getWorldTransform(),cp=small(xyz(ct.getOrigin())),cr=quat(ct.getRotation());
      const clearance=Math.max(0,bottom(cp[2],cr)-tableZ);maxClearance=Math.max(maxClearance,clearance);
      const held=c.left>.015&&c.right>.015;
      heldTime=held?heldTime+dt:0;
      const stableGrip=heldTime>=.055;
      if(stableGrip)lastGrippedTime=time;
      const lifting=held&&!c.onTable&&clearance>=liftHeight;
      liftTime=lifting?liftTime+dt:0;
      // The entire projected cube must fit into the marked goal square.
      const delta=sub(cp,scene.goal),[rx,ry,rz,rw]=cr;
      const extentX=halfCube*(Math.abs(1-2*(ry*ry+rz*rz))+Math.abs(2*(rx*ry-rz*rw))+Math.abs(2*(rx*rz+ry*rw)));
      const extentY=halfCube*(Math.abs(2*(rx*ry+rz*rw))+Math.abs(1-2*(rx*rx+rz*rz))+Math.abs(2*(ry*rz-rx*rw)));
      const parked=releasedAfterLift&&targetWidth>2*halfCube+.006&&c.onTable&&!c.left&&!c.right&&Math.abs(delta[0])+extentX<scene.goal_half&&Math.abs(delta[1])+extentY<scene.goal_half&&Math.hypot(...small(xyz(cube.getLinearVelocity())))<.025;
      placeTime=parked?placeTime+dt:0;
      const lifted=liftTime>=.055,placed=placeTime>=.10;
      if(stableGrip&&!everHeld){everHeld=true;events.push({t:time,kind:'held'});}
      if(lifted&&!everLifted){everLifted=true;events.push({t:time,kind:'lifted'});}
      if(placed&&!everPlaced){everPlaced=true;events.push({t:time,kind:'placed'});}
      const widths=fingers.map(pad=>dot(sub(small(xyz(pad.getWorldTransform().getOrigin())),p),axis));
      const width=Math.max(0,Math.min(openMax,widths[1]-widths[0]-2*halfPad))*1000;
      if(i%8===0||i===count)frames.push({t:time,q:mix(a.q,b.q,f),width,p:cp,r:cr,clearance_mm:1000*clearance,left_n:c.left,right_n:c.right,held:stableGrip,lifted,placed,on_table:c.onTable});
      while(ki<checks.length&&checks[ki].t<=time+1e-9){
        const check=checks[ki++],pass={held:stableGrip,lifted,placed}[check.kind]===true;
        outChecks.push({...check,pass,width_mm:width,clearance_mm:1000*clearance});
      }
    }
    const final=frames[frames.length-1];
    return {frames,checks:outChecks,events,held:everHeld,lifted:everLifted,placed:final.placed,
            max_clearance_mm:1000*maxClearance,pass:everHeld&&everLifted&&final.placed&&outChecks.every(x=>x.pass)};
  }
  scope.PiperGraspPhysics={simulate};
})(globalThis);
