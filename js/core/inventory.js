// Çanta, eşya takma/çıkarma ve eşya düşürme (rollItem).
// Çanta dolunca en değersiz eşya atılır.
function trimBag() {
  while (State.inv.length > BAG_MAX) {
    let w = 0;
    State.inv.forEach((it, i) => { if (itemRank(it) < itemRank(State.inv[w])) w = i; });
    State.inv.splice(w, 1);
  }
}
// auto=true: yuva boşsa veya yeni eşya daha iyiyse takılır, değilse çantada kalır.
function equipItem(it, auto) {
  const old = State.equip[it.slot];
  if (auto && old && itemRank(old) >= itemRank(it)) return;
  const i = State.inv.indexOf(it);
  if (i >= 0) State.inv.splice(i, 1);
  if (old) State.inv.push(old);
  State.equip[it.slot] = it;
  trimBag();
}
function unequipSlot(slot) {
  const it = State.equip[slot];
  if (!it || State.inv.length >= BAG_MAX) return;
  delete State.equip[slot];
  State.inv.push(it);
}

// Normal canavar: Normal (beyaz) %70 / Büyülü (mavi) %30. Boss: %BOSS_RARE_CHANCE Nadir (sarı), yoksa Büyülü.
// Eşya, katalogdan (ITEMS) o karaktere uygun olanlar arasından seçilir.
const BOSS_RARE_CHANCE = 0.35;
function rollItem(level, cls = CHAR, boss = false) {
  let r;
  if (boss) r = Math.random() < BOSS_RARE_CHANCE ? 2 : 1;
  else r = Math.random() < 0.7 ? 0 : 1;
  const pool = ITEMS.filter(d => d.r === r && (!d.cls || d.cls.includes(cls)));
  const def = Phaser.Utils.Array.GetRandom(pool);
  return { ...def, rarity: RARITIES[r], ilvl: level };
}
