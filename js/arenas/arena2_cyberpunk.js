/* =========================================================
   ARENA 2 — CYBERPUNK ROOFTOP COLOSSEUM
   Rain-slicked futuristic rooftop stadium at night with wet
   dark steel/asphalt deck, specular reflections, cyan/amber
   edge light strips, neon skyscrapers, and falling rain.
   ========================================================= */

(function () {
  window.RajonArenaModules.cyberpunk = function (ctx) {
    const { scene, group, createGradientSky, createParticles, createNoisePBRTextures, addBaseLighting, trackTexture, particleSystems, updaters } = ctx;

    scene.fog = new THREE.FogExp2(0x071022, 0.016);

    const sky = createGradientSky('#02050d', '#0a152c', '#182b4f');
    group.add(sky.mesh);
    trackTexture(sky.tex);

    addBaseLighting(group, {
      hemiSky: 0x99d6ff,
      hemiGround: 0x162038,
      hemiIntensity: 1.0,
      keyColor: 0xd8ecff,
      keyIntensity: 1.35,
      fillColor: 0xb0d8ff,
      fillIntensity: 0.65,
      rimColor: 0x22d3ff,
      rimIntensity: 1.35
    });

    // Wet Rain-Slicked Asphalt/Steel PBR (puddle roughness variation!)
    const pbr = createNoisePBRTextures('#171c29', '#252d42', '#0d1018', 512, 72);
    trackTexture(pbr.map);
    trackTexture(pbr.roughnessMap);
    trackTexture(pbr.bumpMap);

    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(22, 1.0, 9.0),
      new THREE.MeshStandardMaterial({
        map: pbr.map,
        roughnessMap: pbr.roughnessMap,
        bumpMap: pbr.bumpMap,
        bumpScale: 0.02,
        metalness: 0.84,
        roughness: 0.16
      })
    );
    deck.position.y = -0.5;
    deck.receiveShadow = true;
    group.add(deck);

    // Cyan & Amber holographic floor rings + edge light strips
    const cyanMat = new THREE.MeshBasicMaterial({ color: 0x22d3ff, side: THREE.DoubleSide });
    const amberMat = new THREE.MeshBasicMaterial({ color: 0xff9d1c, side: THREE.DoubleSide });

    const ring1 = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.04, 48), cyanMat);
    ring1.rotation.x = -Math.PI / 2; ring1.position.y = 0.015; group.add(ring1);
    const ring2 = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.3, 48), amberMat);
    ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.015; group.add(ring2);

    const frontStrip = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.06, 0.14), cyanMat);
    frontStrip.position.set(0, 0.015, 2.3); group.add(frontStrip);
    const backStrip = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.06, 0.14), amberMat);
    backStrip.position.set(0, 0.015, -2.3); group.add(backStrip);

    // Wet neon reflection glow strips on rooftop deck
    const reflLightC = new THREE.PointLight(0x22d3ff, 1.2, 16);
    reflLightC.position.set(-4.5, 1.5, -2.5);
    group.add(reflLightC);
    const reflLightA = new THREE.PointLight(0xff9d1c, 1.1, 16);
    reflLightA.position.set(4.5, 1.5, -2.5);
    group.add(reflLightA);

    // Surrounding neon-lit skyscrapers
    const bldgMat = new THREE.MeshStandardMaterial({ color: 0x0b101d, roughness: 0.6, metalness: 0.5 });
    for (let i = -10; i <= 10; i++) {
      const h = 11 + (Math.abs(i * 7 + 3) % 9) * 1.8;
      const w = 2.0 + (Math.abs(i * 3) % 2) * 0.85;
      const z = -12 - (Math.abs(i * 5) % 4) * 3.6;
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(w, h, 2.3), bldgMat);
      bldg.position.set(i * 2.6, h * 0.5 - 4.5, z);
      group.add(bldg);

      for (let row = 0; row < 3; row++) {
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.82, 0.13, 0.1),
          (i + row) % 2 === 0 ? cyanMat : amberMat
        );
        strip.position.set(i * 2.6, h - 4.8 - row * 2.1, z + 1.2);
        group.add(strip);
      }
    }

    // Patrolling spotlight drones
    const drones = [];
    for (let d = 0; d < 3; d++) {
      const drone = new THREE.Group();
      const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), bldgMat);
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(1.15, 7.5, 16, 1, true),
        new THREE.MeshBasicMaterial({
          color: d === 1 ? 0xff9d1c : 0x22d3ff,
          transparent: true,
          opacity: 0.12,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        })
      );
      beam.position.y = -3.7;
      drone.add(body, beam);
      drone.position.set((d - 1) * 5.6, 6.2, -5.5 - d * 1.4);
      group.add(drone);
      drones.push({ drone, baseX: drone.position.x, phase: d * 2.1 });
    }
    updaters.push((t) => {
      drones.forEach((item) => {
        item.drone.position.x = item.baseX + Math.sin(t * 0.85 + item.phase) * 2.6;
        item.drone.position.y = 6.2 + Math.cos(t * 1.4 + item.phase) * 0.45;
      });
    });

    const rain = createParticles(280, { x: 24, y: 12, z: 12 }, 0x70dcff, 0.14, 'rain', 0.55);
    group.add(rain.points);
    trackTexture(rain.tex);
    particleSystems.push(rain);
  };
})();
