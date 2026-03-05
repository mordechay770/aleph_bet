// ====================================================
//  משחק הניקוד — nikud-game.js
// ====================================================

// ---- Station — תחנת ניקוד ----
class Station {
  constructor(letter, nikudData, x, trackY) {
    this.letter   = letter;
    this.nikud    = nikudData;
    this.x        = x;
    this.trackY   = trackY;
    this.poleH    = 100;
    this.signW    = 82;
    this.signH    = 80;
    this.state    = 'idle';   // idle | highlight | success | error
    this.flashT   = 0;
    this.pulse    = Math.random() * Math.PI * 2;
  }

  update(dt) {
    this.pulse += 0.05;
    if (this.flashT > 0) this.flashT -= dt;
    if (this.flashT <= 0 && (this.state === 'success' || this.state === 'error')) {
      this.state = 'idle';
    }
  }

  draw(ctx) {
    const px = this.x;
    const py = this.trackY;
    const sx = px - this.signW / 2;
    const sy = py - this.poleH - this.signH;

    // Pole
    ctx.beginPath();
    ctx.moveTo(px, py - 4);
    ctx.lineTo(px, py - this.poleH);
    ctx.strokeStyle = '#6D4C41';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Sign background colour
    let bg = this.nikud.color;
    if (this.state === 'success') bg = '#27AE60';
    if (this.state === 'error')   bg = '#E74C3C';

    // Highlight pulse
    const glow = this.state === 'highlight' ? 18 + Math.sin(this.pulse) * 8 : 6;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(sx, sy, this.signW, this.signH, 12);
    ctx.fillStyle = bg;
    ctx.shadowColor = this.state === 'highlight' ? '#FFFFFF' : 'rgba(0,0,0,0.3)';
    ctx.shadowBlur  = glow;
    ctx.fill();

    // Border
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Letter + nikud (large)
    ctx.fillStyle = 'white';
    ctx.font = `bold 38px 'Arial Hebrew', serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.letter + this.nikud.sign, px, sy + this.signH * 0.42);

    // Nikud name (small)
    ctx.font = `bold 11px 'Arial Hebrew', Arial`;
    ctx.fillText(this.nikud.name, px, sy + this.signH * 0.82);
    ctx.restore();
  }

  contains(px, py) {
    const sx = this.x - this.signW / 2;
    const sy = this.trackY - this.poleH - this.signH;
    return px >= sx && px <= sx + this.signW && py >= sy && py <= sy + this.signH;
  }

  flashSuccess() {
    this.state  = 'success';
    this.flashT = 1200;
  }

  flashError() {
    this.state  = 'error';
    this.flashT = 600;
  }

  setHighlight(on) {
    if (this.state !== 'success' && this.state !== 'error') {
      this.state = on ? 'highlight' : 'idle';
    }
  }
}

// ---- Vehicle — רכב / רכבת ----
class Vehicle {
  constructor(type, letter, x, trackY) {
    this.type       = type;   // 'car' | 'train'
    this.letter     = letter;
    this.x          = x;
    this.y          = trackY;
    this.targetX    = x;
    this.speed      = 3;
    this.moving     = false;
    this._onArrived = null;
    this.wheelAngle = 0;
    this.smokeT     = 0;
  }

  moveTo(x, cb) {
    this.targetX    = x;
    this.moving     = true;
    this._onArrived = cb;
  }

  update(dt) {
    if (!this.moving) return;
    const dx = this.targetX - this.x;
    if (Math.abs(dx) <= this.speed + 0.5) {
      this.x      = this.targetX;
      this.moving = false;
      const cb    = this._onArrived;
      this._onArrived = null;
      if (cb) cb();
    } else {
      this.x += Math.sign(dx) * this.speed;
    }
    this.wheelAngle += 0.18;
    if (dt) this.smokeT += dt;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    if (this.type === 'train') this._drawTrain(ctx);
    else                       this._drawCar(ctx);
    ctx.restore();
  }

  _drawCar(ctx) {
    // Shadow
    ctx.beginPath();
    ctx.ellipse(0, 6, 36, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fill();

    // Body
    ctx.fillStyle = '#E74C3C';
    ctx.beginPath();
    ctx.roundRect(-34, -26, 68, 26, 6);
    ctx.fill();

    // Cabin
    ctx.fillStyle = '#C0392B';
    ctx.beginPath();
    ctx.roundRect(-20, -44, 42, 20, 5);
    ctx.fill();

    // Windows
    ctx.fillStyle = '#AED6F1';
    ctx.beginPath(); ctx.roundRect(-17, -41, 16, 13, 3); ctx.fill();
    ctx.beginPath(); ctx.roundRect(3,   -41, 15, 13, 3); ctx.fill();

    // Letter
    ctx.fillStyle = 'white';
    ctx.font = `bold 20px 'Arial Hebrew', serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.letter, 0, -13);

