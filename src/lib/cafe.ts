// Twelve one-line café reviews: the running example of "Text as numbers". The same lines stand in CAFE_SETUP
// (lib/runtimeSetup.ts) for the Run button; scripts/alg_cases/words.py checks that the two agree.
export const REVIEWS: { text: string; good: boolean }[] = [
  { text: "the coffee was good not bad", good: true },
  { text: "the coffee was bad not good", good: false },
  { text: "great cake and great coffee", good: true },
  { text: "cold soup and slow service", good: false },
  { text: "the soup was hot and the bread was fresh", good: true },
  { text: "the bread was old and the soup was cold", good: false },
  { text: "friendly service and fresh cake", good: true },
  { text: "the cake was dry", good: false },
  { text: "hot coffee and fast service", good: true },
  { text: "slow service the coffee was cold", good: false },
  { text: "warm tea friendly waiter", good: true },
  { text: "we waited an hour for cold tea", good: false },
];

export const split = (t: string) => t.toLowerCase().match(/[a-z']+/g) ?? [];
export const tally = (words: string[]) => { const m = new Map<string, number>(); for (const w of words) m.set(w, (m.get(w) ?? 0) + 1); return m; };
/** how many of the texts hold each word */
export const docFreq = (texts: string[]) => { const m = new Map<string, number>(); for (const t of texts) for (const w of new Set(split(t))) m.set(w, (m.get(w) ?? 0) + 1); return m; };
export const dotOf = (a: Map<string, number>, b: Map<string, number>) => { let s = 0; a.forEach((v, w) => { s += v * (b.get(w) ?? 0); }); return s; };
export const lengthOf = (a: Map<string, number>) => Math.sqrt(dotOf(a, a));
export const cosine = (a: Map<string, number>, b: Map<string, number>) => { const l = lengthOf(a) * lengthOf(b); return l ? dotOf(a, b) / l : 0; };
/** counts times log2(N / number of texts with the word) */
export const tfidf = (words: string[], df: Map<string, number>, n: number) => { const m = tally(words); m.forEach((c, w) => m.set(w, c * Math.log2(n / (df.get(w) ?? n)))); return m; };
