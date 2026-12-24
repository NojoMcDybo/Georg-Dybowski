// Der Plattenspieler: Teller, gezeichnete Rillen, Tonarm. Maße in Breiten des Gehäuses.
const TISCH = { mitte: [0.42, 0.41], lager: [0.9, 0.14], arm: 0.54, platte: 0.366 };
const ABSTAND = Math.hypot(TISCH.lager[0] - TISCH.mitte[0], TISCH.lager[1] - TISCH.mitte[1]);
const RICHTUNG = Math.atan2(TISCH.lager[0] - TISCH.mitte[0], TISCH.mitte[1] - TISCH.lager[1]), NADEL = Math.atan2(27, 324);
// Kosinussatz: Wie weit muss der Arm schwenken, damit die Nadel im Abstand r von der Tellermitte steht?
const armWinkel = (r) => RICHTUNG - Math.acos(klemme((ABSTAND ** 2 + TISCH.arm ** 2 - r * r) / (2 * ABSTAND * TISCH.arm), -1, 1)) - NADEL;
const armRadius = (w) => Math.sqrt(Math.max(0, ABSTAND ** 2 + TISCH.arm ** 2 - 2 * ABSTAND * TISCH.arm * Math.cos(RICHTUNG - w - NADEL)));
// Jedes Stück hat sein eigenes Band in der Rille
const band = (k, n) => { const a = TISCH.platte * 0.958, i = TISCH.platte * 0.43, b = (a - i) / Math.max(1, n); return [a - k * b - b * 0.03, a - (k + 1) * b + b * 0.07]; };

function maleRillen(c, nr) {
  const x = c.getContext("2d"), m = c.width / 2, n = Musik.platten[nr].proben.length || 1, e = m / TISCH.platte;
  let z = nr * 7919 + 17;
  const zufall = () => ((z = (z * 16807) % 2147483647) / 2147483647);
  x.clearRect(0, 0, c.width, c.width);
  x.fillStyle = "#12110F";
  x.beginPath(); x.arc(m, m, m - 1, 0, 7); x.fill();
  let laut = 0.5;
  for (let r = m - 4; r > m * 0.385; r -= 1.25) {
    const stelle = Array.from({ length: n }, (_, k) => band(k, n)).some(([a, i]) => r < a * e && r > i * e);
    laut += (zufall() - 0.5) * 0.3 + (0.5 - laut) * 0.08;
    x.strokeStyle = stelle ? `rgba(255,248,232,${0.03 + klemme(laut, 0, 1) * 0.085})` : "rgba(0,0,0,.5)";
    x.lineWidth = stelle ? 0.75 : 1.25;
    x.beginPath(); x.arc(m, m, r, 0, 7); x.stroke();
  }
  // Ein Hauch Schlag im Vinyl, damit man die Drehung auch neben dem Etikett sieht
  const v = x.createConicGradient(zufall() * 6, m, m);
  for (const [s, f] of [[0, 0], [0.18, 0.05], [0.4, 0], [0.62, 0.035], [0.85, 0], [1, 0]]) v.addColorStop(s, `rgba(255,250,240,${f})`);
  x.fillStyle = v;
  x.beginPath(); x.arc(m, m, m - 3, 0, 7); x.fill();
}

