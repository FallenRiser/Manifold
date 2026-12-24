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
        chips={[{ label: "Linear algebra", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 50 minutes, and the practice is most of it"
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
        <CodeBlock setup={LINALG_SETUP} fromScratch={codeSys} />
        <CodeOutput>{outSys}</CodeOutput>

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
            { math: r`(0,\ a - 4 \mid b - 6)`, why: <>Second row minus twice the first.</> },
            { math: r`a \ne 4: \text{ one solution}`, why: <>There&rsquo;s a pivot, whatever <M>b</M> is.</> },
            { math: r`a = 4, \; b \ne 6: \text{ none}, \qquad a = 4, \; b = 6: \text{ infinitely many}`, why: <>Without the pivot, the right side decides.</> },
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
            { math: r`(0, 1, 3 \mid k - 1), \qquad (0, 3, 9 \mid k^2 - 1)`, why: <>First column cleared.</> },
            { math: r`(0, 0, 0 \mid k^2 - 1 - 3(k - 1))`, why: <>Second column cleared. The rank of <M>A</M> is 2.</> },
            { math: r`k^2 - 3k + 2 = (k - 1)(k - 2) = 0`, why: <>The right side must be 0 as well.</> },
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
          steps={[
            { math: r`y + 2z = 8, \qquad x - z = -2`, why: <>Reduced form.</> },
            { math: r`z = 0: \; (-2, 8, 0)`, why: <>One solution.</> },
            { math: r`y + 2z = 0, \; x - z = 0, \; z = 1: \; (1, -2, 1)`, why: <>The null vector, with zeros on the right.</> },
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
            { math: r`\det A = 2(1 - 2) - 1(-1 - 1) + 1(2 + 1) = 3`, why: <>Along the first row.</> },
            { math: r`\det A_2 = \begin{vmatrix}2&7&1\\1&2&1\\1&2&-1\end{vmatrix} = 2(-4) - 7(-2) + 0 = 6`, why: <>With <M>{r`\mathbf b`}</M> in place of the second column.</> },
            { math: r`y = \tfrac63 = 2`, why: <>Divide.</> },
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
          prev={{ href: "/learn/math-foundations/gaussian-elimination", label: <>← Gaussian elimination</> }}
          next={{ href: "/learn/math-foundations/lu-decomposition", label: <>Next up · LU decomposition →</> }}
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

const codeSys = `def verdict(A, b):
    A, b = np.array(A, float), np.array(b, float)
    left, both, n = np.linalg.matrix_rank(A), np.linalg.matrix_rank(np.column_stack([A, b])), A.shape[1]
    return f"rank {left} and {both}, {n} unknowns: " + ("none" if left < both else "exactly one" if left == n else "infinitely many")

print("k = 1   ", verdict([[1, 1, 1], [1, 2, 4], [1, 4, 10]], [1, 1, 1]))
print("k = 3   ", verdict([[1, 1, 1], [1, 2, 4], [1, 4, 10]], [1, 3, 9]))
print("square  ", verdict([[2, 1, 1], [1, -1, 1], [1, 2, -1]], [7, 2, 2]))

A, b = np.array([[1, 0], [1, 1], [1, 2], [1, 3]]), np.array([1, 2, 4, 4])      # four points, one line
print("tall    ", verdict(A, b))
x = np.linalg.solve(A.T @ A, A.T @ b)
print("closest miss: x =", x, "  A x =", A @ x)`;

const outSys = `k = 1    rank 2 and 2, 3 unknowns: infinitely many
k = 3    rank 2 and 3, 3 unknowns: none
square   rank 3 and 3, 3 unknowns: exactly one
tall     rank 2 and 3, 2 unknowns: none
closest miss: x = [1.1 1.1]   A x = [1.1 2.2 3.3 4.4]`;
