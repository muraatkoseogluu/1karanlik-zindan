// Eşya kataloğu ve nadirlikler. Yeni eşya = ITEMS listesine bir satır.
// Eşya üretimi. Yeni nadirlik/baz tipi eklemek için listeleri genişletin.
const RARITIES = [
  { key: 'r0', color: 0xcccccc, css: '#cccccc', w: 60 },
  { key: 'r1', color: 0x4a7bff, css: '#6f9bff', w: 30 },
  { key: 'r2',  color: 0xffd23f, css: '#ffd23f', w: 10 }
];
// ===== EŞYA KATALOĞU =====
// Yeni eşya eklemek için ITEMS listesine bir satır ekleyin:
//   id, slot (weapon/offhand/head/body/feet/ring), cls (hangi karakter; null = herkes),
//   r (0=Normal/beyaz, 1=Büyülü/mavi, 2=Nadir/sarı), tr/en/de (isimler),
//   tex (görsel şekil), tint (görsel renk), dmg (silah: ek hasar), def (zırh: savunma, gelen hasarı yüzde olarak düşürür),
//   hp (kask: ek maksimum can), spd (bot: hareket hızı %), crit (yüzük: kritik vuruş şansı %, 2 kat hasar).
const GOLD = 0xffc933, BLUE = 0x7aa8ff, WOOD = 0x9a7a55, GREY = 0xb8b8b8;
const ITEMS = [
  // Savaşçı: kılıç ve kalkan
  { id: 'sw_rusty',  slot: 'weapon',  cls: ['warrior'], r: 0, tr: 'Paslı Kılıç',   en: 'Rusty Sword',   de: 'Rostiges Schwert', tex: 'eq_sword',      tint: GREY, dmg: 3 },
  { id: 'sw_steel',  slot: 'weapon',  cls: ['warrior'], r: 1, tr: 'Çelik Pala',    en: 'Steel Blade',   de: 'Stahlklinge',      tex: 'eq_sword',      tint: BLUE, dmg: 8 },
  { id: 'sw_dragon', slot: 'weapon',  cls: ['warrior'], r: 2, tr: 'Ejder Kılıcı',  en: 'Dragon Sword',  de: 'Drachenschwert',   tex: 'eq_greatsword', tint: GOLD, dmg: 16 },
  { id: 'sh_wood',   slot: 'offhand', cls: ['warrior'], r: 0, tr: 'Tahta Kalkan',  en: 'Wooden Shield', de: 'Holzschild',       tex: 'eq_shield',     tint: WOOD },
  { id: 'sh_iron',   slot: 'offhand', cls: ['warrior'], r: 1, tr: 'Demir Kalkan',  en: 'Iron Shield',   de: 'Eisenschild',      tex: 'eq_shield',     tint: BLUE },
  { id: 'sh_king',   slot: 'offhand', cls: ['warrior'], r: 2, tr: 'Kral Kalkanı',  en: "King's Shield", de: 'Königsschild',     tex: 'eq_shield',     tint: GOLD },
  // Okçu: yay
  { id: 'bw_hunt',   slot: 'weapon',  cls: ['archer'],  r: 0, tr: 'Av Yayı',       en: 'Hunting Bow',   de: 'Jagdbogen',        tex: 'eq_bow',        tint: WOOD, dmg: 3 },
  { id: 'bw_silver', slot: 'weapon',  cls: ['archer'],  r: 1, tr: 'Gümüş Yay',     en: 'Silver Bow',    de: 'Silberbogen',      tex: 'eq_bow',        tint: BLUE, dmg: 8 },
  { id: 'bw_eagle',  slot: 'weapon',  cls: ['archer'],  r: 2, tr: 'Kartal Yayı',   en: 'Eagle Bow',     de: 'Adlerbogen',       tex: 'eq_longbow',    tint: GOLD, dmg: 15 },
  // Büyücü: asa
  { id: 'st_wood',   slot: 'weapon',  cls: ['mage'],    r: 0, tr: 'Odun Asa',      en: 'Wooden Staff',  de: 'Holzstab',         tex: 'eq_staff',      tint: WOOD, dmg: 4 },
  { id: 'st_crys',   slot: 'weapon',  cls: ['mage'],    r: 1, tr: 'Kristal Asa',   en: 'Crystal Staff', de: 'Kristallstab',     tex: 'eq_staff2',     tint: BLUE, dmg: 9 },
  { id: 'st_anc',    slot: 'weapon',  cls: ['mage'],    r: 2, tr: 'Kadim Asa',     en: 'Ancient Staff', de: 'Uralter Stab',     tex: 'eq_staff2',     tint: GOLD, dmg: 17 },
  // Herkes: kask, zırh, bot, yüzük
  { id: 'hd_leather', slot: 'head', cls: null, r: 0, tr: 'Deri Başlık',  en: 'Leather Cap',    de: 'Lederkappe',       tex: 'eq_helmet', tint: WOOD, hp: 10 },
  { id: 'hd_iron',    slot: 'head', cls: null, r: 1, tr: 'Demir Miğfer', en: 'Iron Helmet',    de: 'Eisenhelm',        tex: 'eq_helmet', tint: BLUE, hp: 25 },
  { id: 'hd_crown',   slot: 'head', cls: null, r: 2, tr: 'Altın Taç',    en: 'Golden Crown',   de: 'Goldene Krone',    tex: 'eq_helmet', tint: GOLD, hp: 50 },
  { id: 'bd_leather', slot: 'body', cls: null, r: 0, tr: 'Deri Yelek',   en: 'Leather Vest',   de: 'Lederweste',       tex: 'eq_armor',  tint: WOOD, def: 2 },
  { id: 'bd_chain',   slot: 'body', cls: null, r: 1, tr: 'Zincir Zırh',  en: 'Chainmail',      de: 'Kettenhemd',       tex: 'eq_armor',  tint: BLUE, def: 5 },
  { id: 'bd_dragon',  slot: 'body', cls: null, r: 2, tr: 'Ejder Zırhı',  en: 'Dragon Armor',   de: 'Drachenrüstung',   tex: 'eq_armor',  tint: GOLD, def: 10 },
  { id: 'ft_worn',    slot: 'feet', cls: null, r: 0, tr: 'Eski Bot',     en: 'Worn Boots',     de: 'Alte Stiefel',     tex: 'eq_boots',  tint: WOOD, spd: 6 },
  { id: 'ft_steel',   slot: 'feet', cls: null, r: 1, tr: 'Çelik Bot',    en: 'Steel Boots',    de: 'Stahlstiefel',     tex: 'eq_boots',  tint: BLUE, spd: 12 },
  { id: 'ft_wind',    slot: 'feet', cls: null, r: 2, tr: 'Rüzgâr Botu',  en: 'Wind Boots',     de: 'Windstiefel',      tex: 'eq_boots',  tint: GOLD, spd: 20 },
  { id: 'rg_copper',  slot: 'ring', cls: null, r: 0, tr: 'Bakır Yüzük',  en: 'Copper Ring',    de: 'Kupferring',       tex: 'eq_ring',   tint: 0xc08050, crit: 5 },
  { id: 'rg_sapph',   slot: 'ring', cls: null, r: 1, tr: 'Safir Yüzük',  en: 'Sapphire Ring',  de: 'Saphirring',       tex: 'eq_ring',   tint: 0x4a7bff, crit: 10 },
  { id: 'rg_blood',   slot: 'ring', cls: null, r: 2, tr: 'Kan Yüzüğü',   en: 'Blood Ring',     de: 'Blutring',         tex: 'eq_ring',   tint: 0xff4a4a, crit: 20 }
];
// Silah şekillerinin karakter üzerindeki konumu (ox: yana, oy: yukarı kayma)
const WEAPON_POS = {
  eq_sword: { ox: 13, oy: -22 }, eq_greatsword: { ox: 13, oy: -24 },
  eq_bow: { ox: 11, oy: -20 }, eq_longbow: { ox: 11, oy: -21 },
  eq_staff: { ox: 13, oy: -18 }, eq_staff2: { ox: 13, oy: -18 }
};

