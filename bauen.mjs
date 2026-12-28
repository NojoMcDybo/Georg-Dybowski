// Baut aus inhalte/*.json die fertige Website in dist/. Keine Abhängigkeiten, nur Node.
//   node bauen.mjs             einmal bauen
//   node bauen.mjs --vorschau  bauen, auf Port 4180 zeigen und bei Änderungen neu bauen
// SEITEN_ADRESSE=https://dybomusic.de setzt die echte Adresse. Ohne sie bleibt die Seite
// für Suchmaschinen gesperrt, damit keine Testfassung in Google landet.
// SEITEN_PFAD=Georg-Dybowski, falls die Website in einem Unterordner liegt (GitHub Pages).
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { seiten } from "./vorlagen/seiten.mjs";
import { darfOnline, fehlend, geladen, liste } from "./vorlagen/hilfen.mjs";
import { fehltZumBestellen } from "./vorlagen/recht.mjs";
import { veroeffentlichungen, videos } from "./vorlagen/neueste.mjs";

const WURZEL = path.dirname(fileURLToPath(import.meta.url));
const ZIEL = path.join(WURZEL, "dist");
const ADRESSE = (process.env.SEITEN_ADRESSE || "").replace(/\/+$/, "");
const PROBE = process.argv.includes("--probe"); // von der Vorschau: Übungsfassung der Bearbeitungsseite mitbauen

function lesen() {
  const inhalte = {};
  for (const datei of fs.readdirSync(path.join(WURZEL, "inhalte"))) {
    if (!datei.endsWith(".json")) continue;
    try {
      inhalte[datei.slice(0, -5)] = JSON.parse(fs.readFileSync(path.join(WURZEL, "inhalte", datei), "utf8"));
    } catch (fehler) {
      throw new Error(`inhalte/${datei} ist beschädigt: ${fehler.message}`);
    }
  }
  return inhalte;
}

const kurzhash = (text) => createHash("sha256").update(text).digest("hex").slice(0, 10);

// Alle Dateien eines Ordners aus quelle/ aneinanderhängen. Der Name enthält eine Prüfsumme,
// damit Browser die Datei lange behalten dürfen und nach einer Änderung trotzdem die neue holen.
function buendeln(art) {
  const ordner = path.join(WURZEL, "quelle", art);
  let text = fs.readdirSync(ordner).filter((d) => d.endsWith(`.${art}`)).sort().map((d) => fs.readFileSync(path.join(ordner, d), "utf8")).join("\n");
  text = art === "js" ? `(() => {\n"use strict";\n${text}\n})();\n` : text.replaceAll("url(/", `url(/${(process.env.SEITEN_PFAD || "").replace(/^\/+|\/+$/g, "")}/`.replace("//", "/"));
  return [`fest/website.${kurzhash(text)}.${art}`, text];
}

