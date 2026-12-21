# Third-party notices

本项目包含本地模型副本、已构建依赖与离线安装 wheels。原始著作权和许可文件保存在 `licenses/`，分发时应一并保留。

- PiPER 关节模型沿用 piper_ros 随包 URDF。该仓库根许可证为 MIT（2024 RosenYin），description 包的 package.xml 许可字段为 TODO。彩色外观取自松灵 agx_arm_urdf 的标准 PiPER 和 70 mm 平行夹爪，按源 DAE 保留分件、漫反射颜色和法线，转换为索引 GLB。视觉仓库的 MIT 许可证保存在 nero/LICENSE.agx_arm_ros，输入版本及逐文件 SHA-256 记录在 model-provenance.json。
- PiPER X 使用松灵 agx_arm_urdf 的 PiPER X 关节树、100 mm 原装夹爪、彩色 DAE 与原版碰撞 STL。MIT 许可证、原 URDF/Xacro、源提交及每件资源 SHA-256 位于 piper_x/。本机只读反馈与现场验收后的写入使用包内 pyAgxArm 的 PiPER X 专属驱动及 AGX 夹爪接口，SDK 许可证见 nero_sdk/LICENSE。包内 pyAgxArm 的 version.py 仍为 1.0.0，但已同步上游 master 提交 d90e234（J6 限位：PiPER 各型号 ±170°、NERO −42°～50°），差异仅此一处；换电脑或升级时以上游提交号而非版本号核对。
- 松灵 piper-sdk 统一锁定为 MIT 许可的 0.7.0a1 预发布版。由同一官方 wheel 提供旧接口、V2 与 V3。离线安装包及内含许可分别位于 `vendor/wheels/`、`vendor/licenses/python/piper_sdk/`，发布来源及 SHA-256 见 `vendor/piper-sdk-wheel.json`。
- DejaVu Sans：用于 PDF 的嵌入式拉丁字符，保留其完整许可证。
- Droid Sans Fallback：Google Corp.，Apache-2.0；作为离线中文字体回退；未修改原字体。
- Blockly：Apache-2.0；Three.js/URDF Loader 等按各自包的许可保留。
- MuJoCo 3.10.0 及其 Python 依赖来自官方 PyPI wheels，下载来源和 SHA-256 见 `mujoco-wheels.json`。MuJoCo 的 Apache-2.0 及随包第三方许可见 `licenses/python/mujoco/`。
- 原生工位使用 `vendor/meshoptimizer/meshopt_decoder.cjs`，内容来自 npm 的 meshoptimizer 0.18.1 `meshopt_decoder.js`。MIT 许可见 `licenses/npm/meshoptimizer/LICENSE.md`。
- 内置虚拟腕部相机使用项目自绘的支架和外壳几何。固定关节位姿及外壳包围盒参数来自松灵 `agilexrobotics/agx_arm_sim` 提交 `f8cd8b147c75d59e14f90fb0646770eefa268ed0` 的 `agx_arm_description/urdf/piper_girpper_D435.urdf` 和 `nero_gripper_d435.urdf`。该描述包声明 MIT 许可。随项目提供的相机文件为 `backend/scenery/wrist-camera.urdf`。

