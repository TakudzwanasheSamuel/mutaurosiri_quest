const STORAGE_KEYS = {
  state: "mutaurosiri_state_v1",
  customData: "mutaurosiri_custom_data_v1",
  teacherPin: "mutaurosiri_teacher_pin_v1"
};

const categoryMeta = {
  proverbs: { label: "Tsumo / Proverbs", icon: "🪶" },
  metaphors: { label: "Madimikira / Metaphors", icon: "🎯" },
  ideophones: { label: "Nyaudzosingwi / Ideophones", icon: "🔊" }
};

function clone(obj){ return JSON.parse(JSON.stringify(obj)); }
function normalize(text){
  return (text || "")
    .toLowerCase()
    .trim()
    .replace(/[.,!?;:]/g, "")
    .replace(/\s+/g, " ");
}
function shuffle(array){
  return [...array].sort(() => Math.random() - 0.5);
}
function getRank(score){
  if (score >= 120) return "Nhaka Master";
  if (score >= 80) return "Culture Champion";
  if (score >= 40) return "Heritage Explorer";
  return "Starter";
}
function loadCustomData(){
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.customData)) || {};
  } catch {
    return {};
  }
}
function saveCustomData(data){
  localStorage.setItem(STORAGE_KEYS.customData, JSON.stringify(data));
}
function mergedData(){
  const base = clone(window.APP_DATA);
  const custom = loadCustomData();
  Object.keys(base).forEach(cat => {
    if (Array.isArray(custom[cat])) base[cat] = base[cat].concat(custom[cat]);
  });
  return base;
}
function saveState(){
  localStorage.setItem(STORAGE_KEYS.state, JSON.stringify(state));
}
function loadState(){
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.state));
  } catch {
    return null;
  }
}
function getTeacherPin(){
  return localStorage.getItem(STORAGE_KEYS.teacherPin) || "1234";
}
function setTeacherPin(pin){
  localStorage.setItem(STORAGE_KEYS.teacherPin, pin);
}

let data = mergedData();
let state = loadState() || {
  category: "proverbs",
  index: 0,
  score: 0,
  streak: 0,
  lives: 3,
  history: [],
  showHint: false,
  pool: shuffle(data.proverbs)
};

const el = {
  stats: document.getElementById("stats"),
  tabs: document.getElementById("tabs"),
  levelBadge: document.getElementById("levelBadge"),
  rankBadge: document.getElementById("rankBadge"),
  progressText: document.getElementById("progressText"),
  progressFill: document.getElementById("progressFill"),
  prompt: document.getElementById("prompt"),
  clueText: document.getElementById("clueText"),
  clueImage: document.getElementById("clueImage"),
  answerInput: document.getElementById("answerInput"),
  feedbackBox: document.getElementById("feedbackBox"),
  pauseBox: document.getElementById("pauseBox"),
  historyList: document.getElementById("historyList"),
  hintBtn: document.getElementById("hintBtn"),
  speakBtn: document.getElementById("speakBtn"),
  speakAnsBtn: document.getElementById("speakAnsBtn"),
  submitBtn: document.getElementById("submitBtn"),
  skipBtn: document.getElementById("skipBtn"),
  resetBtn: document.getElementById("resetBtn"),
  unlockAdminBtn: document.getElementById("unlockAdminBtn"),
  adminPin: document.getElementById("adminPin"),
  pinFeedback: document.getElementById("pinFeedback"),
  adminLocked: document.getElementById("adminLocked"),
  adminPanel: document.getElementById("adminPanel"),
  newCategory: document.getElementById("newCategory"),
  newDifficulty: document.getElementById("newDifficulty"),
  newPrompt: document.getElementById("newPrompt"),
  newAnswer: document.getElementById("newAnswer"),
  newEnglish: document.getElementById("newEnglish"),
  newAccept: document.getElementById("newAccept"),
  newClue: document.getElementById("newClue"),
  newExplanation: document.getElementById("newExplanation"),
  newImage: document.getElementById("newImage"),
  addItemBtn: document.getElementById("addItemBtn"),
  exportBtn: document.getElementById("exportBtn"),
  changePinBtn: document.getElementById("changePinBtn"),
  adminFeedback: document.getElementById("adminFeedback")
};

