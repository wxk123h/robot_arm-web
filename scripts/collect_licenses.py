from pathlib import Path
from zipfile import ZipFile
import json,hashlib,shutil,re
root=Path(__file__).resolve().parents[1];licenses=root/'vendor/licenses';items=[]
lock=json.loads((root/'frontend/package-lock.json').read_text())
for key,meta in lock.get('packages',{}).items():
    if not key or not key.startswith('node_modules/'):continue
    directory=root/'frontend'/key;name=key.removeprefix('node_modules/');copied=[]
    if not directory.exists():continue
    for f in directory.iterdir():
        if f.is_file() and re.match(r'^(licen[cs]e|copying|notice)',f.name,re.I):
            dest=licenses/'npm'/name.replace('/','__')/f.name;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(f,dest);copied.append(str(dest.relative_to(root)))
    items.append({'ecosystem':'npm','name':name,'version':meta.get('version'),'license':meta.get('license'),'files':copied})
seen=set()
for wheel in sorted((root/'vendor/wheels').glob('*.whl')):
    name,version=wheel.name.split('-')[:2]
    if (name,version) in seen:continue
    seen.add((name,version));copied=[]
    with ZipFile(wheel) as z:
        for f in z.namelist():
            if f.endswith('/'):continue
            if re.search(r'(^|/)(license[^/]*|copying[^/]*|notice[^/]*|[^/]+_copying[^/]*)$',f,re.I):
                dest=licenses/'python'/name/f;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(z.read(f));copied.append(str(dest.relative_to(root)))
        package_licenses = licenses/'python'/name
        supplemental = [*package_licenses.glob('source-*/license.txt'), *package_licenses.glob('native-*/LICENSE.md')]
        copied.extend(str(path.relative_to(root)) for path in sorted(supplemental))
        metadata=next(f for f in z.namelist() if f.endswith('.dist-info/METADATA'))
        text=z.read(metadata).decode('utf-8');version=re.search(r'^Version: (.+)$',text,re.M).group(1)
        license_value=re.search(r'^License(?:-Expression)?: (.+)$',text,re.M)
        items.append({'ecosystem':'python','name':name,'version':version,'license':license_value.group(1) if license_value else 'See wheel METADATA and included license files','files':copied})
(root/'vendor/dependency-licenses.json').write_text(json.dumps(items,ensure_ascii=False,indent=2))
lines=['# Third-party notices','', '本项目包含本地模型副本、已构建依赖与离线安装 wheels。原始著作权和许可文件保存在 `licenses/`，分发时应一并保留。','',
'- PiPER 关节模型沿用 piper_ros 随包 URDF。该仓库根许可证为 MIT（2024 RosenYin），description 包的 package.xml 许可字段为 TODO。彩色外观取自松灵 agx_arm_urdf 的标准 PiPER 和 70 mm 平行夹爪，按源 DAE 保留分件、漫反射颜色和法线，转换为索引 GLB。视觉仓库的 MIT 许可证保存在 nero/LICENSE.agx_arm_ros，输入版本及逐文件 SHA-256 记录在 model-provenance.json。',
'- PiPER X 使用松灵 agx_arm_urdf 的 PiPER X 关节树、100 mm 原装夹爪、彩色 DAE 与原版碰撞 STL。MIT 许可证、原 URDF/Xacro、源提交及每件资源 SHA-256 位于 piper_x/。本机只读反馈与现场验收后的写入使用包内 pyAgxArm 的 PiPER X 专属驱动及 AGX 夹爪接口，SDK 许可证见 nero_sdk/LICENSE。包内 pyAgxArm 的 version.py 仍为 1.0.0，但已同步上游 master 提交 d90e234（J6 限位：PiPER 各型号 ±170°、NERO −42°～50°），差异仅此一处；换电脑或升级时以上游提交号而非版本号核对。',
'- 松灵 piper-sdk 统一锁定为 MIT 许可的 0.7.0a1 预发布版。由同一官方 wheel 提供旧接口、V2 与 V3。离线安装包及内含许可分别位于 `vendor/wheels/`、`vendor/licenses/python/piper_sdk/`，发布来源及 SHA-256 见 `vendor/piper-sdk-wheel.json`。',
'- DejaVu Sans：用于 PDF 的嵌入式拉丁字符，保留其完整许可证。',
'- Droid Sans Fallback：Google Corp.，Apache-2.0；作为离线中文字体回退；未修改原字体。',
'- Blockly：Apache-2.0；Three.js/URDF Loader 等按各自包的许可保留。',
'- MuJoCo 3.10.0 及其 Python 依赖来自官方 PyPI wheels，下载来源和 SHA-256 见 `mujoco-wheels.json`。MuJoCo 的 Apache-2.0 及随包第三方许可见 `licenses/python/mujoco/`。',
'- 原生工位使用 `vendor/meshoptimizer/meshopt_decoder.cjs`，内容来自 npm 的 meshoptimizer 0.18.1 `meshopt_decoder.js`。MIT 许可见 `licenses/npm/meshoptimizer/LICENSE.md`。',
'', '| 类型 | 包 | 版本 | 许可声明 | 本地许可副本 |','| --- | --- | --- | --- | --- |']
for x in items:
    license_text=str(x['license'] or 'See package metadata').replace('|','/').replace('\n',' ')[:150]
    lines.append(f"| {x['ecosystem']} | {x['name']} | {x['version']} | {license_text} | {len(x['files'])} file(s) |")
lines+=['','完整列表与相对路径见 `dependency-licenses.json`。部分纯元数据包未附独立 LICENSE 文件，原 wheel / npm 包元数据仍保留；这不自动改变上游许可。','', '项目自有代码采用根目录的 MIT 许可证。MIDI 模型的许可证据及品牌素材的分发范围见 `../docs/公开发布说明.md`。']
(root/'vendor/THIRD_PARTY_NOTICES.md').write_text('\n'.join(lines)+'\n')
print('Recorded',len(items),'dependencies; license files',sum(len(x['files']) for x in items))
