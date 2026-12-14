# PiPER X

在顶栏选择 **PiPER X · 6 轴**。机型标识是 `piper_x`。PiPER X 保存自己的程序、姿态库、连接映射、仿真状态和硬件验收文件。

## 模型与夹爪

网页使用松灵 `agx_arm_urdf` 提交 `f6642ce0d7872c686f29c99e9e10cd23d1d49313` 下的 PiPER X 六轴关节树和原装 100 mm 平行夹爪。夹爪宽度为两指间的总开度；URDF 用两个 mimic 关节对称显示两指，各移动总开度的一半。夹爪座相对法兰绕 Z 转 90°。模型 TCP 取闭爪时两指关节原点的中心，沿 link6 的 Z 正方向 142.5 mm。实际安装工具的指尖工作点由现场标定确定。

| 关节 | 官方 X 网页模型范围（°，四舍五入） | 默认规划范围（°，含 2° 余量） |
|---|---:|---:|
| J1 | −150 ～ 150 | −148 ～ 148 |
| J2 | 0 ～ 180 | 2 ～ 178 |
| J3 | −170 ～ 0 | −168 ～ −2 |
| J4 | −89 ～ 89 | −87 ～ 87 |
| J5 | −89 ～ 89 | −87 ～ 87 |
| J6 | −120 ～ 120 | −118 ～ 118 |

当前规划与关节写入使用 X URDF 的 J6 ±120°。网页保留实际关节角和夹爪反馈。带工具的 TCP 与控制器上报法兰分别显示。使用统一 piper_sdk 0.7.0a1 的 X 工位，夹爪行程模式按 mm、固件力度按该 SDK 的 N·m 标注。

## 仿真与设备观察

仅在内存仿真中运行，默认以全零开始。

    ./start.sh --robot piper_x

在本机已绑定的 `can_piper` 观察真实 X。当前工位采用 `auto`，首次发送一个 `0x4AF` 固件信息查询，再依据数字版本选择 V2 或 V3。V3 生产工位只开放观察与仿真，关节和夹爪运动、角色写入都不可执行。

    ./start.sh --robot piper_x --hardware --can can_piper

若需要显式被动方式，从已知 V3 设备收五秒反馈，不发送信息查询。

    ./read_state.sh --robot piper_x --can can_piper --protocol V3 --duration 5

关节角使用 0x2A5～0x2A7，夹爪状态使用 0x2A8，独立法兰测量使用 0x2A2～0x2A4。法兰角为基座系下固定轴 XYZ 欧拉角。单姿态正解对照仅能核对该姿态对应的模型。检查控制权限、夹爪模式和新鲜度见 `docs/PiPER协议判版.md`。

## 复核资源

- 仿真/浏览器模型与原始碰撞 STL 位于 `frontend/public/urdf/piper_x/`。
- 模型源文件、许可证、来源提交和每件资源的 SHA-256 位于 `vendor/piper_x/`。
- 本机可用官方 Git 检出目录重新生成模型。使用项目已有前端依赖，命令从根目录运行。

      python3 scripts/prepare_piper_x_assets.py /你的本机路径/agx_arm_urdf

- 有记录好的接收帧时，可用脚本内置的 pyAgxArm 解码器离线重放。输入 JSON 的 `frames` 项形如 `[相对秒数, CAN整数ID, 十六进制DLC8数据]`。输出给出同组新报文的最大接收跨度，以及 X URDF 法兰和 MCU 法兰的误差。

      cd "/实际路径/robot_arm-web"
      export PATH="$PWD/.venv/bin:$PATH"
      python scripts/replay_piper_x.py "/实际路径/x-passive-can.json"
