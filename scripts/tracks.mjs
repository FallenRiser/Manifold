// Does every page agree with its track?
//
//   node scripts/tracks.mjs            what disagrees
//   node scripts/tracks.mjs --shapes   also print which shape the dots of each page's band take
//
// The track outlines (src/lib/*Track.ts) are the one place that says which pages exist, in what order
// and under what name. The sidebar reads them, but a page's own header and links are written by hand,
// and that is where they drift apart: in December 2026 seven k-means pages sent "Next" back to the
// first page, and one track's first page had no way on at all.
//
//   T1  previous and next lead to the neighbours in the outline, under the names they have there
//   T2  the page's title is its name in the sidebar, or starts with it (a first page may differ: it
//       introduces the whole track)
//   T3  two labels: the family, then one of LEVELS. A capstone says "Capstone", then its act
//   T4  a browser-tab title ending in "— Manifold", and a description
//   T5  the band's dots have a shape, inside the band at every width, and never the neighbour's
//   T6  the reading order (src/lib/readingOrder.ts) holds every finished track once, needs only pages that exist and
//       never a track further down its own route, and the last page of a track leads where the order says
//   T7  the standard names (src/lib/usualNames.ts) belong to pages that exist, and the plainly titled tracks have them
//   T8  every colour a page or lab names exists in the style sheets, and a lab wears the colour of the page it stands on
//
// Exit 0 = clean.  Exit 1 = what to fix, listed.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const ROOT = path.resolve(import.meta.dirname, ".."), LIB = path.join(ROOT, "src/lib"), LEARN = path.join(ROOT, "src/app/learn");
const LEVELS = ["Beginner", "Core idea", "Practitioner", "Theory", "Case study", "Practice"];
const bad = [];

/** load some of the site's own modules */
const TMP = fs.mkdtempSync(path.join(ROOT, "node_modules/.tracks-"));
const load = async (name) => {
  const js = ts.transpileModule(fs.readFileSync(path.join(LIB, `${name}.ts`), "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  const f = path.join(TMP, `${name}.mjs`);
  fs.writeFileSync(f, js.replace(/from "\.\/(\w+)"/g, 'from "./$1.mjs"'));
  return import(pathToFileURL(f).href);
};

/** the parts of a page this script compares */
const plain = (s) => s.replace(/&amp;/g, "&").replace(/&times;/g, "×").replace(/&rsquo;/g, "’").replace(/&middot;/g, "·").replace(/&rarr;/g, "→").replace(/&[lr]dquo;/g, "").replace(/&ndash;/g, "–").replace(/\s+/g, " ").trim();
function read(file) {
  const sf = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX), p = { chips: null, title: null, prev: null, next: null, tab: null, about: false, nav: false };
  const text = (n) => { let s = ""; const go = (x) => { if (ts.isJsxText(x) || ts.isStringLiteralLike(x)) s += x.text; else if (ts.isJsxOpeningElement(x) || ts.isJsxAttributes(x)) return; else ts.forEachChild(x, go); }; go(n); return plain(s); };
  const prop = (o, k) => o?.properties?.find((q) => ts.isPropertyAssignment(q) && q.name.getText() === k)?.initializer;
  const go = (n) => {
    if (ts.isVariableDeclaration(n) && n.name.getText() === "metadata") { p.tab = prop(n.initializer, "title") ? text(prop(n.initializer, "title")) : null; p.about = Boolean(prop(n.initializer, "description")); }
    if (ts.isJsxSelfClosingElement(n)) for (const a of n.attributes.properties) {
      const tag = n.tagName.getText(), name = a.name?.getText(), v = a.initializer?.expression ?? a.initializer;
      if (tag === "LessonHeader" && name === "title") p.title = text(v);
      if (tag === "LessonHeader" && name === "chips") p.chips = v.elements?.map((e) => e.text) ?? [];
      if (tag === "PrevNext") { p.nav = true; if (name === "prev" || name === "next") p[name] = { href: prop(v, "href")?.text, label: prop(v, "label")?.text }; }
    }
    ts.forEachChild(n, go);
  };
  go(sf);
  return p;
}
const same = (s) => plain(s).toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]/g, "");

