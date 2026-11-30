import { initializeApp } from "firebase/app";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  CustomProvider,
} from "firebase/app-check";
import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  InferenceMode,
  Schema,
} from "firebase/ai";
import { citeFromModel } from "./cite.mjs";
import { isFirebaseConfigured } from "./config.mjs";
import { paperText } from "./paper.mjs";

// Real Firebase AI Logic Hybrid Inference wiring. This module is imported
// and the SDK is called only when a real Spark project config is present.
// Do not invent a project id, API key, App Check token, or call evidence.

const SYSTEM = `You read one paper. You may only answer with exact lines copied from that paper, or say that the thing asked is not on this paper. Never paraphrase. Never add a fact that is not printed. If the question cannot be answered by a line on the paper, return an empty list.`;

function promptFor(paper, question) {
  return `${SYSTEM}

PAPER:
${paperText(paper)}

QUESTION:
${question}

Return JSON only, with a "lines" array of exact lines from the paper that answer the question. Use [] if the answer is not on this paper.`;
}

export function debugTokenFromWindow() {
  if (typeof window === "undefined") return null;
  const fromWindow = window.__APPCHECK_DEBUG_TOKEN__;
  if (typeof fromWindow === "string" && fromWindow.trim()) return fromWindow.trim();
  return null;
}

export async function startAppCheck(firebaseApp, { recaptchaSiteKey, debugToken } = {}) {
  if (debugToken) {
    const appCheck = initializeAppCheck(firebaseApp, {
      provider: new CustomProvider({
        getToken: async () => ({
          token: debugToken,
          expireTimeMillis: Date.now() + 60 * 60 * 1000,
        }),
      }),
      isTokenAutoRefreshEnabled: true,
    });
    return appCheck;
  }
  if (recaptchaSiteKey) {
    return initializeAppCheck(firebaseApp, {
      provider: new ReCaptchaEnterpriseProvider(recaptchaSiteKey),
      isTokenAutoRefreshEnabled: true,
    });
  }
  return null;
}

export async function readWithHybrid({
  firebaseConfig,
  recaptchaSiteKey,
  debugToken,
  paper,
  question,
  mode,
  initializeDevice = true,
} = {}) {
  if (!isFirebaseConfigured(firebaseConfig)) {
    throw new Error("Firebase is not configured. Not calling Hybrid Inference.");
  }
  if (mode !== "ONLY_ON_DEVICE" && mode !== "ONLY_IN_CLOUD") {
    throw new Error("Refusing a silent hybrid fallback. Mode must be explicit.");
  }

  const firebaseApp = initializeApp(firebaseConfig);
  const appCheck = await startAppCheck(firebaseApp, { recaptchaSiteKey, debugToken });
  if (!appCheck) {
    throw new Error("App Check is not ready. Not calling Hybrid Inference.");
  }

  const ai = getAI(firebaseApp, { backend: new GoogleAIBackend() });
  const inferenceMode =
    mode === "ONLY_ON_DEVICE" ? InferenceMode.ONLY_ON_DEVICE : InferenceMode.ONLY_IN_CLOUD;

  const model = getGenerativeModel(ai, {
    mode: inferenceMode,
    inCloudParams: {
      model: "gemini-3.5-flash-lite",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: Schema.object({
          properties: {
            lines: Schema.array({ items: Schema.string() }),
          },
        }),
      },
    },
  });

  if (mode === "ONLY_ON_DEVICE" && initializeDevice && typeof model.initializeDeviceModel === "function") {
    await model.initializeDeviceModel();
  }

  const result = await model.generateContent(promptFor(paper, question));
  // Return the exact SDK field. Official values are InferenceSource.ON_DEVICE
  // ("on_device") and InferenceSource.IN_CLOUD ("in_cloud"), attached
  // client-side on the enhanced response, not in the REST body.
  const inferenceSource = result?.response?.inferenceSource ?? null;
  const text = result?.response?.text?.() ?? "";
  let lines = [];
  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed?.lines)) lines = parsed.lines;
  } catch {
    lines = text ? [text] : [];
  }

  return {
    ...citeFromModel(lines, paper),
    inferenceSource,
    raw: text,
  };
}
