// The calculator of the timed papers: reads "2*sqrt(3)^2 - ln(e)" and works it out. No eval.
//
//   sum     = product (+ or −) product …
//   product = signed (× or ÷ or nothing at all) signed …       2pi, 3(4+1)
//   signed  = − signed, or power
//   power   = after ^ signed                                    2^3^2 = 2^9, −3^2 = −9
//   after   = atom, then any number of ! or %

const FN: Record<string, (x: number) => number> = {
  sqrt: Math.sqrt, ln: Math.log, log: Math.log10, exp: Math.exp, abs: Math.abs,
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
};
const factorial = (n: number) => {
  if (!Number.isInteger(n) || n < 0) return NaN;
  let r = 1;
  for (let i = 2; i <= n && Number.isFinite(r); i++) r *= i;
  return r;
};

/** The value, or undefined if it can't be read. `degrees` applies to the angles of sin, cos and tan. */
export function calculate(text: string, degrees = false): number | undefined {
  const t = text.replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/[−–]/g, "-").replace(/π/g, " pi ").replace(/√/g, " sqrt ").toLowerCase();
  const toks = t.match(/\d+\.?\d*(?:e[+-]?\d+)?|\.\d+(?:e[+-]?\d+)?|[a-z]+|[-+*/^()!%]|\S/g) ?? [];
  let i = 0;
  const fail = (): never => { throw new Error("unreadable"); };
  const sum = (): number => {
    let v = product();
    while (toks[i] === "+" || toks[i] === "-") v = toks[i++] === "+" ? v + product() : v - product();
    return v;
  };
  const product = (): number => {
    let v = signed();
    for (;;) {
      if (toks[i] === "*") { i++; v *= signed(); }
      else if (toks[i] === "/") { i++; v /= signed(); }
      else if (toks[i] && /^[a-z(]/.test(toks[i])) v *= power();
      else return v;
    }
  };
  const signed = (): number => (toks[i] === "-" ? (i++, -signed()) : toks[i] === "+" ? (i++, signed()) : power());
  const power = (): number => {
    const v = after();
    return toks[i] === "^" ? (i++, v ** signed()) : v;
  };
  const after = (): number => {
    let v = atom();
    while (toks[i] === "!" || toks[i] === "%") v = toks[i++] === "!" ? factorial(v) : v / 100;
    return v;
  };
  const atom = (): number => {
    const k = toks[i++];
    if (k === undefined) return fail();
    if (/^[\d.]/.test(k)) return Number(k);
    if (k === "(") {
      const v = sum();
      if (toks[i] === ")") i++;
      else if (i < toks.length) fail(); // a bracket left open at the very end is fine
      return v;
    }
    if (k === "pi") return Math.PI;
    if (k === "e") return Math.E;
    if (!(k in FN)) return fail();
    const turn = Math.PI / 180, x = after();
    if (degrees && /^(sin|cos|tan)$/.test(k)) return FN[k](x * turn);
    return degrees && k[0] === "a" && k !== "abs" ? FN[k](x) / turn : FN[k](x);
  };
  try {
    const v = sum();
    return i === toks.length && !Number.isNaN(v) ? v : undefined;
  } catch {
    return undefined;
  }
}

/** ten figures at most, and no 0.30000000000000004 */
export const pretty = (v: number) => {
  if (!Number.isFinite(v)) return v > 0 ? "∞" : "−∞";
  const a = Math.abs(v), s = a < 1e-15 ? "0" : a >= 1e10 || a < 1e-6 ? v.toExponential(6).replace(/\.?0+e/, "e") : String(Number(v.toPrecision(10)));
  return s.replace(/-/g, "−");
};
