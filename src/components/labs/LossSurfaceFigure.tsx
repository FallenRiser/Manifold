const GRID = [-1, -0.66, -0.33, 0, 0.33, 0.66, 1];
const SAMPLES = 13;

function project(u: number, v: number): [number, number] {
  const z = 0.5 * (u * u + v * v);
  return [160 + (u - v) * 58, 128 + (u + v) * 26 - z * 64];
}

function polyline(fixed: number, axis: "u" | "v"): string {
  const pts: string[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    const t = -1 + (2 * i) / (SAMPLES - 1);
    const [x, y] = axis === "u" ? project(fixed, t) : project(t, fixed);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

const depth = (c: number) => 0.28 + ((c + 1) / 2) * 0.5;

// Gradient descent on this very bowl, z = (u² + v²)/2, with a rate of 0.35: each step keeps 65% of what's
// left, in both directions at once, so from above the path is a straight line with shrinking steps.
const START: [number, number] = [0.95, -0.7];
const STEPS = Array.from({ length: 11 }, (_, i) => project(START[0] * 0.65 ** i, START[1] * 0.65 ** i));
const PATH = Array.from({ length: 25 }, (_, i) => project(START[0] * (1 - i / 24), START[1] * (1 - i / 24)));
const descent = PATH.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`);

export function LossSurfaceFigure() {
  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "16px 16px 8px", margin: "1.6rem 0" }}>
      <div className="font-display" style={{ fontSize: 14, fontWeight: 500, color: "var(--ink)", marginBottom: 2 }}>
        The loss surface
      </div>
      <div style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 6 }}>
        every point is one possible line; its height is that line&rsquo;s error
      </div>
      <svg viewBox="0 0 320 230" style={{ width: "100%", height: "auto", display: "block", maxWidth: 420, margin: "0 auto" }} role="img" aria-label="A bowl-shaped loss surface with a path descending to the minimum at the bottom.">
        <g fill="none" stroke="var(--brand)" strokeWidth={1.1} strokeLinejoin="round">
          {GRID.map((u) => (
            <polyline key={`u${u}`} points={polyline(u, "u")} strokeOpacity={depth(u)} />
          ))}
          {GRID.map((v) => (
            <polyline key={`v${v}`} points={polyline(v, "v")} strokeOpacity={depth(v)} />
          ))}
        </g>
        <polyline points={descent.join(" ")} fill="none" stroke="var(--c-neural)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        {STEPS.map(([x, y], i) => <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={i ? 2.6 : 3.6} fill="var(--c-neural)" />)}
        <circle cx={project(0, 0)[0]} cy={project(0, 0)[1]} r={4.5} fill="var(--good)" />
        <text x={project(0, 0)[0] + 9} y={project(0, 0)[1] + 4} fontSize={11} fill="var(--muted)">the best line</text>
      </svg>
    </div>
  );
}
