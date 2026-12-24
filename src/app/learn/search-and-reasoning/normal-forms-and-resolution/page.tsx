import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { Fo } from "@/components/logicDraw";
import { ResolveLab } from "@/components/labs/ResolveLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { RESOLUTION_PROBLEMS } from "@/content/search/resolution";

export const metadata = {
  title: "Normal forms and resolution — Manifold",
  description:
    "One rule is enough to prove everything that can be proved, once all sentences are written as clauses. Conjunctive and disjunctive normal form, the resolution step, proof by contradiction, Horn clauses, and chaining forwards and backwards. A lab, four worked examples and a graded problem set.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function ResolutionPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>Normal forms and resolution</>}
        intro={<>The last page had eight rules for good steps, and you had to be clever about which to use. A machine isn&rsquo;t clever. Can it do with a single rule, and no ideas at all?</>}
      />

      <div className="lesson">
        <h2>First, bring everything into one form</h2>
        <p>
          A <strong>literal</strong> is a letter or its negation: <Fo>{"P"}</Fo>, <Fo>{"~Q"}</Fo>. A <strong>clause</strong> is an &ldquo;or&rdquo; of literals: <Fo>{"P | ~Q | R"}</Fo>. A formula is in <strong>conjunctive normal form</strong>, CNF for short, if it&rsquo;s an &ldquo;and&rdquo; of clauses:
        </p>
        <Fo block>{"(P | ~Q) & (Q | R) & ~R"}</Fo>
        <p>
          Every formula can be written like that. The recipe has three steps. Take <Fo>{"~(P -> (Q & R))"}</Fo> as an example:
        </p>
        <ol>
          <li>
            <strong>Remove the arrows.</strong> <Fo>{"X -> Y"}</Fo> becomes <Fo>{"~X | Y"}</Fo>, and <Fo>{"X <-> Y"}</Fo> becomes two arrows. Here: <Fo>{"~(~P | (Q & R))"}</Fo>.
          </li>
          <li>
            <strong>Push every &ldquo;not&rdquo; inwards</strong> with De Morgan, until it stands in front of a letter. Two in a row cancel. Here: <Fo>{"P & (~Q | ~R)"}</Fo>, and that&rsquo;s it already.
          </li>
          <li>
            <strong>Distribute &ldquo;or&rdquo; over &ldquo;and&rdquo;</strong> where needed: <Fo>{"X | (Y & Z)"}</Fo> becomes <Fo>{"(X | Y) & (X | Z)"}</Fo>.
          </li>
        </ol>
        <p>
          The third step can make a formula very long, because each &ldquo;or&rdquo; of two &ldquo;ands&rdquo; multiplies the number of clauses.
        </p>
        <p>
          The mirror image, an &ldquo;or&rdquo; of &ldquo;ands&rdquo;, is the <strong>disjunctive normal form</strong>, DNF: <Fo>{"(P & ~Q) | (Q & R)"}</Fo>. You can read both off a truth table. Each <em>true</em> row gives a term for the DNF, and each <em>false</em> row gives a clause for the CNF that&rsquo;s false in this row only.
        </p>

        <h2>One step: cancel a letter</h2>
        <p>Take two clauses. In one of them a letter stands plain, in the other the same letter with a &ldquo;not&rdquo;. Join the rest:</p>
        <MathBlock>{r`\frac{A \lor P \qquad\quad B \lor \neg P}{A \lor B}`}</MathBlock>
        <p>
          That&rsquo;s <strong>resolution</strong>. Why is it allowed? <M>P</M> is either true or false. If it&rsquo;s true, the second clause needs <M>B</M>. If it&rsquo;s false, the first one needs <M>A</M>. Either way, <Fo>{"A | B"}</Fo> is true. Here <M>A</M> and <M>B</M> stand for any number of other literals, even none. A literal that turns up twice is written once.
        </p>
        <p>
          Most rules of the last page are special cases. From <Fo>{"~P | Q"}</Fo> and <Fo>{"P"}</Fo> you get <Fo>{"Q"}</Fo>: that&rsquo;s modus ponens. From <Fo>{"~P | Q"}</Fo> and <Fo>{"~Q | R"}</Fo> you get <Fo>{"~P | R"}</Fo>: the chain. And from <Fo>{"P"}</Fo> and <Fo>{"~P"}</Fo> nothing is left, the <strong>empty clause</strong>, written{" "}
          <Fo>{"false"}</Fo>. It&rsquo;s an &ldquo;or&rdquo; of nothing, so it&rsquo;s never true. Whoever reaches it has found a contradiction.
        </p>

        <h2>Prove it by failing to refute it</h2>
        <p>To show that <M>a</M> follows from a knowledge base:</p>
        <ol>
          <li>Write all sentences of the knowledge base as clauses.</li>
          <li>Add the <strong>negation</strong> of <M>a</M>, as clauses too.</li>
          <li>Resolve, and add what&rsquo;s new, until the empty clause appears or nothing new comes any more.</li>
        </ol>
        <p>
          If the empty clause appears, the knowledge base and <M>{r`\neg a`}</M> can&rsquo;t both be true. So <M>a</M> follows. If you run dry without it, they can, and <M>a</M> doesn&rsquo;t follow. There are only <M>{r`3^n`}</M> different clauses over <M>n</M> letters, so it always comes to an end. It&rsquo;s sound, and for this purpose it&rsquo;s complete.
        </p>

        <PredictPrompt
          accent={ORCHID}
          prompt={<>You have the clauses <Fo>{"P | Q"}</Fo> and <Fo>{"~P | ~Q"}</Fo>. Both letters stand plain in one and negated in the other. What does a resolution step give you?</>}
          options={["The empty clause, because everything cancels", "Q or not Q, which is always true", "Nothing, the step isn’t allowed", "P, because it comes first"]}
          nudge="Locked in. Set 2 in the lab begins with these two clauses."
        />

        <LabFrame
          accent={ORCHID}
          tryThis={<>In set 1, reach the empty clause. Can you do it in three steps? In set 2, resolve the first two clauses, and look at both results. Then make everything that can be made. In set 3, start from the clauses with a single literal.</>}
          insight={<>A step cancels <em>one</em> letter. The other one stays, plain and negated, and such a clause is always true and says nothing. In set 2 you soon run dry, and that&rsquo;s an answer too: the three clauses can all be true. Clauses with a single literal are the best to start with, because each step with them makes a clause shorter.</>}
        >
          <ResolveLab />
        </LabFrame>

        <h2>Facts and rules: Horn clauses</h2>
        <p>
          In general, resolution may need a very large number of steps. But most knowledge comes as simple rules, &ldquo;if this and this, then that&rdquo;. Written as a clause, such a rule has only one plain letter: <Fo>{"(P & Q) -> R"}</Fo> is <Fo>{"~P | ~Q | R"}</Fo>. A clause with <strong>at most one</strong> plain letter is a{" "}
          <strong>Horn clause</strong>. There are three kinds:
        </p>
        <ul>
          <li>a <strong>rule</strong>, one plain letter and some negated ones,</li>
          <li>a <strong>fact</strong>, only the plain letter,</li>
          <li>a <strong>prohibition</strong> or a question, no plain letter: <Fo>{"~P | ~Q"}</Fo>, not both.</li>
        </ul>
        <p>For these, there are two quick methods:</p>
        <ul>
          <li>
            <strong>Forward chaining</strong> starts from the facts. Whenever all conditions of a rule are known, add its conclusion. Go on until nothing new comes. It finds everything that follows, whether you asked or not.
          </li>
          <li>
            <strong>Backward chaining</strong> starts from the question. To show <M>R</M>, look for a rule that ends in <M>R</M>, and ask for each of its conditions in turn. It only looks at what might matter, but it can go round in circles, so remember what you&rsquo;re already asking for.
          </li>
        </ul>
        <p>Both are sound and complete for facts and rules. Forward chaining takes time in proportion to the total length of the rules, if every rule counts how many of its conditions are still open.</p>

        <Callout color={ORCHID} title="Never cancel two pairs at once">
          <p style={{ marginBottom: 0 }}>
            From <Fo>{"P | Q"}</Fo> and <Fo>{"~P | ~Q"}</Fo> it&rsquo;s tempting to strike out both letters and shout &ldquo;contradiction&rdquo;. But the two clauses only say that exactly one of the letters is true, and that&rsquo;s fine. Whoever cancels two pairs can prove anything.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeResolve} />
        <CodeOutput>{outResolve}</CodeOutput>
        <p>
          A clause is a set of strings, and a step is one line. The first two calls ask whether something follows. The second one runs dry: from &ldquo;<M>P</M> or <M>Q</M>&rdquo; alone, neither follows. Then come the facts and rules.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={ORCHID}
          verify="2, 4, 2"
          title="Into conjunctive normal form"
          technique="arrows out, nots in, then distribute"
          given={<>Write <Fo>{"(P -> Q) -> R"}</Fo> in CNF. How many clauses are there, and how many literals in all? And how many clauses does <Fo>{"P <-> Q"}</Fo> have?</>}
          read={<>An arrow on the left side of another arrow. That&rsquo;s where the &ldquo;not&rdquo; will do some work.</>}
          plan={<>Remove the outer arrow first, then the inner one.</>}
          steps={[
            { math: r`\neg(\neg P \lor Q) \lor R`, why: <>Both arrows are gone.</> },
            { math: r`(P \land \neg Q) \lor R`, why: <>De Morgan, and the double &ldquo;not&rdquo; cancels.</> },
            { math: r`(P \lor R) \land (\neg Q \lor R)`, why: <>Distribute. Two clauses with two literals each.</> },
            { math: r`(\neg P \lor Q) \land (P \lor \neg Q)`, why: <>The double arrow is two arrows, one clause for each.</> },
          ]}
          answer={<>2 clauses with 4 literals, and 2 clauses.</>}
          check={<>Test the first with <M>R</M> true: both clauses are true, and so is the original. With <M>R</M> false, you need <M>P</M> true and <M>Q</M> false, and that&rsquo;s when the inner arrow is broken.</>}
          trap={<>Writing <Fo>{"~P | Q | R"}</Fo>. That&rsquo;s <Fo>{"P -> (Q | R)"}</Fo>. The outer &ldquo;not&rdquo; belongs to the whole bracket.</>}
        />

        <Worked
          n={2}
          accent={ORCHID}
          verify="4, 3"
          title="Refute the opposite"
          technique="add the negated goal, and aim at the empty clause"
          given={<>You know <Fo>{"P | Q"}</Fo>, <Fo>{"P -> R"}</Fo> and <Fo>{"Q -> R"}</Fo>. Prove <Fo>{"R"}</Fo> by resolution. With how many clauses do you start, the negated goal included? And how many steps do you need at least?</>}
          read={<>The rule of cases, for a machine.</>}
          plan={<>Write the clauses. Then look for a chain that ends in two single letters.</>}
          steps={[
            { math: r`1{:}\ P \lor Q, \quad 2{:}\ \neg P \lor R, \quad 3{:}\ \neg Q \lor R, \quad 4{:}\ \neg R`, why: <>Three from the knowledge base, and the negated goal.</> },
            { math: r`1, 2 \;\Rightarrow\; 5{:}\ Q \lor R`, why: <>On <M>P</M>.</> },
            { math: r`5, 3 \;\Rightarrow\; 6{:}\ R`, why: <>On <M>Q</M>. The <M>R</M> stands in both, so it&rsquo;s written once.</> },
            { math: r`6, 4 \;\Rightarrow\; \square`, why: <>A contradiction. So <M>R</M> follows.</> },
          ]}
          answer={<>4 clauses and 3 steps.</>}
          check={<>Could two steps be enough? The last one needs a letter and its negation. <Fo>{"~R"}</Fo> is there, but to get <M>R</M> alone, both <M>P</M> and <M>Q</M> have to go, and that takes two steps.</>}
          trap={<>Adding <M>R</M> in place of <Fo>{"~R"}</Fo>. Then you&rsquo;d never find a contradiction, and learn nothing.</>}
        />

        <Worked
          n={3}
          accent={ORCHID}
          verify="3, 1, 0"
          title="Forward from the facts"
          technique="a rule fires when all its conditions are known"
          given={<>The facts are <Fo>{"A"}</Fo> and <Fo>{"B"}</Fo>. The rules are <Fo>{"(C & D) -> E"}</Fo>, <Fo>{"(A & B) -> C"}</Fo>, <Fo>{"C -> D"}</Fo> and <Fo>{"(F & A) -> G"}</Fo>. How many new letters does forward chaining find? Does <M>E</M> follow, and does <M>G</M>? (1 for yes, 0 for no.)</>}
          read={<>All clauses are Horn clauses, facts and rules.</>}
          plan={<>Go round and round, and tick off each rule once it has fired.</>}
          steps={[
            { math: r`A,\ B \;\Rightarrow\; C`, why: <>The first rule has to wait. The second one fires.</> },
            { math: r`C \;\Rightarrow\; D, \qquad C,\ D \;\Rightarrow\; E`, why: <>Now the third, and then the first.</> },
            { why: <>The last rule needs <M>F</M>, and no rule ends in <M>F</M>. It never fires.</> },
          ]}
          answer={<>3 new letters. <M>E</M> follows, and <M>G</M> doesn&rsquo;t.</>}
          check={<>The world with <M>A</M> to <M>E</M> true and <M>F</M> and <M>G</M> false satisfies everything. So <M>G</M> really can&rsquo;t follow.</>}
          trap={<>Going through the rules only once, from top to bottom. The first one couldn&rsquo;t fire at that time, and later it can.</>}
        />

        <Worked
          n={4}
          accent={ORCHID}
          verify="3, 5, 4"
          title="From a table to both normal forms"
          technique="true rows for DNF, false rows for CNF"
          given={<>&ldquo;Exactly one of <M>P</M>, <M>Q</M> and <M>R</M> is true.&rdquo; How many terms does the DNF have that you read off the truth table? How many clauses does the CNF have that you read off? And with how many clauses can you say the same if you think about it?</>}
          read={<>Eight rows, and three of them are true.</>}
          plan={<>Count rows. Then look for clauses that rule out several rows at once.</>}
          steps={[
            { math: r`(P \land \neg Q \land \neg R) \lor (\neg P \land Q \land \neg R) \lor (\neg P \land \neg Q \land R)`, why: <>One term for each true row: 3.</> },
            { math: r`8 - 3 = 5`, why: <>One clause for each false row. The row with <M>P</M>, <M>Q</M> true and <M>R</M> false, for instance, gives <Fo>{"~P | ~Q | R"}</Fo>.</> },
            { math: r`(P \lor Q \lor R) \land (\neg P \lor \neg Q) \land (\neg P \lor \neg R) \land (\neg Q \lor \neg R)`, why: <>At least one, and no two together: 4.</> },
          ]}
          answer={<>3 terms, 5 clauses, and 4 clauses.</>}
          check={<>The clause <Fo>{"~P | ~Q"}</Fo> rules out two rows, those with <M>R</M> true and with <M>R</M> false. The two clauses from the table for these rows give it in one resolution step, on <M>R</M>.</>}
          trap={<>Turning the signs the wrong way. In a term for a true row, true letters stand plain. In a clause for a false row, they stand with a &ldquo;not&rdquo;.</>}
        />

        <Proof title="why resolution finds every contradiction" color={ORCHID}>
          <p>
            Take a finite set of clauses to which no resolution step can add anything new, and suppose that the empty clause isn&rsquo;t among them. We build a world in which all of them are true. So: whenever the clauses can&rsquo;t all be true, the empty clause must turn up.
          </p>
          <p>
            Put the letters into some order, <M>{r`P_1, P_2, \dots`}</M>, and choose their values one after the other. The rule: <strong>choose the value of <M>{r`P_k`}</M> so that no clause made of the first <M>k</M> letters is false.</strong> We must show that one of the two values always works.
          </p>
          <p>
            Suppose that neither did, for the first time at letter <M>{r`P_k`}</M>. Choosing &ldquo;false&rdquo; makes some clause false. Before this choice it wasn&rsquo;t, so it contains <M>{r`P_k`}</M>: it&rsquo;s <M>{r`A \lor P_k`}</M>, and all of <M>A</M> is false already. Choosing &ldquo;true&rdquo; makes some clause false too. In the same way, it&rsquo;s{" "}
            <M>{r`B \lor \neg P_k`}</M>, and all of <M>B</M> is false already.
          </p>
          <p>
            But these two can be resolved, and the result is <M>{r`A \lor B`}</M>. Since nothing new can be added, it&rsquo;s among our clauses. It&rsquo;s made of the first <M>{r`k - 1`}</M> letters only, and it&rsquo;s false. (It can&rsquo;t be a clause that&rsquo;s always true, since all its literals are false.) That contradicts our rule for the step before. And if <M>A</M> and <M>B</M> are
            both empty, it&rsquo;s the empty clause, and we&rsquo;ve said that it isn&rsquo;t there.
          </p>
          <p>
            So the choice always works. After the last letter, no clause is false, and we have our world.
          </p>
          <p>
            Note what has <em>not</em> been shown: that every sentence that follows can be <em>derived</em> directly. From <M>P</M> follows <Fo>{"P | Q"}</Fo>, and no resolution step will ever produce it. But if you add its negation, <Fo>{"~P"}</Fo> and <Fo>{"~Q"}</Fo>, the contradiction comes at once. That&rsquo;s why you always refute the opposite.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Choosing the form before you calculate. What does a pair of clauses really say? How many rows does a clause rule out? And is it cheaper to write down a sentence, or its negation?</p>
        <Practice accent={ORCHID} problems={RESOLUTION_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning/models-and-entailment", label: "Models and entailment" }}
          next={{ href: "/learn/search-and-reasoning/predicate-logic", label: "From sentences to predicate logic" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: forward chaining is what you do when you work out the <Link href="/learn/databases/functional-dependencies" style={link}>closure of some columns</Link> in a database. The dependencies are the rules, and the columns are the letters.
        </p>
      </div>
    </article>
  );
}

const codeResolve = `from itertools import combinations

flip = lambda l: l[1:] if l[0] == "~" else "~" + l

def steps(a, b):
    return [(a - {l}) | (b - {flip(l)}) for l in a if flip(l) in b]

def follows(knowledge, negated_goal):
    clauses = {frozenset(c.split()) for c in knowledge + negated_goal}
    while True:
        new = {r for a, b in combinations(clauses, 2) for r in steps(a, b) if not any(flip(l) in r for l in r)} - clauses
        if frozenset() in new:
            return f"follows, {len(clauses | new)} clauses seen"
        if not new:
            return f"doesn't follow, nothing new after {len(clauses)} clauses"
        clauses |= new

print("R from P or Q, P -> R, Q -> R:", follows(["P Q", "~P R", "~Q R"], ["~R"]))
print("Q from P or Q:                ", follows(["P Q"], ["~Q"]))

rules = [({"C", "D"}, "E"), ({"A", "B"}, "C"), ({"C"}, "D"), ({"F", "A"}, "G")]
known, order, grown = {"A", "B"}, [], True
while grown:
    grown = False
    for conditions, conclusion in rules:
        if conditions <= known and conclusion not in known:
            known.add(conclusion)
            order.append(conclusion)
            grown = True
print("forwards: ", order)

def ask(goal, facts, depth=0, asking=()):
    print("   " * depth + goal, "(a fact)" if goal in facts else "")
    return goal in facts or any(all(ask(c, facts, depth + 1, asking + (goal,)) for c in sorted(conditions))
                                for conditions, conclusion in rules if conclusion == goal and not conditions & set(asking))

print("backwards from E:")
print(ask("E", {"A", "B"}))`;

const outResolve = `R from P or Q, P -> R, Q -> R: follows, 12 clauses seen
Q from P or Q:                 doesn't follow, nothing new after 3 clauses
forwards:  ['C', 'D', 'E']
backwards from E:
E 
   C 
      A (a fact)
      B (a fact)
   D 
      C 
         A (a fact)
         B (a fact)
True`;
