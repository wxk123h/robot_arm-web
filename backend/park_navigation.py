"""Differential pivots, forward arcs and straights. Only the short straight undocking leg backs up."""
import copy
import heapq
import math
import numpy as np
# Adapted from scout_park/navigation.py. Yield every ten physics steps for IPC.
ROOF = .166
GROUND = -(.100498 + .080 + ROOF)
MOUNT = .045
HOME = (-5., 0.)
DOCK = (-MOUNT, 0.)
DOCK_PICK_RADIUS = .25
WAREHOUSE03 = (3.0, -3.40, -math.pi/2)
TRANSFER = ((-1.25, 0., 0.), (-1.25, 1.38, 0.), (3., 1.38, -math.pi/2), WAREHOUSE03)

def picks_dock(target):
    return math.dist(target[:2], DOCK) <= DOCK_PICK_RADIUS

# x, y, half length, half width
BLOCKS = [(-2.75, .12, .48, .51), (-5.85, 2.35, .56, .37), (-1.4,-2.48,.61,.32)]


TAU=2*math.pi
R=.63
OBSTACLES=BLOCKS+[(.33,0,.23,.235)]

class Unreachable(ValueError):
    pass

def wrap(a):
    return math.atan2(math.sin(a),math.cos(a))

def clear(p):
    x,y=p[:2]
    return (-7.7<x<4.4 and abs(y)<3.60 and
            all(max(abs(x-u)-a,0)**2+max(abs(y-v)-b,0)**2>.56**2
                for u,v,a,b in OBSTACLES))

def advance(p,length,k):
    x,y,a=p
    b=a+k*length
    if not k:
        return (x+length*math.cos(a),y+length*math.sin(a),a)
    return (x+(math.sin(b)-math.sin(a))/k,y+(math.cos(a)-math.cos(b))/k,b)

def samples(p,pieces,step=.045):
    for length,k in pieces:
        n=math.ceil(length/step)
        for j in range(n):
            p=advance(p,length/n,k)
            yield p

def connectors(p,q):
    # Common tangents between the start and end turning circles.
    x,y,a=p
    u,v,b=q
    for i in (-1,1):
        for j in (-1,1):
            dx=u-x+R*(i*math.sin(a)-j*math.sin(b))
            dy=v-y+R*(j*math.cos(b)-i*math.cos(a))
            lateral=R*(j-i)
            squared=dx*dx+dy*dy-lateral*lateral
            if squared<0:
                continue
            length=math.sqrt(squared)
            h=math.atan2(dy,dx)-math.atan2(lateral,length)
            yield [(R*((i*(h-a))%TAU),i/R),(length,0),(R*((j*(b-h))%TAU),j/R)]

def plan(start,goal,limit=3500,free_heading=False):
    if not clear(goal):
        raise Unreachable('目标靠近障碍物或超出道路范围，请重新选择')
    def cost(path):
        return sum(d for d,k in path)
    queue=[(0.,0.,tuple(start),[])]
    seen=set()
    best=float('inf')
    route=None
    while queue and len(seen)<limit:
        f,g,p,path=heapq.heappop(queue)
        if f>=best:
            break
        key=(round(p[0]*7),round(p[1]*7),round(wrap(p[2])*5))
        if key in seen:
            continue
        seen.add(key)
        # A differential base may set final yaw after reaching the position.
        if free_heading:
            bearing=math.atan2(goal[1]-p[1],goal[0]-p[0])
            tails=(tail for offset in (0,.5,-.5,1.,-1.)
                   for tail in connectors(p,(*goal[:2],bearing+offset)))
        else:
            tails=connectors(p,goal)
        for tail in sorted(tails,key=cost):
            if g+cost(tail)>=best:
                break
            if all(map(clear,samples(p,tail))):
                best=g+cost(tail)
                route=path+tail
                if free_heading:
                    return route
                break
        if route and len(seen)>120:
            break
        for k in (-1/R,0,1/R):
            edge=[(.32,k)]
            poly=list(samples(p,edge))
            if all(map(clear,poly)):
                q=poly[-1]
                h=max(math.dist(q[:2],goal[:2]),R*abs(wrap(q[2]-goal[2])))
                if free_heading:
                    h=math.dist(q[:2],goal[:2])
                heapq.heappush(queue,(g+.32+1.15*h,g+.32,q,path+edge))
    if route is None:
        raise Unreachable('没有找到可通行的弧线路径，请调整位置或朝向')
    return route

