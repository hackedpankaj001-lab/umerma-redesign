// Player-facing text in each supported language (see GameI18n in game-bridge.js).
const STRINGS = {
  en: {
    title: 'Chara Udi',
    howToPlay: 'How to play',
    howTo1Lead: 'Slide',
    howTo1Rest: ' up or down to fly',
    howTo2Lead: 'Catch worms',
    howTo2Rest: ' to score',
    howTo3Lead: 'Avoid clouds',
    howTo3Rest: ', they cost a heart',
    playLeft: 'Play left-handed',
    playRight: 'Play right-handed',
    tutorial: 'Slide up or down to catch worms',
    score: 'Score',
    flightEnded: 'Flight Ended!',
    wormsCaught: 'Worms caught:',
    bestScore: 'Best Score:',
    playAgain: 'Play Again',
    quit: 'Quit',
    healthStatus: 'Hearts left',
    toggleSound: 'Turn sound on or off',
  },
  ne: {
    title: 'चरा उड्यो',
    howToPlay: 'कसरी खेल्ने',
    howTo1Lead: 'माथि वा तल स्लाइड',
    howTo1Rest: ' गरेर उड्नुहोस्',
    howTo2Lead: 'गड्यौला समात्नुहोस्',
    howTo2Rest: ' र अंक जित्नुहोस्',
    howTo3Lead: 'बादलबाट बच्नुहोस्',
    howTo3Rest: ', ठोक्किए एउटा मुटु घट्छ',
    playLeft: 'देब्रे हातले खेल्नुहोस्',
    playRight: 'दाहिने हातले खेल्नुहोस्',
    tutorial: 'गड्यौला समात्न माथि वा तल स्लाइड गर्नुहोस्',
    score: 'स्कोर',
    flightEnded: 'उडान सकियो!',
    wormsCaught: 'समातिएका गड्यौला:',
    bestScore: 'उच्च स्कोर:',
    playAgain: 'फेरि खेल्नुहोस्',
    quit: 'बाहिर निस्कनुहोस्',
    healthStatus: 'बाँकी मुटु',
    toggleSound: 'आवाज खोल्नुहोस् वा बन्द गर्नुहोस्',
  },
};

/**
 * Flappy Glide Game Engine
 * Free Vertical Glide Movement
 */

class FlappyGlideGame {
  constructor() {
    GameI18n.init(STRINGS);
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');

    // UI Elements
    this.hud = document.getElementById('hud');
    this.startScreen = document.getElementById('startScreen');
    this.gameOverScreen = document.getElementById('gameOverScreen');
    this.currentScoreEl = document.getElementById('currentScore');
    this.finalScoreEl = document.getElementById('finalScore');
    this.finalHighScoreEl = document.getElementById('finalHighScore');
    this.healthDisplay = document.getElementById('healthDisplay');
    this.muteBtn = document.getElementById('muteBtn');
    this.swipeTutorial = document.getElementById('swipeTutorial');

    // Buttons
    document.getElementById('startLeftBtn').addEventListener('click', () => {
      this.currentLevel = 'left';
      localStorage.setItem('flappyGlideLevel', 'left');
      this.startGame();
    });
    document.getElementById('startRightBtn').addEventListener('click', () => {
      this.currentLevel = 'right';
      localStorage.setItem('flappyGlideLevel', 'right');
      this.startGame();
    });
    document.getElementById('retryBtn').addEventListener('click', () => this.startGame());
    document.getElementById('quitBtn').addEventListener('click', () => this.showStartScreen());
    this.muteBtn.addEventListener('click', () => this.toggleMute());

    // Level State
    this.currentLevel = localStorage.getItem('flappyGlideLevel') || 'left';

    // State
    this.state = 'START'; // START, PLAYING, GAMEOVER
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('flappyGlideHighScore')) || 0;
    this.health = 3;
    this.isMuted = localStorage.getItem('flappyGlideMuted') === 'true';
    this.updateMuteUI();

    // Movement state
    this.keys = { up: false, down: false };

    // Bird Properties
    this.birdX = 100;
    this.birdY = 200;
    this.birdRadius = 24;
    this.birdTilt = 0;
    this.wingAngle = 0;
    this.wingSpeed = 0.15;

    // Game Entities
    this.items = []; // Coins & Obstacles
    this.particles = [];
    this.bgClouds = [];

    // Timers & Spawning
    this.lastSpawnTime = 0;
    this.spawnInterval = 1600; // ms
    this.baseSpeed = 0.8; // Base speed of oncoming obstacles (reduced from 1.2 for slower gameplay)

