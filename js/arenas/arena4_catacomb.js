/* =========================================================
   ARENA 4 — SHADOW CATACOMB PIT
   Deep subterranean stone dungeon pit with raised carved stone
   fighting ring, damp rocky walls, hanging iron chains,
   flickering warm wall torches, and low creeping floor mist.
   ========================================================= */

(function () {
  window.RajonArenaModules.catacomb = function (ctx) {
    const { scene, group, createGradientSky, createParticles, createMistTexture, createNoisePBRTextures, addBaseLighting, trackTexture, particleSystems, updaters } = ctx;

    scene.fog = new THREE.FogExp2(0x090b10, 0.021);

    const sky = createGradientSky('#020305', '#080b10', '#13161e');
    group.add(sky.mesh);
    trackTexture(sky.tex);

    // Moody contrast: cool shadow ambient + crisp key light for fighter readability
    addBaseLighting(group, {
      hemiSky: 0xaabde0,
      hemiGround: 0x2b1a0c,
      hemiIntensity: 0.95,
      keyColor: 0xffdfbe,
      keyIntensity: 1.2,
      fillColor: 0x99b8e6,
      fillIntensity: 0.62,
      rimColor: 0xff9436,
      rimIntensity: 1.25
    });

    // Carved dungeon stone ring PBR
    const pbr = createNoisePBRTextures('#25282e', '#1a1e24', '#0e1014', 512, 165);
    const dCtx = pbr.diffCanvas.getContext('2d');
    dCtx.strokeStyle = 'rgba(255, 148, 54, 0.35)';
    dCtx.lineWidth = 4;
    dCtx.beginPath(); dCtx.arc(256, 256, 175, 0, Math.PI * 2); dCtx.stroke();
    dCtx.beginPath(); dCtx.arc(256, 256, 140, 0, Math.PI * 2); dCtx.stroke();
    pbr.map.needsUpdate = true;

    trackTexture(pbr.map);
    trackTexture(pbr.roughnessMap);
    trackTexture(pbr.bumpMap);

    // Raised carved stone fighting ring (exact top at y = 0!)
    const ringPlatform = new THREE.Mesh(
      new THREE.CylinderGeometry(9.0, 9.6, 1.3, 40),
      new THREE.MeshStandardMaterial({
        map: pbr.map,
        roughnessMap: pbr.roughnessMap,
        bumpMap: pbr.bumpMap,
        bumpScale: 0.04,
        roughness: 0.72,
        metalness: 0.2
      })
    );
    ringPlatform.position.y = -0.65;
    ringPlatform.receiveShadow = true;
    group.add(ringPlatform);

    // Deep dungeon abyss floor beneath the raised ring
    const pitFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 60),
      new THREE.MeshStandardMaterial({ color: 0x0c0e12, roughness: 0.95 })
    );
    pitFloor.rotation.x = -Math.PI / 2;
    pitFloor.position.y = -1.3;
    group.add(pitFloor);

    // Damp rocky dungeon walls & stone arches
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x1e2126,
      roughnessMap: pbr.roughnessMap,
      bumpMap: pbr.bumpMap,
      bumpScale: 0.05,
      roughness: 0.55,
      metalness: 0.18
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(36, 14, 1.5), wallMat);
    backWall.position.set(0, 5.5, -8.5);
    group.add(backWall);

    const ironMat = new THREE.MeshStandardMaterial({ color: 0x383d45, metalness: 0.85, roughness: 0.35 });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xff9b29 });

    const torches = [];
    const chains = [];
    [-7.0, -2.6, 2.6, 7.0].forEach((px, idx) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.1, 12, 1.2), wallMat);
      col.position.set(px, 5.0, -7.4);
      group.add(col);

      // Wall torch sconce & flickering firelight
      const sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.5, 8), ironMat);
      sconce.position.set(px, 2.8, -6.5);
      group.add(sconce);

      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 8), flameMat);
      flame.position.set(px, 3.25, -6.5);
      group.add(flame);

      const tLight = new THREE.PointLight(0xff8a24, 2.2, 15);
      tLight.position.set(px, 3.4, -5.8);
      group.add(tLight);
      torches.push({ tLight, flame, phase: idx * 1.6 });
    });

    // Hanging iron chains & dungeon cages
    [-5.4, -1.2, 1.2, 5.4].forEach((cx, idx) => {
      const chainGroup = new THREE.Group();
      for (let link = 0; link < 7; link++) {
        const torus = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 10), ironMat);
        torus.position.y = -link * 0.24;
        torus.rotation.y = (link % 2) * (Math.PI / 2);
        chainGroup.add(torus);
      }
      if (idx === 0 || idx === 3) {
        const cage = new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.55, 1.25, 8, 1, false),
          new THREE.MeshStandardMaterial({ color: 0x333840, wireframe: true, metalness: 0.75 })
        );
        cage.position.y = -2.2;
        chainGroup.add(cage);
      }
      chainGroup.position.set(cx, 6.8, -4.6);
      group.add(chainGroup);
      chains.push({ chainGroup, phase: idx * 1.9 });
    });

    // Low creeping floor mist
    const mistTex = trackTexture(createMistTexture('rgba(145, 165, 190, 0.24)'));
    const mistCards = [];
    for (let m = -2; m <= 2; m++) {
      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(8.5, 2.6),
        new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.35, depthWrite: false })
      );
      card.position.set(m * 3.8, 0.45, -3.5 - Math.abs(m) * 0.5);
      group.add(card);
      mistCards.push({ card, baseX: card.position.x, phase: m * 1.4 });
    }

    updaters.push((t) => {
      torches.forEach((tr) => {
        const fl = 0.8 + Math.sin(t * 17 + tr.phase) * 0.24 + Math.cos(t * 29 + tr.phase) * 0.14;
        tr.tLight.intensity = 2.2 * fl;
        tr.flame.scale.set(1, fl, 1);
      });
      chains.forEach((c) => {
        c.chainGroup.rotation.z = Math.sin(t * 1.1 + c.phase) * 0.04;
      });
      mistCards.forEach((mc) => {
        mc.card.position.x = mc.baseX + Math.sin(t * 0.45 + mc.phase) * 0.9;
      });
    });

    const motes = createParticles(150, { x: 20, y: 6, z: 10 }, 0xffa64d, 0.16, 'spirit', 0.65);
    group.add(motes.points);
    trackTexture(motes.tex);
    particleSystems.push(motes);
  };
})();
