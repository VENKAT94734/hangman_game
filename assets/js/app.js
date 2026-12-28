import { MAX_WRONG_GUESSES, WORD_BANK } from "./words.js";
import { soundEngine } from "./sound.js";

const STORAGE_KEY = "hangman_stats_v1";
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const els = {
  wordDisplay: document.getElementById("wordDisplay"),
  keyboard: document.getElementById("keyboard"),
  hintBadge: document.getElementById("hintBadge"),
  statusText: document.getElementById("statusText"),
  feedbackBanner: document.getElementById("feedbackBanner"),
  missedLetters: document.getElementById("missedLetters"),
  livesValue: document.getElementById("livesValue"),
  winsValue: document.getElementById("winsValue"),
  streakValue: document.getElementById("streakValue"),
  soundToggle: document.getElementById("soundToggle"),
  newRoundBtn: document.getElementById("newRoundBtn"),
  resetStatsBtn: document.getElementById("resetStatsBtn"),
};

let state = {
  entry: null,
  guessed: new Set(),
  wrongCount: 0,
  isOver: false,
  wins: 0,
  streak: 0,
};

function loadStats() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    state.wins = Number(saved.wins) || 0;
    state.streak = Number(saved.streak) || 0;
  } catch {
    state.wins = 0;
    state.streak = 0;
  }
}

function saveStats() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ wins: state.wins, streak: state.streak }));
  } catch {
    // Ignore storage quota errors
  }
}

function pickWord(previousWord) {
  const pool = WORD_BANK.filter((item) => item.word !== previousWord);
  const candidates = pool.length ? pool : WORD_BANK;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function buildKeyboard() {
  els.keyboard.innerHTML = "";
  ALPHABET.forEach((letter) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "key-btn";
    btn.dataset.letter = letter;
    btn.textContent = letter;
    btn.addEventListener("click", () => handleGuess(letter));
    els.keyboard.appendChild(btn);
  });
}

function render() {
  const { word, hint } = state.entry;
  const remaining = MAX_WRONG_GUESSES - state.wrongCount;

  els.hintBadge.textContent = `Hint: ${hint}`;
  els.livesValue.textContent = String(remaining);
  els.winsValue.textContent = String(state.wins);
  els.streakValue.textContent = String(state.streak);
  els.statusText.textContent = state.isOver ? "Round complete" : "Guess a letter";

  // Word slots
  els.wordDisplay.innerHTML = "";
  for (const char of word) {
    const slot = document.createElement("div");
    slot.className = "letter-slot";
    if (state.guessed.has(char)) {
      slot.textContent = char;
      slot.classList.add("revealed");
    } else if (state.isOver) {
      slot.textContent = char;
      slot.classList.add("missed-reveal");
    } else {
      slot.textContent = "";
    }
    els.wordDisplay.appendChild(slot);
  }

  // SVG parts
  for (let i = 0; i < MAX_WRONG_GUESSES; i++) {
    const part = document.getElementById(`part-${i}`);
    if (part) part.classList.toggle("visible", i < state.wrongCount);
  }

  // Missed letters
  const missed = [...state.guessed].filter((l) => !word.includes(l));
  els.missedLetters.textContent = missed.length ? missed.join(" ") : "None";

  // Keyboard states
  els.keyboard.querySelectorAll(".key-btn").forEach((btn) => {
    const letter = btn.dataset.letter;
    const isGuessed = state.guessed.has(letter);
    btn.disabled = state.isOver || isGuessed;
    btn.classList.remove("correct", "wrong");
    if (isGuessed) {
      btn.classList.add(word.includes(letter) ? "correct" : "wrong");
    }
  });
}

function setFeedback(message, variant = "") {
  els.feedbackBanner.textContent = message;
  els.feedbackBanner.className = `feedback-banner ${variant}`.trim();
}

function handleGuess(letter) {
  if (state.isOver || state.guessed.has(letter)) return;

  state.guessed.add(letter);
  const { word } = state.entry;
  const isHit = word.includes(letter);

  if (isHit) {
    soundEngine.correct();
    setFeedback(`Nice! "${letter}" is in the word.`);
  } else {
    state.wrongCount += 1;
    soundEngine.wrong();
    setFeedback(`"${letter}" is not in the word.`);
  }

  const won = [...word].every((char) => state.guessed.has(char));
  const lost = state.wrongCount >= MAX_WRONG_GUESSES;

  if (won) {
    state.isOver = true;
    state.wins += 1;
    state.streak += 1;
    saveStats();
    soundEngine.win();
    setFeedback(`Victory! You solved "${word}".`, "win");
  } else if (lost) {
    state.isOver = true;
    state.streak = 0;
    saveStats();
    soundEngine.loss();
    setFeedback(`Game over! The word was "${word}".`, "loss");
  }

  render();
}

function startRound() {
  const prevWord = state.entry?.word;
  state.entry = pickWord(prevWord);
  state.guessed = new Set();
  state.wrongCount = 0;
  state.isOver = false;
  setFeedback("Use your physical keyboard or tap a letter below.");
  render();
}

window.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key.toUpperCase();
  if (/^[A-Z]$/.test(key)) {
    handleGuess(key);
  }
});

els.soundToggle.addEventListener("click", () => {
  soundEngine.enabled = !soundEngine.enabled;
  els.soundToggle.setAttribute("aria-pressed", String(soundEngine.enabled));
  els.soundToggle.textContent = soundEngine.enabled ? "SFX: ON" : "SFX: OFF";
});

els.newRoundBtn.addEventListener("click", startRound);

els.resetStatsBtn.addEventListener("click", () => {
  state.wins = 0;
  state.streak = 0;
  saveStats();
  render();
  setFeedback("Stats reset.");
});

loadStats();
buildKeyboard();
startRound();
