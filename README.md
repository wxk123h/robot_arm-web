# Robot Arm Web · Piper Blocks

面向机械臂教学的本地网页工作台。用 Blockly 编排动作，在三维视图里预演，再查看或导出对应的 Python。接入 Linux SocketCAN 的工位可读取真机反馈，并在验收后运行程序。

- **编程与示教**　关节运动、笛卡尔运动、夹爪、姿态库、变量、列表、循环和函数
- **仿真**　中央模型预演、运行时间轴、暂停与单步
- **原生 MuJoCo 工位**　支持 PiPER、PiPER X、NERO，含网页示教、积木执行、物理碰撞和 RGB-D 视觉抓放。启动方式见 `docs/PiPER视觉工位.md`。
- **真机**　设备状态、关节反馈、末端操纵器、夹爪控制和关节轨迹录放
- **AI 编程**　可配置的模型 API，将自然语言转换为动作意图，经校验后生成 Blockly 和 Python

## 快速开始

准备 Git、Linux x86_64、带有 `venv` 的 Python 3.10 或 3.12，以及支持 WebGL 的浏览器。新环境建议使用 Python 3.12。仓库附带预构建网页和 Linux x86_64 离线 wheels。普通网页仿真无需 Node.js。使用原生 MuJoCo 工位需要图形桌面、支持 OpenGL 的驱动、Node.js 20 或更新版本和系统的 Python Tk（Ubuntu 的 `python3-tk`），相机窗口通过 Tk 显示。

### 1. 克隆仓库

```bash
git clone https://github.com/wxk123h/robot_arm-web.git
cd robot_arm-web
```

仓库处于私有状态时，克隆需要有读取权限的 GitHub 账号。

### 2. 离线安装并启动

```bash
./install.sh --offline
./start.sh --robot piper
```

安装脚本在项目下创建或复用 `.venv`，同时安装网页后端和 MuJoCo 3.10.0。发布包中包含 Python 3.10 和 3.12 的 Linux x86_64 wheels（glibc 2.27 或更新版本）。

### 3. 运行第一个示例

打开 `http://127.0.0.1:8000/`，选 **示例库 → Hello Piper → 仿真运行**。仿真模式无需配置 CAN 或 AI 密钥。服务在终端前台运行，按 `Ctrl+C` 停止。

### 4. 打开 MuJoCo 工位

在网页选择 **PiPER、PiPER X 或 NERO**，打开右侧 **mujoco → 打开原生窗口**。网页后端和原生工位默认使用同一个项目 `.venv`。原生工位会启动独立进程，支持物理接触、碰撞和 RGB-D 抓放。操作流程见 `docs/PiPER视觉工位.md`。

| 机型 | 启动参数 | 真机驱动 |
| --- | --- | --- |
| PiPER | `--robot piper` | 随项目提供的 pyAgxArm |
| PiPER X | `--robot piper_x` | pyAgxArm，使用 PiPER X 的模型和工位配置 |
| NERO | `--robot nero` | pyAgxArm，七轴 |
| MIDI | `--robot midi` | piper-sdk 0.7.0a1，独立单臂驱动 |

同一页面只能有一个控制窗口。其他窗口可观察反馈，也可以在现场确认后从界面接管。

## 接入真机

先根据 [CAN 接口配置](docs/CAN接口与配置.md) 识别并绑定本机的 USB-CAN。完成绑定后，以标准 PiPER 为例：

```bash
./can_check.sh --robot piper
./start.sh --robot piper --hardware
```

打开网页并切换到 **观察**，检查关节方向、反馈和实际机型。需要运行真机程序时，先按 [硬件验收清单](docs/硬件验收清单.md) 填写本机工位文件，再停止当前服务，执行：

```bash
./start.sh --robot piper --allow-motion --dry-run
./start.sh --robot piper --allow-motion
```

切到 **真机** 后，可操作右侧夹爪和示教控制。运行 Blockly 程序时，先查看预演结果并完成现场确认。真机初次试动应使用现场验收过的小幅动作，实体急停应随手可及。普通运动学预演检查关节和 TCP 范围。

## Python 导出

在右侧 **Python** 标签查看代码。PiPER、PiPER X 和 NERO 的「下载 .py」生成直调 SDK 脚本，程序动作集中在顶部的 `run(arm)`。先进入仓库根目录，用项目的 Python 预演。将示例路径替换为本机的实际路径。

```bash
cd "/实际路径/robot_arm-web"
export PATH="$PWD/.venv/bin:$PATH"
python "/实际路径/piper_sdk.py" --preview
```

直调 SDK 脚本背后的依赖由当前项目提供。省略 `--preview` 时，脚本会在交互终端询问是否执行真机动作，输入 `RUN` 后才继续。真机脚本与网页真机服务共用 CAN 接口，先停止网页真机服务。MIDI 下载的 `piper_program.py` 使用项目内运行器，默认仿真。

```bash
cd "/实际路径/robot_arm-web"
export PATH="$PWD/.venv/bin:$PATH"
python "/实际路径/piper_program.py"
```

支持的参数以下载文件的 `--help` 为准。

## AI 编程

从编程方式下拉栏切到 **AI 编程 → API 设置**，填写服务商提供的 Base URL、API 密钥和模型 ID。例如 DeepSeek 可填写 `https://api.deepseek.com` 和 `deepseek-flash`。其他提供 Chat Completions 接口的服务也可使用，Base URL 是否带 `/v1` 以服务商文档为准。「测试模型连接」读取服务商的模型列表，模型 ID 也可以直接输入。

勾选「参考当前程序与姿态库」会把这些内容发给所配置的模型服务。密钥保存在本地 `.runtime/ai/config.json`。自然语言中的距离默认用厘米，积木与位置反馈使用毫米，工具朝向可用四元数 `[x, y, z, w]`。

## 目录

| 路径 | 内容 |
| --- | --- |
| `frontend/src/` | Blockly 编辑器、三维视图和设备面板 |
| `frontend/dist/` | 随仓库提供的可运行网页 |
| `backend/` | FastAPI 服务、运动规划、方式切换和设备驱动 |
| `config/robots/` | 各机型的运动参数和工具模型配置 |
| `config/hardware/*.example.json` | 工位验收模板 |
| `examples/` | 按机型提供的示例工程 |
| `docs/` | 使用、接线、实训和发布文档 |
| `vendor/` | SDK、模型、离线依赖及第三方许可 |
| `.runtime/`、`projects/` | 本地运行数据和用户保存的工程 |

## 开发与文档

修改前端时，从项目根目录运行：

```bash
./build_frontend.sh
```

安装测试依赖并运行后端测试和示例检查：

```bash
./install.sh --dev
./test.sh
```

`./test.sh` 使用仿真和测试替身。完整入口见 [文档索引](docs/README.md)，二次分发前可查看 [公开发布说明](docs/公开发布说明.md)。

## 许可

项目自有代码采用 [MIT](LICENSE)。SDK、模型、字体和其他第三方文件各自沿用原许可，详见 [第三方声明](vendor/THIRD_PARTY_NOTICES.md)。MIDI 模型和随包品牌素材的公开分发授权尚待核实。
