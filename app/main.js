'use strict';
/* IT-Auditregistratie — Windows-app (Electron)
   Gegevens staan in een eigen datamap (standaard %APPDATA%\IT-Auditregistratie\data):
   - dossier.json, herstelpunten.json, ... : één bestand per opslagsleutel, atomair weggeschreven
   - bijlagen\  : bewijsbestanden (inhoud + metadata)
   - backups\   : automatische back-ups van het dossier (max. 1 per 10 minuten, laatste 50 + 1 per dag 90 dagen) */
const { app, BrowserWindow, ipcMain, Menu, dialog, shell, net } = require('electron');
const crypto = require('crypto');
const path = require('path'), fs = require('fs');

if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }

const DATA = () => path.join(app.getPath('userData'), 'data');
const ATT = () => path.join(DATA(), 'bijlagen');
const BAK = () => path.join(DATA(), 'backups');
const KEYFILE = { fwd_db_v6: 'dossier.json', fwd_snapshots_v6: 'herstelpunten.json', fwd_last: 'laatste-positie.json' };
const fileOf = k => path.join(DATA(), KEYFILE[k] || ('kv_' + String(k).replace(/[^a-z0-9_.-]/gi, '_') + '.json'));
const ensure = d => fs.mkdirSync(d, { recursive: true });
function writeAtomic(f, data) { ensure(path.dirname(f)); const tmp = f + '.tmp'; fs.writeFileSync(tmp, data);
  try { fs.renameSync(tmp, f); } catch (e) { fs.copyFileSync(tmp, f); try { fs.unlinkSync(tmp); } catch (e2) {} } }  // Windows: bestand kan kort vergrendeld zijn (virusscanner)
let lastBackup = 0;
function backup(reason) {
  const src = fileOf('fwd_db_v6'); if (!fs.existsSync(src)) return null;
  ensure(BAK()); const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const dst = path.join(BAK(), `dossier_${ts}${reason ? '_' + reason : ''}.json`);
  fs.copyFileSync(src, dst); lastBackup = Date.now(); prune(); return dst;
}
function prune() {
  const files = fs.readdirSync(BAK()).filter(f => /^dossier_.*\.json$/.test(f)).sort().reverse();
  const keepDay = new Set(), now = Date.now();
  files.forEach((f, i) => { if (i < 50) return; const day = f.slice(8, 18), age = now - fs.statSync(path.join(BAK(), f)).mtimeMs;
    if (!keepDay.has(day) && age < 90 * 864e5) { keepDay.add(day); return; } try { fs.unlinkSync(path.join(BAK(), f)); } catch (e) {} });
}
/* ---------- opslag (synchroon: de app verwacht een directe get/set) ---------- */
ipcMain.on('kv-get', (e, k) => { try { const f = fileOf(k); e.returnValue = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null; } catch (err) { e.returnValue = null; } });
ipcMain.on('kv-set', (e, k, v) => {
  try { if (v == null) { const f = fileOf(k); if (fs.existsSync(f)) fs.unlinkSync(f); }
    else { writeAtomic(fileOf(k), v); if (k === 'fwd_db_v6' && Date.now() - lastBackup > 10 * 60e3) backup(); }
    e.returnValue = { ok: true }; } catch (err) { e.returnValue = { ok: false, error: err.message }; } });
/* ---------- bijlagen ---------- */
const attBase = id => path.join(ATT(), String(id).replace(/[^a-z0-9_.-]/gi, '_'));
ipcMain.handle('att-put', (e, id, meta, bytes) => { ensure(ATT()); fs.writeFileSync(attBase(id) + '.bin', Buffer.from(bytes)); writeAtomic(attBase(id) + '.json', JSON.stringify(meta)); return true; });
ipcMain.handle('att-get', (e, id) => { const b = attBase(id); if (!fs.existsSync(b + '.json')) return null;
  return { meta: JSON.parse(fs.readFileSync(b + '.json', 'utf8')), bytes: fs.readFileSync(b + '.bin') }; });
