"use strict";

let activeStage = null;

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

  stage.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option";
    button.textContent = option;
    button.addEventListener("click", () => checkAnswer(stage, index, button));
    optionsContainer.appendChild(button);
  });
}

function checkAnswer(stage, index, button) {
  if (button.disabled) {
    return;
  }

  if (index === stage.correctIndex) {
    button.classList.add("option--correct");
    setFeedback("Richtig! Der Funke springt zur nächsten Lunte.", "success");
    disableOptions();
    markStageSolved(stage);
    window.setTimeout(closeDialog, 800);
    return;
  }

  button.classList.add("option--wrong");
  button.disabled = true;
  setFeedback("Blindgänger — versuch es noch einmal!", "error");
}

function markStageSolved(stage) {
  gameState.solvedStages.add(stage.stage);
  saveProgress();
  renderBattery();
  updateStatus();
  playIgnition(stage.stage);
  showToast(stage.reward || "Lunte gezündet!");
  window.setTimeout(() => scrollToCurrentStage(), 150);
}

function playIgnition(stageNumber) {
  const stageButton = document.querySelector(
    `.stage[data-stage='${stageNumber}']`
  );

  if (!stageButton) {
    return;
  }

  stageButton.classList.add("stage--burning");
  window.setTimeout(() => stageButton.classList.remove("stage--burning"), 1400);
}

function closeDialog() {
  activeStage = null;
  if (uiElements.dialog.open) {
    uiElements.dialog.close();
  }

  const readyStage = document.querySelector(".stage[data-state='ready']");
  if (readyStage) {
    readyStage.focus({ preventScroll: true });
  }
}

function disableOptions() {
  document.querySelectorAll(".option").forEach((option) => {
    option.disabled = true;
  });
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
