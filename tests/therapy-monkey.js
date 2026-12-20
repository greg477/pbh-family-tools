// Random UI walk per therapy app. After each action: page errors, clean() round trip, and
// (every 10 steps) reload persistence. Usage: node monkey.js [steps] [seed]
const BASE = process.env.BASE || 'http://localhost:8799/';
const { chromium } = require('playwright');
const STEPS = +process.argv[2] || 150, SEED0 = +process.argv[3] || 1;
const diff = (a, b, path = '', out = []) => {
  if (out.length > 8) return out;
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b) || a === null || b === null || typeof a !== 'object') {
    if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`${path || '.'}: ${JSON.stringify(a)?.slice(0, 80)} -> ${JSON.stringify(b)?.slice(0, 80)}`);
    return out;
  }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], path + '.' + k, out);
  return out;
};
(async () => {
  const b = await chromium.launch();
  let bad = 0;
  for (const app of ['erp', 'dbt', 'sleep', 'behavior']) for (let seed = SEED0; seed < SEED0 + 3; seed++) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage(), errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('dialog', (d) => d.accept());
    await p.addInitScript(() => { window.print = () => {}; navigator.share = undefined; window.open = () => null; });
    await p.goto(`${BASE}${app}/index.html`); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForTimeout(200);
    let rnd = seed * 9301 + 49297; const R = () => (rnd = (rnd * 9301 + 49297) % 233280) / 233280;
    const seen = new Set(), seenK = new Set(), issues = [];
    for (let i = 0; i < STEPS; i++) {
      const r = R();
      const did = await p.evaluate(([r, seenA]) => {
        const vis = (e) => e.offsetParent && !e.disabled && !e.closest('[hidden]');
        for (const el of document.querySelectorAll('input[type=text],input:not([type]),input[type=number],input[type=time],input[type=date],textarea')) if (vis(el) && !el.value && r < .6) {
          el.value = el.type === 'number' ? '3' : el.type === 'time' ? '22:30' : el.type === 'date' ? '2026-12-18' : 'Sample ' + (el.id || 'x');
          el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
        }
        for (const el of document.querySelectorAll('input[type=range]')) if (vis(el) && r < .5) { el.value = Math.round(r * 1000) % (+el.max + 1); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
        const c = [...document.querySelectorAll('button,[data-act],input[type=checkbox],input[type=radio],summary')].filter(vis)
          .filter((e) => !/reset|erase|delete all|clear all|start over/i.test(e.textContent) || r < .03)
          .filter((e) => !(e.tagName === 'A' && e.href && !e.href.includes('#')));
        if (!c.length) return 'none';
        const key = (e) => (e.dataset.act || e.tagName) + (e.dataset.v || '');
        const fresh = c.filter((e) => !seenA.includes(key(e)));
        const pool = fresh.length && r < .7 ? fresh : c;
        const t = pool[Math.floor(r * 7919) % pool.length]; window.__k = key(t); t.click();
        return (t.dataset.act || t.tagName) + ':' + (t.textContent || '').trim().slice(0, 24);
      }, [r, [...seenK]]).catch((e) => 'ERR ' + e.message.slice(0, 60));
      seen.add(did.split(':')[0]); try { seenK.add(await p.evaluate(() => window.__k)); } catch (e) {}
      await p.waitForTimeout(30);
      // modal dialogs inside the app (custom ask()): press the confirm button sometimes
      const rt = await p.evaluate(() => {
        if (typeof S === 'undefined' || typeof clean !== 'function') return null;
        const a = JSON.parse(JSON.stringify(S)); const c = clean(JSON.parse(JSON.stringify(S)));
        return { a, c };
      }).catch(() => null);
      if (rt) { const d = diff(rt.a, rt.c); if (d.length) { issues.push(`step ${i} after ${did}: clean() changes ${d.join(' | ')}`); break; } }
      if (i % 10 === 9) {
        await p.waitForTimeout(500); const before = await p.evaluate(() => JSON.stringify(S)).catch(() => null);
        await p.waitForTimeout(500); await p.reload(); await p.waitForTimeout(150);
        const after = await p.evaluate(() => JSON.stringify(S)).catch(() => null);
        if (before && after && before !== after) { const d = diff(JSON.parse(before), JSON.parse(after)); if (d.length) { issues.push(`step ${i} reload changes ${d.join(' | ')}`); break; } }
      }
      if (errs.length) { issues.push(`step ${i} after ${did}: ${errs.join(' / ')}`); break; }
    }
    console.log(`${app} seed ${seed}: ${issues.length ? 'FAIL' : 'ok'}  actions seen: ${seen.size} controls: ${seenK.size}`);
    issues.forEach((x) => console.log('   ', x));
    if (issues.length) bad++;
    await ctx.close();
  }
  await b.close();
  process.exitCode = bad ? 1 : 0;
})();
