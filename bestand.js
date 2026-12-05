/*
 * Warenbestand & Portfolio für den Radfinder
 * ------------------------------------------------------------
 * BEISPIELDATEN – bitte durch den echten Bestand ersetzen.
 *
 * Felder pro Rad:
 *   id          eindeutige Kennung (wird auch für Bilder genutzt)
 *   name        Modellname
 *   typ         "Trekking" | "Urban" | "Gravel" | "MTB"
 *               (steuert die Sitzposition / Formel für die Passung)
 *   form        "Diamant" | "Trapez" | "Tiefeinsteiger"
 *   schaltung   "Kettenschaltung" | "Nabenschaltung" | "Stufenlos" | "Singlespeed"
 *   ebike       true = E-Bike mit Motor (Feld weglassen oder false = ohne Motor)
 *   bild        Pfad oder URL zum Produktfoto ("" = Platzhalter-Grafik)
 *   lieferzeit  Text für bestellbare Räder, z. B. "ca. 3 Wochen"
 *   groessen    Liste der Rahmengrößen:
 *                 label     Größenbezeichnung ("M", "55" …)
 *                 artikelnr Artikelnummer aus der Warenwirtschaft – darüber
 *                           werden die Lagerzahlen live zugeordnet
 *                 rh     Rahmenhöhe / Sitzrohr in cm
 *                 ot     effektive (horizontale) Oberrohrlänge in mm
 *                 ueh    Überstandshöhe (Standover) in mm
 *                 lager  Stückzahl auf Lager (0 = nur bestellbar)
 *   komponenten Liste [Bezeichnung, Bauteil] – erscheint in der Detailansicht
 *
 * Mit Online-Shop als Lagerquelle (Datei → Lager-Verbindung) kommen ALLE Räder aus dem Shop:
 *   - Variantenartikel (Stevens): eine Grundnummer, die Rahmengrößen S/M/L/XL bzw. 46/52/56 cm sind Varianten
 *     (STV268023/6386 … /6389) → ein Rad mit mehreren Größen
 *   - Einzelartikel (Riese & Müller): jedes konfigurierte Rad hat eine eigene Nummer (RM263007) → eigenes Rad
 *   - nur eine Größe im Shop → „Einzelstück“, wird hervorgehoben
 * Diese Liste ist dann nur noch die Geometrie-Bibliothek. Ein Modell wird einem Shop-Rad zugeordnet über
 *   basis      Grundnummer im Shop, z. B. "STV268023" (passt auf alle Varianten und Farben dieser Nummer)
 *   erkennung  Liste von Namensteilen, z. B. ["Charger5", "E-Triton 7.8.1 Forma"] – alle Wörter eines
 *              Eintrags müssen im Shop-Namen vorkommen; damit gilt ein Eintrag für alle R&M-Konfigurationen
 * Die Größen werden über `label` zugeordnet ("M" = "M", "53" = "53 cm"). Ohne passendes Modell schätzt
 * das Programm Oberrohr und Überstandshöhe aus der Rahmengröße und kennzeichnet das in der Detailansicht.
 */
