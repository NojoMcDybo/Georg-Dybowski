// Der Plattenspieler bei den CDs: Er spielt die Hörproben. Rillen, Tonarm und Teller sind schlicht gezeichnet, Maße in Breiten des Gehäuses.
const TISCH = { mitte: [0.42, 0.41], lager: [0.9, 0.14], arm: 0.54, platte: 0.366 };
const ABSTAND = Math.hypot(TISCH.lager[0] - TISCH.mitte[0], TISCH.lager[1] - TISCH.mitte[1]);
const RICHTUNG = Math.atan2(TISCH.lager[0] - TISCH.mitte[0], TISCH.mitte[1] - TISCH.lager[1]), NADEL = Math.atan2(27, 324);
// Kosinussatz: Wie weit muss der Arm schwenken, damit die Nadel im Abstand r von der Tellermitte steht?
const armWinkel = (r) => RICHTUNG - Math.acos(klemme((ABSTAND ** 2 + TISCH.arm ** 2 - r * r) / (2 * ABSTAND * TISCH.arm), -1, 1)) - NADEL;
const armRadius = (w) => Math.sqrt(Math.max(0, ABSTAND ** 2 + TISCH.arm ** 2 - 2 * ABSTAND * TISCH.arm * Math.cos(RICHTUNG - w - NADEL)));
// Jede Hörprobe hat ihr eigenes Band in der Rille, dazwischen bleibt ein glatter Ring
const band = (k, n) => { const a = TISCH.platte * 0.95, i = TISCH.platte * 0.45, b = (a - i) / Math.max(1, n); return [a - k * b, a - (k + 1) * b + b * 0.1]; };

function maleRillen(c, nr) {
  const x = c.getContext("2d"), m = c.width / 2, n = Musik.platten[nr].proben.length || 1, e = m / TISCH.platte;
  x.clearRect(0, 0, c.width, c.width);
  x.strokeStyle = "rgba(255,255,255,.2)";
  x.lineWidth = 1.5;
  for (let k = 0; k < n; k++) for (let [a, i] = band(k, n), r = a * e; r >= i * e; r -= 9) { x.beginPath(); x.arc(m, m, r, 0, 7); x.stroke(); }
}

