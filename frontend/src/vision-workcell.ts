import {candidateAngles} from './grasp';
import type {State, WorkcellDisplay} from './types';
import './vision-workcell.css';

type CameraFrame = {
  time: number;
  detections: Record<string, {top_m:number[];height_mm:number;camera:string;obb?:{size_m:number[]}}>;
};

type Options = {
  state: () => State | undefined;
  controlled: () => boolean;
  openFactory: () => Promise<void>;
  api: (path: string, method?: string, data?: object, signal?: AbortSignal) => Promise<Response>;
};

const workcellVersion = 5;
const aids = [
  ['grid', '桌面网格', '网格间距为 100 mm'],
  ['base', '基座轴向', '桌角方向标，红色 X、绿色 Y、蓝色 Z'],
  ['tcp', 'TCP 坐标轴', '跟随当前工具中心点'],
  ['workspace', '工作空间采样', '关节范围内的 TCP 位置示例，未筛选碰撞'],
  ['frustum', '相机视锥体', '显示俯视相机和可用腕部相机的视场'],
  ['projection', '相机投影线', '从检测相机到工件顶面中心'],
  ['obb', '工件 OBB', '有向包围盒和夹爪开合方向'],
  ['ghost', '抓取姿态虚影', '完成规划后显示本次计划夹取姿态，重置摆位可清除'],
  ['trail', 'TCP 轨迹', '记录仿真反馈轨迹，关闭后清空'],
] as const;
const labels: Record<string, string> = {red: '红方块', blue: '蓝长方块', yellow: '黄圆柱'};
const checkpoints: Record<string, string> = {closed: '双指接触', lifted: '离桌 ≥ 25 mm', placed: '放置区停稳'};

export class VisionWorkcellPanel {
  private panel?: HTMLElement;
  private capture?: AbortController;
  private timer?: number;
  private revision = 0;
  private pending = false;
  private captureSuspended = false;
  private changingDisplay = false;
  private message = '';
  private frame?: CameraFrame;

  constructor(private options: Options) {}

  mount(panel: HTMLElement) {
    if (this.panel === panel && panel.querySelector('.vision-workcell')) {
      this.update();
      return;
    }
    this.leave();
    this.panel = panel;
    panel.innerHTML = '<section class="vision-workcell"><h3>MuJoCo 原生工位</h3>' +
      '<small>可选组件 · 未安装原生 MuJoCo 时可使用浏览器工位</small>' +
      '<select id="native-scene" aria-label="原生仿真场景"><option value="desk">桌面工位</option><option value="parcel">原生工厂 · 快递动态分拣</option></select>' +
      '<div class="vision-actions"><button id="vision-enable" class="primary">打开原生窗口</button>' +
      '<button id="vision-reset">重置摆位</button><button id="vision-disable">退出工位</button><button id="vision-park-task" class="primary" hidden>固定路线投放到 03 仓库</button></div>' +
      '<p id="vision-status" aria-live="polite"></p><div id="vision-output" hidden>' +
      '<div class="vision-actions">' +
      '<button id="vision-recover" class="primary">解除碰撞并归零</button></div>' +
      '<div class="vision-actions"><select id="vision-color" aria-label="抓取工件"><option value="red">红方块</option><option value="blue">蓝长方块</option><option value="yellow">黄圆柱</option></select>' +
      '<button id="vision-grasp" class="primary">视觉抓放</button></div>' +
      `<label id="native-grasp">GraspNet · 几何候选<select id="native-tilt"><option value="">自动选择</option>${candidateAngles.map((a,i)=>`<option value="${a}">候选 ${i+1} · ${a}°</option>`).join('')}</select><small>绿色为选中姿态，紫色为其他候选</small></label>` +
      '<p id="vision-coordinate"></p><ul id="vision-checkpoints"></ul>' +
      `<fieldset class="vision-display">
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
            ${aids.map(([key, label, hint]) => `<label title="${hint}"><input type="checkbox" data-aid="${key}">${label}</label>`).join('')}
          </div>
        </details>
      </fieldset></div></section>`;
    const theme = this.el<HTMLSelectElement>('#vision-theme');
    const view = this.el<HTMLSelectElement>('#vision-view');
    theme.onchange = () => void this.changeDisplay({theme: theme.value as WorkcellDisplay['theme']});
    view.onchange = () => void this.changeDisplay({view: view.value as WorkcellDisplay['view']});
    this.el('#vision-home-view').onclick = () => void this.changeDisplay({view: 'default'});
    for (const [key] of aids) {
      const input = this.el<HTMLInputElement>(`[data-aid="${key}"]`);
      input.onchange = () => void this.changeDisplay({[key]: input.checked});
    }
    this.el('#vision-enable').onclick = () => void this.action('enable');
    this.el('#vision-disable').onclick = () => void this.action('disable');
    this.el('#vision-reset').onclick = () => void this.action('reset');
    this.el('#vision-grasp').onclick = () => void this.action('grasp');
    this.el('#vision-park-task').onclick = () => void this.action('park_task');
    this.el('#vision-recover').onclick = () => void this.action('recover');
    this.el<HTMLSelectElement>('#vision-color').onchange = () => this.paintFrame();
    this.update();
  }

