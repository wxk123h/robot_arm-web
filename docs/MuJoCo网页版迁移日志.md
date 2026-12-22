# MuJoCo 网页版迁移日志

这份日志和代码一起维护。每次改动追加日期、现象、源码入口、原因、改法、实验、结果与局限。保留失败尝试，旧结论有变化时写明原因。基线验收记录在同目录的 MuJoCo网页版验收.md。

## 2026-12-16 · 为什么车轮变成了圆柱体

沿着一个车轮往下追，先预测哪一步丢失了形状，再打开源码验证。

1. scout_park/scene.py 的 vehicle 读取 SCOUT MINI URDF。meshes 把 Collada 中按颜色分组的三角形转换成 STL。每个车轮还带有用于接触计算的透明球体。
2. backend/export_web.py 把这些 STL 写进场景资源，第一版给 Three.js 的 env 却只收录了世界刚体上的平面与长方体。物理求解成功并不能检验网页是否显示了正确的模型。
3. frontend/src/local-workcell.ts 原本手工拼装底盘。轮子的半径碰巧正确，外观和转动信息已经丢失。桌面也有类似问题，原生 NativeWorkcell 调用的 add_platform 没有进入网页导出流程。

**练习**　搜索 tire_ 和 front_left_wheel_link，找出负责接触和显示的两个 geom。试着解释为什么不应该把两者同时画出来。

## 2026-12-16 · 把编译后的场景带到 Three.js

### 对照图

| 场景 | MuJoCo 原生离屏 | Chromium 网页 |
| --- | --- | --- |
| 桌面 | ![原生桌面](web-comparison/native-desk.png) | ![网页桌面](web-comparison/web-desk.png) |
| 园区 | ![原生园区](web-comparison/native-park.png) | ![网页园区](web-comparison/web-park.png) |

两组均为 599 × 518，垂直视场角 38°。桌面 J1 约 20.1°，园区停在起点。原生图来自 backend/web_reference.py，调用 NativeWorkcell 与 scene.build，经 EGL 离屏渲染。网页图来自 Playwright 对 #stage canvas 的截图，包含辅助标记。两端观察参数对齐，物理采样时刻、灯光、阴影和材质没有逐像素对齐。先比较车轮位置、相机支架和托盘边缘，再观察白色车壳高光和墙面明暗。几何对齐与光照还原是两项独立的验证。

### 第一课　模型和状态怎样分工

| 打开哪个文件 | 要找的变量 | 读代码时的问题 |
| --- | --- | --- |
| backend/export_web.py | add_platform、export_visuals | 哪些数据在构建期生成？ |
| backend/web_visuals.py | mesh_face、mesh_facenormal、mesh_facetexcoord | 为什么同一个三角形需要三套索引？ |
| frontend/src/native-scene.ts | InterleavedBuffer、InstancedMesh | 为什么多个轮子只需要一份相同的顶点数据？ |
| frontend/src/physics.worker.ts | visualFrames | 如何把当前仿真时刻的位姿发给视窗？ |
| frontend/src/local-workcell.ts | world.position、world.rotation | 世界如何转入机械臂基座坐标系？ |
| frontend/src/viewer.ts | nativeDisplay、styleArms | 为什么反馈臂和目标臂同时可见会重影？ |

MuJoCo 的 MjModel 保存几何结构，MjData 保存当前帧状态。举例来说，一个顶点在两个三角面之间共用位置，但两面的法线可能不同，贴图接缝处 UV 也可能不同。导出器按每个三角面角点分别取出位置、法线和 UV，再打包成小端 float32。无纹理的每个角点为 6 个数，有纹理的为 8 个数。offset 按字节计算，stride 按浮点数个数计算。把这两个单位混用会读错网格。

第一版通过手工盒子和圆柱近似车体。本次改为读取编译后的 geom。保留 PiPER 原有 URDF 与 CAD 视觉资源，避免再画一遍机械臂。车身、转接座、车轮、标识、控制屏和相机使用原生模型数据。透明碰撞体不参与绘制。桌面补回平台、支架及三种主题。静态同形同材质部件批量绘制，动态件每帧只更新位姿。退出场景释放几何体、纹理、材质与实例缓冲。默认收起手柄，点击六轴手柄可显示，再点一次收起。

**可复现实验**　在仓库根目录执行下列命令，观察桌面和园区节点数量。这里使用已有的 Python 环境和前端依赖，园区源目录查找顺序见第四课。

