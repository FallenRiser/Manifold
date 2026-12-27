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
        chips={["Probability", "Core idea"]}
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
        <p>
          Two experiments. The first shrinks a window around 0.5 on the hill from the lab, and divides the chance by the width. The second takes a million values spread evenly over 0 to 1, squares them, and looks where they land.
        </p>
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
          parts={[
            {
              title: <>Find c</>,
              steps: [
                { do: <>The total area must be 1. Work out the area without the <M>{r`c`}</M> first. Multiply out: <M>{r`x(2 - x) = 2x - x^2`}</M>.</>, math: r`\int_0^2 (2x - x^2)\,dx = \left[x^2 - \tfrac{x^3}{3}\right]_0^2 = 4 - \tfrac83 = \tfrac43` },
                { do: <>So <M>{r`c`}</M> times <M>{r`\tfrac43`}</M> is 1.</>, math: r`c = \tfrac34` },
              ],
              so: <><M>{r`c = \tfrac34`}</M></>,
            },
            {
              title: <>The chance that X is above 1</>,
              steps: [
                { do: <>The hill looks the same from both sides of 1: swap <M>{r`x`}</M> for <M>{r`2 - x`}</M>, and <M>{r`x(2 - x)`}</M> doesn’t change. So half of the area lies to the right of 1.</> },
              ],
              so: <><M>{r`\tfrac12`}</M></>,
            },
            {
              title: <>The chance that X lies between a half and 1</>,
              steps: [
                { do: <>Integrate the density between these two limits.</>, math: r`\tfrac34\left[x^2 - \tfrac{x^3}{3}\right]_{1/2}^{1}` },
                { do: <>Put in the upper limit.</>, math: r`1 - \tfrac13 = \tfrac23` },
                { do: <>Put in the lower limit.</>, math: r`\tfrac14 - \tfrac{1}{24} = \tfrac{5}{24}` },
                { do: <>Subtract, and multiply by <M>{r`\tfrac34`}</M>.</>, math: r`\tfrac34\left(\tfrac{16}{24} - \tfrac{5}{24}\right) = \tfrac34 \cdot \tfrac{11}{24} = \tfrac{11}{32}` },
              ],
              so: <><M>{r`\tfrac{11}{32}`}</M></>,
            },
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
          parts={[
            {
              title: <>The chance between 2 and 4</>,
              steps: [
                { do: <>The CDF gives you everything up to a point. So subtract.</>, math: r`F(4) = 1 - \tfrac{1}{16} = \tfrac{15}{16}, \qquad F(2) = 1 - \tfrac14 = \tfrac34` },
                { do: <>The difference is</>, math: r`\tfrac{15}{16} - \tfrac{12}{16} = \tfrac{3}{16}` },
              ],
              so: <><M>{r`\tfrac{3}{16}`}</M></>,
            },
            {
              title: <>The median</>,
              steps: [
                { do: <>Half of the probability lies below the median <M>{r`m`}</M>.</>, math: r`1 - \frac{1}{m^2} = \frac12` },
                { do: <>Solve for <M>{r`m`}</M>.</>, math: r`\frac{1}{m^2} = \frac12 \;\Rightarrow\; m^2 = 2 \;\Rightarrow\; m = \sqrt2`, why: <><M>{r`-\sqrt2`}</M> solves the equation too, but <M>{r`X`}</M> is never below 1.</> },
              ],
              so: <><M>{r`\sqrt2`}</M></>,
            },
            {
              title: <>The mean</>,
              steps: [
                { do: <>For the mean you need the density. It’s the slope of <M>{r`F`}</M>. Write <M>{r`F(x) = 1 - x^{-2}`}</M>.</>, math: r`f(x) = 2x^{-3} = \frac{2}{x^3}` },
                { do: <>Multiply by <M>{r`x`}</M>, and integrate over all possible values.</>, math: r`E[X] = \int_1^\infty x \cdot \frac{2}{x^3}\,dx = \int_1^\infty \frac{2}{x^2}\,dx` },
                { do: <>An antiderivative of <M>{r`\tfrac{2}{x^2}`}</M> is <M>{r`-\tfrac2x`}</M>.</>, math: r`\left[-\tfrac2x\right]_1^\infty = 0 + 2 = 2` },
              ],
              so: <>2</>,
            },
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
          parts={[
            {
              title: <>The mean</>,
              steps: [
                { do: <>Multiply the density by <M>{r`x`}</M>, and integrate.</>, math: r`E[X] = \int_0^1 x \cdot 2x\,dx = \int_0^1 2x^2\,dx = \left[\tfrac{2x^3}{3}\right]_0^1 = \tfrac23` },
              ],
              so: <><M>{r`\tfrac23`}</M></>,
            },
            {
              title: <>The variance</>,
              steps: [
                { do: <>You need the mean of the square. Multiply the density by <M>{r`x^2`}</M> this time.</>, math: r`E[X^2] = \int_0^1 x^2 \cdot 2x\,dx = \int_0^1 2x^3\,dx = \left[\tfrac{x^4}{2}\right]_0^1 = \tfrac12` },
                { do: <>Subtract the square of the mean.</>, math: r`\tfrac12 - \left(\tfrac23\right)^2 = \tfrac12 - \tfrac49 = \tfrac{1}{18}` },
              ],
              so: <><M>{r`\tfrac{1}{18}`}</M></>,
            },
            {
              title: <>The median</>,
              steps: [
                { do: <>The CDF is the area up to <M>{r`x`}</M>.</>, math: r`F(x) = \int_0^x 2t\,dt = x^2` },
                { do: <>Set it equal to one half.</>, math: r`m^2 = \tfrac12 \;\Rightarrow\; m = 0.7071` },
              ],
              so: <>0.7071</>,
            },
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
          parts={[
            {
              title: <>The chance that Y is at most 1</>,
              steps: [
                { do: <><M>{r`X^2 \le 1`}</M> means that <M>{r`X`}</M> lies between −1 and 1. That’s a length of 2, out of the whole length 3.</>, math: r`P(Y \le 1) = \tfrac23` },
              ],
              so: <><M>{r`\tfrac23`}</M></>,
            },
            {
              title: <>The density at a quarter</>,
              steps: [
                { do: <>Which <M>{r`x`}</M> give <M>{r`x^2 = \tfrac14`}</M>? Both <M>{r`\tfrac12`}</M> and <M>{r`-\tfrac12`}</M>, and both lie between −1 and 2.</> },
                { do: <>Each of them brings the old height, divided by the slope of <M>{r`x^2`}</M> there. The old height is <M>{r`\tfrac13`}</M>, and the slope is <M>{r`2x`}</M>, so 1 in size.</>, math: r`\frac{1/3}{1} + \frac{1/3}{1} = \frac23` },
              ],
              so: <><M>{r`\tfrac23`}</M></>,
            },
            {
              title: <>The density at nine quarters</>,
              steps: [
                { do: <>Now <M>{r`x^2 = \tfrac94`}</M> gives <M>{r`\tfrac32`}</M> and <M>{r`-\tfrac32`}</M>. The second one lies outside, because <M>{r`X`}</M> is never below −1. So there’s only one term.</> },
                { do: <>At <M>{r`x = \tfrac32`}</M> the slope <M>{r`2x`}</M> is 3.</>, math: r`\frac{1/3}{3} = \frac19` },
              ],
              so: <><M>{r`\tfrac19`}</M></>,
            },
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
          prev={{ href: "/learn/math-foundations/poisson", label: "Poisson" }}
          next={{ href: "/learn/math-foundations/uniform-and-exponential", label: "Uniform and exponential" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: <Link href="/learn/naive-bayes/gaussian-nb" style={link}>Gaussian naive Bayes</Link> compares the heights of two densities at the
          same point. The unit cancels, and that&rsquo;s why comparing heights is allowed there.
        </p>
      </div>
    </article>
  );
}

const codeDensity = `# 1. the hill 6x(1 - x). Its area up to x is 3x^2 - 2x^3.
def area_up_to(x):
    return 3 * x**2 - 2 * x**3

for width in [0.4, 0.1, 0.01]:
    chance = area_up_to(0.5 + width / 2) - area_up_to(0.5 - width / 2)
    print("width", width, "  chance", round(chance, 4),
          "  chance / width", round(chance / width, 4))
print("height of the hill at 0.5:", 6 * 0.5 * (1 - 0.5))

# 2. a million values, evenly spread, and their squares
x = (np.arange(1_000_000) + 0.5) / 1_000_000
y = x**2
print("share of y below 0.25:", np.mean(y < 0.25))

in_window = np.mean((y > 0.25) & (y < 0.26))
print("density of y near 0.255, counted:   ", round(in_window / 0.01, 3))
print("density of y near 0.255, by formula:", round(1 / (2 * math.sqrt(0.255)), 3))`;

const outDensity = `width 0.4   chance 0.568   chance / width 1.42
width 0.1   chance 0.1495   chance / width 1.495
width 0.01   chance 0.015   chance / width 1.4999
height of the hill at 0.5: 1.5
share of y below 0.25: 0.5
density of y near 0.255, counted:    0.99
density of y near 0.255, by formula: 0.99`;