  leave() {
    this.revision++;
    this.changingDisplay = false;
    this.pending = false;
    this.captureSuspended = false;
    this.message = '';
    this.frame = undefined;
    this.panel = undefined;
    this.stopCapture();
  }

  update() {
    if (!this.panel) return;
    const state = this.options.state();
    const allowed = !!state?.robot_id && ['piper','piper_x','nero'].includes(state.robot_id) && state.mode === 'sim' &&
      !state.real && this.options.controlled();
    const active = !!state?.vision;
    const scene=this.el<HTMLSelectElement>('#native-scene');
    const park=scene.querySelector('option[value="park"]');
    if(state?.robot_id==='piper'&&!park)scene.add(new Option('SCOUT MINI + PiPER 工业园区（鼠标定点导航）','park'));
    if(state?.robot_id!=='piper')park?.remove();
    scene.disabled=active||this.pending;
    if(active)scene.value=(state.vision as any).scene||'desk';
    this.el('#native-grasp').hidden=!allowed;
    this.el<HTMLSelectElement>('#native-tilt').disabled=this.pending||['running','paused'].includes(state?.run.status||'');
    this.el('#vision-grasp').textContent=this.el<HTMLSelectElement>('#native-tilt').value?'抓放所选候选':'视觉抓放';
    const versionMismatch = active && state.vision?.api_version !== workcellVersion;
    const running = state?.run.status === 'running' || state?.run.status === 'paused';
    const editable = allowed && !versionMismatch && !state?.estop && !running && !this.pending &&
      state?.target_plan?.status !== 'rehearsing';
    this.el('#vision-enable').hidden = active;
    this.el('#vision-reset').hidden = this.el('#vision-disable').hidden = !active;
    this.el('#vision-output').hidden = !active;
    for (const id of ['enable', 'reset', 'disable', 'grasp']) {
      this.el<HTMLButtonElement>('#vision-'+id).disabled = !editable || (id === 'grasp' && !!state?.err);
    }
    const display = state?.vision?.display;
    const task=this.el<HTMLButtonElement>('#vision-park-task');
    task.hidden=!active||scene.value!=='park';
    task.disabled=!editable||!!state?.err;
    this.el('#vision-color').closest('.vision-actions')!.toggleAttribute('hidden',scene.value==='park');
    this.el('#native-grasp').hidden=!allowed||scene.value==='park';

    this.el<HTMLFieldSetElement>('.vision-display').disabled = !allowed || !display || versionMismatch || this.pending || this.changingDisplay;
    if (display && !this.changingDisplay) {
      this.el<HTMLSelectElement>('#vision-theme').value = display.theme;
      this.el<HTMLSelectElement>('#vision-view').value = display.view;
      for (const [key] of aids) {
        this.el<HTMLInputElement>(`[data-aid="${key}"]`).checked = display[key];
      }
    }
    const recovery = this.el<HTMLButtonElement>('#vision-recover');
    recovery.disabled = !allowed || versionMismatch || this.pending || !!state?.estop || !state?.vision?.collision ||
      state?.target_plan?.status === 'rehearsing';
    const activity = state?.run.operation && ['vision-grasp','park-warehouse03'].includes(state.run.operation) ? state.run : null;
    this.el('#vision-status').textContent = !allowed ? '请在拥有控制权的 PiPER、PiPER X 或 NERO 纯仿真窗口中操作。'
      : versionMismatch ? '工位接口版本不一致，请重启 Piper 网页服务并刷新页面。'
      : (this.pending ? '正在处理工位请求…' : this.message) || state?.err
        || (activity?.status === 'completed' ? (activity.operation==='park-warehouse03'?activity.vision_phase:'抓放通过。控制权已归还网页。') : activity?.status === 'stopped'
          ? '视觉抓放已停止。' : activity?.vision_phase)
        || (active ? '已连接原生窗口。可在网页拖动 TCP、调节关节或运行积木。' : '打开独立的 MuJoCo 窗口，加载当前机型的 URDF 工位。');
    const list = this.el('#vision-checkpoints');
    if (!list.children.length) {
      for (const name of Object.keys(checkpoints)) list.append(document.createElement('li'));
    }
    Object.entries(checkpoints).forEach(([name, label], index) => {
      const item = list.children[index] as HTMLElement;
      const passed = !!activity?.completed?.includes(name);
      item.dataset.passed = String(passed);
      item.textContent = passed ? label+' ✓' : label;
    });
    if (active && allowed && !versionMismatch && !this.pending && !this.captureSuspended) {
      if (this.timer === undefined && !this.capture) this.schedule(0);
    } else {
      this.stopCapture();
      if (!active || !allowed) this.frame = undefined;
    }
  }

