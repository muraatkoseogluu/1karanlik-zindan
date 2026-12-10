// HUD, sanal joystick ve butonlar.
// HUD + dokunmatik kontroller. Ekran boyutu her karede okunur: dikey/yatay otomatik uyum.

class UIScene extends Phaser.Scene {
  constructor() { super('UI'); }

  create() {
    const f = { fontFamily: 'monospace', fontSize: '14px', color: '#fff', stroke: '#000', strokeThickness: 3 };
    this.vig = this.add.image(0, 0, 'vig').setOrigin(0).setDepth(0);
    this.g = this.add.graphics().setDepth(5);
    this.lvl = this.add.text(12, 8, '', f).setDepth(6);
    this.bag = this.add.text(0, 8, '', f).setOrigin(1, 0).setDepth(6);
    this.zoneTxt = this.add.text(0, 26, '', { ...f, fontSize: '11px' }).setOrigin(1, 0).setDepth(6);
    this.toast = this.add.text(0, 40, '', { ...f, fontSize: '16px' }).setOrigin(0.5, 0).setDepth(6);
    this.lblA = this.add.text(0, 0, '⚔', { ...f, fontSize: '30px' }).setOrigin(0.5).setDepth(6);
    this.lblS = this.add.text(0, 0, '✦', { ...f, fontSize: '24px' }).setOrigin(0.5).setDepth(6);
    // İksir düğmelerinin üstündeki şarj sayısı
    this.fhTx = this.add.text(0, 0, '', { ...f, fontSize: '15px' }).setOrigin(0.5).setDepth(6);
    this.fmTx = this.add.text(0, 0, '', { ...f, fontSize: '15px' }).setOrigin(0.5).setDepth(6);
    this.dead = this.add.text(0, 0, 'ÖLDÜN\nYeniden başlamak için dokun',
      { ...f, fontSize: '22px', align: 'center' }).setOrigin(0.5).setDepth(6).setVisible(false);

    this.js = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
    this.btn = { a: null, s: null };
    this.input.addPointer(2);
    this.gear = this.add.text(0, 0, '⚙', { fontFamily: 'monospace', fontSize: '24px', color: '#fff' }).setOrigin(0.5).setDepth(6);
    this.input.keyboard.on('keydown-ESC', () => toggleSettings(this));
    this.input.keyboard.on('keydown-K', () => toggleItems(this));
    this.bagBtn = this.add.text(0, 0, '🎒', { fontFamily: 'monospace', fontSize: '20px', color: '#fff' }).setOrigin(0.5).setDepth(6);
    // Tam ekran düğmesi: sadece tarayıcı destekliyorsa ve henüz tam ekran değilse görünür
    this.fsBtn = this.add.text(0, 0, '⛶', { fontFamily: 'monospace', fontSize: '22px', color: '#fff' }).setOrigin(0.5).setDepth(6);

    this.input.on('pointerdown', p => {
      Sfx.unlock();
      if (Settings.open) return;
      if (State.dead) { Save.resume = !!(Save.data && Save.data.cls === CHAR); this.scene.get('Game').scene.restart(); return; }
      const L = this.layout(), d = Phaser.Math.Distance.Between;
      if (d(p.x, p.y, L.rx -26, L.top + 72) <= 26) { toggleSettings(this); }
      else if (d(p.x, p.y, L.rx -76, L.top + 72) <= 26) { toggleItems(this); }
      else if (this.showFs() && d(p.x, p.y, L.rx -126, L.top + 72) <= 26) { FS.request('enter'); }
      else if (d(p.x, p.y, L.fh.x, L.fh.y) <= L.fh.r * 1.4) { Controls.flaskHp = true; }
      else if (d(p.x, p.y, L.fm.x, L.fm.y) <= L.fm.r * 1.4) { Controls.flaskMp = true; }
      else if (d(p.x, p.y, L.a.x, L.a.y) <= L.a.r * 1.2) { Controls.attack = true; this.btn.a = p.id; }
      else if (d(p.x, p.y, L.s.x, L.s.y) <= L.s.r * 1.3) { Controls.special = true; this.btn.s = p.id; }
      else if (p.x < L.w * 0.55 && this.js.id === null) {
        Object.assign(this.js, { id: p.id, ox: p.x, oy: p.y, x: p.x, y: p.y });
      }
    });
    this.input.on('pointermove', p => {
      if (p.id !== this.js.id) return;
      const L = this.layout(), j = this.js;
      let dx = p.x - j.ox, dy = p.y - j.oy;
      const len = Math.hypot(dx, dy), k = Math.min(len, L.jr);
      if (len > 0) { dx = dx / len * k; dy = dy / len * k; }
      j.x = j.ox + dx; j.y = j.oy + dy;
      const n = k / L.jr;
      if (n < 0.15 || len === 0) { Controls.x = 0; Controls.y = 0; }
      else { Controls.x = dx / k * n; Controls.y = dy / k * n; }
    });
    const release = p => {
      if (p.id === this.js.id) { this.js.id = null; Controls.x = 0; Controls.y = 0; }
      if (p.id === this.btn.a) { this.btn.a = null; Controls.attack = false; }
      if (p.id === this.btn.s) { this.btn.s = null; Controls.special = false; }
    };
    this.input.on('pointerup', release);
    this.input.on('pointerupoutside', release);
  }

