"use strict";

/* ============================================================
   Costanti e riferimenti
   ============================================================ */

const STORAGE_KEY = "scheda-palestra-v1";
const BASE_TITLE = "Scheda Palestra · Routine settimanale";
const TIMER_CIRC = 2 * Math.PI * 20;
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const els = {
  weekTabs: document.getElementById("weekTabs"),
  dayPanel: document.getElementById("dayPanel"),
  weekWidget: document.getElementById("weekWidget"),
  weekPct: document.getElementById("weekPct"),
  weekRing: document.getElementById("weekRing"),
  setsDone: document.getElementById("setsDone"),
  setsTotal: document.getElementById("setsTotal"),
  daysDone: document.getElementById("daysDone"),
  todayLabel: document.getElementById("todayLabel"),
  netPill: document.getElementById("netPill"),
  netText: document.getElementById("netText"),
  soundBtn: document.getElementById("soundBtn"),
  themeBtn: document.getElementById("themeBtn"),
  menuBtn: document.getElementById("menuBtn"),
  menu: document.getElementById("menu"),
  exportBtn: document.getElementById("exportBtn"),
  importBtn: document.getElementById("importBtn"),
  printBtn: document.getElementById("printBtn"),
  autoTimerBtn: document.getElementById("autoTimerBtn"),
  resetWeekBtn: document.getElementById("resetWeekBtn"),
  installBtn: document.getElementById("installBtn"),
  importFile: document.getElementById("importFile"),
  confirmDialog: document.getElementById("confirmDialog"),
  confirmTitle: document.getElementById("confirmTitle"),
  confirmMessage: document.getElementById("confirmMessage"),
  confirmIcon: document.getElementById("confirmIcon"),
  confirmOk: document.getElementById("confirmOk"),
  mediaDialog: document.getElementById("mediaDialog"),
  mediaClose: document.getElementById("mediaClose"),
  mediaKicker: document.getElementById("mediaKicker"),
  mediaTitle: document.getElementById("mediaTitle"),
  mediaSub: document.getElementById("mediaSub"),
  mediaStage: document.getElementById("mediaStage"),
  mediaFrames: document.getElementById("mediaFrames"),
  mediaVideoWrap: document.getElementById("mediaVideoWrap"),
  mediaVideo: document.getElementById("mediaVideo"),
  mediaEmpty: document.getElementById("mediaEmpty"),
  mediaToggle: document.getElementById("mediaToggle"),
  mediaBadge: document.getElementById("mediaBadge"),
  mediaTabImages: document.getElementById("mediaTabImages"),
  mediaTabVideo: document.getElementById("mediaTabVideo"),
  mediaCredit: document.getElementById("mediaCredit"),
  mediaTags: document.getElementById("mediaTags"),
  mediaTip: document.getElementById("mediaTip"),
  mediaSource: document.getElementById("mediaSource"),
  mediaSearch: document.getElementById("mediaSearch"),
  timerDock: document.getElementById("timerDock"),
  timerRing: document.getElementById("timerRing"),
  timerKicker: document.getElementById("timerKicker"),
  timerLabel: document.getElementById("timerLabel"),
  timerTime: document.getElementById("timerTime"),
  timerMinus: document.getElementById("timerMinus"),
  timerPlus: document.getElementById("timerPlus"),
  timerToggle: document.getElementById("timerToggle"),
  timerClose: document.getElementById("timerClose"),
  toasts: document.getElementById("toasts"),
  printView: document.getElementById("printView")
};

let state = loadState();
let activeDay = todayProgramDay();
let confirmAction = null;
let saveHandle = null;
let storageWarned = false;
let deferredInstallPrompt = null;
let audioCtx = null;

const timer = {
  active: false,
  running: false,
  finished: false,
  totalMs: 0,
  remainingMs: 0,
  endAt: 0,
  intervalId: null,
  hideId: null,
  exId: null,
  label: ""
};

const media = {
  exerciseId: null,
  item: null,
  frames: [],
  index: 0,
  playing: false,
  intervalId: null,
  mode: "images",
  videoLoaded: false
};

/* ============================================================
   Stato e persistenza
   ============================================================ */

function defaultState() {
  const days = {};

  PROGRAM.forEach((day) => {
    if (day.type === "workout") {
      days[day.id] = {
        note: "",
        sets: Object.fromEntries(
          day.exercises.map((exercise) => [exercise.id, Array(exercise.sets).fill(false)])
        ),
        weights: Object.fromEntries(
          day.exercises.map((exercise) => [exercise.id, ""])
        )
      };
    } else {
      days[day.id] = { note: "", course: "", done: false };
    }
  });

  return {
    version: 1,
    updatedAt: null,
    settings: { theme: "dark", sound: true, autoTimer: true },
    days
  };
}

function normalizeWeight(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    value = String(value);
  }
  if (typeof value !== "string") return "";
  const clean = value.trim().replace(",", ".");
  return /^\d{0,4}(\.\d{0,2})?$/.test(clean) ? clean.slice(0, 8) : "";
}

function normalizeState(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== "object") return base;

  if (raw.settings && typeof raw.settings === "object") {
    if (raw.settings.theme === "light" || raw.settings.theme === "dark") {
      base.settings.theme = raw.settings.theme;
    }
    if (typeof raw.settings.sound === "boolean") {
      base.settings.sound = raw.settings.sound;
    }
    if (typeof raw.settings.autoTimer === "boolean") {
      base.settings.autoTimer = raw.settings.autoTimer;
    }
  }

  if (!raw.days || typeof raw.days !== "object") return base;

  PROGRAM.forEach((day) => {
    const source = raw.days[day.id] || raw.days[String(day.id)];
    if (!source || typeof source !== "object") return;

    const target = base.days[day.id];
    if (typeof source.note === "string") {
      target.note = source.note.slice(0, 2000);
    }

    if (day.type === "workout") {
      const sourceSets = source.sets && typeof source.sets === "object" ? source.sets : {};
      const sourceWeights =
        source.weights && typeof source.weights === "object" ? source.weights : {};

      day.exercises.forEach((exercise) => {
        const storedSets = sourceSets[exercise.id];
        if (Array.isArray(storedSets)) {
          target.sets[exercise.id] = Array.from(
            { length: exercise.sets },
            (_, index) => storedSets[index] === true
          );
        }
        target.weights[exercise.id] = normalizeWeight(sourceWeights[exercise.id]);
      });
    } else {
      target.course = typeof source.course === "string" ? source.course.slice(0, 80) : "";
      target.done = source.done === true;
    }
  });

  return base;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return normalizeState(JSON.parse(raw));
  } catch (error) {
    return defaultState();
  }
}

function saveNow() {
  state.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    if (!storageWarned) {
      storageWarned = true;
      toast("Il salvataggio locale non è disponibile. Esporta un backup per non perdere i dati.", "error");
    }
  }
}

function saveSoon() {
  window.clearTimeout(saveHandle);
  saveHandle = window.setTimeout(saveNow, 350);
}

/* ============================================================
   Utility
   ============================================================ */

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[character];
  });
}

