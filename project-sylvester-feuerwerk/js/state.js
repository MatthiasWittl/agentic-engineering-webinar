"use strict";

/**
 * All mutable game state lives in this object. Progress is persisted in
 * localStorage; the UI is always re-rendered from here.
 */
const gameState = {
  stages: [],
  solvedStages: new Set(),
};

/**
 * While a solved fuse is still burning, the next stage is deliberately not
 * playable yet. This in-memory lock bridges the animation.
 */
const ignitionState = {
  activeStage: null,
};

function startIgnitionLock(stageNumber) {
  ignitionState.activeStage = stageNumber;
}

function endIgnitionLock() {
  ignitionState.activeStage = null;
}

function isIgnitionBlocking() {
  return ignitionState.activeStage !== null;
}

function getIgnitionTargetStage() {
  return ignitionState.activeStage === null
    ? null
    : ignitionState.activeStage + 1;
}

function loadProgress(totalStages) {
  gameState.solvedStages = new Set();

  const profile = getActiveProfile();
  if (!profile) {
    return;
  }

  try {
    const rawProgress = appStorage.get(progressStorageKey(profile.id));
    if (!rawProgress) {
      return;
    }

    const parsed = JSON.parse(rawProgress);
    const solved = Array.isArray(parsed.solvedStages) ? parsed.solvedStages : [];

    gameState.solvedStages = new Set(
      solved.filter(
        (stageNumber) =>
          Number.isInteger(stageNumber) &&
          stageNumber >= 1 &&
          stageNumber <= totalStages
      )
    );
  } catch (error) {
    console.warn("Fortschritt konnte nicht geladen werden.", error);
    appStorage.remove(progressStorageKey(profile.id));
  }
}

function saveProgress() {
  const profile = getActiveProfile();
  if (!profile) {
    return;
  }

  const payload = {
    solvedStages: [...gameState.solvedStages].sort((a, b) => a - b),
    updatedAt: new Date().toISOString(),
  };

  appStorage.set(progressStorageKey(profile.id), JSON.stringify(payload));
}

function resetProgress() {
  const profile = getActiveProfile();

  if (profile) {
    appStorage.remove(progressStorageKey(profile.id));
  }

  gameState.solvedStages.clear();
  endIgnitionLock();
}

function isSolved(stageNumber) {
  return gameState.solvedStages.has(stageNumber);
}

function hasProgress() {
  return gameState.solvedStages.size > 0;
}

/**
 * A stage is playable when every stage before it is solved. With the
 * countdown enabled, the whole battery is additionally gated to Dec 31
 * and Jan 1 (local device time).
 */
function canPlayStage(stageNumber) {
  if (isCountdownLocked()) {
    return false;
  }

  if (isSolved(stageNumber)) {
    return false;
  }

  if (isIgnitionBlocking() && stageNumber === getIgnitionTargetStage()) {
    return false;
  }

  return stageNumber === 1 || isSolved(stageNumber - 1);
}

function getTodayParts() {
  if (APP_CONFIG.devDate) {
    const [, month, day] = APP_CONFIG.devDate
      .split("-")
      .map((part) => Number(part));
    return { month, day };
  }

  const now = new Date();
  return { month: now.getMonth() + 1, day: now.getDate() };
}

function isCountdownLocked() {
  if (!APP_CONFIG.countdownEnabled) {
    return false;
  }

  const { month, day } = getTodayParts();
  const isNewYearsEve = month === 12 && day === 31;
  const isNewYearsDay = month === 1 && day === 1;

  return !isNewYearsEve && !isNewYearsDay;
}
