"use strict";

async function initApp() {
  hideDataError();

  try {
    gameState.stages = await loadStages();
    loadProgress(gameState.stages.length);
    renderBattery();
    updateStatus();
    scrollToCurrentStage();
  } catch (error) {
    console.error(error);
    showDataError(error);
  }
}

function bindStaticEvents() {
  uiElements.battery.addEventListener("click", (event) => {
    const button = event.target.closest(".stage");
    if (!button) {
      return;
    }

    openStage(Number(button.dataset.stage));
  });

  uiElements.resetButton.addEventListener("click", onResetClicked);
  uiElements.retryButton.addEventListener("click", initApp);
  uiElements.finaleButton.addEventListener("click", showFinale);

  document
    .getElementById("close-dialog")
    .addEventListener("click", closeDialog);

  uiElements.dialog.addEventListener("cancel", () => {
    activeStage = null;
    stopSpeedclick();
  });

  document
    .getElementById("finale-skip")
    .addEventListener("click", showFinaleResult);
  document
    .getElementById("finale-restart")
    .addEventListener("click", onFinaleRestart);
  document
    .getElementById("finale-close")
    .addEventListener("click", hideFinale);

  finaleElements.dialog.addEventListener("cancel", () => {
    stopFinaleAnimation();
  });
}

function restartGame() {
  resetProgress();
  renderBattery();
  updateStatus();
  showToast("Neue Runde — die Batterie ist wieder scharf.");
  scrollToCurrentStage();
}

function onResetClicked() {
  const confirmed = window.confirm(
    "Fortschritt wirklich zurücksetzen? Alle gezündeten Lunten erlöschen."
  );

  if (!confirmed) {
    return;
  }

  restartGame();
}

function onFinaleRestart() {
  hideFinale();
  restartGame();
}

bindStaticEvents();
initApp();