const BAG_MAX = 12;

// ===== RASTGELE BONUSLAR (mod) =====
// Büyülü (mavi) eşya 1-2, Nadir (sarı) eşya 3-4 rastgele bonus taşır (sayılar BAL'da).
// Değer = (lo + per × eşya seviyesi) × %60-100 rastgele; cap = üst sınır. Anahtar, eşyanın kendi istatistik adıyla aynıdır.
// Yeni bonus: buraya bir satır + SLOT_MODS'a ekle + i18n'e 'm_<anahtar>' + etkisini oyunda uygula (gearSum ile oku).
const MODS = {
  dmg:   { lo: 1,   per: 0.5,  icon: '⚔' },                         // ek saldırı hasarı
  hp:    { lo: 5,   per: 3,    icon: '❤' },                         // maksimum can
  def:   { lo: 1,   per: 0.4,  icon: '🛡' },                         // savunma
  mp:    { lo: 5,   per: 2,    icon: '💧' },                        // maksimum mana
  spd:   { lo: 3,   per: 0.4,  icon: '👢', unit: '%', cap: 15 },     // hareket hızı
  crit:  { lo: 2,   per: 0.3,  icon: '💥', unit: '%', cap: 15 },     // kritik şansı
  as:    { lo: 4,   per: 0.6,  icon: '⚡', unit: '%', cap: 25 },     // saldırı hızı
  regen: { lo: 0.2, per: 0.08, icon: '✚', unit: '/s', dec: true, cap: 3 }   // saniyede can yenileme (Sv10'da en çok ~1/s)
};
// Hangi yuvada hangi bonuslar çıkabilir
const SLOT_MODS = {
  weapon: ['dmg', 'as', 'crit', 'hp'],
  offhand: ['def', 'hp', 'regen'],
  head: ['hp', 'def', 'mp', 'regen'],
  body: ['def', 'hp', 'regen', 'mp'],
  feet: ['spd', 'def', 'hp'],
  ring: ['crit', 'as', 'mp', 'dmg', 'regen']
};
const fmtMod = (k, v) => `${MODS[k].icon}+${MODS[k].dec ? v.toFixed(1) : v}${MODS[k].unit || ''}`;

