// Core Game Logic for Bubble Pop Typist

// Player-facing text in each supported language (see GameI18n in game-bridge.js).
// The bubble characters themselves stay English: players type them.
const STRINGS = {
  en: {
    title: 'Pani Phoka',
    tagline: 'Type the character inside each falling bubble to pop it before it drops!',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    showKeyboard: 'Tap to show keyboard',
    showKeyboardAria: 'Show keyboard',
    score: 'Score',
    gameOver: 'Game Over',
    bubblesPopped: 'Bubbles popped:',
    bestScore: 'Best Score:',
    playAgain: 'Play Again',
    quit: 'Quit',
    healthStatus: 'Hearts left',
    toggleSound: 'Turn sound on or off',
  },
  ne: {
    title: 'पानी फोका',
    tagline: 'खस्दै गरेको फोकाभित्रको अक्षर टाइप गरेर त्यो खस्नुअघि फुटाउनुहोस्!',
    easy: 'सजिलो',
    medium: 'मध्यम',
    hard: 'कठिन',
    showKeyboard: 'किबोर्ड देखाउन ट्याप गर्नुहोस्',
    showKeyboardAria: 'किबोर्ड देखाउनुहोस्',
    score: 'स्कोर',
    gameOver: 'खेल सकियो',
    bubblesPopped: 'फुटाइएका फोका:',
    bestScore: 'उच्च स्कोर:',
    playAgain: 'फेरि खेल्नुहोस्',
    quit: 'बाहिर निस्कनुहोस्',
    healthStatus: 'बाँकी मुटु',
    toggleSound: 'आवाज खोल्नुहोस् वा बन्द गर्नुहोस्',
  },
};


// Sound manager using Web Audio API
class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('letterGameMuted') === 'true';
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    // Resume context if suspended (common browser security behavior)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playPop() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    const now = this.ctx.currentTime;
    osc.type = 'sine';
    
    // Playful popping sound: quick sliding sweep upwards
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  playMiss() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Sad falling splat beep
    this.playTone(200, now, 0.15, 'sawtooth');
    this.playTone(100, now + 0.08, 0.2, 'sawtooth');
  }

  playStart() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    this.playTone(523.25, now, 0.1, 'triangle'); // C5
    this.playTone(659.25, now + 0.1, 0.1, 'triangle'); // E5
    this.playTone(783.99, now + 0.2, 0.18, 'triangle'); // G5
  }

  playGameOver() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    this.playTone(392.00, now, 0.15, 'sawtooth'); // G4
    this.playTone(329.63, now + 0.15, 0.15, 'sawtooth'); // E4
    this.playTone(261.63, now + 0.3, 0.35, 'triangle'); // C4
  }

  playTone(freq, time, duration, type = 'sine') {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    
    gain.gain.setValueAtTime(0.15, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    
    osc.start(time);
    osc.stop(time + duration);
  }
}

// Active game bubble class
class Bubble {
  constructor(canvasWidth, char, color) {
    this.radius = 34.8; // Same size for every bubble (midpoint of the old 31.2–38.4 range)
    this.char = char;
    this.color = color; // translucent color
    this.baseX = Math.random() * (canvasWidth - this.radius * 2) + this.radius;
    this.x = this.baseX;
    this.y = -this.radius;
    const isSlow = Game.slowMode;
    // Base speed and variable speeds reduced by 40%
    const baseSpeed = isSlow ? 0.45 : 0.96;
    const varSpeed = isSlow ? 0.15 : 0.24;
    this.speed = Math.random() * varSpeed + baseSpeed; 
    this.wiggleAmplitude = isSlow ? (Math.random() * 4 + 2) : (Math.random() * 12 + 6); // gentler wiggle
    this.wiggleSpeed = isSlow ? (Math.random() * 0.006 + 0.004) : (Math.random() * 0.015 + 0.008);
    this.wigglePhase = Math.random() * Math.PI * 2;
  }

  update(height, dtScale = 1.0) {
    this.y += this.speed * dtScale;
    this.x = this.baseX + Math.sin(this.wigglePhase + this.y * this.wiggleSpeed) * this.wiggleAmplitude;
    return this.y - this.radius > height; // returns true if bubble fell off screen
  }

