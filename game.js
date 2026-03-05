// ===================================================
//  משחק האלף-בית — game.js
// ===================================================

// ---- כלי עזר ----
const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const pick = arr => arr[randInt(0, arr.length - 1)];

// ====================================================
//  FallingLetter — אות נופלת
// ====================================================
class FallingLetter {
  constructor(letter, x, speed, canvasH) {
    this.data    = getLetterData(letter);
    this.letter  = letter;
    this.x       = x;
    this.y       = -90;
    this.speed   = speed;
    this.canvasH = canvasH;
    this.size    = 68;            // גודל הריבוע
    this.alive   = true;
    this.wobble  = rand(0, Math.PI * 2);
    this.wobbleSpd = rand(0.018, 0.032);
    this.flashRed  = 0;          // מיליות לצביעה אדומה
    this.boom      = false;      // פיצוץ
    this.boomAlpha = 1;
    this.boomScale = 1;
    this.boomParts = [];
  }

  update(dt) {
    if (this.boom) {
      this.boomAlpha -= 0.04;
      this.boomScale += 0.06;
      if (this.boomAlpha <= 0) this.alive = false;
      return;
    }
    this.y += this.speed;
    this.wobble += this.wobbleSpd;
    if (this.flashRed > 0) this.flashRed -= dt;
    if (this.y > this.canvasH + 100) this.alive = false;
  }

  triggerBoom() {
    this.boom = true;
  }

  triggerFlash() {
    this.flashRed = 350;
  }

  draw(ctx) {
    if (this.boom) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.boomAlpha);
      ctx.translate(this.x, this.y);
      ctx.scale(this.boomScale, this.boomScale);
      this._drawCard(ctx, true);
      ctx.restore();
      return;
    }

    const wx = Math.sin(this.wobble) * 4;
    ctx.save();
    ctx.translate(this.x + wx, this.y);
    this._drawCard(ctx, false);
    ctx.restore();
  }

  _drawCard(ctx, isBoom) {
    const s = this.size;
    const r = 14; // border-radius

    // צבע רקע
    let bg = this.data.color;
    if (this.flashRed > 0) bg = '#FF3333';

    // צל
    if (!isBoom) {
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur  = 12;
      ctx.shadowOffsetY = 6;
    }

    // ריבוע מעוגל
    ctx.beginPath();
    ctx.roundRect(-s / 2, -s / 2, s, s, r);
    ctx.fillStyle = bg;
    ctx.fill();

    // גבול לבן שקוף
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.shadowBlur = 0;

    // האות
    ctx.fillStyle = 'white';
    ctx.font = `bold 46px 'Arial Hebrew', serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.letter, 0, 4);
  }

  contains(px, py) {
    const h = this.size / 2;
    return (
      px >= this.x - h && px <= this.x + h &&
      py >= this.y - h && py <= this.y + h
    );
  }
}

// ====================================================
//  Bullet — כדור
// ====================================================
class Bullet {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vy = -11;
    this.alive = true;
  }

  update() {
    this.y += this.vy;
    if (this.y < -20) this.alive = false;
  }

  draw(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD700';
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 18;
    ctx.fill();
    ctx.restore();
  }
}

// ====================================================
//  Particle — חלקיק לאפקטים
// ====================================================
class Particle {
  constructor(x, y, color, isStar) {
    this.x = x;
    this.y = y;
    const angle  = rand(0, Math.PI * 2);
    const speed  = rand(2, isStar ? 9 : 5);
    this.vx      = Math.cos(angle) * speed;
    this.vy      = Math.sin(angle) * speed - (isStar ? 3 : 1);
    this.color   = color;
    this.size    = rand(4, isStar ? 12 : 7);
    this.life    = 1;
    this.decay   = rand(0.018, 0.04);
    this.isStar  = isStar;
    this.alive   = true;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.22;
    this.life -= this.decay;
    if (this.life <= 0) this.alive = false;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.life);
    ctx.fillStyle = this.color;

    if (this.isStar) {
      this._drawStar(ctx, this.x, this.y, this.size * this.life);
    } else {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * this.life, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawStar(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a1 = (i * Math.PI * 2) / 5 - Math.PI / 2;
      const a2 = a1 + Math.PI / 5;
      ctx.lineTo(x + Math.cos(a1) * r, y + Math.sin(a1) * r);
      ctx.lineTo(x + Math.cos(a2) * (r * 0.45), y + Math.sin(a2) * (r * 0.45));
    }
    ctx.closePath();
    ctx.fill();
  }
}

// ====================================================
//  FloatingText — טקסט צף (+10, -5...)
// ====================================================
class FloatingText {
  constructor(x, y, text, color) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.life = 1;
    this.vy = -1.5;
    this.alive = true;
  }

  update() {
    this.y += this.vy;
    this.life -= 0.022;
    if (this.life <= 0) this.alive = false;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.life);
    ctx.fillStyle = this.color;
    ctx.font = `bold 28px 'Arial Hebrew', Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 6;
    ctx.fillText(this.text, this.x, this.y);
    ctx.restore();
  }
}

