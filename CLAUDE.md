# Karanlık Zindan — Claude Code proje rehberi

Mobil uyumlu, Path of Exile tarzı 2D izometrik Action RPG. HTML5 + JavaScript + Phaser 3.80.1 (derleme aracı yok, düz `<script>` etiketleri).
Proje sahibi Türkçe konuşur: **kullanıcıyla her zaman Türkçe konuş**, kod yorumları da Türkçe olsun. Kullanıcı terminal kullanmaz; komutları sen çalıştır, sonucu sade anlat.

## Çalıştırma
- Phaser 3.80.1 yerel kopyadır: `vendor/phaser.min.js` (internet gerekmez). CDN'e geri dönme.
- Bu Windows bilgisayarda Python ve Node **kurulu değil**; PowerShell karşılıklarını kullan:
  - Tek dosya üretimi: `powershell -ExecutionPolicy Bypass -File build.ps1` (veya Python varsa `python3 build.py`) → `karanlik-zindan.html`. Phaser + tüm js, `index.html`'deki `<script>` sırasıyla birleştirilir. Yeni js dosyası eklersen `index.html`'e doğru sırada `<script>` ekle.
  - Yerel sunucu: `serve.ps1` → http://localhost:8000 (`.claude/launch.json` içinde "oyun" adıyla; önizleme `preview_start name=oyun`).
- Uygulamanın önizlemesi dosyaları `file://` ile durağan kopya olarak açar (yan dosyalar yüklenmez); test için sunucuyu kullan.
- Çift tıkla oynamak için: `karanlik-zindan.html` (tek dosya, her şey içinde, çevrimdışı çalışır).
- `yayin/`: build çıktısı, GitHub Pages'e olduğu gibi yüklenir (index.html + manifest + sw.js + icons). Kullanıcının telefonu **iPhone**: tam ekran için "Ana Ekrana Ekle" (PWA) kullanılıyor; Fullscreen API iPhone'da yok. Yükleme adımları README'de.
- Telefonda hızlı deneme için özel Claude sayfası: https://claude.ai/artifact/TFmSULBRbYsmgy6pvpEiDQ (slug d49d6790-3a1f-4479-8270-550f019109eb; `karanlik-zindan.html` ile güncellenir).

## Yapı (js/)
- `data/` : i18n.js (tr/en/de metinler), chars.js (3 sınıf), items.js (eşya kataloğu + rastgele bonuslar MODS/SLOT_MODS + gearSum), enemies.js (düşman, boss, bölüm temaları), balance.js (**tüm denge sayıları**), world.js
- `core/` : state.js, inventory.js, gear.js, sfx.js (WebAudio efektleri + ayarlar), music.js (kodla üretilen müzik), menus.js, save.js (localStorage kayıt)
- `scenes/`: boot.js + boot-enemies.js (tüm görseller kodla çizilir), lang, char, game.js (+ game-zones.js, game-enemies.js eklentileri), ui.js (HUD/joystick), settings-menu.js, items-menu.js
- `main.js`: Phaser başlatma, güvenli alan (SAFE), kayıt olayları.

## Önemli kurallar
- Mantık düz (top-down) uzayda çalışır; ekrana `iso(x,y)` ile izometrik çevrilir. Derinlik = iso y.
- Büyük sahneler "mixin" ile bölünür: `Object.assign(GameScene.prototype, {...})`.
- Tüm sayılar `BAL` (balance.js) içinde; boss canı = 250 × n × 3.
- Savunma yüzdelik: azalma = def / (def + 25).
- Kayıt: `Save.snapshot()` ve `Save.apply()` içine alan ekleyerek genişlet. Eşyalar id + ilvl olarak saklanır.
- Mobil: HUD dikey ekranda aşağı kaydırılır (`UIScene.layout().top`), `SAFE` güvenli alan.
- Oyun gerçek tarayıcıda otomatik test edilmedi; değişikliklerden sonra mümkünse Playwright/Chromium ile açıp konsol hatalarına bak.

## Sıradaki işler (önerilen sıra)
1. ~~Phaser'ı yerel dosyadan yükle~~ — yapıldı (v0.8, `vendor/phaser.min.js`).
2. Capacitor (Node.js kurulumu gerekir) ile Android (ve Mac varsa iOS) paketleme: uygulama adı, simge, açılış ekranı, yatay ekran kilidi, tam ekran.
3. Dengeyi gerçek oyunla test et (boss süreleri, düşman hasarı) — kullanıcı oynayıp not verecek.
4. Yeni içerik: ~~iksirler, rastgele eşya bonusları~~ (v0.10 yapıldı); sırada seviye puanı, altın/satıcı, düşman, bölüm.
- Önizleme tarayıcısı gizliyken oyun saniyede birkaç kare çalışır: zamana bağlı testleri doğrudan fonksiyon çağırarak yap.
- Her değişiklikten sonra: build.ps1 → kullanıcı `yayin/index.html`'i GitHub'a yükler.
Mağaza maliyeti: Google Play 25$ tek sefer, Apple 99$/yıl (iOS için Mac gerekir).
