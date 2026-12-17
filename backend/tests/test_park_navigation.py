"""Run with python -m unittest backend.tests.test_park_navigation."""
import importlib.util
import json
import math
import unittest

import numpy as np


@unittest.skipUnless(importlib.util.find_spec('mujoco'), 'Optional native engine')
class ParkTest(unittest.TestCase):
    def test_park(self):
        import mujoco
        from backend.piper_native import NativeWorkcell
        from backend.piper_vision import HOME_Q, LAYOUTS
        from backend.park_navigation import wrap

        q = np.r_[np.deg2rad(HOME_Q), .03, -.03]
        offsets = LAYOUTS['standard']
        world = NativeWorkcell(mujoco, dict(scene='park', q=q, offsets=offsets, viewer=False))
        self.addCleanup(world.close)
        drive = world.drive
        self.assertGreaterEqual(world.model.mat('link1_web').id, 0)
        for key in ('frustum', 'projection'):
            self.assertTrue(world.display.options[key])
        world.step(125,q,1,3)
        self.assertFalse(drive.docked())
        for action, goal in [('dock',(-.045,0,0)), ('home',(-5,0,0)), ('point',(-4.3,0,.5))]:
            drive.start(action,goal if action=='point' else None)
            for _ in range(1000):
                result = world.step(50,q,1,3)
                if not drive.task:
                    break
            json.dumps(result,allow_nan=False)
            self.assertIsNone(result['error'])
            self.assertIsNone(drive.task)
            self.assertEqual(drive.docked(),action=='dock')
            self.assertLess(math.dist(drive.pose()[:2],goal[:2]),.003)
            self.assertLess(abs(wrap(drive.pose()[2]-goal[2])),.006)
            self.assertFalse(world.data.ctrl[8:].any())
        world.reset(q, offsets)
        world.step(125,q,1,3)
        drive.start('point',(.03,.02,.03))
        for _ in range(1000):
            result = world.step(50,q,1,3)
            json.dumps(result,allow_nan=False)
            if not drive.task:
                break
        self.assertIs(result['docked'],True)
        for angle in (.15,0.):
            before = drive.pose().copy()
            drive.start('point',(before[0]+.04,before[1],angle))
            for _ in range(250):
                world.step(50,q,1,3)
                if not drive.task:
                    break
            self.assertLess(abs(wrap(drive.pose()[2]-angle)),.006,drive.status)
            self.assertLess(math.dist(before[:2],drive.pose()[:2]),.003)
        drive.start('home')
        world.step(50,q,1,3)
        world.hold()
        self.assertIsNone(drive.task)
        self.assertFalse(world.data.ctrl[8:].any())
        world.reset(q,offsets)
        np.testing.assert_allclose(drive.pose(),[-5,0,0])

        for y in (1.90,2.05,2.20):
            world.reset(q,offsets)
            world.data.qpos[drive.base]=[-3.25,y,1.75]
            world.step(125,q,1,3)
            target=(-2.6,-1.12,-.9)
            drive.start('point',target)
            moving=False
            for _ in range(4000):
                world.step(10,q,1,3)
                if math.dist(drive.pose()[:2],target[:2])>.05:
                    forward=world.data.ctrl[8:].sum()>1e-6
                    if moving:
                        self.assertTrue(forward,drive.pose())
                    moving |= forward

                if not drive.task:
                    break
            self.assertTrue(moving,drive.status)
            self.assertIsNone(world.error)
            self.assertIsNone(drive.task)
            self.assertLess(math.dist(drive.pose()[:2],target[:2]),.01,drive.status)
            self.assertLess(abs(wrap(drive.pose()[2]-target[2])),.01)
            self.assertFalse(world.data.ctrl[8:].any())