  private el<E extends HTMLElement = HTMLElement>(selector: string) {
    return this.panel!.querySelector<E>(selector)!;
  }

  private stopCapture() {
    window.clearTimeout(this.timer);
    this.timer = undefined;
    this.capture?.abort();
    this.capture = undefined;
  }

  private schedule(delay: number) {
    this.timer = window.setTimeout(() => void this.refreshFrame(), delay);
  }

  private async changeDisplay(changes: Partial<WorkcellDisplay>) {
    const revision = this.revision;
    this.changingDisplay = true;
    this.message = '';
    this.update();
    try {
      await this.options.api('/api/vision/workcell', 'POST', {action: 'display', changes});
    } catch (error) {
      if (this.revision === revision) this.message = String(error);
    } finally {
      if (this.revision === revision) {
        this.changingDisplay = false;
        this.update();
      }
    }
  }

  showGrasp(){
    this.el<HTMLSelectElement>('#vision-color').value='blue';
    this.el<HTMLSelectElement>('#native-tilt').value=String(candidateAngles[0]);
    this.update();
  }

  private tilt(){
    const angle=this.el<HTMLSelectElement>('#native-tilt').value;
    return angle?Number(angle):undefined;
  }

  private async action(action: string) {
    const revision = this.revision;
    this.message = '';
    this.pending = true;
    this.captureSuspended = action === 'disable';
    const color = this.el<HTMLSelectElement>('#vision-color').value;
    this.update();
    try {
      const scene=this.el<HTMLSelectElement>('#native-scene').value;
      if (action === 'enable') {
        const result = await this.options.api('/api/vision/capabilities');
        const caps=await result.json();
        if(caps.native===false)throw new Error('原生 MuJoCo 未安装，请选择浏览器 MuJoCo 或运行 ./install.sh --native');
        if (caps.version !== workcellVersion) throw new Error('请重启 Piper 网页服务并刷新页面。');
        if (this.revision !== revision) return;
        if (scene === 'parcel') {
          await this.options.openFactory();
          return;
        }
      }
      await this.options.api('/api/vision/workcell', 'POST', {action,color,scene,
        tilt:this.tilt()});
      if (this.revision === revision && action !== 'grasp') {
        this.frame = undefined;
        this.el('#vision-coordinate').textContent = '';
      }
    } catch (error) {
      if (this.revision === revision) {
        this.captureSuspended = false;
        this.message = String(error).includes('未知工位操作') || String(error).includes('Not Found')
          ? '工位接口版本不一致。请重启 Piper 网页服务并刷新页面。' : String(error);
      }
    } finally {
      if (this.revision === revision) {
        this.pending = false;
        this.update();
      }
    }
  }

  private async refreshFrame() {
    this.timer = undefined;
    const controller = new AbortController();
    const revision = this.revision;
    this.capture = controller;
    try {
      const angle=this.tilt();
      const query=angle===undefined?'':'?'+new URLSearchParams({color:this.el<HTMLSelectElement>('#vision-color').value,tilt:String(angle)});
      const response = await this.options.api('/api/vision/frame'+query, 'GET', undefined, controller.signal);
      const frame: CameraFrame = await response.json();
      if (!controller.signal.aborted && revision === this.revision) {
        this.frame = frame;
        this.paintFrame();
      }
    } catch (error) {
      if (!controller.signal.aborted && revision === this.revision) {
        this.el('#vision-coordinate').textContent = String(error);
      }
    } finally {
      if (this.capture === controller) {
        this.capture = undefined;
        if (revision === this.revision && this.options.state()?.vision) this.schedule(850);
      }
    }
  }

  private paintFrame() {
    if (!this.frame) return;
    const selected = this.el<HTMLSelectElement>('#vision-color').value;
    const detections = this.frame.detections;
    const detection = detections[selected];
    const point = detection?.top_m.map(value => (1000*value).toFixed(1)).join(' / ');
    const camera = detection?.camera === 'wrist' ? '腕部 D435' : '俯视';
    const width = detection?.obb ? ' · OBB 短边 '+Math.round(1000*detection.obb.size_m[1])+' mm' : '';
    this.el('#vision-coordinate').textContent = point
      ? labels[selected]+' · '+camera+' RGB-D · 基座 XYZ '+point+' mm'+width
      : '原生相机当前未识别到'+labels[selected]+'。';
  }
}
