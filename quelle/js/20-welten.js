// Drei Welten nebeneinander, wie im Prototyp: Pille, Ränder, Pfeiltasten, dazu Wischen auf dem Handy.
// Jede Welt ist eine echte Seite. Beim ersten Lebenszeichen holt sich der Browser die Nachbarn dazu,
// danach gleiten sie ohne Neuladen herein, und die Musik läuft weiter.
const haupt = $(".welten"), insel = $(".insel"), pille = $(".pille");
const Welten = { nr: haupt ? +$(".welt", haupt).dataset.welt : -1, el: [], schiebt: false, beiWechsel: [] };

// Der Schieber in der Pille steht hinter der aktiven Welt; zwischen zwei Welten wandert er anteilig mit
function schieber(stelle, gleitend) {
  const k = $$("a", pille), a = k[Math.floor(stelle)], b = k[Math.ceil(stelle)], t = stelle % 1, s = $(".schieber", pille);
  if (!a || !b) return;
  s.style.transition = gleitend ? `transform .95s ${GLEITEN}, width .95s ${GLEITEN}, background-color .6s` : "";
  s.style.setProperty("--x", `${misch(a.offsetLeft, b.offsetLeft, t)}px`);
  s.style.setProperty("--w", `${misch(a.offsetWidth, b.offsetWidth, t)}px`);
}

// Wer am Handy eine sehr große Schrift einstellt, bekommt jede Reihe der Pille so groß, wie sie ins Bild passt
function einpassen() {
  let eng = false;
  for (const reihe of $$(".punkte,.pille", insel)) {
    const a = $$("a", reihe), fest = a.length ? a.length * 2 * parseFloat(getComputedStyle(a[0]).paddingLeft) + 4 : 0, platz = document.documentElement.clientWidth - 32;
    const breit = () => a.reduce((s, e) => s + e.offsetWidth, 4);
    reihe.style.removeProperty("--passt");
    for (let f = 1, i = 0; i < 3 && breit() > platz + 3; i++) {
      eng = true;
      f *= (platz - fest) / (breit() - fest);
      reihe.style.setProperty("--passt", f.toFixed(3));
    }
  }
  document.documentElement.classList.toggle("gross", eng);
}

