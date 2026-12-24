import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { EventsLab } from "@/components/labs/EventsLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { EVENT_PROBLEMS } from "@/content/math/events";

export const metadata = {
  title: "Events and conditional probability — Manifold",
  description:
    "What a probability is, the three rules it obeys, and what changes when you learn something. Conditioning shrinks the world, independence means nothing changed, and mutually exclusive is nearly the opposite of independent. A two-dice lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function EventsPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Probability", color: LIME }, { label: "Beginner", color: LIME }]}
        time="about 45 minutes, and the practice is most of it"
        title={<>Events and conditional probability</>}
        intro={<>A friend rolls two dice behind a screen and says &ldquo;the first one is a 6&rdquo;. You can&rsquo;t see the
          total, but you&rsquo;ve just learned something about it. This page is about how much.</>}
      />

      <div className="lesson">
        <h2>An event is a set of outcomes</h2>
        <p>
          Start by listing everything that could happen. For two dice that&rsquo;s 36 pairs, from (1, 1) to (6, 6). This list is
          the <strong>sample space</strong>. An <strong>event</strong> is any part of it. &ldquo;The total is 10 or more&rdquo; is
          the six pairs (4, 6), (5, 5), (5, 6), (6, 4), (6, 5) and (6, 6).
        </p>
        <p>
          A <strong>probability</strong> gives each event a number, and it has to obey three rules, called the{" "}
          <strong>axioms</strong>: no probability is negative, the whole sample space has probability 1, and events that
          can&rsquo;t happen together add up. Everything else on this page follows from those three.
        </p>
        <MathBlock>{r`P(A^c) = 1 - P(A) \qquad\quad P(A \cup B) = P(A) + P(B) - P(A \cap B)`}</MathBlock>
        <p>
          <M>{r`A^c`}</M> is &ldquo;<M>A</M> didn&rsquo;t happen&rdquo;, <M>{r`A \cup B`}</M> is &ldquo;at least one of them
          did&rdquo; and <M>{r`A \cap B`}</M> is &ldquo;both did&rdquo;. The second formula is the{" "}
          <Link href="/learn/math-foundations/shares-and-overlaps" style={link}>overlap rule</Link> from the last page, with
          probabilities instead of counts.
        </p>

        <h2>Learning something shrinks the world</h2>
        <p>
          Before your friend speaks, a total of 10 or more has probability 6/36. Now they say the first die is a 6. Thirty of the
          36 pairs are gone. Six are left, and three of those reach 10. So the chance is now 3/6.
        </p>
        <p>
          That&rsquo;s all a <strong>conditional probability</strong> is. <M>{r`P(A \mid B)`}</M>, read &ldquo;<M>A</M> given{" "}
          <M>B</M>&rdquo;, throws away every outcome outside <M>B</M> and asks what share of the rest is in <M>A</M>:
        </p>
        <MathBlock>{r`P(A \mid B) = \frac{P(A \cap B)}{P(B)}`}</MathBlock>

        <PredictPrompt
          accent={LIME}
          prompt={<>Now <M>A</M> is &ldquo;the total is 7&rdquo; and <M>B</M> is still &ldquo;the first die is a 6&rdquo;. Does
            learning <M>B</M> change the chance of <M>A</M>?</>}
          options={["Yes, 7 becomes less likely", "Yes, 7 becomes more likely", "No change at all"]}
          nudge="Locked in. Set A to “total is 7” in the lab and press “B happened”."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Press &ldquo;B happened&rdquo; and watch the rest of the world fade. Then look for a pair that&rsquo;s
            independent, and a pair that can never happen together.</>}
          insight={<>A total of 7 has probability 1/6 before and after: whatever the first die shows, exactly one value of the
            second completes a 7. No other total does this. &ldquo;Total is 7&rdquo; and &ldquo;a double&rdquo; can never happen
            together, and the verdict calls them dependent, not independent.</>}
        >
          <EventsLab />
        </LabFrame>

        <h2>Reading the formula the other way</h2>
        <p>Multiply both sides by <M>{r`P(B)`}</M> and you get the rule you&rsquo;ll use most:</p>
        <MathBlock>{r`P(A \cap B) = P(B)\,P(A \mid B)`}</MathBlock>
        <p>
          Both happen if <M>B</M> happens, and then <M>A</M> happens in the world where <M>B</M> did. Two hearts in a row from a
          pack of cards: <M>{r`\frac{13}{52} \times \frac{12}{51}`}</M>. It chains as far as you like: three hearts puts{" "}
          <M>{r`\frac{11}{50}`}</M> on the end.
        </p>
        <p>
          It also lets you <strong>split on something you don&rsquo;t know</strong>. You&rsquo;re late on 40% of rainy days and 10%
          of dry ones, and 30% of days are rainy. Every day is one or the other, so
        </p>
        <MathBlock>{r`P(\text{late}) = 0.3 \times 0.4 + 0.7 \times 0.1 = 0.19.`}</MathBlock>
        <p>When a question feels tangled, find the one fact that would untangle it, and split on that. The fourth worked example
          does.</p>

        <h2>Independent means nothing changed</h2>
        <p>
          Two events are <strong>independent</strong> when learning one leaves the other alone:{" "}
          <M>{r`P(A \mid B) = P(A)`}</M>. Put that into the product rule and you get the test to use in practice:
        </p>
        <MathBlock>{r`A, B \text{ independent} \iff P(A \cap B) = P(A)\,P(B)`}</MathBlock>
        <p>
          If they&rsquo;re independent, so are their opposites. That&rsquo;s what makes <strong>at least one</strong> questions
          easy. Five servers each fail with probability 0.02. Don&rsquo;t add up the ways for some to fail. Take the chance that
          all five hold, and subtract: <M>{r`1 - 0.98^5 = 0.096`}</M>.
        </p>

        <Callout color={LIME} title="Independent and mutually exclusive are near opposites">
          <p>
            <strong>Mutually exclusive</strong> means they can&rsquo;t both happen: <M>{r`P(A \cap B) = 0`}</M>.{" "}
            <strong>Independent</strong> means one tells you nothing about the other: <M>{r`P(A \cap B) = P(A)P(B)`}</M>.
          </p>
          <p style={{ marginBottom: 0 }}>
            If both events are possible, they can&rsquo;t be both of these at once. Being told that <M>A</M> happened tells you{" "}
            <M>B</M> didn&rsquo;t, and that&rsquo;s a lot of information. Add for exclusive events, multiply for independent
            ones.
          </p>
        </Callout>

        <h2>Check it by listing</h2>
        <p>For two dice you never need to trust a formula. The computer can go through all 36.</p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeEvents} />
        <CodeOutput>{outEvents}</CodeOutput>
        <p>
          The second total is independent of the first die and the first isn&rsquo;t. The last line is a caution. &ldquo;First is
          even&rdquo;, &ldquo;second is even&rdquo; and &ldquo;total is even&rdquo; are independent in every pair (<strong>pairwise
          independent</strong>), but not all together: any two of them settle the third. For three or more events, check the whole product, not only the pairs.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="1/6, 1/2, 1/2"
          title="A clue about two dice"
          technique="count cells; conditioning changes the bottom of the fraction"
          given={<>Two fair dice are rolled. <M>A</M> is &ldquo;the total is 10 or more&rdquo; and <M>B</M> is &ldquo;the first die
            is 6&rdquo;. Find <M>{r`P(A)`}</M>, <M>{r`P(A \mid B)`}</M> and <M>{r`P(B \mid A)`}</M>.</>}
          read={<>The last two use the same overlap, divided by different things.</>}
          plan={<>List <M>A</M>, mark the outcomes that are also in <M>B</M>, and read off the three fractions.</>}
          steps={[
            { math: r`A = \{46, 55, 56, 64, 65, 66\}, \quad P(A) = \tfrac{6}{36} = \tfrac16`, why: <>Written as first die, second die.</> },
            { math: r`A \cap B = \{64, 65, 66\}, \quad P(A \mid B) = \tfrac{3}{6} = \tfrac12`, why: <><M>B</M> has six outcomes, and three of them are in <M>A</M>.</> },
            { math: r`P(B \mid A) = \tfrac36 = \tfrac12`, why: <>Now <M>A</M> is the world. It also has six outcomes.</> },
          ]}
          answer={<><M>{r`\frac16`}</M>, <M>{r`\frac12`}</M> and <M>{r`\frac12`}</M>.</>}
          check={<>Given a 6 first, you need 4, 5 or 6 second. That&rsquo;s half the faces.</>}
          trap={<>Thinking that <M>{r`P(A \mid B)`}</M> and <M>{r`P(B \mid A)`}</M> are always equal. They match here only because{" "}
            <M>A</M> and <M>B</M> happen to be the same size. The <Link href="/learn/math-foundations/bayes" style={link}>next
            page</Link> is about what to do when they aren&rsquo;t.</>}
        />

        <Worked
          n={2}
          verify="0.0961, 35"
          title="At least one failure"
          technique="turn 'at least one' into 1 minus 'none'"
          given={<>Each of five servers fails today with probability 0.02, independently. What is the chance that at least one fails
            (to four places)? How many servers would you need before that chance passes one half?</>}
          read={<>&ldquo;At least one of many&rdquo; is the opposite of &ldquo;none at all&rdquo;.</>}
          plan={<>&ldquo;None&rdquo; is a single product. For the second part, find when that product drops below a half.</>}
          steps={[
            { math: r`P(\text{none fail}) = 0.98^5 = 0.9039`, why: <>Independent, so multiply.</> },
            { math: r`P(\text{at least one}) = 1 - 0.9039 = 0.0961`, why: <>The opposite.</> },
            { math: r`0.98^n < 0.5 \;\Rightarrow\; n > \frac{\ln 0.5}{\ln 0.98} = 34.3`, why: <>Dividing by <M>{r`\ln 0.98`}</M>, which is negative, flips the sign. The first whole number is 35.</> },
          ]}
          answer={<>0.0961, and 35 servers.</>}
          check={<><M>{r`0.98^{34} = 0.503`}</M> and <M>{r`0.98^{35} = 0.493`}</M>, so 35 is the first to pass.</>}
          trap={<>Adding: <M>{r`5 \times 0.02 = 0.1`}</M>. Close here, because the numbers are small. For 60 servers it would say
            1.2.</>}
        />

        <Worked
          n={3}
          verify="0.2, 0.5, 0.3"
          title="Are they independent?"
          technique="find the overlap from the union, then compare it with the product"
          given={<><M>{r`P(A) = 0.5`}</M>, <M>{r`P(B) = 0.4`}</M> and <M>{r`P(A \cup B) = 0.7`}</M>. Find{" "}
            <M>{r`P(A \cap B)`}</M>, <M>{r`P(A \mid B)`}</M> and the chance that neither happens. Are they independent?</>}
          read={<>Independence isn&rsquo;t given. It has to be tested, and the test needs the overlap.</>}
          plan={<>Rearrange the union rule for the overlap. The rest follows.</>}
          steps={[
            { math: r`P(A \cap B) = 0.5 + 0.4 - 0.7 = 0.2`, why: <>The union rule, turned round.</> },
            { math: r`P(A \mid B) = \frac{0.2}{0.4} = 0.5`, why: <>The same as <M>{r`P(A)`}</M>, so learning <M>B</M> changed nothing: independent.</> },
            { math: r`P(\text{neither}) = 1 - 0.7 = 0.3`, why: <>The opposite of the union.</> },
          ]}
          answer={<>0.2, 0.5 and 0.3. They&rsquo;re independent.</>}
          check={<><M>{r`P(A)P(B) = 0.5 \times 0.4 = 0.2`}</M> matches the overlap, and{" "}
            <M>{r`P(A^c)P(B^c) = 0.5 \times 0.6 = 0.3`}</M> matches &ldquo;neither&rdquo;.</>}
          trap={<>Multiplying at the start. You may write <M>{r`P(A \cap B) = P(A)P(B)`}</M> only after you know they&rsquo;re
            independent.</>}
        />

        <Worked
          n={4}
          verify="0.896, 0.8192"
          title="Two ensembles that share a model"
          technique="when two things share a part, split on the shared part"
          given={<>You have five models, each right with probability 0.8, independently. Ensemble X takes a majority vote of models 1,
            2 and 3. Ensemble Y takes a majority vote of models 3, 4 and 5. What is the chance that X is right? That both are?</>}
          read={<>X and Y both contain model 3, so they aren&rsquo;t independent, and you can&rsquo;t multiply.</>}
          plan={<>Split on model 3. Once you know whether it&rsquo;s right, X depends only on 1 and 2, and Y only on 4 and 5.
            Those <em>are</em> independent, so inside each case you may multiply.</>}
          steps={[
            { math: r`P(X) = 0.8^3 + 3 \times 0.8^2 \times 0.2 = 0.512 + 0.384 = 0.896`, why: <>All three right, or exactly two.</> },
            { math: r`\text{3 right:}\quad 1 - 0.2^2 = 0.96 \text{ each, so } 0.96^2 = 0.9216`, why: <>Each side needs at least one of its other two.</> },
            { math: r`\text{3 wrong:}\quad 0.8^2 = 0.64 \text{ each, so } 0.64^2 = 0.4096`, why: <>Each side now needs both.</> },
            { math: r`0.8 \times 0.9216 + 0.2 \times 0.4096 = 0.8192`, why: <>Weigh the two cases by how often they happen.</> },
          ]}
          answer={<>X is right 89.6% of the time, and both are 81.92% of the time.</>}
          check={<>Splitting must give back the first answer: <M>{r`0.8 \times 0.96 + 0.2 \times 0.64 = 0.896`}</M>. It does.</>}
          trap={<>Writing <M>{r`0.896^2 = 0.8028`}</M>. Sharing a model makes the two agree more often than independent votes would,
            so the true value is higher.</>}
        />

        <Proof title="everything else from the three axioms" color={LIME}>
          <p>The axioms: <M>{r`P(A) \ge 0`}</M>, <M>{r`P(\Omega) = 1`}</M>, and disjoint events add.</p>
          <p>
            <strong>Opposites.</strong> <M>A</M> and <M>{r`A^c`}</M> are disjoint and make up <M>{r`\Omega`}</M>, so{" "}
            <M>{r`P(A) + P(A^c) = 1`}</M>. Put <M>{r`A = \Omega`}</M> to get <M>{r`P(\emptyset) = 0`}</M>.
          </p>
          <p>
            <strong>Bigger events are likelier.</strong> If <M>{r`A \subseteq B`}</M>, then <M>B</M> is <M>A</M> plus the part of{" "}
            <M>B</M> outside it, which are disjoint. The second part isn&rsquo;t negative, so <M>{r`P(B) \ge P(A)`}</M>. In
            particular no probability passes 1.
          </p>
          <p>
            <strong>Unions.</strong> Cut <M>{r`A \cup B`}</M> into <M>A</M> and <M>{r`B \cap A^c`}</M>. And <M>B</M> itself is{" "}
            <M>{r`B \cap A`}</M> and <M>{r`B \cap A^c`}</M>. So
          </p>
          <MathBlock>{r`P(A \cup B) = P(A) + P(B \cap A^c) = P(A) + P(B) - P(A \cap B).`}</MathBlock>
          <p>
            <strong>Independence of opposites.</strong> If <M>{r`P(A \cap B) = P(A)P(B)`}</M>, then
          </p>
          <MathBlock>{r`P(A \cap B^c) = P(A) - P(A)P(B) = P(A)\big(1 - P(B)\big) = P(A)P(B^c).`}</MathBlock>
          <p>Do the same to <M>A</M> and you get <M>{r`A^c`}</M> and <M>{r`B^c`}</M>.</p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Each of these can be ground out with a long product or an endless sum. Look for what stays the same instead: a game that
          restarts, places that are all alike, a world small enough to write down.
        </p>
        <Practice accent={LIME} problems={EVENT_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/shares-and-overlaps", label: <>← Shares, subsets and overlaps</> }}
          next={{ href: "/learn/math-foundations/bayes", label: <>Next up · Bayes&rsquo; rule: from effect to cause →</> }}
        />
      </div>
    </article>
  );
}

const codeEvents = `from fractions import Fraction
from itertools import product

world = list(product(range(1, 7), repeat=2))
def P(event, given=lambda a, b: True):
    kept = [w for w in world if given(*w)]
    return Fraction(sum(event(*w) for w in kept), len(kept))

first6 = lambda a, b: a == 6
for name, A in [("total is 10 or more", lambda a, b: a + b >= 10),
                ("total is 7         ", lambda a, b: a + b == 7)]:
    print(name, " before", P(A), "  given the first is 6:", P(A, given=first6))

e1, e2, e3 = (lambda a, b: a % 2 == 0), (lambda a, b: b % 2 == 0), (lambda a, b: (a + b) % 2 == 0)
print("all three even:", P(lambda a, b: e1(a, b) and e2(a, b) and e3(a, b)), " but the product is", P(e1) * P(e2) * P(e3))`;

const outEvents = `total is 10 or more  before 1/6   given the first is 6: 1/2
total is 7           before 1/6   given the first is 6: 1/6
all three even: 1/4  but the product is 1/8`;
