/*
 * PedalwErgonomie – Lagerbestand aus den Kategorieseiten des Online-Shops spiegeln (e-vendo-Shop)
 * ---------------------------------------------------------------------------------------------
 * Liest je Kategorieseite alle Artikel und Größenvarianten mit Artikelnummer und Verfügbarkeits-Ampel:
 *
 *   <article class="item" data-prodnr="STV241412###">            Artikel mit Größenvarianten
 *     <section class="childitem variant" data-prodnr="STV241412###5628">
 *       <span class="name">52 cm</span>
 *       Artikel-Nr.: <span>STV241412/5628</span>
 *       <span class="fa icon gruen" …> (Lieferzeit: <span class="value">1-2 Tage</span>)
 *   <article class="item" data-prodnr="RM251385">                Einzelartikel ohne Varianten
 *
 * Regel bei Pedalwerk: Grün = physisch im Laden vorhanden → lagernd. Alles andere → bestellbar,
 * der Lieferzeit-Text aus dem Shop wird übernommen. Stückzahlen zeigt der Shop nicht an.
 * Ergebnis im Format aus SCHNITTSTELLE.md: { stand, quelle, artikel: [ { artikelnr, lager, ohneAnzahl, lieferzeit?, name, groesse? } ] }
 */
"use strict";

const ENTITAETEN = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", euro: "€", szlig: "ß", hellip: "…",
  auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", eacute: "é", egrave: "è", ndash: "–", mdash: "—"
};
function text(html) {
  return String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITAETEN[n] ?? m)
    .replace(/\s+/g, " ").trim();
}
const erstes = (html, re) => { const m = re.exec(html); return m ? m[1] : null; };

// Ampel und Lieferzeit aus einem Block (Artikel oder Variante)
function verfuegbarkeit(block) {
  const av = erstes(block, /<div class="availability[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
  if (av == null) return null;
  const ampel = (erstes(av, /class="fa icon ([a-z]+)"/i) || "").toLowerCase();
  const lieferzeit = text(erstes(av, /<span class="value">([\s\S]*?)<\/span>/i)) ||
    text(erstes(av, /title="([^"]*)"/i)).replace(/^Lieferzeit:\s*/i, "");
  return { ampel, lieferzeit };
}
const artikelNr = block => text(erstes(block, /Artikel-Nr\.:\s*<span>([\s\S]*?)<\/span>/i)) || null;
const name = block => text(erstes(block, /<span class="name">([\s\S]*?)<\/span>/i)) || null;

// Größe aus Variantenname („52 cm“, „M“, „XL“) oder aus dem Artikelnamen („… 57cm 430Wh …“)
function groesseAus(s) {
  if (!s) return null;
  const cm = /(?:^|\s)(\d{2})\s?cm\b/i.exec(s);
  if (cm) return cm[1] + " cm";
  const t = s.trim();
  return /^(XXS|XS|S|M|L|XL|XXL|\d{2}(?:[.,]\d)?(?:\s?Zoll|")?)$/i.test(t) ? t : null;
}

function eintrag(nr, produkt, varName, v, info) {
  const gruen = v.ampel === "gruen" || v.ampel === "green";
  return {
    artikelnr: nr,
    basis: info.basis || String(nr).split("/")[0],   // Variantenartikel: alle Größen haben dieselbe Grundnummer
    ...(info.marke ? { marke: info.marke } : {}),
    ...(info.kategorie ? { kategorie: info.kategorie } : {}),
    ...(info.bild ? { bild: info.bild } : {}),
    ...(info.link ? { link: info.link } : {}),
    lager: gruen ? 1 : 0,
    ohneAnzahl: true,
    ...(!gruen && v.lieferzeit ? { lieferzeit: v.lieferzeit } : {}),
    name: produkt,
    ...(groesseAus(varName) || groesseAus(produkt) ? { groesse: groesseAus(varName) || groesseAus(produkt) } : {}),
    ampel: v.ampel || "unbekannt"
  };
}

// Absolute Adresse relativ zur Kategorieseite (oder zum Shop-Stamm)
function absolut(href, basisUrl) {
  if (!href) return null;
  try { return new URL(text(href), basisUrl || undefined).toString(); } catch { return null; }
}

/** Liest eine Kategorieseite (HTML-Text) und liefert alle Artikel/Varianten mit Verfügbarkeit.
 *  url (optional): Adresse der Seite, damit Bild- und Artikel-Links absolut werden. */
function leseKategorieSeite(html, url) {
  const artikel = [];
  // Kategorie aus dem Seitentitel, z. B. „E-Cross / E-Gravel | E-Bikes“
  const kategorie = text(erstes(html, /<title>([\s\S]*?)<\/title>/i)) || null;
  // Der Shop setzt <base href="https://shop…/">; alle Links und Bilder sind relativ dazu
  const stamm = absolut(erstes(html, /<base[^>]*href="([^"]+)"/i), url) || (url ? new URL(url).origin + "/" : null);
  const bloecke = String(html).split(/<article\b[^>]*class="item"/i).slice(1)
    .map(b => b.split(/<\/article>/i)[0]);
  for (const block of bloecke) {
    const produkt = name(block);
    const info = {
      basis: (erstes(block, /^[^>]*data-prodnr="([^"]+)"/i) || "").replace(/#+$/, "") || null,
      marke: text(erstes(block, /<div class="manufacturer[^"]*"><a[^>]*>([\s\S]*?)<\/a>/i)) || null,
      kategorie,
      bild: absolut(erstes(block, /<figure[^>]*data-src="([^"]+)"/i), stamm),
      link: absolut(erstes(block, /<a[^>]*class="[^"]*prodlink[^"]*"[^>]*href="([^"]+)"/i) || erstes(block, /<a[^>]*href="([^"]+)"[^>]*class="[^"]*prodlink/i), stamm)
    };
    const varianten = block.split(/<section\b[^>]*class="childitem variant"/i).slice(1)
      .map(b => b.split(/<\/section>/i)[0]);
    if (varianten.length) {
      for (const vb of varianten) {
        const nr = artikelNr(vb), v = verfuegbarkeit(vb);
        if (nr && v) artikel.push(eintrag(nr, produkt, name(vb), v, info));
      }
    } else {
      const nr = artikelNr(block), v = verfuegbarkeit(block);
      if (nr && v) artikel.push(eintrag(nr, produkt, null, v, info));
    }
  }
  return artikel;
}

// Nächste Seite einer Kategorie, falls der Shop blättert
function naechsteSeite(html, url) {
  const href = erstes(html, /<link[^>]*rel="next"[^>]*href="([^"]+)"/i) ||
    erstes(html, /<a[^>]*rel="next"[^>]*href="([^"]+)"/i) ||
    erstes(html, /<a[^>]*href="([^"]+)"[^>]*rel="next"/i);
  return href ? new URL(text(href), url).toString() : null;
}

