# Karanlık Zindan – ARPG Prototip (Phaser 3)

## Çalıştırma (en kolay yol)
`python3 build.py` (Windows'ta Python yoksa `powershell -ExecutionPolicy Bypass -File build.ps1`) tüm parçaları
birleştirip **karanlik-zindan.html** dosyasını üretir. Bu dosyayı çift tıklayıp tarayıcıda aç. **İnternet gerekmez**:
Phaser, `vendor/phaser.min.js` yerel kopyasından gelir ve tek dosyanın içine gömülür.
Her değişiklikten sonra build'i yeniden çalıştır.

Alternatif: `python3 -m http.server 8000` veya `serve.ps1` ile `http://localhost:8000` adresini aç
(bu durumda `index.html` doğrudan parçaları yükler, build gerekmez).

## Kontroller
- Mobil: sol yarıda sürükle = joystick, sağdaki butonlar = saldırı / mavi yetenek, ⚙ = ayarlar, 🎒 = eşyalar
- Masaüstü: ok tuşları = hareket, Q = saldırı, W = mavi yetenek, 1 = can iksiri, 2 = mana iksiri, K = eşya menüsü, ESC = ayarlar
- İksirler (mobil): saldırı düğmesinin üstündeki kırmızı (can) ve mavi (mana) daireler

## Klasör yapısı
Yükleme sırası `index.html` içindeki `<script>` sırasıdır: önce veri, sonra çekirdek, sonra sahneler, en son `main.js`.

| Dosya | Ne var |
|---|---|
| js/data/i18n.js | Türkçe / İngilizce / Almanca metinler, `t()` |
| js/data/chars.js | Karakter sınıfları (saldırı hızı, hasar, mana bedeli, bekleme) |
| js/data/items.js | Nadirlikler ve **eşya kataloğu** (ITEMS), silah konumları |
| js/data/world.js | Harita boyutu, izometrik dönüşüm `iso()` |
| js/core/state.js | `State` (can, mana, xp, çanta) ve `Controls` (girdi) |
| js/core/inventory.js | Çanta, eşya takma/çıkarma, eşya düşürme `rollItem()` |
| js/core/gear.js | Takılı eşyaların karakter üzerinde çizimi |
| js/core/sfx.js | Ayarlar durumu ve ses efektleri |
| js/core/menus.js | Ayarlar / eşya menüsünü açıp kapatma |
| js/scenes/boot.js | Kodla çizilen tüm görseller (karakter, iskelet, eşya şekilleri) |
| js/scenes/lang.js, char.js | Dil ve karakter seçim ekranları |
| js/scenes/game.js | Oyun: harita, oyuncu, düşman, boss, saldırı, yetenek, eşya toplama |
| js/scenes/ui.js | HUD, sanal joystick, butonlar |
| js/scenes/settings-menu.js, items-menu.js | Ayarlar ve eşya menüsü |
| js/main.js | Phaser başlatma, sahne listesi |

## Sık yapılan işler
- **Yeni eşya:** `js/data/items.js` içindeki `ITEMS` listesine bir satır ekle (şekil için `tex`, renk için `tint`, `dmg` veya `def`).
- **Yeni eşya şekli:** `js/scenes/boot.js` içine `mk('eq_...', ...)` ekle; silahsa `WEAPON_POS`'a konum ekle.
- **Yeni dil:** `i18n.js`'e blok ekle, `lang.js` ve `settings-menu.js`'e buton ekle.
- **Denge (hasar, bekleme, mana):** `js/data/chars.js`. Boss gücü: `spawnBoss` (game.js).
- **Yeni karakter:** `chars.js`'e blok, `boot.js`'e doku, `char.js`'e kart, `items.js`'te o karaktere özel eşyalar.
- **Yeni dosya eklemek:** dosyayı `js/` altına koy ve `index.html`'e uygun sıraya `<script>` olarak ekle.

## Yeni içerik (v2)
- `js/data/enemies.js`: düşman türleri (iskelet, hızlı iskelet, okçu iskelet), 3 boss (Kemik Kral, Gölge Okçu, Lanetli Büyücü), 4 zindan teması (`ZONES`).
- `js/scenes/game-zones.js`: bölüm yükleme/temizleme, boss ölünce açılan portal.
- `js/scenes/game-enemies.js`: düşman yapay zekâları, boss saldırıları, düşman mermileri.
- `js/scenes/boot-enemies.js`: yeni sprite'lar (kodla çizilir). `js/core/music.js`: kodla üretilen müzik.
- Yeni düşman eklemek: `ENEMY_TYPES`'a ekle, `boot-enemies.js`'e doku çiz, `ZONES[].weights`'e ağırlık ver.

## Kayıt sistemi (v3)
- `js/core/save.js`: localStorage'a otomatik kayıt (5 sn'de bir, bölüm geçişinde, sekme kapanırken). Kaydedilen: sınıf, seviye, XP, çanta, takılı eşyalar, bölüm. Ayarlar (dil/ses/müzik) ayrı kaydedilir.
- Yeni kayıt alanı eklemek için `Save.snapshot()` ve `Save.apply()` içine ekle.
- Ölünce: son kayıttan devam edilir. "Baştan başlat" kaydı siler.

