// The distance between two spellings: how many letters must be put in, taken out or replaced? The table is filled row by row,
// and the way back through it lists the changes.
export type Move = "keep" | "replace" | "delete" | "insert";
export type Step = { move: Move; from: string; to: string; i: number; j: number };

export function table(a: string, b: string) {
  const T = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) T[i][j] = Math.min(T[i - 1][j] + 1, T[i][j - 1] + 1, T[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return T;
}
export const distance = (a: string, b: string) => { const T = table(a, b); return T[a.length][b.length]; };

/** the changes, first letter first; where several ways are equally short it prefers the diagonal */
export function changes(a: string, b: string): Step[] {
  const T = table(a, b), out: Step[] = []; let i = a.length, j = b.length;
  while (i || j) {
    if (i && j && T[i][j] === T[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { out.push({ move: a[i - 1] === b[j - 1] ? "keep" : "replace", from: a[i - 1], to: b[j - 1], i, j }); i--; j--; }
    else if (i && T[i][j] === T[i - 1][j] + 1) { out.push({ move: "delete", from: a[i - 1], to: "", i, j }); i--; }
    else { out.push({ move: "insert", from: "", to: b[j - 1], i, j }); j--; }
  }
  return out.reverse();
}

/** the words of a list that are nearest to a spelling, the more frequent ones first among equals (the list is sorted by frequency) */
export const nearestSpellings = (w: string, words: string[], k = 5) => words.map((v, r) => ({ v, r, d: Math.abs(v.length - w.length) > 3 ? 9 : distance(w, v) })).sort((p, q) => p.d - q.d || p.r - q.r).slice(0, k);
