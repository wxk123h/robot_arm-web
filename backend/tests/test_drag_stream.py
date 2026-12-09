"""Continuous virtual input, including model feedback before mouse release."""
import asyncio
import copy
import threading
import time

import numpy as np
import pytest
from scipy.spatial.transform import Rotation

import backend.kinematics as kinematics_module
from backend.config import Settings
from backend.kinematics import Kinematics, DRAG_IK_BUDGET, RELEASE_IK_BUDGET
from backend.runtime import Runtime
from backend.drivers.mock import MockDriver
from backend.safety import ProgramError


@pytest.fixture
async def drag_rt():
    runtime = Runtime(settings=Settings())  # No hardware adapter is constructed.
    runtime.sim=MockDriver([0,30,-30,0,0,0])  # Freeze this benchmark start independently of the UI default.
    runtime.owner = 'drag-test'
    runtime.feedback = []
    async def emit(event):
        if event.get('type') == 'target_state':
            runtime.feedback.append((time.perf_counter(), copy.deepcopy(event['target'])))
    runtime.emit = emit
    yield runtime
    await runtime.shutdown()


async def begin(rt):
    await rt.command('drag-test', {'type': 'target_begin', 'source': 'sim'})
    return rt.interaction.target['id']


def pose_message(rt, target_id, seq, q, phase='drag'):
    t = rt.kin.fk(q)
    return {'type': 'target_update', 'target_id': target_id, 'seq': seq,
            'xyz': (t[:3, 3] * 1000).tolist(),
            'quat': Rotation.from_matrix(t[:3, :3]).as_quat().tolist(), 'phase': phase}


def unique_solutions(rt, before=None):
    result = {}
    for stamp, state in rt.feedback:
        if state and state['continuation_step'] > 0 and (before is None or stamp < before):
            result.setdefault(state['continuation_step'], (stamp, state))
    return result


async def stream_reachable(rt, count=300, interval=.002):
    tid = await begin(rt)
    messages = []
    for index in range(1, count + 1):
        u = index / count
        q = [12*u, 30+3*np.sin(np.pi*u), -30-4*np.sin(np.pi*u),
             2*np.sin(2*np.pi*u), 5*np.sin(np.pi*u), 3*u]
        messages.append(pose_message(rt, tid, index, q))
    started = time.perf_counter()
    for msg in messages:
        await rt.command('drag-test', msg)
        pending = rt.interaction.pending
        if pending is not None:
            assert pending[4] == msg['seq']  # One slot contains the latest offered input.
        await asyncio.sleep(interval)
    pointer_still_down = time.perf_counter()
    during = unique_solutions(rt, pointer_still_down)
    await asyncio.wait_for(rt.interaction.worker, 3)
    settled = time.perf_counter()
    state = rt.interaction.target
    assert state['seq'] == state['solved_seq'] == state['solution_seq'] == count
    assert state['status'] == 'valid'
    assert rt.sim.commands == 0 and not rt.sim.enabled
    assert np.allclose(rt.sim.q, [0, 30, -30, 0, 0, 0])
    return {'offered_targets': count, 'commits_while_pointer_held': len(during),
            'last_commit_seq_while_held': max((state['continuation_seq'] for _,state in during.values()),default=0),
            'all_distinct_commits': len(unique_solutions(rt)),
            'input_span_ms': (pointer_still_down-started)*1000,
            'after_last_offer_wait_ms': (settled-pointer_still_down)*1000,
            'release_messages_sent': 0, 'final_seq': state['seq'], 'final_status': state['status']}, during


async def test_300_targets_update_robot_while_pointer_is_held(drag_rt, request):
    metrics, during = await stream_reachable(drag_rt)
    assert metrics['commits_while_pointer_held'] >= 30
    ordered = [state for _, state in during.values()]
    assert ordered[0]['continuation_seq'] < 100 and ordered[-1]['continuation_seq'] > 200
    assert np.linalg.norm(np.array(ordered[-1]['q'])-ordered[0]['q']) > 5
    assert all(a['continuation_step'] < b['continuation_step'] for a, b in zip(ordered, ordered[1:]))
    request.node.user_properties.extend(metrics.items())


