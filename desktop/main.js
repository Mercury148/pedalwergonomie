/*
 * PedalwErgonomie – Windows-Programm (Electron)
 * Lädt die mitgelieferte index.html, läuft komplett offline.
 * Datenordner: Dokumente\PedalwErgonomie
 *   bestand.js  – ersetzt die mitgelieferten Stammdaten (gleiches Format)
 *   lager.json  – Lagerzahlen im Format aus SCHNITTSTELLE.md (z. B. vom Sync-Skript)
 */
const { app, BrowserWindow, Menu, ipcMain, shell, dialog } = require("electron");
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
    erstelleFenster();
  });
  app.on("window-all-closed", () => app.quit());
}
