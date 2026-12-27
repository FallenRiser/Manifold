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
import { WhoLikesWhomLab } from "@/components/labs/WhoLikesWhomLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { QUANTIFIER_PROBLEMS } from "@/content/search/quantifiers";

export const metadata = {
  title: "Quantifiers — Manifold",
  description:
    "Why 'for all there is' and 'there is for all' aren't the same, how to negate a long sentence, what a quantifier may cross, and how Skolem constants and unification make resolution work. A lab, four worked examples and a graded problem set.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

// [formula, sign between, formula, why]
const MOVES: [string, string, string, string][] = [
  ["all x (P(x) & Q(x))", "==", "all x P(x) & all x Q(x)", "“All” is a long “and”."],
  ["some x (P(x) | Q(x))", "==", "some x P(x) | some x Q(x)", "“Some” is a long “or”."],
  ["some x (P(x) & Q(x))", "|=", "some x P(x) & some x Q(x)", "On the right, it may be two different things."],
  ["all x P(x) | all x Q(x)", "|=", "all x (P(x) | Q(x))", "On the right, some may have P, and the others Q."],
];

export default function QuantifiersPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>Quantifiers</>}
        intro={<>Everybody has a mother. Does that mean there&rsquo;s somebody who is everybody&rsquo;s mother? Of course not. But write both as formulas, and only the order of two signs has changed.</>}
      />

      <div className="lesson">
        <h2>The order decides who may choose</h2>
        <MathBlock>{r`\forall x\,\exists y\;\text{Mother}(y, x) \qquad\qquad \exists y\,\forall x\;\text{Mother}(y, x)`}</MathBlock>
        <p>
          Read them from left to right. In the first, <M>x</M> is chosen first, and then a <M>y</M> to suit this <M>x</M>. Another <M>x</M> may get another <M>y</M>. In the second, one <M>y</M> is chosen before anybody knows which <M>x</M> will come. It has to do for all of them.
        </p>
        <p>
          It helps to see a game in it. You want the formula to be true, and an opponent wants it to be false. At each <Fo>{"all"}</Fo> the opponent chooses a thing, and at each <Fo>{"some"}</Fo> you do. The formula is true if you can always win. And whoever comes later knows what has been chosen before.
        </p>
        <p>With two variables, draw a grid: a row for each <M>x</M>, a column for each <M>y</M>, and a mark where <Fo>{"L(x, y)"}</Fo> is true.</p>
        <ul>
          <li><Fo>{"all x some y L(x, y)"}</Fo>: every row has a mark.</li>
          <li><Fo>{"some y all x L(x, y)"}</Fo>: some column is full.</li>
          <li><Fo>{"some x all y L(x, y)"}</Fo>: some row is full.</li>
        </ul>

        <PredictPrompt
          accent={ORCHID}
          prompt={<>In a grid with four rows, some column is full. What about the sentence &ldquo;every row has a mark&rdquo;?</>}
          options={["It must be true as well", "It may be true or false", "It must be false", "It’s the same sentence"]}
          nudge="Locked in. Fill a column in the lab, and then try to make the fourth sentence false."
        />

        <LabFrame
          accent={ORCHID}
          tryThis={<>Tap &ldquo;everybody likes somebody&rdquo;, and make it false with a single tap in the grid. Undo that, and make &ldquo;somebody is liked by everybody&rdquo; true with as few taps as you can. Then remove marks until only &ldquo;somebody likes somebody&rdquo; is left.</>}
          insight={<>A full column puts a mark into every row, so &ldquo;some, all&rdquo; implies &ldquo;all, some&rdquo;. The other way round, four marks in four different columns are enough for every row, and no column is full. The orange frames show what decides: one full row or column proves a &ldquo;some&rdquo;, and one bad one breaks an &ldquo;all&rdquo;.</>}
        >
          <WhoLikesWhomLab />
        </LabFrame>

        <p>
          Two quantifiers of the <em>same</em> kind may change places, because the same side chooses twice: <Fo>{"all x all y"}</Fo> is <Fo>{"all y all x"}</Fo>, and <Fo>{"some x some y"}</Fo> is <Fo>{"some y some x"}</Fo>.
        </p>

        <h2>Not walks inwards</h2>
        <p>A promise about all is broken by one. And there&rsquo;s no such thing if all are different:</p>
        <Fo block>{"~all x P(x) == some x ~P(x)"}</Fo>
        <Fo block>{"~some x P(x) == all x ~P(x)"}</Fo>
        <p>
          So the &ldquo;not&rdquo; walks from left to right and turns round every quantifier it passes. Inside, it goes on as in propositional logic: &ldquo;and&rdquo; and &ldquo;or&rdquo; change places, and a broken arrow is an &ldquo;and&rdquo;. &ldquo;Every bird flies&rdquo; is wrong if some bird doesn&rsquo;t:
        </p>
        <Fo block>{"~all x (Bird(x) -> Flies(x)) == some x (Bird(x) & ~Flies(x))"}</Fo>

        <h2>What a quantifier may cross</h2>
        <p>
          In a world with three things <M>a</M>, <M>b</M> and <M>c</M>, <Fo>{"all x P(x)"}</Fo> is just <Fo>{"P(a) & P(b) & P(c)"}</Fo>, and <Fo>{"some x P(x)"}</Fo> is <Fo>{"P(a) | P(b) | P(c)"}</Fo>. That tells you which signs they get along with:
        </p>
        <ul>
          {MOVES.map(([a, s, b, why]) => <li key={a}><Fo>{`${a} ${s} ${b}`}</Fo><br />{why}</li>)}
        </ul>
        <p>
          The first two go both ways. The last two only go from left to right. Somebody here plays the piano, and somebody here is six years old. That doesn&rsquo;t give you a six-year-old pianist.
        </p>
        <p>
          A part without the variable can be moved out of the way freely. Only the left side of an arrow is special, because an arrow hides a &ldquo;not&rdquo; there. So the quantifier turns round:
        </p>
        <Fo block>{"(some x Leak(x) -> Wet) == all x (Leak(x) -> Wet)"}</Fo>
        <p>&ldquo;If there&rsquo;s a leak somewhere, it gets wet&rdquo; is the same as &ldquo;for each place: if it leaks there, it gets wet&rdquo;.</p>

        <h2>How far a variable reaches</h2>
        <p>
          A quantifier binds its variable in the unit right behind it, and no further. That&rsquo;s its <strong>scope</strong>. In <Fo>{"all x P(x) & Q(x)"}</Fo> the last <M>x</M> stands outside. It&rsquo;s <strong>free</strong>, like the <M>n</M> in &ldquo;<M>n</M> is even&rdquo;: the formula has no truth value until you say what <M>x</M> is.
        </p>
        <p>
          A bound variable is only a name, and you may change it: <Fo>{"all x P(x)"}</Fo> and <Fo>{"all y P(y)"}</Fo> are the same. Just don&rsquo;t take a name that already occurs inside. <Fo>{"all x some y L(x, y)"}</Fo> may become <Fo>{"all z some y L(z, y)"}</Fo>, but not <Fo>{"all y some y L(y, y)"}</Fo>.
        </p>

        <h2>Back to resolution</h2>
        <p>Resolution works for clauses, and clauses have no quantifiers. Three steps get rid of them, once every &ldquo;not&rdquo; has walked in:</p>
        <ul>
          <li>
            <strong>Give the &ldquo;somes&rdquo; a name.</strong> <Fo>{"some x Thief(x)"}</Fo> becomes <Fo>{"Thief(c)"}</Fo>, with a new constant <M>c</M> that&rsquo;s used nowhere else. It&rsquo;s called a <strong>Skolem constant</strong>. If the &ldquo;some&rdquo; stands behind an &ldquo;all&rdquo;, its choice may depend on that variable, so you need a function: <Fo>{"all x some y Mother(y, x)"}</Fo> becomes <Fo>{"all x Mother(m(x), x)"}</Fo>.
          </li>
          <li><strong>Drop the &ldquo;alls&rdquo;.</strong> What&rsquo;s left is meant for every value of its variables. Give each clause its own variable names.</li>
          <li>
            <strong>Unify.</strong> <Fo>{"~Dog(x) | Barks(x)"}</Fo> and <Fo>{"Dog(rex)"}</Fo> don&rsquo;t match yet. Put Rex in for <M>x</M>, and they do. You get <Fo>{"Barks(rex)"}</Fo>.
          </li>
        </ul>
        <p>To unify two expressions, go through them from left to right and compare:</p>
        <ul>
          <li>If both are the same, go on.</li>
          <li>If one is a variable, put the other one in for it, <em>everywhere</em>, also in what you&rsquo;ve found so far.</li>
          <li>If the variable occurs inside the other one, stop. <M>x</M> can&rsquo;t be <Fo>{"m(x)"}</Fo>.</li>
          <li>If they&rsquo;re two different constants, functions or predicates, stop. Nothing makes Ana into Ben.</li>
        </ul>

        <Callout color={ORCHID} title="A Skolem constant has to be new">
          <p style={{ marginBottom: 0 }}>
            &ldquo;Somebody stole the ring. Call the thief <M>c</M>.&rdquo; That&rsquo;s harmless, as long as <M>c</M> is a fresh name. If you call the thief Ana, you&rsquo;ve accused somebody. And two different &ldquo;somes&rdquo; need two different names, because the thief and the witness may not be the same person.
          </p>
        </Callout>

        <p>
          Two programs. The first goes through all 16 grids for two people, and counts how often each order of the quantifiers is true. The second makes two sentences equal by filling in their variables.
        </p>
        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeUnify} />
        <CodeOutput>{outUnify}</CodeOutput>
        <p>
          9 grids have a mark in every row, and only 7 have a full column. Those 7 are among the 9, so one order implies the other and not the other way round. In the second part, a variable starts with a question mark, and <code>{"(\"boss\", \"?x\")"}</code> stands for boss(x). The last pair fails because <M>{r`y`}</M> would have to be its own boss.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={ORCHID}
          verify="1, 1, 0, 0"
          title="Play it as a game"
          technique="the opponent chooses at all, you choose at some"
          given={<>
            The things are the numbers 1, 2, 3 and 4, and <Fo>{"D(x, y)"}</Fo> means that <M>x</M> divides <M>y</M> without remainder. True (1) or false (0)? <Fo>{"all x some y D(x, y)"}</Fo>, <Fo>{"some x all y D(x, y)"}</Fo>, <Fo>{"some y all x D(x, y)"}</Fo>, <Fo>{"all x some y (D(x, y) & x != y)"}</Fo>.
          </>}
          read={<>Four sentences about the same relation. They differ in order, in the side, and in one extra condition.</>}
          plan={<>For each, find a choice that always wins, for you or for the opponent.</>}
          steps={[
            { do: <><strong><Fo>{"all x some y D(x, y)"}</Fo></strong> Whatever number somebody gives you, you have to find one that it divides. Take the same number: every number divides itself.</>, why: <>True: 1</> },
            { do: <><strong><Fo>{"some x all y D(x, y)"}</Fo></strong> You need one number that divides all four. Take 1.</>, why: <>True: 1</> },
            { do: <><strong><Fo>{"some y all x D(x, y)"}</Fo></strong> You need one number that all four divide. 4 is no good, because 3 doesn’t divide it. 1, 2 and 3 are no good either, because 4 doesn’t divide them. (12 would work, but it isn’t in this world.)</>, why: <>False: 0</> },
            { do: <><strong><Fo>{"all x some y (D(x, y) & x != y)"}</Fo></strong> Now the number you find has to be a different one. For 3 the next multiple is 6, and that isn’t in this world.</>, why: <>False: 0</> },
          ]}
          answer={<>1, 1, 0 and 0.</>}
          check={<>Draw the grid: the row of 1 is full, every row has its diagonal mark, no column is full, and the row of 3 has nothing but its diagonal mark.</>}
          trap={<>Using numbers from outside. &ldquo;All&rdquo; and &ldquo;some&rdquo; only speak about the things in this world, and with 12 in it, the third would be a different question.</>}
        />

        <Worked
          n={2}
          accent={ORCHID}
          verify="2"
          title="Negate a long sentence"
          technique="walk the not through, one step at a time"
          given={<>
            &ldquo;Every student has read a book that no teacher has read.&rdquo; Write the opposite, without a &ldquo;not&rdquo; in front of a quantifier. Ana, Ben and Cem are the students, Dia is the only teacher, and the table says who has read which book. How many students show that the sentence is false?
            <RowTable cols="who book" rows="Ana 1 | Ana 2 | Ben 1 | Cem 3 | Cem 4 | Dia 1 | Dia 3 | Dia 4" accent={ORCHID} />
          </>}
          read={<>All, then some, then none. Three quantifiers to turn round.</>}
          plan={<>Write the formula, then move the &ldquo;not&rdquo; inwards.</>}
          parts={[
            {
              title: <>The opposite</>,
              steps: [
                { do: <>Write the sentence as a formula. For every student there’s a book they’ve read, and which no teacher has read.</>, math: r`\forall x\,(\text{Student}(x) \to \exists y\,(\text{Read}(x, y) \land \forall z\,(\text{Teacher}(z) \to \neg\text{Read}(z, y))))` },
                { do: <>Put a “not” in front, and push it in. “All” becomes “some”, and the arrow becomes “and”.</>, math: r`\exists x\,(\text{Student}(x) \land \neg\exists y\,(\dots))` },
                { do: <>Push it on. “Some” becomes “all”, and what’s inside turns round as well.</>, math: r`\exists x\,(\text{Student}(x) \land \forall y\,(\text{Read}(x, y) \to \exists z\,(\text{Teacher}(z) \land \text{Read}(z, y))))` },
              ],
              so: <>In words: there’s a student whose books have all been read by a teacher too.</>,
            },
            {
              title: <>Which students show it?</>,
              steps: [
                { do: <>Dia has read the books 1, 3 and 4. Go through the students.</> },
                { do: <>Ana has read 1 and 2. Nobody but Ana has read 2, so Ana isn’t one.</> },
                { do: <>Ben has read only 1. Dia has read it too. Ben is one.</> },
                { do: <>Cem has read 3 and 4. Dia has read both. Cem is one.</> },
              ],
              so: <>2 students: Ben and Cem</>,
            },
          ]}
          answer={<>2 students, Ben and Cem.</>}
          check={<>Ask Ana, Ben and Cem the original question: &ldquo;do you have a book that Dia hasn&rsquo;t read?&rdquo; Yes, no, no.</>}
          trap={<>Answering &ldquo;no student has read such a book&rdquo;. The opposite of &ldquo;every&rdquo; is &ldquo;not every&rdquo;, and Ana has one.</>}
        />

        <Worked
          n={3}
          accent={ORCHID}
          verify="9, 7, 2"
          title="How much more does the stronger one say?"
          technique="count rows, and count columns through their opposite"
          given={<>Two people, so a grid with 2 rows and 2 columns, and 16 ways to fill it. For how many is <Fo>{"all x some y L(x, y)"}</Fo> true? For how many <Fo>{"some y all x L(x, y)"}</Fo>? And how many grids tell the two apart?</>}
          read={<>A mark in every row, and a full column.</>}
          plan={<>The rows don&rsquo;t influence each other, so multiply. For &ldquo;some column is full&rdquo;, count the grids in which none is.</>}
          parts={[
            {
              title: <>A mark in every row</>,
              steps: [
                { do: <>Take one row. It has two cells, so there are 4 ways to fill it. One of them has no mark, and 3 have at least one.</> },
                { do: <>The two rows don’t affect each other. So multiply.</>, math: r`3 \cdot 3 = 9` },
              ],
              so: <>9</>,
            },
            {
              title: <>A full column</>,
              steps: [
                { do: <>Count the opposite: no column is full. Then each column has a gap. Of its 4 fillings, 3 have one.</>, math: r`3 \cdot 3 = 9` },
                { do: <>Take that away from all 16 grids.</>, math: r`16 - 9 = 7` },
              ],
              so: <>7</>,
            },
            {
              title: <>Grids that tell them apart</>,
              steps: [
                { do: <>A full column puts a mark in every row. So the 7 are among the 9.</>, math: r`9 - 7 = 2` },
              ],
              so: <>2</>,
            },
          ]}
          answer={<>9, 7 and 2.</>}
          check={<>The two grids are the diagonals: each likes only themselves, or each likes only the other one. Every row has a mark, and no column is full.</>}
          trap={<>Counting full columns as <M>{r`4 + 4 = 8`}</M>. The grid with both columns full would be counted twice.</>}
        />

        <Worked
          n={4}
          accent={ORCHID}
          verify="4, 3"
          title="A proof by resolution, with variables"
          technique="name the some, add the opposite, unify"
          given={<>&ldquo;All dogs bark. There&rsquo;s an old dog. So something old barks.&rdquo; Prove it by resolution. How many clauses do you start with, and how many resolution steps do you need?</>}
          read={<>Two sentences that we know, and one to be proved.</>}
          plan={<>Turn each into clauses, with a Skolem constant for the old dog. Add the opposite of the goal, and look for the empty clause.</>}
          steps={[
            { do: <>Turn both sentences into clauses. “All dogs bark” is <Fo>{"all x (Dog(x) -> Barks(x))"}</Fo>. An arrow is “not the left side, or the right side”.</>, math: r`\text{(1)}\quad \neg\text{Dog}(x) \lor \text{Barks}(x)` },
            { do: <>“There’s an old dog” is <Fo>{"some x (Dog(x) & Old(x))"}</Fo>. Give that dog a new name, <M>{r`c`}</M>. Then two things are true of it.</>, math: r`\begin{aligned}\text{(2)}&\quad \text{Dog}(c)\\ \text{(3)}&\quad \text{Old}(c)\end{aligned}` },
            { do: <>The goal, “something old barks”, is <Fo>{"some x (Old(x) & Barks(x))"}</Fo>. Take the opposite: everything is either not old, or doesn’t bark.</>, math: r`\text{(4)}\quad \neg\text{Old}(z) \lor \neg\text{Barks}(z)`, why: <>4 clauses</> },
            { do: <><strong>Step 1.</strong> Put <M>{r`c`}</M> for <M>{r`x`}</M> in (1). Then Dog(c) and its opposite cancel, with (2).</>, math: r`\text{(5)}\quad \text{Barks}(c)` },
            { do: <><strong>Step 2.</strong> Put <M>{r`c`}</M> for <M>{r`z`}</M> in (4). Then Barks(c) cancels, with (5).</>, math: r`\text{(6)}\quad \neg\text{Old}(c)` },
            { do: <><strong>Step 3.</strong> (6) and (3) cancel, and nothing is left.</>, math: r`\square`, why: <>The opposite of the goal is impossible. So the goal follows, after 3 steps.</> },
          ]}
          answer={<>4 clauses and 3 steps.</>}
          check={<>Each step uses up one more clause. With four of them, all needed, you can&rsquo;t do it in fewer than three.</>}
          trap={<>Negating the goal after giving it a name. Then you&rsquo;d get a clause about a new <M>d</M>, and nothing would match. First the &ldquo;not&rdquo;, then the names.</>}
        />

        <Proof title="why one order follows from the other, and not the other way round" color={ORCHID}>
          <p>
            <strong>From &ldquo;some, all&rdquo; to &ldquo;all, some&rdquo;.</strong> Let <Fo>{"some y all x L(x, y)"}</Fo> be true in some world. Then there&rsquo;s a thing <M>c</M> such that <Fo>{"L(x, c)"}</Fo> is true for every <M>x</M>. We want <Fo>{"all x some y L(x, y)"}</Fo>. So take any thing <M>a</M>. We need a <M>y</M> with <Fo>{"L(a, y)"}</Fo>, and <M>c</M> is one. As <M>a</M> could be anything, that proves it.
          </p>
          <p>
            <strong>Not back.</strong> One world is enough to show that. Take two things, and let <Fo>{"L(x, y)"}</Fo> mean <Fo>{"x = y"}</Fo>. For every <M>x</M> there&rsquo;s a <M>y</M>, namely <M>x</M> itself. But no <M>y</M> is equal to both.
          </p>
          <p>
            <strong>Why the &ldquo;not&rdquo; turns a quantifier round.</strong> <Fo>{"~all x P(x)"}</Fo> is true exactly if not every thing has <M>P</M>. That&rsquo;s the case exactly if there&rsquo;s a thing <M>a</M> that doesn&rsquo;t have it, and that&rsquo;s what <Fo>{"some x ~P(x)"}</Fo> says. For the second rule, use the first one on <Fo>{"~P(x)"}</Fo> in the place of <Fo>{"P(x)"}</Fo>: <Fo>{"~all x ~P(x)"}</Fo> is <Fo>{"some x P(x)"}</Fo>. Put a &ldquo;not&rdquo; in front of both sides, and you have <Fo>{"all x ~P(x) == ~some x P(x)"}</Fo>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Seeing a formula as a picture or a game. Whose choice is it, and what does the one who chooses already know? Then look for the choice that makes everything easy.</p>
        <Practice accent={ORCHID} problems={QUANTIFIER_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning/predicate-logic", label: "From sentences to predicate logic" }}
          next={{ href: "/learn/search-and-reasoning/bayesian-networks", label: "Bayesian networks" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: the exact meaning of a <Link href="/learn/math-foundations/limits" style={link}>limit</Link> is an &ldquo;all, some&rdquo; sentence. However close somebody wants you to come, there&rsquo;s a distance from which on you&rsquo;re close enough.
        </p>
      </div>
    </article>
  );
}

const codeUnify = `from itertools import product

# does a love a? does a love b? does b love a? does b love b?
every_row = 0
full_column = 0
both = 0
for aa, ab, ba, bb in product([False, True], repeat=4):
    row = (aa or ab) and (ba or bb)           # all x, some y: everybody loves somebody
    column = (aa and ba) or (ab and bb)       # some y, all x: one is loved by all
    every_row = every_row + row
    full_column = full_column + column
    both = both + (row and column)
print("grids with a mark in every row:", every_row)
print("grids with a full column:      ", full_column)
print("grids with both:               ", both)

def is_variable(t):
    return isinstance(t, str) and t.startswith("?")

def fill_in(t, found):
    "replace every variable by what we've found for it"
    if isinstance(t, tuple):
        return tuple(fill_in(part, found) for part in t)
    if t in found:
        return fill_in(found[t], found)
    return t

def appears_in(variable, t):
    if isinstance(t, tuple):
        return any(appears_in(variable, part) for part in t)
    return variable == t

def unify(a, b, found):
    "what must the variables be, so that a and b are equal? None if nothing works"
    a = fill_in(a, found)
    b = fill_in(b, found)
    if a == b:
        return found
    if is_variable(b) and not is_variable(a):
        a, b = b, a                               # put the variable first
    if is_variable(a):
        if appears_in(a, b):
            return None                           # x can't be boss(x)
        return {**found, a: b}                    # write down what it stands for
    if isinstance(a, tuple) and isinstance(b, tuple) and len(a) == len(b):
        for part_a, part_b in zip(a, b):          # go through both, place by place
            found = unify(part_a, part_b, found)
            if found is None:
                return None
        return found
    return None                                   # two different names

def write(t):
    if isinstance(t, str):
        return t
    return t[0] + "(" + ", ".join(write(part) for part in t[1:]) + ")"

def try_it(a, b):
    found = unify(a, b, {})
    result = "no way" if found is None else write(fill_in(a, found))
    print(write(a), "and", write(b), "->", result)

try_it(("Gives", "?x", "pen", "?y"), ("Gives", "eva", "?z", ("boss", "?x")))
try_it(("Helps", "?x", "tom"), ("Helps", "?y", "?y"))
try_it(("Helps", "eva", "?x"), ("Helps", "tom", "?y"))
try_it(("Helps", "?x", "?x"), ("Helps", "?y", ("boss", "?y")))`;

const outUnify = `grids with a mark in every row: 9
grids with a full column:       7
grids with both:                7
Gives(?x, pen, ?y) and Gives(eva, ?z, boss(?x)) -> Gives(eva, pen, boss(eva))
Helps(?x, tom) and Helps(?y, ?y) -> Helps(tom, tom)
Helps(eva, ?x) and Helps(tom, ?y) -> no way
Helps(?x, ?x) and Helps(?y, boss(?y)) -> no way`;
