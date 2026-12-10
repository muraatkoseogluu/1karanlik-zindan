// Karakter seçim ekranı.
// Karakter seçimi (dil seçiminden sonra)
class CharScene extends Phaser.Scene {
  constructor() { super('Char'); }
  create() {
    const f = { fontFamily: 'monospace', color: '#fff', stroke: '#000', strokeThickness: 3 };
    this.title = this.add.text(0, 0, t('chooseHero'), { ...f, fontSize: '22px' }).setOrigin(0.5);
    this.cards = ['warrior', 'archer', 'mage'].map(key => {
      const bg = this.add.rectangle(0, 0, 100, 190, 0x2a2733).setStrokeStyle(2, 0x8a2b2b).setInteractive({ useHandCursor: true });
      const img = this.add.image(0, 0, CHARS[key].tex).setScale(2.2);
      const name = this.add.text(0, 0, t('hero_' + key), { ...f, fontSize: '13px', align: 'center', wordWrap: { width: 96 } }).setOrigin(0.5);
      const desc = this.add.text(0, 0, t('heroD_' + key), { ...f, fontSize: '11px', align: 'center', wordWrap: { width: 90 } }).setOrigin(0.5);
      bg.on('pointerdown', () => { Sfx.unlock(); CHAR = key; Save.resume = false; this.scene.start('Game'); });
      return { bg, img, name, desc };
    });
    // Kayıtlı karakter varsa "Devam et" düğmesi
    const sv = Save.data;
    if (sv) {
      this.contBg = this.add.rectangle(0, 0, 320, 44, 0x2a2733).setStrokeStyle(2, 0xd9b84a).setInteractive({ useHandCursor: true });
      this.contTx = this.add.text(0, 0, `${t('continue')}: ${t('hero_' + sv.cls)} ${t('lv')} ${sv.level} · ${t('zone')} ${(sv.zone || 0) + 1}`,
        { ...f, fontSize: '14px' }).setOrigin(0.5);
      this.contBg.on('pointerdown', () => { Sfx.unlock(); CHAR = sv.cls; Save.resume = true; this.scene.start('Game'); });
    }
    this.place();
    this.scale.on('resize', this.place, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.place, this));
  }
  place() {
    const w = this.scale.width, cy = this.scale.height / 2 + 10;
    this.title.setPosition(w / 2, cy - 125);
    if (this.contBg) { this.contBg.setPosition(w / 2, cy + 122); this.contTx.setPosition(w / 2, cy + 122); }
    this.cards.forEach((c, i) => {
      const x = w / 2 + (i - 1) * 108;
      c.bg.setPosition(x, cy); c.img.setPosition(x, cy - 35);
      c.name.setPosition(x, cy + 42); c.desc.setPosition(x, cy + 72);
    });
  }
}
