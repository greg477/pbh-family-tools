// Shared features across the 4 therapy apps: setup, backup -> restore round trip, PIN lock, erase.
const BASE = process.env.BASE || 'http://localhost:8799/';
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const app of ['erp', 'dbt', 'sleep', 'behavior']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true });
    const p = await ctx.newPage(), errs = [], log = (...a) => { if (a.includes(false)) bad++; console.log(app.padEnd(8), ...a); };
    p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    await p.goto(`${BASE}${app}/index.html`); await p.evaluate(() => localStorage.clear()); await p.reload();
    // Setup: fill what's empty, press the footer button, until setup ends
    for (let i = 0; i < 15; i++) {
      const v = await p.evaluate(() => ui.view); if (v !== 'setup') break;
      await p.evaluate(() => {
        let ti = 0;
        for (const el of document.querySelectorAll('main input, main textarea')) {
          if (!el.offsetParent || el.value || ['checkbox', 'radio', 'range', 'file'].includes(el.type)) continue;
          el.value = el.type === 'email' ? 'clin@example.com' : el.type === 'tel' ? '4025550100' : el.type === 'time' ? (ti++ ? '06:30' : '22:30') : el.type === 'number' ? '2' : 'Sam';
          el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
        }
        const pk = [...document.querySelectorAll('main .pick, main .seg button')].filter((e) => e.offsetParent);
        if (pk.length && !pk.some((e) => e.getAttribute('aria-pressed') === 'true')) pk[0].click();
      });
      const btn = await p.$('footer.foot button:not([disabled]):last-child');
      if (!btn) { log('setup stuck at part', await p.evaluate(() => ui.part)); break; }
      await btn.click(); await p.waitForTimeout(80);
    }
    log('after setup view:', await p.evaluate(() => ui.view));
    await p.evaluate(() => go('settings')); await p.waitForTimeout(100);
    const labels = await p.$$eval('main h2, main button, main label.btn', (e) => e.filter((x) => x.offsetParent).map((x) => x.textContent.trim().replace(/\s+/g, ' ')).filter(Boolean));
    log('settings:', labels.join(' | ').slice(0, 600));
    // Backup
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=backup]')]);
    const file = await dl.path(), bk = JSON.parse(fs.readFileSync(file, 'utf8'));
    const live = await p.evaluate(() => JSON.parse(JSON.stringify(S)));
    const strip = (o) => { const c = JSON.parse(JSON.stringify(o)); c.pin = null; return JSON.stringify(c); };
    log('backup file:', dl.suggestedFilename(), 'app tag:', bk.app, 'data == state:', strip(bk.data || {}) === strip(live));
    // PIN: set, lock, wrong, right
    if (await p.$('[data-act=pinSet]')) {
    await p.click('[data-act=pinSet]');
    for (const v of ['1234', '1234']) { await p.fill('#dlgIn', v); await p.click('[data-dlg="1"]'); await p.waitForTimeout(150); }
    await p.waitForTimeout(300);
    log('pin set:', await p.evaluate(() => !!S.pin && !!S.pin.hash));
    await p.evaluate(() => go(ui.view === 'settings' ? 'home' : ui.view)); await p.waitForTimeout(80);
    const lock = await p.$('[data-act=lockNow]'); if (lock) await lock.click(); else log('no lockNow button on home');
    await p.waitForTimeout(100);
    const pinIn = await p.$('#pinIn');
    log('locked screen shows PIN field:', !!pinIn, '| data hidden:', !(await p.evaluate(() => document.body.innerText.includes('Sam’s') || false)));
    if (pinIn) {
      await p.fill('#pinIn', '0000'); await p.press('#pinIn', 'Enter'); await p.waitForTimeout(400);
      log('wrong PIN still locked:', !!(await p.$('#pinIn')));
      await p.fill('#pinIn', '1234'); await p.press('#pinIn', 'Enter'); await p.waitForTimeout(400);
      log('right PIN unlocks:', !(await p.$('#pinIn')));
    }
    // Reload with PIN set: should open locked
    await p.reload(); await p.waitForTimeout(200);
    log('reload with PIN opens locked:', !!(await p.$('#pinIn')));
    if (await p.$('#pinIn')) { await p.fill('#pinIn', '1234'); await p.press('#pinIn', 'Enter'); await p.waitForTimeout(400); }
    } else log('no PIN control in settings (this setup)');
    // Restore the backup into a wiped app
    await p.evaluate(() => go('settings')); await p.waitForTimeout(80);
    await p.evaluate(() => { S.setup.name = 'Changed'; save(); });
    const ri = await p.$('input[data-act=restore]');
    if (!ri) log('restore input not reachable after erase (view', await p.evaluate(() => ui.view) + ')');
    else {
      await ri.setInputFiles(file); await p.waitForTimeout(300);
      if (await p.$('dialog[open] [data-dlg="1"]')) { await p.click('dialog[open] [data-dlg="1"]'); await p.waitForTimeout(300); }
      const back = await p.evaluate(() => JSON.parse(JSON.stringify(S)));
      log('restore == backup:', strip(back) === strip(live), 'view:', await p.evaluate(() => ui.view));
    }
    await p.evaluate(() => go('settings')); await p.waitForTimeout(80);
    await p.click('[data-act=wipe]'); await p.waitForTimeout(100); await p.click('[data-dlg="1"]'); await p.waitForTimeout(200);
    log('after erase view:', await p.evaluate(() => ui.view), 'storage empty:', await p.evaluate(() => !Object.keys(localStorage).some((k) => !/^pbh-(seen|install)/.test(k))), Object.keys(await p.evaluate(() => ({ ...localStorage }))).join(','));
    log('errors:', errs.length ? errs : 'none'); if (errs.length) bad++;
    await ctx.close();
  }
  await b.close(); process.exitCode = bad ? 1 : 0;
})();
