const BASE = process.env.BASE || 'http://localhost:8799/';
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const [app, path] of [['dbt', 'plan.first'], ['sleep', 'ownWords'], ['behavior', 'x'], ['erp', 'x']]) {
    const p = await b.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(`${BASE}${app}/index.html`); await p.evaluate(() => localStorage.clear()); await p.reload();
    // write through the app's own binding path, then hide the page before the 400 ms timer fires
    const r = await p.evaluate(() => {
      S.__probe = 'typed'; saveSoon();
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
      return JSON.parse(localStorage.getItem(KEY) || '{}').__probe || 'not saved';
    });
    console.log(app.padEnd(9), 'pending save written on hide:', r === 'typed', errs.length ? errs : ''); if (r !== 'typed' || errs.length) bad++;
    await p.close();
  }
  await b.close(); process.exitCode = bad ? 1 : 0;
})();
