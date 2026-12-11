from pathlib import Path
import json
import os
import tempfile
from pydantic import BaseModel, Field, ConfigDict, model_validator

ROOT = Path(__file__).resolve().parents[1]
LEGACY_WORKSPACES = {
    'piper': ([-600,-600,-100],[600,600,700]),
    'piper_x': ([-850,-850,-100],[850,850,950]),
    'nero': ([-900,-900,-150],[900,900,1100]),
    'midi': ([-600,-600,-100],[600,600,700]),
}

class Settings(BaseModel):
    model_config = ConfigDict(extra='forbid', allow_inf_nan=False)
    max_velocity: float = Field(45, ge=1, le=90)  # deg/s, software cap
    acceleration: float = Field(90, ge=5, le=180)  # deg/s²
    speed: float = Field(30, ge=10, le=100)
    tolerance: float = Field(0.5, ge=0.1, le=1)
    arrival_timeout: float = Field(10, ge=1, le=30)
    margin: float = Field(2, ge=2, le=10)  # Kept for existing station settings files.
    workspace_min: list[float] = Field(default_factory=lambda: [-800,-800,-680], min_length=3,max_length=3)
    workspace_max: list[float] = Field(default_factory=lambda: [800,800,920], min_length=3,max_length=3)
    table_z: float = Field(-100, ge=-500, le=600)  # TCP only, not collision checking
    gripper_max: float = Field(70, ge=1, le=100)
    gripper_effort: float = Field(0.5, ge=0.05, le=3)
    gripper_effort_default: float | None = Field(None, ge=0, le=3)
    require_simulation: bool = True
    confirm_every_run: bool = True
    max_runtime: float = Field(600, ge=5, le=1800)
    max_iterations: int = Field(1000, ge=1, le=10000)
    tcp_mm: list[float] = Field(default_factory=lambda: [0,0,135.8],min_length=3,max_length=3)
    @model_validator(mode='after')
    def bounds(self):
        import math
        if not all(math.isfinite(v) for v in self.workspace_min+self.workspace_max+self.tcp_mm):
            raise ValueError('设置必须为有限数值')
        if any(a >= b for a,b in zip(self.workspace_min,self.workspace_max)):
            raise ValueError('工作空间下限必须小于上限')
        if max(abs(x) for x in self.tcp_mm)>500:
            raise ValueError('TCP 偏移不能超过 500 mm')
        # Old station files may contain the retired optional safeguards.
        self.require_simulation=True
        self.confirm_every_run=True
        return self

def settings_path(robot_id='piper'):
    return ROOT/'config/robots'/f'{robot_id}.json'

def _model_settings(robot_id, data):
    from .kinematics import Kinematics
    from .models import robot_profile
    if not isinstance(data, dict):
        raise ValueError('工位设置需要是 JSON 对象。')
    profile = robot_profile(robot_id)
    values = {'tcp_mm': profile['tcp_mm'], 'gripper_max': profile['gripper_max'], **data}
    if robot_id == 'piper' and 'gripper_effort_default' not in data:
        if values.get('gripper_effort', .5) == .5:
            values['gripper_effort'] = profile['gripper_effort_max']
        values['gripper_effort_default'] = 1.
    keys = ('workspace_min', 'workspace_max')
    legacy = tuple(data.get(key) for key in keys) == LEGACY_WORKSPACES[robot_id]
    if legacy or any(key not in data for key in keys):
        settings = Settings.model_validate({key: value for key, value in values.items() if key not in keys})
        envelope = Kinematics(settings.tcp_mm, robot_id=robot_id).workspace_envelope()
        for key, bound in zip(keys, envelope):
            if legacy or key not in data:
                values[key] = bound
    return Settings.model_validate(values)

def load_settings(robot_id='piper'):
    path=settings_path(robot_id)
    legacy=ROOT/('config.json' if robot_id=='piper' else f'config-{robot_id}.json')
    if not path.exists() and legacy.exists():path=legacy
    return _model_settings(robot_id,json.loads(path.read_text()) if path.exists() else {})


def student_settings_path(robot_id):
    return ROOT/'.runtime'/'simulation-settings'/(robot_id+'.json')


def load_student_settings(robot_id):
    path=student_settings_path(robot_id)
    if path.is_file():
        return _model_settings(robot_id,json.loads(path.read_text()))
    return load_settings(robot_id)


def save_student_settings(robot_id,settings):
    path=student_settings_path(robot_id)
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile('w',dir=path.parent,delete=False,encoding='utf-8') as stream:
        temp=Path(stream.name)
        try:
            stream.write(settings.model_dump_json(indent=2)+'\n')
            stream.flush()
            os.replace(temp,path)
        finally:
            temp.unlink(missing_ok=True)
