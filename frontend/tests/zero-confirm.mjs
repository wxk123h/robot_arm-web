import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';

// Only the isolated in-memory classroom fixture exposes this interface name.
const base = 'http://127.0.0.1:8057';
const config = await (await fetch(base + '/api/config')).json();
assert.equal(config.connection.runtime.interface, 'mock-classroom');
const readme = await fs.readFile(new URL('../../README.md', import.meta.url), 'utf8');
const pin = readme.match(/真机固定解锁码为 `([^`]+)`/)?.[1];
assert.ok(pin);
const out = new URL('../../reports/zero-confirm/', import.meta.url);
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PIPER_CHROMIUM || '/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const report = { fixture: 'mock-classroom', physical_can: false, errors: [] };
try {
  const page = await browser.newPage({ viewport: { width: 1480, height: 900 } });
  page.on('pageerror', error => report.errors.push(String(error)));
  await page.addInitScript(() => localStorage.setItem('piper-onboarded','1'));
  await page.goto(base + '/?qa=1');
  await page.waitForFunction(() => window.__piperQA?.getState()?.real?.connected);
  await page.locator('#model-loading').waitFor({ state: 'hidden' });
  report.asset = await page.locator('script[src]').first().getAttribute('src');
  const mode = async name => {
    await page.locator(`button[data-mode="${name}"]`).click();
    await page.waitForFunction(expected => window.__piperQA.getState().mode === expected, name);
  };
  const feedback = () => page.evaluate(() => {
    const { q, gripper } = window.__piperQA.getState().real;
    return { q, gripper };
  });
  await mode('observe');
  assert.equal(await page.locator('#view-model-zero').isDisabled(), true);
  await mode('real');
  report.before = await feedback();
  await page.locator('#view-model-zero').click();
  await page.waitForFunction(() => window.__piperQA.getPlan()?.status === 'rehearsed', null, { timeout: 45000 });
  report.goal_deg = await page.evaluate(() => window.__piperQA.getPlan().goal.q);
  assert.deepEqual(report.goal_deg.map(v => Math.round(v)), [0,2,-2,0,0,0]);
  report.after_rehearsal = await feedback();
  assert.deepEqual(report.after_rehearsal, report.before);
  await page.locator('#target-execute').click();
  const dialog = page.getByRole('dialog');
  await dialog.waitFor();
  assert.ok((await dialog.innerText()).includes(report.goal_deg.map(v => v.toFixed(2)).join(' / ')));
  assert.equal(await page.locator('#target-confirm-execute').isDisabled(), true);
  await page.screenshot({ path: new URL('confirmation.png', out).pathname });
  await page.locator('#target-confirm-area').check();
  await page.locator('#target-confirm-stop').check();
  await page.locator('#motion-pin').fill(pin);
  await page.locator('#target-confirm-execute').click();
  await page.waitForFunction(() => window.__piperQA.getState().run.status === 'running');
  await page.waitForFunction(() => window.__piperQA.getState().run.status === 'completed', null, { timeout: 45000 });
  report.after_execution = await feedback();
  assert.ok(report.after_execution.q.every((v,i) => Math.abs(v-report.goal_deg[i]) < 0.5));
  assert.equal(report.after_execution.gripper, report.before.gripper);
  assert.equal(await page.locator('#motion-lock').getAttribute('aria-pressed'), 'false');
  assert.deepEqual(report.errors, []);
  report.pass = true;
} finally {
  await browser.close();
  await fs.writeFile(new URL('report.json', out), JSON.stringify(report, null, 2));
}
console.log(JSON.stringify(report));
