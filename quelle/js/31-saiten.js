// Eine Gruppe gezeichneter Saiten. Jede Saite ist ein Streckenzug; zupft man sie, schwingt sie in ihren
// ersten fünf Teiltönen aus, je nachdem, wo sie angezupft wurde.
class Saiten {
  constructor(svg, { grund = 7, breite = 1 } = {}) { this.svg = svg; this.grund = grund; this.breite = breite; this.liste = []; this.laeuft = false; this.beimZupfen = null; }

  // linien: [{ zug: [[x, y], …], dicke, midi }]
  setze(linien) {
    while (this.svg.lastChild) this.svg.lastChild.remove();
    this.liste = linien.map((l, nr) => {
      const p = [];
      let laenge = 0;
      const teile = l.zug.slice(1).map((b, i) => { const a = l.zug[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); laenge += d; return { a, b, d }; });
      // Gleichmäßige Stützpunkte, dazu jede Ecke des Zuges, damit Bögen rund bleiben
      const n = klemme(Math.round(laenge / 22), 24, 110), stellen = Array.from({ length: n + 1 }, (_, i) => (i / n) * laenge);
      let summe = 0;
      for (const t of teile) stellen.push((summe += t.d));
      stellen.sort((a, b) => a - b);
      let k = 0, vor = 0, letzte = -1;
      for (const s of stellen) {
        if (s - letzte < 0.5 || s > laenge) continue;
        letzte = s;
        while (k < teile.length - 1 && s > vor + teile[k].d) vor += teile[k++].d;
        const { a, b, d } = teile[k], t = d ? (s - vor) / d : 0, u = s / laenge;
        p.push({ x: misch(a[0], b[0], t), y: misch(a[1], b[1], t), nx: -(b[1] - a[1]) / (d || 1), ny: (b[0] - a[0]) / (d || 1), f: [1, 2, 3, 4, 5].map((m) => Math.sin(m * Math.PI * u)) });
      }
      const pfade = [0, 1].map((g) => { const e = document.createElementNS("http://www.w3.org/2000/svg", "path"); e.style.strokeWidth = l.dicke * this.breite; if (l.farbe) e.style.stroke = l.farbe; if (g) e.style.opacity = 0; this.svg.append(e); return e; });
      const s = { nr, ...l, laenge, p, teile, pfade, q: [0, 0, 0, 0, 0], v: [0, 0, 0, 0, 0], tempo: this.grund * (1 - nr * 0.05), wann: 0 };
      this.male(s, true);
      return s;
    });
  }

  male(s, ruhe) {
    let a = "", b = "";
    for (const [i, p] of s.p.entries()) {
      let d = 0;
      if (!ruhe) for (let m = 0; m < 5; m++) d += s.q[m] * p.f[m];
      a += `${i ? "L" : "M"}${(p.x + p.nx * d).toFixed(1)} ${(p.y + p.ny * d).toFixed(1)}`;
      if (!ruhe) b += `${i ? "L" : "M"}${(p.x - p.nx * d * 0.8).toFixed(1)} ${(p.y - p.ny * d * 0.8).toFixed(1)}`;
    }
    s.pfade[0].setAttribute("d", a);
    const stark = ruhe ? 0 : Math.hypot(...s.q, ...s.v);
    s.pfade[1].style.opacity = klemme(stark / 9, 0, 0.42);
    if (!ruhe) s.pfade[1].setAttribute("d", b);
    return stark;
  }

  zupfe(nr, wo = 0.3, kraft = 8, { still = false, spaeter = 0 } = {}) {
    const s = this.liste[nr];
    if (!s) return;
    if (!ruhig()) {
      const los = () => { const p = klemme(wo, 0.04, 0.96); for (let m = 1; m <= 5; m++) s.q[m - 1] += (2 * kraft) / (m * m * Math.PI * Math.PI * p * (1 - p)) * Math.sin(m * Math.PI * p) * 0.62; this.los(); };
      spaeter ? setTimeout(los, spaeter * 1000) : los();
    }
    if (!still && s.midi) Ton.zupfe(s.midi, klemme(kraft / 14, 0.15, 1), spaeter, s.seite || 0);
    this.beimZupfen?.(nr, wo, kraft);
  }

