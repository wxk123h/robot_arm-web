from pathlib import Path
import json,sys,time
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from backend.config import ROOT,Settings
from backend.kinematics import Kinematics
from backend.safety import Safety
from backend.planner import Planner
from backend.interpreter import preflight
from backend.drivers.base import ArmState

kin=Kinematics();cfg=Settings();planner=Planner(kin,Safety(kin,cfg))
def op(operation,**args):return {'op':operation,**args}
def calc(name,*args):return {'calc':name,'args':list(args)}
def var(name):return {'var':name}
def pose(q,w=35):return {'q':q,'gripper':w}
def move(name):return op('movej',pose=name)
def shift(z):return op('shift',delta=[0,0,z],frame='base')
def grip(w):return op('gripper',width=w,effort=.3)
def repeat(n,body):return op('repeat',count=n,body=body)
base=[0,55,-75,0,35,0];ee=kin.pose(base);print('drawing origin',ee)
poses={'准备位':pose(base),'取料上方':pose([-15,55,-75,0,35,0]),'放料上方':pose([15,55,-75,0,35,0])}
cases=[]
cases.append(('01-hello','Hello Piper',1,'认识使能、起始位与仿真运行。',{},[op('home'),repeat(2,[op('joint',joint=1,angle=-30),op('joint',joint=1,angle=30)]),op('joint',joint=1,angle=0)],[]))
cases.append(('02-wave','挥手',1,'用重复积木组合腕部与末端动作。',{'挥手起点':pose([0,50,-60,0,25,0])},[move('挥手起点'),repeat(5,[op('joint',joint=4,angle=-20),op('joint',joint=6,angle=25),op('joint',joint=4,angle=20),op('joint',joint=6,angle=-25)]),op('rest')],[]))
cases.append(('03-nod','点头与摇头',1,'用相对角度表达动作，注意回到起点。',{'准备位':pose(base)},[move('准备位'),repeat(2,[op('relative_joint',joint=5,angle=8),op('relative_joint',joint=5,angle=-16),op('relative_joint',joint=5,angle=8)]),repeat(2,[op('relative_joint',joint=1,angle=15),op('relative_joint',joint=1,angle=-30),op('relative_joint',joint=1,angle=15)])],[]))
teach={f'示教 {i+1}':pose([a,40,-55,0,25,0]) for i,a in enumerate([-20,-10,0,10,20])}
cases.append(('04-teach','示教再现',2,'先用参考姿态体验，再替换成真实记录点。',teach,[move(n) for n in teach],[]))
pick=[move('取料上方'),grip(70),shift(-20),grip(0),shift(20)]
place=[move('放料上方'),shift(-20),grip(70),shift(20)]
cases.append(('05-pick-place','抓取放置',2,'组合姿态、直线下降、夹爪与抬升。',poses,pick+place,['20 mm 轻质方块；固定夹具位置；仿真无接触模型']))
square=[op('set',name='边长',value=100),move('准备位'),op('shift',delta=[var('边长'),0,0],frame='base'),op('shift',delta=[0,var('边长'),0],frame='base'),op('shift',delta=[calc('neg',var('边长')),0,0],frame='base'),op('shift',delta=[0,calc('neg',var('边长')),0],frame='base')]
cases.append(('06-square','画正方形',2,'修改边长变量，观察四条直线和尾迹。',{'准备位':pose(base)},square,['软笔与笔夹；需要重新标定 TCP，示例高度不等于纸面']))
circle=[]
circle.append(op('movel',xyz=[ee[0]+35,ee[1],ee[2]]))
circle.append(op('for',name='角度',start=10,end=360,step=10,body=[op('movel',xyz=[calc('+',ee[0],calc('*',35,calc('cos',var('角度')))),calc('+',ee[1],calc('*',35,calc('sin',var('角度')))),ee[2]])]))
cases.append(('07-circle','画圆',3,'使用 for 循环和三角函数逼近圆弧。',{'准备位':pose(base)},[move('准备位')]+circle,['软笔与笔夹；半径 35 mm，36 段折线']))
stack=[op('for',name='行',start=0,end=2,step=1,body=[op('for',name='列',start=0,end=2,step=1,body=pick+[op('linear_pose',pose='放料上方',offset=[calc('*',var('行'),20),calc('*',var('列'),20),0]),shift(-20),grip(70),shift(20)])])]
cases.append(('08-pallet','码垛 3×3',3,'双重循环与姿态偏移，生成九个位置。',poses,stack,['9 个 15 mm 轻质方块；人工补料；仿真不模拟物块']))
tower=[op('for',name='层',start=0,end=2,step=1,body=pick+[move('放料上方'),op('linear_pose',pose='放料上方',offset=[0,0,calc('*',var('层'),15)]),shift(-15),grip(70),shift(15)])]
cases.append(('09-tower','搭塔',3,'用层数计算每一层的 Z 偏移。',poses,tower,['3 个 15 mm 轻质方块；需要重新测量放料高度']))
dance={'左':pose([-20,45,-55,-15,20,10]),'中':pose([0,55,-65,0,25,0]),'右':pose([20,45,-55,15,20,-10])}
cases.append(('10-dance','跳舞',2,'把动作封装成函数，进行有限次循环。',dance,[repeat(3,[op('call',name='舞步',args=[])])],[]))
# Stop retrying after a positive width reading or two attempts.
condition=op('if',condition=calc('>',{'get':'gripper'},5),
    then=[op('set',name='检测到开度',value=True),op('print',value='闭合后开度大于 5 mm，结束尝试。')],
    **{'else':[op('print',value='闭合后开度小于或等于 5 mm，张开夹爪。'),grip(70)]})
