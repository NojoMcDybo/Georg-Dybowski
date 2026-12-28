// Saiten: gerade Linien, die schwingen, wenn man sie zupft. Sie laufen aus der Gitarre im Titelfoto durch die Seite,
// immer von einem Bild bis zum nächsten. Auch zwischen zwei Welten steht eine: am Rand des Fensters, siehe 20-welten.js.
const zeichnung = (klasse) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("class", klasse); s.setAttribute("aria-hidden", "true"); return s; };
const linie = (ort, dicke) => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.style.strokeWidth = dicke; ort.append(p); return p; };

class Saite {
  static laufend = new Set();
  // punkte: Verlauf der ruhenden Saite von oben nach unten. stuecke: auf welcher Zeichnung sie von wo bis wo zu sehen ist.
  constructor(punkte, stuecke, dicke, tempo = 6) {
    Object.assign(this, { punkte, oben: punkte[0][1], unten: punkte.at(-1)[1], tempo, q: [0, 0, 0, 0, 0], v: [0, 0, 0, 0, 0], a: 0, b: 1, wann: 0 });
    this.stuecke = stuecke.map(([ort, von, bis]) => { const echo = linie(ort, dicke); echo.style.opacity = 0; return { von, bis, echo, pfad: linie(ort, dicke) }; });
    this.male(true);
  }
  x(y) {
    const p = this.punkte;
    let i = 1;
    while (i < p.length - 1 && y > p[i][1]) i++;
    return misch(p[i - 1][0], p[i][0], klemme((y - p[i - 1][1]) / (p[i][1] - p[i - 1][1] || 1), 0, 1));
  }
  // Auslenkung: fünf Teiltöne zwischen den Stellen a und b, dort hält die Saite still
  weg(y) {
    if (y <= this.a || y >= this.b) return 0;
    const u = Math.PI * (y - this.a) / (this.b - this.a);
    let s = 0;
    for (let m = 0; m < 5; m++) s += this.q[m] * Math.sin((m + 1) * u);
    return s;
  }
  // Zupfen an der Stelle y. Auf langen Saiten schwingt nur das Stück, das gerade zu sehen ist.
  zupfe(y, kraft) {
    if (ruhig()) return;
    if (!Saite.laufend.has(this)) {
      const lang = Math.min(this.unten - this.oben, innerHeight * 1.1);
      this.a = klemme(y - lang * 0.38, this.oben, this.unten - lang);
      this.b = this.a + lang;
    }
    const p = klemme((y - this.a) / (this.b - this.a), 0.06, 0.94);
    for (let m = 1; m <= 5; m++) this.q[m - 1] += 1.24 * kraft * Math.sin(m * Math.PI * p) / (m * m * Math.PI * Math.PI * p * (1 - p));
    if (!Saite.laufend.size) { Saite.zeit = performance.now(); requestAnimationFrame(Saite.takt); }
    Saite.laufend.add(this);
  }
  stille() {
    Saite.laufend.delete(this);
    this.q.fill(0);
    this.v.fill(0);
    this.male(true);
  }
  male(ruht) {
    const stark = ruht ? 0 : Math.hypot(...this.q, ...this.v);
    for (const s of this.stuecke) {
      const stellen = [s.von, s.bis];
      for (const p of this.punkte) if (p[1] > s.von && p[1] < s.bis) stellen.push(p[1]);
      if (!ruht) for (let i = 0, a = Math.max(s.von, this.a), b = Math.min(s.bis, this.b); i <= 36 && a < b; i++) stellen.push(misch(a, b, i / 36));
      stellen.sort((a, b) => a - b);
      let d = "", e = "";
      for (const y of stellen) { const x = this.x(y), w = ruht ? 0 : this.weg(y), z = d ? "L" : "M"; d += `${z}${(x + w).toFixed(1)} ${y.toFixed(1)}`; if (!ruht) e += `${z}${(x - w * 0.8).toFixed(1)} ${y.toFixed(1)}`; }
      s.pfad.setAttribute("d", d);
      if (e) s.echo.setAttribute("d", e);
      s.echo.style.opacity = klemme(stark / 10, 0, 0.4);
    }
    return stark;
  }
  static takt(t) {
    const dt = klemme((t - Saite.zeit) / 1000, 0.001, 0.04);
    Saite.zeit = t;
    for (const s of Saite.laufend) {
      for (let m = 0; m < 5; m++) {
        const w = 2 * Math.PI * s.tempo * (m + 1) * dt, k = Math.exp(-dt * (1.5 + m * 1.3)), c = Math.cos(w) * k, i = Math.sin(w) * k, q = s.q[m], v = s.v[m];
        s.q[m] = q * c - v * i;
        s.v[m] = q * i + v * c;
      }
      if (s.male() < 0.15) s.stille();
    }
    if (Saite.laufend.size) requestAnimationFrame(Saite.takt);
  }
}

