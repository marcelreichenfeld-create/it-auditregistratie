/* Rookproef: elk scherm, elk subscherm en elk bewerk-/bekijkformulier opent bij elke organisatie zonder JavaScript-fout. */
const test = require('node:test');
const assert = require('node:assert');
const { openApp, login, company } = require('./helpers');

test('alle schermen en formulieren openen zonder fouten', { timeout: 600000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page);
    const comps = await page.evaluate(() => DB.companies.map(c => c.id));
    const tabs = await page.evaluate(() => TABS.map(t => t[0]));
    assert.ok(comps.length >= 1, 'er is minstens één organisatie');
    let opened = 0;
    for (const c of comps) {
      await company(page, c);
      for (const t of tabs) {
        await page.evaluate(tab => ACT.tab({ tab }), t); await page.waitForTimeout(150);
        const subs = await page.evaluate(() => [...document.querySelectorAll('#panels [data-act=sub],#panels [data-act=cview],#panels [data-act=vs-sub],#panels [data-act=dw-sub],#panels [data-act=dos-sub],#panels [data-act=comm-sub],#panels [data-act=ws-step],#panels [data-act=lib],#panels [data-act=man-sub]')].slice(0, 12).map(b => ({ ...b.dataset })));
        for (const d of subs) { await page.evaluate(x => ACT[x.act](x), d); await page.waitForTimeout(100); opened++; }
        await page.evaluate(tab => ACT.tab({ tab }), t); await page.waitForTimeout(100);
        const btns = await page.evaluate(() => { const seen = {}; return [...document.querySelectorAll('#panels [data-act=edit],#panels [data-act=view]')].filter(b => { const k = b.dataset.act + (b.dataset.ent || ''); if (seen[k]) return false; seen[k] = 1; return true; }).map(b => ({ ...b.dataset })); });
        for (const d of btns) { await page.evaluate(x => { ACT[x.act](x); if (ACT.close) ACT.close(); }, d); await page.waitForTimeout(120); opened++; }
      }
    }
    assert.ok(opened > 50, `voldoende schermen geopend (${opened})`);
    assert.deepStrictEqual(errors, [], 'geen fouten in de console');
  } finally { await browser.close(); }
});
