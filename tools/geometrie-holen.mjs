#!/usr/bin/env node
/*
 * PedalwErgonomie – Geometrie der Hersteller einsammeln
 * ------------------------------------------------------------
 * Liest die öffentlichen Geometrietabellen von Stevens (inkl. Archiv früherer Modelljahre) und
 * Riese & Müller und schreibt sie als Geometrie-Bibliothek nach geometrie-hersteller.js.
 * Das Programm ordnet die Shop-Räder darüber zu (Modellname + Modelljahr + Rahmengröße).
 *
 * Aufruf (Node 22):   NODE_USE_ENV_PROXY=1 node tools/geometrie-holen.mjs [--von 2022] [--nur stevens|rm]
 * Dauer: einige Minuten (kurze Pause zwischen den Abrufen, um die Seiten nicht zu belasten).
 *
 * Je Rahmengröße übernommen:
 *   rh     Sitzrohr Tretlagermitte bis Oberkante in cm      (Stevens A2, R&M „Sitzrohrlänge“)
 *   ot     Oberrohr horizontal in mm                        (Stevens C,  R&M „Oberrohrlänge“)
 *   ueh    Überstandshöhe in mm                             (Stevens O,  R&M „Überstandshöhe“)
 *   reach, stack in mm                                      (Stevens R/S, R&M „Reach“/„Stack“)
 */
import { writeFile, readFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ZIEL = path.join(WURZEL, "geometrie-hersteller.js");
const CACHE = path.join(WURZEL, "tools", ".geometrie-cache.json");   // bereits gelesene Seiten (nicht im Repo)
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const VON = +arg("--von", 2022), NUR = arg("--nur", "");
const AKTUELL = new Date().getFullYear() + 1;   // Stevens zeigt ohne Jahr im Pfad das kommende Modelljahr
const UA = { "User-Agent": "PedalwErgonomie-Geometrie/1.0 (Groessenberatung im Fachhandel)" };
const pause = ms => new Promise(r => setTimeout(r, ms));

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " ", auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß" };
const text = h => String(h || "").replace(/<[^>]*>/g, " ").replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&([a-z]+);/gi, (m, n) => ENT[n] ?? m).replace(/\s+/g, " ").trim();
const zahl = s => { const n = parseFloat(String(s).replace(",", ".")); return isFinite(n) ? n : null; };

let cache = {};
try { cache = JSON.parse(await readFile(CACHE, "utf8")); } catch { /* neu */ }
let abrufe = 0;
async function hole(url) {
  if (abrufe++) await pause(350);
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(r.status + " " + url);
  return r.text();
}

/* ---------- Stevens ---------- */
function stevensSeite(html, url) {
  const tabellen = html.split(/<table/i).slice(1).map(t => t.split(/<\/table>/i)[0]).filter(t => /Stack/.test(t) && /Reach/.test(t));
  if (!tabellen.length) return null;
  const zeilen = tabellen[0].split(/<tr/i).slice(1).map(r => [...r.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map(m => text(m[1])));
  const kopf = zeilen.find(z => /^Rahmengr/i.test(z[0] || ""));
  if (!kopf) return null;
  const labels = kopf.slice(2).filter(l => l && !/^Messweise/i.test(l));
  const wert = code => { const z = zeilen.find(z => z[1] === code); return z ? labels.map((_, i) => zahl(z[2 + i])) : labels.map(() => null); };
  const A2 = wert("A2"), C = wert("C"), O = wert("O"), Rr = wert("R"), S = wert("S");
  const groessen = labels.map((l, i) => ({ label: l.replace(/\s*cm$/i, ""), rh: A2[i] != null ? +(A2[i] / 10).toFixed(1) : null, ot: C[i], ueh: O[i], reach: Rr[i], stack: S[i] }))
    .filter(g => g.rh && g.ot);
  if (!groessen.length) return null;
  const titel = text((/<title>([\s\S]*?)<\/title>/i.exec(html) || [])[1]).replace(/\s*-\s*Stevens Bikes.*$/i, "").trim();
  const jahr = +((/<html[^>]*class="[^"]*y(20\d\d)/i.exec(html) || [])[1] || AKTUELL);
  return { marke: "Stevens", name: titel, jahr, erkennung: [titel], quelle: url, groessen };
}
async function stevens() {
  const sitemap = await hole("https://www.stevensbikes.de/sitemap.xml");
  const urls = [...sitemap.matchAll(/<loc>(https:\/\/www\.stevensbikes\.de\/(?:(20\d\d)\/)?de\/de\/([^<]+))<\/loc>/g)]
    .filter(m => (m[2] ? +m[2] : AKTUELL) >= VON)
    .filter(m => /\/[^/]+\/?$/.test(m[3]) && m[3].split("/").filter(Boolean).length >= 2)
    .filter(m => !/^(news|dealermap|bikewear|custom|technology|winter-sale)\b/.test(m[3]))
    .map(m => m[1]);
  console.error(`Stevens: ${urls.length} Seiten ab Modelljahr ${VON}`);
  const liste = [];
  for (const [i, url] of urls.entries()) {
    if (!(url in cache)) {
      try { cache[url] = stevensSeite(await hole(url), url); } catch (e) { console.error("  ✗ " + e.message); continue; }
      if (i % 25 === 0) { await speichereCache(); console.error(`  ${i + 1}/${urls.length}`); }
    }
    if (cache[url]) liste.push(cache[url]);
  }
  return liste;
}

