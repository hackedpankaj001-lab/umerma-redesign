# Umerma — Redesign

**Live site:** https://hackedpankaj001-lab.github.io/umerma-redesign/

A senior-first learning app for Nepali older adults: a practice digital wallet, QR payments, phone-call practice, lessons, and five original mini-games. Everything runs in the browser with plain HTML, CSS and JavaScript — no build step and no backend.

## What's inside

- **Digital Wallet** — eSewa-style layout in Umerma's own plum/leaf/paper palette: a floating balance card with hide/show toggle, quick actions (Load money, Send money, Bank transfer, Receive), Scan QR / My QR, a services grid, recent transactions, and a practice-tasks checklist. All money is pretend (`NPR 5,000` practice balance, no real bank).
- **Practice flows** — load, send, topup, pay a bill (Electricity / Water / Internet), link a practice bank, statement with 7/14/30-day filters and running balance, QR scan + pay, and My QR. Sheets validate funds, update the balance, prepend transactions, and never touch real money.
- **Accessibility** — Atkinson Hyperlegible, large tap targets, text-size scaling (Normal / Large / XLarge), high-contrast mode, keyboard/Escape support for sheets, ARIA labels and live regions.
- **Lessons, calls, games** — original mini-games (Anda Fry, Chara Udi, K ho tyo?, Kira, Pani Phoka) with custom SVG badges, phone-call practice, and lessons.

## Run locally

```bash
python3 -m http.server 3000
# open http://localhost:3000/
```

Or serve just this folder:

```bash
python3 -m http.server 8080
# open http://localhost:8080/
```

## Structure

```
index.html        app shell, screens, SVG icon sprite, wallet
app.css           design tokens, screens, wallet + bottom sheets, high-contrast, responsive
app.js            navigation, lesson/call logic, wallet state, flows, sheets, games overlay
assets/           Umerma mark, QR image
fonts/            Atkinson Hyperlegible woff2
games/            original mini-games + shared game skin and fonts
```

All paths are relative, so the app can be served from a subfolder or any static host.
