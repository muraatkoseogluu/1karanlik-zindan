// Ayar durumu ve ses efektleri (WebAudio).
// Ayarlar ve ses. Sesler harici dosya olmadan WebAudio ile üretilir.
const Settings = { sound: true, music: true, open: false, key: null };

const Sfx = {
  ctx: null,
  // Not: tam ekran artık js/core/fullscreen.js içinde (FS), ilk dokunuşta oradan denenir.
  unlock() {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) {}
  },
  play(kind) {
    if (!Settings.sound) return;
    this.unlock();
    const c = this.ctx;
    if (!c) return;
    try {
      const now = c.currentTime, g = c.createGain();
      g.connect(c.destination);
      if (kind === 'attack') {
        const len = 0.12, buf = c.createBuffer(1, Math.floor(c.sampleRate * len), c.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
        const src = c.createBufferSource(), f = c.createBiquadFilter();
        src.buffer = buf; f.type = 'bandpass';
        f.frequency.setValueAtTime(2500, now); f.frequency.exponentialRampToValueAtTime(700, now + len);
        g.gain.setValueAtTime(0.35, now); g.gain.exponentialRampToValueAtTime(0.001, now + len);
        src.connect(f); f.connect(g); src.start(now);
      } else if (kind === 'drink') {   // iksir: yükselen iki "bloop"
        for (let i = 0; i < 2; i++) {
          const o = c.createOscillator(), t0 = now + i * 0.09;
          o.type = 'sine';
          o.frequency.setValueAtTime(300 + i * 160, t0); o.frequency.exponentialRampToValueAtTime(700 + i * 200, t0 + 0.08);
          o.connect(g); o.start(t0); o.stop(t0 + 0.1);
        }
        g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      } else {
        const o = c.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(520, now); o.frequency.exponentialRampToValueAtTime(90, now + 0.4);
        g.gain.setValueAtTime(0.25, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        o.connect(g); o.start(now); o.stop(now + 0.45);
      }
    } catch (e) {}
  }
};
