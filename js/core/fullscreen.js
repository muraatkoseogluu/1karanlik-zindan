// Tam ekran yardımcısı.
// Telefonda tarayıcı tam ekranı yalnızca dokunuş BİTERKEN (touchend / pointerup) verir; dokunuş başında
// (pointerdown) istenirse sessizce reddeder. Phaser düğmeleri pointerdown ile çalıştığı için düğme sadece
// "istek" bırakır (FS.pending), asıl tam ekran aşağıdaki DOM dinleyicisinde, parmak kalkınca açılır.
const FS = {
  pending: null,     // parmak kalkınca yapılacak iş: 'toggle' veya 'enter'
  autoTried: false,  // oyunun ilk dokunuşunda bir kez otomatik denenir

  supported() {
    const d = document.documentElement;
    return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) &&
      !!(d.requestFullscreen || d.webkitRequestFullscreen);
  },
  isOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); },

  enter() {
    if (this.isOn()) return;
    const d = document.documentElement;
    const lock = () => { try { const p = screen.orientation.lock('landscape'); if (p && p.catch) p.catch(() => {}); } catch (e) {} };
    try {
      const p = d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : d.webkitRequestFullscreen();
      if (p && p.then) p.then(lock).catch(() => {}); else lock();
    } catch (e) {}
  },
  exit() {
    try { const f = document.exitFullscreen || document.webkitExitFullscreen; if (f && this.isOn()) { const p = f.call(document); if (p && p.catch) p.catch(() => {}); } } catch (e) {}
  },
  toggle() { if (this.isOn()) this.exit(); else this.enter(); },

  // Düğmeler bunu çağırır (pointerdown içinde): iş, parmak kalkınca yapılır
  request(kind = 'toggle') { this.pending = kind; },

  _release() {
    let kind = this.pending;
    if (!kind && !this.autoTried) kind = 'enter';   // ilk dokunuş: otomatik dene
    this.pending = null;
    if (!kind) return;
    this.autoTried = true;
    if (!this.supported()) return;
    if (kind === 'enter') this.enter(); else this.toggle();
  }
};
// Phaser'dan önce (yakalama aşamasında) dinle; touchend ve pointerup ikisi de gelebilir, iş bir kez yapılır.
['touchend', 'pointerup', 'mouseup'].forEach(ev => window.addEventListener(ev, () => FS._release(), true));
