"""Finite PiPER / PiPER X observation through the bundled pyAgxArm SDK."""
import argparse
import json
import time
from pathlib import Path
from .config import ROOT
from .drivers.piper_x import PiperXDriver


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--can',default='can0')
    parser.add_argument('--robot',choices=('piper','piper_x'),default='piper')
    parser.add_argument('--duration',type=float,default=5)
    args=parser.parse_args()
    if not 0<args.duration<=60:parser.error('duration 必须在 0～60 秒')
    path=Path(ROOT)/'config/hardware'/f'{args.robot}.json'
    profile=json.loads(path.read_text()) if path.is_file() else {'robot_id':args.robot,'sdk_version':'1.0.0'}
    driver=PiperXDriver(args.can,False,profile)
    try:
        driver.connect();end=time.monotonic()+args.duration
        while time.monotonic()<end:
            state=driver.read_state().dict();state['firmware']=driver.firmware
            print(json.dumps(state,ensure_ascii=False),flush=True)
            time.sleep(.1)
    finally:driver.close()


if __name__=='__main__':main()