beleben.push((welt) => {
  const platz = $(".dreher", welt);
  if (!platz || !Musik.platten.length) return;
  const teil = $(".platten", welt), teller = $(".teller", platz), platte = $(".scheibe", teller), etikett = $(".etikett", platte), arm = $(".arm", platz), schwenk = $(".arm-dreh", arm), auslage = $(".auslage", welt);
  const dreht = platte.animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 1800, iterations: Infinity });
  dreht.pause();
  let liegt = -1, zieht = false, tempo = 0;

  // Anlaufen und Auslaufen wie ein echter Teller
  function drehe(an) {
    const von = tempo, start = performance.now(), dauer = an ? 700 : 1100;
    cancelAnimationFrame(drehe.bild);
    if (ruhig()) return dreht.pause();
    if (an) dreht.play();
    (function schritt(t) { const x = klemme((t - start) / dauer, 0, 1); tempo = misch(von, an ? 1 : 0, 1 - (1 - x) ** 2); dreht.playbackRate = Math.max(0.001, tempo); if (x < 1) drehe.bild = requestAnimationFrame(schritt); else if (!an) dreht.pause(); })(start);
  }
  const schwenke = (w, dauer = 0) => { schwenk.style.transition = `transform ${dauer}ms ${dauer > 320 ? "cubic-bezier(.45,.05,.3,1)" : "linear"}`; schwenk.style.transform = `rotate(${(w * 180) / Math.PI}deg)`; };
  const spur = (probe, anteil) => { const [a, i] = band(probe, Musik.platten[Musik.nr].proben.length); return armWinkel(misch(a, i, anteil)); };

  function zeigeInfo(nr) {
    const neu = $(`.platte[data-nr="${nr}"] .platteninfo`, welt).cloneNode(true);
    auslage.replaceChildren(neu);
    if (!ruhig()) neu.animate([{ opacity: 0, transform: "translateX(-22px)" }, { opacity: 1, transform: "none" }], { duration: 480, easing: AN });
    zeigeStand();
  }

  const D = Musik.dreher = {
    imBild: false,
    waehlbar: () => !welt.hidden && !!platz.offsetParent,
    ort: () => { const r = platz.getBoundingClientRect(), d = r.width * TISCH.platte * 2; return new DOMRect(r.left + r.width * TISCH.mitte[0] - d / 2, r.top + r.width * TISCH.mitte[1] - d / 2, d, d); },
    insBild() { const r = platz.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 10) { const ziel = scrollY + (r.height > innerHeight - 110 ? r.top - 96 : r.bottom > innerHeight - 10 ? r.bottom - innerHeight + 24 : r.top - 110); scrollTo({ top: ziel, behavior: ruhig() ? "instant" : "smooth" }); } },
    // Alte Platte zurück in ihre Hülle, Arm zur Seite
    nimmAb(vorher) {
      schwenke(0, 420);
      drehe(false);
      if (liegt < 0) return;
      const h = $(`.faecher [data-nr="${vorher}"]`, welt);
      platte.classList.add("weg");
      zeigeInfo(Musik.nr);
      if (h?.offsetParent) fliege(vorher, D.ort, () => $(".scheibe", h).getBoundingClientRect(), { dauer: 560, hub: 0.12, drehung: 20 }).then(() => { if (Musik.nr !== vorher) h.classList.remove("leer"); });
      else h?.classList.remove("leer");
    },
    lege(nr) {
      liegt = nr;
      maleRillen($(".rille", platte), nr);
      etikett.src = Musik.platten[nr].cover;
      platte.classList.remove("weg");
      for (const h of $$(".faecher [data-nr]", welt)) h.classList.toggle("leer", +h.dataset.nr === nr);
      zeigeInfo(nr);
    },
    async setzeNadel(probe, ab) {
      const d = Musik.platten[Musik.nr].proben[probe].dauer || 60, dauer = ruhig() ? 0 : 640;
      drehe(true);
      arm.classList.add("hoch");
      schwenke(spur(probe, klemme(ab / d, 0, 1)), dauer);
      await new Promise((r) => setTimeout(r, dauer));
      arm.classList.remove("hoch");
      await new Promise((r) => setTimeout(r, ruhig() ? 0 : 150));
    },
  };

  Musik.hoerer.add(() => {
    platz.classList.toggle("laeuft", Musik.spielt);
    if (Musik.probe < 0) { if (Musik.audio.paused) { drehe(false); schwenke(0, 700); } } else drehe(Musik.spielt);
  });
  Musik.audio.addEventListener("timeupdate", () => { if (!zieht && Musik.probe >= 0 && Musik.audio.duration && D.imBild) schwenke(spur(Musik.probe, Musik.audio.currentTime / Musik.audio.duration), 300); });
  new IntersectionObserver((e) => { D.imBild = e.at(-1).isIntersecting; if (Musik.probe >= 0) Musik.melde(); }, { threshold: 0.3 }).observe(platz);

  // Zu Beginn liegt die mittlere Platte schon bereit. Kommt man mit laufender Musik, liegt die.
  if (Musik.nr < 0) Musik.nr = Math.floor(Musik.platten.length / 2);
  D.lege(Musik.nr);
  if (Musik.probe >= 0) schwenke(spur(Musik.probe, Musik.audio.currentTime / (Musik.audio.duration || 60)));

  // Teller antippen: Musik an und aus
  teller.addEventListener("click", () => (Musik.probe >= 0 ? Musik.wechseln() : Musik.starte(liegt, 0)));

  // Tonarm ziehen und irgendwo aufsetzen
  arm.addEventListener("pointerdown", (e) => {
    if (!e.target.closest(".arm-dreh") || !Musik.platten[liegt].proben.length) return;
    e.preventDefault();
    zieht = true;
    arm.setPointerCapture(e.pointerId);
    arm.classList.add("hoch");
    const r = platz.getBoundingClientRect(), px = r.left + r.width * TISCH.lager[0], py = r.top + r.width * TISCH.lager[1];
    const zu = (z) => Math.atan2(px - z.clientX, z.clientY - py), aktuell = new DOMMatrix(getComputedStyle(schwenk).transform), versatz = zu(e) - Math.atan2(aktuell.b, aktuell.a);
    let w = 0, bewegt = false;
    const ziehe = (z) => { w = klemme(zu(z) - versatz, -0.02, armWinkel(TISCH.platte * 0.42)); bewegt = true; schwenke(w); };
    const los = () => {
      arm.removeEventListener("pointermove", ziehe);
      arm.classList.remove("hoch");
      zieht = false;
      const rad = armRadius(w), n = Musik.platten[liegt].proben.length;
      if (!bewegt) return Musik.probe >= 0 ? Musik.wechseln() : void Musik.starte(liegt, 0);
      if (rad > TISCH.platte) return Musik.aus();
      let k = 0;
      while (k < n - 1 && rad < band(k, n)[1]) k++;
      const [a, i] = band(k, n), anteil = klemme((a - rad) / (a - i), 0, 0.98);
      if (k === Musik.probe) { Musik.springe(anteil); if (Musik.audio.paused) Musik.wechseln(); } else Musik.starte(liegt, k, { ab: anteil * (Musik.platten[liegt].proben[k].dauer || 60) });
    };
    arm.addEventListener("pointermove", ziehe);
    arm.addEventListener("pointerup", los, { once: true });
    arm.addEventListener("pointercancel", los, { once: true });
  });
});

