// Player-facing text in each supported language (see GameI18n in game-bridge.js).
const STRINGS = {
  en: {
    title: 'Anda Fry',
    howToPlay1: 'Slide the pan to catch falling eggs.',
    howToPlay2: 'An egg on the floor costs a heart.',
    startCooking: 'Start Cooking',
    swipeRight: 'Swipe right',
    swipeLeft: 'Swipe left',
    score: 'Score',
    kitchenClosed: "Kitchen's Closed!",
    eggsCaught: 'Eggs caught:',
    bestScore: 'Best Score:',
    playAgain: 'Play Again',
    quit: 'Quit',
    healthStatus: 'Hearts left',
    toggleSound: 'Turn sound on or off',
  },
  ne: {
    title: 'अण्डा फ्राइ',
    howToPlay1: 'खस्दै गरेका अण्डा समात्न प्यान सार्नुहोस्।',
    howToPlay2: 'भुइँमा खसेको अण्डाले एउटा मुटु घटाउँछ।',
    startCooking: 'पकाउन सुरु गर्नुहोस्',
    swipeRight: 'दायाँ स्वाइप गर्नुहोस्',
    swipeLeft: 'बायाँ स्वाइप गर्नुहोस्',
    score: 'स्कोर',
    kitchenClosed: 'भान्सा बन्द भयो!',
    eggsCaught: 'समातिएका अण्डा:',
    bestScore: 'उच्च स्कोर:',
    playAgain: 'फेरि खेल्नुहोस्',
    quit: 'बाहिर निस्कनुहोस्',
    healthStatus: 'बाँकी मुटु',
    toggleSound: 'आवाज खोल्नुहोस् वा बन्द गर्नुहोस्',
  },
};

class SoundSynth {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('eggCatchMuted') === 'true';
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('eggCatchMuted', this.muted);
    return this.muted;
  }

  playTone(freqs, duration, type = 'sine', vol = 0.2) {
    if (this.muted) return;
    this.init();
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.connect(gain).connect(this.ctx.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(freqs[0], now);
      if (freqs[1]) {
        osc.frequency.exponentialRampToValueAtTime(freqs[1], now + duration);
      }

      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.start(now);
      osc.stop(now + duration + 0.02);

      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
    } catch (e) {
      console.warn("Audio play failed: ", e);
    }
  }

  playCatch() {
    // A quick ascending chirp followed by a short sizzle
    this.playTone([400, 900], 0.1, 'sine', 0.2);
    // Sizzle sound using short white noise burst
    setTimeout(() => this.playSizzle(), 50);
  }

  playSizzle() {
    if (this.muted) return;
    this.init();
    try {
      const bufferSize = this.ctx.sampleRate * 0.15; // 0.15 seconds
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);

      // Generate white noise
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 4000; // High frequency sizzle

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

      noise.connect(filter).connect(gain).connect(this.ctx.destination);
      noise.start();

      // Memory Leak Fix: Disconnect all audio nodes once playing finishes
      noise.onended = () => {
        noise.disconnect();
        filter.disconnect();
        gain.disconnect();
      };
    } catch (e) {
      // Fallback if audio buffer fails
    }
  }

  playMiss() {
    // Sad falling low frequency sound (splat)
    this.playTone([200, 60], 0.25, 'triangle', 0.25);
  }

  playGameOver() {
    const notes = [329.63, 293.66, 261.63, 196.00]; // Mi, Re, Do, Sol descending
    notes.forEach((f, i) => {
      setTimeout(() => this.playTone([f], i === 3 ? 0.5 : 0.15, 'sine', 0.15), i * 180);
    });
  }
}

class SunnySideEgg {
  constructor(x, y, relativeX) {
    this.x = x;
    this.y = y;
    this.relativeX = relativeX; // offset relative to pan center
    this.alpha = 1.0;
    this.scale = 0.6;
    this.yOffset = 0; // floating upwards slightly
    this.decay = 0.015; // fades out in ~1.5s
  }

  update(dtFactor) {
    this.alpha -= this.decay * dtFactor;
    this.yOffset -= 0.4 * dtFactor; // float up slowly
    this.scale = Math.min(1.0, this.scale + 0.03 * dtFactor); // expand slightly on cook
  }