  showFs() { return FS.supported() && !FS.isOn(); }

  layout() {
    const w = this.scale.width, h = this.scale.height, m = Math.min(w, h);
    const R = Phaser.Math.Clamp(m * 0.11, 34, 60), jr = Phaser.Math.Clamp(m * 0.12, 40, 70);
    // Dikey ekranda HUD'u biraz aşağı, kontrolleri biraz yukarı al (üst çentik, alt çubuk, uygulama çerçevesi)
    const portrait = h > w;
    const top = (portrait ? 40 : 8) + SAFE.top, bot = (portrait ? 28 : 8) + SAFE.bottom;
    // Yatay iPhone'da çentik sol/sağ kenardadır: lx = sol iç kenar, rx = sağ iç kenar
    const lx = SAFE.left, rx = w - SAFE.right;
    const ax = rx - R * 1.9, ay = h - R * 1.9 - bot;
    return {
      w, h, jr, top, lx, rx,
      a: { x: ax, y: ay, r: R },
      // İksirler: saldırı düğmesinin üstünde, solda can (kırmızı), sağda mana (mavi)
      fh: { x: ax - R * 0.68, y: ay - R * 1.75, r: R * 0.42 },
      fm: { x: ax + R * 0.68, y: ay - R * 1.75, r: R * 0.42 },
      s: { x: rx - R * 4.1, y: h - R * 1.2 - bot, r: R * 0.72 },
      jd: { x: lx + jr * 1.8, y: h - jr * 1.8 - bot }
    };
  }

