import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.spatial.transform import Rotation as R, Slerp
from .safety import ProgramError,finite

DT=.02
SIM_MOTION_RATE=40
SIM_MIN_MOTION_TICKS=8


def simulation_motion_samples(points):
    """Play an already planned motion on the faster Blockly simulation timeline."""
    intervals=len(points)-1
    ticks=max(SIM_MIN_MOTION_TICKS,int(np.ceil(intervals/SIM_MOTION_RATE)))
    if ticks>=intervals:
        return points
    positions=np.linspace(0,intervals,ticks+1)
    left=positions.astype(int)
    right=np.minimum(left+1,intervals)
    fraction=(positions-left)[:,None]
    return points[left]*(1-fraction)+points[right]*fraction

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
    def linear(self,start,target,speed=30,*,geometry=False,ik_margin=0):
        start=self.safety.feedback(start);t0=self.kin.fk(start)
        length=np.linalg.norm(target[:3,3]-t0[:3,3])
        angle=np.linalg.norm(R.from_matrix(target[:3,:3]@t0[:3,:3].T).as_rotvec())
        n=max(1,int(np.ceil(max(length/.005,angle/np.deg2rad(2)))))
        if n>500:raise ProgramError('PATH_TOO_LONG','直线运动过长，请拆分目标。')
        rotations=Slerp([0,1],R.from_matrix([t0[:3,:3],target[:3,:3]]))
        waypoints=[np.asarray(start)];q=start
        for u in np.linspace(0,1,n+1)[1:]:
            t=np.eye(4);t[:3,3]=(1-u)*t0[:3,3]+u*target[:3,3];t[:3,:3]=rotations(u).as_matrix()
            try:qnext=self.kin.ik(t,q,multi=False,margin=ik_margin);self.safety.joints(qnext)
            except ProgramError as e:e.segment_start=(self.kin.fk(q)[:3,3]*1000).tolist();e.target=(t[:3,3]*1000).tolist();raise
            if np.max(np.abs(qnext-q))>12: raise ProgramError('IK_JUMP','直线经过奇异位形，关节解跳变超过 12°。请调整路径。')
            waypoints.append(qnext);q=qnext
        if geometry:
            for a,b in zip(waypoints,waypoints[1:]):self.joint(a,b,geometry=True)
            return np.asarray(waypoints)
        return self.time_linear_path(waypoints,speed)

    def linear_intent(self,start,target,speed,*,tool_z=None,geometry=False,joint_space=False):
        """Resolve a Cartesian endpoint, then plan in the requested space."""
        self.safety.workspace(target[:3,3]*1000)
        rotations=(R.from_matrix(target[:3,:3]),)
        if tool_z is not None:
            z=finite(tool_z,3)
            norm=np.linalg.norm(z)
            if norm<1e-9:raise ProgramError('INVALID_POSE','工具方向不能为零。')
            z=z/norm
            reference=target[:3,0]
            x=reference-z*np.dot(reference,z)
            if np.linalg.norm(x)<1e-8:
                reference=np.eye(3)[np.argmin(np.abs(z))]
                x=reference-z*np.dot(reference,z)
            x=x/np.linalg.norm(x)
            origin=R.from_matrix(np.column_stack((x,np.cross(z,x),z)))
            # Try the spin nearest the starting tool X first, then the other angles.
            angles=np.deg2rad([0,30,-30,60,-60,90,-90,120,-120,150,-150,180])
            rotations=R.from_rotvec(angles[:,None]*z)*origin
        path_error=None
        for rotation in rotations:
            pose=target.copy()
            pose[:3,:3]=rotation.as_matrix()
            try:
                goal=self.safety.joints(self.kin.ik(pose,start))
            except ProgramError as error:
                if error.code not in ('IK_UNREACHABLE','JOINT_LIMIT','WORKSPACE_LIMIT'):raise
                continue
            try:
                if joint_space:
                    return self.joint(start,goal,speed,geometry=geometry)
                path=self.linear(start,pose,speed,geometry=True)
            except ProgramError as error:
                if error.code not in ('IK_JUMP','IK_UNREACHABLE','JOINT_LIMIT','WORKSPACE_LIMIT'):raise
                if path_error is None:path_error=error
                continue
            return path if geometry else self.time_linear_path(path,speed)
        if path_error and joint_space:raise path_error
        if path_error:
            raise ProgramError(path_error.code,'终点找到关节解，但当前直线路径未通过校验。'+path_error.msg)
        xyz=', '.join(f'{value*1000:g}' for value in target[:3,3])
        raise ProgramError('IK_ENDPOINT',f'基座目标 ({xyz}) mm 在指定朝向下未找到满足关节限位的终点解。')

    def time_linear_path(self,waypoints,speed):
        if not np.isfinite(speed) or not .1<=speed<=100:
            raise ProgramError('SPEED_LIMIT','合成速度需在 0.1%～100% 之间。')
        points=np.asarray(waypoints)
        spans=np.max(np.abs(np.diff(points,axis=0)),axis=1)
        distinct=spans>1e-9
        if not distinct.any():
            return self.joint(points[0],points[-1],speed)
        points=points[np.r_[True,distinct]]
        distance=np.r_[0.,np.cumsum(spans[distinct])]
        curve=PchipInterpolator(distance,points,axis=0)
        intervals=np.diff(distance)[:,None]

        # Bound the spline's tangent by its quadratic Bezier control points.
        tangent=curve(distance,1)
        secant=np.diff(points,axis=0)/intervals
        slope=max(np.abs(tangent).max(),np.abs(3*secant-tangent[:-1]-tangent[1:]).max())
        curvature=max(np.abs(2*curve.c[1]).max(),np.abs(2*curve.c[1]+6*curve.c[0]*intervals).max())
        cfg=self.safety.settings
        joint_acceleration=cfg.acceleration*.5
        path_speed=cfg.max_velocity*speed/100/slope
        if curvature>0:
            path_speed=min(path_speed,np.sqrt(joint_acceleration/(2*curvature)))
        acceleration=(joint_acceleration-curvature*path_speed**2)/slope
        peak=min(path_speed,np.sqrt(distance[-1]*acceleration))
        ramp=peak/acceleration
        cruise=max(0.,distance[-1]/peak-ramp)
        duration=2*ramp+cruise
        if duration>cfg.max_runtime:
            raise ProgramError('RUNTIME_LIMIT','直线运动预计超过总时长上限。')
        count=int(np.ceil(max(.12,duration)/DT))
        t=np.linspace(0.,duration,count+1)
        moving=np.maximum(t-ramp,0.)
        path=peak*moving+.5*acceleration*(np.minimum(t,ramp)**2-np.maximum(moving-cruise,0.)**2)
        qs=curve(np.clip(path,0.,distance[-1]))
        qs[-1]=waypoints[-1]
        try:
            for q in qs:self.safety.joints(q)
        except ProgramError:
            # Keep the original IK segments if spline samples cross a limit.
            return np.concatenate([points[:1],*(self.joint(a,b,speed)[1:]
                                                for a,b in zip(waypoints,waypoints[1:]))])
        return qs
