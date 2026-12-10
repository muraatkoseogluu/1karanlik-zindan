// Kayıt sistemi (localStorage). İki ayrı kayıt:
//  - 'kz-settings': dil, ses, müzik (karakter kaydından bağımsız)
//  - 'kz-save': karakter sınıfı, seviye, XP, çanta, takılı eşyalar, bölüm
// Eşyalar katalog id'si + eşya seviyesi olarak saklanır; yüklerken ITEMS'tan yeniden kurulur.
// Yeni bir şey kaydetmek için: snapshot() ve apply() içine alanı ekle.
const Save = {
  KEY: 'kz-save', SKEY: 'kz-settings', VERSION: 1,
  data: null,      // diskten okunan karakter kaydı (yoksa null)
  resume: false,   // true ise Game sahnesi başlarken kayıttan devam eder
  timer: 0,

  _get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  _set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },

  // Oyun açılışında: ayarları ve karakter kaydını oku
  boot() {
    const s = this._get(this.SKEY);
    if (s) {
      if (['tr', 'en', 'de'].includes(s.lang)) LANG = s.lang;
      if (typeof s.sound === 'boolean') Settings.sound = s.sound;
      if (typeof s.music === 'boolean') Settings.music = s.music;
      this.hasLang = true;
    }
    const d = this._get(this.KEY);
    this.data = d && d.v === this.VERSION && CHARS[d.cls] ? d : null;
  },
  saveSettings() { this._set(this.SKEY, { lang: LANG, sound: Settings.sound, music: Settings.music }); },

  // Çok az ilerleme varken (yeni başlayan karakter) eski kaydın üstüne yazma
  hasProgress() { return State.level > 1 || State.xp > 0 || State.inv.length > 0 || Object.keys(State.equip).length > 0; },

  snapshot() {
    // m: bonuslar [[anahtar, değer], ...], p: nadir isim sıfatı. Eski kayıtlarda yoktur (bonussuz yüklenir).
    const pack = it => {
      const o = { id: it.id, ilvl: it.ilvl };
      if (it.mods && it.mods.length) o.m = it.mods.map(m => [m.k, m.v]);
      if (it.pre) o.p = it.pre;
      return o;
    };
    const equip = {};
    for (const k in State.equip) equip[k] = pack(State.equip[k]);
    return { v: this.VERSION, cls: CHAR, level: State.level, xp: State.xp, xpNext: State.xpNext,
      maxHp: State.maxHp, maxMp: State.maxMp, zone: State.zone, inv: State.inv.map(pack), equip,
      flask: { hp: State.flask.hp, mp: State.flask.mp }, t: Date.now() };
  },
  write() {
    if (this.noWrite || State.dead || !this.hasProgress()) return;
    const d = this.snapshot();
    if (this._set(this.KEY, d)) this.data = d;
  },
  clear() { try { localStorage.removeItem(this.KEY); } catch (e) {} this.data = null; this.resume = false; this.noWrite = true; },  // noWrite: sahne kapanırken kayıt geri yazılmasın

  // Kayıttaki değerleri State'e yükler (resetState'ten sonra çağrılır)
  apply() {
    const d = this.data;
    if (!d || d.cls !== CHAR) return false;
    const mk = o => {
      const def = ITEMS.find(i => i.id === o.id);
      if (!def) return null;
      const mods = (o.m || []).filter(([k]) => MODS[k]).map(([k, v]) => ({ k, v }));
      return { ...def, rarity: RARITIES[def.r], ilvl: o.ilvl, mods, pre: o.p || 0 };
    };
    Object.assign(State, { level: d.level, xp: d.xp, xpNext: d.xpNext, maxHp: d.maxHp, maxMp: d.maxMp, zone: d.zone || 0 });
    State.hp = State.maxHp; State.mp = State.maxMp;
    State.inv = d.inv.map(mk).filter(Boolean);
    for (const k in d.equip) { const it = mk(d.equip[k]); if (it) State.equip[k] = it; }
    State.hp = maxHpTotal();   // eşya bonusları dahil tam can ve mana
    State.mp = maxMpTotal();
    if (d.flask) for (const k of ['hp', 'mp']) if (typeof d.flask[k] === 'number') State.flask[k] = Math.min(BAL.flaskMax, Math.max(0, d.flask[k]));
    return true;
  },

  // Oyun içinden her karede çağrılır: 5 sn'de bir otomatik kayıt
  tick(dt) { if ((this.timer += dt) >= 5) { this.timer = 0; this.write(); } }
};