function icon(name, className = "") {
  return `<svg class="icon ${className}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
}

function pad2(number) {
  return String(number).padStart(2, "0");
}

function capitalise(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function todayProgramDay() {
  const day = new Date().getDay();
  return day === 0 ? 7 : day;
}

function dayById(id) {
  return PROGRAM.find((day) => day.id === Number(id));
}

function formatToday() {
  return capitalise(
    new Date().toLocaleDateString("it-IT", {
      weekday: "long",
      day: "numeric",
      month: "long"
    })
  );
}

function formatTimer(ms) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  return `${pad2(Math.floor(totalSeconds / 60))}:${pad2(totalSeconds % 60)}`;
}

function estimateMinutes(day) {
  const seconds =
    day.exercises.reduce(
      (total, exercise) => total + exercise.sets * (exercise.rest + 25),
      0
    ) + 8 * 60;
  return Math.max(20, Math.round(seconds / 300) * 5);
}

function dayStats(day) {
  if (day.type === "workout") {
    let total = 0;
    let done = 0;
    const stored = state.days[day.id];

    day.exercises.forEach((exercise) => {
      total += exercise.sets;
      const sets = stored.sets[exercise.id] || [];
      for (let index = 0; index < exercise.sets; index += 1) {
        if (sets[index]) done += 1;
      }
    });

    return {
      done,
      total,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
      complete: total > 0 && done === total
    };
  }

  const done = state.days[day.id].done ? 1 : 0;
  return { done, total: 1, pct: done ? 100 : 0, complete: Boolean(done) };
}

function weekStats() {
  let done = 0;
  let total = 0;
  let setsDone = 0;
  let setsTotal = 0;
  let daysDone = 0;

  PROGRAM.forEach((day) => {
    const stats = dayStats(day);
    done += stats.done;
    total += stats.total;
    if (day.type === "workout") {
      setsDone += stats.done;
      setsTotal += stats.total;
    }
    if (stats.complete) daysDone += 1;
  });

  return {
    done,
    total,
    pct: total > 0 ? Math.round((done / total) * 100) : 0,
    setsDone,
    setsTotal,
    daysDone
  };
}

/* ============================================================
   Render: tab settimanali
   ============================================================ */

function renderTabs() {
  const today = todayProgramDay();

  els.weekTabs.innerHTML = PROGRAM.map((day) => {
    const stats = dayStats(day);
    const selected = day.id === activeDay;
    const dotClass = stats.complete
      ? "is-complete"
      : stats.pct > 0
        ? "is-partial"
        : "";
    const label = `Giorno ${day.id}, ${day.name}, ${stats.pct}% completato${day.id === today ? ", oggi" : ""}`;

    return `
      <button
        type="button"
        class="day-tab${day.id === today ? " is-today" : ""}"
        role="tab"
        aria-selected="${selected}"
        aria-controls="dayPanel"
        aria-label="${escapeHtml(label)}"
        tabindex="${selected ? "0" : "-1"}"
        data-day="${day.id}"
      >
        <span class="tab-top">
          <span class="tab-weekday">${escapeHtml(day.short)}</span>
          <span class="tab-dot ${dotClass}" aria-hidden="true"></span>
        </span>
        <span class="tab-num">${pad2(day.id)}</span>
        <span class="tab-name">${escapeHtml(day.name)}</span>
        <span class="tab-track" aria-hidden="true"><i style="width:${stats.pct}%"></i></span>
      </button>
    `;
  }).join("");
}

function updateTabSelection() {
  $$(".day-tab", els.weekTabs).forEach((tab) => {
    const selected = Number(tab.dataset.day) === activeDay;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });
}

function updateTabsProgress() {
  const today = todayProgramDay();

  $$(".day-tab", els.weekTabs).forEach((tab) => {
    const day = dayById(tab.dataset.day);
    if (!day) return;
    const stats = dayStats(day);
    const dot = $(".tab-dot", tab);
    const track = $(".tab-track i", tab);

    dot.classList.toggle("is-complete", stats.complete);
    dot.classList.toggle("is-partial", stats.pct > 0 && !stats.complete);
    track.style.width = `${stats.pct}%`;

    tab.setAttribute(
      "aria-label",
      `Giorno ${day.id}, ${day.name}, ${stats.pct}% completato${day.id === today ? ", oggi" : ""}`
    );
  });
}

/* ============================================================
   Render: intestazione giornata
   ============================================================ */

function heroHTML(day, stats) {
  const isToday = day.id === todayProgramDay();
  let badges = "";

  if (day.type === "workout") {
    const totalSets = day.exercises.reduce((sum, exercise) => sum + exercise.sets, 0);
    badges = `
      <span class="hero-badge">${icon("dumbbell")} ${day.exercises.length} esercizi</span>
      <span class="hero-badge">${totalSets} serie</span>
      <span class="hero-badge">${icon("clock")} ~${estimateMinutes(day)} min</span>
    `;
  } else if (day.type === "course") {
    badges = `
      <span class="hero-badge">${icon("flame")} Corso FitActive</span>
      <span class="hero-badge">${icon("clock")} 45-60 min</span>
    `;
  } else {
    badges = `
      <span class="hero-badge">${icon("moon")} Recupero</span>
      <span class="hero-badge">${icon("calendar")} ${escapeHtml(day.weekday)}</span>
    `;
  }

  if (isToday) {
    badges += `<span class="hero-badge today-badge">oggi</span>`;
  }

  const scoreLabel = day.type === "workout" ? "completato" : "giornata";
  const scoreSub =
    day.type === "workout"
      ? `${stats.done} / ${stats.total} serie`
      : stats.complete
        ? "completata"
        : "da completare";

  const progressText =
    day.type === "workout"
      ? `<b id="daySetsCount">${stats.done}</b> / ${stats.total} serie · <span id="dayPctSmall">${stats.pct}%</span>`
      : stats.complete
        ? "Giornata completata"
        : "Giornata da completare";

  const context =
    day.type === "workout"
      ? "Sala attrezzi"
      : day.type === "course"
        ? "FitActive"
        : "Recupero";

  return `
    <div class="day-hero">
      <span class="hero-watermark" aria-hidden="true">${pad2(day.id)}</span>
      <div class="day-hero-inner">
        <div class="day-hero-main">
          <div class="eyebrow">
            <span class="eyebrow-badge">Giorno ${pad2(day.id)}</span>
            ${escapeHtml(day.weekday)} · ${context}
          </div>
          <h1 class="day-title" id="dayTitle">${escapeHtml(day.name)}</h1>
          <p class="day-focus">${escapeHtml(day.focus)}</p>
          <div class="hero-badges">${badges}</div>
        </div>
        <div class="day-score">
          <span class="score-num"><b id="dayPct">${stats.pct}</b><span>%</span></span>
          <span class="score-label">${scoreLabel}</span>
          <span class="score-sub" id="dayScoreSub">${scoreSub}</span>
        </div>
      </div>
      <div class="day-progress">
        <span class="day-progress-text" id="dayProgressText">${progressText}</span>
        <div class="progress-track" aria-hidden="true"><i id="dayBar" style="width:${stats.pct}%"></i></div>
      </div>
    </div>
  `;
}

function warmupHTML() {
  return `
    <div class="warmup">
      <span class="warmup-icon">${icon("flame")}</span>
      <div class="warmup-copy">
        <b>Prima di iniziare · 5-10 minuti</b>
        <span>Camminata veloce, cyclette o ellittica, poi mobilità articolare per spalle, anche e ginocchia.</span>
      </div>
    </div>
  `;
}

function exerciseCardHTML(exercise, index) {
  const stored = state.days[activeDay];
  const sets = stored.sets[exercise.id] || [];
  const isDone = sets.length > 0 && sets.every(Boolean);
  const weight = escapeHtml(stored.weights[exercise.id] || "");

  const chips = Array.from({ length: exercise.sets }, (_, setIndex) => {
    const checked = Boolean(sets[setIndex]);
    return `
      <button
        type="button"
        class="set-chip${checked ? " is-done" : ""}"
        data-set="${setIndex}"
        data-ex="${exercise.id}"
        aria-pressed="${checked}"
        aria-label="Serie ${setIndex + 1} di ${escapeHtml(exercise.name)}"
      >${setIndex + 1}</button>
    `;
  }).join("");

  const muscles = exercise.muscles
    .map((muscle) => `<span class="tag">${escapeHtml(muscle)}</span>`)
    .join("");

  const hasMedia = Boolean(EXERCISE_MEDIA[exercise.id]);

  return `
    <article class="exercise${isDone ? " is-done" : ""}${hasMedia ? " has-media" : ""}" data-ex-card="${exercise.id}" data-done="${isDone ? "1" : "0"}"${hasMedia ? ` data-media="${exercise.id}"` : ""}>
      <div class="ex-main">
        <div class="ex-top">
          <span class="ex-num">${pad2(index + 1)}</span>
          <div class="ex-title">
            <h3>${escapeHtml(exercise.name)}${exercise.alt ? ` <em>${escapeHtml(exercise.alt)}</em>` : ""}</h3>
            <div class="ex-tags">
              ${muscles}
              <span class="tag tag-accent">${escapeHtml(exercise.setsLabel || exercise.sets)} × ${escapeHtml(exercise.reps)}</span>
              <span class="tag tag-rest">${icon("clock")} ${escapeHtml(exercise.restLabel)}</span>
            </div>
            ${hasMedia ? `<button type="button" class="media-btn" data-media-open="${exercise.id}" aria-label="Guarda l'esecuzione di ${escapeHtml(exercise.name)}">${icon("play")} Guarda esecuzione</button>` : ""}
          </div>
          <span class="done-badge">${icon("check")} Fatto</span>
        </div>
        <p class="ex-note">${escapeHtml(exercise.note)}</p>
      </div>
      <div class="ex-side">
        <div class="sets-row">
          <span class="micro-label">Serie</span>
          <div class="sets" role="group" aria-label="Serie di ${escapeHtml(exercise.name)}">${chips}</div>
        </div>
        <div class="ex-actions">
          <label class="weight-field" title="Carico usato per ${escapeHtml(exercise.name)}">
            <input
              type="number"
              inputmode="decimal"
              min="0"
              step="0.5"
              max="9999"
              placeholder="—"
              value="${weight}"
              data-weight="${exercise.id}"
              aria-label="Carico in kg per ${escapeHtml(exercise.name)}"
            >
            <span>kg</span>
          </label>
          <button
            type="button"
            class="rest-btn"
            data-rest="${exercise.id}"
            title="Avvia recupero di ${escapeHtml(exercise.restLabel)}"
          >${icon("clock")}<span>${exercise.rest}</span>s</button>
        </div>
      </div>
    </article>
  `;
}

function notesHTML(day) {
  const note = escapeHtml(state.days[day.id].note || "");
  return `
    <div class="day-foot">
      <label class="notes-field" for="dayNote">
        <span class="field-label">Note della sessione</span>
        <textarea id="dayNote" data-day-note rows="2" maxlength="2000" placeholder="Carichi, sensazioni, come ti sei sentito...">${note}</textarea>
      </label>
      <button type="button" class="btn ghost-danger" data-reset-day>${icon("rotate")} Azzera ${day.type === "workout" ? "giorno" : "giornata"}</button>
    </div>
  `;
}

function courseHTML(day) {
  const stored = state.days[day.id];
  const standardNames = day.courses.map((course) => course.name);
  const customValue =
    stored.course && !standardNames.includes(stored.course)
      ? escapeHtml(stored.course)
      : "";

  const cards = day.courses
    .map((course) => {
      const selected = stored.course === course.name;
      return `
        <button
          type="button"
          class="course-card"
          data-course="${escapeHtml(course.name)}"
          aria-pressed="${selected}"
        >
          <span class="course-icon">${icon(course.icon)}</span>
          <span class="course-name">${escapeHtml(course.name)}</span>
          <span class="course-desc">${escapeHtml(course.desc)}</span>
          <span class="course-check" aria-hidden="true">${icon("check")}</span>
        </button>
      `;
    })
    .join("");

  const doneCopy = stored.done
    ? `Attività registrata${stored.course ? ` · ${escapeHtml(stored.course)}` : ""}.`
    : "Attiva quando hai concluso il corso o l'attività.";

  return `
    <div class="section-label">Scegli il corso</div>
    <div class="course-grid" role="group" aria-label="Corsi FitActive">
      ${cards}
    </div>
    <div class="custom-course">
      <label class="field-label" for="customCourse">Altro corso o attività</label>
      <div class="custom-course-row">
        <input
          class="text-field"
          id="customCourse"
          data-custom-course
          type="text"
          maxlength="80"
          placeholder="Es. Acqua Gym, camminata veloce, corso libero..."
          value="${customValue}"
        >
      </div>
      <p class="custom-course-note">Puoi scegliere un corso dal palinsesto FitActive oppure scrivere un'attività diversa.</p>
    </div>
    <div class="complete-card${stored.done ? " is-done" : ""}">
      <div class="complete-copy">
        <b>Giornata completata</b>
        <span>${doneCopy}</span>
      </div>
      <button
        type="button"
        class="switch"
        data-toggle-day
        aria-pressed="${stored.done}"
        aria-label="Segna la giornata come completata"
      ></button>
    </div>
    ${notesHTML(day)}
  `;
}

function restHTML(day) {
  const stored = state.days[day.id];
  const doneCopy = stored.done
    ? "Riposo registrato. Il recupero è parte dell'allenamento."
    : "Attiva quando hai concluso la giornata di recupero.";

  return `
    <div class="rest-panel">
      <div class="rest-orbit">${icon("moon")}</div>
      <h3>${escapeHtml(day.restTitle)}</h3>
      <p>${escapeHtml(day.restText)}</p>
      <span class="rest-tag">${icon("calendar")} ${escapeHtml(day.weekday)} · Giorno ${pad2(day.id)}</span>
      <div class="complete-card${stored.done ? " is-done" : ""}">
        <div class="complete-copy">
          <b>Giornata completata</b>
          <span>${doneCopy}</span>
        </div>
        <button
          type="button"
          class="switch"
          data-toggle-day
          aria-pressed="${stored.done}"
          aria-label="Segna il giorno di riposo come completato"
        ></button>
      </div>
    </div>
    ${notesHTML(day)}
  `;
}

function renderDay() {
  const day = dayById(activeDay);
  if (!day) return;
  const stats = dayStats(day);

  let body = "";
  if (day.type === "workout") {
    body = `
      ${warmupHTML()}
      <div class="exercise-list">
        ${day.exercises.map((exercise, index) => exerciseCardHTML(exercise, index)).join("")}
      </div>
      ${notesHTML(day)}
    `;
  } else if (day.type === "course") {
    body = courseHTML(day);
  } else {
    body = restHTML(day);
  }

  els.dayPanel.innerHTML = `<div class="day-panel">${heroHTML(day, stats)}${body}</div>`;
  updateRestButtons();
}

/* ============================================================
   Aggiornamenti progressi
   ============================================================ */

function updateWeekUI() {
  const stats = weekStats();

  els.weekPct.textContent = `${stats.pct}%`;
  els.weekRing.style.strokeDashoffset = String(TIMER_CIRC * (1 - stats.pct / 100));
  els.weekWidget.setAttribute("title", `Progresso settimanale: ${stats.pct}%`);
  els.weekWidget.setAttribute("aria-label", `Progresso settimanale: ${stats.pct}%`);

  els.setsDone.textContent = String(stats.setsDone);
  els.setsTotal.textContent = String(stats.setsTotal);
  els.daysDone.textContent = String(stats.daysDone);

  updateTabsProgress();
}

function refreshDayStats(day) {
  const stats = dayStats(day);

  const pctEl = document.getElementById("dayPct");
  if (pctEl) pctEl.textContent = String(stats.pct);

  const bar = document.getElementById("dayBar");
  if (bar) bar.style.width = `${stats.pct}%`;

  if (day.type === "workout") {
    const count = document.getElementById("daySetsCount");
    if (count) count.textContent = String(stats.done);
    const pctSmall = document.getElementById("dayPctSmall");
    if (pctSmall) pctSmall.textContent = `${stats.pct}%`;
    const sub = document.getElementById("dayScoreSub");
    if (sub) sub.textContent = `${stats.done} / ${stats.total} serie`;
  } else {
    const text = document.getElementById("dayProgressText");
    if (text) text.textContent = stats.complete ? "Giornata completata" : "Giornata da completare";
    const sub = document.getElementById("dayScoreSub");
    if (sub) sub.textContent = stats.complete ? "completata" : "da completare";
  }

  updateWeekUI();
}

/* ============================================================
   Toast
   ============================================================ */

function toast(message, type = "check") {
  const element = document.createElement("div");
  element.className = `toast${type === "error" ? " is-error" : ""}`;
  element.innerHTML = `${icon(type === "error" ? "info" : type)}<span>${escapeHtml(message)}</span>`;
  els.toasts.appendChild(element);

  window.setTimeout(() => {
    element.classList.add("is-leaving");
    window.setTimeout(() => element.remove(), 220);
  }, 3200);
}

/* ============================================================
   Timer di recupero
   ============================================================ */

function ensureAudio() {
  if (!state.settings.sound) return;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  } catch (error) {
    audioCtx = null;
  }
}

function beep() {
  if (!state.settings.sound) return;
  ensureAudio();
  if (!audioCtx) return;

  try {
    const now = audioCtx.currentTime;
    [0, 0.23, 0.46].forEach((offset, index) => {
      const oscillator = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = index === 2 ? 1046 : 880;
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.16, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18);
      oscillator.connect(gain);
      gain.connect(audioCtx.destination);
      oscillator.start(now + offset);
      oscillator.stop(now + offset + 0.2);
    });
  } catch (error) {
    /* Audio non disponibile: il timer resta comunque utilizzabile. */
  }
}

function vibrate() {
  try {
    if (navigator.vibrate) {
      navigator.vibrate([180, 80, 180, 80, 260]);
    }
  } catch (error) {
    /* Vibrazione non supportata. */
  }
}

function updateRestButtons() {
  $$(".rest-btn").forEach((button) => {
    const active =
      timer.active &&
      !timer.finished &&
      button.dataset.rest === timer.exId;
    button.classList.toggle("is-active", active);
  });
}

function updateTimerUI() {
  if (!timer.active) return;

  const remaining = Math.max(0, timer.remainingMs);
  const fraction = timer.totalMs > 0 ? Math.max(0, Math.min(1, remaining / timer.totalMs)) : 0;

  els.timerTime.textContent = formatTimer(remaining);
  els.timerLabel.textContent = timer.label || "Recupero";
  els.timerRing.style.strokeDashoffset = String(TIMER_CIRC * (1 - fraction));
  els.timerKicker.textContent = timer.finished
    ? "Completato"
    : timer.running
      ? "Recupero"
      : "In pausa";

  els.timerDock.classList.toggle("is-finished", timer.finished);
  els.timerMinus.disabled = timer.finished;
  els.timerPlus.disabled = timer.finished;

  if (timer.finished) {
    els.timerToggle.innerHTML = icon("rotate");
    els.timerToggle.setAttribute("aria-label", "Ripeti il recupero");
    els.timerToggle.title = "Ripeti";
  } else if (timer.running) {
    els.timerToggle.innerHTML = icon("pause");
    els.timerToggle.setAttribute("aria-label", "Metti in pausa");
    els.timerToggle.title = "Pausa";
  } else {
    els.timerToggle.innerHTML = icon("play");
    els.timerToggle.setAttribute("aria-label", "Riprendi il recupero");
    els.timerToggle.title = "Riprendi";
  }

  if (timer.running) {
    document.title = `${formatTimer(remaining)} · Recupero`;
  } else if (!timer.finished) {
    document.title = BASE_TITLE;
  }
}

function timerTick() {
  if (!timer.active || !timer.running) return;

  timer.remainingMs = Math.max(0, timer.endAt - Date.now());
  if (timer.remainingMs <= 0) {
    finishTimer();
    return;
  }
  updateTimerUI();
}

function startTimerInterval() {
  window.clearInterval(timer.intervalId);
  timer.intervalId = window.setInterval(timerTick, 200);
}

function startRest(seconds, exerciseId, label) {
  ensureAudio();
  window.clearInterval(timer.intervalId);
  window.clearTimeout(timer.hideId);

  timer.active = true;
  timer.running = true;
  timer.finished = false;
  timer.totalMs = Math.max(5, Math.round(Number(seconds) || 60)) * 1000;
  timer.remainingMs = timer.totalMs;
  timer.endAt = Date.now() + timer.remainingMs;
  timer.exId = exerciseId;
  timer.label = label;

  els.timerDock.hidden = false;
  document.body.classList.add("timer-open");
  window.requestAnimationFrame(() => {
    els.timerDock.classList.add("is-visible");
  });

  startTimerInterval();
  updateTimerUI();
  updateRestButtons();
}

function finishTimer() {
  window.clearInterval(timer.intervalId);
  timer.intervalId = null;
  timer.running = false;
  timer.finished = true;
  timer.remainingMs = 0;

  updateTimerUI();
  updateRestButtons();
  beep();
  vibrate();
  document.title = BASE_TITLE;
  toast("Recupero terminato. Si riparte!", "check");

  window.clearTimeout(timer.hideId);
  timer.hideId = window.setTimeout(() => {
    if (timer.active && timer.finished) closeTimer();
  }, 12000);
}

function toggleTimer() {
  if (!timer.active) return;

  if (timer.finished) {
    startRest(Math.round(timer.totalMs / 1000), timer.exId, timer.label);
    return;
  }

  if (timer.running) {
    timer.remainingMs = Math.max(0, timer.endAt - Date.now());
    if (timer.remainingMs <= 0) {
      finishTimer();
      return;
    }
    timer.running = false;
    window.clearInterval(timer.intervalId);
    timer.intervalId = null;
    updateTimerUI();
    updateRestButtons();
    document.title = BASE_TITLE;
    return;
  }

  timer.running = true;
  timer.endAt = Date.now() + Math.max(0, timer.remainingMs);
  startTimerInterval();
  updateTimerUI();
  updateRestButtons();
}

function adjustTimer(deltaSeconds) {
  if (!timer.active || timer.finished) return;

  const delta = deltaSeconds * 1000;

  if (delta > 0) {
    timer.totalMs += delta;
    if (timer.running) {
      timer.endAt += delta;
    } else {
      timer.remainingMs += delta;
    }
    updateTimerUI();
    return;
  }

  const reduce = Math.min(
    Math.abs(delta),
    Math.max(0, timer.totalMs - 5000)
  );
  if (reduce <= 0) return;

  timer.totalMs -= reduce;

  if (timer.running) {
    timer.endAt -= reduce;
    timer.remainingMs = Math.max(0, timer.endAt - Date.now());
    if (timer.remainingMs <= 0) {
      finishTimer();
      return;
    }
  } else {
    timer.remainingMs = Math.max(0, timer.remainingMs - reduce);
    if (timer.remainingMs <= 0) {
      finishTimer();
      return;
    }
  }

  updateTimerUI();
}

function closeTimer() {
  window.clearInterval(timer.intervalId);
  window.clearTimeout(timer.hideId);
  timer.intervalId = null;
  timer.hideId = null;
  timer.active = false;
  timer.running = false;
  timer.finished = false;
  timer.remainingMs = 0;
  timer.exId = null;

  els.timerDock.classList.remove("is-visible", "is-finished");
  document.body.classList.remove("timer-open");
  document.title = BASE_TITLE;

  timer.hideId = window.setTimeout(() => {
    if (!timer.active) {
      els.timerDock.hidden = true;
      els.timerDock.classList.remove("is-visible", "is-finished");
    }
  }, 280);

  updateRestButtons();
}

/* ============================================================
   Dimostrazioni esercizi
   ============================================================ */

function openMedia(exerciseId) {
  const day = dayById(activeDay);
  if (!day || day.type !== "workout") return;

  const exercise = day.exercises.find((item) => item.id === exerciseId);
  const item = exercise ? EXERCISE_MEDIA[exercise.id] : null;
  if (!exercise || !item) {
    toast("Dimostrazione non disponibile per questo esercizio.", "info");
    return;
  }

  closeMedia();
  media.exerciseId = exerciseId;
  media.item = item;
  media.frames = (item.images || []).filter(Boolean);
  media.index = 0;
  media.playing = false;
  media.mode = "images";
  media.videoLoaded = false;

  els.mediaKicker.textContent = "Esecuzione · dimostrazione";
  els.mediaTitle.textContent = exercise.name;
  els.mediaSub.textContent = `${exercise.alt ? `${exercise.alt} · ` : ""}${exercise.muscles.join(" · ")}`;
  els.mediaTags.innerHTML = [
    `<span class="tag tag-accent">${escapeHtml(exercise.setsLabel || exercise.sets)} × ${escapeHtml(exercise.reps)}</span>`,
    `<span class="tag tag-rest">${icon("clock")} ${escapeHtml(exercise.restLabel)}</span>`,
    ...exercise.muscles.map((muscle) => `<span class="tag">${escapeHtml(muscle)}</span>`)
  ].join("");
  els.mediaTip.textContent = exercise.note;
  els.mediaCredit.textContent = item.credit || "";

  if (item.source) {
    els.mediaSource.href = item.source;
    els.mediaSource.hidden = false;
  } else {
    els.mediaSource.removeAttribute("href");
    els.mediaSource.hidden = true;
  }

  els.mediaSearch.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${exercise.name} esecuzione esercizio`
  )}`;

  els.mediaTabVideo.hidden = !item.video;
  els.mediaTabImages.classList.add("is-active");
  els.mediaTabVideo.classList.remove("is-active");
  els.mediaTabImages.setAttribute("aria-selected", "true");
  els.mediaTabVideo.setAttribute("aria-selected", "false");

  buildMediaFrames();
  showMediaMode("images");
  els.mediaDialog.showModal();
  window.requestAnimationFrame(() => els.mediaClose.focus({ preventScroll: true }));
}

function buildMediaFrames() {
  els.mediaFrames.innerHTML = "";
  els.mediaVideoWrap.hidden = true;
  els.mediaEmpty.hidden = true;

  if (!media.frames.length) {
    els.mediaFrames.hidden = true;
    els.mediaToggle.hidden = true;
    els.mediaBadge.hidden = true;
    showMediaEmpty("Nessuna immagine disponibile. Usa il pulsante qui sotto per cercare un video dimostrativo.");
    return;
  }

  els.mediaFrames.hidden = false;
  media.frames.forEach((src, index) => {
    const image = document.createElement("img");
    image.className = `media-frame${index === 0 ? " is-active" : ""}`;
    image.src = src;
    image.alt = index === 0 ? "Posizione iniziale" : "Posizione finale";
    image.decoding = "async";
    els.mediaFrames.appendChild(image);
  });

  const animated = media.frames.length > 1;
  const isGif = media.frames.length === 1 && /\.gif(?:$|\?)/i.test(media.frames[0]);
  els.mediaBadge.hidden = false;
  els.mediaBadge.textContent = animated ? `${media.frames.length} fasi` : isGif ? "Animazione" : "Foto demo";

  startMediaAnimation(!REDUCED_MOTION);
}

function startMediaAnimation(play = true) {
  stopMediaAnimation();
  media.playing = play && media.frames.length > 1;
  updateMediaToggle();

  if (!media.playing) return;

  media.intervalId = window.setInterval(() => {
    const frames = $$(".media-frame", els.mediaFrames);
    if (frames.length < 2) return;
    frames[media.index].classList.remove("is-active");
    media.index = (media.index + 1) % frames.length;
    frames[media.index].classList.add("is-active");
  }, 1100);
}

function stopMediaAnimation() {
  if (media.intervalId) {
    window.clearInterval(media.intervalId);
    media.intervalId = null;
  }
  media.playing = false;
}

function updateMediaToggle() {
  const available = media.frames.length > 1 && media.mode === "images";
  els.mediaToggle.hidden = !available;
  if (!available) return;

  els.mediaToggle.innerHTML = icon(media.playing ? "pause" : "play");
  els.mediaToggle.setAttribute(
    "aria-label",
    media.playing ? "Metti in pausa l'animazione" : "Avvia l'animazione"
  );
  els.mediaToggle.title = media.playing ? "Pausa" : "Riproduci";
}

function toggleMediaAnimation() {
  if (media.playing) {
    startMediaAnimation(false);
  } else {
    startMediaAnimation(true);
  }
}

function showMediaMode(mode) {
  const isVideo = mode === "video";
  media.mode = mode;

  els.mediaTabImages.classList.toggle("is-active", !isVideo);
  els.mediaTabVideo.classList.toggle("is-active", isVideo);
  els.mediaTabImages.setAttribute("aria-selected", String(!isVideo));
  els.mediaTabVideo.setAttribute("aria-selected", String(isVideo));

  if (isVideo) {
    stopMediaAnimation();
    els.mediaFrames.hidden = true;
    els.mediaToggle.hidden = true;
    els.mediaBadge.hidden = true;
    els.mediaEmpty.hidden = true;
    prepareMediaVideo();
    return;
  }

  stopMediaVideo();
  els.mediaVideoWrap.hidden = true;
  els.mediaFrames.hidden = media.frames.length === 0;
  els.mediaEmpty.hidden = media.frames.length > 0;
  if (media.frames.length > 1) {
    startMediaAnimation(true);
  } else {
    updateMediaToggle();
  }
}

function prepareMediaVideo() {
  if (!media.item || !media.item.video) {
    showMediaEmpty("Video non disponibile per questo esercizio. Scorri le immagini o cerca un video online.");
    return;
  }

  if (!navigator.onLine) {
    showMediaEmpty("Sei offline: il video dimostrativo richiede una connessione. Le immagini restano disponibili anche senza rete.");
    return;
  }

  const video = els.mediaVideo;
  els.mediaVideoWrap.hidden = false;

  if (!media.videoLoaded) {
    video.src = media.item.video;
    media.videoLoaded = true;
  }

  const attempt = video.play();
  if (attempt && typeof attempt.catch === "function") {
    attempt.catch(() => {
      /* Se il browser blocca l'autoplay, restano visibili i controlli del lettore. */
    });
  }
}

function showMediaEmpty(message) {
  els.mediaVideoWrap.hidden = true;
  els.mediaEmpty.hidden = false;
  els.mediaEmpty.textContent = message;
}

function stopMediaVideo() {
  const video = els.mediaVideo;
  if (!video) return;
  try {
    video.pause();
  } catch (error) {
    /* Il lettore potrebbe non essere ancora pronto. */
  }
}

function resetMediaVideo() {
  const video = els.mediaVideo;
  if (!video) return;
  stopMediaVideo();
  media.videoLoaded = false;
  video.removeAttribute("src");
  video.load();
}

function closeMedia() {
  stopMediaAnimation();
  resetMediaVideo();
  if (els.mediaDialog.open) els.mediaDialog.close();
  media.exerciseId = null;
  media.item = null;
  media.frames = [];
  media.index = 0;
  media.mode = "images";
  els.mediaEmpty.hidden = true;
  els.mediaEmpty.textContent = "";
}

/* ============================================================
   Conferme
   ============================================================ */

function openConfirm({ title, message, confirmLabel, danger = false, iconName = "trash", onConfirm }) {
  if (els.confirmDialog.open) return;

  els.confirmTitle.textContent = title;
  els.confirmMessage.textContent = message;
  els.confirmIcon.innerHTML = icon(iconName);
  els.confirmIcon.classList.toggle("is-danger", danger);
  els.confirmOk.textContent = confirmLabel || "Conferma";
  els.confirmOk.className = danger ? "btn solid-danger" : "btn primary";
  els.confirmDialog.returnValue = "";
  confirmAction = onConfirm;

  els.confirmDialog.showModal();
  window.requestAnimationFrame(() => {
    if (danger) {
      const cancel = els.confirmDialog.querySelector('[value="cancel"]');
      if (cancel) cancel.focus();
    } else {
      els.confirmOk.focus();
    }
  });
}

function handleDialogClose() {
  const action = confirmAction;
  confirmAction = null;
  if (els.confirmDialog.returnValue === "confirm" && action) {
    action();
  }
}

/* ============================================================
   Azzeramenti
   ============================================================ */

function resetDay(id) {
  const day = dayById(id);
  if (!day) return;
  const stored = state.days[id];

  if (day.type === "workout") {
    day.exercises.forEach((exercise) => {
      stored.sets[exercise.id] = Array(exercise.sets).fill(false);
      stored.weights[exercise.id] = "";
    });
  } else {
    stored.course = "";
    stored.done = false;
  }
  stored.note = "";

  saveNow();
  closeTimer();

  if (activeDay === id) renderDay();
  updateWeekUI();
  toast(`Giorno ${id} azzerato.`, "rotate");
}

function resetWeek() {
  const settings = { ...state.settings };
  state = defaultState();
  state.settings = settings;
  saveNow();

  activeDay = todayProgramDay();
  closeTimer();
  renderTabs();
  renderDay();
  updateWeekUI();

  window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? "auto" : "smooth" });
  toast("Settimana azzerata. Si riparte!", "rotate");
}

/* ============================================================
   Import / export / stampa
   ============================================================ */

function exportData() {
  const payload = {
    app: "Scheda Palestra",
    version: 1,
    exportedAt: new Date().toISOString(),
    state
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `scheda-palestra-${date}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);

  setMenu(false);
  toast("Backup JSON esportato.", "download");
}

