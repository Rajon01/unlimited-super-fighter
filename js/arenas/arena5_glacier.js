/* =========================================================
   ARENA 5 — FROZEN GLACIER MONOLITH
   Frozen mountain glacier ledge at twilight: fractured blue
   ice & rough dark stone terrain, towering ice walls & snowy
   peaks, blowing snow mist, overcast twilight sky & cold rim light.
   ========================================================= */

(function () {
  window.RajonArenaModules.glacier = function (ctx) {
    const { scene, group, createGradientSky, createParticles, createMistTexture, createNoisePBRTextures, addBaseLighting, trackTexture, particleSystems, updaters } = ctx;

    scene.fog = new THREE.FogExp2(0x102238, 0.015);

    // Overcast twilight sky
    const sky = createGradientSky('#0b1628', '#1f3754', '#4b6c8f');
    group.add(sky.mesh);
    trackTexture(sky.tex);

    addBaseLighting(group, {
      hemiSky: 0xdff5ff,
      hemiGround: 0x1a3047,
      hemiIntensity: 1.05,
      keyColor: 0xdaf2ff,
      keyIntensity: 1.35,
      fillColor: 0xb8e0ff,
      fillIntensity: 0.65,
      rimColor: 0x5ce1ff,
      rimIntensity: 1.4
    });

    // Fractured Blue Ice & Dark Slate PBR
    const pbr = createNoisePBRTextures('#1c3c5c', '#122030', '#96f0ff', 512, 58);
    trackTexture(pbr.map);
    trackTexture(pbr.roughnessMap);
    trackTexture(pbr.bumpMap);

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(9.6, 10.4, 1.2, 16),
      new THREE.MeshStandardMaterial({
        map: pbr.map,
        roughnessMap: pbr.roughnessMap,
        bumpMap: pbr.bumpMap,
        bumpScale: 0.035,
        roughness: 0.24,
        metalness: 0.42
      })
    );
    floor.position.y = -0.6;
    floor.receiveShadow = true;
    group.add(floor);

    // Rough dark stone cliff ledge underneath
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x1d2530, roughness: 0.9, metalness: 0.1 });
    const iceWallMat = new THREE.MeshStandardMaterial({
      color: 0x62ccf5,
      roughness: 0.16,
      metalness: 0.35,
      emissive: 0x0b3654,
      emissiveIntensity: 0.45
    });

    // Towering ice walls & jagged glacier spires
    for (let i = 0; i < 12; i++) {
      const x = -13 + i * 2.35;
      const z = -6.5 - (i % 3) * 2.8;
      const h = 4.8 + ((i * 3) % 7) * 1.4;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(1.05 + (i % 2) * 0.4, h, 5), iceWallMat);
      spire.position.set(x, h * 0.4 - 1.2, z);
      spire.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.12;
      group.add(spire);
    }

    // Distant snowy mountain peaks
    const snowMat = new THREE.MeshStandardMaterial({ color: 0x9ec4de, roughness: 0.75 });
    for (let p = -2; p <= 2; p++) {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(8.5, 20, 5), p % 2 === 0 ? snowMat : rockMat);
      peak.position.set(p * 11.5, 4.5, -28 - Math.abs(p) * 3);
      group.add(peak);
    }

    // Blowing snow mist ribbons
    const snowMistTex = trackTexture(createMistTexture('rgba(210, 240, 255, 0.25)'));
    const mistPlanes = [];
    for (let m = 0; m < 5; m++) {
      const mp = new THREE.Mesh(
        new THREE.PlaneGeometry(12, 3.2),
        new THREE.MeshBasicMaterial({ map: snowMistTex, transparent: true, opacity: 0.36, depthWrite: false })
      );
      mp.position.set((m - 2) * 5, 1.1, -5 - (m % 2) * 2.5);
      group.add(mp);
      mistPlanes.push({ mp, baseX: mp.position.x, phase: m * 1.5 });
    }
    updaters.push((t) => {
      mistPlanes.forEach((item) => {
        item.mp.position.x = item.baseX + Math.sin(t * 0.9 + item.phase) * 2.2;
      });
    });

    const snow = createParticles(260, { x: 24, y: 11, z: 12 }, 0xe6f8ff, 0.2, 'snow', 0.85);
    group.add(snow.points);
    trackTexture(snow.tex);
    particleSystems.push(snow);
  };
})();
