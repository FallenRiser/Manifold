import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { DensityLab } from "@/components/labs/DensityLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { DENSITY_PROBLEMS } from "@/content/math/densities";

export const metadata = {
  title: "Density: probability as area — Manifold",
  description:
    "When a variable can be any number, single values have probability zero and areas take over. What a density's height means, going between a density and its CDF, means and medians by integration, and the density of a function of X. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function DensitiesPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Probability", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 50 minutes, and the practice is most of it"
        title={<>Density: probability as area</>}
        intro={<>A bus comes some time in the next hour, every moment equally likely. The chance that it comes at exactly 20 minutes past, to the
          last decimal, is zero. Yet it will come at some moment, and that moment also had chance zero.</>}
      />

      <div className="lesson">
        <h2>Chance per minute, not chance</h2>
        <p>
          With endlessly many possible values, asking for one of them is the wrong question. Ask for a <em>range</em>. The bus comes between 20 and
          25 past with probability <M>{r`\tfrac5{60}`}</M>. Halve the range and you halve the chance. So what stays fixed is chance <em>per
          minute</em>: <M>{r`\tfrac1{60}`}</M>.
        </p>
        <p>
          That&rsquo;s a <strong>density</strong>. If some moments are likelier than others, the density changes from place to place, and it
          becomes a curve <M>{r`f(x)`}</M>. Probability is the area under it:
        </p>
        <MathBlock>{r`P(a \le X \le b) = \int_a^b f(x)\,dx.`}</MathBlock>
        <p>
          Two rules, as for a <Link href="/learn/math-foundations/random-variables" style={link}>mass function</Link>:{" "}
          <strong>never negative, and a total area of 1</strong>. A range of width zero has area zero, so a single value never matters. That means{" "}
          <M>{r`\le`}</M> and <M>{r`<`}</M> give the same answer here, which was not true for dice.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<><M>X</M> lies between 0 and 1 with density <M>{r`f(x) = 2x`}</M>. At 0.9 the density is 1.8. About how likely is it that{" "}
            <M>X</M> lands between 0.89 and 0.91?</>}
          options={["1.8", "0.9", "0.036", "0.018"]}
          nudge="Locked in. Choose “rising: 2x” in the lab, with the window at 0.90, and make it about 0.02 wide."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Stay on the hill and shrink the window around 0.5. The chance falls towards zero. Watch what the chance <em>divided by the
            width</em> does instead. Then try the rising line, and the narrow box, whose density is 5.</>}
          insight={<>The chance vanishes with the width. Their ratio goes from 1.42 up to 1.5, and that&rsquo;s the height of the hill. So a height
            means chance per unit, right here. For a narrow window, the chance is height times width: on the rising line,{" "}
            <M>{r`1.8 \times 0.02 = 0.036`}</M>. A height may be 1.8 or 5. Only the area can&rsquo;t pass 1.</>}
        >
          <DensityLab />
        </LabFrame>

        <Callout color={LIME} title="A height is not a probability">
          <p style={{ marginBottom: 0 }}>
            Measure the bus in hours instead of minutes and the density jumps from <M>{r`\tfrac1{60}`}</M> to 1, though nothing about the bus has changed.
            Heights depend on the unit, areas don&rsquo;t. So a height above 1 is fine, and <M>{r`f(3)`}</M> is never &ldquo;the probability of 3&rdquo;.
          </p>
        </Callout>

        <h2>The CDF does the integral once</h2>
        <p>
          As before, <M>{r`F(x) = P(X \le x)`}</M>. Now it&rsquo;s a smooth climb instead of a staircase: the area to the left of <M>x</M>. It turns
          every probability into a subtraction, and you can go both ways:
        </p>
        <MathBlock>{r`F(x) = \int_{-\infty}^x f(t)\,dt, \qquad f(x) = F'(x), \qquad P(a < X < b) = F(b) - F(a).`}</MathBlock>
        <p>
          For <M>{r`f(x) = 2x`}</M> on 0 to 1, <M>{r`F(x) = x^2`}</M>. The <strong>median</strong> solves <M>{r`F(m) = \tfrac12`}</M>, which gives{" "}
          <M>{r`m = \tfrac{1}{\sqrt2} \approx 0.707`}</M>. The <strong>mode</strong> is where <M>f</M> is highest, here at 1.
        </p>

        <h2>Averages: the sum becomes an integral</h2>
        <MathBlock>{r`E[X] = \int x\,f(x)\,dx, \qquad E[g(X)] = \int g(x)\,f(x)\,dx, \qquad \operatorname{Var}(X) = E[X^2] - E[X]^2.`}</MathBlock>
        <p>
          Everything from the <Link href="/learn/math-foundations/expectation-and-variance" style={link}>expectation page</Link> still holds. Averages
          add, and constants come out. If the density is made of separate blocks, let each block count with its area, at its centre. If <M>X</M>{" "}
          can&rsquo;t be negative, the tail formula works too:{" "}
          <M>{r`E[X] = \int_0^\infty P(X > x)\,dx`}</M>.
        </p>

        <h2>The density of a function of X</h2>
        <p>
          <M>X</M> is spread evenly over 0 to 1, and <M>{r`Y = X^2`}</M>. What&rsquo;s the density of <M>Y</M>? You can&rsquo;t put{" "}
          <M>{r`\sqrt y`}</M> into <M>f</M> and stop, because squaring squeezes some stretches and widens others. Go through the CDF, where everything is a
          probability:
        </p>
        <MathBlock>{r`F_Y(y) = P(X^2 \le y) = P(X \le \sqrt y) = \sqrt y \quad\Longrightarrow\quad f_Y(y) = \frac{1}{2\sqrt y}, \quad 0 < y < 1.`}</MathBlock>
        <p>
          <strong>Write the event about <M>Y</M> as an event about <M>X</M>, then differentiate.</strong> This works every time. If <M>g</M> only
          rises or only falls, it comes to one formula: take the old height and divide by how much <M>g</M> stretches there.
        </p>
        <MathBlock>{r`f_Y(y) = \frac{f_X(x)}{|g'(x)|} \quad\text{at the } x \text{ with } g(x) = y.`}</MathBlock>
        <p>If several values of <M>x</M> give the same <M>y</M>, add one such term for each.</p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeDensity} />
        <CodeOutput>{outDensity}</CodeOutput>
        <p>Half of the even spread ends up below 0.25 after squaring. That&rsquo;s <M>{r`F_Y(\tfrac14) = \tfrac12`}</M>, and it&rsquo;s why the density of{" "}
          <M>Y</M> is so tall near 0.</p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="3/4, 1/2, 11/32"
          title="The missing constant, again"
          technique="total area 1; use symmetry before integrating"
          given={<>The density of <M>X</M> is <M>{r`c\,x(2 - x)`}</M> for <M>{r`0 < x < 2`}</M>. Find <M>c</M>, <M>{r`P(X > 1)`}</M> and{" "}
            <M>{r`P(\tfrac12 < X < 1)`}</M>.</>}
          read={<>A hill between 0 and 2 whose area has to be 1.</>}
          plan={<>One integral for <M>c</M>. The hill is symmetric about 1, so the second answer is free.</>}
          steps={[
            { math: r`\int_0^2 (2x - x^2)\,dx = 4 - \tfrac83 = \tfrac43 \;\Rightarrow\; c = \tfrac34`, why: <>The area must be 1.</> },
            { math: r`P(X > 1) = \tfrac12`, why: <>Replace <M>x</M> by <M>{r`2 - x`}</M> and nothing changes.</> },
            { math: r`\tfrac34\left[x^2 - \tfrac{x^3}{3}\right]_{1/2}^{1} = \tfrac34\left(\tfrac23 - \tfrac{5}{24}\right) = \tfrac34 \cdot \tfrac{11}{24} = \tfrac{11}{32}`, why: <><M>{r`\tfrac14 - \tfrac1{24} = \tfrac5{24}`}</M> at the lower end.</> },
          ]}
          answer={<><M>{r`\tfrac34`}</M>, <M>{r`\tfrac12`}</M> and <M>{r`\tfrac{11}{32}`}</M>.</>}
          check={<>The strip from <M>{r`\tfrac12`}</M> to 1 has width a half and heights from 0.56 to 0.75. So its area is between 0.28 and 0.375, and
            0.344 is.</>}
          trap={<>Reading <M>{r`f(1) = 0.75`}</M> as <M>{r`P(X = 1)`}</M>. That probability is 0.</>}
        />

        <Worked
          n={2}
          verify="3/16, sqrt(2), 2"
          title="Starting from the CDF"
          technique="subtract for a range, solve for the median, differentiate for the mean"
          given={<><M>{r`F(x) = 1 - \tfrac1{x^2}`}</M> for <M>{r`x \ge 1`}</M>, and 0 below 1. Find <M>{r`P(2 < X < 4)`}</M>, the median and the
            mean.</>}
          read={<>The integral has been done already. Only the mean needs the density.</>}
          plan={<>Use <M>F</M> for the first two. Then <M>{r`f = F'`}</M>.</>}
          steps={[
            { math: r`F(4) - F(2) = \tfrac{15}{16} - \tfrac34 = \tfrac3{16}`, why: <>A subtraction.</> },
            { math: r`1 - \tfrac1{m^2} = \tfrac12 \;\Rightarrow\; m = \sqrt2`, why: <>The negative root is outside the range.</> },
            { math: r`f(x) = \tfrac{2}{x^3}, \qquad E[X] = \int_1^\infty \tfrac{2}{x^2}\,dx = 2`, why: <>An endless region with a finite area.</> },
          ]}
          answer={<><M>{r`\tfrac3{16}`}</M>, <M>{r`\sqrt2`}</M> and 2.</>}
          check={<>The mean, 2, is well above the median, 1.41. A long tail to the right does that. By the tail formula:{" "}
            <M>{r`1 + \int_1^\infty \tfrac{dx}{x^2} = 2`}</M>.</>}
          trap={<>Going on to the variance without looking. <M>{r`\int_1^\infty x^2 \cdot \tfrac2{x^3}\,dx`}</M> is <M>{r`2 \ln x`}</M> with no end. This variable
            has a mean and no finite variance.</>}
        />

        <Worked
          n={3}
          verify="2/3, 1/18, 0.7071"
          title="Mean, variance and median"
          technique="two integrals of powers, one equation"
          given={<>The density of <M>X</M> is <M>{r`2x`}</M> on 0 to 1. Find its mean, its variance, and its median to four decimal places.</>}
          read={<>The curve rises, so all three should sit in the right half.</>}
          plan={<><M>{r`E[X]`}</M> and <M>{r`E[X^2]`}</M> by integration, and the median from <M>{r`F(x) = x^2`}</M>.</>}
          steps={[
            { math: r`E[X] = \int_0^1 2x^2dx = \tfrac23, \qquad E[X^2] = \int_0^1 2x^3dx = \tfrac12`, why: <>Multiply the density by <M>x</M>, then by <M>{r`x^2`}</M>.</> },
            { math: r`\operatorname{Var}(X) = \tfrac12 - \tfrac49 = \tfrac1{18}`, why: <>The same rule as before.</> },
            { math: r`m^2 = \tfrac12 \;\Rightarrow\; m = 0.7071`, why: <>Half the area on each side.</> },
          ]}
          answer={<><M>{r`\tfrac23`}</M>, <M>{r`\tfrac1{18}`}</M> and 0.7071.</>}
          check={<>The density is a triangle, and a triangle balances two thirds of the way along. Mean below median this time, because the tail is on the
            left.</>}
          trap={<>Writing <M>{r`E[X^2] = \int_0^1 (2x)^2dx`}</M>. Square the value, not the density.</>}
        />

        <Worked
          n={4}
          verify="2/3, 2/3, 1/9"
          title="Squaring something that can be negative"
          technique="count how many x lead to each y"
          given={<><M>X</M> is spread evenly over −1 to 2, and <M>{r`Y = X^2`}</M>. Find <M>{r`P(Y \le 1)`}</M>, and the density of <M>Y</M> at{" "}
            <M>{r`y = \tfrac14`}</M> and at <M>{r`y = \tfrac94`}</M>.</>}
          read={<>For small <M>y</M>, two values of <M>X</M> lead there. Beyond 1, only the positive one does.</>}
          plan={<>The density of <M>X</M> is <M>{r`\tfrac13`}</M>. Split at <M>{r`y = 1`}</M>, and add one term for each <M>x</M>.</>}
          steps={[
            { math: r`P(Y \le 1) = P(-1 \le X \le 1) = \tfrac23`, why: <>Two thirds of the length.</> },
            { math: r`y < 1: \quad f_Y(y) = 2 \cdot \frac{1/3}{2\sqrt y} = \frac{1}{3\sqrt y}, \qquad f_Y(\tfrac14) = \tfrac23`, why: <>From <M>{r`x = \tfrac12`}</M> and from <M>{r`x = -\tfrac12`}</M>.</> },
            { math: r`1 < y < 4: \quad f_Y(y) = \frac{1/3}{2\sqrt y} = \frac{1}{6\sqrt y}, \qquad f_Y(\tfrac94) = \tfrac19`, why: <>Only <M>{r`x = \tfrac32`}</M>.</> },
          ]}
          answer={<><M>{r`\tfrac23`}</M>, <M>{r`\tfrac23`}</M> and <M>{r`\tfrac19`}</M>.</>}
          check={<>The areas: <M>{r`\int_0^1 \tfrac{dy}{3\sqrt y} = \tfrac23`}</M> and <M>{r`\int_1^4 \tfrac{dy}{6\sqrt y} = \tfrac13`}</M>. Together, 1.</>}
          trap={<>Using the first formula all the way to 4. The area then comes to <M>{r`\tfrac43`}</M>, a sure sign that something was counted
            twice.</>}
        />

        <Proof title="the stretching formula and the tail formula" color={LIME}>
          <p>
            <strong>Stretching.</strong> Let <M>g</M> be rising, with inverse <M>h</M>. Then <M>{r`F_Y(y) = P(g(X) \le y) = P(X \le h(y)) = F_X(h(y))`}</M>.
            Differentiate with the chain rule, and use <M>{r`h'(y) = 1/g'(h(y))`}</M>:
          </p>
          <MathBlock>{r`f_Y(y) = f_X(h(y))\,h'(y) = \frac{f_X(x)}{g'(x)}, \qquad x = h(y).`}</MathBlock>
          <p>
            If <M>g</M> is falling, the event turns round: <M>{r`F_Y(y) = P(X \ge h(y)) = 1 - F_X(h(y))`}</M>. The derivative picks up a minus, and{" "}
            <M>{r`g'`}</M> is negative, so the absolute value covers both.
          </p>
          <p>
            <strong>The tail.</strong> For <M>{r`X \ge 0`}</M>, write each <M>x</M> as <M>{r`\int_0^x 1\,dt`}</M> and swap the order. The region is{" "}
            <M>{r`0 < t < x`}</M>:
          </p>
          <MathBlock>{r`E[X] = \int_0^\infty\!\!\int_0^x f(x)\,dt\,dx = \int_0^\infty\!\!\int_t^\infty f(x)\,dx\,dt = \int_0^\infty P(X > t)\,dt.`}</MathBlock>
          <p>It&rsquo;s the tail sum from the expectation page with the steps made infinitely thin.</p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Finding the density is the hard part in these, and often you don&rsquo;t need it. Describe the event in a picture, get the CDF or the tail from a
          length or an area, and take the average from there.
        </p>
        <Practice accent={LIME} problems={DENSITY_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/poisson", label: <>← Poisson</> }}
          next={{ href: "/learn/math-foundations/uniform-and-exponential", label: <>Next up · Uniform and exponential →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: <Link href="/learn/naive-bayes/gaussian-nb" style={link}>Gaussian naive Bayes</Link> compares the heights of two densities at the
          same point. The unit cancels, and that&rsquo;s why comparing heights is allowed there.
        </p>
      </div>
    </article>
  );
}

const codeDensity = `f = lambda x: 6 * x * (1 - x)             # a hill on 0 to 1
F = lambda x: 3 * x**2 - 2 * x**3         # the area up to x
print("window around 0.5     chance   chance / width")
for w in (0.4, 0.1, 0.01):
    chance = F(0.5 + w / 2) - F(0.5 - w / 2)
    print(f"{0.5 - w / 2:.3f} to {0.5 + w / 2:.3f}     {chance:.4f}   {chance / w:.4f}")
print("height of the density at 0.5:", f(0.5))

x = (np.arange(1_000_000) + 0.5) / 1_000_000      # a million values spread evenly over 0 to 1
y = x**2
print("share of y below 0.25:", np.mean(y < 0.25))
print("share of y between 0.25 and 0.26, per unit:", round(np.mean((y > 0.25) & (y < 0.26)) / 0.01, 3))
print("1 / (2 sqrt y) in the middle of that:      ", round(1 / (2 * math.sqrt(0.255)), 3))`;

const outDensity = `window around 0.5     chance   chance / width
0.300 to 0.700     0.5680   1.4200
0.450 to 0.550     0.1495   1.4950
0.495 to 0.505     0.0150   1.4999
height of the density at 0.5: 1.5
share of y below 0.25: 0.5
share of y between 0.25 and 0.26, per unit: 0.99
1 / (2 sqrt y) in the middle of that:       0.99`;