// Zwischen zwei Welten ist eine Saite gespannt. Man kann sie zu sich ziehen; lässt man los, schwingt sie aus.
class Grenze {
  constructor(ort, x, klasse) {
    this.svg = zeichnung(`grenze ${klasse}`);
    this.x = x;
    this.zug = this.tempo = 0;
    ort.append(this.svg);
    this.messen();
    addEventListener("resize", () => this.messen());
  }
  messen() {
    this.hoehe = maus.matches ? innerHeight : Math.max(innerHeight, screen.height); // auf dem Handy wird das Fenster höher, wenn die Adresszeile verschwindet
    if (this.saite) Saite.laufend.delete(this.saite);
    this.svg.replaceChildren();
    this.saite = new Saite([[this.x, 0], [this.x, this.hoehe]], [[this.svg, 0, this.hoehe]], 2);
    this.zeit = linie(this.svg, 2.4); // färbt sich, solange man zieht
    this.zeit.setAttribute("pathLength", 1);
    this.zeit.setAttribute("class", "zeit");
  }
  ziehe(weit, y, dauer = 0) {
    Object.assign(this, { soll: weit, y: klemme(y, 40, this.hoehe - 40), dauer });
    if (this.gezogen) return;
    this.gezogen = performance.now();
    this.saite.stille();
    const takt = (t) => {
      if (!this.gezogen) return;
      this.tempo = (this.tempo + ((ruhig() ? 0 : this.soll) - this.zug) * 0.2) * 0.62;
      this.zug += this.tempo;
      const { x, y, zug, hoehe: h } = this, k = 26, weg = (z) => (x + zug * (z < y ? z / y : (h - z) / (h - y))).toFixed(1), d = `M${x} 0L${weg(y - k)} ${y - k}Q${(x + zug).toFixed(1)} ${y} ${weg(y + k)} ${y + k}L${x} ${h}`;
      this.saite.stuecke[0].pfad.setAttribute("d", d);
      this.saite.stuecke[0].echo.style.opacity = 0;
      const f = this.dauer ? klemme((t - this.gezogen) / this.dauer, 0, 1) : 0, da = y / h;
      this.zeit.setAttribute("d", d);
      this.zeit.style.strokeDasharray = `${f} 2`;
      this.zeit.style.strokeDashoffset = -da * (1 - f);
      requestAnimationFrame(takt);
    };
    requestAnimationFrame(takt);
  }
  // Liefert, wo und wie weit gezogen war, damit eine andere Saite den Schwung übernehmen kann
  lasse(still) {
    if (!this.gezogen) return null;
    const schwung = [this.y, this.zug];
    this.gezogen = null;
    this.zug = this.tempo = 0;
    this.zeit.style.strokeDasharray = "0 2";
    this.saite.male(true);
    if (!still) this.saite.zupfe(...schwung);
    return schwung;
  }
  uebernimm(andere) {
    const [a, b] = [this.saite, andere.saite];
    if (Saite.laufend.has(b)) { Object.assign(a, { q: [...b.q], v: [...b.v], a: b.a, b: b.b }); Saite.laufend.add(a); }
    b.stille();
  }
}

// Wo liegt ein Punkt des Fotos auf dem Bildschirm? Gilt für Bilder, die ihre Fläche füllen (object-fit: cover).
function fotolage(bild, breite, hoehe) {
  const r = bild.getBoundingClientRect(), m = Math.max(r.width / breite, r.height / hoehe), [px, py] = getComputedStyle(bild).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
  return { m, x: r.left + (r.width - breite * m) * px, y: r.top + (r.height - hoehe * m) * py, unten: r.bottom };
}

