import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { WaitingLab } from "@/components/labs/WaitingLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { EXPECT_PROBLEMS } from "@/content/math/expectation";

export const metadata = {
  title: "Expectation and first-step thinking — Manifold",
  description:
    "The average you'd get in the long run, and the three moves that find it without a big table: averages add even when things depend on each other, count with yes-or-no variables, and think one step ahead. A sticker-waiting lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function ExpectationPage() {
  return (
    <article>
      <LessonHeader
        chips={["Probability", "Core idea"]}
        title={<>Expectation and first-step thinking</>}
        intro={<>Every packet holds a red, blue or green sticker, equally likely. You stop after two reds in a row. Your friend stops
          after a red followed straight away by a blue. Who buys more packets, on average?</>}
      />

      <div className="lesson">
        <h2>The long-run average</h2>
        <p>
          The <strong>expectation</strong> of <M>X</M>, also called its mean, weighs each value by how often it happens:
        </p>
        <MathBlock>{r`E[X] = \sum_k k \, P(X = k).`}</MathBlock>
        <p>
          For the larger of two dice, that&rsquo;s{" "}
          <M>{r`\frac{1(1) + 2(3) + 3(5) + 4(7) + 5(9) + 6(11)}{36} = \frac{161}{36} \approx 4.47`}</M>. You&rsquo;ll never roll 4.47. Roll
          thousands of times and your average will settle there. Put the bars of the{" "}
          <Link href="/learn/math-foundations/random-variables" style={link}>mass function</Link> on a plank as weights, and it&rsquo;s the
          point where the plank balances.
        </p>

        <h2>Averages of a function, and spread</h2>
        <p>
          To average <M>{r`g(X)`}</M>, you don&rsquo;t need its own table. Put <M>{r`g(k)`}</M> where <M>k</M> was and keep the same
          weights:
        </p>
        <MathBlock>{r`E[g(X)] = \sum_k g(k) \, P(X = k).`}</MathBlock>
        <p>
          The most useful <M>g</M> is the squared distance from the mean. Its average is the <strong>variance</strong>. Multiply out the
          square and you get the version to use by hand:
        </p>
        <MathBlock>{r`\operatorname{Var}(X) = E\big[(X - \mu)^2\big] = E[X^2] - \mu^2, \qquad \mu = E[X].`}</MathBlock>
        <p>
          Its square root, the <strong>standard deviation</strong>, is back in the units of <M>X</M>. Adding a constant to <M>X</M> moves the
          mean and leaves the spread alone. Multiplying by <M>a</M> multiplies the variance by <M>{r`a^2`}</M>.
        </p>

        <Callout color={LIME} title="The average of a square is not the square of the average">
          <p style={{ marginBottom: 0 }}>
            <M>{r`E[g(X)] = g(E[X])`}</M> holds for straight lines and for almost nothing else. If <M>X</M> is 0 or 10 with equal chances,
            the mean is 5 and its square is 25, but <M>{r`E[X^2] = 50`}</M>. The gap is exactly the variance. It&rsquo;s also why driving
            there at 30 and back at 60 doesn&rsquo;t average 45: you spend longer at 30.
          </p>
        </Callout>

        <h2>Averages add, whatever depends on what</h2>
        <MathBlock>{r`E[X + Y] = E[X] + E[Y], \qquad E[aX + b] = a\,E[X] + b.`}</MathBlock>
        <p>
          The first one needs <em>nothing</em>. <M>X</M> and <M>Y</M> may be as tangled as you like. That makes it the strongest tool on the
          page, because you can cut a hard count into easy pieces.
        </p>
        <p>
          The pieces are <strong>indicators</strong>: variables that are 1 if something happens and 0 if it doesn&rsquo;t. The average of an
          indicator is the probability of its event. So <strong>to average a count, add up probabilities</strong>. If <M>n</M> people take
          coats at random, person 1 gets their own with probability <M>{r`1/n`}</M>, and so does everyone else. The expected number of
          people with the right coat is <M>{r`n \times \tfrac1n = 1`}</M>, for ten people or ten thousand. And they&rsquo;re certainly not
          independent: if everyone but one is right, so is the last.
        </p>
        <p>
          <strong>Variances add only when the pieces are independent.</strong> Then the total of <M>n</M> copies has variance{" "}
          <M>{r`n\sigma^2`}</M>. Their average divides that by <M>{r`n^2`}</M>, which leaves <M>{r`\sigma^2/n`}</M>. That&rsquo;s why averaging
          calms things down.
        </p>

        <h2>Think one step ahead</h2>
        <p>
          Back to the stickers. Listing every possible run of packets would take for ever. The trick is to ask only about the{" "}
          <em>next</em> packet.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>You wait for red then red. Your friend waits for red then blue. Each pair has a chance of 1 in 9. On average, who buys
            more?</>}
          options={["You do", "Your friend does", "It's the same for both"]}
          nudge="Locked in. Open a few packets by hand and watch what a wrong sticker costs each of you. Then play 1,000 rounds."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Open packets one at a time until both of you have a red in hand. Then look at what each of the three stickers would do
            to you, and to your friend. Play 1,000 rounds at the end.</>}
          insight={<>With a red in hand, any wrong sticker sends <em>you</em> back to the start. For your friend one of the wrong ones is
            another red, and that keeps them exactly where they are. Failing is cheaper for them, so they finish in 9 packets on average
            and you need 12.</>}
        >
          <WaitingLab />
        </LabFrame>

        <p>
          Let <M>E</M> be the packets you still expect to buy with nothing in hand, and <M>R</M> with one red in hand. Every step costs one
          packet, and then you&rsquo;re in one of the same two places:
        </p>
        <MathBlock>{r`\begin{aligned} E &= 1 + \tfrac13 R + \tfrac23 E \\ R &= 1 + \tfrac13 \cdot 0 + \tfrac23 E \end{aligned} \qquad\Longrightarrow\qquad R = 9, \;\; E = 12.`}</MathBlock>
        <p>
          For your friend only the second line changes. A red keeps the red, a green starts again:{" "}
          <M>{r`R = 1 + \tfrac13 \cdot 0 + \tfrac13 R + \tfrac13 E`}</M>. That gives <M>{r`R = 6`}</M> and <M>{r`E = 9`}</M>.
        </p>
        <p>The recipe for any &ldquo;how long until&rdquo; question:</p>
        <ol>
          <li>Name the situations you can be in, by what still matters. History that changes nothing is dropped.</li>
          <li>Write one line for each: what the step costs, plus the average of where it leaves you.</li>
          <li>Solve. The finished situation costs 0.</li>
        </ol>
        <p>
          The smallest case is worth knowing by heart. If each try works with probability <M>p</M>, then{" "}
          <M>{r`E = 1 + (1 - p)E`}</M>, so you wait <M>{r`1/p`}</M> tries on average.
        </p>
        <p>
          You collect stickers in red, blue and green until you see “red, red”, or until you see “red, blue”. The program solves the equations for both, and then plays each game 100,000 times.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeWait} />
        <CodeOutput>{outWait}</CodeOutput>
        <p>
          Waiting for red and red takes 12 stickers on average, and red and blue only 9. The reason is what a wrong sticker does. For red and red it throws you back to the start. For red and blue, another red still leaves you with a red in hand.
        </p>

        <h2>Or add up the tail</h2>
        <p>
          When <M>X</M> counts something (0, 1, 2, …), there&rsquo;s a second formula, and it&rsquo;s often the shorter one:
        </p>
        <MathBlock>{r`E[X] = P(X \ge 1) + P(X \ge 2) + P(X \ge 3) + \cdots`}</MathBlock>
        <p>
          Reach for it when &ldquo;at least <M>k</M>&rdquo; is easier than &ldquo;exactly <M>k</M>&rdquo;, as it is for a smallest value or a
          waiting time.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2.1, 9.3, 4.89"
          title="Mean and variance from a table"
          technique="one table, two sums"
          given={<><M>X</M> is −1, 0, 2 or 5 with probabilities 0.2, 0.1, 0.4 and 0.3. Find <M>{r`E[X]`}</M>, <M>{r`E[X^2]`}</M> and the
            variance.</>}
          read={<>Three numbers, but only two sums.</>}
          plan={<>Average the values, average their squares, then subtract the square of the first from the second.</>}
          parts={[
            {
              title: <>The mean</>,
              steps: [
                { do: <>Multiply each value by its probability, and add up. The minus stays.</>, math: r`(-1)(0.2) + 0(0.1) + 2(0.4) + 5(0.3) = -0.2 + 0 + 0.8 + 1.5 = 2.1` },
              ],
              so: <><M>{r`E[X] = 2.1`}</M></>,
            },
            {
              title: <>The mean of the squares</>,
              steps: [
                { do: <>Square the values: 1, 0, 4 and 25. The probabilities stay as they are.</>, math: r`1(0.2) + 0(0.1) + 4(0.4) + 25(0.3) = 0.2 + 0 + 1.6 + 7.5 = 9.3` },
              ],
              so: <><M>{r`E[X^2] = 9.3`}</M></>,
            },
            {
              title: <>The variance</>,
              steps: [
                { do: <>Mean of the squares, minus the square of the mean.</>, math: r`9.3 - 2.1^2 = 9.3 - 4.41 = 4.89` },
              ],
              so: <>4.89</>,
            },
          ]}
          answer={<>2.1, 9.3 and 4.89.</>}
          check={<>From the definition: <M>{r`0.2(3.1)^2 + 0.1(2.1)^2 + 0.4(0.1)^2 + 0.3(2.9)^2 = 1.922 + 0.441 + 0.004 + 2.523 = 4.89`}</M>.</>}
          trap={<>Squaring the chances as well. Only the values go through the function.</>}
        />

        <Worked
          n={2}
          verify="4.16"
          title="How many floors does the lift stop at?"
          technique="one yes-or-no variable for each thing you're counting"
          given={<>Eight people get into a lift, and each picks one of 5 floors at random, independently. What is the expected number of
            different floors it stops at, to two decimal places?</>}
          read={<>The number of floors chosen by at least one person.</>}
          plan={<>Its mass function is a long inclusion and exclusion. The average doesn&rsquo;t need it. Give each <em>floor</em> an
            indicator, and add five probabilities.</>}
          steps={[
            { do: <>For each of the 5 floors, make a variable that is 1 if the lift stops there and 0 if it doesn’t. The number of stops is the sum of these five.</>, math: r`S = I_1 + I_2 + I_3 + I_4 + I_5` },
            { do: <>The average of a sum is the sum of the averages. And the average of a 0-or-1 variable is the probability of the 1. So find the probability that the lift stops at floor 1.</> },
            { do: <>It doesn’t stop there if all eight people choose another floor. Each of them does so with probability <M>{r`\tfrac45`}</M>.</>, math: r`\left(\tfrac45\right)^8 = 0.8^8 = 0.1678` },
            { do: <>Otherwise it stops.</>, math: r`1 - 0.1678 = 0.8322` },
            { do: <>The other four floors are no different. Add five equal averages.</>, math: r`5 \times 0.8322 = 4.16`, why: <>The five variables aren’t independent, and adding averages doesn’t care.</> },
          ]}
          answer={<>About 4.16 floors.</>}
          check={<>One person gives <M>{r`5(1 - \tfrac45) = 1`}</M> stop, as it should. A huge crowd gives 5.</>}
          trap={<>Giving the indicators to the people. A person doesn&rsquo;t tell you whether their floor was already chosen. Give the
            indicators to the things you&rsquo;re counting.</>}
        />

        <Worked
          n={3}
          verify="14/3"
          title="A request that may have to start again"
          technique="condition on the first step; a restart puts the unknown on both sides"
          given={<>A request succeeds in 1 second with probability 0.6. With probability 0.3 it times out after 4 seconds, and with
            probability 0.1 it crashes and costs 10 seconds. After either failure you try again from scratch. What is the expected total
            time?</>}
          read={<>The number of tries is random, and so is the time each one takes.</>}
          plan={<>Look at the first try only. If it fails, you&rsquo;ve lost some time and you&rsquo;re exactly where you began.</>}
          steps={[
            { do: <>Call the expected total time <M>{r`E`}</M>. Look only at what the first try can do.</> },
            { do: <>With probability 0.6 it works. That costs 1 second, and you’re done.</> },
            { do: <>With probability 0.3 it times out. That costs 4 seconds, and then you’re back at the start with <M>{r`E`}</M> still ahead of you.</>, math: r`4 + E` },
            { do: <>With probability 0.1 it crashes. That costs 10 seconds, and again you start over.</>, math: r`10 + E` },
            { do: <>Average the three cases.</>, math: r`E = 0.6 \cdot 1 + 0.3\,(4 + E) + 0.1\,(10 + E)` },
            { do: <>Multiply out, and collect the numbers and the <M>{r`E`}</M>’s.</>, math: r`\begin{aligned}E &= 0.6 + 1.2 + 0.3E + 1 + 0.1E\\ E &= 2.8 + 0.4E\end{aligned}` },
            { do: <>Bring the <M>{r`E`}</M>’s to one side.</>, math: r`0.6E = 2.8 \;\Rightarrow\; E = \frac{2.8}{0.6} = \frac{14}{3} \approx 4.67` },
          ]}
          answer={<><M>{r`\frac{14}{3}`}</M> seconds.</>}
          check={<>The average try takes 2.8 seconds, and you need <M>{r`1/0.6 = \tfrac53`}</M> tries on average.{" "}
            <M>{r`2.8 \times \tfrac53 = \tfrac{14}3`}</M>.</>}
          trap={<>Writing <M>{r`0.3 \times 4`}</M> and forgetting the <M>E</M>. That gives 2.8, the time of one try, whether or not it
            worked.</>}
        />

        <Worked
          n={4}
          verify="49/24"
          title="The smallest of three dice"
          technique="add up 'at least k' instead of 'exactly k'"
          given={<>Three dice are rolled and you keep the smallest. What is its expected value?</>}
          read={<>A smallest value, so &ldquo;at least&rdquo; will be easy and &ldquo;exactly&rdquo; won&rsquo;t.</>}
          plan={<>Use the tail sum. The smallest is at least <M>k</M> when all three dice are.</>}
          steps={[
            { do: <>The smallest number <M>{r`m`}</M> is a count, so you can use the tail sum.</>, math: r`E[m] = P(m \ge 1) + P(m \ge 2) + \cdots + P(m \ge 6)` },
            { do: <>The smallest is at least <M>{r`k`}</M> exactly when all three dice show at least <M>{r`k`}</M>.</> },
            { do: <>One die shows at least <M>{r`k`}</M> with <M>{r`7 - k`}</M> of its 6 faces. For <M>{r`k = 5`}</M>, for example, that’s 5 and 6, so 2 faces.</>, math: r`P(m \ge k) = \left(\frac{7 - k}{6}\right)^3` },
            { do: <>Put in <M>{r`k = 1`}</M> to 6. On top you get the cubes of 6, 5, 4, 3, 2 and 1.</>, math: r`E[m] = \frac{216 + 125 + 64 + 27 + 8 + 1}{216}` },
            { do: <>Add up, and simplify.</>, math: r`\frac{441}{216} = \frac{49}{24} \approx 2.04` },
          ]}
          answer={<><M>{r`\frac{49}{24} \approx 2.04`}</M>.</>}
          check={<>By symmetry, the largest averages <M>{r`7 - \tfrac{49}{24} = \tfrac{119}{24} \approx 4.96`}</M>. With two dice it was
            4.47, and a third die can only push it up.</>}
          trap={<>Stopping the sum at <M>{r`k = 5`}</M>. The term for 6 is small and it&rsquo;s still there.</>}
        />

        <Proof title="why averages add, and why the tail sum works" color={LIME}>
          <p>
            <strong>Adding.</strong> Go back to the outcomes <M>{r`\omega`}</M>. Collecting outcomes by value doesn&rsquo;t change a sum, so{" "}
            <M>{r`E[X] = \sum_\omega X(\omega) P(\omega)`}</M>. Then
          </p>
          <MathBlock>{r`E[X + Y] = \sum_\omega \big(X(\omega) + Y(\omega)\big) P(\omega) = \sum_\omega X(\omega) P(\omega) + \sum_\omega Y(\omega) P(\omega) = E[X] + E[Y].`}</MathBlock>
          <p>Independence was never used, because nobody asked how <M>X</M> and <M>Y</M> are related. Both are read off the same
            outcome.</p>
          <p>
            <strong>The variance formula.</strong> <M>{r`\mu`}</M> is a constant, so
          </p>
          <MathBlock>{r`E[(X - \mu)^2] = E[X^2] - 2\mu E[X] + \mu^2 = E[X^2] - 2\mu^2 + \mu^2 = E[X^2] - \mu^2.`}</MathBlock>
          <p>A variance is an average of squares, so it&rsquo;s never negative. That proves <M>{r`E[X^2] \ge (E[X])^2`}</M> as well.</p>
          <p>
            <strong>Adding variances.</strong> Move both means to 0, which changes no variance. Then{" "}
            <M>{r`E[(X + Y)^2] = E[X^2] + E[Y^2] + 2E[XY]`}</M>. For independent <M>X</M> and <M>Y</M> the last term splits into{" "}
            <M>{r`2E[X]E[Y] = 0`}</M>. If they depend on each other, it can stay.
          </p>
          <p>
            <strong>The tail sum.</strong> A whole number <M>{r`X \ge 0`}</M> can be written as a count of the levels it reaches: one for every{" "}
            <M>{r`k \ge 1`}</M> with <M>{r`X \ge k`}</M>. Each level is an indicator, with average <M>{r`P(X \ge k)`}</M>. Averages add, and the
            formula is done.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Whether you can stay away from the mass function. If a question asks only for an average, there&rsquo;s nearly always a way to cut
          the thing into yes-or-no pieces, or to look one step ahead, and never find the distribution at all.
        </p>
        <Practice accent={LIME} problems={EXPECT_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/random-variables", label: "Random variables and their mass function" }}
          next={{ href: "/learn/math-foundations/binomial", label: "Uniform, Bernoulli and binomial" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: first-step thinking is the whole engine of{" "}
          <Link href="/learn/markov-decision-processes/bellman-expectation" style={link}>Bellman&rsquo;s equation</Link>, where a robot&rsquo;s
          value is one reward plus the average of where it lands.
        </p>
      </div>
    </article>
  );
}

const codeWait = `import random

# E0: average wait with nothing in hand. E1: with one red in hand.
# red, red:   E0 = 1 + 2/3 E0 + 1/3 E1      E1 = 1 + 2/3 E0
# bring the unknowns to the left, and solve
E0, E1 = np.linalg.solve([[1/3, -1/3], [-2/3, 1]], [1, 1])
print("red then red:  solved", round(E0, 4))

# red, blue:  E0 = 1 + 2/3 E0 + 1/3 E1      E1 = 1 + 1/3 E0 + 1/3 E1
E0, E1 = np.linalg.solve([[1/3, -1/3], [-1/3, 2/3]], [1, 1])
print("red then blue: solved", round(E0, 4))

def play(first, second):
    "draw stickers until first is followed by second, and count them"
    before = ""
    now = ""
    drawn = 0
    while not (before == first and now == second):
        before = now
        now = random.choice(["red", "blue", "green"])
        drawn = drawn + 1
    return drawn

random.seed(1)
games = 100_000
print("red then red:  played", sum(play("red", "red") for i in range(games)) / games)
print("red then blue: played", sum(play("red", "blue") for i in range(games)) / games)`;

const outWait = `red then red:  solved 12.0
red then blue: solved 9.0
red then red:  played 11.95392
red then blue: played 8.98578`;
