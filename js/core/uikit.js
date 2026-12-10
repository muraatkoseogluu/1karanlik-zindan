// Arayüz kiti: altın çerçeveli koyu paneller, yuvalar, barlar, düğmeler ve kodla çizilen arayüz simgeleri.
// Tüm menüler ve HUD bu yardımcıları kullanır; renkleri değiştirmek için UIC'yi düzenle.
const UIC = {
  fill: 0x17151d, fill2: 0x221e2a, dark: 0x060509, slot: 0x0d0c11,
  gold: 0xb8903c, goldLight: 0xf0cf72, goldDark: 0x5a421c,
  btn: 0x2b2633, btnSel: 0x5a2424, btnDown: 0x3a3344,
  css: { gold: '#f0cf72', dim: '#a59a86', text: '#f2ece0', blue: '#8fb3ff' }
};

// Metin stili: piksel yazı tipi + siyah kontur. resolution 2: zoom'da bulanık olmasın.
const ts = (size, color = UIC.css.text, extra) => ({ fontFamily: FONT, fontSize: size + 'px', color,
  stroke: '#000', strokeThickness: Math.max(2, Math.round(size / 5)), resolution: 2, ...extra });

// Panel: gölge + koyu dış çizgi + altın çerçeve + koyu iç + dolgu (üstü biraz açık) + köşe perçinleri
function uiPanel(g, x, y, w, h, o = {}) {
  const fill = o.fill !== undefined ? o.fill : UIC.fill;
  if (!o.noShadow) g.fillStyle(0x000000, 0.45).fillRect(x + 4, y + 5, w, h);
  g.fillStyle(UIC.dark, 1).fillRect(x - 4, y - 4, w + 8, h + 8);
  g.fillStyle(UIC.goldDark, 1).fillRect(x - 3, y - 3, w + 6, h + 6);
  g.fillStyle(UIC.gold, 1).fillRect(x - 2, y - 2, w + 4, h + 4);
  g.fillStyle(UIC.goldLight, 1).fillRect(x - 2, y - 2, w + 4, 1);
  g.fillStyle(UIC.dark, 1).fillRect(x - 1, y - 1, w + 2, h + 2);
  g.fillStyle(fill, o.alpha !== undefined ? o.alpha : 0.97).fillRect(x, y, w, h);
  g.fillStyle(0xffffff, 0.035).fillRect(x, y, w, Math.min(h / 2, 40));
  if (o.header) {   // başlık şeridi
    g.fillStyle(UIC.dark, 0.55).fillRect(x, y, w, o.header);
    g.fillStyle(UIC.goldDark, 1).fillRect(x + 6, y + o.header, w - 12, 1);
    g.fillStyle(UIC.gold, 0.7).fillRect(x + 6, y + o.header + 1, w - 12, 1);
  }
  if (!o.noStuds) for (const [cx, cy] of [[x - 3, y - 3], [x + w - 4, y - 3], [x - 3, y + h - 4], [x + w - 4, y + h - 4]]) {
    g.fillStyle(UIC.dark, 1).fillRect(cx - 1, cy - 1, 9, 9);
    g.fillStyle(UIC.gold, 1).fillRect(cx, cy, 7, 7);
    g.fillStyle(UIC.goldLight, 1).fillRect(cx + 1, cy + 1, 3, 2);
    g.fillStyle(UIC.goldDark, 1).fillRect(cx + 2, cy + 3, 3, 3);
  }
}

// Eşya yuvası (kare): kenar rengi = nadirlik, sel = seçili (altın parıltı)
function uiSlot(g, cx, cy, s, border = 0x4a4458, sel = false) {
  const x = cx - s / 2, y = cy - s / 2;
  if (sel) g.fillStyle(UIC.goldLight, 0.9).fillRect(x - 4, y - 4, s + 8, s + 8);
  g.fillStyle(UIC.dark, 1).fillRect(x - 2, y - 2, s + 4, s + 4);
  g.fillStyle(border, 1).fillRect(x - 1, y - 1, s + 2, s + 2);
  g.fillStyle(UIC.slot, 1).fillRect(x + 1, y + 1, s - 2, s - 2);
  g.fillStyle(0x000000, 0.35).fillRect(x + 1, y + 1, s - 2, 3);
  g.fillStyle(0xffffff, 0.04).fillRect(x + 1, y + s - 5, s - 2, 4);
}

