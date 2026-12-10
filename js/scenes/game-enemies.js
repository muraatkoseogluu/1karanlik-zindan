// Oyun sahnesi eklentisi: düşman türleri, boss yapay zekâsı ve düşman mermileri.
Object.assign(GameScene.prototype, {
  // ---------- Doğurma ----------
  pickType() {
    const w = zoneOf(State.zone).weights;
    let r = Math.random() * (w.skeleton + w.fast + w.archer);
    for (const k of ['skeleton', 'fast', 'archer']) { if ((r -= w[k]) < 0) return k; }
    return 'skeleton';
  },

  // type verilmezse bölümün ağırlıklarına göre seçilir. at verilirse tam oraya doğar (minion: ödülü az, eşya düşürmez).
  spawnEnemy(type, at, minion) {
    const key = type || this.pickType(), def = ENEMY_TYPES[key], zm = zoneMul(State.zone);
    let x, y;
    if (at) { x = at.x; y = at.y; }
    else {
      let ok = false;
      for (let n = 0; n < 20 && !ok; n++) {
        const a = Math.random() * Math.PI * 2, d = 250 + Math.random() * 200;
        x = this.p.x + Math.cos(a) * d; y = this.p.y + Math.sin(a) * d;
        ok = !this.blocked(x, y, 9);
      }
      if (!ok) return null;
    }
    const hp = Math.round((BAL.mobHpBase + State.level * BAL.mobHpPerLevel) * def.hp * zm);
    const e = { x, y, r: 8, hp, maxHp: hp, speed: Phaser.Math.Between(def.speed[0], def.speed[1]), atkCd: Math.random(), flash: 0,
      key, def, zm, minion: !!minion, xp: minion ? 5 : def.xp,
      sprite: this.add.sprite(0, 0, def.tex).setOrigin(0.5, 0.875) };
    this.enemies.push(e);
    return e;
  },

  // Boss: n. boss'un canı = 250 * n. Türü sırayla değişir (BOSSES).
  spawnBoss(n) {
    const p = this.p, def = BOSSES[(n - 1) % BOSSES.length];
    let x = p.x + 150, y = p.y;
    for (let k = 0; k < 30; k++) {
      const a = Math.random() * Math.PI * 2, d = 220 + Math.random() * 100;
      const bx = p.x + Math.cos(a) * d, by = p.y + Math.sin(a) * d;
      if (!this.blocked(bx, by, 16)) { x = bx; y = by; break; }
    }
    const hp = BAL.bossHpPerN * n * BAL.bossHpMul;
    const nameTxt = this.add.text(0, 0, def[LANG], { fontFamily: 'monospace', fontSize: '12px', color: '#ffffff', stroke: '#000', strokeThickness: 3 })
      .setOrigin(0.5).setDepth(1e6 + 2);
    this.enemies.push({ x, y, r: 12, hp, maxHp: hp, speed: def.speed, atkCd: 0, flash: 0, boss: def, n, xp: 100 * n,
      dmg: [16 + n * 4, 22 + n * 4], zm: 1, nameTxt,
      sprite: this.add.sprite(0, 0, def.tex).setOrigin(0.5, 0.875).setScale(2) });
    this.toast(`${t('bossAppears')} ${def[LANG]}`, '#ff5555');
    this.fxCircle(x, y, 80, def.color);
  },

  killEnemy(e) {
    e.sprite.destroy();
    if (e.nameTxt) e.nameTxt.destroy();
    State.xp += e.xp || 20;
    while (State.xp >= State.xpNext) {
      State.xp -= State.xpNext; State.level++; State.xpNext = Math.floor(State.xpNext * 1.4);
      State.maxHp += BAL.hpPerLevel; State.maxMp += BAL.mpPerLevel; State.hp = maxHpTotal(); State.mp = maxMpTotal();
      this.toast(`${t('levelUp')} ${State.level}!`, '#ffffff'); this.fxCircle(this.p.x, this.p.y, 70, 0xffffaa);
      if (State.level % 5 === 0) this.spawnBoss(State.level / 5);
    }
    // İksir şarjı: boss hepsini doldurur, çağrılan (minion) düşman yarım şarj verir
    this.fillFlasks(e.boss ? BAL.flaskMax : e.minion ? BAL.flaskPerKill / 2 : BAL.flaskPerKill);
    if (e.boss) this.openPortal(e.x, e.y);
    if (!e.minion && (e.boss || Math.random() < 0.4)) {
      const item = rollItem(State.level, CHAR, !!e.boss);
      const s = this.add.sprite(0, 0, 'drop').setTint(item.rarity.color);
      this.tweens.add({ targets: s, scale: 1.3, yoyo: true, repeat: -1, duration: 500 });
      this.drops.push({ x: e.x, y: e.y, item, sprite: s });
    }
  },

  // ---------- Ana düşman döngüsü ----------
  updateEnemies(dt) {
    const p = this.p;
    this.spawnT += dt;
    if (this.spawnT > 1.5) {
      this.spawnT = 0;
      if (this.enemies.length < 8 + State.level * 2 + State.zone * 2) this.spawnEnemy();
    }
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hp <= 0) { this.killEnemy(e); this.enemies.splice(i, 1); continue; }
      if (e.flash > 0 && (e.flash -= dt) <= 0 && !e.warn) e.sprite.clearTint();
      e.atkCd = Math.max(0, e.atkCd - dt);
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      if (e.boss) {
        const ai = e.boss.ai;
        if (ai === 'king') this.kingAI(e, dt, dx, dy, d);
        else if (ai === 'shadow') this.shadowAI(e, dt, dx, dy, d);
        else this.lichAI(e, dt, dx, dy, d);
      } else if (e.def.ai === 'archer') this.archerAI(e, dt, dx, dy, d);
      else this.meleeAI(e, dt, dx, dy, d);
      for (let j = i + 1; j < this.enemies.length; j++) { // basit itme: üst üste binmesinler
        const o = this.enemies[j], ox = o.x - e.x, oy = o.y - e.y, od = Math.hypot(ox, oy);
        if (od > 0 && od < 16) { this.tryMove(o, ox / od * 40 * dt, oy / od * 40 * dt); this.tryMove(e, -ox / od * 40 * dt, -oy / od * 40 * dt); }
      }
      if (dx) e.sprite.setFlipX(dx < 0);
      if (e.nameTxt) {
        const s = iso(e.x, e.y), nm = e.boss[LANG];
        if (e.nameTxt.text !== nm) e.nameTxt.setText(nm);
        e.nameTxt.setPosition(s.x, s.y - 112);
      }
    }
  },

  // Oyuncu seviyesine göre düşman hasar çarpanı (BAL.mobDmgPerLevel)
  lvMul() { return 1 + BAL.mobDmgPerLevel * (State.level - 1); },

  // ---------- Normal düşman davranışları ----------
  meleeAI(e, dt, dx, dy, d) {
    if (State.dead) return;
    const def = e.def;
    if (d < 380 && d > 20) this.tryMove(e, dx / d * e.speed * dt, dy / d * e.speed * dt);
    if (d <= def.reach && e.atkCd <= 0) {
      e.atkCd = def.cd;
      this.hurtPlayer(Math.round(Phaser.Math.Between(def.dmg[0], def.dmg[1]) * e.zm * this.lvMul()));
    }
  },

  // Okçu iskelet: mesafeyi korur, 0.45 sn nişan alır (sarı parlar), sonra ok atar.
  archerAI(e, dt, dx, dy, d) {
    if (State.dead) return;
    const def = e.def;
    if (e.windup > 0) {
      if ((e.windup -= dt) <= 0) {
        e.warn = false; e.sprite.clearTint(); e.atkCd = def.cd;
        this.enemyShot(e, 'arrow', 0, Math.round(Phaser.Math.Between(def.dmg[0], def.dmg[1]) * e.zm * this.lvMul()));
      }
      return;
    }
    if (d < def.keep[0]) this.tryMove(e, -dx / d * e.speed * dt * 1.1, -dy / d * e.speed * dt * 1.1);
    else if (d > def.keep[1] && d < 420) this.tryMove(e, dx / d * e.speed * dt, dy / d * e.speed * dt);
    if (d < def.shoot && e.atkCd <= 0) { e.windup = 0.45; e.warn = true; e.sprite.setTint(0xffee66); }
  },

  // ---------- Boss 1: Kemik Kral (yakın dövüş + yer darbesi) ----------
  kingAI(e, dt, dx, dy, d) {
    if (State.dead) return;
    const p = this.p;
    // 5 sn'de bir yer darbesi, 0.8 sn önceden kırmızı alan gösterir (kaçılabilir)
    e.slamT = (e.slamT === undefined ? 4 : e.slamT) - dt;
    if (e.slamT <= 0 && !e.wind) {
      e.wind = { t: 0.8, x: e.x, y: e.y }; e.slamT = 5;
      const s0 = iso(e.x, e.y), w = this.add.ellipse(s0.x, s0.y, 80 * 2.83, 80 * 1.41, 0xff2222, 0.3).setDepth(1e5).setScale(0.3);
      this.tweens.add({ targets: w, scale: 1, duration: 800, onComplete: () => w.destroy() });
    }
    if (e.wind && (e.wind.t -= dt) <= 0) {
      this.fxCircle(e.wind.x, e.wind.y, 80, 0xff4422);
      if (Math.hypot(p.x - e.wind.x, p.y - e.wind.y) < 80) this.hurtPlayer(14 + 4 * e.n);
      e.wind = null;
    }
    if (d > 34) this.tryMove(e, dx / d * e.speed * dt, dy / d * e.speed * dt);
    if (d <= 40 && e.atkCd <= 0) { e.atkCd = 0.9; this.hurtPlayer(Phaser.Math.Between(e.dmg[0], e.dmg[1])); }
  },

  // ---------- Boss 2: Gölge Okçu (5'li ok yelpazesi + ışınlanma) ----------
  shadowAI(e, dt, dx, dy, d) {
    if (State.dead) return;
    if (e.fan) {
      if ((e.fan.t -= dt) <= 0) {
        e.fan = null; e.warn = false; e.sprite.clearTint(); Sfx.play('attack');
        for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) this.enemyShot(e, 'arrow', a, 8 + 3 * e.n);
      }
    } else {
      if (d < 170) this.tryMove(e, -dx / d * e.speed * dt, -dy / d * e.speed * dt);
      else if (d > 280) this.tryMove(e, dx / d * e.speed * dt, dy / d * e.speed * dt);
      e.fanCd = (e.fanCd === undefined ? 2 : e.fanCd) - dt;
      if (e.fanCd <= 0) { e.fan = { t: 0.6 }; e.fanCd = 2.6; e.warn = true; e.sprite.setTint(0xff7777); }
    }
    // 7 sn'de bir oyuncunun yakınına ışınlanır
    e.blinkCd = (e.blinkCd === undefined ? 6 : e.blinkCd) - dt;
    if (e.blinkCd <= 0) {
      for (let k = 0; k < 12; k++) {
        const a = Math.random() * Math.PI * 2, bx = this.p.x + Math.cos(a) * 210, by = this.p.y + Math.sin(a) * 210;
        if (this.blocked(bx, by, e.r + 2)) continue;
        this.fxCircle(e.x, e.y, 40, 0x33cc66); e.x = bx; e.y = by; this.fxCircle(bx, by, 40, 0x33cc66);
        break;
      }
      e.blinkCd = 7;
    }
  },

  // ---------- Boss 3: Lanetli Büyücü (8 yönlü küre patlaması + çağırma) ----------
  lichAI(e, dt, dx, dy, d) {
    if (State.dead) return;
    if (e.burst) {
      if ((e.burst.t -= dt) <= 0) {
        e.burst = null; e.warn = false; e.sprite.clearTint(); this.fxCircle(e.x, e.y, 60, 0xaa44ff); Sfx.play('special');
        const off = Math.random() * Math.PI / 4;
        for (let i = 0; i < 8; i++) {
          const a = off + i * Math.PI / 4;
          this.fireEproj(e.x, e.y, Math.cos(a), Math.sin(a), 'orb', 7 + 3 * e.n);
        }
      }
    } else {
      if (d < 190) this.tryMove(e, -dx / d * e.speed * dt, -dy / d * e.speed * dt);
      else if (d > 300) this.tryMove(e, dx / d * e.speed * dt, dy / d * e.speed * dt);
      e.burstCd = (e.burstCd === undefined ? 2.5 : e.burstCd) - dt;
      if (e.burstCd <= 0) { e.burst = { t: 0.7 }; e.burstCd = 3.2; e.warn = true; e.sprite.setTint(0xff88ff); this.fxCircle(e.x, e.y, 70, 0xaa44ff); }
    }
    // 11 sn'de bir 2 hızlı iskelet çağırır
    e.summonCd = (e.summonCd === undefined ? 5 : e.summonCd) - dt;
    if (e.summonCd <= 0) {
      e.summonCd = 11;
      if (this.enemies.length < 30) {
        for (let k = 0; k < 2; k++) {
          const a = Math.random() * Math.PI * 2, bx = e.x + Math.cos(a) * 44, by = e.y + Math.sin(a) * 44;
          if (this.blocked(bx, by, 9)) continue;
          this.fxCircle(bx, by, 28, 0xaa44ff); this.spawnEnemy('fast', { x: bx, y: by }, true);
        }
      }
    }
  },

  // ---------- Düşman mermileri ----------
  // Oyuncuya doğru, ang kadar sapmayla mermi atar
  enemyShot(e, kind, ang, dmg) {
    const p = this.p; let dx = p.x - e.x, dy = p.y - e.y;
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const c = Math.cos(ang), s = Math.sin(ang);
    this.fireEproj(e.x, e.y, dx * c - dy * s, dx * s + dy * c, kind, dmg);
  },
  fireEproj(x, y, dx, dy, kind, dmg) {
    const arrow = kind === 'arrow';
    const sprite = this.add.sprite(0, 0, arrow ? 'arrow' : 'orb').setTint(arrow ? 0xb6ff8a : 0xc070ff);
    if (arrow) sprite.setRotation(Math.atan2((dx + dy) / 2, dx - dy));
    this.eprojs.push({ x, y, dx, dy, speed: arrow ? 240 : 150, range: 460, dist: 0, dmg, sprite });
  },
  updateEprojs(dt) {
    const p = this.p;
    for (let i = this.eprojs.length - 1; i >= 0; i--) {
      const b = this.eprojs[i], step = b.speed * dt;
      b.x += b.dx * step; b.y += b.dy * step; b.dist += step;
      let gone = b.dist > b.range || this.solid(b.x, b.y);
      if (!gone && !State.dead && Math.hypot(p.x - b.x, p.y - b.y) < 11) { this.hurtPlayer(b.dmg); gone = true; }
      if (gone) { b.sprite.destroy(); this.eprojs.splice(i, 1); continue; }
      const s = iso(b.x, b.y);
      b.sprite.setPosition(s.x, s.y - 16).setDepth(s.y + 1);
    }
  }
});