// ====================================================
//  Player — החללית
// ====================================================
class Player {
  constructor(cx, cy) {
    this.x = cx;
    this.y = cy;
    this.targetX = cx;
    this.speed = 6;
    this.cooldown = 0;
    this.shakeT = 0;
  }

  update(keys, mouseX, canvasW) {
    if (keys['ArrowLeft']  || keys['a']) this.targetX -= this.speed;
    if (keys['ArrowRight'] || keys['d']) this.targetX += this.speed;
    if (mouseX !== null) this.targetX = mouseX;

    this.targetX = Math.max(40, Math.min(canvasW - 40, this.targetX));
    this.x += (this.targetX - this.x) * 0.18;

    if (this.cooldown > 0) this.cooldown--;
    if (this.shakeT > 0) this.shakeT--;
  }

  shoot() {
    if (this.cooldown > 0) return null;
    this.cooldown = 18;
    return new Bullet(this.x, this.y - 30);
  }

  shake() { this.shakeT = 10; }

  draw(ctx) {
    const sx = this.shakeT > 0 ? Math.sin(this.shakeT * 1.5) * 5 : 0;
    ctx.save();
    ctx.translate(this.x + sx, this.y);

    // להבה
    ctx.fillStyle = `hsl(${Date.now() / 10 % 60 + 10}, 100%, 55%)`;
    ctx.beginPath();
    ctx.moveTo(-10, 22);
    ctx.lineTo(10, 22);
    ctx.lineTo(0, 44);
    ctx.closePath();
    ctx.fill();

    // גוף
    ctx.fillStyle = '#4A90E2';
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(22, 22);
    ctx.lineTo(-22, 22);
    ctx.closePath();
    ctx.fill();

    // כנפיים
    ctx.fillStyle = '#2c6fbd';
    ctx.beginPath();
    ctx.moveTo(22, 22);
    ctx.lineTo(38, 30);
    ctx.lineTo(22, 14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-22, 22);
    ctx.lineTo(-38, 30);
    ctx.lineTo(-22, 14);
    ctx.closePath();
    ctx.fill();

    // קוקפיט
    ctx.fillStyle = '#87CEEB';
    ctx.beginPath();
    ctx.ellipse(0, -4, 10, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

// ====================================================
//  Game — מנגנון ראשי
// ====================================================
class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx    = this.canvas.getContext('2d');
    this.sound  = new SoundManager();

    // מצב משחק
    this.state         = 'TITLE';   // TITLE | NAME_INPUT | PLAYING | PRACTICE | LEVEL_COMPLETE | GAME_OVER
    this.currentLevel  = 1;
    this.score         = 0;
    this.lives         = 3;
    this.targetLetter  = null;
    this.targetHits    = 0;
    this.misses        = 0;
    this.playerName    = 'שחקן';

    // אובייקטי משחק
    this.letters   = [];
    this.bullets   = [];
    this.particles = [];
    this.floats    = [];
    this.player    = null;

    // טיימרים
    this.spawnTimer    = 0;
    this.spawnInterval = 130;
    this.levelEndTimer = 0;
    this.bgOffset      = 0;

    // קלט
    this.keys   = {};
    this.mouseX = null;

    // ניקוד גבוה
    this.highScores = JSON.parse(localStorage.getItem('alephbetScores') || '[]');

    this._setupCanvas();
    this._setupEvents();
    this._buildUI();
    this._showScreen('title-screen');
    requestAnimationFrame(t => this._loop(t));
  }

  // ---- אתחול Canvas ----
  _setupCanvas() {
    const resize = () => {
      const w = Math.min(window.innerWidth,  680);
      const h = Math.min(window.innerHeight, 820);
      this.canvas.width  = w;
      this.canvas.height = h;
      if (this.player) {
        this.player.y = h - 70;
      }
    };
    resize();
    window.addEventListener('resize', resize);
  }

  // ---- אירועי קלט ----
  _setupEvents() {
    window.addEventListener('keydown', e => {
      this.keys[e.key] = true;
      if (e.key === ' ') {
        e.preventDefault();
        if (this.state === 'PLAYING' && this.player) {
          const b = this.player.shoot();
          if (b) this.bullets.push(b);
        }
      }
    });
    window.addEventListener('keyup', e => { this.keys[e.key] = false; });

    this.canvas.addEventListener('mousemove', e => {
      const r = this.canvas.getBoundingClientRect();
      this.mouseX = e.clientX - r.left;
    });

    this.canvas.addEventListener('click', e => {
      this.sound.resume();
      const r = this.canvas.getBoundingClientRect();
      this._handleClick(e.clientX - r.left, e.clientY - r.top);
    });

    this.canvas.addEventListener('touchstart', e => {
      e.preventDefault();
      this.sound.resume();
      const t = e.touches[0];
      const r = this.canvas.getBoundingClientRect();
      const tx = t.clientX - r.left;
      const ty = t.clientY - r.top;
      this.mouseX = tx;
      this._handleClick(tx, ty);
    }, { passive: false });
  }

  // ---- בניית ממשק HTML ----
  _buildUI() {
    // כפתור צליל
    document.getElementById('sound-toggle').addEventListener('click', () => {
      this.sound.enabled = !this.sound.enabled;
      document.getElementById('sound-toggle').textContent = this.sound.enabled ? '🔊' : '🔇';
    });

    // מסך כותרת
    document.getElementById('btn-play').addEventListener('click', () => {
      this._showScreen('name-screen');
    });
    document.getElementById('btn-practice').addEventListener('click', () => {
      this._startPractice();
    });
    document.getElementById('btn-scores').addEventListener('click', () => {
      this._showHighScores();
    });

    // מסך שם
    document.getElementById('btn-start-game').addEventListener('click', () => {
      const val = document.getElementById('player-name-input').value.trim();
      if (val) this.playerName = val;
      this._startGame(1);
    });
    document.getElementById('btn-back-from-name').addEventListener('click', () => {
      this._showScreen('title-screen');
    });

    // מסך סיום שלב
    document.getElementById('btn-next-level').addEventListener('click', () => {
      this._startGame(this.currentLevel + 1);
    });
    document.getElementById('btn-replay-level').addEventListener('click', () => {
      this._startGame(this.currentLevel);
    });

    // מסך סיום משחק
    document.getElementById('btn-play-again').addEventListener('click', () => {
      this._startGame(1);
    });
    document.getElementById('btn-main-menu').addEventListener('click', () => {
      this._showScreen('title-screen');
      this.state = 'TITLE';
    });

    // מסך תרגול
    document.getElementById('btn-back-practice').addEventListener('click', () => {
      this._showScreen('title-screen');
      this.state = 'TITLE';
    });

    // לוח תוצאות — חזרה
    document.getElementById('btn-back-scores').addEventListener('click', () => {
      this._showScreen('title-screen');
    });
  }

  // ---- הצג מסך ----
  _showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    if (id) document.getElementById(id).classList.add('active');
    document.getElementById('hud').classList.toggle('active', this.state === 'PLAYING');
  }

