// Oyun sahnesi: harita, oyuncu, düşman, boss, saldırı ve yetenekler, eşya toplama.
class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    resetState();
    if (Save.resume) Save.apply();
    Save.timer = 0; Save.noWrite = false;
    if (!this.scene.isActive('UI')) this.scene.launch('UI');
    this.enemies = []; this.drops = []; this.projs = []; this.eprojs = []; this.gearSprites = {};
    this.portal = null; this.torchObjs = []; this.mapImg = null;

    const c = MAP_N * TILE / 2;
    this.p = { x: c, y: c, r: 8, face: { x: 1, y: 0 }, atkCd: 0, spCd: 0, hurt: 0,
      sprite: this.add.sprite(0, 0, CHARS[CHAR].tex).setOrigin(0.5, 0.875) };
    this.spawnT = 0;
    this.fx = this.add.graphics().setDepth(1e6);
    this.keys = this.input.keyboard.addKeys('W,Q,UP,DOWN,LEFT,RIGHT,ONE,TWO');   // 1 = can iksiri, 2 = mana iksiri
    this.loadZone(State.zone);   // harita, meşaleler ve ilk düşmanlar game-zones.js içinde

    this.cameras.main.startFollow(this.p.sprite, true, 0.12, 0.12);
    this.onResize = s => this.cameras.main.setZoom(Phaser.Math.Clamp(Math.min(s.width, s.height) / 480, 0.9, 2));
    this.onResize(this.scale);
    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => { this.scale.off('resize', this.onResize, this); Music.setBoss(false); Save.write(); });
    Music.start();
  }

  // ---------- Harita ----------
  buildMap() {
    this.grid = [];
    const c = MAP_N / 2;
    for (let j = 0; j < MAP_N; j++) {
      this.grid[j] = [];
      for (let i = 0; i < MAP_N; i++) {
        const edge = i === 0 || j === 0 || i === MAP_N - 1 || j === MAP_N - 1;
        const nearStart = Math.hypot(i - c, j - c) < 4;
        this.grid[j][i] = edge || (!nearStart && Math.random() < 0.06) ? 1 : 0;
      }
    }
  }
  solid(px, py) {
    const i = Math.floor(px / TILE), j = Math.floor(py / TILE);
    return i < 0 || j < 0 || i >= MAP_N || j >= MAP_N || this.grid[j][i] === 1;
  }
  blocked(x, y, r) {
    return this.solid(x - r, y - r) || this.solid(x + r, y - r) || this.solid(x - r, y + r) || this.solid(x + r, y + r);
  }
  tryMove(e, dx, dy) {
    if (!this.blocked(e.x + dx, e.y, e.r)) e.x += dx;
    if (!this.blocked(e.x, e.y + dy, e.r)) e.y += dy;
  }
  bakeMap() {
    // Tüm zemin/duvarlar bir kez tek dokuya çizilir: mobilde çok daha hızlı.
    if (this.textures.exists('map')) this.textures.remove('map'); // yeniden başlatmada eski harita kalmasın
    const Z = zoneOf(State.zone);   // bölüm teması (renkler)
    const OX = MAP_N * TILE, OY = 60, H = 30, g = this.make.graphics({ add: false });
    const P = (i, j, lift = 0) => { const q = iso(i * TILE, j * TILE); return { x: q.x + OX, y: q.y + OY - lift }; };
    const rnd = (i, j, k) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
    const shade = (c, f) => {
      const r = Math.min(255, ((c >> 16) & 255) * f), gr = Math.min(255, ((c >> 8) & 255) * f), b = Math.min(255, (c & 255) * f);
      return (Math.round(r) << 16) | (Math.round(gr) << 8) | Math.round(b);
    };
    const lerpP = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    const inset = (pts, k) => {
      const cx = (pts[0].x + pts[2].x) / 2, cy = (pts[0].y + pts[2].y) / 2;
      return pts.map(p => ({ x: cx + (p.x - cx) * k, y: cy + (p.y - cy) * k }));
    };

    // Zemin: taş plakalar, kenar ışığı, çatlak, yosun/kan lekesi
    for (let j = 0; j < MAP_N; j++) for (let i = 0; i < MAP_N; i++) {
      if (this.grid[j][i]) continue;
      const pts = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)];
      const f = 0.85 + rnd(i, j, 1) * 0.3, base = Z.floor[(i + j) % 2];
      g.fillStyle(shade(base, f), 1).fillPoints(pts, true);
      g.fillStyle(shade(base, f * 1.12), 1).fillPoints(inset(pts, 0.86), true);
      g.lineStyle(1, 0x14121b, 1).strokePoints(pts, true);
      g.lineStyle(1, 0x6a6485, 0.4).lineBetween(pts[3].x, pts[3].y, pts[0].x, pts[0].y);
      if (rnd(i, j, 2) > 0.88) {
        const a = lerpP(pts[0], pts[2], 0.3 + rnd(i, j, 3) * 0.2), b = lerpP(pts[1], pts[3], 0.4 + rnd(i, j, 4) * 0.3);
        g.lineStyle(1, 0x0d0c12, 0.8).lineBetween(a.x, a.y, b.x, b.y);
      }
      const r5 = rnd(i, j, 5);
      if (r5 > 0.94) {
        const c = lerpP(pts[0], pts[2], 0.5);
        g.fillStyle(r5 > 0.97 ? Z.stain[0] : Z.stain[1], 0.45).fillEllipse(c.x, c.y, 22, 11);
      }
    }

    // Duvarlar: tuğla desenli iki yüz + üst yüz + alt gölge
    for (let j = 0; j < MAP_N; j++) for (let i = 0; i < MAP_N; i++) {
      if (!this.grid[j][i]) continue;
      const A = P(i, j), B = P(i + 1, j), C = P(i + 1, j + 1), D = P(i, j + 1);
      const up = (q, h = H) => ({ x: q.x, y: q.y - h });
      const f = 0.9 + rnd(i, j, 6) * 0.2;
      g.fillStyle(shade(Z.wall[0], f), 1).fillPoints([D, C, up(C), up(D)], true);
      g.fillStyle(shade(Z.wall[1], f), 1).fillPoints([C, B, up(B), up(C)], true);
      g.lineStyle(1, 0x15121d, 0.8);
      for (let r = 1; r < 3; r++) {
        const h = r * H / 3;
        g.lineBetween(D.x, D.y - h, C.x, C.y - h);
        g.lineBetween(C.x, C.y - h, B.x, B.y - h);
      }
      for (let r = 0; r < 3; r++) for (const t of (r % 2 ? [0.5] : [0.25, 0.75])) {
        const p1 = lerpP(D, C, t), p2 = lerpP(C, B, t);
        g.lineBetween(p1.x, p1.y - r * H / 3, p1.x, p1.y - (r + 1) * H / 3);
        g.lineBetween(p2.x, p2.y - r * H / 3, p2.x, p2.y - (r + 1) * H / 3);
      }
      g.fillStyle(0x000000, 0.2).fillPoints([D, C, up(C, H * 0.25), up(D, H * 0.25)], true);
      g.fillStyle(0x000000, 0.2).fillPoints([C, B, up(B, H * 0.25), up(C, H * 0.25)], true);
      g.fillStyle(shade(Z.wall[2], f), 1).fillPoints([up(A), up(B), up(C), up(D)], true);
      g.lineStyle(1, 0x7a7494, 0.6).strokePoints([up(A), up(B), up(C), up(D)], true);
      g.lineStyle(1, 0x0e0c14, 1).lineBetween(C.x, C.y, C.x, C.y - H);
    }
    g.generateTexture('map', MAP_N * TILE * 2, MAP_N * TILE + OY + 10);
    g.destroy();
    this.mapImg = this.add.image(-OX, -OY, 'map').setOrigin(0).setDepth(-1e6);
  }

  // Duvarlara parıldayan meşaleler (ekleme blend ile ışık)
  addTorches() {
    const c = [];
    for (let j = 0; j < MAP_N - 1; j++) for (let i = 0; i < MAP_N - 1; i++) {
      if (!this.grid[j][i]) continue;
      if (this.grid[j + 1][i] === 0) c.push({ x: (i + 0.5) * TILE, y: (j + 1) * TILE });
      else if (this.grid[j][i + 1] === 0) c.push({ x: (i + 1) * TILE, y: (j + 0.5) * TILE });
    }
    Phaser.Utils.Array.Shuffle(c);
    const Z = zoneOf(State.zone);
    c.slice(0, 22).forEach(q => {
      const s = iso(q.x, q.y), ly = s.y - 18;
      const glow = this.add.sprite(s.x, ly, 'glow').setBlendMode(Phaser.BlendModes.ADD).setTint(Z.torch).setAlpha(0.55).setScale(2.4).setDepth(-5e5);
      const flame = this.add.sprite(s.x, ly + 4, 'flame').setOrigin(0.5, 1).setTint(Z.flame).setDepth(-4e5);
      this.torchObjs.push(glow, flame);
      this.tweens.add({ targets: glow, alpha: 0.35, scale: 2.1, duration: 300 + Math.random() * 300, yoyo: true, repeat: -1 });
      this.tweens.add({ targets: flame, scaleY: 0.75, duration: 150 + Math.random() * 150, yoyo: true, repeat: -1 });
    });
  }

  // ---------- Yardımcılar ----------
  fxCircle(x, y, R, color) {
    const s = iso(x, y);
    const e = this.add.ellipse(s.x, s.y, R * 2.83, R * 1.41, color, 0.45).setDepth(1e5);
    this.tweens.add({ targets: e, alpha: 0, scale: 1.2, duration: 220, onComplete: () => e.destroy() });
  }
  floatText(x, y, str, color = '#fff') {
    const s = iso(x, y);
    const t = this.add.text(s.x, s.y - 30, str, { fontFamily: 'monospace', fontSize: '14px', color,
      stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setDepth(1e6 + 1);
    this.tweens.add({ targets: t, y: t.y - 24, alpha: 0, duration: 700, onComplete: () => t.destroy() });
  }
  toast(msg, color) { State.toast = msg; State.toastColor = color; State.toastT = 2.5; }

  // ---------- Düşmanlar: tür, boss ve yapay zekâ game-enemies.js içinde ----------
  damageEnemy(e, dmg, from) {
    const crit = Math.random() * 100 < gearCrit();   // yüzük bonusu
    if (crit) dmg = Math.round(dmg * BAL.critMul);
    e.hp -= dmg; e.flash = 0.1; e.sprite.setTint(0xff7777);
    const dx = e.x - from.x, dy = e.y - from.y, l = Math.hypot(dx, dy) || 1;
    if (!e.boss) this.tryMove(e, dx / l * 8, dy / l * 8);
    this.floatText(e.x, e.y, crit ? dmg + '!' : String(dmg), crit ? '#ff8844' : '#ffdd88');
  }
  // ---------- Oyuncu ----------
  attack() {
    const p = this.p, C = CHARS[CHAR]; p.atkCd = C.cd / (1 + gearAs() / 100); Sfx.play('attack');   // ⚡ saldırı hızı bonusu
    if (C.ranged) return this.shoot(C);
    const reach = { x: p.x + p.face.x * 26, y: p.y + p.face.y * 26 };
    this.fxCircle(reach.x, reach.y, 24, 0xffffff);
    for (const e of this.enemies) {
      const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
      if (d < 52 && (d < 14 || (dx * p.face.x + dy * p.face.y) / d > -0.2))
        this.damageEnemy(e, Phaser.Math.Between(10, 16) + State.level * BAL.dmgPerLevel + gearDmg(), p);
    }
  }
  // Okçu ve büyücü: en yakın düşmana (menzil içinde) otomatik nişan alır, yoksa baktığı yöne atar.
  shoot(C, ang = 0) {
    const p = this.p;
    let dir = { x: p.face.x, y: p.face.y }, best = C.range;
    for (const e of this.enemies) {
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d > 0 && d < best) { best = d; dir = { x: (e.x - p.x) / d, y: (e.y - p.y) / d }; }
    }
    if (ang) { const c = Math.cos(ang), s = Math.sin(ang); dir = { x: dir.x * c - dir.y * s, y: dir.x * s + dir.y * c }; }
    const sdx = dir.x - dir.y, sdy = (dir.x + dir.y) / 2;
    if (Math.abs(sdx) > 0.1) p.sprite.setFlipX(sdx < 0);
    const sprite = this.add.sprite(0, 0, C.proj).setTint(C.color);
    if (C.proj === 'arrow') sprite.setRotation(Math.atan2(sdy, sdx));
    this.projs.push({ x: p.x, y: p.y, dx: dir.x, dy: dir.y, speed: C.speed, range: C.range, dist: 0, dmg: C.dmg, kind: C.proj, sprite });
  }
  // Mavi yetenek: Savaşçı = 4 sn dönen kılıç fırtınası, Okçı = 4 sn üçlü ok yağmuru,
  // Büyücü = ekranda görünen tüm düşmanları anında öldürür. Süreli olanlar update() içinde işlenir.
  startSkill(C) {
    const p = this.p;
    if (CHAR === 'mage') {
      const v = this.cameras.main.worldView;
      for (const e of this.enemies) {
        const s = iso(e.x, e.y);
        if (e.hp > 0 && s.x > v.x - 40 && s.x < v.right + 40 && s.y > v.y - 60 && s.y < v.bottom + 60) {
          if (e.boss) this.damageEnemy(e, 120 + State.level * 5, p); else e.hp = 0; // boss tek vuruşta ölmez
          this.fxCircle(e.x, e.y, 34, 0x9b6bff);
        }
      }
      this.cameras.main.flash(250, 155, 107, 255);
      this.fxCircle(p.x, p.y, 120, 0x9b6bff);
    } else {
      p.skill = { t: 4, tick: 0 };
    }
  }
  special() {
    const p = this.p, C = CHARS[CHAR]; p.spCd = C.spCd; State.mp -= C.spCost; Sfx.play('special');
    this.startSkill(C);
  }
  // ---------- İksirler ----------
  // En az 1 dolu şarj varsa ve o iksir şu an etkide değilse içilir; etkisi BAL.flaskTime saniyeye yayılır.
  drinkFlask(k) {
    const f = State.flask;
    if (f[k] < 1 || State.flaskT[k] > 0) return;
    f[k] -= 1; State.flaskT[k] = BAL.flaskTime;
    Sfx.play('drink');
    this.fxCircle(this.p.x, this.p.y, 30, k === 'hp' ? 0xff4444 : 0x4a7bff);
  }
  updateFlasks(dt) {
    const T = State.flaskT;
    if (T.hp > 0) { const s = Math.min(dt, T.hp); T.hp -= dt; State.hp = Math.min(maxHpTotal(), State.hp + BAL.flaskHeal * maxHpTotal() * s / BAL.flaskTime); }
    if (T.mp > 0) { const s = Math.min(dt, T.mp); T.mp -= dt; State.mp = Math.min(maxMpTotal(), State.mp + BAL.flaskMana * maxMpTotal() * s / BAL.flaskTime); }
    if (T.hp < 0) T.hp = 0; if (T.mp < 0) T.mp = 0;
  }
  // Düşman ölünce şarj kazanılır (amt = BAL.flaskMax tamamen doldurur)
  fillFlasks(amt) {
    for (const k of ['hp', 'mp']) State.flask[k] = Math.min(BAL.flaskMax, State.flask[k] + amt);
  }

  hurtPlayer(dmg) {
    const def = gearDef();   // savunma gelen hasarı yüzde olarak düşürür: def / (def + defK)
    dmg = Math.max(1, Math.round(dmg * (1 - def / (def + BAL.defK))));
    State.hp -= dmg; this.p.hurt = 0.12; this.p.sprite.setTint(0xff5555);
    this.floatText(this.p.x, this.p.y, '-' + dmg, '#ff6666');
    if (State.hp <= 0) { State.hp = 0; State.dead = true; this.p.sprite.setAlpha(0.4); }
  }

  // ---------- Ana döngü ----------
  update(time, delta) {
    if (Settings.open) return;
    const dt = Math.min(delta / 1000, 0.05), p = this.p, k = this.keys;
    State.toastT = Math.max(0, State.toastT - dt);
    p.atkCd = Math.max(0, p.atkCd - dt); p.spCd = Math.max(0, p.spCd - dt);
    State.spFrac = 1 - p.spCd / CHARS[CHAR].spCd;

    if (!State.dead) {
      // Girdi (ekran yönü -> mantık yönü). Klavye sadece masaüstü testi için.
      let sx = Controls.x, sy = Controls.y;
      sx += (k.RIGHT.isDown ? 1 : 0) - (k.LEFT.isDown ? 1 : 0);
      sy += (k.DOWN.isDown ? 1 : 0) - (k.UP.isDown ? 1 : 0);
      if (sx || sy) {
        const lx = sx + 2 * sy, ly = 2 * sy - sx, l = Math.hypot(lx, ly);
        const mag = Math.min(1, Math.hypot(sx, sy)), spd = 115 * (1 + gearSpd() / 100);
        p.face.x = lx / l; p.face.y = ly / l;
        this.tryMove(p, p.face.x * spd * mag * dt, p.face.y * spd * mag * dt);
        if (Math.abs(sx) > 0.1) p.sprite.setFlipX(sx < 0);
      }
      if ((Controls.attack || k.Q.isDown) && p.atkCd <= 0) this.attack();
      if ((Controls.special || k.W.isDown) && p.spCd <= 0 && State.mp >= CHARS[CHAR].spCost) this.special();
      if (Controls.flaskHp || Phaser.Input.Keyboard.JustDown(k.ONE)) this.drinkFlask('hp');
      if (Controls.flaskMp || Phaser.Input.Keyboard.JustDown(k.TWO)) this.drinkFlask('mp');
      State.mp = Math.min(maxMpTotal(), State.mp + BAL.mpRegen * dt);
      State.hp = Math.min(maxHpTotal(), State.hp + (BAL.hpRegen + gearRegen()) * dt);
      this.updateFlasks(dt);
    }
    Controls.flaskHp = false; Controls.flaskMp = false;
    if (p.skill && !State.dead) { // süreli yetenekler
      const sk = p.skill; sk.t -= dt; sk.tick -= dt;
      if (CHAR === 'warrior') {
        p.sprite.setFlipX(Math.floor(sk.t * 12) % 2 === 0);
        if (sk.tick <= 0) {
          sk.tick = 0.25; this.fxCircle(p.x, p.y, 62, 0xffffff);
          for (const e of this.enemies) if (Math.hypot(e.x - p.x, e.y - p.y) < 62) this.damageEnemy(e, Phaser.Math.Between(9, 14) + State.level * BAL.dmgPerLevel + gearDmg(), p);
        }
      } else if (CHAR === 'archer' && sk.tick <= 0) {
        sk.tick = 0.3; Sfx.play('attack');
        for (const a of [-0.26, 0, 0.26]) this.shoot(CHARS.archer, a);
      }
      if (sk.t <= 0) p.skill = null;
    }
    if (p.hurt > 0 && (p.hurt -= dt) <= 0) p.sprite.clearTint();

    // Düşmanlar, düşman mermileri, portal ve müzik (game-enemies.js / game-zones.js)
    Save.tick(dt);
    this.updateEnemies(dt);
    this.updateEprojs(dt);
    this.updatePortal();
    Music.setBoss(this.enemies.some(e => e.boss));

    // Mermiler (ok / büyü küresi)
    for (let i = this.projs.length - 1; i >= 0; i--) {
      const b = this.projs[i], step = b.speed * dt;
      b.x += b.dx * step; b.y += b.dy * step; b.dist += step;
      let hit = null;
      for (const e of this.enemies) if (e.hp > 0 && Math.hypot(e.x - b.x, e.y - b.y) < 14) { hit = e; break; }
      if (hit) {
        const dmg = Phaser.Math.Between(b.dmg[0], b.dmg[1]) + State.level * BAL.dmgPerLevel + gearDmg();
        this.damageEnemy(hit, dmg, b);
        if (b.kind === 'orb') { // büyü küresi patlar: yakındakilere yarım hasar
          this.fxCircle(b.x, b.y, 40, 0x9b6bff);
          for (const o of this.enemies) if (o !== hit && o.hp > 0 && Math.hypot(o.x - b.x, o.y - b.y) < 40) this.damageEnemy(o, Math.floor(dmg / 2), b);
        }
      }
      if (hit || b.dist > b.range || this.solid(b.x, b.y)) { b.sprite.destroy(); this.projs.splice(i, 1); }
    }

    // Eşya toplama
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const dr = this.drops[i];
      if (!State.dead && Math.hypot(dr.x - p.x, dr.y - p.y) < 22) {
        State.inv.push(dr.item); equipItem(dr.item, true); trimBag(); this.toast(`${t(dr.item.rarity.key)}: ${itemName(dr.item)}${itemTag(dr.item)}`, dr.item.rarity.css);
        dr.sprite.destroy(); this.drops.splice(i, 1);
      }
    }

    // Çizim konumları + derinlik sıralaması
    const place = (o, lift = 0) => { const s = iso(o.x, o.y); o.sprite.setPosition(s.x, s.y - lift).setDepth(s.y); };
    place(p); this.enemies.forEach(e => place(e)); this.drops.forEach(d => place(d, 8));
    syncGear(this, this.gearSprites, p.sprite, 1, State.dead ? 0.4 : 1, p.sprite.depth + 0.1);
    this.projs.forEach(b => { const s = iso(b.x, b.y); b.sprite.setPosition(s.x, s.y - 16).setDepth(s.y + 1); });
    this.fx.clear();
    for (const e of this.enemies) {
      if (e.hp >= e.maxHp && !e.boss) continue;
      const s = iso(e.x, e.y);
      const bw = e.boss ? 64 : 24, by = e.boss ? s.y - 100 : s.y - 46;
      this.fx.fillStyle(0, 0.7).fillRect(s.x - bw / 2, by, bw, e.boss ? 6 : 4);
      this.fx.fillStyle(e.boss ? e.boss.color : 0xcc2222).fillRect(s.x - bw / 2, by, bw * e.hp / e.maxHp, e.boss ? 6 : 4);
    }
  }
}
