/* 7.8.2: Auditformulier en Auditdossier op één scherm. Geen eigen menu-item meer voor het formulier; het scherm «Auditdossier»
   toont bovenaan de stand van de acht onderdelen en heeft drie tabbladen: Auditformulier, Opdrachtbrief & plan, Afsluiten & archiveren. */
const test = require('node:test');
const assert = require('node:assert');
const { openApp, login, company } = require('./helpers');

test('menu: geen apart Auditformulier; het formulier is tabblad 1 van het Auditdossier', async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    const r = await page.evaluate(() => { ACT.tab({ tab: 'form' });
      return { nav: [...document.querySelectorAll('#nav .nav-btn')].map(b => b.dataset.tab), act: document.querySelector('#nav .nav-btn.active')?.dataset.tab,
        h1: document.querySelector('#panels h1').innerText, form: !!document.querySelector('#auditform'), docs: !!document.querySelector('#auditform #doc-eng, #panels #doc-eng'),
        subs: [...document.querySelectorAll('#panels [data-act=dos-sub]')].map(b => b.dataset.sub), strip: document.querySelectorAll('#panels .dstrip .dsi').length,
        hdr: document.querySelector('#hdr-title').innerText, nums: TABS.map(t => t[2]).join(',') }; });
    assert.ok(!r.nav.includes('form'), 'geen menu-item Auditformulier'); assert.ok(r.nav.includes('dossier'));
    assert.strictEqual(r.act, 'dossier'); assert.strictEqual(r.h1, 'Auditdossier'); assert.ok(r.form); assert.ok(!r.docs, 'opdrachtbrief staat niet meer in het formulier');
    assert.deepStrictEqual(r.subs, ['form', 'docs', 'close']); assert.strictEqual(r.strip, 8);
    assert.match(r.hdr, /2\. Auditdossier/); assert.match(r.hdr, /Auditformulier/);
    assert.strictEqual(r.nums, Array.from({ length: r.nums.split(',').length }, (_, i) => String(i + 1)).join(','), 'schermnummers doorlopend');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('tabblad Opdrachtbrief & plan: opdrachtbrief, auditplan en charter (n.v.t. bij externe auditor) met de juiste knoppen', async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    const r = await page.evaluate(() => { ACT['dos-sub']({ sub: 'docs' }); const t = id => document.querySelector(`#doc-${id} .card-header h2`)?.innerText || '';
      return { tab: S.tab, eng: t('eng'), plan: t('plan'), ch: t('charter'), chPill: document.querySelector('#doc-charter .card-header .pill')?.innerText,
        engBtns: [...document.querySelectorAll('#doc-eng [data-act]')].map(b => b.dataset.act), chEdit: !!document.querySelector('#doc-charter [data-act=edit]'),
        order: [...document.querySelectorAll('#panels [id^=doc-]')].map(e => e.id), dosBtn: !!document.querySelector('#doc-charter [data-tab=dossier]') }; });
    assert.strictEqual(r.tab, 'dossier'); assert.match(r.eng, /^Opdrachtbrief/); assert.match(r.plan, /^Auditplan/); assert.ok(!/\d+\./.test(r.eng + r.plan + r.ch), 'geen formuliernummers');
    assert.strictEqual(r.chPill, 'Niet van toepassing'); assert.ok(!r.chEdit, 'charter niet bewerken bij externe auditor'); assert.ok(!r.dosBtn);
    assert.deepStrictEqual(r.order, ['doc-eng', 'doc-plan', 'doc-charter']); assert.ok(r.engBtns.includes('view') && r.engBtns.includes('edit'));
    /* het menu onthoudt het laatst gekozen tabblad */
    assert.strictEqual(await page.evaluate(() => { ACT.tab({ tab: 'risks' }); ACT.tab({ tab: 'dossier' }); return S.tab + ':' + dosSub(); }), 'dossier:docs');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('dossierstand bovenaan is klikbaar; afsluiten opent tabblad 3 met de checklist open', async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    const r = await page.evaluate(() => { ACT.tab({ tab: 'form' }); const go = re => { const L = dosSteps(oneAudit()); ACT['dos-jump']({ n: String(L.findIndex(s => re.test(s[0]))) }); return S.tab + (S.tab === 'dossier' ? ':' + dosSub() : ''); };
      const out = { wp: go(/^Werkprogramma/) }; ACT.tab({ tab: 'form' }); out.rp = go(/^Rapport/); ACT.tab({ tab: 'form' }); out.cl = go(/^Afsluiten/);
      out.open = !!document.querySelector('#panels details.closechk[open]'); out.lbl = document.querySelector('#panels .dstrip .dsi:last-child small').innerText;
      ACT.tab({ tab: 'form' }); out.br = go(/^Opdrachtbrief/); ACT.tab({ tab: 'form' }); ACT['audit-close']({ id: oneAudit().id }); out.ac = S.tab + ':' + dosSub();
      out.oud = document.querySelector('#panels').textContent.includes('Eindoordeel vastgesteld'); return out; });
    assert.strictEqual(r.wp, 'controls'); assert.strictEqual(r.rp, 'report'); assert.strictEqual(r.cl, 'dossier:close'); assert.strictEqual(r.br, 'dossier:docs');
    assert.ok(r.open); assert.match(r.lbl, /verplichte punten in orde/); assert.strictEqual(r.ac, 'dossier:close'); assert.ok(!r.oud, 'checklist zegt Auditoordeel');
    /* oude knoppen: «Openen» bij het auditformulier en «Nieuw auditformulier» openen tabblad 1 */
    assert.strictEqual(await page.evaluate(() => { ACT['form-edit']({ id: oneAudit().id }); return S.tab + ':' + dosSub(); }), 'form:form');
    assert.strictEqual(await page.evaluate(() => { ACT.tab({ tab: 'risks' }); ACT['form-new'](); return S.tab + ':' + S.formId; }), 'form:AUD-001');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('gearchiveerd dossier en een organisatie zonder audit tonen alle drie tabbladen zonder fouten', async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    const r = await page.evaluate(() => { const a = oneAudit(); a.closed = { ts: new Date().toISOString(), by: 'Test', note: 'proef' };
      const t = {}; for (const s of ['form', 'docs', 'close']) { ACT['dos-sub']({ sub: s }); t[s] = document.querySelector('#panels').textContent; }
      delete a.closed; return { close: /Gearchiveerd/.test(t.close), form: t.form.length > 1000 }; });
    assert.ok(r.close && r.form);
    const n = await page.evaluate(() => { const a = DB.audits.find(x => x.companyId === S.company); a.companyId = 'elders'; const out = [];
      for (const s of ['form', 'docs', 'close']) { ACT['dos-sub']({ sub: s }); out.push(document.querySelectorAll('#panels .dstrip').length + ':' + /Nog geen auditdossier/.test(document.querySelector('#panels').textContent)); }
      a.companyId = 'forward'; return out; });
    assert.deepStrictEqual(n, ['0:true', '0:true', '0:true']);
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});
