# PiPER 浏览器 MuJoCo 交接

更新于 2026-12-17。当前工作树 /home/agilex/桌面/robot_arm-web。后续修改同步更新 docs/MuJoCo网页版迁移日志.md。以下均为本机仿真流程，保留机械臂原服务入口，SCOUT MINI 只做仿真。没有真机验收。

## 接手先跑

在已准备好依赖的本机，用以下命令启动无硬件服务。4196 是本轮临时测试端口，若已占用请先核实进程归属。浏览器访问 http://127.0.0.1:4196/ 。进入 mujoco 面板，选择浏览器 MuJoCo。当前窗口需持有控制权，普通仿真空闲，原生工位已退出。

```bash
cd /home/agilex/桌面/robot_arm-web && env PIPER_ROBOT=piper PIPER_HARDWARE=0 PIPER_ALLOW_MOTION=0 /home/agilex/桌面/piper图像化编程网页/.venv/bin/python -m uvicorn backend.app:app --host 127.0.0.1 --port 4196 --log-level warning
```

## 本轮功能与验收

1. 桌面选移位摆位，保持工件 OBB 勾选，观察蓝长方块顶面的橙色双箭头。选择蓝长方块并点击视觉抓放。夹爪两指应沿箭头相向闭合。方块和圆柱使用等价夹取方向。自动对齐用于面板视觉抓放，已有 Blockly 工程仍执行用户写入的姿态。框的测量来自 RGB-D，测量后跟随仿真刚体。
2. 切到 SCOUT MINI 园区。先调好视角，再点三维选点。按住左键定停车位置，拖动超过地面 35 mm 定车头方向，松开后预检并执行。右键或再次点击按钮取消。Esc 是软件急停。仅接受可达区域内的点，X 为 −6.5 至 0.1 m，Y 为 ±2.6 m。遮挡区域请先换视角。车臂互斥，视觉作业仍需到抓取区。
3. Chromium 一次拖动目标为 (−4.122714, −0.130411, −0.195166)，停车反馈为 (−4.1236, −0.1289, −0.1976)，单位 m、m、rad。按界面读数计算误差约 1.75 mm 和 0.00243 rad。测试覆盖右键取消、选点到站、停止、退出及 Blockly 工作区保留。导航期间 WebSocket 发往服务的消息类型只有 heartbeat。

| 工况 | 蓝长方块对齐误差 ° | 本组最大指部穿透 mm |
| --- | ---: | ---: |
| 桌面标准 | 0.02228 | 0.487 |
| 桌面移位 | 0.00036 | 0.406 |
| 园区标准 | 0.01790 | 0.486 |
| 园区移位 | 0.01130 | 0.407 |

## 源码与复测

- frontend/src/rgbd.ts 计算方向，local-workcell.ts 绘制双箭头，grasp.ts 生成腕姿，ik.ts 进行连续逆解。
- frontend/src/ground-picker.ts 负责地面射线与拖动。physics.worker.ts 验证路径，navigation.ts 搜索绕障路线并输出仿真轮速。
- frontend/src/main.ts 处理服务与本地执行器切换。纯静态版没有 Python 转换服务。浏览器工位的执行按钮运行积木。
- 本机构建使用现有 Node、Python 环境和官方 MuJoCo 3.10.0。外部园区目录为 /home/agilex/microduck-lumimoon/scout_park。迁机需另备该目录，可用 SCOUT_PARK_DIR 指定。模型或导出逻辑改变时先导出，再构建。构建会刷新对应 dist 目录。

```bash
cd /home/agilex/桌面/robot_arm-web && /home/agilex/桌面/piper图像化编程网页/.venv/bin/python -m backend.export_web
```

```bash
cd /home/agilex/桌面/robot_arm-web/frontend && npm run build && npm run build:web
```

另开终端执行。浏览器测试需要上述无硬件服务，建议在没有其他控制窗口的端口运行。

```bash
cd /home/agilex/桌面/robot_arm-web/frontend && env SERVICE_URL=http://127.0.0.1:4196 CHROME=/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome node tests/web-service.mjs
```

```bash
cd /home/agilex/桌面/robot_arm-web/frontend && env PICK=1 SCENE=park LAYOUT=shifted DETOUR=1 node tests/physics.mjs
```

改用 SCENE=desk 或 LAYOUT=standard 可复测其余组合。去掉 PICK 可验证原积木程序。当前测试只覆盖指定的静态园区和工件，未验收动态障碍、Windows、稳定高帧率或真实设备。浏览器存储按端口隔离，换端口前请导出重要工程。

## 三、课程候选抓放与日志复测

中文桌面目录检出 main，提供原生工位。桌面 robot_arm-web 检出 web，服务模式保留原生入口并可进入浏览器工位，纯静态模式只在浏览器计算。两者共享 Git 元数据，不要删除主工作树。移动后 Git 工作树记录仍可能指向旧路径。

打开示例库的 GraspNet 抓取候选，服务版需点浏览器 MuJoCo。默认选蓝块，绿色为选中姿态。选择倾角后点抓放所选候选。积木运行只检查开口。每次比较同一工件前先重置。倾角相对于 OBB 夹取局部轴，候选来自几何计算。路径不可达时不替换角度。打开日志应直接看到最新记录。

在 frontend 下运行 PICK=1 TILT=-25 node tests/physics.mjs，分别替换为 -20 和 -30。默认工位为桌面标准摆位。去掉两个环境变量测试三色积木。
