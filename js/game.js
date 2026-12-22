(function () {
  const C = window.GAME_CONTENT;
  const S = window.Sprites;
  const A = window.RetroAudio;

  const LOGICAL_W = 960;
  const LOGICAL_H = 540;

  class Game {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;

      this.time = 0;
      this.lastFrame = 0;
      this.screenState = 'TITLE'; // TITLE | GASTHAUS_INTRO | BATTLE | LEVEL_WIN | GAME_OVER
      this.mode = 'old'; // 'old' | 'young'
      this.levelNum = 1;
      this.levelCfg = C.getLevelConfig(1);
      this.score = 0;
      this.hoveredTitleCard = null;
      this.walkProgress = 0;
      this.walkingIn = false;

      // Layout hitboxes (logical 960x540 coords)
      this.titleRects = {
        oldCard: { x: 86, y: 178, w: 374, h: 338 },
        youngCard: { x: 500, y: 178, w: 374, h: 338 }
      };
      this.actionRects = [];
      for (let i = 0; i < 5; i++) {
        this.actionRects.push({
          x: 16 + i * 188,
          y: 416,
          w: 176,
          h: 112
        });
      }
      this.endRects = {
        next: { x: 295, y: 348, w: 370, h: 42 },
        menu: { x: 370, y: 398, w: 220, h: 34 }
      };

      // Battle state
      this.activity = 20;
      this.motivation = 100;
      this.energy = 80;
      this.pegel = 0;
      this.tkgCharge = 45;
      this.combo = 1;
      this.cooldowns = {};
      this.shakeTime = 0;
      this.shakeMag = 0;

      // Character animation states
      this.manfredAnim = { talking: 0, eating: 0, drinking: 0, flash: 0, telegraph: 0 };
      this.herbertAnim = { talking: 0, telegraph: 0, slam: 0, flash: 0 };
      this.youngOps = [];

      // AI timers & pending telegraphs
      this.youthTimer = 2.5;
      this.activePitch = null;
      this.oldTimer = 2.2;
      this.herbertTimer = 7.5;
      this.pendingAttack = null; // { type: 'manfred'|'herbert', timer, maxTimer, dmg, label, line }
      this.parryFeedbackTimer = 0;
      this.youngStunTimer = 0;
      this.banterTimer = 6.5;

      // Dialogue bubble + effects
      this.bubble = null;
      this.particles = [];
      this.floats = [];

      this.stats = { schnitzel: 0, beers: 0, tkgSlams: 0, youngMoves: 0, parries: 0 };

      this.bindEvents();
      this.bindUiButtons();
      this.syncMobileControls();
      this.startLoop();
    }

    bindUiButtons() {
      const btnSound = document.getElementById('btnSound');
      const btnMusic = document.getElementById('btnMusic');
      const btnCrt = document.getElementById('btnCrt');
      const btnMenu = document.getElementById('btnMenu');
      const screenContainer = document.getElementById('screenContainer');

      btnSound.addEventListener('click', () => {
        A.unlock();
        const next = !A.sfxEnabled;
        A.setSfxEnabled(next);
        btnSound.textContent = `TON: ${next ? 'AN' : 'AUS'}`;
        btnSound.classList.toggle('is-off', !next);
        if (next) A.playSfx('click');
      });

      btnMusic.addEventListener('click', () => {
        A.unlock();
        const next = !A.musicEnabled;
        A.setMusicEnabled(next);
        btnMusic.textContent = `MUSIK: ${next ? 'AN' : 'AUS'}`;
        btnMusic.classList.toggle('is-off', !next);
        A.playSfx('click');
      });

      btnCrt.addEventListener('click', () => {
        A.unlock();
        const on = screenContainer.classList.toggle('crt-on');
        btnCrt.textContent = `CRT: ${on ? 'AN' : 'AUS'}`;
        btnCrt.classList.toggle('is-off', !on);
        A.playSfx('click');
      });

      btnMenu.addEventListener('click', () => {
        A.unlock();
        A.playSfx('click');
        this.screenState = 'TITLE';
        this.bubble = null;
        A.stopVoice();
        this.pendingAttack = null;
      });

      this.mobileControlsEl = document.getElementById('mobileControls');
      this.mobileSig = '';
    }

    syncMobileControls() {
      const el = this.mobileControlsEl;
      if (!el) return;

      let buttons = [];
      if (this.screenState === 'TITLE') {
        buttons = [
          { label: 'ERFAHRENER FUNKAMATEUR', sub: 'Manfred & Herbert', full: false, action: () => this.selectMode('old') },
          { label: 'JUNGER FUNKAMATEUR', sub: 'SOTA & Field Day', full: false, action: () => this.selectMode('young') }
        ];
      } else if (this.screenState === 'GASTHAUS_INTRO') {
        buttons = [
          { label: `${this.levelCfg.title} — EINTRETEN`, sub: 'Ins Gasthaus gehen', full: true, action: () => this.beginWalkIn() }
        ];
      } else if (this.screenState === 'BATTLE') {
        const actions = this.mode === 'old' ? C.ACTIONS_OLD : C.ACTIONS_YOUNG;
        buttons = actions.map((a, idx) => {
          const st = this.getActionState(a);
          return {
            label: `${a.key}. ${a.label}`,
            sub: st.subText || a.sub,
            full: idx === 4,
            highlight: st.highlight,
            disabled: !st.ready && !st.highlight,
            action: () => this.triggerActionIndex(idx)
          };
        });
      } else {
        buttons = [
          {
            label: this.screenState === 'LEVEL_WIN' ? 'NÄCHSTER CLUBABEND' : 'NOCHMAL VERSUCHEN',
            sub: '',
            full: true,
            action: () => this.confirmEndButton()
          },
          {
            label: 'HAUPTMENÜ',
            sub: '',
            full: true,
            action: () => {
              A.playSfx('click');
              this.screenState = 'TITLE';
            }
          }
        ];
      }

      const sig = buttons.map(b => `${b.label}|${b.sub}|${!!b.highlight}|${!!b.disabled}|${!!b.full}`).join(';;');
      if (sig === this.mobileSig) return;
      this.mobileSig = sig;

      el.classList.add('is-active');
      el.innerHTML = '';
      for (const b of buttons) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mobile-btn'
          + (b.full ? ' is-full' : '')
          + (b.highlight ? ' is-highlight' : '')
          + (b.disabled ? ' is-disabled' : '');
        btn.textContent = b.label;
        if (b.sub) {
          const sm = document.createElement('small');
          sm.textContent = b.sub;
          btn.appendChild(sm);
        }
        btn.addEventListener('pointerdown', (ev) => {
          ev.preventDefault();
          A.unlock();
          b.action();
        });
        el.appendChild(btn);
      }
    }

    bindEvents() {
      const toLogical = (ev) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: ((ev.clientX - rect.left) / rect.width) * LOGICAL_W,
          y: ((ev.clientY - rect.top) / rect.height) * LOGICAL_H
        };
      };

      this.canvas.addEventListener('mousemove', (ev) => {
        const p = toLogical(ev);
        if (this.screenState === 'TITLE') {
          if (this.inRect(p, this.titleRects.oldCard)) this.hoveredTitleCard = 'old';
          else if (this.inRect(p, this.titleRects.youngCard)) this.hoveredTitleCard = 'young';
          else this.hoveredTitleCard = null;
        }
      });

      this.canvas.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        A.unlock();
        const p = toLogical(ev);
        this.handleClick(p);
      });

      window.addEventListener('keydown', (ev) => {
        A.unlock();
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.code)) {
          ev.preventDefault();
        }
        this.handleKey(ev.key, ev.code);
      });
    }

    inRect(p, r) {
      return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
    }

    handleClick(p) {
      if (this.screenState === 'TITLE') {
        if (this.inRect(p, this.titleRects.oldCard)) {
          this.selectMode('old');
        } else if (this.inRect(p, this.titleRects.youngCard)) {
          this.selectMode('young');
        }
        return;
      }

      if (this.screenState === 'GASTHAUS_INTRO') {
        this.beginWalkIn();
        return;
      }

      if (this.screenState === 'BATTLE') {
        for (let i = 0; i < this.actionRects.length; i++) {
          if (this.inRect(p, this.actionRects[i])) {
            this.triggerActionIndex(i);
            return;
          }
        }
        // Clicking anywhere during a pending attack in young mode triggers parry!
        if (this.mode === 'young' && this.pendingAttack) {
          this.triggerActionIndex(4);
        }
        return;
      }

      if (this.screenState === 'LEVEL_WIN' || this.screenState === 'GAME_OVER') {
        if (this.inRect(p, this.endRects.next)) {
          this.confirmEndButton();
        } else if (this.inRect(p, this.endRects.menu)) {
          A.playSfx('click');
          this.screenState = 'TITLE';
        }
      }
    }

    handleKey(key, code) {
      if (key === 'Escape') {
        A.playSfx('click');
        this.screenState = 'TITLE';
        return;
      }

      if (this.screenState === 'TITLE') {
        if (key === '1') this.selectMode('old');
        if (key === '2') this.selectMode('young');
        return;
      }

      if (this.screenState === 'GASTHAUS_INTRO') {
        if (code === 'Space' || key === 'Enter') {
          this.beginWalkIn();
        }
        return;
      }

      if (this.screenState === 'BATTLE') {
        if (['1', '2', '3', '4', '5'].includes(key)) {
          this.triggerActionIndex(parseInt(key, 10) - 1);
        } else if (code === 'Space') {
          if (this.mode === 'young') {
            this.triggerActionIndex(4); // Space = Fakten-Konter!
          } else {
            // In old mode, Space triggers Aktenkoffer when full, otherwise Runtermachen!
            if (this.tkgCharge >= 100) this.triggerActionIndex(4);
            else this.triggerActionIndex(2);
          }
        }
        return;
      }

      if (this.screenState === 'LEVEL_WIN' || this.screenState === 'GAME_OVER') {
        if (key === 'Enter' || code === 'Space') {
          this.confirmEndButton();
        }
      }
    }

    selectMode(mode) {
      A.playSfx('click');
      this.mode = mode;
      this.levelNum = 1;
      this.score = 0;
      this.enterGasthausIntro();
    }

    enterGasthausIntro() {
      this.levelCfg = C.getLevelConfig(this.levelNum);
      this.screenState = 'GASTHAUS_INTRO';
      this.walkProgress = 0;
      this.walkingIn = false;
      this.bubble = null;
      this.pendingAttack = null;
      this.activePitch = null;
      this.particles = [];
      this.floats = [];
    }

    beginWalkIn() {
      if (this.walkingIn) return;
      this.walkingIn = true;
      A.playSfx('door');
    }

    confirmEndButton() {
      A.playSfx('click');
      if (this.screenState === 'LEVEL_WIN') {
        this.levelNum += 1;
      }
      this.enterGasthausIntro();
    }

    startBattle() {
      this.screenState = 'BATTLE';
      const cfg = this.levelCfg;
      this.activity = this.mode === 'old' ? cfg.startActivityOld : cfg.startActivityYoung;
      this.motivation = this.mode === 'old' ? cfg.startMotivationOld : cfg.startMotivationYoung;
      this.energy = 85;
      this.pegel = 0;
      this.tkgCharge = 50;
      this.combo = 1;
      this.cooldowns = {};
      this.shakeTime = 0;
      this.pendingAttack = null;
      this.activePitch = null;
      this.youngStunTimer = 0;
      this.parryFeedbackTimer = 0;

      this.manfredAnim = { talking: 0, eating: 0, drinking: 0, flash: 0, telegraph: 0 };
      this.herbertAnim = { talking: 0, telegraph: 0, slam: 0, flash: 0 };
      this.stats = { schnitzel: 0, beers: 0, tkgSlams: 0, youngMoves: 0, parries: 0 };

      // Build young ops roster positioned on the right side of the Stammtisch
      this.youngOps = [];
      const positions = cfg.youngCount === 1
        ? [720]
        : cfg.youngCount === 2
          ? [645, 795]
          : [590, 725, 860];
      for (let i = 0; i < cfg.youngCount; i++) {
        this.youngOps.push({
          variant: C.YOUNG_VARIANTS[i % C.YOUNG_VARIANTS.length],
          x: positions[i],
          y: 256,
          anim: { talking: 0, flash: 0, stunned: 0, pitchProgress: 0, pitchLabel: '', motivationRatio: 1 }
        });
      }

      this.youthTimer = cfg.youngPitchInterval * 0.55;
      this.oldTimer = cfg.oldActionInterval * 0.6;
      this.herbertTimer = cfg.herbertInterval * 0.72;

      if (window.GAME_VOICES) {
        const intro = this.mode === 'old' ? C.QUOTES.manfredIntro : C.QUOTES.youngIntro;
        A.preloadVoices(intro.map(t => window.GAME_VOICES[t]).filter(Boolean));
      }
      if (this.mode === 'old') {
        this.say('manfred', 'OM Manfred', 165, 195, C.pick(C.QUOTES.manfredIntro));
      } else {
        const y0 = this.youngOps[0];
        this.say('young', y0.variant.name, y0.x, 208, C.pick(C.QUOTES.youngIntro));
      }
    }

    say(speaker, speakerName, x, y, text) {
      const voiceFile = window.GAME_VOICES && window.GAME_VOICES[text];
      const bubble = {
        speaker,
        speakerName,
        x,
        y,
        text,
        charsShown: 0,
        holdTimer: 2.3,
        blipAccum: 0,
        voiced: !!voiceFile && A.sfxEnabled && !!A.ctx
      };
      this.bubble = bubble;
      if (bubble.voiced) {
        A.playVoiceLine(voiceFile).then((dur) => {
          if (this.bubble !== bubble) return;
          if (dur == null) { bubble.voiced = false; return; }
          // keep the bubble up until the line has been spoken
          bubble.holdTimer = Math.max(bubble.holdTimer, dur - text.length / 36 + 0.6);
          const anim = speaker === 'manfred' ? this.manfredAnim
            : speaker === 'herbert' ? this.herbertAnim
            : (this.youngOps.find(o => o.variant.name === speakerName) || this.youngOps[0] || {}).anim;
          if (anim) anim.talking = Math.max(anim.talking, dur);
        });
      } else {
        A.stopVoice();
      }
      if (speaker === 'manfred') {
        this.manfredAnim.talking = Math.max(this.manfredAnim.talking, text.length * 0.03 + 0.5);
      } else if (speaker === 'herbert') {
        this.herbertAnim.talking = Math.max(this.herbertAnim.talking, text.length * 0.03 + 0.5);
      } else if (this.youngOps.length > 0) {
        const op = this.youngOps.find(o => o.variant.name === speakerName) || this.youngOps[0];
        op.anim.talking = Math.max(op.anim.talking, text.length * 0.03 + 0.5);
      }
    }

    addShake(mag, duration) {
      this.shakeMag = Math.max(this.shakeMag, mag);
      this.shakeTime = Math.max(this.shakeTime, duration);
    }

    addFloat(x, y, text, color) {
      this.floats.push({ x, y, text, color, life: 1.35, vy: -42 });
    }

    spawnParticles(kind, x, y, count) {
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * Math.random() - 0.1;
        const speed = 70 + Math.random() * 190;
        this.particles.push({
          kind,
          x,
          y,
          vx: (Math.random() - 0.5) * 260,
          vy: Math.sin(angle) * speed - 40,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10,
          life: 0.7 + Math.random() * 0.75,
          maxLife: 1.4,
          color: kind === 'crumb' ? '#e39a32' : kind === 'foam' ? '#fffdf0' : kind === 'paper' ? '#fff8e1' : '#7de894'
        });
      }
    }

    getActionState(action) {
      if (this.mode === 'old') {
        if (action.id === 'tkg') {
          const pct = Math.min(1, this.tkgCharge / 100);
          return {
            ready: pct >= 1,
            highlight: pct >= 1,
            progress: pct,
            isCharge: true,
            subText: pct >= 1 ? 'BEREIT! SLAM!' : `LÄDT ${Math.round(this.tkgCharge)}%`
          };
        }
        const ok = this.energy >= action.cost;
        return {
          ready: ok,
          highlight: false,
          progress: 1,
          isCharge: false,
          subText: action.sub
        };
      } else {
        if (action.id === 'parry') {
          const warn = !!this.pendingAttack;
          const cd = this.cooldowns.parry || 0;
          return {
            ready: cd <= 0,
            highlight: warn,
            progress: cd > 0 ? 1 - cd / action.cooldown : 1,
            isCharge: false,
            subText: warn ? 'KONTERN!!' : action.sub
          };
        }
        const cd = this.cooldowns[action.id] || 0;
        const stunned = this.youngStunTimer > 0;
        return {
          ready: cd <= 0 && !stunned,
          highlight: false,
          progress: stunned ? 0 : (cd > 0 ? 1 - cd / action.cooldown : 1),
          isCharge: false,
          subText: stunned ? 'GESCHOCKT!' : (cd > 0 ? `${cd.toFixed(1)}s` : action.sub)
        };
      }
    }

    triggerActionIndex(idx) {
      const actions = this.mode === 'old' ? C.ACTIONS_OLD : C.ACTIONS_YOUNG;
      const action = actions[idx];
      if (!action) return;
      if (this.mode === 'old') this.executeOldAction(action);
      else this.executeYoungAction(action);
    }

    executeOldAction(action) {
      const mult = 1 + this.pegel * 0.35;

      switch (action.id) {
        case 'schnitzel': {
          A.playSfx('schnitzel');
          this.energy = Math.min(100, this.energy + 32);
          this.tkgCharge = Math.min(100, this.tkgCharge + 14);
          this.manfredAnim.eating = 0.85;
          this.stats.schnitzel++;
          this.score += 15;
          if (this.activePitch) {
            this.activePitch.elapsed = Math.max(0, this.activePitch.elapsed - 0.55);
          }
          this.spawnParticles('crumb', 140, 290, 14);
          this.addFloat(160, 210, '+32 ENERGIE!', '#ffe066');
          this.say('manfred', 'OM Manfred', 165, 195, C.pick(C.QUOTES.manfredSchnitzel));
          break;
        }
        case 'beer': {
          A.playSfx('beer');
          this.energy = Math.min(100, this.energy + 12);
          this.pegel = Math.min(3, this.pegel + 1);
          this.tkgCharge = Math.min(100, this.tkgCharge + 18);
          this.manfredAnim.drinking = 0.9;
          this.stats.beers++;
          this.score += 20;
          this.spawnParticles('foam', 210, 270, 16);
          this.addFloat(175, 210, `PEGEL ${this.pegel}!`, '#f5b82e');
          this.say('manfred', 'OM Manfred', 165, 195, C.pick(C.QUOTES.manfredBeer));
          break;
        }
        case 'amateurfunker': {
          if (this.energy < action.cost) {
            this.addFloat(160, 200, 'ZU MÜDE! SCHNITZEL!', '#ff8787');
            A.playSfx('hit');
            return;
          }
          this.energy -= action.cost;
          this.tkgCharge = Math.min(100, this.tkgCharge + 22);
          let dmg = Math.round(13 * mult);
          if (this.activePitch) {
            dmg = Math.round(dmg * 1.45);
            this.addFloat(this.activePitch.op.x, 160, 'UNTERBROCHEN!', '#ffd166');
            this.activePitch.op.anim.pitchProgress = 0;
            this.activePitch = null;
            this.score += 50;
          }
          this.motivation = Math.max(0, this.motivation - dmg);
          this.activity = Math.max(0, this.activity - 5);
          this.score += 30;
          this.addShake(5, 0.22);
          A.playSfx('hit');
          this.flashYoung();
          this.addFloat(720, 200, `-${dmg} MOTIV.`, '#ff6b6b');
          this.say('manfred', 'OM Manfred', 165, 195, C.pick(C.QUOTES.manfredAmateurfunker));
          break;
        }
        case 'politics': {
          if (this.energy < action.cost) {
            this.addFloat(160, 200, 'ENERGIE FEHLT!', '#ff8787');
            A.playSfx('hit');
            return;
          }
          this.energy -= action.cost;
          this.tkgCharge = Math.min(100, this.tkgCharge + 26);
          const dmg = Math.round(21 * mult);
          const actDrop = Math.round(9 * mult);
          if (this.pegel > 0) this.pegel--;
          this.motivation = Math.max(0, this.motivation - dmg);
          this.activity = Math.max(0, this.activity - actDrop);
          if (this.activePitch) {
            this.activePitch.op.anim.pitchProgress = 0;
            this.activePitch = null;
          }
          this.score += 65;
          this.addShake(8, 0.35);
          A.playSfx('hit');
          this.flashYoung();
          this.addFloat(720, 188, `-${dmg} MOTIV. / -${actDrop} AKT.`, '#ff8787');
          this.say('manfred', 'OM Manfred', 165, 195, C.pick(C.QUOTES.manfredPolitics));
          break;
        }
        case 'tkg': {
          if (this.tkgCharge < 100) {
            this.addFloat(360, 200, 'AKTENKOFFER LÄDT NOCH!', '#ffd166');
            return;
          }
          this.tkgCharge = 0;
          this.stats.tkgSlams++;
          this.herbertAnim.slam = 1.2;
          const dmg = Math.round(32 + this.levelNum * 2);
          this.motivation = Math.max(0, this.motivation - dmg);
          this.activity = Math.max(0, this.activity - 14);
          if (this.activePitch) {
            this.activePitch.op.anim.pitchProgress = 0;
            this.activePitch = null;
          }
          for (const op of this.youngOps) {
            op.anim.stunned = 4.2;
            op.anim.flash = 0.35;
          }
          this.score += 140;
          A.playSfx('briefcaseSlam');
          this.addShake(14, 0.55);
          this.spawnParticles('paper', 360, 260, 28);
          this.addFloat(360, 170, 'TKG § 74 SLAM!!', '#ffd166');
          this.addFloat(720, 205, `-${dmg} MOTIV. + SCHOCK!`, '#ff6b6b');
          this.say('herbert', 'OM Herbert', 365, 195, C.pick(C.QUOTES.herbertSlam));
          break;
        }
      }
      this.checkWinLose();
    }

    executeYoungAction(action) {
      if (action.id === 'parry') {
        if ((this.cooldowns.parry || 0) > 0) return;
        this.cooldowns.parry = action.cooldown;
        const op = this.youngOps[0];
        if (this.pendingAttack) {
          const atk = this.pendingAttack;
          this.pendingAttack = null;
          this.manfredAnim.telegraph = 0;
          this.herbertAnim.telegraph = 0;
          this.stats.parries++;
          this.combo = Math.min(5, this.combo + 1);
          const actGain = atk.type === 'herbert' ? 12 : 8;
          this.activity = Math.min(100, this.activity + actGain);
          this.motivation = Math.min(100, this.motivation + 8);
          this.score += 90 * this.combo;
          A.playSfx('parry');
          this.spawnParticles('spark', op.x, 220, 18);
          this.addFloat(op.x, 175, 'PARIERT! +8 MOTIV.', '#7de894');
          const showCounterReaction = Math.random() < 0.35;
          if (showCounterReaction) {
            if (atk.type === 'herbert') {
              this.say('herbert', 'OM Herbert', 365, 195, C.pick(C.QUOTES.herbertParried));
            } else {
              this.say('manfred', 'OM Manfred', 165, 195, C.pick(C.QUOTES.manfredParried));
            }
          } else {
            const quote = atk.type === 'herbert'
              ? C.pick(C.QUOTES.youngParryHerbert)
              : C.pick(C.QUOTES.youngParryManfred);
            this.say('young', op.variant.name, op.x, 208, quote);
          }
          this.checkWinLose();
        } else {
          this.addFloat(op.x, 200, 'ZU FRÜH!', '#cbd5e0');
          A.playSfx('click');
        }
        return;
      }

      if (this.youngStunTimer > 0) {
        this.addFloat(700, 195, 'GESCHOCKT!', '#ffd166');
        return;
      }
      if ((this.cooldowns[action.id] || 0) > 0) return;
      this.cooldowns[action.id] = action.cooldown;
      this.stats.youngMoves++;

      const op = this.youngOps[Math.floor(Math.random() * this.youngOps.length)];
      if (action.id === 'sota') {
        this.activity = Math.min(100, this.activity + 14);
        this.score += 40;
        A.playSfx('morse');
        this.spawnParticles('spark', op.x, 230, 12);
        this.addFloat(op.x, 190, '+14 AKTIVITÄT!', '#7de894');
        this.say('young', op.variant.name, op.x, 208, C.pick(C.QUOTES.youngSota));
      } else if (action.id === 'fieldday') {
        this.activity = Math.min(100, this.activity + 22);
        this.score += 70;
        A.playSfx('morse');
        this.spawnParticles('spark', op.x, 230, 16);
        this.addFloat(op.x, 190, '+22 AKTIVITÄT!', '#7de894');
        this.say('young', op.variant.name, op.x, 208, C.pick(C.QUOTES.youngFieldDay));
      } else if (action.id === 'contest') {
        this.activity = Math.min(100, this.activity + 32);
        this.score += 110;
        A.playSfx('morse');
        this.addShake(4, 0.18);
        this.spawnParticles('spark', op.x, 220, 22);
        this.addFloat(op.x, 185, '+32 CONTEST-POWER!', '#ffe066');
        this.say('young', op.variant.name, op.x, 208, C.pick(C.QUOTES.youngContest));
      } else if (action.id === 'bastel') {
        this.activity = Math.min(100, this.activity + 10);
        this.motivation = Math.min(100, this.motivation + 20);
        this.score += 55;
        A.playSfx('buff');
        this.spawnParticles('spark', op.x, 230, 14);
        this.addFloat(op.x, 190, '+20 MOTIVATION!', '#c7a4ff');
        this.say('young', op.variant.name, op.x, 208, C.pick(C.QUOTES.youngBastel));
      }
      this.checkWinLose();
    }

    flashYoung() {
      for (const op of this.youngOps) {
        op.anim.flash = 0.25;
      }
    }

    checkWinLose() {
      if (this.screenState !== 'BATTLE') return;
      if (this.mode === 'old') {
        if (this.motivation <= 0) {
          this.motivation = 0;
          this.screenState = 'LEVEL_WIN';
          this.score += 250 * this.levelNum;
          A.playSfx('win');
        } else if (this.activity >= 100) {
          this.activity = 100;
          this.screenState = 'GAME_OVER';
          A.playSfx('lose');
        }
      } else {
        if (this.activity >= 100) {
          this.activity = 100;
          this.screenState = 'LEVEL_WIN';
          this.score += 300 * this.levelNum;
          A.playSfx('win');
        } else if (this.motivation <= 0) {
          this.motivation = 0;
          this.screenState = 'GAME_OVER';
          A.playSfx('lose');
        }
      }
    }

    updateBattle(dt) {
      const cfg = this.levelCfg;

      // Cooldowns & timers
      for (const k of Object.keys(this.cooldowns)) {
        if (this.cooldowns[k] > 0) this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
      }
      if (this.youngStunTimer > 0) this.youngStunTimer = Math.max(0, this.youngStunTimer - dt);

      // Slowly regenerate energy & TKG charge in old mode
      if (this.mode === 'old') {
        this.energy = Math.min(100, this.energy + dt * 3.8);
        this.tkgCharge = Math.min(100, this.tkgCharge + dt * 4.6);
      }

      // Update animation timers
      for (const k of ['talking', 'eating', 'drinking', 'flash', 'telegraph']) {
        if (this.manfredAnim[k] > 0) this.manfredAnim[k] = Math.max(0, this.manfredAnim[k] - dt);
      }
      for (const k of ['talking', 'telegraph', 'slam', 'flash']) {
        if (this.herbertAnim[k] > 0) this.herbertAnim[k] = Math.max(0, this.herbertAnim[k] - dt);
      }
      for (const op of this.youngOps) {
        op.anim.motivationRatio = this.motivation / 100;
        if (op.anim.talking > 0) op.anim.talking = Math.max(0, op.anim.talking - dt);
        if (op.anim.flash > 0) op.anim.flash = Math.max(0, op.anim.flash - dt);
        if (op.anim.stunned > 0) op.anim.stunned = Math.max(0, op.anim.stunned - dt);
      }

      // Typewriter speech bubble + funny "blablabla" sound!
      if (this.bubble) {
        if (this.bubble.charsShown < this.bubble.text.length) {
          const prev = Math.floor(this.bubble.charsShown);
          this.bubble.charsShown = Math.min(this.bubble.text.length, this.bubble.charsShown + dt * 36);
          const now = Math.floor(this.bubble.charsShown);
          if (now > prev) {
            const ch = this.bubble.text[now - 1];
            if (!this.bubble.voiced && ch && ch !== ' ' && ch !== '.' && ch !== ',') {
              this.bubble.blipAccum++;
              if (this.bubble.blipAccum >= 2) {
                this.bubble.blipAccum = 0;
                A.playVoiceBlip(this.bubble.speaker);
              }
            }
          }
        } else {
          this.bubble.holdTimer -= dt;
          if (this.bubble.holdTimer <= 0) {
            this.bubble = null;
          }
        }
      } else if (!this.pendingAttack) {
        this.banterTimer -= dt;
        if (this.banterTimer <= 0) {
          this.banterTimer = 6.0 + Math.random() * 3.5;
          const op = this.youngOps[0];
          if (this.youngStunTimer > 0 || (op && op.anim.stunned > 0)) {
            this.say('young', op.variant.name, op.x, 208, C.pick(C.QUOTES.youngStunned));
          } else if (this.motivation < 36) {
            if (Math.random() < 0.55) {
              this.say('manfred', 'OM Manfred', 165, 195, C.pick(C.QUOTES.manfredLowMotivation));
            } else if (op) {
              this.say('young', op.variant.name, op.x, 208, C.pick(C.QUOTES.youngLowMotivation));
            }
          } else if (this.activity > 66) {
            if (Math.random() < 0.55) {
              this.say('manfred', 'OM Manfred', 165, 195, C.pick(C.QUOTES.manfredHighActivity));
            } else if (op) {
              this.say('young', op.variant.name, op.x, 208, C.pick(C.QUOTES.youngHighActivity));
            }
          }
        }
      }

      // AI LOGIC
      if (this.mode === 'old') {
        this.updateYouthAI(dt, cfg);
      } else {
        this.updateVeteranAI(dt, cfg);
      }

      this.checkWinLose();
    }

    updateYouthAI(dt, cfg) {
      const anyStunned = this.youngOps.some(o => o.anim.stunned > 0);
      if (anyStunned) return;

      if (this.activePitch) {
        this.activePitch.elapsed += dt;
        const pct = this.activePitch.elapsed / this.activePitch.duration;
        this.activePitch.op.anim.pitchProgress = pct;
        this.activePitch.op.anim.pitchLabel = this.activePitch.label;
        if (pct >= 1) {
          // Pitch succeeded!
          const op = this.activePitch.op;
          op.anim.pitchProgress = 0;
          if (this.activePitch.kind === 'coffee') {
            this.motivation = Math.min(100, this.motivation + 14);
            this.addFloat(op.x, 190, '+14 MOTIV. (KAFFEE!)', '#c7a4ff');
            A.playSfx('buff');
          } else {
            this.activity = Math.min(100, this.activity + cfg.youngActivityGain);
            this.addFloat(op.x, 190, `+${cfg.youngActivityGain} AKTIVITÄT!`, '#7de894');
            A.playSfx('morse');
          }
          this.activePitch = null;
          this.youthTimer = cfg.youngPitchInterval * (0.85 + Math.random() * 0.35);
        }
      } else {
        this.youthTimer -= dt;
        if (this.youthTimer <= 0) {
          const op = this.youngOps[Math.floor(Math.random() * this.youngOps.length)];
          const isCoffee = this.motivation < 75 && Math.random() < cfg.youngCoffeeChance;
          const kinds = [
            { kind: 'sota', label: 'SOTA!', quotes: C.QUOTES.youngSota },
            { kind: 'fieldday', label: 'FIELD DAY!', quotes: C.QUOTES.youngFieldDay },
            { kind: 'contest', label: 'CONTEST!', quotes: C.QUOTES.youngContest }
          ];
          const chosen = isCoffee
            ? { kind: 'coffee', label: 'FUNKKURS!', quotes: C.QUOTES.youngBastel }
            : C.pick(kinds);
          this.activePitch = {
            op,
            kind: chosen.kind,
            label: chosen.label,
            elapsed: 0,
            duration: cfg.youngPitchDuration
          };
          A.playSfx('warning');
          this.say('young', op.variant.name, op.x, 208, C.pick(chosen.quotes));
        }
      }
    }

    updateVeteranAI(dt, cfg) {
      if (this.pendingAttack) {
        this.pendingAttack.timer -= dt;
        if (this.pendingAttack.type === 'manfred') {
          this.manfredAnim.telegraph = 0.2;
        } else {
          this.herbertAnim.telegraph = 0.2;
        }

        if (this.pendingAttack.timer <= 0) {
          const atk = this.pendingAttack;
          this.pendingAttack = null;
          this.combo = 1;
          this.motivation = Math.max(0, this.motivation - atk.dmg);
          this.activity = Math.max(0, this.activity - (atk.type === 'herbert' ? 10 : 5));
          this.flashYoung();

          if (atk.type === 'herbert') {
            this.herbertAnim.slam = 1.1;
            this.youngStunTimer = 2.0;
            for (const op of this.youngOps) op.anim.stunned = 2.0;
            A.playSfx('briefcaseSlam');
            this.addShake(13, 0.5);
            this.spawnParticles('paper', 360, 260, 26);
            this.addFloat(360, 170, 'TKG § 74 SLAM!!', '#ffd166');
            this.addFloat(720, 200, `-${atk.dmg} MOTIV. + SCHOCK`, '#ff6b6b');
            this.say('herbert', 'OM Herbert', 365, 195, C.pick(C.QUOTES.herbertSlam));
          } else {
            A.playSfx('hit');
            this.addShake(7, 0.28);
            this.addFloat(720, 200, `-${atk.dmg} MOTIV.`, '#ff6b6b');
            this.say('manfred', 'OM Manfred', 165, 195, atk.line);
          }
        }
        return;
      }

      this.oldTimer -= dt;
      this.herbertTimer -= dt;

      if (this.herbertTimer <= 0) {
        this.herbertTimer = cfg.herbertInterval * (0.9 + Math.random() * 0.25);
        this.pendingAttack = {
          type: 'herbert',
          timer: 1.75,
          maxTimer: 1.75,
          dmg: Math.round(24 * cfg.oldDamageMult),
          label: 'TKG-AKTENKOFFER!'
        };
        A.playSfx('warning');
        this.say('herbert', 'OM Herbert', 365, 195, C.pick(C.QUOTES.herbertTelegraph));
        return;
      }

      if (this.oldTimer <= 0) {
        this.oldTimer = cfg.oldActionInterval * (0.85 + Math.random() * 0.3);
        const roll = Math.random();
        if (roll < 0.2) {
          this.manfredAnim.eating = 0.85;
          A.playSfx('schnitzel');
          this.spawnParticles('crumb', 140, 290, 10);
          this.say('manfred', 'OM Manfred', 165, 195, C.pick(C.QUOTES.manfredSchnitzel));
        } else if (roll < 0.36) {
          this.manfredAnim.drinking = 0.85;
          A.playSfx('beer');
          this.spawnParticles('foam', 210, 270, 12);
          this.say('manfred', 'OM Manfred', 165, 195, C.pick(C.QUOTES.manfredBeer));
        } else {
          const isPolitics = Math.random() < 0.45;
          this.pendingAttack = {
            type: 'manfred',
            timer: 1.55,
            maxTimer: 1.55,
            dmg: Math.round((isPolitics ? 16 : 12) * cfg.oldDamageMult),
            line: C.pick(isPolitics ? C.QUOTES.manfredPolitics : C.QUOTES.manfredAmateurfunker)
          };
          A.playSfx('warning');
          this.say('manfred', 'OM Manfred', 165, 195, isPolitics ? 'Also pass auf, ich sag dir mal was...' : 'Ihr seid doch nur...');
        }
      }
    }

    updateEffects(dt) {
      if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += (p.kind === 'paper' ? 160 : 380) * dt;
        p.rot += p.vrot * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.floats.length - 1; i >= 0; i--) {
        const f = this.floats[i];
        f.y += f.vy * dt;
        f.vy *= 0.94;
        f.life -= dt;
        if (f.life <= 0) this.floats.splice(i, 1);
      }
    }

    render() {
      const ctx = this.ctx;
      ctx.save();

      if (this.shakeTime > 0) {
        const dx = (Math.random() - 0.5) * 2 * this.shakeMag;
        const dy = (Math.random() - 0.5) * 2 * this.shakeMag;
        ctx.translate(dx, dy);
      }

      if (this.screenState === 'TITLE') {
        S.drawTitleScreen(ctx, LOGICAL_W, LOGICAL_H, this.time, this.hoveredTitleCard, this.titleRects);
      } else if (this.screenState === 'GASTHAUS_INTRO') {
        S.drawGasthausExterior(ctx, LOGICAL_W, LOGICAL_H, this.levelCfg, this.mode, this.time, this.walkProgress);
      } else {
        S.drawWirtshausInterior(ctx, LOGICAL_W, LOGICAL_H, this.time);

        // Old Ham Duo (Left side of Stammtisch)
        S.drawManfred(ctx, 162, 248, this.manfredAnim, this.time, 1.0);
        S.drawHerbert(ctx, 362, 248, this.herbertAnim, this.time, 0.96);

        // Young Funkamateur (Right side of Stammtisch)
        for (const op of this.youngOps) {
          S.drawYoungOp(ctx, op.x, op.y, op.variant, op.anim, this.time, 1.0);
        }

        // Particles (flying § law papers, Schnitzel crumbs, beer foam, CW sparks)
        for (const p of this.particles) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          if (p.kind === 'paper') {
            ctx.fillStyle = '#fff9e6';
            ctx.fillRect(-10, -13, 20, 26);
            ctx.strokeStyle = '#5c4b3b';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(-10, -13, 20, 26);
            ctx.fillStyle = '#c92a2a';
            ctx.font = `bold 11px ${S.FONT}`;
            ctx.textAlign = 'center';
            ctx.fillText('§', 0, 4);
          } else {
            ctx.fillStyle = p.color;
            ctx.fillRect(-4, -4, 8, 8);
          }
          ctx.restore();
        }

        // Active speech bubble
        S.drawSpeechBubble(ctx, this.bubble);

        // Floating combat numbers
        for (const f of this.floats) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
          ctx.font = `bold 11px ${S.FONT}`;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#140c06';
          ctx.fillText(f.text, f.x + 2, f.y + 2);
          ctx.fillStyle = f.color;
          ctx.fillText(f.text, f.x, f.y);
          ctx.restore();
        }

        // HUD & bottom Action Bar
        const actions = this.mode === 'old' ? C.ACTIONS_OLD : C.ACTIONS_YOUNG;
        S.drawHud(ctx, {
          activity: this.activity,
          motivation: this.motivation,
          energy: this.energy,
          pegel: this.pegel,
          combo: this.combo,
          mode: this.mode,
          levelCfg: this.levelCfg,
          score: this.score,
          parryWindow: !!this.pendingAttack
        });
        S.drawActionBar(ctx, actions, this.actionRects, this, this.time);

        if (this.screenState === 'LEVEL_WIN' || this.screenState === 'GAME_OVER') {
          S.drawEndOverlay(
            ctx,
            LOGICAL_W,
            LOGICAL_H,
            this.screenState === 'LEVEL_WIN',
            this.levelCfg,
            this.mode,
            this.score,
            this.stats,
            this.endRects.next,
            this.endRects.menu,
            this.time
          );
        }
      }

      ctx.restore();
    }

    startLoop() {
      this.lastFrame = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastFrame) / 1000));
        this.lastFrame = now;
        this.time += dt;

        if (this.screenState === 'GASTHAUS_INTRO' && this.walkingIn) {
          this.walkProgress = Math.min(1, this.walkProgress + dt * 1.15);
          if (this.walkProgress >= 1) {
            this.startBattle();
          }
        } else if (this.screenState === 'BATTLE') {
          this.updateBattle(dt);
        }
        this.updateEffects(dt);
        this.syncMobileControls();
        this.render();

        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    window.schnitzelGame = new Game(canvas);
  });
})();