  update() {
    const L = this.layout(), g = this.g, j = this.js;
    g.clear();
    this.vig.setDisplaySize(L.w, L.h);

    // Barlar
    const bw = Math.min(L.w * 0.42, 220);
    const X = L.lx + 12;
    const bar = (y, h, v, col) => {
      g.fillStyle(0x000000, 0.6).fillRect(X, y, bw, h);
      g.fillStyle(col, 1).fillRect(X, y, bw * Phaser.Math.Clamp(v, 0, 1), h);
      g.lineStyle(1, 0xffffff, 0.3).strokeRect(X, y, bw, h);
    };
    const T = L.top;
    bar(T + 30, 14, State.hp / maxHpTotal(), 0xb22a2a);
    bar(T + 48, 14, State.mp / maxMpTotal(), 0x2a5ab2);
    bar(T + 66, 6, State.xp / State.xpNext, 0x9a7bd0);
    this.lvl.setPosition(X, T + 8).setText(`${t('lv')} ${State.level}  HP ${Math.ceil(State.hp)}/${maxHpTotal()}  MP ${Math.floor(State.mp)}`);
    this.bag.setPosition(L.rx -12, T + 8).setText(`${t('bag')}: ${State.inv.length}`);
    const zt = `${t('zone')} ${State.zone + 1} - ${zoneOf(State.zone)[LANG]}`;
    this.zoneTxt.setPosition(L.rx -12, T + 28); if (this.zoneTxt.text !== zt) this.zoneTxt.setText(zt);
    this.toast.setPosition(L.w / 2, T + 100).setText(State.toastT > 0 ? State.toast : '')
      .setColor(State.toastColor).setAlpha(Math.min(1, State.toastT));

    // Joystick
    const bx = j.id !== null ? j.ox : L.jd.x, by = j.id !== null ? j.oy : L.jd.y;
    const tx = j.id !== null ? j.x : L.jd.x, ty = j.id !== null ? j.y : L.jd.y;
    g.fillStyle(0xffffff, 0.07).fillCircle(bx, by, L.jr);
    g.lineStyle(2, 0xffffff, 0.3).strokeCircle(bx, by, L.jr);
    g.fillStyle(0xffffff, 0.3).fillCircle(tx, ty, L.jr * 0.45);

    // Butonlar
    g.fillStyle(0x8a2b2b, Controls.attack ? 0.85 : 0.5).fillCircle(L.a.x, L.a.y, L.a.r);
    g.lineStyle(3, 0xffffff, 0.4).strokeCircle(L.a.x, L.a.y, L.a.r);
    const ready = State.mp >= CHARS[CHAR].spCost && State.spFrac >= 1;
    g.fillStyle(0x2b4a8a, Controls.special ? 0.85 : ready ? 0.55 : 0.25).fillCircle(L.s.x, L.s.y, L.s.r);
    g.lineStyle(3, 0xffffff, 0.4).strokeCircle(L.s.x, L.s.y, L.s.r);
    if (State.spFrac < 1) {
      g.lineStyle(4, 0x6f9bff, 0.9).beginPath()
        .arc(L.s.x, L.s.y, L.s.r + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * State.spFrac).strokePath();
    }
    // İksirler: dolu şarj varsa parlak; dış halka bir sonraki şarjın dolma oranı; içilirken beyaz halka
    const flask = (F, k, col, tx) => {
      const n = State.flask[k], full = Math.floor(n + 1e-6), part = n - full;
      g.fillStyle(col, full >= 1 ? 0.75 : 0.2).fillCircle(F.x, F.y, F.r);
      g.lineStyle(2, 0xffffff, State.flaskT[k] > 0 ? 0.95 : 0.35).strokeCircle(F.x, F.y, F.r);
      if (full < BAL.flaskMax && part > 0.01) {
        g.lineStyle(3, col, 1).beginPath().arc(F.x, F.y, F.r + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * part).strokePath();
      }
      tx.setPosition(F.x, F.y).setText(String(full)).setAlpha(full >= 1 ? 1 : 0.5);
    };
    flask(L.fh, 'hp', 0xc22a2a, this.fhTx);
    flask(L.fm, 'mp', 0x2a5ac2, this.fmTx);

    g.fillStyle(0x000000, 0.5).fillCircle(L.rx - 26, T + 72, 20);
    g.lineStyle(2, 0xffffff, 0.35).strokeCircle(L.rx -26, T + 72, 20);
    this.gear.setPosition(L.rx -26, T + 72);
    g.fillStyle(0x000000, 0.5).fillCircle(L.rx -76, T + 72, 20);
    g.lineStyle(2, 0xffffff, 0.35).strokeCircle(L.rx -76, T + 72, 20);
    this.bagBtn.setPosition(L.rx -76, T + 72);
    const fs = this.showFs();
    if (fs) {
      g.fillStyle(0x000000, 0.5).fillCircle(L.rx -126, T + 72, 20);
      g.lineStyle(2, 0xffffff, 0.35).strokeCircle(L.rx -126, T + 72, 20);
    }
    this.fsBtn.setPosition(L.rx -126, T + 72).setVisible(fs);
    this.lblA.setPosition(L.a.x, L.a.y).setText(CHARS[CHAR].aIcon);
    this.lblS.setPosition(L.s.x, L.s.y).setText(CHARS[CHAR].sIcon);
    this.dead.setPosition(L.w / 2, L.h / 2).setText(t('dead')).setVisible(State.dead);
  }
}
