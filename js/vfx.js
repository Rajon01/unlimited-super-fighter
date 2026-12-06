/* =========================================================
   RAJON KOMBAT - High-Octane Particle, Trail, Lightning & Rift VFX
   ========================================================= */

(function () {
  function detectMobileTouchDevice() {
    const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const uaMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
    const smallTouch = (('ontouchstart' in window) || (navigator.maxTouchPoints > 0)) && Math.min(window.innerWidth, window.innerHeight) <= 950;
    return !!(coarse || uaMobile || smallTouch);
  }

  window.RajonDevice = {
    isMobile: detectMobileTouchDevice(),
    refresh() {
      this.isMobile = detectMobileTouchDevice();
      return this.isMobile;
    }
  };

  class VFXManager {
    constructor(scene) {
      this.scene = scene;
      this.particles = [];
      this.rings = [];
      this.arcs = [];
      this.rifts = [];
      this.sharedBoxGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
      this.sharedRingGeo = new THREE.TorusGeometry(0.45, 0.045, 8, 24);
    }

    spawnSparks(x, y, z, color = 0xffae22, count = 14, speed = 6.5, gravity = 14) {
      const isMobile = !!(window.RajonDevice && window.RajonDevice.isMobile);
      const actualCount = isMobile ? Math.max(3, Math.round(count * 0.45)) : count;
      if (isMobile && this.particles.length >= 45) return;
      for (let i = 0; i < actualCount; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: i % 3 === 0 ? 0xffffff : color,
          transparent: true,
          opacity: 1,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const mesh = new THREE.Mesh(this.sharedBoxGeo, mat);
        mesh.position.set(x, y, z + (Math.random() - 0.5) * 0.35);
        mesh.scale.setScalar(0.55 + Math.random() * 1.1);
        this.scene.add(mesh);

        const angle = Math.random() * Math.PI * 2;
        const spd = speed * (0.35 + Math.random() * 0.85);
        this.particles.push({
          mesh,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd + 1.5,
          vz: (Math.random() - 0.5) * spd * 0.7,
          gravity,
          life: 0,
          maxLife: 0.24 + Math.random() * 0.28,
          shrink: true
        });
      }
    }

    spawnShockwave(x, y, z, color = 0xffae22, rotY = Math.PI / 2, maxScale = 2.8, duration = 0.28) {
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(this.sharedRingGeo, mat);
      mesh.position.set(x, y, z);
      mesh.rotation.y = rotY;
      mesh.scale.setScalar(0.35);
      this.scene.add(mesh);
      this.rings.push({ mesh, life: 0, maxLife: duration, maxScale });
    }

    // Horizontal ground shockwave ring (Dragon Fury Rush / Cyber Blitz / Rift Smash)
    spawnGroundShockwave(x, z, color = 0xffae22, maxScale = 4.6, duration = 0.42) {
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(this.sharedRingGeo, mat);
      mesh.position.set(x, 0.06, z);
      mesh.rotation.x = -Math.PI / 2;
      mesh.scale.setScalar(0.45);
      this.scene.add(mesh);
      this.rings.push({ mesh, life: 0, maxLife: duration, maxScale });
    }

    // Speed-line afterimages during dash blitzes
    spawnAfterimage(x, y, color = 0x22d3ff, count = 4) {
      const isMobile = !!(window.RajonDevice && window.RajonDevice.isMobile);
      const actualCount = isMobile ? Math.max(1, Math.min(2, count)) : count;
      for (let i = 0; i < actualCount; i++) {
        const len = 0.8 + Math.random() * 1.1;
        const geo = new THREE.BoxGeometry(len, 0.06, 0.06);
        const mat = new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0xffffff : color,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(
          x + (Math.random() - 0.5) * 0.5,
          y + 0.35 + Math.random() * 1.45,
          (Math.random() - 0.5) * 0.4
        );
        this.scene.add(mesh);
        this.arcs.push({ mesh, geo, life: 0, maxLife: 0.22 });
      }
    }

    // Jagged electric lightning arc between two points (Cyber Valkyrie Blitz)
    spawnLightningArc(x1, y1, x2, y2, color = 0x22d3ff) {
      const pts = [];
      const segs = 7;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const jitter = i === 0 || i === segs ? 0 : 0.32;
        pts.push(new THREE.Vector3(
          THREE.MathUtils.lerp(x1, x2, t) + (Math.random() - 0.5) * jitter,
          THREE.MathUtils.lerp(y1, y2, t) + (Math.random() - 0.5) * jitter,
          (Math.random() - 0.5) * jitter
        ));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending
      });
      const line = new THREE.Line(geo, mat);
      this.scene.add(line);
      this.arcs.push({ mesh: line, geo, life: 0, maxLife: 0.16 });
    }

    // Crescent slash ribbon trail (Dragon Fury Kick / Abyssal Cataclysm Sword Slash)
    spawnSlashArc(x, y, dir, color = 0xa855f7, tilt = 0.4, scale = 1.35) {
      const geo = new THREE.TorusGeometry(0.95 * scale, 0.065, 8, 22, Math.PI * 0.85);
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x + dir * 0.55, y, 0.16);
      mesh.rotation.z = dir > 0 ? -Math.PI * 0.42 + tilt : Math.PI * 0.58 - tilt;
      this.scene.add(mesh);
      this.arcs.push({ mesh, geo, life: 0, maxLife: 0.24, spin: dir * 4.5 });
    }

    // Dark Rift Eruption on the ground (Shadow Sovereign Smash finisher)
    spawnDarkRift(x, z = 0) {
      const group = new THREE.Group();
      group.position.set(x, 0.04, z);

      const portalMat = new THREE.MeshBasicMaterial({
        color: 0x9333ea,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const portal = new THREE.Mesh(new THREE.CircleGeometry(1.75, 32), portalMat);
      portal.rotation.x = -Math.PI / 2;
      group.add(portal);

      const innerMat = new THREE.MeshBasicMaterial({
        color: 0x1ee683,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const innerRing = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.55, 32), innerMat);
      innerRing.rotation.x = -Math.PI / 2;
      innerRing.position.y = 0.02;
      group.add(innerRing);

      // Erupting shadow energy pillars
      const pillarCount = (window.RajonDevice && window.RajonDevice.isMobile) ? 4 : 6;
      for (let i = 0; i < pillarCount; i++) {
        const ang = (i / pillarCount) * Math.PI * 2;
        const pillar = new THREE.Mesh(
          new THREE.ConeGeometry(0.18, 2.8, 6),
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xa855f7 : 0x1ee683,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          })
        );
        pillar.position.set(Math.cos(ang) * 0.95, 1.35, Math.sin(ang) * 0.75);
        group.add(pillar);
      }

      this.scene.add(group);
      this.rifts.push({ group, life: 0, maxLife: 0.65 });
      this.spawnSparks(x, 0.5, z, 0xa855f7, 28, 8.5, 10);
      this.spawnSparks(x, 0.5, z, 0x1ee683, 18, 7.2, 8);
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.scene.remove(p.mesh);
          p.mesh.material.dispose();
          this.particles.splice(i, 1);
          continue;
        }
        p.vy -= p.gravity * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.x += dt * 10;
        p.mesh.rotation.y += dt * 10;
        const t = 1 - p.life / p.maxLife;
        p.mesh.material.opacity = t;
        if (p.shrink) p.mesh.scale.setScalar(Math.max(0.05, t));
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life += dt;
        if (r.life >= r.maxLife) {
          this.scene.remove(r.mesh);
          r.mesh.material.dispose();
          this.rings.splice(i, 1);
          continue;
        }
        const t = r.life / r.maxLife;
        r.mesh.scale.setScalar(0.35 + t * r.maxScale);
        r.mesh.material.opacity = 1 - t;
      }

      for (let i = this.arcs.length - 1; i >= 0; i--) {
        const a = this.arcs[i];
        a.life += dt;
        if (a.life >= a.maxLife) {
          this.scene.remove(a.mesh);
          a.geo.dispose();
          a.mesh.material.dispose();
          this.arcs.splice(i, 1);
          continue;
        }
        if (a.spin) a.mesh.rotation.z += a.spin * dt;
        a.mesh.material.opacity = 1 - a.life / a.maxLife;
      }

      for (let i = this.rifts.length - 1; i >= 0; i--) {
        const rf = this.rifts[i];
        rf.life += dt;
        if (rf.life >= rf.maxLife) {
          this.scene.remove(rf.group);
          rf.group.traverse((o) => {
            if (o.geometry) o.geometry.dispose();
            if (o.material) o.material.dispose();
          });
          this.rifts.splice(i, 1);
          continue;
        }
        const t = rf.life / rf.maxLife;
        const fade = t > 0.6 ? (1 - t) / 0.4 : 1;
        rf.group.scale.set(0.6 + t * 0.7, 1 + Math.sin(t * Math.PI) * 0.45, 0.6 + t * 0.7);
        rf.group.traverse((o) => {
          if (o.material) o.material.opacity = 0.88 * fade;
        });
      }
    }

    clear() {
      for (const p of this.particles) { this.scene.remove(p.mesh); p.mesh.material.dispose(); }
      for (const r of this.rings) { this.scene.remove(r.mesh); r.mesh.material.dispose(); }
      for (const a of this.arcs) { this.scene.remove(a.mesh); a.geo.dispose(); a.mesh.material.dispose(); }
      for (const rf of this.rifts) {
        this.scene.remove(rf.group);
        rf.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      }
      this.particles = [];
      this.rings = [];
      this.arcs = [];
      this.rifts = [];
    }
  }

  window.VFXManager = VFXManager;
})();