attempt=op('while',until=False,condition=calc('and',calc('<',var('尝试次数'),2),calc('not',var('检测到开度'))),
    body=[op('change',name='尝试次数',value=1),grip(0),op('wait',seconds=.5),condition])
cases.append(('11-react','条件反应',3,'闭合后判断夹爪开度，大于 5 mm 即结束，最多尝试两次。',{'准备位':pose(base)},
    [move('准备位'),op('set',name='尝试次数',value=0),op('set',name='检测到开度',value=False),attempt],
    ['测试物体；开度信号不能独立证明抓取成功']))

def assign(nodes,prefix,counter):
    for n in nodes:
        counter[0]+=1;n['id']=f'{prefix}-{counter[0]}'
        for k in ('body','then','else'):
            if k in n:assign(n[k],prefix,counter)

results=[]
for index,(slug,name,level,description,ps,body,props) in enumerate(cases,1):
    program=[op('enable'),op('speed',value=100)]+body
    project={'schema':1,'name':name,'description':description,'level':level,'poses':ps,'program':program,'props':props,'functions':{},
      'tutorial':[{'title':'了解本章目标','what':description,'why':'先在无硬件的情况下理解动作顺序。','see':'工作区中有完整程序；姿态库包含示例参考位置。'},
       {'title':'检查动作参数','what':'查看关节角、速度和姿态点；确认它们与示例一致。','why':'姿态是当前模型下的参考值，不能直接当作真机标定点。','see':'三维视图与右侧数值同步变化。','require':'enable'},
       {'title':'运行一次完整仿真','what':'点击仿真运行。试一次暂停、单步，再继续。','why':'每一段运动都经过限位与轨迹检查。','see':'幽灵沿程序运动，当前积木高亮；底部出现时间轴。','require':'completed'},
       {'title':'修改并再验证','what':'修改一个小参数，再次仿真；有实机时先按手册重新示教、校准和验收。','why':'修改参数会使已有预演记录失效。','see':'保存工程，刷新后仍可继续编辑。'}]}
    if index==11:
        project['tutorial']=[
            {'title':'找出循环结束条件','what':'查看“当条件成立时重复”后面的两个判断：尝试次数小于 2，并且尚未检测到开度。','why':'每轮开始时都重新判断，任一条件不成立就退出。','see':'记录次数的变量从 0 开始。'},
            {'title':'观察夹爪反馈','what':'运行仿真，查看闭合之后的开度和日志。','why':'夹爪开度大于 5 mm 时记录检测结果，否则张开夹爪。','see':'Mock 没有接触物块时会走空抓分支，最多两次。','require':'completed'},
            {'title':'换一个实际判断','what':'点开“条件”，把“J1 到达 30°”拖进一个新的“如果”判断槽。','why':'到位要比较反馈与目标角度，并留出允许误差。','see':'可以直接改关节、角度和误差。'}
        ]
    if index==10:project['functions']={'舞步':{'args':[],'body':[move('左'),move('中'),move('右'),move('中'),op('wait',seconds=.3)]}}
    assign(project['program'],slug,[0])
    for namef,f in project['functions'].items():assign(f['body'],slug+'-function',[0])
    t=time.perf_counter()
    try:
        result=preflight(project,planner,cfg,ArmState());project['duration']=result['duration'];project['preview']='/previews/'+slug+'.gif'
        (ROOT/'reports'/f'{slug}-preview.json').write_text(json.dumps(result,ensure_ascii=False))
        results.append({'file':slug,'ok':True,'duration':result['duration'],'compute_s':time.perf_counter()-t,'trace_samples':len(result['trace'])})
    except Exception as e:results.append({'file':slug,'ok':False,'error':str(e),'block':getattr(e,'block',None)})
    (ROOT/'examples'/f'{slug}.piper.json').write_text(json.dumps(project,ensure_ascii=False,indent=2))
    print(json.dumps(results[-1],ensure_ascii=False),flush=True)
(ROOT/'reports/example-preflight.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
if not all(r['ok'] for r in results):sys.exit(1)
