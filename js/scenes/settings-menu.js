// Ayarlar paneli (dil, ses, baştan başlat).
// Ayarlar paneli: dil seçimi, ses aç/kapat, kapat. ESC veya ⚙ ile açılır, oyun duraklar.

class SettingsScene extends Phaser.Scene {
  constructor() { super('Settings'); }
  create() {
    const f = { fontFamily: 'monospace', color: '#fff', stroke: '#000', strokeThickness: 3 };
    const btn = (w, h) => this.add.rectangle(0, 0, w, h, 0x2a2733).setStrokeStyle(2, 0x8a2b2b).setInteractive({ useHandCursor: true }).setDepth(2);
    const txt = s => this.add.text(0, 0, s, { ...f, fontSize: '18px' }).setOrigin(0.5).setDepth(3);
    this.dim = this.add.rectangle(0, 0, 10, 10, 0x000000, 0.8).setOrigin(0);
    this.title = this.add.text(0, 0, '', { ...f, fontSize: '24px' }).setOrigin(0.5).setDepth(3);
    this.langLbl = txt('');
    this.langBtns = [['tr', 'Türkçe'], ['en', 'English'], ['de', 'Deutsch']].map(([code, label]) => {
      const bg = btn(96, 46), tx = txt(label);
      bg.on('pointerdown', () => { LANG = code; this.refresh(); });
      return { code, bg, tx };
    });
    this.sndBg = btn(300, 50); this.sndTx = txt('');
    this.sndBg.on('pointerdown', () => { Settings.sound = !Settings.sound; Sfx.play('attack'); this.refresh(); });
    // Tam ekran (tarayıcı izin veriyorsa). Asıl açma parmak kalkınca FS içinde yapılır.
    this.canFs = FS.supported();
    if (this.canFs) {
      this.fsBg = btn(46, 40); this.fsTx = txt('⛶');
      this.fsBg.on('pointerdown', () => FS.request('toggle'));
    }
    this.musBg = btn(300, 50); this.musTx = txt('');
    this.musBg.on('pointerdown', () => { Settings.music = !Settings.music; Music.apply(); Sfx.play('attack'); this.refresh(); });
    this.rstBg = btn(300, 50); this.rstTx = txt('');
    this.rstBg.on('pointerdown', () => { // baştan başlat: sadece karakter seçimine döner
      Save.clear(); Settings.open = false; Controls.x = 0; Controls.y = 0; Controls.attack = false; Controls.special = false;
      this.scene.stop('UI'); this.scene.stop('Game'); this.scene.start('Char');
    });
    this.closeBg = btn(300, 50); this.closeTx = txt('');
    this.closeBg.on('pointerdown', () => toggleSettings(this));
    this.place();
    this.scale.on('resize', this.place, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.place, this));
  }
  // Tasarım koordinatları (merkez 0,0); kamera zoom'u ile her ekrana sığar.
  place() {
    const w = this.scale.width, h = this.scale.height;
    const zoom = Math.min(w / 340, h / 370, 1.4), cam = this.cameras.main;
    cam.setZoom(zoom); cam.centerOn(0, -22);
    this.dim.setSize(6000, 6000).setPosition(-3000, -3000);
    this.title.setPosition(0, -175);
    if (this.canFs) { this.fsBg.setPosition(125, -175); this.fsTx.setPosition(125, -175); }
    this.langLbl.setPosition(0, -140);
    this.langBtns.forEach((b, i) => { const bx = (i - 1) * 102; b.bg.setPosition(bx, -102); b.tx.setPosition(bx, -102); });
    this.sndBg.setPosition(0, -45); this.sndTx.setPosition(0, -45);
    this.musBg.setPosition(0, 13); this.musTx.setPosition(0, 13);
    this.rstBg.setPosition(0, 71); this.rstTx.setPosition(0, 71);
    this.closeBg.setPosition(0, 129); this.closeTx.setPosition(0, 129);
    this.refresh();
  }
  refresh() {
    Save.saveSettings();
    this.title.setText(t('settings'));
    this.langLbl.setText(t('language'));
    this.langBtns.forEach(b => b.bg.setFillStyle(b.code === LANG ? 0x8a2b2b : 0x2a2733));
    this.sndTx.setText(`${Settings.sound ? '🔊' : '🔇'} ${t('sound')}: ${t(Settings.sound ? 'on' : 'off')}`);
    this.musTx.setText(`${Settings.music ? '🎵' : '🔇'} ${t('music')}: ${t(Settings.music ? 'on' : 'off')}`);
    this.rstTx.setText(t('restart'));
    this.closeTx.setText(t('close'));
  }
}
