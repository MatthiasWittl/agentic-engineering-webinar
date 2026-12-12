"use strict";

/**
 * Loads the stage data from json-server and validates it before the game
 * uses it. Fails loudly so app.js can show a helpful error panel.
 */
async function loadStages() {
  const response = await fetch(APP_CONFIG.stagesUrl, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Der Server antwortet mit HTTP ${response.status}.`);
  }

  const rawStages = await response.json();
  return validateStages(rawStages);
}

function validateStages(rawStages) {
  if (!Array.isArray(rawStages) || rawStages.length === 0) {
    throw new Error("Die Stufendaten sind leer.");
  }

  const stages = [...rawStages].sort((a, b) => a.stage - b.stage);

  stages.forEach((stage, index) => {
    const expectedStage = index + 1;

    if (stage.stage !== expectedStage) {
      throw new Error(
        `Stufe ${expectedStage} fehlt oder ist doppelt vorhanden.`
      );
    }

    if (stage.type !== "mc") {
      throw new Error(
        `Stufe ${stage.stage}: unbekannter Aufgabentyp "${stage.type}".`
      );
    }

    if (typeof stage.question !== "string" || !stage.question.trim()) {
      throw new Error(`Stufe ${stage.stage}: Die Frage fehlt.`);
    }

    if (!Array.isArray(stage.options) || stage.options.length < 2) {
      throw new Error(`Stufe ${stage.stage}: Antwortoptionen fehlen.`);
    }

    const validIndex =
      Number.isInteger(stage.correctIndex) &&
      stage.correctIndex >= 0 &&
      stage.correctIndex < stage.options.length;

    if (!validIndex) {
      throw new Error(`Stufe ${stage.stage}: correctIndex ist ungültig.`);
    }
  });

  return stages;
}
