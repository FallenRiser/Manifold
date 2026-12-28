// Is every practice solution a lesson? Reads the content files as syntax trees and looks at each problem's `solution`:
// a <Solve> with an idea, steps (or a word on every choice), and a check, and `right` the same letters as `verify`.
// A choice explained in three words ("Both even.") is a note to oneself, so those are reported too.
//   node scripts/solutions_check.cjs            everything
//   node scripts/solutions_check.cjs math/      one folder or file
//   node scripts/solutions_check.cjs --counts   how many choices each problem has, as JSON
const fs = require("fs"), path = require("path"), ts = require("typescript");
const ROOT = path.join(__dirname, "..", "src", "content"), args = process.argv.slice(2), only = args.find((a) => !a.startsWith("--")) ?? "";
const counts = {}, bad = [], open = {};
let n = 0;
for (const dir of fs.readdirSync(ROOT)) for (const file of fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith(".tsx"))) {
  const name = `${dir}/${file.slice(0, -4)}`;
  if (!name.startsWith(only)) continue;
  const sf = ts.createSourceFile(file, fs.readFileSync(path.join(ROOT, dir, file), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const prop = (o, k) => o.properties.find((p) => ts.isPropertyAssignment(p) && p.name.getText(sf) === k)?.initializer;
  const bare = (x) => { while (x && ts.isParenthesizedExpression(x)) x = x.expression; return x; };
  const list = (x) => (!x ? 0 : ts.isCallExpression(x) ? x.arguments.length : ts.isArrayLiteralExpression(x) ? x.elements.length : 0);
  const visit = (o) => {
    if (ts.isObjectLiteralExpression(o) && prop(o, "id") && prop(o, "solution")) {
      const id = prop(o, "id").text, verify = prop(o, "verify")?.text ?? "", choices = list(prop(o, "options")), many = !!prop(o, "many"), sol = bare(prop(o, "solution"));
      n++; (counts[name] ??= {})[id] = choices;
      if (!ts.isJsxSelfClosingElement(sol) || sol.tagName.getText(sf) !== "Solve") { open[name] = (open[name] ?? 0) + 1; return; }
      const at = Object.fromEntries(sol.attributes.properties.map((a) => [a.name.getText(sf), a.initializer]));
      const inside = (k) => at[k] && (ts.isJsxExpression(at[k]) ? at[k].expression : at[k]), say = (t) => bad.push(`${name} ${id}: ${t}`);
      const steps = list(inside("steps")), words = (k) => (inside(k)?.getText(sf) ?? "").replace(/<[^>]*>|\{r`|`\}/g, "").length;
      if (words("idea") < 90) say("the idea is hardly there");
      if (words("check") < 40) say("the check is hardly there");
      if (!steps && !at.choices) say("no steps");
      if (!choices && !steps) say("no steps");
      if (many && !at.choices) say("several can be right, and the choices aren't explained");
      if (at.choices && list(inside("choices")) !== choices) say(`${choices} choices, ${list(inside("choices"))} explained`);
      const each = inside("choices");
      if (each) [...(each.elements ?? each.arguments ?? [])].forEach((c, i) => c.getText(sf).replace(/<[^>]*>|\{r`|`\}/g, "").length < 56 && say(`choice ${"ABCDEFGH"[i]} needs a full sentence with its reason`));
      if (at.choices && at.right?.text !== verify) say(`right="${at.right?.text}" but verify is ${verify}`);
      return;
    }
    ts.forEachChild(o, visit);
  };
  visit(sf);
}
if (args.includes("--counts")) { console.log(JSON.stringify(counts)); process.exit(0); }
const left = Object.values(open).reduce((a, b) => a + b, 0);
for (const b of bad) console.log(b);
if (left) console.log(`not a lesson yet: ${left} of ${n}`, args.includes("--left") ? JSON.stringify(open) : "");
console.log(bad.length ? `${bad.length} problems` : left ? "the others are fine" : `clean: ${n} solutions teach the idea, show the steps and check the answer`);
process.exit(bad.length || left ? 1 : 0);
