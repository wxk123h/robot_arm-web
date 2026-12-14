import type {State} from './types';
import './vision-workcell.css';

type CameraFrame = {
  time: number;
  detections: Record<string, {top_m:number[];height_mm:number;camera:string;obb?:{size_m:number[]}}>;
};

type Options = {
  state: () => State | undefined;
  controlled: () => boolean;
  api: (path: string, method?: string, data?: object, signal?: AbortSignal) => Promise<Response>;
};

const workcellVersion = 4;
const labels: Record<string, string> = {red: '红方块', blue: '蓝长方块', yellow: '黄圆柱'};
const checkpoints: Record<string, string> = {closed: '双指接触', lifted: '离桌 ≥ 25 mm', placed: '放置区停稳'};

export class VisionWorkcellPanel {
  private panel?: HTMLElement;
  private capture?: AbortController;
  private timer?: number;
  private revision = 0;
  private pending = false;
  private captureSuspended = false;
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
      '<div class="vision-actions"><button id="vision-enable" class="primary">打开原生窗口</button>' +
      '<button id="vision-reset">重置摆位</button><button id="vision-disable">退出工位</button></div>' +
      '<p id="vision-status" aria-live="polite"></p><div id="vision-output" hidden>' +
      '<div class="vision-actions">' +
      '<button id="vision-recover" class="primary">解除碰撞并归零</button></div>' +
      '<div class="vision-actions"><select id="vision-color" aria-label="抓取工件"><option value="red">红方块</option><option value="blue">蓝长方块</option><option value="yellow">黄圆柱</option></select>' +
      '<button id="vision-grasp" class="primary">视觉抓放</button></div>' +
      '<p id="vision-coordinate"></p><ul id="vision-checkpoints"></ul></div></section>';
    this.el('#vision-enable').onclick = () => void this.action('enable');
    this.el('#vision-disable').onclick = () => void this.action('disable');
    this.el('#vision-reset').onclick = () => void this.action('reset');
    this.el('#vision-grasp').onclick = () => void this.action('grasp');
    this.el('#vision-recover').onclick = () => void this.action('recover');
    this.el<HTMLSelectElement>('#vision-color').onchange = () => this.paintFrame();
    this.update();
  }

  leave() {
    this.revision++;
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
    const recovery = this.el<HTMLButtonElement>('#vision-recover');
    recovery.disabled = !allowed || versionMismatch || this.pending || !!state?.estop || !state?.vision?.collision ||
      state?.target_plan?.status === 'rehearsing';
    const activity = state?.run.operation === 'vision-grasp' ? state.run : null;
    this.el('#vision-status').textContent = !allowed ? '请在拥有控制权的 PiPER、PiPER X 或 NERO 纯仿真窗口中操作。'
      : versionMismatch ? '工位接口版本不一致，请重启 Piper 网页服务并刷新页面。'
      : (this.pending ? '正在处理工位请求…' : this.message) || state?.err
        || (activity?.status === 'completed' ? '抓放通过。控制权已归还网页。' : activity?.status === 'stopped'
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

  private async action(action: string) {
    const revision = this.revision;
    this.message = '';
    this.pending = true;
    this.captureSuspended = action === 'disable';
    const color = this.el<HTMLSelectElement>('#vision-color').value;
    this.update();
    try {
      if (action === 'enable') {
        const result = await this.options.api('/api/vision/capabilities');
        if ((await result.json()).version !== workcellVersion) throw new Error('请重启 Piper 网页服务并刷新页面。');
      }
      await this.options.api('/api/vision/workcell', 'POST', {action, color});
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
      const response = await this.options.api('/api/vision/frame', 'GET', undefined, controller.signal);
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
