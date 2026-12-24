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
  const idle = Object.keys(TOPICS).filter((k) => !used[k]);
  console.log(`checked ${count} pages in their tracks; ${Object.keys(used).length} shapes in use${idle.length ? `, never used: ${idle.join(" ")}` : ""}`);
} finally { fs.rmSync(TMP, { recursive: true, force: true }); }
console.log(bad.length ? bad.map((b) => "  " + b).join("\n") + `\n\n${bad.length} to fix.` : "clean: every page agrees with its track.");
process.exit(bad.length ? 1 : 0);
