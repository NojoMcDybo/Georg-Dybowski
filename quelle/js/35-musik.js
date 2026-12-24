// Eine Musik für alle drei Welten. Zu sehen ist sie am Plattenspieler oder, wenn der nicht im Bild ist, im Mini-Spieler.
const minuten = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "");
const machen = (art, klasse, inhalt) => { const e = document.createElement(art); if (klasse) e.className = klasse; if (inhalt != null) e.textContent = inhalt; return e; };

const Musik = {
  platten: JSON.parse($("#plattendaten")?.textContent || "[]"),
  nr: -1, probe: -1, // welche Platte liegt auf, welches Stück läuft (-1: Nadel ist oben)
  audio: new Audio(), lauf: 0, hoerer: new Set(), mitschwingen: [], pegel: [0, 0, 0, 0, 0, 0], dreher: null,
  get spielt() { return this.probe >= 0 && !this.audio.paused; },
  melde() { for (const f of this.hoerer) f(); },

  // Aus einem Klick heraus: Der Browser erlaubt Ton nur, wenn play() sofort kommt. Deshalb läuft das Stück
  // schon stumm los, während die Platte noch fliegt, und beginnt hörbar von vorn, sobald die Nadel aufsetzt.
  // vonSelbst: Das nächste Stück beginnt, während jemand woanders liest. Dann rollt die Seite nicht zum Plattenspieler zurück.
  async starte(nr, probe = 0, { quelle, ab = 0, vonSelbst = false } = {}) {
    const platte = this.platten[nr], stueck = platte?.proben[probe], lauf = ++this.lauf, neu = nr !== this.nr, a = this.audio;
    if (!platte) return;
    if (stueck) {
      this.lausche();
      a.src = stueck.datei;
      a.muted = true;
      a.play().catch(() => {});
    } else a.pause();
    this.probe = -1;
    const vorher = this.nr;
    this.nr = nr;
    this.melde();
    const d = this.dreher, amTisch = d?.waehlbar() && (!vonSelbst || d.imBild);
    if (amTisch && !vonSelbst) d.insBild();
    if (neu) {
      if (amTisch) d.nimmAb(vorher);
      else zeigeSpieler(true);
      await fliege(nr, quelle || (() => $(".spieler").getBoundingClientRect()), amTisch ? d.ort : () => $(".spieler-platte").getBoundingClientRect(), { drehung: -32 });
      if (this.nr === nr) d?.lege(nr); // auch nach einem Doppelklick oder Ladefehler liegt die Platte dann auf
      if (lauf !== this.lauf) return;
    }
    if (!stueck) return this.melde();
    if (amTisch) await d.setzeNadel(probe, ab);
    if (lauf !== this.lauf) return;
    if (maus.matches) Ton.knistern();
    this.probe = probe;
    try { a.currentTime = ab; } catch { /* noch nicht geladen, dann eben von vorn */ }
    a.muted = false;
    if (a.paused) a.play().catch(() => {});
    this.anSperrbildschirm(platte, stueck);
    this.melde();
    this.schwinge();
  },
  wechseln() { if (this.probe < 0) return; if (this.audio.paused) { this.lausche(); this.audio.play().catch(() => {}); this.schwinge(); } else this.audio.pause(); },
  weiter() {
    const p = this.platten[this.nr];
    if (p?.proben[this.probe + 1]) return this.starte(this.nr, this.probe + 1, { vonSelbst: true });
    for (let i = 1; i <= this.platten.length; i++) { const n = (this.nr + i) % this.platten.length; if (this.platten[n].proben.length) return this.starte(n, 0, { vonSelbst: true }); }
  },
  aus() { this.lauf++; this.audio.pause(); this.probe = -1; this.melde(); },
  springe(anteil) { if (this.probe >= 0 && this.audio.duration) this.audio.currentTime = klemme(anteil, 0, 0.999) * this.audio.duration; },

  // Mithören, damit Saiten und Stimmen zur Musik schwingen. Nur mit Maus: Auf dem iPhone würde der
  // Umweg über Web Audio den Ton am Stummschalter hängen lassen.
  lausche() {
    if (this.ohr || !maus.matches) return void Ton.ctx?.resume();
    try {
      const c = Ton.bereit();
      this.ohr = c.createAnalyser();
      this.ohr.fftSize = 1024;
      this.ohr.smoothingTimeConstant = 0.72;
      c.createMediaElementSource(this.audio).connect(this.ohr).connect(c.destination);
      this.werte = new Uint8Array(this.ohr.frequencyBinCount);
    } catch { this.ohr = null; }
  },
  schwinge() {
    if (this.schwingt) return;
    this.schwingt = true;
    let vor = 0;
    const schritt = (t) => {
      if (!this.spielt) { this.schwingt = false; this.pegel.fill(0); return; }
      requestAnimationFrame(schritt);
      if (t - vor < 32) return;
      vor = t;
      if (this.ohr) {
        this.ohr.getByteFrequencyData(this.werte);
        const hz = Ton.ctx.sampleRate / 1024, stufen = [2600, 1300, 750, 420, 220, 110, 50];
        for (let i = 0; i < 6; i++) {
          const von = Math.max(1, Math.floor(stufen[i + 1] / hz)), bis = Math.max(von + 1, Math.ceil(stufen[i] / hz));
          let s = 0;
          for (let k = von; k < bis; k++) s = Math.max(s, this.werte[k]);
          this.pegel[i] = klemme((s / 255 - 0.34) * 1.7, 0, 1);
        }
      } else for (let i = 0; i < 6; i++) this.pegel[i] = klemme(this.pegel[i] * 0.9 + (Math.random() < 0.05 ? 0.5 : 0), 0, 0.8);
      if (!ruhig()) for (const [welt, spiel] of this.mitschwingen) if (!welt.hidden && scrollY < innerHeight * 1.8) spiel.treibe(this.pegel);
    };
    requestAnimationFrame(schritt);
  },
  anSperrbildschirm(p, s) {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: s.titel, artist: p.mit, album: p.titel, artwork: [{ src: p.cover, sizes: "640x640", type: "image/webp" }] });
    for (const [was, tun] of [["play", () => this.wechseln()], ["pause", () => this.wechseln()], ["nexttrack", () => this.weiter()]]) navigator.mediaSession.setActionHandler(was, tun);
  },
};
for (const e of ["play", "pause"]) Musik.audio.addEventListener(e, () => Musik.melde());
Musik.audio.addEventListener("ended", () => { const p = Musik.platten[Musik.nr]; if (p?.proben[Musik.probe + 1]) Musik.starte(Musik.nr, Musik.probe + 1, { vonSelbst: true }); else Musik.aus(); });
Musik.audio.addEventListener("error", () => { if (Musik.audio.src) { Musik.aus(); meldung("Die Hörprobe lädt gerade nicht"); } });

