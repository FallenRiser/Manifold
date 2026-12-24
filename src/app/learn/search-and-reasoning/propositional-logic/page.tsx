import Link from "next/link";
import { M } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { Fo, TruthTable } from "@/components/logicDraw";
import { TwoColumnsLab } from "@/components/labs/TwoColumnsLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { PROPOSITION_PROBLEMS } from "@/content/search/propositions";

export const metadata = {
  title: "Propositional logic — Manifold",
  description:
    "Sentences that are true or false, and what follows when you join them. Truth tables, the arrow and its converse and contrapositive, if, only if and unless, equivalent formulas, tautologies, and counting the rows. A lab, four worked examples and a graded problem set.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 18px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const SIGNS: [string, string, string][] = [
  ["not P", "~P", "P is false"],
  ["P and Q", "P & Q", "both are true"],
  ["P or Q", "P | Q", "at least one is true, perhaps both"],
  ["if P, then Q", "P -> Q", "it’s not the case that P is true and Q false"],
  ["P if and only if Q", "P <-> Q", "both are true, or both are false"],
];

const WORDS: [string, string, string][] = [
  ["Q if P", "P -> Q", "the condition comes after “if”"],
  ["P only if Q", "P -> Q", "no P without Q"],
  ["P is sufficient for Q", "P -> Q", "P is enough"],
  ["P is necessary for Q", "Q -> P", "no Q without P"],
  ["P unless Q", "~Q -> P", "read “unless” as “if not”"],
  ["neither P nor Q", "~P & ~Q", ""],
  ["not both", "~(P & Q)", ""],
  ["either P or Q, but not both", "~(P <-> Q)", "exactly one"],
  ["P, but Q", "P & Q", "“but” is an “and” with a raised eyebrow"],
];

const LAWS: [string, string][] = [
  ["the arrow as an “or”", "(P -> Q) == (~P | Q)"],
  ["contrapositive", "(P -> Q) == (~Q -> ~P)"],
  ["a broken arrow", "~(P -> Q) == (P & ~Q)"],
  ["De Morgan", "~(P & Q) == (~P | ~Q)"],
  ["De Morgan", "~(P | Q) == (~P & ~Q)"],
  ["two conditions", "(P -> (Q -> R)) == ((P & Q) -> R)"],
  ["distributing", "(P & (Q | R)) == ((P & Q) | (P & R))"],
  ["distributing", "(P | (Q & R)) == ((P | Q) & (P | R))"],
  ["absorbing", "(P | (P & Q)) == P"],
  ["both ways", "(P <-> Q) == ((P -> Q) & (Q -> P))"],
];