function applyImport(candidate) {
  state = normalizeState(candidate);
  saveNow();

  activeDay = todayProgramDay();
  closeTimer();
  applyTheme(state.settings.theme);
  syncSettingsUI();
  renderTabs();
  renderDay();
  updateWeekUI();
  buildPrintView();
  toast("Backup importato correttamente.", "check");
}

function readImportFile(file) {
  if (file.size > 2 * 1024 * 1024) {
    toast("Il file è troppo grande: scegli un backup JSON valido.", "error");
    els.importFile.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    els.importFile.value = "";
    try {
      const payload = JSON.parse(String(reader.result));
      const candidate = payload && payload.state ? payload.state : payload;

      if (
        !candidate ||
        typeof candidate !== "object" ||
        !candidate.days ||
        typeof candidate.days !== "object"
      ) {
        throw new Error("invalid");
      }

      let when = "";
      if (payload && payload.exportedAt) {
        const date = new Date(payload.exportedAt);
        if (!Number.isNaN(date.getTime())) {
          when = date.toLocaleDateString("it-IT", {
            day: "numeric",
            month: "long",
            year: "numeric"
          });
        }
      }

      openConfirm({
        title: "Importare questi dati?",
        message: `Serie, carichi, note e corsi attuali verranno sostituiti con il backup${when ? ` del ${when}` : ""}. L'operazione non si può annullare.`,
        confirmLabel: "Importa",
        iconName: "upload",
        onConfirm: () => applyImport(candidate)
      });
    } catch (error) {
      toast("File non valido: scegli un backup JSON esportato da questa app.", "error");
    }
  };

  reader.onerror = () => {
    els.importFile.value = "";
    toast("Non riesco a leggere il file selezionato.", "error");
  };

  reader.readAsText(file);
}

