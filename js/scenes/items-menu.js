// Eşya menüsü (K).
// Eşya menüsü: karakter önizlemesi, takılı eşyalar (dokun = çıkar) ve çanta (dokun = tak). Sabit 360x440 tasarım alanı, ekrana sığdırılmak için zoom edilir.
class ItemsScene extends Phaser.Scene {
  constructor() { super('Items'); }
  create() {
    const f = { fontFamily: 'monospace', color: '#fff', stroke: '#000', strokeThickness: 3 };
    this.f = f; this.dyn = []; this.gear = {};
    this.add.rectangle(0, 0, 6000, 6000, 0x000000, 0.8);
    this.add.rectangle(0, 0, 360, 440, 0x15131c, 0.97).setStrokeStyle(2, 0x8a2b2b);
    this.title = this.add.text(0, -203, '', { ...f, fontSize: '18px' }).setOrigin(0.5);
    this.pv = this.add.sprite(-105, -45, CHARS[CHAR].tex).setOrigin(0.5, 0.875).setScale(2.6).setDepth(2);
    this.bagLbl = this.add.text(-170, -8, '', { ...f, fontSize: '12px' });
    this.stats = this.add.text(-170, -192, '', { ...f, fontSize: '12px', color: '#ffd23f' });
    const cb = this.add.rectangle(0, 190, 200, 34, 0x2a2733).setStrokeStyle(2, 0x8a2b2b).setInteractive({ useHandCursor: true });
    this.closeTx = this.add.text(0, 190, '', { ...f, fontSize: '16px' }).setOrigin(0.5);
    cb.on('pointerdown', () => toggleItems(this));
    this.fit();
    this.scale.on('resize', this.fit, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.fit, this));
    this.refresh();
  }
  fit() {
    this.cameras.main.setZoom(Math.min(this.scale.width / 380, this.scale.height / 450, 1.4)).centerOn(0, 0);
  }
  refresh() {
    this.dyn.forEach(o => o.destroy()); this.dyn = [];
    const f = this.f;
    this.title.setText(`${t('items')} - ${t('hero_' + CHAR)}`);
    this.closeTx.setText(t('close'));
    ['weapon', 'offhand', 'head', 'body', 'feet', 'ring'].forEach((slot, i) => {
      const it = State.equip[slot];
      const tx = this.add.text(-40, -170 + i * 26, `${t('slot_' + slot)}: ${it ? itemName(it) + itemStat(it) : '-'}`,
        { ...f, fontSize: '11px', color: it ? it.rarity.css : '#777777', padding: { y: 4 } }).setInteractive({ useHandCursor: true });
      tx.on('pointerdown', () => { unequipSlot(slot); this.refresh(); });
      this.dyn.push(tx);
    });
    this.bagLbl.setText(`${t('bag')} (${State.inv.length}/${BAG_MAX})`);
    this.stats.setText(`⚔ +${gearDmg()}   🛡 +${gearDef()}`);
    State.inv.forEach((it, i) => {
      const tx = this.add.text(i < 6 ? -170 : 10, 18 + (i % 6) * 24, itemName(it) + itemStat(it),
        { ...f, fontSize: '11px', color: it.rarity.css, padding: { y: 4 } }).setInteractive({ useHandCursor: true });
      tx.on('pointerdown', () => { equipItem(it, false); this.refresh(); });
      this.dyn.push(tx);
    });
    syncGear(this, this.gear, this.pv, 2.6, 1, 5);
  }
}
