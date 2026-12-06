/* =========================================================
   ARENA 1 — VOLCANIC MAGMA PIT
   Dark volcanic obsidian crater at night, cracked basalt
   platform, glowing magma rivers, rock cliffs, rising embers,
   volumetric smoke wisps, and warm orange rim lighting.
   ========================================================= */

(function () {
  window.RajonArenaModules.volcanic = function (ctx) {
    const { scene, group, createGradientSky, createParticles, createMistTexture, createNoisePBRTextures, addBaseLighting, trackTexture, particleSystems, updaters } = ctx;

    scene.fog = new THREE.FogExp2(0x220704, 0.017);

    const sky = createGradientSky('#0b0305', '#2c0905', '#9c2508');
    group.add(sky.mesh);
    trackTexture(sky.tex);

    addBaseLighting(group, {
      hemiSky: 0xffb388,
      hemiGround: 0x381108,
      hemiIntensity: 0.9,
      keyColor: 0xffdfc4,
      keyIntensity: 1.3,
      fillColor: 0xffb88c,
      fillIntensity: 0.58,
      rimColor: 0xff6a1a,
      rimIntensity: 1.45
    });

    // Procedural Cracked Basalt Platform PBR (diffuse + roughness + bump + glowing lava emissiveMap)
    const pbr = createNoisePBRTextures('#1b1719', '#2b2427', '#ff5400', 512, 185);
    const emCanvas = document.createElement('canvas');
    emCanvas.width = 512; emCanvas.height = 512;
    const emCtx = emCanvas.getContext('2d');
    emCtx.fillStyle = '#000000';
    emCtx.fillRect(0, 0, 512, 512);
    emCtx.strokeStyle = '#ff6a00';
    emCtx.shadowColor = '#ffaa22';
    emCtx.shadowBlur = 12;
    for (let i = 0; i < 24; i++) {
      emCtx.lineWidth = 2 + (i % 3);
      emCtx.beginPath();
      let x = 256 + (Math.random() - 0.5) * 70;
      let y = 256 + (Math.random() - 0.5) * 70;
      emCtx.moveTo(x, y);
      const ang = (i / 24) * Math.PI * 2 + Math.random() * 0.25;
      for (let s = 0; s < 5; s++) {
        x += Math.cos(ang + (Math.random() - 0.5) * 0.65) * 44;
        y += Math.sin(ang + (Math.random() - 0.5) * 0.65) * 44;
        emCtx.lineTo(x, y);
      }
      emCtx.stroke();
    }
    const emissiveMap = trackTexture(new THREE.CanvasTexture(emCanvas));
    trackTexture(pbr.map);
    trackTexture(pbr.roughnessMap);
    trackTexture(pbr.bumpMap);

    // Circular cracked basalt combat deck (exact top at y = 0)
    const deck = new THREE.Mesh(
      new THREE.CylinderGeometry(9.4, 9.8, 1.2, 48),
      new THREE.MeshStandardMaterial({
        map: pbr.map,
        roughnessMap: pbr.roughnessMap,
        bumpMap: pbr.bumpMap,
        bumpScale: 0.04,
        emissive: 0xff6a00,
        emissiveMap,
        emissiveIntensity: 1.35,
        metalness: 0.25,
        roughness: 0.72
      })
    );
    deck.position.y = -0.6;
    deck.receiveShadow = true;
    group.add(deck);

    // Glowing molten magma lake & flowing lava rivers
    const lavaSea = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 90),
      new THREE.MeshBasicMaterial({ color: 0xd93800 })
    );
    lavaSea.rotation.x = -Math.PI / 2;
    lavaSea.position.set(0, -1.75, -12);
    group.add(lavaSea);

    const riverMat = new THREE.MeshBasicMaterial({ color: 0xff8a1a });
    const river = new THREE.Mesh(new THREE.PlaneGeometry(80, 3.6), riverMat);
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, -1.68, -13.5);
    group.add(river);

    // Jagged volcanic rock cliffs & basalt spires around the crater
    const cliffMat = new THREE.MeshStandardMaterial({
      color: 0x1e1616,
      roughnessMap: pbr.roughnessMap,
      bumpMap: pbr.bumpMap,
      bumpScale: 0.06,
      roughness: 0.9,
      metalness: 0.15
    });
    for (let i = 0; i < 16; i++) {
      const ang = Math.PI * 0.08 + (i / 15) * Math.PI * 0.84;
      const dist = 12.2 + (i % 3) * 3.8;
      const h = 5.5 + ((i * 5) % 9) * 1.5;
      const cliff = new THREE.Mesh(new THREE.ConeGeometry(1.7 + (i % 2) * 0.7, h, 6), cliffMat);
      cliff.position.set(Math.cos(ang) * dist * 1.25, h * 0.34 - 2.2, -Math.sin(ang) * dist);
      cliff.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.09;
      group.add(cliff);
    }

    // Volumetric-style drifting smoke wisps
    const smokeTex = trackTexture(createMistTexture('rgba(160, 75, 45, 0.24)'));
    const smokeCards = [];
    for (let s = 0; s < 7; s++) {
      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(11, 4.5),
        new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.42, depthWrite: false })
      );
      card.position.set((s - 3) * 4.2, 1.4 + (s % 2) * 0.9, -7 - (s % 3) * 3.5);
      group.add(card);
      smokeCards.push({ card, baseX: card.position.x, phase: s * 1.3 });
    }

    updaters.push((t) => {
      riverMat.color.setHSL(0.065 + Math.sin(t * 2.1) * 0.015, 1, 0.54 + Math.sin(t * 3.4) * 0.08);
      smokeCards.forEach((sc) => {
        sc.card.position.x = sc.baseX + Math.sin(t * 0.35 + sc.phase) * 1.6;
      });
    });

    const embers = createParticles(220, { x: 24, y: 11, z: 14 }, 0xff7b1a, 0.22, 'embers');
    group.add(embers.points);
    trackTexture(embers.tex);
    particleSystems.push(embers);
  };
})();
