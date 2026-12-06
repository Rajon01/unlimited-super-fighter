/* =========================================================
   ARENA 3 — STORMY TEMPLE BRIDGE
   Weathered ancient stone bridge over a misty canyon during
   a storm: cracked mossy stone slabs, broken railings, cliffs,
   periodic lightning flashes in dark storm clouds, & rain mist.
   ========================================================= */

(function () {
  window.RajonArenaModules.temple = function (ctx) {
    const { scene, group, createGradientSky, createParticles, createMistTexture, createNoisePBRTextures, addBaseLighting, trackTexture, particleSystems, updaters } = ctx;

    scene.fog = new THREE.FogExp2(0x101828, 0.019);

    const sky = createGradientSky('#050812', '#131d32', '#2b3d59');
    group.add(sky.mesh);
    trackTexture(sky.tex);

    addBaseLighting(group, {
      hemiSky: 0xbfd4ff,
      hemiGround: 0x1d2636,
      hemiIntensity: 1.0,
      keyColor: 0xd0e2ff,
      keyIntensity: 1.25,
      fillColor: 0xa4c0eb,
      fillIntensity: 0.65,
      rimColor: 0x7aa7ff,
      rimIntensity: 1.3
    });

    // Cracked mossy stone bridge PBR
    const pbr = createNoisePBRTextures('#3e4654', '#2e4533', '#151922', 512, 205);
    trackTexture(pbr.map);
    trackTexture(pbr.roughnessMap);
    trackTexture(pbr.bumpMap);

    const stoneMat = new THREE.MeshStandardMaterial({
      map: pbr.map,
      roughnessMap: pbr.roughnessMap,
      bumpMap: pbr.bumpMap,
      bumpScale: 0.045,
      roughness: 0.88,
      metalness: 0.12
    });
    const darkStoneMat = new THREE.MeshStandardMaterial({
      color: 0x262c38,
      bumpMap: pbr.bumpMap,
      bumpScale: 0.04,
      roughness: 0.9,
      metalness: 0.1
    });

    // Bridge deck (top exactly at y = 0)
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(21, 1.2, 7.6), stoneMat);
    bridge.position.y = -0.6;
    bridge.receiveShadow = true;
    group.add(bridge);

    // Broken weathered stone railings along back & front edges
    [-2.5, 2.5].forEach((zPos) => {
      for (let x = -8; x <= 8; x += 4) {
        if (zPos > 0 && Math.abs(x) < 5) continue; // Keep camera foreground completely open!
        const rail = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.34, 0.36), darkStoneMat);
        rail.position.set(x, 0.17, zPos);
        group.add(rail);
      }
    });

    // Broken stone bridge pillars & carved dragon statues
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x7aa7ff });
    [-7.2, -3.8, 3.8, 7.2].forEach((px, idx) => {
      const h = (idx === 1 || idx === 2) ? 4.4 : 2.8;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, h, 8), stoneMat);
      pillar.position.set(px, h * 0.5, -3.5);
      group.add(pillar);

      if (idx === 1 || idx === 2) {
        const dragon = new THREE.Group();
        const snout = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 1.3), darkStoneMat);
        const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.8, 5), stoneMat);
        hornL.position.set(-0.3, 0.55, -0.35); hornL.rotation.x = -0.5;
        const hornR = hornL.clone(); hornR.position.x = 0.3;
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
        eyeL.position.set(-0.26, 0.14, 0.62);
        const eyeR = eyeL.clone(); eyeR.position.x = 0.26;
        dragon.add(snout, hornL, hornR, eyeL, eyeR);
        dragon.position.set(px, h + 0.3, -3.3);
        group.add(dragon);
      }
    });

    // Distant canyon rock cliffs
    for (let c = -2; c <= 2; c++) {
      if (c === 0) continue;
      const cliff = new THREE.Mesh(new THREE.ConeGeometry(6.5, 22, 6), darkStoneMat);
      cliff.position.set(c * 11, 2, -24 - Math.abs(c) * 4);
      group.add(cliff);
    }

    // Canyon abyss mist
    const mistTex = trackTexture(createMistTexture('rgba(165, 195, 235, 0.32)'));
    for (let m = -2; m <= 2; m++) {
      const mist = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 6),
        new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.45, depthWrite: false })
      );
      mist.position.set(m * 6, -1.5, -9);
      group.add(mist);
    }

    // Dynamic storm lightning flashes + sky bolt
    const lightningLight = new THREE.PointLight(0xb0d0ff, 0, 65);
    lightningLight.position.set(0, 12, -10);
    group.add(lightningLight);

    const boltMat = new THREE.MeshBasicMaterial({ color: 0xe6f2ff, transparent: true, opacity: 0 });
    const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.24, 17, 0.24), boltMat);
    bolt.position.set(-3, 8.5, -22);
    bolt.rotation.z = 0.18;
    group.add(bolt);

    let nextFlash = 2.0;
    let flashTime = 0;
    updaters.push((t, dt) => {
      nextFlash -= dt;
      if (nextFlash <= 0) {
        flashTime = 0.28;
        nextFlash = 2.6 + Math.random() * 3.5;
        bolt.position.x = (Math.random() - 0.5) * 18;
      }
      if (flashTime > 0) {
        flashTime -= dt;
        const pulse = Math.random() > 0.3 ? 1 : 0.25;
        lightningLight.intensity = 6.5 * pulse;
        boltMat.opacity = 0.92 * pulse;
      } else {
        lightningLight.intensity = 0;
        boltMat.opacity = 0;
      }
    });

    const rain = createParticles(240, { x: 24, y: 12, z: 12 }, 0xa6c8ff, 0.15, 'rain', 0.52);
    group.add(rain.points);
    trackTexture(rain.tex);
    particleSystems.push(rain);
  };
})();
