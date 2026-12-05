/*
 * PedalwErgonomie – Windows-Programm (Electron)
 * Lädt die mitgelieferte index.html, läuft komplett offline.
 * Datenordner: Dokumente\PedalwErgonomie
 *   bestand.js  – ersetzt die mitgelieferten Stammdaten (gleiches Format)
 *   lager.json  – Lagerzahlen im Format aus SCHNITTSTELLE.md; bei eingerichteter Lager-Verbindung
 *                 schreibt das Programm hier den letzten Abruf hinein (Zwischenspeicher für offline)
 *   lager-verbindung.json – Adresse, Feldnamen, Intervall (ohne Schlüssel)
 * Der API-Schlüssel liegt verschlüsselt (Windows-Benutzerkonto, DPAPI) im Programmprofil, nie im Datenordner.
 * Updates: beim Start wird im GitHub-Release nach einer neueren Version gesucht
 *   (installierte Version: lädt im Hintergrund und installiert nach Rückfrage;
 *    portable Version: weist nur auf den Download hin).
 */
const { app, BrowserWindow, Menu, ipcMain, shell, dialog, net, safeStorage } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const vm = require("node:vm");
const { holeLager } = require("./lager-abruf.js");
const { holeShopLager } = require("./shop-abruf.js");

const DATEN = path.join(app.getPath("documents"), "PedalwErgonomie");

function liesDaten() {
  const ergebnis = { version: app.getVersion(), portabel: PORTABEL, bestand: null, bestandAusOrdner: false, lager: null, ordner: DATEN, fehler: [] };
  try {
    const datei = path.join(DATEN, "bestand.js");
    if (fs.existsSync(datei)) {
      const sandbox = { window: {} };
      vm.runInNewContext(fs.readFileSync(datei, "utf8"), sandbox, { timeout: 1000 });
      if (Array.isArray(sandbox.window.BESTAND)) {
        ergebnis.bestand = JSON.parse(JSON.stringify(sandbox.window.BESTAND));
        ergebnis.bestandAusOrdner = true;
      } else ergebnis.fehler.push("bestand.js enthält kein window.BESTAND");
    }
  } catch (e) { ergebnis.fehler.push("bestand.js: " + e.message); }
  try {
    const datei = path.join(DATEN, "lager.json");
    if (fs.existsSync(datei)) ergebnis.lager = JSON.parse(fs.readFileSync(datei, "utf8"));
  } catch (e) { ergebnis.fehler.push("lager.json: " + e.message); }
  return ergebnis;
}

/* ---------- Updates ---------- */
const REPO = "Mercury148/pedalwergonomie";
const RELEASES = `https://github.com/${REPO}/releases/latest`;
const PORTABEL = !!process.env.PORTABLE_EXECUTABLE_DIR;
let updater = null, bereit = null;   // bereit = Info zur fertig geladenen Version

function hauptfenster() { return BrowserWindow.getAllWindows()[0] || null; }

// Status für die Fußleiste der Seite: suche | aktuell | laedt (prozent) | bereit | verfuegbar (portabel) | fehler
let letzterStatus = null;
function meldeStatus(d) {
  letzterStatus = d;
  const w = hauptfenster();
  if (w && !w.isDestroyed()) w.webContents.send("pw-update", d);
}
ipcMain.on("pw-update-installieren", () => { if (bereit && updater) updater.quitAndInstall(true, true); });
ipcMain.on("pw-update-seite", () => shell.openExternal(RELEASES));

function neuer(a, b) {
  const x = String(a).replace(/^v/, "").split(".").map(Number), y = String(b).split(".").map(Number);
  for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); }
  return false;
}

