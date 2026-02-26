/* ===========================
   CONFESSION SPA — app.js
   =========================== */

const WA_NUMBER = "6285601112491"; // replace with your wa number

// ── Helpers ──────────────────────────────────────────────
function getQueryName() {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("to") || "";
  return raw.trim().replace(/</g, "&lt;").replace(/>/g, "&gt;") || null;
}

function storageKey(name) {
  return name
    ? `confession_status_${name.toLowerCase()}`
    : "confession_status_default";
}

function getStatus(name) {
  return localStorage.getItem(storageKey(name));
}

function setStatus(name, value) {
  localStorage.setItem(storageKey(name), value);
}

function buildWAUrl(message) {
  const text = message.trim();
  const encoded = encodeURIComponent(text || "—");
  return `https://wa.me/${WA_NUMBER}?text=${encoded}`;
}

// ── State ─────────────────────────────────────────────────
const name = getQueryName();
const greeting = name ? `Hai, ${name}.` : "Hai.";
let pendingDecision = null;
let countdownInterval = null;
let secondsLeft = 120;
let timerStarted = false;

// ── DOM Refs ──────────────────────────────────────────────
const rulesOverlay = document.getElementById("rules-overlay");
const rulesBtn = document.getElementById("rules-btn");
const ruleChecks = document.querySelectorAll(".rule-check");

const storySection = document.getElementById("story-section");
const confessionSection = document.getElementById("confession-section");
const acceptedSection = document.getElementById("accepted-section");
const declinedSection = document.getElementById("declined-section");
const lockedSection = document.getElementById("locked-section");

const confirmOverlay = document.getElementById("confirm-overlay");
const confirmYesBtn = document.getElementById("confirm-yes-btn");
const confirmBackBtn = document.getElementById("confirm-back-btn");

const storyBtn = document.getElementById("story-btn");
const acceptBtn = document.getElementById("accept-btn");
const declineBtn = document.getElementById("decline-btn");
const acceptedSendBtn = document.getElementById("accepted-send-btn");
const declinedSendBtn = document.getElementById("declined-send-btn");

const greetingStory = document.getElementById("greeting-story");
const greetingConfession = document.getElementById("greeting-confession");
const timerDisplay = document.getElementById("timer-display");
const timerLabel = document.querySelector(".timer-label");
const timeoutMsg = document.getElementById("timeout-msg");
const progressBar = document.getElementById("progress-bar");
const acceptedMsg = document.getElementById("accepted-msg");
const declinedMsg = document.getElementById("declined-msg");

// ── Show / Hide Sections ──────────────────────────────────
function showSection(el) {
  [
    storySection,
    confessionSection,
    acceptedSection,
    declinedSection,
    lockedSection,
  ].forEach((s) => {
    s.classList.add("hidden");
    s.classList.remove("active");
  });
  el.classList.remove("hidden");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => el.classList.add("active"));
  });
}

// ── Greetings ─────────────────────────────────────────────
greetingStory.textContent = greeting;
greetingConfession.textContent = greeting;

// ── Rules Checkboxes ──────────────────────────────────────
function checkAllRules() {
  const allChecked = [...ruleChecks].every((c) => c.checked);
  rulesBtn.disabled = !allChecked;
}

ruleChecks.forEach((c) => c.addEventListener("change", checkAllRules));

rulesBtn.addEventListener("click", () => {
  rulesOverlay.classList.remove("active");
  rulesOverlay.classList.add("hidden");
  showSection(storySection);
  startTypingEffect();
});

// ── Typing Effect (Story Section) ────────────────────────
const storyParagraphs = [
  "Ada hal yang sudah lama ingin aku katakan.",
  "Bukan karena aku ragu dengan perasaanku. Tapi karena aku ragu apakah waktunya sudah tepat.",
  "Diam terasa aman. Tapi tidak selalu benar.",
  "Hari ini aku memilih untuk tidak lagi menyembunyikannya.",
  "Bukan untuk memaksa apa pun. Hanya untuk jujur.",
  "Bacalah dengan tenang. Dan jawablah dengan jujur.",
];

