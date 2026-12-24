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
        chips={[{ label: "Probability", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 55 minutes, and the practice is most of it"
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
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeCov} />
        <CodeOutput>{outCov}</CodeOutput>
        <p>The third line is the parabola again, over two different stretches. The rule is the same and the correlation isn&rsquo;t.</p>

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
          steps={[
            { math: r`E[X] = 0.6, \qquad E[Y] = 0.3 + 2(0.4) = 1.1, \qquad E[XY] = 1(0.2) + 2(0.3) = 0.8`, why: <>Column totals 0.3, 0.3, 0.4.</> },
            { math: r`\operatorname{Cov} = 0.8 - 0.6 \times 1.1 = 0.14`, why: <>Positive: larger <M>X</M> goes with larger <M>Y</M>.</> },
            { math: r`\operatorname{Var}(X) = 0.24, \qquad \operatorname{Var}(Y) = 1.9 - 1.21 = 0.69`, why: <><M>{r`E[Y^2] = 0.3 + 4(0.4) = 1.9`}</M>.</> },
            { math: r`\rho = \frac{0.14}{\sqrt{0.24 \times 0.69}} = 0.344`, why: <>A mild tendency.</> },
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
            { math: r`\operatorname{Cov} = -0.5 \times 3 \times 4 = -6`, why: <>Turn the definition of <M>{r`\rho`}</M> round.</> },
            { math: r`\operatorname{Var}(X + Y) = 9 + 16 + 2(-6) = 13`, why: <>They partly cancel each other.</> },
            { math: r`\operatorname{Var}(X - Y) = 9 + 16 - 2(-6) = 37`, why: <>Subtracting undoes the cancelling.</> },
            { math: r`\operatorname{Var}(2X - Y) = 4(9) + 16 - 4(-6) = 76`, why: <><M>{r`2ab = 2 \cdot 2 \cdot (-1) = -4`}</M>.</> },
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
          steps={[
            { math: r`B - A:\ \text{mean } -5,\ \text{variance } 9 + 16 = 25`, why: <>Standard deviation 5, not 7 and not 1.</> },
            { math: r`P(B - A > 0) = P(Z > 1) = 1 - \Phi(1) = 0.1587`, why: <>0 lies one standard deviation above −5.</> },
            { math: r`A + B:\ \text{mean } 95,\ \text{standard deviation } 5, \quad P(Z > 2) = 0.0228`, why: <>105 lies two above 95.</> },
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
          steps={[
            { math: r`\operatorname{Var}(XY) = 5 \times 13 - (2 \times 3)^2 = 65 - 36 = 29`, why: <>Averages of products split.</> },
            { math: r`\operatorname{Cov}(X, XY) = E[X^2]\,E[Y] - E[X] \cdot E[X]\,E[Y] = 15 - 12 = 3`, why: <><M>{r`E[X \cdot XY] = E[X^2]E[Y]`}</M>.</> },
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
          prev={{ href: "/learn/math-foundations/conditional-expectation", label: <>← Conditional expectation and variance</> }}
          next={{ href: "/learn/math-foundations/gaussian", label: <>Next up · The Gaussian, up close →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: put all pairwise covariances in a grid and you have the <Link href="/learn/pca/centering-and-covariance" style={link}>covariance matrix</Link> that PCA works on.
          PCA makes its components uncorrelated. That doesn&rsquo;t make them independent.
        </p>
      </div>
    </article>
  );
}

const codeCov = `p = np.array([[0.2, 0.1, 0.1],            # X = 0 or 1 down, Y = 0, 1, 2 across
              [0.1, 0.2, 0.3]])
x, y = np.array([[0], [1]]), np.array([[0, 1, 2]])
E = lambda g: float((g * p).sum())        # the average of any function of X and Y

cov = E(x * y) - E(x) * E(y)
var_x, var_y = E(x**2) - E(x)**2, E(y**2) - E(y)**2
print("covariance:", round(cov, 4), "  correlation:", round(cov / math.sqrt(var_x * var_y), 4))
print("variance of X + Y, listed:", round(E((x + y)**2) - E(x + y)**2, 4), "  by the rule:", round(var_x + var_y + 2 * cov, 4))

for left, right in ((-2, 2), (1, 5)):
    t = np.linspace(left, right, 9)
    print(f"y = x^2 from {left} to {right}: correlation {abs(round(np.corrcoef(t, t**2)[0, 1], 3))}")`;

const outCov = `covariance: 0.14   correlation: 0.344
variance of X + Y, listed: 1.21   by the rule: 1.21
y = x^2 from -2 to 2: correlation 0.0
y = x^2 from 1 to 5: correlation 0.983`;
