const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/parcel-lab-C01mD_5a.js","assets/three-CnvS-gtN.js","assets/viewer-DwRnuuA1.js","assets/blockly-BzPvetxV.js","assets/parcel-lab-LFkXk3im.css"])))=>i.map(i=>d[i]);
var Ln=Object.defineProperty;var Sn=(c,a,e)=>a in c?Ln(c,a,{enumerable:!0,configurable:!0,writable:!0,value:e}):c[a]=e;var x=(c,a,e)=>Sn(c,typeof a!="symbol"?a+"":a,e);import{g as D1,p as On,r as M2,f as ce,d as t,P as wn,R as bn,s as ua,V as An,a as ma,c as In,h as Rn}from"./viewer-DwRnuuA1.js";import{i as _a,u as Ye,E as Q,r as de,a as Cn,g as So,d as Ee,B as bt,F as ue,b as kn,W as Oo,s as g2,c as Pt,e as Hn,C as E2,f as Pn,h as Ta,j as Nn,M as Vn,k as x2,T as ya,l as fa,m as Dn,V as Ea,P as Un,n as ne,o as Fn}from"./blockly-BzPvetxV.js";import{G as me,M as L2,R as Bn,a as qn,D as wo,A as v2,V as Dt,b as Gn,P as jn,c as Xn,d as zn,W as bo,S as S2,L as $n,T as Zn,I as Wn,B as pe,e as Ke,f as xa,C as Jn,g as Ao,h as u2,i as Yn,j as Io,F as Kn,k as Ro,l as Qe,m as Co,n as Qn,o as k1,p as t2,q as Bt,E as tr,Q as e2,r as re}from"./three-CnvS-gtN.js";const er="modulepreload",ar=function(c){return"/"+c},La={},sr=function(a,e,i){let r=Promise.resolve();if(e&&e.length>0){let n=function(o){return Promise.all(o.map(v=>Promise.resolve(v).then(T=>({status:"fulfilled",value:T}),T=>({status:"rejected",reason:T}))))};document.getElementsByTagName("link");const l=document.querySelector("meta[property=csp-nonce]"),g=(l==null?void 0:l.nonce)||(l==null?void 0:l.getAttribute("nonce"));r=n(e.map(o=>{if(o=ar(o),o in La)return;La[o]=!0;const v=o.endsWith(".css"),T=v?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${o}"]${T}`))return;const m=document.createElement("link");if(m.rel=v?"stylesheet":er,v||(m.as="script"),m.crossOrigin="",m.href=o,g&&m.setAttribute("nonce",g),document.head.appendChild(m),v)return new Promise((u,_)=>{m.addEventListener("load",u),m.addEventListener("error",()=>_(new Error(`Unable to preload CSS for ${o}`)))})}))}function d(n){const l=new Event("vite:preloadError",{cancelable:!0});if(l.payload=n,window.dispatchEvent(l),!l.defaultPrevented)throw n}return r.then(n=>{for(const l of n||[])l.status==="rejected"&&d(l.reason);return a().catch(d)})},Y=c=>({op:"print",value:c}),e1=(c,a="blue")=>({get:"obb",color:a,metric:c}),a2=(...c)=>[{op:"capture_rgbd"},{op:"if",condition:e1("visible"),then:c,else:[Y("未识别到蓝长方块，请检查遮挡")]}],ko=c=>({get:"joint",index:c}),s2=c=>({calc:"*",args:[20,{calc:c,args:[{var:"角度"}]}]}),Ho=[{op:"enable"},{op:"speed",value:30}];function Ct(c,a,e,i,r=2){return{file:c+".piper.json",name:a,description:e,level:r,program:i,schema:1,robot_id:"piper",poses:{}}}const Po={piper:{q:[0,55,-75,0,35,0],center:[300,0,450]},piper_x:{q:[0,40,-50,0,15,0],center:[304,-46,490]},nero:{q:[0,-30,0,60,0,10,0],center:[-66,30,790]},midi:{q:[0,65,-70,0,-25,0],center:[112,-5,301]}},rt=(c,...a)=>({calc:c,args:a}),ut=(c,a)=>({op:"set",name:c,value:a}),ct=c=>({var:c}),le=(c,a,e)=>({op:"if",condition:c,then:[Y(a)],else:[Y(e)]});function ir(c){const{q:a,center:[e,i,r]}=Po[c],d=(o,v)=>({op:"movel",xyz:[o,v,r]}),n=[...Ho,{op:"movej",q:a}],l=c==="nero"?[2,4,7]:[2,3],g=o=>[Y(o+" "+l.map(v=>"J"+v).join("、")+" / °"),...l.map(v=>Y(ko(v)))];return[Ct("03-arc","直线与圆弧 · 弦长实验","先沿 X 走直线，再用 20 mm 半径的四分之一圆比较采样步长。",[...n,d(e,i),d(e+20,i),{op:"for",name:"角度",start:10,end:90,step:10,body:[d(rt("+",e,s2("cos")),i===0?s2("sin"):rt("+",i,s2("sin")))]}],3),Ct("02-ik","IK · 末端与关节",(c==="piper"?"重置桌面工位后，":"")+"比较两次定位的关节角，单位为度。",[...n,d(e+10,i),...g("第一点"),d(e+25,i),...g("第二点")])]}const or=[Ct("04-rgbd","视觉提取 · 颜色与可见性","采集一帧，逐色判断。对照相机识别输入和日志。",[{op:"capture_rgbd"},...["red","blue","yellow"].map((c,a)=>{const e=["红","蓝","黄"][a];return{op:"if",condition:e1("visible",c),then:[Y(e+"色可见")],else:[Y(e+"色未检出")]}})]),Ct("07-obb","OBB · 长宽与方向","测量蓝长方块，比较长轴角与夹爪闭合轴。",a2(Y("长、宽、高 / mm"),...["length","width","height"].map(c=>Y(e1(c))),Y("长轴角 / °"),Y(e1("yaw")))),Ct("08-grasp","GraspNet · 抓取候选","运行积木检查开口。进入浏览器 MuJoCo，选择绿色候选并单独执行抓放。",a2({op:"set",name:"预开口",value:{calc:"+",args:[e1("width"),10]}},Y("预开口 / mm"),Y({var:"预开口"}),{op:"if",condition:{calc:"<=",args:[{var:"预开口"},65]},then:[Y("宽度通过，仍需检查可达性与碰撞")],else:[Y("超过教学阈值")]}),3),Ct("05-camera","手眼 · 相机与基座坐标","读取检测来源和基座系 XYZ，结合深度图讨论外参。",a2(Y("来源相机"),Y(e1("camera")),Y("基座 XYZ / mm"),...["x","y","z"].map(c=>Y(e1(c)))))],nr=Ct("01-action","Action · 目标与反馈","本地流程类比。比较 J1 目标和到位读数，再观察任务终态。",[...Ho,{op:"set",name:"目标角",value:10},Y("目标 J1 / °"),Y({var:"目标角"}),{op:"joint",joint:1,angle:{var:"目标角"}},Y("到位反馈 J1 / °"),Y(ko(1)),{op:"wait",seconds:2},Y("已执行到程序末尾")]),rr=[Ct("04-rgbd","视觉提取 · 红色阈值","使用 OpenCV HSV 样本，改变色相并查看掩膜值。",[ut("色相",178),ut("饱和度",200),ut("明度",180),le(rt("and",rt("or",rt("<=",ct("色相"),10),rt(">=",ct("色相"),170)),rt("and",rt(">=",ct("饱和度"),80),rt(">=",ct("明度"),60))),"红色掩膜 255","背景 0")]),Ct("07-obb","OBB · 长宽与方向","由长轴方向求短轴方向，角度按 180° 周期归一化。",[ut("长边",60),ut("短边",24),ut("长轴角",120),le(rt(">",ct("长边"),ct("短边")),"长短轴可区分","请检查尺寸或方向歧义"),Y("短轴角 / °"),Y(rt("%",rt("+",ct("长轴角"),90),180))]),Ct("08-grasp","GraspNet · 抓取候选","比较候选开口和假设的工具上限，不控制夹爪。",[ut("工件宽",54),ut("单侧余量",5),ut("假设上限",70),ut("预开口",rt("+",ct("工件宽"),rt("*",2,ct("单侧余量")))),Y("预开口 / mm"),Y(ct("预开口")),le(rt("<=",ct("预开口"),ct("假设上限")),"开口初筛通过，仍需检查姿态与碰撞","开口不足")]),Ct("05-camera","手眼 · 相机与基座坐标","平行坐标轴下，从像素和深度求基座系 X。",[ut("像素u",350),ut("主点u",320),ut("焦距像素",600),ut("深度",400),ut("相机原点X",100),ut("相机系X",rt("/",rt("*",rt("-",ct("像素u"),ct("主点u")),ct("深度")),ct("焦距像素"))),Y("基座 X / mm"),Y(rt("+",ct("相机原点X"),ct("相机系X")))])],hr=Ct("09-sort","传统视觉抓取 · 三色分拣决策","使用三色检测样本，记录目标托盘或跳过原因。",[...["红","蓝","黄"].flatMap((c,a)=>[ut(c+"色可见",a===1?0:1),le(rt("==",ct(c+"色可见"),1),c+"色 → "+(a+1)+" 号托盘",c+"色未检出，跳过")])]);function cr(c){return[...ir(c),...c==="midi"?rr:or,nr,...c==="midi"?[hr]:[]].map(e=>({...e,robot_id:c,file:c==="piper"?e.file:c+"-"+e.file}))}const dr=new Set("01-hello 02-wave 03-nod 04-teach 05-pick-place 06-square 07-circle 08-pallet 09-tower 10-dance 11-react".split(" ").map(c=>c+".piper.json"));function pr(c,a){return[...a,...c.filter(e=>a[0].robot_id!=="piper"||!dr.has(e.file))]}const ft=[{title:"直线与圆弧",examples:["03-arc"],idea:"实验先沿基座 X 轴走直线，再用正弦、余弦生成半径 20 mm 的目标点，再用 MoveL 逐段连接。",steps:["找出圆心 (300, 0, 450) mm 和弧线起点。","先运行到 90°，再将起始角和步长一起从 10° 改为 30°。"],check:"90° 圆弧改用 30° 步长后有几段？",answer:"3 段直线。步长越大，弦与圆弧之间的最大偏差越大。这里没有使用原生圆弧指令。"},{title:"逆运动学 IK",examples:["02-ik"],idea:"正解从关节角算出工具中心点 TCP 的位姿。逆解从目标位姿反求关节角，可能有多组解，也可能无解。",steps:["打开 IK 实验，找到第二个末端直线移动，记录基座系 XYZ（mm）。","只把 X 减少 5 mm，比较修改前后的仿真关节角或预演报错。"],check:"只改变 X，为什么多个关节会一起动？",answer:"各关节通过连杆共同决定末端位置。还要满足关节限位和姿态约束，邻近目标也可能跨越不同解。"},{title:"OpenCV 视觉提取",view:"mask",examples:["04-rgbd"],idea:"对照 OpenCV 的颜色阈值与轮廓提取思路。工位用射线命中的材质颜色筛选红、蓝、黄像素，再结合深度恢复点云。",steps:["在桌面工位采集 RGB-D，展开俯视相机，查看识别输入。","切换到深度通道，比较工件顶面和桌面。"],check:"两个同色工件会发生什么？",answer:"当前算法按颜色聚合点，没有分离同色实例。可以先做连通域分割，再分别拟合。"},{title:"OBB 与夹取方向",view:"obb",examples:["07-obb"],idea:"工位从顶面点云搜索最小面积旋转矩形，再结合支撑面估计高度。青色线框表示包围盒，橙色箭头表示夹爪闭合轴。",steps:["采集 RGB-D，对比蓝长方块与黄圆柱。","切换到移位摆位，加载 / 重置后重新采集，比较方向。"],check:"为什么黄圆柱的箭头不能直接当作物体朝向？",answer:"圆形顶面没有唯一长轴。当前用工件相对基座的方位选择夹取方向。"},{title:"GraspNet 抓取候选",view:"grasp",examples:["08-grasp"],idea:"GraspNet 类方法可以从点云预测多个抓取位姿、开口和评分。此处用 OBB 构造三种接近角，展示候选的几何含义，不做神经网络推理。",steps:["在桌面工位采集 RGB-D，选择蓝长方块，开启抓取候选。","选择一个倾角，确认绿色夹爪后点「抓放所选候选」。重新摆位再比较其他候选。"],check:"能直接执行图中的任一姿态吗？",answer:"选择后先检查开口与连续逆解。失败时停止，不改选其他倾角。执行中仍可能发生碰撞或滑落。"},{title:"YOLO 目标检测",idea:"目标检测器从 RGB 图像给出类别、置信度和二维框。课程中的“最佳目标 + 深度”还需要筛选目标、取得有效深度并完成坐标变换。网页不加载 YOLO 权重。",steps:["设想画面中有两个红色方块，一个置信度高但被遮挡，另一个完整可见。","列出从检测框到夹爪目标还缺哪些数据。"],check:"框中心落在背景上怎么办？",answer:"先在目标区域筛选有效前景深度，再结合内外参定位。还需估计抓取方向、开口与可达性，置信度不代表抓取成功率。"},{title:"手眼标定",view:"depth",examples:["05-camera"],idea:"像素和深度先通过内参反投影成相机系三维点，再用外参变换到基座系。仿真直接读取相机位姿，省去了实机标定求解。",steps:["采集同一帧，展开俯视与腕部相机，寻找共同可见的工件。","对照两幅深度图，判断相机移动后哪些坐标需要更新。"],check:"腕部相机随手臂移动，哪段变换可保持不变？",answer:"刚性安装时相机到末端的变换固定。末端到基座的变换随关节角变化，必须与图像采集时刻对应。"},{title:"ROS 2 Action",examples:["01-action"],idea:"把一次挥臂看成一个耗时目标。Goal 描述要做什么，Feedback 报告进展，Result 在任务结束时返回。这里用本地程序类比，未连接 ROS 2 Action 服务。",steps:["找到目标角变量，对照日志中的 J1 到位反馈。","在仿真中运行，观察进度和关节角。再次运行并中途停止，比较两次终态。"],check:"J1 到达 10° 时任务是否已经结束？",answer:"后面还有等待和日志输出。单次反馈不能代替最终结果。"},{title:"传统视觉抓取",view:"obb",examples:["12-mujoco-sort"],idea:"用三色分拣把感知和动作连起来。采集 RGB-D 后检查 OBB 是否可见，再调用对应颜色的抓取函数。",steps:["打开三色视觉分拣，沿红色分支找到可见性判断和未识别时的输出。","在浏览器桌面工位运行，观察夹爪闭合、提起、转运和释放，逐一核对托盘中的工件。"],check:"程序结束就能证明分拣成功吗？",answer:"还需核对是否漏检、转运中是否滑落，以及最终位置是否在对应托盘内。"}];function lr(c){if(c==="piper")return ft;const{q:a,center:e}=Po[c],i=c==="midi"?"Link6 原点（未加工具偏移）":"TCP",r=c==="nero"?"观察 J2、J4 和 J7。七轴有冗余自由度，同一末端位姿可对应不同肘部姿态。":"对比 J2 和 J3，记录两个位置的角度差。",d=[{...ft[0],steps:[`在普通仿真中检查 ${a.length} 轴起始角 [${a.join(", ")}]°。圆心为基座系 (${e.join(", ")}) mm，起点在圆心正 X 方向 20 mm。`,ft[0].steps[1]]},{...ft[1],idea:`本机型以 ${i} 为末端参考。MoveL 保持起始朝向，逐点反求关节角。${r}`,steps:[`运行后查看日志。两个目标的基座系 X 分别为 ${e[0]+10} 和 ${e[0]+25} mm。`,ft[1].steps[1]]},{title:ft[2].title,examples:["04-rgbd"],idea:"OpenCV 的 8 位 HSV 色相范围为 0～179，红色跨越首尾。用单个像素模拟阈值筛选，整幅掩膜还可用于提取轮廓。",steps:["运行并查看日志，依次试色相 178、5、90。","保持色相 5，将饱和度降到 30。"],check:"为什么只看色相容易误判？",answer:"低饱和度时色相不稳定。样本还要求饱和度至少 80、明度至少 60。"},{title:ft[3].title,examples:["07-obb"],idea:"已知旋转包围盒在基座 XY 平面内的长轴角，从正 X 轴逆时针计量。沿短边夹取时，闭合轴与长轴垂直。",steps:["对 60 × 24 mm 的矩形，检查长轴 120° 对应的短轴角。","把长边改成 24 mm，再判断输出角是否有唯一意义。"],check:"为何结果是 30°？",answer:"210° 和 30° 描述同一条无向轴。正方形不能单凭边长选出唯一长轴。"},{title:ft[4].title,examples:["08-grasp"],idea:"GraspNet 类方法可提出多个抓取位姿、开口和评分。用虚拟夹具对候选做宽度初筛，70 mm 是练习假设，不代表本机夹具规格。",steps:["计算宽 54 mm、每侧留 5 mm 时所需开口。","将宽度改为 62 mm，比较日志。"],check:"开口足够就能抓取吗？",answer:"还要检查接近方向、连续逆解、碰撞和接触。这里没有运行神经网络或夹爪。"},ft[5],{title:ft[6].title,examples:["05-camera"],idea:"假设相机坐标轴与基座平行。用针孔模型计算 X相机 = (u − cx) × Z / fx，再加相机原点在基座系的 X。深度和位置使用 mm。",steps:["检查示例输出是否为 120 mm。","将像素 u 改为主点 320，再改变深度，观察结果。"],check:"相机转动后还能直接相加吗？",answer:"需要先用外参旋转三维点，再加平移。腕部相机还要结合采图时刻的末端位姿。"},ft[7],{title:ft[8].title,examples:["09-sort"],idea:"把传统视觉抓取拆成检测、目标筛选、抓放规划和结果确认。本练习用 1 表示检出、0 表示缺失，只执行分拣决策。",steps:["运行三色样本，检查哪个目标被跳过。","把蓝色可见改成 1，比较托盘编号。"],check:"日志中有托盘编号能证明抓放成功吗？",answer:"编号仅是目标。还需验证定位、可达性、夹持和释放后的实际落点。"}];if(c!=="midi"){for(const n of[2,3,4,6,8])d[n]=ft[n];d[8]={...ft[8],steps:[ft[8].steps[0],"重置到标准摆位，在浏览器或原生桌面工位运行一次。核对双指夹持、抬升、释放与三个托盘落点。"]}}return d}let H1=0;function No(c,a,e,i,r){var v,T;const d=lr(c.id),n=c.id==="piper"?"":c.id+"-",l={...Object.fromEntries(a.map(m=>[m.file.slice(n.length).split(".")[0],m.name.split(" · ")[0]])),"12-mujoco-sort":"三色视觉分拣"},g=d[H1];e(c.name+" · 配套课程",`<div class="course-layout"><nav aria-label="课程目录">${d.map((m,u)=>`<button data-lesson="${u}" aria-pressed="${u===H1}"><b>${String(u+1).padStart(2,"0")}</b>${m.title}</button>`).join("")}</nav>
  <article><h2>${g.title}</h2><p>${g.idea}</p>
  <h4>课堂练习</h4><ol>${g.steps.map(m=>`<li>${m}</li>`).join("")}</ol>
  <details><summary>想一想 · ${g.check}</summary>${g.answer}</details>
  <footer>${g.view?'<button class="primary" id="course-lab">进入视觉工位</button>':""}
  ${(g.examples??[]).map(m=>`<button data-practice="${m}">打开${l[m]}</button>`).join("")}
  ${H1+1<d.length?'<button id="course-next">下一课 →</button>':""}</footer>
  ${g.view?"<small>建议使用浏览器 MuJoCo 桌面工位。已安装原生组件也可在服务版选择原生窗口。</small>":c.id!=="midi"?"":"<small>普通仿真 · 视觉练习使用示例数据，不连接相机。运行后在日志中查看结果。</small>"}</article></div>`);const o=m=>{H1=m,No(c,a,e,i,r)};document.querySelectorAll("[data-lesson]").forEach(m=>m.onclick=()=>o(Number(m.dataset.lesson))),document.querySelectorAll("[data-practice]").forEach(m=>m.onclick=()=>i((m.dataset.practice==="12-mujoco-sort"?"":n)+m.dataset.practice+".piper.json")),(v=document.querySelector("#course-next"))==null||v.addEventListener("click",()=>o(H1+1)),(T=document.querySelector("#course-lab"))==null||T.addEventListener("click",()=>r(g.view))}function Vo(c){if(!c||c.readyState!==WebSocket.OPEN)throw new Error("请在当前桌面控制窗口提交。");return new Promise((a,e)=>{const i=performance.now()+1e-5,r=g=>{clearTimeout(l),c.removeEventListener("message",d),c.removeEventListener("close",n),g?a():e(new Error("控制窗口心跳未获确认，请核对连接后重新预览。"))},d=g=>{const o=JSON.parse(g.data);o.type==="pong"&&o.sent===i&&r(!0)},n=()=>r(!1),l=window.setTimeout(n,1500);c.addEventListener("message",d),c.addEventListener("close",n);try{c.send(JSON.stringify({type:"heartbeat",sent:i}))}catch{n()}})}const Do=.25,Mr=c=>c.length===3&&c.every(Number.isFinite)&&Math.hypot(c[0]+.045,c[1])<=Do,gr=(c,a)=>Math.hypot(c[0]-a[0],c[1]-a[1])<=.12;function Sa(c,a){return gr(c,a)?[c[0],c[1],a[2]]:Mr(a)?[-.045,0,0]:a}const U1=[-20,-25,-30],Oa=5,i2=[["grid","桌面网格","网格间距为 100 mm"],["base","基座轴向","桌角方向标，红色 X、绿色 Y、蓝色 Z"],["tcp","TCP 坐标轴","跟随当前工具中心点"],["workspace","工作空间采样","关节范围内的 TCP 位置示例，未筛选碰撞"],["frustum","相机视锥体","显示俯视相机和可用腕部相机的视场"],["projection","相机投影线","从检测相机到工件顶面中心"],["obb","工件 OBB","有向包围盒和夹爪开合方向"],["ghost","抓取姿态虚影","完成规划后显示本次计划夹取姿态，重置摆位可清除"],["trail","TCP 轨迹","记录仿真反馈轨迹，关闭后清空"]],wa={red:"红方块",blue:"蓝长方块",yellow:"黄圆柱"},ba={closed:"双指接触",lifted:"离桌 ≥ 25 mm",placed:"放置区停稳"};class vr{constructor(a){x(this,"panel");x(this,"capture");x(this,"timer");x(this,"revision",0);x(this,"pending",!1);x(this,"captureSuspended",!1);x(this,"changingDisplay",!1);x(this,"message","");x(this,"frame");this.options=a}mount(a){if(this.panel===a&&a.querySelector(".vision-workcell")){this.update();return}this.leave(),this.panel=a,a.innerHTML=`<section class="vision-workcell"><h3>MuJoCo 原生工位</h3><small>可选组件 · 未安装原生 MuJoCo 时可使用浏览器工位</small><select id="native-scene" aria-label="原生仿真场景"><option value="desk">桌面工位</option><option value="parcel">原生工厂 · 快递动态分拣</option></select><div class="vision-actions"><button id="vision-enable" class="primary">打开原生窗口</button><button id="vision-reset">重置摆位</button><button id="vision-disable">退出工位</button><button id="vision-park-task" class="primary" hidden>固定路线投放到 03 仓库</button></div><p id="vision-status" aria-live="polite"></p><div id="vision-output" hidden><div class="vision-actions"><button id="vision-recover" class="primary">解除碰撞并归零</button></div><div class="vision-actions"><select id="vision-color" aria-label="抓取工件"><option value="red">红方块</option><option value="blue">蓝长方块</option><option value="yellow">黄圆柱</option></select><button id="vision-grasp" class="primary">视觉抓放</button></div><label id="native-grasp">GraspNet · 几何候选<select id="native-tilt"><option value="">自动选择</option>${U1.map((r,d)=>`<option value="${r}">候选 ${d+1} · ${r}°</option>`).join("")}</select><small>绿色为选中姿态，紫色为其他候选</small></label><p id="vision-coordinate"></p><ul id="vision-checkpoints"></ul><fieldset class="vision-display">
        <label>场景主题<select id="vision-theme">
          <option value="lab">工业教学实验室</option><option value="factory">智能制造工作站</option>
          <option value="studio">极简产品摄影棚</option></select></label>
        <label>观察视角<select id="vision-view">
          <option value="default">默认视角</option><option value="front">正视</option>
          <option value="top">俯视</option><option value="wide">工位全景</option></select></label>
        <button id="vision-home-view" type="button">恢复默认视角</button>
        <details open>
          <summary>辅助显示</summary>
          <div class="vision-aids">
            ${i2.map(([r,d,n])=>`<label title="${n}"><input type="checkbox" data-aid="${r}">${d}</label>`).join("")}
          </div>
        </details>
      </fieldset></div></section>`;const e=this.el("#vision-theme"),i=this.el("#vision-view");e.onchange=()=>void this.changeDisplay({theme:e.value}),i.onchange=()=>void this.changeDisplay({view:i.value}),this.el("#vision-home-view").onclick=()=>void this.changeDisplay({view:"default"});for(const[r]of i2){const d=this.el(`[data-aid="${r}"]`);d.onchange=()=>void this.changeDisplay({[r]:d.checked})}this.el("#vision-enable").onclick=()=>void this.action("enable"),this.el("#vision-disable").onclick=()=>void this.action("disable"),this.el("#vision-reset").onclick=()=>void this.action("reset"),this.el("#vision-grasp").onclick=()=>void this.action("grasp"),this.el("#vision-park-task").onclick=()=>void this.action("park_task"),this.el("#vision-recover").onclick=()=>void this.action("recover"),this.el("#vision-color").onchange=()=>this.paintFrame(),this.update()}leave(){this.revision++,this.changingDisplay=!1,this.pending=!1,this.captureSuspended=!1,this.message="",this.frame=void 0,this.panel=void 0,this.stopCapture()}update(){var _,y,p,O,w;if(!this.panel)return;const a=this.options.state(),e=!!(a!=null&&a.robot_id)&&["piper","piper_x","nero"].includes(a.robot_id)&&a.mode==="sim"&&!a.real&&this.options.controlled(),i=!!(a!=null&&a.vision),r=this.el("#native-scene"),d=r.querySelector('option[value="park"]');(a==null?void 0:a.robot_id)==="piper"&&!d&&r.add(new Option("SCOUT MINI + PiPER 工业园区（鼠标定点导航）","park")),(a==null?void 0:a.robot_id)!=="piper"&&(d==null||d.remove()),r.disabled=i||this.pending,i&&(r.value=a.vision.scene||"desk"),this.el("#native-grasp").hidden=!e,this.el("#native-tilt").disabled=this.pending||["running","paused"].includes((a==null?void 0:a.run.status)||""),this.el("#vision-grasp").textContent=this.el("#native-tilt").value?"抓放所选候选":"视觉抓放";const n=i&&((_=a.vision)==null?void 0:_.api_version)!==Oa,l=(a==null?void 0:a.run.status)==="running"||(a==null?void 0:a.run.status)==="paused",g=e&&!n&&!(a!=null&&a.estop)&&!l&&!this.pending&&((y=a==null?void 0:a.target_plan)==null?void 0:y.status)!=="rehearsing";this.el("#vision-enable").hidden=i,this.el("#vision-reset").hidden=this.el("#vision-disable").hidden=!i,this.el("#vision-output").hidden=!i;for(const R of["enable","reset","disable","grasp"])this.el("#vision-"+R).disabled=!g||R==="grasp"&&!!(a!=null&&a.err);const o=(p=a==null?void 0:a.vision)==null?void 0:p.display,v=this.el("#vision-park-task");if(v.hidden=!i||r.value!=="park",v.disabled=!g||!!(a!=null&&a.err),this.el("#vision-color").closest(".vision-actions").toggleAttribute("hidden",r.value==="park"),this.el("#native-grasp").hidden=!e||r.value==="park",this.el(".vision-display").disabled=!e||!o||n||this.pending||this.changingDisplay,o&&!this.changingDisplay){this.el("#vision-theme").value=o.theme,this.el("#vision-view").value=o.view;for(const[R]of i2)this.el(`[data-aid="${R}"]`).checked=o[R]}const T=this.el("#vision-recover");T.disabled=!e||n||this.pending||!!(a!=null&&a.estop)||!((O=a==null?void 0:a.vision)!=null&&O.collision)||((w=a==null?void 0:a.target_plan)==null?void 0:w.status)==="rehearsing";const m=a!=null&&a.run.operation&&["vision-grasp","park-warehouse03"].includes(a.run.operation)?a.run:null;this.el("#vision-status").textContent=e?n?"工位接口版本不一致，请重启 Piper 网页服务并刷新页面。":(this.pending?"正在处理工位请求…":this.message)||(a==null?void 0:a.err)||((m==null?void 0:m.status)==="completed"?m.operation==="park-warehouse03"?m.vision_phase:"抓放通过。控制权已归还网页。":(m==null?void 0:m.status)==="stopped"?"视觉抓放已停止。":m==null?void 0:m.vision_phase)||(i?"已连接原生窗口。可在网页拖动 TCP、调节关节或运行积木。":"打开独立的 MuJoCo 窗口，加载当前机型的 URDF 工位。"):"请在拥有控制权的 PiPER、PiPER X 或 NERO 纯仿真窗口中操作。";const u=this.el("#vision-checkpoints");if(!u.children.length)for(const R of Object.keys(ba))u.append(document.createElement("li"));Object.entries(ba).forEach(([R,L],P)=>{var A;const H=u.children[P],C=!!((A=m==null?void 0:m.completed)!=null&&A.includes(R));H.dataset.passed=String(C),H.textContent=C?L+" ✓":L}),i&&e&&!n&&!this.pending&&!this.captureSuspended?this.timer===void 0&&!this.capture&&this.schedule(0):(this.stopCapture(),(!i||!e)&&(this.frame=void 0))}el(a){return this.panel.querySelector(a)}stopCapture(){var a;window.clearTimeout(this.timer),this.timer=void 0,(a=this.capture)==null||a.abort(),this.capture=void 0}schedule(a){this.timer=window.setTimeout(()=>void this.refreshFrame(),a)}async changeDisplay(a){const e=this.revision;this.changingDisplay=!0,this.message="",this.update();try{await this.options.api("/api/vision/workcell","POST",{action:"display",changes:a})}catch(i){this.revision===e&&(this.message=String(i))}finally{this.revision===e&&(this.changingDisplay=!1,this.update())}}showGrasp(){this.el("#vision-color").value="blue",this.el("#native-tilt").value=String(U1[0]),this.update()}tilt(){const a=this.el("#native-tilt").value;return a?Number(a):void 0}async action(a){const e=this.revision;this.message="",this.pending=!0,this.captureSuspended=a==="disable";const i=this.el("#vision-color").value;this.update();try{const r=this.el("#native-scene").value;if(a==="enable"){const n=await(await this.options.api("/api/vision/capabilities")).json();if(n.native===!1)throw new Error("原生 MuJoCo 未安装，请选择浏览器 MuJoCo 或运行 ./install.sh --native");if(n.version!==Oa)throw new Error("请重启 Piper 网页服务并刷新页面。");if(this.revision!==e)return;if(r==="parcel"){await this.options.openFactory();return}}await this.options.api("/api/vision/workcell","POST",{action:a,color:i,scene:r,tilt:this.tilt()}),this.revision===e&&a!=="grasp"&&(this.frame=void 0,this.el("#vision-coordinate").textContent="")}catch(r){this.revision===e&&(this.captureSuspended=!1,this.message=String(r).includes("未知工位操作")||String(r).includes("Not Found")?"工位接口版本不一致。请重启 Piper 网页服务并刷新页面。":String(r))}finally{this.revision===e&&(this.pending=!1,this.update())}}async refreshFrame(){var i;this.timer=void 0;const a=new AbortController,e=this.revision;this.capture=a;try{const r=this.tilt(),d=r===void 0?"":"?"+new URLSearchParams({color:this.el("#vision-color").value,tilt:String(r)}),l=await(await this.options.api("/api/vision/frame"+d,"GET",void 0,a.signal)).json();!a.signal.aborted&&e===this.revision&&(this.frame=l,this.paintFrame())}catch(r){!a.signal.aborted&&e===this.revision&&(this.el("#vision-coordinate").textContent=String(r))}finally{this.capture===a&&(this.capture=void 0,e===this.revision&&((i=this.options.state())!=null&&i.vision)&&this.schedule(850))}}paintFrame(){if(!this.frame)return;const a=this.el("#vision-color").value,i=this.frame.detections[a],r=i==null?void 0:i.top_m.map(l=>(1e3*l).toFixed(1)).join(" / "),d=(i==null?void 0:i.camera)==="wrist"?"腕部 D435":"俯视",n=i!=null&&i.obb?" · OBB 短边 "+Math.round(1e3*i.obb.size_m[1])+" mm":"";this.el("#vision-coordinate").textContent=r?wa[a]+" · "+d+" RGB-D · 基座 XYZ "+r+" mm"+n:"原生相机当前未识别到"+wa[a]+"。"}}const Ot=(c,a=1)=>typeof c=="number"&&Number.isFinite(c)?c.toFixed(a):"—",ur={teaching:"示教目标",sim_command:"仿真执行目标",real_command:"真机执行目标",simulation:"仿真姿态"};class mr{constructor(a){x(this,"root",null);x(this,"width",null);x(this,"effort",null);x(this,"pendingMove");x(this,"lastUnit",null);x(this,"robotId","");x(this,"elements",new Map);this.ctx=a}mount(a){this.cancelPending(),this.root=a,this.elements.clear();const e=this.ctx.robot(),i=this.ctx.state(),r=this.ctx.settings(),[d,n]=this.ctx.widthLimits(),l=(i==null?void 0:i.direct_gripper_effort_max)??r.gripper_effort,g=(i==null?void 0:i.direct_gripper_effort_default)??r.gripper_effort_default??r.gripper_effort;this.robotId!==e.id&&(this.robotId=e.id,this.width=null,this.effort=null);const o=this.ctx.commandUnit();this.lastUnit!==o&&(this.effort=null,this.lastUnit=o);const v=(i==null?void 0:i.mode)==="real"||(i==null?void 0:i.mode)==="observe"?i.real:i==null?void 0:i.sim,T=this.width!==null&&Number.isFinite(this.width)?this.width:D1(v).width??35;this.width=Math.max(d,Math.min(T,n)),this.effort=Math.min(this.effort??g,l),a.innerHTML=`<details id="station-protocol-card" class="device-card hidden" open><summary>固件与协议<span data-f="protocol-label"></span></summary><div id="station-protocol-details"></div></details><details class="device-card jaw" open><summary>夹爪控制<span data-f="jaw-source">—</span></summary>
   <div class="jaw-telemetry"><div><small>当前开度</small><b id="gripper-value" data-f="width">—</b> mm</div><div data-f="angle-row" class="hidden"><small>实测角度</small><b data-f="angle">—</b> °</div><div><small data-f="effort-name">力度反馈</small><b data-f="effort">—</b> <span data-f="feedback-unit"></span></div></div>
   <div class="jaw-health" data-f="health"></div><div class="jaw-aux" data-f="jaw-compare"></div>
   <div class="jaw-fields"><label>目标开度 (mm)<input id="jaw-width" type="number" min="${d}" max="${n}" step="0.1" value="${this.width}"></label>
   <label><span data-f="command-label">${o==="N"?"夹持力":"夹爪扭矩"} (${o})</span><input id="jaw-effort" type="number" min="0" max="${l}" step="any" value="${this.effort}"></label></div>
   <input id="jaw-slider" type="range" aria-label="目标夹爪开度" min="${d}" max="${n}" step="0.1" value="${this.width}">
   <div class="jaw-actions"><button id="jaw-close" type="button">合拢</button><button id="jaw-open" type="button">张开</button></div></details>
   <details class="device-card feedback-compare" ${this.ctx.hardwareConfigured()?"open":""}><summary>目标与反馈<span data-f="compare-source">—</span></summary>
   <p data-f="compare-name" class="panel-caption"></p><table><thead><tr><th>关节</th><th>目标</th><th>反馈</th><th>目标 − 反馈</th></tr></thead>
   <tbody>${e.joint_names.map((O,w)=>`<tr><th>J${w+1}</th><td data-f="goal-${w}">—</td><td data-f="meas-${w}">—</td><td data-f="delta-${w}">—</td></tr>`).join("")}</tbody></table>
   <p data-f="limits" class="joint-limit-warning hidden" role="status"></p><p data-f="tcp" class="feedback-numbers"></p><p data-f="flange" class="panel-caption"></p></details>`;for(const O of Array.from(a.querySelectorAll("[data-f]")))this.elements.set(O.dataset.f,O);const m=a.querySelector("#jaw-width"),u=a.querySelector("#jaw-slider"),_=a.querySelector("#jaw-effort"),y=O=>{this.width=O,m.value=String(O),u.value=String(O)},p=O=>{this.cancelPending();const w=this.ctx.state();if(!(!(w!=null&&w.direct_gripper_available)||!a.isConnected||u.disabled||!this.ctx.controlled()||O!==w.mode||w.mode==="observe")){if(!m.reportValidity()||!_.reportValidity()||!Number.isFinite(m.valueAsNumber)||!Number.isFinite(_.valueAsNumber)){this.ctx.notify("请填写当前工位范围内的开度和力度。","error");return}this.ctx.send({type:"gripper_move",mode:w.mode,width:m.valueAsNumber,effort:_.valueAsNumber})}};m.oninput=()=>{this.width=m.valueAsNumber,Number.isFinite(this.width)&&(u.value=m.value)},m.onchange=()=>{var O;return p((O=this.ctx.state())==null?void 0:O.mode)},u.oninput=()=>{var O;if(y(u.valueAsNumber),this.pendingMove===void 0){const w=(O=this.ctx.state())==null?void 0:O.mode;this.pendingMove=window.setTimeout(()=>p(w),50)}},u.onchange=()=>{var O;return p((O=this.ctx.state())==null?void 0:O.mode)},_.oninput=()=>{this.effort=_.valueAsNumber},a.querySelector("#jaw-close").onclick=()=>{var O;y(d),p((O=this.ctx.state())==null?void 0:O.mode)},a.querySelector("#jaw-open").onclick=()=>{var O;y(n),p((O=this.ctx.state())==null?void 0:O.mode)}}cancelPending(){this.pendingMove!==void 0&&clearTimeout(this.pendingMove),this.pendingMove=void 0}text(a,e){const i=this.elements.get(a);i&&i.textContent!==e&&(i.textContent=e)}update(a,e){var ot,mt,zt;if(!((ot=this.root)!=null&&ot.isConnected))return;const i=a.real,r=a.sim,d=a.mode==="sim"?r:i,n=a.mode!=="sim",l=this.ctx.commandUnit(),g=this.ctx.protocol(),o=this.lastUnit;this.lastUnit=l;const v=this.root.querySelector("#jaw-effort"),T=this.ctx.settings(),m=a.direct_gripper_effort_default??T.gripper_effort_default??T.gripper_effort,u=String(a.direct_gripper_effort_max??T.gripper_effort);(o!==l||v.max!==u)&&(this.cancelPending(),v.max=u,this.effort=m,v.value=String(m)),this.text("command-label",(l==="N"?"夹持力":"夹爪扭矩")+" ("+l+")");const _=D1(d,n&&(g==null?void 0:g.protocol)==="V3"),y=D1(i,(g==null?void 0:g.protocol)==="V3");this.text("jaw-source",n?"真机反馈":"仿真反馈"),this.text("width",Ot(_.width)),this.text("angle",Ot(_.angle)),this.elements.get("angle-row").classList.toggle("hidden",_.mode!=="angle"),this.text("effort-name",_.unit==="N"?"夹持力反馈":_.unit==="N·m"?"扭矩反馈":"力度反馈"),this.text("effort",_.unit?Ot(_.effort,3):"—"),this.text("feedback-unit",_.unit||"");const p=_.mode==="angle"?"角度模式 · 毫米开度未知":_.mode==="unknown"?"未知夹爪模式":_.mode==="width"?"行程模式":"等待模式反馈",O=_.current?[d.gripper_fault?"夹爪故障":d.gripper_enabled==null?"使能状态未知":d.gripper_enabled?"夹爪已使能":"夹爪未使能",Ot(_.age,0)+" ms",Number.isInteger(d.gripper_status_code)?"状态 0x"+d.gripper_status_code.toString(16).toUpperCase().padStart(2,"0"):""].filter(Boolean).join(" · "):"等待新鲜反馈";this.text("health",a.direct_gripper_available?n?p+" · "+O:"运动学仿真，仅反馈开度":"当前后台版本不支持拖拽，请重启网页服务");const w=[];!n&&i&&(y.mode==="angle"?w.push("真机夹爪角度 "+Ot(y.angle)+"° · 毫米开度未知"):y.mode==="unknown"?w.push("真机夹爪模式未知 · 毫米开度未知"):w.push("真机开度 "+(y.width!==null?Ot(y.width)+" mm":"—")),y.effort!==null&&y.unit&&w.push("真机"+(y.unit==="N"?"夹持力 ":"扭矩 ")+Ot(y.effort,3)+" "+y.unit)),a.gripper_setpoint!=null&&w.push("已下发"+(n?"真机":"仿真")+"目标 "+Ot(a.gripper_setpoint)+" mm"),this.text("jaw-compare",w.join(" · ")),this.root.querySelector("#station-protocol-card").classList.toggle("hidden",!g),this.text("protocol-label",On(g)),M2(this.root.querySelector("#station-protocol-details"),g);const L=a.run.status==="running"&&a.run.operation==="gripper"&&a.run.direct_gripper===!0,P=!a.direct_gripper_available||!this.ctx.controlled()||a.mode==="observe"||a.estop||!L&&["running","paused"].includes(a.run.status)||((mt=a.target_plan)==null?void 0:mt.status)==="rehearsing"||((zt=a.target)==null?void 0:zt.status)==="solving"||_.width===null||n&&(!a.motion_allowed||(g==null?void 0:g.protocol)==="V3"||!(i!=null&&i.connected)||!!i.error||!!i.gripper_fault);P&&this.cancelPending();for(const ht of this.root.querySelectorAll(".jaw input,.jaw button"))ht.disabled!==P&&(ht.disabled=P);const H=a.comparison;if(!H)return;this.text("compare-source",H.source==="hardware"?"真机实测":"仿真反馈");const C=ht=>typeof ht=="number"?Ot(e==="rad"?ht*Math.PI/180:ht,e==="rad"?3:2):"—",A=e==="rad"?"rad":"°";this.text("compare-name",(ur[H.reference]||"目标")+" · "+A+" · "+(H.fresh?"反馈 "+Ot(H.feedback_age_ms,0)+" ms":"等待新鲜关节反馈")),H.target_q.forEach((ht,pt)=>{var T1,s1;this.text("goal-"+pt,C(ht)),this.text("meas-"+pt,C((T1=H.measured_q)==null?void 0:T1[pt])),this.text("delta-"+pt,C((s1=H.delta_q)==null?void 0:s1[pt]))});const X=(H.source==="hardware"&&H.fresh?H.outside_software_limits??H.outside_urdf??[]:[]).map(ht=>{var pt;return"J"+ht+" "+Ot((pt=H.measured_q)==null?void 0:pt[ht-1],3)+"°"});this.elements.get("limits").classList.toggle("hidden",!X.length),this.text("limits",X.length?"实测超出软件关节限位："+X.join("、")+"。显示原始反馈，已停用同步。":""),this.text("tcp",H.fresh?"TCP 正解偏差 "+Ot(H.tcp_mm,2)+" mm · 姿态偏差 "+C(H.rotation_deg)+" "+A:"TCP 偏差 —");const it=i==null?void 0:i.flange_pose;this.text("flange",Array.isArray(it)&&ce(i.flange_feedback_age_ms)?"CAN 法兰 XYZ (mm)　"+it.slice(0,3).map(ht=>Ot(ht,2)).join(" / "):"")}disconnected(){var a,e,i;this.cancelPending();for(const r of this.elements.keys())(r.startsWith("meas-")||r.startsWith("delta-")||["width","angle","effort","tcp","flange","jaw-compare"].includes(r))&&this.text(r,"—");(a=this.elements.get("limits"))==null||a.classList.add("hidden"),this.text("limits",""),(e=this.elements.get("angle-row"))==null||e.classList.add("hidden"),this.text("health","服务已断开，等待新反馈"),this.text("compare-source","反馈中断"),this.text("compare-name","等待重新连接"),(i=this.root)==null||i.querySelectorAll(".jaw input,.jaw button").forEach(r=>r.disabled=!0)}}const Aa={leader:"示教主臂",follower:"运动从臂"},_r={leader_targets:"收到主臂目标帧",arm_feedback:"收到关节及夹爪反馈帧",mixed:"同一接口同时收到控制帧和反馈帧",incomplete:"尚无完整的新鲜目标或反馈帧"},Ia=c=>"0x"+c.toString(16).toUpperCase().padStart(2,"0");function Ra(c){return["piper","piper_x"].includes(c)?'<button type="button" id="native-role-open">主从臂设置</button>':""}function Tr({openDialog:c,api:a,robotId:e,unlocked:i,controlSocket:r}){c("原生主从臂设置",`<section id="native-linkage" class="connection-settings">
    <div class="connection-summary"><dl>
      <div><dt>当前工位</dt><dd data-station>读取中…</dd></div>
      <div><dt>接收数据</dt><dd data-stream>读取中…</dd></div>
      <div class="connection-wide"><dt>最近一次实体设置</dt><dd data-last>读取中…</dd></div>
    </dl></div>
    <label class="form-field">当前单独接线的臂<select id="native-role">
      <option value="leader">示教主臂 · 提供关节和夹爪目标</option>
      <option value="follower">运动从臂 · 跟随主臂目标</option>
    </select></label>
    <div class="dialog-actions"><button id="native-preview" type="button">预览角色配置</button></div>
    <div id="native-review" hidden>
      <p id="native-command"></p><p id="native-limits" class="muted"></p>
      <div id="native-write" hidden>
        <label class="check-row"><input type="checkbox" id="native-isolated">已核对实物型号和接口，当前总线仅接这一条臂，其它控制端已退出</label>
        <label class="check-row"><input type="checkbox" id="native-supported">已支撑机械臂，准备更改实体臂角色</label>
        <label class="form-field" id="native-pin-label">真机解锁码<input id="native-pin" type="password" autocomplete="off" maxlength="32" placeholder="见 README 开头，区分大小写"></label>
        <div class="dialog-actions"><button id="native-apply" class="primary orange" disabled>写入当前实体臂</button></div>
      </div>
    </div>
    <p id="native-status" role="status" aria-live="polite"></p>
    <details><summary>两臂接线与验证</summary><p>逐臂单独接线并配置。完成后断电，将两臂接入同一条 CAN 总线，再先给从臂上电、后给主臂上电。主臂改为从臂后按官方步骤重新上电。</p>
    <p>主臂发布关节和夹爪目标，从臂上报关节实测与夹爪开度。帧类型可用于检查联动方向。现场确认跟随前请核对安装与行程。原生联动使用实体急停，网页软件急停只停止网页任务。</p></details>
  </section>`);const d=document.querySelector("#native-linkage"),n=C=>d.querySelector(C),l=n("#native-role"),g=n("#native-preview"),o=n("#native-apply"),v=n("#native-isolated"),T=n("#native-supported"),m=n("#native-pin"),u=n("#native-status");let _=null,y=null,p=0,O=!1,w=!1;function R(){if(!_)return;n("[data-station]").textContent=_.model+" · "+(_.interface||"无硬件接口")+" · "+(_.hardware_write_service?"可写服务":"只读或仿真服务"),n("[data-stream]").textContent=_r[_.stream]||"状态未知";const C=_.last_request,A=(C==null?void 0:C.sdk_result)==="invoked"?"已调用 SDK":(C==null?void 0:C.sdk_result)==="blocked"?"驱动检查拒绝，未提交":"调用结果待核对";if(n("[data-last]").textContent=C?`${new Date(C.time*1e3).toLocaleTimeString()} · ${Aa[C.role]} · ${A}${C.sdk_result==="blocked"?"":" · "+(C.matching_ack?"收到 0x470 设置应答（未读回角色）":"尚未收到匹配的设置应答")}`:"本次服务尚无设置记录",!y)return;const q=_.blocked[y.role];n("#native-limits").textContent=q||"本次只调用原生角色设置。设置应答与上电后的实际角色分别核对。",n("#native-write").hidden=!!q,n("#native-pin-label").hidden=i(),o.disabled=O||!!q||!v.checked||!T.checked||!i()&&!m.value.trim()}function L(){p++,y=null,n("#native-review").hidden=!0,v.checked=!1,T.checked=!1,m.value="",u.textContent=""}async function P(){if(w||!d.isConnected||O)return;w=!0;const C=p;try{const A=await(await a("/api/linkage")).json();if(!d.isConnected||C!==p)return;if(A.robot_id!==e){L(),g.disabled=!0,u.textContent="机型已切换，请重新打开设置。";return}_=A,R()}catch(A){d.isConnected&&C===p&&(_=null,o.disabled=!0,u.textContent=String(A))}finally{w=!1}}l.onchange=L;for(const C of[v,T,m])C.oninput=R;g.onclick=async()=>{L();const C=p;g.disabled=!0;try{const A=await(await a("/api/linkage/preview","POST",{robot_id:e,role:l.value})).json();if(!d.isConnected||C!==p)return;_=A,y=A;const q=e==="piper_x"?A.role==="leader"?"set_leader_mode()":"set_follower_mode()":`MasterSlaveConfig(${Ia(A.role_byte)}, 0, 0, 0)`;n("#native-command").textContent=`${A.model} · ${Aa[A.role]} · ${q}。CAN ${Ia(A.can_id)}，反馈、控制和联动目标三项地址偏移均设为 0x00（默认）。`,n("#native-review").hidden=!1,R()}catch(A){d.isConnected&&C===p&&(u.textContent=String(A))}finally{d.isConnected&&(g.disabled=!1)}},o.onclick=async()=>{if(!y||O||o.disabled)return;const C={robot_id:e,preview_id:y.preview_id,confirmed:T.checked,single_arm_confirmed:v.checked,...m.value.trim()?{unlock_code:m.value.trim()}:{}};m.value="",O=!0,o.disabled=!0,g.disabled=!0,l.disabled=!0,p++;try{if(await Vo(r()),!d.isConnected||!d.closest("dialog[open]"))return;const A=await(await a("/api/linkage/apply","POST",C)).json();d.isConnected&&(_=A,L(),R(),u.textContent="已调用原生角色设置。请核对上方应答和接收数据，再按接线步骤验证。")}catch(A){d.isConnected&&(L(),u.textContent=String(A))}finally{O=!1,d.isConnected&&(l.disabled=!1,g.disabled=!1,P())}},P();const H=window.setInterval(()=>{if(!d.isConnected||!d.closest("dialog[open]")){clearInterval(H),m.value="";return}P()},700)}/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yr=["svg",t,[["path",{d:"M3.5 13h6"}],["path",{d:"m2 16 4.5-9 4.5 9"}],["path",{d:"M18 7v9"}],["path",{d:"m14 12 4 4 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fr=["svg",t,[["path",{d:"M3.5 13h6"}],["path",{d:"m2 16 4.5-9 4.5 9"}],["path",{d:"M18 16V7"}],["path",{d:"m14 11 4-4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Er=["svg",t,[["path",{d:"M21 14h-5"}],["path",{d:"M16 16v-3.5a2.5 2.5 0 0 1 5 0V16"}],["path",{d:"M4.5 13h6"}],["path",{d:"m3 16 4.5-9 4.5 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xr=["svg",t,[["circle",{cx:"16",cy:"4",r:"1"}],["path",{d:"m18 19 1-7-6 1"}],["path",{d:"m5 8 3-3 5.5 3-2.36 3.5"}],["path",{d:"M4.24 14.5a5 5 0 0 0 6.88 6"}],["path",{d:"M13.76 17.5a5 5 0 0 0-6.88-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lr=["svg",t,[["path",{d:"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sr=["svg",t,[["path",{d:"M6 12H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"}],["path",{d:"M6 8h12"}],["path",{d:"M18.3 17.7a2.5 2.5 0 0 1-3.16 3.83 2.53 2.53 0 0 1-1.14-2V12"}],["path",{d:"M6.6 15.6A2 2 0 1 0 10 17v-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Or=["svg",t,[["path",{d:"M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1"}],["path",{d:"m12 15 5 6H7Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ca=["svg",t,[["circle",{cx:"12",cy:"13",r:"8"}],["path",{d:"M5 3 2 6"}],["path",{d:"m22 6-3-3"}],["path",{d:"M6.38 18.7 4 21"}],["path",{d:"M17.64 18.67 20 21"}],["path",{d:"m9 13 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ka=["svg",t,[["circle",{cx:"12",cy:"13",r:"8"}],["path",{d:"M5 3 2 6"}],["path",{d:"m22 6-3-3"}],["path",{d:"M6.38 18.7 4 21"}],["path",{d:"M17.64 18.67 20 21"}],["path",{d:"M9 13h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wr=["svg",t,[["path",{d:"M6.87 6.87a8 8 0 1 0 11.26 11.26"}],["path",{d:"M19.9 14.25a8 8 0 0 0-9.15-9.15"}],["path",{d:"m22 6-3-3"}],["path",{d:"M6.26 18.67 4 21"}],["path",{d:"m2 2 20 20"}],["path",{d:"M4 4 2 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ha=["svg",t,[["circle",{cx:"12",cy:"13",r:"8"}],["path",{d:"M5 3 2 6"}],["path",{d:"m22 6-3-3"}],["path",{d:"M6.38 18.7 4 21"}],["path",{d:"M17.64 18.67 20 21"}],["path",{d:"M12 10v6"}],["path",{d:"M9 13h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const br=["svg",t,[["circle",{cx:"12",cy:"13",r:"8"}],["path",{d:"M12 9v4l2 2"}],["path",{d:"M5 3 2 6"}],["path",{d:"m22 6-3-3"}],["path",{d:"M6.38 18.7 4 21"}],["path",{d:"M17.64 18.67 20 21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ar=["svg",t,[["path",{d:"M11 21c0-2.5 2-2.5 2-5"}],["path",{d:"M16 21c0-2.5 2-2.5 2-5"}],["path",{d:"m19 8-.8 3a1.25 1.25 0 0 1-1.2 1H7a1.25 1.25 0 0 1-1.2-1L5 8"}],["path",{d:"M21 3a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1z"}],["path",{d:"M6 21c0-2.5 2-2.5 2-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ir=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["polyline",{points:"11 3 11 11 14 8 17 11 17 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rr=["svg",t,[["path",{d:"M2 12h20"}],["path",{d:"M10 16v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4"}],["path",{d:"M10 8V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v4"}],["path",{d:"M20 16v1a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-1"}],["path",{d:"M14 8V7c0-1.1.9-2 2-2h2a2 2 0 0 1 2 2v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cr=["svg",t,[["path",{d:"M12 2v20"}],["path",{d:"M8 10H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2h4"}],["path",{d:"M16 10h4a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4"}],["path",{d:"M8 20H7a2 2 0 0 1-2-2v-2c0-1.1.9-2 2-2h1"}],["path",{d:"M16 14h1a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kr=["svg",t,[["path",{d:"M17 12H7"}],["path",{d:"M19 18H5"}],["path",{d:"M21 6H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hr=["svg",t,[["rect",{width:"6",height:"16",x:"4",y:"2",rx:"2"}],["rect",{width:"6",height:"9",x:"14",y:"9",rx:"2"}],["path",{d:"M22 22H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pr=["svg",t,[["rect",{width:"16",height:"6",x:"2",y:"4",rx:"2"}],["rect",{width:"9",height:"6",x:"9",y:"14",rx:"2"}],["path",{d:"M22 22V2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nr=["svg",t,[["rect",{width:"6",height:"14",x:"4",y:"5",rx:"2"}],["rect",{width:"6",height:"10",x:"14",y:"7",rx:"2"}],["path",{d:"M17 22v-5"}],["path",{d:"M17 7V2"}],["path",{d:"M7 22v-3"}],["path",{d:"M7 5V2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vr=["svg",t,[["rect",{width:"6",height:"14",x:"4",y:"5",rx:"2"}],["rect",{width:"6",height:"10",x:"14",y:"7",rx:"2"}],["path",{d:"M10 2v20"}],["path",{d:"M20 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dr=["svg",t,[["rect",{width:"6",height:"14",x:"4",y:"5",rx:"2"}],["rect",{width:"6",height:"10",x:"14",y:"7",rx:"2"}],["path",{d:"M4 2v20"}],["path",{d:"M14 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ur=["svg",t,[["rect",{width:"6",height:"14",x:"2",y:"5",rx:"2"}],["rect",{width:"6",height:"10",x:"16",y:"7",rx:"2"}],["path",{d:"M12 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fr=["svg",t,[["rect",{width:"6",height:"14",x:"2",y:"5",rx:"2"}],["rect",{width:"6",height:"10",x:"12",y:"7",rx:"2"}],["path",{d:"M22 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Br=["svg",t,[["rect",{width:"6",height:"14",x:"6",y:"5",rx:"2"}],["rect",{width:"6",height:"10",x:"16",y:"7",rx:"2"}],["path",{d:"M2 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qr=["svg",t,[["rect",{width:"6",height:"10",x:"9",y:"7",rx:"2"}],["path",{d:"M4 22V2"}],["path",{d:"M20 22V2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gr=["svg",t,[["rect",{width:"6",height:"14",x:"3",y:"5",rx:"2"}],["rect",{width:"6",height:"10",x:"15",y:"7",rx:"2"}],["path",{d:"M3 2v20"}],["path",{d:"M21 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jr=["svg",t,[["path",{d:"M3 12h18"}],["path",{d:"M3 18h18"}],["path",{d:"M3 6h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xr=["svg",t,[["path",{d:"M15 12H3"}],["path",{d:"M17 18H3"}],["path",{d:"M21 6H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zr=["svg",t,[["path",{d:"M21 12H9"}],["path",{d:"M21 18H7"}],["path",{d:"M21 6H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $r=["svg",t,[["rect",{width:"6",height:"16",x:"4",y:"6",rx:"2"}],["rect",{width:"6",height:"9",x:"14",y:"6",rx:"2"}],["path",{d:"M22 2H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zr=["svg",t,[["rect",{width:"9",height:"6",x:"6",y:"14",rx:"2"}],["rect",{width:"16",height:"6",x:"6",y:"4",rx:"2"}],["path",{d:"M2 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wr=["svg",t,[["path",{d:"M22 17h-3"}],["path",{d:"M22 7h-5"}],["path",{d:"M5 17H2"}],["path",{d:"M7 7H2"}],["rect",{x:"5",y:"14",width:"14",height:"6",rx:"2"}],["rect",{x:"7",y:"4",width:"10",height:"6",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jr=["svg",t,[["rect",{width:"14",height:"6",x:"5",y:"14",rx:"2"}],["rect",{width:"10",height:"6",x:"7",y:"4",rx:"2"}],["path",{d:"M2 20h20"}],["path",{d:"M2 10h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yr=["svg",t,[["rect",{width:"14",height:"6",x:"5",y:"14",rx:"2"}],["rect",{width:"10",height:"6",x:"7",y:"4",rx:"2"}],["path",{d:"M2 14h20"}],["path",{d:"M2 4h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kr=["svg",t,[["rect",{width:"14",height:"6",x:"5",y:"16",rx:"2"}],["rect",{width:"10",height:"6",x:"7",y:"2",rx:"2"}],["path",{d:"M2 12h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qr=["svg",t,[["rect",{width:"14",height:"6",x:"5",y:"12",rx:"2"}],["rect",{width:"10",height:"6",x:"7",y:"2",rx:"2"}],["path",{d:"M2 22h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const th=["svg",t,[["rect",{width:"14",height:"6",x:"5",y:"16",rx:"2"}],["rect",{width:"10",height:"6",x:"7",y:"6",rx:"2"}],["path",{d:"M2 2h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eh=["svg",t,[["rect",{width:"10",height:"6",x:"7",y:"9",rx:"2"}],["path",{d:"M22 20H2"}],["path",{d:"M22 4H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ah=["svg",t,[["rect",{width:"14",height:"6",x:"5",y:"15",rx:"2"}],["rect",{width:"10",height:"6",x:"7",y:"3",rx:"2"}],["path",{d:"M2 21h20"}],["path",{d:"M2 3h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sh=["svg",t,[["path",{d:"M10 10H6"}],["path",{d:"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"}],["path",{d:"M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14"}],["path",{d:"M8 8v4"}],["path",{d:"M9 18h6"}],["circle",{cx:"17",cy:"18",r:"2"}],["circle",{cx:"7",cy:"18",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ih=["svg",t,[["path",{d:"M17.5 12c0 4.4-3.6 8-8 8A4.5 4.5 0 0 1 5 15.5c0-6 8-4 8-8.5a3 3 0 1 0-6 0c0 3 2.5 8.5 12 13"}],["path",{d:"M16 12h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oh=["svg",t,[["path",{d:"M10 17c-5-3-7-7-7-9a2 2 0 0 1 4 0c0 2.5-5 2.5-5 6 0 1.7 1.3 3 3 3 2.8 0 5-2.2 5-5"}],["path",{d:"M22 17c-5-3-7-7-7-9a2 2 0 0 1 4 0c0 2.5-5 2.5-5 6 0 1.7 1.3 3 3 3 2.8 0 5-2.2 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nh=["svg",t,[["path",{d:"M10 2v5.632c0 .424-.272.795-.653.982A6 6 0 0 0 6 14c.006 4 3 7 5 8"}],["path",{d:"M10 5H8a2 2 0 0 0 0 4h.68"}],["path",{d:"M14 2v5.632c0 .424.272.795.652.982A6 6 0 0 1 18 14c0 4-3 7-5 8"}],["path",{d:"M14 5h2a2 2 0 0 1 0 4h-.68"}],["path",{d:"M18 22H6"}],["path",{d:"M9 2h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rh=["svg",t,[["path",{d:"M12 22V8"}],["path",{d:"M5 12H2a10 10 0 0 0 20 0h-3"}],["circle",{cx:"12",cy:"5",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hh=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M16 16s-1.5-2-4-2-4 2-4 2"}],["path",{d:"M7.5 8 10 9"}],["path",{d:"m14 9 2.5-1"}],["path",{d:"M9 10h.01"}],["path",{d:"M15 10h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ch=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M8 15h8"}],["path",{d:"M8 9h2"}],["path",{d:"M14 9h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dh=["svg",t,[["path",{d:"M2 12 7 2"}],["path",{d:"m7 12 5-10"}],["path",{d:"m12 12 5-10"}],["path",{d:"m17 12 5-10"}],["path",{d:"M4.5 7h15"}],["path",{d:"M12 16v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ph=["svg",t,[["path",{d:"M7 10H6a4 4 0 0 1-4-4 1 1 0 0 1 1-1h4"}],["path",{d:"M7 5a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1 7 7 0 0 1-7 7H8a1 1 0 0 1-1-1z"}],["path",{d:"M9 12v5"}],["path",{d:"M15 12v5"}],["path",{d:"M5 20a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3 1 1 0 0 1-1 1H6a1 1 0 0 1-1-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lh=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m14.31 8 5.74 9.94"}],["path",{d:"M9.69 8h11.48"}],["path",{d:"m7.38 12 5.74-9.94"}],["path",{d:"M9.69 16 3.95 6.06"}],["path",{d:"M14.31 16H2.83"}],["path",{d:"m16.62 12-5.74 9.94"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mh=["svg",t,[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["path",{d:"M6 8h.01"}],["path",{d:"M10 8h.01"}],["path",{d:"M14 8h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gh=["svg",t,[["rect",{x:"2",y:"4",width:"20",height:"16",rx:"2"}],["path",{d:"M10 4v4"}],["path",{d:"M2 8h20"}],["path",{d:"M6 4v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vh=["svg",t,[["path",{d:"M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"}],["path",{d:"M10 2c1 .5 2 2 2 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uh=["svg",t,[["rect",{width:"20",height:"5",x:"2",y:"3",rx:"1"}],["path",{d:"M4 8v11a2 2 0 0 0 2 2h2"}],["path",{d:"M20 8v11a2 2 0 0 1-2 2h-2"}],["path",{d:"m9 15 3-3 3 3"}],["path",{d:"M12 12v9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mh=["svg",t,[["rect",{width:"20",height:"5",x:"2",y:"3",rx:"1"}],["path",{d:"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"}],["path",{d:"m9.5 17 5-5"}],["path",{d:"m9.5 12 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _h=["svg",t,[["rect",{width:"20",height:"5",x:"2",y:"3",rx:"1"}],["path",{d:"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"}],["path",{d:"M10 12h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Th=["svg",t,[["path",{d:"M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"}],["path",{d:"M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"}],["path",{d:"M5 18v2"}],["path",{d:"M19 18v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yh=["svg",t,[["path",{d:"M15 5H9"}],["path",{d:"M15 9v3h4l-7 7-7-7h4V9z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fh=["svg",t,[["path",{d:"M15 6v6h4l-7 7-7-7h4V6h6z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Eh=["svg",t,[["path",{d:"M19 15V9"}],["path",{d:"M15 15h-3v4l-7-7 7-7v4h3v6z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xh=["svg",t,[["path",{d:"M18 15h-6v4l-7-7 7-7v4h6v6z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lh=["svg",t,[["path",{d:"M5 9v6"}],["path",{d:"M9 9h3V5l7 7-7 7v-4H9V9z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sh=["svg",t,[["path",{d:"M6 9h6V5l7 7-7 7v-4H6V9z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Oh=["svg",t,[["path",{d:"M9 19h6"}],["path",{d:"M9 15v-3H5l7-7 7 7h-4v3H9z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wh=["svg",t,[["path",{d:"M9 18v-6H5l7-7 7 7h-4v6H9z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bh=["svg",t,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 20V4"}],["rect",{x:"15",y:"4",width:"4",height:"6",ry:"2"}],["path",{d:"M17 20v-6h-2"}],["path",{d:"M15 20h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ah=["svg",t,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 20V4"}],["path",{d:"M17 10V4h-2"}],["path",{d:"M15 10h4"}],["rect",{x:"15",y:"14",width:"4",height:"6",ry:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pa=["svg",t,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 20V4"}],["path",{d:"M20 8h-5"}],["path",{d:"M15 10V6.5a2.5 2.5 0 0 1 5 0V10"}],["path",{d:"M15 14h5l-5 6h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ih=["svg",t,[["path",{d:"M19 3H5"}],["path",{d:"M12 21V7"}],["path",{d:"m6 15 6 6 6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rh=["svg",t,[["path",{d:"M17 7 7 17"}],["path",{d:"M17 17H7V7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ch=["svg",t,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 20V4"}],["path",{d:"M11 4h4"}],["path",{d:"M11 8h7"}],["path",{d:"M11 12h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kh=["svg",t,[["path",{d:"m7 7 10 10"}],["path",{d:"M17 7v10H7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hh=["svg",t,[["path",{d:"M12 2v14"}],["path",{d:"m19 9-7 7-7-7"}],["circle",{cx:"12",cy:"21",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ph=["svg",t,[["path",{d:"M12 17V3"}],["path",{d:"m6 11 6 6 6-6"}],["path",{d:"M19 21H5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nh=["svg",t,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 20V4"}],["path",{d:"m21 8-4-4-4 4"}],["path",{d:"M17 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Na=["svg",t,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 20V4"}],["path",{d:"M11 4h10"}],["path",{d:"M11 8h7"}],["path",{d:"M11 12h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Va=["svg",t,[["path",{d:"m3 16 4 4 4-4"}],["path",{d:"M7 4v16"}],["path",{d:"M15 4h5l-5 6h5"}],["path",{d:"M15 20v-3.5a2.5 2.5 0 0 1 5 0V20"}],["path",{d:"M20 18h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vh=["svg",t,[["path",{d:"M12 5v14"}],["path",{d:"m19 12-7 7-7-7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dh=["svg",t,[["path",{d:"m9 6-6 6 6 6"}],["path",{d:"M3 12h14"}],["path",{d:"M21 19V5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Uh=["svg",t,[["path",{d:"M8 3 4 7l4 4"}],["path",{d:"M4 7h16"}],["path",{d:"m16 21 4-4-4-4"}],["path",{d:"M20 17H4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fh=["svg",t,[["path",{d:"M3 19V5"}],["path",{d:"m13 6-6 6 6 6"}],["path",{d:"M7 12h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bh=["svg",t,[["path",{d:"m12 19-7-7 7-7"}],["path",{d:"M19 12H5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qh=["svg",t,[["path",{d:"M3 5v14"}],["path",{d:"M21 12H7"}],["path",{d:"m15 18 6-6-6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gh=["svg",t,[["path",{d:"m16 3 4 4-4 4"}],["path",{d:"M20 7H4"}],["path",{d:"m8 21-4-4 4-4"}],["path",{d:"M4 17h16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jh=["svg",t,[["path",{d:"M17 12H3"}],["path",{d:"m11 18 6-6-6-6"}],["path",{d:"M21 5v14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xh=["svg",t,[["path",{d:"M5 12h14"}],["path",{d:"m12 5 7 7-7 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zh=["svg",t,[["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}],["rect",{x:"15",y:"4",width:"4",height:"6",ry:"2"}],["path",{d:"M17 20v-6h-2"}],["path",{d:"M15 20h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $h=["svg",t,[["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}],["path",{d:"M17 10V4h-2"}],["path",{d:"M15 10h4"}],["rect",{x:"15",y:"14",width:"4",height:"6",ry:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Da=["svg",t,[["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}],["path",{d:"M20 8h-5"}],["path",{d:"M15 10V6.5a2.5 2.5 0 0 1 5 0V10"}],["path",{d:"M15 14h5l-5 6h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zh=["svg",t,[["path",{d:"m21 16-4 4-4-4"}],["path",{d:"M17 20V4"}],["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wh=["svg",t,[["path",{d:"m5 9 7-7 7 7"}],["path",{d:"M12 16V2"}],["circle",{cx:"12",cy:"21",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jh=["svg",t,[["path",{d:"m18 9-6-6-6 6"}],["path",{d:"M12 3v14"}],["path",{d:"M5 21h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yh=["svg",t,[["path",{d:"M7 17V7h10"}],["path",{d:"M17 17 7 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ua=["svg",t,[["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}],["path",{d:"M11 12h4"}],["path",{d:"M11 16h7"}],["path",{d:"M11 20h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kh=["svg",t,[["path",{d:"M7 7h10v10"}],["path",{d:"M7 17 17 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qh=["svg",t,[["path",{d:"M5 3h14"}],["path",{d:"m18 13-6-6-6 6"}],["path",{d:"M12 7v14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tc=["svg",t,[["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}],["path",{d:"M11 12h10"}],["path",{d:"M11 16h7"}],["path",{d:"M11 20h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fa=["svg",t,[["path",{d:"m3 8 4-4 4 4"}],["path",{d:"M7 4v16"}],["path",{d:"M15 4h5l-5 6h5"}],["path",{d:"M15 20v-3.5a2.5 2.5 0 0 1 5 0V20"}],["path",{d:"M20 18h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ec=["svg",t,[["path",{d:"m5 12 7-7 7 7"}],["path",{d:"M12 19V5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ac=["svg",t,[["path",{d:"m4 6 3-3 3 3"}],["path",{d:"M7 17V3"}],["path",{d:"m14 6 3-3 3 3"}],["path",{d:"M17 17V3"}],["path",{d:"M4 21h16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sc=["svg",t,[["path",{d:"M12 6v12"}],["path",{d:"M17.196 9 6.804 15"}],["path",{d:"m6.804 9 10.392 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ic=["svg",t,[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oc=["svg",t,[["circle",{cx:"12",cy:"12",r:"1"}],["path",{d:"M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z"}],["path",{d:"M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nc=["svg",t,[["path",{d:"M2 10v3"}],["path",{d:"M6 6v11"}],["path",{d:"M10 3v18"}],["path",{d:"M14 8v7"}],["path",{d:"M18 5v13"}],["path",{d:"M22 10v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rc=["svg",t,[["path",{d:"M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hc=["svg",t,[["path",{d:"m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"}],["circle",{cx:"12",cy:"8",r:"6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cc=["svg",t,[["path",{d:"m14 12-8.5 8.5a2.12 2.12 0 1 1-3-3L11 9"}],["path",{d:"M15 13 9 7l4-4 6 6h3a8 8 0 0 1-7 7z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ba=["svg",t,[["path",{d:"M4 4v16h16"}],["path",{d:"m4 20 7-7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dc=["svg",t,[["path",{d:"M9 12h.01"}],["path",{d:"M15 12h.01"}],["path",{d:"M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"}],["path",{d:"M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pc=["svg",t,[["path",{d:"M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"}],["path",{d:"M8 10h8"}],["path",{d:"M8 18h8"}],["path",{d:"M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6"}],["path",{d:"M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lc=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mc=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M12 7v10"}],["path",{d:"M15.4 10a4 4 0 1 0 0 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qa=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"m9 12 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gc=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"}],["path",{d:"M12 18V6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vc=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M7 12h5"}],["path",{d:"M15 9.4a4 4 0 1 0 0 5.2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uc=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"}],["line",{x1:"12",x2:"12.01",y1:"17",y2:"17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mc=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M8 8h8"}],["path",{d:"M8 12h8"}],["path",{d:"m13 17-5-1h1a4 4 0 0 0 0-8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _c=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["line",{x1:"12",x2:"12",y1:"16",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"8",y2:"8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tc=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"m9 8 3 3v7"}],["path",{d:"m12 11 3-3"}],["path",{d:"M9 12h6"}],["path",{d:"M9 16h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yc=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fc=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"m15 9-6 6"}],["path",{d:"M9 9h.01"}],["path",{d:"M15 15h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ec=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["line",{x1:"12",x2:"12",y1:"8",y2:"16"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xc=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M8 12h4"}],["path",{d:"M10 16V9.5a2.5 2.5 0 0 1 5 0"}],["path",{d:"M8 16h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lc=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M9 16h5"}],["path",{d:"M9 12h5a2 2 0 1 0 0-4h-3v9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sc=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["path",{d:"M11 17V8h4"}],["path",{d:"M11 12h3"}],["path",{d:"M9 16h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Oc=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}],["line",{x1:"15",x2:"9",y1:"9",y2:"15"}],["line",{x1:"9",x2:"15",y1:"9",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wc=["svg",t,[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bc=["svg",t,[["path",{d:"M22 18H6a2 2 0 0 1-2-2V7a2 2 0 0 0-2-2"}],["path",{d:"M17 14V4a2 2 0 0 0-2-2h-1a2 2 0 0 0-2 2v10"}],["rect",{width:"13",height:"8",x:"8",y:"6",rx:"1"}],["circle",{cx:"18",cy:"20",r:"2"}],["circle",{cx:"9",cy:"20",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ac=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m4.9 4.9 14.2 14.2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ic=["svg",t,[["path",{d:"M4 13c3.5-2 8-2 10 2a5.5 5.5 0 0 1 8 5"}],["path",{d:"M5.15 17.89c5.52-1.52 8.65-6.89 7-12C11.55 4 11.5 2 13 2c3.22 0 5 5.5 5 8 0 6.5-4.2 12-10.49 12C5.11 22 2 22 2 20c0-1.5 1.14-1.55 3.15-2.11Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rc=["svg",t,[["path",{d:"M10 10.01h.01"}],["path",{d:"M10 14.01h.01"}],["path",{d:"M14 10.01h.01"}],["path",{d:"M14 14.01h.01"}],["path",{d:"M18 6v11.5"}],["path",{d:"M6 6v12"}],["rect",{x:"2",y:"6",width:"20",height:"12",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cc=["svg",t,[["rect",{width:"20",height:"12",x:"2",y:"6",rx:"2"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"M6 12h.01M18 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kc=["svg",t,[["path",{d:"M3 5v14"}],["path",{d:"M8 5v14"}],["path",{d:"M12 5v14"}],["path",{d:"M17 5v14"}],["path",{d:"M21 5v14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hc=["svg",t,[["path",{d:"M4 20h16"}],["path",{d:"m6 16 6-12 6 12"}],["path",{d:"M8 12h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pc=["svg",t,[["path",{d:"M10 4 8 6"}],["path",{d:"M17 19v2"}],["path",{d:"M2 12h20"}],["path",{d:"M7 19v2"}],["path",{d:"M9 5 7.621 3.621A2.121 2.121 0 0 0 4 5v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nc=["svg",t,[["path",{d:"M15 7h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"}],["path",{d:"M6 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1"}],["path",{d:"m11 7-3 5h4l-3 5"}],["line",{x1:"22",x2:"22",y1:"11",y2:"13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vc=["svg",t,[["rect",{width:"16",height:"10",x:"2",y:"7",rx:"2",ry:"2"}],["line",{x1:"22",x2:"22",y1:"11",y2:"13"}],["line",{x1:"6",x2:"6",y1:"11",y2:"13"}],["line",{x1:"10",x2:"10",y1:"11",y2:"13"}],["line",{x1:"14",x2:"14",y1:"11",y2:"13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dc=["svg",t,[["rect",{width:"16",height:"10",x:"2",y:"7",rx:"2",ry:"2"}],["line",{x1:"22",x2:"22",y1:"11",y2:"13"}],["line",{x1:"6",x2:"6",y1:"11",y2:"13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Uc=["svg",t,[["rect",{width:"16",height:"10",x:"2",y:"7",rx:"2",ry:"2"}],["line",{x1:"22",x2:"22",y1:"11",y2:"13"}],["line",{x1:"6",x2:"6",y1:"11",y2:"13"}],["line",{x1:"10",x2:"10",y1:"11",y2:"13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fc=["svg",t,[["path",{d:"M10 17h.01"}],["path",{d:"M10 7v6"}],["path",{d:"M14 7h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"}],["path",{d:"M22 11v2"}],["path",{d:"M6 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bc=["svg",t,[["rect",{width:"16",height:"10",x:"2",y:"7",rx:"2",ry:"2"}],["line",{x1:"22",x2:"22",y1:"11",y2:"13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qc=["svg",t,[["path",{d:"M4.5 3h15"}],["path",{d:"M6 3v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V3"}],["path",{d:"M6 14h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gc=["svg",t,[["path",{d:"M9 9c-.64.64-1.521.954-2.402 1.165A6 6 0 0 0 8 22a13.96 13.96 0 0 0 9.9-4.1"}],["path",{d:"M10.75 5.093A6 6 0 0 1 22 8c0 2.411-.61 4.68-1.683 6.66"}],["path",{d:"M5.341 10.62a4 4 0 0 0 6.487 1.208M10.62 5.341a4.015 4.015 0 0 1 2.039 2.04"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jc=["svg",t,[["path",{d:"M10.165 6.598C9.954 7.478 9.64 8.36 9 9c-.64.64-1.521.954-2.402 1.165A6 6 0 0 0 8 22c7.732 0 14-6.268 14-14a6 6 0 0 0-11.835-1.402Z"}],["path",{d:"M5.341 10.62a4 4 0 1 0 5.279-5.28"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xc=["svg",t,[["path",{d:"M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"}],["path",{d:"M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"}],["path",{d:"M12 4v6"}],["path",{d:"M2 18h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zc=["svg",t,[["path",{d:"M3 20v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8"}],["path",{d:"M5 10V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4"}],["path",{d:"M3 18h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $c=["svg",t,[["path",{d:"M2 4v16"}],["path",{d:"M2 8h18a2 2 0 0 1 2 2v10"}],["path",{d:"M2 17h20"}],["path",{d:"M6 8v9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zc=["svg",t,[["circle",{cx:"12.5",cy:"8.5",r:"2.5"}],["path",{d:"M12.5 2a6.5 6.5 0 0 0-6.22 4.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3A6.5 6.5 0 0 0 12.5 2Z"}],["path",{d:"m18.5 6 2.19 4.5a6.48 6.48 0 0 1 .31 2 6.49 6.49 0 0 1-2.6 5.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wc=["svg",t,[["path",{d:"M13 13v5"}],["path",{d:"M17 11.47V8"}],["path",{d:"M17 11h1a3 3 0 0 1 2.745 4.211"}],["path",{d:"m2 2 20 20"}],["path",{d:"M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-3"}],["path",{d:"M7.536 7.535C6.766 7.649 6.154 8 5.5 8a2.5 2.5 0 0 1-1.768-4.268"}],["path",{d:"M8.727 3.204C9.306 2.767 9.885 2 11 2c1.56 0 2 1.5 3 1.5s1.72-.5 2.5-.5a1 1 0 1 1 0 5c-.78 0-1.5-.5-2.5-.5a3.149 3.149 0 0 0-.842.12"}],["path",{d:"M9 14.6V18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jc=["svg",t,[["path",{d:"M17 11h1a3 3 0 0 1 0 6h-1"}],["path",{d:"M9 12v6"}],["path",{d:"M13 12v6"}],["path",{d:"M14 7.5c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5a2.5 2.5 0 0 1 0-5c.78 0 1.57.5 2.5.5S9.44 2 11 2s2 1.5 3 1.5 1.72-.5 2.5-.5a2.5 2.5 0 0 1 0 5c-.78 0-1.5-.5-2.5-.5Z"}],["path",{d:"M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yc=["svg",t,[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M13.916 2.314A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.74 7.327A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673 9 9 0 0 1-.585-.665"}],["circle",{cx:"18",cy:"8",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kc=["svg",t,[["path",{d:"M18.8 4A6.3 8.7 0 0 1 20 9"}],["path",{d:"M9 9h.01"}],["circle",{cx:"9",cy:"9",r:"7"}],["rect",{width:"10",height:"6",x:"4",y:"16",rx:"2"}],["path",{d:"M14 19c3 0 4.6-1.6 4.6-1.6"}],["circle",{cx:"20",cy:"16",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qc=["svg",t,[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M15 8h6"}],["path",{d:"M16.243 3.757A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673A9.4 9.4 0 0 1 18.667 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const td=["svg",t,[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742"}],["path",{d:"m2 2 20 20"}],["path",{d:"M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ed=["svg",t,[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M15 8h6"}],["path",{d:"M18 5v6"}],["path",{d:"M20.002 14.464a9 9 0 0 0 .738.863A1 1 0 0 1 20 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 8.75-5.332"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ad=["svg",t,[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M22 8c0-2.3-.8-4.3-2-6"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"}],["path",{d:"M4 2C2.8 3.7 2 5.7 2 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sd=["svg",t,[["path",{d:"M10.268 21a2 2 0 0 0 3.464 0"}],["path",{d:"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ga=["svg",t,[["rect",{width:"13",height:"7",x:"3",y:"3",rx:"1"}],["path",{d:"m22 15-3-3 3-3"}],["rect",{width:"13",height:"7",x:"3",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ja=["svg",t,[["rect",{width:"13",height:"7",x:"8",y:"3",rx:"1"}],["path",{d:"m2 9 3 3-3 3"}],["rect",{width:"13",height:"7",x:"8",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const id=["svg",t,[["rect",{width:"7",height:"13",x:"3",y:"3",rx:"1"}],["path",{d:"m9 22 3-3 3 3"}],["rect",{width:"7",height:"13",x:"14",y:"3",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const od=["svg",t,[["rect",{width:"7",height:"13",x:"3",y:"8",rx:"1"}],["path",{d:"m15 2-3 3-3-3"}],["rect",{width:"7",height:"13",x:"14",y:"8",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nd=["svg",t,[["path",{d:"M12.409 13.017A5 5 0 0 1 22 15c0 3.866-4 7-9 7-4.077 0-8.153-.82-10.371-2.462-.426-.316-.631-.832-.62-1.362C2.118 12.723 2.627 2 10 2a3 3 0 0 1 3 3 2 2 0 0 1-2 2c-1.105 0-1.64-.444-2-1"}],["path",{d:"M15 14a5 5 0 0 0-7.584 2"}],["path",{d:"M9.964 6.825C8.019 7.977 9.5 13 8 15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rd=["svg",t,[["circle",{cx:"18.5",cy:"17.5",r:"3.5"}],["circle",{cx:"5.5",cy:"17.5",r:"3.5"}],["circle",{cx:"15",cy:"5",r:"1"}],["path",{d:"M12 17.5V14l-3-3 4-3 2 3h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hd=["svg",t,[["rect",{x:"14",y:"14",width:"4",height:"6",rx:"2"}],["rect",{x:"6",y:"4",width:"4",height:"6",rx:"2"}],["path",{d:"M6 20h4"}],["path",{d:"M14 10h4"}],["path",{d:"M6 14h2v6"}],["path",{d:"M14 4h2v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cd=["svg",t,[["path",{d:"M10 10h4"}],["path",{d:"M19 7V4a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3"}],["path",{d:"M20 21a2 2 0 0 0 2-2v-3.851c0-1.39-2-2.962-2-4.829V8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v11a2 2 0 0 0 2 2z"}],["path",{d:"M 22 16 L 2 16"}],["path",{d:"M4 21a2 2 0 0 1-2-2v-3.851c0-1.39 2-2.962 2-4.829V8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2z"}],["path",{d:"M9 7V4a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dd=["svg",t,[["circle",{cx:"12",cy:"11.9",r:"2"}],["path",{d:"M6.7 3.4c-.9 2.5 0 5.2 2.2 6.7C6.5 9 3.7 9.6 2 11.6"}],["path",{d:"m8.9 10.1 1.4.8"}],["path",{d:"M17.3 3.4c.9 2.5 0 5.2-2.2 6.7 2.4-1.2 5.2-.6 6.9 1.5"}],["path",{d:"m15.1 10.1-1.4.8"}],["path",{d:"M16.7 20.8c-2.6-.4-4.6-2.6-4.7-5.3-.2 2.6-2.1 4.8-4.7 5.2"}],["path",{d:"M12 13.9v1.6"}],["path",{d:"M13.5 5.4c-1-.2-2-.2-3 0"}],["path",{d:"M17 16.4c.7-.7 1.2-1.6 1.5-2.5"}],["path",{d:"M5.5 13.9c.3.9.8 1.8 1.5 2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pd=["svg",t,[["path",{d:"M16 7h.01"}],["path",{d:"M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20"}],["path",{d:"m20 7 2 .5-2 .5"}],["path",{d:"M10 18v3"}],["path",{d:"M14 17.75V21"}],["path",{d:"M7 18a6 6 0 0 0 3.84-10.61"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ld=["svg",t,[["path",{d:"M11.767 19.089c4.924.868 6.14-6.025 1.216-6.894m-1.216 6.894L5.86 18.047m5.908 1.042-.347 1.97m1.563-8.864c4.924.869 6.14-6.025 1.215-6.893m-1.215 6.893-3.94-.694m5.155-6.2L8.29 4.26m5.908 1.042.348-1.97M7.48 20.364l3.126-17.727"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Md=["svg",t,[["circle",{cx:"9",cy:"9",r:"7"}],["circle",{cx:"15",cy:"15",r:"7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gd=["svg",t,[["path",{d:"M3 3h18"}],["path",{d:"M20 7H8"}],["path",{d:"M20 11H8"}],["path",{d:"M10 19h10"}],["path",{d:"M8 15h12"}],["path",{d:"M4 3v14"}],["circle",{cx:"4",cy:"19",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vd=["svg",t,[["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1"}],["path",{d:"M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ud=["svg",t,[["path",{d:"m7 7 10 10-5 5V2l5 5L7 17"}],["line",{x1:"18",x2:"21",y1:"12",y2:"12"}],["line",{x1:"3",x2:"6",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const md=["svg",t,[["path",{d:"m17 17-5 5V12l-5 5"}],["path",{d:"m2 2 20 20"}],["path",{d:"M14.5 9.5 17 7l-5-5v4.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _d=["svg",t,[["path",{d:"m7 7 10 10-5 5V2l5 5L7 17"}],["path",{d:"M20.83 14.83a4 4 0 0 0 0-5.66"}],["path",{d:"M18 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Td=["svg",t,[["path",{d:"m7 7 10 10-5 5V2l5 5L7 17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yd=["svg",t,[["path",{d:"M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fd=["svg",t,[["path",{d:"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"}],["circle",{cx:"12",cy:"12",r:"4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ed=["svg",t,[["circle",{cx:"11",cy:"13",r:"9"}],["path",{d:"M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95"}],["path",{d:"m22 2-1.5 1.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xd=["svg",t,[["path",{d:"M17 10c.7-.7 1.69 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .81.7 1.8 0 2.5l-7 7c-.7.7-1.69 0-2.5 0a2.5 2.5 0 0 0 0 5c.28 0 .5.22.5.5a2.5 2.5 0 1 0 5 0c0-.81-.7-1.8 0-2.5Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ld=["svg",t,[["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"m8 13 4-7 4 7"}],["path",{d:"M9.1 11h5.7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sd=["svg",t,[["path",{d:"M12 6v7"}],["path",{d:"M16 8v3"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M8 8v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Od=["svg",t,[["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"m9 9.5 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wd=["svg",t,[["path",{d:"M2 16V4a2 2 0 0 1 2-2h11"}],["path",{d:"M22 18H11a2 2 0 1 0 0 4h10.5a.5.5 0 0 0 .5-.5v-15a.5.5 0 0 0-.5-.5H11a2 2 0 0 0-2 2v12"}],["path",{d:"M5 14H4a2 2 0 1 0 0 4h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xa=["svg",t,[["path",{d:"M12 17h1.5"}],["path",{d:"M12 22h1.5"}],["path",{d:"M12 2h1.5"}],["path",{d:"M17.5 22H19a1 1 0 0 0 1-1"}],["path",{d:"M17.5 2H19a1 1 0 0 1 1 1v1.5"}],["path",{d:"M20 14v3h-2.5"}],["path",{d:"M20 8.5V10"}],["path",{d:"M4 10V8.5"}],["path",{d:"M4 19.5V14"}],["path",{d:"M4 4.5A2.5 2.5 0 0 1 6.5 2H8"}],["path",{d:"M8 22H6.5a1 1 0 0 1 0-5H8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bd=["svg",t,[["path",{d:"M12 13V7"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"m9 10 3 3 3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ad=["svg",t,[["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M8 12v-2a4 4 0 0 1 8 0v2"}],["circle",{cx:"15",cy:"12",r:"1"}],["circle",{cx:"9",cy:"12",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Id=["svg",t,[["path",{d:"M16 8.2A2.22 2.22 0 0 0 13.8 6c-.8 0-1.4.3-1.8.9-.4-.6-1-.9-1.8-.9A2.22 2.22 0 0 0 8 8.2c0 .6.3 1.2.7 1.6A226.652 226.652 0 0 0 12 13a404 404 0 0 0 3.3-3.1 2.413 2.413 0 0 0 .7-1.7"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rd=["svg",t,[["path",{d:"m20 13.7-2.1-2.1a2 2 0 0 0-2.8 0L9.7 17"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["circle",{cx:"10",cy:"8",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cd=["svg",t,[["path",{d:"m19 3 1 1"}],["path",{d:"m20 2-4.5 4.5"}],["path",{d:"M20 8v13a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H14"}],["circle",{cx:"14",cy:"8",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kd=["svg",t,[["path",{d:"M18 6V4a2 2 0 1 0-4 0v2"}],["path",{d:"M20 15v6a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H10"}],["rect",{x:"12",y:"6",width:"8",height:"5",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hd=["svg",t,[["path",{d:"M10 2v8l3-3 3 3V2"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pd=["svg",t,[["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M9 10h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nd=["svg",t,[["path",{d:"M12 21V7"}],["path",{d:"m16 12 2 2 4-4"}],["path",{d:"M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vd=["svg",t,[["path",{d:"M12 7v14"}],["path",{d:"M16 12h2"}],["path",{d:"M16 8h2"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}],["path",{d:"M6 12h2"}],["path",{d:"M6 8h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dd=["svg",t,[["path",{d:"M12 7v14"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ud=["svg",t,[["path",{d:"M12 7v6"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M9 10h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fd=["svg",t,[["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M8 11h8"}],["path",{d:"M8 7h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bd=["svg",t,[["path",{d:"M10 13h4"}],["path",{d:"M12 6v7"}],["path",{d:"M16 8V6H8v2"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qd=["svg",t,[["path",{d:"M12 13V7"}],["path",{d:"M18 2h1a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2"}],["path",{d:"m9 10 3-3 3 3"}],["path",{d:"m9 5 3-3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gd=["svg",t,[["path",{d:"M12 13V7"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"m9 10 3-3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jd=["svg",t,[["path",{d:"M15 13a3 3 0 1 0-6 0"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["circle",{cx:"12",cy:"8",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xd=["svg",t,[["path",{d:"m14.5 7-5 5"}],["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}],["path",{d:"m9.5 7 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zd=["svg",t,[["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $d=["svg",t,[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"}],["path",{d:"m9 10 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zd=["svg",t,[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"}],["line",{x1:"15",x2:"9",y1:"10",y2:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wd=["svg",t,[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"}],["line",{x1:"12",x2:"12",y1:"7",y2:"13"}],["line",{x1:"15",x2:"9",y1:"10",y2:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jd=["svg",t,[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z"}],["path",{d:"m14.5 7.5-5 5"}],["path",{d:"m9.5 7.5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yd=["svg",t,[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kd=["svg",t,[["path",{d:"M4 9V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"}],["path",{d:"M8 8v1"}],["path",{d:"M12 8v1"}],["path",{d:"M16 8v1"}],["rect",{width:"20",height:"12",x:"2",y:"9",rx:"2"}],["circle",{cx:"8",cy:"15",r:"2"}],["circle",{cx:"16",cy:"15",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qd=["svg",t,[["path",{d:"M12 6V2H8"}],["path",{d:"m8 18-4 4V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2Z"}],["path",{d:"M2 12h2"}],["path",{d:"M9 11v2"}],["path",{d:"M15 11v2"}],["path",{d:"M20 12h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tp=["svg",t,[["path",{d:"M13.67 8H18a2 2 0 0 1 2 2v4.33"}],["path",{d:"M2 14h2"}],["path",{d:"M20 14h2"}],["path",{d:"M22 22 2 2"}],["path",{d:"M8 8H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 1.414-.586"}],["path",{d:"M9 13v2"}],["path",{d:"M9.67 4H12v2.33"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ep=["svg",t,[["path",{d:"M12 8V4H8"}],["rect",{width:"16",height:"12",x:"4",y:"8",rx:"2"}],["path",{d:"M2 14h2"}],["path",{d:"M20 14h2"}],["path",{d:"M15 13v2"}],["path",{d:"M9 13v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ap=["svg",t,[["path",{d:"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"}],["path",{d:"m3.3 7 8.7 5 8.7-5"}],["path",{d:"M12 22V12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sp=["svg",t,[["path",{d:"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z"}],["path",{d:"m7 16.5-4.74-2.85"}],["path",{d:"m7 16.5 5-3"}],["path",{d:"M7 16.5v5.17"}],["path",{d:"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z"}],["path",{d:"m17 16.5-5-3"}],["path",{d:"m17 16.5 4.74-2.85"}],["path",{d:"M17 16.5v5.17"}],["path",{d:"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z"}],["path",{d:"M12 8 7.26 5.15"}],["path",{d:"m12 8 4.74-2.85"}],["path",{d:"M12 13.5V8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const za=["svg",t,[["path",{d:"M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"}],["path",{d:"M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ip=["svg",t,[["path",{d:"M16 3h3v18h-3"}],["path",{d:"M8 21H5V3h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const op=["svg",t,[["path",{d:"M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"}],["path",{d:"M9 13a4.5 4.5 0 0 0 3-4"}],["path",{d:"M6.003 5.125A3 3 0 0 0 6.401 6.5"}],["path",{d:"M3.477 10.896a4 4 0 0 1 .585-.396"}],["path",{d:"M6 18a4 4 0 0 1-1.967-.516"}],["path",{d:"M12 13h4"}],["path",{d:"M12 18h6a2 2 0 0 1 2 2v1"}],["path",{d:"M12 8h8"}],["path",{d:"M16 8V5a2 2 0 0 1 2-2"}],["circle",{cx:"16",cy:"13",r:".5"}],["circle",{cx:"18",cy:"3",r:".5"}],["circle",{cx:"20",cy:"21",r:".5"}],["circle",{cx:"20",cy:"8",r:".5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const np=["svg",t,[["path",{d:"M12 5a3 3 0 1 0-5.997.142 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588 4 4 0 0 0 7.636 2.106 3.2 3.2 0 0 0 .164-.546c.028-.13.306-.13.335 0a3.2 3.2 0 0 0 .163.546 4 4 0 0 0 7.636-2.106 4 4 0 0 0 .556-6.588 4 4 0 0 0-2.526-5.77A3 3 0 1 0 12 5"}],["path",{d:"M17.599 6.5a3 3 0 0 0 .399-1.375"}],["path",{d:"M6.003 5.125A3 3 0 0 0 6.401 6.5"}],["path",{d:"M3.477 10.896a4 4 0 0 1 .585-.396"}],["path",{d:"M19.938 10.5a4 4 0 0 1 .585.396"}],["path",{d:"M6 18a4 4 0 0 1-1.967-.516"}],["path",{d:"M19.967 17.484A4 4 0 0 1 18 18"}],["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"m15.7 10.4-.9.4"}],["path",{d:"m9.2 13.2-.9.4"}],["path",{d:"m13.6 15.7-.4-.9"}],["path",{d:"m10.8 9.2-.4-.9"}],["path",{d:"m15.7 13.5-.9-.4"}],["path",{d:"m9.2 10.9-.9-.4"}],["path",{d:"m10.5 15.7.4-.9"}],["path",{d:"m13.1 9.2.4-.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rp=["svg",t,[["path",{d:"M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"}],["path",{d:"M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"}],["path",{d:"M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"}],["path",{d:"M17.599 6.5a3 3 0 0 0 .399-1.375"}],["path",{d:"M6.003 5.125A3 3 0 0 0 6.401 6.5"}],["path",{d:"M3.477 10.896a4 4 0 0 1 .585-.396"}],["path",{d:"M19.938 10.5a4 4 0 0 1 .585.396"}],["path",{d:"M6 18a4 4 0 0 1-1.967-.516"}],["path",{d:"M19.967 17.484A4 4 0 0 1 18 18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hp=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M12 9v6"}],["path",{d:"M16 15v6"}],["path",{d:"M16 3v6"}],["path",{d:"M3 15h18"}],["path",{d:"M3 9h18"}],["path",{d:"M8 15v6"}],["path",{d:"M8 3v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cp=["svg",t,[["path",{d:"M12 12h.01"}],["path",{d:"M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"}],["path",{d:"M22 13a18.15 18.15 0 0 1-20 0"}],["rect",{width:"20",height:"14",x:"2",y:"6",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dp=["svg",t,[["path",{d:"M10 20v2"}],["path",{d:"M14 20v2"}],["path",{d:"M18 20v2"}],["path",{d:"M21 20H3"}],["path",{d:"M6 20v2"}],["path",{d:"M8 16V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v12"}],["rect",{x:"4",y:"6",width:"16",height:"10",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pp=["svg",t,[["path",{d:"M12 11v4"}],["path",{d:"M14 13h-4"}],["path",{d:"M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"}],["path",{d:"M18 6v14"}],["path",{d:"M6 6v14"}],["rect",{width:"20",height:"14",x:"2",y:"6",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lp=["svg",t,[["path",{d:"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"}],["rect",{width:"20",height:"14",x:"2",y:"6",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mp=["svg",t,[["rect",{x:"8",y:"8",width:"8",height:"8",rx:"2"}],["path",{d:"M4 10a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2"}],["path",{d:"M14 20a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gp=["svg",t,[["path",{d:"m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"}],["path",{d:"M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vp=["svg",t,[["path",{d:"M15 7.13V6a3 3 0 0 0-5.14-2.1L8 2"}],["path",{d:"M14.12 3.88 16 2"}],["path",{d:"M22 13h-4v-2a4 4 0 0 0-4-4h-1.3"}],["path",{d:"M20.97 5c0 2.1-1.6 3.8-3.5 4"}],["path",{d:"m2 2 20 20"}],["path",{d:"M7.7 7.7A4 4 0 0 0 6 11v3a6 6 0 0 0 11.13 3.13"}],["path",{d:"M12 20v-8"}],["path",{d:"M6 13H2"}],["path",{d:"M3 21c0-2.1 1.7-3.9 3.8-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const up=["svg",t,[["path",{d:"M12.765 21.522a.5.5 0 0 1-.765-.424v-8.196a.5.5 0 0 1 .765-.424l5.878 3.674a1 1 0 0 1 0 1.696z"}],["path",{d:"M14.12 3.88 16 2"}],["path",{d:"M18 11a4 4 0 0 0-4-4h-4a4 4 0 0 0-4 4v3a6.1 6.1 0 0 0 2 4.5"}],["path",{d:"M20.97 5c0 2.1-1.6 3.8-3.5 4"}],["path",{d:"M3 21c0-2.1 1.7-3.9 3.8-4"}],["path",{d:"M6 13H2"}],["path",{d:"M6.53 9C4.6 8.8 3 7.1 3 5"}],["path",{d:"m8 2 1.88 1.88"}],["path",{d:"M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mp=["svg",t,[["path",{d:"m8 2 1.88 1.88"}],["path",{d:"M14.12 3.88 16 2"}],["path",{d:"M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"}],["path",{d:"M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"}],["path",{d:"M12 20v-9"}],["path",{d:"M6.53 9C4.6 8.8 3 7.1 3 5"}],["path",{d:"M6 13H2"}],["path",{d:"M3 21c0-2.1 1.7-3.9 3.8-4"}],["path",{d:"M20.97 5c0 2.1-1.6 3.8-3.5 4"}],["path",{d:"M22 13h-4"}],["path",{d:"M17.2 17c2.1.1 3.8 1.9 3.8 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _p=["svg",t,[["path",{d:"M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"}],["path",{d:"M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"}],["path",{d:"M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"}],["path",{d:"M10 6h4"}],["path",{d:"M10 10h4"}],["path",{d:"M10 14h4"}],["path",{d:"M10 18h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tp=["svg",t,[["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2",ry:"2"}],["path",{d:"M9 22v-4h6v4"}],["path",{d:"M8 6h.01"}],["path",{d:"M16 6h.01"}],["path",{d:"M12 6h.01"}],["path",{d:"M12 10h.01"}],["path",{d:"M12 14h.01"}],["path",{d:"M16 10h.01"}],["path",{d:"M16 14h.01"}],["path",{d:"M8 10h.01"}],["path",{d:"M8 14h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yp=["svg",t,[["path",{d:"M4 6 2 7"}],["path",{d:"M10 6h4"}],["path",{d:"m22 7-2-1"}],["rect",{width:"16",height:"16",x:"4",y:"3",rx:"2"}],["path",{d:"M4 11h16"}],["path",{d:"M8 15h.01"}],["path",{d:"M16 15h.01"}],["path",{d:"M6 19v2"}],["path",{d:"M18 21v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fp=["svg",t,[["path",{d:"M8 6v6"}],["path",{d:"M15 6v6"}],["path",{d:"M2 12h19.6"}],["path",{d:"M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"}],["circle",{cx:"7",cy:"18",r:"2"}],["path",{d:"M9 18h5"}],["circle",{cx:"16",cy:"18",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ep=["svg",t,[["path",{d:"M10 3h.01"}],["path",{d:"M14 2h.01"}],["path",{d:"m2 9 20-5"}],["path",{d:"M12 12V6.5"}],["rect",{width:"16",height:"10",x:"4",y:"12",rx:"3"}],["path",{d:"M9 12v5"}],["path",{d:"M15 12v5"}],["path",{d:"M4 17h16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xp=["svg",t,[["path",{d:"M17 21v-2a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1"}],["path",{d:"M19 15V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V9"}],["path",{d:"M21 21v-2h-4"}],["path",{d:"M3 5h4V3"}],["path",{d:"M7 5a1 1 0 0 1 1 1v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1V3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lp=["svg",t,[["circle",{cx:"9",cy:"7",r:"2"}],["path",{d:"M7.2 7.9 3 11v9c0 .6.4 1 1 1h16c.6 0 1-.4 1-1v-9c0-2-3-6-7-8l-3.6 2.6"}],["path",{d:"M16 13H3"}],["path",{d:"M16 17H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sp=["svg",t,[["path",{d:"M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"}],["path",{d:"M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"}],["path",{d:"M2 21h20"}],["path",{d:"M7 8v3"}],["path",{d:"M12 8v3"}],["path",{d:"M17 8v3"}],["path",{d:"M7 4h.01"}],["path",{d:"M12 4h.01"}],["path",{d:"M17 4h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Op=["svg",t,[["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2"}],["line",{x1:"8",x2:"16",y1:"6",y2:"6"}],["line",{x1:"16",x2:"16",y1:"14",y2:"18"}],["path",{d:"M16 10h.01"}],["path",{d:"M12 10h.01"}],["path",{d:"M8 10h.01"}],["path",{d:"M12 14h.01"}],["path",{d:"M8 14h.01"}],["path",{d:"M12 18h.01"}],["path",{d:"M8 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wp=["svg",t,[["path",{d:"M11 14h1v4"}],["path",{d:"M16 2v4"}],["path",{d:"M3 10h18"}],["path",{d:"M8 2v4"}],["rect",{x:"3",y:"4",width:"18",height:"18",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bp=["svg",t,[["path",{d:"m14 18 4 4 4-4"}],["path",{d:"M16 2v4"}],["path",{d:"M18 14v8"}],["path",{d:"M21 11.354V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7.343"}],["path",{d:"M3 10h18"}],["path",{d:"M8 2v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ap=["svg",t,[["path",{d:"m14 18 4-4 4 4"}],["path",{d:"M16 2v4"}],["path",{d:"M18 22v-8"}],["path",{d:"M21 11.343V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9"}],["path",{d:"M3 10h18"}],["path",{d:"M8 2v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ip=["svg",t,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["path",{d:"M21 14V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8"}],["path",{d:"M3 10h18"}],["path",{d:"m16 20 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rp=["svg",t,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M3 10h18"}],["path",{d:"m9 16 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cp=["svg",t,[["path",{d:"M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"}],["path",{d:"M16 2v4"}],["path",{d:"M8 2v4"}],["path",{d:"M3 10h5"}],["path",{d:"M17.5 17.5 16 16.3V14"}],["circle",{cx:"16",cy:"16",r:"6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kp=["svg",t,[["path",{d:"m15.2 16.9-.9-.4"}],["path",{d:"m15.2 19.1-.9.4"}],["path",{d:"M16 2v4"}],["path",{d:"m16.9 15.2-.4-.9"}],["path",{d:"m16.9 20.8-.4.9"}],["path",{d:"m19.5 14.3-.4.9"}],["path",{d:"m19.5 21.7-.4-.9"}],["path",{d:"M21 10.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"}],["path",{d:"m21.7 16.5-.9.4"}],["path",{d:"m21.7 19.5-.9-.4"}],["path",{d:"M3 10h18"}],["path",{d:"M8 2v4"}],["circle",{cx:"18",cy:"18",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hp=["svg",t,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M3 10h18"}],["path",{d:"M8 14h.01"}],["path",{d:"M12 14h.01"}],["path",{d:"M16 14h.01"}],["path",{d:"M8 18h.01"}],["path",{d:"M12 18h.01"}],["path",{d:"M16 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pp=["svg",t,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["path",{d:"M21 17V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11Z"}],["path",{d:"M3 10h18"}],["path",{d:"M15 22v-4a2 2 0 0 1 2-2h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Np=["svg",t,[["path",{d:"M3 10h18V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7"}],["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["path",{d:"M21.29 14.7a2.43 2.43 0 0 0-2.65-.52c-.3.12-.57.3-.8.53l-.34.34-.35-.34a2.43 2.43 0 0 0-2.65-.53c-.3.12-.56.3-.79.53-.95.94-1 2.53.2 3.74L17.5 22l3.6-3.55c1.2-1.21 1.14-2.8.19-3.74Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vp=["svg",t,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M3 10h18"}],["path",{d:"M10 16h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dp=["svg",t,[["path",{d:"M16 19h6"}],["path",{d:"M16 2v4"}],["path",{d:"M21 15V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.5"}],["path",{d:"M3 10h18"}],["path",{d:"M8 2v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Up=["svg",t,[["path",{d:"M4.2 4.2A2 2 0 0 0 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 1.82-1.18"}],["path",{d:"M21 15.5V6a2 2 0 0 0-2-2H9.5"}],["path",{d:"M16 2v4"}],["path",{d:"M3 10h7"}],["path",{d:"M21 10h-5.5"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fp=["svg",t,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M3 10h18"}],["path",{d:"M10 16h4"}],["path",{d:"M12 14v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bp=["svg",t,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["path",{d:"M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8"}],["path",{d:"M3 10h18"}],["path",{d:"M16 19h6"}],["path",{d:"M19 16v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qp=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M16 2v4"}],["path",{d:"M3 10h18"}],["path",{d:"M8 2v4"}],["path",{d:"M17 14h-6"}],["path",{d:"M13 18H7"}],["path",{d:"M7 14h.01"}],["path",{d:"M17 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gp=["svg",t,[["path",{d:"M16 2v4"}],["path",{d:"M21 11.75V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7.25"}],["path",{d:"m22 22-1.875-1.875"}],["path",{d:"M3 10h18"}],["path",{d:"M8 2v4"}],["circle",{cx:"18",cy:"18",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jp=["svg",t,[["path",{d:"M11 10v4h4"}],["path",{d:"m11 14 1.535-1.605a5 5 0 0 1 8 1.5"}],["path",{d:"M16 2v4"}],["path",{d:"m21 18-1.535 1.605a5 5 0 0 1-8-1.5"}],["path",{d:"M21 22v-4h-4"}],["path",{d:"M21 8.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4.3"}],["path",{d:"M3 10h4"}],["path",{d:"M8 2v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xp=["svg",t,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["path",{d:"M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8"}],["path",{d:"M3 10h18"}],["path",{d:"m17 22 5-5"}],["path",{d:"m17 17 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zp=["svg",t,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M3 10h18"}],["path",{d:"m14 14-4 4"}],["path",{d:"m10 14 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $p=["svg",t,[["path",{d:"M8 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2"}],["path",{d:"M3 10h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zp=["svg",t,[["line",{x1:"2",x2:"22",y1:"2",y2:"22"}],["path",{d:"M7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16"}],["path",{d:"M9.5 4h5L17 7h3a2 2 0 0 1 2 2v7.5"}],["path",{d:"M14.121 15.121A3 3 0 1 1 9.88 10.88"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wp=["svg",t,[["path",{d:"M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"}],["circle",{cx:"12",cy:"13",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jp=["svg",t,[["path",{d:"M5.7 21a2 2 0 0 1-3.5-2l8.6-14a6 6 0 0 1 10.4 6 2 2 0 1 1-3.464-2 2 2 0 1 0-3.464-2Z"}],["path",{d:"M17.75 7 15 2.1"}],["path",{d:"M10.9 4.8 13 9"}],["path",{d:"m7.9 9.7 2 4.4"}],["path",{d:"M4.9 14.7 7 18.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yp=["svg",t,[["path",{d:"m8.5 8.5-1 1a4.95 4.95 0 0 0 7 7l1-1"}],["path",{d:"M11.843 6.187A4.947 4.947 0 0 1 16.5 7.5a4.947 4.947 0 0 1 1.313 4.657"}],["path",{d:"M14 16.5V14"}],["path",{d:"M14 6.5v1.843"}],["path",{d:"M10 10v7.5"}],["path",{d:"m16 7 1-5 1.367.683A3 3 0 0 0 19.708 3H21v1.292a3 3 0 0 0 .317 1.341L22 7l-5 1"}],["path",{d:"m8 17-1 5-1.367-.683A3 3 0 0 0 4.292 21H3v-1.292a3 3 0 0 0-.317-1.341L2 17l5-1"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kp=["svg",t,[["path",{d:"m9.5 7.5-2 2a4.95 4.95 0 1 0 7 7l2-2a4.95 4.95 0 1 0-7-7Z"}],["path",{d:"M14 6.5v10"}],["path",{d:"M10 7.5v10"}],["path",{d:"m16 7 1-5 1.37.68A3 3 0 0 0 19.7 3H21v1.3c0 .46.1.92.32 1.33L22 7l-5 1"}],["path",{d:"m8 17-1 5-1.37-.68A3 3 0 0 0 4.3 21H3v-1.3a3 3 0 0 0-.32-1.33L2 17l5-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qp=["svg",t,[["path",{d:"M12 22v-4"}],["path",{d:"M7 12c-1.5 0-4.5 1.5-5 3 3.5 1.5 6 1 6 1-1.5 1.5-2 3.5-2 5 2.5 0 4.5-1.5 6-3 1.5 1.5 3.5 3 6 3 0-1.5-.5-3.5-2-5 0 0 2.5.5 6-1-.5-1.5-3.5-3-5-3 1.5-1 4-4 4-6-2.5 0-5.5 1.5-7 3 0-2.5-.5-5-2-7-1.5 2-2 4.5-2 7-1.5-1.5-4.5-3-7-3 0 2 2.5 5 4 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tl=["svg",t,[["path",{d:"M10.5 5H19a2 2 0 0 1 2 2v8.5"}],["path",{d:"M17 11h-.5"}],["path",{d:"M19 19H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2"}],["path",{d:"m2 2 20 20"}],["path",{d:"M7 11h4"}],["path",{d:"M7 15h2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $a=["svg",t,[["rect",{width:"18",height:"14",x:"3",y:"5",rx:"2",ry:"2"}],["path",{d:"M7 15h4M15 15h2M7 11h2M13 11h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const el=["svg",t,[["path",{d:"m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8"}],["path",{d:"M7 14h.01"}],["path",{d:"M17 14h.01"}],["rect",{width:"18",height:"8",x:"3",y:"10",rx:"2"}],["path",{d:"M5 18v2"}],["path",{d:"M19 18v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const al=["svg",t,[["path",{d:"M10 2h4"}],["path",{d:"m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8"}],["path",{d:"M7 14h.01"}],["path",{d:"M17 14h.01"}],["rect",{width:"18",height:"8",x:"3",y:"10",rx:"2"}],["path",{d:"M5 18v2"}],["path",{d:"M19 18v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sl=["svg",t,[["path",{d:"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"}],["circle",{cx:"7",cy:"17",r:"2"}],["path",{d:"M9 17h6"}],["circle",{cx:"17",cy:"17",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const il=["svg",t,[["path",{d:"M18 19V9a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v8a2 2 0 0 0 2 2h2"}],["path",{d:"M2 9h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H2"}],["path",{d:"M22 17v1a1 1 0 0 1-1 1H10v-9a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v9"}],["circle",{cx:"8",cy:"19",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ol=["svg",t,[["path",{d:"M2.27 21.7s9.87-3.5 12.73-6.36a4.5 4.5 0 0 0-6.36-6.37C5.77 11.84 2.27 21.7 2.27 21.7zM8.64 14l-2.05-2.04M15.34 15l-2.46-2.46"}],["path",{d:"M22 9s-1.33-2-3.5-2C16.86 7 15 9 15 9s1.33 2 3.5 2S22 9 22 9z"}],["path",{d:"M15 2s-2 1.33-2 3.5S15 9 15 9s2-1.84 2-3.5C17 3.33 15 2 15 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nl=["svg",t,[["circle",{cx:"7",cy:"12",r:"3"}],["path",{d:"M10 9v6"}],["circle",{cx:"17",cy:"12",r:"3"}],["path",{d:"M14 7v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rl=["svg",t,[["path",{d:"m3 15 4-8 4 8"}],["path",{d:"M4 13h6"}],["circle",{cx:"18",cy:"12",r:"3"}],["path",{d:"M21 9v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hl=["svg",t,[["path",{d:"m3 15 4-8 4 8"}],["path",{d:"M4 13h6"}],["path",{d:"M15 11h4.5a2 2 0 0 1 0 4H15V7h4a2 2 0 0 1 0 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cl=["svg",t,[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["circle",{cx:"8",cy:"10",r:"2"}],["path",{d:"M8 12h8"}],["circle",{cx:"16",cy:"10",r:"2"}],["path",{d:"m6 20 .7-2.9A1.4 1.4 0 0 1 8.1 16h7.8a1.4 1.4 0 0 1 1.4 1l.7 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dl=["svg",t,[["path",{d:"M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"}],["path",{d:"M2 12a9 9 0 0 1 8 8"}],["path",{d:"M2 16a5 5 0 0 1 4 4"}],["line",{x1:"2",x2:"2.01",y1:"20",y2:"20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pl=["svg",t,[["path",{d:"M22 20v-9H2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2Z"}],["path",{d:"M18 11V4H6v7"}],["path",{d:"M15 22v-4a3 3 0 0 0-3-3a3 3 0 0 0-3 3v4"}],["path",{d:"M22 11V9"}],["path",{d:"M2 11V9"}],["path",{d:"M6 4V2"}],["path",{d:"M18 4V2"}],["path",{d:"M10 4V2"}],["path",{d:"M14 4V2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ll=["svg",t,[["path",{d:"M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z"}],["path",{d:"M8 14v.5"}],["path",{d:"M16 14v.5"}],["path",{d:"M11.25 16.25h1.5L12 17l-.75-.75Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ml=["svg",t,[["path",{d:"M16.75 12h3.632a1 1 0 0 1 .894 1.447l-2.034 4.069a1 1 0 0 1-1.708.134l-2.124-2.97"}],["path",{d:"M17.106 9.053a1 1 0 0 1 .447 1.341l-3.106 6.211a1 1 0 0 1-1.342.447L3.61 12.3a2.92 2.92 0 0 1-1.3-3.91L3.69 5.6a2.92 2.92 0 0 1 3.92-1.3z"}],["path",{d:"M2 19h3.76a2 2 0 0 0 1.8-1.1L9 15"}],["path",{d:"M2 21v-4"}],["path",{d:"M7 9h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Za=["svg",t,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M7 11.207a.5.5 0 0 1 .146-.353l2-2a.5.5 0 0 1 .708 0l3.292 3.292a.5.5 0 0 0 .708 0l4.292-4.292a.5.5 0 0 1 .854.353V16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wa=["svg",t,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["rect",{x:"7",y:"13",width:"9",height:"4",rx:"1"}],["rect",{x:"7",y:"5",width:"12",height:"4",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gl=["svg",t,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M7 11h8"}],["path",{d:"M7 16h3"}],["path",{d:"M7 6h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vl=["svg",t,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M7 11h8"}],["path",{d:"M7 16h12"}],["path",{d:"M7 6h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ul=["svg",t,[["path",{d:"M11 13v4"}],["path",{d:"M15 5v4"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["rect",{x:"7",y:"13",width:"9",height:"4",rx:"1"}],["rect",{x:"7",y:"5",width:"12",height:"4",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ja=["svg",t,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M7 16h8"}],["path",{d:"M7 11h12"}],["path",{d:"M7 6h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ya=["svg",t,[["path",{d:"M9 5v4"}],["rect",{width:"4",height:"6",x:"7",y:"9",rx:"1"}],["path",{d:"M9 15v2"}],["path",{d:"M17 3v2"}],["rect",{width:"4",height:"8",x:"15",y:"5",rx:"1"}],["path",{d:"M17 13v3"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ka=["svg",t,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["rect",{x:"15",y:"5",width:"4",height:"12",rx:"1"}],["rect",{x:"7",y:"8",width:"4",height:"9",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ml=["svg",t,[["path",{d:"M13 17V9"}],["path",{d:"M18 17v-3"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M8 17V5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qa=["svg",t,[["path",{d:"M13 17V9"}],["path",{d:"M18 17V5"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M8 17v-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _l=["svg",t,[["path",{d:"M11 13H7"}],["path",{d:"M19 9h-4"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["rect",{x:"15",y:"5",width:"4",height:"12",rx:"1"}],["rect",{x:"7",y:"8",width:"4",height:"9",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t0=["svg",t,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M18 17V9"}],["path",{d:"M13 17V5"}],["path",{d:"M8 17v-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tl=["svg",t,[["path",{d:"M10 6h8"}],["path",{d:"M12 16h6"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M8 11h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e0=["svg",t,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"m19 9-5 5-4-4-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yl=["svg",t,[["path",{d:"m13.11 7.664 1.78 2.672"}],["path",{d:"m14.162 12.788-3.324 1.424"}],["path",{d:"m20 4-6.06 1.515"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["circle",{cx:"12",cy:"6",r:"2"}],["circle",{cx:"16",cy:"12",r:"2"}],["circle",{cx:"9",cy:"15",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fl=["svg",t,[["path",{d:"M12 20V10"}],["path",{d:"M18 20v-4"}],["path",{d:"M6 20V4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a0=["svg",t,[["line",{x1:"12",x2:"12",y1:"20",y2:"10"}],["line",{x1:"18",x2:"18",y1:"20",y2:"4"}],["line",{x1:"6",x2:"6",y1:"20",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s0=["svg",t,[["line",{x1:"18",x2:"18",y1:"20",y2:"10"}],["line",{x1:"12",x2:"12",y1:"20",y2:"4"}],["line",{x1:"6",x2:"6",y1:"20",y2:"14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const El=["svg",t,[["path",{d:"M12 16v5"}],["path",{d:"M16 14v7"}],["path",{d:"M20 10v11"}],["path",{d:"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"}],["path",{d:"M4 18v3"}],["path",{d:"M8 14v7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i0=["svg",t,[["path",{d:"M8 6h10"}],["path",{d:"M6 12h9"}],["path",{d:"M11 18h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o0=["svg",t,[["path",{d:"M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z"}],["path",{d:"M21.21 15.89A10 10 0 1 1 8 2.83"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n0=["svg",t,[["circle",{cx:"7.5",cy:"7.5",r:".5",fill:"currentColor"}],["circle",{cx:"18.5",cy:"5.5",r:".5",fill:"currentColor"}],["circle",{cx:"11.5",cy:"11.5",r:".5",fill:"currentColor"}],["circle",{cx:"7.5",cy:"16.5",r:".5",fill:"currentColor"}],["circle",{cx:"17.5",cy:"14.5",r:".5",fill:"currentColor"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xl=["svg",t,[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M7 16c.5-2 1.5-7 4-7 2 0 2 3 4 3 2.5 0 4.5-5 5-7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ll=["svg",t,[["path",{d:"M18 6 7 17l-5-5"}],["path",{d:"m22 10-7.5 7.5L13 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sl=["svg",t,[["path",{d:"M20 6 9 17l-5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ol=["svg",t,[["path",{d:"M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z"}],["path",{d:"M6 17h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wl=["svg",t,[["path",{d:"M2 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3Z"}],["path",{d:"M12 17a5 5 0 0 0 10 0c0-2.76-2.5-5-5-3-2.5-2-5 .24-5 3Z"}],["path",{d:"M7 14c3.22-2.91 4.29-8.75 5-12 1.66 2.38 4.94 9 5 12"}],["path",{d:"M22 9c-4.29 0-7.14-2.33-10-7 5.71 0 10 4.67 10 7Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bl=["svg",t,[["path",{d:"m6 9 6 6 6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Al=["svg",t,[["path",{d:"m17 18-6-6 6-6"}],["path",{d:"M7 6v12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Il=["svg",t,[["path",{d:"m7 18 6-6-6-6"}],["path",{d:"M17 6v12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rl=["svg",t,[["path",{d:"m15 18-6-6 6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cl=["svg",t,[["path",{d:"m9 18 6-6-6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kl=["svg",t,[["path",{d:"m18 15-6-6-6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hl=["svg",t,[["path",{d:"m7 20 5-5 5 5"}],["path",{d:"m7 4 5 5 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pl=["svg",t,[["path",{d:"m7 6 5 5 5-5"}],["path",{d:"m7 13 5 5 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nl=["svg",t,[["path",{d:"m18 8 4 4-4 4"}],["path",{d:"m6 8-4 4 4 4"}],["path",{d:"M8 12h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M16 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vl=["svg",t,[["path",{d:"m9 7-5 5 5 5"}],["path",{d:"m15 7 5 5-5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dl=["svg",t,[["path",{d:"m11 17-5-5 5-5"}],["path",{d:"m18 17-5-5 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ul=["svg",t,[["path",{d:"m20 17-5-5 5-5"}],["path",{d:"m4 17 5-5-5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fl=["svg",t,[["path",{d:"m6 17 5-5-5-5"}],["path",{d:"m13 17 5-5-5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bl=["svg",t,[["path",{d:"m7 15 5 5 5-5"}],["path",{d:"m7 9 5-5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ql=["svg",t,[["path",{d:"m17 11-5-5-5 5"}],["path",{d:"m17 18-5-5-5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gl=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"4"}],["line",{x1:"21.17",x2:"12",y1:"8",y2:"8"}],["line",{x1:"3.95",x2:"8.54",y1:"6.06",y2:"14"}],["line",{x1:"10.88",x2:"15.46",y1:"21.94",y2:"14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jl=["svg",t,[["path",{d:"M10 9h4"}],["path",{d:"M12 7v5"}],["path",{d:"M14 22v-4a2 2 0 0 0-4 0v4"}],["path",{d:"M18 22V5.618a1 1 0 0 0-.553-.894l-4.553-2.277a2 2 0 0 0-1.788 0L6.553 4.724A1 1 0 0 0 6 5.618V22"}],["path",{d:"m18 7 3.447 1.724a1 1 0 0 1 .553.894V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.618a1 1 0 0 1 .553-.894L6 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xl=["svg",t,[["path",{d:"M12 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h13"}],["path",{d:"M18 8c0-2.5-2-2.5-2-5"}],["path",{d:"m2 2 20 20"}],["path",{d:"M21 12a1 1 0 0 1 1 1v2a1 1 0 0 1-.5.866"}],["path",{d:"M22 8c0-2.5-2-2.5-2-5"}],["path",{d:"M7 12v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zl=["svg",t,[["path",{d:"M17 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h14"}],["path",{d:"M18 8c0-2.5-2-2.5-2-5"}],["path",{d:"M21 16a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"}],["path",{d:"M22 8c0-2.5-2-2.5-2-5"}],["path",{d:"M7 12v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 8v8"}],["path",{d:"m8 12 4 4 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M16 12H8"}],["path",{d:"m12 8-4 4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d0=["svg",t,[["path",{d:"M2 12a10 10 0 1 1 10 10"}],["path",{d:"m2 22 10-10"}],["path",{d:"M8 22H2v-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p0=["svg",t,[["path",{d:"M12 22a10 10 0 1 1 10-10"}],["path",{d:"M22 22 12 12"}],["path",{d:"M22 16v6h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l0=["svg",t,[["path",{d:"M2 8V2h6"}],["path",{d:"m2 2 10 10"}],["path",{d:"M12 2A10 10 0 1 1 2 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M0=["svg",t,[["path",{d:"M22 12A10 10 0 1 1 12 2"}],["path",{d:"M22 2 12 12"}],["path",{d:"M16 2h6v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M8 12h8"}],["path",{d:"m12 16 4-4-4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m16 12-4-4-4 4"}],["path",{d:"M12 16V8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u0=["svg",t,[["path",{d:"M21.801 10A10 10 0 1 1 17 3.335"}],["path",{d:"m9 11 3 3L22 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m9 12 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m16 10-4 4-4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m14 16-4-4 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m10 8 4 4-4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m8 14 4-4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $l=["svg",t,[["path",{d:"M10.1 2.182a10 10 0 0 1 3.8 0"}],["path",{d:"M13.9 21.818a10 10 0 0 1-3.8 0"}],["path",{d:"M17.609 3.721a10 10 0 0 1 2.69 2.7"}],["path",{d:"M2.182 13.9a10 10 0 0 1 0-3.8"}],["path",{d:"M20.279 17.609a10 10 0 0 1-2.7 2.69"}],["path",{d:"M21.818 10.1a10 10 0 0 1 0 3.8"}],["path",{d:"M3.721 6.391a10 10 0 0 1 2.7-2.69"}],["path",{d:"M6.391 20.279a10 10 0 0 1-2.69-2.7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E0=["svg",t,[["line",{x1:"8",x2:"16",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"16",y2:"16"}],["line",{x1:"12",x2:"12",y1:"8",y2:"8"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zl=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"}],["path",{d:"M12 18V6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wl=["svg",t,[["path",{d:"M10.1 2.18a9.93 9.93 0 0 1 3.8 0"}],["path",{d:"M17.6 3.71a9.95 9.95 0 0 1 2.69 2.7"}],["path",{d:"M21.82 10.1a9.93 9.93 0 0 1 0 3.8"}],["path",{d:"M20.29 17.6a9.95 9.95 0 0 1-2.7 2.69"}],["path",{d:"M13.9 21.82a9.94 9.94 0 0 1-3.8 0"}],["path",{d:"M6.4 20.29a9.95 9.95 0 0 1-2.69-2.7"}],["path",{d:"M2.18 13.9a9.93 9.93 0 0 1 0-3.8"}],["path",{d:"M3.71 6.4a9.95 9.95 0 0 1 2.7-2.69"}],["circle",{cx:"12",cy:"12",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jl=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yl=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M17 12h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M7 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kl=["svg",t,[["path",{d:"M7 10h10"}],["path",{d:"M7 14h10"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ql=["svg",t,[["path",{d:"M12 2a10 10 0 0 1 7.38 16.75"}],["path",{d:"m16 12-4-4-4 4"}],["path",{d:"M12 16V8"}],["path",{d:"M2.5 8.875a10 10 0 0 0-.5 3"}],["path",{d:"M2.83 16a10 10 0 0 0 2.43 3.4"}],["path",{d:"M4.636 5.235a10 10 0 0 1 .891-.857"}],["path",{d:"M8.644 21.42a10 10 0 0 0 7.631-.38"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t4=["svg",t,[["path",{d:"M12 2a10 10 0 0 1 7.38 16.75"}],["path",{d:"M12 8v8"}],["path",{d:"M16 12H8"}],["path",{d:"M2.5 8.875a10 10 0 0 0-.5 3"}],["path",{d:"M2.83 16a10 10 0 0 0 2.43 3.4"}],["path",{d:"M4.636 5.235a10 10 0 0 1 .891-.857"}],["path",{d:"M8.644 21.42a10 10 0 0 0 7.631-.38"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x0=["svg",t,[["path",{d:"M15.6 2.7a10 10 0 1 0 5.7 5.7"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"M13.4 10.6 19 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"}],["path",{d:"M12 17h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M8 12h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e4=["svg",t,[["path",{d:"m2 2 20 20"}],["path",{d:"M8.35 2.69A10 10 0 0 1 21.3 15.65"}],["path",{d:"M19.08 19.08A10 10 0 1 1 4.92 4.92"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m5 5 14 14"}],["path",{d:"M13 13a3 3 0 1 0 0-6H9v2"}],["path",{d:"M9 17v-2.34"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M9 17V7h4a3 3 0 0 1 0 6H9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"10",x2:"10",y1:"15",y2:"9"}],["line",{x1:"14",x2:"14",y1:"15",y2:"9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m15 9-6 6"}],["path",{d:"M9 9h.01"}],["path",{d:"M15 15h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["polygon",{points:"10 8 16 12 10 16 10 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M8 12h8"}],["path",{d:"M12 8v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C0=["svg",t,[["path",{d:"M12 7v4"}],["path",{d:"M7.998 9.003a5 5 0 1 0 8-.005"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M22 2 2 22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"9",x2:"15",y1:"15",y2:"9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["rect",{x:"9",y:"9",width:"6",height:"6",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P0=["svg",t,[["path",{d:"M18 20a6 6 0 0 0-12 0"}],["circle",{cx:"12",cy:"10",r:"4"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V0=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m15 9-6 6"}],["path",{d:"m9 9 6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i4=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M11 9h4a2 2 0 0 0 2-2V3"}],["circle",{cx:"9",cy:"9",r:"2"}],["path",{d:"M7 21v-4a2 2 0 0 1 2-2h4"}],["circle",{cx:"15",cy:"15",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o4=["svg",t,[["path",{d:"M21.66 17.67a1.08 1.08 0 0 1-.04 1.6A12 12 0 0 1 4.73 2.38a1.1 1.1 0 0 1 1.61-.04z"}],["path",{d:"M19.65 15.66A8 8 0 0 1 8.35 4.34"}],["path",{d:"m14 10-5.5 5.5"}],["path",{d:"M14 17.85V10H6.15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n4=["svg",t,[["path",{d:"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"}],["path",{d:"m6.2 5.3 3.1 3.9"}],["path",{d:"m12.4 3.4 3.1 4"}],["path",{d:"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r4=["svg",t,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"m9 14 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h4=["svg",t,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v4"}],["path",{d:"M21 14H11"}],["path",{d:"m15 10-4 4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c4=["svg",t,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"M12 11h4"}],["path",{d:"M12 16h4"}],["path",{d:"M8 11h.01"}],["path",{d:"M8 16h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d4=["svg",t,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"M9 14h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p4=["svg",t,[["path",{d:"M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1Z"}],["path",{d:"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M16 4h2a2 2 0 0 1 2 2v2M11 14h10"}],["path",{d:"m17 10 4 4-4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D0=["svg",t,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1"}],["path",{d:"M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-.5"}],["path",{d:"M16 4h2a2 2 0 0 1 1.73 1"}],["path",{d:"M8 18h1"}],["path",{d:"M21.378 12.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U0=["svg",t,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5.5"}],["path",{d:"M4 13.5V6a2 2 0 0 1 2-2h2"}],["path",{d:"M13.378 15.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l4=["svg",t,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"M9 14h6"}],["path",{d:"M12 17v-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M4=["svg",t,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"M9 12v-1h6v1"}],["path",{d:"M11 17h2"}],["path",{d:"M12 11v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g4=["svg",t,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"m15 11-6 6"}],["path",{d:"m9 11 6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v4=["svg",t,[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 14.5 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 8 10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 9.5 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 16 10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 16.5 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 16 14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 14.5 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 12 16.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 9.5 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 8 14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 7.5 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b4=["svg",t,[["path",{d:"M12 6v6l4 2"}],["path",{d:"M16 21.16a10 10 0 1 1 5-13.516"}],["path",{d:"M20 11.5v6"}],["path",{d:"M20 21.5h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A4=["svg",t,[["path",{d:"M12.338 21.994A10 10 0 1 1 21.925 13.227"}],["path",{d:"M12 6v6l2 1"}],["path",{d:"m14 18 4 4 4-4"}],["path",{d:"M18 14v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I4=["svg",t,[["path",{d:"M13.228 21.925A10 10 0 1 1 21.994 12.338"}],["path",{d:"M12 6v6l1.562.781"}],["path",{d:"m14 18 4-4 4 4"}],["path",{d:"M18 22v-8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R4=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["polyline",{points:"12 6 12 12 16 14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C4=["svg",t,[["path",{d:"M12 12v4"}],["path",{d:"M12 20h.01"}],["path",{d:"M17 18h.5a1 1 0 0 0 0-9h-1.79A7 7 0 1 0 7 17.708"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k4=["svg",t,[["circle",{cx:"12",cy:"17",r:"3"}],["path",{d:"M4.2 15.1A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.2"}],["path",{d:"m15.7 18.4-.9-.3"}],["path",{d:"m9.2 15.9-.9-.3"}],["path",{d:"m10.6 20.7.3-.9"}],["path",{d:"m13.1 14.2.3-.9"}],["path",{d:"m13.6 20.7-.4-1"}],["path",{d:"m10.8 14.3-.4-1"}],["path",{d:"m8.3 18.6 1-.4"}],["path",{d:"m14.7 15.8 1-.4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F0=["svg",t,[["path",{d:"M12 13v8l-4-4"}],["path",{d:"m12 21 4-4"}],["path",{d:"M4.393 15.269A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.436 8.284"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H4=["svg",t,[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"M8 19v1"}],["path",{d:"M8 14v1"}],["path",{d:"M16 19v1"}],["path",{d:"M16 14v1"}],["path",{d:"M12 21v1"}],["path",{d:"M12 16v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P4=["svg",t,[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"M16 17H7"}],["path",{d:"M17 21H9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N4=["svg",t,[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"M16 14v2"}],["path",{d:"M8 14v2"}],["path",{d:"M16 20h.01"}],["path",{d:"M8 20h.01"}],["path",{d:"M12 16v2"}],["path",{d:"M12 22h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V4=["svg",t,[["path",{d:"M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973"}],["path",{d:"m13 12-3 5h4l-3 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D4=["svg",t,[["path",{d:"M10.188 8.5A6 6 0 0 1 16 4a1 1 0 0 0 6 6 6 6 0 0 1-3 5.197"}],["path",{d:"M11 20v2"}],["path",{d:"M3 20a5 5 0 1 1 8.9-4H13a3 3 0 0 1 2 5.24"}],["path",{d:"M7 19v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U4=["svg",t,[["path",{d:"M10.188 8.5A6 6 0 0 1 16 4a1 1 0 0 0 6 6 6 6 0 0 1-3 5.197"}],["path",{d:"M13 16a3 3 0 1 1 0 6H7a5 5 0 1 1 4.9-6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F4=["svg",t,[["path",{d:"m2 2 20 20"}],["path",{d:"M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"}],["path",{d:"M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B4=["svg",t,[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"m9.2 22 3-7"}],["path",{d:"m9 13-3 7"}],["path",{d:"m17 13-3 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q4=["svg",t,[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"M16 14v6"}],["path",{d:"M8 14v6"}],["path",{d:"M12 16v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G4=["svg",t,[["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"M8 15h.01"}],["path",{d:"M8 19h.01"}],["path",{d:"M12 17h.01"}],["path",{d:"M12 21h.01"}],["path",{d:"M16 15h.01"}],["path",{d:"M16 19h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j4=["svg",t,[["path",{d:"M12 2v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"M20 12h2"}],["path",{d:"m19.07 4.93-1.41 1.41"}],["path",{d:"M15.947 12.65a4 4 0 0 0-5.925-4.128"}],["path",{d:"M3 20a5 5 0 1 1 8.9-4H13a3 3 0 0 1 2 5.24"}],["path",{d:"M11 20v2"}],["path",{d:"M7 19v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X4=["svg",t,[["path",{d:"M12 2v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"M20 12h2"}],["path",{d:"m19.07 4.93-1.41 1.41"}],["path",{d:"M15.947 12.65a4 4 0 0 0-5.925-4.128"}],["path",{d:"M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B0=["svg",t,[["path",{d:"M12 13v8"}],["path",{d:"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"}],["path",{d:"m8 17 4-4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z4=["svg",t,[["path",{d:"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $4=["svg",t,[["path",{d:"M17.5 21H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"}],["path",{d:"M22 10a3 3 0 0 0-3-3h-2.207a5.502 5.502 0 0 0-10.702.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z4=["svg",t,[["path",{d:"M16.17 7.83 2 22"}],["path",{d:"M4.02 12a2.827 2.827 0 1 1 3.81-4.17A2.827 2.827 0 1 1 12 4.02a2.827 2.827 0 1 1 4.17 3.81A2.827 2.827 0 1 1 19.98 12a2.827 2.827 0 1 1-3.81 4.17A2.827 2.827 0 1 1 12 19.98a2.827 2.827 0 1 1-4.17-3.81A1 1 0 1 1 4 12"}],["path",{d:"m7.83 7.83 8.34 8.34"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W4=["svg",t,[["path",{d:"M17.28 9.05a5.5 5.5 0 1 0-10.56 0A5.5 5.5 0 1 0 12 17.66a5.5 5.5 0 1 0 5.28-8.6Z"}],["path",{d:"M12 17.66L12 22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q0=["svg",t,[["path",{d:"m18 16 4-4-4-4"}],["path",{d:"m6 8-4 4 4 4"}],["path",{d:"m14.5 4-5 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J4=["svg",t,[["polyline",{points:"16 18 22 12 16 6"}],["polyline",{points:"8 6 2 12 8 18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y4=["svg",t,[["polygon",{points:"12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"}],["line",{x1:"12",x2:"12",y1:"22",y2:"15.5"}],["polyline",{points:"22 8.5 12 15.5 2 8.5"}],["polyline",{points:"2 15.5 12 8.5 22 15.5"}],["line",{x1:"12",x2:"12",y1:"2",y2:"8.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K4=["svg",t,[["path",{d:"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"}],["polyline",{points:"7.5 4.21 12 6.81 16.5 4.21"}],["polyline",{points:"7.5 19.79 7.5 14.6 3 12"}],["polyline",{points:"21 12 16.5 14.6 16.5 19.79"}],["polyline",{points:"3.27 6.96 12 12.01 20.73 6.96"}],["line",{x1:"12",x2:"12",y1:"22.08",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q4=["svg",t,[["path",{d:"M10 2v2"}],["path",{d:"M14 2v2"}],["path",{d:"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"}],["path",{d:"M6 2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t5=["svg",t,[["path",{d:"M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"}],["path",{d:"M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"}],["path",{d:"M12 2v2"}],["path",{d:"M12 22v-2"}],["path",{d:"m17 20.66-1-1.73"}],["path",{d:"M11 10.27 7 3.34"}],["path",{d:"m20.66 17-1.73-1"}],["path",{d:"m3.34 7 1.73 1"}],["path",{d:"M14 12h8"}],["path",{d:"M2 12h2"}],["path",{d:"m20.66 7-1.73 1"}],["path",{d:"m3.34 17 1.73-1"}],["path",{d:"m17 3.34-1 1.73"}],["path",{d:"m11 13.73-4 6.93"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e5=["svg",t,[["circle",{cx:"8",cy:"8",r:"6"}],["path",{d:"M18.09 10.37A6 6 0 1 1 10.34 18"}],["path",{d:"M7 6h1v4"}],["path",{d:"m16.71 13.88.7.71-2.82 2.82"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G0=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M12 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j0=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}],["path",{d:"M15 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a5=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7.5 3v18"}],["path",{d:"M12 3v18"}],["path",{d:"M16.5 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s5=["svg",t,[["path",{d:"M10 18H5a3 3 0 0 1-3-3v-1"}],["path",{d:"M14 2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2"}],["path",{d:"M20 2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2"}],["path",{d:"m7 21 3-3-3-3"}],["rect",{x:"14",y:"14",width:"8",height:"8",rx:"2"}],["rect",{x:"2",y:"2",width:"8",height:"8",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i5=["svg",t,[["path",{d:"M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o5=["svg",t,[["path",{d:"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n5=["svg",t,[["path",{d:"M15.536 11.293a1 1 0 0 0 0 1.414l2.376 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z"}],["path",{d:"M2.297 11.293a1 1 0 0 0 0 1.414l2.377 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414L6.088 8.916a1 1 0 0 0-1.414 0z"}],["path",{d:"M8.916 17.912a1 1 0 0 0 0 1.415l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.415l-2.377-2.376a1 1 0 0 0-1.414 0z"}],["path",{d:"M8.916 4.674a1 1 0 0 0 0 1.414l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r5=["svg",t,[["rect",{width:"14",height:"8",x:"5",y:"2",rx:"2"}],["rect",{width:"20",height:"8",x:"2",y:"14",rx:"2"}],["path",{d:"M6 18h2"}],["path",{d:"M12 18h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h5=["svg",t,[["path",{d:"M3 20a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1Z"}],["path",{d:"M20 16a8 8 0 1 0-16 0"}],["path",{d:"M12 4v4"}],["path",{d:"M10 4h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c5=["svg",t,[["path",{d:"m20.9 18.55-8-15.98a1 1 0 0 0-1.8 0l-8 15.98"}],["ellipse",{cx:"12",cy:"19",rx:"9",ry:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d5=["svg",t,[["rect",{x:"2",y:"6",width:"20",height:"8",rx:"1"}],["path",{d:"M17 14v7"}],["path",{d:"M7 14v7"}],["path",{d:"M17 3v3"}],["path",{d:"M7 3v3"}],["path",{d:"M10 14 2.3 6.3"}],["path",{d:"m14 6 7.7 7.7"}],["path",{d:"m8 6 8 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X0=["svg",t,[["path",{d:"M16 2v2"}],["path",{d:"M17.915 22a6 6 0 0 0-12 0"}],["path",{d:"M8 2v2"}],["circle",{cx:"12",cy:"12",r:"4"}],["rect",{x:"3",y:"4",width:"18",height:"18",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p5=["svg",t,[["path",{d:"M16 2v2"}],["path",{d:"M7 22v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"}],["path",{d:"M8 2v2"}],["circle",{cx:"12",cy:"11",r:"3"}],["rect",{x:"3",y:"4",width:"18",height:"18",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l5=["svg",t,[["path",{d:"M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z"}],["path",{d:"M10 21.9V14L2.1 9.1"}],["path",{d:"m10 14 11.9-6.9"}],["path",{d:"M14 19.8v-8.1"}],["path",{d:"M18 17.5V9.4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M5=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 18a6 6 0 0 0 0-12v12z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g5=["svg",t,[["path",{d:"M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"}],["path",{d:"M8.5 8.5v.01"}],["path",{d:"M16 15.5v.01"}],["path",{d:"M12 12v.01"}],["path",{d:"M11 17v.01"}],["path",{d:"M7 14v.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v5=["svg",t,[["path",{d:"M2 12h20"}],["path",{d:"M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"}],["path",{d:"m4 8 16-4"}],["path",{d:"m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u5=["svg",t,[["path",{d:"m12 15 2 2 4-4"}],["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m5=["svg",t,[["line",{x1:"12",x2:"18",y1:"15",y2:"15"}],["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _5=["svg",t,[["line",{x1:"15",x2:"15",y1:"12",y2:"18"}],["line",{x1:"12",x2:"18",y1:"15",y2:"15"}],["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T5=["svg",t,[["line",{x1:"12",x2:"18",y1:"18",y2:"12"}],["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y5=["svg",t,[["line",{x1:"12",x2:"18",y1:"12",y2:"18"}],["line",{x1:"12",x2:"18",y1:"18",y2:"12"}],["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f5=["svg",t,[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E5=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M9.17 14.83a4 4 0 1 0 0-5.66"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x5=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M14.83 14.83a4 4 0 1 1 0-5.66"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L5=["svg",t,[["polyline",{points:"9 10 4 15 9 20"}],["path",{d:"M20 4v7a4 4 0 0 1-4 4H4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S5=["svg",t,[["polyline",{points:"15 10 20 15 15 20"}],["path",{d:"M4 4v7a4 4 0 0 0 4 4h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O5=["svg",t,[["polyline",{points:"14 15 9 20 4 15"}],["path",{d:"M20 4h-7a4 4 0 0 0-4 4v12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w5=["svg",t,[["polyline",{points:"14 9 9 4 4 9"}],["path",{d:"M20 20h-7a4 4 0 0 1-4-4V4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b5=["svg",t,[["polyline",{points:"10 15 15 20 20 15"}],["path",{d:"M4 4h7a4 4 0 0 1 4 4v12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A5=["svg",t,[["polyline",{points:"10 9 15 4 20 9"}],["path",{d:"M4 20h7a4 4 0 0 0 4-4V4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I5=["svg",t,[["polyline",{points:"9 14 4 9 9 4"}],["path",{d:"M20 20v-7a4 4 0 0 0-4-4H4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R5=["svg",t,[["polyline",{points:"15 14 20 9 15 4"}],["path",{d:"M4 20v-7a4 4 0 0 1 4-4h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C5=["svg",t,[["rect",{width:"16",height:"16",x:"4",y:"4",rx:"2"}],["rect",{width:"6",height:"6",x:"9",y:"9",rx:"1"}],["path",{d:"M15 2v2"}],["path",{d:"M15 20v2"}],["path",{d:"M2 15h2"}],["path",{d:"M2 9h2"}],["path",{d:"M20 15h2"}],["path",{d:"M20 9h2"}],["path",{d:"M9 2v2"}],["path",{d:"M9 20v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k5=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M10 9.3a2.8 2.8 0 0 0-3.5 1 3.1 3.1 0 0 0 0 3.4 2.7 2.7 0 0 0 3.5 1"}],["path",{d:"M17 9.3a2.8 2.8 0 0 0-3.5 1 3.1 3.1 0 0 0 0 3.4 2.7 2.7 0 0 0 3.5 1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H5=["svg",t,[["rect",{width:"20",height:"14",x:"2",y:"5",rx:"2"}],["line",{x1:"2",x2:"22",y1:"10",y2:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P5=["svg",t,[["path",{d:"m4.6 13.11 5.79-3.21c1.89-1.05 4.79 1.78 3.71 3.71l-3.22 5.81C8.8 23.16.79 15.23 4.6 13.11Z"}],["path",{d:"m10.5 9.5-1-2.29C9.2 6.48 8.8 6 8 6H4.5C2.79 6 2 6.5 2 8.5a7.71 7.71 0 0 0 2 4.83"}],["path",{d:"M8 6c0-1.55.24-4-2-4-2 0-2.5 2.17-2.5 4"}],["path",{d:"m14.5 13.5 2.29 1c.73.3 1.21.7 1.21 1.5v3.5c0 1.71-.5 2.5-2.5 2.5a7.71 7.71 0 0 1-4.83-2"}],["path",{d:"M18 16c1.55 0 4-.24 4 2 0 2-2.17 2.5-4 2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N5=["svg",t,[["path",{d:"M6 2v14a2 2 0 0 0 2 2h14"}],["path",{d:"M18 22V8a2 2 0 0 0-2-2H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V5=["svg",t,[["path",{d:"M4 9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h4a1 1 0 0 1 1 1v4a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-4a1 1 0 0 1 1-1h4a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-4a1 1 0 0 1-1-1V4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4a1 1 0 0 1-1 1z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D5=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"22",x2:"18",y1:"12",y2:"12"}],["line",{x1:"6",x2:"2",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"6",y2:"2"}],["line",{x1:"12",x2:"12",y1:"22",y2:"18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U5=["svg",t,[["path",{d:"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"}],["path",{d:"M5 21h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F5=["svg",t,[["path",{d:"m21.12 6.4-6.05-4.06a2 2 0 0 0-2.17-.05L2.95 8.41a2 2 0 0 0-.95 1.7v5.82a2 2 0 0 0 .88 1.66l6.05 4.07a2 2 0 0 0 2.17.05l9.95-6.12a2 2 0 0 0 .95-1.7V8.06a2 2 0 0 0-.88-1.66Z"}],["path",{d:"M10 22v-8L2.25 9.15"}],["path",{d:"m10 14 11.77-6.87"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B5=["svg",t,[["path",{d:"m6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8"}],["path",{d:"M5 8h14"}],["path",{d:"M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0"}],["path",{d:"m12 8 1-6h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q5=["svg",t,[["circle",{cx:"12",cy:"12",r:"8"}],["line",{x1:"3",x2:"6",y1:"3",y2:"6"}],["line",{x1:"21",x2:"18",y1:"3",y2:"6"}],["line",{x1:"3",x2:"6",y1:"21",y2:"18"}],["line",{x1:"21",x2:"18",y1:"21",y2:"18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G5=["svg",t,[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3"}],["path",{d:"M3 5v14a9 3 0 0 0 18 0V5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j5=["svg",t,[["path",{d:"M11 11.31c1.17.56 1.54 1.69 3.5 1.69 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"}],["path",{d:"M11.75 18c.35.5 1.45 1 2.75 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"}],["path",{d:"M2 10h4"}],["path",{d:"M2 14h4"}],["path",{d:"M2 18h4"}],["path",{d:"M2 6h4"}],["path",{d:"M7 3a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1L10 4a1 1 0 0 0-1-1z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X5=["svg",t,[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3"}],["path",{d:"M3 12a9 3 0 0 0 5 2.69"}],["path",{d:"M21 9.3V5"}],["path",{d:"M3 5v14a9 3 0 0 0 6.47 2.88"}],["path",{d:"M12 12v4h4"}],["path",{d:"M13 20a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L12 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z5=["svg",t,[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3"}],["path",{d:"M3 5V19A9 3 0 0 0 15 21.84"}],["path",{d:"M21 5V8"}],["path",{d:"M21 12L18 17H22L19 22"}],["path",{d:"M3 12A9 3 0 0 0 14.59 14.87"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $5=["svg",t,[["ellipse",{cx:"12",cy:"5",rx:"9",ry:"3"}],["path",{d:"M3 5V19A9 3 0 0 0 21 19V5"}],["path",{d:"M3 12A9 3 0 0 0 21 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z5=["svg",t,[["path",{d:"M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z"}],["path",{d:"m12 9 6 6"}],["path",{d:"m18 9-6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W5=["svg",t,[["circle",{cx:"12",cy:"4",r:"2"}],["path",{d:"M10.2 3.2C5.5 4 2 8.1 2 13a2 2 0 0 0 4 0v-1a2 2 0 0 1 4 0v4a2 2 0 0 0 4 0v-4a2 2 0 0 1 4 0v1a2 2 0 0 0 4 0c0-4.9-3.5-9-8.2-9.8"}],["path",{d:"M3.2 14.8a9 9 0 0 0 17.6 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J5=["svg",t,[["circle",{cx:"19",cy:"19",r:"2"}],["circle",{cx:"5",cy:"5",r:"2"}],["path",{d:"M6.48 3.66a10 10 0 0 1 13.86 13.86"}],["path",{d:"m6.41 6.41 11.18 11.18"}],["path",{d:"M3.66 6.48a10 10 0 0 0 13.86 13.86"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y5=["svg",t,[["path",{d:"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0z"}],["path",{d:"M8 12h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z0=["svg",t,[["path",{d:"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0Z"}],["path",{d:"M9.2 9.2h.01"}],["path",{d:"m14.5 9.5-5 5"}],["path",{d:"M14.7 14.8h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K5=["svg",t,[["path",{d:"M12 8v8"}],["path",{d:"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0z"}],["path",{d:"M8 12h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q5=["svg",t,[["path",{d:"M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41l-7.59-7.59a2.41 2.41 0 0 0-3.41 0Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t3=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"M12 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e3=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"M15 9h.01"}],["path",{d:"M9 15h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a3=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"M16 8h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M8 16h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s3=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"M16 8h.01"}],["path",{d:"M8 8h.01"}],["path",{d:"M8 16h.01"}],["path",{d:"M16 16h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i3=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"M16 8h.01"}],["path",{d:"M8 8h.01"}],["path",{d:"M8 16h.01"}],["path",{d:"M16 16h.01"}],["path",{d:"M12 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o3=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"M16 8h.01"}],["path",{d:"M16 12h.01"}],["path",{d:"M16 16h.01"}],["path",{d:"M8 8h.01"}],["path",{d:"M8 12h.01"}],["path",{d:"M8 16h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n3=["svg",t,[["rect",{width:"12",height:"12",x:"2",y:"10",rx:"2",ry:"2"}],["path",{d:"m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"}],["path",{d:"M6 18h.01"}],["path",{d:"M10 14h.01"}],["path",{d:"M15 6h.01"}],["path",{d:"M18 9h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r3=["svg",t,[["path",{d:"M12 3v14"}],["path",{d:"M5 10h14"}],["path",{d:"M5 21h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h3=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c3=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M6 12c0-1.7.7-3.2 1.8-4.2"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"M18 12c0 1.7-.7 3.2-1.8 4.2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d3=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["circle",{cx:"12",cy:"12",r:"5"}],["path",{d:"M12 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p3=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l3=["svg",t,[["circle",{cx:"12",cy:"6",r:"1"}],["line",{x1:"5",x2:"19",y1:"12",y2:"12"}],["circle",{cx:"12",cy:"18",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M3=["svg",t,[["path",{d:"M15 2c-1.35 1.5-2.092 3-2.5 4.5L14 8"}],["path",{d:"m17 6-2.891-2.891"}],["path",{d:"M2 15c3.333-3 6.667-3 10-3"}],["path",{d:"m2 2 20 20"}],["path",{d:"m20 9 .891.891"}],["path",{d:"M22 9c-1.5 1.35-3 2.092-4.5 2.5l-1-1"}],["path",{d:"M3.109 14.109 4 15"}],["path",{d:"m6.5 12.5 1 1"}],["path",{d:"m7 18 2.891 2.891"}],["path",{d:"M9 22c1.35-1.5 2.092-3 2.5-4.5L10 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g3=["svg",t,[["path",{d:"m10 16 1.5 1.5"}],["path",{d:"m14 8-1.5-1.5"}],["path",{d:"M15 2c-1.798 1.998-2.518 3.995-2.807 5.993"}],["path",{d:"m16.5 10.5 1 1"}],["path",{d:"m17 6-2.891-2.891"}],["path",{d:"M2 15c6.667-6 13.333 0 20-6"}],["path",{d:"m20 9 .891.891"}],["path",{d:"M3.109 14.109 4 15"}],["path",{d:"m6.5 12.5 1 1"}],["path",{d:"m7 18 2.891 2.891"}],["path",{d:"M9 22c1.798-1.998 2.518-3.995 2.807-5.993"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v3=["svg",t,[["path",{d:"M2 8h20"}],["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["path",{d:"M6 16h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u3=["svg",t,[["path",{d:"M11.25 16.25h1.5L12 17z"}],["path",{d:"M16 14v.5"}],["path",{d:"M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.702 11.702 0 0 0-.493-3.309"}],["path",{d:"M8 14v.5"}],["path",{d:"M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.497 7.497 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m3=["svg",t,[["line",{x1:"12",x2:"12",y1:"2",y2:"22"}],["path",{d:"M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _3=["svg",t,[["path",{d:"M20.5 10a2.5 2.5 0 0 1-2.4-3H18a2.95 2.95 0 0 1-2.6-4.4 10 10 0 1 0 6.3 7.1c-.3.2-.8.3-1.2.3"}],["circle",{cx:"12",cy:"12",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T3=["svg",t,[["path",{d:"M18 20V6a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14"}],["path",{d:"M2 20h20"}],["path",{d:"M14 12v.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y3=["svg",t,[["path",{d:"M13 4h3a2 2 0 0 1 2 2v14"}],["path",{d:"M2 20h3"}],["path",{d:"M13 20h9"}],["path",{d:"M10 12v.01"}],["path",{d:"M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f3=["svg",t,[["circle",{cx:"12.1",cy:"12.1",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E3=["svg",t,[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["polyline",{points:"7 10 12 15 17 10"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x3=["svg",t,[["path",{d:"m12.99 6.74 1.93 3.44"}],["path",{d:"M19.136 12a10 10 0 0 1-14.271 0"}],["path",{d:"m21 21-2.16-3.84"}],["path",{d:"m3 21 8.02-14.26"}],["circle",{cx:"12",cy:"5",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L3=["svg",t,[["path",{d:"M10 11h.01"}],["path",{d:"M14 6h.01"}],["path",{d:"M18 6h.01"}],["path",{d:"M6.5 13.1h.01"}],["path",{d:"M22 5c0 9-4 12-6 12s-6-3-6-12c0-2 2-3 6-3s6 1 6 3"}],["path",{d:"M17.4 9.9c-.8.8-2 .8-2.8 0"}],["path",{d:"M10.1 7.1C9 7.2 7.7 7.7 6 8.6c-3.5 2-4.7 3.9-3.7 5.6 4.5 7.8 9.5 8.4 11.2 7.4.9-.5 1.9-2.1 1.9-4.7"}],["path",{d:"M9.1 16.5c.3-1.1 1.4-1.7 2.4-1.4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S3=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94"}],["path",{d:"M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32"}],["path",{d:"M8.56 2.75c4.37 6 6 9.42 8 17.72"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O3=["svg",t,[["path",{d:"M10 18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a3 3 0 0 1-3-3 1 1 0 0 1 1-1z"}],["path",{d:"M13 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1l-.81 3.242a1 1 0 0 1-.97.758H8"}],["path",{d:"M14 4h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-3"}],["path",{d:"M18 6h4"}],["path",{d:"m5 10-2 8"}],["path",{d:"m7 18 2-8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w3=["svg",t,[["path",{d:"M18.715 13.186C18.29 11.858 17.384 10.607 16 9.5c-2-1.6-3.5-4-4-6.5a10.7 10.7 0 0 1-.884 2.586"}],["path",{d:"m2 2 20 20"}],["path",{d:"M8.795 8.797A11 11 0 0 1 8 9.5C6 11.1 5 13 5 15a7 7 0 0 0 13.222 3.208"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b3=["svg",t,[["path",{d:"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A3=["svg",t,[["path",{d:"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"}],["path",{d:"M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I3=["svg",t,[["path",{d:"m2 2 8 8"}],["path",{d:"m22 2-8 8"}],["ellipse",{cx:"12",cy:"9",rx:"10",ry:"5"}],["path",{d:"M7 13.4v7.9"}],["path",{d:"M12 14v8"}],["path",{d:"M17 13.4v7.9"}],["path",{d:"M2 9v8a10 5 0 0 0 20 0V9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R3=["svg",t,[["path",{d:"M15.4 15.63a7.875 6 135 1 1 6.23-6.23 4.5 3.43 135 0 0-6.23 6.23"}],["path",{d:"m8.29 12.71-2.6 2.6a2.5 2.5 0 1 0-1.65 4.65A2.5 2.5 0 1 0 8.7 18.3l2.59-2.59"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C3=["svg",t,[["path",{d:"M14.4 14.4 9.6 9.6"}],["path",{d:"M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z"}],["path",{d:"m21.5 21.5-1.4-1.4"}],["path",{d:"M3.9 3.9 2.5 2.5"}],["path",{d:"M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k3=["svg",t,[["path",{d:"M6 18.5a3.5 3.5 0 1 0 7 0c0-1.57.92-2.52 2.04-3.46"}],["path",{d:"M6 8.5c0-.75.13-1.47.36-2.14"}],["path",{d:"M8.8 3.15A6.5 6.5 0 0 1 19 8.5c0 1.63-.44 2.81-1.09 3.76"}],["path",{d:"M12.5 6A2.5 2.5 0 0 1 15 8.5M10 13a2 2 0 0 0 1.82-1.18"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H3=["svg",t,[["path",{d:"M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"}],["path",{d:"M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P3=["svg",t,[["path",{d:"M7 3.34V5a3 3 0 0 0 3 3"}],["path",{d:"M11 21.95V18a2 2 0 0 0-2-2 2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05"}],["path",{d:"M21.54 15H17a2 2 0 0 0-2 2v4.54"}],["path",{d:"M12 2a10 10 0 1 0 9.54 13"}],["path",{d:"M20 6V4a2 2 0 1 0-4 0v2"}],["rect",{width:"8",height:"5",x:"14",y:"6",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $0=["svg",t,[["path",{d:"M21.54 15H17a2 2 0 0 0-2 2v4.54"}],["path",{d:"M7 3.34V5a3 3 0 0 0 3 3a2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17"}],["path",{d:"M11 21.95V18a2 2 0 0 0-2-2a2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N3=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 2a7 7 0 1 0 10 10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V3=["svg",t,[["circle",{cx:"11.5",cy:"12.5",r:"3.5"}],["path",{d:"M3 8c0-3.5 2.5-6 6.5-6 5 0 4.83 3 7.5 5s5 2 5 6c0 4.5-2.5 6.5-7 6.5-2.5 0-2.5 2.5-6 2.5s-7-2-7-5.5c0-3 1.5-3 1.5-5C3.5 10 3 9 3 8Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D3=["svg",t,[["path",{d:"M6.399 6.399C5.362 8.157 4.65 10.189 4.5 12c-.37 4.43 1.27 9.95 7.5 10 3.256-.026 5.259-1.547 6.375-3.625"}],["path",{d:"M19.532 13.875A14.07 14.07 0 0 0 19.5 12c-.36-4.34-3.95-9.96-7.5-10-1.04.012-2.082.502-3.046 1.297"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U3=["svg",t,[["path",{d:"M12 22c6.23-.05 7.87-5.57 7.5-10-.36-4.34-3.95-9.96-7.5-10-3.55.04-7.14 5.66-7.5 10-.37 4.43 1.27 9.95 7.5 10z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z0=["svg",t,[["circle",{cx:"12",cy:"12",r:"1"}],["circle",{cx:"12",cy:"5",r:"1"}],["circle",{cx:"12",cy:"19",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W0=["svg",t,[["circle",{cx:"12",cy:"12",r:"1"}],["circle",{cx:"19",cy:"12",r:"1"}],["circle",{cx:"5",cy:"12",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F3=["svg",t,[["path",{d:"M5 15a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0"}],["path",{d:"M5 9a6.5 6.5 0 0 1 7 0 6.5 6.5 0 0 0 7 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B3=["svg",t,[["line",{x1:"5",x2:"19",y1:"9",y2:"9"}],["line",{x1:"5",x2:"19",y1:"15",y2:"15"}],["line",{x1:"19",x2:"5",y1:"5",y2:"19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q3=["svg",t,[["line",{x1:"5",x2:"19",y1:"9",y2:"9"}],["line",{x1:"5",x2:"19",y1:"15",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G3=["svg",t,[["path",{d:"m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"}],["path",{d:"M22 21H7"}],["path",{d:"m5 11 9 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j3=["svg",t,[["path",{d:"m15 20 3-3h2a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2l3 3z"}],["path",{d:"M6 8v1"}],["path",{d:"M10 8v1"}],["path",{d:"M14 8v1"}],["path",{d:"M18 8v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X3=["svg",t,[["path",{d:"M4 10h12"}],["path",{d:"M4 14h9"}],["path",{d:"M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z3=["svg",t,[["path",{d:"m21 21-6-6m6 6v-4.8m0 4.8h-4.8"}],["path",{d:"M3 16.2V21m0 0h4.8M3 21l6-6"}],["path",{d:"M21 7.8V3m0 0h-4.8M21 3l-6 6"}],["path",{d:"M3 7.8V3m0 0h4.8M3 3l6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $3=["svg",t,[["path",{d:"M15 3h6v6"}],["path",{d:"M10 14 21 3"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z3=["svg",t,[["path",{d:"m15 18-.722-3.25"}],["path",{d:"M2 8a10.645 10.645 0 0 0 20 0"}],["path",{d:"m20 15-1.726-2.05"}],["path",{d:"m4 15 1.726-2.05"}],["path",{d:"m9 18 .722-3.25"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W3=["svg",t,[["path",{d:"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"}],["path",{d:"M14.084 14.158a3 3 0 0 1-4.242-4.242"}],["path",{d:"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J3=["svg",t,[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{cx:"12",cy:"12",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y3=["svg",t,[["path",{d:"M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K3=["svg",t,[["path",{d:"M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"M17 18h1"}],["path",{d:"M12 18h1"}],["path",{d:"M7 18h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q3=["svg",t,[["path",{d:"M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z"}],["path",{d:"M12 12v.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tM=["svg",t,[["polygon",{points:"13 19 22 12 13 5 13 19"}],["polygon",{points:"2 19 11 12 2 5 2 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eM=["svg",t,[["path",{d:"M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1z"}],["path",{d:"M16 8 2 22"}],["path",{d:"M17.5 15H9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aM=["svg",t,[["path",{d:"M4 3 2 5v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"}],["path",{d:"M6 8h4"}],["path",{d:"M6 18h4"}],["path",{d:"m12 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"}],["path",{d:"M14 8h4"}],["path",{d:"M14 18h4"}],["path",{d:"m20 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sM=["svg",t,[["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"M12 2v4"}],["path",{d:"m6.8 15-3.5 2"}],["path",{d:"m20.7 7-3.5 2"}],["path",{d:"M6.8 9 3.3 7"}],["path",{d:"m20.7 17-3.5-2"}],["path",{d:"m9 22 3-8 3 8"}],["path",{d:"M8 22h8"}],["path",{d:"M18 18.7a9 9 0 1 0-12 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iM=["svg",t,[["path",{d:"M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z"}],["path",{d:"M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z"}],["path",{d:"M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z"}],["path",{d:"M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z"}],["path",{d:"M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oM=["svg",t,[["path",{d:"M10 12v-1"}],["path",{d:"M10 18v-2"}],["path",{d:"M10 7V6"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M15.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v16a2 2 0 0 0 .274 1.01"}],["circle",{cx:"10",cy:"20",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nM=["svg",t,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v2"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["circle",{cx:"3",cy:"17",r:"1"}],["path",{d:"M2 17v-3a4 4 0 0 1 8 0v3"}],["circle",{cx:"9",cy:"17",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rM=["svg",t,[["path",{d:"M17.5 22h.5a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M2 19a2 2 0 1 1 4 0v1a2 2 0 1 1-4 0v-4a6 6 0 0 1 12 0v4a2 2 0 1 1-4 0v-1a2 2 0 1 1 4 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J0=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m8 18 4-4"}],["path",{d:"M8 10v8h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m14 12.5 1 5.5-3-1-3 1 1-5.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cM=["svg",t,[["path",{d:"M12 22h6a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M5 17a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"}],["path",{d:"M7 16.5 8 22l-3-1-3 1 1-5.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dM=["svg",t,[["path",{d:"M14.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M3 13.1a2 2 0 0 0-1 1.76v3.24a2 2 0 0 0 .97 1.78L6 21.7a2 2 0 0 0 2.03.01L11 19.9a2 2 0 0 0 1-1.76V14.9a2 2 0 0 0-.97-1.78L8 11.3a2 2 0 0 0-2.03-.01Z"}],["path",{d:"M7 17v5"}],["path",{d:"M11.7 14.2 7 17l-4.7-2.8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y0=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M8 18v-2"}],["path",{d:"M12 18v-4"}],["path",{d:"M16 18v-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K0=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M8 18v-1"}],["path",{d:"M12 18v-6"}],["path",{d:"M16 18v-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q0=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m16 13-3.5 3.5-2-2L8 17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ts=["svg",t,[["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M16 22h2a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3.5"}],["path",{d:"M4.017 11.512a6 6 0 1 0 8.466 8.475"}],["path",{d:"M9 16a1 1 0 0 1-1-1v-4c0-.552.45-1.008.995-.917a6 6 0 0 1 4.922 4.922c.091.544-.365.995-.917.995z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pM=["svg",t,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m3 15 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m9 15 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const MM=["svg",t,[["path",{d:"M16 22h2a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["circle",{cx:"8",cy:"16",r:"6"}],["path",{d:"M9.5 17.5 8 16.25V14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gM=["svg",t,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m5 12-3 3 3 3"}],["path",{d:"m9 18 3-3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vM=["svg",t,[["path",{d:"M10 12.5 8 15l2 2.5"}],["path",{d:"m14 12.5 2 2.5-2 2.5"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const es=["svg",t,[["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m3.2 12.9-.9-.4"}],["path",{d:"m3.2 15.1-.9.4"}],["path",{d:"M4.677 21.5a2 2 0 0 0 1.313.5H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v2.5"}],["path",{d:"m4.9 11.2-.4-.9"}],["path",{d:"m4.9 16.8-.4.9"}],["path",{d:"m7.5 10.3-.4.9"}],["path",{d:"m7.5 17.7-.4-.9"}],["path",{d:"m9.7 12.5-.9.4"}],["path",{d:"m9.7 15.5-.9-.4"}],["circle",{cx:"6",cy:"14",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M9 10h6"}],["path",{d:"M12 13V7"}],["path",{d:"M9 17h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mM=["svg",t,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["rect",{width:"4",height:"6",x:"2",y:"12",rx:"2"}],["path",{d:"M10 12h2v6"}],["path",{d:"M10 18h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _M=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M12 18v-6"}],["path",{d:"m9 15 3 3 3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const TM=["svg",t,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v2"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M10.29 10.7a2.43 2.43 0 0 0-2.66-.52c-.29.12-.56.3-.78.53l-.35.34-.35-.34a2.43 2.43 0 0 0-2.65-.53c-.3.12-.56.3-.79.53-.95.94-1 2.53.2 3.74L6.5 18l3.6-3.55c1.2-1.21 1.14-2.8.19-3.74Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["circle",{cx:"10",cy:"12",r:"2"}],["path",{d:"m20 17-1.296-1.296a2.41 2.41 0 0 0-3.408 0L9 22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fM=["svg",t,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M2 15h10"}],["path",{d:"m9 18 3-3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const EM=["svg",t,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M4 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1"}],["path",{d:"M8 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1"}],["path",{d:"M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const LM=["svg",t,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v6"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["circle",{cx:"4",cy:"16",r:"2"}],["path",{d:"m10 10-4.5 4.5"}],["path",{d:"m9 11 1 1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const SM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["circle",{cx:"10",cy:"16",r:"2"}],["path",{d:"m16 10-4.5 4.5"}],["path",{d:"m15 11 1 1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OM=["svg",t,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v1"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["rect",{width:"8",height:"5",x:"2",y:"13",rx:"1"}],["path",{d:"M8 13v-2a2 2 0 1 0-4 0v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["rect",{width:"8",height:"6",x:"8",y:"12",rx:"1"}],["path",{d:"M10 12v-2a2 2 0 1 1 4 0v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bM=["svg",t,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M3 15h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M9 15h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const IM=["svg",t,[["path",{d:"M10.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v8.4"}],["path",{d:"M8 18v-7.7L16 9v7"}],["circle",{cx:"14",cy:"16",r:"2"}],["circle",{cx:"6",cy:"18",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const RM=["svg",t,[["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M4 7V4a2 2 0 0 1 2-2 2 2 0 0 0-2 2"}],["path",{d:"M4.063 20.999a2 2 0 0 0 2 1L18 22a2 2 0 0 0 2-2V7l-5-5H6"}],["path",{d:"m5 11-3 3"}],["path",{d:"m5 17-3-3h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const as=["svg",t,[["path",{d:"m18 5-2.414-2.414A2 2 0 0 0 14.172 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2"}],["path",{d:"M21.378 12.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}],["path",{d:"M8 18h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ss=["svg",t,[["path",{d:"M12.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v9.5"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M13.378 15.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const CM=["svg",t,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M3 15h6"}],["path",{d:"M6 12v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M9 15h6"}],["path",{d:"M12 18v-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const HM=["svg",t,[["path",{d:"M12 17h.01"}],["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"}],["path",{d:"M9.1 9a3 3 0 0 1 5.82 1c0 2-3 3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const PM=["svg",t,[["path",{d:"M20 10V7l-5-5H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M16 14a2 2 0 0 0-2 2"}],["path",{d:"M20 14a2 2 0 0 1 2 2"}],["path",{d:"M20 22a2 2 0 0 0 2-2"}],["path",{d:"M16 22a2 2 0 0 1-2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const NM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["circle",{cx:"11.5",cy:"14.5",r:"2.5"}],["path",{d:"M13.3 16.3 15 18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const VM=["svg",t,[["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M4.268 21a2 2 0 0 0 1.727 1H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3"}],["path",{d:"m9 18-1.5-1.5"}],["circle",{cx:"5",cy:"14",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M8 12h8"}],["path",{d:"M10 11v2"}],["path",{d:"M8 17h8"}],["path",{d:"M14 16v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M8 13h2"}],["path",{d:"M14 13h2"}],["path",{d:"M8 17h2"}],["path",{d:"M14 17h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const FM=["svg",t,[["path",{d:"M21 7h-3a2 2 0 0 1-2-2V2"}],["path",{d:"M21 6v6.5c0 .8-.7 1.5-1.5 1.5h-7c-.8 0-1.5-.7-1.5-1.5v-9c0-.8.7-1.5 1.5-1.5H17Z"}],["path",{d:"M7 8v8.8c0 .3.2.6.4.8.2.2.5.4.8.4H15"}],["path",{d:"M3 12v8.8c0 .3.2.6.4.8.2.2.5.4.8.4H11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const BM=["svg",t,[["path",{d:"m10 18 3-3-3-3"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M4 11V4a2 2 0 0 1 2-2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m8 16 2-2-2-2"}],["path",{d:"M12 18h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const GM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M10 9H8"}],["path",{d:"M16 13H8"}],["path",{d:"M16 17H8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jM=["svg",t,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M2 13v-1h6v1"}],["path",{d:"M5 12v6"}],["path",{d:"M4 18h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const XM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M9 13v-1h6v1"}],["path",{d:"M12 12v6"}],["path",{d:"M11 18h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M12 12v6"}],["path",{d:"m15 15-3-3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $M=["svg",t,[["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M15 18a3 3 0 1 0-6 0"}],["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"}],["circle",{cx:"12",cy:"13",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ZM=["svg",t,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["rect",{width:"8",height:"6",x:"2",y:"12",rx:"1"}],["path",{d:"m10 15.5 4 2.5v-6l-4 2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const WM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m10 11 5 3-5 3v-6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const JM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M8 15h.01"}],["path",{d:"M11.5 13.5a2.5 2.5 0 0 1 0 3"}],["path",{d:"M15 12a5 5 0 0 1 0 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const YM=["svg",t,[["path",{d:"M11 11a5 5 0 0 1 0 6"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"M4 6.765V4a2 2 0 0 1 2-2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-.93-.23"}],["path",{d:"M7 10.51a.5.5 0 0 0-.826-.38l-1.893 1.628A1 1 0 0 1 3.63 12H2.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h1.129a1 1 0 0 1 .652.242l1.893 1.63a.5.5 0 0 0 .826-.38z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const KM=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M12 9v4"}],["path",{d:"M12 17h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const QM=["svg",t,[["path",{d:"M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m8 12.5-5 5"}],["path",{d:"m3 12.5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t6=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}],["path",{d:"m14.5 12.5-5 5"}],["path",{d:"m9.5 12.5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e6=["svg",t,[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a6=["svg",t,[["path",{d:"M20 7h-3a2 2 0 0 1-2-2V2"}],["path",{d:"M9 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l4 4v10a2 2 0 0 1-2 2Z"}],["path",{d:"M3 7.6v12.8A1.6 1.6 0 0 0 4.6 22h9.8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s6=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 3v18"}],["path",{d:"M3 7.5h4"}],["path",{d:"M3 12h18"}],["path",{d:"M3 16.5h4"}],["path",{d:"M17 3v18"}],["path",{d:"M17 7.5h4"}],["path",{d:"M17 16.5h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i6=["svg",t,[["path",{d:"M13.013 3H2l8 9.46V19l4 2v-8.54l.9-1.055"}],["path",{d:"m22 3-5 5"}],["path",{d:"m17 3 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o6=["svg",t,[["polygon",{points:"22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n6=["svg",t,[["path",{d:"M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"}],["path",{d:"M14 13.12c0 2.38 0 6.38-1 8.88"}],["path",{d:"M17.29 21.02c.12-.6.43-2.3.5-3.02"}],["path",{d:"M2 12a10 10 0 0 1 18-6"}],["path",{d:"M2 16h.01"}],["path",{d:"M21.8 16c.2-2 .131-5.354 0-6"}],["path",{d:"M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"}],["path",{d:"M8.65 22c.21-.66.45-1.32.57-2"}],["path",{d:"M9 6.8a6 6 0 0 1 9 5.2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r6=["svg",t,[["path",{d:"M15 6.5V3a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v3.5"}],["path",{d:"M9 18h8"}],["path",{d:"M18 3h-3"}],["path",{d:"M11 3a6 6 0 0 0-6 6v11"}],["path",{d:"M5 13h4"}],["path",{d:"M17 10a4 4 0 0 0-8 0v10a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h6=["svg",t,[["path",{d:"M18 12.47v.03m0-.5v.47m-.475 5.056A6.744 6.744 0 0 1 15 18c-3.56 0-7.56-2.53-8.5-6 .348-1.28 1.114-2.433 2.121-3.38m3.444-2.088A8.802 8.802 0 0 1 15 6c3.56 0 6.06 2.54 7 6-.309 1.14-.786 2.177-1.413 3.058"}],["path",{d:"M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33m7.48-4.372A9.77 9.77 0 0 1 16 6.07m0 11.86a9.77 9.77 0 0 1-1.728-3.618"}],["path",{d:"m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98M8.53 3h5.27a2 2 0 0 1 1.98 1.67l.23 1.4M2 2l20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c6=["svg",t,[["path",{d:"M2 16s9-15 20-4C11 23 2 8 2 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d6=["svg",t,[["path",{d:"M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"}],["path",{d:"M18 12v.5"}],["path",{d:"M16 17.93a9.77 9.77 0 0 1 0-11.86"}],["path",{d:"M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"}],["path",{d:"M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4"}],["path",{d:"m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p6=["svg",t,[["path",{d:"M8 2c3 0 5 2 8 2s4-1 4-1v11"}],["path",{d:"M4 22V4"}],["path",{d:"M4 15s1-1 4-1 5 2 8 2"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l6=["svg",t,[["path",{d:"M17 22V2L7 7l10 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M6=["svg",t,[["path",{d:"M7 22V2l10 5-10 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g6=["svg",t,[["path",{d:"M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"}],["line",{x1:"4",x2:"4",y1:"22",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v6=["svg",t,[["path",{d:"M12 2c1 3 2.5 3.5 3.5 4.5A5 5 0 0 1 17 10a5 5 0 1 1-10 0c0-.3 0-.6.1-.9a2 2 0 1 0 3.3-2C8 4.5 11 2 12 2Z"}],["path",{d:"m5 22 14-4"}],["path",{d:"m5 18 14 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u6=["svg",t,[["path",{d:"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m6=["svg",t,[["path",{d:"M16 16v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4"}],["path",{d:"M7 2h11v4c0 2-2 2-2 4v1"}],["line",{x1:"11",x2:"18",y1:"6",y2:"6"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _6=["svg",t,[["path",{d:"M18 6c0 2-2 2-2 4v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4V2h12z"}],["line",{x1:"6",x2:"18",y1:"6",y2:"6"}],["line",{x1:"12",x2:"12",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T6=["svg",t,[["path",{d:"M10 2v2.343"}],["path",{d:"M14 2v6.343"}],["path",{d:"m2 2 20 20"}],["path",{d:"M20 20a2 2 0 0 1-2 2H6a2 2 0 0 1-1.755-2.96l5.227-9.563"}],["path",{d:"M6.453 15H15"}],["path",{d:"M8.5 2h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y6=["svg",t,[["path",{d:"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"}],["path",{d:"M6.453 15h11.094"}],["path",{d:"M8.5 2h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f6=["svg",t,[["path",{d:"M10 2v6.292a7 7 0 1 0 4 0V2"}],["path",{d:"M5 15h14"}],["path",{d:"M8.5 2h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E6=["svg",t,[["path",{d:"m3 7 5 5-5 5V7"}],["path",{d:"m21 7-5 5 5 5V7"}],["path",{d:"M12 20v2"}],["path",{d:"M12 14v2"}],["path",{d:"M12 8v2"}],["path",{d:"M12 2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x6=["svg",t,[["path",{d:"M8 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h3"}],["path",{d:"M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3"}],["path",{d:"M12 20v2"}],["path",{d:"M12 14v2"}],["path",{d:"M12 8v2"}],["path",{d:"M12 2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L6=["svg",t,[["path",{d:"m17 3-5 5-5-5h10"}],["path",{d:"m17 21-5-5-5 5h10"}],["path",{d:"M4 12H2"}],["path",{d:"M10 12H8"}],["path",{d:"M16 12h-2"}],["path",{d:"M22 12h-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S6=["svg",t,[["path",{d:"M21 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 16v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3"}],["path",{d:"M4 12H2"}],["path",{d:"M10 12H8"}],["path",{d:"M16 12h-2"}],["path",{d:"M22 12h-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O6=["svg",t,[["path",{d:"M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"}],["circle",{cx:"12",cy:"8",r:"2"}],["path",{d:"M12 10v12"}],["path",{d:"M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z"}],["path",{d:"M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w6=["svg",t,[["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"M12 16.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 1 1 4.5 4.5 4.5 4.5 0 1 1-4.5 4.5"}],["path",{d:"M12 7.5V9"}],["path",{d:"M7.5 12H9"}],["path",{d:"M16.5 12H15"}],["path",{d:"M12 16.5V15"}],["path",{d:"m8 8 1.88 1.88"}],["path",{d:"M14.12 9.88 16 8"}],["path",{d:"m8 16 1.88-1.88"}],["path",{d:"M14.12 14.12 16 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b6=["svg",t,[["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A6=["svg",t,[["path",{d:"M2 12h6"}],["path",{d:"M22 12h-6"}],["path",{d:"M12 2v2"}],["path",{d:"M12 8v2"}],["path",{d:"M12 14v2"}],["path",{d:"M12 20v2"}],["path",{d:"m19 9-3 3 3 3"}],["path",{d:"m5 15 3-3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I6=["svg",t,[["path",{d:"M12 22v-6"}],["path",{d:"M12 8V2"}],["path",{d:"M4 12H2"}],["path",{d:"M10 12H8"}],["path",{d:"M16 12h-2"}],["path",{d:"M22 12h-2"}],["path",{d:"m15 19-3-3-3 3"}],["path",{d:"m15 5-3 3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R6=["svg",t,[["circle",{cx:"15",cy:"19",r:"2"}],["path",{d:"M20.9 19.8A2 2 0 0 0 22 18V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h5.1"}],["path",{d:"M15 11v-1"}],["path",{d:"M15 17v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C6=["svg",t,[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],["path",{d:"m9 13 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k6=["svg",t,[["circle",{cx:"16",cy:"16",r:"6"}],["path",{d:"M7 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2"}],["path",{d:"M16 14v2l1 1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H6=["svg",t,[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],["path",{d:"M2 10h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P6=["svg",t,[["path",{d:"M10 10.5 8 13l2 2.5"}],["path",{d:"m14 10.5 2 2.5-2 2.5"}],["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const is=["svg",t,[["circle",{cx:"18",cy:"18",r:"3"}],["path",{d:"M10.3 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v3.3"}],["path",{d:"m21.7 19.4-.9-.3"}],["path",{d:"m15.2 16.9-.9-.3"}],["path",{d:"m16.6 21.7.3-.9"}],["path",{d:"m19.1 15.2.3-.9"}],["path",{d:"m19.6 21.7-.4-1"}],["path",{d:"m16.8 15.3-.4-1"}],["path",{d:"m14.3 19.6 1-.4"}],["path",{d:"m20.7 16.8 1-.4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N6=["svg",t,[["path",{d:"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"}],["circle",{cx:"12",cy:"13",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V6=["svg",t,[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],["path",{d:"M12 10v6"}],["path",{d:"m15 13-3 3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D6=["svg",t,[["path",{d:"M9 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v5"}],["circle",{cx:"13",cy:"12",r:"2"}],["path",{d:"M18 19c-2.8 0-5-2.2-5-5v8"}],["circle",{cx:"20",cy:"19",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U6=["svg",t,[["circle",{cx:"12",cy:"13",r:"2"}],["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],["path",{d:"M14 13h3"}],["path",{d:"M7 13h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F6=["svg",t,[["path",{d:"M11 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v1.5"}],["path",{d:"M13.9 17.45c-1.2-1.2-1.14-2.8-.2-3.73a2.43 2.43 0 0 1 3.44 0l.36.34.34-.34a2.43 2.43 0 0 1 3.45-.01c.95.95 1 2.53-.2 3.74L17.5 21Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B6=["svg",t,[["path",{d:"M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1"}],["path",{d:"M2 13h10"}],["path",{d:"m9 16 3-3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q6=["svg",t,[["path",{d:"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"}],["path",{d:"M8 10v4"}],["path",{d:"M12 10v2"}],["path",{d:"M16 10v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G6=["svg",t,[["circle",{cx:"16",cy:"20",r:"2"}],["path",{d:"M10 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v2"}],["path",{d:"m22 14-4.5 4.5"}],["path",{d:"m21 15 1 1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j6=["svg",t,[["rect",{width:"8",height:"5",x:"14",y:"17",rx:"1"}],["path",{d:"M10 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v2.5"}],["path",{d:"M20 17v-2a2 2 0 1 0-4 0v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X6=["svg",t,[["path",{d:"M9 13h6"}],["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z6=["svg",t,[["path",{d:"m6 14 1.45-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.55 6a2 2 0 0 1-1.94 1.5H4a2 2 0 0 1-2-2V5c0-1.1.9-2 2-2h3.93a2 2 0 0 1 1.66.9l.82 1.2a2 2 0 0 0 1.66.9H18a2 2 0 0 1 2 2v2"}],["circle",{cx:"14",cy:"15",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $6=["svg",t,[["path",{d:"m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z6=["svg",t,[["path",{d:"M2 7.5V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-1.5"}],["path",{d:"M2 13h10"}],["path",{d:"m5 10-3 3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const os=["svg",t,[["path",{d:"M2 11.5V5a2 2 0 0 1 2-2h3.9c.7 0 1.3.3 1.7.9l.8 1.2c.4.6 1 .9 1.7.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9.5"}],["path",{d:"M11.378 13.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W6=["svg",t,[["path",{d:"M12 10v6"}],["path",{d:"M9 13h6"}],["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J6=["svg",t,[["path",{d:"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"}],["circle",{cx:"12",cy:"13",r:"2"}],["path",{d:"M12 15v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y6=["svg",t,[["circle",{cx:"11.5",cy:"12.5",r:"2.5"}],["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],["path",{d:"M13.3 14.3 15 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K6=["svg",t,[["path",{d:"M10.7 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v4.1"}],["path",{d:"m21 21-1.9-1.9"}],["circle",{cx:"17",cy:"17",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q6=["svg",t,[["path",{d:"M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h7"}],["path",{d:"m8 16 3-3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tg=["svg",t,[["path",{d:"M9 20H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v.5"}],["path",{d:"M12 10v4h4"}],["path",{d:"m12 14 1.535-1.605a5 5 0 0 1 8 1.5"}],["path",{d:"M22 22v-4h-4"}],["path",{d:"m22 18-1.535 1.605a5 5 0 0 1-8-1.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eg=["svg",t,[["path",{d:"M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z"}],["path",{d:"M20 21a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z"}],["path",{d:"M3 5a2 2 0 0 0 2 2h3"}],["path",{d:"M3 3v13a2 2 0 0 0 2 2h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ag=["svg",t,[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],["path",{d:"M12 10v6"}],["path",{d:"m9 13 3-3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sg=["svg",t,[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}],["path",{d:"m9.5 10.5 5 5"}],["path",{d:"m14.5 10.5-5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ig=["svg",t,[["path",{d:"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const og=["svg",t,[["path",{d:"M20 17a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3.9a2 2 0 0 1-1.69-.9l-.81-1.2a2 2 0 0 0-1.67-.9H8a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2Z"}],["path",{d:"M2 8v11a2 2 0 0 0 2 2h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ng=["svg",t,[["path",{d:"M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"}],["path",{d:"M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"}],["path",{d:"M16 17h4"}],["path",{d:"M4 13h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rg=["svg",t,[["path",{d:"M12 12H5a2 2 0 0 0-2 2v5"}],["circle",{cx:"13",cy:"19",r:"2"}],["circle",{cx:"5",cy:"19",r:"2"}],["path",{d:"M8 19h3m5-17v17h6M6 12V7c0-1.1.9-2 2-2h3l5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hg=["svg",t,[["polyline",{points:"15 17 20 12 15 7"}],["path",{d:"M4 18v-2a4 4 0 0 1 4-4h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cg=["svg",t,[["line",{x1:"22",x2:"2",y1:"6",y2:"6"}],["line",{x1:"22",x2:"2",y1:"18",y2:"18"}],["line",{x1:"6",x2:"6",y1:"2",y2:"22"}],["line",{x1:"18",x2:"18",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dg=["svg",t,[["path",{d:"M5 16V9h14V2H5l14 14h-7m-7 0 7 7v-7m-7 0h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pg=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M16 16s-1.5-2-4-2-4 2-4 2"}],["line",{x1:"9",x2:"9.01",y1:"9",y2:"9"}],["line",{x1:"15",x2:"15.01",y1:"9",y2:"9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lg=["svg",t,[["line",{x1:"3",x2:"15",y1:"22",y2:"22"}],["line",{x1:"4",x2:"14",y1:"9",y2:"9"}],["path",{d:"M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"}],["path",{d:"M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mg=["svg",t,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["rect",{width:"10",height:"8",x:"7",y:"8",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gg=["svg",t,[["path",{d:"M2 7v10"}],["path",{d:"M6 5v14"}],["rect",{width:"12",height:"18",x:"10",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vg=["svg",t,[["path",{d:"M2 3v18"}],["rect",{width:"12",height:"18",x:"6",y:"3",rx:"2"}],["path",{d:"M22 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ug=["svg",t,[["rect",{width:"18",height:"14",x:"3",y:"3",rx:"2"}],["path",{d:"M4 21h1"}],["path",{d:"M9 21h1"}],["path",{d:"M14 21h1"}],["path",{d:"M19 21h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mg=["svg",t,[["path",{d:"M7 2h10"}],["path",{d:"M5 6h14"}],["rect",{width:"18",height:"12",x:"3",y:"10",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _g=["svg",t,[["path",{d:"M3 2h18"}],["rect",{width:"18",height:"12",x:"3",y:"6",rx:"2"}],["path",{d:"M3 22h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tg=["svg",t,[["line",{x1:"6",x2:"10",y1:"11",y2:"11"}],["line",{x1:"8",x2:"8",y1:"9",y2:"13"}],["line",{x1:"15",x2:"15.01",y1:"12",y2:"12"}],["line",{x1:"18",x2:"18.01",y1:"10",y2:"10"}],["path",{d:"M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yg=["svg",t,[["line",{x1:"6",x2:"10",y1:"12",y2:"12"}],["line",{x1:"8",x2:"8",y1:"10",y2:"14"}],["line",{x1:"15",x2:"15.01",y1:"13",y2:"13"}],["line",{x1:"18",x2:"18.01",y1:"11",y2:"11"}],["rect",{width:"20",height:"12",x:"2",y:"6",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fg=["svg",t,[["path",{d:"m12 14 4-4"}],["path",{d:"M3.34 19a10 10 0 1 1 17.32 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Eg=["svg",t,[["path",{d:"m14.5 12.5-8 8a2.119 2.119 0 1 1-3-3l8-8"}],["path",{d:"m16 16 6-6"}],["path",{d:"m8 8 6-6"}],["path",{d:"m9 7 8 8"}],["path",{d:"m21 11-8-8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xg=["svg",t,[["path",{d:"M6 3h12l4 6-10 13L2 9Z"}],["path",{d:"M11 3 8 9l4 13 4-13-3-6"}],["path",{d:"M2 9h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lg=["svg",t,[["path",{d:"M9 10h.01"}],["path",{d:"M15 10h.01"}],["path",{d:"M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sg=["svg",t,[["rect",{x:"3",y:"8",width:"18",height:"4",rx:"1"}],["path",{d:"M12 8v13"}],["path",{d:"M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"}],["path",{d:"M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Og=["svg",t,[["path",{d:"M6 3v12"}],["path",{d:"M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"}],["path",{d:"M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"}],["path",{d:"M15 6a9 9 0 0 0-9 9"}],["path",{d:"M18 15v6"}],["path",{d:"M21 18h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wg=["svg",t,[["line",{x1:"6",x2:"6",y1:"3",y2:"15"}],["circle",{cx:"18",cy:"6",r:"3"}],["circle",{cx:"6",cy:"18",r:"3"}],["path",{d:"M18 9a9 9 0 0 1-9 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ns=["svg",t,[["circle",{cx:"12",cy:"12",r:"3"}],["line",{x1:"3",x2:"9",y1:"12",y2:"12"}],["line",{x1:"15",x2:"21",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bg=["svg",t,[["path",{d:"M12 3v6"}],["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"M12 15v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ag=["svg",t,[["circle",{cx:"5",cy:"6",r:"3"}],["path",{d:"M12 6h5a2 2 0 0 1 2 2v7"}],["path",{d:"m15 9-3-3 3-3"}],["circle",{cx:"19",cy:"18",r:"3"}],["path",{d:"M12 18H7a2 2 0 0 1-2-2V9"}],["path",{d:"m9 15 3 3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ig=["svg",t,[["circle",{cx:"18",cy:"18",r:"3"}],["circle",{cx:"6",cy:"6",r:"3"}],["path",{d:"M13 6h3a2 2 0 0 1 2 2v7"}],["path",{d:"M11 18H8a2 2 0 0 1-2-2V9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rg=["svg",t,[["circle",{cx:"12",cy:"18",r:"3"}],["circle",{cx:"6",cy:"6",r:"3"}],["circle",{cx:"18",cy:"6",r:"3"}],["path",{d:"M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9"}],["path",{d:"M12 12v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cg=["svg",t,[["circle",{cx:"5",cy:"6",r:"3"}],["path",{d:"M5 9v6"}],["circle",{cx:"5",cy:"18",r:"3"}],["path",{d:"M12 3v18"}],["circle",{cx:"19",cy:"6",r:"3"}],["path",{d:"M16 15.7A9 9 0 0 0 19 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kg=["svg",t,[["circle",{cx:"18",cy:"18",r:"3"}],["circle",{cx:"6",cy:"6",r:"3"}],["path",{d:"M6 21V9a9 9 0 0 0 9 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hg=["svg",t,[["circle",{cx:"5",cy:"6",r:"3"}],["path",{d:"M5 9v12"}],["circle",{cx:"19",cy:"18",r:"3"}],["path",{d:"m15 9-3-3 3-3"}],["path",{d:"M12 6h5a2 2 0 0 1 2 2v7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pg=["svg",t,[["circle",{cx:"6",cy:"6",r:"3"}],["path",{d:"M6 9v12"}],["path",{d:"m21 3-6 6"}],["path",{d:"m21 9-6-6"}],["path",{d:"M18 11.5V15"}],["circle",{cx:"18",cy:"18",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ng=["svg",t,[["circle",{cx:"5",cy:"6",r:"3"}],["path",{d:"M5 9v12"}],["path",{d:"m15 9-3-3 3-3"}],["path",{d:"M12 6h5a2 2 0 0 1 2 2v3"}],["path",{d:"M19 15v6"}],["path",{d:"M22 18h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vg=["svg",t,[["circle",{cx:"6",cy:"6",r:"3"}],["path",{d:"M6 9v12"}],["path",{d:"M13 6h3a2 2 0 0 1 2 2v3"}],["path",{d:"M18 15v6"}],["path",{d:"M21 18h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dg=["svg",t,[["circle",{cx:"18",cy:"18",r:"3"}],["circle",{cx:"6",cy:"6",r:"3"}],["path",{d:"M18 6V5"}],["path",{d:"M18 11v-1"}],["line",{x1:"6",x2:"6",y1:"9",y2:"21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ug=["svg",t,[["circle",{cx:"18",cy:"18",r:"3"}],["circle",{cx:"6",cy:"6",r:"3"}],["path",{d:"M13 6h3a2 2 0 0 1 2 2v7"}],["line",{x1:"6",x2:"6",y1:"9",y2:"21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fg=["svg",t,[["path",{d:"M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"}],["path",{d:"M9 18c-4.51 2-5-2-7-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bg=["svg",t,[["path",{d:"m22 13.29-3.33-10a.42.42 0 0 0-.14-.18.38.38 0 0 0-.22-.11.39.39 0 0 0-.23.07.42.42 0 0 0-.14.18l-2.26 6.67H8.32L6.1 3.26a.42.42 0 0 0-.1-.18.38.38 0 0 0-.26-.08.39.39 0 0 0-.23.07.42.42 0 0 0-.14.18L2 13.29a.74.74 0 0 0 .27.83L12 21l9.69-6.88a.71.71 0 0 0 .31-.83Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qg=["svg",t,[["path",{d:"M5.116 4.104A1 1 0 0 1 6.11 3h11.78a1 1 0 0 1 .994 1.105L17.19 20.21A2 2 0 0 1 15.2 22H8.8a2 2 0 0 1-2-1.79z"}],["path",{d:"M6 12a5 5 0 0 1 6 0 5 5 0 0 0 6 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gg=["svg",t,[["circle",{cx:"6",cy:"15",r:"4"}],["circle",{cx:"18",cy:"15",r:"4"}],["path",{d:"M14 15a2 2 0 0 0-2-2 2 2 0 0 0-2 2"}],["path",{d:"M2.5 13 5 7c.7-1.3 1.4-2 3-2"}],["path",{d:"M21.5 13 19 7c-.7-1.3-1.5-2-3-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jg=["svg",t,[["path",{d:"M15.686 15A14.5 14.5 0 0 1 12 22a14.5 14.5 0 0 1 0-20 10 10 0 1 0 9.542 13"}],["path",{d:"M2 12h8.5"}],["path",{d:"M20 6V4a2 2 0 1 0-4 0v2"}],["rect",{width:"8",height:"5",x:"14",y:"6",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xg=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"}],["path",{d:"M2 12h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zg=["svg",t,[["path",{d:"M12 13V2l8 4-8 4"}],["path",{d:"M20.561 10.222a9 9 0 1 1-12.55-5.29"}],["path",{d:"M8.002 9.997a5 5 0 1 0 8.9 2.02"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $g=["svg",t,[["path",{d:"M18 11.5V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1.4"}],["path",{d:"M14 10V8a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"}],["path",{d:"M10 9.9V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v5"}],["path",{d:"M6 14a2 2 0 0 0-2-2a2 2 0 0 0-2 2"}],["path",{d:"M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8 2 2 0 1 1 4 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zg=["svg",t,[["path",{d:"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"}],["path",{d:"M22 10v6"}],["path",{d:"M6 12.5V16a6 3 0 0 0 12 0v-3.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wg=["svg",t,[["path",{d:"M22 5V2l-5.89 5.89"}],["circle",{cx:"16.6",cy:"15.89",r:"3"}],["circle",{cx:"8.11",cy:"7.4",r:"3"}],["circle",{cx:"12.35",cy:"11.65",r:"3"}],["circle",{cx:"13.91",cy:"5.85",r:"3"}],["circle",{cx:"18.15",cy:"10.09",r:"3"}],["circle",{cx:"6.56",cy:"13.2",r:"3"}],["circle",{cx:"10.8",cy:"17.44",r:"3"}],["circle",{cx:"5",cy:"19",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jg=["svg",t,[["path",{d:"M12 3v17a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H3"}],["path",{d:"m16 19 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rs=["svg",t,[["path",{d:"M12 3v17a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H3"}],["path",{d:"M16 19h6"}],["path",{d:"M19 22v-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yg=["svg",t,[["path",{d:"M12 3v17a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H3"}],["path",{d:"m16 16 5 5"}],["path",{d:"m16 21 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hs=["svg",t,[["path",{d:"M12 3v18"}],["path",{d:"M3 12h18"}],["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o2=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"M3 15h18"}],["path",{d:"M9 3v18"}],["path",{d:"M15 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kg=["svg",t,[["circle",{cx:"12",cy:"9",r:"1"}],["circle",{cx:"19",cy:"9",r:"1"}],["circle",{cx:"5",cy:"9",r:"1"}],["circle",{cx:"12",cy:"15",r:"1"}],["circle",{cx:"19",cy:"15",r:"1"}],["circle",{cx:"5",cy:"15",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qg=["svg",t,[["circle",{cx:"9",cy:"12",r:"1"}],["circle",{cx:"9",cy:"5",r:"1"}],["circle",{cx:"9",cy:"19",r:"1"}],["circle",{cx:"15",cy:"12",r:"1"}],["circle",{cx:"15",cy:"5",r:"1"}],["circle",{cx:"15",cy:"19",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t8=["svg",t,[["circle",{cx:"12",cy:"5",r:"1"}],["circle",{cx:"19",cy:"5",r:"1"}],["circle",{cx:"5",cy:"5",r:"1"}],["circle",{cx:"12",cy:"12",r:"1"}],["circle",{cx:"19",cy:"12",r:"1"}],["circle",{cx:"5",cy:"12",r:"1"}],["circle",{cx:"12",cy:"19",r:"1"}],["circle",{cx:"19",cy:"19",r:"1"}],["circle",{cx:"5",cy:"19",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e8=["svg",t,[["path",{d:"M3 7V5c0-1.1.9-2 2-2h2"}],["path",{d:"M17 3h2c1.1 0 2 .9 2 2v2"}],["path",{d:"M21 17v2c0 1.1-.9 2-2 2h-2"}],["path",{d:"M7 21H5c-1.1 0-2-.9-2-2v-2"}],["rect",{width:"7",height:"5",x:"7",y:"7",rx:"1"}],["rect",{width:"7",height:"5",x:"10",y:"12",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a8=["svg",t,[["path",{d:"m11.9 12.1 4.514-4.514"}],["path",{d:"M20.1 2.3a1 1 0 0 0-1.4 0l-1.114 1.114A2 2 0 0 0 17 4.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 17.828 7h1.344a2 2 0 0 0 1.414-.586L21.7 5.3a1 1 0 0 0 0-1.4z"}],["path",{d:"m6 16 2 2"}],["path",{d:"M8.2 9.9C8.7 8.8 9.8 8 11 8c2.8 0 5 2.2 5 5 0 1.2-.8 2.3-1.9 2.8l-.9.4A2 2 0 0 0 12 18a4 4 0 0 1-4 4c-3.3 0-6-2.7-6-6a4 4 0 0 1 4-4 2 2 0 0 0 1.8-1.2z"}],["circle",{cx:"11.5",cy:"12.5",r:".5",fill:"currentColor"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s8=["svg",t,[["path",{d:"M13.144 21.144A7.274 10.445 45 1 0 2.856 10.856"}],["path",{d:"M13.144 21.144A7.274 4.365 45 0 0 2.856 10.856a7.274 4.365 45 0 0 10.288 10.288"}],["path",{d:"M16.565 10.435 18.6 8.4a2.501 2.501 0 1 0 1.65-4.65 2.5 2.5 0 1 0-4.66 1.66l-2.024 2.025"}],["path",{d:"m8.5 16.5-1-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i8=["svg",t,[["path",{d:"m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9"}],["path",{d:"m18 15 4-4"}],["path",{d:"m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o8=["svg",t,[["path",{d:"M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17"}],["path",{d:"m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"}],["path",{d:"m2 16 6 6"}],["circle",{cx:"16",cy:"9",r:"2.9"}],["circle",{cx:"6",cy:"5",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n8=["svg",t,[["path",{d:"M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"}],["path",{d:"m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"}],["path",{d:"m2 15 6 6"}],["path",{d:"M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cs=["svg",t,[["path",{d:"M11 12h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 14"}],["path",{d:"m7 18 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"}],["path",{d:"m2 13 6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r8=["svg",t,[["path",{d:"M18 12.5V10a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1.4"}],["path",{d:"M14 11V9a2 2 0 1 0-4 0v2"}],["path",{d:"M10 10.5V5a2 2 0 1 0-4 0v9"}],["path",{d:"m7 15-1.76-1.76a2 2 0 0 0-2.83 2.82l3.6 3.6C7.5 21.14 9.2 22 12 22h2a8 8 0 0 0 8-8V7a2 2 0 1 0-4 0v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h8=["svg",t,[["path",{d:"M12 3V2"}],["path",{d:"m15.4 17.4 3.2-2.8a2 2 0 1 1 2.8 2.9l-3.6 3.3c-.7.8-1.7 1.2-2.8 1.2h-4c-1.1 0-2.1-.4-2.8-1.2l-1.302-1.464A1 1 0 0 0 6.151 19H5"}],["path",{d:"M2 14h12a2 2 0 0 1 0 4h-2"}],["path",{d:"M4 10h16"}],["path",{d:"M5 10a7 7 0 0 1 14 0"}],["path",{d:"M5 14v6a1 1 0 0 1-1 1H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c8=["svg",t,[["path",{d:"M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"}],["path",{d:"M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"}],["path",{d:"M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"}],["path",{d:"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d8=["svg",t,[["path",{d:"m11 17 2 2a1 1 0 1 0 3-3"}],["path",{d:"m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"}],["path",{d:"m21 3 1 11h-2"}],["path",{d:"M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"}],["path",{d:"M3 4h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p8=["svg",t,[["path",{d:"M12 2v8"}],["path",{d:"m16 6-4 4-4-4"}],["rect",{width:"20",height:"8",x:"2",y:"14",rx:"2"}],["path",{d:"M6 18h.01"}],["path",{d:"M10 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l8=["svg",t,[["path",{d:"m16 6-4-4-4 4"}],["path",{d:"M12 2v8"}],["rect",{width:"20",height:"8",x:"2",y:"14",rx:"2"}],["path",{d:"M6 18h.01"}],["path",{d:"M10 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M8=["svg",t,[["line",{x1:"22",x2:"2",y1:"12",y2:"12"}],["path",{d:"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"}],["line",{x1:"6",x2:"6.01",y1:"16",y2:"16"}],["line",{x1:"10",x2:"10.01",y1:"16",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g8=["svg",t,[["path",{d:"M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"}],["path",{d:"M14 6a6 6 0 0 1 6 6v3"}],["path",{d:"M4 15v-3a6 6 0 0 1 6-6"}],["rect",{x:"2",y:"15",width:"20",height:"4",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v8=["svg",t,[["line",{x1:"4",x2:"20",y1:"9",y2:"9"}],["line",{x1:"4",x2:"20",y1:"15",y2:"15"}],["line",{x1:"10",x2:"8",y1:"3",y2:"21"}],["line",{x1:"16",x2:"14",y1:"3",y2:"21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u8=["svg",t,[["path",{d:"m5.2 6.2 1.4 1.4"}],["path",{d:"M2 13h2"}],["path",{d:"M20 13h2"}],["path",{d:"m17.4 7.6 1.4-1.4"}],["path",{d:"M22 17H2"}],["path",{d:"M22 21H2"}],["path",{d:"M16 13a4 4 0 0 0-8 0"}],["path",{d:"M12 5V2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m8=["svg",t,[["path",{d:"M22 9a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h1l2 2h12l2-2h1a1 1 0 0 0 1-1Z"}],["path",{d:"M7.5 12h9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _8=["svg",t,[["path",{d:"M4 12h8"}],["path",{d:"M4 18V6"}],["path",{d:"M12 18V6"}],["path",{d:"m17 12 3-2v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T8=["svg",t,[["path",{d:"M4 12h8"}],["path",{d:"M4 18V6"}],["path",{d:"M12 18V6"}],["path",{d:"M21 18h-4c0-4 4-3 4-6 0-1.5-2-2.5-4-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y8=["svg",t,[["path",{d:"M4 12h8"}],["path",{d:"M4 18V6"}],["path",{d:"M12 18V6"}],["path",{d:"M17.5 10.5c1.7-1 3.5 0 3.5 1.5a2 2 0 0 1-2 2"}],["path",{d:"M17 17.5c2 1.5 4 .3 4-1.5a2 2 0 0 0-2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f8=["svg",t,[["path",{d:"M12 18V6"}],["path",{d:"M17 10v3a1 1 0 0 0 1 1h3"}],["path",{d:"M21 10v8"}],["path",{d:"M4 12h8"}],["path",{d:"M4 18V6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E8=["svg",t,[["path",{d:"M4 12h8"}],["path",{d:"M4 18V6"}],["path",{d:"M12 18V6"}],["path",{d:"M17 13v-3h4"}],["path",{d:"M17 17.7c.4.2.8.3 1.3.3 1.5 0 2.7-1.1 2.7-2.5S19.8 13 18.3 13H17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x8=["svg",t,[["path",{d:"M4 12h8"}],["path",{d:"M4 18V6"}],["path",{d:"M12 18V6"}],["circle",{cx:"19",cy:"16",r:"2"}],["path",{d:"M20 10c-2 2-3 3.5-3 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L8=["svg",t,[["path",{d:"M6 12h12"}],["path",{d:"M6 20V4"}],["path",{d:"M18 20V4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S8=["svg",t,[["path",{d:"M21 14h-1.343"}],["path",{d:"M9.128 3.47A9 9 0 0 1 21 12v3.343"}],["path",{d:"m2 2 20 20"}],["path",{d:"M20.414 20.414A2 2 0 0 1 19 21h-1a2 2 0 0 1-2-2v-3"}],["path",{d:"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 2.636-6.364"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O8=["svg",t,[["path",{d:"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w8=["svg",t,[["path",{d:"M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"}],["path",{d:"M21 16v2a4 4 0 0 1-4 4h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b8=["svg",t,[["path",{d:"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"}],["path",{d:"m12 13-1-1 2-2-3-3 2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A8=["svg",t,[["path",{d:"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"}],["path",{d:"M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66"}],["path",{d:"m18 15-2-2"}],["path",{d:"m15 18-2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I8=["svg",t,[["line",{x1:"2",y1:"2",x2:"22",y2:"22"}],["path",{d:"M16.5 16.5 12 21l-7-7c-1.5-1.45-3-3.2-3-5.5a5.5 5.5 0 0 1 2.14-4.35"}],["path",{d:"M8.76 3.1c1.15.22 2.13.78 3.24 1.9 1.5-1.5 2.74-2 4.5-2A5.5 5.5 0 0 1 22 8.5c0 2.12-1.3 3.78-2.67 5.17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R8=["svg",t,[["path",{d:"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"}],["path",{d:"M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C8=["svg",t,[["path",{d:"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k8=["svg",t,[["path",{d:"M11 8c2-3-2-3 0-6"}],["path",{d:"M15.5 8c2-3-2-3 0-6"}],["path",{d:"M6 10h.01"}],["path",{d:"M6 14h.01"}],["path",{d:"M10 16v-4"}],["path",{d:"M14 16v-4"}],["path",{d:"M18 16v-4"}],["path",{d:"M20 6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3"}],["path",{d:"M5 20v2"}],["path",{d:"M19 20v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H8=["svg",t,[["path",{d:"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P8=["svg",t,[["path",{d:"m9 11-6 6v3h9l3-3"}],["path",{d:"m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N8=["svg",t,[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}],["path",{d:"M12 7v5l4 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V8=["svg",t,[["path",{d:"M10.82 16.12c1.69.6 3.91.79 5.18.85.28.01.53-.09.7-.27"}],["path",{d:"M11.14 20.57c.52.24 2.44 1.12 4.08 1.37.46.06.86-.25.9-.71.12-1.52-.3-3.43-.5-4.28"}],["path",{d:"M16.13 21.05c1.65.63 3.68.84 4.87.91a.9.9 0 0 0 .7-.26"}],["path",{d:"M17.99 5.52a20.83 20.83 0 0 1 3.15 4.5.8.8 0 0 1-.68 1.13c-1.17.1-2.5.02-3.9-.25"}],["path",{d:"M20.57 11.14c.24.52 1.12 2.44 1.37 4.08.04.3-.08.59-.31.75"}],["path",{d:"M4.93 4.93a10 10 0 0 0-.67 13.4c.35.43.96.4 1.17-.12.69-1.71 1.07-5.07 1.07-6.71 1.34.45 3.1.9 4.88.62a.85.85 0 0 0 .48-.24"}],["path",{d:"M5.52 17.99c1.05.95 2.91 2.42 4.5 3.15a.8.8 0 0 0 1.13-.68c.2-2.34-.33-5.3-1.57-8.28"}],["path",{d:"M8.35 2.68a10 10 0 0 1 9.98 1.58c.43.35.4.96-.12 1.17-1.5.6-4.3.98-6.07 1.05"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D8=["svg",t,[["path",{d:"M10.82 16.12c1.69.6 3.91.79 5.18.85.55.03 1-.42.97-.97-.06-1.27-.26-3.5-.85-5.18"}],["path",{d:"M11.5 6.5c1.64 0 5-.38 6.71-1.07.52-.2.55-.82.12-1.17A10 10 0 0 0 4.26 18.33c.35.43.96.4 1.17-.12.69-1.71 1.07-5.07 1.07-6.71 1.34.45 3.1.9 4.88.62a.88.88 0 0 0 .73-.74c.3-2.14-.15-3.5-.61-4.88"}],["path",{d:"M15.62 16.95c.2.85.62 2.76.5 4.28a.77.77 0 0 1-.9.7 16.64 16.64 0 0 1-4.08-1.36"}],["path",{d:"M16.13 21.05c1.65.63 3.68.84 4.87.91a.9.9 0 0 0 .96-.96 17.68 17.68 0 0 0-.9-4.87"}],["path",{d:"M16.94 15.62c.86.2 2.77.62 4.29.5a.77.77 0 0 0 .7-.9 16.64 16.64 0 0 0-1.36-4.08"}],["path",{d:"M17.99 5.52a20.82 20.82 0 0 1 3.15 4.5.8.8 0 0 1-.68 1.13c-2.33.2-5.3-.32-8.27-1.57"}],["path",{d:"M4.93 4.93 3 3a.7.7 0 0 1 0-1"}],["path",{d:"M9.58 12.18c1.24 2.98 1.77 5.95 1.57 8.28a.8.8 0 0 1-1.13.68 20.82 20.82 0 0 1-4.5-3.15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U8=["svg",t,[["path",{d:"M12 6v4"}],["path",{d:"M14 14h-4"}],["path",{d:"M14 18h-4"}],["path",{d:"M14 8h-4"}],["path",{d:"M18 12h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h2"}],["path",{d:"M18 22V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F8=["svg",t,[["path",{d:"M10 22v-6.57"}],["path",{d:"M12 11h.01"}],["path",{d:"M12 7h.01"}],["path",{d:"M14 15.43V22"}],["path",{d:"M15 16a5 5 0 0 0-6 0"}],["path",{d:"M16 11h.01"}],["path",{d:"M16 7h.01"}],["path",{d:"M8 11h.01"}],["path",{d:"M8 7h.01"}],["rect",{x:"4",y:"2",width:"16",height:"20",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B8=["svg",t,[["path",{d:"M5 22h14"}],["path",{d:"M5 2h14"}],["path",{d:"M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"}],["path",{d:"M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q8=["svg",t,[["path",{d:"M10 12V8.964"}],["path",{d:"M14 12V8.964"}],["path",{d:"M15 12a1 1 0 0 1 1 1v2a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2a1 1 0 0 1 1-1z"}],["path",{d:"M8.5 21H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G8=["svg",t,[["path",{d:"M13.22 2.416a2 2 0 0 0-2.511.057l-7 5.999A2 2 0 0 0 3 10v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7.354"}],["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{d:"M15 6h6"}],["path",{d:"M18 3v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ds=["svg",t,[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ps=["svg",t,[["path",{d:"M12 17c5 0 8-2.69 8-6H4c0 3.31 3 6 8 6m-4 4h8m-4-3v3M5.14 11a3.5 3.5 0 1 1 6.71 0"}],["path",{d:"M12.14 11a3.5 3.5 0 1 1 6.71 0"}],["path",{d:"M15.5 6.5a3.5 3.5 0 1 0-7 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ls=["svg",t,[["path",{d:"m7 11 4.08 10.35a1 1 0 0 0 1.84 0L17 11"}],["path",{d:"M17 7A5 5 0 0 0 7 7"}],["path",{d:"M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j8=["svg",t,[["path",{d:"M16 10h2"}],["path",{d:"M16 14h2"}],["path",{d:"M6.17 15a3 3 0 0 1 5.66 0"}],["circle",{cx:"9",cy:"11",r:"2"}],["rect",{x:"2",y:"5",width:"20",height:"14",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X8=["svg",t,[["path",{d:"M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21"}],["path",{d:"m14 19 3 3v-5.5"}],["path",{d:"m17 22 3-3"}],["circle",{cx:"9",cy:"9",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z8=["svg",t,[["path",{d:"M21 9v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7"}],["line",{x1:"16",x2:"22",y1:"5",y2:"5"}],["circle",{cx:"9",cy:"9",r:"2"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $8=["svg",t,[["line",{x1:"2",x2:"22",y1:"2",y2:"22"}],["path",{d:"M10.41 10.41a2 2 0 1 1-2.83-2.83"}],["line",{x1:"13.5",x2:"6",y1:"13.5",y2:"21"}],["line",{x1:"18",x2:"21",y1:"12",y2:"15"}],["path",{d:"M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59"}],["path",{d:"M21 15V5a2 2 0 0 0-2-2H9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z8=["svg",t,[["path",{d:"m11 16-5 5"}],["path",{d:"M11 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6.5"}],["path",{d:"M15.765 22a.5.5 0 0 1-.765-.424V13.38a.5.5 0 0 1 .765-.424l5.878 3.674a1 1 0 0 1 0 1.696z"}],["circle",{cx:"9",cy:"9",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W8=["svg",t,[["path",{d:"M16 5h6"}],["path",{d:"M19 2v6"}],["path",{d:"M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}],["circle",{cx:"9",cy:"9",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J8=["svg",t,[["path",{d:"M10.3 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-3.1-3.1a2 2 0 0 0-2.814.014L6 21"}],["path",{d:"m14 19.5 3-3 3 3"}],["path",{d:"M17 22v-5.5"}],["circle",{cx:"9",cy:"9",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y8=["svg",t,[["path",{d:"M16 3h5v5"}],["path",{d:"M17 21h2a2 2 0 0 0 2-2"}],["path",{d:"M21 12v3"}],["path",{d:"m21 3-5 5"}],["path",{d:"M3 7V5a2 2 0 0 1 2-2"}],["path",{d:"m5 21 4.144-4.144a1.21 1.21 0 0 1 1.712 0L13 19"}],["path",{d:"M9 3h3"}],["rect",{x:"3",y:"11",width:"10",height:"10",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K8=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["circle",{cx:"9",cy:"9",r:"2"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q8=["svg",t,[["path",{d:"M18 22H4a2 2 0 0 1-2-2V6"}],["path",{d:"m22 13-1.296-1.296a2.41 2.41 0 0 0-3.408 0L11 18"}],["circle",{cx:"12",cy:"8",r:"2"}],["rect",{width:"16",height:"16",x:"6",y:"2",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tv=["svg",t,[["path",{d:"M12 3v12"}],["path",{d:"m8 11 4 4 4-4"}],["path",{d:"M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ev=["svg",t,[["polyline",{points:"22 12 16 12 14 15 10 15 8 12 2 12"}],["path",{d:"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ms=["svg",t,[["path",{d:"M21 12H11"}],["path",{d:"M21 18H11"}],["path",{d:"M21 6H11"}],["path",{d:"m7 8-4 4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gs=["svg",t,[["path",{d:"M21 12H11"}],["path",{d:"M21 18H11"}],["path",{d:"M21 6H11"}],["path",{d:"m3 8 4 4-4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const av=["svg",t,[["path",{d:"M6 3h12"}],["path",{d:"M6 8h12"}],["path",{d:"m6 13 8.5 8"}],["path",{d:"M6 13h3"}],["path",{d:"M9 13c6.667 0 6.667-10 0-10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sv=["svg",t,[["path",{d:"M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iv=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 16v-4"}],["path",{d:"M12 8h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ov=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 7h.01"}],["path",{d:"M17 7h.01"}],["path",{d:"M7 17h.01"}],["path",{d:"M17 17h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nv=["svg",t,[["rect",{width:"20",height:"20",x:"2",y:"2",rx:"5",ry:"5"}],["path",{d:"M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"}],["line",{x1:"17.5",x2:"17.51",y1:"6.5",y2:"6.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rv=["svg",t,[["line",{x1:"19",x2:"10",y1:"4",y2:"4"}],["line",{x1:"14",x2:"5",y1:"20",y2:"20"}],["line",{x1:"15",x2:"9",y1:"4",y2:"20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hv=["svg",t,[["path",{d:"M20 10c0-4.4-3.6-8-8-8s-8 3.6-8 8 3.6 8 8 8h8"}],["polyline",{points:"16 14 20 18 16 22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cv=["svg",t,[["path",{d:"M4 10c0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8H4"}],["polyline",{points:"8 22 4 18 8 14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dv=["svg",t,[["path",{d:"M12 9.5V21m0-11.5L6 3m6 6.5L18 3"}],["path",{d:"M6 15h12"}],["path",{d:"M6 11h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pv=["svg",t,[["path",{d:"M21 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2Z"}],["path",{d:"M6 15v-2"}],["path",{d:"M12 15V9"}],["circle",{cx:"12",cy:"6",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lv=["svg",t,[["path",{d:"M6 5v11"}],["path",{d:"M12 5v6"}],["path",{d:"M18 5v14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mv=["svg",t,[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gv=["svg",t,[["path",{d:"M12.4 2.7a2.5 2.5 0 0 1 3.4 0l5.5 5.5a2.5 2.5 0 0 1 0 3.4l-3.7 3.7a2.5 2.5 0 0 1-3.4 0L8.7 9.8a2.5 2.5 0 0 1 0-3.4z"}],["path",{d:"m14 7 3 3"}],["path",{d:"m9.4 10.6-6.814 6.814A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vv=["svg",t,[["path",{d:"m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"}],["path",{d:"m21 2-9.6 9.6"}],["circle",{cx:"7.5",cy:"15.5",r:"5.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uv=["svg",t,[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["path",{d:"M6 8h4"}],["path",{d:"M14 8h.01"}],["path",{d:"M18 8h.01"}],["path",{d:"M2 12h20"}],["path",{d:"M6 12v4"}],["path",{d:"M10 12v4"}],["path",{d:"M14 12v4"}],["path",{d:"M18 12v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mv=["svg",t,[["path",{d:"M 20 4 A2 2 0 0 1 22 6"}],["path",{d:"M 22 6 L 22 16.41"}],["path",{d:"M 7 16 L 16 16"}],["path",{d:"M 9.69 4 L 20 4"}],["path",{d:"M14 8h.01"}],["path",{d:"M18 8h.01"}],["path",{d:"m2 2 20 20"}],["path",{d:"M20 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2"}],["path",{d:"M6 8h.01"}],["path",{d:"M8 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _v=["svg",t,[["path",{d:"M10 8h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M14 8h.01"}],["path",{d:"M16 12h.01"}],["path",{d:"M18 8h.01"}],["path",{d:"M6 8h.01"}],["path",{d:"M7 16h10"}],["path",{d:"M8 12h.01"}],["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tv=["svg",t,[["path",{d:"M12 2v5"}],["path",{d:"M6 7h12l4 9H2l4-9Z"}],["path",{d:"M9.17 16a3 3 0 1 0 5.66 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yv=["svg",t,[["path",{d:"m14 5-3 3 2 7 8-8-7-2Z"}],["path",{d:"m14 5-3 3-3-3 3-3 3 3Z"}],["path",{d:"M9.5 6.5 4 12l3 6"}],["path",{d:"M3 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H3Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fv=["svg",t,[["path",{d:"M9 2h6l3 7H6l3-7Z"}],["path",{d:"M12 9v13"}],["path",{d:"M9 22h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ev=["svg",t,[["path",{d:"M11 13h6l3 7H8l3-7Z"}],["path",{d:"M14 13V8a2 2 0 0 0-2-2H8"}],["path",{d:"M4 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H4v6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xv=["svg",t,[["path",{d:"M11 4h6l3 7H8l3-7Z"}],["path",{d:"M14 11v5a2 2 0 0 1-2 2H8"}],["path",{d:"M4 15h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4v-6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lv=["svg",t,[["path",{d:"M8 2h8l4 10H4L8 2Z"}],["path",{d:"M12 12v6"}],["path",{d:"M8 22v-2c0-1.1.9-2 2-2h4a2 2 0 0 1 2 2v2H8Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sv=["svg",t,[["path",{d:"m12 8 6-3-6-3v10"}],["path",{d:"m8 11.99-5.5 3.14a1 1 0 0 0 0 1.74l8.5 4.86a2 2 0 0 0 2 0l8.5-4.86a1 1 0 0 0 0-1.74L16 12"}],["path",{d:"m6.49 12.85 11.02 6.3"}],["path",{d:"M17.51 12.85 6.5 19.15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ov=["svg",t,[["line",{x1:"3",x2:"21",y1:"22",y2:"22"}],["line",{x1:"6",x2:"6",y1:"18",y2:"11"}],["line",{x1:"10",x2:"10",y1:"18",y2:"11"}],["line",{x1:"14",x2:"14",y1:"18",y2:"11"}],["line",{x1:"18",x2:"18",y1:"18",y2:"11"}],["polygon",{points:"12 2 20 7 4 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wv=["svg",t,[["path",{d:"m5 8 6 6"}],["path",{d:"m4 14 6-6 2-3"}],["path",{d:"M2 5h12"}],["path",{d:"M7 2h1"}],["path",{d:"m22 22-5-10-5 10"}],["path",{d:"M14 18h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bv=["svg",t,[["path",{d:"M2 20h20"}],["path",{d:"m9 10 2 2 4-4"}],["rect",{x:"3",y:"4",width:"18",height:"12",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vs=["svg",t,[["rect",{width:"18",height:"12",x:"3",y:"4",rx:"2",ry:"2"}],["line",{x1:"2",x2:"22",y1:"20",y2:"20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Av=["svg",t,[["path",{d:"M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Iv=["svg",t,[["path",{d:"M7 22a5 5 0 0 1-2-4"}],["path",{d:"M7 16.93c.96.43 1.96.74 2.99.91"}],["path",{d:"M3.34 14A6.8 6.8 0 0 1 2 10c0-4.42 4.48-8 10-8s10 3.58 10 8a7.19 7.19 0 0 1-.33 2"}],["path",{d:"M5 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"}],["path",{d:"M14.33 22h-.09a.35.35 0 0 1-.24-.32v-10a.34.34 0 0 1 .33-.34c.08 0 .15.03.21.08l7.34 6a.33.33 0 0 1-.21.59h-4.49l-2.57 3.85a.35.35 0 0 1-.28.14z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rv=["svg",t,[["path",{d:"M7 22a5 5 0 0 1-2-4"}],["path",{d:"M3.3 14A6.8 6.8 0 0 1 2 10c0-4.4 4.5-8 10-8s10 3.6 10 8-4.5 8-10 8a12 12 0 0 1-5-1"}],["path",{d:"M5 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cv=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M18 13a6 6 0 0 1-6 5 6 6 0 0 1-6-5h12Z"}],["line",{x1:"9",x2:"9.01",y1:"9",y2:"9"}],["line",{x1:"15",x2:"15.01",y1:"9",y2:"9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kv=["svg",t,[["path",{d:"m16.02 12 5.48 3.13a1 1 0 0 1 0 1.74L13 21.74a2 2 0 0 1-2 0l-8.5-4.87a1 1 0 0 1 0-1.74L7.98 12"}],["path",{d:"M13 13.74a2 2 0 0 1-2 0L2.5 8.87a1 1 0 0 1 0-1.74L11 2.26a2 2 0 0 1 2 0l8.5 4.87a1 1 0 0 1 0 1.74Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const us=["svg",t,[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hv=["svg",t,[["rect",{width:"7",height:"9",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"5",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"9",x:"14",y:"12",rx:"1"}],["rect",{width:"7",height:"5",x:"3",y:"16",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pv=["svg",t,[["rect",{width:"7",height:"7",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nv=["svg",t,[["rect",{width:"7",height:"7",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1"}],["path",{d:"M14 4h7"}],["path",{d:"M14 9h7"}],["path",{d:"M14 15h7"}],["path",{d:"M14 20h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vv=["svg",t,[["rect",{width:"7",height:"18",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dv=["svg",t,[["rect",{width:"18",height:"7",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Uv=["svg",t,[["rect",{width:"18",height:"7",x:"3",y:"3",rx:"1"}],["rect",{width:"9",height:"7",x:"3",y:"14",rx:"1"}],["rect",{width:"5",height:"7",x:"16",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fv=["svg",t,[["path",{d:"M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"}],["path",{d:"M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bv=["svg",t,[["path",{d:"M2 22c1.25-.987 2.27-1.975 3.9-2.2a5.56 5.56 0 0 1 3.8 1.5 4 4 0 0 0 6.187-2.353 3.5 3.5 0 0 0 3.69-5.116A3.5 3.5 0 0 0 20.95 8 3.5 3.5 0 1 0 16 3.05a3.5 3.5 0 0 0-5.831 1.373 3.5 3.5 0 0 0-5.116 3.69 4 4 0 0 0-2.348 6.155C3.499 15.42 4.409 16.712 4.2 18.1 3.926 19.743 3.014 20.732 2 22"}],["path",{d:"M2 22 17 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qv=["svg",t,[["path",{d:"M16 12h3a2 2 0 0 0 1.902-1.38l1.056-3.333A1 1 0 0 0 21 6H3a1 1 0 0 0-.958 1.287l1.056 3.334A2 2 0 0 0 5 12h3"}],["path",{d:"M18 6V3a1 1 0 0 0-1-1h-3"}],["rect",{width:"8",height:"12",x:"8",y:"10",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gv=["svg",t,[["path",{d:"M15 12h6"}],["path",{d:"M15 6h6"}],["path",{d:"m3 13 3.553-7.724a.5.5 0 0 1 .894 0L11 13"}],["path",{d:"M3 18h18"}],["path",{d:"M4 11h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jv=["svg",t,[["rect",{width:"8",height:"18",x:"3",y:"3",rx:"1"}],["path",{d:"M7 3v18"}],["path",{d:"M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xv=["svg",t,[["path",{d:"m16 6 4 14"}],["path",{d:"M12 6v14"}],["path",{d:"M8 8v12"}],["path",{d:"M4 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zv=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"m4.93 4.93 4.24 4.24"}],["path",{d:"m14.83 9.17 4.24-4.24"}],["path",{d:"m14.83 14.83 4.24 4.24"}],["path",{d:"m9.17 14.83-4.24 4.24"}],["circle",{cx:"12",cy:"12",r:"4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $v=["svg",t,[["path",{d:"M8 20V8c0-2.2 1.8-4 4-4 1.5 0 2.8.8 3.5 2"}],["path",{d:"M6 12h4"}],["path",{d:"M14 12h2v8"}],["path",{d:"M6 20h4"}],["path",{d:"M14 20h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zv=["svg",t,[["path",{d:"M16.8 11.2c.8-.9 1.2-2 1.2-3.2a6 6 0 0 0-9.3-5"}],["path",{d:"m2 2 20 20"}],["path",{d:"M6.3 6.3a4.67 4.67 0 0 0 1.2 5.2c.7.7 1.3 1.5 1.5 2.5"}],["path",{d:"M9 18h6"}],["path",{d:"M10 22h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wv=["svg",t,[["path",{d:"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"}],["path",{d:"M9 18h6"}],["path",{d:"M10 22h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jv=["svg",t,[["path",{d:"M9 17H7A5 5 0 0 1 7 7"}],["path",{d:"M15 7h2a5 5 0 0 1 4 8"}],["line",{x1:"8",x2:"12",y1:"12",y2:"12"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yv=["svg",t,[["path",{d:"M9 17H7A5 5 0 0 1 7 7h2"}],["path",{d:"M15 7h2a5 5 0 1 1 0 10h-2"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kv=["svg",t,[["path",{d:"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"}],["path",{d:"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qv=["svg",t,[["path",{d:"M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"}],["rect",{width:"4",height:"12",x:"2",y:"9"}],["circle",{cx:"4",cy:"4",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tu=["svg",t,[["path",{d:"M11 18H3"}],["path",{d:"m15 18 2 2 4-4"}],["path",{d:"M16 12H3"}],["path",{d:"M16 6H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eu=["svg",t,[["path",{d:"m3 17 2 2 4-4"}],["path",{d:"m3 7 2 2 4-4"}],["path",{d:"M13 6h8"}],["path",{d:"M13 12h8"}],["path",{d:"M13 18h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const au=["svg",t,[["path",{d:"m3 10 2.5-2.5L3 5"}],["path",{d:"m3 19 2.5-2.5L3 14"}],["path",{d:"M10 6h11"}],["path",{d:"M10 12h11"}],["path",{d:"M10 18h11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const su=["svg",t,[["path",{d:"M16 12H3"}],["path",{d:"M16 6H3"}],["path",{d:"M10 18H3"}],["path",{d:"M21 6v10a2 2 0 0 1-2 2h-5"}],["path",{d:"m16 16-2 2 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iu=["svg",t,[["path",{d:"M10 18h4"}],["path",{d:"M11 6H3"}],["path",{d:"M15 6h6"}],["path",{d:"M18 9V3"}],["path",{d:"M7 12h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ou=["svg",t,[["path",{d:"M3 6h18"}],["path",{d:"M7 12h10"}],["path",{d:"M10 18h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nu=["svg",t,[["path",{d:"M11 12H3"}],["path",{d:"M16 6H3"}],["path",{d:"M16 18H3"}],["path",{d:"M21 12h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ru=["svg",t,[["path",{d:"M21 15V6"}],["path",{d:"M18.5 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"}],["path",{d:"M12 12H3"}],["path",{d:"M16 6H3"}],["path",{d:"M12 18H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hu=["svg",t,[["path",{d:"M10 12h11"}],["path",{d:"M10 18h11"}],["path",{d:"M10 6h11"}],["path",{d:"M4 10h2"}],["path",{d:"M4 6h1v4"}],["path",{d:"M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cu=["svg",t,[["path",{d:"M11 12H3"}],["path",{d:"M16 6H3"}],["path",{d:"M16 18H3"}],["path",{d:"M18 9v6"}],["path",{d:"M21 12h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const du=["svg",t,[["path",{d:"M21 6H3"}],["path",{d:"M7 12H3"}],["path",{d:"M7 18H3"}],["path",{d:"M12 18a5 5 0 0 0 9-3 4.5 4.5 0 0 0-4.5-4.5c-1.33 0-2.54.54-3.41 1.41L11 14"}],["path",{d:"M11 10v4h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pu=["svg",t,[["path",{d:"M16 12H3"}],["path",{d:"M16 18H3"}],["path",{d:"M10 6H3"}],["path",{d:"M21 18V8a2 2 0 0 0-2-2h-5"}],["path",{d:"m16 8-2-2 2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lu=["svg",t,[["rect",{x:"3",y:"5",width:"6",height:"6",rx:"1"}],["path",{d:"m3 17 2 2 4-4"}],["path",{d:"M13 6h8"}],["path",{d:"M13 12h8"}],["path",{d:"M13 18h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mu=["svg",t,[["path",{d:"M21 12h-8"}],["path",{d:"M21 6H8"}],["path",{d:"M21 18h-8"}],["path",{d:"M3 6v4c0 1.1.9 2 2 2h3"}],["path",{d:"M3 10v6c0 1.1.9 2 2 2h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gu=["svg",t,[["path",{d:"M12 12H3"}],["path",{d:"M16 6H3"}],["path",{d:"M12 18H3"}],["path",{d:"m16 12 5 3-5 3v-6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vu=["svg",t,[["path",{d:"M11 12H3"}],["path",{d:"M16 6H3"}],["path",{d:"M16 18H3"}],["path",{d:"m19 10-4 4"}],["path",{d:"m15 10 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uu=["svg",t,[["path",{d:"M3 12h.01"}],["path",{d:"M3 18h.01"}],["path",{d:"M3 6h.01"}],["path",{d:"M8 12h13"}],["path",{d:"M8 18h13"}],["path",{d:"M8 6h13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ms=["svg",t,[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mu=["svg",t,[["path",{d:"M22 12a1 1 0 0 1-10 0 1 1 0 0 0-10 0"}],["path",{d:"M7 20.7a1 1 0 1 1 5-8.7 1 1 0 1 0 5-8.6"}],["path",{d:"M7 3.3a1 1 0 1 1 5 8.6 1 1 0 1 0 5 8.6"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _u=["svg",t,[["path",{d:"M12 2v4"}],["path",{d:"m16.2 7.8 2.9-2.9"}],["path",{d:"M18 12h4"}],["path",{d:"m16.2 16.2 2.9 2.9"}],["path",{d:"M12 18v4"}],["path",{d:"m4.9 19.1 2.9-2.9"}],["path",{d:"M2 12h4"}],["path",{d:"m4.9 4.9 2.9 2.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tu=["svg",t,[["line",{x1:"2",x2:"5",y1:"12",y2:"12"}],["line",{x1:"19",x2:"22",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"2",y2:"5"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22"}],["circle",{cx:"12",cy:"12",r:"7"}],["circle",{cx:"12",cy:"12",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yu=["svg",t,[["line",{x1:"2",x2:"5",y1:"12",y2:"12"}],["line",{x1:"19",x2:"22",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"2",y2:"5"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22"}],["path",{d:"M7.11 7.11C5.83 8.39 5 10.1 5 12c0 3.87 3.13 7 7 7 1.9 0 3.61-.83 4.89-2.11"}],["path",{d:"M18.71 13.96c.19-.63.29-1.29.29-1.96 0-3.87-3.13-7-7-7-.67 0-1.33.1-1.96.29"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fu=["svg",t,[["line",{x1:"2",x2:"5",y1:"12",y2:"12"}],["line",{x1:"19",x2:"22",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"2",y2:"5"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22"}],["circle",{cx:"12",cy:"12",r:"7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _s=["svg",t,[["circle",{cx:"12",cy:"16",r:"1"}],["rect",{width:"18",height:"12",x:"3",y:"10",rx:"2"}],["path",{d:"M7 10V7a5 5 0 0 1 9.33-2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Eu=["svg",t,[["circle",{cx:"12",cy:"16",r:"1"}],["rect",{x:"3",y:"10",width:"18",height:"12",rx:"2"}],["path",{d:"M7 10V7a5 5 0 0 1 10 0v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ts=["svg",t,[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2"}],["path",{d:"M7 11V7a5 5 0 0 1 9.9-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xu=["svg",t,[["rect",{width:"18",height:"11",x:"3",y:"11",rx:"2",ry:"2"}],["path",{d:"M7 11V7a5 5 0 0 1 10 0v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lu=["svg",t,[["path",{d:"M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"}],["polyline",{points:"10 17 15 12 10 7"}],["line",{x1:"15",x2:"3",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Su=["svg",t,[["path",{d:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"}],["polyline",{points:"16 17 21 12 16 7"}],["line",{x1:"21",x2:"9",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ou=["svg",t,[["path",{d:"M13 12h8"}],["path",{d:"M13 18h8"}],["path",{d:"M13 6h8"}],["path",{d:"M3 12h1"}],["path",{d:"M3 18h1"}],["path",{d:"M3 6h1"}],["path",{d:"M8 12h1"}],["path",{d:"M8 18h1"}],["path",{d:"M8 6h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wu=["svg",t,[["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}],["path",{d:"M11 11a2 2 0 0 0 4 0 4 4 0 0 0-8 0 6 6 0 0 0 12 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bu=["svg",t,[["path",{d:"M6 20a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2"}],["path",{d:"M8 18V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14"}],["path",{d:"M10 20h4"}],["circle",{cx:"16",cy:"20",r:"2"}],["circle",{cx:"8",cy:"20",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Au=["svg",t,[["path",{d:"m6 15-4-4 6.75-6.77a7.79 7.79 0 0 1 11 11L13 22l-4-4 6.39-6.36a2.14 2.14 0 0 0-3-3L6 15"}],["path",{d:"m5 8 4 4"}],["path",{d:"m12 15 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Iu=["svg",t,[["path",{d:"M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],["path",{d:"m16 19 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ru=["svg",t,[["path",{d:"M22 15V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],["path",{d:"M16 19h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cu=["svg",t,[["path",{d:"M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z"}],["path",{d:"m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ku=["svg",t,[["path",{d:"M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],["path",{d:"M19 16v6"}],["path",{d:"M16 19h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hu=["svg",t,[["path",{d:"M22 10.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h12.5"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],["path",{d:"M18 15.28c.2-.4.5-.8.9-1a2.1 2.1 0 0 1 2.6.4c.3.4.5.8.5 1.3 0 1.3-2 2-2 2"}],["path",{d:"M20 22v.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pu=["svg",t,[["path",{d:"M22 12.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h7.5"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],["path",{d:"M18 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"}],["circle",{cx:"18",cy:"18",r:"3"}],["path",{d:"m22 22-1.5-1.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nu=["svg",t,[["path",{d:"M22 10.5V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h12.5"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],["path",{d:"M20 14v4"}],["path",{d:"M20 22v.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vu=["svg",t,[["path",{d:"M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h9"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}],["path",{d:"m17 17 4 4"}],["path",{d:"m21 17-4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Du=["svg",t,[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Uu=["svg",t,[["path",{d:"M22 17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9.5C2 7 4 5 6.5 5H18c2.2 0 4 1.8 4 4v8Z"}],["polyline",{points:"15,9 18,9 18,11"}],["path",{d:"M6.5 5C9 5 11 7 11 9.5V17a2 2 0 0 1-2 2"}],["line",{x1:"6",x2:"7",y1:"10",y2:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fu=["svg",t,[["rect",{width:"16",height:"13",x:"6",y:"4",rx:"2"}],["path",{d:"m22 7-7.1 3.78c-.57.3-1.23.3-1.8 0L6 7"}],["path",{d:"M2 8v11c0 1.1.9 2 2 2h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bu=["svg",t,[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["path",{d:"m9 10 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qu=["svg",t,[["path",{d:"M19.43 12.935c.357-.967.57-1.955.57-2.935a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32.197 32.197 0 0 0 .813-.728"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"m16 18 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gu=["svg",t,[["path",{d:"M15 22a1 1 0 0 1-1-1v-4a1 1 0 0 1 .445-.832l3-2a1 1 0 0 1 1.11 0l3 2A1 1 0 0 1 22 17v4a1 1 0 0 1-1 1z"}],["path",{d:"M18 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 .601.2"}],["path",{d:"M18 22v-3"}],["circle",{cx:"10",cy:"10",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ju=["svg",t,[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["path",{d:"M9 10h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xu=["svg",t,[["path",{d:"M18.977 14C19.6 12.701 20 11.343 20 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32 32 0 0 0 .824-.738"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"M16 18h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zu=["svg",t,[["path",{d:"M12.75 7.09a3 3 0 0 1 2.16 2.16"}],["path",{d:"M17.072 17.072c-1.634 2.17-3.527 3.912-4.471 4.727a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 1.432-4.568"}],["path",{d:"m2 2 20 20"}],["path",{d:"M8.475 2.818A8 8 0 0 1 20 10c0 1.183-.31 2.377-.81 3.533"}],["path",{d:"M9.13 9.13a3 3 0 0 0 3.74 3.74"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $u=["svg",t,[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["path",{d:"M12 7v6"}],["path",{d:"M9 10h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zu=["svg",t,[["path",{d:"M19.914 11.105A7.298 7.298 0 0 0 20 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 32 32 0 0 0 .824-.738"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"M16 18h6"}],["path",{d:"M19 15v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wu=["svg",t,[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["path",{d:"m14.5 7.5-5 5"}],["path",{d:"m9.5 7.5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ju=["svg",t,[["path",{d:"M19.752 11.901A7.78 7.78 0 0 0 20 10a8 8 0 0 0-16 0c0 4.993 5.539 10.193 7.399 11.799a1 1 0 0 0 1.202 0 19 19 0 0 0 .09-.077"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"m21.5 15.5-5 5"}],["path",{d:"m21.5 20.5-5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yu=["svg",t,[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["circle",{cx:"12",cy:"10",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ku=["svg",t,[["path",{d:"M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0"}],["circle",{cx:"12",cy:"8",r:"2"}],["path",{d:"M8.714 14h-3.71a1 1 0 0 0-.948.683l-2.004 6A1 1 0 0 0 3 22h18a1 1 0 0 0 .948-1.316l-2-6a1 1 0 0 0-.949-.684h-3.712"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qu=["svg",t,[["path",{d:"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"}],["path",{d:"M15 5.764v15"}],["path",{d:"M9 3.236v15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t7=["svg",t,[["path",{d:"M8 22h8"}],["path",{d:"M12 11v11"}],["path",{d:"m19 3-7 8-7-8Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e7=["svg",t,[["polyline",{points:"15 3 21 3 21 9"}],["polyline",{points:"9 21 3 21 3 15"}],["line",{x1:"21",x2:"14",y1:"3",y2:"10"}],["line",{x1:"3",x2:"10",y1:"21",y2:"14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a7=["svg",t,[["path",{d:"M8 3H5a2 2 0 0 0-2 2v3"}],["path",{d:"M21 8V5a2 2 0 0 0-2-2h-3"}],["path",{d:"M3 16v3a2 2 0 0 0 2 2h3"}],["path",{d:"M16 21h3a2 2 0 0 0 2-2v-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s7=["svg",t,[["path",{d:"M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15"}],["path",{d:"M11 12 5.12 2.2"}],["path",{d:"m13 12 5.88-9.8"}],["path",{d:"M8 7h8"}],["circle",{cx:"12",cy:"17",r:"5"}],["path",{d:"M12 18v-2h-.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i7=["svg",t,[["path",{d:"M9.26 9.26 3 11v3l14.14 3.14"}],["path",{d:"M21 15.34V6l-7.31 2.03"}],["path",{d:"M11.6 16.8a3 3 0 1 1-5.8-1.6"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o7=["svg",t,[["path",{d:"m3 11 18-5v12L3 14v-3z"}],["path",{d:"M11.6 16.8a3 3 0 1 1-5.8-1.6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n7=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"8",x2:"16",y1:"15",y2:"15"}],["line",{x1:"9",x2:"9.01",y1:"9",y2:"9"}],["line",{x1:"15",x2:"15.01",y1:"9",y2:"9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r7=["svg",t,[["path",{d:"M6 19v-3"}],["path",{d:"M10 19v-3"}],["path",{d:"M14 19v-3"}],["path",{d:"M18 19v-3"}],["path",{d:"M8 11V9"}],["path",{d:"M16 11V9"}],["path",{d:"M12 11V9"}],["path",{d:"M2 15h20"}],["path",{d:"M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.1a2 2 0 0 0 0 3.837V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5.1a2 2 0 0 0 0-3.837Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h7=["svg",t,[["line",{x1:"4",x2:"20",y1:"12",y2:"12"}],["line",{x1:"4",x2:"20",y1:"6",y2:"6"}],["line",{x1:"4",x2:"20",y1:"18",y2:"18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c7=["svg",t,[["path",{d:"m8 6 4-4 4 4"}],["path",{d:"M12 2v10.3a4 4 0 0 1-1.172 2.872L4 22"}],["path",{d:"m20 22-5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d7=["svg",t,[["path",{d:"M10 9.5 8 12l2 2.5"}],["path",{d:"m14 9.5 2 2.5-2 2.5"}],["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p7=["svg",t,[["path",{d:"M13.5 3.1c-.5 0-1-.1-1.5-.1s-1 .1-1.5.1"}],["path",{d:"M19.3 6.8a10.45 10.45 0 0 0-2.1-2.1"}],["path",{d:"M20.9 13.5c.1-.5.1-1 .1-1.5s-.1-1-.1-1.5"}],["path",{d:"M17.2 19.3a10.45 10.45 0 0 0 2.1-2.1"}],["path",{d:"M10.5 20.9c.5.1 1 .1 1.5.1s1-.1 1.5-.1"}],["path",{d:"M3.5 17.5 2 22l4.5-1.5"}],["path",{d:"M3.1 10.5c0 .5-.1 1-.1 1.5s.1 1 .1 1.5"}],["path",{d:"M6.8 4.7a10.45 10.45 0 0 0-2.1 2.1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l7=["svg",t,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}],["path",{d:"M15.8 9.2a2.5 2.5 0 0 0-3.5 0l-.3.4-.35-.3a2.42 2.42 0 1 0-3.2 3.6l3.6 3.5 3.6-3.5c1.2-1.2 1.1-2.7.2-3.7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M7=["svg",t,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}],["path",{d:"M8 12h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M16 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g7=["svg",t,[["path",{d:"M20.5 14.9A9 9 0 0 0 9.1 3.5"}],["path",{d:"m2 2 20 20"}],["path",{d:"M5.6 5.6C3 8.3 2.2 12.5 4 16l-2 6 6-2c3.4 1.8 7.6 1.1 10.3-1.7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v7=["svg",t,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}],["path",{d:"M8 12h8"}],["path",{d:"M12 8v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u7=["svg",t,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}],["path",{d:"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"}],["path",{d:"M12 17h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m7=["svg",t,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}],["path",{d:"m10 15-3-3 3-3"}],["path",{d:"M7 12h7a2 2 0 0 1 2 2v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _7=["svg",t,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}],["path",{d:"M12 8v4"}],["path",{d:"M12 16h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T7=["svg",t,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}],["path",{d:"m15 9-6 6"}],["path",{d:"m9 9 6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y7=["svg",t,[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f7=["svg",t,[["path",{d:"M10 7.5 8 10l2 2.5"}],["path",{d:"m14 7.5 2 2.5-2 2.5"}],["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E7=["svg",t,[["path",{d:"M10 17H7l-4 4v-7"}],["path",{d:"M14 17h1"}],["path",{d:"M14 3h1"}],["path",{d:"M19 3a2 2 0 0 1 2 2"}],["path",{d:"M21 14v1a2 2 0 0 1-2 2"}],["path",{d:"M21 9v1"}],["path",{d:"M3 9v1"}],["path",{d:"M5 3a2 2 0 0 0-2 2"}],["path",{d:"M9 3h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x7=["svg",t,[["path",{d:"m5 19-2 2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2"}],["path",{d:"M9 10h6"}],["path",{d:"M12 7v6"}],["path",{d:"M9 17h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L7=["svg",t,[["path",{d:"M11.7 3H5a2 2 0 0 0-2 2v16l4-4h12a2 2 0 0 0 2-2v-2.7"}],["circle",{cx:"18",cy:"6",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S7=["svg",t,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"M14.8 7.5a1.84 1.84 0 0 0-2.6 0l-.2.3-.3-.3a1.84 1.84 0 1 0-2.4 2.8L12 13l2.7-2.7c.9-.9.8-2.1.1-2.8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O7=["svg",t,[["path",{d:"M19 15v-2a2 2 0 1 0-4 0v2"}],["path",{d:"M9 17H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3.5"}],["rect",{x:"13",y:"15",width:"8",height:"5",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w7=["svg",t,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"M8 10h.01"}],["path",{d:"M12 10h.01"}],["path",{d:"M16 10h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b7=["svg",t,[["path",{d:"M21 15V5a2 2 0 0 0-2-2H9"}],["path",{d:"m2 2 20 20"}],["path",{d:"M3.6 3.6c-.4.3-.6.8-.6 1.4v16l4-4h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A7=["svg",t,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"M12 7v6"}],["path",{d:"M9 10h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I7=["svg",t,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"M8 12a2 2 0 0 0 2-2V8H8"}],["path",{d:"M14 12a2 2 0 0 0 2-2V8h-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R7=["svg",t,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"m10 7-3 3 3 3"}],["path",{d:"M17 13v-1a2 2 0 0 0-2-2H7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C7=["svg",t,[["path",{d:"M21 12v3a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h7"}],["path",{d:"M16 3h5v5"}],["path",{d:"m16 8 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k7=["svg",t,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"M13 8H7"}],["path",{d:"M17 12H7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H7=["svg",t,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"M12 7v2"}],["path",{d:"M12 13h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P7=["svg",t,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}],["path",{d:"m14.5 7.5-5 5"}],["path",{d:"m9.5 7.5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N7=["svg",t,[["path",{d:"M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V7=["svg",t,[["path",{d:"M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"}],["path",{d:"M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D7=["svg",t,[["line",{x1:"2",x2:"22",y1:"2",y2:"22"}],["path",{d:"M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"}],["path",{d:"M5 10v2a7 7 0 0 0 12 5"}],["path",{d:"M15 9.34V5a3 3 0 0 0-5.68-1.33"}],["path",{d:"M9 9v3a3 3 0 0 0 5.12 2.12"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ys=["svg",t,[["path",{d:"m11 7.601-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12"}],["path",{d:"M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2-2.072-.356-2.775-3.369-1.5-4.5"}],["circle",{cx:"16",cy:"7",r:"5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U7=["svg",t,[["path",{d:"M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"}],["path",{d:"M19 10v2a7 7 0 0 1-14 0v-2"}],["line",{x1:"12",x2:"12",y1:"19",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F7=["svg",t,[["path",{d:"M18 12h2"}],["path",{d:"M18 16h2"}],["path",{d:"M18 20h2"}],["path",{d:"M18 4h2"}],["path",{d:"M18 8h2"}],["path",{d:"M4 12h2"}],["path",{d:"M4 16h2"}],["path",{d:"M4 20h2"}],["path",{d:"M4 4h2"}],["path",{d:"M4 8h2"}],["path",{d:"M8 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2h-1.5c-.276 0-.494.227-.562.495a2 2 0 0 1-3.876 0C9.994 2.227 9.776 2 9.5 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B7=["svg",t,[["path",{d:"M6 18h8"}],["path",{d:"M3 22h18"}],["path",{d:"M14 22a7 7 0 1 0 0-14h-1"}],["path",{d:"M9 14h2"}],["path",{d:"M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"}],["path",{d:"M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q7=["svg",t,[["rect",{width:"20",height:"15",x:"2",y:"4",rx:"2"}],["rect",{width:"8",height:"7",x:"6",y:"8",rx:"1"}],["path",{d:"M18 8v7"}],["path",{d:"M6 19v2"}],["path",{d:"M18 19v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G7=["svg",t,[["path",{d:"M12 13v8"}],["path",{d:"M12 3v3"}],["path",{d:"M4 6a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h13a2 2 0 0 0 1.152-.365l3.424-2.317a1 1 0 0 0 0-1.635l-3.424-2.318A2 2 0 0 0 17 6z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j7=["svg",t,[["path",{d:"M8 2h8"}],["path",{d:"M9 2v1.343M15 2v2.789a4 4 0 0 0 .672 2.219l.656.984a4 4 0 0 1 .672 2.22v1.131M7.8 7.8l-.128.192A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-3"}],["path",{d:"M7 15a6.47 6.47 0 0 1 5 0 6.472 6.472 0 0 0 3.435.435"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X7=["svg",t,[["path",{d:"M8 2h8"}],["path",{d:"M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2"}],["path",{d:"M7 15a6.472 6.472 0 0 1 5 0 6.47 6.47 0 0 0 5 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z7=["svg",t,[["polyline",{points:"4 14 10 14 10 20"}],["polyline",{points:"20 10 14 10 14 4"}],["line",{x1:"14",x2:"21",y1:"10",y2:"3"}],["line",{x1:"3",x2:"10",y1:"21",y2:"14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $7=["svg",t,[["path",{d:"M8 3v3a2 2 0 0 1-2 2H3"}],["path",{d:"M21 8h-3a2 2 0 0 1-2-2V3"}],["path",{d:"M3 16h3a2 2 0 0 1 2 2v3"}],["path",{d:"M16 21v-3a2 2 0 0 1 2-2h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z7=["svg",t,[["path",{d:"M5 12h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W7=["svg",t,[["path",{d:"m9 10 2 2 4-4"}],["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}],["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J7=["svg",t,[["path",{d:"M12 17v4"}],["path",{d:"m15.2 4.9-.9-.4"}],["path",{d:"m15.2 7.1-.9.4"}],["path",{d:"m16.9 3.2-.4-.9"}],["path",{d:"m16.9 8.8-.4.9"}],["path",{d:"m19.5 2.3-.4.9"}],["path",{d:"m19.5 9.7-.4-.9"}],["path",{d:"m21.7 4.5-.9.4"}],["path",{d:"m21.7 7.5-.9-.4"}],["path",{d:"M22 13v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7"}],["path",{d:"M8 21h8"}],["circle",{cx:"18",cy:"6",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y7=["svg",t,[["circle",{cx:"19",cy:"6",r:"3"}],["path",{d:"M22 12v3a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"}],["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K7=["svg",t,[["path",{d:"M12 13V7"}],["path",{d:"m15 10-3 3-3-3"}],["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}],["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q7=["svg",t,[["path",{d:"M17 17H4a2 2 0 0 1-2-2V5c0-1.5 1-2 1-2"}],["path",{d:"M22 15V5a2 2 0 0 0-2-2H9"}],["path",{d:"M8 21h8"}],["path",{d:"M12 17v4"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tm=["svg",t,[["path",{d:"M10 13V7"}],["path",{d:"M14 13V7"}],["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}],["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const em=["svg",t,[["path",{d:"M10 7.75a.75.75 0 0 1 1.142-.638l3.664 2.249a.75.75 0 0 1 0 1.278l-3.664 2.25a.75.75 0 0 1-1.142-.64z"}],["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}],["rect",{x:"2",y:"3",width:"20",height:"14",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const am=["svg",t,[["path",{d:"M18 8V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h8"}],["path",{d:"M10 19v-3.96 3.15"}],["path",{d:"M7 19h5"}],["rect",{width:"6",height:"10",x:"16",y:"12",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sm=["svg",t,[["path",{d:"M5.5 20H8"}],["path",{d:"M17 9h.01"}],["rect",{width:"10",height:"16",x:"12",y:"4",rx:"2"}],["path",{d:"M8 6H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h4"}],["circle",{cx:"17",cy:"15",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const im=["svg",t,[["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}],["rect",{x:"2",y:"3",width:"20",height:"14",rx:"2"}],["rect",{x:"9",y:"7",width:"6",height:"6",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const om=["svg",t,[["path",{d:"m9 10 3-3 3 3"}],["path",{d:"M12 13V7"}],["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}],["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nm=["svg",t,[["path",{d:"m14.5 12.5-5-5"}],["path",{d:"m9.5 12.5 5-5"}],["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}],["path",{d:"M12 17v4"}],["path",{d:"M8 21h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rm=["svg",t,[["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}],["line",{x1:"8",x2:"16",y1:"21",y2:"21"}],["line",{x1:"12",x2:"12",y1:"17",y2:"21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hm=["svg",t,[["path",{d:"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9"}],["path",{d:"M20 3v4"}],["path",{d:"M22 5h-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cm=["svg",t,[["path",{d:"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dm=["svg",t,[["path",{d:"m8 3 4 8 5-5 5 15H2L8 3z"}],["path",{d:"M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pm=["svg",t,[["path",{d:"m8 3 4 8 5-5 5 15H2L8 3z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lm=["svg",t,[["path",{d:"M12 6v.343"}],["path",{d:"M18.218 18.218A7 7 0 0 1 5 15V9a7 7 0 0 1 .782-3.218"}],["path",{d:"M19 13.343V9A7 7 0 0 0 8.56 2.902"}],["path",{d:"M22 22 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mm=["svg",t,[["path",{d:"M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gm=["svg",t,[["path",{d:"M2.034 2.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.944L8.204 7.545a1 1 0 0 0-.66.66l-1.066 3.443a.5.5 0 0 1-.944.033z"}],["circle",{cx:"16",cy:"16",r:"6"}],["path",{d:"m11.8 11.8 8.4 8.4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vm=["svg",t,[["path",{d:"M14 4.1 12 6"}],["path",{d:"m5.1 8-2.9-.8"}],["path",{d:"m6 12-1.9 2"}],["path",{d:"M7.2 2.2 8 5.1"}],["path",{d:"M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const um=["svg",t,[["path",{d:"M12.586 12.586 19 19"}],["path",{d:"M3.688 3.037a.497.497 0 0 0-.651.651l6.5 15.999a.501.501 0 0 0 .947-.062l1.569-6.083a2 2 0 0 1 1.448-1.479l6.124-1.579a.5.5 0 0 0 .063-.947z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mm=["svg",t,[["rect",{x:"5",y:"2",width:"14",height:"20",rx:"7"}],["path",{d:"M12 6v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fs=["svg",t,[["path",{d:"M5 3v16h16"}],["path",{d:"m5 19 6-6"}],["path",{d:"m2 6 3-3 3 3"}],["path",{d:"m18 16 3 3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _m=["svg",t,[["path",{d:"M19 13v6h-6"}],["path",{d:"M5 11V5h6"}],["path",{d:"m5 5 14 14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tm=["svg",t,[["path",{d:"M11 19H5v-6"}],["path",{d:"M13 5h6v6"}],["path",{d:"M19 5 5 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ym=["svg",t,[["path",{d:"M11 19H5V13"}],["path",{d:"M19 5L5 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fm=["svg",t,[["path",{d:"M19 13V19H13"}],["path",{d:"M5 5L19 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Em=["svg",t,[["path",{d:"M8 18L12 22L16 18"}],["path",{d:"M12 2V22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xm=["svg",t,[["path",{d:"m18 8 4 4-4 4"}],["path",{d:"M2 12h20"}],["path",{d:"m6 8-4 4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lm=["svg",t,[["path",{d:"M6 8L2 12L6 16"}],["path",{d:"M2 12H22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sm=["svg",t,[["path",{d:"M18 8L22 12L18 16"}],["path",{d:"M2 12H22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Om=["svg",t,[["path",{d:"M5 11V5H11"}],["path",{d:"M5 5L19 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wm=["svg",t,[["path",{d:"M13 5H19V11"}],["path",{d:"M19 5L5 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bm=["svg",t,[["path",{d:"M8 6L12 2L16 6"}],["path",{d:"M12 2V22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Am=["svg",t,[["path",{d:"M12 2v20"}],["path",{d:"m8 18 4 4 4-4"}],["path",{d:"m8 6 4-4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Im=["svg",t,[["path",{d:"M12 2v20"}],["path",{d:"m15 19-3 3-3-3"}],["path",{d:"m19 9 3 3-3 3"}],["path",{d:"M2 12h20"}],["path",{d:"m5 9-3 3 3 3"}],["path",{d:"m9 5 3-3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rm=["svg",t,[["circle",{cx:"8",cy:"18",r:"4"}],["path",{d:"M12 18V2l7 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cm=["svg",t,[["circle",{cx:"12",cy:"18",r:"4"}],["path",{d:"M16 18V2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const km=["svg",t,[["path",{d:"M9 18V5l12-2v13"}],["path",{d:"m9 9 12-2"}],["circle",{cx:"6",cy:"18",r:"3"}],["circle",{cx:"18",cy:"16",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hm=["svg",t,[["path",{d:"M9 18V5l12-2v13"}],["circle",{cx:"6",cy:"18",r:"3"}],["circle",{cx:"18",cy:"16",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pm=["svg",t,[["path",{d:"M9.31 9.31 5 21l7-4 7 4-1.17-3.17"}],["path",{d:"M14.53 8.88 12 2l-1.17 3.17"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nm=["svg",t,[["polygon",{points:"12 2 19 21 12 17 5 21 12 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vm=["svg",t,[["path",{d:"M8.43 8.43 3 11l8 2 2 8 2.57-5.43"}],["path",{d:"M17.39 11.73 22 2l-9.73 4.61"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dm=["svg",t,[["polygon",{points:"3 11 22 2 13 21 11 13 3 11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Um=["svg",t,[["rect",{x:"16",y:"16",width:"6",height:"6",rx:"1"}],["rect",{x:"2",y:"16",width:"6",height:"6",rx:"1"}],["rect",{x:"9",y:"2",width:"6",height:"6",rx:"1"}],["path",{d:"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"}],["path",{d:"M12 12V8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fm=["svg",t,[["path",{d:"M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"}],["path",{d:"M18 14h-8"}],["path",{d:"M15 18h-5"}],["path",{d:"M10 6h8v4h-8V6Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bm=["svg",t,[["path",{d:"M6 8.32a7.43 7.43 0 0 1 0 7.36"}],["path",{d:"M9.46 6.21a11.76 11.76 0 0 1 0 11.58"}],["path",{d:"M12.91 4.1a15.91 15.91 0 0 1 .01 15.8"}],["path",{d:"M16.37 2a20.16 20.16 0 0 1 0 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qm=["svg",t,[["path",{d:"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"}],["path",{d:"M2 6h4"}],["path",{d:"M2 10h4"}],["path",{d:"M2 14h4"}],["path",{d:"M2 18h4"}],["path",{d:"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gm=["svg",t,[["path",{d:"M2 6h4"}],["path",{d:"M2 10h4"}],["path",{d:"M2 14h4"}],["path",{d:"M2 18h4"}],["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2"}],["path",{d:"M15 2v20"}],["path",{d:"M15 7h5"}],["path",{d:"M15 12h5"}],["path",{d:"M15 17h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jm=["svg",t,[["path",{d:"M2 6h4"}],["path",{d:"M2 10h4"}],["path",{d:"M2 14h4"}],["path",{d:"M2 18h4"}],["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2"}],["path",{d:"M9.5 8h5"}],["path",{d:"M9.5 12H16"}],["path",{d:"M9.5 16H14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xm=["svg",t,[["path",{d:"M2 6h4"}],["path",{d:"M2 10h4"}],["path",{d:"M2 14h4"}],["path",{d:"M2 18h4"}],["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2"}],["path",{d:"M16 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zm=["svg",t,[["path",{d:"M8 2v4"}],["path",{d:"M12 2v4"}],["path",{d:"M16 2v4"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v2"}],["path",{d:"M20 12v2"}],["path",{d:"M20 18v2a2 2 0 0 1-2 2h-1"}],["path",{d:"M13 22h-2"}],["path",{d:"M7 22H6a2 2 0 0 1-2-2v-2"}],["path",{d:"M4 14v-2"}],["path",{d:"M4 8V6a2 2 0 0 1 2-2h2"}],["path",{d:"M8 10h6"}],["path",{d:"M8 14h8"}],["path",{d:"M8 18h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $m=["svg",t,[["path",{d:"M8 2v4"}],["path",{d:"M12 2v4"}],["path",{d:"M16 2v4"}],["rect",{width:"16",height:"18",x:"4",y:"4",rx:"2"}],["path",{d:"M8 10h6"}],["path",{d:"M8 14h8"}],["path",{d:"M8 18h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zm=["svg",t,[["path",{d:"M12 4V2"}],["path",{d:"M5 10v4a7.004 7.004 0 0 0 5.277 6.787c.412.104.802.292 1.102.592L12 22l.621-.621c.3-.3.69-.488 1.102-.592a7.01 7.01 0 0 0 4.125-2.939"}],["path",{d:"M19 10v3.343"}],["path",{d:"M12 12c-1.349-.573-1.905-1.005-2.5-2-.546.902-1.048 1.353-2.5 2-1.018-.644-1.46-1.08-2-2-1.028.71-1.69.918-3 1 1.081-1.048 1.757-2.03 2-3 .194-.776.84-1.551 1.79-2.21m11.654 5.997c.887-.457 1.28-.891 1.556-1.787 1.032.916 1.683 1.157 3 1-1.297-1.036-1.758-2.03-2-3-.5-2-4-4-8-4-.74 0-1.461.068-2.15.192"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wm=["svg",t,[["path",{d:"M12 4V2"}],["path",{d:"M5 10v4a7.004 7.004 0 0 0 5.277 6.787c.412.104.802.292 1.102.592L12 22l.621-.621c.3-.3.69-.488 1.102-.592A7.003 7.003 0 0 0 19 14v-4"}],["path",{d:"M12 4C8 4 4.5 6 4 8c-.243.97-.919 1.952-2 3 1.31-.082 1.972-.29 3-1 .54.92.982 1.356 2 2 1.452-.647 1.954-1.098 2.5-2 .595.995 1.151 1.427 2.5 2 1.31-.621 1.862-1.058 2.5-2 .629.977 1.162 1.423 2.5 2 1.209-.548 1.68-.967 2-2 1.032.916 1.683 1.157 3 1-1.297-1.036-1.758-2.03-2-3-.5-2-4-4-8-4Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Es=["svg",t,[["path",{d:"M12 16h.01"}],["path",{d:"M12 8v4"}],["path",{d:"M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jm=["svg",t,[["path",{d:"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z"}],["path",{d:"M8 12h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xs=["svg",t,[["path",{d:"M10 15V9"}],["path",{d:"M14 15V9"}],["path",{d:"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ls=["svg",t,[["path",{d:"m15 9-6 6"}],["path",{d:"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z"}],["path",{d:"m9 9 6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ym=["svg",t,[["path",{d:"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Km=["svg",t,[["path",{d:"M3 20h4.5a.5.5 0 0 0 .5-.5v-.282a.52.52 0 0 0-.247-.437 8 8 0 1 1 8.494-.001.52.52 0 0 0-.247.438v.282a.5.5 0 0 0 .5.5H21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qm=["svg",t,[["path",{d:"M3 3h6l6 18h6"}],["path",{d:"M14 3h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t9=["svg",t,[["circle",{cx:"12",cy:"12",r:"3"}],["circle",{cx:"19",cy:"5",r:"2"}],["circle",{cx:"5",cy:"19",r:"2"}],["path",{d:"M10.4 21.9a10 10 0 0 0 9.941-15.416"}],["path",{d:"M13.5 2.1a10 10 0 0 0-9.841 15.416"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e9=["svg",t,[["path",{d:"M12 12V4a1 1 0 0 1 1-1h6.297a1 1 0 0 1 .651 1.759l-4.696 4.025"}],["path",{d:"m12 21-7.414-7.414A2 2 0 0 1 4 12.172V6.415a1.002 1.002 0 0 1 1.707-.707L20 20.009"}],["path",{d:"m12.214 3.381 8.414 14.966a1 1 0 0 1-.167 1.199l-1.168 1.163a1 1 0 0 1-.706.291H6.351a1 1 0 0 1-.625-.219L3.25 18.8a1 1 0 0 1 .631-1.781l4.165.027"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a9=["svg",t,[["path",{d:"M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z"}],["path",{d:"m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9"}],["path",{d:"M12 3v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s9=["svg",t,[["path",{d:"m16 16 2 2 4-4"}],["path",{d:"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"}],["path",{d:"m7.5 4.27 9 5.15"}],["polyline",{points:"3.29 7 12 12 20.71 7"}],["line",{x1:"12",x2:"12",y1:"22",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i9=["svg",t,[["path",{d:"M16 16h6"}],["path",{d:"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"}],["path",{d:"m7.5 4.27 9 5.15"}],["polyline",{points:"3.29 7 12 12 20.71 7"}],["line",{x1:"12",x2:"12",y1:"22",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o9=["svg",t,[["path",{d:"M12 22v-9"}],["path",{d:"M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.655 1.655 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z"}],["path",{d:"M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13"}],["path",{d:"M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.636 1.636 0 0 0 1.63 0z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n9=["svg",t,[["path",{d:"M16 16h6"}],["path",{d:"M19 13v6"}],["path",{d:"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"}],["path",{d:"m7.5 4.27 9 5.15"}],["polyline",{points:"3.29 7 12 12 20.71 7"}],["line",{x1:"12",x2:"12",y1:"22",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r9=["svg",t,[["path",{d:"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"}],["path",{d:"m7.5 4.27 9 5.15"}],["polyline",{points:"3.29 7 12 12 20.71 7"}],["line",{x1:"12",x2:"12",y1:"22",y2:"12"}],["circle",{cx:"18.5",cy:"15.5",r:"2.5"}],["path",{d:"M20.27 17.27 22 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h9=["svg",t,[["path",{d:"M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"}],["path",{d:"m7.5 4.27 9 5.15"}],["polyline",{points:"3.29 7 12 12 20.71 7"}],["line",{x1:"12",x2:"12",y1:"22",y2:"12"}],["path",{d:"m17 13 5 5m-5 0 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c9=["svg",t,[["path",{d:"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"}],["path",{d:"M12 22V12"}],["path",{d:"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"}],["path",{d:"m7.5 4.27 9 5.15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d9=["svg",t,[["path",{d:"m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11Z"}],["path",{d:"m5 2 5 5"}],["path",{d:"M2 13h15"}],["path",{d:"M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p9=["svg",t,[["rect",{width:"16",height:"6",x:"2",y:"2",rx:"2"}],["path",{d:"M10 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"}],["rect",{width:"4",height:"6",x:"8",y:"16",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ss=["svg",t,[["path",{d:"M10 2v2"}],["path",{d:"M14 2v4"}],["path",{d:"M17 2a1 1 0 0 1 1 1v9H6V3a1 1 0 0 1 1-1z"}],["path",{d:"M6 12a1 1 0 0 0-1 1v1a2 2 0 0 0 2 2h2a1 1 0 0 1 1 1v2.9a2 2 0 1 0 4 0V17a1 1 0 0 1 1-1h2a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l9=["svg",t,[["path",{d:"m14.622 17.897-10.68-2.913"}],["path",{d:"M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z"}],["path",{d:"M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M9=["svg",t,[["circle",{cx:"13.5",cy:"6.5",r:".5",fill:"currentColor"}],["circle",{cx:"17.5",cy:"10.5",r:".5",fill:"currentColor"}],["circle",{cx:"8.5",cy:"7.5",r:".5",fill:"currentColor"}],["circle",{cx:"6.5",cy:"12.5",r:".5",fill:"currentColor"}],["path",{d:"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g9=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 15h18"}],["path",{d:"m15 8-3 3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Os=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M14 15h1"}],["path",{d:"M19 15h2"}],["path",{d:"M3 15h2"}],["path",{d:"M9 15h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v9=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 15h18"}],["path",{d:"m9 10 3-3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u9=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 15h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ws=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}],["path",{d:"m16 15-3-3 3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bs=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 14v1"}],["path",{d:"M9 19v2"}],["path",{d:"M9 3v2"}],["path",{d:"M9 9v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const As=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}],["path",{d:"m14 9 3 3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Is=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m9=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M15 3v18"}],["path",{d:"m8 9 3 3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rs=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M15 14v1"}],["path",{d:"M15 19v2"}],["path",{d:"M15 3v2"}],["path",{d:"M15 9v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _9=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M15 3v18"}],["path",{d:"m10 15-3-3 3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T9=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M15 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y9=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"m9 16 3-3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cs=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M14 9h1"}],["path",{d:"M19 9h2"}],["path",{d:"M3 9h2"}],["path",{d:"M9 9h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f9=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"m15 14-3 3-3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E9=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x9=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 3v18"}],["path",{d:"M9 15h12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L9=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 15h12"}],["path",{d:"M15 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ks=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"M9 21V9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S9=["svg",t,[["path",{d:"M13.234 20.252 21 12.3"}],["path",{d:"m16 6-8.414 8.586a2 2 0 0 0 0 2.828 2 2 0 0 0 2.828 0l8.414-8.586a4 4 0 0 0 0-5.656 4 4 0 0 0-5.656 0l-8.415 8.585a6 6 0 1 0 8.486 8.486"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O9=["svg",t,[["path",{d:"M8 21s-4-3-4-9 4-9 4-9"}],["path",{d:"M16 3s4 3 4 9-4 9-4 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w9=["svg",t,[["path",{d:"M11 15h2"}],["path",{d:"M12 12v3"}],["path",{d:"M12 19v3"}],["path",{d:"M15.282 19a1 1 0 0 0 .948-.68l2.37-6.988a7 7 0 1 0-13.2 0l2.37 6.988a1 1 0 0 0 .948.68z"}],["path",{d:"M9 9a3 3 0 1 1 6 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b9=["svg",t,[["path",{d:"M5.8 11.3 2 22l10.7-3.79"}],["path",{d:"M4 3h.01"}],["path",{d:"M22 8h.01"}],["path",{d:"M15 2h.01"}],["path",{d:"M22 20h.01"}],["path",{d:"m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"}],["path",{d:"m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17"}],["path",{d:"m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7"}],["path",{d:"M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A9=["svg",t,[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I9=["svg",t,[["circle",{cx:"11",cy:"4",r:"2"}],["circle",{cx:"18",cy:"8",r:"2"}],["circle",{cx:"20",cy:"16",r:"2"}],["path",{d:"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R9=["svg",t,[["rect",{width:"14",height:"20",x:"5",y:"2",rx:"2"}],["path",{d:"M15 14h.01"}],["path",{d:"M9 6h6"}],["path",{d:"M9 10h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hs=["svg",t,[["path",{d:"M12 20h9"}],["path",{d:"M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C9=["svg",t,[["path",{d:"m10 10-6.157 6.162a2 2 0 0 0-.5.833l-1.322 4.36a.5.5 0 0 0 .622.624l4.358-1.323a2 2 0 0 0 .83-.5L14 13.982"}],["path",{d:"m12.829 7.172 4.359-4.346a1 1 0 1 1 3.986 3.986l-4.353 4.353"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k9=["svg",t,[["path",{d:"M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z"}],["path",{d:"m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18"}],["path",{d:"m2.3 2.3 7.286 7.286"}],["circle",{cx:"11",cy:"11",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ps=["svg",t,[["path",{d:"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H9=["svg",t,[["path",{d:"M12 20h9"}],["path",{d:"M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"}],["path",{d:"m15 5 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P9=["svg",t,[["path",{d:"m10 10-6.157 6.162a2 2 0 0 0-.5.833l-1.322 4.36a.5.5 0 0 0 .622.624l4.358-1.323a2 2 0 0 0 .83-.5L14 13.982"}],["path",{d:"m12.829 7.172 4.359-4.346a1 1 0 1 1 3.986 3.986l-4.353 4.353"}],["path",{d:"m15 5 4 4"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N9=["svg",t,[["path",{d:"M13 7 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L7 13"}],["path",{d:"m8 6 2-2"}],["path",{d:"m18 16 2-2"}],["path",{d:"m17 11 4.3 4.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L11 17"}],["path",{d:"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}],["path",{d:"m15 5 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V9=["svg",t,[["path",{d:"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}],["path",{d:"m15 5 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D9=["svg",t,[["path",{d:"M10.83 2.38a2 2 0 0 1 2.34 0l8 5.74a2 2 0 0 1 .73 2.25l-3.04 9.26a2 2 0 0 1-1.9 1.37H7.04a2 2 0 0 1-1.9-1.37L2.1 10.37a2 2 0 0 1 .73-2.25z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U9=["svg",t,[["line",{x1:"19",x2:"5",y1:"5",y2:"19"}],["circle",{cx:"6.5",cy:"6.5",r:"2.5"}],["circle",{cx:"17.5",cy:"17.5",r:"2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F9=["svg",t,[["circle",{cx:"12",cy:"5",r:"1"}],["path",{d:"m9 20 3-6 3 6"}],["path",{d:"m6 8 6 2 6-2"}],["path",{d:"M12 10v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B9=["svg",t,[["path",{d:"M20 11H4"}],["path",{d:"M20 7H4"}],["path",{d:"M7 21V4a1 1 0 0 1 1-1h4a1 1 0 0 1 0 12H7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q9=["svg",t,[["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"}],["path",{d:"M14.05 2a9 9 0 0 1 8 7.94"}],["path",{d:"M14.05 6A5 5 0 0 1 18 10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G9=["svg",t,[["polyline",{points:"18 2 22 6 18 10"}],["line",{x1:"14",x2:"22",y1:"6",y2:"6"}],["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j9=["svg",t,[["polyline",{points:"16 2 16 8 22 8"}],["line",{x1:"22",x2:"16",y1:"2",y2:"8"}],["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X9=["svg",t,[["line",{x1:"22",x2:"16",y1:"2",y2:"8"}],["line",{x1:"16",x2:"22",y1:"2",y2:"8"}],["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z9=["svg",t,[["path",{d:"M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"}],["line",{x1:"22",x2:"2",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $9=["svg",t,[["polyline",{points:"22 8 22 2 16 2"}],["line",{x1:"16",x2:"22",y1:"8",y2:"2"}],["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z9=["svg",t,[["path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W9=["svg",t,[["line",{x1:"9",x2:"9",y1:"4",y2:"20"}],["path",{d:"M4 7c0-1.7 1.3-3 3-3h13"}],["path",{d:"M18 20c-1.7 0-3-1.3-3-3V4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J9=["svg",t,[["path",{d:"M18.5 8c-1.4 0-2.6-.8-3.2-2A6.87 6.87 0 0 0 2 9v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-8.5C22 9.6 20.4 8 18.5 8"}],["path",{d:"M2 14h20"}],["path",{d:"M6 14v4"}],["path",{d:"M10 14v4"}],["path",{d:"M14 14v4"}],["path",{d:"M18 14v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y9=["svg",t,[["path",{d:"M14.531 12.469 6.619 20.38a1 1 0 1 1-3-3l7.912-7.912"}],["path",{d:"M15.686 4.314A12.5 12.5 0 0 0 5.461 2.958 1 1 0 0 0 5.58 4.71a22 22 0 0 1 6.318 3.393"}],["path",{d:"M17.7 3.7a1 1 0 0 0-1.4 0l-4.6 4.6a1 1 0 0 0 0 1.4l2.6 2.6a1 1 0 0 0 1.4 0l4.6-4.6a1 1 0 0 0 0-1.4z"}],["path",{d:"M19.686 8.314a12.501 12.501 0 0 1 1.356 10.225 1 1 0 0 1-1.751-.119 22 22 0 0 0-3.393-6.319"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K9=["svg",t,[["path",{d:"M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4"}],["rect",{width:"10",height:"7",x:"12",y:"13",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q9=["svg",t,[["path",{d:"M2 10h6V4"}],["path",{d:"m2 4 6 6"}],["path",{d:"M21 10V7a2 2 0 0 0-2-2h-7"}],["path",{d:"M3 14v2a2 2 0 0 0 2 2h3"}],["rect",{x:"12",y:"14",width:"10",height:"7",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const t_=["svg",t,[["path",{d:"M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"}],["path",{d:"M2 9v1c0 1.1.9 2 2 2h1"}],["path",{d:"M16 11h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const e_=["svg",t,[["path",{d:"M14 3v11"}],["path",{d:"M14 9h-3a3 3 0 0 1 0-6h9"}],["path",{d:"M18 3v11"}],["path",{d:"M22 18H2l4-4"}],["path",{d:"m6 22-4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a_=["svg",t,[["path",{d:"M10 3v11"}],["path",{d:"M10 9H7a1 1 0 0 1 0-6h8"}],["path",{d:"M14 3v11"}],["path",{d:"m18 14 4 4H2"}],["path",{d:"m22 18-4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const s_=["svg",t,[["path",{d:"M13 4v16"}],["path",{d:"M17 4v16"}],["path",{d:"M19 4H9.5a4.5 4.5 0 0 0 0 9H13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i_=["svg",t,[["path",{d:"M18 11h-4a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h4"}],["path",{d:"M6 7v13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7"}],["rect",{width:"16",height:"5",x:"4",y:"2",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const o_=["svg",t,[["path",{d:"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"}],["path",{d:"m8.5 8.5 7 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n_=["svg",t,[["path",{d:"M12 17v5"}],["path",{d:"M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89"}],["path",{d:"m2 2 20 20"}],["path",{d:"M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const r_=["svg",t,[["path",{d:"M12 17v5"}],["path",{d:"M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h_=["svg",t,[["path",{d:"m2 22 1-1h3l9-9"}],["path",{d:"M3 21v-3l9-9"}],["path",{d:"m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c_=["svg",t,[["path",{d:"m12 14-1 1"}],["path",{d:"m13.75 18.25-1.25 1.42"}],["path",{d:"M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12"}],["path",{d:"M18.8 9.3a1 1 0 0 0 2.1 7.7"}],["path",{d:"M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d_=["svg",t,[["path",{d:"M2 22h20"}],["path",{d:"M3.77 10.77 2 9l2-4.5 1.1.55c.55.28.9.84.9 1.45s.35 1.17.9 1.45L8 8.5l3-6 1.05.53a2 2 0 0 1 1.09 1.52l.72 5.4a2 2 0 0 0 1.09 1.52l4.4 2.2c.42.22.78.55 1.01.96l.6 1.03c.49.88-.06 1.98-1.06 2.1l-1.18.15c-.47.06-.95-.02-1.37-.24L4.29 11.15a2 2 0 0 1-.52-.38Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p_=["svg",t,[["path",{d:"M2 22h20"}],["path",{d:"M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l_=["svg",t,[["path",{d:"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M_=["svg",t,[["path",{d:"M9 2v6"}],["path",{d:"M15 2v6"}],["path",{d:"M12 17v5"}],["path",{d:"M5 8h14"}],["path",{d:"M6 11V8h12v3a6 6 0 1 1-12 0Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ns=["svg",t,[["path",{d:"M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z"}],["path",{d:"m2 22 3-3"}],["path",{d:"M7.5 13.5 10 11"}],["path",{d:"M10.5 16.5 13 14"}],["path",{d:"m18 3-4 4h6l-4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g_=["svg",t,[["path",{d:"M12 22v-5"}],["path",{d:"M9 8V2"}],["path",{d:"M15 8V2"}],["path",{d:"M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v_=["svg",t,[["path",{d:"M5 12h14"}],["path",{d:"M12 5v14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u_=["svg",t,[["path",{d:"M3 2v1c0 1 2 1 2 2S3 6 3 7s2 1 2 2-2 1-2 2 2 1 2 2"}],["path",{d:"M18 6h.01"}],["path",{d:"M6 18h.01"}],["path",{d:"M20.83 8.83a4 4 0 0 0-5.66-5.66l-12 12a4 4 0 1 0 5.66 5.66Z"}],["path",{d:"M18 11.66V22a4 4 0 0 0 4-4V6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m_=["svg",t,[["path",{d:"M4 3h16a2 2 0 0 1 2 2v6a10 10 0 0 1-10 10A10 10 0 0 1 2 11V5a2 2 0 0 1 2-2z"}],["polyline",{points:"8 10 12 14 16 10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const __=["svg",t,[["path",{d:"M16.85 18.58a9 9 0 1 0-9.7 0"}],["path",{d:"M8 14a5 5 0 1 1 8 0"}],["circle",{cx:"12",cy:"11",r:"1"}],["path",{d:"M13 17a1 1 0 1 0-2 0l.5 4.5a.5.5 0 1 0 1 0Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T_=["svg",t,[["path",{d:"M10 4.5V4a2 2 0 0 0-2.41-1.957"}],["path",{d:"M13.9 8.4a2 2 0 0 0-1.26-1.295"}],["path",{d:"M21.7 16.2A8 8 0 0 0 22 14v-3a2 2 0 1 0-4 0v-1a2 2 0 0 0-3.63-1.158"}],["path",{d:"m7 15-1.8-1.8a2 2 0 0 0-2.79 2.86L6 19.7a7.74 7.74 0 0 0 6 2.3h2a8 8 0 0 0 5.657-2.343"}],["path",{d:"M6 6v8"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y_=["svg",t,[["path",{d:"M22 14a8 8 0 0 1-8 8"}],["path",{d:"M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2"}],["path",{d:"M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1"}],["path",{d:"M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10"}],["path",{d:"M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f_=["svg",t,[["path",{d:"M18 8a2 2 0 0 0 0-4 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0-4 0 2 2 0 0 0 0 4"}],["path",{d:"M10 22 9 8"}],["path",{d:"m14 22 1-14"}],["path",{d:"M20 8c.5 0 .9.4.8 1l-2.6 12c-.1.5-.7 1-1.2 1H7c-.6 0-1.1-.4-1.2-1L3.2 9c-.1-.6.3-1 .8-1Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const E_=["svg",t,[["path",{d:"M18.6 14.4c.8-.8.8-2 0-2.8l-8.1-8.1a4.95 4.95 0 1 0-7.1 7.1l8.1 8.1c.9.7 2.1.7 2.9-.1Z"}],["path",{d:"m22 22-5.5-5.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x_=["svg",t,[["path",{d:"M18 7c0-5.333-8-5.333-8 0"}],["path",{d:"M10 7v14"}],["path",{d:"M6 21h12"}],["path",{d:"M6 13h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L_=["svg",t,[["path",{d:"M18.36 6.64A9 9 0 0 1 20.77 15"}],["path",{d:"M6.16 6.16a9 9 0 1 0 12.68 12.68"}],["path",{d:"M12 2v4"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const S_=["svg",t,[["path",{d:"M12 2v10"}],["path",{d:"M18.4 6.6a9 9 0 1 1-12.77.04"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O_=["svg",t,[["path",{d:"M2 3h20"}],["path",{d:"M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"}],["path",{d:"m7 21 5-5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const w_=["svg",t,[["path",{d:"M13.5 22H7a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v.5"}],["path",{d:"m16 19 2 2 4-4"}],["path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v2"}],["path",{d:"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b_=["svg",t,[["path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"}],["path",{d:"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"}],["rect",{x:"6",y:"14",width:"12",height:"8",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const A_=["svg",t,[["path",{d:"M5 7 3 5"}],["path",{d:"M9 6V3"}],["path",{d:"m13 7 2-2"}],["circle",{cx:"9",cy:"13",r:"3"}],["path",{d:"M11.83 12H20a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2.17"}],["path",{d:"M16 16h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const I_=["svg",t,[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["path",{d:"M12 9v11"}],["path",{d:"M2 9h13a2 2 0 0 1 2 2v9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R_=["svg",t,[["path",{d:"M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const C_=["svg",t,[["path",{d:"M2.5 16.88a1 1 0 0 1-.32-1.43l9-13.02a1 1 0 0 1 1.64 0l9 13.01a1 1 0 0 1-.32 1.44l-8.51 4.86a2 2 0 0 1-1.98 0Z"}],["path",{d:"M12 2v20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k_=["svg",t,[["rect",{width:"5",height:"5",x:"3",y:"3",rx:"1"}],["rect",{width:"5",height:"5",x:"16",y:"3",rx:"1"}],["rect",{width:"5",height:"5",x:"3",y:"16",rx:"1"}],["path",{d:"M21 16h-3a2 2 0 0 0-2 2v3"}],["path",{d:"M21 21v.01"}],["path",{d:"M12 7v3a2 2 0 0 1-2 2H7"}],["path",{d:"M3 12h.01"}],["path",{d:"M12 3h.01"}],["path",{d:"M12 16v.01"}],["path",{d:"M16 12h1"}],["path",{d:"M21 12v.01"}],["path",{d:"M12 21v-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const H_=["svg",t,[["path",{d:"M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"}],["path",{d:"M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const P_=["svg",t,[["path",{d:"M13 16a3 3 0 0 1 2.24 5"}],["path",{d:"M18 12h.01"}],["path",{d:"M18 21h-8a4 4 0 0 1-4-4 7 7 0 0 1 7-7h.2L9.6 6.4a1 1 0 1 1 2.8-2.8L15.8 7h.2c3.3 0 6 2.7 6 6v1a2 2 0 0 1-2 2h-1a3 3 0 0 0-3 3"}],["path",{d:"M20 8.54V4a2 2 0 1 0-4 0v3"}],["path",{d:"M7.612 12.524a3 3 0 1 0-1.6 4.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N_=["svg",t,[["path",{d:"M19.07 4.93A10 10 0 0 0 6.99 3.34"}],["path",{d:"M4 6h.01"}],["path",{d:"M2.29 9.62A10 10 0 1 0 21.31 8.35"}],["path",{d:"M16.24 7.76A6 6 0 1 0 8.23 16.67"}],["path",{d:"M12 18h.01"}],["path",{d:"M17.99 11.66A6 6 0 0 1 15.77 16.67"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"m13.41 10.59 5.66-5.66"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const V_=["svg",t,[["path",{d:"M12 12h.01"}],["path",{d:"M7.5 4.2c-.3-.5-.9-.7-1.3-.4C3.9 5.5 2.3 8.1 2 11c-.1.5.4 1 1 1h5c0-1.5.8-2.8 2-3.4-1.1-1.9-2-3.5-2.5-4.4z"}],["path",{d:"M21 12c.6 0 1-.4 1-1-.3-2.9-1.8-5.5-4.1-7.1-.4-.3-1.1-.2-1.3.3-.6.9-1.5 2.5-2.6 4.3 1.2.7 2 2 2 3.5h5z"}],["path",{d:"M7.5 19.8c-.3.5-.1 1.1.4 1.3 2.6 1.2 5.6 1.2 8.2 0 .5-.2.7-.8.4-1.3-.5-.9-1.4-2.5-2.5-4.3-1.2.7-2.8.7-4 0-1.1 1.8-2 3.4-2.5 4.3z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const D_=["svg",t,[["path",{d:"M3 12h3.28a1 1 0 0 1 .948.684l2.298 7.934a.5.5 0 0 0 .96-.044L13.82 4.771A1 1 0 0 1 14.792 4H21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const U_=["svg",t,[["path",{d:"M5 16v2"}],["path",{d:"M19 16v2"}],["rect",{width:"20",height:"8",x:"2",y:"8",rx:"2"}],["path",{d:"M18 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const F_=["svg",t,[["path",{d:"M4.9 16.1C1 12.2 1 5.8 4.9 1.9"}],["path",{d:"M7.8 4.7a6.14 6.14 0 0 0-.8 7.5"}],["circle",{cx:"12",cy:"9",r:"2"}],["path",{d:"M16.2 4.8c2 2 2.26 5.11.8 7.47"}],["path",{d:"M19.1 1.9a9.96 9.96 0 0 1 0 14.1"}],["path",{d:"M9.5 18h5"}],["path",{d:"m8 22 4-11 4 11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B_=["svg",t,[["path",{d:"M4.9 19.1C1 15.2 1 8.8 4.9 4.9"}],["path",{d:"M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"}],["circle",{cx:"12",cy:"12",r:"2"}],["path",{d:"M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"}],["path",{d:"M19.1 4.9C23 8.8 23 15.1 19.1 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const q_=["svg",t,[["path",{d:"M20.34 17.52a10 10 0 1 0-2.82 2.82"}],["circle",{cx:"19",cy:"19",r:"2"}],["path",{d:"m13.41 13.41 4.18 4.18"}],["circle",{cx:"12",cy:"12",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const G_=["svg",t,[["path",{d:"M5 15h14"}],["path",{d:"M5 9h14"}],["path",{d:"m14 20-5-5 6-6-5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j_=["svg",t,[["path",{d:"M22 17a10 10 0 0 0-20 0"}],["path",{d:"M6 17a6 6 0 0 1 12 0"}],["path",{d:"M10 17a2 2 0 0 1 4 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const X_=["svg",t,[["path",{d:"M17 5c0-1.7-1.3-3-3-3s-3 1.3-3 3c0 .8.3 1.5.8 2H11c-3.9 0-7 3.1-7 7c0 2.2 1.8 4 4 4"}],["path",{d:"M16.8 3.9c.3-.3.6-.5 1-.7 1.5-.6 3.3.1 3.9 1.6.6 1.5-.1 3.3-1.6 3.9l1.6 2.8c.2.3.2.7.2 1-.2.8-.9 1.2-1.7 1.1 0 0-1.6-.3-2.7-.6H17c-1.7 0-3 1.3-3 3"}],["path",{d:"M13.2 18a3 3 0 0 0-2.2-5"}],["path",{d:"M13 22H4a2 2 0 0 1 0-4h12"}],["path",{d:"M16 9h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const z_=["svg",t,[["rect",{width:"12",height:"20",x:"6",y:"2",rx:"2"}],["rect",{width:"20",height:"12",x:"2",y:"6",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $_=["svg",t,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M12 6.5v11"}],["path",{d:"M15 9.4a4 4 0 1 0 0 5.2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Z_=["svg",t,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M8 12h5"}],["path",{d:"M16 9.5a4 4 0 1 0 0 5.2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const W_=["svg",t,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M8 7h8"}],["path",{d:"M12 17.5 8 15h1a4 4 0 0 0 0-8"}],["path",{d:"M8 11h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const J_=["svg",t,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"m12 10 3-3"}],["path",{d:"m9 7 3 3v7.5"}],["path",{d:"M9 11h6"}],["path",{d:"M9 15h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y_=["svg",t,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M8 13h5"}],["path",{d:"M10 17V9.5a2.5 2.5 0 0 1 5 0"}],["path",{d:"M8 17h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const K_=["svg",t,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M8 15h5"}],["path",{d:"M8 11h5a2 2 0 1 0 0-4h-3v10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Q_=["svg",t,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M10 17V7h5"}],["path",{d:"M10 11h4"}],["path",{d:"M8 15h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tT=["svg",t,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M14 8H8"}],["path",{d:"M16 12H8"}],["path",{d:"M13 16H8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eT=["svg",t,[["path",{d:"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"}],["path",{d:"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"}],["path",{d:"M12 17.5v-11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vs=["svg",t,[["rect",{width:"20",height:"12",x:"2",y:"6",rx:"2"}],["path",{d:"M12 12h.01"}],["path",{d:"M17 12h.01"}],["path",{d:"M7 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aT=["svg",t,[["rect",{width:"20",height:"12",x:"2",y:"6",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sT=["svg",t,[["rect",{width:"12",height:"20",x:"6",y:"2",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iT=["svg",t,[["path",{d:"M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5"}],["path",{d:"M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.784 1.784 0 0 0 0-1.775l-1.226-2.12"}],["path",{d:"m14 16-3 3 3 3"}],["path",{d:"M8.293 13.596 7.196 9.5 3.1 10.598"}],["path",{d:"m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843"}],["path",{d:"m13.378 9.633 4.096 1.098 1.097-4.096"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oT=["svg",t,[["path",{d:"m15 14 5-5-5-5"}],["path",{d:"M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nT=["svg",t,[["circle",{cx:"12",cy:"17",r:"1"}],["path",{d:"M21 7v6h-6"}],["path",{d:"M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rT=["svg",t,[["path",{d:"M21 7v6h-6"}],["path",{d:"M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hT=["svg",t,[["path",{d:"M3 2v6h6"}],["path",{d:"M21 12A9 9 0 0 0 6 5.3L3 8"}],["path",{d:"M21 22v-6h-6"}],["path",{d:"M3 12a9 9 0 0 0 15 6.7l3-2.7"}],["circle",{cx:"12",cy:"12",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cT=["svg",t,[["path",{d:"M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}],["path",{d:"M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"}],["path",{d:"M16 16h5v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dT=["svg",t,[["path",{d:"M21 8L18.74 5.74A9.75 9.75 0 0 0 12 3C11 3 10.03 3.16 9.13 3.47"}],["path",{d:"M8 16H3v5"}],["path",{d:"M3 12C3 9.51 4 7.26 5.64 5.64"}],["path",{d:"m3 16 2.26 2.26A9.75 9.75 0 0 0 12 21c2.49 0 4.74-1 6.36-2.64"}],["path",{d:"M21 12c0 1-.16 1.97-.47 2.87"}],["path",{d:"M21 3v5h-5"}],["path",{d:"M22 22 2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pT=["svg",t,[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"}],["path",{d:"M8 16H3v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lT=["svg",t,[["path",{d:"M5 6a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6Z"}],["path",{d:"M5 10h14"}],["path",{d:"M15 7v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const MT=["svg",t,[["path",{d:"M17 3v10"}],["path",{d:"m12.67 5.5 8.66 5"}],["path",{d:"m12.67 10.5 8.66-5"}],["path",{d:"M9 17a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gT=["svg",t,[["path",{d:"M4 7V4h16v3"}],["path",{d:"M5 20h6"}],["path",{d:"M13 4 8 20"}],["path",{d:"m15 15 5 5"}],["path",{d:"m20 15-5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vT=["svg",t,[["path",{d:"m17 2 4 4-4 4"}],["path",{d:"M3 11v-1a4 4 0 0 1 4-4h14"}],["path",{d:"m7 22-4-4 4-4"}],["path",{d:"M21 13v1a4 4 0 0 1-4 4H3"}],["path",{d:"M11 10h1v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uT=["svg",t,[["path",{d:"m2 9 3-3 3 3"}],["path",{d:"M13 18H7a2 2 0 0 1-2-2V6"}],["path",{d:"m22 15-3 3-3-3"}],["path",{d:"M11 6h6a2 2 0 0 1 2 2v10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mT=["svg",t,[["path",{d:"m17 2 4 4-4 4"}],["path",{d:"M3 11v-1a4 4 0 0 1 4-4h14"}],["path",{d:"m7 22-4-4 4-4"}],["path",{d:"M21 13v1a4 4 0 0 1-4 4H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _T=["svg",t,[["path",{d:"M14 14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2"}],["path",{d:"M14 4a2 2 0 0 1 2-2"}],["path",{d:"M16 10a2 2 0 0 1-2-2"}],["path",{d:"M20 14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2"}],["path",{d:"M20 2a2 2 0 0 1 2 2"}],["path",{d:"M22 8a2 2 0 0 1-2 2"}],["path",{d:"m3 7 3 3 3-3"}],["path",{d:"M6 10V5a 3 3 0 0 1 3-3h1"}],["rect",{x:"2",y:"14",width:"8",height:"8",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const TT=["svg",t,[["path",{d:"M14 4a2 2 0 0 1 2-2"}],["path",{d:"M16 10a2 2 0 0 1-2-2"}],["path",{d:"M20 2a2 2 0 0 1 2 2"}],["path",{d:"M22 8a2 2 0 0 1-2 2"}],["path",{d:"m3 7 3 3 3-3"}],["path",{d:"M6 10V5a3 3 0 0 1 3-3h1"}],["rect",{x:"2",y:"14",width:"8",height:"8",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yT=["svg",t,[["polyline",{points:"7 17 2 12 7 7"}],["polyline",{points:"12 17 7 12 12 7"}],["path",{d:"M22 18v-2a4 4 0 0 0-4-4H7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fT=["svg",t,[["polyline",{points:"9 17 4 12 9 7"}],["path",{d:"M20 18v-2a4 4 0 0 0-4-4H4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ET=["svg",t,[["polygon",{points:"11 19 2 12 11 5 11 19"}],["polygon",{points:"22 19 13 12 22 5 22 19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xT=["svg",t,[["path",{d:"M12 11.22C11 9.997 10 9 10 8a2 2 0 0 1 4 0c0 1-.998 2.002-2.01 3.22"}],["path",{d:"m12 18 2.57-3.5"}],["path",{d:"M6.243 9.016a7 7 0 0 1 11.507-.009"}],["path",{d:"M9.35 14.53 12 11.22"}],["path",{d:"M9.35 14.53C7.728 12.246 6 10.221 6 7a6 5 0 0 1 12 0c-.005 3.22-1.778 5.235-3.43 7.5l3.557 4.527a1 1 0 0 1-.203 1.43l-1.894 1.36a1 1 0 0 1-1.384-.215L12 18l-2.679 3.593a1 1 0 0 1-1.39.213l-1.865-1.353a1 1 0 0 1-.203-1.422z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const LT=["svg",t,[["path",{d:"M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"}],["path",{d:"m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"}],["path",{d:"M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"}],["path",{d:"M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ST=["svg",t,[["polyline",{points:"3.5 2 6.5 12.5 18 12.5"}],["line",{x1:"9.5",x2:"5.5",y1:"12.5",y2:"20"}],["line",{x1:"15",x2:"18.5",y1:"12.5",y2:"20"}],["path",{d:"M2.75 18a13 13 0 0 0 18.5 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OT=["svg",t,[["path",{d:"M6 19V5"}],["path",{d:"M10 19V6.8"}],["path",{d:"M14 19v-7.8"}],["path",{d:"M18 5v4"}],["path",{d:"M18 19v-6"}],["path",{d:"M22 19V9"}],["path",{d:"M2 19V9a4 4 0 0 1 4-4c2 0 4 1.33 6 4s4 4 6 4a4 4 0 1 0-3-6.65"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ds=["svg",t,[["path",{d:"M16.466 7.5C15.643 4.237 13.952 2 12 2 9.239 2 7 6.477 7 12s2.239 10 5 10c.342 0 .677-.069 1-.2"}],["path",{d:"m15.194 13.707 3.814 1.86-1.86 3.814"}],["path",{d:"M19 15.57c-1.804.885-4.274 1.43-7 1.43-5.523 0-10-2.239-10-5s4.477-5 10-5c4.838 0 8.873 1.718 9.8 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wT=["svg",t,[["path",{d:"M20 9V7a2 2 0 0 0-2-2h-6"}],["path",{d:"m15 2-3 3 3 3"}],["path",{d:"M20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bT=["svg",t,[["path",{d:"M12 5H6a2 2 0 0 0-2 2v3"}],["path",{d:"m9 8 3-3-3-3"}],["path",{d:"M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AT=["svg",t,[["path",{d:"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"}],["path",{d:"M21 3v5h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const IT=["svg",t,[["circle",{cx:"6",cy:"19",r:"3"}],["path",{d:"M9 19h8.5c.4 0 .9-.1 1.3-.2"}],["path",{d:"M5.2 5.2A3.5 3.53 0 0 0 6.5 12H12"}],["path",{d:"m2 2 20 20"}],["path",{d:"M21 15.3a3.5 3.5 0 0 0-3.3-3.3"}],["path",{d:"M15 5h-4.3"}],["circle",{cx:"18",cy:"5",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const RT=["svg",t,[["circle",{cx:"6",cy:"19",r:"3"}],["path",{d:"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"}],["circle",{cx:"18",cy:"5",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const CT=["svg",t,[["rect",{width:"20",height:"8",x:"2",y:"14",rx:"2"}],["path",{d:"M6.01 18H6"}],["path",{d:"M10.01 18H10"}],["path",{d:"M15 10v4"}],["path",{d:"M17.84 7.17a4 4 0 0 0-5.66 0"}],["path",{d:"M20.66 4.34a8 8 0 0 0-11.31 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Us=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 12h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fs=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M21 9H3"}],["path",{d:"M21 15H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kT=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M21 7.5H3"}],["path",{d:"M21 12H3"}],["path",{d:"M21 16.5H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const HT=["svg",t,[["path",{d:"M4 11a9 9 0 0 1 9 9"}],["path",{d:"M4 4a16 16 0 0 1 16 16"}],["circle",{cx:"5",cy:"19",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const PT=["svg",t,[["path",{d:"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"}],["path",{d:"m14.5 12.5 2-2"}],["path",{d:"m11.5 9.5 2-2"}],["path",{d:"m8.5 6.5 2-2"}],["path",{d:"m17.5 15.5 2-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const NT=["svg",t,[["path",{d:"M6 11h8a4 4 0 0 0 0-8H9v18"}],["path",{d:"M6 15h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const VT=["svg",t,[["path",{d:"M22 18H2a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4Z"}],["path",{d:"M21 14 10 2 3 14h18Z"}],["path",{d:"M10 2v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DT=["svg",t,[["path",{d:"M7 21h10"}],["path",{d:"M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"}],["path",{d:"M11.38 12a2.4 2.4 0 0 1-.4-4.77 2.4 2.4 0 0 1 3.2-2.77 2.4 2.4 0 0 1 3.47-.63 2.4 2.4 0 0 1 3.37 3.37 2.4 2.4 0 0 1-1.1 3.7 2.51 2.51 0 0 1 .03 1.1"}],["path",{d:"m13 12 4-4"}],["path",{d:"M10.9 7.25A3.99 3.99 0 0 0 4 10c0 .73.2 1.41.54 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UT=["svg",t,[["path",{d:"m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777"}],["path",{d:"M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25"}],["path",{d:"M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9"}],["path",{d:"m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2"}],["rect",{width:"20",height:"4",x:"2",y:"11",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const FT=["svg",t,[["path",{d:"M4 10a7.31 7.31 0 0 0 10 10Z"}],["path",{d:"m9 15 3-3"}],["path",{d:"M17 13a6 6 0 0 0-6-6"}],["path",{d:"M21 13A10 10 0 0 0 11 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const BT=["svg",t,[["path",{d:"M13 7 9 3 5 7l4 4"}],["path",{d:"m17 11 4 4-4 4-4-4"}],["path",{d:"m8 12 4 4 6-6-4-4Z"}],["path",{d:"m16 8 3-3"}],["path",{d:"M9 21a6 6 0 0 0-6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qT=["svg",t,[["path",{d:"M10 2v3a1 1 0 0 0 1 1h5"}],["path",{d:"M18 18v-6a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6"}],["path",{d:"M18 22H4a2 2 0 0 1-2-2V6"}],["path",{d:"M8 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9.172a2 2 0 0 1 1.414.586l2.828 2.828A2 2 0 0 1 22 6.828V16a2 2 0 0 1-2.01 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const GT=["svg",t,[["path",{d:"M13 13H8a1 1 0 0 0-1 1v7"}],["path",{d:"M14 8h1"}],["path",{d:"M17 21v-4"}],["path",{d:"m2 2 20 20"}],["path",{d:"M20.41 20.41A2 2 0 0 1 19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 .59-1.41"}],["path",{d:"M29.5 11.5s5 5 4 5"}],["path",{d:"M9 3h6.2a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jT=["svg",t,[["path",{d:"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"}],["path",{d:"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"}],["path",{d:"M7 3v4a1 1 0 0 0 1 1h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bs=["svg",t,[["path",{d:"M5 7v11a1 1 0 0 0 1 1h11"}],["path",{d:"M5.293 18.707 11 13"}],["circle",{cx:"19",cy:"19",r:"2"}],["circle",{cx:"5",cy:"5",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const XT=["svg",t,[["path",{d:"m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"}],["path",{d:"m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"}],["path",{d:"M7 21h10"}],["path",{d:"M12 3v18"}],["path",{d:"M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zT=["svg",t,[["path",{d:"M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"}],["path",{d:"M14 15H9v-5"}],["path",{d:"M16 3h5v5"}],["path",{d:"M21 3 9 15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $T=["svg",t,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["path",{d:"M8 7v10"}],["path",{d:"M12 7v10"}],["path",{d:"M17 7v10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ZT=["svg",t,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["circle",{cx:"12",cy:"12",r:"1"}],["path",{d:"M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const WT=["svg",t,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["path",{d:"M8 14s1.5 2 4 2 4-2 4-2"}],["path",{d:"M9 9h.01"}],["path",{d:"M15 9h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const JT=["svg",t,[["path",{d:"M11.246 16.657a1 1 0 0 0 1.508 0l3.57-4.101A2.75 2.75 0 1 0 12 9.168a2.75 2.75 0 1 0-4.324 3.388z"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const YT=["svg",t,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["path",{d:"M7 12h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const KT=["svg",t,[["path",{d:"M17 12v4a1 1 0 0 1-1 1h-4"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M17 8V7"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M7 17h.01"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["rect",{x:"7",y:"7",width:"5",height:"5",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const QT=["svg",t,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"m16 16-1.9-1.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ty=["svg",t,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["path",{d:"M7 8h8"}],["path",{d:"M7 12h10"}],["path",{d:"M7 16h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ey=["svg",t,[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ay=["svg",t,[["path",{d:"M14 22v-4a2 2 0 1 0-4 0v4"}],["path",{d:"m18 10 3.447 1.724a1 1 0 0 1 .553.894V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7.382a1 1 0 0 1 .553-.894L6 10"}],["path",{d:"M18 5v17"}],["path",{d:"m4 6 7.106-3.553a2 2 0 0 1 1.788 0L20 6"}],["path",{d:"M6 5v17"}],["circle",{cx:"12",cy:"9",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sy=["svg",t,[["path",{d:"M5.42 9.42 8 12"}],["circle",{cx:"4",cy:"8",r:"2"}],["path",{d:"m14 6-8.58 8.58"}],["circle",{cx:"4",cy:"16",r:"2"}],["path",{d:"M10.8 14.8 14 18"}],["path",{d:"M16 12h-2"}],["path",{d:"M22 12h-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iy=["svg",t,[["circle",{cx:"6",cy:"6",r:"3"}],["path",{d:"M8.12 8.12 12 12"}],["path",{d:"M20 4 8.12 15.88"}],["circle",{cx:"6",cy:"18",r:"3"}],["path",{d:"M14.8 14.8 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oy=["svg",t,[["path",{d:"M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3"}],["path",{d:"M8 21h8"}],["path",{d:"M12 17v4"}],["path",{d:"m22 3-5 5"}],["path",{d:"m17 3 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ny=["svg",t,[["path",{d:"M13 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3"}],["path",{d:"M8 21h8"}],["path",{d:"M12 17v4"}],["path",{d:"m17 8 5-5"}],["path",{d:"M17 3h5v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ry=["svg",t,[["path",{d:"M15 12h-5"}],["path",{d:"M15 8h-5"}],["path",{d:"M19 17V5a2 2 0 0 0-2-2H4"}],["path",{d:"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hy=["svg",t,[["path",{d:"M19 17V5a2 2 0 0 0-2-2H4"}],["path",{d:"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cy=["svg",t,[["path",{d:"m8 11 2 2 4-4"}],["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dy=["svg",t,[["path",{d:"m13 13.5 2-2.5-2-2.5"}],["path",{d:"m21 21-4.3-4.3"}],["path",{d:"M9 8.5 7 11l2 2.5"}],["circle",{cx:"11",cy:"11",r:"8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const py=["svg",t,[["path",{d:"m13.5 8.5-5 5"}],["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ly=["svg",t,[["path",{d:"m13.5 8.5-5 5"}],["path",{d:"m8.5 8.5 5 5"}],["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const My=["svg",t,[["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gy=["svg",t,[["path",{d:"M16 5a4 3 0 0 0-8 0c0 4 8 3 8 7a4 3 0 0 1-8 0"}],["path",{d:"M8 19a4 3 0 0 0 8 0c0-4-8-3-8-7a4 3 0 0 1 8 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qs=["svg",t,[["path",{d:"M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z"}],["path",{d:"M6 12h16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vy=["svg",t,[["rect",{x:"14",y:"14",width:"8",height:"8",rx:"2"}],["rect",{x:"2",y:"2",width:"8",height:"8",rx:"2"}],["path",{d:"M7 14v1a2 2 0 0 0 2 2h1"}],["path",{d:"M14 7h1a2 2 0 0 1 2 2v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uy=["svg",t,[["path",{d:"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"}],["path",{d:"m21.854 2.147-10.94 10.939"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const my=["svg",t,[["line",{x1:"3",x2:"21",y1:"12",y2:"12"}],["polyline",{points:"8 8 12 4 16 8"}],["polyline",{points:"16 16 12 20 8 16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _y=["svg",t,[["line",{x1:"12",x2:"12",y1:"3",y2:"21"}],["polyline",{points:"8 8 4 12 8 16"}],["polyline",{points:"16 16 20 12 16 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ty=["svg",t,[["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"M4.5 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-.5"}],["path",{d:"M4.5 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-.5"}],["path",{d:"M6 6h.01"}],["path",{d:"M6 18h.01"}],["path",{d:"m15.7 13.4-.9-.3"}],["path",{d:"m9.2 10.9-.9-.3"}],["path",{d:"m10.6 15.7.3-.9"}],["path",{d:"m13.6 15.7-.4-1"}],["path",{d:"m10.8 9.3-.4-1"}],["path",{d:"m8.3 13.6 1-.4"}],["path",{d:"m14.7 10.8 1-.4"}],["path",{d:"m13.4 8.3-.3.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yy=["svg",t,[["path",{d:"M6 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"}],["path",{d:"M6 14H4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2"}],["path",{d:"M6 6h.01"}],["path",{d:"M6 18h.01"}],["path",{d:"m13 6-4 6h6l-4 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fy=["svg",t,[["path",{d:"M7 2h13a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-5"}],["path",{d:"M10 10 2.5 2.5C2 2 2 2.5 2 5v3a2 2 0 0 0 2 2h6z"}],["path",{d:"M22 17v-1a2 2 0 0 0-2-2h-1"}],["path",{d:"M4 14a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h16.5l1-.5.5.5-8-8H4z"}],["path",{d:"M6 18h.01"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ey=["svg",t,[["rect",{width:"20",height:"8",x:"2",y:"2",rx:"2",ry:"2"}],["rect",{width:"20",height:"8",x:"2",y:"14",rx:"2",ry:"2"}],["line",{x1:"6",x2:"6.01",y1:"6",y2:"6"}],["line",{x1:"6",x2:"6.01",y1:"18",y2:"18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xy=["svg",t,[["path",{d:"M20 7h-9"}],["path",{d:"M14 17H5"}],["circle",{cx:"17",cy:"17",r:"3"}],["circle",{cx:"7",cy:"7",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ly=["svg",t,[["path",{d:"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"}],["circle",{cx:"12",cy:"12",r:"3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sy=["svg",t,[["path",{d:"M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"}],["rect",{x:"3",y:"14",width:"7",height:"7",rx:"1"}],["circle",{cx:"17.5",cy:"17.5",r:"3.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Oy=["svg",t,[["circle",{cx:"18",cy:"5",r:"3"}],["circle",{cx:"6",cy:"12",r:"3"}],["circle",{cx:"18",cy:"19",r:"3"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wy=["svg",t,[["path",{d:"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"}],["polyline",{points:"16 6 12 2 8 6"}],["line",{x1:"12",x2:"12",y1:"2",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const by=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["line",{x1:"3",x2:"21",y1:"9",y2:"9"}],["line",{x1:"3",x2:"21",y1:"15",y2:"15"}],["line",{x1:"9",x2:"9",y1:"9",y2:"21"}],["line",{x1:"15",x2:"15",y1:"9",y2:"21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ay=["svg",t,[["path",{d:"M14 11a2 2 0 1 1-4 0 4 4 0 0 1 8 0 6 6 0 0 1-12 0 8 8 0 0 1 16 0 10 10 0 1 1-20 0 11.93 11.93 0 0 1 2.42-7.22 2 2 0 1 1 3.16 2.44"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Iy=["svg",t,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"M12 8v4"}],["path",{d:"M12 16h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ry=["svg",t,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m4.243 5.21 14.39 12.472"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cy=["svg",t,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m9 12 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ky=["svg",t,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"M8 12h.01"}],["path",{d:"M12 12h.01"}],["path",{d:"M16 12h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hy=["svg",t,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"M12 22V2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Py=["svg",t,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"M9 12h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ny=["svg",t,[["path",{d:"m2 2 20 20"}],["path",{d:"M5 5a1 1 0 0 0-1 1v7c0 5 3.5 7.5 7.67 8.94a1 1 0 0 0 .67.01c2.35-.82 4.48-1.97 5.9-3.71"}],["path",{d:"M9.309 3.652A12.252 12.252 0 0 0 11.24 2.28a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v7a9.784 9.784 0 0 1-.08 1.264"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vy=["svg",t,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"M9 12h6"}],["path",{d:"M12 9v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dy=["svg",t,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"M9.1 9a3 3 0 0 1 5.82 1c0 2-3 3-3 3"}],["path",{d:"M12 17h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gs=["svg",t,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m14.5 9.5-5 5"}],["path",{d:"m9.5 9.5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Uy=["svg",t,[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fy=["svg",t,[["circle",{cx:"12",cy:"12",r:"8"}],["path",{d:"M12 2v7.5"}],["path",{d:"m19 5-5.23 5.23"}],["path",{d:"M22 12h-7.5"}],["path",{d:"m19 19-5.23-5.23"}],["path",{d:"M12 14.5V22"}],["path",{d:"M10.23 13.77 5 19"}],["path",{d:"M9.5 12H2"}],["path",{d:"M10.23 10.23 5 5"}],["circle",{cx:"12",cy:"12",r:"2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const By=["svg",t,[["path",{d:"M12 10.189V14"}],["path",{d:"M12 2v3"}],["path",{d:"M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"}],["path",{d:"M19.38 20A11.6 11.6 0 0 0 21 14l-8.188-3.639a2 2 0 0 0-1.624 0L3 14a11.6 11.6 0 0 0 2.81 7.76"}],["path",{d:"M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qy=["svg",t,[["path",{d:"M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gy=["svg",t,[["path",{d:"M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"}],["path",{d:"M3 6h18"}],["path",{d:"M16 10a4 4 0 0 1-8 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jy=["svg",t,[["path",{d:"m15 11-1 9"}],["path",{d:"m19 11-4-7"}],["path",{d:"M2 11h20"}],["path",{d:"m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"}],["path",{d:"M4.5 15.5h15"}],["path",{d:"m5 11 4-7"}],["path",{d:"m9 11 1 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xy=["svg",t,[["circle",{cx:"8",cy:"21",r:"1"}],["circle",{cx:"19",cy:"21",r:"1"}],["path",{d:"M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zy=["svg",t,[["path",{d:"M2 22v-5l5-5 5 5-5 5z"}],["path",{d:"M9.5 14.5 16 8"}],["path",{d:"m17 2 5 5-.5.5a3.53 3.53 0 0 1-5 0s0 0 0 0a3.53 3.53 0 0 1 0-5L17 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $y=["svg",t,[["path",{d:"m4 4 2.5 2.5"}],["path",{d:"M13.5 6.5a4.95 4.95 0 0 0-7 7"}],["path",{d:"M15 5 5 15"}],["path",{d:"M14 17v.01"}],["path",{d:"M10 16v.01"}],["path",{d:"M13 13v.01"}],["path",{d:"M16 10v.01"}],["path",{d:"M11 20v.01"}],["path",{d:"M17 14v.01"}],["path",{d:"M20 11v.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zy=["svg",t,[["path",{d:"m15 15 6 6m-6-6v4.8m0-4.8h4.8"}],["path",{d:"M9 19.8V15m0 0H4.2M9 15l-6 6"}],["path",{d:"M15 4.2V9m0 0h4.8M15 9l6-6"}],["path",{d:"M9 4.2V9m0 0H4.2M9 9 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wy=["svg",t,[["path",{d:"M12 22v-7l-2-2"}],["path",{d:"M17 8v.8A6 6 0 0 1 13.8 20H10A6.5 6.5 0 0 1 7 8a5 5 0 0 1 10 0Z"}],["path",{d:"m14 14-2 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jy=["svg",t,[["path",{d:"m18 14 4 4-4 4"}],["path",{d:"m18 2 4 4-4 4"}],["path",{d:"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"}],["path",{d:"M2 6h1.972a4 4 0 0 1 3.6 2.2"}],["path",{d:"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yy=["svg",t,[["path",{d:"M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ky=["svg",t,[["path",{d:"M2 20h.01"}],["path",{d:"M7 20v-4"}],["path",{d:"M12 20v-8"}],["path",{d:"M17 20V8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qy=["svg",t,[["path",{d:"M2 20h.01"}],["path",{d:"M7 20v-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tf=["svg",t,[["path",{d:"M2 20h.01"}],["path",{d:"M7 20v-4"}],["path",{d:"M12 20v-8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ef=["svg",t,[["path",{d:"M2 20h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const af=["svg",t,[["path",{d:"M2 20h.01"}],["path",{d:"M7 20v-4"}],["path",{d:"M12 20v-8"}],["path",{d:"M17 20V8"}],["path",{d:"M22 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sf=["svg",t,[["path",{d:"m21 17-2.156-1.868A.5.5 0 0 0 18 15.5v.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1c0-2.545-3.991-3.97-8.5-4a1 1 0 0 0 0 5c4.153 0 4.745-11.295 5.708-13.5a2.5 2.5 0 1 1 3.31 3.284"}],["path",{d:"M3 21h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const of=["svg",t,[["path",{d:"M10 9H4L2 7l2-2h6"}],["path",{d:"M14 5h6l2 2-2 2h-6"}],["path",{d:"M10 22V4a2 2 0 1 1 4 0v18"}],["path",{d:"M8 22h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nf=["svg",t,[["path",{d:"M12 13v8"}],["path",{d:"M12 3v3"}],["path",{d:"M18 6a2 2 0 0 1 1.387.56l2.307 2.22a1 1 0 0 1 0 1.44l-2.307 2.22A2 2 0 0 1 18 13H6a2 2 0 0 1-1.387-.56l-2.306-2.22a1 1 0 0 1 0-1.44l2.306-2.22A2 2 0 0 1 6 6z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rf=["svg",t,[["path",{d:"M7 18v-6a5 5 0 1 1 10 0v6"}],["path",{d:"M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z"}],["path",{d:"M21 12h1"}],["path",{d:"M18.5 4.5 18 5"}],["path",{d:"M2 12h1"}],["path",{d:"M12 2v1"}],["path",{d:"m4.929 4.929.707.707"}],["path",{d:"M12 12v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hf=["svg",t,[["polygon",{points:"19 20 9 12 19 4 19 20"}],["line",{x1:"5",x2:"5",y1:"19",y2:"5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cf=["svg",t,[["polygon",{points:"5 4 15 12 5 20 5 4"}],["line",{x1:"19",x2:"19",y1:"5",y2:"19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const df=["svg",t,[["path",{d:"m12.5 17-.5-1-.5 1h1z"}],["path",{d:"M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z"}],["circle",{cx:"15",cy:"12",r:"1"}],["circle",{cx:"9",cy:"12",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pf=["svg",t,[["rect",{width:"3",height:"8",x:"13",y:"2",rx:"1.5"}],["path",{d:"M19 8.5V10h1.5A1.5 1.5 0 1 0 19 8.5"}],["rect",{width:"3",height:"8",x:"8",y:"14",rx:"1.5"}],["path",{d:"M5 15.5V14H3.5A1.5 1.5 0 1 0 5 15.5"}],["rect",{width:"8",height:"3",x:"14",y:"13",rx:"1.5"}],["path",{d:"M15.5 19H14v1.5a1.5 1.5 0 1 0 1.5-1.5"}],["rect",{width:"8",height:"3",x:"2",y:"8",rx:"1.5"}],["path",{d:"M8.5 5H10V3.5A1.5 1.5 0 1 0 8.5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lf=["svg",t,[["path",{d:"M22 2 2 22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mf=["svg",t,[["path",{d:"M11 16.586V19a1 1 0 0 1-1 1H2L18.37 3.63a1 1 0 1 1 3 3l-9.663 9.663a1 1 0 0 1-1.414 0L8 14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gf=["svg",t,[["line",{x1:"21",x2:"14",y1:"4",y2:"4"}],["line",{x1:"10",x2:"3",y1:"4",y2:"4"}],["line",{x1:"21",x2:"12",y1:"12",y2:"12"}],["line",{x1:"8",x2:"3",y1:"12",y2:"12"}],["line",{x1:"21",x2:"16",y1:"20",y2:"20"}],["line",{x1:"12",x2:"3",y1:"20",y2:"20"}],["line",{x1:"14",x2:"14",y1:"2",y2:"6"}],["line",{x1:"8",x2:"8",y1:"10",y2:"14"}],["line",{x1:"16",x2:"16",y1:"18",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const js=["svg",t,[["line",{x1:"4",x2:"4",y1:"21",y2:"14"}],["line",{x1:"4",x2:"4",y1:"10",y2:"3"}],["line",{x1:"12",x2:"12",y1:"21",y2:"12"}],["line",{x1:"12",x2:"12",y1:"8",y2:"3"}],["line",{x1:"20",x2:"20",y1:"21",y2:"16"}],["line",{x1:"20",x2:"20",y1:"12",y2:"3"}],["line",{x1:"2",x2:"6",y1:"14",y2:"14"}],["line",{x1:"10",x2:"14",y1:"8",y2:"8"}],["line",{x1:"18",x2:"22",y1:"16",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vf=["svg",t,[["rect",{width:"14",height:"20",x:"5",y:"2",rx:"2",ry:"2"}],["path",{d:"M12.667 8 10 12h4l-2.667 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uf=["svg",t,[["rect",{width:"7",height:"12",x:"2",y:"6",rx:"1"}],["path",{d:"M13 8.32a7.43 7.43 0 0 1 0 7.36"}],["path",{d:"M16.46 6.21a11.76 11.76 0 0 1 0 11.58"}],["path",{d:"M19.91 4.1a15.91 15.91 0 0 1 .01 15.8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mf=["svg",t,[["rect",{width:"14",height:"20",x:"5",y:"2",rx:"2",ry:"2"}],["path",{d:"M12 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _f=["svg",t,[["path",{d:"M22 11v1a10 10 0 1 1-9-10"}],["path",{d:"M8 14s1.5 2 4 2 4-2 4-2"}],["line",{x1:"9",x2:"9.01",y1:"9",y2:"9"}],["line",{x1:"15",x2:"15.01",y1:"9",y2:"9"}],["path",{d:"M16 5h6"}],["path",{d:"M19 2v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tf=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M8 14s1.5 2 4 2 4-2 4-2"}],["line",{x1:"9",x2:"9.01",y1:"9",y2:"9"}],["line",{x1:"15",x2:"15.01",y1:"9",y2:"9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yf=["svg",t,[["path",{d:"M2 13a6 6 0 1 0 12 0 4 4 0 1 0-8 0 2 2 0 0 0 4 0"}],["circle",{cx:"10",cy:"13",r:"8"}],["path",{d:"M2 21h12c4.4 0 8-3.6 8-8V7a2 2 0 1 0-4 0v6"}],["path",{d:"M18 3 19.1 5.2"}],["path",{d:"M22 3 20.9 5.2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ff=["svg",t,[["line",{x1:"2",x2:"22",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"2",y2:"22"}],["path",{d:"m20 16-4-4 4-4"}],["path",{d:"m4 8 4 4-4 4"}],["path",{d:"m16 4-4 4-4-4"}],["path",{d:"m8 20 4-4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ef=["svg",t,[["path",{d:"M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"}],["path",{d:"M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"}],["path",{d:"M4 18v2"}],["path",{d:"M20 18v2"}],["path",{d:"M12 4v9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xf=["svg",t,[["path",{d:"M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"}],["path",{d:"M7 21h10"}],["path",{d:"M19.5 12 22 6"}],["path",{d:"M16.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.73 1.62"}],["path",{d:"M11.25 3c.27.1.8.53.74 1.36-.05.83-.93 1.2-.98 2.02-.06.78.33 1.24.72 1.62"}],["path",{d:"M6.25 3c.27.1.8.53.75 1.36-.06.83-.93 1.2-1 2.02-.05.78.34 1.24.74 1.62"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lf=["svg",t,[["path",{d:"M22 17v1c0 .5-.5 1-1 1H3c-.5 0-1-.5-1-1v-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sf=["svg",t,[["path",{d:"M5 9c-1.5 1.5-3 3.2-3 5.5A5.5 5.5 0 0 0 7.5 20c1.8 0 3-.5 4.5-2 1.5 1.5 2.7 2 4.5 2a5.5 5.5 0 0 0 5.5-5.5c0-2.3-1.5-4-3-5.5l-7-7-7 7Z"}],["path",{d:"M12 18v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Of=["svg",t,[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xs=["svg",t,[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"}],["path",{d:"M20 3v4"}],["path",{d:"M22 5h-4"}],["path",{d:"M4 17v2"}],["path",{d:"M5 18H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wf=["svg",t,[["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2"}],["path",{d:"M12 6h.01"}],["circle",{cx:"12",cy:"14",r:"4"}],["path",{d:"M12 14h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bf=["svg",t,[["path",{d:"M8.8 20v-4.1l1.9.2a2.3 2.3 0 0 0 2.164-2.1V8.3A5.37 5.37 0 0 0 2 8.25c0 2.8.656 3.054 1 4.55a5.77 5.77 0 0 1 .029 2.758L2 20"}],["path",{d:"M19.8 17.8a7.5 7.5 0 0 0 .003-10.603"}],["path",{d:"M17 15a3.5 3.5 0 0 0-.025-4.975"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Af=["svg",t,[["path",{d:"m6 16 6-12 6 12"}],["path",{d:"M8 12h8"}],["path",{d:"M4 21c1.1 0 1.1-1 2.3-1s1.1 1 2.3 1c1.1 0 1.1-1 2.3-1 1.1 0 1.1 1 2.3 1 1.1 0 1.1-1 2.3-1 1.1 0 1.1 1 2.3 1 1.1 0 1.1-1 2.3-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const If=["svg",t,[["path",{d:"m6 16 6-12 6 12"}],["path",{d:"M8 12h8"}],["path",{d:"m16 20 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rf=["svg",t,[["circle",{cx:"19",cy:"5",r:"2"}],["circle",{cx:"5",cy:"19",r:"2"}],["path",{d:"M5 17A12 12 0 0 1 17 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cf=["svg",t,[["path",{d:"M16 3h5v5"}],["path",{d:"M8 3H3v5"}],["path",{d:"M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"}],["path",{d:"m15 9 6-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kf=["svg",t,[["path",{d:"M3 3h.01"}],["path",{d:"M7 5h.01"}],["path",{d:"M11 7h.01"}],["path",{d:"M3 7h.01"}],["path",{d:"M7 9h.01"}],["path",{d:"M3 11h.01"}],["rect",{width:"4",height:"4",x:"15",y:"5"}],["path",{d:"m19 9 2 2v10c0 .6-.4 1-1 1h-6c-.6 0-1-.4-1-1V11l2-2"}],["path",{d:"m13 14 8-2"}],["path",{d:"m13 19 8-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hf=["svg",t,[["path",{d:"M7 20h10"}],["path",{d:"M10 20c5.5-2.5.8-6.4 3-10"}],["path",{d:"M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"}],["path",{d:"M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zs=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M17 12h-2l-2 5-2-10-2 5H7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $s=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m16 8-8 8"}],["path",{d:"M16 16H8V8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zs=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m8 8 8 8"}],["path",{d:"M16 8v8H8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ws=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M12 8v8"}],["path",{d:"m8 12 4 4 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Js=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m12 8-4 4 4 4"}],["path",{d:"M16 12H8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ys=["svg",t,[["path",{d:"M13 21h6a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6"}],["path",{d:"m3 21 9-9"}],["path",{d:"M9 21H3v-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ks=["svg",t,[["path",{d:"M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"}],["path",{d:"m21 21-9-9"}],["path",{d:"M21 15v6h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qs=["svg",t,[["path",{d:"M13 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6"}],["path",{d:"m3 3 9 9"}],["path",{d:"M3 9V3h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ti=["svg",t,[["path",{d:"M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6"}],["path",{d:"m21 3-9 9"}],["path",{d:"M15 3h6v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ei=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M8 12h8"}],["path",{d:"m12 16 4-4-4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ai=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M8 16V8h8"}],["path",{d:"M16 16 8 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const si=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M8 8h8v8"}],["path",{d:"m8 16 8-8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ii=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m16 12-4-4-4 4"}],["path",{d:"M12 16V8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oi=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M12 8v8"}],["path",{d:"m8.5 14 7-4"}],["path",{d:"m8.5 10 7 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ni=["svg",t,[["path",{d:"M4 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2"}],["path",{d:"M10 22H8"}],["path",{d:"M16 22h-2"}],["circle",{cx:"8",cy:"8",r:"2"}],["path",{d:"M9.414 9.414 12 12"}],["path",{d:"M14.8 14.8 18 18"}],["circle",{cx:"8",cy:"16",r:"2"}],["path",{d:"m18 6-8.586 8.586"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n2=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 8h7"}],["path",{d:"M8 12h6"}],["path",{d:"M11 16h5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ri=["svg",t,[["path",{d:"M21 10.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.5"}],["path",{d:"m9 11 3 3L22 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hi=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m9 12 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ci=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m16 10-4 4-4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const di=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m14 16-4-4 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pi=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m10 8 4 4-4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const li=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m8 14 4-4 4 4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mi=["svg",t,[["path",{d:"M10 9.5 8 12l2 2.5"}],["path",{d:"m14 9.5 2 2.5-2 2.5"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pf=["svg",t,[["path",{d:"M10 9.5 8 12l2 2.5"}],["path",{d:"M14 21h1"}],["path",{d:"m14 9.5 2 2.5-2 2.5"}],["path",{d:"M5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2"}],["path",{d:"M9 21h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nf=["svg",t,[["path",{d:"M5 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2"}],["path",{d:"M9 21h1"}],["path",{d:"M14 21h1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gi=["svg",t,[["path",{d:"M8 7v7"}],["path",{d:"M12 7v4"}],["path",{d:"M16 7v9"}],["path",{d:"M5 3a2 2 0 0 0-2 2"}],["path",{d:"M9 3h1"}],["path",{d:"M14 3h1"}],["path",{d:"M19 3a2 2 0 0 1 2 2"}],["path",{d:"M21 9v1"}],["path",{d:"M21 14v1"}],["path",{d:"M21 19a2 2 0 0 1-2 2"}],["path",{d:"M14 21h1"}],["path",{d:"M9 21h1"}],["path",{d:"M5 21a2 2 0 0 1-2-2"}],["path",{d:"M3 14v1"}],["path",{d:"M3 9v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vi=["svg",t,[["path",{d:"M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z"}],["path",{d:"M5 3a2 2 0 0 0-2 2"}],["path",{d:"M19 3a2 2 0 0 1 2 2"}],["path",{d:"M5 21a2 2 0 0 1-2-2"}],["path",{d:"M9 3h1"}],["path",{d:"M9 21h2"}],["path",{d:"M14 3h1"}],["path",{d:"M3 9v1"}],["path",{d:"M21 9v2"}],["path",{d:"M3 14v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ui=["svg",t,[["path",{d:"M5 3a2 2 0 0 0-2 2"}],["path",{d:"M19 3a2 2 0 0 1 2 2"}],["path",{d:"M21 19a2 2 0 0 1-2 2"}],["path",{d:"M5 21a2 2 0 0 1-2-2"}],["path",{d:"M9 3h1"}],["path",{d:"M9 21h1"}],["path",{d:"M14 3h1"}],["path",{d:"M14 21h1"}],["path",{d:"M3 9v1"}],["path",{d:"M21 9v1"}],["path",{d:"M3 14v1"}],["path",{d:"M21 14v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mi=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12"}],["line",{x1:"12",x2:"12",y1:"16",y2:"16"}],["line",{x1:"12",x2:"12",y1:"8",y2:"8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _i=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["circle",{cx:"12",cy:"12",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ti=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 10h10"}],["path",{d:"M7 14h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yi=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"M9 17c2 0 2.8-1 2.8-2.8V10c0-2 1-3.3 3.2-3"}],["path",{d:"M9 11.2h5.7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fi=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M8 7v7"}],["path",{d:"M12 7v4"}],["path",{d:"M16 7v9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ei=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 7v10"}],["path",{d:"M11 7v10"}],["path",{d:"m15 7 2 10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xi=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M8 16V8l4 4 4-4v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Li=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 8h10"}],["path",{d:"M7 12h10"}],["path",{d:"M7 16h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Si=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M8 12h8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Oi=["svg",t,[["path",{d:"M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z"}],["path",{d:"M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wi=["svg",t,[["path",{d:"M3.6 3.6A2 2 0 0 1 5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-.59 1.41"}],["path",{d:"M3 8.7V19a2 2 0 0 0 2 2h10.3"}],["path",{d:"m2 2 20 20"}],["path",{d:"M13 13a3 3 0 1 0 0-6H9v2"}],["path",{d:"M9 17v-2.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bi=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M9 17V7h4a3 3 0 0 1 0 6H9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const he=["svg",t,[["path",{d:"M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"}],["path",{d:"M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ai=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m15 9-6 6"}],["path",{d:"M9 9h.01"}],["path",{d:"M15 15h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ii=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M7 7h10"}],["path",{d:"M10 7v10"}],["path",{d:"M16 17a2 2 0 0 1-2-2V7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ri=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M12 12H9.5a2.5 2.5 0 0 1 0-5H17"}],["path",{d:"M12 7v10"}],["path",{d:"M16 7v10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ci=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"m9 8 6 4-6 4Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ki=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M8 12h8"}],["path",{d:"M12 8v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hi=["svg",t,[["path",{d:"M12 7v4"}],["path",{d:"M7.998 9.003a5 5 0 1 0 8-.005"}],["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vf=["svg",t,[["path",{d:"M7 12h2l2 5 2-10h4"}],["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Pi=["svg",t,[["rect",{width:"20",height:"20",x:"2",y:"2",rx:"2"}],["circle",{cx:"8",cy:"8",r:"2"}],["path",{d:"M9.414 9.414 12 12"}],["path",{d:"M14.8 14.8 18 18"}],["circle",{cx:"8",cy:"16",r:"2"}],["path",{d:"m18 6-8.586 8.586"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ni=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M16 8.9V7H8l4 5-4 5h8v-1.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vi=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["line",{x1:"9",x2:"15",y1:"15",y2:"9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Di=["svg",t,[["path",{d:"M8 19H5c-1 0-2-1-2-2V7c0-1 1-2 2-2h3"}],["path",{d:"M16 5h3c1 0 2 1 2 2v10c0 1-1 2-2 2h-3"}],["line",{x1:"12",x2:"12",y1:"4",y2:"20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ui=["svg",t,[["path",{d:"M5 8V5c0-1 1-2 2-2h10c1 0 2 1 2 2v3"}],["path",{d:"M19 16v3c0 1-1 2-2 2H7c-1 0-2-1-2-2v-3"}],["line",{x1:"4",x2:"20",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Df=["svg",t,[["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}],["rect",{x:"8",y:"8",width:"8",height:"8",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Uf=["svg",t,[["path",{d:"M4 10c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2"}],["path",{d:"M10 16c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2"}],["rect",{width:"8",height:"8",x:"14",y:"14",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fi=["svg",t,[["path",{d:"m7 11 2-2-2-2"}],["path",{d:"M11 13h4"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bi=["svg",t,[["path",{d:"M18 21a6 6 0 0 0-12 0"}],["circle",{cx:"12",cy:"11",r:"4"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qi=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"M7 21v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gi=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["path",{d:"m15 9-6 6"}],["path",{d:"m9 9 6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ff=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bf=["svg",t,[["path",{d:"M12 3c7.2 0 9 1.8 9 9s-1.8 9-9 9-9-1.8-9-9 1.8-9 9-9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qf=["svg",t,[["path",{d:"M15.236 22a3 3 0 0 0-2.2-5"}],["path",{d:"M16 20a3 3 0 0 1 3-3h1a2 2 0 0 0 2-2v-2a4 4 0 0 0-4-4V4"}],["path",{d:"M18 13h.01"}],["path",{d:"M18 6a4 4 0 0 0-4 4 7 7 0 0 0-7 7c0-5 4-5 4-10.5a4.5 4.5 0 1 0-9 0 2.5 2.5 0 0 0 5 0C7 10 3 11 3 17c0 2.8 2.2 5 5 5h10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gf=["svg",t,[["path",{d:"M5 22h14"}],["path",{d:"M19.27 13.73A2.5 2.5 0 0 0 17.5 13h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.66-.26-1.3-.73-1.77Z"}],["path",{d:"M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-3-3c-1.66 0-3 1-3 3s1 2 1 3.5V13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jf=["svg",t,[["path",{d:"M12 18.338a2.1 2.1 0 0 0-.987.244L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16l2.309-4.679A.53.53 0 0 1 12 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xf=["svg",t,[["path",{d:"M8.34 8.34 2 9.27l5 4.87L5.82 21 12 17.77 18.18 21l-.59-3.43"}],["path",{d:"M18.42 12.76 22 9.27l-6.91-1L12 2l-1.44 2.91"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zf=["svg",t,[["path",{d:"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $f=["svg",t,[["line",{x1:"18",x2:"18",y1:"20",y2:"4"}],["polygon",{points:"14,20 4,12 14,4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zf=["svg",t,[["line",{x1:"6",x2:"6",y1:"4",y2:"20"}],["polygon",{points:"10,4 20,12 10,20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wf=["svg",t,[["path",{d:"M11 2v2"}],["path",{d:"M5 2v2"}],["path",{d:"M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"}],["path",{d:"M8 15a6 6 0 0 0 12 0v-3"}],["circle",{cx:"20",cy:"10",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jf=["svg",t,[["path",{d:"M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"}],["path",{d:"M14 3v4a2 2 0 0 0 2 2h4"}],["path",{d:"M8 13h.01"}],["path",{d:"M16 13h.01"}],["path",{d:"M10 16s.8 1 2 1c1.3 0 2-1 2-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yf=["svg",t,[["path",{d:"M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z"}],["path",{d:"M15 3v4a2 2 0 0 0 2 2h4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kf=["svg",t,[["path",{d:"m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"}],["path",{d:"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"}],["path",{d:"M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"}],["path",{d:"M2 7h20"}],["path",{d:"M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qf=["svg",t,[["rect",{width:"20",height:"6",x:"2",y:"4",rx:"2"}],["rect",{width:"20",height:"6",x:"2",y:"14",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tE=["svg",t,[["rect",{width:"6",height:"20",x:"4",y:"2",rx:"2"}],["rect",{width:"6",height:"20",x:"14",y:"2",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eE=["svg",t,[["path",{d:"M16 4H9a3 3 0 0 0-2.83 4"}],["path",{d:"M14 12a4 4 0 0 1 0 8H6"}],["line",{x1:"4",x2:"20",y1:"12",y2:"12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aE=["svg",t,[["path",{d:"m4 5 8 8"}],["path",{d:"m12 5-8 8"}],["path",{d:"M20 19h-4c0-1.5.44-2 1.5-2.5S20 15.33 20 14c0-.47-.17-.93-.48-1.29a2.11 2.11 0 0 0-2.62-.44c-.42.24-.74.62-.9 1.07"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sE=["svg",t,[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 4h.01"}],["path",{d:"M20 12h.01"}],["path",{d:"M12 20h.01"}],["path",{d:"M4 12h.01"}],["path",{d:"M17.657 6.343h.01"}],["path",{d:"M17.657 17.657h.01"}],["path",{d:"M6.343 17.657h.01"}],["path",{d:"M6.343 6.343h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iE=["svg",t,[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 3v1"}],["path",{d:"M12 20v1"}],["path",{d:"M3 12h1"}],["path",{d:"M20 12h1"}],["path",{d:"m18.364 5.636-.707.707"}],["path",{d:"m6.343 17.657-.707.707"}],["path",{d:"m5.636 5.636.707.707"}],["path",{d:"m17.657 17.657.707.707"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oE=["svg",t,[["path",{d:"M12 8a2.83 2.83 0 0 0 4 4 4 4 0 1 1-4-4"}],["path",{d:"M12 2v2"}],["path",{d:"M12 20v2"}],["path",{d:"m4.9 4.9 1.4 1.4"}],["path",{d:"m17.7 17.7 1.4 1.4"}],["path",{d:"M2 12h2"}],["path",{d:"M20 12h2"}],["path",{d:"m6.3 17.7-1.4 1.4"}],["path",{d:"m19.1 4.9-1.4 1.4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nE=["svg",t,[["path",{d:"M10 9a3 3 0 1 0 0 6"}],["path",{d:"M2 12h1"}],["path",{d:"M14 21V3"}],["path",{d:"M10 4V3"}],["path",{d:"M10 21v-1"}],["path",{d:"m3.64 18.36.7-.7"}],["path",{d:"m4.34 6.34-.7-.7"}],["path",{d:"M14 12h8"}],["path",{d:"m17 4-3 3"}],["path",{d:"m14 17 3 3"}],["path",{d:"m21 15-3-3 3-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rE=["svg",t,[["circle",{cx:"12",cy:"12",r:"4"}],["path",{d:"M12 2v2"}],["path",{d:"M12 20v2"}],["path",{d:"m4.93 4.93 1.41 1.41"}],["path",{d:"m17.66 17.66 1.41 1.41"}],["path",{d:"M2 12h2"}],["path",{d:"M20 12h2"}],["path",{d:"m6.34 17.66-1.41 1.41"}],["path",{d:"m19.07 4.93-1.41 1.41"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hE=["svg",t,[["path",{d:"M12 2v8"}],["path",{d:"m4.93 10.93 1.41 1.41"}],["path",{d:"M2 18h2"}],["path",{d:"M20 18h2"}],["path",{d:"m19.07 10.93-1.41 1.41"}],["path",{d:"M22 22H2"}],["path",{d:"m8 6 4-4 4 4"}],["path",{d:"M16 18a4 4 0 0 0-8 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cE=["svg",t,[["path",{d:"M12 10V2"}],["path",{d:"m4.93 10.93 1.41 1.41"}],["path",{d:"M2 18h2"}],["path",{d:"M20 18h2"}],["path",{d:"m19.07 10.93-1.41 1.41"}],["path",{d:"M22 22H2"}],["path",{d:"m16 6-4 4-4-4"}],["path",{d:"M16 18a4 4 0 0 0-8 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dE=["svg",t,[["path",{d:"m4 19 8-8"}],["path",{d:"m12 19-8-8"}],["path",{d:"M20 12h-4c0-1.5.442-2 1.5-2.5S20 8.334 20 7.002c0-.472-.17-.93-.484-1.29a2.105 2.105 0 0 0-2.617-.436c-.42.239-.738.614-.899 1.06"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pE=["svg",t,[["path",{d:"M11 17a4 4 0 0 1-8 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2Z"}],["path",{d:"M16.7 13H19a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H7"}],["path",{d:"M 7 17h.01"}],["path",{d:"m11 8 2.3-2.3a2.4 2.4 0 0 1 3.404.004L18.6 7.6a2.4 2.4 0 0 1 .026 3.434L9.9 19.8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lE=["svg",t,[["path",{d:"M10 21V3h8"}],["path",{d:"M6 16h9"}],["path",{d:"M10 9.5h7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ME=["svg",t,[["path",{d:"M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"}],["path",{d:"M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5"}],["circle",{cx:"12",cy:"12",r:"3"}],["path",{d:"m18 22-3-3 3-3"}],["path",{d:"m6 2 3 3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gE=["svg",t,[["polyline",{points:"14.5 17.5 3 6 3 3 6 3 17.5 14.5"}],["line",{x1:"13",x2:"19",y1:"19",y2:"13"}],["line",{x1:"16",x2:"20",y1:"16",y2:"20"}],["line",{x1:"19",x2:"21",y1:"21",y2:"19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vE=["svg",t,[["polyline",{points:"14.5 17.5 3 6 3 3 6 3 17.5 14.5"}],["line",{x1:"13",x2:"19",y1:"19",y2:"13"}],["line",{x1:"16",x2:"20",y1:"16",y2:"20"}],["line",{x1:"19",x2:"21",y1:"21",y2:"19"}],["polyline",{points:"14.5 6.5 18 3 21 3 21 6 17.5 9.5"}],["line",{x1:"5",x2:"9",y1:"14",y2:"18"}],["line",{x1:"7",x2:"4",y1:"17",y2:"20"}],["line",{x1:"3",x2:"5",y1:"19",y2:"21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uE=["svg",t,[["path",{d:"m18 2 4 4"}],["path",{d:"m17 7 3-3"}],["path",{d:"M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"}],["path",{d:"m9 11 4 4"}],["path",{d:"m5 19-3 3"}],["path",{d:"m14 4 6 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mE=["svg",t,[["path",{d:"M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _E=["svg",t,[["path",{d:"M12 21v-6"}],["path",{d:"M12 9V3"}],["path",{d:"M3 15h18"}],["path",{d:"M3 9h18"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const TE=["svg",t,[["path",{d:"M12 15V9"}],["path",{d:"M3 15h18"}],["path",{d:"M3 9h18"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yE=["svg",t,[["path",{d:"M14 14v2"}],["path",{d:"M14 20v2"}],["path",{d:"M14 2v2"}],["path",{d:"M14 8v2"}],["path",{d:"M2 15h8"}],["path",{d:"M2 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H2"}],["path",{d:"M2 9h8"}],["path",{d:"M22 15h-4"}],["path",{d:"M22 3h-2a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h2"}],["path",{d:"M22 9h-4"}],["path",{d:"M5 3v18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fE=["svg",t,[["path",{d:"M16 12H3"}],["path",{d:"M16 18H3"}],["path",{d:"M16 6H3"}],["path",{d:"M21 12h.01"}],["path",{d:"M21 18h.01"}],["path",{d:"M21 6h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const EE=["svg",t,[["path",{d:"M15 3v18"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M21 9H3"}],["path",{d:"M21 15H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xE=["svg",t,[["path",{d:"M14 10h2"}],["path",{d:"M15 22v-8"}],["path",{d:"M15 2v4"}],["path",{d:"M2 10h2"}],["path",{d:"M20 10h2"}],["path",{d:"M3 19h18"}],["path",{d:"M3 22v-6a2 2 135 0 1 2-2h14a2 2 45 0 1 2 2v6"}],["path",{d:"M3 2v2a2 2 45 0 0 2 2h14a2 2 135 0 0 2-2V2"}],["path",{d:"M8 10h2"}],["path",{d:"M9 22v-8"}],["path",{d:"M9 2v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const LE=["svg",t,[["path",{d:"M12 3v18"}],["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"M3 15h18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const SE=["svg",t,[["rect",{width:"10",height:"14",x:"3",y:"8",rx:"2"}],["path",{d:"M5 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-2.4"}],["path",{d:"M8 18h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OE=["svg",t,[["rect",{width:"16",height:"20",x:"4",y:"2",rx:"2",ry:"2"}],["line",{x1:"12",x2:"12.01",y1:"18",y2:"18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wE=["svg",t,[["circle",{cx:"7",cy:"7",r:"5"}],["circle",{cx:"17",cy:"17",r:"5"}],["path",{d:"M12 17h10"}],["path",{d:"m3.46 10.54 7.08-7.08"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bE=["svg",t,[["path",{d:"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"}],["circle",{cx:"7.5",cy:"7.5",r:".5",fill:"currentColor"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AE=["svg",t,[["path",{d:"m15 5 6.3 6.3a2.4 2.4 0 0 1 0 3.4L17 19"}],["path",{d:"M9.586 5.586A2 2 0 0 0 8.172 5H3a1 1 0 0 0-1 1v5.172a2 2 0 0 0 .586 1.414L8.29 18.29a2.426 2.426 0 0 0 3.42 0l3.58-3.58a2.426 2.426 0 0 0 0-3.42z"}],["circle",{cx:"6.5",cy:"9.5",r:".5",fill:"currentColor"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const IE=["svg",t,[["path",{d:"M4 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const RE=["svg",t,[["path",{d:"M4 4v16"}],["path",{d:"M9 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const CE=["svg",t,[["path",{d:"M4 4v16"}],["path",{d:"M9 4v16"}],["path",{d:"M14 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kE=["svg",t,[["path",{d:"M4 4v16"}],["path",{d:"M9 4v16"}],["path",{d:"M14 4v16"}],["path",{d:"M19 4v16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const HE=["svg",t,[["path",{d:"M4 4v16"}],["path",{d:"M9 4v16"}],["path",{d:"M14 4v16"}],["path",{d:"M19 4v16"}],["path",{d:"M22 6 2 18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const PE=["svg",t,[["circle",{cx:"17",cy:"4",r:"2"}],["path",{d:"M15.59 5.41 5.41 15.59"}],["circle",{cx:"4",cy:"17",r:"2"}],["path",{d:"M12 22s-4-9-1.5-11.5S22 12 22 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const NE=["svg",t,[["circle",{cx:"12",cy:"12",r:"10"}],["circle",{cx:"12",cy:"12",r:"6"}],["circle",{cx:"12",cy:"12",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const VE=["svg",t,[["path",{d:"m10.065 12.493-6.18 1.318a.934.934 0 0 1-1.108-.702l-.537-2.15a1.07 1.07 0 0 1 .691-1.265l13.504-4.44"}],["path",{d:"m13.56 11.747 4.332-.924"}],["path",{d:"m16 21-3.105-6.21"}],["path",{d:"M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z"}],["path",{d:"m6.158 8.633 1.114 4.456"}],["path",{d:"m8 21 3.105-6.21"}],["circle",{cx:"12",cy:"13",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DE=["svg",t,[["circle",{cx:"4",cy:"4",r:"2"}],["path",{d:"m14 5 3-3 3 3"}],["path",{d:"m14 10 3-3 3 3"}],["path",{d:"M17 14V2"}],["path",{d:"M17 14H7l-5 8h20Z"}],["path",{d:"M8 14v8"}],["path",{d:"m9 14 5 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UE=["svg",t,[["path",{d:"M3.5 21 14 3"}],["path",{d:"M20.5 21 10 3"}],["path",{d:"M15.5 21 12 15l-3.5 6"}],["path",{d:"M2 21h20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const FE=["svg",t,[["polyline",{points:"4 17 10 11 4 5"}],["line",{x1:"12",x2:"20",y1:"19",y2:"19"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ji=["svg",t,[["path",{d:"M21 7 6.82 21.18a2.83 2.83 0 0 1-3.99-.01a2.83 2.83 0 0 1 0-4L17 3"}],["path",{d:"m16 2 6 6"}],["path",{d:"M12 16H4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const BE=["svg",t,[["path",{d:"M14.5 2v17.5c0 1.4-1.1 2.5-2.5 2.5c-1.4 0-2.5-1.1-2.5-2.5V2"}],["path",{d:"M8.5 2h7"}],["path",{d:"M14.5 16h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qE=["svg",t,[["path",{d:"M9 2v17.5A2.5 2.5 0 0 1 6.5 22A2.5 2.5 0 0 1 4 19.5V2"}],["path",{d:"M20 2v17.5a2.5 2.5 0 0 1-2.5 2.5a2.5 2.5 0 0 1-2.5-2.5V2"}],["path",{d:"M3 2h7"}],["path",{d:"M14 2h7"}],["path",{d:"M9 16H4"}],["path",{d:"M20 16h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const GE=["svg",t,[["path",{d:"M5 4h1a3 3 0 0 1 3 3 3 3 0 0 1 3-3h1"}],["path",{d:"M13 20h-1a3 3 0 0 1-3-3 3 3 0 0 1-3 3H5"}],["path",{d:"M5 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h1"}],["path",{d:"M13 8h7a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-7"}],["path",{d:"M9 7v10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jE=["svg",t,[["path",{d:"M17 22h-1a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4h1"}],["path",{d:"M7 22h1a4 4 0 0 0 4-4v-1"}],["path",{d:"M7 2h1a4 4 0 0 1 4 4v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const XE=["svg",t,[["path",{d:"M17 6H3"}],["path",{d:"M21 12H8"}],["path",{d:"M21 18H8"}],["path",{d:"M3 12v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zE=["svg",t,[["path",{d:"M21 6H3"}],["path",{d:"M10 12H3"}],["path",{d:"M10 18H3"}],["circle",{cx:"17",cy:"15",r:"3"}],["path",{d:"m21 19-1.9-1.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xi=["svg",t,[["path",{d:"M5 3a2 2 0 0 0-2 2"}],["path",{d:"M19 3a2 2 0 0 1 2 2"}],["path",{d:"M21 19a2 2 0 0 1-2 2"}],["path",{d:"M5 21a2 2 0 0 1-2-2"}],["path",{d:"M9 3h1"}],["path",{d:"M9 21h1"}],["path",{d:"M14 3h1"}],["path",{d:"M14 21h1"}],["path",{d:"M3 9v1"}],["path",{d:"M21 9v1"}],["path",{d:"M3 14v1"}],["path",{d:"M21 14v1"}],["line",{x1:"7",x2:"15",y1:"8",y2:"8"}],["line",{x1:"7",x2:"17",y1:"12",y2:"12"}],["line",{x1:"7",x2:"13",y1:"16",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $E=["svg",t,[["path",{d:"M17 6.1H3"}],["path",{d:"M21 12.1H3"}],["path",{d:"M15.1 18H3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ZE=["svg",t,[["path",{d:"M2 10s3-3 3-8"}],["path",{d:"M22 10s-3-3-3-8"}],["path",{d:"M10 2c0 4.4-3.6 8-8 8"}],["path",{d:"M14 2c0 4.4 3.6 8 8 8"}],["path",{d:"M2 10s2 2 2 5"}],["path",{d:"M22 10s-2 2-2 5"}],["path",{d:"M8 15h8"}],["path",{d:"M2 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1"}],["path",{d:"M14 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const WE=["svg",t,[["path",{d:"M2 12h10"}],["path",{d:"M9 4v16"}],["path",{d:"m3 9 3 3-3 3"}],["path",{d:"M12 6 9 9 6 6"}],["path",{d:"m6 18 3-3 1.5 1.5"}],["path",{d:"M20 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const JE=["svg",t,[["path",{d:"M12 9a4 4 0 0 0-2 7.5"}],["path",{d:"M12 3v2"}],["path",{d:"m6.6 18.4-1.4 1.4"}],["path",{d:"M20 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"}],["path",{d:"M4 13H2"}],["path",{d:"M6.34 7.34 4.93 5.93"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const YE=["svg",t,[["path",{d:"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const KE=["svg",t,[["path",{d:"M17 14V2"}],["path",{d:"M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const QE=["svg",t,[["path",{d:"M7 10v12"}],["path",{d:"M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tx=["svg",t,[["path",{d:"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"m9 12 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ex=["svg",t,[["path",{d:"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"M9 12h6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ax=["svg",t,[["path",{d:"M2 9a3 3 0 1 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 1 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"M9 9h.01"}],["path",{d:"m15 9-6 6"}],["path",{d:"M15 15h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sx=["svg",t,[["path",{d:"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"M9 12h6"}],["path",{d:"M12 9v6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ix=["svg",t,[["path",{d:"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"m9.5 14.5 5-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ox=["svg",t,[["path",{d:"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"m9.5 14.5 5-5"}],["path",{d:"m9.5 9.5 5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nx=["svg",t,[["path",{d:"M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"}],["path",{d:"M13 5v2"}],["path",{d:"M13 17v2"}],["path",{d:"M13 11v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rx=["svg",t,[["path",{d:"M10.5 17h1.227a2 2 0 0 0 1.345-.52L18 12"}],["path",{d:"m12 13.5 3.75.5"}],["path",{d:"m4.5 8 10.58-5.06a1 1 0 0 1 1.342.488L18.5 8"}],["path",{d:"M6 10V8"}],["path",{d:"M6 14v1"}],["path",{d:"M6 19v2"}],["rect",{x:"2",y:"8",width:"20",height:"13",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hx=["svg",t,[["path",{d:"m4.5 8 10.58-5.06a1 1 0 0 1 1.342.488L18.5 8"}],["path",{d:"M6 10V8"}],["path",{d:"M6 14v1"}],["path",{d:"M6 19v2"}],["rect",{x:"2",y:"8",width:"20",height:"13",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cx=["svg",t,[["path",{d:"M10 2h4"}],["path",{d:"M4.6 11a8 8 0 0 0 1.7 8.7 8 8 0 0 0 8.7 1.7"}],["path",{d:"M7.4 7.4a8 8 0 0 1 10.3 1 8 8 0 0 1 .9 10.2"}],["path",{d:"m2 2 20 20"}],["path",{d:"M12 12v-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dx=["svg",t,[["path",{d:"M10 2h4"}],["path",{d:"M12 14v-4"}],["path",{d:"M4 13a8 8 0 0 1 8-7 8 8 0 1 1-5.3 14L4 17.6"}],["path",{d:"M9 17H4v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const px=["svg",t,[["line",{x1:"10",x2:"14",y1:"2",y2:"2"}],["line",{x1:"12",x2:"15",y1:"14",y2:"11"}],["circle",{cx:"12",cy:"14",r:"8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lx=["svg",t,[["rect",{width:"20",height:"12",x:"2",y:"6",rx:"6",ry:"6"}],["circle",{cx:"8",cy:"12",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Mx=["svg",t,[["rect",{width:"20",height:"12",x:"2",y:"6",rx:"6",ry:"6"}],["circle",{cx:"16",cy:"12",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gx=["svg",t,[["path",{d:"M7 12h13a1 1 0 0 1 1 1 5 5 0 0 1-5 5h-.598a.5.5 0 0 0-.424.765l1.544 2.47a.5.5 0 0 1-.424.765H5.402a.5.5 0 0 1-.424-.765L7 18"}],["path",{d:"M8 18a5 5 0 0 1-5-5V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vx=["svg",t,[["path",{d:"M21 4H3"}],["path",{d:"M18 8H6"}],["path",{d:"M19 12H9"}],["path",{d:"M16 16h-6"}],["path",{d:"M11 20H9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ux=["svg",t,[["ellipse",{cx:"12",cy:"11",rx:"3",ry:"2"}],["ellipse",{cx:"12",cy:"12.5",rx:"10",ry:"8.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mx=["svg",t,[["path",{d:"M4 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16"}],["path",{d:"M2 14h12"}],["path",{d:"M22 14h-2"}],["path",{d:"M12 20v-6"}],["path",{d:"m2 2 20 20"}],["path",{d:"M22 16V6a2 2 0 0 0-2-2H10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _x=["svg",t,[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["path",{d:"M2 14h20"}],["path",{d:"M12 20v-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tx=["svg",t,[["path",{d:"M18.2 12.27 20 6H4l1.8 6.27a1 1 0 0 0 .95.73h10.5a1 1 0 0 0 .96-.73Z"}],["path",{d:"M8 13v9"}],["path",{d:"M16 22v-9"}],["path",{d:"m9 6 1 7"}],["path",{d:"m15 6-1 7"}],["path",{d:"M12 6V2"}],["path",{d:"M13 2h-2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yx=["svg",t,[["rect",{width:"18",height:"12",x:"3",y:"8",rx:"1"}],["path",{d:"M10 8V5c0-.6-.4-1-1-1H6a1 1 0 0 0-1 1v3"}],["path",{d:"M19 8V5c0-.6-.4-1-1-1h-3a1 1 0 0 0-1 1v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fx=["svg",t,[["path",{d:"m10 11 11 .9a1 1 0 0 1 .8 1.1l-.665 4.158a1 1 0 0 1-.988.842H20"}],["path",{d:"M16 18h-5"}],["path",{d:"M18 5a1 1 0 0 0-1 1v5.573"}],["path",{d:"M3 4h8.129a1 1 0 0 1 .99.863L13 11.246"}],["path",{d:"M4 11V4"}],["path",{d:"M7 15h.01"}],["path",{d:"M8 10.1V4"}],["circle",{cx:"18",cy:"18",r:"2"}],["circle",{cx:"7",cy:"15",r:"5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ex=["svg",t,[["path",{d:"M9.3 6.2a4.55 4.55 0 0 0 5.4 0"}],["path",{d:"M7.9 10.7c.9.8 2.4 1.3 4.1 1.3s3.2-.5 4.1-1.3"}],["path",{d:"M13.9 3.5a1.93 1.93 0 0 0-3.8-.1l-3 10c-.1.2-.1.4-.1.6 0 1.7 2.2 3 5 3s5-1.3 5-3c0-.2 0-.4-.1-.5Z"}],["path",{d:"m7.5 12.2-4.7 2.7c-.5.3-.8.7-.8 1.1s.3.8.8 1.1l7.6 4.5c.9.5 2.1.5 3 0l7.6-4.5c.7-.3 1-.7 1-1.1s-.3-.8-.8-1.1l-4.7-2.8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xx=["svg",t,[["path",{d:"M2 22V12a10 10 0 1 1 20 0v10"}],["path",{d:"M15 6.8v1.4a3 2.8 0 1 1-6 0V6.8"}],["path",{d:"M10 15h.01"}],["path",{d:"M14 15h.01"}],["path",{d:"M10 19a4 4 0 0 1-4-4v-3a6 6 0 1 1 12 0v3a4 4 0 0 1-4 4Z"}],["path",{d:"m9 19-2 3"}],["path",{d:"m15 19 2 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lx=["svg",t,[["path",{d:"M8 3.1V7a4 4 0 0 0 8 0V3.1"}],["path",{d:"m9 15-1-1"}],["path",{d:"m15 15 1-1"}],["path",{d:"M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z"}],["path",{d:"m8 19-2 3"}],["path",{d:"m16 19 2 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sx=["svg",t,[["path",{d:"M2 17 17 2"}],["path",{d:"m2 14 8 8"}],["path",{d:"m5 11 8 8"}],["path",{d:"m8 8 8 8"}],["path",{d:"m11 5 8 8"}],["path",{d:"m14 2 8 8"}],["path",{d:"M7 22 22 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zi=["svg",t,[["rect",{width:"16",height:"16",x:"4",y:"3",rx:"2"}],["path",{d:"M4 11h16"}],["path",{d:"M12 3v8"}],["path",{d:"m8 19-2 3"}],["path",{d:"m18 22-2-3"}],["path",{d:"M8 15h.01"}],["path",{d:"M16 15h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ox=["svg",t,[["path",{d:"M3 6h18"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"}],["line",{x1:"10",x2:"10",y1:"11",y2:"17"}],["line",{x1:"14",x2:"14",y1:"11",y2:"17"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wx=["svg",t,[["path",{d:"M3 6h18"}],["path",{d:"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"}],["path",{d:"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bx=["svg",t,[["path",{d:"M8 19a4 4 0 0 1-2.24-7.32A3.5 3.5 0 0 1 9 6.03V6a3 3 0 1 1 6 0v.04a3.5 3.5 0 0 1 3.24 5.65A4 4 0 0 1 16 19Z"}],["path",{d:"M12 19v3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $i=["svg",t,[["path",{d:"M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4"}],["path",{d:"M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3"}],["path",{d:"M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35"}],["path",{d:"M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ax=["svg",t,[["path",{d:"m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17Z"}],["path",{d:"M12 22v-3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ix=["svg",t,[["path",{d:"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"}],["path",{d:"M7 16v6"}],["path",{d:"M13 19v3"}],["path",{d:"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rx=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",ry:"2"}],["rect",{width:"3",height:"9",x:"7",y:"7"}],["rect",{width:"3",height:"5",x:"14",y:"7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cx=["svg",t,[["polyline",{points:"22 17 13.5 8.5 8.5 13.5 2 7"}],["polyline",{points:"16 17 22 17 22 11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kx=["svg",t,[["path",{d:"M14.828 14.828 21 21"}],["path",{d:"M21 16v5h-5"}],["path",{d:"m21 3-9 9-4-4-6 6"}],["path",{d:"M21 8V3h-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hx=["svg",t,[["polyline",{points:"22 7 13.5 15.5 8.5 10.5 2 17"}],["polyline",{points:"16 7 22 7 22 13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zi=["svg",t,[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"}],["path",{d:"M12 9v4"}],["path",{d:"M12 17h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Px=["svg",t,[["path",{d:"M22 18a2 2 0 0 1-2 2H3c-1.1 0-1.3-.6-.4-1.3L20.4 4.3c.9-.7 1.6-.4 1.6.7Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Nx=["svg",t,[["path",{d:"M13.73 4a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vx=["svg",t,[["path",{d:"M6 9H4.5a2.5 2.5 0 0 1 0-5H6"}],["path",{d:"M18 9h1.5a2.5 2.5 0 0 0 0-5H18"}],["path",{d:"M4 22h16"}],["path",{d:"M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"}],["path",{d:"M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"}],["path",{d:"M18 2H6v7a6 6 0 0 0 12 0V2Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dx=["svg",t,[["path",{d:"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"}],["path",{d:"M15 18H9"}],["path",{d:"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"}],["circle",{cx:"17",cy:"18",r:"2"}],["circle",{cx:"7",cy:"18",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ux=["svg",t,[["path",{d:"m12 10 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a8 8 0 1 0-16 0v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3l2-4h4Z"}],["path",{d:"M4.82 7.9 8 10"}],["path",{d:"M15.18 7.9 12 10"}],["path",{d:"M16.93 10H20a2 2 0 0 1 0 4H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fx=["svg",t,[["path",{d:"M10 7.75a.75.75 0 0 1 1.142-.638l3.664 2.249a.75.75 0 0 1 0 1.278l-3.664 2.25a.75.75 0 0 1-1.142-.64z"}],["path",{d:"M7 21h10"}],["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wi=["svg",t,[["path",{d:"M7 21h10"}],["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bx=["svg",t,[["rect",{width:"20",height:"15",x:"2",y:"7",rx:"2",ry:"2"}],["polyline",{points:"17 2 12 7 7 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qx=["svg",t,[["path",{d:"M21 2H3v16h5v4l4-4h5l4-4V2zm-10 9V7m5 4V7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gx=["svg",t,[["path",{d:"M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jx=["svg",t,[["path",{d:"M14 16.5a.5.5 0 0 0 .5.5h.5a2 2 0 0 1 0 4H9a2 2 0 0 1 0-4h.5a.5.5 0 0 0 .5-.5v-9a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5V8a2 2 0 0 1-4 0V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3a2 2 0 0 1-4 0v-.5a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xx=["svg",t,[["polyline",{points:"4 7 4 4 20 4 20 7"}],["line",{x1:"9",x2:"15",y1:"20",y2:"20"}],["line",{x1:"12",x2:"12",y1:"4",y2:"20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zx=["svg",t,[["path",{d:"M12 2v1"}],["path",{d:"M15.5 21a1.85 1.85 0 0 1-3.5-1v-8H2a10 10 0 0 1 3.428-6.575"}],["path",{d:"M17.5 12H22A10 10 0 0 0 9.004 3.455"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $x=["svg",t,[["path",{d:"M22 12a10.06 10.06 1 0 0-20 0Z"}],["path",{d:"M12 12v8a2 2 0 0 0 4 0"}],["path",{d:"M12 2v1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zx=["svg",t,[["path",{d:"M6 4v6a6 6 0 0 0 12 0V4"}],["line",{x1:"4",x2:"20",y1:"20",y2:"20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wx=["svg",t,[["path",{d:"M9 14 4 9l5-5"}],["path",{d:"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jx=["svg",t,[["path",{d:"M21 17a9 9 0 0 0-15-6.7L3 13"}],["path",{d:"M3 7v6h6"}],["circle",{cx:"12",cy:"17",r:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yx=["svg",t,[["path",{d:"M3 7v6h6"}],["path",{d:"M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kx=["svg",t,[["path",{d:"M16 12h6"}],["path",{d:"M8 12H2"}],["path",{d:"M12 2v2"}],["path",{d:"M12 8v2"}],["path",{d:"M12 14v2"}],["path",{d:"M12 20v2"}],["path",{d:"m19 15 3-3-3-3"}],["path",{d:"m5 9-3 3 3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qx=["svg",t,[["path",{d:"M12 22v-6"}],["path",{d:"M12 8V2"}],["path",{d:"M4 12H2"}],["path",{d:"M10 12H8"}],["path",{d:"M16 12h-2"}],["path",{d:"M22 12h-2"}],["path",{d:"m15 19-3 3-3-3"}],["path",{d:"m15 5-3-3-3 3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tL=["svg",t,[["rect",{width:"8",height:"6",x:"5",y:"4",rx:"1"}],["rect",{width:"8",height:"6",x:"11",y:"14",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ji=["svg",t,[["circle",{cx:"12",cy:"10",r:"1"}],["path",{d:"M22 20V8h-4l-6-4-6 4H2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2"}],["path",{d:"M6 17v.01"}],["path",{d:"M6 13v.01"}],["path",{d:"M18 17v.01"}],["path",{d:"M18 13v.01"}],["path",{d:"M14 22v-5a2 2 0 0 0-2-2a2 2 0 0 0-2 2v5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eL=["svg",t,[["path",{d:"M15 7h2a5 5 0 0 1 0 10h-2m-6 0H7A5 5 0 0 1 7 7h2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aL=["svg",t,[["path",{d:"m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71"}],["path",{d:"m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71"}],["line",{x1:"8",x2:"8",y1:"2",y2:"5"}],["line",{x1:"2",x2:"5",y1:"8",y2:"8"}],["line",{x1:"16",x2:"16",y1:"19",y2:"22"}],["line",{x1:"19",x2:"22",y1:"16",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sL=["svg",t,[["path",{d:"m19 5 3-3"}],["path",{d:"m2 22 3-3"}],["path",{d:"M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z"}],["path",{d:"M7.5 13.5 10 11"}],["path",{d:"M10.5 16.5 13 14"}],["path",{d:"m12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iL=["svg",t,[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}],["polyline",{points:"17 8 12 3 7 8"}],["line",{x1:"12",x2:"12",y1:"3",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oL=["svg",t,[["circle",{cx:"10",cy:"7",r:"1"}],["circle",{cx:"4",cy:"20",r:"1"}],["path",{d:"M4.7 19.3 19 5"}],["path",{d:"m21 3-3 1 2 2Z"}],["path",{d:"M9.26 7.68 5 12l2 5"}],["path",{d:"m10 14 5 2 3.5-3.5"}],["path",{d:"m18 12 1-1 1 1-1 1Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nL=["svg",t,[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["circle",{cx:"9",cy:"7",r:"4"}],["polyline",{points:"16 11 18 13 22 9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rL=["svg",t,[["circle",{cx:"18",cy:"15",r:"3"}],["circle",{cx:"9",cy:"7",r:"4"}],["path",{d:"M10 15H6a4 4 0 0 0-4 4v2"}],["path",{d:"m21.7 16.4-.9-.3"}],["path",{d:"m15.2 13.9-.9-.3"}],["path",{d:"m16.6 18.7.3-.9"}],["path",{d:"m19.1 12.2.3-.9"}],["path",{d:"m19.6 18.7-.4-1"}],["path",{d:"m16.8 12.3-.4-1"}],["path",{d:"m14.3 16.6 1-.4"}],["path",{d:"m20.7 13.8 1-.4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hL=["svg",t,[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["circle",{cx:"9",cy:"7",r:"4"}],["line",{x1:"22",x2:"16",y1:"11",y2:"11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cL=["svg",t,[["path",{d:"M11.5 15H7a4 4 0 0 0-4 4v2"}],["path",{d:"M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}],["circle",{cx:"10",cy:"7",r:"4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dL=["svg",t,[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["circle",{cx:"9",cy:"7",r:"4"}],["line",{x1:"19",x2:"19",y1:"8",y2:"14"}],["line",{x1:"22",x2:"16",y1:"11",y2:"11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yi=["svg",t,[["path",{d:"M2 21a8 8 0 0 1 13.292-6"}],["circle",{cx:"10",cy:"8",r:"5"}],["path",{d:"m16 19 2 2 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ki=["svg",t,[["path",{d:"M2 21a8 8 0 0 1 10.434-7.62"}],["circle",{cx:"10",cy:"8",r:"5"}],["circle",{cx:"18",cy:"18",r:"3"}],["path",{d:"m19.5 14.3-.4.9"}],["path",{d:"m16.9 20.8-.4.9"}],["path",{d:"m21.7 19.5-.9-.4"}],["path",{d:"m15.2 16.9-.9-.4"}],["path",{d:"m21.7 16.5-.9.4"}],["path",{d:"m15.2 19.1-.9.4"}],["path",{d:"m19.5 21.7-.4-.9"}],["path",{d:"m16.9 15.2-.4-.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qi=["svg",t,[["path",{d:"M2 21a8 8 0 0 1 13.292-6"}],["circle",{cx:"10",cy:"8",r:"5"}],["path",{d:"M22 19h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pL=["svg",t,[["path",{d:"M2 21a8 8 0 0 1 10.821-7.487"}],["path",{d:"M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"}],["circle",{cx:"10",cy:"8",r:"5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const to=["svg",t,[["path",{d:"M2 21a8 8 0 0 1 13.292-6"}],["circle",{cx:"10",cy:"8",r:"5"}],["path",{d:"M19 16v6"}],["path",{d:"M22 19h-6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lL=["svg",t,[["circle",{cx:"10",cy:"8",r:"5"}],["path",{d:"M2 21a8 8 0 0 1 10.434-7.62"}],["circle",{cx:"18",cy:"18",r:"3"}],["path",{d:"m22 22-1.9-1.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eo=["svg",t,[["path",{d:"M2 21a8 8 0 0 1 11.873-7"}],["circle",{cx:"10",cy:"8",r:"5"}],["path",{d:"m17 17 5 5"}],["path",{d:"m22 17-5 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ao=["svg",t,[["circle",{cx:"12",cy:"8",r:"5"}],["path",{d:"M20 21a8 8 0 0 0-16 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ML=["svg",t,[["circle",{cx:"10",cy:"7",r:"4"}],["path",{d:"M10.3 15H7a4 4 0 0 0-4 4v2"}],["circle",{cx:"17",cy:"17",r:"3"}],["path",{d:"m21 21-1.9-1.9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gL=["svg",t,[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["circle",{cx:"9",cy:"7",r:"4"}],["line",{x1:"17",x2:"22",y1:"8",y2:"13"}],["line",{x1:"22",x2:"17",y1:"8",y2:"13"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vL=["svg",t,[["path",{d:"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"}],["circle",{cx:"12",cy:"7",r:"4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const so=["svg",t,[["path",{d:"M18 21a8 8 0 0 0-16 0"}],["circle",{cx:"10",cy:"8",r:"5"}],["path",{d:"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uL=["svg",t,[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["circle",{cx:"9",cy:"7",r:"4"}],["path",{d:"M22 21v-2a4 4 0 0 0-3-3.87"}],["path",{d:"M16 3.13a4 4 0 0 1 0 7.75"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const io=["svg",t,[["path",{d:"m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8"}],["path",{d:"M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7"}],["path",{d:"m2.1 21.8 6.4-6.3"}],["path",{d:"m19 5-7 7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oo=["svg",t,[["path",{d:"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"}],["path",{d:"M7 2v20"}],["path",{d:"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mL=["svg",t,[["path",{d:"M12 2v20"}],["path",{d:"M2 5h20"}],["path",{d:"M3 3v2"}],["path",{d:"M7 3v2"}],["path",{d:"M17 3v2"}],["path",{d:"M21 3v2"}],["path",{d:"m19 5-7 7-7-7"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _L=["svg",t,[["path",{d:"M8 21s-4-3-4-9 4-9 4-9"}],["path",{d:"M16 3s4 3 4 9-4 9-4 9"}],["line",{x1:"15",x2:"9",y1:"9",y2:"15"}],["line",{x1:"9",x2:"15",y1:"9",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const TL=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["circle",{cx:"7.5",cy:"7.5",r:".5",fill:"currentColor"}],["path",{d:"m7.9 7.9 2.7 2.7"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor"}],["path",{d:"m13.4 10.6 2.7-2.7"}],["circle",{cx:"7.5",cy:"16.5",r:".5",fill:"currentColor"}],["path",{d:"m7.9 16.1 2.7-2.7"}],["circle",{cx:"16.5",cy:"16.5",r:".5",fill:"currentColor"}],["path",{d:"m13.4 13.4 2.7 2.7"}],["circle",{cx:"12",cy:"12",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yL=["svg",t,[["path",{d:"M16 8q6 0 6-6-6 0-6 6"}],["path",{d:"M17.41 3.59a10 10 0 1 0 3 3"}],["path",{d:"M2 2a26.6 26.6 0 0 1 10 20c.9-6.82 1.5-9.5 4-14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fL=["svg",t,[["path",{d:"M18 11c-1.5 0-2.5.5-3 2"}],["path",{d:"M4 6a2 2 0 0 0-2 2v4a5 5 0 0 0 5 5 8 8 0 0 1 5 2 8 8 0 0 1 5-2 5 5 0 0 0 5-5V8a2 2 0 0 0-2-2h-3a8 8 0 0 0-5 2 8 8 0 0 0-5-2z"}],["path",{d:"M6 11c1.5 0 2.5.5 3 2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const EL=["svg",t,[["path",{d:"m2 8 2 2-2 2 2 2-2 2"}],["path",{d:"m22 8-2 2 2 2-2 2 2 2"}],["path",{d:"M8 8v10c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2"}],["path",{d:"M16 10.34V6c0-.55-.45-1-1-1h-4.34"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xL=["svg",t,[["path",{d:"m2 8 2 2-2 2 2 2-2 2"}],["path",{d:"m22 8-2 2 2 2-2 2 2 2"}],["rect",{width:"8",height:"14",x:"8",y:"5",rx:"1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const LL=["svg",t,[["path",{d:"M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196"}],["path",{d:"M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const SL=["svg",t,[["path",{d:"m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"}],["rect",{x:"2",y:"6",width:"14",height:"12",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const OL=["svg",t,[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}],["path",{d:"M2 8h20"}],["circle",{cx:"8",cy:"14",r:"2"}],["path",{d:"M8 12h8"}],["circle",{cx:"16",cy:"14",r:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wL=["svg",t,[["path",{d:"M21 17v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2"}],["path",{d:"M21 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2"}],["circle",{cx:"12",cy:"12",r:"1"}],["path",{d:"M18.944 12.33a1 1 0 0 0 0-.66 7.5 7.5 0 0 0-13.888 0 1 1 0 0 0 0 .66 7.5 7.5 0 0 0 13.888 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bL=["svg",t,[["circle",{cx:"6",cy:"12",r:"4"}],["circle",{cx:"18",cy:"12",r:"4"}],["line",{x1:"6",x2:"18",y1:"16",y2:"16"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AL=["svg",t,[["path",{d:"M11.1 7.1a16.55 16.55 0 0 1 10.9 4"}],["path",{d:"M12 12a12.6 12.6 0 0 1-8.7 5"}],["path",{d:"M16.8 13.6a16.55 16.55 0 0 1-9 7.5"}],["path",{d:"M20.7 17a12.8 12.8 0 0 0-8.7-5 13.3 13.3 0 0 1 0-10"}],["path",{d:"M6.3 3.8a16.55 16.55 0 0 0 1.9 11.5"}],["circle",{cx:"12",cy:"12",r:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const IL=["svg",t,[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const RL=["svg",t,[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["path",{d:"M16 9a5 5 0 0 1 0 6"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const CL=["svg",t,[["path",{d:"M16 9a5 5 0 0 1 .95 2.293"}],["path",{d:"M19.364 5.636a9 9 0 0 1 1.889 9.96"}],["path",{d:"m2 2 20 20"}],["path",{d:"m7 7-.587.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298V11"}],["path",{d:"M9.828 4.172A.686.686 0 0 1 11 4.657v.686"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kL=["svg",t,[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const HL=["svg",t,[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const PL=["svg",t,[["path",{d:"m9 12 2 2 4-4"}],["path",{d:"M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v12H5V7Z"}],["path",{d:"M22 19H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const NL=["svg",t,[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2"}],["path",{d:"M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2"}],["path",{d:"M3 11h3c.8 0 1.6.3 2.1.9l1.1.9c1.6 1.6 4.1 1.6 5.7 0l1.1-.9c.5-.5 1.3-.9 2.1-.9H21"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const no=["svg",t,[["path",{d:"M17 14h.01"}],["path",{d:"M7 7h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const VL=["svg",t,[["path",{d:"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"}],["path",{d:"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const DL=["svg",t,[["circle",{cx:"8",cy:"9",r:"2"}],["path",{d:"m9 17 6.1-6.1a2 2 0 0 1 2.81.01L22 15V5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2"}],["path",{d:"M8 21h8"}],["path",{d:"M12 17v4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ro=["svg",t,[["path",{d:"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"}],["path",{d:"m14 7 3 3"}],["path",{d:"M5 6v4"}],["path",{d:"M19 14v4"}],["path",{d:"M10 2v2"}],["path",{d:"M7 8H3"}],["path",{d:"M21 16h-4"}],["path",{d:"M11 3H9"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UL=["svg",t,[["path",{d:"M15 4V2"}],["path",{d:"M15 16v-2"}],["path",{d:"M8 9h2"}],["path",{d:"M20 9h2"}],["path",{d:"M17.8 11.8 19 13"}],["path",{d:"M15 9h.01"}],["path",{d:"M17.8 6.2 19 5"}],["path",{d:"m3 21 9-9"}],["path",{d:"M12.2 6.2 11 5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const FL=["svg",t,[["path",{d:"M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z"}],["path",{d:"M6 18h12"}],["path",{d:"M6 14h12"}],["rect",{width:"12",height:"12",x:"6",y:"10"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const BL=["svg",t,[["path",{d:"M3 6h3"}],["path",{d:"M17 6h.01"}],["rect",{width:"18",height:"20",x:"3",y:"2",rx:"2"}],["circle",{cx:"12",cy:"13",r:"5"}],["path",{d:"M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qL=["svg",t,[["circle",{cx:"12",cy:"12",r:"6"}],["polyline",{points:"12 10 12 12 13 13"}],["path",{d:"m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05"}],["path",{d:"m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const GL=["svg",t,[["path",{d:"M19 5a2 2 0 0 0-2 2v11"}],["path",{d:"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"}],["path",{d:"M7 13h10"}],["path",{d:"M7 9h10"}],["path",{d:"M9 5a2 2 0 0 0-2 2v11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jL=["svg",t,[["path",{d:"M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"}],["path",{d:"M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"}],["path",{d:"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const XL=["svg",t,[["circle",{cx:"12",cy:"4.5",r:"2.5"}],["path",{d:"m10.2 6.3-3.9 3.9"}],["circle",{cx:"4.5",cy:"12",r:"2.5"}],["path",{d:"M7 12h10"}],["circle",{cx:"19.5",cy:"12",r:"2.5"}],["path",{d:"m13.8 17.7 3.9-3.9"}],["circle",{cx:"12",cy:"19.5",r:"2.5"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zL=["svg",t,[["circle",{cx:"12",cy:"10",r:"8"}],["circle",{cx:"12",cy:"10",r:"3"}],["path",{d:"M7 22h10"}],["path",{d:"M12 22v-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $L=["svg",t,[["path",{d:"M17 17h-5c-1.09-.02-1.94.92-2.5 1.9A3 3 0 1 1 2.57 15"}],["path",{d:"M9 3.4a4 4 0 0 1 6.52.66"}],["path",{d:"m6 17 3.1-5.8a2.5 2.5 0 0 0 .057-2.05"}],["path",{d:"M20.3 20.3a4 4 0 0 1-2.3.7"}],["path",{d:"M18.6 13a4 4 0 0 1 3.357 3.414"}],["path",{d:"m12 6 .6 1"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ZL=["svg",t,[["path",{d:"M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2"}],["path",{d:"m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06"}],["path",{d:"m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const WL=["svg",t,[["circle",{cx:"12",cy:"5",r:"3"}],["path",{d:"M6.5 8a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.48 8Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const JL=["svg",t,[["path",{d:"m2 22 10-10"}],["path",{d:"m16 8-1.17 1.17"}],["path",{d:"M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"}],["path",{d:"m8 8-.53.53a3.5 3.5 0 0 0 0 4.94L9 15l1.53-1.53c.55-.55.88-1.25.98-1.97"}],["path",{d:"M10.91 5.26c.15-.26.34-.51.56-.73L13 3l1.53 1.53a3.5 3.5 0 0 1 .28 4.62"}],["path",{d:"M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"}],["path",{d:"M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"}],["path",{d:"m16 16-.53.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.49 3.49 0 0 1 1.97-.98"}],["path",{d:"M18.74 13.09c.26-.15.51-.34.73-.56L21 11l-1.53-1.53a3.5 3.5 0 0 0-4.62-.28"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const YL=["svg",t,[["path",{d:"M2 22 16 8"}],["path",{d:"M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"}],["path",{d:"M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"}],["path",{d:"M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"}],["path",{d:"M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z"}],["path",{d:"M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"}],["path",{d:"M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"}],["path",{d:"M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const KL=["svg",t,[["circle",{cx:"7",cy:"12",r:"3"}],["path",{d:"M10 9v6"}],["circle",{cx:"17",cy:"12",r:"3"}],["path",{d:"M14 7v8"}],["path",{d:"M22 17v1c0 .5-.5 1-1 1H3c-.5 0-1-.5-1-1v-1"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const QL=["svg",t,[["path",{d:"M12 20h.01"}],["path",{d:"M5 12.859a10 10 0 0 1 14 0"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tS=["svg",t,[["path",{d:"M12 20h.01"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const eS=["svg",t,[["path",{d:"M12 20h.01"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0"}],["path",{d:"M5 12.859a10 10 0 0 1 5.17-2.69"}],["path",{d:"M19 12.859a10 10 0 0 0-2.007-1.523"}],["path",{d:"M2 8.82a15 15 0 0 1 4.177-2.643"}],["path",{d:"M22 8.82a15 15 0 0 0-11.288-3.764"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const aS=["svg",t,[["path",{d:"M12 20h.01"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sS=["svg",t,[["path",{d:"M12 20h.01"}],["path",{d:"M2 8.82a15 15 0 0 1 20 0"}],["path",{d:"M5 12.859a10 10 0 0 1 14 0"}],["path",{d:"M8.5 16.429a5 5 0 0 1 7 0"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const iS=["svg",t,[["path",{d:"M10 2v8"}],["path",{d:"M12.8 21.6A2 2 0 1 0 14 18H2"}],["path",{d:"M17.5 10a2.5 2.5 0 1 1 2 4H2"}],["path",{d:"m6 6 4 4 4-4"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const oS=["svg",t,[["path",{d:"M12.8 19.6A2 2 0 1 0 14 16H2"}],["path",{d:"M17.5 8a2.5 2.5 0 1 1 2 4H2"}],["path",{d:"M9.8 4.4A2 2 0 1 1 11 8H2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nS=["svg",t,[["path",{d:"M8 22h8"}],["path",{d:"M7 10h3m7 0h-1.343"}],["path",{d:"M12 15v7"}],["path",{d:"M7.307 7.307A12.33 12.33 0 0 0 7 10a5 5 0 0 0 7.391 4.391M8.638 2.981C8.75 2.668 8.872 2.34 9 2h6c1.5 4 2 6 2 8 0 .407-.05.809-.145 1.198"}],["line",{x1:"2",x2:"22",y1:"2",y2:"22"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rS=["svg",t,[["path",{d:"M8 22h8"}],["path",{d:"M7 10h10"}],["path",{d:"M12 15v7"}],["path",{d:"M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hS=["svg",t,[["rect",{width:"8",height:"8",x:"3",y:"3",rx:"2"}],["path",{d:"M7 11v4a2 2 0 0 0 2 2h4"}],["rect",{width:"8",height:"8",x:"13",y:"13",rx:"2"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cS=["svg",t,[["path",{d:"m19 12-1.5 3"}],["path",{d:"M19.63 18.81 22 20"}],["path",{d:"M6.47 8.23a1.68 1.68 0 0 1 2.44 1.93l-.64 2.08a6.76 6.76 0 0 0 10.16 7.67l.42-.27a1 1 0 1 0-2.73-4.21l-.42.27a1.76 1.76 0 0 1-2.63-1.99l.64-2.08A6.66 6.66 0 0 0 3.94 3.9l-.7.4a1 1 0 1 0 2.55 4.34z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dS=["svg",t,[["line",{x1:"3",x2:"21",y1:"6",y2:"6"}],["path",{d:"M3 12h15a3 3 0 1 1 0 6h-4"}],["polyline",{points:"16 16 14 18 16 20"}],["line",{x1:"3",x2:"10",y1:"18",y2:"18"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pS=["svg",t,[["path",{d:"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lS=["svg",t,[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const MS=["svg",t,[["path",{d:"M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"}],["path",{d:"m10 15 5-3-5-3z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gS=["svg",t,[["path",{d:"M10.513 4.856 13.12 2.17a.5.5 0 0 1 .86.46l-1.377 4.317"}],["path",{d:"M15.656 10H20a1 1 0 0 1 .78 1.63l-1.72 1.773"}],["path",{d:"M16.273 16.273 10.88 21.83a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14H4a1 1 0 0 1-.78-1.63l4.507-4.643"}],["path",{d:"m2 2 20 20"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vS=["svg",t,[["path",{d:"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uS=["svg",t,[["circle",{cx:"11",cy:"11",r:"8"}],["line",{x1:"21",x2:"16.65",y1:"21",y2:"16.65"}],["line",{x1:"11",x2:"11",y1:"8",y2:"14"}],["line",{x1:"8",x2:"14",y1:"11",y2:"11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mS=["svg",t,[["circle",{cx:"11",cy:"11",r:"8"}],["line",{x1:"21",x2:"16.65",y1:"21",y2:"16.65"}],["line",{x1:"8",x2:"14",y1:"11",y2:"11"}]]];/**
 * @license lucide v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _S=Object.freeze(Object.defineProperty({__proto__:null,AArrowDown:yr,AArrowUp:fr,ALargeSmall:Er,Accessibility:xr,Activity:Lr,ActivitySquare:zs,AirVent:Sr,Airplay:Or,AlarmCheck:Ca,AlarmClock:br,AlarmClockCheck:Ca,AlarmClockMinus:ka,AlarmClockOff:wr,AlarmClockPlus:Ha,AlarmMinus:ka,AlarmPlus:Ha,AlarmSmoke:Ar,Album:Ir,AlertCircle:r0,AlertOctagon:Es,AlertTriangle:Zi,AlignCenter:kr,AlignCenterHorizontal:Rr,AlignCenterVertical:Cr,AlignEndHorizontal:Hr,AlignEndVertical:Pr,AlignHorizontalDistributeCenter:Nr,AlignHorizontalDistributeEnd:Vr,AlignHorizontalDistributeStart:Dr,AlignHorizontalJustifyCenter:Ur,AlignHorizontalJustifyEnd:Fr,AlignHorizontalJustifyStart:Br,AlignHorizontalSpaceAround:qr,AlignHorizontalSpaceBetween:Gr,AlignJustify:jr,AlignLeft:Xr,AlignRight:zr,AlignStartHorizontal:$r,AlignStartVertical:Zr,AlignVerticalDistributeCenter:Wr,AlignVerticalDistributeEnd:Jr,AlignVerticalDistributeStart:Yr,AlignVerticalJustifyCenter:Kr,AlignVerticalJustifyEnd:Qr,AlignVerticalJustifyStart:th,AlignVerticalSpaceAround:eh,AlignVerticalSpaceBetween:ah,Ambulance:sh,Ampersand:ih,Ampersands:oh,Amphora:nh,Anchor:rh,Angry:hh,Annoyed:ch,Antenna:dh,Anvil:ph,Aperture:lh,AppWindow:gh,AppWindowMac:Mh,Apple:vh,Archive:_h,ArchiveRestore:uh,ArchiveX:mh,AreaChart:Za,Armchair:Th,ArrowBigDown:fh,ArrowBigDownDash:yh,ArrowBigLeft:xh,ArrowBigLeftDash:Eh,ArrowBigRight:Sh,ArrowBigRightDash:Lh,ArrowBigUp:wh,ArrowBigUpDash:Oh,ArrowDown:Vh,ArrowDown01:bh,ArrowDown10:Ah,ArrowDownAZ:Pa,ArrowDownAz:Pa,ArrowDownCircle:h0,ArrowDownFromLine:Ih,ArrowDownLeft:Rh,ArrowDownLeftFromCircle:d0,ArrowDownLeftFromSquare:Ys,ArrowDownLeftSquare:$s,ArrowDownNarrowWide:Ch,ArrowDownRight:kh,ArrowDownRightFromCircle:p0,ArrowDownRightFromSquare:Ks,ArrowDownRightSquare:Zs,ArrowDownSquare:Ws,ArrowDownToDot:Hh,ArrowDownToLine:Ph,ArrowDownUp:Nh,ArrowDownWideNarrow:Na,ArrowDownZA:Va,ArrowDownZa:Va,ArrowLeft:Bh,ArrowLeftCircle:c0,ArrowLeftFromLine:Dh,ArrowLeftRight:Uh,ArrowLeftSquare:Js,ArrowLeftToLine:Fh,ArrowRight:Xh,ArrowRightCircle:g0,ArrowRightFromLine:qh,ArrowRightLeft:Gh,ArrowRightSquare:ei,ArrowRightToLine:jh,ArrowUp:ec,ArrowUp01:zh,ArrowUp10:$h,ArrowUpAZ:Da,ArrowUpAz:Da,ArrowUpCircle:v0,ArrowUpDown:Zh,ArrowUpFromDot:Wh,ArrowUpFromLine:Jh,ArrowUpLeft:Yh,ArrowUpLeftFromCircle:l0,ArrowUpLeftFromSquare:Qs,ArrowUpLeftSquare:ai,ArrowUpNarrowWide:Ua,ArrowUpRight:Kh,ArrowUpRightFromCircle:M0,ArrowUpRightFromSquare:ti,ArrowUpRightSquare:si,ArrowUpSquare:ii,ArrowUpToLine:Qh,ArrowUpWideNarrow:tc,ArrowUpZA:Fa,ArrowUpZa:Fa,ArrowsUpFromLine:ac,Asterisk:sc,AsteriskSquare:oi,AtSign:ic,Atom:oc,AudioLines:nc,AudioWaveform:rc,Award:hc,Axe:cc,Axis3D:Ba,Axis3d:Ba,Baby:dc,Backpack:pc,Badge:wc,BadgeAlert:lc,BadgeCent:Mc,BadgeCheck:qa,BadgeDollarSign:gc,BadgeEuro:vc,BadgeHelp:uc,BadgeIndianRupee:mc,BadgeInfo:_c,BadgeJapaneseYen:Tc,BadgeMinus:yc,BadgePercent:fc,BadgePlus:Ec,BadgePoundSterling:xc,BadgeRussianRuble:Lc,BadgeSwissFranc:Sc,BadgeX:Oc,BaggageClaim:bc,Ban:Ac,Banana:Ic,Bandage:Rc,Banknote:Cc,BarChart:a0,BarChart2:s0,BarChart3:t0,BarChart4:Qa,BarChartBig:Ka,BarChartHorizontal:Ja,BarChartHorizontalBig:Wa,Barcode:kc,Baseline:Hc,Bath:Pc,Battery:Bc,BatteryCharging:Nc,BatteryFull:Vc,BatteryLow:Dc,BatteryMedium:Uc,BatteryWarning:Fc,Beaker:qc,Bean:jc,BeanOff:Gc,Bed:$c,BedDouble:Xc,BedSingle:zc,Beef:Zc,Beer:Jc,BeerOff:Wc,Bell:sd,BellDot:Yc,BellElectric:Kc,BellMinus:Qc,BellOff:td,BellPlus:ed,BellRing:ad,BetweenHorizonalEnd:Ga,BetweenHorizonalStart:ja,BetweenHorizontalEnd:Ga,BetweenHorizontalStart:ja,BetweenVerticalEnd:id,BetweenVerticalStart:od,BicepsFlexed:nd,Bike:rd,Binary:hd,Binoculars:cd,Biohazard:dd,Bird:pd,Bitcoin:ld,Blend:Md,Blinds:gd,Blocks:vd,Bluetooth:Td,BluetoothConnected:ud,BluetoothOff:md,BluetoothSearching:_d,Bold:yd,Bolt:fd,Bomb:Ed,Bone:xd,Book:zd,BookA:Ld,BookAudio:Sd,BookCheck:Od,BookCopy:wd,BookDashed:Xa,BookDown:bd,BookHeadphones:Ad,BookHeart:Id,BookImage:Rd,BookKey:Cd,BookLock:kd,BookMarked:Hd,BookMinus:Pd,BookOpen:Dd,BookOpenCheck:Nd,BookOpenText:Vd,BookPlus:Ud,BookTemplate:Xa,BookText:Fd,BookType:Bd,BookUp:Gd,BookUp2:qd,BookUser:jd,BookX:Xd,Bookmark:Yd,BookmarkCheck:$d,BookmarkMinus:Zd,BookmarkPlus:Wd,BookmarkX:Jd,BoomBox:Kd,Bot:ep,BotMessageSquare:Qd,BotOff:tp,Box:ap,BoxSelect:ui,Boxes:sp,Braces:za,Brackets:ip,Brain:rp,BrainCircuit:op,BrainCog:np,BrickWall:hp,Briefcase:lp,BriefcaseBusiness:cp,BriefcaseConveyorBelt:dp,BriefcaseMedical:pp,BringToFront:Mp,Brush:gp,Bug:mp,BugOff:vp,BugPlay:up,Building:Tp,Building2:_p,Bus:fp,BusFront:yp,Cable:xp,CableCar:Ep,Cake:Sp,CakeSlice:Lp,Calculator:Op,Calendar:$p,Calendar1:wp,CalendarArrowDown:bp,CalendarArrowUp:Ap,CalendarCheck:Rp,CalendarCheck2:Ip,CalendarClock:Cp,CalendarCog:kp,CalendarDays:Hp,CalendarFold:Pp,CalendarHeart:Np,CalendarMinus:Dp,CalendarMinus2:Vp,CalendarOff:Up,CalendarPlus:Bp,CalendarPlus2:Fp,CalendarRange:qp,CalendarSearch:Gp,CalendarSync:jp,CalendarX:zp,CalendarX2:Xp,Camera:Wp,CameraOff:Zp,CandlestickChart:Ya,Candy:Kp,CandyCane:Jp,CandyOff:Yp,Cannabis:Qp,Captions:$a,CaptionsOff:tl,Car:sl,CarFront:el,CarTaxiFront:al,Caravan:il,Carrot:ol,CaseLower:nl,CaseSensitive:rl,CaseUpper:hl,CassetteTape:cl,Cast:dl,Castle:pl,Cat:ll,Cctv:Ml,ChartArea:Za,ChartBar:Ja,ChartBarBig:Wa,ChartBarDecreasing:gl,ChartBarIncreasing:vl,ChartBarStacked:ul,ChartCandlestick:Ya,ChartColumn:t0,ChartColumnBig:Ka,ChartColumnDecreasing:ml,ChartColumnIncreasing:Qa,ChartColumnStacked:_l,ChartGantt:Tl,ChartLine:e0,ChartNetwork:yl,ChartNoAxesColumn:s0,ChartNoAxesColumnDecreasing:fl,ChartNoAxesColumnIncreasing:a0,ChartNoAxesCombined:El,ChartNoAxesGantt:i0,ChartPie:o0,ChartScatter:n0,ChartSpline:xl,Check:Sl,CheckCheck:Ll,CheckCircle:u0,CheckCircle2:m0,CheckSquare:ri,CheckSquare2:hi,ChefHat:Ol,Cherry:wl,ChevronDown:bl,ChevronDownCircle:_0,ChevronDownSquare:ci,ChevronFirst:Al,ChevronLast:Il,ChevronLeft:Rl,ChevronLeftCircle:T0,ChevronLeftSquare:di,ChevronRight:Cl,ChevronRightCircle:y0,ChevronRightSquare:pi,ChevronUp:kl,ChevronUpCircle:f0,ChevronUpSquare:li,ChevronsDown:Pl,ChevronsDownUp:Hl,ChevronsLeft:Dl,ChevronsLeftRight:Vl,ChevronsLeftRightEllipsis:Nl,ChevronsRight:Fl,ChevronsRightLeft:Ul,ChevronsUp:ql,ChevronsUpDown:Bl,Chrome:Gl,Church:jl,Cigarette:zl,CigaretteOff:Xl,Circle:s4,CircleAlert:r0,CircleArrowDown:h0,CircleArrowLeft:c0,CircleArrowOutDownLeft:d0,CircleArrowOutDownRight:p0,CircleArrowOutUpLeft:l0,CircleArrowOutUpRight:M0,CircleArrowRight:g0,CircleArrowUp:v0,CircleCheck:m0,CircleCheckBig:u0,CircleChevronDown:_0,CircleChevronLeft:T0,CircleChevronRight:y0,CircleChevronUp:f0,CircleDashed:$l,CircleDivide:E0,CircleDollarSign:Zl,CircleDot:Jl,CircleDotDashed:Wl,CircleEllipsis:Yl,CircleEqual:Kl,CircleFadingArrowUp:Ql,CircleFadingPlus:t4,CircleGauge:x0,CircleHelp:L0,CircleMinus:S0,CircleOff:e4,CircleParking:w0,CircleParkingOff:O0,CirclePause:b0,CirclePercent:A0,CirclePlay:I0,CirclePlus:R0,CirclePower:C0,CircleSlash:a4,CircleSlash2:k0,CircleSlashed:k0,CircleStop:H0,CircleUser:N0,CircleUserRound:P0,CircleX:V0,CircuitBoard:i4,Citrus:o4,Clapperboard:n4,Clipboard:v4,ClipboardCheck:r4,ClipboardCopy:h4,ClipboardEdit:U0,ClipboardList:c4,ClipboardMinus:d4,ClipboardPaste:p4,ClipboardPen:U0,ClipboardPenLine:D0,ClipboardPlus:l4,ClipboardSignature:D0,ClipboardType:M4,ClipboardX:g4,Clock:R4,Clock1:u4,Clock10:m4,Clock11:_4,Clock12:T4,Clock2:y4,Clock3:f4,Clock4:E4,Clock5:x4,Clock6:L4,Clock7:S4,Clock8:O4,Clock9:w4,ClockAlert:b4,ClockArrowDown:A4,ClockArrowUp:I4,Cloud:z4,CloudAlert:C4,CloudCog:k4,CloudDownload:F0,CloudDrizzle:H4,CloudFog:P4,CloudHail:N4,CloudLightning:V4,CloudMoon:U4,CloudMoonRain:D4,CloudOff:F4,CloudRain:q4,CloudRainWind:B4,CloudSnow:G4,CloudSun:X4,CloudSunRain:j4,CloudUpload:B0,Cloudy:$4,Clover:Z4,Club:W4,Code:J4,Code2:q0,CodeSquare:Mi,CodeXml:q0,Codepen:Y4,Codesandbox:K4,Coffee:Q4,Cog:t5,Coins:e5,Columns:G0,Columns2:G0,Columns3:j0,Columns4:a5,Combine:s5,Command:i5,Compass:o5,Component:n5,Computer:r5,ConciergeBell:h5,Cone:c5,Construction:d5,Contact:p5,Contact2:X0,ContactRound:X0,Container:l5,Contrast:M5,Cookie:g5,CookingPot:v5,Copy:f5,CopyCheck:u5,CopyMinus:m5,CopyPlus:_5,CopySlash:T5,CopyX:y5,Copyleft:E5,Copyright:x5,CornerDownLeft:L5,CornerDownRight:S5,CornerLeftDown:O5,CornerLeftUp:w5,CornerRightDown:b5,CornerRightUp:A5,CornerUpLeft:I5,CornerUpRight:R5,Cpu:C5,CreativeCommons:k5,CreditCard:H5,Croissant:P5,Crop:N5,Cross:V5,Crosshair:D5,Crown:U5,Cuboid:F5,CupSoda:B5,CurlyBraces:za,Currency:q5,Cylinder:G5,Dam:j5,Database:$5,DatabaseBackup:X5,DatabaseZap:z5,Delete:Z5,Dessert:W5,Diameter:J5,Diamond:Q5,DiamondMinus:Y5,DiamondPercent:z0,DiamondPlus:K5,Dice1:t3,Dice2:e3,Dice3:a3,Dice4:s3,Dice5:i3,Dice6:o3,Dices:n3,Diff:r3,Disc:p3,Disc2:h3,Disc3:c3,DiscAlbum:d3,Divide:l3,DivideCircle:E0,DivideSquare:mi,Dna:g3,DnaOff:M3,Dock:v3,Dog:u3,DollarSign:m3,Donut:_3,DoorClosed:T3,DoorOpen:y3,Dot:f3,DotSquare:_i,Download:E3,DownloadCloud:F0,DraftingCompass:x3,Drama:L3,Dribbble:S3,Drill:O3,Droplet:b3,DropletOff:w3,Droplets:A3,Drum:I3,Drumstick:R3,Dumbbell:C3,Ear:H3,EarOff:k3,Earth:$0,EarthLock:P3,Eclipse:N3,Edit:he,Edit2:Ps,Edit3:Hs,Egg:U3,EggFried:V3,EggOff:D3,Ellipsis:W0,EllipsisVertical:Z0,Equal:q3,EqualApproximately:F3,EqualNot:B3,EqualSquare:Ti,Eraser:G3,EthernetPort:j3,Euro:X3,Expand:z3,ExternalLink:$3,Eye:J3,EyeClosed:Z3,EyeOff:W3,Facebook:Y3,Factory:K3,Fan:Q3,FastForward:tM,Feather:eM,Fence:aM,FerrisWheel:sM,Figma:iM,File:e6,FileArchive:oM,FileAudio:rM,FileAudio2:nM,FileAxis3D:J0,FileAxis3d:J0,FileBadge:cM,FileBadge2:hM,FileBarChart:Y0,FileBarChart2:K0,FileBox:dM,FileChartColumn:K0,FileChartColumnIncreasing:Y0,FileChartLine:Q0,FileChartPie:ts,FileCheck:lM,FileCheck2:pM,FileClock:MM,FileCode:vM,FileCode2:gM,FileCog:es,FileCog2:es,FileDiff:uM,FileDigit:mM,FileDown:_M,FileEdit:ss,FileHeart:TM,FileImage:yM,FileInput:fM,FileJson:xM,FileJson2:EM,FileKey:SM,FileKey2:LM,FileLineChart:Q0,FileLock:wM,FileLock2:OM,FileMinus:AM,FileMinus2:bM,FileMusic:IM,FileOutput:RM,FilePen:ss,FilePenLine:as,FilePieChart:ts,FilePlus:kM,FilePlus2:CM,FileQuestion:HM,FileScan:PM,FileSearch:VM,FileSearch2:NM,FileSignature:as,FileSliders:DM,FileSpreadsheet:UM,FileStack:FM,FileSymlink:BM,FileTerminal:qM,FileText:GM,FileType:XM,FileType2:jM,FileUp:zM,FileUser:$M,FileVideo:WM,FileVideo2:ZM,FileVolume:YM,FileVolume2:JM,FileWarning:KM,FileX:t6,FileX2:QM,Files:a6,Film:s6,Filter:o6,FilterX:i6,Fingerprint:n6,FireExtinguisher:r6,Fish:d6,FishOff:h6,FishSymbol:c6,Flag:g6,FlagOff:p6,FlagTriangleLeft:l6,FlagTriangleRight:M6,Flame:u6,FlameKindling:v6,Flashlight:_6,FlashlightOff:m6,FlaskConical:y6,FlaskConicalOff:T6,FlaskRound:f6,FlipHorizontal:x6,FlipHorizontal2:E6,FlipVertical:S6,FlipVertical2:L6,Flower:w6,Flower2:O6,Focus:b6,FoldHorizontal:A6,FoldVertical:I6,Folder:ig,FolderArchive:R6,FolderCheck:C6,FolderClock:k6,FolderClosed:H6,FolderCode:P6,FolderCog:is,FolderCog2:is,FolderDot:N6,FolderDown:V6,FolderEdit:os,FolderGit:U6,FolderGit2:D6,FolderHeart:F6,FolderInput:B6,FolderKanban:q6,FolderKey:G6,FolderLock:j6,FolderMinus:X6,FolderOpen:$6,FolderOpenDot:z6,FolderOutput:Z6,FolderPen:os,FolderPlus:W6,FolderRoot:J6,FolderSearch:K6,FolderSearch2:Y6,FolderSymlink:Q6,FolderSync:tg,FolderTree:eg,FolderUp:ag,FolderX:sg,Folders:og,Footprints:ng,ForkKnife:oo,ForkKnifeCrossed:io,Forklift:rg,FormInput:Vs,Forward:hg,Frame:cg,Framer:dg,Frown:pg,Fuel:lg,Fullscreen:Mg,FunctionSquare:yi,GalleryHorizontal:vg,GalleryHorizontalEnd:gg,GalleryThumbnails:ug,GalleryVertical:_g,GalleryVerticalEnd:mg,Gamepad:yg,Gamepad2:Tg,GanttChart:i0,GanttChartSquare:n2,Gauge:fg,GaugeCircle:x0,Gavel:Eg,Gem:xg,Ghost:Lg,Gift:Sg,GitBranch:wg,GitBranchPlus:Og,GitCommit:ns,GitCommitHorizontal:ns,GitCommitVertical:bg,GitCompare:Ig,GitCompareArrows:Ag,GitFork:Rg,GitGraph:Cg,GitMerge:kg,GitPullRequest:Ug,GitPullRequestArrow:Hg,GitPullRequestClosed:Pg,GitPullRequestCreate:Vg,GitPullRequestCreateArrow:Ng,GitPullRequestDraft:Dg,Github:Fg,Gitlab:Bg,GlassWater:qg,Glasses:Gg,Globe:Xg,Globe2:$0,GlobeLock:jg,Goal:zg,Grab:$g,GraduationCap:Zg,Grape:Wg,Grid:o2,Grid2X2:hs,Grid2X2Plus:rs,Grid2x2:hs,Grid2x2Check:Jg,Grid2x2Plus:rs,Grid2x2X:Yg,Grid3X3:o2,Grid3x3:o2,Grip:t8,GripHorizontal:Kg,GripVertical:Qg,Group:e8,Guitar:a8,Ham:s8,Hammer:i8,Hand:c8,HandCoins:o8,HandHeart:n8,HandHelping:cs,HandMetal:r8,HandPlatter:h8,Handshake:d8,HardDrive:M8,HardDriveDownload:p8,HardDriveUpload:l8,HardHat:g8,Hash:v8,Haze:u8,HdmiPort:m8,Heading:L8,Heading1:_8,Heading2:T8,Heading3:y8,Heading4:f8,Heading5:E8,Heading6:x8,HeadphoneOff:S8,Headphones:O8,Headset:w8,Heart:C8,HeartCrack:b8,HeartHandshake:A8,HeartOff:I8,HeartPulse:R8,Heater:k8,HelpCircle:L0,HelpingHand:cs,Hexagon:H8,Highlighter:P8,History:N8,Home:ds,Hop:D8,HopOff:V8,Hospital:U8,Hotel:F8,Hourglass:B8,House:ds,HousePlug:q8,HousePlus:G8,IceCream:ls,IceCream2:ps,IceCreamBowl:ps,IceCreamCone:ls,IdCard:j8,Image:K8,ImageDown:X8,ImageMinus:z8,ImageOff:$8,ImagePlay:Z8,ImagePlus:W8,ImageUp:J8,ImageUpscale:Y8,Images:Q8,Import:tv,Inbox:ev,Indent:gs,IndentDecrease:Ms,IndentIncrease:gs,IndianRupee:av,Infinity:sv,Info:iv,Inspect:Oi,InspectionPanel:ov,Instagram:nv,Italic:rv,IterationCcw:hv,IterationCw:cv,JapaneseYen:dv,Joystick:pv,Kanban:lv,KanbanSquare:fi,KanbanSquareDashed:gi,Key:vv,KeyRound:Mv,KeySquare:gv,Keyboard:_v,KeyboardMusic:uv,KeyboardOff:mv,Lamp:Lv,LampCeiling:Tv,LampDesk:yv,LampFloor:fv,LampWallDown:Ev,LampWallUp:xv,LandPlot:Sv,Landmark:Ov,Languages:wv,Laptop:Av,Laptop2:vs,LaptopMinimal:vs,LaptopMinimalCheck:bv,Lasso:Rv,LassoSelect:Iv,Laugh:Cv,Layers:us,Layers2:kv,Layers3:us,Layout:ks,LayoutDashboard:Hv,LayoutGrid:Pv,LayoutList:Nv,LayoutPanelLeft:Vv,LayoutPanelTop:Dv,LayoutTemplate:Uv,Leaf:Fv,LeafyGreen:Bv,Lectern:qv,LetterText:Gv,Library:Xv,LibraryBig:jv,LibrarySquare:Ei,LifeBuoy:zv,Ligature:$v,Lightbulb:Wv,LightbulbOff:Zv,LineChart:e0,Link:Kv,Link2:Yv,Link2Off:Jv,Linkedin:Qv,List:uu,ListCheck:tu,ListChecks:eu,ListCollapse:au,ListEnd:su,ListFilter:ou,ListFilterPlus:iu,ListMinus:nu,ListMusic:ru,ListOrdered:hu,ListPlus:cu,ListRestart:du,ListStart:pu,ListTodo:lu,ListTree:Mu,ListVideo:gu,ListX:vu,Loader:_u,Loader2:ms,LoaderCircle:ms,LoaderPinwheel:mu,Locate:fu,LocateFixed:Tu,LocateOff:yu,Lock:xu,LockKeyhole:Eu,LockKeyholeOpen:_s,LockOpen:Ts,LogIn:Lu,LogOut:Su,Logs:Ou,Lollipop:wu,Luggage:bu,MSquare:xi,Magnet:Au,Mail:Du,MailCheck:Iu,MailMinus:Ru,MailOpen:Cu,MailPlus:ku,MailQuestion:Hu,MailSearch:Pu,MailWarning:Nu,MailX:Vu,Mailbox:Uu,Mails:Fu,Map:Qu,MapPin:Yu,MapPinCheck:qu,MapPinCheckInside:Bu,MapPinHouse:Gu,MapPinMinus:Xu,MapPinMinusInside:ju,MapPinOff:zu,MapPinPlus:Zu,MapPinPlusInside:$u,MapPinX:Ju,MapPinXInside:Wu,MapPinned:Ku,Martini:t7,Maximize:a7,Maximize2:e7,Medal:s7,Megaphone:o7,MegaphoneOff:i7,Meh:n7,MemoryStick:r7,Menu:h7,MenuSquare:Li,Merge:c7,MessageCircle:y7,MessageCircleCode:d7,MessageCircleDashed:p7,MessageCircleHeart:l7,MessageCircleMore:M7,MessageCircleOff:g7,MessageCirclePlus:v7,MessageCircleQuestion:u7,MessageCircleReply:m7,MessageCircleWarning:_7,MessageCircleX:T7,MessageSquare:N7,MessageSquareCode:f7,MessageSquareDashed:E7,MessageSquareDiff:x7,MessageSquareDot:L7,MessageSquareHeart:S7,MessageSquareLock:O7,MessageSquareMore:w7,MessageSquareOff:b7,MessageSquarePlus:A7,MessageSquareQuote:I7,MessageSquareReply:R7,MessageSquareShare:C7,MessageSquareText:k7,MessageSquareWarning:H7,MessageSquareX:P7,MessagesSquare:V7,Mic:U7,Mic2:ys,MicOff:D7,MicVocal:ys,Microchip:F7,Microscope:B7,Microwave:q7,Milestone:G7,Milk:X7,MilkOff:j7,Minimize:$7,Minimize2:z7,Minus:Z7,MinusCircle:S0,MinusSquare:Si,Monitor:rm,MonitorCheck:W7,MonitorCog:J7,MonitorDot:Y7,MonitorDown:K7,MonitorOff:Q7,MonitorPause:tm,MonitorPlay:em,MonitorSmartphone:am,MonitorSpeaker:sm,MonitorStop:im,MonitorUp:om,MonitorX:nm,Moon:cm,MoonStar:hm,MoreHorizontal:W0,MoreVertical:Z0,Mountain:pm,MountainSnow:dm,Mouse:mm,MouseOff:lm,MousePointer:um,MousePointer2:Mm,MousePointerBan:gm,MousePointerClick:vm,MousePointerSquareDashed:vi,Move:Im,Move3D:fs,Move3d:fs,MoveDiagonal:Tm,MoveDiagonal2:_m,MoveDown:Em,MoveDownLeft:ym,MoveDownRight:fm,MoveHorizontal:xm,MoveLeft:Lm,MoveRight:Sm,MoveUp:bm,MoveUpLeft:Om,MoveUpRight:wm,MoveVertical:Am,Music:Hm,Music2:Rm,Music3:Cm,Music4:km,Navigation:Dm,Navigation2:Nm,Navigation2Off:Pm,NavigationOff:Vm,Network:Um,Newspaper:Fm,Nfc:Bm,Notebook:Xm,NotebookPen:qm,NotebookTabs:Gm,NotebookText:jm,NotepadText:$m,NotepadTextDashed:zm,Nut:Wm,NutOff:Zm,Octagon:Ym,OctagonAlert:Es,OctagonMinus:Jm,OctagonPause:xs,OctagonX:Ls,Omega:Km,Option:Qm,Orbit:t9,Origami:e9,Outdent:Ms,Package:c9,Package2:a9,PackageCheck:s9,PackageMinus:i9,PackageOpen:o9,PackagePlus:n9,PackageSearch:r9,PackageX:h9,PaintBucket:d9,PaintRoller:p9,Paintbrush:l9,Paintbrush2:Ss,PaintbrushVertical:Ss,Palette:M9,Palmtree:$i,PanelBottom:u9,PanelBottomClose:g9,PanelBottomDashed:Os,PanelBottomInactive:Os,PanelBottomOpen:v9,PanelLeft:Is,PanelLeftClose:ws,PanelLeftDashed:bs,PanelLeftInactive:bs,PanelLeftOpen:As,PanelRight:T9,PanelRightClose:m9,PanelRightDashed:Rs,PanelRightInactive:Rs,PanelRightOpen:_9,PanelTop:E9,PanelTopClose:y9,PanelTopDashed:Cs,PanelTopInactive:Cs,PanelTopOpen:f9,PanelsLeftBottom:x9,PanelsLeftRight:j0,PanelsRightBottom:L9,PanelsTopBottom:Fs,PanelsTopLeft:ks,Paperclip:S9,Parentheses:O9,ParkingCircle:w0,ParkingCircleOff:O0,ParkingMeter:w9,ParkingSquare:bi,ParkingSquareOff:wi,PartyPopper:b9,Pause:A9,PauseCircle:b0,PauseOctagon:xs,PawPrint:I9,PcCase:R9,Pen:Ps,PenBox:he,PenLine:Hs,PenOff:C9,PenSquare:he,PenTool:k9,Pencil:V9,PencilLine:H9,PencilOff:P9,PencilRuler:N9,Pentagon:D9,Percent:U9,PercentCircle:A0,PercentDiamond:z0,PercentSquare:Ai,PersonStanding:F9,PhilippinePeso:B9,Phone:Z9,PhoneCall:q9,PhoneForwarded:G9,PhoneIncoming:j9,PhoneMissed:X9,PhoneOff:z9,PhoneOutgoing:$9,Pi:W9,PiSquare:Ii,Piano:J9,Pickaxe:Y9,PictureInPicture:Q9,PictureInPicture2:K9,PieChart:o0,PiggyBank:t_,Pilcrow:s_,PilcrowLeft:e_,PilcrowRight:a_,PilcrowSquare:Ri,Pill:o_,PillBottle:i_,Pin:r_,PinOff:n_,Pipette:h_,Pizza:c_,Plane:l_,PlaneLanding:d_,PlaneTakeoff:p_,Play:wn,PlayCircle:I0,PlaySquare:Ci,Plug:g_,Plug2:M_,PlugZap:Ns,PlugZap2:Ns,Plus:v_,PlusCircle:R0,PlusSquare:ki,Pocket:m_,PocketKnife:u_,Podcast:__,Pointer:y_,PointerOff:T_,Popcorn:f_,Popsicle:E_,PoundSterling:x_,Power:S_,PowerCircle:C0,PowerOff:L_,PowerSquare:Hi,Presentation:O_,Printer:b_,PrinterCheck:w_,Projector:A_,Proportions:I_,Puzzle:R_,Pyramid:C_,QrCode:k_,Quote:H_,Rabbit:P_,Radar:N_,Radiation:V_,Radical:D_,Radio:B_,RadioReceiver:U_,RadioTower:F_,Radius:q_,RailSymbol:G_,Rainbow:j_,Rat:X_,Ratio:z_,Receipt:eT,ReceiptCent:$_,ReceiptEuro:Z_,ReceiptIndianRupee:W_,ReceiptJapaneseYen:J_,ReceiptPoundSterling:Y_,ReceiptRussianRuble:K_,ReceiptSwissFranc:Q_,ReceiptText:tT,RectangleEllipsis:Vs,RectangleHorizontal:aT,RectangleVertical:sT,Recycle:iT,Redo:rT,Redo2:oT,RedoDot:nT,RefreshCcw:cT,RefreshCcwDot:hT,RefreshCw:pT,RefreshCwOff:dT,Refrigerator:lT,Regex:MT,RemoveFormatting:gT,Repeat:mT,Repeat1:vT,Repeat2:uT,Replace:TT,ReplaceAll:_T,Reply:fT,ReplyAll:yT,Rewind:ET,Ribbon:xT,Rocket:LT,RockingChair:ST,RollerCoaster:OT,Rotate3D:Ds,Rotate3d:Ds,RotateCcw:bn,RotateCcwSquare:wT,RotateCw:AT,RotateCwSquare:bT,Route:RT,RouteOff:IT,Router:CT,Rows:Us,Rows2:Us,Rows3:Fs,Rows4:kT,Rss:HT,Ruler:PT,RussianRuble:NT,Sailboat:VT,Salad:DT,Sandwich:UT,Satellite:BT,SatelliteDish:FT,Save:jT,SaveAll:qT,SaveOff:GT,Scale:XT,Scale3D:Bs,Scale3d:Bs,Scaling:zT,Scan:ey,ScanBarcode:$T,ScanEye:ZT,ScanFace:WT,ScanHeart:JT,ScanLine:YT,ScanQrCode:KT,ScanSearch:QT,ScanText:ty,ScatterChart:n0,School:ay,School2:Ji,Scissors:iy,ScissorsLineDashed:sy,ScissorsSquare:Pi,ScissorsSquareDashedBottom:ni,ScreenShare:ny,ScreenShareOff:oy,Scroll:hy,ScrollText:ry,Search:My,SearchCheck:cy,SearchCode:dy,SearchSlash:py,SearchX:ly,Section:gy,Send:uy,SendHorizonal:qs,SendHorizontal:qs,SendToBack:vy,SeparatorHorizontal:my,SeparatorVertical:_y,Server:Ey,ServerCog:Ty,ServerCrash:yy,ServerOff:fy,Settings:Ly,Settings2:xy,Shapes:Sy,Share:wy,Share2:Oy,Sheet:by,Shell:Ay,Shield:Uy,ShieldAlert:Iy,ShieldBan:Ry,ShieldCheck:Cy,ShieldClose:Gs,ShieldEllipsis:ky,ShieldHalf:Hy,ShieldMinus:Py,ShieldOff:Ny,ShieldPlus:Vy,ShieldQuestion:Dy,ShieldX:Gs,Ship:By,ShipWheel:Fy,Shirt:qy,ShoppingBag:Gy,ShoppingBasket:jy,ShoppingCart:Xy,Shovel:zy,ShowerHead:$y,Shrink:Zy,Shrub:Wy,Shuffle:Jy,Sidebar:Is,SidebarClose:ws,SidebarOpen:As,Sigma:Yy,SigmaSquare:Ni,Signal:af,SignalHigh:Ky,SignalLow:Qy,SignalMedium:tf,SignalZero:ef,Signature:sf,Signpost:nf,SignpostBig:of,Siren:rf,SkipBack:hf,SkipForward:cf,Skull:df,Slack:pf,Slash:lf,SlashSquare:Vi,Slice:Mf,Sliders:js,SlidersHorizontal:gf,SlidersVertical:js,Smartphone:mf,SmartphoneCharging:vf,SmartphoneNfc:uf,Smile:Tf,SmilePlus:_f,Snail:yf,Snowflake:ff,Sofa:Ef,SortAsc:Ua,SortDesc:Na,Soup:xf,Space:Lf,Spade:Sf,Sparkle:Of,Sparkles:Xs,Speaker:wf,Speech:bf,SpellCheck:If,SpellCheck2:Af,Spline:Rf,Split:Cf,SplitSquareHorizontal:Di,SplitSquareVertical:Ui,SprayCan:kf,Sprout:Hf,Square:Ff,SquareActivity:zs,SquareArrowDown:Ws,SquareArrowDownLeft:$s,SquareArrowDownRight:Zs,SquareArrowLeft:Js,SquareArrowOutDownLeft:Ys,SquareArrowOutDownRight:Ks,SquareArrowOutUpLeft:Qs,SquareArrowOutUpRight:ti,SquareArrowRight:ei,SquareArrowUp:ii,SquareArrowUpLeft:ai,SquareArrowUpRight:si,SquareAsterisk:oi,SquareBottomDashedScissors:ni,SquareChartGantt:n2,SquareCheck:hi,SquareCheckBig:ri,SquareChevronDown:ci,SquareChevronLeft:di,SquareChevronRight:pi,SquareChevronUp:li,SquareCode:Mi,SquareDashed:ui,SquareDashedBottom:Nf,SquareDashedBottomCode:Pf,SquareDashedKanban:gi,SquareDashedMousePointer:vi,SquareDivide:mi,SquareDot:_i,SquareEqual:Ti,SquareFunction:yi,SquareGanttChart:n2,SquareKanban:fi,SquareLibrary:Ei,SquareM:xi,SquareMenu:Li,SquareMinus:Si,SquareMousePointer:Oi,SquareParking:bi,SquareParkingOff:wi,SquarePen:he,SquarePercent:Ai,SquarePi:Ii,SquarePilcrow:Ri,SquarePlay:Ci,SquarePlus:ki,SquarePower:Hi,SquareRadical:Vf,SquareScissors:Pi,SquareSigma:Ni,SquareSlash:Vi,SquareSplitHorizontal:Di,SquareSplitVertical:Ui,SquareSquare:Df,SquareStack:Uf,SquareTerminal:Fi,SquareUser:qi,SquareUserRound:Bi,SquareX:Gi,Squircle:Bf,Squirrel:qf,Stamp:Gf,Star:zf,StarHalf:jf,StarOff:Xf,Stars:Xs,StepBack:$f,StepForward:Zf,Stethoscope:Wf,Sticker:Jf,StickyNote:Yf,StopCircle:H0,Store:Kf,StretchHorizontal:Qf,StretchVertical:tE,Strikethrough:eE,Subscript:aE,Subtitles:$a,Sun:rE,SunDim:sE,SunMedium:iE,SunMoon:oE,SunSnow:nE,Sunrise:hE,Sunset:cE,Superscript:dE,SwatchBook:pE,SwissFranc:lE,SwitchCamera:ME,Sword:gE,Swords:vE,Syringe:uE,Table:LE,Table2:mE,TableCellsMerge:_E,TableCellsSplit:TE,TableColumnsSplit:yE,TableOfContents:fE,TableProperties:EE,TableRowsSplit:xE,Tablet:OE,TabletSmartphone:SE,Tablets:wE,Tag:bE,Tags:AE,Tally1:IE,Tally2:RE,Tally3:CE,Tally4:kE,Tally5:HE,Tangent:PE,Target:NE,Telescope:VE,Tent:UE,TentTree:DE,Terminal:FE,TerminalSquare:Fi,TestTube:BE,TestTube2:ji,TestTubeDiagonal:ji,TestTubes:qE,Text:$E,TextCursor:jE,TextCursorInput:GE,TextQuote:XE,TextSearch:zE,TextSelect:Xi,TextSelection:Xi,Theater:ZE,Thermometer:YE,ThermometerSnowflake:WE,ThermometerSun:JE,ThumbsDown:KE,ThumbsUp:QE,Ticket:nx,TicketCheck:tx,TicketMinus:ex,TicketPercent:ax,TicketPlus:sx,TicketSlash:ix,TicketX:ox,Tickets:hx,TicketsPlane:rx,Timer:px,TimerOff:cx,TimerReset:dx,ToggleLeft:lx,ToggleRight:Mx,Toilet:gx,Tornado:vx,Torus:ux,Touchpad:_x,TouchpadOff:mx,TowerControl:Tx,ToyBrick:yx,Tractor:fx,TrafficCone:Ex,Train:zi,TrainFront:Lx,TrainFrontTunnel:xx,TrainTrack:Sx,TramFront:zi,Trash:wx,Trash2:Ox,TreeDeciduous:bx,TreePalm:$i,TreePine:Ax,Trees:Ix,Trello:Rx,TrendingDown:Cx,TrendingUp:Hx,TrendingUpDown:kx,Triangle:Nx,TriangleAlert:Zi,TriangleRight:Px,Trophy:Vx,Truck:Dx,Turtle:Ux,Tv:Bx,Tv2:Wi,TvMinimal:Wi,TvMinimalPlay:Fx,Twitch:qx,Twitter:Gx,Type:Xx,TypeOutline:jx,Umbrella:$x,UmbrellaOff:zx,Underline:Zx,Undo:Yx,Undo2:Wx,UndoDot:Jx,UnfoldHorizontal:Kx,UnfoldVertical:Qx,Ungroup:tL,University:Ji,Unlink:aL,Unlink2:eL,Unlock:Ts,UnlockKeyhole:_s,Unplug:sL,Upload:iL,UploadCloud:B0,Usb:oL,User:vL,User2:ao,UserCheck:nL,UserCheck2:Yi,UserCircle:N0,UserCircle2:P0,UserCog:rL,UserCog2:Ki,UserMinus:hL,UserMinus2:Qi,UserPen:cL,UserPlus:dL,UserPlus2:to,UserRound:ao,UserRoundCheck:Yi,UserRoundCog:Ki,UserRoundMinus:Qi,UserRoundPen:pL,UserRoundPlus:to,UserRoundSearch:lL,UserRoundX:eo,UserSearch:ML,UserSquare:qi,UserSquare2:Bi,UserX:gL,UserX2:eo,Users:uL,Users2:so,UsersRound:so,Utensils:oo,UtensilsCrossed:io,UtilityPole:mL,Variable:_L,Vault:TL,Vegan:yL,VenetianMask:fL,Verified:qa,Vibrate:xL,VibrateOff:EL,Video:SL,VideoOff:LL,Videotape:OL,View:wL,Voicemail:bL,Volleyball:AL,Volume:HL,Volume1:IL,Volume2:RL,VolumeOff:CL,VolumeX:kL,Vote:PL,Wallet:VL,Wallet2:no,WalletCards:NL,WalletMinimal:no,Wallpaper:DL,Wand:UL,Wand2:ro,WandSparkles:ro,Warehouse:FL,WashingMachine:BL,Watch:qL,Waves:jL,WavesLadder:GL,Waypoints:XL,Webcam:zL,Webhook:ZL,WebhookOff:$L,Weight:WL,Wheat:YL,WheatOff:JL,WholeWord:KL,Wifi:sS,WifiHigh:QL,WifiLow:tS,WifiOff:eS,WifiZero:aS,Wind:oS,WindArrowDown:iS,Wine:rS,WineOff:nS,Workflow:hS,Worm:cS,WrapText:dS,Wrench:pS,X:lS,XCircle:V0,XOctagon:Ls,XSquare:Gi,Youtube:MS,Zap:vS,ZapOff:gS,ZoomIn:uS,ZoomOut:mS},Symbol.toStringTag,{value:"Module"}));function Uo(c){return c.type==="procedures_defnoreturn"||c.type==="procedures_defreturn"}const fe=class fe extends _a.Icon{constructor(a){super(a),this.definition=a}getType(){return fe.type}getWeight(){return-100}getSize(){return new Ye.Size(24,24)}isShownWhenCollapsed(){return!0}initView(a){if(this.svgRoot)return;super.initView(a);const e=this.svgRoot;e.classList.add("piper-function-fold"),e.setAttribute("role","button"),e.style.cursor="pointer",Ye.dom.createSvgElement("rect",{width:24,height:24,rx:6,fill:"#fff","fill-opacity":.22},e),Ye.dom.createSvgElement("path",{fill:"none",stroke:"white","stroke-width":2.5,"stroke-linecap":"round","stroke-linejoin":"round"},e),this.updateCollapsed()}updateCollapsed(){if(!this.svgRoot)return;const a=this.definition.isCollapsed(),e=a?"展开函数":"折叠函数";this.setTooltip(e),this.svgRoot.setAttribute("aria-label",e),this.svgRoot.setAttribute("aria-expanded",String(!a)),this.svgRoot.querySelector("path").setAttribute("d",a?"M10 6 L16 12 L10 18":"M6 10 L12 16 L18 10")}onClick(){const a=this.definition,e=a.workspace,i=Q.getGroup();i||Q.setGroup(!0);try{const r=a.getRelativeToSurfaceXY(),d=a.getHeightWidth().height;a.setCollapsed(!a.isCollapsed()),de.triggerQueuedRenders(e);const n=a.getHeightWidth().height-d;for(const l of e.getTopBlocks(!1)){const g=l.getRelativeToSurfaceXY();Uo(l)&&Math.abs(g.x-r.x)<2&&g.y>r.y&&l.isMovable()&&l.moveBy(0,n)}}finally{Q.setGroup(i)}}};x(fe,"type",new _a.IconType("piper_function_fold"));let _e=fe;function ho(c){Uo(c)&&!c.workspace.isFlyout&&!c.isInsertionMarker()&&!c.getIcon(_e.type)&&c.addIcon(new _e(c))}var TS=Cn();const yS=So(TS),{blocks:kH,lists:HH,logic:PH,loops:NH,math:VH,procedures:DH,texts:UH,variables:FH,variablesDynamic:BH}=yS,Fo="#52617D";let O2=6;function fS(c){O2=c}let Bo=()=>[];function ES(c){Bo=c}const M1=c=>typeof c=="string"&&c.trim().length>0&&c.length<=80&&c!=="__none__";class xS extends Pt{constructor(){super(function(){var n;const e=[...new Set(Bo().filter(M1))],i=[...new Set((((n=this.getSourceBlock())==null?void 0:n.workspace.getAllBlocks(!1))??[]).filter(l=>l.type==="p_record").map(l=>l.getFieldValue("NAME")).filter(M1))],r=this.referencedName??this.getValue(),d=[["选择姿态","__none__"],...e.map(l=>[l,l])];for(const l of i)e.includes(l)||d.push([l+"（程序记录）",l]);return M1(r)&&!e.includes(r)&&!i.includes(r)&&d.push([r+"（运行时查找）",r]),d});x(this,"referencedName")}doClassValidation_(e){return e!=="__none__"&&!M1(e)?null:(this.referencedName=e,this.getOptions(!1),super.doClassValidation_(e)??null)}}const co={type:"field_dropdown",name:"J",options:()=>Array.from({length:O2},(c,a)=>["J"+(a+1),String(a+1)])},r2={type:"field_dropdown",name:"OP",options:[["≥",">="],["≤","<="],[">",">"],["<","<"]]},c1=(c,a,e)=>({type:"field_number",name:c,value:a,min:e}),d1=(c,a,e,i)=>({type:c,message0:a,args0:e,tooltip:i,output:"Boolean",colour:Fo,inputsInline:!0}),G1=[["关节到达角度","JOINT_AT","p_joint_at"],["已移动到姿态","POSE_AT","p_pose_at"],["关节角度比较","JOINT_TEST","p_joint_test"],["夹爪是否夹持物体","HOLDING","p_holding"],["夹爪开度比较","GRIPPER","p_gripper_test"],["末端坐标比较","TCP","p_tcp_test"],["运行时间达到","TIME","p_time_test"]];Ee([d1("p_joint_at","%1 到达 %2 °（允许误差 ± %3 °）",[co,c1("TARGET",30),c1("TOL",.5,.001)],"用当前关节反馈判断。目标 30°、误差 ±0.5° 时，29.5° 到 30.5°（含边界）均成立。"),d1("p_joint_test","%1 当前角度 %2 %3 °",[co,r2,c1("TARGET",30)],"每次判断时读取指定关节的角度。"),d1("p_holding","夹爪是否夹持物体",[],"仅原生 MuJoCo 工位。两侧指垫对同一工件的接触力均超过 0.08 N。不能保证后续不会滑落。"),d1("p_gripper_test","夹爪开度 %1 %2 mm",[r2,c1("TARGET",5,0)],"比较当前开度与阈值。开度本身不能证明已经抓牢。"),d1("p_tcp_test","末端 %1 %2 %3 mm",[{type:"field_dropdown",name:"AXIS",options:[["X","1"],["Y","2"],["Z","3"]]},r2,c1("TARGET",100)],"以当前关节反馈和工具偏移计算基座坐标系中的 TCP 位置。"),d1("p_time_test","运行时间达到 %1 秒",[c1("TARGET",1,0)],"运行时间大于或等于设定秒数时成立。")]);bt.p_pose_at={init:function(){this.appendDummyInput().appendField("已移动到姿态").appendField(new xS,"POSE").appendField("允许误差 ±").appendField(new ue(.5,0,1e9),"TOL").appendField("°"),this.setOutput(!0,"Boolean"),this.setColour(Fo),this.setInputsInline(!0),this.setTooltip("按运行时姿态库的全部关节角逐轴判断，包含误差边界；不判断夹爪，也不会下发移动。运行中先记录的同名姿态也可使用。")}};const t1=(c,...a)=>({calc:c,args:a});function LS(c){const a=Number(c.getFieldValue("TARGET")),e=()=>({get:"joint",index:Number(c.getFieldValue("J"))});switch(c.type){case"p_holding":return{get:"holding"};case"p_pose_at":{const i=c.getFieldValue("POSE"),r=c.getFieldValue("TOL");if(!M1(i))throw new Error("请选择要判断的姿态；此条件不会移动机械臂。");if(typeof r!="number"||!Number.isFinite(r)||r<0||r>1e9)throw new Error("姿态允许误差必须是非负有限角度。");return{get:"at_pose",pose:i,tolerance:r}}case"p_joint_at":return t1("<=",t1("abs",t1("-",e(),a)),Number(c.getFieldValue("TOL")));case"p_joint_test":return t1(c.getFieldValue("OP"),e(),a);case"p_tcp_test":return t1(c.getFieldValue("OP"),{get:"ee",index:Number(c.getFieldValue("AXIS"))},a);case"p_gripper_test":return t1(c.getFieldValue("OP"),{get:"gripper"},a);case"p_time_test":return t1(">=",{get:"time"},a)}}function SS(c){var d,n;if((c==null?void 0:c.get)==="holding")return{type:"p_holding",fields:{}};if((c==null?void 0:c.get)==="at_pose"){const l=c.tolerance===void 0?.5:c.tolerance;if(M1(c.pose)&&typeof l=="number"&&Number.isFinite(l)&&l>=0&&l<=1e9)return{type:"p_pose_at",fields:{POSE:c.pose,TOL:l}};throw new Error("姿态判断需要有效名称和非负有限角度误差。")}if(!Array.isArray(c==null?void 0:c.args)||c.args.length!==2||![">=","<=",">","<"].includes(c.calc))return;const[a,e]=c.args;if(typeof e!="number"||!Number.isFinite(e))return;const i=l=>Number.isInteger(l)&&Number(l)>=1&&Number(l)<=O2,r=(a==null?void 0:a.calc)==="abs"&&((d=a.args)==null?void 0:d.length)===1?a.args[0]:null;if(c.calc==="<="&&e>=.001&&(r==null?void 0:r.calc)==="-"&&((n=r.args)==null?void 0:n.length)===2){const[l,g]=r.args;if((l==null?void 0:l.get)==="joint"&&i(l.index)&&Number.isFinite(g))return{type:"p_joint_at",fields:{J:l.index,TARGET:g,TOL:e}}}if((a==null?void 0:a.get)==="joint"&&i(a.index))return{type:"p_joint_test",fields:{J:a.index,OP:c.calc,TARGET:e}};if((a==null?void 0:a.get)==="ee"&&[1,2,3].includes(a.index))return{type:"p_tcp_test",fields:{AXIS:a.index,OP:c.calc,TARGET:e}};if((a==null?void 0:a.get)==="gripper"&&e>=0)return{type:"p_gripper_test",fields:{OP:c.calc,TARGET:e}};if((a==null?void 0:a.get)==="time"&&c.calc===">="&&e>=0)return{type:"p_time_test",fields:{TARGET:e}}}kn.register("piper_choose_condition",function(){const c=this;c.getField("VALUE").setValidator(a=>{var d;if(!G1.find(([,n])=>n===a))return a;const i=(d=c.outputConnection)==null?void 0:d.targetConnection,r=c.workspace;return!i||!(r instanceof Oo)||r.isFlyout||r.options.readOnly||queueMicrotask(()=>{c.isDisposed()||r.options.readOnly||i.targetBlock()!==c||qo(i,c,a)}),null})});const OS={...Object.fromEntries(G1.map(([,c,a])=>[c,{type:a}])),AND:{type:"logic_operation",fields:{OP:"AND"}},OR:{type:"logic_operation",fields:{OP:"OR"}},NOT:{type:"logic_negate"},COMPARE:{type:"logic_compare"},TRUE:{type:"logic_boolean",fields:{BOOL:"TRUE"}},FALSE:{type:"logic_boolean",fields:{BOOL:"FALSE"}}};function wS(){return[["换条件","MENU"],...G1.map(([c,a])=>[c,a]),["数值或文字比较","COMPARE"],["两个判断都成立","AND"],["任一判断成立","OR"],["判断不成立","NOT"],["恒为真","TRUE"],["恒为假","FALSE"],["清空此条件","CLEAR"]]}class bS extends Pt{isSerializable(){return!1}}function h2(c){var a;if(!(!(c instanceof Hn)||c.workspace.isFlyout||c.isInsertionMarker()))for(const e of c.inputList){const i=e.connection;if(!i||i.type!==E2.INPUT_VALUE||!((a=i.getCheck())!=null&&a.includes("Boolean")))continue;const r="RESELECT_"+e.name,d=i.targetBlock(),n=c.getField(r);if(!d||d.isShadow()&&d.type==="p_input_boolean"){n&&e.removeField(r);continue}if(n)continue;const l=new bS(wS(),g=>{const o=i.targetBlock();return g==="MENU"||!o||!c.isEditable()||queueMicrotask(()=>{c.isDisposed()||!c.isEditable()||o.isDisposed()||i.targetBlock()!==o||qo(i,o,g)}),null});e.appendField(l,r)}}function qo(c,a,e){const i=a.workspace;if(!(i instanceof Oo)||i.options.readOnly)return;const r=OS[e];if(!r&&e!=="CLEAR")return;if((r==null?void 0:r.type)===a.type){for(const[n,l]of Object.entries(r.fields??{}))a.getFieldValue(n)!==l&&a.setFieldValue(l,n);return}const d=Q.getGroup();d||Q.setGroup(!0);try{if(a.isShadow()||a.dispose(!1),e==="CLEAR"){const n=c.targetBlock();(n==null?void 0:n.type)==="p_input_boolean"?n.setFieldValue("UNSET","VALUE"):c.setShadowState({type:"p_input_boolean",fields:{VALUE:"UNSET"}})}else{const n=g2.blocks.append(r,i,{recordUndo:!0});c.connect(n.outputConnection)||n.dispose(!1)}}finally{Q.setGroup(d)}}const Go={p_input_number:"输入数值",p_input_value:"输入值",p_input_list:"输入列表"};for(const[c,a]of Object.entries(Go))Ee([{type:c,message0:"%1",args0:[{type:"field_input",name:"VALUE",text:a}],output:c==="p_input_number"?"Number":c==="p_input_list"?"Array":null,colour:"#526370",tooltip:"点击输入，或把值积木拖到这里替换。"}]);Ee([{type:"p_input_boolean",message0:"%1",colour:"#52617D",output:"Boolean",args0:[{type:"field_dropdown",name:"VALUE",options:[["选择或拖入判断","UNSET"],...G1.map(([c,a])=>[c,a]),["恒为真","TRUE"],["恒为假","FALSE"]]}],extensions:["piper_choose_condition"],tooltip:"选择一个机器人判断，或从“条件”拖入积木。"}]);function AS(c){var r,d;const a=String(c.getFieldValue("VALUE")),e=a.trim();if(c.type==="p_input_boolean"){if(e==="TRUE"||e==="FALSE")return e==="TRUE";throw new Error("请选择判断，例如“关节到达角度”，或从“条件”拖入判断积木。")}if(!e||e===Go[c.type])throw new Error("还有未填写的参数。点击占位文字输入，或拖入相应类型的值积木。");if(c.type==="p_input_number"){const n=Number(e);if(!Number.isFinite(n))throw new Error("数字参数必须是有限数值："+a);return n}if(c.type==="p_input_list"){let n;try{n=JSON.parse(e)}catch{}if(!Array.isArray(n))throw new Error("列表请按 [1,2,3] 格式输入，或拖入列表积木。");return n.map(Me)}const i=(d=(r=c.outputConnection)==null?void 0:r.targetConnection)==null?void 0:d.getCheck();if(i!=null&&i.includes("String")&&i.includes("Array")){if(!e.startsWith("["))return a;const n=JSON.parse(e);if(!Array.isArray(n))throw new Error("列表请按 [1,2,3] 格式输入。");return n.map(Me)}try{return Me(JSON.parse(e))}catch{return a}}function Me(c){if(Array.isArray(c))return c.map(Me);if(typeof c=="string"||typeof c=="boolean"||typeof c=="number"&&Number.isFinite(c))return c;throw new Error("仅支持文字、数字、布尔值和列表。")}function Te(c){var a,e;for(const i of c.inputList){const r=i.connection;if(!r||r.type!==E2.INPUT_VALUE)continue;const d=((a=r.getShadowState())==null?void 0:a.type)??((e=r.getShadowDom())==null?void 0:e.getAttribute("type")),n=r.getCheck();if(d&&r.targetBlock()){const g=IS[d];if(!g||!n||n.includes(g))continue}const l=jo(n);l&&r.setShadowState(l)}}const IS={math_number:"Number",p_input_number:"Number",logic_boolean:"Boolean",p_input_boolean:"Boolean",text:"String",p_input_list:"Array",p_pose_value:"Pose"};function jo(c){const a={Number:"p_input_number",Boolean:"p_input_boolean",Pose:"p_pose_value",String:"text",Array:"p_input_list"};return(c==null?void 0:c.length)===1?a[c[0]]?{type:a[c[0]]}:null:{type:"p_input_value"}}const po=new Map;function RS(c){const a=po.get(c);if(a)return a;const e={};Q.disable();const i=new Pn;try{const r=i.newBlock(c);for(const d of r.inputList){const n=d.connection;if((n==null?void 0:n.type)!==E2.INPUT_VALUE)continue;const l=jo(n.getCheck());l&&(e[d.name]={shadow:l})}}finally{i.dispose(),Q.enable()}return po.set(c,e),e}const CS={lists_getIndex:{AT:"WHERE"},lists_setIndex:{AT:"WHERE"},lists_getSublist:{AT1:"WHERE1",AT2:"WHERE2"}};function kS(c){var d;const a=structuredClone(c),e=a.listIndexBase!==0;delete a.listIndexBase;function i(n,l){var o,v;const g=n.type==="math_number"?(o=n.fields)==null?void 0:o.NUM:n.type==="p_input_number"?(v=n.fields)==null?void 0:v.VALUE:void 0;if((typeof g=="number"||typeof g=="string"&&g.trim())&&Number.isFinite(Number(g))){const T=Number(g)-1;return n.type==="math_number"?{...n,fields:{...n.fields,NUM:T}}:{...n,fields:{...n.fields,VALUE:String(T)}}}return n.type==="p_input_number"?n:{type:"math_arithmetic",fields:{OP:"MINUS"},inputs:{A:l?{shadow:n}:{block:n},B:{shadow:{type:"math_number",fields:{NUM:1}}}}}}function r(n){var g,o,v,T,m,u,_,y,p,O,w;if(!n)return;if(n.type==="p_open"&&((g=n.fields)==null?void 0:g.FORCE)===void 0&&(n.fields={...n.fields,FORCE:.3}),n.type==="p_move_value"){const R=(o=n.inputs)==null?void 0:o.POSE,L=(R==null?void 0:R.block)??(R==null?void 0:R.shadow),P=((v=n.fields)==null?void 0:v.MODE)??"movej";if((L==null?void 0:L.type)==="p_pose_value"||(L==null?void 0:L.type)==="p_pose_offset_value"){const H=L.type==="p_pose_offset_value";n.type=H?"p_offset_pose":P==="linear_pose"?"p_linear_pose":"p_pose",n.fields={POSE:((T=L.fields)==null?void 0:T.POSE)??"__none__",...H?{MODE:P}:{}},n.inputs=H?L.inputs:{}}}const l={p_xyz:"keep",p_pose6:"rpy",p_pose_quat:"quat",p_pose_direction:"tool_z"};if(Object.hasOwn(l,n.type)&&(n.fields={MODE:"movel",ATT:l[n.type]},n.type="p_cartesian"),["p_pose","p_linear_pose","p_offset_pose"].includes(n.type)){const R=n.type==="p_offset_pose";n.fields={...n.fields,MODE:R?((m=n.fields)==null?void 0:m.MODE)??"linear_pose":n.type==="p_pose"?"movej":"linear_pose",OFFSET:R?"on":"off"},n.type="p_teach"}for(const[R,L]of Object.entries(n.inputs??{})){const P=L.block;P&&!L.shadow&&["math_number","text","logic_boolean"].includes(P.type)&&Object.keys(P).every(A=>["type","fields","id"].includes(A))?(L.shadow={type:P.type,fields:P.fields},delete L.block):r(P),L.shadow&&L.shadow!==P&&r(L.shadow);const H=(u=CS[n.type])==null?void 0:u[R];e&&H&&(((_=n.fields)==null?void 0:_[H])??"FROM_START")==="FROM_START"&&(L.block&&(L.block=i(L.block,!1)),L.shadow&&(L.shadow=i(L.shadow,!0))),(y={controls_if:/^IF[0-9]+$/,controls_whileUntil:/^BOOL$/,p_wait_until:/^CONDITION$/,logic_operation:/^[AB]$/,logic_negate:/^BOOL$/}[n.type])!=null&&y.test(R)&&((p=L.shadow)==null?void 0:p.type)==="logic_boolean"&&(L.shadow={type:"p_input_boolean",fields:{VALUE:((O=L.shadow.fields)==null?void 0:O.BOOL)??"TRUE"}})}r((w=n.next)==null?void 0:w.block)}if((d=a.blocks)!=null&&d.blocks){a.blocks.blocks=a.blocks.blocks.filter(n=>n.type!=="p_pose_value");for(const n of a.blocks.blocks)r(n)}return a}var ge={exports:{}},HS=ge.exports,lo;function PS(){return lo||(lo=1,(function(c,a){(function(e,i){c.exports=i()})(HS,function(){var e=e||{Msg:Object.create(null)};return e.Msg.ABORT_MOVE="Abort move",e.Msg.ADD_COMMENT="添加注释",e.Msg.ALT_KEY="Alt",e.Msg.CANNOT_DELETE_VARIABLE_PROCEDURE="不能删除变量“%1”，因为它是函数“%2”定义的一部分",e.Msg.CHANGE_VALUE_TITLE="更改值：",e.Msg.CHROME_OS="ChromeOS",e.Msg.CLEAN_UP="整理块",e.Msg.CLOSE="Close",e.Msg.COLLAPSED_WARNINGS_WARNING="已收起的信息块内包含警告。",e.Msg.COLLAPSE_ALL="折叠块",e.Msg.COLLAPSE_BLOCK="折叠块",e.Msg.COLOUR_BLEND_COLOUR1="颜色1",e.Msg.COLOUR_BLEND_COLOUR2="颜色2",e.Msg.COLOUR_BLEND_HELPURL="https://meyerweb.com/eric/tools/color-blend/#:::rgbp",e.Msg.COLOUR_BLEND_RATIO="比例",e.Msg.COLOUR_BLEND_TITLE="混合",e.Msg.COLOUR_BLEND_TOOLTIP="把两种颜色以一个给定的比例(0.0-1.0)进行混合。",e.Msg.COLOUR_PICKER_HELPURL="https://zh.wikipedia.org/wiki/颜色",e.Msg.COLOUR_PICKER_TOOLTIP="从调色板中选择一种颜色。",e.Msg.COLOUR_RANDOM_HELPURL="http://randomcolour.com",e.Msg.COLOUR_RANDOM_TITLE="随机颜色",e.Msg.COLOUR_RANDOM_TOOLTIP="随机选择一种颜色。",e.Msg.COLOUR_RGB_BLUE="蓝色",e.Msg.COLOUR_RGB_GREEN="绿色",e.Msg.COLOUR_RGB_HELPURL="https://www.december.com/html/spec/colorpercompact.html",e.Msg.COLOUR_RGB_RED="红色",e.Msg.COLOUR_RGB_TITLE="颜色",e.Msg.COLOUR_RGB_TOOLTIP="通过指定红色、绿色和蓝色的量创建一种颜色。所有的值必须在0和100之间。",e.Msg.COMMAND_KEY="⌘ Command",e.Msg.CONTROLS_FLOW_STATEMENTS_HELPURL="https://github.com/google/blockly/wiki/Loops#loop-termination-blocks",e.Msg.CONTROLS_FLOW_STATEMENTS_OPERATOR_BREAK="跳出循环",e.Msg.CONTROLS_FLOW_STATEMENTS_OPERATOR_CONTINUE="继续下一轮循环",e.Msg.CONTROLS_FLOW_STATEMENTS_TOOLTIP_BREAK="跳出包含它的循环。",e.Msg.CONTROLS_FLOW_STATEMENTS_TOOLTIP_CONTINUE="跳过本轮循环的剩余部分，并继进行续下一轮循环。",e.Msg.CONTROLS_FLOW_STATEMENTS_WARNING="警告：这个块只能在循环内使用。",e.Msg.CONTROLS_FOREACH_HELPURL="https://github.com/google/blockly/wiki/Loops#for-each",e.Msg.CONTROLS_FOREACH_TITLE="遍历列表 %2 里的每一项 %1",e.Msg.CONTROLS_FOREACH_TOOLTIP="遍历列表中的每一项，将变量“%1”设为所选项，并执行一些语句。",e.Msg.CONTROLS_FOR_HELPURL="https://github.com/google/blockly/wiki/Loops#count-with",e.Msg.CONTROLS_FOR_TITLE="变量 %1 从 %2 数到 %3 每次增加 %4",e.Msg.CONTROLS_FOR_TOOLTIP="让变量“%1”记录开始数到结束数之间指定间隔的值，并执行指定的块。",e.Msg.CONTROLS_IF_ELSEIF_TOOLTIP="在这个if语句块中增加一个条件。",e.Msg.CONTROLS_IF_ELSE_TOOLTIP="在这个if语句块中添加一个最终的，包括所有其余情况的条件。",e.Msg.CONTROLS_IF_HELPURL="https://github.com/google/blockly/wiki/IfElse",e.Msg.CONTROLS_IF_IF_TOOLTIP="增加、删除或重新排列各节来重新配置这个if语句块。",e.Msg.CONTROLS_IF_MSG_ELSE="否则",e.Msg.CONTROLS_IF_MSG_ELSEIF="否则如果",e.Msg.CONTROLS_IF_MSG_IF="如果",e.Msg.CONTROLS_IF_TOOLTIP_1="如果值为真，执行一些语句。",e.Msg.CONTROLS_IF_TOOLTIP_2="如果值为真，则执行第一块语句。否则，则执行第二块语句。",e.Msg.CONTROLS_IF_TOOLTIP_3="如果第一个值为真，则执行第一块的语句。否则，如果第二个值为真，则执行第二块的语句。",e.Msg.CONTROLS_IF_TOOLTIP_4="如果第一个值为真，则执行第一块对语句。否则，如果第二个值为真，则执行语句的第二块。如果没有值为真，则执行最后一块的语句。",e.Msg.CONTROLS_REPEAT_HELPURL="https://zh.wikipedia.org/wiki/For循环",e.Msg.CONTROLS_REPEAT_INPUT_DO="执行",e.Msg.CONTROLS_REPEAT_TITLE="重复 %1 次",e.Msg.CONTROLS_REPEAT_TOOLTIP="多次执行一些语句。",e.Msg.CONTROLS_WHILEUNTIL_HELPURL="https://github.com/google/blockly/wiki/Loops#repeat",e.Msg.CONTROLS_WHILEUNTIL_OPERATOR_UNTIL="重复直到条件满足",e.Msg.CONTROLS_WHILEUNTIL_OPERATOR_WHILE="当条件满足时重复",e.Msg.CONTROLS_WHILEUNTIL_TOOLTIP_UNTIL="只要值为假，就一直循环执行一些语句。",e.Msg.CONTROLS_WHILEUNTIL_TOOLTIP_WHILE="只要值为真，就一直循环执行一些语句。",e.Msg.CONTROL_KEY="Ctrl",e.Msg.COPY_SHORTCUT="Copy (%1)",e.Msg.CUT_SHORTCUT="Cut (%1)",e.Msg.DELETE_ALL_BLOCKS="删除所有 %1 个块吗？",e.Msg.DELETE_BLOCK="删除块",e.Msg.DELETE_KEY="Del",e.Msg.DELETE_SHORTCUT="Delete block (%1)",e.Msg.DELETE_VARIABLE="删除变量“%1”",e.Msg.DELETE_VARIABLE_CONFIRMATION="要删除对变量“%2”的%1个引用吗？",e.Msg.DELETE_X_BLOCKS="删除 %1 个块",e.Msg.DIALOG_CANCEL="取消",e.Msg.DIALOG_OK="确认",e.Msg.DISABLE_BLOCK="禁用块",e.Msg.DUPLICATE_BLOCK="复制",e.Msg.DUPLICATE_COMMENT="复制注释",e.Msg.EDIT_BLOCK_CONTENTS="Edit Block contents (%1)",e.Msg.ENABLE_BLOCK="启用块",e.Msg.EXPAND_ALL="展开块",e.Msg.EXPAND_BLOCK="展开块",e.Msg.EXTERNAL_INPUTS="外部输入",e.Msg.FINISH_MOVE="Finish move",e.Msg.HELP="帮助",e.Msg.HELP_PROMPT="Press %1 for help on keyboard controls",e.Msg.INLINE_INPUTS="单行输入",e.Msg.INSERT_BLOCK="Insert Block (%1)",e.Msg.LINUX="Linux",e.Msg.LISTS_CREATE_EMPTY_HELPURL="https://github.com/google/blockly/wiki/Lists#create-empty-list",e.Msg.LISTS_CREATE_EMPTY_TITLE="创建空列表",e.Msg.LISTS_CREATE_EMPTY_TOOLTIP="返回一个列表，长度为 0，不包含任何数据记录",e.Msg.LISTS_CREATE_WITH_CONTAINER_TITLE_ADD="列表",e.Msg.LISTS_CREATE_WITH_CONTAINER_TOOLTIP="增加、删除或重新排列各部分以此重新配置这个列表块。",e.Msg.LISTS_CREATE_WITH_HELPURL="https://github.com/google/blockly/wiki/Lists#create-list-with",e.Msg.LISTS_CREATE_WITH_INPUT_WITH="创建列表，内容：",e.Msg.LISTS_CREATE_WITH_ITEM_TOOLTIP="将一个项添加到列表中。",e.Msg.LISTS_CREATE_WITH_TOOLTIP="建立一个具有任意数量项目的列表。",e.Msg.LISTS_GET_INDEX_FIRST="第一项",e.Msg.LISTS_GET_INDEX_FROM_END="倒数第#项",e.Msg.LISTS_GET_INDEX_FROM_START="#",e.Msg.LISTS_GET_INDEX_GET="取得",e.Msg.LISTS_GET_INDEX_GET_REMOVE="取得并移除",e.Msg.LISTS_GET_INDEX_HELPURL="https://github.com/google/blockly/wiki/Lists#getting-items-from-a-list",e.Msg.LISTS_GET_INDEX_LAST="最后一项",e.Msg.LISTS_GET_INDEX_RANDOM="随机的一项",e.Msg.LISTS_GET_INDEX_REMOVE="移除",e.Msg.LISTS_GET_INDEX_TAIL="",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_FIRST="返回列表中的第一项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_FROM="返回在列表中的指定位置的项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_LAST="返回列表中的最后一项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_RANDOM="返回列表中的随机一项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_FIRST="移除并返回列表中的第一项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_FROM="移除并返回列表中的指定位置的项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_LAST="移除并返回列表中的最后一项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_RANDOM="移除并返回列表中的随机一项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_REMOVE_FIRST="移除列表中的第一项",e.Msg.LISTS_GET_INDEX_TOOLTIP_REMOVE_FROM="移除在列表中的指定位置的项。",e.Msg.LISTS_GET_INDEX_TOOLTIP_REMOVE_LAST="移除列表中的最后一项",e.Msg.LISTS_GET_INDEX_TOOLTIP_REMOVE_RANDOM="删除列表中的随机一项。",e.Msg.LISTS_GET_SUBLIST_END_FROM_END="到倒数第#项",e.Msg.LISTS_GET_SUBLIST_END_FROM_START="到第#项",e.Msg.LISTS_GET_SUBLIST_END_LAST="到最后一项",e.Msg.LISTS_GET_SUBLIST_HELPURL="https://github.com/google/blockly/wiki/Lists#getting-a-sublist",e.Msg.LISTS_GET_SUBLIST_START_FIRST="获取子列表，从第一项",e.Msg.LISTS_GET_SUBLIST_START_FROM_END="获取子列表，从倒数第#项",e.Msg.LISTS_GET_SUBLIST_START_FROM_START="获取子列表，从第#项",e.Msg.LISTS_GET_SUBLIST_TAIL="",e.Msg.LISTS_GET_SUBLIST_TOOLTIP="复制列表中指定的部分。",e.Msg.LISTS_INDEX_FROM_END_TOOLTIP="%1是最后一项。",e.Msg.LISTS_INDEX_FROM_START_TOOLTIP="%1是第一项。",e.Msg.LISTS_INDEX_OF_FIRST="寻找第一次出现的项",e.Msg.LISTS_INDEX_OF_HELPURL="https://github.com/google/blockly/wiki/Lists#finding-items-in-a-list",e.Msg.LISTS_INDEX_OF_LAST="寻找最后一次出现的项",e.Msg.LISTS_INDEX_OF_TOOLTIP="返回在列表中的第一/最后一个匹配项的索引值。如果找不到项目则返回%1。",e.Msg.LISTS_INLIST="在列表中",e.Msg.LISTS_ISEMPTY_HELPURL="https://github.com/google/blockly/wiki/Lists#is-empty",e.Msg.LISTS_ISEMPTY_TITLE="%1是空的",e.Msg.LISTS_ISEMPTY_TOOLTIP="如果改列表为空，则返回真。",e.Msg.LISTS_LENGTH_HELPURL="https://github.com/google/blockly/wiki/Lists#length-of",e.Msg.LISTS_LENGTH_TITLE="%1的长度",e.Msg.LISTS_LENGTH_TOOLTIP="返回列表的长度。",e.Msg.LISTS_REPEAT_HELPURL="https://github.com/google/blockly/wiki/Lists#create-list-with",e.Msg.LISTS_REPEAT_TITLE="建立列表使用项 %1 重复 %2 次",e.Msg.LISTS_REPEAT_TOOLTIP="建立包含指定重复次数的值的列表。",e.Msg.LISTS_REVERSE_HELPURL="https://github.com/google/blockly/wiki/Lists#reversing-a-list",e.Msg.LISTS_REVERSE_MESSAGE0="倒转%1",e.Msg.LISTS_REVERSE_TOOLTIP="倒转一个列表，返回副本。",e.Msg.LISTS_SET_INDEX_HELPURL="https://github.com/google/blockly/wiki/Lists#in-list--set",e.Msg.LISTS_SET_INDEX_INPUT_TO="值为",e.Msg.LISTS_SET_INDEX_INSERT="插入在",e.Msg.LISTS_SET_INDEX_SET="设置",e.Msg.LISTS_SET_INDEX_TOOLTIP_INSERT_FIRST="在列表的起始处添加该项。",e.Msg.LISTS_SET_INDEX_TOOLTIP_INSERT_FROM="在列表中指定位置插入项。",e.Msg.LISTS_SET_INDEX_TOOLTIP_INSERT_LAST="在列表的末尾处添加该项。",e.Msg.LISTS_SET_INDEX_TOOLTIP_INSERT_RANDOM="在列表的随机位置插入该项。",e.Msg.LISTS_SET_INDEX_TOOLTIP_SET_FIRST="设置列表中的第一项。",e.Msg.LISTS_SET_INDEX_TOOLTIP_SET_FROM="设置在列表中指定位置的项。",e.Msg.LISTS_SET_INDEX_TOOLTIP_SET_LAST="设置列表中的最后一项。",e.Msg.LISTS_SET_INDEX_TOOLTIP_SET_RANDOM="设置列表中的随机一项。",e.Msg.LISTS_SORT_HELPURL="https://github.com/google/blockly/wiki/Lists#sorting-a-list",e.Msg.LISTS_SORT_ORDER_ASCENDING="升序",e.Msg.LISTS_SORT_ORDER_DESCENDING="降序",e.Msg.LISTS_SORT_TITLE="排序%1 %2 %3",e.Msg.LISTS_SORT_TOOLTIP="排序一个列表，返回副本。",e.Msg.LISTS_SORT_TYPE_IGNORECASE="按字母（忽略大小写）",e.Msg.LISTS_SORT_TYPE_NUMERIC="按数字",e.Msg.LISTS_SORT_TYPE_TEXT="按字母",e.Msg.LISTS_SPLIT_HELPURL="https://github.com/google/blockly/wiki/Lists#splitting-strings-and-joining-lists",e.Msg.LISTS_SPLIT_LIST_FROM_TEXT="从文本制作列表",e.Msg.LISTS_SPLIT_TEXT_FROM_LIST="将列表合并为文本",e.Msg.LISTS_SPLIT_TOOLTIP_JOIN="加入文本列表至一个文本，由分隔符分隔。",e.Msg.LISTS_SPLIT_TOOLTIP_SPLIT="将文本按指定的分隔符拆分为文本组成的列表。",e.Msg.LISTS_SPLIT_WITH_DELIMITER="分隔符：",e.Msg.LOGIC_BOOLEAN_FALSE="false",e.Msg.LOGIC_BOOLEAN_HELPURL="https://github.com/google/blockly/wiki/Logic#values",e.Msg.LOGIC_BOOLEAN_TOOLTIP="返回 true 或 false。",e.Msg.LOGIC_BOOLEAN_TRUE="true",e.Msg.LOGIC_COMPARE_HELPURL="https://zh.wikipedia.org/wiki/不等",e.Msg.LOGIC_COMPARE_TOOLTIP_EQ="如果两个输入结果相等，则返回真。",e.Msg.LOGIC_COMPARE_TOOLTIP_GT="如果第一个输入结果比第二个大，则返回真。",e.Msg.LOGIC_COMPARE_TOOLTIP_GTE="如果第一个输入结果大于或等于第二个输入结果，则返回真。",e.Msg.LOGIC_COMPARE_TOOLTIP_LT="如果第一个输入结果比第二个小，则返回真。",e.Msg.LOGIC_COMPARE_TOOLTIP_LTE="如果第一个输入结果小于或等于第二个输入结果，则返回真。",e.Msg.LOGIC_COMPARE_TOOLTIP_NEQ="如果两个输入结果不相等，则返回真。",e.Msg.LOGIC_NEGATE_HELPURL="https://github.com/google/blockly/wiki/Logic#not",e.Msg.LOGIC_NEGATE_TITLE="非 %1",e.Msg.LOGIC_NEGATE_TOOLTIP="如果输入结果为false，则返回true；如果输入结果为true，则返回false。",e.Msg.LOGIC_NULL="空",e.Msg.LOGIC_NULL_HELPURL="https://en.wikipedia.org/wiki/Nullable_type",e.Msg.LOGIC_NULL_TOOLTIP="返回空值。",e.Msg.LOGIC_OPERATION_AND="并且",e.Msg.LOGIC_OPERATION_HELPURL="https://github.com/google/blockly/wiki/Logic#logical-operations",e.Msg.LOGIC_OPERATION_OR="或",e.Msg.LOGIC_OPERATION_TOOLTIP_AND="如果两个输入结果都为真，则返回真。",e.Msg.LOGIC_OPERATION_TOOLTIP_OR="如果至少有一个输入结果为真，则返回真。",e.Msg.LOGIC_TERNARY_CONDITION="断言",e.Msg.LOGIC_TERNARY_HELPURL="https://zh.wikipedia.org/wiki/条件运算符%3F:",e.Msg.LOGIC_TERNARY_IF_FALSE="如果为 false",e.Msg.LOGIC_TERNARY_IF_TRUE="如果为 true",e.Msg.LOGIC_TERNARY_TOOLTIP="检查“断言”里的条件语句。如果条件为真，则返回“如果为真”的值，否则，则返回“如果为假”的值。",e.Msg.MAC_OS="macOS",e.Msg.MATH_ADDITION_SYMBOL="+",e.Msg.MATH_ARITHMETIC_HELPURL="https://zh.wikipedia.org/wiki/算术",e.Msg.MATH_ARITHMETIC_TOOLTIP_ADD="返回两个数的和。",e.Msg.MATH_ARITHMETIC_TOOLTIP_DIVIDE="返回两个数的商。",e.Msg.MATH_ARITHMETIC_TOOLTIP_MINUS="返回两个数的差。",e.Msg.MATH_ARITHMETIC_TOOLTIP_MULTIPLY="返回两个数的积。",e.Msg.MATH_ARITHMETIC_TOOLTIP_POWER="返回第一个数的第二个数次幂。",e.Msg.MATH_ATAN2_HELPURL="https://zh.wikipedia.org/wiki/反正切2",e.Msg.MATH_ATAN2_TITLE="点(x:%1,y:%2)的方位角",e.Msg.MATH_ATAN2_TOOLTIP="返回点（X，Y）的反正切值，范围为-180到180度。",e.Msg.MATH_CHANGE_HELPURL="https://zh.wikipedia.org/wiki/加法",e.Msg.MATH_CHANGE_TITLE="给 %1 加 %2",e.Msg.MATH_CHANGE_TOOLTIP="把数加到变量“%1”。",e.Msg.MATH_CONSTANT_HELPURL="https://zh.wikipedia.org/wiki/数学常数",e.Msg.MATH_CONSTANT_TOOLTIP="返回一个以下常见常数：π (3.141…)、e (2.718…)、φ (1.618…)、根号2 (1.414…)、根号½ (0.707…)或∞ (无穷)。",e.Msg.MATH_CONSTRAIN_HELPURL="https://en.wikipedia.org/wiki/Clamping_(graphics)",e.Msg.MATH_CONSTRAIN_TITLE="将 %1 限制在 最低 %2 到最高 %3 之间",e.Msg.MATH_CONSTRAIN_TOOLTIP="把一个数限制在指定的极限（含）之间。",e.Msg.MATH_DIVISION_SYMBOL="÷",e.Msg.MATH_IS_DIVISIBLE_BY="可整除被",e.Msg.MATH_IS_EVEN="是偶数",e.Msg.MATH_IS_NEGATIVE="是负数",e.Msg.MATH_IS_ODD="是奇数",e.Msg.MATH_IS_POSITIVE="是正数",e.Msg.MATH_IS_PRIME="是质数",e.Msg.MATH_IS_TOOLTIP="检查一个数是否是偶数、奇数、质数、整数、正数、负数，或者是否能被某数整除。返回真或假。",e.Msg.MATH_IS_WHOLE="是整数",e.Msg.MATH_MODULO_HELPURL="https://zh.wikipedia.org/wiki/模除",e.Msg.MATH_MODULO_TITLE="%1 ÷ %2 的余数",e.Msg.MATH_MODULO_TOOLTIP="返回两个数相除的余数。",e.Msg.MATH_MULTIPLICATION_SYMBOL="×",e.Msg.MATH_NUMBER_HELPURL="https://zh.wikipedia.org/wiki/数",e.Msg.MATH_NUMBER_TOOLTIP="一个数。",e.Msg.MATH_ONLIST_HELPURL="",e.Msg.MATH_ONLIST_OPERATOR_AVERAGE="列表的平均",e.Msg.MATH_ONLIST_OPERATOR_MAX="列表的最大数",e.Msg.MATH_ONLIST_OPERATOR_MEDIAN="列表的中位数",e.Msg.MATH_ONLIST_OPERATOR_MIN="列表的最小数",e.Msg.MATH_ONLIST_OPERATOR_MODE="列表的众数",e.Msg.MATH_ONLIST_OPERATOR_RANDOM="列表的随机项",e.Msg.MATH_ONLIST_OPERATOR_STD_DEV="列表的标准差",e.Msg.MATH_ONLIST_OPERATOR_SUM="列表的和",e.Msg.MATH_ONLIST_TOOLTIP_AVERAGE="返回列表内数值的平均（算术平均）。",e.Msg.MATH_ONLIST_TOOLTIP_MAX="返回列表内的最大数。",e.Msg.MATH_ONLIST_TOOLTIP_MEDIAN="返回列表内数的中位数。",e.Msg.MATH_ONLIST_TOOLTIP_MIN="返回列表内的最小数。",e.Msg.MATH_ONLIST_TOOLTIP_MODE="返回列表中的出现次数最多的项的列表。",e.Msg.MATH_ONLIST_TOOLTIP_RANDOM="返回列表内的一个随机元素。",e.Msg.MATH_ONLIST_TOOLTIP_STD_DEV="返回列表的标准差。",e.Msg.MATH_ONLIST_TOOLTIP_SUM="返回列表内的所有数的和。",e.Msg.MATH_POWER_SYMBOL="^",e.Msg.MATH_RANDOM_FLOAT_HELPURL="https://zh.wikipedia.org/wiki/随机数生成器",e.Msg.MATH_RANDOM_FLOAT_TITLE_RANDOM="随机小数",e.Msg.MATH_RANDOM_FLOAT_TOOLTIP="返回一个从0.0（含）到1.0（不含）之间的随机数。",e.Msg.MATH_RANDOM_INT_HELPURL="https://zh.wikipedia.org/wiki/随机数生成器",e.Msg.MATH_RANDOM_INT_TITLE="从 %1 到 %2 范围内的随机整数",e.Msg.MATH_RANDOM_INT_TOOLTIP="返回两个指定的极限（含）之间的随机整数。",e.Msg.MATH_ROUND_HELPURL="https://zh.wikipedia.org/wiki/数值修约",e.Msg.MATH_ROUND_OPERATOR_ROUND="四舍五入",e.Msg.MATH_ROUND_OPERATOR_ROUNDDOWN="向下舍入",e.Msg.MATH_ROUND_OPERATOR_ROUNDUP="向上舍入",e.Msg.MATH_ROUND_TOOLTIP="数向上或向下取整。",e.Msg.MATH_SINGLE_HELPURL="https://zh.wikipedia.org/wiki/平方根",e.Msg.MATH_SINGLE_OP_ABSOLUTE="绝对值",e.Msg.MATH_SINGLE_OP_ROOT="平方根",e.Msg.MATH_SINGLE_TOOLTIP_ABS="返回一个数的绝对值。",e.Msg.MATH_SINGLE_TOOLTIP_EXP="返回e的一个数次幂。",e.Msg.MATH_SINGLE_TOOLTIP_LN="返回一个数的自然对数。",e.Msg.MATH_SINGLE_TOOLTIP_LOG10="返回一个数的以10为底的对数。",e.Msg.MATH_SINGLE_TOOLTIP_NEG="返回一个数的相反数。",e.Msg.MATH_SINGLE_TOOLTIP_POW10="返回10的一个数次幂。",e.Msg.MATH_SINGLE_TOOLTIP_ROOT="返回一个数的平方根。",e.Msg.MATH_SUBTRACTION_SYMBOL="-",e.Msg.MATH_TRIG_ACOS="反余弦",e.Msg.MATH_TRIG_ASIN="反正弦",e.Msg.MATH_TRIG_ATAN="反正切",e.Msg.MATH_TRIG_COS="余弦",e.Msg.MATH_TRIG_HELPURL="https://zh.wikipedia.org/wiki/三角函数",e.Msg.MATH_TRIG_SIN="正弦",e.Msg.MATH_TRIG_TAN="正切",e.Msg.MATH_TRIG_TOOLTIP_ACOS="返回一个数的反余弦。",e.Msg.MATH_TRIG_TOOLTIP_ASIN="返回一个数的反正弦。",e.Msg.MATH_TRIG_TOOLTIP_ATAN="返回一个数的反正切。",e.Msg.MATH_TRIG_TOOLTIP_COS="返回角度（非弧度）的余弦。",e.Msg.MATH_TRIG_TOOLTIP_SIN="返回角度（非弧度）的正弦。",e.Msg.MATH_TRIG_TOOLTIP_TAN="返回角度（非弧度）的正切。",e.Msg.MOVE_BLOCK="Move Block (%1)",e.Msg.MOVE_DOWN_CONSTRAINED="Move down constrained",e.Msg.MOVE_DOWN_UNCONSTRAINED="Move down, unconstrained",e.Msg.MOVE_LEFT_CONSTRAINED="Move left, constrained",e.Msg.MOVE_LEFT_UNCONSTRAINED="Move left, unconstrained",e.Msg.MOVE_RIGHT_CONSTRAINED="Move right constrained",e.Msg.MOVE_RIGHT_UNCONSTRAINED="Move right, unconstrained",e.Msg.MOVE_UP_CONSTRAINED="Move up, constrained",e.Msg.MOVE_UP_UNCONSTRAINED="Move up unconstrained",e.Msg.NEW_COLOUR_VARIABLE="创建颜色变量...",e.Msg.NEW_NUMBER_VARIABLE="创建数变量...",e.Msg.NEW_STRING_VARIABLE="创建字符串变量...",e.Msg.NEW_VARIABLE="创建变量...",e.Msg.NEW_VARIABLE_TITLE="新变量的名称：",e.Msg.NEW_VARIABLE_TYPE_TITLE="新变量的类型：",e.Msg.OPTION_KEY="⌥ Option",e.Msg.ORDINAL_NUMBER_SUFFIX="",e.Msg.PASTE_SHORTCUT="Paste (%1)",e.Msg.PROCEDURES_ALLOW_STATEMENTS="允许声明",e.Msg.PROCEDURES_BEFORE_PARAMS="与：",e.Msg.PROCEDURES_CALLNORETURN_HELPURL="https://zh.wikipedia.org/wiki/子程序",e.Msg.PROCEDURES_CALLNORETURN_TOOLTIP="运行用户定义的函数“%1”。",e.Msg.PROCEDURES_CALLRETURN_HELPURL="https://zh.wikipedia.org/wiki/子程序",e.Msg.PROCEDURES_CALLRETURN_TOOLTIP="运行用户定义的函数“%1”，并使用它的输出值。",e.Msg.PROCEDURES_CALL_BEFORE_PARAMS="与：",e.Msg.PROCEDURES_CALL_DISABLED_DEF_WARNING="无法运行用户定义函数'%1'，因为定义块已被禁用。",e.Msg.PROCEDURES_CREATE_DO="创建“%1”",e.Msg.PROCEDURES_DEFNORETURN_COMMENT="描述该功能...",e.Msg.PROCEDURES_DEFNORETURN_DO="",e.Msg.PROCEDURES_DEFNORETURN_HELPURL="https://zh.wikipedia.org/wiki/子程序",e.Msg.PROCEDURES_DEFNORETURN_PROCEDURE="做点什么",e.Msg.PROCEDURES_DEFNORETURN_TITLE="至",e.Msg.PROCEDURES_DEFNORETURN_TOOLTIP="创建没有输出值的函数。",e.Msg.PROCEDURES_DEFRETURN_HELPURL="https://zh.wikipedia.org/wiki/子程序",e.Msg.PROCEDURES_DEFRETURN_RETURN="返回",e.Msg.PROCEDURES_DEFRETURN_TOOLTIP="创建有输出值的函数。",e.Msg.PROCEDURES_DEF_DUPLICATE_WARNING="警告：此函数具有重复参数。",e.Msg.PROCEDURES_HIGHLIGHT_DEF="突出显示函数定义",e.Msg.PROCEDURES_IFRETURN_HELPURL="https://c2.com/cgi/wiki?GuardClause",e.Msg.PROCEDURES_IFRETURN_TOOLTIP="如果值为真，则返回第二个值。",e.Msg.PROCEDURES_IFRETURN_WARNING="警告：这个块只能在函数内部使用。",e.Msg.PROCEDURES_MUTATORARG_TITLE="输入名称：",e.Msg.PROCEDURES_MUTATORARG_TOOLTIP="添加函数输入。",e.Msg.PROCEDURES_MUTATORCONTAINER_TITLE="输入",e.Msg.PROCEDURES_MUTATORCONTAINER_TOOLTIP="添加、移除或重新排此函数的输入。",e.Msg.REDO="重做",e.Msg.REMOVE_COMMENT="删除注释",e.Msg.RENAME_VARIABLE="重命名变量...",e.Msg.RENAME_VARIABLE_TITLE="将所有“%1”变量重命名为:",e.Msg.SHORTCUTS_CODE_NAVIGATION="Code navigation",e.Msg.SHORTCUTS_EDITING="Editing",e.Msg.SHORTCUTS_GENERAL="General",e.Msg.START_MOVE="Start move",e.Msg.TEXT_APPEND_HELPURL="https://github.com/google/blockly/wiki/Text#text-modification",e.Msg.TEXT_APPEND_TITLE="在%1之后加上文本%2",e.Msg.TEXT_APPEND_TOOLTIP="将一些文本追加到变量“%1”里。",e.Msg.TEXT_CHANGECASE_HELPURL="https://github.com/google/blockly/wiki/Text#adjusting-text-case",e.Msg.TEXT_CHANGECASE_OPERATOR_LOWERCASE="转为小写",e.Msg.TEXT_CHANGECASE_OPERATOR_TITLECASE="转为首字母大写",e.Msg.TEXT_CHANGECASE_OPERATOR_UPPERCASE="转为大写",e.Msg.TEXT_CHANGECASE_TOOLTIP="用不同的大小写模式复制并返回这段文字。",e.Msg.TEXT_CHARAT_FIRST="获取第一个字符",e.Msg.TEXT_CHARAT_FROM_END="获取倒数第#个字符",e.Msg.TEXT_CHARAT_FROM_START="获取第#个字符",e.Msg.TEXT_CHARAT_HELPURL="https://github.com/google/blockly/wiki/Text#extracting-text",e.Msg.TEXT_CHARAT_LAST="获取最后一个字符",e.Msg.TEXT_CHARAT_RANDOM="获取随机一个字符",e.Msg.TEXT_CHARAT_TAIL="",e.Msg.TEXT_CHARAT_TITLE="在文本%1 里 %2",e.Msg.TEXT_CHARAT_TOOLTIP="返回位于指定位置的字符。",e.Msg.TEXT_COUNT_HELPURL="https://github.com/google/blockly/wiki/Text#counting-substrings",e.Msg.TEXT_COUNT_MESSAGE0="计算%1在%2里出现的次数",e.Msg.TEXT_COUNT_TOOLTIP="计算在一段文本中，某个部分文本重复出现了多少次。",e.Msg.TEXT_CREATE_JOIN_ITEM_TOOLTIP="将一个项添加到文本中。",e.Msg.TEXT_CREATE_JOIN_TITLE_JOIN="拼接",e.Msg.TEXT_CREATE_JOIN_TOOLTIP="添加、移除或重新排列各节来重新配置这个文本块。",e.Msg.TEXT_GET_SUBSTRING_END_FROM_END="到倒数第#个字符",e.Msg.TEXT_GET_SUBSTRING_END_FROM_START="到第#个字符",e.Msg.TEXT_GET_SUBSTRING_END_LAST="到最后一个字符",e.Msg.TEXT_GET_SUBSTRING_HELPURL="https://github.com/google/blockly/wiki/Text#extracting-a-region-of-text",e.Msg.TEXT_GET_SUBSTRING_INPUT_IN_TEXT="从文本",e.Msg.TEXT_GET_SUBSTRING_START_FIRST="获取子串，从第一个字符",e.Msg.TEXT_GET_SUBSTRING_START_FROM_END="获取子串，从倒数第#个字符",e.Msg.TEXT_GET_SUBSTRING_START_FROM_START="获取子串，从第#个字符",e.Msg.TEXT_GET_SUBSTRING_TAIL="",e.Msg.TEXT_GET_SUBSTRING_TOOLTIP="返回文本中指定的一部分。",e.Msg.TEXT_INDEXOF_HELPURL="https://github.com/google/blockly/wiki/Text#finding-text",e.Msg.TEXT_INDEXOF_OPERATOR_FIRST="寻找第一次出现的文本",e.Msg.TEXT_INDEXOF_OPERATOR_LAST="寻找最后一次出现的文本",e.Msg.TEXT_INDEXOF_TITLE="在文本 %1 里 %2 %3",e.Msg.TEXT_INDEXOF_TOOLTIP="返回第一个文本段在第二个文本段中的第一/最后一个匹配项的起始位置。如果未找到，则返回%1。",e.Msg.TEXT_ISEMPTY_HELPURL="https://github.com/google/blockly/wiki/Text#checking-for-empty-text",e.Msg.TEXT_ISEMPTY_TITLE="%1是空的",e.Msg.TEXT_ISEMPTY_TOOLTIP="如果给定的文本为空，则返回真。",e.Msg.TEXT_JOIN_HELPURL="https://github.com/google/blockly/wiki/Text#text-creation",e.Msg.TEXT_JOIN_TITLE_CREATEWITH="创建文本，内容：",e.Msg.TEXT_JOIN_TOOLTIP="通过串起任意数量的项以建立一段文本。",e.Msg.TEXT_LENGTH_HELPURL="https://github.com/google/blockly/wiki/Text#text-modification",e.Msg.TEXT_LENGTH_TITLE="%1的长度",e.Msg.TEXT_LENGTH_TOOLTIP="返回给定文本的字母数（包括空格）。",e.Msg.TEXT_PRINT_HELPURL="https://github.com/google/blockly/wiki/Text#printing-text",e.Msg.TEXT_PRINT_TITLE="输出%1",e.Msg.TEXT_PRINT_TOOLTIP="打印指定的文字、数或其他值。",e.Msg.TEXT_PROMPT_HELPURL="https://github.com/google/blockly/wiki/Text#getting-input-from-the-user",e.Msg.TEXT_PROMPT_TOOLTIP_NUMBER="提示用户输入一个数。",e.Msg.TEXT_PROMPT_TOOLTIP_TEXT="要求用户输入一些文本。",e.Msg.TEXT_PROMPT_TYPE_NUMBER="提示输入数并显示消息",e.Msg.TEXT_PROMPT_TYPE_TEXT="要求输入文本，并显示提示消息",e.Msg.TEXT_REPLACE_HELPURL="https://github.com/google/blockly/wiki/Text#replacing-substrings",e.Msg.TEXT_REPLACE_MESSAGE0="把%3中的%1替换为%2",e.Msg.TEXT_REPLACE_TOOLTIP="在一段文本中，将出现过的某部分文本都替换掉。",e.Msg.TEXT_REVERSE_HELPURL="https://github.com/google/blockly/wiki/Text#reversing-text",e.Msg.TEXT_REVERSE_MESSAGE0="倒转文本%1",e.Msg.TEXT_REVERSE_TOOLTIP="将文本中各个字符的顺序倒转。",e.Msg.TEXT_TEXT_HELPURL="https://zh.wikipedia.org/wiki/字符串",e.Msg.TEXT_TEXT_TOOLTIP="一个字、词或一行文本。",e.Msg.TEXT_TRIM_HELPURL="https://github.com/google/blockly/wiki/Text#trimming-removing-spaces",e.Msg.TEXT_TRIM_OPERATOR_BOTH="消除其两侧的空格",e.Msg.TEXT_TRIM_OPERATOR_LEFT="消除其左侧的空格",e.Msg.TEXT_TRIM_OPERATOR_RIGHT="消除其右侧的空格",e.Msg.TEXT_TRIM_TOOLTIP="从某一端或同时从两端删除多余的空白，并返回这段文字的一个副本。",e.Msg.TODAY="今天",e.Msg.UNDO="撤销",e.Msg.UNKNOWN="Unknown",e.Msg.UNNAMED_KEY="未命名",e.Msg.VARIABLES_DEFAULT_NAME="项目",e.Msg.VARIABLES_GET_CREATE_SET="创建“设定%1”",e.Msg.VARIABLES_GET_HELPURL="https://github.com/google/blockly/wiki/Variables#get",e.Msg.VARIABLES_GET_TOOLTIP="返回此变量的值。",e.Msg.VARIABLES_SET="赋值 %1 为 %2",e.Msg.VARIABLES_SET_CREATE_GET="创建“获得%1”",e.Msg.VARIABLES_SET_HELPURL="https://github.com/google/blockly/wiki/Variables#set",e.Msg.VARIABLES_SET_TOOLTIP="设置此变量，以使它和输入值相等。",e.Msg.VARIABLE_ALREADY_EXISTS="名字叫“%1”的变量已经存在了。",e.Msg.VARIABLE_ALREADY_EXISTS_FOR_ANOTHER_TYPE="名字叫“%1”的变量已经有了另一个类型：“%2”。",e.Msg.VARIABLE_ALREADY_EXISTS_FOR_A_PARAMETER="名为“%1”的变量已经作为参数存在于流程“%2”中。",e.Msg.WINDOWS="Windows",e.Msg.WORKSPACE_ARIA_LABEL="Blockly工作区",e.Msg.WORKSPACE_COMMENT_DEFAULT_TEXT="说点什么...",e.Msg.CONTROLS_FOREACH_INPUT_DO=e.Msg.CONTROLS_REPEAT_INPUT_DO,e.Msg.CONTROLS_FOR_INPUT_DO=e.Msg.CONTROLS_REPEAT_INPUT_DO,e.Msg.CONTROLS_IF_ELSEIF_TITLE_ELSEIF=e.Msg.CONTROLS_IF_MSG_ELSEIF,e.Msg.CONTROLS_IF_ELSE_TITLE_ELSE=e.Msg.CONTROLS_IF_MSG_ELSE,e.Msg.CONTROLS_IF_IF_TITLE_IF=e.Msg.CONTROLS_IF_MSG_IF,e.Msg.CONTROLS_IF_MSG_THEN=e.Msg.CONTROLS_REPEAT_INPUT_DO,e.Msg.CONTROLS_WHILEUNTIL_INPUT_DO=e.Msg.CONTROLS_REPEAT_INPUT_DO,e.Msg.LISTS_CREATE_WITH_ITEM_TITLE=e.Msg.VARIABLES_DEFAULT_NAME,e.Msg.LISTS_GET_INDEX_HELPURL=e.Msg.LISTS_INDEX_OF_HELPURL,e.Msg.LISTS_GET_INDEX_INPUT_IN_LIST=e.Msg.LISTS_INLIST,e.Msg.LISTS_GET_SUBLIST_INPUT_IN_LIST=e.Msg.LISTS_INLIST,e.Msg.LISTS_INDEX_OF_INPUT_IN_LIST=e.Msg.LISTS_INLIST,e.Msg.LISTS_SET_INDEX_INPUT_IN_LIST=e.Msg.LISTS_INLIST,e.Msg.MATH_CHANGE_TITLE_ITEM=e.Msg.VARIABLES_DEFAULT_NAME,e.Msg.PROCEDURES_DEFRETURN_COMMENT=e.Msg.PROCEDURES_DEFNORETURN_COMMENT,e.Msg.PROCEDURES_DEFRETURN_DO=e.Msg.PROCEDURES_DEFNORETURN_DO,e.Msg.PROCEDURES_DEFRETURN_PROCEDURE=e.Msg.PROCEDURES_DEFNORETURN_PROCEDURE,e.Msg.PROCEDURES_DEFRETURN_TITLE=e.Msg.PROCEDURES_DEFNORETURN_TITLE,e.Msg.TEXT_APPEND_VARIABLE=e.Msg.VARIABLES_DEFAULT_NAME,e.Msg.TEXT_CREATE_JOIN_ITEM_TITLE_ITEM=e.Msg.VARIABLES_DEFAULT_NAME,e.Msg.MATH_HUE="230",e.Msg.LOOPS_HUE="120",e.Msg.LISTS_HUE="260",e.Msg.LOGIC_HUE="210",e.Msg.VARIABLES_HUE="330",e.Msg.TEXTS_HUE="160",e.Msg.PROCEDURES_HUE="290",e.Msg.COLOUR_HUE="20",e.Msg.VARIABLES_DYNAMIC_HUE="310",e.Msg})})(ge)),ge.exports}var NS=PS();const VS=So(NS),{LOGIC_HUE:DS,LOOPS_HUE:US,MATH_HUE:FS,TEXTS_HUE:BS,LISTS_HUE:qS,COLOUR_HUE:GS,VARIABLES_HUE:jS,VARIABLES_DYNAMIC_HUE:XS,PROCEDURES_HUE:zS,VARIABLES_DEFAULT_NAME:$S,UNNAMED_KEY:ZS,TODAY:WS,DUPLICATE_BLOCK:JS,ADD_COMMENT:YS,REMOVE_COMMENT:KS,DUPLICATE_COMMENT:QS,EXTERNAL_INPUTS:tO,INLINE_INPUTS:eO,DELETE_BLOCK:aO,DELETE_X_BLOCKS:sO,DELETE_ALL_BLOCKS:iO,CLEAN_UP:oO,CLOSE:nO,COLLAPSE_BLOCK:rO,COLLAPSE_ALL:hO,EXPAND_BLOCK:cO,EXPAND_ALL:dO,DISABLE_BLOCK:pO,ENABLE_BLOCK:lO,HELP:MO,UNDO:gO,REDO:vO,CHANGE_VALUE_TITLE:uO,RENAME_VARIABLE:mO,RENAME_VARIABLE_TITLE:_O,NEW_VARIABLE:TO,NEW_STRING_VARIABLE:yO,NEW_NUMBER_VARIABLE:fO,NEW_COLOUR_VARIABLE:EO,NEW_VARIABLE_TYPE_TITLE:xO,NEW_VARIABLE_TITLE:LO,VARIABLE_ALREADY_EXISTS:SO,VARIABLE_ALREADY_EXISTS_FOR_ANOTHER_TYPE:OO,VARIABLE_ALREADY_EXISTS_FOR_A_PARAMETER:wO,DELETE_VARIABLE_CONFIRMATION:bO,CANNOT_DELETE_VARIABLE_PROCEDURE:AO,DELETE_VARIABLE:IO,COLOUR_PICKER_HELPURL:RO,COLOUR_PICKER_TOOLTIP:CO,COLOUR_RANDOM_HELPURL:kO,COLOUR_RANDOM_TITLE:HO,COLOUR_RANDOM_TOOLTIP:PO,COLOUR_RGB_HELPURL:NO,COLOUR_RGB_TITLE:VO,COLOUR_RGB_RED:DO,COLOUR_RGB_GREEN:UO,COLOUR_RGB_BLUE:FO,COLOUR_RGB_TOOLTIP:BO,COLOUR_BLEND_HELPURL:qO,COLOUR_BLEND_TITLE:GO,COLOUR_BLEND_COLOUR1:jO,COLOUR_BLEND_COLOUR2:XO,COLOUR_BLEND_RATIO:zO,COLOUR_BLEND_TOOLTIP:$O,CONTROLS_REPEAT_HELPURL:ZO,CONTROLS_REPEAT_TITLE:WO,CONTROLS_REPEAT_INPUT_DO:JO,CONTROLS_REPEAT_TOOLTIP:YO,CONTROLS_WHILEUNTIL_HELPURL:KO,CONTROLS_WHILEUNTIL_INPUT_DO:QO,CONTROLS_WHILEUNTIL_OPERATOR_WHILE:tw,CONTROLS_WHILEUNTIL_OPERATOR_UNTIL:ew,CONTROLS_WHILEUNTIL_TOOLTIP_WHILE:aw,CONTROLS_WHILEUNTIL_TOOLTIP_UNTIL:sw,CONTROLS_FOR_HELPURL:iw,CONTROLS_FOR_TOOLTIP:ow,CONTROLS_FOR_TITLE:nw,CONTROLS_FOR_INPUT_DO:rw,CONTROLS_FOREACH_HELPURL:hw,CONTROLS_FOREACH_TITLE:cw,CONTROLS_FOREACH_INPUT_DO:dw,CONTROLS_FOREACH_TOOLTIP:pw,CONTROLS_FLOW_STATEMENTS_HELPURL:lw,CONTROLS_FLOW_STATEMENTS_OPERATOR_BREAK:Mw,CONTROLS_FLOW_STATEMENTS_OPERATOR_CONTINUE:gw,CONTROLS_FLOW_STATEMENTS_TOOLTIP_BREAK:vw,CONTROLS_FLOW_STATEMENTS_TOOLTIP_CONTINUE:uw,CONTROLS_FLOW_STATEMENTS_WARNING:mw,CONTROLS_IF_HELPURL:_w,CONTROLS_IF_TOOLTIP_1:Tw,CONTROLS_IF_TOOLTIP_2:yw,CONTROLS_IF_TOOLTIP_3:fw,CONTROLS_IF_TOOLTIP_4:Ew,CONTROLS_IF_MSG_IF:xw,CONTROLS_IF_MSG_ELSEIF:Lw,CONTROLS_IF_MSG_ELSE:Sw,CONTROLS_IF_MSG_THEN:Ow,CONTROLS_IF_IF_TITLE_IF:ww,CONTROLS_IF_IF_TOOLTIP:bw,CONTROLS_IF_ELSEIF_TITLE_ELSEIF:Aw,CONTROLS_IF_ELSEIF_TOOLTIP:Iw,CONTROLS_IF_ELSE_TITLE_ELSE:Rw,CONTROLS_IF_ELSE_TOOLTIP:Cw,LOGIC_COMPARE_HELPURL:kw,LOGIC_COMPARE_TOOLTIP_EQ:Hw,LOGIC_COMPARE_TOOLTIP_NEQ:Pw,LOGIC_COMPARE_TOOLTIP_LT:Nw,LOGIC_COMPARE_TOOLTIP_LTE:Vw,LOGIC_COMPARE_TOOLTIP_GT:Dw,LOGIC_COMPARE_TOOLTIP_GTE:Uw,LOGIC_OPERATION_HELPURL:Fw,LOGIC_OPERATION_TOOLTIP_AND:Bw,LOGIC_OPERATION_AND:qw,LOGIC_OPERATION_TOOLTIP_OR:Gw,LOGIC_OPERATION_OR:jw,LOGIC_NEGATE_HELPURL:Xw,LOGIC_NEGATE_TITLE:zw,LOGIC_NEGATE_TOOLTIP:$w,LOGIC_BOOLEAN_HELPURL:Zw,LOGIC_BOOLEAN_TRUE:Ww,LOGIC_BOOLEAN_FALSE:Jw,LOGIC_BOOLEAN_TOOLTIP:Yw,LOGIC_NULL_HELPURL:Kw,LOGIC_NULL:Qw,LOGIC_NULL_TOOLTIP:tb,LOGIC_TERNARY_HELPURL:eb,LOGIC_TERNARY_CONDITION:ab,LOGIC_TERNARY_IF_TRUE:sb,LOGIC_TERNARY_IF_FALSE:ib,LOGIC_TERNARY_TOOLTIP:ob,MATH_NUMBER_HELPURL:nb,MATH_NUMBER_TOOLTIP:rb,MATH_ADDITION_SYMBOL:hb,MATH_SUBTRACTION_SYMBOL:cb,MATH_DIVISION_SYMBOL:db,MATH_MULTIPLICATION_SYMBOL:pb,MATH_POWER_SYMBOL:lb,MATH_TRIG_SIN:Mb,MATH_TRIG_COS:gb,MATH_TRIG_TAN:vb,MATH_TRIG_ASIN:ub,MATH_TRIG_ACOS:mb,MATH_TRIG_ATAN:_b,MATH_ARITHMETIC_HELPURL:Tb,MATH_ARITHMETIC_TOOLTIP_ADD:yb,MATH_ARITHMETIC_TOOLTIP_MINUS:fb,MATH_ARITHMETIC_TOOLTIP_MULTIPLY:Eb,MATH_ARITHMETIC_TOOLTIP_DIVIDE:xb,MATH_ARITHMETIC_TOOLTIP_POWER:Lb,MATH_SINGLE_HELPURL:Sb,MATH_SINGLE_OP_ROOT:Ob,MATH_SINGLE_TOOLTIP_ROOT:wb,MATH_SINGLE_OP_ABSOLUTE:bb,MATH_SINGLE_TOOLTIP_ABS:Ab,MATH_SINGLE_TOOLTIP_NEG:Ib,MATH_SINGLE_TOOLTIP_LN:Rb,MATH_SINGLE_TOOLTIP_LOG10:Cb,MATH_SINGLE_TOOLTIP_EXP:kb,MATH_SINGLE_TOOLTIP_POW10:Hb,MATH_TRIG_HELPURL:Pb,MATH_TRIG_TOOLTIP_SIN:Nb,MATH_TRIG_TOOLTIP_COS:Vb,MATH_TRIG_TOOLTIP_TAN:Db,MATH_TRIG_TOOLTIP_ASIN:Ub,MATH_TRIG_TOOLTIP_ACOS:Fb,MATH_TRIG_TOOLTIP_ATAN:Bb,MATH_CONSTANT_HELPURL:qb,MATH_CONSTANT_TOOLTIP:Gb,MATH_IS_EVEN:jb,MATH_IS_ODD:Xb,MATH_IS_PRIME:zb,MATH_IS_WHOLE:$b,MATH_IS_POSITIVE:Zb,MATH_IS_NEGATIVE:Wb,MATH_IS_DIVISIBLE_BY:Jb,MATH_IS_TOOLTIP:Yb,MATH_CHANGE_HELPURL:Kb,MATH_CHANGE_TITLE:Qb,MATH_CHANGE_TITLE_ITEM:tA,MATH_CHANGE_TOOLTIP:eA,MATH_ROUND_HELPURL:aA,MATH_ROUND_TOOLTIP:sA,MATH_ROUND_OPERATOR_ROUND:iA,MATH_ROUND_OPERATOR_ROUNDUP:oA,MATH_ROUND_OPERATOR_ROUNDDOWN:nA,MATH_ONLIST_HELPURL:rA,MATH_ONLIST_OPERATOR_SUM:hA,MATH_ONLIST_TOOLTIP_SUM:cA,MATH_ONLIST_OPERATOR_MIN:dA,MATH_ONLIST_TOOLTIP_MIN:pA,MATH_ONLIST_OPERATOR_MAX:lA,MATH_ONLIST_TOOLTIP_MAX:MA,MATH_ONLIST_OPERATOR_AVERAGE:gA,MATH_ONLIST_TOOLTIP_AVERAGE:vA,MATH_ONLIST_OPERATOR_MEDIAN:uA,MATH_ONLIST_TOOLTIP_MEDIAN:mA,MATH_ONLIST_OPERATOR_MODE:_A,MATH_ONLIST_TOOLTIP_MODE:TA,MATH_ONLIST_OPERATOR_STD_DEV:yA,MATH_ONLIST_TOOLTIP_STD_DEV:fA,MATH_ONLIST_OPERATOR_RANDOM:EA,MATH_ONLIST_TOOLTIP_RANDOM:xA,MATH_MODULO_HELPURL:LA,MATH_MODULO_TITLE:SA,MATH_MODULO_TOOLTIP:OA,MATH_CONSTRAIN_HELPURL:wA,MATH_CONSTRAIN_TITLE:bA,MATH_CONSTRAIN_TOOLTIP:AA,MATH_RANDOM_INT_HELPURL:IA,MATH_RANDOM_INT_TITLE:RA,MATH_RANDOM_INT_TOOLTIP:CA,MATH_RANDOM_FLOAT_HELPURL:kA,MATH_RANDOM_FLOAT_TITLE_RANDOM:HA,MATH_RANDOM_FLOAT_TOOLTIP:PA,MATH_ATAN2_HELPURL:NA,MATH_ATAN2_TITLE:VA,MATH_ATAN2_TOOLTIP:DA,TEXT_TEXT_HELPURL:UA,TEXT_TEXT_TOOLTIP:FA,TEXT_JOIN_HELPURL:BA,TEXT_JOIN_TITLE_CREATEWITH:qA,TEXT_JOIN_TOOLTIP:GA,TEXT_CREATE_JOIN_TITLE_JOIN:jA,TEXT_CREATE_JOIN_TOOLTIP:XA,TEXT_CREATE_JOIN_ITEM_TITLE_ITEM:zA,TEXT_CREATE_JOIN_ITEM_TOOLTIP:$A,TEXT_APPEND_HELPURL:ZA,TEXT_APPEND_TITLE:WA,TEXT_APPEND_VARIABLE:JA,TEXT_APPEND_TOOLTIP:YA,TEXT_LENGTH_HELPURL:KA,TEXT_LENGTH_TITLE:QA,TEXT_LENGTH_TOOLTIP:tI,TEXT_ISEMPTY_HELPURL:eI,TEXT_ISEMPTY_TITLE:aI,TEXT_ISEMPTY_TOOLTIP:sI,TEXT_INDEXOF_HELPURL:iI,TEXT_INDEXOF_TOOLTIP:oI,TEXT_INDEXOF_TITLE:nI,TEXT_INDEXOF_OPERATOR_FIRST:rI,TEXT_INDEXOF_OPERATOR_LAST:hI,TEXT_CHARAT_HELPURL:cI,TEXT_CHARAT_TITLE:dI,TEXT_CHARAT_FROM_START:pI,TEXT_CHARAT_FROM_END:lI,TEXT_CHARAT_FIRST:MI,TEXT_CHARAT_LAST:gI,TEXT_CHARAT_RANDOM:vI,TEXT_CHARAT_TAIL:uI,TEXT_CHARAT_TOOLTIP:mI,TEXT_GET_SUBSTRING_TOOLTIP:_I,TEXT_GET_SUBSTRING_HELPURL:TI,TEXT_GET_SUBSTRING_INPUT_IN_TEXT:yI,TEXT_GET_SUBSTRING_START_FROM_START:fI,TEXT_GET_SUBSTRING_START_FROM_END:EI,TEXT_GET_SUBSTRING_START_FIRST:xI,TEXT_GET_SUBSTRING_END_FROM_START:LI,TEXT_GET_SUBSTRING_END_FROM_END:SI,TEXT_GET_SUBSTRING_END_LAST:OI,TEXT_GET_SUBSTRING_TAIL:wI,TEXT_CHANGECASE_HELPURL:bI,TEXT_CHANGECASE_TOOLTIP:AI,TEXT_CHANGECASE_OPERATOR_UPPERCASE:II,TEXT_CHANGECASE_OPERATOR_LOWERCASE:RI,TEXT_CHANGECASE_OPERATOR_TITLECASE:CI,TEXT_TRIM_HELPURL:kI,TEXT_TRIM_TOOLTIP:HI,TEXT_TRIM_OPERATOR_BOTH:PI,TEXT_TRIM_OPERATOR_LEFT:NI,TEXT_TRIM_OPERATOR_RIGHT:VI,TEXT_PRINT_HELPURL:DI,TEXT_PRINT_TITLE:UI,TEXT_PRINT_TOOLTIP:FI,TEXT_PROMPT_HELPURL:BI,TEXT_PROMPT_TYPE_TEXT:qI,TEXT_PROMPT_TYPE_NUMBER:GI,TEXT_PROMPT_TOOLTIP_NUMBER:jI,TEXT_PROMPT_TOOLTIP_TEXT:XI,TEXT_COUNT_MESSAGE0:zI,TEXT_COUNT_HELPURL:$I,TEXT_COUNT_TOOLTIP:ZI,TEXT_REPLACE_MESSAGE0:WI,TEXT_REPLACE_HELPURL:JI,TEXT_REPLACE_TOOLTIP:YI,TEXT_REVERSE_MESSAGE0:KI,TEXT_REVERSE_HELPURL:QI,TEXT_REVERSE_TOOLTIP:tR,LISTS_CREATE_EMPTY_HELPURL:eR,LISTS_CREATE_EMPTY_TITLE:aR,LISTS_CREATE_EMPTY_TOOLTIP:sR,LISTS_CREATE_WITH_HELPURL:iR,LISTS_CREATE_WITH_TOOLTIP:oR,LISTS_CREATE_WITH_INPUT_WITH:nR,LISTS_CREATE_WITH_CONTAINER_TITLE_ADD:rR,LISTS_CREATE_WITH_CONTAINER_TOOLTIP:hR,LISTS_CREATE_WITH_ITEM_TITLE:cR,LISTS_CREATE_WITH_ITEM_TOOLTIP:dR,LISTS_REPEAT_HELPURL:pR,LISTS_REPEAT_TOOLTIP:lR,LISTS_REPEAT_TITLE:MR,LISTS_LENGTH_HELPURL:gR,LISTS_LENGTH_TITLE:vR,LISTS_LENGTH_TOOLTIP:uR,LISTS_ISEMPTY_HELPURL:mR,LISTS_ISEMPTY_TITLE:_R,LISTS_ISEMPTY_TOOLTIP:TR,LISTS_INLIST:yR,LISTS_INDEX_OF_HELPURL:fR,LISTS_INDEX_OF_INPUT_IN_LIST:ER,LISTS_INDEX_OF_FIRST:xR,LISTS_INDEX_OF_LAST:LR,LISTS_INDEX_OF_TOOLTIP:SR,LISTS_GET_INDEX_HELPURL:OR,LISTS_GET_INDEX_GET:wR,LISTS_GET_INDEX_GET_REMOVE:bR,LISTS_GET_INDEX_REMOVE:AR,LISTS_GET_INDEX_FROM_START:IR,LISTS_GET_INDEX_FROM_END:RR,LISTS_GET_INDEX_FIRST:CR,LISTS_GET_INDEX_LAST:kR,LISTS_GET_INDEX_RANDOM:HR,LISTS_GET_INDEX_TAIL:PR,LISTS_GET_INDEX_INPUT_IN_LIST:NR,LISTS_INDEX_FROM_START_TOOLTIP:VR,LISTS_INDEX_FROM_END_TOOLTIP:DR,LISTS_GET_INDEX_TOOLTIP_GET_FROM:UR,LISTS_GET_INDEX_TOOLTIP_GET_FIRST:FR,LISTS_GET_INDEX_TOOLTIP_GET_LAST:BR,LISTS_GET_INDEX_TOOLTIP_GET_RANDOM:qR,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_FROM:GR,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_FIRST:jR,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_LAST:XR,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_RANDOM:zR,LISTS_GET_INDEX_TOOLTIP_REMOVE_FROM:$R,LISTS_GET_INDEX_TOOLTIP_REMOVE_FIRST:ZR,LISTS_GET_INDEX_TOOLTIP_REMOVE_LAST:WR,LISTS_GET_INDEX_TOOLTIP_REMOVE_RANDOM:JR,LISTS_SET_INDEX_HELPURL:YR,LISTS_SET_INDEX_INPUT_IN_LIST:KR,LISTS_SET_INDEX_SET:QR,LISTS_SET_INDEX_INSERT:tC,LISTS_SET_INDEX_INPUT_TO:eC,LISTS_SET_INDEX_TOOLTIP_SET_FROM:aC,LISTS_SET_INDEX_TOOLTIP_SET_FIRST:sC,LISTS_SET_INDEX_TOOLTIP_SET_LAST:iC,LISTS_SET_INDEX_TOOLTIP_SET_RANDOM:oC,LISTS_SET_INDEX_TOOLTIP_INSERT_FROM:nC,LISTS_SET_INDEX_TOOLTIP_INSERT_FIRST:rC,LISTS_SET_INDEX_TOOLTIP_INSERT_LAST:hC,LISTS_SET_INDEX_TOOLTIP_INSERT_RANDOM:cC,LISTS_GET_SUBLIST_HELPURL:dC,LISTS_GET_SUBLIST_INPUT_IN_LIST:pC,LISTS_GET_SUBLIST_START_FROM_START:lC,LISTS_GET_SUBLIST_START_FROM_END:MC,LISTS_GET_SUBLIST_START_FIRST:gC,LISTS_GET_SUBLIST_END_FROM_START:vC,LISTS_GET_SUBLIST_END_FROM_END:uC,LISTS_GET_SUBLIST_END_LAST:mC,LISTS_GET_SUBLIST_TAIL:_C,LISTS_GET_SUBLIST_TOOLTIP:TC,LISTS_SORT_HELPURL:yC,LISTS_SORT_TITLE:fC,LISTS_SORT_TOOLTIP:EC,LISTS_SORT_ORDER_ASCENDING:xC,LISTS_SORT_ORDER_DESCENDING:LC,LISTS_SORT_TYPE_NUMERIC:SC,LISTS_SORT_TYPE_TEXT:OC,LISTS_SORT_TYPE_IGNORECASE:wC,LISTS_SPLIT_HELPURL:bC,LISTS_SPLIT_LIST_FROM_TEXT:AC,LISTS_SPLIT_TEXT_FROM_LIST:IC,LISTS_SPLIT_WITH_DELIMITER:RC,LISTS_SPLIT_TOOLTIP_SPLIT:CC,LISTS_SPLIT_TOOLTIP_JOIN:kC,LISTS_REVERSE_HELPURL:HC,LISTS_REVERSE_MESSAGE0:PC,LISTS_REVERSE_TOOLTIP:NC,ORDINAL_NUMBER_SUFFIX:VC,VARIABLES_GET_HELPURL:DC,VARIABLES_GET_TOOLTIP:UC,VARIABLES_GET_CREATE_SET:FC,VARIABLES_SET_HELPURL:BC,VARIABLES_SET:qC,VARIABLES_SET_TOOLTIP:GC,VARIABLES_SET_CREATE_GET:jC,PROCEDURES_DEFNORETURN_HELPURL:XC,PROCEDURES_DEFNORETURN_TITLE:zC,PROCEDURES_DEFNORETURN_PROCEDURE:$C,PROCEDURES_BEFORE_PARAMS:ZC,PROCEDURES_CALL_BEFORE_PARAMS:WC,PROCEDURES_CALL_DISABLED_DEF_WARNING:JC,PROCEDURES_DEFNORETURN_DO:YC,PROCEDURES_DEFNORETURN_TOOLTIP:KC,PROCEDURES_DEFNORETURN_COMMENT:QC,PROCEDURES_DEFRETURN_HELPURL:tk,PROCEDURES_DEFRETURN_TITLE:ek,PROCEDURES_DEFRETURN_PROCEDURE:ak,PROCEDURES_DEFRETURN_DO:sk,PROCEDURES_DEFRETURN_COMMENT:ik,PROCEDURES_DEFRETURN_RETURN:ok,PROCEDURES_DEFRETURN_TOOLTIP:nk,PROCEDURES_ALLOW_STATEMENTS:rk,PROCEDURES_DEF_DUPLICATE_WARNING:hk,PROCEDURES_CALLNORETURN_HELPURL:ck,PROCEDURES_CALLNORETURN_TOOLTIP:dk,PROCEDURES_CALLRETURN_HELPURL:pk,PROCEDURES_CALLRETURN_TOOLTIP:lk,PROCEDURES_MUTATORCONTAINER_TITLE:Mk,PROCEDURES_MUTATORCONTAINER_TOOLTIP:gk,PROCEDURES_MUTATORARG_TITLE:vk,PROCEDURES_MUTATORARG_TOOLTIP:uk,PROCEDURES_HIGHLIGHT_DEF:mk,PROCEDURES_CREATE_DO:_k,PROCEDURES_IFRETURN_TOOLTIP:Tk,PROCEDURES_IFRETURN_HELPURL:yk,PROCEDURES_IFRETURN_WARNING:fk,WORKSPACE_COMMENT_DEFAULT_TEXT:Ek,WORKSPACE_ARIA_LABEL:xk,COLLAPSED_WARNINGS_WARNING:Lk,DIALOG_OK:Sk,DIALOG_CANCEL:Ok,DELETE_SHORTCUT:wk,DELETE_KEY:bk,EDIT_BLOCK_CONTENTS:Ak,INSERT_BLOCK:Ik,START_MOVE:Rk,FINISH_MOVE:Ck,ABORT_MOVE:kk,MOVE_LEFT_CONSTRAINED:Hk,MOVE_RIGHT_CONSTRAINED:Pk,MOVE_UP_CONSTRAINED:Nk,MOVE_DOWN_CONSTRAINED:Vk,MOVE_LEFT_UNCONSTRAINED:Dk,MOVE_RIGHT_UNCONSTRAINED:Uk,MOVE_UP_UNCONSTRAINED:Fk,MOVE_DOWN_UNCONSTRAINED:Bk,MOVE_BLOCK:qk,WINDOWS:Gk,MAC_OS:jk,CHROME_OS:Xk,LINUX:zk,UNKNOWN:$k,CONTROL_KEY:Zk,COMMAND_KEY:Wk,OPTION_KEY:Jk,ALT_KEY:Yk,CUT_SHORTCUT:Kk,COPY_SHORTCUT:Qk,PASTE_SHORTCUT:tH,HELP_PROMPT:eH,SHORTCUTS_GENERAL:aH,SHORTCUTS_EDITING:sH,SHORTCUTS_CODE_NAVIGATION:iH}=VS,oH=Object.freeze(Object.defineProperty({__proto__:null,ABORT_MOVE:kk,ADD_COMMENT:YS,ALT_KEY:Yk,CANNOT_DELETE_VARIABLE_PROCEDURE:AO,CHANGE_VALUE_TITLE:uO,CHROME_OS:Xk,CLEAN_UP:oO,CLOSE:nO,COLLAPSED_WARNINGS_WARNING:Lk,COLLAPSE_ALL:hO,COLLAPSE_BLOCK:rO,COLOUR_BLEND_COLOUR1:jO,COLOUR_BLEND_COLOUR2:XO,COLOUR_BLEND_HELPURL:qO,COLOUR_BLEND_RATIO:zO,COLOUR_BLEND_TITLE:GO,COLOUR_BLEND_TOOLTIP:$O,COLOUR_HUE:GS,COLOUR_PICKER_HELPURL:RO,COLOUR_PICKER_TOOLTIP:CO,COLOUR_RANDOM_HELPURL:kO,COLOUR_RANDOM_TITLE:HO,COLOUR_RANDOM_TOOLTIP:PO,COLOUR_RGB_BLUE:FO,COLOUR_RGB_GREEN:UO,COLOUR_RGB_HELPURL:NO,COLOUR_RGB_RED:DO,COLOUR_RGB_TITLE:VO,COLOUR_RGB_TOOLTIP:BO,COMMAND_KEY:Wk,CONTROLS_FLOW_STATEMENTS_HELPURL:lw,CONTROLS_FLOW_STATEMENTS_OPERATOR_BREAK:Mw,CONTROLS_FLOW_STATEMENTS_OPERATOR_CONTINUE:gw,CONTROLS_FLOW_STATEMENTS_TOOLTIP_BREAK:vw,CONTROLS_FLOW_STATEMENTS_TOOLTIP_CONTINUE:uw,CONTROLS_FLOW_STATEMENTS_WARNING:mw,CONTROLS_FOREACH_HELPURL:hw,CONTROLS_FOREACH_INPUT_DO:dw,CONTROLS_FOREACH_TITLE:cw,CONTROLS_FOREACH_TOOLTIP:pw,CONTROLS_FOR_HELPURL:iw,CONTROLS_FOR_INPUT_DO:rw,CONTROLS_FOR_TITLE:nw,CONTROLS_FOR_TOOLTIP:ow,CONTROLS_IF_ELSEIF_TITLE_ELSEIF:Aw,CONTROLS_IF_ELSEIF_TOOLTIP:Iw,CONTROLS_IF_ELSE_TITLE_ELSE:Rw,CONTROLS_IF_ELSE_TOOLTIP:Cw,CONTROLS_IF_HELPURL:_w,CONTROLS_IF_IF_TITLE_IF:ww,CONTROLS_IF_IF_TOOLTIP:bw,CONTROLS_IF_MSG_ELSE:Sw,CONTROLS_IF_MSG_ELSEIF:Lw,CONTROLS_IF_MSG_IF:xw,CONTROLS_IF_MSG_THEN:Ow,CONTROLS_IF_TOOLTIP_1:Tw,CONTROLS_IF_TOOLTIP_2:yw,CONTROLS_IF_TOOLTIP_3:fw,CONTROLS_IF_TOOLTIP_4:Ew,CONTROLS_REPEAT_HELPURL:ZO,CONTROLS_REPEAT_INPUT_DO:JO,CONTROLS_REPEAT_TITLE:WO,CONTROLS_REPEAT_TOOLTIP:YO,CONTROLS_WHILEUNTIL_HELPURL:KO,CONTROLS_WHILEUNTIL_INPUT_DO:QO,CONTROLS_WHILEUNTIL_OPERATOR_UNTIL:ew,CONTROLS_WHILEUNTIL_OPERATOR_WHILE:tw,CONTROLS_WHILEUNTIL_TOOLTIP_UNTIL:sw,CONTROLS_WHILEUNTIL_TOOLTIP_WHILE:aw,CONTROL_KEY:Zk,COPY_SHORTCUT:Qk,CUT_SHORTCUT:Kk,DELETE_ALL_BLOCKS:iO,DELETE_BLOCK:aO,DELETE_KEY:bk,DELETE_SHORTCUT:wk,DELETE_VARIABLE:IO,DELETE_VARIABLE_CONFIRMATION:bO,DELETE_X_BLOCKS:sO,DIALOG_CANCEL:Ok,DIALOG_OK:Sk,DISABLE_BLOCK:pO,DUPLICATE_BLOCK:JS,DUPLICATE_COMMENT:QS,EDIT_BLOCK_CONTENTS:Ak,ENABLE_BLOCK:lO,EXPAND_ALL:dO,EXPAND_BLOCK:cO,EXTERNAL_INPUTS:tO,FINISH_MOVE:Ck,HELP:MO,HELP_PROMPT:eH,INLINE_INPUTS:eO,INSERT_BLOCK:Ik,LINUX:zk,LISTS_CREATE_EMPTY_HELPURL:eR,LISTS_CREATE_EMPTY_TITLE:aR,LISTS_CREATE_EMPTY_TOOLTIP:sR,LISTS_CREATE_WITH_CONTAINER_TITLE_ADD:rR,LISTS_CREATE_WITH_CONTAINER_TOOLTIP:hR,LISTS_CREATE_WITH_HELPURL:iR,LISTS_CREATE_WITH_INPUT_WITH:nR,LISTS_CREATE_WITH_ITEM_TITLE:cR,LISTS_CREATE_WITH_ITEM_TOOLTIP:dR,LISTS_CREATE_WITH_TOOLTIP:oR,LISTS_GET_INDEX_FIRST:CR,LISTS_GET_INDEX_FROM_END:RR,LISTS_GET_INDEX_FROM_START:IR,LISTS_GET_INDEX_GET:wR,LISTS_GET_INDEX_GET_REMOVE:bR,LISTS_GET_INDEX_HELPURL:OR,LISTS_GET_INDEX_INPUT_IN_LIST:NR,LISTS_GET_INDEX_LAST:kR,LISTS_GET_INDEX_RANDOM:HR,LISTS_GET_INDEX_REMOVE:AR,LISTS_GET_INDEX_TAIL:PR,LISTS_GET_INDEX_TOOLTIP_GET_FIRST:FR,LISTS_GET_INDEX_TOOLTIP_GET_FROM:UR,LISTS_GET_INDEX_TOOLTIP_GET_LAST:BR,LISTS_GET_INDEX_TOOLTIP_GET_RANDOM:qR,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_FIRST:jR,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_FROM:GR,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_LAST:XR,LISTS_GET_INDEX_TOOLTIP_GET_REMOVE_RANDOM:zR,LISTS_GET_INDEX_TOOLTIP_REMOVE_FIRST:ZR,LISTS_GET_INDEX_TOOLTIP_REMOVE_FROM:$R,LISTS_GET_INDEX_TOOLTIP_REMOVE_LAST:WR,LISTS_GET_INDEX_TOOLTIP_REMOVE_RANDOM:JR,LISTS_GET_SUBLIST_END_FROM_END:uC,LISTS_GET_SUBLIST_END_FROM_START:vC,LISTS_GET_SUBLIST_END_LAST:mC,LISTS_GET_SUBLIST_HELPURL:dC,LISTS_GET_SUBLIST_INPUT_IN_LIST:pC,LISTS_GET_SUBLIST_START_FIRST:gC,LISTS_GET_SUBLIST_START_FROM_END:MC,LISTS_GET_SUBLIST_START_FROM_START:lC,LISTS_GET_SUBLIST_TAIL:_C,LISTS_GET_SUBLIST_TOOLTIP:TC,LISTS_HUE:qS,LISTS_INDEX_FROM_END_TOOLTIP:DR,LISTS_INDEX_FROM_START_TOOLTIP:VR,LISTS_INDEX_OF_FIRST:xR,LISTS_INDEX_OF_HELPURL:fR,LISTS_INDEX_OF_INPUT_IN_LIST:ER,LISTS_INDEX_OF_LAST:LR,LISTS_INDEX_OF_TOOLTIP:SR,LISTS_INLIST:yR,LISTS_ISEMPTY_HELPURL:mR,LISTS_ISEMPTY_TITLE:_R,LISTS_ISEMPTY_TOOLTIP:TR,LISTS_LENGTH_HELPURL:gR,LISTS_LENGTH_TITLE:vR,LISTS_LENGTH_TOOLTIP:uR,LISTS_REPEAT_HELPURL:pR,LISTS_REPEAT_TITLE:MR,LISTS_REPEAT_TOOLTIP:lR,LISTS_REVERSE_HELPURL:HC,LISTS_REVERSE_MESSAGE0:PC,LISTS_REVERSE_TOOLTIP:NC,LISTS_SET_INDEX_HELPURL:YR,LISTS_SET_INDEX_INPUT_IN_LIST:KR,LISTS_SET_INDEX_INPUT_TO:eC,LISTS_SET_INDEX_INSERT:tC,LISTS_SET_INDEX_SET:QR,LISTS_SET_INDEX_TOOLTIP_INSERT_FIRST:rC,LISTS_SET_INDEX_TOOLTIP_INSERT_FROM:nC,LISTS_SET_INDEX_TOOLTIP_INSERT_LAST:hC,LISTS_SET_INDEX_TOOLTIP_INSERT_RANDOM:cC,LISTS_SET_INDEX_TOOLTIP_SET_FIRST:sC,LISTS_SET_INDEX_TOOLTIP_SET_FROM:aC,LISTS_SET_INDEX_TOOLTIP_SET_LAST:iC,LISTS_SET_INDEX_TOOLTIP_SET_RANDOM:oC,LISTS_SORT_HELPURL:yC,LISTS_SORT_ORDER_ASCENDING:xC,LISTS_SORT_ORDER_DESCENDING:LC,LISTS_SORT_TITLE:fC,LISTS_SORT_TOOLTIP:EC,LISTS_SORT_TYPE_IGNORECASE:wC,LISTS_SORT_TYPE_NUMERIC:SC,LISTS_SORT_TYPE_TEXT:OC,LISTS_SPLIT_HELPURL:bC,LISTS_SPLIT_LIST_FROM_TEXT:AC,LISTS_SPLIT_TEXT_FROM_LIST:IC,LISTS_SPLIT_TOOLTIP_JOIN:kC,LISTS_SPLIT_TOOLTIP_SPLIT:CC,LISTS_SPLIT_WITH_DELIMITER:RC,LOGIC_BOOLEAN_FALSE:Jw,LOGIC_BOOLEAN_HELPURL:Zw,LOGIC_BOOLEAN_TOOLTIP:Yw,LOGIC_BOOLEAN_TRUE:Ww,LOGIC_COMPARE_HELPURL:kw,LOGIC_COMPARE_TOOLTIP_EQ:Hw,LOGIC_COMPARE_TOOLTIP_GT:Dw,LOGIC_COMPARE_TOOLTIP_GTE:Uw,LOGIC_COMPARE_TOOLTIP_LT:Nw,LOGIC_COMPARE_TOOLTIP_LTE:Vw,LOGIC_COMPARE_TOOLTIP_NEQ:Pw,LOGIC_HUE:DS,LOGIC_NEGATE_HELPURL:Xw,LOGIC_NEGATE_TITLE:zw,LOGIC_NEGATE_TOOLTIP:$w,LOGIC_NULL:Qw,LOGIC_NULL_HELPURL:Kw,LOGIC_NULL_TOOLTIP:tb,LOGIC_OPERATION_AND:qw,LOGIC_OPERATION_HELPURL:Fw,LOGIC_OPERATION_OR:jw,LOGIC_OPERATION_TOOLTIP_AND:Bw,LOGIC_OPERATION_TOOLTIP_OR:Gw,LOGIC_TERNARY_CONDITION:ab,LOGIC_TERNARY_HELPURL:eb,LOGIC_TERNARY_IF_FALSE:ib,LOGIC_TERNARY_IF_TRUE:sb,LOGIC_TERNARY_TOOLTIP:ob,LOOPS_HUE:US,MAC_OS:jk,MATH_ADDITION_SYMBOL:hb,MATH_ARITHMETIC_HELPURL:Tb,MATH_ARITHMETIC_TOOLTIP_ADD:yb,MATH_ARITHMETIC_TOOLTIP_DIVIDE:xb,MATH_ARITHMETIC_TOOLTIP_MINUS:fb,MATH_ARITHMETIC_TOOLTIP_MULTIPLY:Eb,MATH_ARITHMETIC_TOOLTIP_POWER:Lb,MATH_ATAN2_HELPURL:NA,MATH_ATAN2_TITLE:VA,MATH_ATAN2_TOOLTIP:DA,MATH_CHANGE_HELPURL:Kb,MATH_CHANGE_TITLE:Qb,MATH_CHANGE_TITLE_ITEM:tA,MATH_CHANGE_TOOLTIP:eA,MATH_CONSTANT_HELPURL:qb,MATH_CONSTANT_TOOLTIP:Gb,MATH_CONSTRAIN_HELPURL:wA,MATH_CONSTRAIN_TITLE:bA,MATH_CONSTRAIN_TOOLTIP:AA,MATH_DIVISION_SYMBOL:db,MATH_HUE:FS,MATH_IS_DIVISIBLE_BY:Jb,MATH_IS_EVEN:jb,MATH_IS_NEGATIVE:Wb,MATH_IS_ODD:Xb,MATH_IS_POSITIVE:Zb,MATH_IS_PRIME:zb,MATH_IS_TOOLTIP:Yb,MATH_IS_WHOLE:$b,MATH_MODULO_HELPURL:LA,MATH_MODULO_TITLE:SA,MATH_MODULO_TOOLTIP:OA,MATH_MULTIPLICATION_SYMBOL:pb,MATH_NUMBER_HELPURL:nb,MATH_NUMBER_TOOLTIP:rb,MATH_ONLIST_HELPURL:rA,MATH_ONLIST_OPERATOR_AVERAGE:gA,MATH_ONLIST_OPERATOR_MAX:lA,MATH_ONLIST_OPERATOR_MEDIAN:uA,MATH_ONLIST_OPERATOR_MIN:dA,MATH_ONLIST_OPERATOR_MODE:_A,MATH_ONLIST_OPERATOR_RANDOM:EA,MATH_ONLIST_OPERATOR_STD_DEV:yA,MATH_ONLIST_OPERATOR_SUM:hA,MATH_ONLIST_TOOLTIP_AVERAGE:vA,MATH_ONLIST_TOOLTIP_MAX:MA,MATH_ONLIST_TOOLTIP_MEDIAN:mA,MATH_ONLIST_TOOLTIP_MIN:pA,MATH_ONLIST_TOOLTIP_MODE:TA,MATH_ONLIST_TOOLTIP_RANDOM:xA,MATH_ONLIST_TOOLTIP_STD_DEV:fA,MATH_ONLIST_TOOLTIP_SUM:cA,MATH_POWER_SYMBOL:lb,MATH_RANDOM_FLOAT_HELPURL:kA,MATH_RANDOM_FLOAT_TITLE_RANDOM:HA,MATH_RANDOM_FLOAT_TOOLTIP:PA,MATH_RANDOM_INT_HELPURL:IA,MATH_RANDOM_INT_TITLE:RA,MATH_RANDOM_INT_TOOLTIP:CA,MATH_ROUND_HELPURL:aA,MATH_ROUND_OPERATOR_ROUND:iA,MATH_ROUND_OPERATOR_ROUNDDOWN:nA,MATH_ROUND_OPERATOR_ROUNDUP:oA,MATH_ROUND_TOOLTIP:sA,MATH_SINGLE_HELPURL:Sb,MATH_SINGLE_OP_ABSOLUTE:bb,MATH_SINGLE_OP_ROOT:Ob,MATH_SINGLE_TOOLTIP_ABS:Ab,MATH_SINGLE_TOOLTIP_EXP:kb,MATH_SINGLE_TOOLTIP_LN:Rb,MATH_SINGLE_TOOLTIP_LOG10:Cb,MATH_SINGLE_TOOLTIP_NEG:Ib,MATH_SINGLE_TOOLTIP_POW10:Hb,MATH_SINGLE_TOOLTIP_ROOT:wb,MATH_SUBTRACTION_SYMBOL:cb,MATH_TRIG_ACOS:mb,MATH_TRIG_ASIN:ub,MATH_TRIG_ATAN:_b,MATH_TRIG_COS:gb,MATH_TRIG_HELPURL:Pb,MATH_TRIG_SIN:Mb,MATH_TRIG_TAN:vb,MATH_TRIG_TOOLTIP_ACOS:Fb,MATH_TRIG_TOOLTIP_ASIN:Ub,MATH_TRIG_TOOLTIP_ATAN:Bb,MATH_TRIG_TOOLTIP_COS:Vb,MATH_TRIG_TOOLTIP_SIN:Nb,MATH_TRIG_TOOLTIP_TAN:Db,MOVE_BLOCK:qk,MOVE_DOWN_CONSTRAINED:Vk,MOVE_DOWN_UNCONSTRAINED:Bk,MOVE_LEFT_CONSTRAINED:Hk,MOVE_LEFT_UNCONSTRAINED:Dk,MOVE_RIGHT_CONSTRAINED:Pk,MOVE_RIGHT_UNCONSTRAINED:Uk,MOVE_UP_CONSTRAINED:Nk,MOVE_UP_UNCONSTRAINED:Fk,NEW_COLOUR_VARIABLE:EO,NEW_NUMBER_VARIABLE:fO,NEW_STRING_VARIABLE:yO,NEW_VARIABLE:TO,NEW_VARIABLE_TITLE:LO,NEW_VARIABLE_TYPE_TITLE:xO,OPTION_KEY:Jk,ORDINAL_NUMBER_SUFFIX:VC,PASTE_SHORTCUT:tH,PROCEDURES_ALLOW_STATEMENTS:rk,PROCEDURES_BEFORE_PARAMS:ZC,PROCEDURES_CALLNORETURN_HELPURL:ck,PROCEDURES_CALLNORETURN_TOOLTIP:dk,PROCEDURES_CALLRETURN_HELPURL:pk,PROCEDURES_CALLRETURN_TOOLTIP:lk,PROCEDURES_CALL_BEFORE_PARAMS:WC,PROCEDURES_CALL_DISABLED_DEF_WARNING:JC,PROCEDURES_CREATE_DO:_k,PROCEDURES_DEFNORETURN_COMMENT:QC,PROCEDURES_DEFNORETURN_DO:YC,PROCEDURES_DEFNORETURN_HELPURL:XC,PROCEDURES_DEFNORETURN_PROCEDURE:$C,PROCEDURES_DEFNORETURN_TITLE:zC,PROCEDURES_DEFNORETURN_TOOLTIP:KC,PROCEDURES_DEFRETURN_COMMENT:ik,PROCEDURES_DEFRETURN_DO:sk,PROCEDURES_DEFRETURN_HELPURL:tk,PROCEDURES_DEFRETURN_PROCEDURE:ak,PROCEDURES_DEFRETURN_RETURN:ok,PROCEDURES_DEFRETURN_TITLE:ek,PROCEDURES_DEFRETURN_TOOLTIP:nk,PROCEDURES_DEF_DUPLICATE_WARNING:hk,PROCEDURES_HIGHLIGHT_DEF:mk,PROCEDURES_HUE:zS,PROCEDURES_IFRETURN_HELPURL:yk,PROCEDURES_IFRETURN_TOOLTIP:Tk,PROCEDURES_IFRETURN_WARNING:fk,PROCEDURES_MUTATORARG_TITLE:vk,PROCEDURES_MUTATORARG_TOOLTIP:uk,PROCEDURES_MUTATORCONTAINER_TITLE:Mk,PROCEDURES_MUTATORCONTAINER_TOOLTIP:gk,REDO:vO,REMOVE_COMMENT:KS,RENAME_VARIABLE:mO,RENAME_VARIABLE_TITLE:_O,SHORTCUTS_CODE_NAVIGATION:iH,SHORTCUTS_EDITING:sH,SHORTCUTS_GENERAL:aH,START_MOVE:Rk,TEXTS_HUE:BS,TEXT_APPEND_HELPURL:ZA,TEXT_APPEND_TITLE:WA,TEXT_APPEND_TOOLTIP:YA,TEXT_APPEND_VARIABLE:JA,TEXT_CHANGECASE_HELPURL:bI,TEXT_CHANGECASE_OPERATOR_LOWERCASE:RI,TEXT_CHANGECASE_OPERATOR_TITLECASE:CI,TEXT_CHANGECASE_OPERATOR_UPPERCASE:II,TEXT_CHANGECASE_TOOLTIP:AI,TEXT_CHARAT_FIRST:MI,TEXT_CHARAT_FROM_END:lI,TEXT_CHARAT_FROM_START:pI,TEXT_CHARAT_HELPURL:cI,TEXT_CHARAT_LAST:gI,TEXT_CHARAT_RANDOM:vI,TEXT_CHARAT_TAIL:uI,TEXT_CHARAT_TITLE:dI,TEXT_CHARAT_TOOLTIP:mI,TEXT_COUNT_HELPURL:$I,TEXT_COUNT_MESSAGE0:zI,TEXT_COUNT_TOOLTIP:ZI,TEXT_CREATE_JOIN_ITEM_TITLE_ITEM:zA,TEXT_CREATE_JOIN_ITEM_TOOLTIP:$A,TEXT_CREATE_JOIN_TITLE_JOIN:jA,TEXT_CREATE_JOIN_TOOLTIP:XA,TEXT_GET_SUBSTRING_END_FROM_END:SI,TEXT_GET_SUBSTRING_END_FROM_START:LI,TEXT_GET_SUBSTRING_END_LAST:OI,TEXT_GET_SUBSTRING_HELPURL:TI,TEXT_GET_SUBSTRING_INPUT_IN_TEXT:yI,TEXT_GET_SUBSTRING_START_FIRST:xI,TEXT_GET_SUBSTRING_START_FROM_END:EI,TEXT_GET_SUBSTRING_START_FROM_START:fI,TEXT_GET_SUBSTRING_TAIL:wI,TEXT_GET_SUBSTRING_TOOLTIP:_I,TEXT_INDEXOF_HELPURL:iI,TEXT_INDEXOF_OPERATOR_FIRST:rI,TEXT_INDEXOF_OPERATOR_LAST:hI,TEXT_INDEXOF_TITLE:nI,TEXT_INDEXOF_TOOLTIP:oI,TEXT_ISEMPTY_HELPURL:eI,TEXT_ISEMPTY_TITLE:aI,TEXT_ISEMPTY_TOOLTIP:sI,TEXT_JOIN_HELPURL:BA,TEXT_JOIN_TITLE_CREATEWITH:qA,TEXT_JOIN_TOOLTIP:GA,TEXT_LENGTH_HELPURL:KA,TEXT_LENGTH_TITLE:QA,TEXT_LENGTH_TOOLTIP:tI,TEXT_PRINT_HELPURL:DI,TEXT_PRINT_TITLE:UI,TEXT_PRINT_TOOLTIP:FI,TEXT_PROMPT_HELPURL:BI,TEXT_PROMPT_TOOLTIP_NUMBER:jI,TEXT_PROMPT_TOOLTIP_TEXT:XI,TEXT_PROMPT_TYPE_NUMBER:GI,TEXT_PROMPT_TYPE_TEXT:qI,TEXT_REPLACE_HELPURL:JI,TEXT_REPLACE_MESSAGE0:WI,TEXT_REPLACE_TOOLTIP:YI,TEXT_REVERSE_HELPURL:QI,TEXT_REVERSE_MESSAGE0:KI,TEXT_REVERSE_TOOLTIP:tR,TEXT_TEXT_HELPURL:UA,TEXT_TEXT_TOOLTIP:FA,TEXT_TRIM_HELPURL:kI,TEXT_TRIM_OPERATOR_BOTH:PI,TEXT_TRIM_OPERATOR_LEFT:NI,TEXT_TRIM_OPERATOR_RIGHT:VI,TEXT_TRIM_TOOLTIP:HI,TODAY:WS,UNDO:gO,UNKNOWN:$k,UNNAMED_KEY:ZS,VARIABLES_DEFAULT_NAME:$S,VARIABLES_DYNAMIC_HUE:XS,VARIABLES_GET_CREATE_SET:FC,VARIABLES_GET_HELPURL:DC,VARIABLES_GET_TOOLTIP:UC,VARIABLES_HUE:jS,VARIABLES_SET:qC,VARIABLES_SET_CREATE_GET:jC,VARIABLES_SET_HELPURL:BC,VARIABLES_SET_TOOLTIP:GC,VARIABLE_ALREADY_EXISTS:SO,VARIABLE_ALREADY_EXISTS_FOR_ANOTHER_TYPE:OO,VARIABLE_ALREADY_EXISTS_FOR_A_PARAMETER:wO,WINDOWS:Gk,WORKSPACE_ARIA_LABEL:xk,WORKSPACE_COMMENT_DEFAULT_TEXT:Ek},Symbol.toStringTag,{value:"Module"}));class nH{constructor(a,e){x(this,"ids",new Set);x(this,"drag");x(this,"marquee");x(this,"toolbar");x(this,"count");x(this,"detachButton");x(this,"deleteButton");this.workspace=a,this.container=e,this.marquee=document.createElement("div"),this.marquee.className="piper-selection-box",this.marquee.hidden=!0,this.marquee.setAttribute("aria-hidden","true"),this.toolbar=document.createElement("div"),this.toolbar.className="piper-selection-toolbar",this.toolbar.setAttribute("role","group"),this.toolbar.setAttribute("aria-label","批量积木操作"),this.toolbar.hidden=!0,this.count=document.createElement("span"),this.count.setAttribute("role","status"),this.detachButton=this.button("分离",()=>this.detach(),"从原积木链分离所选组"),this.deleteButton=this.button("删除",()=>this.remove(),"删除所选积木及其中的内容，可撤销"),this.toolbar.prepend(this.count),this.button("取消选择",()=>this.clear()),e.append(this.marquee,this.toolbar),e.addEventListener("pointerdown",i=>this.start(i),!0),e.addEventListener("pointermove",i=>this.move(i)),e.addEventListener("pointerup",i=>this.finish(i)),e.addEventListener("pointercancel",i=>this.finish(i,!1)),e.addEventListener("lostpointercapture",i=>this.finish(i,!1)),document.addEventListener("pointerdown",i=>{e.contains(i.target)||this.clear()},!0),window.addEventListener("keydown",i=>{i.key!=="Delete"&&i.key!=="Backspace"||!this.ids.size||!this.editable()||document.querySelector("dialog[open]")||i.target instanceof Element&&i.target.closest("input,textarea,select,[contenteditable]")||(i.preventDefault(),i.stopImmediatePropagation(),this.remove())},!0),a.addChangeListener(i=>{i instanceof Q.BlockDelete&&this.select(new Set([...this.ids].filter(r=>a.getBlockById(r))))})}button(a,e,i=a){const r=document.createElement("button");return r.type="button",r.textContent=a,r.title=i,r.onclick=e,this.toolbar.append(r),r}selectable(a){return!a.isShadow()&&(a.isDeletable()||a.isMovable())&&a.type!=="p_start"}editable(){return!this.workspace.options.readOnly&&!this.container.closest(".is-readonly")}blocks(){return[...this.ids].map(a=>this.workspace.getBlockById(a)).filter(a=>!!a&&this.selectable(a))}select(a){var i,r,d,n;for(const l of this.ids)a.has(l)||(r=(i=this.workspace.getBlockById(l))==null?void 0:i.getSvgRoot())==null||r.classList.remove("piper-selected-block");for(const l of a)this.ids.has(l)||(n=(d=this.workspace.getBlockById(l))==null?void 0:d.getSvgRoot())==null||n.classList.add("piper-selected-block");this.ids=a;const e=this.blocks();this.toolbar.hidden=e.length===0,this.count.textContent=`已选 ${e.length} 块`,this.detachButton.disabled=!e.some(l=>l.isMovable()&&[l.getParent(),l.getNextBlock()].some(g=>g&&!a.has(g.id))),this.deleteButton.disabled=!e.some(l=>l.isDeletable())}clear(){this.ids.size&&this.select(new Set)}start(a){var e,i,r;if(!(a.pointerType!=="mouse"||a.button!==0||!(a.target instanceof Element)||this.drag)){if(!this.editable()){this.clear();return}if((a.ctrlKey||a.metaKey)&&!a.target.closest(".blocklyFlyout,.blocklyEditableText")){const d=(e=a.target.closest("[data-id]"))==null?void 0:e.getAttribute("data-id"),n=d?this.workspace.getBlockById(d):null;if(n&&this.selectable(n)){a.preventDefault(),a.stopPropagation(),this.workspace.hideChaff(),(i=Ta())==null||i.unselect(),this.workspace.markFocused();const l=new Set(this.ids);l.has(n.id)?l.delete(n.id):l.add(n.id),this.select(l);return}}a.target.closest(".piper-selection-toolbar")||a.shiftKey||(this.clear(),!(!a.target.matches(".blocklyMainBackground")||this.workspace.isDragging())&&(a.preventDefault(),a.stopPropagation(),this.workspace.hideChaff(),(r=Ta())==null||r.unselect(),this.workspace.markFocused(),this.drag={id:a.pointerId,start:{x:a.clientX,y:a.clientY}},this.container.setPointerCapture(a.pointerId)))}}move(a){const e=this.drag;if(!e||a.pointerId!==e.id)return;const{x:i,y:r}=e.start;if(!e.candidates){if(Math.hypot(a.clientX-i,a.clientY-r)<4)return;e.candidates=this.workspace.getAllBlocks(!1).filter(u=>this.selectable(u)).map(u=>({id:u.id,bounds:u.pathObject.svgPath.getBoundingClientRect()}))}const d=this.container.getBoundingClientRect(),n=Math.max(d.left,Math.min(d.right,a.clientX)),l=Math.max(d.top,Math.min(d.bottom,a.clientY)),g=Math.min(i,n),o=Math.min(r,l),v=Math.max(i,n),T=Math.max(r,l);Object.assign(this.marquee.style,{left:`${g-d.left}px`,top:`${o-d.top}px`,width:`${v-g}px`,height:`${T-o}px`}),this.marquee.hidden=!1;const m=e.candidates.filter(({bounds:u})=>u.width>0&&u.height>0&&u.left>=g-1&&u.right<=v+1&&u.top>=o-1&&u.bottom<=T+1);this.select(new Set(m.map(u=>u.id)))}finish(a,e=!0){var i;((i=this.drag)==null?void 0:i.id)===a.pointerId&&(e&&this.move(a),this.drag=void 0,this.marquee.hidden=!0,e||this.clear(),this.container.hasPointerCapture(a.pointerId)&&this.container.releasePointerCapture(a.pointerId))}separateContainers(a){const e=new Set(a);return a.filter(i=>{let r=i;for(let d=r.getParent();d;d=r.getParent()){if(d.getNextBlock()!==r&&e.has(d))return!1;r=d}return!0})}detach(){const a=this.separateContainers(this.blocks().filter(i=>i.isMovable())),e=new Set(a);this.grouped(()=>{var i,r,d,n,l,g,o;for(const v of a){const T=v.getParent();if(T&&e.has(T)&&T.getNextBlock()===v)continue;if((i=v.outputConnection)!=null&&i.isConnected()){v.unplug(),v.moveBy(36,18);continue}let m=v,u=m.getNextBlock();for(;u&&e.has(u);)m=u,u=m.getNextBlock();const _=(r=v.previousConnection)==null?void 0:r.targetConnection,y=(d=m.nextConnection)==null?void 0:d.targetConnection;!_&&!y||((l=(n=m.nextConnection)==null?void 0:n.targetConnection)==null||l.disconnect(),(o=(g=v.previousConnection)==null?void 0:g.targetConnection)==null||o.disconnect(),_&&y&&this.workspace.connectionChecker.canConnect(_,y,!1)&&_.connect(y),v.moveBy(36,18))}}),this.select(this.ids)}remove(){const a=this.separateContainers(this.blocks().filter(e=>e.isDeletable()));this.clear(),this.grouped(()=>{for(const e of a)e.isDisposed()||e.dispose(!0)})}grouped(a){if(this.workspace.isDragging()||!this.editable())return;const e=Q.getGroup();Q.setGroup(!0);try{a()}finally{Q.setGroup(e)}}}Nn(oH);Object.assign(Vn,{CONTROLS_WHILEUNTIL_OPERATOR_WHILE:"当条件成立时重复",CONTROLS_WHILEUNTIL_OPERATOR_UNTIL:"重复直到条件成立",CONTROLS_REPEAT_INPUT_DO:"每轮执行",CONTROLS_WHILEUNTIL_INPUT_DO:"每轮执行",CONTROLS_IF_MSG_THEN:"成立时执行",CONTROLS_FOR_INPUT_DO:"每轮执行",CONTROLS_WHILEUNTIL_TOOLTIP_WHILE:"每轮开始先判断。条件成立才执行，开始时不成立则一次也不执行。",CONTROLS_WHILEUNTIL_TOOLTIP_UNTIL:"每轮开始先判断。条件尚未成立才执行，成立后退出。",MATH_NUMBER_TOOLTIP:"一个可修改的数字。可以接到角度、速度、等待时间或算式的数字输入口。",TEXT_TEXT_TOOLTIP:"引号内是文字。可以接到「打印」，在日志中显示这段文字。",LISTS_CREATE_WITH_INPUT_WITH:"把这些值排成一个列表",LISTS_CREATE_WITH_TOOLTIP:"按从上到下的顺序收集数据。例如 10、20、30 排成 [10, 20, 30]。点齿轮可增减项。",LISTS_CREATE_WITH_CONTAINER_TITLE_ADD:"列表中的项",LISTS_CREATE_WITH_ITEM_TITLE:"一项",LISTS_LENGTH_TITLE:"%1 有几项",LISTS_LENGTH_TOOLTIP:"数出列表中的项数。例如 [10, 20, 30] 有 3 项。接到数字输入口或「打印」查看结果。",LISTS_ISEMPTY_TITLE:"%1 一项也没有吗",LISTS_ISEMPTY_TOOLTIP:"列表没有任何值时，判断为真。可以接到「如果」。",LISTS_GET_INDEX_INPUT_IN_LIST:"从列表",LISTS_GET_INDEX_GET:"读出",LISTS_GET_INDEX_GET_REMOVE:"取出并删除",LISTS_GET_INDEX_REMOVE:"删除",LISTS_GET_INDEX_FROM_START:"下标",LISTS_GET_INDEX_FROM_END:"从尾数第几项",LISTS_GET_INDEX_TOOLTIP_GET_FROM:"例：[10, 20, 30] 的下标 0 对应 10。",LISTS_INDEX_FROM_START_TOOLTIP:"正向下标从 0 开始，倒数序号从 1 开始。",LISTS_GET_SUBLIST_START_FROM_START:"从下标",LISTS_GET_SUBLIST_END_FROM_START:"到下标",LISTS_GET_SUBLIST_TOOLTIP:"截取列表的一段，包含两端。正向下标从 0 开始，倒数从 1 开始。",LISTS_SET_INDEX_INPUT_IN_LIST:"在列表",LISTS_SET_INDEX_SET:"改写",LISTS_SET_INDEX_INSERT:"插入到",LISTS_SET_INDEX_INPUT_TO:"填入",LISTS_SET_INDEX_TOOLTIP_SET_FROM:"接入保存列表的变量，再填写下标和新值。例如把下标 0 的值改为 25。",LISTS_SET_INDEX_TOOLTIP_INSERT_FROM:"接入保存列表的变量，在指定位置插入新值。原来那项和后面的各项依次后移。",LISTS_REPEAT_TITLE:"把 %1 重复 %2 项，组成列表",LISTS_REVERSE_MESSAGE0:"把 %1 的顺序倒过来",LISTS_SORT_ORDER_ASCENDING:"从小到大",LISTS_SORT_ORDER_DESCENDING:"从大到小",LISTS_SPLIT_LIST_FROM_TEXT:"把文字拆成列表",LISTS_SPLIT_TEXT_FROM_LIST:"把列表拼成文字",PROCEDURES_DEFNORETURN_TITLE:"定义动作函数",PROCEDURES_DEFNORETURN_DO:"调用时执行",PROCEDURES_DEFRETURN_TITLE:"定义计算函数",PROCEDURES_DEFNORETURN_TOOLTIP:"把一组动作收进一个有名字的函数。把动作放进函数，在主程序接上「调用」后才执行。",PROCEDURES_DEFRETURN_TOOLTIP:"把算式接到「交回结果」。调用时会得到一个值，可以接到角度、条件或「打印」。",PROCEDURES_DEFRETURN_RETURN:"交回结果",PROCEDURES_CALLNORETURN_TOOLTIP:"执行「%1」里的动作。像其他动作积木一样，接在主程序下方。",PROCEDURES_CALLRETURN_TOOLTIP:"计算「%1」的结果。把这块插进需要结果的输入口，例如角度或「打印」。",PROCEDURES_CALL_BEFORE_PARAMS:"输入",PROCEDURES_CREATE_DO:"创建调用「%1」积木",PROCEDURES_MUTATORARG_TITLE:"输入的名字",PROCEDURES_MUTATORARG_TOOLTIP:"给传入函数的值起一个名字，例如“角度”。调用时会出现同名输入口。"});let m2=()=>[],qt="N·m",u1=3,a1=65,xe=1,v1=3,q1="piper",Xo=6,zo=[0,30,-30,0,0,0];const j1=()=>Array.from({length:Xo},(c,a)=>a+1);function Mo(c,a,e=[3,65],i="piper",r,d=[1,3]){Xo=c,q1=i,[u1,a1]=e,[xe,v1]=d,qt=r||(["nero","piper_x"].includes(i)?"N":"N·m"),zo=a.slice(),fS(c)}let c2={};const D={base:"#596170",joint:"#355FBA",cart:"#087786",gripper:"#916310",sensor:"#6B4BB7",logic:"#52617D",loop:"#377249",math:"#526370",variable:"#914563"},jt=c=>({type:"input_value",name:c,check:"Number"}),g1=(c,a)=>({type:"field_dropdown",name:c,options:a}),go=()=>({type:"field_dropdown",name:"J",options:()=>j1().map(c=>["J"+c,""+c])}),vo=()=>({type:"field_variable",name:"VAR",variable:"巡检角度"}),vt=(c,a,e,i,r={})=>({type:c,message0:a,args0:e,colour:i,previousStatement:null,nextStatement:null,inputsInline:!0,...r}),wt=["X","Y","Z"],m1=["QX","QY","QZ","QW"],Le=["DX","DY","DZ"],rH=()=>g1("FRAME",[["基座","base"],["工具","tool"]]);function _1(c,a,e,i=!1){bt[c]={init:function(){const r=this.appendEndRowInput();i&&r.appendField("沿").appendField(new Pt(rH().options),"FRAME"),r.appendField(a);for(const d of e)if(typeof d=="string")this.appendEndRowInput().appendField(d);else{const[n,l]=d;this.appendValueInput(n).setCheck("Number").appendField(new x2(l.padEnd(2," "),"piper-axis-label")),this.appendEndRowInput()}this.setPreviousStatement(!0),this.setNextStatement(!0),this.setColour(D.cart),this.setInputsInline(!0)}}}const X1=wt.map(c=>[c,c]),$o=m1.map(c=>[c,c.slice(1).toLowerCase()]),hH=Le.map(c=>[c,c.slice(1).toLowerCase()]);_1("p_shift","坐标系相对移动",["位移 mm",...X1],!0);_1("p_xyz","末端直线移动",["位置 mm",...X1]);_1("p_pose6","末端直线移动",["位置 mm",...X1,"朝向 °",["RX","RX"],["RY","RY"],["RZ","RZ"]]);_1("p_pose_quat","基座直线移动",["位置 mm",...X1,"四元数",...$o]);_1("p_pose_direction","基座直线移动",["位置 mm",...X1,"工具 +Z 方向",...hH]);_1("p_rotate_quat","坐标系相对旋转",["四元数",...$o],!0);let ve=[];const uo=c=>{const a=[["选择关节轨迹","__none__"]],e=new Map;for(const i of ve)e.set(i.name,(e.get(i.name)??0)+1);for(const i of ve){const r=e.get(i.name)>1?i.name+" · "+i.id.slice(-6):i.name;a.push([r,i.id])}return c&&c!=="__none__"&&!ve.some(i=>i.id===c)&&a.push(["轨迹未找到 · "+c.slice(-6),c]),a};class cH extends Pt{constructor(){super(()=>uo())}doClassValidation_(a){return a&&/^[a-f0-9]{24}$/.test(a)?a:super.doClassValidation_(a)}doValueUpdate_(a){this.menuGenerator_=()=>uo(a),this.getOptions(!1),super.doValueUpdate_(a)}refresh(){this.doValueUpdate_(this.getValue()||"__none__"),this.forceRerender()}}bt.p_trajectory={init:function(){this.appendDummyInput().appendField("回放").appendField(new cH,"TRACK"),this.appendDummyInput().appendField("重复").appendField(new ue(1,1,100,1),"TIMES").appendField("次  倍速").appendField(new ue(1,.25,2,.05),"SPEED"),this.setInputsInline(!1),this.setPreviousStatement(!0),this.setNextStatement(!0),this.setColour(D.joint),this.setTooltip("先使能。引用本机轨迹库，重命名后仍可用。真机仅接受真机轨迹。")}};const d2=()=>g1("COLOR",[["红方块","red"],["蓝长方块","blue"],["黄圆柱","yellow"]]),Se=()=>new Pt(()=>[["选择姿态","__none__"],...m2().map(c=>[c,c])]);function _2(c){return c.flatMap(a=>a.op==="record"?[a.name]:["body","then","else"].flatMap(e=>Array.isArray(a[e])?_2(a[e]):[]))}Ee([vt("p_start","程序开始",[],D.base,{previousStatement:void 0,hat:"cap",deletable:!1}),vt("p_capture_rgbd","更新 RGB-D 识别",[],D.sensor,{tooltip:"采集原生 MuJoCo 当前画面。全局相机被遮挡时由腕部相机补充。"}),{type:"p_obb_visible",tooltip:"移动后再次判断可见性会更新识别。物体放入托盘后仍可能可见，每种物体只抓一次时请用如果。",message0:"识别到 %1",args0:[d2()],output:"Boolean",colour:D.sensor},{type:"p_obb_camera",message0:"%1 的识别相机",args0:[d2()],output:"String",colour:D.sensor},{type:"p_obb",message0:"%1 OBB %2",args0:[d2(),g1("METRIC",[["中心 X mm","x"],["中心 Y mm","y"],["中心 Z mm","z"],["顶面 Z mm","top_z"],["长 mm","length"],["宽 mm","width"],["高 mm","height"],["长轴角 °","yaw"]])],output:"Number",colour:D.sensor,tooltip:"基座系。长轴角从 +X 向 +Y 为正。直立圆柱无唯一长轴。移动后请更新识别。"},vt("p_enable","使能机械臂",[],D.base),vt("p_home","回到起始位",[],D.base),vt("p_zero","关节归零",[],D.base),vt("p_rest","回到参考休息位",[],D.base),vt("p_speed","设置速度 %1 %%",[jt("VALUE")],D.base),vt("p_wait","等待 %1 秒",[jt("SECONDS")],D.base),vt("p_wait_until","等待 %1 成立，最多 %2 秒",[{type:"input_value",name:"CONDITION",check:"Boolean"},jt("TIMEOUT")],D.base,{tooltip:"反复检查条件，成立后执行下一块，超时则停止并报告。"}),vt("p_print","打印 %1",[{type:"input_value",name:"VALUE"}],D.base),vt("p_disable","失能机械臂 ⚠ 可能下落",[],D.base),vt("p_joint","%1 转到 %2 °",[go(),jt("ANGLE")],D.joint),vt("p_relative","%1 转动 %2 °",[go(),jt("ANGLE")],D.joint),vt("p_direction","末端向 %1 移动 %2 mm",[g1("DIR",[["上","z+"],["下","z-"],["前","x+"],["后","x-"],["左","y+"],["右","y-"]]),jt("DIST")],D.cart),vt("p_rotate","末端绕 %1 系 %2 旋转 %3 °",[g1("FRAME",[["基座","base"],["工具","tool"]]),g1("AXIS",[["X","x"],["Y","y"],["Z","z"]]),jt("ANGLE")],D.cart),vt("p_record","记录当前姿态为 %1",[{type:"field_input",name:"NAME",text:"新姿态"}],D.sensor,{tooltip:"接在主程序中。执行到这里时，把当时的关节角和夹爪开度保存到姿态库。后续可按这个名字使用姿态。"}),vt("p_save_list","保存列表 %1 内容 %2",[vo(),{type:"input_value",name:"VALUE",check:"Array"}],D.variable,{tooltip:"给一组值起个名字。后面的积木可以按这个名字读取同一个列表"}),{type:"p_read_list",message0:"列表 %1 的下标 %2",args0:[vo(),jt("INDEX")],output:null,colour:D.variable,tooltip:"从选中的列表读取一个值。下标 0 是第一个，可以把取出的值接到关节角度输入框"}]);for(const[c,a]of[["p_open","张开"],["p_close","闭合"]])bt[c]={init:function(){const e=c==="p_close"&&q1!=="piper"?Math.min(.2,v1):xe;this.appendDummyInput().appendField("夹爪"+a).appendField(qt==="N"?"夹持力":"扭矩").appendField(new ue(e,0,v1),"FORCE").appendField(qt,"EFFORT_UNIT"),this.setPreviousStatement(!0),this.setNextStatement(!0),this.setColour(D.gripper),this.setTooltip(()=>`${a}到 ${c==="p_open"?a1:u1} mm，最大力度 ${v1} ${qt}`)}};bt.p_gripper={init:function(){this.appendValueInput("WIDTH").setCheck("Number").appendField("夹爪开到"),this.appendValueInput("EFFORT").setCheck("Number").appendField("mm 力度"),this.appendDummyInput().appendField(qt,"EFFORT_UNIT"),this.setPreviousStatement(!0),this.setNextStatement(!0),this.setColour(D.gripper),this.setInputsInline(!0),this.setTooltip(()=>`目标开度 ${u1}～${a1} mm`)}};bt.p_movej={init:function(){for(const c of j1())this.appendValueInput("Q"+c).setCheck("Number").appendField(c===1?"关节绝对移动 MoveJ · J1":"J"+c);this.setPreviousStatement(!0),this.setNextStatement(!0),this.setColour(D.joint),this.setInputsInline(!1)}};bt.p_sensor={init:function(){this.appendDummyInput().appendField("读取").appendField(new Pt(()=>[...j1().map(c=>["J"+c+" 角度 °","j"+c]),["夹爪开度 mm","gripper"],...["X mm","Y mm","Z mm","RX °","RY °","RZ °"].map((c,a)=>[(q1==="midi"?"末端参考点 ":"TCP ")+c,"e"+(a+1)]),["运行时间 s","time"]]),"SENSOR"),this.setOutput(!0,"Number"),this.setColour(D.sensor),this.setTooltip("在运行时读取当前数值。可插入「打印」、算式或大小比较，例如判断 J1 角度是否大于 20°。")}};bt.p_pose_value={init:function(){this.appendDummyInput().appendField("使用姿态").appendField(Se(),"POSE"),this.setOutput(!0,"Pose"),this.setColour(D.sensor),this.setTooltip("选择姿态库中的名字，或选择前面「记录当前姿态」积木的名字。把它插入「移动到姿态值」的姿态输入口。")}};bt.p_pose_offset_value={init:function(){this.appendDummyInput().appendField("姿态加偏移").appendField(Se(),"POSE");for(const c of wt)this.appendValueInput(c).setCheck("Number").appendField(c+" mm");this.setOutput(!0,"Pose"),this.setColour(D.sensor),this.setTooltip("以所选姿态为基准，在基座坐标系中加上 XYZ 偏移。例：Z 加 10 mm，末端目标向上 10 mm。将它插入「移动到姿态值」。")}};bt.p_move_value={init:function(){this.appendValueInput("POSE").setCheck("Pose").appendField("移动到姿态值"),this.appendDummyInput().appendField(new Pt([["关节运动","movej"],["直线运动","linear_pose"]]),"MODE"),this.setPreviousStatement(!0),this.setNextStatement(!0),this.setColour(D.joint),this.setTooltip("插入「使用姿态」或「姿态加偏移」。直线运动要求末端沿直线到达，关节运动允许各关节同时转向目标。")}};for(const[c,a,e,i]of[["p_pose","移动到姿态",D.joint,!1],["p_linear_pose","直线移动到姿态",D.cart,!1],["p_offset_pose","直线移动到姿态",D.cart,!0]])bt[c]={init:function(){if(this.appendEndRowInput().appendField(i?"移动到姿态并偏移":a).appendField(Se(),"POSE"),i){this.appendEndRowInput().appendField(new Pt([["直线运动","linear_pose"],["关节运动","movej"]]),"MODE").appendField("偏移 mm");for(const r of wt)this.appendValueInput(r).setCheck("Number").appendField(new x2(r,"piper-axis-label")),this.appendEndRowInput();this.setInputsInline(!0)}this.setPreviousStatement(!0),this.setNextStatement(!0),this.setColour(e),this.setTooltip(i?"选好基准姿态，填入沿基座坐标轴的偏移，例如 Z 填 10 表示向上 10 mm":"直接从下拉框选择已记录的姿态")}};const Zo={keep:[],rpy:["RX","RY","RZ"],quat:m1,tool_z:Le};class dH extends Pt{isSerializable(){return!1}constructor(a,e){super(()=>{const i=a.workspace.getVariableMap().getVariablesOfType(""),r=d=>d.toUpperCase().replace(/\s/g,"").endsWith(e+"坐标")||d.toUpperCase()===e;return[[e,"menu"],["手填数值","number"],...i.slice().sort((d,n)=>Number(r(n.getName()))-Number(r(d.getName()))).map(d=>[d.getName(),"var:"+d.getId()])]},i=>{if(i==="menu"||a.isInFlyout||!a.isEditable())return null;const r=a.getInputTargetBlock(e);return queueMicrotask(()=>{if(a.isDisposed()||a.getInputTargetBlock(e)!==r)return;const d=a.getInput(e).connection,n=i.slice(4),l=a.workspace;if(i!=="number"&&!l.getVariableMap().getVariableById(n))return;const g=Q.getGroup();g||Q.setGroup(!0);try{if((r==null?void 0:r.type)==="variables_get"&&i!=="number"){r.setFieldValue(n,"VAR");return}if(r&&!r.isShadow()&&r.dispose(!1),i==="number"){Te(a);return}const o=l.newBlock("variables_get");o.setFieldValue(n,"VAR"),o.initSvg(),o.render(),d.connect(o.outputConnection)}finally{Q.setGroup(g)}}),null})}}function Wo(c,a){for(const e of a){const i=c.appendValueInput(e).setCheck("Number");wt.includes(e)?i.appendField(new dH(c,e),"PICK_"+e):i.appendField(new x2(e,"piper-axis-label")),c.appendEndRowInput("row_"+e)}}function Jo(c,a,e){let i=a[0][1];return new Pt(a,r=>{if(i===r)return r;for(const d of e[i])c.removeInput(d),c.removeInput("row_"+d);return Wo(c,e[r]),i=r,Q.isEnabled()&&Te(c),r})}function Yo(c,a){return new Pt([["关节移动 MoveJ",c],["直线移动 MoveL",a]])}bt.p_cartesian={init:function(){this.appendEndRowInput().appendField("笛卡尔绝对移动 · 基座系"),this.appendEndRowInput().appendField("运动方式").appendField(Yo("movej_xyz","movel"),"MODE"),this.appendEndRowInput().appendField("位置 mm"),Wo(this,wt),this.appendEndRowInput().appendField("朝向").appendField(Jo(this,[["保持当前","keep"],["欧拉角 RPY °","rpy"],["四元数 XYZW","quat"],["工具 +Z 方向","tool_z"]],Zo),"ATT"),this.setPreviousStatement(!0),this.setNextStatement(!0),this.setColour(D.cart),this.setInputsInline(!0),this.setTooltip("基座系 TCP 目标。MoveJ 先求逆解再做关节运动，MoveL 让 TCP 位置沿直线移动。工具 +Z 方向不限定绕轴旋转。")}};bt.p_teach={init:function(){this.appendEndRowInput().appendField("移动到示教点").appendField(Se(),"POSE"),this.appendEndRowInput().appendField("运动方式").appendField(Yo("movej","linear_pose"),"MODE"),this.appendEndRowInput().appendField(Jo(this,[["无偏移","off"],["基座系偏移 mm","on"]],{off:[],on:wt}),"OFFSET"),this.setPreviousStatement(!0),this.setNextStatement(!0),this.setColour(D.joint),this.setInputsInline(!0),this.setTooltip("无偏移时 MoveJ 直接回到记录的关节角。偏移沿基座 XYZ 叠加，保持示教点朝向。")}};const j=c=>({shadow:{type:"math_number",fields:{NUM:c}}}),V=(c,a,e)=>({kind:"block",type:c,inputs:{...RS(c),...a},...e&&{fields:e}}),kt=c=>({kind:"label",text:c}),mo=c=>({shadow:{type:"text",fields:{TEXT:c}}}),_o={type:"lists_create_with",extraState:{itemCount:3},inputs:{ADD0:j(10),ADD1:j(20),ADD2:j(30)}},p1={shadow:{type:"p_input_list",fields:{VALUE:"[10, 20, 30]"}}},pH=()=>[kt("数字和算式"),V("math_number",void 0,{NUM:5}),V("math_arithmetic",{A:j(5),B:j(10)}),V("math_single",{NUM:j(25)}),V("math_trig",{NUM:j(30)}),V("math_round",{NUM:j(3.6)}),V("math_modulo",{DIVIDEND:j(7),DIVISOR:j(3)}),V("math_random_int",{FROM:j(1),TO:j(5)}),V("math_random_float"),kt("文字"),V("text",void 0,{TEXT:"完成"})],lH=()=>[kt("机械臂示例"),{kind:"button",text:"插入 J1 逐点巡检",callbackkey:"PIPER_LIST_INSPECTION"},kt("命名和读取"),V("p_save_list",{VALUE:{shadow:_o}}),V("p_read_list",{INDEX:j(0)}),kt("直接使用列表"),{kind:"block",..._o},V("lists_getIndex",{VALUE:p1,AT:j(0)}),V("lists_length",{VALUE:p1}),V("lists_isEmpty",{VALUE:p1}),kt("修改和整理"),V("lists_setIndex",{AT:j(0),TO:j(25)}),V("lists_repeat",{ITEM:j(10),NUM:j(3)}),V("lists_getSublist",{LIST:p1,AT1:j(0),AT2:j(1)}),V("lists_reverse",{LIST:p1}),V("lists_sort",{LIST:p1}),V("lists_split",{INPUT:mo("10,20,30"),DELIM:mo(",")})],p2=c=>({kind:"categoryToolbox",contents:[{kind:"category",name:"基础",colour:D.base,contents:[V("p_enable"),V("p_home"),V("p_zero"),V("p_speed",{VALUE:j(30)}),V("p_wait",{SECONDS:j(1)}),V("p_wait_until",{TIMEOUT:j(10)}),V("controls_if"),...c!="beginner"?[V("p_print",{VALUE:{shadow:{type:"text",fields:{TEXT:"完成"}}}})]:[],...c=="advanced"?[V("p_disable")]:[]]},{kind:"category",name:"关节控制",colour:D.joint,contents:[V("p_movej",Object.fromEntries(zo.map((a,e)=>["Q"+(e+1),j(a)]))),V("p_joint",{ANGLE:j(30)}),V("p_relative",{ANGLE:j(10)}),V("p_trajectory")]},{kind:"category",name:"笛卡尔控制",colour:D.cart,contents:[V("p_cartesian",{X:j(250),Y:j(0),Z:j(300)}),V("p_direction",{DIST:j(10)}),V("p_shift",{X:j(10),Y:j(0),Z:j(0)}),V("p_rotate",{ANGLE:j(5)}),...c==="advanced"?[V("p_rotate_quat")]:[]]},{kind:"category",name:"示教点",colour:D.joint,contents:[V("p_record"),V("p_teach")]},{kind:"category",name:"夹爪",colour:D.gripper,contents:[V("p_open"),V("p_close"),...c!="beginner"?[V("p_gripper",{WIDTH:j(Math.min(35,a1)),EFFORT:j(xe)})]:[]]},...c!="beginner"?[{kind:"category",name:"感知",colour:D.sensor,contents:[...q1==="midi"?[]:[kt("MuJoCo · RGB-D"),V("p_capture_rgbd"),V("p_obb_visible"),V("p_obb"),V("p_obb_camera")],...q1!=="midi"?[kt("课堂观察 · 先采集并判断可见，再打印"),...["width","yaw","x"].map(a=>V("p_print",{VALUE:{block:{type:"p_obb",fields:{COLOR:"blue",METRIC:a}}}})),V("p_print",{VALUE:{block:{type:"p_obb_camera",fields:{COLOR:"blue"}}}})]:[],kt("读取数值 · 插入打印或算式"),V("p_sensor")]}]:[],{kind:"category",name:"循环",colour:D.loop,contents:[V("controls_repeat_ext",{TIMES:j(2)}),V("controls_whileUntil"),...c!="beginner"?[V("controls_for",{FROM:j(1),TO:j(9),BY:j(1)})]:[]]},{kind:"category",name:"条件",colour:D.logic,contents:[...G1.map(([,,a])=>V(a)),...["logic_compare","logic_operation","logic_negate"].map(a=>V(a)),...c==="advanced"?[V("logic_boolean")]:[]]},...c==="beginner"?[{kind:"category",name:"数值",colour:D.math,contents:[V("math_number"),V("math_arithmetic")]}]:[],...c!="beginner"?[{kind:"category",name:"数学",colour:D.math,contents:pH()}]:[],...c=="advanced"?[{kind:"category",name:"变量",colour:D.variable,custom:"VARIABLE"},{kind:"category",name:"列表",colour:D.variable,contents:lH()},{kind:"category",name:"函数",colour:D.base,custom:"PIPER_FUNCTIONS"}]:[]]}),st=(c,a)=>({calc:c,args:a}),F1=c=>c==="FROM_START"?"FROM_START_ZERO":c,P1=c=>c==="FROM_START_ZERO"?"FROM_START":c;function l1(c,a){return c!=="FROM_START"?a??(c==="FROM_START_ZERO"?0:1):typeof a=="number"?a-1:a==null?0:st("-",[a,1])}function B1(c,a="VAR"){var e;return((e=c.workspace.getVariableById(c.getFieldValue(a)))==null?void 0:e.getName())||c.getFieldValue(a)}function w2(c){var r,d,n;if(!c)throw new Error("有积木输入尚未连接，请补全参数。");const a=l=>w2(c.getInputTargetBlock(l)),e=l=>c.getFieldValue(l),i=LS(c);if(i!==void 0)return i;switch(c.type){case"p_input_value":case"p_input_number":case"p_input_list":case"p_input_boolean":return AS(c);case"math_number":return Number(e("NUM"));case"text":return e("TEXT");case"logic_boolean":return e("BOOL")=="TRUE";case"variables_get":return{var:B1(c)};case"math_arithmetic":return st({ADD:"+",MINUS:"-",MULTIPLY:"*",DIVIDE:"/",POWER:"**"}[e("OP")],[a("A"),a("B")]);case"math_modulo":return st("%",[a("DIVIDEND"),a("DIVISOR")]);case"logic_compare":return st({EQ:"==",NEQ:"!=",LT:"<",LTE:"<=",GT:">",GTE:">="}[e("OP")],[a("A"),a("B")]);case"logic_operation":return st(e("OP").toLowerCase(),[a("A"),a("B")]);case"logic_negate":return st("not",[a("BOOL")]);case"math_single":case"math_trig":case"math_round":return e("OP")=="POW10"?st("**",[10,a("NUM")]):st({ROOT:"sqrt",ABS:"abs",NEG:"neg",LN:"ln",LOG10:"log10",EXP:"exp",SIN:"sin",COS:"cos",TAN:"tan",ASIN:"asin",ACOS:"acos",ATAN:"atan",ROUND:"round",ROUNDUP:"ceil",ROUNDDOWN:"floor"}[e("OP")],[a("NUM")]);case"math_random_int":return st("random",[a("FROM"),a("TO")]);case"math_random_float":return st("random_float",[]);case"p_obb_visible":case"p_obb_camera":case"p_obb":return{get:"obb",color:e("COLOR"),metric:c.type==="p_obb"?e("METRIC"):c.type==="p_obb_visible"?"visible":"camera"};case"p_sensor":{const l=e("SENSOR");return l[0]=="j"?{get:"joint",index:+l[1]}:l[0]=="e"?{get:"ee",index:+l[1]}:{get:l}}case"lists_create_with":return Array.from({length:c.itemCount_},(l,g)=>a("ADD"+g));case"lists_length":return st("length",[a("VALUE")]);case"lists_isEmpty":return st("empty",[a("VALUE")]);case"lists_getIndex":return st("list_get",[a("VALUE"),e("MODE"),F1(e("WHERE")),(r=c.getInput("AT"))!=null&&r.connection?a("AT"):1]);case"p_read_list":return st("list_get",[{var:B1(c)},"GET","FROM_START_ZERO",a("INDEX")]);case"lists_repeat":return st("list_repeat",[a("ITEM"),a("NUM")]);case"lists_reverse":return st("list_reverse",[a("LIST")]);case"lists_sort":return st("list_sort",[a("LIST"),e("TYPE"),Number(e("DIRECTION"))]);case"lists_split":return st("list_split",[a("INPUT"),a("DELIM"),e("MODE")]);case"lists_getSublist":return st("list_sublist",[a("LIST"),F1(e("WHERE1")),(d=c.getInput("AT1"))!=null&&d.connection?a("AT1"):1,F1(e("WHERE2")),(n=c.getInput("AT2"))!=null&&n.connection?a("AT2"):1]);case"procedures_callreturn":return{call:e("NAME"),args:(c.arguments_||[]).map((l,g)=>a("ARG"+g))};case"p_pose_value":case"p_pose_offset_value":{const l=e("POSE");if(l==="__none__")throw new Error("请选择姿态，或先记录一个姿态。");return{pose_ref:l,...c.type==="p_pose_offset_value"?{offset:wt.map(a)}:{}}}default:throw new Error("未支持的表达式："+c.type)}}function T2(c){var e,i;const a=[];for(;c;c=c.getNextBlock()){if(!c.isEnabled())continue;const r=c,d=o=>w2(r.getInputTargetBlock(o)),n=o=>r.getFieldValue(o),l=o=>T2(r.getInputTargetBlock(o));let g={op:"checkpoint",id:c.id};switch(c.type){case"p_capture_rgbd":g.op="capture_rgbd";break;case"p_trajectory":if(n("TRACK")==="__none__")throw new Error("请先选择要回放的关节轨迹。");g={...g,op:"trajectory",trajectory_id:n("TRACK"),times:Number(n("TIMES")),speed:Number(n("SPEED"))};break;case"p_start":continue;case"p_enable":g.op="enable";break;case"p_disable":g.op="disable";break;case"p_home":g.op="home";break;case"p_zero":g.op="zero";break;case"p_rest":g.op="rest";break;case"p_speed":g={...g,op:"speed",value:d("VALUE")};break;case"p_wait":g={...g,op:"wait",seconds:d("SECONDS")};break;case"p_wait_until":g={...g,op:"wait_until",condition:d("CONDITION"),timeout:d("TIMEOUT")};break;case"p_print":g={...g,op:"print",value:d("VALUE")};break;case"p_cartesian":{const o=n("ATT");g={...g,op:n("MODE"),xyz:wt.map(d)},o!=="keep"&&(g[o]=Zo[o].map(d));break}case"p_move_value":g={...g,op:n("MODE"),pose:d("POSE")};break;case"p_teach":case"p_pose":case"p_linear_pose":case"p_offset_pose":{const o=n("POSE");if(o==="__none__")throw new Error("请选择姿态，或先记录一个姿态。");if(c.type==="p_teach"&&n("OFFSET")==="off")g={...g,op:n("MODE"),pose:o};else if(c.type!=="p_offset_pose"&&c.type!=="p_teach")g={...g,op:c.type==="p_pose"?"movej":"linear_pose",pose:o};else{const v=wt.map(d);g=n("MODE")==="movej"?{...g,op:"movej",pose:{pose_ref:o,offset:v}}:{...g,op:"linear_pose",pose:o,offset:v}}break}case"p_joint":case"p_relative":g={...g,op:c.type=="p_joint"?"joint":"relative_joint",joint:+n("J"),angle:d("ANGLE")};break;case"p_movej":g={...g,op:"movej",q:j1().map(o=>d("Q"+o))};break;case"p_direction":{const o=n("DIR");let v=[0,0,0];v["xyz".indexOf(o[0])]=o[1]=="+"?d("DIST"):st("neg",[d("DIST")]),g={...g,op:"shift",delta:v,frame:"base"};break}case"p_shift":g={...g,op:"shift",delta:["X","Y","Z"].map(d),frame:n("FRAME")};break;case"p_xyz":case"p_pose6":case"p_pose_quat":case"p_pose_direction":g={...g,op:"movel",xyz:wt.map(d)},c.type==="p_pose6"&&(g.rpy=["RX","RY","RZ"].map(d)),c.type==="p_pose_quat"&&(g.quat=m1.map(d)),c.type==="p_pose_direction"&&(g.tool_z=Le.map(d));break;case"p_rotate":g={...g,op:"rotate",frame:n("FRAME"),axis:n("AXIS"),angle:d("ANGLE")};break;case"p_rotate_quat":g={...g,op:"rotate",frame:n("FRAME"),quat:m1.map(d)};break;case"p_open":case"p_close":g={...g,op:"gripper",width:c.type==="p_open"?a1:u1,effort:+n("FORCE")};break;case"p_gripper":g={...g,op:"gripper",width:d("WIDTH"),effort:d("EFFORT")};break;case"p_record":g={...g,op:"record",name:n("NAME")};break;case"variables_set":case"p_save_list":g={...g,op:"set",name:B1(c),value:d("VALUE")};break;case"math_change":g={...g,op:"change",name:B1(c),value:d("DELTA")};break;case"lists_getIndex":g={...g,op:"list_remove",list:d("VALUE"),where:F1(n("WHERE")),index:(e=c.getInput("AT"))!=null&&e.connection?d("AT"):1};break;case"lists_setIndex":g={...g,op:"list_set",list:d("LIST"),where:F1(n("WHERE")),mode:n("MODE"),index:(i=c.getInput("AT"))!=null&&i.connection?d("AT"):1,value:d("TO")};break;case"controls_repeat_ext":g={...g,op:"repeat",count:d("TIMES"),body:l("DO")};break;case"controls_whileUntil":g={...g,op:"while",condition:d("BOOL"),until:n("MODE")=="UNTIL",body:l("DO")};break;case"controls_for":g={...g,op:"for",name:B1(c),start:d("FROM"),end:d("TO"),step:d("BY"),body:l("DO")};break;case"controls_if":{g={...g,op:"if",condition:d("IF0"),then:l("DO0"),else:l("ELSE")};const o=g.else;let v=g;for(let T=1;c.getInput("IF"+T);T++){const m={op:"if",id:c.id,condition:d("IF"+T),then:l("DO"+T),else:o};v.else=[m],v=m}break}case"procedures_callnoreturn":g={...g,op:"call",name:n("NAME"),args:(c.arguments_||[]).map((o,v)=>d("ARG"+v))};break;default:throw new Error("不能执行积木："+c.type)}c.data==="breakpoint"&&(g.breakpoint=!0),a.push(g)}return a}class MH{constructor(a,e){x(this,"workspace");x(this,"level","beginner");x(this,"onChange",()=>{});x(this,"themes");x(this,"onListExample",()=>{});x(this,"onSelect",()=>{});x(this,"selection");x(this,"importingPoseNames",[]);x(this,"minimap");x(this,"limits",[]);x(this,"minimapPending",!1);m2=()=>{var l;return[...new Set([...e(),...this.importingPoseNames,...((l=this.workspace)==null?void 0:l.getBlocksByType("p_record",!1).map(g=>g.getFieldValue("NAME").trim()))||[]])].filter(g=>g&&g!=="__none__")},ES(m2);const i={loop_blocks:{colourPrimary:D.loop},logic_blocks:{colourPrimary:D.logic},math_blocks:{colourPrimary:D.math},variable_blocks:{colourPrimary:D.variable},procedure_blocks:{colourPrimary:D.base},list_blocks:{colourPrimary:D.variable},text_blocks:{colourPrimary:D.base}},r={family:"Inter, Noto Sans CJK SC, sans-serif",size:12,weight:"500"};this.themes={light:ya.defineTheme("piper",{name:"piper",base:fa.Classic,blockStyles:i,componentStyles:{workspaceBackgroundColour:"#fafafb",toolboxBackgroundColour:"#ffffff",toolboxForegroundColour:"#3a3d42",flyoutBackgroundColour:"#f0f1f3",flyoutForegroundColour:"#3a3d42",flyoutOpacity:1,scrollbarColour:"#c3c6cb",insertionMarkerColour:"#2f6bff",insertionMarkerOpacity:.35},fontStyle:r}),dark:ya.defineTheme("piper-dark",{name:"piper-dark",base:fa.Classic,blockStyles:i,componentStyles:{workspaceBackgroundColour:"#141518",toolboxBackgroundColour:"#17181b",toolboxForegroundColour:"#d7d9dc",flyoutBackgroundColour:"#1d1f23",flyoutForegroundColour:"#d7d9dc",flyoutOpacity:1,scrollbarColour:"#41444a",insertionMarkerColour:"#4c82ff",insertionMarkerOpacity:.45},fontStyle:r})};const d=this.themes[document.documentElement.dataset.theme=="dark"?"dark":"light"];this.workspace=Dn(a,{toolbox:p2(this.level),theme:d,renderer:"zelos",media:"./blockly-media/",grid:{spacing:24,length:2,colour:"#d6dce7",snap:!0},zoom:{controls:!0,wheel:!0,startScale:.82,maxScale:1.5,minScale:.35},trashcan:!0,move:{scrollbars:!0,drag:!0,wheel:!0},sounds:!1}),this.selection=new nH(this.workspace,a);const n=l=>{var v;if(!("type"in l)||!l.type)return l;const g=l.type==="variables_set"?["VALUE"]:l.type==="procedures_defreturn"?["RETURN"]:l.type.startsWith("procedures_call")?(((v=l.extraState)==null?void 0:v.params)??[]).map((T,m)=>"ARG"+m):[],o=Object.fromEntries(g.map(T=>[T,{shadow:{type:"p_input_value"}}]));return{...l,inputs:{...o,...l.inputs}}};this.workspace.registerToolboxCategoryCallback("VARIABLE",l=>Ea.flyoutCategory(l,!1).map(n)),this.workspace.registerButtonCallback("PIPER_LIST_INSPECTION",()=>this.onListExample()),this.workspace.registerToolboxCategoryCallback("PIPER_FUNCTIONS",l=>{const g=Un.flyoutCategory(l,!1).filter(o=>{var v;return"type"in o&&((v=o.type)==null?void 0:v.startsWith("procedures_call"))});return[kt("封装动作"),V("procedures_defnoreturn",{STACK:{block:{type:"p_wait",inputs:{SECONDS:j(1)}}}},{NAME:"暂停一下"}),kt("计算并交回结果"),{...V("procedures_defreturn",{RETURN:{shadow:{type:"math_arithmetic",inputs:{A:j(5),B:j(10)}}}},{NAME:"计算结果"}),extraState:{hasStatements:!1}},...g.length?[kt("调用已定义的函数"),...g.map(n)]:[]]}),this.minimap=document.createElement("canvas"),this.minimap.className="workspace-minimap",this.minimap.width=112,this.minimap.height=74,this.minimap.title="积木概览 · 点击定位",this.minimap.tabIndex=0,this.minimap.setAttribute("aria-label","积木迷你地图，按 Enter 整理积木"),a.append(this.minimap),this.minimap.onkeydown=l=>{l.key=="Enter"&&this.arrange()},this.workspace.addChangeListener(l=>{if(l instanceof Q.Selected){let o=l.newElementId?this.workspace.getBlockById(l.newElementId):null;for(;o!=null&&o.outputConnection&&o.getParent();)o=o.getParent();this.onSelect((o==null?void 0:o.id)??null)}if(l instanceof Q.BlockMove)for(const o of[l.oldParentId,l.newParentId]){const v=o&&this.workspace.getBlockById(o);v&&h2(v)}const g=l instanceof Q.BlockCreate?l.ids??[]:l instanceof Q.BlockChange&&(l.element==="mutation"||l.element==="field")?[l.blockId]:[];for(const o of g){const v=o&&this.workspace.getBlockById(o);v&&!v.isShadow()&&(ho(v),Te(v),h2(v))}}),this.workspace.addChangeListener(l=>{!l.isUiEvent&&!this.workspace.isDragging()&&(this.drawMinimap(),this.validateNumbers(),this.onChange())}),ne.registry.register({id:"piper_breakpoint",scopeType:ne.ScopeType.BLOCK,weight:10,displayText:"设置 / 取消断点",preconditionFn:l=>{var g;return(g=l.block)!=null&&g.previousConnection?"enabled":"hidden"},callback:l=>{const g=l.block;g.data=g.data==="breakpoint"?null:"breakpoint",g.setWarningText(g.data?"断点：运行到此处将暂停。":null,"breakpoint"),this.onChange()}}),ne.registry.register({id:"piper_from_here",scopeType:ne.ScopeType.BLOCK,weight:11,displayText:"从这里仿真运行",preconditionFn:l=>{var g;return(g=l.block)!=null&&g.previousConnection?"enabled":"hidden"},callback:l=>window.dispatchEvent(new CustomEvent("piper-run-from",{detail:l.block.id}))})}setTheme(a){this.workspace.setTheme(this.themes[a?"dark":"light"])}setGripperUnit(a){var e;if(qt!==a){qt=a;for(const i of this.workspace.getAllBlocks(!1))(e=i.getField("EFFORT_UNIT"))==null||e.setValue(a);this.workspace.updateToolbox(p2(this.level))}}setLevel(a){this.level=a,this.workspace.updateToolbox(p2(a))}setTracks(a){ve=a;for(const e of this.workspace.getBlocksByType("p_trajectory",!1))e.getField("TRACK").refresh()}insertTrajectory(a){const e=this.workspace.getTopBlocks(!1).filter(d=>d.type==="p_start"),i=e.length===1?e[0].lastConnectionInStack(!1):null;if(!i)throw new Error("请保留一个可接动作的「程序开始」。");const r=Q.getGroup();Q.setGroup(!0);try{let d=i.getSourceBlock();for(;d&&!["p_enable","p_disable"].includes(d.type);)d=d.getPreviousBlock();const n=this.appendInstructions([...(d==null?void 0:d.type)==="p_enable"?[]:[{op:"enable"}],{op:"trajectory",trajectory_id:a,times:1,speed:1}]);i.connect(n.previousConnection),this.workspace.centerOnBlock(n.id)}finally{Q.setGroup(r)}}insertListExample(){var o;const a=this.workspace.getTopBlocks(!1).filter(v=>v.type==="p_start"),e=a.length===1?a[0].lastConnectionInStack(!1):null;if(!e)throw new Error("请保留一个可接动作的「程序开始」。");const i=v=>{let T=v;for(let m=2;Ea.nameUsedWithAnyType(T,this.workspace);m++)T=v+m;return T},r=i("巡检角度"),d=i("巡检下标");let n=e.getSourceBlock();for(;n&&!["p_enable","p_disable"].includes(n.type);)n=n.getPreviousBlock();const l=[...(n==null?void 0:n.type)==="p_enable"?[]:[{op:"enable"}],{op:"set",name:r,value:[-20,0,20,0]},{op:"for",name:d,start:0,end:st("-",[st("length",[{var:r}]),1]),step:1,body:[{op:"joint",joint:1,angle:st("list_get",[{var:r},"GET","FROM_START_ZERO",{var:d}])},{op:"wait",seconds:.5}]}],g=Q.getGroup();Q.setGroup(!0);try{const v=this.appendInstructions(l);e.connect(v.previousConnection),(o=this.workspace.getToolbox())==null||o.clearSelection(),this.workspace.centerOnBlock(v.id)}finally{Q.setGroup(g)}}compile(a){const e=this.workspace.getTopBlocks(!0),i=e.filter(n=>n.type=="p_start");if(i.length!=1)throw new Error("请保留一个“程序开始”，把动作积木连接在它下方。");const r=e.filter(n=>n.type!="p_start"&&!["procedures_defnoreturn","procedures_defreturn"].includes(n.type)&&n.isEnabled());if(r.length)throw new Error("有 "+r.length+" 组积木未连接到程序开始。");const d={};for(const n of e.filter(l=>["procedures_defnoreturn","procedures_defreturn"].includes(l.type)))d[n.getFieldValue("NAME")]={args:n.arguments_||[],body:T2(n.getInputTargetBlock("STACK")),...n.type=="procedures_defreturn"?{return:w2(n.getInputTargetBlock("RETURN"))}:{}};return{...a,program:T2(i[0]),functions:d,workspace:this.serialize()}}load(a){var i,r;this.selection.clear(),this.importingPoseNames=[..._2(a.program),...Object.values(a.functions||{}).flatMap(d=>_2(d.body||[]))],Q.disable(),this.workspace.clear(),c2=a.functions||{};try{if(a.workspace)g2.workspaces.load(kS(a.workspace),this.workspace);else{let d=30;for(const[g,o]of Object.entries(a.functions||{})){const v=this.newBlock("return"in o?"procedures_defreturn":"procedures_defnoreturn",{NAME:g});(i=o.args)!=null&&i.length&&v.loadExtraState({params:o.args.map(m=>({name:m}))}),"return"in o&&this.attach(v,"RETURN",o.return);const T=this.appendInstructions(o.body);T&&v.getInput("STACK").connection.connect(T.previousConnection),de.triggerQueuedRenders(this.workspace),v.moveBy(480,d),d+=v.getHeightWidth().height+60}const n=this.newBlock("p_start",{},"program-start"),l=this.appendInstructions(a.program);l&&n.nextConnection.connect(l.previousConnection),n.moveBy(28,28)}for(const d of this.workspace.getAllBlocks(!1))ho(d),Te(d),h2(d),(r=d.getField("EFFORT_UNIT"))==null||r.setValue(qt)}finally{this.importingPoseNames=[],Q.enable(),this.resize(),this.drawMinimap(),this.validateNumbers()}const e=this.workspace.getBlocksByType("p_start",!1)[0];e&&de.finishQueuedRenders().then(()=>{if(e.isDisposed()||this.workspace.isDragging())return;const{x:d,y:n}=e.getRelativeToSurfaceXY();this.workspace.scroll(22-d*this.workspace.scale,24-n*this.workspace.scale)})}newBlock(a,e={},i){const r=this.workspace.newBlock(a,i);for(const[d,n]of Object.entries(e))r.setFieldValue(String(n),d);return r.initSvg(),r.render(),r}attach(a,e,i){var n;const r=(n=a.getInput(e))==null?void 0:n.connection;if(!r)return;if(typeof i=="number"||typeof i=="string"||typeof i=="boolean"){const l=typeof i=="number"?{type:"math_number",fields:{NUM:i}}:typeof i=="string"?{type:"text",fields:{TEXT:i}}:{type:"p_input_boolean",fields:{VALUE:i?"TRUE":"FALSE"}};r.setShadowState(l);return}const d=this.exprBlock(i);r.connect(d.outputConnection)}exprBlock(a){var o,v,T,m,u,_;if(typeof a=="number")return this.newBlock("math_number",{NUM:a});if(typeof a=="string")return this.newBlock("text",{TEXT:a});if(typeof a=="boolean")return this.newBlock("logic_boolean",{BOOL:a?"TRUE":"FALSE"});if(Array.isArray(a)){const y=this.newBlock("lists_create_with");return y.loadExtraState({itemCount:a.length}),a.forEach((p,O)=>this.attach(y,"ADD"+O,p)),y}if(a!=null&&a.var){const y=this.workspace.getVariable(a.var)||this.workspace.createVariable(a.var);return this.newBlock("variables_get",{VAR:y.getId()})}const e=SS(a);if(e)return this.newBlock(e.type,e.fields);if((a==null?void 0:a.get)==="obb"){const y=a.metric==="visible"?"p_obb_visible":a.metric==="camera"?"p_obb_camera":"p_obb";return this.newBlock(y,{COLOR:a.color,...y==="p_obb"?{METRIC:a.metric}:{}})}if(a!=null&&a.get)return this.newBlock("p_sensor",{SENSOR:a.get=="joint"?"j"+a.index:a.get=="ee"?"e"+a.index:a.get});if(a!=null&&a.call){const y=this.newBlock("procedures_callreturn");return y.loadExtraState({name:a.call,params:((o=c2[a.call])==null?void 0:o.args)||[]}),(a.args||[]).forEach((p,O)=>this.attach(y,"ARG"+O,p)),y}if(a!=null&&a.pose_ref){const y=this.newBlock(a.offset?"p_pose_offset_value":"p_pose_value",{POSE:a.pose_ref});return(v=a.offset)==null||v.forEach((p,O)=>this.attach(y,"XYZ"[O],p)),y}const i=a==null?void 0:a.calc,r=(a==null?void 0:a.args)||[];let d,n=[];const l={"+":"ADD","-":"MINUS","*":"MULTIPLY","/":"DIVIDE","**":"POWER"},g={"==":"EQ","!=":"NEQ","<":"LT","<=":"LTE",">":"GT",">=":"GTE"};if(l[i])d=this.newBlock("math_arithmetic",{OP:l[i]}),n=["A","B"];else if(g[i])d=this.newBlock("logic_compare",{OP:g[i]}),n=["A","B"];else if(["and","or"].includes(i))d=this.newBlock("logic_operation",{OP:i.toUpperCase()}),n=["A","B"];else if(i=="not")d=this.newBlock("logic_negate"),n=["BOOL"];else if(["sin","cos","tan","asin","acos","atan"].includes(i))d=this.newBlock("math_trig",{OP:i.toUpperCase()}),n=["NUM"];else if(i=="random")d=this.newBlock("math_random_int"),n=["FROM","TO"];else if(i=="random_float")d=this.newBlock("math_random_float");else if(i=="%")d=this.newBlock("math_modulo"),n=["DIVIDEND","DIVISOR"];else if(["length","empty"].includes(i))d=this.newBlock(i=="length"?"lists_length":"lists_isEmpty"),n=["VALUE"];else{if(i=="item")return d=this.newBlock("lists_getIndex",{MODE:"GET",WHERE:"FROM_START"}),this.attach(d,"VALUE",r[0]),this.attach(d,"AT",l1("FROM_START",r[1])),d;if(i=="list_get"&&((T=r[0])!=null&&T.var)&&r[1]==="GET"&&r[2]==="FROM_START_ZERO"){const y=this.workspace.getVariable(r[0].var)||this.workspace.createVariable(r[0].var);return d=this.newBlock("p_read_list",{VAR:y.getId()}),this.attach(d,"INDEX",r[3]??0),d}else{if(i=="list_get")return d=this.newBlock("lists_getIndex",{MODE:r[1],WHERE:P1(r[2])}),this.attach(d,"VALUE",r[0]),(m=d.getInput("AT"))!=null&&m.connection&&this.attach(d,"AT",l1(r[2],r[3])),d;if(i=="list_repeat")d=this.newBlock("lists_repeat"),n=["ITEM","NUM"];else if(i=="list_reverse")d=this.newBlock("lists_reverse"),n=["LIST"];else{if(i=="list_sort")return d=this.newBlock("lists_sort",{TYPE:r[1],DIRECTION:r[2]}),this.attach(d,"LIST",r[0]),d;if(i=="list_split")return d=this.newBlock("lists_split",{MODE:r[2]}),this.attach(d,"INPUT",r[0]),this.attach(d,"DELIM",r[1]),d;if(i=="list_sublist")return d=this.newBlock("lists_getSublist",{WHERE1:P1(r[1]),WHERE2:P1(r[3])}),this.attach(d,"LIST",r[0]),(u=d.getInput("AT1"))!=null&&u.connection&&this.attach(d,"AT1",l1(r[1],r[2])),(_=d.getInput("AT2"))!=null&&_.connection&&this.attach(d,"AT2",l1(r[3],r[4])),d;if(["round","ceil","floor"].includes(i))d=this.newBlock("math_round",{OP:{round:"ROUND",ceil:"ROUNDUP",floor:"ROUNDDOWN"}[i]}),n=["NUM"];else{const y={sqrt:"ROOT",abs:"ABS",neg:"NEG",ln:"LN",log10:"LOG10",exp:"EXP"}[i];if(!y)throw new Error("表达式暂不能显示为积木："+i);d=this.newBlock("math_single",{OP:y}),n=["NUM"]}}}}return n.forEach((y,p)=>this.attach(d,y,r[p]??0)),d}appendInstructions(a){var r,d,n,l,g;let e=null,i=null;for(const o of a){let v;const T=(u,_={})=>this.newBlock(u,_,o.id),m=(u,_)=>this.attach(v,u,_);switch(o.op){case"capture_rgbd":v=T("p_capture_rgbd");break;case"trajectory":v=T("p_trajectory",{TRACK:o.trajectory_id,TIMES:o.times??1,SPEED:o.speed??1});break;case"enable":case"disable":case"home":case"zero":case"rest":v=T("p_"+o.op);break;case"speed":v=T("p_speed"),m("VALUE",o.value);break;case"wait":v=T("p_wait"),m("SECONDS",o.seconds);break;case"wait_until":v=T("p_wait_until"),m("CONDITION",o.condition),m("TIMEOUT",o.timeout||10);break;case"print":v=T("p_print"),m("VALUE",o.value);break;case"joint":case"relative_joint":v=T(o.op=="joint"?"p_joint":"p_relative",{J:o.joint}),m("ANGLE",o.angle);break;case"movej":case"linear_pose":{const u=typeof o.pose=="string"?o.pose:(r=o.pose)==null?void 0:r.pose_ref,_=o.op==="linear_pose"?o.offset:void 0,y=(d=o.pose)==null?void 0:d.offset,p=y&&_?wt.map((O,w)=>st("+",[y[w],_[w]])):y??_;typeof u=="string"?p?(v=T("p_teach",{POSE:u,MODE:o.op,OFFSET:"on"}),wt.forEach((O,w)=>m(O,p[w]))):v=T("p_teach",{POSE:u,MODE:o.op}):o.pose&&typeof o.pose=="object"?(v=T("p_move_value",{MODE:o.op}),m("POSE",o.pose)):(v=T("p_movej"),o.q.forEach((O,w)=>m("Q"+(w+1),O)));break}case"shift":v=T("p_shift",{FRAME:o.frame||"base"}),o.delta.forEach((u,_)=>m("XYZ"[_],u));break;case"movej_xyz":case"movel":v=T("p_cartesian",{MODE:o.op,ATT:o.quat?"quat":o.tool_z?"tool_z":o.rpy?"rpy":"keep"}),wt.forEach((u,_)=>m(u,o.xyz[_])),o.quat&&m1.forEach((u,_)=>m(u,o.quat[_])),o.tool_z&&Le.forEach((u,_)=>m(u,o.tool_z[_])),o.rpy&&["RX","RY","RZ"].forEach((u,_)=>m(u,o.rpy[_]));break;case"rotate":o.quat?(v=T("p_rotate_quat",{FRAME:o.frame||"base"}),m1.forEach((u,_)=>m(u,o.quat[_]))):(v=T("p_rotate",{FRAME:o.frame||"base",AXIS:o.axis||"z"}),m("ANGLE",o.angle));break;case"gripper":v=T("p_gripper"),m("WIDTH",o.width),m("EFFORT",o.effort??xe);break;case"record":v=T("p_record",{NAME:o.name});break;case"set":case"change":{const u=this.workspace.getVariable(o.name)||this.workspace.createVariable(o.name);v=T(o.op==="change"?"math_change":Array.isArray(o.value)?"p_save_list":"variables_set",{VAR:u.getId()}),m(o.op==="set"?"VALUE":"DELTA",o.value);break}case"repeat":v=T("controls_repeat_ext"),m("TIMES",o.count);break;case"for":{const u=this.workspace.getVariable(o.name)||this.workspace.createVariable(o.name);v=T("controls_for",{VAR:u.getId()}),m("FROM",o.start),m("TO",o.end),m("BY",o.step);break}case"while":v=T("controls_whileUntil",{MODE:o.until?"UNTIL":"WHILE"}),m("BOOL",o.condition);break;case"if":v=T("controls_if"),v.loadExtraState({hasElse:!0}),m("IF0",o.condition);for(const[u,_]of[["DO0",o.then],["ELSE",o.else]]){const y=this.appendInstructions(_||[]);y&&v.getInput(u).connection.connect(y.previousConnection)}break;case"call":v=T("procedures_callnoreturn"),v.loadExtraState({name:o.name,params:((n=c2[o.name])==null?void 0:n.args)||[]}),(o.args||[]).forEach((u,_)=>m("ARG"+_,u));break;case"list_remove":{const u=o.where||"FROM_START";v=T("lists_getIndex",{MODE:"REMOVE",WHERE:P1(u)}),m("VALUE",o.list),(l=v.getInput("AT"))!=null&&l.connection&&m("AT",l1(u,o.index));break}case"list_set":{const u=o.where||"FROM_START";v=T("lists_setIndex",{MODE:o.mode||"SET",WHERE:P1(u)}),m("LIST",o.list||{var:o.name}),m("TO",o.value),(g=v.getInput("AT"))!=null&&g.connection&&m("AT",l1(u,o.index));break}default:throw new Error("导入指令不支持："+o.op)}if(o.body){const u=this.appendInstructions(o.body);u&&v.getInput("DO").connection.connect(u.previousConnection)}o.breakpoint&&(v.data="breakpoint",v.setWarningText("断点")),e||(e=v),i&&i.nextConnection.connect(v.previousConnection),i=v}return e}highlight(a){this.workspace.highlightBlock(a)}error(a,e){const i=this.workspace.getBlockById(a);i==null||i.setWarningText(e,"runtime"),this.highlight(a),i&&this.workspace.centerOnBlock(a)}resize(){Fn(this.workspace)}serialize(){return{...g2.workspaces.save(this.workspace),listIndexBase:0}}undo(a=!1){this.workspace.undo(a)}arrange(){this.workspace.cleanUp()}search(a){const e=this.workspace.getAllBlocks(!1).filter(i=>i.toString().includes(a));return e[0]&&(this.workspace.centerOnBlock(e[0].id),this.highlight(e[0].id)),e.length}validateNumbers(){var a;for(const e of this.workspace.getAllBlocks(!1)){let i=null;if(e.type==="p_gripper"){const r=e.getInputTargetBlock("WIDTH");if((r==null?void 0:r.type)==="math_number"){const d=Number(r.getFieldValue("NUM"));(d<u1||d>a1)&&(i=`夹爪开度 ${u1}～${a1} mm`)}}if(["p_gripper","p_open","p_close"].includes(e.type)){const r=e.type==="p_gripper"?e.getInputTargetBlock("EFFORT"):null,d=e.type!=="p_gripper"?Number(e.getFieldValue("FORCE")):(r==null?void 0:r.type)==="math_number"?Number(r.getFieldValue("NUM")):NaN;(d<0||d>v1)&&(i=[i,`夹爪力度 0～${v1} ${qt}`].filter(Boolean).join(`
`))}if(this.limits.length&&["p_joint","p_movej"].includes(e.type)){const r=e.type==="p_joint",d=r?[Number(e.getFieldValue("J"))]:j1();for(const n of d){const l=e.getInputTargetBlock(r?"ANGLE":"Q"+n);if((l==null?void 0:l.type)!=="math_number")continue;const g=Number(l.getFieldValue("NUM")),[o,v]=this.limits[n-1];(g<o||g>v)&&(i=`J${n} 范围 ${o.toFixed(1)}°～${v.toFixed(1)}°。`)}}e.setWarningText(i,"input-limit"),(a=e.getSvgRoot())==null||a.classList.toggle("piper-invalid",!!i)}}drawMinimap(){this.minimapPending||(this.minimapPending=!0,de.finishQueuedRenders().then(()=>{this.minimapPending=!1,this.paintMinimap()}))}paintMinimap(){var m;const a=this.minimap,e=a.getContext("2d");a.style.background="var(--surface, #fff)",a.style.opacity="1",a.style.left=(((m=this.workspace.getToolbox())==null?void 0:m.getWidth())??0)+10+"px",e.clearRect(0,0,112,74),a.onclick=null;const i=[],r=this.workspace.getTopBlocks(!1);for(;r.length;){const u=r.pop();if(!u.isInsertionMarker())if(i.push(u),u.isCollapsed()){const _=u.getNextBlock();_&&r.push(_)}else r.push(...u.getChildren(!1))}const d=i.map(u=>({b:u,p:u.getRelativeToSurfaceXY(),w:u.width,h:u.height})).filter(u=>u.w>0&&u.h>0);if(!d.length)return;const n=Math.min(...d.map(u=>u.p.x)),l=Math.min(...d.map(u=>u.p.y)),g=Math.max(...d.map(u=>u.p.x+u.w))-n,o=Math.max(...d.map(u=>u.p.y+u.h))-l,v=Math.min(102/g,64/o),T=d.map(({b:u,p:_,w:y,h:p})=>{var H;const O=(112-g*v)/2+(_.x-n)*v,w=(74-o*v)/2+(_.y-l)*v;e.fillStyle=u.getColour();const R=Math.max(1,y*v),L=Math.max(1,p*v),P=(H=u.getSvgRoot().querySelector(":scope > path.blocklyPath"))==null?void 0:H.getAttribute("d");if(P){e.save(),e.translate(O,w),e.scale(v,v);const C=new Path2D(P);e.fill(C),e.strokeStyle=u.getColour(),e.lineWidth=.65/v,e.stroke(C),e.restore()}else e.fillRect(O,w,R,L);return{x:O,y:w,rw:R,rh:L,b:u}});a.onclick=u=>{const _=p=>Math.hypot(p.x-u.offsetX,p.y-u.offsetY),y=T.slice().reverse().find(p=>u.offsetX>=p.x&&u.offsetX<=p.x+p.rw&&u.offsetY>=p.y&&u.offsetY<=p.y+p.rh)??T.reduce((p,O)=>_(p)<_(O)?p:O);this.workspace.centerOnBlock(y.b.id),this.highlight(y.b.id)}}}class gH{constructor(a){x(this,"id",null);x(this,"seq",0);x(this,"intent",null);x(this,"pending",null);x(this,"inFlight",null);x(this,"dragging",!1);x(this,"releasedGesture",null);x(this,"timer");x(this,"timeout");x(this,"lastSent",-1/0);x(this,"gestureChanged",!1);x(this,"continuationStep",0);x(this,"submittedPose",null);x(this,"onChange",()=>{});x(this,"onTimeout",()=>{});x(this,"onSequence",a=>{});x(this,"canTransmit",()=>!0);this.transmit=a}begin(a,e=0,i){this.clear(),this.id=a,this.seq=e,i&&(this.submittedPose={type:"target_update",xyz:[...i.xyz],quat:[...i.quat]},this.continuationStep=i.continuation_step??0)}clear(){clearTimeout(this.timer),clearTimeout(this.timeout),this.timer=void 0,this.timeout=void 0,this.pending=null,this.inFlight=null,this.intent=null,this.submittedPose=null,this.id=null,this.seq=0,this.dragging=!1,this.gestureChanged=!1,this.releasedGesture=null,this.lastSent=-1/0,this.continuationStep=0}get waiting(){return this.pending!==null||this.inFlight!==null}setDragging(a){if(a!==this.dragging){if(a){this.dragging=!0,this.gestureChanged=!1,this.releasedGesture=null;return}this.dragging=!1,this.gestureChanged&&this.intent&&this.id&&(this.intent={...this.intent,seq:++this.seq,phase:"release"},this.pending=this.intent,this.releasedGesture={id:this.id,seq:this.seq},this.onSequence(this.seq),this.flush(!0),this.onChange()),this.gestureChanged=!1}}pose(a,e){this.offer("target_update",{xyz:[...a],quat:[...e]})}joints(a){this.offer("target_joints",{q:[...a]})}elbow(a){this.offer("target_elbow",{angle:a})}commitDragJoints(a){this.id&&(this.restore(a),this.releasedGesture={id:this.id,seq:this.seq})}restore(a){this.intent=null,this.submittedPose=null,this.joints(a),this.flush(!0)}samePose(a,e){if(!a||a.type!==e.type)return!1;if(a.type==="target_elbow")return Math.abs(a.angle-e.angle)<1e-7;if(a.type==="target_joints")return a.q.every((n,l)=>Math.abs(n-e.q[l])<1e-7);const i=Math.hypot(...a.quat),r=Math.hypot(...e.quat),d=Math.abs(a.quat.reduce((n,l,g)=>n+l*e.quat[g],0)/(i*r));return a.xyz.every((n,l)=>Math.abs(n-e.xyz[l])<1e-6)&&1-d<1e-12}offer(a,e){if(!this.id)return;const i={type:a,...e};this.samePose(this.intent||this.submittedPose,i)||(this.releasedGesture=null,this.gestureChanged=this.gestureChanged||this.dragging,this.intent={type:a,target_id:this.id,seq:++this.seq,phase:this.dragging?"drag":"release",...e},this.pending=this.intent,this.onSequence(this.seq),this.flush(),this.onChange())}flush(a=!1){if(!this.id||!this.pending)return;const e=a?0:Math.max(0,16-(performance.now()-this.lastSent));if(e>0||!this.canTransmit()){clearTimeout(this.timer),this.timer=window.setTimeout(()=>this.flush(a),Math.max(8,e));return}clearTimeout(this.timer),this.timer=void 0;const i=this.pending;this.pending=null,this.inFlight=i.seq,this.lastSent=performance.now(),this.submittedPose=i,this.transmit(i),this.watchResult(i.seq)}watchResult(a){clearTimeout(this.timeout),this.timeout=window.setTimeout(()=>{this.inFlight===a&&(this.inFlight=null,this.onTimeout(),this.flush(!0),this.onChange())},1500)}receive(a){if(a.id!==this.id)return;const e=a.continuation_step??0;this.seq=Math.max(this.seq,a.seq),this.inFlight!==null&&a.solved_seq>=this.inFlight?(this.inFlight=null,clearTimeout(this.timeout)):this.inFlight!==null&&e>this.continuationStep&&a.status==="solving"&&this.watchResult(this.inFlight),this.continuationStep=Math.max(this.continuationStep,e),this.onChange()}reject(a){(a===void 0||this.inFlight===a)&&(this.inFlight=null,clearTimeout(this.timeout),this.onChange())}}const To=new Map,et=c=>{let a=To.get(c);return a||(a=document.querySelector(c),To.set(c,a)),a},Xt=(c,a)=>{const e=et(c);e.textContent!==a&&(e.textContent=a)},Ft=(c,a)=>{const e=et(c);e.disabled!==a&&(e.disabled=a)};class vH{constructor(){x(this,"onToggle",()=>{});x(this,"onReset",()=>{});x(this,"onRecover",()=>{});x(this,"onPlan",()=>{});x(this,"onRehearse",()=>{});x(this,"onExecute",()=>{});x(this,"onAdd",()=>{});x(this,"onPose",a=>{});x(this,"onJoint",(a,e)=>{});x(this,"onSelectJoint",a=>{});x(this,"focused",!1);x(this,"poseInputs",[]);x(this,"poseUnits",[]);document.querySelector(".viewer-pane .pane-header h2").insertAdjacentHTML("afterend",'<button id="teach-toggle" class="teaching-toggle" aria-pressed="false" title="编辑末端和关节姿态"><i data-lucide="hand"></i>交互示教</button>'),document.querySelector(".viewer-pane .stage-wrap").insertAdjacentHTML("afterend",`
      <section id="teaching-panel" class="teaching-panel hidden" aria-label="交互示教目标">
        <div class="teaching-status-row"><span id="target-status" role="status">正在建立目标</span><small id="target-source">虚拟目标</small><span class="top-spacer"></span><small id="target-latency"></small><button id="target-recover" class="hidden" title="用最近通过校验的关节姿态恢复虚拟手柄">找回手柄</button><button id="target-reset" title="重新以当前姿态为起点和目标"><i data-lucide="rotate-ccw"></i>重置</button></div>
        <div class="target-pose-inputs">${["X","Y","Z","RX","RY","RZ"].map((i,r)=>`<label>${i}<span><input data-target-axis="${r}" aria-label="目标 ${i}" type="number" step="${r<3?"1":".5"}"><small data-target-unit="${r}">${r<3?"mm":"°"}</small></span></label>`).join("")}</div>
        <div class="target-joint-row"><label for="target-joint-index">关节</label><select id="target-joint-index" aria-label="选择目标关节">${[1,2,3,4,5,6].map(i=>`<option value="${i}">J${i}</option>`).join("")}</select><input id="target-joint-slider" type="range" step=".1" aria-label="目标关节角度"><input id="target-joint-value" type="number" step=".1" aria-label="目标关节角度数值"><small id="target-joint-unit">°</small><small class="target-joint-hint">可直接拖关节环</small></div>
        <div class="target-plan-actions"><select id="target-path-kind" aria-label="目标轨迹类型"><option value="joint">关节路径</option><option value="linear">笛卡尔直线</option></select><button id="target-plan" class="primary hidden"><i data-lucide="route"></i>规划并预演</button><button id="target-rehearse" title="重新播放并核验当前缓存轨迹"><i data-lucide="rotate-ccw"></i>重播</button><button id="target-execute" class="orange hidden"><i data-lucide="play"></i><span>执行真机</span></button><button id="target-add-block" title="将当前有效目标加入积木程序"><i data-lucide="list-plus"></i>加入程序</button></div>
        <p id="target-plan-info" class="target-plan-info">拖动箭头或圆环设置目标，再规划轨迹。目标编辑不会驱动真机。</p>
      </section>`),document.querySelector(".gizmo-switch").insertAdjacentHTML("afterend",'<select id="gizmo-space" aria-label="拖动坐标系"><option value="world">基座坐标</option><option value="local">工具坐标</option></select>'),et("#teach-toggle").onclick=()=>this.onToggle(),et("#target-reset").onclick=()=>this.onReset(),et("#target-recover").onclick=()=>this.onRecover(),et("#target-plan").onclick=()=>this.onPlan(),et("#target-rehearse").onclick=()=>this.onRehearse(),et("#target-execute").onclick=()=>this.onExecute(),et("#target-add-block").onclick=()=>this.onAdd(),this.poseInputs=Array.from(document.querySelectorAll("[data-target-axis]")),this.poseUnits=Array.from(document.querySelectorAll("[data-target-unit]")),this.poseInputs.forEach(i=>{i.onfocus=()=>{this.focused=!0},i.onblur=()=>{this.focused=!1},i.onchange=()=>this.commitPose(),i.onkeydown=r=>{r.key==="Enter"&&(r.preventDefault(),this.commitPose(),i.blur())}}),et("#target-joint-index").onchange=()=>this.onSelectJoint(Number(et("#target-joint-index").value));const e=i=>this.onJoint(Number(et("#target-joint-index").value),Number(i.value));et("#target-joint-slider").oninput=i=>e(i.target),et("#target-joint-value").onchange=i=>e(i.target)}configureJoints(a){et("#target-joint-index").innerHTML=Array.from({length:a},(e,i)=>`<option value="${i+1}">J${i+1}</option>`).join("")}commitPose(){const a=this.poseInputs.map(e=>Number(e.value));a.every(Number.isFinite)&&this.onPose(a)}setJoint(a){et("#target-joint-index").value=String(a)}get kind(){return et("#target-path-kind").value}update(a,e,i,r,d,n,l,g,o=!1){var L,P,H,C;et("#teaching-panel").classList.toggle("hidden",!a),et("#teach-toggle").setAttribute("aria-pressed",String(!!a)),et("#teach-toggle").classList.toggle("active",!!a),Ft("#teach-toggle",!r);const v=r&&!(i!=null&&i.estop)&&!((L=i==null?void 0:i.vision)!=null&&L.collision)&&!["running","paused"].includes((i==null?void 0:i.run.status)||"");for(const A of["#gizmo-all","#target-reset"])Ft(A,!v);Ft("#gizmo-translate",!v||o);const T=et("#target-recover");if(T.classList.toggle("hidden",!a||a.status==="valid"&&!d),T.disabled!==(!v||o)&&(T.disabled=!v||o),!a)return;const m=a.status==="valid"&&a.solved_seq===a.seq&&a.solution_seq===a.seq&&!d&&!o,u=(((P=a.boundary_axes)==null?void 0:P.length)??0)>0,_=o?"editing":d?"solving":a.status;Xt("#target-status",_==="editing"?"拖动目标中…":_==="solving"?"正在求解目标":_==="valid"?"目标可达":`目标未通过 · ${a.reason||"请缩小移动或调整朝向"}`),et("#target-status").dataset.status!==_&&(et("#target-status").dataset.status=_),Xt("#target-source",`起点：${a.source==="real"?"真机反馈":"仿真当前姿态"}`),Xt("#target-latency",a.solve_ms===void 0?"":`IK ${a.solve_ms.toFixed(1)} ms`),n&&!this.focused&&this.poseInputs.forEach((A,q)=>{const X=n[q].toFixed(q<3?1:l==="rad"?3:1);A.value!==X&&(A.value=X)}),this.poseUnits.forEach((A,q)=>{const X=q<3?"mm":l==="rad"?"rad":"°";A.textContent!==X&&(A.textContent=X)}),this.poseInputs.forEach(A=>{A.disabled!==!v&&(A.disabled=!v)});const y=Number(et("#target-joint-index").value)-1,p=l==="rad"?Math.PI/180:1;for(const A of["#target-joint-slider","#target-joint-value"]){const q=et(A);Ft(A,!v);const X=String((((H=g[y])==null?void 0:H[0])??-180)*p),it=String((((C=g[y])==null?void 0:C[1])??180)*p),ot=l==="rad"?".001":".1",mt=(a.q[y]*p).toFixed(l==="rad"?3:1);q.min!==X&&(q.min=X),q.max!==it&&(q.max=it),q.step!==ot&&(q.step=ot),document.activeElement!==q&&q.value!==mt&&(q.value=mt)}Xt("#target-joint-unit",l==="rad"?"rad":"°");const O=!!i&&["running","paused"].includes(i.run.status),w=!!e&&e.target_id===a.id&&e.seq===a.seq&&e.status!=="invalid",R=a.source==="real";et("#target-plan").classList.toggle("hidden",!R),Ft("#target-plan",!R||!v||!m||u||O),Ft("#target-rehearse",!v||!w||(e==null?void 0:e.status)==="rehearsing"||O),Ft("#target-path-kind",!v),et("#target-execute").classList.toggle("hidden",!R),Ft("#target-execute",!R||!v||!m||u||O||!w||(e==null?void 0:e.status)!=="rehearsed"||!(i!=null&&i.motion_allowed)),Ft("#target-add-block",!v||!m||O),w&&e.purpose==="return_zero"&&R?Xt("#target-plan-info","归零目标（°） "+e.goal.q.map(A=>A.toFixed(2)).join(" / ")+(e.status==="rehearsed"?" · 预演通过，可确认执行真机。":e.status==="rehearsing"?" · 正在预演。":" · 已规划。")):w?Xt("#target-plan-info",e.status==="rehearsing"?`正在完整预演 ${e.duration.toFixed(2)} s 轨迹；当前反馈不变。`:e.status==="rehearsed"?`已完整预演 · ${e.duration.toFixed(2)} s · 执行沿用此计划。${R&&!(i!=null&&i.motion_allowed)?"当前仅开放只读反馈。":""}`:`轨迹已规划 · ${e.duration.toFixed(2)} s${R?" · 预演通过后可执行。":""}`):u?Xt("#target-plan-info",a.boundary_axes.map(A=>"J"+A).join("、")+" 仍在关节限位的余量带内。可继续向内拖动，进入软件限位范围后即可规划。"):Xt("#target-plan-info",_==="invalid"?"可拖回范围内，或点“找回手柄”回到最近可达姿态。":i!=null&&i.vision?"MuJoCo 跟随网页拖动目标。碰撞时停止。":R?"执行真机前先规划并预演。":"可将当前姿态加入积木程序，再从顶部运行。")}}class uH{constructor(a){x(this,"root");x(this,"snapshot");x(this,"view","teaching");x(this,"revision",0);x(this,"refreshTimer");x(this,"pollTimer");x(this,"active");x(this,"rows",new Map);x(this,"pending",!1);x(this,"selected",null);this.hooks=a}get(a){return this.root.querySelector("#"+a)}leave(){this.revision++,clearTimeout(this.refreshTimer),clearTimeout(this.pollTimer),this.snapshot=void 0,this.root=void 0,this.active=void 0,this.rows.clear()}mount(a){a.innerHTML=`
      <section class="python-panel">
        <div class="panel-heading"><h3>Python 程序</h3><button id="refresh-python">更新代码</button></div>
        <div class="python-views" role="group" aria-label="代码视图">
          <button data-view="teaching">教学</button>
          ${this.hooks.robot==="midi"?"":'<button data-view="sdk">SDK</button><button data-view="full">完整</button>'}
        </div>
        <div class="button-row">
          <button class="primary" id="run-python" disabled>运行</button>
          <button id="copy-python" disabled>复制</button>
          <button id="download-python" disabled>下载 .py</button>
        </div>
        <p class="panel-caption" id="python-hint"></p>
        <button id="download-python-package" class="full" hidden>下载教学包</button>
        <pre class="code-preview" id="python-code" aria-label="Python 源代码"></pre>
        <pre class="code-preview" id="python-output" role="status" hidden></pre>
      </section>`,this.root=a.querySelector(".python-panel");for(const e of this.root.querySelectorAll("[data-view]"))e.onclick=()=>{this.view=e.dataset.view,this.refresh()};this.get("refresh-python").onclick=()=>void this.refresh(),this.get("run-python").onclick=()=>void this.start(),this.get("download-python").onclick=()=>{const e=this.snapshot;e&&this.hooks.download(e.filename,e.source,"text/x-python")},this.get("download-python-package").onclick=async()=>{const e=this.snapshot;if(!(!e||e.view!=="teaching"))try{const i=await this.hooks.api("/api/python/teaching-package","POST",{project:e.project,digest:e.digest,view:e.view}),r=URL.createObjectURL(await i.blob()),d=document.createElement("a");d.href=r,d.download=e.filename.replace(/\.py$/,".zip"),d.click(),setTimeout(()=>URL.revokeObjectURL(r),1e3)}catch(i){this.hooks.notify(String(i),"error")}},this.get("copy-python").onclick=async()=>{if(this.snapshot)try{await navigator.clipboard.writeText(this.snapshot.source),this.hooks.notify("已复制当前 Python 文件。")}catch{this.hooks.notify("复制失败，请下载文件。","error")}},this.get("python-code").onclick=e=>{const i=e.target.closest("[data-block]");i!=null&&i.dataset.block&&(this.hooks.locate(i.dataset.block),this.select(i.dataset.block))},this.refresh()}changed(){this.root&&(this.invalidate(),clearTimeout(this.refreshTimer),this.refreshTimer=window.setTimeout(()=>void this.refresh(),220))}invalidate(){this.revision++,this.snapshot=void 0,this.rows.clear(),this.active=void 0,this.get("python-code").textContent="正在生成代码…",this.get("download-python-package").hidden=!0,this.get("copy-python").disabled=!0,this.get("download-python").disabled=!0,this.update()}async refresh(){if(!this.root)return;clearTimeout(this.refreshTimer),this.invalidate();const a=this.revision,e=this.view;for(const i of this.root.querySelectorAll("[data-view]"))i.setAttribute("aria-pressed",String(i.getAttribute("data-view")===e));try{const i=this.hooks.project(),r=await(await this.hooks.api("/api/python/source","POST",{project:i,view:e})).json();if(a!==this.revision)return;this.snapshot={...r,view:e,project:i},this.draw(this.snapshot);const d=this.get("download-python-package");d.hidden=e!=="teaching",d.textContent=r.source.includes("arm.play_trajectory(")?"下载教学包（含引用轨迹）":"下载教学包（含运行库）",this.get("copy-python").disabled=!1,this.get("download-python").disabled=!1,this.update()}catch(i){a===this.revision&&(this.get("python-code").textContent=String(i))}}draw(a){const e=this.get("python-code"),i=document.createDocumentFragment(),r=a.source.split(`
`);r.forEach((d,n)=>{const l=document.createElement("span");l.dataset.line=String(n+1),l.textContent=d+(n===r.length-1?"":`
`);const g=a.lines[n+1];g&&(this.rows.set(g,l),l.dataset.block=g,l.title="点击定位积木"),i.append(l)}),e.replaceChildren(i),e.scrollTop=e.scrollLeft=0,this.showLine(this.selected)}select(a){this.selected=a,this.showLine(a)}showLine(a){var i;const e=a?this.rows.get(a):void 0;if(e!==this.active&&((i=this.active)==null||i.classList.remove("current-line"),this.active=e,e)){e.classList.add("current-line");const r=this.get("python-code"),d=e.offsetTop;(d<r.scrollTop||d+e.offsetHeight>r.scrollTop+r.clientHeight)&&(r.scrollTop=d-r.clientHeight/3)}}update(){var g,o,v,T,m,u;if(!this.root)return;const a=this.hooks.state(),e=["running","paused"].includes(a==null?void 0:a.run.status),i=this.get("run-python"),r=(a==null?void 0:a.mode)==="real"?"真机":a!=null&&a.vision?"MuJoCo":"仿真",d=(o=(g=this.hooks).browserSimulation)!=null&&o.call(g)?"运行积木":r+"运行";i.textContent!==d&&(i.textContent=d),i.disabled=!this.snapshot||!a||!this.hooks.owner()||e||this.pending||a.estop||a.mode==="observe"||a.mode==="real"&&!a.motion_allowed,e&&this.showLine(a==null?void 0:a.run.block);const n=this.get("python-hint"),l=(T=(v=this.hooks).browserSimulation)!=null&&T.call(v)?"Python 可复制或下载，仿真执行对应积木。":(m=this.snapshot)!=null&&m.source.includes("arm.read_obb(")||(u=this.snapshot)!=null&&u.source.includes("arm.capture_rgbd(")?"视觉积木需在网页打开原生 MuJoCo 工位后运行。":this.view==="teaching"?"单文件在项目根目录预演，教学包可解压后独立预演。":this.view==="sdk"?"显示机型 SDK 调用。下载后在项目根目录用 --preview 预演。":"含运动学、驱动及工位配置。下载后可用 --preview 预演。";n.textContent!==l&&(n.textContent=l)}output(a){if(!this.root)return;const e=this.get("python-output");e.hidden=!1,e.textContent=a,e.scrollTop=e.scrollHeight}async start(){var d,n,l,g,o;const a=this.snapshot;if(!a||this.pending)return;const e=(d=this.hooks.state())==null?void 0:d.mode;if((l=(n=this.hooks).browserSimulation)!=null&&l.call(n)){this.hooks.beforeRun(),(o=(g=this.hooks).simulate)==null||o.call(g,a.project);return}const i={project:a.project,view:a.view,digest:a.digest,mode:e},r=async v=>{var m;if(a!==this.snapshot||e!==((m=this.hooks.state())==null?void 0:m.mode)){this.hooks.notify("工程或工位已变化，请重新运行。","error");return}this.pending=!0,this.update();const T=this.root;try{this.hooks.beforeRun(),this.output("正在准备…");const u=await(await this.hooks.api("/api/python/run","POST",{...i,confirmed:e==="real",unlock_code:v})).json();T===this.root&&this.poll(u.id)}catch(u){this.output(String(u)),this.hooks.notify(String(u),"error")}finally{this.pending=!1,this.update()}};if(e!=="real")return r();this.pending=!0,this.update();try{const v=await(await this.hooks.api("/api/python/preview","POST",i)).json();a===this.snapshot&&this.hooks.confirm(v,T=>void r(T))}catch(v){this.output(String(v))}finally{this.pending=!1,this.update()}}async poll(a){clearTimeout(this.pollTimer);const e=this.root;try{const i=await(await this.hooks.api("/api/python/run/"+a)).json();if(e!==this.root)return;const r=i.status==="running";this.output([i.output,r?"运行中…":i.returncode===0?"运行完成":"运行中止，请查看日志。"].filter(Boolean).join(`
`)),r&&(this.pollTimer=window.setTimeout(()=>void this.poll(a),250))}catch(i){e===this.root&&this.output(String(i))}}}const N1="/api/joint-trajectories",yo={joint_feedback:"真机",simulated_joints:"仿真",mujoco_joint_feedback:"仿真"};class mH{constructor(a){x(this,"root");x(this,"files",[]);x(this,"selected","");x(this,"requestedRevision",-1);x(this,"request",0);x(this,"pending",!1);this.hooks=a}mount(a){this.root=a,a.innerHTML=`
   <div class="panel-heading"><h3>关节轨迹</h3><button type="button" id="joint-trajectory-record" role="switch" aria-checked="false" disabled>录制关节</button></div>
   <p class="panel-caption" id="joint-trajectory-status" aria-live="polite"></p>
   <div class="button-row joint-trajectory-actions">
    <select id="joint-trajectory-files" aria-label="选择关节轨迹文件"><option value="">选择轨迹文件</option></select>
    <button type="button" id="joint-trajectory-play" disabled>真机回放</button>
    <button type="button" id="joint-trajectory-insert" disabled>加入程序</button>
    <button type="button" id="joint-trajectory-delete" title="删除选中的轨迹文件" disabled>删除</button>
   </div>
   <p class="panel-caption" id="joint-trajectory-detail"></p>`;const e=this.element("files");e.onchange=()=>{this.selected=e.value,this.update()},this.element("record").onclick=()=>void this.toggle(),this.element("play").onclick=()=>{const i=this.files.find(r=>r.id===this.selected);i&&this.hooks.confirmReplay(i)},this.element("insert").onclick=()=>{this.selected&&this.hooks.insert(this.selected)},this.element("delete").onclick=()=>{const i=this.files.find(r=>r.id===this.selected);i&&this.hooks.confirmDelete(i)},this.showFiles(),this.update()}element(a){return this.root.querySelector("#joint-trajectory-"+a)}showFiles(){const a=this.element("files"),e=this.files.map(i=>{const r=new Option(i.name,i.id);return r.classList.toggle("measured-track",i.source==="joint_feedback"),r});a.replaceChildren(new Option("选择轨迹文件",""),...e),a.value=this.selected}async reload(){var e;if(!this.hooks.owner())return;const a=++this.request;try{const i=await(await this.hooks.api(N1)).json();if(a!==this.request||!this.hooks.owner())return;this.files=i,this.hooks.setTracks(i),(e=this.root)!=null&&e.isConnected&&(this.showFiles(),this.update())}catch(i){a===this.request&&this.hooks.notify(String(i),"error")}}update(){var R,L,P,H,C;const a=this.hooks.state(),e=a==null?void 0:a.joint_trajectory,i=this.hooks.owner();if(i||(this.requestedRevision=-1),i&&e&&this.requestedRevision!==e.revision&&(this.requestedRevision=e.revision,this.reload()),!((R=this.root)!=null&&R.isConnected))return;const r=!!(e!=null&&e.recording),d=["running","paused"].includes(a==null?void 0:a.run.status),n=this.element("record"),l=(a==null?void 0:a.mode)==="sim",o=(l?!!((L=a==null?void 0:a.sim)!=null&&L.connected)&&!a.sim.error:!!((P=a==null?void 0:a.real)!=null&&P.connected))&&!(a!=null&&a.estop)&&((H=a==null?void 0:a.target_plan)==null?void 0:H.status)!=="rehearsing"&&!d,v=l?"仿真":"真机";n.setAttribute("aria-checked",String(r)),n.textContent=r?"停止并保存":e!=null&&e.unsaved?"重试保存":"录制关节",n.disabled=!i||this.pending||!e||!!e.saving||!(r||e.unsaved)&&!o;const T=this.files.find(A=>A.id===this.selected),m=this.element("play");m.textContent=l?"仿真回放":"真机回放",m.disabled=!i||!T||!o||r||this.pending||!!(e!=null&&e.saving)||!l&&(T.source!=="joint_feedback"||!(a!=null&&a.motion_allowed)||a.mode!=="real");const u=this.element("files");u.disabled=!i||!this.files.length,u.classList.toggle("measured-track",(T==null?void 0:T.source)==="joint_feedback");const _=this.element("status"),y=e!=null&&e.saving?"正在保存…":r?`录制中 · ${e.source?yo[e.source]:v} · ${e.sample_count} 点 · ${e.sample_hz.toFixed(1)} Hz`:e!=null&&e.unsaved?"保存失败，录制内容仍保留。":l?"拖动末端手柄或调整关节即可记录示教目标。":(C=a==null?void 0:a.real)!=null&&C.connected?"目标 100 Hz，按真实关节反馈到达速率记录。":"连接真机后即可记录关节反馈。";_.textContent!==y&&(_.textContent=y);const p=this.element("detail"),O=d&&(T==null?void 0:T.id)===(a==null?void 0:a.run.trajectory_id);this.element("delete").disabled=!i||!T||this.pending||O;const w=T?`${yo[T.source]} · ${T.sample_count} 点 · ${T.duration.toFixed(2)} s · ${T.sample_hz.toFixed(1)} Hz`:"";p.textContent!==w&&(p.textContent=w),this.element("insert").disabled=!i||!T||d||this.pending||r}async rename(a,e){await this.hooks.api(`${N1}/${a}/rename`,"POST",{name:e}),this.selected=a,await this.reload()}async delete(a){var e;await this.hooks.api(`${N1}/${a}`,"DELETE"),this.files=this.files.filter(i=>i.id!==a),this.selected===a&&(this.selected=""),(e=this.root)!=null&&e.isConnected&&(this.showFiles(),this.update()),await this.reload()}async toggle(){var e,i;const a=(e=this.hooks.state())==null?void 0:e.joint_trajectory;if(!(this.pending||!a)){this.pending=!0,this.update();try{if(a.recording||a.unsaved){const{file:r}=await(await this.hooks.api(N1+"/stop","POST")).json();r?(this.selected=r.id,await this.reload(),this.hooks.nameFile(r)):this.hooks.notify("有效关节采样少于两点，没有可保存的轨迹。")}else await this.hooks.api(N1+"/start","POST",{mode:((i=this.hooks.state())==null?void 0:i.mode)==="sim"?"sim":"real"})}catch(r){this.hooks.notify(String(r),"error")}finally{this.pending=!1,this.update()}}}}const F=c=>document.querySelector(c),fo=c=>String(c??"").replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[a]),_H=["gpt-6-luna","gpt-6.2-sol"],Eo=c=>{var a;return _H.includes(((a=c.trim().split("/").pop())==null?void 0:a.toLowerCase())||"")},TH=["low","medium","high","xhigh","max"];function xo(c){const{workspace:a,...e}=c,i=Object.fromEntries(Object.entries(e.poses||{}).map(([r,d])=>{const{thumbnail:n,thumbnailPoseKey:l,...g}=d;return[r,g]}));return JSON.stringify({...e,poses:i})}class yH{constructor(a){x(this,"epoch",0);x(this,"controller",null);x(this,"config",null);x(this,"prompt","");x(this,"draft",null);x(this,"includeCurrent",!1);this.options=a;const e=F("#ai-menu");e.value="blockly",e.onchange=()=>this.selectMode(e.value==="ai"?"ai":"blockly"),F("#ai-compose").onclick=()=>{this.draft=null,this.generate()},F("#ai-open-settings").onclick=()=>void this.settings(),F("#ai-open-restore").onclick=()=>this.restore()}rememberInput(){const a=document.querySelector("#ai-prompt"),e=document.querySelector("#ai-reference");a&&(this.prompt=a.value),e&&(this.includeCurrent=e.checked)}selectMode(a){this.rememberInput(),this.cancel(),F("#ai-menu").value=a,F(".editor-pane").classList.toggle("ai-mode",a==="ai"),F("#ai-workspace").classList.toggle("hidden",a==="blockly"),a==="ai"?this.generate():(F("#ai-screen").replaceChildren(),requestAnimationFrame(()=>this.options.resizeEditor()))}cancel(){var a;this.epoch++,(a=this.controller)==null||a.abort(),this.controller=null}open(a,e){return this.rememberInput(),this.cancel(),F("#ai-screen").innerHTML='<h3 class="ai-screen-title">'+fo(a)+"</h3>"+e,F("#ai-open-settings").setAttribute("aria-pressed",String(a==="AI API 设置")),F("#ai-compose").setAttribute("aria-pressed",String(a==="自然语言生成积木"||a==="查看 AI 生成结果")),F("#ai-open-restore").disabled=!this.options.canRestore()||!this.options.available(),this.epoch}error(a){if(a instanceof DOMException&&a.name==="AbortError")return;const e=document.querySelector("#ai-status");e&&(e.textContent=String(a instanceof Error?a.message:a),e.className="ai-status error")}async request(a,e){var r;(r=this.controller)==null||r.abort();const i=new AbortController;this.controller=i;try{return await this.options.request(a,e,i.signal)}finally{this.controller===i&&(this.controller=null)}}async settings(){this.draft=null;const a=this.open("AI API 设置",`
   <section class="ai-panel">
    <p class="panel-caption">支持 DeepSeek 等提供 Chat Completions 的模型服务。生成时会把所选机型、运动参数和需求发给你配置的服务。</p>
    <label class="form-field">API 地址<input id="ai-base-url" type="url" maxlength="512" autocomplete="off" placeholder="填写服务商提供的 Base URL"></label>
    <label class="form-field">API 密钥<input id="ai-key" type="password" autocomplete="new-password" spellcheck="false" placeholder="输入 API 密钥"></label>
    <label class="form-field">模型 ID<input id="ai-model" list="ai-model-list" maxlength="200" autocomplete="off" spellcheck="false" placeholder="填写模型 ID"></label>
    <datalist id="ai-model-list"></datalist>
    <label id="ai-effort-field" class="form-field hidden">推理强度<select id="ai-effort">${TH.map(v=>"<option>"+v+"</option>").join("")}</select></label>
    <div id="ai-status" class="ai-status" role="status">正在读取配置…</div>
    <div class="ai-settings-actions"><button id="ai-models" type="button">测试模型连接</button><button id="ai-delete-key" type="button">删除密钥</button><button id="ai-save" type="button" class="primary">保存配置</button></div>
   </section>`),e=v=>document.querySelectorAll(".ai-settings-actions button,.ai-panel input,.ai-panel select").forEach(T=>T.disabled=v),i=F("#ai-base-url"),r=F("#ai-model"),d=F("#ai-model-list"),n=F("#ai-effort"),l=()=>F("#ai-effort-field").classList.toggle("hidden",!Eo(r.value));if(i.oninput=()=>d.replaceChildren(),r.oninput=l,n.value="max",e(!0),!this.options.available()){F("#ai-status").textContent="请在持有控制权的窗口、程序停止时打开 API 设置。";return}try{const v=await this.request("/api/ai/config");if(a!==this.epoch)return;this.config=v,i.value=v.base_url,r.value=v.model,n.value=v.reasoning_effort||"max",l(),this.paintKey(),F("#ai-status").textContent=v.has_key?"密钥已保存。":"请填写 API 地址、密钥和模型 ID。"}catch(v){a===this.epoch&&this.error(v)}finally{a===this.epoch&&e(!1)}if(a!==this.epoch)return;const g=async()=>{const v=F("#ai-key"),T={base_url:i.value.trim(),model:r.value.trim(),reasoning_effort:n.value,...v.value?{api_key:v.value}:{}},m=await this.request("/api/ai/config",T);return a!==this.epoch?!1:(v.value="",this.config=m,this.paintKey(),!0)},o=async v=>{if(!this.options.available()){this.error(new Error("控制权或运行状态已变化，请重新打开配置。"));return}e(!0);try{await v()}catch(T){a===this.epoch&&this.error(T)}finally{a===this.epoch&&e(!1)}};F("#ai-save").onclick=()=>void o(async()=>{await g()&&(F("#ai-status").textContent="API 配置已保存。")}),F("#ai-models").onclick=()=>void o(async()=>{if(!await g())return;F("#ai-status").textContent="正在测试连接并读取模型…";const v=await this.request("/api/ai/models",{});if(a!==this.epoch)return;const T=Array.isArray(v)?v:v.models||[];d.replaceChildren(...T.map(({id:u})=>new Option(u,u)));const m=r.value.trim();F("#ai-status").textContent=m&&T.some(u=>u.id===m)?`连接成功，服务列出了 ${m}。`:`连接成功，已获取 ${T.length} 个模型，可在模型 ID 栏选择或手动输入。`}),F("#ai-delete-key").onclick=()=>void o(async()=>{if(!this.config)return;const v=await this.request("/api/ai/config",{base_url:this.config.base_url,model:this.config.model,clear_key:!0});a===this.epoch&&(this.config=v,F("#ai-key").value="",this.paintKey(),F("#ai-status").textContent="保存的密钥已删除。")})}paintKey(){var e;const a=F("#ai-key");a.placeholder=(e=this.config)!=null&&e.has_key?`已保存 ${this.config.masked_key||"••••"}，留空保留`:"输入 API 密钥"}async generate(){if(this.draft&&this.sameContext(this.draft)){this.result(this.draft);return}this.draft=null;const a=this.open("自然语言生成积木",`
   <section class="ai-panel">
    <div class="ai-model-row"><span id="ai-active-model">正在读取模型…</span></div>
    <label class="form-field">描述动作（笛卡尔坐标默认 cm）<textarea id="ai-prompt" rows="5" maxlength="4000" placeholder="例如：让 J1 转到 20 度，等待 1 秒，再转回 0 度，重复两次。"></textarea></label>
    <label class="check-row"><input id="ai-reference" type="checkbox" checked>参考当前程序与姿态库</label>
    <p class="panel-caption">勾选后会把当前积木指令和姿态数据发给所配置的 API。生成结果先校验，确认应用后再仿真。</p>
    <div id="ai-status" class="ai-status" role="status"></div>
    <div class="dialog-actions"><button id="ai-cancel" type="button">返回 Blockly</button><button id="ai-generate" type="button" class="primary" disabled>生成并校验</button></div>
   </section>`);if(F("#ai-prompt").value=this.prompt,F("#ai-reference").checked=this.includeCurrent,F("#ai-cancel").onclick=()=>this.selectMode("blockly"),!this.options.available()){F("#ai-active-model").textContent="生成暂不可用",F("#ai-status").textContent="可以先填写需求。请在持有控制权的窗口、程序停止时点“编写需求”生成。";return}try{const e=await this.request("/api/ai/config");if(a!==this.epoch)return;this.config=e,F("#ai-active-model").textContent=e.model?"模型 · "+e.model+(Eo(e.model)?" · 推理强度 "+e.reasoning_effort:""):"尚未选择模型";const i=e.has_key&&!!e.base_url&&!!e.model;F("#ai-generate").disabled=!i,i||(F("#ai-status").textContent="请先在 API 设置中保存地址、密钥和模型 ID。")}catch(e){a===this.epoch&&this.error(e)}a===this.epoch&&(F("#ai-generate").onclick=()=>void this.runGeneration(a))}async runGeneration(a){const e=F("#ai-prompt").value.trim();if(this.prompt=e,!e){this.error(new Error("请先描述要完成的动作。"));return}if(!this.options.available()){this.error(new Error("请先取得控制权并停止当前执行。"));return}let i;try{i=this.options.getProject()}catch(n){this.error(n);return}const r={fingerprint:xo(i),context:this.options.contextToken()},d=F("#ai-reference").checked;F("#ai-generate").disabled=!0,F("#ai-status").textContent="正在生成并校验，请稍候。返回可取消等待。";try{const n=await this.request("/api/ai/generate",{prompt:e,project:i,include_current:d});if(a!==this.epoch)return;const l={result:n,...r};if(!this.sameContext(l))throw new Error("工程、机型、参数或控制窗口已变化，请重新生成。");this.draft=l,this.result(l)}catch(n){a===this.epoch&&this.error(n)}finally{a===this.epoch&&(F("#ai-generate").disabled=!1)}}sameContext(a){try{return this.options.available()&&this.options.contextToken()===a.context&&xo(this.options.getProject())===a.fingerprint}catch{return!1}}result(a){const e=a.result,i=e.preview;this.open("查看 AI 生成结果",`
   <section class="ai-panel ai-result">
    <p id="ai-summary"></p>
    <p class="ai-validation">程序校验通过 · 预计 ${Number(i.duration).toFixed(2)} 秒 · ${e.project.program.length} 条顶层指令</p>
    ${(i.warnings||[]).length?'<ul class="ai-warnings">'+i.warnings.map(n=>"<li>"+fo(n)+"</li>").join("")+"</ul>":""}
    <div class="ai-result-tabs" role="tablist" aria-label="生成代码">${e.intent?'<button id="ai-show-intent" type="button" role="tab">动作意图</button>':""}<button id="ai-show-blocks" type="button" role="tab">积木指令</button><button id="ai-show-python" type="button" role="tab">Python</button></div>
    <textarea id="ai-code" class="ai-code" spellcheck="false" readonly aria-label="生成代码预览"></textarea>
    <div class="ai-code-actions"><button id="ai-download-python" type="button">下载 Python</button></div>
    <div id="ai-status" class="ai-status" role="status">应用后替换工作区并执行仿真，可在 AI 面板恢复生成前程序。</div>
    <div class="dialog-actions"><button id="ai-back" type="button">修改需求</button><button id="ai-apply" type="button" class="primary">应用为积木并仿真</button></div>
   </section>`),F("#ai-summary").textContent=e.summary||"已根据需求生成程序。";const r=n=>{var g;const l=e.python.indexOf("# ==== SDK 运行支持（完整脚本所需） ====");F("#ai-code").value=n==="python"?l<0?e.python:e.python.slice(0,l).trimEnd():JSON.stringify(n==="intent"?e.intent:{program:e.project.program,poses:e.project.poses},null,2);for(const o of["intent","blocks","python"])(g=document.querySelector("#ai-show-"+o))==null||g.setAttribute("aria-selected",String(o===n))},d=document.querySelector("#ai-show-intent");d&&(d.onclick=()=>r("intent")),r(d?"intent":"blocks"),F("#ai-show-python").onclick=()=>r("python"),F("#ai-show-blocks").onclick=()=>r("blocks"),F("#ai-download-python").onclick=()=>{const n=URL.createObjectURL(new Blob([e.python],{type:"text/x-python"})),l=document.createElement("a");l.href=n,l.download=e.python_filename||"ai_robot_program.py",l.click(),setTimeout(()=>URL.revokeObjectURL(n),1e3)},F("#ai-back").onclick=()=>{this.draft=null,this.generate()},F("#ai-apply").onclick=()=>void this.apply(a)}async apply(a){if(!this.sameContext(a)){this.error(new Error("工程、机型、参数或控制权已变化，请重新生成。"));return}F("#ai-apply").disabled=!0;const e=this.epoch,i=new AbortController;this.controller=i;try{if(await this.options.applyAndSimulate(a.result.project,i.signal),e!==this.epoch)return;this.controller=null,this.draft=null,this.selectMode("blockly"),this.options.notify("已生成积木并开始仿真。")}catch(r){if(e!==this.epoch)return;this.error(r),F("#ai-open-restore").disabled=!this.options.canRestore();const d=document.querySelector("#ai-apply");d&&(d.disabled=!1)}finally{this.controller===i&&(this.controller=null)}}restore(){this.options.canRestore()&&(this.open("恢复生成前程序",'<p>恢复到最近一次 AI 应用前的积木与姿态库。</p><div class="dialog-actions"><button id="ai-restore-cancel" type="button">返回</button><button id="ai-restore" type="button" class="primary">恢复程序</button></div>'),F("#ai-restore-cancel").onclick=()=>void this.generate(),F("#ai-restore").onclick=()=>{try{this.options.restore(),this.draft=null,this.selectMode("blockly"),this.options.notify("已恢复生成前程序。")}catch(a){this.error(a)}})}}const fH="robot-pose-png-v5",EH="piper-dae-v2";let y2="piper",Ko=6;function xH(c,a){y2=c,Ko=a}const Qo=/^data:image\/png;base64,[A-Za-z0-9+/=]+$/;function f2(c){const a=c.gripper===void 0?35:c.gripper;if(!Array.isArray(c.q)||c.q.length!==Ko||c.q.some(e=>typeof e!="number"||!Number.isFinite(e))||typeof a!="number"||!Number.isFinite(a)||a<0)throw new Error("姿态需包含当前机械臂的全部有限关节角和有效夹爪开度。");return{q:c.q.slice(),gripper:a}}function V1(c){const a=f2(c);return JSON.stringify([y2==="piper"?EH:fH,y2,a.q,a.gripper])}function ye(c){try{return c.thumbnailPoseKey===V1(c)&&!!c.thumbnail&&Qo.test(c.thumbnail)}catch{return!1}}class LH{constructor(a){x(this,"reference",null);x(this,"serial",Promise.resolve());x(this,"pending",new Map);x(this,"cache",new Map);this.options=a}show(a,e,i){const r=f2(a);this.reference={pose:r,label:e,key:i},this.options.show(r)}exit(){this.reference=null,this.options.show(null)}snapshot(){return this.reference?structuredClone(this.reference):null}image(a){const e=f2(a),i=V1(e),r=this.cache.get(i);if(r)return Promise.resolve(r);const d=this.pending.get(i);if(d)return d;const n=this.serial.catch(()=>{}).then(async()=>{await new Promise(g=>setTimeout(g,16));const l=await this.options.render(e);if(!Qo.test(l))throw new Error("姿态缩略图未生成有效 PNG。");for(this.cache.set(i,l);this.cache.size>32;)this.cache.delete(this.cache.keys().next().value);return l});return this.pending.set(i,n),this.serial=n,n.finally(()=>this.pending.delete(i)).catch(()=>{}),n}async ensure(a){const e=this.options.getPoses()[a];if(!e||!this.options.ready())return!1;if(ye(e))return!0;try{const i=V1(e),r=await this.image(e),d=this.options.getPoses()[a];return d!==e||V1(d)!==i?!1:(d.thumbnail=r,d.thumbnailPoseKey=i,this.options.saved(a,d),!0)}catch(i){return this.options.error(a,i),!1}}async ensureAll(){await Promise.all(Object.keys(this.options.getPoses()).map(a=>this.ensure(a)))}async prepareSnapshot(a){const e=structuredClone(a),i=Object.values(e.poses).filter(r=>!ye(r));if(i.length&&!this.options.ready())throw new Error("本地模型尚未加载完成，请稍后保存工程。");return await Promise.all(i.map(async r=>{r.thumbnail=await this.image(r),r.thumbnailPoseKey=V1(r)})),e}}function SH(c,a,e,i){const r=c.renderer.domElement,d=document.createElement("div");d.id="ground-picker",d.style.cssText="position:absolute;inset:0;z-index:8;cursor:crosshair;touch-action:none",r.parentElement.append(d);const n=new me,l=new L2(new Bn(.09,.125,48),new qn({color:16745728,side:wo,depthTest:!1}));l.renderOrder=99;const g=new v2(new Dt(1,0,0),new Dt,.48,16742400,.15,.12);for(const w of[g.line,g.cone])w.material.depthTest=!1,w.renderOrder=100;n.add(g,l),n.visible=!1,a.add(n);const o=new Gn,v=new jn(new Dt(0,0,1),-e),T=w=>{const R=r.getBoundingClientRect();o.setFromCamera(new Xn(2*(w.clientX-R.left)/R.width-1,1-2*(w.clientY-R.top)/R.height),c.camera);const L=o.ray.intersectPlane(v,new Dt);return L&&a.worldToLocal(L)};let m=-1,u,_=!1;function y(w){_||(_=!0,window.removeEventListener("keydown",p,!0),d.remove(),n.removeFromParent(),g.dispose(),l.geometry.dispose(),l.material.dispose(),i(w))}function p(w){w.key==="Escape"&&y()}window.addEventListener("keydown",p,!0),d.oncontextmenu=w=>{w.preventDefault(),y()},d.onpointerdown=w=>{if(w.button!==0||m!==-1)return;const R=T(w);R&&(u=R,m=w.pointerId,d.setPointerCapture(m),n.position.copy(u),n.position.z+=.01,n.visible=!0,g.visible=!1)};function O(w){if(!u||m!==w.pointerId)return;const R=T(w);if(!R)return;const L=R.sub(u);if(g.visible=L.length()>.035,!g.visible)return;const P=Math.atan2(L.y,L.x);n.rotation.z=P;const H=[u.x,u.y,P];return d.dataset.goal=JSON.stringify(H),H}return d.onpointermove=w=>{O(w)},d.onpointerup=w=>{if(m!==w.pointerId)return;const R=O(w);R?y(R):(m=-1,u=void 0,n.visible=!1)},d.onpointercancel=()=>y(),()=>y()}function Lo(c,a,e,i){const n=new zn(e.fovy,1.3333333333333333,.025,12),[l,g,o,v,T,m,u,_,y,p,O,w]=e.camera;a.updateWorldMatrix(!0,!0),n.matrixAutoUpdate=!1,n.matrix.set(v,T,m,l,u,_,y,g,p,O,w,o,0,0,0,1).premultiply(a.matrixWorld),n.matrixWorldNeedsUpdate=!0;const R=c.renderer,L=R.getRenderTarget(),P=i??new bo(640,480,{colorSpace:S2}),H=[],C=A=>{A.visible&&(H.push(A),A.visible=!1)};try{for(const X of c.scene.children)X!==a&&X!==c.group&&!(X instanceof $n)&&C(X);a.traverse(X=>{(X.userData.courseOverlay||X.name==="camera_link_visual"||X.name==="overhead_d435_visual")&&C(X)}),R.setRenderTarget(P),R.render(c.scene,n);const A=new Uint8Array(640*480*4),q=new Uint8ClampedArray(A.length);R.readRenderTargetPixels(P,0,0,640,480,A);for(let X=0;X<480;X++)q.set(A.subarray(X*640*4,(X+1)*640*4),(480-X-1)*640*4);return{width:640,height:480,rgb:q}}finally{R.setRenderTarget(L),i||P.dispose();for(const A of H)A.visible=!0}}function l2(c,[a,e,i,r,d,n,l,g,o,v,T,m]){return c.set(r,d,n,a,l,g,o,e,v,T,m,i,0,0,0,1)}async function OH(c,a){const e=await fetch(c+a.file);if(!e.ok)throw Error("场景网格加载失败");const i=await e.arrayBuffer(),r=new me,d=[],n=new Map,l=new Map,g=new Map,o=new Zn,v=new Map,T=new Map;function m(){r.removeFromParent();for(const u of r.children)u instanceof Qe&&u.dispose();for(const u of[...l.values(),...g.values(),...n.values()])u.dispose()}try{for(const u of a.nodes){const{kind:_,mesh:y,size:p,texture:O,group:w}=u;if(O&&!g.has(O)){const H=await o.loadAsync(c+O);H.colorSpace=S2,H.flipY=!1,H.anisotropy=4,g.set(O,H)}const R=y??_+p;if(!n.has(R)){const[H,C,A]=p;let q;switch(_){case"plane":q=new Yn(2*(H||6),2*(C||6));break;case"box":q=new u2(2*H,2*C,2*A);break;case"cylinder":q=new Ao(H,H,2*C,40).rotateX(Math.PI/2);break;case"capsule":q=new Jn(H,2*C,8,24).rotateX(Math.PI/2);break;case"sphere":q=new xa(H);break;case"ellipsoid":q=new xa(1).scale(H,C,A);break;case"mesh":{const{offset:X,count:it,stride:ot}=a.shapes[y],mt=new Wn(new Float32Array(i,X,it),ot);q=new pe,q.setAttribute("position",new Ke(mt,3,0)),q.setAttribute("normal",new Ke(mt,3,3)),ot===8&&q.setAttribute("uv",new Ke(mt,2,6));break}default:throw Error("未知形状 "+_)}n.set(R,q)}const L=u.mat+u.color;if(!l.has(L)){const H=/aluminium|metal/.test(u.mat);l.set(L,new Io({color:new Ro().fromArray(u.color).convertSRGBToLinear(),metalness:H?.48:.06,roughness:H?.38:.72,map:g.get(O)??null,side:O&&!u.name.endsWith("_walls")?wo:Kn}))}const P=[R,L,w,u.frame<0?"static":u.frame].join(":");v.has(P)||v.set(P,[]),v.get(P).push({node:u,geometry:n.get(R),material:l.get(L)})}for(const u of v.values()){const{node:_,geometry:y,material:p}=u[0],O=u.length===1?new L2(y,p):new Qe(y,p,u.length);O instanceof Qe?u.forEach(({node:w},R)=>O.setMatrixAt(R,l2(new Co,w.pose))):l2(O.matrix,_.pose),O.matrixAutoUpdate=!1,O.name=_.name||_.parent,O.castShadow=_.kind!=="plane"&&!_.name.endsWith("_walls"),O.receiveShadow=!0,_.frame>=0&&(d[_.frame]=O),[2,4,5].includes(_.group)&&T.set(O,_.group),r.add(O)}}catch(u){throw m(),u}return{group:r,dispose:m,theme(u){for(const[_,y]of T)_.visible=y===u},update(u){d.forEach((_,y)=>{l2(_.matrix,u[y]),_.matrixWorldNeedsUpdate=!0})}}}class wH{constructor(a,e,i,r,d="desk"){x(this,"worker");x(this,"instance",0);x(this,"world",new me);x(this,"art");x(this,"theme",4);x(this,"desk");x(this,"serial",0);x(this,"target",0);x(this,"samples",[]);x(this,"recording",!1);x(this,"frame");x(this,"meshes",[]);x(this,"status","等待加载");x(this,"manual",!1);x(this,"images");x(this,"boxes",[]);x(this,"showBoxes",!0);x(this,"aids",{frustum:!0,projection:!0});x(this,"guides",new Map);x(this,"showCandidates",!1);x(this,"selectedTilt",U1[0]);x(this,"candidateColor","red");x(this,"candidates",[]);x(this,"cancelPick");x(this,"rgbBuffer");x(this,"lastRgb",0);x(this,"rgbRequest",0);x(this,"nextCamera",0);x(this,"layout","standard");x(this,"state");x(this,"panel");x(this,"onmessage");x(this,"readyState",1);x(this,"bufferedAmount",0);x(this,"listeners",new AbortController);x(this,"arrow");this.p=a,this.viewer=e,this.warn=i,this.leave=r,this.scene=d,document.body.classList.add("web-static");for(const n of document.querySelectorAll("#gizmo-all,#gizmo-translate"))n.addEventListener("click",l=>{if(!this.viewer.nativeDisplay)return;const g=n.closest(".gizmo-switch"),o=g.getAttribute("data-active");if(!o||o===n.id){const v=this.viewer.toggleNativeHandles();g.setAttribute("data-active",v?n.id:""),v||l.stopImmediatePropagation()}else g.setAttribute("data-active",n.id)},{capture:!0,signal:this.listeners.signal});this.desk=a,this.state={...a.state,owner:"local",enabled:!0},document.addEventListener("visibilitychange",()=>{document.hidden&&this.command({type:"freeze"})},{signal:this.listeners.signal}),queueMicrotask(()=>{this.emit({type:"welcome",owner:"local",client:"local",session:"local"}),this.emit(this.state)})}get activeScene(){return this.scene}get robot(){return this.desk.config.robot}get trackKey(){return this.robot.id==="piper"?"piper-web-tracks":"web-tracks-"+this.robot.id}pack(a){const e=this.tracks(),i={};JSON.stringify([a.program,a.functions],(r,d)=>{if(r==="trajectory_id"){if(!Object.hasOwn(e,d))throw Error("缺少轨迹 "+d);i[d]=e[d]}return d}),Object.keys(i).length&&(a.webTracks=i)}unpack(a){if(!a.webTracks)return;const e=this.tracks();for(const[i,r]of Object.entries(a.webTracks)){if(!/^[0-9a-f-]{36}$/i.test(i)||i!==r.id||typeof r.name!="string"||!Array.isArray(r.samples)||!r.samples.every(d=>Number.isFinite(d.t)&&Array.isArray(d.q)&&d.q.length===this.robot.dof&&d.q.every(Number.isFinite)))throw Error("无效轨迹");if(e[i]&&JSON.stringify(e[i])!==JSON.stringify(r))throw Error("轨迹 ID 冲突 "+i);e[i]=r}localStorage.setItem(this.trackKey,JSON.stringify(e)),delete a.webTracks}tracks(){return JSON.parse(localStorage.getItem(this.trackKey)||"{}")}cameraGuides(a){var d,n;const e=(l,g,o)=>{var T;let v=this.guides.get(l);v||(v=new k1(new pe,new t2({color:o})),v.userData.courseOverlay=!0,v.frustumCulled=!1,this.world.add(v),this.guides.set(l,v)),v.visible=this.aids[l]&&g.length>0,v.visible&&(((T=v.geometry.getAttribute("position"))==null?void 0:T.count)!==g.length&&(v.geometry.dispose(),v.geometry=new pe),v.geometry.setFromPoints(g))},i=[],r=[];for(const l of["overhead","wrist"]){const{camera:g,fovy:o}=a.cameras[l],[v,T,m,u,_,y,p,O,w,R,L,P]=g,H=new Dt(v,T,m),C=new Qn().set(u,_,y,p,O,w,R,L,P),A=l==="wrist"?.35:.573,q=A*Math.tan(o*Math.PI/360),X=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([it,ot])=>new Dt(it*q*4/3,ot*q,-A).applyMatrix3(C).add(H));X.forEach((it,ot)=>i.push(H,it,it,X[(ot+1)%4]));for(const[it,ot]of Object.entries(((n=(d=this.images)==null?void 0:d[l])==null?void 0:n.detections)??{}))l==="wrist"&&this.images.overhead.detections[it]||r.push(H,new Dt(ot.x/1e3,ot.y/1e3,ot.top))}e("frustum",i,1687039),e("projection",r,16746240)}displayCandidates(){var d,n,l;let a=0;for(const g of this.candidates){g.visible=this.showCandidates&&g.name===this.candidateColor,g.visible&&(a+=g.children.length);for(const o of g.children)if(o instanceof k1){const v=o.userData.tilt===this.selectedTilt;o.material.color.setHex(v?60758:11225087),o.material.opacity=v?1:.45,o.renderOrder=v?26:25}}const e=(d=this.panel)==null?void 0:d.querySelector("#candidate-angle");e&&(e.hidden=!this.showCandidates);const i=(n=this.panel)==null?void 0:n.querySelector("#web-pick");i&&(i.textContent=this.showCandidates?"抓放所选候选":"视觉抓放");const r=(l=this.panel)==null?void 0:l.querySelector("#candidate-note");r&&(r.textContent=this.showCandidates?a?a+" 个候选 · 绿色已选 "+this.selectedTilt+"° · OBB 几何生成":"未检测到所选工件，请采集 RGB-D":"OBB 几何示意 · 未运行 GraspNet")}showLesson(a){var e;if(this.panel)if(this.showCandidates=a==="grasp",this.showCandidates&&(this.candidateColor="blue",this.panel.querySelector("#web-color").value="blue"),this.panel.querySelector("#show-candidates").checked=this.showCandidates,this.displayCandidates(),a==="mask"||a==="depth"){const i=this.panel.querySelector("#sensor-mode");i.value=a,i.dispatchEvent(new Event("change")),this.panel.querySelector("#camera-overhead").closest("details").open=!0}else{const i=this.panel.querySelector("#show-obb");i.checked||i.click(),(e=this.panel.querySelector("#candidate-note"))==null||e.scrollIntoView({block:"center"})}}addCandidates(a,e,i){const r=new me;r.name=e.name,r.userData.courseOverlay=!0,r.matrixAutoUpdate=!1,r.matrix.copy(e.matrix).multiply(new Co().makeRotationZ(i.yaw-i.heading));const d=i.breadth/2+.005;for(const n of U1){const l=[[0,-d,0],[0,-d,.05],[0,-d,.05],[0,d,.05],[0,d,.05],[0,d,0],[0,0,.05],[0,0,.085]],g=new pe().setFromPoints(l.map(v=>new Dt(...v))),o=new k1(g,new t2({color:n?11225087:60758,depthTest:!1,depthWrite:!1,transparent:!0}));o.userData.tilt=n,o.rotation.y=Bt.degToRad(n),o.renderOrder=25,r.add(o)}a.add(r),this.candidates.push(r)}beginPick(){if(this.cancelPick){this.cancelPick();return}if(!this.canPick())return;const a=this.panel.querySelector("#choose-goal");a.textContent="取消选点",a.setAttribute("aria-pressed","true");const e=this.p.visuals.nodes.find(i=>i.name==="road").pose[2];this.cancelPick=SH(this.viewer,this.world,e,i=>{this.cancelPick=void 0,a.textContent="三维选点",a.setAttribute("aria-pressed","false"),i&&this.canPick()&&(this.arrow=this.frame.collision?i:Sa(this.frame.base,i),this.drawMap(),this.command({type:"drive",destination:"point",point:i}))})}canPick(){var a;return this.scene==="park"&&!!this.frame&&!this.frame.paused&&!this.state.estop&&!this.viewer.dragging&&!this.hasRecording&&!["running","paused"].includes(this.state.run.status)&&!!((a=this.panel)!=null&&a.querySelector("#choose-goal"))&&!document.hidden}clearBoxes(){for(const a of this.candidates){a.removeFromParent();for(const e of a.children)e instanceof k1&&(e.geometry.dispose(),e.material.dispose())}this.candidates=[],this.displayCandidates();for(const a of this.boxes){for(const e of a.children)e instanceof v2&&e.dispose();a.removeFromParent(),a.geometry.dispose(),a.material.dispose()}this.boxes=[]}measureBoxes(a){this.clearBoxes();const e={...a.wrist.detections,...a.overhead.detections};for(const[i,r]of Object.entries(e)){const d=this.meshes[this.p.geoms.findIndex(o=>o.name===i)];if(!d||r.top<=r.support)continue;const n=new u2(r.length,r.breadth,r.top-r.support),l=new k1(new tr(n),new t2({color:65502,depthTest:!1,depthWrite:!1,transparent:!0,opacity:.95}));n.dispose(),l.matrixAutoUpdate=!1,l.matrix.makeRotationZ(r.heading).setPosition(r.x/1e3,r.y/1e3,(r.top+r.support)/2).premultiply(d.matrix.clone().invert()),l.name=i;const g=r.yaw-r.heading;for(const o of[-1,1]){const v=new v2(new Dt(-Math.sin(g)*o,Math.cos(g)*o,0),new Dt(0,0,(r.top-r.support)/2+.002),r.breadth/2+.016,16739072,.012,.01);for(const T of[v.line,v.cone]){const m=T.material;m.transparent=!0,m.depthTest=!1,m.depthWrite=!1,T.renderOrder=20}l.add(v)}l.visible=this.showBoxes,l.renderOrder=15,d.add(l),this.boxes.push(l),this.addCandidates(d,l,r)}this.displayCandidates(),this.viewer.renderer.domElement.dataset.obbCount=String(this.boxes.length)}queueRgb(){this.rgbRequest||(this.rgbRequest=requestAnimationFrame(()=>{this.rgbRequest=0,this.liveRgb()}))}liveRgb(){var e,i,r;if(!this.frame||!((e=this.panel)!=null&&e.isConnected)||document.hidden||this.frame.paused||((i=this.panel.querySelector("#sensor-mode"))==null?void 0:i.value)!=="rgb")return;const a=performance.now();if(!(a-this.lastRgb<65)){this.lastRgb=a;for(let d=0;d<2;d++){const n=["overhead","wrist"][this.nextCamera++%2],l=this.panel.querySelector("#camera-"+n);if(!((r=l==null?void 0:l.closest("details"))!=null&&r.open))continue;this.rgbBuffer??(this.rgbBuffer=new bo(640,480,{colorSpace:S2}));const{width:g,height:o,rgb:v}=Lo(this.viewer,this.world,this.frame.cameras[n],this.rgbBuffer);(l.width!==g||l.height!==o)&&(l.width=g,l.height=o),l.getContext("2d").putImageData(new ImageData(v,g,o),0,0),l.dataset.time=String(this.frame.time);break}}}drawImages(){var e,i;if(!this.images||!this.panel)return;for(const r of["overhead","wrist"]){const d=this.panel.querySelector("#camera-"+r);if(!d)continue;const n=this.images[r],l=(e=this.panel.querySelector("#sensor-mode"))==null?void 0:e.value,{rgb:g,width:o,height:v,depth:T}=l==="rgb"&&n.preview?n.preview:n;if(d.width=o,d.height=v,((i=this.panel.querySelector("#sensor-mode"))==null?void 0:i.value)==="depth"){const m=new Uint8ClampedArray(o*v*4);for(let u=0;u<T.length;u++){const _=Math.max(0,Math.min(1,T[u]/.8));m.set(T[u]>0?[245*(1-_),220*Math.sin(_*Math.PI),225*_+25,255]:[0,0,0,255],4*u)}d.getContext("2d").putImageData(new ImageData(m,o,v),0,0);continue}d.getContext("2d").putImageData(new ImageData(g,o,v),0,0)}const a=this.panel.querySelector("#detections");if(a){const r=this.images.detections,d=["red","yellow","blue"].map(n=>{const l=r[n],g={red:"红",yellow:"黄",blue:"蓝"}[n],o=[l==null?void 0:l.x,l==null?void 0:l.y,l==null?void 0:l.z].map(v=>"<td>"+(Number.isFinite(v)?v.toFixed(1):"—")+"</td>").join("");return`<tr><th scope="row"><i class="${n}"></i>${g}</th>${o}</tr>`});a.innerHTML=`<table><caption>工件坐标（mm）<span>${this.images.time.toFixed(2)} s</span></caption>
    <thead><tr><th>颜色</th><th>X</th><th>Y</th><th>Z</th></tr></thead>
    <tbody>${d.join("")}</tbody></table>`}}get hasRecording(){return this.recording||this.samples.length>0}dispose(){this.listeners.abort(),this.onmessage=void 0,this.viewer.transform.cancel(),this.reset(),document.body.classList.remove("web-static")}emit(a){var e;(e=this.onmessage)==null||e.call(this,{data:JSON.stringify(a)})}command(a){var e;(e=this.worker)==null||e.postMessage({...a,scene:this.scene,instance:this.instance,seq:++this.serial})}reset(){var e,i,r,d,n,l;(e=this.cancelPick)==null||e.call(this),this.arrow=void 0,this.viewer.grid.visible=!0,(i=this.worker)==null||i.terminate(),this.worker=void 0,this.instance++,cancelAnimationFrame(this.rgbRequest),this.rgbRequest=0,(r=this.rgbBuffer)==null||r.dispose(),this.rgbBuffer=void 0,this.clearBoxes(),delete this.viewer.renderer.domElement.dataset.obbCount,this.guides.clear(),this.frame=null,this.images=null,(d=this.panel)==null||d.querySelectorAll("[id^=camera-]").forEach(g=>{var o;return(o=g.getContext("2d"))==null?void 0:o.clearRect(0,0,g.width,g.height)});const a=(n=this.panel)==null?void 0:n.querySelector("#detections");a&&(a.textContent=""),(l=this.art)==null||l.dispose(),this.art=void 0,this.viewer.nativeDisplay=!1;for(const g of[this.world]){g.removeFromParent();for(const o of g.children)o.geometry.dispose(),o.material.dispose();g.clear(),g.position.set(0,0,0),g.rotation.set(0,0,0)}for(const g of this.meshes)g.removeFromParent(),g.geometry.dispose(),g.material.dispose();this.meshes=[],this.state={...this.p.state,owner:"local",enabled:!0,estop:this.state.estop},this.emit(this.state)}async start(){var d;if(this.recording||this.samples.length){this.warn("请先保存录制轨迹");return}this.reset(),this.status="正在加载 MuJoCo…",this.update();const a=this.instance,e=new URL(this.scene==="desk"?"./web-assets/"+(this.robot.id==="piper"?"":this.robot.id+"/"):"./web-assets/park/",document.baseURI).href;try{const n=this.scene==="desk"?this.desk:await fetch(e+"manifest.json").then(l=>l.json());if(a!==this.instance)return;this.p=n}catch(n){a===this.instance&&this.fail(String(n));return}try{const n=await OH(e,this.p.visuals);if(a!==this.instance){n.dispose();return}this.art=n,n.theme(this.theme),this.world.add(n.group)}catch(n){a===this.instance&&this.fail(String(n));return}this.viewer.scene.add(this.world),this.viewer.grid.visible=!1,this.viewer.nativeDisplay=!0,(d=document.querySelector(".gizmo-switch"))==null||d.setAttribute("data-active","");const i=this.scene==="park";this.viewer.camera.position.set(...i?[-1.54,-1.57,1.06]:this.robot.id==="nero"?[-.98,1.34,.89]:[.98,-1.34,.89]),this.viewer.controls.target.set(this.robot.id==="nero"?-.18+(this.p.benchX??0)/2:.18,0,i?.015:.23),this.viewer.controls.update();const r=this.worker=new Worker(new URL("/assets/physics.worker-C74lBdbv.js",import.meta.url),{type:"module"});r.onerror=n=>{r===this.worker&&this.fail(n.message||"Worker 加载失败")},r.onmessage=({data:n})=>{var _,y,p,O;if(n.instance!==this.instance||n.scene!==this.scene)return;if(n.type==="images"){if(this.measureBoxes(n),n.time===((_=this.frame)==null?void 0:_.time))for(const w of[n.overhead,n.wrist])w.preview=Lo(this.viewer,this.world,w);this.images=n,this.frame&&this.cameraGuides(this.frame),this.drawImages();return}if(n.type==="solution"){this.send(JSON.stringify({...n.request,type:"target_joints",solution:!0,q:n.q}));return}if(n.type==="failure"&&((y=n.request)==null?void 0:y.type)==="target_update"){this.emit({type:"target_error",msg:n.message,seq:n.request.seq}),this.send(JSON.stringify({type:"target_begin"})),this.warn(n.message);return}if(n.type==="log"){this.emit(n);return}if(n.type==="failure"){this.fail(n.message);return}if(this.frame||(document.hidden&&this.command({type:"freeze"}),this.meshes=this.p.geoms.map(({size:[w,R,L],color:P,cylinder:H})=>{const C=H?new Ao(w,w,R*2,36).rotateX(Math.PI/2):new u2(w*2,R*2,L*2),A=new L2(C,new Io({color:new Ro().fromArray(P).convertSRGBToLinear()}));return A.visible=P[3]!==0,A.castShadow=A.receiveShadow=!0,A.matrixAutoUpdate=!1,this.world.add(A),A})),n.base.length){const[w,R,L]=n.base;this.world.rotation.z=-L,this.world.position.set(-w*Math.cos(L)-R*Math.sin(L)-.045,w*Math.sin(L)-R*Math.cos(L),0)}(p=this.art)==null||p.update(n.visualFrames),n.poses.forEach(([w,R,L,P,H,C,A,q,X,it,ot,mt],zt)=>{const ht=this.meshes[zt];ht.matrix.set(P,H,C,w,A,q,X,R,it,ot,mt,L,0,0,0,1),ht.matrixWorldNeedsUpdate=!0});const l=this.frame&&this.frame.q.some((w,R)=>Math.abs(n.q[R]-w)>1e-4);this.frame=n,this.cameraGuides(n),this.recording&&!n.paused&&(!this.samples.length||n.time>this.samples.at(-1).time)&&(this.samples.push({q:n.q,time:n.time,t:n.time-(((O=this.samples[0])==null?void 0:O.time)??n.time)}),this.state.joint_trajectory.sample_count=this.samples.length),Object.assign(this.state,{run:n.run,enabled:n.enabled});const{q:g,gripper:o,ee:v,quat:T,time:m,collision:u}=n;Object.assign(this.state,{q:g,gripper:o,ee:v,ee_quat:T,vision:{time:m,collision:u,api_version:5},err:u||null}),Object.assign(this.state.sim,{q:g,gripper:o,enabled:!0,source:"mujoco"}),this.status=u||(n.heldPart>=0&&n.run.status==="stopped"?"已脱离，仍夹持工件。恢复机械臂初始姿态可松开。":n.paused?"已暂停":(n.run.operation==="park-warehouse03"&&n.run.status!=="error"?n.run.vision_phase:void 0)??m.toFixed(2)+" s · 接触 "+n.contacts.length),this.emit(this.state),this.viewer.applyPhysics(g,o,n.jaws),this.queueRgb(),l&&!this.viewer.dragging&&this.target&&n.run.status!=="running"&&this.manual&&this.send(JSON.stringify({type:"target_begin"})),this.update()},this.command({type:"load",manifest:this.p,base:e,layout:this.layout})}fail(a){this.frame||this.reset(),this.warn(a),this.status=a,this.update()}drawMap(){var r,d;const a=(r=this.panel)==null?void 0:r.querySelector("#park-map");if(!a||this.scene!=="park")return;const e=a.getContext("2d");e.fillStyle="#eef2f5",e.fillRect(0,0,400,300),e.save(),e.translate(350,150),e.scale(50,-50),e.fillStyle="#637487";for(const[n,l,g,o]of[[-2.75,.12,.96,1.02],[-5.85,2.35,1.12,.74],[-1.4,-2.48,1.22,.64],[.334,0,.396,.382]])e.fillRect(n-g/2,l-o/2,g,o);e.beginPath(),e.arc(-.045,0,Do,0,2*Math.PI),e.lineWidth=.04,e.strokeStyle="#00816e",e.stroke();const i=([n,l,g],o)=>{e.save(),e.translate(n,l),e.rotate(g),e.fillStyle=o,e.beginPath(),e.moveTo(.33,0),e.lineTo(-.22,.18),e.lineTo(-.12,0),e.lineTo(-.22,-.18),e.fill(),e.restore()};(d=this.frame)!=null&&d.base.length&&i(this.frame.base,"#1566df"),this.arrow&&i(this.arrow,"#cc5400"),e.restore()}update(){var d,n,l,g,o;const a=this.panel;if(this.canPick()||(d=this.cancelPick)==null||d.call(this),!(a!=null&&a.querySelector("#web-status")))return;this.drawMap(),a.querySelector("#choose-goal").disabled=!this.canPick(),a.querySelector("#park-arm-reset").disabled=!this.canPick(),a.querySelector("#park-recovery").hidden=!((n=this.frame)!=null&&n.collision),a.querySelector("#native-theme").hidden=this.scene==="park";const e=a.querySelector("#obb-count");e&&(e.textContent=String(this.boxes.length)),a.querySelector("#web-status").textContent=this.status+((l=this.frame)!=null&&l.base.length?" · "+this.frame.base.map(v=>v.toFixed(4)).join(" / "):"");const i=this.scene==="park";a.querySelector("#nav-controls").hidden=!i,a.querySelector("#web-color").closest(".vision-actions").toggleAttribute("hidden",i);for(const v of["web-layout","show-obb","show-candidates","candidate-angle","candidate-note","detections"])(g=a.querySelector("#"+v))==null||g.classList.toggle("hidden",i);a.querySelectorAll("[data-drive],[data-park-task],#web-pick,#web-sense,#candidate-angle,#show-candidates,#web-color").forEach(v=>v.disabled=!this.frame||!!this.frame.collision||this.state.estop||["running","paused"].includes(this.state.run.status)),a.querySelector("#web-resume").hidden=!((o=this.frame)!=null&&o.paused),a.querySelectorAll("[data-axis]").forEach((v,T)=>{const m=T===this.robot.dof?this.state.gripper:this.state.q[T];v.disabled=!this.frame||["running","paused"].includes(this.state.run.status)||!!this.frame.paused||!!this.frame.collision||this.state.estop,v.matches(":active")||(v.value=String(m)),v.nextElementSibling.textContent=m.toFixed(2)+(T===this.robot.dof?" mm":"°")})}mount(a){this.panel=a,a.innerHTML=`<section class="vision-workcell"><h3>MuJoCo · ${this.robot.name}</h3>
  <select aria-label="仿真场景" id="web-scene"><option value="desk">${this.robot.name} 桌面工位</option>${this.robot.id==="piper"?'<option value="park">SCOUT MINI + PiPER 工业园区</option>':""}</select>
  <div id="nav-controls" hidden><div class="vision-actions"><button data-drive="dock">到达抓取区</button><button data-park-task>抓取轮子和车架，固定路线投放到 03</button><button data-drive="home">返回起点</button></div><label class="nav-speed">车速 <input id="nav-speed" type="range" min="50" max="135" value="100" step="5"><output>100%</output></label><button id="choose-goal" class="primary" aria-pressed="false">三维选点</button>
  <button id="park-arm-reset">恢复机械臂初始姿态</button>
  <small id="park-recovery" hidden>碰撞已停机。三维选点可将底盘移至无碰撞位置。复位仅重置机械臂和夹爪，工件会松开。</small>
  <small>在地面按住左键设置位置，拖出朝向，松开导航。右键取消。</small>
  <details><summary>定点导航</summary>
  <canvas id="park-map" width="400" height="300" title="拖出目标位置和朝向" style="touch-action:none;width:100%;cursor:crosshair"></canvas>
  <small>从底盘中心拖动可原地转向</small><button data-drive="point">前往箭头位置</button></details></div>
  <select id="native-theme" aria-label="工位环境"><option value="4">工业教学实验室</option><option value="5">智能制造工作站</option><option value="2">摄影棚</option></select>
  <select aria-label="工件摆位" id="web-layout"><option value="standard">标准摆位</option><option value="shifted">移位摆位</option></select>
  <div class="vision-actions"><button id="vision-enable" class="primary">加载 / 重置</button><button id="vision-disable">退出工位</button>
  <button id="web-resume">恢复</button></div><p id="web-status" role="status"></p>
  ${[...this.p.config.limits,this.p.config.gripper_width_limits].map(([u,_],y)=>`<label style="display:grid;grid-template-columns:36px minmax(50px,1fr) 80px;align-items:center;gap:6px;margin:6px 0">${y===this.robot.dof?"夹爪":"J"+(y+1)}<input style="width:100%" type="range" data-axis="${y}" min="${u}" max="${_}" step="0.01"><output style="text-align:right;font-variant-numeric:tabular-nums"></output></label>`).join("")}
  <div class="vision-actions"><select id="web-color" aria-label="抓取工件">${this.scene==="park"?'<option value="red">黑色轮子</option><option value="blue">黑色车架</option>':'<option value="red">红方块</option><option value="blue">蓝长方块</option><option value="yellow">黄圆柱</option>'}</select>
  <button id="web-pick" class="primary">视觉抓放</button><button id="web-sense">采集 RGB-D</button></div>
  <label><input type="checkbox" id="show-frustum"> 相机视锥体</label>
  <label><input type="checkbox" id="show-projection"> 相机投影线</label>
  <label><input type="checkbox" id="show-obb" ${this.showBoxes?"checked":""}> 工件 OBB · <span id="obb-count">0</span></label>
  <small>${this.scene==="park"?"黑色轮子和车架可在固定路线任务中送往 03 仓库。":"橙色双箭头为短轴或对称件夹取方向"}</small>
  <label><input type="checkbox" id="show-candidates" ${this.showCandidates?"checked":""}> GraspNet · 抓取候选示意</label>
  <select aria-label="选择抓取候选" id="candidate-angle">${U1.map((u,_)=>`<option value="${u}">候选 ${_+1} · 倾角 ${u}°</option>`).join("")}</select>
  <small id="candidate-note"></small>
  <div id="detections"></div>
  <select id="sensor-mode" aria-label="相机通道"><option value="rgb">实时 RGB · 640 × 480</option><option value="mask">采集帧 · 识别输入 · 320 × 240</option><option value="depth">深度 · 近红远蓝 0–800 mm</option></select>
  <details><summary>俯视相机</summary><canvas id="camera-overhead" width="256" height="192" style="width:100%"></canvas></details>
  <details><summary>腕部相机</summary><canvas id="camera-wrist" width="256" height="192" style="width:100%"></canvas></details></section>`,this.drawImages();for(const u of a.querySelectorAll("[id^=camera-]")){const _=u.closest("details");_.ontoggle=()=>{_.open&&(this.lastRgb=0,this.liveRgb(),u.scrollIntoView({block:"nearest"}))}}a.querySelector("#web-sense").onclick=()=>this.command({type:"sense"}),a.querySelector("#web-pick").onclick=()=>{if(this.hasRecording){this.warn("请先保存轨迹");return}this.command({type:"pick",tilt:this.showCandidates?this.selectedTilt:void 0,color:a.querySelector("#web-color").value})},a.querySelector("#sensor-mode").onchange=()=>{!this.images&&a.querySelector("#sensor-mode").value!=="rgb"?(a.querySelectorAll("[id^=camera-]").forEach(u=>{var _;return(_=u.getContext("2d"))==null?void 0:_.clearRect(0,0,u.width,u.height)}),this.command({type:"sense"})):this.drawImages()};const e=a.querySelector("#web-color");e.value=this.candidateColor,e.onchange=()=>{this.candidateColor=e.value,this.displayCandidates()};const i=a.querySelector("#candidate-angle");i.value=String(this.selectedTilt),i.onchange=()=>{this.selectedTilt=Number(i.value),this.displayCandidates()};const r=a.querySelector("#show-candidates");r.onchange=()=>{this.showCandidates=r.checked,this.displayCandidates()},this.displayCandidates();for(const u of["frustum","projection"]){const _=a.querySelector("#show-"+u);_.checked=this.aids[u],_.onchange=()=>{this.aids[u]=_.checked,this.frame&&this.cameraGuides(this.frame)}}const d=a.querySelector("#show-obb");d.onchange=()=>{this.showBoxes=d.checked,this.boxes.forEach(u=>u.visible=this.showBoxes),!this.boxes.length&&this.showBoxes&&this.command({type:"sense"})};const n=a.querySelector("#web-scene");n.value=this.scene,n.onchange=()=>{if(this.recording||this.samples.length){n.value=this.scene,this.warn("请先保存轨迹");return}this.scene=n.value,this.start()},a.querySelector("#park-arm-reset").onclick=()=>{var u;this.canPick()&&((u=this.cancelPick)==null||u.call(this),this.command({type:"arm-reset"}))},a.querySelector("#choose-goal").onclick=()=>this.beginPick(),a.querySelector("[data-park-task]").onclick=()=>this.command({type:"park-task"});const l=a.querySelector("#nav-speed"),g=l.nextElementSibling;l.oninput=()=>{g.value=l.value+"%",this.command({type:"nav-rate",value:l.valueAsNumber/100})};const o=a.querySelector("#park-map"),v=u=>{const _=o.getBoundingClientRect();return[(u.clientX-_.left)*8/_.width-7,3-(u.clientY-_.top)*6/_.height]};o.onpointerdown=u=>{o.setPointerCapture(u.pointerId),this.arrow=[...v(u),0],this.drawMap()},o.onpointermove=u=>{if(!o.hasPointerCapture(u.pointerId)||!this.arrow)return;const[_,y]=v(u);this.arrow[2]=Math.atan2(y-this.arrow[1],_-this.arrow[0]),this.drawMap()},a.querySelectorAll("[data-drive]").forEach(u=>u.onclick=()=>{const _=u.dataset.drive,y=_==="point"?this.arrow:void 0;if(_==="point"&&!y){this.warn("请先选择目标");return}y&&(this.arrow=Sa(this.frame.base,y),this.drawMap()),this.command({type:"drive",destination:_,point:y})});const T=a.querySelector("#native-theme");T.value=String(this.theme),T.onchange=()=>{var u;this.theme=Number(T.value),(u=this.art)==null||u.theme(this.theme),this.viewer.renderer.shadowMap.needsUpdate=!0};const m=a.querySelector("#web-layout");m.value=this.layout,m.onchange=()=>{this.layout=m.value,this.start()},a.querySelector("#vision-enable").onclick=()=>this.start(),a.querySelector("#vision-disable").onclick=()=>{if(this.samples.length||this.recording){this.warn("请先保存轨迹");return}if(this.leave){this.leave();return}this.reset(),this.status="已退出",this.update()},a.querySelector("#web-resume").onclick=()=>this.command({type:"resume"}),a.querySelectorAll("[data-axis]").forEach((u,_)=>u.oninput=()=>{this.manual=!0;const y=this.state.q.slice();y[_]=u.valueAsNumber,this.command(_===this.robot.dof?{type:"grip",width:y[_]}:{type:"joints",q:y})}),this.worker?this.update():this.start()}send(a){const e=JSON.parse(a),i=this.state;if(["stop","estop","estop_clear"].includes(e.type)){e.type!=="stop"&&(i.estop=e.type==="estop"),this.command({type:"stop"}),this.emit(i),this.emit({type:"estop",active:i.estop});return}if(e.type==="return_zero"){this.send(JSON.stringify({type:"run",project:{schema:1,program:[{op:"enable"},{op:"zero"}]}}));return}if(e.type==="settings"||e.type==="speed_override"){const r=e.type==="settings"?e.settings.speed:e.value*this.p.config.settings.speed;r>0&&r<=100&&(i.speed=r,this.command({type:"rate",value:r/100}));return}if(e.type==="set_mode"){this.warn("请先退出浏览器工位");return}if(e.type==="motion_lock"){i.motion_unlocked=!1;return}if(e.type!=="target_clear"){if(e.type==="pause"||e.type==="resume"){this.command(e);return}if(e.type==="run"||e.type==="joint_trajectory_play"){if(!this.frame||i.estop||this.recording){this.warn("请进入 MuJoCo 并停止录制或解除急停");return}this.manual=!1;const r=e.project??{schema:1,program:[{op:"trajectory",trajectory_id:e.id}]};this.command({...e,type:"run",project:r,tracks:this.tracks()});return}if(e.type==="target_update"&&this.frame&&!i.estop){this.command(e);return}if(e.type==="target_joints"&&(this.manual=!1),e.type==="target_begin"||e.type==="target_joints"){e.type==="target_begin"?this.target++:this.frame&&!i.estop&&!e.solution&&this.command({type:"joints",q:e.q});const r=e.seq||0;this.emit({type:"target_state",target:{id:"local"+this.target,source:"sim",start:{q:i.q,gripper:i.gripper},seq:r,solved_seq:r,solution_seq:r,status:"valid",q:e.q||i.q,gripper:i.gripper,xyz:e.xyz||i.ee.slice(0,3),quat:e.quat||i.ee_quat,ee:i.ee}});return}if(e.type==="gripper_move"&&this.frame&&!i.estop){this.command({type:"grip",width:e.width});return}this.warn("静态工位暂不支持 "+e.type)}}async api(a,e,i){if(a.startsWith("/api/joint-trajectories")){const r=this.tracks(),d=a.split("/")[3],n=this.state.joint_trajectory;if(!d)return Response.json(Object.values(r));if(d==="start"){if(!this.frame||this.recording||this.samples.length)throw Error("请检查工位与未保存轨迹");this.recording=!0,Object.assign(n,{source:"mujoco_joint_feedback",recording:!0,sample_count:0,sample_hz:30})}else if(d==="stop"){if(this.recording=!1,n.recording=!1,this.samples.length<2)return this.samples=[],Response.json({file:null});n.unsaved=!0;const l=crypto.randomUUID(),g={id:l,source:"mujoco_joint_feedback",name:"仿真轨迹 "+new Date().toLocaleString(),duration:this.samples.at(-1).t,sample_count:this.samples.length,sample_hz:30,samples:this.samples};return r[l]=g,localStorage.setItem(this.trackKey,JSON.stringify(r)),this.samples=[],n.unsaved=!1,n.revision++,Response.json({file:g})}else{if(!Object.hasOwn(r,d))throw Error("轨迹不存在");e==="DELETE"?delete r[d]:r[d].name=i.name,localStorage.setItem(this.trackKey,JSON.stringify(r))}return Response.json({})}if(a==="/api/examples")return fetch("./web-assets/examples.json");if(a.startsWith("/api/examples/")&&e==="GET")return fetch("./web-assets/"+a.split("/").pop());if(a==="/api/projects"||a.startsWith("/api/projects/")){const r="web-project:"+a.slice(14);return e==="POST"?(localStorage.setItem(r,JSON.stringify(i)),Response.json({saved:i.name})):a==="/api/projects"?Response.json(Object.keys(localStorage).filter(d=>d.startsWith("web-project:")).map(d=>({name:decodeURIComponent(d.slice(12)),file:decodeURIComponent(d.slice(12))}))):new Response(localStorage.getItem(r))}throw Error("静态版不可用 "+a)}}async function bH(){var Ma;let a;const e=await fetch("/api/config").then(async s=>{if(!s.ok)throw new Error("无法读取机械臂配置");return s.json()}),i=e.robot,r=cr(i.id),d=s=>{const[h,M]=i.id==="piper"?[3,65]:[0,i.gripper_max];return s.gripper_width_limits??[h,Math.min(s.settings.gripper_max,M)]},n=s=>{const h=Math.min(s.gripper_effort,i.gripper_effort_max??1);return[Math.min(s.gripper_effort_default??.3,h),h]},l=()=>Array.from({length:i.dof},(s,h)=>h+1);let g=ua(i.id,e.gripper_command_unit);Mo(i.dof,i.home_q,d(e),i.id,g,n(e.settings)),xH(i.id,i.dof);const o=s=>document.querySelector(s),v=(s,h)=>{const M=o(s);M.textContent!==h&&(M.textContent=h)},T=s=>String(s??"").replace(/[&<>"']/g,h=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[h]),m=s=>`<i data-lucide="${s}" aria-hidden="true"></i>`,u=()=>In({icons:_S,attrs:{"stroke-width":1.6,width:17,height:17}});let _={schema:1,robot_id:i.id,name:"Hello "+i.name,program:[],poses:{}},y=e,p,O="",w="",R="",L,P="state",H=!1,C=null,A=!1,q=!1,X=[],it=!1,ot="",mt=[],zt=0,ht=0,pt=!0,T1=0,s1,Oe=0,y1,b2="",xt=localStorage.getItem("piper-angle-unit")||"deg";const f1=()=>xt=="rad"?"rad":"°",E1=s=>xt=="rad"?s*Math.PI/180:s,z1=s=>xt=="rad"?s*180/Math.PI:s,we=s=>E1(s).toFixed(xt=="rad"?3:1);let $1=500,be,A2,I2,$t=!1,b=null,N=null,Ht=!1,At=!1,R2="combined",C2="",Ae=null,k2=null,i1=!1,Z1=!1,Zt=null;const x1=i.id==="piper"?"piper-blocks-project-v1":"piper-blocks-project-v1-"+i.id,H2=16*1024*1024;let W1=!1,P2=!1;function o1(s){return{...s,poses:Object.fromEntries(Object.entries(s.poses||{}).map(([h,M])=>{const{thumbnail:f,thumbnailPoseKey:S,...I}=M;return[h,I]}))}}function N2(s){const h=JSON.stringify(s);if(new TextEncoder().encode(h).byteLength>H2)throw new Error("含预览图的工程文件超过 16 MiB，请减少姿态图片或拆分工程。");return h}o("#app").innerHTML=`
 <header class="topbar"><a class="brand" href="/" aria-label="Piper Blocks 首页"><img src="/agilex-logo-cn.png" alt="松灵机器人 AGILE·X" width="420" height="129"><span class="brand-name">${T(i.name)} <b>Blocks</b></span></a><span class="header-divider"></span><label class="robot-picker"><span>机械臂</span><span class="robot-select-wrap"><select id="robot-select" aria-label="选择机械臂">${y.robots.map(s=>`<option value="${T(s.id)}" ${s.id===i.id?"selected":""}>${T(s.name)} · ${s.dof} 轴</option>`).join("")}</select></span></label><button id="project-title" class="project-title" title="重命名工程">Hello Piper ${m("chevron-down")}</button><span id="save-indicator" class="saved">已保存到本机</span><div class="top-spacer"></div><button id="courses" class="quiet" title="配套课程" aria-label="配套课程">${m("graduation-cap")} 课程</button><button id="examples" class="quiet">${m("library-big")} 示例库</button><button id="files" class="icon-button" title="工程文件">${m("folder-open")}</button><button id="theme" class="icon-button" title="切换主题">${m("sun-moon")}</button><button id="settings" class="icon-button" title="设置">${m("settings-2")}</button><button id="estop" class="estop" title="软件急停 · 空格 / Esc">${m("octagon-pause")} <span>急停</span><kbd>Esc</kbd></button></header>
 <section class="controlbar"><div class="mode-switch" role="group" aria-label="运行模式"><button data-mode="sim" class="active">${m("box")} 仿真</button><button data-mode="real" title="完成实机验收后可用">${m("bot")} 真机</button></div><span class="control-divider"></span><button id="run" class="primary">${m("play")} <span>仿真运行</span><kbd>F5</kbd></button><button id="pause" class="quiet" title="暂停 / 继续 · F6">${m("pause")} <span>暂停</span></button><button id="step" class="quiet" title="执行下一块积木 · F10">${m("step-forward")} 单步</button><button id="stop" class="quiet" title="停止 · Shift+F5">${m("square")} 停止</button><label class="speed-control"><span id="speed-label">速度</span> <input id="speed" type="range" min="10" max="50" step="1" value="30"><output id="speed-value">30%</output></label><label class="loop-control" title="有限次循环；受总时长限制"><input id="loop" type="checkbox">${m("repeat")} <input id="cycles" type="number" value="3" min="1" max="1000" aria-label="循环次数">次</label><div class="top-spacer"></div><button id="connection" class="connection"><span class="status-dot"></span><span id="connection-text">正在连接服务</span>${m("chevron-down")}</button></section>
 <div id="banner" class="banner hidden" role="alert"></div><div id="readonly" class="readonly hidden">${m("eye")} 另一窗口拥有控制权，本窗口只读。<button id="takeover">接管并停止旧程序</button></div>
 <main class="workbench">
  <section class="pane editor-pane" aria-label="积木编辑器"><div class="pane-header"><h2>${m("blocks")} 编排程序</h2><span class="ai-menu-wrap"><select id="ai-menu" aria-label="编程方式"><option value="blockly" selected>Blockly</option><option value="ai">AI 编程</option></select></span><select id="level" aria-label="积木难度"><option value="beginner">入门</option><option value="standard">标准</option><option value="advanced">高级</option></select><div class="top-spacer"></div><button id="search" class="icon-button" title="搜索积木 · Ctrl+K">${m("search")}</button><button id="json-editor" class="icon-button" title="键盘编辑工程 JSON">${m("file-code-2")}</button><button id="arrange" class="icon-button" title="整理积木">${m("list-tree")}</button><button id="editor-max" class="icon-button" title="最大化积木区">${m("maximize-2")}</button></div><div id="blockly"></div><section id="ai-workspace" class="hidden" aria-label="AI 编程面板"><nav class="ai-workspace-nav" aria-label="AI 编程功能"><button type="button" id="ai-compose">编写需求</button><button type="button" id="ai-open-settings">API 设置</button><button type="button" id="ai-open-restore">恢复上次程序</button></nav><div id="ai-screen"></div></section><div class="editor-footer"><span id="block-count">0 个积木</span><span id="project-unit-context" class="hidden" title="此工程保留原力度单位，若要使用当前工位单位，可在工程文件中新建并重新填写夹爪动作。"></span><span>点参数填写 · 拖入值积木替换</span><button id="undo" title="撤销 · Ctrl+Z">${m("undo-2")}</button><button id="redo" title="重做 · Ctrl+Y">${m("redo-2")}</button></div><div class="resize-handle" data-resize="editor"></div></section>
  <section class="pane viewer-pane" aria-label="机械臂三维视图"><div class="pane-header"><h2>${m("scan")} 运动预演</h2><span id="mode-pill" class="mode-pill">仿真 · 不连接硬件</span><div class="top-spacer"></div><button id="view-options" class="icon-button" title="辅助显示">${m("sliders-horizontal")}</button><button id="viewer-max" class="icon-button" title="最大化三维视图">${m("maximize-2")}</button></div><div class="stage-wrap"><div id="stage"></div><div class="model-label"><span>${T(i.name)}</span><small>${i.dof} 轴${i.id==="midi"?"机械臂 · Modelv3":"协作机械臂 · 平行夹爪"}</small></div><div class="view-cube" aria-label="相机视角"><button data-view="front">前</button><button data-view="top">顶</button><button data-view="side">侧</button><button data-view="iso" class="isometric">等轴</button></div><div class="view-legend"><span class="legend-ghost"></span>幽灵 · 预演<span class="legend-real"></span>实体 · 真实反馈</div><div class="axis-legend" aria-label="坐标轴 X 红色 Y 绿色 Z 蓝色"><span>坐标轴</span><span class="axis-x">X 红</span><span class="axis-y">Y 绿</span><span class="axis-z">Z 蓝</span></div><div id="model-loading" class="model-loading">${m("loader-circle")} 加载本地模型</div><div class="viewer-actions"><button id="view-model-zero" type="button" title="仿真执行关节归零；真机先规划并预演">归零</button><div class="gizmo-switch" role="group" aria-label="末端拖动"><button id="gizmo-all" aria-pressed="false" title="拖动箭头平移 TCP，拖动圆环调整朝向">${m("move-3d")} 六轴手柄</button><button id="gizmo-translate" aria-pressed="false" title="锁定拖动起点的 TCP 朝向，只沿 XYZ 平移">${m("move")} 三轴平移</button></div><button id="sync-real">${m("refresh-cw")} 同步真机</button><button id="record-ghost">${m("bookmark-plus")} 记录姿态</button></div><div class="stage-footer"><span id="tcp-coordinate">TCP —</span><span id="fps">— fps</span><span id="stage-quat" title="四元数 [x, y, z, w]"></span></div></div><div class="viewer-note">${m("info")} 拖动旋转视角 · 右键平移 · 抓住末端自由拖动 · 点选连杆拖关节环</div><div class="resize-handle" data-resize="viewer"></div></section>
  <aside class="pane inspector"><nav class="tabs" aria-label="信息面板"><button data-tab="state" class="active">状态</button><button data-tab="poses">姿态</button><button data-tab="logs">日志</button>${i.id!=="midi"?'<button data-tab="vision">mujoco</button>':""}<button data-tab="python" id="python-tab">Python</button></nav><div id="panel" class="panel-content"></div><div class="inspector-footer"><span id="source-label">模拟反馈</span><span id="delay">本地服务</span></div></aside>
 </main>
 <footer class="timeline"><button id="replay" class="icon-button" title="回放仿真轨迹">${m("rotate-ccw")}</button><div class="timeline-label"><strong id="run-status">准备就绪</strong><small id="time-label">0.0 / 0.0 s</small></div><div class="timeline-track"><div id="timeline-segments"></div><input id="scrub" type="range" min="0" max="1000" value="0" aria-label="回放时间轴"><div id="playhead"></div></div><span id="timeline-tip">先在屏幕上看见，再让真机动</span><span id="cycle-label"></span></footer>
 <div id="toast" role="status" class="toast hidden"></div><dialog id="dialog"><header class="classroom-dialog-head"><h2 id="dialog-title"></h2><button type="button" id="dialog-estop">软件急停</button><form method="dialog" class="dialog-head"><button class="icon-button" aria-label="关闭">${m("x")}</button></form></header><div id="dialog-body"></div></dialog><input id="import-file" type="file" accept=".json,.piper.json" hidden>
`,u();const Ut=()=>ua(i.id,(p==null?void 0:p.gripper_command_unit)??y.gripper_command_unit),L1=()=>p?p.protocol_info??null:y.protocol_info??null,S1=new mr({state:()=>p,robot:()=>i,settings:()=>y.settings,widthLimits:()=>d(y),commandUnit:Ut,protocol:L1,controlled:()=>W()&&(L==null?void 0:L.readyState)===WebSocket.OPEN,hardwareConfigured:()=>!!y.hardware_requested,send:z,notify:k}),$=new MH(o("#blockly"),()=>Object.keys(_.poses));let E;try{E=new An(o("#stage"),i),E.onError=s=>{o("#model-loading").textContent=s,k(s,"error")},E.onReady=()=>{o("#model-loading").classList.add("hidden"),performance.mark("piper-model-ready"),E.poses(_.poses),_t.ensureAll(),Ve()}}catch(s){throw o("#model-loading").textContent="WebGL 不可用，请在浏览器启用硬件加速。",s}async function Ie(s){const{openParcel:h}=await sr(async()=>{const{openParcel:M}=await import("./parcel-lab-C01mD_5a.js");return{openParcel:M}},__vite__mapDeps([0,1,2,3,4]));await h(i.id,s,St,()=>!!ee()&&!a)}const n1=new vr({state:()=>p,controlled:W,api:St,openFactory:()=>Ie(!0)});let V2;const Re=new Set,_t=new LH({getPoses:()=>_.poses,ready:()=>E.loaded,show:s=>E.setPoseReference(s),render:s=>E.renderPoseThumbnail(s),saved:(s,h)=>{an(s,h),clearTimeout(V2),V2=window.setTimeout(()=>Mt(),200)},error:(s,h)=>{Re.has(s)||(Re.add(s),I1({t:Date.now()/1e3,level:"warning",msg:`姿态“${s}”缩略图生成失败：${String(h)}`}))}}),O1=document.createElement("div");O1.id="pose-reference-bar",O1.className="pose-reference-bar hidden",O1.innerHTML='<div><strong id="pose-reference-label"></strong><small>仅模型参考 · 不移动机械臂</small></div><button id="exit-pose-reference" type="button">回到编辑</button>',o(".stage-wrap").before(O1),o("#exit-pose-reference").onclick=()=>Et();function tn(){return _t.reference!==null}function en(){return _t.snapshot()}function Ce(s,h,M){try{_t.show(s,h,M),Zt=M??null,ke(),lt(!0)}catch(f){k(String(f),"error")}}function Et(){tn()&&(_t.exit(),!A&&p&&E.setState(p),ke(),lt(!0))}function ke(){const s=_t.reference;O1.classList.toggle("hidden",!s),o("#pose-reference-label").textContent=s?s.key?`姿态浏览 · ${s.label}`:s.label:"",o("#exit-pose-reference").textContent=A?"回到轨迹回放":"回到编辑",document.body.classList.toggle("pose-reference-active",!!s),document.querySelectorAll("[data-pose]").forEach(h=>{var f;const M=!!(s!=null&&s.key)&&h.dataset.pose===s.key;h.classList.toggle("selected",M),h.dataset.previewing=String(M),(f=h.querySelector(".pose-preview-trigger"))==null||f.setAttribute("aria-pressed",String(M))})}function an(s,h){var M;if(P==="poses"){for(const f of document.querySelectorAll("[data-pose]"))if(f.dataset.pose===s){const S=f.querySelector(".pose-thumbnail");S&&(S.src=h.thumbnail||"",S.classList.remove("hidden")),(M=f.querySelector(".pose-thumbnail-pending"))==null||M.classList.add("hidden")}}}function He(){return'<label class="form-field classroom-code">真机解锁码<input id="motion-pin" type="text" maxlength="32" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="见 README 开头，区分大小写"></label>'}function sn(){const s=document.querySelector("#motion-pin");s&&(s.value="")}function Pe(){const s=document.querySelector("#motion-pin");if(!s)return;if(!s.value.trim())return k("请输入 README 中的固定解锁码。","error"),s.focus(),null;const h=s.value.trim();return s.value="",h}function J1(s,h){z(s)}const Tt=new vH;Tt.configureJoints(i.dof);const Y1=new mH({state:()=>p,owner:()=>!!O&&W()&&(L==null?void 0:L.readyState)===WebSocket.OPEN,api:St,notify:k,nameFile:dn,confirmReplay:ln,confirmDelete:pn,setTracks:s=>$.setTracks(s),insert:s=>{if(W())try{$.insertTrajectory(s),k("轨迹已加入程序。")}catch(h){k(String(h),"error")}}}),w1=new uH({browserSimulation:()=>!!a,simulate:s=>z({type:"run",project:s}),robot:i.id,api:St,notify:k,download:Ue,owner:()=>!!O&&W()&&(L==null?void 0:L.readyState)===WebSocket.OPEN,project:()=>{const s=o1(It());return delete s.workspace,delete s.target,s},state:()=>p,confirm:aa,locate:s=>{$.highlight(s),$.workspace.centerOnBlock(s)},beforeRun:()=>{Et(),A=!1,Nt(),E.clearTrail(),E.clearFailure()}});$.onSelect=s=>w1.select(s);const G=new gH(z);G.onSequence=s=>E.noteInputSequence(s),G.canTransmit=()=>dt()&&L.bufferedAmount<65536;let Ne;G.onChange=()=>{if(!E.dragging){lt();return}Ne===void 0&&(Ne=requestAnimationFrame(()=>{Ne=void 0,lt()}))},G.onTimeout=()=>{b&&(o("#target-status").textContent="求解尚未返回，可继续调整目标或重置。")},E.onIK=(s,h)=>{if((p==null?void 0:p.mode)==="real"){if(!Jt())return;z({type:"ik",xyz:s,quat:h||E.target.quaternion.toArray()});return}dt()&&b&&(A=!1,E.setTeachingPreview(null),G.pose(s,h||E.target.quaternion.toArray()))},E.onRealDragStep=s=>Jt()?(z({type:"tcp_drag",...s}),!0):!1,E.onRealDragEnd=s=>{(L==null?void 0:L.readyState)===WebSocket.OPEN&&W()&&z({type:"tcp_drag_end",drag_id:s})},E.onRealDragInterrupted=s=>k(s,"error"),E.onJointTarget=s=>{if((p==null?void 0:p.mode)==="real"){if(!Jt())return;z({type:"set_ghost",q:s});return}dt()&&b&&(A=!1,E.setTeachingPreview(null),G.joints(s))},E.onPositionSample=s=>{var h;(p!=null&&p.vision||((h=p==null?void 0:p.joint_trajectory)==null?void 0:h.source)==="simulated_joints")&&(b==null?void 0:b.source)==="sim"&&G.dragging&&dt()&&G.joints(s)},E.onPositionCommit=(s,h,M)=>{(p==null?void 0:p.mode)!=="sim"||(b==null?void 0:b.source)!=="sim"||!dt()||(G.commitDragJoints(s),(h>2||(M??0)>.5)&&k(`已提交当前逼近姿态，位置偏差 ${h.toFixed(1)} mm${M===void 0?"":`，朝向偏差 ${M.toFixed(2)}°`}，等待校验。`))};let D2=0;E.onPositionProgress=(s,h)=>{performance.now()-D2<80||(D2=performance.now(),o("#target-latency").textContent=`位置偏差 ${s.toFixed(1)} mm${h===void 0?"":` · ${h.toFixed(2)}°`}`)},E.onElbow=s=>{!b||!dt()||(A=!1,E.setTeachingPreview(null),G.elbow(s))},E.onJointSelected=s=>{Tt.setJoint(s),lt(!0)},E.onTargetGesture=s=>{A=!1,G.setDragging(s),s&&E.setTeachingPreview(null),lt(!0)},E.onGizmoMode=s=>{o("#gizmo-all").setAttribute("aria-pressed",String(s==="combined")),o("#gizmo-translate").setAttribute("aria-pressed",String(s==="translate"))};function U2(s){E.lockTranslationOrientation=s==="translate",E.showGizmo(s)}Tt.onToggle=()=>{pt=!1,b?(z({type:"target_clear"}),Nt()):b1()},Tt.onReset=()=>b1(),Tt.onRecover=()=>F2(),Tt.onPlan=()=>{Et(),Wt()&&(At=!0,z({type:"target_plan",target_id:b.id,seq:b.seq,kind:Tt.kind,speed:100}),o("#target-plan-info").textContent="正在校验并规划完整轨迹…")},Tt.onRehearse=()=>{Et(),N&&(A=!1,z({type:"plan_rehearse",plan_id:N.id}))},Tt.onExecute=nn,Tt.onAdd=on,Tt.onPose=s=>{if(!b||!dt())return;const h=new e2().setFromEuler(new re(...s.slice(3).map(M=>Bt.degToRad(z1(M))),"ZYX"));E.target.position.fromArray(s.slice(0,3).map(M=>M/1e3)),E.target.quaternion.copy(h),G.pose(s.slice(0,3),h.toArray())},Tt.onSelectJoint=s=>{E.selectJoint(s),lt(!0)},Tt.onJoint=(s,h)=>{var f,S;if((p==null?void 0:p.mode)==="real"){if(!Jt())return;const I=[...((f=p.real)==null?void 0:f.q)||p.q];I[s-1]=z1(h),z({type:"set_ghost",q:I});return}if(!b||!dt())return;const M=[...((S=G.intent)==null?void 0:S.type)==="target_joints"?G.intent.q:b.q];M[s-1]=z1(h),G.joints(M)},u();function Ve(){pt&&$t&&E.loaded&&p&&dt()&&(pt=!1,(!b||b.status==="invalid")&&b1())}function dt(){var s;return W()&&(L==null?void 0:L.readyState)===WebSocket.OPEN&&!E.hasPoseReference&&!(p!=null&&p.estop)&&!((s=p==null?void 0:p.vision)!=null&&s.collision)&&!["running","paused"].includes((p==null?void 0:p.run.status)||"")}function Wt(){return!!b&&dt()&&!E.dragging&&!G.waiting&&b.status==="valid"&&b.solved_seq===b.seq&&b.solution_seq===b.seq&&b.seq>=G.seq&&(N==null?void 0:N.status)!=="rehearsing"}function b1(s="auto",h="combined"){if(!dt()){k("先取得控制权并停止当前执行，再编辑虚拟目标。");return}A=!1,At=!1,k2=(b==null?void 0:b.id)||null,Ht=!0,R2=h,G.clear(),E.setTeachingPreview(null),z({type:"target_begin",source:s,sync_sim:s==="real"&&(p==null?void 0:p.mode)==="sim"})}function Nt(){Ae=(b==null?void 0:b.id)||Ae,b=null,N=null,Ht=!1,At=!1,G.clear(),E.clearTeaching(),lt(!0)}function F2(){const s=b;!s||Ht||G.id!==s.id||E.dragging||!dt()||(G.releasedGesture=null,At=!1,E.setTeachingPreview(null),E.anchorGoalHandle(s.q),G.restore(s.q),lt(!0))}function B2(s,h=!1){if(!s){h&&!Ht&&Nt();return}if(Ht&&s.id===k2||s.id===Ae)return;const M=(b==null?void 0:b.id)!==s.id;if(!M&&b){const S=b,I=s.continuation_step??0,U=S.continuation_step??0;if(s.seq<S.seq||I<U||s.solved_seq<S.solved_seq||s.solution_seq<S.solution_seq||s.seq===S.seq&&s.status==="solving"&&S.status!=="solving"||!Ht&&G.id===s.id&&I===U&&s.seq===S.seq&&s.solved_seq===S.solved_seq&&s.solution_seq===S.solution_seq&&s.status===S.status&&s.reason===S.reason)return}M&&(N=null,E.clearTeaching()),(M||G.id!==s.id)&&G.begin(s.id,s.seq,s),b=s,G.receive(s),E.setTeachingTarget(s),E.setInteractionPermission(dt()||Jt()),(M||Ht)&&(Ht=!1,U2(R2),E.poses(_.poses)),N&&(N.target_id!==s.id||N.seq!==s.seq)&&(N={...N,status:"invalid"},E.setTeachingPreview(null));const f=G.releasedGesture;f&&f.id===s.id&&f.seq===s.seq&&s.solved_seq===s.seq&&G.seq===s.seq&&!E.dragging&&!G.dragging&&s.status!=="solving"&&(G.releasedGesture=null,s.status==="invalid"&&s.solution_seq<s.seq&&!Ht&&dt()&&(F2(),k("松手位置无有效解，手柄已退回最近可达姿态，可继续拖动。"))),lt(M)}function q2(s,h=!1){s&&(!b||s.target_id!==b.id||s.seq!==b.seq||h&&(N==null?void 0:N.id)===s.id&&s.status!=="invalid"||(N=(N==null?void 0:N.id)===s.id?{...N,...s,trace:s.trace||N.trace}:s,s.status==="invalid"&&(E.setTeachingPreview(null),At=!1),s.trace&&(C={duration:s.duration,trace:s.trace,steps:[{block:"target-motion",op:"目标轨迹",start:0,duration:s.duration}]},ea()),At&&s.status==="ready"&&(At=!1,z({type:"plan_rehearse",plan_id:s.id})),lt(!0)))}function lt(s=!1){var Gt,Kt,Qt,ga,va;const h=performance.now(),M=W()&&(L==null?void 0:L.readyState)===WebSocket.OPEN;E.setInteractionPermission(dt()||Jt());const f=o("#sync-real"),S=p==null?void 0:p.real,I=((Gt=p==null?void 0:p.comparison)==null?void 0:Gt.source)==="hardware"&&p.comparison.fresh?p.comparison.outside_software_limits??p.comparison.outside_urdf??[]:[],U=D1(S,((Kt=L1())==null?void 0:Kt.protocol)==="V3").width;f.disabled=!dt()||!(S!=null&&S.connected)||!ce(S==null?void 0:S.feedback_age_ms)||!!(S!=null&&S.error)||U===null||I.length>0,f.title=I.length?"实际 "+I.map(C1=>"J"+C1).join("、")+" 角度超出软件关节范围，无法同步":U===null?"等待毫米开度与关节反馈":"用当前实机反馈设置仿真起点";const B=o("#view-model-zero");B.disabled=!M||!p||p.mode==="observe"||p.estop||E.dragging||["running","paused"].includes(p.run.status)||(N==null?void 0:N.status)==="rehearsing";const J=[!!(p!=null&&p.vision),b==null?void 0:b.id,b==null?void 0:b.seq,b==null?void 0:b.solved_seq,b==null?void 0:b.continuation_step,b==null?void 0:b.status,N==null?void 0:N.id,N==null?void 0:N.status,G.seq,G.waiting,M,p==null?void 0:p.mode,p==null?void 0:p.estop,p==null?void 0:p.run.status,(Qt=p==null?void 0:p.real)==null?void 0:Qt.connected,xt,E.selectedJoint,E.dragging,E.hasPoseReference].join("|");if(!s&&J===C2)return;if(!s&&h-Oe<50){y1===void 0&&(y1=window.setTimeout(()=>{y1=void 0,lt()},50-(h-Oe)));return}clearTimeout(y1),y1=void 0,Oe=h,C2=J;let Z=null;if(b){const C1=new re().setFromQuaternion(E.target.quaternion,"ZYX");Z=[...E.target.position.toArray().map(Je=>Je*1e3),...[C1.x,C1.y,C1.z].map(Je=>E1(Bt.radToDeg(Je)))]}Tt.update(b,N,p,M&&!E.hasPoseReference,G.waiting||!!b&&G.seq>b.solved_seq,Z,xt,(y==null?void 0:y.limits)||[],E.dragging);const tt=o("#record-ghost");tt.disabled=p!=null&&p.vision?!M||!!p.err:b?!Wt():!M,(ga=document.querySelector(".viewer-pane"))==null||ga.classList.toggle("teaching-active",!!b);const at=(p==null?void 0:p.mode)!=="sim"&&!!((va=p==null?void 0:p.real)!=null&&va.connected)&&!E.hasPoseReference,gt=!!(p!=null&&p.vision)&&E.positionDragActive,Rt=o(".view-legend"),yt=[(b==null?void 0:b.source)||"program",at,!!(p!=null&&p.vision),gt].join("|");Rt.dataset.legendKey!==yt&&(Rt.dataset.legendKey=yt,Rt.innerHTML=p!=null&&p.vision?gt?'<span class="legend-real"></span>实体 · 拖拽目标 <span class="legend-ghost"></span>虚影 · MuJoCo 反馈':'<span class="legend-ghost"></span>虚影 · 目标 <span class="legend-real"></span>实体 · MuJoCo 反馈':at?'<span class="legend-real"></span>实体 · 真机反馈':'<span class="legend-real"></span>仿真姿态<span class="legend-ghost"></span>真机反馈')}function on(){if(Et(),!Wt()){k("请等待当前目标求解成功。");return}try{const s=It();let h=Object.keys(s.poses).length+1;for(;s.poses["示教目标 "+h];)h++;const M="示教目标 "+h;s.poses[M]={q:[...b.q],gripper:b.gripper},(!s.program.length||s.program[0].op!=="enable")&&s.program.unshift({op:"enable"}),s.program.push({op:Tt.kind==="linear"?"linear_pose":"movej",pose:M}),delete s.workspace,Lt(s),k("当前目标已记录并加入程序末尾。")}catch(s){k(String(s),"error")}}function nn(){if(Et(),!Wt()||(b==null?void 0:b.source)!=="real"||(N==null?void 0:N.status)!=="rehearsed")return;const s=N;nt(s.purpose==="return_zero"?"执行已预演的归零动作":"执行已预演的目标轨迹",`${s.purpose==="return_zero"?"<p>按当前软件限位计算的归零目标（°）为 "+s.goal.q.map(M=>M.toFixed(2)).join(" / ")+"。</p>":""}<p>将从真机当前反馈位置执行已预演的 <strong>${s.duration.toFixed(2)} 秒</strong>轨迹。执行前会检查并等待使能反馈。</p><div class="range-grid">${s.ranges.map((M,f)=>`<div><span>J${f+1}</span><b>${M[0].toFixed(1)}° ～ ${M[1].toFixed(1)}°</b></div>`).join("")}</div><label class="check-row"><input id="target-confirm-area" type="checkbox">周围无人、无障碍，负载与安装已核对；实体急停可触及</label><p class="muted">此规划检查限位和工作空间；不包含碰撞检测。</p>${p!=null&&p.motion_unlocked?"":He()}<div class="dialog-actions"><button id="target-confirm-cancel">返回</button><button id="target-confirm-execute" class="primary orange" disabled>${p!=null&&p.motion_unlocked?"执行本次":"解锁并执行本次"}</button></div>`);const h=()=>{o("#target-confirm-execute").disabled=!o("#target-confirm-area").checked};o("#target-confirm-area").onchange=h,o("#target-confirm-cancel").onclick=K,o("#target-confirm-execute").onclick=()=>{if((N==null?void 0:N.id)!==s.id||!Wt()){K(),k("目标已变化，请重新预演。");return}const M=Pe();M!==null&&(K(),z({type:"plan_execute",plan_id:s.id,mode:"real",confirmed:!0,unlock_code:M}))}}new URL(location.href).searchParams.get("qa")==="1"&&Object.defineProperty(window,"__piperQA",{value:Object.freeze({getRobot:()=>structuredClone(i),getPoseReference:en,getHandleScreenPositions:()=>E.getHandleScreenPositions(),getTarget:()=>b?structuredClone({...b,marker_xyz:E.target.position.toArray().map(s=>s*1e3),marker_quat:E.target.quaternion.toArray(),local_seq:G.seq,stream_pending:G.waiting}):null,getPlan:()=>N?structuredClone(N):null,getState:()=>p?structuredClone(p):null,getRenderedState:()=>E.getRenderedState(),startRenderCapture:(s=1800)=>E.startRenderCapture(s),stopRenderCapture:()=>E.stopRenderCapture()})});function k(s,h="info"){const M=o("#toast");M.textContent=s,M.className="toast "+h,clearTimeout(A2),A2=window.setTimeout(()=>M.classList.add("hidden"),5e3)}function nt(s,h){o("#dialog-title").textContent=s,o("#dialog-body").innerHTML=h,u();const M=o("#dialog");M.open||M.showModal()}function G2(){const s=o("#dialog");if(s.dataset.onboarding==="1"){try{localStorage.setItem("piper-onboarded","1")}catch{}delete s.dataset.onboarding}}function K(){G2(),o("#dialog").close()}o("#dialog").addEventListener("close",()=>{G2(),sn()});function r1(s,h,M,f){nt(s,`<p>${h}</p><div class="dialog-actions"><button id="cancel-dialog">返回</button><button id="confirm-dialog" class="primary">${M}</button></div>`),o("#cancel-dialog").onclick=K,o("#confirm-dialog").onclick=()=>{K(),f()}}function z(s){["stop","pause","estop","set_mode","takeover"].includes(s.type)&&S1.cancelPending();const h=s.project?{...s,project:o1(s.project)}:s;if(a&&s.type!=="heartbeat"){a.send(JSON.stringify(h));return}if(!["drive","pick","sense","joints","grip","freeze"].includes(s.type)){if(!L||L.readyState!==WebSocket.OPEN){k("服务未连接。请确认 start.sh 仍在运行。","error");return}L.send(JSON.stringify(h))}}function W(){return O===R}function Jt(){var s;return(p==null?void 0:p.mode)==="real"&&W()&&(L==null?void 0:L.readyState)===WebSocket.OPEN&&!(p!=null&&p.estop)&&!["running","paused"].includes(((s=p==null?void 0:p.run)==null?void 0:s.status)||"")}function It(){return{...$.compile(_),robot_id:i.id,target:b?{q:[...b.q],gripper:b.gripper}:null,...i.id==="piper_x"?{gripper_effort_unit:g}:{}}}function j2(){const s=o("#project-unit-context");if(!s)return;const h=i.id==="piper_x"&&g!==Ut();s.classList.toggle("hidden",!h),h&&(s.textContent="工程夹爪 "+g+" · 工位 "+Ut())}function De(s){g=s,$.setGripperUnit(s),j2()}function Mt(){if(!(it||!$t||!W())){if(Q1!==null)try{localStorage.setItem(x1+"-retired-grasp",Q1),Q1=null}catch{o("#save-indicator").textContent="本机空间不足，当前工程未保存";return}try{_=It()}catch{_={..._,workspace:$.serialize()}}try{localStorage.setItem(x1,JSON.stringify(_)),H=!1,Object.values(_.poses).every(ye)&&(W1=!1),o("#save-indicator").textContent=W1?"工程已保存 · 预览图可重建":"已保存到本机",o("#save-indicator").title=W1?"完整程序、工作区和姿态已保存；预览图按全部关节角度与夹爪开度重新生成。":""}catch{try{localStorage.setItem(x1,JSON.stringify(o1(_))),H=!1,W1=!0,o("#save-indicator").textContent="工程已保存 · 预览图刷新后重建",o("#save-indicator").title="本机图片缓存空间不足。程序、工作区、关节与夹爪数据均已保存；刷新后会重建预览图。",P2||(P2=!0,k("图片缓存空间不足，完整工程已保存；预览图会在刷新后按姿态重建。"))}catch{H=!0,o("#save-indicator").textContent="未保存到本机",k("本机存储已满，请下载工程文件。","error")}}}}function K1(){it||(w1.changed(),i.id==="piper_x"&&g!==Ut()&&!$.workspace.getAllBlocks(!1).some(s=>["p_gripper","p_open","p_close"].includes(s.type))&&De(Ut()),p!=null&&p.motion_unlocked&&W()&&z({type:"motion_lock"}),H=!0,o("#save-indicator").textContent="有未保存修改",o("#block-count").textContent=$.workspace.getAllBlocks(!1).length+" 个积木",C=null)}$.onChange=K1,$.onListExample=()=>{if(!$t||!W()||["running","paused"].includes((p==null?void 0:p.run.status)||"")){k("请在可编辑的空闲窗口中插入示例。");return}try{$.insertListExample(),k("J1 逐点巡检已加入程序末尾。可先用仿真运行。")}catch(s){k(String(s),"error")}};let Q1=null;function X2(s){const h=M=>Array.isArray(M)&&M.some(f=>f&&typeof f=="object"&&(f.op==="grasp_check"||h(f.body)||h(f.then)||h(f.else)));return(s==null?void 0:s.simulation_scene)==="grasp-table-v1"||h(s==null?void 0:s.program)||Object.values((s==null?void 0:s.functions)||{}).some(M=>h(M==null?void 0:M.body))}function Lt(s,h=!0){if(X2(s)){k("此工程使用已移除的桌面方块核验实验。","error");return}if((s.robot_id||"piper")!==i.id){k("该工程属于另一种机械臂，请先在顶栏切换机械臂。","error");return}if(Object.values(s.poses||{}).some(M=>!Array.isArray(M.q)||M.q.length!==i.dof)){k("姿态关节数量与当前机械臂不符。","error");return}if(p&&["running","paused"].includes(p.run.status)){k("请先停止当前程序再打开工程。");return}it=!0;try{if(s.schema!=1||!Array.isArray(s.program)||!s.poses)throw new Error("文件不是受支持的 .piper.json 工程。");a==null||a.unpack(s);const M=ma(s,i.id,Ut());Et(),Zt=null,Re.clear(),De(M),_={...s,robot_id:i.id,...i.id==="piper_x"?{gripper_effort_unit:M}:{}},o("#project-title").innerHTML=T(_.name)+m("chevron-down"),$.load(_),z2(_.level&&_.level>=3?"advanced":_.level==2?"standard":"beginner"),C=null,A=!1,E.clearTrail(),E.poses(_.poses),_t.ensureAll(),Vt()}catch(M){k(String(M),"error")}finally{it=!1,u(),K1(),h&&Mt()}}function z2(s){o("#level").value=s,$.setLevel(s),o("#python-tab").classList.remove("hidden")}async function St(s,h="GET",M,f){const S=h==="POST"&&["/api/python/source","/api/python/teaching-package"].includes(s),I=h==="GET"&&s.startsWith("/api/examples");if(a&&!S&&!I)return a.api(s,h,M);const U=await fetch(s,{method:h,signal:f,cache:I?"no-store":"default",headers:{"Content-Type":"application/json","X-Piper-Session":w},...M?{body:JSON.stringify(M)}:{}});if(!U.ok){const B=await U.json();throw new Error(B.msg||B.detail||"请求失败")}return U}function Ue(s,h,M="application/json"){const f=document.createElement("a");f.href=URL.createObjectURL(new Blob([h],{type:M})),f.download=s,f.click(),setTimeout(()=>URL.revokeObjectURL(f.href),1e3)}let te,$2=0,Fe=!1;function ee(){var h,M;const s=te;return L.readyState===WebSocket.OPEN&&O&&(s==null?void 0:s.owner)===O&&performance.now()-$2<1e3&&s.mode==="sim"&&!s.vision&&!s.estop&&!["running","paused"].includes(s.run.status)&&!((h=s.joint_trajectory)!=null&&h.recording)&&!((M=s.joint_trajectory)!=null&&M.unsaved)}function Z2(){if(a){if(a.hasRecording||p!=null&&p.estop||!ee()){k("请保存轨迹，并确认服务已连接、拥有控制权且处于空闲仿真。","error");return}a.dispose(),a=void 0,Nt(),se(),p=void 0,pt=!1,E.setInteractionPermission(!1),qe(te),Yt("state")}}async function Be(s="desk"){if(!(Fe||a)){Fe=!0;try{if(!ee()||E.dragging||(N==null?void 0:N.status)==="rehearsing")throw Error("请先取得控制权，退出原生工位，并切换到空闲仿真。");const h=await fetch("./web-assets/"+(i.id==="piper"?"":i.id+"/")+"manifest.json");if(!h.ok)throw Error("缺少网页场景资源，请先运行 backend.export_web 并重启服务。");const M=await h.json();if(!ee()||P!=="vision"||E.dragging||i.id==="midi"||M.config.robot.id!==i.id)throw Error("状态已变更，取消切换。");Mt(),S1.cancelPending(),n1.leave(),Nt(),se(),p=void 0,a=new wH(M,E,f=>k(f,"error"),Z2,s),a.onmessage=f=>{const S=JSON.parse(f.data);S.type!=="welcome"&&(S.type==="state"&&(S.owner=O),qe(S))},Vt()}catch(h){k(String(h),"error")}finally{Fe=!1}}}function W2(){{const s=new URL(location.href).searchParams.get("access")||"";L=new WebSocket(`${location.protocol=="https:"?"wss":"ws"}://${location.host}/ws${s?"?access="+encodeURIComponent(s):""}`),L.onopen=()=>{$1=500,clearInterval(be),be=window.setInterval(()=>z({type:"heartbeat",sent:performance.now()}),80)},L.onclose=()=>{te=void 0,a&&a.send('{"type":"stop"}'),S1.disconnected(),p!=null&&p.real&&(p.real={...p.real,connected:!1,feedback_age_ms:null,gripper_report_age_ms:null,gripper_feedback_age_ms:null,gripper_mode:null,gripper_angle_deg:null,gripper_effort:null,gripper_status_code:null,gripper_enabled:null,gripper_fault:null,flange_feedback_age_ms:null},p.comparison&&Object.assign(p.comparison,{fresh:!1,measured_q:null,delta_q:null,tcp_mm:null,rotation_deg:null}),E.setState(p)),(i1||(p==null?void 0:p.mode)==="real")&&(i1=!0,Z1=!0,ae(!!(p!=null&&p.estop))),p&&(p.motion_unlocked=!1),G.clear(),E.setInteractionPermission(!1),Ht=!1,At=!1,lt(!0),clearInterval(be),o("#connection-text").textContent="服务连接中断",o("#connection").classList.remove("connected"),clearTimeout(I2),I2=window.setTimeout(W2,$1),$1=Math.min(1e4,$1*2)}}L.onmessage=s=>{const h=JSON.parse(s.data);if(h.type==="state"&&(te=h,$2=performance.now()),a){h.type==="welcome"&&(O=h.client,w=h.session),h.type==="state"&&(h.estop||h.mode!=="sim"||h.owner!==O)&&a.send('{"type":"stop"}');return}qe(h)}}function qe(s){var h,M,f;switch(s.type){case"pong":ht=Math.max(0,performance.now()-s.sent);break;case"robot_selected":Mt(),$t=!1,location.reload();break;case"welcome":O=s.client,R=s.owner,w=s.session,Ge();break;case"ownership":R=s.owner,Ge();break;case"state":if(s.robot_id&&s.robot_id!==i.id){Mt(),$t=!1,location.reload();return}(!!(p!=null&&p.vision)!=!!s.vision||s.vision&&(p==null?void 0:p.vision)&&s.vision.time<p.vision.time)&&(se(),Nt(),pt=!0),(h=p==null?void 0:p.vision)!=null&&h.collision&&!((M=s.vision)!=null&&M.collision)&&(pt=!0),p=s,R=s.owner,rn();break;case"target_state":B2(s.target,!0);break;case"zero_done":Nt(),pt=!0,k(s.already_at_goal?"当前关节已在归零目标。":"归零动作完成。");break;case"target_plan":q2(s.plan);break;case"target_preview":N&&b&&N.id===s.plan_id&&b.seq===N.seq&&(E.setTeachingPreview(s.done?null:s.q,s.gripper),s.done||(o("#time-label").textContent=(s.progress*N.duration).toFixed(1)+" / "+N.duration.toFixed(1)+" s",o("#playhead").style.left=s.progress*100+"%"));break;case"target_error":(!s.target_id||s.target_id===(b==null?void 0:b.id))&&(G.reject(s.seq),At=!1,Ht=!1,(s.seq===void 0||s.seq>=G.seq)&&(o("#target-plan-info").textContent=s.msg,I1({t:Date.now()/1e3,msg:s.msg,level:"warning"})));break;case"run":(s.operation==="vision-grasp"||s.operation==="joint-trajectory")&&(s.status==="running"&&((p==null?void 0:p.run.operation)!==s.operation||!["running","paused"].includes(p==null?void 0:p.run.status))&&(se(),Nt()),["completed","error","stopped"].includes(s.status)&&(Nt(),pt=!0)),p&&(p.run=s),ta(s),lt();break;case"preview":C=s,ea();for(const I of s.warnings||[])I1({t:Date.now()/1e3,level:"warning",msg:I});(f=s.condition_checks)!=null&&f.some(I=>I.result==="unresolved_in_model")&&(o("#timeline-tip").textContent="模型中等待条件未成立，后续时间为估计",k("模型中等待条件未成立。实际执行将按反馈等待，超时会停止。")),q&&(q=!1,aa(s));break;case"error":k(s.msg,"error"),I1({t:Date.now()/1e3,msg:s.msg,level:"error"}),s.block&&$.error(s.block,s.msg),s.code=="IK_UNREACHABLE"&&(E.ikResult(!1),s.target&&E.showFailure(s.segment_start||(p==null?void 0:p.ee.slice(0,3))||s.target,s.target)),q=!1;break;case"log":I1(s);break;case"estop":ae(s.active),s.active&&(G.clear(),E.setInteractionPermission(!1)),lt(!0);break;case"settings":y.settings=s.settings,y.gripper_width_limits=s.gripper_width_limits,Mo(i.dof,i.home_q,d(y),i.id,g,n(s.settings)),$.setLevel($.level),$.validateNumbers(),k("设置已保存，之前的预演记录已失效。"),E.tcp=s.settings.tcp_mm.map(I=>I/1e3),E.setWorkspace(s.settings.workspace_min,s.settings.workspace_max,s.settings.table_z),P==="state"&&Vt();break;case"pose_recorded":_.poses[s.name]=s.pose,E.poses(_.poses),_t.ensure(s.name),Mt(),P=="poses"&&Vt();break;case"ik_result":E.ikResult(s.ok),s.ok&&E.clearFailure();break;case"tcp_drag_result":E.receiveRealDrag(s.drag_id,s.reached,!!s.error),s.error&&k(s.error,"error");break}}function J2(){const s=o("#robot-select"),h=!!a||!W()||["running","paused"].includes((p==null?void 0:p.run.status)||"")||(N==null?void 0:N.status)==="rehearsing";s.disabled!==h&&(s.disabled=h)}function Ge(){const s=!!R&&O!=R;o("#readonly").classList.toggle("hidden",!s),document.body.classList.toggle("is-readonly",s);for(const h of document.querySelectorAll("#run,#pause,#step,[data-mode],#json-editor,#arrange,#undo,#redo,#project-title,#settings"))h.disabled=s;$.workspace.options.readOnly=s,J2(),s&&(G.clear(),At=!1,E.setInteractionPermission(!1)),lt()}function ae(s){s&&(i1=!1,Z1=!1),document.body.classList.toggle("estopped",s),v("#estop span",s?"解除急停":"急停"),o("#dialog-estop").disabled=s,o("#banner").classList.toggle("hidden",!s&&!i1),s?v("#banner","软件急停已锁存。请在现场检查机械臂是否停稳。"):i1&&v("#banner",Z1?"通信曾中断，尚未确认软件急停。请核对现场，必要时按实体急停。":"软件急停已请求，等待服务端确认。")}function rn(){var f;if(n1.update(),!p)return;const s=p;Y1.update(),w1.update(),s.gripper_command_unit&&y.gripper_command_unit!==s.gripper_command_unit&&(y.gripper_command_unit=s.gripper_command_unit,$.workspace.getAllBlocks(!1).some(S=>["p_gripper","p_open","p_close"].includes(S.type))?j2():De(Ut())),M2(document.querySelector("#device-protocol"),L1());const h=document.querySelector("#disable-arm");h&&(h.disabled=!s.motion_allowed||s.mode!=="real"||!((f=s.real)!=null&&f.connected)),J2(),E.setInteractionPermission(dt()||Jt()),(!W()||s.estop)&&(G.clear(),At=!1),A||(E.setState(s),E.setModeColour(s.mode)),s.target!==void 0&&B2(s.target),s.target_plan!==void 0&&q2(s.target_plan,!0),Ve();const M=Math.max(0,66-(performance.now()-T1));M?s1===void 0&&(s1=window.setTimeout(()=>{s1=void 0,Q2()},M)):Q2()}function Y2(){if(!p)return null;const s=p.mode==="sim"&&p.run.operation==="gripper";if(!E.hasPoseReference&&(!b||!s&&["running","paused"].includes(p.run.status)))return null;const h=E.getRenderedGoal();if(E.hasPoseReference&&h){const f=new re().setFromQuaternion(new e2().fromArray(h.quat),"ZYX");return{q:h.q,ee:[...h.xyz,Bt.radToDeg(f.x),Bt.radToDeg(f.y),Bt.radToDeg(f.z)],quat:h.quat,gripper:h.gripper}}if(!b)return null;if(!h)return{q:b.q,ee:b.ee||p.ee,quat:b.quat,gripper:b.gripper};const M=new re().setFromQuaternion(new e2().fromArray(h.quat),"ZYX");return{q:h.q,ee:[...h.xyz,Bt.radToDeg(M.x),Bt.radToDeg(M.y),Bt.radToDeg(M.z)],quat:h.quat,gripper:b.gripper}}function K2(s){return s===void 0?"—":(Math.abs(s)<5e-5?0:s).toFixed(4)}function Q2(){var S,I;if(!p)return;T1=performance.now();const s=p;la(),Ge(),ae(s.estop);const h=s.mode;document.body.dataset.mode!==h&&(document.body.dataset.mode=h),document.querySelectorAll("[data-mode]").forEach(U=>{var B;U.classList.toggle("active",U.dataset.mode==h),U.dataset.mode!="sim"&&(U.disabled=!W()||!((B=s.real)!=null&&B.connected)||U.dataset.mode=="real"&&!s.motion_allowed)}),v("#mode-pill",h=="sim"?p!=null&&p.vision?"MuJoCo · 物理仿真":"仿真 · 不驱动真机":h=="observe"?"观察 · 只读反馈":"真机 · 直接执行"),v("#run span",h=="real"?"真机运行":"仿真运行"),o("#run").classList.toggle("real",h=="real"),o("#connection").classList.add("connected"),v("#connection-text",(S=s.real)!=null&&S.connected?`CAN 已连接 · ${s.real.enabled?"已使能":"未使能"}`:ce((I=s.real)==null?void 0:I.feedback_age_ms)?"CAN 关节反馈 · 等待完整状态":y.hardware_requested?"本地已连接 · 等待 CAN 反馈":"本地已连接 · 无真机"),v("#source-label",E.hasPoseReference?"模型参考":h=="sim"?p!=null&&p.vision?"MuJoCo · 实际仿真反馈":"模拟反馈 · 无动力学":"CAN 真实反馈"),v("#delay","往返 "+Math.round(ht)+" ms"),v("#fps",E.fps+" fps"),lt();const M=Y2();v("#tcp-coordinate",(E.hasPoseReference?"参考 ":M?"目标 ":"当前 ")+(i.id==="midi"?"末端参考点 ":"TCP ")+((M==null?void 0:M.ee)||s.ee).slice(0,3).map(U=>U.toFixed(1)).join(" / ")+" mm");const f=(M==null?void 0:M.quat)||s.ee_quat;v("#stage-quat","四元数 "+(f?"["+f.map(K2).join(", ")+"]":"—")),ta(s.run),P=="state"&&sa(),Date.now()-zt>100&&(mt.push((M==null?void 0:M.q)||s.q),mt.length>100&&mt.shift(),zt=Date.now(),P=="state"&&Mn())}function se(){C=null,A=!1,E.clearTrail(),o("#timeline-segments").replaceChildren(),o("#timeline-tip").textContent=""}function ta(s){var J,Z,tt;v("#run-status",{idle:"准备就绪",running:"正在执行",paused:"已暂停",completed:"运行完成",stopped:"已停止",error:"执行异常"}[s.status]||s.status),v("#pause span",s.status=="paused"?(p==null?void 0:p.mode)==="real"?"继续真机":"继续":"暂停"),v("#cycle-label",s.cycle?"第 "+s.cycle+" 次":"");const M=s.operation==="vision-grasp",f=M?0:(C==null?void 0:C.duration)||s.total_duration||0,S=Number(s.elapsed||0),I=s.status==="completed";M?v("#timeline-tip",s.vision_phase||"视觉抓放"):s.operation==="joint-trajectory"&&v("#timeline-tip",(p==null?void 0:p.mode)==="sim"?"仿真关节轨迹回放":"真机关节轨迹回放");const U=o("#time-label");if(U.title=f?`预计 ${f.toFixed(1)} s`:"",v("#time-label",I?`实际 ${S.toFixed(1)} s`:`${S.toFixed(1)} / ${f.toFixed(1)} s`),!A){const at=I?1:f?Math.min(1,S/f):0;o("#scrub").value=String(at*1e3),o("#playhead").style.left=at*100+"%"}s.block&&["running","paused","error"].includes(s.status)&&$.highlight(s.block);const B=[s.status,s.block,(J=s.completed)==null?void 0:J.length].join("|");if(b2!==B){b2=B;const at=new Set(s.completed||[]);for(const gt of $.workspace.getAllBlocks(!1))(Z=gt.getSvgRoot())==null||Z.classList.toggle("block-complete",at.has(gt.id))}ot!==s.status&&(s.status=="completed"&&(k(s.operation==="joint-trajectory"?"关节轨迹回放完成。":M?"视觉抓放通过。":(p==null?void 0:p.mode)==="real"?"真机程序执行完成，请核对现场状态。":p!=null&&p.vision?s.block==="target"?"MuJoCo 示教动作完成。":"MuJoCo 积木执行完成。":"仿真轨迹已完成，可拖动底部时间轴回看。"),$.highlight(null)),ot=s.status);for(const at of document.querySelectorAll(".timeline-segment"))at.classList.toggle("done",(tt=s.completed)==null?void 0:tt.includes(at.dataset.block))}function ea(){if(C){o("#timeline-segments").replaceChildren();for(const s of C.steps){if(!s.duration)continue;const h=document.createElement("div");h.className="timeline-segment",h.dataset.block=s.block,h.style.width=s.duration/C.duration*100+"%",h.title=`${s.op} · ${s.duration.toFixed(1)} s`,h.onclick=()=>$.highlight(s.block),o("#timeline-segments").append(h)}o("#timeline-tip").textContent="已校验轨迹 · "+C.steps.length+" 步"}}async function A1(s=!1,h){if(!W()){k("此窗口只读，请先接管控制权。");return}try{_=It();const M=(p==null?void 0:p.mode)==="real"?"real":"sim";Et(),A=!1,Mt(),b&&M==="sim"&&(z({type:"target_clear"}),Nt()),E.clearTrail(),E.clearFailure();const f=o("#loop").checked?Number(o("#cycles").value):1;M==="real"?(q=!0,z({type:"preview",project:_,mode:M,cycles:f})):z({type:"run",mode:M,project:_,single:s,cycles:f,from_block:h})}catch(M){k(String(M),"error")}}function aa(s,h){var f;nt("开始真机运行",`<p>机械臂将执行 <strong>${s.duration.toFixed(1)} 秒</strong>的程序。请确认以下关节范围和现场条件。</p>${(f=s.warnings)!=null&&f.length?"<ul>"+s.warnings.map(S=>"<li>"+T(S)+"</li>").join("")+"</ul>":""}<div class="range-grid">${s.ranges.map((S,I)=>`<div><span>J${I+1}</span><b>${S[0].toFixed(1)}° ～ ${S[1].toFixed(1)}°</b></div>`).join("")}</div><label class="check-row"><input type="checkbox" id="clear-area">周围无人、无障碍物，夹爪与负载已检查；实体急停可触及</label><p class="muted">运动学预演不验证碰撞、接触或负载能力。</p>${p!=null&&p.motion_unlocked?"":He()}<div class="dialog-actions"><button id="real-cancel">返回</button><button id="real-start" class="primary orange" disabled>${p!=null&&p.motion_unlocked?"执行本次":"解锁并执行本次"}</button></div>`);const M=()=>{o("#real-start").disabled=!o("#clear-area").checked};o("#clear-area").onchange=M,o("#real-cancel").onclick=K,o("#real-start").onclick=()=>{const S=Pe();if(S!==null){if(K(),h){h(S);return}z({type:"run",mode:"real",confirmed:!0,project:It(),cycles:s.cycles||1,unlock_code:S})}}}function Yt(s){P==="vision"&&s!=="vision"&&n1.leave(),P=s,document.querySelectorAll("[data-tab]").forEach(h=>h.classList.toggle("active",h.dataset.tab==s)),Vt()}function Vt(){const s=o("#panel");if(w1.leave(),P==="vision"){if((a??n1).mount(s),!a&&i.id!=="midi"&&!s.querySelector("#open-browser-physics")){const h=document.createElement("section");h.className="vision-workcell browser-stations",h.innerHTML=`<h3>MuJoCo 浏览器工位</h3>
    <select id="browser-scene" aria-label="浏览器仿真场景">
     <option value="desk">桌面工位</option>
     <option value="parcel">浏览器工厂 · 快递动态分拣</option>
     ${i.id==="piper"?'<option value="park">SCOUT MINI + PiPER 工业园区</option>':""}
    </select>
    <div class="vision-actions"><button id="open-browser-physics" class="primary">${m("box")} 打开浏览器工位</button></div>`,h.querySelector("button").onclick=()=>{const M=h.querySelector("select").value;M==="parcel"?Ie(!1).catch(f=>k(String(f),"error")):Be(M)},s.prepend(h),u()}if(a){const h=s.querySelector("#web-scene");h.add(new Option("浏览器工厂 · 快递动态分拣","parcel"),1),h.addEventListener("change",M=>{if(h.value==="parcel"){if(M.stopImmediatePropagation(),h.value=a.activeScene,a.hasRecording||p!=null&&p.estop||["running","paused"].includes((p==null?void 0:p.run.status)||"")){k("请先停止任务并保存轨迹。","error");return}{if(Z2(),a)return;Yt("vision")}Ie(!1).catch(f=>k(String(f),"error"))}},!0)}return}P=="state"?(s.innerHTML=`<div id="feedback-controls"></div><div class="panel-heading"><h3 id="joint-panel-title">关节状态</h3><span class="unit-tag">${f1()} / mm</span></div><p id="state-panel-caption" class="panel-caption">显示各轴角度。示教调整在三维视图下方完成。</p><div class="joint-list">${l().map((h,M)=>`<div class="joint-row"><div><span class="joint-label">J${h}</span><span class="joint-name">${i.id==="piper"?["基座旋转","大臂","小臂","腕部旋转","腕部俯仰","末端旋转"][M]:i.id==="nero"?["基座旋转","肩部俯仰","上臂旋转","肘部俯仰","前臂旋转","腕部俯仰","末端旋转"][M]:""}</span><output id="joint-value-${h}">—</output><small>${f1()}</small></div></div>`).join("")}</div>${i.id==="midi"?'<p class="panel-caption">模型未定义夹指开合关节。末端参考点取 Link6，工具偏移待标定。</p>':""}<div class="panel-heading section-border"><h3 id="ee-panel-title">末端位姿</h3><span class="unit-tag">基座坐标系</span></div><div class="ee-grid">${["X","Y","Z","RX","RY","RZ"].map((h,M)=>`<div><label>${h}</label><b id="ee-${M}">—</b><small>${M<3?"mm":f1()}</small></div>`).join("")}</div><div class="panel-heading"><h3>四元数</h3><span class="unit-tag">[x, y, z, w]</span></div><div class="ee-grid ee-quat">${["x","y","z","w"].map((h,M)=>`<div><label>${h}</label><b id="ee-quat-${M}">—</b></div>`).join("")}</div><div class="panel-heading section-border"><h3>最近 10 秒</h3><span class="unit-tag">关节角</span></div><canvas id="joint-chart" width="320" height="100"></canvas><details class="telemetry"><summary>设备诊断</summary><pre id="diagnostics">未连接真机，不显示模拟温度。</pre></details><div class="tip-card">${m("shield-check")}<div><strong>先完成预演</strong><p>运动预演检查关节范围和工作空间。PiPER 原生 mujoco 工位可模拟物理接触。</p></div></div>`,S1.mount(o("#feedback-controls")),sa()):P=="poses"?cn(s):P=="logs"?(s.innerHTML=`<div class="panel-heading"><h3>运行日志</h3><button id="export-log" class="icon-button" title="导出日志">${m("download")}</button></div><div class="log-list" id="log-list"></div>`,X.forEach(ia),s.scrollTop=s.scrollHeight,o("#export-log").onclick=()=>Ue("piper-log.txt",X.map(h=>new Date(h.t*1e3).toLocaleTimeString()+" "+h.msg).join(`
`),"text/plain")):w1.mount(s),u()}function hn(s){return/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(s)?s:""}function cn(s){const h=Object.entries(_.poses),M=W();s.innerHTML=`<div class="panel-heading"><h3>姿态库 <span class="count">${h.length}</span></h3><button id="manual-pose" class="icon-button" title="手动输入姿态" ${M?"":"disabled"}>${m("plus")}</button></div><button id="record-pose" class="full primary" ${M?"":"disabled"}>${m("bookmark-plus")} 记录${(p==null?void 0:p.mode)=="observe"?"真机":"幽灵"}当前姿态 <kbd>R</kbd></button><p class="panel-caption pose-library-help">点选卡片浏览模型，不执行动作。Enter 浏览，↑ / ↓ 切换；回到编辑后可继续调整目标。</p><div class="pose-list">${h.map(([I,U],B)=>{const J=ye(U);return`<article class="pose-card pose-browse-card" draggable="${M}" data-pose="${T(I)}"><button type="button" class="pose-preview-trigger" aria-label="浏览姿态 ${T(I)}" aria-pressed="false"><span class="pose-card-title"><span class="pose-index">${B+1}</span><strong>${T(I)}</strong><span class="pose-browse-hint">查看</span></span><span class="pose-thumbnail-frame"><img class="pose-thumbnail ${J?"":"hidden"}" alt="${T(I)} 的关节与夹爪预览" ${J?'src="'+hn(U.thumbnail)+'"':""} draggable="false"><span class="pose-thumbnail-pending ${J?"hidden":""}">正在生成该姿态预览…</span></span><span class="pose-values">${U.q.map(Z=>we(Z)+f1()).join(" · ")}<br>夹爪 ${(U.gripper??35).toFixed(1)} mm</span></button><div class="pose-card-actions"><button data-pose-action="block" data-name="${T(I)}" ${M?"":"disabled"}>${m("blocks")} 加入程序</button><button data-pose-action="rename" data-name="${T(I)}" title="重命名" ${M?"":"disabled"}>${m("pencil")}</button><button data-pose-action="up" data-name="${T(I)}" title="上移姿态" ${M?"":"disabled"}>${m("chevron-up")}</button><button data-pose-action="down" data-name="${T(I)}" title="下移姿态" ${M?"":"disabled"}>${m("chevron-down")}</button><button data-pose-action="delete" data-name="${T(I)}" title="删除姿态" ${M?"":"disabled"}>${m("trash-2")}</button></div></article>`}).join("")||`<div class="empty-state">${m("map-pin")}<strong>还没有姿态</strong><p>记录当前姿态或手动输入全部关节角度后，即可保存并浏览。</p></div>`}</div><button id="sequence" class="full" ${M&&h.length?"":"disabled"}>${m("list-plus")} 生成顺序运动积木</button>`,(i.id!=="midi"||(p==null?void 0:p.mode)==="sim")&&(s.insertAdjacentHTML("afterbegin",'<section class="joint-trajectories-panel" aria-label="关节轨迹"></section>'),Y1.mount(s.querySelector(".joint-trajectories-panel"))),o("#record-pose").onclick=Xe,o("#manual-pose").onclick=gn,o("#sequence").onclick=()=>oa(Object.keys(_.poses));const f=[...s.querySelectorAll("[data-pose]")];for(const[I,U]of f.entries()){const B=U.dataset.pose,J=U.querySelector(".pose-preview-trigger");J.onclick=()=>{const Z=_.poses[B];Z&&Ce(Z,B,B)},U.onclick=Z=>{Z.target.closest("button")||J.click()},J.onkeydown=Z=>{if(!["ArrowUp","ArrowDown","Home","End"].includes(Z.key))return;Z.preventDefault();const tt=Z.key==="Home"?0:Z.key==="End"?f.length-1:Math.max(0,Math.min(f.length-1,I+(Z.key==="ArrowDown"?1:-1))),at=f[tt].querySelector(".pose-preview-trigger");at.focus(),at.click()}}s.querySelectorAll("[data-pose-action]").forEach(I=>I.onclick=U=>{U.stopPropagation(),un(I.dataset.poseAction,I.dataset.name)});let S="";for(const I of f)I.ondragstart=U=>{if(!W()){U.preventDefault();return}S=I.dataset.pose},I.ondragover=U=>{W()&&U.preventDefault()},I.ondrop=U=>{if(U.preventDefault(),!W())return;const B=Object.keys(_.poses),J=B.indexOf(S),Z=B.indexOf(I.dataset.pose);J>=0&&Z>=0&&(B.splice(J,1),B.splice(Z,0,S),_.poses=Object.fromEntries(B.map(tt=>[tt,_.poses[tt]])),Mt(),Vt())};ke(),_t.ensureAll()}function dn(s){nt("命名关节轨迹",`<label class="form-field">轨迹名称<input id="joint-trajectory-name" maxlength="80" value="${T(s.name.replace(/（(?:仿真|真机|实机)）$/,""))}"></label><div class="dialog-actions"><button id="joint-trajectory-name-cancel">保留默认名称</button><button id="joint-trajectory-name-save" class="primary">保存名称</button></div>`);const h=o("#joint-trajectory-name"),M=o("#joint-trajectory-name-save");o("#joint-trajectory-name-cancel").onclick=K,h.focus(),h.select(),M.onclick=async()=>{const f=h.value.trim();if(!f){h.focus();return}M.disabled=!0;try{await Y1.rename(s.id,f),M.isConnected&&K()}catch(S){k(String(S),"error")}finally{M.disabled=!1}}}function pn(s){nt("删除关节轨迹",`<p>将从本机删除轨迹「${T(s.name)}」。</p><div class="dialog-actions"><button id="joint-trajectory-delete-cancel">取消</button><button id="joint-trajectory-delete-confirm" class="orange">删除文件</button></div>`);const h=o("#joint-trajectory-delete-confirm");o("#joint-trajectory-delete-cancel").onclick=K,h.onclick=async()=>{h.disabled=!0;try{await Y1.delete(s.id),h.isConnected&&K(),k("轨迹文件已删除。")}catch(M){k(String(M),"error")}finally{h.disabled=!1}}}function ln(s){if((p==null?void 0:p.mode)==="sim"&&W()){Et(),z({type:"joint_trajectory_play",id:s.id,mode:"sim"});return}if((p==null?void 0:p.mode)!=="real"||s.source!=="joint_feedback")return;nt("回放真机关节轨迹",`<p><strong>${T(s.name)}</strong> · ${s.sample_count} 点。机械臂会先向记录的第一帧移动，收到到位反馈后按录制间隔发送后续各点。</p><label class="check-row"><input type="checkbox" id="joint-trajectory-area">已检查从当前位置到第一帧及整段轨迹的空间，实体急停可触及</label>${p!=null&&p.motion_unlocked?"":He()}<div class="dialog-actions"><button id="joint-trajectory-cancel">返回</button><button id="joint-trajectory-confirm" class="primary orange" disabled>执行真机回放</button></div>`);const h=o("#joint-trajectory-area"),M=o("#joint-trajectory-confirm");o("#joint-trajectory-cancel").onclick=K,h.onchange=()=>{M.disabled=!h.checked},M.onclick=async()=>{const f=Pe();if(f!==null){M.disabled=!0;try{if(await Vo(L),!M.isConnected||!o("#dialog").open||!h.checked||(p==null?void 0:p.mode)!=="real"||!p.motion_allowed||!W())return;K(),z({type:"joint_trajectory_play",id:s.id,mode:"real",confirmed:!0,unlock_code:f})}catch(S){k(String(S),"error")}finally{M.disabled=!h.checked}}}}function je(s){return!!s&&s.length<=80&&!["__proto__","constructor","prototype"].includes(s)}function sa(){var S;if(!p||P!="state"||!document.querySelector("#joint-panel-title"))return;const s=Y2(),h=(s==null?void 0:s.q)||p.q,M=(s==null?void 0:s.ee)||p.ee;o("#joint-panel-title").textContent=s?"目标关节 · 预览":"当前关节状态",o("#ee-panel-title").textContent=(s?"目标":"当前")+(i.id==="midi"?"末端参考点":"末端位姿"),o("#state-panel-caption").textContent=s?"显示当前示教目标的各轴角度。":"显示当前反馈的各轴角度。";for(let I=0;I<i.dof;I++){const U=o("#joint-value-"+(I+1));if(!U)return;U.textContent=we(h[I])}for(let I=0;I<6;I++)o("#ee-"+I).textContent=I<3?M[I].toFixed(1):we(M[I]);const f=(s==null?void 0:s.quat)||p.ee_quat;for(let I=0;I<4;I++)v("#ee-quat-"+I,K2(f==null?void 0:f[I]));S1.update(p,xt),o("#diagnostics").textContent=p.real?`固件：${p.real.firmware||"未查询 / 未知"}
反馈：${((S=p.real.hz)==null?void 0:S.toFixed(1))||"—"} Hz
年龄：${p.real.feedback_age_ms??"—"} ms
温度：${p.real.temperatures.join(" / ")} ℃
电流：${p.real.currents.join(" / ")} A
错误：${p.real.error||"无"}`:"未连接真机，不显示模拟温度。"}function Mn(){const s=o("#joint-chart");if(!s)return;const h=s.getContext("2d");h.clearRect(0,0,320,100),h.strokeStyle="#e1e6ee";for(const M of[20,50,80])h.beginPath(),h.moveTo(0,M),h.lineTo(320,M),h.stroke();["#3564c0","#7090be","#109b98","#9b861a","#8067b1","#6b8395","#bb7052"].slice(0,i.dof).forEach((M,f)=>{h.strokeStyle=M,h.lineWidth=1.5,h.beginPath(),mt.forEach((S,I)=>{const U=I*320/100,B=50-S[f]*.24;I?h.lineTo(U,B):h.moveTo(U,B)}),h.stroke()})}function I1(s){var h;if(X.push(s),X.length>1e3&&X.shift(),P=="logs"){ia(s);const M=o("#log-list");M.childElementCount>1e3&&((h=M.firstElementChild)==null||h.remove());const f=o("#panel");f.scrollTop=f.scrollHeight}}function ia(s){const h=document.createElement("div");h.className="log-entry "+s.level;const M=document.createElement("time");M.textContent=new Date(s.t*1e3).toLocaleTimeString();const f=document.createElement("p");f.textContent=s.msg,h.append(M,f),o("#log-list").append(h)}function Xe(){var S,I,U,B,J,Z;if(!p)return;if(!W()){k("只读窗口不能修改工程。");return}if(Et(),b&&!Wt()&&!p.vision){k("当前目标尚未求解成功，请继续调整或等待。");return}if(!b&&p.mode==="observe"&&(!ce((S=p.real)==null?void 0:S.feedback_age_ms)||D1(p.real,((I=L1())==null?void 0:I.protocol)==="V3").width===null||(J=((U=p.comparison)==null?void 0:U.outside_software_limits)??((B=p.comparison)==null?void 0:B.outside_urdf))!=null&&J.length)){k("记录姿态需要在限位内的关节角和新鲜的毫米开度反馈。","error");return}const h=[];if(p.vision&&h.push(["sim",p.sim]),b&&Wt()&&h.push(["target",{q:[...b.q],gripper:b.gripper,connected:!0}]),(Z=p.real)!=null&&Z.connected&&h.push(["real",p.real]),p.vision||h.push(["sim",p.sim]),!h.length){k("没有可记录的反馈。");return}const M=tt=>tt==="target"?"目标（虚影）":tt==="real"?"真机反馈":p!=null&&p.vision?"MuJoCo 当前反馈":"仿真",f=h.length>1?`<label class="form-field">来源<select id="pose-source">${h.map(([tt])=>`<option value="${tt}">${M(tt)}</option>`).join("")}</select></label>`:"";nt("记录姿态",`<p>选择来源后保存全部关节角度与夹爪开度。</p>${f}<label class="form-field">姿态名称<input id="pose-name" value="姿态 ${Object.keys(_.poses).length+1}" maxlength="80"></label><div class="dialog-actions"><button id="save-pose" class="primary">保存姿态</button></div>`),o("#save-pose").onclick=()=>{var Rt,yt;const tt=((Rt=o("#pose-source"))==null?void 0:Rt.value)||h[0][0],at=((yt=h.find(([Gt])=>Gt===tt))==null?void 0:yt[1])||h[0][1],gt=o("#pose-name").value.trim();if(!je(gt)){k("请输入有效名称。");return}if(_.poses[gt]){k("名称已存在，请换一个名称。");return}_.poses[gt]={q:[...at.q],gripper:at.gripper},Zt=gt,K(),E.poses(_.poses),_t.ensure(gt),K1(),Mt(),Yt("poses")}}function gn(){if(!W()){k("只读窗口不能修改工程。");return}nt("输入姿态",`<label class="form-field">名称<input id="manual-name" value="自定义姿态"></label><div class="manual-grid">${i.home_q.map((s,h)=>`<label>J${h+1} (${f1()})<input type="number" id="manual-q${h}" value="${E1(s)}" step=".1" min="${E1(y.limits[h][0])}" max="${E1(y.limits[h][1])}"></label>`).join("")}</div><label class="form-field">夹爪开度 (mm)<input id="manual-grip" type="number" min="0" max="${y.settings.gripper_max}" value="${Math.min(35,y.settings.gripper_max)}"></label><div class="dialog-actions"><button id="manual-save" class="primary">保存姿态</button></div>`),o("#manual-save").onclick=()=>{const s=o("#manual-name").value.trim(),h=l().map(f=>f-1).map(f=>z1(Number(o("#manual-q"+f).value))),M=Number(o("#manual-grip").value);if(!je(s)||_.poses[s]||h.some((f,S)=>!Number.isFinite(f)||f<y.limits[S][0]||f>y.limits[S][1])||!Number.isFinite(M)||M<0||M>y.settings.gripper_max){k("检查名称、关节限位和夹爪开度。","error");return}_.poses[s]={q:h,gripper:M},Zt=s,K(),E.poses(_.poses),_t.ensure(s),Mt(),Vt()}}function oa(s){try{const h=It();h.program.push(...s.map(M=>({op:"movej",pose:M}))),delete h.workspace,Lt(h),k("姿态运动已添加到程序末尾。")}catch(h){k(String(h),"error")}}function vn(s,h){var U;const M=((U=_t.reference)==null?void 0:U.key)===s,f=Object.fromEntries(Object.entries(_.poses).map(([B,J])=>[B===s?h:B,J])),S={..._,poses:f,workspace:$.serialize()},I=B=>{var J,Z;if(!(!B||typeof B!="object")){((J=B.fields)==null?void 0:J.POSE)===s&&(B.fields.POSE=h),B.type==="p_record"&&((Z=B.fields)==null?void 0:Z.NAME)===s&&(B.fields.NAME=h),B.pose===s&&(B.pose=h),B.pose_ref===s&&(B.pose_ref=h),B.op==="record"&&B.name===s&&(B.name=h);for(const tt of Object.values(B))I(tt)}};S.program=structuredClone(_.program),S.functions=structuredClone(_.functions||{}),I(S.workspace),I(S.program),I(S.functions),Lt(S),Zt=h,M&&Ce(_.poses[h],h,h)}function un(s,h){if(s==="preview"||s==="move"){_.poses[h]&&Ce(_.poses[h],h,h);return}if(!W()){k("只读窗口不能修改工程。");return}if(s=="up"||s=="down"){const M=Object.keys(_.poses),f=M.indexOf(h),S=f+(s=="up"?-1:1);S>=0&&S<M.length&&([M[f],M[S]]=[M[S],M[f]],_.poses=Object.fromEntries(M.map(I=>[I,_.poses[I]])),Mt(),Vt());return}s=="block"?(Et(),oa([h])):s=="delete"?r1("删除姿态",`删除“${T(h)}”后，引用它的积木需要重新选择姿态。`,"删除姿态",()=>{var M;((M=_t.reference)==null?void 0:M.key)===h&&Et(),Zt===h&&(Zt=null),delete _.poses[h],E.poses(_.poses),K1(),Mt(),Vt()}):(nt("重命名姿态",`<input id="rename-value" value="${T(h)}" maxlength="80"><div class="dialog-actions"><button id="rename-save" class="primary">保存名称</button></div>`),o("#rename-save").onclick=()=>{const M=o("#rename-value").value.trim();if(!je(M)||_.poses[M]){k("名称无效或已存在。");return}vn(h,M),K()})}async function na(s){const h=r.find(M=>M.file===s);return h?structuredClone(h):await(await St("/api/examples/"+encodeURIComponent(s))).json()}function ra(s,h){Lt(s),i.id!=="midi"&&h.endsWith("08-grasp.piper.json")&&_.name===s.name?(Yt("vision"),a||n1.showGrasp(),a?a.showLesson("grasp"):o("#open-browser-physics").onclick=async()=>{await Be(),a==null||a.showLesson("grasp")}):Yt("state")}async function mn(){try{const s=await(await St("/api/examples")).json(),h=pr(s,r);nt("示例库 · 从第一步到完整任务",`<p class="muted">${i.id==="piper"?"配套实验请使用浏览器 MuJoCo 桌面工位，运行前重置，结果见日志。":i.id!=="midi"?"视觉实验请使用浏览器或原生 MuJoCo 桌面工位。三色分拣先重置到标准摆位。":"配套实验请使用普通仿真，视觉练习使用示例数据，结果见日志。"}</p><div class="example-grid">${h.map((M,f)=>`<button class="example-card" data-example="${T(M.file)}"><div class="example-art">${M.preview?`<img src="${T(M.preview)}" alt="${T(M.name)} 运动预览">`:m(["bot","hand","move","map-pinned","package","square","circle","layers-3","blocks","music-2","git-branch"][f%11])}<span class="example-number">${String(i.id==="piper"&&f>=5?f+2:f+1).padStart(2,"0")}</span></div><div class="example-content"><small>${"★".repeat(M.level)} · ${M.duration?Math.round(M.duration)+" 秒":"有限程序"}</small><h3>${T(M.name)}</h3><p>${T(M.description)}</p><span>打开示例 ${m("book-open")}</span></div></button>`).join("")}</div>`),document.querySelectorAll("[data-example]").forEach(M=>M.onclick=async()=>{const f=await na(M.dataset.example);K(),ra(f,M.dataset.example)})}catch(s){k(String(s),"error")}}async function ha(){const s=It();await _t.ensureAll();const h=await _t.prepareSnapshot(s);return a==null||a.pack(h),N2(h),Mt(),h}async function _n(){nt("工程文件",`<div class="file-actions"><button id="new-project">${m("file-plus")} 新建空白工程</button><button id="download-project">${m("download")} 下载 .piper.json</button><button id="open-project">${m("upload")} 打开本地工程</button><button id="save-server">${m("hard-drive")} 保存到 projects/</button><button id="save-example">${m("library-big")} 另存为示例</button></div><h3>此电脑上的工程</h3><div id="server-projects">正在读取…</div>`),o("#download-project").onclick=async()=>{const h=o("#download-project");h.disabled=!0;try{const M=await ha();Ue(M.name+".piper.json",N2(M))}catch(M){k(String(M),"error")}finally{h.disabled=!1}},o("#new-project").disabled=!W()||!!p&&["running","paused"].includes(p.run.status),o("#new-project").onclick=()=>r1("新建空白工程","当前工作区将替换为空白工程。原工程如需保留，请先保存。","新建",()=>Lt({schema:1,name:"新工程",robot_id:i.id,poses:{},program:[]})),o("#open-project").onclick=()=>o("#import-file").click();const s=async h=>{const M=o(h==="projects"?"#save-server":"#save-example");M.disabled=!0;try{const f=await ha(),S=await(await St("/api/"+h+"/"+encodeURIComponent(f.name),"POST",f)).json();k("已保存 "+S.saved),K()}catch(f){k(String(f),"error")}finally{M.disabled=!1}};o("#save-server").onclick=()=>s("projects"),o("#save-example").onclick=()=>s("examples");try{const h=await(await St("/api/projects")).json();o("#server-projects").innerHTML=h.map(M=>`<button class="server-file" data-file="${T(M.file)}">${m("file-json")} ${T(M.name)}</button>`).join("")||'<p class="muted">尚未保存工程。点击上方按钮保存到此电脑。</p>',document.querySelectorAll("[data-file]").forEach(M=>M.onclick=async()=>{const f=await(await St("/api/projects/"+encodeURIComponent(M.dataset.file))).json();K(),Lt(f)}),u()}catch(h){o("#server-projects").textContent=String(h)}}function ca(s){var gt,Rt;const h=s||{},M=h.runtime||{},f=h.profile||{},S=String(h.configured_interface||""),I=String(M.interface||""),U=Object.entries(h.match||{}).filter(([,yt])=>yt!==null&&yt!=="").map(([yt,Gt])=>`${yt} = ${Gt}`).join(" · "),B=((Rt=(gt=y.robots)==null?void 0:gt.find(yt=>yt.id===M.robot_id))==null?void 0:Rt.name)||M.robot_id||i.name,J=M.hardware_requested?`${B} · ${M.mode==="real"?"真机执行模式":"已请求硬件接收"}`:"仿真运行",Z=f.error?String(f.error):f.exists?f.commissioned?"配置已标记验收":"待现场验收":"待创建验收配置",tt=h.bound?[`./can_check.sh --robot ${i.id}`,`./can_up.sh --robot ${i.id}`,`./can_up.sh --robot ${i.id} --apply`,`./start.sh --robot ${i.id} --hardware`]:["./can_list.sh",`./can_bind.sh --robot ${i.id} --help`],at=M.hardware_requested&&M.robot_id===i.id&&S&&I&&S!==I;return`${h.error?`<p class="connection-error">${T(h.error)}</p>`:""}<div class="connection-summary"><dl><div><dt>配置接口</dt><dd id="connection-configured-interface">${T(S||"待绑定")}</dd></div><div><dt>总线速率</dt><dd>${T(h.bitrate?`${Number(h.bitrate).toLocaleString()} bit/s`:"—")}</dd></div><div><dt>当前启动</dt><dd>${T(J)}</dd></div><div><dt>实际接口</dt><dd id="connection-runtime-interface">${T(M.hardware_requested&&I||"—")}</dd></div><div class="connection-wide"><dt>绑定设备</dt><dd id="connection-identity">${T(U||"运行 can_list.sh，确认 USB-CAN 后保存绑定。")}</dd></div><div class="connection-wide"><dt>验收配置</dt><dd>${T(h.hardware_profile||`config/hardware/${i.id}.json`)}<small>${T(Z)}</small></dd></div>${M.hardware_requested&&M.profile?`<div class="connection-wide"><dt>启动配置</dt><dd>${T(M.profile)}</dd></div>`:""}</dl>${at?`<p class="connection-notice">本次实际接口由 --can 指定为 ${T(I)}。</p>`:""}</div><details class="connection-commands"><summary>终端准备与检查</summary><p>${h.bound?"在项目目录运行。can_up.sh 先预览，添加 --apply 后才配置接口。启动命令打开硬件接收。":"在项目目录运行 can_list.sh，确认设备身份，再按绑定帮助填写实际接口。"}</p><pre>${tt.map(T).join(`
`)}</pre></details>`}async function da(){var h;const s=document.querySelector("#connection-details");if(s)try{const M=await(await St("/api/config")).json();if(!s.isConnected||((h=M.robot)==null?void 0:h.id)!==i.id)return;y.connection=M.connection,s.innerHTML=ca(M.connection)}catch(M){s.isConnected&&(s.innerHTML=`<p class="connection-error">连接配置读取失败。${T(String(M))}</p>`)}}function Tn(){const s=y.settings;nt("设置",`<section class="connection-settings" aria-labelledby="connection-heading"><div class="connection-heading"><h3 id="connection-heading">设备连接 · ${T(i.name)}</h3>${Ra(i.id)}<button id="connection-refresh" type="button">刷新连接配置</button></div><div id="connection-details">${ca(y.connection)}</div></section><h3>运动与工作空间</h3><p class="muted">这里保存本机参数；修改后需重新预演。 工作空间和桌面高度约束 TCP。</p><div class="settings-grid">${[["max_velocity","仿真关节速度 (°/s)"],["acceleration","仿真加速度 (°/s²)"],["tolerance","到位阈值 (°)"],["arrival_timeout","到位超时 (s)"],["table_z","桌面 Z (mm)"],["gripper_effort",Ut()==="N"?"夹爪夹持力上限 (N)":"夹爪力度上限 (N·m)"],["gripper_max","夹爪最大开度 (mm)"],["max_runtime","单次总时长上限 (s)"]].map(([h,M])=>`<label class="form-field">${M}<input type="number" step="any" id="setting-${h}" data-setting="${h}" value="${s[h]}"></label>`).join("")}</div><label class="form-field">状态与手动输入角度单位<select id="angle-unit"><option value="deg" ${xt=="deg"?"selected":""}>度 (°)</option><option value="rad" ${xt=="rad"?"selected":""}>弧度 (rad)</option></select><small>积木、工程和通信保持度，避免改变现有程序含义。</small></label><h3>工作空间 (mm)</h3><div class="settings-grid">${["workspace_min","workspace_max","tcp_mm"].map(h=>`<label class="form-field">${h=="workspace_min"?"XYZ 下限":h=="workspace_max"?"XYZ 上限":"TCP 偏移（法兰坐标系）"}<input id="setting-${h}" value="${s[h].join(", ")}"></label>`).join("")}</div><p class="muted">真机执行须完整预演、现场确认及一次网页解锁。</p><div class="dialog-actions"><button id="settings-save" class="primary">保存并重新校验</button></div>`),y.station_settings_locked&&document.querySelectorAll("[data-setting],#setting-workspace_min,#setting-workspace_max,#setting-tcp_mm").forEach(h=>h.disabled=!0),o("#connection-refresh").onclick=()=>void da(),da(),o("#settings-save").onclick=()=>{xt=o("#angle-unit").value,localStorage.setItem("piper-angle-unit",xt),E.angleUnit=xt;const h={...s};document.querySelectorAll("[data-setting]").forEach(M=>h[M.dataset.setting]=Number(M.value));for(const M of["workspace_min","workspace_max","tcp_mm"])h[M]=o("#setting-"+M).value.split(/[,，\s]+/).filter(Boolean).map(Number);h.require_simulation=!0,h.confirm_every_run=!0,z({type:"settings",settings:h}),K(),Vt()}}function yn(){nt("先预演，再运行",`<div class="onboarding"><div>${m("blocks")}<h3>拖出动作积木</h3><p>把动作连接到“程序开始”。入门档只显示常用积木。</p></div><div>${m("box")}<h3>观察幽灵预演</h3><p>蓝色模型显示程序轨迹。完成后可拖动底部时间轴回看。</p></div><div>${m("octagon-pause")}<h3>认识软件急停</h3><p>右上角按钮、空格或 Esc 均会锁存软件急停；不能代替实体急停。</p></div></div><div class="dialog-actions"><button id="onboarding-done" class="primary">开始使用 ${T(i.name)}</button></div>`),o("#dialog").dataset.onboarding="1",o("#onboarding-done").onclick=K}for(const s of["#loop","#cycles"])o(s).addEventListener("change",()=>{p!=null&&p.motion_unlocked&&W()&&z({type:"motion_lock"})});o("#run").onclick=()=>A1(),o("#pause").onclick=()=>{(p==null?void 0:p.mode)==="real"&&p.run.status==="paused"?J1({type:"resume"}):z({type:(p==null?void 0:p.run.status)==="paused"?"resume":"pause"})},o("#step").onclick=()=>{p&&["running","paused"].includes(p.run.status)?p.mode==="real"?J1({type:"step"}):z({type:"step"}):A1(!0)},o("#stop").onclick=()=>{A=!1,z({type:"stop"})};function ze(){var s,h;p!=null&&p.estop?r1("解除软件急停",(h=(s=y.connection)==null?void 0:s.runtime)!=null&&h.motion_allowed?"确认现场安全，输入解锁码后解除锁存。解除后回到空闲。":"确认现场安全后解除。恢复后需重新运行。","解除急停",()=>{var M,f;return(f=(M=y.connection)==null?void 0:M.runtime)!=null&&f.motion_allowed?J1({type:"estop_clear",confirmed:!0}):z({type:"estop_clear",confirmed:!0})}):(i1=!0,Z1=(L==null?void 0:L.readyState)!==WebSocket.OPEN,z({type:"estop"}),ae(!1))}o("#dialog-estop").onclick=()=>{p!=null&&p.estop||ze()},o("#estop").onclick=ze,o("#takeover").onclick=()=>r1("接管控制权","接管会停止原窗口正在执行或暂停的程序。","停止并接管",()=>z({type:"takeover",confirmed:!0})),document.querySelectorAll("[data-mode]").forEach(s=>s.onclick=()=>{A=!1,z({type:"set_mode",mode:s.dataset.mode})}),document.querySelectorAll("[data-tab]").forEach(s=>s.onclick=()=>Yt(s.dataset.tab)),document.querySelectorAll("[data-view]").forEach(s=>s.onclick=()=>E.view(s.dataset.view)),(Ma=document.querySelector("#courses"))==null||Ma.addEventListener("click",()=>No(i,r,nt,s=>{const h=()=>(p==null?void 0:p.mode)==="sim"&&!["running","paused"].includes(p.run.status)&&W();if(!h()){k("请在取得控制权的空闲仿真中打开练习。","error");return}r1("打开课程示例","将替换当前编辑区并自动保存到本机。请先导出需要保留的工程。不会自动运行。","替换并打开",async()=>{try{const M=await na(s);if(!h())throw Error("仿真状态已变化，请重新打开。");ra(M,s)}catch(M){k(String(M),"error")}})},s=>{K(),Yt("vision"),!a&&s==="grasp"&&n1.showGrasp(),a?a.showLesson(s):o("#open-browser-physics").onclick=async()=>{await Be(),a==null||a.showLesson(s)}})),o("#examples").onclick=mn,o("#files").onclick=_n,o("#settings").onclick=Tn;const $e=s=>{if(!(!dt()||E.dragging)){if(!b){b1("auto",s);return}A=!1,E.setTeachingPreview(null),U2(s)}};o("#gizmo-all").onclick=()=>$e("combined"),o("#gizmo-translate").onclick=()=>$e("translate"),o("#gizmo-space").onchange=()=>E.setGizmoSpace(o("#gizmo-space").value),o("#sync-real").onclick=()=>b1("real"),o("#record-ghost").onclick=Xe,o("#view-model-zero").onclick=()=>{!W()||!p||p.mode==="observe"||p.estop||E.dragging||["running","paused"].includes(p.run.status)||(N==null?void 0:N.status)==="rehearsing"||(Et(),A=!1,At=!1,G.clear(),E.setTeachingPreview(null),z({type:"return_zero",mode:p.mode}))},o("#level").onchange=()=>z2(o("#level").value),o("#undo").onclick=()=>$.undo(),o("#redo").onclick=()=>$.undo(!0),o("#arrange").onclick=()=>$.arrange(),o("#json-editor").onclick=()=>{try{const s=It();delete s.workspace,nt("键盘编辑工程 JSON",`<p class="muted">可用键盘编辑完整工程，应用后重新生成积木。仅接受受支持的白名单指令。</p><textarea id="json-content" class="json-program-editor" aria-label="工程 JSON">${T(JSON.stringify(s,null,2))}</textarea><div class="dialog-actions"><button id="json-apply" class="primary">校验并应用到积木</button></div>`),o("#json-apply").onclick=()=>{try{const h=JSON.parse(o("#json-content").value);delete h.workspace,K(),Lt(h)}catch(h){k("JSON 无效："+String(h),"error")}}}catch(s){k(String(s),"error")}},o("#search").onclick=()=>{nt("搜索积木",'<input id="search-text" placeholder="输入积木文字，如 夹爪"><div class="dialog-actions"><button id="search-go" class="primary">定位积木</button></div>'),o("#search-go").onclick=()=>{const s=$.search(o("#search-text").value);K(),k(s?`找到 ${s} 个匹配积木，已定位第一个。`:"工作区中没有匹配积木。")}},o("#project-title").onclick=()=>{nt("重命名工程",`<input id="name-value" value="${T(_.name)}" maxlength="70"><div class="dialog-actions"><button id="name-save" class="primary">保存名称</button></div>`),o("#name-save").onclick=()=>{const s=o("#name-value").value.trim();s&&(_.name=s,o("#project-title").innerHTML=T(s)+m("chevron-down"),Mt(),K(),u())}},o("#robot-select").onchange=()=>{const s=o("#robot-select"),h=s.value;if(s.value=i.id,h!==i.id){if(!W()||["running","paused"].includes((p==null?void 0:p.run.status)||"")||(N==null?void 0:N.status)==="rehearsing"){k("请先停止执行或预演，再切换机械臂。");return}if(Mt(),H){k("当前工程尚未保存，请先下载工程后再切换。","error");return}s.disabled=!0,z({type:"robot_select",robot_id:h})}},o("#theme").onclick=()=>{const s=document.documentElement.dataset.theme!="dark";document.documentElement.dataset.theme=s?"dark":"light",E.setTheme(s),$.setTheme(s),localStorage.setItem("piper-theme",s?"dark":"light")};let pa="";function la(){const s=o("#speed"),h=(p==null?void 0:p.mode)==="real",M=h?(p==null?void 0:p.active_sdk_speed)??y.sdk_speed??20:(p==null?void 0:p.speed)??y.settings.speed,f=`${h}|${M}`;f!==pa&&(pa=f,s.min=h?"1":"10",s.max=h?String(y.sdk_speed_max??50):"100",s.value=String(M),v("#speed-label",h?"SDK 速度":"仿真速度"),v("#speed-value",s.value+"%"),s.title=h?"真机 SDK 速度档。程序中的设置速度积木可切换档位。":"仿真速度倍率")}o("#speed").oninput=()=>{const s=Number(o("#speed").value);if(v("#speed-value",s+"%"),(p==null?void 0:p.mode)==="real"){z({type:"sdk_speed",value:s});return}p&&["running","paused"].includes(p.run.status)?z({type:"speed_override",value:Math.min(1,s/y.settings.speed)}):y&&z({type:"settings",settings:{...y.settings,speed:s}})},o("#scrub").oninput=()=>{if(!C||["running","paused"].includes((p==null?void 0:p.run.status)||""))return;Et(),A=!0,o("#timeline-tip").textContent="程序轨迹回放 · 仅显示";const s=Number(o("#scrub").value)/1e3*C.duration,h=C.trace.find(M=>M.t>=s)||C.trace.at(-1);h&&(E.setGhost(h.q,h.gripper),$.highlight(h.block),o("#playhead").style.left=s/C.duration*100+"%",o("#time-label").textContent=s.toFixed(1)+" / "+C.duration.toFixed(1)+" s")},o("#replay").onclick=()=>{if(!C){k("完成一次预演后即可回放。");return}const s=o("#scrub");s.value="0",s.dispatchEvent(new Event("input"))},o("#view-options").onclick=()=>{var s;nt("三维辅助显示",`<div class="view-settings">${[["grid","地面网格（10 cm）",E.grid.visible],["axes","基座坐标轴",E.axes.visible],["tcp",i.id==="midi"?"末端参考坐标轴":"TCP 坐标轴",E.tcpAxes.visible],["trail","末端轨迹尾迹",E.trailEnabled],["whole","保留整段尾迹",E.wholeTrail],["box","工作空间限制盒",(s=E.workspaceBox)==null?void 0:s.visible],["angles","关节角浮标",E.jointLabels.visible]].map(([h,M,f])=>`<label class="check-row"><input data-view-setting="${h}" type="checkbox" ${f?"checked":""}>${M}</label>`).join("")}</div>`),document.querySelectorAll("[data-view-setting]").forEach(h=>h.onchange=()=>{const M=h.checked;switch(h.dataset.viewSetting){case"grid":E.grid.visible=M;break;case"axes":E.axes.visible=M;break;case"tcp":E.tcpAxes.visible=M;break;case"trail":E.trailEnabled=M,M||E.clearTrail();break;case"whole":E.wholeTrail=M;break;case"box":E.workspaceBox&&(E.workspaceBox.visible=M);break;case"angles":E.jointLabels.visible=M;break;case"marks":E.markerGroup.visible=M}})},document.addEventListener("click",s=>{var h,M;(M=(h=s.target)==null?void 0:h.closest)!=null&&M.call(h,"#native-role-open")&&Tr({openDialog:nt,api:St,robotId:i.id,unlocked:()=>!!(p!=null&&p.motion_unlocked),controlSocket:()=>W()?L:null})}),o("#connection").onclick=()=>{var h,M,f;const s=L1();nt("设备与服务",`<div class="device-status">${m("cable")}<h3>${(h=p==null?void 0:p.real)!=null&&h.connected?"已收到 "+T(i.name)+" 实机反馈":"尚未连接真实机械臂"}</h3><p>${y.hardware_requested?"已打开所选机型的 CAN 工位。":"当前使用本地仿真。"}</p><div id="device-protocol"></div><pre>${T(((M=p==null?void 0:p.real)==null?void 0:M.error)||(y.hardware_requested?"等待或查看右栏反馈。":"实机观察可按手册用 ./start.sh --hardware 启动。"))}</pre></div><div class="dialog-actions">${Ra(i.id)}<button id="reconnect">重新连接网页服务</button><button id="disable-arm" ${!(p!=null&&p.motion_allowed)||p.mode!=="real"||!((f=p==null?void 0:p.real)!=null&&f.connected)?"disabled":""}>失能机械臂</button></div>`),M2(document.querySelector("#device-protocol"),s),o("#reconnect").onclick=()=>{K(),L.close()},o("#disable-arm").onclick=()=>r1("扶住机械臂后失能","失能后可能因重力下落。请先扶住机械臂或确认它已可靠支撑。","确认支撑并失能",()=>J1({type:"disable",confirmed:!0}))},o("#import-file").onchange=async s=>{var f;const h=s.target,M=(f=h.files)==null?void 0:f[0];if(M){if(M.size>H2){k("工程文件超过 16 MiB。","error"),h.value="";return}try{const S=JSON.parse(await M.text());K(),Lt(S)}catch(S){k("无法打开工程："+String(S),"error")}finally{h.value=""}}};for(const s of["editor","viewer"])o("#"+s+"-max").onclick=()=>{document.body.classList.toggle("maximize-"+s),$.resize(),E.resize()};document.querySelectorAll("[data-resize]").forEach(s=>{s.tabIndex=0,s.setAttribute("role","separator"),s.setAttribute("aria-label","调整栏宽：左右方向键，Enter 恢复"),s.onkeydown=h=>{if(h.key=="Enter"){s.dispatchEvent(new MouseEvent("dblclick"));return}if(["ArrowLeft","ArrowRight"].includes(h.key)){h.preventDefault();const M=s.dataset.resize,S=(M=="editor"?o(".editor-pane"):o(".viewer-pane")).getBoundingClientRect().width/o(".workbench").clientWidth*100+(h.key=="ArrowRight"?2:-2);document.documentElement.style.setProperty("--"+M+"-width",Math.max(23,Math.min(55,S))+"%"),$.resize()}},s.ondblclick=()=>{document.documentElement.style.removeProperty("--editor-width"),document.documentElement.style.removeProperty("--viewer-width"),$.resize()},s.onpointerdown=h=>{const M=s.dataset.resize,f=h.clientX,S=(M=="editor"?o(".editor-pane"):o(".viewer-pane")).getBoundingClientRect().width;s.setPointerCapture(h.pointerId),s.onpointermove=I=>{const U=(S+I.clientX-f)/o(".workbench").clientWidth*100;document.documentElement.style.setProperty("--"+M+"-width",Math.max(23,Math.min(55,U))+"%"),$.resize()},s.onpointerup=()=>s.onpointermove=null}}),window.addEventListener("keydown",s=>{const h=document.getElementById("parcel-lab");if(h){if(s.key==="Escape"||s.code==="Space"&&!(s.target instanceof HTMLInputElement)){s.preventDefault();const f=h.querySelector("[data-act=pause]");(f==null?void 0:f.textContent)==="暂停仿真"&&f.click()}return}const M=["INPUT","TEXTAREA","SELECT"].includes(s.target.tagName)||s.target.isContentEditable;if(s.key==="Escape"&&o("#dialog").open&&o("#dialog").dataset.onboarding==="1"&&K(),s.code=="Space"&&!M||s.key=="Escape"){s.preventDefault(),p!=null&&p.estop||ze();return}if(s.key=="Enter"&&s.target instanceof HTMLInputElement&&s.target.type=="checkbox"){s.preventDefault(),s.target.checked=!s.target.checked,s.target.dispatchEvent(new Event("change",{bubbles:!0}));return}if(s.target.closest("#ai-workspace")){if(s.key==="F5"&&s.shiftKey){s.preventDefault(),z({type:"stop"});return}["F5","F6","F10"].includes(s.key)&&s.preventDefault();return}s.key=="F5"?(s.preventDefault(),s.shiftKey?z({type:"stop"}):A1()):s.key=="F6"?(s.preventDefault(),o("#pause").click()):s.key=="F10"?(s.preventDefault(),o("#step").click()):(s.ctrlKey||s.metaKey)&&s.key.toLowerCase()=="k"?(s.preventDefault(),o("#search").click()):!M&&s.key.toLowerCase()=="r"?Xe():!M&&!s.ctrlKey&&!s.metaKey&&!s.altKey&&["w","e"].includes(s.key.toLowerCase())&&$e(s.key.toLowerCase()=="w"?"translate":"rotate")},!0),window.addEventListener("piper-run-from",s=>A1(!1,s.detail)),window.addEventListener("beforeunload",()=>Mt()),setInterval(()=>{H&&Mt()},1e4);let h1=null;const Ze=x1+"-before-ai";try{const s=JSON.parse(localStorage.getItem(Ze)||"null");(s==null?void 0:s.schema)===1&&(s.robot_id||"piper")===i.id&&Array.isArray(s.program)&&s.poses&&(h1=s)}catch{}function R1(){return $t&&W()&&(L==null?void 0:L.readyState)===WebSocket.OPEN&&!(p!=null&&p.estop)&&!["running","paused"].includes((p==null?void 0:p.run.status)||"")&&(N==null?void 0:N.status)!=="rehearsing"}function ie(){return JSON.stringify([i.id,O,R,y.settings])}function fn(){const s=o1(It());return delete s.workspace,s}function We(s){if(Array.isArray(s))return s.map(We);if(!s||typeof s!="object")return s;const h={...s};return typeof h.op=="string"&&delete h.id,h.op==="if"&&h.else===void 0&&(h.else=[]),["repeat","while","for"].includes(h.op)&&h.body===void 0&&(h.body=[]),h.op==="while"&&h.until===void 0&&(h.until=!1),h.op==="wait_until"&&h.timeout===void 0&&(h.timeout=10),["shift","rotate"].includes(h.op)&&h.frame===void 0&&(h.frame="base"),h.op==="rotate"&&h.axis===void 0&&!h.quat&&(h.axis="z"),(h.pose_ref||h.op==="linear_pose")&&Array.isArray(h.offset)&&h.offset.every(M=>M===0)&&delete h.offset,Object.fromEntries(Object.keys(h).sort().map(M=>[M,We(h[M])]))}function oe(s){return JSON.stringify(We({robot_id:s.robot_id||"piper",...s.robot_id==="piper_x"&&Rn(s)?{gripper_effort_unit:ma(s,i.id,Ut())}:{},program:s.program,poses:o1(s).poses,functions:s.functions||{}}))}async function En(s,h){if(h.aborted)throw new DOMException("已取消应用。","AbortError");if(!R1())throw new Error("控制权或运行状态已变化，请停止后重新生成。");const M=structuredClone(It()),f=oe(s),S=ie();let I=!1;const U=()=>{I&&Lt(M)};try{if((p==null?void 0:p.mode)!=="sim"){z({type:"set_mode",mode:"sim"});const J=performance.now()+6e3;for(;(p==null?void 0:p.mode)!=="sim";){if(h.aborted)throw new DOMException("已取消应用。","AbortError");if(!R1()||ie()!==S)throw new Error("切换到仿真前，状态或控制权已变化。");if(performance.now()>J)throw new Error("未能切换到仿真，请核对连接后重试。");await new Promise(Z=>setTimeout(Z,50))}}if(h.aborted)throw new DOMException("已取消应用。","AbortError");if(!R1()||ie()!==S||oe(It())!==oe(M))throw new Error("应用前工程或控制权已变化，请重新生成。");if(I=!0,Lt({...s,robot_id:i.id,workspace:void 0}),oe(It())!==f)throw new Error("积木转换改变了生成程序，已恢复原工程。");h1=M;try{localStorage.setItem(Ze,JSON.stringify(o1(M)))}catch{k("恢复点暂存于本页，刷新前可下载工程保留。")}const B=new Promise((J,Z)=>{const tt=L,at=Kt=>{clearTimeout(Gt),tt.removeEventListener("message",gt),tt.removeEventListener("close",Rt),h.removeEventListener("abort",yt),Kt?Z(Kt):J()},gt=Kt=>{const Qt=JSON.parse(Kt.data);Qt.type==="error"&&at(new Error(Qt.msg||"仿真未启动。")),Qt.type==="run"&&["running","completed"].includes(Qt.status)&&at()},Rt=()=>at(new Error("连接已断开，仿真未启动。")),yt=()=>{L===tt&&W()&&z({type:"stop"}),at(new DOMException("已取消应用。","AbortError"))},Gt=window.setTimeout(()=>at(new Error("等待仿真启动超时，请核对运行状态。")),2e4);tt.addEventListener("message",gt),tt.addEventListener("close",Rt),h.addEventListener("abort",yt,{once:!0})});A1(),await B}catch(B){if(h.aborted&&W()){const J=performance.now()+2e3;for(;["running","paused"].includes((p==null?void 0:p.run.status)||"")&&performance.now()<J;)await new Promise(Z=>setTimeout(Z,50))}throw U(),B}}new yH({request:async(s,h,M)=>(await St(s,h===void 0?"GET":"POST",h,M)).json(),getProject:fn,contextToken:ie,available:R1,resizeEditor:()=>$.resize(),notify:k,applyAndSimulate:En,canRestore:()=>!!h1,restore:()=>{if(!R1())throw new Error("请先停止执行。");h1&&(Lt(h1),h1=null,localStorage.removeItem(Ze))}});async function xn(){try{$.limits=y.limits,E.setJointLimits(y.limits),E.tcp=y.settings.tcp_mm.map(S=>S/1e3),E.setWorkspace(y.settings.workspace_min,y.settings.workspace_max,y.settings.table_z);const s=localStorage.getItem("piper-theme")||"light";document.documentElement.dataset.theme=s,E.setTheme(s=="dark"),$.setTheme(s=="dark"),W2();const h=i.id==="piper"?await(await St("/api/examples/12-mujoco-sort.piper.json")).json():{schema:1,robot_id:i.id,name:"Hello "+i.name,poses:{},program:[{op:"enable"},{op:"speed",value:30},{op:"joint",joint:i.dof,angle:i.home_q[i.dof-1]+5},{op:"joint",joint:i.dof,angle:i.home_q[i.dof-1]}]};let M=h;const f=localStorage.getItem(x1);if(f)try{M=JSON.parse(f)}catch{k("本机工程格式损坏，已打开初始工程。","error")}$t=!0,X2(M)?(Q1=f,Lt(h,!1),k("本机保存的抓放实验已停用。已保留原工程的本机数据。","error")):Lt(M),Ve(),E.angleUnit=xt,performance.mark("piper-app-ready"),la(),localStorage.getItem("piper-onboarded")||yn()}catch(s){k("初始化失败："+String(s),"error"),o("#connection-text").textContent="初始化失败，请查看日志"}}xn()}bH().catch(c=>{document.querySelector("#app").textContent="加载机械臂工作区失败："+String(c)});export{OH as n};
