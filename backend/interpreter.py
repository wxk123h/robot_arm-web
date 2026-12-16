"""Bounded JSON AST interpreter: no Python/JS eval, exec, imports or arbitrary code."""
import copy,hashlib,json,math,random,time
import numpy as np
from scipy.spatial.transform import Rotation as R
from .safety import ProgramError,finite,sdk_speed_percent
from .models import robot_profile
from .planner import simulation_motion_samples

OPS={'trajectory','capture_rgbd','enable','disable','home','zero','rest','speed','wait','wait_until','print','movej','joint','relative_joint','movej_xyz','movel','linear_pose','shift','rotate','gripper','record','set','change','repeat','while','for','if','call','checkpoint','list_set','list_remove'}
CONDITION_POLL_SECONDS=.02

def without_pose_images(project):
    poses=project.get('poses')
    if not isinstance(poses,dict):
        return project
    return {**project,'poses':{
        name:{key:value for key,value in pose.items() if key not in ('thumbnail','thumbnailPoseKey')}
        if isinstance(pose,dict) else pose
        for name,pose in poses.items()
    }}

def digest(project,settings):
    # Generating a pose image does not change a rehearsed motion.
    motion=without_pose_images(project)
    data={k:motion.get(k) for k in ('program','poses','functions','settings')}
    data['robot_id']=project.get('robot_id','piper')
    data['safety']=settings.model_dump()
    return hashlib.sha256(json.dumps(data,sort_keys=True,ensure_ascii=False,allow_nan=False).encode()).hexdigest()

def validate_project(project,robot_id=None):
    if not isinstance(project,dict) or project.get('schema',1)!=1:raise ProgramError('PROJECT_FORMAT','不支持的工程格式。')
    if project.get('simulation_scene')=='grasp-table-v1':
        raise ProgramError('CLASSROOM_ONLY','此工程使用已移除的桌面方块核验实验。')
    declared=project.get('robot_id','piper');profile=robot_profile(declared)
    if robot_id is not None and declared!=robot_id:raise ProgramError('ROBOT_MISMATCH','工程所属机械臂与当前型号不匹配，请切换型号后打开。')
    if len(json.dumps(project,ensure_ascii=False,allow_nan=False))>1_500_000:raise ProgramError('PROJECT_SIZE','工程超过 1.5 MB 限制。')
    if not isinstance(project.get('poses',{}),dict):raise ProgramError('POSE_FORMAT','姿态库格式错误。')
    for name,pose in project.get('poses',{}).items():
        if not isinstance(pose,dict) or len(name)>80:raise ProgramError('POSE_FORMAT','姿态名称或数据无效。')
        finite(pose.get('q'),profile['dof']);finite([pose.get('gripper',35)],1)
    from .block_resources import references, validate_reference
    for ref in references([project.get('program', []), project.get('functions', {})]):
        validate_reference(ref)
    count=0
    def visit(nodes,depth=0):
        nonlocal count
        if depth>16 or not isinstance(nodes,list):raise ProgramError('PROGRAM_DEPTH','程序嵌套过深或格式错误。')
        for n in nodes:
            count+=1
            if count>2000:raise ProgramError('PROGRAM_SIZE','积木超过 2000 个。')
            if isinstance(n,dict) and n.get('op')=='grasp_check':
                raise ProgramError('CLASSROOM_ONLY','工程包含已移除的方块核验积木。',n.get('id'))
            if not isinstance(n,dict) or n.get('op') not in OPS:raise ProgramError('UNKNOWN_OPERATION','工程包含不支持的指令。',n.get('id') if isinstance(n,dict) else None)
            if 'id' in n and (not isinstance(n['id'],str) or len(n['id'])>200):raise ProgramError('BLOCK_ID','积木标识无效。')
            for key in ('body','then','else'):
                if key in n:visit(n[key],depth+1)
    visit(project.get('program',[]))
    funcs=project.get('functions',{})
    if not isinstance(funcs,dict) or len(funcs)>100:raise ProgramError('FUNCTION_FORMAT','函数格式错误或过多。')
    for f in funcs.values():visit(f.get('body',[]))
    return project

