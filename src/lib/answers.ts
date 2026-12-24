// What the reader has answered, kept in this browser only. Every problem on the site has one key
// ("/learn/…#id"). A wrong answer, or opening the solution without trying, puts the problem on the
// "Come back to these" list at /practice; getting it right later takes it off.

const KEY = "manifold-answers";

export type Attempt = { ok: boolean; at: number; page: string; text: string };

export function getAnswers(): Record<string, Attempt> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export function saveAnswer(key: string, a: Attempt | null) {
  const all = getAnswers();
  if (a) all[key] = a;
  else delete all[key];
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // storage full or blocked: the page still works, it just will not remember
  }
}

/** "3/8" → 0.375, "40%" → 0.4, "−2" → −2, anything else → NaN */
export function readNumber(s: string): number {
  const t = s.trim().replace(/[−–]/g, "-").replace(/,(?=\d{3}\b)/g, "").replace(/\s+/g, "");
  if (t.endsWith("%")) return readNumber(t.slice(0, -1)) / 100;
  const f = /^(-?\d*\.?\d+)\/(\d*\.?\d+)$/.exec(t);
  if (f) return Number(f[1]) / Number(f[2]);
  return /^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(t) ? Number(t) : NaN;
}

/** The letters or numbers a problem's `verify` holds. */
export const wanted = (p: { verify: string }) => p.verify.split(",").map((s) => s.trim());

/** Marks an answer against `verify`: the exact set of letters, or every number in its box. */
export function isRight(p: { verify: string; options?: unknown[] }, given: string[]): boolean {
  const want = wanted(p);
  return p.options ? [...given].sort().join() === [...want].sort().join() : want.every((w, i) => sameNumber(given[i] ?? "", w));
}

const decimals = (s: string) => /\.(\d+)/.exec(s)?.[1].length ?? 0;

/** Is the reader's number the published one? Published answers are rounded, so either it matches to the
 *  places printed, or it is a fair rounding of it to two places or more. Whole numbers must be exact. */
export function sameNumber(typed: string, published: string): boolean {
  const v = readNumber(typed), g = readNumber(published);
  if (Number.isNaN(v)) return false;
  const off = Math.abs(v - g), d = decimals(published), typedPlaces = typed.includes("/") ? 9 : decimals(typed);
  if (/^-?\d+$/.test(published.trim())) return off < 1e-9;
  if (off <= (published.includes("/") ? 1e-9 : 0.5 * 10 ** -d + 1e-12)) return true;
  return typedPlaces >= 2 && off <= 0.5 * 10 ** -typedPlaces + 1e-12 && off <= 0.02 * Math.abs(g);
}
