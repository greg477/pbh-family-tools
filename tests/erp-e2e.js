const BASE = process.env.BASE || 'http://localhost:8799/';
const { chromium } = require('playwright');
const URL = BASE + 'erp/index.html';
(async () => {
  const b = await chromium.launch(), errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload();
  const act = (a, v) => p.click(v == null ? `[data-act="${a}"]` : `[data-act="${a}"][data-v="${v}"]`);
  // Setup
  await act('setupNext'); await p.fill('#nm', 'Sam'); await act('setupNext');
  await act('setWeekly', '0'); await act('setupNext'); await act('setupDone');
  await act('buildNext'); await act('toggleRitual', 'check'); await act('buildNext');

  await act('genOpen');
  console.log('template from ritual:', await p.$eval('[data-act=genTpl][aria-pressed=true]', (e) => e.textContent));

  await act('genTpl', 'washing'); await act('genNext');
  // Validation: empty trigger blocks
  await p.fill('input[data-bind="g.triggers.0"]', ''); await act('genNext');
  console.log('blocked on empty trigger:', await p.$eval('h1', (e) => e.textContent));
  await p.fill('input[data-bind="g.triggers.0"]', 'the school bathroom door handle'); await act('genNext');

  console.log('step count note:', await p.$eval('.note', (e) => e.textContent));
  await act('genNext');
  console.log('picked:', await p.$eval('#gCount', (e) => e.textContent));

  await act('genUse'); await act('genStart');

  // A consistent client: harder = more of the rough weight, judged from text.
  const answer = async () => p.evaluate(() => {
    const W = (it) => ['Stand', 'fingertip', 'whole hand', 'your face'].findIndex((k) => it.a.includes(k)) * 10 + (it.r.includes('at all') ? 6 : it.r.includes('Then touch') ? 5 : it.r.includes('evening') ? 3 : it.r.includes('30 min') ? 2 : 1) + (it.ctx.includes('public') ? 1 : 0) + (it.fmt ? -.5 : 0);
    const R = S.gen.rank; ui.gt0 = performance.now() - 2000;
    const [a, b] = R.pair.map(gItem); const side = W(a) >= W(b) ? 0 : 1;
    document.querySelector(`[data-act=genAns][data-v="${side}"]`).click();
    return R.done;
  });
  for (let i = 0; i < 25; i++) await answer();
  const before = await p.evaluate(() => S.gen.rank.asked.length);
  const keep = await p.evaluate(() => JSON.stringify([S.gen.fear, S.gen.steps, S.gen.on]));
  await p.reload();
  const kept = keep === await p.evaluate(() => JSON.stringify([S.gen.fear, S.gen.steps, S.gen.on])); console.log('fear/steps/on survive reload:', kept); if (!kept) process.exitCode = 1;
  console.log('opens on after reload:', await p.evaluate(() => ui.view + '/' + ui.part));
  console.log('resumed at', await p.evaluate(() => S.gen.rank.asked.length), 'answers (was', before + ')', 'meta:', await p.$eval('.top .meta', (e) => e.textContent));
  // Backup round trip keeps the ranking intact
  console.log('clean() round trip identical:', await p.evaluate(() => JSON.stringify(clean(JSON.parse(JSON.stringify(S))).gen) === JSON.stringify(S.gen)));
  let done = false, guard = 0; while (!done && guard++ < 200) done = await answer();

  console.log('total answers:', await p.evaluate(() => S.gen.rank.asked.length), 'checks:', await p.evaluate(() => JSON.stringify(S.gen.rank.checks.map((c) => c.kind + c.ok))));
  await act('genNext');

  // Rate: hardest 90 / 70%, middle 50 / 40%, easiest 15 / 10%
  await act('genNext'); console.log('untouched sliders block, still on part:', await p.evaluate(() => ui.part));
  const vals = [[90, 70], [50, 40], [15, 10]];
  for (let i = 0; i < 3; i++) for (const [id, v] of [['ga' + i, vals[i][0]], ['gb' + i, vals[i][1]]]) await p.$eval('#' + id, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  await act('genNext');
  const part = await p.evaluate(() => ui.part); console.log('after rating, on part:', part); if (part !== 7) process.exitCode = 1;
  await p.click('details.clin summary');

  console.log('ladder numbers:', await p.$$eval('.ladder .num', (e) => e.map((x) => x.textContent).join(' ')));
  console.log('clinician panel:', await p.$eval('details.clin', (e) => e.innerText.replace(/\n+/g, ' | ')));
  await act('genSave');
  console.log('after save view/part:', await p.evaluate(() => ui.view + '/' + ui.part), 'steps:', await p.evaluate(() => S.steps.length), 'longest text:', await p.evaluate(() => Math.max(...S.steps.map((s) => s.text.length))));
  console.log('expect kept on', await p.evaluate(() => S.steps.filter((s) => s.expect != null).map((s) => s.rating + '/' + s.expect).join(' ')));

  await act('buildDone');
  // Start a practice on the hardest rated step: belief should start at 70
  await p.evaluate(() => { S.currentId = S.steps.find((s) => s.expect === 70).id; save(); render(); });
  await act('startLog');
  console.log('belief starts at:', await p.evaluate(() => ui.draft.belief));
  await p.evaluate(() => go('summary'));
  console.log('summary section:', await p.$eval('main', (e) => (e.innerText.match(/Step builder rankings[^\n]*\n[^\n]*/) || ['none'])[0].replace(/\n/g, ' | ')));
  // All templates, all options: unique keys, text length
  console.log(await p.evaluate(() => Object.keys(GT).map((k) => { const g = genNew(); genSetTpl(g, k); Object.keys(GD).forEach((d) => g.on[d] = GD[d][1].map((o) => o[0])); const it = genItems(g); return `${k}: ${it.length} items, ${new Set(it.map((x) => x.key)).size} keys, longest ${Math.max(...it.map((x) => genText(x).length))}`; }).join('\n')));
  // Random answerer
  await p.evaluate(() => { S.gen.items = genItems(S.gen).slice(0, 20).map((x) => ({ id: uid(), a: x.a, r: x.r, ctx: x.ctx, fmt: x.fmt })); rankStart(); let g = 0; while (!S.gen.rank.done && g++ < 500) { ui.gt0 = performance.now() - 2000; rankAnswer(Math.random() < .5 ? 0 : 1); } });
  const R = await p.evaluate(() => { const R = S.gen.rank; return [R.asked.length, R.checks.filter((c) => c.ok).length + '/' + R.checks.length, rankFlags(R, true).join(' ')]; });
  console.log('random answerer:', R);
  console.log('errors', errs); if (errs.length) process.exitCode = 1;
  console.log(process.exitCode ? 'FAIL' : 'PASS');
  await b.close();
})();