function ensurePool(){
  data = mergedData();
  if (!Array.isArray(state.pool) || state.pool.length === 0) {
    state.pool = shuffle(data[state.category] || []);
    state.index = 0;
  }
  if (state.index >= state.pool.length) state.index = 0;
}
function currentItem(){
  ensurePool();
  return state.pool[state.index];
}
function isCorrect(input, item){
  const cleaned = normalize(input);
  if (cleaned === normalize(item.answer)) return true;
  if (Array.isArray(item.accept)) {
    return item.accept.some(a => cleaned.includes(normalize(a)) || normalize(a).includes(cleaned));
  }
  return false;
}
function switchCategory(category){
  state.category = category;
  state.pool = shuffle(data[category] || []);
  state.index = 0;
  state.showHint = false;
  saveState();
  render();
}
function moveNext(){
  if (state.index < state.pool.length - 1) state.index += 1;
  else {
    state.pool = shuffle(data[state.category] || []);
    state.index = 0;
  }
  state.showHint = false;
  el.answerInput.value = "";
  el.feedbackBox.classList.add("hidden");
  saveState();
  render();
}
function resetGame(){
  data = mergedData();
  state = {
    category: state.category,
    index: 0,
    score: 0,
    streak: 0,
    lives: 3,
    history: [],
    showHint: false,
    pool: shuffle(data[state.category] || [])
  };
  el.answerInput.value = "";
  el.feedbackBox.classList.add("hidden");
  saveState();
  render();
}
function submitAnswer(){
  const item = currentItem();
  const answer = el.answerInput.value.trim();
  if (!answer || !item || state.lives === 0) return;
  const ok = isCorrect(answer, item);

  if (ok) {
    const bonus = state.showHint ? 8 : 12;
    state.score += bonus + Math.min(state.streak, 5);
    state.streak += 1;
  } else {
    state.lives = Math.max(0, state.lives - 1);
    state.streak = 0;
  }

  state.history.unshift({
    item: item.prompt,
    category: state.category,
    answer,
    expected: item.answer,
    correct: ok
  });
  state.history = state.history.slice(0, 8);

  el.feedbackBox.innerHTML = `
    <h3 class="${ok ? "success" : "danger"}" style="display:inline-block;padding:8px 12px;border-radius:12px;border:1px solid">
      ${ok ? "Correct!" : "Not quite."}
    </h3>
    <div style="margin-top:10px"><strong>Expected:</strong> ${item.answer}</div>
    <div style="margin-top:8px"><strong>English:</strong> ${item.english}</div>
    <div style="margin-top:8px"><strong>Explanation:</strong> ${item.explanation}</div>
    <div class="controls" style="margin-top:12px">
      <button class="primary" onclick="moveNext()">Next challenge</button>
    </div>
  `;
  el.feedbackBox.classList.remove("hidden");
  saveState();
  render();
}
function accuracy(){
  if (!state.history.length) return 0;
  return Math.round((state.history.filter(h => h.correct).length / state.history.length) * 100);
}
function speak(text){
  if (!("speechSynthesis" in window)) {
    alert("Speech synthesis is not supported in this browser.");
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "sn-ZW";
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v => /sn|shona|zw/i.test(v.lang + " " + v.name))
    || voices.find(v => /en-ZW|en-ZA|en-GB/i.test(v.lang))
    || voices[0];
  if (preferred) utterance.voice = preferred;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}
