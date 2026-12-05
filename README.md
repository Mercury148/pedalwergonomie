# PedalwErgonomie

Größenberatung für Fahrräder: Aus Körpergröße, Schritt- und Armlänge werden die Proportionen
der Kundin oder des Kunden als Vitruv-Figur dargestellt und passende Räder aus Lager und
Portfolio mit berechneter Rahmengröße vorgeschlagen.

| Datei | Inhalt |
|---|---|
| `index.html` | die Seite (läuft als Artifact auf claude.ai oder auf jedem Webserver) |
| `bestand.js` | Stammdaten der Räder: Geometrie je Größe, Komponenten, Artikelnummern (Beispieldaten), eigene Geometrietabellen |
| `geometrie-hersteller.js` | Geometrietabellen von Stevens und Riese & Müller, automatisch erzeugt |
| `tools/geometrie-holen.mjs` | holt die Geometrietabellen von den Hersteller-Seiten und schreibt `geometrie-hersteller.js` |
| `SCHNITTSTELLE.md` | Anbindung an die Warenwirtschaft: Datenformat und Wege |
| `sync/lager-sync.mjs` | Skript, das Lagerbestände aus der Warenwirtschaft holt und umwandelt |
| `sync/beispiel-lager.json` | Beispiel für das Lagerdaten-Format |
| `thumb.jpg` | Vorschaubild für die Artifact-Galerie |
| `fonts/` | Schrift Palanquin (SIL Open Font License), damit alles offline funktioniert |
| `desktop/` | Windows-Programm (Electron): Programmfenster, Menü, Datenordner, Symbol |
| `.github/workflows/windows-build.yml` | baut die .exe automatisch auf GitHub |

Lokal ansehen: `index.html` im Browser öffnen.

## Windows-Programm

Das Programm läuft komplett offline und braucht weder Browser noch Claude.

**Herunterladen:** auf GitHub unter *Releases* die neueste Version öffnen:
- `PedalwErgonomie-Setup-<version>.exe` – Installer mit Startmenü- und Desktop-Verknüpfung
- `PedalwErgonomie-<version>-portable.exe` – ohne Installation, z. B. vom USB-Stick

Die Dateien sind nicht signiert. Windows zeigt beim ersten Start deshalb „Der Computer wurde durch
Windows geschützt“: auf **Weitere Informationen** → **Trotzdem ausführen** klicken.

**Darstellung:** Das Fenster skaliert sich automatisch, sodass Schritt 1 ohne Scrollen hineinpasst.
Das Programm startet immer im dunklen Design; *Ansicht → Hell/Dunkel* schaltet bis zum nächsten Start um.
*Ansicht → Sprache* wechselt zwischen Deutsch und Englisch (Menü, Seite, Meldungen); die Wahl bleibt gespeichert.
Die Ausstattungsangaben aus `bestand.js` bleiben in ihrer Originalsprache.

**Datenordner:** `Dokumente\PedalwErgonomie` (im Programm: *Datei → Datenordner öffnen*).
- `bestand.js` dort ablegen, um die mitgelieferten Räder zu ersetzen (gleiches Format wie hier im Repository)
- `lager.json` dort ablegen für aktuelle Lagerzahlen (Format siehe `SCHNITTSTELLE.md`), z. B. per Sync-Skript:
  `AUSGABE="%USERPROFILE%\Documents\PedalwErgonomie\lager.json"`
- nach Änderungen *Datei → Daten neu laden* (F5)

**Testprogramm (Beta):** Änderungen landen zuerst im Branch `beta`. *Actions → Windows-Programm bauen →
Run workflow* mit Branch `beta` baut das Testprogramm **PedalwErgonomie Beta** und legt es im Release `beta`
(Vorabversion) ab – jeder Lauf ersetzt das vorige. Es wird neben dem normalen Programm installiert, hat eine eigene
Verknüpfung, ein BETA-Schild im Kopf, den Datenordner `Dokumente\PedalwErgonomie Beta` (beim ersten Start mit
`bestand.js`, `lager.json` und der Lager-Verbindung des normalen Programms gefüllt) und holt sich Updates nur aus
dem Beta-Release. Das normale Programm sieht Vorabversionen nicht. Passt alles, wird `beta` in `main` übernommen
und dort wie unten beschrieben die neue Version gebaut.

**Neue Version bauen:** Versionsnummer in `package.json` erhöhen und committen, dann auf GitHub unter
*Actions → Windows-Programm bauen → Run workflow* starten. GitHub baut Installer und portable Version und legt
sie unter *Releases* ab. Lokal unter Windows geht es auch: `npm ci` und `npm run build:win` (Ergebnis in `dist/`).
Zum Ausprobieren ohne Bauen: `npm start`.

**Geometrie der Shop-Räder:** Für die Räder aus dem Online-Shop sucht das Programm die Geometrietabelle
des Herstellers (Sitzrohr, Oberrohr, Überstandshöhe, Reach, Stack je Rahmengröße). Zuerst in `window.GEOMETRIE`
in `bestand.js` (eigene Einträge, haben Vorrang), dann in `geometrie-hersteller.js`. Zugeordnet wird über den
Modellnamen (ganze Wörter, der genaueste Treffer gewinnt) und das Modelljahr aus der Artikelnummer
(`STV23…` = 2023, `RM25…` = 2025). Ohne Treffer wird die Geometrie aus der Rahmengröße geschätzt.
*Datei → Fehlende Geometrie anzeigen …* listet diese Modelle nach Marke, lagernde zuerst, mit „Liste kopieren“.
Bibliothek auffrischen (z. B. zur neuen Saison), dauert etwa eine Stunde:
`NODE_USE_ENV_PROXY=1 node tools/geometrie-holen.mjs --von 2022` (Node 22; `--nur stevens` oder `--nur rm` für
einen Hersteller). Bereits gelesene Seiten merkt sich das Skript in `tools/.geometrie-cache.json`.

**Lagerbestand live:** Mit *Datei → Lager-Verbindung einrichten …* ruft das Programm den Bestand direkt bei
der Warenwirtschaft oder dem Shop ab: täglich zu festen Uhrzeiten (Standard 9:30, 12:30, 15:30). Die Fußleiste zeigt den Stand. Ohne Netz
bleibt der zuletzt abgerufene Stand sichtbar. Details stehen in [SCHNITTSTELLE.md](SCHNITTSTELLE.md).

**Automatische Updates** (ab Version 1.1.0):
- Beim Start sucht das Programm im neuesten GitHub-Release nach einer höheren Versionsnummer.
- Die **installierte Version** lädt das Update im Hintergrund (Fortschritt in der Taskleiste) und fragt dann
  „Jetzt neu starten“ oder „Später“. Bei „Später“ wird es beim nächsten Beenden installiert.
- Die **portable Version** kann sich nicht selbst ersetzen; sie zeigt nur einen Hinweis mit Link zur Download-Seite.
- Ohne Internet passiert beim Start nichts. Manuell: *Hilfe → Nach Updates suchen*.
- Voraussetzung: Das Repo ist öffentlich (das Programm fragt GitHub ohne Zugangsdaten ab), und im Release
  liegen `latest.yml` und die `.blockmap`-Datei – das erledigt der Workflow automatisch.
- Ein Update kommt nur an, wenn die Versionsnummer in `package.json` erhöht wurde.
