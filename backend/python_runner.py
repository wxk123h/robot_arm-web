"""Run an exported Python program in a detached subprocess and report its output."""
import os
import secrets
import subprocess
import sys
import time
from pathlib import Path

from .config import ROOT


class PythonRuns:
    def __init__(self, keep=20):
        self.keep = keep
        self.runs = {}
        self.folder = ROOT / '.runtime' / 'python'

    def start(self, source, mode='sim'):
        self.folder.mkdir(parents=True, exist_ok=True)
        run_id = secrets.token_hex(6)
        script = self.folder / f'run-{run_id}.py'
        script.write_text(source, encoding='utf-8')
        log_path = self.folder / f'run-{run_id}.log'
        command = [sys.executable, str(script)] + (['--real'] if mode == 'real' else [])
        env = {**os.environ, 'PYTHONUNBUFFERED': '1'}
        with log_path.open('w', encoding='utf-8') as log:
            process = subprocess.Popen(command, cwd=str(ROOT), stdout=log, stderr=subprocess.STDOUT, env=env)
        self.runs[run_id] = {'proc': process, 'log': log_path, 'script': script,
                             'mode': mode, 'started': time.time()}
        for old in list(self.runs)[:-self.keep]:
            info = self.runs.pop(old)
            try:
                info['proc'].kill()
            except OSError:
                pass
        return run_id, script

    def status(self, run_id):
        info = self.runs.get(run_id)
        if info is None:
            return None
        code = info['proc'].poll()
        try:
            text = info['log'].read_text(encoding='utf-8', errors='replace')
        except OSError:
            text = ''
        return {'status': 'running' if code is None else 'finished', 'returncode': code,
                'output': text[-20000:]}

    def close(self):
        for info in self.runs.values():
            try:
                info['proc'].kill()
            except OSError:
                pass
