/** Browser diagnostic only: no dependency install, hardware, or driver mutation.
 * PIPER_PERF_TAG=after node scripts/benchmark_interaction.mjs
 */
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const require = createRequire(new URL('../frontend/package.json', import.meta.url));
const {chromium} = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = new URL(process.env.PIPER_TEST_URL || 'http://127.0.0.1:8012');
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname));
assert.notEqual(url.port, '8000'); url.searchParams.set('qa', '1');
const tag = process.env.PIPER_PERF_TAG || 'after';
assert.match(tag, /^[a-z0-9_-]+$/i);
const stats = a => {
  const s = [...a].sort((a, b) => a - b);
  return {n:s.length, min:s[0], median:s[Math.floor(s.length/2)],
    p95:s[Math.min(s.length-1, Math.floor(s.length*.95))], max:s.at(-1),
    mean:s.reduce((a,b)=>a+b,0)/s.length};
};
const browser = await chromium.launch({headless:true,
  executablePath:process.env.PIPER_CHROMIUM || '/home/agilex/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  args:['--no-sandbox','--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport:{width:1600,height:1000}});
const errors = [], external = [];
page.on('pageerror', error => errors.push(String(error)));
await page.route('**/*', route => {
  const request = new URL(route.request().url());
  if (request.host === url.host || ['blob:', 'data:'].includes(request.protocol)) return route.continue();
  external.push(request.href); return route.abort('blockedbyclient');
});
try {
  await page.goto(url.href);
  await page.waitForFunction(() => window.__piperQA?.getState()?.mode === 'sim');
  if (await page.locator('#onboarding-done').isVisible()) await page.locator('#onboarding-done').click();
  if (await page.locator('#takeover').isVisible()) {await page.locator('#takeover').click();await page.locator('#confirm-dialog').click();}
  await page.locator('#model-loading').waitFor({state:'hidden'});
  const previous = await page.evaluate(() => window.__piperQA.getTarget());
  if (previous) await page.locator('#target-reset').click(); else await page.locator('#teach-toggle').click();
  await page.waitForFunction(id => {const t=window.__piperQA.getTarget();return t?.status==='valid'&&t.id!==id;}, previous?.id);
  const simBefore = await page.evaluate(() => window.__piperQA.getState().sim.q);
  assert.ok(!await page.evaluate(() => window.__piperQA.getState().real?.connected));
  const queries = await page.evaluate(async () => {
    const out=[];
    for (let i=0;i<9;i++) {await new Promise(requestAnimationFrame);const start=performance.now();window.__piperQA.getHandleScreenPositions();out.push(performance.now()-start);}
    return out;
  });
  const raf = await page.evaluate(async () => {
    const out=[];let last;
    for(let i=0;i<61;i++){const time=await new Promise(requestAnimationFrame);if(last!==undefined)out.push(time-last);last=time;}
    return out;
  });
  const handle = await page.evaluate(() => window.__piperQA.getHandleScreenPositions().tx);
  assert.ok(handle?.dragTo, 'A visible real translation handle is required');
  await page.evaluate(() => {
    window.__pointerTiming=[];
    document.addEventListener('pointermove',()=>window.__pointerTiming.push(performance.now()),{capture:true});
  });
  await page.mouse.move(handle.x,handle.y);await page.mouse.down();
  const elapsed=[];
  try {
    for(let i=1;i<=20;i++){
      const start=performance.now();
      await page.mouse.move(handle.x+(handle.dragTo.x-handle.x)*i/40,handle.y+(handle.dragTo.y-handle.y)*i/40);
      elapsed.push(performance.now()-start);
    }
  } finally {await page.mouse.up();}
  const pointer = await page.evaluate(() => window.__pointerTiming);
  await page.waitForTimeout(400);
  const simAfter = await page.evaluate(() => window.__piperQA.getState().sim.q);
  assert.deepEqual(simAfter,simBefore,'The diagnostic must not mutate Mock driver state');
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  const report={browser:await browser.version(),tag,url:url.href,viewport:{width:1600,height:1000},
    hardware_tested:false,renderer:'Chromium headless with --enable-unsafe-swiftshader',
    get_handles_ms:stats(queries.slice(1)),get_handles_samples:queries,raf_interval_ms:stats(raf),
    playwright_pointer_move_ms:stats(elapsed),
    browser_pointer_interval_ms:stats(pointer.slice(1).map((t,i)=>t-pointer[i])),
    sim_before:simBefore,sim_after:simAfter,
    script_assets:await page.locator('script[src]').evaluateAll(nodes=>nodes.map(node=>node.src)),errors,external_requests:external};
  await fs.mkdir(path.join(root,'reports/interaction'),{recursive:true});
  await page.screenshot({path:path.join(root,`reports/interaction/perf-${tag}.png`)});
  await fs.writeFile(path.join(root,`reports/viewer-perf-${tag}.json`),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
} finally {await browser.close();}
