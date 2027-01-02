// Cross-era design audit — the mechanical half of docs/design-audit.md.
//
// inventory.js answers "what is on each page". This answers "how is each page BUILT": the voice, the
// order things arrive in, how code is given, how the reader is tested, and which shared primitives
// the page uses. It parses the real TSX syntax tree (the typescript package is already a dev
// dependency), so a component that is imported but never rendered does not count, and code samples
// never leak into the prose numbers.
//
//   node scripts/design_audit.mjs [outdir]    -> results/design-audit.json + design-labs.json
//
// Tracks are listed in BUILD order (PROJECT.md log), which is what makes drift visible.
import ts from "typescript";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = process.argv[2] ?? path.join(ROOT, "results");
const LEARN = path.join(ROOT, "src/app/learn");

export const BUILD_ORDER = [
  "linear-regression", "k-means", "regularized-regression", "california-housing-capstone",
  "start-here", "logistic-regression", "polynomial-regression", "evaluation",
  "k-nearest-neighbors", "kernel-ridge-regression", "support-vector-regression",
  "decision-trees", "random-forests", "boosting", "asteroid-hazard-capstone",
  "math-foundations", "pca", "learning-theory", "model-selection", "data-workflow",
  "perceptron-to-mlp", "backpropagation", "activation-functions", "architecture-design",
  "initialisation-and-normalisation", "nn-regularisation", "naive-bayes",
  "markov-decision-processes", "planning", "learning", "warehouse-robot-capstone",
  "lies-of-p-capstone", "function-approximation", "building-environments",
  "support-vector-machines", "message-routing-capstone", "statistical-inference",
  "programming-and-algorithms", "databases", "search-and-reasoning", "revision",
  "text-as-numbers", "optimisation", "recurrent-networks", "attention-and-transformers", "large-language-models", "convolutional-networks", "deep-learning-in-practice", "autoencoders", "gans", "diffusion", "seeing-more", "networks-on-graphs", "worked-on-my-desk-capstone",
];

