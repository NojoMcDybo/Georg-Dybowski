// Kleine Helfer für alle Vorlagen: Texte absichern, Daten, Bilder, Symbole.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const lies = (datei) => JSON.parse(fs.readFileSync(path.join(WURZEL, datei), "utf8"));
export const MARKEN = lies("symbole.json");

// Unterordner, in dem die Website liegt. Bei eigener Domain "/", auf GitHub Pages "/Georg-Dybowski/".
export const BASIS = `/${(process.env.SEITEN_PFAD || "").replace(/^\/+|\/+$/g, "")}/`.replace("//", "/");
export const pfad = (p) => BASIS + String(p ?? "").replace(/^\/+/, "");

export const h = (t) => String(t ?? "").replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[z]);
export const liste = (l) => (Array.isArray(l) ? l.filter(Boolean) : []);
export const absaetze = (t) => String(t ?? "").trim().split(/\n\s*\n/).filter(Boolean).map((a) => `<p>${h(a).replace(/\n/g, "<br>")}</p>`).join("\n");
export const kennung = (t) => String(t ?? "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").normalize("NFD").replace(/[̀-ͯ’'„“"]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "eintrag";
export const mailto = (an, betreff, text = "") => h(`mailto:${an}?subject=${encodeURIComponent(betreff)}${text ? `&body=${encodeURIComponent(text)}` : ""}`);

const adresse = (u) => (/^https?:\/\//i.test(u || "") ? h(u) : "");
export const istLink = (u) => !!adresse(u);
export const extern = (u, klasse, inhalt, mehr = "") => (adresse(u) ? `<a class="${klasse}" href="${adresse(u)}" target="_blank" rel="noopener noreferrer"${mehr}>${inhalt}</a>` : `<div class="${klasse}">${inhalt}</div>`);

// Zahlen als Wort: „neun CDs“
const WORTE = ["keine", "eine", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];
export const zahlwort = (n) => WORTE[n] || String(n);

// --- Datum ---
export const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
export const heute = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
export function datum(beginn) {
  const t = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(beginn || "");
  if (!t) throw new Error(`Termin ohne gültiges Datum: „${beginn ?? ""}“`);
  const [, j, m, d, std, min] = t;
  return {
    iso: `${j}-${m}-${d}`, jahr: +j, monat: +m, tag: +d, monatName: MONATE[m - 1],
    wochentag: TAGE[new Date(Date.UTC(+j, m - 1, +d)).getUTCDay()],
    zeit: std ? `${+std}${min === "00" ? "" : `:${min}`} Uhr` : "",
    lang: `${+d}. ${MONATE[m - 1]} ${j}`,
  };
}

// --- Bilder: Breite und Höhe aus der Datei lesen, damit beim Laden nichts springt ---
const masse = new Map();
export const geladen = new Map(); // Bilder, die erst beim Bauen aus dem Netz kommen: Pfad → Dateiinhalt
export function bildmasse(p) {
  if (masse.has(p)) return masse.get(p);
  const datei = path.join(WURZEL, "statisch", p);
  let erg = null;
  const b = geladen.get(p) || (fs.existsSync(datei) && fs.readFileSync(datei));
  if (b && b.length > 30) {
    if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") {
      const art = b.toString("latin1", 12, 16);
      if (art === "VP8X") erg = [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
      else if (art === "VP8L") { const n = b.readUInt32LE(21); erg = [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
      else erg = [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    } else if (b.readUInt32BE(0) === 0x89504e47) erg = [b.readUInt32BE(16), b.readUInt32BE(20)];
    else if (b.readUInt16BE(0) === 0xffd8) {
      for (let i = 2; i < b.length - 9 && b[i] === 0xff; i += 2 + b.readUInt16BE(i + 2))
        if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1])) { erg = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; }
    }
  }
  masse.set(p, erg);
  return erg;
}
// Zu manchen Bildern liegt in statisch/klein/ eine kleinere Fassung für Handys. Sie gilt nur, solange das Original
// noch dieselbe Datei ist (Größe in Byte in kleine-bilder.json). Tauscht Georg ein Bild unter gleichem Namen, wird nur das neue benutzt.
const KLEINE = JSON.parse(fs.readFileSync(new URL("./kleine-bilder.json", import.meta.url), "utf8"));
const klein = (p) => (KLEINE[p] && !geladen.has(p) && fs.statSync(path.join(WURZEL, "statisch", p), { throwIfNoEntry: false })?.size === KLEINE[p] ? p.replace("/bilder/", "/klein/") : "");
export const fehlend = new Set(); // Dateien, die in den Inhalten stehen, aber nicht da sind
// In die Ordner bilder/ und ton/ lädt Georg hoch. Online geht daraus nur, was ein Foto oder eine Tondatei ist:
// In einem fremden SVG oder HTML könnte Programmcode stecken, der seine Anmeldung ausliest.
export const darfOnline = (d) => (/^\/?bilder\//.test(d) ? /\.(webp|jpe?g|png|gif|avif)$/i.test(d) || /^\/?bilder\/(symbol|apple-music)\.svg$/.test(d) : /^\/?ton\//.test(d) ? /\.mp3$/i.test(d) : true);
export const vorhanden = (p) => { const da = !!p && (/^https?:/.test(p) || (darfOnline(p) && fs.existsSync(path.join(WURZEL, "statisch", p)))); if (p && !da) fehlend.add(p); return da; };
export function bild(p, { alt = "", klasse = "", sizes = "100vw", sofort = false, mehr = "" } = {}) {
  if (!p || (!geladen.has(p) && !vorhanden(p))) return "";
  const m = bildmasse(p), kp = klein(p), k = kp && bildmasse(kp);
  const satz = m && k ? ` srcset="${h(pfad(kp))} ${k[0]}w, ${h(pfad(p))} ${m[0]}w" sizes="${h(sizes)}"` : "";
  return `<img${klasse ? ` class="${klasse}"` : ""} src="${h(pfad(p))}"${satz} alt="${h(alt)}"${m ? ` width="${m[0]}" height="${m[1]}"` : ""}${sofort ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${mehr}>`;
}

// Titelfoto mit eigenem Ausschnitt für Handys und hochkant gehaltene Tablets (dieselbe Grenze wie in quelle/css/30-welten.css)
export const HOCHKANT = "(max-width: 999px), (max-aspect-ratio: 5/4)";
export function titelbild(quer, hoch, alt, { sizes = "100vw", mehr = "" } = {}) {
  const eins = vorhanden(hoch) && bildmasse(hoch), k = klein(hoch), zwei = k && bildmasse(k);
  return `<picture${mehr}>${eins ? `<source media="${HOCHKANT}" srcset="${zwei ? `${h(pfad(k))} ${zwei[0]}w, ` : ""}${h(pfad(hoch))} ${eins[0]}w" sizes="100vw" width="${eins[0]}" height="${eins[1]}">` : ""}${bild(quer, { alt, sizes, sofort: true })}</picture>`;
}

// --- Symbole: eigene Linienzeichnungen im 24er-Raster ---
const Z = {
  spielen: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke-linejoin="round"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3"/>',
  weiter: '<path d="M6 6v12l8.5-6zM18 6v12" fill="currentColor"/>',
  hinaus: '<path d="M8 16L17 7M9.5 7H17v7.5"/>',
  schliessen: '<path d="M6 6l12 12M18 6L6 18"/>',
};
export const symbol = (n) => `<svg class="sym sym-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">${Z[n]}</svg>`;
export const marke = (n) => MARKEN[n] || symbol("hinaus");
