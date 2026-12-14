/* 7.8.5: oefendossiers (week 1.8, bouwopdracht 2) en het ING-voorbeelddossier zijn weg, ook de eindassessmentkaart;
   het veld «Audit» staat nergens meer in beeld. Forward (AUD-001 met de 20 controls) blijft intact. */
const test = require('node:test');
const assert = require('node:assert');
const { openApp, login, company } = require('./helpers');

test('geen oefen- of voorbeelddossiers; Forward intact; herstelpunt; komt niet terug na opnieuw laden', { timeout: 120000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await page.waitForTimeout(300);
    const home = await page.evaluate(() => ({ cos: DB.companies.map(c => c.id), users: DB.users.map(u => u.id), oef: !!document.querySelector('#oefenen'),
      btn: document.querySelectorAll('[data-act="oef18"], [data-act="bo2-demo"]').length, ass: /Tweede organisatie \(assessment\)/.test(document.body.innerText),
      left: ['audits', 'risks', 'controls', 'findings', 'tests', 'sources', 'inforeqs', 'answers', 'meetings', 'agreements', 'policies', 'govitems'].filter(k => (DB[k] || []).some(x => ['ing', 'oef18', 'demo2'].includes(x.companyId) || x.auditId === 'AUD-002')),
      snap: vsList().some(m => /7\.8\.5/.test(m.name || '')), flag: DB.upd785 && Object.keys(DB.upd785.verwijderd).length }));
    assert.ok(!home.cos.includes('ing')); assert.ok(home.cos.includes('forward')); assert.deepStrictEqual(home.users, ['USR-001']);
    assert.ok(!home.oef); assert.strictEqual(home.btn, 0); assert.ok(!home.ass); assert.deepStrictEqual(home.left, []); assert.ok(home.snap, 'herstelpunt'); assert.ok(home.flag > 0);
    await company(page, 'forward');
    const fw = await page.evaluate(() => ({ n: DB.controls.filter(c => c.auditId === 'AUD-001').length, c20: DB.controls.filter(c => c.c20key).length, rub: /eindassessment/i.test(document.querySelector('#panels').innerText) }));
    assert.deepStrictEqual(fw, { n: 20, c20: 20, rub: false });
    await page.reload(); await page.waitForTimeout(900);
    assert.ok(await page.evaluate(() => !DB.companies.some(c => c.id === 'ing')), 'ING wordt niet opnieuw aangemaakt');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('formulieren tonen geen keuzeveld voor de audit en geen auditnummer achter risico\'s', { timeout: 120000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    const visible = () => page.evaluate(() => [...document.querySelectorAll('select[name=auditId]')].filter(s => s.offsetParent).length);
    await page.evaluate(() => { ACT.tab({ tab: 'controls' }); ACT.sel({ id: 'CTL-001' }); document.querySelectorAll('[data-act=ws-step]')[0]?.click(); }); await page.waitForTimeout(300);
    assert.strictEqual(await visible(), 0, 'control-werkruimte');
    assert.ok(await page.evaluate(() => [...document.querySelector('select[name=riskId]').options].every(o => !/AUD-\d/.test(o.text))), 'risico zonder auditnummer');
    for (const ent of ['risk', 'finding', 'test', 'gov', 'policy', 'inforeq', 'meeting', 'agreement', 'source']) {
      const r = await page.evaluate(e => { ACT.close && ACT.close(); openEditor({ ent: e }); const root = document.querySelector('#modal-edit .mbox'); const sel = root.querySelector('select[name=auditId]');
        return { vis: [...root.querySelectorAll('select[name=auditId]')].filter(s => s.offsetParent).length, val: sel ? sel.value : null }; }, ent);
      assert.strictEqual(r.vis, 0, ent);
    }
    const saved = await page.evaluate(() => { ACT.close && ACT.close(); openEditor({ ent: 'risk' }); return readForm(document.querySelector('#modal-edit .mbox'), F.risk).auditId; });
    assert.strictEqual(saved, 'AUD-001', 'nieuw risico hoort automatisch bij AUD-001');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});