async def test_100ms_slow_solves_still_commit_during_300_target_drag(drag_rt, monkeypatch, request):
    rt = drag_rt
    original = rt.kin.ik
    calls = 0
    def slow(target, seed, *args, **kwargs):
        nonlocal calls
        if kwargs.get('robust'):
            calls += 1
            deadline = time.perf_counter() + .1
            while time.perf_counter() < deadline:
                if kwargs['cancelled']():
                    raise ProgramError('IK_CANCELLED', 'test lifecycle cancellation')
                time.sleep(.001)
            # Simulate an external slow warm result. Real production solvers obey
            # their smaller budget; the mailbox must not discard every old success.
            kwargs['deadline'] = time.perf_counter() + DRAG_IK_BUDGET
        return original(target, seed, *args, **kwargs)
    monkeypatch.setattr(rt.kin, 'ik', slow)
    metrics, during = await stream_reachable(rt)
    assert metrics['commits_while_pointer_held'] >= 3
    assert metrics['last_commit_seq_while_held'] < 300
    assert calls < 30  # No 300-entry history queue.
    ordered = [state for _, state in during.values()]
    assert np.linalg.norm(np.array(ordered[-1]['q'])-ordered[0]['q']) > 2
    metrics.update(injected_solve_delay_ms=100, solver_calls=calls)
    request.node.user_properties.extend(metrics.items())


async def test_new_target_preempts_100ms_expensive_fallback(drag_rt, monkeypatch, request):
    rt = drag_rt;tid = await begin(rt)
    entered = asyncio.Event();loop = asyncio.get_running_loop()
    superseded = threading.Event()
    original = kinematics_module.least_squares
    def slow_fallback(fun, x0, **kwargs):
        loop.call_soon_threadsafe(entered.set)
        end = time.perf_counter() + .1
        while time.perf_counter() < end:
            try:
                fun(x0)  # Runs both hard cancellation and newer-seq checks.
            except ProgramError as exc:
                if exc.code == 'IK_SUPERSEDED':superseded.set()
                raise
            time.sleep(.001)
        return original(fun, x0, **kwargs)
    monkeypatch.setattr(kinematics_module, 'least_squares', slow_fallback)
    await rt.command('drag-test', {'type': 'target_update', 'target_id': tid, 'seq': 1,
                                  'xyz': (np.array(rt.interaction.target['xyz'])+[0,1,0]).tolist(), 'quat': rt.interaction.target['quat'], 'phase': 'release'})
    await asyncio.wait_for(entered.wait(), 1)
    offered = time.perf_counter()
    await rt.command('drag-test', pose_message(rt, tid, 2, [1, 30, -30, 0, 0, 0]))
    await asyncio.wait_for(rt.interaction.worker, 1)
    assert superseded.is_set()
    assert rt.interaction.target['status'] == 'valid'
    assert rt.interaction.target['solution_seq'] == 2
    assert rt.interaction.target.get('reason') is None
    assert not any(t and t['seq'] == 2 and t['status'] == 'invalid' for _, t in rt.feedback)
    request.node.user_properties.append(('new_target_to_valid_ms', (time.perf_counter()-offered)*1000))