  draw(ctx, panX, panY) {
    const currentX = panX + this.relativeX;
    const currentY = panY + this.yOffset - 5; // sit on top of pan

    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);

    // Draw egg white (wobbly flat shape)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    const r = 22 * this.scale;
    // Draw wobbly outline
    ctx.arc(currentX, currentY, r, 0, Math.PI * 2);
    ctx.arc(currentX - 5 * this.scale, currentY + 3 * this.scale, r * 0.8, 0, Math.PI * 2);
    ctx.arc(currentX + 7 * this.scale, currentY - 2 * this.scale, r * 0.7, 0, Math.PI * 2);
    ctx.fill();

    // Draw yolk (warm orange-yellow)
    ctx.fillStyle = '#ffd154';
    ctx.beginPath();
    ctx.arc(currentX + 1 * this.scale, currentY - 1 * this.scale, 9 * this.scale, 0, Math.PI * 2);
    ctx.fill();

    // Yolk highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(currentX - 2 * this.scale, currentY - 4 * this.scale, 3 * this.scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

class FallingEgg {
  constructor(canvasWidth) {
    this.radiusX = 18; // Decreased by 20% from 22
    this.radiusY = 24; // Decreased by 20% from 30
    this.x = this.radiusX + Math.random() * (canvasWidth - this.radiusX * 2);
    this.y = -this.radiusY;
    this.speed = 2.1; // Decreased from 4.2 for slower, relaxed gameplay
    this.rotation = Math.random() * 0.3 - 0.15; // slight wobble
  }

