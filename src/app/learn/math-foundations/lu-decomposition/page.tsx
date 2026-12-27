import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { LuStepsLab } from "@/components/labs/LuStepsLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { LU_PROBLEMS } from "@/content/math/lu";

export const metadata = {
  title: "LU decomposition — Manifold",
  description:
    "Elimination throws its multipliers away. Keep them, and you've factored the matrix. Read L off the multipliers, solve in two easy steps, know when a swap is needed, get the determinant for free, and see what it saves. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function LuPage() {
  return (
    <article>
      <LessonHeader
        chips={["Linear algebra", "Core idea"]}
        title={<>LU decomposition</>}
        intro={<>You&rsquo;ve just solved a system with 1000 unknowns. Then the phone rings: same left side, new right side. Do you start again from nothing?</>}
      />

      <div className="lesson">
        <h2>Keep the multipliers</h2>
        <p>
          During <Link href="/learn/math-foundations/gaussian-elimination" style={link}>elimination</Link> you subtract multiples of rows, and end with an upper triangular matrix{" "}
          <M>U</M>. The multipliers seem to have done their job. Don&rsquo;t throw them away. Write each one into the place of the entry that it cleared, put ones on the diagonal, and you have a lower
          triangular matrix <M>L</M> with
        </p>
        <MathBlock>{r`A = LU.`}</MathBlock>
        <p>
          <M>U</M> is the result of the elimination, and <M>L</M> is its diary. If you did <M>{r`R_3 - 4R_1`}</M>, then row 3, column 1 of <M>L</M> is 4. Plus 4, because <M>L</M> says how to get{" "}
          <em>back</em> from <M>U</M> to <M>A</M>.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>Halfway through, some multipliers are written into <M>L</M> and the other matrix isn&rsquo;t triangular yet. What&rsquo;s the product of the two at that moment?</>}
          options={["Something without meaning", "Already A", "A with some rows changed", "The identity"]}
          nudge="Locked in. The lab multiplies them after every step."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Step through the first matrix. Watch where each multiplier lands, and what the product shows after each step. Then try the one that needs a swap.</>}
          insight={<>The product is <M>A</M> from start to finish. Each step takes something out of the right factor and writes it into the left one. With a swap you get the rows of <M>A</M> in a
            new order, and that&rsquo;s written as <M>{r`PA = LU`}</M>.</>}
        >
          <LuStepsLab />
        </LabFrame>

        <h2>Solve in two easy steps</h2>
        <p>
          With <M>{r`A = LU`}</M>, the system <M>{r`A\mathbf x = \mathbf b`}</M> reads <M>{r`L(U\mathbf x) = \mathbf b`}</M>. Call the bracket <M>{r`\mathbf y`}</M>:
        </p>
        <ol>
          <li>Solve <M>{r`L\mathbf y = \mathbf b`}</M> from the top down. The first equation has one unknown, the next has two.</li>
          <li>Solve <M>{r`U\mathbf x = \mathbf y`}</M> from the bottom up.</li>
        </ol>
        <p>
          Each step takes about <M>{r`\tfrac{n^2}2`}</M> multiplications. Finding <M>L</M> and <M>U</M> takes <M>{r`\tfrac{n^3}3`}</M>, and you do it once. So for the second right side you pay only{" "}
          <M>{r`n^2`}</M>. With 1000 unknowns that&rsquo;s about 300 times less.
        </p>

        <h2>When does it work?</h2>
        <p>
          It works without swaps as long as no pivot turns out to be 0. You can see that in advance from the <strong>leading minors</strong>, the determinants of the upper left 1 by 1, 2 by 2, 3 by 3
          corners. If the first <M>{r`n - 1`}</M> of them aren&rsquo;t 0, there&rsquo;s an <M>{r`LU`}</M> without swaps. The pivots are their quotients:
        </p>
        <MathBlock>{r`\text{pivot}_1 = d_1, \qquad \text{pivot}_2 = \frac{d_2}{d_1}, \qquad \text{pivot}_3 = \frac{d_3}{d_2}, \;\dots`}</MathBlock>
        <p>
          If a pivot is 0 and something below it isn&rsquo;t, swap the rows. Collect all the swaps in a matrix <M>P</M>, which is <M>I</M> with its rows in the new order. Then{" "}
          <M>{r`PA = LU`}</M>, and that works for <em>every</em> square matrix.
        </p>

        <h2>The determinant comes free</h2>
        <p>
          <M>L</M> has ones on the diagonal, so its determinant is 1. That of <M>U</M> is the product of its pivots. Each swap changes the sign:
        </p>
        <MathBlock>{r`\det A = \pm(\text{product of the pivots}), \qquad - \text{ for an odd number of swaps}.`}</MathBlock>
        <p>That&rsquo;s how computers find determinants. The usual expansion takes far longer from about 5 by 5 on.</p>

        <Callout color={LIME} title={<>Don&rsquo;t compute the inverse</>}>
          <p style={{ marginBottom: 0 }}>
            <M>{r`A^{-1}`}</M> takes three times as long as <M>L</M> and <M>U</M>. Multiplying it by <M>{r`\mathbf b`}</M> costs <M>{r`n^2`}</M>, the same as the two triangular steps. And it&rsquo;s less
            accurate. So wherever a formula says <M>{r`A^{-1}\mathbf b`}</M>, a good program solves a system.
          </p>
        </Callout>

        <h2>Two relatives</h2>
        <ul>
          <li>
            <strong>LDU:</strong> take the pivots out of <M>U</M> and put them into a diagonal matrix <M>D</M>. Then both triangular matrices have ones on the diagonal.
          </li>
          <li>
            <strong>Symmetric matrices:</strong> there <M>U</M> in <M>{r`LDU`}</M> is exactly <M>{r`L^\top`}</M>, so <M>{r`A = LDL^\top`}</M> and half of the work is saved. If all the pivots are
            positive, you can also split <M>D</M> between the two sides. That&rsquo;s the <em>Cholesky</em> decomposition.
          </li>
        </ul>
        <p>
          The program eliminates and writes down each multiplier. Then it solves for two right sides with the same <M>{r`L`}</M> and <M>{r`U`}</M>.
        </p>
        <CodeBlock setup={LINALG_SETUP} fromScratch={codeLu} />
        <CodeOutput>{outLu}</CodeOutput>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2, 4, 3"
          title="Read off L"
          technique="each multiplier goes where it cleared"
          given={<>Find the three entries of <M>L</M> below the diagonal, <M>{r`l_{21}, l_{31}, l_{32}`}</M>, for <M>{r`A = \begin{pmatrix}2&1&1\\4&3&3\\8&7&9\end{pmatrix}`}</M>.</>}
          read={<>Eliminate as usual, and write down the multipliers.</>}
          plan={<>Column 1 gives two of them. Column 2 gives the third, <em>after</em> the first column is done.</>}
          steps={[
            { do: <>Clear the first column. The pivot is 2. Row 2 starts with 4, and row 3 with 8.</>, math: r`l_{21} = \tfrac42 = 2, \qquad l_{31} = \tfrac82 = 4` },
            { do: <>Subtract row 1 that many times from each.</>, math: r`\begin{aligned}(4, 3, 3) - 2\,(2, 1, 1) &= (0, 1, 1)\\ (8, 7, 9) - 4\,(2, 1, 1) &= (0, 3, 5)\end{aligned}` },
            { do: <>Clear the second column. The pivot is now the 1 in the <em>new</em> row 2, and below it stands a 3.</>, math: r`l_{32} = \tfrac31 = 3` },
            { do: <>Subtract.</>, math: r`(0, 3, 5) - 3\,(0, 1, 1) = (0, 0, 2)` },
            { do: <>Write the multipliers into <M>{r`L`}</M>, each at the place that it cleared. The three final rows are <M>{r`U`}</M>.</>, math: r`L = \begin{pmatrix}1&0&0\\2&1&0\\4&3&1\end{pmatrix}, \qquad U = \begin{pmatrix}2&1&1\\0&1&1\\0&0&2\end{pmatrix}` },
          ]}
          answer={<>2, 4 and 3.</>}
          check={<>Last row of <M>L</M> times last column of <M>U</M>: <M>{r`4 + 3 + 2 = 9`}</M>.</>}
          trap={<>Taking <M>{r`l_{32}`}</M> from the original matrix as <M>{r`\tfrac73`}</M>. By then the entries have changed.</>}
        />

        <Worked
          n={2}
          verify="3, 1, -2, 1, 2, -1"
          title="Two triangular systems"
          technique="down with L, up with U"
          given={<>With this <M>L</M> and <M>U</M>, solve <M>{r`A\mathbf x = (3, 7, 13)`}</M>. Give <M>{r`\mathbf y`}</M> and then <M>{r`\mathbf x`}</M>.</>}
          read={<>You don&rsquo;t need <M>A</M> any more.</>}
          plan={<><M>{r`L\mathbf y = \mathbf b`}</M> first, and then <M>{r`U\mathbf x = \mathbf y`}</M>.</>}
          parts={[
            {
              title: <>First, find y from the top down</>,
              steps: [
                { do: <>Write <M>{r`L\mathbf y = (3, 7, 13)`}</M> as equations.</>, math: r`\begin{cases}y_1 = 3 & \quad(1)\\ 2y_1 + y_2 = 7 & \quad(2)\\ 4y_1 + 3y_2 + y_3 = 13 & \quad(3)\end{cases}` },
                { do: <>(1) gives <M>{r`y_1 = 3`}</M>. Put it into (2).</>, math: r`6 + y_2 = 7 \;\Rightarrow\; y_2 = 1` },
                { do: <>Put both into (3).</>, math: r`12 + 3 + y_3 = 13 \;\Rightarrow\; y_3 = -2` },
              ],
              so: <><M>{r`\mathbf y = (3, 1, -2)`}</M></>,
            },
            {
              title: <>Then, find x from the bottom up</>,
              steps: [
                { do: <>Write <M>{r`U\mathbf x = \mathbf y`}</M> as equations.</>, math: r`\begin{cases}2x_1 + x_2 + x_3 = 3 & \quad(1)\\ x_2 + x_3 = 1 & \quad(2)\\ 2x_3 = -2 & \quad(3)\end{cases}` },
                { do: <>Start with (3).</>, math: r`x_3 = -1` },
                { do: <>Put it into (2).</>, math: r`x_2 - 1 = 1 \;\Rightarrow\; x_2 = 2` },
                { do: <>Put both into (1).</>, math: r`2x_1 + 2 - 1 = 3 \;\Rightarrow\; 2x_1 = 2 \;\Rightarrow\; x_1 = 1` },
              ],
              so: <><M>{r`\mathbf x = (1, 2, -1)`}</M></>,
            },
          ]}
          answer={<><M>{r`\mathbf y = (3, 1, -2)`}</M> and <M>{r`\mathbf x = (1, 2, -1)`}</M>.</>}
          check={<>Last row of <M>A</M>: <M>{r`8 + 14 - 9 = 13`}</M>.</>}
          trap={<>Dividing by a pivot in the first step. <M>L</M> has ones on its diagonal, so there&rsquo;s nothing to divide.</>}
        />

        <Worked
          n={3}
          verify="1, 1, 3, -3"
          title="A zero in the corner"
          technique="swap, count the swap, multiply the pivots"
          given={<><M>{r`A = \begin{pmatrix}0&1&2\\1&1&1\\2&1&3\end{pmatrix}`}</M>. Swap the first two rows and eliminate. What are the three pivots, and what&rsquo;s{" "}
            <M>{r`\det A`}</M>?</>}
          read={<>There&rsquo;s no <M>{r`LU`}</M> without a swap, because the first pivot would be 0.</>}
          plan={<>Eliminate <M>{r`PA`}</M>, and correct the sign at the end.</>}
          steps={[
            { do: <>The upper left entry is 0, so it can’t be a pivot. Swap rows 1 and 2.</>, math: r`PA = \begin{pmatrix}1&1&1\\0&1&2\\2&1&3\end{pmatrix}` },
            { do: <>Clear the first column. Row 2 has a 0 there already. Row 3 starts with 2.</>, math: r`(2, 1, 3) - 2\,(1, 1, 1) = (0, -1, 1)` },
            { do: <>Clear the second column. Row 3 has −1 there, so add row 2.</>, math: r`(0, -1, 1) + (0, 1, 2) = (0, 0, 3)` },
            { do: <>The pivots are what’s left on the diagonal: 1, 1 and 3.</> },
            { do: <>Their product is the determinant of <M>{r`PA`}</M>. You swapped once, so <M>{r`\det A`}</M> has the other sign.</>, math: r`\det A = -(1 \cdot 1 \cdot 3) = -3` },
          ]}
          answer={<>1, 1, 3, and the determinant is −3.</>}
          check={<>Along the first row: <M>{r`-1(3 - 2) + 2(1 - 2) = -3`}</M>.</>}
          trap={<>Forgetting the sign. <M>U</M> alone doesn&rsquo;t know that you swapped.</>}
        />

        <Worked
          n={4}
          verify="18, 909"
          title="What the diary saves"
          technique="pay the cube once"
          given={<>You have 300 unknowns and 100 different right sides. Finding <M>L</M> and <M>U</M> takes about <M>{r`\tfrac{n^3}3`}</M> multiplications, and each solution <M>{r`n^2`}</M>. How many
            million do you need in all? How many if you repeat the elimination for each right side?</>}
          read={<>The same left side each time.</>}
          plan={<>One factorisation plus 100 solutions, against 100 of each.</>}
          parts={[
            {
              title: <>What the two jobs cost</>,
              steps: [
                { do: <>Finding <M>{r`L`}</M> and <M>{r`U`}</M>, with <M>{r`n = 300`}</M>:</>, math: r`\frac{300^3}{3} = \frac{27\,000\,000}{3} = 9\,000\,000` },
                { do: <>Solving for one right side:</>, math: r`300^2 = 90\,000` },
              ],
            },
            {
              title: <>Factor once, then solve 100 times</>,
              steps: [
                { do: <>Add one factorisation and 100 solutions.</>, math: r`9\,000\,000 + 100 \cdot 90\,000 = 18\,000\,000` },
              ],
              so: <>18 million</>,
            },
            {
              title: <>Start again for every right side</>,
              steps: [
                { do: <>Now both jobs come 100 times.</>, math: r`100 \cdot (9\,000\,000 + 90\,000) = 909\,000\,000` },
              ],
              so: <>909 million</>,
            },
          ]}
          answer={<>18 million and 909 million.</>}
          check={<>With 100 right sides, the solutions together cost as much as the one factorisation. So you&rsquo;re close to 50 times faster.</>}
          trap={<>Thinking that it only pays with many right sides. Even for one it costs nothing extra: the multipliers are there anyway.</>}
        />

        <Proof title="why the multipliers drop right into place" color={LIME}>
          <p>
            Look at the last row of <M>A</M>, for a 3 by 3 matrix. During elimination you subtract <M>{r`l_{31}`}</M> times row 1 of <M>U</M> and <M>{r`l_{32}`}</M> times row 2 of <M>U</M>. What&rsquo;s
            left is row 3 of <M>U</M>:
          </p>
          <MathBlock>{r`U_3 = A_3 - l_{31}U_1 - l_{32}U_2 \qquad\Rightarrow\qquad A_3 = l_{31}U_1 + l_{32}U_2 + 1 \cdot U_3.`}</MathBlock>
          <p>
            Rows 1 and 2 were finished when they were used, so they really are rows of <M>U</M>. And the right equation is row 3 of <M>{r`LU`}</M>, seen as a combination of the rows of <M>U</M>. The
            same goes for every other row.
          </p>
          <p>
            <strong>Only one <M>{r`LU`}</M>.</strong> Let <M>A</M> have an inverse, and let <M>{r`L_1U_1 = L_2U_2`}</M> with ones on both diagonals. Then <M>{r`L_2^{-1}L_1 = U_2U_1^{-1}`}</M>. The left
            side is lower triangular with ones on the diagonal, and the right side is upper triangular. Only <M>I</M> is both. So <M>{r`L_1 = L_2`}</M> and <M>{r`U_1 = U_2`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Seeing pivots without eliminating. Leading minors, a repeating pattern, or a change in just one entry tell you what they must be.</p>
        <Practice accent={LIME} problems={LU_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/rank-and-systems", label: "When Ax = b has a solution" }}
          next={{ href: "/learn/math-foundations/determinants", label: "Determinants" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: <Link href="/learn/kernel-ridge-regression" style={link}>kernel methods</Link> solve a system as large as the data set. They factor it once, and every new prediction is then
          cheap.
        </p>
      </div>
    </article>
  );
}

const codeLu = `def split(A):
    "L and U of a 3 by 3 matrix, without row swaps"
    U = np.array(A, float)
    L = np.eye(3)
    for column in range(3):
        for row in range(column + 1, 3):
            multiplier = U[row, column] / U[column, column]
            U[row] = U[row] - multiplier * U[column]
            L[row, column] = multiplier            # into the place that it cleared
    return L, U

def solve(L, U, b):
    # down with L
    y1 = b[0]
    y2 = b[1] - L[1, 0] * y1
    y3 = b[2] - L[2, 0] * y1 - L[2, 1] * y2
    # up with U
    x3 = y3 / U[2, 2]
    x2 = (y2 - U[1, 2] * x3) / U[1, 1]
    x1 = (y1 - U[0, 1] * x2 - U[0, 2] * x3) / U[0, 0]
    return [float(x1), float(x2), float(x3)]

L, U = split([[2, 1, 1], [4, 3, 3], [8, 7, 9]])
print("L =")
print(L)
print("U =")
print(U)
print("determinant:", U[0, 0] * U[1, 1] * U[2, 2])

# two right sides, and the elimination was done only once
print("b = (3, 7, 13)   x =", solve(L, U, [3, 7, 13]))
print("b = (4, 10, 24)  x =", solve(L, U, [4, 10, 24]))`;

const outLu = `L =
[[1. 0. 0.]
 [2. 1. 0.]
 [4. 3. 1.]]
U =
[[2. 1. 1.]
 [0. 1. 1.]
 [0. 0. 2.]]
determinant: 4.0
b = (3, 7, 13)   x = [1.0, 2.0, -1.0]
b = (4, 10, 24)  x = [1.0, 1.0, 1.0]`;
