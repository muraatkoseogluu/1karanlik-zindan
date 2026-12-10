// Müzik: dosya kullanmadan WebAudio ile üretilen, bölüme göre değişen karanlık atmosfer müziği.
// Gerçek (kayıtlı) müzik eklemek için bu nesnenin start/stop/setZone/setBoss/apply arayüzü korunup içi değiştirilebilir.
const Music = {
  want: false, zone: 0, boss: false, timer: null, step: 0, nextT: 0, master: null, o1: null, o2: null, echo: null, built: false,
  ROOTS: [55, 49, 58.27, 41.2],          // bölüm başına temel nota (A1, G1, A#1, E1)
  SCALE: [0, 2, 3, 5, 7, 8, 10],         // doğal minör
  DRONE: [1, 0.89, 0.84, 0.89],          // 32 adımda bir değişen alt ses

  start() {
    this.want = true;
    if (!this.timer) this.timer = setInterval(() => this.tick(), 120);
  },
  stop() { this.want = false; this.mute(); },
  apply() { if (!Settings.music) this.mute(); },   // ayar menüsünden çağrılır
  setZone(z) { this.zone = z; },
  setBoss(b) { this.boss = !!b; },

  mute() {
    const c = Sfx.ctx;
    if (this.master && c) { try { this.master.gain.setTargetAtTime(0, c.currentTime, 0.15); } catch (e) {} }
  },

  build(c) {
    this.master = c.createGain(); this.master.gain.value = 0; this.master.connect(c.destination);
    // yankı
    this.echo = c.createDelay(1); this.echo.delayTime.value = 0.42;
    const fb = c.createGain(); fb.gain.value = 0.38;
    const ef = c.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 1800;
    this.echo.connect(ef); ef.connect(fb); fb.connect(this.echo); ef.connect(this.master);
    // sürekli alt ses (drone)
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
    const dg = c.createGain(); dg.gain.value = 0.06;
    this.o1 = c.createOscillator(); this.o2 = c.createOscillator();
    this.o1.type = 'sawtooth'; this.o2.type = 'sawtooth';
    this.o1.connect(f); this.o2.connect(f); f.connect(dg); dg.connect(this.master);
    this.o1.start(); this.o2.start();
    this.nextT = c.currentTime + 0.1; this.step = 0; this.built = true;
  },

  tick() {
    const c = Sfx.ctx;
    if (!this.want || !Settings.music || !c || c.state !== 'running') { this.mute(); return; }
    try {
      if (!this.built) this.build(c);
      this.master.gain.setTargetAtTime(1, c.currentTime, 0.4);
      const beat = this.boss ? 0.27 : 0.46;
      if (this.nextT < c.currentTime) this.nextT = c.currentTime + 0.05;   // sekme dönüşünde geride kalma
      while (this.nextT < c.currentTime + 0.35) { this.note(c, this.nextT, beat); this.nextT += beat; this.step++; }
    } catch (e) {}
  },

  note(c, t, beat) {
    const root = this.ROOTS[this.zone % this.ROOTS.length], s = this.step, boss = this.boss;
    // alt ses akor değişimi
    if (s % 32 === 0) {
      const r = root * 2 * this.DRONE[(s / 32) % this.DRONE.length];
      this.o1.frequency.setTargetAtTime(r, t, 0.6);
      this.o2.frequency.setTargetAtTime(r * (boss ? 1.06 : 1.007), t, 0.6);
    }
    // arpej notası
    if ((boss || s % 2 === 0) && (boss || Math.random() > 0.3)) {
      const deg = this.SCALE[(s * 3 + (s >> 3) * 2 + this.zone) % 7];
      const f = root * (s % 16 === 0 ? 8 : 4) * Math.pow(2, deg / 12);
      this.pluck(c, t, f, boss ? 0.5 : 1.3);
    }
    // kalp atışı (boss'ta her 4 adımda, normalde 8'de bir)
    if (s % (boss ? 4 : 8) === 0) this.kick(c, t);
    if (boss) this.hat(c, t);
  },

  pluck(c, t, f, dur) {
    const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(), send = c.createGain();
    o.type = 'triangle'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 1500;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    send.gain.value = 0.55;
    o.connect(lp); lp.connect(g); g.connect(this.master); g.connect(send); send.connect(this.echo);
    o.start(t); o.stop(t + dur + 0.05);
  },
  kick(c, t) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.22);
    g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.32);
  },
  hat(c, t) {
    const len = 0.04, buf = c.createBuffer(1, Math.floor(c.sampleRate * len), c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = c.createBufferSource(), hp = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; hp.type = 'highpass'; hp.frequency.value = 6000; g.gain.value = 0.05;
    src.connect(hp); hp.connect(g); g.connect(this.master); src.start(t);
  }
};
