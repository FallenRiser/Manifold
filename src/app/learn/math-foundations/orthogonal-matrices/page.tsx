import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { TurnOrFlipLab } from "@/components/labs/TurnOrFlipLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { ORTHOGONAL_PROBLEMS } from "@/content/math/orthogonal";

export const metadata = {
  title: "Orthogonal matrices and rotations — Manifold",
  description:
    "Columns of length 1 at right angles: a matrix that turns or flips and never stretches, and whose inverse is its transpose. Rotations, reflections, coordinates by dot products, Gram-Schmidt and QR. A lab where you turn and flip a letter, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "7px 14px 7px 0", textAlign: "left", verticalAlign: "top" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };
const r = String.raw;

export default function OrthogonalPage() {
  return (
    <article>
      <LessonHeader
        chips={["Linear algebra", "Core idea"]}
        title={<>Orthogonal matrices and rotations</>}
        intro={<>You rotate a photo by 30°. Every pixel moves, but no line gets longer and no angle changes. What does a matrix need for that, and how do you undo it?</>}
      />

      <div className="lesson">
        <h2>Length 1, at right angles</h2>
        <p>
          The columns of a matrix show <Link href="/learn/math-foundations/matrices" style={link}>where the axes land</Link>. The axes have length 1 and stand at right angles. If a move changes no
          length and no angle, the landing places have length 1 and stand at right angles too. Vectors like that are called <strong>orthonormal</strong>:
        </p>
        <MathBlock>{r`\mathbf q_i^\top\mathbf q_i = 1, \qquad \mathbf q_i^\top\mathbf q_j = 0 \;\text{ for } i \ne j.`}</MathBlock>
        <p>
          Put them side by side as the columns of <M>Q</M>. The entry of <M>{r`Q^\top Q`}</M> in row <M>i</M> and column <M>j</M> is column <M>i</M> dotted with column <M>j</M>. So all these conditions
          fit into one line:
        </p>
        <MathBlock>{r`Q^\top Q = I.`}</MathBlock>
        <p>
          A <em>square</em> matrix like that is called <strong>orthogonal</strong>. Its inverse is its transpose, so you undo it by turning rows into columns. An inverse works from both sides. That
          gives you <M>{r`QQ^\top = I`}</M> as well, and it says that the <em>rows</em> are orthonormal too. An example is <M>{r`\tfrac15\begin{pmatrix}3&-4\\4&3\end{pmatrix}`}</M>.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>You flip the letter F in a line, like in a mirror. Then you flip the result in a second line, 30° further round. What did the two flips do together?</>}
          options={["Nothing, the second undoes the first", "One flip, in the line halfway between", "A turn by 30°", "A turn by 60°"]}
          nudge="Locked in. In the lab, choose “two flips” with the lines 30° apart."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Look at the four numbers with &ldquo;turn&rdquo; and with &ldquo;flip&rdquo;. Then set two flips with lines 30° apart, and another pair 30° apart. Last, &ldquo;stretch&rdquo;: for
            which length of the first column do the lengths survive?</>}
          insight={<>Turns and flips keep both lengths and the angle, whatever arrows you choose. Only the determinant tells them apart, and you see it in the F. Two flips make a turn by twice the
            angle between the lines. With &ldquo;stretch&rdquo;, the columns still stand at right angles, but one wrong length is enough to change lengths and angles.</>}
        >
          <TurnOrFlipLab />
        </LabFrame>

        <h2>Dot products survive, and with them everything else</h2>
        <MathBlock>{r`(Q\mathbf x)^\top(Q\mathbf y) = \mathbf x^\top Q^\top Q\,\mathbf y = \mathbf x^\top\mathbf y.`}</MathBlock>
        <p>
          Lengths, angles and distances are all made of dot products, so none of them changes. It also works backwards: a matrix that keeps every length is orthogonal (the proof is below). This gives
          you three facts:
        </p>
        <ul>
          <li>
            <strong>Products and inverses</strong> of orthogonal matrices are orthogonal. If neither move stretches anything, both together don&rsquo;t. <strong>Sums</strong> usually aren&rsquo;t:{" "}
            <M>{r`I + I`}</M> doubles every vector.
          </li>
          <li>
            <strong>The determinant is 1 or −1</strong>, because <M>{r`(\det Q)^2 = \det(Q^\top Q) = 1`}</M>. But that alone proves nothing.{" "}
            <M>{r`\begin{pmatrix}2&0\\0&1/2\end{pmatrix}`}</M> has determinant 1, and it stretches.
          </li>
          <li>
            <strong>Every <Link href="/learn/math-foundations/eigenvectors" style={link}>eigenvalue</Link> has size 1</strong>, since <M>{r`\lambda\mathbf v = Q\mathbf v`}</M> is as long as{" "}
            <M>{r`\mathbf v`}</M>. So a real one is 1 or −1. The others are complex pairs <M>{r`\cos\theta \pm i\sin\theta`}</M>, and those have size 1 as well.
          </li>
        </ul>

        <h2>In the plane: a turn or a flip, nothing else</h2>
        <p>
          The first column has length 1, so it&rsquo;s <M>{r`(\cos\theta, \sin\theta)`}</M> for some angle <M>{r`\theta`}</M>. The second must stand at a right angle to it with length 1. That leaves
          two choices, and they differ by a sign:
        </p>
        <MathBlock>{r`R = \begin{pmatrix}\cos\theta&-\sin\theta\\ \sin\theta&\cos\theta\end{pmatrix}, \qquad S = \begin{pmatrix}\cos\theta&\sin\theta\\ \sin\theta&-\cos\theta\end{pmatrix}.`}</MathBlock>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 470 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell} /><th style={cell}><M>R</M>, a turn (rotation)</th><th style={cell}><M>S</M>, a flip (reflection)</th></tr></thead>
            <tbody>
              <tr style={line}><td style={cell}>does what</td><td style={cell}>turns by <M>{r`\theta`}</M>, anticlockwise</td><td style={cell}>flips in the line at the angle <M>{r`\tfrac{\theta}2`}</M></td></tr>
              <tr style={line}><td style={cell}>determinant</td><td style={cell}>1</td><td style={cell}>−1</td></tr>
              <tr style={line}><td style={cell}>trace</td><td style={cell}><M>{r`2\cos\theta`}</M></td><td style={cell}>0</td></tr>
              <tr style={line}><td style={cell}>eigenvalues</td><td style={cell}><M>{r`\cos\theta \pm i\sin\theta`}</M></td><td style={cell}>1 along the line, −1 across it</td></tr>
              <tr><td style={cell}>done twice</td><td style={cell}>a turn by <M>{r`2\theta`}</M></td><td style={cell}><M>I</M></td></tr>
            </tbody>
          </table>
        </div>
        <p>
          So read the determinant first. Only if it&rsquo;s 1 does <M>{r`\cos\theta`}</M> give you a turning angle, and the sign of <M>{r`\sin\theta`}</M> its direction. In a flip, the first axis
          lands at the angle <M>{r`\theta`}</M>, and the mirror line is halfway.
        </p>
        <ul>
          <li><strong>Two turns</strong> add their angles. A turn and a flip, in either order, make a flip, since the determinant is −1.</li>
          <li>
            <strong>Two flips</strong> make a turn, since <M>{r`(-1)(-1) = 1`}</M>. Flip in the line at <M>{r`\alpha`}</M>, then in the line at <M>{r`\beta`}</M>. A point on the first line stays, and then
            goes from <M>{r`\alpha`}</M> to <M>{r`2\beta - \alpha`}</M>. So the turn is by <M>{r`2(\beta - \alpha)`}</M>.
          </li>
          <li>
            <strong>Repeating a turn</strong> <M>n</M> times gives <M>{r`n\theta`}</M>. You&rsquo;re back at <M>I</M> when that&rsquo;s a whole number of full turns. For 40° it takes 9, and for 150° it
            takes 12, because <M>{r`12 \cdot 150 = 5 \cdot 360`}</M>.
          </li>
        </ul>

        <h2>In space: an axis and an angle</h2>
        <p>
          A 3 by 3 orthogonal matrix with determinant 1 always has the eigenvalue 1. The three eigenvalues multiply to 1, and a complex pair multiplies to 1 by itself, so the third one is 1. (If all three
          are real, they&rsquo;re <M>{r`\pm1`}</M>, and not all can be −1.) So something stays where it is: solve{" "}
          <M>{r`Q\mathbf x = \mathbf x`}</M>, and you have the <strong>axis</strong>. Around it, the matrix turns by <M>{r`\theta`}</M>:
        </p>
        <MathBlock>{r`\operatorname{tr}Q = 1 + 2\cos\theta.`}</MathBlock>
        <p>
          That gives you an angle between 0° and 180°. (Whether it goes clockwise depends on the end of the axis you look from.) Take the matrix that sends <M>x</M> to <M>y</M>, <M>y</M> to <M>z</M> and <M>z</M> to <M>x</M>. Its trace is 0, so <M>{r`\cos\theta = -\tfrac12`}</M>. It&rsquo;s a turn by 120°, about{" "}
          <M>{r`(1, 1, 1)`}</M>. It&rsquo;s also a <strong>permutation matrix</strong>: <M>I</M> with its rows in a new order. Those are always orthogonal, with determinant 1 for an even number of swaps
          and −1 for an odd number.
        </p>
        <p>
          With determinant −1, the matrix has the eigenvalue −1. The purest case is a <strong>mirror</strong>. If <M>{r`\mathbf u`}</M> has length 1 and stands upright on it, then
        </p>
        <MathBlock>{r`H = I - 2\mathbf u\mathbf u^\top`}</MathBlock>
        <p>
          sends <M>{r`\mathbf u`}</M> to <M>{r`-\mathbf u`}</M> and leaves everything perpendicular to <M>{r`\mathbf u`}</M> alone. It&rsquo;s symmetric, and <M>{r`H^2 = I`}</M>. For a normal{" "}
          <M>{r`\mathbf n`}</M> of any other length, use <M>{r`I - 2\,\mathbf n\mathbf n^\top/(\mathbf n^\top\mathbf n)`}</M>.
        </p>

        <h2>Coordinates without solving anything</h2>
        <p>
          Let <M>{r`\mathbf x = c_1\mathbf q_1 + \dots + c_k\mathbf q_k`}</M> with orthonormal vectors. Dot both sides with <M>{r`\mathbf q_1`}</M>, and everything on the right vanishes except{" "}
          <M>{r`c_1`}</M>. So
        </p>
        <MathBlock>{r`c_i = \mathbf q_i^\top\mathbf x, \qquad \lVert\mathbf x\rVert^2 = c_1^2 + \dots + c_k^2.`}</MathBlock>
        <p>
          For <M>{r`\mathbf x = \mathbf 0`}</M> every <M>{r`c_i`}</M> is 0. That&rsquo;s why orthonormal vectors are always independent. If yours are perpendicular but not of length 1, divide:{" "}
          <M>{r`c_i = \mathbf a_i^\top\mathbf x / \mathbf a_i^\top\mathbf a_i`}</M>.
        </p>

        <Callout color={LIME} title={<>&ldquo;Orthogonal&rdquo; asks for more than right angles</>}>
          <p>
            Two <em>vectors</em> are orthogonal if they stand at right angles, however long they are. An orthogonal <em>matrix</em> also needs length 1 in every column.{" "}
            <M>{r`\begin{pmatrix}1&1\\1&-1\end{pmatrix}`}</M> has perpendicular columns, and it stretches every vector by <M>{r`\sqrt2`}</M>. Divide it by <M>{r`\sqrt2`}</M>, and it&rsquo;s orthogonal.
          </p>
          <p style={{ marginBottom: 0 }}>
            It also has to be square. A 3 by 2 matrix <M>Q</M> with orthonormal columns has <M>{r`Q^\top Q = I`}</M> and keeps lengths. But <M>{r`QQ^\top`}</M> isn&rsquo;t <M>I</M>, since its rank is
            only 2. To make <M>Q</M> square, solve <M>{r`Q^\top\mathbf x = \mathbf 0`}</M> and divide the solution by its length. That&rsquo;s the missing column, and you may still choose its sign.
          </p>
        </Callout>

        <h2>Straighten any basis: Gram-Schmidt</h2>
        <p>
          Take independent vectors one at a time. From each one, subtract its parts along those you already have. What&rsquo;s left is perpendicular to them, so divide it by its length and go on. Start
          with <M>{r`\mathbf w_1 = \mathbf a_1`}</M>:
        </p>
        <MathBlock>{r`\mathbf q_j = \frac{\mathbf w_j}{\lVert\mathbf w_j\rVert}, \qquad \mathbf w_2 = \mathbf a_2 - (\mathbf q_1^\top\mathbf a_2)\,\mathbf q_1, \qquad \mathbf w_3 = \mathbf a_3 - (\mathbf q_1^\top\mathbf a_3)\,\mathbf q_1 - (\mathbf q_2^\top\mathbf a_3)\,\mathbf q_2.`}</MathBlock>
        <p>
          On paper, square roots get in the way. So keep the <M>{r`\mathbf w`}</M>&rsquo;s and divide by lengths at the very end. The number in front of <M>{r`\mathbf w_1`}</M> is then{" "}
          <M>{r`\mathbf w_1^\top\mathbf a_2 / \mathbf w_1^\top\mathbf w_1`}</M>.
        </p>
        <p>
          Write down what you subtracted, and you have <M>{r`A = QR`}</M>. The columns of <M>Q</M> are orthonormal. <M>R</M> is upper triangular, with the lengths{" "}
          <M>{r`\lVert\mathbf w_j\rVert`}</M> on its diagonal and the numbers <M>{r`\mathbf q_i^\top\mathbf a_j`}</M> above it. With a positive diagonal there&rsquo;s only one such pair. (Programs often
          return some minus signs.) It&rsquo;s good for two things:
        </p>
        <ul>
          <li><strong>Determinants:</strong> for a square <M>A</M>, <M>{r`|\det A|`}</M> is the product of the diagonal of <M>R</M>, because <M>{r`\det Q = \pm1`}</M>.</li>
          <li>
            <strong><Link href="/learn/math-foundations/rank-and-systems" style={link}>Least squares</Link>:</strong> <M>{r`A^\top A = R^\top Q^\top QR = R^\top R`}</M>. So{" "}
            <M>{r`A^\top A\,\mathbf x = A^\top\mathbf b`}</M> shrinks to <M>{r`R\mathbf x = Q^\top\mathbf b`}</M>, and you only solve upwards.
          </li>
        </ul>
        <p>
          The matrix from the third example below. The program straightens its three columns one at a time, and writes what it took away into <M>{r`R`}</M>. After that it uses the first two columns for least squares.
        </p>
        <CodeBlock setup={LINALG_SETUP} fromScratch={codeQr} />
        <CodeOutput>{outQr}</CodeOutput>
        <p>
          <M>{r`Q`}</M> times 3 has whole numbers, just as in the example. <M>{r`Q^\top Q`}</M> is <M>{r`I`}</M>, so the columns are orthonormal. And the last line is the answer of the fourth example.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="11, 2, 125"
          title="Coordinates in a turned grid"
          technique="one dot product for each coordinate"
          given={<>Write <M>{r`\mathbf x = (5, 10)`}</M> as <M>{r`c_1\mathbf q_1 + c_2\mathbf q_2`}</M> with <M>{r`\mathbf q_1 = (\tfrac35, \tfrac45)`}</M> and <M>{r`\mathbf q_2 = (-\tfrac45, \tfrac35)`}</M>.
            What are <M>{r`c_1`}</M> and <M>{r`c_2`}</M>? And what is <M>{r`c_1^2 + c_2^2`}</M>?</>}
          read={<>Coordinates in a new basis. Usually that&rsquo;s a system of two equations.</>}
          plan={<>First see whether the basis is orthonormal. Then the coordinates are dot products.</>}
          steps={[
            { do: <>Test whether the two vectors are orthonormal. First their lengths. The squares of the entries must add up to 1.</>, math: r`\begin{aligned}\tfrac{9}{25} + \tfrac{16}{25} &= 1\\ \tfrac{16}{25} + \tfrac{9}{25} &= 1\end{aligned}` },
            { do: <>Then the angle. The dot product must be 0.</>, math: r`\tfrac35 \cdot \left(-\tfrac45\right) + \tfrac45 \cdot \tfrac35 = -\tfrac{12}{25} + \tfrac{12}{25} = 0` },
            { do: <>They pass. So each coordinate is one dot product with <M>{r`\mathbf x = (5, 10)`}</M>.</>, math: r`\begin{aligned}c_1 &= \tfrac35 \cdot 5 + \tfrac45 \cdot 10 = 3 + 8 = 11\\ c_2 &= -\tfrac45 \cdot 5 + \tfrac35 \cdot 10 = -4 + 6 = 2\end{aligned}` },
            { do: <>Square the two coordinates, and add.</>, math: r`11^2 + 2^2 = 121 + 4 = 125` },
          ]}
          answer={<>11, 2 and 125.</>}
          check={<>From the old coordinates: <M>{r`5^2 + 10^2 = 125`}</M>. A turned grid measures the same length.</>}
          trap={<>Using dot products as coordinates in a basis that isn&rsquo;t orthonormal. For <M>{r`(1, 0), (1, 1)`}</M> it gives nonsense.</>}
        />

        <Worked
          n={2}
          verify="-1, 1/2, 5, 5"
          title="What does this matrix do?"
          technique="read the determinant before the angle"
          given={<><M>{r`A = \tfrac15\begin{pmatrix}3&4\\4&-3\end{pmatrix}`}</M>. Find its determinant, the slope of the line whose points stay where they are, and the image of <M>{r`(7, 1)`}</M>.</>}
          read={<>Columns of length 1 at right angles, so it&rsquo;s a turn or a flip. Which one?</>}
          plan={<>The determinant decides. If it&rsquo;s a flip, solve <M>{r`A\mathbf x = \mathbf x`}</M> for the mirror line.</>}
          parts={[
            {
              title: <>The determinant</>,
              steps: [
                { do: <>Take the factor <M>{r`\tfrac15`}</M> into the matrix. The entries are then <M>{r`\tfrac35`}</M>, <M>{r`\tfrac45`}</M>, <M>{r`\tfrac45`}</M> and <M>{r`-\tfrac35`}</M>.</>, math: r`\tfrac35 \cdot \left(-\tfrac35\right) - \tfrac45 \cdot \tfrac45 = -\tfrac{9}{25} - \tfrac{16}{25} = -1`, why: <>The columns have length 1 and stand at right angles, and the determinant is −1. So it’s a flip.</> },
              ],
              so: <>−1</>,
            },
            {
              title: <>The line that stays</>,
              steps: [
                { do: <>A point stays where it is if <M>{r`A\mathbf x = \mathbf x`}</M>. Write down the first row of that.</>, math: r`\tfrac35x + \tfrac45y = x` },
                { do: <>Multiply by 5, and solve for <M>{r`y`}</M>.</>, math: r`3x + 4y = 5x \;\Rightarrow\; 4y = 2x \;\Rightarrow\; y = \tfrac12x` },
              ],
              so: <>The slope is <M>{r`\tfrac12`}</M>.</>,
            },
            {
              title: <>The image of the point</>,
              steps: [
                { do: <>Multiply.</>, math: r`\tfrac15\begin{pmatrix}3&4\\4&-3\end{pmatrix}\begin{pmatrix}7\\1\end{pmatrix} = \tfrac15\begin{pmatrix}21 + 4\\28 - 3\end{pmatrix} = \begin{pmatrix}5\\5\end{pmatrix}` },
              ],
              so: <><M>{r`(5, 5)`}</M></>,
            },
          ]}
          answer={<>−1, the slope <M>{r`\tfrac12`}</M>, and <M>{r`(5, 5)`}</M>.</>}
          check={<>Halfway between a point and its mirror image is a point of the mirror: <M>{r`\tfrac12(12, 6) = (6, 3)`}</M>, and that has the slope <M>{r`\tfrac12`}</M>.</>}
          trap={<>Reading <M>{r`\cos\theta = \tfrac35`}</M> and answering &ldquo;a turn by about 53°&rdquo;. That angle belongs to the image of the first axis, and the mirror stands at half of it.</>}
        />

        <Worked
          n={3}
          verify="2, -2, 1, 6, -3, 3"
          title="Gram-Schmidt on three vectors"
          technique="take out one direction after another"
          given={<><M>A</M> has the columns <M>{r`\mathbf a_1 = (1, 2, 2)`}</M>, <M>{r`\mathbf a_2 = (3, 3, 0)`}</M> and <M>{r`\mathbf a_3 = (2, 1, 7)`}</M>. What is left of <M>{r`\mathbf a_3`}</M> after its parts
            along the first two directions are taken out? And what is the last column of <M>R</M> in <M>{r`A = QR`}</M>, from top to bottom?</>}
          read={<>The three entries of <M>{r`\mathbf w_3`}</M>. Then the two numbers you multiplied with, and the length of <M>{r`\mathbf w_3`}</M>.</>}
          plan={<>One vector at a time. Every length turns out to be a whole number, so divide as you go.</>}
          parts={[
            {
              title: <>The first direction</>,
              steps: [
                { do: <>Find the length of <M>{r`\mathbf a_1 = (1, 2, 2)`}</M>, and divide by it.</>, math: r`\sqrt{1 + 4 + 4} = 3 \;\Rightarrow\; \mathbf q_1 = \tfrac13(1, 2, 2)` },
              ],
            },
            {
              title: <>The second direction</>,
              steps: [
                { do: <>How much of <M>{r`\mathbf a_2 = (3, 3, 0)`}</M> lies along <M>{r`\mathbf q_1`}</M>? That’s their dot product.</>, math: r`\tfrac13(1 \cdot 3 + 2 \cdot 3 + 2 \cdot 0) = \tfrac93 = 3` },
                { do: <>Take that part away.</>, math: r`(3, 3, 0) - 3 \cdot \tfrac13(1, 2, 2) = (2, 1, -2)` },
                { do: <>Find the length of what’s left, and divide by it.</>, math: r`\sqrt{4 + 1 + 4} = 3 \;\Rightarrow\; \mathbf q_2 = \tfrac13(2, 1, -2)` },
              ],
            },
            {
              title: <>What’s left of the third vector</>,
              steps: [
                { do: <>How much of <M>{r`\mathbf a_3 = (2, 1, 7)`}</M> lies along each of the two?</>, math: r`\begin{aligned}\mathbf q_1^\top\mathbf a_3 &= \tfrac13(2 + 2 + 14) = 6\\ \mathbf q_2^\top\mathbf a_3 &= \tfrac13(4 + 1 - 14) = -3\end{aligned}` },
                { do: <>Take away 6 times <M>{r`\mathbf q_1`}</M>.</>, math: r`(2, 1, 7) - \tfrac63(1, 2, 2) = (0, -3, 3)` },
                { do: <>Take away −3 times <M>{r`\mathbf q_2`}</M>. That means adding it 3 times.</>, math: r`(0, -3, 3) + \tfrac33(2, 1, -2) = (2, -2, 1)` },
              ],
              so: <><M>{r`(2, -2, 1)`}</M></>,
            },
            {
              title: <>The last column of R</>,
              steps: [
                { do: <>It holds the two numbers that you multiplied with, and below them the length of what was left.</>, math: r`\sqrt{4 + 4 + 1} = 3` },
              ],
              so: <><M>{r`(6, -3, 3)`}</M></>,
            },
          ]}
          answer={<><M>{r`(2, -2, 1)`}</M>, and the column <M>{r`(6, -3, 3)`}</M>.</>}
          check={<>The diagonal of <M>R</M> is 3, 3, 3, so <M>{r`|\det A|`}</M> should be 27. Along the first row of <M>A</M>: <M>{r`1 \cdot 21 - 3 \cdot 12 + 2 \cdot (-6) = -27`}</M>.</>}
          trap={<>Taking out the part along <M>{r`\mathbf a_2`}</M> instead of <M>{r`\mathbf q_2`}</M>. <M>{r`\mathbf a_2`}</M> isn&rsquo;t perpendicular to <M>{r`\mathbf q_1`}</M>, so that would bring
            some of the first direction back.</>}
        />

        <Worked
          n={4}
          verify="1, 2, 3"
          title="The closest fit, with QR"
          technique="least squares becomes one back substitution"
          given={<><M>A</M> has the two columns <M>{r`(1, 2, 2)`}</M> and <M>{r`(3, 3, 0)`}</M>, and <M>{r`\mathbf b = (9, 6, 3)`}</M>. Which <M>{r`x_1`}</M> and <M>{r`x_2`}</M> bring <M>{r`A\mathbf x`}</M> as
            close to <M>{r`\mathbf b`}</M> as possible? How far does it miss?</>}
          read={<>Three equations, two unknowns, and no exact solution. It&rsquo;s least squares.</>}
          plan={<>You know <M>Q</M> and <M>R</M> from the last example. So solve <M>{r`R\mathbf x = Q^\top\mathbf b`}</M>.</>}
          steps={[
            { do: <>The two columns are the first two vectors of the last example. So you have <M>{r`\mathbf q_1`}</M>, <M>{r`\mathbf q_2`}</M> and <M>{r`R`}</M> already.</>, math: r`R = \begin{pmatrix}3&3\\0&3\end{pmatrix}` },
            { do: <>Find <M>{r`Q^\top\mathbf b`}</M>. That’s the dot product of <M>{r`\mathbf b = (9, 6, 3)`}</M> with each of the two.</>, math: r`\begin{aligned}\tfrac13(1 \cdot 9 + 2 \cdot 6 + 2 \cdot 3) &= \tfrac{27}{3} = 9\\ \tfrac13(2 \cdot 9 + 1 \cdot 6 - 2 \cdot 3) &= \tfrac{18}{3} = 6\end{aligned}` },
            { do: <>The best <M>{r`\mathbf x`}</M> solves <M>{r`R\mathbf x = (9, 6)`}</M>. Write that as equations.</>, math: r`\begin{cases}3x_1 + 3x_2 = 9 & \quad(1)\\ 3x_2 = 6 & \quad(2)\end{cases}` },
            { do: <>(2) gives <M>{r`x_2 = 2`}</M>. Put it into (1).</>, math: r`3x_1 + 6 = 9 \;\Rightarrow\; x_1 = 1` },
            { do: <>How far does it miss? Find <M>{r`A\mathbf x`}</M> first.</>, math: r`1\,(1, 2, 2) + 2\,(3, 3, 0) = (7, 8, 2)` },
            { do: <>Take it away from <M>{r`\mathbf b`}</M>.</>, math: r`(9, 6, 3) - (7, 8, 2) = (2, -2, 1)` },
            { do: <>The length of that is the miss.</>, math: r`\sqrt{4 + 4 + 1} = 3` },
          ]}
          answer={<><M>{r`x_1 = 1`}</M>, <M>{r`x_2 = 2`}</M>, and it misses by 3.</>}
          check={<>The part of <M>{r`\mathbf b`}</M> that <M>A</M> can reach has the squared length <M>{r`9^2 + 6^2 = 117`}</M>, and all of <M>{r`\mathbf b`}</M> has <M>{r`81 + 36 + 9 = 126`}</M>. The rest is{" "}
            <M>{r`9 = 3^2`}</M>.</>}
          trap={<>Stopping at <M>{r`(9, 6)`}</M>. Those are the coordinates in the <M>{r`\mathbf q`}</M>&rsquo;s. You were asked for the ones in the columns of <M>A</M>.</>}
        />

        <Proof title="a matrix that keeps every length is orthogonal, and QR comes in only one version" color={LIME}>
          <p>
            <strong>Lengths are enough.</strong> Expand the squared length of a sum:
          </p>
          <MathBlock>{r`\lVert\mathbf x + \mathbf y\rVert^2 = \lVert\mathbf x\rVert^2 + 2\,\mathbf x^\top\mathbf y + \lVert\mathbf y\rVert^2 \qquad\Rightarrow\qquad \mathbf x^\top\mathbf y = \tfrac12\left(\lVert\mathbf x + \mathbf y\rVert^2 - \lVert\mathbf x\rVert^2 - \lVert\mathbf y\rVert^2\right).`}</MathBlock>
          <p>
            So a dot product consists of three lengths. Let <M>A</M> be square and keep every length. It takes <M>{r`\mathbf x + \mathbf y`}</M> to <M>{r`A\mathbf x + A\mathbf y`}</M>, so all three lengths
            stay the same, and the dot product does too. Now take two axes, <M>{r`\mathbf x = \mathbf e_i`}</M> and <M>{r`\mathbf y = \mathbf e_j`}</M>. Their images are the columns <M>i</M> and{" "}
            <M>j</M> of <M>A</M>. So the columns have the same dot products as the axes, 1 and 0. That&rsquo;s <M>{r`A^\top A = I`}</M>.
          </p>
          <p>
            <strong>One QR.</strong> Let the columns of <M>A</M> be independent, and <M>{r`A = Q_1R_1 = Q_2R_2`}</M>, both with a positive diagonal in <M>R</M>. Then{" "}
            <M>{r`A^\top A = R_1^\top R_1 = R_2^\top R_2`}</M>. Bring the factors to the other sides:
          </p>
          <MathBlock>{r`D = R_2R_1^{-1} = (R_2^\top)^{-1}R_1^\top.`}</MathBlock>
          <p>
            The first form is upper triangular and the second is lower triangular. So <M>D</M> is diagonal. The entries of the first form are quotients, diagonal of <M>{r`R_2`}</M> over diagonal of{" "}
            <M>{r`R_1`}</M>. In the second it&rsquo;s the other way round. A positive number that equals its own reciprocal is 1. So <M>{r`D = I`}</M>, and with it <M>{r`R_1 = R_2`}</M> and{" "}
            <M>{r`Q_1 = AR_1^{-1} = Q_2`}</M>.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Noticing right angles. Once you see that columns are perpendicular, or that a move keeps lengths, a system, an inverse or a determinant takes one line.</p>
        <Practice accent={LIME} problems={ORTHOGONAL_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/diagonalisation", label: "Diagonalising a matrix" }}
          next={{ href: "/learn/math-foundations/projections", label: "Projections and idempotent matrices" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: principal component analysis turns the axes of your data with an orthogonal matrix. That&rsquo;s why{" "}
          <Link href="/learn/pca/projection-and-scores" style={link}>the scores</Link> are dot products, and why no distance between two points changes as long as you keep all the components.
        </p>
      </div>
    </article>
  );
}

const codeQr = `a1 = np.array([1, 2, 2])
a2 = np.array([3, 3, 0])
a3 = np.array([2, 1, 7])

def length(v):
    return np.sqrt(v @ v)

# first direction
r11 = length(a1)
q1 = a1 / r11

# second: take away the part along q1
r12 = q1 @ a2
rest = a2 - r12 * q1
r22 = length(rest)
q2 = rest / r22

# third: take away the parts along q1 and q2
r13 = q1 @ a3
r23 = q2 @ a3
rest = a3 - r13 * q1 - r23 * q2
r33 = length(rest)
q3 = rest / r33

Q = np.column_stack([q1, q2, q3])
R = np.array([[r11, r12, r13], [0, r22, r23], [0, 0, r33]])
print("3Q =")
print(3 * Q)
print("R =")
print(R)
print("Q^T Q is I:", np.allclose(Q.T @ Q, np.eye(3)))
print("Q R is A:  ", np.allclose(Q @ R, np.column_stack([a1, a2, a3])))

# least squares with the first two columns: solve R x = Q^T b from the bottom up
b = np.array([9, 6, 3])
x2 = (q2 @ b) / r22
x1 = (q1 @ b - r12 * x2) / r11
miss = b - x1 * a1 - x2 * a2
print("best x:", round(x1, 4), round(x2, 4), "  misses by", round(length(miss), 4))`;

const outQr = `3Q =
[[ 1.  2.  2.]
 [ 2.  1. -2.]
 [ 2. -2.  1.]]
R =
[[ 3.  3.  6.]
 [ 0.  3. -3.]
 [ 0.  0.  3.]]
Q^T Q is I: True
Q R is A:   True
best x: 1.0 2.0   misses by 3.0`;
