# PiPER / PiPER X 固件与 SDK

标准 PiPER 和 PiPER X 共用项目锁定的 `piper-sdk==0.7.0a1`。这是预发布版。网页中的型号选择决定 URDF、关节限位和 TCP；固件探测决定使用哪一个 SDK 接口类。检测信息可在右栏「状态」和「设备与服务」查看。

| 实测固件 | 解析接口 | 本版使用范围 |
|---|---|---|
| 早于 S-V1.8-8 | `C_PiperInterface_V2` | 观察、仿真。逐项验收的 V2 工位可以启用原有预演、解锁、确认执行流程 |
| S-V1.8-8 及以后 | `C_PiperInterface_V3` | 观察与仿真。关节运动、夹爪驱动、使失能和主从角色写入在真机接口处锁定 |
| 超时、版本记录不完整、机型或验收固件不匹配 | 不绑定运动接口 | 查看诊断并核对接线和工位配置 |

## 当前 PiPER X 工位

在项目根目录启动本机当前的 PiPER X。USB-CAN 已由现场配置为 `can_piper`。

    ./start.sh --robot piper_x --hardware --can can_piper

`config/hardware/piper_x.json` 当前使用 `protocol: auto`，预期版本为 `1.8-8`。首次连接以经典 CAN 标准帧向 `0x4AF` 发送一次信息查询，数据为 `01 00 00 00 00 00 00 00`，最长等待 1 秒，随后按十进制主、次、修订号判版。该查询不启用电机或夹爪。服务在同一网卡身份下缓存结果，页面刷新、读取状态与重连不会重复查询。查询失败也缓存；重新启动服务或更换有独立身份的适配器会形成新的检测会话。标准 PiPER 的工位配置独立保存，使用标准款的模型和现场验收记录。

若现场要求主机连信息查询帧也不发送，使用下面的显式被动观察命令。此时操作者选择 V3，SDK 只解析收到的数据，固件显示值取决于现场是否主动广播完整版本。本机单调时间分别追踪关节、法兰和夹爪报文的新鲜度。

    ./read_state.sh --robot piper_x --can can_piper --protocol V3 --duration 5

网页也可用 `--profile config/hardware/piper_x.v3.example.json` 显式启动同样的被动 V3 观察。更换工位或重新安装请检查 `config/connections.json` 的适配器标识。通用的 `config/hardware/piper.example.json` 和 `config/hardware/piper_x.example.json` 提供自动判版模板。

## 夹爪、关节与现场证据

- V3 从 `GetArmGripperMsgs_V3()` 读取 `0x2A8`。第八字节为 0 时，位置读数的单位为 0.001 mm。第八字节为 1 时，读数的单位为 0.001°。此时网页报告角度，毫米开度为未知。其它模式也不能解释成毫米。
- 0.7.0a1 的报文定义将带符号的夹爪力度读数标为 0.001 N·m。界面按该 SDK 口径显示扭矩。夹爪零点、几何和标定决定指尖实际夹持力。独立的 Bullet 抓放课堂显示求解得到的接触力，单位 N。
- 真机关节使用 `0x2A5`～`0x2A7`，法兰使用 `0x2A2`～`0x2A4`。关节只读值保留正负与测量值。核对 X 型零位时，J2、J3 等靠近边界的读数可能落在 URDF 范围外，此时需核对机械零点与坐标映射。V3 新增的 IK 报文有单独的报文 ID。
- `ctrl_mode=0x00` 表示待机。六轴和夹爪的使能状态分别取对应的驱动器反馈位。总线上观察到示教主臂目标流时，网页的独立运动路径会拒绝控制。
- 保存的旧 `pyAgxArm` PiPER X 配置仅用于显式只读兼容，其历史 SDK 将力度字段标为 N。配置参考 `config/hardware/piper_x.pyagxarm.example.json`。NERO 继续使用其专用驱动。

离线重放使用 pyAgxArm 解码保存的接收帧，可对照 X 的关节映射和法兰计算。V3 反馈的被动观察按上面的 `read_state.sh` 命令执行。

    cd "/实际路径/robot_arm-web"
    export PATH="$PWD/.venv/bin:$PATH"
    python scripts/replay_piper_x.py "/实际路径/x-passive-can.json"

版本门槛和接口来自松灵官方 SDK 的说明。轮子、许可证和哈希随包保存。现场闭环运动、夹爪夹持力和双臂跟随需要相应实物验收。[松灵 piper_sdk](https://github.com/agilexrobotics/piper_sdk) · [PyPI 的 0.7.0a1 发行记录](https://pypi.org/project/piper-sdk/0.7.0a1/)
