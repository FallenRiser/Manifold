// Runs a small stored network, layer by layer: [weights, borders, bend after it]. No data in here, so a lab that only needs this
// doesn't load the others' networks.
export type Net = [number[][], number[], string][];

export function through(net: Net, x: number[]) {
  let h = x;
  for (const [W, b, bend] of net) {
    const out = W.map((w, i) => { let s = b[i]; for (let j = 0; j < w.length; j++) s += w[j] * h[j]; return s; });
    h = bend === "ReLU" ? out.map((v) => (v > 0 ? v : 0)) : bend === "Sigmoid" ? out.map((v) => 1 / (1 + Math.exp(-v))) : out;
  }
  return h;
}

export const grid = (x: number[]) => Array.from({ length: 8 }, (_, i) => x.slice(i * 8, i * 8 + 8).map((v) => Math.round(Math.max(0, Math.min(1, v)) * 100) / 100));
