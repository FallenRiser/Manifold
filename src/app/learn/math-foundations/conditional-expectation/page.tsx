import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { TwoGroupsLab } from "@/components/labs/TwoGroupsLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { CONDITIONAL_PROBLEMS } from "@/content/math/conditional";

export const metadata = {
  title: "Conditional expectation and variance — Manifold",
  description:
    "Average inside each case first, then average the averages. The total expectation rule, why spread has two sources, and how to handle a random number of random things. A lab with two groups, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function ConditionalExpectationPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Probability", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 50 minutes, and the practice is most of it"
        title={<>Conditional expectation and variance</>}
        intro={<>A shop can&rsquo;t say how many customers will come tomorrow, or what each one will spend. It still wants to know what to expect in the till, and how
          far off that could be.</>}
      />

      <div className="lesson">
        <h2>An average for each case</h2>
        <p>
          Once you know <M>{r`X = x`}</M>, <M>Y</M> has a new distribution: one row of the{" "}
          <Link href="/learn/math-foundations/joint-distributions" style={link}>joint table</Link>, or one slice of the density. Its average is the{" "}
          <strong>conditional expectation</strong>:
        </p>
        <MathBlock>{r`E[Y \mid X = x] = \sum_y y\,P(Y = y \mid X = x) \qquad\text{or}\qquad \int y\,f(y \mid x)\,dy.`}</MathBlock>
        <p>
          It&rsquo;s the ordinary average, taken in a smaller world. The variance of <M>Y</M> in that world is <M>{r`\operatorname{Var}(Y \mid X = x)`}</M>.
        </p>

        <h2>Average the averages</h2>
        <p>
          70% of visitors come on a phone and spend 12 on average. The rest spend 20. The overall average is <M>{r`0.7 \times 12 + 0.3 \times 20 = 14.4`}</M>. You did that
          without thinking, and it&rsquo;s one of the strongest rules in probability:
        </p>
        <MathBlock>{r`E[Y] = \sum_x E[Y \mid X = x]\,P(X = x), \qquad\text{in short}\qquad E[Y] = E\big[E[Y \mid X]\big].`}</MathBlock>
        <p>
          This is the <strong>total expectation rule</strong>. Use it whenever something random happens in two stages. Pick <M>X</M> so that, once it&rsquo;s known, the rest is easy.{" "}
          <Link href="/learn/math-foundations/expectation-and-variance" style={link}>First-step thinking</Link> was this rule with <M>X</M> as the first step.
        </p>
        <p>
          <strong>What you know comes out.</strong> Once <M>X</M> is known, it&rsquo;s a constant, and so is any function of it. Constants leave an average:
        </p>
        <MathBlock>{r`E[XY \mid X] = X\,E[Y \mid X], \qquad\text{so}\qquad E[XY] = E\big[X\,E[Y \mid X]\big].`}</MathBlock>
        <p>That gives you <M>{r`E[XY]`}</M> without a joint table, whenever you know how <M>Y</M> behaves for each <M>x</M>.</p>

        <Callout color={LIME} title={<>E[Y | X = 2] is a number. E[Y | X] is a random variable</>}>
          <p style={{ marginBottom: 0 }}>
            Before you know <M>X</M>, you don&rsquo;t know which average you&rsquo;ll get, so <M>{r`E[Y \mid X]`}</M> is itself random. It&rsquo;s a function of <M>X</M>: with{" "}
            <M>{r`E[Y \mid X = x] = 3x + 1`}</M>, it&rsquo;s <M>{r`3X + 1`}</M>. That&rsquo;s why you can take its average, and its variance too. Any answer to &ldquo;find{" "}
            <M>{r`E[Y \mid X]`}</M>&rdquo; may contain <M>X</M> and never <M>Y</M>.
          </p>
        </Callout>

        <h2>Spread has two sources</h2>
        <PredictPrompt
          accent={LIME}
          prompt={<>Two equally large classes take a test. One averages 50 and the other 70, and in each the standard deviation is 5. What is the standard deviation of all the
            scores together?</>}
          options={["5", "About 7", "About 11", "About 25"]}
          nudge="Locked in. Set the lab to 20 points apart with a spread of 5 inside each class."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Move the classes apart and watch which part of the bar grows. Then bring them together until the other part is all that&rsquo;s left. Last, make one class much
            smaller than the other.</>}
          insight={<>Scores differ for two reasons: people in one class differ, and the classes differ. The two <em>variances</em> add up exactly:{" "}
            <M>{r`25 + 100 = 125`}</M>, and <M>{r`\sqrt{125} = 11.2`}</M>. The standard deviations don&rsquo;t add. That&rsquo;s why variance is worth having.</>}
        >
          <TwoGroupsLab />
        </LabFrame>

        <MathBlock>{r`\operatorname{Var}(Y) = \underbrace{E\big[\operatorname{Var}(Y \mid X)\big]}_{\text{average spread inside the cases}} + \underbrace{\operatorname{Var}\big(E[Y \mid X]\big)}_{\text{spread between their averages}}`}</MathBlock>
        <p>
          This is the <strong>total variance rule</strong>. Forgetting the second part is the usual mistake. If <M>X</M> tells you nothing about the average of <M>Y</M>, the second part is
          0. If <M>X</M> fixes <M>Y</M> completely, the first part is 0.
        </p>

        <h2>A random number of random things</h2>
        <p>
          Now the shop. <M>N</M> customers come, and each spends an amount with mean <M>{r`\mu`}</M> and variance <M>{r`\sigma^2`}</M>, independently of the others and of{" "}
          <M>N</M>. Condition on <M>N</M>. With <M>n</M> customers the total has mean <M>{r`n\mu`}</M> and variance <M>{r`n\sigma^2`}</M>. Feed that into the two rules:
        </p>
        <MathBlock>{r`E[S] = E[N]\,\mu, \qquad \operatorname{Var}(S) = E[N]\,\sigma^2 + \operatorname{Var}(N)\,\mu^2.`}</MathBlock>
        <p>
          The first part comes from customers being different, and the second from not knowing how many there will be. Often the second is the larger.
        </p>

        <h2>The best guess you can make</h2>
        <p>
          You see <M>X</M> and have to predict <M>Y</M>. If a miss costs the square of its size, no function of <M>X</M> does better than{" "}
          <M>{r`E[Y \mid X]`}</M>. The squared error that remains on average is the first part of the variance rule, and nothing can remove it. This is what every regression model is
          trying to find.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeCond} />
        <CodeOutput>{outCond}</CodeOutput>
        <p>The computer listed every case for a shop with a small number of customers. Both rules come out exactly.</p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2.25, 5/3, 1.9"
          title="Row by row"
          technique="average each row, then weigh the rows"
          given={<><M>X</M> is 0 or 1 and <M>Y</M> is 1, 2 or 3. The rows of the joint table are 0.1, 0.1, 0.2 for <M>{r`X = 0`}</M> and 0.3, 0.2, 0.1 for{" "}
            <M>{r`X = 1`}</M>. Find <M>{r`E[Y \mid X = 0]`}</M>, <M>{r`E[Y \mid X = 1]`}</M> and <M>{r`E[Y]`}</M>.</>}
          read={<>Two averages in smaller worlds, and one in the whole.</>}
          plan={<>The row totals are 0.4 and 0.6. Divide by them, and use them as weights at the end.</>}
          steps={[
            { math: r`E[Y \mid X = 0] = \frac{1(0.1) + 2(0.1) + 3(0.2)}{0.4} = \frac{0.9}{0.4} = 2.25`, why: <>The first row, rescaled.</> },
            { math: r`E[Y \mid X = 1] = \frac{0.3 + 0.4 + 0.3}{0.6} = \frac53`, why: <>The second row.</> },
            { math: r`E[Y] = 0.4(2.25) + 0.6\left(\tfrac53\right) = 0.9 + 1 = 1.9`, why: <>Total expectation. The divisions cancel.</> },
          ]}
          answer={<>2.25, <M>{r`\tfrac53`}</M> and 1.9.</>}
          check={<>From the column totals 0.4, 0.3, 0.3: <M>{r`0.4 + 0.6 + 0.9 = 1.9`}</M>.</>}
          trap={<>Averaging 2.25 and 1.67 as if the rows were equally likely. That gives 1.96.</>}
        />

        <Worked
          n={2}
          verify="3/4, 3/4, 1/2"
          title="Slices of a triangle"
          technique="find the slice's density, average it, and use the rule for the whole"
          given={<>The joint density is <M>{r`6x`}</M> on <M>{r`0 < x < y < 1`}</M>. Find <M>{r`E[Y \mid X = \tfrac12]`}</M>. Then find <M>{r`E[Y]`}</M>, and get{" "}
            <M>{r`E[X]`}</M> from it without another double integral.</>}
          read={<>From the last page: <M>{r`f_Y(y) = 3y^2`}</M>, <M>{r`f_X(x) = 6x(1-x)`}</M> and <M>{r`f(x \mid y) = 2x/y^2`}</M>.</>}
          plan={<>Given <M>x</M>, the density doesn&rsquo;t change along the slice, so <M>Y</M> is uniform there. For <M>{r`E[X]`}</M>, average{" "}
            <M>{r`E[X \mid Y]`}</M>.</>}
          steps={[
            { math: r`Y \mid X = \tfrac12 \text{ is uniform on } \tfrac12 \text{ to } 1 \;\Rightarrow\; \tfrac34`, why: <>The middle of the slice.</> },
            { math: r`E[Y] = \int_0^1 y \cdot 3y^2\,dy = \tfrac34`, why: <>From the marginal.</> },
            { math: r`E[X \mid Y = y] = \int_0^y x \cdot \frac{2x}{y^2}\,dx = \tfrac23 y \;\Rightarrow\; E[X] = \tfrac23\,E[Y] = \tfrac12`, why: <>So <M>{r`E[X \mid Y] = \tfrac23Y`}</M>, and averages carry constants along.</> },
          ]}
          answer={<><M>{r`\tfrac34`}</M>, <M>{r`\tfrac34`}</M> and <M>{r`\tfrac12`}</M>.</>}
          check={<><M>{r`6x(1 - x)`}</M> is symmetric about <M>{r`\tfrac12`}</M>, so <M>{r`E[X] = \tfrac12`}</M>.</>}
          trap={<>Leaving the answer to <M>{r`E[X \mid Y]`}</M> with an <M>x</M> in it. The <M>x</M> was integrated away. Only <M>Y</M> may remain.</>}
        />

        <Worked
          n={3}
          verify="400, 5000, 70.71"
          title="The shop"
          technique="condition on how many there are"
          given={<>The number of customers is Poisson with mean 50. Each spends an amount with mean 8 and standard deviation 6, independently. Find the mean, the variance and the standard
            deviation (two decimal places) of the day&rsquo;s takings.</>}
          read={<>A random number of random things.</>}
          plan={<>For a Poisson count, <M>{r`\operatorname{Var}(N) = E[N] = 50`}</M>.</>}
          steps={[
            { math: r`E[S] = 50 \times 8 = 400`, why: <>Customers times average spend.</> },
            { math: r`\operatorname{Var}(S) = 50 \times 36 + 50 \times 64 = 1800 + 3200 = 5000`, why: <>Different customers, plus an uncertain number of them.</> },
            { math: r`\sqrt{5000} = 70.71`, why: <>Back in money.</> },
          ]}
          answer={<>400, 5000 and 70.71.</>}
          check={<>For a Poisson count the two parts combine into <M>{r`E[N]\,E[\text{spend}^2] = 50 \times (36 + 64) = 5000`}</M>.</>}
          trap={<>Writing <M>{r`50 \times 36`}</M> and stopping. That&rsquo;s the spread for <em>exactly</em> 50 customers, and it gives 42 instead of 71.</>}
        />

        <Worked
          n={4}
          verify="14, 30"
          title="A mixture of two sources"
          technique="average the variances, then add the variance of the averages"
          given={<>60% of the rows in a file come from sensor A, with mean 10 and variance 4. The rest come from sensor B, with mean 20 and variance 9. Find the mean and the variance of
            the whole column.</>}
          read={<>Two stages: which sensor, then what it reads.</>}
          plan={<>Both rules, with <M>X</M> as the sensor.</>}
          steps={[
            { math: r`E[Y] = 0.6(10) + 0.4(20) = 14`, why: <>Total expectation.</> },
            { math: r`\text{inside: } 0.6(4) + 0.4(9) = 6`, why: <>The average of the two variances.</> },
            { math: r`\text{between: } 0.6(10 - 14)^2 + 0.4(20 - 14)^2 = 9.6 + 14.4 = 24`, why: <>How far the two averages lie from 14.</> },
            { math: r`\operatorname{Var}(Y) = 6 + 24 = 30`, why: <>Four fifths of the spread is just which sensor it was.</> },
          ]}
          answer={<>14 and 30.</>}
          check={<>With <M>{r`E[Y^2]`}</M>: <M>{r`0.6(104) + 0.4(409) = 226`}</M>, and <M>{r`226 - 196 = 30`}</M>.</>}
          trap={<>Answering 6. A mixture is always more spread out than its average part, unless the parts have the same mean.</>}
        />

        <Proof title="both rules, and the best guess" color={LIME}>
          <p><strong>Total expectation.</strong> Write the conditional average out and swap the sums:</p>
          <MathBlock>{r`\sum_x P(X = x) \sum_y y\,\frac{p(x, y)}{P(X = x)} = \sum_y y \sum_x p(x, y) = \sum_y y\,P(Y = y) = E[Y].`}</MathBlock>
          <p>
            <strong>Total variance.</strong> In each case <M>{r`E[Y^2 \mid X] = \operatorname{Var}(Y \mid X) + E[Y \mid X]^2`}</M>. Average that over <M>X</M>, and subtract{" "}
            <M>{r`E[Y]^2 = \big(E[E[Y \mid X]]\big)^2`}</M>:
          </p>
          <MathBlock>{r`E[Y^2] - E[Y]^2 = E\big[\operatorname{Var}(Y \mid X)\big] + \underbrace{E\big[E[Y \mid X]^2\big] - \big(E[E[Y \mid X]]\big)^2}_{\operatorname{Var}(E[Y \mid X])}.`}</MathBlock>
          <p>
            <strong>The best guess.</strong> Let <M>{r`m(X) = E[Y \mid X]`}</M>, and let <M>{r`g(X)`}</M> be any other guess. Split the miss as{" "}
            <M>{r`Y - g = (Y - m) + (m - g)`}</M> and square. Given <M>X</M>, the second bracket is a constant and the first averages 0, so the cross term is gone:
          </p>
          <MathBlock>{r`E\big[(Y - g(X))^2\big] = E\big[(Y - m(X))^2\big] + E\big[(m(X) - g(X))^2\big].`}</MathBlock>
          <p>The last term is never negative, and it&rsquo;s 0 only for <M>{r`g = m`}</M>.</p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Choosing what to condition on. With the right choice each of these is two short lines, and with the wrong one it&rsquo;s a long sum. Ask: what would I need to know for the rest to be
          easy?
        </p>
        <Practice accent={LIME} problems={CONDITIONAL_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/joint-distributions", label: <>← Two variables at once</> }}
          next={{ href: "/learn/math-foundations/independence", label: <>Next up · Independence, covariance &amp; correlation →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: the split into &ldquo;inside&rdquo; and &ldquo;between&rdquo; is how a{" "}
          <Link href="/learn/decision-trees/regression-trees" style={link}>regression tree</Link> chooses where to cut. The best cut leaves the least spread inside.
        </p>
      </div>
    </article>
  );
}

const codeCond = `from itertools import product

count = {0: 0.2, 1: 0.5, 2: 0.3}                 # how many customers
spend = {2: 0.25, 4: 0.5, 10: 0.25}              # what each one spends

mean = lambda p: sum(v * w for v, w in p.items())
var = lambda p: sum(v * v * w for v, w in p.items()) - mean(p) ** 2

total = {}                                       # every possible day, with its chance
for n, pn in count.items():
    for basket in product(spend, repeat=n):
        chance = pn * math.prod(spend[b] for b in basket)
        total[sum(basket)] = total.get(sum(basket), 0) + chance

print("listed:   mean", round(mean(total), 4), "  variance", round(var(total), 4))
print("by rule:  mean", round(mean(count) * mean(spend), 4),
      "  variance", round(mean(count) * var(spend) + var(count) * mean(spend) ** 2, 4))`;

const outCond = `listed:   mean 5.5   variance 22.15
by rule:  mean 5.5   variance 22.15`;
