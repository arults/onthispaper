export const NOT_ON_THIS_PAPER = "Not on this paper.";

export const SAMPLE_PAPER = {
  title: "Harbour Ferry",
  kind: "Open ticket",
  route: "Pier 4 to North Shore",
  valid: "Valid Tuesday 1 December",
  body: [
    "Boarding closes 10 minutes before departure.",
    "Bags must stay under 7 kg.",
    "Children under 5 travel free with an adult.",
    "The berth is shown on the pier board, not on this ticket.",
    "Return is not included.",
  ],
};

export function paperText(paper) {
  const header = [paper.title, paper.kind, paper.route, paper.valid]
    .map((line) => String(line ?? "").trim())
    .filter(Boolean);
  const body = (paper.body ?? []).map((line) => String(line).trim()).filter(Boolean);
  return [...header, ...body].join("\n");
}

export function paperLines(paper) {
  return paperText(paper)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function normalize(text) {
  return String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeLoose(text) {
  return normalize(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "");
}

export function lineOnPaper(line, paper) {
  const needle = normalizeLoose(line);
  if (!needle) return false;
  return paperLines(paper).some((existing) => normalizeLoose(existing) === needle);
}

export function findPaperLine(line, paper) {
  const needle = normalizeLoose(line);
  if (!needle) return null;
  return paperLines(paper).find((existing) => normalizeLoose(existing) === needle) ?? null;
}

export function parsePaper(text) {
  const lines = String(text ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    return { title: "", kind: "", route: "", valid: "", body: [] };
  }
  return {
    title: lines[0] ?? "",
    kind: lines[1] ?? "",
    route: lines[2] ?? "",
    valid: lines[3] ?? "",
    body: lines.slice(4),
  };
}