if (haupt) {
  const basis = haupt.dataset.basis, PFADE = [`${basis}chamberjazz/`, basis, `${basis}social/`], NAMEN = ["ChamberJazz", "Künstler", "Social"];
  const weltVon = (p) => PFADE.indexOf(p.replace(/index\.html$/, ""));
  const punkte = $(".punkte"), knoepfe = $$("a", pille), rand = { l: $(".rand-l"), r: $(".rand-r") };
  const lagen = [0, 0, 0], menues = [], laedt = [];

  const erste = $(".welt", haupt);
  Welten.el[Welten.nr] = erste;
  menues[Welten.nr] = punkte.innerHTML;
  laedt[Welten.nr] = Promise.resolve(erste);
  history.scrollRestoration = "manual";

  const lade = (i) => laedt[i] ||= holeSeite(PFADE[i]).then((seite) => {
    const el = document.adoptNode($(".welt", seite));
    el.hidden = true;
    menues[i] = $(".punkte", seite).innerHTML;
    Welten.el[i] = el;
    if (i < Welten.nr) haupt.prepend(el); else haupt.append(el);
    belebe(el);
    return el;
  }).catch((f) => { laedt[i] = null; throw f; });

  // --- Rahmen auf die neue Welt umstellen ---
  function rahmen(ziel, gleitend) {
    const el = Welten.el[ziel];
    knoepfe.forEach((k, i) => (i === ziel ? k.setAttribute("aria-current", "page") : k.removeAttribute("aria-current")));
    insel.dataset.ton = el.classList[1];
    insel.classList.remove("schmal");
    punkte.innerHTML = menues[ziel];
    einpassen();
    schieber(ziel, gleitend); // erst jetzt: Die Abschnitte bestimmen mit, wie breit die Pille ist
    if (gleitend && !ruhig()) punkte.animate([{ opacity: 0, transform: `translateX(${ziel > Welten.nr ? 24 : -24}px)` }, { opacity: 1, transform: "none" }], { duration: 500, delay: 260, easing: AN, fill: "backwards" });
    document.body.classList.replace(document.body.classList[0], el.classList[1]); // die erste Klasse ist die Welt, „mit-spieler“ bleibt
    document.body.classList.remove("unten");
    document.title = el.dataset.titel;
    $("meta[name=theme-color]").content = el.dataset.farbe;
    for (const [s, n] of [["l", ziel - 1], ["r", ziel + 1]]) {
      rand[s].hidden = !PFADE[n];
      if (PFADE[n]) { rand[s].href = PFADE[n]; $("span", rand[s]).textContent = s === "l" ? `← ${NAMEN[n]}` : `${NAMEN[n]} →`; }
    }
  }

  // --- Der Wechsel: alte Welt festhalten, neue daneben in die Seite stellen, beide schieben ---
  // Mit der Naht zwischen beiden wandert die Saite vom Rand.
  let lauf = null, naht, schwung = null;
  const raender = matchMedia("(hover:hover) and (pointer:fine) and (min-width:760px)"); // sonst steht dort nur die Saite, siehe 20-rahmen.css
  const nahtBei = (x) => { const rand = raender.matches ? RUHE : 4; return klemme(lauf.r > 0 ? x + lauf.breite : x, rand, lauf.breite - rand); };
  function stelleDaneben(ziel, lage) {
    const alt = Welten.el[Welten.nr], neu = Welten.el[ziel];
    lagen[Welten.nr] = scrollY;
    lauf = { ziel, alt, neu, r: Math.sign(ziel - Welten.nr), breite: haupt.clientWidth };
    neu.hidden = false;
    neu.classList.add("kommt");
    neu.style.transform = `translateX(${lauf.r * lauf.breite}px)`;
    alt.classList.add("geht");
    alt.scrollTop = lagen[Welten.nr];
    haupt.classList.add("schiebt");
    naht.svg.style.transform = `translateX(${nahtBei(0)}px)`;
    scrollTo({ top: lage ?? lagen[ziel], behavior: "instant" });
    Welten.schiebt = true;
  }
  const lageBei = (x) => { lauf.alt.style.transform = `translateX(${x}px)`; lauf.neu.style.transform = `translateX(${x + lauf.r * lauf.breite}px)`; naht.svg.style.transform = `translateX(${nahtBei(x)}px)`; };
  async function gleiteZu(von, nach, dauer, kurve) {
    const { alt, neu, r, breite } = lauf, o = { duration: ruhig() ? 0 : dauer, easing: kurve, fill: "both" };
    const a = alt.animate([{ transform: `translateX(${von}px)` }, { transform: `translateX(${nach}px)` }], o);
    const b = neu.animate([{ transform: `translateX(${von + r * breite}px)` }, { transform: `translateX(${nach + r * breite}px)` }], o);
    const c = naht.svg.animate([{ transform: `translateX(${nahtBei(von)}px)` }, { transform: `translateX(${nahtBei(nach)}px)` }], o);
    naht.saite.zupfe(...(schwung || [innerHeight * 0.42, -r * 14]));
    schwung = null;
    // Im Hintergrund stehen Animationen still. Der Wecker sorgt dafür, dass der Wechsel trotzdem fertig wird.
    await Promise.race([Promise.allSettled([a.finished, b.finished]), new Promise((w) => setTimeout(w, o.duration + 350))]);
    for (const x of [a, b, c]) x.cancel();
  }
  function raeumeAuf(geblieben) {
    const { alt, neu, ziel } = lauf, weg = geblieben ? neu : alt, da = geblieben ? alt : neu;
    weg.hidden = true;
    for (const e of [alt, neu]) { e.classList.remove("geht", "kommt"); e.style.transform = ""; }
    if (!geblieben) rand[lauf.r > 0 ? "l" : "r"].grenze.uebernimm(naht); else naht.saite.stille();
    haupt.classList.remove("schiebt");
    if (geblieben) scrollTo({ top: lagen[Welten.nr], behavior: "instant" });
    else Welten.nr = ziel;
    lauf = null;
    Welten.schiebt = false;
    beobachte(da);
    for (const f of Welten.beiWechsel) f(Welten.nr, da);
  }

  let sperre = 0, weitWeg = true, nachholen = false; // nachholen: Zurück wurde gedrückt, während noch eine Welt kam
  async function gehe(ziel, { anker = "", lage, verlauf = true, fokus = false, sofort = false } = {}) {
    if (!PFADE[ziel] || ziel === Welten.nr || Welten.schiebt) return;
    Welten.schiebt = true;
    schwung = null;
    entspanne(true);
    try {
      await Promise.race([lade(ziel), new Promise((_, nein) => setTimeout(() => nein(new Error("Zeit")), 4000))]);
    } catch (f) {
      Welten.schiebt = weitWeg = false;
      if (nachholen) return folgeVerlauf();
      if (!ohneNetz(f)) location.href = PFADE[ziel] + anker;
      return;
    }
    if (nachholen) { Welten.schiebt = false; return folgeVerlauf(); }
    clearTimeout(merkZeit);
    if (verlauf) {
      history.replaceState({ ...history.state, lage: scrollY }, "");
      history.pushState({ lage: 0 }, "", PFADE[ziel] + anker);
    }
    const neu = Welten.el[ziel];
    if (anker) { neu.hidden = false; const z = $(anker, neu); lage = z ? z.offsetTop : 0; neu.hidden = true; }
    rahmen(ziel, !sofort);
    stelleDaneben(ziel, lage);
    if (!sofort) { await naechsterTakt(); await gleiteZu(0, -lauf.r * lauf.breite, 950, GLEITEN); }
    raeumeAuf(false);
    sperre = Date.now() + 1000;
    weitWeg = false;
    if (nachholen) return folgeVerlauf();
    ansagen(knoepfe[ziel].textContent);
    if (fokus) { const u = $(anker ? `${anker} h2` : "h1", neu); if (u) { u.tabIndex = -1; u.focus({ preventScroll: true }); } }
    merke();
  }
  Welten.gehe = gehe;

  // --- Klicks auf Links zu den Welten ---
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download")) return;
    const u = new URL(a.href), ziel = u.origin === location.origin ? weltVon(u.pathname) : -1;
    if (ziel < 0) return;
    if (ziel !== Welten.nr) { e.preventDefault(); gehe(ziel, { anker: u.hash, fokus: !a.closest(".insel,.rand") }); }
    else if (!u.hash) { e.preventDefault(); if (location.hash) history.replaceState(history.state, "", PFADE[ziel]); scrollTo({ top: 0, behavior: ruhig() ? "instant" : "smooth" }); }
    else { springt = true; clearTimeout(sprungEnde); sprungEnde = setTimeout(() => (springt = false), 1600); }
  });

  // --- Zurück und Vor: jede Welt steht im Verlauf, jede Stelle merkt sich ihre Höhe ---
  let merkZeit;
  function merke() { clearTimeout(merkZeit); if (!Welten.schiebt || lauf) history.replaceState({ ...history.state, lage: scrollY }, ""); }
  function folgeVerlauf(sofort = false) {
    nachholen = false;
    const ziel = weltVon(location.pathname), lage = history.state?.lage;
    if (ziel < 0) return location.reload();
    if (ziel !== Welten.nr) return gehe(ziel, { verlauf: false, anker: lage == null ? location.hash : "", lage, sofort });
    if (lage != null) scrollTo({ top: lage, behavior: "instant" });
  }
  addEventListener("popstate", (e) => {
    for (const f of $$("dialog[open]")) f.close();
    // Hat der Browser den Übergang beim Zurückwischen schon selbst gezeigt, gleitet nichts ein zweites Mal
    if (Welten.schiebt) nachholen = true; else folgeVerlauf(e.hasUAVisualTransition);
  });

  // --- Beim Scrollen: zweite Reihe einklappen und den aktuellen Abschnitt zeigen ---
  let letzte = scrollY, beob, springt = false, sprungEnde; // springt: Ein Link rollt gerade zu einem Abschnitt, dann bleibt die Insel schmal und verdeckt nichts
  document.addEventListener("scrollend", () => (springt = false));
  addEventListener("scroll", () => {
    if (Welten.schiebt) return;
    const y = scrollY, d = y - letzte;
    if (y < 140 || (!springt && (d < -7 || (maus.matches && insel.matches(":hover"))))) insel.classList.remove("schmal"); else if (d > 7 || springt) insel.classList.add("schmal");
    letzte = y;
    entspanne();
    clearTimeout(merkZeit);
    merkZeit = setTimeout(merke, 260);
  }, { passive: true });
  insel.addEventListener("focusin", () => insel.classList.remove("schmal"));
  for (const art of ["pointerenter", "pointermove"]) insel.addEventListener(art, () => { if (!springt) insel.classList.remove("schmal"); });
  insel.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && scrollY >= 140 && !$(":focus-visible", insel)) insel.classList.add("schmal"); });

  const amFuss = new IntersectionObserver((e) => document.body.classList.toggle("unten", e.at(-1).isIntersecting));
  function beobachte(welt) {
    beob?.disconnect();
    amFuss.disconnect();
    amFuss.observe($(".fuss", welt));
    const links = $$("a", punkte), ziele = links.map((a) => $(a.hash, welt)), drin = new Set();
    beob = new IntersectionObserver((e) => {
      for (const x of e) x.isIntersecting ? drin.add(x.target) : drin.delete(x.target);
      const hier = ziele.findLast((z) => drin.has(z));
      links.forEach((a, i) => a.classList.toggle("hier", !!hier && ziele[i] === hier));
    }, { rootMargin: "-45% 0px -54% 0px" });
    ziele.forEach((z) => z && beob.observe(z));
  }

  // --- Ränder wie im Prototyp: 70 Pixel breit, 0,72 Sekunden verweilen oder klicken, danach eine Sekunde Ruhe.
  // Dort steht eine Saite. Verweilen zieht sie heran, dann schnellt sie los und nimmt die Nachbarwelt mit. ---
  const RUHE = 11, WEILE = 720; // so weit steht die Saite vom Rand, so lange wird gezogen
  let gespannt = null, wecker;
  function entspanne(still) {
    if (!gespannt) return;
    clearTimeout(wecker);
    rand[gespannt].classList.remove("nah");
    schwung = rand[gespannt].grenze.lasse(still);
    gespannt = null;
  }
  document.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !raender.matches || Welten.schiebt) return;
    const b = document.documentElement.clientWidth, s = e.clientX < 70 ? "l" : e.clientX > b - 70 && e.clientX < b - 3 ? "r" : null;
    if (!s) { weitWeg = true; return entspanne(); }
    if (rand[s].hidden || e.buttons || Date.now() < sperre || !weitWeg || e.target.closest?.(".insel,.spieler,dialog,button,a:not(.rand)")) return entspanne();
    if (gespannt !== s) {
      entspanne();
      const ziel = Welten.nr + (s === "l" ? -1 : 1);
      gespannt = s;
      rand[s].classList.add("nah");
      lade(ziel).catch(() => {});
      wecker = setTimeout(() => gehe(ziel), WEILE);
    }
    rand[s].grenze.ziehe(s === "l" ? klemme(e.clientX - RUHE, 4, 46) : -klemme(b - e.clientX - RUHE, 4, 46), e.clientY, WEILE);
  });
  document.documentElement.addEventListener("pointerleave", () => entspanne());
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest(".rand")) entspanne(); });

  // --- Pfeiltasten ---
  addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    if ($("dialog[open]") || e.target.closest?.("input,textarea,select,audio,video,[role=slider]")) return;
    gehe(Welten.nr + (e.key === "ArrowRight" ? 1 : -1));
  });

  // --- Wischen: bewusst schwer auszulösen, es braucht Strecke oder deutliches Tempo. Der äußerste Rand gehört dem Browser. ---
  let w = null;
  // Was der Finger hier schon bedient, schiebt keine Welt weg: der Regler und eine vergrößerte Seite
  const gehoertAnderen = (ziel) => visualViewport?.scale > 1.05 || !!ziel.closest("input");
  haupt.addEventListener("touchstart", (e) => {
    if (w?.fest) return; // ein zweiter Finger oder der Handballen stört das Wischen nicht
    const t = e.touches[0];
    w = e.touches.length > 1 || Welten.schiebt || t.clientX < 24 || t.clientX > innerWidth - 24 || gehoertAnderen(e.target) ? null : { x: t.clientX, y: t.clientY, dx: 0, zuletzt: [] };
  }, { passive: true });
  haupt.addEventListener("touchmove", (e) => {
    if (!w) return;
    const t = e.touches[0], dx = t.clientX - w.x, dy = t.clientY - w.y;
    if (!w.fest) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx) * 0.8) return void (w = null);
      if (Math.abs(dx) < 14) return;
      const ziel = Welten.nr + (dx < 0 ? 1 : -1);
      if (Math.abs(dx) < Math.abs(dy) * 1.5 || !Welten.el[ziel]) { if (PFADE[ziel]) lade(ziel).catch(() => {}); return void (w = null); }
      w.fest = true;
      w.start = dx;
      stelleDaneben(ziel);
    }
    if (e.cancelable) e.preventDefault();
    w.dx = lauf.r > 0 ? klemme(dx - w.start, -lauf.breite, 0) : klemme(dx - w.start, 0, lauf.breite);
    w.zuletzt = [...w.zuletzt.filter((z) => e.timeStamp - z[0] < 90), [e.timeStamp, t.clientX]];
    lageBei(w.dx);
    const [erst, jetzt] = [w.zuletzt[0], w.zuletzt.at(-1)]; // die Saite hängt dem Finger ein wenig hinterher
    naht.ziehe(klemme(-24 * (jetzt[1] - erst[1]) / (jetzt[0] - erst[0] || 1), -30, 30), t.clientY);
    schieber(Welten.nr + lauf.r * Math.abs(w.dx) / lauf.breite, false);
  }, { passive: false });
  const loslassen = async () => {
    const g = w;
    w = null;
    if (!g?.fest || !lauf) return;
    schwung = naht.lasse(true);
    const [a, b] = [g.zuletzt[0], g.zuletzt.at(-1)], v = a && b && b[0] > a[0] ? -lauf.r * (b[1] - a[1]) / (b[0] - a[0]) : 0;
    const weit = Math.abs(g.dx), weiter = weit > lauf.breite * 0.4 || (weit > 60 && v > 0.45), rest = weiter ? lauf.breite - weit : weit;
    if (weiter) {
      const { ziel } = lauf;
      history.replaceState({ ...history.state, lage: lagen[Welten.nr] }, "");
      history.pushState({ lage: scrollY }, "", PFADE[ziel]);
      rahmen(ziel, true);
    } else schieber(Welten.nr, true);
    await gleiteZu(g.dx, weiter ? -lauf.r * lauf.breite : 0, klemme(rest * 1.1, 200, 520), AN);
    raeumeAuf(!weiter);
    if (nachholen) folgeVerlauf();
  };
  haupt.addEventListener("touchend", loslassen);
  haupt.addEventListener("touchcancel", loslassen);

  // --- Nachbarn holen, sobald jemand da ist ---
  const jemandDa = () => { for (const t of ["pointermove", "touchstart", "keydown", "scroll"]) removeEventListener(t, jemandDa); if (!navigator.connection?.saveData) setTimeout(() => PFADE.forEach((_, i) => i !== Welten.nr && lade(i).catch(() => {})), 250); };
  for (const t of ["pointermove", "touchstart", "keydown", "scroll"]) addEventListener(t, jemandDa, { passive: true });

  Welten.anfang = () => {
    rand.l.grenze = new Grenze(rand.l, RUHE, "am-rand");
    rand.r.grenze = new Grenze(rand.r, 70 - RUHE, "am-rand");
    naht = new Grenze(document.body, 70, "naht");
    belebe(erste);
    beobachte(erste);
    rahmen(Welten.nr, false);
    const lage = history.state?.lage, ziel = lage == null && location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    if (lage != null) scrollTo({ top: lage, behavior: "instant" });
    if (ziel) { // Link mit Abschnitt: sofort hin, und noch einmal genau, wenn Schriften und Bilder ihre Größe haben
      const hin = () => ziel.scrollIntoView({ behavior: "instant" });
      hin();
      let selbst = false;
      for (const t of ["wheel", "touchstart", "keydown", "pointerdown"]) addEventListener(t, () => (selbst = true), { once: true, passive: true });
      document.fonts?.ready.then(() => requestAnimationFrame(() => selbst || hin()));
    }
    merke();
  };
}
if (pille) {
  const neu = () => { einpassen(); schieber(Math.max(0, $$("a", pille).findIndex((a) => a.hasAttribute("aria-current"))), false); };
  addEventListener("resize", neu);
  document.fonts?.ready.then(neu);
  if ($(".sprung")) new ResizeObserver(neu).observe($(".sprung")); // seine Breite hängt nur an der Schriftgröße
  if (!haupt) $(".schieber", pille).hidden = true;
}
