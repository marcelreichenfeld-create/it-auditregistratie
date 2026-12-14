/* 7.8.1: reviewpunten op Overzicht, Auditformulier, Auditdossier, Governance en Risico's. */
const test = require('node:test');
const assert = require('node:assert');
const { openApp, login, company } = require('./helpers');

test('overzicht: één bewijsdefinitie, brief «niet getekend», 4 delen weg, één actielijst', { timeout: 120000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    await page.evaluate(() => ACT.tab({ tab: 'welcome' })); await page.waitForTimeout(300);
    const r = await page.evaluate(() => { const t = $('#panels').textContent, evs = cSources().filter(x => x.kind === 'Bewijsbron'), s = evSum(evs);
      return { t, s, aov: !!document.querySelector('.aov-g'), todo: /Wat moet je nu doen/.test(t) }; });
    assert.ok(r.t.includes(`${r.s.recv}/${r.s.tot}`), 'kpi telt ontvangen of geverifieerd');
    assert.ok(r.t.includes(`${r.s.open} van de ${r.s.tot} bewijsstukken nog niet ontvangen`), 'actie gebruikt dezelfde telling');
    assert.ok(!/brief ✓/.test(r.t) && /brief vastgelegd, niet getekend/.test(r.t), 'opdrachtbrief: vastgelegd, niet getekend');
    assert.ok(!r.aov && !r.todo, 'overzicht in 4 delen en «Wat moet je nu doen?» zijn weg');
    assert.ok(!/met eindoordeel \+\d/.test(r.t), 'geen misleidende tegel «CTL-… met eindoordeel»');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('assessmentkaart: onderbouwde bevinding vraagt ook de oorzaak (of «onbekend»)', async () => {
  const { browser, page } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    const r = await page.evaluate(() => { const a = cAudits()[0], base = {id:'BEV-T1', auditId:a.id, crit:'c', situation:'s', rec:'r', evUsed:['BRN-010'], effRisk:'g'};
      const n0 = rubricStats().sound.length; DB.findings.push({...base}); const n1 = rubricStats().sound.length - n0; DB.findings.pop();
      DB.findings.push({...base, causeStatus:'Onbekend'}); const n2 = rubricStats().sound.length - n0; DB.findings.pop(); return [n1, n2]; });
    assert.deepStrictEqual(r, [0, 1]); /* 7.8.4: BEV-003 telt zelf al mee, daarom het verschil */
  } finally { await browser.close(); }
});

test('migratie 7.8.1: risicoregister, splitsing RSK-004, CTL-019 op bijlage A1, herstelpunt, eenmalig', { timeout: 120000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    const r = await page.evaluate(() => { const R = id => DB.risks.find(x => x.id === id), c19 = DB.controls.find(c => c.c20key === 'C20-01');
      return { flag: !!DB.upd781, r2: R('RSK-002').inhI, r7: [R('RSK-007').inhI, R('RSK-007').resP, R('RSK-007').resI], r6: R('RSK-006').owner,
        prop: DB.risks.filter(x => x.auditId === 'AUD-001').every(x => !x.proposed || /^Geen voornemen/.test(x.proposed)), rec1: R('RSK-001').recIdea || '',
        split: DB.risks.filter(x => x.splitFrom === 'RSK-004').length, c19: [c19.oordeel, c19.concO, (c19.oordeelEv || []).some(id => /Bijlage A1/.test(DB.sources.find(s => s.id === id)?.title || ''))],
        kevin: company().profile.stake.some(s => /Okonkwo/.test(s[0])), cbw: company().cbwEmp, ext: extFn(company()), scope1: !check('audit', {...cAudits()[0], scopeIn:'Eén onderdeel'}).errs.some(e => /scope-in/i.test(e)) };
    });
    assert.ok(r.flag); assert.strictEqual(r.r2, 4); assert.deepStrictEqual(r.r7, [4, 4, 3]);
    assert.match(r.r6, /Aisha Mahmoud/); assert.ok(r.prop, 'voorgenomen maatregel = auditee'); assert.match(r.rec1, /IAM/);
    assert.strictEqual(r.split, 1); assert.deepStrictEqual(r.c19, ['Niet effectief', 'Niet effectief', true]);
    assert.ok(r.kevin); assert.strictEqual(r.cbw, 180); assert.ok(r.ext, 'auditor extern'); assert.ok(r.scope1, 'één scope-onderdeel is genoeg');
    const again = await page.evaluate(() => { const n = DB.risks.length; DB.upd781 = 0; upd781(); return DB.risks.length - n; });
    assert.strictEqual(again, 0, 'tweede keer: niets dubbel');
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('auditformulier: reviewer, lead niet onder co-auditors, advies geeft geen redelijke zekerheid; dossier: verwijderen geblokkeerd', { timeout: 120000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    await page.evaluate(() => ACT['form-edit']({ id: 'AUD-001' })); await page.waitForTimeout(400);
    const r = await page.evaluate(() => { const f = $('#auditform'), own = f.querySelector('[name=owner]').value;
      const hid = [...f.querySelectorAll('[data-f="coAuditors"] input')].filter(i => i.value === own).every(i => i.closest('label').hidden);
      const t = f.querySelector('[name=type]'); t.value = 'Adviesopdracht'; t.dispatchEvent(new Event('change', { bubbles: true }));
      const dis = [...f.querySelectorAll('[name=assurance] option')].filter(o => o.disabled).length;
      return { rev: !!f.querySelector('[data-f="reviewerId"]'), hid, dis, vvt: !!f.querySelector('[data-f="vvt"]') }; });
    assert.ok(r.rev && r.hid && r.vvt); assert.strictEqual(r.dis, 2);
    const d = await page.evaluate(() => { ACT.tab({ tab: 'dossier' }); const has = $('#panels').innerHTML.includes('data-act="del" data-ent="audit"'); ACT.del({ ent: 'audit', id: 'AUD-001' }); return { has, still: DB.audits.some(a => a.id === 'AUD-001') }; });
    assert.deepStrictEqual(d, { has: false, still: true });
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('governance en risico\'s: ISMS n.v.t., matrix inherent/rest, K×G', { timeout: 120000 }, async () => {
  const { browser, page, errors } = await openApp();
  try {
    await login(page); await company(page, 'forward');
    const r = await page.evaluate(() => { ACT.tab({ tab: 'gov' }); ACT['isms-na']({ v: 'na' }); const na = /Niet van toepassing/.test($('#panels').innerText) && company().ismsNA === true;
      ACT.tab({ tab: 'risks' }); ACT.rmx({ v: 'inh' }); const inh = /inherent risico/.test($('#panels').innerText); ACT.rmx({ v: 'res' });
      return { na, inh, ki: /K\d×I\d/.test($('#panels').innerText) }; });
    assert.deepStrictEqual(r, { na: true, inh: true, ki: false });
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});
