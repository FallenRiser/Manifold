import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { RowTable } from "@/components/dbDraw";
import { Fo } from "@/components/logicDraw";
import { AllSomeLab } from "@/components/labs/AllSomeLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { PREDICATE_PROBLEMS } from "@/content/search/predicates";

export const metadata = {
  title: "From sentences to predicate logic — Manifold",
  description:
    "Things, what's true of them, and how many. Predicates, functions and constants, why 'all' wants an arrow and 'some' wants an 'and', and how to write only, none, except, at most one and exactly one. A lab, four worked examples and a graded problem set.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 18px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const PATTERNS: [string, string][] = [
  ["All A are B.", "all x (A(x) -> B(x))"],
  ["Some A are B.", "some x (A(x) & B(x))"],
  ["No A is B.", "all x (A(x) -> ~B(x))"],
  ["Not all A are B.", "some x (A(x) & ~B(x))"],
  ["Only A are B.", "all x (B(x) -> A(x))"],
  ["All A except Kim are B.", "all x (A(x) -> (B(x) <-> x != kim))"],
];

const COUNTS: [string, string][] = [
  ["at least one", "some x P(x)"],
  ["at least two", "some x some y (P(x) & P(y) & x != y)"],
  ["at most one", "all x all y ((P(x) & P(y)) -> x = y)"],
  ["exactly one", "some x (P(x) & all y (P(y) -> y = x))"],
];

const show = (rows: [string, string][], h: [string, string]) => (
  <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
    <table style={{ borderCollapse: "collapse", fontSize: 14.5 }}>
      <thead><tr>{h.map((v) => <th key={v} style={head}>{v}</th>)}</tr></thead>
      <tbody>{rows.map(([w, f]) => <tr key={f}><td style={cell}>{w}</td><td style={{ ...cell, whiteSpace: "nowrap" }}><Fo>{f}</Fo></td></tr>)}</tbody>
    </table>
  </div>
);