  draw(ctx) {
    ctx.save();

    // 1. Create a glossy radial gradient for the water bubble body
    const grad = ctx.createRadialGradient(
      this.x - this.radius * 0.3,
      this.y - this.radius * 0.3,
      this.radius * 0.05,
      this.x,
      this.y,
      this.radius
    );
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.15, this.color);
    grad.addColorStop(0.85, this.color.replace(/[\d.]+\)$/, '0.2)')); // fade alpha (colors use 0.55–0.65)
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.25)');

    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // 2. Draw bubble border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // 3. Draw top-left gloss highlights
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 0.78, Math.PI * 1.05, Math.PI * 1.45);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 4. Draw character centered
    ctx.font = `bold ${this.radius * 0.8}px 'BubbleChars', 'Quicksand', sans-serif`; // BubbleChars keeps I/l/1, O/0 distinct
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Draw subtle white text shadow for readability
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeText(this.char, this.x, this.y);
    
    // Draw character fill
    ctx.fillStyle = '#24151C'; // warm ink text color
    ctx.fillText(this.char, this.x, this.y);

    ctx.restore();
  }
}

// Particle splash effect class
class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 4 + 2.5;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed - 1.2; // slight pop upwards bias
    this.radius = Math.random() * 2.5 + 1.5;
    this.color = color;
    this.opacity = 1.0;
    this.gravity = 0.16;
  }

  update(dtScale = 1.0) {
    this.x += this.vx * dtScale;
    this.y += this.vy * dtScale;
    this.vy += this.gravity * dtScale;
    this.opacity -= 0.035 * dtScale;
    return this.opacity <= 0;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.restore();
  }
}

// Slow ambient background bubbles
class AmbientBubble {
  constructor(width, height, isStart = false) {
    this.width = width;
    this.x = Math.random() * width;
    this.y = isStart ? Math.random() * height : height + 50;
    this.radius = Math.random() * 12 + 6;
    this.speed = Math.random() * 0.4 + 0.2;
    this.opacity = Math.random() * 0.12 + 0.03;
    this.wiggleFactor = Math.random() * 0.01;
    this.wiggleAmp = Math.random() * 4 + 2;
  }

