const BASE = process.env.BASE || 'http://localhost:8799/';
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(BASE + 'erp/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload();
  // Build a finished ranking through the app's own functions
  await p.evaluate(() => { S.setup = S.setup || {}; S.gen = genNew(); genSetTpl(S.gen, 'washing'); Object.keys(GD).forEach((d) => S.gen.on[d] = GD[d][1].map((o) => o[0]));
    S.gen.items = genItems(S.gen).slice(0, 12).map((x) => ({ id: uid(), a: x.a, r: x.r, ctx: x.ctx, fmt: x.fmt })); rankStart(); let g = 0; while (!S.gen.rank.done && g++ < 300) { ui.gt0 = performance.now() - 2000; rankAnswer(Math.random() < .5 ? 0 : 1); }
    const raw = JSON.parse(JSON.stringify(S)); delete raw.gen.fear; delete raw.gen.steps; delete raw.gen.on; localStorage.setItem(KEY, JSON.stringify(raw)); });
  await p.reload(); await p.waitForTimeout(200);
  for (const part of [6, 1, 2, 3]) { await p.evaluate((pt) => go('gen', { part: pt }), part); await p.waitForTimeout(100);
    const h = await p.$eval('h1', (e) => e.textContent); console.log('part', part, '->', h, '| sliders:', (await p.$$('input[type=range]')).length); if (part === 6 && h !== 'Rate three practices') process.exitCode = 1; }
  console.log('gen after load:', await p.evaluate(() => JSON.stringify({ fear: S.gen.fear, steps: S.gen.steps, on: Object.keys(S.gen.on) })));
  console.log('errors', errs); if (errs.length) process.exitCode = 1; console.log(process.exitCode ? 'FAIL' : 'PASS'); await b.close();
})();
