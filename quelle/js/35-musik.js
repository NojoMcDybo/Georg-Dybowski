// Hörproben: eine Musik für alle drei Welten. Zu sehen ist sie an der CD und unten im kleinen Spieler.
const minuten = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "");
const machen = (art, klasse, inhalt) => { const e = document.createElement(art); if (klasse) e.className = klasse; if (inhalt != null) e.textContent = inhalt; return e; };

const Musik = {
  platten: JSON.parse($("#plattendaten")?.textContent || "[]"),
  nr: -1, probe: -1, // welche CD und welches Stück gerade dran sind (-1: nichts)
  audio: new Audio(), hoerer: new Set(),
  get spielt() { return this.probe >= 0 && !this.audio.paused; },
  melde() { for (const f of this.hoerer) f(); },
  // Der Browser erlaubt Ton nur, wenn play() sofort nach dem Klick kommt
  starte(nr, probe = 0) {
    const cd = this.platten[nr], stueck = cd?.proben[probe];
    if (!stueck) return;
    this.nr = nr;
    this.probe = probe;
    this.audio.src = stueck.datei;
    this.audio.play().catch(() => {});
    this.anSperrbildschirm(cd, stueck);
    this.melde();
  },
  wechseln() { if (this.probe >= 0) this.audio.paused ? this.audio.play().catch(() => {}) : this.audio.pause(); },
  weiter() {
    if (this.platten[this.nr]?.proben[this.probe + 1]) return this.starte(this.nr, this.probe + 1);
    for (let i = 1; i <= this.platten.length; i++) { const n = (this.nr + i) % this.platten.length; if (this.platten[n].proben.length) return this.starte(n, 0); }
  },
  aus() { this.audio.pause(); this.probe = -1; this.melde(); },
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

// --- Kleiner Spieler am unteren Rand, solange eine Hörprobe dran ist ---
const spieler = $(".spieler");
if (spieler) {
  const bild = $("img", spieler), wechsel = $("[data-tun=wechseln]", spieler);
  Musik.hoerer.add(() => {
    const cd = Musik.platten[Musik.nr], s = cd?.proben[Musik.probe];
    spieler.hidden = !s;
    document.body.classList.toggle("mit-spieler", !!s);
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
    const da = $(`.cd[data-nr="${Musik.nr}"]`, Welten.el[Welten.nr] || document), dort = $(`.cd[data-nr="${Musik.nr}"]`, Welten.el[1] || document);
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
  if (!d || Musik.probe < 0) return;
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
  // Die CD kommt aus der Hülle, solange eine ihrer Hörproben dran ist, und dreht sich, solange sie läuft
  for (const cd of $$(".cd")) {
    const dran = +cd.dataset.nr === Musik.nr && Musik.probe >= 0;
    cd.classList.toggle("offen", dran);
    cd.classList.toggle("dreht", dran && Musik.spielt);
    $("[data-auflegen]", cd)?.setAttribute("aria-pressed", dran && Musik.spielt);
  }
  const zeile = $$(".probe.aktiv").find((k) => k.offsetParent);
  if (zeile) { if (regler.parentNode !== zeile.parentNode) zeile.after(regler); } else regler.remove();
}
Musik.hoerer.add(zeigeStand);
beleben.push(zeigeStand);
if (typeof Welten !== "undefined") Welten.beiWechsel.push(zeigeStand);
