// Der Rahmen um jede Seite: Kopfdaten, Navigation, Ränder, Mini-Spieler.
import { h, pfad, symbol, heute } from "./hilfen.mjs";

// Die drei Welten aus dem Prototyp, von links nach rechts. Jede ist eine echte Seite mit eigener Adresse;
// quelle/js/20-welten.js holt die Nachbarn dazu und schiebt sie nebeneinander.
export const WELTEN = [
  { id: "chamberjazz", pfad: "chamberjazz/", name: "ChamberJazz", farbe: "#4F3B30", punkte: [["klang", "Ensemble"], ["musiker", "Musiker"], ["cj-platten", "CDs"], ["bilder", "Fotos"]] },
  { id: "kuenstler", pfad: "", name: "Der Künstler", farbe: "#E6E9ED", punkte: [["konzerte", "Konzerte"], ["platten", "CDs"], ["ueber", "Über mich"], ["kontakt", "Kontakt"]] },
  { id: "social", pfad: "social/", name: "Social", farbe: "#27455C", punkte: [["folgen", "Profile"], ["neu", "Neue Musik"], ["videos", "Videos"], ["garden-gates", "Garden Gates"]] },
];

// Am Ende jeder Welt: die Türen zu den Nachbarn, in deren Farbe
export const nachbarn = (links, rechts) => `<nav class="nachbarn" aria-label="Weiter zu den anderen Welten">${[[links, "l"], [rechts, "r"]].filter(([z]) => z).map(([[name, wohin, text], seite]) => `<a class="tuer tuer-${seite}" href="${pfad(wohin)}"><b>${h(name)}</b><span>${h(text)}</span></a>`).join("")}</nav>`;

export const fuss = (kontakt, nachweis = "") => `<footer class="fuss">
  <span>© ${heute().slice(0, 4)} ${h(kontakt.name)}</span>
  ${nachweis ? `<span class="nachweis">${h(nachweis)}</span>` : ""}
  <nav aria-label="Rechtliches"><a href="${pfad("impressum.html")}">Impressum</a><a href="${pfad("datenschutz.html")}">Datenschutz</a><a href="${pfad("bestellen/")}" data-bestellen>CD bestellen</a><a href="${pfad("widerruf.html")}">Widerruf</a></nav>
</footer>`;

// Riegel gegen fremde Inhalte: Der Browser lädt nur, was auf dieser Website liegt. Das deckt die Datenschutzerklärung ab.
// Netlifys Schild gehört zum Gratis-Tarif und arbeitet mit einem eingebetteten Skript, nur dort sind solche Skripte erlaubt.
const riegel = (opt) => `default-src 'self'; script-src 'self'${opt.netlify ? " 'unsafe-inline'" : ""}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'${opt.netlify ? "" : "; form-action 'none'"}`;

const kopfdaten = ({ titel, beschreibung, adresse, opt, sperren, bild, farbe, extra }) => {
  const offen = opt.adresse && !sperren;
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${riegel(opt)}">
<title>${h(titel)}</title>
<meta name="description" content="${h(beschreibung)}">
${offen ? `<link rel="canonical" href="${h(opt.adresse)}/${adresse}">` : `<meta name="robots" content="noindex">`}
<meta property="og:title" content="${h(titel)}">
<meta property="og:description" content="${h(beschreibung)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_DE">
<meta property="og:site_name" content="Georg Dybowski">
${opt.adresse ? `<meta property="og:url" content="${h(opt.adresse)}/${adresse}">
<meta property="og:image" content="${h(opt.adresse)}/bilder/${bild || "vorschau.jpg"}">
<meta name="twitter:card" content="summary_large_image">` : ""}
<meta name="theme-color" content="${farbe}">
<link rel="icon" href="${pfad("bilder/symbol.svg")}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${pfad("bilder/symbol-180.png")}">
<link rel="preload" href="${pfad("schriften/titel.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${pfad("schriften/text.woff2")}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${pfad(opt.css)}">
<script src="${pfad(opt.js)}" defer></script>
${extra || ""}`;
};

const pille = (aktiv) => `<nav class="pille" aria-label="Die drei Welten">
    <span class="schieber" aria-hidden="true"></span>
    ${WELTEN.map((w, i) => `<a href="${pfad(w.pfad)}" data-welt="${i}"${w.id === aktiv ? ' aria-current="page"' : ""}>${w.name}</a>`).join("\n    ")}
  </nav>`;

// Eine der drei Welten
export function weltseite({ welt, titel, beschreibung, inhalt, opt, daten = "", extra = "", bild }) {
  const nr = WELTEN.findIndex((w) => w.id === welt), w = WELTEN[nr];
  const rand = (ziel, seite) => `<a class="rand rand-${seite}" href="${pfad(WELTEN[ziel]?.pfad ?? "")}" tabindex="-1" aria-hidden="true"${WELTEN[ziel] ? "" : " hidden"}><span></span></a>`;
  return `<!doctype html>
<html lang="de">
<head>
${kopfdaten({ titel, beschreibung, adresse: w.pfad, opt, farbe: w.farbe, extra, bild })}
</head>
<body class="${welt}"${opt.netlify ? " data-netlify" : ""}>
<a class="sprung" href="#inhalt">Zum Inhalt springen</a>
<header class="insel" data-ton="${welt}">
  ${pille(welt)}
  <nav class="punkte" aria-label="Auf dieser Seite">${w.punkte.filter(([z]) => inhalt.includes(` id="${z}"`)).map(([z, t]) => `<a href="#${z}">${h(t)}</a>`).join("")}</nav>
</header>
<main id="inhalt" class="welten" data-basis="${pfad("")}">
<article class="welt ${welt}" data-welt="${nr}" data-pfad="${pfad(w.pfad)}" data-titel="${h(titel)}" data-farbe="${w.farbe}" aria-label="${h(w.name)}">
${inhalt}
</article>
</main>
${rand(nr - 1, "l")}
${rand(nr + 1, "r")}
<aside class="spieler" aria-label="Hörprobe" hidden>
  <button class="spieler-cd" type="button" aria-label="Zur CD"><span class="scheibe"><img alt="" width="56" height="56"></span></button>
  <p class="spieler-text"><b></b><span></span></p>
  <button class="spieler-knopf" type="button" data-tun="wechseln" aria-label="Pause">${symbol("pause")}${symbol("spielen")}</button>
  <button class="spieler-knopf" type="button" data-tun="weiter" aria-label="Nächstes Stück">${symbol("weiter")}</button>
  <button class="spieler-knopf" type="button" data-tun="aus" aria-label="Hörprobe beenden">${symbol("schliessen")}</button>
  <span class="spieler-strich" aria-hidden="true"></span>
</aside>
${daten}
</body>
</html>
`;
}

// Schlichte Seiten: Rechtliches, Links, nicht gefunden
export function schlicht({ titel, beschreibung, adresse, inhalt, opt, kontakt, klasse = "recht", welt = "kuenstler", sperren = true, navigation = true, extra = "", nachweis = "" }) {
  return `<!doctype html>
<html lang="de">
<head>
${kopfdaten({ titel, beschreibung, adresse, opt, sperren, farbe: WELTEN.find((w) => w.id === welt).farbe, extra })}
</head>
<body class="schlicht ${klasse} ${welt}"${opt.netlify ? " data-netlify" : ""}>
<a class="sprung" href="#inhalt">Zum Inhalt springen</a>
${navigation ? `<header class="insel" data-ton="${welt}">
  ${pille("")}
</header>` : ""}
<main id="inhalt">
${inhalt}
</main>
${fuss(kontakt, nachweis)}
</body>
</html>
`;
}
