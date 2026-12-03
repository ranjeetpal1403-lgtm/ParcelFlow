const TOKEN_KEY =
  "parcelflow:demo-access-token";

export const ACCESS_ENABLED =
  import.meta.env.PROD ||
  import.meta.env.VITE_DEMO_ACCESS_ENABLED === "true";

export function getDemoToken() {
  try {
    return sessionStorage.getItem(
      TOKEN_KEY
    ) || "";
  } catch {
    return "";
  }
}

export function setDemoToken(token) {
  sessionStorage.setItem(
    TOKEN_KEY,
    token
  );
}

export function clearDemoToken() {
  try {
    sessionStorage.removeItem(
      TOKEN_KEY
    );
  } catch {
    // Storage may be unavailable.
  }
}

export function lockWorkspace() {
  clearDemoToken();

  window.dispatchEvent(
    new Event("parcelflow:access-locked")
  );
}