```

### 第二课　手算一次世界到基座的变换

设底盘世界位置为 (x,y)，偏航角为 θ，机械臂安装位置沿底盘前方偏移 0.045 m。平面上的世界点 P 在基座系中为

```text
P_base = Rz(-θ) · (P_world - [x,y]) - [0.045,0]
```

以抓取区中心 (0,0) 为例。起点 x = -5 m、y = 0、θ = 0，代入后该点位于机械臂前方 4.955 m。底盘到达 x = -0.045 m 时，该点正好位于基座原点。网页将世界场景整体做这个逆变换，用户旋转相机时可以始终围绕机械臂观察。Worker 返回的 geom_xmat 为行主序 3 × 3 矩阵，传入 Three.js Matrix4.set 时按行排列，平移写入第四列。只有在基座坐标系和世界坐标系之间转换时才应用安装偏移。

**练习**　把 θ 改成 π/2，取世界点 (x,y+1)，先手算再看 local-workcell.ts。结果应为基座前方 0.955 m。若算成 -1.045 m，优先检查旋转的正负号。

### 第三课　怎样证明没有改坏原有功能

在 frontend 目录执行。浏览器测试依赖 127.0.0.1 的 4187 端口提供 dist-web 静态文件。

```bash
node tests/physics.mjs
env LAYOUT=shifted node tests/physics.mjs
env SCENE=park node tests/physics.mjs
env SCENE=park LAYOUT=shifted node tests/physics.mjs
env SWITCHES=20 CHROME=/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome node tests/web.mjs
```

四组 Worker 加速物理回归均通过，覆盖初始双相机定位、双指力、离桌高度和落格。Chromium 测试覆盖 J1 拖动、函数和等待、主题切换、手柄开关、桌面与 390 × 844 窄屏像素检查、20 次切换和网格缺失重试。测试特意让一次 .bin 请求返回 404，然后恢复请求并重新加载。像素颜色种类检查只能排除空白画面，模型是否正确仍需看图。每次切换后只剩一个 Worker，页面 JS 堆约 27 至 72 MB，未计完整 GPU 与 WASM 占用。测试截图显示约 10 至 14 FPS，仍未达到目标，不代表硬件加速环境的上限。

### 上一轮待迁移项（后续进展见第四至六课）

主视窗光照与原生渲染仍有差异，尤其是浅色车身和阴影。传感器依旧使用射线深度和几何体颜色，主视窗的贴图不会自动进入 RGB-D。OBB 多候选规划、通用园区绕障、性能分析和跨平台验收仍需独立实验。本文更新原验收文档中关于简化底盘与场景的历史描述。

## 2026-12-16 · 主目录迁移和机械臂连接

本轮工作树为 /home/agilex/robot_arm-web。园区仍在 /home/agilex/microduck-lumimoon/scout_park。backend/park_source.py 先查显式路径或 SCOUT_PARK_DIR，再找相邻目录和原工作区。export_web 和 web_reference 均已在新目录复跑。外部资源仍需保留。

### 第四课　同一网页里的两条执行路径

在 frontend/src/main.ts 依次读 enterBrowser、send、receiveMessage、exitBrowser。原后端管理机械臂连接、控制权和真机执行。只有标准 PiPER 的空闲普通仿真可以进入浏览器工位。工位内的操作送往 LocalWorkcell 和 Worker，SCOUT MINI 差速轮指令只写入 MuJoCo 的 ctrl 数组，没有真车驱动。退出时释放本地资源并检查服务反馈，回到普通仿真。真机需要单独手选。静态站点不提供真机入口。

**故障复盘**　静态页面能运行，FastAPI 页面第一次却超时。先查 Worker 的响应头，发现原策略不允许 WASM 编译。仅给物理 Worker 添加 wasm-unsafe-eval 后仍然失败，原因是官方包的两处 Embind 调用器运行时生成 JavaScript。vite.config.ts 将这两处改为普通闭包，主页面脚本权限保持原设置。升级 MuJoCo 时应重新核查参数转换和析构，不能只看构建成功。

**实验**　在工作树根目录执行。测试服务禁用硬件连接和运动许可。若 4193 已运行，不必重复启动。

```bash
npm --prefix frontend run build
```

```bash
env PIPER_ROBOT=piper PIPER_HARDWARE=0 PIPER_ALLOW_MOTION=0 /home/agilex/桌面/piper图像化编程网页/.venv/bin/python -m uvicorn backend.app:app --host 127.0.0.1 --port 4193
```

```bash
env CHROME=/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome node frontend/tests/web-service.mjs
```

在浏览器中打开 4193 的服务页，点 mujoco，再点浏览器 MuJoCo。测试在桌面工位加载后开始记录发往后端的 WebSocket 消息，切换园区、发起行驶并停止，观察到的消息类型只有 heartbeat。退出后验证工作区 DOM 仍在且模式为 sim。断线处理将取消本地运行，尚未做断网注入和实机联调。这里没有验证真实 CAN、使能、急停或机械臂运动。

### 第五课　把相机显示与识别分开验证

![本次俯视相机预览](web-comparison/overhead-preview.png)

在 physics.worker.ts 的 sense 中先生成同一仿真时刻的相机和物体位姿。sensor-render.ts 复用 Three.js 主场景，按相机外参渲染 640 × 480 彩色图，读取像素后上下翻转。rgbd.ts 用 320 × 240 射线计算独立的识别输入与光轴深度。面板可切换三种通道。显示贴图没有参与颜色识别，居中裁剪或改变宽高比都会破坏两张图的对应关系。

**手算**　像素坐标取中心，归一化坐标为 u、v。射线返回的距离为 s 米，沿光轴的深度是 s / sqrt(1 + u² + v²)。若 u=0.75、v=0、s=0.5 m，则深度为 0.4 m。把射线距离当深度会在边缘引入 100 mm 误差。

### 第六课　候选姿态与避障

- frontend/src/grasp.ts 根据顶面 OBB 方向和工件形状生成候选偏航角，依次尝试 15、0、24、-15、35、-35 度俯仰。ik.ts 将上一段末端关节角作为下一段初值。直线插值若相邻关节跳变超过 12 度则换候选。单色抓放采用这套流程，原 Blockly 工程仍按积木给出的目标执行。连续可达不等于全程无碰撞，运行中仍检查物理接触。
- frontend/src/navigation.ts 从货箱几何提取矩形，按 0.43 m 膨胀，在角点外留 0.09 m 余量，建立可见图并搜索最短路径。Worker 先在独立 MjData 中对每段转向和直行做接触采样。到站和返程保留固定通道。该方法针对当前静态货箱，未覆盖动态障碍物。

**回归**　从 frontend 目录运行下列命令。省略 PICK 测原积木，省略 SCENE 测桌面，省略 LAYOUT 测标准摆位。DETOUR 在园区增加绕箱往返并检查终点平面误差小于 3 mm、航向误差小于 0.006 rad。

```bash
env SCENE=park LAYOUT=shifted PICK=1 DETOUR=1 node tests/physics.mjs
```

两个场景 × 两种摆位 × 两种抓取方式共八组 Worker 离线测试通过。静态 Chromium 检查了交互、RGB 与深度分辨率、窄屏像素、场景来回切换及缺失网格重试。八组离线执行使用 Node 单独打包，浏览器绑定转换另由页面测试覆盖。Windows、持续帧率、跨平台性能与实际硬件均未验收。

### 第七课　固定相机、实时 RGB 与 Python 转换

![双路实时预览](web-comparison/live-cameras.png)

**从截图反查几何**　桌面俯视相机中心高度 635 mm，壳体向上延伸 12.525 mm。安装板中心高度 656 mm，半厚 2.8 mm。计算 656 − 2.8 − 635 − 12.525 = 5.675 mm，这就是原来可见的缝隙。backend/web_camera_mounts.py 增加跨过间隙的底座、卡箍和螺栓。腕部使用 camera_stand_link 局部坐标安装夹座、斜撑和托座。导出器给两台相机增加镜头细节。新件仅用于显示，质量为零，不参与接触，不改变光学外参。它们是示意安装结构，未经实物尺寸与强度验证。第一次导出时斜撑的 capsule 没有对应的网页几何，已在 native-scene.ts 补齐。

**帧与采样**　physics.worker.ts 随物理状态发送两台相机的光学位姿与视场角。local-workcell.ts 展开面板后通过 requestAnimationFrame 取最新状态，用 sensor-render.ts 绘制 640 × 480 RGB。双路逐反馈同时渲染曾导致测试超时，现改为共享离屏缓冲、轮流绘制。65 ms 是两次预览调度的最小间隔，实际频率取决于设备与负载。识别输入和深度仍为 320 × 240 的采集帧，不能把它们当作与连续 RGB 逐帧同步的数据。

**为什么转换曾报静态版不可用**　main.ts 的 api 函数在存在本地执行器时拦截了所有请求。服务版现在仅将 Python 源码和教学包两个转换请求送回后端。浏览器工位里的“运行积木”执行生成代码时对应的积木工程，不执行任意 Python。纯静态站点没有 Python 转换服务。

**复测**　在无硬件服务运行时，从工作树根目录执行下面的命令。本次独立测试使用 4194。测试检查教学、SDK、完整视图的源码，展开两台相机后不点采集，改变仿真 J1，验证两路时间戳推进和腕部像素变化。另复测了静态版桌面与窄屏、标准桌面三色工程及园区移位抓取。没有操作实机。

```bash
env SERVICE_URL=http://127.0.0.1:4194 CHROME=/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome node frontend/tests/web-service.mjs
```


## 2026-12-17 · PiPER 配套课程、示例库与抓取候选

- 课程截图涉及九个主题。原示例库以动作编排为主，缺少从感知、坐标到决策的练习。frontend/src/courses.ts、courses.css、course-examples.ts、main.ts 新增课程入口和七个可编辑实验，PiPER 前端隐藏原十一项，保留三色分拣、本机自建示例和旧文件。YOLO 只讲概念。Action 为本地类比，手眼使用现有外参。
- frontend/src/blocks.ts 增加感知打印组合。physics.worker.ts 记录相机来源、日志时间和基座系长轴方向。web-program.ts 在积木读取边界将 OBB 尺寸从 m 转成 mm、长轴角从 rad 转成 °，区分长轴与夹取角，补充角度制 sin/cos。抓放规划仍读取原始观测。
- frontend/src/local-workcell.ts 在选中工件的测量框中心叠加 0° 和 ±25° 夹爪，随工件显示，重新采集后重建。sensor-render.ts 渲染相机时隐藏候选。仅几何示意，不提供 GraspNet 推理、评分或碰撞保证。
- 复现时在 frontend 运行 npm run build:web，再运行 python3 -m http.server 4189 --bind 127.0.0.1 --directory dist-web。另一个终端在 frontend 运行 node tests/courses.mjs，CHROME 可指定已有 Chromium 路径。选择课程第八课，进入工位，选蓝块并关闭 OBB 可单独观察候选。
- Chromium 标准桌面工位观察到三组候选，蓝块长宽高约 54.33、31.69、39.89 mm，示例预开口 41.69 mm。首次回归 20 秒超时后仍尝试切换工程，造成后续测试串扰。已改为等待终态并在失败时中断。未检验相机逐像素差异，未做独立离线物理精度测量、服务版交互或实机验收。
- 继续等待后确认初版 IK 在第一段直线出现动作到位超时。用本机 Node 加载相同 WASM 和桌面模型，按 40 ms 推进 worker，复现停滞时 J5 约 70°。改用准备关节角 [0,55,-75,0,35,0] °，在 Z=450 mm 做实验，未调整限位和到位阈值。离线 IK 与圆弧完成。最终两种前端构建通过，Chromium 七个新实验全部完成，原三色分拣仅确认入口保留。

### 第八课　为什么工件会穿过夹爪

| 初始识别 | 三色分拣完成 |
| --- | --- |
| ![主程序与 OBB](web-comparison/obb-ready.png) | ![落格](web-comparison/web-sorted.png) |

**位置同步**　原来 viewer.ts 把反馈臂按 65 ms 时间常数平滑显示，工件却用最新帧。以匀速 0.2 m/s 估算，显示滞后可以达到约 13 mm。现在 Worker 在快照前执行 mj_forward，浏览器使用同一帧的六轴角度、两个滑动关节独立位移和工件变换。两指受力不同时，不能只根据总开度对称还原。

**物理接触**　backend/export_web.py 重新启用网页工位的两根手指凸包参与工件和桌面接触，修正了接触垫沿指尖方向的覆盖区间。每个 2 ms 物理步检查接触，记录指身或垫片参与且约束有效的最大负距离。它衡量的是 MuJoCo 碰撞几何的穿透，不能直接当作 CAD 渲染网格相交量。

**对照实验**　桌面移位原程序首次测得 0.713 mm。单独提高接触优先级恶化至 0.964 mm，已撤销。把仿真手指执行器力上限分别设为 3、2.5、2 N，测得 0.620、0.574、0.511 mm。最终网页模型每指上限为 2 N。该选择针对当前轻型工件，重物需重新验证。真机参数保持原样。

| 工况 | 原积木峰值 mm | 单色依次抓取峰值 mm |
| --- | ---: | ---: |
| 桌面标准 | 0.487 | 0.487 |
| 桌面移位 | 0.511 | 0.406 |
| 园区标准 | 0.410 | 0.486 |
| 园区移位 | 0.510 | 0.407 |

八组 tests/physics.mjs 通过双指受力、抬升、落格及本轮自定的 0.6 mm 回归线。复现命令见第六课。没有验证任意手动路径、所有接触路径或真机。

**OBB**　rgbd.ts 用顶面测点拟合旋转矩形，按像素尺寸补偿边界，用已知支撑面估算高度。local-workcell.ts 计算逆工件变换乘测量框世界变换，得到相对框位姿。之后跟随仿真刚体，重新采集时重新估计。框的跟随依赖仿真位姿，不能当作逐帧视觉跟踪。桌面稳定后和园区到站后自动采集，可通过工件 OBB 开关控制可见性。

**界面**　main.ts 统一型号选择框禁用条件，服务版浏览器测试中进入工位后 disabled 变化为零次。blocks.ts 用 SVG 路径绘制小地图，取消原有 40 单位高度截断。tests/cartesian.mjs 验证折叠、重载、主程序像素连续及三个独立函数。打开工程时仅滚动到程序开始，不改积木坐标。Chromium 完整三色程序、桌面与窄屏显示和资源缺失重试均已复测。bash
/home/agilex/桌面/piper图像化编程网页/.venv/bin/python -m backend.export_web
```

