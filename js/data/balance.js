// Denge ayarları: oyunun sayıları tek yerden değişir. Önce buraya bak, sonra kodu karıştır.
const BAL = {
  // Oyuncu
  hpPerLevel: 15,       // seviye başına maksimum can
  mpPerLevel: 5,        // seviye başına maksimum mana
  dmgPerLevel: 2,       // seviye başına ek saldırı hasarı
  defK: 25,             // savunma formülü: azalma = def / (def + defK). def 10 -> %29, def 25 -> %50
  critMul: 2,           // kritik vuruş çarpanı (yüzüklerin şansı itemlerde)
  hpRegen: 0.5,         // saniyede taban can yenileme (eşya bonusu ✚ bunun üstüne eklenir)
  mpRegen: 4,           // saniyede mana yenileme
  // İksirler: düşman öldürdükçe dolar, bölüm geçince ve boss ölünce tamamen dolar
  flaskMax: 3,          // her iksirin en fazla şarjı
  flaskPerKill: 0.25,   // düşman başına kazanılan şarj (4 düşman = 1 iksir)
  flaskHeal: 0.4,       // can iksiri: maksimum canın %40'ı
  flaskMana: 0.5,       // mana iksiri: maksimum mananın %50'si
  flaskTime: 1.5,       // iksirin etkisini yaydığı süre (sn)
  // Eşya bonusları: [en az, en çok] bonus sayısı -> Normal, Büyülü, Nadir
  modCount: [[0, 0], [1, 2], [3, 4]],
  // Düşmanlar
  mobHpBase: 30, mobHpPerLevel: 6,   // normal düşman canı = base + perLevel * oyuncu seviyesi (tür ve bölüm çarpanı ayrıca)
  mobDmgPerLevel: 0.10,              // oyuncu seviyesi başına düşman hasar artışı (Sv.11 -> 2 kat)
  zoneStep: 0.35,                    // bölüm başına can/hasar artışı
  // Boss
  bossHpPerN: 250,                   // n. boss canı = bossHpPerN * n * bossHpMul
  bossHpMul: 3                       // boss can çarpanı (x3: 1. boss 750, 2. boss 1500, 3. boss 2250...)
};
