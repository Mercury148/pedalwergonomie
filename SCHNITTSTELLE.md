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

### Im Windows-Programm – Bestand aus dem Online-Shop spiegeln

Solange es keine Schnittstelle zur Warenwirtschaft gibt, liest das Programm die Kategorieseiten des
e-vendo-Shops (shop.pedalwerk.de):

1. Unter **Datei → Lager-Verbindung einrichten …** als Quelle **Online-Shop** wählen.
2. Die Adressen der Kategorieseiten eintragen, eine pro Zeile, so wie sie in der Browserzeile stehen, z. B.
   `https://shop.pedalwerk.de/E-Bikes/E-Cross-E-Gravel.htm?a=catalog&p=1051`.
3. **Verbindung testen** listet alle gefundenen Artikel und Größen mit Shop-Artikelnummer und Ampel.

So werden die Seiten ausgewertet:

- Je Größe wird die Artikelnummer aus dem Shop gelesen, z. B. `STV241412/5628`, bei Einzelartikeln
  `RM251385`. **Genau diese Nummern müssen in `bestand.js` als `artikelnr` stehen.**
- **Grün** zählt als im Laden vorhanden, also lagernd. Alles andere zählt als bestellbar, mit dem
  Lieferzeit-Text aus dem Shop, z. B. „Bald wieder verfügbar“.
- Der Shop zeigt keine Stückzahlen. Lagernde Räder erscheinen deshalb als „lagernd“ ohne Anzahl.
- Die Seiten werden nacheinander abgerufen, mit kurzer Pause dazwischen, zu den Abrufzeiten (siehe unten). Seiten mit Blätterfunktion (`rel="next"`) werden weiterverfolgt.
- Ändert sich das Layout des Shops, muss `desktop/shop-abruf.js` angepasst werden. Der Test im Dialog
  zeigt dann 0 Artikel.

### Abrufzeiten (für Shop und Schnittstelle)

- Standard ist täglich um **09:30, 12:30 und 15:30 Uhr**. Die Zeiten lassen sich im Dialog ändern.
- Beim Programmstart ruft das Programm nur ab, wenn seit dem letzten erfolgreichen Abgleich ein Termin
  verpasst wurde. Das gilt auch nach Standby. Wird es z. B. um 10:00 gestartet und der letzte Stand ist von
  9:30, passiert nichts. Ist der letzte Stand von gestern, wird sofort abgeglichen.
- Schlägt ein Abruf fehl, versucht es das Programm höchstens alle 15 Minuten erneut, bis es klappt.
- Die Fußleiste zeigt den Stand und den nächsten Termin. Von Hand geht es jederzeit mit ⟳ oder Strg+L.

### Im Windows-Programm – direkter Abruf über eine Schnittstelle (JSON)

Das Programm ruft den Bestand selbst ab. Es braucht dafür weder Server noch Sync-Skript.

1. Im Programm **Datei → Lager-Verbindung einrichten …** wählen, oder in der Fußleiste auf **Einrichten** klicken.
2. Die Adresse der Schnittstelle und, falls nötig, den API-Schlüssel eintragen.
3. **Verbindung testen** zeigt, wie viele Artikel gelesen wurden und wie viele davon zu Rädern in `bestand.js`
   passen. Findet der Test nichts, unter **Erweitert** den Pfad zur Artikelliste und die Feldnamen eintragen.
   Es muss nichts neu gebaut werden.
4. **Speichern**: Das Programm ruft sofort einmal ab und danach täglich zu den eingetragenen Uhrzeiten.
   Von Hand geht es über den ⟳-Knopf in der Fußleiste oder mit Strg+L.

Was das Programm dabei macht und wo es Daten ablegt:

- Jeder erfolgreiche Abruf wird als `lager.json` im Datenordner gespeichert. Ohne Netz zeigt das Programm
  diesen Stand und meldet in der Fußleiste „Lager nicht erreichbar – zeige Stand …“.
- Adresse und Feldnamen stehen in `Dokumente\PedalwErgonomie\lager-verbindung.json`, ohne Schlüssel.
- Der Schlüssel wird mit dem Windows-Benutzerkonto verschlüsselt (DPAPI) im Programmprofil gespeichert.
  Er liegt nie im Datenordner, im Repo oder im Programm selbst.
- Der Abruf läuft im Programm, nicht in der Seite. Deshalb gibt es keine CORS-Einschränkungen, und die
  Proxy-Einstellungen von Windows gelten.
- Die Antwort muss JSON sein. Seitenweise Antworten werden über `next`, `links.next`, `_links.next.href`
  oder `@odata.nextLink` weitergeblättert.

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

Für Weg A und B, also überall dort, wo nicht das Windows-Programm abruft. Das Skript nutzt dieselbe
Abruf-Logik wie das Programm (`desktop/lager-abruf.js`).

Läuft mit Node 18 oder neuer, ohne Zusatzpakete:

```bash
ERP_URL="https://…/api/artikel" ERP_TOKEN="…" node sync/lager-sync.mjs > lager.json
```

Liste und Felder werden automatisch erkannt. Wo das nicht greift, helfen diese Variablen:

- `LISTEN_PFAD`, `FELD_ARTIKELNR`, `FELD_BESTAND`, `FELD_LIEFERZEIT`: dieselben Angaben wie unter
  „Erweitert“ im Programm.
- `ERP_HEADER` / `ERP_PRAEFIX`: ein anderer Header für den Schlüssel, z. B. `X-Api-Key` mit Präfix `-`.
- `NUR_PREFIXE`: nur bestimmte Artikelnummern übernehmen.
- `AUSGABE`: in eine Datei schreiben.

## Was ich brauche, sobald die Freigabe da ist

- Name des Warenwirtschaftssystems und die API-Dokumentation (Basis-URL, Endpunkt für Artikel/Bestand)
- Art der Anmeldung (API-Schlüssel, Bearer-Token, Benutzer/Passwort) – den Schlüssel selbst nicht in
  den Chat schreiben, er wird über ein sicheres Formular hinterlegt
- Welches Feld die Artikelnummer je Rahmengröße ist, und welches den verfügbaren Bestand enthält
  (verfügbar = Bestand minus reserviert?)
- Ob es eine Lieferzeit oder ein Liefer­datum gibt
- Wie oft aktualisiert werden soll (z. B. stündlich während der Öffnungszeiten)
- Ob ihr nur das Windows-Programm nutzt (dann reicht der direkte Abruf) oder die Seite auch im Browser
  laufen soll (Weg A oder B)

## Zum Testen

In der Browser-Konsole der Seite:

```js
radfinderLagerdaten({ stand: new Date().toISOString(),
  artikel: [{ artikelnr: "FERNWEH-30-55", lager: 3 }] })
```