  los() { if (this.laeuft) return; this.laeuft = true; this.t = performance.now(); requestAnimationFrame((t) => this.schritt(t)); }
  schritt(t) {
    const dt = klemme((t - this.t) / 1000, 0.001, 0.04);
    this.t = t;
    let lebt = false;
    for (const s of this.liste) {
      if (!s.q.some((x) => x) && !s.v.some((x) => x)) continue;
      for (let m = 0; m < 5; m++) {
        const w = 2 * Math.PI * s.tempo * (m + 1) * dt, k = Math.exp(-dt * (0.95 + m * 1.05)), c = Math.cos(w) * k, i = Math.sin(w) * k, q = s.q[m], v = s.v[m];
        s.q[m] = q * c - v * i;
        s.v[m] = q * i + v * c;
      }
      if (this.male(s) < 0.12) { s.q.fill(0); s.v.fill(0); this.male(s, true); } else lebt = true;
    }
    if (lebt) requestAnimationFrame((z) => this.schritt(z)); else this.laeuft = false;
  }

  // Dauerhaftes Mitschwingen zur Musik: pegel je Saite, 0 bis 1
  treibe(pegel) {
    let etwas = false;
    this.liste.forEach((s, i) => { const p = pegel[i] || 0; if (p > 0.05) { s.v[0] += (Math.random() - 0.5) * p * 5; s.v[1] += (Math.random() - 0.5) * p * 4; s.v[2] += (Math.random() - 0.5) * p * 3; etwas = true; } });
    if (etwas) this.los();
  }

  // Bewegung des Zeigers von a nach b: Welche Saiten hat sie gekreuzt?
  streiche(ax, ay, bx, by) {
    const weit = Math.hypot(bx - ax, by - ay);
    if (weit < 0.5) return;
    const jetzt = performance.now(), treffer = [];
    for (const s of this.liste) {
      if (jetzt - s.wann < 70) continue;
      let vor = 0;
      for (const { a, b, d } of s.teile) {
        const rx = b[0] - a[0], ry = b[1] - a[1], sx = bx - ax, sy = by - ay, nen = rx * sy - ry * sx;
        if (nen) {
          const t = ((ax - a[0]) * sy - (ay - a[1]) * sx) / nen, u = ((ax - a[0]) * ry - (ay - a[1]) * rx) / nen;
          if (t >= 0 && t <= 1 && u >= 0 && u <= 1) { treffer.push([u, s, (vor + t * d) / s.laenge]); break; }
        }
        vor += d;
      }
    }
    for (const [u, s, wo] of treffer.sort((x, y) => x[0] - y[0])) { s.wann = jetzt; this.zupfe(s.nr, wo, klemme(3 + weit * 0.22, 4, 13), { spaeter: u * 0.012 }); }
  }

  // Zeiger über einem Bereich verfolgen. Auf dem Handy bleibt senkrechtes Wischen das normale Scrollen.
  spielbar(bereich, tippen) {
    bereich.classList.add("spielbar");
    let vor = null;
    const ort = (e) => { const r = this.svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    bereich.addEventListener("pointermove", (e) => {
      if (Welten.schiebt) return void (vor = null);
      for (const x of e.getCoalescedEvents?.() || [e]) { const n = ort(x); if (vor) this.streiche(...vor, ...n); vor = n; }
    });
    // Mit dem Finger zählt erst das Antippen. Wer nur über die Saiten scrollt, soll nicht plötzlich Ton haben.
    let finger = false;
    const tippe = (e) => { if (tippen && !e.target.closest("a,button")) tippen(...ort(e)); };
    bereich.addEventListener("pointerdown", (e) => { vor = ort(e); finger = e.pointerType !== "mouse"; if (!finger) tippe(e); });
    bereich.addEventListener("click", (e) => { if (finger) tippe(e); });
    for (const t of ["pointerleave", "pointercancel"]) bereich.addEventListener(t, () => { vor = null; });
  }
}
