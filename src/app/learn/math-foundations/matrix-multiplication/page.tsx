import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { ProductViewsLab } from "@/components/labs/ProductViewsLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { MATRIX_PROBLEMS } from "@/content/math/matrixAlgebra";

export const metadata = {
  title: "Matrix algebra — Manifold",
  description:
    "Matrix multiplication means doing one transformation after another. Four ways to see a product, what doesn't work as it does with numbers, the rules for transpose, trace and inverse, and the special matrices you'll keep meeting. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function MatrixAlgebraPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Linear algebra", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 50 minutes, and the practice is most of it"
        title={<>Matrix algebra</>}
        intro={<>Put on your socks, then your shoes. The other order gives a different result. Multiplying matrices is like that, and once you know why, the odd rule with rows and columns
          stops looking odd.</>}
      />

      <div className="lesson">
        <h2>One move after another</h2>
        <p>
          A matrix <Link href="/learn/math-foundations/matrices" style={link}>moves vectors</Link>. If <M>B</M> moves <M>{r`\mathbf x`}</M> and then <M>A</M> moves the result, the two moves
          together are again a single matrix. That matrix is the <strong>product</strong> <M>{r`AB`}</M>:
        </p>
        <MathBlock>{r`(AB)\,\mathbf x = A\,(B\,\mathbf x).`}</MathBlock>
        <p>
          Read it from right to left: <M>B</M> acts first. The output of <M>B</M> has to fit into <M>A</M>, so the inner sizes must match. An <M>{r`m \times n`}</M> matrix times an{" "}
          <M>{r`n \times p`}</M> matrix is <M>{r`m \times p`}</M>.
        </p>

        <h2>Four ways to see the same product</h2>
        <ul>
          <li><strong>Entry by entry:</strong> row <M>i</M> of <M>A</M> with column <M>j</M> of <M>B</M>, multiplied and added up.</li>
          <li><strong>By columns:</strong> column <M>j</M> of <M>{r`AB`}</M> is <M>A</M> times column <M>j</M> of <M>B</M>. So it&rsquo;s a combination of the columns of <M>A</M>.</li>
          <li><strong>By rows:</strong> row <M>i</M> of <M>{r`AB`}</M> is a combination of the rows of <M>B</M>.</li>
          <li><strong>As a sum of layers:</strong> column <M>k</M> of <M>A</M> times row <M>k</M> of <M>B</M> is a whole matrix. Add up all these layers.</li>
        </ul>

        <PredictPrompt
          accent={LIME}
          prompt={<><M>A</M> is 2 by 3 and <M>B</M> is 3 by 2. You only want the second column of <M>{r`AB`}</M>. What do you need?</>}
          options={["All of A and all of B", "All of A, and the second column of B", "The second column of A, and all of B", "The second column of each"]}
          nudge="Locked in. In the lab, choose “by columns” and tap the second column."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Go through the four views. In the last one, add the layers one at a time. Which view would you use to see at once that every column of <M>{r`AB`}</M> lies in the span of the
            columns of <M>A</M>?</>}
          insight={<>They all give the same matrix with the same multiplications, in a different order. The column view shows that a product can&rsquo;t reach further than <M>A</M> does. And the
            layers show <M>{r`AB`}</M> as a sum of very simple matrices. That&rsquo;s how image compression and recommender systems see one.</>}
        >
          <ProductViewsLab />
        </LabFrame>

        <h2>What carries over from numbers, and what doesn&rsquo;t</h2>
        <p>You may regroup and you may expand brackets: <M>{r`(AB)C = A(BC)`}</M> and <M>{r`A(B + C) = AB + AC`}</M>. Three habits from numbers fail:</p>
        <ul>
          <li><strong>Order matters.</strong> <M>{r`AB`}</M> and <M>{r`BA`}</M> are usually different, and one of them may not even exist.</li>
          <li><strong>A product can be 0 without a zero factor.</strong> The matrix <M>{r`N = \begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M> has <M>{r`N^2 = 0`}</M>.</li>
          <li><strong>You can&rsquo;t cancel.</strong> <M>{r`AB = AC`}</M> doesn&rsquo;t give <M>{r`B = C`}</M>, unless <M>A</M> has an inverse.</li>
        </ul>
        <p>
          So <M>{r`(A + B)^2 = A^2 + AB + BA + B^2`}</M>, and the middle doesn&rsquo;t turn into <M>{r`2AB`}</M>. It does if <M>A</M> and <M>B</M> commute, and every matrix commutes with{" "}
          <M>I</M>, with its own powers and with its inverse.
        </p>

        <h2>Transpose, inverse, trace</h2>
        <p>
          The <strong>transpose</strong> <M>{r`A^\top`}</M> turns rows into columns. The <strong>inverse</strong> <M>{r`A^{-1}`}</M> undoes a square matrix, if anything can:{" "}
          <M>{r`AA^{-1} = A^{-1}A = I`}</M>. The <strong>trace</strong> is the sum of the diagonal.
        </p>
        <MathBlock>{r`(AB)^\top = B^\top A^\top, \qquad (AB)^{-1} = B^{-1}A^{-1}, \qquad \operatorname{tr}(AB) = \operatorname{tr}(BA).`}</MathBlock>
        <p>
          The first two reverse the order. To undo socks and shoes, take off the shoes first. The third says that the trace doesn&rsquo;t care which one comes first, even when{" "}
          <M>{r`AB`}</M> and <M>{r`BA`}</M> have different sizes. For 2 by 2 matrices the inverse is worth knowing by heart:
        </p>
        <MathBlock>{r`\begin{pmatrix}a & b\\ c & d\end{pmatrix}^{-1} = \frac{1}{ad - bc}\begin{pmatrix}d & -b\\ -c & a\end{pmatrix}.`}</MathBlock>
        <p>Swap the diagonal, flip the other two signs, divide by the determinant. If that&rsquo;s 0, there&rsquo;s no inverse.</p>

        <h2>Matrices with a name</h2>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 470 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>name</th><th style={cell}>means</th><th style={cell}>good to know</th></tr></thead>
            <tbody>
              <tr style={line}><td style={cell}>diagonal</td><td style={cell}>0 off the diagonal</td><td style={cell}>powers and products go entry by entry</td></tr>
              <tr style={line}><td style={cell}>upper triangular</td><td style={cell}>0 below the diagonal</td><td style={cell}>products stay triangular, and their diagonals multiply</td></tr>
              <tr style={line}><td style={cell}>symmetric</td><td style={cell}><M>{r`A^\top = A`}</M></td><td style={cell}><M>{r`B^\top B`}</M> always is, for any <M>B</M></td></tr>
              <tr style={line}><td style={cell}>skew-symmetric</td><td style={cell}><M>{r`A^\top = -A`}</M></td><td style={cell}>0 on the diagonal, and <M>{r`\mathbf x^\top A\mathbf x = 0`}</M></td></tr>
              <tr style={line}><td style={cell}>nilpotent</td><td style={cell}>some power is 0</td><td style={cell}>such as triangular with a zero diagonal</td></tr>
              <tr><td style={cell}>rank one</td><td style={cell}><M>{r`\mathbf u\mathbf v^\top`}</M></td><td style={cell}>every row is a multiple of <M>{r`\mathbf v^\top`}</M></td></tr>
            </tbody>
          </table>
        </div>
        <p>Every square matrix is a symmetric one plus a skew-symmetric one, and in only one way:</p>
        <MathBlock>{r`A = \tfrac12(A + A^\top) + \tfrac12(A - A^\top).`}</MathBlock>

        <Callout color={LIME} title={<>The same letters, a number or a matrix</>}>
          <p style={{ marginBottom: 0 }}>
            <M>{r`\mathbf u^\top\mathbf v`}</M> is a single number, the dot product. <M>{r`\mathbf u\mathbf v^\top`}</M> is a whole matrix. And because you may regroup,{" "}
            <M>{r`(\mathbf u\mathbf v^\top)(\mathbf u\mathbf v^\top) = \mathbf u\,(\mathbf v^\top\mathbf u)\,\mathbf v^\top`}</M>. In the middle there&rsquo;s a number, and it can move out. That one
            step makes high powers easy.
          </p>
        </Callout>

        <CodeBlock setup={LINALG_SETUP} fromScratch={codeMat} />
        <CodeOutput>{outMat}</CodeOutput>
        <p>
          Multiplying an <M>{r`m \times n`}</M> by an <M>{r`n \times p`}</M> matrix takes <M>{r`mnp`}</M> multiplications. So the brackets don&rsquo;t change the result, and they can change the
          work enormously.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2, 1, 0"
          title="Only the part you need"
          technique="one entry is a row times a column"
          given={<><M>{r`A = \begin{pmatrix}1&2&0\\3&1&-1\end{pmatrix}`}</M> and <M>{r`B = \begin{pmatrix}2&1&0\\1&0&4\\5&3&2\end{pmatrix}`}</M>. Find the entry of <M>{r`AB`}</M> in row 2 and column 3,
            and then its second column.</>}
          read={<>The product is 2 by 3. You need three of its six entries at most.</>}
          plan={<>Row 2 of <M>A</M> with column 3 of <M>B</M>. Then <M>A</M> times column 2 of <M>B</M>.</>}
          steps={[
            { math: r`3 \cdot 0 + 1 \cdot 4 + (-1) \cdot 2 = 2`, why: <>The entry.</> },
            { math: r`A\begin{pmatrix}1\\0\\3\end{pmatrix} = 1\begin{pmatrix}1\\3\end{pmatrix} + 0\begin{pmatrix}2\\1\end{pmatrix} + 3\begin{pmatrix}0\\-1\end{pmatrix} = \begin{pmatrix}1\\0\end{pmatrix}`, why: <>The column, as a combination of the columns of <M>A</M>.</> },
          ]}
          answer={<>2, and the column <M>{r`(1, 0)`}</M>.</>}
          check={<>Row 1 with column 2: <M>{r`1 \cdot 1 + 2 \cdot 0 + 0 \cdot 3 = 1`}</M>.</>}
          trap={<>Computing all of <M>{r`AB`}</M> first. For big matrices, that&rsquo;s the whole cost.</>}
        />

        <Worked
          n={2}
          verify="3, -1"
          title="Solve with an inverse"
          technique="swap, flip, divide"
          given={<>Find <M>{r`\mathbf x`}</M> with <M>{r`\begin{pmatrix}3&5\\1&2\end{pmatrix}\mathbf x = \begin{pmatrix}4\\1\end{pmatrix}`}</M>.</>}
          read={<>Multiply both sides by the inverse from the left.</>}
          plan={<>The determinant is <M>{r`6 - 5 = 1`}</M>, so nothing has to be divided.</>}
          steps={[
            { math: r`A^{-1} = \begin{pmatrix}2&-5\\-1&3\end{pmatrix}`, why: <>Swap 3 and 2, flip the signs of 5 and 1.</> },
            { math: r`\mathbf x = \begin{pmatrix}2 \cdot 4 - 5 \cdot 1\\-4 + 3 \cdot 1\end{pmatrix} = \begin{pmatrix}3\\-1\end{pmatrix}`, why: <>Times the right side.</> },
          ]}
          answer={<><M>{r`(3, -1)`}</M>.</>}
          check={<><M>{r`3 \cdot 3 - 5 = 4`}</M> and <M>{r`3 - 2 = 1`}</M>.</>}
          trap={<>Multiplying from the right. <M>{r`\mathbf b A^{-1}`}</M> doesn&rsquo;t even have matching sizes.</>}
        />

        <Worked
          n={3}
          verify="32, 4096"
          title="Powers of a rank-one matrix"
          technique="pull the number out of the middle"
          given={<><M>{r`\mathbf u = (1, 2, 3)`}</M>, <M>{r`\mathbf v = (4, 5, 6)`}</M> and <M>{r`A = \mathbf u\mathbf v^\top`}</M>. Find the trace of <M>A</M> and the upper left entry of{" "}
            <M>{r`A^3`}</M>.</>}
          read={<><M>A</M> is 3 by 3, with the entries <M>{r`u_iv_j`}</M>.</>}
          plan={<>The trace is <M>{r`\sum u_iv_i`}</M>, the dot product. The same number turns up inside the powers.</>}
          steps={[
            { math: r`\operatorname{tr}A = 4 + 10 + 18 = 32`, why: <>The dot product <M>{r`\mathbf v^\top\mathbf u`}</M>.</> },
            { math: r`A^3 = \mathbf u(\mathbf v^\top\mathbf u)(\mathbf v^\top\mathbf u)\mathbf v^\top = 32^2A`, why: <>Regroup.</> },
            { math: r`32^2 \cdot 1 \cdot 4 = 4096`, why: <>The upper left entry of <M>A</M> is <M>{r`u_1v_1 = 4`}</M>.</> },
          ]}
          answer={<>32 and 4096.</>}
          check={<><M>{r`\operatorname{tr}(\mathbf u\mathbf v^\top) = \operatorname{tr}(\mathbf v^\top\mathbf u)`}</M> is the rule <M>{r`\operatorname{tr}(AB) = \operatorname{tr}(BA)`}</M> with a 1 by 1
            matrix on the right.</>}
          trap={<>Cubing the entries. <M>{r`4^3 = 64`}</M> has nothing to do with it.</>}
        />

        <Worked
          n={4}
          verify="10, 45"
          title="A high power that stops early"
          technique="write it as I + N, and use the binomial formula"
          given={<><M>{r`A = \begin{pmatrix}1&1&0\\0&1&1\\0&0&1\end{pmatrix}`}</M>. Find the entries of <M>{r`A^{10}`}</M> in row 1: in column 2 and in column 3.</>}
          read={<>Ones on the diagonal, and just above it. So <M>{r`A = I + N`}</M> with a nilpotent <M>N</M>.</>}
          plan={<><M>I</M> commutes with <M>N</M>, so the binomial formula works. And <M>{r`N^3 = 0`}</M>, so only three terms are left.</>}
          steps={[
            { math: r`N^2 = \begin{pmatrix}0&0&1\\0&0&0\\0&0&0\end{pmatrix}, \qquad N^3 = 0`, why: <>Every multiplication moves the ones a step up.</> },
            { math: r`A^{10} = I + 10N + \tfrac{10 \cdot 9}{2}N^2`, why: <>The rest is 0.</> },
            { math: r`(A^{10})_{12} = 10, \qquad (A^{10})_{13} = 45`, why: <><M>N</M> has its 1 in column 2, and <M>{r`N^2`}</M> in column 3.</> },
          ]}
          answer={<>10 and 45.</>}
          check={<><M>{r`A^2`}</M> has the first row <M>{r`(1, 2, 1)`}</M>, and the formula gives <M>{r`2`}</M> and <M>{r`\tfrac{2 \cdot 1}2 = 1`}</M>.</>}
          trap={<>Using the binomial formula for two matrices that don&rsquo;t commute.</>}
        />

        <Proof title="the three rules" color={LIME}>
          <p>
            <strong>Transpose.</strong> The entry of <M>{r`(AB)^\top`}</M> in row <M>i</M> and column <M>j</M> is the entry of <M>{r`AB`}</M> in row <M>j</M> and column <M>i</M>:{" "}
            <M>{r`\sum_k a_{jk}b_{ki}`}</M>. The entry of <M>{r`B^\top A^\top`}</M> is <M>{r`\sum_k (B^\top)_{ik}(A^\top)_{kj} = \sum_k b_{ki}a_{jk}`}</M>. The same.
          </p>
          <p>
            <strong>Inverse.</strong> Multiply and see: <M>{r`(AB)(B^{-1}A^{-1}) = A(BB^{-1})A^{-1} = AA^{-1} = I`}</M>.
          </p>
          <p>
            <strong>Trace.</strong> <M>{r`\operatorname{tr}(AB) = \sum_i\sum_k a_{ik}b_{ki}`}</M>. Swap the two sums and you read off <M>{r`\sum_k\sum_i b_{ki}a_{ik} = \operatorname{tr}(BA)`}</M>. For
            three factors you may turn them round in a circle, <M>{r`\operatorname{tr}(ABC) = \operatorname{tr}(CAB)`}</M>. You may not swap two neighbours.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Regrouping. A product with a number hidden in the middle, or an equation that factors once you add <M>I</M>. If you find yourself multiplying large matrices, there&rsquo;s a shorter way.</p>
        <Practice accent={LIME} problems={MATRIX_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/matrices", label: <>← Matrices as transformations</> }}
          next={{ href: "/learn/math-foundations/gaussian-elimination", label: <>Next up · Gaussian elimination →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: <M>{r`X^\top X`}</M>, a data matrix with its own transpose, is at the heart of both{" "}
          <Link href="/learn/linear-regression/the-normal-equation" style={link}>least squares</Link> and{" "}
          <Link href="/learn/pca/centering-and-covariance" style={link}>PCA</Link>. And a neural network is a chain of products with something bent in between.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "7px 16px 7px 0", verticalAlign: "top" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };

const codeMat = `A = np.array([[1, 2, 0], [3, 1, -1]])
B = np.array([[2, 1, 0], [1, 0, 4], [5, 3, 2]])

by_entry = np.array([[sum(A[i, k] * B[k, j] for k in range(3)) for j in range(3)] for i in range(2)])
by_column = np.column_stack([A @ B[:, j] for j in range(3)])
by_layer = sum(np.outer(A[:, k], B[k]) for k in range(3))
print(by_entry)
print("all the same:", (by_entry == by_column).all() and (by_entry == by_layer).all())

C, D = np.array([[1, 1], [0, 1]]), np.array([[1, 0], [1, 1]])
print("CD =", (C @ D).tolist(), "  DC =", (D @ C).tolist(), "  traces", np.trace(C @ D), np.trace(D @ C))`;

const outMat = `[[4 1 8]
 [2 0 2]]
all the same: True
CD = [[2, 1], [1, 1]]   DC = [[1, 1], [1, 2]]   traces 3 3`;
