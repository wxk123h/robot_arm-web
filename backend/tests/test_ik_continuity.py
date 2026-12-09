"""Adjacent IK solutions while editing the six-DOF handle; in-process simulation only."""
import asyncio
import copy
import time

import numpy as np
import pytest
from scipy.spatial.transform import Rotation

from backend.drivers.mock import MockDriver
from backend.kinematics import (Kinematics, TEACHING_MAX_JOINT_STEP_DEG, TEACHING_RATE_DEG_S,
                                pose_delta, teaching_joint_window)
from backend.runtime import Runtime
from backend.safety import ProgramError

WORKING = {
    'piper': [0, 52, -60, 8, 30, 12],
    'nero': [12, -30, 13, 62, -17, 20, 9],
    'midi': [5, 35, -45, 15, 18, -12],
}


def motion_msg(target, seq, pose, phase='release'):
    return {'type':'target_update', 'target_id':target['id'], 'seq':seq, 'phase':phase,
            'xyz':(pose[:3,3]*1000).tolist(), 'quat':Rotation.from_matrix(pose[:3,:3]).as_quat().tolist()}


def assert_fk(kin, q, pose):
    xyz, orientation=pose_delta(kin.fk(q),pose)
    assert np.linalg.norm(xyz)<.00015
    assert np.linalg.norm(orientation)<.001


@pytest.mark.parametrize('phase', ['drag','release'])
@pytest.mark.parametrize('robot', WORKING)
def test_every_cartesian_handle_direction_at_a_working_posture(robot, phase):
    kin=Kinematics(robot_id=robot); seed=np.array(WORKING[robot]); start=kin.fk(seed)
    for axis in range(6):
        for sign in (-1,1):
            goal=start.copy()
            if axis<3:
                goal[axis,3]+=sign*.001
            else:
                rotation=Rotation.from_rotvec(np.eye(3)[axis-3]*np.deg2rad(sign*.5))
                goal[:3,:3]=rotation.as_matrix()@start[:3,:3]
            q=kin.ik(goal,seed,robust=True,phase=phase)
            assert np.max(np.abs(q-seed))<=teaching_joint_window(start,goal)+1e-7
            assert_fk(kin,q,goal)


@pytest.mark.parametrize('robot', WORKING)
async def test_coalesced_motion_publishes_paced_unplannable_steps_then_recovers(robot):
    rt=Runtime(robot_id=robot);rt.owner='a';rt.sim=MockDriver(WORKING[robot],31)
    changes=[]
    async def record(event):
        t=event.get('target')
        if event.get('type')=='target_state' and t and (not changes or t['continuation_step']>changes[-1][1]['continuation_step']):
            changes.append((time.monotonic(),copy.deepcopy(t)))
    rt.emit=record
    try:
        await rt.interaction.begin('a');t=rt.interaction.target
        original=rt.kin.fk(t['q'])
        # One large mouse event; every intermediate configuration remains on a
        # contiguous Cartesian path. Its q can be displayed but cannot be planned.
        goal=original.copy();goal[2,3]+=.034
        await rt.command('a',motion_msg(t,1,goal))
        for _ in range(500):
            if len(changes)>1 or rt.interaction.worker.done():break
            await asyncio.sleep(.001)
        assert len(changes)>1 and changes[1][1]['status']=='solving'
        with pytest.raises(ProgramError,match='求解成功'):
            await rt.interaction.prepare('a',{'target_id':t['id'],'seq':1})
        await rt.interaction.worker
        assert t['status']=='valid',t.get('reason')
        assert_fk(rt.kin,t['q'],goal)
        assert len(changes)>=4
        for (before,prev),(after,cur) in zip(changes,changes[1:]):
            angle=np.max(np.abs(np.array(cur['q'])-prev['q']))
            assert angle<=TEACHING_MAX_JOINT_STEP_DEG+1e-7
            # Timestamps are recorded after state formatting and FK.
            assert angle <= TEACHING_RATE_DEG_S*(after-before+.003)
        assert all(row['solved_seq']==row['solution_seq']==0 for _,row in changes[1:-1])
        assert t['solved_seq']==t['solution_seq']==1
        saved_q=t['q'].copy()
        invalid=goal.copy();invalid[0,3]=3
        await rt.command('a',motion_msg(t,2,invalid));await rt.interaction.worker
        assert t['status']=='invalid' and t['q']==saved_q and t['solution_seq']==1
        await rt.command('a',motion_msg(t,3,original,'drag'));await rt.interaction.worker
        assert t['status']=='valid' and t['solution_seq']==3
        assert_fk(rt.kin,t['q'],original)
        assert not rt.sim.enabled and rt.sim.commands==0
    finally:
        await rt.shutdown()


