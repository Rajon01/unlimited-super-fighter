/* =========================================================
   RAJON KOMBAT - FBX Character & Animation Loader + Cache
   Uses THREE.FBXLoader + THREE.SkeletonUtils to load animated
   characters from models/modelscharacter_1..3/ while keeping
   memory lean by disposing duplicate meshes on anim-only FBXs.
   ========================================================= */

(function () {
  function disposeObjectResources(obj) {
    obj.traverse((child) => {
      if (child.geometry) {
        child.geometry.dispose();
      }
      if (child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const m of mats) {
          for (const key of Object.keys(m)) {
            const val = m[key];
            if (val && val.isTexture) {
              val.dispose();
            }
          }
          m.dispose();
        }
      }
    });
  }

  // Compute exact world-space bounding box accounting for SkinnedMesh bones!
  function computeSkinnedBounds(root) {
    root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    const v = new THREE.Vector3();
    let hasSamples = false;

    root.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry || !obj.geometry.attributes.position) return;
      const pos = obj.geometry.attributes.position;
      const step = Math.max(1, Math.floor(pos.count / 900));
      if (obj.isSkinnedMesh && typeof obj.boneTransform === 'function') {
        obj.skeleton.update();
        for (let i = 0; i < pos.count; i += step) {
          v.fromBufferAttribute(pos, i);
          obj.boneTransform(i, v);
          v.applyMatrix4(obj.matrixWorld);
          box.expandByPoint(v);
          hasSamples = true;
        }
      } else {
        for (let i = 0; i < pos.count; i += step) {
          v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
          box.expandByPoint(v);
          hasSamples = true;
        }
      }
    });

    if (!hasSamples) {
      box.setFromObject(root);
    }
    return box;
  }

  // Pick the real animated clip (e.g. mixamo.com) over empty/bind Take 001 stacks
  function pickBestAnimationClip(animations) {
    if (!animations || !animations.length) return null;
    const valid = animations.filter((c) => c && c.duration > 0.05 && c.tracks && c.tracks.length > 0);
    if (!valid.length) return animations[0];
    const mixamo = valid.find((c) => /mixamo/i.test(c.name));
    if (mixamo) return mixamo;
    const nonTake = valid.find((c) => !/^take\s*0*1$/i.test((c.name || '').trim()));
    if (nonTake) return nonTake;
    return valid.sort((a, b) => (b.tracks.length - a.tracks.length) || (b.duration - a.duration))[0];
  }

  // Strip horizontal XZ root-motion from Hips position tracks and auto-align units when mixing .fbx/.glb
  function sanitizeAnimationClip(clip, name, baseHipsPos = null) {
    const cloned = clip.clone();
    cloned.name = name;
    const targetY = (baseHipsPos && Math.abs(baseHipsPos.y) > 0.05) ? Math.abs(baseHipsPos.y) : 0;
    let clipUnitScale = 1;

    for (const track of cloned.tracks) {
      if (track.name.endsWith('.position') && /hips|pelvis|root/i.test(track.name)) {
        const vals = track.values;
        if (vals.length >= 3 && targetY > 0.05 && Math.abs(vals[1]) > 0.05) {
          const ratio = Math.abs(vals[1]) / targetY;
          if (ratio > 5 || ratio < 0.2) {
            clipUnitScale = targetY / Math.abs(vals[1]);
          }
        }
        break;
      }
    }

    for (const track of cloned.tracks) {
      if (track.name.endsWith('.position') && /hips|pelvis|root/i.test(track.name)) {
        const vals = track.values;
        if (vals.length >= 3) {
          const baseX = vals[0] * clipUnitScale;
          const baseZ = vals[2] * clipUnitScale;
          for (let i = 0; i < vals.length; i += 3) {
            vals[i] = baseX;
            vals[i + 1] = vals[i + 1] * clipUnitScale;
            vals[i + 2] = baseZ;
          }
        }
      } else if (clipUnitScale !== 1 && track.name.endsWith('.position')) {
        const vals = track.values;
        for (let i = 0; i < vals.length; i++) {
          vals[i] *= clipUnitScale;
        }
      }
    }
    return cloned;
  }

  class FBXCharacterCache {
    constructor() {
      this.cache = new Map();
      this.loadingPromises = new Map();
      this.pendingExtraClips = new Set();
      this.folderFilesCache = new Map();
      this._lazyQueue = [];
      this._lazyBusy = false;
    }

    _normalizeFBXKey(name) {
      return String(name || '')
        .toLowerCase()
        .replace(/\.fbx$/i, '')
        .replace(/[\s_-]+/g, '');
    }

    async _discoverFolderFBX(baseDir) {
      if (this.folderFilesCache.has(baseDir)) {
        return this.folderFilesCache.get(baseDir);
      }
      const map = new Map();
      try {
        const resp = await fetch(`${baseDir}/`, { cache: 'no-store' });
        if (resp.ok) {
          const html = await resp.text();
          const re = /href=["']([^"']+\.fbx)["']/gi;
          let m;
          while ((m = re.exec(html)) !== null) {
            const fname = decodeURIComponent(m[1].split('/').pop().split('?')[0]);
            map.set(this._normalizeFBXKey(fname), fname);
          }
        }
      } catch (_) {}
      this.folderFilesCache.set(baseDir, map);
      return map;
    }

    async _fetchArrayBufferWithProgress(url, onProgress) {
      const resp = await fetch(url);
      if (resp.status === 404) {
        const err = new Error(`HTTP 404 for ${url}`);
        err.is404 = true;
        throw err;
      }
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status} for ${url}`);
      }
      const total = parseInt(resp.headers.get('content-length') || '0', 10);
      if (onProgress) onProgress(total * 0.25, total);
      const buf = await resp.arrayBuffer();
      if (onProgress) onProgress(buf.byteLength, buf.byteLength);
      return buf;
    }

    async _tryFirstAvailableFBX(baseDir, fileCandidates, animationsOnly, onProgress) {
      let lastErr = null;
      const tryList = [...fileCandidates];

      for (let idx = 0; idx < tryList.length; idx++) {
        const fname = tryList[idx];
        const url = `${baseDir}/${encodeURIComponent(fname)}`;
        let buffer;
        try {
          buffer = await this._fetchArrayBufferWithProgress(url, onProgress);
        } catch (fetchErr) {
          if (fetchErr && fetchErr.is404) {
            lastErr = fetchErr;
            // On last exact candidate 404, try case/space-insensitive directory match fallback
            if (idx === tryList.length - 1) {
              const folderMap = await this._discoverFolderFBX(baseDir);
              for (const orig of fileCandidates) {
                const resolved = folderMap.get(this._normalizeFBXKey(orig));
                if (resolved && !tryList.includes(resolved)) {
                  tryList.push(resolved);
                }
              }
            }
            continue;
          }
          console.error('Fetch failed for FBX:', url, fetchErr);
          throw fetchErr;
        }
        try {
          const resourcePath = url.slice(0, url.lastIndexOf('/') + 1);
          if (/\.glb$/i.test(fname) || /\.gltf$/i.test(fname)) {
            const gltf = await new Promise((resolve, reject) => {
              const gltfLoader = new THREE.GLTFLoader();
              gltfLoader.parse(buffer, resourcePath, resolve, reject);
            });
            const group = gltf.scene || new THREE.Group();
            group.animations = gltf.animations || [];
            return { group, file: fname };
          }
          const loader = new THREE.FBXLoader();
          loader.animationsOnly = !!animationsOnly;
          const group = loader.parse(buffer, resourcePath);
          return { group, file: fname };
        } catch (parseErr) {
          console.error('Model parse failed for:', url, parseErr);
          throw new Error(`Parse failed on ${fname}: ${parseErr.message}`);
        }
      }
      throw lastErr || new Error(`No matching FBX found in ${baseDir}: ${fileCandidates.join(', ')}`);
    }

    async loadCharacter(def, onProgress) {
      if (this.cache.has(def.id)) {
        return this.cache.get(def.id);
      }
      if (this.loadingPromises.has(def.id)) {
        return this.loadingPromises.get(def.id);
      }

      const promise = this._doLoadCharacter(def, onProgress).finally(() => {
        this.loadingPromises.delete(def.id);
      });
      this.loadingPromises.set(def.id, promise);
      return promise;
    }

    async _doLoadCharacter(def, onProgress) {
      const coreEntries = Object.entries(def.coreClips);
      const hasBaseModel = Boolean(def.baseModel);
      const totalSteps = coreEntries.length + (hasBaseModel ? 1 : 0);
      const clips = {};
      const parsedFileClips = new Map();
      let baseGroup = null;
      let baseHipsPos = null;
      let baseBoxSize = new THREE.Vector3(0.8, 1.8, 0.5);

      const resolveBaseHipsPos = (grp) => {
        if (!grp) return null;
        let found = null;
        grp.traverse((o) => {
          if (!found && o.isBone && /hips|pelvis|root/i.test(o.name)) {
            found = o.position.clone();
          }
        });
        return found;
      };

      if (hasBaseModel) {
        const { group, file } = await this._tryFirstAvailableFBX(def.folder, [def.baseModel], false, (loaded, total) => {
          if (onProgress) {
            const subFrac = total ? loaded / total : 0.5;
            const overall = subFrac / totalSteps;
            const mb = (loaded / 1048576).toFixed(1);
            const totMb = (total / 1048576).toFixed(1);
            onProgress(overall, `${def.name}: MESH (${def.baseModel} — ${mb}/${totMb} MB)`);
          }
        });
        baseGroup = group;
        baseHipsPos = resolveBaseHipsPos(baseGroup);
        const rawBaseClip = pickBestAnimationClip(group.animations);
        if (rawBaseClip) {
          parsedFileClips.set(file, rawBaseClip);
        }
      }

      for (let i = 0; i < coreEntries.length; i++) {
        const [clipKey, candidates] = coreEntries[i];
        const stepLabel = `${def.name}: ${clipKey.toUpperCase()}`;
        const animOnly = hasBaseModel || i > 0;
        const stepOffset = hasBaseModel ? 1 : 0;

        try {
          const fnameHint = candidates[0] || clipKey;
          if (animOnly && parsedFileClips.has(fnameHint)) {
            clips[clipKey] = sanitizeAnimationClip(parsedFileClips.get(fnameHint), clipKey, baseHipsPos);
            continue;
          }

          const { group, file } = await this._tryFirstAvailableFBX(def.folder, candidates, animOnly, (loaded, total) => {
            if (onProgress) {
              const subFrac = total ? loaded / total : 0.5;
              const overall = (i + stepOffset + subFrac) / totalSteps;
              const mb = (loaded / 1048576).toFixed(1);
              const totMb = (total / 1048576).toFixed(1);
              onProgress(overall, `${stepLabel} (${fnameHint} — ${mb}/${totMb} MB)`);
            }
          });

          const rawClip = pickBestAnimationClip(group.animations);
          if (!animOnly) {
            baseGroup = group;
            baseHipsPos = resolveBaseHipsPos(baseGroup);
          }
          if (rawClip) {
            parsedFileClips.set(file, rawClip);
            clips[clipKey] = sanitizeAnimationClip(rawClip, clipKey, baseHipsPos);
          }

          if (animOnly) {
            disposeObjectResources(group);
          }
        } catch (clipErr) {
          if (!animOnly) {
            throw clipErr;
          }
          console.warn(`Secondary clip '${clipKey}' failed for ${def.name}, falling back to idle:`, clipErr);
          if (clips.idle) {
            clips[clipKey] = clips.idle;
          }
        }
      }

      if (!baseGroup) {
        throw new Error(`Failed to load base FBX for ${def.name}`);
      }

      // Normalize scale, center X/Z, and ground cleanly on y = 0
      baseGroup.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
          obj.frustumCulled = false; // Essential for SkinnedMesh animations!
          if (obj.geometry) {
            if (!obj.geometry.attributes.normal || obj.geometry.attributes.normal.count === 0) {
              obj.geometry.computeVertexNormals();
            }
            if (obj.geometry.attributes.color) {
              obj.geometry.deleteAttribute('color');
            }
          }
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const m of mats) {
              m.vertexColors = false;
              if (m.metalness !== undefined) m.metalness = Math.min(m.metalness, 0.15);
              if (m.roughness !== undefined) m.roughness = THREE.MathUtils.clamp(m.roughness, 0.65, 0.8);
              if (m.map) {
                if (m.color) m.color.setHex(0xffffff);
                if (THREE.SRGBColorSpace !== undefined) {
                  m.map.colorSpace = THREE.SRGBColorSpace;
                } else {
                  m.map.encoding = THREE.LinearEncoding;
                }
                m.map.needsUpdate = true;
              } else if (m.color) {
                const lum = m.color.r * 0.299 + m.color.g * 0.587 + m.color.b * 0.114;
                const specLum = m.specular ? (m.specular.r * 0.299 + m.specular.g * 0.587 + m.specular.b * 0.114) : 1;
                if (lum < 0.08 && specLum < 0.15) {
                  m.color.setHex(0x6b7488);
                  if (m.specular) m.specular.setHex(0xd8c3a5);
                }
              }
              if (m.shininess !== undefined) m.shininess = Math.min(m.shininess, 32);
              m.needsUpdate = true;
            }
          }
        }
      });

      // 1. Measure anatomical standing body height from straight bind T-pose (before idle crouch/stance)
      //    so bent knees or tall overhead weapons (e.g. swords/axes) never distort character scale.
      const bindBox = computeSkinnedBounds(baseGroup);
      const bindSize = new THREE.Vector3();
      bindBox.getSize(bindSize);

      baseGroup.updateMatrixWorld(true);
      const boneWorldPos = new THREE.Vector3();
      let headTopY = -Infinity;
      let headBoneY = -Infinity;
      baseGroup.traverse((obj) => {
        if (!obj.isBone) return;
        const bname = obj.name || '';
        obj.getWorldPosition(boneWorldPos);
        if (/headtop|head_top|head_end/i.test(bname)) {
          if (boneWorldPos.y > headTopY) headTopY = boneWorldPos.y;
        } else if (/head/i.test(bname) && !/weapon|sword|blade/i.test(bname)) {
          if (boneWorldPos.y > headBoneY) headBoneY = boneWorldPos.y;
        }
      });

      let bodyHeight = bindSize.y;
      if (Number.isFinite(headTopY) && headTopY > bindBox.min.y + 0.1) {
        bodyHeight = headTopY - bindBox.min.y;
      } else if (Number.isFinite(headBoneY) && headBoneY > bindBox.min.y + 0.1) {
        bodyHeight = (headBoneY - bindBox.min.y) / 0.88;
      }

      const unifiedHeight = window.UNIFIED_FIGHTER_HEIGHT || def.targetHeight || 2.04;
      const normScale = unifiedHeight / Math.max(0.001, bodyHeight);

      // 2. Apply uniform scale & evaluate active resting idle pose for centering and y = 0 foot grounding
      let tempMixer = null;
      if (clips.idle) {
        tempMixer = new THREE.AnimationMixer(baseGroup);
        const tempAction = tempMixer.clipAction(clips.idle);
        tempAction.setLoop(THREE.LoopRepeat, Infinity);
        tempAction.play();
        tempMixer.update(0.02);
      }

      const idleBox = computeSkinnedBounds(baseGroup);
      const idleCenter = new THREE.Vector3();
      idleBox.getCenter(idleCenter);

      const normalizedPivot = new THREE.Group();
      baseGroup.scale.multiplyScalar(normScale);
      baseGroup.position.set(
        -idleCenter.x * normScale,
        -idleBox.min.y * normScale,
        -idleCenter.z * normScale
      );
      if (def.rawFacingYaw) {
        baseGroup.rotation.y += def.rawFacingYaw;
      }
      normalizedPivot.add(baseGroup);

      // Sample resting idle foot floor across idle phases while pose is active
      let idleMinY = Infinity;
      let finalBox = computeSkinnedBounds(normalizedPivot);
      finalBox.getSize(baseBoxSize);
      baseBoxSize.y = Math.min(baseBoxSize.y, unifiedHeight);
      idleMinY = Math.min(idleMinY, finalBox.min.y);
      if (tempMixer && clips.idle && clips.idle.duration > 0.1) {
        const dur = clips.idle.duration;
        for (const frac of [0.25, 0.5, 0.75]) {
          tempMixer.setTime(dur * frac);
          const sampleBox = computeSkinnedBounds(normalizedPivot);
          if (sampleBox.min.y < idleMinY) idleMinY = sampleBox.min.y;
        }
        tempMixer.stopAllAction();
        tempMixer.uncacheRoot(baseGroup);
      } else if (tempMixer) {
        tempMixer.stopAllAction();
        tempMixer.uncacheRoot(baseGroup);
      }
      if (Number.isFinite(idleMinY)) {
        normalizedPivot.position.y -= idleMinY;
      }

      const template = {
        id: def.id,
        def,
        pivot: normalizedPivot,
        baseHipsPos,
        clips,
        clipPools: {
          idle: [],
          punchCombo: [],
          kickCombo: [],
          heavy: [],
          aerial: [],
          crouch: [],
          evade: []
        },
        height: baseBoxSize.y,
        width: Math.min(1.2, baseBoxSize.x),
        depth: Math.min(0.8, baseBoxSize.z)
      };

      for (const [k, clip] of Object.entries(clips)) {
        this._registerClipToPools(k, clip, template);
      }

      this.cache.set(def.id, template);

      // Kick off silent background streaming for secondary flair animations on desktop;
      // on mobile/touch, reuse already-parsed buffers immediately and lazy-load others on demand.
      if (def.extraClips || def.autoDiscoverAllFBX) {
        if (window.RajonDevice && window.RajonDevice.isMobile) {
          if (def.extraClips) {
            for (const [clipKey, candidates] of Object.entries(def.extraClips)) {
              if (template.clips[clipKey]) continue;
              const fname = candidates[0];
              if (parsedFileClips && parsedFileClips.has(fname)) {
                const c = sanitizeAnimationClip(parsedFileClips.get(fname), clipKey, template.baseHipsPos);
                template.clips[clipKey] = c;
                this._registerClipToPools(clipKey, c, template);
              }
            }
          }
          parsedFileClips.clear();
        } else {
          this._streamExtraAndDiscoverClips(def, template, parsedFileClips);
        }
      }

      return template;
    }

    _registerClipToPools(clipKey, clip, template) {
      if (!clip || !clip.tracks || clip.tracks.length === 0 || clip.duration <= 0.05) return;
      const pools = template.clipPools;
      if (!pools) return;
      const addUnique = (poolName, key) => {
        if (pools[poolName] && !pools[poolName].includes(key)) {
          pools[poolName].push(key);
        }
      };
      if (clipKey === 'idle' || /^idle\d*$/i.test(clipKey)) addUnique('idle', clipKey);
      if (/^(punch|cross|hook|uppercut|elbow|backPunch|fwdPunch)/i.test(clipKey)) addUnique('punchCombo', clipKey);
      if (/^(kick|sweep|fwdKick|backKick)/i.test(clipKey)) addUnique('kickCombo', clipKey);
      if (/^(heavy|smash|ult|punch3|kick3)/i.test(clipKey)) addUnique('heavy', clipKey);
      if (/^(aerial|airkick|flying)/i.test(clipKey)) addUnique('aerial', clipKey);
      if (/^(crouch|cover)/i.test(clipKey)) addUnique('crouch', clipKey);
      if (/^(roll|turn|runStop|evade)/i.test(clipKey)) addUnique('evade', clipKey);
    }

    _categorizeDiscoveredFile(fname, rawClip, template) {
      if (!rawClip || !rawClip.tracks || rawClip.tracks.length === 0 || rawClip.duration <= 0.05) return;
      if (template && template.def && template.def.excludeClipPattern && template.def.excludeClipPattern.test(fname)) {
        return;
      }
      const lower = fname.toLowerCase();
      const safeKey = 'disc_' + lower.replace(/\.fbx$/i, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
      const assign = (slot, poolName) => {
        if (!template.clips[slot]) {
          template.clips[slot] = sanitizeAnimationClip(rawClip, slot);
        }
        const poolKey = slot;
        this._registerClipToPools(poolKey, template.clips[slot], template);
        if (poolName && template.clipPools[poolName] && !template.clipPools[poolName].includes(poolKey)) {
          template.clipPools[poolName].push(poolKey);
        }
      };

      // Always keep a clean alias by normalized filename so nothing is ever lost
      if (!template.clips[safeKey]) {
        template.clips[safeKey] = sanitizeAnimationClip(rawClip, safeKey);
      }

      if (lower.includes('idle')) {
        if (lower.includes('fall')) assign('fall', null);
        else assign(safeKey, 'idle');
      } else if (lower.includes('crouched sneaking left') || lower.includes('left cover sneak')) {
        assign(lower.includes('crouched') ? 'crouchLeft' : 'coverLeft', 'crouch');
      } else if (lower.includes('crouched sneaking right') || lower.includes('right cover sneak')) {
        assign(lower.includes('crouched') ? 'crouchRight' : 'coverRight', 'crouch');
      } else if (lower.includes('stand to cover')) {
        assign(lower.includes('(2)') ? 'crouchEnter2' : 'crouchEnter', 'crouch');
      } else if (lower.includes('cover to stand')) {
        assign(lower.includes('(2)') ? 'crouchExit2' : 'crouchExit', 'crouch');
      } else if (lower.includes('left turn')) {
        assign('turnLeft', 'evade');
      } else if (lower.includes('right turn')) {
        assign('turnRight', 'evade');
      } else if (lower.includes('run to stop')) {
        assign('runStop', 'evade');
      } else if (lower.includes('falling to roll')) {
        assign('roll', 'evade');
      } else if (lower.includes('hard landing')) {
        assign('landHeavy', 'evade');
      } else if (lower.includes('jumping up')) {
        assign('jump', null);
      } else if (lower.includes('walk') && lower.includes('back')) {
        assign('walkBack', null);
      } else if (lower.includes('walking')) {
        assign('walk', null);
      } else if (lower.includes('running')) {
        assign('run', null);
      } else if (lower.includes('knee') || lower.includes('flying')) {
        assign('punch3', 'punchCombo');
        assign('aerial', 'aerial');
      } else if (lower.includes('cross punch') || lower.includes('jab') || lower.includes('light')) {
        assign(safeKey, 'punchCombo');
      } else if (lower.includes('hook') || lower.includes('uppercut') || lower.includes('elbow') || lower.includes('punch')) {
        assign(safeKey, 'punchCombo');
      } else if (lower.includes('hurricane') || lower.includes('inverted') || lower.includes('flip') || lower.includes('roundhouse') || lower.includes('side') || lower.includes('kick')) {
        assign(safeKey, 'kickCombo');
      } else if (lower.includes('block')) {
        assign(safeKey, null);
      } else if (lower.includes('knocked down')) {
        assign('knockdown', null);
      } else if (lower.includes('getting up')) {
        assign('getup', null);
      } else if (lower.includes('reaction') || lower.includes('hit')) {
        assign(safeKey, null);
      }
    }

    async _streamExtraAndDiscoverClips(def, template, parsedFileClips) {
      let folderMap = null;
      if (def.autoDiscoverAllFBX) {
        folderMap = await this._discoverFolderFBX(def.folder);
      }

      await this._streamExtraClips(def, template, parsedFileClips, folderMap);
      if (!def.autoDiscoverAllFBX || !folderMap) return;

      for (const fname of folderMap.values()) {
        if (def.excludeClipPattern && def.excludeClipPattern.test(fname)) continue;
        if (parsedFileClips && parsedFileClips.has(fname)) {
          this._categorizeDiscoveredFile(fname, parsedFileClips.get(fname), template);
          continue;
        }
        try {
          const { group, file } = await this._tryFirstAvailableFBX(def.folder, [fname], true);
          const rawClip = pickBestAnimationClip(group.animations);
          if (rawClip && rawClip.tracks && rawClip.tracks.length > 0 && rawClip.duration > 0.05) {
            if (parsedFileClips) parsedFileClips.set(file, rawClip);
            this._categorizeDiscoveredFile(file, rawClip, template);
          }
          disposeObjectResources(group);
        } catch (_) {}
      }
    }

    requestExtraClip(charId, clipKey) {
      const template = this.cache.get(charId);
      if (!template || !template.def || !template.def.extraClips) return;
      if (template.clips[clipKey]) return;
      const candidates = template.def.extraClips[clipKey];
      if (!candidates || !candidates.length) return;

      const token = `${charId}:${clipKey}`;
      if (this.pendingExtraClips.has(token)) return;
      this.pendingExtraClips.add(token);
      this._lazyQueue.push({ def: template.def, template, clipKey, candidates, token });
      this._drainLazyQueue();
    }

    async _drainLazyQueue() {
      if (this._lazyBusy) return;
      this._lazyBusy = true;
      try {
        while (this._lazyQueue.length > 0) {
          const item = this._lazyQueue.shift();
          if (!item || item.template.clips[item.clipKey]) continue;
          try {
            const { group } = await this._tryFirstAvailableFBX(item.def.folder, item.candidates, true);
            const rawClip = pickBestAnimationClip(group.animations);
            if (rawClip) {
              item.template.clips[item.clipKey] = sanitizeAnimationClip(rawClip, item.clipKey, item.template.baseHipsPos);
            }
            disposeObjectResources(group);
          } catch (e) {
            // Optional clip missing — fallback already handled seamlessly
          } finally {
            this.pendingExtraClips.delete(item.token);
          }
        }
      } finally {
        this._lazyBusy = false;
      }
    }

    async _streamExtraClips(def, template, parsedFileClips, folderMap = null) {
      for (const [clipKey, candidates] of Object.entries(def.extraClips)) {
        if (template.clips[clipKey]) continue;
        try {
          const filtered = candidates.filter((c) => !(def.excludeClipPattern && def.excludeClipPattern.test(c)));
          const available = (folderMap && folderMap.size > 0)
            ? filtered.filter((c) => folderMap.has(this._normalizeFBXKey(c)))
            : filtered;
          if (!available.length) continue;

          const fname = available[0];
          if (parsedFileClips && parsedFileClips.has(fname)) {
            template.clips[clipKey] = sanitizeAnimationClip(parsedFileClips.get(fname), clipKey, template.baseHipsPos);
            continue;
          }
          const { group, file } = await this._tryFirstAvailableFBX(def.folder, available, true);
          const rawClip = pickBestAnimationClip(group.animations);
          if (rawClip) {
            if (parsedFileClips) parsedFileClips.set(file, rawClip);
            template.clips[clipKey] = sanitizeAnimationClip(rawClip, clipKey, template.baseHipsPos);
          }
          disposeObjectResources(group);
        } catch (e) {
          // Optional or deleted clip missing — fallback already handled seamlessly
        }
      }
    }
  }

  window.RajonFBXCache = new FBXCharacterCache();
})();
