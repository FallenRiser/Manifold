import data from "@/data/wordVectors.json";

// 1,800 ordinary words of the forum messages as points with 40 numbers each, once from neighbours up to four words away
// ("wide") and once from direct neighbours only ("narrow"). Made by `python scripts/text_cases.py export`; stored as one
// byte for each number, and scaled to length 1 here.

export const WORDS = data.words.split(" ");
export const DIMS = data.dims;
const at = new Map(WORDS.map((w, i) => [w, i]));
const read = (s: string) => {
  const raw = atob(s), out: Float64Array[] = [];
  for (let i = 0; i < WORDS.length; i++) {
    const v = new Float64Array(DIMS);
    let l = 0;
    for (let j = 0; j < DIMS; j++) { const b = raw.charCodeAt(i * DIMS + j); v[j] = b > 127 ? b - 256 : b; l += v[j] * v[j]; }
    l = Math.sqrt(l) || 1;
    for (let j = 0; j < DIMS; j++) v[j] /= l;
    out.push(v);
  }
  return out;
};
const cache: Partial<Record<Kind, Float64Array[]>> = {};
export type Kind = "wide" | "narrow";
export const vectors = (kind: Kind = "wide") => (cache[kind] ??= read(data[kind]));
export const has = (w: string) => at.has(w);
export const vec = (w: string, kind: Kind = "wide") => vectors(kind)[at.get(w)!];
export const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
export const cosine = (a: ArrayLike<number>, b: ArrayLike<number>) => dot(a, b) / (Math.sqrt(dot(a, a) * dot(b, b)) || 1);
/** the k words that point most nearly the same way */
export function nearest(v: ArrayLike<number>, k: number, kind: Kind = "wide", skip: string[] = []) {
  const l = Math.sqrt(dot(v, v)) || 1;
  return vectors(kind).map((u, i) => ({ word: WORDS[i], cos: dot(u, v) / l })).filter((q) => !skip.includes(q.word)).sort((a, b) => b.cos - a.cos).slice(0, k);
}
/** all words of a text that have a point */
export const known = (t: string) => (t.toLowerCase().match(/[a-z]+/g) ?? []).filter(has);