```bash
npm --prefix frontend run build:web
```

```bash
env MUJOCO_GL=egl /home/agilex/桌面/piper图像化编程网页/.venv/bin/python -m backend.web_reference
```

本次输出的桌面环境含 139 个节点、2 个动态节点、10 个独立网格。园区环境含 460 个节点、49 个动态节点、14 个独立网格。这些数目不含单独绘制的 PiPER、工件、托盘和桌板。园区渲染二进制为 16,743,600 字节，静态目录约 70 MiB。WASM 使用的物理模型资源与 Three.js 展开的顶点数据存在重复，后续可以评估索引压缩。

## 2026-12-17 · 第九课　短轴对齐与三维地面选点

**先看坐标轴**　蓝长方块的长边与基座 X 轴夹角记为 θ。短轴单位向量为 (−sin θ, cos θ)。夹爪沿 TCP 局部 Y 轴闭合，因此 roll 为 −180° 时，把 yaw 设为 θ 或 θ + π 就能让两指沿短轴夹取。再多旋转 90° 会变成长轴夹取。grasp.ts 保留两种等价腕姿并检查连续逆解。红方块没有唯一短轴，使用一对平行边。黄圆柱采用径向参考确定夹取方向。橙色双箭头与规划共用测量方向。

**验证**　从反馈四元数计算 TCP 局部 Y 轴在基座 XY 平面的投影，与测量短轴按 180° 等价比较。在首次采样到双指各超过 0.08 N 时记录误差。四组面板视觉抓取共十二次的最大偏差为 0.0224°。这是相对视觉估计方向的反馈误差，不能当作相机标定精度。

