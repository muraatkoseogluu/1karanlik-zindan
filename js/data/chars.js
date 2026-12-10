// Karakter sınıfları ve dengeleri (can/mana dışındaki saldırı ayarları).
// Karakter sınıfları. Yeni sınıf eklemek için buraya bir blok, Boot'a bir doku ve CharScene'e bir kart ekleyin.
let CHAR = 'warrior';
const CHARS = {
  warrior: { tex: 'player', ranged: false, cd: 0.45, spCost: 25, spCd: 8, aIcon: '⚔', sIcon: '🌀' },
  archer: { tex: 'archer', ranged: true, cd: 0.5, spCost: 25, spCd: 8, aIcon: '🏹', sIcon: '🎯', dmg: [9, 14], speed: 420, range: 280, proj: 'arrow', color: 0xd9c27a },
  mage: { tex: 'mage', ranged: true, cd: 0.7, spCost: 40, spCd: 15, aIcon: '✨', sIcon: '☄', dmg: [13, 20], speed: 280, range: 240, proj: 'orb', color: 0x9b6bff }
};