window.BESTAND = [
  {
    id: "stadtlaeufer-n7",
    name: "Stadtläufer N7",
    typ: "Urban", form: "Trapez", schaltung: "Nabenschaltung",
    bild: "", lieferzeit: "ca. 2 Wochen",
    groessen: [
      { label: "45", artikelnr: "STADTLAEUFER-N7-45", rh: 45, ot: 540, ueh: 690, lager: 1 },
      { label: "50", artikelnr: "STADTLAEUFER-N7-50", rh: 50, ot: 560, ueh: 730, lager: 2 },
      { label: "55", artikelnr: "STADTLAEUFER-N7-55", rh: 55, ot: 580, ueh: 770, lager: 0 },
      { label: "60", artikelnr: "STADTLAEUFER-N7-60", rh: 60, ot: 600, ueh: 810, lager: 1 }
    ],
    komponenten: [
      ["Rahmen", "Aluminium 6061, Trapez, integrierte Kabelführung"],
      ["Gabel", "Aluminium starr, Ösen für Lowrider"],
      ["Schaltung", "Shimano Nexus 7-Gang Nabe, Rücktritt"],
      ["Schalthebel", "Shimano Nexus Drehgriff"],
      ["Kurbel", "Aluminium, 38 Z., Kettenschutz"],
      ["Ritzel", "20 Z."],
      ["Kette", "KMC Z1eHX"],
      ["Bremsen", "Shimano BR-MT200 hydraulische Scheibenbremse vorn, Rücktritt hinten"],
      ["Felgen", "Ryde Andra 30, 28\""],
      ["Reifen", "Schwalbe Marathon 42-622, Reflexstreifen"],
      ["Lenker", "Aluminium Comfort, 640 mm, 30 mm Rise"],
      ["Vorbau", "Winkelverstellbar, 90 mm"],
      ["Sattel", "Selle Royal Freeway Fit"],
      ["Sattelstütze", "Aluminium gefedert, 27,2 mm"],
      ["Licht", "Nabendynamo Shimano DH-3D37, Busch+Müller IQ-XS / Toplight"],
      ["Gepäckträger", "Racktime Snapit 2.0, 25 kg"],
      ["Schutzbleche", "SKS Bluemels 53 mm"],
      ["Gewicht", "ca. 17,4 kg"]
    ]
  },
  {
    id: "stadtlaeufer-n7-wave",
    name: "Stadtläufer N7 Wave",
    typ: "Urban", form: "Tiefeinsteiger", schaltung: "Nabenschaltung",
    bild: "", lieferzeit: "ca. 2 Wochen",
    groessen: [
      { label: "45", artikelnr: "STADTLAEUFER-N7-WAVE-45", rh: 45, ot: 545, ueh: 420, lager: 2 },
      { label: "50", artikelnr: "STADTLAEUFER-N7-WAVE-50", rh: 50, ot: 565, ueh: 430, lager: 1 },
      { label: "55", artikelnr: "STADTLAEUFER-N7-WAVE-55", rh: 55, ot: 585, ueh: 440, lager: 0 }
    ],
    komponenten: [
      ["Rahmen", "Aluminium 6061, Tiefeinsteiger (Wave)"],
      ["Gabel", "SR Suntour NEX, 63 mm Federweg"],
      ["Schaltung", "Shimano Nexus 7-Gang Nabe, Freilauf"],
      ["Schalthebel", "Shimano Nexus Drehgriff"],
      ["Kurbel", "Aluminium, 38 Z., Kettenschutz"],
      ["Ritzel", "20 Z."],
      ["Kette", "KMC Z1eHX"],
      ["Bremsen", "Shimano BR-MT200 hydraulische Scheibenbremsen"],
      ["Felgen", "Ryde Andra 30, 28\""],
      ["Reifen", "Schwalbe Marathon 42-622"],
      ["Lenker", "Aluminium Comfort, 620 mm, 40 mm Rise"],
      ["Vorbau", "Winkelverstellbar, 80 mm"],
      ["Sattel", "Selle Royal Freeway Fit"],
      ["Sattelstütze", "Aluminium gefedert, 27,2 mm"],
      ["Licht", "Nabendynamo, Busch+Müller IQ-XS / Toplight"],
      ["Gepäckträger", "Racktime Snapit 2.0, 25 kg"],
      ["Schutzbleche", "SKS Bluemels 53 mm"],
      ["Gewicht", "ca. 18,6 kg"]
    ]
  },
  {
    id: "fernweh-30",
    name: "Fernweh 30",
    typ: "Trekking", form: "Diamant", schaltung: "Kettenschaltung",
    bild: "", lieferzeit: "ca. 3 Wochen",
    groessen: [
      { label: "50", artikelnr: "FERNWEH-30-50", rh: 50, ot: 560, ueh: 760, lager: 0 },
      { label: "55", artikelnr: "FERNWEH-30-55", rh: 55, ot: 580, ueh: 800, lager: 1 },
      { label: "60", artikelnr: "FERNWEH-30-60", rh: 60, ot: 605, ueh: 840, lager: 1 },
      { label: "65", artikelnr: "FERNWEH-30-65", rh: 65, ot: 625, ueh: 880, lager: 0 }
    ],
    komponenten: [
      ["Rahmen", "Aluminium 6061, Diamant, Ösen für Flaschenhalter"],
      ["Gabel", "SR Suntour NEX, 63 mm Federweg, Lockout"],
      ["Schaltwerk", "Shimano Deore RD-T6000, 30-Gang"],
      ["Umwerfer", "Shimano Deore FD-T6000"],
      ["Schalthebel", "Shimano Deore SL-T6000"],
      ["Kurbel", "Shimano FC-T521, 48/36/26 Z."],
      ["Kassette", "Shimano CS-HG500, 11–34 Z., 10-fach"],
      ["Kette", "KMC X10"],
      ["Bremsen", "Shimano BR-MT400 hydraulische Scheibenbremsen, 180/160 mm"],
      ["Naben", "Shimano Deore, vorn Nabendynamo DH-3D37"],
      ["Felgen", "Ryde Andra 30, 28\""],
      ["Reifen", "Schwalbe Marathon Plus 47-622"],
      ["Lenker", "Aluminium Trekking, 660 mm, 25 mm Rise"],
      ["Vorbau", "Aluminium, 90 mm, ±17°"],
      ["Sattel", "Selle Royal Lookin Moderate"],
      ["Sattelstütze", "Aluminium, 27,2 × 350 mm"],
      ["Licht", "Busch+Müller IQ-X / Toplight Line"],
      ["Gepäckträger", "Racktime Snapit 2.0, 25 kg"],
      ["Schutzbleche", "SKS Bluemels 53 mm"],
      ["Gewicht", "ca. 16,2 kg"]
    ]
  },
  {
    id: "fernweh-30-trapez",
    name: "Fernweh 30 Trapez",
    typ: "Trekking", form: "Trapez", schaltung: "Kettenschaltung",
    bild: "", lieferzeit: "ca. 3 Wochen",
    groessen: [
      { label: "45", artikelnr: "FERNWEH-30-TRAPEZ-45", rh: 45, ot: 550, ueh: 700, lager: 1 },
      { label: "50", artikelnr: "FERNWEH-30-TRAPEZ-50", rh: 50, ot: 570, ueh: 735, lager: 0 },
      { label: "55", artikelnr: "FERNWEH-30-TRAPEZ-55", rh: 55, ot: 590, ueh: 770, lager: 2 },
      { label: "60", artikelnr: "FERNWEH-30-TRAPEZ-60", rh: 60, ot: 610, ueh: 805, lager: 0 }
    ],
    komponenten: [
      ["Rahmen", "Aluminium 6061, Trapez"],
      ["Gabel", "SR Suntour NEX, 63 mm Federweg, Lockout"],
      ["Schaltwerk", "Shimano Deore RD-T6000, 30-Gang"],
      ["Umwerfer", "Shimano Deore FD-T6000"],
      ["Schalthebel", "Shimano Deore SL-T6000"],
      ["Kurbel", "Shimano FC-T521, 48/36/26 Z."],
      ["Kassette", "Shimano CS-HG500, 11–34 Z., 10-fach"],
      ["Kette", "KMC X10"],
      ["Bremsen", "Shimano BR-MT400 hydraulische Scheibenbremsen, 180/160 mm"],
      ["Naben", "Shimano Deore, vorn Nabendynamo DH-3D37"],
      ["Felgen", "Ryde Andra 30, 28\""],
      ["Reifen", "Schwalbe Marathon Plus 47-622"],
      ["Lenker", "Aluminium Trekking, 640 mm, 30 mm Rise"],
      ["Vorbau", "Winkelverstellbar, 90 mm"],
      ["Sattel", "Selle Royal Lookin Moderate"],
      ["Sattelstütze", "Aluminium gefedert, 27,2 mm"],
      ["Licht", "Busch+Müller IQ-X / Toplight Line"],
      ["Gepäckträger", "Racktime Snapit 2.0, 25 kg"],
      ["Schutzbleche", "SKS Bluemels 53 mm"],
      ["Gewicht", "ca. 16,5 kg"]
    ]
  },
  {
    id: "fernweh-r14",
    name: "Fernweh R14",
    typ: "Trekking", form: "Diamant", schaltung: "Nabenschaltung",
    bild: "", lieferzeit: "ca. 4 Wochen",
    groessen: [
      { label: "50", artikelnr: "FERNWEH-R14-50", rh: 50, ot: 565, ueh: 770, lager: 0 },
      { label: "55", artikelnr: "FERNWEH-R14-55", rh: 55, ot: 585, ueh: 810, lager: 0 },
      { label: "60", artikelnr: "FERNWEH-R14-60", rh: 60, ot: 610, ueh: 850, lager: 1 },
      { label: "65", artikelnr: "FERNWEH-R14-65", rh: 65, ot: 630, ueh: 890, lager: 0 }
    ],
    komponenten: [
      ["Rahmen", "Aluminium 7005, Diamant, offenes Ausfallende für Riemen"],
      ["Gabel", "Aluminium starr, Lowrider-Ösen"],
      ["Schaltung", "Rohloff Speedhub 500/14, 526 % Bandbreite"],
      ["Schalthebel", "Rohloff Drehgriff"],
      ["Kurbel", "Gates CDX, 50 Z. Riemenscheibe"],
      ["Ritzel", "Gates CDX, 22 Z."],
      ["Antrieb", "Gates Carbon Drive CDX Riemen"],
      ["Bremsen", "Magura MT5 hydraulische Scheibenbremsen, 180/180 mm"],
      ["Naben", "vorn SON 28 Nabendynamo"],
      ["Felgen", "Ryde Andra 40, 28\""],
      ["Reifen", "Schwalbe Marathon Mondial 50-622"],
      ["Lenker", "Ergotec Moon Bar, 640 mm"],
      ["Vorbau", "Aluminium, 90 mm, ±10°"],
      ["Sattel", "Brooks B17"],
      ["Sattelstütze", "Aluminium, 27,2 × 400 mm"],
      ["Licht", "SON Edelux II / Busch+Müller Toplight Line"],
      ["Gepäckträger", "Tubus Cargo Evo, 40 kg"],
      ["Schutzbleche", "SKS Longboard 55 mm"],
      ["Gewicht", "ca. 16,9 kg"]
    ]
  },
  {
    id: "fernweh-e5-wave",
    name: "Fernweh E5 Wave",
    typ: "Trekking", form: "Tiefeinsteiger", schaltung: "Stufenlos", ebike: true,
    bild: "", lieferzeit: "ca. 3 Wochen",
    groessen: [
      { label: "45", artikelnr: "FERNWEH-E5-WAVE-45", rh: 45, ot: 555, ueh: 450, lager: 0 },
      { label: "50", artikelnr: "FERNWEH-E5-WAVE-50", rh: 50, ot: 575, ueh: 460, lager: 1 },
      { label: "55", artikelnr: "FERNWEH-E5-WAVE-55", rh: 55, ot: 595, ueh: 470, lager: 1 }
    ],
    komponenten: [
      ["Rahmen", "Aluminium 6061, Tiefeinsteiger"],
      ["Motor", "Bosch Performance Line, 75 Nm"],
      ["Akku", "Bosch PowerTube 625 Wh, integriert"],
      ["Display", "Bosch Kiox 300"],
      ["Gabel", "SR Suntour Mobie A32, 63 mm Federweg"],
      ["Schaltung", "enviolo Trekking, stufenlose Nabe"],
      ["Schalthebel", "enviolo Drehgriff"],
      ["Kurbel", "Gates CDX, 55 Z."],
      ["Ritzel", "Gates CDX, 24 Z."],
      ["Antrieb", "Gates Carbon Drive CDX Riemen"],
      ["Bremsen", "Shimano BR-MT420 4-Kolben, 180/180 mm"],
      ["Naben", "vorn Shimano Nabendynamo DH-UR705"],
      ["Felgen", "Ryde Andra 40, 28\""],
      ["Reifen", "Schwalbe Energizer Plus 50-622"],
      ["Lenker", "Aluminium Comfort, 640 mm, 40 mm Rise"],
      ["Vorbau", "Winkelverstellbar, 80 mm"],
      ["Sattel", "Selle Royal Freeway Fit"],
      ["Sattelstütze", "by.schulz G.2 gefedert, 31,6 mm"],
      ["Licht", "Busch+Müller IQ-XS / Toplight Line"],
      ["Gepäckträger", "Racktime Snapit 2.0, 25 kg"],
      ["Schutzbleche", "SKS Bluemels 56 mm"],
      ["Gewicht", "ca. 19,2 kg"]
    ]
  },
  {
    id: "schotter-gr1",
    name: "Schotter GR1",
    typ: "Gravel", form: "Diamant", schaltung: "Kettenschaltung",
    bild: "", lieferzeit: "ca. 2 Wochen",
    groessen: [
      { label: "XS", artikelnr: "SCHOTTER-GR1-XS", rh: 48, ot: 520, ueh: 740, lager: 1 },
      { label: "S", artikelnr: "SCHOTTER-GR1-S",  rh: 51, ot: 535, ueh: 765, lager: 0 },
      { label: "M", artikelnr: "SCHOTTER-GR1-M",  rh: 54, ot: 550, ueh: 790, lager: 1 },
      { label: "L", artikelnr: "SCHOTTER-GR1-L",  rh: 56, ot: 565, ueh: 810, lager: 1 },
      { label: "XL", artikelnr: "SCHOTTER-GR1-XL", rh: 58, ot: 585, ueh: 830, lager: 0 }
    ],
    komponenten: [
      ["Rahmen", "Aluminium 6066, Gravel-Geometrie, 3 Flaschenhalter"],
      ["Gabel", "Carbon, Steckachse 12 × 100 mm, Gepäckösen"],
      ["Schaltwerk", "SRAM Apex XPLR, 12-fach"],
      ["Schalthebel", "SRAM Apex 1 hydraulisch"],
      ["Kurbel", "SRAM Apex, 40 Z."],
      ["Kassette", "SRAM XPLR XG-1251, 10–44 Z."],
      ["Kette", "SRAM Apex Flattop"],
      ["Bremsen", "SRAM Apex hydraulische Scheibenbremsen, 160/160 mm"],
      ["Laufräder", "DT Swiss G 1800, Tubeless Ready"],
      ["Reifen", "Schwalbe G-One RS 45-622"],
      ["Lenker", "Aluminium Flare, 12°, 420–460 mm je Größe"],
      ["Vorbau", "Aluminium, 70–100 mm je Größe"],
      ["Sattel", "Fizik Terra Argo"],
      ["Sattelstütze", "Aluminium, 27,2 mm"],
      ["Gewicht", "ca. 9,8 kg"]
    ]
  },
  {
    id: "kiesel-single",
    name: "Kiesel Single",
    typ: "Urban", form: "Diamant", schaltung: "Singlespeed",
    bild: "", lieferzeit: "ca. 2 Wochen",
    groessen: [
      { label: "50", artikelnr: "KIESEL-SINGLE-50", rh: 50, ot: 535, ueh: 760, lager: 0 },
      { label: "54", artikelnr: "KIESEL-SINGLE-54", rh: 54, ot: 555, ueh: 790, lager: 1 },
      { label: "58", artikelnr: "KIESEL-SINGLE-58", rh: 58, ot: 575, ueh: 820, lager: 1 },
      { label: "62", artikelnr: "KIESEL-SINGLE-62", rh: 62, ot: 595, ueh: 850, lager: 0 }
    ],
    komponenten: [
      ["Rahmen", "Stahl CrMo 4130, Diamant, Exzentertretlager"],
      ["Gabel", "Stahl CrMo starr"],
      ["Schaltung", "keine (Singlespeed, Freilauf)"],
      ["Kurbel", "Gates CDN, 50 Z."],
      ["Ritzel", "Gates CDN, 22 Z."],
      ["Antrieb", "Gates Carbon Drive CDN Riemen"],
      ["Bremsen", "Tektro HD-M275 hydraulische Scheibenbremsen"],
      ["Felgen", "Aluminium Doppelkammer, 28\""],
      ["Reifen", "Schwalbe Big Ben 50-622"],
      ["Lenker", "Aluminium Flatbar, 620 mm"],
      ["Vorbau", "Aluminium, 90 mm"],
      ["Sattel", "Velo Urban"],
      ["Sattelstütze", "Aluminium, 27,2 mm"],
      ["Gewicht", "ca. 11,3 kg"]
    ]
  },
  {
    id: "wurzelwerk-t2",
    name: "Wurzelwerk T2",
    typ: "MTB", form: "Diamant", schaltung: "Kettenschaltung",
    bild: "", lieferzeit: "ca. 3 Wochen",
    groessen: [
      { label: "S", artikelnr: "WURZELWERK-T2-S",  rh: 38, ot: 585, ueh: 720, lager: 0 },
      { label: "M", artikelnr: "WURZELWERK-T2-M",  rh: 42, ot: 610, ueh: 740, lager: 1 },
      { label: "L", artikelnr: "WURZELWERK-T2-L",  rh: 46, ot: 635, ueh: 760, lager: 1 },
      { label: "XL", artikelnr: "WURZELWERK-T2-XL", rh: 50, ot: 660, ueh: 780, lager: 0 }
    ],
    komponenten: [
      ["Rahmen", "Aluminium 6061, Hardtail, Trail-Geometrie, 29\""],
      ["Gabel", "RockShox Recon Silver RL, 120 mm"],
      ["Schaltwerk", "Shimano Deore RD-M6100, 12-fach"],
      ["Schalthebel", "Shimano Deore SL-M6100"],
      ["Kurbel", "Shimano Deore FC-M6100, 32 Z."],
      ["Kassette", "Shimano CS-M6100, 10–51 Z."],
      ["Kette", "Shimano CN-M6100"],
      ["Bremsen", "Shimano Deore BR-M6120 4-Kolben, 203/180 mm"],
      ["Laufräder", "Shimano MT500 Naben, WTB ST i30 Felgen"],
      ["Reifen", "Maxxis Dissector 2,4\" / Rekon 2,4\""],
      ["Lenker", "Aluminium, 780 mm, 20 mm Rise"],
      ["Vorbau", "Aluminium, 50 mm"],
      ["Sattel", "SDG Bel-Air"],
      ["Sattelstütze", "TranzX Dropper, 125–170 mm je Größe"],
      ["Gewicht", "ca. 14,1 kg"]
    ]
  },
  {
    id: "fernweh-e8",
    name: "Fernweh E8",
    typ: "Trekking", form: "Diamant", schaltung: "Nabenschaltung", ebike: true,
    bild: "", lieferzeit: "ca. 3 Wochen",
    groessen: [
      { label: "50", artikelnr: "FERNWEH-E8-50", rh: 50, ot: 570, ueh: 775, lager: 0 },
      { label: "55", artikelnr: "FERNWEH-E8-55", rh: 55, ot: 590, ueh: 815, lager: 1 },
      { label: "60", artikelnr: "FERNWEH-E8-60", rh: 60, ot: 610, ueh: 855, lager: 1 }
    ],
    komponenten: [
      ["Rahmen", "Aluminium 6061, Diamant, integrierter Akku"],
      ["Motor", "Bosch Performance Line, 75 Nm"],
      ["Akku", "Bosch PowerTube 625 Wh"],
      ["Display", "Bosch Kiox 300"],
      ["Gabel", "SR Suntour Mobie A32, 63 mm Federweg"],
      ["Schaltung", "Shimano Nexus 8-Gang Nabe, Freilauf"],
      ["Schalthebel", "Shimano Nexus Drehgriff"],
      ["Kettenblatt", "Bosch, 38 Z."],
      ["Ritzel", "22 Z."],
      ["Kette", "KMC e8 EPT"],
      ["Bremsen", "Shimano BR-MT420 4-Kolben, 203/180 mm"],
      ["Felgen", "Ryde Andra 40, 28\""],
      ["Reifen", "Schwalbe Energizer Plus Tour 50-622"],
      ["Lenker", "Aluminium Trekking, 660 mm"],
      ["Vorbau", "Winkelverstellbar, 90 mm"],
      ["Sattel", "Selle Royal Lookin Moderate"],
      ["Sattelstütze", "Aluminium, 31,6 mm"],
      ["Licht", "Supernova Mini 2 / Busch+Müller Toplight Line (Akkustrom)"],
      ["Gepäckträger", "Racktime Snapit 2.0, 25 kg"],
      ["Schutzbleche", "SKS Bluemels 56 mm"],
      ["Gewicht", "ca. 25,4 kg"]
    ]
  },
  {
    id: "wurzelwerk-e-t2",
    name: "Wurzelwerk E-T2",
    typ: "MTB", form: "Diamant", schaltung: "Kettenschaltung", ebike: true,
    bild: "", lieferzeit: "ca. 4 Wochen",
    groessen: [
      { label: "S", artikelnr: "WURZELWERK-E-T2-S",  rh: 40, ot: 590, ueh: 730, lager: 0 },
      { label: "M", artikelnr: "WURZELWERK-E-T2-M",  rh: 43, ot: 615, ueh: 750, lager: 1 },
      { label: "L", artikelnr: "WURZELWERK-E-T2-L",  rh: 47, ot: 640, ueh: 770, lager: 0 },
      { label: "XL", artikelnr: "WURZELWERK-E-T2-XL", rh: 51, ot: 665, ueh: 790, lager: 0 }
    ],
    komponenten: [
      ["Rahmen", "Aluminium 6061, E-Hardtail, 29\""],
      ["Motor", "Shimano EP801, 85 Nm"],
      ["Akku", "Shimano BT-E8036, 630 Wh"],
      ["Display", "Shimano SC-EN500"],
      ["Gabel", "RockShox 35 Silver, 130 mm"],
      ["Schaltwerk", "Shimano Deore RD-M6100, 12-fach"],
      ["Schalthebel", "Shimano Deore SL-M6100"],
      ["Kettenblatt", "Shimano, 34 Z."],
      ["Kassette", "Shimano CS-M6100, 10–51 Z."],
      ["Kette", "Shimano CN-M6100"],
      ["Bremsen", "Shimano Deore BR-M6120 4-Kolben, 203/203 mm"],
      ["Laufräder", "Shimano MT500 Naben, WTB ST i30 Felgen"],
      ["Reifen", "Maxxis Minion DHF 2,5\" / Dissector 2,4\""],
      ["Lenker", "Aluminium, 780 mm"],
      ["Vorbau", "Aluminium, 45 mm"],
      ["Sattel", "SDG Bel-Air"],
      ["Sattelstütze", "TranzX Dropper, 150 mm"],
      ["Gewicht", "ca. 23,8 kg"]
    ]
  },
  /* ---------- nur im Portfolio (aktuell nicht lagernd) ---------- */
  {
    id: "fernweh-30-tall",
    name: "Fernweh 30 Tall",
    typ: "Trekking", form: "Diamant", schaltung: "Kettenschaltung",
    bild: "", lieferzeit: "ca. 4 Wochen",
    groessen: [
      { label: "65", artikelnr: "FERNWEH-30-TALL-65", rh: 65, ot: 630, ueh: 885, lager: 0 },
      { label: "70", artikelnr: "FERNWEH-30-TALL-70", rh: 70, ot: 650, ueh: 925, lager: 0 },
      { label: "75", artikelnr: "FERNWEH-30-TALL-75", rh: 75, ot: 670, ueh: 965, lager: 0 }
    ],
    komponenten: [
      ["Rahmen", "Aluminium 6061, Diamant, verstärkte Rohrsätze bis 150 kg"],
      ["Gabel", "SR Suntour NEX, 63 mm Federweg, Lockout"],
      ["Schaltwerk", "Shimano Deore RD-T6000, 30-Gang"],
      ["Umwerfer", "Shimano Deore FD-T6000"],
      ["Schalthebel", "Shimano Deore SL-T6000"],
      ["Kurbel", "Shimano FC-T521, 48/36/26 Z., 180 mm"],
      ["Kassette", "Shimano CS-HG500, 11–34 Z., 10-fach"],
      ["Kette", "KMC X10"],
      ["Bremsen", "Shimano BR-MT420 4-Kolben, 203/180 mm"],
      ["Naben", "Shimano Deore, vorn Nabendynamo DH-3D37"],
      ["Felgen", "Ryde Andra 40, 28\", 36 Speichen"],
      ["Reifen", "Schwalbe Marathon Plus 50-622"],
      ["Lenker", "Aluminium Trekking, 680 mm"],
      ["Vorbau", "Aluminium, 100 mm, ±17°"],
      ["Sattel", "Selle Royal Lookin Moderate"],
      ["Sattelstütze", "Aluminium, 27,2 × 400 mm"],
      ["Licht", "Busch+Müller IQ-X / Toplight Line"],
      ["Gepäckträger", "Tubus Cargo Evo, 40 kg"],
      ["Schutzbleche", "SKS Bluemels 56 mm"],
      ["Gewicht", "ca. 17,3 kg"]
    ]
  },
  {
    id: "stadtlaeufer-kompakt",
    name: "Stadtläufer Kompakt",
    typ: "Urban", form: "Tiefeinsteiger", schaltung: "Nabenschaltung",
    bild: "", lieferzeit: "ca. 3 Wochen",
    groessen: [
      { label: "41", artikelnr: "STADTLAEUFER-KOMPAKT-41", rh: 41, ot: 520, ueh: 390, lager: 0 },
      { label: "45", artikelnr: "STADTLAEUFER-KOMPAKT-45", rh: 45, ot: 535, ueh: 400, lager: 0 }
    ],
    komponenten: [
      ["Rahmen", "Aluminium 6061, Tiefeinsteiger, 26\""],
      ["Gabel", "Aluminium starr"],
      ["Schaltung", "Shimano Nexus 7-Gang Nabe, Rücktritt"],
      ["Schalthebel", "Shimano Nexus Drehgriff"],
      ["Kurbel", "Aluminium, 36 Z., 160 mm, Kettenschutz"],
      ["Ritzel", "20 Z."],
      ["Kette", "KMC Z1eHX"],
      ["Bremsen", "Shimano BR-MT200 hydraulisch vorn, Rücktritt hinten"],
      ["Felgen", "Ryde Andra 30, 26\""],
      ["Reifen", "Schwalbe Marathon 47-559"],
      ["Lenker", "Aluminium Comfort, 600 mm, 50 mm Rise"],
      ["Vorbau", "Winkelverstellbar, 70 mm"],
      ["Sattel", "Selle Royal Freeway Fit"],
      ["Sattelstütze", "Aluminium gefedert, 27,2 mm"],
      ["Licht", "Nabendynamo, Busch+Müller IQ-XS / Toplight"],
      ["Gepäckträger", "Racktime Snapit 2.0, 25 kg"],
      ["Schutzbleche", "SKS Bluemels 53 mm"],
      ["Gewicht", "ca. 16,8 kg"]
    ]
  },
  {
    id: "schotter-gr2",
    name: "Schotter GR2",
    typ: "Gravel", form: "Diamant", schaltung: "Kettenschaltung",
    bild: "", lieferzeit: "ca. 3 Wochen",
    groessen: [
      { label: "S", artikelnr: "SCHOTTER-GR2-S",  rh: 51, ot: 535, ueh: 765, lager: 0 },
      { label: "M", artikelnr: "SCHOTTER-GR2-M",  rh: 54, ot: 552, ueh: 790, lager: 0 },
      { label: "L", artikelnr: "SCHOTTER-GR2-L",  rh: 56, ot: 568, ueh: 812, lager: 0 },
      { label: "XL", artikelnr: "SCHOTTER-GR2-XL", rh: 58, ot: 588, ueh: 832, lager: 0 }
    ],
    komponenten: [
      ["Rahmen", "Carbon, Gravel-Geometrie, Rahmentaschen-Ösen"],
      ["Gabel", "Carbon, Steckachse 12 × 100 mm"],
      ["Schaltwerk", "Shimano GRX RD-RX822, 12-fach"],
      ["Schalthebel", "Shimano GRX ST-RX820 hydraulisch"],
      ["Kurbel", "Shimano GRX FC-RX820, 40 Z."],
      ["Kassette", "Shimano CS-M8100, 10–51 Z."],
      ["Kette", "Shimano CN-M8100"],
      ["Bremsen", "Shimano GRX BR-RX820, 160/160 mm"],
      ["Laufräder", "DT Swiss GR 1600 Spline, Tubeless Ready"],
      ["Reifen", "Schwalbe G-One R 45-622"],
      ["Lenker", "Aluminium Flare, 16°"],
      ["Vorbau", "Aluminium, 70–100 mm je Größe"],
      ["Sattel", "Fizik Terra Argo X5"],
      ["Sattelstütze", "Carbon, 27,2 mm"],
      ["Gewicht", "ca. 8,9 kg"]
    ]
  },
  {
    id: "fernweh-r14-trapez",
    name: "Fernweh R14 Trapez",
    typ: "Trekking", form: "Trapez", schaltung: "Nabenschaltung",
    bild: "", lieferzeit: "ca. 4 Wochen",
    groessen: [
      { label: "45", artikelnr: "FERNWEH-R14-TRAPEZ-45", rh: 45, ot: 555, ueh: 705, lager: 0 },
      { label: "50", artikelnr: "FERNWEH-R14-TRAPEZ-50", rh: 50, ot: 575, ueh: 740, lager: 0 },
      { label: "55", artikelnr: "FERNWEH-R14-TRAPEZ-55", rh: 55, ot: 595, ueh: 775, lager: 0 }
    ],
    komponenten: [
      ["Rahmen", "Aluminium 7005, Trapez, offenes Ausfallende für Riemen"],
      ["Gabel", "Aluminium starr, Lowrider-Ösen"],
      ["Schaltung", "Rohloff Speedhub 500/14"],
      ["Schalthebel", "Rohloff Drehgriff"],
      ["Kurbel", "Gates CDX, 50 Z."],
      ["Ritzel", "Gates CDX, 22 Z."],
      ["Antrieb", "Gates Carbon Drive CDX Riemen"],
      ["Bremsen", "Magura MT5, 180/180 mm"],
      ["Naben", "vorn SON 28 Nabendynamo"],
      ["Felgen", "Ryde Andra 40, 28\""],
      ["Reifen", "Schwalbe Marathon Mondial 50-622"],
      ["Lenker", "Ergotec Moon Bar, 620 mm"],
      ["Vorbau", "Winkelverstellbar, 90 mm"],
      ["Sattel", "Brooks B17 S"],
      ["Sattelstütze", "Aluminium, 27,2 × 350 mm"],
      ["Licht", "SON Edelux II / Busch+Müller Toplight Line"],
      ["Gepäckträger", "Tubus Cargo Evo, 40 kg"],
      ["Schutzbleche", "SKS Longboard 55 mm"],
      ["Gewicht", "ca. 17,1 kg"]
    ]
  },
  {
    id: "pendler-e",
    name: "Pendler E",
    typ: "Urban", form: "Diamant", schaltung: "Stufenlos", ebike: true,
    bild: "", lieferzeit: "ca. 3 Wochen",
    groessen: [
      { label: "50", artikelnr: "PENDLER-E-50", rh: 50, ot: 560, ueh: 770, lager: 0 },
      { label: "55", artikelnr: "PENDLER-E-55", rh: 55, ot: 580, ueh: 810, lager: 0 },
      { label: "60", artikelnr: "PENDLER-E-60", rh: 60, ot: 600, ueh: 850, lager: 0 }
    ],
    komponenten: [
      ["Rahmen", "Aluminium 6061, Diamant"],
      ["Motor", "Bosch Active Line Plus, 50 Nm"],
      ["Akku", "Bosch PowerTube 500 Wh, integriert"],
      ["Display", "Bosch Purion 200"],
      ["Gabel", "Aluminium starr"],
      ["Schaltung", "enviolo City, stufenlose Nabe"],
      ["Schalthebel", "enviolo Drehgriff"],
      ["Kurbel", "Gates CDX, 50 Z."],
      ["Ritzel", "Gates CDX, 24 Z."],
      ["Antrieb", "Gates Carbon Drive CDX Riemen"],
      ["Bremsen", "Shimano BR-MT201 hydraulisch, 180/160 mm"],
      ["Felgen", "Ryde Andra 30, 28\""],
      ["Reifen", "Schwalbe Marathon E-Plus 47-622"],
      ["Lenker", "Aluminium Comfort, 640 mm"],
      ["Vorbau", "Aluminium, 90 mm"],
      ["Sattel", "Selle Royal Lookin Moderate"],
      ["Sattelstütze", "Aluminium, 27,2 mm"],
      ["Licht", "Nabendynamo, Busch+Müller IQ-XS / Toplight"],
      ["Gepäckträger", "Racktime Snapit 2.0, 25 kg"],
      ["Schutzbleche", "SKS Bluemels 53 mm"],
      ["Gewicht", "ca. 15,9 kg"]
    ]
  }
];

