// Konzerte: Tage zählen, Vergangenes ausblenden (auch wenn die Website länger nicht neu gebaut wurde), Archiv abspielen
const tageBis = (iso) => Math.round((Date.parse(iso) - Date.parse(new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date()))) / 864e5);
beleben.push((welt) => {
  for (const t of $$(".termin[data-tag]", welt)) if (tageBis(t.dataset.tag) < 0) t.hidden = true;
  for (const n of $$(".note.kommt", welt)) if (tageBis(n.dataset.tag) < 0) n.classList.remove("kommt");
  const teil = $(".konzerte", welt), leer = teil && $(".leer", teil);
  if (leer && $(".termin", teil) && !$(".termin:not([hidden])", teil)) leer.hidden = false;
  for (const c of $$(".countdown", welt)) { const n = tageBis(c.dataset.tag); c.textContent = n === 0 ? "Heute!" : n === 1 ? "Morgen" : `Noch ${n} Tage`; }
});

// Jedes Datum als Griff hat eigene Saiten. Nur beim nächsten Konzert übernehmen auf breiten Bildschirmen
// die Saiten aus dem Titelfoto (siehe 40-helden.js), dann bleiben diese hier verborgen.
beleben.push((welt) => {
  for (const tab of $$(".tab", welt)) {
    const ol = $("ol", tab), zeilen = $$("li", ol), griff = [...tab.dataset.griff].map(Number), svg = zeichenflaeche("saitenspiel"), spiel = new Saiten(svg, { grund: 6.5 });
    const eigene = () => !(tab.classList.contains("gross") && tab.closest(".verbunden")), tippen = angetippt(spiel);
    tab.classList.add("lebt");
    tab.prepend(svg);
    beiGroesse(tab, () => {
      if (!ol.offsetWidth) return;
      svg.style.height = `${ol.offsetHeight}px`;
      spiel.setze(zeilen.map((z, i) => { const y = ol.offsetTop + z.offsetTop + z.offsetHeight / 2; return { zug: [[0, y], [ol.offsetWidth, y]], dicke: DICKEN[i] * 0.85, midi: OFFEN[i] + griff[i], seite: (i - 2.5) * 0.14 }; }));
    });
    spiel.beimZupfen = (nr) => { if (!ruhig()) $("b", zeilen[nr]).animate([{ transform: "scale(1.35)" }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,1.6,.4,1)" }); };
    spiel.spielbar(ol, (x, y) => eigene() && tippen(x, y));
    $(".zupfen", tab).addEventListener("click", () => { if (!eigene()) return; if (!Ton.an) Ton.schalte(true); anschlagen(spiel, 8, false, 0.3); });
  }
});

beleben.push((welt) => {
  const teil = $(".archiv", welt);
  if (!teil) return;
  const blatt = $(".notenblatt", teil), noten = $$(".note", teil), knopf = $("[data-archiv]", teil), info = $(".archiv-info", teil);
  let laeuft = 0;
  const zeige = (n) => { $("b", info).textContent = n.dataset.was; $("span", info).textContent = `${n.dataset.wann} · ${n.dataset.wo}`; };
  const schlage = (n, kraft = 0.6) => { zeige(n); n.classList.add("klingt"); setTimeout(() => n.classList.remove("klingt"), 300); Ton.zupfe(OFFEN[n.dataset.saite] + +n.dataset.bund, kraft); };
  ziehbar(blatt);
  noten.forEach((n, i) => (n.tabIndex = i < noten.length - 1 ? -1 : 0));
  let beimNeuesten = false; // Zu sehen sind zuerst die jüngsten Konzerte
  beiGroesse(blatt, () => { if (beimNeuesten || !blatt.clientWidth) return; beimNeuesten = true; blatt.scrollLeft = blatt.scrollWidth; });
  teil.addEventListener("pointerover", (e) => { const n = e.target.closest(".note"); if (n && !laeuft) zeige(n); });
  teil.addEventListener("focusin", (e) => { const n = e.target.closest(".note"); if (n && !laeuft) zeige(n); });
  teil.addEventListener("click", (e) => { const n = e.target.closest(".note"); if (!n) return; if (!Ton.an) Ton.schalte(true); schlage(n, 0.75); });
  blatt.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], i = noten.indexOf(document.activeElement);
    if (!d || i < 0) return;
    e.preventDefault();
    const n = noten[klemme(i + d, 0, noten.length - 1)];
    noten[i].tabIndex = -1;
    n.tabIndex = 0;
    n.focus();
  });
  const stand = (an) => { knopf.classList.toggle("spielt", an); $("span", knopf).textContent = an ? "Anhalten" : "Abspielen"; };
  const halt = () => { laeuft = 0; stand(false); };
  knopf.addEventListener("click", () => {
    if (laeuft) return halt();
    if (!Ton.an) Ton.schalte(true);
    if (Musik.spielt) Musik.wechseln();
    const lauf = (laeuft = Date.now());
    stand(true);
    let i = 0;
    const zurueck = blatt.scrollLeft > 4 && !ruhig(); // Das Stück beginnt vorn
    blatt.scrollTo({ left: 0, behavior: zurueck ? "smooth" : "instant" });
    const naechste = () => {
      if (laeuft !== lauf) return;
      if (welt.hidden || Musik.spielt) return halt();
      const n = noten[i++];
      if (!n) return setTimeout(() => laeuft === lauf && halt(), 900);
      const erste = n === $(".note", n.closest(".takt")), r = n.getBoundingClientRect(), b = blatt.getBoundingClientRect();
      if (r.left > b.right - b.width * 0.3 || r.left < b.left) blatt.scrollBy({ left: r.left - b.left - b.width * 0.35, behavior: ruhig() ? "instant" : "smooth" });
      schlage(n, erste ? 0.85 : 0.5);
      setTimeout(naechste, i === noten.length ? 700 : 235);
    };
    setTimeout(naechste, zurueck ? 900 : 60);
  });
});

// Mit der Maus greifen und ziehen, mit etwas Nachlauf. Auf dem Handy übernimmt das der Browser selbst.
function ziehbar(el) {
  let an = false, x0 = 0, s0 = 0, lx = 0, v = 0, weg = 0, nachlauf;
  el.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" || e.button) return; an = true; weg = v = 0; x0 = lx = e.clientX; s0 = el.scrollLeft; cancelAnimationFrame(nachlauf); });
  addEventListener("pointermove", (e) => {
    if (!an) return;
    if (!e.buttons) return los();
    weg = Math.max(weg, Math.abs(e.clientX - x0));
    if (weg < 6) return;
    el.classList.add("zieht");
    el.scrollLeft = s0 - (e.clientX - x0);
    v = misch(v, lx - e.clientX, 0.5);
    lx = e.clientX;
  });
  const los = () => {
    if (!an) return;
    an = false;
    el.classList.remove("zieht");
    if (!ruhig()) (function lauf() { if (Math.abs(v) < 0.4) return; el.scrollLeft += v; v *= 0.94; nachlauf = requestAnimationFrame(lauf); })();
  };
  addEventListener("pointerup", los);
  addEventListener("pointercancel", los);
  el.addEventListener("click", (e) => { if (weg >= 6) { e.preventDefault(); e.stopPropagation(); } weg = 0; }, true);
  el.addEventListener("dragstart", (e) => e.preventDefault());
}
