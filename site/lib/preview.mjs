import { citeFromModel } from "./cite.mjs";
import { NOT_ON_THIS_PAPER, paperLines, normalizeLoose } from "./paper.mjs";

const STOP = new Set([
  "a", "an", "the", "and", "or", "to", "of", "on", "in", "for", "is", "my",
  "what", "when", "where", "which", "who", "does", "do", "it", "this", "that",
  "are", "be", "with", "from", "at", "by", "i", "me", "we", "our",
]);

function tokens(text) {
  return normalizeLoose(text)
    .split(" ")
    .filter((word) => word && !STOP.has(word));
}

function stems(word) {
  const forms = new Set([word]);
  if (word.endsWith("es") && word.length > 4) forms.add(word.slice(0, -2));
  if (word.endsWith("s") && word.length > 3) forms.add(word.slice(0, -1));
  return forms;
}

function hasToken(have, word) {
  if (have.has(word)) return true;
  for (const form of stems(word)) {
    if (have.has(form)) return true;
    for (const held of have) {
      if (stems(held).has(form)) return true;
    }
  }
  return false;
}

// A deterministic preview reader. It only returns exact lines already on the
// paper, or "Not on this paper." It is not Firebase AI Logic.
export function previewRead(question, paper) {
  const asked = tokens(question);
  if (asked.length === 0) {
    return {
      ...citeFromModel([], paper),
      source: "preview",
    };
  }

  let best = null;
  let bestScore = 0;
  for (const line of paperLines(paper)) {
    const have = new Set(tokens(line));
    if (have.size === 0) continue;
    const overlap = asked.filter((word) => hasToken(have, word)).length;
    const score = overlap / asked.length;
    if (score > bestScore) {
      bestScore = score;
      best = line;
    }
  }

  // Need a clear overlap. One shared word in a short question is not enough
  // when the paper only mentions the thing to say it is elsewhere.
  if (!best || bestScore < 0.5) {
    return {
      ...citeFromModel([], paper),
      source: "preview",
    };
  }

  return {
    ...citeFromModel([best], paper),
    source: "preview",
  };
}

export function previewUnavailableAnswer() {
  return {
    ok: true,
    answer: NOT_ON_THIS_PAPER,
    cited: [],
    reason: "not_on_this_paper",
    source: "preview",
  };
}
