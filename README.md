# PedalwErgonomie

Größenberatung für Fahrräder: Aus Körpergröße, Schritt- und Armlänge werden die Proportionen
der Kundin oder des Kunden als Vitruv-Figur dargestellt und passende Räder aus Lager und
Portfolio mit berechneter Rahmengröße vorgeschlagen.

| Datei | Inhalt |
|---|---|
| `index.html` | die Seite (läuft als Artifact auf claude.ai oder auf jedem Webserver) |
| `bestand.js` | Stammdaten der Räder: Geometrie je Größe, Komponenten, Artikelnummern (Beispieldaten) |
| `SCHNITTSTELLE.md` | Anbindung an die Warenwirtschaft: Datenformat und Wege |
| `sync/lager-sync.mjs` | Skript, das Lagerbestände aus der Warenwirtschaft holt und umwandelt |
| `sync/beispiel-lager.json` | Beispiel für das Lagerdaten-Format |
| `thumb.jpg` | Vorschaubild für die Artifact-Galerie |

Lokal ansehen: `index.html` im Browser öffnen.