  update(dtScale = 1.0) {
    this.y -= this.speed * dtScale;
    this.x += Math.sin(this.y * this.wiggleFactor) * 0.15 * dtScale;
    return this.y < -this.radius;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#52142F';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
}

// Game Controller State
const Game = {
  // DOM Elements
  canvas: null,
  ctx: null,
  hiddenInput: null,
  startScreen: null,
  gameOverScreen: null,
  hud: null,
  currentScoreEl: null,
  healthDisplay: null,
  muteBtn: null,
  modeLettersBtn: null,
  modeNumbersBtn: null,
  modeSymbolsBtn: null,
  retryBtn: null,
  quitBtn: null,
  keyboardBtn: null,

  // Soft keyboard detection (viewport shrinks while the keyboard is open)
  isTouchDevice: false,
  viewportBaseline: 0,
  viewportWidth: 0,
  keyboardRequestedAt: 0,
  keyboardRecheckId: null,

  // Game settings modes (All modes run at same slow speed by default)
  includeNumbers: true,
  includeSymbols: true,
  slowMode: true,

  // States
  state: 'START', // 'START' | 'PLAYING' | 'GAME_OVER'
  score: 0,
  highScore: 0,
  health: 3,
  spawnIntervalId: null,
  
  // Game Pools
  bubbles: [],
  particles: [],
  ambientBubbles: [],

  // Configuration Constants
  // All colors share the same opacity so no bubble looks paler than the rest
  bubbleColors: [
    'rgba(31, 90, 138, 0.55)',  // Brand blue
    'rgba(46, 125, 50, 0.55)',  // Leaf green
    'rgba(156, 43, 78, 0.55)',  // Plum rose
    'rgba(210, 150, 28, 0.6)',  // Warm gold
    'rgba(82, 20, 47, 0.5)',    // Deep plum
    'rgba(185, 90, 35, 0.55)'   // Terracotta
  ],
  
  ALPHABET: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ",
  NUMBERS: "0123456789",
  SYMBOLS: "!@#$%^&*()_+-=[]{}|;:',./<>?",

  audio: null,
  lastFrameTime: 0,

  init() {
    GameI18n.init(STRINGS);
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.hiddenInput = document.getElementById('hiddenKeyboardInput');
    this.startScreen = document.getElementById('startScreen');
    this.gameOverScreen = document.getElementById('gameOverScreen');
    this.hud = document.getElementById('hud');
    this.currentScoreEl = document.getElementById('currentScore');
    this.healthDisplay = document.getElementById('healthDisplay');
    this.muteBtn = document.getElementById('muteBtn');
    this.modeLettersBtn = document.getElementById('modeLettersBtn');
    this.modeNumbersBtn = document.getElementById('modeNumbersBtn');
    this.modeSymbolsBtn = document.getElementById('modeSymbolsBtn');
    this.retryBtn = document.getElementById('retryBtn');
    this.quitBtn = document.getElementById('quitBtn');
    this.keyboardBtn = document.getElementById('keyboardBtn');
    this.isTouchDevice = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

    this.audio = new AudioManager();
    this.updateMuteUI(); // show the saved mute state, not the HTML default

    // Canvas text doesn't trigger web-font loading, so load the bubble font up front
    if (document.fonts && document.fonts.load) {
      document.fonts.load("700 28px 'BubbleChars'").catch(() => {});
    }

    // Resize Canvas and hook listener
    this.resize();
    this.isKeyboardOpen(); // capture the keyboard-closed viewport height
    window.addEventListener('resize', () => {
      this.resize();
      this.updateKeyboardButton();
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => this.updateKeyboardButton());
    }

    // Setup interactive handlers
    this.setupEvents();

    // Load Highscore from LocalStorage if GameBridge is not loaded yet
    const cachedHighScore = localStorage.getItem('letterGameHighScore');
    if (cachedHighScore) {
      this.highScore = parseInt(cachedHighScore) || 0;
    }

    // Load slow mode preference
    const cachedSlowMode = localStorage.getItem('letterGameSlowMode');
    if (cachedSlowMode !== null) {
      this.slowMode = cachedSlowMode === 'true';
    }

    // Populate ambient background bubbles initially
    for (let i = 0; i < 15; i++) {
      this.ambientBubbles.push(new AmbientBubble(this.canvas.width, this.canvas.height, true));
    }

    // Start background animation loop
    this.lastFrameTime = performance.now();
    requestAnimationFrame((timestamp) => this.gameLoop(timestamp));

    // Connect GameBridge
    GameBridge.init(this);
  },

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const oldHeight = this.canvas.height;
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
    // Keep bubbles at the same relative height, otherwise the keyboard opening
    // (which shrinks the canvas) instantly pushes low bubbles "off screen" and
    // costs lives.
    if (oldHeight > 0 && rect.height > 0 && oldHeight !== rect.height) {
      const ratio = rect.height / oldHeight;
      this.bubbles.forEach(b => { b.y *= ratio; });
    }
  },

  viewportHeight() {
    return window.visualViewport ? window.visualViewport.height : window.innerHeight;
  },

  // The WebView shrinks while the soft keyboard is open, so compare the current
  // viewport height against the tallest (keyboard-closed) height seen.
  isKeyboardOpen() {
    const height = this.viewportHeight();
    const width = window.innerWidth;
    if (width !== this.viewportWidth) {
      this.viewportWidth = width;
      // Only start a fresh baseline when the keyboard can't be up; otherwise
      // the keyboard-open height would be taken as "closed".
      if (document.activeElement !== this.hiddenInput) this.viewportBaseline = height;
    }
    if (height > this.viewportBaseline) this.viewportBaseline = height;
    return height < this.viewportBaseline * 0.8;
  },

  // Called as a game starts, before the keyboard has had time to open: the
  // current height is the keyboard-closed height. The width measured at page
  // load can differ from the settled layout, so re-measure here.
  captureViewportBaseline() {
    const height = this.viewportHeight();
    if (window.innerWidth !== this.viewportWidth) {
      this.viewportWidth = window.innerWidth;
      this.viewportBaseline = height;
    } else {
      this.viewportBaseline = Math.max(this.viewportBaseline, height);
    }
  },