async def test_reachable_unreachable_reachable_drag_recovers_without_release(drag_rt, request):
    rt = drag_rt;tid = await begin(rt);seq = 0
    for index in range(1, 81):
        seq += 1
        await rt.command('drag-test', pose_message(rt, tid, seq, [index*.04, 30, -30, 0, 0, 0]))
        await asyncio.sleep(.002)
    before_invalid = len(unique_solutions(rt))
    for _ in range(80):
        seq += 1
        await rt.command('drag-test', {'type': 'target_update', 'target_id': tid, 'seq': seq,
                                      'xyz': [2000, 0, 361], 'quat': rt.interaction.target['quat'], 'phase': 'drag'})
        await asyncio.sleep(.002)
    await asyncio.wait_for(rt.interaction.worker, 1)
    assert rt.interaction.target['status'] == 'invalid'
    assert rt.interaction.target['solution_seq'] <= 80
    recover_at = time.perf_counter()
    for index in range(1, 81):
        seq += 1
        await rt.command('drag-test', pose_message(rt, tid, seq, [3.2+index*.04, 30, -30, 0, 0, 0]))
        await asyncio.sleep(.002)
    held = time.perf_counter()
    recovered = [(stamp,t) for stamp,t in unique_solutions(rt,held).values() if t['solution_seq']>160]
    await asyncio.wait_for(rt.interaction.worker, 1)
    assert before_invalid >= 10 and len(recovered) >= 10
    assert rt.interaction.target['status'] == 'valid' and rt.interaction.target['solution_seq'] == 240
    assert rt.interaction.target.get('reason') is None and rt.sim.commands == 0
    request.node.user_properties.extend([('offered_targets',240),('release_messages_sent',0),
                                        ('commits_before_unreachable',before_invalid),
                                        ('commits_during_recovered_drag',len(recovered)),
                                        ('first_recovered_commit_ms',(recovered[0][0]-recover_at)*1000)])


def test_nearby_warm_solution_returns_without_refinement(monkeypatch):
    kin=Kinematics();q=np.array([1,30,-30,0,0,0]);pose=kin.fk(q)
    def forbidden(*args,**kwargs):raise AssertionError('already valid drag result must not run fallback')
    monkeypatch.setattr(kinematics_module,'least_squares',forbidden)
    found=kin._virtual_ik(pose,[0,30,-30,0,0,0],2,lambda:False,None,'drag',lambda:True)
    assert np.max(np.abs(found-[0,30,-30,0,0,0]))<2
    assert np.linalg.norm(kin.fk(found)[:3,3]-pose[:3,3])<.00015


def test_hard_cancel_wins_even_after_valid_candidate(monkeypatch):
    kin=Kinematics();q=np.array([40,30,-30,0,0,0]);pose=kin.fk(q);cancel=[False]
    monkeypatch.setattr(kin,'ik',lambda *args,**kwargs:q)
    def cancel_in_fallback(fun,x0,**kwargs):
        cancel[0]=True
        fun(x0)
        raise AssertionError('hard cancellation was ignored')
    monkeypatch.setattr(kinematics_module,'least_squares',cancel_in_fallback)
    with pytest.raises(ProgramError) as exc:
        kin._virtual_ik(pose,[0,30,-30,0,0,0],2,lambda:cancel[0],None,'release',lambda:False)
    assert exc.value.code=='IK_CANCELLED'


async def test_phase_defaults_and_input_validation(drag_rt,monkeypatch):
    rt=drag_rt;tid=await begin(rt);phases=[]
    def solve(pose,seed,**kwargs):
        phases.append(kwargs['phase'])
        return np.array(seed)
    monkeypatch.setattr(rt.kin,'ik',solve)
    msg=pose_message(rt,tid,1,[0,30,-30,0,0,0]);msg.pop('phase')
    await rt.command('drag-test',msg);await rt.interaction.worker
    msg.update(seq=2,phase='drag')
    await rt.command('drag-test',msg);await rt.interaction.worker
    msg.update(seq=3,phase='release')
    await rt.command('drag-test',msg);await rt.interaction.worker
    assert phases==['release','drag','release']
    msg.update(seq=4,phase='unknown')
    with pytest.raises(ProgramError) as exc:await rt.command('drag-test',msg)
    assert exc.value.code=='TARGET_PHASE' and rt.interaction.target['seq']==3
    assert DRAG_IK_BUDGET<RELEASE_IK_BUDGET<=.1
