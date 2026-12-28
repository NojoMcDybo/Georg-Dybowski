// Hörproben: eine Musik für alle drei Welten. Zu sehen ist sie am Plattenspieler oder, wenn der nicht im Bild ist, unten im kleinen Spieler.
const minuten = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "");

const Musik = {
  platten: JSON.parse($("#plattendaten")?.textContent || "[]"),
  nr: -1, probe: -1, // welche CD und welches Stück gerade dran sind (-1: nichts)
  audio: new Audio(), hoerer: new Set(), dreher: [],
  lauf: 0, wartet: false, fliegt: null, // wartet: Das Stück läuft schon stumm, bis die Nadel aufsetzt. fliegt: Diese Platte ist unterwegs zum Teller.
  get spielt() { return this.probe >= 0 && !this.audio.paused; },
  get tisch() { return this.dreher.find((d) => d.imBild && !d.welt.hidden); }, // der Plattenspieler, der gerade zu sehen ist
  melde() { for (const f of this.hoerer) f(); },
  // Der Browser erlaubt Ton nur, wenn play() sofort nach dem Klick kommt. Deshalb läuft das Stück schon stumm los,
  // während die Platte aufgelegt wird, und beginnt hörbar von vorn, sobald die Nadel aufsetzt.
  async starte(nr, probe = 0, { anteil = 0 } = {}) {
    const cd = this.platten[nr], stueck = cd?.proben[probe], a = this.audio, lauf = ++this.lauf;
    if (!stueck) return;
    const tisch = this.tisch, neu = !!tisch && tisch.liegt !== nr;
    this.nr = nr;
    this.probe = probe;
    a.src = stueck.datei;
    a.muted = this.wartet = !!tisch;
    a.play().catch(() => {});
    this.fliegt = neu ? nr : null;
    this.anSperrbildschirm(cd, stueck);
    this.melde();
    if (tisch) {
      if (neu) {
        await tisch.tausche(nr);
        if (this.fliegt === nr) { this.fliegt = null; this.melde(); }
      }
      if (lauf === this.lauf) await tisch.setzeNadel(probe, anteil);
      if (lauf !== this.lauf) return;
    }
    const anfang = () => { a.currentTime = anteil * a.duration; };
    if (a.readyState) anfang(); else if (anteil) a.addEventListener("loadedmetadata", anfang, { once: true });
    a.muted = this.wartet = false;
    this.melde();
  },
  wechseln() {
    if (this.probe < 0) return;
    if (this.wartet) { this.lauf++; this.wartet = this.audio.muted = false; this.audio.pause(); this.audio.currentTime = 0; } // noch bevor die Nadel aufsetzt
    else if (this.audio.paused) this.audio.play().catch(() => {}); else this.audio.pause();
  },
  weiter() {
    if (this.platten[this.nr]?.proben[this.probe + 1]) return this.starte(this.nr, this.probe + 1);
    for (let i = 1; i <= this.platten.length; i++) { const n = (this.nr + i) % this.platten.length; if (this.platten[n].proben.length) return this.starte(n, 0); }
  },
  aus() { this.lauf++; this.audio.pause(); this.wartet = this.audio.muted = false; this.probe = -1; this.melde(); },
  springe(anteil) { if (this.probe >= 0 && this.audio.duration) this.audio.currentTime = klemme(anteil, 0, 0.999) * this.audio.duration; },
  anSperrbildschirm(cd, s) {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: s.titel, artist: cd.mit, album: cd.titel, artwork: [{ src: cd.cover, sizes: "500x500", type: "image/webp" }] });
    for (const [was, tun] of [["play", () => this.wechseln()], ["pause", () => this.wechseln()], ["nexttrack", () => this.weiter()]]) navigator.mediaSession.setActionHandler(was, tun);
  },
};
for (const e of ["play", "pause"]) Musik.audio.addEventListener(e, () => Musik.melde());
Musik.audio.addEventListener("ended", () => { if (Musik.platten[Musik.nr]?.proben[Musik.probe + 1]) Musik.starte(Musik.nr, Musik.probe + 1); else Musik.aus(); });
Musik.audio.addEventListener("error", () => { if (Musik.audio.src && Musik.probe >= 0) { Musik.aus(); meldung("Die Hörprobe lädt gerade nicht"); } });

