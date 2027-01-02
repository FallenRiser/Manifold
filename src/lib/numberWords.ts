// Numbers from 0 to 999,999 in English and French words, cut at spaces and hyphens. The same rules as in
// scripts/seq_tasks.py; scripts/lab_lines_check.cjs compares the two.
const EN = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TEN = "x x twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const FR = "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf".split(" ");
const DIX = "x x vingt trente quarante cinquante soixante".split(" ");

export function english(n: number): string[] {
  if (n >= 1000) { const r = n % 1000; return [...english(Math.floor(n / 1000)), "thousand", ...(r ? [...(r < 100 ? ["and"] : []), ...english(r)] : [])]; }
  if (n >= 100) return [EN[Math.floor(n / 100)], "hundred", ...(n % 100 ? ["and", ...english(n % 100)] : [])];
  return n < 20 ? [EN[n]] : [TEN[Math.floor(n / 10)], ...(n % 10 ? [EN[n % 10]] : [])];
}
/** `last`: nothing follows, so quatre-vingts and deux cents keep their s. `belgian`: septante and nonante */
export function french(n: number, last = true, belgian = false): string[] {
  if (n >= 1000) { const k = Math.floor(n / 1000), r = n % 1000; return [...(k === 1 ? [] : french(k, false, belgian)), "mille", ...(r ? french(r, last, belgian) : [])]; }
  if (n >= 100) { const k = Math.floor(n / 100), r = n % 100; return [...(k === 1 ? [] : [FR[k]]), k > 1 && !r && last ? "cents" : "cent", ...(r ? french(r, last, belgian) : [])]; }
  if (n < 20) return FR[n].split("-");
  const t = Math.floor(n / 10), u = n % 10;
  if (belgian && (t === 7 || t === 9)) return [t === 7 ? "septante" : "nonante", ...(u === 1 ? ["et", "un"] : u ? [FR[u]] : [])];
  if (t === 7 || t === 9) return [...(t === 7 ? ["soixante"] : ["quatre", "vingt"]), ...(n === 71 ? ["et"] : []), ...FR[10 + u].split("-")];
  if (t === 8) return ["quatre", !u && last ? "vingts" : "vingt", ...(u ? [FR[u]] : [])];
  return [DIX[t], ...(u === 1 ? ["et", "un"] : u ? [FR[u]] : [])];
}

/** runs of `n` words that the candidate shares with the reference, each counted at most as often as the reference has it */
export function shared(a: string[], b: string[], n: number) {
  const runs = (w: string[]) => { const m = new Map<string, number>(); for (let i = 0; i + n <= w.length; i++) { const k = w.slice(i, i + n).join(" "); m.set(k, (m.get(k) ?? 0) + 1); } return m; };
  const x = runs(a), y = runs(b); let hit = 0, all = 0;
  x.forEach((c, k) => { hit += Math.min(c, y.get(k) ?? 0); all += c; });
  return { hit, all };
}
export function bleu(a: string[], b: string[]) {
  const p = [1, 2, 3, 4].map((n) => shared(a, b, n)), short = Math.min(1, Math.exp(1 - b.length / a.length));
  return { p, short, score: p.some((q) => !q.hit) ? 0 : short * Math.exp(p.reduce((s, q) => s + Math.log(q.hit / q.all), 0) / 4) };
}
