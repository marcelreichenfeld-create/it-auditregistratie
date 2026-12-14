# IT-Auditregistratie (Electron, Windows)
- UI = app/index.html (single-file app, Dutch). Shell = app/main.js + app/preload.js (file storage in %APPDATA%\IT-Auditregistratie\data, backups, updates).
- Tests: `CHROME_PATH=/usr/bin/google-chrome npm test` (tests/, node:test + Playwright); `npm run testrapport` writes docs/testrapport/. Run before every release.
- Release a UI change: edit app/index.html, test in a browser/Electron, run `node tools/make-update.js X.Y.Z "notes"` (version must be higher than updates/latest.json), commit and push to main. Installed apps pick it up from raw.githubusercontent.com/.../main/updates/latest.json at startup.
- Shell change (main.js/preload.js/package): bump package.json version + nsis/installer.nsi VER, rebuild: `npx electron-builder --win --x64 --dir` then linux makensis on nsis/installer.nsi (electron-builder's NSIS target needs wine, which segfaults in the cloud container). Set MIN_SHELL for later UI updates that need it.
- Never commit dist/ or node_modules/. User-facing text in Dutch.
