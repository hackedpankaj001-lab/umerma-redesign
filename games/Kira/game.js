// Player-facing text in each supported language (see GameI18n in game-bridge.js).
const STRINGS = {
  en: {
    title: 'Kira',
    howToPlay1: 'Tap the bugs to score.',
    howToPlay2: 'Tapping empty space costs a heart.',
    startGame: 'Start Game',
    score: 'Score',
    wellDone: 'Well Done!',
    youScored: 'You scored:',
    bestScore: 'Best Score:',
    playAgain: 'Play Again',
    quit: 'Quit',
    miss: 'Miss!',
    healthStatus: 'Hearts left',
    toggleSound: 'Turn sound on or off',
  },
  ne: {
    title: 'किरा',
    howToPlay1: 'किरालाई ट्याप गरेर अंक जित्नुहोस्।',
    howToPlay2: 'खाली ठाउँमा ट्याप गरे एउटा मुटु घट्छ।',
    startGame: 'खेल सुरु गर्नुहोस्',
    score: 'स्कोर',
    wellDone: 'स्याबास!',
    youScored: 'तपाईंको स्कोर:',
    bestScore: 'उच्च स्कोर:',
    playAgain: 'फेरि खेल्नुहोस्',
    quit: 'बाहिर निस्कनुहोस्',
    miss: 'छुट्यो!',
    healthStatus: 'बाँकी मुटु',
    toggleSound: 'आवाज खोल्नुहोस् वा बन्द गर्नुहोस्',
  },
};

class SoundSynth {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('tapGameMuted') === 'true';
  }
  init() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }
  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('tapGameMuted', this.muted);
    return this.muted;
  }
  playTone(freqs, duration, type = 'sine', vol = 0.25) {
    if (this.muted) return;
    this.init();
    const now = this.ctx.currentTime, osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.connect(gain).connect(this.ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freqs[0], now);
    if (freqs[1]) osc.frequency.exponentialRampToValueAtTime(freqs[1], now + duration);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + duration);
    osc.start(now);
    osc.stop(now + duration + 0.02);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }
  playHit() { this.playTone([220, 700], 0.12, 'sine', 0.25); }
  playMiss() { this.playTone([220, 80], 0.22, 'triangle', 0.2); }
  playGameOver() {
    const notes = [293.66, 261.63, 220.00, 196.00];
    notes.forEach((f, i) => {
      setTimeout(() => this.playTone([f], i === 3 ? 0.45 : 0.14, 'sine', 0.2), i * 160);
    });
  }
}