let count = 0;
try {
  // a title may hold a formula, and those are only compared by eye
  const formula = /mathbf|\\/;
  const { TRACK_SHAPES } = await load("trackDots"), { TOPICS, arrange } = await load("dots"), { topicOf } = await load("bandPlan"), used = {};
  for (const f of fs.readdirSync(LIB).filter((x) => x.endsWith("Track.ts"))) {
    const outline = Object.values(await load(f.replace(".ts", ""))).find(Array.isArray);
    const pages = outline.flatMap((c) => c.pages).filter((q) => q.href), slug = pages[0].href.split("/")[2], capstone = slug.endsWith("-capstone");
    let before = "";
    pages.forEach(({ href, title }, i) => {
      if (href.split("/")[2] !== slug) return; // an outline may end on a link to another track
      const file = path.join(LEARN, ...href.split("/").slice(2), "page.tsx"), say = (rule, what) => bad.push(`${rule}  ${href}  ${what}`);
      if (!fs.existsSync(file)) return say("T1", "is in the outline but there is no such page");
      const p = read(file), first = href === `/learn/${slug}`;
      count++;
      if (p.nav) for (const [k, q] of [["prev", pages[i - 1]], ["next", pages[i + 1]]]) {
        if (q && p[k]?.href !== q.href) say("T1", `${k} leads to ${p[k]?.href ?? "nowhere"}, the outline says ${q.href}`);
        else if (q && p[k].label !== q.title.replace(" →", "")) say("T1", `${k} is called "${p[k].label}", the sidebar says "${q.title}"`);
      }
      if (p.title && !first && !formula.test(p.title)) { const a = same(p.title), b = same(title); if (a && !a.startsWith(b) && !b.startsWith(a)) say("T2", `is titled "${p.title}", the sidebar says "${title}"`); }
      if (p.chips && (p.chips.length !== 2 || (capstone ? p.chips[0] !== "Capstone" : slug !== "revision" && !LEVELS.includes(p.chips[1])))) say("T3", `has the labels ${JSON.stringify(p.chips)}`);
      if (!p.tab?.endsWith("— Manifold") || !p.about) say("T4", `has ${p.tab ? `the tab title "${p.tab}"` : "no tab title"}${p.about ? "" : " and no description"}`);
      const topic = topicOf(href);
      if (!topic && !(first && TRACK_SHAPES[slug])) return say("T5", "the band's dots have no shape");
      if (topic) {
        for (const w of [1.25, 2.2, 2.9]) { const d = arrange(topic, href, w), out = d.filter(([x, y, s]) => (s ?? 1) > 0 && !(x > -0.04 && x < 1.04 && y > -0.07 && y < 1.07)); if (d.some((v) => v.slice(0, 3).some((q) => !Number.isFinite(q ?? 1))) || out.length > 3) say("T5", `${out.length} dots of "${topic}" fall outside the band at width ${w}`); }
        if (topic === before) say("T5", `has the same dots as the page before it ("${topic}")`);
        if (!TOPICS[topic]) say("T5", `asks for "${topic}", which doesn't exist`);
        used[topic] = (used[topic] ?? 0) + 1;
      }
      if (process.argv.includes("--shapes")) console.log(`${(topic ?? "(the track)").padEnd(12)} ${href}`);
      before = topic ?? "";
    });
  }
  const { ROUTES, PROJECTS } = await load("readingOrder"), root = (h) => h.split("/").slice(0, 3).join("/"), exists = (h) => fs.existsSync(path.join(LEARN, ...h.split("/").slice(2), "page.tsx"));
  const steps = [...ROUTES.flatMap((r) => r.steps), ...PROJECTS], listed = steps.map((s) => s.href), last = {};
  for (const f of fs.readdirSync(LIB).filter((x) => x.endsWith("Track.ts"))) {
    const pages = Object.values(await load(f.replace(".ts", ""))).find(Array.isArray).flatMap((c) => c.pages), live = pages.filter((q) => q.href), slug = root(live[0].href);
    last[slug] = live.filter((q) => root(q.href) === slug && q.href !== slug).at(-1)?.href ?? slug;
    if (live.length === pages.length && !["/learn/revision", "/learn/start-here"].includes(slug) && listed.filter((h) => h === slug).length !== 1) bad.push(`T6  ${slug}  is in the reading order ${listed.filter((h) => h === slug).length} times`);
  }
  for (const r of [...ROUTES, { steps: PROJECTS }]) r.steps.forEach((s, i) => {
    for (const q of s.needs ?? []) {
      if (!exists(q.href)) bad.push(`T6  ${s.href}  needs ${q.href}, and there is no such page`);
      const k = r.steps.findIndex((x) => x.href === root(q.href)); if (k >= i) bad.push(`T6  ${s.href}  needs ${q.href}, which comes later in its own route`);
    }
    if (s.next && read(path.join(LEARN, ...last[s.href].split("/").slice(2), "page.tsx")).next?.href !== s.next) bad.push(`T6  ${last[s.href]}  should lead on to ${s.next}`);
  });
  const { USUAL_NAMES } = await load("usualNames"), PLAIN = "text-as-numbers recurrent-networks attention-and-transformers large-language-models convolutional-networks seeing-more autoencoders gans diffusion networks-on-graphs deep-learning-in-practice optimisation".split(" "), nameless = [];
  for (const h of Object.keys(USUAL_NAMES)) if (!exists(h)) bad.push(`T7  ${h}  has standard names, and there is no such page`);
  for (const t of PLAIN) for (const d of ["", ...fs.readdirSync(path.join(LEARN, t))]) { const h = `/learn/${t}${d ? `/${d}` : ""}`; if (exists(h) && !USUAL_NAMES[h] && !/by-hand|mixed-set|playbook|checklist/.test(d)) nameless.push(h.slice(7)); }
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])), SRC = path.join(LEARN, "..", ".."), files = walk(SRC), text = (f) => fs.readFileSync(f, "utf8");
  const known = new Set(files.filter((f) => f.endsWith(".css")).flatMap((f) => [...text(f).matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]))), wears = {};
  for (const f of files.filter((x) => x.endsWith(".tsx"))) {
    const s = text(f), own = new Set([...s.matchAll(/["[](--[a-z0-9-]+)["\]]/g)].map((m) => m[1])), box = [...s.matchAll(/<LabBox(?: accent="var\(--c-(\w+)\)")?>/g)].map((m) => m[1] ?? "regression");
    if (box.length) wears[path.basename(f, ".tsx")] = box[0];
    for (const [, v, more] of s.matchAll(/var\((--(?:mark|c|t|good|bad|warn)[a-z0-9-]*[a-z0-9])\s*([,)])/g)) if (!known.has(v) && !own.has(v) && more === ")") bad.push(`T8  ${path.relative(SRC, f)}  uses ${v}, which no style sheet defines`);
  }
  const off = [], home = new Set(), used2 = {};              // a lab that several tracks share keeps its own colour
  for (const f of files.filter((x) => /learn.*page\.tsx$/.test(x))) {
    for (const [, n] of text(f).matchAll(/components\/labs\/(\w+)"/g)) (used2[n] ??= new Set()).add(path.relative(LEARN, f).split(path.sep)[0]);
    const s = text(f), inks = Object.fromEntries([...s.matchAll(/const (\w+) = "var\(--c-(\w+)\)"/g)].map((m) => [m[1], m[2]]));
    for (const m of s.matchAll(/<LabFrame\s+accent=\{(\w+)\}[\s\S]*?\n\s*>\s*\n\s*<(\w+Lab)\b/g)) if (inks[m[1]] && wears[m[2]]) wears[m[2]] === inks[m[1]] ? home.add(m[2]) : off.push([m[2], `T8  ${path.relative(LEARN, f)}  is ${inks[m[1]]}, and its ${m[2]} is ${wears[m[2]]}`]);
  }
  bad.push(...off.filter(([lab]) => !home.has(lab) && used2[lab].size < 2).map(([, line]) => line));
  if (process.argv.includes("--names")) console.log(`pages without a standard name: ${nameless.join(", ")}`);
  const idle = Object.keys(TOPICS).filter((k) => !used[k]);
  console.log(`checked ${count} pages in their tracks; ${Object.keys(used).length} shapes in use${idle.length ? `, never used: ${idle.join(" ")}` : ""}`);
} finally { fs.rmSync(TMP, { recursive: true, force: true }); }
console.log(bad.length ? bad.map((b) => "  " + b).join("\n") + `\n\n${bad.length} to fix.` : "clean: every page agrees with its track.");
process.exit(bad.length ? 1 : 0);
