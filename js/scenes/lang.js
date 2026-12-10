// Dil seçim ekranı.
// Oyun açılışında dil seçimi
class LangScene extends Phaser.Scene {
  constructor() { super('Lang'); }
  create() {
    const f = { fontFamily: 'monospace', color: '#fff', stroke: '#000', strokeThickness: 3 };
    this.title = this.add.text(0, 0, 'Dil / Language / Sprache', { ...f, fontSize: '22px' }).setOrigin(0.5);
    this.btns = [['tr', 'Türkçe'], ['en', 'English'], ['de', 'Deutsch']].map(([code, label]) => {
      const bg = this.add.rectangle(0, 0, 240, 56, 0x2a2733).setStrokeStyle(2, 0x8a2b2b).setInteractive({ useHandCursor: true });
      const tx = this.add.text(0, 0, label, { ...f, fontSize: '22px' }).setOrigin(0.5);
      bg.on('pointerdown', () => { Sfx.unlock(); LANG = code; Save.saveSettings(); this.scene.start('Char'); });
      return { bg, tx };
    });
    this.place();
    this.scale.on('resize', this.place, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.place, this));
  }
  place() {
    const w = this.scale.width, cy = this.scale.height / 2;
    this.title.setPosition(w / 2, cy - 110);
    this.btns.forEach((b, i) => { b.bg.setPosition(w / 2, cy - 30 + i * 72); b.tx.setPosition(w / 2, cy - 30 + i * 72); });
  }
}
