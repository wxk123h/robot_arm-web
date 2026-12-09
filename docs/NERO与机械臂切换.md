# PiPER 与 NERO 网页

顶栏“机械臂”选择 PiPER 或 NERO。切换前停止正在运行或暂停的程序，以及正在进行的预演。切换成功后网页重新载入该机械臂的工程。每种机械臂分别保存程序、姿态库、参数和仿真状态。旧的六轴工程按 PiPER 读取，工程文件带有 robot_id，打开另一机型的工程时会提示先切换型号。

中央画布显示当前机械臂、工具坐标和操作手柄。记录的姿态名称和坐标轴已从画布移除，右侧“姿态”栏提供卡片切换和缩略图。PiPER 在新启动的仿真中默认显示六关节全零。三维底部“归零”在仿真中执行回零，在真机模式先规划并预演，显示本次限位允许的目标角，确认解锁后执行。真机反馈以实际反馈角度显示。

NERO 使用标准单臂、底座朝下和原装平行夹爪，新启动的仿真默认七关节全零。全零伸直时肘部冗余环暂不可用，弯曲 J4 后可继续调整肘部。J1～J7 均可用数值或关节手柄调整，末端手柄支持位置和方向。启用“肘部冗余”后拖动紫色肘部环，可调整肩腕轴周围的臂角，求解时约束原来的工具位置和方向。接近伸直、限位或无解的位置可能无法继续改变臂角，可回拖到有效范围或找回手柄。

姿态库、全关节动作、单关节动作、到位条件、反馈数值和保存文件均按当前机型的关节数工作。NERO 原装夹爪最大模型开度为 100 mm，PiPER 为 70 mm。NERO SDK 的夹持力单位为 N，PiPER 旧 SDK 接口单位为 N·m。网页按所选机型标注单位，默认控制上限为 0.5，各机型的值应结合设备验收设置。预演检查关节范围、速度和 TCP 工作空间，当前仍为运动学与一阶跟随仿真。

## 软件启动

在新终端执行下列命令，默认打开 PiPER，可在网页切换 NERO。

    cd /home/agilex/桌面/piper图像化编程网页
    ./start.sh

直接以 NERO 仿真启动。

    cd /home/agilex/桌面/piper图像化编程网页
    ./start.sh --robot nero

PiPER 参数使用 config/robots/piper.json，NERO 参数使用 config/robots/nero.json。服务器保存的 PiPER 工程位于 projects/，NERO 工程位于 projects/nero/。NERO 示例位于 examples/nero/，可从网页示例库打开。

## 真机接口与验收状态

标准 PiPER 使用统一版本 piper-sdk 0.7.0a1 的 V2 接口。选择 PiPER X 的 S-V1.8-8 工位时，对应驱动从同一 SDK 加载 V3 接口。NERO 适配器使用项目中保存的 pyAgxArm，其 version.py 仍为 1.0.0，但内容已同步上游 master 提交 d90e234：J6 限位改为 NERO −42°～50°、PiPER 各型号 ±170°，与上游的差异只剩这一处，核对时请认提交号而不是版本号。固件配置与实际查询结果需一致。源码支持配置 default/1.10、v111/1.11、v112/1.12、v120/1.20、v121/1.21。其他固件版本需核对 SDK 与现场设备后再配置。

只读观察命令如下，CAN 名称应填写现场实际接口。只读模式连接接收通道，不使能、不发送运动指令，也不查询固件。

    cd /home/agilex/桌面/piper图像化编程网页
    ./start.sh --robot nero --hardware --can can0

config/hardware/nero.example.json 提供 NERO 验收配置模板。需要填写实际固件版本、对应 firmware_profile、模型 SHA-256、操作员和验收检查项，完成现场零位、TCP、实体急停、保持行为及工作空间核对后才可将 commissioned 设为 true。模型哈希可用下列命令计算。

    cd /home/agilex/桌面/piper图像化编程网页
    sha256sum frontend/public/urdf/nero/nero.urdf

在已验收的配置文件存在时，运动能力通过以下入口开放。每次实际执行经过反馈时效、控制权、心跳和完整预演检查，并需要在网页输入 README 中的固定解锁码。

    cd /home/agilex/桌面/piper图像化编程网页
    ./start.sh --robot nero --allow-motion --profile config/hardware/nero.json --can can0

