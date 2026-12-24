// Setzt alle Seiten zusammen. Liefert { "pfad/datei.html": "Inhalt" }.
import { h, pfad, liste, bild, marke, symbol, extern, istLink, kennung, datum, heute, zahlwort } from "./hilfen.mjs";
import { weltseite, schlicht } from "./rahmen.mjs";
import { kuenstlerwelt, plattendaten, proben } from "./kuenstler.mjs";
import { chamberjazzwelt } from "./chamberjazz.mjs";
import { socialwelt } from "./social.mjs";
import { impressum, bestellen, widerruf, datenschutz, HOSTER } from "./recht.mjs";
import { hilfe, HILFE_KOPF } from "./hilfe.mjs";

const schema = (daten) => `<script type="application/ld+json">${JSON.stringify(daten).replace(/</g, "\\u003c")}</script>`;

// --- Kalenderdatei ---
const icsText = (t) => String(t ?? "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
const falten = (z) => { const b = Buffer.from(z); if (b.length <= 74) return z; const aus = []; let s = ""; for (const c of z) { if (Buffer.byteLength(s + c) > (aus.length ? 73 : 74)) { aus.push(s); s = ""; } s += c; } return [...aus, s].join("\r\n "); };
const ZONE = ["BEGIN:VTIMEZONE", "TZID:Europe/Berlin", "BEGIN:DAYLIGHT", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200", "TZNAME:CEST", "DTSTART:19700329T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "END:DAYLIGHT", "BEGIN:STANDARD", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0100", "TZNAME:CET", "DTSTART:19701025T030000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "END:STANDARD", "END:VTIMEZONE"];
function ics(termine, name) {
  const stempel = `${heute().replaceAll("-", "")}T000000Z`;
  const eintraege = termine.flatMap((t) => {
    const [tag, zeit] = t.beginn.split("T"), glatt = tag.replaceAll("-", "");
    const zeiten = zeit ? (() => {
      const ende = new Date(Date.UTC(...tag.split("-").map((x, i) => (i === 1 ? x - 1 : +x)), +zeit.slice(0, 2) + 2, +zeit.slice(3, 5)));
      return [`DTSTART;TZID=Europe/Berlin:${glatt}T${zeit.replace(":", "").slice(0, 4)}00`, `DTEND;TZID=Europe/Berlin:${ende.toISOString().slice(0, 19).replace(/[-:]/g, "")}`];
    })() : [`DTSTART;VALUE=DATE:${glatt}`];
    return ["BEGIN:VEVENT", `UID:${t.kennung}@dybomusic.de`, `DTSTAMP:${stempel}`, ...zeiten, `SUMMARY:${icsText(t.titel)}`, `LOCATION:${icsText([t.ort, t.adresse].filter(Boolean).join(", "))}`, t.text || t.eintritt ? `DESCRIPTION:${icsText([t.text, t.eintritt].filter(Boolean).join("\n"))}` : "", "END:VEVENT"].filter(Boolean);
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Georg Dybowski//Konzerte//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${icsText(name)}`, ...ZONE, ...eintraege, "END:VCALENDAR"].map(falten).join("\r\n") + "\r\n";
}

export function seiten(inhalte, opt) {
  const { kuenstler: k, cds, musik, chamberjazz: cj, kontakt } = inhalte;
  const tag = heute();

  // Termine: Vergangenes wandert von selbst zu den früheren Konzerten
  const alle = liste(inhalte.termine.termine).map((t) => { const d = datum(t.beginn), id = `${d.iso}-${kennung(t.ort)}`; return { ...t, d, kennung: id, ics: `termine/${id}.ics` }; }).sort((a, b) => (a.beginn < b.beginn ? -1 : 1));
  const kommend = alle.filter((t) => t.d.iso >= tag);
  const frueher = [...alle.filter((t) => t.d.iso < tag).map((t) => ({ jahr: t.d.jahr, monat: t.d.monat, titel: t.titel, ort: t.ort })).reverse(), ...liste(inhalte["fruehere-konzerte"].konzerte)];
  const neu = [...liste(inhalte.veroeffentlichungen)].sort((a, b) => b.datum.localeCompare(a.datum) || /Garden Gates/.test(a.von) - /Garden Gates/.test(b.von)); // am selben Tag zuerst Georgs eigener Name
  const mit = { kommend, frueher, neu };

  // --- Angaben für Suchmaschinen ---
  const url = (p) => (opt.adresse ? `${opt.adresse}/${p}` : undefined);
  const person = { "@type": "Person", "@id": url("#georg"), name: kontakt.name, jobTitle: k.zeile, url: url(""), sameAs: liste(kontakt.plattformen).map((p) => p.link).filter(istLink) };
  const ensemble = { "@type": "MusicGroup", "@id": url("chamberjazz/#ensemble"), name: "ChamberJazz", description: cj.untertitel, foundingDate: "2005", genre: "Jazz", url: url("chamberjazz/"), member: liste(cj.musiker).map((m) => ({ "@type": "Person", name: m.name })) };
  const konzerte = kommend.map((t) => ({
    "@type": "MusicEvent", name: t.titel, startDate: t.beginn, eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    description: t.text || undefined, url: url("#konzerte"), performer: /chamber\s?jazz/i.test(`${t.titel} ${t.text}`) ? { "@type": "MusicGroup", name: "ChamberJazz" } : { "@type": "Person", name: kontakt.name },
    isAccessibleForFree: /frei/i.test(t.eintritt || "") || undefined, location: { "@type": "MusicVenue", name: t.ort, address: t.adresse || t.ort },
  }));
  const alben = (filter) => liste(cds.cds).filter(filter).map((c) => ({ "@type": "MusicAlbum", name: c.titel, byArtist: c.mit, image: url(c.cover.slice(1)), description: c.text || undefined }));

  const daten = plattendaten(cds);
  const fertig = {
    "index.html": weltseite({
      welt: "kuenstler", opt, daten, inhalt: kuenstlerwelt(inhalte, mit),
      titel: `${kontakt.name} · ${k.zeile}`, beschreibung: `${k.untertitel} Konzerttermine, ${zahlwort(liste(cds.cds).length)} CDs${liste(cds.cds).some((c) => proben(c).length) ? " mit Hörproben" : ""} und Kontakt für Anfragen.`,
      extra: schema({ "@context": "https://schema.org", "@graph": [person, ...konzerte, ...alben(() => true)] }),
    }),
    "chamberjazz/index.html": weltseite({
      welt: "chamberjazz", opt, daten, inhalt: chamberjazzwelt(inhalte, mit), bild: "vorschau-chamberjazz.jpg",
      titel: "ChamberJazz · Kammermusikalischer Jazz aus Bottrop", beschreibung: cj.untertitel,
      extra: schema({ "@context": "https://schema.org", "@graph": [ensemble, ...alben((c) => c.art === "ChamberJazz")] }),
    }),
    "social/index.html": weltseite({
      welt: "social", opt, daten, inhalt: socialwelt(inhalte, mit), bild: "vorschau-social.jpg",
      titel: `Neue Musik und Videos · ${kontakt.name}`, beschreibung: `Alle Veröffentlichungen, Videos und Profile von ${kontakt.name}, dazu das Nebenprojekt Garden Gates.`,
    }),
  };

  const recht = (titel, adresse, inhalt) => schlicht({ titel: `${titel} · ${kontakt.name}`, beschreibung: `${titel} der Website von ${kontakt.name}`, adresse, opt, kontakt, inhalt: `<article class="text"><h1>${titel}</h1>${inhalt}</article>` });
  fertig["impressum.html"] = recht("Impressum", "impressum.html", impressum(kontakt));
  fertig["bestellen/index.html"] = schlicht({ klasse: "bestellung", adresse: "bestellen/", opt, kontakt, titel: `CD bestellen · ${kontakt.name}`, beschreibung: `CDs von ${kontakt.name} und ChamberJazz direkt per E-Mail bestellen.`, inhalt: bestellen(kontakt, cds) });
  fertig["widerruf.html"] = recht("Widerruf", "widerruf.html", widerruf(kontakt, cds));
  fertig["datenschutz.html"] = recht("Datenschutzerklärung", "datenschutz.html", datenschutz(kontakt, opt.netlify ? HOSTER.netlify : HOSTER.github));

  fertig["bearbeiten/hilfe/index.html"] = schlicht({ klasse: "hilfe", adresse: "bearbeiten/hilfe/", opt, kontakt, titel: "Hilfe · So änderst du deine Website", beschreibung: "Anleitung für die Bearbeitungsseite.", inhalt: hilfe(inhalte), extra: HILFE_KOPF() });

  // Eine Seite für die Profil-Links bei Instagram, TikTok und Co.
  const ziel = kommend[0], neuestes = neu.find((v) => v.datum <= tag) || neu[0];
  fertig["links/index.html"] = schlicht({
    klasse: "links", adresse: "links/", opt, kontakt, navigation: false, sperren: false, nachweis: "Foto: Bettina Steinacker",
    titel: `${kontakt.name} · Musik und Links`, beschreibung: `${kontakt.name}, ${k.zeile}. Musik, Videos und Social Media auf einen Blick.`,
    inhalt: `<div class="linkkarte">
  <a class="linkbild" href="${pfad("")}">${bild("/bilder/start/georg-stehend.webp", { alt: `${kontakt.name} mit Gitarre`, sizes: "320px", sofort: true })}</a>
  <h1>${h(kontakt.name)}</h1><p>${h(k.zeile)}</p>
</div>
<ul class="linkliste">
${neuestes ? `<li>${extern(neuestes.link, "linkzeile neu", `${bild(neuestes.bild, { sizes: "96px" })}<span><small>Neu</small><b>${h(neuestes.titel)}</b><img class="abzeichen" src="${pfad("bilder/apple-music.svg")}" alt="Auf Apple Music anhören" width="140" height="40"></span>`)}</li>` : ""}
${ziel ? `<li><a class="linkzeile" href="${pfad("")}#konzerte">${symbol("kalender")}<span><small>Nächstes Konzert</small><b>${ziel.d.tag}. ${ziel.d.monatName} ${ziel.d.jahr}, ${h(ziel.ort)}</b></span>${symbol("pfeil")}</a></li>` : ""}
${[...liste(kontakt.plattformen), { name: "Garden Gates", info: "Ruhige Akustikgitarre", link: musik.gardengates_link, symbol: "Spotify" }].filter((p) => istLink(p.link)).map((p) => `<li>${extern(p.link, "linkzeile", `${marke(p.symbol || p.name)}<span><b>${h(p.name)}</b><small>${h(p.info)}</small></span>${symbol("hinaus")}`)}</li>`).join("\n")}
<li><a class="linkzeile" href="${pfad("")}">${symbol("faecher")}<span><b>Website</b><small>Konzerte, Platten, ChamberJazz</small></span>${symbol("pfeil")}</a></li>
</ul>`,
  });

  fertig["404.html"] = schlicht({
    klasse: "gerissen", adresse: "404.html", opt, kontakt, titel: `Seite nicht gefunden · ${kontakt.name}`, beschreibung: "Diese Seite gibt es nicht.",
    inhalt: `<svg class="saitenriss" viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true">${[30, 70, 110, 190, 230].map((y, i) => `<path d="M0 ${y}H1200" style="--d:${2.6 - i * 0.35}"/>`).join("")}</svg>
<svg class="saitenende" viewBox="0 0 1200 260" aria-hidden="true"><path d="M0 150H410C470 150 492 120 480 92S430 70 428 104 470 150 512 126"/><path d="M1200 150H820C760 150 744 186 762 206S812 214 806 184 766 160 740 178"/></svg>
<article class="text"><h1>Da ist eine Saite gerissen.</h1><p>Diese Seite gibt es nicht oder nicht mehr. Vielleicht ist sie umgezogen.</p><p class="knoepfe"><a class="knopf" href="${pfad("")}">Zur Startseite</a><a class="knopf leise" href="${pfad("")}#konzerte">Konzerte</a><a class="knopf leise" href="${pfad("chamberjazz/")}">ChamberJazz</a></p></article>`,
  });

  // --- Kalender ---
  for (const t of kommend) fertig[t.ics] = ics([t], t.titel);
  fertig["termine/kalender.ics"] = ics(kommend, `Konzerte ${kontakt.name}`);

  // --- Alte Adressen: WordPress, alte ChamberJazz-Seite, Prototyp ---
  const weiter = (z) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Weiterleitung</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${pfad(z)}"></head><body><p><a href="${pfad(z)}">Weiter zur neuen Seite</a></p></body></html>\n`;
  for (const [von, nach] of Object.entries({
    events: "#konzerte", "vergangene-konzerte": "#konzerte", "cd-shop": "#platten", veroeffentlichungen: "social/#neu", sehen: "social/#videos", kontakt: "#kontakt", impressum: "impressum.html", datenschutzerklaerung: "datenschutz.html",
  })) fertig[`${von}/index.html`] = weiter(nach);
  Object.assign(fertig, { "chamberjazz/index.htm": weiter("chamberjazz/"), "links/impressum.html": weiter("impressum.html"), "links/datenschutz.html": weiter("datenschutz.html") });

  // „E-Mail“ und „E-Bass“ nie am Bindestrich umbrechen: unsichtbares Verbindungszeichen in allen sichtbaren Texten
  for (const p of Object.keys(fertig))
    if (p.endsWith(".html")) fertig[p] = fertig[p].replace(/<(script|style|title)\b[\s\S]*?<\/\1>|<[^>]*>|([^<]+)/g, (alles, _, text) => (text ? text.replace(/(?<![\p{L}\d-])(\p{Lu}-)(?=\p{Lu})/gu, "$1\u2060") : alles));

  // Die Bearbeitungsseite trägt selbst „noindex“. In robots.txt gesperrt, könnten Suchmaschinen das nicht lesen.
  if (opt.adresse) {
    fertig["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["", "chamberjazz/", "social/", "links/"].map((p) => `<url><loc>${h(opt.adresse)}/${p}</loc></url>`).join("")}</urlset>\n`;
    fertig["robots.txt"] = `User-agent: *\nAllow: /\nSitemap: ${opt.adresse}/sitemap.xml\n`;
  }
  return fertig;
}