class Context:
    def __init__(self,project,kin,state,settings):
        self.project=copy.deepcopy(project);self.kin=kin;self.state=state;self.settings=settings
        self.vars={};self.elapsed=0;self.speed=30;self.count=0;self.rng=random.Random(0);self.call_depth=0
        self.preview_only=False
        self.condition_evaluations=0;self._condition_state=None
        self.resources = None
    @staticmethod
    def boolean(value):
        if not isinstance(value,(bool,np.bool_)):
            raise ProgramError('CONDITION_TYPE','条件必须是真/假布尔值；请使用比较或到达条件，不能直接使用数字、文字或列表。')
        return bool(value)
    def condition(self,expression):
        # One fresh coherent feedback snapshot for each condition evaluation.
        # Never cache this across polling ticks or loop iterations.
        previous=self._condition_state
        if previous is None:self._condition_state=self.state()
        self.condition_evaluations+=1
        try:return self.boolean(self.value(expression))
        finally:self._condition_state=previous
    def value(self,x,depth=0):
        if depth>24:raise ProgramError('EXPRESSION_DEPTH','表达式嵌套过深。')
        sub=lambda a:self.value(a,depth+1)
        if isinstance(x,(str,bool)) or x is None:return x
        if isinstance(x,(int,float)):
            if not math.isfinite(x) or abs(x)>1e9:raise ProgramError('VALUE_LIMIT','数值超出范围。')
            return x
        if isinstance(x,list):
            if len(x)>1000:raise ProgramError('LIST_LIMIT','列表不能超过 1000 项。')
            return [sub(a) for a in x]
        if not isinstance(x,dict):raise ProgramError('EXPRESSION','表达式格式错误。')
        if 'var' in x:
            if x['var'] not in self.vars:raise ProgramError('UNDEFINED_VARIABLE',f"变量 {x['var']} 尚未赋值。")
            return self.vars[x['var']]
        if 'pose_ref' in x:return {'pose':str(x['pose_ref']),'offset':sub(x.get('offset',[0,0,0]))}
        if 'call' in x:
            name=x['call'];f=self.project.get('functions',{}).get(name)
            if not f or 'return' not in f:raise ProgramError('FUNCTION_RETURN','表达式必须调用有返回值的计算函数。')
            if self.call_depth>=12:raise ProgramError('RECURSION_LIMIT','函数调用超过 12 层。')
            args=[sub(v) for v in x.get('args',[])];params=f.get('args',[])
            if len(args)!=len(params):raise ProgramError('FUNCTION_ARGS','函数参数数量不匹配。')
            saved={p:(p in self.vars,self.vars.get(p)) for p in params};self.vars.update(zip(params,args));self.call_depth+=1
            try:
                for action in self.walk(f.get('body',[])):
                    if action['op']!='checkpoint':raise ProgramError('PURE_FUNCTION_ONLY','有返回值的函数只能计算。运动请封装为无返回值函数。')
                return self.value(f['return'],depth+1)
            finally:
                self.call_depth-=1
                for p,(present,value) in saved.items():
                    if present:self.vars[p]=value
                    else:self.vars.pop(p,None)
        if 'get' in x:
            state=self._condition_state if self._condition_state is not None else self.state();key=x['get']
            if key == 'holding':
                if self.resources is None or self.resources.scene is None:
                    raise ProgramError('HOLDING_UNAVAILABLE','夹爪是否夹持物体需要原生 MuJoCo 工位的双指接触力反馈。')
                objects=self.resources.scene.scene_state()['objects']
                return any(len(o['forces_n'])==2 and min(o['forces_n'])>.08 for o in objects.values())
            if key == 'obb':
                if self.resources is None:
                    raise ProgramError('OBB_SCENE', '请先打开原生 MuJoCo 工位。')
                return self.resources.read(x['color'], x['metric'])
            if key=='at_pose':
                name=x.get('pose');tolerance=x.get('tolerance',.5)
                if not isinstance(name,str) or not name.strip() or len(name)>80 or name=='__none__':
                    raise ProgramError('POSE_NAME','姿态判断需要有效的姿态名称；请先选择或记录姿态。')
                if isinstance(tolerance,(bool,np.bool_)) or not isinstance(tolerance,(int,float,np.integer,np.floating)) or not math.isfinite(tolerance) or not 0<=tolerance<=1e9:
                    raise ProgramError('POSE_TOLERANCE','姿态允许误差必须是非负有限角度，不能使用文字或布尔值。')
                pose=self.project.get('poses',{}).get(name)
                if not isinstance(pose,dict):
                    raise ProgramError('POSE_MISSING',f'姿态“{name}”不存在；请先在姿态库中添加，或先执行记录该名称的积木。')
                def joints(values,code,label):
                    if not isinstance(values,(list,tuple,np.ndarray)) or len(values)!=self.kin.dof or any(isinstance(v,(bool,np.bool_)) or not isinstance(v,(int,float,np.integer,np.floating)) or not math.isfinite(v) for v in values):
                        raise ProgramError(code,label+f'必须包含 {self.kin.dof} 个有限数值关节角。')
                    return np.asarray(values,dtype=float)
                goal=joints(pose.get('q'),'POSE_FORMAT',f'姿态“{name}”')
                actual=joints(state.q,'CONDITION_FEEDBACK','当前反馈')
                # Match movej's absolute joint targets. Do not wrap angles,
                # include gripper state, cache compiled joint values or send commands.
                return bool(np.all(np.abs(actual-goal)<=tolerance))
            if key=='joint':return state.q[self.index(sub(x.get('index',1)),self.kin.dof)]
            if key=='gripper':return state.gripper
            if key=='ee':return self.kin.pose(state.q)[self.index(sub(x.get('index',1)),6)]
            if key=='time':return self.elapsed
            raise ProgramError('SENSOR','传感量不支持。')
        op=x.get('calc');args=x.get('args',[])
        if not isinstance(args,list):raise ProgramError('EXPRESSION','运算参数必须是列表。')
        if op in ('and','or'):
            if len(args)<2:raise ProgramError('BOOLEAN_ARGS','且/或运算至少需要两个布尔条件。')
            # Preserve logical short circuit, but never use numeric/string truthiness.
            for item in args:
                value=self.boolean(sub(item))
                if op=='and' and not value:return False
                if op=='or' and value:return True
            return op=='and'
        if op=='not':
            if len(args)!=1:raise ProgramError('BOOLEAN_ARGS','非运算需要一个布尔条件。')
            return not self.boolean(sub(args[0]))
        return self.calculate(op,[sub(v) for v in args])
    def calculate(self,op,a):
        try:
            functions={'+':lambda:a[0]+a[1],'-':lambda:a[0]-a[1],'*':lambda:a[0]*a[1],'/':lambda:a[0]/a[1],'%':lambda:a[0]%a[1],
                '**':lambda:math.pow(a[0],max(-100,min(100,a[1]))),'<':lambda:a[0]<a[1],'>':lambda:a[0]>a[1],'==':lambda:a[0]==a[1],'!=':lambda:a[0]!=a[1],'<=':lambda:a[0]<=a[1],'>=':lambda:a[0]>=a[1],
                'neg':lambda:-a[0],'abs':lambda:abs(a[0]),'sqrt':lambda:math.sqrt(a[0]),'sin':lambda:math.sin(math.radians(a[0])),'cos':lambda:math.cos(math.radians(a[0])),
                'tan':lambda:math.tan(math.radians(a[0])),'asin':lambda:math.degrees(math.asin(a[0])),'acos':lambda:math.degrees(math.acos(a[0])),'atan':lambda:math.degrees(math.atan(a[0])),
                'round':lambda:round(a[0]),'ceil':lambda:math.ceil(a[0]),'floor':lambda:math.floor(a[0]),'ln':lambda:math.log(a[0]),'log10':lambda:math.log10(a[0]),'exp':lambda:math.exp(a[0]),
                'min':lambda:min(a),'max':lambda:max(a),'random':lambda:self.rng.randint(int(a[0]),int(a[1])),'random_float':lambda:self.rng.random(),
                'length':lambda:len(a[0]),'item':lambda:a[0][self.index(a[1],len(a[0]))],'join':lambda:''.join(str(v) for v in a),'empty':lambda:len(a[0])==0}
            functions.update({'list_get':lambda:self.list_get(*a),'list_repeat':lambda:self.list_repeat(*a),'list_reverse':lambda:list(reversed(a[0])),
                'list_sort':lambda:sorted(a[0],key=(lambda v:float(v)) if a[1]=='NUMERIC' else (lambda v:str(v).casefold()) if a[1]=='IGNORE_CASE' else str,reverse=a[2]==-1),
                'list_split':lambda:str(a[0]).split(str(a[1])) if a[2]=='SPLIT' else str(a[1]).join(map(str,a[0])),
                'list_sublist':lambda:a[0][self.list_index(a[0],a[1],a[2]):self.list_index(a[0],a[3],a[4])+1]})
            if op not in functions:raise ProgramError('EXPRESSION',f'不支持的运算：{op}')
            result=functions[op]()
            if isinstance(result,(float,int)) and (not math.isfinite(result) or abs(result)>1e9):raise ValueError()
            if isinstance(result,str) and len(result)>2000:raise ValueError()
            if isinstance(result,list) and len(result)>1000:raise ValueError()
            return result
        except (ValueError,ZeroDivisionError,TypeError,IndexError,OverflowError):raise ProgramError('MATH_ERROR','计算无效：请检查除零、函数定义域、列表索引或数值范围。')
    @staticmethod
    def index(value,n):
        if not isinstance(value,(float,int)) or int(value)!=value or not 1<=value<=n:raise ProgramError('INDEX','序号超出范围（从 1 开始）。')
        return int(value)-1
    def list_index(self,items,where,index=1,insert=False):
        if not isinstance(items,list):raise ProgramError('LIST_FORMAT','目标不是列表。')
        size=len(items)
        if where=='FIRST':i=0
        elif where=='LAST':i=size if insert else size-1
        elif where=='RANDOM':i=self.rng.randrange(size+int(insert)) if size or insert else -1
        elif where=='FROM_START':i=self.index(index,size+int(insert))
        elif where=='FROM_START_ZERO':
            if isinstance(index,bool) or not isinstance(index,(int,float)) or not 0<=index<size+int(insert) or int(index)!=index:
                raise ProgramError('INDEX','列表下标从 0 开始，必须是范围内的整数。')
            i=int(index)
        elif where=='FROM_END':i=size-self.index(index,size+int(insert))-1+int(insert)
        else:raise ProgramError('LIST_INDEX','列表索引方式无效。')
        if not 0<=i<size+int(insert):raise ProgramError('INDEX','列表索引超出范围。')
        return i
    def list_get(self,items,mode,where,index=1):
        i=self.list_index(items,where,index)
        if mode=='GET':return items[i]
        if mode=='GET_REMOVE':return items.pop(i)
        raise ProgramError('LIST_MODE','列表读取模式无效。')
    def list_repeat(self,value,count):
        if not isinstance(count,(int,float)) or int(count)!=count or not 0<=count<=1000:raise ProgramError('LIST_LIMIT','列表重复次数需为 0～1000 整数。')
        return [copy.deepcopy(value) for _ in range(int(count))]
    def walk(self,nodes):
        for node in nodes:
            self.count+=1
            if self.count>self.settings.max_iterations*20:raise ProgramError('EXECUTION_LIMIT','执行次数超出上限；检查条件循环。',node.get('id'))
            op=node['op']
            try:
                if op == 'trajectory':
                    for _ in range(node.get('times', 1)):
                        yield {**node, 'times': 1}
                elif op in ('set','change'):
                    name=node['name'];v=self.value(node.get('value',0));self.vars[name]=v if op=='set' else self.vars.get(name,0)+v
                    yield {**node,'op':'checkpoint'}
                elif op=='list_set':
                    a=self.value(node['list']) if 'list' in node else self.vars.get(node['name']);insert=node.get('mode')=='INSERT';i=self.list_index(a,node.get('where','FROM_START'),self.value(node.get('index',1)),insert)
                    if insert:
                        if len(a)>=1000:raise ProgramError('LIST_LIMIT','列表不能超过 1000 项。')
                        a.insert(i,self.value(node['value']))
                    else:a[i]=self.value(node['value'])
                    yield {**node,'op':'checkpoint'}
                elif op=='list_remove':
                    a=self.value(node['list']);a.pop(self.list_index(a,node.get('where','FROM_START'),self.value(node.get('index',1))));yield {**node,'op':'checkpoint'}
                elif op=='if':
                    yield {**node,'op':'checkpoint'}
                    yield from self.walk(node.get('then',[]) if self.condition(node['condition']) else node.get('else',[]))
                elif op in ('repeat','for','while'):
                    if op=='repeat':
                        n=self.value(node['count'])
                        if int(n)!=n or not 0<=n<=self.settings.max_iterations:raise ProgramError('LOOP_LIMIT','重复次数必须为范围内的整数。')
                        iterator=range(int(n))
                    elif op=='for':
                        start,end,step=[float(self.value(node[k])) for k in ('start','end','step')]
                        if not step:raise ProgramError('LOOP_STEP','循环步长不能为 0。')
                        n=max(0,int(math.floor((end-start)/step))+1)
                        if n>self.settings.max_iterations:raise ProgramError('LOOP_LIMIT','循环次数超出上限。')
                        iterator=(start+i*step for i in range(n))
                    else:iterator=range(self.settings.max_iterations+1)
                    for i in iterator:
                        if op=='while':
                            cond=self.condition(node['condition'])
                            if self.boolean(node.get('until',False)):cond=not cond
                            if not cond:break
                            # An OBB visibility test alone cannot predict removal of a
                            # workpiece in a kinematic preview. Never approve a
                            # truncated loop or churn through 1000 identical frames.
                            test=node['condition']
                            if (self.preview_only and i and isinstance(test,dict)
                                    and test.get('get')=='obb' and test.get('metric')=='visible'):
                                raise ProgramError('VISION_LOOP','预检时可见性条件仍成立。预检不会搬动物体，放入托盘后物体也可能仍可见。单件分拣请用「如果」，多件请设置有限次数并在每轮重新识别。')
                            if i==self.settings.max_iterations:raise ProgramError('LOOP_LIMIT','条件循环仍未结束，已达到次数上限。')
                        if op=='for':self.vars[node['name']]=i
                        yield {**node,'op':'checkpoint',**({'condition_poll':True} if op=='while' else {})}
                        yield from self.walk(node.get('body',[]))
                elif op=='call':
                    f=self.project.get('functions',{}).get(node['name'])
                    if f is None:raise ProgramError('UNDEFINED_FUNCTION',f"没有定义函数 {node['name']}。")
                    if self.call_depth>=12:raise ProgramError('RECURSION_LIMIT','函数调用层数超过 12。')
                    args=[self.value(v) for v in node.get('args',[])];params=f.get('args',[])
                    if len(args)!=len(params):raise ProgramError('FUNCTION_ARGS','函数参数数量不匹配。')
                    saved={p:(p in self.vars,self.vars.get(p)) for p in params}
                    self.vars.update(zip(params,args));self.call_depth+=1
                    yield from self.walk(f.get('body',[]))
                    self.call_depth-=1
                    for p,(present,value) in saved.items():
                        if present:self.vars[p]=value
                        else:self.vars.pop(p,None)
                else:
                    # Wait condition must be evaluated against fresh state on each tick.
                    yield {k:(v if k in ('id','op','name','frame','axis','condition','breakpoint') else self.value(v)) for k,v in node.items()}
            except ProgramError as e:
                e.block=e.block or node.get('id');raise
            except (KeyError,TypeError,ValueError,IndexError) as e:raise ProgramError('BAD_INSTRUCTION',f'积木参数错误：{e}',node.get('id'))

