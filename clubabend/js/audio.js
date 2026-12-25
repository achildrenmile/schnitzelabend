(function () {
  class RetroAudio {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.noiseBuffer = null;
      this.sfxEnabled = true;
      this.musicEnabled = true;
      this.musicTimer = null;
      this.musicStep = 0;
      this.musicRunning = false;
      this.voiceGain = null;
      this.voiceCache = new Map();
      this.voiceSrc = null;
      this.voiceToken = 0;
    }

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.65;
        this.masterGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxEnabled ? 0.85 : 0;
        this.sfxGain.connect(this.masterGain);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicEnabled ? 0.16 : 0;
        this.musicGain.connect(this.masterGain);

        // Recorded voice lines run through the SFX bus, so "TON: AUS" mutes them too
        this.voiceGain = this.ctx.createGain();
        this.voiceGain.gain.value = 1.15;
        this.voiceGain.connect(this.sfxGain);

        this.noiseBuffer = this.createNoiseBuffer(1.0);
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.musicEnabled && !this.musicRunning) {
        this.startMusic();
      }
    }

    createNoiseBuffer(seconds) {
      const rate = this.ctx.sampleRate;
      const len = Math.floor(rate * seconds);
      const buffer = this.ctx.createBuffer(1, len, rate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    setSfxEnabled(on) {
      this.sfxEnabled = !!on;
      if (this.sfxGain && this.ctx) {
        this.sfxGain.gain.setValueAtTime(this.sfxEnabled ? 0.85 : 0, this.ctx.currentTime);
      }
      if (!this.sfxEnabled) this.stopVoice();
    }

    // ---- Recorded voice lines (MP3 per line, see tools/voice-lines.json) ----
    loadVoice(url) {
      if (!this.ctx) return Promise.resolve(null);
      let p = this.voiceCache.get(url);
      if (!p) {
        p = fetch(url)
          .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
          .then((buf) => new Promise((res, rej) => this.ctx.decodeAudioData(buf, res, rej)))
          .catch(() => { this.voiceCache.delete(url); return null; });
        this.voiceCache.set(url, p);
      }
      return p;
    }

    preloadVoices(urls) {
      let i = 0;
      const next = () => { if (i < urls.length) this.loadVoice(urls[i++]).then(next); };
      next(); next();
    }

    duckMusic(on) {
      if (!this.ctx || !this.musicGain || !this.musicEnabled) return;
      this.musicGain.gain.setTargetAtTime(on ? 0.05 : 0.16, this.ctx.currentTime, 0.08);
    }

    stopVoice() {
      this.voiceToken++;
      if (this.voiceSrc) {
        try { this.voiceSrc.stop(); } catch (e) { /* already stopped */ }
        this.voiceSrc = null;
        this.duckMusic(false);
      }
    }

    // Resolves to the line's duration in seconds, or null if it could not be played
    playVoiceLine(url) {
      this.stopVoice();
      if (!this.ctx || !this.sfxEnabled) return Promise.resolve(null);
      const token = this.voiceToken;
      return this.loadVoice(url).then((buf) => {
        if (!buf || token !== this.voiceToken || !this.sfxEnabled) return null;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.voiceGain);
        src.onended = () => {
          if (this.voiceSrc === src) { this.voiceSrc = null; this.duckMusic(false); }
        };
        this.duckMusic(true);
        src.start();
        this.voiceSrc = src;
        return buf.duration;
      });
    }

    setMusicEnabled(on) {
      this.musicEnabled = !!on;
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setValueAtTime(this.musicEnabled ? 0.16 : 0, this.ctx.currentTime);
      }
      if (this.musicEnabled && this.ctx && !this.musicRunning) {
        this.startMusic();
      } else if (!this.musicEnabled && this.musicRunning) {
        this.stopMusic();
      }
    }

    tone(freq, start, duration, type, volume, endFreq, dest) {
      if (!this.ctx) return;
      const out = dest || this.sfxGain;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq && endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, start + duration);
      }
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume, start + Math.min(0.01, duration * 0.2));
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + duration + 0.01);
    }

    noise(start, duration, filterFreq, filterType, q, volume, dest) {
      if (!this.ctx || !this.noiseBuffer) return;
      const out = dest || this.sfxGain;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType || 'bandpass';
      filter.frequency.setValueAtTime(filterFreq || 1200, start);
      filter.Q.setValueAtTime(q || 1.2, start);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      src.start(start, Math.random() * 0.5, duration + 0.02);
    }

    // Funny Animal-Crossing / Undertale-style "blablabla" speech blips
    playVoiceBlip(speaker) {
      if (!this.ctx || !this.sfxEnabled || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      if (speaker === 'manfred') {
        // Low, gruff, shaky Stammtisch grumble (wobbles pitch like his trembling head!)
        const base = 112 + Math.random() * 48;
        const osc = this.ctx.createOscillator();
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(base, t);
        osc.frequency.exponentialRampToValueAtTime(base * (0.85 + Math.random() * 0.35), t + 0.068);
        lfo.frequency.value = 34;
        lfoGain.gain.value = 14;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.072);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        lfo.start(t);
        osc.stop(t + 0.08);
        lfo.stop(t + 0.08);
      } else if (speaker === 'herbert') {
        // Nasal, pedantic lawyerly mid-pitch
        const base = 225 + Math.random() * 72;
        this.tone(base, t, 0.055, 'triangle', 0.14, base * 1.12);
        this.tone(base * 2, t, 0.032, 'square', 0.03, base * 1.9);
      } else {
        // Energetic bright young ham chatter
        const base = 350 + Math.random() * 120;
        this.tone(base, t, 0.048, 'square', 0.065, base * (0.95 + Math.random() * 0.25));
      }
    }

    playSfx(name) {
      if (!this.ctx || !this.sfxEnabled || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;

      switch (name) {
        case 'click':
          this.tone(520, t, 0.045, 'square', 0.09, 760);
          break;

        case 'schnitzel':
          // Crispy pan-fried Schnitzel crunch!
          this.noise(t, 0.07, 2400, 'bandpass', 1.4, 0.22);
          this.noise(t + 0.085, 0.08, 1900, 'bandpass', 1.1, 0.25);
          this.noise(t + 0.18, 0.09, 2800, 'bandpass', 1.6, 0.2);
          this.tone(180, t + 0.29, 0.09, 'triangle', 0.15, 290);
          break;

        case 'beer':
          // Glass clink + bubbly glug-glug!
          this.tone(1850, t, 0.14, 'sine', 0.14, 1790);
          this.tone(2420, t, 0.1, 'triangle', 0.07, 2360);
          this.tone(210, t + 0.09, 0.09, 'sine', 0.18, 390);
          this.tone(240, t + 0.2, 0.09, 'sine', 0.18, 440);
          this.tone(275, t + 0.31, 0.11, 'sine', 0.16, 510);
          break;

        case 'briefcaseSlam':
          // Heavy leather briefcase thud + flying § papers + ominous TKG chord
          this.tone(150, t, 0.24, 'sine', 0.45, 36);
          this.tone(95, t, 0.16, 'sawtooth', 0.2, 32);
          this.noise(t, 0.16, 360, 'lowpass', 0.8, 0.38);
          this.noise(t + 0.06, 0.28, 3200, 'highpass', 0.6, 0.16);
          // Minor dramatic law sting
          this.tone(220, t + 0.12, 0.34, 'square', 0.07, 215);
          this.tone(261.63, t + 0.12, 0.34, 'square', 0.06, 255);
          this.tone(311.13, t + 0.12, 0.34, 'sawtooth', 0.06, 304);
          break;

        case 'morse': {
          // Authentic CW Morse "CQ" (-.-. --.-) at 720 Hz
          const dot = 0.048;
          const dash = dot * 3;
          const seq = [dash, dot, dash, dot, 0, dash, dash, dot, dash];
          let cur = t;
          for (const d of seq) {
            if (d === 0) {
              cur += dot * 2.5;
            } else {
              this.tone(720, cur, d, 'sine', 0.14, 720);
              cur += d + dot * 0.9;
            }
          }
          break;
        }

        case 'parry':
          // Crisp ascending 8-bit counter/parry arpeggio!
          this.tone(523.25, t, 0.07, 'square', 0.14);
          this.tone(659.25, t + 0.06, 0.07, 'square', 0.14);
          this.tone(783.99, t + 0.12, 0.08, 'square', 0.14);
          this.tone(1046.5, t + 0.18, 0.2, 'square', 0.16);
          this.noise(t, 0.05, 4200, 'highpass', 1.0, 0.12);
          break;

        case 'hit':
          // Retro downward buzz
          this.tone(260, t, 0.14, 'sawtooth', 0.18, 82);
          this.noise(t, 0.08, 700, 'bandpass', 1.2, 0.16);
          break;

        case 'warning':
          // Two-tone urgent telegraph alert
          this.tone(660, t, 0.08, 'square', 0.12);
          this.tone(880, t + 0.09, 0.12, 'square', 0.14);
          this.tone(660, t + 0.22, 0.08, 'square', 0.12);
          this.tone(990, t + 0.31, 0.15, 'square', 0.14);
          break;

        case 'door':
          // Tavern bell + wooden door creak
          this.tone(1280, t, 0.22, 'triangle', 0.14, 1260);
          this.tone(1610, t + 0.08, 0.28, 'sine', 0.12, 1590);
          this.tone(190, t + 0.12, 0.24, 'sawtooth', 0.05, 118);
          break;

        case 'buff':
          this.tone(330, t, 0.07, 'triangle', 0.14);
          this.tone(440, t + 0.07, 0.07, 'triangle', 0.14);
          this.tone(554.37, t + 0.14, 0.14, 'triangle', 0.15);
          break;

        case 'win': {
          const notes = [523.25, 659.25, 783.99, 659.25, 1046.5];
          const lens = [0.1, 0.1, 0.12, 0.1, 0.38];
          let cur = t;
          for (let i = 0; i < notes.length; i++) {
            this.tone(notes[i], cur, lens[i], 'square', 0.13);
            this.tone(notes[i] / 2, cur, lens[i], 'triangle', 0.12);
            cur += lens[i] + 0.02;
          }
          break;
        }

        case 'lose': {
          const notes = [392.0, 369.99, 349.23, 311.13];
          const lens = [0.18, 0.18, 0.2, 0.42];
          let cur = t;
          for (let i = 0; i < notes.length; i++) {
            this.tone(notes[i], cur, lens[i], 'sawtooth', 0.11, notes[i] * (i === 3 ? 0.9 : 1));
            cur += lens[i] + 0.03;
          }
          break;
        }
      }
    }

    // Playful 8-bit Wirtshaus-Polka loop
    startMusic() {
      if (this.musicRunning) return;
      this.musicRunning = true;
      this.musicStep = 0;

      // 16-step quirky tavern polka in C major
      const melody = [
        523.25, 0, 659.25, 587.33, 523.25, 0, 392.0, 0,
        440.0, 0, 523.25, 440.0, 392.0, 0, 0, 0,
        349.23, 0, 440.0, 392.0, 349.23, 0, 329.63, 0,
        293.66, 0, 392.0, 493.88, 523.25, 0, 392.0, 0
      ];
      const bass = [
        130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
        174.61, 0, 130.81, 0, 130.81, 0, 196.0, 0,
        174.61, 0, 130.81, 0, 174.61, 0, 130.81, 0,
        196.0, 0, 146.83, 0, 130.81, 0, 196.0, 0
      ];

      this.musicTimer = window.setInterval(() => {
        if (!this.ctx || !this.musicEnabled || this.ctx.state !== 'running') return;
        const idx = this.musicStep % melody.length;
        const t = this.ctx.currentTime + 0.02;
        const m = melody[idx];
        const b = bass[idx];
        if (m > 0) {
          this.tone(m, t, 0.14, 'square', 0.065, m, this.musicGain);
        }
        if (b > 0) {
          this.tone(b, t, 0.16, 'triangle', 0.18, b, this.musicGain);
        } else if (idx % 2 === 1) {
          // Oom-pah offbeat chord tap
          this.noise(t, 0.03, 1800, 'highpass', 1.2, 0.04, this.musicGain);
        }
        this.musicStep++;
      }, 175);
    }

    stopMusic() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      this.musicRunning = false;
    }
  }

  window.RetroAudio = new RetroAudio();
})();
