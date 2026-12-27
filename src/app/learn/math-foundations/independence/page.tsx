import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { SignedAreasLab } from "@/components/labs/SignedAreasLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { COVARIANCE_PROBLEMS } from "@/content/math/covariance";

export const metadata = {
  title: "Independence, covariance & correlation — Manifold",
  description:
    "Covariance says whether two variables rise together, and correlation says it without units. What scaling does to them, the variance of sums, differences and products, sums of normals, and why zero correlation doesn't mean independent. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function CovariancePage() {
  return (
    <article>
      <LessonHeader
        chips={["Probability", "Core idea"]}
        title={<>Independence, covariance &amp; correlation</>}
        intro={<>Every point lies exactly on the curve <M>{r`y = x^2`}</M>. Know <M>x</M> and you know <M>y</M> to the last digit. And the correlation between them can be exactly
          zero.</>}
      />

      <div className="lesson">
        <h2>Do they rise together?</h2>
        <p>
          Mark the average of <M>X</M> and the average of <M>Y</M>, and look at each pair from there. If both are above average, or both below, multiply the two distances and you get a
          positive number. If one is above and the other below, you get a negative one. The average of these products is the <strong>covariance</strong>:
        </p>
        <MathBlock>{r`\operatorname{Cov}(X, Y) = E\big[(X - \mu_X)(Y - \mu_Y)\big] = E[XY] - E[X]\,E[Y].`}</MathBlock>
        <p>
          Use the second form by hand. Positive means they tend to rise together, and negative that one rises as the other falls. Put <M>{r`Y = X`}</M> and it&rsquo;s the variance:{" "}
          <M>{r`\operatorname{Cov}(X, X) = \operatorname{Var}(X)`}</M>.
        </p>
        <p>
          Its size depends on the units, so nobody can say whether 40 is a lot. Divide by both standard deviations and the units cancel. That&rsquo;s the <strong>correlation</strong>:
        </p>
        <MathBlock>{r`\rho = \frac{\operatorname{Cov}(X, Y)}{\sigma_X\,\sigma_Y}, \qquad -1 \le \rho \le 1.`}</MathBlock>
        <p>It reaches 1 or −1 only if all the points lie on one straight line.</p>

        <PredictPrompt
          accent={LIME}
          prompt={<>Nine points on the curve <M>{r`y = x^2`}</M>, with <M>x</M> spread evenly from −2 to 2. What is their correlation?</>}
          options={["1, since y is fixed by x", "About 0.7", "Exactly 0", "−1"]}
          nudge="Locked in. The lab opens on just these points. Then slide them to the right."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Each point spans a rectangle to the two averages. Compare the areas of the two colours. Then slide the points along the parabola to the right, and do the same on the
            line.</>}
          insight={<>On the symmetric part of the parabola, every positive rectangle has a negative twin. The covariance is 0 although <M>y</M> depends on <M>x</M> completely. Move to one
            side and the same curve gives 0.98. Correlation sees only how well a <em>straight line</em> fits the stretch you&rsquo;re looking at.</>}
        >
          <SignedAreasLab />
        </LabFrame>

        <h2>Zero correlation is not independence</h2>
        <p>
          <strong>Independent</strong> means that knowing one tells you nothing at all about the other: every{" "}
          <Link href="/learn/math-foundations/joint-distributions" style={link}>joint probability</Link> is a product. Then <M>{r`E[XY] = E[X]E[Y]`}</M>, so the covariance is 0. The
          other direction fails, as the parabola shows. Points on a circle do the same.
        </p>
        <MathBlock>{r`\text{independent} \;\Longrightarrow\; \text{uncorrelated}, \qquad \text{uncorrelated} \;\not\Longrightarrow\; \text{independent}.`}</MathBlock>
        <p>There are two situations where zero correlation <em>is</em> enough:</p>
        <ul>
          <li>both variables take only two values each, such as yes-or-no indicators</li>
          <li>they&rsquo;re <em>jointly</em> normal, meaning that every combination <M>{r`aX + bY`}</M> is normal. Each being normal by itself isn&rsquo;t enough.</li>
        </ul>

        <h2>What scaling does</h2>
        <MathBlock>{r`\operatorname{Cov}(aX + b,\ cY + d) = ac\,\operatorname{Cov}(X, Y), \qquad \operatorname{Cov}(X + Y,\ Z) = \operatorname{Cov}(X, Z) + \operatorname{Cov}(Y, Z).`}</MathBlock>
        <p>
          Adding constants does nothing. Factors come out, and sums split, just as when you multiply out brackets. The correlation doesn&rsquo;t notice a change of units at all. It only
          flips its sign if you turn one variable upside down.
        </p>

        <h2>The variance of a sum</h2>
        <MathBlock>{r`\operatorname{Var}(aX + bY) = a^2\operatorname{Var}(X) + b^2\operatorname{Var}(Y) + 2ab\operatorname{Cov}(X, Y).`}</MathBlock>
        <p>
          It&rsquo;s the square of a sum, with covariances for the mixed products. For many variables, add all the variances, and twice the covariance of every pair. If they&rsquo;re
          uncorrelated, the variances just add.
        </p>

        <Callout color={LIME} title="The variance of a difference adds too">
          <p style={{ marginBottom: 0 }}>
            For independent <M>X</M> and <M>Y</M>, <M>{r`\operatorname{Var}(X - Y) = \operatorname{Var}(X) + \operatorname{Var}(Y)`}</M>, because{" "}
            <M>{r`(-1)^2 = 1`}</M>. Two unsteady numbers don&rsquo;t get steadier when you subtract them. In particular, two independent draws from the same distribution differ by a
            squared gap of <M>{r`2\sigma^2`}</M> on average. So you can measure a variance from gaps alone, without knowing the mean.
          </p>
        </Callout>

        <h2>Normals stay normal</h2>
        <p>
          If <M>X</M> and <M>Y</M> are independent and normal, every combination <M>{r`aX + bY + c`}</M> is normal as well. You only need its mean and variance, and then the{" "}
          <Link href="/learn/statistical-inference/the-standard-normal" style={link}>table of <M>{r`\Phi`}</M></Link>. To compare two of them, look at the difference:{" "}
          <M>{r`P(X > Y) = P(X - Y > 0)`}</M>.
        </p>

        <h2>The variance of a product</h2>
        <p>
          For independent variables, averages of products split: <M>{r`E[XY] = E[X]E[Y]`}</M> and <M>{r`E[X^2Y^2] = E[X^2]E[Y^2]`}</M>. Variances of products don&rsquo;t, so go back to
          the definition:
        </p>
        <MathBlock>{r`\operatorname{Var}(XY) = E[X^2]\,E[Y^2] - \big(E[X]\,E[Y]\big)^2.`}</MathBlock>
        <p>
          The covariance from a joint table, and then the variance of <M>{r`X + Y`}</M> in two ways: from the list of cases, and by the rule.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeCov} />
        <CodeOutput>{outCov}</CodeOutput>
        <p>
          The last two lines are the parabola again, over two different stretches. The rule <M>{r`y = x^2`}</M> is the same, and the correlation isn’t. It only sees how straight a pattern is.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="0.14, 0.344"
          title="From a table"
          technique="five averages, then two short formulas"
          given={<><M>X</M> is 0 or 1 and <M>Y</M> is 0, 1 or 2. The rows of the joint table are 0.2, 0.1, 0.1 for <M>{r`X = 0`}</M> and 0.1, 0.2, 0.3 for{" "}
            <M>{r`X = 1`}</M>. Find the covariance, and the correlation to three decimal places.</>}
          read={<>You need <M>{r`E[X], E[Y], E[XY]`}</M>, and the two variances for the second part.</>}
          plan={<>Totals first. In <M>{r`E[XY]`}</M> every cell with a zero drops out, so only two cells count.</>}
          parts={[
            {
              title: <>The covariance</>,
              steps: [
                { do: <>Find the average of <M>{r`X`}</M>. The second row adds up to <M>{r`0.1 + 0.2 + 0.3 = 0.6`}</M>.</>, math: r`E[X] = 0 \cdot 0.4 + 1 \cdot 0.6 = 0.6` },
                { do: <>Find the average of <M>{r`Y`}</M>. The column totals are 0.3, 0.3 and 0.4.</>, math: r`E[Y] = 0 \cdot 0.3 + 1 \cdot 0.3 + 2 \cdot 0.4 = 1.1` },
                { do: <>Find the average of the product. Every cell where <M>{r`X`}</M> or <M>{r`Y`}</M> is 0 adds nothing, so only two cells count.</>, math: r`E[XY] = 1 \cdot 1 \cdot 0.2 + 1 \cdot 2 \cdot 0.3 = 0.2 + 0.6 = 0.8` },
                { do: <>Put them into <M>{r`E[XY] - E[X]\,E[Y]`}</M>.</>, math: r`0.8 - 0.6 \cdot 1.1 = 0.8 - 0.66 = 0.14` },
              ],
              so: <>0.14</>,
            },
            {
              title: <>The correlation</>,
              steps: [
                { do: <>You need both variances. <M>{r`X`}</M> is 0 or 1, so its square is <M>{r`X`}</M> itself.</>, math: r`\operatorname{Var}(X) = 0.6 - 0.6^2 = 0.24` },
                { do: <>For <M>{r`Y`}</M>, average the squares 0, 1 and 4.</>, math: r`E[Y^2] = 1 \cdot 0.3 + 4 \cdot 0.4 = 1.9` },
                { do: <>Subtract the square of its mean.</>, math: r`\operatorname{Var}(Y) = 1.9 - 1.1^2 = 1.9 - 1.21 = 0.69` },
                { do: <>Divide the covariance by both standard deviations.</>, math: r`\frac{0.14}{\sqrt{0.24}\,\sqrt{0.69}} = \frac{0.14}{0.40694} = 0.344` },
              ],
              so: <>0.344</>,
            },
          ]}
          answer={<>0.14 and 0.344.</>}
          check={<><M>{r`E[Y \mid X = 0] = 0.75`}</M> and <M>{r`E[Y \mid X = 1] = \tfrac43`}</M>, which does rise. And the difference times{" "}
            <M>{r`\operatorname{Var}(X)`}</M> is <M>{r`0.583 \times 0.24 = 0.14`}</M>.</>}
          trap={<>Stopping at <M>{r`E[XY] = 0.8`}</M>. That&rsquo;s positive for nearly any variables that aren&rsquo;t negative. It means something only after you subtract the
            product of the averages.</>}
        />

        <Worked
          n={2}
          verify="13, 37, 76"
          title="Two variables that pull against each other"
          technique="covariance from the correlation, then square the combination"
          given={<><M>X</M> and <M>Y</M> have standard deviations 3 and 4, and correlation −0.5. Find the variances of <M>{r`X + Y`}</M>, <M>{r`X - Y`}</M> and{" "}
            <M>{r`2X - Y`}</M>.</>}
          read={<>Everything is there except the covariance itself.</>}
          plan={<>Get the covariance first. Then expand each one like a squared bracket.</>}
          steps={[
            { do: <>The correlation is the covariance divided by both standard deviations. Turn that round.</>, math: r`\operatorname{Cov}(X, Y) = -0.5 \times 3 \times 4 = -6` },
            { do: <>The variances are the squared standard deviations.</>, math: r`\operatorname{Var}(X) = 3^2 = 9, \qquad \operatorname{Var}(Y) = 4^2 = 16` },
            { do: <>For <M>{r`X + Y`}</M>, add both variances and twice the covariance.</>, math: r`9 + 16 + 2 \cdot (-6) = 25 - 12 = 13` },
            { do: <>For <M>{r`X - Y`}</M>, the mixed term changes its sign.</>, math: r`9 + 16 - 2 \cdot (-6) = 25 + 12 = 37` },
            { do: <>For <M>{r`2X - Y`}</M>, the factor in front of <M>{r`\operatorname{Var}(X)`}</M> is <M>{r`2^2 = 4`}</M>, and the mixed term has <M>{r`2 \cdot 2 \cdot (-1) = -4`}</M>.</>, math: r`4 \cdot 9 + 16 - 4 \cdot (-6) = 36 + 16 + 24 = 76` },
          ]}
          answer={<>13, 37 and 76.</>}
          check={<>Sum and difference together must give <M>{r`2(9 + 16) = 50`}</M>, whatever the covariance. <M>{r`13 + 37 = 50`}</M>.</>}
          trap={<>Forgetting to square the factor: <M>{r`2 \times 9`}</M> instead of <M>{r`4 \times 9`}</M>.</>}
        />

        <Worked
          n={3}
          verify="0.1587, 0.0228"
          title="Which train is faster?"
          technique="the difference and the sum are normal too"
          given={<>Train A takes a normal time with mean 50 and standard deviation 3 minutes, and train B one with mean 45 and standard deviation 4, independently. What is the chance that B
            takes longer than A? That the two times add to more than 105? Give four decimal places.</>}
          read={<>Two normal variables, and one question about their difference and one about their sum.</>}
          plan={<>Find the mean and variance of each combination. Variances add in both cases.</>}
          parts={[
            {
              title: <>B takes longer than A</>,
              steps: [
                { do: <>“B longer than A” says that the difference <M>{r`B - A`}</M> is above 0. So look at the difference. It’s normal too.</> },
                { do: <>Its mean is the difference of the means.</>, math: r`45 - 50 = -5` },
                { do: <>Its variance is the <em>sum</em> of the variances.</>, math: r`3^2 + 4^2 = 9 + 16 = 25` },
                { do: <>So its standard deviation is <M>{r`\sqrt{25} = 5`}</M>. How many of these does 0 lie above the mean?</>, math: r`z = \frac{0 - (-5)}{5} = 1` },
                { do: <>Look up the chance of being more than 1 standard deviation above.</>, math: r`1 - \Phi(1) = 1 - 0.8413 = 0.1587` },
              ],
              so: <>0.1587</>,
            },
            {
              title: <>Together more than 105 minutes</>,
              steps: [
                { do: <>Now look at the sum. The means add, and the variances add again.</>, math: r`50 + 45 = 95, \qquad \sqrt{9 + 16} = 5` },
                { do: <>How far above the mean is 105?</>, math: r`z = \frac{105 - 95}{5} = 2` },
                { do: <>Look it up.</>, math: r`1 - \Phi(2) = 1 - 0.9772 = 0.0228` },
              ],
              so: <>0.0228</>,
            },
          ]}
          answer={<>0.1587 and 0.0228.</>}
          check={<>B is faster on average, so it should be slower less than half the time.</>}
          trap={<>Adding the standard deviations to get 7. Only variances add.</>}
        />

        <Worked
          n={4}
          verify="29, 3"
          title="A product of independent variables"
          technique="turn everything into averages of squares"
          given={<><M>X</M> and <M>Y</M> are independent. <M>X</M> has mean 2 and variance 1, and <M>Y</M> has mean 3 and variance 4. Find{" "}
            <M>{r`\operatorname{Var}(XY)`}</M> and <M>{r`\operatorname{Cov}(X, XY)`}</M>.</>}
          read={<><M>X</M> and <M>{r`XY`}</M> are certainly not independent of each other.</>}
          plan={<>First <M>{r`E[X^2] = 1 + 4 = 5`}</M> and <M>{r`E[Y^2] = 4 + 9 = 13`}</M>. Then use the definitions.</>}
          parts={[
            {
              title: <>First, the means of the squares</>,
              steps: [
                { do: <>The variance is <M>{r`E[X^2] - E[X]^2`}</M>. Turn that round for <M>{r`X`}</M>, and then for <M>{r`Y`}</M>.</>, math: r`\begin{aligned}E[X^2] &= 1 + 2^2 = 5\\ E[Y^2] &= 4 + 3^2 = 13\end{aligned}` },
              ],
            },
            {
              title: <>The variance of the product</>,
              steps: [
                { do: <><M>{r`X`}</M> and <M>{r`Y`}</M> are independent, so averages of products split. That goes for the squares as well.</>, math: r`E[X^2Y^2] = 5 \cdot 13 = 65, \qquad E[XY] = 2 \cdot 3 = 6` },
                { do: <>Mean of the square, minus the square of the mean.</>, math: r`\operatorname{Var}(XY) = 65 - 6^2 = 65 - 36 = 29` },
              ],
              so: <>29</>,
            },
            {
              title: <>The covariance of X and XY</>,
              steps: [
                { do: <>Use <M>{r`E[X \cdot XY] - E[X] \cdot E[XY]`}</M>. The first product is <M>{r`X^2Y`}</M>.</>, math: r`E[X^2Y] = E[X^2] \cdot E[Y] = 5 \cdot 3 = 15` },
                { do: <>The second part is</>, math: r`E[X] \cdot E[XY] = 2 \cdot 6 = 12` },
                { do: <>Subtract.</>, math: r`15 - 12 = 3` },
              ],
              so: <>3</>,
            },
          ]}
          answer={<>29 and 3.</>}
          check={<>The second is <M>{r`\operatorname{Var}(X)\,E[Y] = 1 \times 3`}</M>. If <M>Y</M> were always 3, then <M>{r`XY = 3X`}</M>, and that&rsquo;s exactly what you&rsquo;d
            expect.</>}
          trap={<>Multiplying the variances: <M>{r`1 \times 4 = 4`}</M>. That&rsquo;s right only when both means are 0.</>}
        />

        <Proof title="why the correlation stays between −1 and 1" color={LIME}>
          <p>Standardise both variables: <M>{r`U = (X - \mu_X)/\sigma_X`}</M> and <M>{r`V = (Y - \mu_Y)/\sigma_Y`}</M>. Each has variance 1, and their covariance is{" "}
            <M>{r`\rho`}</M>. A variance is never negative, so</p>
          <MathBlock>{r`0 \le \operatorname{Var}(U + V) = 2 + 2\rho, \qquad 0 \le \operatorname{Var}(U - V) = 2 - 2\rho.`}</MathBlock>
          <p>
            The first gives <M>{r`\rho \ge -1`}</M> and the second <M>{r`\rho \le 1`}</M>. If <M>{r`\rho = 1`}</M>, then <M>{r`U - V`}</M> has variance 0. So <M>{r`U = V`}</M> with
            certainty, and that&rsquo;s a straight line with a rising slope.
          </p>
          <p>
            <strong>Two values each.</strong> Let <M>X</M> and <M>Y</M> be 0 or 1. Then <M>{r`E[XY] = P(X = 1, Y = 1)`}</M>, so zero covariance says that this one cell is the product of
            its totals. In a 2 by 2 table the totals then fix the other three cells, and those are products as well. Any two values can be moved to 0 and 1 without changing whether the
            covariance is 0.
          </p>
          <p>
            <strong>Why uncorrelated isn&rsquo;t enough for two normals.</strong> Let <M>X</M> be standard normal, flip a fair coin, and let <M>{r`Y = X`}</M> or{" "}
            <M>{r`Y = -X`}</M>. <M>Y</M> is normal and the covariance is 0. But <M>{r`|Y| = |X|`}</M> always, so they&rsquo;re as dependent as can be. And{" "}
            <M>{r`X + Y`}</M> is 0 half the time, which no normal variable is.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Covariance as a tool for sums you can&rsquo;t otherwise handle. Look for a total that&rsquo;s constant, for terms that all look alike, or for the one combination that must not have
          a negative variance.
        </p>
        <Practice accent={LIME} problems={COVARIANCE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/conditional-expectation", label: "Conditional expectation and variance" }}
          next={{ href: "/learn/math-foundations/gaussian", label: "The Gaussian, up close" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: put all pairwise covariances in a grid and you have the <Link href="/learn/pca/centering-and-covariance" style={link}>covariance matrix</Link> that PCA works on.
          PCA makes its components uncorrelated. That doesn&rsquo;t make them independent.
        </p>
      </div>
    </article>
  );
}

const codeCov = `# the joint table: X = 0 or 1 down, Y = 0, 1, 2 across
table = [[0.2, 0.1, 0.1],
         [0.1, 0.2, 0.3]]

# averages: each value times its chance, added up over all six cells
mean_x = mean_y = mean_xy = mean_xx = mean_yy = mean_sum_squared = 0
for x in [0, 1]:
    for y in [0, 1, 2]:
        chance = table[x][y]
        mean_x = mean_x + x * chance
        mean_y = mean_y + y * chance
        mean_xy = mean_xy + x * y * chance
        mean_xx = mean_xx + x**2 * chance
        mean_yy = mean_yy + y**2 * chance
        mean_sum_squared = mean_sum_squared + (x + y)**2 * chance

covariance = mean_xy - mean_x * mean_y
var_x = mean_xx - mean_x**2
var_y = mean_yy - mean_y**2
print("covariance: ", round(covariance, 4))
print("correlation:", round(covariance / math.sqrt(var_x * var_y), 4))

listed = mean_sum_squared - (mean_x + mean_y)**2
print("variance of X + Y, listed:     ", round(listed, 4))
print("variance of X + Y, by the rule:", round(var_x + var_y + 2 * covariance, 4))

# a parabola, over two stretches
x = np.linspace(1, 5, 9)
print("y = x^2 from 1 to 5:  correlation", round(np.corrcoef(x, x**2)[0, 1], 3))
x = np.linspace(-2, 2, 9)
print("y = x^2 from -2 to 2: correlation", abs(round(np.corrcoef(x, x**2)[0, 1], 3)))`;

const outCov = `covariance:  0.14
correlation: 0.344
variance of X + Y, listed:      1.21
variance of X + Y, by the rule: 1.21
y = x^2 from 1 to 5:  correlation 0.983
y = x^2 from -2 to 2: correlation 0.0`;