function buildPrintView() {
  const date = formatToday();
  let html = `
    <div class="print-head">
      <h1>Scheda Palestra</h1>
      <p>Routine settimanale · ${escapeHtml(date)}</p>
    </div>
    <div class="print-intro">
      <b>Riscaldamento.</b> Prima di ogni sessione con i pesi dedica 5-10 minuti a camminata veloce, cyclette o ellittica e alla mobilità articolare. Chiudi ogni sessione con 5 minuti di stretching leggero.
    </div>
  `;

  PROGRAM.forEach((day) => {
    html += `
      <section class="print-day">
        <h2>Giorno ${day.id} — ${escapeHtml(day.name)}</h2>
        <p class="print-focus">${escapeHtml(day.weekday)} · ${escapeHtml(day.focus)}</p>
    `;

    if (day.type === "workout") {
      html += `
        <table>
          <thead>
            <tr>
              <th>Esercizio</th>
              <th>Distretto muscolare</th>
              <th>Serie</th>
              <th>Rip.</th>
              <th>Recupero</th>
              <th>Note esecutive</th>
              <th class="print-check">Fatto</th>
            </tr>
          </thead>
          <tbody>
      `;

      day.exercises.forEach((exercise) => {
        html += `
          <tr>
            <td><b>${escapeHtml(exercise.name)}</b>${exercise.alt ? `<br><small>${escapeHtml(exercise.alt)}</small>` : ""}</td>
            <td>${exercise.muscles.map((muscle) => escapeHtml(muscle)).join(", ")}</td>
            <td>${escapeHtml(exercise.setsLabel || exercise.sets)}</td>
            <td>${escapeHtml(exercise.reps)}</td>
            <td>${escapeHtml(exercise.restLabel)}</td>
            <td>${escapeHtml(exercise.note)}</td>
            <td class="print-check"></td>
          </tr>
        `;
      });

      html += `</tbody></table>`;
    } else if (day.type === "course") {
      html += `
        <p class="print-note">
          <b>Attività:</b> ${day.courses.map((course) => escapeHtml(course.name)).join(" · ")}.
          Scegli il corso disponibile nel palinsesto FitActive.
        </p>
      `;
    } else {
      html += `<p class="print-note">${escapeHtml(day.restText)}</p>`;
    }

    html += `</section>`;
  });

  html += `
    <div class="print-tips">
      <h2>Consigli pratici</h2>
      <ul>
        <li><b>Scelta dei pesi:</b> usa un carico che ti permetta di completare tutte le ripetizioni con tecnica pulita, sentendo di poterne fare ancora 2 o 3.</li>
        <li><b>Progressione:</b> nelle prime 2-3 settimane impara bene i movimenti; poi aumenta leggermente il peso quando le 12 ripetizioni diventano facili.</li>
        <li><b>Defaticamento:</b> chiudi ogni sessione con 5 minuti di stretching leggero per i muscoli allenati.</li>
      </ul>
    </div>
  `;

  els.printView.innerHTML = html;
}

