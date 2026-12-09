# PiPER / PiPER X / NERO / MIDI 图形化编程

浏览器里的积木编程环境，同一套页面支持仿真、真机反馈和真机执行。**真机执行不需要解锁码**：切到「真机」点执行即可，执行前只有一个确认勾选项。

- **仿真**：不连接硬件，用运动学模型预演。
- **真机**：直接驱动机械臂；右侧状态、三维视图显示实测反馈。

## 快速开始

    cd "$HOME/桌面/piper图像化编程网页"
    ./install.sh --offline      # 新电脑装一次
    ./start.sh                  # 仿真模式，打开 http://127.0.0.1:8000

服务在前台运行，按 Ctrl+C 结束。终端关掉但进程还在时：

    ss -ltnp | grep :8000
    kill 进程号

服务不会开机自启。`nohup` 或后台启动的进程不随终端退出，只能用 `kill` 结束。

## start.sh 参数

| 参数 | 作用 |
|---|---|
| （无） | 仿真模式，不打开 CAN |
| `--robot piper\|piper_x\|nero\|midi` | 选择机型，默认读 `config/connections.json` 的 `default_robot` |
| `--hardware` | **只读**打开 CAN：接收反馈，不使能、不发运动指令 |
| `--allow-motion` | **开放真机运动**：隐含 `--hardware`，需要已填写的验收文件 |
| `--can 接口名` | 显式覆盖本次使用的 CAN 接口，跳过绑定检查 |
| `--profile 配置文件` | 显式覆盖验收文件 |
| `--port 8000` / `--host 127.0.0.1` | 监听端口和地址 |
| `--dry-run` | 只解析并打印将要使用的接口和验收文件，不启动服务 |

启动后终端会打印模式，例如：

    模式：真机运动已开放。预演通过后可直接执行，无需解锁码。

## 机型与 SDK

| 机型 | 驱动 SDK | 说明 |
|---|---|---|
| PiPER | pyAgxArm 1.0.0（`vendor/nero_sdk`） | 固件档位按 `S-Vx.y-z` 自动对应，如 `S-V1.9-1 → v189` |
| PiPER X | pyAgxArm 1.0.0 | 独立轴系与 100 mm 夹爪 |
| NERO | pyAgxArm 1.0.0 | 七轴 |
| MIDI | 独立 piper_sdk 基类（`backend/drivers/midi_base.py`） | 单臂 v3 映射，J1 方向相反 |

PiPER / PiPER X / NERO 使用 `config/hardware/<机型>.json` 里的固件版本、速度、模型哈希和验收项。MIDI 使用自己的验收文件。

## 接入实体机械臂

以 PiPER 为例；PiPER X、NERO、MIDI 换对应机型名和设备。

### 1. 确认接口（每次开机后先做）

    ./can_list.sh

已绑定时会看到类似：

    can_piper  UP  bitrate=1000000  driver=gs_usb
      {"device_path": ".../5-1:1.0", "vendor_id": "1d50", "product_id": "606f", "serial": "..."}

- 名称正确、`UP`、`bitrate=1000000` → 已绑定，直接做第 3 步。
- 名称是 `can0` 之类的临时名，或 `DOWN` → 做第 2 步。
- 没有输出 → 适配器没插好；`lsusb` 里应能看到 `1d50:606f`。

### 2. 绑定并启用接口（每台电脑、每个 USB 口一次）

    ./can_bind.sh --robot piper --device can0 --name can_piper
    ./can_up.sh --robot piper              # 预览将执行的 ip 命令
    ./can_up.sh --robot piper --apply      # 确认后执行（非 root 自动 sudo）
    ./can_check.sh --robot piper

- `--device` 填 `can_list.sh` 本次列出的当前名称；照抄不存在的 `can0` 会报「没有找到 CAN 接口 can0」。
- 要在重插/重启后保持名称，再跑一次绑定并加 `--install-udev`（需要 sudo）。
- `can_check.sh` 通过时打印 `piper → can_piper，UP / 1000000 bit/s，物理身份匹配。`
- 接口 `BUS-OFF` 或错误状态先查供电、线序、共地和终端电阻。

### 3. 只读观察（第一次接真机先做）

    ./start.sh --robot piper --hardware

打开 http://127.0.0.1:8000，顶栏选机型 → **真机**，此时只显示反馈，不使能。命令行也能验证：

    ./read_state.sh --robot piper --can can_piper --duration 2

每 100 ms 一行 JSON，重点看 `error`：

- 第一行「尚未收到真实反馈」后消失 → 正常启动过程。
- 「反馈不完整或超过 100 ms」→ 线路、供电或终端电阻问题。
- 「机械臂错误码」或 J1–J6 故障标志 → 先按现场急停处理，再查本体。

### 4. 开放真机运动

验收文件 `config/hardware/piper.json` 必须存在且通过校验（`commissioned: true`、`operator`、五项 checks、固件版本、模型哈希、速度 1–30）。缺文件时启动报「缺少实际硬件验收配置」，退出码 2。

    ./start.sh --robot piper --allow-motion --dry-run   # 先确认接口和验收文件
    ./start.sh --robot piper --allow-motion

### 5. 一个目录只能有一个服务

`start.sh` 对 `.runtime/server.lock` 加锁。看到「此目录已有 Piper Blocks 服务」说明旧服务还在跑，按上面的 `kill` 结束，再启动。从只读换成运动模式必须重启服务，刷新网页不会改变已启动的模式。

## 真机手动控制

真机模式下所有手动操作都直接下发，不需要「规划并预演 → 执行真机」：