硬件对象按启动时机型和 CAN 接口绑定。网页切换到另一机型时使用各自仿真和可用的已绑定设备。需要连接另一台实际机械臂时，用对应 --robot 和实际 CAN 接口重新启动。

本轮验证包括离线运动学、Mock 完整程序、浏览器交互和进程内虚拟 CAN。实际 NERO 和 PiPER 运动、实体急停、负载、接触和碰撞行为需要现场联调确认。

## 源码与模型出处

backend/models.py 定义机型和原装工具变换，kinematics.py 从对应 URDF 计算 FK/IK，interaction.py 管理虚拟目标、臂角与预演。frontend/src/viewer.ts 绘制模型和手柄，six-dof-marker.ts 处理鼠标几何，blocks.ts 和 conditions.ts 提供图形编程。backend/drivers/nero.py 将网页的度、毫米和牛顿映射为 SDK 的弧度、米和牛顿。

NERO 真实模型来自本机 agx_arm_description，来源记录及原始 Xacro 位于 vendor/nero/。网页 GLB 对视觉网格作了焊接和简化，关节 origin、axis、限位和固定工具变换取自原 Xacro。pyAgxArm 源码、版本与 LGPL 许可证位于 vendor/nero_sdk/。模型来源的仓库许可证与包内声明分别保留在来源记录中。


## MIDI 与三机型切换

顶栏现在提供 PiPER、NERO 和 MIDI，选择框右侧有下拉三角。NERO 新启动仿真默认七轴全零，MIDI 默认六轴全零。NERO 伸直时肩肘腕轴退化，肘部环暂时隐藏；先调整 J4 使手臂弯曲即可继续调整肘部。

MIDI 采用本机 /home/agilex/agilex_project/midi_ws/src/midi_description_v3/urdf/midi_description_v3.urdf 的单臂模型，保留原静态夹爪和固定 DaBai 相机。源关节为 joint1～joint6，连杆为 Link1～Link6。源模型未定义独立夹指关节，夹爪开度以数值保存和控制，网格保持原外形。末端显示的是 Link6 参考点，工具偏移默认零，真实工具 TCP 需要现场标定。

MIDI 同样支持关节和末端示教、姿态图片、积木条件、预演及独立工程。MIDI 设置在 config/robots/midi.json，服务器工程在 projects/midi/。手工姿态和全关节动作的初始输入采用合法参考姿态；这与网页默认显示的全零模型各有用途。

直接启动 MIDI 仿真。

    cd /home/agilex/桌面/piper图像化编程网页
    ./start.sh --robot midi

MIDI 真机适配依据当前 midi_ws 中的 midi_ros2_ctrl_single_node.py，使用 piper_sdk 0.7.0a1 的旧接口 C_PiperInterface。J1 在收发两端按源节点取反，J2～J6 保持同向，网页单位为度；SDK 位置单位为 0.001°。夹爪宽度按 mm×1000，力度按 N·m×1000 转换。接收采用完整的编码器反馈 bank，控制目标回显不作为实际反馈。当前适配针对独立单臂原始 CAN ID，车载双臂的 ID 偏移和安装外参需另行核对。

只读接收命令如下，can0 应替换为现场实际接口。

    cd /home/agilex/桌面/piper图像化编程网页
    ./start.sh --robot midi --hardware --can can0

config/hardware/midi.example.json 中提供型号、MIDI-V1 协议、真实固件、J1方向及模型哈希字段。完成零位、TCP和停止行为等现场验收后，再使用已填写的 profile 开放执行。当前交付的模板保持 commissioned 为 false。

    cd /home/agilex/桌面/piper图像化编程网页
    ./start.sh --robot midi --allow-motion --profile config/hardware/midi.json --can can0

MIDI 模型的原始 URDF、xacro、package.xml、驱动节点及来源记录位于 vendor/midi/。源 package.xml 的许可证字段为 TODO，按原文保留，网页模型作了视觉网格简化。此次验证使用 Mock、离线运动学、浏览器与 SDK 接口测试，MIDI 实际设备动作仍需现场联调。
