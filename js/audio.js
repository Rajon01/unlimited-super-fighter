/* =========================================================
   UNLIMITED SUPER FIGHTER - Sample-Backed Fighting Audio Engine
   Auto-discovers & decodes .wav combat clips from sounds/ via
   Web Audio API, layers pitch/volume randomization (~0.94..1.06)
   and overlapping BufferSource voices, cleanly handles missing
   slots without gunshots or toy synths, and keeps independent
   Music / SFX Mute controls + first-gesture AudioContext unlock.
   ========================================================= */

(function () {
  const DEFAULT_SOUND_FILES = [
    '799658__katzuyitsu__light-punch.wav',
    '573377__johnloser__cyber-punch-02.wav',
    '520628__thecoolmanarm2__kick.wav',
    '353397__techgeekmusic__kick-heavy-electro.wav',
    '442903__qubodup__slash.wav',
    '844258__foxfire__sword-tap.wav',
    '464499__elynch0901__punchkick-being-blocked-2.wav'
  ];

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.sfxEnabled = true;
      this.musicEnabled = true;
      this.musicDucked = false;
      this.masterGain = null;
      this.sfxGain = null;
      this.musicGain = null;
      this.airNoiseBuffer = null;
      this.warmNoiseBuffer = null;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.bgmActive = false;

      this.discoveredFiles = [];
      this.rawAudioBuffers = new Map();
      this.decodedBuffers = new Map();
      this.decodingFiles = new Set();
      this.pools = {
        punchLight: [],
        punchCombo: [],
        punchHeavy: [],
        kickLight: [],
        kickHeavy: [],
        slash: [],
        swordTap: [],
        block: [],
        knockdown: [],
        ultimate: [],
        hurt: []
      };

      this.lastSfxName = null;
      this.lastWavFile = null;
      this.sfxCount = 0;

      this._attachUnlockListeners();
      this._discoverAndPreloadSounds();
    }

    get enabled() {
      return this.sfxEnabled;
    }

    set enabled(val) {
      this.setSFXEnabled(!!val);
    }

    _attachUnlockListeners() {
      const unlockHandler = () => {
        this.unlock();
      };
      window.addEventListener('pointerdown', unlockHandler, { capture: true, passive: true });
      window.addEventListener('touchstart', unlockHandler, { capture: true, passive: true });
      window.addEventListener('keydown', unlockHandler, { capture: true, passive: true });
    }

    _classifySoundFile(filename) {
      const lower = filename.toLowerCase();
      if (lower.includes('being-blocked') || lower.includes('block') || lower.includes('guard')) {
        this.pools.block.push(filename);
      } else if (lower.includes('light-punch') || lower.includes('jab')) {
        this.pools.punchLight.push(filename);
      } else if (lower.includes('cyber-punch') || lower.includes('combo-punch') || lower.includes('mid-punch')) {
        this.pools.punchCombo.push(filename);
      } else if (lower.includes('big-punch') || lower.includes('heavy-punch') || lower.includes('punch')) {
        this.pools.punchHeavy.push(filename);
      } else if (lower.includes('kick-heavy') || lower.includes('heavy-kick')) {
        this.pools.kickHeavy.push(filename);
      } else if (lower.includes('kick')) {
        this.pools.kickLight.push(filename);
      } else if (lower.includes('sword-tap') || lower.includes('parry') || lower.includes('clang')) {
        this.pools.swordTap.push(filename);
      } else if (lower.includes('slash') || lower.includes('sword') || lower.includes('blade')) {
        this.pools.slash.push(filename);
      } else if (lower.includes('knockdown') || lower.includes('fall') || lower.includes('thud')) {
        this.pools.knockdown.push(filename);
      } else if (lower.includes('ult') || lower.includes('finisher') || lower.includes('super')) {
        this.pools.ultimate.push(filename);
      } else if (lower.includes('hurt') || lower.includes('grunt') || lower.includes('groan')) {
        this.pools.hurt.push(filename);
      }
    }

    async _discoverAndPreloadSounds() {
      const foundSet = new Set();
      try {
        const resp = await fetch('sounds/', { cache: 'no-store' });
        if (resp.ok) {
          const text = await resp.text();
          // Support directory HTML <a href="..."> or JSON array listing
          if (text.trim().startsWith('[')) {
            const arr = JSON.parse(text);
            for (const entry of arr) {
              const name = String(entry).split('/').pop();
              if (/\.wav$/i.test(name)) foundSet.add(decodeURIComponent(name));
            }
          } else {
            const hrefRegex = /href=["']([^"']+\.wav)["']/gi;
            let match;
            while ((match = hrefRegex.exec(text)) !== null) {
              const rawName = match[1].split('/').pop().split('?')[0];
              if (rawName) foundSet.add(decodeURIComponent(rawName));
            }
          }
        }
      } catch (_) {
        // Static hosts without directory index fall back cleanly to DEFAULT_SOUND_FILES
      }

      if (foundSet.size === 0) {
        for (const fallbackName of DEFAULT_SOUND_FILES) {
          foundSet.add(fallbackName);
        }
      }

      this.discoveredFiles = Array.from(foundSet);
      for (const fname of this.discoveredFiles) {
        this._classifySoundFile(fname);
      }

      await Promise.all(this.discoveredFiles.map((fname) => this._fetchSoundBuffer(fname)));
    }

    async _fetchSoundBuffer(filename) {
      if (this.rawAudioBuffers.has(filename)) return;
      const url = `sounds/${encodeURIComponent(filename)}`;
      try {
        const resp = await fetch(url);
        if (!resp.ok) return;
        const arrayBuf = await resp.arrayBuffer();
        this.rawAudioBuffers.set(filename, arrayBuf);
        if (this.ctx) {
          this._decodeSoundBuffer(filename, arrayBuf);
        }
      } catch (err) {
        console.warn('Could not load sound clip:', url, err);
      }
    }

    async _decodeSoundBuffer(filename, arrayBuf) {
      if (!this.ctx || this.decodedBuffers.has(filename) || this.decodingFiles.has(filename)) return;
      this.decodingFiles.add(filename);
      try {
        const decoded = await this.ctx.decodeAudioData(arrayBuf.slice(0));
        this.decodedBuffers.set(filename, decoded);
      } catch (err) {
        console.warn('Could not decode WAV clip:', filename, err);
      } finally {
        this.decodingFiles.delete(filename);
      }
    }

    _decodeAllPending() {
      if (!this.ctx) return;
      for (const [fname, arrayBuf] of this.rawAudioBuffers.entries()) {
        if (!this.decodedBuffers.has(fname)) {
          this._decodeSoundBuffer(fname, arrayBuf);
        }
      }
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this._decodeAllPending();
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.8;
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.9 : 0;
      this.sfxGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this._targetMusicGain();
      this.musicGain.connect(this.masterGain);

      this.airNoiseBuffer = this._createShapedNoiseBuffer(1.4, 0.35);
      this.warmNoiseBuffer = this._createShapedNoiseBuffer(1.4, 0.88);
      this._decodeAllPending();

      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    unlock() {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        return this.ctx.resume().catch(() => {});
      }
      return Promise.resolve();
    }

    _targetMusicGain() {
      if (!this.musicEnabled) return 0;
      return this.musicDucked ? 0.07 : 0.22;
    }

    _syncBusGains() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.sfxGain) {
        this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 0.9 : 0, now, 0.02);
      }
      if (this.musicGain) {
        this.musicGain.gain.setTargetAtTime(this._targetMusicGain(), now, 0.04);
      }
    }

    _createShapedNoiseBuffer(seconds, smoothing = 0.85) {
      const rate = this.ctx.sampleRate;
      const len = Math.floor(rate * seconds);
      const buf = this.ctx.createBuffer(1, len, rate);
      const data = buf.getChannelData(0);
      let prev = 0;
      const mix = 1 - smoothing;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        prev = prev * smoothing + white * mix;
        data[i] = Math.max(-1, Math.min(1, prev * (1 + smoothing * 1.4)));
      }
      return buf;
    }

    setSFXEnabled(val) {
      this.sfxEnabled = !!val;
      this.init();
      this._syncBusGains();
      return this.sfxEnabled;
    }

    setMusicEnabled(val) {
      this.musicEnabled = !!val;
      this.init();
      this._syncBusGains();
      return this.musicEnabled;
    }

    setMusicDucked(ducked) {
      this.musicDucked = !!ducked;
      this._syncBusGains();
    }

    toggle() {
      return this.toggleSFX();
    }

    toggleSFX() {
      return this.setSFXEnabled(!this.sfxEnabled);
    }

    toggleMusic() {
      return this.setMusicEnabled(!this.musicEnabled);
    }

    _recordSfx(name) {
      this.lastSfxName = name;
      this.sfxCount++;
    }

    _pickDecodedFromPools(poolOrder) {
      for (const poolKey of poolOrder) {
        const list = this.pools[poolKey];
        if (!list || !list.length) continue;
        const idx = Math.floor(Math.random() * list.length);
        const fname = list[idx];
        const decoded = this.decodedBuffers.get(fname);
        if (decoded) return { fname, buffer: decoded };
      }
      return null;
    }

    // Plays an overlapping .wav AudioBufferSourceNode with subtle pitch/gain variation (0.94..1.06)
    _playSample(poolOrder, opts = {}) {
      if (!this.sfxEnabled) return false;
      this.init();
      if (!this.ctx) return false;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      const picked = this._pickDecodedFromPools(Array.isArray(poolOrder) ? poolOrder : [poolOrder]);
      if (!picked) return false;

      const t = this.ctx.currentTime + (opts.delay || 0);
      const src = this.ctx.createBufferSource();
      src.buffer = picked.buffer;

      const jitterPitch = opts.noJitter ? 1 : (0.94 + Math.random() * 0.12);
      const jitterGain = opts.noJitter ? 1 : (0.94 + Math.random() * 0.12);
      src.playbackRate.setValueAtTime((opts.rate || 1.0) * jitterPitch, t);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime((opts.gain !== undefined ? opts.gain : 0.85) * jitterGain, t);

      if (opts.filterFreq) {
        const filter = this.ctx.createBiquadFilter();
        filter.type = opts.filterType || 'lowpass';
        filter.frequency.setValueAtTime(opts.filterFreq, t);
        if (opts.filterQ) filter.Q.value = opts.filterQ;
        src.connect(filter);
        filter.connect(g);
      } else {
        src.connect(g);
      }

      g.connect(this.sfxGain || this.masterGain);
      const offset = opts.offset || 0;
      if (opts.duration) {
        src.start(t, offset, opts.duration);
      } else {
        src.start(t, offset);
      }

      this.lastWavFile = picked.fname;
      return true;
    }

    _playBodyOsc(freqStart, freqEnd, duration, type = 'sine', gainVal = 0.25, delay = 0, attack = 0.006, busName = 'sfx') {
      const enabled = busName === 'music' ? this.musicEnabled : this.sfxEnabled;
      if (!enabled) return;
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freqStart), t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + duration);

      const att = Math.min(attack, duration * 0.3);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gainVal, t + att);
      g.gain.exponentialRampToValueAtTime(0.0008, t + duration);

      osc.connect(g);
      g.connect((busName === 'music' ? this.musicGain : this.sfxGain) || this.masterGain);
      osc.start(t);
      osc.stop(t + duration + 0.025);
    }

    _playAirNoise(duration, filterStart, filterEnd, filterType = 'bandpass', gainVal = 0.2, delay = 0, q = 1.2, attack = 0.015, warm = false, busName = 'sfx') {
      const enabled = busName === 'music' ? this.musicEnabled : this.sfxEnabled;
      if (!enabled) return;
      this.init();
      const buf = warm ? this.warmNoiseBuffer : this.airNoiseBuffer;
      if (!this.ctx || !buf) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      const t = this.ctx.currentTime + delay;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.Q.value = q;
      filter.frequency.setValueAtTime(Math.max(40, filterStart), t);
      if (filterEnd && filterEnd !== filterStart) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, filterEnd), t + duration);
      }

      const g = this.ctx.createGain();
      const att = Math.min(attack, duration * 0.35);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gainVal, t + att);
      g.gain.exponentialRampToValueAtTime(0.0008, t + duration);

      src.connect(filter);
      filter.connect(g);
      g.connect((busName === 'music' ? this.musicGain : this.sfxGain) || this.masterGain);
      src.start(t);
      src.stop(t + duration + 0.025);
    }

    // =========================================================
    // MENU & NAVIGATION CUES
    // =========================================================
    playMenuMove() {
      this._recordSfx('menuMove');
      if (!this._playSample(['swordTap', 'punchLight'], { rate: 1.28, gain: 0.14, filterFreq: 900, filterType: 'lowpass' })) {
        this._playAirNoise(0.036, 560, 320, 'lowpass', 0.1, 0, 0.8, 0.004, true);
      }
    }

    playMenuSelect() {
      this._recordSfx('menuSelect');
      if (!this._playSample(['punchLight', 'swordTap'], { rate: 0.96, gain: 0.28, filterFreq: 1400, filterType: 'lowpass' })) {
        this._playBodyOsc(155, 82, 0.09, 'sine', 0.2, 0, 0.005);
      }
    }

    // =========================================================
    // MOVEMENT & SWING WHOOSHES
    // =========================================================
    playJump() {
      this._recordSfx('jump');
      this._playAirNoise(0.15, 250, 620, 'bandpass', 0.18, 0, 1.1, 0.02, false);
    }

    playDash() {
      this._recordSfx('dash');
      this._playSample(['slash'], { rate: 0.68, gain: 0.24, filterFreq: 750, filterType: 'lowpass' });
      this._playAirNoise(0.16, 540, 220, 'bandpass', 0.22, 0, 1.0, 0.015, true);
    }

    playWhoosh(pitch = 1) {
      this._recordSfx('whoosh');
      this._playAirNoise(0.13, 520 * pitch, 240 * pitch, 'bandpass', 0.18, 0, 1.1, 0.016, false);
    }

    // =========================================================
    // PUNCH, KICK & SWORD SWINGS
    // =========================================================
    playPunchSwing(comboStep = 1) {
      this._recordSfx(`punchSwing${comboStep}`);
      if (comboStep >= 3) {
        // Heavy punch launch uses filtered big-whoosh lead-in or fast slash whoosh
        this._playSample(['slash'], { rate: 0.88, gain: 0.26, filterFreq: 950, filterType: 'lowpass' });
      }
      const p = comboStep === 3 ? 1.12 : (comboStep === 2 ? 1.05 : 0.98);
      this._playAirNoise(0.09, 680 * p, 300 * p, 'bandpass', 0.18, 0, 1.3, 0.014, false);
    }

    playKickSwing(moveName = 'kick') {
      this._recordSfx(`kickSwing_${moveName}`);
      this._playSample(['slash'], { rate: 0.84, gain: 0.22, filterFreq: 760, filterType: 'lowpass' });
      this._playAirNoise(0.14, 460, 210, 'bandpass', 0.16, 0, 1.1, 0.015, true);
    }

    playSwordSwing(heavy = false) {
      this._recordSfx(heavy ? 'swordSwingHeavy' : 'swordSwing');
      if (!this._playSample(['slash'], { rate: heavy ? 0.92 : 1.02, gain: 0.58 })) {
        this._playAirNoise(0.16, 980, 360, 'bandpass', 0.2, 0, 1.3, 0.015, false);
      }
    }

    // =========================================================
    // .WAV COMBAT IMPACTS, SWORD CLASHES, BLOCK & FLOOR KNOCKDOWNS
    // =========================================================
    playPunchHit(comboStep = 1) {
      this._recordSfx(`punchHit${comboStep}`);
      if (comboStep >= 3) {
        this._playSample(['punchHeavy', 'punchCombo', 'punchLight'], { rate: 1.0, gain: 0.8 });
      } else if (comboStep === 2) {
        this._playSample(['punchCombo', 'punchHeavy', 'punchLight'], { rate: 1.0, gain: 0.78 });
      } else {
        this._playSample(['punchLight', 'punchCombo', 'punchHeavy'], { rate: 1.0, gain: 0.76 });
      }
    }

    playKickHit(heavy = false) {
      this._recordSfx(heavy ? 'kickHitHeavy' : 'kickHit');
      this._playSample(['kickLight', 'punchCombo'], { rate: heavy ? 0.94 : 1.0, gain: 0.78 });
    }

    playSwordHit(isSmash = false) {
      this._recordSfx(isSmash ? 'swordHitSmash' : 'swordHit');
      this._playSample(['swordTap', 'slash'], { rate: isSmash ? 0.94 : 1.02, gain: 0.66 });
      this._playSample(['punchLight', 'slash'], { rate: 0.94, gain: 0.38 });
    }

    playHit(heavy = false) {
      if (heavy) {
        this.playKickHit(true);
      } else {
        this.playPunchHit(1);
      }
    }

    playBlock(withShield = false) {
      this._recordSfx(withShield ? 'blockShield' : 'block');
      this._playSample(['block', 'punchLight'], { rate: withShield ? 0.92 : 1.0, gain: 0.92 });
      if (withShield) {
        this._playSample(['swordTap'], { rate: 0.82, gain: 0.46 });
      }
    }

    playFloorThud() {
      this._recordSfx('floorThud');
      // Self-handled knockdown floor impact using filtered heavy kick/punch + low sub weight
      this._playSample(['knockdown', 'kickHeavy', 'punchHeavy'], {
        rate: 0.62,
        gain: 0.82,
        filterFreq: 320,
        filterType: 'lowpass'
      });
      this._playBodyOsc(82, 28, 0.26, 'sine', 0.44, 0, 0.008);
    }

    playHurt(heavy = false, isKnockdown = false, charId = 'rajon') {
      this._recordSfx(isKnockdown ? 'hurtKnockdown' : (heavy ? 'hurtHeavy' : 'hurt'));
      // Delayed floor thud strictly on Knocked Down / KO (no extra boom on normal kicks)
      if (isKnockdown) {
        this._playSample(['knockdown', 'kickLight', 'punchHeavy'], {
          rate: 0.68,
          gain: 0.62,
          delay: 0.15,
          filterFreq: 300,
          filterType: 'lowpass'
        });
        this._playBodyOsc(80, 28, 0.22, 'sine', 0.3, 0.15, 0.008);
      }
    }

    // =========================================================
    // SPECIAL BLAST & 100% SUPER METER ULTIMATE (SPACE)
    // =========================================================
    playRepulsorFire() {
      this._recordSfx('specialFire');
      this._playSample(['slash'], { rate: 1.18, gain: 0.42, filterFreq: 1400, filterType: 'lowpass' });
      this._playAirNoise(0.18, 380, 880, 'bandpass', 0.24, 0, 1.2, 0.016, false);
      this._playBodyOsc(140, 64, 0.14, 'sine', 0.26, 0, 0.008);
    }

    playRepulsorHit() {
      this._recordSfx('specialHit');
      this._playSample(['punchCombo', 'punchHeavy'], { rate: 0.86, gain: 0.88 });
      this._playBodyOsc(125, 42, 0.2, 'sine', 0.34, 0, 0.006);
    }

    playUltCharge() {
      this._recordSfx('ultCharge');
      if (!this.sfxEnabled) return;
      // Rising low-frequency power swell + sweeping blade/wind surge (never laser)
      this._playBodyOsc(48, 165, 0.3, 'sine', 0.42, 0, 0.04);
      this._playAirNoise(0.28, 190, 920, 'bandpass', 0.28, 0, 1.2, 0.04, true);
      this._playSample(['slash'], { rate: 0.66, gain: 0.46, filterFreq: 900, filterType: 'lowpass' });
    }

    playUltHit(step = 1, style = 'rajon') {
      this._recordSfx(`ultHit_${style}_${step}`);
      if (style === 'shadow' || style === 'vanguard') {
        this._playSample(['swordTap', 'slash'], { rate: 0.94 + step * 0.06, gain: 0.82 });
        this._playSample(['punchCombo', 'punchHeavy'], { rate: 0.92, gain: 0.72 });
      } else if (style === 'valkyrie') {
        if (step >= 2) {
          this._playSample(['kickHeavy', 'kickLight'], { rate: 1.02, gain: 0.9 });
        } else {
          this._playSample(['punchCombo', 'punchLight'], { rate: 1.05, gain: 0.86 });
        }
      } else if (style === 'rajon' || style === 'sabil') {
        this._playSample(step >= 2 ? ['kickHeavy', 'punchHeavy'] : ['punchCombo', 'punchLight'], { rate: style === 'sabil' ? 1.08 : 1.02, gain: 0.9 });
      } else {
        this._playSample(step >= 2 ? ['punchHeavy', 'punchCombo'] : ['punchCombo', 'punchLight'], { rate: 1.0, gain: 0.9 });
      }
    }

    playUltFinisher(style = 'rajon') {
      this._recordSfx(`ultFinisher_${style}`);
      if (!this.sfxEnabled) return;
      // Self-handled Ultimate finisher: heavy multi-clip punch/kick/slash slam + sub impact
      this._playSample(['ultimate', 'punchHeavy'], { rate: 0.84, gain: 0.96 });
      this._playSample(['kickHeavy'], { rate: 0.76, gain: 0.84, delay: 0.025 });
      if (style === 'shadow' || style === 'vanguard') {
        this._playSample(['slash', 'swordTap'], { rate: 0.78, gain: 0.82 });
      }
      this._playBodyOsc(110, 28, 0.48, 'sine', 0.56, 0, 0.008);
    }

    // =========================================================
    // ARENA ROUND CUES, TIMER WARNING & KO
    // =========================================================
    playRoundStart() {
      this._recordSfx('roundStart');
      this._playBodyOsc(96, 44, 0.38, 'sine', 0.42, 0, 0.015);
      this._playAirNoise(0.24, 280, 110, 'lowpass', 0.22, 0, 0.8, 0.015, true);
      this._playSample(['swordTap'], { rate: 0.62, gain: 0.36, delay: 0.06, filterFreq: 950, filterType: 'lowpass' });
    }

    playFightHorn() {
      this._recordSfx('fightHorn');
      this._playBodyOsc(115, 42, 0.34, 'sine', 0.46, 0, 0.008);
      this._playSample(['punchHeavy'], { rate: 0.7, gain: 0.52, filterFreq: 520, filterType: 'lowpass' });
    }

    playTimerWarning(urgent = false) {
      this._recordSfx(urgent ? 'timerWarningUrgent' : 'timerWarning');
      this._playBodyOsc(urgent ? 360 : 300, 180, 0.065, 'triangle', urgent ? 0.2 : 0.14, 0, 0.004);
      if (urgent) {
        this._playBodyOsc(420, 210, 0.06, 'triangle', 0.16, 0.085, 0.004);
      }
    }

    playFinishHim() {
      this._recordSfx('finishHim');
      this._playBodyOsc(82, 34, 0.78, 'sine', 0.54, 0, 0.012);
      this._playSample(['kickHeavy'], { rate: 0.6, gain: 0.58, filterFreq: 420, filterType: 'lowpass' });
    }

    playFatality() {
      this._recordSfx('fatality');
      this._playSample(['punchHeavy'], { rate: 0.72, gain: 0.96 });
      this._playSample(['kickHeavy'], { rate: 0.68, gain: 0.86, delay: 0.04 });
      this._playBodyOsc(100, 26, 0.85, 'sine', 0.6, 0, 0.008);
    }

    playKO() {
      this._recordSfx('ko');
      this._playSample(['punchHeavy', 'kickHeavy'], { rate: 0.72, gain: 0.94 });
      this._playBodyOsc(125, 30, 0.65, 'sine', 0.6, 0, 0.006);
      this._playSample(['swordTap'], { rate: 0.55, gain: 0.42, filterFreq: 800, filterType: 'lowpass' });
    }

    // =========================================================
    // SUBTLE ARENA TAIKO & SUB-BASS BACKGROUND LOOP
    // =========================================================
    startBGM() {
      if (this.bgmActive) return;
      this.bgmActive = true;
      const bassPattern = [55, 0, 55, 65.4, 0, 55, 73.4, 65.4, 55, 0, 55, 65.4, 82.4, 73.4, 65.4, 0];
      const drumAccent = [1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 1];

      const tick = () => {
        if (!this.bgmActive) return;
        if (this.musicEnabled && this.ctx && this.ctx.state === 'running') {
          const step = this.bgmStep % 16;
          const bassFreq = bassPattern[step];
          if (bassFreq > 0) {
            this._playBodyOsc(bassFreq, bassFreq * 0.94, 0.16, 'triangle', 0.15, 0, 0.012, 'music');
          }

          if (step % 4 === 0) {
            this._playBodyOsc(96, 36, 0.14, 'sine', 0.26, 0, 0.008, 'music');
          } else if (step % 4 === 2) {
            this._playAirNoise(0.065, 420, 180, 'lowpass', 0.1, 0, 0.9, 0.006, true, 'music');
          } else if (drumAccent[step]) {
            this._playAirNoise(0.04, 680, 320, 'bandpass', 0.05, 0, 1.2, 0.006, true, 'music');
          }

          this.bgmStep++;
        }
        this.bgmTimer = setTimeout(tick, 165);
      };
      tick();
    }

    stopBGM() {
      this.bgmActive = false;
      if (this.bgmTimer) {
        clearTimeout(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  }

  window.RajonAudio = new SoundEngine();
})();