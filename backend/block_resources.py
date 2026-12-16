"""Resources pinned to one preflight/execution pair, never supplied by project JSON."""
import math
import numpy as np

from .safety import ProgramError

COLORS = ('red', 'blue', 'yellow')
METRICS = ('visible', 'x', 'y', 'z', 'top_z', 'length', 'width', 'height', 'yaw', 'camera')


def references(value):
    if isinstance(value, list):
        for child in value:
            yield from references(child)
    elif isinstance(value, dict):
        if value.get('op') in ('trajectory', 'capture_rgbd') or value.get('get') in ('obb','holding'):
            yield value
        for child in value.values():
            yield from references(child)


def validate_reference(node):
    if node.get('op') == 'trajectory':
        times, speed = node.get('times', 1), node.get('speed', 1)
        if not isinstance(node.get('trajectory_id'), str) or not node['trajectory_id']:
            raise ProgramError('JOINT_FILE', '请先在回放积木中选择轨迹。', node.get('id'))
        if type(times) is not int or not 1 <= times <= 100:
            raise ProgramError('JOINT_REPEAT', '轨迹次数须为 1～100 的整数。', node.get('id'))
        if type(speed) not in (int, float) or not .25 <= speed <= 2:
            raise ProgramError('JOINT_SPEED', '轨迹倍速须为 0.25～2。', node.get('id'))
    if node.get('get') == 'obb':
        if node.get('color') not in COLORS or node.get('metric') not in METRICS:
            raise ProgramError('OBB_FIELD', '工件颜色或 OBB 测量项无效。', node.get('id'))


class BlockResources:
    def __init__(self, scene=None):
        self.scene = scene
        self.tracks = {}
        self.view_changed = False
        self.detections = None

    def prepare(self, project, recorder, planner, real):
        robot = planner.kin.robot_id
        settings = planner.safety.settings
        for node in references([project.get('program', []), project.get('functions', {})]):
            validate_reference(node)
            if node.get('op') != 'trajectory':
                if real or self.scene is None:
                    if node.get('get')=='holding':
                        raise ProgramError('HOLDING_UNAVAILABLE','夹爪是否夹持物体仅支持原生 MuJoCo 双指接触力反馈。',node.get('id'))
                    raise ProgramError('OBB_SCENE', '视觉积木需要先打开原生 MuJoCo 工位。', node.get('id'))
                continue
            key = node['trajectory_id']
            if key not in self.tracks:
                try:
                    header, points = recorder.load(robot, key, planner.safety, settings.max_runtime)
                except ProgramError as error:
                    error.block = node.get('id')
                    raise
                if real and (robot == 'midi' or header['source'] != 'joint_feedback'):
                    raise ProgramError('JOINT_SOURCE', '真机只允许回放本机型的真机反馈轨迹。', node.get('id'))
                self.tracks[key] = points

    def paths(self, planner, start, action):
        from .joint_trajectories import JointTrajectories
        validate_reference(action)
        points = self.tracks.get(action['trajectory_id'])
        if not points:
            raise ProgramError('JOINT_FILE', '未加载所选轨迹，请在当前工位重新选择。')
        return JointTrajectories._simulated_paths(planner, start, points, action.get('speed', 1))

    def capture(self):
        from .piper_vision import observe
        if self.scene is None:
            raise ProgramError('OBB_SCENE', '视觉积木需要先打开原生 MuJoCo 工位。')
        self.detections = None
        detections = observe(self.scene)['detections']
        self.scene.overlay(detections)
        self.detections = detections
        self.view_changed = False

    def read(self, color, metric):
        validate_reference({'get': 'obb', 'color': color, 'metric': metric})
        # Keep component reads on one frame until an explicit capture or
        # a visibility check after motion starts the next observation.
        if self.detections is None or (metric == 'visible' and self.view_changed):
            self.capture()
        item = self.detections.get(color)
        if metric == 'visible':
            return item is not None
        if item is None:
            raise ProgramError('OBB_MISSING', '两台相机均未识别到该工件，请先判断是否可见。')
        box = item['obb']
        if metric == 'camera':
            return '腕部' if item['camera'] == 'wrist' else '全局'
        if metric == 'yaw':
            if not box['rectangular']:
                raise ProgramError('OBB_YAW', '直立圆柱没有唯一长轴方向。')
            value = math.degrees(item['yaw_rad'])
        elif metric == 'top_z':
            value = item['top_m'][2] * 1000
        elif metric in ('x', 'y', 'z'):
            value = box['center_m']['xyz'.index(metric)] * 1000
        else:
            value = box['size_m'][('length', 'width', 'height').index(metric)] * 1000
        if not math.isfinite(value):
            raise ProgramError('OBB_VALUE', 'RGB-D 测量值无效，请重新采集。')
        return float(value)
