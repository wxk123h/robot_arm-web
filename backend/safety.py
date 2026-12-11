import numpy as np

JOINT_LIMIT_PADDING_DEG = 2.0
JOINT_LIMIT_EPSILON_DEG = 1e-5
SDK_SPEED_MAX = 50


def software_joint_limits(lower, upper):
    return lower - JOINT_LIMIT_PADDING_DEG, upper + JOINT_LIMIT_PADDING_DEG


def sdk_joint_limits(lower, upper):
    return {f'joint{index}': [float(low), float(high)]
            for index, (low, high) in enumerate(zip(np.deg2rad(lower), np.deg2rad(upper)), 1)}

class ProgramError(Exception):
    def __init__(self, code, msg, block=None):
        super().__init__(msg)
        self.code,self.msg,self.block=code,msg,block
    def payload(self):
        return {'type':'error','code':self.code,'msg':self.msg,'block':self.block,**({'target':self.target} if hasattr(self,'target') else {}),**({'segment_start':self.segment_start} if hasattr(self,'segment_start') else {})}

def finite(values, length=None):
    try:
        a=np.asarray(values,dtype=float)
        if a.ndim!=1 or (length is not None and len(a)!=length) or not np.isfinite(a).all():
            raise ValueError()
        return a
    except (ValueError,TypeError,OverflowError):
        raise ProgramError('INVALID_NUMBER','请输入数量正确的有限数值。')


def sdk_speed_percent(value):
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not 1<=value<=100:
        raise ProgramError('SPEED_LIMIT','速度需要填写 1%～100% 的数值，真机最高使用 50%。')
    return min(SDK_SPEED_MAX, round(value))


class Safety:
    def __init__(self, kin, settings):
        self.kin,self.settings=kin,settings
        self.lower,self.upper=software_joint_limits(kin.lower,kin.upper)
    def _check(self,q,lower,upper):
        q=finite(q,self.kin.dof)
        bad=np.where((q<lower-JOINT_LIMIT_EPSILON_DEG)|(q>upper+JOINT_LIMIT_EPSILON_DEG))[0]
        if len(bad):
            j=int(bad[0]);raise ProgramError('JOINT_LIMIT',f'J{j+1} 目标 {q[j]:.1f}° 超出范围 {lower[j]:.1f}°～{upper[j]:.1f}°。请修改姿态。')
        self.workspace(self.kin.fk(q)[:3,3]*1000)
        return q
    def workspace(self,xyz):
        lo=np.array(self.settings.workspace_min);hi=np.array(self.settings.workspace_max);lo[2]=max(lo[2],self.settings.table_z)
        if np.any(xyz<lo) or np.any(xyz>hi):
            raise ProgramError('WORKSPACE_LIMIT',f'TCP {np.round(xyz,1).tolist()} mm 超出工作空间或低于桌面。请调整目标。')
    def joints(self,q):
        return self._check(q,self.lower,self.upper)
    def partial_joints(self,q,start,held_axes):
        q=finite(q,self.kin.dof);start=self.feedback(start)
        lower,upper=self.lower.copy(),self.upper.copy()
        for index in held_axes:
            if abs(q[index]-start[index])>1e-7:raise ProgramError('JOINT_LIMIT','未选中的关节不能改变。')
            lower[index]=min(lower[index],start[index]);upper[index]=max(upper[index],start[index])
        return self._check(q,lower,upper)
    def feedback(self,q):
        return self.joints(q)
    def path_sample(self,q,start):
        self.feedback(start)
        return self.joints(q)
    def gripper_width_limits(self):
        profile=self.kin.profile
        low,high=profile.get('gripper_command_limits',(0,profile['gripper_max']))
        return low,min(high,self.settings.gripper_max)
    def gripper_feedback(self,width):
        value=finite([width],1)[0]
        if not 0<=value<=self.kin.profile['gripper_max']:
            raise ProgramError('GRIPPER_LIMIT','夹爪反馈超出模型的开度范围。')
    def gripper_effort_limit(self):
        return min(self.settings.gripper_effort,self.kin.profile.get('gripper_effort_max',1.))
    def gripper_effort_default(self):
        default=self.settings.gripper_effort_default
        limit=self.gripper_effort_limit()
        return limit if default is None else min(default,limit)
    def gripper(self,w,effort):
        a=finite([w,effort],2)
        limit=self.gripper_effort_limit()
        low,high=self.gripper_width_limits()
        if not low<=a[0]<=high:
            raise ProgramError('GRIPPER_LIMIT',f'夹爪目标开度需在 {low:g}～{high:g} mm 范围内。')
        if not 0<=a[1]<=limit:
            raise ProgramError('GRIPPER_LIMIT',f'夹爪力度需在 0～{limit:g} 范围内。')
        return a
    def tracking(self, target, feedback):
        return None