// Eine Schallplatte mit dem Cover als Etikett
function scheibe(nr) {
  const s = machen("span", "scheibe"), b = new Image();
  b.src = Musik.platten[nr].cover;
  b.alt = "";
  s.append(b);
  return s;
}

// Eine Platte fliegt im Bogen von einem Ort zum anderen, wie im Prototyp. Das Ziel wird in jedem Bild neu gemessen,
// falls die Seite gerade scrollt.
function fliege(nr, von, nach, { dauer = 820, hub = 0.26, drehung = 0 } = {}) {
  const a = typeof von === "function" ? von() : von;
  if (ruhig() || !a || !a.width || nr < 0) return Promise.resolve();
  const f = document.body.appendChild(machen("div", "flieger"));
  f.append(scheibe(nr));
  return new Promise((ok) => {
    const start = performance.now(), ende = () => { if (f.isConnected) { f.remove(); ok(); } };
    setTimeout(ende, dauer + 500);
    (function schritt(t) {
      if (!f.isConnected) return;
      const x = klemme((t - start) / dauer, 0, 1), e = 1 - (1 - x) ** 3, b = nach(), g = misch(a.width, b.width || a.width, e);
      const x1 = a.left + a.width / 2, y1 = a.top + a.height / 2, x2 = b.left + b.width / 2, y2 = b.top + b.height / 2;
      const hoch = Math.sin(Math.PI * e) * hub * Math.min(700, Math.hypot(x2 - x1, y2 - y1));
      f.style.transform = `translate(${misch(x1, x2, e)}px,${misch(y1, y2, e) - hoch}px) translate(-50%,-50%) scale(${g / 420}) rotate(${drehung * (1 - e)}deg)`;
      if (x < 1) requestAnimationFrame(schritt); else ende();
    })(start);
  });
}

