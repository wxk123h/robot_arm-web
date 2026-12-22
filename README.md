# Robot Arm Web · Piper Blocks

面向机械臂教学的本地网页工作台。用 Blockly 编排动作，在三维视图里预演，再查看或导出对应的 Python。接入 Linux SocketCAN 的工位可读取真机反馈，并在验收后运行程序。

- **编程与示教**　关节运动、笛卡尔运动、夹爪、姿态库、变量、列表、循环和函数
- **仿真**　中央模型预演、运行时间轴、暂停与单步
- **浏览器与可选原生 MuJoCo 工位**　支持 PiPER、PiPER X、NERO，含网页示教、积木执行、物理碰撞和 RGB-D 视觉抓放。启动方式见 `docs/PiPER视觉工位.md`。
- **真机**　设备状态、关节反馈、末端操纵器、夹爪控制和关节轨迹录放
- **AI 编程**　可配置的模型 API，将自然语言转换为动作意图，经校验后生成 Blockly 和 Python

**MuJoCo 仿真演示 · 4 倍速**　桌面抓放 → 快递分拣 → SCOUT MINI 园区导航

![机械臂桌面抓放、传送带分拣与移动机器人园区导航](docs/mujoco-demo.gif)

## 快速开始

以下步骤面向 **Ubuntu 24.04 Desktop x86_64**。先登录 Ubuntu 图形桌面，再打开终端。准备阶段需要联网和 `sudo`。项目安装使用仓库里的预构建网页和离线 wheels，支持 Linux x86_64 上的 CPython 3.10 和 3.12（glibc ≥ 2.27）。

### 1. 安装系统依赖

```bash
sudo apt update
sudo apt install -y git ca-certificates python3 python3-venv
```

使用支持 WebGL 2 的浏览器。默认安装直接使用仓库内的 Blockly、物理仿真 Worker、MuJoCo 3.10.0 WASM 和七套场景，无需 Node.js、npm、Python MuJoCo 或额外下载模型。MIDI 支持普通运动学仿真。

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

安装脚本在项目目录创建或复用 `.venv`，从仓库附带的 wheels 安装网页后端。默认跳过 Python MuJoCo，保留已经安装的组件。服务在当前终端前台运行，按 `Ctrl+C` 停止。

### 4. 运行第一个网页仿真示例

在浏览器打开 `http://127.0.0.1:8000/`。首次打开时点 **开始使用 PiPER**，再依次点 **示例库 → Action · 目标与反馈 → 仿真运行**，等底部状态显示 **运行完成**。仿真模式无需配置 CAN 或 AI 密钥。

**配套课程**　服务版在顶栏切换机械臂后点「课程」。PiPER X、NERO、MIDI 各有九课，其中 YOLO 为概念课，其余八课可打开积木，也可从「示例库」进入。打开课程练习前先导出需要保留的工程。运动课使用普通仿真，运行后查看「日志」。

| 机型    | 圆弧和 IK 起始关节角（°） | 基座系圆心（mm） | IK 日志    |
| ------- | -------------------------- | ---------------- | ---------- |
| PiPER X | 0, 40, −50, 0, 15, 0      | 304, −46, 490   | J2、J3     |
| NERO    | 0, −30, 0, 60, 0, 10, 0   | −66, 30, 790    | J2、J4、J7 |
| MIDI    | 0, 65, −70, 0, −25, 0    | 112, −5, 301    | J2、J3     |

运动实验按默认模型设置设计，MIDI 以 Link6 原点为参考。MIDI 视觉课使用可编辑的样本值。PiPER、PiPER X 和 NERO 使用 MuJoCo 桌面工位，支持 RGB-D、OBB、几何抓取候选和三色分拣。第五课建议选择蓝长方块和 −20°。NERO 桌面仿真底座相对工位后移 140 mm，两种摆位均可练习 −20°、−25°、−30°。第九课先重置到标准摆位，再运行一次分拣。

### 5. 选择 MuJoCo 工位

安装和启动均会检查网页资源。三款桌面工位、三款快递工厂和 SCOUT MINI + PiPER 工业园区随 `frontend/web-assets/` 分发。原生园区和浏览器园区使用同一份场景。无需先导出或配置 `SCOUT_PARK_DIR`。

**快递工厂 · 动态分拣**　纯仿真空闲时在右侧 mujoco 面板直接选择「浏览器工厂」，或在下方「MuJoCo 原生工位」下拉框选择「原生工厂 · 快递动态分拣」再点击「打开原生窗口」，点击「自动分拣」。默认带速 40 mm/s，白袋进左箱、黑袋进右箱。「积木实验」提供基础与高级示例。详见 `docs/MuJoCo快递工厂.md`。

