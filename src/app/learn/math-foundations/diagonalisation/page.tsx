import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { MatrixPowersLab } from "@/components/labs/MatrixPowersLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { DIAGONAL_PROBLEMS } from "@/content/math/diagonalise";

export const metadata = {
  title: "Diagonalising a matrix — Manifold",
  description:
    "In the coordinates of its eigenvectors, a matrix is a list of stretches. Build PDP⁻¹, see when it fails, take high powers, find the long run of a process and a recursion, use the spectral theorem and Cayley-Hamilton, and tell similar matrices apart. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function DiagonalisationPage() {
  return (
    <article>
      <LessonHeader
        chips={["Linear algebra", "Core idea"]}
        title={<>Diagonalising a matrix</>}
        intro={<>Each month, one in ten Finch users moves to Wren, and three in ten Wren users move to Finch. Where do the two apps stand after fifty months? Nobody wants to multiply fifty matrices.</>}
      />

      <div className="lesson">
        <h2>Split the vector, and each part goes its own way</h2>
        <p>
          Write the numbers of users as a vector, Finch first. One month is one multiplication, and the columns say where each app&rsquo;s users go:
        </p>
        <MathBlock>{r`\begin{pmatrix}0.9&0.3\\0.1&0.7\end{pmatrix}, \qquad \text{factor } 1 \text{ along } (3, 1), \qquad \text{factor } 0.6 \text{ along } (1, -1).`}</MathBlock>
        <p>
          Say that all 4 million start with Finch. Split that into the two <Link href="/learn/math-foundations/eigenvectors" style={link}>eigenvectors</Link>. After <M>k</M> months, each part has been
          multiplied by its own factor <M>k</M> times:
        </p>
        <MathBlock>{r`(4, 0) = (3, 1) + (1, -1) \qquad\longrightarrow\qquad (3, 1) + 0.6^k\,(1, -1).`}</MathBlock>
        <p>
          The first part stays for ever. After fifty months the second is gone, and three quarters of the users have Finch. That&rsquo;s the whole idea of this page:{" "}
          <strong>in the coordinates of its eigenvectors, a matrix is only a list of stretches.</strong>
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>Another matrix has the factor 1 along one direction, and −0.8 along a second one. You apply it to the same point again and again. What does the path look like?</>}
          options={["It circles round the origin", "It jumps from side to side, and settles on the first line", "It walks straight towards the first line", "It ends at the origin"]}
          nudge="Locked in. That's matrix 2 in the lab."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Press &ldquo;Once more&rdquo;, and watch the blue and the orange part. Which of them survives? Do that for matrix 1, 2 and 3, and drag <strong>x</strong> somewhere else. Can you find a
            start for matrix 3 from which the point goes to the origin? Then try matrix 4.</>}
          insight={<>Neither part ever leaves its own line. With the factors 1 and 0.6 only the blue one is left, and −0.8 changes sides at every step. Matrix 3 stretches blue by 1.2, so in the end the path
            follows the blue line, unless you start exactly on the orange one. Matrix 4 has only one line. There&rsquo;s nothing to split, and the point moves by the same step each time.</>}
        >
          <MatrixPowersLab />
        </LabFrame>

        <h2>The same thing as a formula</h2>
        <p>
          Put the eigenvectors into the columns of a matrix <M>P</M>, and their eigenvalues onto the diagonal of <M>D</M>, in the same order. Column by column, <M>{r`A\mathbf v_1 = \lambda_1\mathbf v_1`}</M>,{" "}
          <M>{r`A\mathbf v_2 = \lambda_2\mathbf v_2`}</M> and so on say
        </p>
        <MathBlock>{r`AP = PD, \qquad\text{and if } P \text{ has an inverse,}\qquad A = PDP^{-1}.`}</MathBlock>
        <p>
          Read it from the right. <M>{r`P^{-1}`}</M> finds out how much of each eigenvector is in <M>{r`\mathbf x`}</M>. <M>D</M> stretches each part. <M>P</M> puts them together again. In a power, all the inner
          pairs <M>{r`P^{-1}P`}</M> cancel:
        </p>
        <MathBlock>{r`A^k = PD^kP^{-1}, \qquad D^k = \begin{pmatrix}\lambda_1^k&0\\0&\lambda_2^k\end{pmatrix}.`}</MathBlock>
        <ul>
          <li><strong>Any order</strong> of the eigenvectors works, as long as <M>P</M> and <M>D</M> use the same one. Any length works too. So <M>P</M> isn&rsquo;t unique.</li>
          <li><strong>To check</strong>, compare <M>{r`AP`}</M> with <M>{r`PD`}</M>, and see that <M>{r`\det P \ne 0`}</M>. You don&rsquo;t need the inverse for that.</li>
        </ul>

        <h2>It works exactly when there are enough directions</h2>
        <p>
          <M>P</M> needs <M>n</M> independent columns. So an <M>{r`n \times n`}</M> matrix can be diagonalised exactly when it has <M>n</M> independent eigenvectors.
        </p>
        <ul>
          <li><strong><M>n</M> different eigenvalues are enough</strong>, because their eigenvectors are independent.</li>
          <li>
            <strong>But they aren&rsquo;t necessary.</strong> <M>I</M> has only the eigenvalue 1, and it&rsquo;s diagonal already.
          </li>
          <li>
            <strong>For a repeated eigenvalue, count.</strong> If it solves the characteristic equation three times, it needs three directions. It has <M>{r`n - \operatorname{rank}(A - \lambda I)`}</M> of them, and that&rsquo;s
            never too many: in a basis that starts with those directions, <M>{r`\lambda`}</M> stands on the diagonal once for each.
          </li>
        </ul>
        <p>
          The standard failure is the shear <M>{r`\begin{pmatrix}2&1\\0&2\end{pmatrix}`}</M>. Here 2 counts twice, and has one direction. You can also see it without counting: <M>D</M> would have to be{" "}
          <M>{r`2I`}</M>, and <M>{r`P(2I)P^{-1} = 2I`}</M>. So a matrix with only one eigenvalue can be diagonalised only if it&rsquo;s a multiple of <M>I</M>.
        </p>
        <p>
          Over which numbers? A quarter turn has no real eigenvector, so with real numbers it fails. With complex ones it works, with <M>i</M> and <M>{r`-i`}</M>. If a question doesn&rsquo;t say, look
          whether it speaks of real matrices <M>P</M> and <M>D</M>.
        </p>

        <Callout color={LIME} title="This has nothing to do with having an inverse">
          <p>
            <M>{r`\begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M> has an inverse, and can&rsquo;t be diagonalised. <M>{r`\begin{pmatrix}1&0\\0&0\end{pmatrix}`}</M> has no inverse, and is diagonal.
          </p>
          <p style={{ marginBottom: 0 }}>
            An inverse asks whether 0 is an eigenvalue. Diagonalising asks whether there are enough eigenvectors. It&rsquo;s <M>P</M> that needs an inverse, not <M>A</M>.
          </p>
        </Callout>

        <h2>The long run is decided by the sizes of the factors</h2>
        <p>
          <M>{r`\lambda^k`}</M> dies out if <M>{r`|\lambda| < 1`}</M>, and grows without end if <M>{r`|\lambda| > 1`}</M>. The factor 1 stays, and −1 jumps for ever. So <M>{r`A^k \to 0`}</M> exactly when
          every eigenvalue has size less than 1. (For <M>{r`a \pm bi`}</M> the size is <M>{r`\sqrt{a^2 + b^2}`}</M>.) That&rsquo;s true for shears too, because <M>{r`k\lambda^k`}</M> still goes to 0.
        </p>
        <p>
          <strong>Shares that move around.</strong> If the entries aren&rsquo;t negative and every column adds up to 1, as with the two apps, then 1 is an eigenvalue. If all the others are smaller in
          size, the long run is the eigenvector for 1, scaled to the right total. (Some books write such a matrix with <em>rows</em> that add up to 1. That&rsquo;s the transpose.)
        </p>
        <p>
          <strong>Recursions.</strong> In the Fibonacci numbers 0, 1, 1, 2, 3, 5, 8, each is the sum of the two before it. Keep two neighbours in a vector, and one step is a matrix:
        </p>
        <MathBlock>{r`\begin{pmatrix}x_{n+1}\\x_n\end{pmatrix} = \begin{pmatrix}1&1\\1&0\end{pmatrix}\begin{pmatrix}x_n\\x_{n-1}\end{pmatrix}, \qquad \lambda^2 = \lambda + 1, \qquad \lambda = \tfrac{1 \pm \sqrt5}2.`}</MathBlock>
        <p>
          That&rsquo;s 1.618 and −0.618. In general, <M>{r`x_{n+1} = px_n + qx_{n-1}`}</M> leads to <M>{r`\lambda^2 = p\lambda + q`}</M>. With two different solutions, every such sequence is{" "}
          <M>{r`x_n = a\lambda_1^n + b\lambda_2^n`}</M>, and the first two values give you <M>a</M> and <M>b</M>. With a double one it&rsquo;s{" "}
          <M>{r`x_n = (a + bn)\lambda^n`}</M>.
        </p>

        <h2>Symmetric matrices always work, at right angles</h2>
        <p>
          The <strong>spectral theorem</strong>: a symmetric matrix with real entries has only real eigenvalues, always enough eigenvectors, and you can choose them at right angles. For different eigenvalues
          you can&rsquo;t even avoid it. Compute <M>{r`\mathbf v_1 \cdot A\mathbf v_2`}</M> in two ways, by moving the symmetric <M>A</M> to the other side:
        </p>
        <MathBlock>{r`\lambda_2\,\mathbf v_1 \cdot \mathbf v_2 = \mathbf v_1 \cdot A\mathbf v_2 = A\mathbf v_1 \cdot \mathbf v_2 = \lambda_1\,\mathbf v_1 \cdot \mathbf v_2.`}</MathBlock>
        <p>
          With <M>{r`\lambda_1 \ne \lambda_2`}</M> that forces <M>{r`\mathbf v_1 \cdot \mathbf v_2 = 0`}</M>. Choose all of them at right angles and with length 1, and put them into the columns of a matrix <M>Q</M>. The entries of{" "}
          <M>{r`Q^\top Q`}</M> are their dot products, 1 on the diagonal and 0 elsewhere. So <M>{r`Q^{-1} = Q^\top`}</M>, and
        </p>
        <MathBlock>{r`A = Q\Lambda Q^\top = \lambda_1\mathbf q_1\mathbf q_1^\top + \dots + \lambda_n\mathbf q_n\mathbf q_n^\top.`}</MathBlock>
        <p>
          Here <M>{r`\Lambda`}</M> is <M>D</M> under its usual name. The sum builds <M>A</M> from layers of rank one, so you can get a matrix back from its eigenvalues and eigenvectors:
        </p>
        <MathBlock>{r`\begin{pmatrix}2&1\\1&2\end{pmatrix} = 3 \cdot \tfrac12\begin{pmatrix}1&1\\1&1\end{pmatrix} + 1 \cdot \tfrac12\begin{pmatrix}1&-1\\-1&1\end{pmatrix}.`}</MathBlock>

        <h2>Similar matrices: one motion, two coordinate systems</h2>
        <p>
          <M>A</M> and <M>B</M> are <strong>similar</strong> if <M>{r`B = S^{-1}AS`}</M> for some invertible <M>S</M>. &ldquo;Can be diagonalised&rdquo; means similar to a diagonal matrix. Similar matrices
          share the polynomial <M>{r`\det(A - \lambda I)`}</M>, and with it the eigenvalues, the trace and the determinant. They also share the rank and the number of directions for each eigenvalue. The eigenvectors
          themselves change, from <M>{r`\mathbf v`}</M> to <M>{r`S^{-1}\mathbf v`}</M>. Powers carry over: <M>{r`B^k = S^{-1}A^kS`}</M>.
        </p>
        <p>
          <strong>Sharing these numbers isn&rsquo;t enough.</strong> <M>{r`\begin{pmatrix}2&0\\0&2\end{pmatrix}`}</M> and <M>{r`\begin{pmatrix}2&1\\0&2\end{pmatrix}`}</M> have the same eigenvalues, trace,
          determinant and rank. But <M>{r`S^{-1}(2I)S`}</M> is always <M>{r`2I`}</M>. If both matrices can be diagonalised, though, equal eigenvalues (counted with repeats) are enough.
        </p>

        <h2>An equation for A is an equation for its eigenvalues</h2>
        <p>
          Suppose <M>{r`A^2 - 3A + 2I = 0`}</M>. Apply it to an eigenvector, and you get <M>{r`(\lambda^2 - 3\lambda + 2)\mathbf v = \mathbf 0`}</M>. So every eigenvalue is 1 or 2.
        </p>
        <ul>
          <li><strong>Not every solution has to appear.</strong> <M>I</M> satisfies this equation too, and has only 1.</li>
          <li>
            <strong>If the solutions are all different, <M>A</M> can be diagonalised.</strong> Here, <M>{r`\mathbf x = (A - I)\mathbf x - (A - 2I)\mathbf x`}</M> for every <M>{r`\mathbf x`}</M>. Since{" "}
            <M>{r`(A - 2I)(A - I) = 0`}</M>, the first part is stretched by 2, and the second by 1. So every vector is a sum of eigenvectors.
          </li>
          <li>
            <strong>The trace then counts.</strong> <M>{r`A^2 = I`}</M> allows 1 and −1, say <M>p</M> and <M>q</M> times. Then <M>{r`p + q = n`}</M>, and <M>{r`p - q`}</M> is the trace.
          </li>
          <li>
            <strong>A repeated solution promises nothing.</strong> <M>{r`A^2 = 0`}</M> allows only the eigenvalue 0. If such an <M>A</M> could be diagonalised, <M>D</M> would be 0, and so would <M>A</M>. The
            same goes for every <em>nilpotent</em> matrix, one with some power equal to 0.
          </li>
        </ul>
        <p>
          And one equation always holds. By the <strong>Cayley-Hamilton theorem</strong>, every matrix satisfies its own characteristic equation. For size 2:
        </p>
        <MathBlock>{r`A^2 - (\text{trace})\,A + (\det A)\,I = 0.`}</MathBlock>
        <p>
          If <M>{r`A = PDP^{-1}`}</M>, it&rsquo;s easy to see: the left side is <M>P</M> times the same expression in <M>D</M> times <M>{r`P^{-1}`}</M>, and that has <M>{r`\lambda^2 - (\text{trace})\lambda + \det A = 0`}</M> in each
          diagonal place. It&rsquo;s true for all the others as well. Use it to replace <M>{r`A^2`}</M> by <M>A</M> and <M>I</M>, again and again, until a high power is <M>{r`cA + dI`}</M>. Or multiply it by{" "}
          <M>{r`A^{-1}`}</M> and solve for the inverse. For a nilpotent matrix of size <M>n</M> it reads <M>{r`A^n = 0`}</M>, so the <M>n</M>th power is always enough.
        </p>

        <p>
          First the fifth power, the slow way and through <M>{r`PDP^{-1}`}</M>. Then the two apps from the start of the page. Last, what a computer does with a shear.
        </p>
        <CodeBlock setup={LINALG_SETUP} fromScratch={codeDiag} />
        <CodeOutput>{outDiag}</CodeOutput>
        <p>
          The last lines are a warning. For a shear, NumPy hands you a <M>P</M> without any complaint, but its two columns lie on the same line. Before you trust a <M>P</M>, check its rank.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="485, -242, 484, -241"
          title="A fifth power, by hand"
          technique="A to the k is P, D to the k, P inverse"
          given={<>Find <M>{r`A^5`}</M> for <M>{r`A = \begin{pmatrix}5&-2\\4&-1\end{pmatrix}`}</M>. Give the first row, then the second.</>}
          read={<>Four multiplications of matrices, or one diagonalisation.</>}
          plan={<>Eigenvalues, eigenvectors, <M>P</M> and its inverse. Then only two numbers are raised to a power.</>}
          steps={[
            { do: <>Find the eigenvalues. The trace is <M>{r`5 - 1 = 4`}</M> and the determinant is <M>{r`-5 + 8 = 3`}</M>.</>, math: r`\lambda^2 - 4\lambda + 3 = 0 \;\Rightarrow\; \lambda = 3 \text{ or } \lambda = 1` },
            { do: <>Find an eigenvector for each. (It’s the first example of the last page.)</>, math: r`3: \; (1, 1), \qquad 1: \; (1, 2)` },
            { do: <>Put the eigenvectors into the columns of <M>{r`P`}</M>, and the eigenvalues onto the diagonal of <M>{r`D`}</M>, in the same order.</>, math: r`P = \begin{pmatrix}1&1\\1&2\end{pmatrix}, \qquad D = \begin{pmatrix}3&0\\0&1\end{pmatrix}` },
            { do: <>Find the inverse of <M>{r`P`}</M>. Its determinant is <M>{r`2 - 1 = 1`}</M>.</>, math: r`P^{-1} = \begin{pmatrix}2&-1\\-1&1\end{pmatrix}` },
            { do: <>Raise <M>{r`D`}</M> to the fifth power. Only the diagonal changes.</>, math: r`3^5 = 243, \qquad 1^5 = 1` },
            { do: <>Multiply <M>{r`P`}</M> by <M>{r`D^5`}</M>. That multiplies the first column by 243, and the second by 1.</>, math: r`PD^5 = \begin{pmatrix}243&1\\243&2\end{pmatrix}` },
            { do: <>Multiply by <M>{r`P^{-1}`}</M>, entry by entry.</>, math: r`\begin{aligned}243 \cdot 2 + 1 \cdot (-1) &= 485\\ 243 \cdot (-1) + 1 \cdot 1 &= -242\\ 243 \cdot 2 + 2 \cdot (-1) &= 484\\ 243 \cdot (-1) + 2 \cdot 1 &= -241\end{aligned}` },
          ]}
          answer={<><M>{r`\begin{pmatrix}485&-242\\484&-241\end{pmatrix}`}</M>.</>}
          check={<>Trace <M>{r`485 - 241 = 244`}</M>, and <M>{r`3^5 + 1^5 = 244`}</M>.</>}
          trap={<>Raising the entries of <M>A</M> to the fifth power. That works only for a diagonal matrix.</>}
        />

        <Worked
          n={2}
          verify="4, 2, 1"
          title="A repeated eigenvalue, and a letter"
          technique="count directions through the rank"
          given={<>For which <M>k</M> can <M>{r`A = \begin{pmatrix}2&1&k\\0&3&4\\0&0&2\end{pmatrix}`}</M> be diagonalised? How many independent eigenvectors does the eigenvalue 2 have for that <M>k</M>, and how many
            for any other?</>}
          read={<>The eigenvalues are on the diagonal: 2, 3, 2. Only the repeated one can cause trouble.</>}
          plan={<>2 has two places, so it needs two directions. That means that <M>{r`A - 2I`}</M> has rank 1.</>}
          steps={[
            { do: <>The matrix is triangular, so its eigenvalues stand on the diagonal: 2, 3 and 2.</> },
            { do: <>3 appears once, and that never makes trouble. 2 appears twice, so it needs two independent eigenvectors.</> },
            { do: <>How many does it have? That’s 3 minus the rank of <M>{r`A - 2I`}</M>. Subtract 2 from the diagonal.</>, math: r`A - 2I = \begin{pmatrix}0&1&k\\0&1&4\\0&0&0\end{pmatrix}` },
            { do: <>For two eigenvectors the rank must be 1. Subtract row 1 from row 2.</>, math: r`(0, 1, 4) - (0, 1, k) = (0, 0, 4 - k)` },
            { do: <><strong>For <M>{r`k = 4`}</M></strong> that’s a row of zeros. The rank is 1.</>, math: r`3 - 1 = 2 \text{ eigenvectors}` },
            { do: <><strong>For any other <M>{r`k`}</M></strong> a second pivot is left. The rank is 2.</>, math: r`3 - 2 = 1 \text{ eigenvector}` },
          ]}
          answer={<><M>{r`k = 4`}</M>, with 2 directions. For any other <M>k</M> there&rsquo;s 1.</>}
          check={<>For <M>{r`k = 4`}</M>, <M>{r`(1, 0, 0)`}</M> and <M>{r`(0, -4, 1)`}</M> are both stretched by 2: the second goes to <M>{r`(-4 + 4,\ -12 + 4,\ 2) = (0, -8, 2)`}</M>.</>}
          trap={<>Answering &ldquo;never, because 2 is repeated&rdquo;. Repeated only means that you have to count.</>}
        />

        <Worked
          n={3}
          verify="0.8, 0.7"
          title="Sunny or rainy"
          technique="the part with the factor 1, plus a part that shrinks"
          given={<>After a sunny day the next one is sunny with probability 0.9. After a rainy day it&rsquo;s sunny with probability 0.4. Today it rains. What&rsquo;s the probability of sun far in the future, and in
            exactly three days?</>}
          read={<>The vector is (probability of sun, probability of rain). It starts as <M>{r`(0, 1)`}</M>.</>}
          plan={<>The columns say what follows a sunny and a rainy day. They add up to 1, so 1 is an eigenvalue, and the trace gives the other one.</>}
          parts={[
            {
              title: <>Set it up</>,
              steps: [
                { do: <>Write today as a vector: the chance of sun, then the chance of rain. It rains, so that’s</>, math: r`(0, 1)` },
                { do: <>Put into the first column what follows a sunny day, and into the second what follows a rainy one.</>, math: r`A = \begin{pmatrix}0.9&0.4\\0.1&0.6\end{pmatrix}` },
                { do: <>Each column adds up to 1, so 1 is an eigenvalue. The trace gives you the other one.</>, math: r`0.9 + 0.6 - 1 = 0.5` },
              ],
            },
            {
              title: <>Far in the future</>,
              steps: [
                { do: <>Only the part with the factor 1 survives. So find the eigenvector for 1.</>, math: r`A - I = \begin{pmatrix}-0.1&0.4\\0.1&-0.4\end{pmatrix}` },
                { do: <>The first row says</>, math: r`-0.1x + 0.4y = 0 \;\Rightarrow\; x = 4y \;\Rightarrow\; (4, 1)` },
                { do: <>Scale it so that the two chances add up to 1.</>, math: r`\tfrac15\,(4, 1) = (0.8, 0.2)` },
              ],
              so: <>0.8</>,
            },
            {
              title: <>In exactly three days</>,
              steps: [
                { do: <>Split today into the part that stays and the rest.</>, math: r`(0, 1) = (0.8, 0.2) + (-0.8, 0.8)` },
                { do: <>The rest belongs to the factor 0.5, and it shrinks by that every day. After three days:</>, math: r`0.5^3 = 0.125` },
                { do: <>So the chance of sun is</>, math: r`0.8 - 0.8 \cdot 0.125 = 0.8 - 0.1 = 0.7` },
              ],
              so: <>0.7</>,
            },
          ]}
          answer={<>0.8 far in the future, and 0.7 in three days.</>}
          check={<>Step by step: 0.4, then <M>{r`0.9 \cdot 0.4 + 0.4 \cdot 0.6 = 0.6`}</M>, then <M>{r`0.9 \cdot 0.6 + 0.4 \cdot 0.4 = 0.7`}</M>.</>}
          trap={<>Putting the probabilities into the rows, and then multiplying as before. With rows that add up to 1, the vector has to stand on the left.</>}
        />

        <Worked
          n={4}
          verify="101, 100, -100, -99"
          title="A power without enough eigenvectors"
          technique="split off the eigenvalue: A = I + N"
          given={<>Find <M>{r`A^{100}`}</M> for <M>{r`A = \begin{pmatrix}2&1\\-1&0\end{pmatrix}`}</M>. Give the first row, then the second.</>}
          read={<>Trace 2 and determinant 1, so 1 twice. <M>A</M> isn&rsquo;t <M>I</M>, so it can&rsquo;t be diagonalised.</>}
          plan={<>Cayley-Hamilton still holds: <M>{r`A^2 - 2A + I = (A - I)^2 = 0`}</M>. So <M>{r`N = A - I`}</M> has the square 0, and powers of <M>{r`I + N`}</M> stay short.</>}
          steps={[
            { do: <>Find the characteristic equation. The trace is 2, and the determinant is <M>{r`0 + 1 = 1`}</M>.</>, math: r`\lambda^2 - 2\lambda + 1 = (\lambda - 1)^2 = 0` },
            { do: <>So 1 is the only eigenvalue. <M>{r`A`}</M> isn’t <M>{r`I`}</M>, so it can’t be diagonalised. Split off the eigenvalue instead.</>, math: r`A = I + N, \qquad N = A - I = \begin{pmatrix}1&1\\-1&-1\end{pmatrix}` },
            { do: <>Square <M>{r`N`}</M>.</>, math: r`N^2 = \begin{pmatrix}1 - 1&1 - 1\\-1 + 1&-1 + 1\end{pmatrix} = \begin{pmatrix}0&0\\0&0\end{pmatrix}` },
            { do: <><M>{r`I`}</M> and <M>{r`N`}</M> commute, so expand as with numbers. Everything with <M>{r`N^2`}</M> in it is 0.</>, math: r`(I + N)^{100} = I + 100N` },
            { do: <>Put it together.</>, math: r`\begin{pmatrix}1&0\\0&1\end{pmatrix} + \begin{pmatrix}100&100\\-100&-100\end{pmatrix} = \begin{pmatrix}101&100\\-100&-99\end{pmatrix}` },
          ]}
          answer={<><M>{r`\begin{pmatrix}101&100\\-100&-99\end{pmatrix}`}</M>.</>}
          check={<>The determinant must be <M>{r`1^{100} = 1`}</M>: <M>{r`-101 \cdot 99 + 100 \cdot 100 = -9999 + 10000 = 1`}</M>.</>}
          trap={<>Using <M>{r`PD^kP^{-1}`}</M> with the same eigenvector in both columns. Such a <M>P</M> has no inverse.</>}
        />

        <Proof title="why a symmetric matrix always has enough directions" color={LIME}>
          <p>
            <strong>Step 1: every eigenvalue is real.</strong> Let <M>{r`A\mathbf v = \lambda\mathbf v`}</M>, where <M>{r`\lambda`}</M> and <M>{r`\mathbf v`}</M> might be complex. A bar turns every <M>i</M> into{" "}
            <M>{r`-i`}</M>. Look at the number <M>{r`s = \bar{\mathbf v}^\top A\mathbf v`}</M>. Since <M>A</M> is real, its bar is <M>{r`\mathbf v^\top A\bar{\mathbf v}`}</M>. A number is its own transpose, so
            that&rsquo;s <M>{r`\bar{\mathbf v}^\top A^\top\mathbf v`}</M>. And <M>{r`A^\top = A`}</M>, so it&rsquo;s <M>s</M> again. A number that equals its own bar is real. But <M>s</M> is also{" "}
            <M>{r`\lambda\,\bar{\mathbf v}^\top\mathbf v`}</M>, and <M>{r`\bar{\mathbf v}^\top\mathbf v`}</M> is the sum of the squared sizes of the entries, real and positive. So <M>{r`\lambda`}</M> is real. The matrix{" "}
            <M>{r`A - \lambda I`}</M> is then real and has no inverse, so there&rsquo;s a real eigenvector too.
          </p>
          <p>
            <strong>Step 2: what&rsquo;s perpendicular stays perpendicular.</strong> Take one eigenvector <M>{r`\mathbf q_1`}</M> of length 1. If <M>{r`\mathbf x`}</M> is perpendicular to it, so is{" "}
            <M>{r`A\mathbf x`}</M>:
          </p>
          <MathBlock>{r`\mathbf q_1 \cdot A\mathbf x = A\mathbf q_1 \cdot \mathbf x = \lambda_1\,\mathbf q_1 \cdot \mathbf x = 0.`}</MathBlock>
          <p>
            <strong>Step 3: repeat, one dimension lower.</strong> The vectors perpendicular to <M>{r`\mathbf q_1`}</M> form a space of dimension <M>{r`n - 1`}</M>, and <M>A</M> maps it into itself. Choose a basis{" "}
            <M>{r`\mathbf u_2, \dots, \mathbf u_n`}</M> of it, with vectors of length 1 at right angles (the next page shows how). In that basis, <M>A</M> has the entries <M>{r`\mathbf u_i \cdot A\mathbf u_j`}</M>. That&rsquo;s the same as{" "}
            <M>{r`\mathbf u_j \cdot A\mathbf u_i`}</M>, so it&rsquo;s a smaller symmetric matrix. By step 1 it has a real eigenvector, and that gives <M>{r`\mathbf q_2`}</M>, perpendicular to{" "}
            <M>{r`\mathbf q_1`}</M>. Go on like this. After <M>n</M> steps you have <M>n</M> eigenvectors at right angles.
          </p>
          <p>
            A shear fails at step 2. Its eigenvector is <M>{r`(1, 0)`}</M>, but the perpendicular <M>{r`(0, 1)`}</M> gets tilted.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Not diagonalising when you don&rsquo;t have to. An equation, a trace, or two steps with the one vector you care about often say everything. Ask what&rsquo;s wanted before you look for{" "}
          <M>P</M>.
        </p>
        <Practice accent={LIME} problems={DIAGONAL_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/eigenvectors", label: "Eigenvalues and eigenvectors" }}
          next={{ href: "/learn/math-foundations/orthogonal-matrices", label: "Orthogonal matrices and rotations" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: a covariance matrix is symmetric, so the spectral theorem hands <Link href="/learn/pca/eigenvectors" style={link}>principal component analysis</Link> its perpendicular axes. And in
          reinforcement learning, <Link href="/learn/markov-decision-processes/convergence-rate" style={link}>the error of policy evaluation</Link> dies out like the powers of a number below 1.
        </p>
      </div>
    </article>
  );
}

const codeDiag = `A = np.array([[5, -2], [4, -1]])
P = np.array([[1, 1], [1, 2]])             # the eigenvectors, as columns
D = np.array([[3, 0], [0, 1]])             # their eigenvalues, in the same order
P_inverse = np.array([[2, -1], [-1, 1]])

slow = A @ A @ A @ A @ A
D_to_the_5 = np.array([[3**5, 0], [0, 1**5]])
quick = P @ D_to_the_5 @ P_inverse
print("the slow way:  ", slow.tolist())
print("through P and D:", quick.tolist())

# 4 million users, all with Finch at first: (4, 0) = (3, 1) + (1, -1)
for month in [1, 5, 10, 50]:
    finch = 3 + 0.6**month
    wren = 1 - 0.6**month
    print("month", month, "  Finch", round(finch, 6), "  Wren", round(wren, 6))

# a shear has only one direction. What does the computer hand you?
shear = np.array([[2.0, 1.0], [0.0, 2.0]])
values, vectors = np.linalg.eig(shear)
print("eigenvalues of the shear:", values)
print("its 'eigenvectors', as columns:")
print(np.round(vectors, 6))`;

const outDiag = `the slow way:   [[485, -242], [484, -241]]
through P and D: [[485, -242], [484, -241]]
month 1   Finch 3.6   Wren 0.4
month 5   Finch 3.07776   Wren 0.92224
month 10   Finch 3.006047   Wren 0.993953
month 50   Finch 3.0   Wren 1.0
eigenvalues of the shear: [2. 2.]
its 'eigenvectors', as columns:
[[ 1. -1.]
 [ 0.  0.]]`;