  // ---- התחל משחק ----
  _startGame(levelNum) {
    const lvl = LEVELS[Math.min(levelNum, LEVELS.length) - 1];
    this.currentLevel  = lvl.level;
    this.state         = 'PLAYING';
    this.lives         = 3;
    this.score         = 0;
    this.targetHits    = 0;
    this.misses        = 0;
    this.letters       = [];
    this.bullets       = [];
    this.particles     = [];
    this.floats        = [];
    this.spawnTimer    = 0;
    this.player        = new Player(this.canvas.width / 2, this.canvas.height - 70);
    this.targetLetter  = pick(lvl.letters);

    this._showScreen(null);
    document.getElementById('hud').classList.add('active');
    this._updateHUD();

    // הכרז על האות הנוכחית
    setTimeout(() => {
      const ld = getLetterData(this.targetLetter);
      this.sound.speakLetter(ld.name);
    }, 400);
  }

  // ---- תרגול ----
  _startPractice() {
    this.state        = 'PRACTICE';
    this.letters      = [];
    this.particles    = [];
    this.floats       = [];
    this.spawnTimer   = 0;
    this.targetLetter = null;
    this._showScreen('practice-screen');
  }

  // ---- לוח תוצאות ----
  _showHighScores() {
    const list = document.getElementById('scores-list');
    list.innerHTML = '';
    if (this.highScores.length === 0) {
      list.innerHTML = '<div style="color:#aac;padding:10px">אין עדיין תוצאות</div>';
    } else {
      this.highScores.forEach((s, i) => {
        list.innerHTML += `
          <div class="high-score-item">
            <span><span class="high-score-rank">${i + 1}.</span> ${s.name}</span>
            <span>${s.score} נק׳ — שלב ${s.level}</span>
          </div>`;
      });
    }
    this._showScreen('scores-screen');
  }