def motion_target(action,context,state,planner,*,geometry=False,sdk_speed=None):
    op=action['op'];q=np.array(state.q);cfg=context.settings
    requested=action.get('speed',context.speed)
    speed=sdk_speed_percent(requested) if sdk_speed is not None else float(requested)*cfg.speed/100
    path_options={'geometry':True} if geometry else {}
    if op=='zero':return planner.zero(q,speed,**path_options)
    if op=='home':target=planner.kin.profile['home_q']
    elif op=='rest':target=planner.kin.profile['rest_q']
    elif op=='movej':
        if 'pose' in action:
            ref=action['pose'];name=ref.get('pose') if isinstance(ref,dict) else ref
            pose=context.project.get('poses',{}).get(name)
            if pose is None:raise ProgramError('POSE_MISSING',f"找不到姿态 {action['pose']}。请先在姿态库添加。")
            target=pose['q']
            if isinstance(ref,dict) and any(ref.get('offset',[])):
                t=planner.kin.fk(target);t[:3,3]+=finite(ref['offset'],3)/1000;target=planner.kin.ik(t,q)
        else:target=action['q']
    elif op in ('joint','relative_joint'):
        idx=context.index(action['joint'],planner.kin.dof);target=q.copy();target[idx]=(q[idx] if op=='relative_joint' else 0)+action['angle']
        return planner.joint(q,target,speed,held_axes=[i for i in range(planner.kin.dof) if i!=idx],**path_options)
    elif op in ('movej_xyz','movel','linear_pose','shift','rotate'):
        t=planner.kin.fk(q)
        if op=='linear_pose':
            ref=action['pose'];name=ref.get('pose') if isinstance(ref,dict) else ref
            pose=context.project.get('poses',{}).get(name)
            if pose is None:raise ProgramError('POSE_MISSING','直线目标姿态不存在。')
            t=planner.kin.fk(pose['q']);t[:3,3]+=finite(action.get('offset',[0,0,0]),3)/1000
            if isinstance(ref,dict):t[:3,3]+=finite(ref.get('offset',[0,0,0]),3)/1000
        elif op in ('movel','movej_xyz'):
            if op=='movej_xyz':path_options['joint_space']=True
            t[:3,3]=finite(action['xyz'],3)/1000
            if sum(key in action for key in ('rpy','quat','tool_z'))>1:
                raise ProgramError('INVALID_POSE','同一动作只能指定一种朝向。')
            if 'quat' in action:
                quat=finite(action['quat'],4)
                if np.linalg.norm(quat)<1e-9:raise ProgramError('INVALID_POSE','四元数不能为零。')
                t[:3,:3]=R.from_quat(quat).as_matrix()
                return planner.linear_intent(q,t,speed,**path_options)
            if 'tool_z' in action:
                return planner.linear_intent(q,t,speed,tool_z=action['tool_z'],**path_options)
            if 'rpy' in action:t[:3,:3]=R.from_euler('xyz',finite(action['rpy'],3),degrees=True).as_matrix()
            if op=='movej_xyz':return planner.linear_intent(q,t,speed,**path_options)
        elif op=='shift':
            delta=finite(action['delta'],3)/1000
            if action.get('frame','base') not in ('base','tool'):raise ProgramError('FRAME','坐标系必须为基座或工具。')
            t[:3,3]+=t[:3,:3]@delta if action.get('frame')=='tool' else delta
        else:
            if 'quat' in action:
                quat=finite(action['quat'],4)
                if np.linalg.norm(quat)<1e-9 or 'axis' in action or 'angle' in action:
                    raise ProgramError('INVALID_POSE','相对旋转需要有效且独立的四元数。')
                frame=action.get('frame','base')
                if frame not in ('base','tool'):raise ProgramError('FRAME','坐标系必须为基座或工具。')
                rot=R.from_quat(quat).as_matrix()
                t[:3,:3]=t[:3,:3]@rot if frame=='tool' else rot@t[:3,:3]
                return planner.linear_intent(q,t,speed,**path_options)
            axis=action.get('axis','z')
            if axis not in ('x','y','z'):raise ProgramError('AXIS','旋转轴无效。')
            rot=R.from_euler(axis,action['angle'],degrees=True).as_matrix()
            t[:3,:3]=t[:3,:3]@rot if action.get('frame')=='tool' else rot@t[:3,:3]
        return planner.linear(q,t,speed,**path_options)
    else:return None
    return planner.joint(q,target,speed,**path_options)

