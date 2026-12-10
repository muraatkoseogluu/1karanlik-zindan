// Düşman türleri, boss'lar ve zindan bölümleri (temalar). Denge ve yeni içerik için burayı düzenleyin.

// Normal düşmanlar. hp: temel canın çarpanı, speed/dmg: [min, max], reach: vuruş menzili, cd: saldırı bekleme (sn)
const ENEMY_TYPES = {
  skeleton: { tex: 'skeleton',    hp: 1,    speed: [50, 70],   dmg: [5, 8], reach: 24, cd: 1,   xp: 20, ai: 'melee' },
  fast:     { tex: 'skel_fast',   hp: 0.55, speed: [105, 125], dmg: [4, 6], reach: 22, cd: 0.7, xp: 25, ai: 'melee' },
  archer:   { tex: 'skel_archer', hp: 0.7,  speed: [45, 55],   dmg: [6, 9], reach: 0,  cd: 2.2, xp: 30, ai: 'archer', keep: [150, 240], shoot: 320 }
};

// Boss'lar: her 5 seviyede bir sırayla gelir (1. Kral, 2. Okçu, 3. Büyücü, 4. yine Kral...). Can = 250 x boss sırası.
const BOSSES = [
  { id: 'king',   tr: 'Kemik Kral',      en: 'Bone King',     de: 'Knochenkönig',     tex: 'boss_king',   ai: 'king',   speed: 62, color: 0xcc2222 },
  { id: 'shadow', tr: 'Gölge Okçu',      en: 'Shadow Archer', de: 'Schattenschütze',  tex: 'boss_archer', ai: 'shadow', speed: 70, color: 0x33cc66 },
  { id: 'lich',   tr: 'Lanetli Büyücü',  en: 'Cursed Mage',   de: 'Verfluchter Magier', tex: 'boss_lich', ai: 'lich',   speed: 55, color: 0xaa44ff }
];

// Bölümler: boss ölünce açılan portalla sıradakine geçilir. 4. bölümden sonra başa döner (daha zor).
// weights: düşman türü ağırlıkları, floor/wall/stain: harita renkleri, torch/flame: meşale ışığı
const ZONES = [
  { tr: 'Taş Zindan', en: 'Stone Dungeon', de: 'Steinkerker',
    weights: { skeleton: 70, fast: 20, archer: 10 }, floor: [0x34303f, 0x2d2a38], wall: [0x3b3649, 0x282435, 0x57516a],
    stain: [0x4a1515, 0x2e4a2a], torch: 0xff8a30, flame: 0xffffff },
  { tr: 'Kan Mahzeni', en: 'Blood Crypt', de: 'Blutgruft',
    weights: { skeleton: 50, fast: 25, archer: 25 }, floor: [0x42282e, 0x38222a], wall: [0x4d2f38, 0x331f28, 0x70444f],
    stain: [0x7a1515, 0x4a1a2a], torch: 0xff4a30, flame: 0xff9a9a },
  { tr: 'Kemik Katakombu', en: 'Bone Catacombs', de: 'Knochenkatakomben',
    weights: { skeleton: 40, fast: 30, archer: 30 }, floor: [0x3d392f, 0x35322a], wall: [0x4c4739, 0x342f26, 0x716a54],
    stain: [0x5a4a2a, 0x3a4a2a], torch: 0xd8c070, flame: 0xffffdd },
  { tr: 'Lanetli Salon', en: 'Cursed Hall', de: 'Verfluchte Halle',
    weights: { skeleton: 30, fast: 30, archer: 40 }, floor: [0x2d2a45, 0x252240], wall: [0x3a3260, 0x251f40, 0x574c88],
    stain: [0x3a1a5a, 0x1a2a5a], torch: 0xa060ff, flame: 0xcc99ff }
];
const zoneOf = z => ZONES[z % ZONES.length];
// Bölüm ilerledikçe düşman can ve hasarı artar (her bölümde +%35)
const zoneMul = z => 1 + BAL.zoneStep * z;
