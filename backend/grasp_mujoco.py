"""Headless MuJoCo contact simulation for validated, virtual classroom trajectories."""
import ctypes as ct
from functools import lru_cache
from pathlib import Path
import platform
from string import Template

import numpy as np
from scipy.spatial.transform import Rotation, Slerp

from .config import ROOT
from .safety import ProgramError

HZ = 480
VERSION = '3.10.0'
STEP_CHUNK = 240
MODEL_TEMPLATE = Template(Path(__file__).with_name('grasp_scene.xml').read_text(encoding='utf-8'))
_NATIVE_ARRAY = np.ctypeslib.ndpointer(dtype=np.float64, ndim=2, flags=('C_CONTIGUOUS','ALIGNED'))


@lru_cache(maxsize=1)
def native():
    machine = platform.machine().lower()
    bridge = ROOT/'vendor'/'mujoco'/('linux-'+machine)/'grasp_bridge.so'
    if platform.system()!='Linux' or not bridge.is_file():
        raise ProgramError('MUJOCO_PLATFORM','此服务器未安装适配本架构的 MuJoCo 教学库。可以选择 Bullet，或按随包说明构建当前架构的接口。')
    try:
        lib = ct.CDLL(str(bridge))
        lib.classroom_mj_version.restype = ct.c_char_p
        if lib.classroom_mj_version().decode('ascii')!=VERSION:
            raise ValueError('MuJoCo version mismatch')
        lib.classroom_mj_open.argtypes = [ct.c_char_p,ct.c_double,ct.POINTER(ct.c_char),ct.c_int]
        lib.classroom_mj_open.restype = ct.c_void_p
        lib.classroom_mj_close.argtypes = [ct.c_void_p]
        lib.classroom_mj_close.restype = None
        lib.classroom_mj_advance.argtypes = [ct.c_void_p,ct.c_int,_NATIVE_ARRAY,_NATIVE_ARRAY]
        lib.classroom_mj_advance.restype = ct.c_int
        return lib
    except (OSError,AttributeError,ValueError) as exc:
        raise ProgramError('MUJOCO_LIBRARY',f'随包 MuJoCo {VERSION} 教学库未能启动，请核对系统架构和库版本，或手动选择 Bullet。') from exc


def available():
    try:
        native()
        return True
    except ProgramError:
        return False


def model_xml(lesson):
    scene, first = lesson['scene'], lesson['samples'][0]
    def coord(values):
        return ' '.join(format(float(v),'.16g') for v in values)
    def wxyz(q):
        return coord((q[3],*q[:3]))
    return MODEL_TEMPLATE.substitute(
        desk_pos=coord([*scene['table_center'][:2],scene['table_z']-.014]),
        desk_half=coord([scene['table_size'][0]/2,scene['table_size'][1]/2,.014]),
        block_pos=coord(scene['block']),block_rot=wxyz(scene['block_rot']),
        start_pos=coord(first['p']),start_rot=wxyz(first['r']),
        jaw_travel=format(scene['max_width_mm']/2000,'.16g'),
    )


def solver_input(lesson, times):
    samples=lesson['samples']
    keys=np.array([s['t'] for s in samples])
    query=np.clip(times,keys[0],keys[-1])
    pos,rot,q=(np.array([s[name] for s in samples]) for name in ('p','r','q'))
    packed=np.empty((len(times),9))
    for j in range(3):
        packed[:,j]=np.interp(query,keys,pos[:,j])
    if len(keys)>1:
        packed[:,3:7]=Slerp(keys,Rotation.from_quat(rot))(query).as_quat()
    else:
        packed[:,3:7]=rot[0]
    packed[:,7]=samples[0]['width']/1000
    packed[:,8]=lesson['scene']['max_grip_force_n']
    # Commands are piecewise constant. Repeated commands at one timestamp take
    # program order, while scene checks are evaluated after stepping to that time.
    commands=lesson['commands']
    for index,cmd in enumerate(commands):
        lo=np.searchsorted(times,cmd['t']-1e-10)
        hi=(np.searchsorted(times,commands[index+1]['t']-1e-10) if index+1<len(commands) else len(times))
        packed[lo:hi,7]=cmd['width']/1000
        packed[lo:hi,8]=lesson['scene']['max_grip_force_n']*cmd['effort_fraction']
    return packed,keys,q


def sustained(mask, seconds):
    index=np.arange(len(mask))
    previous_false=np.maximum.accumulate(np.where(mask,-1,index))
    return index-previous_false>=int(np.ceil(seconds*HZ))


