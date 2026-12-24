// A coordinate plane with arrows, labels and points you can drag. Used by the linear algebra labs and by
// still figures, so an arrow looks the same on every page. There are no hooks in here, so it also works
// on the server.
//
//   const p = planeOf([-6, 6], [-4, 4]);           // 34 pixels to a unit
//   <Plane p={p} label="…">
//     <Arrow p={p} to={a} ink={A} />  <Tag p={p} at={a} text="a" />  <Handle p={p} at={a} set={setA} label="tip of a" />
//     <Tags p={p} labels={[{ at: a, text: "a" }, { at: b, text: "b" }]} />      names that keep out of each other's way
//   </Plane>

export type V = [number, number];
export type PlaneBox = { x: V; y: V; u: number; W: number; H: number; X: (x: number) => number; Y: (y: number) => number };

const r1 = (v: number) => Math.round(v * 10) / 10;

export function planeOf(x: V, y: V, u = 34): PlaneBox {
  return { x, y, u, W: r1((x[1] - x[0]) * u), H: r1((y[1] - y[0]) * u), X: (a) => r1((a - x[0]) * u), Y: (b) => r1((y[1] - b) * u) };
}

const between = (a: number, b: number) => Array.from({ length: Math.floor(b) - Math.ceil(a) + 1 }, (_, i) => Math.ceil(a) + i);

/** The grid and the axes. `ticks` writes a number at every multiple of it. `drag` when there is a Handle inside. */
export function Plane({ p, label, children, max = 500, ticks, drag, still }: {
  p: PlaneBox;
  /** what the picture shows, for screen readers */
  label: string;
  children?: React.ReactNode;
  max?: number;
  ticks?: number;
  drag?: boolean;
  /** switch the gliding off, for pictures that follow a slider closely */
  still?: boolean;
}) {
  const { W, H, X, Y } = p;
  const xs = between(...p.x).filter((g) => X(g) > 0 && X(g) < W), ys = between(...p.y).filter((g) => Y(g) > 0 && Y(g) < H);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} data-still={still || undefined} role={drag ? "group" : "img"} aria-label={label} style={{ width: "100%", maxWidth: max, height: "auto", display: "block", margin: "12px auto", overflow: "hidden", userSelect: drag ? "none" : undefined, WebkitUserSelect: drag ? "none" : undefined }}>
      <path d={xs.map((g) => `M${X(g)} 0V${H}`).join("") + ys.map((g) => `M0 ${Y(g)}H${W}`).join("")} stroke="var(--border)" strokeWidth={0.8} />
      <path d={`M0 ${Y(0)}H${W}M${X(0)} 0V${H}`} stroke="var(--border-strong)" strokeWidth={1.3} />
      {ticks && xs.filter((g) => g && g % ticks === 0).map((g) => <text key={`x${g}`} x={X(g)} y={Y(0) + 17} fontSize={14.5} textAnchor="middle" fill="var(--muted)">{String(g).replace("-", "−")}</text>)}
      {ticks && ys.filter((g) => g && g % ticks === 0).map((g) => <text key={`y${g}`} x={X(0) - 7} y={Y(g) + 5} fontSize={14.5} textAnchor="end" fill="var(--muted)">{String(g).replace("-", "−")}</text>)}
      {children}
    </svg>
  );
}

/** An arrow. `ink` should be a --mark-* colour, or --ink or --muted. */
export function Arrow({ p, to, from = [0, 0], ink = "var(--ink)", w = 3.2, dash, head = true }: { p: PlaneBox; to: V; from?: V; ink?: string; w?: number; dash?: boolean; head?: boolean }) {
  const x1 = p.X(from[0]), y1 = p.Y(from[1]), x2 = p.X(to[0]), y2 = p.Y(to[1]), d = Math.hypot(x2 - x1, y2 - y1);
  if (d < 2) return <circle cx={x2} cy={y2} r={w + 0.8} fill={ink} />;
  const ux = (x2 - x1) / d, uy = (y2 - y1) / d, L = head ? Math.min(13, d * 0.6) : 0, half = L * 0.5;
  return (
    <g>
      <line x1={x1} y1={y1} x2={r1(x2 - ux * L * 0.8)} y2={r1(y2 - uy * L * 0.8)} stroke={ink} strokeWidth={w} strokeLinecap={head ? "butt" : "round"} strokeDasharray={dash ? "6 5" : undefined} />
      {head && <path d={`M${x2} ${y2}L${r1(x2 - ux * L - uy * half)} ${r1(y2 - uy * L + ux * half)}L${r1(x2 - ux * L + uy * half)} ${r1(y2 - uy * L - ux * half)}Z`} fill={ink} />}
    </g>
  );
}

export type Label = { at: V; text: string; from?: V; ink?: string; size?: number; gap?: number };
type Spot = Label & { size: number; half: number; cx: number; cy: number };