/*
 * Geometrie-Bibliothek für Räder aus dem Online-Shop
 * ------------------------------------------------------------
 * Ein Eintrag pro Rahmen (nicht pro Farbe oder Ausstattung). Die Größen-Labels sind die
 * Herstellerbezeichnungen, so wie sie auch im Shop stehen (R1–R5, S–XL, 46 cm …).
 *   erkennung  Namensteile – alle Wörter eines Eintrags müssen im Shop-Namen vorkommen
 *   basis      alternativ: Grundnummer im Shop, z. B. "STV268023"
 *   typ, form, schaltung, ebike  überschreiben die automatische Erkennung aus dem Namen (optional)
 *   groessen   label, rh = Sitzrohr Tretlagermitte bis Oberkante in cm (Stevens: A2),
 *              ot = Oberrohr horizontal in mm (Stevens: C), ueh = Überstandshöhe in mm (Stevens: O),
 *              reach, stack in mm (Stevens: R, S) – wenn vorhanden, rechnet die Passung damit statt mit dem Oberrohr
 *   quelle     woher die Werte stammen
 */
window.GEOMETRIE = [
  {
    name: "Stevens E-Inception AM 6.8.1",
    erkennung: ["E-Inception AM 6.8.1"],
    typ: "MTB", form: "Diamant", ebike: true,
    quelle: "stevensbikes.de, Geometrietabelle E-Inception AM 6.8.1",
    groessen: [
      { label: "R1", rh: 38.5, ot: 575.5, ueh: 747.2, reach: 440, stack: 627.6 },
      { label: "R2", rh: 42,   ot: 590.5, ueh: 747.1, reach: 455, stack: 627.6 },
      { label: "R3", rh: 43.5, ot: 612.8, ueh: 752.2, reach: 475, stack: 636.6 },
      { label: "R4", rh: 45.5, ot: 635.1, ueh: 762.2, reach: 495, stack: 645.6 },
      { label: "R5", rh: 47.5, ot: 663.6, ueh: 760.9, reach: 520, stack: 659.1 }
    ]
  }
];
