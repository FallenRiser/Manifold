import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { RowTable } from "@/components/dbDraw";
import { LogOddsRulerLab } from "@/components/labs/LogOddsRulerLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { LOGISTIC_PROBLEMS } from "@/content/learning/logistic";

export const metadata = {
  title: "Logistic regression by hand — Manifold",
  description:
    "Odds, log odds and probabilities without a calculator. Read a coefficient, find the boundary for any threshold, work out the log loss, take one gradient step, and do it all again for several classes. A lab, four worked examples and a graded problem set.",
};

const PINK = "var(--c-classification)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 18px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const THREE: [string, string, string][] = [
  ["0.1", "1/9", r`-\ln 9 \approx -2.2`],
  ["0.2", "1/4", r`-\ln 4 \approx -1.4`],
  ["0.5", "1", "0"],
  ["0.75", "3", r`\ln 3 \approx 1.1`],
  ["0.8", "4", r`\ln 4 \approx 1.4`],
  ["0.9", "9", r`\ln 9 \approx 2.2`],
];

export default function LogisticByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Classification", "Core idea"]}
        title={<>Logistic regression by hand</>}
        intro={<>Someone asks how much one more late payment raises the risk of a loan. &ldquo;It depends&rdquo;, you say, &ldquo;on the risk it starts from.&rdquo; But there&rsquo;s one number that doesn&rsquo;t depend on it.</>}
      />

      <div className="lesson">
        <h2>Three ways to say how likely something is</h2>
        <p>
          If something has the probability <M>p</M>, its <strong>odds</strong> are <M>{r`\frac{p}{1 - p}`}</M>: how often yes for each no. Odds of 4 mean four times yes for one no, so 4 out of 5. To go back, divide by one more: <M>{r`p = \frac{\text{odds}}{1 + \text{odds}}`}</M>.
          The third way is the logarithm of the odds, the <strong>log odds</strong>. It runs from minus infinity to infinity, and it&rsquo;s 0 for a coin toss.
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5 }}>
            <thead><tr>{["probability", "odds", "log odds"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{THREE.map((row) => <tr key={row[0]}><td style={cell}>{row[0]}</td><td style={cell}>{row[1]}</td><td style={cell}><M>{row[2]}</M></td></tr>)}</tbody>
          </table>
        </div>
        <p>
          <strong>Logistic regression adds things up on the third scale.</strong> Each feature brings its weight times its value, and the sum is the log odds:
        </p>
        <MathBlock>{r`z = b + w_1x_1 + w_2x_2 + \dots, \qquad p = \sigma(z) = \frac{e^z}{1 + e^z} = \frac1{1 + e^{-z}}.`}</MathBlock>
        <p>
          The function <M>{r`\sigma`}</M>, the <Link href="/learn/logistic-regression/the-sigmoid" style={link}>sigmoid</Link>, is only the way back from log odds to a probability. Two facts save a lot of work: <M>{r`\sigma(0) = \tfrac12`}</M>, and{" "}
          <M>{r`\sigma(-z) = 1 - \sigma(z)`}</M>.
        </p>

        <PredictPrompt
          accent={PINK}
          prompt={<>A feature has the weight 1. One unit more changes the probability by some amount. For whom is that amount largest?</>}
          options={["For someone at 5%", "For someone around 50%", "For someone at 95%", "It's the same for everyone"]}
          nudge="Locked in. Slide the start in the lab, and watch both lines of the readout."
        />

        <LabFrame
          accent={PINK}
          tryThis={<>The coloured band is one unit more of the feature. Slide the start from left to right. Which number in the readout never changes? Where is the change in probability largest? Then make the weight negative.</>}
          insight={<>On the log odds scale every step is equally wide, and the odds are always multiplied by the same number. The marks for the probability aren&rsquo;t evenly spaced: near 0 and 1 a whole step gets you almost nowhere, and around 50% it moves you most.</>}
        >
          <LogOddsRulerLab />
        </LabFrame>

        <h2>What a weight means</h2>
        <p>
          One unit more of <M>{r`x_j`}</M>, with everything else unchanged, adds <M>{r`w_j`}</M> to the log odds. So <strong>the odds are multiplied by <M>{r`e^{w_j}`}</M></strong>, whoever it is. That factor is the <em>odds ratio</em>. The change in
          probability depends on where you start, and it&rsquo;s never larger than <M>{r`|w_j|/4`}</M>, because <M>{r`\sigma`}</M> has the slope <M>{r`p(1 - p) \le \tfrac14`}</M>.
        </p>
        <p>By hand, turn the whole formula into odds. Sums become products, and you often don&rsquo;t need a logarithm at all:</p>
        <MathBlock>{r`z = -\ln 4 + x\ln 2 \qquad\Longleftrightarrow\qquad \text{odds} = \tfrac14 \cdot 2^x.`}</MathBlock>

        <h2>The boundary is a straight line</h2>
        <p>
          You say yes if <M>p</M> is at least <M>{r`\tfrac12`}</M>. That&rsquo;s the same as <M>{r`z \ge 0`}</M>, so the boundary is <M>{r`b + \mathbf w \cdot \mathbf x = 0`}</M>: a line for two features, a plane for three. The curve is bent, but the boundary isn&rsquo;t.
        </p>
        <ul>
          <li><strong><M>{r`\mathbf w`}</M> stands at a right angle to it</strong> and points to the side of yes. The <Link href="/learn/math-foundations/projections" style={link}>distance</Link> of a point is <M>{r`|z|/|\mathbf w|`}</M>.</li>
          <li><strong>Another threshold <M>t</M></strong> asks for <M>{r`z \ge \ln\frac{t}{1 - t}`}</M>. That shifts the line, and it stays parallel.</li>
          <li><strong>Multiply <M>{r`\mathbf w`}</M> and <M>b</M> by the same positive number,</strong> and the boundary doesn&rsquo;t move. Only the probabilities get closer to 0 and 1, or to <M>{r`\tfrac12`}</M>.</li>
        </ul>

        <h2>What a wrong answer costs</h2>
        <p>
          With <M>{r`y = 1`}</M> for yes and 0 for no, the <strong>log loss</strong> of one case is minus the logarithm of the probability you gave to what really happened:
        </p>
        <MathBlock>{r`L = -y\ln p - (1 - y)\ln(1 - p).`}</MathBlock>
        <p>
          One of the two parts is always 0. If you said 0.5, it costs <M>{r`\ln 2 \approx 0.69`}</M>, whatever happens. If you said 0.99 and you&rsquo;re wrong, it costs <M>{r`\ln 100 \approx 4.6`}</M>. Add up over all cases, or take the mean. The best weights are the ones with the
          smallest total. (That&rsquo;s the same as making the data as likely as possible, which is called <Link href="/learn/logistic-regression/maximum-likelihood" style={link}>maximum likelihood</Link>.)
        </p>

        <h2>One step downhill</h2>
        <p>
          There&rsquo;s no formula for the best weights, as there is for a least squares line. You walk. And the direction is as simple as it could be. For one case,
        </p>
        <MathBlock>{r`\frac{\partial L}{\partial z} = p - y, \qquad \frac{\partial L}{\partial w_j} = (p - y)\,x_j, \qquad \frac{\partial L}{\partial b} = p - y.`}</MathBlock>
        <p>
          Predicted minus true, times the feature. It&rsquo;s the same shape as for <Link href="/learn/linear-regression/a-line-by-hand" style={link}>least squares</Link>, except that <M>p</M> now comes out of a sigmoid. Add up over the cases (or take the mean, if the loss is a mean), and
          step the other way: <M>{r`w_j \leftarrow w_j - \eta\sum(p - y)\,x_j`}</M>. When you arrive, all these sums are 0. So with an intercept, <strong>the predicted probabilities add up to the number of yes cases</strong>.
        </p>
        <p>
          The loss has only one valley, so you can&rsquo;t get stuck in a wrong one. But sometimes the valley has no floor. If a line separates the classes perfectly, larger weights are always a bit better, and they grow without end. A{" "}
          <Link href="/learn/regularized-regression/ridge-by-hand" style={link}>ridge penalty</Link> stops that.
        </p>

        <h2>More than two classes</h2>
        <p>Give each class its own weights, and so its own score <M>{r`z_k`}</M>. Then make the scores positive, and divide by their sum. That&rsquo;s <strong>softmax</strong>:</p>
        <MathBlock>{r`p_k = \frac{e^{z_k}}{e^{z_1} + \dots + e^{z_K}}, \qquad L = -\ln p_{\text{true class}}.`}</MathBlock>
        <ul>
          <li>Only differences between scores count: <M>{r`p_1/p_2 = e^{z_1 - z_2}`}</M>. Add the same number to all, and nothing changes. With two classes, it&rsquo;s the sigmoid of <M>{r`z_1 - z_2`}</M>.</li>
          <li><M>K</M> classes and <M>d</M> features make <M>{r`K(d + 1)`}</M> numbers, of which <M>{r`(K - 1)(d + 1)`}</M> are really free.</li>
          <li>Or combine two-class models: <em>one-vs-rest</em> trains <M>K</M> of them, and <em>one-vs-one</em> trains one for each pair, <M>{r`\tfrac{K(K - 1)}2`}</M>.</li>
        </ul>

        <Callout color={PINK} title="Six times the odds isn't six times as likely">
          <p style={{ marginBottom: 0 }}>
            From 20% to 60%, the probability triples. The odds go from <M>{r`\tfrac14`}</M> to <M>{r`\tfrac32`}</M>, and that&rsquo;s six times as much. The two are close only for rare things: from 1% to 2%, the odds also roughly double. So say which of the two you
            mean.
          </p>
        </Callout>

        <CodeBlock setup={LINALG_SETUP} fromScratch={codeLogit} />
        <CodeOutput>{outLogit}</CodeOutput>
        <p>
          Plain gradient descent, 20,000 small steps. At the end both sums are 0: the probabilities add up to 5, the number of students who passed. Each hour multiplies the odds by about 3.9.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={PINK}
          verify="12, 12/13, 4/5"
          title="From weights to a probability, without a calculator"
          technique="turn the sum of logs into a product of odds"
          given={<>A model has <M>{r`z = -\ln 3 + x_1\ln 3 + x_2\ln 2`}</M>. What are the odds and the probability at <M>{r`x_1 = 2, x_2 = 2`}</M>? And what&rsquo;s the probability if <M>{r`x_1`}</M> is 1 lower?</>}
          read={<>The logarithms are there to be undone.</>}
          plan={<>Take <M>e</M> to both sides. Each weight becomes a factor.</>}
          parts={[
            {
              title: <>Odds and probability at (2, 2)</>,
              steps: [
                { do: <><M>{r`z`}</M> is the logarithm of the odds. So take <M>{r`e`}</M> to the power of both sides.</>, math: r`\text{odds} = e^z = e^{-\ln 3} \cdot e^{x_1\ln 3} \cdot e^{x_2\ln 2}` },
                { do: <><M>{r`e`}</M> and <M>{r`\ln`}</M> cancel. So <M>{r`e^{x_1\ln 3}`}</M> is just <M>{r`3^{x_1}`}</M>.</>, math: r`\text{odds} = \tfrac13 \cdot 3^{x_1} \cdot 2^{x_2}` },
                { do: <>Put in <M>{r`x_1 = 2`}</M> and <M>{r`x_2 = 2`}</M>.</>, math: r`\tfrac13 \cdot 9 \cdot 4 = 12` },
                { do: <>From odds to a probability: divide by one more.</>, math: r`p = \frac{12}{12 + 1} = \frac{12}{13}` },
              ],
              so: <>Odds 12, and <M>{r`p = \tfrac{12}{13} \approx 0.92`}</M></>,
            },
            {
              title: <>With <M>{r`x_1`}</M> one lower</>,
              steps: [
                { do: <>There’s one factor 3 less. So divide the odds by 3.</>, math: r`\frac{12}{3} = 4, \qquad p = \frac{4}{4 + 1} = 0.8` },
              ],
              so: <>0.8</>,
            },
          ]}
          answer={<>Odds 12 and <M>{r`p = \tfrac{12}{13} \approx 0.92`}</M>, then 0.8.</>}
          check={<>At <M>{r`x_1 = 1, x_2 = 0`}</M> the two parts with <M>{r`\ln 3`}</M> cancel. The odds are 1, on the boundary.</>}
          trap={<>Adding <M>{r`3 + 2`}</M> somewhere. Weights add up on the log scale, and odds multiply.</>}
        />

        <Worked
          n={2}
          accent={PINK}
          verify="10, 2, 10/3, 5/2"
          title="The boundary as a line"
          technique="z = 0, and w at a right angle"
          given={<>A model has <M>{r`\mathbf w = (3, 4)`}</M> and <M>{r`b = -10`}</M>. What&rsquo;s <M>z</M> at the point (4, 2), and how far is that point from the boundary? Where does the boundary cross the two axes, first <M>{r`x_1`}</M>, then <M>{r`x_2`}</M>?</>}
          read={<>Geometry only. No sigmoid needed.</>}
          plan={<>Set <M>z</M> to 0 for the line. For the distance, divide <M>z</M> by the length of <M>{r`\mathbf w`}</M>.</>}
          parts={[
            {
              title: <>The score at (4, 2)</>,
              steps: [
                { do: <>Multiply each weight by its coordinate, and add <M>{r`b`}</M>.</>, math: r`z = 3 \cdot 4 + 4 \cdot 2 - 10 = 10` },
              ],
              so: <>10</>,
            },
            {
              title: <>The distance from the boundary</>,
              steps: [
                { do: <>Find the length of <M>{r`\mathbf w`}</M>.</>, math: r`|\mathbf w| = \sqrt{3^2 + 4^2} = 5` },
                { do: <>One step of length 1 straight away from the boundary raises <M>{r`z`}</M> by that length. So divide.</>, math: r`\frac{z}{|\mathbf w|} = \frac{10}{5} = 2` },
              ],
              so: <>2</>,
            },
            {
              title: <>The two axes</>,
              steps: [
                { do: <>On the boundary, <M>{r`z`}</M> is 0.</>, math: r`3x_1 + 4x_2 - 10 = 0` },
                { do: <>On the <M>{r`x_1`}</M> axis, <M>{r`x_2`}</M> is 0.</>, math: r`3x_1 = 10 \;\Rightarrow\; x_1 = \tfrac{10}{3}` },
                { do: <>On the <M>{r`x_2`}</M> axis, <M>{r`x_1`}</M> is 0.</>, math: r`4x_2 = 10 \;\Rightarrow\; x_2 = \tfrac52` },
              ],
              so: <><M>{r`\tfrac{10}{3}`}</M> and <M>{r`\tfrac52`}</M></>,
            },
          ]}
          answer={<><M>{r`z = 10`}</M>, distance 2, and the axes are crossed at <M>{r`\tfrac{10}3`}</M> and <M>{r`\tfrac52`}</M>.</>}
          check={<>Walk 2 back along <M>{r`\mathbf w/5 = (0.6, 0.8)`}</M>: <M>{r`(4 - 1.2,\ 2 - 1.6) = (2.8, 0.4)`}</M>, and <M>{r`8.4 + 1.6 - 10 = 0`}</M>.</>}
          trap={<>Taking <M>z</M> itself for the distance. Double all weights, and <M>z</M> is 20 at the same place.</>}
        />

        <Worked
          n={3}
          accent={PINK}
          verify="0.5, 0.6, 0.1"
          title="One step of gradient descent"
          technique="(p − y) times x, added up"
          given={<><p style={{ margin: "0 0 8px" }}>Start with <M>{r`w = 0`}</M> and <M>{r`b = 0`}</M>, and take one step on the <em>mean</em> log loss with the learning rate 0.6. What&rsquo;s <M>p</M> for each case at the start? What are <M>w</M> and <M>b</M> after the step?</p>
            <RowTable cols="x y" rows="1 1 | 3 1 | -2 0" accent={PINK} /></>}
          read={<>One round of the routine.</>}
          plan={<>First all <M>p</M>, then all <M>{r`p - y`}</M>, then the two sums.</>}
          parts={[
            {
              title: <>The probabilities at the start</>,
              steps: [
                { do: <>With <M>{r`w = 0`}</M> and <M>{r`b = 0`}</M>, the score <M>{r`z = wx + b`}</M> is 0 for every case.</>, math: r`p = \sigma(0) = \frac{1}{1 + e^0} = \frac12` },
              ],
              so: <>0.5 for each</>,
            },
            {
              title: <>The step</>,
              steps: [
                { do: <>Work out <M>{r`p - y`}</M> for each case.</>, math: r`\begin{array}{c|c|c|c} x & y & p & p - y \\ \hline 1 & 1 & 0.5 & -0.5 \\ 3 & 1 & 0.5 & -0.5 \\ -2 & 0 & 0.5 & 0.5 \end{array}` },
                { do: <>The derivative for <M>{r`w`}</M> is the mean of <M>{r`(p - y)\,x`}</M>.</>, math: r`\frac{-0.5 \cdot 1 - 0.5 \cdot 3 + 0.5 \cdot (-2)}{3} = \frac{-3}{3} = -1` },
                { do: <>The derivative for <M>{r`b`}</M> is the mean of <M>{r`p - y`}</M>.</>, math: r`\frac{-0.5 - 0.5 + 0.5}{3} = -\frac16` },
                { do: <>Go against the slope, with the learning rate 0.6.</>, math: r`\begin{aligned}w &= 0 - 0.6 \cdot (-1) = 0.6\\ b &= 0 - 0.6 \cdot \left(-\tfrac16\right) = 0.1\end{aligned}` },
              ],
              so: <><M>{r`w = 0.6`}</M> and <M>{r`b = 0.1`}</M></>,
            },
          ]}
          answer={<>0.5 for each, then <M>{r`w = 0.6`}</M> and <M>{r`b = 0.1`}</M>.</>}
          check={<>The new <M>z</M> are 0.7, 1.9 and −1.1. All three have the right sign now.</>}
          trap={<>Using <M>{r`y - p`}</M> and still subtracting. That walks uphill.</>}
        />

        <Worked
          n={4}
          accent={PINK}
          verify="0.2, 0.3, 0.5, 0.2, 2/3"
          title="Three classes"
          technique="exponentials, then divide by the sum"
          given={<>The scores of three classes are <M>{r`\ln 2`}</M>, <M>{r`\ln 3`}</M> and <M>{r`\ln 5`}</M>. What are the three probabilities? Then the third score rises by <M>{r`\ln 2`}</M>. What are the probabilities of the second and the third class now?</>}
          read={<>Softmax twice, with one change.</>}
          plan={<>Work with <M>{r`e^{z_k}`}</M>. Only one of the three numbers changes.</>}
          parts={[
            {
              title: <>The first probabilities</>,
              steps: [
                { do: <>Softmax takes <M>{r`e`}</M> to the power of each score.</>, math: r`e^{\ln 2} = 2, \qquad e^{\ln 3} = 3, \qquad e^{\ln 5} = 5` },
                { do: <>Divide each by the sum, <M>{r`2 + 3 + 5 = 10`}</M>.</>, math: r`\frac{2}{10} = 0.2, \qquad \frac{3}{10} = 0.3, \qquad \frac{5}{10} = 0.5` },
              ],
              so: <>0.2, 0.3 and 0.5</>,
            },
            {
              title: <>After the third score has risen</>,
              steps: [
                { do: <>Adding <M>{r`\ln 2`}</M> to a score multiplies its <M>{r`e`}</M>-power by 2.</>, math: r`e^{\ln 5 + \ln 2} = 5 \cdot 2 = 10` },
                { do: <>The new sum is <M>{r`2 + 3 + 10 = 15`}</M>.</>, math: r`\frac{3}{15} = 0.2, \qquad \frac{10}{15} = \frac23`, why: <>The second score hasn’t changed, and its probability falls all the same.</> },
              ],
              so: <>0.2 and <M>{r`\tfrac23`}</M></>,
            },
          ]}
          answer={<>0.2, 0.3 and 0.5, then 0.2 and <M>{r`\tfrac23`}</M>.</>}
          check={<>The first two keep their ratio 2 to 3. Whatever the third class wins is taken from the others in proportion.</>}
          trap={<>Dividing the scores themselves by their sum. Scores can be negative, and the sum can be 0.</>}
        />

        <Proof title="where p − y comes from, and why there's only one valley" color={PINK}>
          <p>
            <strong>The slope of the sigmoid.</strong> Differentiate <M>{r`\sigma(z) = (1 + e^{-z})^{-1}`}</M> with the chain rule:
          </p>
          <MathBlock>{r`\sigma'(z) = \frac{e^{-z}}{(1 + e^{-z})^2} = \frac1{1 + e^{-z}} \cdot \frac{e^{-z}}{1 + e^{-z}} = p(1 - p).`}</MathBlock>
          <p>
            <strong>The slope of the loss.</strong> For <M>{r`L = -y\ln p - (1 - y)\ln(1 - p)`}</M>, first differentiate by <M>p</M>, then multiply by <M>{r`p(1 - p)`}</M>:
          </p>
          <MathBlock>{r`\frac{dL}{dz} = \left(-\frac yp + \frac{1 - y}{1 - p}\right)p(1 - p) = -y(1 - p) + (1 - y)p = p - y.`}</MathBlock>
          <p>
            Both fractions cancel. That&rsquo;s the reason why this loss belongs to this function. With squared error, the factor <M>{r`p(1 - p)`}</M> would stay, and a case that&rsquo;s badly wrong, with <M>p</M> near 0 or 1, would hardly push at all. And since{" "}
            <M>{r`z = b + \sum w_jx_j`}</M>, one more chain rule gives <M>{r`(p - y)x_j`}</M>.
          </p>
          <p>
            <strong>One valley.</strong> Walk along any straight line through the space of weights: <M>{r`\mathbf w + t\mathbf d`}</M>, with the intercept counted as a weight for a feature that&rsquo;s always 1. For each case, <M>z</M> changes with the speed{" "}
            <M>{r`\mathbf d \cdot \mathbf x`}</M>. So the first derivative of the total loss is <M>{r`\sum(p - y)(\mathbf d \cdot \mathbf x)`}</M>, and the second is
          </p>
          <MathBlock>{r`\sum p(1 - p)(\mathbf d \cdot \mathbf x)^2 \ \ge\ 0.`}</MathBlock>
          <p>
            So along every line the loss bends upwards or not at all. A second valley would need a hill in between, and there&rsquo;s none: wherever the slope is 0 in all directions, you&rsquo;re at the lowest point. If only <M>{r`\mathbf d = \mathbf 0`}</M> makes every{" "}
            <M>{r`\mathbf d \cdot \mathbf x`}</M> equal to 0, which means independent columns, the sum is positive and the lowest point is unique, if there is one.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Finding what stays the same. Steps in probability never repeat, but factors for the odds do, and log odds are linear everywhere. Move the question onto that scale, and the answer is a small calculation.</p>
        <Practice accent={PINK} problems={LOGISTIC_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/logistic-regression/one-vs-rest-and-one-vs-one", label: "One-vs-rest & one-vs-one" }}
          next={{ href: "/learn/logistic-regression/calibration", label: "Why its percentages add up" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: a single neuron with a sigmoid is exactly this model, and <M>{r`p - y`}</M> is the first thing that <Link href="/learn/backpropagation/the-backward-pass" style={link}>flows back through a network</Link>. Which threshold to use when mistakes don&rsquo;t cost the same is in <Link href="/learn/evaluation/cost-sensitive-thresholds" style={link}>cost-sensitive thresholds</Link>, and what to do when nobody knows the costs in <Link href="/learn/logistic-regression/fifty-calls" style={link}>Fifty calls a day</Link>.
        </p>
      </div>
    </article>
  );
}

const codeLogit = `hours  = np.array([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5])
passed = np.array([0,   0, 0,   1, 0,   1, 0,   1, 1,   1])

sigma = lambda z: 1 / (1 + np.exp(-z))
w, b = 0.0, 0.0
for step in range(20_001):
    p = sigma(b + w * hours)
    if step in (0, 1, 10, 100, 1000, 20_000):
        loss = -np.log(np.where(passed == 1, p, 1 - p)).mean()
        print(f"step {step:6}: w = {w:6.3f}, b = {b:6.3f}, mean loss {loss:.4f}")
    w -= 0.2 * ((p - passed) * hours).mean()              # predicted minus true, times the feature
    b -= 0.2 * (p - passed).mean()

print(f"\\nprobabilities add up to {p.sum():.4f}, students who passed: {passed.sum()}")
print(f"one hour more multiplies the odds by {np.exp(w):.2f}; the boundary is at {-b / w:.2f} hours")
for h in (1, 2, 3, 4):
    print(f"{h} hours: odds {np.exp(b + w * h):6.3f}, probability {sigma(b + w * h):.3f}")`;

const outLogit = `step      0: w =  0.000, b =  0.000, mean loss 0.6931
step      1: w =  0.095, b =  0.000, mean loss 0.6588
step     10: w =  0.249, b = -0.194, mean loss 0.6196
step    100: w =  0.693, b = -1.638, mean loss 0.4870
step   1000: w =  1.330, b = -3.650, mean loss 0.4336
step  20000: w =  1.353, b = -3.722, mean loss 0.4335

probabilities add up to 5.0000, students who passed: 5
one hour more multiplies the odds by 3.87; the boundary is at 2.75 hours
1 hours: odds  0.094, probability 0.086
2 hours: odds  0.362, probability 0.266
3 hours: odds  1.403, probability 0.584
4 hours: odds  5.429, probability 0.844`;
