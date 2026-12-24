// Klang der Saiten nach Karplus und Strong: ein kurzes Rauschen läuft im Kreis und wird dabei weicher.
// Bleibt stumm, bis jemand den Ton einschaltet.
const Ton = {
  an: false, ctx: null, saiten: new Map(), hoerer: new Set(),
  bereit() {
    if (!this.ctx) {
      const Klang = window.AudioContext || window.webkitAudioContext;
      if (!Klang) return null; // sehr alte Browser: alles geht, nur die Saiten bleiben stumm
      const c = this.ctx = new Klang();
      this.aus = c.createGain();
      this.aus.gain.value = 0.62;
      // Korpus: drei Eigenresonanzen einer Westerngitarre, dahinter ein kleiner Raum
      let k = this.aus;
      for (const [f, q, g] of [[104, 3, 5], [208, 2.4, 3.5], [430, 1.6, 2], [3200, 0.8, -3]]) { const b = c.createBiquadFilter(); b.type = "peaking"; b.frequency.value = f; b.Q.value = q; b.gain.value = g; k.connect(b); k = b; }
      const presse = c.createDynamicsCompressor(), raum = c.createConvolver(), nass = c.createGain(), l = c.sampleRate * 1.7 | 0, hall = c.createBuffer(2, l, c.sampleRate);
      for (let n = 0; n < 2; n++) { const d = hall.getChannelData(n); for (let i = 0; i < l; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / l) ** 3.4; }
      raum.buffer = hall;
      nass.gain.value = 0.11;
      k.connect(presse); k.connect(raum).connect(nass).connect(presse);
      presse.connect(c.destination);
    }
    if (this.ctx.state !== "running") this.ctx.resume();
    return this.ctx;
  },
  schalte(an) {
    this.an = an;
    // Wer den Ton hier einschaltet, will ihn hören, auch wenn das iPhone stumm geschaltet ist (wie bei jeder Musik)
    if (navigator.audioSession) navigator.audioSession.type = an ? "playback" : "auto";
    if (an) this.bereit();
    for (const f of this.hoerer) f(an);
  },
  saite(midi) {
    if (this.saiten.has(midi)) return this.saiten.get(midi);
    const sr = this.ctx.sampleRate, f = 440 * 2 ** ((midi - 69) / 12), n = sr / f, N = Math.floor(n), rest = n - N, lang = sr * klemme(4.6 - midi / 26, 1.7, 3.4) | 0;
    const puffer = this.ctx.createBuffer(1, lang, sr), y = puffer.getChannelData(0), anschlag = new Float32Array(N + 1), stelle = Math.max(1, N * 0.19 | 0), weich = 0.24, halt = 0.9988 - (midi - 40) * 0.00006;
    let v = 0;
    for (let i = 0; i <= N; i++) { v += ((Math.random() * 2 - 1) - v) * 0.62; anschlag[i] = v; }
    for (let i = 0; i < lang; i++) {
      const roh = i <= N ? anschlag[i] - (i >= stelle ? anschlag[i - stelle] * 0.82 : 0) : 0, a = y[i - N] || 0, b = y[i - N - 1] || 0, c = y[i - N - 2] || 0;
      const zug = a * (1 - rest) + b * rest, davor = b * (1 - rest) + c * rest;
      y[i] = roh + halt * (zug * (1 - weich) + davor * weich);
    }
    let max = 0.001;
    for (let i = 0; i < lang; i++) max = Math.max(max, Math.abs(y[i]));
    for (let i = 0; i < lang; i++) y[i] *= 0.8 / max * Math.min(1, (lang - i) / (sr * 0.25));
    this.saiten.set(midi, puffer);
    return puffer;
  },
  zupfe(midi, kraft = 0.6, spaeter = 0, seite = 0) {
    const c = this.an && this.bereit();
    if (!c) return;
    const q = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner?.(), filter = c.createBiquadFilter();
    q.buffer = this.saite(midi);
    filter.type = "lowpass";
    filter.frequency.value = 1400 + kraft * 5200;
    g.gain.value = 0.2 + kraft * 0.5;
    q.connect(filter).connect(g);
    if (p) { p.pan.value = seite; g.connect(p).connect(this.aus); } else g.connect(this.aus);
    q.start(c.currentTime + spaeter);
  },
  // Nadel aufsetzen: leises Knistern, ein paar Zehntelsekunden
  knistern() {
    if (!this.ctx) return;
    const c = this.ctx, l = c.sampleRate * 0.9 | 0, b = c.createBuffer(1, l, c.sampleRate), d = b.getChannelData(0), q = c.createBufferSource(), g = c.createGain();
    for (let i = 0; i < l; i++) { const t = i / c.sampleRate; d[i] = (Math.random() * 2 - 1) * 0.006 + (Math.random() < 0.0009 ? (Math.random() * 2 - 1) * 0.35 : 0) + (t < 0.05 ? (Math.random() * 2 - 1) * 0.3 * Math.exp(-t * 90) : 0); d[i] *= Math.min(1, (l - i) / (c.sampleRate * 0.3)); }
    q.buffer = b; g.gain.value = 0.35;
    q.connect(g).connect(c.destination);
    q.start();
  },
};
const OFFEN = [64, 59, 55, 50, 45, 40]; // hohe e-Saite zuerst, wie in der Tabulatur
