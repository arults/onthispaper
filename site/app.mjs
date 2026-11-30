import { SAMPLE_PAPER, paperText, parsePaper, NOT_ON_THIS_PAPER } from "./lib/paper.mjs";
import { previewRead } from "./lib/preview.mjs";
import { decidePath, observedInference, inferenceSourceQuote } from "./lib/path.mjs";
import { isFirebaseConfigured, PATH, honestyCopy, pathLabel } from "./lib/config.mjs";
import { firebaseConfig, recaptchaSiteKey } from "./firebase-config.js";

const QUESTIONS = [
  { label: "When does boarding close?", question: "When does boarding close?" },
  { label: "What time does it leave?", question: "What time does it leave?" },
];

const els = {
  path: document.getElementById("path"),
  ticket: document.getElementById("ticket"),
  stubTitle: document.getElementById("stub-title"),
  stubKind: document.getElementById("stub-kind"),
  route: document.getElementById("route"),
  valid: document.getElementById("valid"),
  body: document.getElementById("body"),
  stamp: document.getElementById("stamp"),
  questions: document.getElementById("questions"),
  form: document.getElementById("ask-form"),
  input: document.getElementById("question"),
  stage: document.getElementById("stage"),
  hero: document.getElementById("hero"),
  line: document.getElementById("line"),
  consent: document.getElementById("consent"),
  consentYes: document.getElementById("consent-yes"),
  consentNo: document.getElementById("consent-no"),
  honest: document.getElementById("honest"),
  togglePaper: document.getElementById("toggle-paper"),
  own: document.getElementById("own"),
  ownText: document.getElementById("own-text"),
  resetPaper: document.getElementById("reset-paper"),
};

let paper = structuredClone(SAMPLE_PAPER);
let sendPressed = false;
let pendingQuestion = "";
let onDeviceAvailable = false;

function currentConfig() {
  return firebaseConfig;
}

function appCheckReady() {
  if (!isFirebaseConfigured(currentConfig())) return false;
  const debug =
    typeof window !== "undefined" &&
    typeof window.__APPCHECK_DEBUG_TOKEN__ === "string" &&
    window.__APPCHECK_DEBUG_TOKEN__.trim();
  return Boolean(recaptchaSiteKey || debug);
}

function pathDecision() {
  return decidePath({
    firebaseConfig: currentConfig(),
    appCheckReady: appCheckReady(),
    onDeviceAvailable,
    sendPressed,
  });
}

function setPathBadge(path, { observed = false, inferenceSource = null } = {}) {
  const seen = observedInference(inferenceSource);
  const reallyObserved = Boolean(observed && seen.observed);
  const label = pathLabel(path, { observed: reallyObserved });
  els.path.textContent = reallyObserved
    ? `${label}\n${inferenceSourceQuote(seen.token)}`
    : label;
  els.path.dataset.path = path;
  if (reallyObserved) {
    els.path.dataset.inferenceSource = seen.token;
  } else if (els.path.dataset.inferenceSource !== undefined) {
    delete els.path.dataset.inferenceSource;
  }
  if (els.honest) els.honest.textContent = honestyCopy(path);
}

function setPressedQuestion(question) {
  const wanted = question.trim();
  for (const node of els.questions.querySelectorAll(".chip")) {
    node.setAttribute("aria-pressed", node.dataset.question === wanted ? "true" : "false");
  }
}

function revealAnswer() {
  const target = els.stage.dataset.tone === "idle" ? els.ticket : els.stage;
  if (typeof target.scrollIntoView === "function") {
    target.scrollIntoView({ block: "start", behavior: "smooth" });
  }
}

function renderPaper() {
  els.stubTitle.textContent = paper.title || "This paper";
  els.stubKind.textContent = paper.kind || "Note";
  els.route.textContent = paper.route || paper.title || "This paper";
  els.valid.textContent = paper.valid || "";
  els.body.replaceChildren();
  const lines = paper.body?.length
    ? paper.body
    : paperText(paper).split("\n").filter(Boolean);
  for (const line of paper.body ?? []) {
    const p = document.createElement("p");
    p.textContent = line;
    p.dataset.line = line;
    els.body.append(p);
  }
  if ((paper.body ?? []).length === 0) {
    for (const line of lines.slice(4)) {
      const p = document.createElement("p");
      p.textContent = line;
      p.dataset.line = line;
      els.body.append(p);
    }
  }
}

function clearMarks() {
  for (const node of els.body.querySelectorAll(".mark")) node.classList.remove("mark");
}

function markCited(cited) {
  clearMarks();
  const wanted = new Set(cited);
  for (const node of els.body.querySelectorAll("p")) {
    if (wanted.has(node.dataset.line)) node.classList.add("mark");
  }
}

function showStamp(tone, text) {
  if (!text) {
    els.stamp.hidden = true;
    return;
  }
  els.stamp.hidden = false;
  els.stamp.dataset.tone = tone;
  els.stamp.textContent = text;
}

