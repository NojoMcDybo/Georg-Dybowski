// Die CDs: eine Liste für die Startseite (alle) und für ChamberJazz (nur die des Ensembles).
// Aufgebaut wie die Hüllen selbst: links der Titel, daneben die Namen in Farbe.
import { h, pfad, liste, bild, symbol, extern, istLink, kennung, vorhanden } from "./hilfen.mjs";
import { kaufknopf, fehltZumBestellen } from "./recht.mjs";

export const proben = (c) => liste(c.hoerproben).filter((p) => vorhanden(p.datei));

// Alle CDs als Daten für die Hörproben, auf jeder der drei Seiten
export const plattendaten = (cds) => `<script type="application/json" id="plattendaten">${JSON.stringify(liste(cds.cds).map((c) => ({ titel: c.titel, mit: c.mit, cover: pfad(c.cover), proben: proben(c).map((p) => ({ titel: p.titel, datei: pfad(p.datei) })) }))).replace(/</g, "\\u003c")}</script>`;

// „Georg Dybowski & Fritz Roppel“ steht wie auf der Hülle in zwei Zeilen
const namen = (mit) => String(mit ?? "").split(/\s*,\s*|\s+(?:&|und)\s+/).map((n) => `<span>${h(n)}</span>`).join(" ");
const ganz = (link) => (/spotify/i.test(link) ? "Ganz hören bei Spotify" : /apple/i.test(link) ? "Ganz hören bei Apple Music" : "Ganz hören");

const eine = (cds, kontakt, c, nr, vorsatz, mitNamen) => {
  const stuecke = proben(c), kauf = kaufknopf(kontakt, cds, c) + (istLink(c.anhoeren) ? extern(c.anhoeren, "", ganz(c.anhoeren)) : ""), cover = bild(c.cover, { klasse: "cover", alt: `Hülle der CD „${c.titel}“`, sizes: "(max-width: 760px) 32vw, 220px" });
  return `<li class="cd" id="${vorsatz}${kennung(c.titel)}" data-nr="${nr}">
    ${stuecke.length ? `<button type="button" class="huelle" data-auflegen="${nr}" aria-label="${h(`${c.titel} anhören`)}"><span class="scheibe" aria-hidden="true">${bild(c.cover)}</span>${cover}</button>` : `<div class="huelle">${cover}</div>`}
    <div class="cd-kopf"><h3>${h(c.titel)}</h3>${mitNamen ? `<p class="namen">${namen(c.mit)}</p>` : ""}</div>
    <div class="cd-text">
      ${c.text ? `<p>${h(c.text)}</p>` : ""}
      ${c.besetzung ? `<p class="klein">${h(c.besetzung)}</p>` : ""}
      ${stuecke.length ? `<ul class="hoerproben" aria-label="Hörproben">${stuecke.map((p, n) => `<li><button type="button" class="probe" data-platte="${nr}" data-probe="${n}">${symbol("spielen")}${symbol("pause")}<span class="probe-titel">${h(p.titel)}</span><span class="probe-zeit"></span></button><noscript><audio controls preload="none" src="${h(pfad(p.datei))}"></audio></noscript></li>`).join("")}</ul>` : ""}
      ${kauf ? `<p class="kauf">${kauf}</p>` : ""}
    </div>
  </li>`;
};

// Der Plattenspieler neben der Liste. quelle/js/36-plattenspieler.js legt die Platten auf und bewegt den Tonarm.
const dreher = `<div class="dreher">
    <div class="dreher-bild">
      <div class="teller"><div class="platte"><canvas width="720" height="720"></canvas><img alt=""></div></div>
      <svg class="arm" viewBox="0 0 120 420" aria-hidden="true"><circle cx="60" cy="60" r="38" class="arm-sockel"/><g class="arm-dreh"><path d="M60 14V60" class="arm-gewicht"/><path d="M60 60V300C60 322 56 330 48 342" class="arm-rohr"/><path d="M50 332L60 339 42 379 26 370Z" class="arm-kopf"/><rect x="20" y="0" width="80" height="392" fill="transparent"/></g><circle cx="60" cy="60" r="13" class="arm-lager"/></svg>
    </div>
    <div class="dreher-fuss"><p aria-hidden="true"><b></b><span></span></p><button type="button" class="start">${symbol("spielen")}${symbol("pause")}</button></div>
  </div>`;

export function cdteil(cds, kontakt, id, { nur = () => true, vorsatz = "cd-", mitNamen = true } = {}) {
  const alle = liste(cds.cds).map((c, nr) => [c, nr]).filter(([c]) => nur(c)), mitTon = alle.some(([c]) => proben(c).length);
  return `<section class="teil${mitTon ? " mit-ton" : ""}" id="${id}">
  <div class="dreher-spalte"><h2>CDs</h2>${mitTon ? dreher : ""}</div>
  <div>${cdliste(alle, cds, kontakt, vorsatz, mitNamen)}</div>
</section>`;
}

function cdliste(alle, cds, kontakt, vorsatz, mitNamen) {
  return `<ol class="cds">${alle.map(([c, nr]) => eine(cds, kontakt, c, nr, vorsatz, mitNamen)).join("\n")}</ol>
  <div class="cds-fuss"><p class="klein">Jede CD kostet ${h(cds.preis)} ${h(cds.versandhinweis)}.${fehltZumBestellen(kontakt, cds).length ? " Bestellen kannst du hier bald." : ""}${alle.some(([c]) => proben(c).length) ? "<br>Die Hörproben sind Ausschnitte von höchstens 90 Sekunden." : ""}</p>
  <p class="verweise"><a href="${pfad("bestellen/")}" data-bestellen>So läuft die Bestellung</a></p></div>`;
}