ipcMain.handle('att-del', (e, id) => { const b = attBase(id); for (const x of ['.bin', '.json']) try { fs.unlinkSync(b + x); } catch (err) {} return true; });
ipcMain.handle('info', () => ({ data: DATA(), version: activeVersion()?.version || app.getVersion(), shell: app.getVersion(), backups: fs.existsSync(BAK()) ? fs.readdirSync(BAK()).filter(f => f.endsWith('.json')).length : 0 }));
ipcMain.handle('backup-now', () => backup('handmatig'));
ipcMain.handle('open-data', () => { ensure(DATA()); shell.openPath(DATA()); });


/* ---------- updates: alleen het app-deel (index.html, ~1,5 MB) wordt vervangen ----------
   Een update staat in %APPDATA%\IT-Auditregistratie\app-update\ (index.html + versie.json) en gaat vóór de ingebouwde versie
   als het versienummer hoger is. Bronnen: een .fwdupdate-bestand (Bestand › Update installeren…) of, als in package.json
   «fwdUpdateUrl» staat, een manifest {version, url, sha256} dat bij het opstarten wordt gecontroleerd. */
const UPD = () => path.join(app.getPath('userData'), 'app-update');
const PKG = (() => { try { return require('../package.json'); } catch (e) { return {}; } })();
const vcmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; };
const sha = buf => crypto.createHash('sha256').update(buf).digest('hex');
function updInfo() { try { return JSON.parse(fs.readFileSync(path.join(UPD(), 'versie.json'), 'utf8')); } catch (e) { return null; } }
function activeVersion() { const u = updInfo(); return u && vcmp(u.version, app.getVersion()) > 0 && fs.existsSync(path.join(UPD(), 'index.html')) ? u : null; }
function entryFile() { return activeVersion() ? path.join(UPD(), 'index.html') : path.join(__dirname, 'index.html'); }
function installUpdate(version, html, source, notes) {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('ongeldig versienummer');
  if (!/^\s*<!DOCTYPE html>/i.test(html) || !html.includes('IT-Auditregistratie')) throw new Error('het bestand bevat geen IT-Auditregistratie-app');
  const cur = activeVersion()?.version || app.getVersion(); if (vcmp(version, cur) <= 0) return { skipped: true, cur };
  try { backup('voor-update-' + version); } catch (e) {}
  ensure(UPD()); writeAtomic(path.join(UPD(), 'index.html'), html);
  writeAtomic(path.join(UPD(), 'versie.json'), JSON.stringify({ version, installed: new Date().toISOString(), source, notes: notes || '' }, null, 1));
  return { ok: true, version };
}
function readUpdateFile(f) {
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (d.format !== 'fwd-update' || !d.version || !d.html) throw new Error('dit is geen updatebestand van IT-Auditregistratie');
  if (d.sha256 && sha(Buffer.from(d.html, 'utf8')) !== d.sha256) throw new Error('het bestand is beschadigd (vingerafdruk klopt niet)');
  return d;
}
async function pickUpdate() {
  const r = await dialog.showOpenDialog(win, { title: 'Update installeren', filters: [{ name: 'IT-Auditregistratie-update', extensions: ['fwdupdate'] }], properties: ['openFile'] });
  if (r.canceled || !r.filePaths[0]) return;
  try { const d = readUpdateFile(r.filePaths[0]), res = installUpdate(d.version, d.html, path.basename(r.filePaths[0]), d.notes);
    if (res.skipped) return dialog.showMessageBox(win, { message: `Je hebt al versie ${res.cur} (of nieuwer).`, detail: `Het bestand bevat versie ${d.version}.` });
    await dialog.showMessageBox(win, { message: `Update naar versie ${d.version} geïnstalleerd`, detail: (d.notes ? d.notes + '\n\n' : '') + 'Van je dossier is eerst een back-up gemaakt. De app wordt nu opnieuw geladen.' });
    win.loadFile(entryFile());
  } catch (err) { dialog.showMessageBox(win, { type: 'error', message: 'Update niet geïnstalleerd', detail: err.message }); }
}
async function checkOnline(manual) {
  const url = PKG.fwdUpdateUrl; if (!url) { if (manual) dialog.showMessageBox(win, { message: 'Automatisch bijwerken is niet ingesteld', detail: 'Gebruik Bestand › Update installeren… met een .fwdupdate-bestand.' }); return; }
  try {
    const m = await (await net.fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' })).json();
    const cur = activeVersion()?.version || app.getVersion();
    if (!m.version || vcmp(m.version, cur) <= 0) { if (manual) dialog.showMessageBox(win, { message: `Je hebt de nieuwste versie (${cur}).` }); return; }
    if (m.minShell && vcmp(app.getVersion(), m.minShell) < 0) { if (manual || !checkOnline.warned) { checkOnline.warned = 1; dialog.showMessageBox(win, { message: `Versie ${m.version} vraagt een nieuwe installatie`, detail: 'Download de nieuwe installer; je gegevens blijven bewaard.' }); } return; }
    const buf = Buffer.from(await (await net.fetch(new URL(m.url, url).href, { cache: 'no-store' })).arrayBuffer());
    if (m.sha256 && sha(buf) !== m.sha256) throw new Error('vingerafdruk van de download klopt niet');
    const res = installUpdate(m.version, buf.toString('utf8'), 'online', m.notes); if (!res.ok) return;
    const c = await dialog.showMessageBox(win, { message: `Versie ${m.version} is binnengehaald`, detail: (m.notes ? m.notes + '\n\n' : '') + 'Nu herladen? Sla eerst openstaand werk op.', buttons: ['Nu herladen', 'Later'], defaultId: 0, cancelId: 1 });
    if (c.response === 0) win.loadFile(entryFile());
  } catch (err) { if (manual) dialog.showMessageBox(win, { type: 'error', message: 'Controleren op updates is mislukt', detail: err.message + '\nControleer de internetverbinding.' }); }
}
async function resetUpdate() {
  const u = activeVersion(); if (!u) return dialog.showMessageBox(win, { message: 'Je gebruikt de ingebouwde versie ' + app.getVersion() + '.' });
  const c = await dialog.showMessageBox(win, { type: 'warning', message: `Terug naar de ingebouwde versie ${app.getVersion()}?`, detail: `Update ${u.version} wordt uitgeschakeld. Je gegevens blijven staan.`, buttons: ['Terugzetten', 'Annuleren'], defaultId: 1, cancelId: 1 });
  if (c.response !== 0) return; try { fs.renameSync(path.join(UPD(), 'versie.json'), path.join(UPD(), 'versie.uitgeschakeld.json')); } catch (e) {} win.loadFile(entryFile());
}

let win;
async function restoreBackup() {
  const r = await dialog.showOpenDialog(win, { title: 'Back-up terugzetten', defaultPath: BAK(), filters: [{ name: 'Dossier (JSON)', extensions: ['json'] }], properties: ['openFile'] });
  if (r.canceled || !r.filePaths[0]) return;
  let txt; try { txt = fs.readFileSync(r.filePaths[0], 'utf8'); const d = JSON.parse(txt); if (!d || !Array.isArray(d.companies) || !Array.isArray(d.audits)) throw new Error('geen dossierbestand van deze app'); }
  catch (err) { return dialog.showMessageBox(win, { type: 'error', message: 'Dit bestand kan niet worden teruggezet', detail: err.message }); }
  const c = await dialog.showMessageBox(win, { type: 'warning', buttons: ['Terugzetten', 'Annuleren'], defaultId: 1, cancelId: 1, message: 'Het huidige dossier vervangen door deze back-up?', detail: 'Van het huidige dossier wordt eerst automatisch een back-up gemaakt.' });
  if (c.response !== 0) return;
  backup('voor-terugzetten'); writeAtomic(fileOf('fwd_db_v6'), txt); win.reload();
}
function menu() {
  const t = [
    { label: 'Bestand', submenu: [
      { label: 'Back-up nu maken', accelerator: 'CmdOrCtrl+Shift+B', click: () => { const f = backup('handmatig'); dialog.showMessageBox(win, { message: f ? 'Back-up gemaakt' : 'Nog geen dossier om te back-uppen', detail: f || '' }); } },
      { label: 'Back-up terugzetten…', click: restoreBackup },
      { label: 'Datamap openen', click: () => { ensure(DATA()); shell.openPath(DATA()); } },
      { type: 'separator' }, { label: 'Update installeren…', accelerator: 'CmdOrCtrl+U', click: pickUpdate },
      { label: 'Controleren op updates', click: () => checkOnline(true) },
      { type: 'separator' }, { label: 'Afdrukken…', accelerator: 'CmdOrCtrl+P', click: () => win.webContents.print() },
      { type: 'separator' }, { role: 'quit', label: 'Afsluiten' }] },
    { label: 'Bewerken', submenu: [{ role: 'undo', label: 'Ongedaan maken' }, { role: 'redo', label: 'Opnieuw' }, { type: 'separator' }, { role: 'cut', label: 'Knippen' }, { role: 'copy', label: 'Kopiëren' }, { role: 'paste', label: 'Plakken' }, { role: 'selectAll', label: 'Alles selecteren' }] },
    { label: 'Beeld', submenu: [{ role: 'reload', label: 'Vernieuwen' }, { type: 'separator' }, { role: 'resetZoom', label: 'Werkelijke grootte' }, { role: 'zoomIn', label: 'Inzoomen' }, { role: 'zoomOut', label: 'Uitzoomen' }, { type: 'separator' }, { role: 'togglefullscreen', label: 'Volledig scherm' }, { role: 'toggleDevTools', label: 'Ontwikkelhulpmiddelen' }] },
    { label: 'Help', submenu: [{ label: 'Over IT-Auditregistratie', click: () => { const u = activeVersion(); dialog.showMessageBox(win, { message: 'IT-Auditregistratie ' + (u ? u.version : app.getVersion()), detail: (u ? `Bijgewerkt op ${new Date(u.installed).toLocaleString('nl-NL')} (${u.source}); installatie ${app.getVersion()}.\n` : '') + 'Gegevens: ' + DATA() + '\nAutomatische back-ups: ' + BAK() }); } },
      { label: 'Terug naar ingebouwde versie…', click: resetUpdate }] }];
  Menu.setApplicationMenu(Menu.buildFromTemplate(t));
}
function create() {
  win = new BrowserWindow({ width: 1440, height: 920, minWidth: 900, minHeight: 600, show: false, title: 'IT-Auditregistratie', backgroundColor: '#0b1220',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: true } });
  win.webContents.session.setSpellCheckerLanguages(['nl']);
  win.on('page-title-updated', e => e.preventDefault());
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:|^mailto:/.test(url)) { shell.openExternal(url); return { action: 'deny' }; }
    return { action: 'allow', overrideBrowserWindowOptions: { autoHideMenuBar: true } }; });
  /* Electron toont bij «beforeunload» geen vraag maar blokkeert het sluiten stilletjes: vraag het zelf */
  win.webContents.on('will-prevent-unload', e => {
    const c = dialog.showMessageBoxSync(win, { type: 'warning', buttons: ['Toch sluiten', 'Annuleren'], defaultId: 1, cancelId: 1, title: 'Niet-opgeslagen wijzigingen',
      message: 'Je hebt wijzigingen die nog niet zijn opgeslagen.', detail: 'Sluit je nu, dan gaan die wijzigingen verloren.' });
    if (c === 0) e.preventDefault();
  });
  win.webContents.on('render-process-gone', (e, d) => { if (d.reason === 'clean-exit') return;
    const c = dialog.showMessageBoxSync(win, { type: 'error', buttons: ['Opnieuw laden', 'Afsluiten'], defaultId: 0, message: 'De app is onverwacht gestopt.', detail: 'Je opgeslagen gegevens zijn veilig (datamap en back-ups). Reden: ' + d.reason });
    if (c === 0) win.loadFile(entryFile()); else app.quit(); });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
  win.loadFile(entryFile());
  win.webContents.once('did-finish-load', () => setTimeout(() => checkOnline(false), 4000));
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => { ensure(DATA()); try { backup('opstart'); } catch (e) {} menu(); create(); });
app.on('window-all-closed', () => app.quit());