const dateien = (ordner) => (fs.existsSync(ordner) ? fs.readdirSync(ordner, { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).map((d) => path.relative(ordner, path.join(d.parentPath, d.name)).replaceAll("\\", "/")) : []);

// Schreibt nur, was sich geändert hat, und räumt weg, was nicht mehr dazugehört
function ablegen(erzeugt, ordner, auslassen = () => false) {
  const soll = new Set();
  for (const [ziel, quelle] of ordner)
    for (const d of dateien(quelle)) {
      if (auslassen(path.posix.join(ziel, d))) continue;
      const von = path.join(quelle, d), rel = path.posix.join(ziel, d), nach = path.join(ZIEL, rel), a = fs.statSync(von), b = fs.statSync(nach, { throwIfNoEntry: false });
      soll.add(rel);
      if (b && b.size === a.size && Math.abs(b.mtimeMs - a.mtimeMs) < 2000) continue;
      fs.mkdirSync(path.dirname(nach), { recursive: true });
      fs.copyFileSync(von, nach);
      fs.utimesSync(nach, a.atime, a.mtime);
    }
  for (const [rel, inhalt] of Object.entries(erzeugt)) {
    const nach = path.join(ZIEL, rel);
    soll.add(rel);
    fs.mkdirSync(path.dirname(nach), { recursive: true });
    fs.writeFileSync(nach, inhalt);
  }
  for (const rel of dateien(ZIEL)) if (!soll.has(rel)) fs.rmSync(path.join(ZIEL, rel), { force: true });
}

async function bauen() {
  const beginn = Date.now(), inhalte = lesen();
  // Ohne diese Angaben wäre das Impressum unvollständig. Dann bricht der Bau ab, und die bisherige Website bleibt online.
  // Eine E-Mail-Adresse allein genügt nicht (§ 5 Abs. 1 Nr. 2 DDG, EuGH C-298/07). Beim Ausprobieren reicht ein Hinweis.
  const leer = [["Name", "name"], ["Straße und Hausnummer", "strasse"], ["Postleitzahl und Ort", "ort"], ["E-Mail-Adresse", "email"], ["Telefonnummer", "telefon"]].filter(([, feld]) => !String(inhalte.kontakt?.[feld] ?? "").trim());
  if (leer.length) {
    const satz = `Für das Impressum fehlt: ${leer.map(([name]) => name).join(", ")}. Bitte unter „Kontakt und Links“ eintragen.`;
    if (process.env.NETLIFY || ADRESSE || (process.env.CI && !PROBE) || leer.some(([, feld]) => feld !== "telefon")) throw new Error(satz);
    console.warn(satz);
  }
  const [css, cssText] = buendeln("css"), [js, jsText] = buendeln("js");
  const vorher = liste(inhalte.veroeffentlichungen).length;
  [inhalte.veroeffentlichungen] = await Promise.all([veroeffentlichungen(inhalte), videos(inhalte.musik?.kanaele, inhalte.musik?.gardengates_videos)]);
  // Zu hören ist nur, was bei der CD eingeschaltet ist, und nur, solange der Schalter für alle Hörproben an ist.
  // Aus heißt, dass auch die Tondateien nicht mehr veröffentlicht werden.
  const cds = liste(inhalte.cds.cds);
  for (const c of cds) if (inhalte.cds.hoerproben_zeigen === false || c.hoerproben_an !== true) c.hoerproben = [];
  console.log(`Hörproben: ${cds.filter((c) => liste(c.hoerproben).length).length} von ${cds.length} CDs sind auf der Website zu hören.`);
  const erzeugt = { ...seiten(inhalte, { adresse: ADRESSE, netlify: !!process.env.NETLIFY, css, js }), [css]: cssText, [js]: jsText };
  for (const [p, bytes] of geladen) erzeugt[p.slice(1)] = bytes;
  const ordner = [["", path.join(WURZEL, "statisch")]];

  // Daran erkennt die Bearbeitungsseite, dass eine Veröffentlichung angekommen ist (stand.js)
  erzeugt["bearbeiten/stand.json"] = JSON.stringify({ zeit: beginn });
  // Auf Netlify arbeitet die Bearbeitungsseite mit dem Zweig, der dort gebaut wird
  if (process.env.NETLIFY && process.env.BRANCH)
    erzeugt["bearbeiten/config.yml"] = fs.readFileSync(path.join(WURZEL, "statisch/bearbeiten/config.yml"), "utf8").replace(/^  branch: .*$/m, () => `  branch: ${JSON.stringify(process.env.BRANCH)}`);
  // Netlifys Schild im Gratis-Tarif braucht ein eingebettetes Skript (vorlagen/rahmen.mjs)
  if (process.env.NETLIFY)
    erzeugt["bearbeiten/index.html"] = fs.readFileSync(path.join(WURZEL, "statisch/bearbeiten/index.html"), "utf8").replace("script-src 'self'", "script-src 'self' 'unsafe-inline'");
  if (PROBE) uebungsfassung(erzeugt, ordner);
  // Fotos und Aufnahmen gehen nur online, wenn sie auf einer Seite vorkommen. Nimmt Georg etwas aus den Formularen, ist auch die Datei weg.
  const seitentext = [...Object.values(erzeugt).filter((t) => typeof t === "string"), fs.readFileSync(path.join(WURZEL, "statisch/bearbeiten/index.html"), "utf8")].join("\n");
  let unbenutzt = 0;
  ablegen(erzeugt, ordner, (d) => {
    if (!/^(bilder|klein|ton)\//.test(d)) return false;
    if (!darfOnline(d)) console.warn(`Achtung, kein Foto und keine Tondatei, wird nicht veröffentlicht: ${d}`);
    else if (seitentext.includes(d) || seitentext.includes(encodeURI(d))) return false;
    else unbenutzt++;
    return true;
  });
  if (unbenutzt) console.log(`${unbenutzt} Bilder und Tondateien kommen auf keiner Seite vor und bleiben offline.`);
  for (const f of fehlend) console.warn(`Achtung, Datei fehlt und wird ausgelassen: ${f}`);
  const offen = fehltZumBestellen(inhalte.kontakt, inhalte.cds);
  if (offen.length) console.log(`CD-Bestellung noch gesperrt, es fehlt: ${offen.join(", ")}`);
  console.log(`Fertig: ${Object.keys(erzeugt).length} Seiten und Dateien erzeugt, ${inhalte.veroeffentlichungen.length} Veröffentlichungen (${vorher} fest eingetragen).`);
}

// Übungsfassung der Bearbeitungsseite: gleiche Formulare, aber Änderungen bleiben nur im eigenen Browser.
function uebungsfassung(erzeugt, ordner) {
  const teile = ["inhalte", "statisch/bilder", "statisch/ton"];
  for (const t of teile) ordner.push([`ausprobieren/${t}`, path.join(WURZEL, t)]);
  const lies = (n) => fs.readFileSync(path.join(WURZEL, "statisch/bearbeiten", n), "utf8");
  erzeugt["ausprobieren/manifest.json"] = JSON.stringify({ files: teile.flatMap((t) => dateien(path.join(WURZEL, t)).map((d) => `${t}/${d}`)) });
  erzeugt["ausprobieren/config.yml"] = lies("config.yml").replace(/^backend:\n(?: .*\n)+/m, "backend:\n  name: test-repo\n");
  // Haben sich die Inhalte geändert, fängt die Übung von vorn an, sonst zeigte sie den Stand vom ersten Besuch
  const stand = kurzhash(dateien(path.join(WURZEL, "inhalte")).map((d) => fs.readFileSync(path.join(WURZEL, "inhalte", d), "utf8")).join("") + lies("config.yml"));
  erzeugt["ausprobieren/laden.js"] = `if (localStorage.uebungsstand !== "${stand}") {
  await (await navigator.storage.getDirectory()).removeEntry("sveltia-cms-test", { recursive: true }).catch(() => {});
  await new Promise((fertig) => { const l = indexedDB.deleteDatabase("test-repo:sveltia-cms-test"); l.onsuccess = l.onerror = l.onblocked = fertig; });
  localStorage.uebungsstand = "${stand}";
}
await import("../bearbeiten/cms/start.js");
`;
  for (const n of ["leiste.js", "leiste.css", "stand.js"]) erzeugt[`ausprobieren/${n}`] = lies(n);
  erzeugt["ausprobieren/index.html"] = lies("index.html").replace("</head>", '<link rel="cms-seed-url" href="manifest.json">\n</head>').replace("cms/start.js", "laden.js");
}

const TYPEN = { ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".yml": "text/yaml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".mp3": "audio/mpeg", ".ics": "text/calendar; charset=utf-8", ".wasm": "application/wasm" };

function vorschau(port = 4180) {
  http.createServer((anfrage, antwort) => {
    let ziel = path.join(ZIEL, decodeURIComponent(new URL(anfrage.url, "http://x").pathname));
    if (!ziel.startsWith(ZIEL)) return antwort.writeHead(403).end();
    if (fs.statSync(ziel, { throwIfNoEntry: false })?.isDirectory()) ziel = path.join(ziel, "index.html");
    let status = 200;
    if (!fs.existsSync(ziel)) { status = 404; ziel = path.join(ZIEL, "404.html"); }
    if (!fs.existsSync(ziel)) return antwort.writeHead(503, { "Retry-After": "1" }).end("Wird gerade gebaut"); // beim allerersten Bau
    const groesse = fs.statSync(ziel).size, kopf = { "Content-Type": TYPEN[path.extname(ziel)] || "application/octet-stream", "Cache-Control": "no-store", "Accept-Ranges": "bytes" };
    const teil = status === 200 && /^bytes=(\d*)-(\d*)$/.exec(anfrage.headers.range || "");
    if (teil) {
      const von = teil[1] ? +teil[1] : groesse - +teil[2], bis = teil[1] && teil[2] ? Math.min(+teil[2], groesse - 1) : groesse - 1;
      antwort.writeHead(206, { ...kopf, "Content-Range": `bytes ${von}-${bis}/${groesse}`, "Content-Length": bis - von + 1 });
      return fs.createReadStream(ziel, { start: von, end: bis }).pipe(antwort);
    }
    antwort.writeHead(status, { ...kopf, "Content-Length": groesse });
    fs.createReadStream(ziel).pipe(antwort);
  }).listen(port, "127.0.0.1", () => console.log(`Vorschau: http://localhost:${port}`));
  // Jede Änderung baut in einem frischen Prozess, damit auch geänderte Vorlagen greifen
  let warten, laeuft = false, nochmal = false;
  const neu = () => {
    if (laeuft) { nochmal = true; return; }
    laeuft = true;
    spawn(process.execPath, [fileURLToPath(import.meta.url), "--probe"], { stdio: "inherit" }).on("exit", () => { laeuft = false; if (nochmal) { nochmal = false; neu(); } });
  };
  for (const ordner of ["inhalte", "statisch", "quelle", "vorlagen"])
    fs.watch(path.join(WURZEL, ordner), { recursive: true }, () => { clearTimeout(warten); warten = setTimeout(neu, 250); });
  neu();
}

if (process.argv.includes("--vorschau")) vorschau(+process.env.PORT || 4180);
else bauen().catch((fehler) => { console.error("Fehler:", fehler.message); process.exit(1); });
