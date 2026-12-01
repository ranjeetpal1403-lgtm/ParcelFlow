const PREFIX = "parcelflow:";

export function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(
      `${PREFIX}${key}`
    );

    return value
      ? JSON.parse(value)
      : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(
      `${PREFIX}${key}`,
      JSON.stringify(value)
    );

    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key) {
  try {
    localStorage.removeItem(
      `${PREFIX}${key}`
    );
  } catch {
    // Storage may be unavailable.
  }
}

export function getRecentTracking() {
  const recent = readStorage(
    "recent-tracking",
    []
  );

  return Array.isArray(recent)
    ? recent.filter(
        (item) => typeof item === "string"
      ).slice(0, 5)
    : [];
}

export function saveRecentTracking(number) {
  const normalized = number
    .trim()
    .toUpperCase();

  if (!normalized) {
    return;
  }

  const recent = getRecentTracking();

  const updated = [
    normalized,
    ...recent.filter(
      (item) => item !== normalized
    ),
  ].slice(0, 5);

  writeStorage(
    "recent-tracking",
    updated
  );
}