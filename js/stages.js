/* =========================================================
   UNLIMITED SUPER FIGHTER - Modular Arena Manager & PBR Helpers
   Manages 6 separate 3D arenas with procedural PBR textures
   (diffuse/roughness/bump/emissive), GPU-friendly particles,
   and complete resource disposal when switching arenas.
   ========================================================= */

(function () {
  const STAGES = {
    volcanic: {
      id: 'volcanic',
      name: 'VOLCANIC MAGMA PIT',
      subtitle: 'Obsidian Crater, Lava Rivers & Embers',
      accent: '#ff6a1a'
    },
    cyberpunk: {
      id: 'cyberpunk',
      name: 'CYBERPUNK ROOFTOP COLOSSEUM',
      subtitle: 'Wet Steel Stadium, Neon & Rain',
      accent: '#22d3ff'
    },
    temple: {
      id: 'temple',
      name: 'STORMY TEMPLE BRIDGE',
      subtitle: 'Misty Canyon, Moss Stone & Lightning',
      accent: '#7aa7ff'
    },
    catacomb: {
      id: 'catacomb',
      name: 'SHADOW CATACOMB PIT',
      subtitle: 'Stone Ring, Chains & Flickering Torches',
      accent: '#ff9633'
    },
    glacier: {
      id: 'glacier',
      name: 'FROZEN GLACIER MONOLITH',
      subtitle: 'Fractured Blue Ice, Peaks & Snow',
      accent: '#5ce1ff'
    },
    desert: {
      id: 'desert',
      name: 'RUINED DESERT COLOSSEUM',
      subtitle: 'Sandstone Arches & Golden Dusk',
      accent: '#f5b042'
    }
  };

  window.RajonArenaModules = {};

  function createGradientSky(topHex, midHex, bottomHex) {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, topHex);
    grad.addColorStop(0.55, midHex);
    grad.addColorStop(1, bottomHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 256);
    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false });
    return { mesh: new THREE.Mesh(new THREE.SphereGeometry(88, 24, 16), mat), tex };
  }

  function createParticleTexture(colorStr) {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, colorStr);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  }

  function createParticles(count, bounds, colorHex, size, mode, opacity = 0.85) {
    const isMobile = !!(window.RajonDevice && window.RajonDevice.isMobile);
    const actualCount = isMobile ? Math.max(12, Math.round(count * 0.35)) : count;
    const positions = new Float32Array(actualCount * 3);
    const velocities = new Float32Array(actualCount * 3);
    for (let i = 0; i < actualCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * bounds.x;
      positions[i * 3 + 1] = Math.random() * bounds.y;
      positions[i * 3 + 2] = (Math.random() - 0.5) * bounds.z - 1.5;

      if (mode === 'embers') {
        velocities[i * 3] = (Math.random() - 0.5) * 0.9;
        velocities[i * 3 + 1] = 1.2 + Math.random() * 2.1;
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
      } else if (mode === 'rain') {
        velocities[i * 3] = -1.3;
        velocities[i * 3 + 1] = -15 - Math.random() * 6;
        velocities[i * 3 + 2] = 0;
      } else if (mode === 'snow') {
        velocities[i * 3] = -2.8 - Math.random() * 2.4;
        velocities[i * 3 + 1] = -1.2 - Math.random() * 1.4;
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.8;
      } else if (mode === 'sand') {
        velocities[i * 3] = 4.2 + Math.random() * 3.2;
        velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.4;
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
      } else {
        velocities[i * 3] = (Math.random() - 0.5) * 0.6;
        velocities[i * 3 + 1] = 0.15 + Math.random() * 0.35;
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const tex = createParticleTexture('#' + colorHex.toString(16).padStart(6, '0'));
    const mat = new THREE.PointsMaterial({
      color: colorHex,
      map: tex,
      size,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const points = new THREE.Points(geo, mat);

    return {
      points,
      tex,
      update(dt) {
        const attr = geo.attributes.position;
        const arr = attr.array;
        for (let i = 0; i < actualCount; i++) {
          const ix = i * 3;
          arr[ix] += velocities[ix] * dt;
          arr[ix + 1] += velocities[ix + 1] * dt;
          arr[ix + 2] += velocities[ix + 2] * dt;

          if (arr[ix + 1] > bounds.y) arr[ix + 1] = 0.08;
          if (arr[ix + 1] < 0) arr[ix + 1] = bounds.y;
          if (arr[ix] > bounds.x * 0.5) arr[ix] = -bounds.x * 0.5;
          if (arr[ix] < -bounds.x * 0.5) arr[ix] = bounds.x * 0.5;
        }
        attr.needsUpdate = true;
      }
    };
  }

  // Soft radial mist card texture for creeping ground mist / smoke layers
  function createMistTexture(rgbaColor = 'rgba(190, 215, 240, 0.35)') {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    g.addColorStop(0, rgbaColor);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  // Procedural PBR texture-set generator (diffuse + roughness + bump)
  function createNoisePBRTextures(baseRGB, speckleRGB, crackColor, size = 512, roughnessBase = 175) {
    const isMobile = !!(window.RajonDevice && window.RajonDevice.isMobile);
    if (isMobile) size = Math.min(size, 256);
    const diffC = document.createElement('canvas');
    const roughC = document.createElement('canvas');
    const bumpC = document.createElement('canvas');
    diffC.width = roughC.width = bumpC.width = size;
    diffC.height = roughC.height = bumpC.height = size;

    const dCtx = diffC.getContext('2d');
    const rCtx = roughC.getContext('2d');
    const bCtx = bumpC.getContext('2d');

    dCtx.fillStyle = baseRGB;
    dCtx.fillRect(0, 0, size, size);

    const rVal = Math.max(20, Math.min(245, roughnessBase));
    rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    rCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Granular micro-surface noise
    const dotCount = isMobile ? 650 : 1600;
    for (let i = 0; i < dotCount; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const rad = 2 + Math.random() * 8;
      dCtx.fillStyle = speckleRGB;
      dCtx.globalAlpha = 0.08 + Math.random() * 0.12;
      dCtx.fillRect(x, y, rad, rad);

      const bShade = Math.random() > 0.5 ? '#b8b8b8' : '#4a4a4a';
      bCtx.fillStyle = bShade;
      bCtx.globalAlpha = 0.18;
      bCtx.fillRect(x, y, rad, rad);

      const rShade = Math.random() > 0.5 ? 225 : Math.max(30, rVal - 55);
      rCtx.fillStyle = `rgb(${rShade},${rShade},${rShade})`;
      rCtx.globalAlpha = 0.16;
      rCtx.fillRect(x, y, rad * 1.4, rad * 1.4);
    }
    dCtx.globalAlpha = 1;
    bCtx.globalAlpha = 1;
    rCtx.globalAlpha = 1;

    if (crackColor) {
      dCtx.strokeStyle = crackColor;
      bCtx.strokeStyle = '#181818';
      for (let i = 0; i < 18; i++) {
        const lw = 1.5 + (i % 3);
        dCtx.lineWidth = lw;
        bCtx.lineWidth = lw + 1;
        dCtx.beginPath();
        bCtx.beginPath();
        let x = Math.random() * size;
        let y = Math.random() * size;
        dCtx.moveTo(x, y);
        bCtx.moveTo(x, y);
        for (let s = 0; s < 5; s++) {
          x += (Math.random() - 0.5) * 95;
          y += (Math.random() - 0.5) * 95;
          dCtx.lineTo(x, y);
          bCtx.lineTo(x, y);
        }
        dCtx.stroke();
        bCtx.stroke();
      }
    }

    return {
      map: new THREE.CanvasTexture(diffC),
      roughnessMap: new THREE.CanvasTexture(roughC),
      bumpMap: new THREE.CanvasTexture(bumpC),
      diffCanvas: diffC,
      roughCanvas: roughC,
      bumpCanvas: bumpC
    };
  }

  function addBaseLighting(group, options) {
    const hemi = new THREE.HemisphereLight(
      options.hemiSky || 0xdce8ff,
      options.hemiGround || 0x382b24,
      Math.max(1.05, options.hemiIntensity !== undefined ? options.hemiIntensity : 1.05)
    );
    group.add(hemi);

    const keyLight = new THREE.DirectionalLight(
      options.keyColor || 0xfff0dd,
      options.keyIntensity !== undefined ? options.keyIntensity : 1.35
    );
    keyLight.position.set(...(options.keyPos || [5, 13, 11]));
    keyLight.castShadow = true;
    const shadowSize = (window.RajonDevice && window.RajonDevice.isMobile) ? 512 : 1024;
    keyLight.shadow.mapSize.width = shadowSize;
    keyLight.shadow.mapSize.height = shadowSize;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 36;
    keyLight.shadow.camera.left = -11;
    keyLight.shadow.camera.right = 11;
    keyLight.shadow.camera.top = 9;
    keyLight.shadow.camera.bottom = -3;
    group.add(keyLight);

    // Front fill so both fighters' faces and suits stay clearly colorful on every stage
    const fillLight = new THREE.DirectionalLight(options.fillColor || 0xdbe8ff, Math.max(0.85, options.fillIntensity || 0.85));
    fillLight.position.set(0, 4.5, 13);
    group.add(fillLight);

    const rimLight = new THREE.DirectionalLight(options.rimColor || 0xff9d1c, options.rimIntensity || 1.15);
    rimLight.position.set(-7, 7, -9);
    group.add(rimLight);

    return { hemi, keyLight, fillLight, rimLight };
  }

  function buildStage(stageId, scene) {
    const def = STAGES[stageId] || STAGES.volcanic;
    const builder = window.RajonArenaModules[def.id] || window.RajonArenaModules.volcanic;
    const group = new THREE.Group();
    const textures = [];
    const particleSystems = [];
    const updaters = [];

    const ctx = {
      scene,
      group,
      def,
      textures,
      particleSystems,
      updaters,
      createGradientSky,
      createParticles,
      createMistTexture,
      createNoisePBRTextures,
      addBaseLighting,
      trackTexture(tex) {
        if (tex) textures.push(tex);
        return tex;
      }
    };

    builder(ctx);

    let elapsed = 0;
    return {
      def,
      group,
      update(dt) {
        elapsed += dt;
        for (const fn of updaters) fn(elapsed, dt);
        for (const ps of particleSystems) ps.update(dt);
      },
      dispose() {
        scene.remove(group);
        scene.fog = null;
        group.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const m of mats) {
              for (const k of Object.keys(m)) {
                const v = m[k];
                if (v && v.isTexture) v.dispose();
              }
              m.dispose();
            }
          }
        });
        for (const t of textures) {
          if (t && typeof t.dispose === 'function') t.dispose();
        }
      }
    };
  }

  window.RajonStages = STAGES;
  window.buildStage = buildStage;
})();