export default function PredicateLogicPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>From sentences to predicate logic</>}
        intro={<>All cats have whiskers. Minka is a cat. So Minka has whiskers. Try to write that with the letters of the last three pages. You get P, Q and R, and nothing follows. What&rsquo;s missing?</>}
      />

      <div className="lesson">
        <h2>Look inside the sentence</h2>
        <p>
          Propositional logic treats &ldquo;Minka is a cat&rdquo; as one block. But the conclusion depends on what&rsquo;s inside: the same Minka, the same &ldquo;cat&rdquo;. So we need words for <em>things</em>, and for what&rsquo;s true of them:
        </p>
        <ul>
          <li><strong>Constants</strong> name a certain thing: <Fo>{"minka"}</Fo>, <Fo>{"ana"}</Fo>.</li>
          <li><strong>Variables</strong> stand for any thing: <Fo>{"x"}</Fo>, <Fo>{"y"}</Fo>.</li>
          <li><strong>Functions</strong> lead from things to a thing: <Fo>{"mother(ana)"}</Fo> is a person, and always exactly one.</li>
          <li><strong>Predicates</strong> say something about things, and that&rsquo;s true or false: <Fo>{"Cat(minka)"}</Fo>, <Fo>{"Likes(ana, minka)"}</Fo>. Also <Fo>{"x = y"}</Fo>, the same thing.</li>
          <li><strong>Quantifiers</strong> say how many: <Fo>{"all x"}</Fo> for every <M>x</M>, <Fo>{"some x"}</Fo> for at least one.</li>
        </ul>
        <p>The five signs join sentences as before. Now the argument can be written, and it&rsquo;s valid:</p>
        <MathBlock>{r`\forall x\,(\text{Cat}(x) \to \text{Whiskers}(x)), \qquad \text{Cat}(\text{minka}) \qquad\models\qquad \text{Whiskers}(\text{minka}).`}</MathBlock>

        <h2>All wants an arrow, some wants an and</h2>
        <p>&ldquo;All dogs bark&rdquo; and &ldquo;some dogs bark&rdquo; differ in one word. In logic they differ in two signs:</p>
        <MathBlock>{r`\forall x\,(\text{Dog}(x) \to \text{Barks}(x)) \qquad\qquad \exists x\,(\text{Dog}(x) \land \text{Barks}(x))`}</MathBlock>
        <p>
          <strong>Why the arrow?</strong> <M>x</M> runs through <em>everything</em>, cats and chairs too. The sentence isn&rsquo;t about those. With an arrow they&rsquo;re let through, because its left side is false for them. With an &ldquo;and&rdquo;, you&rsquo;d claim that everything in the world is a barking dog.
        </p>
        <p>
          <strong>Why the and?</strong> &ldquo;Some&rdquo; needs a witness that is a dog <em>and</em> barks. With an arrow, any chair would do as a witness: it isn&rsquo;t a dog, so the arrow is true.
        </p>

        <PredictPrompt
          accent={ORCHID}
          prompt={<>There are five cats in the room, and no dog. Is the sentence &ldquo;every dog in the room barks&rdquo; true or false?</>}
          options={["False, because there’s no barking dog", "True, because no dog breaks it", "Neither, because it makes no sense", "It depends on whether a cat barks"]}
          nudge="Locked in. Turn all the dogs in the lab into cats, and look at the first sentence."
        />

        <LabFrame
          accent={ORCHID}
          tryThis={<>Tap the sentences, and see which animal settles each one. Make the first sentence true and the second one false. Then make the careless &ldquo;some&rdquo; true in a world where no dog barks. At last, turn all animals into cats.</>}
          insight={<>One counterexample breaks an &ldquo;all&rdquo;. One witness proves a &ldquo;some&rdquo;. If there are no dogs, there&rsquo;s no counterexample, so &ldquo;every dog barks&rdquo; is true, and &ldquo;no dog barks&rdquo; too. And the careless version is true almost always, because any cat makes it so.</>}
        >
          <AllSomeLab />
        </LabFrame>

        <h2>The usual sentences</h2>
        <p>Most sentences are one of these, once you&rsquo;ve found out what&rsquo;s A and what&rsquo;s B:</p>
        {show(PATTERNS, ["the sentence", "the formula"])}
        <ul>
          <li><strong>None</strong> can also be written <Fo>{"~some x (A(x) & B(x))"}</Fo>. The two are equivalent.</li>
          <li><strong>Only</strong> turns the arrow round. &ldquo;Only members vote&rdquo; says that voters are members, not that all members vote.</li>
          <li>
            <strong>Except</strong> makes two claims: the others are B, and the exception isn&rsquo;t. The double arrow says both at once. If only the first one is meant, <Fo>{"all x ((A(x) & x != kim) -> B(x))"}</Fo> is enough. In the same way, for a whole group C of exceptions, put <Fo>{"~C(x)"}</Fo> in the place of <Fo>{"x != kim"}</Fo>.
          </li>
        </ul>

        <h2>Counting with an equals sign</h2>
        <p>
          <Fo>{"some x"}</Fo> means at least one. For any other number you need <M>=</M>, to say whether two names mean the same thing:
        </p>
        {show(COUNTS, ["how many have P", "the formula"])}
        <p>
          Two different letters don&rsquo;t have to be two different things. That&rsquo;s why &ldquo;at least two&rdquo; needs <Fo>{"x != y"}</Fo>. And &ldquo;at most one&rdquo; is a challenge: name two that have <M>P</M>, and they&rsquo;ll turn out to be the same. It&rsquo;s also true if nobody has it.
        </p>

        <h2>More than one variable</h2>
        <p>Build longer sentences from the outside to the inside. &ldquo;Every student has read a book&rdquo; is first a sentence about all students:</p>
        <MathBlock>{r`\forall x\,(\text{Student}(x) \to \text{\emph{x has read a book}}).`}</MathBlock>
        <p>Then translate the rest, as a sentence about this <M>x</M>:</p>
        <Fo block>{"all x (Student(x) -> some y (Book(y) & Read(x, y)))"}</Fo>
        <p>
          The rule from above holds at every level: arrow after &ldquo;all&rdquo;, &ldquo;and&rdquo; after &ldquo;some&rdquo;. New words can be defined with a double arrow:
        </p>
        <Fo block>{"all x all y (Grandparent(x, y) <-> some z (Parent(x, z) & Parent(z, y)))"}</Fo>

        <Callout color={ORCHID} title="Some doesn't mean “but not all”">
          <p>
            If I say &ldquo;some of you passed&rdquo;, you&rsquo;ll think that others failed. In logic, <Fo>{"some x"}</Fo> only promises at least one. It&rsquo;s true if all have passed.
          </p>
          <p style={{ marginBottom: 0 }}>
            And &ldquo;all A are B&rdquo; doesn&rsquo;t promise that there&rsquo;s any A: if nobody took the test, everybody who took it passed. Only the world itself is never empty. So if <Fo>{"P(x)"}</Fo> is true of <em>everything</em>, it&rsquo;s true of something: from <Fo>{"all x P(x)"}</Fo> you do get <Fo>{"some x P(x)"}</Fo>.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeWorld} />
        <CodeOutput>{outWorld}</CodeOutput>
        <p>
          Python has both quantifiers built in: <code>all</code> and <code>any</code>. The first part checks sentences in one small world. The second goes through all worlds with five things, and counts in how many of them each formula about <M>P</M> is true. You&rsquo;ll meet these numbers again in the third example.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={ORCHID}
          verify="1, 0, 0, 1"
          title="Check sentences in a small world"
          technique="look for a counterexample or a witness"
          given={<>
            Three animals. Are these true (1) or false (0)? <Fo>{"some x (Bird(x) & ~Flies(x))"}</Fo>, <Fo>{"all x (Bird(x) -> Flies(x))"}</Fo>, <Fo>{"all x (Flies(x) -> Bird(x))"}</Fo>, <Fo>{"some x (Bird(x) -> Flies(x))"}</Fo>.
            <RowTable cols="animal Bird Flies" rows="robin yes yes | penguin yes no | bat no yes" accent={ORCHID} />
          </>}
          read={<>Two about &ldquo;some&rdquo;, two about &ldquo;all&rdquo;, and one of them is written carelessly.</>}
          plan={<>For &ldquo;some&rdquo;, look for a row that makes the bracket true. For &ldquo;all&rdquo;, look for one that makes it false.</>}
          steps={[
            { why: <>A bird that doesn&rsquo;t fly: the penguin. True.</> },
            { why: <>Every bird flies: the penguin is a counterexample. False. It&rsquo;s the opposite of the first sentence, so it had to be.</> },
            { why: <>Everything that flies is a bird: the bat breaks it. False.</> },
            { why: <>The arrow is true for the robin, and also for the bat, which isn&rsquo;t a bird. True, but it says very little.</> },
          ]}
          answer={<>1, 0, 0 and 1.</>}
          check={<>The first two are each other&rsquo;s negation, so exactly one of them is true, in every world.</>}
          trap={<>Taking the bat as a counterexample to &ldquo;all birds fly&rdquo;. It isn&rsquo;t a bird, so the sentence doesn&rsquo;t speak about it.</>}
        />

        <Worked
          n={2}
          accent={ORCHID}
          verify="9, 0"
          title="Only, and except"
          technique="turn only round, give except both directions"
          given={<>A club has 10 members, and one of them is Kim. &ldquo;Only members voted. All members except Kim voted.&rdquo; Write both as formulas. How many members voted, and how many people from outside?</>}
          read={<>Two everyday words that hide an arrow each.</>}
          plan={<>&ldquo;Only A are B&rdquo; is &ldquo;all B are A&rdquo;. For &ldquo;except&rdquo;, say what holds for the others and for Kim.</>}
          steps={[
            { math: r`\forall x\,(\text{Voted}(x) \to \text{Member}(x))`, why: <>Whoever voted is a member. So nobody from outside did.</> },
            { math: r`\forall x\,(\text{Member}(x) \to (\text{Voted}(x) \leftrightarrow x \ne \text{kim}))`, why: <>Every member voted exactly if they aren&rsquo;t Kim.</> },
            { math: r`10 - 1 = 9`, why: <>All the others.</> },
          ]}
          answer={<>9 members, and 0 from outside.</>}
          check={<>Put Kim into the second formula: a member, and <Fo>{"kim != kim"}</Fo> is false. So <Fo>{"Voted(kim)"}</Fo> must be false as well.</>}
          trap={<>Writing the first as <Fo>{"all x (Member(x) -> Voted(x))"}</Fo>. That&rsquo;s &ldquo;all members voted&rdquo;, and it contradicts the second sentence.</>}
        />

        <Worked
          n={3}
          accent={ORCHID}
          verify="5, 6, 26"
          title="How many worlds fit?"
          technique="say the formula in words, then count"
          given={<>There are five things, and each has <M>P</M> or hasn&rsquo;t: 32 worlds. In how many is <Fo>{"some x (P(x) & all y (P(y) -> y = x))"}</Fo> true? In how many <Fo>{"all x all y ((P(x) & P(y)) -> x = y)"}</Fo>? And <Fo>{"some x some y (P(x) & P(y) & x != y)"}</Fo>?</>}
          read={<>Exactly one, at most one, at least two.</>}
          plan={<>Only the number of things with <M>P</M> matters.</>}
          steps={[
            { math: r`\binom51 = 5`, why: <>Exactly one.</> },
            { math: r`\binom50 + \binom51 = 6`, why: <>At most one: also the world where nothing has it.</> },
            { math: r`32 - 6 = 26`, why: <>At least two is the opposite of at most one.</> },
          ]}
          answer={<>5, 6 and 26.</>}
          check={<>Negate the second formula step by step: <Fo>{"some x some y (P(x) & P(y) & x != y)"}</Fo>. That&rsquo;s the third one.</>}
          trap={<>Forgetting the empty case for &ldquo;at most one&rdquo;. Zero is at most one.</>}
        />

        <Worked
          n={4}
          accent={ORCHID}
          verify="3, 1"
          title="A relation built from another"
          technique="look for the thing in the middle"
          given={<>
            A family, with <Fo>{"Parent(x, y)"}</Fo> for the pairs in the table. A grandparent is defined by <Fo>{"some z (Parent(x, z) & Parent(z, y))"}</Fo>. For how many pairs <M>{r`(x, y)`}</M> is it true? How many people have no child, but do have a grandparent who isn&rsquo;t Ana?
            <RowTable cols="parent child" rows="Ana Ben | Ben Cleo | Ben Dan | Dan Eli" accent={ORCHID} />
          </>}
          read={<>Two steps in the table, joined at the person in the middle.</>}
          plan={<>For each pair, take its second person and look for them on the left side.</>}
          steps={[
            { math: r`\text{Ana, Ben} \to \text{Cleo, Dan}`, why: <>Ben is in the middle: Ana is a grandparent of Cleo and of Dan.</> },
            { math: r`\text{Ben, Dan} \to \text{Eli}`, why: <>Dan is in the middle: Ben is a grandparent of Eli. Together 3.</> },
            { why: <>Without a child: Cleo and Eli. Cleo&rsquo;s grandparent is Ana, and Eli&rsquo;s is Ben. So only Eli.</> },
          ]}
          answer={<>3 pairs, and 1 person.</>}
          check={<>In a database, that&rsquo;s the table joined with itself: child on the left equals parent on the right.</>}
          trap={<>Going on for another step. Ana is a great-grandparent of Eli, and that needs a formula with two people in the middle.</>}
        />

        <Proof title="why exactly one can be said in two ways" color={ORCHID}>
          <p>
            We show that <Fo>{"some x (P(x) & all y (P(y) -> y = x))"}</Fo>, call it F, and &ldquo;at least one and at most one&rdquo;, <Fo>{"some x P(x) & all x all y ((P(x) & P(y)) -> x = y)"}</Fo>, call it G, are true in the same worlds. The names <M>a</M>, <M>b</M> and <M>c</M> below are things in some world.
          </p>
          <p>
            <strong>From F to G.</strong> Let F be true. Then there&rsquo;s a thing <M>a</M> with <M>P</M>, and whatever has <M>P</M> is equal to <M>a</M>. So at least one has it, the first part of G. For the second part, take any two things <M>b</M> and <M>c</M> that have <M>P</M>. Then <M>{r`b = a`}</M> and <M>{r`c = a`}</M>, so <M>{r`b = c`}</M>.
          </p>
          <p>
            <strong>From G to F.</strong> Let G be true. By its first part, some thing <M>a</M> has <M>P</M>. Take it as the witness for F. We must show that everything with <M>P</M> equals <M>a</M>. So let <M>b</M> have <M>P</M>. Then <M>b</M> and <M>a</M> both have it, and by the second part of G, <M>{r`b = a`}</M>.
          </p>
          <p>
            Look at the pattern of such a proof. To use a &ldquo;some&rdquo;, give the witness a name. To use an &ldquo;all&rdquo;, put in whatever you like. To prove an &ldquo;all&rdquo;, take any thing, without assuming anything about it. To prove a &ldquo;some&rdquo;, show one. These four moves are nearly all there is.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Reading a formula as a game or a challenge. What may I put in for <M>x</M>? Which thing would spoil it? Translate back into words before you count anything.</p>
        <Practice accent={ORCHID} problems={PREDICATE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning/normal-forms-and-resolution", label: "Normal forms and resolution" }}
          next={{ href: "/learn/search-and-reasoning/quantifiers", label: "Quantifiers" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: a question to a database is such a formula, with free variables for the columns you want. That&rsquo;s <Link href="/learn/databases/tuple-calculus" style={link}>tuple calculus</Link>, and SQL is a friendlier way to write it.
        </p>
      </div>
    </article>
  );
}

const codeWorld = `from itertools import product

animals = {"robin": (True, True), "penguin": (True, False), "bat": (False, True)}      # bird?, flies?
bird = lambda x: animals[x][0]
flies = lambda x: animals[x][1]
implies = lambda p, q: q or not p

print("some bird doesn't fly:", any(bird(x) and not flies(x) for x in animals))
print("all birds fly:        ", all(implies(bird(x), flies(x)) for x in animals))
print("all are flying birds: ", all(bird(x) and flies(x) for x in animals))
print("careless some:        ", any(implies(bird(x), flies(x)) for x in animals))

things = range(5)
formulas = {
    "at least one": lambda P: any(x in P for x in things),
    "at least two": lambda P: any(x in P and y in P and x != y for x in things for y in things),
    "at most one":  lambda P: all(implies(x in P and y in P, x == y) for x in things for y in things),
    "exactly one":  lambda P: any(x in P and all(implies(y in P, y == x) for y in things) for x in things),
}
worlds = [{x for x, inside in zip(things, row) if inside} for row in product((True, False), repeat=5)]
for name, f in formulas.items():
    sizes = sorted({len(P) for P in worlds if f(P)})
    print(f"{name:12} true in {sum(map(f, worlds)):2} of {len(worlds)} worlds, sizes {sizes}")`;

const outWorld = `some bird doesn't fly: True
all birds fly:         False
all are flying birds:  False
careless some:         True
at least one true in 31 of 32 worlds, sizes [1, 2, 3, 4, 5]
at least two true in 26 of 32 worlds, sizes [2, 3, 4, 5]
at most one  true in  6 of 32 worlds, sizes [0, 1]
exactly one  true in  5 of 32 worlds, sizes [1]`;