function startTypingEffect() {
  const prose = document.getElementById("story-prose");
  if (!prose) return;

  // Clear existing paragraphs, hide button
  prose.innerHTML = "";
  storyBtn.classList.remove("visible");

  let paraIndex = 0;

  function typeNextParagraph() {
    if (paraIndex >= storyParagraphs.length) {
      // All paragraphs done — fade in button
      setTimeout(() => {
        storyBtn.classList.add("visible");
      }, 400);
      return;
    }

    const text = storyParagraphs[paraIndex];
    const p = document.createElement("p");
    p.classList.add("typing-para");
    prose.appendChild(p);

    let charIndex = 0;
    const speed = 18; // ms per character

    function typeChar() {
      if (charIndex < text.length) {
        p.textContent += text[charIndex];
        charIndex++;
        setTimeout(typeChar, speed);
      } else {
        // Paragraph done — pause then next
        paraIndex++;
        setTimeout(typeNextParagraph, 500);
      }
    }

    typeChar();
  }

  typeNextParagraph();
}

// ── Story → Confession ────────────────────────────────────
storyBtn.addEventListener("click", () => {
  showSection(confessionSection);
  startCountdown();
});

// ── Countdown ─────────────────────────────────────────────
function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function startCountdown() {
  if (timerStarted) return;
  timerStarted = true;

  progressBar.classList.remove("hidden");
  progressBar.style.transform = "scaleX(1)";
  requestAnimationFrame(() => {
    progressBar.style.transition = `transform ${secondsLeft}s linear`;
    progressBar.style.transform = "scaleX(0)";
  });

  countdownInterval = setInterval(() => {
    secondsLeft--;
    timerDisplay.textContent = formatTime(secondsLeft);

    if (secondsLeft <= 30) {
      timerDisplay.classList.add("urgent");
    }

    if (secondsLeft <= 0) {
      clearInterval(countdownInterval);
      timerDisplay.textContent = "00:00";
      timerLabel.textContent = "Sudah cukup lama.";
      timeoutMsg.classList.remove("hidden");
    }
  }, 1000);
}

// ── Decision Buttons ──────────────────────────────────────
acceptBtn.addEventListener("click", () => {
  pendingDecision = "accepted";
  showConfirmModal();
});

declineBtn.addEventListener("click", () => {
  pendingDecision = "declined";
  showConfirmModal();
});

function showConfirmModal() {
  confirmOverlay.classList.remove("hidden");
  confirmOverlay.classList.add("active");
}

function hideConfirmModal() {
  confirmOverlay.classList.remove("active");
  confirmOverlay.classList.add("hidden");
  pendingDecision = null;
}

confirmBackBtn.addEventListener("click", hideConfirmModal);

confirmYesBtn.addEventListener("click", () => {
  if (!pendingDecision) return;
  setStatus(name, pendingDecision);
  clearInterval(countdownInterval);
  progressBar.classList.add("hidden");
  confirmOverlay.classList.remove("active");
  confirmOverlay.classList.add("hidden");

  if (pendingDecision === "accepted") {
    showSection(acceptedSection);
  } else {
    showSection(declinedSection);
  }
  pendingDecision = null;
});

// ── Send to WhatsApp + Lock ───────────────────────────────
acceptedSendBtn.addEventListener("click", () => {
  const msg = acceptedMsg.value;
  setStatus(name, "sent"); // lock after sending
  window.open(buildWAUrl(msg), "_blank");
  // Short delay then show locked
  setTimeout(() => showSection(lockedSection), 300);
});

declinedSendBtn.addEventListener("click", () => {
  const msg = declinedMsg.value;
  setStatus(name, "sent"); // lock after sending
  window.open(buildWAUrl(msg), "_blank");
  setTimeout(() => showSection(lockedSection), 300);
});

// ── Init: Check localStorage ──────────────────────────────
function init() {
  const existing = getStatus(name);

  if (existing) {
    rulesOverlay.classList.remove("active");
    rulesOverlay.classList.add("hidden");
    showSection(lockedSection);
    return;
  }
}

init();
