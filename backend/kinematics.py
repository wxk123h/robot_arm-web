"""URDF FK, analytic geometric Jacobian and bounded DLS IK. Public units: deg/mm."""
import time,warnings
from xml.etree import ElementTree as ET
import numpy as np
from scipy.spatial.transform import Rotation as R
from scipy.optimize import least_squares
from .config import ROOT
from .safety import ProgramError, finite, software_joint_limits

DRAG_IK_BUDGET = .030
RELEASE_IK_BUDGET = .100
WARM_IK_BUDGET = .008
# These bounds belong to virtual editing only. Physical motion has separate
# trajectory, servo, workspace and joint-limit checks.
TEACHING_MAX_JOINT_STEP_DEG = 6.
TEACHING_POSITION_STEP_M = .008
TEACHING_ROTATION_STEP_RAD = np.deg2rad(4.)
TEACHING_RATE_DEG_S = 150.

def pose_delta(start, goal):
    translation = goal[:3, 3] - start[:3, 3]
    rotation = R.from_matrix(goal[:3, :3] @ start[:3, :3].T).as_rotvec()
    return translation, rotation


def cartesian_drag_step(kin, safety, q, xyz, orientation, anchor, constraint, *, measured, lead_limit):
    """Advance the command while bounding its distance from fresh feedback."""
    current, origins, axes, _ = kin.chain(q)
    goal = current.copy()
    goal[:3, 3] = anchor[:3, 3] if constraint == 'rotate' else xyz
    if constraint != 'position':
        goal[:3, :3] = orientation if constraint == 'rotate' else anchor[:3, :3]
    options = safety.settings
    low = np.array(options.workspace_min, dtype=float) / 1000
    high = np.asarray(options.workspace_max) / 1000
    low[2] = max(low[2], options.table_z / 1000)
    goal[:3, 3] = np.clip(goal[:3, 3], low, high)
    weight = .18 if constraint == 'rotate' else .5

    def error(pose):
        translation, rotation = pose_delta(pose, goal)
        return translation if constraint == 'position' else np.r_[translation, weight * rotation]

    residual = error(current)
    position_error = float(np.linalg.norm(residual[:3]))
    rotation_error = float(np.rad2deg(np.linalg.norm(residual[3:]) / weight))
    reached = position_error <= .0005 and rotation_error <= .1
    if reached:
        feedback_error = error(kin.fk(measured))
        feedback_reached = (np.linalg.norm(feedback_error[:3]) <= .0005
                            and np.linalg.norm(feedback_error[3:]) <= weight * np.deg2rad(.1))
        return q, bool(feedback_reached)
    jacobian = np.cross(axes, current[:3, 3] - origins).T
    if constraint != 'position':
        jacobian = np.vstack((jacobian, weight * axes.T))
    gram = jacobian @ jacobian.T
    mean = max(np.trace(gram) / len(gram), 1e-12)
    rank = np.sqrt(max(0., np.linalg.det(gram / mean)))
    singular = float(np.clip(1 - rank / (.08 if constraint == 'position' else .004), 0, 1))
    damping = (.018 + .057 * singular**2 if constraint == 'position' else .0015 + .018 * singular**2)
    correction = residual.copy()
    correction[:3] *= min(1., .012 / max(position_error, 1e-12))
    if constraint != 'position':
        correction[3:] *= min(1., .07 / max(np.deg2rad(rotation_error), 1e-12))
    delta = np.rad2deg(jacobian.T @ np.linalg.solve(gram + damping**2 * np.eye(len(gram)), correction))
    delta *= min(1., lead_limit / max(1e-12, np.max(np.abs(delta))))
    for fraction in (1., .5, .25, .125, .0625):
        candidate = np.clip(q + delta * fraction, safety.lower, safety.upper)
        if np.max(np.abs(candidate - measured)) > lead_limit:
            continue
        pose = kin.fk(candidate)
        next_error = error(pose)
        if np.dot(next_error, next_error) >= np.dot(residual, residual):
            continue
        if constraint == 'rotate' and np.linalg.norm(next_error[:3]) > max(.001, position_error) + 1e-8:
            continue
        if constraint == 'locked' and np.rad2deg(np.linalg.norm(next_error[3:]) / weight) > max(.1, rotation_error) + 1e-6:
            continue
        try:
            for t in (.25, .5, .75, 1.):
                safety.joints(measured + t * (candidate - measured))
        except ProgramError:
            continue
        return candidate, False
    return q, False

