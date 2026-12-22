/**
 * GameI18n - Translates this game's text. Self-contained, so the game is
 * localized the same way whether it is bundled in the app, served from a URL,
 * or opened directly in a browser.
 *
 * Language: `?lang=` in the URL, then `window.GAME_LOCALE` (set by the app),
 * then `<html lang>`, else English. Text in the page is marked with
 * `data-i18n="key"` (and `data-i18n-aria="key"` for aria-labels).
 */
const GameI18n = {
  lang: 'en',
  strings: { en: {} },

  /** @param {Object<string, Object<string, string>>} strings per-language text */
  init(strings) {
    this.strings = strings;
    const requested = new URLSearchParams(window.location.search).get('lang') ||
      window.GAME_LOCALE || document.documentElement.lang || 'en';
    this.lang = strings[requested] ? requested : 'en';
    document.documentElement.lang = this.lang;
    this.apply();
  },

  /** Text for `key` in the current language, falling back to English; undefined if neither has it. */
  lookup(key) {
    return (this.strings[this.lang] || {})[key] ?? this.strings.en[key];
  },

  /** Like lookup(), but never empty: falls back to the key itself. */
  t(key) {
    return this.lookup(key) ?? key;
  },

  /** A number written with the current language's digits (१२३ in Nepali). */
  num(value) {
    const text = String(value);
    return this.lang === 'ne' ? text.replace(/[0-9]/g, (d) => '०१२३४५६७८९'[d]) : text;
  },

  /** Fills every marked element under `root` with its translated text; an
   * element with no translation keeps the text already in the page. */
  apply(root = document) {
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const text = this.lookup(el.dataset.i18n);
      if (text !== undefined) el.textContent = text;
    });
    root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const text = this.lookup(el.dataset.i18nAria);
      if (text !== undefined) el.setAttribute('aria-label', text);
    });
  },
};

/**
 * GameBridge - Decouples game logic from external hosting environments (such as Flutter WebView).
 * 
 * This module manages state synchronisation, debug cheating tools, and game-over callbacks.
 * It is design-independent and can be dropped into other HTML5 game projects.
 */
class GameBridge {
  /**
   * Initializes the bridge and binds helper functions globally under the window object.
   * @param {Object} gameInstance An object representing the running game.
   * Required properties/methods on gameInstance:
   *  - state {string} ('START' | 'PLAYING' | 'GAME_OVER')
   *  - score {number}
   *  - highScore {number}
   *  - health {number}
   *  - updateHighScoreUI() {function}
   *  - updateHealthUI() {function}
   *  - endGame() {function}
   *  - onHighScoreSet(val) {function} [optional]
   */
  static init(gameInstance) {
    this.game = gameInstance;

    // Attach functions globally so Flutter or dev console can call them
    window.setHighScore = (value) => this.setHighScore(value);
    window.handleBackPress = () => this.handleBack();
    window.isGamePlaying = () => !!this.game && this.game.state === 'PLAYING';
    window.pauseGame = () => this.game && this.game.pauseGame();
    window.resumeGame = () => this.game && this.game.resumeGame();
    window.getGameStatus = () => this.getGameStatus();
    window.setGameScore = (value) => this.setGameScore(value);
    window.setGameHealth = (value) => this.setGameHealth(value);

    console.log(
      `%cGame Bridge Connected!%c\nExternal controls loaded for this game:\n  • %csetHighScore(val)%c\n  • %cgetGameStatus()%c\n  • %csetGameScore(val)%c\n  • %csetGameHealth(val)%c`,
      "color: #ff9d76; font-weight: bold; font-size: 14px;",
      "color: inherit; font-size: 12px;",
      "color: #fec260; font-weight: bold;", "color: inherit;",
      "color: #fec260; font-weight: bold;", "color: inherit;",
      "color: #fec260; font-weight: bold;", "color: inherit;",
      "color: #fec260; font-weight: bold;", "color: inherit;"
    );
  }

  /**
   * Hardware/app-bar back from Flutter. Steps back to the start screen when
   * the game is anywhere else and returns true; returns false on the start
   * screen so the host shows its exit confirmation.
   */
  static handleBack() {
    const g = this.game;
    if (g && g.state !== 'START') {
      g.showStartScreen();
      return true;
    }
    return false;
  }

  /**
   * Sends the final game score to Flutter when the game is completed.
   * @param {number} finalScore 
   */
  static sendGameOver(finalScore) {
    if (window.EggCatchChannel && typeof window.EggCatchChannel.postMessage === 'function') {
      window.EggCatchChannel.postMessage(finalScore.toString());
      console.log(`[GameBridge] Score posted to Flutter: ${finalScore}`);
    } else {
      console.log(`[GameBridge] Game Over score: ${finalScore} (Flutter channel inactive)`);
    }
  }

  /**
   * Tells Flutter WebView to close the game simulation.
   */
  static sendQuit() {
    if (window.EggCatchChannel && typeof window.EggCatchChannel.postMessage === 'function') {
      window.EggCatchChannel.postMessage('quit');
      console.log("[GameBridge] Quit request posted to Flutter");
    } else {
      console.log("[GameBridge] Quit request (Flutter channel inactive)");
    }
  }

  /**
   * Updates the game high score based on Flutter initialization.
   */
  static setHighScore(value) {
    if (!this.game) return;
    const val = parseInt(value);
    if (isNaN(val) || val < 0) return;

    this.game.highScore = val;

    if (typeof this.game.onHighScoreSet === 'function') {
      this.game.onHighScoreSet(val);
    } else {
      localStorage.setItem('eggCatchHighScore', val);
      if (this.game.updateHighScoreUI) this.game.updateHighScoreUI();
    }
    console.log(`[GameBridge] High score synced: ${val}`);
  }

  /**
   * Retrieves summary object of current state.
   */
  static getGameStatus() {
    if (!this.game) return null;
    const status = {
      "Game State": this.game.state,
      "Current Score": this.game.score,
      "High Score": this.game.highScore,
      "Health Left": this.game.health,
      "Is Muted": this.game.sounds ? this.game.sounds.muted : false
    };
    console.table(status);
    return status;
  }

  /**
   * Updates the score on the current active game.
   */
  static setGameScore(value) {
    if (!this.game) return;
    const val = parseInt(value);
    if (isNaN(val) || val < 0) return;

    this.game.score = val;
    if (this.game.currentScoreEl) {
      this.game.currentScoreEl.textContent = GameI18n.num(val);
    }
    console.log(`[GameBridge] Current score set to: ${val}`);
  }

  /**
   * Updates the health on the current active game.
   */
  static setGameHealth(value) {
    if (!this.game) return;
    const val = parseInt(value);
    if (isNaN(val) || val < 0 || val > 3) return;

    this.game.health = val;
    if (this.game.updateHealthUI) {
      this.game.updateHealthUI();
    }
    console.log(`[GameBridge] Health set to: ${val}`);

    if (val === 0 && typeof this.game.endGame === 'function') {
      this.game.endGame();
    }
  }
}