**鼠标到世界**　ground-picker.ts 将鼠标转成归一化屏幕坐标，沿相机射线与 road 平面求交。worldToLocal 抵消跟随底盘的场景变换。按下点是停车位置，从按下点到松开点的 atan2 给出航向。选点层截获指针，避免同时转动视角和拖动 TCP。右键取消，Esc 依旧触发软件急停。实测数据与复测命令见 MuJoCo网页版交接.md。

## 2026-12-17 · 候选选择与释放

main.ts 改为滚动实际容器 panel，打开日志和追加时定位末尾。示例和课程共用候选入口。local-workcell.ts 与 grasp.ts 共享倾角，腕部翻转时反转 pitch 保持候选方向。原 0° 与 +25° 在标准桌面离线规划失败，-15° 在黄柱失败。physics.worker.ts 原把 holding 同时用于开闭完成，导致释放提前返回。现在只允许闭合使用接触判据，张开要求开度误差小于 1 mm，面板抓放另停留 150 ms。tests/physics.mjs 检查托盘低位开度和最终落点，命令见交接第三节。未进行实机验证。

## 2026-12-17 · 原生场景与候选

课程和示例按教学顺序重排，去除课件文件名。install.sh 默认跳过原生引擎，--native 加装。vision-workcell.ts、vision_workcell.py、piper_native.py 和 piper_vision.py 接入园区 XML、候选倾角和可视化。原生园区初始停在抓取区，底盘与机械臂执行器分开。初次蓝块测试触发 link7_collision，按网页接触分类仅区分夹指外壳接触工件和其他碰撞，双侧夹持仍要求两垫力反馈。释放后检查开度。原生移动导航未接入。两版构建通过，原生窗口图形显示和真实设备未验收。