// Portable Version: kann sich nicht selbst ersetzen → nur Hinweis mit Link zur Download-Seite
async function pruefePortabel(manuell) {
  try {
    const r = await net.fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } });
    if (!r.ok) throw new Error(`GitHub antwortet mit ${r.status}`);
    const { tag_name } = await r.json();
    if (neuer(tag_name, app.getVersion())) {
      meldeStatus({ status: "verfuegbar", version: tag_name.replace(/^v/, "") });
      const { response } = await dialog.showMessageBox(hauptfenster(), {
        type: "info", title: "Update verfügbar", buttons: ["Download-Seite öffnen", "Später"], defaultId: 0, cancelId: 1,
        message: `PedalwErgonomie ${tag_name.replace(/^v/, "")} ist verfügbar (installiert: ${app.getVersion()}).`,
        detail: "Die portable Version aktualisiert sich nicht selbst. Lade die neue Datei herunter und ersetze die alte."
      });
      if (response === 0) shell.openExternal(RELEASES);
    } else { meldeStatus({ status: "aktuell" }); if (manuell) keinUpdate(); }
  } catch (e) { meldeStatus({ status: "offline" }); if (manuell) updateFehler(e); }
}

function keinUpdate() {
  dialog.showMessageBox(hauptfenster(), { type: "info", title: "Keine Updates", message: `PedalwErgonomie ${app.getVersion()} ist aktuell.` });
}
function updateFehler(e) {
  dialog.showMessageBox(hauptfenster(), { type: "warning", title: "Update-Suche", message: "Es konnte nicht nach Updates gesucht werden.", detail: "Besteht eine Internetverbindung?\n\n" + (e && e.message || e) });
}

function richteUpdaterEin() {
  if (!app.isPackaged || PORTABEL) return;
  ({ autoUpdater: updater } = require("electron-updater"));
  updater.autoDownload = true;
  updater.autoInstallOnAppQuit = true;
  let neueVersion = null;
  updater.on("checking-for-update", () => meldeStatus({ status: "suche" }));
  updater.on("update-not-available", () => meldeStatus({ status: "aktuell" }));
  updater.on("update-available", info => { neueVersion = info.version; meldeStatus({ status: "laedt", version: info.version, prozent: 0 }); });
  updater.on("download-progress", p => {
    const w = hauptfenster(); if (w) w.setProgressBar(p.percent / 100);
    meldeStatus({ status: "laedt", version: neueVersion, prozent: p.percent, geladen: p.transferred, gesamt: p.total, tempo: p.bytesPerSecond });
  });
  updater.on("update-downloaded", info => {
    bereit = info; const w = hauptfenster(); if (w) w.setProgressBar(-1);
    meldeStatus({ status: "bereit", version: info.version });
    frageNeustart();
  });
  updater.on("error", () => {
    const w = hauptfenster(); if (w) w.setProgressBar(-1);
    meldeStatus({ status: (letzterStatus && letzterStatus.status === "laedt") ? "fehler" : "offline" });
  });
}

async function frageNeustart() {
  const w = hauptfenster(), info = bereit;
  const { response } = await dialog.showMessageBox(w, {
    type: "info", title: "Update bereit", buttons: ["Jetzt neu starten", "Später"], defaultId: 0, cancelId: 1,
    message: `PedalwErgonomie ${info.version} wurde heruntergeladen.`,
    detail: "Bei „Später“ wird das Update beim nächsten Beenden installiert."
  });
  if (response === 0) setImmediate(() => updater.quitAndInstall(true, true));
}

async function sucheUpdates(manuell = false) {
  if (!app.isPackaged) { if (manuell) dialog.showMessageBox(hauptfenster(), { type: "info", title: "Updates", message: "Updates gibt es nur in der installierten Version." }); return; }
  if (PORTABEL) return pruefePortabel(manuell);
  if (bereit) { if (manuell) frageNeustart(); return; }
  try {
    const r = await updater.checkForUpdates();
    if (manuell && !(r && r.isUpdateAvailable)) keinUpdate();
    else if (manuell) dialog.showMessageBox(hauptfenster(), { type: "info", title: "Update", message: `Version ${r.updateInfo.version} wird im Hintergrund heruntergeladen.` });
  } catch (e) { if (manuell) updateFehler(e); }   // offline beim Start: still ignorieren
}


