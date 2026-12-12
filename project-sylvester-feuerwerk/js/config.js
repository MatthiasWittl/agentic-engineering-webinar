"use strict";

/**
 * Central configuration. The countdown can be toggled for testing without
 * editing code: append ?countdown=1 (or ?countdown=0) to the URL.
 * A fake date for the countdown check can be supplied with ?date=YYYY-MM-DD.
 */
const APP_CONFIG = {
  countdownEnabled: false,
  devDate: null,
  storageKey: "sylvester-progress-v1",
  stagesUrl: "/stages",
  toastDurationMs: 2500,
  ignitionDurationMs: 1400,
};

(function applyUrlOverrides() {
  const params = new URLSearchParams(window.location.search);

  if (params.has("countdown")) {
    APP_CONFIG.countdownEnabled = params.get("countdown") === "1";
  }

  const devDate = params.get("date");
  if (devDate && /^\d{4}-\d{2}-\d{2}$/.test(devDate)) {
    APP_CONFIG.devDate = devDate;
  }
})();
