// 1) Corrupted / odd saved data must not break any app.  2) Random walk on family pages: no script errors,
// state survives reload.
const BASE = process.env.BASE || 'http://localhost:8799/';
const { chromium } = require('playwright');
const APPS = [
  ['erp/index.html', 'pbh-erp-v1'], ['dbt/index.html', 'pbh-dbt-v1'], ['sleep/index.html', 'pbh-sleep-v1'], ['behavior/index.html', 'pbh-behavior-v1'],
  ['points-tracker.html', 'points-app-state-v1'], ['prize-wheel.html', 'prize-wheel-state-v1'],
  ['screen-time-tracker.html', 'screen-time-app-v1'], ['teen-allowance-tracker.html', 'teen-allowance-v1'],
];
const BAD = ['{', 'null', '{}', '[]', '"x"', '42', '{"v":1}', '{"v":1,"setup":{},"days":"x","steps":[{}],"kids":[null],"children":{"a":null}}'];
const ignore = (m) => /firebase|gstatic|ERR_|net::|Failed to load resource/i.test(m);
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const [page, key] of (process.env.ONLY ? [] : APPS)) {
    const res = [];
    for (const bad of BAD) {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
      const p = await ctx.newPage(), errs = [];
      p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && !ignore(m.text()) && errs.push(m.text()));
      await p.goto(BASE + page); await p.evaluate(([k, v]) => { localStorage.clear(); localStorage.setItem(k, v); }, [key, bad]);
      await p.reload(); await p.waitForTimeout(250);
      const txt = await p.evaluate(() => document.body.innerText.trim().length);
      if (errs.length || txt < 20) res.push(`${bad.slice(0, 30)} -> ${errs.join(' / ').slice(0, 160) || 'blank page'}`);
      await ctx.close();
    }
    if (res.length) bad++;
    console.log(page.padEnd(28), res.length ? 'FAIL\n   ' + res.join('\n   ') : 'ok (' + BAD.length + ' corrupt inputs)');
  }
  // Random walk on the family pages
  for (const page of (process.env.ONLY ? [process.env.ONLY] : ['index.html', 'points-tracker.html', 'prize-wheel.html', 'screen-time-tracker.html', 'teen-allowance-tracker.html', 'dot-to-dot.html'])) {
    for (const seed of (process.env.SEED ? [+process.env.SEED] : [1, 2])) {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
      const p = await ctx.newPage(), errs = [];
      p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && !ignore(m.text()) && errs.push(m.text()));
      p.on('dialog', (d) => d.type() === 'prompt' ? d.accept('1234') : d.accept());
      p.on('popup', (pp) => pp.close().catch(() => {}));
      await p.addInitScript(() => { window.print = () => {}; window.open = () => null; });
      await p.goto(BASE + page); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(200);
      let rnd = seed * 7 + 3; const R = () => (rnd = (rnd * 9301 + 49297) % 233280) / 233280;
      const keys = new Set(); let issue = '';
      for (let i = 0; i < 160 && !issue; i++) {
        const r = R();
        const did = await p.evaluate(([r, seen]) => {
          const vis = (e) => { if (e.disabled || e.closest('[hidden]')) return false; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
          for (const el of document.querySelectorAll('input[type=text],input:not([type]),input[type=number],input[type=tel],textarea')) if (vis(el) && !el.value && r < .5) {
            el.value = el.type === 'number' || el.inputMode === 'numeric' || el.type === 'tel' ? '5' : 'Kid' + Math.floor(r * 9);
            el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
          }
          const c = [...document.querySelectorAll('button,[onclick],input[type=checkbox],input[type=radio],summary,[role=button],[role=tab]')].filter(vis)
            .filter((e) => !(e.tagName === 'A' && e.href && !e.getAttribute('href').startsWith('#')))
            .filter((e) => !/reset everything|erase|delete all|sign in|connect|sync now|join/i.test(e.textContent) || r < .02);
          if (!c.length) return 'none';
          const key = (e) => (e.id || e.className || e.tagName) + '|' + (e.textContent || '').trim().slice(0, 16);
          const fresh = c.filter((e) => !seen.includes(key(e)));
          const pool = fresh.length && r < .75 ? fresh : c;
          const t = pool[Math.floor(r * 7919) % pool.length]; window.__k = key(t); t.click(); return window.__k;
        }, [r, [...keys]]).catch((e) => 'ERR ' + e.message.slice(0, 80));
        keys.add(did); if (process.env.TRACE) console.log(i, did);
        await p.waitForTimeout(40);
        if (errs.length) issue = `step ${i} after "${did}": ${errs.join(' / ').slice(0, 300)}`;
        if (i % 40 === 39 && !issue) {
          await p.keyboard.press('Escape').catch(() => {});
          await p.waitForTimeout(700);
          const ls = await p.evaluate(() => JSON.stringify(localStorage));
          await p.reload(); await p.waitForTimeout(300);
          const ls2 = await p.evaluate(() => JSON.stringify(localStorage));
          const a = JSON.parse(ls), z = JSON.parse(ls2);
          const changed = Object.keys(a).filter((k) => !/seen|:sync|install|time|last/i.test(k) && a[k] !== z[k]);
          if (changed.length) issue = `reload rewrote saved keys: ${changed.join(', ')} :: ${(a[changed[0]] || '').slice(0, 120)} => ${(z[changed[0]] || '').slice(0, 120)}`;
          if (errs.length) issue = `after reload: ${errs.join(' / ')}`;
        }
      }
      if (issue) bad++;
      console.log(`${page.padEnd(28)} seed ${seed}: ${issue ? 'FAIL ' + issue : 'ok'}  controls tried: ${keys.size}`);
      await ctx.close();
    }
  }
  await b.close(); process.exitCode = bad ? 1 : 0;
})();
