"use strict";

let activeStage = null;
let speedclickState = null;
let pendingIgnition = null;

const SPEEDCLICK_SLOTS = [
  { left: 8, top: 14 },
  { left: 40, top: 8 },
  { left: 72, top: 16 },
  { left: 20, top: 44 },
  { left: 54, top: 38 },
  { left: 84, top: 48 },
  { left: 10, top: 72 },
  { left: 38, top: 78 },
  { left: 64, top: 70 },
  { left: 88, top: 80 },
];

function openStage(stageNumber) {
  const stage = gameState.stages.find((entry) => entry.stage === stageNumber);
  if (!stage) {
    return;
  }

  if (isCountdownLocked()) {
    showToast("Die Batterie zündet erst am 31.12. und am 1.1.!");
    return;
  }

  if (isSolved(stageNumber)) {
    showToast(stage.reward || "Diese Lunte brennt bereits.");
    return;
  }

  if (isIgnitionBlocking() && stageNumber === getIgnitionTargetStage()) {
    showToast("Einen Moment — die Lunte brennt noch.");
    return;
  }

  if (!canPlayStage(stageNumber)) {
    showToast("Diese Lunte ist noch verriegelt.");
    return;
  }

  activeStage = stage;
  prepareDialog(stage);
  uiElements.dialog.showModal();
  window.setTimeout(() => scrollToCurrentStage(), 50);
}

function prepareDialog(stage) {
  document.getElementById("question-eyebrow").textContent =
    stage.fuseLabel || `Lunte ${stage.stage}`;
  document.getElementById("question-title").textContent = stage.question;

  const optionsContainer = document.getElementById("question-options");
  optionsContainer.innerHTML = "";
  clearFeedback();
  stopSpeedclick();

  if (stage.type === "mc") {
    renderMultipleChoice(stage, optionsContainer);
  } else if (stage.type === "text") {
    renderTextQuestion(stage, optionsContainer);
  } else if (stage.type === "speedclick") {
    renderSpeedclick(stage, optionsContainer);
  } else {
    setFeedback("Dieser Aufgabentyp wird noch nicht unterstützt.", "error");
  }
}

/* ---------- Multiple choice ---------- */

function renderMultipleChoice(stage, container) {
  stage.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option";
    button.textContent = option;
    button.addEventListener("click", () => checkAnswer(stage, index, button));
    container.appendChild(button);
  });
}

function checkAnswer(stage, index, button) {
  if (button.disabled) {
    return;
  }

  if (index === stage.correctIndex) {
    button.classList.add("option--correct");
    handleCorrect(stage);
    return;
  }

  button.classList.add("option--wrong");
  button.disabled = true;
  setFeedback("Blindgänger — versuch es noch einmal!", "error");
}

/* ---------- Text input ---------- */

function renderTextQuestion(stage, container) {
  const form = document.createElement("form");
  form.className = "answer-form";
  form.noValidate = true;

  const label = document.createElement("label");
  label.className = "visually-hidden";
  label.htmlFor = "text-answer";
  label.textContent = "Deine Antwort";

  const input = document.createElement("input");
  input.id = "text-answer";
  input.className = "text-input";
  input.type = "text";
  input.autocomplete = "off";
  input.autocapitalize = "off";
  input.spellcheck = false;
  input.placeholder = stage.placeholder || "Antwort eintippen …";

  const submit = document.createElement("button");
  submit.type = "submit";
  submit.className = "button";
  submit.textContent = "Antwort prüfen";

  form.append(label, input, submit);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    checkTextAnswer(stage, input.value, input, submit);
  });

  container.appendChild(form);
  window.setTimeout(() => input.focus(), 60);
}

