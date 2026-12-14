/* 7.7.0: cauto, bronnen en beperking niet meer altijd verplicht; ruleNo volgt uit ruleYes/ruleInsuf; sampleWhy alleen als n onder de richtlijn ligt.
   Stappenmodel van een control: welk veld is bij welke status verplicht. Bij een bewuste wijziging pas je de verwachting hieronder aan. */
const test = require('node:test');
const assert = require('node:assert');
const { openApp } = require('./helpers');

const STAP = ['Niet gestart', 'Plannen afgerond', 'Klaar voor uitvoering', 'In uitvoering', 'Uitgevoerd', 'Gereviewd'];

async function erbij(page, extra) {
  return page.evaluate(({ extra, STAP }) => {
    const per = STAP.map(s => new Set(check('control', { id: 'X', ...extra, status: s }).map.filter(m => m[0].startsWith('Verplicht veld')).map(m => m[1][0])));
    return per.map((k, i) => [...k].filter(x => !i || !per[i - 1].has(x)).sort());
  }, { extra, STAP });
}

test('verplichte velden per stap (minimale control)', async () => {
  const { browser, page, errors } = await openApp();
  try {
    const d = await erbij(page, {});
    assert.deepStrictEqual(d[0], ['annex', 'auditId', 'criterion', 'methods', 'recording', 'riskId', 'steps']);
    for (const k of ['cowner', 'ruleYes', 'ruleInsuf', 'evNeeded']) assert.ok(d[1].includes(k), `${k} verplicht bij «Plannen afgerond»`);
    assert.ok(d[3].includes('execDate'), 'startdatum bij «In uitvoering»');
    for (const k of ['result', 'concO', 'concB', 'concW', 'oordeel', 'oordeelWhy']) assert.ok(d[4].includes(k), `${k} verplicht bij «Uitgevoerd»`);
    for (const k of ['reviewer', 'reviewDate']) assert.ok(d[5].includes(k), `${k} verplicht bij «Gereviewd»`);
    assert.deepStrictEqual(errors, []);
  } finally { await browser.close(); }
});

test('steekproef: opzet bij het plan, aantallen pas bij «Klaar voor uitvoering»', async () => {
  const { browser, page } = await openApp();
  try {
    const d = await erbij(page, { methods: ['Inspectie'] });
    for (const k of ['population', 'sampleMethod', 'attrs', 'inspObj', 'inspCapture']) assert.ok(d[1].includes(k), `${k} bij «Plannen afgerond»`);
    for (const k of ['popSize', 'sampleSize', 'tolDev']) assert.ok(d[2].includes(k), `${k} bij «Klaar voor uitvoering»`);
  } finally { await browser.close(); }
});

test('«Benodigd bewijs» blijft verplicht na «Klaar voor uitvoering»', async () => {
  const { browser, page } = await openApp();
  try {
    const r = await page.evaluate(() => ['In uitvoering', 'Uitgevoerd', 'Gereviewd'].map(s => check('control', { id: 'X', status: s }).keys.includes('evNeeded')));
    assert.deepStrictEqual(r, [true, true, true]);
  } finally { await browser.close(); }
});

test('elk veld met een ⓘ heeft een reden en een bron', async () => {
  const { browser, page } = await openApp();
  try {
    const bad = await page.evaluate(() => typeof REQ_WHY === 'undefined' ? ['REQ_WHY ontbreekt'] : Object.entries(REQ_WHY).filter(([, w]) => !w || !w[0] || !w[1]).map(([k]) => k));
    assert.deepStrictEqual(bad, []);
  } finally { await browser.close(); }
});

test('review van de testprocedure sluit «Plannen» af (voorstel 2)', async () => {
  const { browser, page } = await openApp();
  try {
    const has = await page.evaluate(() => RULES.some(r => (r[2]?.req || []).includes('designReviewer') && r[0] === 'control' && !r[1]({})));
    if (!has) return; // voorstel 2 niet opgenomen
    const d = await erbij(page, {});
    for (const k of ['designReviewer', 'designReviewDate', 'designReviewRes']) assert.ok(d[1].includes(k), `${k} verplicht bij «Plannen afgerond»`);
    const blok = await page.evaluate(() => check('control', { id: 'X', status: 'Plannen afgerond', designReviewRes: VOC.designRev[2] }).errs.some(e => /Niet akkoord/.test(e)));
    assert.ok(blok, '«Niet akkoord» houdt «Plannen afgerond» tegen');
    const vrij = await page.evaluate(() => check('control', { id: 'X', status: 'Niet gestart', designReviewRes: VOC.designRev[2] }).errs.some(e => /Niet akkoord/.test(e)));
    assert.ok(!vrij, 'bij «Niet gestart» mag «Niet akkoord» gewoon');
  } finally { await browser.close(); }
});
