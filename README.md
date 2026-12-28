# Hangman — Interactive Arcade Edition

A modular, zero-dependency web implementation of **Task 1: Hangman Game**, designed for GitHub Pages deployment.

## Features
- 5 predefined programming words with hints (`PYTHON`, `CODING`, `MODULE`, `STRING`, `SYNTAX`).
- 6-stage progressive SVG gallows animation.
- Physical keyboard and on-screen QWERTY/alpha keypad support.
- Web Audio API sound effects with mute toggle.
- Persistent Wins & Streak tracking via `localStorage`.

## Project Structure
```text
.
├── .github/workflows/deploy.yml
├── assets/
│   ├── css/styles.css
│   └── js/
│       ├── app.js
│       ├── sound.js
│       └── words.js
├── index.html
└── README.md
```

## Deploy to GitHub Pages
1. Push this repository to GitHub (`main` branch).
2. Open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions** (the included workflow deploys automatically on pushes to `main`).
