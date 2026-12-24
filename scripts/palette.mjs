// The site's palette, computed. Writes src/app/palette.css.
//
//   node scripts/palette.mjs           print every contrast ratio and write the file
//   node scripts/palette.mjs --check   fail if a ratio is too low or the file is stale
//
// Fruit colours on bottle-green ink by day, and on plain black by night. Each family has ONE hue and
// four jobs, because one value cannot do them all: a yellow that reads as small text is brown, and a
// yellow that looks like yellow vanishes as small text.
//
//   --c-*      text and accents in HTML. At least 4.5:1 on every surface it sits on.
//   --mark-*   dots, lines and bars. At least 3:1 on the plotting ground. Charts get it without
//              asking: inside an <svg> (but not its text) and in empty elements (swatches, bars),
//              --c-* is remapped to it at the bottom of the generated file.
//   --pop-*    big fills only: bands, buttons, tiles. Text on it is always --on-*.
//   --field-*  the tinted ground behind --c-* text.
import fs from "node:fs";

const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const toRgb = (L, C, h) => {
  const a = C * Math.cos((h * Math.PI) / 180), b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
};
const inside = (r) => r.every((v) => v >= -0.0005 && v <= 1.0005);
const hex = (L, C, h) => { let c = C; while (!inside(toRgb(L, c, h)) && c > 0) c -= 0.002; return "#" + toRgb(L, c, h).map((v) => Math.round(255 * gam(Math.min(1, Math.max(0, v)))).toString(16).padStart(2, "0")).join(""); };
const lum = (x) => { const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(x.slice(i, i + 2), 16) / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/** the most vivid step of a hue that still reaches `target` against every ground */
const safe = (h, C, grounds, target, dark, from) => { let L = from ?? (dark ? 0.6 : 0.8); for (;;) { const x = hex(L, C, h); if (grounds.every((g) => cr(x, g) >= target)) return x; L += dark ? 0.004 : -0.004; } };

const G = 172; // the bottle-green neutral of the light theme. The dark theme has no tint at all: black is black.
const N = {
  light: { paper: hex(0.995, 0.002, G), surface: "#ffffff", "surface-2": hex(0.962, 0.009, G), border: hex(0.905, 0.018, G), "border-strong": hex(0.845, 0.026, G), ink: hex(0.235, 0.04, G), muted: hex(0.45, 0.032, G), faint: hex(0.535, 0.028, G), panel: hex(0.977, 0.006, G), canvas: hex(0.984, 0.005, G) },
  dark: { paper: "#000000", surface: "#141414", "surface-2": "#222222", border: "#2e2e2e", "border-strong": "#4d4d4d", ink: "#f5f5f5", muted: "#b8b8b8", faint: "#989898", panel: "#0d0d0d", canvas: "#0a0a0a" },
};

// The two other inks a band's drawing may use, picked to stand out on that band's own colour.
const W = "#ffffff", Y = "#ffe14d";
// [hue, pop lightness, pop chroma, {light field, dark field, mark hue, inks for the band's drawing}]
const FAM = {
  regression: [262, 0.56, 0.24, { inks: [Y, "#8ff3f5"] }],
  classification: [358, 0.68, 0.24, { inks: [W, Y] }],
  clustering: [198, 0.78, 0.15, { inks: [W, "#6a1fe0"] }],
  trees: [149, 0.74, 0.21, { inks: [Y, W] }],
  neural: [43, 0.71, 0.2, { df: [0.34, 0.115, 38], inks: [Y, W] }], // dark orange leans red, or it reads as brown
  dimred: [297, 0.58, 0.24, { inks: ["#cdf52a", "#ffb0d6"] }],
  // Yellow at 3:1 on white is olive, so in light charts the line is a golden orange.
  rl: [92, 0.87, 0.18, { lf: [0.96, 0.1], df: [0.33, 0.069, 92], mark: 74, inks: ["#1757f0", "#e8155f"] }],
  fundamentals: [122, 0.85, 0.21, { lf: [0.96, 0.1], df: [0.335, 0.085, 124], mark: 129, inks: ["#6b2be8", "#f0246f"] }],
  metrics: [232, 0.76, 0.15, { inks: [W, "#ffe94a"] }],
  theory: [328, 0.59, 0.26, { inks: [Y, "#8ff3f5"] }],
  // three tracks big enough for a hue of their own: statistical inference, programming, data workflow
  inference: [168, 0.84, 0.16, { inks: ["#1a4fe6", "#f0246f"] }],
  code: [282, 0.7, 0.17, { inks: [W, "#eaff52"] }],
  data: [68, 0.8, 0.17, { df: [0.335, 0.078, 66], mark: 60, inks: ["#5a28d6", W] }],
  // capstones: their own accents, which their skins already define
  housing: [40, 0.55, 0.17, { inks: [Y, "#ffc0a0"] }],
  space: [284, 0.5, 0.24, { inks: [Y, W] }],
  warehouse: [116, 0.8, 0.18, { inks: [W, "#b3341f"] }],
  post: [256, 0.45, 0.13, { inks: [Y, W] }],
  krat: [15, 0.46, 0.17, { inks: [Y, W] }],
  // status, not families: reserved for right / careful / wrong
  bad: [27, 0.59, 0.24],
};
const fam = {};
for (const [k, [h, L, C, o = {}]] of Object.entries(FAM)) {
  const pop = hex(L, C, h);
  const lf = o.lf ? hex(...o.lf, h) : hex(0.95, 0.055, h);
  const df = o.df ? hex(...o.df) : hex(0.315, 0.125, h);
  const dg = [N.dark.paper, N.dark.surface, N.dark["surface-2"], df];
  const dc = dg.every((g) => cr(pop, g) >= 4.5) ? pop : safe(h, Math.min(C, 0.22), dg, 4.5, true);
  const lm = cr(pop, "#ffffff") >= 3 ? pop : safe(o.mark ?? h, C, ["#ffffff", N.light.canvas], 3, false, L);
  fam[k] = {
    pop, inks: o.inks, on: cr(pop, "#ffffff") >= 4.5 ? "#ffffff" : N.light.ink,
    light: { c: safe(h, C, [N.light.paper, "#ffffff", N.light["surface-2"], lf], 4.9, false), mark: lm, field: lf },
    dark: { c: dc, mark: dc, field: df },
  };
}
// alert and success borrow a family's hue
const ALIAS = { good: "trees", warn: "neural" };
const all = { ...fam, ...Object.fromEntries(Object.entries(ALIAS).map(([k, v]) => [k, fam[v]])) };
const STATUS = new Set(["good", "warn", "bad"]);
const cvar = (k) => (STATUS.has(k) ? `--${k}` : `--c-${k}`);

const CTA = fam.rl.pop, CTA_EDGE = hex(0.7, 0.15, 88);
const block = (m) => [
  ...Object.entries(N[m]).map(([k, v]) => `--${k}: ${v};`),
  `--brand: ${N[m].ink};`, `--brand-2: var(--t-classification);`, `--brand-3: var(--t-rl);`,
  ...Object.entries(all).flatMap(([k, v]) => [`--t-${k}: ${v[m].c};`, `${cvar(k)}: var(--t-${k});`, `--mark-${k}: ${v[m].mark};`, `--field-${k}: ${v[m].field};`]),
].map((l) => "  " + l).join("\n");

const names = Object.keys(all);
const css = `/* GENERATED by scripts/palette.mjs. Change the numbers there, not here. */
:root {
  color-scheme: light;
  --cta: ${CTA};
  --cta-text: ${N.light.ink};
  --cta-edge: ${CTA_EDGE};
  --deep: ${N.dark.panel};
${names.map((k) => `  --pop-${k}: ${all[k].pop};\n  --on-${k}: ${all[k].on};`).join("\n")}
${block("light")}
}
.dark {
  color-scheme: dark;
${block("dark")}
  --cta-text: #0a0a0a;
${names.filter((k) => all[k].on !== "#ffffff").map((k) => `  --on-${k}: #0a0a0a;`).join("\n")}
}