/* ---------- Riese & Müller ---------- */
function rmSeite(html, url) {
  const ab = html.indexOf('data-layer-target="geometry-table-0"');
  if (ab < 0) return null;
  const seg = html.slice(ab, ab + 80000);
  const ende = seg.indexOf('data-layer-target="geometry-table-1"');
  const t = ende > 0 ? seg.slice(0, ende) : seg;
  const labels = [...t.matchAll(/<li[^>]*>\s*<a href="#"><span>([^<]+)<\/span>/g)].map(m => m[1].trim());
  const spalte = name => [...t.matchAll(new RegExp(name.replace(/[[\]]/g, "\\$&") + "</span>\\s*<span class=\"specs__value\">([^<]+)<", "g"))].map(m => zahl(m[1]));
  const SR = spalte("Sitzrohrlänge [cm]"), OR = spalte("Oberrohrlänge [cm]"), UE = spalte("Überstandshöhe [cm]"), RE = spalte("Reach [cm]"), ST = spalte("Stack [cm]");
  // Größe in cm: Sitzrohrlänge, sonst steht sie direkt als Größenbezeichnung da (Charger4: 46/49/53/56)
  const groessen = labels.map((l, i) => {
    const rh = SR[i] ?? (/^\d{2}([.,]\d)?$/.test(l) ? zahl(l) : null);
    return { label: rh != null ? String(rh) : l, alias: l, rh, ot: OR[i] != null ? OR[i] * 10 : null,
      ueh: UE[i] != null ? UE[i] * 10 : null,   // Tiefeinsteiger: keine Überstandshöhe angegeben
      reach: RE[i] != null ? RE[i] * 10 : null, stack: ST[i] != null ? ST[i] * 10 : null };
  }).filter(g => g.rh && g.ot);
  if (!groessen.length) return null;
  const name = text((/<title>([\s\S]*?)<\/title>/i.exec(html) || [])[1]).split(/\s+[|–-]\s+/)[0].replace(/^Riese\s*(&|und)\s*Müller\s*/i, "").trim()
    || url.split("/").filter(Boolean).pop();
  return { marke: "Riese & Müller", name: "Riese & Müller " + name, jahr: AKTUELL - 1, erkennung: [name], quelle: url, groessen };
}
async function rm() {
  const seite = await hole("https://www.r-m.de/de/bikes/");
  const urls = [...new Set([...seite.matchAll(/href="(\/de\/bikes\/[a-z0-9-]+\/)"/g)].map(m => m[1]))]
    .filter(u => !/-models\/$/.test(u)).map(u => "https://www.r-m.de" + u);
  console.error(`Riese & Müller: ${urls.length} Modellseiten`);
  const liste = [];
  for (const url of urls) {
    if (!(url in cache)) { try { cache[url] = rmSeite(await hole(url), url); } catch (e) { console.error("  ✗ " + e.message); continue; } }
    if (cache[url]) liste.push(cache[url]);
  }
  return liste;
}

async function speichereCache() { await mkdir(path.dirname(CACHE), { recursive: true }); await writeFile(CACHE, JSON.stringify(cache)); }

const roh = [...(NUR === "rm" ? [] : await stevens()), ...(NUR === "stevens" ? [] : await rm())];
// Stevens „Generation 1/2“: gleiche Geometrie, nur Generation 2 behalten; der Zusatz steht nicht im Shop-Namen
const GEN = /\s+Generation\s+(\d+)$/i;
const mitGen2 = new Set(roh.filter(e => /\s+Generation\s+2$/i.test(e.name) || /-gen2\/?$/.test(e.quelle)).map(e => e.marke + e.jahr + e.name.replace(GEN, "")));
const alle = roh.filter(e => !/\s+Generation\s+1$/i.test(e.name))
  .filter(e => GEN.test(e.name) || /-gen2\/?$/.test(e.quelle) || !mitGen2.has(e.marke + e.jahr + e.name))   // ohne Zusatz = Generation 1
  .map(e => GEN.test(e.name) ? { ...e, name: e.name.replace(GEN, ""), erkennung: e.erkennung.map(x => x.replace(GEN, "")) } : e);
await speichereCache();
// gleiche Tabelle unter mehreren Namen (z. B. Farben/Ausstattungen) zusammenfassen
const nachTabelle = new Map();
for (const e of alle) {
  const k = e.marke + e.jahr + JSON.stringify(e.groessen);
  if (nachTabelle.has(k)) { const x = nachTabelle.get(k); if (!x.erkennung.includes(e.name.replace(/^Riese & Müller /, ""))) x.erkennung.push(...e.erkennung); }
  else nachTabelle.set(k, { ...e, erkennung: [...e.erkennung] });
}
const liste = [...nachTabelle.values()].sort((a, b) => a.marke.localeCompare(b.marke) || a.name.localeCompare(b.name) || b.jahr - a.jahr);
const kopf = `/*
 * Geometrie der Hersteller – AUTOMATISCH ERZEUGT mit tools/geometrie-holen.mjs, nicht von Hand ändern.
 * Stand ${new Date().toISOString().slice(0, 10)} · ${liste.length} Rahmen (Stevens ab Modelljahr ${VON}, Riese & Müller aktuelle Modelle).
 * Eigene Ergänzungen und Korrekturen gehören in window.GEOMETRIE in bestand.js – die haben Vorrang.
 * Felder: name, jahr (Modelljahr), erkennung (Namensteile im Shop-Namen), quelle, groessen [label, rh cm, ot/ueh/reach/stack mm]
 */
`;
await writeFile(ZIEL, kopf + "window.GEOMETRIE_HERSTELLER = " + JSON.stringify(liste).replace(/\},\{"marke"/g, '},\n{"marke"') + ";\n");
console.error(`${liste.length} Einträge nach ${path.relative(WURZEL, ZIEL)} geschrieben (${abrufe} Abrufe).`);
