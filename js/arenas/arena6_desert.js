/* =========================================================
   ARENA 6 — RUINED DESERT COLOSSEUM
   Weathered ancient sandstone colosseum at golden hour dusk:
   circular cracked stone floor dusted with sand, crumbling
   arches & tiered ruins, desert haze, and long golden shadows.
   ========================================================= */

(function () {
  window.RajonArenaModules.desert = function (ctx) {
    const { scene, group, createGradientSky, createParticles, createMistTexture, createNoisePBRTextures, addBaseLighting, trackTexture, particleSystems, updaters } = ctx;

    scene.fog = new THREE.FogExp2(0x422616, 0.015);

    const sky = createGradientSky('#211528', '#753c24', '#de8a2e');
    group.add(sky.mesh);
    trackTexture(sky.tex);

    const lights = addBaseLighting(group, {
      hemiSky: 0xffe0b2,
      hemiGround: 0x4d3118,
      hemiIntensity: 0.95,
      keyColor: 0xffc66e,
      keyIntensity: 1.5,
      keyPos: [11, 8, 7], // Low golden-hour sun casting long dramatic shadows!
      fillColor: 0xffe0bd,
      fillIntensity: 0.58,
      rimColor: 0xf5b042,
      rimIntensity: 1.3
    });
    lights.keyLight.shadow.camera.left = -13;
    lights.keyLight.shadow.camera.right = 13;

    // Cracked Sandstone Floor PBR + Carved Sun Emblem
    const pbr = createNoisePBRTextures('#967148', '#b88f5e', '#452c15', 512, 220);
    const dCtx = pbr.diffCanvas.getContext('2d');
    dCtx.strokeStyle = '#f5ba51';
    dCtx.lineWidth = 4;
    dCtx.beginPath(); dCtx.arc(256, 256, 98, 0, Math.PI * 2); dCtx.stroke();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      dCtx.beginPath();
      dCtx.moveTo(256 + Math.cos(a) * 100, 256 + Math.sin(a) * 100);
      dCtx.lineTo(256 + Math.cos(a) * 136, 256 + Math.sin(a) * 136);
      dCtx.stroke();
    }
    pbr.map.needsUpdate = true;

    trackTexture(pbr.map);
    trackTexture(pbr.roughnessMap);
    trackTexture(pbr.bumpMap);

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(9.6, 10.0, 1.2, 48),
      new THREE.MeshStandardMaterial({
        map: pbr.map,
        roughnessMap: pbr.roughnessMap,
        bumpMap: pbr.bumpMap,
        bumpScale: 0.04,
        roughness: 0.88,
        metalness: 0.08
      })
    );
    floor.position.y = -0.6;
    floor.receiveShadow = true;
    group.add(floor);

    // Outer desert dune bed
    const duneBed = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 90),
      new THREE.MeshStandardMaterial({ color: 0x735030, roughness: 0.95 })
    );
    duneBed.rotation.x = -Math.PI / 2;
    duneBed.position.set(0, -0.65, -12);
    group.add(duneBed);

    // Crumbling Colosseum Arches & Tiered Ruins
    const ruinMat = new THREE.MeshStandardMaterial({
      color: 0xa17a4f,
      roughnessMap: pbr.roughnessMap,
      bumpMap: pbr.bumpMap,
      bumpScale: 0.04,
      roughness: 0.9,
      metalness: 0.06
    });

    // Low tiered seating ring behind arena
    const tierWall = new THREE.Mesh(
      new THREE.CylinderGeometry(14.5, 15.2, 2.2, 32, 1, true, Math.PI * 0.72, Math.PI * 1.56),
      new THREE.MeshStandardMaterial({ color: 0x7a5938, roughness: 0.92, side: THREE.DoubleSide })
    );
    tierWall.position.set(0, 0.5, -1.5);
    group.add(tierWall);

    for (let i = -4; i <= 4; i++) {
      const ang = (i / 5) * 1.12;
      const px = Math.sin(ang) * 12.6;
      const pz = -Math.cos(ang) * 9.8;
      const brokenH = i % 2 === 0 ? 5.6 : 3.4;
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.15, brokenH, 1.15), ruinMat);
      col.position.set(px, brokenH * 0.5 - 0.6, pz);
      col.rotation.y = -ang;
      col.castShadow = true;
      group.add(col);

      if (i < 4 && i % 2 === 0) {
        const archLintel = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 1.05), ruinMat);
        archLintel.position.set(px + 1.35, 5.1, pz);
        archLintel.rotation.z = -0.05;
        archLintel.castShadow = true;
        group.add(archLintel);
      }
    }

    // Desert wind haze
    const hazeTex = trackTexture(createMistTexture('rgba(245, 190, 115, 0.25)'));
    const hazeCards = [];
    for (let h = 0; h < 5; h++) {
      const hc = new THREE.Mesh(
        new THREE.PlaneGeometry(13, 3.8),
        new THREE.MeshBasicMaterial({ map: hazeTex, transparent: true, opacity: 0.34, depthWrite: false })
      );
      hc.position.set((h - 2) * 5.2, 1.5, -6.5);
      group.add(hc);
      hazeCards.push({ hc, baseX: hc.position.x, phase: h * 1.4 });
    }
    updaters.push((t) => {
      hazeCards.forEach((item) => {
        item.hc.position.x = item.baseX + Math.sin(t * 0.7 + item.phase) * 2.0;
      });
    });

    const sand = createParticles(230, { x: 26, y: 7, z: 12 }, 0xffcb78, 0.18, 'sand', 0.8);
    group.add(sand.points);
    trackTexture(sand.tex);
    particleSystems.push(sand);
  };
})();
