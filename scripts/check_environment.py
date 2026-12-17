import os
from pathlib import Path
import importlib.metadata as md,json,sys
root=Path(__file__).resolve().parents[1]
result={'python':sys.version.split()[0],'packages':{},'frontend_built':(root/'frontend/dist/index.html').exists(),'urdf_present':(root/'frontend/public/urdf/piper/piper.urdf').exists(),'can_interfaces':[p.name for p in Path('/sys/class/net').iterdir() if (p/'type').read_text().strip()=='280'],'hardware_commands_sent':False}
result['models']={name:{'source':(root/'frontend/public/urdf'/name/(name+'.urdf')).is_file(),'built':(root/'frontend/dist/urdf'/name/(name+'.urdf')).is_file()} for name in ('piper','piper_x','nero','midi')}
for name in ('fastapi','uvicorn','numpy','scipy','python-can','piper-sdk','websockets','mujoco'):
    try:
        result['packages'][name]=md.version(name)
    except md.PackageNotFoundError:
        if name!='mujoco':raise
        result['packages'][name]=None
import piper_sdk
result['mujoco_matches_release'] = result['packages']['mujoco'] == '3.10.0'
sdk_versions=[d.version for d in md.distributions(name='piper-sdk')]
sdk_interfaces=['C_PiperInterface','C_PiperInterface_V2','C_PiperInterface_V3']
result['piper_sdk_interfaces']={name:hasattr(piper_sdk,name) for name in sdk_interfaces}
result['piper_sdk_matches_release']=sdk_versions==['0.7.0a1'] and all(result['piper_sdk_interfaces'].values()) and piper_sdk.PiperSDKVersion.PIPER_SDK_CURRENT_VERSION.value=='0.7.0a1'
print(json.dumps(result,ensure_ascii=False,indent=2))
if (os.getenv('PIPER_NATIVE')=='1' and not result['mujoco_matches_release']) or not result['piper_sdk_matches_release'] or not result['frontend_built'] or not result['urdf_present'] or not all(model['source'] and model['built'] for model in result['models'].values()):sys.exit(1)