## 2026-12-17 · 原生园区恢复 SCOUT MINI 选点与 PiPER 外观

此前 backend/piper_native.py 直接加载浏览器物理 XML，PiPER 可见网格缺少 CAD 外观材质，reset 又把 x 写在抓取区。现保留同一物理 XML 和夹指参数，在临时目录通过 add_web_visuals 加载带法线和调色板的模型。原生端从世界坐标 (-5, 0) m、航向 0 rad 出发。

原版位于 /home/agilex/microduck-lumimoon/scout_park。由 dashboard.py、preview.py、navigation.py、scene.py 和 main.py 适配出 backend/park_dashboard.py 与 backend/park_navigation.py，运行时不依赖原目录。每十个物理步让出控制，和网页共用原生 MjData，桌旁预演使用副本。点击定点导航，在地面按下左键并拖出至少 12 像素的朝向箭头，松开发车。右键或 Esc 取消选点，行驶中用停止导航。抓放仍由网页操作，backend/vision_workcell.py 在停车位置、方向或速度不满足要求时拒绝抓放。重置摆位回起点。

backend/workcell_display.py 和 frontend/src/local-workcell.ts 默认启用相机视锥体和投影线。视锥沿相机局部负 Z，宽高比 4:3。投影线来自 RGB-D 检测顶面，俯视优先。浏览器用 courseOverlay 排除相机辅助线，原生仅在主视图叠加。两端保留独立开关。

- 原生离线复测用 .venv/bin/python -m unittest backend.tests.test_park_navigation。到站、返回、指定点、停止和重置通过。单次到站 XY 误差约 0.58 mm。Tk 窗口合成鼠标事件选中 (-4.25327, 0.00449) m，停在 (-4.25382, 0.00453) m。检查跟随视角渲染图。驱动进程打开双 RGB 窗口，检测红蓝黄三件并完成重置。
- 浏览器目录 frontend 内执行 npm run build、npm run build:web 与 node tests/park.mjs。两版构建通过，WASM 到站与返回误差分别约 1.65、1.69 mm。静态 dist-web 在本机 4187 端口运行，Chromium 执行 tests/web.mjs 通过默认勾选、开关操作、场景切换和工件识别。
- 原生使用原版园区全景和跟随视角，浏览器沿用 Three.js 选点与独立导航实现。未重测浏览器拖点全程、到站后三色连续抓放及所有桌边目标。以上为仿真结果，未连接实机。

## 2026-12-17 · 抓取位选点与到站 JSON 修复

原生从起点选 (0.03, 0.02, 0.03)（米、米、弧度）会落在桌旁特殊通道外，触发普通障碍物检查。即使点在可达位置，普通定点容差也不能保证抓取要求。backend/park_navigation.py、park_dashboard.py 将距 (-0.045, 0) m 车位中心 0.25 m 内的起拖点解释为标准靠站，覆盖拖动朝向并显示绿圈。frontend/src/local-workcell.ts、navigation.ts、physics.worker.ts 同步选点范围和标准终点，浏览器经入口点进站，保留路径碰撞检查。未改变通用膨胀或 3 mm、0.006 rad 到站门限。

ParkDrive.docked 在停稳比较时返回 NumPy 布尔值，导致原生进程响应 JSON 编码失败。改为 Python bool。根目录执行 .venv/bin/python -m unittest backend.tests.test_park_navigation，覆盖逐帧 JSON 编码和选点靠站。原生 Tk 合成拖动到站 XY 误差 0.58 mm。另用无窗口子进程注入同一选点，调用 /api/vision/workcell 对应处理函数，红块 closed、lifted、placed 通过。未通过实际网页点击或复测其余颜色。

frontend 下 node tests/park.mjs 使用 WASM 到站、返回、再次选点，最后 XY 误差约 1.37 mm。npm run build 和 npm run build:web 通过。本轮未在浏览器 UI 复测完整选点、Worker 预检及抓放。未连接实机。

## 2026-12-17 · SCOUT 原地转向优先

抓取区吸附覆盖了底盘中心起拖时的目标航向。backend/park_navigation.py 与 park_dashboard.py、frontend/src/navigation.ts、physics.worker.ts 和 local-workcell.ts 现在优先将距底盘中心 12 cm 内的起拖点解释为原地转向，保留桌边碰撞检查。移除界面“自动对准”文字。浏览器以第四个路径参数 0 表示只转向，预检仅检查实际旋转弧。

根目录 .venv/bin/python -m unittest backend.tests.test_park_navigation 和 frontend 下 node tests/park.mjs 通过。抓取位偏移 4 cm 起拖，转至 0.15 rad 后回正，双端位移均小于 3 mm，角误差小于 0.006 rad。npm run build、npm run build:web 通过。本轮仅做离线仿真，未实测窗口手势、全角度桌边净空和实机。

## 2026-12-17 · 浏览器 SCOUT 进站摆动

frontend/src/navigation.ts 旧版在 1.8 mm 切换距离附近反复切换目标方位与最终航向，标准路线采样观察到约 -35.57° 后回摆。抓取位末段按车位轴向距离降速，横向纠偏设前视距离并随接近终点衰减。已在入口直道内再次请求靠站时跳过外部绕行。手动原地转向仍独立处理。

在 frontend 执行 node tests/park.mjs，标准进站、重复到站、返回、选点进站和自转回正通过。测试逐个物理步检查末段 10 cm 航向偏差小于 1°，标准到站 XY 约 1.25 mm，选点约 1.26 mm。npm run build 和 npm run build:web 均通过。原生沿用独立路径控制器，根目录 .venv/bin/python -m unittest backend.tests.test_park_navigation 通过。以上为离线结果，未复测页面画面、任意偏置起点或实机。