function showAnswer(result, path, { inferenceSource = null } = {}) {
  const seen = observedInference(inferenceSource);
  const tone =
    result.answer === NOT_ON_THIS_PAPER || result.reason === "refused_off_paper"
      ? "refused"
      : "posted";
  els.stage.dataset.tone = tone;
  els.hero.textContent = result.answer;
  els.line.textContent =
    result.source === "preview"
      ? "Preview reader — not a Firebase Hybrid Inference call."
      : seen.observed && path === PATH.ON_DEVICE
        ? "Read on this device."
        : seen.observed && path === PATH.IN_CLOUD
          ? "Read in the cloud."
          : path === PATH.SOURCE_MISSING
            ? "The call returned without an inferenceSource."
            : "From this paper.";
  markCited(result.cited ?? []);
  showStamp(tone, tone === "refused" ? "Not on this paper" : "On this paper");
  setPathBadge(path, { observed: seen.observed, inferenceSource: seen.token });
  revealAnswer();
}

function resetStage() {
  els.stage.dataset.tone = "idle";
  els.hero.textContent = "Ask about this paper.";
  els.line.textContent = "Answers are exact lines from the paper in your hand.";
  els.stamp.hidden = true;
  els.consent.hidden = true;
  clearMarks();
  setPressedQuestion("");
  setPathBadge(pathDecision().path);
}

async function detectOnDevice() {
  onDeviceAvailable = false;
  try {
    if (typeof LanguageModel !== "undefined" && LanguageModel.availability) {
      const state = await LanguageModel.availability();
      onDeviceAvailable = state === "available";
    }
  } catch {
    onDeviceAvailable = false;
  }
  setPathBadge(pathDecision().path);
}

async function ask(question) {
  const trimmed = question.trim();
  if (!trimmed) return;
  setPressedQuestion(trimmed);
  const decision = pathDecision();
  if (!decision.mayCallHybrid) setPathBadge(decision.path);

  if (decision.path === PATH.CLOUD_BLOCKED) {
    pendingQuestion = trimmed;
    els.consent.hidden = false;
    els.stage.dataset.tone = "refused";
    els.hero.textContent = "Not sent.";
    els.line.textContent = "This device cannot read this here. The paper has not left this browser.";
    showStamp("refused", "Not sent");
    clearMarks();
    revealAnswer();
    return;
  }

  els.consent.hidden = true;

  if (!decision.mayCallHybrid) {
    const result = previewRead(trimmed, paper);
    showAnswer(result, PATH.PREVIEW);
    return;
  }

  els.stage.dataset.tone = "pending";
  els.hero.textContent = "Reading…";
  els.line.textContent =
    decision.mode === "ONLY_ON_DEVICE"
      ? "Trying this device."
      : "Sending to the cloud after you pressed Send.";
  clearMarks();
  showStamp("", "");

  try {
    const hybrid = await import("./hybrid.bundle.js");
    const debugToken =
      typeof window !== "undefined" && typeof window.__APPCHECK_DEBUG_TOKEN__ === "string"
        ? window.__APPCHECK_DEBUG_TOKEN__.trim()
        : null;
    const result = await hybrid.readWithHybrid({
      firebaseConfig: currentConfig(),
      recaptchaSiteKey,
      debugToken,
      paper,
      question: trimmed,
      mode: decision.mode,
    });
    const seen = observedInference(result.inferenceSource);
    if (seen.observed) {
      result.source = seen.path;
      showAnswer(result, seen.path, { inferenceSource: seen.token });
    } else {
      // A successful call is not official evidence without the SDK field.
      // Do not fall back to decision.path and claim a source.
      result.source = "hybrid_unlabeled";
      showAnswer(result, PATH.SOURCE_MISSING);
    }
  } catch (error) {
    els.stage.dataset.tone = "refused";
    els.hero.textContent = "Not sent.";
    els.line.textContent =
      error instanceof Error ? error.message : "The hybrid call did not run.";
    showStamp("refused", "Not sent");
    clearMarks();
    setPathBadge(pathDecision().path);
    revealAnswer();
  }
}

function renderQuestions() {
  els.questions.replaceChildren();
  for (const item of QUESTIONS) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = item.label;
    button.dataset.question = item.question;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      els.input.value = item.question;
      ask(item.question);
    });
    els.questions.append(button);
  }
}

els.form.addEventListener("submit", (event) => {
  event.preventDefault();
  ask(els.input.value);
});

els.consentYes.addEventListener("click", () => {
  sendPressed = true;
  els.consent.hidden = true;
  const question = pendingQuestion;
  pendingQuestion = "";
  ask(question);
});

els.consentNo.addEventListener("click", () => {
  sendPressed = false;
  pendingQuestion = "";
  els.consent.hidden = true;
  els.stage.dataset.tone = "refused";
  els.hero.textContent = "Not sent.";
  els.line.textContent = "The paper stayed in this browser.";
  showStamp("refused", "Not sent");
  setPathBadge(pathDecision().path);
});

els.togglePaper.addEventListener("click", () => {
  const open = els.own.hidden;
  els.own.hidden = !open;
  if (open) els.ownText.value = paperText(paper);
});

els.own.addEventListener("submit", (event) => {
  event.preventDefault();
  paper = parsePaper(els.ownText.value);
  sendPressed = false;
  els.own.hidden = true;
  renderPaper();
  resetStage();
});

els.resetPaper.addEventListener("click", () => {
  paper = structuredClone(SAMPLE_PAPER);
  els.ownText.value = paperText(paper);
  sendPressed = false;
  els.own.hidden = true;
  renderPaper();
  resetStage();
});

renderQuestions();
renderPaper();
resetStage();
detectOnDevice();