// --- Kleiner Spieler am unteren Rand, solange eine Hörprobe dran und kein Plattenspieler im Bild ist ---
const spieler = $(".spieler");
if (spieler) {
  const bild = $("img", spieler), wechsel = $("[data-tun=wechseln]", spieler), dreht = $(".scheibe", spieler).animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 1800, iterations: Infinity });
  dreht.pause();
  new ResizeObserver(() => document.body.style.setProperty("--leiste", `${spieler.offsetHeight}px`)).observe(spieler); // so hoch bleibt der Platz am Seitenende frei
  Musik.hoerer.add(() => {
    const cd = Musik.platten[Musik.nr], s = cd?.proben[Musik.probe], da = !!s && !Musik.tisch;
    spieler.hidden = !da;
    document.body.classList.toggle("mit-spieler", da);
    if (da && Musik.spielt && !ruhig()) dreht.play(); else dreht.pause();
    if (!s) return;
    if (bild.getAttribute("src") !== cd.cover) bild.src = cd.cover;
    $(".spieler-text b", spieler).textContent = s.titel;
    $(".spieler-text span", spieler).textContent = cd.titel;
    wechsel.classList.toggle("spielt", Musik.spielt);
    wechsel.setAttribute("aria-label", Musik.spielt ? "Pause" : "Abspielen");
  });
  Musik.audio.addEventListener("timeupdate", () => spieler.style.setProperty("--f", Musik.audio.duration ? Musik.audio.currentTime / Musik.audio.duration : 0));
  spieler.addEventListener("click", (e) => {
    const k = e.target.closest("button");
    if (!k) return;
    if (k.dataset.tun) return Musik[k.dataset.tun]();
    // Zur CD: in dieser Welt, wenn sie hier steht, sonst auf der Startseite
    const da = $(`.cd[data-nr="${Musik.nr}"]`, Welten.el[Welten.nr]), dort = $(`.cd[data-nr="${Musik.nr}"]`, Welten.el[1] || document);
    if (da) da.scrollIntoView({ block: "center", behavior: ruhig() ? "instant" : "smooth" }); else Welten.gehe(1, { anker: dort ? `#${dort.id}` : "#platten" });
  });
}

// --- Alle Knöpfe, die eine Hörprobe starten ---
document.addEventListener("click", (e) => {
  const p = e.target.closest(".probe"), a = e.target.closest("[data-auflegen]");
  if (p) {
    const nr = +p.dataset.platte, probe = +p.dataset.probe;
    if (nr === Musik.nr && probe === Musik.probe) Musik.wechseln(); else Musik.starte(nr, probe);
  } else if (a) {
    const nr = +a.dataset.auflegen;
    if (nr === Musik.nr && Musik.probe >= 0) Musik.wechseln(); else Musik.starte(nr, 0);
  }
});

// Ein Regler für die Stelle im Stück. Er wandert in die Zeile, die gerade läuft.
const regler = Object.assign(document.createElement("input"), { type: "range", min: 0, max: 1000, value: 0, className: "stelle" });
regler.setAttribute("aria-label", "Stelle im Stück");
regler.addEventListener("input", () => Musik.springe(regler.value / 1000));
Musik.audio.addEventListener("timeupdate", () => {
  const { duration: d, currentTime: t } = Musik.audio;
  if (!d || Musik.probe < 0 || Musik.wartet) return;
  regler.value = (t / d) * 1000;
  regler.style.setProperty("--f", t / d);
  regler.setAttribute("aria-valuetext", `${minuten(t)} von ${minuten(d)}`);
  for (const z of $$(".probe.aktiv .probe-zeit")) z.textContent = minuten(t);
});
function zeigeStand() {
  for (const k of $$(".probe")) {
    const aktiv = +k.dataset.platte === Musik.nr && +k.dataset.probe === Musik.probe;
    k.classList.toggle("aktiv", aktiv);
    k.classList.toggle("spielt", aktiv && Musik.spielt);
    k.setAttribute("aria-pressed", aktiv && Musik.spielt);
    if (!aktiv) $(".probe-zeit", k).textContent = "";
  }
  for (const k of $$("[data-auflegen]")) k.setAttribute("aria-pressed", +k.dataset.auflegen === Musik.nr && Musik.spielt);
  const zeile = $$(".probe.aktiv").find((k) => k.offsetParent);
  if (zeile) { if (regler.parentNode !== zeile.parentNode) zeile.after(regler); } else regler.remove();
}
Musik.hoerer.add(zeigeStand);
beleben.push(zeigeStand);
if (typeof Welten !== "undefined") Welten.beiWechsel.push(zeigeStand);