/* ============================================================
   Impostazioni e interfaccia
   ============================================================ */

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", theme === "light" ? "#f2f4ec" : "#090c10");
  }
}

function syncSettingsUI() {
  const { theme, sound, autoTimer } = state.settings;

  els.soundBtn.setAttribute("aria-pressed", String(sound));
  els.soundBtn.setAttribute("aria-label", sound ? "Disattiva suoni" : "Attiva suoni");
  els.soundBtn.title = sound ? "Suoni attivi" : "Suoni disattivati";
  els.soundBtn.innerHTML = icon(sound ? "volume" : "volume-off");

  els.themeBtn.setAttribute(
    "aria-label",
    theme === "dark" ? "Passa al tema chiaro" : "Passa al tema scuro"
  );
  els.themeBtn.title = theme === "dark" ? "Tema chiaro" : "Tema scuro";
  els.themeBtn.innerHTML = icon(theme === "dark" ? "sun" : "moon");

  els.autoTimerBtn.setAttribute("aria-checked", String(autoTimer));
}

function setMenu(open) {
  els.menu.hidden = !open;
  els.menuBtn.setAttribute("aria-expanded", String(open));
}

function updateNetStatus() {
  const isFile = window.location.protocol === "file:";
  const online = !isFile && navigator.onLine;

  els.netText.textContent = isFile ? "Locale" : online ? "Online" : "Offline";
  els.netPill.classList.toggle("is-offline", !online);
  els.netPill.title = isFile
    ? "Aperta dal dispositivo: funziona senza connessione"
    : online
      ? "Connessione attiva"
      : "Offline: la scheda continua a funzionare";
}