**浏览器版**　服务版选择 PiPER、PiPER X 或 NERO，进入右侧 mujoco 面板并点击「浏览器 MuJoCo」。网页自带 WASM 引擎，无需另装 Python MuJoCo。PiPER 可切换到 SCOUT MINI 工业园区，进入后先到达抓取区。纯静态部署使用 PiPER。

**原生窗口（可选）**　在项目根目录执行以下命令，安装配套 Python MuJoCo 3.10.0 后重启服务。仅原生窗口需要额外的系统依赖、图形桌面和 OpenGL。先停止正在运行的服务，在服务端图形桌面的终端操作。系统包安装需要联网，已安装时可跳过。

```bash
sudo apt install -y python3-tk nodejs libgl1 libegl1 libglfw3 libglx-mesa0 libgl1-mesa-dri
```

```bash
./install.sh --offline --native
./start.sh --robot piper
```

选择 PiPER 后，在「原生仿真场景」下拉框选择桌面或 SCOUT MINI + PiPER 工业园区，再打开原生窗口。切换前先退出工位。原生园区从起点启动，支持「到达抓取区」「返回起点」和「定点导航」。车辆对准抓取区并停稳后再进行视觉抓放。两端均可选工件和 GraspNet 课程倾角，再点击「抓放所选候选」。候选由 OBB 几何估算，不加载网络权重。

#### 开发者重建场景（可选）

修改模型或场景后，在已安装原生依赖的项目根目录运行 `./scripts/build_web_assets.sh`，重启服务并刷新页面。默认使用仓库内 `vendor/scout_park/`。仅在重建时可传入可信的替代园区源目录。单独检查资源可运行 `python3 scripts/check_web_assets.py`。如提示缺失或校验失败，请从同一提交恢复预构建前端和场景目录。

#### 原生视觉抓放

1. 在仿真模式选择 **PiPER、PiPER X 或 NERO**，点右侧 **mujoco → 打开原生窗口**。
2. 等待 MuJoCo 主窗口、俯视 RGB 窗口和腕部 RGB 窗口打开。两台虚拟相机随仓库提供，无需连接实体 D435 或下载相机 CAD。
3. 在网页的 **mujoco** 面板选择 **红方块**，点 **视觉抓放**，查看 **双指接触、离桌 ≥ 25 mm、放置区停稳** 的结果。点击 **重置摆位** 可重新演示，点击 **退出工位** 返回普通网页仿真。

操作与诊断见 `docs/PiPER视觉工位.md`。AI 编程需要自己的模型服务配置，实体机械臂需要按下文完成 CAN 绑定和工位验收。

| 机型    | 启动参数            | 真机驱动                                |
| ------- | ------------------- | --------------------------------------- |
| PiPER   | `--robot piper`   | 随项目提供的 pyAgxArm                   |
| PiPER X | `--robot piper_x` | pyAgxArm，使用 PiPER X 的模型和工位配置 |
| NERO    | `--robot nero`    | pyAgxArm，七轴                          |
| MIDI    | `--robot midi`    | piper-sdk 0.7.0a1，独立单臂驱动         |

同一页面只能有一个控制窗口。其他窗口可观察反馈，也可以在现场确认后从界面接管。

## 接入真机

### 1. 识别 USB-CAN

首次接入时，从项目根目录运行 `./can_list.sh`。

```bash
./can_list.sh
```

例如，一只刚插入的 USB-CAN 可能显示如下。

```text
检测到 1 个 CAN 接口。

接口名：can0
  状态：未启用（DOWN）
  比特率：未报告（通常尚未配置）
  驱动：gs_usb
  USB 位置：5-1:1.0
  适配器序列号：CAN-EXAMPLE-01
  设备端口：0
  设备 ID：0x0

绑定时输入已确认设备的「接口名」。完整设备信息可用 ./can_list.sh --json 查看。
```

- **接口名**由 Linux 分配。记下已确认接到目标机械臂的适配器「接口名」，用于下一步绑定。
- **未启用（DOWN）**表示 Linux 已识别接口，接口还没启用。**比特率未报告**在首次接入时很常见，后面的配置脚本会设置项目预设值。
- 出现多个接口时，按 **USB 位置、适配器序列号和设备端口** 核对接线。每个机型绑定自己的物理适配器或可独立识别的 CAN 通道。