/* ---------- Lagerbestand live abrufen ---------- */
const VERBINDUNG = path.join(DATEN, "lager-verbindung.json");
const SCHLUESSEL = () => path.join(app.getPath("userData"), "lager-schluessel.bin");
const FELDER = ["url", "header", "praefix", "listenPfad", "feldArtikelnr", "feldBestand", "feldLieferzeit", "nurPraefixe"];
let lagerZustand = { status: "aus" };     // aus | laedt | ok | fehler
let lagerTimer = null, lagerLaeuft = false, letzterVersuch = 0;
const WIEDERHOLEN_MS = 15 * 60000;   // nach einem Fehler höchstens alle 15 Minuten neu versuchen

function bereinige(cfg) {
  const c = { art: cfg && cfg.art === "shop" ? "shop" : "json" };
  if (c.art === "shop") {
    const liste = Array.isArray(cfg.seiten) ? cfg.seiten : String(cfg.seiten || "").split(/\s+/);
    c.seiten = [...new Set(liste.map(x => String(x).trim()).filter(Boolean))];
  }
  FELDER.forEach(k => { if (cfg && cfg[k] != null && String(cfg[k]).trim() !== "") c[k] = String(cfg[k]).trim(); });
  c.zeiten = leseZeiten(cfg && cfg.zeiten);
  return c;
}
// Abrufzeiten als "HH:MM", sortiert; Standard 09:30, 12:30, 15:30
const STANDARD_ZEITEN = ["09:30", "12:30", "15:30"];
function leseZeiten(z) {
  const liste = (Array.isArray(z) ? z : String(z || "").split(/[\s,;]+/)).map(x => {
    const m = /^(\d{1,2})[:.](\d{2})$/.exec(String(x).trim());
    return m && +m[1] < 24 && +m[2] < 60 ? m[1].padStart(2, "0") + ":" + m[2] : null;
  }).filter(Boolean);
  return liste.length ? [...new Set(liste)].sort() : STANDARD_ZEITEN.slice();
}
// letzter Abruftermin vor jetzt und nächster danach (über Tagesgrenzen hinweg)
function termine(zeiten, jetzt = new Date()) {
  const am = (tag, hm) => { const d = new Date(jetzt); d.setDate(d.getDate() + tag); d.setHours(+hm.slice(0, 2), +hm.slice(3), 0, 0); return d; };
  const alle = [-1, 0, 1].flatMap(t => zeiten.map(z => am(t, z)));
  return { letzter: alle.filter(d => d <= jetzt).pop() || null, naechster: alle.find(d => d > jetzt) || null };
}
function liesVerbindung() {
  try { return fs.existsSync(VERBINDUNG) ? bereinige(JSON.parse(fs.readFileSync(VERBINDUNG, "utf8"))) : null; }
  catch { return null; }
}
function liesSchluessel() {
  try { return fs.existsSync(SCHLUESSEL()) && safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(fs.readFileSync(SCHLUESSEL())) : ""; }
  catch { return ""; }
}
function speichereSchluessel(wert) {
  if (wert === "") { fs.rmSync(SCHLUESSEL(), { force: true }); return; }
  if (!safeStorage.isEncryptionAvailable()) throw new Error("Verschlüsselung ist auf diesem Rechner nicht verfügbar – der Schlüssel wurde nicht gespeichert.");
  fs.mkdirSync(path.dirname(SCHLUESSEL()), { recursive: true });
  fs.writeFileSync(SCHLUESSEL(), safeStorage.encryptString(wert));
}
const netzFetch = (url, opt) => net.fetch(url, { ...opt, bypassCustomProtocolHandlers: true });
// Ein Abruf, egal ob JSON-Schnittstelle oder Shop-Kategorieseiten
function hole(cfg, schluessel) {
  if (cfg.art === "shop") return holeShopLager(cfg, { fetch: netzFetch, userAgent: `PedalwErgonomie/${app.getVersion()} (Lagerabgleich)` });
  return holeLager(cfg, schluessel, { fetch: netzFetch });
}
const hatQuelle = cfg => !!(cfg && (cfg.art === "shop" ? cfg.seiten && cfg.seiten.length : cfg.url));

