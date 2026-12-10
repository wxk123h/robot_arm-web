import numpy as np
from scipy.spatial.transform import Rotation as R, Slerp
from .safety import ProgramError,finite

DT=.02

class Planner:
    def __init__(self,kin,safety,*,model_zero=False):
        self.kin,self.safety=kin,safety
        self.model_zero=model_zero

    def zero_goal(self,start,*,exact):
        zero=np.asarray(self.kin.profile['zero_q'],dtype=float)
        if exact:
            return zero
        safe=np.clip(zero,self.safety.lower,self.safety.upper)
        # Keep a measured joint already closer to zero than its safety margin.
        return np.where(np.abs(np.asarray(start)-zero)<np.abs(safe-zero), start, safe)

    def zero(self,start,speed,*,geometry=False):
        if self.model_zero and not geometry:
            return self.simulation_zero(start,speed)
        goal=self.zero_goal(start,exact=False)
        held=np.flatnonzero(np.abs(goal-start)<1e-7).tolist()
        return self.joint(start,goal,speed,held_axes=held,geometry=geometry)
    def joint(self,start,target,speed=30,held_axes=(),*,geometry=False):
        start=self.safety.feedback(start)
        target=self.safety.partial_joints(target,start,held_axes) if held_axes else self.safety.joints(target)
        if geometry:
            self.check_joint_path(start,target)
            return np.array([start,target])
        qs=self._joint_samples(start,target,speed)
        for q in qs:self.safety.path_sample(q,start)
        return qs

    def check_joint_path(self,start,target):
        divisions=max(1,int(np.ceil(np.max(np.abs(target-start)))))
        for u in np.linspace(0.,1.,divisions+1)[1:]:
            self.safety.joints(start+u*(target-start))

    def simulation_zero(self,start,speed):
        start=self.safety.feedback(start)
        goal=self.safety.feedback(self.kin.profile['zero_q'])
        qs=self._joint_samples(start,goal,speed)
        for q in qs:self.safety.feedback(q)
        return qs

    def _joint_samples(self,start,target,speed):
        if not np.isfinite(speed) or not .1<=speed<=100: raise ProgramError('SPEED_LIMIT','合成速度需在 0.1%～100% 之间。')
        d=float(np.max(np.abs(target-start)));cfg=self.safety.settings
        # Quintic smoothstep has max |s'|=1.875, max |s''|=5.774.
        duration=max(.12,1.875*d/(cfg.max_velocity*speed/100),np.sqrt(5.774*d/(cfg.acceleration*.5)))
        if duration>cfg.max_runtime:raise ProgramError('RUNTIME_LIMIT','单段运动预计超过总时长上限，请提高速度或缩短距离。')
        n=int(np.ceil(duration/DT));u=np.linspace(0,1,n+1);s=10*u**3-15*u**4+6*u**5
        return start+(target-start)*s[:,None]
    def linear(self,start,target,speed=30,*,geometry=False):
        start=self.safety.feedback(start);t0=self.kin.fk(start)
        length=np.linalg.norm(target[:3,3]-t0[:3,3])
        angle=np.linalg.norm(R.from_matrix(target[:3,:3]@t0[:3,:3].T).as_rotvec())
        n=max(1,int(np.ceil(max(length/.005,angle/np.deg2rad(2)))))
        if n>500:raise ProgramError('PATH_TOO_LONG','直线运动过长，请拆分目标。')
        rotations=Slerp([0,1],R.from_matrix([t0[:3,:3],target[:3,:3]]))
        waypoints=[np.asarray(start)];q=start
        for u in np.linspace(0,1,n+1)[1:]:
            t=np.eye(4);t[:3,3]=(1-u)*t0[:3,3]+u*target[:3,3];t[:3,:3]=rotations(u).as_matrix()
            try:qnext=self.kin.ik(t,q,multi=False);self.safety.joints(qnext)
            except ProgramError as e:e.segment_start=(self.kin.fk(q)[:3,3]*1000).tolist();e.target=(t[:3,3]*1000).tolist();raise
            if np.max(np.abs(qnext-q))>12: raise ProgramError('IK_JUMP','直线经过奇异位形，关节解跳变超过 12°。请调整路径。')
            waypoints.append(qnext);q=qnext
        if geometry:
            for a,b in zip(waypoints,waypoints[1:]):self.joint(a,b,geometry=True)
            return np.asarray(waypoints)
        return self.time_linear_path(waypoints,speed)

    def time_linear_path(self,waypoints,speed):
        # Retiming a piecewise IK path conservatively, with stopped endpoints at each 5mm knot.
        # This preserves straight-line knots and verified bounds; continuity is C2 at knots.
        out=[np.array(waypoints[:1])]
        for a,b in zip(waypoints,waypoints[1:]):out.append(self.joint(a,b,speed)[1:])
        return np.concatenate(out)