## 2026-12-17 · 靠边朝外时跨货箱选点

按截图构造近似场景，世界系起点 (-3.25, y, 1.75)，y 分别取 1.90、2.05、2.20，目标 (-2.6, -1.12, -0.9)，单位 m、rad。原生前进圆弧搜索三次均无解。backend/park_navigation.py 在普通选点圆弧规划失败且起终点有效时，以障碍物外侧角点构建可见图，按最短折线逐段转向和直行，末段恢复指定航向。保留 0.56 m 净空和实际接触检测，碰撞及跟踪故障不重试。浏览器沿用已有可见图。

根目录 .venv/bin/python -m unittest backend.tests.test_park_navigation 与 frontend 下 node tests/park.mjs 各覆盖上述三组。原生均通过 10 mm、0.01 rad 断言，浏览器 WASM 均在 1.8 mm 内，逐步检查中央货箱净空。截图无精确坐标，未验证实际鼠标输入、浏览器 Worker 预检或实机。

## 2026-12-17 · 转向中重新规划，取消绕箱逐点停车

上一版按可见图拐点停车。backend/park_navigation.py 的 turn_until_path 在普通定点的圆弧搜索失败后，每实际转过约 0.14 rad 用当前位姿搜索至目标位置，单次限制 125 个节点，允许到站后再调最终航向。找到路径立即交给 follow；有限转向仍无解时停止。frontend/src/navigation.ts 的浏览器可见图与起始航向无关，普通多点绕行改为跟踪前方路径点，接近拐点即切换，不再逐点停稳。

复测上述三个朝外起点。根目录 .venv/bin/python -m unittest backend.tests.test_park_navigation、frontend 下 node tests/park.mjs、npm run build、npm run build:web 均通过。两端测试检查开始前进后距终点 5 cm 外每个控制周期轮速指令均值为正。仅离线仿真，不代表实际车速连续或动态障碍物避让，未复测窗口手势、实机。

## 2026-12-17 · 服务版多机型普通仿真课程

原先 frontend/src/main.ts 只给 PiPER 显示课程并解析内置实验。现按机型加载 courses.ts 和 course-examples.ts 中的九个主题，保留 PiPER 工位入口。PiPER X、NERO、MIDI 的视觉题使用样本运算，未增加浏览器或原生 MuJoCo 功能。运动题按默认工具和关节数选点，见 README.md。MIDI 从休息姿态沿正 X 画弧曾触发关节解跳变超过 12°，改用 [0,65,-70,0,-25,0]° 起始姿态，未放宽限制。

复现时在 frontend 执行 npm run build 和 npm run build:web。项目根目录运行以下独立普通仿真服务。

```bash
PIPER_HARDWARE=0 PIPER_ALLOW_MOTION=0 PIPER_ROBOT=piper .venv/bin/python -m uvicorn backend.app:app --host 127.0.0.1 --port 18849
```

另一终端在 frontend 执行 node tests/model-courses.mjs，可用 CHROME 指定 Chromium。两版构建通过。服务版 Chromium 检查四款机型目录和示例入口，新增三款各八个实验均收到本次运行完成日志。另用 backend.interpreter.preflight 从模型初始角检查新增 24 个实验及三款机型的 30° 弧线步长、第二个 IK 目标 X 减 5 mm，均通过。未重跑 PiPER 全部实验、浏览器或原生 MuJoCo 物理回归，未连接实机。

## 2026-12-18 · PiPER X 和 NERO 双端桌面课程验收

范围为服务版 PiPER X、NERO 桌面视觉课。MIDI 使用普通仿真和样本练习，园区仍属 PiPER。上一条记录中的 24 个普通仿真实验是改版前结果。

- backend/export_web.py 从各自 URDF 导出 frontend/web-assets/piper_x 和 nero。backend/piper_native.py 旋转 NERO 工位前将相机支架欧拉角转换成旋转矩阵，避免与四元数并存。backend/piper_vision.py 调整两款机型接触垫参数，backend/vision_workcell.py 开放指定倾角。原生组件保持可选。
- frontend/src/physics.worker.ts、ik.ts、viewer.ts、web-program.ts 和 local-workcell.ts 按六轴或七轴划分机械臂和两指，NERO 逆解保留 6° 余量。rgbd.ts、grasp.ts 按基座系处理 NERO 反向工位。XYZ 用 mm，角度用度，OBB 内部朝向用弧度。两份 examples 下的 12-mujoco-sort.piper.json 针对各自标准摆位，张开后增加 150 ms 停留。
- courses.ts、course-examples.ts、blocks.ts、vision-workcell.ts 和 main.ts 接入课程。跨机型打开同名分拣文件曾触发机型不符，服务版示例 GET 改用 no-store。Chromium 经 PiPER → PiPER X → NERO → MIDI 切换，验证课程目录、两款新工位的三个候选、关节及夹爪控件数、各五个视觉工程加载和三色函数数目。在 frontend 使用 DESK_ONLY=1 CHROME 指向本机 Chromium 执行 node tests/model-courses.mjs，测试服务为 127.0.0.1:18849、PIPER_HARDWARE=0。npm run build 与 npm run build:web 通过。
- 浏览器物理引擎离线验收在 frontend 执行 ROBOT=nero node tests/physics.mjs，再改用 piper_x。两份三色工程均通过双指接触、离桌至少 25 mm、低位释放和托盘位置断言。夹指最大接触穿透 NERO 0.481 mm、PiPER X 0.451 mm。标准摆位自动抓放也通过。PiPER 桌面三色、自动抓放及指定 −20° 回归通过。
- 原生 MuJoCo 3.10.0 无窗口验收用 Runtime.set_vision_driver 接 PiperVisionDriver，按仿真时钟在每次等待时读反馈，通过 Runtime.launch 执行对应三色工程，末态逐色调用 verify_grasp 的 placed 判据。两机型均完成，六个工件通过。红、蓝、黄中心对托盘目标的 XY 偏差依次为 PiPER X 0.36、0.96、0.41 mm，NERO 0.49、2.12、0.67 mm。每机型一次，不能推断重复精度。
- 蓝块逐角复现用 ROBOT=nero PICK=1 PICK_COLOR=blue TILT=-20 LAYOUT=standard node tests/physics.mjs，分别替换机型、倾角和 shifted 摆位。原生按 backend/tests/test_piper_vision.py 的轨迹分段推进，并向 grasp_plan_with_heading 显式传入倾角，检查闭合、抬升、释放和放置。两端每端 12 组，PiPER X 6 组通过，NERO 4 组通过。NERO −30° 两个摆位都在规划阶段拒绝，原生求解残差分别为 17.3 和 13.7 mm 等效值。NERO 标准红块固定 −20° 也被两端拒绝，整组三色强制该角度的测试会在红块停止。选定角度失败时不换角执行。
- 原生测试使用无窗口进程。浏览器页面检查工程加载，物理执行由 Node 驱动同一 WASM worker。原生图形窗口交互、完整页面点击运行至落盘、真实硬件及重复精度待独立验收。原生自动抓放面板按开度至少 59 mm 允许撤离，网页自动抓放按 65 mm 目标误差小于 1 mm 并等待 150 ms，两端内部时序有差异。