  updateKeyboardButton() {
    if (!this.keyboardBtn) return;
    // Stay hidden while a just-requested keyboard is still sliding up
    const opening = performance.now() - this.keyboardRequestedAt < this.KEYBOARD_OPEN_GRACE_MS;
    const show = this.state === 'PLAYING' && this.isTouchDevice && !opening && !this.isKeyboardOpen();
    this.keyboardBtn.classList.toggle('hidden', !show);
  },

  KEYBOARD_OPEN_GRACE_MS: 1000,

  // A dismissed keyboard usually leaves the input focused, so focus() alone is a
  // no-op; blur first so the focus is fresh and the keyboard opens again.
  showKeyboard() {
    const wasOpen = this.isKeyboardOpen();
    if (!wasOpen) {
      this.markKeyboardRequested();
      this.hiddenInput.blur();
    }
    this.hiddenInput.focus();
  },

  // Hide the hint right away instead of waiting for the keyboard to appear, and
  // re-check after the grace period in case the keyboard never opened.
  markKeyboardRequested() {
    this.keyboardRequestedAt = performance.now();
    clearTimeout(this.keyboardRecheckId);
    this.keyboardRecheckId = setTimeout(() => this.updateKeyboardButton(), this.KEYBOARD_OPEN_GRACE_MS + 50);
    this.updateKeyboardButton();
  },