// --- Mini-Spieler ---
const spieler = $(".spieler");
let spielerDa = false;
function zeigeSpieler(an) {
  if (!spieler || an === spielerDa) return;
  spielerDa = an;
  document.body.classList.toggle("mit-spieler", an);
  spieler.getAnimations().forEach((a) => a.cancel());
  spieler.hidden = false;
  const unten = { transform: "translateY(calc(100% + 40px))" }, oben = { transform: "none" };
  const a = spieler.animate(an ? [unten, oben] : [oben, unten], { duration: ruhig() ? 0 : an ? 520 : 300, easing: AN, fill: "backwards" });
  if (!an) a.onfinish = () => { if (!spielerDa) spieler.hidden = true; };
}
if (spieler) {
  const bild = $("img", spieler), dreht = $(".scheibe", spieler).animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 1800, iterations: Infinity });
  dreht.pause();
  Musik.hoerer.add(() => {
    const p = Musik.platten[Musik.nr];
    if (p) {
      const s = p.proben[Musik.probe];
      if (bild.getAttribute("src") !== p.cover) bild.src = p.cover;
      $(".spieler-text b", spieler).textContent = s?.titel || p.titel;
      $(".spieler-text span", spieler).textContent = s ? `${p.titel} · ${p.mit}` : p.mit;
    }
    const w = $("[data-tun=wechseln]", spieler);
    w.classList.toggle("spielt", Musik.spielt);
    w.setAttribute("aria-label", Musik.spielt ? "Pause" : "Abspielen");
    if (Musik.spielt && !ruhig()) dreht.play(); else dreht.pause();
    zeigeSpieler(Musik.probe >= 0 ? !Musik.dreher?.imBild : spielerDa && Musik.lauf > 0 && !Musik.audio.paused);
  });
  Musik.audio.addEventListener("timeupdate", () => spieler.style.setProperty("--f", Musik.audio.duration ? Musik.audio.currentTime / Musik.audio.duration : 0));
  spieler.addEventListener("click", (e) => {
    const k = e.target.closest("button");
    if (!k) return;
    if (k.dataset.tun) return Musik[k.dataset.tun]();
    if (Welten.nr === 1) $(".platten", Welten.el[1])?.scrollIntoView(); else Welten.gehe(1, { anker: "#platten" });
  });
}

// --- Alle Knöpfe, die eine Platte auflegen, in jeder Welt ---
document.addEventListener("click", (e) => {
  const p = e.target.closest(".probe"), a = e.target.closest("[data-auflegen]");
  if (p) {
    const nr = +p.dataset.platte, probe = +p.dataset.probe;
    if (nr === Musik.nr && probe === Musik.probe) Musik.wechseln(); else Musik.starte(nr, probe, { quelle: ausHuelle(nr) });
  } else if (a) {
    const nr = +a.dataset.auflegen, s = $(".scheibe", a);
    e.preventDefault();
    if (nr === Musik.nr && Musik.probe >= 0) return Musik.wechseln();
    Musik.starte(nr, 0, { quelle: s ? () => s.getBoundingClientRect() : ausHuelle(nr) || (() => { const r = a.getBoundingClientRect(); return new DOMRect(r.left, r.top, r.height, r.height); }) });
  }
});
// Liegt die Hülle im Fächer gerade offen da, kommt die Platte von dort
function ausHuelle(nr) { const h = $(`.faecher [data-nr="${nr}"] .scheibe`); return h && h.offsetParent ? () => h.getBoundingClientRect() : null; }

// Ein Regler für die Stelle im Stück. Er wandert in die Zeile, die gerade läuft.
const regler = Object.assign(document.createElement("input"), { type: "range", min: 0, max: 1000, value: 0, className: "stelle" });
regler.setAttribute("aria-label", "Stelle im Stück");
regler.addEventListener("input", () => Musik.springe(regler.value / 1000));
Musik.audio.addEventListener("timeupdate", () => {
  const { duration: d, currentTime: t } = Musik.audio;
  if (!d || Musik.probe < 0) return;
  regler.value = (t / d) * 1000;
  regler.style.setProperty("--f", t / d);
  regler.setAttribute("aria-valuetext", `${minuten(t)} von ${minuten(d)}`);
  for (const z of $$(".probe.aktiv .probe-zeit")) z.textContent = `${minuten(t)} / ${minuten(d)}`;
});
function zeigeStand() {
  for (const k of $$(".probe")) {
    const aktiv = +k.dataset.platte === Musik.nr && +k.dataset.probe === Musik.probe;
    k.classList.toggle("aktiv", aktiv);
    k.classList.toggle("spielt", aktiv && Musik.spielt);
    k.setAttribute("aria-pressed", aktiv && Musik.spielt);
    if (!aktiv) $(".probe-zeit", k).textContent = minuten(Musik.platten[k.dataset.platte]?.proben[k.dataset.probe]?.dauer);
  }
  for (const k of $$("[data-auflegen]")) k.classList.toggle("spielt", +k.dataset.auflegen === Musik.nr && Musik.spielt);
  const zeile = $$(".probe.aktiv").find((k) => k.offsetParent);
  if (zeile) { if (regler.parentNode !== zeile.parentNode) zeile.after(regler); } else regler.remove();
}
Musik.hoerer.add(zeigeStand);
beleben.push(zeigeStand);
