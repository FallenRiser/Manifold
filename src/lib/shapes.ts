// Bell curves that can be made lopsided or given heavier or lighter tails: the sinh-arcsinh family of
// Jones and Pewsey. A standard normal z becomes sinh((asinh z + lean) / tight), which never turns back on
// itself, so quantiles stay in order. Everything here is shifted and scaled to mean 0 and spread 1.

export type Shape = { from: (z: number) => number; to: (x: number) => number; skewness: number };

/** `lean` > 0 stretches the right side; `tight` < 1 makes the tails heavier, > 1 lighter */
export function shapeOf(lean: number, tight = 1): Shape {
  const raw = (z: number) => Math.sinh((Math.asinh(z) + lean) / tight);
  let w = 0, m = 0, v = 0, s = 0;
  const steps = 2400, at = (i: number) => -8 + (16 * i) / steps, bell = (z: number) => Math.exp((-z * z) / 2);
  for (let i = 0; i <= steps; i++) { const b = bell(at(i)); w += b; m += b * raw(at(i)); }
  m /= w;
  for (let i = 0; i <= steps; i++) { const b = bell(at(i)), d = raw(at(i)) - m; v += b * d * d; s += b * d ** 3; }
  const sd = Math.sqrt(v / w);
  return { from: (z) => (raw(z) - m) / sd, to: (x) => Math.sinh(tight * Math.asinh(x * sd + m) - lean), skewness: Math.abs(lean) < 1e-9 ? 0 : s / w / sd ** 3 };
}

/** the share of a standard normal below z */
export function below(z: number): number {
  if (z < 0) return 1 - below(-z);
  const t = 1 / (1 + 0.2316419 * z), d = 0.3989423 * Math.exp((-z * z) / 2);
  return 1 - d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
}