// --- Der Fächer aus dem Prototyp ---
beleben.push((welt) => {
  const f = $(".faecher", welt), teil = $(".platten", welt);
  if (!f || !Musik.platten.length) return;
  const ul = f.appendChild(machen("ul")), text = machen("p", "faecher-text"), name = text.appendChild(machen("b")), mit = text.appendChild(machen("span"));
  text.setAttribute("aria-hidden", "true");
  f.after(text);
  const alle = Musik.platten.map((p, nr) => {
    const li = ul.appendChild(machen("li")), k = li.appendChild(machen("button", "huelle")), b = new Image();
    li.dataset.nr = nr;
    li.classList.toggle("leer", nr === Musik.nr);
    k.type = "button";
    k.setAttribute("aria-label", `${p.titel}, ${p.mit}, auflegen`);
    b.src = p.cover; b.alt = ""; b.className = "huelle-bild"; b.draggable = false; b.loading = "lazy";
    k.append(scheibe(nr), b);
    return li;
  });
  let sicht = alle, fokus = -2, wartet, // -1: keine Hülle vorn, -2: noch nicht eingerichtet
     rollt = false, offen = false, gemessen = 0;
  const klein = matchMedia("(max-width:899px),(hover:none)");

  function lege() {
    const n = sicht.length, c = gemessen;
    if (rollt) {
      const schritt = c * 0.6, p = f.scrollLeft / schritt;
      sicht.forEach((li, i) => {
        const d = i - p, a = klemme(d, -1, 1), weit = Math.abs(d);
        li.firstChild.style.transform = `translateX(${a * c * 0.24}px) perspective(${c * 4}px) translateZ(${-Math.min(1, weit) * c * 0.5}px) rotateY(${-a * 46}deg)`;
        li.style.zIndex = 100 - Math.round(weit * 10);
      });
      const naechste = klemme(Math.round(p), 0, n - 1);
      if (naechste !== fokus) zeige(naechste);
      return;
    }
    const weite = Math.min(c * 0.58, (f.clientWidth - c * 1.35) / Math.max(1, n - 1));
    sicht.forEach((li, i) => {
      const off = i - (n - 1) / 2, d = i - fokus, schub = fokus < 0 || !d ? 0 : Math.sign(d) * c * 0.17 * Math.max(0, 1 - Math.abs(d) / 5), x = offen ? off * weite : off * 5;
      li.style.transform = i === fokus ? `translateX(${x}px) translateZ(130px) translateY(-8px) scale(1.12)` : `translateX(${x + schub}px) translateZ(${-Math.abs(off) * 24}px) rotateY(${offen ? -off * 7 : 0}deg) scale(.94)`;
      li.style.zIndex = i === fokus ? 200 : 50 + Math.round(n - Math.abs(off));
    });
  }
  // Unter dem Fächer steht die Hülle vorn, sonst die Platte, die gerade aufliegt (falls sie zur Auswahl gehört)
  function beschrifte() {
    const li = sicht[fokus] || sicht.find((x) => +x.dataset.nr === Musik.nr), p = Musik.platten[li?.dataset.nr];
    name.textContent = p?.titel || "";
    mit.textContent = p?.mit || "";
  }
  function zeige(i) {
    if (i === fokus) return;
    sicht[fokus]?.classList.remove("lugt");
    fokus = i;
    alle.forEach((li) => (li.firstChild.tabIndex = -1));
    (sicht[i] || sicht[Math.floor(sicht.length / 2)])?.firstChild.setAttribute("tabindex", "0");
    if (!rollt) lege();
    beschrifte();
    clearTimeout(wartet);
    if (i >= 0) wartet = setTimeout(() => sicht[fokus]?.classList.add("lugt"), 260);
  }
  function messen() {
    if (!f.clientWidth) return;
    rollt = klein.matches;
    f.classList.toggle("rolle", rollt);
    gemessen = sicht[0]?.firstChild.offsetWidth || gemessen;
    for (const li of alle) { li.style.transform = ""; li.firstChild.style.transform = ""; }
    if (rollt) { ul.style.paddingInline = `${(f.clientWidth - gemessen * 0.6) / 2}px`; if (!messen.schon) { messen.schon = true; const start = sicht.findIndex((li) => +li.dataset.nr === Musik.nr); f.scrollLeft = Math.max(0, start) * gemessen * 0.6; } }
    lege();
  }
  beiGroesse(f, messen);
  f.addEventListener("scroll", () => { if (rollt) lege(); }, { passive: true });

  // Maus: Die nächstgelegene Hülle kommt nach vorn, nach kurzem Verweilen lugt die Platte heraus
  f.addEventListener("pointermove", (e) => {
    if (rollt || e.pointerType === "touch") return;
    const r = f.getBoundingClientRect(), n = sicht.length, weite = Math.min(gemessen * 0.58, (r.width - gemessen * 1.35) / Math.max(1, n - 1)), x = e.clientX - r.left - r.width / 2;
    if (Math.abs(x) > ((n - 1) / 2) * weite + gemessen * 0.62) return zeige(-1);
    zeige(klemme(Math.round(x / weite + (n - 1) / 2), 0, n - 1));
  });
  f.addEventListener("pointerleave", () => { if (!rollt && !f.contains(document.activeElement)) zeige(-1); });
  f.addEventListener("focusin", (e) => { const i = sicht.indexOf(e.target.closest("li")); if (i >= 0 && !rollt) zeige(i); });
  f.addEventListener("focusout", (e) => { if (!rollt && !f.contains(e.relatedTarget)) zeige(-1); });
  f.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const i = klemme((fokus < 0 ? Math.floor(sicht.length / 2) : fokus) + d, 0, sicht.length - 1);
    if (rollt) f.scrollTo({ left: i * gemessen * 0.6, behavior: "smooth" }); else zeige(i);
    sicht[i].firstChild.focus({ preventScroll: true });
  });
  ul.addEventListener("click", (e) => {
    const li = e.target.closest("li"), i = sicht.indexOf(li), nr = +li?.dataset.nr;
    if (!li) return;
    if (rollt && i !== fokus) return f.scrollTo({ left: i * gemessen * 0.6, behavior: ruhig() ? "instant" : "smooth" });
    zeige(i);
    if (nr === Musik.nr && Musik.probe >= 0) return Musik.wechseln();
    if (nr === Musik.nr) return Musik.starte(nr, 0);
    const s = $(".scheibe", li);
    li.classList.add("lugt", "zieht");
    Musik.starte(nr, 0, { quelle: () => { const r = s.getBoundingClientRect(); li.classList.add("leer"); li.classList.remove("zieht"); return r; } });
  });

  // Beim ersten Blick fächert sich der Stapel auf
  sichtbar(f, (da) => { if (da && !offen) { offen = true; lege(); } }, "0px 0px -18% 0px");
  zeige(-1);
  beschrifte();

  // Auswahl und Listenansicht
  teil.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    if (chip.classList.contains("ansicht")) {
      const an = teil.classList.toggle("als-liste");
      chip.setAttribute("aria-pressed", an);
      $("span", chip).textContent = an ? "Als Fächer" : "Als Liste";
      if (!an) messen();
      return zeigeStand();
    }
    for (const c of $$(".chip[data-art]", teil)) c.setAttribute("aria-pressed", c === chip);
    const passt = (nr) => !chip.dataset.art || Musik.platten[nr].art === chip.dataset.art;
    for (const li of $$(".plattenliste .platte", teil)) li.hidden = !passt(li.dataset.nr);
    alle.forEach((li) => { li.hidden = !passt(li.dataset.nr); });
    sicht[fokus]?.classList.remove("lugt");
    fokus = -2;
    sicht = alle.filter((li) => !li.hidden);
    if (rollt) f.scrollLeft = 0;
    messen();
    if (!rollt) zeige(-1);
    beschrifte();
  });
});