function normalizeAnswer(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replaceAll("ß", "ss")
    .replace(/[.,!?;:'"„“”‚‘’()\-–—]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function checkTextAnswer(stage, value, input, submit) {
  const normalized = normalizeAnswer(value);

  if (!normalized) {
    setFeedback("Tippe zuerst eine Antwort ein.", "error");
    input.focus();
    return;
  }

  const isCorrect = stage.answers.some(
    (answer) => normalizeAnswer(answer) === normalized
  );

  if (isCorrect) {
    input.disabled = true;
    submit.disabled = true;
    handleCorrect(stage);
    return;
  }

  setFeedback("Blindgänger — versuch es noch einmal!", "error");
  input.select();
}

/* ---------- Speed click mini-game ---------- */

function renderSpeedclick(stage, container) {
  const wrapper = document.createElement("div");
  wrapper.className = "speedclick";

  const status = document.createElement("p");
  status.className = "speedclick__status";
  status.setAttribute("aria-live", "polite");
  status.textContent = `Als Nächstes: Rakete 1 von ${stage.rocketCount}`;

  wrapper.appendChild(status);

  if (stage.instruction) {
    const instruction = document.createElement("p");
    instruction.className = "speedclick__instruction";
    instruction.textContent = stage.instruction;
    wrapper.appendChild(instruction);
  }

  const field = document.createElement("div");
  field.className = "speedclick__field";
  field.setAttribute("role", "group");
  field.setAttribute(
    "aria-label",
    "Raketen in aufsteigender Reihenfolge zünden"
  );

  const slots = shuffle([...SPEEDCLICK_SLOTS]).slice(0, stage.rocketCount);

  for (let number = 1; number <= stage.rocketCount; number += 1) {
    const slot = slots[number - 1];
    const rocket = document.createElement("button");
    rocket.type = "button";
    rocket.className = "rocket";
    rocket.dataset.rocket = String(number);
    rocket.style.left = `${slot.left}%`;
    rocket.style.top = `${slot.top}%`;
    rocket.setAttribute("aria-label", `Rakete ${number} zünden`);
    rocket.innerHTML = `
      <span class="rocket__emoji" aria-hidden="true">🚀</span>
      <span class="rocket__number" aria-hidden="true">${number}</span>
    `;
    field.appendChild(rocket);
  }

  field.addEventListener("click", (event) => {
    const rocket = event.target.closest(".rocket");
    if (rocket) {
      handleRocketClick(stage, Number(rocket.dataset.rocket), field, status);
    }
  });

  field.addEventListener("keydown", (event) => {
    if (!/^[1-8]$/.test(event.key)) {
      return;
    }

    const rocket = field.querySelector(
      `.rocket[data-rocket='${event.key}']`
    );

    if (!rocket) {
      return;
    }

    event.preventDefault();
    handleRocketClick(stage, Number(event.key), field, status);
  });

  const timer = document.createElement("div");
  timer.className = "speedclick__timer";
  timer.setAttribute("aria-hidden", "true");
  const timerFill = document.createElement("span");
  timerFill.className = "speedclick__timer-fill";
  timer.appendChild(timerFill);

  const toggle = document.createElement("label");
  toggle.className = "speedclick__toggle";
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  const toggleText = document.createElement("span");
  toggleText.textContent = "Ohne Zeitdruck spielen";
  toggle.append(checkbox, toggleText);

  const retry = document.createElement("button");
  retry.type = "button";
  retry.className = "button button--ghost speedclick__retry";
  retry.textContent = "Nochmal versuchen";
  retry.hidden = true;

  speedclickState = {
    stage,
    field,
    status,
    timerElement: timer,
    timerFill,
    checkbox,
    retry,
    progress: 0,
    finished: false,
    timerId: null,
    noPressure: false,
  };

  checkbox.addEventListener("change", () => {
    if (!speedclickState) {
      return;
    }

    speedclickState.noPressure = checkbox.checked;
    stopSpeedclickTimer();

    if (checkbox.checked) {
      speedclickState.timerElement.hidden = true;
      speedclickState.status.textContent = `Ohne Zeitdruck — als Nächstes: Rakete ${speedclickState.progress + 1} von ${stage.rocketCount}`;
    } else {
      speedclickState.timerElement.hidden = false;
      startSpeedclickTimer();
    }
  });

  retry.addEventListener("click", () => prepareDialog(stage));

  wrapper.append(field, timer, toggle, retry);
  container.appendChild(wrapper);

  startSpeedclickTimer();
}

function startSpeedclickTimer() {
  const state = speedclickState;

  if (!state || state.finished || state.noPressure) {
    return;
  }

  stopSpeedclickTimer();

  const limitMs = state.stage.timeLimitSeconds * 1000;
  const startedAt = performance.now();

  const tick = () => {
    if (!speedclickState || speedclickState !== state) {
      return;
    }

    const remaining = Math.max(0, limitMs - (performance.now() - startedAt));
    state.timerFill.style.width = `${(remaining / limitMs) * 100}%`;

    if (remaining <= 0) {
      stopSpeedclickTimer();
      onSpeedclickTimeout(state);
    }
  };

  tick();
  state.timerId = window.setInterval(tick, 100);
}

function stopSpeedclickTimer() {
  if (speedclickState && speedclickState.timerId !== null) {
    window.clearInterval(speedclickState.timerId);
    speedclickState.timerId = null;
  }
}

function stopSpeedclick() {
  stopSpeedclickTimer();
  speedclickState = null;
}

function handleRocketClick(stage, rocketNumber, field, status) {
  const state = speedclickState;

  if (!state || state.finished) {
    return;
  }

  const rocket = field.querySelector(
    `.rocket[data-rocket='${rocketNumber}']`
  );

  if (!rocket || rocket.disabled) {
    return;
  }

  if (rocketNumber === state.progress + 1) {
    rocket.classList.add("rocket--lit");
    rocket.disabled = true;
    state.progress += 1;
    clearFeedback();

    if (state.progress === stage.rocketCount) {
      state.finished = true;
      stopSpeedclickTimer();
      status.textContent = "Alle Raketen gezündet!";
      handleCorrect(stage);
    } else {
      status.textContent = `Gezündet! Als Nächstes: Rakete ${state.progress + 1} von ${stage.rocketCount}`;
    }

    return;
  }

  state.progress = 0;
  field.querySelectorAll(".rocket").forEach((entry) => {
    entry.disabled = false;
    entry.classList.remove("rocket--lit");
    entry.classList.add("rocket--fizzle");
    window.setTimeout(() => entry.classList.remove("rocket--fizzle"), 500);
  });
  setFeedback("Blindgänger — die Reihe beginnt neu!", "error");
  status.textContent = "Reihe zurückgesetzt — starte wieder bei Rakete 1.";
}

function onSpeedclickTimeout(state) {
  if (!state || state.finished) {
    return;
  }

  state.finished = true;
  state.field.querySelectorAll(".rocket").forEach((rocket) => {
    rocket.disabled = true;
  });
  state.checkbox.disabled = true;
  state.status.textContent = "Zeit abgelaufen!";
  setFeedback("Blindgänger — die Zeit ist um. Versuch es noch einmal!", "error");
  state.retry.hidden = false;
  state.retry.focus();
}

/* ---------- Shared success path ---------- */

function handleCorrect(stage) {
  disableInteractiveControls();
  markStageSolved(stage);
  closeDialog();
}

function disableInteractiveControls() {
  document
    .querySelectorAll("#question-options button, #question-options input")
    .forEach((control) => {
      control.disabled = true;
    });
}

function markStageSolved(stage) {
  gameState.solvedStages.add(stage.stage);
  saveProgress();
  renderBattery();
  updateStatus();

  // The burn effect and reward are shown once the question dialog is gone.
  pendingIgnition = {
    stageNumber: stage.stage,
    reward: stage.reward || "Lunte gezündet!",
  };
}

function playIgnition(stageNumber) {
  startIgnitionLock(stageNumber);
  refreshStageStates();

  const stageButton = document.querySelector(
    `.stage[data-stage='${stageNumber}']`
  );

  if (stageButton) {
    stageButton.classList.add("stage--burning");
  }

  window.setTimeout(() => {
    endIgnitionLock();
    document
      .querySelectorAll(".stage--burning")
      .forEach((button) => button.classList.remove("stage--burning"));
    refreshStageStates();
    scrollToCurrentStage();
  }, APP_CONFIG.ignitionDurationMs);
}

/* ---------- Dialog lifecycle ---------- */

function closeDialog() {
  activeStage = null;
  stopSpeedclick();

  if (uiElements.dialog.open) {
    uiElements.dialog.close();
  }

  const ignition = pendingIgnition;
  pendingIgnition = null;

  if (ignition) {
    playIgnition(ignition.stageNumber);
    showToast(ignition.reward);
    scrollToCurrentStage();

    if (gameState.solvedStages.size === gameState.stages.length) {
      window.setTimeout(showFinale, 1500);
    }
  }

  const nextTarget =
    document.querySelector(".stage[data-state='ready']") ||
    document.querySelector(".stage[data-state='waiting']") ||
    (!uiElements.finaleButton.hidden ? uiElements.finaleButton : null);

  if (nextTarget) {
    nextTarget.focus({ preventScroll: true });
  }
}

function setFeedback(text, tone) {
  const feedback = document.getElementById("question-feedback");
  feedback.textContent = text;
  if (tone) {
    feedback.dataset.tone = tone;
  } else {
    delete feedback.dataset.tone;
  }
}

function clearFeedback() {
  const feedback = document.getElementById("question-feedback");
  feedback.textContent = "";
  delete feedback.dataset.tone;
}

/* ---------- Helpers ---------- */

function shuffle(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[randomIndex]] = [items[randomIndex], items[index]];
  }

  return items;
}
