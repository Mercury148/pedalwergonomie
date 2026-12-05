// Stellt der Seite die Daten aus dem Datenordner bereit (nur lesend) und meldet den Update-Stand
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("pwDesktop", ipcRenderer.sendSync("pw-daten"));
contextBridge.exposeInMainWorld("pwUpdate", {
  // cb({ status: "suche"|"aktuell"|"laedt"|"bereit"|"verfuegbar"|"fehler"|"offline", version?, prozent?, geladen?, gesamt? })
  beobachte: cb => { ipcRenderer.on("pw-update", (_, d) => cb(d)); },
  installieren: () => ipcRenderer.send("pw-update-installieren"),
  downloadSeite: () => ipcRenderer.send("pw-update-seite")
});
contextBridge.exposeInMainWorld("pwLager", {
  // cb({ zustand: { status: "aus"|"laedt"|"ok"|"fehler", stand?, anzahl?, fehler? }, daten? })
  beobachte: cb => { ipcRenderer.on("pw-lager", (_, d) => cb(d)); },
  beiDialog: cb => { ipcRenderer.on("pw-lager-dialog", () => cb()); },
  // Menü Datei → Fehlende Geometrie anzeigen
  beiGeoListe: cb => { ipcRenderer.on("pw-geo-liste", () => cb()); },
  einstellungen: () => ipcRenderer.invoke("pw-lager-einstellungen"),
  testen: (cfg, schluessel) => ipcRenderer.invoke("pw-lager-testen", cfg, schluessel),
  speichern: (cfg, schluessel) => ipcRenderer.invoke("pw-lager-speichern", cfg, schluessel),
  entfernen: () => ipcRenderer.invoke("pw-lager-entfernen"),
  aktualisieren: () => ipcRenderer.send("pw-lager-aktualisieren")
});
contextBridge.exposeInMainWorld("pwDesign", {
  // "dark" | "light" – aus dem Menü Ansicht
  beobachte: cb => { ipcRenderer.on("pw-design", (_, art) => cb(art)); },
  // "de" | "en" – aus dem Menü Ansicht → Sprache
  sprache: cb => { ipcRenderer.on("pw-sprache", (_, s) => cb(s)); }
});
