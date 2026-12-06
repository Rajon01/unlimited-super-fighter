/* =========================================================
   UNLIMITED SUPER FIGHTER - Tactical Fighting AI (Easy / Normal / Hard)
   Balanced, readable reactions without frame-1 unfair hits.
   ========================================================= */

(function () {
  const DIFF_PROFILES = {
    easy: {
      label: 'Easy',
      reactRate: 0.42,
      attackCooldown: 0.95,
      blockChance: 0.14,
      comboChance: 0.16,
      specialChance: 0.10,
      ultChance: 0.18,
      aggression: 0.34
    },
    normal: {
      label: 'Normal',
      reactRate: 0.21,
      attackCooldown: 0.48,
      blockChance: 0.36,
      comboChance: 0.52,
      specialChance: 0.34,
      ultChance: 0.52,
      aggression: 0.62
    },
    hard: {
      label: 'Hard',
      reactRate: 0.11,
      attackCooldown: 0.24,
      blockChance: 0.64,
      comboChance: 0.78,
      specialChance: 0.58,
      ultChance: 0.82,
      aggression: 0.85
    }
  };

  class FighterAI {
    constructor(difficulty = 'normal') {
      this.setDifficulty(difficulty);
      this.thinkTimer = 0;
      this.attackCooldownTimer = 0;
      this.intent = {
        left: false,
        right: false,
        up: false,
        down: false,
        block: false,
        punch: false,
        kick: false,
        special1: false,
        ultimate: false
      };
      this.holdBlockTimer = 0;
    }

    setDifficulty(diff) {
      const key = (diff || 'normal').toLowerCase();
      this.difficulty = DIFF_PROFILES[key] ? key : 'normal';
      this.profile = DIFF_PROFILES[this.difficulty];
    }

    reset() {
      this.thinkTimer = 0.25;
      this.attackCooldownTimer = 0.3;
      this.holdBlockTimer = 0;
      this._clearAll();
    }

    _clearAll() {
      for (const k of Object.keys(this.intent)) {
        this.intent[k] = false;
      }
    }

    update(dt, self, foe, projectiles) {
      this.intent.punch = false;
      this.intent.kick = false;
      this.intent.special1 = false;
      this.intent.ultimate = false;
      this.intent.up = false;

      if (this.attackCooldownTimer > 0) {
        this.attackCooldownTimer -= dt;
      }

      if (this.holdBlockTimer > 0) {
        this.holdBlockTimer -= dt;
        if (this.holdBlockTimer <= 0) {
          this.intent.block = false;
          this.intent.down = false;
        }
      }

      this.thinkTimer -= dt;
      if (this.thinkTimer > 0) {
        return this.intent;
      }
      this.thinkTimer = this.profile.reactRate * (0.75 + Math.random() * 0.5);

      const dx = foe.x - self.x;
      const dist = Math.abs(dx);
      const towardLeft = dx < 0;

      this.intent.left = false;
      this.intent.right = false;
      if (this.holdBlockTimer <= 0) {
        this.intent.down = false;
        this.intent.block = false;
      }

      if (foe.state === 'dizzy') {
        if (dist > 1.8) {
          this.intent.left = towardLeft;
          this.intent.right = !towardLeft;
        } else if (this.attackCooldownTimer <= 0) {
          if (Math.random() < this.profile.ultChance) this.intent.ultimate = true;
          else this.intent.kick = true;
          this.attackCooldownTimer = this.profile.attackCooldown;
        }
        return this.intent;
      }

      const incomingProj = projectiles.some((p) => {
        if (p.owner === self) return false;
        const approaching = (p.vx > 0 && p.x < self.x) || (p.vx < 0 && p.x > self.x);
        return approaching && Math.abs(p.x - self.x) < 4.2 && Math.abs(p.y - (self.y + 1.0)) < 1.3;
      });

      const foeAttacking = ['punch1', 'punch2', 'punch3', 'fwdPunch', 'backPunch', 'uppercut', 'kick', 'kick2', 'kick3', 'fwdKick', 'backKick', 'heavyStrike', 'fwdHeavy', 'backHeavy', 'downHeavy', 'sweep', 'special1', 'aerial', 'fwdAerial', 'backAerial', 'downAerial', 'airkick'].includes(foe.state);

      if ((foeAttacking && dist < 2.6) || incomingProj) {
        if (Math.random() < this.profile.blockChance) {
          this.intent.block = true;
          this.intent.down = true;
          this.holdBlockTimer = 0.25 + Math.random() * 0.22;
          return this.intent;
        }
      }

      const canAttack = this.attackCooldownTimer <= 0;

      if (canAttack && self.superMeter >= 100 && dist < 7.5 && foe.y < 2.0 && Math.random() < this.profile.ultChance) {
        this.intent.ultimate = true;
        this.attackCooldownTimer = this.profile.attackCooldown * 1.8;
        return this.intent;
      }

      if (dist > 4.2) {
        if (canAttack && self.superMeter >= 25 && self.specialCooldown <= 0 && Math.random() < this.profile.specialChance * 0.65) {
          this.intent.special1 = true;
          this.attackCooldownTimer = this.profile.attackCooldown;
        } else if (Math.random() < this.profile.aggression) {
          this.intent.left = towardLeft;
          this.intent.right = !towardLeft;
        }
      } else if (dist > 1.95) {
        const roll = Math.random();
        if (roll < this.profile.aggression * 0.65) {
          this.intent.left = towardLeft;
          this.intent.right = !towardLeft;
        } else if (canAttack && self.superMeter >= 25 && self.specialCooldown <= 0 && roll < this.profile.aggression * 0.85) {
          this.intent.special1 = true;
          this.attackCooldownTimer = this.profile.attackCooldown;
        } else if (Math.random() < 0.30) {
          this.intent.up = true;
          this.intent.left = towardLeft;
          this.intent.right = !towardLeft;
        }
      } else {
        if (!canAttack) {
          if (Math.random() < 0.25) {
            this.intent.left = !towardLeft;
            this.intent.right = towardLeft;
          }
          return this.intent;
        }

        const roll = Math.random();
        if ((self.state === 'punch1' || self.state === 'punch2') && Math.random() < this.profile.comboChance) {
          this.intent.punch = true;
          this.attackCooldownTimer = this.profile.attackCooldown;
        } else if (roll < 0.45) {
          this.intent.punch = true;
          this.attackCooldownTimer = this.profile.attackCooldown;
        } else if (roll < 0.78) {
          this.intent.kick = true;
          this.attackCooldownTimer = this.profile.attackCooldown;
        } else if (roll < 0.90) {
          this.intent.down = true;
          this.intent.kick = true;
          this.attackCooldownTimer = this.profile.attackCooldown;
        } else {
          this.intent.left = !towardLeft;
          this.intent.right = towardLeft;
        }
      }

      return this.intent;
    }
  }

  window.FighterAI = FighterAI;
})();
