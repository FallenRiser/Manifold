// Landscapes and optimisers for the "Optimisers" labs. Written apart from scripts/optim_cases.py, which trains the same
// optimisers on the same landscapes; scripts/lab_lines_check.cjs compares the two.
//
// Every optimiser is put together from four parts: which gradient it takes, what it remembers, how it scales each
// weight, and how big the step is. OPTS names the usual combinations; the mixer lab lets the reader choose.

export type P2 = [number, number];
export type Land = { name: string; f: (p: P2) => number; g: (p: P2) => P2; start: P2; goal: string };
export const LANDS: Record<string, Land> = {
  bowl: { name: "round bowl", f: ([x, y]) => (x * x + y * y) / 2, g: ([x, y]) => [x, y], start: [-2.6, 1.6], goal: "equally steep on all sides" },
  valley: { name: "narrow valley", f: ([x, y]) => (x * x + 25 * y * y) / 2, g: ([x, y]) => [x, 25 * y], start: [-2.6, 1], goal: "25 times as steep across as along" },
  plateau: { name: "plateau with a hole", f: ([x, y]) => 2 - 2 * Math.exp(-(x * x + y * y) / 2), g: ([x, y]) => { const e = 2 * Math.exp(-(x * x + y * y) / 2); return [e * x, e * y]; }, start: [-2.6, 1.4], goal: "nearly flat far out" },
  saddle: { name: "saddle", f: ([x, y]) => x ** 4 / 4 - (x * x) / 2 + (y * y) / 2 + 0.25, g: ([x, y]) => [x ** 3 - x, y], start: [-0.01, 1.8], goal: "flat in the middle, two ways down" },
};
export type LandName = keyof typeof LANDS;

export type Parts = {
  /** which gradient: as it is, with noise on it, or cut to length 1 */
  take: "plain" | "clipped";
  /** nothing, a rolling ball, a ball that looks ahead, or the fading mean that Adam uses */
  memory: "none" | "ball" | "ahead" | "mean";
  /** divide by nothing, by all slopes so far, by the recent ones, or keep only the sign */
  scale: "none" | "all" | "recent" | "sign";
  /** the factor on the step at step k of n */
  pace: "constant" | "cooling" | "warm";
};
export type OptName = "sgd" | "momentum" | "nesterov" | "adagrad" | "rmsprop" | "adam" | "sign";
export const OPTS: Record<OptName, { name: string; parts: Parts; ink: string; text: string }> = {
  sgd: { name: "plain descent", parts: { take: "plain", memory: "none", scale: "none", pace: "constant" }, ink: "var(--muted)", text: "var(--ink)" },
  momentum: { name: "momentum", parts: { take: "plain", memory: "ball", scale: "none", pace: "constant" }, ink: "var(--mark-regression)", text: "var(--c-regression)" },
  nesterov: { name: "Nesterov", parts: { take: "plain", memory: "ahead", scale: "none", pace: "constant" }, ink: "var(--mark-clustering)", text: "var(--c-clustering)" },
  adagrad: { name: "AdaGrad", parts: { take: "plain", memory: "none", scale: "all", pace: "constant" }, ink: "var(--mark-trees)", text: "var(--c-trees)" },
  rmsprop: { name: "RMSProp", parts: { take: "plain", memory: "none", scale: "recent", pace: "constant" }, ink: "var(--mark-dimred)", text: "var(--c-dimred)" },
  adam: { name: "Adam", parts: { take: "plain", memory: "mean", scale: "recent", pace: "constant" }, ink: "var(--mark-neural)", text: "var(--c-neural)" },
  sign: { name: "sign only", parts: { take: "plain", memory: "none", scale: "sign", pace: "constant" }, ink: "var(--mark-classification)", text: "var(--c-classification)" },
};

const B1 = 0.9, B2 = 0.99, EPS = 1e-8;
export type Opts = { rate: number; steps: number; b1?: number; b2?: number; start?: P2; noise?: (k: number) => P2; correct?: boolean };

/** the whole path of an optimiser put together from its parts; stops early when it flies off */
export function walk(land: Pick<Land, "f" | "g" | "start">, parts: Parts, { rate, steps, b1 = B1, b2 = B2, start, noise, correct = true }: Opts): P2[] {
  let p: P2 = [...(start ?? land.start)] as P2;
  const path: P2[] = [p], m: P2 = [0, 0], v: P2 = [0, 0];
  for (let k = 1; k <= steps; k++) {
    const at: P2 = parts.memory === "ahead" ? [p[0] + b1 * m[0], p[1] + b1 * m[1]] : p;
    let g = land.g(at);
    if (noise) { const z = noise(k); g = [g[0] + z[0], g[1] + z[1]]; }
    if (parts.take === "clipped") { const l = Math.hypot(...g); if (l > 1) g = [g[0] / l, g[1] / l]; }
    const lr = rate * (parts.pace === "constant" ? 1 : parts.pace === "cooling" ? 0.5 * (1 + Math.cos((Math.PI * (k - 1)) / steps)) : Math.min(1, k / Math.max(1, steps * 0.1)) * 0.5 * (1 + Math.cos((Math.PI * (k - 1)) / steps)));
    const q: P2 = [p[0], p[1]];
    for (let i = 0; i < 2; i++) {
      if (parts.scale === "all") v[i] += g[i] * g[i];
      if (parts.scale === "recent") v[i] = b2 * v[i] + (1 - b2) * g[i] * g[i];
      // only Adam corrects its start; RMSProp in its original form doesn't
      const fair = parts.scale === "recent" && parts.memory === "mean" && correct ? 1 - b2 ** k : 1, by = parts.scale === "none" || parts.scale === "sign" ? 1 : Math.sqrt(v[i] / fair) + EPS;
      if (parts.memory === "mean") { m[i] = b1 * m[i] + (1 - b1) * g[i]; const h = m[i] / (correct ? 1 - b1 ** k : 1); q[i] = p[i] - lr * (parts.scale === "sign" ? Math.sign(h) : h / by); }
      else { const h = parts.scale === "sign" ? Math.sign(g[i]) : g[i] / by; if (parts.memory === "none") q[i] = p[i] - lr * h; else { m[i] = b1 * m[i] - lr * h; q[i] = p[i] + m[i]; } }
    }
    if (!q.every((x) => Math.abs(x) < 1e6)) break;
    p = q; path.push(p);
  }
  return path;
}

/** the first step from which the height stays below `under`, or null if it never does */
export function arrives(land: Pick<Land, "f">, path: P2[], steps: number, under = 0.001): number | null {
  if (path.length <= steps) return null;
  for (let i = path.length - 1; i >= 0; i--) if (!(land.f(path[i]) <= under)) return i < steps * 0.966 ? i + 1 : null;
  return 0;
}
