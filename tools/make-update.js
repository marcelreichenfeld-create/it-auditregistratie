// Maakt een update van het app-deel: node tools/make-update.js 7.1.1 "Wat is er nieuw"
// Schrijft updates/index.html + updates/latest.json (voor automatisch bijwerken via GitHub)
// en dist/IT-Auditregistratie-<versie>.fwdupdate (handmatig inladen via Bestand › Update installeren…).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [version, notes = ''] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version || '')) { console.error('Gebruik: node tools/make-update.js <versie x.y.z> "<toelichting>"'); process.exit(1); }
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'app/index.html'), 'utf8');
const sha256 = crypto.createHash('sha256').update(Buffer.from(html, 'utf8')).digest('hex');
const shell = process.env.MIN_SHELL || '7.1.0'; // oudste installatie die deze update aankan (verhogen als main.js/preload.js wijzigen)
fs.mkdirSync(path.join(root, 'updates'), { recursive: true }); fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'updates/index.html'), html);
fs.writeFileSync(path.join(root, 'updates/latest.json'), JSON.stringify({ version, url: 'index.html', sha256, notes, minShell: shell, date: new Date().toISOString() }, null, 1));
fs.writeFileSync(path.join(root, `dist/IT-Auditregistratie-${version}.fwdupdate`), JSON.stringify({ format: 'fwd-update', version, sha256, notes, html }));
console.log('Update', version, 'klaar ·', sha256.slice(0, 12));