| 类型 | 包 | 版本 | 许可声明 | 本地许可副本 |
| --- | --- | --- | --- | --- |
| npm | @asamuzakjp/css-color | 3.2.0 | MIT | 1 file(s) |
| npm | @csstools/color-helpers | 5.1.0 | MIT-0 | 1 file(s) |
| npm | @csstools/css-calc | 2.1.4 | MIT | 1 file(s) |
| npm | @csstools/css-color-parser | 3.1.0 | MIT | 1 file(s) |
| npm | @csstools/css-parser-algorithms | 3.0.5 | MIT | 1 file(s) |
| npm | @csstools/css-tokenizer | 3.0.4 | MIT | 1 file(s) |
| npm | @esbuild/linux-x64 | 0.25.12 | MIT | 0 file(s) |
| npm | @rollup/rollup-linux-x64-gnu | 4.69.3 | MIT | 1 file(s) |
| npm | @tweenjs/tween.js | 23.1.3 | MIT | 1 file(s) |
| npm | @types/estree | 1.0.11 | MIT | 1 file(s) |
| npm | @types/stats.js | 0.17.4 | MIT | 1 file(s) |
| npm | @types/three | 0.175.0 | MIT | 1 file(s) |
| npm | @types/webxr | 0.5.24 | MIT | 1 file(s) |
| npm | @webgpu/types | 0.1.74 | BSD-3-Clause | 1 file(s) |
| npm | agent-base | 7.1.4 | MIT | 1 file(s) |
| npm | blockly | 12.0.0 | Apache-2.0 | 0 file(s) |
| npm | cssstyle | 4.6.0 | MIT | 1 file(s) |
| npm | data-urls | 5.0.0 | MIT | 1 file(s) |
| npm | debug | 4.4.3 | MIT | 1 file(s) |
| npm | decimal.js | 10.6.0 | MIT | 1 file(s) |
| npm | entities | 6.0.1 | BSD-2-Clause | 1 file(s) |
| npm | esbuild | 0.25.12 | MIT | 1 file(s) |
| npm | fdir | 6.5.0 | MIT | 1 file(s) |
| npm | fflate | 0.8.3 | MIT | 1 file(s) |
| npm | html-encoding-sniffer | 4.0.0 | MIT | 1 file(s) |
| npm | http-proxy-agent | 7.0.2 | MIT | 1 file(s) |
| npm | https-proxy-agent | 7.0.6 | MIT | 1 file(s) |
| npm | iconv-lite | 0.6.3 | MIT | 1 file(s) |
| npm | is-potential-custom-element-name | 1.0.1 | MIT | 1 file(s) |
| npm | jsdom | 26.1.0 | MIT | 1 file(s) |
| npm | lru-cache | 10.4.3 | ISC | 1 file(s) |
| npm | lucide | 0.468.0 | ISC | 1 file(s) |
| npm | meshoptimizer | 0.18.1 | MIT | 1 file(s) |
| npm | ms | 2.1.3 | MIT | 1 file(s) |
| npm | nanoid | 3.3.20 | MIT | 1 file(s) |
| npm | nwsapi | 2.2.28 | MIT | 1 file(s) |
| npm | parse5 | 7.3.0 | MIT | 1 file(s) |
| npm | picocolors | 1.1.1 | ISC | 1 file(s) |
| npm | picomatch | 4.0.7 | MIT | 1 file(s) |
| npm | playwright | 1.58.2 | Apache-2.0 | 2 file(s) |
| npm | playwright-core | 1.58.2 | Apache-2.0 | 2 file(s) |
| npm | postcss | 8.5.34 | MIT | 1 file(s) |
| npm | punycode | 2.3.1 | MIT | 1 file(s) |
| npm | rollup | 4.69.3 | MIT | 1 file(s) |
| npm | rrweb-cssom | 0.8.0 | MIT | 1 file(s) |
| npm | safer-buffer | 2.1.2 | MIT | 1 file(s) |
| npm | saxes | 6.0.0 | ISC | 0 file(s) |
| npm | source-map-js | 1.3.0 | BSD-3-Clause | 1 file(s) |
| npm | symbol-tree | 3.2.4 | MIT | 1 file(s) |
| npm | three | 0.175.0 | MIT | 1 file(s) |
| npm | tinyglobby | 0.2.17 | MIT | 1 file(s) |
| npm | tldts | 6.1.86 | MIT | 1 file(s) |
| npm | tldts-core | 6.1.86 | MIT | 1 file(s) |
| npm | tough-cookie | 5.1.2 | BSD-3-Clause | 1 file(s) |
| npm | tr46 | 5.1.1 | MIT | 1 file(s) |
| npm | typescript | 5.8.3 | Apache-2.0 | 1 file(s) |
| npm | urdf-loader | 0.12.6 | Apache-2.0 | 0 file(s) |
| npm | vite | 6.3.5 | MIT | 1 file(s) |
| npm | w3c-xmlserializer | 5.0.0 | MIT | 1 file(s) |
| npm | webidl-conversions | 7.0.0 | BSD-2-Clause | 1 file(s) |
| npm | whatwg-encoding | 3.1.1 | MIT | 1 file(s) |
| npm | whatwg-mimetype | 4.0.0 | MIT | 1 file(s) |
| npm | whatwg-url | 14.2.0 | MIT | 1 file(s) |
| npm | ws | 8.23.1 | MIT | 1 file(s) |
| npm | xml-name-validator | 5.0.0 | Apache-2.0 | 1 file(s) |
| npm | xmlchars | 2.2.0 | MIT | 1 file(s) |
| python | absl_py | 2.3.1 | Apache-2.0 | 1 file(s) |
| python | annotated_types | 0.8.0 | MIT | 1 file(s) |
| python | anyio | 4.16.0 | MIT | 1 file(s) |
| python | click | 8.5.1 | BSD-3-Clause | 1 file(s) |
| python | etils | 1.13.0 | See wheel METADATA and included license files | 1 file(s) |
| python | exceptiongroup | 1.3.0 | See wheel METADATA and included license files | 1 file(s) |
| python | fastapi | 0.115.12 | See wheel METADATA and included license files | 1 file(s) |
| python | fsspec | 2026.1.0 | BSD-3-Clause | 1 file(s) |
| python | glfw | 2.10.0 | MIT | 2 file(s) |
| python | h11 | 0.16.0 | MIT | 1 file(s) |
| python | idna | 3.20 | BSD-3-Clause | 1 file(s) |
| python | importlib_resources | 6.5.2 | See wheel METADATA and included license files | 1 file(s) |
| python | mujoco | 3.10.0 | Apache-2.0 | 2 file(s) |
| python | numpy | 2.2.6 | Copyright (c) 2005-2024, NumPy Developers. | 4 file(s) |
| python | packaging | 26.4 | Apache-2.0 OR BSD-2-Clause | 3 file(s) |
| python | piper_sdk | 0.7.0a1 | MIT License | 1 file(s) |
| python | pydantic | 2.14.4 | MIT | 1 file(s) |
| python | pydantic_core | 2.50.5 | MIT | 1 file(s) |
| python | pyopengl | 3.1.10 | See wheel METADATA and included license files | 4 file(s) |
| python | python_can | 4.6.1 | LGPL-3.0-only | 1 file(s) |
| python | scipy | 1.15.3 | Copyright (c) 2001-2002 Enthought, Inc. 2003-2024, SciPy Developers. | 5 file(s) |
| python | starlette | 0.46.2 | BSD-3-Clause | 1 file(s) |
| python | typing_extensions | 4.16.0 | PSF-2.0 | 1 file(s) |
| python | typing_inspection | 0.4.5 | MIT | 1 file(s) |
| python | uvicorn | 0.34.3 | BSD-3-Clause | 1 file(s) |
| python | websockets | 15.0.1 | BSD-3-Clause | 1 file(s) |
| python | wrapt | 1.17.3 | BSD | 1 file(s) |
| python | zipp | 3.23.0 | MIT | 1 file(s) |

完整列表与相对路径见 `dependency-licenses.json`。部分纯元数据包未附独立 LICENSE 文件，原 wheel / npm 包元数据仍保留；这不自动改变上游许可。

项目自有代码采用根目录的 MIT 许可证。MIDI 模型的许可证据及品牌素材的分发范围见 `../docs/公开发布说明.md`。

### SCOUT MINI 园区

vendor/scout_park/sources.json 记录 AgileX ugv_gazebo_sim 的版本、URDF、两份 Collada 网格与包声明的来源及 SHA-256。scout/package.xml 声明 BSD，保留其原作者信息。scene.py 使用这些输入生成底盘惯性和按颜色拆分的 STL，badge.png、console.png 为项目园区贴图。派生场景在 frontend/web-assets/park 内，资源哈希见 manifest.json。包声明未注明 BSD 具体版本，公开再分发前需核实模型及标识的授权范围。
