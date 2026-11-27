#!/usr/bin/env node
/*
 * PedalwErgonomie – Lager-Sync
 * ------------------------------------------------------------
 * Holt die Lagerbestände aus der Warenwirtschaft und schreibt sie im
 * Format, das die Seite erwartet (siehe ../SCHNITTSTELLE.md):
 *
 *   { "stand": "2026-11-27T10:00:00+01:00",
 *     "quelle": "Warenwirtschaft",
 *     "artikel": [ { "artikelnr": "FERNWEH-30-55", "lager": 1, "lieferzeit": "ca. 3 Wochen" } ] }
 *
 * Aufruf (Node 18 oder neuer, keine Zusatzpakete nötig):
 *   ERP_URL="https://…/api/artikel" ERP_TOKEN="…" node lager-sync.mjs > lager.json
 *
 * Umgebungsvariablen:
 *   ERP_URL        Endpunkt der Warenwirtschaft, der die Artikel mit Bestand liefert (Pflicht)
 *   ERP_TOKEN      API-Schlüssel, wird als "Authorization: Bearer …" gesendet (optional)
 *   ERP_HEADER     anderer Header-Name für den Schlüssel, z. B. "X-Api-Key" (optional)
 *   NUR_PREFIXE    kommagetrennte Artikelnummer-Präfixe, die übernommen werden (optional)
 *   AUSGABE        Dateipfad statt Standardausgabe (optional)
 *
 * SOBALD DIE API-DOKU DA IST: nur die drei markierten Stellen unten anpassen.
 */
import { writeFile } from "node:fs/promises";

const { ERP_URL, ERP_TOKEN, ERP_HEADER, NUR_PREFIXE, AUSGABE } = process.env;
if (!ERP_URL) {
  console.error("ERP_URL fehlt. Beispiel: ERP_URL=https://…/api/artikel node lager-sync.mjs");
  process.exit(1);
}

/* ---------- ANPASSEN (1): Wo steht die Artikelliste in der Antwort? ---------- */
function artikelListe(antwort) {
  if (Array.isArray(antwort)) return antwort;
  return antwort.items ?? antwort.data ?? antwort.artikel ?? antwort.articles ?? antwort.results ?? [];
}

/* ---------- ANPASSEN (2): Feldnamen der Warenwirtschaft → unser Format ---------- */
function mapArtikel(a) {
  return {
    artikelnr: a.artikelnummer ?? a.artikelnr ?? a.sku ?? a.articleNumber ?? a.number,
    lager: a.verfuegbar ?? a.bestand ?? a.available ?? a.stock ?? a.quantity ?? 0,
    lieferzeit: a.lieferzeit ?? a.deliveryTime ?? undefined
  };
}

/* ---------- ANPASSEN (3): Blättern, falls die API seitenweise liefert ---------- */
function naechsteSeite(antwort, url) {
  const next = antwort?.next ?? antwort?.links?.next ?? antwort?.["@odata.nextLink"];
  return next ? new URL(next, url).toString() : null;
}

async function holeAlles() {
  const headers = { Accept: "application/json" };
  if (ERP_TOKEN) {
    if (ERP_HEADER) headers[ERP_HEADER] = ERP_TOKEN;
    else headers.Authorization = `Bearer ${ERP_TOKEN}`;
  }
  const alle = [];
  let url = ERP_URL, seiten = 0;
  while (url && seiten < 200) {
    const r = await fetch(url, { headers });
    if (!r.ok) throw new Error(`Warenwirtschaft antwortet mit ${r.status} ${r.statusText} für ${url}`);
    const json = await r.json();
    alle.push(...artikelListe(json));
    url = naechsteSeite(json, url);
    seiten++;
  }
  return alle;
}

const prefixe = (NUR_PREFIXE || "").split(",").map(s => s.trim()).filter(Boolean);
const roh = await holeAlles();
const artikel = roh
  .map(mapArtikel)
  .filter(a => a.artikelnr != null && String(a.artikelnr).trim() !== "")
  .filter(a => !prefixe.length || prefixe.some(p => String(a.artikelnr).startsWith(p)))
  .map(a => ({
    artikelnr: String(a.artikelnr).trim(),
    lager: Math.max(0, Math.floor(Number(a.lager) || 0)),
    ...(a.lieferzeit ? { lieferzeit: String(a.lieferzeit) } : {})
  }));

const ergebnis = { stand: new Date().toISOString(), quelle: "Warenwirtschaft", artikel };
const text = JSON.stringify(ergebnis, null, 2);
if (AUSGABE) { await writeFile(AUSGABE, text); console.error(`${artikel.length} Artikel nach ${AUSGABE} geschrieben.`); }
else process.stdout.write(text + "\n");
