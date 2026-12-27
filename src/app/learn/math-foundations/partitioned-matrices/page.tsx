import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { BlockCutLab } from "@/components/labs/BlockCutLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { BLOCK_PROBLEMS } from "@/content/math/partitioned";

export const metadata = {
  title: "Partitioned matrices — Manifold",
  description:
    "Cut a matrix into blocks and calculate with the blocks as if they were numbers. Which cuts fit, block triangular matrices and their inverse, the Schur complement, small corrections of a big inverse, and why data can be processed in batches. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function PartitionedPage() {
  return (
    <article>
      <LessonHeader
        chips={["Linear algebra", "Core idea"]}
        title={<>Partitioned matrices</>}
        intro={<>Your data set is too large for memory, and you need <M>{r`X^\top X`}</M> anyway. So you cut it into pieces, work on each, and put the results together. When is that allowed?</>}
      />

      <div className="lesson">
        <h2>Blocks multiply like numbers</h2>
        <p>
          Every entry of a product is one sum, along a row of the left matrix and down a column of the right one. A sum may be split in two. So cut the left matrix between two columns and the right one
          between the same two rows, and every sum is cut at the same place:
        </p>
        <MathBlock>{r`\begin{pmatrix}A_1&A_2\end{pmatrix}\begin{pmatrix}B_1\\B_2\end{pmatrix} = A_1B_1 + A_2B_2.`}</MathBlock>
        <p>Cut both of them both ways, and it looks like a product of two 2 by 2 matrices:</p>
        <MathBlock>{r`\begin{pmatrix}A&B\\C&D\end{pmatrix}\begin{pmatrix}E&F\\G&H\end{pmatrix} = \begin{pmatrix}AE + BG&AF + BH\\CE + DG&CF + DH\end{pmatrix}.`}</MathBlock>
        <ul>
          <li><strong>Two cuts must agree:</strong> the one between columns on the left, and the one between rows on the right. They cut the same sum.</li>
          <li><strong>The other two are free.</strong> They only decide where the product gets cut.</li>
          <li><strong>Keep the order.</strong> It&rsquo;s <M>{r`AF`}</M> and never <M>{r`FA`}</M>, because blocks are still matrices.</li>
        </ul>
        <p>
          Cut into single rows or single columns, and you&rsquo;re back at <Link href="/learn/math-foundations/matrix-multiplication" style={link}>the row and column views of a product</Link>. To transpose,
          transpose every block, and let the two off the diagonal change places:
        </p>
        <MathBlock>{r`\begin{pmatrix}A&B\\C&D\end{pmatrix}^\top = \begin{pmatrix}A^\top&C^\top\\B^\top&D^\top\end{pmatrix}.`}</MathBlock>

        <PredictPrompt
          accent={LIME}
          prompt={<><M>A</M> is 3 by 4 and <M>B</M> is 4 by 3. You cut the columns of <M>A</M> into 3 + 1. What does that force on <M>B</M>, if you want <M>{r`AB`}</M> in blocks?</>}
          options={["Rows cut into 3 + 1, columns as you like", "Rows cut into 1 + 3, columns as you like", "Rows and columns both cut", "Columns cut into 3 + 1 as well"]}
          nudge="Locked in. The lab starts with cuts that fit. Set the columns of A to 3 + 1 and look for all the settings of B that work."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Tap a block of the product and see which blocks make it. Then move only the cut through the columns of <M>A</M>. Which other cut do you have to move to repair it? Which two can you move
            without breaking anything?</>}
          insight={<>Four cuts, and only two of them depend on each other: the columns of <M>A</M> and the rows of <M>B</M>. Wherever those two stand, as long as they stand at the same place, the product is
            the same. Only its sums are cut elsewhere.</>}
        >
          <BlockCutLab />
        </LabFrame>

        <h2>A block of zeros takes the matrix apart</h2>
        <p>
          In a <strong>block diagonal</strong> matrix, square blocks stand on the diagonal and there are zeros everywhere else. The blocks never meet. So you multiply, raise to a power and invert one block at
          a time. The determinants multiply, the ranks add up, and the eigenvalues are those of all the blocks together.
        </p>
        <p>
          In a <strong>block triangular</strong> matrix there&rsquo;s one more block, with square <M>A</M> and <M>D</M>:
        </p>
        <MathBlock>{r`M = \begin{pmatrix}A&B\\0&D\end{pmatrix}, \qquad M^2 = \begin{pmatrix}A^2&AB + BD\\0&D^2\end{pmatrix}.`}</MathBlock>
        <ul>
          <li><strong>Powers</strong> keep the shape, with <M>{r`A^k`}</M> and <M>{r`D^k`}</M> on the diagonal. Only the corner is a mixture.</li>
          <li>
            <strong>Determinant:</strong> <M>{r`\det M = \det A\,\det D`}</M>, whatever <M>B</M> is. That&rsquo;s because{" "}
            <M>{r`M = \begin{pmatrix}I&0\\0&D\end{pmatrix}\begin{pmatrix}A&B\\0&I\end{pmatrix}`}</M>, and the two factors have the determinants <M>{r`\det D`}</M> and <M>{r`\det A`}</M>.
          </li>
          <li><strong>Eigenvalues:</strong> those of <M>A</M> and those of <M>D</M>. <M>{r`M - \lambda I`}</M> has the same shape, so its determinant splits too.</li>
          <li>
            <strong>Rank:</strong> at least <M>{r`\operatorname{rank}A + \operatorname{rank}D`}</M>. It can be more: <M>{r`\begin{pmatrix}0&1\\0&0\end{pmatrix}`}</M>, cut into single numbers, has two zeros on
            the diagonal and rank 1.
          </li>
        </ul>
        <p>For the <strong>inverse</strong>, <M>A</M> and <M>D</M> must have one. Guess the same shape with unknown blocks and multiply out:</p>
        <MathBlock>{r`\begin{pmatrix}A&B\\0&D\end{pmatrix}\begin{pmatrix}X&Y\\0&W\end{pmatrix} = \begin{pmatrix}AX&AY + BW\\0&DW\end{pmatrix} = \begin{pmatrix}I&0\\0&I\end{pmatrix}.`}</MathBlock>
        <p>
          So <M>{r`X = A^{-1}`}</M> and <M>{r`W = D^{-1}`}</M>. The corner says <M>{r`AY = -BD^{-1}`}</M>, and that gives <M>Y</M>:
        </p>
        <MathBlock>{r`\begin{pmatrix}A&B\\0&D\end{pmatrix}^{-1} = \begin{pmatrix}A^{-1}&-A^{-1}BD^{-1}\\0&D^{-1}\end{pmatrix}.`}</MathBlock>
        <p>If the zeros are on top and <M>C</M> is below, the corner is <M>{r`-D^{-1}CA^{-1}`}</M>.</p>

        <Callout color={LIME} title={<>Blocks aren&rsquo;t numbers when you take a determinant</>}>
          <p>
            <M>{r`\det A\det D - \det B\det C`}</M> looks like the formula for <M>{r`\det M`}</M>, and it isn&rsquo;t. Take <M>I</M> and swap rows 2 and 3:
          </p>
          <MathBlock>{r`\left(\begin{array}{cc|cc}1&0&0&0\\0&0&1&0\\\hline0&1&0&0\\0&0&0&1\end{array}\right)`}</MathBlock>
          <p>All four blocks have determinant 0, so the formula says 0. But one swap makes it −1.</p>
          <p style={{ marginBottom: 0 }}>
            Even <M>{r`\begin{pmatrix}0&B\\C&0\end{pmatrix}`}</M> needs care. With <M>n</M> by <M>n</M> blocks, <M>n</M> column swaps bring <M>B</M> and <M>C</M> onto the diagonal. So the determinant is{" "}
            <M>{r`(-1)^n\det B\det C`}</M>, with a minus sign only for odd <M>n</M>.
          </p>
        </Callout>

        <h2>Eliminate a whole block at once</h2>
        <p>
          If no block is 0, make one. With numbers you would subtract <M>{r`\tfrac ca`}</M> times the first row from the second. If <M>A</M> has an inverse, the same works with blocks: subtract{" "}
          <M>{r`CA^{-1}`}</M> times the first block row.
        </p>
        <MathBlock>{r`\begin{pmatrix}A&B\\C&D\end{pmatrix} \to \begin{pmatrix}A&B\\0&S\end{pmatrix}, \qquad S = D - CA^{-1}B.`}</MathBlock>
        <p>
          <M>S</M> is the <strong>Schur complement</strong> of <M>A</M>. It&rsquo;s what the second block turns into once the first unknowns are gone. The step is a bundle of ordinary row operations, so
          determinant and rank survive it:
        </p>
        <ul>
          <li><M>{r`\det M = \det A\,\det S`}</M>. This is the formula to use instead of the wrong one.</li>
          <li><M>{r`\operatorname{rank}M = \operatorname{rank}A + \operatorname{rank}S`}</M>. Here it&rsquo;s exact, because <M>A</M> has an inverse.</li>
          <li>
            <strong>Solve in two steps:</strong> cut the unknowns into <M>{r`\mathbf x`}</M> and <M>{r`\mathbf y`}</M> and the right side into <M>{r`\mathbf f`}</M> and <M>{r`\mathbf g`}</M>. First{" "}
            <M>{r`S\mathbf y = \mathbf g - CA^{-1}\mathbf f`}</M>, then <M>{r`A\mathbf x = \mathbf f - B\mathbf y`}</M>.
          </li>
          <li>
            <strong>One corner of the inverse:</strong> the lower right block of <M>{r`M^{-1}`}</M> is <M>{r`S^{-1}`}</M>. If <M>D</M> is a single number, that&rsquo;s the last diagonal entry of the
            inverse, and it equals <M>{r`\tfrac1S = \tfrac{\det A}{\det M}`}</M>.
          </li>
        </ul>
        <p>
          A symmetric <M>M</M> is <Link href="/learn/math-foundations/spd-matrices" style={link}>positive definite</Link> exactly when <M>A</M> and <M>S</M> are. That&rsquo;s completing the square, with a
          whole block of unknowns in it.
        </p>
        <p>Solve with <M>I</M> on the right side, and you get all of the inverse:</p>
        <MathBlock>{r`M^{-1} = \begin{pmatrix}A^{-1} + A^{-1}BS^{-1}CA^{-1}&-A^{-1}BS^{-1}\\-S^{-1}CA^{-1}&S^{-1}\end{pmatrix}.`}</MathBlock>
        <p>
          You may also start from the other end. If <M>D</M> has an inverse, eliminate <M>B</M> with it. Then <M>{r`A - BD^{-1}C`}</M> takes the place of <M>S</M>, and its inverse is the upper left block.
        </p>

        <h2>A small change needs a small correction</h2>
        <p>
          <M>{r`\mathbf u\mathbf v^\top`}</M> has the eigenvalue <M>{r`\mathbf v^\top\mathbf u`}</M>, and all the others are 0. Add <M>I</M>, and each goes up by 1. So the determinant of a huge matrix can be
          one line of work:
        </p>
        <MathBlock>{r`\det(I + \mathbf u\mathbf v^\top) = 1 + \mathbf v^\top\mathbf u, \qquad \det(I_m + AB) = \det(I_n + BA).`}</MathBlock>
        <p>
          The second one is the general version, for an <M>{r`m \times n`}</M> matrix <M>A</M> and an <M>{r`n \times m`}</M> matrix <M>B</M>. Use it to trade a large size for a small one.
        </p>
        <p>
          Now suppose you know <M>{r`A^{-1}`}</M>, and <M>A</M> changes by some <M>{r`\mathbf u\mathbf v^\top`}</M>. That could be a new value for one entry, or one more row of data in{" "}
          <M>{r`X^\top X`}</M>. You don&rsquo;t have to start again:
        </p>
        <MathBlock>{r`(A + \mathbf u\mathbf v^\top)^{-1} = A^{-1} - \frac{(A^{-1}\mathbf u)(\mathbf v^\top A^{-1})}{1 + \mathbf v^\top A^{-1}\mathbf u}.`}</MathBlock>
        <p>
          On top there&rsquo;s a column times a row, and below a number. The same number is the factor by which the determinant changes. If it&rsquo;s 0, the changed matrix has no inverse. This is the{" "}
          <strong>Sherman-Morrison formula</strong>, and it takes about <M>{r`n^2`}</M> steps instead of <M>{r`n^3`}</M>.
        </p>

        <h2>Two blocks, each of them twice</h2>
        <p>
          In <M>{r`M = \begin{pmatrix}A&B\\B&A\end{pmatrix}`}</M>, with square blocks of one size, add the second block row to the first. Then subtract the first block column from the second:
        </p>
        <MathBlock>{r`\begin{pmatrix}A&B\\B&A\end{pmatrix} \to \begin{pmatrix}A + B&A + B\\B&A\end{pmatrix} \to \begin{pmatrix}A + B&0\\B&A - B\end{pmatrix}.`}</MathBlock>
        <p>
          So <M>{r`\det M = \det(A + B)\det(A - B)`}</M>. With <M>{r`A - \lambda I`}</M> in place of <M>A</M> you get the eigenvalues as well: those of <M>{r`A + B`}</M> and those of <M>{r`A - B`}</M>.
        </p>

        <h2>What the cutting saves</h2>
        <ul>
          <li>
            <strong>Memory.</strong> Cut the rows of <M>X</M> into batches. The columns of <M>{r`X^\top`}</M> are then cut at the same places, so the cuts fit by themselves:{" "}
            <M>{r`X^\top X = X_1^\top X_1 + X_2^\top X_2 + \cdots`}</M>. Read a batch, add its part, forget the batch. The same goes for <M>{r`X^\top\mathbf y`}</M>, and different computers can share the work.
          </li>
          <li>
            <strong>Time.</strong> An inverse takes about <M>{r`n^3`}</M> steps. If the matrix is block diagonal with <M>k</M> equal blocks, it&rsquo;s only{" "}
            <M>{r`k\left(\tfrac nk\right)^3 = \tfrac{n^3}{k^2}`}</M>. With ten blocks that&rsquo;s a hundredth of the work.
          </li>
        </ul>
        <p>
          Two things to try. First, <M>{r`X^\top X`}</M> with only three rows in memory at a time. Then the determinant of the 4 by 4 matrix from the second example below, through its blocks.
        </p>
        <CodeBlock setup={LINALG_SETUP} fromScratch={codeBlocks} />
        <CodeOutput>{outBlocks}</CodeOutput>
        <p>
          The batches add up to exactly the same matrix. The Schur complement gives the right determinant, −1. And treating the blocks like four plain numbers gives 6, which is wrong.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="3, 3, 2, 2"
          title="Square it in blocks"
          technique="only the corner needs work"
          given={<><M>{r`M = \begin{pmatrix}A&B\\0&D\end{pmatrix}`}</M> with <M>{r`A = \begin{pmatrix}1&1\\0&1\end{pmatrix}`}</M>, <M>{r`B = \begin{pmatrix}2&0\\1&1\end{pmatrix}`}</M>,{" "}
            <M>{r`D = \begin{pmatrix}0&1\\1&0\end{pmatrix}`}</M>. Find the upper right block of <M>{r`M^2`}</M>, row by row.</>}
          read={<>One 2 by 2 block of a 4 by 4 product.</>}
          plan={<>First block row times second block column: <M>{r`A \cdot B + B \cdot D`}</M>.</>}
          steps={[
            { do: <>Treat the blocks like numbers, but keep the order. The upper right block of <M>{r`M \cdot M`}</M> is the first block row times the second block column.</>, math: r`A \cdot B + B \cdot D` },
            { do: <>Work out <M>{r`AB`}</M>.</>, math: r`\begin{pmatrix}1&1\\0&1\end{pmatrix}\begin{pmatrix}2&0\\1&1\end{pmatrix} = \begin{pmatrix}2 + 1&0 + 1\\1&1\end{pmatrix} = \begin{pmatrix}3&1\\1&1\end{pmatrix}` },
            { do: <>Work out <M>{r`BD`}</M>.</>, math: r`\begin{pmatrix}2&0\\1&1\end{pmatrix}\begin{pmatrix}0&1\\1&0\end{pmatrix} = \begin{pmatrix}0&2\\1&1\end{pmatrix}` },
            { do: <>Add the two.</>, math: r`\begin{pmatrix}3&1\\1&1\end{pmatrix} + \begin{pmatrix}0&2\\1&1\end{pmatrix} = \begin{pmatrix}3&3\\2&2\end{pmatrix}` },
          ]}
          answer={<>3, 3, 2, 2.</>}
          check={<>One entry the long way: row 1 of <M>M</M> is <M>{r`(1, 1, 2, 0)`}</M> and column 3 is <M>{r`(2, 1, 0, 1)`}</M>. Their product is <M>{r`2 + 1 + 0 + 0 = 3`}</M>.</>}
          trap={<>Writing <M>{r`2AB`}</M>, or <M>{r`AB + DB`}</M>. With numbers it wouldn&rsquo;t matter. Here <M>{r`DB`}</M> is a different matrix.</>}
        />

        <Worked
          n={2}
          verify="0, -1, -1, 1, -1"
          title="A determinant by blocks, the right way"
          technique="Schur complement"
          given={<>Cut <M>{r`M = \begin{pmatrix}2&1&1&0\\1&1&2&1\\0&1&3&1\\1&1&1&2\end{pmatrix}`}</M> into 2 by 2 blocks. Find <M>{r`S = D - CA^{-1}B`}</M>, row by row, and then <M>{r`\det M`}</M>.</>}
          read={<>None of the blocks is 0, so nothing splits yet.</>}
          plan={<>The upper left block has determinant 1, so its inverse has whole numbers. The formula <M>{r`\det A\det D - \det B\det C`}</M> would give <M>{r`5 + 1 = 6`}</M>. Don&rsquo;t trust it.</>}
          parts={[
            {
              title: <>The four blocks</>,
              steps: [
                { do: <>Cut after row 2 and column 2.</>, math: r`A = \begin{pmatrix}2&1\\1&1\end{pmatrix}, \qquad B = \begin{pmatrix}1&0\\2&1\end{pmatrix}, \qquad C = \begin{pmatrix}0&1\\1&1\end{pmatrix}, \qquad D = \begin{pmatrix}3&1\\1&2\end{pmatrix}` },
              ],
            },
            {
              title: <>The Schur complement</>,
              steps: [
                { do: <>You need <M>{r`S = D - CA^{-1}B`}</M>. Start with the inverse of <M>{r`A`}</M>. Its determinant is <M>{r`2 - 1 = 1`}</M>.</>, math: r`A^{-1} = \begin{pmatrix}1&-1\\-1&2\end{pmatrix}` },
                { do: <>Multiply from left to right. First <M>{r`CA^{-1}`}</M>.</>, math: r`\begin{pmatrix}0&1\\1&1\end{pmatrix}\begin{pmatrix}1&-1\\-1&2\end{pmatrix} = \begin{pmatrix}-1&2\\0&1\end{pmatrix}` },
                { do: <>Then times <M>{r`B`}</M>.</>, math: r`\begin{pmatrix}-1&2\\0&1\end{pmatrix}\begin{pmatrix}1&0\\2&1\end{pmatrix} = \begin{pmatrix}3&2\\2&1\end{pmatrix}` },
                { do: <>Take that away from <M>{r`D`}</M>.</>, math: r`S = \begin{pmatrix}3&1\\1&2\end{pmatrix} - \begin{pmatrix}3&2\\2&1\end{pmatrix} = \begin{pmatrix}0&-1\\-1&1\end{pmatrix}` },
              ],
              so: <>0, −1, −1, 1</>,
            },
            {
              title: <>The determinant</>,
              steps: [
                { do: <>Multiply the determinants of <M>{r`A`}</M> and of <M>{r`S`}</M>.</>, math: r`\det S = 0 \cdot 1 - (-1)(-1) = -1` },
                { do: <>So</>, math: r`\det M = 1 \cdot (-1) = -1` },
              ],
              so: <>−1</>,
            },
          ]}
          answer={<><M>{r`S = \begin{pmatrix}0&-1\\-1&1\end{pmatrix}`}</M> and <M>{r`\det M = -1`}</M>.</>}
          check={<>Without blocks: use row 2, which starts with a 1, to clear the rest of column 1. The 3 by 3 determinant that remains is 1. Row 2, column 1 has a minus sign in the pattern, so{" "}
            <M>{r`\det M = -1`}</M>.</>}
          trap={<>Mixing up the order. <M>{r`BA^{-1}C`}</M> has the right size here, and it&rsquo;s a different matrix.</>}
        />

        <Worked
          n={3}
          verify="1, -5/2, 1/2"
          title="Only the last column of an inverse"
          technique="the corner is −A⁻¹BD⁻¹"
          given={<>Find the last column of the inverse of <M>{r`\begin{pmatrix}2&1&1\\1&1&3\\0&0&2\end{pmatrix}`}</M>.</>}
          read={<>Cut after row 2 and column 2. Then <M>{r`D = (2)`}</M> is a number, and below <M>A</M> there are zeros.</>}
          plan={<>The last column holds <M>{r`-A^{-1}BD^{-1}`}</M> on top and <M>{r`D^{-1}`}</M> below. Nothing else is needed.</>}
          steps={[
            { do: <>Cut after row 2 and column 2. Below <M>{r`A`}</M> there are only zeros, and <M>{r`D`}</M> is a single number.</>, math: r`A = \begin{pmatrix}2&1\\1&1\end{pmatrix}, \qquad B = \begin{pmatrix}1\\3\end{pmatrix}, \qquad D = 2` },
            { do: <>In the inverse, the last column holds <M>{r`-A^{-1}BD^{-1}`}</M> above, and <M>{r`D^{-1}`}</M> below.</> },
            { do: <>Find the inverse of <M>{r`A`}</M>. Its determinant is <M>{r`2 - 1 = 1`}</M>.</>, math: r`A^{-1} = \begin{pmatrix}1&-1\\-1&2\end{pmatrix}` },
            { do: <>Multiply it by <M>{r`B`}</M>.</>, math: r`\begin{pmatrix}1&-1\\-1&2\end{pmatrix}\begin{pmatrix}1\\3\end{pmatrix} = \begin{pmatrix}-2\\5\end{pmatrix}` },
            { do: <>Divide by <M>{r`D = 2`}</M>, and turn the signs round.</>, math: r`-\tfrac12\begin{pmatrix}-2\\5\end{pmatrix} = \begin{pmatrix}1\\-\tfrac52\end{pmatrix}` },
            { do: <>Below stands one over <M>{r`D`}</M>.</>, math: r`D^{-1} = \tfrac12` },
          ]}
          answer={<><M>{r`(1, -\tfrac52, \tfrac12)`}</M>.</>}
          check={<>Row 1 times this column: <M>{r`2 - \tfrac52 + \tfrac12 = 0`}</M>. Row 2: <M>{r`1 - \tfrac52 + \tfrac32 = 0`}</M>.</>}
          trap={<>Inverting each block where it stands. <M>B</M> isn&rsquo;t even square, and the corner needs all three blocks.</>}
        />

        <Worked
          n={4}
          verify="3, 2/3, -1"
          title="One entry changes"
          technique="a rank-one correction"
          given={<>You know <M>{r`A^{-1} = \begin{pmatrix}2&3&0\\1&2&0\\0&1&1\end{pmatrix}`}</M>, but not <M>A</M>. Now the entry of <M>A</M> in row 1, column 2 grows by 2. By what factor does the determinant change? What&rsquo;s
            the new upper left entry of the inverse? And by how much would the entry have to change to destroy the inverse?</>}
          read={<>A change <M>t</M> in row 1, column 2 adds <M>{r`t\,\mathbf e_1\mathbf e_2^\top`}</M>, where <M>{r`\mathbf e_1, \mathbf e_2`}</M> are unit vectors along the axes.</>}
          plan={<>Take <M>{r`\mathbf u = t\mathbf e_1`}</M> and <M>{r`\mathbf v = \mathbf e_2`}</M> in the correction formula. Products with unit vectors only pick out columns, rows and entries.</>}
          parts={[
            {
              title: <>The factor of the determinant</>,
              steps: [
                { do: <>Adding <M>{r`t`}</M> to the entry in row 1, column 2 is the same as adding <M>{r`t`}</M> times a matrix with a single 1 at that place. That’s a column times a row.</>, math: r`\mathbf u\mathbf v^\top \quad\text{with}\quad \mathbf u = \begin{pmatrix}t\\0\\0\end{pmatrix}, \qquad \mathbf v^\top = (0,\ 1,\ 0)` },
                { do: <>The determinant changes by the factor <M>{r`1 + \mathbf v^\top A^{-1}\mathbf u`}</M>. The <M>{r`\mathbf v^\top`}</M> picks row 2 of the inverse, and the <M>{r`\mathbf u`}</M> picks column 1. So you need the entry of <M>{r`A^{-1}`}</M> in row 2, column 1. That’s 1.</>, math: r`1 + t \cdot 1 = 1 + t` },
                { do: <>Here <M>{r`t = 2`}</M>.</>, math: r`1 + 2 = 3` },
              ],
              so: <>3</>,
            },
            {
              title: <>The new upper left entry</>,
              steps: [
                { do: <>The correction needs <M>{r`A^{-1}\mathbf u`}</M>. That’s twice column 1 of the inverse.</>, math: r`2\,(2, 1, 0) = (4, 2, 0)` },
                { do: <>And it needs <M>{r`\mathbf v^\top A^{-1}`}</M>. That’s row 2 of the inverse.</>, math: r`(1,\ 2,\ 0)` },
                { do: <>For the upper left entry, multiply the first entries of the two. Then divide by the factor 3.</>, math: r`\frac{4 \cdot 1}{3} = \frac43` },
                { do: <>Take it away from the old entry, which was 2.</>, math: r`2 - \frac43 = \frac23` },
              ],
              so: <><M>{r`\tfrac23`}</M></>,
            },
            {
              title: <>The change that destroys the inverse</>,
              steps: [
                { do: <>Without an inverse, the determinant is 0. So the factor must be 0.</>, math: r`1 + t = 0 \;\Rightarrow\; t = -1` },
              ],
              so: <>−1</>,
            },
          ]}
          answer={<>3, <M>{r`\tfrac23`}</M> and −1.</>}
          check={<>Here <M>{r`A = \begin{pmatrix}2&-3&0\\-1&2&0\\1&-2&1\end{pmatrix}`}</M>, with determinant 1. With −1 in place of −3, the determinant is <M>{r`4 - 1 = 3`}</M>. With −4, the
            first row is −2 times the second.</>}
          trap={<>Using the 3 in row 1, column 2 of the inverse. That would give the factor 7. The number that counts is the 1 in row 2, column 1.</>}
        />

        <Proof title="why the blocks work, why AB and BA share a determinant, and where the correction comes from" color={LIME}>
          <p>
            <strong>Block products.</strong> Cut the columns of the left matrix and the rows of the right one after number <M>p</M>. For any row <M>i</M> and column <M>j</M>:
          </p>
          <MathBlock>{r`\sum_k a_{ik}b_{kj} = \sum_{k \le p} a_{ik}b_{kj} + \sum_{k > p} a_{ik}b_{kj}.`}</MathBlock>
          <p>
            Say that row <M>i</M> is above the row cut and column <M>j</M> is left of the column cut. Then the first sum uses only the blocks <M>{r`A_{11}`}</M> and <M>{r`B_{11}`}</M>, and it&rsquo;s an entry of{" "}
            <M>{r`A_{11}B_{11}`}</M>. The second is an entry of <M>{r`A_{12}B_{21}`}</M>. The other three positions work the same way. More cuts split the sum into more parts.
          </p>
          <p>
            <strong>One matrix, two determinants.</strong> Let <M>A</M> be <M>{r`m \times n`}</M> and <M>B</M> be <M>{r`n \times m`}</M>. Clear <M>{r`\begin{pmatrix}I_m&-A\\B&I_n\end{pmatrix}`}</M> in two ways.
            Subtract <M>B</M> times the first block row from the second, or add <M>A</M> times the second block row to the first:
          </p>
          <MathBlock>{r`\begin{pmatrix}I_m&-A\\0&I_n + BA\end{pmatrix}, \qquad \begin{pmatrix}I_m + AB&0\\B&I_n\end{pmatrix}.`}</MathBlock>
          <p>
            Neither step changes the determinant. So <M>{r`\det(I_n + BA) = \det(I_m + AB)`}</M>. With <M>{r`n = 1`}</M>, a column <M>{r`\mathbf u`}</M> for <M>A</M> and a row <M>{r`\mathbf v^\top`}</M> for{" "}
            <M>B</M>, the left side is the number <M>{r`1 + \mathbf v^\top\mathbf u`}</M>.
          </p>
          <p>
            <strong>The correction.</strong> Solve <M>{r`(A + \mathbf u\mathbf v^\top)\mathbf x = \mathbf b`}</M>. Call the unknown number <M>{r`\mathbf v^\top\mathbf x = s`}</M>. Then{" "}
            <M>{r`A\mathbf x = \mathbf b - s\,\mathbf u`}</M>, so
          </p>
          <MathBlock>{r`\mathbf x = A^{-1}\mathbf b - s\,A^{-1}\mathbf u, \qquad s = \mathbf v^\top\mathbf x = \mathbf v^\top A^{-1}\mathbf b - s\,\mathbf v^\top A^{-1}\mathbf u.`}</MathBlock>
          <p>
            The second equation gives <M>{r`s = \dfrac{\mathbf v^\top A^{-1}\mathbf b}{1 + \mathbf v^\top A^{-1}\mathbf u}`}</M>. Put it into the first, and what multiplies <M>{r`\mathbf b`}</M> is the formula from
            above. The determinant follows from <M>{r`A + \mathbf u\mathbf v^\top = A(I + A^{-1}\mathbf u\,\mathbf v^\top)`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Seeing a small matrix inside a big one. A repeated pattern, a low rank or a block of zeros tells you where to cut, and after that the numbers are small.</p>
        <Practice accent={LIME} problems={BLOCK_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/spd-matrices", label: "Quadratic forms" }}
          next={{ href: "/learn/math-foundations/svd", label: "The singular value decomposition" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: to test a model, you leave out one data point, fit again, and repeat for every point. Leaving out a point is a small change of a big matrix, so{" "}
          <Link href="/learn/kernel-ridge-regression/case-b-efficient-loocv" style={link}>nobody has to fit it a thousand times</Link>.
        </p>
      </div>
    </article>
  );
}

const codeBlocks = `X = np.array([[0, 1, 2], [3, 4, 5], [6, 0, 1], [2, 3, 4],
              [5, 6, 0], [1, 2, 3], [4, 5, 6], [0, 1, 2]])

total = np.zeros((3, 3), dtype=int)
for start in [0, 3, 6]:
    batch = X[start:start + 3]              # the next three rows
    total = total + batch.T @ batch
print("in batches: ", total.tolist())
print("all at once:", (X.T @ X).tolist())

A = np.array([[2, 1], [1, 1]])
B = np.array([[1, 0], [2, 1]])
C = np.array([[0, 1], [1, 1]])
D = np.array([[3, 1], [1, 2]])

def det(M):
    return round(np.linalg.det(M))

A_inverse = np.array([[1, -1], [-1, 2]])
S = D - C @ A_inverse @ B
M = np.block([[A, B], [C, D]])
print("Schur complement S:", S.tolist())
print("det M:             ", det(M))
print("det A times det S: ", det(A) * det(S))
print("a tempting mistake:", det(A) * det(D) - det(B) * det(C))`;

const outBlocks = `in batches:  [[91, 70, 56], [70, 92, 72], [56, 72, 95]]
all at once: [[91, 70, 56], [70, 92, 72], [56, 72, 95]]
Schur complement S: [[0, -1], [-1, 1]]
det M:              -1
det A times det S:  -1
a tempting mistake: 6`;