beleben.push((welt) => {
  const platz = $(".dreher", welt);
  if (!platz) return;
  const teller = $(".teller", platz), platte = $(".platte", teller), etikett = $("img", platte), arm = $(".arm", platz), schwenk = $(".arm-dreh", arm), fuss = $(".dreher-fuss", platz), start = $(".start", fuss);
  const dreht = platte.animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 1800, iterations: Infinity });
  dreht.pause();
  let zieht = false, tempo = 0, bild;

  // Anlaufen und Auslaufen wie ein echter Teller
  function drehe(an) {
    if (drehe.an === an) return;
    drehe.an = an;
    cancelAnimationFrame(bild);
    if (ruhig()) return dreht.pause();
    const von = tempo, start = performance.now(), dauer = an ? 500 : 900;
    if (an) dreht.play();
    (function schritt(t) { const x = klemme((t - start) / dauer, 0, 1); tempo = misch(von, an ? 1 : 0, 1 - (1 - x) ** 2); dreht.playbackRate = Math.max(0.001, tempo); if (x < 1) bild = requestAnimationFrame(schritt); else if (!an) dreht.pause(); })(start);
  }
  const schwenke = (w, dauer = 0) => { schwenk.style.transition = `transform ${dauer}ms ${dauer > 320 ? "cubic-bezier(.45,.05,.3,1)" : "linear"}`; schwenk.style.transform = `rotate(${(w * 180) / Math.PI}deg)`; };
  const spur = (probe, anteil) => { const [a, i] = band(probe, Musik.platten[D.liegt].proben.length); return armWinkel(misch(a, i, anteil)); };

  const D = {
    welt, liegt: -1, imBild: false,
    lege(nr) {
      platte.classList.remove("weg");
      if (nr === D.liegt) return;
      D.liegt = nr;
      dreht.currentTime = 0;
      maleRillen($("canvas", platte), nr);
      etikett.src = Musik.platten[nr].cover;
    },
    // Arm zur Seite, die alte Platte zurück in ihre Hülle, die neue aus ihrer Hülle auf den Teller
    async tausche(nr) {
      schwenke(0, 260);
      drehe(false);
      if (ruhig()) return;
      // am Teller gemessen, denn die Platte selbst steht meistens schräg
      const t = teller.getBoundingClientRect(), hier = { left: t.left + t.width * 0.025, top: t.top + t.width * 0.025, width: t.width * 0.95 }, steht = parseFloat(getComputedStyle(platte).rotate) || 0;
      platte.classList.add("weg");
      const fliege = async (n, hin) => {
        const h = $(`.cd[data-nr="${n}"] .scheibe`, welt)?.getBoundingClientRect(), da = h?.width && h.bottom > 0 && h.top < innerHeight, f = machen("div", "platte fliegt"), c = f.appendChild(machen("canvas"));
        c.width = c.height = 720;
        maleRillen(c, n);
        const bildchen = f.appendChild(Object.assign(new Image(), { src: Musik.platten[n].cover, alt: "" }));
        if (!hin) bildchen.animate([{ rotate: `${steht > 180 ? steht - 360 : steht}deg` }, { rotate: "0deg" }], { duration: 480, fill: "both" });
        Object.assign(f.style, { left: `${hier.left}px`, top: `${hier.top}px`, width: `${hier.width}px` });
        welt.append(f);
        const wege = [da ? { transform: `translate(${h.left - hier.left}px,${h.top - hier.top}px) scale(${h.width / hier.width})` } : { opacity: 0 }, da ? { transform: "none" } : { opacity: 1 }];
        await Promise.race([f.animate(hin ? wege : wege.reverse(), { duration: 480, easing: "cubic-bezier(.4,.1,.2,1)", fill: "both" }).finished, new Promise((r) => setTimeout(r, 850))]).catch(() => {});
        f.remove();
      };
      fliege(D.liegt, false);
      await fliege(nr, true);
    },
    async setzeNadel(probe, anteil) {
      const dauer = ruhig() ? 0 : 420;
      drehe(true);
      schwenke(spur(probe, anteil), dauer);
      await new Promise((r) => setTimeout(r, dauer));
    },
    beschrifte() {
      const nr = Musik.fliegt ?? D.liegt, cd = Musik.platten[nr], s = nr === Musik.nr && cd.proben[Musik.probe];
      const laeuft = !!s && Musik.spielt;
      $("b", fuss).textContent = s ? s.titel : cd.titel;
      $("span", fuss).textContent = s ? cd.titel : cd.mit;
      start.classList.toggle("spielt", laeuft);
      start.setAttribute("aria-label", laeuft ? "Platte anhalten" : `Platte abspielen: ${cd.titel}`);
      for (const h of $$(".cd", welt)) h.classList.toggle("leer", +h.dataset.nr === nr); // die Platte auf dem Teller fehlt in ihrer Hülle
    },
  };
  Musik.dreher.push(D);

  Musik.hoerer.add(() => {
    if (Musik.nr >= 0 && Musik.fliegt !== Musik.nr) D.lege(Musik.nr);
    if (D.liegt === Musik.nr && Musik.probe >= 0) drehe(Musik.spielt); else { drehe(false); if (!Musik.fliegt) schwenke(0, 500); }
    D.beschrifte();
  });
  Musik.audio.addEventListener("timeupdate", () => { if (!zieht && !Musik.wartet && Musik.probe >= 0 && Musik.audio.duration && D.liegt === Musik.nr) schwenke(spur(Musik.probe, Musik.audio.currentTime / Musik.audio.duration), D.imBild ? 300 : 0); });
  new IntersectionObserver((e) => { D.imBild = e.at(-1).isIntersecting; if (Musik.probe >= 0) Musik.melde(); }, { threshold: 0.4 }).observe(platz);

  // Zu Beginn liegt die erste CD der Liste bereit. Kommt man mit laufender Musik, liegt die.
  D.lege(Musik.nr >= 0 ? Musik.nr : +$(".cd [data-auflegen]", welt).dataset.auflegen);
  D.beschrifte();

  // Der Knopf oder ein Tippen auf den Teller: Musik an und aus
  const anAus = () => (D.liegt === Musik.nr && Musik.probe >= 0 ? Musik.wechseln() : Musik.starte(D.liegt, 0));
  start.addEventListener("click", anAus);
  teller.addEventListener("click", anAus);

  // Tonarm ziehen und irgendwo aufsetzen
  arm.addEventListener("pointerdown", (e) => {
    if (!e.target.closest(".arm-dreh")) return;
    e.preventDefault();
    zieht = true;
    arm.setPointerCapture(e.pointerId);
    const r = $(".dreher-bild", platz).getBoundingClientRect(), px = r.left + r.width * TISCH.lager[0], py = r.top + r.width * TISCH.lager[1];
    const zu = (z) => Math.atan2(px - z.clientX, z.clientY - py), jetzt = new DOMMatrix(getComputedStyle(schwenk).transform), versatz = zu(e) - Math.atan2(jetzt.b, jetzt.a);
    let w = 0, bewegt = false;
    const ziehe = (z) => { w = klemme(zu(z) - versatz, -0.02, armWinkel(TISCH.platte * 0.44)); bewegt = true; schwenke(w); };
    const los = () => {
      arm.removeEventListener("pointermove", ziehe);
      zieht = false;
      const rad = armRadius(w), n = Musik.platten[D.liegt].proben.length;
      if (!bewegt) return anAus();
      if (rad > TISCH.platte) return Musik.probe >= 0 ? Musik.aus() : schwenke(0, 300);
      let k = 0;
      while (k < n - 1 && rad < band(k, n)[1]) k++;
      const [a, i] = band(k, n), anteil = klemme((a - rad) / (a - i), 0, 0.98);
      if (D.liegt === Musik.nr && k === Musik.probe) { Musik.springe(anteil); if (Musik.audio.paused) Musik.wechseln(); } else Musik.starte(D.liegt, k, { anteil });
    };
    arm.addEventListener("pointermove", ziehe);
    arm.addEventListener("pointerup", los, { once: true });
    arm.addEventListener("pointercancel", los, { once: true });
  });
});
