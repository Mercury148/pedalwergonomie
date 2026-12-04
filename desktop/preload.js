// Stellt der Seite die Daten aus dem Datenordner bereit (nur lesend)
const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("pwDesktop", ipcRenderer.sendSync("pw-daten"));
