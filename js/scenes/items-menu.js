// Eşya menüsü (K / 🎒).
// Karakter önizlemesi, takılı eşyalar ve çanta. Bir eşyaya ilk dokunuş ayrıntılarını (bonuslarını) gösterir,
// aynı eşyaya ikinci dokunuş takar (çantadaysa) veya çıkarır (takılıysa).
// İki düzen var: yatay ekranda geniş (660x350, solda karakter, sağda çanta), dikeyde dar (360x500).
// Tasarım koordinatları sabit; kamera zoom'u ile ekrana sığdırılır. Ekran dönünce sahne yeniden kurulur.
const ITEMS_LAYOUT = {
  wide: { W: 660, H: 350, title: -156, stats: [-318, -136], pv: [-270, -22, 2.2],
    eq: [-205, -122, 22, 200], bagLbl: [12, -136], bag: [12, 172, -114, 22, 156], bagFont: '11px',
    box: [0, 72, 644, 74], close: 145 },
  tall: { W: 360, H: 500, title: -232, stats: [-170, -212], pv: [-125, -68, 2.4],
    eq: [-62, -188, 24, 228], bagLbl: [-170, -42], bag: [-170, 4, -20, 22, 166], bagFont: '10px',
    box: [0, 152, 344, 84], close: 222 }
};

class ItemsScene extends Phaser.Scene {
  constructor() { super('Items'); }
  create() {
    const f = { fontFamily: 'monospace', color: '#fff', stroke: '#000', strokeThickness: 3 };
    this.wide = this.scale.width > this.scale.height;
    const P = this.P = ITEMS_LAYOUT[this.wide ? 'wide' : 'tall'];
    this.f = f; this.dyn = []; this.gear = {};
    this.sel = this.keepSel ? this.sel : null;   // sadece ekran dönünce seçim korunur
    this.keepSel = false;
    this.add.rectangle(0, 0, 6000, 6000, 0x000000, 0.8);
    this.add.rectangle(0, 0, P.W, P.H, 0x15131c, 0.97).setStrokeStyle(2, 0x8a2b2b);
    this.title = this.add.text(0, P.title, '', { ...f, fontSize: '18px' }).setOrigin(0.5);
    this.stats = this.add.text(P.stats[0], P.stats[1], '', { ...f, fontSize: '11px', color: '#ffd23f' });
    this.pv = this.add.sprite(P.pv[0], P.pv[1], CHARS[CHAR].tex).setOrigin(0.5, 0.875).setScale(P.pv[2]).setDepth(2);
    this.bagLbl = this.add.text(P.bagLbl[0], P.bagLbl[1], '', { ...f, fontSize: '12px' });
    // Ayrıntı kutusu
    const [bx, by, bw, bh] = P.box, left = bx - bw / 2 + 8, top = by - bh / 2 + 6;
    this.add.rectangle(bx, by, bw, bh, 0x0d0c12, 1).setStrokeStyle(1, 0x4a4458);
    this.dName = this.add.text(left, top, '', { ...f, fontSize: '12px', wordWrap: { width: bw - 16 } });
    this.dBody = this.add.text(left, top + 18, '', { ...f, fontSize: '11px', color: '#dddddd', wordWrap: { width: bw - 16 }, lineSpacing: 2 });
    const cb = this.add.rectangle(0, P.close, 200, 34, 0x2a2733).setStrokeStyle(2, 0x8a2b2b).setInteractive({ useHandCursor: true });
    this.closeTx = this.add.text(0, P.close, '', { ...f, fontSize: '16px' }).setOrigin(0.5);
    cb.on('pointerdown', () => toggleItems(this));
    this.fit();
    this.scale.on('resize', this.fit, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.fit, this));
    this.refresh();
  }
  fit() {
    // Ekran yönü değiştiyse diğer düzene geç
    if ((this.scale.width > this.scale.height) !== this.wide) { this.keepSel = true; this.scene.restart(); return; }
    const P = this.P;
    this.cameras.main.setZoom(Math.min(this.scale.width / (P.W + 16), this.scale.height / (P.H + 12), 1.4)).centerOn(0, 0);
  }
  // Dokunma: ilk dokunuş seçer, seçili eşyaya ikinci dokunuş takar / çıkarır
  tap(it, slot) {
    if (this.sel && this.sel.it === it) {
      if (slot) unequipSlot(slot); else equipItem(it, false);
      this.sel = null;
    } else this.sel = { it, slot };
    this.refresh();
  }
  detail() {
    const s = this.sel;
    if (!s || !(s.slot ? State.equip[s.slot] === s.it : State.inv.includes(s.it))) {
      this.sel = null;
      this.dName.setText('').setColor('#ffffff');
      this.dBody.setText(t('tapHint'));
      return;
    }
    const it = s.it, base = itemStat(it).trim();
    this.dName.setText(`${itemName(it)} · ${t(it.rarity.key)} · ${t('ilvl')} ${it.ilvl}`).setColor(it.rarity.css);
    const mods = modLines(it);
    this.dBody.setText([(base ? base + '   ' : '') + mods.join('   '), s.slot ? t('tapUnequip') : t('tapEquip')].join('\n'));
  }
  refresh() {
    this.dyn.forEach(o => o.destroy()); this.dyn = [];
    const f = this.f, P = this.P, sel = this.sel && this.sel.it;
    this.title.setText(`${t('items')} - ${t('hero_' + CHAR)}`);
    this.closeTx.setText(t('close'));
    const mark = it => (it === sel ? '▶ ' : '');
    const [ex, ey, estep, ew] = P.eq;
    ['weapon', 'offhand', 'head', 'body', 'feet', 'ring'].forEach((slot, i) => {
      const it = State.equip[slot];
      const tx = this.add.text(ex, ey + i * estep, `${it ? mark(it) : ''}${t('slot_' + slot)}: ${it ? itemName(it) + itemTag(it) : '-'}`,
        { ...f, fontSize: '11px', color: it ? it.rarity.css : '#777777', padding: { y: 4 }, fixedWidth: ew });
      if (it) tx.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.tap(it, slot));
      this.dyn.push(tx);
    });
    this.bagLbl.setText(`${t('bag')} (${State.inv.length}/${BAG_MAX})`);
    const sp = gearSpd(), as = gearAs(), cr = gearCrit(), rg = gearRegen();
    this.stats.setText(`⚔+${gearDmg()} 🛡+${gearDef()} ❤+${gearHp()} 💧+${gearMp()}` +
      (as ? ` ⚡${as}%` : '') + (cr ? ` 💥${cr}%` : '') + (sp ? ` 👢${sp}%` : '') + (rg ? ` ✚${rg}/s` : ''));
    const [bx1, bx2, by0, bstep, bw] = P.bag;
    State.inv.forEach((it, i) => {
      const tx = this.add.text(i < 6 ? bx1 : bx2, by0 + (i % 6) * bstep, mark(it) + itemName(it) + itemTag(it),
        { ...f, fontSize: P.bagFont, color: it.rarity.css, padding: { y: 4 }, fixedWidth: bw }).setInteractive({ useHandCursor: true });
      tx.on('pointerdown', () => this.tap(it, null));
      this.dyn.push(tx);
    });
    this.detail();
    syncGear(this, this.gear, this.pv, P.pv[2], 1, 5);
  }
}