/* Marks are not text, so they can be brighter. Inside a chart, and in empty elements (which can only
   be a swatch, a dot or a bar), the accent becomes its mark step. Chart text keeps the text step. */
svg,
:is(div, span, i):empty {
${names.map((k) => `  ${cvar(k)}: var(--mark-${k});`).join("\n")}
  --brand-2: var(--mark-classification);
  --brand-3: var(--mark-rl);
  --fam: var(--fam-mark);
}
svg text {
${names.map((k) => `  ${cvar(k)}: var(--t-${k});`).join("\n")}
  --brand-2: var(--t-classification);
  --brand-3: var(--t-rl);
  --fam: var(--fam-t);
}

/* What a track's pages wear. LessonShell sets data-fam. */
${Object.keys(fam).filter((k) => k !== "bad").map((k) => `[data-fam="${k}"] { --fam: var(--c-${k}); --fam-t: var(--t-${k}); --fam-mark: var(--mark-${k}); --fam-field: var(--field-${k}); --fam-pop: var(--pop-${k}); --fam-on: var(--on-${k}); --band: var(--pop-${k}); --band-ink: var(--on-${k}); --band-dot: var(--on-${k}); --band-2: ${fam[k].inks[0]}; --band-3: ${fam[k].inks[1]}; }`).join("\n")}
`;

let failed = 0;
const need = (label, v, min) => { if (v < min) { failed++; console.log(`LOW ${label} ${v.toFixed(2)} < ${min}`); } return v.toFixed(1).padStart(5); };
for (const m of ["light", "dark"]) {
  const n = N[m], g = [n.paper, n.surface, n["surface-2"], n.panel, n.canvas];
  console.log(m, "ink", need("ink", Math.min(...g.map((x) => cr(n.ink, x))), 7), "muted", need("muted", Math.min(...g.map((x) => cr(n.muted, x))), 4.5), "faint", need("faint", Math.min(...g.map((x) => cr(n.faint, x))), 4.5));
}
for (const [k, v] of Object.entries(fam)) {
  const row = ["light", "dark"].map((m) => {
    const n = N[m], text = Math.min(...[n.paper, n.surface, n["surface-2"], v[m].field].map((x) => cr(v[m].c, x)));
    return `${m} ${v[m].c}${need(k + " " + m + " text", text, 4.49)} mark ${v[m].mark}${need(k + " " + m + " mark", Math.min(cr(v[m].mark, n.canvas), cr(v[m].mark, n.surface)), 2.9)}`;
  });
  console.log(k.padEnd(15), "pop", v.pop, need(k + " on pop", cr(v.pop, v.on), 4.4), "|", row.join(" | "), "| on field", need(k + " dark field", cr(N.dark.ink, v.dark.field), 4.5));
}
const out = new URL("../src/app/palette.css", import.meta.url);
if (process.argv.includes("--check")) {
  const same = fs.existsSync(out) && fs.readFileSync(out, "utf8").replace(/\r/g, "") === css;
  if (!same) { failed++; console.log("src/app/palette.css is stale: run node scripts/palette.mjs"); }
} else fs.writeFileSync(out, css);
console.log(failed ? `${failed} problem(s)` : "all ratios pass");
process.exit(failed ? 1 : 0);
