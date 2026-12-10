// Ayarlar ve eşya menüsünü açıp kapatan yardımcılar.
function toggleSettings(scene) {
  if (Settings.open) { Settings.open = false; scene.scene.stop(Settings.key); return; }
  Settings.open = true;
  Controls.x = 0; Controls.y = 0; Controls.attack = false; Controls.special = false;
  Settings.key = 'Settings';
  scene.scene.launch('Settings');
}

// K tuşu / 🎒 butonu: eşya menüsü. Ayarlar açıksa onu kapatıp eşya menüsüne geçer.
function toggleItems(scene) {
  if (Settings.open) {
    const was = Settings.key;
    Settings.open = false; scene.scene.stop(was);
    if (was === 'Items') return;
  }
  Settings.open = true; Settings.key = 'Items';
  Controls.x = 0; Controls.y = 0; Controls.attack = false; Controls.special = false;
  scene.scene.launch('Items');
}
