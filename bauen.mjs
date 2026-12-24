// Baut aus inhalte/*.json die fertige Website in dist/.
//   node bauen.mjs             einmal bauen
//   node bauen.mjs --vorschau  bauen, auf Port 4180 zeigen und bei Änderungen neu bauen
// SEITEN_ADRESSE=https://dybomusic.de setzt die echte Adresse. Ohne sie bleibt die Seite
// für Suchmaschinen gesperrt, damit keine Testfassung in Google landet.
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";
import { seiten } from "./vorlagen.mjs";

const WURZEL = path.dirname(fileURLToPath(import.meta.url));
const ZIEL = path.join(WURZEL, "dist");
const ADRESSE = (process.env.SEITEN_ADRESSE || "").replace(/\/+$/, "");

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

function bildPruefen(wert, fundort) {
  if (Array.isArray(wert)) return wert.forEach((w, i) => bildPruefen(w, `${fundort} ${i + 1}`));
  if (wert && typeof wert === "object") return Object.entries(wert).forEach(([k, w]) => bildPruefen(w, `${fundort} › ${k}`));
  if (typeof wert === "string" && wert.startsWith("/bilder/") && !fs.existsSync(path.join(WURZEL, "statisch", wert)))
    throw new Error(`Bild fehlt: ${wert} (${fundort})`);
}

export function bauen() {
  const inhalte = lesen();
  bildPruefen(inhalte, "Inhalte");
  const fertig = seiten(inhalte, { adresse: ADRESSE, netlify: !!process.env.NETLIFY }); // erst alles erzeugen, dann das alte Ergebnis ersetzen
  fs.rmSync(ZIEL, { recursive: true, force: true });
  fs.cpSync(path.join(WURZEL, "statisch"), ZIEL, { recursive: true });
  for (const [datei, html] of Object.entries(fertig)) {
    const ziel = path.join(ZIEL, datei);
    fs.mkdirSync(path.dirname(ziel), { recursive: true });
    fs.writeFileSync(ziel, html);
  }
  if (process.env.NETLIFY && process.env.BRANCH) {
    const datei = path.join(ZIEL, "bearbeiten/config.yml");
    fs.writeFileSync(datei, fs.readFileSync(datei, "utf8").replace(/^  branch: .*$/m, () => `  branch: ${JSON.stringify(process.env.BRANCH)}`));
  }
  if (process.argv.includes("--vorschau")) probierseite();
  console.log(`Fertig: ${Object.keys(fertig).length} Dateien in dist/`);
}

// Übungsfassung der Bearbeitungsseite: gleiche Formulare, aber Änderungen bleiben nur im eigenen Browser.
function probierseite() {
  const ziel = path.join(ZIEL, "ausprobieren");
  const dateien = [];
  for (const ordner of ["inhalte", "statisch/bilder"]) {
    fs.cpSync(path.join(WURZEL, ordner), path.join(ziel, ordner), { recursive: true });
    for (const d of fs.readdirSync(path.join(WURZEL, ordner), { recursive: true, withFileTypes: true }))
      if (d.isFile()) dateien.push(path.relative(WURZEL, path.join(d.parentPath, d.name)).replaceAll("\\", "/"));
  }
  fs.writeFileSync(path.join(ziel, "manifest.json"), JSON.stringify({ files: dateien }));
  const lies = (n) => fs.readFileSync(path.join(WURZEL, "statisch/bearbeiten", n), "utf8");
  fs.writeFileSync(path.join(ziel, "config.yml"), lies("config.yml").replace(/^backend:\n(?: .*\n)+/m, "backend:\n  name: test-repo\n"));
  fs.writeFileSync(path.join(ziel, "index.html"), lies("index.html").replace("</head>", '<link rel="cms-seed-url" href="manifest.json">\n</head>').replace('src="cms/', 'src="../bearbeiten/cms/'));
}

const TYPEN = { ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".yml": "text/yaml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain" };

function vorschau(port = 4180) {
  http.createServer((anfrage, antwort) => {
    let ziel = path.join(ZIEL, decodeURIComponent(new URL(anfrage.url, "http://x").pathname));
    if (!ziel.startsWith(ZIEL)) return antwort.writeHead(403).end();
    if (fs.existsSync(ziel) && fs.statSync(ziel).isDirectory()) ziel = path.join(ziel, "index.html");
    let status = 200;
    if (!fs.existsSync(ziel)) { status = 404; ziel = path.join(ZIEL, "404.html"); }
    antwort.writeHead(status, { "Content-Type": TYPEN[path.extname(ziel)] || "application/octet-stream", "Cache-Control": "no-store" });
    fs.createReadStream(ziel).pipe(antwort);
  }).listen(port, "127.0.0.1", () => console.log(`Vorschau: http://localhost:${port}`));
  let warten;
  for (const ordner of ["inhalte", "statisch"])
    fs.watch(path.join(WURZEL, ordner), { recursive: true }, () => {
      clearTimeout(warten);
      warten = setTimeout(() => { try { bauen(); } catch (f) { console.error("Fehler:", f.message); } }, 300);
    });
}

try {
  bauen();
} catch (fehler) {
  console.error("Fehler:", fehler.message);
  process.exit(1);
}
if (process.argv.includes("--vorschau")) vorschau();