| 操作 | 行为 |
|---|---|
| 右侧六轴滑块 | 直接下发关节目标 |
| 手柄平移 / 旋转 | 按当前真机位姿解算后直接下发 |
| 关节环拖动 | 直接下发关节目标 |
| 归零 | 基于新鲜反馈直接回到全零目标 |

- 手柄出现前先在「示教」里唤出操纵器；如果要记录教学目标，操作走目标流，预览和记录都正常。
- 程序起点与上次仿真起点不同时，只打印一条提示，不会阻止执行。**建议上电后先点归零**。
- 显示：仿真下实心是仿真姿态、蓝色半透明是真机反馈；真机下只显示实体反馈。
- 急停、停止、掉线、切换机型会立即终止执行。失能前先支撑手臂和负载。

## Python 运行器

右侧 **Python** 标签把当前 Blockly 转换成独立 Python 文件，并可直接运行：

1. 面板上方显示生成的 `.py` 源码，可复制或下载。
2. 选择 **仿真** 或 **真机**。
3. 点 **▶ 运行**，下方输出区显示子进程的 stdout/stderr 和返回码。

实现：源码写入 `.runtime/python/run-<id>.py`，用项目 venv 的 Python 在独立子进程里执行，保留最近 20 次。真机运行沿用验收预演和确认流程。

> 真机模式会由子进程自己打开 CAN。如果网页服务本身以 `--allow-motion` 占着接口，两者会冲突；真机跑 Python 时建议网页服务用只读启动，或先停网页服务。

### 用导出的 Python 驱动真机

网页里点「下载 .py」得到的文件默认仿真。要驱动真机，在项目目录执行：

    cd "$HOME/桌面/piper图像化编程网页"
    ./can_check.sh --robot piper
    .venv/bin/python ~/下载/piper_program.py --real --can can_piper

- 不加 `--real` 只跑仿真；`--real` 才会打开硬件。
- 省略 `--can` 时脚本自己跑 `can_check.sh`，并按 `config/connections.json` 解析接口。
- 执行顺序固定：完整仿真预演 → 打印「仿真预演通过，开始真机执行…」→ 真机执行。不再询问解锁码。
- 前提：网页服务若以 `--allow-motion` 启动，先停掉，避免和脚本抢 CAN；`config/hardware/piper.json` 必须通过校验。
- 脚本内嵌的是导出时的工程快照，改积木后要重新导出。

导出的文件只保留机型、姿态、程序和夹爪单位；Blockly 的随机块 ID 和工作区布局不会写进去，JSON 部分可以直接阅读。

## AI 编程

“编排程序”旁的下拉栏可选 **Blockly** 或 **AI 编程**。切到 AI 编程后，在左侧面板填写 OpenAI-compatible 的 Base URL、API 密钥和模型，点“读取模型列表”检查连接后保存。

1. 选好机型，点“编写需求”，例如“以 20% 的速度把 J1 从 0° 转到 5°，等待 0.2 秒后归零，重复两次”。
2. “参考当前程序与姿态库”勾选时，会把当前指令和姿态发给配置的模型服务。
3. 点“生成并校验”，先查看说明、时长和积木；点“应用为积木并仿真”后结果才进入 Blockly。
4. AI 面板可恢复上一次应用前的程序，刷新后仍可恢复。

密钥保存在 `.runtime/ai/config.json`，页面显示脱敏状态；发布包不含该目录。

## 抓放实验

「抓放实验」标签用 MuJoCo（Linux x86_64 随包）或浏览器内的 Bullet 验证方块能否被夹住。仅在仿真中使用，不驱动真机。详见 `docs/桌面抓放实验.md`。

## 配置和文件

| 位置 | 内容 |
|---|---|
| `config/connections.json`、`config/can/` | 本机 CAN 绑定、接口和持久命名规则 |
| `config/robots/*.json` | 各机型速度、余量、工作空间、TCP、夹爪参数 |
| `config/hardware/*.json` | 现场验收文件；`*.example.json` 为模板 |
| `.runtime/python/` | Python 运行器的临时脚本和日志 |
| `.runtime/simulation-settings/` | 页面保存的仿真参数 |
| `projects/`、`examples/` | 服务端工程和示例 |
| `frontend/`、`backend/`、`vendor/` | 网页、运动服务与驱动、离线依赖和 SDK |
| `docs/` | 手册、验收和安全说明 |

## 故障排查

| 现象 | 处理 |
|---|---|
| 已连接但滑块/手柄不发指令 | 确认网页是**控制窗口**（另一窗口会只读），必要时点顶部接管 |
| 「六轴尚未全部使能」 | 先点一次动作让服务自动使能，仍失败检查驱动器 |
| 「驱动已锁止」 | 手动操作会自动解除可恢复的锁止；仍失败重启服务 |
| 操作一会儿就停 | 浏览器切到后台会中断心跳；保持页面在前台 |
| 启动报「缺少实际硬件验收配置」 | 补齐 `config/hardware/<机型>.json` |
| 启动报「此目录已有 Piper Blocks 服务」 | 结束旧进程后重启 |
| 网页打不开 | 服务没起或端口被占，`ss -ltnp \| grep :8000` |

## 测试、导出与发布

    ./test.sh                 # 后端与示例测试
    ./build_frontend.sh       # 重建前端（需要 Node >= 20）
    ./install.sh --dev        # 开发依赖
    python3 scripts/package_release.py --dry-run   # 检查发布内容

导出的 Python 程序默认仿真；独立运行时加 `--real` 即走真机，同样不需要解锁码：

    .venv/bin/python 导出的程序.py --real
