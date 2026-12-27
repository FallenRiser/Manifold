import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { MassLab } from "@/components/labs/MassLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { MASS_PROBLEMS } from "@/content/math/massFunction";

export const metadata = {
  title: "Random variables and their mass function — Manifold",
  description:
    "A random variable turns an outcome into a number, and its mass function says how likely each number is. Finding the missing constant, building the staircase and reading it backwards, and what happens to the table when you apply a function. A two-dice lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "7px 13px", textAlign: "center", fontVariantNumeric: "tabular-nums" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };
const r = String.raw;

export default function RandomVariablesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Probability", "Beginner"]}
        title={<>Random variables and their mass function</>}
        intro={<>Roll two dice and keep the larger number. The 36 equally likely pairs have turned into six results, and those
          aren&rsquo;t equally likely at all. Which one would you bet on?</>}
      />

      <div className="lesson">
        <h2>A question with a number for an answer</h2>
        <p>
          A <strong>random variable</strong> takes an outcome and gives you a number. &ldquo;The larger of the two dice&rdquo; is
          one: put in (2, 5) and you get 5. So are &ldquo;the total&rdquo; and &ldquo;how many sixes&rdquo;. The dice are random.
          The rule that turns them into a number isn&rsquo;t.
        </p>
        <p>
          Call the larger number <M>X</M>. To find out how likely each value is, collect the outcomes that give it.{" "}
          <M>{r`X = 1`}</M> needs (1, 1), which is one pair in 36. <M>{r`X = 2`}</M> has three pairs: (1, 2), (2, 1) and (2, 2).
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>Two dice, and you keep the larger number. Which result is the most likely?</>}
          options={["3", "4", "5", "6"]}
          nudge="Locked in. The lab opens on “the larger one”. Each bar is as tall as the number of squares with its value."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Slide the two ends of the range and watch the same event three ways: as squares, as bars, and as a climb on the
            staircase. Then switch to the total and find a range worth exactly half.</>}
          insight={<>The larger number is 6 whenever <em>either</em> die shows a 6, and that&rsquo;s 11 squares out of 36. The bars
            grow by two squares each time. On the staircase, the chance of a range is the height at its right end minus the height
            just before its left end.</>}
        >
          <MassLab />
        </LabFrame>

        <h2>The mass function is the whole table</h2>
        <p>
          The <strong>mass function</strong> of <M>X</M> gives the probability of each value: <M>{r`p(k) = P(X = k)`}</M>. For the
          larger of two dice:
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 440 }}>
            <tbody>
              <tr style={line}><th style={{ ...cell, textAlign: "left" }}><M>k</M></th>{[1, 2, 3, 4, 5, 6].map((k) => <td key={k} style={cell}>{k}</td>)}</tr>
              <tr style={line}><th style={{ ...cell, textAlign: "left" }}><M>{r`p(k)`}</M></th>{[1, 3, 5, 7, 9, 11].map((k) => <td key={k} style={cell}>{k}/36</td>)}</tr>
              <tr><th style={{ ...cell, textAlign: "left" }}><M>{r`P(X \le k)`}</M></th>{[1, 4, 9, 16, 25, 36].map((k) => <td key={k} style={cell}>{k}/36</td>)}</tr>
            </tbody>
          </table>
        </div>
        <p>
          It has two rules to obey: <strong>nothing is negative, and everything adds to 1</strong>. Any table that passes both is a
          mass function, even if nobody tells you what experiment it came from. The second rule is also how you find a missing
          number. Say <M>{r`p(k) = ck`}</M> for <M>k</M> from 1 to 5. Then <M>{r`c(1 + 2 + 3 + 4 + 5) = 1`}</M>, so{" "}
          <M>{r`c = \tfrac1{15}`}</M>.
        </p>
        <p>
          The list may go on for ever. If <M>{r`p(k) = c\,(\tfrac13)^k`}</M> for <M>{r`k = 0, 1, 2, \ldots`}</M>, use the sum that turns
          up everywhere in probability:
        </p>
        <MathBlock>{r`1 + q + q^2 + q^3 + \cdots = \frac{1}{1 - q} \quad (|q| < 1), \qquad\text{so}\quad c \cdot \frac{1}{1 - \frac13} = 1, \;\; c = \tfrac23.`}</MathBlock>
        <p>For any event about <M>X</M>, add the bars that belong to it. If you&rsquo;re told an event happened, keep only its bars and
          divide by their total, so that they add to 1 again.</p>

        <Callout color={LIME} title={<>&ldquo;X&rdquo; is not an event, but &ldquo;X = 4&rdquo; is</>}>
          <p style={{ marginBottom: 0 }}>
            <M>{r`P(X)`}</M> means nothing, because <M>X</M> is a number waiting to happen. Events are statements that turn out true or
            false: <M>{r`X = 4`}</M>, <M>{r`X \ge 3`}</M>, &ldquo;<M>X</M> is even&rdquo;. A capital letter is the variable, and a small
            one is a value it might take. So <M>{r`P(X = x)`}</M> asks: how likely is the value <M>x</M>?
          </p>
        </Callout>

        <h2>Add as you go and you get a staircase</h2>
        <p>
          The last row of the table is the <strong>cumulative distribution function</strong>, or CDF:{" "}
          <M>{r`F(x) = P(X \le x)`}</M>. Drawn as a graph it&rsquo;s a staircase. It&rsquo;s flat between the values and jumps by{" "}
          <M>{r`p(k)`}</M> at each one. You can go back and forth:
        </p>
        <MathBlock>{r`P(a < X \le b) = F(b) - F(a), \qquad p(k) = \text{the jump at } k.`}</MathBlock>
        <p>
          Watch the ends. <M>{r`F(b) - F(a)`}</M> leaves out <M>a</M> itself. For whole numbers,{" "}
          <M>{r`P(2 \le X \le 4) = F(4) - F(1)`}</M>. The staircase is also defined between the values:{" "}
          <M>{r`F(4.7) = F(4)`}</M>. And <em>at</em> a jump it already has the higher value, because <M>{r`\le`}</M> counts that value in. So it&rsquo;s
          continuous from the right and not from the left.
        </p>
        <p>
          <strong>Sometimes the staircase is the easy one.</strong> The larger die is at most <M>k</M> exactly when <em>both</em> are,
          so <M>{r`F(k) = (k/6)^2`}</M> with no listing at all. Then subtract neighbours:{" "}
          <M>{r`p(5) = \tfrac{25}{36} - \tfrac{16}{36} = \tfrac{9}{36}`}</M>. Remember this for any &ldquo;largest of several&rdquo;. For
          the smallest, use &ldquo;at least&rdquo; in the same way.
        </p>

        <h2>The peak and the middle</h2>
        <p>
          The <strong>mode</strong> is the value with the tallest bar. The <strong>median</strong> is where the staircase first reaches
          one half. For the larger die, <M>{r`F(4) = \tfrac{16}{36}`}</M> is still short and <M>{r`F(5) = \tfrac{25}{36}`}</M> isn&rsquo;t, so
          the median is 5 while the mode is 6. If a step lands on exactly one half, every number from there to the next value is a
          median, and most people quote the halfway point.
        </p>

        <h2>Apply a function and the table folds</h2>
        <p>
          If <M>X</M> is random, so is <M>{r`Y = X^2`}</M>. Work out <M>Y</M> for every value of <M>X</M>, and add the bars that land in
          the same place. When <M>X</M> is −2, −1, 0, 1 or 2, one fifth each, <M>Y</M> can only be 0, 1 or 4:
        </p>
        <MathBlock>{r`P(Y = 0) = \tfrac15, \qquad P(Y = 1) = \tfrac25, \qquad P(Y = 4) = \tfrac25.`}</MathBlock>
        <p>The probabilities travel with the values. You never square a probability here.</p>
        <p>
          Roll two dice, and write down either the larger one or the total. The program counts, for all 36 pairs, how often each value comes up.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeMass} />
        <CodeOutput>{outMass}</CodeOutput>
        <p>The total of the two dice has its peak in the middle, at 7. The larger one has its peak at the end. It&rsquo;s the same 36
          pairs with a different question.</p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="1/18, 5/6, 2/3"
          title="The missing constant"
          technique="everything adds to 1; a condition only changes what you divide by"
          given={<><M>{r`P(X = k) = c\,(k^2 + 1)`}</M> for <M>{r`k = 0, 1, 2, 3`}</M>. Find <M>c</M>, <M>{r`P(X \ge 2)`}</M> and{" "}
            <M>{r`P(X = 3 \mid X \ge 2)`}</M>.</>}
          read={<>A formula with a gap in it, then two events.</>}
          plan={<>Write the four weights without <M>c</M>. Their total gives <M>c</M>, and after that every answer is a ratio of
            weights.</>}
          parts={[
            {
              title: <>Find c</>,
              steps: [
                { do: <>Put 0, 1, 2 and 3 into <M>{r`k^2 + 1`}</M>. That gives a weight for each value.</>, math: r`0^2 + 1 = 1, \qquad 1^2 + 1 = 2, \qquad 2^2 + 1 = 5, \qquad 3^2 + 1 = 10` },
                { do: <>Each probability is <M>{r`c`}</M> times its weight, and together they must be 1.</>, math: r`c\,(1 + 2 + 5 + 10) = 18c = 1 \;\Rightarrow\; c = \tfrac{1}{18}` },
              ],
              so: <><M>{r`c = \tfrac{1}{18}`}</M></>,
            },
            {
              title: <>The chance that X is at least 2</>,
              steps: [
                { do: <>That’s the values 2 and 3. Add their probabilities.</>, math: r`\tfrac{5}{18} + \tfrac{10}{18} = \tfrac{15}{18} = \tfrac56` },
              ],
              so: <><M>{r`\tfrac56`}</M></>,
            },
            {
              title: <>The chance of a 3, once you know that X is at least 2</>,
              steps: [
                { do: <>Only the values 2 and 3 are left. Take the share of the 3 in them.</>, math: r`\frac{10/18}{15/18} = \frac{10}{15} = \frac23` },
              ],
              so: <><M>{r`\tfrac23`}</M></>,
            },
          ]}
          answer={<><M>{r`\frac1{18}`}</M>, <M>{r`\frac56`}</M> and <M>{r`\frac23`}</M>.</>}
          check={<>The long way for the last one: <M>{r`\frac{10/18}{15/18} = \frac{10}{15}`}</M>. The constant always cancels in a
            conditional probability, so you could have found it without <M>c</M>.</>}
          trap={<>Starting at <M>{r`k = 1`}</M>. The value 0 has weight 1 here, and forgetting it gives 17.</>}
        />

        <Worked
          n={2}
          verify="0.4, 0.7, 0.5"
          title="Reading a staircase back"
          technique="a jump is a probability; check which ends belong to the range"
          given={<>The CDF of <M>X</M> is 0 below 1, then 0.2 from 1 up to 3, 0.5 from 3 up to 4, 0.9 from 4 up to 7, and 1 from 7 on.
            Find <M>{r`P(X = 4)`}</M>, <M>{r`P(1 < X \le 4)`}</M> and <M>{r`P(1 \le X < 4)`}</M>.</>}
          read={<>The last two look alike, and the only difference is which end is included.</>}
          plan={<>Turn the staircase into a table of jumps first. After that no question about ends can trick you.</>}
          parts={[
            {
              title: <>Turn the staircase into a table</>,
              steps: [
                { do: <>Wherever the staircase jumps, there’s a value. The size of the jump is its probability.</>, math: r`\begin{aligned}p(1) &= 0.2 - 0 = 0.2\\ p(3) &= 0.5 - 0.2 = 0.3\\ p(4) &= 0.9 - 0.5 = 0.4\\ p(7) &= 1 - 0.9 = 0.1\end{aligned}`, why: <>They add up to 1, so no value is missing.</> },
              ],
            },
            {
              title: <>Now read off the three answers</>,
              steps: [
                { do: <>The first one stands in the table.</>, math: r`P(X = 4) = 0.4` },
                { do: <>In <M>{r`1 < X \le 4`}</M> the 1 is out and the 4 is in. That leaves the values 3 and 4.</>, math: r`p(3) + p(4) = 0.3 + 0.4 = 0.7` },
                { do: <>In <M>{r`1 \le X < 4`}</M> the 1 is in and the 4 is out. That leaves the values 1 and 3.</>, math: r`p(1) + p(3) = 0.2 + 0.3 = 0.5` },
              ],
            },
          ]}
          answer={<>0.4, 0.7 and 0.5.</>}
          check={<>The two ranges differ by swapping <M>{r`p(1) = 0.2`}</M> for <M>{r`p(4) = 0.4`}</M>, so the answers must differ by
            0.2. They do.</>}
          trap={<>Reading <M>{r`P(X = 4)`}</M> as 0.9. That&rsquo;s the height of the step, and the probability is how far it
            jumped.</>}
        />

        <Worked
          n={3}
          verify="0.45, 0.25, 1"
          title="Squaring a table"
          technique="send every value through the function, then add the bars that meet"
          given={<><M>X</M> takes the values −2, −1, 0, 1, 2 with probabilities 0.1, 0.2, 0.3, 0.25, 0.15. Let{" "}
            <M>{r`Y = X^2`}</M>. Find <M>{r`P(Y = 1)`}</M>, <M>{r`P(Y = 4)`}</M> and the median of <M>Y</M>.</>}
          read={<>A new variable built from an old one. It needs its own table.</>}
          plan={<>Squaring folds the table at 0: −1 meets 1, and −2 meets 2.</>}
          parts={[
            {
              title: <>Build the table of Y</>,
              steps: [
                { do: <>Square each value of <M>{r`X`}</M>, and note which ones meet.</>, math: r`(-2)^2 = 4, \qquad (-1)^2 = 1, \qquad 0^2 = 0, \qquad 1^2 = 1, \qquad 2^2 = 4` },
                { do: <><M>{r`Y = 0`}</M> comes from <M>{r`X = 0`}</M> alone.</>, math: r`P(Y = 0) = 0.3` },
                { do: <><M>{r`Y = 1`}</M> comes from <M>{r`X = -1`}</M> and from <M>{r`X = 1`}</M>. Add their probabilities.</>, math: r`P(Y = 1) = 0.2 + 0.25 = 0.45` },
                { do: <><M>{r`Y = 4`}</M> comes from <M>{r`X = -2`}</M> and from <M>{r`X = 2`}</M>.</>, math: r`P(Y = 4) = 0.1 + 0.15 = 0.25` },
              ],
            },
            {
              title: <>Find the median of Y</>,
              steps: [
                { do: <>Add up the probabilities from the smallest value on, until you reach one half.</>, math: r`P(Y \le 0) = 0.3, \qquad P(Y \le 1) = 0.3 + 0.45 = 0.75` },
                { do: <>At 0 you’re still below a half, and at 1 you’ve passed it. So the median is 1.</> },
              ],
            },
          ]}
          answer={<>0.45, 0.25, and the median of <M>Y</M> is 1.</>}
          check={<><M>{r`0.3 + 0.45 + 0.25 = 1`}</M>. Nothing was lost in the fold.</>}
          trap={<>Squaring the median of <M>X</M>. The median of <M>X</M> is 0, and <M>{r`0^2 = 0`}</M> isn&rsquo;t the median of{" "}
            <M>Y</M>. A function that folds can move the middle.</>}
        />

        <Worked
          n={4}
          verify="0.127, 10, 8"
          title="The largest of three draws"
          technique="for a largest value, find 'at most k' first and subtract neighbours"
          given={<>A machine shows a random whole number from 1 to 10. You press the button three times and write down the largest
            number, <M>M</M>. Find <M>{r`P(M = 7)`}</M>, the most likely value of <M>M</M>, and its median.</>}
          read={<>Counting triples whose largest number is 7 needs cases: one 7, two 7s, three 7s.</>}
          plan={<>&ldquo;The largest is at most <M>k</M>&rdquo; needs no cases. It means all three are at most <M>k</M>. So build the
            staircase and take a jump.</>}
          parts={[
            {
              title: <>The chance of “at most k”</>,
              steps: [
                { do: <>The largest of the three is at most <M>{r`k`}</M> exactly when all three numbers are. Each one is, with probability <M>{r`\tfrac{k}{10}`}</M>.</>, math: r`P(M \le k) = \tfrac{k}{10} \cdot \tfrac{k}{10} \cdot \tfrac{k}{10} = \left(\tfrac{k}{10}\right)^3` },
              ],
            },
            {
              title: <>The chance that the largest is 7</>,
              steps: [
                { do: <>“Exactly 7” means “at most 7, but not at most 6”.</>, math: r`P(M = 7) = P(M \le 7) - P(M \le 6)` },
                { do: <>Put the numbers in.</>, math: r`\frac{7^3}{1000} - \frac{6^3}{1000} = \frac{343 - 216}{1000} = 0.127` },
              ],
              so: <>0.127</>,
            },
            {
              title: <>The most likely value</>,
              steps: [
                { do: <>In the same way, <M>{r`P(M = k)`}</M> is <M>{r`k^3 - (k-1)^3`}</M>, divided by 1000. Look at how that grows.</>, math: r`1^3 - 0^3 = 1, \qquad 2^3 - 1^3 = 7, \qquad 3^3 - 2^3 = 19, \qquad \dots, \qquad 10^3 - 9^3 = 271` },
                { do: <>It gets larger with every step, so the last value is the most likely one.</> },
              ],
              so: <>10</>,
            },
            {
              title: <>The median</>,
              steps: [
                { do: <>Find the first <M>{r`k`}</M> for which “at most <M>{r`k`}</M>” reaches one half, so <M>{r`k^3 \ge 500`}</M>.</>, math: r`7^3 = 343 < 500, \qquad 8^3 = 512 \ge 500` },
              ],
              so: <>8</>,
            },
          ]}
          answer={<>0.127, then 10, then 8.</>}
          check={<>By cases: exactly one 7 is <M>{r`3 \times 6^2 = 108`}</M>, exactly two <M>{r`3 \times 6 = 18`}</M>, three is 1. In
            total 127 out of 1000.</>}
          trap={<>Answering <M>{r`(7/10)^3 = 0.343`}</M>. That&rsquo;s the chance of 7 <em>or less</em>.</>}
        />

        <Proof title="why the staircase knows everything" color={LIME}>
          <p>Three facts, each from the axioms on the <Link href="/learn/math-foundations/events-and-conditioning" style={link}>events
            page</Link>.</p>
          <p>
            <strong>It never goes down.</strong> If <M>{r`a < b`}</M>, then <M>{r`X \le b`}</M> happens in exactly two ways that
            exclude each other: <M>{r`X \le a`}</M>, or <M>{r`a < X \le b`}</M>. So
          </p>
          <MathBlock>{r`F(b) = F(a) + P(a < X \le b) \;\ge\; F(a),`}</MathBlock>
          <p>which is the range formula and the climbing in one line.</p>
          <p>
            <strong>Its jumps are the mass function.</strong> Take a value <M>k</M> of a variable whose values are spread out, and let{" "}
            <M>a</M> creep up to <M>k</M> from the left. Once <M>a</M> has passed the previous value, the only way to have{" "}
            <M>{r`a < X \le k`}</M> is <M>{r`X = k`}</M>. So <M>{r`F(k) - F(a) = p(k)`}</M>, and that difference is the jump.
          </p>
          <p>
            <strong>It starts at 0 and ends at 1.</strong> Far enough to the left no values remain. Far enough to the right they&rsquo;ve all
            been counted, and they add to 1.
          </p>
          <p>
            So the table gives the staircase, by adding, and the staircase gives the table, by subtracting. Neither knows anything that the
            other doesn&rsquo;t.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Listing every case works on all of these and takes far too long. Look for the form that needs no cases: &ldquo;at most&rdquo; for
          a largest value, &ldquo;at least&rdquo; for a smallest, a sum where neighbours cancel.
        </p>
        <Practice accent={LIME} problems={MASS_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/bayes", label: "Bayes' rule: from effect to cause" }}
          next={{ href: "/learn/math-foundations/expectation-and-variance", label: "Expectation and first-step thinking" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: a classifier&rsquo;s output is a mass function over the classes, and{" "}
          <Link href="/learn/logistic-regression/softmax-and-multinomial" style={link}>softmax</Link> is the step that makes it add to 1.
        </p>
      </div>
    </article>
  );
}

const codeMass = `def table(rule):
    "count each value over the 36 pairs, and print its chance and the running total"
    counts = {}
    for first in range(1, 7):
        for second in range(1, 7):
            value = rule(first, second)
            counts[value] = counts.get(value, 0) + 1

    so_far = 0
    for value in sorted(counts):
        so_far = so_far + counts[value]
        bar = "#" * counts[value]
        print(f"{value:4}   p = {counts[value]:2}/36   F = {so_far:2}/36   {bar}")

def larger(a, b):
    return max(a, b)

def total(a, b):
    return a + b

print("the larger of the two")
table(larger)
print("the total")
table(total)`;

const outMass = `the larger of the two
   1   p =  1/36   F =  1/36   #
   2   p =  3/36   F =  4/36   ###
   3   p =  5/36   F =  9/36   #####
   4   p =  7/36   F = 16/36   #######
   5   p =  9/36   F = 25/36   #########
   6   p = 11/36   F = 36/36   ###########
the total
   2   p =  1/36   F =  1/36   #
   3   p =  2/36   F =  3/36   ##
   4   p =  3/36   F =  6/36   ###
   5   p =  4/36   F = 10/36   ####
   6   p =  5/36   F = 15/36   #####
   7   p =  6/36   F = 21/36   ######
   8   p =  5/36   F = 26/36   #####
   9   p =  4/36   F = 30/36   ####
  10   p =  3/36   F = 33/36   ###
  11   p =  2/36   F = 35/36   ##
  12   p =  1/36   F = 36/36   #`;
