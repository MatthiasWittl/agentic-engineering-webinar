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

  document
    .getElementById("close-dialog")
    .addEventListener("click", closeDialog);

  uiElements.dialog.addEventListener("cancel", () => {
    activeStage = null;
  });
}

function onResetClicked() {
  const confirmed = window.confirm(
    "Fortschritt wirklich zurücksetzen? Alle gezündeten Lunten erlöschen."
  );

  if (!confirmed) {
    return;
  }

  resetProgress();
  renderBattery();
  updateStatus();
  showToast("Neue Runde — die Batterie ist wieder scharf.");
  scrollToCurrentStage();
}

bindStaticEvents();
initApp();