### 2. 按机型保存绑定

选择与你的设备对应的一组。四个示例都是单独接入该机型，识别到的接口名均为 `can0`。如果你的列表显示其他名称，输入实际接口名。输出中的 `/path/to/robot_arm-web` 会显示为你电脑上的仓库路径。

#### PiPER

```bash
read -r -p '输入已确认的 CAN 接口名：' piper_can_interface &&
  ./can_bind.sh --robot piper --device "$piper_can_interface" --name can_piper
```

```text
输入已确认的 CAN 接口名：can0
已保存 piper → can_piper，配置文件 /path/to/robot_arm-web/config/connections.json
物理接口未修改。生成规则 /path/to/robot_arm-web/config/can/80-robot-can-piper.rules
```

#### PiPER X

```bash
read -r -p '输入已确认的 CAN 接口名：' piper_can_interface &&
  ./can_bind.sh --robot piper_x --device "$piper_can_interface" --name can_piper_x
```

```text
输入已确认的 CAN 接口名：can0
已保存 piper_x → can_piper_x，配置文件 /path/to/robot_arm-web/config/connections.json
物理接口未修改。生成规则 /path/to/robot_arm-web/config/can/80-robot-can-piper_x.rules
```

#### NERO

```bash
read -r -p '输入已确认的 CAN 接口名：' piper_can_interface &&
  ./can_bind.sh --robot nero --device "$piper_can_interface" --name can_nero
```

```text
输入已确认的 CAN 接口名：can0
已保存 nero → can_nero，配置文件 /path/to/robot_arm-web/config/connections.json
物理接口未修改。生成规则 /path/to/robot_arm-web/config/can/80-robot-can-nero.rules
```

#### MIDI

```bash
read -r -p '输入已确认的 CAN 接口名：' piper_can_interface &&
  ./can_bind.sh --robot midi --device "$piper_can_interface" --name can_midi
```

```text
输入已确认的 CAN 接口名：can0
已保存 midi → can_midi，配置文件 /path/to/robot_arm-web/config/connections.json
物理接口未修改。生成规则 /path/to/robot_arm-web/config/can/80-robot-can-midi.rules
```

看到「已保存」说明设备身份已写入 `config/connections.json`。此时系统里的接口仍保持原来的名称和状态，生成的 udev 文件也仍在项目目录里。

### 3. 启用和检查 CAN 接口

绑定成功后，执行对应机型的启用命令。脚本会设置接口名和项目预设比特率，并启用接口。启用成功后再运行检查。

**PiPER**

```bash
./can_up.sh --robot piper --apply && ./can_check.sh --robot piper
```

**PiPER X**

```bash
./can_up.sh --robot piper_x --apply && ./can_check.sh --robot piper_x
```

**NERO**

```bash
./can_up.sh --robot nero --apply && ./can_check.sh --robot nero
```

**MIDI**

```bash
./can_up.sh --robot midi --apply && ./can_check.sh --robot midi
```

接口已启用时，可只运行检查命令。以 PiPER 为例：

```bash
./can_check.sh --robot piper
```

启用时，终端会显示「已执行接口配置」或「接口名称、UP 状态和比特率已符合绑定配置」。检查通过时会显示所选机型对应的一行。

```text
piper → can_piper，UP / 1000000 bit/s，物理身份匹配。
piper_x → can_piper_x，UP / 1000000 bit/s，物理身份匹配。
nero → can_nero，UP / 1000000 bit/s，物理身份匹配。
midi → can_midi，UP / 1000000 bit/s，物理身份匹配。
```

### 4. 启动网页只读观察

如果已有网页服务在运行，先在原终端按 `Ctrl+C` 停止。选择已绑定并检查通过的机型启动。

| 机型    | 只读观察启动命令                          |
| ------- | ----------------------------------------- |
| PiPER   | `./start.sh --robot piper --hardware`   |
| PiPER X | `./start.sh --robot piper_x --hardware` |
| NERO    | `./start.sh --robot nero --hardware`    |
| MIDI    | `./start.sh --robot midi --hardware`    |

打开网页并切换到 **观察**，检查关节方向、反馈和实际机型。需要运行真机程序时，先按 [硬件验收清单](docs/硬件验收清单.md) 填写本机工位文件，再停止当前服务，执行：

```bash
./start.sh --robot piper --allow-motion --dry-run
./start.sh --robot piper --allow-motion
```