/* ============================================================
   Eventi
   ============================================================ */

function selectDay(id, scroll = true) {
  const day = dayById(id);
  if (!day) return;

  activeDay = day.id;
  updateTabSelection();
  renderDay();

  if (scroll) {
    els.dayPanel.scrollIntoView({
      behavior: REDUCED_MOTION ? "auto" : "smooth",
      block: "start"
    });
  }
}

function handleSetToggle(button) {
  const day = dayById(activeDay);
  if (!day || day.type !== "workout") return;

  const exercise = day.exercises.find((item) => item.id === button.dataset.ex);
  const index = Number(button.dataset.set);
  if (!exercise) return;

  const stored = state.days[day.id];
  const sets = stored.sets[exercise.id];
  if (!Array.isArray(sets) || index < 0 || index >= sets.length) return;

  const wasExerciseDone = sets.every(Boolean);
  const wasDayComplete = dayStats(day).complete;

  sets[index] = !sets[index];

  const card = button.closest(".exercise");
  const isDone = sets.every(Boolean);
  card.classList.toggle("is-done", isDone);
  card.dataset.done = isDone ? "1" : "0";
  button.classList.toggle("is-done", sets[index]);
  button.setAttribute("aria-pressed", String(sets[index]));

  saveNow();
  refreshDayStats(day);

  if (sets[index] && state.settings.autoTimer) {
    startRest(exercise.rest, exercise.id, exercise.name);
  }

  const dayCompleteNow = dayStats(day).complete;
  if (dayCompleteNow && !wasDayComplete) {
    toast(`Giornata ${day.id} completata. Ottimo lavoro!`, "check");
  } else if (isDone && !wasExerciseDone) {
    toast(`${exercise.name} completato.`, "check");
  }
}

