// Yeni düşman, boss ve portal görselleri (kodla çizilir). BootScene.create içinden çağrılır.
function makeEnemyTextures(scene) {
  const mk = (key, w, h, draw) => {
    const g = scene.make.graphics({ add: false });
    draw(g); g.generateTexture(key, w, h); g.destroy();
  };
  // İskelet çizici: renk ve silah seçenekleriyle (32x48, ayak noktası alt orta)
  const skel = (g, o) => {
    const bone = o.bone || 0xd8d2ba, light = o.light || 0xece6d0, dark = o.dark || 0xa59f88;
    g.fillStyle(0, 0.45).fillEllipse(16, 42, 20, 8);
    if (o.cape) { g.fillStyle(o.cape).fillRect(8, 15, 16, 25); }
    if (o.robe) {
      g.fillStyle(o.robe).fillTriangle(16, 14, 4, 43, 28, 43);
      g.fillStyle(o.robe2).fillTriangle(16, 14, 11, 43, 21, 43);
      g.fillStyle(o.trim).fillRect(5, 41, 22, 2);
      g.fillStyle(o.trim).fillRect(11, 27, 10, 2);
    } else {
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
    }
    g.fillStyle(bone).fillRect(6, 17, 2, 12).fillRect(24, 17, 2, 12);
    g.fillStyle(light).fillCircle(7, 29.5, 1.8).fillCircle(25, 29.5, 1.8);
    g.fillStyle(bone).fillCircle(7, 16.5, 2.2).fillCircle(25, 16.5, 2.2);
    if (o.pauldron) g.fillStyle(o.pauldron).fillCircle(7, 16, 3.6).fillCircle(25, 16, 3.6);
    // kafatası
    g.fillStyle(light).fillCircle(16, 9.5, 6.5);
    g.fillStyle(bone).fillRect(12, 13, 8, 4);
    if (o.hood) {
      g.fillStyle(o.hood).fillTriangle(16, 0, 7.5, 14, 24.5, 14);
      g.fillStyle(o.hood2 || 0x050505).fillEllipse(16, 10, 10, 9);
    } else {
      g.fillStyle(0x111111).fillRect(13, 15, 1, 2).fillRect(15.5, 15, 1, 2).fillRect(18, 15, 1, 2);
      g.fillStyle(0x111111).fillCircle(13.5, 9, 2.2).fillCircle(18.5, 9, 2.2).fillTriangle(16, 11, 15, 13.5, 17, 13.5);
    }
    g.fillStyle(o.eye || 0xff3322).fillCircle(13.5, 9.5, 1.2).fillCircle(18.5, 9.5, 1.2);
    if (o.crown) {
      g.fillStyle(0xd4af37).fillRect(11, 3, 10, 3);
      g.fillTriangle(11, 3, 12, 0, 13.5, 3).fillTriangle(14.5, 3, 16, 0, 17.5, 3).fillTriangle(18.5, 3, 20, 0, 21, 3);
      g.fillStyle(0xff3344).fillCircle(16, 4.5, 1);
    }
    // silah
    if (o.weapon === 'sword') {
      g.fillStyle(0x8a8f96).fillRect(26, 11, 3, 19);
      g.fillStyle(0x7a4a2a).fillRect(26, 16, 3, 2).fillRect(26, 23, 3, 2);
      g.fillStyle(0x4a3320).fillRect(24, 29, 7, 2).fillRect(26, 31, 3, 4);
    } else if (o.weapon === 'greatsword') {
      g.fillStyle(0xb8bec8).fillRect(26, 6, 4, 25).fillTriangle(26, 6, 30, 6, 28, 2);
      g.fillStyle(0xe6ebf2).fillRect(27, 7, 1, 22);
      g.fillStyle(0xd4af37).fillRect(24, 30, 8, 2);
      g.fillStyle(0x4a3320).fillRect(26.5, 32, 3, 5);
    } else if (o.weapon === 'bow') {
      g.lineStyle(2, 0x7a5a3a).beginPath().arc(22, 22, 9, -1.15, 1.15).strokePath();
      g.lineStyle(1, 0xe0e0e0).lineBetween(25.7, 13.8, 25.7, 30.2);
    } else if (o.weapon === 'daggers') {
      g.fillStyle(0xcfd4dc).fillRect(6, 20, 2, 9).fillRect(24, 20, 2, 9);
      g.fillStyle(0x6a4a2a).fillRect(5, 28, 4, 2).fillRect(23, 28, 4, 2);
    } else if (o.weapon === 'staff') {
      g.fillStyle(0x5a3a1a).fillRect(26, 10, 2, 32);
      g.fillStyle(o.orb, 0.3).fillCircle(27, 8, 7);
      g.fillStyle(o.orb).fillCircle(27, 8, 4);
      g.fillStyle(0xffffff, 0.7).fillCircle(26, 7, 1.3);
    }
  };

  mk('skel_fast', 32, 48, g => skel(g, { bone: 0xe8c8a0, light: 0xf6dcb8, dark: 0xb08a60, eye: 0xff9a00, weapon: 'daggers' }));
  mk('skel_archer', 32, 48, g => skel(g, { bone: 0xcdd0b4, light: 0xe2e6cc, dark: 0x9a9e82, hood: 0x2c5a34, hood2: 0x0b1a10, eye: 0x88ff66, weapon: 'bow' }));
  mk('boss_king', 32, 48, g => skel(g, { bone: 0xe6dfc4, light: 0xf4eed8, cape: 0x8a1c1c, crown: true, pauldron: 0x7a7f88, eye: 0xff2222, weapon: 'greatsword' }));
  mk('boss_archer', 32, 48, g => skel(g, { bone: 0x9fb0a0, light: 0xbccbbd, dark: 0x6a7a6c, cape: 0x14281c, hood: 0x1c3a28, hood2: 0x050c08, pauldron: 0x24402e, eye: 0x66ff88, weapon: 'bow' }));
  mk('boss_lich', 32, 48, g => skel(g, { bone: 0xcfc9e0, light: 0xe6e0f4, robe: 0x4a2477, robe2: 0x6a3aa0, trim: 0xd4af37, hood: 0x3a1c60, hood2: 0x080410, eye: 0xcc66ff, weapon: 'staff', orb: 0xcc66ff }));
  // Portal halkası (renk tint ile verilir)
  mk('portal', 56, 28, g => {
    g.fillStyle(0xffffff, 0.22).fillEllipse(28, 14, 46, 20);
    g.lineStyle(4, 0xffffff, 1).strokeEllipse(28, 14, 48, 22);
    g.lineStyle(2, 0xffffff, 0.6).strokeEllipse(28, 14, 32, 14);
  });
}