## 2026-12-18 · NERO 仿真底座后移 140 mm 及双端复验

本条更新上一条的 NERO 可达性结论。用户授权调整仿真底座。原布局红块和近端托盘使部分倾斜抓取姿态难以连续到达。扫描 40、60、80、100、120、140 mm 后取首个全部通过的采样值 140 mm。该值仅针对本桌面课程。固定新观察姿态、同一批识别结果及释放参数，以基座系对目标和托盘同步平移，调用 grasp_plan_with_heading 对照标准和移位、红黄蓝、三个指定倾角。原间距连续规划 9/18，新间距 18/18。新间距全部路径采样点距最近 URDF 关节限位 6.84°。证据支持近端距离与倾角组合造成限制，不能单独归因于连杆长度。

- backend/piper_vision.py 定义 NERO_SETBACK_M 和观察姿态。backend/piper_native.py 将底座及安装圆台固定在基座系，工作台、工件、托盘、俯视相机整体沿 −X 移动 0.140 m。backend/vision_workcell.py 同步放置区判定。backend/export_web.py 导出 benchX，网页 rgbd.ts、grasp.ts、local-workcell.ts 分别同步感知范围、托盘坐标和视角。腕部相机随观察姿态调整，保留原始安装关系。旧工程固定坐标需按新工位核对，示例请重新打开 examples/nero/12-mujoco-sort.piper.json。
- 初次移位后，浏览器黄柱转运发生右指垫与托盘底面碰撞。physics.worker.ts 对 NERO 积木运动按最大关节增量同步各轴进度，收紧中间点及终点容差为 0.25°、0.12°。双端 NERO 自动抓放优先 −20°，释放目标在托盘面以上留 6 mm，三色工程同步更新角度和目标。指定倾角保持原选择。上一条所述面板张开时序差异仍在。
- 在 frontend 运行 ROBOT=nero PICK=1 LAYOUT=standard TILT=-30 node tests/physics.mjs，分别替换为 shifted、−20、−25，去掉 TILT 测自动抓放。WASM worker 六组各顺序抓红、黄、蓝，共 18/18 通过，自动 6/6 通过。指定角度最大接触穿透 0.433 mm，沿用 0.600 mm 上限。Chromium 从第五课进入浏览器工位，选择蓝块 −30° 并点击抓放，页面反馈 completed。
- 标准摆位三色工程用 ROBOT=nero node tests/physics.mjs 及原生 Runtime.launch 配合仿真时钟逐步读取反馈执行。各一轮，红、蓝、黄落点 XY 对目标中心偏差，WASM 分别为 0.089、0.273、0.203 mm，原生分别为 0.280、1.327、0.642 mm。原生三件通过 verify_grasp 的 placed 判据。服务版与静态版均构建成功。原生图形窗口交互、重复精度和实机未验收。
- 原生无窗口回归在项目根目录执行 backend/tests/test_piper_vision.py 的 NERO RGB-D 参数组。以下命令复用本机系统 pytest，24 passed、16 deselected。禁用插件自动加载产生两个 pytest 配置警告。每次抓取前重置，覆盖 18 个指定倾角组合和 6 个自动抓放组合。

```bash
env PYTEST_DISABLE_PLUGIN_AUTOLOAD=1 OPENBLAS_NUM_THREADS=1 .venv/bin/python -c "import sys; sys.path.append('/usr/lib/python3/dist-packages'); import pytest; sys.exit(pytest.main(['-q','backend/tests/test_piper_vision.py','-k','nero and rgbd_grasp']))"
```

## 2026-12-18 · PiPER X、NERO 双端桌面收尾验收