  update(dtFactor) {
    this.y += this.speed * dtFactor;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    // Subtle egg shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.beginPath();
    ctx.ellipse(3, 6, this.radiusX, this.radiusY, 0, 0, Math.PI * 2);
    ctx.fill();

    // Egg body (organic brown egg shell color)
    ctx.fillStyle = '#e7c8a0';
    ctx.strokeStyle = '#c59e72';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, this.radiusX, this.radiusY, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Egg highlight (dynamically scaled to radii)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.ellipse(-this.radiusX * 0.35, -this.radiusY * 0.27, this.radiusX * 0.35, this.radiusY * 0.4, Math.PI * 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

class SplattedEgg {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.alpha = 1.0;
    this.decay = 0.012; // Fades out in about ~83 frames (approx. 1.4 seconds)

    // Randomize splat dimensions for a organic liquid look
    this.whiteRadiusX = 22 + Math.random() * 8;
    this.whiteRadiusY = 9 + Math.random() * 4;
    this.yolkX = x + (Math.random() * 12 - 6);
    this.yolkY = y - 1 + (Math.random() * 4 - 2);
    this.yolkRadius = 7 + Math.random() * 2;

    // Generate scattered brown shell fragments
    this.shells = [];
    const count = 2 + Math.floor(Math.random() * 3); // 2 to 4 fragments
    for (let i = 0; i < count; i++) {
      this.shells.push({
        offsetX: (Math.random() * 34 - 17),
        offsetY: -(Math.random() * 8),
        angle: Math.random() * Math.PI * 2,
        size: 4 + Math.random() * 3
      });
    }
  }

  update(dtFactor) {
    this.alpha -= this.decay * dtFactor;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);

    // 1. Draw splatted egg white (thin/flat ellipse with extra organic overlapping blob)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y, this.whiteRadiusX, this.whiteRadiusY, 0, 0, Math.PI * 2);
    ctx.fill();

    // Additional smaller blob of white for organic wobbly splat look
    ctx.beginPath();
    ctx.ellipse(this.x - 7, this.y + 1, this.whiteRadiusX * 0.65, this.whiteRadiusY * 0.75, 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(this.x + 9, this.y - 1, this.whiteRadiusX * 0.55, this.whiteRadiusY * 0.65, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // 2. Draw yellow/orange yolk splatted/broken
    ctx.fillStyle = '#ffd154';
    ctx.beginPath();
    ctx.ellipse(this.yolkX, this.yolkY, this.yolkRadius, this.yolkRadius * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();

    // Yolk highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.ellipse(this.yolkX - this.yolkRadius * 0.3, this.yolkY - this.yolkRadius * 0.2, this.yolkRadius * 0.3, this.yolkRadius * 0.2, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // 3. Draw broken brown shell fragments nearby
    ctx.fillStyle = '#e7c8a0';
    ctx.strokeStyle = '#c59e72';
    ctx.lineWidth = 1.2;
    this.shells.forEach(shell => {
      ctx.save();
      ctx.translate(this.x + shell.offsetX, this.y + shell.offsetY);
      ctx.rotate(shell.angle);

      // Draw sharp triangular-ish shell shape
      ctx.beginPath();
      ctx.moveTo(-shell.size / 2, 0);
      ctx.lineTo(0, -shell.size * 0.8);
      ctx.lineTo(shell.size / 2, 0);
      ctx.lineTo(0, shell.size * 0.3);
      ctx.closePath();

      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }
}

class EggCatchGame {
  constructor() {
    GameI18n.init(STRINGS);
    this.state = 'START'; // 'START' | 'PLAYING' | 'GAME_OVER'
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('eggCatchHighScore')) || 0;
    this.health = 3;

    // Pan attributes
    this.panWidth = 92;
    this.panHeight = 16;
    this.panX = 0; // centered in initialization
    this.panY = 0; // set in resize

    this.eggs = [];
    this.cookedEggs = [];
    this.splattedEggs = [];
    this.spawnTimer = 0;
    this.spawnInterval = 100; // frames between spawns (~1.6 seconds)

    this.sounds = new SoundSynth();

    // DOM Elements
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.hud = document.getElementById('hud');
    this.currentScoreEl = document.getElementById('currentScore');
    this.healthDisplay = document.getElementById('healthDisplay');
    this.startScreen = document.getElementById('startScreen');
    this.gameOverScreen = document.getElementById('gameOverScreen');
    this.swipeTutorial = document.getElementById('swipeTutorial');
    this.tutorialArrowRight = document.getElementById('tutorialArrowRight');
    this.tutorialArrowLeft = document.getElementById('tutorialArrowLeft');
    this.tutorialText = document.getElementById('tutorialText');

    this.startBtn = document.getElementById('startBtn');
    this.retryBtn = document.getElementById('retryBtn');
    this.quitBtn = document.getElementById('quitBtn');
    this.muteBtn = document.getElementById('muteBtn');

    this.finalScoreEl = document.getElementById('finalScore');
    this.finalHighScoreEl = document.getElementById('finalHighScore');

    this.tutorialActive = false;
    this.tutorialStep = '';

    this.initEventListeners();
    this.resizeCanvas();
    this.saveHighScore();
    this.updateMuteUI(); // show the saved mute state, not the HTML default
  }

  updateMuteUI(isMuted = this.sounds.muted) {
    this.muteBtn.classList.toggle('muted', isMuted);
    this.muteBtn.querySelector('.icon').textContent = isMuted ? '🔇' : '🔊';
  }

  initEventListeners() {
    // Button Clicks
    this.startBtn.addEventListener('click', () => this.startGame());
    this.retryBtn.addEventListener('click', () => this.startGame());
    this.quitBtn.addEventListener('click', () => {
      // Quit returns to this game's own start screen
      this.showStartScreen();
    });

    this.muteBtn.addEventListener('click', () => {
      this.updateMuteUI(this.sounds.toggleMute());
    });

    // Handle Window Resizing
    window.addEventListener('resize', () => this.resizeCanvas());

    // Controls: Drag/Touch Movement (Relative Swiping)
    this.lastDragX = 0;
    this.isDragging = false;

    const handleDragStart = (clientX) => {
      if (this.state !== 'PLAYING') return;
      this.lastDragX = clientX;
      this.isDragging = true;
    };

    const handleDragMove = (clientX) => {
      if (this.state !== 'PLAYING' || !this.isDragging) return;

      const rect = this.canvas.getBoundingClientRect();
      const deltaX = clientX - this.lastDragX;

      // Calculate logical delta
      const logicalDeltaX = (deltaX / rect.width) * this.logicalWidth;

      // Apply delta to panX and constrain
      const maxX = Math.max(0, this.logicalWidth - this.panWidth);
      this.panX = Math.max(0, Math.min(maxX, this.panX + logicalDeltaX));

      this.lastDragX = clientX;

      // Handle interactive tutorial steps
      if (this.tutorialActive) {
        const startX = this.logicalWidth / 2 - this.panWidth / 2;
        if (this.tutorialStep === 'SWIPE_RIGHT') {
          if (this.panX > startX + 35) {
            this.tutorialStep = 'SWIPE_LEFT';
            this.tutorialText.textContent = GameI18n.t('swipeLeft');
            this.tutorialArrowRight.classList.remove('active');
            this.tutorialArrowLeft.classList.add('active');
            this.sounds.playTone([600], 0.08, 'sine', 0.25);
          }
        } else if (this.tutorialStep === 'SWIPE_LEFT') {
          if (this.panX < startX - 35) {
            this.tutorialActive = false;
            this.swipeTutorial.classList.add('hidden');
            this.tutorialArrowLeft.classList.remove('active');
            this.sounds.playTone([800], 0.12, 'sine', 0.25);
          }
        }
      }
    };

    const handleDragEnd = () => {
      this.isDragging = false;
    };

    // Touch
    this.canvas.addEventListener('touchstart', (e) => {
      this.sounds.init(); // Resume audio context
      if (e.touches[0]) handleDragStart(e.touches[0].clientX);
    }, { passive: true });

    this.canvas.addEventListener('touchmove', (e) => {
      if (e.touches[0]) handleDragMove(e.touches[0].clientX);
    }, { passive: true });

    this.canvas.addEventListener('touchend', handleDragEnd, { passive: true });
    this.canvas.addEventListener('touchcancel', handleDragEnd, { passive: true });

    // Mouse
    this.canvas.addEventListener('mousedown', (e) => {
      this.sounds.init();
      handleDragStart(e.clientX);
    });

    window.addEventListener('mousemove', (e) => {
      handleDragMove(e.clientX);
    });

    window.addEventListener('mouseup', handleDragEnd);
  }

  resizeCanvas() {
    const rect = this.canvas.parentNode.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    // Scale canvas to match high-density displays
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;

    this.ctx.scale(dpr, dpr);

    // Reset dimensions in logical pixel coordinates
    this.logicalWidth = rect.width;
    this.logicalHeight = rect.height;

    // Reposition pan coordinates and counter line
    this.panY = this.logicalHeight - 110;
    this.counterY = this.logicalHeight - 45;
    if (this.state === 'START') {
      this.panX = this.logicalWidth / 2 - this.panWidth / 2;
    }
  }

  startGame() {
    this.score = 0;
    this.health = 3;
    this.eggs = [];
    this.cookedEggs = [];
    this.splattedEggs = [];
    this.state = 'PLAYING';
    this.paused = false;

    this.panX = this.logicalWidth / 2 - this.panWidth / 2;

    this.currentScoreEl.textContent = GameI18n.num(0);
    this.updateHealthUI();
    this.sounds.init();
    this.lastTime = performance.now(); // Initialize delta timer

    // Update screen overlays
    this.startScreen.classList.add('hidden');
    this.gameOverScreen.classList.add('hidden');
    this.hud.classList.remove('hidden');

    // Interactive progressive swipe tutorial (Mandatory every game)
    this.tutorialActive = true;
    this.tutorialStep = 'SWIPE_RIGHT';

    if (this.swipeTutorial) {
      this.tutorialText.textContent = GameI18n.t('swipeRight');
      this.tutorialArrowRight.classList.add('active');
      this.tutorialArrowLeft.classList.remove('active');
      this.swipeTutorial.classList.remove('hidden');
    }

    // Trigger game loop
    this.animate();
  }

  updateHealthUI() {
    const hearts = this.healthDisplay.querySelectorAll('.heart');
    hearts.forEach((heart, idx) => {
      if (idx < this.health) {
        heart.classList.add('active');
        heart.classList.remove('lost');
      } else {
        heart.classList.remove('active');
        heart.classList.add('lost');
      }
    });
  }

  saveHighScore() {
    localStorage.setItem('eggCatchHighScore', this.highScore);
  }

  onHighScoreSet(val) {
    this.highScore = val;
  }

  triggerScreenShake() {
    const frame = document.querySelector('.game-frame');
    frame.classList.add('screen-shake');
    setTimeout(() => {
      frame.classList.remove('screen-shake');
    }, 350);
  }

  loseLife() {
    this.health--;
    this.updateHealthUI();
    this.sounds.playMiss();
    this.triggerScreenShake();

    // Heart shake animation on HUD
    const activeHearts = this.healthDisplay.querySelectorAll('.heart.active');
    if (activeHearts.length > 0) {
      const lastHeart = activeHearts[activeHearts.length - 1];
      lastHeart.classList.add('shake');
      setTimeout(() => lastHeart.classList.remove('shake'), 400);
    }

    if (this.health <= 0) {
      this.endGame();
    }
  }

  endGame() {
    this.state = 'GAME_OVER';
    this.sounds.playGameOver();

    // Submit high score if new best
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.saveHighScore();
    }

    // Update overlays
    this.finalScoreEl.textContent = GameI18n.num(this.score);
    this.finalHighScoreEl.textContent = GameI18n.num(this.highScore);
    this.gameOverScreen.classList.remove('hidden');

    // Notify Flutter WebView shell of the game over score
    GameBridge.sendGameOver(this.score);
  }

  showStartScreen() {
    this.state = 'START';
    this.paused = false;
    this.eggs = [];
    this.cookedEggs = [];
    this.gameOverScreen.classList.add('hidden');
    this.hud.classList.add('hidden');
    this.startScreen.classList.remove('hidden');
  }

  pauseGame() {
    if (this.state === 'PLAYING') this.paused = true;
  }

  resumeGame() {
    if (!this.paused) return;
    this.paused = false;
    this.lastTime = performance.now(); // skip the time spent paused
  }

  animate() {
    if (this.state !== 'PLAYING') return;
    if (this.paused) {
      requestAnimationFrame(() => this.animate());
      return;
    }

    const now = performance.now();
    // Delta time factor relative to 60fps (16.667ms = factor 1.0)
    // capped at 3.0 to prevent physics breakdown if page is suspended in background
    const dtFactor = Math.min(3.0, (now - this.lastTime) / 16.667);
    this.lastTime = now;

    // Clear Canvas
    this.ctx.clearRect(0, 0, this.logicalWidth, this.logicalHeight);

    // Draw background subtle checks/kitchen patterns
    this.drawKitchenBackground();

    // 1. Spawning Eggs (Paused during tutorial)
    if (!this.tutorialActive) {
      this.spawnTimer += dtFactor;
      if (this.spawnTimer >= this.spawnInterval) {
        this.eggs.push(new FallingEgg(this.logicalWidth));
        this.spawnTimer = 0;
      }
    }

    // 2. Update and Draw Eggs
    for (let i = this.eggs.length - 1; i >= 0; i--) {
      const egg = this.eggs[i];
      egg.update(dtFactor);
      egg.draw(this.ctx);

      // Bounding box collision checking
      // Egg has horizontal size (radiusX) and vertical (radiusY).
      const eggBottom = egg.y + egg.radiusY;
      const eggLeft = egg.x - egg.radiusX;
      const eggRight = egg.x + egg.radiusX;

      // Check collision with pan top edge
      if (
        eggBottom >= this.panY &&
        egg.y <= this.panY + this.panHeight &&
        eggRight >= this.panX &&
        eggLeft <= this.panX + this.panWidth
      ) {
        // Success Catch!
        this.score++;
        this.currentScoreEl.textContent = GameI18n.num(this.score);
        this.sounds.playCatch();

        // Spawn a cooked sunny-side egg floating animation
        const hitOffset = egg.x - (this.panX + this.panWidth / 2);
        this.cookedEggs.push(new SunnySideEgg(egg.x, this.panY, hitOffset));

        // Remove egg
        this.eggs.splice(i, 1);
        continue;
      }

      // Check collision with counter table (miss)
      if (egg.y + egg.radiusY >= this.counterY) {
        // Splat! Spawn splatted egg at collision location on the table top
        this.splattedEggs.push(new SplattedEgg(egg.x, this.counterY + 4));
        this.eggs.splice(i, 1);
        this.loseLife();
        continue;
      }
    }

    // 3. Update and Draw Cooked Eggs on Pan
    for (let i = this.cookedEggs.length - 1; i >= 0; i--) {
      const cooked = this.cookedEggs[i];
      cooked.update(dtFactor);
      cooked.draw(this.ctx, this.panX + this.panWidth / 2, this.panY);

      if (cooked.alpha <= 0) {
        this.cookedEggs.splice(i, 1);
      }
    }

    // 3.5 Update and Draw Splatted Eggs on Counter Table
    for (let i = this.splattedEggs.length - 1; i >= 0; i--) {
      const splat = this.splattedEggs[i];
      splat.update(dtFactor);
      splat.draw(this.ctx);

      if (splat.alpha <= 0) {
        this.splattedEggs.splice(i, 1);
      }
    }

    // 4. Draw Frying Pan
    this.drawFryingPan();

    // Request Next Frame
    requestAnimationFrame(() => this.animate());
  }

  drawKitchenBackground() {
    this.ctx.fillStyle = '#FBF7F1';
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

    // Draw minimalist tile lines
    this.ctx.strokeStyle = '#EFE6DA';
    this.ctx.lineWidth = 1;

    // Draw horizontal kitchen shelf lines or tile bounds
    const tileSize = 60;
    for (let y = tileSize; y < this.logicalHeight; y += tileSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.logicalWidth, y);
      this.ctx.stroke();
    }
    for (let x = tileSize; x < this.logicalWidth; x += tileSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.logicalHeight);
      this.ctx.stroke();
    }

    // Draw the wooden counter table platform at the bottom
    const counterHeight = 45;
    const counterY = this.logicalHeight - counterHeight;

    // Table body
    this.ctx.fillStyle = '#b07d50'; // Warm wood brown body
    this.ctx.fillRect(0, counterY, this.logicalWidth, counterHeight);

    // Beveled top surface edge highlight
    this.ctx.fillStyle = '#cda177'; // Lighter top edge highlight
    this.ctx.fillRect(0, counterY, this.logicalWidth, 8);

    // Shadow below the top surface highlight
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    this.ctx.fillRect(0, counterY + 8, this.logicalWidth, 4);

    // Divider line at the very top edge of the table
    this.ctx.strokeStyle = '#855732';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(0, counterY);
    this.ctx.lineTo(this.logicalWidth, counterY);
    this.ctx.stroke();
  }

  drawFryingPan() {
    this.ctx.save();

    // 1. Shadow of the pan
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
    this.ctx.beginPath();
    this.ctx.ellipse(this.panX + this.panWidth / 2 + 3, this.panY + this.panHeight / 2 + 10, this.panWidth / 2, this.panHeight / 2, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // 2. Handle of the pan (wood styling)
    const handleWidth = 40;
    const handleHeight = 8;
    const handleX = this.panX + this.panWidth - 5;
    const handleY = this.panY + this.panHeight / 2 - handleHeight / 2;

    this.ctx.fillStyle = '#d4a373'; // wood brown
    this.ctx.beginPath();
    this.ctx.roundRect(handleX, handleY, handleWidth, handleHeight, 4);
    this.ctx.fill();

    // Metal coupling connection
    this.ctx.fillStyle = '#7a828e';
    this.ctx.fillRect(this.panX + this.panWidth - 6, handleY + 1, 6, handleHeight - 2);

    // 3. Frying Pan Bowl (Minimalist steel pan)
    this.ctx.fillStyle = '#57626e'; // outer dark grey
    this.ctx.strokeStyle = '#47515c';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    // Rounded base metal pan shape
    this.ctx.roundRect(this.panX, this.panY, this.panWidth, this.panHeight, [4, 4, 12, 12]);
    this.ctx.fill();
    this.ctx.stroke();

    // Pan inner surface (cooking area)
    this.ctx.fillStyle = '#3a414a'; // cooking coating area
    this.ctx.beginPath();
    this.ctx.roundRect(this.panX + 4, this.panY + 2, this.panWidth - 10, this.panHeight - 4, [2, 2, 8, 8]);
    this.ctx.fill();

    this.ctx.restore();
  }
}

// Instantiate the game after full DOM content load
window.addEventListener('DOMContentLoaded', () => {
  const game = new EggCatchGame();
  GameBridge.init(game);
});
