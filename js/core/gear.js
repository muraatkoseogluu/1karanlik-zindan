// Takılı eşyaların karakter üzerinde çizimi.
// Takılı eşyalar karakterin üzerinde renkli katmanlar olarak görünür (renk = nadirlik).
// ox/oy: karakterin ayak noktasına göre piksel kaydırma.
const GEAR = {
  weapon: { tex: 'eq_sword', ox: 13, oy: -22 }, // yedek; gerçek silah ITEMS/WEAPON_POS'tan gelir
  offhand: { tex: 'eq_shield', ox: -10, oy: -18 },
  head: { tex: 'eq_helmet', ox: 0, oy: -37 },
  body: { tex: 'eq_armor', ox: 0, oy: -19 },
  feet: { tex: 'eq_boots', ox: 0, oy: -2 },
  ring: { tex: 'eq_ring', ox: 12, oy: -14 }
};
function syncGear(scene, store, sprite, scale, alpha, depth) {
  const fx = sprite.flipX ? -1 : 1;
  for (const slot in GEAR) {
    const it = State.equip[slot];
    if (!it) { if (store[slot]) store[slot].setVisible(false); continue; }
    const g = slot === 'weapon' ? { tex: it.tex, ...(WEAPON_POS[it.tex] || WEAPON_POS.eq_sword) } : { ...GEAR[slot], tex: it.tex };
    const s = store[slot] || (store[slot] = scene.add.sprite(0, 0, g.tex).setOrigin(0.5));
    if (s.texture.key !== g.tex) s.setTexture(g.tex);
    s.setVisible(true).setTint(it.tint).setAlpha(alpha).setScale(scale).setFlipX(sprite.flipX)
      .setPosition(sprite.x + g.ox * fx * scale, sprite.y + g.oy * scale).setDepth(depth);
  }
}