// Çerçeveli bar (can/mana/xp): parlak üst şerit, koyu alt şerit, ortada yazı (yazı ayrı Text nesnesi)
function uiBar(g, x, y, w, h, frac, col, bg = 0x140f14) {
  g.fillStyle(UIC.dark, 1).fillRect(x - 2, y - 2, w + 4, h + 4);
  g.fillStyle(UIC.goldDark, 1).fillRect(x - 1, y - 1, w + 2, h + 2);
  g.fillStyle(bg, 1).fillRect(x, y, w, h);
  const fw = Math.round(w * Phaser.Math.Clamp(frac, 0, 1));
  if (fw > 0) {
    g.fillStyle(col, 1).fillRect(x, y, fw, h);
    g.fillStyle(0xffffff, 0.28).fillRect(x, y, fw, Math.max(1, Math.floor(h / 3)));
    g.fillStyle(0x000000, 0.25).fillRect(x, y + h - Math.max(1, Math.floor(h / 4)), fw, Math.max(1, Math.floor(h / 4)));
  }
}

// Dikdörtgen düğme (çerçeve + yazı). setSelected: seçili (kırmızımsı), basılıyken açılır.
class UIButton extends Phaser.GameObjects.Container {
  constructor(scene, w, h, label, size = 16, onDown = null) {
    super(scene, 0, 0);
    this.w = w; this.h = h; this.sel = false; this.down = false;
    this.g = scene.add.graphics();
    this.txt = scene.add.text(0, 0, label, ts(size)).setOrigin(0.5);
    this.add([this.g, this.txt]);
    this.setSize(w, h).setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => { this.down = true; this.draw(); if (onDown) onDown(); });
    const up = () => { if (this.down) { this.down = false; this.draw(); } };
    this.on('pointerup', up); this.on('pointerout', up);
    scene.add.existing(this);
    this.draw();
  }
  setLabel(s) { this.txt.setText(s); return this; }
  setSelected(b) { if (this.sel !== b) { this.sel = b; this.draw(); } return this; }
  draw() {
    const g = this.g, w = this.w, h = this.h, x = -w / 2, y = -h / 2;
    g.clear();
    g.fillStyle(UIC.dark, 1).fillRect(x - 2, y - 2, w + 4, h + 4);
    g.fillStyle(this.sel ? UIC.goldLight : UIC.gold, 1).fillRect(x - 1, y - 1, w + 2, h + 2);
    g.fillStyle(UIC.dark, 1).fillRect(x, y, w, h);
    g.fillStyle(this.down ? UIC.btnDown : this.sel ? UIC.btnSel : UIC.btn, 1).fillRect(x + 1, y + 1, w - 2, h - 2);
    g.fillStyle(0xffffff, this.down ? 0.12 : 0.07).fillRect(x + 1, y + 1, w - 2, Math.floor(h / 2) - 1);
    g.fillStyle(0x000000, 0.3).fillRect(x + 1, y + h - 4, w - 2, 3);
  }
}