    // Drag tracking
    this.isDragging = false;
    this.lastDragY = 0;
    this.setupInputListeners();

    // Init Sizing
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    // Audio Context
    this.initAudio();

    // Init Bridge
    GameBridge.init(this);

    // Prepare demo items for start screen preview
    this.setupDemoItems();

    // Game Loop
    this.lastFrameTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  resizeCanvas() {
    const frame = this.canvas ? this.canvas.parentElement : null;
    const parentWidth = frame && frame.clientWidth > 0 ? frame.clientWidth : window.innerWidth;
    const parentHeight = frame && frame.clientHeight > 0 ? frame.clientHeight : window.innerHeight;

    this.width = parentWidth > 0 ? parentWidth : 360;
    this.height = parentHeight > 0 ? parentHeight : 640;

    if (this.canvas.width !== this.width || this.canvas.height !== this.height) {
      this.canvas.width = this.width;
      this.canvas.height = this.height;
    }

    // Fixed horizontal bird position (flipped for right hand level)
    this.birdRadius = Math.max(20, Math.min(28, this.width * 0.06));
    const baseBirdX = Math.max(this.birdRadius + 16, this.width * 0.12);
    this.birdX = this.currentLevel === 'right' ? this.width - baseBirdX : baseBirdX;

    // Position bird Y in vertical center if not initialized
    if (!this.birdY || isNaN(this.birdY) || this.birdY === 200) {
      this.birdY = this.height / 2;
    }

    // Background Parallax Clouds
    if (this.bgClouds.length === 0) {
      for (let i = 0; i < 7; i++) {
        this.bgClouds.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          radius: 20 + Math.random() * 35,
          speed: 0.4 + Math.random() * 0.8,
          alpha: 0.12 + Math.random() * 0.18
        });
      }
    }
  }

  setupDemoItems() {
    const colors = [
      { base: '#9C2B4E', highlight: '#D48CA5', shadow: '#6E1C36', glow: '#9C2B4E' }, // Plum rose
      { base: '#2E7D32', highlight: '#86C98A', shadow: '#1F5B23', glow: '#2E7D32' }, // Leaf green
      { base: '#1F5A8A', highlight: '#8DBCE0', shadow: '#164168', glow: '#1F5A8A' }, // Brand blue
      { base: '#52142F', highlight: '#B48FA1', shadow: '#3B0E22', glow: '#52142F' }, // Deep plum
      { base: '#B26A12', highlight: '#F0C98A', shadow: '#7E4A0A', glow: '#B26A12' }  // Warm gold
    ];
    
    const isRight = this.currentLevel === 'right';
    
    this.items = [
      {
        type: 'coin',
        x: isRight ? this.width * 0.4 : this.width * 0.6,
        y: this.height * 0.3,
        radius: 18,
        collected: false,
        pulse: 0,
        color: colors[0]
      },
      {
        type: 'coin',
        x: isRight ? this.width * 0.15 : this.width * 0.85,
        y: this.height * 0.5,
        radius: 18,
        collected: false,
        pulse: 1.5,
        color: colors[1]
      },
      {
        type: 'hazard',
        x: isRight ? this.width * -0.1 : this.width * 1.1,
        y: this.height * 0.7,
        radius: 24,
        collected: false,
        pulse: 3.0
      }
    ];
  }


  setupInputListeners() {
    // Keyboard Controls
    window.addEventListener('keydown', (e) => {
      if (this.state !== 'PLAYING') return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        this.keys.up = true;
        this.hideTutorial();
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        this.keys.down = true;
        this.hideTutorial();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        this.keys.up = false;
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        this.keys.down = false;
      }
    });

    // Touch & Mouse Drag Control (Global viewport sliding with target exclusion)
    const handleDragStart = (clientY, target) => {
      if (this.state !== 'PLAYING') return;
      // Do not initiate drag if starting on HUD buttons or overlay modals
      if (target && (target.closest('#hud') || target.closest('.overlay'))) return;
      if (typeof clientY !== 'number' || isNaN(clientY)) return;
      
      this.lastDragY = clientY;
      this.isDragging = true;
      this.hideTutorial();
    };

    const handleDragMove = (clientY) => {
      if (this.state !== 'PLAYING' || !this.isDragging) return;
      if (typeof clientY !== 'number' || typeof this.lastDragY !== 'number' || isNaN(clientY) || isNaN(this.lastDragY)) return;

      const rect = this.canvas.getBoundingClientRect();
      if (!rect || rect.height <= 0) return;

      const deltaY = clientY - this.lastDragY;

      // Calculate logical vertical delta
      const logicalDeltaY = (deltaY / rect.height) * this.height;
      if (isNaN(logicalDeltaY)) return;

      // Translate bird position and constrain within bounds (acting as a wall below the HUD)
      const minY = 80 + this.birdRadius;
      const maxY = this.height - this.birdRadius - 16;
      
      const newY = this.birdY + logicalDeltaY;
      if (!isNaN(newY)) {
        this.birdY = Math.max(minY, Math.min(maxY, newY));
      }

      this.lastDragY = clientY;
    };

    const handleDragEnd = () => {
      this.isDragging = false;
    };

    // Register globally on window to guarantee capture even with canvas pointer-events: none
    window.addEventListener('touchstart', (e) => {
      if (e.touches[0]) handleDragStart(e.touches[0].clientY, e.target);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (e.touches[0]) handleDragMove(e.touches[0].clientY);
    }, { passive: true });

    window.addEventListener('touchend', handleDragEnd, { passive: true });
    window.addEventListener('touchcancel', handleDragEnd, { passive: true });

    window.addEventListener('mousedown', (e) => {
      handleDragStart(e.clientY, e.target);
    });

    window.addEventListener('mousemove', (e) => {
      handleDragMove(e.clientY);
    });

    window.addEventListener('mouseup', handleDragEnd);
  }

  /** Freezes physics and spawning; the loop keeps drawing the last frame. */
  pauseGame() {
    if (this.state !== 'PLAYING' || this.paused) return;
    this.paused = true;
    this.pausedAt = performance.now();
  }

  resumeGame() {
    if (!this.paused) return;
    this.paused = false;
    const now = performance.now();
    this.lastSpawnTime += now - this.pausedAt; // don't spawn a burst on resume
    this.lastFrameTime = now;
  }

  hideTutorial() {
    if (this.swipeTutorial) {
      this.swipeTutorial.classList.add('hidden');
      this.swipeTutorial.style.display = 'none';
    }
  }

  startGame() {
    this.state = 'PLAYING';
    this.paused = false;
    this.score = 0;
    this.health = 3;
    this.particles = [];
    this.lastSpawnTime = performance.now();

    this.currentScoreEl.textContent = GameI18n.num(0);
    this.updateHealthUI();

    this.startScreen.classList.add('hidden');
    this.gameOverScreen.classList.add('hidden');
    this.hud.classList.remove('hidden');

    if (this.swipeTutorial) {
      this.swipeTutorial.classList.remove('hidden');
      this.swipeTutorial.style.display = 'flex';
      // Auto-hide after 3.0 seconds if user hasn't glided yet
      setTimeout(() => this.hideTutorial(), 3000);
    }

    this.resizeCanvas();
    this.birdY = this.height / 2; // Center bird

    // Spawn 2 coins immediately when game starts so player sees them right away (adjust orientation)
    this.items = [];
    const startX1 = this.currentLevel === 'right' ? -40 : this.width + 40;
    const startX2 = this.currentLevel === 'right' ? -220 : this.width + 220;
    this.spawnItemAtY(this.height * 0.5, startX1); // Coin in Middle
    this.spawnItemAtY(this.height * 0.35, startX2); // Coin in Upper Area
  }

  endGame() {
    this.state = 'GAMEOVER';
    this.playGameOverSound();

    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('flappyGlideHighScore', this.highScore);
    }

    this.finalScoreEl.textContent = GameI18n.num(this.score);
    this.finalHighScoreEl.textContent = GameI18n.num(this.highScore);

    this.hud.classList.add('hidden');
    this.gameOverScreen.classList.remove('hidden');

    GameBridge.sendGameOver(this.score);
  }

  showStartScreen() {
    this.state = 'START';
    this.paused = false;
    this.items = [];
    this.particles = [];
    this.gameOverScreen.classList.add('hidden');
    this.hud.classList.add('hidden');
    this.startScreen.classList.remove('hidden');
    this.setupDemoItems(); // Reset demo items for preview
  }

  updateHealthUI() {
    const hearts = this.healthDisplay.querySelectorAll('.heart');
    hearts.forEach((heart, idx) => {
      if (idx < this.health) {
        heart.classList.remove('lost');
      } else {
        heart.classList.add('lost');
      }
    });
  }

  // --- Spawning System ---
  spawnItemAtY(y, xPos) {
    const colors = [
      { base: '#9C2B4E', highlight: '#D48CA5', shadow: '#6E1C36', glow: '#9C2B4E' }, // Plum rose
      { base: '#2E7D32', highlight: '#86C98A', shadow: '#1F5B23', glow: '#2E7D32' }, // Leaf green
      { base: '#1F5A8A', highlight: '#8DBCE0', shadow: '#164168', glow: '#1F5A8A' }, // Brand blue
      { base: '#52142F', highlight: '#B48FA1', shadow: '#3B0E22', glow: '#52142F' }, // Deep plum
      { base: '#B26A12', highlight: '#F0C98A', shadow: '#7E4A0A', glow: '#B26A12' }  // Warm gold
    ];
    const colorObj = colors[Math.floor(Math.random() * colors.length)];
    this.items.push({
      type: 'coin',
      x: xPos,
      y: y,
      radius: 18,
      collected: false,
      pulse: Math.random() * Math.PI * 2,
      color: colorObj
    });
  }

  spawnItem() {
    const isCoin = Math.random() < 0.75;
    
    // Spawn strictly below the header section (approx 120px) to avoid HUD overlaps
    const minY = 120;
    const maxY = this.height - 80;
    const spawnY = minY + Math.random() * (maxY - minY);

    const colors = [
      { base: '#9C2B4E', highlight: '#D48CA5', shadow: '#6E1C36', glow: '#9C2B4E' }, // Plum rose
      { base: '#2E7D32', highlight: '#86C98A', shadow: '#1F5B23', glow: '#2E7D32' }, // Leaf green
      { base: '#1F5A8A', highlight: '#8DBCE0', shadow: '#164168', glow: '#1F5A8A' }, // Brand blue
      { base: '#52142F', highlight: '#B48FA1', shadow: '#3B0E22', glow: '#52142F' }, // Deep plum
      { base: '#B26A12', highlight: '#F0C98A', shadow: '#7E4A0A', glow: '#B26A12' }  // Warm gold
    ];

    const colorObj = isCoin ? colors[Math.floor(Math.random() * colors.length)] : null;

    this.items.push({
      type: isCoin ? 'coin' : 'hazard',
      x: this.currentLevel === 'right' ? -50 : this.width + 50,
      y: spawnY,
      radius: isCoin ? 18 : 24,
      collected: false,
      pulse: Math.random() * Math.PI * 2,
      color: colorObj
    });
  }

  // --- Update Loop ---
  update(dt) {
    // Check if canvas dimensions changed
    const frame = this.canvas ? this.canvas.parentElement : null;
    if (frame && (frame.clientWidth !== this.width || frame.clientHeight !== this.height)) {
      if (frame.clientWidth > 0 && frame.clientHeight > 0) {
        this.resizeCanvas();
      }
    }

    // Delta time scale normalized to 60 FPS (dtScale = 1.0 at 60fps)
    const dtScale = (dt && dt > 0) ? dt * 60 : 1.0;

    // 1. Move Bird (Keyboard controls fallback)
    const prevY = this.birdY;
    const keyboardSpeed = 380; // pixels per second

    if (this.keys.up) {
      this.birdY -= keyboardSpeed * dt;
    }
    if (this.keys.down) {
      this.birdY += keyboardSpeed * dt;
    }

    // Constrain bird vertical position (acting as a wall below the HUD)
    const minY = 80 + this.birdRadius;
    const maxY = this.height - this.birdRadius - 16;
    this.birdY = Math.max(minY, Math.min(maxY, this.birdY));

    // Calculate bird tilt rotation based on vertical speed / delta
    const diffY = this.birdY - prevY;
    this.birdTilt = Math.max(-30, Math.min(30, diffY * 4.5));

    // Wing flap animation
    this.wingAngle += this.wingSpeed * dtScale;

    // Update Parallax Background Clouds (flipped direction for right hand level)
    this.bgClouds.forEach(cloud => {
      if (this.currentLevel === 'right') {
        cloud.x += cloud.speed * dtScale;
        if (cloud.x > this.width + cloud.radius * 2) {
          cloud.x = -cloud.radius;
          cloud.y = Math.random() * this.height;
        }
      } else {
        cloud.x -= cloud.speed * dtScale;
        if (cloud.x < -cloud.radius * 2) {
          cloud.x = this.width + cloud.radius;
          cloud.y = Math.random() * this.height;
        }
      }
    });

    // Speed increases slightly over score (slower progression)
    const currentSpeed = this.state === 'PLAYING'
      ? (this.baseSpeed + Math.min(0.6, this.score * 0.01))
      : 1.0;

    // Spawn new items during gameplay
    if (this.state === 'PLAYING') {
      const now = performance.now();
      const adjustedInterval = Math.max(1000, this.spawnInterval - (this.score * 15));

      if (now - this.lastSpawnTime > adjustedInterval) {
        this.spawnItem();
        this.lastSpawnTime = now;
      }
    }

    // Update Items (flipped direction for right hand level)
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      if (this.currentLevel === 'right') {
        item.x += currentSpeed * dtScale;
      } else {
        item.x -= currentSpeed * dtScale;
      }
      item.pulse += 0.08 * dtScale;

      if (this.state === 'PLAYING' && !item.collected) {
        // Collision Detection with Bird
        const dx = this.birdX - item.x;
        const dy = this.birdY - item.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < (this.birdRadius + item.radius)) {
          item.collected = true;

          if (item.type === 'coin') {
            this.score += 1;
            this.currentScoreEl.textContent = GameI18n.num(this.score);
            if (this.score > this.highScore) {
              this.highScore = this.score;
            }
            this.playCoinSound();
            this.spawnParticles(item.x, item.y, item.color ? item.color.base : '#9C2B4E', 14);
          } else if (item.type === 'hazard') {
            this.health -= 1;
            this.updateHealthUI();
            this.playHitSound();
            this.spawnParticles(item.x, item.y, '#B3261E', 18);

            if (this.health <= 0) {
              this.endGame();
            }
          }
        }
      }

      // Wrap demo items on start screen, or remove offscreen items in game
      const isOffScreen = this.currentLevel === 'right' ? item.x > this.width + 60 : item.x < -60;
      if (isOffScreen || item.collected) {
        if (this.state === 'START') {
          item.x = this.currentLevel === 'right' ? -60 : this.width + 60;
          item.collected = false;
        } else {
          this.items.splice(i, 1);
        }
      }
    }

    // Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dtScale;
      p.y += p.vy * dtScale;
      p.life -= 0.035 * dtScale;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 4.5;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: color,
        radius: 3 + Math.random() * 4,
        life: 1.0
      });
    }
  }

  // --- Render Loop ---
  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // 0. Soft pastel sky background
    const bgGrad = this.ctx.createLinearGradient(0, 0, 0, this.height);
    bgGrad.addColorStop(0, '#F0F5FA');
    bgGrad.addColorStop(1, '#E0ECF7');
    this.ctx.fillStyle = bgGrad;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // 1. Draw Parallax Clouds Background
    this.bgClouds.forEach(cloud => {
      this.ctx.fillStyle = `rgba(255, 255, 255, ${cloud.alpha})`;
      this.ctx.beginPath();
      this.ctx.arc(cloud.x, cloud.y, cloud.radius, 0, Math.PI * 2);
      this.ctx.fill();
    });

    // 2. Draw Items (Coins & Hazards)
    this.items.forEach(item => {
      if (item.collected) return;

      this.ctx.save();
      this.ctx.translate(item.x, item.y);

      if (item.type === 'coin') {
        // Wiggling Worm! Draw a cute segmented worm using its color palette.
        const wormColor = item.color || { base: '#9C2B4E', highlight: '#D48CA5', shadow: '#6E1C36', glow: '#9C2B4E' };

        // In right mode, flip horizontally so head faces direction of travel (toward the bird)
        if (this.currentLevel === 'right') {
          this.ctx.scale(-1, 1);
        }

        // Glow matching the worm's color
        this.ctx.shadowColor = wormColor.glow;
        this.ctx.shadowBlur = 10;


        // Draw 5 overlapping segmented circles
        const segmentCount = 5;
        const segmentRadius = 7;
        for (let j = 0; j < segmentCount; j++) {
          const segmentOffset = (j - (segmentCount - 1) / 2) * 8;
          const xOffset = segmentOffset;
          // Apply sin offset along the body to produce wiggling animation
          const yOffset = Math.sin(item.pulse * 2.2 + j * 0.85) * 4.5;

          // Segment base
          this.ctx.fillStyle = wormColor.base;
          this.ctx.beginPath();
          this.ctx.arc(xOffset, yOffset, segmentRadius, 0, Math.PI * 2);
          this.ctx.fill();

          // Highlight
          this.ctx.fillStyle = wormColor.highlight;
          this.ctx.beginPath();
          this.ctx.arc(xOffset - 2, yOffset - 2, segmentRadius * 0.4, 0, Math.PI * 2);
          this.ctx.fill();

          // Shadow ring details
          if (j < segmentCount - 1) {
            this.ctx.strokeStyle = wormColor.shadow;
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.arc(xOffset + 4, yOffset, segmentRadius, -Math.PI / 3, Math.PI / 3);
            this.ctx.stroke();
          }

          // Eyes and cheeks on the head segment (segment 0 which points left)
          if (j === 0) {
            // Tiny eyes
            this.ctx.fillStyle = '#24151C';
            this.ctx.beginPath();
            this.ctx.arc(xOffset - 2, yOffset - 2, 1.5, 0, Math.PI * 2);
            this.ctx.arc(xOffset - 2, yOffset + 2, 1.5, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Rosy blush cheeks
            this.ctx.fillStyle = 'rgba(156, 43, 78, 0.45)';
            this.ctx.beginPath();
            this.ctx.arc(xOffset - 1, yOffset - 4.5, 1.8, 0, Math.PI * 2);
            this.ctx.arc(xOffset - 1, yOffset + 4.5, 1.8, 0, Math.PI * 2);
            this.ctx.fill();
          }
        }
      } else if (item.type === 'hazard') {
        // Upgraded Storm Cloud Hazard
        // Pulsate the cloud shape slightly
        const scale = 1 + Math.sin(item.pulse * 1.2) * 0.05;
        this.ctx.scale(scale, scale);

        // Neon Red/Crimson electric warning glow
        this.ctx.shadowColor = '#B3261E';
        this.ctx.shadowBlur = 12;

        const r = item.radius;

        // Coordinates and radii of the cloud bubbles to form a clean fluffy cloud shape
        const bubbles = [
          { x: -r * 0.48, y: r * 0.1, rad: r * 0.46 }, // Left bubble
          { x: r * 0.48, y: r * 0.1, rad: r * 0.46 },  // Right bubble
          { x: 0, y: -r * 0.22, rad: r * 0.55 },      // Top bubble
          { x: 0, y: r * 0.12, rad: r * 0.5 }         // Bottom-center bubble
        ];

        // 1. Draw outer outline silhouette (First pass: thick black outlines filled & stroked)
        this.ctx.fillStyle = '#24151C'; // Dark outline fill
        this.ctx.strokeStyle = '#24151C';
        this.ctx.lineWidth = 4.5;
        bubbles.forEach(b => {
          this.ctx.beginPath();
          this.ctx.arc(b.x, b.y, b.rad, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.stroke();
        });

        // 2. Overlap the inside with the slate gradient (Second pass: overlapping fill)
        // This covers up the inner intersecting borders, leaving a clean outer stroke silhouette!
        const cloudGrad = this.ctx.createRadialGradient(-2, -r * 0.1, r * 0.2, 0, 0, r);
        cloudGrad.addColorStop(0, '#7A5A69'); // Lighter plum-slate
        cloudGrad.addColorStop(0.75, '#3E2433'); // Medium plum-slate
        cloudGrad.addColorStop(1, '#24151C'); // Dark plum ink

        this.ctx.fillStyle = cloudGrad;
        bubbles.forEach(b => {
          this.ctx.beginPath();
          this.ctx.arc(b.x, b.y, b.rad - 0.5, 0, Math.PI * 2); // slightly smaller to let outline pop
          this.ctx.fill();
        });

        // Neon Yellow Lightning Bolt (Drawn as a sharp polygon instead of emoji)
        this.ctx.shadowColor = '#F2B33D'; // warm gold glow
        this.ctx.shadowBlur = 15;
        this.ctx.fillStyle = '#F2B33D'; // warm gold
        this.ctx.strokeStyle = '#B26A12';
        this.ctx.lineWidth = 1;

        // Draw lightning bolt points
        this.ctx.beginPath();
        this.ctx.moveTo(0, -r * 0.3); // top
        this.ctx.lineTo(-r * 0.25, r * 0.2); // left bend
        this.ctx.lineTo(-r * 0.05, r * 0.2); // center inner bend
        this.ctx.lineTo(-r * 0.2, r * 0.75); // bottom tip
        this.ctx.lineTo(r * 0.2, r * 0.15); // right outer bend
        this.ctx.lineTo(0, r * 0.15); // center inner bend
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.stroke();
      }

      this.ctx.restore();
    });

    // 3. Draw Particles
    this.particles.forEach(p => {
      this.ctx.save();
      this.ctx.globalAlpha = p.life;
      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    });

    // 4. Draw Bird
    this.drawBird();
  }

  drawBird() {
    this.ctx.save();
    this.ctx.translate(this.birdX, this.birdY);

    // Flip horizontally if playing right hand mode
    if (this.currentLevel === 'right') {
      this.ctx.scale(-1, 1);
    }

    // Tilt bird based on movement speed Y
    this.ctx.rotate(this.birdTilt * Math.PI / 180);

    // Cyan/Blue Glow around bird (soft glow)
    this.ctx.shadowColor = '#5FB03F';
    this.ctx.shadowBlur = 12;

    const r = this.birdRadius;

    // 1. Draw Tail Feathers (behind body, borderless)
    this.ctx.fillStyle = '#1F5B23'; // Deep leaf green

    // Upper tail feather
    this.ctx.save();
    this.ctx.translate(-r + 2, -r * 0.25);
    this.ctx.rotate(-Math.PI / 6 + Math.sin(this.wingAngle) * 0.1);
    this.ctx.beginPath();
    this.ctx.ellipse(0, 0, r * 0.45, r * 0.2, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    // Lower tail feather
    this.ctx.save();
    this.ctx.translate(-r + 2, r * 0.25);
    this.ctx.rotate(Math.PI / 6 - Math.sin(this.wingAngle) * 0.1);
    this.ctx.beginPath();
    this.ctx.ellipse(0, 0, r * 0.45, r * 0.2, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    // 2. Bird Body (Radial Gradient for 3D sphere look, WITH outline)
    const bodyGrad = this.ctx.createRadialGradient(-r * 0.25, -r * 0.35, r * 0.2, 0, 0, r);
    bodyGrad.addColorStop(0, '#F2FBEF'); // Bright highlight
    bodyGrad.addColorStop(0.3, '#9CDD7E'); // Main leaf light
    bodyGrad.addColorStop(0.85, '#5FB03F'); // Shaded leaf green
    bodyGrad.addColorStop(1, '#2E7D32'); // Bottom dark shadow

    this.ctx.fillStyle = bodyGrad;
    this.ctx.beginPath();
    this.ctx.arc(0, 0, r, 0, Math.PI * 2);
    this.ctx.fill();

    // Outline for body (ONLY the outer body outline is drawn here)
    this.ctx.strokeStyle = '#1F5B23';
    this.ctx.lineWidth = 2.2;
    this.ctx.stroke();

    // 3. Glossy 3D Highlight Overlay (Glassmorphism look)
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    this.ctx.beginPath();
    this.ctx.ellipse(-r * 0.35, -r * 0.35, r * 0.45, r * 0.25, -Math.PI / 4, 0, Math.PI * 2);
    this.ctx.fill();

    // 4. Cheek Blush (Super cute, borderless)
    this.ctx.fillStyle = 'rgba(156, 43, 78, 0.35)';
    this.ctx.beginPath();
    this.ctx.arc(r * 0.35, r * 0.2, r * 0.25, 0, Math.PI * 2);
    this.ctx.fill();

    // 5. Beak (Shaded & Curved cute beak, borderless)
    // Draw top beak (upper curve)
    const beakGrad = this.ctx.createLinearGradient(r * 0.5, -r * 0.2, r * 1.15, r * 0.2);
    beakGrad.addColorStop(0, '#F6C453'); // Warm gold
    beakGrad.addColorStop(1, '#B26A12'); // Deep gold

    this.ctx.fillStyle = beakGrad;
    
    // Top beak shape
    this.ctx.beginPath();
    this.ctx.moveTo(r * 0.65, -r * 0.1);
    this.ctx.quadraticCurveTo(r * 1.0, -r * 0.15, r * 1.15, r * 0.1); // curve top
    this.ctx.quadraticCurveTo(r * 0.85, r * 0.25, r * 0.65, r * 0.2); // curve back
    this.ctx.closePath();
    this.ctx.fill();

    // Bottom beak shape (smaller under-beak)
    this.ctx.fillStyle = '#C98A1B';
    this.ctx.beginPath();
    this.ctx.moveTo(r * 0.65, r * 0.15);
    this.ctx.quadraticCurveTo(r * 0.9, r * 0.2, r * 0.95, r * 0.3);
    this.ctx.quadraticCurveTo(r * 0.75, r * 0.4, r * 0.65, r * 0.3);
    this.ctx.closePath();
    this.ctx.fill();

    // 6. Expressive Anime Eyes (borderless eye white)
    const eyeX = r * 0.35;
    const eyeY = -r * 0.25;
    const eyeRadius = r * 0.32;

    // Eye White (no stroke)
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(eyeX, eyeY, eyeRadius, 0, Math.PI * 2);
    this.ctx.fill();

    // Pupil (Very large dark slate)
    this.ctx.fillStyle = '#24151C';
    this.ctx.beginPath();
    this.ctx.arc(eyeX + 1.5, eyeY, eyeRadius * 0.75, 0, Math.PI * 2);
    this.ctx.fill();

    // Double Eye Shines (Anime highlights)
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(eyeX - 1, eyeY - 2.5, eyeRadius * 0.3, 0, Math.PI * 2); // Primary shine
    this.ctx.arc(eyeX + 3.5, eyeY + 2.5, eyeRadius * 0.15, 0, Math.PI * 2); // Secondary shine
    this.ctx.fill();

    // 7. Layered and Shaded Wing (with flapping motion, borderless)
    const wingX = -r * 0.25;
    const wingY = Math.sin(this.wingAngle) * 5;
    
    this.ctx.fillStyle = '#1F5B23';

    // Feather 1 (bottom layer)
    this.ctx.save();
    this.ctx.translate(wingX - 4, wingY + 4);
    this.ctx.rotate(Math.PI / 3 + Math.sin(this.wingAngle) * 0.25);
    this.ctx.beginPath();
    this.ctx.ellipse(0, 0, r * 0.45, r * 0.22, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    // Feather 2 (middle layer)
    this.ctx.save();
    this.ctx.translate(wingX, wingY);
    this.ctx.rotate(Math.PI / 4 + Math.sin(this.wingAngle) * 0.2);
    this.ctx.beginPath();
    this.ctx.ellipse(0, 0, r * 0.5, r * 0.24, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    // Feather 3 (top main wing segment)
    this.ctx.fillStyle = '#2E7D32'; // Leaf green wing
    this.ctx.save();
    this.ctx.translate(wingX + 2, wingY - 2);
    this.ctx.rotate(Math.PI / 6 + Math.sin(this.wingAngle) * 0.15);
    this.ctx.beginPath();
    this.ctx.ellipse(0, 0, r * 0.52, r * 0.26, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    this.ctx.restore();
  }

  loop(timestamp) {
    if (!this.lastFrameTime) this.lastFrameTime = timestamp;
    let dt = (timestamp - this.lastFrameTime) / 1000;
    this.lastFrameTime = timestamp;

    if (this.paused) {
      this.render();
      requestAnimationFrame((t) => this.loop(t));
      return;
    }

    // Cap dt to max 0.1s to avoid huge jumps on frame drops or tab switching
    if (isNaN(dt) || dt > 0.1 || dt <= 0) dt = 1 / 60;

    this.update(dt);
    this.render();

    requestAnimationFrame((t) => this.loop(t));
  }

  // --- Audio Synthesis ---
  initAudio() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
    } catch (e) {
      console.log('Web Audio API not supported', e);
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    localStorage.setItem('flappyGlideMuted', this.isMuted);
    this.updateMuteUI();
  }

  updateMuteUI() {
    this.muteBtn.classList.toggle('muted', this.isMuted);
    this.muteBtn.querySelector('.icon').textContent = this.isMuted ? '🔇' : '🔊';
  }

  playCoinSound() {
    if (this.isMuted || !this.audioCtx) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, this.audioCtx.currentTime); // B5
      osc.frequency.exponentialRampToValueAtTime(1318.51, this.audioCtx.currentTime + 0.12); // E6

      gain.gain.setValueAtTime(0.2, this.audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.15);
    } catch (_) {}
  }

  playHitSound() {
    if (this.isMuted || !this.audioCtx) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, this.audioCtx.currentTime + 0.2);

      gain.gain.setValueAtTime(0.3, this.audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.2);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.2);
    } catch (_) {}
  }

  playWhooshSound() {
    if (this.isMuted || !this.audioCtx) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, this.audioCtx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.08);
    } catch (_) {}
  }

  playGameOverSound() {
    if (this.isMuted || !this.audioCtx) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, this.audioCtx.currentTime + 0.4);

      gain.gain.setValueAtTime(0.25, this.audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.4);
    } catch (_) {}
  }
}

// Initialize on window load
window.addEventListener('load', () => {
  new FlappyGlideGame();
});
