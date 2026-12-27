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

        <p>
          To find out whether a sentence with “some” or “all” is true, you go through the things one by one. That’s a loop. The first part does it for three animals, and the second for every possible world with five things.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeWorld} />
        <CodeOutput>{outWorld}</CodeOutput>
        <p>
          The two careless sentences give the wrong answer, just as the text says: “bird <strong>and</strong> flies” fails because of the penguin and the bat, and “some, with an arrow” is true because of any animal that isn’t a bird. In the second part, <code>P</code> is a list of five yes or no answers, and each formula is a function that goes through it. You’ll meet these numbers again in the third example.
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
            { do: <><strong><Fo>{"some x (Bird(x) & ~Flies(x))"}</Fo></strong> Look for one animal that’s a bird and doesn’t fly. The penguin is one.</>, why: <>True: 1</> },
            { do: <><strong><Fo>{"all x (Bird(x) -> Flies(x))"}</Fo></strong> Look for an animal that breaks it: a bird that doesn’t fly. The penguin again.</>, why: <>False: 0</> },
            { do: <><strong><Fo>{"all x (Flies(x) -> Bird(x))"}</Fo></strong> Look for something that flies and isn’t a bird. The bat.</>, why: <>False: 0</> },
            { do: <><strong><Fo>{"some x (Bird(x) -> Flies(x))"}</Fo></strong> Look for one animal for which the arrow is true. The robin is a bird and flies, so it’s true there.</>, why: <>True: 1. (The bat would do as well, although it isn’t a bird. That’s why this sentence says so little.)</> },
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
            { do: <><strong>“Only members voted”</strong> says: whoever voted is a member. So the voting stands on the left of the arrow.</>, math: r`\forall x\,(\text{Voted}(x) \to \text{Member}(x))`, why: <>Then nobody from outside voted: 0.</> },
            { do: <><strong>“All members except Kim voted”</strong> says two things about a member: if it isn’t Kim, they voted, and if it is Kim, they didn’t. That’s a double arrow.</>, math: r`\forall x\,(\text{Member}(x) \to (\text{Voted}(x) \leftrightarrow x \ne \text{kim}))` },
            { do: <>So of the 10 members, all but one voted.</>, math: r`10 - 1 = 9` },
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
          parts={[
            {
              title: <><Fo>{"some x (P(x) & all y (P(y) -> y = x))"}</Fo></>,
              steps: [
                { do: <>Say each formula in words first.</> },
                { do: <>There’s a thing with <M>{r`P`}</M>, and everything with <M>{r`P`}</M> is that thing. So <em>exactly one</em> has it. Choose which.</>, math: r`\binom51 = 5` },
              ],
              so: <>5</>,
            },
            {
              title: <><Fo>{"all x all y ((P(x) & P(y)) -> x = y)"}</Fo></>,
              steps: [
                { do: <>If two things have <M>{r`P`}</M>, they’re the same thing. So <em>at most one</em> has it: none, or one.</>, math: r`\binom50 + \binom51 = 1 + 5 = 6` },
              ],
              so: <>6</>,
            },
            {
              title: <><Fo>{"some x some y (P(x) & P(y) & x != y)"}</Fo></>,
              steps: [
                { do: <>Two different things have <M>{r`P`}</M>. So <em>at least two</em> have it. That’s the opposite of the last one.</>, math: r`32 - 6 = 26` },
              ],
              so: <>26</>,
            },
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
          parts={[
            {
              title: <>Pairs of a grandparent and a grandchild</>,
              steps: [
                { do: <>You need two rows of the table: the child in the first row is the parent in the second. Go through the rows.</> },
                { do: <>Ana’s child is Ben. Ben’s children are Cleo and Dan. So Ana is a grandparent of Cleo and of Dan.</>, why: <>2 pairs</> },
                { do: <>Ben’s child Cleo has no children. Ben’s child Dan has Eli. So Ben is a grandparent of Eli.</>, why: <>1 pair</> },
                { do: <>Dan’s child Eli has no children.</> },
              ],
              so: <>3 pairs</>,
            },
            {
              title: <>People without a child, and with a grandparent who isn’t Ana</>,
              steps: [
                { do: <>Who has no child? Cleo and Eli never stand on the left.</> },
                { do: <>Cleo’s grandparent is Ana. That doesn’t count. Eli’s grandparent is Ben. That does.</> },
              ],
              so: <>1 person: Eli</>,
            },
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

const codeWorld = `animals = ["robin", "penguin", "bat"]
bird = {"robin": True, "penguin": True, "bat": False}
flies = {"robin": True, "penguin": False, "bat": True}

# "some bird doesn't fly": one witness is enough
answer = False
for x in animals:
    if bird[x] and not flies[x]:
        answer = True
print("some bird doesn't fly:", answer)

# "all birds fly": one counterexample is enough to break it
answer = True
for x in animals:
    if bird[x] and not flies[x]:
        answer = False
print("all birds fly:        ", answer)

# Python has both loops built in: any() for "some" and all() for "all"
print("all, with an and:     ", all(bird[x] and flies[x] for x in animals))
print("some, with an arrow:  ", any(flies[x] or not bird[x] for x in animals))

# five things. P[x] says whether P is true of thing x.
things = [0, 1, 2, 3, 4]

def at_least_one(P):                      # some x: P(x)
    return any(P[x] for x in things)

def at_least_two(P):                      # some x, some y: P(x), P(y), and x isn't y
    for x in things:
        for y in things:
            if P[x] and P[y] and x != y:
                return True
    return False

def at_most_one(P):                       # all x, all y: if P(x) and P(y), then x is y
    for x in things:
        for y in things:
            if P[x] and P[y] and x != y:
                return False
    return True

def exactly_one(P):                       # both of them together
    return at_least_one(P) and at_most_one(P)

from itertools import product
worlds = list(product([True, False], repeat=5))
for formula in [at_least_one, at_least_two, at_most_one, exactly_one]:
    true_in = 0
    for P in worlds:
        if formula(P):
            true_in = true_in + 1
    print(formula.__name__, "is true in", true_in, "of", len(worlds), "worlds")`;

const outWorld = `some bird doesn't fly: True
all birds fly:         False
all, with an and:      False
some, with an arrow:   True
at_least_one is true in 31 of 32 worlds
at_least_two is true in 26 of 32 worlds
at_most_one is true in 6 of 32 worlds
exactly_one is true in 5 of 32 worlds`;
