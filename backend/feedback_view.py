"""Compare a named goal and a measured joint sample using the same TCP and base frame."""
import numpy as np
from scipy.spatial.transform import Rotation
from .safety import JOINT_LIMIT_EPSILON_DEG


def compare_state(rt,sim,real):
    sample=real if real is not None else sim
    fresh=(sample.feedback_age_ms is not None and 0<=sample.feedback_age_ms<=100
           and len(sample.q)==rt.kin.dof and np.isfinite(sample.q).all())
    target=rt.interaction.target
    if rt.busy and rt.command_q is not None:
        q=rt.command_q
        origin='real_command' if rt.mode=='real' else 'sim_command'
    elif target is not None:
        q=target['q'];origin='teaching'
    else:
        q=sim.q;origin='simulation'
    view={'reference':origin,'source':'hardware' if real is not None else 'simulation',
          'fresh':bool(fresh),'feedback_age_ms':sample.feedback_age_ms,'target_q':list(q),
          'outside_urdf':[],'outside_software_limits':[],
          'measured_q':None,'delta_q':None,'tcp_mm':None,'rotation_deg':None}
    if not fresh:return view
    values=np.asarray(sample.q)
    eps=JOINT_LIMIT_EPSILON_DEG
    view['outside_urdf']=(np.flatnonzero((values<rt.kin.lower-eps)|(values>rt.kin.upper+eps))+1).tolist()
    view['outside_software_limits']=(np.flatnonzero((values<rt.safety.lower-eps)|(values>rt.safety.upper+eps))+1).tolist()
    want=rt.kin.fk(q);measured=rt.kin.fk(sample.q)
    view.update(measured_q=list(sample.q),delta_q=(np.asarray(q)-sample.q).tolist(),
                tcp_mm=float(np.linalg.norm(want[:3,3]-measured[:3,3])*1000),
                rotation_deg=float(np.rad2deg(Rotation.from_matrix(want[:3,:3]@measured[:3,:3].T).magnitude())))
    return view
