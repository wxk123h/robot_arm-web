"""Build a relocatable teaching runtime with one robot model and no station credentials."""
from io import BytesIO
from zipfile import ZIP_DEFLATED, ZipFile

from ..block_resources import references
from ..config import ROOT, load_student_settings
from ..safety import ProgramError
from ..models import robot_profile

FILES = (
    'LICENSE', 'backend/__init__.py', 'backend/agilex_blocks/__init__.py',
    'backend/block_resources.py', 'backend/config.py', 'backend/interpreter.py',
    'backend/joint_trajectories.py', 'backend/kinematics.py', 'backend/models.py',
    'backend/planner.py', 'backend/safety.py', 'backend/drivers/__init__.py',
    'backend/drivers/base.py', 'backend/drivers/mock.py',
)
NOTICES = {
    'piper': 'vendor/licenses/piper_ros-MIT.txt',
    'piper_x': 'vendor/piper_x/LICENSE',
    'nero': 'vendor/nero/LICENSE.agx_arm_ros',
    'midi': 'vendor/midi/model-provenance.json',
}


def teaching_archive(robot, project, source, recorder):
    ids = {node['trajectory_id'] for node in references([project.get('program', []), project.get('functions', {})])
           if node.get('op') == 'trajectory'}
    model = 'frontend/public' + robot_profile(robot)['urdf']
    settings = load_student_settings(robot)
    stream = BytesIO()
    with ZipFile(stream, 'w', compression=ZIP_DEFLATED) as package:
        package.writestr(source.filename, source.text)
        total = 0
        for ident in sorted(ids):
            path = recorder._path(robot, ident)
            try:
                total += path.stat().st_size
                if total > 48 * 1024 * 1024:
                    raise ProgramError('JOINT_FILE', '引用轨迹超过 48 MB，请分开打包。')
                package.write(path, f'.runtime/joint-trajectories/{robot}/{path.name}')
            except OSError as error:
                raise ProgramError('JOINT_FILE', '所选轨迹已失效，请重新选择。') from error
        for name in (*FILES, model, NOTICES[robot]):
            package.write(ROOT / name, name)
        package.writestr(f'config/robots/{robot}.json', settings.model_dump_json())
        locked = (ROOT / 'requirements/requirements-lock.txt').read_text().splitlines()
        packages = [line for line in locked if line.startswith(('scipy==', 'numpy==', 'pydantic=='))]
        package.writestr('requirements.txt', '\n'.join(packages) + '\n')
    return stream.getvalue()
