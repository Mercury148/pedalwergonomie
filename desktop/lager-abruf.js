/*
 * PedalwErgonomie – Lagerbestand von der Warenwirtschaft (oder einem Shop) abrufen
 * ------------------------------------------------------------------------------
 * Gemeinsam genutzt vom Windows-Programm (desktop/main.js) und vom Sync-Skript (sync/lager-sync.mjs).
 * Ergebnis immer im Format aus SCHNITTSTELLE.md:
 *   { stand, quelle, artikel: [ { artikelnr, lager, lieferzeit? } ] }
 *
 * Einstellungen (alle optional außer url):
 *   url             Endpunkt, der die Artikel mit Bestand liefert (JSON)
 *   header          Header für den Schlüssel, Standard "Authorization"
 *   praefix         Wort vor dem Schlüssel, Standard "Bearer" (bei Authorization), sonst leer; "-" = keins
 *   listenPfad      wo die Artikelliste in der Antwort steht, z. B. "data.items" (leer = automatisch)
 *   feldArtikelnr   Feldname der Artikelnummer, z. B. "sku" (leer = automatisch; Punkte für verschachtelte Felder)
 *   feldBestand     Feldname des verfügbaren Bestands (leer = automatisch)
 *   feldLieferzeit  Feldname der Lieferzeit (leer = automatisch)
 *   nurPraefixe     kommagetrennte Artikelnummer-Präfixe, die übernommen werden
 */
"use strict";

const AUTO = {
  liste: ["items", "data", "artikel", "articles", "products", "results", "records", "value"],
  artikelnr: ["artikelnr", "artikelnummer", "sku", "articleNumber", "article_number", "number", "itemNumber", "ean"],
  bestand: ["lager", "verfuegbar", "verfügbar", "bestand", "available", "availableStock", "stock", "quantity", "qty", "inventory"],
  lieferzeit: ["lieferzeit", "deliveryTime", "delivery_time", "lieferdatum", "deliveryDate"]
};

const holeFeld = (obj, pfad) => String(pfad).split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
const ersterTreffer = (obj, namen) => { for (const n of namen) { const v = holeFeld(obj, n); if (v !== undefined && v !== null && v !== "") return v; } return undefined; };

function artikelListe(antwort, pfad) {
  if (pfad) { const l = holeFeld(antwort, pfad); return Array.isArray(l) ? l : []; }
  if (Array.isArray(antwort)) return antwort;
  for (const n of AUTO.liste) {
    const l = antwort && antwort[n];
    if (Array.isArray(l)) return l;
    if (l && typeof l === "object") for (const m of AUTO.liste) if (Array.isArray(l[m])) return l[m];   // z. B. data.items
  }
  return [];
}

function mapArtikel(a, cfg) {
  return {
    artikelnr: cfg.feldArtikelnr ? holeFeld(a, cfg.feldArtikelnr) : ersterTreffer(a, AUTO.artikelnr),
    lager: cfg.feldBestand ? holeFeld(a, cfg.feldBestand) : ersterTreffer(a, AUTO.bestand),
    lieferzeit: cfg.feldLieferzeit ? holeFeld(a, cfg.feldLieferzeit) : ersterTreffer(a, AUTO.lieferzeit)
  };
}

function naechsteSeite(antwort, url) {
  if (!antwort || typeof antwort !== "object" || Array.isArray(antwort)) return null;
  const next = antwort.next ?? antwort.links?.next ?? antwort._links?.next?.href ?? antwort["@odata.nextLink"] ?? antwort.meta?.next;
  return typeof next === "string" && next ? new URL(next, url).toString() : null;
}

/**
 * @param {object} cfg       Einstellungen (siehe oben)
 * @param {string} schluessel API-Schlüssel oder leer
 * @param {object} [opt]     { fetch, timeoutMs, maxSeiten }
 */
async function holeLager(cfg, schluessel, opt = {}) {
  if (!cfg || !cfg.url) throw new Error("Keine Adresse für die Lagerdaten eingetragen.");
  let start;
  try { start = new URL(cfg.url); } catch { throw new Error("Die Adresse ist keine gültige URL."); }
  if (!/^https?:$/.test(start.protocol)) throw new Error("Die Adresse muss mit https:// (oder http:// im eigenen Netz) beginnen.");

  const holen = opt.fetch || fetch;
  const headers = { Accept: "application/json" };
  if (schluessel) {
    const header = (cfg.header || "Authorization").trim();
    let praefix = cfg.praefix != null ? String(cfg.praefix).trim() : (header.toLowerCase() === "authorization" ? "Bearer" : "");
    if (praefix === "-" || /^kein(s|es)?$/i.test(praefix)) praefix = "";
    headers[header] = praefix ? `${praefix} ${schluessel}` : schluessel;
  }

  const roh = [];
  let url = start.toString(), seiten = 0;
  const besucht = new Set();
  while (url && seiten < (opt.maxSeiten || 200) && !besucht.has(url)) {
    besucht.add(url);
    let r;
    try { r = await holen(url, { headers, signal: AbortSignal.timeout(opt.timeoutMs || 20000) }); }
    catch (e) { throw new Error(e && e.name === "TimeoutError" ? "Zeitüberschreitung – der Server antwortet nicht." : "Server nicht erreichbar (" + (e && e.message || e) + ")."); }
    if (r.status === 401 || r.status === 403) throw new Error(`Zugang verweigert (${r.status}). Ist der Schlüssel richtig?`);
    if (!r.ok) throw new Error(`Der Server antwortet mit ${r.status} ${r.statusText || ""}`.trim() + ".");
    let json;
    try { json = await r.json(); } catch { throw new Error("Die Antwort ist kein JSON."); }
    roh.push(...artikelListe(json, cfg.listenPfad));
    url = naechsteSeite(json, url);
    seiten++;
  }

  const prefixe = String(cfg.nurPraefixe || "").split(",").map(s => s.trim()).filter(Boolean);
  const artikel = roh
    .map(a => mapArtikel(a, cfg))
    .filter(a => a.artikelnr != null && String(a.artikelnr).trim() !== "")
    .filter(a => !prefixe.length || prefixe.some(p => String(a.artikelnr).startsWith(p)))
    .map(a => ({
      artikelnr: String(a.artikelnr).trim(),
      lager: Math.max(0, Math.floor(Number(a.lager) || 0)),
      ...(a.lieferzeit ? { lieferzeit: String(a.lieferzeit) } : {})
    }));

  if (roh.length && !artikel.length) throw new Error(`${roh.length} Einträge gelesen, aber keine Artikelnummer gefunden. Unter „Erweitert“ das Feld für die Artikelnummer eintragen.`);
  if (!roh.length) throw new Error("Die Antwort enthält keine Artikelliste. Unter „Erweitert“ den Pfad zur Liste eintragen.");
  return { stand: new Date().toISOString(), quelle: "Warenwirtschaft", artikel, seiten };
}

module.exports = { holeLager, artikelListe, mapArtikel, naechsteSeite };
