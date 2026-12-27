import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { LinesMeetLab } from "@/components/labs/LinesMeetLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { SYSTEM_PROBLEMS } from "@/content/math/systems";

export const metadata = {
  title: "When Ax = b has a solution — Manifold",
  description:
    "None, one or infinitely many, and never anything else. Two questions decide it: can you reach b, and is there only one way? The rank condition, tall and wide systems, systems with a parameter, the shape of all solutions, Cramer's rule, and least squares when nothing fits. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function SystemsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Linear algebra", "Core idea"]}
        title={<>When <M>{r`A\mathbf x = \mathbf b`}</M> has a solution</>}
        intro={<>Two shoppers tell you what they bought and what they paid, and you work out the prices. A third one joins in. Does that help, change nothing, or prove that somebody&rsquo;s
          wrong?</>}
      />

      <div className="lesson">
        <h2>Two questions, three outcomes</h2>
        <p>
          <M>{r`A\mathbf x`}</M> is a combination of the columns of <M>A</M>, with the entries of <M>{r`\mathbf x`}</M> as the numbers in front. So <M>{r`A\mathbf x = \mathbf b`}</M> asks for a way
          to build <M>{r`\mathbf b`}</M> from the columns. That splits into two questions:
        </p>
        <ol>
          <li><strong>Can you reach it?</strong> Is <M>{r`\mathbf b`}</M> in the span of the columns? If not, there&rsquo;s <strong>no solution</strong>.</li>
          <li>
            <strong>Is there only one way?</strong> If the columns are independent, there&rsquo;s <strong>exactly one</strong>. If they&rsquo;re dependent, you can change <M>{r`\mathbf x`}</M>{" "}
            without changing <M>{r`A\mathbf x`}</M>, and there are <strong>infinitely many</strong>.
          </li>
        </ol>
        <p>
          The first answer depends on <M>{r`\mathbf b`}</M>. The second depends only on <M>A</M>.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>Could a system of linear equations have exactly two solutions?</>}
          options={["Yes, like a quadratic equation", "Only if it has two unknowns", "No, never", "Only if two equations are the same"]}
          nudge="Locked in. Each equation in the lab is a line, and each solution a point on all of them. Try to get exactly two."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Make the two lines parallel, and then make them the same line. Which slider decides the first, and which the second? Then switch on the third equation and find a setting that still
            has a solution.</>}
          insight={<>Parallel lines come from <M>a</M> alone, on the left side. Whether they&rsquo;re then the same line depends on <M>c</M>, on the right. Two different lines never share exactly two
            points. And with three lines, meeting in one point is a lucky case: that&rsquo;s what a tall system is like.</>}
        >
          <LinesMeetLab />
        </LabFrame>

        <h2>Rank answers both</h2>
        <p>
          The <strong>rank</strong> is the number of pivots, which is the number of independent columns. It&rsquo;s also the number of independent rows. Compare the rank of <M>A</M> with that of the
          grid <M>{r`(A \mid \mathbf b)`}</M>, and with the number <M>n</M> of unknowns:
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 15, minWidth: 440 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>ranks</th><th style={cell}>solutions</th></tr></thead>
            <tbody>
              <tr style={line}><td style={cell}><M>{r`\operatorname{rank}A < \operatorname{rank}(A \mid \mathbf b)`}</M></td><td style={cell}>none</td></tr>
              <tr style={line}><td style={cell}>equal, and both are <M>n</M></td><td style={cell}>exactly one</td></tr>
              <tr><td style={cell}>equal, and smaller than <M>n</M></td><td style={cell}>infinitely many, with <M>{r`n - \operatorname{rank}A`}</M> free unknowns</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Adding <M>{r`\mathbf b`}</M> as a column raises the rank only if it&rsquo;s a new direction. That&rsquo;s the first question. The second is whether every unknown got a pivot.
        </p>

        <h2>What the shape tells you before you start</h2>
        <p>Let <M>A</M> have <M>m</M> rows and <M>n</M> columns. The rank can&rsquo;t be larger than either.</p>
        <ul>
          <li>
            <strong>Wide, <M>{r`m < n`}</M>:</strong> fewer equations than unknowns. Some unknown stays free, so there&rsquo;s <em>never exactly one</em> solution. With <M>m</M> pivots, every{" "}
            <M>{r`\mathbf b`}</M> can be reached.
          </li>
          <li>
            <strong>Tall, <M>{r`m > n`}</M>:</strong> more equations than unknowns. The columns can&rsquo;t reach every <M>{r`\mathbf b`}</M>, so <em>some right sides have no solution</em>. That&rsquo;s
            the usual case with data.
          </li>
          <li><strong>Square with full rank:</strong> exactly one solution for every <M>{r`\mathbf b`}</M>. That&rsquo;s when <M>{r`A^{-1}`}</M> exists and the determinant isn&rsquo;t 0.</li>
          <li><strong>Square with less:</strong> none or infinitely many, depending on <M>{r`\mathbf b`}</M>. Never exactly one.</li>
        </ul>
        <p>
          <M>{r`A\mathbf x = \mathbf 0`}</M> always has the solution <M>{r`\mathbf 0`}</M>. So there the only question is whether it&rsquo;s the only one.
        </p>

        <h2>All solutions at once</h2>
        <p>
          Suppose <M>{r`\mathbf p`}</M> is one solution. If <M>{r`A\mathbf n = \mathbf 0`}</M>, then <M>{r`A(\mathbf p + \mathbf n) = \mathbf b`}</M> as well. And you get every solution that way:
        </p>
        <MathBlock>{r`\text{all solutions} \;=\; \text{one solution} \qquad +\; \text{all solutions of } A\mathbf x = \mathbf 0.`}</MathBlock>
        <p>
          The solutions of <M>{r`A\mathbf x = \mathbf 0`}</M> form a subspace, the <strong>null space</strong>, with dimension <M>{r`n - \operatorname{rank}A`}</M>. The solutions of{" "}
          <M>{r`A\mathbf x = \mathbf b`}</M> are the same line or plane, moved away from the origin. So they&rsquo;re no subspace, unless <M>{r`\mathbf b = \mathbf 0`}</M>.
        </p>

        <Callout color={LIME} title="A parameter in the pivot">
          <p style={{ marginBottom: 0 }}>
            If the system contains a letter, eliminate as usual and watch where the letter ends up. Never divide by something like <M>{r`k - 4`}</M> without a second look. Treat{" "}
            <M>{r`k = 4`}</M> as a case of its own: there the pivot disappears, and the right side decides between none and infinitely many.
          </p>
        </Callout>

        <h2>One unknown by itself: Cramer&rsquo;s rule</h2>
        <p>
          For a square system with <M>{r`\det A \ne 0`}</M>, each unknown is a quotient of two determinants. On top, <M>{r`\mathbf b`}</M> replaces the column of that unknown:
        </p>
        <MathBlock>{r`x_i = \frac{\det A_i}{\det A}, \qquad A_i = A \text{ with column } i \text{ replaced by } \mathbf b.`}</MathBlock>
        <p>
          That&rsquo;s handy when you need only one of the unknowns, or for a formula with letters. For large systems it&rsquo;s hopelessly slow compared with elimination.
        </p>

        <h2>No solution? Take the closest miss</h2>
        <p>
          With 500 houses and 5 features you have 500 equations and 5 unknowns. Nothing fits exactly. So you look for the <M>{r`\mathbf x`}</M> that brings <M>{r`A\mathbf x`}</M> as near to{" "}
          <M>{r`\mathbf b`}</M> as possible. That&rsquo;s <strong>least squares</strong>, and its equations always have a solution:
        </p>
        <MathBlock>{r`A^\top A\,\mathbf x = A^\top\mathbf b.`}</MathBlock>
        <p>
          If the columns of <M>A</M> are independent, <M>{r`A^\top A`}</M> has an inverse, and the solution is the only one. If two features say the same thing, they aren&rsquo;t, and infinitely many
          weights fit equally well. That&rsquo;s why such weights are so unstable, and why{" "}
          <Link href="/learn/regularized-regression" style={link}>ridge regression</Link> adds something to the diagonal.
        </p>
        <p>
          The rank test, as a program. It compares the rank of <M>{r`A`}</M> with the rank of <M>{r`A`}</M> and <M>{r`\mathbf b`}</M> together, and with the number of unknowns.
        </p>
        <CodeBlock setup={LINALG_SETUP} fromScratch={codeSys} />
        <CodeOutput>{outSys}</CodeOutput>
        <p>
          The first two lines are the second example below: with <M>{r`k = 1`}</M> it works, and with <M>{r`k = 3`}</M> it doesn’t. The four points don’t lie on one line, so the program finds the line that misses them by least.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="4, 6"
          title="Two letters"
          technique="eliminate, and look at the last row"
          given={<>For which <M>a</M> and <M>b</M> does the system <M>{r`x + 2y = 3`}</M>, <M>{r`2x + ay = b`}</M> have infinitely many solutions?</>}
          read={<>Both lines must be the same one.</>}
          plan={<>One elimination step leaves a single row to discuss.</>}
          steps={[
            { do: <>Write the system down.</>, math: r`\begin{cases}x + 2y = 3 & \quad(1)\\ 2x + ay = b & \quad(2)\end{cases}` },
            { do: <>Clear the <M>{r`x`}</M> from (2): subtract (1) twice.</>, math: r`\begin{aligned}(2x + ay) - 2(x + 2y) &= b - 2 \cdot 3\\ (a - 4)\,y &= b - 6\end{aligned}` },
            { do: <><strong>If <M>{r`a`}</M> isn’t 4,</strong> you can divide by <M>{r`a - 4`}</M>. Then <M>{r`y`}</M> is fixed, and <M>{r`x`}</M> too. So there’s exactly one solution.</> },
            { do: <><strong>If <M>{r`a`}</M> is 4,</strong> the left side is 0, and the equation says</>, math: r`0 = b - 6` },
            { do: <>For <M>{r`b \ne 6`}</M> that’s false, so there’s no solution. For <M>{r`b = 6`}</M> it says <M>{r`0 = 0`}</M>. Then only equation (1) is left for two unknowns, and there are infinitely many solutions.</> },
          ]}
          answer={<><M>{r`a = 4`}</M> and <M>{r`b = 6`}</M>.</>}
          check={<>Then the second equation is twice the first.</>}
          trap={<>Giving only <M>{r`a = 4`}</M>. That&rsquo;s where the single solution is lost, and it could just as well mean none.</>}
        />

        <Worked
          n={2}
          verify="1, 2"
          title="When does it have a solution at all?"
          technique="the last row must read 0 = 0"
          given={<>For which <M>k</M> does <M>{r`x + y + z = 1`}</M>, <M>{r`x + 2y + 4z = k`}</M>, <M>{r`x + 4y + 10z = k^2`}</M> have solutions?</>}
          read={<>The letter is only on the right, so the pivots don&rsquo;t depend on it.</>}
          plan={<>Eliminate and see which condition remains.</>}
          steps={[
            { do: <>Write the system down.</>, math: r`\begin{cases}x + y + z = 1 & \quad(1)\\ x + 2y + 4z = k & \quad(2)\\ x + 4y + 10z = k^2 & \quad(3)\end{cases}` },
            { do: <>Clear the <M>{r`x`}</M>: subtract (1) from (2), and from (3).</>, math: r`\begin{aligned}y + 3z &= k - 1\\ 3y + 9z &= k^2 - 1\end{aligned}` },
            { do: <>Clear the <M>{r`y`}</M>: subtract the first of these three times from the second.</>, math: r`\begin{aligned}(3y + 9z) - 3(y + 3z) &= (k^2 - 1) - 3(k - 1)\\ 0 &= k^2 - 3k + 2\end{aligned}` },
            { do: <>On the left nothing is left. So the right side must be 0 as well, or there’s no solution. Factor it.</>, math: r`k^2 - 3k + 2 = (k - 1)(k - 2) = 0` },
            { do: <>That happens for two values.</>, math: r`k = 1 \qquad\text{or}\qquad k = 2` },
          ]}
          answer={<><M>{r`k = 1`}</M> and <M>{r`k = 2`}</M>, and then infinitely many.</>}
          check={<>There can&rsquo;t be a single <M>k</M> with exactly one solution: the rank is 2, with three unknowns.</>}
          trap={<>Concluding that there&rsquo;s no solution as soon as a row of zeros appears on the left.</>}
        />

        <Worked
          n={3}
          verify="-2, 8, 1, -2"
          title="Write down every solution"
          technique="one solution plus the null space"
          given={<>Solve <M>{r`x + y + z = 6`}</M>, <M>{r`x + 2y + 3z = 14`}</M>. Give the solution with <M>{r`z = 0`}</M> (its <M>x</M> and <M>y</M>), and the null vector with{" "}
            <M>{r`z = 1`}</M> (its <M>x</M> and <M>y</M>).</>}
          read={<>Two equations and three unknowns: a line of solutions.</>}
          plan={<>Solve twice: once with the real right side, and once with zeros.</>}
          parts={[
            {
              title: <>One solution</>,
              steps: [
                { do: <>Write the system down.</>, math: r`\begin{cases}x + y + z = 6 & \quad(1)\\ x + 2y + 3z = 14 & \quad(2)\end{cases}` },
                { do: <>Subtract (1) from (2).</>, math: r`y + 2z = 8` },
                { do: <>The question wants the solution with <M>{r`z = 0`}</M>.</>, math: r`y + 0 = 8 \;\Rightarrow\; y = 8` },
                { do: <>Put both into (1).</>, math: r`x + 8 + 0 = 6 \;\Rightarrow\; x = -2` },
              ],
              so: <><M>{r`(-2, 8, 0)`}</M></>,
            },
            {
              title: <>The null vector</>,
              steps: [
                { do: <>Now solve the same system with zeros on the right.</>, math: r`\begin{cases}x + y + z = 0 & \quad(1)\\ x + 2y + 3z = 0 & \quad(2)\end{cases}` },
                { do: <>Subtract (1) from (2) again.</>, math: r`y + 2z = 0` },
                { do: <>Take <M>{r`z = 1`}</M>.</>, math: r`y + 2 = 0 \;\Rightarrow\; y = -2` },
                { do: <>Put both into (1).</>, math: r`x - 2 + 1 = 0 \;\Rightarrow\; x = 1` },
              ],
              so: <><M>{r`(1, -2, 1)`}</M></>,
            },
            {
              title: <>Every solution</>,
              steps: [
                { do: <>Start at the first point, and walk along the null vector as far as you like.</>, math: r`(-2, 8, 0) + t\,(1, -2, 1)` },
              ],
            },
          ]}
          answer={<><M>{r`(-2, 8, 0) + t(1, -2, 1)`}</M> for every number <M>t</M>.</>}
          check={<><M>{r`t = 3`}</M> gives <M>{r`(1, 2, 3)`}</M>, and that solves both.</>}
          trap={<>Leaving out the <M>t</M>, and handing in a single solution.</>}
        />

        <Worked
          n={4}
          verify="3, 6, 2"
          title="Only the second unknown"
          technique="Cramer's rule"
          given={<>In <M>{r`2x + y + z = 7`}</M>, <M>{r`x - y + z = 2`}</M>, <M>{r`x + 2y - z = 2`}</M> you only need <M>y</M>. Find <M>{r`\det A`}</M>, <M>{r`\det A_2`}</M> and <M>y</M>.</>}
          read={<>One unknown out of three.</>}
          plan={<>Two determinants. In the second one, <M>{r`(7, 2, 2)`}</M> stands in the middle column.</>}
          steps={[
            { do: <>Write the numbers in front of the unknowns as a matrix.</>, math: r`A = \begin{pmatrix}2&1&1\\1&-1&1\\1&2&-1\end{pmatrix}, \qquad \mathbf b = \begin{pmatrix}7\\2\\2\end{pmatrix}` },
            { do: <>Find <M>{r`\det A`}</M>, along the first row.</>, math: r`2\,\begin{vmatrix}-1&1\\2&-1\end{vmatrix} - 1\,\begin{vmatrix}1&1\\1&-1\end{vmatrix} + 1\,\begin{vmatrix}1&-1\\1&2\end{vmatrix}` },
            { do: <>Work out the three small determinants.</>, math: r`\begin{aligned}(-1)(-1) - 1 \cdot 2 &= -1\\ 1 \cdot (-1) - 1 \cdot 1 &= -2\\ 1 \cdot 2 - (-1) \cdot 1 &= 3\end{aligned}` },
            { do: <>Put them in.</>, math: r`\det A = 2 \cdot (-1) - 1 \cdot (-2) + 1 \cdot 3 = -2 + 2 + 3 = 3` },
            { do: <>For <M>{r`y`}</M>, replace the second column by <M>{r`\mathbf b`}</M>.</>, math: r`A_2 = \begin{pmatrix}2&7&1\\1&2&1\\1&2&-1\end{pmatrix}` },
            { do: <>Find its determinant in the same way.</>, math: r`2\,\begin{vmatrix}2&1\\2&-1\end{vmatrix} - 7\,\begin{vmatrix}1&1\\1&-1\end{vmatrix} + 1\,\begin{vmatrix}1&2\\1&2\end{vmatrix} = 2 \cdot (-4) - 7 \cdot (-2) + 0 = 6` },
            { do: <>Divide.</>, math: r`y = \frac{\det A_2}{\det A} = \frac63 = 2` },
          ]}
          answer={<>3, 6, and <M>{r`y = 2`}</M>.</>}
          check={<>The full solution is <M>{r`(1, 2, 3)`}</M>, and <M>{r`2 + 2 + 3 = 7`}</M>.</>}
          trap={<>Replacing a row instead of a column.</>}
        />

        <Proof title="why it's always none, one or infinitely many" color={LIME}>
          <p>
            Suppose there are two different solutions, <M>{r`\mathbf p`}</M> and <M>{r`\mathbf q`}</M>. Their difference isn&rsquo;t <M>{r`\mathbf 0`}</M>, and{" "}
            <M>{r`A(\mathbf q - \mathbf p) = \mathbf b - \mathbf b = \mathbf 0`}</M>. So for every number <M>t</M>
          </p>
          <MathBlock>{r`A\big(\mathbf p + t(\mathbf q - \mathbf p)\big) = \mathbf b + t \cdot \mathbf 0 = \mathbf b.`}</MathBlock>
          <p>
            That&rsquo;s a whole line of solutions through the two. So two solutions always bring infinitely many with them.
          </p>
          <p>
            The same step shows that nothing is missing from &ldquo;one solution plus the null space&rdquo;: any solution <M>{r`\mathbf q`}</M> is <M>{r`\mathbf p`}</M> plus the null vector{" "}
            <M>{r`\mathbf q - \mathbf p`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Using what you&rsquo;re given as a whole. Two known solutions already describe a line of them, and a clever combination of the equations can give the number you want without the unknowns.</p>
        <Practice accent={LIME} problems={SYSTEM_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/gaussian-elimination", label: "Gaussian elimination" }}
          next={{ href: "/learn/math-foundations/lu-decomposition", label: "LU decomposition" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: two features that move together leave a data matrix close to dependent. In regression that&rsquo;s called{" "}
          <Link href="/learn/linear-regression/multicollinearity" style={link}>multicollinearity</Link>.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "7px 18px 7px 0" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };

const codeSys = `def how_many_solutions(A, b):
    A = np.array(A, float)
    b = np.array(b, float)
    unknowns = A.shape[1]
    rank_A = np.linalg.matrix_rank(A)
    rank_both = np.linalg.matrix_rank(np.column_stack([A, b]))    # b as an extra column

    if rank_both > rank_A:
        answer = "no solution"
    elif rank_A == unknowns:
        answer = "exactly one"
    else:
        answer = "infinitely many"
    print("rank", rank_A, "  with b", rank_both, "  unknowns", unknowns, "  ->", answer)

system = [[1, 1, 1], [1, 2, 4], [1, 4, 10]]
how_many_solutions(system, [1, 1, 1])                             # k = 1
how_many_solutions(system, [1, 3, 9])                             # k = 3
how_many_solutions([[2, 1, 1], [1, -1, 1], [1, 2, -1]], [7, 2, 2])

# four points, one line: four equations for two unknowns
A = np.array([[1, 0], [1, 1], [1, 2], [1, 3]])
b = np.array([1, 2, 4, 4])
how_many_solutions(A, b)
best = np.linalg.solve(A.T @ A, A.T @ b)
print("the closest you can get: x =", best, " with A x =", A @ best)`;

const outSys = `rank 2   with b 2   unknowns 3   -> infinitely many
rank 2   with b 3   unknowns 3   -> no solution
rank 3   with b 3   unknowns 3   -> exactly one
rank 2   with b 3   unknowns 2   -> no solution
the closest you can get: x = [1.1 1.1]  with A x = [1.1 2.2 3.3 4.4]`;