function handleCourseSelect(name) {
  const day = dayById(activeDay);
  if (!day || day.type !== "course") return;

  const stored = state.days[day.id];
  const changed = stored.course !== name || !stored.done;

  stored.course = name;
  stored.done = true;

  if (!changed) return;

  saveNow();
  renderDay();
  updateWeekUI();

  const selected = $$("[data-course]", els.dayPanel).find(
    (card) => card.dataset.course === name
  );
  if (selected) selected.focus({ preventScroll: true });

  toast(`${name} selezionato · giornata completata.`, "check");
}

function handleDayToggle() {
  const day = dayById(activeDay);
  if (!day || day.type === "workout") return;

  const stored = state.days[day.id];
  stored.done = !stored.done;
  saveNow();
  renderDay();
  updateWeekUI();

  const updated = $("[data-toggle-day]", els.dayPanel);
  if (updated) updated.focus({ preventScroll: true });

  toast(
    stored.done ? "Giornata completata." : "Giornata riaperta.",
    stored.done ? "check" : "info"
  );
}

function onPanelClick(event) {
  const mediaButton = event.target.closest("[data-media-open]");
  if (mediaButton) {
    openMedia(mediaButton.dataset.mediaOpen);
    return;
  }

  const setButton = event.target.closest("[data-set]");
  if (setButton) {
    handleSetToggle(setButton);
    return;
  }

  const restButton = event.target.closest("[data-rest]");
  if (restButton) {
    const day = dayById(activeDay);
    if (!day || day.type !== "workout") return;
    const exercise = day.exercises.find((item) => item.id === restButton.dataset.rest);
    if (exercise) startRest(exercise.rest, exercise.id, exercise.name);
    return;
  }

  const courseButton = event.target.closest("[data-course]");
  if (courseButton) {
    handleCourseSelect(courseButton.dataset.course);
    return;
  }

  const toggleButton = event.target.closest("[data-toggle-day]");
  if (toggleButton) {
    handleDayToggle();
    return;
  }

  const resetButton = event.target.closest("[data-reset-day]");
  if (resetButton) {
    const day = dayById(activeDay);
    if (!day) return;
    openConfirm({
      title: `Azzerare il Giorno ${day.id}?`,
      message: "Serie, carichi, note e corso selezionato di questa giornata verranno cancellati. Le altre giornate non cambiano.",
      confirmLabel: "Azzera giorno",
      danger: true,
      iconName: "rotate",
      onConfirm: () => resetDay(day.id)
    });
    return;
  }

  const mediaCard = event.target.closest("[data-media]");
  if (mediaCard && !event.target.closest("button, input, textarea, label, a, select")) {
    openMedia(mediaCard.dataset.media);
  }
}

