"use strict";

const uiElements = {
  battery: document.getElementById("battery"),
  progress: document.getElementById("progress"),
  resetButton: document.getElementById("reset-button"),
  finaleButton: document.getElementById("finale-button"),
  countdownNote: document.getElementById("countdown-note"),
  toastRegion: document.getElementById("toast-region"),
  errorPanel: document.getElementById("error-panel"),
  errorDetail: document.getElementById("error-detail"),
  retryButton: document.getElementById("retry-button"),
  dialog: document.getElementById("question-dialog"),
  profileSelect: document.getElementById("profile-select"),
  newProfileButton: document.getElementById("new-profile-button"),
  deleteProfileButton: document.getElementById("delete-profile-button"),
  profileHint: document.getElementById("profile-hint"),
  profileDialog: document.getElementById("profile-dialog"),
  profileNameInput: document.getElementById("profile-name"),
  profileFeedback: document.getElementById("profile-feedback"),
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function stateLabel(stageStateName) {
  if (stageStateName === "lit") {
    return "gezündet";
  }
  if (stageStateName === "ready") {
    return "zünden";
  }
  if (stageStateName === "waiting") {
    return "einen Moment";
  }
  return "verriegelt";
}

function stateIcon(stageStateName) {
  if (stageStateName === "lit") {
    return "✅";
  }
  if (stageStateName === "ready") {
    return "✨";
  }
  if (stageStateName === "waiting") {
    return "⏳";
  }
  return "🔒";
}

function getStageState(stageNumber) {
  if (isSolved(stageNumber)) {
    return "lit";
  }

  if (isIgnitionBlocking() && stageNumber === getIgnitionTargetStage()) {
    return "waiting";
  }

  if (canPlayStage(stageNumber)) {
    return "ready";
  }
  return "locked";
}

function renderBattery() {
  uiElements.battery.innerHTML = "";

  for (const stage of gameState.stages) {
    const item = document.createElement("li");
    item.className = "battery__stage";
    item.dataset.stage = String(stage.stage);
    item.appendChild(renderStageButton(stage));
    uiElements.battery.appendChild(item);
  }
}

function renderStageButton(stage) {
  const isFinalStage = stage.stage === gameState.stages.length;
  const label = stage.fuseLabel || `Lunte ${stage.stage}`;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "stage";
  if (isFinalStage) {
    button.classList.add("stage--final");
  }
  button.dataset.stage = String(stage.stage);

  button.innerHTML = `
    <span class="stage__icon" aria-hidden="true"></span>
    <span class="stage__body">
      <span class="stage__label">${escapeHtml(label)}</span>
      <span class="stage__fuse" aria-hidden="true">
        <span class="stage__burn"></span>
        <span class="stage__spark"></span>
        <span class="stage__sparkler"></span>
        <span class="stage__particles">
          <span class="stage__particle"></span>
          <span class="stage__particle"></span>
          <span class="stage__particle"></span>
          <span class="stage__particle"></span>
          <span class="stage__particle"></span>
          <span class="stage__particle"></span>
          <span class="stage__particle"></span>
          <span class="stage__particle"></span>
          <span class="stage__particle"></span>
        </span>
      </span>
    </span>
    <span class="stage__hint"></span>
  `;

  updateStageButtonState(button, stage);
  return button;
}

function updateStageButtonState(button, stage) {
  const stageStateName = getStageState(stage.stage);
  const label = stage.fuseLabel || `Lunte ${stage.stage}`;
  const disabled =
    stageStateName === "locked" || stageStateName === "waiting";

  button.dataset.state = stageStateName;
  button.setAttribute("aria-disabled", disabled ? "true" : "false");
  button.setAttribute("aria-label", `${label}, ${stateLabel(stageStateName)}`);
  button.querySelector(".stage__icon").textContent = stateIcon(stageStateName);
  button.querySelector(".stage__hint").textContent = stateLabel(stageStateName);
}

function refreshStageStates() {
  document.querySelectorAll(".stage").forEach((button) => {
    const stageNumber = Number(button.dataset.stage);
    const stage = gameState.stages.find((entry) => entry.stage === stageNumber);

    if (stage) {
      updateStageButtonState(button, stage);
    }
  });
}

function updateStatus() {
  const total = gameState.stages.length;
  const solved = gameState.solvedStages.size;
  const allSolved = total > 0 && solved === total;

  if (allSolved) {
    uiElements.progress.textContent = `Alle ${total} Lunten gezündet`;
  } else {
    uiElements.progress.textContent = `${solved} von ${total} Lunten gezündet`;
  }

  uiElements.resetButton.hidden = !hasProgress();
  uiElements.finaleButton.hidden = !allSolved;
  updateCountdownNote();
}

function updateCountdownNote() {
  const noteIsVisible = APP_CONFIG.countdownEnabled && isCountdownLocked();

  uiElements.countdownNote.hidden = !noteIsVisible;
  uiElements.countdownNote.textContent = noteIsVisible
    ? "Zu früh dran — die Batterie zündet erst am 31.12. und am 1.1.!"
    : "";
}

function renderProfileControls() {
  const select = uiElements.profileSelect;
  select.innerHTML = "";

  profileState.profiles.forEach((profile) => {
    const option = document.createElement("option");
    option.value = profile.id;
    option.textContent = profile.name;
    option.selected = profile.id === profileState.activeId;
    select.appendChild(option);
  });

  const atLimit = profileState.profiles.length >= MAX_PROFILES;
  const onlyOne = profileState.profiles.length <= 1;

  uiElements.newProfileButton.disabled = atLimit;
  uiElements.deleteProfileButton.disabled = onlyOne;

  let hint = "";

  if (atLimit) {
    hint = `Maximal ${MAX_PROFILES} Profile — lösche ein Profil, um ein neues anzulegen.`;
    uiElements.newProfileButton.setAttribute(
      "aria-describedby",
      "profile-hint"
    );
  } else {
    uiElements.newProfileButton.removeAttribute("aria-describedby");
  }

  if (onlyOne) {
    hint = hint
      ? `${hint} Mindestens ein Profil muss bleiben.`
      : "Mindestens ein Profil muss bleiben.";
    uiElements.deleteProfileButton.setAttribute(
      "aria-describedby",
      "profile-hint"
    );
  } else {
    uiElements.deleteProfileButton.removeAttribute("aria-describedby");
  }

  uiElements.profileHint.textContent = hint;
  uiElements.profileHint.hidden = !hint;
}

function openProfileDialog() {
  if (profileState.profiles.length >= MAX_PROFILES) {
    return;
  }

  uiElements.profileNameInput.value = "";
  clearProfileFeedback();
  uiElements.profileDialog.showModal();
  window.setTimeout(() => uiElements.profileNameInput.focus(), 60);
}

function closeProfileDialog() {
  if (uiElements.profileDialog.open) {
    uiElements.profileDialog.close();
  }
}

function showProfileFeedback(message) {
  uiElements.profileFeedback.textContent = message;
  uiElements.profileFeedback.dataset.tone = "error";
}

function clearProfileFeedback() {
  uiElements.profileFeedback.textContent = "";
  delete uiElements.profileFeedback.dataset.tone;
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  uiElements.toastRegion.appendChild(toast);

  window.setTimeout(() => {
    toast.classList.add("toast--leaving");
    window.setTimeout(() => toast.remove(), 250);
  }, APP_CONFIG.toastDurationMs);
}

function showDataError(error) {
  uiElements.battery.hidden = true;
  uiElements.errorPanel.hidden = false;
  uiElements.errorDetail.textContent =
    error && error.message ? error.message : "Unbekannter Fehler.";
}

function hideDataError() {
  uiElements.battery.hidden = false;
  uiElements.errorPanel.hidden = true;
  uiElements.errorDetail.textContent = "";
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollToCurrentStage() {
  const readyStage = document.querySelector(".stage[data-state='ready']");
  const litStages = document.querySelectorAll(".stage[data-state='lit']");
  const target = readyStage || litStages[litStages.length - 1];

  if (!target) {
    return;
  }

  target.scrollIntoView({
    block: "center",
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });
}
