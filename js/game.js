/* =========================================================
   UNLIMITED SUPER FIGHTER - 3D Fighting Engine
   FBX AnimationMixer + 0-100% Super Power Meter + 6 Arenas
   ========================================================= */

(function () {
  const ARENA_HALF_WIDTH = 7.6;
  const GRAVITY = 26.0;

  const MAX_HP = 1000;
  const STANDARD_ROUND_SECONDS = 120; // 02:00 standard round timer
  const MAX_OVERTIME_SECONDS = 60;    // 03:00 maximum total draw/overtime cap

  const METER_GAIN_ON_HIT = 14;
  const METER_GAIN_ON_DAMAGE = 12;
  const SPECIAL_METER_COST = 25;
  const SPECIAL_COOLDOWN = 0.85;

  // Balanced move table (out of 1000 Max HP) with strong combo finishers & >=30s continuous-drain pacing
  const MOVE_DATA = {
    punch1:      { duration: 0.34, startup: 0.08, activeEnd: 0.20, damage: 10, range: 1.65, hitHeight: 1.15, hitType: 'high',     hitstun: 0.24, knockback: 1.8, heavy: false },
    punch2:      { duration: 0.36, startup: 0.09, activeEnd: 0.23, damage: 16, range: 1.75, hitHeight: 1.15, hitType: 'mid',      hitstun: 0.28, knockback: 2.5, heavy: false },
    punch3:      { duration: 0.46, startup: 0.11, activeEnd: 0.28, damage: 34, range: 1.88, hitHeight: 1.15, hitType: 'mid',      hitstun: 0.36, knockback: 4.8, launchY: 3.4, knockdown: true, heavy: true },
    fwdPunch:    { duration: 0.42, startup: 0.10, activeEnd: 0.26, damage: 18, range: 2.05, hitHeight: 1.15, hitType: 'mid',      hitstun: 0.30, knockback: 3.4, heavy: false },
    backPunch:   { duration: 0.36, startup: 0.08, activeEnd: 0.22, damage: 16, range: 1.75, hitHeight: 1.15, hitType: 'high',     hitstun: 0.28, knockback: 2.8, heavy: false },
    uppercut:    { duration: 0.44, startup: 0.09, activeEnd: 0.26, damage: 20, range: 1.85, hitHeight: 1.25, hitType: 'mid',      hitstun: 0.36, knockback: 2.4, launchY: 4.0, knockdown: true, heavy: true },
    airpunch:    { duration: 0.42, startup: 0.08, activeEnd: 0.34, damage: 22, range: 1.95, hitHeight: 0.50, hitType: 'overhead', hitstun: 0.32, knockback: 4.2, heavy: false },
    kick:        { duration: 0.42, startup: 0.10, activeEnd: 0.25, damage: 22, range: 2.00, hitHeight: 1.10, hitType: 'mid',      hitstun: 0.32, knockback: 3.6, heavy: true },
    kick2:       { duration: 0.46, startup: 0.11, activeEnd: 0.28, damage: 28, range: 2.05, hitHeight: 1.15, hitType: 'mid',      hitstun: 0.36, knockback: 4.5, heavy: true },
    kick3:       { duration: 0.52, startup: 0.12, activeEnd: 0.34, damage: 36, range: 2.15, hitHeight: 1.18, hitType: 'mid',      hitstun: 0.44, knockback: 5.8, launchY: 4.2, knockdown: true, heavy: true },
    fwdKick:     { duration: 0.46, startup: 0.11, activeEnd: 0.29, damage: 26, range: 2.15, hitHeight: 1.12, hitType: 'mid',      hitstun: 0.36, knockback: 4.6, heavy: true },
    backKick:    { duration: 0.44, startup: 0.10, activeEnd: 0.28, damage: 22, range: 1.95, hitHeight: 1.05, hitType: 'mid',      hitstun: 0.34, knockback: 4.4, heavy: true },
    heavyStrike: { duration: 0.50, startup: 0.12, activeEnd: 0.32, damage: 32, range: 2.15, hitHeight: 1.10, hitType: 'mid',      hitstun: 0.40, knockback: 5.4, launchY: 3.2, knockdown: true, heavy: true },
    fwdHeavy:    { duration: 0.50, startup: 0.12, activeEnd: 0.32, damage: 32, range: 2.20, hitHeight: 1.12, hitType: 'mid',      hitstun: 0.40, knockback: 5.6, launchY: 3.4, knockdown: true, heavy: true },
    backHeavy:   { duration: 0.46, startup: 0.10, activeEnd: 0.28, damage: 28, range: 1.95, hitHeight: 1.15, hitType: 'mid',      hitstun: 0.38, knockback: 4.8, launchY: 2.8, knockdown: true, heavy: true },
    downHeavy:   { duration: 0.46, startup: 0.10, activeEnd: 0.28, damage: 28, range: 1.95, hitHeight: 0.88, hitType: 'low',      hitstun: 0.42, knockback: 3.8, launchY: 4.2, knockdown: true, heavy: true },
    sweep:       { duration: 0.46, startup: 0.12, activeEnd: 0.28, damage: 22, range: 1.95, hitHeight: 0.35, hitType: 'low',      hitstun: 0.48, knockback: 2.6, knockdown: true, heavy: true },
    aerial:      { duration: 0.56, startup: 0.14, activeEnd: 0.44, damage: 28, range: 2.35, hitHeight: 0.35, hitType: 'overhead', hitstun: 0.38, knockback: 5.2, launchY: 2.6, knockdown: true, heavy: true },
    fwdAerial:   { duration: 0.56, startup: 0.13, activeEnd: 0.44, damage: 30, range: 2.40, hitHeight: 0.55, hitType: 'overhead', hitstun: 0.38, knockback: 5.5, launchY: 2.8, knockdown: true, heavy: true },
    backAerial:  { duration: 0.52, startup: 0.12, activeEnd: 0.38, damage: 26, range: 2.10, hitHeight: 0.70, hitType: 'overhead', hitstun: 0.36, knockback: 4.8, launchY: 2.4, knockdown: true, heavy: true },
    downAerial:  { duration: 0.48, startup: 0.10, activeEnd: 0.34, damage: 26, range: 2.00, hitHeight: 1.25, hitType: 'high',     hitstun: 0.38, knockback: 3.4, launchY: 4.5, knockdown: true, heavy: true },
    airkick:     { duration: 0.46, startup: 0.09, activeEnd: 0.36, damage: 26, range: 1.80, hitHeight: 0.70, hitType: 'overhead', hitstun: 0.34, knockback: 4.5, heavy: true },
    special1:    { duration: 0.42, startup: 0.12, activeEnd: 0.24, damage: 0 }
  };

  class UnlimitedSuperFighterGame {
    constructor() {
      const isMobile = !!(window.RajonDevice && window.RajonDevice.refresh());
      this.isMobileDevice = isMobile;
      this.touchEnabled = isMobile;

      this.canvas = document.getElementById('arena-canvas');
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.35 : 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = isMobile ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.16;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.2, 180);
      this.camera.position.set(0, 2.25, 9.8);

      this.vfx = new window.VFXManager(this.scene);
      this.stage = null;
      this.currentStageId = 'volcanic';

      this.mode = 'versus_ai';
      this.difficulty = 'normal';
      this.p1CharId = 'rajon';
      this.p2CharId = 'valkyrie';
      this.arcadeLadder = ['phantom', 'valkyrie', 'shadow', 'vanguard', 'sabil'];
      this.arcadeStages = ['volcanic', 'cyberpunk', 'temple', 'catacomb', 'glacier', 'desert'];
      this.arcadeIndex = 0;

      this.screen = 'title';
      this.paused = false;
      this.isLoadingModels = false;
      this.phase = 'attract';
      this.phaseTimer = 0;
      this.roundNumber = 1;
      this.remainingSeconds = STANDARD_ROUND_SECONDS;
      this.overtimeActive = false;
      this._lastTimerText = '';
      this.hitStop = 0;
      this.shakeMag = 0;
      this.cameraOverride = null;

      this.fighters = [null, null];
      this.templates = [null, null];
      this.projectiles = [];
      this.ai = new window.FighterAI(this.difficulty);

      this.keysDown = new Set();
      this.keysPressed = new Set();
      this.touchDown = new Set();
      this.touchPressed = new Set();
      this.activeTouchPointers = new Map();
      this.lastTap = { p1L: 0, p1R: 0, p2L: 0, p2R: 0 };

      this.stats = { maxComboP1: 0, ultsUsed: 0, roundTimeTotal: 0 };

      this._bindUI();
      this._bindKeys();
      this._bindTouchControls();
      this._applyTouchModeUI();
      this._resize();
      window.addEventListener('resize', () => this._resize());

      this._loadStage('volcanic');
      this._populateSelectScreen();

      this.lastTime = performance.now();
      requestAnimationFrame((t) => this._loop(t));
    }

    _resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }

    _loadStage(stageId) {
      if (this.stage) this.stage.dispose();
      this.currentStageId = stageId;
      this.stage = window.buildStage(stageId, this.scene);
      this.scene.add(this.stage.group);
      document.querySelectorAll('.stage-pill').forEach((p) => {
        p.classList.toggle('active', p.dataset.stage === stageId);
      });
    }

    _createFighterEntity(slot, charId, template, startX, facing) {
      const def = window.RajonRoster[charId] || window.RajonRoster.rajon;
      const rig = window.buildFighterRigFromTemplate(charId, template);
      rig.root.position.set(startX, 0, 0);
      rig.root.rotation.y = facing > 0 ? Math.PI * 0.42 : -Math.PI * 0.42;
      this.scene.add(rig.root);

      return {
        slot,
        id: charId,
        def,
        rig,
        x: startX,
        y: 0,
        vx: 0,
        vy: 0,
        facing,
        walkDir: 1,
        walkHoldTime: 0,
        backHoldTime: 0,
        isRunning: false,
        isRunningBack: false,
        useAltBlock: false,
        blockVariant: 2,
        landingTimer: 0,
        runStopTimer: 0,
        turnTimer: 0,
        idleCycleTimer: 0,
        idleVariantKey: 'idle',
        hp: MAX_HP,
        maxHp: MAX_HP,
        recentDamageTaken: 0,
        superMeter: this.mode === 'training' ? 100 : 0,
        specialCooldown: 0,
        roundsWon: 0,
        fsmState: 'IDLE',
        moveKey: null,
        state: 'idle',
        stateToken: 0,
        stateTime: 0,
        stateDuration: 0.3,
        stateProgress: 0,
        hasHitCurrentMove: false,
        useAltHit: false,
        blocking: false,
        comboCounter: 0,
        comboDamage: 0,
        comboResetTimer: 0,
        ultTickIndex: 0
      };
    }

    _clearFightersAndProjectiles() {
      for (const f of this.fighters) {
        if (f && f.rig) this.scene.remove(f.rig.root);
      }
      this.fighters = [null, null];
      for (const p of this.projectiles) {
        this.scene.remove(p.mesh);
      }
      this.projectiles = [];
      this.vfx.clear();
    }

    // =========================================================
    // UI & NAVIGATION
    // =========================================================
    _bindUI() {
      const $ = (id) => document.getElementById(id);

      $('btn-versus-ai').onclick = () => {
        window.RajonAudio.playMenuSelect();
        this.mode = 'versus_ai';
        this._openSelectScreen('SINGLE KOMBAT (VS AI)', true);
      };

      $('btn-arcade').onclick = () => {
        window.RajonAudio.playMenuSelect();
        this.mode = 'arcade';
        this.arcadeIndex = 0;
        this._openSelectScreen('ARCADE LADDER — SELECT YOUR FIGHTER', true);
      };

      $('btn-versus-p2').onclick = () => {
        window.RajonAudio.playMenuSelect();
        this.mode = 'versus_p2';
        this._openSelectScreen('2P LOCAL VERSUS', false);
      };

      $('btn-training').onclick = () => {
        window.RajonAudio.playMenuSelect();
        this.mode = 'training';
        this._openSelectScreen('TRAINING ARENA', false);
      };

      $('btn-select-back').onclick = () => {
        window.RajonAudio.playMenuMove();
        this._showScreen('title');
      };

      document.querySelectorAll('.diff-btn').forEach((btn) => {
        btn.onclick = () => {
          window.RajonAudio.playMenuMove();
          this._setDifficulty(btn.dataset.diff);
        };
      });

      const hudDiffBtn = $('btn-hud-diff');
      if (hudDiffBtn) {
        hudDiffBtn.onclick = () => {
          window.RajonAudio.playMenuMove();
          const order = ['easy', 'normal', 'hard'];
          const next = order[(order.indexOf(this.difficulty) + 1) % order.length];
          this._setDifficulty(next);
        };
      }

      $('btn-start-match').onclick = () => {
        if (this.isLoadingModels) return;
        window.RajonAudio.playMenuSelect();
        if (this.mode === 'arcade') {
          this.arcadeLadder = Object.keys(window.RajonRoster).filter((id) => id !== this.p1CharId);
          this.arcadeIndex = 0;
          this.p2CharId = this.arcadeLadder[0];
          this.currentStageId = this.arcadeStages[0];
        }
        this._loadModelsAndLaunch();
      };

      $('btn-how-to-play').onclick = () => {
        window.RajonAudio.playMenuMove();
        $('moves-modal').classList.add('show');
      };

      $('btn-close-moves').onclick = () => $('moves-modal').classList.remove('show');
      $('btn-hud-moves').onclick = () => {
        if (this.phase === 'fighting') this._togglePause(true);
        $('moves-modal').classList.add('show');
      };
      $('btn-pause-moves').onclick = () => $('moves-modal').classList.add('show');

      const updateAudioLabels = () => {
        const sfxOn = window.RajonAudio.sfxEnabled;
        const musicOn = window.RajonAudio.musicEnabled;
        const sfxMenu = $('btn-sound-toggle-menu');
        const sfxHud = $('btn-hud-sound');
        const musMenu = $('btn-music-toggle-menu');
        const musHud = $('btn-hud-music');

        if (sfxMenu) {
          sfxMenu.textContent = sfxOn ? 'SFX: ON' : 'SFX: OFF';
          sfxMenu.classList.toggle('active', sfxOn);
        }
        if (sfxHud) {
          sfxHud.textContent = sfxOn ? 'SFX: ON' : 'SFX: OFF';
          sfxHud.classList.toggle('active', sfxOn);
        }
        if (musMenu) {
          musMenu.textContent = musicOn ? 'MUSIC: ON' : 'MUSIC: OFF';
          musMenu.classList.toggle('active', musicOn);
        }
        if (musHud) {
          musHud.textContent = musicOn ? 'MUSIC: ON' : 'MUSIC: OFF';
          musHud.classList.toggle('active', musicOn);
        }
      };

      const onToggleSFX = () => {
        window.RajonAudio.unlock();
        window.RajonAudio.toggleSFX();
        updateAudioLabels();
      };
      const onToggleMusic = () => {
        window.RajonAudio.unlock();
        window.RajonAudio.toggleMusic();
        updateAudioLabels();
      };

      $('btn-sound-toggle-menu').onclick = onToggleSFX;
      $('btn-hud-sound').onclick = onToggleSFX;
      if ($('btn-music-toggle-menu')) $('btn-music-toggle-menu').onclick = onToggleMusic;
      if ($('btn-hud-music')) $('btn-hud-music').onclick = onToggleMusic;
      updateAudioLabels();

      const toggleTouchPad = () => {
        window.RajonAudio.init();
        window.RajonAudio.playMenuMove();
        this._setTouchEnabled(!this.touchEnabled);
      };
      const menuTouchBtn = $('btn-touch-toggle-menu');
      if (menuTouchBtn) menuTouchBtn.onclick = toggleTouchPad;
      const hudTouchBtn = $('btn-hud-touch');
      if (hudTouchBtn) hudTouchBtn.onclick = toggleTouchPad;

      $('btn-hud-pause').onclick = () => this._togglePause();
      $('btn-hud-arena').onclick = () => this._togglePause(true);
      $('btn-resume').onclick = () => this._togglePause(false);
      $('btn-restart-match').onclick = () => {
        $('pause-modal').classList.remove('show');
        this.paused = false;
        this._startMatch();
      };
      $('btn-quit-select').onclick = () => {
        $('pause-modal').classList.remove('show');
        this.paused = false;
        this._exitToSelect();
      };
      $('btn-quit-menu').onclick = () => {
        $('pause-modal').classList.remove('show');
        this.paused = false;
        this._exitToTitle();
      };

      $('btn-next-or-rematch').onclick = () => {
        $('postmatch-modal').classList.remove('show');
        if (this.mode === 'arcade' && this.fighters[0].roundsWon >= 2 && this.arcadeIndex < this.arcadeLadder.length - 1) {
          this.arcadeIndex++;
          this.p2CharId = this.arcadeLadder[this.arcadeIndex];
          this.currentStageId = this.arcadeStages[this.arcadeIndex % this.arcadeStages.length];
          this._loadModelsAndLaunch();
        } else {
          if (this.mode === 'arcade') {
            this.arcadeIndex = 0;
            this.p2CharId = this.arcadeLadder[0];
            this.currentStageId = this.arcadeStages[0];
          }
          this._startMatch();
        }
      };

      $('btn-post-select').onclick = () => {
        $('postmatch-modal').classList.remove('show');
        this._exitToSelect();
      };
      $('btn-post-menu').onclick = () => {
        $('postmatch-modal').classList.remove('show');
        this._exitToTitle();
      };
    }

    _showScreen(name) {
      this.screen = name;
      if (name !== 'fight') this._clearTouchInputs();
      document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
      const hud = document.getElementById('fight-hud');
      if (name === 'fight') {
        hud.classList.remove('hud-hidden');
      } else {
        hud.classList.add('hud-hidden');
        const map = {
          title: 'title-screen',
          select: 'select-screen',
          loading: 'loading-screen',
          versus: 'versus-screen'
        };
        if (map[name]) document.getElementById(map[name]).classList.add('active');
      }
    }

    _setDifficulty(diff) {
      const key = ['easy', 'normal', 'hard'].includes(diff) ? diff : 'normal';
      this.difficulty = key;
      this.ai.setDifficulty(key);
      document.querySelectorAll('.diff-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.diff === key);
      });
      const label = key.charAt(0).toUpperCase() + key.slice(1);
      const hudDiffBtn = document.getElementById('btn-hud-diff');
      if (hudDiffBtn) {
        hudDiffBtn.textContent = `CPU: ${label}`;
      }
    }

    _openSelectScreen(title, showDiff) {
      document.getElementById('select-mode-title').textContent = title;
      document.getElementById('difficulty-picker').style.display = showDiff ? 'flex' : 'none';
      const pauseDiff = document.getElementById('pause-diff-box');
      if (pauseDiff) pauseDiff.style.display = showDiff ? 'block' : 'none';
      const hudDiff = document.getElementById('btn-hud-diff');
      if (hudDiff) hudDiff.style.display = showDiff ? 'inline-block' : 'none';
      document.getElementById('p2-tag').textContent =
        this.mode === 'versus_p2' ? 'PLAYER 2' : (this.mode === 'training' ? 'TRAINING DUMMY' : 'CPU OPPONENT');
      this.selectTurn = 0;
      this._refreshSelectCards();
      this._showScreen('select');
    }

    _populateSelectScreen() {
      const grid = document.getElementById('roster-grid');
      grid.innerHTML = '';
      Object.values(window.RajonRoster).forEach((c) => {
        const card = document.createElement('div');
        card.className = c.featured ? 'roster-card featured-main' : 'roster-card';
        card.dataset.char = c.id;
        card.innerHTML = `
          <div class="card-badges"></div>
          <div class="roster-swatch" style="background:${c.accent}; box-shadow:0 0 10px ${c.accent}"></div>
          <div class="roster-name">${c.name}</div>
          <div class="roster-role">${c.title}</div>
        `;
        card.onclick = () => {
          window.RajonAudio.playMenuMove();
          if (this.mode === 'arcade') {
            this.p1CharId = c.id;
          } else {
            if (this.selectTurn === 0) {
              this.p1CharId = c.id;
              this.selectTurn = 1;
            } else {
              this.p2CharId = c.id;
              this.selectTurn = 0;
            }
          }
          this._refreshSelectCards();
        };
        card.oncontextmenu = (e) => {
          e.preventDefault();
          if (this.mode !== 'arcade') {
            this.p2CharId = c.id;
            this._refreshSelectCards();
          }
        };
        grid.appendChild(card);
      });

      const renderStagePills = (containerId) => {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = '';
        Object.values(window.RajonStages).forEach((st) => {
          const pill = document.createElement('button');
          pill.className = 'stage-pill' + (st.id === this.currentStageId ? ' active' : '');
          pill.dataset.stage = st.id;
          pill.textContent = st.name;
          pill.style.borderBottomColor = st.accent;
          pill.title = st.subtitle;
          pill.onclick = () => {
            window.RajonAudio.playMenuMove();
            this._loadStage(st.id);
          };
          container.appendChild(pill);
        });
      };

      renderStagePills('stage-pills');
      renderStagePills('pause-stage-pills');
    }

    _refreshSelectCards() {
      document.querySelectorAll('.roster-card').forEach((card) => {
        const id = card.dataset.char;
        const isP1 = id === this.p1CharId;
        const isP2 = this.mode !== 'arcade' && id === this.p2CharId;
        card.classList.toggle('selected-p1', isP1);
        card.classList.toggle('selected-p2', isP2);
        const badges = card.querySelector('.card-badges');
        badges.innerHTML = '';
        if (isP1) badges.innerHTML += '<span class="badge-p1">P1</span>';
        if (isP2) badges.innerHTML += `<span class="badge-p2">${this.mode === 'versus_p2' ? 'P2' : 'CPU'}</span>`;
      });

      const fillPreview = (prefix, charId) => {
        const c = window.RajonRoster[charId];
        document.getElementById(`${prefix}-preview-emblem`).textContent = c.name;
        document.getElementById(`${prefix}-preview-emblem`).style.color = c.accent;
        document.getElementById(`${prefix}-preview-name`).textContent = c.name;
        document.getElementById(`${prefix}-preview-style`).textContent = c.style;
        document.getElementById(`${prefix}-preview-bio`).textContent = c.bio;
        const movesEl = document.getElementById(`${prefix}-preview-moves`);
        movesEl.innerHTML = c.moves.map(([k, n]) => `<div><span>${k}</span><span>${n}</span></div>`).join('');
      };

      fillPreview('p1', this.p1CharId);
      const previewP2Id = this.mode === 'arcade'
        ? (Object.keys(window.RajonRoster).find((k) => k !== this.p1CharId) || 'valkyrie')
        : this.p2CharId;
      fillPreview('p2', previewP2Id);
    }

    async _loadModelsAndLaunch() {
      this.isLoadingModels = true;
      const p1Def = window.RajonRoster[this.p1CharId];
      const p2Def = window.RajonRoster[this.p2CharId];

      const needP1 = !window.RajonFBXCache.cache.has(p1Def.id);
      const needP2 = !window.RajonFBXCache.cache.has(p2Def.id) && p2Def.id !== p1Def.id;

      if (needP1 || needP2) {
        this._showScreen('loading');
      }

      const titleEl = document.getElementById('loading-title');
      const fillEl = document.getElementById('loading-bar-fill');
      const phaseEl = document.getElementById('loading-phase');
      const pctEl = document.getElementById('loading-pct');

      const updateProgressUI = (label, frac, detail) => {
        const pct = Math.min(100, Math.max(0, Math.round(frac * 100)));
        titleEl.textContent = label;
        fillEl.style.width = `${pct}%`;
        pctEl.textContent = `${pct}%`;
        if (detail) phaseEl.textContent = detail;
      };

      try {
        updateProgressUI(`LOADING ${p1Def.name}...`, 0.02, 'Initializing FBXLoader...');
        this.templates[0] = await window.RajonFBXCache.loadCharacter(p1Def, (frac, detail) => {
          updateProgressUI(`LOADING ${p1Def.name}...`, needP2 ? frac * 0.5 : frac, detail);
        });

        updateProgressUI(`LOADING ${p2Def.name}...`, needP1 && needP2 ? 0.5 : 0.05, 'Initializing FBXLoader...');
        this.templates[1] = await window.RajonFBXCache.loadCharacter(p2Def, (frac, detail) => {
          updateProgressUI(`LOADING ${p2Def.name}...`, needP1 && needP2 ? 0.5 + frac * 0.5 : frac, detail);
        });

        updateProgressUI('ARENA READY', 1, 'All character models & animations loaded');
        this.isLoadingModels = false;
        this._launchMatchWithVersusSplash();
      } catch (err) {
        console.error('FBX Model loading failed:', err);
        this.isLoadingModels = false;
        phaseEl.textContent = 'Error: ' + err.message;
        titleEl.textContent = 'MODEL LOAD ERROR';
      }
    }

    _launchMatchWithVersusSplash() {
      const p1 = window.RajonRoster[this.p1CharId];
      const p2 = window.RajonRoster[this.p2CharId];
      const st = window.RajonStages[this.currentStageId];

      document.getElementById('vs-p1-role').textContent = 'PLAYER 1';
      document.getElementById('vs-p1-name').textContent = p1.name;
      document.getElementById('vs-p1-title').textContent = p1.title;
      document.getElementById('vs-p2-role').textContent =
        this.mode === 'arcade' ? `LADDER MATCH ${this.arcadeIndex + 1}/${this.arcadeLadder.length}` : (this.mode === 'versus_p2' ? 'PLAYER 2' : 'CPU CHALLENGER');
      document.getElementById('vs-p2-name').textContent = p2.name;
      document.getElementById('vs-p2-title').textContent = p2.title;
      document.getElementById('vs-stage-name').textContent = st.name;

      this._showScreen('versus');
      window.RajonAudio.init();
      window.RajonAudio.playRoundStart();

      setTimeout(() => {
        if (this.screen === 'versus') {
          this._startMatch();
        }
      }, 1500);
    }

    _startMatch() {
      this._loadStage(this.currentStageId);
      this._clearFightersAndProjectiles();

      this.fighters[0] = this._createFighterEntity(0, this.p1CharId, this.templates[0], -2.6, 1);
      this.fighters[1] = this._createFighterEntity(1, this.p2CharId, this.templates[1], 2.6, -1);

      this.roundNumber = 1;
      this.stats = { maxComboP1: 0, ultsUsed: 0, roundTimeTotal: 0 };
      this.ai.setDifficulty(this.difficulty);
      this.ai.reset();

      document.getElementById('hud-p1-name').textContent = this.fighters[0].def.name;
      document.getElementById('hud-p2-name').textContent = this.fighters[1].def.name;
      document.getElementById('hud-p1-trail').style.width = '100%';
      document.getElementById('hud-p2-trail').style.width = '100%';

      this._showScreen('fight');
      window.RajonAudio.startBGM();
      this._startRound();
    }

    _startRound() {
      const [f1, f2] = this.fighters;
      [f1, f2].forEach((f, idx) => {
        f.x = idx === 0 ? -2.6 : 2.6;
        f.y = 0;
        f.vx = 0;
        f.vy = 0;
        f.facing = idx === 0 ? 1 : -1;
        f.walkDir = 1;
        f.walkHoldTime = 0;
        f.backHoldTime = 0;
        f.isRunning = false;
        f.isRunningBack = false;
        f.useAltBlock = false;
        f.blockVariant = 2;
        f.hp = f.maxHp;
        f.recentDamageTaken = 0;
        if (this.mode === 'training') f.superMeter = 100;
        f.specialCooldown = 0;
        this._setFighterState(f, this.mode === 'training' ? 'IDLE' : 'INTRO', 1.5);
        f.blocking = false;
        f.comboCounter = 0;
        f.comboDamage = 0;
        f.rig.root.position.set(f.x, 0, 0);
        f.rig.root.rotation.y = f.facing > 0 ? Math.PI * 0.42 : -Math.PI * 0.42;
      });

      for (const p of this.projectiles) this.scene.remove(p.mesh);
      this.projectiles = [];
      this.cameraOverride = null;
      document.getElementById('super-vignette').classList.remove('active');
      document.getElementById('finisher-prompt').classList.remove('show');

      this.remainingSeconds = STANDARD_ROUND_SECONDS;
      this.overtimeActive = false;
      this._lastTimerText = '';
      this.lastTime = performance.now();
      document.getElementById('hud-round-text').textContent =
        this.mode === 'training' ? 'TRAINING' : `ROUND ${this.roundNumber}`;

      if (this.mode === 'training') {
        this.phase = 'fighting';
        this._showBanner('TRAINING ARENA', 'UNLIMITED SUPER FIGHTER', false, 1100);
        return;
      }

      this.phase = 'intro';
      this.phaseTimer = 1.65;
      const label = this.roundNumber === 3 ? 'FINAL ROUND' : `ROUND ${this.roundNumber}`;
      this._showBanner(label, 'PREPARE FOR KOMBAT', false, 1050);
      window.RajonAudio.playRoundStart();

      setTimeout(() => {
        if (this.phase === 'intro') {
          this._showBanner('FIGHT!', '', true, 750);
          window.RajonAudio.playFightHorn();
        }
      }, 950);
    }

    _showBanner(main, sub = '', crimson = false, duration = 1200, isLowerUlt = false) {
      const banner = document.getElementById('announcer-banner');
      const mainEl = document.getElementById('announcer-main');
      const subEl = document.getElementById('announcer-sub');
      mainEl.textContent = main;
      mainEl.classList.toggle('crimson', crimson);
      banner.classList.toggle('ult-lower', Boolean(isLowerUlt));
      subEl.textContent = sub;
      banner.classList.add('show');
      if (this._bannerTimeout) clearTimeout(this._bannerTimeout);
      if (duration > 0) {
        this._bannerTimeout = setTimeout(() => banner.classList.remove('show'), duration);
      }
    }

    _flashScreen(alpha = 0.65, color = '#fff6dc') {
      const el = document.getElementById('screen-flash');
      el.style.background = color;
      el.style.transition = 'none';
      el.style.opacity = String(alpha);
      requestAnimationFrame(() => {
        el.style.transition = 'opacity 0.25s ease-out';
        el.style.opacity = '0';
      });
    }

    _flashInsufficientMeter(slot) {
      const el = document.getElementById(`hud-p${slot + 1}-super-frame`);
      if (!el) return;
      el.classList.add('insufficient');
      setTimeout(() => el.classList.remove('insufficient'), 260);
    }

    _togglePause(force) {
      if (this.screen !== 'fight') return;
      this.paused = force !== undefined ? force : !this.paused;
      if (this.paused) {
        this._clearTouchInputs();
      } else {
        this.lastTime = performance.now();
      }
      window.RajonAudio.setMusicDucked(this.paused);
      document.getElementById('pause-modal').classList.toggle('show', this.paused);
    }

    _exitToSelect() {
      window.RajonAudio.stopBGM();
      this._clearFightersAndProjectiles();
      this.phase = 'attract';
      this._showScreen('select');
    }

    _exitToTitle() {
      window.RajonAudio.stopBGM();
      this._clearFightersAndProjectiles();
      this.phase = 'attract';
      this._showScreen('title');
    }

    // =========================================================
    // INPUT HANDLING (WASD or Arrows + J/K/U/Space)
    // =========================================================
    _bindKeys() {
      window.addEventListener('keydown', (e) => {
        if ((e.code === 'Escape' || e.code === 'KeyP') && this.screen === 'fight') {
          this._togglePause();
          return;
        }
        if (!this.keysDown.has(e.code)) {
          this.keysPressed.add(e.code);
          this._trackDoubleTapDash(e.code);
        }
        this.keysDown.add(e.code);

        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && this.screen === 'fight') {
          e.preventDefault();
        }
        window.RajonAudio.init();
      });

      window.addEventListener('keyup', (e) => {
        this.keysDown.delete(e.code);
      });
    }

    _setTouchEnabled(enabled) {
      this.touchEnabled = !!enabled;
      if (!this.touchEnabled) {
        this._clearTouchInputs();
      }
      this._applyTouchModeUI();
    }

    _applyTouchModeUI() {
      const on = !!this.touchEnabled;
      const shell = document.getElementById('game-shell');
      const hud = document.getElementById('fight-hud');
      const controls = document.getElementById('touch-controls');
      const menuBtn = document.getElementById('btn-touch-toggle-menu');
      const hudBtn = document.getElementById('btn-hud-touch');

      if (shell) shell.classList.toggle('touch-mode', on);
      if (hud) hud.classList.toggle('touch-enabled', on);
      if (controls) controls.classList.toggle('active', on);
      if (menuBtn) {
        menuBtn.textContent = on ? 'TOUCH PAD: ON' : 'TOUCH PAD: OFF';
        menuBtn.classList.toggle('active', on);
      }
      if (hudBtn) {
        hudBtn.textContent = on ? 'TOUCH PAD: ON' : 'TOUCH PAD: OFF';
        hudBtn.classList.toggle('active', on);
      }
    }

    _clearTouchInputs() {
      this.touchDown.clear();
      this.touchPressed.clear();
      this.activeTouchPointers.clear();
      document.querySelectorAll('.touch-btn.pressed').forEach((el) => el.classList.remove('pressed'));
    }

    _trackTouchDash(action) {
      if (action !== 'left' && action !== 'right') return;
      const now = performance.now();
      const keyName = action === 'left' ? 'p1L' : 'p1R';
      const dir = action === 'left' ? -1 : 1;
      if (now - this.lastTap[keyName] < 240) {
        const f = this.fighters[0];
        if (f && this.phase === 'fighting' && ['IDLE', 'MOVE'].includes(f.fsmState) && !f.moveKey && f.y <= 0.05) {
          this._triggerDash(f, dir);
        }
        this.lastTap[keyName] = 0;
      } else {
        this.lastTap[keyName] = now;
      }
    }

    _bindTouchControls() {
      const container = document.getElementById('touch-controls');
      if (!container) return;

      const blockDefaultTouch = (e) => {
        if (e.cancelable) e.preventDefault();
      };
      container.addEventListener('touchstart', blockDefaultTouch, { passive: false });
      container.addEventListener('touchmove', blockDefaultTouch, { passive: false });
      container.addEventListener('contextmenu', (e) => e.preventDefault());

      const releasePointer = (pointerId) => {
        const entry = this.activeTouchPointers.get(pointerId);
        if (!entry) return;
        this.activeTouchPointers.delete(pointerId);
        const stillHeld = Array.from(this.activeTouchPointers.values()).some((item) => item.action === entry.action);
        if (!stillHeld) {
          this.touchDown.delete(entry.action);
          entry.btn.classList.remove('pressed');
        }
      };

      container.querySelectorAll('.touch-btn[data-action]').forEach((btn) => {
        const action = btn.dataset.action;

        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (!this.touchEnabled) return;
          window.RajonAudio.init();
          try { btn.setPointerCapture(e.pointerId); } catch (_) {}

          if (!this.touchDown.has(action)) {
            this.touchPressed.add(action);
            this._trackTouchDash(action);
          }
          this.touchDown.add(action);
          this.activeTouchPointers.set(e.pointerId, { action, btn });
          btn.classList.add('pressed');
        });

        btn.addEventListener('pointerup', (e) => releasePointer(e.pointerId));
        btn.addEventListener('pointercancel', (e) => releasePointer(e.pointerId));
        btn.addEventListener('lostpointercapture', (e) => releasePointer(e.pointerId));
      });

      window.addEventListener('blur', () => this._clearTouchInputs());
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this._clearTouchInputs();
      });
    }

    _trackDoubleTapDash(code) {
      const now = performance.now();
      const checkTap = (keyName, slot, dir) => {
        if (now - this.lastTap[keyName] < 240) {
          const f = this.fighters[slot];
          if (f && this.phase === 'fighting' && ['IDLE', 'MOVE'].includes(f.fsmState) && !f.moveKey && f.y <= 0.05) {
            this._triggerDash(f, dir);
          }
          this.lastTap[keyName] = 0;
        } else {
          this.lastTap[keyName] = now;
        }
      };
      if (code === 'KeyA' || (this.mode !== 'versus_p2' && code === 'ArrowLeft')) checkTap('p1L', 0, -1);
      if (code === 'KeyD' || (this.mode !== 'versus_p2' && code === 'ArrowRight')) checkTap('p1R', 0, 1);
      if (this.mode === 'versus_p2' && code === 'ArrowLeft') checkTap('p2L', 1, -1);
      if (this.mode === 'versus_p2' && code === 'ArrowRight') checkTap('p2R', 1, 1);
    }

    _readHumanInput(slot) {
      const down = this.keysDown;
      const press = this.keysPressed;
      if (slot === 0) {
        const allowArrows = this.mode !== 'versus_p2';
        const tDown = this.touchEnabled ? this.touchDown : null;
        const tPress = this.touchEnabled ? this.touchPressed : null;
        const left = down.has('KeyA') || (allowArrows && down.has('ArrowLeft')) || !!(tDown && tDown.has('left'));
        const right = down.has('KeyD') || (allowArrows && down.has('ArrowRight')) || !!(tDown && tDown.has('right'));
        const up = press.has('KeyW') || (allowArrows && press.has('ArrowUp')) || !!(tPress && tPress.has('up'));
        const downHeld = down.has('KeyS') || (allowArrows && down.has('ArrowDown')) || !!(tDown && (tDown.has('down') || tDown.has('block')));

        return {
          left,
          right,
          up,
          down: downHeld,
          block: downHeld,
          punch: press.has('KeyJ') || !!(tPress && tPress.has('punch')),
          kick: press.has('KeyK') || !!(tPress && tPress.has('kick')),
          aerial: press.has('KeyI') || !!(tPress && tPress.has('aerial')),
          special1: press.has('KeyU') || !!(tPress && tPress.has('special1')),
          ultimate: press.has('Space') || !!(tPress && tPress.has('ultimate'))
        };
      } else {
        const downHeld = down.has('ArrowDown');
        return {
          left: down.has('ArrowLeft'),
          right: down.has('ArrowRight'),
          up: press.has('ArrowUp'),
          down: downHeld,
          block: downHeld || down.has('Slash') || down.has('Numpad3'),
          punch: press.has('Comma') || press.has('Numpad1'),
          kick: press.has('Period') || press.has('Numpad2'),
          aerial: press.has('Quote') || press.has('Numpad5'),
          special1: press.has('Semicolon') || press.has('Numpad4'),
          ultimate: press.has('Enter') || press.has('Numpad0')
        };
      }
    }

    // =========================================================
    // COMBAT ACTIONS & METER SYSTEM
    // =========================================================
    _setFighterState(f, fsmState, duration = 0, moveKey = null) {
      f.fsmState = fsmState;
      f.moveKey = moveKey;
      f.state = (fsmState === 'ATTACK' && moveKey)
        ? moveKey
        : (fsmState === 'HIT' ? 'hitstun' : (fsmState === 'MOVE' ? (moveKey || 'walk') : fsmState.toLowerCase()));
      f.stateToken = (f.stateToken || 0) + 1;
      f.stateTime = 0;
      f.stateDuration = duration;
      f.stateProgress = 0;
      f.hasHitCurrentMove = false;
      if (fsmState !== 'BLOCK') f.blocking = false;
      if (f.rig) f.rig.animFinished = false;
    }

    _triggerDash(f, dir) {
      this._setFighterState(f, 'MOVE', 0.22, 'dash');
      f.walkDir = dir * f.facing >= 0 ? 1 : -1;
      f.vx = dir * 11.4 * f.def.stats.speed;
      window.RajonAudio.playDash();
      this.vfx.spawnSparks(f.x - dir * 0.25, 0.9, 0, f.rig.palette.glow, 8, 4.5, 4);
    }

    _isSwordAttackMove(f, moveName) {
      if (f.id === 'shadow') {
        return ['punch1', 'punch2', 'punch3', 'fwdPunch', 'backPunch', 'uppercut', 'airpunch', 'kick2', 'kick3', 'fwdKick', 'heavyStrike', 'fwdHeavy', 'backHeavy', 'downHeavy', 'fwdAerial', 'downAerial', 'sweep'].includes(moveName);
      }
      if (f.id === 'vanguard') {
        return ['punch2', 'punch3', 'fwdPunch', 'uppercut', 'kick', 'kick2', 'kick3', 'fwdKick', 'heavyStrike', 'fwdHeavy', 'backHeavy', 'downHeavy', 'aerial', 'fwdAerial', 'backAerial', 'downAerial', 'airkick'].includes(moveName);
      }
      return false;
    }

    _startMove(f, moveName, opts = {}) {
      const m = MOVE_DATA[moveName];
      this._setFighterState(f, 'ATTACK', m.duration, moveName);

      const isBladeMove = this._isSwordAttackMove(f, moveName);
      const isPunchFamily = ['punch1', 'punch2', 'punch3', 'fwdPunch', 'backPunch', 'uppercut', 'airpunch'].includes(moveName);
      const isKickFamily = ['kick', 'kick2', 'kick3', 'fwdKick', 'backKick', 'heavyStrike', 'fwdHeavy', 'backHeavy', 'downHeavy', 'sweep'].includes(moveName);
      const isAerialFamily = ['aerial', 'fwdAerial', 'backAerial', 'downAerial'].includes(moveName);

      if (isPunchFamily) {
        if (isBladeMove) {
          window.RajonAudio.playSwordSwing(moveName === 'punch3');
        } else {
          const step = (moveName === 'punch3' || moveName === 'fwdPunch' || moveName === 'uppercut') ? 3 : (moveName === 'punch2' ? 2 : 1);
          window.RajonAudio.playPunchSwing(step);
        }
        if (moveName === 'backPunch') {
          f.vx = -f.facing * 1.4;
        } else if (moveName === 'fwdPunch') {
          f.vx = f.facing * 4.8;
          this.vfx.spawnSparks(f.x + f.facing * 0.35, 1.2, 0.1, f.rig.palette.glowBright, 8, 4.8, 6);
        } else if (moveName === 'uppercut') {
          f.vx = f.facing * 2.2;
          this.vfx.spawnSlashArc(f.x, 1.15, f.facing, f.rig.palette.glowBright, 0.55, 1.25);
        } else if (moveName === 'airpunch') {
          f.vx = f.facing * 5.0;
          this.vfx.spawnSparks(f.x + f.facing * 0.3, f.y + 1.1, 0.1, f.rig.palette.glow, 8, 4.5, 6);
        } else {
          f.vx = f.facing * (moveName === 'punch3' ? 3.4 : 1.7);
        }

        if (f.id === 'shadow') {
          const slashCol = moveName === 'punch1' ? 0xa855f7 : 0x1ee683;
          const tilt = moveName === 'punch1' ? 0.15 : (moveName === 'punch2' ? -0.35 : 0.45);
          this.vfx.spawnSlashArc(f.x, 1.22, f.facing, slashCol, tilt, moveName === 'punch3' ? 1.45 : 1.2);
          if (moveName === 'punch3') {
            this.vfx.spawnGroundShockwave(f.x + f.facing * 0.9, 0, 0xa855f7, 2.8, 0.32);
          }
        } else if (f.id === 'vanguard' && (moveName === 'punch2' || moveName === 'punch3' || moveName === 'fwdPunch')) {
          const slashCol = moveName === 'punch2' ? 0xfbbf24 : 0x38bdf8;
          this.vfx.spawnSlashArc(f.x, 1.24, f.facing, slashCol, moveName === 'punch2' ? 0.2 : -0.3, 1.3);
          this.vfx.spawnShockwave(f.x + f.facing * 0.6, 1.15, 0.15, 0x38bdf8, Math.PI / 2, 1.6, 0.2);
        } else if (f.id === 'rajon' && (moveName === 'punch3' || moveName === 'fwdPunch')) {
          f.vx = f.facing * 4.6;
          this.vfx.spawnShockwave(f.x + f.facing * 0.65, 1.25, 0.15, 0xff9d1c, Math.PI / 2, 2.0, 0.24);
          this.vfx.spawnSparks(f.x + f.facing * 0.4, 1.25, 0.1, 0xffdf70, 8, 5.2, 6);
        } else if (f.id === 'sabil' && (moveName === 'punch2' || moveName === 'punch3' || moveName === 'fwdPunch')) {
          f.vx = f.facing * (moveName === 'punch2' ? 2.4 : 4.8);
          this.vfx.spawnShockwave(f.x + f.facing * 0.65, 1.25, 0.15, 0xff4d6d, Math.PI / 2, 1.9, 0.22);
          this.vfx.spawnSparks(f.x + f.facing * 0.45, 1.25, 0.1, 0xffd166, 9, 5.4, 6);
        }
      } else if (isKickFamily) {
        if (isBladeMove) {
          window.RajonAudio.playSwordSwing(false);
        } else {
          window.RajonAudio.playKickSwing(moveName);
        }
        if (moveName === 'backKick' || moveName === 'backHeavy') {
          f.vx = -f.facing * 2.4;
        } else if (moveName === 'fwdKick' || moveName === 'heavyStrike' || moveName === 'fwdHeavy') {
          f.vx = f.facing * 5.2;
        } else {
          f.vx = f.facing * (moveName === 'sweep' || moveName === 'downHeavy' ? 2.5 : (moveName === 'kick3' ? 3.8 : (moveName === 'kick2' ? 2.8 : 2.1)));
        }
        if (['kick3', 'heavyStrike', 'fwdHeavy', 'backHeavy', 'downHeavy'].includes(moveName)) {
          this.vfx.spawnSlashArc(f.x, 1.25, f.facing, f.rig.palette.glowBright, 0.25, 1.38);
          this.vfx.spawnShockwave(f.x + f.facing * 0.65, 1.15, 0.15, f.rig.palette.glow, Math.PI / 2, 2.2, 0.25);
          if (f.id === 'rajon') {
            this.vfx.spawnGroundShockwave(f.x + f.facing * 0.85, 0, 0xff9d1c, 3.1, 0.34);
          } else if (f.id === 'sabil') {
            this.vfx.spawnGroundShockwave(f.x + f.facing * 0.85, 0, 0xff4d6d, 3.1, 0.34);
          }
        } else if (f.id === 'rajon' && (moveName === 'kick2' || moveName === 'fwdKick')) {
          this.vfx.spawnSlashArc(f.x, 1.25, f.facing, 0xff9d1c, -0.22, 1.32);
        } else if (f.id === 'sabil') {
          this.vfx.spawnSlashArc(f.x, 1.25, f.facing, 0xff4d6d, -0.24, 1.35);
          this.vfx.spawnSparks(f.x + f.facing * 0.5, 1.2, 0.1, 0xffd166, 8, 5.0, 6);
        } else if (f.id === 'vanguard') {
          this.vfx.spawnSlashArc(f.x, 1.2, f.facing, 0xfbbf24, -0.2, 1.35);
          if (moveName === 'kick2' || moveName === 'fwdKick') {
            this.vfx.spawnGroundShockwave(f.x + f.facing * 0.85, 0, 0x38bdf8, 3.0, 0.32);
          }
        } else if (f.id === 'shadow' && (moveName === 'kick2' || moveName === 'fwdKick' || moveName === 'sweep')) {
          this.vfx.spawnGroundShockwave(f.x + f.facing * 0.8, 0, 0x1ee683, 2.6, 0.30);
        }
      } else if (isAerialFamily) {
        if (isBladeMove) {
          window.RajonAudio.playSwordSwing(true);
        } else {
          window.RajonAudio.playKickSwing('airkick');
        }
        if (moveName === 'backAerial') {
          f.vy = f.y <= 0.1 ? 6.8 : Math.max(f.vy, 3.6);
          f.vx = -f.facing * 3.8 * f.def.stats.speed;
        } else if (moveName === 'downAerial') {
          f.vy = f.y <= 0.1 ? 7.8 : Math.max(f.vy, 4.2);
          f.vx = f.facing * 3.2 * f.def.stats.speed;
        } else {
          const isFwd = moveName === 'fwdAerial' || opts.forward;
          f.vy = f.y <= 0.1 ? (isFwd ? 7.1 : 7.4) : Math.max(f.vy, 3.8);
          f.vx = f.facing * (isFwd ? 8.2 : 6.4) * f.def.stats.speed;
        }
        f.y = Math.max(f.y, 0.08);
        this.vfx.spawnSlashArc(f.x, f.y + 1.15, f.facing, f.rig.palette.glowBright, 0.22, 1.38);
        this.vfx.spawnSparks(f.x - f.facing * 0.2, f.y + 0.3, 0.1, f.rig.palette.glow, 10, 5.2, 8);
      } else if (moveName === 'airkick') {
        if (isBladeMove) {
          window.RajonAudio.playSwordSwing(true);
        } else {
          window.RajonAudio.playKickSwing('airkick');
        }
        f.vx = f.facing * 4.5;
        this.vfx.spawnSlashArc(f.x, f.y + 1.0, f.facing, f.rig.palette.glowBright, 0.15, 1.25);
      } else if (moveName === 'special1') {
        if (this.mode !== 'training') {
          f.superMeter = Math.max(0, f.superMeter - SPECIAL_METER_COST);
        }
        f.specialCooldown = SPECIAL_COOLDOWN;
        f.vx = -f.facing * 1.1;
      }
    }

    _startUltimate(f, foe, isFatality = false) {
      f.superMeter = this.mode === 'training' ? 100 : 0;
      f.vx = 0;
      f.vy = 0;
      f.y = 0;
      f.facing = foe.x >= f.x ? 1 : -1;
      f.rig.root.rotation.y = f.facing > 0 ? Math.PI * 0.42 : -Math.PI * 0.42;

      this._setFighterState(f, 'ATTACK', 0.24, 'ult_dash');
      f.ultIsFatality = isFatality;
      f.ultTickIndex = 0;

      if (f.slot === 0) this.stats.ultsUsed++;
      this.hitStop = 0.07;
      window.RajonAudio.playUltCharge();
      document.getElementById('super-vignette').classList.add('active');
      this._showBanner(
        isFatality ? `${f.def.ultName} FATALITY!` : f.def.ultName,
        f.def.name,
        isFatality,
        1250,
        true
      );
      this.vfx.spawnGroundShockwave(f.x, 0, f.rig.palette.glow, 2.8, 0.3);
    }

    _spawnProjectile(f) {
      const pal = f.rig.palette;
      const originX = f.x + f.facing * 0.72;
      const originY = f.y + 1.32;

      const group = new THREE.Group();

      if (f.id === 'valkyrie') {
        const lance = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.14, 0.95, 12),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        lance.rotation.z = Math.PI / 2;
        const aura = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.24, 1.15, 12),
          new THREE.MeshBasicMaterial({ color: pal.glow, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        aura.rotation.z = Math.PI / 2;
        group.add(lance, aura);
      } else if (f.id === 'shadow') {
        const crescent = new THREE.Mesh(
          new THREE.TorusGeometry(0.32, 0.075, 8, 20, Math.PI * 1.1),
          new THREE.MeshBasicMaterial({ color: pal.glowBright })
        );
        crescent.rotation.z = f.facing > 0 ? -Math.PI * 0.55 : Math.PI * 0.45;
        const glowRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.34, 0.14, 8, 20, Math.PI * 1.1),
          new THREE.MeshBasicMaterial({ color: pal.glow, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        glowRing.rotation.z = crescent.rotation.z;
        group.add(crescent, glowRing);
      } else if (f.id === 'sabil') {
        const sun = new THREE.Mesh(
          new THREE.SphereGeometry(0.2, 12, 12),
          new THREE.MeshBasicMaterial({ color: pal.glowBright })
        );
        const corona = new THREE.Mesh(
          new THREE.TorusGeometry(0.32, 0.075, 8, 20),
          new THREE.MeshBasicMaterial({ color: pal.glow, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false })
        );
        group.add(sun, corona);
      } else {
        const core = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        const halo = new THREE.Mesh(
          new THREE.SphereGeometry(0.34, 12, 12),
          new THREE.MeshBasicMaterial({
            color: pal.glow,
            transparent: true,
            opacity: 0.72,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          })
        );
        group.add(core, halo);
      }

      group.position.set(originX, originY, 0.05);
      this.scene.add(group);

      window.RajonAudio.playRepulsorFire();
      this.vfx.spawnSparks(originX, originY, 0.08, pal.glowBright, 14, 5.8, 2);
      this.vfx.spawnShockwave(originX, originY, 0.08, pal.glow, Math.PI / 2, 1.45, 0.18);
      f.vx = -f.facing * 2.4;

      const speed = f.id === 'valkyrie' ? 15.5 : (f.id === 'rajon' ? 15.2 : (f.id === 'sabil' ? 14.8 : (f.id === 'shadow' ? 12.2 : 14.0)));

      this.projectiles.push({
        owner: f,
        mesh: group,
        x: originX,
        y: originY,
        vx: f.facing * speed,
        vy: 0,
        color: pal.glow,
        damage: 30 * f.def.stats.power,
        life: 1.5
      });
    }

    _updateFighter(f, foe, input, dt) {
      if (f.specialCooldown > 0) f.specialCooldown = Math.max(0, f.specialCooldown - dt);
      // Continuous-pressure DPS limiter decays smoothly (~28 HP/sec recovery)
      if (f.recentDamageTaken > 0) {
        f.recentDamageTaken = Math.max(0, f.recentDamageTaken - 28 * dt);
      }

      if (f.comboResetTimer > 0) {
        f.comboResetTimer -= dt;
        if (f.comboResetTimer <= 0) {
          f.comboCounter = 0;
          f.comboDamage = 0;
        }
      }

      const applyGravityAndGround = (emitThud = false) => {
        if (f.y > 0 || f.vy !== 0) {
          f.vy -= GRAVITY * dt;
          f.y += f.vy * dt;
          if (f.y <= 0) {
            f.y = 0;
            f.vy = 0;
            if (emitThud) {
              window.RajonAudio.playFloorThud();
              this.vfx.spawnSparks(f.x, 0.1, 0, 0xaaaaaa, 10, 4, 12);
            }
            return true;
          }
        }
        return false;
      };

      const fsm = f.fsmState;

      // Locked non-combat round states
      if (fsm === 'INTRO' || fsm === 'DIZZY' || fsm === 'VICTORY' || fsm === 'KO') {
        f.stateTime += dt;
        f.stateProgress = Math.min(1, f.stateTime / Math.max(0.01, f.stateDuration));
        applyGravityAndGround(fsm === 'KO');
        f.vx *= Math.pow(0.02, dt);
        f.x = THREE.MathUtils.clamp(f.x + f.vx * dt, -ARENA_HALF_WIDTH, ARENA_HALF_WIDTH);
        f.rig.root.position.set(f.x, f.y, 0);
        return;
      }

      // KNOCKDOWN -> floor completion -> GETUP (if alive) or KO (if defeated)
      if (fsm === 'KNOCKDOWN') {
        f.stateTime += dt;
        f.stateProgress = Math.min(1, f.stateTime / Math.max(0.01, f.stateDuration));
        applyGravityAndGround(true);
        f.vx *= Math.pow(0.02, dt);
        f.x = THREE.MathUtils.clamp(f.x + f.vx * dt, -ARENA_HALF_WIDTH, ARENA_HALF_WIDTH);

        const done = f.y <= 0.02 && (f.rig.animFinished || f.stateTime >= f.stateDuration);
        if (done) {
          f.y = 0;
          f.vy = 0;
          f.vx = 0;
          if (f.hp > 0 && this.phase === 'fighting') {
            if (f.rig.clips.getup) {
              this._setFighterState(f, 'GETUP', 0.72);
            } else {
              this._setFighterState(f, 'IDLE');
            }
          } else {
            this._setFighterState(f, 'KO', 1.0);
          }
        }
        f.rig.root.position.set(f.x, f.y, 0);
        return;
      }

      // GETUP -> transitions strictly back to IDLE on clip completion or safety timer
      if (fsm === 'GETUP') {
        f.stateTime += dt;
        f.stateProgress = Math.min(1, f.stateTime / Math.max(0.01, f.stateDuration));
        applyGravityAndGround(false);
        f.vx *= Math.pow(0.02, dt);
        f.x = THREE.MathUtils.clamp(f.x + f.vx * dt, -ARENA_HALF_WIDTH, ARENA_HALF_WIDTH);
        if (f.rig.animFinished || f.stateTime >= f.stateDuration) {
          f.y = 0;
          f.vy = 0;
          f.vx = 0;
          this._setFighterState(f, 'IDLE');
        }
        f.rig.root.position.set(f.x, f.y, 0);
        return;
      }

      // HIT -> light/medium hitstun stagger -> IDLE
      if (fsm === 'HIT') {
        f.stateTime += dt;
        f.stateProgress = Math.min(1, f.stateTime / Math.max(0.01, f.stateDuration));
        f.vx *= Math.pow(0.08, dt);
        applyGravityAndGround(false);
        f.x = THREE.MathUtils.clamp(f.x + f.vx * dt, -ARENA_HALF_WIDTH, ARENA_HALF_WIDTH);
        if (f.y <= 0.02 && (f.rig.animFinished || f.stateTime >= f.stateDuration)) {
          f.y = 0;
          f.vy = 0;
          f.vx = 0;
          this._setFighterState(f, 'IDLE');
        }
        f.rig.root.position.set(f.x, f.y, 0);
        return;
      }

      // Dash sub-mode inside MOVE
      if (fsm === 'MOVE' && f.moveKey === 'dash') {
        f.stateTime += dt;
        f.stateProgress = Math.min(1, f.stateTime / Math.max(0.01, f.stateDuration));
        applyGravityAndGround(false);
        f.x = THREE.MathUtils.clamp(f.x + f.vx * dt, -ARENA_HALF_WIDTH, ARENA_HALF_WIDTH);
        if (f.stateTime >= f.stateDuration) {
          f.vx = 0;
          this._setFighterState(f, 'IDLE');
        }
        f.rig.root.position.set(f.x, f.y, 0);
        return;
      }

      const forwardHeld = (f.facing > 0 && input.right) || (f.facing < 0 && input.left);
      const backHeld = (f.facing > 0 && input.left) || (f.facing < 0 && input.right);

      // ATTACK (Ultimate stages + Standard & Directional/Chain Moves)
      if (fsm === 'ATTACK') {
        if (['ult_dash', 'ult_rush1', 'ult_rush2', 'ult_finisher'].includes(f.moveKey)) {
          this._updateUltimateSequence(f, foe, dt);
          return;
        }

        const m = MOVE_DATA[f.moveKey];
        if (!m) {
          f.y = 0;
          f.vy = 0;
          f.vx = 0;
          this._setFighterState(f, 'IDLE');
          f.rig.root.position.set(f.x, 0, 0);
          return;
        }

        f.stateTime += dt;
        f.stateProgress = Math.min(1, f.stateTime / m.duration);

        if (f.moveKey === 'special1' && !f.hasHitCurrentMove && f.stateTime >= m.startup) {
          f.hasHitCurrentMove = true;
          this._spawnProjectile(f);
        }

        if (m.damage > 0 && !f.hasHitCurrentMove && f.stateTime >= m.startup && f.stateTime <= m.activeEnd && (!['KNOCKDOWN', 'GETUP', 'KO', 'VICTORY'].includes(foe.fsmState) || this.phase === 'finish_him')) {
          const dx = (foe.x - f.x) * f.facing;
          const dy = Math.abs((foe.y + 0.95) - (f.y + m.hitHeight));
          const inRangeX = dx >= -0.35 && dx <= m.range;
          const inRangeY = dy <= 1.1;
          const dodgedLow = m.hitType === 'low' && foe.y > 0.35;

          if (inRangeX && inRangeY && !dodgedLow) {
            f.hasHitCurrentMove = true;
            this._applyHit(f, foe, { ...m, moveName: f.moveKey });
          }
        }

        // Combo chains: J->J->J, K->K->K, J->K->U->I
        if (f.moveKey === 'punch1' && f.stateTime >= m.startup + 0.07) {
          if (input.punch) { this._startMove(f, 'punch2'); return; }
          if (input.kick) { this._startMove(f, 'kick'); return; }
          if (input.special1) { this._startMove(f, 'heavyStrike'); return; }
          if (input.aerial) { this._startMove(f, 'aerial', { forward: forwardHeld }); return; }
        }
        if (['punch2', 'fwdPunch', 'backPunch', 'uppercut'].includes(f.moveKey) && f.stateTime >= m.startup + 0.07) {
          if (input.punch) { this._startMove(f, 'punch3'); return; }
          if (input.kick) { this._startMove(f, 'kick2'); return; }
          if (input.special1) { this._startMove(f, 'heavyStrike'); return; }
          if (input.aerial) { this._startMove(f, 'aerial', { forward: forwardHeld }); return; }
        }
        if ((f.moveKey === 'kick' || f.moveKey === 'backKick') && f.stateTime >= m.startup + 0.08) {
          if (input.kick) { this._startMove(f, 'kick2'); return; }
          if (input.special1) { this._startMove(f, 'heavyStrike'); return; }
          if (input.aerial) { this._startMove(f, 'aerial', { forward: forwardHeld }); return; }
        }
        if ((f.moveKey === 'kick2' || f.moveKey === 'fwdKick') && f.stateTime >= m.startup + 0.09) {
          if (input.kick) { this._startMove(f, 'kick3'); return; }
          if (input.special1) { this._startMove(f, 'heavyStrike'); return; }
          if (input.aerial) { this._startMove(f, 'aerial', { forward: forwardHeld }); return; }
        }
        if (f.moveKey === 'heavyStrike' && f.stateTime >= m.startup + 0.09 && input.aerial) {
          this._startMove(f, 'aerial', { forward: forwardHeld });
          return;
        }

        applyGravityAndGround(false);
        f.vx *= Math.pow(['aerial', 'fwdAerial', 'backAerial', 'downAerial'].includes(f.moveKey) ? 0.45 : 0.05, dt);
        f.x = THREE.MathUtils.clamp(f.x + f.vx * dt, -ARENA_HALF_WIDTH, ARENA_HALF_WIDTH);

        if ((f.rig.animFinished && f.stateTime >= m.startup) || f.stateTime >= m.duration + 0.02) {
          if (f.y > 0.02) {
            this._setFighterState(f, 'JUMP', 0.55);
          } else {
            f.y = 0;
            f.vy = 0;
            f.vx = 0;
            this._setFighterState(f, 'IDLE');
          }
        }
        f.rig.root.position.set(f.x, f.y, 0);
        return;
      }

      // Facing alignment when grounded & free
      if (f.y <= 0.02) {
        const desiredFacing = foe.x >= f.x ? 1 : -1;
        if (desiredFacing !== f.facing) {
          f.facing = desiredFacing;
          f.rig.root.rotation.y = f.facing > 0 ? Math.PI * 0.42 : -Math.PI * 0.42;
        }
      }

      // Offensive Triggers (Ultimate, U, I, J, K)
      if (input.ultimate && (f.superMeter >= 100 || this.phase === 'finish_him')) {
        this._startUltimate(f, foe, this.phase === 'finish_him');
        return;
      }

      if (input.special1) {
        if (input.down) {
          this._startMove(f, 'downHeavy');
        } else if (forwardHeld) {
          this._startMove(f, 'fwdHeavy');
        } else if (backHeld) {
          this._startMove(f, 'backHeavy');
        } else if (f.specialCooldown <= 0 && (this.mode === 'training' || f.superMeter >= SPECIAL_METER_COST)) {
          this._startMove(f, 'special1');
        } else {
          this._startMove(f, 'heavyStrike');
        }
        return;
      }

      if (input.aerial) {
        if (input.down) {
          this._startMove(f, 'downAerial');
        } else if (forwardHeld) {
          this._startMove(f, 'fwdAerial', { forward: true });
        } else if (backHeld) {
          this._startMove(f, 'backAerial');
        } else {
          this._startMove(f, 'aerial', { forward: false });
        }
        return;
      }

      if (input.punch) {
        if (f.y > 0.25) {
          this._startMove(f, 'airpunch');
        } else if (input.down) {
          this._startMove(f, 'uppercut');
        } else if (forwardHeld) {
          this._startMove(f, 'fwdPunch');
        } else if (backHeld) {
          this._startMove(f, 'backPunch');
        } else {
          this._startMove(f, 'punch1');
        }
        return;
      }

      if (input.kick) {
        if (f.y > 0.25) {
          this._startMove(f, 'airkick');
        } else if (input.down) {
          this._startMove(f, 'sweep');
        } else if (forwardHeld) {
          this._startMove(f, 'fwdKick');
        } else if (backHeld) {
          this._startMove(f, 'backKick');
        } else {
          this._startMove(f, 'kick');
        }
        return;
      }

      // JUMP state: apply gravity & immediate IDLE transition on y <= 0
      if (fsm === 'JUMP' || f.y > 0.02) {
        f.stateTime += dt;
        let airDir = 0;
        if (input.left) airDir -= 1;
        if (input.right) airDir += 1;
        if (airDir !== 0) {
          f.vx = airDir * 4.55 * f.def.stats.speed;
        }
        const landed = applyGravityAndGround(false);
        f.x = THREE.MathUtils.clamp(f.x + f.vx * dt, -ARENA_HALF_WIDTH, ARENA_HALF_WIDTH);
        if (landed || f.y <= 0) {
          f.y = 0;
          f.vy = 0;
          f.vx = 0;
          this._setFighterState(f, 'IDLE');
        } else if (f.fsmState !== 'JUMP') {
          this._setFighterState(f, 'JUMP', 0.78);
        }
        f.rig.root.position.set(f.x, f.y, 0);
        return;
      }

      // Grounded JUMP start
      if (input.up) {
        f.vy = 10.6;
        f.y = 0.04;
        f.walkHoldTime = 0;
        f.backHoldTime = 0;
        f.isRunning = false;
        f.isRunningBack = false;
        window.RajonAudio.playJump();
        this._setFighterState(f, 'JUMP', 0.78);
        f.rig.root.position.set(f.x, f.y, 0);
        return;
      }

      // BLOCK
      if (input.block) {
        const wasBlocking = f.fsmState === 'BLOCK';
        if (!wasBlocking) {
          f.blockVariant = ((f.blockVariant || 0) + 1) % 3;
          f.useAltBlock = f.blockVariant === 1;
          this._setFighterState(f, 'BLOCK');
        }
        f.blocking = true;
        f.vx = 0;
        f.walkHoldTime = 0;
        f.backHoldTime = 0;
        f.isRunning = false;
        f.isRunningBack = false;
        f.rig.root.position.set(f.x, 0, 0);
        return;
      }

      // MOVE (walk forward/back & sprint) vs IDLE
      let moveDir = 0;
      if (input.left) moveDir -= 1;
      if (input.right) moveDir += 1;

      if (moveDir !== 0) {
        f.walkDir = moveDir * f.facing >= 0 ? 1 : -1;
        if (f.walkDir > 0) {
          f.walkHoldTime += dt;
          f.backHoldTime = 0;
        } else {
          f.backHoldTime += dt;
          f.walkHoldTime = 0;
        }
        f.isRunning = f.walkHoldTime > 0.35;
        f.isRunningBack = f.backHoldTime > 0.35;
        const moveSpeed = (f.isRunning ? 5.95 : (f.isRunningBack ? 5.25 : 4.55)) * f.def.stats.speed;
        f.vx = moveDir * moveSpeed;
        f.x = THREE.MathUtils.clamp(f.x + f.vx * dt, -ARENA_HALF_WIDTH, ARENA_HALF_WIDTH);
        if (f.fsmState !== 'MOVE' || f.moveKey !== null) {
          this._setFighterState(f, 'MOVE');
        }
      } else {
        f.vx = 0;
        f.walkHoldTime = 0;
        f.backHoldTime = 0;
        f.isRunning = false;
        f.isRunningBack = false;
        if (f.fsmState !== 'IDLE') {
          this._setFighterState(f, 'IDLE');
        }
      }

      f.y = 0;
      f.vy = 0;
      f.rig.root.position.set(f.x, 0, 0);
    }

    _updateUltimateSequence(f, foe, dt) {
      f.stateTime += dt;
      f.stateProgress = Math.min(1, f.stateTime / Math.max(0.01, f.stateDuration));

      if (f.moveKey === 'ult_dash') {
        const dx = foe.x - f.x;
        f.facing = dx >= 0 ? 1 : -1;
        f.rig.root.rotation.y = f.facing > 0 ? Math.PI * 0.42 : -Math.PI * 0.42;

        const dashSpeed = f.id === 'valkyrie' ? 24.0 : 20.5;
        f.x = THREE.MathUtils.clamp(f.x + f.facing * dashSpeed * dt, -ARENA_HALF_WIDTH, ARENA_HALF_WIDTH);
        f.y = 0;
        f.rig.root.position.set(f.x, 0, 0);

        if (f.id === 'valkyrie') {
          this.vfx.spawnAfterimage(f.x - f.facing * 0.35, 0, 0x22d3ff, 2);
          if (Math.random() < 0.65) {
            this.vfx.spawnLightningArc(f.x, 1.1, f.x - f.facing * 1.4, 0.8 + Math.random() * 0.7, 0x7df9ff);
          }
        } else if (f.id === 'shadow') {
          this.vfx.spawnSparks(f.x - f.facing * 0.3, 1.0, 0, 0xa855f7, 3, 4.5, 4);
          this.vfx.spawnSparks(f.x - f.facing * 0.3, 0.9, 0, 0x1ee683, 2, 4.0, 4);
        } else if (f.id === 'vanguard') {
          this.vfx.spawnAfterimage(f.x - f.facing * 0.3, 0, 0x38bdf8, 2);
          this.vfx.spawnSparks(f.x - f.facing * 0.3, 1.0, 0, 0xfbbf24, 3, 4.5, 4);
        } else if (f.id === 'sabil') {
          this.vfx.spawnAfterimage(f.x - f.facing * 0.3, 0, 0xff4d6d, 2);
          this.vfx.spawnSparks(f.x - f.facing * 0.3, 1.0, 0, 0xffd166, 4, 4.8, 4);
        } else {
          this.vfx.spawnAfterimage(f.x - f.facing * 0.3, 0, 0xff9d1c, 2);
          this.vfx.spawnSparks(f.x - f.facing * 0.3, 1.0, 0, 0xffe07d, 3, 4.5, 4);
        }

        const reached = Math.abs(foe.x - f.x) <= 1.32;
        if (reached || f.stateTime >= f.stateDuration) {
          const rushDur = f.id === 'phantom' ? 0.64 : (f.id === 'sabil' ? 0.56 : ((f.id === 'rajon' || f.id === 'valkyrie') ? 0.48 : 0.42));
          this._setFighterState(f, 'ATTACK', rushDur, 'ult_rush1');
          f.ultTickIndex = 0;
          if (f.id === 'shadow' || f.id === 'vanguard') {
            window.RajonAudio.playSwordSwing(false);
          } else {
            window.RajonAudio.playDash();
          }
        }
        return;
      }

      if (f.moveKey === 'ult_rush1') {
        const dx = foe.x - f.x;
        f.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) > 1.38) {
          f.x = THREE.MathUtils.clamp(f.x + f.facing * 8.5 * dt, -ARENA_HALF_WIDTH, ARENA_HALF_WIDTH);
        }

        const hitTimes = f.id === 'phantom' ? [0.14, 0.32, 0.50] : (f.id === 'sabil' ? [0.12, 0.28, 0.44] : ((f.id === 'valkyrie' || f.id === 'rajon') ? [0.14, 0.34] : [0.20]));
        if (f.ultTickIndex < hitTimes.length && f.stateTime >= hitTimes[f.ultTickIndex]) {
          f.ultTickIndex++;
          if (Math.abs(foe.x - f.x) <= 2.35 && Math.abs(foe.y - f.y) <= 1.8) {
            const dmg = f.id === 'shadow' ? 32 : 24;
            this._applyHit(f, foe, {
              damage: (f.ultIsFatality ? 260 : dmg) * f.def.stats.power,
              hitType: 'mid',
              hitstun: 0.38,
              knockback: 0.85,
              heavy: true,
              isSuper: true,
              ultStep: f.ultTickIndex
            });
            if (f.id === 'valkyrie') {
              this.vfx.spawnLightningArc(f.x + f.facing * 0.4, 1.25, foe.x, foe.y + 1.15, 0x22d3ff);
            } else if (f.id === 'shadow') {
              this.vfx.spawnSlashArc(f.x, 1.15, f.facing, 0xa855f7, 0.15, 1.25);
            } else if (f.id === 'vanguard') {
              this.vfx.spawnSlashArc(f.x, 1.2, f.facing, 0xfbbf24, 0.2, 1.35);
              this.vfx.spawnSparks(foe.x, foe.y + 1.2, 0.2, 0x38bdf8, 14, 7.2, 10);
            } else {
              this.vfx.spawnSparks(foe.x, foe.y + 1.25, 0.2, f.rig.palette.glowBright, 16, 7.5, 10);
            }
          }
        }

        if (f.stateTime >= f.stateDuration) {
          const nextStage = f.id === 'phantom' ? 'ult_finisher' : 'ult_rush2';
          const nextDur = f.id === 'phantom' ? 0.58 : (f.id === 'sabil' ? 0.44 : (f.id === 'rajon' ? 0.42 : (f.id === 'valkyrie' ? 0.38 : 0.46)));
          this._setFighterState(f, 'ATTACK', nextDur, nextStage);
          f.ultTickIndex = 0;
          if (f.id === 'shadow' || f.id === 'vanguard') {
            window.RajonAudio.playSwordSwing(true);
          } else {
            window.RajonAudio.playKickSwing('kick2');
          }
        }
        f.y = 0;
        f.vy = 0;
        f.rig.root.position.set(f.x, 0, 0);
        return;
      }

      if (f.moveKey === 'ult_rush2') {
        const dx = foe.x - f.x;
        f.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) > 1.4) {
          f.x = THREE.MathUtils.clamp(f.x + f.facing * 8.5 * dt, -ARENA_HALF_WIDTH, ARENA_HALF_WIDTH);
        }

        const hitAt = f.id === 'valkyrie' ? 0.18 : ((f.id === 'rajon' || f.id === 'sabil') ? 0.20 : 0.22);
        if (f.ultTickIndex === 0 && f.stateTime >= hitAt) {
          f.ultTickIndex = 1;
          if (Math.abs(foe.x - f.x) <= 2.45 && Math.abs(foe.y - f.y) <= 1.8) {
            this._applyHit(f, foe, {
              damage: (f.ultIsFatality ? 280 : (f.id === 'shadow' ? 36 : ((f.id === 'rajon' || f.id === 'sabil') ? 34 : 30))) * f.def.stats.power,
              hitType: 'mid',
              hitstun: 0.42,
              knockback: 1.0,
              heavy: true,
              isSuper: true,
              ultStep: 2
            });
            if (f.id === 'valkyrie') {
              this.vfx.spawnLightningArc(f.x + f.facing * 0.4, 1.15, foe.x, foe.y + 1.2, 0x7df9ff);
            } else if (f.id === 'rajon') {
              this.vfx.spawnSlashArc(f.x, 1.28, f.facing, 0xff9d1c, -0.25, 1.4);
              this.vfx.spawnShockwave(foe.x, foe.y + 1.15, 0.2, 0xffdf70, Math.PI / 2, 2.3, 0.24);
            } else if (f.id === 'sabil') {
              this.vfx.spawnSlashArc(f.x, 1.28, f.facing, 0xff4d6d, -0.28, 1.45);
              this.vfx.spawnShockwave(foe.x, foe.y + 1.15, 0.2, 0xffd166, Math.PI / 2, 2.4, 0.26);
            } else if (f.id === 'vanguard') {
              this.vfx.spawnSlashArc(f.x, 1.25, f.facing, 0x38bdf8, -0.3, 1.45);
              this.vfx.spawnShockwave(foe.x, foe.y + 1.1, 0.2, 0xfbbf24, Math.PI / 2, 2.2, 0.25);
            } else {
              this.vfx.spawnSlashArc(f.x, 1.25, f.facing, 0x1ee683, -0.35, 1.45);
            }
          }
        }

        if (f.stateTime >= f.stateDuration) {
          const finDur = f.id === 'valkyrie' ? 0.54 : ((f.id === 'rajon' || f.id === 'sabil') ? 0.62 : 0.60);
          this._setFighterState(f, 'ATTACK', finDur, 'ult_finisher');
          f.ultTickIndex = 0;
          if (f.id === 'shadow' || f.id === 'vanguard') {
            window.RajonAudio.playSwordSwing(true);
          } else {
            window.RajonAudio.playKickSwing('kick3');
          }
        }
        f.y = 0;
        f.vy = 0;
        f.rig.root.position.set(f.x, 0, 0);
        return;
      }

      if (f.moveKey === 'ult_finisher') {
        const dx = foe.x - f.x;
        f.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) > 1.45 && f.stateTime < 0.25) {
          f.x = THREE.MathUtils.clamp(f.x + f.facing * 7.5 * dt, -ARENA_HALF_WIDTH, ARENA_HALF_WIDTH);
        }

        this.cameraOverride = {
          x: (f.x + foe.x) * 0.5,
          y: 1.85,
          z: 6.2,
          lookX: (f.x + foe.x) * 0.5,
          lookY: 1.25
        };

        const finAt = f.id === 'valkyrie' ? 0.24 : 0.27;
        if (f.ultTickIndex === 0 && f.stateTime >= finAt) {
          f.ultTickIndex = 1;
          window.RajonAudio.playUltFinisher(f.id);
          this._flashScreen(0.55, f.def.accent);
          this.shakeMag = (f.id === 'shadow' || f.id === 'rajon' || f.id === 'sabil') ? 0.58 : 0.48;

          if (f.id === 'rajon') {
            this.vfx.spawnGroundShockwave(foe.x, 0, 0xff9d1c, 5.8, 0.48);
            this.vfx.spawnGroundShockwave(f.x + f.facing * 0.7, 0, 0xffdf70, 4.2, 0.36);
            this.vfx.spawnSlashArc(f.x, 1.38, f.facing, 0xffdf70, 0.35, 1.5);
          } else if (f.id === 'sabil') {
            this.vfx.spawnGroundShockwave(foe.x, 0, 0xff4d6d, 5.8, 0.48);
            this.vfx.spawnGroundShockwave(f.x + f.facing * 0.7, 0, 0xffd166, 4.4, 0.38);
            this.vfx.spawnSlashArc(f.x, 1.38, f.facing, 0xffd166, 0.38, 1.55);
          } else if (f.id === 'phantom') {
            this.vfx.spawnGroundShockwave(f.x + f.facing * 0.8, 0, 0x38bdf8, 5.2, 0.44);
            this.vfx.spawnSlashArc(f.x, 1.35, f.facing, 0x93e2ff, 0.25, 1.35);
          } else if (f.id === 'valkyrie') {
            this.vfx.spawnGroundShockwave(f.x + f.facing * 0.8, 0, 0x22d3ff, 5.4, 0.44);
            this.vfx.spawnShockwave(foe.x, foe.y + 1.2, 0.2, 0x7df9ff, Math.PI / 2, 3.4, 0.35);
            this.vfx.spawnLightningArc(f.x, 1.4, foe.x, foe.y + 1.3, 0xffffff);
            this.vfx.spawnLightningArc(foe.x - 0.8, 2.6, foe.x + 0.4, 0.2, 0x22d3ff);
          } else if (f.id === 'vanguard') {
            this.vfx.spawnGroundShockwave(foe.x, 0, 0xfbbf24, 5.8, 0.48);
            this.vfx.spawnGroundShockwave(foe.x, 0, 0x38bdf8, 4.2, 0.36);
            this.vfx.spawnSlashArc(f.x, 1.4, f.facing, 0x38bdf8, 0.45, 1.55);
          } else {
            this.vfx.spawnDarkRift(foe.x, 0);
            this.vfx.spawnGroundShockwave(foe.x, 0, 0xa855f7, 5.6, 0.48);
          }

          if (Math.abs(foe.x - f.x) <= 2.65 && Math.abs(foe.y - f.y) <= 2.1) {
            const finDmg = (f.id === 'shadow' || f.id === 'rajon') ? 68 : ((f.id === 'vanguard' || f.id === 'sabil') ? 66 : (f.id === 'phantom' ? 64 : 58));
            this._applyHit(f, foe, {
              damage: (f.ultIsFatality ? 550 : finDmg) * f.def.stats.power,
              hitType: 'mid',
              hitstun: 0.55,
              knockback: f.id === 'shadow' ? 8.8 : 7.6,
              launchY: f.id === 'shadow' ? 5.2 : 7.4,
              knockdown: true,
              heavy: true,
              isSuper: true,
              isUltFinisher: true
            });
            this.hitStop = 0.11;
          }
        }

        if (f.stateTime >= f.stateDuration) {
          this.cameraOverride = null;
          document.getElementById('super-vignette').classList.remove('active');
          f.y = 0;
          f.vy = 0;
          f.vx = 0;
          this._setFighterState(f, 'IDLE');
        }
        f.rig.root.position.set(f.x, 0, 0);
      }
    }

    _applyHit(attacker, defender, move) {
      const blocked = !move.isSuper && defender.blocking && move.hitType !== 'overhead';

      const hitX = (attacker.x + defender.x) * 0.5;
      const hitY = defender.y + (move.hitType === 'low' ? 0.35 : 1.25);

      if (blocked && this.phase !== 'finish_him') {
        // Blocking cleanly reduces incoming normal damage (light jabs chip 4%, heavy/specials chip 15%)
        const chipFactor = (move.heavy || move.isProjectile) ? 0.15 : 0.04;
        const chip = move.damage * chipFactor;
        defender.hp = Math.max(1, defender.hp - chip);
        defender.vx = attacker.facing * (move.knockback * 0.5);
        attacker.superMeter = Math.min(100, attacker.superMeter + 4);
        defender.superMeter = Math.min(100, defender.superMeter + 5);
        window.RajonAudio.playBlock(defender.id === 'vanguard');
        this.vfx.spawnSparks(hitX, hitY, 0.15, 0x88d4ff, 10, 5.2, 10);
        this.hitStop = 0.032;
        return;
      }

      // Combo Damage Proration + Continuous-Pressure Scaling (>=30s minimum full-bar drain)
      const hitIndex = attacker.comboCounter; // 0 for first hit, 1 for 2nd, etc.
      let comboScale = 1.0;
      if (hitIndex === 1) comboScale = 0.88;
      else if (hitIndex === 2) comboScale = 0.78;
      else if (hitIndex === 3) comboScale = 0.66;
      else if (hitIndex === 4) comboScale = 0.55;
      else if (hitIndex >= 5) comboScale = Math.max(0.35, 0.55 - (hitIndex - 4) * 0.05);

      if (move.isSuper) {
        comboScale = Math.max(0.68, comboScale);
      }

      let pressureScale = 1.0;
      if (!move.isSuper && defender.recentDamageTaken > 65) {
        const excess = defender.recentDamageTaken - 65;
        pressureScale = Math.max(0.42, 1.0 - excess / 140);
      }

      const rawDmg = move.damage * attacker.def.stats.power;
      const dmg = Math.max(2, rawDmg * comboScale * pressureScale);
      defender.hp = Math.max(0, defender.hp - dmg);
      defender.recentDamageTaken += dmg;

      if (!move.isSuper) {
        if (!move.isProjectile) {
          attacker.superMeter = Math.min(100, attacker.superMeter + METER_GAIN_ON_HIT);
        } else {
          attacker.superMeter = Math.min(100, attacker.superMeter + 10);
        }
        defender.superMeter = Math.min(100, defender.superMeter + METER_GAIN_ON_DAMAGE);
      }

      attacker.comboCounter++;
      attacker.comboDamage += (dmg / defender.maxHp) * 100;
      attacker.comboResetTimer = 1.4;
      if (attacker.slot === 0) {
        this.stats.maxComboP1 = Math.max(this.stats.maxComboP1, attacker.comboCounter);
      }

      const mName = move.moveName || '';
      if (move.isUltFinisher) {
        // Finisher boom already triggered via playUltFinisher(attacker.id)
      } else if (move.isSuper) {
        window.RajonAudio.playUltHit(move.ultStep || 1, attacker.id);
      } else if (move.isProjectile) {
        window.RajonAudio.playRepulsorHit();
      } else if (['aerial', 'fwdAerial', 'backAerial', 'downAerial'].includes(mName)) {
        if (this._isSwordAttackMove(attacker, mName)) {
          window.RajonAudio.playSwordHit(false);
        } else {
          window.RajonAudio.playKickHit(false);
        }
      } else if (this._isSwordAttackMove(attacker, mName)) {
        window.RajonAudio.playSwordHit(false);
      } else if (['kick', 'kick2', 'kick3', 'fwdKick', 'backKick', 'heavyStrike', 'fwdHeavy', 'backHeavy', 'downHeavy', 'sweep', 'airkick'].includes(mName)) {
        window.RajonAudio.playKickHit(false);
      } else {
        const step = (mName === 'punch3' || mName === 'fwdPunch' || mName === 'uppercut') ? 3 : (mName === 'punch2' ? 2 : 1);
        window.RajonAudio.playPunchHit(step);
      }

      if (defender.hp > 0) {
        window.RajonAudio.playHurt(!!move.heavy, !!move.knockdown, defender.id);
      }
      this.vfx.spawnSparks(hitX, hitY, 0.18, attacker.rig.palette.glowBright, move.heavy ? 20 : 12, move.heavy ? 7.8 : 5.2, 14);
      if (move.heavy) {
        this.vfx.spawnShockwave(hitX, hitY, 0.18, attacker.rig.palette.glow, Math.PI / 2, 1.9, 0.22);
        this.shakeMag = Math.max(this.shakeMag, move.isSuper ? 0.36 : 0.22);
        this.hitStop = move.isSuper ? 0.045 : 0.068;
      } else {
        this.shakeMag = Math.max(this.shakeMag, 0.09);
        this.hitStop = 0.036;
      }

      defender.vx = attacker.facing * move.knockback;
      if (move.launchY) {
        defender.vy = move.launchY;
        defender.y = Math.max(defender.y, 0.1);
      }

      if (this.phase === 'finish_him') {
        this._completeFatality(attacker, defender);
        return;
      }

      if (defender.hp <= 0) {
        this._handleZeroHealth(attacker, defender);
      } else if (move.knockdown) {
        defender.useAltHit = Boolean(move.isUltFinisher);
        this._setFighterState(defender, 'KNOCKDOWN', 0.88);
      } else {
        defender.useAltHit = Boolean(move.heavy);
        this._setFighterState(defender, 'HIT', move.hitstun);
      }

      if (this.mode === 'training' && defender.hp <= 150) {
        defender.hp = defender.maxHp;
      }
    }

    _handleZeroHealth(winner, loser) {
      if (this.mode === 'training') {
        loser.hp = loser.maxHp;
        return;
      }

      if (winner.roundsWon >= 1 && this.phase === 'fighting') {
        this.phase = 'finish_him';
        this.phaseTimer = 4.6;
        loser.hp = 1;
        this._setFighterState(loser, 'DIZZY', 5.0);
        loser.vx = 0;
        loser.vy = 0;
        loser.y = 0;
        window.RajonAudio.playFinishHim();
        this._showBanner('FINISH THEM!', 'UNLEASH YOUR FINISHER', true, 2200);
        document.getElementById('finisher-prompt').classList.add('show');
        return;
      }

      this._koDefender(winner, loser);
    }

    _completeFatality(winner, loser) {
      document.getElementById('finisher-prompt').classList.remove('show');
      loser.hp = 0;
      this._setFighterState(loser, 'KO', 1.1);
      loser.vx = winner.facing * 8.5;
      loser.vy = 5.5;
      this.hitStop = 0.14;
      this.shakeMag = 0.55;
      this._flashScreen(0.85, '#ff3b30');
      window.RajonAudio.playFatality();
      this.vfx.spawnSparks(loser.x, loser.y + 1.1, 0.2, winner.rig.palette.glowBright, 42, 10, 14);
      this.vfx.spawnShockwave(loser.x, loser.y + 1.1, 0.2, 0xff2a44, Math.PI / 2, 4.2, 0.45);
      this._showBanner('FATALITY!', `${winner.def.name} WINS`, true, 2600);
      this._endRound(winner, true);
    }

    _koDefender(winner, loser) {
      document.getElementById('finisher-prompt').classList.remove('show');
      loser.hp = 0;
      this._setFighterState(loser, 'KO', 1.1);
      loser.vx = winner.facing * 6.5;
      loser.vy = 4.2;
      this.hitStop = 0.12;
      this.shakeMag = 0.42;
      this._flashScreen(0.55, '#fff4cf');
      window.RajonAudio.playKO();
      this._showBanner('K.O.!', `${winner.def.name} TAKES THE ROUND`, false, 2000);
      this._endRound(winner, false);
    }

    _endRound(winner, wasFatality) {
      this.phase = 'round_over';
      this.phaseTimer = wasFatality ? 3.1 : 2.3;
      winner.roundsWon++;
      this._setFighterState(winner, 'VICTORY', 2.2);
      this._updateHUD();
    }

    _updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.mesh.position.set(p.x, p.y, 0.05);

        if (Math.random() < 0.7) {
          this.vfx.spawnSparks(p.x, p.y, 0.05, p.color, 1, 1.5, 0);
        }

        const foe = p.owner.slot === 0 ? this.fighters[1] : this.fighters[0];
        const foeCenterY = foe.y + 1.05;
        const hitX = Math.abs(p.x - foe.x) < 0.58;
        const hitY = Math.abs(p.y - foeCenterY) < 0.9;

        if (hitX && hitY && !['KO', 'KNOCKDOWN'].includes(foe.fsmState)) {
          window.RajonAudio.playRepulsorHit();
          this._applyHit(p.owner, foe, {
            damage: p.damage,
            hitType: 'mid',
            hitstun: 0.36,
            knockback: 4.5,
            launchY: 2.4,
            knockdown: true,
            heavy: true,
            isProjectile: true
          });
          this.vfx.spawnShockwave(p.x, p.y, 0.1, p.color, Math.PI / 2, 1.8, 0.2);
          this.scene.remove(p.mesh);
          this.projectiles.splice(i, 1);
          continue;
        }

        if (p.life <= 0 || Math.abs(p.x) > ARENA_HALF_WIDTH + 2.5) {
          this.scene.remove(p.mesh);
          this.projectiles.splice(i, 1);
        }
      }
    }

    _resolvePushboxes() {
      const [f1, f2] = this.fighters;
      if (!f1 || !f2) return;
      if (Math.abs(f1.y - f2.y) > 0.72) return;
      const minSep = 0.96;
      const dist = Math.abs(f1.x - f2.x);
      if (dist < minSep) {
        const push = (minSep - dist) * 0.5;
        const dir = f1.x <= f2.x ? -1 : 1;
        f1.x = THREE.MathUtils.clamp(f1.x + dir * push, -ARENA_HALF_WIDTH, ARENA_HALF_WIDTH);
        f2.x = THREE.MathUtils.clamp(f2.x - dir * push, -ARENA_HALF_WIDTH, ARENA_HALF_WIDTH);
      }
    }

    // =========================================================
    // HUD & CAMERA
    // =========================================================
    _updateHUD() {
      const [f1, f2] = this.fighters;
      if (!f1 || !f2) return;

      const updateSide = (f, pTag, comboElId) => {
        const pct = Math.max(0, (f.hp / f.maxHp) * 100);
        const hFill = document.getElementById(`hud-${pTag}-health`);
        const hTrail = document.getElementById(`hud-${pTag}-trail`);
        hFill.style.width = `${pct}%`;
        hTrail.style.width = `${pct}%`;
        hFill.classList.toggle('low', pct <= 25);

        const superPct = Math.floor(f.superMeter);
        const sFill = document.getElementById(`hud-${pTag}-super`);
        sFill.style.width = `${superPct}%`;
        sFill.classList.toggle('ready', superPct >= 100);
        document.getElementById(`hud-${pTag}-super-label`).textContent =
          superPct >= 100 ? 'ULTIMATE READY [SPACE]' : `SUPER METER ${superPct}%`;

        document.getElementById(`hud-${pTag}-super-ready`).classList.toggle('show', superPct >= 100);

        const medallions = document.getElementById(`hud-${pTag}-rounds`).children;
        for (let i = 0; i < medallions.length; i++) {
          medallions[i].classList.toggle('won', i < f.roundsWon);
        }

        const comboBox = document.getElementById(comboElId);
        if (f.comboCounter >= 2 && f.comboResetTimer > 0) {
          comboBox.classList.add('visible');
          comboBox.querySelector('.combo-num').textContent = f.comboCounter;
          comboBox.querySelector('.combo-dmg').textContent = `${Math.round(f.comboDamage)}% DMG`;
        } else {
          comboBox.classList.remove('visible');
        }
      };

      updateSide(f1, 'p1', 'combo-p1');
      updateSide(f2, 'p2', 'combo-p2');

      if (this.touchEnabled) {
        const ultBtn = document.getElementById('touch-btn-ult');
        if (ultBtn) ultBtn.classList.toggle('ready', f1.superMeter >= 100);
        const spBtn = document.getElementById('touch-btn-special');
        if (spBtn) spBtn.classList.toggle('disabled', f1.superMeter < SPECIAL_METER_COST || f1.specialCooldown > 0);
      }
      let timerText = 'INF';
      if (this.mode !== 'training') {
        const sec = Math.max(0, Math.ceil(this.remainingSeconds));
        const mm = String(Math.floor(sec / 60)).padStart(2, '0');
        const ss = String(sec % 60).padStart(2, '0');
        timerText = this.overtimeActive ? `OT ${mm}:${ss}` : `${mm}:${ss}`;
      }
      if (this._lastTimerText !== timerText) {
        this._lastTimerText = timerText;
        document.getElementById('hud-timer').textContent = timerText;
      }
    }

    _updateCamera(dt, time) {
      if (this.phase === 'attract' || !this.fighters[0] || !this.fighters[1]) {
        const angle = time * 0.2;
        this.camera.position.set(Math.sin(angle) * 3.2, 2.5, 9.6);
        this.camera.lookAt(0, 1.35, 0);
        return;
      }

      if (this.cameraOverride) {
        const c = this.cameraOverride;
        const zTarget = this.camera.aspect < 1.0
          ? c.z * Math.min(1.55, 1.0 / Math.max(0.55, this.camera.aspect))
          : c.z;
        this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, c.x, dt * 10);
        this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, c.y, dt * 10);
        this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, zTarget, dt * 10);
        this.camera.lookAt(c.lookX, c.lookY, 0);
        return;
      }

      const [f1, f2] = this.fighters;
      const midX = (f1.x + f2.x) * 0.5;
      const span = Math.abs(f1.x - f2.x);
      let targetZ = THREE.MathUtils.clamp(7.2 + span * 0.54, 7.4, 12.2);
      if (this.camera.aspect < 1.0) {
        const portraitScale = Math.min(1.75, 1.05 / Math.max(0.5, this.camera.aspect));
        targetZ *= portraitScale;
      }
      const targetY = 2.15 + Math.max(f1.y, f2.y) * 0.35;

      this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, midX, dt * 7);
      this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetY, dt * 7);
      this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetZ, dt * 6);

      let shakeX = 0;
      let shakeY = 0;
      if (this.shakeMag > 0.005) {
        shakeX = (Math.random() - 0.5) * this.shakeMag;
        shakeY = (Math.random() - 0.5) * this.shakeMag;
        this.shakeMag *= Math.pow(0.015, dt);
      } else {
        this.shakeMag = 0;
      }

      this.camera.position.x += shakeX;
      this.camera.position.y += shakeY;
      this.camera.lookAt(midX + shakeX * 0.5, 1.35 + shakeY * 0.5, 0);
    }

    // =========================================================
    // MAIN 60FPS LOOP
    // =========================================================
    _loop(now) {
      requestAnimationFrame((t) => this._loop(t));
      const rawDt = Math.max(0, Math.min(0.05, (now - this.lastTime) / 1000));
      this.lastTime = now;
      const timeSec = now / 1000;

      const movesOpen = document.getElementById('moves-modal')?.classList.contains('show');
      if (this.paused || movesOpen) {
        this.renderer.render(this.scene, this.camera);
        return;
      }

      if (this.stage) this.stage.update(rawDt);

      if (this.hitStop > 0) {
        this.hitStop -= rawDt;
        this.vfx.update(rawDt * 0.35);
        this._updateCamera(rawDt, timeSec);
        this.renderer.render(this.scene, this.camera);
        this.keysPressed.clear();
        this.touchPressed.clear();
        return;
      }

      const [f1, f2] = this.fighters;

      if (this.phase !== 'attract' && f1 && f2) {
        if (this.phase === 'intro') {
          this.phaseTimer -= rawDt;
          f1.stateTime += rawDt;
          f2.stateTime += rawDt;
          if (this.phaseTimer <= 0) {
            this._setFighterState(f1, 'IDLE');
            this._setFighterState(f2, 'IDLE');
            this.phase = 'fighting';
          }
        } else if (this.phase === 'fighting') {
          if (this.mode !== 'training' && this.screen === 'fight' && !this.isLoadingModels) {
            this.stats.roundTimeTotal += rawDt;
            const prevWhole = Math.max(0, Math.ceil(this.remainingSeconds));
            this.remainingSeconds = Math.max(0, this.remainingSeconds - rawDt);
            const curWhole = Math.max(0, Math.ceil(this.remainingSeconds));
            if (curWhole < prevWhole && curWhole > 0 && curWhole <= 10) {
              window.RajonAudio.playTimerWarning(curWhole <= 3);
            }
            if (this.remainingSeconds <= 0) {
              if (!this.overtimeActive) {
                if (Math.abs(f1.hp - f2.hp) < 1) {
                  // Tied at 02:00 -> Enter Overtime up to 03:00 cap!
                  this.overtimeActive = true;
                  this.remainingSeconds = MAX_OVERTIME_SECONDS;
                  this._lastTimerText = '';
                  document.getElementById('hud-round-text').textContent = `ROUND ${this.roundNumber} OT`;
                  this._showBanner('OVERTIME!', 'NEXT ADVANTAGE OR 03:00 CAP', true, 1400);
                  window.RajonAudio.playFightHorn();
                } else {
                  const winner = f1.hp >= f2.hp ? f1 : f2;
                  this._showBanner('TIME OVER', `${winner.def.name} WINS ON HEALTH`, false, 2000);
                  this._endRound(winner, false);
                }
              } else {
                const winner = f1.hp >= f2.hp ? f1 : f2;
                this._showBanner('03:00 CAP REACHED', `${winner.def.name} TAKES THE DECISION`, false, 2000);
                this._endRound(winner, false);
              }
            }
          }

          const in1 = this._readHumanInput(0);
          let in2;
          if (this.mode === 'versus_p2') {
            in2 = this._readHumanInput(1);
          } else if (this.mode === 'training') {
            in2 = { left: false, right: false, up: false, down: false, block: false, punch: false, kick: false, special1: false, ultimate: false };
          } else {
            in2 = this.ai.update(rawDt, f2, f1, this.projectiles);
          }

          this._updateFighter(f1, f2, in1, rawDt);
          this._updateFighter(f2, f1, in2, rawDt);
          this._resolvePushboxes();
          this._updateProjectiles(rawDt);
        } else if (this.phase === 'finish_him') {
          this.phaseTimer -= rawDt;
          const winner = f1.hp > f2.hp ? f1 : f2;
          const loser = winner === f1 ? f2 : f1;
          const wInput = winner.slot === 0
            ? this._readHumanInput(0)
            : (this.mode === 'versus_p2' ? this._readHumanInput(1) : this.ai.update(rawDt, winner, loser, this.projectiles));
          this._updateFighter(winner, loser, wInput, rawDt);
          this._updateFighter(loser, winner, {}, rawDt);
          this._updateProjectiles(rawDt);

          if (this.phaseTimer <= 0 && this.phase === 'finish_him') {
            this._koDefender(winner, loser);
          }
        } else if (this.phase === 'round_over') {
          this.phaseTimer -= rawDt;
          this._updateFighter(f1, f2, {}, rawDt);
          this._updateFighter(f2, f1, {}, rawDt);
          this._updateProjectiles(rawDt);

          if (this.phaseTimer <= 0) {
            if (f1.roundsWon >= 2 || f2.roundsWon >= 2) {
              this.phase = 'match_over';
              this._showPostMatch(f1.roundsWon >= 2 ? f1 : f2);
            } else {
              this.roundNumber++;
              this._startRound();
            }
          }
        }

        window.updateFighterPose(f1, timeSec, rawDt);
        window.updateFighterPose(f2, timeSec, rawDt);
        this._updateHUD();
      }

      this.vfx.update(rawDt);
      this._updateCamera(rawDt, timeSec);
      this.renderer.render(this.scene, this.camera);
      this.keysPressed.clear();
      this.touchPressed.clear();
    }

    _showPostMatch(winner) {
      window.RajonAudio.stopBGM();
      const modal = document.getElementById('postmatch-modal');
      const isArcadeChampion =
        this.mode === 'arcade' && winner.slot === 0 && this.arcadeIndex >= this.arcadeLadder.length - 1;
      const canAdvanceArcade =
        this.mode === 'arcade' && winner.slot === 0 && this.arcadeIndex < this.arcadeLadder.length - 1;

      document.getElementById('postmatch-tag').textContent = isArcadeChampion ? 'GRAND CHAMPION' : 'MATCH COMPLETE';
      document.getElementById('postmatch-winner').textContent = `${winner.def.name} WINS!`;
      document.getElementById('postmatch-subtitle').textContent = isArcadeChampion
        ? 'ALL RIVALS DEFEATED — UNLIMITED SUPER FIGHTER CHAMPION'
        : `${winner.def.title} PREVAILS`;

      document.getElementById('postmatch-stats').innerHTML = `
        <div class="stat-box"><strong>${this.stats.maxComboP1}x</strong><span>P1 MAX COMBO</span></div>
        <div class="stat-box"><strong>${this.stats.ultsUsed}</strong><span>ULTIMATES FIRED</span></div>
        <div class="stat-box"><strong>${Math.round(this.stats.roundTimeTotal)}s</strong><span>FIGHT TIME</span></div>
      `;

      document.getElementById('btn-next-or-rematch').textContent = canAdvanceArcade
        ? `NEXT CHALLENGER (${this.arcadeIndex + 2}/${this.arcadeLadder.length})`
        : 'REMATCH';
      modal.classList.add('show');
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.game = new UnlimitedSuperFighterGame();
  });
})();