function liesCache() {
  try { return JSON.parse(fs.readFileSync(path.join(DATEN, "lager.json"), "utf8")); } catch { return null; }
}
function meldeLager(z, daten) {
  const cfg = liesVerbindung();
  if (z.status !== "aus" && cfg) { const n = termine(cfg.zeiten).naechster; z = { ...z, naechster: n ? n.toISOString() : null }; }
  lagerZustand = z;
  const w = hauptfenster();
  if (w && !w.isDestroyed()) w.webContents.send("pw-lager", { zustand: z, daten: daten || null });
}

async function aktualisiereLager() {
  const cfg = liesVerbindung();
  if (!hatQuelle(cfg)) { meldeLager({ status: "aus" }); return; }
  if (lagerLaeuft) return;
  lagerLaeuft = true;
  const vorher = lagerZustand;
  letzterVersuch = Date.now();
  meldeLager({ ...vorher, status: "laedt" });
  try {
    const { seiten, proSeite, hinweis, ...daten } = await hole(cfg, liesSchluessel());
    fs.writeFileSync(path.join(DATEN, "lager.json"), JSON.stringify(daten, null, 2));   // Zwischenspeicher für offline
    meldeLager({ status: "ok", stand: daten.stand, anzahl: daten.artikel.length, quelle: daten.quelle, hinweis: hinweis || null }, daten);
  } catch (e) {
    const cache = liesCache();
    meldeLager({ status: "fehler", fehler: e.message, stand: cache && cache.stand || null });
  } finally { lagerLaeuft = false; }
}
// Jede Minute prüfen: Ist seit dem letzten erfolgreichen Abruf ein Termin vergangen? Dann abrufen.
// Robust gegen Standby und Programmstart zwischen den Terminen; beim Start wird nur abgerufen,
// wenn ein Termin verpasst wurde (oder noch nie abgerufen wurde).
function pruefeTermin() {
  const cfg = liesVerbindung();
  if (!hatQuelle(cfg) || lagerLaeuft) return;
  const cache = liesCache(), stand = cache && cache.stand ? new Date(cache.stand) : null;
  const { letzter } = termine(cfg.zeiten);
  const faellig = !stand || isNaN(stand) || (letzter && stand < letzter);
  if (faellig && Date.now() - letzterVersuch >= WIEDERHOLEN_MS) aktualisiereLager();
}
function starteLagerTimer(sofort = false) {
  clearInterval(lagerTimer); lagerTimer = null;
  const cfg = liesVerbindung();
  if (!hatQuelle(cfg)) { meldeLager({ status: "aus" }); return; }
  const cache = liesCache();   // bis zum nächsten Abruf: letzter Stand
  if (cache && cache.stand) meldeLager({ status: "ok", stand: cache.stand, anzahl: (cache.artikel || []).length, quelle: cache.quelle });
  lagerTimer = setInterval(pruefeTermin, 60000);
  if (sofort) { letzterVersuch = 0; aktualisiereLager(); } else pruefeTermin();
}

ipcMain.handle("pw-lager-einstellungen", () => ({
  cfg: liesVerbindung(), hatSchluessel: !!liesSchluessel(), verschluesselung: safeStorage.isEncryptionAvailable(), ordner: DATEN
}));
// schluessel: undefined/null = gespeicherten verwenden, "" = keinen, Text = diesen
ipcMain.handle("pw-lager-testen", async (_, cfg, schluessel) => {
  try {
    const { seiten, artikel, proSeite, hinweis } = await hole(bereinige(cfg), schluessel == null ? liesSchluessel() : String(schluessel));
    return { ok: true, seiten, artikel, proSeite, hinweis };
  } catch (e) { return { ok: false, fehler: e.message }; }
});
ipcMain.handle("pw-lager-speichern", (_, cfg, schluessel) => {
  try {
    const c = bereinige(cfg);
    if (!hatQuelle(c)) throw new Error(c.art === "shop" ? "Bitte mindestens eine Kategorieseite eintragen." : "Bitte eine Adresse eintragen.");
    if (schluessel != null) speichereSchluessel(String(schluessel));
    fs.mkdirSync(DATEN, { recursive: true });
    fs.writeFileSync(VERBINDUNG, JSON.stringify(c, null, 2));
    starteLagerTimer(true);
    return { ok: true };
  } catch (e) { return { ok: false, fehler: e.message }; }
});
ipcMain.handle("pw-lager-entfernen", () => {
  fs.rmSync(VERBINDUNG, { force: true }); speichereSchluessel("");
  starteLagerTimer();
  return { ok: true };
});
ipcMain.on("pw-lager-aktualisieren", () => aktualisiereLager());

