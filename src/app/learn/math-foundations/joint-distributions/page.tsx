import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { JointLab } from "@/components/labs/JointLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { JOINT_PROBLEMS } from "@/content/math/joint";

export const metadata = {
  title: "Two variables at once — Manifold",
  description:
    "A joint table or density holds everything about two variables together. How to get the marginals and the conditional distributions out of it, how to find the limits of integration from the region, and two quick tests for independence. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "7px 15px", textAlign: "center", fontVariantNumeric: "tabular-nums" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };
const side: React.CSSProperties = { ...cell, color: "var(--muted)", borderLeft: "2px solid var(--border-strong)" };
const r = String.raw;

/** the region 0 < x < y < 1, with the slice at y = 0.6 */
function Region() {
  const S = 170, O = 30, X = (v: number) => O + v * S, Y = (v: number) => 14 + (1 - v) * S;
  return (
    <figure style={{ margin: "1.2rem 0", maxWidth: 300 }}>
      <svg viewBox="0 0 224 216" style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="The triangle where x is smaller than y, with a horizontal slice at y = 0.6 running from x = 0 to x = 0.6">
        <polygon points={`${X(0)},${Y(0)} ${X(0)},${Y(1)} ${X(1)},${Y(1)}`} fill="var(--mark-fundamentals)" opacity={0.25} />
        <line x1={X(0)} x2={X(0.6)} y1={Y(0.6)} y2={Y(0.6)} stroke="var(--mark-fundamentals)" strokeWidth={7} />
        <path d={`M${X(0)} ${Y(1.03)}V${Y(0)}H${X(1.06)}`} fill="none" stroke="var(--muted)" strokeWidth={1.5} />
        <line x1={X(0.6)} x2={X(0.6)} y1={Y(0.6)} y2={Y(0)} stroke="var(--muted)" strokeDasharray="3 4" />
        <text x={X(0.6)} y={Y(0) + 18} fontSize={14} textAnchor="middle" fill="var(--ink)">0.6</text>
        <text x={X(0) - 5} y={Y(0.6) + 5} fontSize={14} textAnchor="end" fill="var(--ink)">0.6</text>
        <text x={X(1)} y={Y(0) + 18} fontSize={14} textAnchor="middle" fill="var(--muted)">x</text>
        <text x={X(0) - 10} y={Y(1) + 8} fontSize={14} textAnchor="end" fill="var(--muted)">y</text>
      </svg>
      <figcaption style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.5 }}>Knowing <M>{r`Y = 0.6`}</M> leaves only this slice. <M>X</M> can be anything from 0 to 0.6.</figcaption>
    </figure>
  );
}