function renderStats(){
  el.stats.innerHTML = "";
  const cards = [
    ["Score", state.score],
    ["Streak", state.streak],
    ["Lives", state.lives],
    ["Accuracy", accuracy() + "%"]
  ];
  cards.forEach(([label, value]) => {
    const div = document.createElement("div");
    div.className = "stat";
    div.innerHTML = `<div class="label">${label}</div><div class="value">${value}</div>`;
    el.stats.appendChild(div);
  });
}
function renderTabs(){
  el.tabs.innerHTML = "";
  Object.entries(categoryMeta).forEach(([key, meta]) => {
    const btn = document.createElement("button");
    btn.className = "tab" + (state.category === key ? " active" : "");
    btn.textContent = `${meta.icon} ${meta.label}`;
    btn.onclick = () => switchCategory(key);
    el.tabs.appendChild(btn);
  });
}
function renderHistory(){
  el.historyList.innerHTML = "";
  if (!state.history.length) {
    el.historyList.innerHTML = `<div class="history-item small">Your recent answers will appear here.</div>`;
    return;
  }
  state.history.forEach(item => {
    const div = document.createElement("div");
    div.className = "history-item";
    div.innerHTML = `
      <div class="small">${categoryMeta[item.category].label}</div>
      <div style="font-weight:700;margin:6px 0">${item.item}</div>
      <div class="small">Your answer: ${item.answer}</div>
      <div class="${item.correct ? "success" : "danger"}" style="display:inline-block;margin-top:8px;padding:6px 10px;border-radius:999px;border:1px solid">
        ${item.correct ? "Correct" : "Try again"}
      </div>
      ${item.correct ? "" : `<div style="margin-top:8px"><strong>Expected:</strong> ${item.expected}</div>`}
    `;
    el.historyList.appendChild(div);
  });
}
function render(){
  ensurePool();
  const item = currentItem();
  if (!item) return;
  renderStats();
  renderTabs();
  renderHistory();

  el.levelBadge.textContent = "Level " + (item.difficulty || 1);
  el.rankBadge.textContent = getRank(state.score);
  el.progressText.textContent = `${state.index + 1} / ${state.pool.length}`;
  el.progressFill.style.width = `${((state.index + 1) / state.pool.length) * 100}%`;
  el.prompt.textContent = item.prompt;
  el.clueText.textContent = state.showHint ? item.clue : "Use a clue to visualise the expression and unlock recall.";
  el.clueImage.src = item.image.startsWith("assets/") ? item.image : `assets/${item.image}`;
  el.pauseBox.classList.toggle("hidden", state.lives > 0);
  el.submitBtn.disabled = state.lives === 0;
}
function addTeacherItem(){
  const category = el.newCategory.value;
  const prompt = el.newPrompt.value.trim();
  const answer = el.newAnswer.value.trim();
  const clue = el.newClue.value.trim();
  const english = el.newEnglish.value.trim();
  const explanation = el.newExplanation.value.trim();
  const difficulty = Number(el.newDifficulty.value || 1);
  const image = el.newImage.value.trim();
  const accept = el.newAccept.value.split(",").map(s => s.trim()).filter(Boolean);

  if (!prompt || !answer || !clue || !english || !explanation || !image) {
    el.adminFeedback.textContent = "Please complete all required fields, including the image path.";
    return;
  }

  const custom = loadCustomData();
  const existing = Object.values(data).flat();
  const nextId = Math.max(...existing.map(i => i.id), 0) + 1;
  const item = { id: nextId, prompt, answer, clue, english, explanation, difficulty, image, accept };

  if (!Array.isArray(custom[category])) custom[category] = [];
  custom[category].push(item);
  saveCustomData(custom);

  data = mergedData();
  state.pool = shuffle(data[state.category] || []);
  saveState();
  render();

  ["newPrompt","newAnswer","newClue","newEnglish","newExplanation","newImage","newAccept"].forEach(key => el[key].value = "");
  el.adminFeedback.textContent = "New item added and saved in this browser.";
}
function exportTeacherContent(){
  const blob = new Blob([JSON.stringify(loadCustomData(), null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "mutaurosiri_teacher_content.json";
  a.click();
  URL.revokeObjectURL(a.href);
}
function unlockAdmin(){
  const pin = el.adminPin.value.trim();
  if (pin === getTeacherPin()) {
    el.adminLocked.classList.add("hidden");
    el.adminPanel.classList.remove("hidden");
    el.pinFeedback.textContent = "";
  } else {
    el.pinFeedback.textContent = "Incorrect PIN.";
  }
}
function changePin(){
  const nextPin = prompt("Enter a new teacher PIN:");
  if (!nextPin) return;
  setTeacherPin(nextPin.trim());
  el.adminFeedback.textContent = "Teacher PIN changed.";
}

document.getElementById("hintBtn").addEventListener("click", () => {
  state.showHint = true;
  saveState();
  render();
});
document.getElementById("speakBtn").addEventListener("click", () => speak(currentItem().prompt));
document.getElementById("speakAnsBtn").addEventListener("click", () => speak(currentItem().answer));
document.getElementById("submitBtn").addEventListener("click", submitAnswer);
document.getElementById("skipBtn").addEventListener("click", moveNext);
document.getElementById("resetBtn").addEventListener("click", resetGame);
document.getElementById("answerInput").addEventListener("keydown", e => {
  if (e.key === "Enter") submitAnswer();
});
document.getElementById("unlockAdminBtn").addEventListener("click", unlockAdmin);
document.getElementById("addItemBtn").addEventListener("click", addTeacherItem);
document.getElementById("exportBtn").addEventListener("click", exportTeacherContent);
document.getElementById("changePinBtn").addEventListener("click", changePin);
window.moveNext = moveNext;

// Firebase-ready note:
// To move from localStorage to Firebase, replace loadCustomData/saveCustomData/saveState
// with Firestore reads and writes, then call render() after syncing.

window.speechSynthesis?.addEventListener?.("voiceschanged", () => {});

ensurePool();
saveState();
render();