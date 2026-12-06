/* =========================================================
   UNLIMITED SUPER FIGHTER - FBX Roster & Distinct Styles
   1. Rajon (modelscharacter_5): Main Fighter / Apex MMA Striker
   2. Iron Phantom (modelscharacter_1): Tactical Brawler
   3. Valkyrie-X (modelscharacter_2): Fast Kickboxer & Acrobat
   4. Shadow Sovereign (modelscharacter_3): Sword / Blade Warlord
   5. Aegis Vanguard (modelscharacter_4): Shield-Blade Vanguard
   6. Sun Sabil (modelscharacter_6): Solar Cyclone Striker
   ========================================================= */

(function () {
  const UNIFIED_FIGHTER_HEIGHT = 2.04;
  window.UNIFIED_FIGHTER_HEIGHT = UNIFIED_FIGHTER_HEIGHT;

  const ROSTER = {
    rajon: {
      id: 'rajon',
      name: 'RAJON',
      title: 'MAIN FIGHTER — APEX MMA STRIKER',
      style: 'Signature MMA Combos, Flying Knee & Overdrive Slam',
      bio: 'The featured champion of Unlimited Super Fighter. Chains Cross Punch, Punch Combo, and Flying Knee Punch Combo into Hurricane Kicks, Inverted Double Kick flips, and triple-guard defense.',
      accent: '#ff9d1c',
      featured: true,
      uprightOnly: true,
      strictIdleLoop: true,
      targetHeight: UNIFIED_FIGHTER_HEIGHT,
      folder: './models/modelscharacter_5',
      baseModel: 'base.glb',
      coreClips: {
        idle:      ['Idle.fbx'],
        walk:      ['walking.glb'],
        walkBack:  ['Walking Backwards.glb'],
        run:       ['Running.glb'],
        dash:      ['Running.glb'],
        jump:      ['jumping up.glb'],
        punch1:    ['Cross Punch.glb'],
        punch2:    ['Punch Combo.glb'],
        punch3:    ['Flying Knee Punch Combo.glb'],
        kick:      ['Kicking.glb'],
        kick2:     ['Hurricane Kick.glb'],
        aerial:    ['Flying Knee Punch Combo.glb'],
        block:     ['Block.glb'],
        hitstun:   ['Reaction.glb'],
        ult1:      ['Flying Knee Punch Combo.glb'],
        ult2:      ['Hurricane Kick.glb'],
        ult3:      ['Inverted Double Kick To Kip Up.glb']
      },
      extraClips: {
        intro:        ['Punching Bag.glb'],
        victory:      ['Punching Bag.glb'],
        kick3:        ['Inverted Double Kick To Kip Up.glb'],
        sweep:        ['Kicking.glb'],
        airkick:      ['Hurricane Kick.glb'],
        airpunch:     ['Cross Punch.glb'],
        fwdPunch:     ['Punching Bag.glb'],
        fwdKick:      ['Hurricane Kick.glb'],
        heavyStrike:  ['Punch Combo.glb'],
        fwdHeavy:     ['Inverted Double Kick To Kip Up.glb'],
        backHeavy:    ['Punching Bag.glb'],
        downHeavy:    ['Hurricane Kick.glb'],
        fwdAerial:    ['Flying Knee Punch Combo.glb'],
        backAerial:   ['Inverted Double Kick To Kip Up.glb'],
        downAerial:   ['Hurricane Kick.glb'],
        backPunch:    ['Punch Combo.glb'],
        backKick:     ['Inverted Double Kick To Kip Up.glb'],
        uppercut:     ['Flying Knee Punch Combo.glb'],
        blockAlt:     ['Center Block.glb'],
        blockLeft:    ['Left Block.glb'],
        hitAlt:       ['Reaction.glb'],
        dizzy:        ['Reaction.glb'],
        knockdown:    ['Knocked Down.glb'],
        knockdownAlt: ['Shoulder Hit And Fall.glb'],
        getup:        ['Getting Up.glb'],
        ko:           ['Shoulder Hit And Fall.glb']
      },
      palette: {
        glow: 0xff9d1c,
        glowBright: 0xffdf70,
        shield: 0xffb347
      },
      stats: { speed: 1.12, power: 1.10 },
      specialName: 'APEX FORCE WAVE',
      ultName: 'APEX DRAGON OVERDRIVE',
      moves: [
        ['J / K / U / I', 'Cross / Kick / Punch Combo / Flying Knee'],
        ['D + J / D + K / A + K', 'Punching Bag / Hurricane / Inverted Double Kick'],
        ['S (Hold)', 'Triple Guard (Block / Center / Left Block)'],
        ['J -> K -> U -> I', 'Full 4-Button Overdrive Chain'],
        ['SPACE (100%)', 'ULT: Apex Dragon Overdrive']
      ]
    },
    phantom: {
      id: 'phantom',
      name: 'IRON PHANTOM',
      title: 'TACTICAL MARTIAL ARTS & POWER BRAWLER',
      style: 'Tactical Martial Arts & Repulsor Combat',
      bio: 'Disciplined armored martial artist chaining Punching, Hook Punch, and Combo Punch with Side, Roundhouse, Flip, and Hurricane Kicks.',
      accent: '#38bdf8',
      targetHeight: UNIFIED_FIGHTER_HEIGHT,
      folder: './models/modelscharacter_1',
      baseModel: 'base.glb',
      coreClips: {
        idle:     ['Fighting Idle.glb'],
        walk:     ['Walking Left Turn.glb'],
        walkBack: ['Unarmed Walk Back.glb'],
        run:      ['Running.glb'],
        punch1:   ['Punching.glb'],
        punch2:   ['Hook Punch.glb'],
        kick:     ['Roundhouse Kick.glb'],
        aerial:   ['Flip Kick.glb'],
        block:    ['Body Block.glb'],
        hitstun:  ['Hit Reaction.glb'],
        ult1:     ['Combo Punch.glb'],
        ult3:     ['Hurricane Kick.glb']
      },
      extraClips: {
        dash:        ['Running.glb'],
        punch3:      ['Combo Punch.glb'],
        fwdPunch:    ['Hook Punch.glb'],
        backPunch:   ['Punching.glb'],
        uppercut:    ['Hook Punch.glb'],
        kick2:       ['Side Kick.glb'],
        kick3:       ['Hurricane Kick.glb'],
        fwdKick:     ['Flip Kick.glb'],
        backKick:    ['Side Kick.glb'],
        heavyStrike: ['Combo Punch.glb'],
        fwdHeavy:    ['Hurricane Kick.glb'],
        backHeavy:   ['Combo Punch.glb'],
        downHeavy:   ['Hook Punch.glb'],
        fwdAerial:   ['Hurricane Kick.glb'],
        backAerial:  ['Flip Kick.glb'],
        downAerial:  ['Roundhouse Kick.glb'],
        sweep:       ['Side Kick.glb'],
        airkick:     ['Flip Kick.glb'],
        ult2:        ['Flip Kick.glb'],
        dizzy:       ['Stunned.glb'],
        knockdown:   ['Stunned.glb'],
        ko:          ['Stunned.glb'],
        getup:       ['Getting Up.glb']
      },
      palette: {
        glow: 0x38bdf8,
        glowBright: 0x93e2ff,
        shield: 0x60a5fa
      },
      stats: { speed: 1.05, power: 1.02 },
      specialName: 'PALM REPULSOR BLAST',
      ultName: 'DRAGON FURY RUSH',
      moves: [
        ['J -> J -> J', 'Punch -> Hook -> Combo Rush'],
        ['K / K->K / S+K', 'Roundhouse / Flip / Side Kick'],
        ['I (Aerial)', 'Jumping Flip Kick'],
        ['U (25% Meter)', 'Palm Repulsor Blast'],
        ['SPACE (100%)', 'ULT: Dragon Fury Rush']
      ]
    },
    valkyrie: {
      id: 'valkyrie',
      name: 'VALKYRIE-X',
      title: 'FAST KICKBOXER & ACROBAT STRIKER',
      style: 'High-Speed Kickboxing & Combo Blitz',
      bio: 'Lightning-fast kickboxing acrobat weaving Punching, Fist Fight B, and Punch Combo with MMA Kicks, Roundhouse Kicks, and the Cyber Valkyrie Blitz.',
      accent: '#22d3ff',
      targetHeight: UNIFIED_FIGHTER_HEIGHT,
      folder: './models/modelscharacter_2',
      baseModel: 'base.glb',
      coreClips: {
        idle:    ['Fighting Idle.glb'],
        walk:    ['Walking.glb'],
        run:     ['Running.glb'],
        dash:    ['Running.glb'],
        jump:    ['Jumping Up.glb'],
        punch1:  ['Punching.glb'],
        punch2:  ['Fist Fight B.glb'],
        kick:    ['Mma Kick.glb'],
        aerial:  ['Hurricane Kick.glb'],
        block:   ['Body Block.glb'],
        hitstun: ['Reaction.glb'],
        ult1:    ['Punch Combo.glb'],
        ult2:    ['Mma Kick.glb'],
        ult3:    ['Hurricane Kick.glb']
      },
      extraClips: {
        punch3:      ['Punch Combo.glb'],
        fwdPunch:    ['Fist Fight B.glb'],
        backPunch:   ['Punching.glb'],
        uppercut:    ['Fist Fight B.glb'],
        kick2:       ['Roundhouse Kick.glb'],
        kick3:       ['Hurricane Kick.glb'],
        fwdKick:     ['Roundhouse Kick.glb'],
        backKick:    ['Mma Kick.glb'],
        heavyStrike: ['Punch Combo.glb'],
        fwdHeavy:    ['Punch Combo.glb'],
        backHeavy:   ['Fist Fight B.glb'],
        downHeavy:   ['Mma Kick.glb'],
        fwdAerial:   ['Hurricane Kick.glb'],
        backAerial:  ['Roundhouse Kick.glb'],
        downAerial:  ['Mma Kick.glb'],
        sweep:       ['Roundhouse Kick.glb'],
        airkick:     ['Hurricane Kick.glb'],
        dizzy:       ['Reaction.glb'],
        knockdown:   ['Reaction.glb'],
        ko:          ['Reaction.glb'],
        getup:       ['Getting Up.glb']
      },
      palette: {
        glow: 0x22d3ff,
        glowBright: 0xb8f5ff,
        shield: 0x38bdf8
      },
      stats: { speed: 1.15, power: 0.96 },
      specialName: 'AETHER PHOTON LANCE',
      ultName: 'CYBER VALKYRIE BLITZ',
      moves: [
        ['J -> J -> J', 'Punch -> Fist Fight -> Combo'],
        ['K -> K -> K', 'MMA -> Roundhouse -> Hurricane'],
        ['I (Aerial)', 'Sky Hurricane Spin Kick'],
        ['U (25% Meter)', 'Aether Photon Lance'],
        ['SPACE (100%)', 'ULT: Cyber Valkyrie Blitz']
      ]
    },
    shadow: {
      id: 'shadow',
      name: 'SHADOW SOVEREIGN',
      title: 'SWORD & BLADE WARLORD',
      style: 'Sword & Blade Combat + Dark Rift Force',
      bio: 'Relentless swordmaster charging into battle with Run With Sword, carving foes with Thrust Slash and Great Sword Slash, and shattering ground with Smash.',
      accent: '#a855f7',
      targetHeight: UNIFIED_FIGHTER_HEIGHT,
      folder: './models/modelscharacter_3',
      baseModel: 'base.glb',
      coreClips: {
        idle:     ['Fighting Idle.glb'],
        walk:     ['Female Start Walking.glb'],
        walkBack: ['Unarmed Walk Back.glb'],
        run:      ['Run With Sword.glb'],
        dash:     ['Run With Sword.glb'],
        punch1:   ['Thrust Slash.glb'],
        punch2:   ['Great Sword Slash.glb'],
        kick:     ['Flip Kick.glb'],
        aerial:   ['Flip Kick.glb'],
        block:    ['Body Block.glb'],
        hitstun:  ['Reaction.glb'],
        ult1:     ['Thrust Slash.glb'],
        ult2:     ['Great Sword Slash.glb'],
        ult3:     ['Smash.glb']
      },
      extraClips: {
        punch3:      ['Smash.glb'],
        fwdPunch:    ['Thrust Slash.glb'],
        backPunch:   ['Great Sword Slash.glb'],
        uppercut:    ['Thrust Slash.glb'],
        kick2:       ['Smash.glb'],
        kick3:       ['Smash.glb'],
        fwdKick:     ['Flip Kick.glb'],
        backKick:    ['Flip Kick.glb'],
        heavyStrike: ['Great Sword Slash.glb'],
        fwdHeavy:    ['Smash.glb'],
        backHeavy:   ['Great Sword Slash.glb'],
        downHeavy:   ['Smash.glb'],
        fwdAerial:   ['Smash.glb'],
        backAerial:  ['Flip Kick.glb'],
        downAerial:  ['Great Sword Slash.glb'],
        sweep:       ['Smash.glb'],
        airkick:     ['Flip Kick.glb'],
        hitAlt:      ['Standing React Large From Right.glb'],
        dizzy:       ['Stunned.glb'],
        knockdown:   ['Knocked Down.glb'],
        ko:          ['Knocked Down.glb'],
        getup:       ['Getting Up.glb']
      },
      palette: {
        glow: 0xa855f7,
        glowBright: 0x1ee683,
        shield: 0x9333ea
      },
      stats: { speed: 0.96, power: 1.08 },
      specialName: 'ABYSSAL BLADE WAVE',
      ultName: 'ABYSSAL CATACLYSM',
      moves: [
        ['J -> J -> J', 'Thrust -> Great Slash -> Smash'],
        ['K / K->K / S+K', 'Flip Kick / Ground Smash'],
        ['I (Aerial)', 'Vaulting Shadow Flip Kick'],
        ['U (25% Meter)', 'Abyssal Blade Wave'],
        ['SPACE (100%)', 'ULT: Abyssal Cataclysm']
      ]
    },
    vanguard: {
      id: 'vanguard',
      name: 'AEGIS VANGUARD',
      title: 'SHIELD-BLADE VANGUARD',
      style: 'Sword-and-Shield Assault & Bastion Slam',
      bio: 'Armored vanguard combining Fist Fight gauntlets, heavy Sword & Shield Slashes, dual-stance shield blocks, and the leaping Aegis Bastion Cleave.',
      accent: '#fbbf24',
      targetHeight: UNIFIED_FIGHTER_HEIGHT,
      folder: './models/modelscharacter_4',
      baseModel: 'base.glb',
      coreClips: {
        idle:     ['Idle.glb'],
        walk:     ['Walking.glb'],
        walkBack: ['Unarmed Walk Back.glb'],
        run:      ['Running.glb'],
        runBack:  ['Running Backward.glb'],
        dash:     ['Running.glb'],
        jump:     ['Jumping Up.glb'],
        punch1:   ['Fist Fight A.glb'],
        punch2:   ['Sword And Shield Slash.glb'],
        kick:     ['Sword And Shield Slash (1).glb'],
        aerial:   ['Great Sword Jump Attack.glb'],
        block:    ['Body Block.glb'],
        hitstun:  ['Standing React Small From Headshot.glb'],
        ult1:     ['Sword And Shield Slash.glb'],
        ult2:     ['Sword And Shield Slash (1).glb'],
        ult3:     ['Great Sword Jump Attack.glb']
      },
      extraClips: {
        punch3:      ['Sword And Shield Slash (1).glb'],
        fwdPunch:    ['Sword And Shield Slash.glb'],
        backPunch:   ['Fist Fight A.glb'],
        uppercut:    ['Fist Fight A.glb'],
        kick2:       ['Great Sword Jump Attack.glb'],
        kick3:       ['Great Sword Jump Attack.glb'],
        fwdKick:     ['Great Sword Jump Attack.glb'],
        backKick:    ['Sword And Shield Slash (1).glb'],
        heavyStrike: ['Sword And Shield Slash.glb'],
        fwdHeavy:    ['Great Sword Jump Attack.glb'],
        backHeavy:   ['Sword And Shield Slash (1).glb'],
        downHeavy:   ['Sword And Shield Slash.glb'],
        fwdAerial:   ['Great Sword Jump Attack.glb'],
        backAerial:  ['Sword And Shield Slash (1).glb'],
        downAerial:  ['Sword And Shield Slash.glb'],
        sweep:       ['Fist Fight A.glb'],
        airkick:     ['Great Sword Jump Attack.glb'],
        blockAlt:    ['Right Block.glb'],
        hitAlt:      ['Standing React Large From Right.glb'],
        dizzy:       ['Stunned.glb'],
        knockdown:   ['Knocked Down.glb'],
        getup:       ['Getting Up.glb'],
        ko:          ['Standing Death Forward 01.glb']
      },
      palette: {
        glow: 0xfbbf24,
        glowBright: 0x38bdf8,
        shield: 0x60a5fa
      },
      stats: { speed: 1.00, power: 1.06 },
      specialName: 'AEGIS SHIELD WAVE',
      ultName: 'AEGIS BASTION CLEAVE',
      moves: [
        ['J -> J -> J', 'Fist -> Shield Slash -> Cleave'],
        ['K -> K / W+K', 'Blade Slash / Jump Slam'],
        ['I (Aerial)', 'Leaping Great-Sword Slam'],
        ['U (25% Meter)', 'Aegis Shield Wave'],
        ['SPACE (100%)', 'ULT: Aegis Bastion Cleave']
      ]
    },
    sabil: {
      id: 'sabil',
      name: 'SUN SABIL',
      title: 'SOLAR CYCLONE STRIKER',
      style: 'Solar Cyclone Kicks, Flying Knee & Overdrive Surge',
      bio: 'Blazing martial arts prodigy chaining rapid Punching and Combo Punch barrages with spinning Hurricane Kicks, Flying Knee surges, and the Solar Cyclone Fury.',
      accent: '#ff4d6d',
      targetHeight: UNIFIED_FIGHTER_HEIGHT,
      folder: './models/modelscharacter_6',
      baseModel: 'Standing Idle To Fight Idle.fbx',
      coreClips: {
        idle:      ['Idle.fbx'],
        walk:      ['Walking.fbx'],
        run:       ['Running.fbx'],
        dash:      ['Running.fbx'],
        jump:      ['Jumping Up.fbx'],
        punch1:    ['Punching.fbx'],
        punch2:    ['Combo Punch.fbx'],
        punch3:    ['Flying Knee Punch Combo.fbx'],
        kick:      ['Hurricane Kick.fbx'],
        kick2:     ['Flying Knee Punch Combo.fbx'],
        aerial:    ['Flying Knee Punch Combo.fbx'],
        hitstun:   ['Reaction.fbx'],
        ult1:      ['Combo Punch.fbx'],
        ult2:      ['Hurricane Kick.fbx'],
        ult3:      ['Flying Knee Punch Combo.fbx']
      },
      extraClips: {
        kick3:       ['Flying Knee Punch Combo.fbx'],
        sweep:       ['Hurricane Kick.fbx'],
        airkick:     ['Hurricane Kick.fbx'],
        airpunch:    ['Flying Knee Punch Combo.fbx'],
        fwdPunch:    ['Combo Punch.fbx'],
        fwdKick:     ['Flying Knee Punch Combo.fbx'],
        heavyStrike: ['Combo Punch.fbx'],
        fwdHeavy:    ['Flying Knee Punch Combo.fbx'],
        backHeavy:   ['Combo Punch.fbx'],
        downHeavy:   ['Hurricane Kick.fbx'],
        fwdAerial:   ['Flying Knee Punch Combo.fbx'],
        backAerial:  ['Hurricane Kick.fbx'],
        downAerial:  ['Combo Punch.fbx'],
        backPunch:   ['Punching.fbx'],
        backKick:    ['Hurricane Kick.fbx'],
        uppercut:    ['Punching.fbx'],
        dizzy:       ['Reaction.fbx'],
        knockdown:   ['Reaction.fbx'],
        ko:          ['Reaction.fbx']
      },
      palette: {
        glow: 0xff4d6d,
        glowBright: 0xffd166,
        shield: 0xfbbf24
      },
      stats: { speed: 1.10, power: 1.08 },
      specialName: 'SOLAR FLARE ORB',
      ultName: 'SOLAR CYCLONE FURY',
      moves: [
        ['J -> J -> J', 'Punch -> Combo Rush -> Flying Knee'],
        ['K / K->K / S+K', 'Hurricane -> Cyclone -> Solar Knee'],
        ['I / D+U (Aerial)', 'Blazing Flying Knee Surge'],
        ['U (25% Meter)', 'Solar Flare Orb'],
        ['SPACE (100%)', 'ULT: Solar Cyclone Fury']
      ]
    }
  };

  function buildFighterRigFromTemplate(charId, template) {
    const def = ROSTER[charId] || ROSTER.rajon;
    const pal = def.palette;

    const root = new THREE.Group();

    const groundShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.68, 32),
      new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.55,
        depthWrite: false
      })
    );
    groundShadow.rotation.x = -Math.PI / 2;
    groundShadow.position.y = 0.02;
    root.add(groundShadow);

    const baseRing = new THREE.Mesh(
      new THREE.RingGeometry(0.58, 0.65, 36),
      new THREE.MeshBasicMaterial({
        color: pal.glow,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = 0.025;
    root.add(baseRing);

    const bodyPivot = new THREE.Group();
    root.add(bodyPivot);

    const clonedModel = THREE.SkeletonUtils.clone(template.pivot);
    clonedModel.traverse((o) => {
      if (o.isMesh) o.frustumCulled = false;
    });
    bodyPivot.add(clonedModel);

    const mixer = new THREE.AnimationMixer(clonedModel);

    // Locate hips/pelvis bone and sample resting idle hips transform for upright reset
    let hipsBone = null;
    clonedModel.traverse((o) => {
      if (!hipsBone && o.isBone && /hips|pelvis/i.test(o.name || '')) {
        hipsBone = o;
      }
    });
    const idleHipsPos = hipsBone ? hipsBone.position.clone() : null;
    const idleHipsQuat = hipsBone ? hipsBone.quaternion.clone() : null;
    if (template.clips && template.clips.idle && hipsBone) {
      const probeAction = mixer.clipAction(template.clips.idle);
      probeAction.play();
      mixer.update(0.02);
      idleHipsPos.copy(hipsBone.position);
      idleHipsQuat.copy(hipsBone.quaternion);
      probeAction.stop();
      probeAction.setEffectiveWeight(0);
      probeAction.enabled = false;
    }

    // Energy Guard Shield (only visible while actively blocking)
    const guardShield = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshBasicMaterial({
        color: pal.shield,
        transparent: true,
        opacity: 0,
        wireframe: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    guardShield.rotation.x = Math.PI * 0.5;
    guardShield.position.set(0, template.height * 0.52, 0.14);
    guardShield.visible = false;
    bodyPivot.add(guardShield);

    const rig = {
      root,
      bodyPivot,
      clonedModel,
      mixer,
      hipsBone,
      idleHipsPos,
      idleHipsQuat,
      clips: template.clips,
      clipPools: template.clipPools || {},
      actions: new Map(),
      activeAction: null,
      activeClipKey: null,
      lastFsmState: 'IDLE',
      animFinished: false,
      _lastSignature: '',
      groundShadow,
      baseRing,
      guardShield,
      height: template.height,
      palette: pal
    };

    mixer.addEventListener('finished', (ev) => {
      if (ev.action === rig.activeAction) {
        rig.animFinished = true;
      }
    });

    return rig;
  }

  function resolveClipKey(f) {
    const clips = f.rig.clips;
    const pick = (...candidates) => {
      for (const key of candidates) {
        if (clips[key]) return key;
      }
      if (window.RajonDevice && window.RajonDevice.isMobile && window.RajonFBXCache && f.def && f.def.extraClips) {
        for (const key of candidates) {
          if (f.def.extraClips[key]) {
            window.RajonFBXCache.requestExtraClip(f.id, key);
            break;
          }
        }
      }
      return 'idle';
    };

    switch (f.fsmState) {
      case 'INTRO':
        return pick('intro', 'idle');
      case 'IDLE':
        return 'idle';
      case 'MOVE':
        if (f.moveKey === 'dash') return pick('dash', 'run', 'walk');
        if (f.walkDir < 0) return f.isRunningBack ? pick('runBack', 'walkBack', 'walk') : pick('walkBack', 'walk');
        return f.isRunning ? pick('run', 'walk') : pick('walk', 'run');
      case 'JUMP':
        return pick('jump', 'walk');
      case 'BLOCK': {
        const v = f.blockVariant || 0;
        if (v === 2) return pick('blockLeft', 'blockAlt', 'block');
        if (v >= 1 || f.useAltBlock) return pick('blockAlt', 'block');
        return pick('block');
      }
      case 'ATTACK':
        switch (f.moveKey) {
          case 'punch1':       return pick('punch1');
          case 'punch2':       return pick('punch2', 'punch1');
          case 'punch3':       return pick('punch3', 'punch2', 'punch1');
          case 'fwdPunch':     return pick('fwdPunch', 'punch3', 'punch2', 'punch1');
          case 'backPunch':    return pick('backPunch', 'punch2', 'punch1');
          case 'uppercut':     return pick('uppercut', 'punch2', 'punch1');
          case 'airpunch':     return pick('airpunch', 'punch3', 'punch2', 'punch1');
          case 'kick':         return pick('kick', 'punch1');
          case 'kick2':        return pick('kick2', 'kick');
          case 'kick3':        return pick('kick3', 'kick2', 'kick');
          case 'fwdKick':      return pick('fwdKick', 'kick2', 'kick');
          case 'backKick':     return pick('backKick', 'kick3', 'kick');
          case 'heavyStrike':  return pick('heavyStrike', 'kick3', 'punch3', 'kick2', 'punch2');
          case 'fwdHeavy':     return pick('fwdHeavy', 'heavyStrike', 'kick3', 'punch3');
          case 'backHeavy':    return pick('backHeavy', 'heavyStrike', 'punch2', 'punch1');
          case 'downHeavy':    return pick('downHeavy', 'sweep', 'uppercut', 'heavyStrike');
          case 'sweep':        return pick('sweep', 'kick');
          case 'aerial':       return pick('aerial', 'airkick', 'kick');
          case 'fwdAerial':    return pick('fwdAerial', 'aerial', 'airkick', 'kick');
          case 'backAerial':   return pick('backAerial', 'airkick', 'aerial', 'kick');
          case 'downAerial':   return pick('downAerial', 'uppercut', 'aerial', 'kick');
          case 'airkick':      return pick('airkick', 'kick');
          case 'special1':     return pick('punch2', 'punch1');
          case 'ult_dash':     return pick('dash', 'run', 'walk');
          case 'ult_rush1':    return pick('ult1', 'punch1');
          case 'ult_rush2':    return pick('ult2', 'kick2', 'kick');
          case 'ult_finisher': return pick('ult3', 'kick3', 'kick');
          default:             return 'idle';
        }
      case 'HIT':
        return f.useAltHit ? pick('hitAlt', 'hitstun') : pick('hitstun');
      case 'KNOCKDOWN':
        return (f.useAltHit && clips.knockdownAlt) ? 'knockdownAlt' : pick('knockdown', 'dizzy', 'hitstun');
      case 'GETUP':
        return pick('getup', 'idle');
      case 'KO':
        return pick('ko', 'knockdown', 'dizzy', 'hitstun');
      case 'DIZZY':
        return pick('dizzy', 'hitstun');
      case 'VICTORY':
        return pick('victory', 'standUp', 'stand', 'intro', 'idle');
      default:
        return 'idle';
    }
  }

  function switchAnimationClip(f, clipKey) {
    const r = f.rig;
    const clip = r.clips[clipKey];
    if (!clip) return;

    let action = r.actions.get(clipKey);
    if (!action) {
      action = r.mixer.clipAction(clip);
      r.actions.set(clipKey, action);
    }

    const fsm = f.fsmState;
    const isLooping = fsm === 'IDLE' || fsm === 'MOVE' || fsm === 'BLOCK' || fsm === 'DIZZY' || (fsm === 'ATTACK' && f.moveKey === 'ult_dash');
    const shouldClamp = !isLooping && (fsm === 'KNOCKDOWN' || fsm === 'KO' || fsm === 'VICTORY');

    action.setLoop(isLooping ? THREE.LoopRepeat : THREE.LoopOnce, isLooping ? Infinity : 1);
    action.clampWhenFinished = shouldClamp;

    if (fsm === 'JUMP') {
      action.timeScale = THREE.MathUtils.clamp(clip.duration / 0.78, 0.28, 2.0);
    } else if (!isLooping && f.stateDuration > 0.08) {
      action.timeScale = THREE.MathUtils.clamp(clip.duration / f.stateDuration, 0.85, 6.0);
    } else if (clipKey === 'walk' && f.walkDir < 0) {
      action.timeScale = -0.85;
    } else if (fsm === 'ATTACK' && f.moveKey === 'ult_dash') {
      action.timeScale = 1.9;
    } else if (fsm === 'MOVE' && f.moveKey === 'dash') {
      action.timeScale = 1.85;
    } else if (fsm === 'MOVE' && f.isRunning) {
      action.timeScale = 1.2;
    } else {
      action.timeScale = 1.0;
    }

    const prevFsm = r.lastFsmState || 'IDLE';
    const hardResetPose = ['KNOCKDOWN', 'GETUP', 'KO', 'VICTORY'].includes(prevFsm);
    const fadeDur = hardResetPose ? 0.0 : 0.12;

    // Clear ALL previous actions cleanly so clamped LoopOnce clips (paused=true) or stale crossfades NEVER leave residual weight
    for (const [k, act] of r.actions.entries()) {
      if (k !== clipKey) {
        if (fadeDur === 0 || k !== r.activeClipKey || act.paused || act.clampWhenFinished) {
          act.stop();
          act.setEffectiveWeight(0);
          act.enabled = false;
        } else if (act.enabled || act.getEffectiveWeight() > 0) {
          act.fadeOut(fadeDur);
        }
      }
    }

    if (hardResetPose && (fsm === 'IDLE' || fsm === 'MOVE') && r.hipsBone && r.idleHipsPos && r.idleHipsQuat) {
      r.hipsBone.position.copy(r.idleHipsPos);
      r.hipsBone.quaternion.copy(r.idleHipsQuat);
      r.clonedModel.updateMatrixWorld(true);
    }

    r.animFinished = false;
    action.reset();
    action.enabled = true;
    action.paused = false;
    action.setEffectiveWeight(1);
    if (fadeDur > 0) {
      action.fadeIn(fadeDur).play();
    } else {
      action.play();
    }
    r.activeAction = action;
    r.activeClipKey = clipKey;
    r.lastFsmState = fsm;
  }

  function updateFighterPose(f, time, dt) {
    const r = f.rig;
    const animDt = Math.min(dt, 0.05);
    const rate = Math.min(1, animDt * 18);

    const desiredClipKey = resolveClipKey(f);
    const signature = `${f.fsmState}|${desiredClipKey}|${f.walkDir}|${f.isRunning}|${f.isRunningBack}|${f.blockVariant}|${f.stateToken || 0}`;
    if (r._lastSignature !== signature) {
      switchAnimationClip(f, desiredClipKey);
      r._lastSignature = signature;
    }
    r.mixer.update(animDt);

    r.bodyPivot.position.y = 0;
    r.bodyPivot.rotation.x = 0;

    const targetShieldOpacity = f.fsmState === 'BLOCK' ? (0.45 + Math.sin(time * 18) * 0.08) : 0.0;
    const shieldOp = THREE.MathUtils.lerp(r.guardShield.material.opacity, targetShieldOpacity, rate * 1.4);
    r.guardShield.material.opacity = shieldOp;
    r.guardShield.visible = shieldOp > 0.02;
    r.guardShield.rotation.z += animDt * 2.4;

    const hf = Math.max(0.45, 1 - f.y * 0.22);
    r.groundShadow.scale.setScalar(hf);
    r.groundShadow.position.y = -f.y + 0.02;
    r.baseRing.position.y = -f.y + 0.025;
  }

  window.RajonRoster = ROSTER;
  window.buildFighterRigFromTemplate = buildFighterRigFromTemplate;
  window.updateFighterPose = updateFighterPose;
})();
