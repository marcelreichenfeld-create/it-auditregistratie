/* 7.8.0: per organisatie één auditdossier (feedback docent). Geen audit-keuzelijst, geen tweede auditformulier, geen her-audit;
   bestaande dossiers met meer audits bij één organisatie worden eenmalig samengevoegd, met herstelpunt en audit trail. */
const test = require('node:test');
const assert = require('node:assert');
const { openApp, login, company } = require('./helpers');

test('elke organisatie heeft hoogstens één audit; bovenaan geen keuzelijst maar het dossiernummer', async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    const per = await page.evaluate(() => { const n = {}; DB.audits.forEach(a => { n[a.companyId] = (n[a.companyId] || 0) + 1; }); return Math.max(...Object.values(n)); });
    assert.strictEqual(per, 1);
    for (const tab of ['welcome', 'form', 'dossier', 'risks', 'controls', 'library', 'concl', 'chain', 'report', 'trail']) {
      await page.evaluate(t => ACT.tab({ tab: t }), tab); await page.waitForTimeout(150);
      const r = await page.evaluate(() => ({ top: document.querySelector('#top-audit').innerText, filt: document.querySelectorAll('[data-filter=fAudit]').length,
        re: document.querySelectorAll('[data-act=reaudit]').length, rpt: document.querySelectorAll('[data-rpt=audit]').length, trf: document.querySelectorAll('[data-trf=aud]').length }));
      assert.match(r.top, /AUD-001/, tab); assert.strictEqual(r.filt + r.re + r.rpt + r.trf, 0, tab + ': geen keuze tussen audits');
    }
    await page.evaluate(() => ACT.tab({ tab: 'dossier' }));
    assert.strictEqual(await page.evaluate(() => document.querySelector('#panels h1').innerText), 'Auditdossier');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('«Nieuw auditformulier» opent het bestaande formulier; een tweede audit wordt geweigerd', async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    await page.evaluate(() => ACT['form-new']()); await page.waitForTimeout(200);
    assert.strictEqual(await page.evaluate(() => S.formId), 'AUD-001');
    const blocked = await page.evaluate(() => { const f = S.formId; S.formId = null; const e = check('audit', { companyId: 'forward' }).errs; S.formId = f; return e.some(m => /al een auditdossier/.test(m)); });
    assert.ok(blocked);
    assert.ok(await page.evaluate(() => !check('audit', DB.audits[0]).errs.some(m => /al een auditdossier/.test(m))), 'bestaande audit zelf is geldig');
    const n = await page.evaluate(() => DB.audits.length);
    await page.evaluate(() => { S.formId = null; ACT['form-save'](); });
    assert.strictEqual(await page.evaluate(() => DB.audits.length), n);
    assert.ok(await page.evaluate(() => !fieldsOf(F.audit).some(f => f[0] === 'prevAuditId')), 'geen her-auditveld');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('nieuw risico of nieuwe bevinding hoort automatisch bij het ene dossier', async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    for (const ent of ['risk', 'finding']) {
      const r = await page.evaluate(e => { openEditor({ ent: e }); const root = document.querySelector('#modal-edit .mbox'); const d = readForm(root, F[e]); const hid = root.querySelector('[data-f=auditId]').hidden; closeModals(); return { a: d.auditId, hid }; }, ent);
      assert.deepStrictEqual(r, { a: 'AUD-001', hid: true }, ent);
    }
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('migratie: een tweede audit bij dezelfde organisatie wordt samengevoegd, met herstelpunt; tweede start verandert niets', async () => {
  const { browser, page, errors } = await openApp();
  try {
    await page.evaluate(() => { const a = { ...clone(DB.audits.find(x => x.id === 'AUD-001')), id: 'AUD-007', title: 'Tweede audit', prevAuditId: 'AUD-001', plan: { approvedBy: 'X' } };
      DB.audits.find(x => x.id === 'AUD-001').plan = null; DB.audits.push(a);
      DB.risks.push({ id: 'RSK-090', auditId: 'AUD-007', event: 't' }); DB.controls.push({ id: 'CTL-090', auditId: 'AUD-007', riskId: 'RSK-090' }); persist(); });
    await page.reload(); await page.waitForTimeout(900);
    const r = await page.evaluate(() => ({ ids: DB.audits.map(a => a.id), risk: DB.risks.find(x => x.id === 'RSK-090').auditId, ctl: DB.controls.find(x => x.id === 'CTL-090').auditId,
      merged: (DB.audits.find(a => a.id === 'AUD-001').mergedAudits || []).map(m => m.id), plan: DB.audits.find(a => a.id === 'AUD-001').plan,
      log: DB.log.some(l => /samengevoegd/.test(l.act)), snap: vsList().some(m => /7\.8\.0/.test(m.name || '')) }));
    assert.deepStrictEqual(r.ids, ['AUD-001', 'AUD-002']);
    assert.strictEqual(r.risk, 'AUD-001'); assert.strictEqual(r.ctl, 'AUD-001');
    assert.deepStrictEqual(r.merged, ['AUD-007']);
    assert.deepStrictEqual(r.plan, { approvedBy: 'X' }, 'lege velden van de hoofd-audit aangevuld');
    assert.ok(r.log, 'audit trail'); assert.ok(r.snap, 'herstelpunt');
    const n = await page.evaluate(() => DB.log.length);
    await page.reload(); await page.waitForTimeout(800);
    assert.strictEqual(await page.evaluate(() => DB.log.length), n, 'tweede start: niets nieuw');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});
