// Çok dilli metinler ve dil seçimi. Yeni dil: I18N'e blok ekle + LangScene'e / SettingsScene'e buton.
// Çok dilli metinler. Yeni dil eklemek için I18N'e yeni bir blok ve LangScene'e bir buton ekleyin.
const I18N = {
  tr: { continue: 'Devam et', lv: 'Sv', bag: 'Çanta', dead: 'ÖLDÜN\nYeniden başlamak için dokun', levelUp: 'Seviye',
    settings: 'Ayarlar', language: 'Dil', sound: 'Ses', on: 'Açık', off: 'Kapalı', close: 'Kapat',
    chooseHero: 'Karakterini seç', restart: 'Baştan başlat', bossAppears: 'BOSS göründü!', music: 'Müzik', portalOpen: 'Portal açıldı! Sonraki bölüme geç', zone: 'Bölüm',
    items: 'Eşyalar', slot_weapon: 'Silah', slot_offhand: 'Kalkan', slot_head: 'Kask', slot_body: 'Zırh', slot_feet: 'Bot', slot_ring: 'Yüzük', hero_warrior: 'Savaşçı', hero_archer: 'Okçu', hero_mage: 'Büyücü',
    heroD_warrior: 'Yakın dövüş', heroD_archer: 'Yay ile uzaktan saldırı', heroD_mage: 'Büyü ile uzaktan saldırı',
    r0: 'Normal', r1: 'Büyülü', r2: 'Nadir',
    b0: 'Kılıç', b1: 'Yay', b2: 'Kalkan', b3: 'Miğfer', b4: 'Zırh', b5: 'Bot', b6: 'Yüzük', b7: 'Asa',
    p0: 'Paslı', p1: 'Keskin', p2: 'Gölge', p3: 'Kadim', p4: 'Kanlı', p5: 'Lanetli',
    m_dmg: 'Hasar', m_hp: 'Can', m_def: 'Savunma', m_mp: 'Mana', m_spd: 'Hareket hızı', m_crit: 'Kritik şansı', m_as: 'Saldırı hızı', m_regen: 'Can yenileme',
    ilvl: 'Sv', tapHint: 'Bir eşyaya dokun: bonuslarını gör.\nAynı eşyaya tekrar dokun: tak / çıkar.', tapEquip: '▶ Takmak için tekrar dokun', tapUnequip: '▶ Çıkarmak için tekrar dokun' },
  en: { continue: 'Continue', lv: 'Lv', bag: 'Bag', dead: 'YOU DIED\nTap to restart', levelUp: 'Level',
    settings: 'Settings', language: 'Language', sound: 'Sound', on: 'On', off: 'Off', close: 'Close',
    chooseHero: 'Choose your hero', restart: 'Restart game', bossAppears: 'A BOSS appears!', music: 'Music', portalOpen: 'Portal opened! Step in for the next area', zone: 'Area',
    items: 'Items', slot_weapon: 'Weapon', slot_offhand: 'Shield', slot_head: 'Head', slot_body: 'Body', slot_feet: 'Feet', slot_ring: 'Ring', hero_warrior: 'Warrior', hero_archer: 'Archer', hero_mage: 'Mage',
    heroD_warrior: 'Melee combat', heroD_archer: 'Ranged attacks with a bow', heroD_mage: 'Ranged spell attacks',
    r0: 'Normal', r1: 'Magic', r2: 'Rare',
    b0: 'Sword', b1: 'Bow', b2: 'Shield', b3: 'Helmet', b4: 'Armor', b5: 'Boots', b6: 'Ring', b7: 'Staff',
    p0: 'Rusty', p1: 'Sharp', p2: 'Shadow', p3: 'Ancient', p4: 'Bloody', p5: 'Cursed',
    m_dmg: 'Damage', m_hp: 'Life', m_def: 'Armour', m_mp: 'Mana', m_spd: 'Move speed', m_crit: 'Crit chance', m_as: 'Attack speed', m_regen: 'Life regen',
    ilvl: 'iLvl', tapHint: 'Tap an item to see its bonuses.\nTap it again to equip / unequip.', tapEquip: '▶ Tap again to equip', tapUnequip: '▶ Tap again to unequip' },
  de: { continue: 'Weiter', lv: 'Lv', bag: 'Tasche', dead: 'DU BIST GESTORBEN\nZum Neustart tippen', levelUp: 'Stufe',
    settings: 'Einstellungen', language: 'Sprache', sound: 'Ton', on: 'An', off: 'Aus', close: 'Schließen',
    chooseHero: 'Wähle deinen Helden', restart: 'Neu starten', bossAppears: 'Ein BOSS erscheint!', music: 'Musik', portalOpen: 'Portal geöffnet! Tritt ein für den nächsten Bereich', zone: 'Bereich',
    items: 'Ausrüstung', slot_weapon: 'Waffe', slot_offhand: 'Schild', slot_head: 'Kopf', slot_body: 'Körper', slot_feet: 'Füße', slot_ring: 'Ring', hero_warrior: 'Krieger', hero_archer: 'Bogenschütze', hero_mage: 'Magier',
    heroD_warrior: 'Nahkampf', heroD_archer: 'Fernkampf mit dem Bogen', heroD_mage: 'Fernkampf mit Zaubern',
    r0: 'Normal', r1: 'Magisch', r2: 'Selten',
    b0: 'Schwert', b1: 'Bogen', b2: 'Schild', b3: 'Helm', b4: 'Rüstung', b5: 'Stiefel', b6: 'Ring', b7: 'Stab',
    p0: 'Rost-', p1: 'Scharf-', p2: 'Schatten-', p3: 'Uralt-', p4: 'Blut-', p5: 'Fluch-',
    m_dmg: 'Schaden', m_hp: 'Leben', m_def: 'Rüstung', m_mp: 'Mana', m_spd: 'Laufgeschw.', m_crit: 'Kritchance', m_as: 'Angriffsgeschw.', m_regen: 'Lebensregeneration',
    ilvl: 'Stufe', tapHint: 'Tippe auf einen Gegenstand für Boni.\nErneut tippen: anlegen / ablegen.', tapEquip: '▶ Erneut tippen zum Anlegen', tapUnequip: '▶ Erneut tippen zum Ablegen' }
};
let LANG = 'tr';

const t = k => I18N[LANG][k];