def teaching_joint_window(start_pose, target):
    translation, rotation = pose_delta(start_pose, target)
    # A millimetre of mouse motion or half a degree of TCP rotation must not
    # select a joint solution several tens of degrees away at a wrist singularity.
    return min(TEACHING_MAX_JOINT_STEP_DEG,
               .65 + 2.5 * np.linalg.norm(translation) * 1000
               + 5.0 * np.rad2deg(np.linalg.norm(rotation)))

def teaching_waypoint(start, goal):
    translation, rotation = pose_delta(start, goal)
    divisions = max(np.linalg.norm(translation) / TEACHING_POSITION_STEP_M,
                    np.linalg.norm(rotation) / TEACHING_ROTATION_STEP_RAD)
    if divisions <= 1:
        return goal, True
    waypoint = start.copy()
    waypoint[:3, 3] += translation / divisions
    waypoint[:3, :3] = R.from_rotvec(rotation / divisions).as_matrix() @ start[:3, :3]
    return waypoint, False

def transform(xyz=(0,0,0),rpy=(0,0,0)):
    t=np.eye(4);t[:3,:3]=R.from_euler('xyz',rpy).as_matrix();t[:3,3]=xyz;return t

class Kinematics:
    def __init__(self,tcp_mm=None,urdf=None,robot_id='piper'):
        from .models import robot_profile
        self.profile=robot_profile(robot_id);self.dof=self.profile['dof'];self.robot_id=robot_id
        tcp_mm=self.profile['tcp_mm'] if tcp_mm is None else tcp_mm
        path=urdf or ROOT/'frontend/public'/self.profile['urdf'].lstrip('/')
        root=ET.parse(path).getroot();self.origins=[];self.axes=[];self.lower=[];self.upper=[]
        for name in self.profile['joint_names']:
            j=root.find(f"joint[@name='{name}']")
            origin=j.find('origin');limit=j.find('limit')
            self.origins.append(transform([float(x) for x in origin.get('xyz','0 0 0').split()],[float(x) for x in origin.get('rpy','0 0 0').split()]))
            self.axes.append(np.array([float(x) for x in j.find('axis').get('xyz').split()]))
            self.lower.append(np.rad2deg(float(limit.get('lower'))));self.upper.append(np.rad2deg(float(limit.get('upper'))))
        self.origins=np.asarray(self.origins);self.axes=np.asarray(self.axes)
        self.lower=np.array(self.lower);self.upper=np.array(self.upper)
        self.tcp=transform(np.array(tcp_mm)/1000,np.deg2rad(self.profile['tcp_rpy_deg']))
    def workspace_envelope(self, margin_mm=30.):
        """Conservative TCP bounds for every joint configuration (mm)."""
        pivot_mm = self.origins[0, :3, 3] * 1000
        offsets = self.origins[1:, :3, 3]
        # Joint rotations preserve segment lengths, so the triangle inequality
        # covers all joint angles and any configured flange-to-TCP offset.
        radius_mm = (np.linalg.norm(offsets, axis=1).sum() + np.linalg.norm(self.tcp[:3, 3])) * 1000
        span_mm = radius_mm + margin_mm
        lower = 10 * np.floor((pivot_mm - span_mm) / 10)
        upper = 10 * np.ceil((pivot_mm + span_mm) / 10)
        return lower.tolist(), upper.tolist()
    def chain(self,q):
        # Apply the joint rotations in a single SciPy call. Each link's
        # own joint axis is invariant under that rotation, so its world axis
        # can be read from the resulting link frame.
        local = self.origins.copy()
        rotations = R.from_rotvec(self.axes * np.deg2rad(q)[:, None]).as_matrix()
        local[:, :3, :3] = self.origins[:, :3, :3] @ rotations
        links = np.empty_like(local)
        links[0] = local[0]
        for index in range(1, self.dof):
            links[index] = links[index - 1] @ local[index]
        axes = (links[:, :3, :3] @ self.axes[:, :, None])[:, :, 0]
        return links[-1] @ self.tcp, links[:, :3, 3], axes, links
    def fk(self,q):
        return self.chain(finite(q,self.dof))[0]
    def pose(self,q,*,include_quat=False):
        t=self.fk(q)
        rotation=R.from_matrix(t[:3,:3])
        with warnings.catch_warnings():
            warnings.simplefilter('ignore');angles=rotation.as_euler('xyz',degrees=True)
        pose=np.r_[t[:3,3]*1000,angles].tolist()
        return (pose,rotation.as_quat(canonical=True).tolist()) if include_quat else pose
    def ik(self,target,seed,margin=0,multi=True,cancelled=None,deadline=None,robust=False,
           phase='release',superseded=None):
        if robust:return self._virtual_ik(target,seed,margin,cancelled,deadline,phase,superseded)
        target=np.asarray(target);seed=finite(seed,self.dof)
        if target.shape!=(4,4) or not np.isfinite(target).all():raise ProgramError('INVALID_POSE','末端目标无效。')
        lo,hi=software_joint_limits(self.lower,self.upper)
        lo+=margin;hi-=margin
        guesses=[seed]
        if multi:guesses += self.fallback_guesses(seed,lo,hi)
        best=1e9
        for guess in guesses:
            q=np.clip(guess,lo,hi)
            for _ in range(110):
                if cancelled is not None and cancelled():raise ProgramError('IK_CANCELLED','目标求解已取消。')
                if deadline is not None and time.perf_counter()>deadline:raise ProgramError('IK_TIMEOUT','目标求解超过计算预算，请缩短移动距离。')
                t,origins,axes,_=self.chain(q)
                ep=target[:3,3]-t[:3,3];er=R.from_matrix(target[:3,:3]@t[:3,:3].T).as_rotvec()
                score=np.linalg.norm(ep)+.18*np.linalg.norm(er);best=min(best,score)
                if np.linalg.norm(ep)<0.00015 and np.linalg.norm(er)<0.001:
                    return q
                j=np.column_stack((np.cross(axes,t[:3,3]-origins),.18*axes)).T
                error=np.r_[ep,.18*er]
                damping=.002+min(.02,score*.03)
                dq=j.T@np.linalg.solve(j@j.T+damping*damping*np.eye(6),error)
                dq=np.clip(dq,-.18,.18)
                q=np.clip(q+np.rad2deg(dq),lo,hi)
        error=ProgramError('IK_UNREACHABLE',f'末端目标不可达或接近限位（求解残差 {best*1000:.1f} mm 等效值）。请缩短移动距离或改变姿态。')
        error.target=(target[:3,3]*1000).tolist();raise error

    def fallback_guesses(self,seed,lo,hi):
        if self.robot_id!='piper':
            return [(lo+hi)/2,np.array(self.profile['home_q'],dtype=float),np.array(self.profile['rest_q'],dtype=float)]
        return [(lo+hi)/2,np.array([seed[0],45,-80,0,35,0]),np.array([seed[0],100,-100,0,20,0])]

    def elbow_geometry(self,q):
        if self.dof!=7:raise ProgramError('ELBOW_MODEL','此型号没有七轴冗余肘部手柄。')
        _,_,_,links=self.chain(finite(q,self.dof))
        shoulder,elbow,wrist=links[0,:3,3],links[3,:3,3],links[4,:3,3]
        axis=wrist-shoulder;length=np.linalg.norm(axis)
        if length<1e-6:raise ProgramError('ELBOW_SINGULAR','肩腕轴退化，请先调整姿态。')
        axis=axis/length;reference=np.array([0.,0.,1.])
        if abs(np.dot(axis,reference))>.95:reference=np.array([1.,0.,0.])
        u=reference-axis*np.dot(axis,reference);u/=np.linalg.norm(u);v=np.cross(axis,u)
        center=shoulder+axis*np.dot(elbow-shoulder,axis);offset=elbow-center;radius=np.linalg.norm(offset)
        if radius<.005:raise ProgramError('ELBOW_SINGULAR','手臂接近伸直，肘部冗余手柄暂不可用。')
        angle=np.rad2deg(np.arctan2(np.dot(offset,v),np.dot(offset,u)))
        return {'angle':float(angle),'xyz':(elbow*1000).tolist(),'center':(center*1000).tolist(),'axis':axis.tolist(),
                'u':u.tolist(),'v':v.tolist(),'radius':float(radius*1000)}

    def elbow_ik(self,target,seed,angle,margin=0,cancelled=None,deadline=None,joint_window=None):
        seed=finite(seed,self.dof);angle=float(finite([angle],1)[0]);geometry=self.elbow_geometry(seed)
        desired=np.array(geometry['center'])/1000+geometry['radius']/1000*(
            np.array(geometry['u'])*np.cos(np.deg2rad(angle))+np.array(geometry['v'])*np.sin(np.deg2rad(angle)))
        lower,upper=software_joint_limits(self.lower,self.upper)
        lo,hi=np.deg2rad(lower+margin),np.deg2rad(upper-margin)
        if joint_window is not None:
            lo=np.maximum(lo,np.deg2rad(seed-joint_window));hi=np.minimum(hi,np.deg2rad(seed+joint_window))
            if np.any(lo>=hi):raise ProgramError('ELBOW_UNREACHABLE','此肘部位置超出连续关节范围。')
        deadline=time.perf_counter()+.15 if deadline is None else deadline
        def residual(radians):
            if cancelled and cancelled():raise ProgramError('IK_CANCELLED','目标求解已取消。')
            if time.perf_counter()>deadline:raise ProgramError('IK_TIMEOUT','肘部求解超过计算预算，请减小调整幅度。')
            actual,_,_,links=self.chain(np.rad2deg(radians))
            return np.r_[target[:3,3]-actual[:3,3],.18*R.from_matrix(target[:3,:3]@actual[:3,:3].T).as_rotvec(),desired-links[3,:3,3]]
        result=least_squares(residual,np.clip(np.deg2rad(seed),lo,hi),bounds=(lo,hi),max_nfev=65,ftol=1e-10,xtol=1e-10,gtol=1e-10)
        error=residual(result.x)
        if np.linalg.norm(error[:3])>.00015 or np.linalg.norm(error[3:6])/.18>.001 or np.linalg.norm(error[6:])>.0007:
            raise ProgramError('ELBOW_UNREACHABLE','此肘部位置受限；请缩小调整幅度。')
        return np.rad2deg(result.x)

    def _virtual_ik(self,target,seed,margin,cancelled,deadline,phase,superseded):
        """Find a verified local solution in a box centred on the last accepted q.

        The box is deliberately the same on drag and release. Even a perfect
        Cartesian solution outside it is a different choice of arm posture.
        """
        target=np.asarray(target,dtype=float);seed=finite(seed,self.dof)
        if target.shape!=(4,4) or not np.isfinite(target).all():
            raise ProgramError('INVALID_POSE','末端目标无效。')
        if phase not in ('drag','release'):
            raise ProgramError('TARGET_PHASE','目标阶段必须是 drag 或 release。')
        started=time.perf_counter()
        if deadline is None:
            deadline=started+(DRAG_IK_BUDGET if phase=='drag' else RELEASE_IK_BUDGET)

        def check(refining=False):
            if cancelled is not None and cancelled():
                raise ProgramError('IK_CANCELLED','目标求解已取消。')
            if refining and superseded is not None and superseded():
                raise ProgramError('IK_SUPERSEDED','已有更新的目标。')
            if time.perf_counter()>deadline:
                raise ProgramError('IK_TIMEOUT','局部求解超时，已保留最近的关节姿态。')

        check()
        window=teaching_joint_window(self.fk(seed),target)
        limit_lower,limit_upper=software_joint_limits(self.lower,self.upper)
        seed=np.clip(seed,limit_lower,limit_upper)
        # An optional numerical inset keeps the seed admissible at the limits.
        lower=np.maximum(np.minimum(limit_lower+margin,seed),seed-window)
        upper=np.minimum(np.maximum(limit_upper-margin,seed),seed+window)
        weight=.18
        def residual_jac(q):
            current,origins,axes,_=self.chain(q)
            ep,er=pose_delta(current,target)
            jac=np.column_stack((np.cross(axes,current[:3,3]-origins),weight*axes)).T
            return np.r_[ep,weight*er],jac
        def reached(err):
            return np.linalg.norm(err[:3]) < .00015 and np.linalg.norm(err[3:]) < weight*.001
        def success(q):
            check()
            return q.copy()

        # A few damped least-squares iterations usually suffice for a drag
        # frame. All iterates stay inside the trust region of the previous q.
        q=seed.copy()
        err,jac=residual_jac(q)
        for _ in range(12):
            check()
            if reached(err):return success(q)
            if time.perf_counter()-started>=WARM_IK_BUDGET:break
            dq=jac.T@np.linalg.solve(jac@jac.T+.002**2*np.eye(6),err)
            next_q=np.clip(q+np.rad2deg(dq),lower,upper)
            next_err,next_jac=residual_jac(next_q)
            if np.dot(next_err,next_err)>=np.dot(err,err)-1e-15:break
            q,err,jac=next_q,next_err,next_jac
        if reached(err):return success(q)

        # Joint limits can require an active-set solver. Refine in the same box.
        # The tiny displacement cost selects a nearby posture for redundant NERO.
        def residual(radians):
            check(refining=True)
            ep,er=pose_delta(self.fk(np.rad2deg(radians)),target)
            return np.r_[ep,weight*er,.0002*(radians-np.deg2rad(seed))]
        fit=least_squares(residual,np.deg2rad(q),bounds=(np.deg2rad(lower),np.deg2rad(upper)),
                          max_nfev=24,ftol=1e-9,xtol=1e-9,gtol=1e-9)
        q=np.rad2deg(fit.x)
        if reached(residual_jac(q)[0]):return success(q)
        raise ProgramError('IK_CONTINUITY','附近没有满足当前末端位姿的连续关节解，已保留最近姿态。可沿原路退回，或先用关节手柄调整腕部姿态。')