// Nadir eşyaların adının başına sıfat gelir (i18n p1..p5), örn. "Kanlı Çelik Pala"
const itemName = it => it.pre ? t('p' + it.pre) + (LANG === 'de' ? '' : ' ') + it[LANG] : it[LANG];
// Eşyanın temel istatistik yazısı, örn. "⚔8" veya "🛡5"
const itemStat = it => (it.dmg ? ` ⚔${it.dmg}` : '') + (it.def ? ` 🛡${it.def}` : '') +
  (it.hp ? ` ❤+${it.hp}` : '') + (it.spd ? ` 👢+${it.spd}%` : '') + (it.crit ? ` 💥${it.crit}%` : '');
// Listelerde kısa gösterim: temel istatistik + bonus sayısı (✦2)
const itemTag = it => itemStat(it) + (it.mods && it.mods.length ? ` ✦${it.mods.length}` : '');
// Ayrıntı kutusu için bonus satırları
const modLines = it => (it.mods || []).map(m => `${t('m_' + m.k)} ${fmtMod(m.k, m.v)}`);

// Bir eşyanın bir istatistiği: temel değer + aynı anahtardaki bonuslar
const statOf = (it, k) => (it[k] || 0) + (it.mods || []).reduce((a, m) => a + (m.k === k ? m.v : 0), 0);
// Takılı eşyalardan gelen toplam bonuslar
const gearSum = k => Object.values(State.equip).reduce((a, it) => a + statOf(it, k), 0);
const gearHp = () => gearSum('hp');
const gearMp = () => gearSum('mp');
const gearSpd = () => gearSum('spd');
const gearCrit = () => Math.min(75, gearSum('crit'));
const gearDmg = () => gearSum('dmg');
const gearDef = () => gearSum('def');
const gearAs = () => Math.min(100, gearSum('as'));       // saldırı hızı %: bekleme süresi / (1 + as/100)
const gearRegen = () => Math.round(gearSum('regen') * 10) / 10;
const maxHpTotal = () => State.maxHp + gearHp();   // State.maxHp = seviyeden gelen taban can
const maxMpTotal = () => State.maxMp + gearMp();   // State.maxMp = seviyeden gelen taban mana
// Otomatik takma ve çanta temizliği için değer: nadirlik > eşya seviyesi > bonus sayısı
const itemRank = it => RARITIES.indexOf(it.rarity) * 1000 + it.ilvl * 10 + (it.mods ? it.mods.length : 0);
