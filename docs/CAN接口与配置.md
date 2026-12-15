# CAN 接口与网页配置

所有命令从项目根目录执行。本页以标准 PiPER 为例。根目录 `README.md` 的「接入真机」列出了 PiPER、PiPER X、NERO 和 MIDI 各自的绑定命令、保存成功输出及检查结果。

## 识别和绑定 USB-CAN

连接机械臂与对应的 USB-CAN 后运行：

```bash
./can_list.sh
```

按列表中的 USB 位置、设备序列号和设备端口确认适配器。输入「接口名」字段的实际值，将该设备绑定为 `can_piper`。排查设备身份时可用 `./can_list.sh --json` 读取完整字段。

```bash
read -r -p '输入已确认的 CAN 接口名：' piper_can_interface &&
  ./can_bind.sh --robot piper --device "$piper_can_interface" --name can_piper
```

`can_bind.sh` 将设备身份保存到 `config/connections.json`，并生成本机规则。绑定成功后启用接口，再检查名称、状态和设备身份。当前项目统一按脚本预设配置 `1000000 bit/s`。

```bash
./can_up.sh --robot piper --apply && ./can_check.sh --robot piper
```

绑定工具使用 Linux 的 iproute2。需要跨重插或重启保留接口名时，在对应的绑定命令中加 `--install-udev`，该步骤需要有权限安装 udev 规则。规则匹配绑定时的 USB 位置和设备身份，只负责接口命名。重插后若接口处于 `DOWN` 或尚未配置，使用上面的启用命令，再检查。多台机械臂应使用独立的 USB-CAN 身份和不同的接口名称。

## 先观察反馈

```bash
./start.sh --robot piper --hardware
```

在 `http://127.0.0.1:8000/` 切换到「观察」。先检查关节、夹爪、设备错误和反馈新鲜度。对于 PiPER 和 PiPER X，也可用命令行被动读取：

```bash
./read_state.sh --robot piper --can can_piper --duration 5
```

PiPER 和 PiPER X 当前使用 `vendor/nero_sdk/` 中的 pyAgxArm。只读入口使用绑定设备的被动接收通道。NERO 和 MIDI 使用各自的驱动，不使用上述 `read_state.sh` 命令。

## 填写验收文件并启用真机

从对应机型的模板新建工位配置。保留已经填写过的实际文件：

```bash
cp -n config/hardware/piper.example.json config/hardware/piper.json
```

填写实际固件版本、SDK 固件档位和操作员，再按 [硬件验收清单](硬件验收清单.md) 核对模型哈希、零位、TCP、急停、保持行为和工作区。完成现场验收后填写 `commissioned`。PiPER 和 PiPER X 的固件档位由随包 SDK 的 `resolve_firmware_profile` 规则确定，必须和实际固件匹配。

停止当前服务，预览启动配置后再启动：

```bash
./start.sh --robot piper --allow-motion --dry-run
./start.sh --robot piper --allow-motion
```

网页在真机程序执行前展示预演结果和现场确认。设备或工位变化时，停止原服务并换用对应的 `--robot`、接口和验收文件。重新打开网页会连接当前进程，切换服务的硬件权限需要重启。

## 文件位置

| 路径 | 用途 |
| --- | --- |
| `config/connections.example.json` | 四种机型的连接配置示例 |
| `config/connections.json` | 此计算机的设备身份、接口、比特率和验收路径 |
| `config/hardware/*.example.json` | 硬件验收模板 |
| `config/hardware/<机型>.json` | 此工位签认后的实际验收配置 |
| `config/robots/<机型>.json` | 工位的运动、开度、力度和 TCP 参数 |
| `config/can/` | 本机生成的 udev 规则 |
| `.runtime/simulation-settings/` | 在网页保存的本地仿真设置 |

`./start.sh --help` 列出全部选项。默认监听 `127.0.0.1:8000`。接口绑定、只读与真机运动分开配置，遇到反馈缺失或总线错误时先核对设备供电、线序、共地及终端电阻。