async def test_teaching_and_planning_accept_motion_at_urdf_boundary():
    rt=Runtime(robot_id='piper');rt.owner='a'
    try:
        await rt.interaction.begin('a');t=rt.interaction.target
        zero=rt.kin.fk(t['q']);goal=zero.copy();goal[2,3]+=.001
        await rt.command('a',motion_msg(t,1,goal));await rt.interaction.worker
        assert t['status']=='valid' and not t['boundary_axes']
        assert rt.safety.lower[1]<=t['q'][1] and t['q'][2]<=rt.safety.upper[2]
        assert_fk(rt.kin,t['q'],goal)
        await rt.interaction.prepare('a',{'target_id':t['id'],'seq':1})
        assert rt.interaction.plan['status']=='ready'
        await rt.command('a',motion_msg(t,2,zero));await rt.interaction.worker
        assert t['status']=='valid' and not t['boundary_axes']
        assert_fk(rt.kin,t['q'],zero)
        assert rt.sim.commands==0 and not rt.sim.enabled
    finally:
        await rt.shutdown()


async def test_nero_elbow_singular_hold_and_continuous_recovery():
    rt=Runtime(robot_id='nero');rt.owner='a'
    rt.sim=MockDriver([0,-10,0,.5,0,0,0],32)
    samples=[]
    async def emit(event):
        row=event.get('target')
        if row and row.get('input_kind')=='elbow' and (not samples or row['continuation_step']!=samples[-1]['continuation_step']):
            samples.append(copy.deepcopy(row))
    rt.emit=emit
    try:
        await rt.interaction.begin('a');t=rt.interaction.target;old_q=t['q'].copy()
        assert t['elbow'] is None
        async def elbow(seq, angle):
            await rt.command('a',{'type':'target_elbow','target_id':t['id'],'seq':seq,'angle':angle,'phase':'release'})
            await rt.interaction.worker
        await elbow(1,15)
        assert t['status']=='invalid' and t['q']==old_q and t['solution_seq']==0
        await rt.command('a',{'type':'target_joints','target_id':t['id'],'seq':2,'q':rt.profile['rest_q']})
        await rt.interaction.worker
        assert t['elbow'] is not None
        goal=rt.kin.fk(t['q']);angle=t['elbow_angle']
        start_q=t['q'].copy()
        await elbow(3,angle+20)
        assert t['status']=='valid',t.get('reason')
        assert abs(t['elbow_angle']-angle-20)<.15 and t['solution_seq']==3
        assert len(samples)>3
        for sample in samples:
            assert np.max(np.abs(np.asarray(sample['q'])-start_q))<=TEACHING_MAX_JOINT_STEP_DEG+1e-7
            assert_fk(rt.kin,sample['q'],goal)
            start_q=sample['q']
        assert rt.sim.commands==0 and not rt.sim.enabled
    finally:
        await rt.shutdown()


@pytest.mark.parametrize('robot, angles, axis, translation', [
    ('piper',[135.04427,105.33560,-30.43298,-82.29357,-.03853,33.02172],0,False),
    ('nero',[-7.22241,1.30318,147.56953,1.21095,52.40932,21.74178,-20.34867],2,True),
    ('midi',[114.28027,134.13885,-148.12798,-74.65625,-45.86535,-85.96599],2,True),
])
async def test_reproduced_singular_branch_changes_hold_and_a_nearby_gesture_recovers(robot, angles, axis, translation):
    rt=Runtime(robot_id=robot);rt.owner='a';rt.sim=MockDriver(angles,30)
    try:
        await rt.interaction.begin('a');t=rt.interaction.target
        seed=np.array(t['q']);goal=rt.kin.fk(seed)
        if translation:
            goal[axis,3]-=.001
        else:
            rotation=Rotation.from_rotvec(-np.eye(3)[axis]*np.deg2rad(.5))
            goal[:3,:3]=rotation.as_matrix()@goal[:3,:3]
        for seq,phase in [(1,'drag'),(2,'release')]:
            await rt.command('a',motion_msg(t,seq,goal,phase));await rt.interaction.worker
            assert t['status']=='invalid' and t['solution_seq']==0
            np.testing.assert_array_equal(t['q'],seed)
        near=seed.copy();near[-1]+=.4
        await rt.command('a',motion_msg(t,3,rt.kin.fk(near),'drag'));await rt.interaction.worker
        assert t['status']=='valid' and t['solution_seq']==3
        assert np.max(np.abs(t['q']-seed))<1
        assert_fk(rt.kin,t['q'],rt.kin.fk(near))
        assert rt.sim.commands==0
    finally:
        await rt.shutdown()