beleben.push((welt) => {
  const held = $(".held", welt), teil = $(".teil", welt), foto = held && $("[data-saiten]", held);
  if (!held || !teil) return;
  const seite = zeichnung("saiten"), vorn = foto && zeichnung("saiten auf-foto"), breit = matchMedia("(min-width:1000px) and (min-aspect-ratio:5/4)"), dicken = [1, 1.2, 1.4, 1.7, 2, 2.4];
  welt.prepend(seite);
  if (vorn) held.append(vorn);
  let saiten = [];

  function messen() {
    if (welt.hidden || !welt.offsetWidth || welt.classList.contains("geht")) return;
    for (const s of saiten) Saite.laufend.delete(s);
    seite.replaceChildren();
    vorn?.replaceChildren();
    saiten = [];
    const w = welt.getBoundingClientRect(), ende = held.getBoundingClientRect().bottom - w.top;
    // Im Titelfoto liegen sie auf den echten Saiten, vom Steg bis zum Bildrand
    let ausFoto = null, unten = ende;
    if (foto) {
      const bild = $("img", foto), d = JSON.parse(foto.dataset.saiten)[/-hoch\./.test(bild.currentSrc) ? 1 : 0], l = fotolage(bild, ...d.masse);
      unten = Math.min(l.unten - w.top, ende);
      ausFoto = d.saiten.map(([x1, y1, x2, y2]) => { const o = [l.x + x1 * l.m - w.left, l.y + y1 * l.m - w.top], u = [l.x + x2 * l.m - w.left, l.y + y2 * l.m - w.top]; return [o, [misch(o[0], u[0], (unten - o[1]) / (u[1] - o[1])), unten]]; });
    }
    // Danach laufen sie zwischen Überschrift und Inhalt weiter, bis das nächste Bild kommt
    const laeufe = [];
    if (breit.matches) {
      const links = $("h2", teil).getBoundingClientRect().right - w.left, schritt = parseFloat(getComputedStyle(teil).columnGap) / 1.46 / 5, x1 = ausFoto?.[0][1][0] ?? links, x6 = ausFoto?.[5][1][0] ?? links + schritt * 5;
      const p = devicePixelRatio, x = dicken.map((d, i) => Math.round((misch(x1, x6, i / 5) - d / 2) * p) / p + d / 2); // gleiche Abstände, scharf auf den Bildpunkten
      const kante = (el, unten) => {
        const r = el.getBoundingClientRect();
        if (el === held || el.matches(".nachbarn")) return (unten ? r.bottom : r.top) - w.top;
        const b = $$("img", el).map((i) => i.getBoundingClientRect()).filter((i) => i.height && i.left - w.left < x[5] && i.right - w.left > x[0]), z = unten ? b.at(-1)?.bottom : b[0]?.top;
        return z == null ? null : z - w.top;
      };
      let davor = held, von = null;
      for (const el of [...welt.children].filter((e) => e !== seite && e.offsetHeight)) {
        if (el.matches(".teil")) { von ??= kante(davor, true) ?? el.getBoundingClientRect().top - w.top; continue; }
        if (von != null) laeufe.push([von, kante(el, false) ?? el.getBoundingClientRect().top - w.top]);
        von = null;
        davor = el;
      }
      saiten = laeufe.flatMap(([a, b], nr) => x.map((x, i) => (nr || !ausFoto ? new Saite([[x, a], [x, b]], [[seite, a, b]], dicken[i], 6 - i * 0.3) : new Saite([...ausFoto[i], [x, b]], [[vorn, ausFoto[i][0][1], unten], [seite, unten, b]], dicken[i], 6 - i * 0.3))));
    } else if (ausFoto) saiten = ausFoto.map((z, i) => new Saite([...z, [z[1][0], ende]], [[vorn, z[0][1], unten], [seite, unten, ende]], dicken[i], 6 - i * 0.3));
  }
  let bild;
  new ResizeObserver(() => { cancelAnimationFrame(bild); bild = requestAnimationFrame(messen); }).observe(welt);
  breit.addEventListener("change", messen);
  if (foto) $("img", foto).addEventListener("load", messen);

  // Wer darüberstreicht, zupft. Bilder, Knöpfe und der Plattenspieler liegen darüber.
  const streiche = (vor, nach, kraft) => { for (const s of saiten) if (nach[1] > s.oben && nach[1] < s.unten) { const x = s.x(nach[1]); if ((vor[0] - x) * (nach[0] - x) < 0) s.zupfe(nach[1], kraft); } };
  let vor = null;
  const bewegt = (px, py, ziel) => {
    const r = seite.getBoundingClientRect(), n = [px - r.left, py - r.top];
    if (vor && !ziel.closest?.(".dreher,.cds,button,a")) streiche(vor, n, klemme(2 + Math.abs(n[0] - vor[0]) * 0.12, 3, 8));
    vor = n;
  };
  welt.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse" || Welten.schiebt) vor = null; else bewegt(e.clientX, e.clientY, e.target); });
  held.addEventListener("touchstart", () => (vor = null), { passive: true });
  held.addEventListener("touchmove", (e) => { if (!Welten.schiebt) bewegt(e.touches[0].clientX, e.touches[0].clientY, e.target); }, { passive: true });

  // Beim ersten Blick einmal leise anschlagen: So sieht man, dass sich die Saiten bewegen lassen
  if (foto) setTimeout(() => saiten.slice(0, 6).forEach((s, i) => setTimeout(() => s.zupfe(misch(s.oben, unterFoto(), 0.6), 6), (5 - i) * 45)), 900);
  const unterFoto = () => held.offsetHeight;
});
