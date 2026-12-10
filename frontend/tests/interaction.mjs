/**
 * Real-pointer teaching regression suite. No QA setter or hardware commands.
 * Run from any directory:
 *   PIPER_TEST_URL=http://127.0.0.1:8012 node frontend/tests/interaction.mjs
 * Optional PIPER_CHROMIUM selects an already installed Chromium executable.
 * QA reads projected handle coordinates; all changes use normal page controls.
 */
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const base = new URL(process.env.PIPER_TEST_URL || 'http://127.0.0.1:8012');
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname), 'Use an isolated local Mock service');
assert.notEqual(base.port, '8000', 'Port 8000 belongs to the existing user service; this suite must not touch it');
const qaUrl = new URL(base); qaUrl.searchParams.set('qa', '1');
const executable = process.env.PIPER_CHROMIUM || '/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const output = path.join(root, 'reports/interaction');
await fs.mkdir(output, {recursive: true});
const report = {
  started_at: new Date().toISOString(), url: qaUrl.href, hardware_tested: false,
  input_method: 'Playwright mouse/keyboard and visible controls; QA getters only',
  checks: [], errors: [], external_requests: [], expected_disconnects: [], timings: {},
  tolerances: {marker_position_mm: 0.05, marker_orientation_rad: 0.0001, joint_deg: 0.1},
};
const browser = await chromium.launch({headless: true, executablePath: executable,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader']});
report.browser = await browser.version();
const context = await browser.newContext({viewport: {width: 1600, height: 1000}});
const frames = [], transports = new Set();
let severConnection = false, page;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const maxDiff = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const quatDistance = (a, b) => {
  const dot = Math.abs(a.reduce((s, v, i) => s + v * b[i], 0) / Math.hypot(...a) / Math.hypot(...b));
  return 2 * Math.acos(Math.min(1, dot));
};
const quatProduct = (a, b) => [
  a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],
  a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],
  a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],
  a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2],
];
const isLocal = url => {const u = new URL(url); return ['data:', 'blob:', 'about:'].includes(u.protocol) || u.host === base.host;};
const messages = (direction, type, since = 0, label = 'controller') => frames.filter(f =>
  f.direction === direction && f.message.type === type && f.at >= since && f.page === label);
