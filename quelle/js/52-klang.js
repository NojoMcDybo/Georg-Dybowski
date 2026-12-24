// ChamberJazz: drei Stimmen, die sich umeinander legen. Jede ist ein Bündel aus Saiten.
// Der Zeiger führt eine Linie, die anderen antworten später. Läuft Musik, schwingen sie mit ihr.
beleben.push((welt) => {
  const feld = $(".stimmen", welt);
  if (!feld) return;
  const c = $("canvas", feld), x = c.getContext("2d"), namen = $$("li", feld);
  const STIMMEN = [
    { farbe: "246,206,142", faeden: 5, dick: 1.1, lage: 0.2, hub: 0.17, k: 2.1, w: 0.31, ph: 0, traege: 0.13, band: [0, 1] },
    { farbe: "226,152,74", faeden: 6, dick: 1.35, lage: 0.5, hub: 0.24, k: 1.55, w: -0.24, ph: 2.2, traege: 0.055, band: [2, 3] },
    { farbe: "164,88,46", faeden: 4, dick: 2.3, lage: 0.8, hub: 0.15, k: 0.95, w: 0.17, ph: 4.1, traege: 0.028, band: [4, 5] },
  ];
  let b = 0, h = 0, da = false, zeiger = null, vorn = -1, links = 0;
  for (const s of STIMMEN) Object.assign(s, { px: 0, py: 0, zug: 0, laut: 0, hell: 1 });
  function messen() {
    if (!feld.clientWidth) return;
    const d = Math.min(2, devicePixelRatio);
    b = feld.clientWidth; h = feld.clientHeight;
    c.width = b * d; c.height = h * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    links = Math.max(...namen.map((n) => n.offsetLeft + n.offsetWidth)) + parseFloat(getComputedStyle($("ul", feld)).left) + 20;
    male(performance.now());
  }
  function male(t) {
    const z = t / 1000, weite = klemme(b / 140, 4, 10);
    x.clearRect(0, 0, b, h);
    x.lineCap = "round";
    STIMMEN.forEach((s, i) => {
      const y0 = namen[i] ? namen[i].offsetTop + namen[i].offsetHeight / 2 : h * s.lage;
      if (zeiger) { s.px += (zeiger[0] - s.px) * s.traege; s.py += (zeiger[1] - s.py) * s.traege; }
      s.zug += ((zeiger ? 0.82 : 0) - s.zug) * 0.05;
      s.laut += (Math.max(Musik.pegel[s.band[0]], Musik.pegel[s.band[1]]) - s.laut) * 0.22;
      s.hell += ((vorn < 0 || vorn === i ? 1 : 0.28) - s.hell) * 0.12;
      for (let f = 0; f < s.faeden; f++) {
        const q = f / (s.faeden - 1) - 0.5;
        let vx = 0, vy = 0;
        x.beginPath();
        for (let px = links; px <= b + 24; px += weite) {
          const u = (px - links) / Math.max(1, b - links), auf = 1 - Math.exp(-u * 7), breite = 7 + 26 * Math.abs(Math.sin(u * 5.2 + s.ph + z * 0.22));
          // Die Stimmen tauschen im Lauf die Plätze, deshalb schwingt auch die Mittellinie
          let y = misch(y0, h * (0.5 + (s.lage - 0.5) * Math.cos(u * 6.1 + s.ph * 0.18 + z * 0.09)), auf);
          y += auf * h * s.hub * (Math.sin(u * Math.PI * 2 * s.k + z * s.w * 2.4 + s.ph) + 0.42 * Math.sin(u * Math.PI * 4.7 * s.k - z * s.w * 3.1 + f * 0.07));
          y += auf * q * breite;
          if (s.zug > 0.01) { const e = Math.exp(-(((px - s.px) / (b * 0.13)) ** 2)) * s.zug; y = misch(y, s.py + q * 34 + (i - 1) * 10, e); }
          if (s.laut > 0.02) y += auf * s.laut * h * 0.07 * Math.sin(px * (0.115 - i * 0.032) + z * (15 - i * 4) + f * 0.6) * Math.sin(u * Math.PI);
          y = h / 2 + (h / 2 - 6) * Math.tanh((y - h / 2) / (h * 0.42)); // bleibt weich im Bild
          if (px === links) x.moveTo(px, y); else x.quadraticCurveTo(vx, vy, (vx + px) / 2, (vy + y) / 2);
          vx = px; vy = y;
        }
        x.strokeStyle = `rgba(${s.farbe},${(0.9 - Math.abs(q) * 0.75) * s.hell})`;
        x.lineWidth = s.dick * (1 + s.laut * 0.8);
        x.stroke();
      }
    });
  }
  function schritt(t) { if (!da || welt.hidden) return; male(t); requestAnimationFrame(schritt); }
  beiGroesse(feld, messen);
  sichtbar(feld, (ja) => { const vorher = da; da = ja && !ruhig(); if (da && !vorher) requestAnimationFrame(schritt); });
  feld.addEventListener("pointermove", (e) => { const r = feld.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top]; if (!zeiger) for (const s of STIMMEN) if (s.zug < 0.05) { s.px = p[0]; s.py = p[1]; } zeiger = p; vorn = namen.findIndex((n) => { const k = n.getBoundingClientRect(); return e.clientX < k.right + 24 && e.clientY > k.top - 14 && e.clientY < k.bottom + 14; }); });
  for (const t of ["pointerleave", "pointercancel"]) feld.addEventListener(t, () => { zeiger = null; vorn = -1; });
});
