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

        <p>
          A truth table is two loops: one goes through the values of P, and the other through those of Q. This one writes six formulas side by side.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeTable} />
        <CodeOutput>{outTable}</CodeOutput>
        <p>
          Compare the columns. <code>{"P->Q"}</code>, <code>{"~Q->~P"}</code> and <code>~P|Q</code> are the same, so these three always say the same thing. <code>{"Q->P"}</code> is a column of its own. And <code>{"~(P->Q)"}</code> equals <code>{"P&~Q"}</code>. Below the table, the second pattern never fails, and the first does. The last line is the only answer to the puzzle in the fourth example.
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
          parts={[
            {
              title: <>Passing and practising</>,
              steps: [
                { do: <>“You’ll pass only if you practise” says: whoever passes has practised. That’s an arrow from passing to practising.</>, math: r`P \to W` },
                { do: <>An arrow is broken in a single case: the left side is true, and the right side is false.</> },
                { do: <><strong>Practises and doesn’t pass.</strong> The left side, <M>{r`P`}</M>, is false. So it’s not broken.</>, why: <>0</> },
                { do: <><strong>Passes without practising.</strong> The left side is true and the right side false. Broken.</>, why: <>1</> },
              ],
            },
            {
              title: <>The picnic</>,
              steps: [
                { do: <>“Unless it rains” says: if it doesn’t rain, there’s a picnic. Write <M>{r`R`}</M> for rain and <M>{r`C`}</M> for the picnic.</>, math: r`\neg R \to C` },
                { do: <><strong>No picnic and no rain.</strong> The left side is true and the right side false. Broken.</>, why: <>1</> },
                { do: <><strong>Rain, and still a picnic.</strong> The left side is false. So it’s not broken.</>, why: <>0</> },
              ],
            },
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
          parts={[
            {
              title: <><Fo>{"((P -> Q) & ~P) -> ~Q"}</Fo></>,
              steps: [
                { do: <>The large arrow is false only if its left side is true and its right side false. So go backwards.</> },
                { do: <>The right side, <Fo>{"~Q"}</Fo>, is false if <M>{r`Q`}</M> is true.</> },
                { do: <>The left side needs <Fo>{"~P"}</Fo>, so <M>{r`P`}</M> is false. It also needs <Fo>{"P -> Q"}</Fo>. With <M>{r`P`}</M> false, that’s true.</>, math: r`P = \text{false}, \quad Q = \text{true}`, why: <>Everything fits. So there’s one row in which the formula is false.</> },
              ],
              so: <>1</>,
            },
            {
              title: <><Fo>{"((P -> Q) & ~Q) -> ~P"}</Fo></>,
              steps: [
                { do: <>The right side, <Fo>{"~P"}</Fo>, is false if <M>{r`P`}</M> is true.</> },
                { do: <>The left side needs <Fo>{"~Q"}</Fo>, so <M>{r`Q`}</M> is false. It also needs <Fo>{"P -> Q"}</Fo>. But with <M>{r`P`}</M> true and <M>{r`Q`}</M> false, that’s false.</>, why: <>It doesn’t fit. So there’s no row in which the formula is false. It’s a tautology.</> },
              ],
              so: <>0</>,
            },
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
          parts={[
            {
              title: <>Three letters</>,
              steps: [
                { do: <>Both arrows have to be true. Go through the cases.</> },
                { do: <><strong>P is true.</strong> Then <Fo>{"P -> Q"}</Fo> needs <M>{r`Q`}</M> true, and <Fo>{"Q -> R"}</Fo> needs <M>{r`R`}</M> true. That’s 1 row.</> },
                { do: <><strong>P is false and Q is true.</strong> The first arrow is fine. The second needs <M>{r`R`}</M> true. That’s 1 row.</> },
                { do: <><strong>P is false and Q is false.</strong> Both arrows are fine, whatever <M>{r`R`}</M> is. That’s 2 rows.</>, math: r`1 + 1 + 2 = 4` },
              ],
              so: <>4</>,
            },
            {
              title: <>With a fourth letter</>,
              steps: [
                { do: <><M>{r`S`}</M> doesn’t appear in the formula. So every one of the 4 rows comes twice, with <M>{r`S`}</M> true and with <M>{r`S`}</M> false.</>, math: r`4 \cdot 2 = 8` },
              ],
              so: <>8</>,
            },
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
            { do: <>There are only two possibilities for Ana. Try both.</> },
            { do: <><strong>Suppose Ana lies.</strong> Then there’s a liar among the two, namely Ana. So the sentence “at least one of us is a liar” is true.</>, why: <>But a liar can’t say something true. So this is impossible.</> },
            { do: <><strong>So Ana tells the truth.</strong> Then the sentence is true, and at least one of the two is a liar. It isn’t Ana.</>, why: <>So Ben is the liar.</> },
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

const codeTable = `def implies(p, q):
    "false in a single case: p is true and q isn't"
    if p and not q:
        return False
    return True

def letter(value):
    return "T" if value else "F"

print("P  Q    P->Q  Q->P  ~Q->~P  ~P|Q  ~(P->Q)  P&~Q")
for P in [True, False]:
    for Q in [True, False]:
        print(letter(P), "", letter(Q), "  ",
              letter(implies(P, Q)), "   ",
              letter(implies(Q, P)), "   ",
              letter(implies(not Q, not P)), "     ",
              letter((not P) or Q), "   ",
              letter(not implies(P, Q)), "      ",
              letter(P and not Q))

# two patterns: do they hold in every row?
for P in [True, False]:
    for Q in [True, False]:
        if not implies(implies(P, Q) and not P, not Q):
            print("((P->Q) & ~P) -> ~Q fails for P =", P, "and Q =", Q)
        if not implies(implies(P, Q) and not Q, not P):
            print("((P->Q) & ~Q) -> ~P fails for P =", P, "and Q =", Q)

# the puzzle: Ana says "at least one of us two lies"
for ana in [True, False]:
    for ben in [True, False]:
        what_she_says = (not ana) or (not ben)
        if ana == what_she_says:              # she tells the truth, or she lies
            print("possible: Ana tells the truth:", ana, "  Ben does:", ben)`;

const outTable = `P  Q    P->Q  Q->P  ~Q->~P  ~P|Q  ~(P->Q)  P&~Q
T  T    T     T     T       T     F        F
T  F    F     T     F       F     T        T
F  T    T     F     T       T     F        F
F  F    T     T     T       T     F        F
((P->Q) & ~P) -> ~Q fails for P = False and Q = True
possible: Ana tells the truth: True   Ben does: False`;