async function until(fn, description, timeout = 15000) {
  const start = Date.now(); let last;
  while (Date.now() - start < timeout) {last = await fn(); if (last) return last; await sleep(60);}
  throw new Error(`Timed out: ${description}; last=${JSON.stringify(last)}`);
}
async function attach(p, label) {
  p.on('pageerror', e => report.errors.push({page: label, kind: 'pageerror', message: String(e)}));
  p.on('console', message => {
    if (message.type() !== 'error') return;
    const item = {page: label, kind: 'console', message: message.text()};
    if (severConnection && /WebSocket|ERR_CONNECTION|ERR_INTERNET_DISCONNECTED/i.test(item.message)) report.expected_disconnects.push(item);
    else report.errors.push(item);
  });
  p.on('request', request => {if (!isLocal(request.url())) report.external_requests.push({page: label, url: request.url()});});
  p.on('websocket', socket => {if (!isLocal(socket.url())) report.external_requests.push({page: label, url: socket.url()});});
  // Transparent forwarding records actual UI messages. Closing this transport
  // later simulates a real socket loss without changing application state.
  await p.routeWebSocket(url => new URL(url).pathname === '/ws', client => {
    if (!isLocal(client.url())) {
      report.external_requests.push({page: label, url: client.url()});
      void client.close({code: 1008, reason: 'QA forbids external sockets'}); return;
    }
    if (severConnection) {void client.close({code: 1001, reason: 'QA intentional link loss'}); return;}
    const server = client.connectToServer();
    transports.add({client, server, label});
    const capture = (direction, raw) => {
      try {const message = JSON.parse(String(raw)); if (!['heartbeat', 'pong'].includes(message.type)) frames.push({at: Date.now(), page: label, direction, message});}
      catch {report.errors.push({page: label, kind: 'invalid_ws_json', message: String(raw).slice(0, 200)});}
    };
    client.onMessage(raw => {capture('sent', raw); server.send(raw);});
    server.onMessage(raw => {capture('received', raw); client.send(raw);});
  });
}
await context.route('**/*', route => isLocal(route.request().url()) ? route.continue() : route.abort('blockedbyclient'));
const read = async (method, p = page) => p.evaluate(name => {
  const api = window.__piperQA;
  if (!api || typeof api[name] !== 'function') throw new Error(`Missing read-only QA method: ${name}`);
  return api[name]();
}, method);
const target = () => read('getTarget');
const state = () => read('getState');
const plan = () => read('getPlan');
function marker(t) {
  assert.equal(t?.marker_xyz?.length, 3, 'QA must expose actual marker_xyz in mm');
  assert.equal(t?.marker_quat?.length, 4, 'QA must expose actual marker_quat');
  return {xyz: t.marker_xyz, quat: t.marker_quat};
}
function sameMarker(a, b, label = 'Marker changed') {
  const before = marker(a), after = marker(b);
  assert.ok(distance(before.xyz, after.xyz) <= report.tolerances.marker_position_mm, `${label}: position ${distance(before.xyz, after.xyz)} mm`);
  assert.ok(quatDistance(before.quat, after.quat) <= report.tolerances.marker_orientation_rad, `${label}: orientation ${quatDistance(before.quat, after.quat)} rad`);
}
async function settled({valid = false, afterSeq = -1} = {}) {
  return until(async () => {
    const t = await target();
    return t && t.seq > afterSeq && t.status !== 'solving' && t.solved_seq === t.seq &&
      !t.stream_pending && (t.local_seq == null || t.local_seq <= t.solved_seq) && (!valid || t.status === 'valid') && t;
  }, `target ${valid ? 'valid' : 'settled'} after sequence ${afterSeq}`, 20000);
}
async function closeDialog(p = page) {
  if (await p.locator('#dialog').isVisible()) await p.locator('.dialog-head button').click();
}
async function ensureTeaching() {
  // A prior disconnected session may leave an explicitly invalid target.
  // Start a new target through the visible reset action, not a QA setter.
  await resetTarget();
}
async function resetTarget() {
  await closeDialog();
  const before = await target();
  if (before) {
    await page.locator('#target-reset').click();
    await until(async () => {const t = await target(); return t && t.id !== before.id;}, 'fresh reset target identity');
  } else await page.locator('#teach-toggle').click();
  const t = await settled({valid: true});
  if (await page.locator('#gizmo-all').getAttribute('aria-pressed') !== 'true') await page.locator('#gizmo-all').click();
  return t;
}
async function handles(p = page) {return read('getHandleScreenPositions', p);}
function point(value, label) {
  assert.ok(value && Number.isFinite(value.x) && Number.isFinite(value.y), `Missing projected handle ${label}`);
  return value;
}
async function drag(key, {steps = 12, scale = 1, fast = false} = {}) {
  const positions = await handles(), from = point(positions[key], key);
  const end = point(from.dragTo, `${key}.dragTo`);
  const to = {x: from.x + (end.x - from.x) * scale, y: from.y + (end.y - from.y) * scale};
  assert.ok(distance([from.x, from.y], [to.x, to.y]) > 1, `${key} drag vector too short`);
  const before = await target(), started = Date.now();
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  try {
    if (fast) {
      for (let i = 1; i <= steps; i++) {
        const fraction = i / steps;
        await page.mouse.move(from.x + (to.x - from.x) * fraction,
          from.y + (to.y - from.y) * fraction);
      }
    } else await page.mouse.move(to.x, to.y, {steps});
  } finally {await page.mouse.up();}
  const releasedAt = Date.now();
  await until(async () => {const t = await target(); return t && Math.max(t.seq, t.local_seq || 0) > before.seq;}, `${key} pointer drag emits a new goal`);
  const released = await target();
  return {before, released, started, releasedAt, from, to};
}
async function check(name, fn) {
  const start = Date.now();
  try {const details = await fn(); report.checks.push({name, ok: true, duration_ms: Date.now() - start, ...details}); console.log('PASS', name); return true;}
  catch (error) {
    const item = {name, ok: false, duration_ms: Date.now() - start, error: String(error), stack: error.stack};
    if (page) item.target_at_failure = await target().catch(() => null);
    report.checks.push(item); process.exitCode = 1; console.error('FAIL', name, error.message);
    if (page) await page.screenshot({path: path.join(output, `failure-${name}.png`)}).catch(() => {});
    return false;
  }
}
async function expectDisabled(p, selectors) {
  for (const selector of selectors) assert.ok(await p.locator(selector).isDisabled(), `${selector} must be disabled`);
}
const actions = ['#teach-toggle', '#target-plan', '#target-rehearse', '#target-execute', '#target-add-block', '#record-ghost'];
const goalCommands = new Set(['target_begin', 'target_update', 'target_joints', 'target_plan', 'plan_rehearse', 'plan_execute']);

