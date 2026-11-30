import { PATH, isFirebaseConfigured } from "./config.mjs";

// Decide the inference path. Cloud fallback is never silent: a person must
// press Send before any in-cloud call. The path is not a model self-report.
export function decidePath({
  firebaseConfig,
  appCheckReady = false,
  onDeviceAvailable = false,
  sendPressed = false,
} = {}) {
  if (!isFirebaseConfigured(firebaseConfig)) {
    return {
      path: PATH.PREVIEW,
      mayCallHybrid: false,
      mayCallCloud: false,
      mode: null,
      needsSend: false,
    };
  }

  if (!appCheckReady) {
    return {
      path: PATH.APP_CHECK_MISSING,
      mayCallHybrid: false,
      mayCallCloud: false,
      mode: null,
      needsSend: false,
    };
  }

  if (onDeviceAvailable) {
    return {
      path: PATH.ON_DEVICE,
      mayCallHybrid: true,
      mayCallCloud: false,
      mode: "ONLY_ON_DEVICE",
      needsSend: false,
    };
  }

  if (!sendPressed) {
    return {
      path: PATH.CLOUD_BLOCKED,
      mayCallHybrid: false,
      mayCallCloud: false,
      mode: null,
      needsSend: true,
    };
  }

  return {
    path: PATH.IN_CLOUD,
    mayCallHybrid: true,
    mayCallCloud: true,
    mode: "ONLY_IN_CLOUD",
    needsSend: false,
  };
}

export function labelSource(inferenceSource) {
  if (inferenceSource === "ON_DEVICE") return PATH.ON_DEVICE;
  if (inferenceSource === "IN_CLOUD") return PATH.IN_CLOUD;
  return null;
}
