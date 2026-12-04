/*
 * PedalwErgonomie – Windows-Programm (Electron)
 * Lädt die mitgelieferte index.html, läuft komplett offline.
 * Datenordner: Dokumente\PedalwErgonomie
 *   bestand.js  – ersetzt die mitgelieferten Stammdaten (gleiches Format)
 *   lager.json  – Lagerzahlen im Format aus SCHNITTSTELLE.md (z. B. vom Sync-Skript)
 * Updates: beim Start wird im GitHub-Release nach einer neueren Version gesucht
 *   (installierte Version: lädt im Hintergrund und installiert nach Rückfrage;
 *    portable Version: weist nur auf den Download hin).
 */
const { app, BrowserWindow, Menu, ipcMain, shell, dialog, net } = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const vm = require("node:vm");

const DATEN = path.join(app.getPath("documents"), "PedalwErgonomie");

function liesDaten() {
  const ergebnis = { bestand: null, bestandAusOrdner: false, lager: null, ordner: DATEN, fehler: [] };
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
      const { response } = await dialog.showMessageBox(hauptfenster(), {
        type: "info", title: "Update verfügbar", buttons: ["Download-Seite öffnen", "Später"], defaultId: 0, cancelId: 1,
        message: `PedalwErgonomie ${tag_name.replace(/^v/, "")} ist verfügbar (installiert: ${app.getVersion()}).`,
        detail: "Die portable Version aktualisiert sich nicht selbst. Lade die neue Datei herunter und ersetze die alte."
      });
      if (response === 0) shell.openExternal(RELEASES);
    } else if (manuell) keinUpdate();
  } catch (e) { if (manuell) updateFehler(e); }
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
  updater.on("download-progress", p => { const w = hauptfenster(); if (w) w.setProgressBar(p.percent / 100); });
  updater.on("update-downloaded", info => { bereit = info; const w = hauptfenster(); if (w) w.setProgressBar(-1); frageNeustart(); });
  updater.on("error", () => { const w = hauptfenster(); if (w) w.setProgressBar(-1); });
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
    win.webContents.once("did-finish-load", () => setTimeout(() => sucheUpdates(false), 3000));
  });
  app.on("window-all-closed", () => app.quit());
}