  setupEvents() {
    // Mode selection button triggers (All running at same slow speed)
    if (this.modeLettersBtn) {
      this.modeLettersBtn.addEventListener('click', () => {
        this.includeNumbers = false;
        this.includeSymbols = false;
        this.slowMode = true;
        localStorage.setItem('letterGameSlowMode', 'true');
        this.audio.init();
        this.hiddenInput.focus();
        this.startGame();
      });
    }

    if (this.modeNumbersBtn) {
      this.modeNumbersBtn.addEventListener('click', () => {
        this.includeNumbers = true;
        this.includeSymbols = false;
        this.slowMode = true;
        localStorage.setItem('letterGameSlowMode', 'true');
        this.audio.init();
        this.hiddenInput.focus();
        this.startGame();
      });
    }

    if (this.modeSymbolsBtn) {
      this.modeSymbolsBtn.addEventListener('click', () => {
        this.includeNumbers = true;
        this.includeSymbols = true;
        this.slowMode = true;
        localStorage.setItem('letterGameSlowMode', 'true');
        this.audio.init();
        this.hiddenInput.focus();
        this.startGame();
      });
    }

    this.retryBtn.addEventListener('click', () => {
      this.audio.init();
      this.hiddenInput.focus();
      this.startGame();
    });

    // Mute button handler
    this.muteBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // prevent focusing trigger
      this.audio.muted = !this.audio.muted;
      localStorage.setItem('letterGameMuted', this.audio.muted);
      this.updateMuteUI();
      // Refocus hidden keyboard
      if (this.state === 'PLAYING') {
        this.hiddenInput.focus();
      }
    });

    // Prevent focus loss and keyboard flickering on canvas tap
    const keepFocus = (e) => {
      if (this.state === 'PLAYING') {
        e.preventDefault();
        this.showKeyboard();
      }
    };
    this.canvas.addEventListener('mousedown', keepFocus);
    this.canvas.addEventListener('touchstart', keepFocus, { passive: false });
    this.canvas.addEventListener('click', keepFocus);

    // Show-keyboard hint button; keep the tap from moving focus onto the button
    this.keyboardBtn.addEventListener('pointerdown', (e) => e.preventDefault());
    this.keyboardBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.showKeyboard();
    });

    // Keystroke listeners on hidden input
    this.hiddenInput.addEventListener('input', (e) => {
      if (this.state !== 'PLAYING') return;
      const typed = e.target.value;
      if (typed.length > 0) {
        // Read last character typed (in case of double inputs)
        const char = typed.slice(-1);
        this.hiddenInput.value = ''; // clear input immediately
        this.handleKeystroke(char);
      }
    });

    // Clear and refocus input on blur if playing
    this.hiddenInput.addEventListener('blur', () => {
      if (this.state === 'PLAYING') {
        // Delay slightly to prevent focus loop exceptions
        setTimeout(() => {
          if (this.state === 'PLAYING') this.hiddenInput.focus();
        }, 100);
      }
    });

    // Quit button returns to start screen or closes simulation via bridge
    this.quitBtn.addEventListener('click', () => {
      this.showStartScreen();
    });
  },

  startGame() {
    this.state = 'PLAYING';
    this.paused = false;
    this.score = 0;    this.bubbles = [];
    this.particles = [];
    this.currentScoreEl.textContent = GameI18n.num(0);

    // Toggle screen classes
    this.startScreen.classList.add('hidden');
    this.gameOverScreen.classList.add('hidden');
    this.hud.classList.remove('hidden');
    this.captureViewportBaseline();
    this.markKeyboardRequested(); // the start/retry tap just requested the keyboard

    this.audio.playStart();

    // Initialize health and score display
    this.health = 3;
    this.updateHealthUI();

    // Start Bubble Spawner (20% less dense spawn rate)
    if (this.spawnIntervalId) clearInterval(this.spawnIntervalId);
    const isSlow = this.slowMode;
    const spawnRate = isSlow ? 3125 : 1750; // 20% reduced spawn density (3.125s vs 1.75s)
    this.spawnIntervalId = setInterval(() => {
      this.spawnBubble();
    }, spawnRate);

    // Initial spawn
    this.spawnBubble();
  },

  endGame() {
    this.state = 'GAME_OVER';
    clearInterval(this.spawnIntervalId);

    // Show Game Over UI
    document.getElementById('finalScore').textContent = GameI18n.num(this.score);
    this.gameOverScreen.classList.remove('hidden');
    this.hud.classList.add('hidden');
    this.updateKeyboardButton();
    // Close the keyboard so it doesn't cover the Game Over screen; this also
    // lets Play Again's focus() reopen it.
    this.hiddenInput.blur();

    this.audio.playGameOver();

    // Update High Score local storage
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('letterGameHighScore', this.score);
    }
    document.getElementById('finalHighScore').textContent = GameI18n.num(this.highScore);

    // Send game completion score to Flutter WebView host
    GameBridge.sendGameOver(this.score);
  },

  showStartScreen() {
    this.state = 'START';
    this.paused = false;
    this.startScreen.classList.remove('hidden');
    this.gameOverScreen.classList.add('hidden');
    this.hud.classList.add('hidden');
    this.updateKeyboardButton();
    this.hiddenInput.blur();
    this.bubbles = [];
    this.particles = [];
  },

  updateMuteUI() {
    this.muteBtn.classList.toggle('muted', this.audio.muted);
    this.muteBtn.querySelector('.icon').textContent = this.audio.muted ? '🔇' : '🔊';
  },

  onHighScoreSet(val) {
    this.highScore = val;
  },

  updateHealthUI() {
    if (!this.healthDisplay) return;
    const hearts = this.healthDisplay.querySelectorAll('.heart');
    hearts.forEach((heart, idx) => {
      if (idx < this.health) {
        heart.className = 'heart active';
      } else {
        heart.className = 'heart lost';
      }
    });
  },

  loseLife() {
    // Several bubbles can fall off in the same frame; ignore the ones after game over
    if (this.state !== 'PLAYING') return;
    this.health--;
    this.updateHealthUI();
    this.audio.playMiss();
    
    if (this.health <= 0) {
      this.endGame();
    }
  },

  spawnBubble() {
    // Timers keep firing while the app is backgrounded but the animation loop
    // doesn't, so bubbles would pile up at the top; skip spawns while hidden.
    if (this.state !== 'PLAYING' || document.hidden) return;

    // Create pool of allowed characters based on user selection toggles
    let charPool = this.ALPHABET;
    if (this.includeNumbers) {
      charPool += this.NUMBERS;
    }
    if (this.includeSymbols) {
      charPool += this.SYMBOLS;
    }

    // Filter characters to ensure uniqueness on screen
    const activeChars = this.bubbles.map(b => b.char);
    let availableChars = [...charPool].filter(c => !activeChars.includes(c));

    // Fallback if all letters are currently occupied (extremely unlikely)
    if (availableChars.length === 0) {
      availableChars = [...charPool];
    }

    // Select random character
    const randomChar = availableChars[Math.floor(Math.random() * availableChars.length)];
    // Select random color
    const randomColor = this.bubbleColors[Math.floor(Math.random() * this.bubbleColors.length)];

    // Find non-overlapping spawn position
    let newBubble = null;
    const maxAttempts = 20;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const candidate = new Bubble(this.canvas.width, randomChar, randomColor);
      let overlaps = false;

      for (const existing of this.bubbles) {
        const dx = candidate.baseX - existing.x;
        const dy = candidate.y - existing.y;
        const dist = Math.hypot(dx, dy);
        const minDistance = candidate.radius + existing.radius + 15; // 15px minimum gap

        if (dist < minDistance) {
          overlaps = true;
          break;
        }
      }

      if (!overlaps) {
        newBubble = candidate;
        break;
      }
    }

    // Fallback if no non-overlapping slot found in max attempts
    if (!newBubble) {
      newBubble = new Bubble(this.canvas.width, randomChar, randomColor);
    }

    this.bubbles.push(newBubble);
  },

  handleKeystroke(char) {
    // Look for exact case-sensitive match among the active bubbles
    const matchIdx = this.bubbles.findIndex(b => b.char === char);

    if (matchIdx !== -1) {
      const poppedBubble = this.bubbles[matchIdx];

      // Remove bubble from array
      this.bubbles.splice(matchIdx, 1);

      // Trigger pop SFX
      this.audio.playPop();

      // Trigger score increment
      this.score++;
      this.currentScoreEl.textContent = GameI18n.num(this.score);

      // Spawn Splash Particles
      for (let i = 0; i < 12; i++) {
        this.particles.push(new Particle(poppedBubble.x, poppedBubble.y, poppedBubble.color));
      }
    }
  },

  pauseGame() {
    if (this.state !== 'PLAYING' || this.paused) return;
    this.paused = true;
    clearInterval(this.spawnIntervalId);
  },

  resumeGame() {
    if (!this.paused) return;
    this.paused = false;
    const spawnRate = this.slowMode ? 3125 : 1750; // same rates as startGame
    this.spawnIntervalId = setInterval(() => {
      this.spawnBubble();
    }, spawnRate);
  },

  // Game Loop containing updates and draws
  gameLoop(timestamp) {
    if (this.paused) {
      this.lastFrameTime = timestamp;
      requestAnimationFrame((t) => this.gameLoop(t));
      return;
    }
    if (!this.lastFrameTime) this.lastFrameTime = timestamp;
    let dt = (timestamp - this.lastFrameTime) / 1000;
    this.lastFrameTime = timestamp;
    if (isNaN(dt) || dt > 0.1 || dt <= 0) dt = 1 / 60;
    const dtScale = dt * 60;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. Draw a soft light pastel background
    const bgGrad = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    bgGrad.addColorStop(0, '#F9F5EF'); // warm paper
    bgGrad.addColorStop(1, '#F0E8DD'); // deep paper
    this.ctx.fillStyle = bgGrad;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 2. Draw ambient background floating bubbles
    for (let i = this.ambientBubbles.length - 1; i >= 0; i--) {
      const ambBubble = this.ambientBubbles[i];
      const expired = ambBubble.update(dtScale);
      if (expired) {
        this.ambientBubbles[i] = new AmbientBubble(this.canvas.width, this.canvas.height);
      } else {
        ambBubble.draw(this.ctx);
      }
    }

    // 3. Process active game bubbles (only in PLAYING state)
    if (this.state === 'PLAYING') {
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const bubble = this.bubbles[i];
        const fellOff = bubble.update(this.canvas.height, dtScale);
        if (fellOff) {
          this.bubbles.splice(i, 1);
          this.loseLife();
        } else {
          bubble.draw(this.ctx);
        }
      }
    }

    // 4. Update and draw particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      const expired = p.update(dtScale);
      if (expired) {
        this.particles.splice(i, 1);
      } else {
        p.draw(this.ctx);
      }
    }

    // Repeat loop
    requestAnimationFrame((timestamp) => this.gameLoop(timestamp));
  }
};

// Initialise when DOM is fully loaded
window.addEventListener('DOMContentLoaded', () => {
  Game.init();
});
