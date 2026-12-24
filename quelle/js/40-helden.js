// Die drei Titelbilder: In jedem liegen spielbare Saiten genau auf den Saiten des Fotos.
const zeichenflaeche = (klasse) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("class", klasse); s.setAttribute("aria-hidden", "true"); return s; };
const DICKEN = [1.1, 1.3, 1.55, 1.9, 2.3, 2.7];

// Knopf, der die Saiten hörbar macht. Ein Tipp auf die Saiten selbst tut dasselbe.
function tonknopf(ziel, spiel) {
  const k = document.createElement("button");
  k.type = "button";
  k.className = "saitenton";
  k.innerHTML = `<svg class="sym sym-ton" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 9.5v5h3.2l4.3 3.8V5.7L7.7 9.5z"/><path class="welle" d="M15.2 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.4 7.4 0 0 1 0 10.4"/><path class="stumm" d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg><span></span>`;
  const zeige = (an) => { k.setAttribute("aria-pressed", an); $("span", k).textContent = an ? "Saiten stumm schalten" : "Saiten klingen lassen"; };
  k.addEventListener("click", () => { Ton.schalte(!Ton.an); if (Ton.an) anschlagen(spiel, 9); });
  Ton.hoerer.add(zeige);
  zeige(Ton.an);
  ziel.append(k);
}
// Alle Saiten nacheinander, von der tiefen E- zur hohen e-Saite
const anschlagen = (spiel, kraft = 8, still = false, wo = 0.22) => { const n = spiel.liste.length; for (let i = n - 1; i >= 0; i--) spiel.zupfe(i, wo, kraft, { still, spaeter: (n - 1 - i) * 0.045 }); };
const angetippt = (spiel) => (x, y) => {
  if (!Ton.an) Ton.schalte(true);
  let nah = null;
  for (const s of spiel.liste) { let vor = 0; for (const { a, b, d } of s.teile) { const t = klemme(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (d * d || 1), 0, 1), w = Math.hypot(x - misch(a[0], b[0], t), y - misch(a[1], b[1], t)); if (!nah || w < nah.w) nah = { w, nr: s.nr, wo: (vor + t * d) / s.laenge }; vor += d; } }
  if (nah && nah.w < 26) spiel.zupfe(nah.nr, nah.wo, 10); else anschlagen(spiel, 9);
};
// Beim ersten Blick einmal leise anschlagen: So sieht man, dass sich die Saiten bewegen lassen
const einmalAnschlagen = (el, spiel, warten = 900) => { let schon = false; sichtbar(el, (da) => { if (da && !schon) { schon = true; setTimeout(() => anschlagen(spiel, 7, true), warten); } }); };


