import {labs} from './course-examples';
import './courses.css';

const lessons = [
 {title:'直线与圆弧',examples:['03-arc'],
  idea:'实验先沿基座 X 轴走直线，再用正弦、余弦生成半径 20 mm 的目标点，再用 MoveL 逐段连接。',
  steps:['找出圆心 (300, 0, 450) mm 和弧线起点。','先运行到 90°，再将起始角和步长一起从 10° 改为 30°。'],
  check:'90° 圆弧改用 30° 步长后有几段？',answer:'3 段直线。步长越大，弦与圆弧之间的最大偏差越大。这里没有使用原生圆弧指令。'},
 {title:'逆运动学 IK',examples:['02-ik'],
  idea:'正解从关节角算出工具中心点 TCP 的位姿。逆解从目标位姿反求关节角，可能有多组解，也可能无解。',
  steps:['打开 IK 实验，找到第二个末端直线移动，记录基座系 XYZ（mm）。','只把 X 减少 5 mm，比较修改前后的仿真关节角或预演报错。'],
  check:'只改变 X，为什么多个关节会一起动？',answer:'各关节通过连杆共同决定末端位置。还要满足关节限位和姿态约束，邻近目标也可能跨越不同解。'},
 {title:'OpenCV 视觉提取',view:'mask',examples:['04-rgbd'],
  idea:'对照 OpenCV 的颜色阈值与轮廓提取思路。工位用射线命中的材质颜色筛选红、蓝、黄像素，再结合深度恢复点云。',
  steps:['在桌面工位采集 RGB-D，展开俯视相机，查看识别输入。','切换到深度通道，比较工件顶面和桌面。'],
  check:'两个同色工件会发生什么？',answer:'当前算法按颜色聚合点，没有分离同色实例。可以先做连通域分割，再分别拟合。'},
 {title:'OBB 与夹取方向',view:'obb',examples:['07-obb'],
  idea:'工位从顶面点云搜索最小面积旋转矩形，再结合支撑面估计高度。青色线框表示包围盒，橙色箭头表示夹爪闭合轴。',
  steps:['采集 RGB-D，对比蓝长方块与黄圆柱。','切换到移位摆位，加载 / 重置后重新采集，比较方向。'],
  check:'为什么黄圆柱的箭头不能直接当作物体朝向？',answer:'圆形顶面没有唯一长轴。当前用工件相对基座的方位选择夹取方向。'},
 {title:'GraspNet 抓取候选',view:'grasp',examples:['08-grasp'],
  idea:'GraspNet 类方法可以从点云预测多个抓取位姿、开口和评分。此处用 OBB 构造三种接近角，展示候选的几何含义，不做神经网络推理。',
  steps:['在桌面工位采集 RGB-D，选择蓝长方块，开启抓取候选。','选择一个倾角，确认绿色夹爪后点「抓放所选候选」。重新摆位再比较其他候选。'],
  check:'能直接执行图中的任一姿态吗？',answer:'选择后先检查开口与连续逆解。失败时停止，不改选其他倾角。执行中仍可能发生碰撞或滑落。'},
 {title:'YOLO 目标检测',
  idea:'目标检测器从 RGB 图像给出类别、置信度和二维框。课程中的“最佳目标 + 深度”还需要筛选目标、取得有效深度并完成坐标变换。网页不加载 YOLO 权重。',
  steps:['设想画面中有两个红色方块，一个置信度高但被遮挡，另一个完整可见。','列出从检测框到夹爪目标还缺哪些数据。'],
  check:'框中心落在背景上怎么办？',answer:'先在目标区域筛选有效前景深度，再结合内外参定位。还需估计抓取方向、开口与可达性，置信度不代表抓取成功率。'},
 {title:'手眼标定',view:'depth',examples:['05-camera'],
  idea:'像素和深度先通过内参反投影成相机系三维点，再用外参变换到基座系。仿真直接读取相机位姿，省去了实机标定求解。',
  steps:['采集同一帧，展开俯视与腕部相机，寻找共同可见的工件。','对照两幅深度图，判断相机移动后哪些坐标需要更新。'],
  check:'腕部相机随手臂移动，哪段变换可保持不变？',answer:'刚性安装时相机到末端的变换固定。末端到基座的变换随关节角变化，必须与图像采集时刻对应。'},
 {title:'ROS 2 Action',examples:['01-action'],
  idea:'把一次挥臂看成一个耗时目标。Goal 描述要做什么，Feedback 报告进展，Result 在任务结束时返回。这里用本地程序类比，未连接 ROS 2 Action 服务。',
  steps:['找到目标角变量，对照日志中的 J1 到位反馈。','在仿真中运行，观察进度和关节角。再次运行并中途停止，比较两次终态。'],
  check:'J1 到达 10° 时任务是否已经结束？',answer:'后面还有等待和日志输出。单次反馈不能代替最终结果。'},
 {title:'传统视觉抓取',view:'obb',examples:['12-mujoco-sort'],
  idea:'用三色分拣把感知和动作连起来。采集 RGB-D 后检查 OBB 是否可见，再调用对应颜色的抓取函数。',
  steps:['打开三色视觉分拣，沿红色分支找到可见性判断和未识别时的输出。','在浏览器桌面工位运行，观察夹爪闭合、提起、转运和释放，逐一核对托盘中的工件。'],
  check:'程序结束就能证明分拣成功吗？',answer:'还需核对是否漏检、转运中是否滑落，以及最终位置是否在对应托盘内。'}
];

const names:Record<string,string>={...Object.fromEntries(labs.map(l=>[l.file.split('.')[0],l.name.split(' · ')[0]])),'12-mujoco-sort':'三色视觉分拣'};
let current=0;
export function courses(open:(title:string,body:string)=>void,example:(file:string)=>void,vision:(view:string)=>void){
 const item=lessons[current];
 open('PiPER · 配套课程',`<div class="course-layout"><nav aria-label="课程目录">${lessons.map((l,i)=>
  `<button data-lesson="${i}" aria-pressed="${i===current}"><b>${String(i+1).padStart(2,'0')}</b>${l.title}</button>`).join('')}</nav>
  <article><h2>${item.title}</h2><p>${item.idea}</p>
  <h4>课堂练习</h4><ol>${item.steps.map(s=>`<li>${s}</li>`).join('')}</ol>
  <details><summary>想一想 · ${item.check}</summary>${item.answer}</details>
  <footer>${item.view?'<button class="primary" id="course-lab">进入视觉工位</button>':''}
  ${(item.examples??[]).map(id=>`<button data-practice="${id}">打开${names[id]}</button>`).join('')}
  ${current+1<lessons.length?'<button id="course-next">下一课 →</button>':''}</footer>
  ${item.view?'<small>建议使用浏览器 MuJoCo 桌面工位。已安装原生组件也可在服务版选择原生窗口。</small>':''}</article></div>`);
 const select=(i:number)=>{current=i;courses(open,example,vision);};
 document.querySelectorAll<HTMLButtonElement>('[data-lesson]').forEach(b=>b.onclick=()=>select(Number(b.dataset.lesson)));
 document.querySelectorAll<HTMLButtonElement>('[data-practice]').forEach(b=>b.onclick=()=>example(b.dataset.practice+'.piper.json'));
 document.querySelector('#course-next')?.addEventListener('click',()=>select(current+1));
 document.querySelector('#course-lab')?.addEventListener('click',()=>vision(item.view!));
}
