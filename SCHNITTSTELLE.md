# PedalwErgonomie – Schnittstelle zur Warenwirtschaft

## Grundprinzip

| Was | Woher | Warum |
|---|---|---|
| **Stammdaten**: Modell, Kategorie, Rahmenform, Schaltung, Geometrie je Größe, Komponenten, Bild | `bestand.js` | Geometrie und Komponenten stehen meist nicht in der Warenwirtschaft |
| **Lagerzahlen** je Größe (optional mit Lieferzeit) | Warenwirtschaft, live | ändern sich täglich |

Verbunden werden beide über die **Artikelnummer je Rahmengröße** (`artikelnr` in `bestand.js`).
Die Beispielnummern dort (z. B. `FERNWEH-30-55`) müssen durch eure echten Nummern ersetzt werden.

Sobald Live-Daten ankommen, gilt die Warenwirtschaft als maßgeblich: Eine Größe, deren Artikelnummer
nicht gemeldet wird, zählt als **nicht lagernd** (dann „bestellbar“). Kommen keine Live-Daten, zeigt die
Seite weiter die Werte aus `bestand.js` und unten in den Ergebnissen „Lagerdaten: Beispieldaten“.

## Datenformat (Lagerdaten)

```json
{
  "stand": "2026-11-27T14:05:00+01:00",
  "quelle": "Warenwirtschaft",
  "artikel": [
    { "artikelnr": "FERNWEH-30-55", "lager": 3, "lieferzeit": "ca. 5 Tage" },
    { "artikelnr": "SCHOTTER-GR1-L", "lager": 1 }
  ]
}
```

| Feld | Typ | Pflicht | Bedeutung |
|---|---|---|---|
| `stand` | ISO-8601-Zeitpunkt | empfohlen | wird als „Stand …“ in der Seite angezeigt |
| `artikel[].artikelnr` | Text | ja | Artikelnummer, wie in `bestand.js` |
| `artikel[].lager` | ganze Zahl ≥ 0 | ja | verfügbare Stückzahl |
| `artikel[].lieferzeit` | Text | nein | ersetzt die Lieferzeit des Modells bei „bestellbar“ |
| `modelle[]` | Modell-Objekte wie in `bestand.js` | nein | für später, falls die Warenwirtschaft auch Stammdaten liefert; ersetzt Modelle mit gleicher `id` oder ergänzt neue |

Eine Beispieldatei liegt unter `sync/beispiel-lager.json`.

## Wie die Daten in die Seite kommen

Das Artefakt auf claude.ai darf aus Sicherheitsgründen **keine fremden Server direkt abfragen**.
Deshalb gibt es zwei vorbereitete Wege:

### Weg A – Artefakt-Datenbank (empfohlen, solange die Seite auf claude.ai läuft)

Die Seite liest die Datenbank des Artefakts und aktualisiert sich live, ohne neu zu laden:

| Pfad | Inhalt |
|---|---|
| Sammlung `lager`, ein Dokument je Artikelnummer (Dokument-ID = `artikelnr`) | `{ "lager": 3, "lieferzeit": "ca. 5 Tage" }` |
| Dokument `meta/sync` | `{ "stand": "2026-11-27T14:05:00+01:00" }` |
| Sammlung `modelle` (optional), Dokument-ID = Modell-`id` | komplettes Modell wie in `bestand.js` |

Schreiben dürfen nur du und Personen mit Bearbeitungsrechten; alle anderen können nur lesen.

Befüllt wird die Datenbank von Claude, z. B. als **geplante Aufgabe** (etwa stündlich oder morgens):
Claude ruft die Warenwirtschafts-API ab (der API-Schlüssel wird sicher als Netzwerk-Zugangsdaten der
Umgebung hinterlegt, nicht im Code), wandelt die Daten mit `sync/lager-sync.mjs` um und schreibt sie in
die Datenbank. Auf eurer Seite ist dafür nichts zu installieren.

Wichtig: Die Datenbank ist an das Artefakt gebunden. Nur angemeldete Personen, mit denen das
Artefakt geteilt ist, sehen die Live-Daten; alle anderen sehen die Werte aus `bestand.js`.

### Weg B – eigener Endpunkt (wenn die Seite auf eurem Server liegt, z. B. auf pedalwerk.de)

1. `sync/lager-sync.mjs` per Cronjob auf eurem Server laufen lassen, Ausgabe als `lager.json` ablegen
   (oder einen eigenen Endpunkt bauen, der dasselbe Format liefert).
2. In `index.html` oben im Skript `LAGER_URL` setzen, z. B.
   `const LAGER_URL = "https://www.pedalwerk.de/radfinder/lager.json";`
3. Liegt der Endpunkt auf einer anderen Domain als die Seite, muss er den Header
   `Access-Control-Allow-Origin` für die Domain der Seite senden.

Die Seite fragt den Endpunkt beim Laden ab. Ist er nicht erreichbar, versucht sie Weg A und zeigt
sonst die Beispieldaten.

## Sync-Skript `sync/lager-sync.mjs`

Läuft mit Node 18 oder neuer, ohne Zusatzpakete:

```bash
ERP_URL="https://…/api/artikel" ERP_TOKEN="…" node sync/lager-sync.mjs > lager.json
```

Im Skript sind drei Stellen markiert, die an die Warenwirtschaft angepasst werden:

1. wo in der Antwort die Artikelliste steht,
2. welche Felder Artikelnummer, Bestand und Lieferzeit heißen,
3. wie die API blättert, falls sie seitenweise liefert.

Weitere Optionen: `ERP_HEADER` (anderer Header für den Schlüssel, z. B. `X-Api-Key`),
`NUR_PREFIXE` (nur bestimmte Artikelnummern übernehmen), `AUSGABE` (in Datei schreiben).

## Was ich brauche, sobald die Freigabe da ist

- Name des Warenwirtschaftssystems und die API-Dokumentation (Basis-URL, Endpunkt für Artikel/Bestand)
- Art der Anmeldung (API-Schlüssel, Bearer-Token, Benutzer/Passwort) – den Schlüssel selbst nicht in
  den Chat schreiben, er wird über ein sicheres Formular hinterlegt
- Welches Feld die Artikelnummer je Rahmengröße ist, und welches den verfügbaren Bestand enthält
  (verfügbar = Bestand minus reserviert?)
- Ob es eine Lieferzeit oder ein Liefer­datum gibt
- Wie oft aktualisiert werden soll (z. B. stündlich während der Öffnungszeiten)
- Ob die Seite auf claude.ai bleibt (Weg A) oder auf eurem Server liegen soll (Weg B)

## Zum Testen

In der Browser-Konsole der Seite:

```js
radfinderLagerdaten({ stand: new Date().toISOString(),
  artikel: [{ artikelnr: "FERNWEH-30-55", lager: 3 }] })
```
