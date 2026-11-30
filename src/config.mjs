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
  SOURCE_MISSING: "source_missing",
};

export const PATH_LABEL = {
  preview: "Preview reader\nFirebase Hybrid Inference is not connected",
  on_device: "Read on this device",
  cloud_blocked: "This device cannot read this here — not sent",
  in_cloud: "Read in the cloud",
  not_configured: "Preview reader\nFirebase Hybrid Inference is not connected",
  app_check_missing: "App Check is not ready — not sent",
  source_missing: "The call returned without an inferenceSource",
};

export function honestyCopy(path) {
  if (path === PATH.ON_DEVICE || path === PATH.IN_CLOUD) {
    return "Sample ticket, not a live booking. Answers are exact lines from the paper in your hand.";
  }
  if (path === PATH.SOURCE_MISSING) {
    return "Sample ticket, not a live booking. Answers are exact lines from the paper in your hand. The call returned without an inferenceSource.";
  }
  if (path === PATH.CLOUD_BLOCKED) {
    return "Sample ticket, not a live booking. The paper stays in this browser until you press Send to the cloud.";
  }
  if (path === PATH.APP_CHECK_MISSING) {
    return "Sample ticket, not a live booking. App Check is not ready, so nothing was sent.";
  }
  return "Sample ticket, not a live booking. The preview reader only repeats exact lines already on the paper. A real Firebase Hybrid Inference call is not connected yet.";
}

export function pathLabel(path, { observed = false } = {}) {
  if (!observed && (path === PATH.ON_DEVICE || path === PATH.IN_CLOUD)) {
    return "Firebase Hybrid Inference is ready";
  }
  return PATH_LABEL[path] ?? PATH_LABEL.preview;
}
