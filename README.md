# Robot Arm Web · Piper Blocks

面向机械臂教学的本地网页工作台。用 Blockly 编排动作，在三维视图里预演，再查看或导出对应的 Python。接入 Linux SocketCAN 的工位可读取真机反馈，并在验收后运行程序。

- **编程与示教**　关节运动、笛卡尔运动、夹爪、姿态库、变量、列表、循环和函数
- **仿真**　中央模型预演、运行时间轴、暂停与单步
- **原生 MuJoCo 工位**　支持 PiPER、PiPER X、NERO，含网页示教、积木执行、物理碰撞和 RGB-D 视觉抓放。启动方式见 `docs/PiPER视觉工位.md`。
- **真机**　设备状态、关节反馈、末端操纵器、夹爪控制和关节轨迹录放
- **AI 编程**　可配置的模型 API，将自然语言转换为动作意图，经校验后生成 Blockly 和 Python

## 快速开始

以下步骤面向 **Ubuntu 24.04 Desktop x86_64**。先登录 Ubuntu 图形桌面，再打开终端。准备阶段需要联网和 `sudo`。项目安装使用仓库里的预构建网页和离线 wheels，支持 Linux x86_64 上的 CPython 3.10 和 3.12（glibc ≥ 2.27）。

### 1. 安装系统依赖

```bash
sudo apt update
sudo apt install -y git ca-certificates python3 python3-venv python3-tk nodejs libgl1 libegl1 libglfw3 libglx-mesa0 libgl1-mesa-dri
```

使用支持 WebGL 2 的浏览器，例如 Ubuntu Desktop 自带的 Firefox。如果尚未安装浏览器，可执行 `sudo snap install firefox`。原生 MuJoCo 和两个 RGB 窗口会在运行服务的电脑上弹出，需要该电脑的图形桌面和 OpenGL。Ubuntu 24.04 软件源的 Node.js 18 可用于原生工位的模型转换。

只运行普通网页仿真时，系统软件包只需 `git ca-certificates python3 python3-venv`，另需浏览器。

### 2. 克隆仓库

```bash
git clone https://github.com/wxk123h/robot_arm-web.git
cd robot_arm-web
```

仓库处于私有状态时，请先在 Git 中配置有仓库读取权限的 GitHub HTTPS 凭据，再执行克隆。

### 3. 离线安装并启动

```bash
./install.sh --offline
./start.sh --robot piper
```

安装脚本在项目目录创建或复用 `.venv`，从仓库附带的 wheels 安装网页后端和 MuJoCo 3.10.0。服务在当前终端前台运行，按 `Ctrl+C` 停止。

### 4. 运行第一个网页仿真示例

在浏览器打开 `http://127.0.0.1:8000/`。首次打开时点 **开始使用 PiPER**，再依次点 **示例库 → Hello Piper → 仿真运行**，等底部状态显示 **运行完成**。仿真模式无需配置 CAN 或 AI 密钥。

### 5. 打开 MuJoCo 工位并运行视觉抓放

1. 在仿真模式选择 **PiPER、PiPER X 或 NERO**，点右侧 **mujoco → 打开原生窗口**。
2. 等待 MuJoCo 主窗口、俯视 RGB 窗口和腕部 RGB 窗口打开。两台虚拟相机随仓库提供，无需连接实体 D435 或下载相机 CAD。
3. 在网页的 **mujoco** 面板选择 **红方块**，点 **视觉抓放**，查看 **双指接触、离桌 ≥ 25 mm、放置区停稳** 的结果。点击 **重置摆位** 可重新演示，点击 **退出工位** 返回普通网页仿真。

操作与诊断见 `docs/PiPER视觉工位.md`。AI 编程需要自己的模型服务配置，实体机械臂需要按下文完成 CAN 绑定和工位验收。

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

修改前端时，使用 Node.js 20 或更新版本和 npm，在项目根目录运行以下命令。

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