export default function PropositionalLogicPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>Propositional logic</>}
        intro={<>The rule: whoever drinks beer is over 18. At four tables sit somebody with a beer, somebody with a cola, a woman of 40 and a boy of 16. Whom do you have to check?</>}
      />

      <div className="lesson">
        <h2>Sentences that are true or false</h2>
        <p>
          A <strong>proposition</strong> is a sentence that&rsquo;s either true or false: &ldquo;it rains&rdquo;, &ldquo;the door is open&rdquo;. We give each one a letter, and don&rsquo;t ask what&rsquo;s inside. Logic is about how the truth of long sentences depends on the short ones. There are five ways to join them:
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 440 }}>
            <thead><tr>{["in words", "written", "true if"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{SIGNS.map(([w, f, t]) => <tr key={f}><td style={cell}>{w}</td><td style={cell}><Fo>{f}</Fo></td><td style={cell}>{t}</td></tr>)}</tbody>
          </table>
        </div>
        <p>
          Without brackets, <Fo>{"~"}</Fo> binds most tightly, then <Fo>{"&"}</Fo>, then <Fo>{"|"}</Fo>, then the arrows. So <Fo>{"~P | Q -> R"}</Fo> means <Fo>{"((~P) | Q) -> R"}</Fo>.
        </p>

        <h2>The arrow is a promise</h2>
        <p>
          &ldquo;If you drink beer, you&rsquo;re over 18.&rdquo; Only one kind of person breaks it: with a beer, and not over 18. So check the one with the beer, and the boy of 16. The cola and the woman of 40 can&rsquo;t break the rule, whatever you&rsquo;d find out about them.
        </p>
        <p>
          That&rsquo;s the whole meaning of <Fo>{"P -> Q"}</Fo>. It&rsquo;s false in a single case, <M>P</M> true and <M>Q</M> false. In particular, it&rsquo;s true whenever <M>P</M> is false: nobody drinks beer, nobody breaks the rule. From an arrow you can make three others:
        </p>
        <TruthTable of={["P -> Q", "~Q -> ~P", "Q -> P", "~P -> ~Q"]} accent={ORCHID} />
        <ul>
          <li>The <strong>contrapositive</strong> <Fo>{"~Q -> ~P"}</Fo> says the same. Not over 18, so no beer.</li>
          <li>The <strong>converse</strong> <Fo>{"Q -> P"}</Fo> says something else. Over 18, so beer? Hardly.</li>
          <li>The <strong>inverse</strong> <Fo>{"~P -> ~Q"}</Fo> is the contrapositive of the converse. So these two belong together.</li>
        </ul>

        <PredictPrompt
          accent={ORCHID}
          prompt={<>&ldquo;If the server is down, the page doesn&rsquo;t load.&rdquo; Which sentence says exactly the same?</>}
          options={["If the page doesn’t load, the server is down", "If the server is up, the page loads", "If the page loads, the server is up", "The server is down and the page doesn’t load"]}
          nudge="Locked in. Compare the arrows in the lab, two at a time."
        />

        <LabFrame
          accent={ORCHID}
          tryThis={<>Start with an arrow and its converse. In which rows do they differ? Then find all formulas that have the same column as <Fo>{"P -> Q"}</Fo>. And which one has exactly the opposite column?</>}
          insight={<>Two formulas say the same if their columns are equal, however different they look. The arrow has two companions, <Fo>{"~Q -> ~P"}</Fo> and <Fo>{"~P | Q"}</Fo>. The converse and the inverse form a pair of their own. And the opposite of an arrow isn&rsquo;t another arrow, it&rsquo;s <Fo>{"P & ~Q"}</Fo>.</>}
        >
          <TwoColumnsLab />
        </LabFrame>

        <h2>From words to formulas</h2>
        <p>Everyday language hides its arrows. When you&rsquo;re in doubt, ask which single case the sentence rules out.</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 480 }}>
            <thead><tr>{["the sentence", "the formula", "how to remember it"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{WORDS.map(([w, f, t]) => <tr key={w}><td style={cell}>{w}</td><td style={cell}><Fo>{f}</Fo></td><td style={cell}>{t}</td></tr>)}</tbody>
          </table>
        </div>
        <p>
          The one that trips most people is <strong>only if</strong>. &ldquo;You get in only if you have a ticket&rdquo; doesn&rsquo;t promise that a ticket gets you in. It says: whoever is in has one. And &ldquo;if and only if&rdquo; is both arrows together.
        </p>

        <h2>Rewriting formulas</h2>
        <p>Two formulas with the same column are <strong>equivalent</strong>. We write <Fo>{"=="}</Fo> between them. You may replace one by the other anywhere inside a longer formula. These are worth knowing by heart:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5 }}>
            <tbody>{LAWS.map(([n, f]) => <tr key={f}><td style={{ ...cell, color: "var(--muted)" }}>{n}</td><td style={{ ...cell, whiteSpace: "nowrap" }}><Fo>{f}</Fo></td></tr>)}</tbody>
          </table>
        </div>

        <h2>Always, sometimes, never</h2>
        <p>
          A formula that&rsquo;s true in every row is a <strong>tautology</strong>, or valid. One that&rsquo;s true in no row is a <strong>contradiction</strong>. If at least one row makes it true, it&rsquo;s <strong>satisfiable</strong>, and such a row is called a <strong>model</strong> of it. So <M>f</M> is a tautology exactly if{" "}
          <M>{r`\neg f`}</M> has no model.
        </p>
        <p>
          To test for a tautology, you don&rsquo;t need the whole table. Try to make the formula <em>false</em>, and see how far you get. For <Fo>{"(P & Q) -> P"}</Fo>, the left side would have to be true and <M>P</M> false. But if <Fo>{"P & Q"}</Fo> is true, so is <M>P</M>. It can&rsquo;t be done, so it&rsquo;s a tautology.
        </p>

        <h2>Counting rows</h2>
        <ul>
          <li>With <M>n</M> letters there are <M>{r`2^n`}</M> rows, and <M>{r`2^{2^n}`}</M> different columns.</li>
          <li>Two parts that share no letter are independent: multiply their numbers of models for an &ldquo;and&rdquo;.</li>
          <li>For &ldquo;or&rdquo; and for arrows, count the rows in which it&rsquo;s <em>false</em>, and subtract.</li>
          <li>A letter that doesn&rsquo;t appear in the formula doubles the number of models.</li>
        </ul>

        <Callout color={ORCHID} title="An arrow isn't a cause">
          <p style={{ marginBottom: 0 }}>
            &ldquo;If the moon is made of cheese, 2 + 2 = 5&rdquo; is true in logic, because the first part is false. That sounds absurd, since in everyday language &ldquo;if&rdquo; hints at a reason. The arrow of logic makes no such claim. It only rules out one combination.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeTable} />
        <CodeOutput>{outTable}</CodeOutput>
        <p>
          A formula is a small function here, and a table is a loop. The program finds the companions of the arrow by comparing columns, and then the only answer to the puzzle of the fourth example.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={ORCHID}
          verify="0, 1, 1, 0"
          title="Only if, unless, and what they rule out"
          technique="find the one forbidden case"
          given={<>&ldquo;You&rsquo;ll pass only if you practise.&rdquo; Let <M>P</M> be passing and <M>W</M> practising. Is the sentence broken by somebody who practises and doesn&rsquo;t pass? By somebody who passes without practising? And &ldquo;The picnic takes place unless it rains&rdquo;: is it broken if there&rsquo;s no picnic and no rain? Is it broken
            if there&rsquo;s rain and still a picnic? Write 1 for broken and 0 for not broken.</>}
          read={<>Two arrows in disguise, and four cases to test.</>}
          plan={<>Turn each sentence into an arrow. It&rsquo;s broken only by &ldquo;left side true, right side false&rdquo;.</>}
          steps={[
            { math: r`P \to W`, why: <>&ldquo;Only if&rdquo; puts the condition on the right side: no passing without practising.</> },
            { why: <>Practising without passing: the left side is false, so not broken. Passing without practising: broken.</> },
            { math: r`\neg R \to C`, why: <>&ldquo;Unless it rains&rdquo; is &ldquo;if it doesn&rsquo;t rain&rdquo;. <M>C</M> stands for the picnic.</> },
            { why: <>No rain and no picnic: broken. Rain and a picnic: the left side is false, so not broken.</> },
          ]}
          answer={<>0 and 1, then 1 and 0.</>}
          check={<>Each sentence has exactly one forbidden combination among its four, as every arrow must.</>}
          trap={<>Reading &ldquo;only if&rdquo; as a promise that practice is enough. It&rsquo;s necessary, and that&rsquo;s all the sentence says.</>}
        />

        <Worked
          n={2}
          accent={ORCHID}
          verify="1, 0"
          title="A valid argument and an invalid one"
          technique="try to make it false"
          given={<>In how many of the four rows is <Fo>{"((P -> Q) & ~P) -> ~Q"}</Fo> false? And <Fo>{"((P -> Q) & ~Q) -> ~P"}</Fo>?</>}
          read={<>Two ways to conclude something from an arrow. If the formula is a tautology, the conclusion is safe.</>}
          plan={<>For the outer arrow to be false, the left side must be true and the right side false.</>}
          steps={[
            { math: r`Q = \text{T}, \quad P = \text{F}`, why: <>First formula: the right side is false if <M>Q</M> is true. The left side needs <M>P</M> false, and then the inner arrow is true. That works, so there&rsquo;s one false row.</> },
            { math: r`P = \text{T}, \quad Q = \text{F}`, why: <>Second formula: the right side is false if <M>P</M> is true, and the left side needs <M>Q</M> false.</> },
            { why: <>But then <Fo>{"P -> Q"}</Fo> is false, so the left side can&rsquo;t be true. No false row: a tautology.</> },
          ]}
          answer={<>1 and 0.</>}
          check={<>With words: &ldquo;If it&rsquo;s a dog, it has four legs. It isn&rsquo;t a dog. So it doesn&rsquo;t have four legs.&rdquo; Wrong for a cat. &ldquo;It doesn&rsquo;t have four legs. So it isn&rsquo;t a dog.&rdquo; Fine.</>}
          trap={<>Judging an argument by its conclusion. The first one can have a true conclusion now and then, and still be a bad argument.</>}
        />

        <Worked
          n={3}
          accent={ORCHID}
          verify="4, 8"
          title="How many models?"
          technique="walk along the chain"
          given={<>In how many of the 8 rows for <M>P</M>, <M>Q</M> and <M>R</M> is <Fo>{"(P -> Q) & (Q -> R)"}</Fo> true? How many models does the same formula have if a fourth letter <M>S</M> is counted as well?</>}
          read={<>Two arrows that share <M>Q</M>, so multiplying won&rsquo;t do.</>}
          plan={<>Go through the cases by the first letter that&rsquo;s true.</>}
          steps={[
            { why: <><M>P</M> true: then <M>Q</M> must be true, and then <M>R</M>. One row.</> },
            { why: <><M>P</M> false, <M>Q</M> true: then <M>R</M> must be true. One row.</> },
            { why: <><M>P</M> and <M>Q</M> false: <M>R</M> is free. Two rows.</> },
            { math: r`1 + 1 + 2 = 4, \qquad 4 \cdot 2 = 8`, why: <><M>S</M> doesn&rsquo;t matter, so each model counts twice.</> },
          ]}
          answer={<>4, and 8 with the extra letter.</>}
          check={<>In all four rows <Fo>{"P -> R"}</Fo> is true too. The chain of two arrows implies the long one.</>}
          trap={<><M>{r`3 \cdot 3 = 9`}</M> for the two arrows. That&rsquo;s more than there are rows. Multiplying needs parts without a common letter.</>}
        />

        <Worked
          n={4}
          accent={ORCHID}
          verify="1, 0"
          title="Truth-tellers and liars"
          technique="a sentence is worth as much as its speaker"
          given={<>On an island, everybody either always tells the truth or always lies. Ana says: &ldquo;At least one of us two is a liar.&rdquo; Is Ana a truth-teller, and is Ben? Write 1 for truth-teller and 0 for liar.</>}
          read={<>One sentence, and two unknowns.</>}
          plan={<>Let <M>A</M> be &ldquo;Ana tells the truth&rdquo;. Then her sentence is true exactly if <M>A</M> is.</>}
          steps={[
            { math: r`A \leftrightarrow (\neg A \lor \neg B)`, why: <>The formula of the puzzle.</> },
            { why: <>Suppose that Ana lies. Then &ldquo;at least one of us is a liar&rdquo; is true, and a liar would have told the truth. That can&rsquo;t be.</> },
            { why: <>So Ana tells the truth. Then one of the two is a liar, and it isn&rsquo;t Ana.</> },
          ]}
          answer={<>1 for Ana and 0 for Ben.</>}
          check={<>Of the four rows, only <M>A</M> true with <M>B</M> false makes the formula true.</>}
          trap={<>Writing the sentence down as a fact. It&rsquo;s only true if its speaker is honest, and that&rsquo;s what the double arrow is for.</>}
        />

        <Proof title="why five signs are more than enough" color={ORCHID}>
          <p>
            Could there be a truth table that no formula of ours can describe? No. We show that <Fo>{"~"}</Fo>, <Fo>{"&"}</Fo> and <Fo>{"|"}</Fo> can describe <em>every</em> table, for any number of letters.
          </p>
          <p>
            <strong>One row.</strong> Take a single row, for instance <M>P</M> true, <M>Q</M> false, <M>R</M> true. The formula <Fo>{"P & ~Q & R"}</Fo> is true in this row and in no other. In general, join all letters by &ldquo;and&rdquo;, each as it stands if it&rsquo;s true in the row, and with a &ldquo;not&rdquo; if it&rsquo;s false. In any other row, at least one
            letter is different, and so at least one part is false.
          </p>
          <p>
            <strong>Any table.</strong> Write down such a formula for each row in which the table says &ldquo;true&rdquo;, and join them all by &ldquo;or&rdquo;. The result is true exactly in those rows. If the table says &ldquo;true&rdquo; nowhere, take <Fo>{"P & ~P"}</Fo>.
          </p>
          <p>
            <strong>Fewer still.</strong> By De Morgan, <Fo>{"(P | Q) == ~(~P & ~Q)"}</Fo>. So &ldquo;not&rdquo; and &ldquo;and&rdquo; are enough. And a single sign can do it all: &ldquo;not both&rdquo;, written <M>{r`P \uparrow Q`}</M> and false only if both are true. For <M>{r`P \uparrow P`}</M> is <Fo>{"~P"}</Fo>, and{" "}
            <M>{r`(P \uparrow Q) \uparrow (P \uparrow Q)`}</M> is <Fo>{"P & Q"}</Fo>. That&rsquo;s why a computer can be built from one kind of gate.
          </p>
          <p>
            Without any &ldquo;not&rdquo;, it doesn&rsquo;t work. A formula with only <Fo>{"&"}</Fo>, <Fo>{"|"}</Fo> and <Fo>{"->"}</Fo> is always true when all letters are true. So it can never describe <Fo>{"~P"}</Fo>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Looking for the forbidden case. An arrow has one, an &ldquo;or&rdquo; has one, a chain has a simple pattern. Once you know which rows are ruled out, you can count the rest without a table.</p>
        <Practice accent={ORCHID} problems={PROPOSITION_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning/alpha-beta-pruning", label: "Alpha-beta pruning" }}
          next={{ href: "/learn/search-and-reasoning/models-and-entailment", label: "Models and entailment" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: each question of a <Link href="/learn/decision-trees/by-hand" style={link}>decision tree</Link> is a proposition, and a path to a leaf joins them with &ldquo;and&rdquo;. So a whole tree is a formula, an &ldquo;or&rdquo; of its paths.
        </p>
      </div>
    </article>
  );
}

const codeTable = `from itertools import product

implies = lambda p, q: q or not p
formulas = {
    "P -> Q":       lambda p, q: implies(p, q),
    "Q -> P":       lambda p, q: implies(q, p),
    "~Q -> ~P":     lambda p, q: implies(not q, not p),
    "~P | Q":       lambda p, q: not p or q,
    "~(P -> Q)":    lambda p, q: not implies(p, q),
    "P & ~Q":       lambda p, q: p and not q,
}
rows = list(product((True, False), repeat=2))
column = {name: "".join("T" if f(*row) else "F" for row in rows) for name, f in formulas.items()}
for name, c in column.items():
    print(f"{name:10} {c}   same as", [n for n in column if n != name and column[n] == c])

tests = {
    "((P -> Q) & ~P) -> ~Q": lambda p, q: implies(implies(p, q) and not p, not q),
    "((P -> Q) & ~Q) -> ~P": lambda p, q: implies(implies(p, q) and not q, not p),
}
for name, f in tests.items():
    broken = [row for row in rows if not f(*row)]
    print(name, "tautology" if not broken else f"false for P, Q = {broken[0]}")

print("Ana, Ben:", [(a, b) for a, b in rows if a == (not a or not b)])`;

const outTable = `P -> Q     TFTT   same as ['~Q -> ~P', '~P | Q']
Q -> P     TTFT   same as []
~Q -> ~P   TFTT   same as ['P -> Q', '~P | Q']
~P | Q     TFTT   same as ['P -> Q', '~Q -> ~P']
~(P -> Q)  FTFF   same as ['P & ~Q']
P & ~Q     FTFF   same as ['~(P -> Q)']
((P -> Q) & ~P) -> ~Q false for P, Q = (False, True)
((P -> Q) & ~Q) -> ~P tautology
Ana, Ben: [(True, False)]`;