function onPanelInput(event) {
  const target = event.target;
  const day = dayById(activeDay);
  if (!day) return;
  const stored = state.days[day.id];

  if (target.matches("[data-weight]")) {
    stored.weights[target.dataset.weight] = normalizeWeight(target.value);
    saveSoon();
    return;
  }

  if (target.matches("[data-day-note]")) {
    stored.note = target.value.slice(0, 2000);
    saveSoon();
    return;
  }

  if (target.matches("[data-custom-course]")) {
    stored.course = target.value.slice(0, 80);
    $$(".course-card", els.dayPanel).forEach((card) => {
      card.setAttribute("aria-pressed", String(card.dataset.course === stored.course));
    });
    saveSoon();
  }
}

function onPanelChange(event) {
  if (event.target.matches("[data-weight], [data-day-note], [data-custom-course]")) {
    saveNow();
  }
}

function onTabKeydown(event) {
  const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
  if (!keys.includes(event.key)) return;

  event.preventDefault();
  const tabs = $$(".day-tab", els.weekTabs);
  let index = tabs.findIndex((tab) => Number(tab.dataset.day) === activeDay);
  if (index < 0) index = 0;

  if (event.key === "ArrowLeft") index = (index + tabs.length - 1) % tabs.length;
  if (event.key === "ArrowRight") index = (index + 1) % tabs.length;
  if (event.key === "Home") index = 0;
  if (event.key === "End") index = tabs.length - 1;

  const nextDay = Number(tabs[index].dataset.day);
  selectDay(nextDay, false);
  $$(".day-tab", els.weekTabs)[index].focus();
}

/* ============================================================
   Avvio
   ============================================================ */

function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || !/^https?:$/.test(window.location.protocol)) {
    return;
  }

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      /* L'app resta utilizzabile anche senza cache offline. */
    });
  });
}

function init() {
  els.todayLabel.textContent = `Oggi · ${formatToday()}`;

  applyTheme(state.settings.theme);
  syncSettingsUI();
  updateNetStatus();
  renderTabs();
  renderDay();
  updateWeekUI();
  buildPrintView();
  registerServiceWorker();

  els.weekTabs.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-day]");
    if (tab) selectDay(Number(tab.dataset.day));
  });
  els.weekTabs.addEventListener("keydown", onTabKeydown);

  els.dayPanel.addEventListener("click", onPanelClick);
  els.dayPanel.addEventListener("input", onPanelInput);
  els.dayPanel.addEventListener("change", onPanelChange);

  els.timerToggle.addEventListener("click", toggleTimer);
  els.timerMinus.addEventListener("click", () => adjustTimer(-15));
  els.timerPlus.addEventListener("click", () => adjustTimer(15));
  els.timerClose.addEventListener("click", closeTimer);

  els.soundBtn.addEventListener("click", () => {
    state.settings.sound = !state.settings.sound;
    saveNow();
    syncSettingsUI();
    if (state.settings.sound) ensureAudio();
    toast(state.settings.sound ? "Suoni attivati." : "Suoni disattivati.", state.settings.sound ? "volume" : "volume-off");
  });

  els.themeBtn.addEventListener("click", () => {
    state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
    saveNow();
    applyTheme(state.settings.theme);
    syncSettingsUI();
  });

  els.menuBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    setMenu(els.menu.hidden);
  });

  document.addEventListener("click", (event) => {
    if (
      !els.menu.hidden &&
      !els.menu.contains(event.target) &&
      !els.menuBtn.contains(event.target)
    ) {
      setMenu(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !els.menu.hidden) {
      setMenu(false);
      els.menuBtn.focus();
    }
  });

  els.exportBtn.addEventListener("click", exportData);

  els.importBtn.addEventListener("click", () => {
    setMenu(false);
    els.importFile.click();
  });

  els.importFile.addEventListener("change", () => {
    const file = els.importFile.files && els.importFile.files[0];
    if (file) readImportFile(file);
  });

  els.printBtn.addEventListener("click", () => {
    setMenu(false);
    buildPrintView();
    window.setTimeout(() => window.print(), 60);
  });

  els.autoTimerBtn.addEventListener("click", () => {
    state.settings.autoTimer = !state.settings.autoTimer;
    saveNow();
    syncSettingsUI();
    toast(
      state.settings.autoTimer
        ? "Timer automatico attivo: parte quando spunti una serie."
        : "Timer automatico disattivato.",
      "clock"
    );
  });

  els.resetWeekBtn.addEventListener("click", () => {
    setMenu(false);
    openConfirm({
      title: "Azzerare l'intera settimana?",
      message: "Tutte le serie, i carichi, le note e i corsi selezionati verranno cancellati. L'operazione non si può annullare. Esporta prima un backup se vuoi conservare i dati.",
      confirmLabel: "Azzera settimana",
      danger: true,
      iconName: "trash",
      onConfirm: resetWeek
    });
  });

  els.installBtn.addEventListener("click", async () => {
    if (!deferredInstallPrompt) {
      setMenu(false);
      toast("Per installare l'app usa il menu del browser: «Installa app» o «Aggiungi alla schermata Home».", "info");
      return;
    }

    deferredInstallPrompt.prompt();
    try {
      await deferredInstallPrompt.userChoice;
    } catch (error) {
      /* Ignora annullamenti. */
    }
    deferredInstallPrompt = null;
    els.installBtn.hidden = true;
    setMenu(false);
  });

  els.confirmDialog.addEventListener("close", handleDialogClose);

  els.mediaClose.addEventListener("click", closeMedia);
  els.mediaToggle.addEventListener("click", toggleMediaAnimation);
  els.mediaTabImages.addEventListener("click", () => showMediaMode("images"));
  els.mediaTabVideo.addEventListener("click", () => showMediaMode("video"));
  els.mediaDialog.addEventListener("click", (event) => {
    if (event.target === els.mediaDialog) closeMedia();
  });
  els.mediaDialog.addEventListener("close", () => {
    if (els.mediaDialog.open) return;
    stopMediaAnimation();
    resetMediaVideo();
  });
  els.mediaVideo.addEventListener("error", () => {
    if (media.mode === "video" && media.videoLoaded) {
      showMediaEmpty("Video non disponibile in questo momento. Controlla la connessione o cerca la dimostrazione online.");
    }
  });

  window.addEventListener("online", updateNetStatus);
  window.addEventListener("offline", updateNetStatus);

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    els.installBtn.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    els.installBtn.hidden = true;
    toast("App installata. La trovi tra le applicazioni.", "check");
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && timer.active) timerTick();
  });

  if (els.installBtn.hidden && !("onbeforeinstallprompt" in window)) {
    els.installBtn.hidden = true;
  }
}

init();

