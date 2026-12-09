# MuJoCo 课堂运行库

正式服务从本目录加载原生 MuJoCo 3.10.0。课堂默认使用服务端 MuJoCo，可手动切换到浏览器中的 Bullet。模型定义位于 `backend/grasp_scene.xml`，各机型的桌面位置和关节示例由 `backend/grasp_class.py` 设置。

## 可以直接运行的平台

已附 Linux x86_64 的 `linux-x86_64/libmujoco.so.3.10.0` 和 `linux-x86_64/grasp_bridge.so`。原版库来自官方 3.10.0 Linux wheel，所有复制的文件都已和原 wheel 的 RECORD 比对哈希。x86_64 平台需要 glibc 2.27 或更高。课堂调用标准 C 接口，服务端使用 Python 自带的 ctypes，桥接库依赖按自身目录解析。接触仿真运行在 CPU 上，回放由网页绘制。

`provenance.json` 记录两个共享库的哈希、官方版本和编译器。`LICENSE` 和 `LICENSES_THIRD_PARTY.md` 随原库分发。

## 重建或适配另一种架构

在项目根目录执行下列命令可用现有运行库和随包头文件重建当前架构的接口。

```bash
./vendor/mujoco/build_bridge.sh
```

如需在 Linux aarch64 上使用原生求解器，可将官方相同版本的 Linux aarch64 运行库放到 `vendor/mujoco/linux-aarch64/libmujoco.so.3.10.0`，在目标机安装 C 编译器后运行同一脚本。当前包已验证的是 x86_64。项目服务启动后，可用浏览器读取 `/api/classroom/grasp/engines` 查看服务端实际检测到的引擎。更换架构或运行库后需重启服务。

## 模型和反馈

每次实验单独建立模型和状态。方块、桌面以及左右指垫由 MuJoCo 做动力学和接触计算。机械臂部分使用网页规划器产生的关节轨迹，掌部的动态刚体由焊接约束跟踪 FK 得到的参考位姿。方块有独立的自由关节，抬起和放稳靠接触及摩擦产生。指垫由两个独立、有限力的滑动关节驱动。校验端点只接受已经识别的工作区程序，不接受用户提供的 MJCF 或动态库路径。

`mj_contactForce` 返回的法向力按指垫侧汇总并投影至夹持方向。核验覆盖双侧接触、离桌高度、释放位置和静止时间。核验包含“夹空”和“夹住后未抬起”的失败用例。

官方发行记录： https://github.com/google-deepmind/mujoco/releases/tag/3.10.0