try {
  page = await context.newPage(); await attach(page, 'controller');
  const ready = await check('bootstrap_isolated_mock', async () => {
    await page.goto(qaUrl.href);
    if (await page.locator('#onboarding-done').isVisible()) await page.locator('#onboarding-done').click();
    await page.waitForFunction(() => window.__piperQA?.getState()?.mode === 'sim');
    if (await page.locator('#takeover').isVisible()) {await page.locator('#takeover').click(); await page.locator('#confirm-dialog').click();}
    await page.locator('#model-loading').waitFor({state: 'hidden'});
    await until(async () => !(await page.locator('#teach-toggle').isDisabled()), 'local control ownership');
    const s = await state(); assert.equal(s.mode, 'sim'); assert.ok(!s.real?.connected, 'This suite only permits a Mock-only test service');
    await page.locator('#import-file').setInputFiles({name: 'interaction-qa.piper.json', mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({schema: 1, name: '交互示教自动验收', level: 3, poses: {}, program: []}))});
    await ensureTeaching();
    return {mode: s.mode, mock_q: s.sim.q, qa_getters_only: true};
  });
  if (!ready) throw new Error('Bootstrap failed; interaction checks cannot run');

  await check('six_dof_handles_simultaneously_visible', async () => {
    const h = await handles(); for (const key of ['tx', 'ty', 'tz', 'rx', 'ry', 'rz']) {point(h[key], key); point(h[key].dragTo, `${key}.dragTo`);}
    await page.screenshot({path: path.join(output, 'six-dof-handles.png')});
    return {handles: h};
  });

  for (const key of ['tx', 'ty', 'tz', 'rx', 'ry', 'rz']) await check(`pointer_${key}_and_no_release_snapback`, async () => {
    await resetTarget(); await page.locator('#gizmo-space').selectOption('world'); const initialState = await state();
    const movement = await drag(key, {scale: 0.5});
    const after = await settled({afterSeq: movement.before.seq});
    const deltaMm = distance(marker(movement.before).xyz, marker(after).xyz);
    const deltaRad = quatDistance(marker(movement.before).quat, marker(after).quat);
    const axis = 'xyz'.indexOf(key[1]);
    if (key.startsWith('t')) {
      assert.ok(Math.abs(marker(after).xyz[axis] - marker(movement.before).xyz[axis]) > 0.1, `${key} did not translate its intended axis`);
      for (let i = 0; i < 3; i++) if (i !== axis) assert.ok(Math.abs(marker(after).xyz[i] - marker(movement.before).xyz[i]) < 0.05, `${key} moved another world axis`);
      assert.ok(deltaRad < 0.0001, 'Translation changed orientation');
    } else {
      assert.ok(deltaRad > 0.001, `${key} did not rotate the marker`); assert.ok(deltaMm <= 0.05, `Orientation-only drag moved TCP by ${deltaMm} mm`);
      const beforeQuat = marker(movement.before).quat, delta = quatProduct(marker(after).quat, [-beforeQuat[0], -beforeQuat[1], -beforeQuat[2], beforeQuat[3]]);
      for (let i = 0; i < 3; i++) if (i !== axis) assert.ok(Math.abs(delta[i]) < 0.0001, `${key} rotated around another world axis`);
    }
    sameMarker(movement.released, after, 'Marker snapped during solve');
    await sleep(1100); const stable = await target(); sameMarker(after, stable, 'Marker snapped after release');
    assert.ok(maxDiff(initialState.sim.q, (await state()).sim.q) < 1e-6, 'Virtual dragging mutated the current Mock state');
    return {delta_mm: deltaMm, delta_rad: deltaRad, status: after.status, seq: after.seq, solve_ms: after.solve_ms};
  });

  await check('world_local_and_w_e_preserve_goal', async () => {
    await resetTarget(); await drag('tx', {scale: 0.4}); await settled(); const before = await target();
    await page.locator('#gizmo-space').selectOption('local'); sameMarker(before, await target(), 'world to local changed goal');
    await page.locator('#gizmo-space').selectOption('world');
    await page.locator('#gizmo-all').focus(); await page.keyboard.press('w');
    assert.ok(Object.keys(await handles()).some(key => /^t[xyz]$/.test(key)));
    assert.ok(!Object.keys(await handles()).some(key => /^r[xyz]/.test(key)));
    sameMarker(before, await target(), 'W changed goal');
    await page.keyboard.press('e');
    assert.ok(Object.keys(await handles()).some(key => /^r[xyz]/.test(key)));
    assert.ok(!Object.keys(await handles()).some(key => /^t[xyz]$/.test(key)));
    sameMarker(before, await target(), 'E changed goal');
    await page.locator('#gizmo-all').click(); await sleep(300);
    const after = await target(); sameMarker(before, after); assert.equal(after.seq, before.seq, 'View/filter actions emitted a target update');
    return {seq: after.seq};
  });

  await check('rapid_drag_commits_latest_goal', async () => {
    await resetTarget(); const movement = await drag('ty', {steps: 55, scale: 0.8, fast: true});
    const after = await settled({afterSeq: movement.before.seq}), settledAt = Date.now();
    const sent = messages('sent', 'target_update', movement.started); assert.ok(sent.length >= 2, 'Rapid drag did not exercise multiple streamed updates');
    const latest = sent.at(-1).message;
    assert.equal(after.seq, latest.seq); assert.equal(after.solved_seq, latest.seq);
    assert.ok(distance(after.xyz, latest.xyz) < 0.001); assert.ok(quatDistance(after.quat, latest.quat) < 0.0001);
    assert.ok(distance(marker(after).xyz, latest.xyz) < 0.05); assert.ok(quatDistance(marker(after).quat, latest.quat) < 0.0001);
    await sleep(600); sameMarker(after, await target(), 'Late older solution overwrote latest goal');
    return {updates_sent: sent.length, latest_seq: latest.seq, final_status: after.status,
      pointer_gesture_ms: movement.releasedAt - movement.started, last_release_to_settle_ms: settledAt - movement.releasedAt};
  });

  await check('unreachable_goal_remains_visible_and_blocks_actions', async () => {
    await resetTarget(); const before = await target(), current = (await state()).sim.q;
    const x = page.locator('[data-target-axis="0"]'); await x.fill('2000'); await x.press('Tab');
    const invalid = await settled({afterSeq: before.seq}); assert.equal(invalid.status, 'invalid');
    assert.ok(Math.abs(marker(invalid).xyz[0] - 2000) < 0.05, 'Rejected marker was reset or clamped silently');
    await sleep(700); sameMarker(invalid, await target(), 'Invalid marker snapped back');
    await expectDisabled(page, ['#target-plan', '#target-execute', '#target-add-block', '#record-ghost']);
    assert.ok(maxDiff(current, (await state()).sim.q) < 1e-6);
    assert.ok((await page.locator('#target-status').innerText()).trim(), 'Invalid goal needs a visible reason');
    await page.screenshot({path: path.join(output, 'unreachable-retained.png')});
    return {requested_x_mm: invalid.xyz[0], marker_x_mm: marker(invalid).xyz[0], reason: invalid.reason};
  });

  const jointOK = await check('actual_joint_ring_drag_changes_absolute_target', async () => {
    await resetTarget(); const before = await target(), current = (await state()).sim.q;
    let h = await handles(); const selectable = Object.keys(h).filter(key => /^joint[1-6]$/.test(key));
    assert.ok(selectable.length, 'QA must expose at least one actual link/joint selection point');
    const key = selectable.includes('joint1') ? 'joint1' : selectable[0], pick = point(h[key], key);
    await page.mouse.click(pick.x, pick.y);
    await until(async () => (await handles()).joint, 'selected actual joint ring');
    const movement = await drag('joint', {scale: 0.65}); const after = await settled({valid: true, afterSeq: before.seq});
    const joints = messages('sent', 'target_joints', movement.started); assert.ok(joints.length, 'Ring must emit absolute target_joints');
    assert.equal(joints.at(-1).message.q.length, 6); assert.ok(maxDiff(after.q, current) > 0.5, 'Joint target must differ from current Mock state');
    assert.ok(maxDiff(current, (await state()).sim.q) < 1e-6, 'Joint ring moved Mock current state');
    sameMarker(movement.released, after, 'Joint ring goal snapped back');
    return {joint: key, q_before: before.q, q_after: after.q, commands: joints.length};
  });

  await check('record_and_add_block_use_goal_not_current_mock', async () => {
    assert.ok(jointOK, 'A distinct valid joint target is required for this check');
    const goal = await settled({valid: true}), current = (await state()).sim.q;
    assert.ok(maxDiff(goal.q, current) > 0.5);
    await page.locator('#record-ghost').click(); await page.locator('#pose-name').fill('QA交互目标'); await page.locator('#save-pose').click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('piper-blocks-project-v1')));
    assert.ok(maxDiff(saved.poses['QA交互目标'].q, goal.q) < 1e-6, 'Recorded stale Mock state instead of solved goal');
    await page.locator('#target-add-block').click();
    if (await page.locator('#pose-name').isVisible()) {await page.locator('#pose-name').fill('QA交互积木目标'); await page.locator('#save-pose').click();}
    const added = await page.evaluate(() => JSON.parse(localStorage.getItem('piper-blocks-project-v1')));
    assert.ok(added.program.some(node => node.op === 'movej'), 'Target did not add a movej block');
    const referenced = added.program.filter(node => node.op === 'movej').map(node => typeof node.pose === 'string' ? added.poses[node.pose] : node.pose);
    assert.ok(referenced.some(pose => pose?.q && maxDiff(pose.q, goal.q) < 1e-6), 'Added movej does not reference the goal joints');
    return {goal_q: goal.q, current_mock_q: current, recorded_q: saved.poses['QA交互目标'].q};
  });

  await check('single_click_plans_and_completes_full_rehearsal', async () => {
    await settled({valid: true}); const current = (await state()).sim.q, started = Date.now();
    await page.locator('#target-plan').click();
    const complete = await until(async () => {const p = await plan(); return p?.status === 'rehearsed' && p;}, 'complete independent Mock rehearsal', 45000);
    const planned = messages('sent', 'target_plan', started), rehearsed = messages('sent', 'plan_rehearse', started);
    assert.equal(planned.length, 1); assert.equal(rehearsed.length, 1, 'One plan click must start complete rehearsal');
    const previews = messages('received', 'target_preview', started).filter(f => f.message.plan_id === complete.id);
    assert.ok(previews.length >= 2); assert.ok(previews.some(f => f.message.done === true), 'No completed trajectory receipt');
    assert.ok(Date.now() - started >= complete.duration * 1000 * 0.7, 'Rehearsal receipt arrived before full trajectory duration');
    assert.ok(maxDiff(current, (await state()).sim.q) < 1e-6, 'Rehearsal mutated the current Mock driver');
    assert.equal(messages('sent', 'plan_execute', started).length, 0, 'Plan click implicitly executed');
    assert.ok(!(await page.locator('#target-execute').isDisabled()));
    await page.screenshot({path: path.join(output, 'rehearsal-completed.png')});
    return {plan_id: complete.id, duration_s: complete.duration, elapsed_ms: Date.now() - started, preview_frames: previews.length};
  });

  await check('explicit_rehearse_then_execute_sim', async () => {
    const previous = await plan(); assert.equal(previous?.status, 'rehearsed');
    const current = (await state()).sim.q, started = Date.now();
    await page.locator('#target-rehearse').click();
    await until(() => messages('received', 'target_preview', started).some(f => f.message.plan_id === previous.id && f.message.done), 'second explicit rehearsal', 45000);
    await until(async () => (await plan())?.status === 'rehearsed', 'second rehearsal receipt');
    assert.ok(maxDiff(current, (await state()).sim.q) < 1e-6);
    const executeStarted = Date.now(); await page.locator('#target-execute').click();
    if (await page.locator('#confirm-dialog').isVisible()) await page.locator('#confirm-dialog').click();
    await until(() => messages('sent', 'plan_execute', executeStarted).length > 0, 'explicit sim execution request');
    const command = messages('sent', 'plan_execute', executeStarted).at(-1).message; assert.equal(command.mode, 'sim');
    await until(async () => {const s = await state(); return maxDiff(s.sim.q, previous.goal.q) < 0.1 && !['running', 'paused'].includes(s.run.status) && s;}, 'cached plan reaches Mock goal', 45000);
    return {plan_id: previous.id, goal_q: previous.goal.q, final_mock_q: (await state()).sim.q};
  });

  await check('editing_goal_invalidates_old_plan', async () => {
    await resetTarget(); await drag('tx', {scale: 0.3}); await settled({valid: true});
    await page.locator('#target-plan').click();
    const old = await until(async () => {const p = await plan(); return p?.status === 'rehearsed' && p;}, 'new rehearsal for stale-plan test', 45000);
    const movement = await drag('ty', {scale: 0.3}); await settled({afterSeq: movement.before.seq});
    const after = await plan(); assert.ok(!after || after.id !== old.id || after.status === 'invalid', 'Old plan still valid after new goal');
    assert.ok(await page.locator('#target-execute').isDisabled(), 'Old plan execute button still enabled');
    return {old_plan_id: old.id, replacement_plan: after?.id || null, replacement_status: after?.status || null};
  });

  await check('readonly_tab_disables_goal_controls_and_pointer', async () => {
    await resetTarget(); const observer = await context.newPage(); await attach(observer, 'observer');
    try {
      await observer.goto(qaUrl.href);
      if (await observer.locator('#onboarding-done').isVisible()) await observer.locator('#onboarding-done').click();
      await observer.locator('#readonly').waitFor({state: 'visible'});
      await observer.locator('#model-loading').waitFor({state: 'hidden'});
      await expectDisabled(observer, actions);
      for (let axis = 0; axis < 6; axis++) assert.ok(await observer.locator(`[data-target-axis="${axis}"]`).isDisabled());
      const h = await handles(), p = point(h.tx, 'controller tx'), to = point(p.dragTo, 'controller tx.dragTo'), started = Date.now();
      await observer.mouse.move(p.x, p.y); await observer.mouse.down(); await observer.mouse.move(to.x, to.y, {steps: 8}); await observer.mouse.up(); await sleep(400);
      assert.equal(frames.filter(f => f.page === 'observer' && f.at >= started && f.direction === 'sent' && goalCommands.has(f.message.type)).length, 0);
      return {disabled_controls: actions.length + 6};
    } finally {await observer.close();}
  });

  await check('actual_socket_disconnect_disables_goal_controls', async () => {
    severConnection = true;
    for (const transport of transports) if (transport.label === 'controller') {
      await transport.client.close({code: 1001, reason: 'QA intentional link loss'}).catch(() => {});
      await transport.server.close({code: 1001, reason: 'QA intentional link loss'}).catch(() => {});
    }
    await until(async () => (await page.locator('#connection-text').innerText()).includes('中断'), 'actual closed WebSocket indicator');
    await expectDisabled(page, actions);
    for (let axis = 0; axis < 6; axis++) assert.ok(await page.locator(`[data-target-axis="${axis}"]`).isDisabled());
    return {transport_closed: true, disabled_controls: actions.length + 6};
  });
} catch (error) {
  report.fatal = String(error); process.exitCode = 1; console.error(error);
} finally {
  await check('no_javascript_errors_or_external_requests', async () => {
    assert.deepEqual(report.errors, []); assert.deepEqual(report.external_requests, []);
    assert.ok(!frames.some(f => f.direction === 'sent' && f.message.mode === 'real'), 'Unexpected real-mode command');
    return {page_errors: 0, external_requests: 0, real_commands: 0};
  });
  report.finished_at = new Date().toISOString();
  report.pass = !report.fatal && report.checks.every(check => check.ok);
  report.websocket = {
    observed_frames: frames.length,
    target_commands: frames.filter(f => f.direction === 'sent' && goalCommands.has(f.message.type)),
    target_errors: frames.filter(f => f.direction === 'received' && f.message.type === 'target_error'),
    preview_receipts: frames.filter(f => f.direction === 'received' && f.message.type === 'target_preview' && f.message.done),
  };
  await fs.writeFile(path.join(root, 'reports/interaction-e2e.json'), JSON.stringify(report, null, 2));
  await browser.close();
  console.log(JSON.stringify({pass: report.pass, checks: report.checks.length, failed: report.checks.filter(c => !c.ok).map(c => c.name), report: path.join(root, 'reports/interaction-e2e.json')}, null, 2));
}