def at(sim,goal,dist=.003,angle=.006):
    x,y,a=sim.pose()
    return math.hypot(x-goal[0],y-goal[1])<dist and abs(wrap(a-goal[2]))<angle

def follow(sim,points,back=False):
    points=np.array(points)
    goal=points[-1]
    sim.route=points
    idx=0
    last=len(points)-1
    speed=0.
    for _ in range(6500):
        x,y,a=sim.pose()
        idx+=int(np.argmin(np.sum((points[idx:idx+15,:2]-[x,y])**2,axis=1)))
        left=math.dist((x,y),goal[:2])
        if idx>=last-3 and left<.018:
            along=(goal[0]-x)*math.cos(goal[2])+(goal[1]-y)*math.sin(goal[2])
            if (-along if back else along)<.00065:
                break
        sign=-1 if back else 1
        look=.22 if last-idx>30 else .12
        j=min(last,idx+round(look/.01))
        tx,ty,b=points[j]
        if j==last:
            ext=max(0,look-left)
            tx+=sign*ext*math.cos(b)
            ty+=sign*ext*math.sin(b)
        dx,dy=tx-x,ty-y
        curvature=2*(dy*math.cos(a)-dx*math.sin(a))/max(.002,dx*dx+dy*dy)
        curvature=np.clip(curvature,-2.15,2.15)
        speed=min(speed+.018,.72/(1+.40*abs(curvature)),max(.012,1.9*left) if last-idx<55 else .72)
        # Measured yaw response is about 0.31 times the ideal no-slip command.
        w=sign*speed*curvature
        yield from sim.drive(sign*speed,3.16*w+.052*math.tanh(w*28)+.7*(w-sim.d.qvel[sim.vel[2]]))
    else:
        raise RuntimeError('路径跟踪超时')
    yield from sim.drive(0,0,25)
    sim.route=[]

def pivot(sim,yaw):
    """Use opposing wheel speeds and stop on the shortest heading error."""
    for _ in range(650):
        error=wrap(yaw-sim.pose()[2])
        if abs(error)<.002:
            break
        yield from sim.drive(0.,np.clip(22*error,-3.2,3.2))
    yield from sim.drive(0.,0.,25)
    if abs(wrap(yaw-sim.pose()[2]))>.005:
        raise RuntimeError('原地转向未达到指定朝向')


def in_bay(p):
    # The tabletop overhangs the front tires. Use the actual 3-D contact
    # geometry in this lane instead of the general 56 cm clearance circle.
    return -1.4 <= p[0] <= 0 and abs(p[1]) <= .60


def straight(sim,goal,back=False):
    x,y,a=sim.pose()
    length=math.dist((x,y),goal[:2])
    if length>.001:
        heading=math.atan2(goal[1]-y,goal[0]-x)+(math.pi if back else 0)
        if abs(wrap(heading-a))>.003:
            yield from pivot(sim,heading)
        path=np.linspace((*sim.pose()[:2],heading),(*goal[:2],heading),math.ceil(length/.01)+1)
        yield from follow(sim,path,back)
    if abs(wrap(goal[2]-sim.pose()[2]))>.003:
        yield from pivot(sim,goal[2])


def bay_move(sim,goal):
    start=sim.pose()
    dx=goal[0]-start[0]
    if abs(dx)<.16 and abs(goal[1]-start[1])>.003 and start[0]>-.4:
        # Leave room for lateral realignment outside the table overhang.
        yield from straight(sim,(-.65,start[1],0.),True)
        dx=goal[0]-sim.pose()[0]
    yield from straight(sim,goal,dx<0)


