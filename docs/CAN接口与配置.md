# CAN 接口与网页配置

以下流程用于 Linux SocketCAN。先识别 USB-CAN，再将物理身份绑定到机型，检查接口后启动网页接收。绑定工具与网页共用 `config/connections.json`。本机接入的实体设备为 PiPER X，验收时接口名为 `can_piper`。换电脑后按新电脑枚举的 USB 身份绑定。

## 1. 配置文件各自的用途

| 文件 | 内容 | 修改入口 |
|---|---|---|
| config/connections.json | 默认机型、CAN 逻辑名称、USB 与通道身份、比特率、验收文件路径 | can_bind.sh 记录身份，default_robot 可手动设置 |
| config/robots/piper.json | PiPER 的速度、软件余量、工作空间、TCP、夹爪等 | 控制机基准参数文件 |
| config/robots/piper_x.json | PiPER X 的专属轴系、关节范围、100 mm 原装夹爪与工具参数 | 控制机基准参数文件 |
| config/robots/nero.json | NERO 的运动参数，夹爪力单位 N | 控制机基准参数文件 |
| config/robots/midi.json | MIDI 的运动参数，末端参考为 Link6 | 控制机基准参数文件 |
| config/hardware/*.example.json | 四种机型的硬件验收模板 | 复制后按实机填写 |
| config/hardware/piper.json 等 | 现场实际固件、模型哈希、检查项和操作员 | 现场验收后填写 |
| config/can/80-robot-can-*.rules | 当前电脑导出的持久命名规则 | can_bind.sh 自动生成 |

原有根目录 config.json 已迁入 config/robots/piper.json，值保持原样。程序仍能读取旧位置的设置，两个位置同时存在时优先使用 config/robots/。网页仿真/只读练习设置单独保存在 .runtime/simulation-settings/，真机实训使用工位基准参数。

## 2. 枚举和核对设备

先连接目标机械臂的独立 USB-CAN，并用下列命令查看接口。此命令读取系统状态。

    ./can_list.sh

结构化结果可用下列命令读取。

    ./can_list.sh --json

每个设备显示当前接口名、UP/DOWN、比特率、驱动、sysfs 物理路径、USB 身份及可用的通道属性。通过 USB 位置或序列号确认机械臂与适配器的对应关系。can0、can1 的编号可能随插入顺序改变，应以本次枚举的物理身份核对。

工具依赖系统的 python3、iproute2；持久命名还使用 udevadm。缺少工具时会报出具体命令。系统包需要通过目标电脑的系统软件源安装。

## 3. 保存机型绑定

下例用于新电脑。先用 USB 身份确认 `can0` 对应 PiPER X，再保存它的逻辑名。已经绑定的工位直接进入第 5 节检查。

    ./can_bind.sh --robot piper_x --device can0 --name can_piper

标准 PiPER 的机型参数为 `--robot piper`。另接 NERO 或 MIDI 时使用对应机型和唯一的接口名。

    ./can_bind.sh --robot nero --device can1 --name can_nero
    ./can_bind.sh --robot midi --device can2 --name can_midi

绑定命令写入本项目的 JSON 和规则文件。它将接口名与物理设备路径、通道及可用的 USB 身份共同保存。同一设备不能同时绑定两种机型；接口名称也不能重复。多个通道缺少可区分身份时会报错。

接口名最长 15 个字符，建议使用 can_piper、can_nero、can_midi。默认 bitrate 为 1000000。

## 4. 预览并启动指定接口

先查看将执行的命令。

    ./can_up.sh --robot piper_x

确认目标后应用。

    ./can_up.sh --robot piper_x --apply

工具重新枚举设备，按记录的物理身份匹配唯一接口，然后对 DOWN 的目标接口执行改名、设置 1 Mbps 和 UP。所需 ip 命令会在普通用户运行时通过 sudo 执行。

如果已经是正确名称、正确比特率且状态正常的 UP 接口，命令直接报告符合配置。如果 UP 接口的名称或比特率不符，则会要求先停止使用该接口的程序并人工关闭该目标接口，再重新运行。可以在确认对应关系后使用下列形式关闭单个接口。

    sudo ip link set dev 实际目标接口 down

接口进入 BUS-OFF 或错误状态时，先检查供电、CAN 线序、共同地、终端电阻和线路占用，再决定是否重新启动该接口。

## 5. 检查与网页只读接入

    ./can_check.sh --robot piper_x
    ./start.sh --robot piper_x --hardware

启动前检查设备身份、绑定名称、1 Mbps 与总线状态。PiPER 和 PiPER X 的 `protocol: auto` 都使用同一份 `piper-sdk==0.7.0a1`。每个服务首次连接该适配器身份时以标准 ID `0x4AF` 发送一次固件信息查询，内容为 `01 00 00 00 00 00 00 00`。按完整数字版本比较，低于 `S-V1.8-8` 使用 V2，达到或高于该版本使用 V3。页面显示实际协议、固件证据和 SDK 类。相同适配器的后续读取复用该次查询结果。超时、应答不完整或与已填工位信息冲突时保持锁定。

要求主机 TX 计数完全不增加，且已知设备为 V3 时，可以在项目根目录执行以下有限时长的显式被动观察。要用网页执行同样的被动观察，启动时明确传入对应的 V3 配置。两个入口均只接收数据，协议来源显示为人工配置。

    ./read_state.sh --robot piper_x --can can_piper --protocol V3 --duration 5

    ./start.sh --robot piper_x --hardware --profile config/hardware/piper_x.v3.example.json

标准 PiPER 的已知 V2 工位可使用 `--profile config/hardware/piper.v2.example.json` 配合 `--hardware` 做被动观察。NERO 的 `--robot nero` 和 MIDI 的 `--robot midi` 使用各自的驱动与绑定。

网页打开后，在“运动与工作空间设置”的“设备连接”区查看配置接口和本次启动实际接口。连接信息可单独刷新，运动参数正在编辑的值继续保留。“已请求硬件接收”表示启动方式，实时设备连接情况仍以反馈状态为准。

网页切换机型会切换工程、运动参数和仿真模型。实际硬件对象仍与本次启动时选定的机型、接口绑定。需要观察另一种实际机械臂时，结束当前服务后按对应 --robot 重新启动。

## 6. 重插与重启后的逻辑名称

需要在重插或重启后使用固定名称时，将绑定命令加上 --install-udev。

    ./can_bind.sh --robot piper_x --device can_piper --name can_piper --install-udev

如果尚未执行 can_up，--device 应填写当前枚举出的名称，例如 can0。安装规则需要 sudo。工具仅安装对应机型的规则并重载规则；重新插入适配器或重启电脑后由 udev 命名，不主动触发现有网络设备。

规则文件同时留在 config/can/。规则匹配本机物理 USB 位置及通道，可能还包含序列号和厂商/产品标识。更换电脑、USB 插口或适配器后重新枚举并绑定。

udev 固定的是名称。每次启动后仍先运行 can_up.sh 的预览和 --apply，再运行 can_check.sh 检查比特率与 UP 状态。

## 7. 硬件验收配置与运动入口

缺少验收文件时，PiPER 与 PiPER X 的观察入口使用自动判版。准备新的 V2 运动工位时，先核对设备身份和实际版本，首次建档使用对应模板。已填写的工位文件应保留。

    cp -n config/hardware/piper.example.json config/hardware/piper.json

PiPER X 的模板是 piper_x.example.json，NERO、MIDI 分别使用 nero.example.json、midi.example.json。填写实际固件、操作员、模型 SHA-256、校准与停止行为检查项。模板中的 commissioned 初始为 false，应在现场验收完成后才改为 true。

判为 V3 的 PiPER / PiPER X 工位只开放真实反馈与仿真。网页的真机运动、夹爪执行和原生角色写入在该工位均锁定，解锁码也不会开放这些操作。V2 工位须核对实际固件、模型哈希、操作员及其他验收项，才可另行使用可写服务。NERO 的 firmware_profile 与实际固件对应，MIDI 使用同一 0.7.0a1 的旧接口与专属 J1 映射。协议选择、V3 夹爪单位与来源详见 `docs/PiPER协议判版.md`。

默认实际验收文件路径来自 connections.json。解析结果可先检查。

    ./start.sh --robot piper --allow-motion --dry-run

在设备及验收配置准备好后，已验收且判为 V2 的标准 PiPER 运动入口为下列形式。

    ./start.sh --robot piper --allow-motion

网页仍要求新鲜完整反馈、控制权、心跳、规划预演和执行确认。绑定 CAN 与安装 udev 规则各自管理网络接口，在网页确认框中输入 README 开头的固定解锁码，即可放行本次动作。

## 8. 显式覆盖与默认机型

default_robot 决定 ./start.sh 的初始机型；--robot 可覆盖。--can 和 --profile 可显式覆盖本次启动的接口和验收文件，网页连接区会显示实际使用的值。

    ./start.sh --robot piper --hardware --can 已核对的接口名

显式 --can 使用用户给出的接口，启动入口跳过配置绑定检查，后续仍执行协议判版及反馈检查。常规使用建议先通过绑定流程，使连接记录与实际接口一致。

./start.sh --dry-run 只解析并显示配置。仿真不要求 CAN 绑定，配置未填写时仍可直接 ./start.sh。

原 can_setup.sh 入口现在转到 can_up.sh，支持 --robot 和 --apply，默认显示计划。旧的 can_setup.sh can0 形式会提示先绑定并指定机型。

## 9. 分享与换电脑

config/connections.example.json 为未绑定模板。换电脑后重新识别接口和 USB 身份；运动参数可以随工程带走，真实工具标定与硬件验收需要核对现场设备。

打包脚本将本机 connections.json、生成的 udev 规则、已填写的硬件验收文件、用户工程和运行记录排除在发布包外；原件留在当前项目。运行时没有 connections.json 时会使用四种机型均未绑定的默认配置。

绑定脚本与网页流程使用了 fake sysfs 和 Mock 回归。本机 PiPER X 已在 `can_piper` 接口采集过被动关节、夹爪和法兰反馈。更换适配器或 USB 端口后需重新核对物理身份。