    // Wheels
    [-20, 20].forEach(wx => this._drawWheel(ctx, wx, 2, 11));
  }

  _drawTrain(ctx) {
    // Smoke when moving
    if (this.moving) {
      const t = this.smokeT / 180;
      [0, 1, 2].forEach(i => {
        const ofs = i * 0.6;
        ctx.beginPath();
        ctx.arc(-18, -55 - i * 10 + Math.sin(t + ofs) * 4, 7 + i * 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200,210,220,${0.55 - i * 0.15})`;
        ctx.fill();
      });
    }

    // Shadow
    ctx.beginPath();
    ctx.ellipse(0, 6, 48, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fill();

    // Body
    ctx.fillStyle = '#2980B9';
    ctx.beginPath();
    ctx.roundRect(-48, -34, 96, 34, 7);
    ctx.fill();

    // Front bumper
    ctx.fillStyle = '#1A5276';
    ctx.beginPath();
    ctx.roundRect(42, -26, 12, 22, 3);
    ctx.fill();

    // Chimney
    ctx.fillStyle = '#1A5276';
    ctx.beginPath();
    ctx.roundRect(-26, -52, 14, 20, 3);
    ctx.fill();

    // Windows
    ctx.fillStyle = '#AED6F1';
    [-28, -6, 16].forEach(wx => {
      ctx.beginPath();
      ctx.roundRect(wx - 8, -28, 17, 15, 3);
      ctx.fill();
    });

    // Letter on front
    ctx.fillStyle = 'white';
    ctx.font = `bold 24px 'Arial Hebrew', serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.letter, -5, -16);

    // Wheels
    [-30, -6, 20].forEach(wx => this._drawWheel(ctx, wx, 3, 12));
  }

  _drawWheel(ctx, wx, wy, r) {
    ctx.save();
    ctx.translate(wx, wy);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#1A252F'; ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = '#95A5A6'; ctx.fill();
    ctx.rotate(this.wheelAngle);
    ctx.beginPath(); ctx.moveTo(-r + 2, 0); ctx.lineTo(r - 2, 0);
    ctx.strokeStyle = '#7F8C8D'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
}

// ---- NikudGame — מנהל ראשי ----
class NikudGame {
  constructor(canvas, sound) {
    this.canvas  = canvas;
    this.ctx     = canvas.getContext('2d');
    this.sound   = sound;

    this.vehicleType   = 'train';
    this.mode          = 'practice';
    this.currentLevel  = 1;
    this.score         = 0;
    this.lives         = 3;
    this.state         = 'idle';

    this.stations  = [];
    this.vehicle   = null;
    this.particles = [];
    this.floats    = [];
    this.levelData = null;
    this.trackY    = 0;

    this.targetNikud   = null;
    this.hitsNeeded    = 6;
    this.hitsCount     = 0;
    this.canClick      = true;

    // Practice auto-drive
    this.prIdx   = 0;
    this.prTimer = 0;
    this.prPhase = 'idle';

    this.bgOffset  = 0;
    this._lastTs   = 0;
    this._rafId    = null;

    this._onClick = (e) => {
      if (window.activeGame !== 'nikud') return;
      this.sound.resume();
      const r = this.canvas.getBoundingClientRect();
      this._handleClick(e.clientX - r.left, e.clientY - r.top);
    };
    this._onTouch = (e) => {
      if (window.activeGame !== 'nikud') return;
      e.preventDefault();
      this.sound.resume();
      const t = e.touches[0];
      const r = this.canvas.getBoundingClientRect();
      this._handleClick(t.clientX - r.left, t.clientY - r.top);
    };
  }

  // ---- activate / deactivate ----
  _activate() {
    window.activeGame = 'nikud';
    this.canvas.addEventListener('click', this._onClick);
    this.canvas.addEventListener('touchstart', this._onTouch, { passive: false });
    this._startLoop();
  }

  _deactivate() {
    window.activeGame = 'alephbet';
    this.canvas.removeEventListener('click', this._onClick);
    this.canvas.removeEventListener('touchstart', this._onTouch);
    if (this._rafId) { cancelAnimationFrame(this._rafId); this._rafId = null; }
  }

  // ---- start ----
  start(vehicleType, mode, levelNum) {
    this.vehicleType  = vehicleType;
    this.mode         = mode;
    this.currentLevel = levelNum;
    this.score        = 0;
    this.lives        = 3;
    this._startLevel(levelNum);
    this._activate();
  }

  _startLevel(n) {
    const lvl = NIKUD_LEVELS[Math.min(n, NIKUD_LEVELS.length) - 1];
    this.levelData    = lvl;
    this.hitsNeeded   = lvl.hitsNeeded;
    this.hitsCount    = 0;
    this.canClick     = true;
    this.particles    = [];
    this.floats       = [];
    this.trackY       = Math.round(this.canvas.height * 0.60);

    // Build stations
    const count   = lvl.nikud.length;
    const margin  = 85;
    const availW  = this.canvas.width - margin * 2;
    const spacing = count > 1 ? availW / (count - 1) : 0;
    this.stations = lvl.nikud.map((sign, i) => {
      const nd = getNikudData(sign);
      const x  = count === 1 ? this.canvas.width / 2 : margin + i * spacing;
      return new Station(lvl.letter, nd, x, this.trackY);
    });

    // Vehicle starts at left, off-screen
    const startX  = 30;
    this.vehicle  = new Vehicle(this.vehicleType, lvl.letter, startX, this.trackY);
    this.vehicle.speed = this.mode === 'practice' ? 2.2 : 3.5;

    if (this.mode === 'practice') {
      this.prIdx   = 0;
      this.prPhase = 'delay';
      this.prTimer = 700;
    } else {
      this._pickTarget();
    }

    this.state = 'playing';
    this._updateHUD();
  }

  // ---- Quiz: pick target ----
  _pickTarget() {
    const signs = this.levelData.nikud;
    let s;
    do { s = signs[Math.floor(Math.random() * signs.length)]; }
    while (s === (this.targetNikud?.sign) && signs.length > 1);
    this.targetNikud = getNikudData(s);
    this.canClick = true;

    // Announce
    const combo = this.levelData.letter + this.targetNikud.sign;
    setTimeout(() => {
      this.sound.speakLetter(combo + ' — ' + this.targetNikud.name);
    }, 350);

    this._updateHUD();
  }

  // ---- Click handler ----
  _handleClick(px, py) {
    if (this.state !== 'playing' || !this.canClick) return;

    for (const st of this.stations) {
      if (!st.contains(px, py)) continue;

      if (this.mode === 'practice') {
        // In practice: just speak clicked station
        const combo = this.levelData.letter + st.nikud.sign;
        this.sound.speakLetter(combo);
        st.flashSuccess();
        this._burst(st.x, this.trackY - 130, st.nikud.color, false);
      } else {
        this._quizAnswer(st);
      }
      break;
    }
  }

  _quizAnswer(st) {
    const correct = st.nikud.sign === this.targetNikud.sign;
    this.canClick = false;

    if (correct) {
      this.vehicle.moveTo(st.x, () => {
        st.flashSuccess();
        const combo = this.levelData.letter + st.nikud.sign;
        this.sound.playSuccess();
        this.sound.speakLetter(combo);
        this._burst(st.x, this.trackY - 140, st.nikud.color, true);
        this.score     += 10;
        this.hitsCount += 1;
        this.floats.push(new FloatingText(st.x, this.trackY - 175, '+10', '#FFD700'));
        this._updateHUD();

        setTimeout(() => {
          if (this.hitsCount >= this.hitsNeeded) {
            this._levelComplete();
          } else {
            this._pickTarget();
          }
        }, 1800);
      });
    } else {
      st.flashError();
      this.sound.playError();
      this.lives = Math.max(0, this.lives - 1);
      this.floats.push(new FloatingText(st.x, this.trackY - 175, '✗', '#FF4444'));
      this._updateHUD();
      setTimeout(() => {
        if (this.lives <= 0) this._gameOver();
        else { this.canClick = true; }
      }, 700);
    }
  }

  // ---- Practice auto-drive ----
  _updatePractice(dt) {
    this.prTimer -= dt;

    if (this.prPhase === 'delay' && this.prTimer <= 0) {
      // Drive to current station
      const target = this.stations[this.prIdx];
      this.vehicle.moveTo(target.x, () => {
        this.prPhase = 'arrived';
        this.prTimer = 400;
      });
      this.prPhase = 'driving';
    }

    if (this.prPhase === 'arrived' && this.prTimer <= 0) {
      const st    = this.stations[this.prIdx];
      const combo = this.levelData.letter + st.nikud.sign;
      this.sound.speakLetter(combo);
      st.flashSuccess();
      this._burst(st.x, this.trackY - 140, st.nikud.color, false);
      this.prPhase = 'waiting';
      this.prTimer = 2400;
    }

    if (this.prPhase === 'waiting' && this.prTimer <= 0) {
      this.prIdx++;
      if (this.prIdx >= this.stations.length) {
        this.prIdx = 0;
        // Drive back to start
        this.vehicle.moveTo(30, () => {
          this.prPhase = 'delay';
          this.prTimer = 500;
        });
        this.prPhase = 'driving';
      } else {
        const target = this.stations[this.prIdx];
        this.vehicle.moveTo(target.x, () => {
          this.prPhase = 'arrived';
          this.prTimer = 400;
        });
        this.prPhase = 'driving';
      }
    }
  }

  // ---- Level complete / Game over ----
  _levelComplete() {
    this.state = 'done';
    this.sound.playLevelUp();
    this._deactivate();

    const stars = this.lives === 3 ? 3 : this.lives >= 2 ? 2 : 1;
    document.getElementById('nlc-title').textContent  = this.levelData.name + ' — הושלם!';
    document.getElementById('nlc-stars').textContent  = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    document.getElementById('nlc-score').textContent  = this.score;
    const isLast = this.currentLevel >= NIKUD_LEVELS.length;
    document.getElementById('btn-nikud-next').style.display = isLast ? 'none' : 'inline-block';

    this._showScreen('nikud-level-complete-screen');
    document.getElementById('nikud-hud').classList.remove('active');

    this._saveScore();
  }

  _gameOver() {
    this.state = 'done';
    this.sound.playGameOver();
    this._deactivate();

    document.getElementById('ngo-score').textContent = this.score;
    document.getElementById('ngo-level').textContent = `הגעת עד ${this.levelData?.name}`;
    this._showScreen('nikud-game-over-screen');
    document.getElementById('nikud-hud').classList.remove('active');

    this._saveScore();
  }

  _saveScore() {
    const arr = JSON.parse(localStorage.getItem('nikudScores') || '[]');
    arr.push({ name: window.currentPlayerName || 'שחקן', score: this.score, level: this.currentLevel });
    arr.sort((a, b) => b.score - a.score);
    localStorage.setItem('nikudScores', JSON.stringify(arr.slice(0, 10)));
  }

  // ---- HUD ----
  _updateHUD() {
    const hud = document.getElementById('nikud-hud');
    if (!hud) return;
    hud.classList.add('active');
    document.getElementById('nhud-lives').textContent = '❤️'.repeat(this.lives) + '🖤'.repeat(Math.max(0, 3 - this.lives));
    document.getElementById('nhud-score').textContent = `${this.score} נק׳`;
    document.getElementById('nhud-level').textContent = this.levelData?.name || '';

    const tgt = document.getElementById('nhud-target');
    if (this.mode === 'quiz' && this.targetNikud) {
      const combo = this.levelData.letter + this.targetNikud.sign;
      tgt.textContent = `מצא: ${combo}  (${this.targetNikud.name})`;
      tgt.style.display = 'block';
    } else {
      tgt.style.display = 'none';
    }

    const pct = Math.min(100, Math.round((this.hitsCount / this.hitsNeeded) * 100));
    document.getElementById('nhud-progress').style.width = pct + '%';
  }

  // ---- Particles ----
  _burst(x, y, color, stars) {
    const colors = stars
      ? [color, '#FFD700', '#FFFFFF', '#FF6B6B', '#4ECDC4']
      : [color, '#FFFFFF'];
    for (let i = 0; i < (stars ? 18 : 8); i++) {
      this.particles.push(new Particle(x, y, colors[i % colors.length], stars));
    }
  }

  // ---- Screen helper ----
  _showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    if (id) document.getElementById(id)?.classList.add('active');
  }

  // ---- Game Loop ----
  _startLoop() {
    const loop = (ts) => {
      if (window.activeGame !== 'nikud') return;
      const dt = Math.min(32, ts - (this._lastTs || ts));
      this._lastTs = ts;
      this._update(dt);
      this._draw();
      this._rafId = requestAnimationFrame(loop);
    };
    this._rafId = requestAnimationFrame(loop);
  }

  _update(dt) {
    this.bgOffset = (this.bgOffset + 0.35) % this.canvas.height;

    if (this.vehicle) this.vehicle.update(dt);
    this.stations.forEach(s => s.update(dt));
    this.particles.forEach(p => p.update());
    this.floats.forEach(f => f.update());
    this.particles = this.particles.filter(p => p.alive);
    this.floats    = this.floats.filter(f => f.alive);

    // Highlight station near vehicle
    if (this.vehicle) {
      this.stations.forEach(st => st.setHighlight(Math.abs(st.x - this.vehicle.x) < 50));
    }

    if (this.mode === 'practice' && this.state === 'playing') {
      this._updatePractice(dt);
    }
  }

  _draw() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this._drawSky();
    this._drawGround();
    this._drawTrack();
    this.stations.forEach(s => s.draw(ctx));
    if (this.vehicle) this.vehicle.draw(ctx);
    this.particles.forEach(p => p.draw(ctx));
    this.floats.forEach(f => f.draw(ctx));
  }

  _drawSky() {
    const { ctx, canvas } = this;
    const grad = ctx.createLinearGradient(0, 0, 0, this.trackY + 20);
    grad.addColorStop(0, '#87CEEB');
    grad.addColorStop(1, '#D6EAF8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, this.trackY + 20);

    // Clouds
    this._cloud(ctx, 70,  55, 1.0);
    this._cloud(ctx, canvas.width - 110, 38, 0.75);
    this._cloud(ctx, canvas.width / 2,   75, 0.6);
  }

  _cloud(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    [[-22, 0, 28], [0, -12, 34], [24, 0, 24], [-36, 5, 20]].forEach(([cx, cy, r]) => {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  _drawGround() {
    const { ctx, canvas } = this;
    const gy = this.trackY + 15;
    ctx.fillStyle = '#5DBB63';
    ctx.fillRect(0, gy, canvas.width, canvas.height - gy);
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(0, gy, canvas.width, 18);
  }

  _drawTrack() {
    const { ctx, canvas } = this;
    const ty = this.trackY;

    if (this.vehicleType === 'train') {
      // Sleepers
      ctx.fillStyle = '#5D4037';
      for (let x = 10; x < canvas.width; x += 32) {
        ctx.fillRect(x, ty - 10, 22, 20);
      }
      // Rails
      ctx.fillStyle = '#9E9E9E';
      ctx.fillRect(0, ty - 8,  canvas.width, 5);
      ctx.fillRect(0, ty + 4,  canvas.width, 5);
    } else {
      // Road
      ctx.fillStyle = '#607D8B';
      ctx.fillRect(0, ty - 18, canvas.width, 38);
      // White edge lines
      ctx.fillStyle = 'white';
      ctx.fillRect(0, ty - 18, canvas.width, 4);
      ctx.fillRect(0, ty + 14, canvas.width, 4);
      // Center dashes
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth   = 3;
      ctx.setLineDash([28, 22]);
      ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(canvas.width, ty); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

// ====================================================
//  Wiring — buttons & screens
// ====================================================
function initNikudGame() {
  const canvas = document.getElementById('gameCanvas');
  const sound  = window.game?.sound || new SoundManager();
  window.nikudGame = new NikudGame(canvas, sound);

  let chosenVehicle = 'train';
  let chosenMode    = 'practice';
  let chosenLevel   = 1;

  // From title screen
  document.getElementById('btn-open-nikud').addEventListener('click', () => {
    window.game?.pauseForNikud?.();
    _showScreen('nikud-vehicle-screen');
  });

  // Vehicle choice
  document.getElementById('btn-vehicle-train').addEventListener('click', () => {
    chosenVehicle = 'train';
    _showScreen('nikud-mode-screen');
  });
  document.getElementById('btn-vehicle-car').addEventListener('click', () => {
    chosenVehicle = 'car';
    _showScreen('nikud-mode-screen');
  });

  // Mode choice
  document.getElementById('btn-mode-practice').addEventListener('click', () => {
    chosenMode  = 'practice';
    chosenLevel = 1;
    _launchNikud();
  });
  document.getElementById('btn-mode-quiz').addEventListener('click', () => {
    chosenMode  = 'quiz';
    chosenLevel = 1;
    _launchNikud();
  });

  // Level complete
  document.getElementById('btn-nikud-next').addEventListener('click', () => {
    chosenLevel = window.nikudGame.currentLevel + 1;
    _launchNikud();
  });
  document.getElementById('btn-nikud-replay').addEventListener('click', () => {
    chosenLevel = window.nikudGame.currentLevel;
    _launchNikud();
  });

  // Game over
  document.getElementById('btn-nikud-retry').addEventListener('click', () => {
    chosenLevel = 1;
    _launchNikud();
  });
  document.getElementById('btn-nikud-menu').addEventListener('click', () => {
    _showScreen('title-screen');
    window.activeGame = 'alephbet';
  });

  // Back buttons
  document.getElementById('btn-back-vehicle').addEventListener('click', () => {
    _showScreen('title-screen');
    window.activeGame = 'alephbet';
  });
  document.getElementById('btn-back-mode').addEventListener('click', () => {
    _showScreen('nikud-vehicle-screen');
  });

  function _launchNikud() {
    _showScreen(null);
    document.getElementById('hud').classList.remove('active');
    document.getElementById('nikud-hud').classList.add('active');
    window.currentPlayerName = window.game?.playerName || 'שחקן';

    if (window.nikudGame._rafId) cancelAnimationFrame(window.nikudGame._rafId);
    window.nikudGame = new NikudGame(canvas, sound);
    window.nikudGame.start(chosenVehicle, chosenMode, chosenLevel);
  }

  function _showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    if (id) document.getElementById(id)?.classList.add('active');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  // Wait for window.game to be ready (game.js runs first)
  setTimeout(initNikudGame, 50);
});
