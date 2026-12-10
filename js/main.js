// Phaser oyununu başlatır ve sahne sırasını belirler.
// Telefonun güvenli alanı: üst çentik / alt çubuk (dikey) ve yan çentik (yatay iPhone).
// HUD ve kontroller bu boşluklar kadar içeri kaydırılır. Telefon dönünce yeniden okunur.
const SAFE = { top: 0, bottom: 0, left: 0, right: 0 };
function readSafe() {
  try {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
    document.body.appendChild(d);
    const cs = getComputedStyle(d);
    SAFE.top = parseFloat(cs.paddingTop) || 0; SAFE.bottom = parseFloat(cs.paddingBottom) || 0;
    SAFE.left = parseFloat(cs.paddingLeft) || 0; SAFE.right = parseFloat(cs.paddingRight) || 0;
    d.remove();
  } catch (e) {}
}
readSafe();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  banner: false,            // konsola Phaser başlık yazısı basma
  audio: { noAudio: true }, // ses ve müzik kendi WebAudio kodumuzla çalışıyor
  parent: 'game',
  backgroundColor: '#0b0a10',
  scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
  input: { activePointers: 3 },
  render: { antialias: true, powerPreference: 'high-performance' },
  fps: { target: 60 },
  scene: [BootScene, LangScene, CharScene, GameScene, UIScene, SettingsScene, ItemsScene]
});

// Telefon döndürülünce / tam ekrana geçilince boyutu ve güvenli alanı yeniden hesapla
const refreshSize = () => { readSafe(); game.scale.refresh(); setTimeout(() => { readSafe(); game.scale.refresh(); }, 300); };
window.addEventListener('orientationchange', refreshSize);
window.addEventListener('resize', refreshSize);
document.addEventListener('fullscreenchange', refreshSize);

// Sekme kapanırken / arka plana giderken son durumu kaydet
window.addEventListener('pagehide', () => Save.write());
document.addEventListener('visibilitychange', () => { if (document.hidden) Save.write(); });

// Çevrimdışı önbellek: sadece gerçek web adresinde (https) veya yerel sunucuda; Claude sayfasında ve
// çift tıklanan dosyada çalışmaz, sessizce atlanır.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {} });
}
