#!/usr/bin/env node
/*
 * PedalwErgonomie – Lager-Sync (für einen Server oder eine geplante Aufgabe)
 * ------------------------------------------------------------
 * Holt die Lagerbestände aus der Warenwirtschaft und schreibt sie im Format,
 * das die Seite erwartet (siehe ../SCHNITTSTELLE.md). Das Windows-Programm braucht
 * dieses Skript nicht – es ruft die Daten selbst ab (Datei → Lager-Verbindung).
 * Beide nutzen dieselbe Logik aus ../desktop/lager-abruf.js.
 *
 * Aufruf (Node 18 oder neuer, keine Zusatzpakete nötig):
 *   ERP_URL="https://…/api/artikel" ERP_TOKEN="…" node lager-sync.mjs > lager.json
 *
 * Umgebungsvariablen:
 *   ERP_URL          Endpunkt, der die Artikel mit Bestand liefert (Pflicht)
 *   ERP_TOKEN        API-Schlüssel (optional)
 *   ERP_HEADER       Header für den Schlüssel, Standard "Authorization"
 *   ERP_PRAEFIX      Wort vor dem Schlüssel, Standard "Bearer" bei Authorization
 *   LISTEN_PFAD      wo die Artikelliste in der Antwort steht, z. B. "data.items"
 *   FELD_ARTIKELNR, FELD_BESTAND, FELD_LIEFERZEIT   Feldnamen, falls die automatische Erkennung nicht greift
 *   NUR_PREFIXE      kommagetrennte Artikelnummer-Präfixe, die übernommen werden
 *   AUSGABE          Dateipfad statt Standardausgabe
 */
import { writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const { holeLager } = createRequire(import.meta.url)("../desktop/lager-abruf.js");
const e = process.env;
if (!e.ERP_URL) {
  console.error("ERP_URL fehlt. Beispiel: ERP_URL=https://…/api/artikel node lager-sync.mjs");
  process.exit(1);
}

try {
  const { seiten, ...ergebnis } = await holeLager({
    url: e.ERP_URL, header: e.ERP_HEADER, praefix: e.ERP_PRAEFIX, listenPfad: e.LISTEN_PFAD,
    feldArtikelnr: e.FELD_ARTIKELNR, feldBestand: e.FELD_BESTAND, feldLieferzeit: e.FELD_LIEFERZEIT,
    nurPraefixe: e.NUR_PREFIXE
  }, e.ERP_TOKEN || "");
  const text = JSON.stringify(ergebnis, null, 2);
  if (e.AUSGABE) { await writeFile(e.AUSGABE, text); console.error(`${ergebnis.artikel.length} Artikel (${seiten} Seite(n)) nach ${e.AUSGABE} geschrieben.`); }
  else process.stdout.write(text + "\n");
} catch (err) {
  console.error("Fehler: " + err.message);
  process.exit(1);
}
