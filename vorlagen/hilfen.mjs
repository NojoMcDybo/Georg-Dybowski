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

// Zahlen als Wort, damit Überschriften von selbst mitwachsen: „Vier Alben“, „neun CDs“
const WORTE = ["keine", "eine", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];
export const zahlwort = (n) => WORTE[n] || String(n);
export const gross = (t) => t.charAt(0).toUpperCase() + t.slice(1);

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
    griff: d + m + j.slice(2), kurz: `${d}.${m}.${j.slice(2)}`,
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

// --- Länge einer mp3-Datei in Sekunden: aus dem Xing-Kopf, sonst aus der Bitrate ---
export function dauer(p) {
  if (!/\.mp3$/i.test(p)) return 0;
  const b = fs.readFileSync(path.join(WURZEL, "statisch", p));
  let i = b.toString("latin1", 0, 3) === "ID3" ? 10 + (((b[6] & 127) << 21) | ((b[7] & 127) << 14) | ((b[8] & 127) << 7) | (b[9] & 127)) : 0;
  while (i < b.length - 4 && !(b[i] === 0xff && (b[i + 1] & 0xe6) === 0xe2)) i++;
  const neu = ((b[i + 1] >> 3) & 3) === 3, rate = [44100, 48000, 32000][(b[i + 2] >> 2) & 3] / (neu ? 1 : 2), kopf = b.subarray(i, i + 200).toString("latin1").search(/Xing|Info/);
  if (kopf > 0 && b.readUInt32BE(i + kopf + 4) & 1) return Math.round((b.readUInt32BE(i + kopf + 8) * (neu ? 1152 : 576)) / rate);
  const kbit = (neu ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320] : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160])[b[i + 2] >> 4];
  return kbit ? Math.round(((b.length - i) * 8) / kbit / 1000) : 0;
}

// --- Symbole: eigene Linienzeichnungen im 24er-Raster ---
const Z = {
  spielen: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke-linejoin="round"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3"/>',
  weiter: '<path d="M6 6v12l8.5-6zM18 6v12" fill="currentColor"/>',
  kalender: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M12 13v4M10 15h4"/>',
  weg: '<path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0C5.5 15 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',
  pfeil: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  hinaus: '<path d="M8 16L17 7M9.5 7H17v7.5"/>',
  schliessen: '<path d="M6 6l12 12M18 6L6 18"/>',
  brief: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4.5 7.5l7.5 5.5 7.5-5.5"/>',
  kopieren: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
  ton: '<path d="M4.5 9.5v5h3.2l4.3 3.8V5.7L7.7 9.5z" stroke-linejoin="round"/><path class="welle" d="M15.2 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.4 7.4 0 0 1 0 10.4"/>',
  liste: '<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" stroke-width="2"/>',
  faecher: '<rect x="8.5" y="5" width="7" height="14" rx="1.2"/><path d="M6 7l-2.5.6v8.8L6 17M18 7l2.5.6v8.8L18 17"/>',
};
export const symbol = (n) => `<svg class="sym sym-${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">${Z[n]}</svg>`;
export const marke = (n) => MARKEN[n] || symbol("hinaus");

// Kleine Zeile über einer Überschrift. Das // ist die Zäsur aus der Notenschrift: kurz Luft holen.
export const zeile = (t) => (t ? `<p class="zeile"><span aria-hidden="true">//</span> ${h(t)}</p>` : "");

// --- Akkord aus sechs Bünden, oberste Linie der Tabulatur ist die hohe e-Saite ---
const OFFEN = [64, 59, 55, 50, 45, 40], TON = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const FORMEN = [["maj7", [0, 4, 7, 11]], ["7", [0, 4, 7, 10]], ["m7", [0, 3, 7, 10]], ["6", [0, 4, 7, 9]], ["m6", [0, 3, 7, 9]], ["maj9", [0, 2, 4, 7, 11]], ["9", [0, 2, 4, 7, 10]], ["m9", [0, 2, 3, 7, 10]], ["add9", [0, 2, 4, 7]], ["m(add9)", [0, 2, 3, 7]], ["sus4", [0, 5, 7]], ["sus2", [0, 2, 7]], ["7sus4", [0, 5, 7, 10]], ["", [0, 4, 7]], ["m", [0, 3, 7]], ["dim7", [0, 3, 6, 9]], ["m7b5", [0, 3, 6, 10]], ["aug", [0, 4, 8]], ["maj7#11", [0, 4, 6, 7, 11]], ["13", [0, 4, 7, 9, 10]], ["m11", [0, 3, 5, 7, 10]], ["5", [0, 7]]];
export function akkord(ziffern) {
  const toene = [...ziffern].map((z, i) => OFFEN[i] + +z), klang = [...new Set(toene.map((t) => t % 12))], bass = toene[5] % 12;
  let treffer = "";
  for (const [name, form] of FORMEN) for (let w = 0; w < 12; w++) {
    const s = form.map((x) => (x + w) % 12);
    if (s.length !== klang.length || !s.every((x) => klang.includes(x))) continue;
    if (w === bass) return TON[w] + name;
    treffer ||= `${TON[w]}${name}/${TON[bass]}`;
  }
  return treffer;
}