def navigate(sim,reverse=False,target=None):
    dock=(*DOCK,0.)
    goal=tuple(target) if target is not None else ((*HOME,0.) if reverse else dock)
    if at(sim,goal):
        return
    start=tuple(sim.pose())
    local_start=in_bay(start) and not at(sim,dock)
    local_goal=target is not None and in_bay(goal)
    if local_start or local_goal:
        # Replay exactly the proposed wheel controls on an isolated MjData.
        # Do not change the live state if a tire, chassis or arm would collide.
        trial=copy.copy(sim)
        trial.d=copy.copy(sim.d)
        try:
            yield from run_bay(trial,goal,reverse,target)
            check_stop(trial,goal,target)
        except RuntimeError as exc:
            raise Unreachable('桌边空间不足，请向外移动目标或调整车头方向') from exc
        yield from run_bay(sim,goal,reverse,target)
    else:
        yield from regular_move(sim,start,goal,dock,reverse,target)
    check_stop(sim,goal,target)


def run_bay(sim,goal,reverse,target):
    dock=(*DOCK,0.)
    start=tuple(sim.pose())
    if target is not None and math.dist(start[:2],goal[:2])<.03:
        yield from pivot(sim,goal[2])
        return
    if in_bay(goal):
        if not in_bay(start):
            stage=(-1.02,0.,0.)
            yield from regular_move(sim,start,stage,dock,False,stage)
        yield from bay_move(sim,goal)
        return
    if start[0]>-.95:
        yield from bay_move(sim,(-1.275,start[1],0.))
    yield from regular_move(sim,tuple(sim.pose()),goal,dock,reverse,target)


def turn_until_path(sim,goal):
    """Retry from measured yaw during one bounded sweep. No intermediate stops."""
    x,y,yaw=sim.pose()
    direction=1 if wrap(math.atan2(goal[1]-y,goal[0]-x)-yaw)>=0 else -1
    last=yaw
    swept=0.
    for _ in range(420):
        yield from sim.drive(0.,direction*3.)
        pose=tuple(sim.pose())
        if not clear(pose):
            raise Unreachable('转向时已接近障碍物')
        delta=abs(wrap(pose[2]-last))
        if delta<.14:
            continue
        last=pose[2]
        swept+=delta
        try:
            pieces=plan(pose,goal,limit=125,free_heading=True)
        except Unreachable:
            if swept>=TAU:
                break
            continue
        points=[pose,*samples(pose,pieces,.01)]
        yield from follow(sim,points)
        return
    raise Unreachable('转向重规划未找到可通行路径')


def regular_move(sim,start,goal,dock,reverse,target):
    dist=math.dist(start[:2],goal[:2])
    # Avoid turning under the worktable. Keep the dedicated A-to-home route.
    if clear(start) and clear(goal) and dist<(.03 if target is not None else .002):
        yield from pivot(sim,goal[2])
    elif target is not None and clear(start) and clear(goal) and all(
            clear(p) for p in np.linspace(start,goal,math.ceil(dist/.025)+1)):
        heading=math.atan2(goal[1]-start[1],goal[0]-start[0])
        yield from pivot(sim,heading)
        path=np.linspace((*sim.pose()[:2],heading),(*goal[:2],heading),math.ceil(dist/.01)+1)
        yield from follow(sim,path)
        yield from pivot(sim,goal[2])
    else:
        try:
            yield from follow_route(sim,start,goal,dock,reverse,target)
        except Unreachable:
            # Only retry planning. Never retry a collision or a tracking failure.
            if target is None or not clear(start) or not clear(goal):
                raise
            yield from turn_until_path(sim,goal)
        if clear(sim.pose()) and abs(wrap(goal[2]-sim.pose()[2]))>.004:
            yield from pivot(sim,goal[2])


def check_stop(sim,goal,target):
    if np.linalg.norm(sim.d.qvel[sim.vel[:2]])>.01 or abs(sim.d.qvel[sim.vel[2]])>.01:
        raise RuntimeError('车辆尚未停稳')
    if not at(sim,goal,*((.035,.08) if target is not None else (.003,.006))):
        raise RuntimeError('停车偏差超限')