  // ---- שמור ניקוד ----
  _saveScore() {
    this.highScores.push({ name: this.playerName, score: this.score, level: this.currentLevel });
    this.highScores.sort((a, b) => b.score - a.score);
    this.highScores = this.highScores.slice(0, 10);
    localStorage.setItem('alephbetScores', JSON.stringify(this.highScores));
  }

  // ---- עדכן HUD ----
  _updateHUD() {
    const hearts = '❤️'.repeat(this.lives) + '🖤'.repeat(Math.max(0, 3 - this.lives));
    document.getElementById('hud-lives').textContent  = hearts;
    document.getElementById('hud-score').textContent  = `${this.score} נק׳`;
    document.getElementById('hud-level').textContent  = LEVELS[this.currentLevel - 1]?.name || '';

    const lvl = LEVELS[this.currentLevel - 1];
    if (lvl) {
      const pct = Math.min(100, Math.round((this.targetHits / lvl.hitsNeeded) * 100));
      document.getElementById('hud-progress').style.width = pct + '%';
    }
  }

  // ---- קליק ----
  _handleClick(x, y) {
    if (window.activeGame && window.activeGame !== 'alephbet') return;
    if (this.state === 'PLAYING') {
      // בדוק קליק ישיר על אות
      let hitSomething = false;
      for (const lt of this.letters) {
        if (!lt.boom && lt.contains(x, y)) {
          this._hitLetter(lt);
          hitSomething = true;
          break;
        }
      }
      // אם לא קלע לאות — ירה לכיוון הקליק
      if (!hitSomething && this.player) {
        this.player.targetX = x;
        const b = this.player.shoot();
        if (b) this.bullets.push(b);
      }
    } else if (this.state === 'PRACTICE') {
      for (const lt of this.letters) {
        if (!lt.boom && lt.contains(x, y)) {
          const ld = getLetterData(lt.letter);
          this.sound.speakLetter(ld.name);
          lt.triggerBoom();
          this._spawnParticles(lt.x, lt.y, ld.color, false);
          break;
        }
      }
    }
  }

  // ---- פגיעה באות ----
  _hitLetter(lt) {
    const ld = getLetterData(lt.letter);

    if (lt.letter === this.targetLetter) {
      // פגיעה נכונה!
      this.score      += 10;
      this.targetHits += 1;
      lt.triggerBoom();
      this.sound.playSuccess();
      this.sound.speakLetter(ld.name);
      this._spawnParticles(lt.x, lt.y, ld.color, true);
      this.floats.push(new FloatingText(lt.x, lt.y - 40, '+10', '#FFD700'));
      this._updateHUD();

      const lvl = LEVELS[this.currentLevel - 1];
      if (this.targetHits >= lvl.hitsNeeded) {
        this._completedLevel();
        return;
      }
      // בחר מטרה חדשה
      this._pickNewTarget();
    } else {
      // פגיעה שגויה
      this.score  = Math.max(0, this.score - 5);
      this.misses += 1;
      this.lives   = Math.max(0, this.lives - 1);
      lt.triggerFlash();
      this.sound.playError();
      if (this.player) this.player.shake();
      this.floats.push(new FloatingText(lt.x, lt.y - 40, '-5', '#FF6B6B'));
      this._updateHUD();

      if (this.lives <= 0) {
        this._gameOver();
      }
    }
  }

