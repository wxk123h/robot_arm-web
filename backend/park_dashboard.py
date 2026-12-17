"""Single-threaded MuJoCo display. The user owns the camera and task order."""
import math
import tkinter as tk
import numpy as np
import mujoco as mj
from contextlib import nullcontext
from .park_navigation import GROUND, wrap, DOCK, DOCK_PICK_RADIUS

# Adapted from scout_park/dashboard.py and preview.py.
def overview(cam):
    cam.lookat[:]=[-2.85,0,-.18]
    cam.distance=8.25
    cam.azimuth=90
    cam.elevation=-65

BG='#101c29'
FG='#f1f6fb'
MUTED='#a3b7cb'
MINT='#5ee6c4'
FONT='Noto Sans CJK SC'


class Dashboard:
    def __init__(self,world):
        self.world = world
        self.sim = world.drive
        self.opt = mj.MjvOption()
        self.root=root=tk.Tk()
        root.title('SCOUT MINI   /   PiPER     ·     工业园区')
        root.configure(bg=BG)
        self.w=1120 if root.winfo_screenwidth()>1150 and root.winfo_screenheight()>870 else 896
        self.h=self.w*9//16
        self.renderer=mj.Renderer(world.model,self.h,self.w,max_geom=3000)
        self.cam=mj.MjvCamera()
        mj.mjv_defaultCamera(self.cam)
        self.following=False
        overview(self.cam)
        self.closed=False
        self.pick=False
        self.anchor=self.goal=None
        self.buttons=[]
        self.status=tk.StringVar(value='就绪    选择任务，或使用定点导航')
        self.coords=tk.StringVar()
        top=tk.Frame(root,bg=BG)
        top.pack(fill='x',padx=17,pady=10)
        tk.Label(top,text='SCOUT MINI    /    PiPER',bg=BG,fg=FG,font=('DejaVu Sans',14,'bold')).pack(side='left')
        tk.Label(top,text='   •   工业园区',bg=BG,fg=MINT,font=(FONT,11)).pack(side='left')
        tk.Label(top,textvariable=self.coords,bg=BG,fg=MUTED,font=('DejaVu Sans Mono',10)).pack(side='right')
        self.canvas=c=tk.Canvas(root,width=self.w,height=self.h,highlightthickness=0,bg=BG)
        c.pack()
        self.image=c.create_image(0,0,anchor='nw')
        bar=tk.Frame(root,bg=BG)
        bar.pack(fill='x',padx=12,pady=(12,5))
        for label,fn in [('到达抓取区',lambda:self.action('dock')),('跟随视角',self.focus),
                         ('返回起点',lambda:self.action('home')),('➜  定点导航',self.select),
                         ('停止导航',self.stop),('全景',self.full)]:
            btn=tk.Button(bar,text=label,command=fn,relief='flat',borderwidth=0,
                          bg='#273c50',fg=FG,activebackground=MINT,activeforeground=BG,
                          disabledforeground='#8495a7',font=(FONT,11,'bold'),pady=6,cursor='hand2')
            btn.pack(side='left',fill='x',expand=True,padx=4)
            self.buttons.append(btn)
        tk.Label(root,textvariable=self.status,bg=BG,fg=MINT,font=(FONT,10),anchor='w').pack(fill='x',padx=17)
        tk.Label(root,text='左键拖动旋转    ·    右键拖动平移    ·    滚轮缩放    ·    定点模式下按住左键确定位置，拖出箭头指定车头方向，松开发车',
                 bg=BG,fg=MUTED,font=(FONT,9),anchor='w').pack(fill='x',padx=17,pady=(1,9))
        for button in (1,3):
            c.bind(f'<ButtonPress-{button}>',self.press)
            c.bind(f'<B{button}-Motion>',self.motion)
            c.bind(f'<ButtonRelease-{button}>',self.release)
        c.bind('<Button-4>',lambda e:self.zoom(e,.85))
        c.bind('<Button-5>',lambda e:self.zoom(e,1/.85))
        root.bind('<Escape>',lambda e:self.select(False))
        root.protocol('WM_DELETE_WINDOW',self.request_close)

    def lock(self):
        return nullcontext()

    def is_running(self):
        return not self.closed

    def request_close(self):
        self.closed=True

    def close(self):
        self.sim.stop()
        self.closed=True
        self.renderer.close()
        self.root.destroy()

    @property
    def busy(self):
        return self.sim.task is not None

    def sync(self,state_only=True):
        self.root.update()
        if self.closed:
            return
        docked=self.sim.docked()
        idle=not self.busy and not self.world.error
        states=[idle and not docked,True,idle,idle,self.busy]
        if not self.pick:
            self.status.set(self.world.error or self.sim.status)
        for i,active in enumerate(states):
            chosen=(i==3 and self.pick) or (i==0 and not docked)
            self.buttons[i].configure(state='normal' if active else 'disabled',
                bg=MINT if chosen and active else '#273c50',fg=BG if chosen and active else FG)
        self.canvas.config(cursor='crosshair' if self.pick else 'arrow')

        self.draw()

    def ground(self,x,y):
        u=(x-self.w/2)/self.f
        v=(self.h/2-y)/self.f
        ray=self.forward+u*self.right+v*self.up
        if ray[2]>=-1e-4:
            return None
        return (self.eye+ray*((GROUND-self.eye[2])/ray[2]))[:2]

    def project(self,p):
        rel=np.array([*p[:2],GROUND])-self.eye
        z=rel@self.forward
        if z<=.01:
            return None
        return (self.w/2+self.f*(rel@self.right)/z,self.h/2-self.f*(rel@self.up)/z)

    def draw(self):
        c=self.canvas
        if self.following:
            self.cam.lookat[:2]=self.sim.pose()[:2]
        self.renderer.update_scene(self.sim.d,self.cam,scene_option=self.opt)
        self.world.update_overlay(self.renderer.scene)
        l,r=self.renderer.scene.camera
        self.forward,self.up=l.forward.copy(),l.up.copy()
        self.right=np.cross(self.forward,self.up)
        self.eye=(l.pos+r.pos)/2
        self.f=self.h*l.frustum_near/(l.frustum_top-l.frustum_bottom)
        pix=self.renderer.render()
        self.photo=tk.PhotoImage(data=f'P6\n{self.w} {self.h}\n255\n'.encode()+pix.tobytes(),format='PPM')
        c.itemconfig(self.image,image=self.photo)
        c.delete('guide')
        if self.pick:
            ring=[self.project(np.array(DOCK)+DOCK_PICK_RADIUS*np.array([math.cos(t),math.sin(t)]))
                  for t in np.linspace(0,2*math.pi,49)]
            if all(ring):
                c.create_line(*ring,width=2,fill=MINT,tags='guide')
                c.create_text(*ring[12],text='抓取区',anchor='s',fill=MINT,tags='guide')
        path=[self.project(p) for p in getattr(self.sim,'route',[])[::5]]
        if len(path)>1 and all(path):
            c.create_line(*path,width=2,dash=(6,5),fill=MINT,tags='guide')
        if self.goal is not None:
            x,y,a=self.goal
            start=self.project((x,y))
            end=self.project((x+.48*math.cos(a),y+.48*math.sin(a)))
            if start and end:
                self.arrow(*start,*end,'guide')
        x,y,a=self.sim.pose()
        self.coords.set(f'X {x:6.3f} m    Y {y:6.3f} m    YAW {math.degrees(wrap(a)):6.1f}°')


    def arrow(self,x,y,u,v,tag):
        c=self.canvas
        c.create_line(x,y,u,v,width=6,arrow='last',arrowshape=(16,19,7),fill='#073947',tags=tag)
        c.create_line(x,y,u,v,width=3,arrow='last',arrowshape=(12,15,6),fill=MINT,tags=tag)
        c.create_oval(x-5,y-5,x+5,y+5,fill=MINT,outline=BG,width=2,tags=tag)

    def select(self,value=None):
        if self.busy or self.world.error:
            return
        self.pick=not self.pick if value is None else value
        self.anchor=None
        self.canvas.delete('drag')
        self.status.set('在路面按住左键，向车头方向拖动后松开。以底盘中心起拖可原地转向。Esc 取消' if self.pick else '就绪')

    def press(self,e):
        self.prev=(e.x,e.y)
        self.pan=e.num==3
        if self.pan:
            self.following=False
            if self.pick:
                self.select(False)
        if self.pick and not self.pan:
            self.anchor=self.prev

    def motion(self,e):
        if self.anchor:
            self.canvas.delete('drag')
            self.arrow(*self.anchor,e.x,e.y,'drag')
            return
        dx,dy=e.x-self.prev[0],e.y-self.prev[1]
        if self.pan:
            p,q=self.ground(*self.prev),self.ground(e.x,e.y)
            if p is not None and q is not None:
                self.cam.lookat[:2]+=p-q
        else:
            self.cam.azimuth-=dx*.35
            self.cam.elevation=np.clip(self.cam.elevation-dy*.28,-89,-10)
        self.prev=e.x,e.y

    def release(self,e):
        if self.anchor is None or e.num!=1:
            return
        x,y=self.anchor
        self.anchor=None
        self.canvas.delete('drag')
        p,q=self.ground(x,y),self.ground(e.x,e.y)
        if p is None or q is None or math.hypot(e.x-x,e.y-y)<12:
            self.status.set('请在地面拖出至少 12 像素的朝向箭头')
            return
        angle=math.atan2(q[1]-p[1],q[0]-p[0])
        center=self.project(self.sim.pose())
        if center and math.dist(center,(x,y))<=12:
            p=self.sim.pose()[:2]
        self.action('point',(*p,angle))

    def zoom(self,e,scale):
        if self.anchor:
            return
        p=self.ground(e.x,e.y)
        self.cam.distance=np.clip(self.cam.distance*scale,.55,15)
        self.draw()
        q=self.ground(e.x,e.y)
        if p is not None and q is not None:
            self.cam.lookat[:2]+=p-q
            self.draw()

    def full(self):
        self.following=False
        overview(self.cam)
        self.draw()

    def focus(self):
        self.following=True
        self.cam.distance=1.87
        self.cam.azimuth=63
        self.cam.elevation=-23
        self.cam.lookat[2]=.20

    def stop(self):
        self.sim.stop()
        self.goal=None

    def action(self,op,target=None):
        self.pick=False
        self.anchor=None
        self.canvas.delete("drag")
        self.goal=self.sim.start(op,target)