export default function JointPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Probability", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 50 minutes, and the practice is most of it"
        title={<>Two variables at once</>}
        intro={<>You know how many people drink coffee and how many sleep badly. You still can&rsquo;t say whether it&rsquo;s the same people. For that you need
          one table that holds both.</>}
      />

      <div className="lesson">
        <h2>One table for both</h2>
        <p>
          The <strong>joint mass function</strong> gives the chance of each <em>pair</em>: <M>{r`p(x, y) = P(X = x,\ Y = y)`}</M>. All the cells together add to 1.
          Here <M>X</M> is cups of coffee, and <M>Y</M> is hours of sleep lost:
        </p>
        <div style={{ overflowX: "auto", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 340 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}></th><th style={cell}><M>{r`Y = 0`}</M></th><th style={cell}><M>{r`Y = 1`}</M></th><th style={cell}><M>{r`Y = 2`}</M></th><th style={side}>total</th></tr></thead>
            <tbody>
              <tr style={line}><th style={cell}><M>{r`X = 0`}</M></th><td style={cell}>0.24</td><td style={cell}>0.04</td><td style={cell}>0.02</td><td style={side}>0.30</td></tr>
              <tr style={line}><th style={cell}><M>{r`X = 1`}</M></th><td style={cell}>0.20</td><td style={cell}>0.14</td><td style={cell}>0.06</td><td style={side}>0.40</td></tr>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}><M>{r`X = 2`}</M></th><td style={cell}>0.06</td><td style={cell}>0.12</td><td style={cell}>0.12</td><td style={side}>0.30</td></tr>
              <tr style={{ color: "var(--muted)" }}><th style={cell}>total</th><td style={cell}>0.50</td><td style={cell}>0.30</td><td style={cell}>0.20</td><td style={side}>1</td></tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li><strong>One variable alone.</strong> Add along the rows or columns. The totals stand in the margin of the table, so they&rsquo;re called{" "}
            <strong>marginal</strong> distributions: <M>{r`P(X = 1) = 0.4`}</M>.</li>
          <li><strong>One variable, given the other.</strong> Take one row and divide by its total, so that it adds to 1. For two cups that&rsquo;s{" "}
            <M>{r`0.06, 0.12, 0.12`}</M> over 0.30: <M>{r`P(Y = 0 \mid X = 2) = 0.2`}</M>.</li>
          <li><strong>Any event about both.</strong> Add its cells: <M>{r`P(X = Y) = 0.24 + 0.14 + 0.12 = 0.5`}</M>.</li>
        </ul>

        <PredictPrompt
          accent={LIME}
          prompt={<>Someone gives you only the totals, for the rows and for the columns. Can you fill in the nine cells?</>}
          options={["Yes, the totals fix them", "Yes, by multiplying the totals", "No, many tables have the same totals"]}
          nudge="Locked in. Drag the slider in the lab. The totals never move. What does?"
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Drag from one end to the other and watch the totals: nothing happens to them. Then stop at the one place where all three rows on the right have
            the same shape.</>}
          insight={<>The totals say nothing about how the variables go together. In the middle, every cell is its row total times its column total, and every row has the
            same shape. So learning <M>X</M> tells you nothing about <M>Y</M>. That&rsquo;s independence, and it&rsquo;s one table out of endlessly many.</>}
        >
          <JointLab />
        </LabFrame>

        <h2>Independent means every row looks the same</h2>
        <MathBlock>{r`X, Y \text{ independent} \iff p(x, y) = p_X(x)\,p_Y(y) \text{ in every cell.}`}</MathBlock>
        <p>
          One wrong cell is enough to break it. In the coffee table, <M>{r`0.3 \times 0.5 = 0.15`}</M> and the first cell holds 0.24, so you can stop there. The
          quickest check of all: <strong>a zero cell whose row and column totals aren&rsquo;t zero</strong> means dependent at once.
        </p>

        <h2>Densities: the table becomes a surface</h2>
        <p>
          For continuous variables the <strong>joint density</strong> <M>{r`f(x, y)`}</M> is a surface over the plane, and probability is volume under it. The same three
          moves work, with integrals for sums:
        </p>
        <MathBlock>{r`f_X(x) = \int f(x, y)\,dy, \qquad f(x \mid y) = \frac{f(x, y)}{f_Y(y)}, \qquad P(\text{event}) = \iint_{\text{event}} f(x, y)\,dx\,dy.`}</MathBlock>
        <p>
          <strong>Sketch where the density isn&rsquo;t zero before you integrate anything.</strong> The limits come from the sketch. Take{" "}
          <M>{r`f(x, y) = 6x`}</M> on the region <M>{r`0 < x < y < 1`}</M>:
        </p>
        <Region />
        <MathBlock>{r`f_Y(y) = \int_0^{y} 6x\,dx = 3y^2, \qquad f_X(x) = \int_x^1 6x\,dy = 6x(1 - x).`}</MathBlock>
        <p>
          A <strong>conditional density</strong> is one slice, rescaled to area 1. For a given <M>y</M>, divide by <M>{r`3y^2`}</M>:{" "}
          <M>{r`f(x \mid y) = \tfrac{2x}{y^2}`}</M> for <M>{r`0 < x < y`}</M>. The range belongs to the answer. Without it you have only half.
        </p>
        <p>
          When the density is flat over its region, forget integrals: probability is area divided by area.
        </p>

        <Callout color={LIME} title="The shape of the region is part of the formula">
          <p style={{ marginBottom: 0 }}>
            <M>{r`f(x, y) = 6x`}</M> looks like a function of <M>x</M> times a function of <M>y</M> (the constant 1). But <M>X</M> and <M>Y</M> are dependent: if{" "}
            <M>{r`Y = 0.1`}</M>, <M>X</M> can&rsquo;t be 0.5. Two densities are independent only if the formula splits <em>and</em> every possible <M>x</M> can
            go with every possible <M>y</M>, as in a rectangle along the axes. A triangle or a disc settles it without any calculation.
          </p>
        </Callout>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeJoint} />
        <CodeOutput>{outJoint}</CodeOutput>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="0.3, 0.6, 0.75"
          title="Reading a small table"
          technique="margins by adding, conditionals by rescaling one row"
          given={<><M>X</M> is 0, 1 or 2 and <M>Y</M> is 0 or 1. The rows <M>{r`p(x, 0),\ p(x, 1)`}</M> are 0.1, 0.2, then 0.2, 0.1, then 0.1, 0.3. Find{" "}
            <M>{r`P(X = 1)`}</M>, <M>{r`P(Y = 1)`}</M> and <M>{r`P(Y = 1 \mid X = 2)`}</M>. Are they independent?</>}
          read={<>Six cells. The first two answers are totals, and the third is about one row.</>}
          plan={<>Write the totals in the margin before anything else.</>}
          steps={[
            { math: r`P(X = 1) = 0.2 + 0.1 = 0.3, \qquad P(Y = 1) = 0.2 + 0.1 + 0.3 = 0.6`, why: <>A row, and a column.</> },
            { math: r`P(Y = 1 \mid X = 2) = \frac{0.3}{0.1 + 0.3} = 0.75`, why: <>Only the last row is left.</> },
            { math: r`0.3 \times 0.6 = 0.18 \ne 0.1`, why: <>The cell for <M>{r`X = 1, Y = 1`}</M> isn&rsquo;t the product, so they&rsquo;re dependent.</> },
          ]}
          answer={<>0.3, 0.6 and 0.75. They&rsquo;re dependent.</>}
          check={<>Independent would mean <M>{r`P(Y = 1 \mid X = 2) = P(Y = 1)`}</M>, and 0.75 isn&rsquo;t 0.6. The same verdict by another route.</>}
          trap={<>Testing one cell that happens to match and stopping there. One failure proves dependence, but one success proves nothing.</>}
        />

        <Worked
          n={2}
          verify="2/3, 5/12"
          title="A density on a square"
          technique="constant from the volume, then integrate the other variable out"
          given={<><M>{r`f(x, y) = c\,(x + 2y)`}</M> for <M>{r`0 < x < 1,\ 0 < y < 1`}</M>. Find <M>c</M> and <M>{r`P(X < \tfrac12)`}</M>.</>}
          read={<>The event is only about <M>X</M>, so the marginal will do.</>}
          plan={<>The region is a square, so all limits are plain numbers.</>}
          steps={[
            { math: r`\int_0^1\!\!\int_0^1 (x + 2y)\,dx\,dy = \tfrac12 + 1 = \tfrac32 \;\Rightarrow\; c = \tfrac23`, why: <>The volume must be 1.</> },
            { math: r`f_X(x) = \tfrac23\int_0^1 (x + 2y)\,dy = \tfrac23(x + 1)`, why: <>Integrate <M>y</M> out.</> },
            { math: r`P(X < \tfrac12) = \tfrac23\left(\tfrac18 + \tfrac12\right) = \tfrac5{12}`, why: <>An ordinary one-variable question.</> },
          ]}
          answer={<><M>{r`\tfrac23`}</M> and <M>{r`\tfrac5{12}`}</M>.</>}
          check={<>The density grows with <M>x</M>, so the left half must hold less than <M>{r`\tfrac12`}</M>. And <M>{r`\int_0^1 \tfrac23(x+1)dx = 1`}</M>.</>}
          trap={<>Calling them independent because the region is a square. The formula doesn&rsquo;t split: <M>{r`x + 2y`}</M> isn&rsquo;t a product.</>}
        />

        <Worked
          n={3}
          verify="1/8, 1/4"
          title="A slice of a triangle"
          technique="limits from the sketch; a conditional is a rescaled slice"
          given={<><M>{r`f(x, y) = 6x`}</M> on <M>{r`0 < x < y < 1`}</M>. Find <M>{r`P(Y < \tfrac12)`}</M> and <M>{r`P(X < \tfrac14 \mid Y = \tfrac12)`}</M>.</>}
          read={<>The first is about <M>Y</M> alone. The second starts from an exact value of <M>Y</M>, which has probability 0, so it needs the conditional
            density.</>}
          plan={<>Use the marginal <M>{r`3y^2`}</M> from above, then the slice at <M>{r`y = \tfrac12`}</M>.</>}
          steps={[
            { math: r`P(Y < \tfrac12) = \int_0^{1/2} 3y^2dy = \tfrac18`, why: <>From the marginal.</> },
            { math: r`f(x \mid \tfrac12) = \frac{6x}{3/4} = 8x, \quad 0 < x < \tfrac12`, why: <>The slice, divided by <M>{r`f_Y(\tfrac12) = \tfrac34`}</M>.</> },
            { math: r`\int_0^{1/4} 8x\,dx = 4 \cdot \tfrac1{16} = \tfrac14`, why: <>An ordinary integral on that slice.</> },
          ]}
          answer={<><M>{r`\tfrac18`}</M> and <M>{r`\tfrac14`}</M>.</>}
          check={<>The slice&rsquo;s density must have area 1: <M>{r`\int_0^{1/2}8x\,dx = 1`}</M>.</>}
          trap={<>Working out <M>{r`\frac{P(X < 1/4,\ Y = 1/2)}{P(Y = 1/2)}`}</M>. That&rsquo;s zero over zero. For a continuous variable, condition with
            densities.</>}
        />

        <Worked
          n={4}
          verify="7/16, 0.8466"
          title="Two flat ones, by area"
          technique="independent uniforms are a point in a square"
          given={<>Two friends each arrive at a random moment between 6 and 7, independently, and wait 15 minutes for the other. What is the chance that they meet? And if{" "}
            <M>X</M> and <M>Y</M> are independent and uniform on 0 to 1, what is <M>{r`P(XY < \tfrac12)`}</M> to four decimal places?</>}
          read={<>A flat density on a square. Every probability is an area.</>}
          plan={<>For the friends, the ones who miss each other fill two triangles. For the product, the region under the curve{" "}
            <M>{r`y = \tfrac{1}{2x}`}</M>.</>}
          steps={[
            { math: r`1 - 2 \cdot \tfrac12\left(\tfrac34\right)^2 = 1 - \tfrac9{16} = \tfrac7{16}`, why: <>They miss if the times differ by more than <M>{r`\tfrac14`}</M> of the hour.</> },
            { math: r`\tfrac12 + \int_{1/2}^1 \frac{dx}{2x} = \tfrac12 + \tfrac12\ln 2 = 0.8466`, why: <>For <M>{r`x < \tfrac12`}</M> every <M>y</M> works. Beyond, only up to <M>{r`\tfrac1{2x}`}</M>.</> },
          ]}
          answer={<><M>{r`\tfrac7{16}`}</M> and 0.8466.</>}
          check={<>The product averages <M>{r`\tfrac14`}</M>, so being below <M>{r`\tfrac12`}</M> should be common. And if the friends waited the whole hour, the first
            formula would give 1.</>}
          trap={<>Adding <M>{r`\tfrac14 + \tfrac14`}</M> for the friends. That ignores the edges: somebody who comes at 6:50 can&rsquo;t be met at 7:05.</>}
        />

        <Proof title="when a density splits" color={LIME}>
          <p>
            Suppose <M>{r`f(x, y) = g(x)\,h(y)`}</M> for <em>all</em> <M>x</M> and <M>y</M>, with neither function negative. Then the marginal is
          </p>
          <MathBlock>{r`f_X(x) = \int g(x)\,h(y)\,dy = g(x) \cdot H, \qquad f_Y(y) = h(y) \cdot G,`}</MathBlock>
          <p>
            where <M>G</M> and <M>H</M> are the total areas. The whole volume is <M>{r`GH = 1`}</M>, so <M>{r`f_X(x)\,f_Y(y) = g(x)h(y) \cdot GH = f(x, y)`}</M>.
            They&rsquo;re independent, and you never had to find the marginals.
          </p>
          <p>
            <strong>Why the region matters.</strong> The condition is about all <M>x</M> and <M>y</M>, including places where <M>f</M> is zero. If the formula splits only
            on a triangle, look at a point just outside it, with <M>x</M> and <M>y</M> each possible on their own. There <M>{r`f(x, y) = 0`}</M> while{" "}
            <M>{r`f_X(x)f_Y(y) > 0`}</M>. So it isn&rsquo;t a product after all. A rectangle is safe, because any possible <M>x</M> goes with any possible <M>y</M>.
          </p>
          <p>
            <strong>Why a conditional density is allowed.</strong> <M>{r`P(X \in A \mid y < Y < y + h)`}</M> is an ordinary conditional probability. Both parts shrink in
            proportion to <M>h</M>, which cancels, and in the limit <M>{r`\int_A \tfrac{f(x, y)}{f_Y(y)}dx`}</M> remains.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Whether you draw before you integrate. Each one is an area or volume that symmetry, a clever slice or a race from the last page gives you almost for free.
        </p>
        <Practice accent={LIME} problems={JOINT_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/distributions", label: <>← Distributions you&rsquo;ll actually meet</> }}
          next={{ href: "/learn/math-foundations/conditional-expectation", label: <>Next up · Conditional expectation and variance →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: naive Bayes assumes that the features are independent once you know the class, because{" "}
          <Link href="/learn/naive-bayes/why-naive" style={link}>the full joint table is far too big</Link> to fill from data.
        </p>
      </div>
    </article>
  );
}

const codeJoint = `p = np.array([[0.24, 0.04, 0.02],       # rows: cups of coffee, columns: hours of sleep lost
              [0.20, 0.14, 0.06],
              [0.06, 0.12, 0.12]])
rows, cols = p.sum(axis=1), p.sum(axis=0)
print("coffee alone:", rows.round(2), "  sleep alone:", cols.round(2))
print("sleep lost, given 0, 1, 2 cups:")
print((p / rows[:, None]).round(2))
print("the table if they were independent:")
print(np.outer(rows, cols).round(2))

s = (np.arange(2000) + 0.5) / 2000       # the density 6x on x < y, on a fine grid
x, y = np.meshgrid(s, s)
f = np.where(x < y, 6 * x, 0) / 2000**2
print("volume:", round(f.sum(), 2), "  P(Y < 1/2):", round(f[y < 0.5].sum(), 3), "  (1/8 = 0.125)")`;

const outJoint = `coffee alone: [0.3 0.4 0.3]   sleep alone: [0.5 0.3 0.2]
sleep lost, given 0, 1, 2 cups:
[[0.8  0.13 0.07]
 [0.5  0.35 0.15]
 [0.2  0.4  0.4 ]]
the table if they were independent:
[[0.15 0.09 0.06]
 [0.2  0.12 0.08]
 [0.15 0.09 0.06]]
volume: 1.0   P(Y < 1/2): 0.125   (1/8 = 0.125)`;
