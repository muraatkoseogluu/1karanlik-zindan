// Oyun sahnesi eklentisi: bölümler (harita yükleme/temizleme) ve boss ölünce açılan portal.
Object.assign(GameScene.prototype, {
  // Bölüm z'yi kurar: harita, meşaleler, oyuncunun yeri ve ilk düşmanlar.
  loadZone(z) {
    this.clearZone();
    State.zone = z;
    this.buildMap();
    this.bakeMap();
    this.addTorches();
    const c = MAP_N * TILE / 2, p = this.p;
    p.x = c; p.y = c; p.skill = null;
    this.spawnT = 0;
    for (let i = 0; i < 5; i++) this.spawnEnemy();
    this.toast(`${t('zone')} ${z + 1}: ${zoneOf(z)[LANG]}`, '#ffffff');
    Music.setZone(z);
  },

  // Önceki bölümden kalan her şeyi siler.
  clearZone() {
    if (this.mapImg) { this.mapImg.destroy(); this.mapImg = null; }
    for (const o of this.torchObjs || []) { this.tweens.killTweensOf(o); o.destroy(); }
    this.torchObjs = [];
    for (const e of this.enemies) { e.sprite.destroy(); if (e.nameTxt) e.nameTxt.destroy(); }
    for (const list of [this.drops, this.projs, this.eprojs]) { list.forEach(o => o.sprite.destroy()); }
    this.enemies.length = 0; this.drops.length = 0; this.projs.length = 0; this.eprojs.length = 0;
    this.destroyPortal();
  },

  destroyPortal() {
    if (!this.portal) return;
    for (const o of [this.portal.ring, this.portal.glow]) { this.tweens.killTweensOf(o); o.destroy(); }
    this.portal = null;
  },

  // Boss'un öldüğü yerin biraz yanında portal açar (yerdeki eşyayı toplamaya vakit kalsın diye).
  openPortal(x, y) {
    if (this.portal) return;
    let px = x, py = y;
    for (let k = 0; k < 40; k++) {
      const a = Math.random() * Math.PI * 2, bx = x + Math.cos(a) * 80, by = y + Math.sin(a) * 80;
      // duvarda olmasın ve oyuncunun hemen üstünde açılıp anında geçiş yaptırmasın
      if (!this.blocked(bx, by, 14) && Math.hypot(bx - this.p.x, by - this.p.y) > 60) { px = bx; py = by; break; }
    }
    const col = zoneOf(State.zone + 1).torch;
    const ring = this.add.sprite(0, 0, 'portal').setTint(col);
    const glow = this.add.sprite(0, 0, 'glow').setBlendMode(Phaser.BlendModes.ADD).setTint(col).setScale(3).setAlpha(0.6);
    this.tweens.add({ targets: glow, alpha: 0.3, scale: 2.4, duration: 700, yoyo: true, repeat: -1 });
    this.tweens.add({ targets: ring, scaleX: 1.12, scaleY: 1.12, duration: 900, yoyo: true, repeat: -1 });
    this.portal = { x: px, y: py, ring, glow };
    this.fxCircle(px, py, 60, col);
    this.toast(t('portalOpen'), '#d9b8ff');
  },

  updatePortal() {
    const pt = this.portal;
    if (!pt) return;
    const s = iso(pt.x, pt.y);
    pt.ring.setPosition(s.x, s.y).setDepth(s.y - 2);
    pt.glow.setPosition(s.x, s.y - 6).setDepth(s.y - 3);
    if (!State.dead && Math.hypot(this.p.x - pt.x, this.p.y - pt.y) < 26) this.nextZone();
  },

  nextZone() {
    this.cameras.main.flash(350, 170, 110, 255);
    Sfx.play('special');
    this.fillFlasks(BAL.flaskMax);   // yeni bölüme iksirler dolu girilir
    this.loadZone(State.zone + 1);
    Save.write();
  }
});
