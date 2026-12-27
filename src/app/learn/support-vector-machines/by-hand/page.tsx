import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { WidestStreetLab } from "@/components/labs/WidestStreetLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { MARGIN_PROBLEMS } from "@/content/learning/margins";

export const metadata = {
  title: "Support vector machines by hand — Manifold",
  description:
    "Find the widest street between two classes with a ruler and a right angle. Its width, w and b, the support vectors and their dual weights, slack and the price C, and kernels as dot products in another space. A lab, four worked examples and a graded problem set.",
};

const PINK = "var(--c-classification)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 16px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const PLACES: [string, string, string][] = [
  ["outside the street, on its own side", "0", "0"],
  ["exactly on its edge", "0", "anything from 0 to C"],
  ["inside the street, still on its own side", "between 0 and 1", "C"],
  ["on the wrong side of the middle", "more than 1", "C"],
];

export default function SvmByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Classification", "Core idea"]}
        title={<>Support vector machines by hand</>}
        intro={<>Orange houses on the left, blue ones on the right. You&rsquo;re asked to build the widest possible straight street between them. There are forty houses, and only two or three of them decide where it goes.</>}
      />

      <div className="lesson">
        <h2>A street with three lines</h2>
        <p>
          Describe the street by a vector <M>{r`\mathbf w`}</M> and a number <M>b</M>, and give every point the value <M>{r`f(\mathbf x) = \mathbf w \cdot \mathbf x + b`}</M>. The middle line is where <M>{r`f = 0`}</M>. The same line can be written with many different{" "}
          <M>{r`\mathbf w`}</M>, since doubling <M>{r`\mathbf w`}</M> and <M>b</M> changes nothing there. So fix the scale: <strong>the edges are where <M>f</M> is 1 and −1.</strong>
        </p>
        <p>
          From one edge to the other, <M>f</M> changes by 2. One step of length 1 along <M>{r`\mathbf w`}</M> changes it by <M>{r`|\mathbf w|`}</M>. So the width is
        </p>
        <MathBlock>{r`\text{width} = \frac2{|\mathbf w|}.`}</MathBlock>
        <p>
          Let <M>{r`y = +1`}</M> for the blue points and −1 for the orange ones. No house may stand in the street, which means <M>{r`y\,f(\mathbf x) \ge 1`}</M> for every point. And a wide street means a short <M>{r`\mathbf w`}</M>:
        </p>
        <MathBlock>{r`\tfrac12|\mathbf w|^2 \ \to\ \text{smallest}, \qquad y_i(\mathbf w \cdot \mathbf x_i + b) \ge 1 \text{ for all } i.`}</MathBlock>

        <PredictPrompt
          accent={PINK}
          prompt={<>You&rsquo;ve found the widest street. Now one of the blue houses, far behind the front ones, moves a little. What happens to the street?</>}
          options={["It shifts a little", "It turns a little", "Nothing, unless the house enters the street", "It gets narrower"]}
          nudge="Locked in. In the lab, drag the blue point to the far right, and then back to the front."
        />

        <LabFrame
          accent={PINK}
          tryThis={<>Drag the blue point around on the right, behind the others. Then bring it towards the orange ones. When does the street begin to move? Can you find a place where the street rests on three points? And one where there&rsquo;s no street at all?</>}
          insight={<>Only the ringed points hold the street. Behind them you can move the blue point as you like, and its weight α stays 0. As soon as it reaches the edge, it gets a weight and pushes the street back. Where one point faces two others, three of them hold it. Put the blue
            point among the orange ones, and no straight street is left.</>}
        >
          <WidestStreetLab />
        </LabFrame>

        <h2>Find it with a ruler</h2>
        <p>
          Stretch a rubber band around the orange points, and another one around the blue points. <strong>The widest street lies across the shortest connection between the two bands.</strong> (The proof is below.) On paper that leaves two cases:
        </p>
        <ul>
          <li>
            <strong>Corner to corner.</strong> The nearest places are a blue point <M>{r`\mathbf p`}</M> and an orange point <M>{r`\mathbf q`}</M>. The street stands at a right angle to their connection.
          </li>
          <li>
            <strong>Corner to edge.</strong> A point faces the side between two points of the other class. The street runs parallel to that side. Here <M>{r`\mathbf p`}</M> or <M>{r`\mathbf q`}</M> is the foot of the perpendicular.
          </li>
        </ul>
        <p>
          (If a side of one band runs parallel to a side of the other, all four end points may stand on the edges. The street is still the only widest one. But two or three of the four can be enough to hold it, so the set of support vectors, and
          their weights, can be chosen in more than one way.)
        </p>
        <p>In both cases <M>{r`\mathbf w`}</M> points from <M>{r`\mathbf q`}</M> to <M>{r`\mathbf p`}</M>, and its length must be 2 over the distance. So</p>
        <MathBlock>{r`\mathbf w = \frac{2(\mathbf p - \mathbf q)}{|\mathbf p - \mathbf q|^2}.`}</MathBlock>
        <p>Choose <M>b</M> so that the point halfway between <M>{r`\mathbf p`}</M> and <M>{r`\mathbf q`}</M> gets the value 0. Then test all points. If one has <M>{r`y\,f(\mathbf x) < 1`}</M>, you&rsquo;ve overlooked a closer connection.</p>

        <h2>The points that hold the street</h2>
        <p>
          The points on the edges that hold the street are the <strong>support vectors</strong>. All the others could be deleted, or moved around outside the street, and nothing would change. The solution says this with one number for each point, the dual weight{" "}
          <M>{r`\alpha_i \ge 0`}</M>:
        </p>
        <MathBlock>{r`\mathbf w = \sum_i\alpha_iy_i\mathbf x_i, \qquad \sum_i\alpha_iy_i = 0.`}</MathBlock>
        <ul>
          <li><M>{r`\alpha_i`}</M> is 0 for every point that isn&rsquo;t on an edge.</li>
          <li>The weights of the blue points and of the orange ones have the same sum. Each sum is <M>{r`\tfrac2{\text{width}^2}`}</M>, so <strong>all weights together are <M>{r`|\mathbf w|^2`}</M></strong>.</li>
          <li>If a foot of a perpendicular lies two thirds of the way towards one of two points, that point gets two thirds of the sum of its class.</li>
        </ul>
        <p>
          The weights come from the <Link href="/learn/support-vector-machines/the-dual-problem" style={link}>dual problem</Link>: make <M>{r`\sum\alpha_i - \tfrac12\sum\sum\alpha_i\alpha_jy_iy_j\,\mathbf x_i \cdot \mathbf x_j`}</M> as large as possible. Look at what it needs from the data. Only dot products. That
          will matter in a moment.
        </p>

        <h2>If they don&rsquo;t keep apart: slack, at a price</h2>
        <p>
          Real classes overlap. Then let points stand in the street, or beyond it, and charge for it. The <strong>slack</strong> of a point is how much is missing to its edge:
        </p>
        <MathBlock>{r`\xi_i = \max(0,\ 1 - y_if(\mathbf x_i)), \qquad \text{make } \tfrac12|\mathbf w|^2 + C\sum\xi_i \text{ small.}`}</MathBlock>
        <p>(<M>{r`\xi`}</M> is the Greek letter xi. This way of counting errors is also called the <em>hinge loss</em>.) Where a point stands tells you its slack and its weight:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 460 }}>
            <thead><tr>{["the point stands", "slack ξ", "weight α"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{PLACES.map((row) => <tr key={row[0]}>{row.map((c, i) => <td key={i} style={cell}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p>
          <M>C</M> is the price of slack, and also the most that one point may pull. <strong>Large <M>C</M>:</strong> hardly any violations, a narrow street that follows the training points closely. <strong>Small <M>C</M>:</strong> a wide street that ignores a few of them.
        </p>

        <Callout color={PINK} title={<>Is the margin 1/|w| or 2/|w|?</>}>
          <p style={{ marginBottom: 0 }}>
            Both are in use. Some books call the whole width of the street the margin, <M>{r`2/|\mathbf w|`}</M>. Others mean the distance from the middle line to the nearest point, <M>{r`1/|\mathbf w|`}</M>. Look for a hint in the question, such as &ldquo;between the two
            hyperplanes&rdquo; or &ldquo;to the nearest point&rdquo;. The street is the same either way.
          </p>
        </Callout>

        <h2>A bent boundary from straight streets</h2>
        <p>
          Some classes can&rsquo;t be separated by a line, such as the points −1 and 1 against the point 0. But give each point a second coordinate, <M>{r`x^2`}</M>, and they can: 1 and 1 against 0. In general, send every point to <M>{r`\varphi(\mathbf x)`}</M> in a larger
          space, and build the straight street there. Back home, its middle line is a curve.
        </p>
        <p>
          The larger space can be huge. But the dual problem only asks for dot products. So all you need is a function that gives them directly, <M>{r`K(\mathbf x, \mathbf z) = \varphi(\mathbf x) \cdot \varphi(\mathbf z)`}</M>. That&rsquo;s a <strong>kernel</strong>. For example, in the plane,
        </p>
        <MathBlock>{r`(\mathbf x \cdot \mathbf z)^2 = x_1^2z_1^2 + 2x_1x_2z_1z_2 + x_2^2z_2^2 = \varphi(\mathbf x) \cdot \varphi(\mathbf z), \qquad \varphi(\mathbf x) = (x_1^2,\ \sqrt2x_1x_2,\ x_2^2).`}</MathBlock>
        <ul>
          <li>Predict with <M>{r`f(\mathbf x) = \sum\alpha_iy_iK(\mathbf x_i, \mathbf x) + b`}</M>. Only the support vectors take part.</li>
          <li>The usual ones: <M>{r`\mathbf x \cdot \mathbf z`}</M>, the polynomial <M>{r`(\mathbf x \cdot \mathbf z + c)^d`}</M>, and the Gaussian <M>{r`e^{-\gamma|\mathbf x - \mathbf z|^2}`}</M>, which is 1 for equal points and falls towards 0 with the distance.</li>
          <li><strong>New from old:</strong> sums, products and positive multiples of kernels are kernels. Differences usually aren&rsquo;t.</li>
          <li><strong>The test:</strong> for any set of points, the matrix of all <M>{r`K(\mathbf x_i, \mathbf x_j)`}</M> is symmetric and <Link href="/learn/math-foundations/spd-matrices" style={link}>positive semidefinite</Link>. In particular, <M>{r`K(\mathbf x, \mathbf x) \ge 0`}</M>.</li>
          <li>Distances in the new space come from <M>K</M> as well: <M>{r`K(\mathbf x, \mathbf x) - 2K(\mathbf x, \mathbf z) + K(\mathbf z, \mathbf z)`}</M> is the squared one.</li>
        </ul>

        <h2>When a point moves, or goes</h2>
        <ul>
          <li><strong>A point outside the street</strong> can move anywhere outside, or disappear. Nothing happens.</li>
          <li><strong>A new point in the street</strong> makes it narrower. A new point anywhere can never make it wider, because it&rsquo;s one more condition.</li>
          <li><strong>A deleted support vector</strong> can only make it wider, or leave it as it is.</li>
        </ul>
        <p>And since everything is about distances, the units matter. Stretch one feature, and the street can turn. So <Link href="/learn/support-vector-machines/scaling-and-why-an-svm-cannot-skip-it" style={link}>scale the features</Link> first.</p>

        <CodeBlock setup={LINALG_SETUP} fromScratch={codeSvm} />
        <CodeOutput>{outSvm}</CodeOutput>
        <p>
          The program tries every small set of points as support vectors, solves for their weights, and keeps the solution that respects all points. That&rsquo;s far too slow for real data, and it&rsquo;s exactly what you do by hand. In the second part, the kernel and the
          dot product in the larger space agree.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={PINK}
          verify="5, 0.32, 0.24, -1.56, 0.08"
          title="One against one"
          technique="w = 2(p − q) / distance²"
          given={<>The positive point is (5, 4), the negative one (1, 1). Find the width of the widest street, both entries of <M>{r`\mathbf w`}</M>, <M>b</M>, and the dual weight of each point.</>}
          read={<>The simplest case, corner to corner.</>}
          plan={<>The street stands across the connection. Its length gives the width, its direction gives <M>{r`\mathbf w`}</M>.</>}
          parts={[
            {
              title: <>The width</>,
              steps: [
                { do: <>With one point on each side, the widest street stands straight across the line between them. So its width is their distance.</>, math: r`\mathbf p - \mathbf q = (5, 4) - (1, 1) = (4, 3), \qquad \sqrt{4^2 + 3^2} = 5` },
              ],
              so: <>5</>,
            },
            {
              title: <>The vector <M>{r`\mathbf w`}</M></>,
              steps: [
                { do: <><M>{r`\mathbf w`}</M> points across the street, so it’s a multiple of (4, 3). Call the factor <M>{r`t`}</M>.</>, math: r`\mathbf w = t\,(4, 3), \qquad |\mathbf w| = 5t` },
                { do: <>The width of the street is <M>{r`\tfrac{2}{|\mathbf w|}`}</M>, and that’s 5.</>, math: r`\frac{2}{5t} = 5 \;\Rightarrow\; t = \frac{2}{25} = 0.08` },
                { do: <>Put it in.</>, math: r`\mathbf w = 0.08 \cdot (4, 3) = (0.32, 0.24)` },
              ],
              so: <>(0.32, 0.24)</>,
            },
            {
              title: <>The bias <M>{r`b`}</M></>,
              steps: [
                { do: <>The middle of the street runs through the midpoint of the two points.</>, math: r`\tfrac12\big((5, 4) + (1, 1)\big) = (3, 2.5)` },
                { do: <>There the score is 0.</>, math: r`0.32 \cdot 3 + 0.24 \cdot 2.5 + b = 0` },
                { do: <>Work it out.</>, math: r`0.96 + 0.6 + b = 0 \;\Rightarrow\; b = -1.56` },
              ],
              so: <>−1.56</>,
            },
            {
              title: <>The dual weights</>,
              steps: [
                { do: <><M>{r`\mathbf w`}</M> is the sum of the support vectors, each times its label and its weight. The two weights must be equal, since they balance.</>, math: r`\mathbf w = \alpha\,\mathbf p - \alpha\,\mathbf q = \alpha\,(4, 3)` },
                { do: <>Compare that with <M>{r`\mathbf w = 0.08 \cdot (4, 3)`}</M>.</> },
              ],
              so: <>0.08 for each</>,
            },
          ]}
          answer={<>5, (0.32, 0.24), −1.56, and 0.08.</>}
          check={<>At (5, 4): <M>{r`1.6 + 0.96 - 1.56 = 1`}</M>. At (1, 1): <M>{r`0.56 - 1.56 = -1`}</M>. And <M>{r`2 \cdot 0.08 = 0.16 = 0.4^2`}</M>.</>}
          trap={<>Taking <M>{r`\mathbf w = (4, 3)`}</M>. The direction is right, but the edges wouldn&rsquo;t be at ±1.</>}
        />

        <Worked
          n={2}
          accent={PINK}
          verify="3, 2/3, 0, -5/3, 1/6, 1/18, 2/9"
          title="One against a side"
          technique="drop a perpendicular, and share the weight"
          given={<>The negative points are (1, 1), (1, 5) and (0, 3), the positive ones (4, 2) and (6, 3). Find the width, both entries of <M>{r`\mathbf w`}</M>, <M>b</M>, and the dual weights of (1, 1), (1, 5) and (4, 2).</>}
          read={<>Five points, and only some of them hold the street.</>}
          plan={<>Draw them. The orange band has its right side between (1, 1) and (1, 5), and (4, 2) faces it.</>}
          parts={[
            {
              title: <>The width</>,
              steps: [
                { do: <>Draw the points. On the negative side, the points nearest to the positive ones are (1, 1) and (1, 5). They stand on the upright line <M>{r`x = 1`}</M>.</> },
                { do: <>The nearest positive point is (4, 2). Go straight across from it to that line, and you get to (1, 2). That’s between (1, 1) and (1, 5), so the street fits.</>, math: r`4 - 1 = 3` },
              ],
              so: <>3</>,
            },
            {
              title: <><M>{r`\mathbf w`}</M> and <M>{r`b`}</M></>,
              steps: [
                { do: <>The street stands upright, so only the first entry of <M>{r`\mathbf w`}</M> isn’t 0. Its length follows from the width.</>, math: r`\frac{2}{|\mathbf w|} = 3 \;\Rightarrow\; |\mathbf w| = \tfrac23, \qquad \mathbf w = (\tfrac23, 0)` },
                { do: <>The middle of the street is halfway between 1 and 4, at <M>{r`x = 2.5`}</M>. There the score is 0.</>, math: r`\tfrac23 \cdot 2.5 + b = 0 \;\Rightarrow\; b = -\tfrac53` },
              ],
              so: <><M>{r`\mathbf w = (\tfrac23, 0)`}</M> and <M>{r`b = -\tfrac53`}</M></>,
            },
            {
              title: <>The dual weights</>,
              steps: [
                { do: <>Call the weights of (1, 1), (1, 5) and (4, 2) <M>{r`\alpha_1`}</M>, <M>{r`\alpha_2`}</M> and <M>{r`\alpha_3`}</M>. The two sides must balance.</>, math: r`\alpha_1 + \alpha_2 = \alpha_3` },
                { do: <>And <M>{r`\mathbf w`}</M> is the sum of the support vectors, each times its label and its weight. Write that for both entries.</>, math: r`\begin{cases}4\alpha_3 - \alpha_1 - \alpha_2 = \tfrac23 & \quad(1)\\ 2\alpha_3 - \alpha_1 - 5\alpha_2 = 0 & \quad(2)\end{cases}` },
                { do: <>In (1), <M>{r`\alpha_1 + \alpha_2`}</M> is the same as <M>{r`\alpha_3`}</M>.</>, math: r`4\alpha_3 - \alpha_3 = \tfrac23 \;\Rightarrow\; \alpha_3 = \tfrac29` },
                { do: <>In (2), replace <M>{r`\alpha_1`}</M> by <M>{r`\alpha_3 - \alpha_2`}</M>.</>, math: r`2\alpha_3 - (\alpha_3 - \alpha_2) - 5\alpha_2 = 0 \;\Rightarrow\; \alpha_3 = 4\alpha_2 \;\Rightarrow\; \alpha_2 = \tfrac{1}{18}` },
                { do: <>The first one is what’s left.</>, math: r`\alpha_1 = \tfrac29 - \tfrac{1}{18} = \tfrac{3}{18} = \tfrac16` },
              ],
              so: <><M>{r`\tfrac16`}</M>, <M>{r`\tfrac{1}{18}`}</M> and <M>{r`\tfrac29`}</M></>,
            },
          ]}
          answer={<>Width 3, <M>{r`\mathbf w = (\tfrac23, 0)`}</M>, <M>{r`b = -\tfrac53`}</M>, and the weights <M>{r`\tfrac16`}</M>, <M>{r`\tfrac1{18}`}</M>, <M>{r`\tfrac29`}</M>.</>}
          check={<>The others stand outside: <M>{r`f(0, 3) = -\tfrac53`}</M> and <M>{r`f(6, 3) = \tfrac73`}</M>. All weights add up to <M>{r`\tfrac49 = |\mathbf w|^2`}</M>.</>}
          trap={<>Taking the nearest pair of points, (4, 2) and (1, 1), at the distance <M>{r`\sqrt{10}`}</M>. That street would be wider, but (1, 5) would stand in it.</>}
        />

        <Worked
          n={3}
          accent={PINK}
          verify="0, 0.5, 2, 0, 6"
          title="What do these violations cost?"
          technique="f, then slack, then the sum"
          given={<>With <M>{r`\mathbf w = (1, 1)`}</M>, <M>{r`b = -4`}</M> and <M>{r`C = 2`}</M>, find the slack of the positive points (3, 3) and (2.5, 2) and of the negative points (3, 2) and (1, 1), in this order. How large is <M>{r`\tfrac12|\mathbf w|^2 + C\sum\xi`}</M>?</>}
          read={<>A given street. Nothing to optimise.</>}
          plan={<>Work out <M>f</M> for each, multiply by its sign, and see what&rsquo;s missing to 1.</>}
          parts={[
            {
              title: <>The slacks</>,
              steps: [
                { do: <>For each point, find the score <M>{r`f = x_1 + x_2 - 4`}</M>. Multiply it by the label, <M>{r`+1`}</M> or <M>{r`-1`}</M>. That should be at least 1. The slack is what’s missing.</>, math: r`\begin{array}{c|c|c|c|c} \text{point} & \text{label } y & f & y \cdot f & \text{slack} \\ \hline (3, 3) & +1 & 2 & 2 & 0 \\ (2.5, 2) & +1 & 0.5 & 0.5 & 0.5 \\ (3, 2) & -1 & 1 & -1 & 2 \\ (1, 1) & -1 & -2 & 2 & 0 \end{array}`, why: <>The second point stands inside the street. The third is on the wrong side.</> },
              ],
              so: <>0, 0.5, 2 and 0</>,
            },
            {
              title: <>The total</>,
              steps: [
                { do: <>Half the squared length of <M>{r`\mathbf w`}</M>:</>, math: r`\tfrac12(1^2 + 1^2) = 1` },
                { do: <><M>{r`C`}</M> times the sum of the slacks:</>, math: r`2 \cdot (0 + 0.5 + 2 + 0) = 5` },
                { do: <>Add them.</>, math: r`1 + 5 = 6` },
              ],
              so: <>6</>,
            },
          ]}
          answer={<>0, 0.5, 2, 0, and the total 6.</>}
          check={<>A slack above 1 appears once, and exactly one point is misclassified.</>}
          trap={<>Counting (3, 3) as −1, because it&rsquo;s &ldquo;better than needed&rdquo;. There&rsquo;s no reward for standing further away.</>}
        />

        <Worked
          n={4}
          accent={PINK}
          verify="4, 0, 2, -1, 1"
          title="Leaving the line to separate"
          technique="a new coordinate, then the nearest points"
          given={<>First: what&rsquo;s <M>{r`(\mathbf x \cdot \mathbf z + 1)^2`}</M> for (1, 2) and (3, −1)? Then: the points −1 and 1 on a line are positive, and 0 is negative. Send each <M>x</M> to <M>{r`(x, x^2)`}</M>. Find both entries of <M>{r`\mathbf w`}</M>, <M>b</M>, and the width
            of the widest street there.</>}
          read={<>One kernel value, and then a small machine in a new space.</>}
          plan={<>The new points are (−1, 1), (1, 1) and (0, 0). That&rsquo;s a corner and a side again.</>}
          parts={[
            {
              title: <>The kernel value</>,
              steps: [
                { do: <>First the dot product.</>, math: r`(1, 2) \cdot (3, -1) = 3 - 2 = 1` },
                { do: <>Then add 1, and square.</>, math: r`(1 + 1)^2 = 4` },
              ],
              so: <>4</>,
            },
            {
              title: <>The street in the new space</>,
              steps: [
                { do: <>Send each point to <M>{r`(x, x^2)`}</M>.</>, math: r`-1 \to (-1, 1), \qquad 1 \to (1, 1), \qquad 0 \to (0, 0)` },
                { do: <>The two positive points stand at the height 1. The negative one is at the height 0, below their middle. So the street is level, and it runs from height 0 to height 1.</>, why: <>The width is 1.</> },
                { do: <><M>{r`\mathbf w`}</M> points straight up, and its length follows from the width.</>, math: r`\frac{2}{|\mathbf w|} = 1 \;\Rightarrow\; |\mathbf w| = 2, \qquad \mathbf w = (0, 2)` },
                { do: <>The middle of the street is at the height <M>{r`\tfrac12`}</M>. There the score is 0.</>, math: r`2 \cdot \tfrac12 + b = 0 \;\Rightarrow\; b = -1` },
              ],
              so: <><M>{r`\mathbf w = (0, 2)`}</M>, <M>{r`b = -1`}</M>, and the width 1</>,
            },
          ]}
          answer={<>4, then <M>{r`\mathbf w = (0, 2)`}</M>, <M>{r`b = -1`}</M> and the width 1.</>}
          check={<><M>{r`f(\pm1) = 2 - 1 = 1`}</M>, and <M>{r`f(0) = -1`}</M>.</>}
          trap={<>Measuring the width on the old line. It&rsquo;s a width in the new space.</>}
        />

        <Proof title="why the widest street lies across the shortest connection" color={PINK}>
          <p>
            The <em>hull</em> of a class is everything inside its rubber band: all averages of its points, with weights that aren&rsquo;t negative and add up to 1. Let <M>{r`\mathbf p`}</M> in the blue hull and <M>{r`\mathbf q`}</M> in the orange one be as close to each other as
            possible, and suppose that they don&rsquo;t coincide.
          </p>
          <p>
            <strong>No street is wider than their distance.</strong> Take any street, and let <M>{r`\mathbf n`}</M> be the direction across it, of length 1. All blue points have <M>{r`\mathbf n \cdot \mathbf x \ge s`}</M>, all orange ones <M>{r`\mathbf n \cdot \mathbf x \le t`}</M>, and the width is{" "}
            <M>{r`s - t`}</M>. Averages obey the same limits, so <M>{r`\mathbf p`}</M> and <M>{r`\mathbf q`}</M> do too:
          </p>
          <MathBlock>{r`s - t \ \le\ \mathbf n \cdot \mathbf p - \mathbf n \cdot \mathbf q = \mathbf n \cdot (\mathbf p - \mathbf q) \ \le\ |\mathbf p - \mathbf q|.`}</MathBlock>
          <p>
            <strong>One street reaches it.</strong> Let <M>{r`\mathbf n`}</M> point along <M>{r`\mathbf p - \mathbf q`}</M>. We need that no blue point lies nearer to orange than <M>{r`\mathbf p`}</M> does, measured along <M>{r`\mathbf n`}</M>. Suppose some <M>{r`\mathbf x`}</M> in the blue hull had{" "}
            <M>{r`(\mathbf p - \mathbf q) \cdot (\mathbf x - \mathbf p) < 0`}</M>. The hull contains the whole segment from <M>{r`\mathbf p`}</M> to <M>{r`\mathbf x`}</M>, so take a small step <M>t</M> along it:
          </p>
          <MathBlock>{r`|\mathbf p + t(\mathbf x - \mathbf p) - \mathbf q|^2 = |\mathbf p - \mathbf q|^2 + 2t\,(\mathbf p - \mathbf q) \cdot (\mathbf x - \mathbf p) + t^2|\mathbf x - \mathbf p|^2.`}</MathBlock>
          <p>
            For small <M>t</M>, the middle term wins, and it&rsquo;s negative. That place would be closer to <M>{r`\mathbf q`}</M> than <M>{r`\mathbf p`}</M> is, a contradiction. The same argument works for orange. So the street between <M>{r`\mathbf q`}</M> and <M>{r`\mathbf p`}</M>, at a right angle to their
            connection, is free, and its width is <M>{r`|\mathbf p - \mathbf q|`}</M>. Nothing can be wider.
          </p>
          <p>
            <strong>And the weights?</strong> <M>{r`\mathbf p`}</M> is an average of blue points and <M>{r`\mathbf q`}</M> one of orange points. Put these averages into <M>{r`\mathbf w = 2(\mathbf p - \mathbf q)/|\mathbf p - \mathbf q|^2`}</M>, and you have{" "}
            <M>{r`\mathbf w = \sum\alpha_iy_i\mathbf x_i`}</M>, where each <M>{r`\alpha_i`}</M> is the point&rsquo;s share of the average times <M>{r`2/|\mathbf p - \mathbf q|^2`}</M>. The shares of each class add up to 1. So both classes have the same sum, and together it&rsquo;s{" "}
            <M>{r`4/|\mathbf p - \mathbf q|^2 = |\mathbf w|^2`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Knowing that a wide street is optimal as soon as two places face each other squarely. Then you guess, check with one pair, and you&rsquo;re done. And the width alone already tells you the length of <M>{r`\mathbf w`}</M> and the sum of the weights.</p>
        <Practice accent={PINK} problems={MARGIN_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/support-vector-machines/solving-it-smo", label: "Solving it: SMO" }}
          next={{ href: "/learn/support-vector-machines/scaling-and-why-an-svm-cannot-skip-it", label: "Scaling, and why an SVM can't skip it" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: the same kernels bend other linear methods too, such as <Link href="/learn/kernel-ridge-regression" style={link}>ridge regression</Link>. And whether a wide street really predicts better is a question you can measure:{" "}
          <Link href="/learn/support-vector-machines/does-a-wider-margin-help" style={link}>Does a wider margin actually help?</Link>
        </p>
      </div>
    </article>
  );
}

const codeSvm = `from itertools import combinations

def widest_street(X, y):
    "try every pair and every triple as support vectors, until one fits all points"
    for size in [2, 3]:
        for chosen in combinations(range(len(X)), size):
            points = X[list(chosen)]
            labels = y[list(chosen)]
            if len(set(labels)) == 1:
                continue                              # you need points from both sides
            # the unknowns are the weights of these points, and b.
            # one equation for each point: it sits on its edge.
            # and one more: the weights balance.
            left = np.zeros((size + 1, size + 1))
            right = np.zeros(size + 1)
            for i in range(size):
                for j in range(size):
                    left[i, j] = labels[j] * (points[i] @ points[j])
                left[i, size] = 1
                left[size, i] = labels[i]
                right[i] = labels[i]
            solution = np.linalg.lstsq(left, right, rcond=None)[0]
            solved = np.allclose(left @ solution, right)
            weights = solution[:size]
            b = solution[size]
            w = (weights * labels) @ points
            nobody_inside = np.all(y * (X @ w + b) > 1 - 1e-9)
            if solved and np.all(weights > 1e-9) and nobody_inside:
                return w, b, points, weights
    return None

X = np.array([[1, 1], [1, 5], [0, 3], [4, 2], [6, 3]])
y = np.array([-1, -1, -1, 1, 1])
w, b, points, weights = widest_street(X, y)
print("w =", w.round(4) + 0, "  b =", round(b, 4))
print("width =", round(2 / np.sqrt(w @ w), 4))
for point, weight in zip(points, weights):
    print("   support vector", point, "with weight", round(weight, 4))
print("sum of the weights: ", round(weights.sum(), 4))
print("squared length of w:", round(w @ w, 4))

# the kernel trick
def larger_space(x):
    return np.array([x[0]**2, np.sqrt(2) * x[0] * x[1], x[1]**2])

u = np.array([1, 2])
v = np.array([3, 1])
print("kernel:", (u @ v)**2)
print("dot product in the larger space:", round(larger_space(u) @ larger_space(v), 6))

# four corners: opposite ones belong together
corners = np.array([[1, 1], [-1, -1], [1, -1], [-1, 1]])
side = np.array([1, 1, -1, -1])
print("a street in the plane:", widest_street(corners, side))
lifted = np.array([larger_space(c) for c in corners])
print("in the larger space:   w =", widest_street(lifted, side)[0].round(4) + 0)`;

const outSvm = `w = [0.6667 0.    ]   b = -1.6667
width = 3.0
   support vector [1 1] with weight 0.1667
   support vector [1 5] with weight 0.0556
   support vector [4 2] with weight 0.2222
sum of the weights:  0.4444
squared length of w: 0.4444
kernel: 25
dot product in the larger space: 25.0
a street in the plane: None
in the larger space:   w = [0.     0.7071 0.    ]`;
