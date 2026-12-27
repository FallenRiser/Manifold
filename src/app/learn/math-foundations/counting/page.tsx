import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { ChoosingLab } from "@/components/labs/ChoosingLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { COUNTING_PROBLEMS } from "@/content/math/counting";

export const metadata = {
  title: "Counting: orders and choices — Manifold",
  description:
    "How many ways can it happen? Multiply when choices follow each other, divide when the order doesn't matter. Permutations, combinations, repeated letters and seating problems from the very beginning, with a lab that writes out every case, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function CountingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Probability", "Beginner"]}
        title={<>Counting: orders and choices</>}
        intro={<>A friend guesses your four-digit PIN on the first try. Should you be impressed, or worried? That depends on
          how many PINs there are, and you shouldn&rsquo;t have to list them to find out.</>}
      />

      <div className="lesson">
        <h2>Choices that follow each other multiply</h2>
        <p>
          You have 3 shirts and 2 pairs of trousers. For each shirt there are 2 ways to finish, so there are{" "}
          <M>{r`3 \times 2 = 6`}</M> outfits. That&rsquo;s the whole of the <strong>product rule</strong>: when a thing is
          built in steps, and the number of options at each step doesn&rsquo;t depend on what you picked before, multiply
          the numbers of options.
        </p>
        <p>
          A PIN is built in four steps with 10 options each: <M>{r`10 \times 10 \times 10 \times 10 = 10\,000`}</M>. A first-try
          guess is one in ten thousand.
        </p>
        <p>
          The other rule is for alternatives. If you&rsquo;ll wear <em>either</em> an outfit <em>or</em> one of 4 dresses, and
          nothing is both, the counts add: <M>{r`6 + 4 = 10`}</M>. <strong>And then</strong> multiplies. <strong>Or</strong>{" "}
          adds.
        </p>

        <h2>Lining things up</h2>
        <p>
          Now say each option can be used only once. Three of eight runners get gold, silver and bronze. Gold can go to 8
          people, silver to the 7 left, bronze to the 6 left: <M>{r`8 \times 7 \times 6 = 336`}</M>. The options shrink, but the{" "}
          <em>number</em> of them at each step is still fixed, so the product rule still applies.
        </p>
        <p>
          If you line up everything, you multiply all the way down to 1. That product has its own name,{" "}
          <strong>factorial</strong>: <M>{r`5! = 5 \times 4 \times 3 \times 2 \times 1 = 120`}</M>. And <M>{r`0! = 1`}</M>,
          because there&rsquo;s exactly one way to line up nothing.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>336 ways to give three of eight runners a medal. How many ways to pick three of them for a relay team?</>}
          options={["Also 336", "Half: 168", "A sixth: 56", "A third: 112"]}
          nudge="Locked in. The lab writes out every case. Turn order off and see what each group has in common."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Take 2 from 4 and count the tiles. Switch to &ldquo;order doesn&rsquo;t matter&rdquo; and watch them pair
            up. Now take 3. How many tiles share a group?</>}
          insight={<>With no repeats, every group is the same size: <M>{r`k!`}</M>, the number of ways to order the <M>k</M>{" "}
            things in it. That&rsquo;s why you can divide. Allow repeats and AA has only one ordering while AB has two, so the
            groups come out uneven and dividing breaks.</>}
        >
          <ChoosingLab />
        </LabFrame>

        <h2>When the order doesn&rsquo;t matter, divide</h2>
        <p>
          A relay team of Asha, Ben and Chen is the same team in any order. The 336 ordered lists contain each team{" "}
          <M>{r`3! = 6`}</M> times, once per order. So there are <M>{r`336 / 6 = 56`}</M> teams.
        </p>
        <MathBlock>{r`\underbrace{\frac{n!}{(n-k)!}}_{\text{order matters}} \qquad\qquad \underbrace{\binom nk = \frac{n!}{k!\,(n-k)!}}_{\text{order doesn't matter}}`}</MathBlock>
        <p>
          The second one is read &ldquo;<M>n</M> choose <M>k</M>&rdquo;. By hand, never write out the factorials. Multiply{" "}
          <M>k</M> numbers going down from <M>n</M>, and divide by <M>{r`k!`}</M>:{" "}
          <M>{r`\binom{10}{3} = \frac{10 \times 9 \times 8}{6} = 120`}</M>.
        </p>
        <p>
          The same division handles repeated letters. LEVEL has 5 letters, so <M>{r`5! = 120`}</M> orders, but swapping the two
          L&rsquo;s changes nothing and neither does swapping the E&rsquo;s. Each string was counted <M>{r`2! \times 2! = 4`}</M>{" "}
          times, which leaves 30.
        </p>

        <h2>Two questions decide the formula</h2>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 480 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}>
                <th style={cell}>Taking <M>k</M> from <M>n</M></th><th style={cell}>No repeats</th><th style={cell}>Repeats allowed</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                <td style={cell}><strong>Order matters</strong></td><td style={cell}><M>{r`n!/(n-k)!`}</M><br />medals</td><td style={cell}><M>{r`n^k`}</M><br />a PIN</td>
              </tr>
              <tr>
                <td style={cell}><strong>Order doesn&rsquo;t matter</strong></td><td style={cell}><M>{r`\binom nk`}</M><br />a team</td><td style={cell}><Link href="/learn/math-foundations/shares-and-overlaps" style={link}>next page</Link><br />a bag of sweets</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Ask them in this order: <em>if I swap two of the things I picked, is it a different outcome?</em> Then:{" "}
          <em>can the same thing be picked twice?</em> Most wrong answers come from skipping the first question.
        </p>

        <h2>Four moves worth knowing</h2>
        <ul>
          <li><strong>Glue.</strong> Things that must stay together become one thing. Arrange, then arrange inside the glue.</li>
          <li><strong>Gaps.</strong> Things that must stay apart go in last. Lay the others down, then choose gaps between them.</li>
          <li><strong>The opposite.</strong> &ldquo;At least one&rdquo; is many cases, and its opposite is one. Count everything and
            subtract.</li>
          <li><strong>Hold one still.</strong> At a round table, moving everyone along one seat changes nothing, so each seating
            gets counted <M>n</M> times in a line. Fix one person and arrange the rest: <M>{r`(n-1)!`}</M>. For beads on a
            bracelet you can also turn it over, so halve that.</li>
        </ul>

        <h2>From counting to probability</h2>
        <p>
          When every outcome is equally likely, a probability is two counts:
        </p>
        <MathBlock>{r`P = \frac{\text{outcomes you want}}{\text{all outcomes}}`}</MathBlock>
        <p>
          Use the same kind of counting on both lines. If the bottom counts ordered lists, so must the top. The cell checks
          the formulas against a computer that simply lists everything.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeCount} />
        <CodeOutput>{outCount}</CodeOutput>
        <p>
          Every formula agrees with the list. A flush comes once in about 505 hands.
        </p>

        <Callout color={LIME} title="Why this runs through machine learning">
          <p style={{ marginBottom: 0 }}>
            A grid search over 4 settings of 5 values each is <M>{r`5^4 = 625`}</M> fits, and adding one more setting makes it
            3,125. Trying every subset of 30 features is <M>{r`2^{30}`}</M>, over a billion models, which is why{" "}
            <Link href="/learn/regularized-regression/lasso-for-feature-selection" style={link}>the lasso</Link> exists. The
            binomial distribution, later in this chapter, is a <M>{r`\binom nk`}</M> with probabilities attached.
          </p>
        </Callout>

        <h2>Four worked examples</h2>
        <p>Try each one on paper before you open it.</p>

        <Worked
          n={1}
          verify="10000, 5040, 4960"
          title="PINs with and without repeats"
          technique="product rule, then count the opposite"
          given={<>How many four-digit PINs are there? How many have all different digits? How many have at least one digit
            repeated?</>}
          read={<>Order matters (1234 isn&rsquo;t 4321). The first question allows repeats and the second doesn&rsquo;t.</>}
          plan={<>Build the PIN digit by digit. For &ldquo;at least one repeat&rdquo;, don&rsquo;t chase the cases (one pair,
            two pairs, three alike, four alike). Its opposite is the second answer.</>}
          parts={[
            {
              title: <>How many PINs are there?</>,
              steps: [
                { do: <>Build the PIN one digit at a time. Each of the four digits can be any of 0 to 9.</>, math: r`10 \times 10 \times 10 \times 10 = 10\,000` },
              ],
              so: <>10,000 PINs.</>,
            },
            {
              title: <>How many have four different digits?</>,
              steps: [
                { do: <>The first digit can be anything, so there are 10 options.</> },
                { do: <>The second must differ from the first. That leaves 9.</> },
                { do: <>The third must differ from two digits, which leaves 8. For the fourth, 7 are left.</> },
                { do: <>Multiply the four numbers of options.</>, math: r`10 \times 9 \times 8 \times 7 = 5040` },
              ],
              so: <>5,040 PINs.</>,
            },
            {
              title: <>How many have at least one digit repeated?</>,
              steps: [
                { do: <>Every PIN either has four different digits, or it repeats at least one. So take the second answer away from the first.</>, math: r`10\,000 - 5040 = 4960` },
              ],
              so: <>4,960 PINs.</>,
            },
          ]}
          answer={<>10,000 in all, 5,040 with different digits, 4,960 with a repeat.</>}
          check={<>Count the repeats directly: 4,320 with one pair, 270 with two pairs, 360 with three alike and 10 with four
            alike. They add to 4,960.</>}
          trap={<>Using <M>{r`\binom{10}{4} = 210`}</M> for the second part. That treats 1234 and 4321 as the same PIN.</>}
        />

        <Worked
          n={2}
          verify="56, 50"
          title="Two people who refuse to work together"
          technique="count everything, take away what isn't allowed"
          given={<>A team of 3 is chosen from 8 people. How many teams are there? How many don&rsquo;t have both Dev and Esha?</>}
          read={<>A team is a set, so order doesn&rsquo;t matter. The condition bans having <em>both</em>. One of them alone is
            fine.</>}
          plan={<>Count the banned teams, which are easy to describe: Dev, Esha and one more. <em>The alternative</em> is to add
            the teams with neither and the teams with exactly one, which takes three sums instead of one.</>}
          parts={[
            {
              title: <>All teams</>,
              steps: [
                { do: <>A team is a set, so the order doesn’t matter: choose 3 of 8.</>, math: r`\binom83 = \frac{8 \times 7 \times 6}{3 \times 2 \times 1} = \frac{336}{6} = 56` },
              ],
              so: <>56 teams.</>,
            },
            {
              title: <>Teams without both Dev and Esha</>,
              steps: [
                { do: <>Count the teams that aren’t allowed. Dev and Esha are both in, so two places are taken.</> },
                { do: <>The third place goes to any of the other 6 people.</>, math: r`1 \times 6 = 6` },
                { do: <>Take these away from all teams.</>, math: r`56 - 6 = 50` },
              ],
              so: <>50 teams are allowed.</>,
            },
          ]}
          answer={<>56 teams, of which 50 are allowed.</>}
          check={<>The long way: neither <M>{r`\binom63 = 20`}</M>, Dev only <M>{r`\binom62 = 15`}</M>, Esha only 15. The sum is 50.</>}
          trap={<>Counting only teams with neither of them, 20. &ldquo;Not both&rdquo; still allows one.</>}
        />

        <Worked
          n={3}
          verify="50400, 3360"
          title="Rearranging STATISTICS"
          technique="divide out the repeated letters; glue what must stay together"
          given={<>How many strings can you make from all ten letters of STATISTICS? In how many are the three S&rsquo;s all
            together?</>}
          read={<>S appears 3 times, T 3 times, I twice, A and C once each. That&rsquo;s ten letters.</>}
          plan={<>Pretend all ten are different, then divide by the swaps nobody can see. For the second part, glue SSS into one
            block and start again with eight things.</>}
          parts={[
            {
              title: <>All strings from the ten letters</>,
              steps: [
                { do: <>Count the letters: S three times, T three times, I twice, A once and C once. That’s 10.</> },
                { do: <>Pretend for a moment that all ten are different. Then there are <M>{r`10!`}</M> orders.</>, math: r`10! = 3\,628\,800` },
                { do: <>But swapping the three S’s among themselves changes nothing you can see. So every string was counted <M>{r`3!`}</M> times for the S’s, <M>{r`3!`}</M> times for the T’s and <M>{r`2!`}</M> times for the I’s.</>, math: r`3! \times 3! \times 2! = 6 \times 6 \times 2 = 72` },
                { do: <>Divide.</>, math: r`\frac{3\,628\,800}{72} = 50\,400` },
              ],
              so: <>50,400 strings.</>,
            },
            {
              title: <>The three S’s together</>,
              steps: [
                { do: <>Glue the three S’s into one block. Now there are 8 things to line up: the block, T, T, T, I, I, A and C.</> },
                { do: <>Line up 8 things, and divide by the swaps you can’t see: <M>{r`3!`}</M> for the T’s and <M>{r`2!`}</M> for the I’s.</>, math: r`\frac{8!}{3! \times 2!} = \frac{40\,320}{12} = 3360`, why: <>Inside the block nothing can be rearranged, because the S’s are all alike.</> },
              ],
              so: <>3,360 strings.</>,
            },
          ]}
          answer={<>50,400 strings, 3,360 with the S&rsquo;s together.</>}
          check={<>The three S&rsquo;s can sit in <M>{r`\binom{10}{3} = 120`}</M> sets of places, and 8 of those are three in a row.
            So the share should be <M>{r`8/120 = 1/15`}</M>, and <M>{r`50\,400/15 = 3360`}</M>.</>}
          trap={<>Multiplying by <M>{r`3!`}</M> for the order inside the block. That&rsquo;s right for three different people
            and wrong for three identical letters.</>}
        />

        <Worked
          n={4}
          verify="113400, 945"
          title="Splitting ten rows into five folds"
          technique="when the groups have no names, divide by the ways to shuffle the groups"
          given={<>Ten rows of data are split into 5 folds of 2 rows for cross-validation. How many splits are there if the
            folds are numbered 1 to 5? How many if they have no numbers?</>}
          read={<>Inside a fold, order doesn&rsquo;t matter. Whether the folds themselves are ordered is the whole difference
            between the two questions.</>}
          plan={<>Fill the numbered folds one at a time. Then notice that dropping the numbers merges every{" "}
            <M>{r`5!`}</M> numberings into one.</>}
          parts={[
            {
              title: <>The folds are numbered</>,
              steps: [
                { do: <>Fold 1 takes 2 of the 10 rows. Fold 2 takes 2 of the 8 that are left, and so on.</>, math: r`\binom{10}2 = 45, \qquad \binom82 = 28, \qquad \binom62 = 15, \qquad \binom42 = 6, \qquad \binom22 = 1` },
                { do: <>These choices follow each other, so multiply.</>, math: r`45 \times 28 \times 15 \times 6 \times 1 = 113\,400` },
              ],
              so: <>113,400 splits.</>,
            },
            {
              title: <>The folds have no numbers</>,
              steps: [
                { do: <>Take one split into five pairs. In the first count it appeared once for every way to number its five pairs.</>, math: r`5! = 120` },
                { do: <>So each split was counted 120 times. Divide.</>, math: r`\frac{113\,400}{120} = 945` },
              ],
              so: <>945 splits.</>,
            },
          ]}
          answer={<>113,400 numbered splits, 945 without numbers.</>}
          check={<>Pair the rows directly. The first row has 9 possible partners, the next one left has 7, then 5, 3 and 1:{" "}
            <M>{r`9 \times 7 \times 5 \times 3 \times 1 = 945`}</M>.</>}
          trap={<>Stopping at 113,400 when the groups have no names. Cross-validation gives the same average score whichever
            fold comes first, so 945 is the number of really different splits.</>}
        />

        <Proof title="why the choose numbers add up to a power of 2" color={LIME}>
          <p>
            Expand <M>{r`(1 + x)^n = (1+x)(1+x)\cdots(1+x)`}</M>. Each term of the result comes from picking either the 1 or
            the <M>x</M> out of every bracket. You get <M>{r`x^k`}</M> when you pick <M>x</M> from exactly <M>k</M> of the{" "}
            <M>n</M> brackets, and there are <M>{r`\binom nk`}</M> ways to say which. So
          </p>
          <MathBlock>{r`(1+x)^n = \sum_{k=0}^{n}\binom nk x^k.`}</MathBlock>
          <p>
            Put <M>{r`x = 1`}</M>: <M>{r`\sum_k \binom nk = 2^n`}</M>. The left side counts subsets of <M>n</M> things by size.
            The right side counts them by asking each thing &ldquo;in or out?&rdquo;.
          </p>
          <p>
            Put <M>{r`x = -1`}</M>: <M>{r`\sum_k (-1)^k\binom nk = 0`}</M> for <M>{r`n \ge 1`}</M>. So a set always has as many
            subsets of even size as of odd size. The next page uses that.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          The last four problems can all be done by listing, and in all four that&rsquo;s a trap. Each one gives way when you
          describe the outcome differently: as a string, as a set of positions, or sorted by one simple number. Before you
          count anything, ask what the outcome really <em>is</em>.
        </p>
        <Practice accent={LIME} problems={COUNTING_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/mixed-linear-algebra-and-calculus", label: "Mixed set: linear algebra & calculus" }}
          next={{ href: "/learn/math-foundations/shares-and-overlaps", label: "Shares, subsets and overlaps" }}
        />
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "9px 16px 9px 0", verticalAlign: "top", lineHeight: 1.6 };

const codeCount = `from itertools import combinations, permutations

runners = [1, 2, 3, 4, 5, 6, 7, 8]

# gold, silver and bronze: the order matters
podiums = list(permutations(runners, 3))
print("podiums:", len(podiums), "listed,", 8 * 7 * 6, "by the formula")

# a team of three: the order doesn't matter
teams = list(combinations(runners, 3))
print("teams:  ", len(teams), "listed,", math.comb(8, 3), "by the formula")

# the letters of LEVEL. A set drops the arrangements that look the same.
words = set(permutations("LEVEL"))
print("LEVEL:  ", len(words), "listed,", 120 // (2 * 2), "by the formula")

# a flush: choose the suit, then 5 of its 13 cards
flushes = 4 * math.comb(13, 5)
hands = math.comb(52, 5)
print("flush:  ", flushes, "of", hands, "hands, a chance of", round(flushes / hands, 5))`;

const outCount = `podiums: 336 listed, 336 by the formula
teams:   56 listed, 56 by the formula
LEVEL:   30 listed, 30 by the formula
flush:   5148 of 2598960 hands, a chance of 0.00198`;
