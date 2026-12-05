#!/usr/bin/env node
/*
 * Macht aus dem normalen Programm das Testprogramm „PedalwErgonomie Beta“ (nur für den Build, ändert package.json).
 * Aufruf im Build: node tools/beta-vorbereiten.js <laufende Nummer>
 *
 * Unterschiede zum normalen Programm:
 *   - eigener Name, eigene App-ID, eigener Installationsordner und eigene Verknüpfung → läuft neben dem normalen Programm
 *   - Version <version>-beta.<nummer>, z. B. 1.4.0-beta.7
 *   - Updates nur aus dem Release „beta“ (Vorabversion), nie aus den normalen Releases – und umgekehrt
 */
"use strict";
const fs = require("node:fs");
const path = require("node:path");

const datei = path.join(__dirname, "..", "package.json");
const pkg = JSON.parse(fs.readFileSync(datei, "utf8"));
const nummer = String(process.argv[2] || "").trim() || String(Math.floor(Date.now() / 1000));
const NAME = "PedalwErgonomie Beta";
const { owner, repo } = pkg.build.publish[0];

pkg.version = `${pkg.version.replace(/-.*$/, "")}-beta.${nummer}`;
pkg.productName = NAME;
pkg.kanal = "beta";
Object.assign(pkg.build, {
  appId: pkg.build.appId + ".beta",
  productName: NAME,
  detectUpdateChannel: false,   // Update-Datei heißt auch im Beta-Release latest.yml
  publish: [{ provider: "generic", url: `https://github.com/${owner}/${repo}/releases/download/beta` }]
});
pkg.build.nsis = { ...pkg.build.nsis, shortcutName: NAME, artifactName: "PedalwErgonomie-Beta-Setup-${version}.exe" };
pkg.build.portable = { ...pkg.build.portable, artifactName: "PedalwErgonomie-Beta-${version}-portable.exe" };

fs.writeFileSync(datei, JSON.stringify(pkg, null, 2) + "\n");
console.log(`Beta-Build vorbereitet: ${NAME} ${pkg.version}`);
