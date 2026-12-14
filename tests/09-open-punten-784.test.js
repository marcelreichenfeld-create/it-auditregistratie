/* 7.8.4: RSK-013 gekoppeld aan CTL-030 (geen 21e control); CTL-019 krijgt een test en een conceptbevinding; eenmalig, met herstelpunt. */
const test = require('node:test');
const assert = require('node:assert');
const { openApp, login, company } = require('./helpers');

test('migratie 7.8.4: RSK-013 heeft een control, CTL-019 een test en een complete conceptbevinding; tweede start verandert niets', { timeout: 120000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    const r = await page.evaluate(() => { const a = oneAudit(), cs = DB.controls.filter(c => c.auditId === a.id), r13 = DB.risks.find(r => r.splitFrom && r.auditId === a.id);
      const c19 = cs.find(c => c.c20key === 'C20-01'), c30 = cs.find(c => c.c20key === 'C20-15'), t = DB.tests.filter(x => x.ctlId === c19.id), f = DB.findings.filter(x => x.ctlId === c19.id);
      return { n: cs.length, r13: c30.riskId === r13.id, r4: cs.filter(c => c.riskId === r13.splitFrom).length, step6: /Bram Visser uitvalt/.test(c30.steps), norm: r13.proposedNorms.includes('A.5.23'),
        t: t.length, terr: check('test', t[0]).errs, tor: t[0].oordeel, f: f.length, ferr: check('finding', f[0]).errs, fs: f[0].fstatus, due: f[0].due, mr: f[0].mgmtResp, fc: f[0].fclass, ftest: f[0].tests[0] === t[0].id,
        neg: closeList(a).B.find(x => /negatief control-oordeel/.test(x.t)).d, flag: DB.upd784.aangepast.length }; });
    assert.strictEqual(r.n, 20, 'nog steeds precies 20 controls'); assert.ok(r.r13 && r.step6 && r.norm); assert.strictEqual(r.r4, 3, 'RSK-004 houdt drie controls');
    assert.strictEqual(r.t, 1); assert.deepStrictEqual(r.terr, []); assert.strictEqual(r.tor, 'Voldoet niet');
    assert.strictEqual(r.f, 1); assert.deepStrictEqual(r.ferr, []); assert.strictEqual(r.fs, 'Concept'); assert.strictEqual(r.due, '', 'geen verzonnen streefdatum'); assert.strictEqual(r.mr, '', 'geen verzonnen managementreactie');
    assert.strictEqual(r.fc, 'Major'); assert.ok(r.ftest); assert.ok(!/CTL-019/.test(r.neg || ''), 'CTL-019 heeft nu een bevinding'); assert.strictEqual(r.flag, 4);
    await page.evaluate(() => { delete DB.upd784; upd784(); });
    const n = await page.evaluate(() => ({ t: DB.tests.filter(x => x.ctlId === 'CTL-019').length, f: DB.findings.filter(x => x.ctlId === 'CTL-019').length, d: DB.upd784.aangepast.length }));
    assert.deepStrictEqual(n, { t: 1, f: 1, d: 0 }, 'nogmaals draaien maakt niets dubbel');
    await page.evaluate(() => { ACT.tab({ tab: 'controls' }); ACT.view({ ent: 'finding', id: DB.findings.find(f => f.ctlId === 'CTL-019').id }); ACT.close(); });
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});