def follow_route(sim,start,goal,dock,reverse,target):
    exit_path=None
    if at(sim,dock):
        exit_path=[advance(start,-i*.01,0) for i in range(124)]
        start=exit_path[-1]
    if target is None and reverse and exit_path:
        # North aisle for return, with a forward U-turn at both ends.
        legs=[(-1.65,1.38,math.pi),(-5.87,1.38,math.pi),(-5.85,0.,0.)]
    elif target is None and not reverse:
        legs=[(-1.02,0.,0.)]
    else:
        approach=advance(goal,-.55,0)
        legs=[approach] if all(clear(advance(goal,-i*.025,0)) for i in range(23)) else [goal]
    route=[start]
    for q in legs:
        try:
            pieces=plan(route[-1],q)
        except Unreachable:
            if target is None or q==goal:
                raise
            pieces=plan(route[-1],goal)
        route.extend(samples(route[-1],pieces,.01))
    if target is None and not reverse:
        route.extend(samples(route[-1],[(1.02+DOCK[0],0)],.01))
    if target is None and reverse and exit_path:
        route.extend(samples(route[-1],[(.85,0)],.01))
    if (target is not None or (reverse and not exit_path)) and math.dist(route[-1][:2],goal[:2])>.1:
        route.extend(samples(route[-1],[(.55,0)],.01))
    if exit_path:
        yield from follow(sim,exit_path,True)
    yield from follow(sim,route)

def warehouse_route(sim, returning=False):
    if returning:
        legs = [(TRANSFER[2], True), (TRANSFER[1], False), (TRANSFER[0], False), ((*DOCK,0.), False)]
    else:
        legs = [(point, i==0) for i,point in enumerate(TRANSFER)]
    for point, back in legs:
        yield from straight(sim, point, back)
    check_stop(sim, legs[-1][0], None if returning else WAREHOUSE03)


class ParkDrive:
    def __init__(self, world):
        self.world = world
        self.d = world.data
        self.base = [int(world.model.joint(s).qposadr[0]) for s in ('x','y','yaw')]
        self.vel = [int(world.model.joint(s).dofadr[0]) for s in ('x','y','yaw')]
        self.task = None
        self.route = []
        self.status = '就绪'

    def pose(self):
        return self.d.qpos[self.base]

    def docked(self):
        return bool(at(self, (*DOCK,0.)) and self.task is None and max(abs(self.d.qvel[self.vel])) < .01)

    def stop(self, message='已停止'):
        self.task = None
        self.route = []
        self.d.ctrl[8:] = 0
        self.status = message

    def start(self, op, target=None):
        if self.task or self.world.error:
            return
        if op == 'warehouse03':
            target = WAREHOUSE03
        if op == 'point' and (target is None or not np.isfinite(target).all()):
            raise ValueError('目标位姿无效')
        self.remaining = 0
        self.world.display.ghost.clear()
        spin = op == 'point' and math.dist(self.pose()[:2],target[:2]) <= .12
        if spin:
            target = (*self.pose()[:2], target[2])
        snap = op == 'point' and not spin and picks_dock(target)
        self.task = (warehouse_route(self, op=='return03') if op in ('warehouse03','return03')
                     else navigate(self, op=='home', None if snap else target))
        self.status = '原地转向中' if spin else '导航中'
        return (*DOCK,0.) if snap else target

    def tick(self):
        try:
            next(self.task)
        except StopIteration:
            self.stop('已到达目标位姿')
            if self.docked():
                self.status = '已对准抓取区，可在网页视觉抓放'
        except Unreachable as exc:
            self.stop(str(exc))
        except Exception as exc:
            self.stop('导航停止，请重置摆位：'+str(exc))
            self.world.error = self.status

    def drive(self, v, w, count=1):
        for _ in range(count):
            self.d.ctrl[8:] = np.repeat([v-.20825*w,v+.20825*w],2)/.08
            for _ in range(10):
                self.world.sync_park_grasp(self.d)
                self.world.mj.mj_step(self.world.model,self.d)
                self.world.sync_park_grasp(self.d)
                collision = self.world.unexpected_contact(data=self.d)
                if collision:
                    if self.d is self.world.data:
                        self.world.collision = collision
                    raise RuntimeError(collision)
            if not np.isfinite(self.d.qpos).all():
                raise RuntimeError('数值求解中止')
            yield
