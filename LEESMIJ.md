# IT-Auditregistratie – Windows-app

## Installeren
1. Start `IT-Auditregistratie-Setup-7.3.0.exe`. Er zijn geen beheerdersrechten nodig.
2. Windows SmartScreen meldt mogelijk "Onbekende uitgever" (de app is niet digitaal ondertekend): klik op **Meer info → Toch uitvoeren**.
3. De app verschijnt in het Startmenu en op het bureaublad.

## Waar staan mijn gegevens?
- `%APPDATA%\IT-Auditregistratie\data\dossier.json` – het hele dossier
- `...\data\bijlagen\` – bewijsbestanden (screenshots, documenten)
- `...\data\backups\` – automatische back-ups: bij elke start en maximaal elke 10 minuten tijdens het werken (laatste 50 + één per dag, 90 dagen)
- Menu **Bestand**: Back-up nu maken (Ctrl+Shift+B), Back-up terugzetten…, Datamap openen, Afdrukken.
- Verwijderen van de app laat de gegevens staan.

## Overstappen vanuit de HTML-versie (v6.33)
Open de oude HTML-versie in de browser, ga naar **Versies & herstel** en klik op **Download dossier (JSON)**. Lees dat bestand in de Windows-app in met **Dossier inladen** op hetzelfde scherm.

## Updates
Vanaf 7.1 werkt de app zichzelf bij. Bij het opstarten kijkt hij in deze repository (`updates/latest.json`) of er een nieuwere versie is. Zo ja, dan haalt hij alleen het app-deel op (ca. 1,5 MB), controleert de SHA-256-vingerafdruk, maakt eerst een back-up van het dossier en vraagt of hij mag herladen. Je gegevens blijven staan.
- Help › Over: toont de actieve versie.
- Help › Terug naar ingebouwde versie…: schakelt een update uit.
- Bestand › Controleren op updates / Update installeren… (handmatig met een `.fwdupdate`-bestand, bijvoorbeeld zonder internet).

Een update uitbrengen: pas `app/index.html` aan, draai `node tools/make-update.js <versie> "<wat is er nieuw>"` en push naar `main`. Wijzigt `app/main.js` of `app/preload.js`, dan is een nieuwe installer nodig (verhoog de versie in package.json en zet `MIN_SHELL`).

## Nieuw in 7.7 (Controls & tests ISO-gebaseerd)
- Stap 1: de «Richtlijn» uit ISO/IEC 27002 voor alle 93 maatregelen als aanvinkbare richtlijnpunten. «Concept invullen» vult criterium, beslisregels, benodigd bewijs, teststappen en testattributen voor (alleen lege velden).
- Minder velden: wat dubbel of overbodig was, staat er alleen nog als het al was ingevuld. Beslisregel «Niet effectief» en kernvraag 1, 2 en 4 hoeven niet meer apart; alleen kernvraag 3 vul je zelf in.
- Opzet, bestaan en werking alleen verplicht voor het toetsingsniveau van de audit; het eindoordeel noemt wat je hebt getoetst.
- Steekproef: tabel 11 van de NEN-praktijkgids met een knop om n en tolerantie over te nemen.
- Eenmalige overzetting met herstelpunt (uitvoerder «Voorbeelddossier» → jouw naam; «Overdracht» → «Vervolgstap of overdracht»). Terugzetten kan via Versies & herstel.
- 7.7.2: reviewpunten verwerkt in CTL-001 (populatievolledigheid, bronnen voor SSH-sleutels en SSH-sessies, Forward-data in plaats van lesbestand), CTL-002 (beslisregel voor de opzet, feit zonder lesmateriaal, oorzaak naar de bevinding) en CTL-003 (volledigheid populatie, SLA-stap eruit, herkomst «eigen voorstel», echtheid via handtekening en ingangsdatum). Alleen velden die je nog niet zelf had gewijzigd; herstelpunt vooraf.
- 7.7.1: naast het oordeel staat de ISO-term (voldoet, afwijking, geen conclusie).
- Uitleg per veld: zie Uitleg_Controls_en_tests_invulvelden.docx (bijgewerkt naar 7.7).

## Nieuw in 7.6
- Nieuw scherm **Handleiding & methodiek** (Controle & beheer): handleiding, methodologie met bronnen (CISA 28e h1, NEN-praktijkgids ISO 19011), werking en ontwerpkeuzes, de verplichte velden (zelfde uitleg als de ⓘ) en een **demo-draaiboek** met de stand uit je dossier. Knop **Alles naar Word**.
- **7E Kruisverwijzingen**: normenmapping exporteren naar Word en Excel.
- De **review van de testprocedure** (reviewer, datum, uitkomst) is verplicht bij «Plannen afgerond»; bij «Niet akkoord» kan de control niet naar «Plannen afgerond».
- Casusbijlagen A3 (Clean Desk Policy) en A6 (Organigram) staan in het bronregister (status «Gepland»); A1, A4 en A5 stonden er sinds 7.5.2 al.
- **Gebruikers & rechten**: uitleg hoe je een reviewer-account voor de demonstratie klaarzet.
- Automatische tests in `tests/` (`npm test`) en een testrapport in `docs/testrapport/`.

## Nieuw in 7.5.2 en 7.5.3
- De 20 controlontwerpen voor Forward BV staan in AUD-001 (concept, zelf nalopen); de 8 extra voorbeeldcontrols zonder test of bevinding zijn verwijderd. Vooraf is een herstelpunt gemaakt.

## Nieuw in 7.5.1
- Het plan moet compleet zijn bij «Plannen afgerond»: beslisregels, benodigd bewijs, de velden van elke gekozen methode en (bij een steekproef) populatie, selectiemethode en testattributen. Aantallen (N, n), motivering en tolerantie blijven bij «Klaar voor uitvoering».

## Nieuw in 7.5
- Controls & tests: naast elk veld dat verplicht kan worden staat een ⓘ. Klik erop voor wanneer het verplicht is, waarom, en de bron (CISA, NEN-praktijkgids ISO 19011, ISO 27001, lesweken). Rood = nu verplicht.
- «Benodigd bewijs» blijft verplicht vanaf «Klaar voor uitvoering» (viel eerder weg bij «In uitvoering»).

## Nieuw in 7.4.1
- «Control-eigenaar bij de auditee» is pas verplicht vanaf «Plannen afgerond» (de ster verschijnt dan pas). Bij een nieuwe control mag het nog leeg blijven.

## Nieuw in 7.4
- Eén stappenmodel bij Controls & tests: status «Data opgevraagd» heet nu «Plannen afgerond» (het plan is af; opvragen is het begin van stap 2). Bestaande controls worden automatisch omgezet. In de werkruimte toont een stappenbalk waar de control staat: 1 Plannen › 2a Opvragen › 2b Klaar om te testen › 2c Testen › 4 Review › Afgerond.

## Nieuw in 7.3
- Vraag bij sluiten of herladen als er niet-opgeslagen wijzigingen zijn (voorheen sloot het venster stil niet).
- Melding bij onverwachte fouten; herstelaanbod als de app vastloopt.
- Strengere beveiliging (sandbox, content security policy). Nieuwe installer nodig voor het programmadeel.

## Nieuw in 7.2 (week 2.3)
- Rapportage › **Exporteer naar Word**: het rapport zoals in het voorbeeld, met grafieken, als Word-document (.doc). PDF via Afdrukken › printer «Microsoft Print to PDF».
- Overzicht › kaart **Voortgang richting het eindassessment**: unieke controlontwerpen (20), onderzochte controls (12 → 20), onderzoeksmethoden (≥ 3), onderbouwde bevindingen (≥ 5), tweede organisatie, sluitingsgesprek en managementreacties, met een lijst resterende verbeterpunten.

## Nieuw in 7.1
- Automatische updates via GitHub (zie hierboven).

## Nieuw in 7.0
- Echte Windows-app (Electron): opslag in bestanden in plaats van de browser, automatische back-ups, terugzetten via het menu, één venster tegelijk (geen dubbele bewerkingen).
- Tabblad **7E. Kruisverwijzingen** (Bronnen, bewijs & normen): per Annex A-maatregel de BIO2-overheidsmaatregelen, Cbw/Cbb-artikelen, NIS2-uitvoeringsverordening (EU) 2024/2690 en de beheersmaatregelen met testcriteria uit het ADR ITGC-kader v1.1.
- In het controlformulier (stap Plannen › Annex A-maatregel) kun je ADR-testcriteria met één klik toevoegen aan het auditcriterium of de teststappen.
- Teksten over opslag aangepast ("op deze computer" i.p.v. "in deze browser").

## Bouwen vanuit de broncode
`npm install`, daarna `npx electron-builder --win --x64 --dir` en `makensis nsis/installer.nsi` (versie in package.json én installer.nsi bijwerken).
