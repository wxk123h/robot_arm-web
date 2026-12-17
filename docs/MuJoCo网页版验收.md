# PiPER 浏览器物理仿真

2026-12-16，web 分支。基线 be2f5cb90763b11bbf45a9a346751116122a2b563186645405ae11dd0831a2e9。原工作树的 MJMODEL.TXT、评审稿和未跟踪的视觉抓取工程没有移植。示例使用已跟踪的 12-mujoco-sort.piper.json。

## 运行

从仓库根目录执行。构建机需要原后端 Python 环境、MuJoCo 3.10.0 和外部 scout_park 源目录。最新的同页机械臂服务模式和测试记录见 MuJoCo网页版迁移日志.md 第四至六课。可以把下方路径换成实际位置。前端需要按 package-lock.json 准备依赖。学生端只需浏览器和静态 HTTP 服务。

```bash
python3 -m backend.export_web
```

```bash
npm --prefix frontend run build:web
```

```bash
python3 -m http.server 4187 --bind 127.0.0.1 --directory frontend/dist-web
```

打开 127.0.0.1 的 4187 端口，点击右侧 mujoco。进入工位后再运行积木。桌面与园区可通过下拉框切换。园区先到达抓取区，再运行三色工程，完成后返回起点。定点导航在小地图上从目标位置向期望朝向拖动。定点检查直线路径，障碍物需要分段选点。相机显示上一次采集的画面和时间。切到后台后通过工位面板恢复。

## 接口与范围

- 静态模式以本地 manifest 替代 /api/config。/ws 消息经本地适配器送到 Worker。示例从静态文件读取，工程、示教点和 joint-trajectories 保存在当前浏览器源。下载工程附加引用的 webTracks。清理站点数据前应先导出。
- /api/vision 的采集、控制和图像由本地工位承担。相机采用 MuJoCo 射线、几何体颜色与光轴深度，320 × 240。另有 640 × 480 离屏彩色预览。位置为基座系毫米，角度为度，外部四元数为 xyzw。园区渲染使用原生网格，动力学使用组合 MJCF。
- AI、linkage、Python、硬件配置与连接继续依赖原服务版。静态版只提供标准 PiPER。保留服务版原有构建命令与原生工位。
- 当前解释器接受 enable、disable、speed、wait、wait_until、home、zero、rest、print、movej、joint、relative_joint、movej_xyz、movel、gripper、record、set、change、repeat、for、while、if、call、checkpoint、trajectory、capture_rgbd。具体表达式见 frontend/src/web-program.ts。linear_pose、shift、rotate、list_set、list_remove、部分表达式、单步、指定起点及服务端预演尚未移植。未知操作码在运行前报错，部分表达式和目标在执行时才校验。
- 视觉取点来自像素和深度。默认示例沿用各颜色函数中的姿态，面板单色抓放另用 OBB 多方向候选规划。轨迹按反馈帧采样，未实现原生速度与力控制的全部语义。

## 本机回归

在 frontend 目录执行。Node 24，Linux Chromium，Playwright 使用本机浏览器，必要时通过 CHROME 环境变量指定可执行文件。浏览器测试使用上述静态服务。

```bash
node tests/park.mjs
node tests/physics.mjs
env LAYOUT=shifted node tests/physics.mjs
env SCENE=park node tests/physics.mjs
env SCENE=park LAYOUT=shifted node tests/physics.mjs
env SWITCHES=20 node tests/web.mjs
env SORT=1 node tests/web.mjs
```

- 浏览器静态启动、拖动 J1、函数条件等待、相机像素、默认三色程序通过。测试监听 /api/ 与 WebSocket。20 次切换每次保留一个 Worker，主页面 JS 堆约 26 至 47 MB，未覆盖全部 WASM 和 GPU 内存。
- Node 加速运行同一份 Worker，2 ms 步进。两个场景各两种摆位检查初始双相机定位误差小于 5 mm、双指各大于 0.08 N 且离桌至少 25 mm、释放后延时检查落格范围和高度。暂停、停止、园区货箱拒绝和返航通过。固定路径单测到站与返程平面误差分别约 1.65、1.69 mm，航向误差绝对值均小于 0.0025 rad。
- 尚未完成 Windows Chrome、Edge、Ubuntu 正式 Chrome、隔离局域网、完整性能指标、人工遮挡、逐轴 TCP 拖动、轨迹导入导出、存储满和资源异常的全部验收。没有实机测试。
- 官方 @mujoco/mujoco 3.10.0，Apache-2.0，完整性见 npm 锁文件。PiPER 取自本仓库 URDF，SCOUT 取自外部 scout_park 的 scene.py 和 scout 资源，来源见该目录 sources.json，scout/package.xml 声明 BSD。生成的网格哈希在各场景 manifest 中。外部园区资源不随此分支提交，再分发前仍需逐项核对授权。没有发布站点。