## Denge ve eşya bonusları (v4)
- `js/data/balance.js`: tüm denge sayıları tek yerde (seviye başına can/hasar, düşman hasar artışı, boss canı, savunma formülü, kritik çarpanı).
- Savunma artık yüzdelik: azalma = def / (def + 25). Kask: +maksimum can, bot: +hareket hızı %, yüzük: kritik şansı % (2 kat hasar).
- Boss canı x3: n. boss = 250 × n × 3 (`bossHpMul`).
- Düşmanların hasarı oyuncu seviyesiyle de artıyor (`mobDmgPerLevel`).

## Telefon düzeltmeleri (v6)
- HUD dikey ekranda aşağı kaydırıldı (`UIScene.layout().top`), telefonun güvenli alanı `SAFE` (main.js) okunuyor.
- Konsol mesajları kapatıldı (index.html'deki ilk script), Phaser başlık yazısı ve Phaser ses sistemi kapalı.
- Ayarlar menüsünde ⛶ tam ekran düğmesi (tarayıcı destekliyorsa); tam ekranda yatay kilit denenir.

## Çevrimdışı (v0.8)
- Phaser 3.80.1 artık `vendor/phaser.min.js` içinde (CDN yok). Oyun internetsiz açılır; mağaza paketi için gerekli.
- `build.ps1` / `serve.ps1`: Python olmayan Windows için build ve yerel sunucu.
- Tam ekran `js/core/fullscreen.js` (FS): telefon tarayıcıları tam ekranı sadece parmak kalkarken verir, bu yüzden
  düğmeler `FS.request()` ile istek bırakır, iş DOM `touchend/pointerup` dinleyicisinde yapılır. HUD'da ⛶ düğmesi
  (destekleniyorsa ve tam ekran değilse görünür). iPhone Safari sayfa tam ekranını desteklemez.

## İksirler ve rastgele eşya bonusları (v0.10)
- **İksirler:** can ve mana, en fazla 3'er şarj. Düşman öldürdükçe dolar (4 düşman = 1 şarj), boss ölünce ve
  yeni bölüme geçince tamamen dolar. Etkisi 1.5 sn'ye yayılır. Sayılar `BAL.flask*` (balance.js).
  Kod: `drinkFlask / updateFlasks / fillFlasks` (game.js), düğmeler `UIScene.layout().fh/fm`.
- **Bonuslar (mod):** Büyülü eşya 1-2, Nadir eşya 3-4 rastgele bonus taşır (`BAL.modCount`). Bonus türleri ve
  değerleri `MODS`, hangi yuvada çıkacağı `SLOT_MODS` (items.js). Nadir eşyanın adına sıfat gelir (Kanlı, Gölge...).
  Bonus türleri: hasar, can, savunma, mana, hareket hızı, kritik, saldırı hızı, can yenileme.
  Toplamlar `gearSum(anahtar)` ile okunur; `statOf(eşya, anahtar)` = temel değer + bonuslar.
- **Eşya menüsü:** ilk dokunuş ayrıntı kutusunda bonusları gösterir, ikinci dokunuş takar/çıkarır.
  Yatay ekranda geniş düzen (`ITEMS_LAYOUT.wide`), dikeyde dar düzen.
- Kayıt: eşya bonusları (`m`), isim sıfatı (`p`) ve iksir şarjları saklanır; eski kayıtlar bonussuz yüklenir.

## Ana ekrana ekleme / iPhone tam ekran (v0.9)
- `manifest.webmanifest` + `icons/` (simgeler `tools/make-icons.ps1` ile Kemik Kral sprite'ından çizilir) + `sw.js`
  (çevrimdışı önbellek; dosya listesi değişirse `CACHE` sürümünü artır).
- Yatay iPhone'da çentik yanlardadır: `SAFE.left/right` okunur, HUD/joystick/düğmeler `layout().lx/rx` ile içeri kayar.
- Build artık `yayin/` klasörünü de üretir: siteye olduğu gibi yüklenecek dosyalar.

### GitHub Pages'e yükleme (terminal gerekmez)
1. github.com'da hesap aç.
2. Sağ üstte **+ → New repository**, ad: `karanlik-zindan`, **Public**, **Create repository**.
3. Açılan sayfada **uploading an existing file** bağlantısına tıkla. `yayin` klasörünün **içindekileri**
   (index.html, manifest.webmanifest, sw.js, icons klasörü) sürükleyip bırak, **Commit changes**.
4. **Settings → Pages**: Source = *Deploy from a branch*, Branch = *main* ve */ (root)*, **Save**. 1-2 dakika bekle.
5. Adres: `https://KULLANICIADIN.github.io/karanlik-zindan/`
6. iPhone'da bu adresi **Safari**'de aç → **Paylaş** (kare ve yukarı ok) → **Ana Ekrana Ekle** → **Ekle**.
   Ana ekrandaki simgeden açınca Safari çubukları olmadan, yan çevrilince tam ekran oynanır.
- Güncelleme: build'i tekrar çalıştır, `yayin/index.html`'i aynı şekilde yükle (eskisinin üstüne yazar).
  Oyun açılışta yeni sürümü alır; internet yoksa son sürümle çalışır.
