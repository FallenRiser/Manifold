import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { StarsBarsLab } from "@/components/labs/StarsBarsLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { SHARES_PROBLEMS } from "@/content/math/shares";

export const metadata = {
  title: "Shares, subsets and overlaps — Manifold",
  description:
    "Three more ways to count: sharing identical things with stars and bars, counting subsets by asking each element in or out, and correcting for overlaps with inclusion–exclusion. With a lab you can move the bars in, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function SharesPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Probability", color: LIME }, { label: "Beginner", color: LIME }]}
        time="about 45 minutes, and the practice is most of it"
        title={<>Shares, subsets and overlaps</>}
        intro={<>Ten identical GPUs, four teams. How many ways are there to share them out? Listing them would take the
          afternoon. Drawing three bars takes a second.</>}
      />

      <div className="lesson">
        <p>
          The <Link href="/learn/math-foundations/counting" style={link}>last page</Link> left one box of its table empty:
          order doesn&rsquo;t matter, and repeats are allowed. That&rsquo;s this page&rsquo;s first idea. The other two are
          subsets, and what to do when the things you counted overlap.
        </p>

        <h2>Sharing identical things is placing bars</h2>
        <p>
          Draw the 10 GPUs as stars in a row, and put 3 bars among them. Everything before the first bar goes to team 1,
          everything between the first two bars goes to team 2, and so on. So <span style={mono}>★★★|★★||★★★★★</span> means 3,
          2, 0 and 5.
        </p>
        <p>
          Every share gives one drawing, and every drawing gives one share. That makes the question easy: 13 places in a row,
          and you choose which 3 hold bars.
        </p>
        <MathBlock>{r`\text{sharing } n \text{ identical things between } k:\qquad \binom{n + k - 1}{k - 1}`}</MathBlock>
        <p>Here, <M>{r`\binom{13}{3} = 286`}</M>.</p>

        <PredictPrompt
          accent={LIME}
          prompt={<>Same ten GPUs, but now every team must get at least one. How many of the 286 are left?</>}
          options={["About 250", "About 170", "About 85", "About 30"]}
          nudge="Locked in. Switch the lab to “at least one each” and see where the bars are allowed to go."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Give person 2 nothing. Then switch to &ldquo;at least one each&rdquo; and try to do it again. Where have
            the bars gone?</>}
          insight={<>With zeros allowed, two bars can sit side by side, so the bars get places of their own. With at least one
            each, every bar must have a star on both sides. It has to sit in a gap between stars, and no two share a gap.
            Ten stars have nine gaps, so <M>{r`\binom93 = 84`}</M>.</>}
        >
          <StarsBarsLab />
        </LabFrame>

        <p>You don&rsquo;t need two formulas. <strong>Pay the minimum first, then share what&rsquo;s left.</strong> Give each of
          the 4 teams one GPU and 6 remain: <M>{r`\binom{6+3}{3} = 84`}</M>. This works for any minimums, equal or not.</p>
        <p>
          The same count hides behind an equation. The number of whole-number solutions of{" "}
          <M>{r`x_1 + x_2 + x_3 + x_4 = 10`}</M>, all at least 0, is 286. If the question says &ldquo;at most 10&rdquo;, add a
          fifth person who takes the leftovers.
        </p>

        <Callout color={LIME} title="Counting shares is not throwing at random">
          <p style={{ marginBottom: 0 }}>
            Drop 10 different balls into 4 boxes at random and the 286 shares are <em>not</em> equally likely. &ldquo;All ten in
            box 1&rdquo; can happen one way; &ldquo;3, 3, 2, 2&rdquo; can happen in 25,200. Use stars and bars for a
            probability only when the question says that each share is equally likely.
          </p>
        </Callout>

        <h2>A subset is a row of yes and no</h2>
        <p>
          To build a subset of <M>n</M> things, ask each one &ldquo;in or out?&rdquo;. Two answers, <M>n</M> times:{" "}
          <M>{r`2^n`}</M> subsets, counting the empty one and the full one.
        </p>
        <p>
          Asking element by element is stronger than it looks, because you can change the question. &ldquo;Subsets of{" "}
          <M>{r`\{1, \ldots, 10\}`}</M> whose largest element is 7&rdquo;: 7 must be in, 8, 9 and 10 must be out, and the six
          below are free. That&rsquo;s <M>{r`2^6 = 64`}</M>, with nothing to list.
        </p>
        <p>
          Another favourite is <strong>pairing up</strong>. Take the element 1 and flip whether it&rsquo;s in. That matches every
          subset with an even total to one with an odd total. So exactly half of all subsets have an even total, whatever the
          other numbers are.
        </p>

        <h2>When the counts overlap</h2>
        <p>
          60 students know Python and 45 know SQL, but 25 know both. Adding gives 105 and counts those 25 twice. Take them off
          once:
        </p>
        <MathBlock>{r`|A \cup B| = |A| + |B| - |A \cap B|`}</MathBlock>
        <p>
          With three sets, taking off the three pairs removes the people in all three once too often. They were added three
          times and then removed three times, so they&rsquo;re gone. Put them back:
        </p>
        <MathBlock>{r`\begin{aligned} |A \cup B \cup C| = {}& |A| + |B| + |C| \\ & - |A \cap B| - |A \cap C| - |B \cap C| \\ & + |A \cap B \cap C| \end{aligned}`}</MathBlock>
        <p>
          This is <strong>inclusion–exclusion</strong>: add singles, subtract pairs, add triples, and so on, with signs taking
          turns. You&rsquo;ll meet it most in &ldquo;none of&rdquo; and &ldquo;at least one of&rdquo; questions.
        </p>
        <p>
          The best-known one: <M>n</M> people take a coat at random, and <strong>nobody gets their own</strong>. Such a mix-up is
          called a <strong>derangement</strong>. Start from all <M>{r`n!`}</M> orders, take off those where someone is right, put
          back the pairs, and so on:
        </p>
        <MathBlock>{r`D_n = n!\left(1 - \frac{1}{1!} + \frac{1}{2!} - \frac{1}{3!} + \cdots \pm \frac{1}{n!}\right)`}</MathBlock>
        <p>
          For 2, 3, 4 and 5 people that&rsquo;s 1, 2, 9 and 44. The bracket settles down quickly, to{" "}
          <M>{r`1/e \approx 0.368`}</M>. So the chance that nobody gets their own coat is about
          37%, for ten people or ten thousand.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeShares} />
        <CodeOutput>{outShares}</CodeOutput>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="286, 84, 35"
          title="Ten GPUs, four teams, three rules"
          technique="stars and bars, after paying any minimum"
          given={<>Ten identical GPUs go to four teams. In how many ways if any team may get none? If each gets at least one? If
            the vision team must get at least 3 and the other three at least one each?</>}
          read={<>The GPUs are identical and the teams aren&rsquo;t. Only the numbers each team gets matter.</>}
          plan={<>Pay the required minimums, then share the rest with bars.</>}
          steps={[
            { math: r`\binom{10 + 3}{3} = \binom{13}{3} = 286`, why: <>Nothing to pay first.</> },
            { math: r`10 - 4 = 6 \;\Rightarrow\; \binom{9}{3} = 84`, why: <>One each, then 6 left to share.</> },
            { math: r`10 - (3 + 3) = 4 \;\Rightarrow\; \binom{7}{3} = 35`, why: <>Vision takes 3 and the others one each. Four are left, and vision can still get more.</> },
          ]}
          answer={<>286, 84 and 35.</>}
          check={<>For the last one, vision takes 3 to 7 and the other three share the rest with at least one each:{" "}
            <M>{r`\binom62 + \binom52 + \binom42 + \binom32 + \binom22 = 15 + 10 + 6 + 3 + 1 = 35`}</M>.</>}
          trap={<>Treating the GPUs as different. That gives <M>{r`4^{10}`}</M>, over a million, and answers another
            question.</>}
        />

        <Worked
          n={2}
          verify="734, 266"
          title="Multiples of 2, 3 or 5"
          technique="inclusion–exclusion; 'and' for multiples means the least common multiple"
          given={<>How many whole numbers from 1 to 1000 are divisible by at least one of 2, 3 and 5? By none of them?</>}
          read={<>Three overlapping sets. 30 is in all of them and mustn&rsquo;t be counted three times.</>}
          plan={<>The multiples of <M>d</M> up to 1000 number <M>{r`\lfloor 1000/d \rfloor`}</M>. Being divisible by 2 and by 3
            is being divisible by 6, so the overlaps are just as easy to count.</>}
          steps={[
            { math: r`500 + 333 + 200 = 1033`, why: <>Multiples of 2, 3 and 5. Too many: some are counted twice.</> },
            { math: r`166 + 100 + 66 = 332`, why: <>Multiples of 6, 10 and 15.</> },
            { math: r`1033 - 332 + 33 = 734, \qquad 1000 - 734 = 266`, why: <>Multiples of 30 come back in. The rest are divisible by none.</> },
          ]}
          answer={<>734 have at least one of the three, 266 have none.</>}
          check={<>The share with none should be close to <M>{r`\frac12 \times \frac23 \times \frac45 = \frac{4}{15}`}</M>, or
            26.7%. 266 in 1000 is 26.6%.</>}
          trap={<>Rounding <M>{r`1000/3 = 333.3`}</M> up. Always round down: the 334th multiple is 1002.</>}
        />

        <Worked
          n={3}
          verify="896, 512"
          title="Subsets with a condition"
          technique="count the opposite; pair subsets up"
          given={<>How many subsets of <M>{r`\{1, 2, \ldots, 10\}`}</M> contain at least one multiple of 3? How many have an even
            total? (The empty set&rsquo;s total is 0.)</>}
          read={<>The first is an &ldquo;at least one&rdquo;. The second looks as if it needs a long search.</>}
          plan={<>For the first, remove subsets that avoid 3, 6 and 9. For the second, find a move that flips even to odd and
            can be undone.</>}
          steps={[
            { math: r`2^{10} - 2^{7} = 1024 - 128 = 896`, why: <>Seven numbers aren&rsquo;t multiples of 3, and any subset of them fails.</> },
            { math: r`S \leftrightarrow S \text{ with 1 put in or taken out}`, why: <>This changes the total by 1, so it swaps even and odd. Doing it twice gets you back.</> },
            { math: r`\tfrac12 \times 1024 = 512`, why: <>The two kinds match up exactly, so each is half.</> },
          ]}
          answer={<>896 contain a multiple of 3, and 512 have an even total.</>}
          check={<>Only the 5 odd numbers affect whether the total is even, and an even number of them must be in:{" "}
            <M>{r`\binom50 + \binom52 + \binom54 = 16`}</M>. The 5 even numbers are free:{" "}
            <M>{r`16 \times 32 = 512`}</M>.</>}
          trap={<>Choosing one multiple of 3 and then anything else, <M>{r`3 \times 2^9 = 1536`}</M>. That&rsquo;s more subsets
            than exist: {"{3, 6}"} was counted twice.</>}
        />

        <Worked
          n={4}
          verify="56, 35"
          title="How many columns do polynomial features make?"
          technique="exponents that add up to a total are shares"
          given={<>You have 5 features and add every product of them up to degree 3, such as <M>{r`x_1`}</M>,{" "}
            <M>{r`x_1x_4`}</M> and <M>{r`x_2^2x_5`}</M>, plus a constant. How many columns is that? How many have degree
            exactly 3?</>}
          read={<>A term is decided by its five exponents. <M>{r`x_2^2x_5`}</M> is <M>{r`(0, 2, 0, 0, 1)`}</M>.</>}
          plan={<>&ldquo;Degree exactly 3&rdquo; is sharing 3 between 5 exponents. &ldquo;At most 3&rdquo; needs a sixth person to
            take the leftovers.</>}
          steps={[
            { math: r`e_1 + \cdots + e_5 = 3 \;\Rightarrow\; \binom{3 + 4}{4} = 35`, why: <>Exactly 3.</> },
            { math: r`e_1 + \cdots + e_5 + w = 3 \;\Rightarrow\; \binom{3 + 5}{5} = 56`, why: <>At most 3, constant included.</> },
          ]}
          answer={<>56 columns, 35 of them of degree exactly 3.</>}
          check={<>By degree: 1 constant, 5 singles, 15 of degree 2, 35 of degree 3. They add to 56.</>}
          trap={<>Expecting it to stay small. With 50 features the same formula gives 23,426 columns, which is why{" "}
            <Link href="/learn/support-vector-machines/the-kernel-trick" style={link}>kernels</Link> avoid building them.</>}
        />

        <Proof title="why the signs in inclusion–exclusion take turns" color={LIME}>
          <p>
            Take one element that belongs to exactly <M>m</M> of the sets, with <M>{r`m \ge 1`}</M>. It should end up counted
            once. In the sum, it&rsquo;s counted once in each single set containing it, taken off once for each pair, added for
            each triple, and so on:
          </p>
          <MathBlock>{r`\binom m1 - \binom m2 + \binom m3 - \cdots`}</MathBlock>
          <p>
            The last page showed that <M>{r`\sum_{j=0}^{m} (-1)^j \binom mj = 0`}</M>. Move everything except the first term to
            the other side:
          </p>
          <MathBlock>{r`\binom m1 - \binom m2 + \binom m3 - \cdots = \binom m0 = 1.`}</MathBlock>
          <p>So each element in the union is counted exactly once, however many sets it&rsquo;s in. An element in none of them is
            never counted at all.</p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          In each of the last four, the honest list is long and the right description is short. Name the leftover. Let each
          element choose its own fate. Describe failure instead of success, then mend the overlap.
        </p>
        <Practice accent={LIME} problems={SHARES_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/counting", label: <>← Counting: orders and choices</> }}
          next={{ href: "/learn/math-foundations/events-and-conditioning", label: <>Next up · Events and conditional probability →</> }}
        />
      </div>
    </article>
  );
}

const mono: React.CSSProperties = { fontFamily: "ui-monospace, monospace", whiteSpace: "nowrap" };

const codeShares = `from itertools import product
from math import comb

shares = [s for s in product(range(11), repeat=4) if sum(s) == 10]
print("sharing 10 between 4   listed", len(shares), " formula", comb(13, 3))
print("at least one each      listed", sum(min(s) >= 1 for s in shares), "  formula", comb(9, 3))

either = [n for n in range(1, 1001) if n % 2 == 0 or n % 3 == 0 or n % 5 == 0]
print("2, 3 or 5 divides      listed", len(either), " formula", 500 + 333 + 200 - 166 - 100 - 66 + 33)`;

const outShares = `sharing 10 between 4   listed 286  formula 286
at least one each      listed 84   formula 84
2, 3 or 5 divides      listed 734  formula 734`;
