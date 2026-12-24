// Baut die Bearbeitungsseite (Sveltia CMS) so, dass sie ohne fremde Server auskommt.
// Neu bauen, zum Beispiel für eine neue Fassung: in diesem Ordner "npm ci --ignore-scripts" und "npm run build".
// Das Ergebnis landet in statisch/bearbeiten/cms und wird mit eingecheckt, die Website selbst braucht nichts davon.
import { defineConfig } from "vite";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

const HIER = dirname(fileURLToPath(import.meta.url)), LEER = join(HIER, "leer.js");
const BEHALTEN = /^(de|de-at|de-ch|en|en-gb|esm)$/; // esm ist das Datumsprogramm selbst

// Weggelassen wird, was diese Website nicht braucht: andere Sprachen, Landkarten, PDF-Vorschau, Farben für Programmcode, SVG-Verkleinerung
function weglassen(id, von) {
  if (/^(@shikijs\/|leaflet|terra-draw|pdfjs-dist|svgo)/.test(id)) return LEER;
  if (/\/locales\/[\w-]+\.json$/.test(id)) return /\/(de|en-US)\.json$/.test(id) ? null : LEER;
  const teil = /^\.\/([a-z]{1,3}(?:-[a-z]+)?)-[\w-]{8}\.js$/.exec(id);
  if (!teil || !von || BEHALTEN.test(teil[1])) return null;
  const datei = resolve(dirname(von), id);
  // Nur die Dateien mit Wochentagen und Monatsnamen sind Sprachdateien
  return existsSync(datei) && /weekdays/.test(readFileSync(datei, "utf8")) ? LEER : null;
}

// Sveltia fragt beim Öffnen, ob GitHub gerade gestört ist. Damit dabei nichts an fremde Server geht, bekommt es immer dieselbe Antwort.
const STATUS = "https://www.githubstatus.com/api/v2/status.json", KEINE_STOERUNG = 'data:application/json,{"status":{"indicator":"none"}}';
let ersetzt = 0;
function ohneStatusabfrage(code) {
  if (!code.includes(STATUS)) return null;
  ersetzt++;
  return { code: code.replaceAll(STATUS, KEINE_STOERUNG), map: null };
}
// Beim Löschen einer Datei lässt Sveltia den Vermerk [skip ci] weg, die Website würde sofort neu veröffentlicht. Hier sammelt auch das Löschen nur.
const LOESCHEN = /(\w+)===`delete`\|\|\1===`deleteMedia`\|\|/;
let gesammelt = 0;
function loeschenSammelt(code) {
  if (!LOESCHEN.test(code)) return null;
  gesammelt++;
  return { code: code.replace(LOESCHEN, ""), map: null };
}
function pruefen() {
  if (!ersetzt) this.error("Die Statusabfrage von Sveltia sieht jetzt anders aus: ohneStatusabfrage() anpassen.");
  if (gesammelt !== 1) this.error("Das Löschen von Dateien sieht in Sveltia jetzt anders aus: loeschenSammelt() anpassen.");
}

// Sammelt die Lizenztexte aller Bausteine, die wirklich im Ergebnis stecken
function lizenzen(_, dateien) {
  const pakete = new Set();
  for (const d of Object.values(dateien)) for (const id of d.moduleIds || []) {
    const m = /node_modules[\\/]((?:@[^\\/]+[\\/])?[^\\/]+)/.exec(id);
    if (m) pakete.add(m[1].replace(/\\/g, "/"));
  }
  const teile = [];
  for (const p of [...pakete].sort()) {
    const ordner = join(HIER, "node_modules", p), { version, license } = JSON.parse(readFileSync(join(ordner, "package.json"), "utf8"));
    const datei = readdirSync(ordner).find((n) => /^licen[sc]e/i.test(n));
    teile.push(`${p} ${version} (${license})\n\n${datei ? readFileSync(join(ordner, datei), "utf8").trim() : "Lizenztext siehe Paket"}`);
  }
  const schriften = join(HIER, "node_modules/@sveltia/cms/npm/assets");
  for (const n of readdirSync(schriften).filter((n) => n.endsWith(".LICENSE.txt"))) teile.push(`Schrift ${n.replace(".LICENSE.txt", "")}\n\n${readFileSync(join(schriften, n), "utf8").trim()}`);
  // Im Paket von Sveltia stecken weitere Bausteine schon fertig verpackt. Nach einer neuen Fassung diese Liste erneuern.
  teile.push(readFileSync(join(HIER, "lizenzen-eingebaut.txt"), "utf8").trim());
  this.emitFile({ type: "asset", fileName: "LICENSE.txt", source: teile.join(`\n\n${"=".repeat(72)}\n\n`) + "\n" });
}

export default defineConfig({
  base: "./",
  plugins: [{ name: "website", enforce: "pre", resolveId: weglassen, transform: ohneStatusabfrage, buildEnd: pruefen, generateBundle: lizenzen }, { name: "sammeln", enforce: "pre", transform: loeschenSammelt }],
  build: {
    outDir: "../../statisch/bearbeiten/cms",
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 4000,
    rolldownOptions: { input: "main.js", output: { entryFileNames: "start.js" } },
  },
});