// Antwort mit dem richtigen Zeichensatz lesen (der Shop liefert Windows-1252)
async function liesHtml(r) {
  const buf = await r.arrayBuffer();
  let cs = /charset=([\w-]+)/i.exec(r.headers.get("content-type") || "");
  if (!cs) cs = /<meta[^>]+charset=["']?([\w-]+)/i.exec(new TextDecoder("latin1").decode(buf.slice(0, 4096)));
  try { return new TextDecoder(cs ? cs[1] : "utf-8").decode(buf); } catch { return new TextDecoder("windows-1252").decode(buf); }
}

/**
 * @param {object} cfg  { seiten: ["https://shop…/E-Bikes/E-Cross-E-Gravel.htm?a=catalog&p=1051", …] }
 * @param {object} [opt] { fetch, timeoutMs, pauseMs, userAgent }
 */
async function holeShopLager(cfg, opt = {}) {
  const seiten = (Array.isArray(cfg && cfg.seiten) ? cfg.seiten : String(cfg && cfg.seiten || "").split(/\s+/))
    .map(s => String(s).trim()).filter(Boolean);
  if (!seiten.length) throw new Error("Keine Kategorieseiten eingetragen.");
  seiten.forEach(s => { let u; try { u = new URL(s); } catch { throw new Error("Keine gültige Adresse: " + s); }
    if (!/^https?:$/.test(u.protocol)) throw new Error("Adresse muss mit https:// beginnen: " + s); });

  const holen = opt.fetch || fetch;
  const headers = { Accept: "text/html", ...(opt.userAgent ? { "User-Agent": opt.userAgent } : {}) };
  const gefunden = new Map(), proSeite = [];
  let abrufe = 0;
  for (const start of seiten) {
    let url = start, anzahl = 0;
    const besucht = new Set();
    while (url && !besucht.has(url) && besucht.size < 20) {
      besucht.add(url);
      if (abrufe++) await new Promise(res => setTimeout(res, opt.pauseMs ?? 400));   // Shop nicht belasten
      let r;
      try { r = await holen(url, { headers, signal: AbortSignal.timeout(opt.timeoutMs || 20000) }); }
      catch (e) { throw new Error(e && e.name === "TimeoutError" ? "Zeitüberschreitung bei " + url : "Shop nicht erreichbar (" + (e && e.message || e) + ")."); }
      if (!r.ok) throw new Error(`Der Shop antwortet mit ${r.status} für ${url}`);
      const html = await liesHtml(r);
      const liste = leseKategorieSeite(html, url);
      liste.forEach(a => gefunden.set(a.artikelnr, a));
      anzahl += liste.length;
      url = naechsteSeite(html, url);
    }
    proSeite.push({ url: start, anzahl });
  }
  const leer = proSeite.filter(s => !s.anzahl);
  if (!gefunden.size) throw new Error("Auf den Seiten wurden keine Artikel mit Verfügbarkeit gefunden. Ist es eine Kategorieseite des Shops?");
  return {
    stand: new Date().toISOString(), quelle: "Online-Shop", artikel: [...gefunden.values()],
    seiten: abrufe, proSeite, ...(leer.length ? { hinweis: `${leer.length} Seite(n) ohne Artikel: ${leer.map(s => s.url).join(", ")}` } : {})
  };
}

module.exports = { holeShopLager, leseKategorieSeite, naechsteSeite };
