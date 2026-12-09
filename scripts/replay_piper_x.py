"""Replay a recorded [elapsed_s, standard_id, hex] CAN stream through the offline PiPER X decoder."""
import argparse
import json
import sys
from pathlib import Path

import can
import numpy as np
from scipy.spatial.transform import Rotation

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from backend.drivers.piper_x import FLANGE_IDS,JOINT_IDS,PiperXDriver
from backend.kinematics import Kinematics


def summarize(values):
    data=np.asarray(values,dtype=float)
    return {'mean':float(np.mean(data)),'p95':float(np.percentile(data,95)),'max':float(np.max(data))}


def replay(capture, protocol='native'):
    now=0.
    driver=PiperXDriver('offline',clock=lambda:now)
    driver._make_sdk()
    transport=driver.sdk.get_context().get_comm()
    if transport is not None:raise RuntimeError('Replay decoder must have no transport')
    kin=Kinematics(robot_id='piper_x')
    tcp_inverse=np.linalg.inv(kin.tcp)
    standard=Kinematics(robot_id='piper')
    errors_mm=[];errors_deg=[];max_pair_ages=[];captures=[]
    # Receipt-clock intervals must match the recording, not the speed of file I/O.
    seen=set()
    for stamp,can_id,hex_data in capture['frames']:
        if stamp<now:raise ValueError('Capture timestamps must be monotonic')
        now=stamp
        driver.ingest(can.Message(arbitration_id=can_id,data=bytes.fromhex(hex_data),is_extended_id=False))
        if can_id in JOINT_IDS or can_id in FLANGE_IDS:seen.add(can_id)
        if len(seen)<len(JOINT_IDS)+len(FLANGE_IDS):continue
        seen.clear()
        state=driver._read()
        if state.feedback_age_ms is None or state.flange_feedback_age_ms is None:continue
        bank_age=max(state.feedback_age_ms,state.flange_feedback_age_ms)
        if bank_age>20:continue
        calculated=kin.fk(state.q)@tcp_inverse
        reported=state.flange_pose
        diff_mm=np.linalg.norm(calculated[:3,3]*1000-reported[:3])
        diff_deg=np.degrees(Rotation.from_matrix(calculated[:3,:3].T@Rotation.from_euler('xyz',reported[3:],degrees=True).as_matrix()).magnitude())
        errors_mm.append(float(diff_mm));errors_deg.append(float(diff_deg));max_pair_ages.append(bank_age)
        captures.append((now,state))
    if not captures:raise ValueError('No six-joint / six-coordinate flange samples within 20 ms')
    stamp,last=captures[-1]
    # Compare at the flange, so different jaw/tool offsets cannot bias this distinction.
    std_flange=standard.fk(last.q)@np.linalg.inv(standard.tcp)
    std_position=np.linalg.norm(std_flange[:3,3]*1000-last.flange_pose[:3])
    std_orientation=np.degrees(Rotation.from_matrix(std_flange[:3,:3].T@Rotation.from_euler('xyz',last.flange_pose[3:],degrees=True).as_matrix()).magnitude())
    report={'model':'piper_x','decoder':protocol,'sdk_gripper_effort_unit':last.gripper_effort_unit,'offline_sdk_transport':None,'capture_time':capture.get('wall_time'),'interface':capture.get('iface'),
            'sample_count':len(captures),'first_s':captures[0][0],'last_s':stamp,
            'method':'One complete set of new joint and flange frames per sample, oldest bank at most 20 ms old. Compare flange at link6, fixed XYZ RPY.',
            'max_bank_age_ms':max(max_pair_ages),'flange_difference_mm':summarize(errors_mm),
            'flange_difference_deg':summarize(errors_deg),'last_feedback':last.dict(),
            'standard_piper_flange_at_same_last_q':{'position_delta_mm':float(std_position),'orientation_delta_deg':float(std_orientation)},
            'local_interface_tx_before':capture.get('before',{}).get('tx_packets'),'local_interface_tx_after':capture.get('after',{}).get('tx_packets')}
    driver.close()
    return report


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('recording',type=Path)
    parser.add_argument('--protocol',choices=('native',),default='native',help='离线回放只用 pyAgxArm 解码器；不会查询硬件固件')
    args=parser.parse_args()
    print(json.dumps(replay(json.loads(args.recording.read_bytes()),args.protocol),indent=2,ensure_ascii=False))
