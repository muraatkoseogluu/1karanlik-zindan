// Kod ile üretilen dokular (karakter, düşman, eşya şekilleri, ışık).
// Kod ile üretilen dokular (harici görsel gerekmez).
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    const mk = (key, w, h, draw) => {
      const g = this.make.graphics({ add: false });
      draw(g); g.generateTexture(key, w, h); g.destroy();
    };
    const skin = 0xd9b38c, gold = 0xd4af37;
    const shadow = (g, w = 22) => g.fillStyle(0, 0.45).fillEllipse(16, 42, w, 9);

    // --- Karakterler (silah yok: silah eşya katmanı olarak çizilir) ---
    mk('player', 32, 48, g => {
      shadow(g, 24);
      g.fillStyle(0x2c2c3a).fillRect(11, 29, 4, 11).fillRect(17, 29, 4, 11);
      g.fillStyle(0x1b1b24).fillRect(10, 39, 6, 4).fillRect(16, 39, 6, 4);
      g.fillStyle(0x4d5163).fillRect(8, 15, 16, 16);
      g.fillStyle(0x6a6f82).fillRect(9, 16, 14, 13);
      g.fillStyle(0x8a90a6).fillRect(9, 16, 14, 3);
      g.fillStyle(0x8a2b2b).fillRect(13, 19, 6, 12);
      g.fillStyle(0xb23a3a).fillRect(13, 19, 2, 12);
      g.fillStyle(0x3a2a1a).fillRect(8, 28, 16, 3);
      g.fillStyle(gold).fillRect(15, 28, 2, 3);
      g.fillStyle(0x4d5163).fillRect(5, 18, 3, 10).fillRect(24, 18, 3, 10);
      g.fillStyle(0x3a2a1a).fillCircle(6.5, 29, 2).fillCircle(25.5, 29, 2);
      g.fillStyle(0x8a90a6).fillCircle(7, 17, 4).fillCircle(25, 17, 4);
      g.fillStyle(0xaeb4c8).fillCircle(6, 16, 1.6).fillCircle(24, 16, 1.6);
      g.fillStyle(skin).fillCircle(16, 11, 5.5);
      g.fillStyle(0x7a8094).fillCircle(16, 5, 6).fillRect(10, 5, 12, 5);
      g.fillStyle(0x4d5163).fillRect(15, 8, 2, 6);
      g.fillStyle(0xb22a2a).fillTriangle(16, 0, 12, 5, 20, 5);
      g.fillStyle(0x111111).fillRect(13, 12, 2, 1.5).fillRect(17, 12, 2, 1.5);
    });
    mk('archer', 32, 48, g => {
      shadow(g);
      g.fillStyle(0x4a3a2a).fillRect(11, 29, 4, 11).fillRect(17, 29, 4, 11);
      g.fillStyle(0x2a2018).fillRect(10, 39, 6, 4).fillRect(16, 39, 6, 4);
      g.fillStyle(0x7a5a3a).fillRect(21, 12, 4, 15);
      g.fillStyle(0xe0d0a0).fillRect(21, 9, 1.5, 4).fillRect(23.5, 10, 1.5, 3);
      g.fillStyle(0x2f6b3a).fillRect(9, 16, 14, 14);
      g.fillStyle(0x3f8a4c).fillRect(9, 16, 14, 3);
      g.lineStyle(2, 0x5a3a1a).lineBetween(10, 16, 22, 28);
      g.fillStyle(0x5a3a1a).fillRect(9, 28, 14, 2);
      g.fillStyle(0x2f6b3a).fillRect(6, 18, 3, 10).fillRect(23, 18, 3, 10);
      g.fillStyle(0x8a6a40).fillCircle(7.5, 29, 2).fillCircle(24.5, 29, 2);
      g.fillStyle(0x24502c).fillTriangle(16, 0, 6, 15, 26, 15);
      g.lineStyle(1, 0x3f8a4c).lineBetween(16, 0, 6, 15);
      g.fillStyle(skin).fillCircle(16, 12, 4.2);
      g.fillStyle(0x1a3a20, 0.8).fillEllipse(16, 8.5, 11, 5);
      g.fillStyle(0x111111).fillRect(13.5, 12, 1.5, 1.5).fillRect(17, 12, 1.5, 1.5);
    });
    mk('mage', 32, 48, g => {
      shadow(g);
      g.fillStyle(0x4a2477).fillTriangle(16, 14, 5, 42, 27, 42);
      g.fillStyle(0x6a3aa0).fillTriangle(16, 14, 10, 42, 17, 42);
      g.lineStyle(1, 0x3a1c60).lineBetween(16, 20, 14, 42).lineBetween(16, 20, 21, 42);
      g.lineStyle(2, gold).lineBetween(5.5, 41, 26.5, 41);
      g.fillStyle(gold).fillRect(11, 26, 10, 2);
      g.fillStyle(0x4a2477).fillRect(6, 18, 4, 11).fillRect(22, 18, 4, 11);
      g.fillStyle(skin).fillCircle(8, 30, 2).fillCircle(24, 30, 2);
      g.fillStyle(skin).fillCircle(16, 11.5, 4.5);
      g.fillStyle(0xcfcfd8).fillTriangle(12, 13, 20, 13, 16, 23);
      g.fillStyle(0x111111).fillRect(13.5, 11, 1.5, 1.5).fillRect(17, 11, 1.5, 1.5);
      g.fillStyle(0x2d1650).fillEllipse(16, 8, 19, 4);
      g.fillStyle(0x3d1f66).fillTriangle(16, 0, 10, 8, 22, 8);
      g.fillStyle(gold).fillRect(10, 6.5, 12, 1.5);
      g.fillStyle(0xffe27a).fillCircle(16, 4, 1);
    });
    mk('skeleton', 32, 48, g => {
      shadow(g, 20);
      const bone = 0xd8d2ba, light = 0xece6d0, dark = 0xa59f88;
      g.fillStyle(bone).fillRect(12, 30, 2, 11).fillRect(18, 30, 2, 11);
      g.fillStyle(light).fillCircle(13, 35, 1.8).fillCircle(19, 35, 1.8);
      g.fillStyle(dark).fillRect(10, 40, 5, 2).fillRect(17, 40, 5, 2);
      g.fillStyle(dark).fillRect(11, 28, 10, 3);
      g.fillStyle(0x16151a).fillRect(10, 15, 12, 14);
      g.lineStyle(2, light);
      for (let i = 0; i < 4; i++) {
        g.lineBetween(16, 17 + i * 3, 10, 19 + i * 3);
        g.lineBetween(16, 17 + i * 3, 22, 19 + i * 3);
      }
      g.fillStyle(bone).fillRect(15, 15, 2, 14);
      g.fillStyle(bone).fillRect(6, 17, 2, 12).fillRect(24, 17, 2, 12);
      g.fillStyle(light).fillCircle(7, 29.5, 1.8).fillCircle(25, 29.5, 1.8);
      g.fillStyle(bone).fillCircle(7, 16.5, 2.2).fillCircle(25, 16.5, 2.2);
      g.fillStyle(light).fillCircle(16, 9.5, 6.5);
      g.fillStyle(bone).fillRect(12, 13, 8, 4);
      g.fillStyle(0x111111).fillRect(13, 15, 1, 2).fillRect(15.5, 15, 1, 2).fillRect(18, 15, 1, 2);
      g.fillStyle(0x111111).fillCircle(13.5, 9, 2.2).fillCircle(18.5, 9, 2.2).fillTriangle(16, 11, 15, 13.5, 17, 13.5);
      g.fillStyle(0xff3322).fillCircle(13.5, 9, 1).fillCircle(18.5, 9, 1);
      g.fillStyle(0x8a8f96).fillRect(26, 11, 3, 19);
      g.fillStyle(0x7a4a2a).fillRect(26, 16, 3, 2).fillRect(26, 23, 3, 2);
      g.fillStyle(0x4a3320).fillRect(24, 29, 7, 2).fillRect(26, 31, 3, 4);
    });

    // --- Yerdeki eşya (parıltılı mücevher; nadirlik rengiyle boyanır) ---
    mk('drop', 24, 24, g => {
      const d = [{ x: 12, y: 4 }, { x: 19, y: 12 }, { x: 12, y: 20 }, { x: 5, y: 12 }];
      g.fillStyle(0xffffff, 0.12).fillCircle(12, 12, 12);
      g.fillStyle(0xffffff, 0.22).fillCircle(12, 12, 9);
      g.fillStyle(0xffffff, 1).fillPoints(d, true);
      g.fillStyle(0xbbbbbb, 1).fillPoints([{ x: 12, y: 12 }, { x: 19, y: 12 }, { x: 12, y: 20 }], true);
      g.lineStyle(1, 0x444444, 0.8).strokePoints(d, true);
    });

    // --- Eşya katmanları (beyaz çizilir, nadirlik rengiyle boyanır) ---
    mk('eq_helmet', 12, 6, g => { g.fillStyle(0xffffff).fillRect(0, 3, 12, 3).fillRect(2, 0, 8, 3); g.fillStyle(0x999999).fillRect(0, 5, 12, 1); });
    mk('eq_armor', 14, 10, g => { g.fillStyle(0xffffff).fillRect(0, 0, 14, 10); g.fillStyle(0xcccccc).fillRect(0, 0, 14, 2); g.fillStyle(0x888888).fillRect(6, 0, 2, 10).fillRect(0, 8, 14, 2); });
    mk('eq_boots', 14, 4, g => { g.fillStyle(0xffffff).fillRect(0, 0, 5, 4).fillRect(9, 0, 5, 4); g.fillStyle(0x999999).fillRect(0, 3, 5, 1).fillRect(9, 3, 5, 1); });
    mk('eq_shield', 9, 12, g => { g.fillStyle(0xffffff).fillRect(0, 0, 9, 8).fillTriangle(0, 8, 9, 8, 4, 12); g.fillStyle(0x888888).fillCircle(4, 5, 2); g.lineStyle(1, 0x666666).strokeRect(0, 0, 9, 8); });
    mk('eq_ring', 5, 5, g => { g.fillStyle(0xffffff).fillCircle(2.5, 2.5, 2.5); });
    mk('eq_sword', 5, 20, g => {
      g.fillStyle(0xffffff).fillRect(1, 1, 3, 13).fillTriangle(1, 1, 4, 1, 2.5, 0);
      g.fillStyle(0xbbbbbb).fillRect(2, 2, 1, 11);
      g.fillStyle(0x999999).fillRect(0, 14, 5, 2);
      g.fillStyle(0x777777).fillRect(1.5, 16, 2, 4);
    });
    mk('eq_bow', 10, 22, g => {
      g.lineStyle(2, 0xffffff).beginPath().arc(0, 11, 10, -1.2, 1.2).strokePath();
      g.lineStyle(1, 0xbbbbbb).lineBetween(3.6, 1.7, 3.6, 20.3);
    });
    mk('eq_staff', 6, 30, g => {
      g.fillStyle(0xffffff).fillRect(2, 6, 2, 24);
      g.fillStyle(0xaaaaaa).fillRect(1, 8, 4, 1).fillRect(1, 15, 4, 1);
      g.fillStyle(0xffffff).fillCircle(3, 4, 3.2);
    });

    mk('eq_greatsword', 7, 24, g => {
      g.fillStyle(0xffffff).fillRect(1.5, 1, 4, 16).fillTriangle(1.5, 1, 5.5, 1, 3.5, 0);
      g.fillStyle(0xbbbbbb).fillRect(3, 2, 1, 14);
      g.fillStyle(0x999999).fillRect(0, 17, 7, 2);
      g.fillStyle(0x777777).fillRect(2.5, 19, 2, 5);
    });
    mk('eq_longbow', 12, 28, g => {
      g.lineStyle(2, 0xffffff).beginPath().arc(0, 14, 13, -1.2, 1.2).strokePath();
      g.lineStyle(1, 0xbbbbbb).lineBetween(4.7, 2.2, 4.7, 25.8);
      g.fillStyle(0xdddddd).fillRect(3, 12.5, 4, 3);
    });
    mk('eq_staff2', 8, 30, g => {
      g.fillStyle(0xffffff).fillRect(3, 9, 2, 21);
      g.fillStyle(0xaaaaaa).fillRect(2, 11, 4, 1).fillRect(2, 18, 4, 1);
      g.fillStyle(0xffffff).fillTriangle(4, 0, 0.5, 6, 7.5, 6).fillTriangle(4, 12, 0.5, 6, 7.5, 6);
      g.fillStyle(0xdddddd).fillTriangle(4, 0, 4, 12, 7.5, 6);
    });

    // --- Mermiler ---
    mk('arrow', 18, 6, g => {
      g.fillStyle(0xffffff).fillRect(0, 2.2, 13, 1.6).fillTriangle(13, 0.5, 18, 3, 13, 5.5);
      g.fillStyle(0xcccccc).fillTriangle(0, 0, 3, 3, 0, 3).fillTriangle(0, 6, 3, 3, 0, 3);
    });
    mk('orb', 16, 16, g => {
      g.fillStyle(0xffffff, 0.2).fillCircle(8, 8, 8);
      g.fillStyle(0xffffff, 0.45).fillCircle(8, 8, 5.5);
      g.fillStyle(0xffffff, 1).fillCircle(8, 8, 3.2);
    });

    // --- Işık ve meşale ---
    const gc = this.textures.createCanvas('glow', 64, 64), gx = gc.getContext();
    const gg = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gg.addColorStop(0, 'rgba(255,255,255,1)'); gg.addColorStop(0.4, 'rgba(255,255,255,0.35)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
    gx.fillStyle = gg; gx.fillRect(0, 0, 64, 64); gc.refresh();
    mk('flame', 8, 12, g => { g.fillStyle(0xff7a1a).fillTriangle(4, 0, 0, 12, 8, 12); g.fillStyle(0xffd24a).fillTriangle(4, 4, 1.5, 12, 6.5, 12); });

    // Karanlık kenar efekti (vinyet)
    const ct = this.textures.createCanvas('vig', 256, 256), c = ct.getContext();
    const gr = c.createRadialGradient(128, 128, 40, 128, 128, 180);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.88)');
    c.fillStyle = gr; c.fillRect(0, 0, 256, 256); ct.refresh();

    makeEnemyTextures(this);
    makeUiTextures(this);   // arayüz ve eşya simgeleri (uikit.js)

    Save.boot();
    // Piksel yazı tipi yüklenmeden metin çizilirse yedek yazı tipiyle kalır: önce onu bekle (en çok 1.5 sn)
    let started = false;
    const go = () => { if (started) return; started = true; this.scene.start(Save.hasLang ? 'Char' : 'Lang'); };
    FONT_READY.then(go);
    this.time.delayedCall(1500, go);
  }
}
