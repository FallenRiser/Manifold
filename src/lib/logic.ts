// Formulas of the logic pages, written as plain text so that the page, the labs and the checker (scripts/logic.py, written
// separately) all read the same string.
//
//   ~ & | -> <->          not, and, or, implies, if and only if (in this order of strength; -> groups to the right)
//   all x (King(x) -> some y Loves(x, y))     quantifiers bind as tightly as "not", so give them brackets
//   x = y, x != y, mother(x), ana             equality, functions, constants (small letters; x to z and u to w are variables)
//
// `tex` also knows |= (entails), !|= (doesn't), == (is equivalent to), and the word false for the empty clause.

export type Formula =
  | { k: "atom"; name: string; args: Term[] }
  | { k: "not"; a: Formula }
  | { k: "and" | "or" | "if" | "iff"; a: Formula; b: Formula }
  | { k: "all" | "some"; v: string; a: Formula }
  | { k: "eq"; s: Term; t: Term };
export type Term = { name: string; args?: Term[] };

const TOKENS = /<->|->|!\|=|\|=|==|!=|[~&|(),=.]|[A-Za-z]\w*|\S/g;
const SIGN: Record<string, string> = { "~": "\\neg ", "&": " \\land ", "|": " \\lor ", "->": " \\to ", "<->": " \\leftrightarrow ", "|=": " \\models ", "!|=": " \\not\\models ", "==": " \\equiv ", "=": " = ", "!=": " \\ne ", ",": ",\\,", ".": ".", "(": "(", ")": ")", all: "\\forall ", some: "\\exists ", false: "\\square" };

export function tex(s: string): string {
  const t = s.match(TOKENS) ?? [];
  return t.map((w, i) => {
    const after = t[i - 1] === "all" || t[i - 1] === "some" ? "\\," : "";
    if (w in SIGN) return SIGN[w];
    const m = /^([A-Za-z])(\d+)$/.exec(w);
    return (m ? `${m[1]}_{${m[2]}}` : w.length > 1 ? `\\text{${w}}` : w) + after;
  }).join("");
}

export function parse(s: string): Formula {
  const t = s.match(TOKENS) ?? [];
  let i = 0;
  const eat = (w: string) => { if (t[i] !== w) throw new Error(`expected "${w}" at ${i} in "${s}"`); i++; };
  const term = (): Term => {
    const name = t[i++];
    if (t[i] !== "(") return { name };
    i++;
    const args = [term()];
    while (t[i] === ",") { i++; args.push(term()); }
    eat(")");
    return { name, args };
  };
  const tight = (): Formula => {
    if (t[i] === "~") { i++; return { k: "not", a: tight() }; }
    if (t[i] === "all" || t[i] === "some") { const k = t[i++] as "all" | "some", v = t[i++]; return { k, v, a: tight() }; }
    if (t[i] === "(") { i++; const f = iff(); eat(")"); return f; }
    const a = term();
    if (t[i] === "=") { i++; return { k: "eq", s: a, t: term() }; }
    if (t[i] === "!=") { i++; return { k: "not", a: { k: "eq", s: a, t: term() } }; }
    return { k: "atom", name: a.name, args: a.args ?? [] };
  };
  const chain = (next: () => Formula, sign: string, k: "and" | "or") => () => { let f = next(); while (t[i] === sign) { i++; f = { k, a: f, b: next() }; } return f; };
  const and = chain(tight, "&", "and"), or = chain(and, "|", "or");
  const imp = (): Formula => { const a = or(); if (t[i] !== "->") return a; i++; return { k: "if", a, b: imp() }; };
  const iff = (): Formula => { let f = imp(); while (t[i] === "<->") { i++; f = { k: "iff", a: f, b: imp() }; } return f; };
  const f = iff();
  if (i < t.length) throw new Error(`"${t[i]}" left over in "${s}"`);
  return f;
}

/** letters of a formula without quantifiers, in alphabetical order */
export function letters(f: Formula): string[] {
  const out = new Set<string>();
  const go = (g: Formula) => { if (g.k === "atom") out.add(g.name); else if (g.k !== "eq") { go(g.a); if ("b" in g) go(g.b); } };
  go(f);
  return [...out].sort();
}

/** what a world is made of: things, and for every predicate the lists of things for which it's true, such as "ana,ben" */
export type World = { things: string[]; facts: Record<string, Set<string>>; names?: Record<string, string>; functions?: Record<string, Record<string, string>> };

export function holds(f: Formula, w: World, env: Record<string, string> = {}): boolean {
  const val = (t: Term): string => (t.args ? w.functions![t.name][t.args.map(val).join()] : env[t.name] ?? w.names?.[t.name] ?? t.name);
  switch (f.k) {
    case "atom": return !!w.facts[f.name]?.has(f.args.map(val).join());
    case "eq": return val(f.s) === val(f.t);
    case "not": return !holds(f.a, w, env);
    case "and": return holds(f.a, w, env) && holds(f.b, w, env);
    case "or": return holds(f.a, w, env) || holds(f.b, w, env);
    case "if": return !holds(f.a, w, env) || holds(f.b, w, env);
    case "iff": return holds(f.a, w, env) === holds(f.b, w, env);
    case "all": return w.things.every((x) => holds(f.a, w, { ...env, [f.v]: x }));
    case "some": return w.things.some((x) => holds(f.a, w, { ...env, [f.v]: x }));
  }
}

/** truth of a formula without quantifiers when exactly the letters in `on` are true */
export const truth = (f: Formula, on: string[]) => holds(f, { things: [], facts: Object.fromEntries(on.map((n) => [n, new Set([""])])) });
/** every way to set the letters, starting with all true */
export const rowsOf = (names: string[]): string[][] => Array.from({ length: 2 ** names.length }, (_, r) => names.filter((_, i) => !((r >> (names.length - 1 - i)) & 1)));