/** where the middle of a label goes: beside its point, on the side away from `from`, and inside the picture */
function spot(p: PlaneBox, l: Label): Spot {
  const { at, from = [0, 0], size = 16, gap = 16 } = l;
  const dx = at[0] - from[0], dy = at[1] - from[1], d = Math.hypot(dx, dy), ux = d ? dx / d : 0.7, uy = d ? dy / d : 0.7;
  const half = (l.text.length * size * 0.56) / 2;
  return { ...l, size, half, ...hold(p, p.X(at[0]) + ux * (gap + half * Math.abs(ux)), p.Y(at[1]) - uy * gap, half, size) };
}
const hold = (p: PlaneBox, cx: number, cy: number, half: number, size: number) => ({ cx: Math.max(half + 4, Math.min(p.W - half - 4, cx)), cy: Math.max(size * 0.66, Math.min(p.H - 6 - size * 0.34, cy)) });
const write = ({ cx, cy, size, text, ink = "var(--ink)" }: Spot) => <text key={text} x={r1(cx)} y={r1(cy + size * 0.34)} fontSize={size} fontWeight={700} textAnchor="middle" fill={ink} style={{ paintOrder: "stroke", stroke: "var(--ground, var(--surface))", strokeWidth: 4.5, strokeLinejoin: "round" }} pointerEvents="none">{text}</text>;

/** A name beside a point, on the side away from `from`. It never leaves the picture. */
export const Tag = ({ p, ...label }: { p: PlaneBox } & Label) => write(spot(p, label));

// tried in this order when a label's own place is taken: a little up or down first, then sideways
const TRIES = [0, 26, -26, 52, -52, 78, -78].flatMap((dx) => [0, 9, -9, 18, -18, 27, -27, 38, -38].map((dy) => [dx, dy])).sort((a, b) => Math.hypot(a[0], a[1] * 1.3) - Math.hypot(b[0], b[1] * 1.3));

/** Several names at once, for points that can come close to each other. The first keeps its place, and the others step
 *  aside. `ticks` as on the Plane keeps them off its numbers, `avoid` off other text: [x, y, half its width, its size]. */
export function Tags({ p, labels, ticks, avoid = [] }: { p: PlaneBox; labels: (Label | false | null | undefined)[]; ticks?: number; avoid?: [number, number, number, number][] }) {
  const taken = [...avoid], done: Spot[] = [];
  if (ticks) {
    for (const g of between(...p.x)) if (g && g % ticks === 0) taken.push([p.X(g), p.Y(0) + 12, 9, 14.5]);
    for (const g of between(...p.y)) if (g && g % ticks === 0) taken.push([p.X(0) - 14, p.Y(g), 9, 14.5]);
  }
  for (const l of labels) {
    if (!l) continue;
    const s = spot(p, l);
    const free = ({ cx, cy }: { cx: number; cy: number }) => taken.every(([x, y, half, size]) => Math.abs(x - cx) > half + s.half + 2 || Math.abs(y - cy) > (size + s.size) * 0.5);
    const place = TRIES.map(([dx, dy]) => hold(p, s.cx + dx, s.cy + dy, s.half, s.size)).find(free) ?? s;
    s.cx = place.cx; s.cy = place.cy;
    taken.push([s.cx, s.cy, s.half, s.size]);
    done.push(s);
  }
  return <>{done.map(write)}</>;
}

/** A point that moves with the mouse, a finger or the arrow keys, in steps of `step`. Put it last, on top of everything else. */
export function Handle({ p, at, set, label, ink = "var(--c-fundamentals)", step = 0.5 }: { p: PlaneBox; at: V; set: (v: V) => void; label: string; ink?: string; step?: number }) {
  const fit = (v: number, [lo, hi]: V) => Math.round(Math.max(Math.ceil(lo / step) * step, Math.min(Math.floor(hi / step) * step, Math.round(v / step) * step)) * 1000) / 1000;
  const inner = ([lo, hi]: V): V => [lo + 0.3, hi - 0.3];
  const put = (x: number, y: number) => {
    const v: V = [fit(x, inner(p.x)), fit(y, inner(p.y))];
    if (v[0] !== at[0] || v[1] !== at[1]) set(v);
  };
  return (
    <g>
      <circle
        cx={p.X(at[0])} cy={p.Y(at[1])} r={22} fill="transparent" className="grab" style={{ cursor: "grab", touchAction: "none" }}
        tabIndex={0} role="slider" aria-label={`${label}, move with the arrow keys`} aria-valuenow={at[0]} aria-valuetext={`(${at[0]}, ${at[1]})`}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const b = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
          put(p.x[0] + (((e.clientX - b.left) / b.width) * p.W) / p.u, p.y[1] - (((e.clientY - b.top) / b.height) * p.H) / p.u);
        }}
        onKeyDown={(e) => {
          const go = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] } as Record<string, V>)[e.key];
          if (!go) return;
          e.preventDefault();
          put(at[0] + go[0], at[1] + go[1]);
        }}
      />
      <circle cx={p.X(at[0])} cy={p.Y(at[1])} r={12} fill={`color-mix(in srgb, ${ink} 24%, transparent)`} stroke={ink} strokeWidth={1.8} pointerEvents="none" />
    </g>
  );
}
