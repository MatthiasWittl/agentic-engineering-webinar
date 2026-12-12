"use strict";

const PROFILES_STORAGE_KEY = "sylvester-profiles-v1";
const LEGACY_PROGRESS_KEY = APP_CONFIG.storageKey;
const MAX_PROFILES = 6;
const MAX_PROFILE_NAME_LENGTH = 20;

/**
 * Wraps localStorage so the game keeps working in private mode or when
 * storage is blocked. Writes also go to an in-memory map, which acts as a
 * session-only fallback.
 */
const appStorage = {
  available: true,
  memory: new Map(),

  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      this.available = false;
      return this.memory.has(key) ? this.memory.get(key) : null;
    }
  },

  set(key, value) {
    const stringValue = String(value);
    this.memory.set(key, stringValue);

    try {
      window.localStorage.setItem(key, stringValue);
      return true;
    } catch (error) {
      this.available = false;
      return false;
    }
  },

  remove(key) {
    this.memory.delete(key);

    try {
      window.localStorage.removeItem(key);
      return true;
    } catch (error) {
      this.available = false;
      return false;
    }
  },
};

const profileState = {
  profiles: [],
  activeId: null,
  storageAvailable: true,
  storageWarningShown: false,
};

function loadProfiles() {
  const parsed = parseStoredProfiles(appStorage.get(PROFILES_STORAGE_KEY));

  if (!parsed) {
    createDefaultProfileWithMigration();
    return;
  }

  profileState.profiles = parsed.profiles;
  profileState.activeId = parsed.activeId;
  profileState.storageAvailable = appStorage.available;

  if (!getProfileById(profileState.activeId)) {
    profileState.activeId = profileState.profiles[0].id;
    saveProfiles();
  }
}

function createDefaultProfileWithMigration() {
  const profile = createProfileObject("Spieler 1");
  profileState.profiles = [profile];
  profileState.activeId = profile.id;

  const legacyProgress = appStorage.get(LEGACY_PROGRESS_KEY);

  if (legacyProgress !== null) {
    const written = appStorage.set(
      progressStorageKey(profile.id),
      legacyProgress
    );

    if (written) {
      appStorage.remove(LEGACY_PROGRESS_KEY);
    }
  }

  saveProfiles();
  profileState.storageAvailable = appStorage.available;
}

function parseStoredProfiles(rawProfiles) {
  if (!rawProfiles) {
    return null;
  }

  try {
    const parsed = JSON.parse(rawProfiles);

    if (!parsed || !Array.isArray(parsed.profiles)) {
      return null;
    }

    const profiles = parsed.profiles
      .filter(
        (profile) =>
          profile &&
          typeof profile.id === "string" &&
          typeof profile.name === "string" &&
          profile.name.trim().length > 0
      )
      .slice(0, MAX_PROFILES)
      .map((profile) => ({
        id: profile.id,
        name: profile.name.trim().slice(0, MAX_PROFILE_NAME_LENGTH),
        createdAt: typeof profile.createdAt === "string" ? profile.createdAt : "",
      }));

    if (profiles.length === 0) {
      return null;
    }

    const activeId = profiles.some((profile) => profile.id === parsed.activeId)
      ? parsed.activeId
      : profiles[0].id;

    return { profiles, activeId };
  } catch (error) {
    return null;
  }
}

function saveProfiles() {
  appStorage.set(
    PROFILES_STORAGE_KEY,
    JSON.stringify({
      profiles: profileState.profiles,
      activeId: profileState.activeId,
    })
  );
  profileState.storageAvailable = appStorage.available;
}

function createProfileObject(name) {
  return {
    id: makeProfileId(),
    name,
    createdAt: new Date().toISOString(),
  };
}

function makeProfileId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `profile-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function progressStorageKey(profileId) {
  return `${LEGACY_PROGRESS_KEY}:${profileId}`;
}

function getActiveProfile() {
  return getProfileById(profileState.activeId);
}

function getProfileById(profileId) {
  return profileState.profiles.find((profile) => profile.id === profileId) || null;
}

function isProfileNameTaken(name, exceptProfileId) {
  const normalized = name.trim().toLowerCase();

  return profileState.profiles.some(
    (profile) =>
      profile.id !== exceptProfileId && profile.name.toLowerCase() === normalized
  );
}

function validateProfileName(name) {
  const trimmed = String(name).trim();

  if (!trimmed) {
    return { ok: false, message: "Bitte gib einen Namen ein." };
  }

  if (trimmed.length > MAX_PROFILE_NAME_LENGTH) {
    return {
      ok: false,
      message: `Der Name darf höchstens ${MAX_PROFILE_NAME_LENGTH} Zeichen lang sein.`,
    };
  }

  if (isProfileNameTaken(trimmed)) {
    return { ok: false, message: "Dieser Name ist bereits vergeben." };
  }

  return { ok: true, name: trimmed };
}

function createProfile(name) {
  if (profileState.profiles.length >= MAX_PROFILES) {
    return null;
  }

  const validation = validateProfileName(name);
  if (!validation.ok) {
    return null;
  }

  const profile = createProfileObject(validation.name);
  profileState.profiles.push(profile);
  profileState.activeId = profile.id;
  saveProfiles();
  return profile;
}

function setActiveProfile(profileId) {
  if (!getProfileById(profileId)) {
    return false;
  }

  profileState.activeId = profileId;
  saveProfiles();
  return true;
}

function deleteProfile(profileId) {
  if (profileState.profiles.length <= 1) {
    return false;
  }

  const index = profileState.profiles.findIndex(
    (profile) => profile.id === profileId
  );

  if (index === -1) {
    return false;
  }

  const wasActive = profileState.activeId === profileId;
  profileState.profiles.splice(index, 1);
  appStorage.remove(progressStorageKey(profileId));

  if (wasActive) {
    profileState.activeId = profileState.profiles[0].id;
  }

  saveProfiles();
  return true;
}
