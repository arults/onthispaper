const REQUIRED = ["apiKey", "authDomain", "projectId", "appId"];

function looksInvented(value) {
  const text = String(value);
  return (
    /YOUR_|TODO|CHANGEME|placeholder|example\.com|replace-me/i.test(text) ||
    text.trim() === ""
  );
}

export function isFirebaseConfigured(config) {
  if (!config || typeof config !== "object") return false;
  return REQUIRED.every((key) => typeof config[key] === "string" && !looksInvented(config[key]));
}

export const PATH = {
  PREVIEW: "preview",
  ON_DEVICE: "on_device",
  CLOUD_BLOCKED: "cloud_blocked",
  IN_CLOUD: "in_cloud",
  NOT_CONFIGURED: "not_configured",
  APP_CHECK_MISSING: "app_check_missing",
};

export const PATH_LABEL = {
  preview: "Preview reader — Firebase Hybrid Inference is not connected",
  on_device: "Read on this device",
  cloud_blocked: "This device cannot read this here — not sent",
  in_cloud: "Read in the cloud",
  not_configured: "Preview reader — Firebase Hybrid Inference is not connected",
  app_check_missing: "App Check is not ready — not sent",
};
