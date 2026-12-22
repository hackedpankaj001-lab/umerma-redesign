/* ============================================================
   UMERMA — senior-first demo interactions
   ============================================================ */

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const phone = $("#phone");
  const tabbar = $("#tabbar");
  const gameOverlay = $("#gameOverlay");
  const gameFrame = $("#gameFrame");
  const gameTitle = $("#gameTitle");
  const gameBarArt = $("#gameBarArt");
  const toastEl = $("#toast");

  let currentScreen = null;
  let currentGame = null;
  let historyStack = [];
  let toastTimer = null;

  /* ------------------------------------------------------------
     Data
     ------------------------------------------------------------ */

  const SCREENS = [
    { id: "splash", label: "Splash" },
    { id: "login", label: "Login" },
    { id: "home", label: "Home" },
    { id: "wallet", label: "Digital Wallet" },
    { id: "qr", label: "QR Payments" },
    { id: "calls", label: "Phone Calls" },
    { id: "lessons", label: "Lessons" },
    { id: "games", label: "Games" },
    { id: "settings", label: "Settings" },
  ];

  const LESSONS = [
    {
      id: "power",
      title: "Turning your phone on and off",
      cat: "phone",
      catLabel: "Phone basics",
      icon: "i-power",
      tint: "tint-plum",
      minutes: 3,
      progress: 4,
      intro: "The power button wakes your phone and turns the screen off when you are finished.",
      steps: [
        "Find the power button on the right side of your phone.",
        "Press and hold the button for about 3 seconds.",
        "Wait until the screen lights up, then lift your finger.",
        "To turn the phone off, hold the same button and tap Power off.",
      ],
    },
    {
      id: "home",
      title: "Getting around the home screen",
      cat: "phone",
      catLabel: "Phone basics",
      icon: "i-home",
      tint: "tint-blue",
      minutes: 4,
      progress: 4,
      intro: "The home screen is the first place you see after unlocking your phone.",
      steps: [
        "Press the power button once to wake the screen.",
        "Swipe up from the bottom to open the home screen.",
        "The home screen shows your apps as small pictures, called icons.",
        "Tap an icon once to open the app.",
      ],
    },
    {
      id: "touch",
      title: "Using the touch screen",
      cat: "phone",
      catLabel: "Phone basics",
      icon: "i-send",
      tint: "tint-gold",
      minutes: 4,
      progress: 4,
      intro: "Almost everything on a phone is done with three simple moves.",
      steps: [
        "Tap: touch the screen once, gently, with one finger.",
        "Swipe: touch the screen and slide your finger up, down or across.",
        "Long press: keep your finger still on an item for 2 seconds.",
        "If something goes wrong, press the back button to return.",
      ],
    },
    {
      id: "call",
      title: "Making a phone call",
      cat: "phone",
      catLabel: "Phone basics",
      icon: "i-phone",
      tint: "tint-leaf",
      minutes: 4,
      progress: 2,
      intro: "Calling is one of the most useful things your phone can do.",
      steps: [
        "Tap the Phone icon on the home screen.",
        "Use the keypad to type the 10-digit number.",
        "Tap the green Call button.",
        "When the call ends, tap the red End button.",
      ],
    },
    {
      id: "message",
      title: "Sending a message",
      cat: "apps",
      catLabel: "Apps",
      icon: "i-message",
      tint: "tint-blue",
      minutes: 5,
      progress: 0,
      intro: "Messages are short notes you send to a phone number.",
      steps: [
        "Tap the Messages icon on the home screen.",
        "Tap the symbol to start a new message.",
        "Type the phone number, then type your message.",
        "Tap Send. Your message will appear in the conversation.",
      ],
    },
    {
      id: "payments",
      title: "Safe digital payments",
      cat: "money",
      catLabel: "Money",
      icon: "i-wallet",
      tint: "tint-gold",
      minutes: 5,
      progress: 0,
      intro: "Digital payments are safe when you take a moment to check.",
      steps: [
        "Always check the name of the person or shop before you pay.",
        "Check the amount carefully, including the zeros.",
        "Never share your PIN or OTP with anyone, even if they say they are from a bank.",
        "If anything feels wrong, stop and ask a family member.",
      ],
    },
    {
      id: "scams",
      title: "Spotting scam calls and messages",
      cat: "safety",
      catLabel: "Safety",
      icon: "i-shield",
      tint: "tint-plum",
      minutes: 5,
      progress: 0,
      intro: "Scammers sound friendly and urgent. These steps keep you safe.",
      steps: [
        "If an unknown number asks for money or an OTP, say no.",
        "Do not tap links in a message you did not expect.",
        "Scammers often say you must act quickly. Slow down.",
        "Hang up and tell a family member or call your bank.",
      ],
    },
    {
      id: "qr",
      title: "Using the camera and QR codes",
      cat: "money",
      catLabel: "Money",
      icon: "i-camera",
      tint: "tint-leaf",
      minutes: 4,
      progress: 0,
      intro: "A QR code is a square picture that carries a payment address.",
      steps: [
        "Tap the Camera icon on the home screen.",
        "Point the camera at the QR code. Hold the phone steady.",
        "Check the name shown on the screen. Is it who you expected?",
        "Type the amount, then confirm the payment.",
      ],
    },
  ];

  const GAME_ART = {
    "Anda-Fry": `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="3" y="3" width="90" height="90" rx="26" fill="#FBEFD9" stroke="#EBD3AE" stroke-width="3"/>
      <path d="M33 8v6M47 5v7M61 9v6" stroke="#D9A441" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="46" cy="31" rx="12.5" ry="15" fill="#FFFFFF" stroke="#E7D6C0" stroke-width="2"/>
      <circle cx="46" cy="32" r="6" fill="#F2B33D"/>
      <circle cx="44" cy="30" r="1.8" fill="#FFD97A"/>
      <rect x="62" y="60" width="27" height="8" rx="4" transform="rotate(-22 62 64)" fill="#52142F"/>
      <circle cx="45" cy="63" r="19" fill="#3B0E22"/>
      <circle cx="45" cy="63" r="14.5" fill="#52142F"/>
      <path d="M32 59a14.5 14.5 0 0 1 24-6" fill="none" stroke="#8A3B5C" stroke-width="2" stroke-linecap="round" opacity=".7"/>
      <circle cx="63" cy="59.5" r="2" fill="#F2B33D"/>
    </svg>`,
    "Chara-Udi": `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="3" y="3" width="90" height="90" rx="26" fill="#E6EFF7" stroke="#C4D8EA" stroke-width="3"/>
      <path d="M24 47 L9 38 L15 50 L9 61 Z" fill="#1F5B23"/>
      <ellipse cx="39" cy="50" rx="19" ry="16" fill="#2E7D32"/>
      <path d="M28 47 Q38 34 51 45 Q40 56 28 47 Z" fill="#1F5B23"/>
      <ellipse cx="42" cy="57" rx="11" ry="7" fill="#5FB03F"/>
      <circle cx="55" cy="39" r="12" fill="#2E7D32"/>
      <circle cx="60" cy="36" r="4.4" fill="#FFFFFF"/>
      <circle cx="61.4" cy="36.4" r="2.2" fill="#24151C"/>
      <path d="M66 35.5 L81 39.5 L66 43.5 Z" fill="#F2B33D"/>
      <path d="M66 40 L75 40.8" stroke="#B97B14" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M68 53 C73 48 79 51 76 57 C73 62 79 65 83 62" fill="none" stroke="#9C2B4E" stroke-width="6" stroke-linecap="round"/>
    </svg>`,
    "K-Ho-Tyo": `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="3" y="3" width="90" height="90" rx="26" fill="#F4E8EE" stroke="#E1C9D5" stroke-width="3"/>
      <rect x="13" y="23" width="32" height="37" rx="8" fill="#E6EFF7" stroke="#52142F" stroke-width="3"/>
      <circle cx="25" cy="35" r="4.5" fill="#F2B33D"/>
      <path d="M17 56 L26 42 L32 50 L36.5 45 L42 52 L42 56 Z" fill="#2E7D32"/>
      <rect x="51" y="27" width="32" height="37" rx="8" fill="#FFFFFF" stroke="#52142F" stroke-width="3"/>
      <rect x="59" y="39" width="17" height="5" rx="2.5" fill="#52142F"/>
      <rect x="59" y="49" width="11" height="5" rx="2.5" fill="#B08A9C"/>
      <circle cx="48" cy="68" r="10.5" fill="#2E7D32" stroke="#F4E8EE" stroke-width="3"/>
      <path d="M43 68.2 L46.4 71.6 L53.2 64.2" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    "Kira": `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="3" y="3" width="90" height="90" rx="26" fill="#E6F2E4" stroke="#C7DEC1" stroke-width="3"/>
      <circle cx="48" cy="50" r="33" fill="none" stroke="#B08A9C" stroke-width="2.2" stroke-dasharray="2 7" stroke-linecap="round" opacity=".8"/>
      <path d="M40 21 Q34 11 26 12" fill="none" stroke="#52142F" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M52 21 Q58 11 66 12" fill="none" stroke="#52142F" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="25" cy="12" r="3.2" fill="#F2B33D"/>
      <circle cx="67" cy="12" r="3.2" fill="#F2B33D"/>
      <path d="M29 46 L20 42 M28 55 L18 55 M29 64 L20 68" stroke="#52142F" stroke-width="3" stroke-linecap="round"/>
      <path d="M63 46 L72 42 M64 55 L74 55 M63 64 L72 68" stroke="#52142F" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="46" cy="55" rx="20" ry="21" fill="#2E7D32"/>
      <path d="M46 43 V76" stroke="#1F5B23" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="36" cy="50" r="4" fill="#F2B33D"/>
      <circle cx="56" cy="50" r="4" fill="#F2B33D"/>
      <circle cx="36" cy="63" r="4" fill="#F2B33D"/>
      <circle cx="56" cy="63" r="4" fill="#F2B33D"/>
      <circle cx="46" cy="30" r="11.5" fill="#52142F"/>
      <circle cx="41.5" cy="29" r="3.8" fill="#FFFFFF"/>
      <circle cx="50.5" cy="29" r="3.8" fill="#FFFFFF"/>
      <circle cx="42.6" cy="29.4" r="1.9" fill="#24151C"/>
      <circle cx="51.6" cy="29.4" r="1.9" fill="#24151C"/>
    </svg>`,
    "Pani-Phoka": `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="3" y="3" width="90" height="90" rx="26" fill="#E6EFF7" stroke="#C4D8EA" stroke-width="3"/>
      <circle cx="15" cy="19" r="3" fill="#F2B33D"/>
      <circle cx="84" cy="60" r="3" fill="#F2B33D"/>
      <circle cx="14" cy="74" r="2.4" fill="#9C2B4E"/>
      <circle cx="38" cy="44" r="20" fill="#FFFFFF" stroke="#1F5A8A" stroke-width="3"/>
      <path d="M24.4 37.7 A15 15 0 0 1 32.9 29.9" fill="none" stroke="#9CC3E2" stroke-width="2.6" stroke-linecap="round"/>
      <text x="38" y="51" text-anchor="middle" font-family="'Atkinson Hyperlegible','Segoe UI',sans-serif" font-weight="700" font-size="23" fill="#1F5A8A">A</text>
      <circle cx="71" cy="34" r="12" fill="#FFFFFF" stroke="#52142F" stroke-width="3"/>
      <path d="M63.3 30.6 A9 9 0 0 1 68.3 26" fill="none" stroke="#B08A9C" stroke-width="2" stroke-linecap="round"/>
      <text x="71" y="39.5" text-anchor="middle" font-family="'Atkinson Hyperlegible','Segoe UI',sans-serif" font-weight="700" font-size="14" fill="#52142F">5</text>
      <circle cx="70" cy="68" r="13" fill="#FFFFFF" stroke="#2E7D32" stroke-width="3"/>
      <path d="M62.2 64.8 A10 10 0 0 1 67.7 59.8" fill="none" stroke="#A9CDA4" stroke-width="2" stroke-linecap="round"/>
      <text x="70" y="73.5" text-anchor="middle" font-family="'Atkinson Hyperlegible','Segoe UI',sans-serif" font-weight="700" font-size="15" fill="#2E7D32">#</text>
    </svg>`,
  };

  const GAMES = [
    { id: "Anda-Fry", title: "Anda Fry", sub: "Catch falling eggs with a frying pan", art: GAME_ART["Anda-Fry"] },
    { id: "Chara-Udi", title: "Chara Udi", sub: "Help the bird catch worms and dodge clouds", art: GAME_ART["Chara-Udi"] },
    { id: "K-Ho-Tyo", title: "K ho tyo?", sub: "Match each picture with its name", art: GAME_ART["K-Ho-Tyo"] },
    { id: "Kira", title: "Kira", sub: "Tap the bugs before they get away", art: GAME_ART["Kira"] },
    { id: "Pani-Phoka", title: "Pani Phoka", sub: "Type the letters to pop falling bubbles", art: GAME_ART["Pani-Phoka"] },
  ];

  /* ------------------------------------------------------------
     Toast
     ------------------------------------------------------------ */

  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* ------------------------------------------------------------
     Navigation
     ------------------------------------------------------------ */

  function go(id, opts = {}) {
    const target = document.getElementById("screen-" + id);
    if (!target) return;

    if (opts.push !== false && currentScreen && currentScreen !== id) {
      historyStack.push(currentScreen);
    }
    if (currentGame) closeGame();

    $$(".screen.active").forEach((s) => s.classList.remove("active"));
    target.classList.add("active");
    currentScreen = id;

    phone.classList.toggle("is-splash", id === "splash");
    phone.dataset.screen = id;

    const showTabs = target.dataset.tabbar === "on";
    tabbar.classList.toggle("hidden", !showTabs);
    $$(".tab").forEach((tab) => {
      if (tab.dataset.tabGo === id) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    });

    const scroller = $(".scroll", target);
    if (scroller) scroller.scrollTop = 0;

    updateRail();
    toastEl.classList.remove("show");
  }

  function updateRail() {
    $$(".rail-item").forEach((el) => el.classList.remove("active"));
    if (currentGame) return;
    const match = document.querySelector(`.rail-item[data-rail-screen="${currentScreen}"]`);
    if (match) match.classList.add("active");
  }

  function buildRail() {
    const screensEl = $("#railScreens");
    const gamesEl = $("#railGames");
    if (!screensEl || !gamesEl) return;

    SCREENS.forEach((s, i) => {
      const btn = document.createElement("button");
      btn.className = "rail-item";
      btn.type = "button";
      btn.dataset.railScreen = s.id;
      btn.innerHTML = `<span class="rail-num">${String(i + 1).padStart(2, "0")}</span>${s.label}`;
      btn.addEventListener("click", () => {
        if (s.id === "lessons") openLessonsRoot();
        else go(s.id);
      });
      screensEl.appendChild(btn);
    });

    GAMES.forEach((g) => {
      const btn = document.createElement("button");
      btn.className = "rail-item";
      btn.type = "button";
      btn.innerHTML = `<span class="rail-art" aria-hidden="true">${g.art}</span>${g.title}`;
      btn.addEventListener("click", () => openGame(g.id));
      gamesEl.appendChild(btn);
    });
  }

  /* ------------------------------------------------------------
     Lessons
     ------------------------------------------------------------ */

  const lessonById = (id) => LESSONS.find((l) => l.id === id);
  let activeFilter = "all";
  let searchTerm = "";
  let currentLessonId = null;

  function openLessonsRoot() {
    renderLessons();
    go("lessons");
  }

  function progressSummary() {
    const done = LESSONS.filter((l) => l.progress >= l.steps.length).length;
    const total = LESSONS.length;
    const pct = Math.round((done / total) * 1000) / 10;
    $("#lessonPct").textContent = `${done} of ${total} done`;
    $("#lessonBar").style.width = pct + "%";
  }

  function renderLessons() {
    const list = $("#lessonList");
    if (!list) return;
    const term = searchTerm.trim().toLowerCase();

    const visible = LESSONS.filter((l) => {
      const matchesFilter = activeFilter === "all" || l.cat === activeFilter;
      const haystack = `${l.title} ${l.catLabel}`.toLowerCase();
      return matchesFilter && (!term || haystack.includes(term));
    });

    list.innerHTML = "";
    if (!visible.length) {
      const empty = document.createElement("div");
      empty.className = "card";
      empty.style.padding = "22px";
      empty.style.textAlign = "center";
      empty.innerHTML = '<p class="body">No lessons match your search.</p><p class="small" style="margin-top:6px;">Try a different word or choose &ldquo;All&rdquo;.</p>';
      list.appendChild(empty);
    }

    visible.forEach((l) => {
      const done = l.progress >= l.steps.length;
      let chip;
      if (done) chip = '<span class="chip chip-leaf"><svg class="ic"><use href="#i-check"/></svg>Done</span>';
      else if (l.progress > 0) chip = `<span class="chip chip-gold">${l.progress} of ${l.steps.length}</span>`;
      else chip = '<span class="chip chip-blue">New</span>';

      const row = document.createElement("button");
      row.type = "button";
      row.className = "lesson-card";
      row.dataset.lesson = l.id;
      row.innerHTML = `
        <span class="l-ic ${l.tint}"><svg class="ic"><use href="#${l.icon}"/></svg></span>
        <span class="l-main">
          <span class="l-title">${l.title}</span>
          <span class="l-metarow">${chip}<span class="l-meta">${l.steps.length} steps &middot; ${l.minutes} min</span></span>
        </span>
        <svg class="ic chev"><use href="#i-chev"/></svg>
      `;
      row.addEventListener("click", () => openLesson(l.id));
      list.appendChild(row);
    });

    progressSummary();
  }

  function openLesson(id) {
    const lesson = lessonById(id);
    if (!lesson) return;
    currentLessonId = id;
    renderLessonDetail();
    go("lesson");
  }

  function renderLessonDetail() {
    const l = lessonById(currentLessonId);
    if (!l) return;
    const done = l.progress >= l.steps.length;

    $("#lessonDetailTitle").textContent = l.title;
    $("#lessonDetailCat").textContent = l.catLabel;
    $("#lessonDetailTime").textContent = `${l.steps.length} steps · about ${l.minutes} minutes`;
    $("#lessonDetailIntro").textContent = l.intro;

    const stepsEl = $("#lessonSteps");
    stepsEl.innerHTML = "";
    l.steps.forEach((text, i) => {
      const step = document.createElement("div");
      let state = "upcoming";
      if (i < l.progress) state = "done";
      else if (i === l.progress && !done) state = "current";
      step.className = `lesson-step ${state}`;
      step.innerHTML = `
        <span class="n">${state === "done" ? '<svg class="ic"><use href="#i-check"/></svg>' : i + 1}</span>
        <p class="txt">${text}</p>
      `;
      stepsEl.appendChild(step);
    });

    const nextBtn = $("#lessonNextBtn");
    if (done) {
      nextBtn.textContent = "Lesson complete — back to lessons";
      nextBtn.dataset.mode = "back";
    } else {
      nextBtn.textContent = "I have done this — next";
      nextBtn.dataset.mode = "next";
    }
  }

  function advanceLesson() {
    const l = lessonById(currentLessonId);
    if (!l) return;
    if (l.progress >= l.steps.length) {
      renderLessons();
      go("lessons");
      return;
    }
    l.progress += 1;
    if (l.progress >= l.steps.length) {
      l.progress = l.steps.length;
      renderLessons();
      renderLessonDetail();
      toast("Lesson complete — well done!");
    } else {
      renderLessons();
      renderLessonDetail();
    }
  }

  /* ------------------------------------------------------------
     Games
     ------------------------------------------------------------ */

  function renderGames() {
    const list = $("#gameList");
    if (!list) return;
    list.innerHTML = "";
    GAMES.forEach((g) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "game-row";
      row.dataset.game = g.id;
      row.innerHTML = `
        <span class="game-art" aria-hidden="true">${g.art}</span>
        <span class="g-main">
          <span class="g-title" style="display:block;">${g.title}</span>
          <span class="g-sub" style="display:block;">${g.sub}</span>
        </span>
        <span class="g-play" aria-hidden="true"><svg class="ic"><use href="#i-play"/></svg></span>
      `;
      row.addEventListener("click", () => openGame(g.id));
      list.appendChild(row);
    });
  }

  function openGame(id) {
    const game = GAMES.find((g) => g.id === id);
    if (!game) return;

    if (currentScreen !== "games") go("games", { push: false });
    currentGame = id;
    gameTitle.textContent = game.title;
    if (gameBarArt) gameBarArt.innerHTML = game.art;
    gameFrame.src = `games/${game.id}/index.html?lang=en`;
    gameOverlay.classList.add("open");
    updateRail();
  }

  function closeGame() {
    if (!currentGame) return;
    currentGame = null;
    gameOverlay.classList.remove("open");
    gameFrame.src = "about:blank";
    updateRail();
  }

  /* ------------------------------------------------------------
     Calls
     ------------------------------------------------------------ */

  let dialValue = "";

  function renderDial() {
    const el = $("#dialNumber");
    if (!el) return;
    if (dialValue) {
      el.textContent = dialValue;
      el.classList.remove("placeholder");
    } else {
      el.textContent = "Enter a number";
      el.classList.add("placeholder");
    }
  }

  /* ------------------------------------------------------------
     QR
     ------------------------------------------------------------ */

  let payeeOriginal = "";
  let currentPayeeName = "Sita General Store";
  let currentPayeeAmount = "NPR 250";
  let currentPayeeInitials = "SG";
  let currentPayeeTint = "tint-blue";

  function setQrTab(tab) {
    const isScan = tab === "scan";
    $("#qrScan").hidden = !isScan;
    $("#qrMine").hidden = isScan;
    $("#qrTabScan").setAttribute("aria-selected", String(isScan));
    $("#qrTabMine").setAttribute("aria-selected", String(!isScan));
  }

  function showScanPayee(dataStr) {
    const [name, initials, amount, tint] = dataStr.split("|");
    currentPayeeName = name;
    currentPayeeAmount = amount;
    currentPayeeInitials = initials || "U";
    currentPayeeTint = tint || "tint-blue";
    setQrTab("scan");
    const card = $("#payeeCard");
    card.innerHTML = payeeOriginal;
    const avatar = $("#payeeAvatar");
    avatar.className = `payee-avatar ${tint}`;
    avatar.textContent = initials;
    $("#payeeName").textContent = name;
    $("#payeeAmount").textContent = amount;
    $("#scanResult").hidden = false;
    const scroller = $("#screen-qr .scroll");
    setTimeout(() => {
      $("#scanResult").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 30);
    if (scroller) scroller.style.scrollBehavior = "smooth";
  }

  /* ------------------------------------------------------------
     Wallet
     ------------------------------------------------------------ */

  const walletBalanceEl = $("#walletBalance");
  const homeWalletBalanceEl = $("#homeWalletBalance");
  const walletEye = $("#walletEye");
  const walletEyeIcon = $("#walletEyeIcon");
  const sheetLayer = $("#sheetLayer");
  const walletSheet = $("#walletSheet");
  const sheetTitle = $("#sheetTitle");
  const sheetBody = $("#sheetBody");
  const txnList = $("#walletTxnList");

  let balance = 5000;
  let balanceHidden = false;
  let sheetLastFocus = null;
  let sheetCloseTimer = null;
  let sheetFlow = null;

  const TXNS = [
    { name: "Sita General Store", sub: "Paid · Yesterday", amount: -250, initial: "SG", tint: "tint-blue", days: 1 },
    { name: "Ram Bahadur", sub: "Sent · 2 days ago", amount: -500, initial: "RB", tint: "tint-leaf", days: 2 },
    { name: "Loaded from bank", sub: "Added · Last week", amount: 2000, icon: "i-arrow-in", tint: "tint-plum", days: 6 },
    { name: "Nepal Electricity", sub: "Bill paid · Last week", amount: -1200, initial: "NE", tint: "tint-gold", days: 8 },
  ];

  const CONTACTS = [
    { name: "Ram Bahadur", sub: "9812345678", initial: "RB", tint: "tint-leaf" },
    { name: "Sita General Store", sub: "9807654321", initial: "SG", tint: "tint-blue" },
    { name: "Maya Didi", sub: "9841122334", initial: "MD", tint: "tint-gold" },
  ];

  const NETWORKS = [
    { name: "Nepal Telecom", sub: "NTC · Prepaid or postpaid", short: "NTC", initial: "N", tint: "tint-blue" },
    { name: "Ncell", sub: "Prepaid or postpaid", short: "Ncell", initial: "N", tint: "tint-plum" },
    { name: "Smart Cell", sub: "Prepaid", short: "Smart Cell", initial: "S", tint: "tint-gold" },
  ];

  const BILLERS = [
    { name: "Nepal Electricity", sub: "Electricity bill", short: "Electricity", initial: "NE", tint: "tint-gold" },
    { name: "Khanepani Water", sub: "Water bill", short: "Water", initial: "KW", tint: "tint-blue" },
    { name: "WorldLink Internet", sub: "Internet bill", short: "Internet", initial: "WI", tint: "tint-leaf" },
  ];

  const BANKS = [
    { name: "Nabil Bank", sub: "Practice link only", initial: "NB", tint: "tint-plum" },
    { name: "Nepal Investment Mega Bank", sub: "Practice link only", initial: "NI", tint: "tint-gold" },
    { name: "Rastriya Banijya Bank", sub: "Practice link only", initial: "RB", tint: "tint-leaf" },
  ];

  const FLOW_DEFS = {
    load: {
      title: "Load money",
      amounts: [500, 1000, 2000],
      amountLabel: "Choose amount",
      btn: "btn-success",
      confirmLabel: (f) => `Load ${formatNPR(f.amount)}`,
      successTitle: "Money loaded",
    },
    send: {
      title: "Send money",
      selectLabel: "Send to",
      options: CONTACTS,
      amounts: [100, 250, 500],
      amountLabel: "Choose amount",
      btn: "btn-success",
      confirmLabel: (f) => `Send ${formatNPR(f.amount)}`,
      txnVerb: "Sent",
      successTitle: "Money sent",
      successText: (f, o) => `${formatNPR(f.amount)} was sent to ${o.name}.`,
      toast: (f, o) => `Sent ${formatNPR(f.amount)} to ${o.name} (practice).`,
    },
    topup: {
      title: "Mobile topup",
      selectLabel: "Network",
      options: NETWORKS,
      amounts: [50, 100, 200],
      amountLabel: "Choose amount",
      btn: "btn-success",
      confirmLabel: (f) => `Topup ${formatNPR(f.amount)}`,
      txnVerb: "Topup",
      successTitle: "Topup done",
      successText: (f, o) => `${formatNPR(f.amount)} topup added to ${o.name}.`,
      toast: (f, o) => `Topup ${formatNPR(f.amount)} on ${o.name} (practice).`,
    },
    bill: {
      title: "Pay a bill",
      selectLabel: "Bill",
      options: BILLERS,
      amounts: [500, 1000, 1200],
      amountLabel: "Choose amount",
      btn: "btn-success",
      confirmLabel: (f) => `Pay ${formatNPR(f.amount)}`,
      txnVerb: "Bill paid",
      successTitle: "Bill paid",
      successText: (f, o) => `${formatNPR(f.amount)} was paid to ${o.name}.`,
      toast: (f, o) => `Paid ${formatNPR(f.amount)} to ${o.name} (practice).`,
    },
    bank: {
      title: "Bank transfer",
      lead: "For practice only. No real bank account is connected.",
      selectLabel: "Choose a bank",
      options: BANKS,
      btn: "btn-primary",
      confirmLabel: () => "Link bank account (practice)",
    },
  };

  function formatNPR(n) {
    return "NPR " + Math.round(n).toLocaleString("en-IN");
  }

  function renderBalance() {
    if (walletBalanceEl) {
      walletBalanceEl.textContent = balanceHidden ? "NPR ••••••" : formatNPR(balance);
    }
    if (homeWalletBalanceEl) homeWalletBalanceEl.textContent = formatNPR(balance);
  }

  function txnRowHTML(t, opts = {}) {
    const sign = t.amount > 0 ? "+ " : "− ";
    const av = t.icon
      ? `<span class="txn-av ${t.tint}"><svg class="ic"><use href="#${t.icon}"/></svg></span>`
      : `<span class="txn-av ${t.tint}">${t.initial}</span>`;
    const runBal = opts.balanceAfter != null
      ? `<span class="txn-bal">Balance ${formatNPR(opts.balanceAfter)}</span>`
      : "";
    return `<div class="txn-row">
      ${av}
      <span class="txn-main"><span class="txn-name">${t.name}</span><span class="txn-sub">${t.sub}</span>${runBal}</span>
      <span class="txn-amt${t.amount > 0 ? " in" : ""}">${sign}${formatNPR(Math.abs(t.amount))}</span>
    </div>`;
  }

  function syncTaskProgress() {
    const rows = $$("#walletTasks [data-task]");
    const done = rows.filter((r) => r.classList.contains("done")).length;
    const chip = $("#walletTaskProgress");
    if (chip) chip.textContent = done === rows.length ? "All done" : `${done} of ${rows.length} done`;
  }

  function renderTxns() {
    if (!txnList) return;
    txnList.innerHTML = TXNS.slice(0, 4).map(txnRowHTML).join("");
  }

  function addTxn(t) {
    TXNS.unshift({ days: 0, ...t });
    renderTxns();
  }

  function setBalanceHidden(hidden) {
    balanceHidden = hidden;
    walletEye.setAttribute("aria-pressed", String(hidden));
    walletEye.setAttribute("aria-label", hidden ? "Show balance" : "Hide balance");
    walletEyeIcon.setAttribute("href", hidden ? "#i-eye-off" : "#i-eye");
    renderBalance();
  }

  function openSheet(title, html, flow) {
    clearTimeout(sheetCloseTimer);
    sheetFlow = flow || null;
    sheetTitle.textContent = title;
    sheetBody.innerHTML = html;
    if (sheetLayer.hidden) sheetLastFocus = document.activeElement;
    sheetLayer.hidden = false;
    phone.classList.add("sheet-open");
    void sheetLayer.offsetWidth;
    sheetLayer.classList.add("open");
    walletSheet.focus({ preventScroll: true });
  }

  function closeSheet() {
    if (sheetLayer.hidden) return;
    sheetLayer.classList.remove("open");
    sheetFlow = null;
    clearTimeout(sheetCloseTimer);
    sheetCloseTimer = setTimeout(() => {
      sheetLayer.hidden = true;
      phone.classList.remove("sheet-open");
      if (sheetLastFocus && typeof sheetLastFocus.focus === "function") {
        sheetLastFocus.focus({ preventScroll: true });
      }
      sheetLastFocus = null;
    }, 240);
  }

  function optionRowsHTML(options, selected) {
    return options.map((o, i) => `
      <button type="button" class="sheet-opt" data-opt="${i}" aria-pressed="${i === selected}">
        <span class="txn-av ${o.tint}">${o.initial}</span>
        <span class="opt-main">
          <span class="opt-name">${o.name}</span>
          <span class="opt-sub">${o.sub}</span>
        </span>
        <span class="opt-radio" aria-hidden="true"><svg class="ic"><use href="#i-check"/></svg></span>
      </button>`).join("");
  }

  function amountChipsHTML(amounts, selected) {
    return amounts.map((a) => `
      <button type="button" class="amt-chip" data-amt="${a}" aria-pressed="${a === selected}">${formatNPR(a)}</button>`).join("");
  }

  function sheetBalHTML() {
    return `<div class="sheet-bal">
      <span class="sheet-bal-ic" aria-hidden="true"><svg class="ic"><use href="#i-wallet"/></svg></span>
      <span class="sheet-bal-main">
        <span class="sheet-bal-val">${formatNPR(balance)}</span>
        <span class="sheet-bal-lbl">Practice balance</span>
      </span>
      <span class="sheet-bal-tag"><svg class="ic"><use href="#i-shield"/></svg>Practice</span>
    </div>`;
  }

  function openFlow(type, opts = {}) {
    const def = FLOW_DEFS[type];
    if (!def) return;
    const preset = opts.option != null ? opts.option : 0;
    const flow = {
      type,
      amount: def.amounts ? def.amounts[0] : null,
      option: def.options ? preset : null,
    };
    const presetOpt = opts.option != null && def.options ? def.options[preset] : null;
    const title = presetOpt && presetOpt.short ? presetOpt.short : def.title;
    const html = `
      ${sheetBalHTML()}
      ${def.lead ? `<p class="sheet-lead">${def.lead}</p>` : ""}
      ${def.options ? `<div class="sheet-label" id="sheetSelLabel">${def.selectLabel}</div>
      <div class="opt-list" role="group" aria-labelledby="sheetSelLabel">${optionRowsHTML(def.options, flow.option)}</div>` : ""}
      ${def.amounts ? `<div class="sheet-label" id="sheetAmtLabel">${def.amountLabel}</div>
      <div class="amt-grid" role="group" aria-labelledby="sheetAmtLabel">${amountChipsHTML(def.amounts, flow.amount)}</div>` : ""}
      <div class="sheet-cta">
        <p class="sheet-error" id="sheetError" role="alert" hidden></p>
        <button type="button" class="btn ${def.btn} btn-block" id="sheetConfirm">${def.confirmLabel(flow)}</button>
        <p class="sheet-foot">Practice money only. No real money moves.</p>
      </div>
    `;
    openSheet(title, html, flow);
  }

  function showSheetError(msg) {
    const err = $("#sheetError", sheetBody);
    if (!err) return;
    err.textContent = msg;
    err.hidden = false;
  }

  function showSuccess({ title, text, withBalance }) {
    sheetBody.innerHTML = `
      <div class="sheet-success">
        <span class="ok-ic" aria-hidden="true"><svg class="ic"><use href="#i-check"/></svg></span>
        <div class="h3">${title}</div>
        <p class="body">${text}</p>
        ${withBalance ? `<div class="success-bal"><span>Practice balance</span><span>${formatNPR(balance)}</span></div>` : ""}
        <button type="button" class="btn btn-primary btn-block" id="sheetDone">Done</button>
      </div>`;
    sheetFlow = null;
  }

  function confirmFlow() {
    if (!sheetFlow) return;
    const { type, amount, option } = sheetFlow;
    const def = FLOW_DEFS[type];
    const opt = def.options ? def.options[option] : null;

    if (type === "bank") {
      const linkTask = document.querySelector('#walletTasks [data-task-id="bank"]');
      if (linkTask && !linkTask.classList.contains("done")) {
        linkTask.classList.add("done");
        syncTaskProgress();
      }
      showSuccess({
        title: "Bank linked for practice",
        text: `${opt.name} is now linked in this demo. No real bank account is connected.`,
      });
      toast("Practice bank linked.");
      return;
    }

    if (amount > balance) {
      showSheetError(`Not enough practice money. Your balance is ${formatNPR(balance)}.`);
      return;
    }

    if (type === "load") {
      balance += amount;
      addTxn({
        name: "Loaded from bank",
        sub: "Added · Just now",
        amount,
        icon: "i-arrow-in",
        tint: "tint-plum",
      });
      renderBalance();
      showSuccess({
        title: "Money loaded",
        text: `${formatNPR(amount)} was added to your practice wallet.`,
        withBalance: true,
      });
      toast(`${formatNPR(amount)} added (practice money).`);
      return;
    }

    balance -= amount;
    const txn = {
      name: type === "topup" ? `Mobile topup (${opt.short})` : opt.name,
      sub: `${def.txnVerb} · Just now`,
      amount: -amount,
      tint: opt.tint,
    };
    if (type === "topup") txn.icon = "i-phone";
    else txn.initial = opt.initial;
    addTxn(txn);
    renderBalance();
    showSuccess({
      title: def.successTitle,
      text: def.successText({ amount }, opt),
      withBalance: true,
    });
    toast(def.toast({ amount }, opt));
  }

  function stmtGroup(days) {
    if (days <= 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days <= 7) return "Earlier this week";
    return "Earlier";
  }

  function renderStatementList() {
    const list = $("#stmtList", sheetBody);
    if (!list || !sheetFlow) return;
    const range = sheetFlow.range || 30;
    const groups = [];
    const groupIndex = new Map();
    let after = balance;
    TXNS.forEach((t) => {
      const balAfter = after;
      after -= t.amount;
      if (t.days > range) return;
      const label = stmtGroup(t.days);
      if (!groupIndex.has(label)) {
        groupIndex.set(label, groups.length);
        groups.push({ label, rows: [] });
      }
      groups[groupIndex.get(label)].rows.push(txnRowHTML(t, { balanceAfter: balAfter }));
    });
    list.innerHTML = groups.length
      ? groups.map((g) => `
          <div class="stmt-day">${g.label}</div>
          <div class="card txn-list">${g.rows.join("")}</div>`).join("")
      : `<div class="card txn-empty">No activity in the last ${range} days.</div>`;
  }

  function openStatement() {
    const flow = { type: "statement", range: 30 };
    const html = `
      ${sheetBalHTML()}
      <div class="stmt-filter" role="group" aria-label="Time range">
        <button type="button" class="stmt-chip" data-range="7" aria-pressed="false">7 days</button>
        <button type="button" class="stmt-chip" data-range="14" aria-pressed="false">14 days</button>
        <button type="button" class="stmt-chip" data-range="30" aria-pressed="true">30 days</button>
      </div>
      <div class="stmt-list" id="stmtList"></div>
      <p class="sheet-foot">Practice money only. No real bank is involved.</p>
    `;
    openSheet("Statement", html, flow);
    renderStatementList();
  }

  function handleWalletAction(action, data) {
    if (action === "statement") {
      openStatement();
      return;
    }
    if (action === "scan") {
      go("qr");
      setQrTab("scan");
      return;
    }
    if (action === "receive") {
      go("qr");
      setQrTab("mine");
      return;
    }
    if (action === "bill" && data && data.preset != null) {
      openFlow("bill", { option: Number(data.preset) });
      return;
    }
    openFlow(action);
  }

  /* ------------------------------------------------------------
     Event wiring
     ------------------------------------------------------------ */

  function bindEvents() {
    // Global navigation / toast triggers
    document.addEventListener("click", (e) => {
      const toastTrigger = e.target.closest("[data-toast]");
      if (toastTrigger) {
        toast(toastTrigger.dataset.toast);
        return;
      }

      if (e.target.closest("[data-sheet-close]")) {
        closeSheet();
        return;
      }

      const walletAction = e.target.closest("[data-wallet-action]");
      if (walletAction) {
        handleWalletAction(walletAction.dataset.walletAction, walletAction.dataset);
        return;
      }

      const goTrigger = e.target.closest("[data-go]");
      if (goTrigger) {
        if (goTrigger.id === "signOutBtn") {
          historyStack = [];
          go("login", { push: false });
          toast("Signed out.");
          return;
        }
        if (goTrigger.dataset.lesson) {
          activeFilter = "all";
          searchTerm = "";
          syncLessonFilters();
          openLesson(goTrigger.dataset.lesson);
          return;
        }
        go(goTrigger.dataset.go);
        return;
      }

      const backTrigger = e.target.closest("[data-back]");
      if (backTrigger) {
        const prev = historyStack.pop() || "home";
        go(prev, { push: false });
        return;
      }

      const tabTrigger = e.target.closest("[data-tab-go]");
      if (tabTrigger) {
        go(tabTrigger.dataset.tabGo);
        return;
      }

      const railGame = e.target.closest("[data-rail-game]");
      if (railGame) {
        openGame(railGame.dataset.railGame);
      }
    });

    // Keyboard
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!sheetLayer.hidden) {
        closeSheet();
        return;
      }
      if (currentGame) closeGame();
    });

    // ---------- Wallet ----------
    walletEye.addEventListener("click", () => {
      setBalanceHidden(!balanceHidden);
      toast(balanceHidden ? "Balance hidden." : "Balance shown.");
    });

    sheetBody.addEventListener("click", (e) => {
      if (e.target.closest("#sheetDone")) {
        closeSheet();
        return;
      }
      if (!sheetFlow) return;
      const rangeBtn = e.target.closest("[data-range]");
      if (rangeBtn) {
        sheetFlow.range = Number(rangeBtn.dataset.range);
        $$("[data-range]", sheetBody).forEach((b) =>
          b.setAttribute("aria-pressed", String(Number(b.dataset.range) === sheetFlow.range))
        );
        renderStatementList();
        return;
      }
      const opt = e.target.closest("[data-opt]");
      if (opt) {
        sheetFlow.option = Number(opt.dataset.opt);
        $$("[data-opt]", sheetBody).forEach((b) =>
          b.setAttribute("aria-pressed", String(Number(b.dataset.opt) === sheetFlow.option))
        );
        return;
      }
      const amt = e.target.closest("[data-amt]");
      if (amt) {
        sheetFlow.amount = Number(amt.dataset.amt);
        $$("[data-amt]", sheetBody).forEach((b) =>
          b.setAttribute("aria-pressed", String(Number(b.dataset.amt) === sheetFlow.amount))
        );
        const btn = $("#sheetConfirm", sheetBody);
        if (btn) btn.textContent = FLOW_DEFS[sheetFlow.type].confirmLabel(sheetFlow);
        return;
      }
      if (e.target.closest("#sheetConfirm")) confirmFlow();
    });

    // ---------- Login ----------
    const phoneInput = $("#phoneInput");
    phoneInput.addEventListener("input", () => {
      phoneInput.value = phoneInput.value.replace(/\D/g, "").slice(0, 10);
      $("#phoneError").classList.remove("show");
    });
    phoneInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") $("#loginContinue").click();
    });

    function completeLogin(source) {
      const digits = phoneInput.value.replace(/\D/g, "");
      if (digits.length !== 10) {
        $("#phoneError").classList.add("show");
        phoneInput.focus();
        return;
      }
      historyStack = [];
      go("home", { push: false });
      const admin = $("#adminSwitch").getAttribute("aria-checked") === "true";
      if (source === "google") toast("Signed in with Google (demo).");
      else if (admin) toast("Signed in as administrator (demo).");
      else toast("Welcome back, Sita!");
    }

    $("#loginContinue").addEventListener("click", () => completeLogin("phone"));
    $("#googleBtn").addEventListener("click", () => completeLogin("google"));
    $("#adminSwitch").addEventListener("click", (e) => {
      const on = e.currentTarget.getAttribute("aria-checked") === "true";
      e.currentTarget.setAttribute("aria-checked", String(!on));
    });

    // ---------- Wallet tasks ----------
    $$("#walletTasks [data-task]").forEach((task) => {
      task.addEventListener("click", () => {
        const wasDone = task.classList.toggle("done");
        syncTaskProgress();
        toast(wasDone ? "Task marked as done." : "Task moved back to practice.");
      });
    });

    // ---------- QR ----------
    $$("[data-qr-tab]").forEach((tab) => {
      tab.addEventListener("click", () => setQrTab(tab.dataset.qrTab));
    });

    payeeOriginal = $("#payeeCard").innerHTML;

    $("#cameraBtn").addEventListener("click", () => {
      showScanPayee("Sita General Store|SG|NPR 250|tint-blue");
    });

    $$("[data-payee]").forEach((row) => {
      row.addEventListener("click", () => showScanPayee(row.dataset.payee));
    });

    $("#payeeCard").addEventListener("click", (e) => {
      if (e.target.closest("#cancelPay")) {
        $("#scanResult").hidden = true;
        return;
      }
      if (e.target.closest("#confirmPay")) {
        const amt = parseInt(currentPayeeAmount.replace(/[^\d]/g, ""), 10) || 0;
        if (amt > balance) {
          toast(`Not enough practice money. Your balance is ${formatNPR(balance)}.`);
          return;
        }
        balance -= amt;
        addTxn({
          name: currentPayeeName,
          sub: "Paid by QR · Just now",
          amount: -amt,
          initial: currentPayeeInitials,
          tint: currentPayeeTint,
        });
        renderBalance();
        const card = $("#payeeCard");
        card.innerHTML = `
          <div style="text-align:center; padding: 4px 0;">
            <span class="tile-ic tint-leaf" style="width:66px;height:66px;border-radius:50%;margin:0 auto 10px;display:grid;place-items:center;">
              <svg class="ic" style="width:34px;height:34px;"><use href="#i-check"/></svg>
            </span>
            <div class="h3">Payment successful</div>
            <p class="small" style="margin-top:6px;">${currentPayeeAmount} paid to ${currentPayeeName} (practice money).</p>
            <button class="btn btn-primary btn-block" id="donePay" style="margin-top:14px;">Done</button>
          </div>
        `;
        toast("Practice payment sent.");
        setTimeout(() => card.scrollIntoView({ behavior: "smooth", block: "center" }), 40);
        return;
      }
      if (e.target.closest("#donePay")) {
        $("#scanResult").hidden = true;
        $("#payeeCard").innerHTML = payeeOriginal;
      }
    });

    // ---------- Calls ----------
    $("#dialpad").addEventListener("click", (e) => {
      const key = e.target.closest("[data-key]");
      if (!key) return;
      if (dialValue.length >= 15) return;
      dialValue += key.dataset.key;
      renderDial();
    });

    $("#dialBack").addEventListener("click", () => {
      dialValue = dialValue.slice(0, -1);
      renderDial();
    });

    $$("[data-fill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        dialValue = btn.dataset.fill;
        renderDial();
        toast(`Number ready: ${dialValue}`);
      });
    });

    $("#callBtn").addEventListener("click", () => {
      if (!dialValue) {
        toast("Enter a phone number first.");
        return;
      }
      toast(`Practice call to ${dialValue}. No real call is made.`);
    });

    $("#ussdBtn").addEventListener("click", () => {
      const code = $("#ussdInput").value.trim();
      if (!code) {
        toast("Type a USSD code first, for example *123#.");
        return;
      }
      toast(`Practice USSD ${code}: your balance is NPR 5,000.`);
    });

    const answerCard = $("#answerCard");
    $("#answerBtn").addEventListener("click", () => {
      answerCard.classList.add("answered");
      toast("Practice call connected. Say Namaste!");
      setTimeout(() => answerCard.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
    });
    $("#declineBtn").addEventListener("click", () => {
      toast("Practice call declined.");
    });
    $("#endCallBtn").addEventListener("click", () => {
      answerCard.classList.remove("answered");
      toast("Practice call ended.");
    });

    // ---------- Lessons ----------
    const searchInput = $("#lessonSearch");
    searchInput.addEventListener("input", () => {
      searchTerm = searchInput.value;
      renderLessons();
    });

    $$(".filter-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        activeFilter = chip.dataset.filter;
        syncLessonFilters();
        renderLessons();
      });
    });

    $("#lessonNextBtn").addEventListener("click", advanceLesson);

    // ---------- Settings ----------
    const sizeMap = { normal: 1, large: 1.12, xlarge: 1.24 };
    $$("[data-size-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const size = btn.dataset.sizeOpt;
        phone.dataset.size = size;
        phone.style.setProperty("--ts", sizeMap[size]);
        $$("[data-size-opt]").forEach((b) =>
          b.setAttribute("aria-pressed", String(b.dataset.sizeOpt === size))
        );
        const label = btn.querySelector(".cap").textContent;
        toast(`Text size: ${label}.`);
      });
    });

    $("#contrastSwitch").addEventListener("click", (e) => {
      const on = e.currentTarget.getAttribute("aria-checked") !== "true";
      e.currentTarget.setAttribute("aria-checked", String(on));
      phone.dataset.contrast = on ? "high" : "normal";
      toast(on ? "High contrast is on." : "High contrast is off.");
    });

    $("#soundSwitch").addEventListener("click", (e) => {
      const on = e.currentTarget.getAttribute("aria-checked") !== "true";
      e.currentTarget.setAttribute("aria-checked", String(on));
      toast(on ? "Sound effects on." : "Sound effects off.");
    });

    $("#languageRow").addEventListener("click", () => {
      toast("This demo is in English. Language choices live in the full app.");
    });

    // ---------- Games ----------
    $("#gameBack").addEventListener("click", closeGame);
  }

  function syncLessonFilters() {
    $$(".filter-chip").forEach((chip) => {
      chip.setAttribute("aria-pressed", String(chip.dataset.filter === activeFilter));
    });
    const searchInput = $("#lessonSearch");
    if (searchInput) searchInput.value = searchTerm;
  }

  /* ------------------------------------------------------------
     Boot
     ------------------------------------------------------------ */

  buildRail();
  renderLessons();
  renderGames();
  renderDial();
  renderBalance();
  renderTxns();
  syncTaskProgress();
  setQrTab("scan");
  bindEvents();
  go("splash", { push: false });
})();
