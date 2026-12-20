const BASE = process.env.BASE || 'http://localhost:8799/';
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto(BASE + 'prize-wheel.html'); await p.waitForTimeout(300);
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('prize-wheel-state-v1')); const w = s.wheels ? s.wheels[0] : null; w.style = 'slots'; w.slices.forEach((x, i) => x.weight = i ? 0 : 1); localStorage.setItem('prize-wheel-state-v1', JSON.stringify(s)); });
  p.goto(BASE + 'prize-wheel.html').catch(() => {});
  await p.waitForTimeout(1500);
  const r = await Promise.race([p.evaluate(() => 'responsive: ' + document.title), new Promise((r) => setTimeout(() => r('FROZEN (no answer in 5 s)'), 5000))]);
  console.log(r); process.exit(r.startsWith('FROZEN') ? 1 : 0);
})();
