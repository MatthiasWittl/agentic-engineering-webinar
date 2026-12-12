"use strict";

async function initApp() {
  hideDataError();

  loadProfiles();
  renderProfileControls();
  warnIfStorageUnavailable();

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

function warnIfStorageUnavailable() {
  if (profileState.storageAvailable || profileState.storageWarningShown) {
    return;
  }

  profileState.storageWarningShown = true;
  showToast(
    "Profile können in diesem Browser nicht dauerhaft gespeichert werden."
  );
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

  uiElements.profileSelect.addEventListener("change", () => {
    onProfileChanged(uiElements.profileSelect.value);
  });
  uiElements.newProfileButton.addEventListener("click", openProfileDialog);
  uiElements.deleteProfileButton.addEventListener(
    "click",
    onDeleteProfileClicked
  );
  uiElements.profileNameInput.addEventListener("input", clearProfileFeedback);

  document
    .getElementById("profile-form")
    .addEventListener("submit", onCreateProfile);
  document
    .getElementById("profile-cancel")
    .addEventListener("click", closeProfileDialog);
  uiElements.profileDialog.addEventListener("cancel", clearProfileFeedback);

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

function onProfileChanged(profileId) {
  if (!setActiveProfile(profileId)) {
    renderProfileControls();
    return;
  }

  hideFinale();
  refreshAfterProfileChange();
}

function onCreateProfile(event) {
  event.preventDefault();

  const validation = validateProfileName(uiElements.profileNameInput.value);
  if (!validation.ok) {
    showProfileFeedback(validation.message);
    return;
  }

  const profile = createProfile(validation.name);
  if (!profile) {
    showProfileFeedback("Es können keine weiteren Profile angelegt werden.");
    return;
  }

  closeProfileDialog();
  hideFinale();
  refreshAfterProfileChange(`Profil „${profile.name}“ angelegt.`);
}

function onDeleteProfileClicked() {
  const profile = getActiveProfile();
  if (!profile) {
    return;
  }

  if (profileState.profiles.length <= 1) {
    showToast("Mindestens ein Profil muss bleiben.");
    return;
  }

  const confirmed = window.confirm(
    `Profil „${profile.name}“ wirklich löschen? Der Fortschritt dieses Profils geht verloren.`
  );

  if (!confirmed) {
    return;
  }

  deleteProfile(profile.id);
  hideFinale();
  refreshAfterProfileChange("Profil gelöscht.");
}

function refreshAfterProfileChange(message) {
  endIgnitionLock();
  document
    .querySelectorAll(".stage--burning")
    .forEach((button) => button.classList.remove("stage--burning"));
  loadProgress(gameState.stages.length);
  renderProfileControls();
  renderBattery();
  updateStatus();

  if (message) {
    showToast(message);
  }

  uiElements.profileSelect.focus({ preventScroll: true });
  scrollToCurrentStage();
}

function restartGame() {
  resetProgress();
  renderBattery();
  updateStatus();
  showToast("Neue Runde — die Batterie ist wieder scharf.");
  scrollToCurrentStage();
}

function onResetClicked() {
  const profile = getActiveProfile();
  const profileLabel = profile ? `von „${profile.name}“ ` : "";

  const confirmed = window.confirm(
    `Fortschritt ${profileLabel}wirklich zurücksetzen? Alle gezündeten Lunten dieses Profils erlöschen.`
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