  // ---- בחר מטרה חדשה ----
  _pickNewTarget() {
    const lvl = LEVELS[this.currentLevel - 1];
    let newTarget;
    do {
      newTarget = pick(lvl.letters);
    } while (newTarget === this.targetLetter && lvl.letters.length > 1);
    this.targetLetter = newTarget;
    setTimeout(() => this.sound.speakLetter(getLetterData(this.targetLetter).name), 300);
  }

  // ---- סיום שלב ----
  _completedLevel() {
    this.state = 'LEVEL_COMPLETE';
    this.sound.playLevelUp();
    this._saveScore();

    const stars = this.misses === 0 ? 3 : this.misses <= 1 ? 2 : 1;
    document.getElementById('lc-title').textContent  = LEVELS[this.currentLevel - 1].name + ' — הושלם!';
    document.getElementById('lc-score').textContent  = this.score;
    document.getElementById('lc-stars').textContent  = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
    document.getElementById('lc-msg').textContent    = stars === 3 ? '!מושלם! ללא טעויות' : stars === 2 ? '!כל הכבוד' : '!עבר שלב';

    const isLast = this.currentLevel >= LEVELS.length;
    document.getElementById('btn-next-level').style.display = isLast ? 'none' : 'block';

    this._showScreen('level-complete-screen');
  }

  // ---- סיום משחק ----
  _gameOver() {
    this.state = 'GAME_OVER';
    this.sound.playGameOver();
    this._saveScore();
    document.getElementById('go-score').textContent  = this.score;
    document.getElementById('go-level').textContent  = `הגעת עד ${LEVELS[this.currentLevel - 1]?.name}`;
    this._showScreen('game-over-screen');
  }

  // ---- חלקיקים ----
  _spawnParticles(x, y, color, isStar) {
    const n = isStar ? 18 : 10;
    const colors = isStar
      ? [color, '#FFD700', '#FFFFFF', '#FF6B6B', '#4ECDC4']
      : [color, '#FF4444', '#FF8800'];
    for (let i = 0; i < n; i++) {
      this.particles.push(new Particle(x, y, pick(colors), isStar));
    }
  }

  // ---- ספאון אות ----
  _spawnLetter() {
    const lvl     = LEVELS[this.currentLevel - 1];
    const letters = lvl.letters;
    // וודא שהאות המטרה מופיעה ~40% מהזמן
    const ch = Math.random() < 0.4 ? this.targetLetter : pick(letters);

    const margin = 60;
    const x = rand(margin, this.canvas.width - margin);

    // בדוק שאין חפיפה עם אותיות קיימות
    const tooClose = this.letters.some(l => !l.boom && Math.abs(l.x - x) < 90 && l.y < 80);
    if (tooClose) return;

    this.letters.push(new FallingLetter(ch, x, lvl.speed, this.canvas.height));
  }

  // ---- לוגיקת עדכון ----
  _update(dt) {
    if (this.state === 'PLAYING') {
      // תנועת שחקן
      this.player.update(this.keys, this.mouseX, this.canvas.width);

      // ספאון אותיות
      this.spawnTimer++;
      if (this.spawnTimer >= this.spawnInterval) {
        this.spawnTimer = 0;
        this._spawnLetter();
        // הקטן מרווח ספאון עם הזמן (מינ׳ 55 פריימים)
        this.spawnInterval = Math.max(55, this.spawnInterval - 0.4);
      }

      // עדכון כדורים + התנגשות עם אותיות
      for (const b of this.bullets) {
        b.update();
        for (const lt of this.letters) {
          if (!lt.boom && b.alive && lt.contains(b.x, b.y)) {
            b.alive = false;
            this._hitLetter(lt);
            break;
          }
        }
      }
    } else if (this.state === 'PRACTICE') {
      this.spawnTimer++;
      const interval = 100;
      if (this.spawnTimer >= interval && this.letters.filter(l => !l.boom).length < 6) {
        this.spawnTimer = 0;
        const allLetters = HEBREW_LETTERS.map(l => l.letter);
        const ch = pick(allLetters);
        const x  = rand(60, this.canvas.width - 60);
        this.letters.push(new FallingLetter(ch, x, 0.5, this.canvas.height));
      }
    }

    // עדכון כולם
    this.letters.forEach(l => l.update(dt));
    this.bullets.forEach(b => b.update());
    this.particles.forEach(p => p.update());
    this.floats.forEach(f => f.update());

    // ניקוי
    this.letters   = this.letters.filter(l => l.alive);
    this.bullets   = this.bullets.filter(b => b.alive);
    this.particles = this.particles.filter(p => p.alive);
    this.floats    = this.floats.filter(f => f.alive);

    // רקע גולש
    this.bgOffset = (this.bgOffset + 0.4) % this.canvas.height;
  }

