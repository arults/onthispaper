import { NOT_ON_THIS_PAPER, findPaperLine, normalize } from "./paper.mjs";

export function citeFromModel(output, paper) {
  const raw = Array.isArray(output) ? output : [output];
  const cleaned = raw
    .map((item) => normalize(item))
    .filter(Boolean)
    .filter((item) => normalize(item) !== normalize(NOT_ON_THIS_PAPER));

  const cited = [];
  for (const item of cleaned) {
    const match = findPaperLine(item, paper);
    if (!match) {
      return {
        ok: false,
        answer: NOT_ON_THIS_PAPER,
        cited: [],
        reason: "refused_off_paper",
      };
    }
    if (!cited.includes(match)) cited.push(match);
  }

  if (cited.length === 0) {
    return {
      ok: true,
      answer: NOT_ON_THIS_PAPER,
      cited: [],
      reason: "not_on_this_paper",
    };
  }

  return {
    ok: true,
    answer: cited.join(" "),
    cited,
    reason: "from_this_paper",
  };
}
