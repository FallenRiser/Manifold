import { marksOf, PART_LIST, PARTS, type PaperQuestion } from "@/lib/paper";

// What a timed paper is made of: the rules, and how its marks are spread. Counted from the questions themselves.

const cell: React.CSSProperties = { padding: "8px 14px 8px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1.5px solid var(--border-strong)" };

export function PaperRules({ questions }: { questions: PaperQuestion[] }) {
  const sum = (f: (q: PaperQuestion) => boolean) => questions.reduce((t, q, i) => t + (f(q) ? marksOf(i + 1) : 0), 0);
  const count = (f: (q: PaperQuestion) => boolean) => questions.filter(f).length;
  const KINDS: [string, (q: PaperQuestion) => boolean, string][] = [
    ["One choice is right", (q) => Boolean(q.options && !q.many), "a third of the marks"],
    ["One or more are right", (q) => Boolean(q.many), "nothing. You need the exact set, there are no part marks"],
    ["Type a number", (q) => !q.options, "nothing"],
  ];
  return (
    <>
      <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
        <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 440 }}>
          <thead><tr>{["kind of question", "how many", "marks", "a wrong answer costs"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
          <tbody>
            {KINDS.map(([name, f, costs]) => <tr key={name}><td style={cell}>{name}</td><td style={cell}>{count(f)}</td><td style={cell}>{sum(f)}</td><td style={cell}>{costs}</td></tr>)}
          </tbody>
        </table>
      </div>
      <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
        <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 340 }}>
          <thead><tr>{["part", "questions", "marks"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
          <tbody>
            {PART_LIST.map((p) => <tr key={p}><td style={cell}>{PARTS[p]}</td><td style={cell}>{count((q) => q.part === p)}</td><td style={cell}>{sum((q) => q.part === p)}</td></tr>)}
          </tbody>
        </table>
      </div>
    </>
  );
}