  // ---- ציור ----
  _draw() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // רקע כהה עם כוכבים
    ctx.fillStyle = '#0a0a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    this._drawStars();

    // ציור כל האובייקטים
    this.letters.forEach(l => l.draw(ctx));
    this.bullets.forEach(b => b.draw(ctx));
    this.particles.forEach(p => p.draw(ctx));
    this.floats.forEach(f => f.draw(ctx));

    if (this.state === 'PLAYING' && this.player) {
      this.player.draw(ctx);
      this._drawTargetBanner();
    } else if (this.state === 'PRACTICE') {
      this._drawPracticeHint();
    }
  }

  // ---- כוכבי רקע ----
  _drawStars() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    const seed = 42;
    for (let i = 0; i < 60; i++) {
      const x = ((seed * (i * 137.5)) % this.canvas.width);
      const y = ((seed * (i * 91.3) + this.bgOffset) % this.canvas.height);
      const s = i % 5 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.arc(x, y, s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ---- פס מטרה עליון ----
  _drawTargetBanner() {
    if (!this.targetLetter) return;
    const ctx = this.ctx;
    const ld  = getLetterData(this.targetLetter);
    const w   = this.canvas.width;

    // רקע שקוף
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, w, 80);

    // טקסט "ירה על:"
    ctx.fillStyle = '#CCDDFF';
    ctx.font = 'bold 18px Arial Hebrew, Arial';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('!ירה על האות', w - 20, 40);

    // האות המטרה — קופצת
    const pulse = 1 + Math.sin(Date.now() / 250) * 0.08;
    ctx.save();
    ctx.translate(w / 2 - 60, 40);
    ctx.scale(pulse, pulse);

    // עיגול צבעוני
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fillStyle = ld.color;
    ctx.shadowColor = ld.color;
    ctx.shadowBlur = 18;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'white';
    ctx.font = 'bold 34px Arial Hebrew, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.targetLetter, 0, 3);
    ctx.restore();
  }

  // ---- רמז תרגול ----
  _drawPracticeHint() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(0, 0, this.canvas.width, 50);
    ctx.fillStyle = '#CCDDFF';
    ctx.font = 'bold 18px Arial Hebrew, Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('לחץ על אות כלשהי כדי לשמוע את שמה', this.canvas.width / 2, 26);
  }

  // ---- לולאה ראשית ----
  _loop(timestamp) {
    const dt = Math.min(32, timestamp - (this._lastTs || timestamp));
    this._lastTs = timestamp;

    // כשמשחק הניקוד פעיל — לא מצייר כלום
    if (window.activeGame && window.activeGame !== 'alephbet') {
      requestAnimationFrame(t => this._loop(t));
      return;
    }

    if (this.state === 'PLAYING' || this.state === 'PRACTICE') {
      this._update(dt);
      this._draw();
    } else if (this.particles.length > 0 || this.floats.length > 0) {
      // המשך לצייר חלקיקים גם בין מסכים
      this._draw();
      this.particles.forEach(p => p.update());
      this.floats.forEach(f => f.update());
      this.particles = this.particles.filter(p => p.alive);
      this.floats    = this.floats.filter(f => f.alive);
    } else {
      // ציור רקע סטטי
      this._drawBackground();
    }

    requestAnimationFrame(t => this._loop(t));
  }

  _drawBackground() {
    const { ctx, canvas } = this;
    ctx.fillStyle = '#0a0a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    this.bgOffset = (this.bgOffset + 0.3) % canvas.height;
    this._drawStars();
  }
}

// ---- הפעל כשהדף נטען ----
window.addEventListener('DOMContentLoaded', () => {
  window.activeGame = 'alephbet';
  window.game = new Game();
});