MOTION_OPS={'home','zero','rest','movej','joint','relative_joint','movej_xyz','movel','linear_pose','shift','rotate'}

def preflight(project,planner,settings,start,cancelled=None,elapsed_start=0,*,sdk_speed=None,fast_simulation=False,resources=None):
    validate_project(project,planner.kin.robot_id);state=copy.deepcopy(start);ctx=Context(project,planner.kin,lambda:state,settings)
    ctx.resources = resources
    ctx.preview_only=True
    ctx.elapsed=elapsed_start
    trace=[];steps=[];enabled=False;total=0;bounds=np.array([state.q,state.q]);last_block=None;deadline=time.perf_counter()+15
    conditions=[];warnings=[]
    if sdk_speed is not None:
        ctx.speed=sdk_speed
        warnings.append('真机由 SDK 速度档执行，预演时长为仿真估算。')
    def check_budget():
        if (cancelled and cancelled()) or time.perf_counter()>deadline:raise ProgramError('PREVIEW_CANCELLED','预检查已取消或超过 15 秒计算预算。请拆分程序。')
    for action in ctx.walk(project['program']):
        check_budget()
        bid=action.get('id');op=action['op'];last_block=bid
        try:
            duration=0;qs=None
            if op=='enable':enabled=True
            elif op=='disable':enabled=False
            elif op=='speed':
                ctx.speed=float(action['value'])
                if not 1<=ctx.speed<=100:raise ProgramError('SPEED_LIMIT','速度需为 1%～100%。')
            elif op == 'capture_rgbd':
                if resources is None:
                    raise ProgramError('OBB_SCENE', '请先打开原生 MuJoCo 工位。')
                resources.capture()
            elif op in MOTION_OPS or op == 'trajectory':
                if not enabled:raise ProgramError('MISSING_ENABLE','运动前需要“使能机械臂”积木。')
                if op == 'trajectory':
                    if resources is None:
                        raise ProgramError('JOINT_FILE', '轨迹积木需要本机轨迹库。')
                    approach, recorded = resources.paths(planner, state.q, action)
                    qs = path = np.vstack((approach, recorded[1:]))
                else:
                    path=motion_target(action,ctx,state,planner,sdk_speed=sdk_speed)
                    qs=simulation_motion_samples(path) if fast_simulation else path
                duration=(len(qs)-1)*.02
                if op=='zero' and not np.allclose(qs[-1],planner.kin.profile['zero_q']):
                    angles=' / '.join(f'{v:.2f}' for v in qs[-1])
                    warnings.append(f'按软件余量归零，本段目标为 [{angles}] °。')
                for index,q in enumerate(qs):
                    if index%3==0 or index==len(qs)-1:trace.append({'t':round(total+index*.02,4),'q':q.tolist(),'gripper':state.gripper,'block':bid})
                state.q=qs[-1].tolist();bounds[0]=np.minimum(bounds[0],path.min(axis=0));bounds[1]=np.maximum(bounds[1],path.max(axis=0))
            elif op=='gripper':
                if not enabled:raise ProgramError('MISSING_ENABLE','夹爪运动前需要使能积木。')
                effort=action.get('effort',planner.safety.gripper_effort_default())
                planner.safety.gripper(action['width'],effort);state.gripper=action['width'];duration=.8
            elif op=='wait':
                seconds=action['seconds']
                if isinstance(seconds,bool) or not isinstance(seconds,(int,float)) or not math.isfinite(seconds) or not 0<=seconds<=300:raise ProgramError('WAIT_LIMIT','单次等待需为 0～300 秒内有限数值。')
                duration=float(seconds)
            elif op=='wait_until':
                timeout=action.get('timeout',10)
                if isinstance(timeout,bool) or not isinstance(timeout,(int,float)) or not math.isfinite(timeout) or not 0<timeout<=30:raise ProgramError('WAIT_LIMIT','条件等待超时必须为大于 0 且不超过 30 秒的有限数值。')
                timeout=float(timeout)
                matched=ctx.condition(action['condition'])
                while not matched and duration<timeout:
                    check_budget()
                    remaining=timeout-duration
                    duration=timeout if remaining<=CONDITION_POLL_SECONDS else round(duration+CONDITION_POLL_SECONDS,12)
                    ctx.elapsed=round(elapsed_start+total+duration,12)
                    if total+duration>settings.max_runtime:raise ProgramError('RUNTIME_LIMIT','预计运行时间超过设置上限。请拆分程序。')
                    matched=ctx.condition(action['condition'])
                conditions.append({'block':bid,'scope':'model_only','result':'satisfied_in_model' if matched else 'unresolved_in_model',
                                   'waited_s':duration,'timeout_s':timeout,'at_s':round(elapsed_start+total,12)})
                if not matched:warnings.append(f'等待条件 {bid or "未命名积木"} 在模型等待 {timeout:g} 秒后仍未满足；后续轨迹仅为条件性预览，实际运行会继续检查并在超时时停止。')
            elif op=='checkpoint' and action.get('condition_poll') is True:
                # Polling loops advance model time, even with an empty body.
                duration=CONDITION_POLL_SECONDS
            elif op=='record':ctx.project.setdefault('poses',{})[action['name']]={'q':state.q.copy(),'gripper':state.gripper}
            total=round(total+duration,12);ctx.elapsed=round(elapsed_start+total,12)
            if total>settings.max_runtime:raise ProgramError('RUNTIME_LIMIT','预计运行时间超过设置上限。请拆分程序。')
            if len(trace)>30000:raise ProgramError('TRACE_LIMIT','轨迹过大，请减少循环次数。')
            if duration or op not in ('checkpoint',):steps.append({'block':bid,'op':'while' if op=='checkpoint' and action.get('condition_poll') is True else op,'start':round(total-duration,3),'duration':round(duration,3)})
            if qs is None:trace.append({'t':total,'q':state.q.copy(),'gripper':state.gripper,'block':bid})
        except ProgramError as e:e.block=e.block or bid;raise
    if ctx.condition_evaluations:warnings.insert(0,'条件与分支按预演模型状态求值，不代表真实反馈会满足相同条件或采用相同分支；运行时会重新读取反馈判断。')
    return {'duration':round(total,3),'steps':steps,'trace':trace,'ranges':bounds.T.tolist(),'start':start.dict(),'end':state.dict(),'hash':digest(project,settings),
            'warnings':list(dict.fromkeys(warnings)),'condition_checks':conditions,'condition_scope':'model_only'}