切到 **真机** 后，可操作右侧夹爪和示教控制。运行 Blockly 程序时，先查看预演结果并完成现场确认。真机初次试动应使用现场验收过的小幅动作，实体急停应随手可及。普通运动学预演检查关节和 TCP 范围。

## Python 导出

在右侧 **Python** 面板中选择视图。点击积木可以定位对应的语句，点击代码行可以定位积木。修改积木后自动更新，复制和下载使用当前显示的完整文件。网页执行文件中的 `run(arm)`，由当前工位处理运动、反馈、暂停和停止。运行前核对生成文件的摘要，工程有变化时需要重新生成。

| 视图 | 适用机型             | 下载文件                                                                         |
| ---- | -------------------- | -------------------------------------------------------------------------------- |
| 教学 | 全部                 | 动作函数在最上方。单文件依赖项目内的 `backend.agilex_blocks`，默认运动学预演。 |
| SDK  | PiPER、PiPER X、NERO | 包含对应机型的 SDK 接口、角度和夹爪单位转换，引用项目内驱动。                    |
| 完整 | PiPER、PiPER X、NERO | 包含运动学、规划、驱动与工位配置。使用轨迹积木时还需本机轨迹库。                 |

在项目根目录下预演单文件，将路径换为下载文件的位置。

```bash
.venv/bin/python /实际路径/piper_teaching.py
```

```bash
.venv/bin/python /实际路径/piper_sdk.py --preview
```

**下载教学包** 会把教学脚本、运动学运行库、当前机型 URDF、仿真参数和程序引用的轨迹放入 ZIP。在已安装 `requirements.txt` 依赖的 Python 环境中，解压后进入目录，运行其中的 `*_teaching.py` 即可。使用实时 RGB-D 的程序需要在网页打开原生 MuJoCo 工位。教学包提供运动学预演，物理接触和相机图像由原生工位提供。

在 SDK 或完整脚本中，省略 `--preview` 会进入交互式真机确认。真机脚本和网页真机服务互斥。包含轨迹回放的真机程序通过网页预演并确认。

## 轨迹与视觉积木

- 在 **姿态 → 关节轨迹** 选择轨迹，点击 **加入程序**，或在 **关节** 分类拖入回放积木。次数为 1～100，倍速为 0.25～2。轨迹以 ID 关联，改名后仍可使用。仿真支持两种来源，真机只接受同机型的真机反馈轨迹。
- 打开原生 MuJoCo 后，使用标准或高级模式的 **感知** 分类。可按“更新 RGB-D 识别 → 如果识别到蓝长方块 → 打印蓝长方块 OBB 中心 X”的顺序搭建。一次采集的各项值来自同一份识别结果。工件或相机移动后再次更新识别。
- OBB 中心、顶面高度与长宽高以毫米表示。长轴角从基座 +X 向 +Y 计，单位为度，表示物体方向。直立圆柱没有唯一长轴角。可用“识别到”判断可见性，读取不到目标时会报错。

## AI 编程

从编程方式下拉栏切到 **AI 编程 → API 设置**，填写服务商提供的 Base URL、API 密钥和模型 ID。例如 DeepSeek 可填写 `https://api.deepseek.com` 和 `deepseek-flash`。其他提供 Chat Completions 接口的服务也可使用，Base URL 是否带 `/v1` 以服务商文档为准。「测试模型连接」读取服务商的模型列表，模型 ID 也可以直接输入。

勾选「参考当前程序与姿态库」会把这些内容发给所配置的模型服务。密钥保存在本地 `.runtime/ai/config.json`。自然语言中的距离默认用厘米，积木与位置反馈使用毫米，工具朝向可用四元数 `[x, y, z, w]`。

## 目录

| 路径                               | 内容                                       |
| ---------------------------------- | ------------------------------------------ |
| `frontend/src/`                  | Blockly 编辑器、三维视图和设备面板         |
| `frontend/dist/`                 | 随仓库提供的可运行网页                     |
| `backend/`                       | FastAPI 服务、运动规划、方式切换和设备驱动 |
| `config/robots/`                 | 各机型的运动参数和工具模型配置             |
| `config/hardware/*.example.json` | 工位验收模板                               |
| `examples/`                      | 按机型提供的示例工程                       |
| `docs/`                          | 使用、接线、实训和发布文档                 |
| `vendor/`                        | SDK、模型、离线依赖及第三方许可            |
| `.runtime/`、`projects/`       | 本地运行数据和用户保存的工程               |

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