def simulate(lesson, cancelled=None):
    lib=native()
    count=int(np.ceil((lesson['duration']+.35)*HZ))
    if not 0<count<=int(120.36*HZ):
        raise ProgramError('GRASP_DURATION','接触实验需在 120 秒程序范围内。')
    times=np.arange(count+1)/HZ
    packed,keys,arm_q=solver_input(lesson,times)
    out=np.zeros((len(times),14))
    error=ct.create_string_buffer(1024)
    handle=lib.classroom_mj_open(model_xml(lesson).encode(),packed[0,7],error,len(error))
    if not handle:
        raise ProgramError('MUJOCO_MODEL','无法建立课堂 MJCF 模型：'+error.value.decode(errors='replace'))
    try:
        for start in range(0,len(times),STEP_CHUNK):
            if cancelled and cancelled():
                raise ProgramError('GRASP_CANCELLED','已取消当前接触验证。')
            end=min(start+STEP_CHUNK,len(times))
            ok=lib.classroom_mj_advance(handle,end-start,packed[start:end],out[start:end])
            if not ok:
                raise ProgramError('MUJOCO_SOLVER','MuJoCo 数值求解中断，请检查程序中的运动范围。')
    finally:
        lib.classroom_mj_close(handle)
    if not np.isfinite(out).all() or abs(out[-1,13]-len(times)/HZ)>1e-7:
        raise ProgramError('MUJOCO_SOLVER','物理时间或物体状态无效。')
    return score(lesson,times,packed,out,keys,arm_q)


def score(lesson,times,packed,out,keys,arm_q):
    scene=lesson['scene']
    contact=(out[:,8]>.015)&(out[:,9]>.015)
    on_table=out[:,10]>0
    held=sustained(contact,.055)
    lifted=sustained(contact&~on_table&(out[:,11]>=.025),.055)
    ever_lifted=np.maximum.accumulate(lifted)
    latest_held=np.maximum.accumulate(np.where(held,times,-np.inf))
    widths=packed[:,7]
    opens=np.r_[False,(widths[1:]>.038)&(widths[:-1]<=.038)]
    closes=np.r_[False,(widths[1:]<.031)&(widths[:-1]>=.031)]
    open_held=opens&ever_lifted&((times-latest_held)<=.18)
    # A late open command cannot retroactively turn an earlier slipped cube into a successful release.
    boundary=np.maximum.accumulate(np.where(opens|closes,np.arange(len(times)),-1))
    released=(boundary>=0)&open_held[np.maximum(0,boundary)]
    cube_rotation=Rotation.from_quat(out[:,3:7]).as_matrix()
    extent=.016*np.abs(cube_rotation[:,:2,:]).sum(axis=2)
    fits=(np.abs(out[:,:2]-scene['goal'][:2])+extent<scene['goal_half']).all(axis=1)
    parked=released&(widths>.038)&on_table&(out[:,8]==0)&(out[:,9]==0)&fits&(out[:,12]<.025)
    placed=sustained(parked,.10)
    outcomes={'held':held,'lifted':lifted,'placed':placed}
    events=[]
    for name,mask in outcomes.items():
        hits=np.flatnonzero(mask)
        if len(hits):events.append({'kind':name,'t':float(times[hits[0]])})
    checks=[]
    for check in lesson['checks']:
        i=min(len(times)-1,int(np.searchsorted(times,check['t']-1e-9)))
        checks.append({**check,'pass':bool(outcomes[check['kind']][i]),
                       'width_mm':float(out[i,7]*1000),'clearance_mm':float(out[i,11]*1000)})
    indices=np.unique(np.r_[np.arange(0,len(times),HZ//30),len(times)-1])
    qs=np.column_stack([np.interp(times[indices],keys,q) for q in arm_q.T])
    frames=[]
    for i,q in zip(indices,qs):
        frames.append({'t':float(times[i]),'q':q.tolist(),'p':out[i,:3].tolist(),'r':out[i,3:7].tolist(),
                       'width':float(out[i,7]*1000),'left_n':float(out[i,8]),'right_n':float(out[i,9]),
                       'clearance_mm':float(out[i,11]*1000),'on_table':bool(on_table[i]),
                       'held':bool(held[i]),'lifted':bool(lifted[i]),'placed':bool(placed[i])})
    return {'engine':'mujoco','engine_version':VERSION,'native_steps':len(times),'solver_hz':HZ,
            'frames':frames,'events':events,'checks':checks,'held':bool(held.any()),'lifted':bool(lifted.any()),
            'placed':bool(placed[-1]),'max_clearance_mm':float(out[:,11].max()*1000),
            'pass':bool(held.any() and lifted.any() and placed[-1] and all(c['pass'] for c in checks))}