// Kodla çizilen arayüz simgeleri (BootScene'den çağrılır).
// ico_*: eşya simgeleri 32x32, açık gri tonlarda çizilir; eşyanın rengiyle (tint) boyanır.
function makeUiTextures(scene) {
  const mk = (key, w, h, draw) => { const g = scene.make.graphics({ add: false }); draw(g); g.generateTexture(key, w, h); g.destroy(); };
  const W = 0xffffff, L = 0xd8d8d8, M = 0xa8a8a8, D = 0x707070, K = 0x2a2a2a;

  // --- HUD düğme simgeleri (renkli) ---
  mk('ui_gear', 24, 24, g => {
    g.fillStyle(0xcfc6b0);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.fillCircle(12 + Math.cos(a) * 9, 12 + Math.sin(a) * 9, 2.6); }
    g.fillCircle(12, 12, 8); g.fillStyle(0x8a8170).fillCircle(12, 12, 5.5); g.fillStyle(0x1a1820).fillCircle(12, 12, 3);
  });
  mk('ui_bag', 24, 24, g => {
    g.fillStyle(0x5a3a1e).fillRoundedRect(3, 7, 18, 15, 4);
    g.fillStyle(0x8a5a2e).fillRoundedRect(4, 8, 16, 12, 3);
    g.lineStyle(2, 0x5a3a1e).strokeEllipse(12, 6, 10, 7);
    g.fillStyle(0xd4af37).fillRect(10, 12, 4, 4); g.fillStyle(0x3a2412).fillRect(4, 11, 16, 1);
  });
  mk('ui_full', 24, 24, g => {
    g.fillStyle(0xe8e0cc);
    for (const [x, y, sx, sy] of [[3, 3, 1, 1], [21, 3, -1, 1], [3, 21, 1, -1], [21, 21, -1, -1]]) {
      g.fillRect(Math.min(x, x + sx * 7), y - (sy < 0 ? 2 : 0), 7, 2);
      g.fillRect(x - (sx < 0 ? 2 : 0), Math.min(y, y + sy * 7), 2, 7);
    }
  });
  // İksir şişeleri
  const potion = (key, liquid, light) => mk(key, 22, 28, g => {
    g.fillStyle(0x6a4a2a).fillRect(8, 1, 6, 4);                       // mantar
    g.fillStyle(0xbfd8e0, 0.9).fillRect(8, 5, 6, 5);                  // boyun
    g.fillStyle(0xbfd8e0, 0.9).fillCircle(11, 18, 9.5);               // cam
    g.fillStyle(liquid).fillCircle(11, 19, 8);
    g.fillStyle(liquid).fillRect(4, 14, 14, 4);
    g.fillStyle(light).fillCircle(8, 16, 2.2);
    g.fillStyle(0xffffff, 0.8).fillRect(6, 12, 2, 3);
  });
  potion('ui_pot_hp', 0xc0202a, 0xff7070);
  potion('ui_pot_mp', 0x2040c0, 0x80a8ff);

  // --- Eşya simgeleri ---
  mk('ico_eq_sword', 32, 32, g => {
    g.fillStyle(K).fillTriangle(25, 3, 29, 3, 29, 7); g.fillStyle(L).fillTriangle(24, 4, 28, 4, 12, 20); g.fillStyle(W).fillTriangle(28, 4, 28, 8, 12, 20);
    g.fillStyle(M).fillTriangle(24, 4, 12, 20, 10, 18);
    g.fillStyle(D).fillRect(7, 17, 9, 3).fillRect(8, 16, 3, 9);   // balçak
    g.fillStyle(M).fillRect(4, 23, 6, 3); g.fillStyle(D).fillCircle(4, 27, 2.5);
  });
  mk('ico_eq_greatsword', 32, 32, g => {
    g.fillStyle(L).fillTriangle(29, 2, 30, 7, 12, 22); g.fillStyle(W).fillTriangle(29, 2, 24, 3, 9, 19);
    g.fillStyle(M).fillTriangle(30, 7, 12, 22, 10, 20);
    g.fillStyle(W).fillRect(4, 16, 13, 3).fillRect(6, 14, 3, 13);
    g.fillStyle(M).fillRect(2, 24, 6, 4); g.fillStyle(D).fillCircle(2.5, 29, 2.5);
  });
  mk('ico_eq_bow', 32, 32, g => {
    g.lineStyle(4, M).beginPath().arc(4, 16, 18, -1.05, 1.05).strokePath();
    g.lineStyle(2, W).beginPath().arc(4, 16, 18, -1.05, 1.05).strokePath();
    g.lineStyle(1, L).lineBetween(13, 1, 13, 31);
    g.fillStyle(D).fillRect(20, 13, 4, 6);
  });
  mk('ico_eq_longbow', 32, 32, g => {
    g.lineStyle(4, M).beginPath().arc(0, 16, 22, -0.82, 0.82).strokePath();
    g.lineStyle(2, W).beginPath().arc(0, 16, 22, -0.82, 0.82).strokePath();
    g.lineStyle(1, L).lineBetween(15, 0, 15, 32);
    g.fillStyle(D).fillRect(20, 13, 4, 6); g.fillStyle(W).fillCircle(22, 4, 1.5).fillCircle(22, 28, 1.5);
  });
  mk('ico_eq_staff', 32, 32, g => {
    g.lineStyle(3, M).lineBetween(6, 29, 22, 9);
    g.fillStyle(D).fillRect(10, 21, 4, 2);
    g.fillStyle(W, 0.35).fillCircle(24, 7, 7); g.fillStyle(W).fillCircle(24, 7, 4.5); g.fillStyle(L).fillCircle(25, 8, 2.5);
  });
  mk('ico_eq_staff2', 32, 32, g => {
    g.lineStyle(3, M).lineBetween(5, 30, 20, 12);
    g.fillStyle(W).fillTriangle(24, 1, 18, 9, 30, 9); g.fillStyle(L).fillTriangle(18, 9, 30, 9, 24, 18);
    g.fillStyle(M).fillTriangle(24, 1, 24, 18, 30, 9); g.fillStyle(W, 0.4).fillCircle(24, 9, 10);
  });
  mk('ico_eq_shield', 32, 32, g => {
    g.fillStyle(D).fillRect(5, 3, 22, 15).fillTriangle(5, 18, 27, 18, 16, 30);
    g.fillStyle(L).fillRect(7, 5, 18, 12).fillTriangle(7, 17, 25, 17, 16, 27);
    g.fillStyle(W).fillRect(7, 5, 18, 3);
    g.fillStyle(M).fillRect(15, 5, 2, 20).fillRect(7, 11, 18, 2); g.fillStyle(D).fillCircle(16, 12, 3);
  });
  mk('ico_eq_helmet', 32, 32, g => {
    g.fillStyle(D).fillRoundedRect(5, 6, 22, 21, { tl: 10, tr: 10, bl: 2, br: 2 });
    g.fillStyle(L).fillRoundedRect(7, 7, 18, 18, { tl: 9, tr: 9, bl: 1, br: 1 });
    g.fillStyle(W).fillRect(10, 8, 6, 3);
    g.fillStyle(K).fillRect(8, 15, 16, 3).fillRect(15, 15, 2, 9);
    g.fillStyle(M).fillRect(5, 24, 22, 3);
  });
  mk('ico_eq_armor', 32, 32, g => {
    g.fillStyle(D).fillRect(4, 6, 24, 23);
    g.fillStyle(L).fillRect(6, 8, 20, 19);
    g.fillStyle(W).fillRect(6, 8, 20, 3);
    g.fillStyle(M).fillRect(15, 8, 2, 19).fillRect(6, 22, 20, 2);
    g.fillStyle(D).fillTriangle(11, 6, 21, 6, 16, 12);   // yaka
    g.fillStyle(M).fillCircle(5, 9, 4).fillCircle(27, 9, 4);
  });
  mk('ico_eq_boots', 32, 32, g => {
    const boot = x => { g.fillStyle(D).fillRect(x, 6, 9, 18).fillRect(x, 20, 14, 7);
      g.fillStyle(L).fillRect(x + 1, 7, 7, 16).fillRect(x + 1, 21, 12, 5); g.fillStyle(M).fillRect(x, 24, 14, 3); g.fillStyle(W).fillRect(x + 1, 7, 7, 2); };
    boot(2); boot(16);
  });
  mk('ico_eq_ring', 32, 32, g => {
    g.lineStyle(5, D).strokeCircle(16, 19, 9); g.lineStyle(3, L).strokeCircle(16, 19, 9);
    g.lineStyle(1, W).beginPath().arc(16, 19, 9, 3.4, 4.6).strokePath();
    g.fillStyle(D).fillCircle(16, 9, 5.5); g.fillStyle(W).fillCircle(16, 9, 4); g.fillStyle(0xffffff).fillCircle(14.8, 7.8, 1.3);
  });
}
// Boş yuvada soluk gösterilecek simge (yuva türüne göre)
const SLOT_ICON = { weapon: 'ico_eq_sword', offhand: 'ico_eq_shield', head: 'ico_eq_helmet', body: 'ico_eq_armor', feet: 'ico_eq_boots', ring: 'ico_eq_ring' };