上次待核对的原生窗口操作、浏览器从课程打开到分拣结束、固定摆位复测已执行。原生抓放原用 60 mm 开口并按固定时间等待，积木张开后也只等待固定时长。backend/vision_workcell.py 和 backend/runtime.py 改为原生视觉仿真读取夹爪反馈。课程抓放与网页采用相同的 65 mm 目标，误差小于 1 mm 后停留 150 ms 再撤离。原生每 20 ms 检查一次，最多 500 次，碰撞或工位切换时停止。网页由物理步进判断，动作超时随速度设置变化。两端轨迹速度与底层控制周期仍有差异。backend/tests/test_piper_vision.py 新增临界开度、超时与碰撞测试，1 项通过，系统 pytest 报两个插件配置警告。

frontend/tests/desk-acceptance.mjs 经服务版测试两种机型。原生端通过网页打开真实 MuJoCo 窗口，切换俯视、摄影棚主题、恢复默认视角、重置、选择蓝块 −30°、抓放及退出。Chromium 端从第九课打开当前机型三色工程，启动浏览器工位，等待三个 OBB，执行至 completed，读取物理帧核对三个落点并退出。结果与命令见 docs/MuJoCo网页版验收.md。每机型每端另做 5 轮固定条件分拣，60 次放置全部通过。独立测试进程最初阻塞在异步调度，改由单进程同步调用规划器、按仿真等待推进反馈后重新执行，最终统计采用正常结束的批次。所有测量均限桌面仿真，未连接硬件。

## 2026-12-21 离线交付桌面和工业园区

新克隆的仓库原先缺少 web-assets，后端启动时未注册场景路由，网页请求清单返回 404。现在随仓库交付三款桌面和园区场景，install.sh 与 start.sh 均检查资源。浏览器直接加载 WASM 和 Blockly，原生组件继续通过 --native 选装。园区导出默认读取 vendor/scout_park，替代此前对相邻目录的依赖。重建入口为 scripts/build_web_assets.sh。

候选版本执行了 frontend/tests/web-service.mjs 和 backend.tests.test_park_navigation，覆盖浏览器定点导航、原生到站与返航等仿真操作。上述结果仅适用于仿真。

## 2026-12-21 · 快递工厂动态分拣

- 原桌面规划假设工件静止。新增 backend/export_parcel.py、backend/parcel_native.py、backend/parcel_api.py 和 frontend/src/parcel 系列模块。浏览器和原生共用模型、全局感知和规划。MIDI 沿用普通仿真，园区保留 PiPER。操作见 MuJoCo快递工厂.md。
- 初测相机置于外壳内导致没有检测，移动到外壳下方。垂直夹取无法覆盖整条路径，PiPER 系列改用 18°，NERO 改用 −22°。首版接近指令峰值达到 86°/s，改为梯形速度曲线并对超限路径重新计时与求解。原生窗口在软件渲染下出现墙钟超时。页面积压曾触发服务状态超时并关闭工位，改成合并绘制、状态过期先暂停、持续失联停止并保留结果。
- MuJoCo快递工厂验收-20261221.csv 保存了 48 组结果。连续组为种子 42、间隔 8 s、40 mm/s、±12°、±10 mm，每组合白黑各 5 件，六组共 60 件均正确。另测 0、20、60、80、100 mm/s，每机型每引擎各一白一黑，60 件均正确。速度扫描与策略对照完成后添加了无碰撞的带面刻度与自定义表达式，最终版重新执行了六组连续测试。最大视觉误差是调度瞬间的平面中心误差，按同色最近物体计算。相同种子、相同控制器，不能作为独立随机样本推断部署成功率。
- WASM 对照每机型分别投入一白一黑。40 mm/s 下无补偿与固定拦截各 0/6，预测拦截 4/6，PiPER 未落箱。反向随动 6/6。对照脚本结束时部分漏抓袋仍在带上，故漏抓计数未覆盖全部未落箱数。
- PiPER 无头 Chromium 对浏览器工厂和带原生窗口的工厂分别实测高级积木、正确落箱、暂停、重置、退出。其余机型测了物理和控制流程，未逐个验收图形窗口。既有 backend/tests/test_piper_vision.py 共 41 项通过，使用本机 pytest 时提示两个 asyncio 配置项不识别。未接硬件。

### 2026-12-21 · 工厂 Worker 缓存与原生入口

截图显示 WebAssembly 编译被 CSP 拦截。检查时 8000 端口的旧、新工厂 Worker 都返回了 wasm-unsafe-eval，不能确认原报错时是否加载了旧缓存。backend/app.py 为两个物理 Worker 增加 no-store，主页面策略不变。parcel.worker.ts 增加明确的重启和强制刷新提示，重新构建后使用新文件名。原生工厂已移入 vision-workcell.ts 的原生场景下拉框，SCOUT MINI 只在 PiPER 出现。

隔离服务中 Chromium 验证了两个入口的 Worker 响应头以及高级积木抓放。第一次原生测试出现一件漏抓，原因未确认。parcel_native.py 将原生显示数据与仿真数据分开，避免观察窗口改变控制状态。加严 parcel-ui.mjs 的漏抓和错分断言后，PiPER 两个入口各复测一件，均正确落箱并完成暂停、重置及退出。

### 2026-12-22 · RGB-D 坐标与速度上限

全局相机命中点按 MuJoCo 射线深度和相机姿态转换到工厂局部 X/Y。抓取路线播放速率、拦截预测和落箱确认按同一时基处理。识别只使用 RGB、深度和标定变换。速度 5.0 与 5.8 倍在三款机型的 WASM 和 Python 原生物理中各连续处理 10 袋，均 10 次抬升、白黑各 5 袋正确入箱、零错分零漏抓。PiPER 在 5.9 倍有漏抓，滑块限制为通过验收的 5.0 与 5.8 两档。详情见 `docs/MuJoCo快递工厂验收-20261222.csv`。未操作真实机械臂。