const read = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const parse = (f) => ts.createSourceFile(f, read(f), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const resolveAlias = (from) => {
  if (!from.startsWith("@/")) return null;
  const base = path.join(ROOT, "src", from.slice(2));
  return [".tsx", ".ts", "/index.tsx", "/index.ts"].map((e) => base + e).find((f) => fs.existsSync(f)) ?? null;
};
const ENT = { "&rsquo;": "’", "&lsquo;": "‘", "&ldquo;": "“", "&rdquo;": "”", "&mdash;": "—", "&ndash;": "–",
  "&amp;": "&", "&middot;": "·", "&nbsp;": " ", "&rarr;": "→", "&larr;": "←", "&lt;": "<", "&gt;": ">", "&hellip;": "…" };
const decode = (s) => s.replace(/&[a-z]+;/g, (e) => ENT[e] ?? " ");
const words = (s) => (s.match(/[A-Za-z][A-Za-z'’-]*/g) ?? []).length;
const tagOf = (n) => (n.tagName ?? n.openingElement?.tagName)?.getText();

// String props that are prose the reader sees.
const TEXT_PROPS = new Set(["title", "intro", "prompt", "options", "q", "explain", "insight", "tryThis", "nudge",
  "caption", "body", "label", "blurb", "text", "verdict", "given", "plan", "why", "check", "trap", "read", "answer", "note", "sub"]);

function textOf(node) {
  let out = "";
  const go = (n) => {
    if (ts.isJsxText(n)) { out += decode(n.text); return; }
    if (ts.isJsxExpression(n) && n.expression && ts.isStringLiteral(n.expression)) { out += n.expression.text; return; }
    if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n)) {
      const t = tagOf(n);
      if (t === "M" || t === "MathBlock") { out += " ∘ "; return; }
    }
    if (ts.isJsxAttribute(n)) return;
    ts.forEachChild(n, go);
  };
  go(node);
  return out.replace(/\s+/g, " ").trim();
}

const attr = (el, name) => {
  const o = ts.isJsxElement(el) ? el.openingElement : el;
  return o.attributes.properties.find((p) => ts.isJsxAttribute(p) && p.name.getText() === name);
};
const attrText = (el, name) => {
  const a = attr(el, name);
  if (!a?.initializer) return a ? "" : null;
  if (ts.isStringLiteral(a.initializer)) return a.initializer.text;
  return textOf(a.initializer) || (a.initializer.expression && ts.isStringLiteralLike(a.initializer.expression) ? a.initializer.expression.text : "");
};

function analyse(file) {
  const sf = parse(file);
  const imports = new Map(); // local name -> module
  const consts = new Map(); // top-level const -> initializer
  const locals = new Set(); // components declared on this page
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st) && st.importClause) {
      const from = st.moduleSpecifier.text;
      if (st.importClause.name) imports.set(st.importClause.name.text, from);
      const nb = st.importClause.namedBindings;
      if (nb && ts.isNamedImports(nb)) for (const e of nb.elements) imports.set(e.name.text, from);
    } else if (ts.isVariableStatement(st)) {
      for (const d of st.declarationList.declarations) if (d.initializer) consts.set(d.name.getText(), d.initializer);
    } else if (ts.isFunctionDeclaration(st) && st.name && !st.modifiers?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword)) locals.add(st.name.text);
  }
  // `const outFoo = \`...\`` declared under the component is hoisted text too
  const strOf = (e) => {
    if (!e) return "";
    if (ts.isStringLiteralLike(e)) return e.text;
    if (ts.isTaggedTemplateExpression(e) && ts.isNoSubstitutionTemplateLiteral(e.template)) return e.template.rawText ?? e.template.text;
    if (ts.isTemplateExpression(e)) return e.getText();
    if (ts.isIdentifier(e) && consts.has(e.text)) return strOf(consts.get(e.text));
    if (ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression)) return strOf(e.expression.expression);
    if (ts.isJsxExpression(e)) return strOf(e.expression);
    return "";
  };
  const lines = (s) => s.trim().split("\n").filter((l) => l.trim()).length;

  const r = {
    title: "", chips: [], intro: "", h2: [], h3: 0, seq: [], callouts: [], prose: "", labs: [], figs: [], svg: 0,
    labFrames: 0, code: [], out: [], quizQ: 0, quiz: 0, predict: 0, decision: 0, guess: 0, worked: 0, practice: 0, problems: 0,
    proof: 0, term: 0, backlinks: 0, math: 0, mathBlock: 0, table: 0, anatomy: 0, tracker: 0, links: 0, strong: 0, em: 0, code_inline: 0,
    styled: 0, hex: 0, setups: [], prev: null, next: null, bandColours: 0, localComponents: [...locals], bytes: sf.text.length,
  };

  const kind = (tag) => {
    const from = imports.get(tag) ?? "";
    if (/components\/(labs|fire|sail|boss)\//.test(from)) return /Figure|Glyph|Strip$|Rose$|Filmstrip$/.test(tag) ? "fig" : "lab";
    if (/components\/capstone\/pedagogy|GuessSlider/.test(from)) return tag === "GuessSlider" ? "guess" : tag === "DecisionPoint" ? "decision" : null;
    if (/components\/(figures|capstone)\//.test(from)) return "fig";
    if (tag === "HeroFitLab" || /Lab$/.test(tag)) return "lab";
    return null;
  };

  const countProblems = (expr) => {
    const e = expr?.expression ?? expr;
    if (!e || !ts.isIdentifier(e)) return e && ts.isArrayLiteralExpression(e) ? e.elements.length : 0;
    const from = imports.get(e.text);
    const f = from && resolveAlias(from);
    if (!f) return consts.has(e.text) && ts.isArrayLiteralExpression(consts.get(e.text)) ? consts.get(e.text).elements.length : 0;
    let n = 0;
    ts.forEachChild(parse(f), function go(x) {
      if (ts.isVariableDeclaration(x) && x.name.getText() === e.text) {
        const arr = x.initializer && (ts.isAsExpression(x.initializer) || ts.isSatisfiesExpression?.(x.initializer) ? x.initializer.expression : x.initializer);
        if (arr && ts.isArrayLiteralExpression(arr)) n = arr.elements.length;
      } else ts.forEachChild(x, go);
    });
    return n;
  };

  const push = (c) => r.seq.push(c);
  const walk = (n, ctx) => {
    if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n)) {
      const t = tagOf(n);
      const k = kind(t);
      if (attr(n, "style")) r.styled++;
      if (t === "LessonHeader") {
        r.title = attrText(n, "title") ?? ""; r.intro = attrText(n, "intro") ?? "";
        const c = attr(n, "chips");
        c && ts.forEachChild(c, function go(x) {
          if (ts.isPropertyAssignment(x) && x.name.getText() === "label") r.chips.push(ts.isStringLiteralLike(x.initializer) ? x.initializer.text : textOf(x.initializer) || x.initializer.getText().slice(0, 40));
          else if (ts.isStringLiteralLike(x) && !ts.isPropertyAssignment(x.parent)) r.chips.push(x.text);
          else ts.forEachChild(x, go);
        });
        return;
      }
      if (t === "h1" && !r.title) r.title = textOf(n);
      if (t === "h2") { r.h2.push(textOf(n)); push("#"); }
      if (t === "h3") r.h3++;
      if (t === "p" && !ctx.inside) push("p");
      if ((t === "ul" || t === "ol") && !ctx.inside) push("ul");
      if (t === "table") { r.table++; push("tbl"); }
      if (t === "svg") { r.svg++; push("svg"); }
      if (t === "strong" || t === "b") r.strong++;
      if (t === "em" || t === "i") r.em++;
      if (t === "code") r.code_inline++;
      if (t === "Link" || t === "a") r.links++;
      if (t === "M") { r.math++; return; }
      if (t === "MathBlock") { r.mathBlock++; push("MATH"); return; }
      if (t === "Callout") { r.callouts.push(attrText(n, "title") ?? ""); push("CALL"); ctx = { inside: "callout" }; }
      if (t === "Proof") { r.proof++; push("PROOF"); ctx = { inside: "proof" }; }
      if (t === "Term") r.term++;
      if (t === "Backlinks") { r.backlinks++; push("BL"); }
      if (t === "ModelAnatomy") { r.anatomy++; push("ANAT"); }
      if (t === "CaseTracker") { r.tracker++; push("CASE"); }
      if (t === "LabFrame") { r.labFrames++; ctx = { ...ctx, inside: "labframe" }; }
      if (t === "PredictPrompt") { r.predict++; push("PREDICT"); ctx = { inside: "predict" }; }
      if (t === "DecisionPoint") { r.decision++; push("DECIDE"); ctx = { inside: "decision" }; }
      if (t === "GuessSlider") { r.guess++; push("GUESS"); }
      if (t === "Worked") { r.worked++; push("WORKED"); ctx = { inside: "worked" }; }
      if (t === "Practice") { r.practice++; r.problems += countProblems(attr(n, "problems")?.initializer); push("PRACTICE"); }
      if (t === "Quiz") {
        r.quiz++; push("QUIZ"); ctx = { inside: "quiz" };
        const q = attr(n, "questions");
        q && ts.forEachChild(q, function go(x) { if (ts.isPropertyAssignment(x) && x.name.getText() === "q") r.quizQ++; ts.forEachChild(x, go); });
      }
      if (t === "CodeBlock") {
        const a = strOf(attr(n, "fromScratch")?.initializer), b = strOf(attr(n, "withLibrary")?.initializer);
        const su = attr(n, "setup")?.initializer;
        const two = b.trim() !== "" && b.trim() !== a.trim();
        r.code.push({ a: lines(a), b: two ? lines(b) : 0, two, run: !!su, lab: !!attr(n, "labels"), lang: attrText(n, "language"), comments: (a.match(/#/g) ?? []).length, sk: /sklearn|torch|statsmodels/.test(a) });
        if (su) r.setups.push(su.getText().replace(/[{}]/g, "").slice(0, 60));
        push(two ? "CODE2" : "CODE"); return;
      }
      if (t === "CodeOutput") {
        const ch = ts.isJsxElement(n) ? n.children.map((c) => strOf(c)).join("") : strOf(attr(n, "output")?.initializer);
        r.out.push({ lines: lines(ch), source: attrText(n, "source") }); push("OUT"); return;
      }
      if (t === "PrevNext") {
        for (const side of ["prev", "next"]) {
          const a = attr(n, side);
          if (a) { let lab = ""; ts.forEachChild(a, function go(x) { if (ts.isPropertyAssignment(x) && x.name.getText() === "label") lab = ts.isStringLiteralLike(x.initializer) ? x.initializer.text : textOf(x.initializer); else ts.forEachChild(x, go); }); r[side] = lab || "?"; }
        }
        push("NAV"); return;
      }
      if (k === "lab") { r.labs.push(t); push("LAB"); }
      if (k === "fig") { r.figs.push(t); push("FIG"); }
      if (k === "guess") r.guess++;
      if (/^[A-Z]/.test(t) && locals.has(t)) push("loc");
    }
    if (ts.isJsxText(n)) { if (ctx.inside !== "quiz" && ctx.inside !== "code") r.prose += decode(n.text) + " "; return; }
    if (ts.isJsxAttribute(n) && n.initializer && ts.isStringLiteral(n.initializer)) {
      if (TEXT_PROPS.has(n.name.getText()) && ctx.inside !== "quiz") r.prose += n.initializer.text + " ";
      return;
    }
    if (ts.isPropertyAssignment(n) && ts.isStringLiteralLike(n.initializer) && ctx.inside !== "quiz") {
      if (TEXT_PROPS.has(n.name.getText().replace(/"/g, "")) && words(n.initializer.text) > 2) r.prose += n.initializer.text + " ";
      return;
    }
    if (ts.isJsxExpression(n) && n.expression && ts.isStringLiteral(n.expression)) { r.prose += n.expression.text; return; }
    ts.forEachChild(n, (c) => walk(c, ctx));
  };
  walk(sf, { inside: null });

  r.hex = (sf.text.match(/#[0-9a-fA-F]{6}\b/g) ?? []).length;
  const p = r.prose.replace(/\s+/g, " ");
  const w = words(p);
  const per = (re) => w ? +(((p.match(re) ?? []).length * 1000) / w).toFixed(1) : 0;
  const sentences = p.split(/[.!?]["”’)]?\s+(?=[A-Z“‘(])/).filter((s) => words(s) > 2);
  const lens = sentences.map(words).sort((a, b) => a - b);
  r.w = w; r.introW = words(r.intro);
  r.voice = {
    you: per(/\b(you|your|yours|yourself)\b/gi), we: per(/\b(we|our|us|let[’']s)\b/gi), contr: per(/\b(?:\w+n[’']t|(?:it|that|there|here|what|let|who|where|he|she)[’']s|\w+[’'](?:re|ve|ll|d|m))\b/gi),
    ques: per(/\?/g), dash: per(/—/g), num: per(/\b\d+(\.\d+)?%?/g), strong: w ? +((r.strong * 1000) / w).toFixed(1) : 0,
    sent: lens.length ? lens[Math.floor(lens.length / 2)] : 0, sent90: lens.length ? lens[Math.floor(lens.length * 0.9)] : 0,
  };
  r.firstWords = p.trim().slice(0, 0);
  r.scriptsMention = /scripts\//.test(p) || r.out.some((o) => o.source?.includes("scripts/"));
  r.interview = r.callouts.some((c) => /interview/i.test(c)) || /interview/i.test(p);
  r.backRef = /\b(last page|last time|previous page|the last page|page before|earlier page)\b/i.test(p + r.intro);
  r.firstBlock = r.seq.filter((s) => !["p", "#", "ul"].includes(s))[0] ?? null;
  r.pUntilFirst = r.seq.findIndex((s) => !["p", "#", "ul"].includes(s));
  delete r.prose; delete r.firstWords;
  return r;
}

const rows = [];
for (const t of BUILD_ORDER) {
  const dir = path.join(LEARN, t);
  const pages = fs.readdirSync(dir, { recursive: true }).filter((f) => /(^|[\\/])page\.tsx$/.test(f));
  // reading order from the track outline
  const lib = fs.readdirSync(path.join(ROOT, "src/lib")).filter((f) => /Track\.ts$/.test(f)).map((f) => read(path.join(ROOT, "src/lib", f))).find((s) => s.includes(`/learn/${t}"`) || s.includes(`/learn/${t}/`)) ?? "";
  const order = [...lib.matchAll(/href:\s*[`"]([^`"]+)[`"]/g)].map((m) => m[1].split("/").slice(3).join("/"));
  const rel = pages.map((p) => path.dirname(p).replace(/\\/g, "/").replace(/^\.$/, ""));
  rel.sort((a, b) => (order.indexOf(a) + 1 || 999) - (order.indexOf(b) + 1 || 999));
  for (const s of rel) {
    const file = path.join(dir, s, "page.tsx");
    const linksTo = [...new Set([...read(file).matchAll(/\/learn\/([a-z-]+)/g)].map((m) => m[1]))].filter((x) => x !== t && BUILD_ORDER.includes(x));
    rows.push({ track: t, slug: s || "(index)", inOutline: order.includes(s), linksTo, ...analyse(file) });
  }
}

// ---- the labs themselves
const labs = [];
for (const d of ["labs", "sail", "fire", "boss", "figures", "capstone"]) {
  const dir = path.join(ROOT, "src/components", d);
  for (const f of fs.readdirSync(dir, { recursive: true }).filter((f) => /\.tsx$/.test(f))) {
    const s = read(path.join(dir, f)), c = (re) => (s.match(re) ?? []).length;
    const name = path.basename(f, ".tsx");
    const used = rows.filter((r) => r.labs.includes(name) || r.figs.includes(name));
    labs.push({
      dir: d, name, lines: s.split("\n").length, client: /^"use client"/m.test(s), usedBy: used.map((u) => `${u.track}/${u.slug}`),
      firstTrack: used.length ? BUILD_ORDER.find((t) => used.some((u) => u.track === t)) : null,
      sliders: c(/type="range"/g), buttons: c(/<button/g), drag: /onPointerDown|pointermove/.test(s), hover: /onMouseEnter|onPointerEnter|onPointerMove|onMouseMove/.test(s),
      raf: /requestAnimationFrame/.test(s), timer: /setInterval|setTimeout/.test(s), cssAnim: /transition:|animation:/.test(s), smil: /<animate/.test(s),
      reduced: /prefers-reduced-motion/.test(s), aria: c(/aria-|role=/g), keyboard: /onKeyDown/.test(s), svg: /<svg/.test(s), canvas: /<canvas/.test(s), three: /from "three/.test(s),
      hex: c(/#[0-9a-fA-F]{6}\b/g), tokens: c(/var\(--/g), hit: /r=\{?"?2[02]/.test(s), sourceNote: /scripts\/[a-z_]+\.py/.test(s), presets: /preset/i.test(s), reset: /reset/i.test(s), play: /\bplay(ing)?\b/i.test(s),
      own: /border:\s*"1px solid var\(--border\)"/.test(s), radius: [...new Set([...s.matchAll(/borderRadius:\s*(\d+)/g)].map((m) => +m[1]))],
      font: [...new Set([...s.matchAll(/fontSize[=:]\s*[{"]?\s*([\d.]+)/g)].map((m) => +m[1]))],
    });
  }
}
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "design-audit.json"), JSON.stringify(rows, null, 1));
fs.writeFileSync(path.join(OUT, "design-labs.json"), JSON.stringify(labs, null, 1));
// ---- docs/design-audit-pages.md: one row per page, so a gap can be found without reopening the page
const recall = (r) => [r.predict && `predict ${r.predict}`, r.quizQ && `quiz ${r.quizQ}q`, r.decision && `decide ${r.decision}`, r.guess && `guess ${r.guess}`, r.worked && `worked ${r.worked}`, r.problems && `problems ${r.problems}`].filter(Boolean).join(", ");
const code = (r) => !r.code.length ? "" : [r.code.some((c) => c.two) && "two-tab", r.code.some((c) => c.run) ? "runs" : "**static**"].filter(Boolean).join(", ");
const gaps = (r) => [!r.labs.length && !r.figs.length && !r.svg && "visual", !recall(r) && "recall", r.code.length && !r.code.some((c) => c.run) && "run", !r.linksTo.length && !r.backlinks && "links"].filter(Boolean).join(", ");
const md = ["# Page register", "", "Generated by `node scripts/design_audit.mjs`. Do not edit by hand. The reading of it is in [design-audit.md](design-audit.md).", "",
  "**Look at** = labs, figures or inline SVG. **Code** = two-tab (scratch and library) / runs in the browser / static. **Recall** = anything that makes the reader answer. **Lacks** = no visual, no recall, code that cannot run, or no link to another track.", ""];
for (const t of BUILD_ORDER) {
  const a = rows.filter((r) => r.track === t);
  md.push(`## ${t} (${a.length})`, "", "| page | words | look at | code | measured output | recall | proof | lacks |", "|---|--:|---|---|:-:|---|:-:|---|");
  for (const r of a) md.push(`| ${r.slug} | ${r.w} | ${[...new Set([...r.labs, ...r.figs]), r.svg && !r.labs.length && !r.figs.length && "inline svg"].filter(Boolean).join(", ")} | ${code(r)} | ${r.out.length || ""} | ${recall(r)} | ${r.proof ? "yes" : ""} | ${gaps(r)} |`);
  md.push("");
}
fs.writeFileSync(path.join(ROOT, "docs/design-audit-pages.md"), md.join("\n"));
console.log(`pages ${rows.length}  components ${labs.length}`);