class Particle {
  constructor(x, y, color) {
    this.x = x; this.y = y; this.color = color;
    this.radius = 4 + Math.random() * 5;
    const angle = Math.random() * Math.PI * 2, speed = 1.2 + Math.random() * 3.5;
    this.vx = Math.cos(angle) * speed; this.vy = Math.sin(angle) * speed;
    this.alpha = 1.0; this.decay = 0.025 + Math.random() * 0.02;
  }
  update(dtScale = 1.0) { this.x += this.vx * dtScale; this.y += this.vy * dtScale; this.alpha -= this.decay * dtScale; }
  draw(ctx) {
    ctx.save(); ctx.globalAlpha = Math.max(0, this.alpha); ctx.fillStyle = this.color;
    ctx.beginPath(); ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
}

class FloatingText {
  constructor(x, y, text, color) {
    this.x = x; this.y = y; this.text = text; this.color = color;
    this.vy = -1.2; this.alpha = 1.0; this.decay = 0.02;
  }
  update(dtScale = 1.0) { this.y += this.vy * dtScale; this.alpha -= this.decay * dtScale; }
  draw(ctx) {
    ctx.save(); ctx.globalAlpha = Math.max(0, this.alpha); ctx.fillStyle = this.color;
    ctx.font = 'bold 24px Quicksand, Mukta, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(this.text, this.x, this.y); ctx.restore();
  }
}

class Fly {
  constructor(w, h) {
    this.radius = 28;
    this.hitRadius = 55;
    const margin = 60;
    const hudHeight = 85; // Height of the HUD bar at the top of the canvas
    this.x = margin + Math.random() * (w - margin * 2);
    this.y = hudHeight + margin + Math.random() * (h - hudHeight - margin * 2);
    const speed = 1.1 + Math.random() * 1.3, angle = Math.random() * Math.PI * 2;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.flutterOffset = Math.random() * 100;
    this.color = this.getRandomBugColor();
  }
  getRandomBugColor() {
    const colors = [
      { body: '#F2B33D', eye: '#ffffff', pupil: '#24151C' },
      { body: '#5FB03F', eye: '#ffffff', pupil: '#24151C' },
      { body: '#C2476B', eye: '#ffffff', pupil: '#24151C' },
      { body: '#4F93C8', eye: '#ffffff', pupil: '#24151C' }
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }
  update(w, h, dtScale = 1.0) {
    this.x += this.vx * dtScale; this.y += this.vy * dtScale;
    const limit = this.radius + 10;
    const hudHeight = 85; // Boundary offset below HUD bar
    if (this.x - limit < 0 || this.x + limit > w) {
      this.x = this.x - limit < 0 ? limit : w - limit;
      this.vx = -this.vx;
    }
    if (this.y - limit < hudHeight || this.y + limit > h) {
      this.y = this.y - limit < hudHeight ? hudHeight + limit : h - limit;
      this.vy = -this.vy;
    }
  }
  draw(ctx, time) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(Math.atan2(this.vy, this.vx) + Math.PI / 2);
    const flutter = Math.sin(time * 0.05 + this.flutterOffset) * 0.35;
    
    ctx.fillStyle = 'rgba(235, 248, 255, 0.7)';
    ctx.strokeStyle = 'rgba(195, 218, 235, 0.9)';
    ctx.lineWidth = 2.5;
    [-1, 1].forEach(side => {
      ctx.save();
      ctx.rotate(side * (Math.PI / 4.5 - flutter));
      ctx.beginPath(); ctx.ellipse(side * 15, -8, 9, 21, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    ctx.strokeStyle = '#7c7267'; ctx.lineWidth = 3;
    [-9, 0, 9].forEach(dy => {
      ctx.beginPath(); ctx.moveTo(-10, dy); ctx.quadraticCurveTo(-22, dy - 4, -25, dy + 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, dy); ctx.quadraticCurveTo(22, dy - 4, 25, dy + 2); ctx.stroke();
    });

    [-6, 6].forEach(dx => {
      ctx.beginPath(); ctx.moveTo(dx, -18); ctx.quadraticCurveTo(dx * 1.83, -30, dx * 2.66, -28); ctx.stroke();
    });

    ctx.fillStyle = this.color.body; ctx.strokeStyle = '#4a4035'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 0, this.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = this.color.eye;
    [-10, 10].forEach(dx => {
      ctx.beginPath(); ctx.arc(dx, -11, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    ctx.fillStyle = this.color.pupil;
    ctx.beginPath(); ctx.arc(-8, -13, 3.5, 0, Math.PI * 2); ctx.arc(8, -13, 3.5, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#ffa7b0';
    ctx.beginPath(); ctx.arc(-12, -3, 3.5, 0, Math.PI * 2); ctx.arc(12, -3, 3.5, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#4a4035'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.restore();
  }
}

class Game {
  constructor() {
    GameI18n.init(STRINGS);
    const get = id => document.getElementById(id);
    this.canvas = get('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.startScreen = get('startScreen');
    this.gameOverScreen = get('gameOverScreen');
    this.hud = get('hud');
    this.startBtn = get('startBtn');
    this.retryBtn = get('retryBtn');
    this.quitBtn = get('quitBtn');
    this.muteBtn = get('muteBtn');
    this.currentScoreEl = get('currentScore');
    this.finalScoreEl = get('finalScore');
    this.finalHighScoreEl = get('finalHighScore');

    this.sounds = new SoundSynth();
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('tapGameHighScore')) || 0;
    this.health = 3;
    this.state = 'START';
    this.flies = [];
    this.particles = [];
    this.floatingTexts = [];
    this.maxFlies = 2;
    this.lastTime = 0;

    this.setupEventListeners();
    this.resizeCanvas();
    this.updateMuteButtonUI();
    GameBridge.init(this);
  }

  setupEventListeners() {
    window.addEventListener('resize', () => this.resizeCanvas());
    this.startBtn.addEventListener('click', () => this.startGame());
    this.retryBtn.addEventListener('click', () => this.startGame());
    this.quitBtn.addEventListener('click', () => this.showStartScreen());
    this.muteBtn.addEventListener('click', () => this.toggleMute());

    const handleTap = event => {
      if (this.state !== 'PLAYING') return;
      if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
      event.preventDefault();
      const rect = this.canvas.getBoundingClientRect();
      this.checkTap(event.clientX - rect.left, event.clientY - rect.top);
    };

    this.canvas.addEventListener('pointerdown', handleTap);
  }

  resizeCanvas() {
    this.canvas.width = this.canvas.clientWidth;
    this.canvas.height = this.canvas.clientHeight;
  }

  toggleMute() {
    this.sounds.init();
    this.updateMuteButtonUI(this.sounds.toggleMute());
  }

  updateMuteButtonUI(isMuted = this.sounds.muted) {
    this.muteBtn.classList.toggle('muted', isMuted);
    this.muteBtn.querySelector('.icon').textContent = isMuted ? '🔇' : '🔊';
  }

  showStartScreen() {
    this.state = 'START';
    this.paused = false;
    this.flies = []; this.particles = []; this.floatingTexts = [];
    this.startScreen.classList.remove('hidden');
    this.gameOverScreen.classList.add('hidden');
    this.hud.classList.add('hidden');
  }

  startGame() {
    this.sounds.init();
    this.state = 'PLAYING';
    this.paused = false;
    this.score = 0;
    this.health = 3;
    this.currentScoreEl.textContent = GameI18n.num(0);
    this.updateHealthUI();
    this.flies = []; this.particles = []; this.floatingTexts = [];
    for (let i = 0; i < this.maxFlies; i++) this.spawnFly();
    this.startScreen.classList.add('hidden');
    this.gameOverScreen.classList.add('hidden');
    this.hud.classList.remove('hidden');
    this.resizeCanvas();
    this.lastTime = performance.now();
    requestAnimationFrame(t => this.loop(t));
  }

  spawnFly() {
    this.flies.push(new Fly(this.canvas.width, this.canvas.height));
  }

  updateHealthUI() {
    document.querySelectorAll('.heart').forEach((heart, idx) => {
      if (idx < this.health) {
        heart.className = 'heart active';
        heart.textContent = '❤️';
      } else if (!heart.classList.contains('lost')) {
        heart.className = 'heart lost';
        heart.textContent = '🖤';
      }
    });
  }

  onHighScoreSet(val) {
    this.highScore = val;
  }

  checkTap(tapX, tapY) {
    let hitIndex = -1;
    for (let i = this.flies.length - 1; i >= 0; i--) {
      if (Math.hypot(tapX - this.flies[i].x, tapY - this.flies[i].y) <= this.flies[i].hitRadius) {
        hitIndex = i;
        break;
      }
    }

    if (hitIndex !== -1) {
      const tappedFly = this.flies[hitIndex];
      this.sounds.playHit();
      this.score += 1;
      this.currentScoreEl.textContent = GameI18n.num(this.score);

      const pEl = this.currentScoreEl.parentElement;
      pEl.style.animation = 'none';
      void pEl.offsetWidth;
      pEl.style.animation = 'pulse 0.25s ease-out';

      for (let p = 0; p < 12; p++) {
        this.particles.push(new Particle(tappedFly.x, tappedFly.y, tappedFly.color.body));
      }
      this.floatingTexts.push(new FloatingText(tappedFly.x, tappedFly.y - 10, GameI18n.num('+1'), '#2E7D32'));

      this.flies.splice(hitIndex, 1);
      setTimeout(() => {
        if (this.state === 'PLAYING' && this.flies.length < this.maxFlies) this.spawnFly();
      }, 500);
    } else {
      this.sounds.playMiss();
      this.health -= 1;
      this.updateHealthUI();
      this.floatingTexts.push(new FloatingText(tapX, tapY - 15, GameI18n.t('miss'), '#B3261E'));

      const frame = document.querySelector('.game-frame');
      frame.style.animation = 'none';
      void frame.offsetWidth;
      frame.style.animation = 'shake 0.3s ease-in-out';

      if (this.health <= 0) this.endGame();
    }
  }

  endGame() {
    this.state = 'GAME_OVER';
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('tapGameHighScore', this.highScore);
    }
    this.finalScoreEl.textContent = GameI18n.num(this.score);
    this.finalHighScoreEl.textContent = GameI18n.num(this.highScore);
    this.sounds.playGameOver();
    this.gameOverScreen.classList.remove('hidden');
    this.hud.classList.add('hidden');
    GameBridge.sendGameOver(this.score);
  }

  pauseGame() {
    if (this.state === 'PLAYING') this.paused = true;
  }

  resumeGame() {
    if (!this.paused) return;
    this.paused = false;
    this.lastTime = performance.now(); // skip the time spent paused
  }

  loop(currentTime) {
    if (this.state !== 'PLAYING') return;
    if (this.paused) {
      requestAnimationFrame(t => this.loop(t));
      return;
    }
    if (!this.lastTime) this.lastTime = currentTime;
    let dt = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;
    if (isNaN(dt) || dt > 0.1 || dt <= 0) dt = 1 / 60;
    const dtScale = dt * 60;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.flies.forEach(fly => {
      fly.update(this.canvas.width, this.canvas.height, dtScale);
      fly.draw(this.ctx, currentTime);
    });
    this.particles = this.particles.filter(p => { p.update(dtScale); p.draw(this.ctx); return p.alpha > 0; });
    this.floatingTexts = this.floatingTexts.filter(t => { t.update(dtScale); t.draw(this.ctx); return t.alpha > 0; });
    requestAnimationFrame(t => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.gameInstance = new Game();
  startLogoAnimation();
});

// ---------------------------------------------------------------------------
// Logo canvas: draws two real in-game bugs with animated wing flutter
// ---------------------------------------------------------------------------
function drawLogoBug(ctx, cx, cy, radius, color, time, flutterOffset) {
  const flutter = Math.sin(time * 0.004 + flutterOffset) * 0.35;
  ctx.save();
  ctx.translate(cx, cy);

  // Wings
  ctx.fillStyle = 'rgba(235, 248, 255, 0.7)';
  ctx.strokeStyle = 'rgba(195, 218, 235, 0.9)';
  ctx.lineWidth = 2.5;
  [-1, 1].forEach(side => {
    ctx.save();
    ctx.rotate(side * (Math.PI / 4.5 - flutter));
    ctx.beginPath(); ctx.ellipse(side * 15, -8, 9, 21, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  });

  // Legs
  ctx.strokeStyle = '#7c7267'; ctx.lineWidth = 3;
  [-9, 0, 9].forEach(dy => {
    ctx.beginPath(); ctx.moveTo(-10, dy); ctx.quadraticCurveTo(-22, dy - 4, -25, dy + 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, dy); ctx.quadraticCurveTo(22, dy - 4, 25, dy + 2); ctx.stroke();
  });

  // Antennae
  [-6, 6].forEach(dx => {
    ctx.beginPath(); ctx.moveTo(dx, -18); ctx.quadraticCurveTo(dx * 1.83, -30, dx * 2.66, -28); ctx.stroke();
  });

  // Body
  ctx.fillStyle = color.body; ctx.strokeStyle = '#4a4035'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Eyes
  ctx.fillStyle = color.eye;
  [-10, 10].forEach(dx => {
    ctx.beginPath(); ctx.arc(dx, -11, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  });

  // Pupils
  ctx.fillStyle = color.pupil;
  ctx.beginPath(); ctx.arc(-8, -13, 3.5, 0, Math.PI * 2); ctx.arc(8, -13, 3.5, 0, Math.PI * 2); ctx.fill();

  // Cheeks
  ctx.fillStyle = '#ffa7b0';
  ctx.beginPath(); ctx.arc(-12, -3, 3.5, 0, Math.PI * 2); ctx.arc(12, -3, 3.5, 0, Math.PI * 2); ctx.fill();

  // Smile
  ctx.strokeStyle = '#4a4035'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, 0, 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();

  ctx.restore();
}

function startLogoAnimation() {
  const canvas = document.getElementById('bugLogoCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const bugColors = [
    { body: '#a8d8ea', eye: '#ffffff', pupil: '#333333' }, // blue  (matches screenshot)
    { body: '#ffcc5c', eye: '#ffffff', pupil: '#333333' }, // yellow
  ];

  let animId;
  function animate(time) {
    const startScreen = document.getElementById('startScreen');
    if (!startScreen || startScreen.classList.contains('hidden')) {
      cancelAnimationFrame(animId);
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawLogoBug(ctx, 45,  52, 24, bugColors[0], time, 0);
    drawLogoBug(ctx, 115, 52, 24, bugColors[1], time, 2.5);
    animId = requestAnimationFrame(animate);
  }
  animId = requestAnimationFrame(animate);
}