// --- Der Künstler: Die Saiten laufen aus dem Foto in die Tabulatur des nächsten Konzerts ---
beleben.push((welt) => {
  const held = $(".held-k.mit-saiten", welt);
  if (!held) return;
  const figur = $(".figur", held), roh = JSON.parse(figur.dataset.saiten), hoch = +figur.dataset.masse.split(",")[1];
  const tab = $(".tab.gross", welt), zeilen = tab ? $$("li", tab) : [], griff = tab ? [...tab.dataset.griff].map(Number) : [0, 0, 0, 0, 0, 0];
  const svg = zeichenflaeche("saitenfeld"), spiel = new Saiten(svg), breit = matchMedia("(min-width:1000px) and (min-aspect-ratio:11/10)");
  welt.append(svg);
  const zone = figur.appendChild(Object.assign(document.createElement("div"), { className: "griffzone" }));
  function messen() {
    if (welt.hidden || !welt.offsetWidth || welt.classList.contains("geht")) return;
    const w = welt.getBoundingClientRect(), f = figur.getBoundingClientRect(), m = f.height / hoch, l = f.left - w.left, o = f.top - w.top, verbunden = breit.matches && !!tab?.offsetParent;
    $(".konzerte", welt).classList.toggle("verbunden", verbunden);
    let unten = o + f.height;
    const t = verbunden && tab.getBoundingClientRect();
    spiel.setze(roh.map(([x1, y1, x2, y2], i) => {
      const x = l + x2 * m, zug = [[l + x1 * m, o + y1 * m], [x, o + y2 * m]];
      if (verbunden) {
        const z = zeilen[i].getBoundingClientRect(), y = z.top + z.height / 2 - w.top, r = 46;
        zug.push([x, y - r]);
        for (let k = 1; k <= 12; k++) { const a = (k / 12) * Math.PI / 2; zug.push([x + r - r * Math.cos(a), y - r + r * Math.sin(a)]); }
        zug.push([t.right - w.left, y]);
        unten = Math.max(unten, y + 40);
      }
      return { zug, dicke: DICKEN[i] * klemme(m * 1.5, 0.8, 1.25), midi: OFFEN[i] + griff[i], seite: (i - 2.5) * 0.14 };
    }));
    svg.style.height = `${unten}px`;
  }
  beiGroesse(welt, messen);
  beiGroesse(figur, messen);
  spiel.spielbar(zone, angetippt(spiel));
  if (tab) {
    const ist = () => $(".konzerte", welt).classList.contains("verbunden"), tippen = angetippt(spiel); // sonst spielt die Tabulatur für sich, siehe 50-konzerte.js
    spiel.spielbar($("ol", tab), (x, y) => ist() && tippen(x, y));
    spiel.beimZupfen = (nr) => { const b = $("b", zeilen[nr]); if (b && !ruhig()) b.animate([{ transform: "scale(1.35)" }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,1.6,.4,1)" }); };
    $(".zupfen", tab).addEventListener("click", () => { if (!ist()) return; if (!Ton.an) Ton.schalte(true); anschlagen(spiel, 9, false, 0.86); });
  }
  tonknopf(held, spiel);
  einmalAnschlagen(zone, spiel);
  Musik.mitschwingen.push([welt, spiel]);
});

// --- ChamberJazz: Was links gezupft wird, beantwortet die rechte Seite ---
beleben.push((welt) => {
  const held = $(".held-cj:not(.mit-foto)", welt);
  if (!held) return;
  const flaeche = $(".gespraech", held), svg = zeichenflaeche("saitenspiel"), spiel = new Saiten(svg, { grund: 5.5 });
  flaeche.append(svg);
  const AKKORD = [66, 62, 57, 54, 50, 38]; // D-Dur, offen gelegt
  function messen() {
    if (welt.hidden || !flaeche.offsetWidth) return;
    const b = flaeche.offsetWidth, h = flaeche.offsetHeight;
    spiel.setze(AKKORD.map((midi, i) => ({ zug: [[-20, h * (i + 0.5) / 6], [b + 20, h * (i + 0.5) / 6]], dicke: DICKEN[i] * 1.1, midi })));
  }
  beiGroesse(flaeche, messen);
  spiel.spielbar(held, null);
  held.addEventListener("click", (e) => { if (e.target.closest("a,button")) return; const r = flaeche.getBoundingClientRect(); if (e.clientY > r.top - 20 && e.clientY < r.bottom + 20) angetippt(spiel)(e.clientX - r.left, e.clientY - r.top); });
  let still = false;
  spiel.beimZupfen = (nr, wo, kraft) => {
    if (still) return;
    clearTimeout(spiel.antwort);
    spiel.antwort = setTimeout(() => { still = true; const a = [2, 0, 4, 1, 3, 5][nr]; spiel.zupfe(a, 1 - wo, kraft * 0.75); spiel.zupfe((a + 2) % 6, 1 - wo, kraft * 0.55, { spaeter: 0.16 }); still = false; }, 420);
  };
  tonknopf(held, spiel);
  einmalAnschlagen(flaeche, spiel, 700);
  Musik.mitschwingen.push([welt, spiel]);
});

// --- Social: Die neuesten Cover gleiten auf den Saiten aus dem Schallloch und verlassen beim Scrollen den Bildschirm ---
beleben.push((welt) => {
  const held = $(".held-s:not(.mit-foto)", welt);
  if (!held) return;
  // Lage der Saiten im Foto takamine.webp (2200 × 1421), tiefe E-Saite oben
  const FOTO = [2200, 1421], SAITEN = [[893, 674, 2200, 23], [950, 695, 2200, 70], [1020, 715, 2200, 116], [1079, 733, 2200, 160], [1152, 745, 2200, 202], [1120, 811, 2200, 244]];
  const figur = $(".figur", held), bild = $("img", figur), karten = $$(".flug li", held);
  const svg = zeichenflaeche("saitenspiel"), spiel = new Saiten(svg, { grund: 8 });
  figur.append(svg);
  const zone = figur.appendChild(Object.assign(document.createElement("div"), { className: "griffzone" }));
  // Welches Cover auf welcher Saite wo liegt (0 am Schallloch, 0,8 am rechten Bildrand). Auf dem Handy ist nur Platz für drei.
  const WEIT = [[1, 0.665], [3, 0.5], [5, 0.365], [1, 0.25], [3, 0.065]], ENG = [[1, 0.62], [3, 0.47], [2, 0.33]];
  let bahn = [], plaetze = WEIT;
  function messen() {
    if (welt.hidden || !figur.offsetWidth || welt.classList.contains("geht")) return;
    const w = figur.getBoundingClientRect(), b = bild.getBoundingClientRect(), stil = getComputedStyle(bild), m = Math.max(b.width / FOTO[0], b.height / FOTO[1]);
    const [px, py] = stil.objectPosition.split(" ").map((v) => parseFloat(v) / 100), dx = b.left - w.left + (b.width - FOTO[0] * m) * px, dy = b.top - w.top + (b.height - FOTO[1] * m) * py;
    bahn = SAITEN.map(([x1, y1, x2, y2]) => { const weiter = 1.25; return [dx + x1 * m, dy + y1 * m, dx + (x1 + (x2 - x1) * weiter) * m, dy + (y1 + (y2 - y1) * weiter) * m]; });
    spiel.setze(bahn.map(([a, b, c, d], i) => ({ zug: [[a, b], [c, d]], dicke: DICKEN[5 - i] * 1.1, midi: OFFEN[5 - i] + [3, 2, 0, 0, 3, 3][i], seite: (i - 2.5) * 0.14 })));
    // Winkel der Hand-Seite: Zone genau über dem Griffbrett
    const [ax, ay] = [bahn[0][0], bahn[0][1]], [cx, cy] = [bahn[0][2], bahn[0][3]], [ux, uy] = [bahn[5][0], bahn[5][1]], [vx, vy] = [bahn[5][2], bahn[5][3]];
    zone.style.clipPath = `polygon(${ax}px ${ay - 26}px,${cx}px ${cy - 26}px,${vx}px ${vy + 26}px,${ux}px ${uy + 26}px)`;
    // Ein Cover, das den Titel verdecken würde, bleibt weg
    const zeilen = document.createRange(), karte = klemme(innerWidth * 0.145, 120, 236);
    zeilen.selectNodeContents($(".name", held));
    const text = [...zeilen.getClientRects()].map((r) => [r.left - w.left, r.top - w.top, r.right - w.left, r.bottom - w.top]);
    plaetze = (figur.offsetWidth < 761 && innerHeight > innerWidth ? ENG : WEIT).map(([saite, t]) => {
      const [x1, y1, x2, y2] = bahn[saite], x = misch(x1, x2, t), y = misch(y1, y2, t), r = karte * (0.36 + t * 0.96) * 0.54 + 10;
      return text.some(([a, b, c, d]) => x + r > a && x - r < c && y + r > b && y - r < d) ? null : [saite, t];
    });
    lege();
  }
  let da = 0; // 0: alle Cover im Schallloch, 1: auf ihren Plätzen
  function lege() {
    if (!bahn.length) return;
    const fort = klemme(scrollY / (held.offsetHeight * 0.85), 0, 1.2), n = karten.length;
    karten.forEach((k, i) => {
      if ((k.hidden = !plaetze[i])) return;
      const [saite, platz] = plaetze[i], [x1, y1, x2, y2] = bahn[saite], t = misch(0.06, platz, da) + fort * 0.9, g = misch(0.14, 0.36 + platz * 0.96, da);
      k.style.transform = `translate(${misch(x1, x2, t)}px,${misch(y1, y2, t)}px) translate(-50%,-50%) rotate(${-9 + i * 2.5}deg) scale(${g * (1 + fort * 0.35)})`;
      k.style.opacity = klemme(da * 6, 0, 1);
      k.style.zIndex = n - i;
    });
  }
  function ausfliegen() {
    if (da) return;
    if (ruhig()) { da = 1; return lege(); }
    const start = performance.now();
    anschlagen(spiel, 8, true);
    (function schritt(t) { const x = klemme((t - start) / 1500, 0, 1); da = 1 - (1 - x) ** 4; lege(); if (x < 1) requestAnimationFrame(schritt); })(start);
  }
  beiGroesse(figur, messen);
  addEventListener("scroll", () => { if (!welt.hidden && !Welten.schiebt && scrollY < innerHeight * 1.4) lege(); }, { passive: true });
  spiel.spielbar(zone, angetippt(spiel));
  sichtbar(held, (ja) => { if (ja) setTimeout(ausfliegen, 650); });
  tonknopf(held, spiel);
  Musik.mitschwingen.push([welt, spiel]);
});

// Titelwörter kommen einmal scharf ins Bild (aus dem Prototyp), nicht bei jeder Rückkehr
beleben.push((welt) => { let z; sichtbar(welt, (ja) => { if (ja) z ||= setTimeout(() => welt.classList.add("gesehen"), 2600); }); });