ipcMain.on("pw-daten", (event) => { event.returnValue = liesDaten(); });

function erstelleFenster() {
  const win = new BrowserWindow({
    width: 1320,
    height: 900,
    minWidth: 420,
    minHeight: 600,
    title: "PedalwErgonomie",
    backgroundColor: "#ffffff",
    icon: path.join(__dirname, "build", "icon.png"),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  // Externe Links im Standardbrowser öffnen, nie im Programmfenster
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith("file://")) { e.preventDefault(); if (/^https?:\/\//.test(url)) shell.openExternal(url); }
  });
  win.loadFile(path.join(__dirname, "..", "index.html"));
  // nach Neuladen (F5) den letzten Update-Stand wieder in die Fußleiste geben
  win.webContents.on("did-finish-load", () => {
    if (letzterStatus) win.webContents.send("pw-update", letzterStatus);
    win.webContents.send("pw-lager", { zustand: lagerZustand, daten: null });
  });
  const { fehler } = liesDaten();
  if (fehler.length) {
    win.webContents.once("did-finish-load", () =>
      dialog.showMessageBox(win, { type: "warning", title: "Datenordner", message: "Einige Dateien im Datenordner konnten nicht gelesen werden. Es werden die mitgelieferten Daten verwendet.", detail: fehler.join("\n") }));
  }
  return win;
}

function menue() {
  return Menu.buildFromTemplate([
    {
      label: "Datei",
      submenu: [
        { label: "Datenordner öffnen", click: () => { fs.mkdirSync(DATEN, { recursive: true }); shell.openPath(DATEN); } },
        { label: "Daten neu laden", accelerator: "F5", click: (_, w) => w && w.reload() },
        { type: "separator" },
        { label: "Lager-Verbindung einrichten …", click: (_, w) => w && w.webContents.send("pw-lager-dialog") },
        { label: "Lagerbestand jetzt abrufen", accelerator: "CmdOrCtrl+L", click: () => aktualisiereLager() },
        { type: "separator" },
        { label: "Beenden", role: "quit" }
      ]
    },
    {
      label: "Ansicht",
      submenu: [
        { label: "Vergrößern", role: "zoomIn" },
        { label: "Verkleinern", role: "zoomOut" },
        { label: "Originalgröße", role: "resetZoom" },
        { type: "separator" },
        { label: "Vollbild", role: "togglefullscreen" }
      ]
    },
    {
      label: "Hilfe",
      submenu: [
        { label: "Nach Updates suchen", click: () => sucheUpdates(true) },
        { label: "Alle Versionen ansehen", click: () => shell.openExternal(`https://github.com/${REPO}/releases`) },
        { type: "separator" },
        { label: `Version ${app.getVersion()}`, enabled: false }
      ]
    }
  ]);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => {
    const [w] = BrowserWindow.getAllWindows();
    if (w) { if (w.isMinimized()) w.restore(); w.focus(); }
  });
  app.whenReady().then(() => {
    fs.mkdirSync(DATEN, { recursive: true });
    Menu.setApplicationMenu(menue());
    const win = erstelleFenster();
    richteUpdaterEin();
    starteLagerTimer();
    win.webContents.once("did-finish-load", () => setTimeout(() => sucheUpdates(false), 3000));
  });
  app.on("window-all-closed", () => app.quit());
}
