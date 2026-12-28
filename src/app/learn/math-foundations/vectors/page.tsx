import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { VectorLab } from "@/components/labs/VectorLab";
import { SubspaceLab } from "@/components/labs/SubspaceLab";
import { SpanPlaneLab } from "@/components/labs/SpanPlaneLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { SPACE_PROBLEMS } from "@/content/math/spaces";

export const metadata = {
  title: "Vectors, spaces and subspaces — Manifold",
  description:
    "A vector is a list of numbers you can add and scale. What can you reach with those two moves? Span, the three-line subspace test, planes and their equations, and spaces made of matrices and polynomials. Three labs, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function VectorsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Linear algebra", "Beginner"]}
        title={<>Vectors, spaces and subspaces</>}
        intro={<>A house, a patient, a photo, a word. Machine learning turns each of them into a list of numbers, and then it does only two things with that list. How far can two moves take
          you?</>}
      />

      <div className="lesson">
        <h2>One thing, three pictures</h2>
        <p>You can read the vector <M>{r`\mathbf v = (3, 1)`}</M> in three ways, and it pays to switch between them:</p>
        <ul>
          <li>as a <strong>point</strong>, 3 to the right and 1 up: where a data example sits</li>
          <li>as an <strong>arrow</strong> from the origin to that point: a direction with a length</li>
          <li>as a <strong>list</strong>, <code>[3, 1]</code>: what the computer stores</li>
        </ul>
        <p>
          A row of data with 20 columns is a vector with 20 entries. You can&rsquo;t picture it. Every rule on this page works for it all the same.
        </p>

        <h2>Two moves</h2>
        <p>You can <strong>add</strong> two vectors, and you can <strong>scale</strong> one by a number. Both go entry by entry:</p>
        <MathBlock>{r`(3, 1) + (1, 2) = (4, 3), \qquad 2 \cdot (3, 1) = (6, 2).`}</MathBlock>

        <LabFrame
          accent={LIME}
          tryThis={<>Drag the tips of <M>{r`\mathbf a`}</M> and <M>{r`\mathbf b`}</M>. Where is the sum? Can you make it land exactly on the origin?</>}
          insight={<>The sum is the far corner of the parallelogram: walk along one arrow, and then along the other. With <M>{r`\mathbf b = -\mathbf a`}</M> you walk there and back, and end at{" "}
            <M>{r`\mathbf 0`}</M>.</>}
        >
          <VectorLab />
        </LabFrame>

        <h2>Everything you can reach: the span</h2>
        <p>
          Scale some vectors and add the results, and you have a <strong>linear combination</strong>, such as <M>{r`2\mathbf u - 3\mathbf v`}</M>. All the combinations together are the{" "}
          <strong>span</strong>.
        </p>
        <ul>
          <li>
            <strong>One vector</strong> (not zero) spans a line through the origin. From <M>{r`(1, 2)`}</M> you reach <M>{r`(2, 4)`}</M>, <M>{r`(-3, -6)`}</M> and every other multiple.
          </li>
          <li><strong>Two vectors that don&rsquo;t lie on one line</strong> span a plane through the origin.</li>
          <li>
            <strong>Two vectors on the same line</strong> still span only that line. With <M>{r`(1, 2)`}</M> and <M>{r`(3, 6)`}</M>, every combination is a multiple of <M>{r`(1, 2)`}</M>{" "}
            again: <M>{r`2(1, 2) + (3, 6) = (5, 10)`}</M>.
          </li>
        </ul>

        <h3>What does such a plane look like?</h3>
        <p>
          Take <M>{r`\mathbf u = (1, 0, 1)`}</M> and <M>{r`\mathbf v = (0, 1, 1)`}</M>. Walk some amount along <M>{r`\mathbf u`}</M>, then some amount along <M>{r`\mathbf v`}</M>, and mark
          where you stop. Negative amounts walk backwards:
        </p>
        <MathBlock>{r`\mathbf u + \mathbf v = (1, 1, 2), \qquad \mathbf u - \mathbf v = (1, -1, 0), \qquad 0\mathbf u + 0\mathbf v = (0, 0, 0).`}</MathBlock>
        <p>
          Do that for every pair of amounts, and the marks fill a flat sheet. Both arrows lie in it. It goes through the origin, since both amounts may be 0. And it has no edge, because you can
          always walk further. The lab shows only the part inside a glass box.
        </p>

        <LabFrame
          accent={LIME}
          tryThis={<>Move the two sliders. The blue arrow is your amount of <M>{r`\mathbf u`}</M>, the orange one your amount of <M>{r`\mathbf v`}</M>: they grow, shrink, and turn round when
            the amount is negative. The point is where both together take you. Then choose &ldquo;200 mixes&rdquo; and turn the box slowly. From which side do all the points fall into one thin line?
            Last, try the other two choices of <M>{r`\mathbf v`}</M>.</>}
          insight={<>At 120° and at 330° you look along the sheet. You see it from its edge, like paper held flat at eye level, so the whole sheet with all 200 points looks like one line. That&rsquo;s what
            flat means: no mix ever sticks out. <M>{r`(1, -1, 0)`}</M> gives the same
            sheet, because it was in there already. And <M>{r`(-1, 0, -1)`}</M> lies on the line of <M>{r`\mathbf u`}</M>, so the sheet shrinks to that line.</>}
        >
          <SpanPlaneLab />
        </LabFrame>

        <h3>How many such planes are there?</h3>
        <ul>
          <li>
            <strong>With two entries, like <M>{r`(3, 1)`}</M>, only one:</strong> the whole sheet of paper with its <M>x</M> and <M>y</M> axes. There&rsquo;s no room beside it for a second one.
          </li>
          <li>
            <strong>With three entries, like <M>{r`(1, 0, 1)`}</M>, endlessly many.</strong> Now there&rsquo;s a room around the sheet, and you can hold it at any angle. Every tilt is another plane,
            as long as it goes through the origin. The lab shows one of them, and the floor <M>{r`z = 0`}</M> is another.
          </li>
        </ul>
        <p>
          A plane itself is always flat: two directions, however many entries its vectors have. That&rsquo;s why it can lie in space, and just as well among vectors with 4 or 20 entries, where
          nobody can draw it.
        </p>
        <p>
          &ldquo;Is <M>{r`\mathbf b`}</M> in the span?&rdquo; is always the same question as &ldquo;do these equations have a solution?&rdquo;. The unknowns are the numbers you scale with. The
          first worked example does one.
        </p>

        <h2>A set you can&rsquo;t leave</h2>
        <p>
          A <strong>subspace</strong> is a set that both moves keep you inside. You check three things:
        </p>
        <ol>
          <li><M>{r`\mathbf 0`}</M> is in it.</li>
          <li>If <M>{r`\mathbf u`}</M> and <M>{r`\mathbf v`}</M> are in it, so is <M>{r`\mathbf u + \mathbf v`}</M>.</li>
          <li>If <M>{r`\mathbf u`}</M> is in it, so is <M>{r`c\,\mathbf u`}</M> for every number <M>c</M>, negative ones too.</li>
        </ol>

        <PredictPrompt
          accent={LIME}
          prompt={<>Take all points of the plane with <M>{r`x \ge 0`}</M> and <M>{r`y \ge 0`}</M>: the upper right quarter. Is that a subspace?</>}
          options={["Yes", "No, sums can leave it", "No, scaling can leave it", "No, 0 is missing"]}
          nudge="Locked in. Pick that set in the lab, move u and v, and slide c everywhere."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>For each set, try to escape: choose <M>{r`\mathbf u`}</M>, <M>{r`\mathbf v`}</M> and <M>c</M> so that one of the results falls outside. Which set can&rsquo;t you
            leave?</>}
          insight={<>The quarter survives every sum, and a negative <M>c</M> throws you out at once. The two axes survive every scaling, and a sum leaves them. The shifted line fails both, and it
            doesn&rsquo;t even contain <M>{r`\mathbf 0`}</M>. Only the line through the origin holds you in.</>}
        >
          <SubspaceLab />
        </LabFrame>

        <p>
          One escape is enough to say no. To say yes, you need an argument for all <M>{r`\mathbf u`}</M>, <M>{r`\mathbf v`}</M> and <M>c</M> at once. The good news is that two patterns cover
          almost every case:
        </p>
        <ul>
          <li><strong>A span is always a subspace.</strong> Combinations of combinations are combinations.</li>
          <li>
            <strong>Linear equations with 0 on the right always give a subspace.</strong> If <M>{r`\mathbf u`}</M> and <M>{r`\mathbf v`}</M> solve <M>{r`2x - 3y + z = 0`}</M>, so does their
            sum, since <M>{r`0 + 0 = 0`}</M>.
          </li>
        </ul>
        <p>
          So on a flat sheet, with two entries, there are only three kinds of subspace: the origin alone, a line through it, and the whole sheet. In space, with three entries, there are four: the
          origin alone, a line through it, a plane through it, and all of space.
        </p>

        <Callout color={LIME} title={<>Look for 0 first, but don&rsquo;t stop there</>}>
          <p style={{ marginBottom: 0 }}>
            If <M>{r`\mathbf 0`}</M> isn&rsquo;t in the set, you&rsquo;re done: no subspace. That catches every &ldquo;<M>{r`= 5`}</M>&rdquo;. But <M>{r`xy = 0`}</M> contains{" "}
            <M>{r`\mathbf 0`}</M> and still isn&rsquo;t one. Products, squares, absolute values and inequalities are all warning signs.
          </p>
        </Callout>

        <h2>Vectors that don&rsquo;t look like vectors</h2>
        <p>
          Look at what the three checks use: adding, scaling, and nothing else. So they work for anything you can add and scale by the usual rules. A collection of such things is called a{" "}
          <strong>vector space</strong>, and its members count as vectors. Three that you&rsquo;ll meet:
        </p>
        <ul>
          <li><strong>All 2 by 2 matrices.</strong> You add and scale them entry by entry, just like a list of four numbers.</li>
          <li>
            <strong>All polynomials up to degree 3.</strong> For example <M>{r`(1 + x^2) + (2x - x^2) = 1 + 2x`}</M>. &ldquo;Up to&rdquo; matters. The ones with degree exactly 3 are no vector
            space, because <M>{r`(x^3 + x) + (-x^3) = x`}</M> has only degree 1.
          </li>
          <li><strong>All functions on an interval.</strong> The sum of two functions is again a function: at each point, add the two values.</li>
        </ul>
        <p>
          Inside such a space you can ask the old question: is this set a subspace? Take the 2 by 2 matrices with <strong>trace 0</strong> (the two numbers on the diagonal add up to 0), and go
          through all three checks:
        </p>
        <ol>
          <li>The zero matrix has trace <M>{r`0 + 0 = 0`}</M>. It&rsquo;s in the set.</li>
          <li>Add two of them, and the traces add as well: <M>{r`0 + 0 = 0`}</M>. The sum is in the set.</li>
          <li>Multiply one by <M>c</M>, and its trace becomes <M>{r`c \cdot 0 = 0`}</M>. That one is in the set too.</li>
        </ol>
        <p>So they are a subspace. The same three checks settle these:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 15 }}>
            <thead><tr>{["the set", "a subspace?", "because"].map((h) => <th key={h} style={{ ...cell, color: "var(--muted)", fontWeight: 500, whiteSpace: "nowrap" }}>{h}</th>)}</tr></thead>
            <tbody>
              {SETS.map(([set, yes, why], i) => (
                <tr key={i} style={{ borderTop: "1px solid var(--border)" }}><td style={cell}>{set}</td><td style={{ ...cell, fontWeight: 600 }}>{yes}</td><td style={cell}>{why}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>There&rsquo;s a quick way through nearly every question of this kind:</p>
        <ol>
          <li><strong>Put in the zero</strong> of the space (the zero matrix, the polynomial 0). If it isn&rsquo;t in the set, the answer is no.</li>
          <li><strong>Read the condition.</strong> If it&rsquo;s a linear equation with 0 on the right, the answer is yes.</li>
          <li><strong>Otherwise look for an escape.</strong> Multiply a member by −1, then add two simple members. One of the two usually leaves the set.</li>
        </ol>

        <h2>Combining subspaces</h2>
        <p>
          Two subspaces <M>U</M> and <M>V</M> give you three new sets. Take the plane as an example, with the <M>x</M>-axis for <M>U</M> and the <M>y</M>-axis for <M>V</M>:
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 15 }}>
            <thead><tr>{["the new set", "what's in it", "for the two axes"].map((h) => <th key={h} style={{ ...cell, color: "var(--muted)", fontWeight: 500, whiteSpace: "nowrap" }}>{h}</th>)}</tr></thead>
            <tbody>
              {COMBINED.map(([name, what, axes], i) => (
                <tr key={i} style={{ borderTop: "1px solid var(--border)" }}><td style={{ ...cell, fontWeight: 600 }}>{name}</td><td style={cell}>{what}</td><td style={cell}>{axes}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul>
          <li>
            <strong>The intersection of two subspaces is always a subspace.</strong> In space, the floor <M>{r`z = 0`}</M> and the wall <M>{r`x = 0`}</M> meet in the <M>y</M>-axis. Add two
            vectors on that axis, and you&rsquo;re still on it.
          </li>
          <li>
            <strong>The union of two subspaces is almost never a subspace.</strong> <M>{r`(1, 0)`}</M> is on the <M>x</M>-axis and <M>{r`(0, 1)`}</M> is on the <M>y</M>-axis, but their sum{" "}
            <M>{r`(1, 1)`}</M> is on neither. There&rsquo;s one exception. If <M>U</M> lies inside <M>V</M>, like a line in a plane, the union is just <M>V</M>, and that is a subspace.
          </li>
          <li>
            <strong>The sum <M>{r`U + V`}</M> is always a subspace,</strong> and it&rsquo;s the smallest one that contains both. It repairs the union by putting in every missing{" "}
            <M>{r`\mathbf u + \mathbf v`}</M>. For the two axes that&rsquo;s the whole plane, since any point splits up: <M>{r`(3, 2) = (3, 0) + (0, 2)`}</M>.
          </li>
        </ul>

        <h2>Lines and planes, and their equations</h2>
        <p>You can describe a plane from outside or from inside:</p>
        <MathBlock>{r`2x + 3y + z = 5, \qquad \mathbf x = \mathbf p + s\,\mathbf d_1 + t\,\mathbf d_2.`}</MathBlock>
        <p>
          The first is one equation, and the plane is every point that satisfies it. The second starts at a point of the plane and walks along two directions in it. A plane goes through the origin
          exactly when the number on the right is 0.
        </p>

        <h3>The normal: an arrow at 90° to the plane</h3>
        <p>
          <strong>Normal</strong> is just another word for &ldquo;at 90°&rdquo;. The normal of a plane sticks straight out of it, like a pencil standing on a table. And you can read it off the
          equation: it&rsquo;s made of the numbers in front of <M>x</M>, <M>y</M> and <M>z</M>. For <M>{r`2x + 3y + z = 5`}</M> that&rsquo;s <M>{r`(2, 3, 1)`}</M>. This works for every plane, and
          here&rsquo;s why. Take two points <M>P</M> and <M>Q</M> of the plane. Both satisfy the equation:
        </p>
        <MathBlock>{r`\begin{aligned}2x_Q + 3y_Q + z_Q &= 5\\ 2x_P + 3y_P + z_P &= 5\end{aligned}`}</MathBlock>
        <p>Subtract the second line from the first. The 5 disappears:</p>
        <MathBlock>{r`2\,(x_Q - x_P) + 3\,(y_Q - y_P) + 1\,(z_Q - z_P) = 0.`}</MathBlock>
        <p>
          The three brackets are the way from <M>P</M> to <M>Q</M>, and that&rsquo;s a direction inside the plane. So the left side is the dot product of <M>{r`(2, 3, 1)`}</M> with that direction
          (multiply matching entries, and add), and it&rsquo;s 0. Two arrows with dot product 0 are at 90° to each other. That comes from Pythagoras: at a right angle,{" "}
          <M>{r`|\mathbf a|^2 + |\mathbf b|^2`}</M> has to equal the squared distance between the two tips. That&rsquo;s <M>{r`|\mathbf a - \mathbf b|^2`}</M>, and multiplied out it is{" "}
          <M>{r`|\mathbf a|^2 + |\mathbf b|^2 - 2\,\mathbf a \cdot \mathbf b`}</M>. The two agree only if <M>{r`\mathbf a \cdot \mathbf b = 0`}</M>.
        </p>
        <p>
          <strong>At 90° to what?</strong> To every direction that lies in the plane. Not to the axes: they usually aren&rsquo;t in the plane. The arrow <M>{r`(2, 3, 1)`}</M> leans most towards the{" "}
          <M>y</M>-axis, only because 3 is its largest number. The floor <M>{r`z = 0`}</M> is a special case. Its normal is <M>{r`(0, 0, 1)`}</M>, and that is at 90° to the <M>x</M>-axis and the{" "}
          <M>y</M>-axis, because both of them lie in the floor.
        </p>

        <LabFrame
          accent={LIME}
          tryThis={<>Press &ldquo;Look along the sheet&rdquo; and look at the angle between <M>{r`\mathbf n`}</M> and the sheet. Then turn the box: on the screen the angle changes. Does the angle below change
            too? Move the sliders as well, and then try the other two planes.</>}
          insight={<>Seen along the sheet, you see the real 90°. From other sides it looks slanted, like the corner of a table in a photo. But the dot product stays 0, for every point you choose. With{" "}
            <M>{r`2x + 3y + z = 0`}</M> the arrow is only 37° from the <M>y</M>-axis, and still at 90° to the plane. Only for the floor are two of the axes at 90° as well.</>}
        >
          <SpanPlaneLab normal />
        </LabFrame>

        <h3>From two directions to the equation</h3>
        <p>
          To get from the second form to the first, find an arrow at 90° to both directions. Its dot product with each of them has to be 0. For the first sheet in the lab, with the directions <M>{r`(1, 0, 1)`}</M> and <M>{r`(0, 1, 1)`}</M> and a normal <M>{r`(a, b, c)`}</M>, that says
        </p>
        <MathBlock>{r`a + c = 0, \qquad b + c = 0, \qquad \text{for example } (1, 1, -1).`}</MathBlock>
        <p>
          So the sheet is <M>{r`x + y - z = 0`}</M>. Test it with the mix <M>{r`\mathbf u + \mathbf v = (1, 1, 2)`}</M> from above: <M>{r`1 + 1 - 2 = 0`}</M>.
        </p>
        <p>
          The number on the right makes all the difference. This program tests it: it picks two random points of the plane <M>{r`x + 2y - z = 0`}</M>, adds them, and looks whether the sum is still on the plane. Then it
          does the same for <M>{r`x + 2y - z = 1`}</M>.
        </p>
        <CodeBlock setup={LINALG_SETUP} fromScratch={codeSpace} />
        <CodeOutput>{outSpace}</CodeOutput>
        <p>
          With 0 on the right, no sum ever leaves the plane, because <M>{r`0 + 0 = 0`}</M>. With 1, every sum does, because <M>{r`1 + 1 = 2`}</M>.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="3, 2, 5"
          title="Is it in the span?"
          technique="write it as equations, and use the spare one as a check"
          given={<>Let <M>{r`\mathbf u = (1, 1, 2)`}</M> and <M>{r`\mathbf v = (2, -1, 1)`}</M>. Write <M>{r`(7, 1, 8)`}</M> as <M>{r`a\mathbf u + b\mathbf v`}</M>. For which <M>k</M> is{" "}
            <M>{r`(1, 4, k)`}</M> in their span?</>}
          read={<>Find two numbers <M>a</M> and <M>b</M> so that <M>a</M> times <M>{r`\mathbf u`}</M> plus <M>b</M> times <M>{r`\mathbf v`}</M> gives the target. The second question is the same, with one entry of the target unknown.</>}
          plan={<>Each entry gives one equation. That&rsquo;s three equations for two unknowns. So two of them give you <M>a</M> and <M>b</M>, and the third one tells you whether it really works.</>}
          parts={[
            {
              title: <>Write <M>{r`(7, 1, 8)`}</M> as <M>{r`a\mathbf u + b\mathbf v`}</M></>,
              steps: [
                { do: <>Put the numbers in for <M>{r`\mathbf u`}</M> and <M>{r`\mathbf v`}</M>.</>, math: r`a\,(1, 1, 2) + b\,(2, -1, 1) = (7, 1, 8)` },
                { do: <>Two vectors are equal when every entry is equal. So read off one equation for each entry.</>, math: r`\begin{cases} a + 2b = 7 & \quad(1)\\ a - b = 1 & \quad(2)\\ 2a + b = 8 & \quad(3)\end{cases}` },
                { do: <>Subtract (2) from (1). The <M>a</M> cancels.</>, math: r`\begin{aligned}(a + 2b) - (a - b) &= 7 - 1\\ 3b &= 6\\ b &= 2\end{aligned}` },
                { do: <>Put <M>{r`b = 2`}</M> into (2).</>, math: r`a - 2 = 1 \;\Rightarrow\; a = 3` },
                { do: <>You haven&rsquo;t used (3) yet. Test it with these two numbers.</>, math: r`2 \cdot 3 + 2 = 8`, why: <>It holds. If it didn&rsquo;t, <M>{r`(7, 1, 8)`}</M> wouldn&rsquo;t be in the span.</> },
              ],
              so: <><M>{r`(7, 1, 8) = 3\mathbf u + 2\mathbf v`}</M></>,
            },
            {
              title: <>Find the <M>k</M> for which <M>{r`(1, 4, k)`}</M> is in the span</>,
              steps: [
                { do: <>Being in the span means that some <M>a</M> and <M>b</M> reach it. So start in the same way.</>, math: r`a\,(1, 1, 2) + b\,(2, -1, 1) = (1, 4, k)` },
                { do: <>Again, one equation for each entry.</>, math: r`\begin{cases} a + 2b = 1 & \quad(1)\\ a - b = 4 & \quad(2)\\ 2a + b = k & \quad(3)\end{cases}` },
                { do: <>Subtract (2) from (1).</>, math: r`\begin{aligned}(a + 2b) - (a - b) &= 1 - 4\\ 3b &= -3\\ b &= -1\end{aligned}` },
                { do: <>Put <M>{r`b = -1`}</M> into (2).</>, math: r`a - (-1) = 4 \;\Rightarrow\; a = 3` },
                { do: <>This time (3) isn&rsquo;t a test. It tells you what <M>k</M> has to be.</>, math: r`k = 2a + b = 2 \cdot 3 + (-1) = 5` },
              ],
              so: <><M>{r`k = 5`}</M>. For any other <M>k</M> the third equation fails, and the vector lies outside the span.</>,
            },
          ]}
          answer={<><M>{r`a = 3`}</M>, <M>{r`b = 2`}</M>, and <M>{r`k = 5`}</M>.</>}
          check={<>The plane they span is <M>{r`x + y - z = 0`}</M>. Indeed <M>{r`7 + 1 - 8 = 0`}</M> and <M>{r`1 + 4 - 5 = 0`}</M>.</>}
          trap={<>Stopping after two equations. They nearly always have a solution. The third is the whole question.</>}
        />

        <Worked
          n={2}
          verify="3"
          title="Which sets of matrices?"
          technique="zero first, then hunt for an escape"
          given={<>How many of these six sets of 2 by 2 matrices are subspaces? The symmetric ones, those with determinant 0, those with trace 0, the invertible ones, those without negative
            entries, the diagonal ones.</>}
          read={<>The vectors are matrices now, and nothing else changes.</>}
          plan={<>A linear equation with 0 on the right always passes. For the other sets, look for one escape.</>}
          steps={[
            { do: <>Three of the sets are given by linear equations with 0 on the right. Write them down for a matrix with the entries <M>{r`a_{11}, a_{12}, a_{21}, a_{22}`}</M>.</>, math: r`\begin{aligned}\text{symmetric:} &\quad a_{12} - a_{21} = 0\\ \text{trace 0:} &\quad a_{11} + a_{22} = 0\\ \text{diagonal:} &\quad a_{12} = 0 \text{ and } a_{21} = 0\end{aligned}`, why: <>So these three are subspaces.</> },
            { do: <>Determinant 0: add two simple members.</>, math: r`\begin{pmatrix}1&0\\0&0\end{pmatrix} + \begin{pmatrix}0&0\\0&1\end{pmatrix} = \begin{pmatrix}1&0\\0&1\end{pmatrix}`, why: <>Both on the left have determinant 0. The sum has determinant 1, so it left the set. Not a subspace.</> },
            { do: <>Invertible: look for the zero matrix.</>, why: <>It has no inverse, so it isn&rsquo;t in the set. Not a subspace.</> },
            { do: <>No negative entries: multiply a member by −1.</>, math: r`-1 \cdot \begin{pmatrix}1&0\\0&1\end{pmatrix} = \begin{pmatrix}-1&0\\0&-1\end{pmatrix}`, why: <>Now there are negative entries. Not a subspace.</> },
          ]}
          answer={<>3.</>}
          check={<>The determinant is <M>{r`ad - bc`}</M>. Those products were the warning sign.</>}
          trap={<>Accepting &ldquo;determinant 0&rdquo; because there&rsquo;s a 0 on the right. The equation has to be <em>linear</em> as well.</>}
        />

        <Worked
          n={3}
          verify="3, 1, 5"
          title="A plane through three points"
          technique="two directions, then a normal"
          given={<>The plane through <M>{r`(1, 1, 0)`}</M>, <M>{r`(2, 0, 1)`}</M> and <M>{r`(0, 1, 2)`}</M> has the equation <M>{r`2x + by + cz = d`}</M>. Find <M>b</M>, <M>c</M> and{" "}
            <M>d</M>.</>}
          read={<>The first coefficient is given, because an equation can be multiplied by any number.</>}
          plan={<>Differences of points are directions inside the plane, and the normal has dot product 0 with each.</>}
          steps={[
            { do: <>Find two directions inside the plane. The way from one of its points to another is such a direction, so subtract the first point from the other two.</>, math: r`\begin{aligned}\mathbf d_1 &= (2, 0, 1) - (1, 1, 0) = (1, -1, 1)\\ \mathbf d_2 &= (0, 1, 2) - (1, 1, 0) = (-1, 0, 2)\end{aligned}` },
            { do: <>The numbers in front of <M>x</M>, <M>y</M> and <M>z</M> form the normal <M>{r`(2, b, c)`}</M>. It&rsquo;s at 90° to every direction in the plane (not to the axes), so its dot product with both of these is 0.</>, math: r`\begin{cases}2 \cdot 1 + b \cdot (-1) + c \cdot 1 = 0 & \quad(1)\\ 2 \cdot (-1) + b \cdot 0 + c \cdot 2 = 0 & \quad(2)\end{cases}` },
            { do: <>Equation (2) has only <M>c</M> in it. Start there.</>, math: r`-2 + 2c = 0 \;\Rightarrow\; c = 1` },
            { do: <>Put <M>{r`c = 1`}</M> into (1).</>, math: r`2 - b + 1 = 0 \;\Rightarrow\; b = 3` },
            { do: <>The first point lies on the plane, so it satisfies <M>{r`2x + 3y + z = d`}</M>. That gives you <M>d</M>.</>, math: r`d = 2 \cdot 1 + 3 \cdot 1 + 0 = 5` },
          ]}
          answer={<><M>{r`b = 3, c = 1, d = 5`}</M>.</>}
          check={<>The other two points: <M>{r`4 + 0 + 1 = 5`}</M> and <M>{r`0 + 3 + 2 = 5`}</M>.</>}
          trap={<>Using the points themselves as directions. That only works for a plane through the origin.</>}
        />

        <Worked
          n={4}
          verify="-1, -2"
          title="Where two planes meet"
          technique="fix one coordinate and solve for the others"
          given={<>The planes <M>{r`x + y + z = 0`}</M> and <M>{r`x - y + 2z = 0`}</M> meet in a line. Find the vector on it with <M>{r`x = 3`}</M>: its <M>y</M> and its <M>z</M>.</>}
          read={<>Both planes pass through the origin, so the line does too. One vector on it describes it completely.</>}
          plan={<>Put in <M>{r`x = 3`}</M> and solve the two equations that are left.</>}
          steps={[
            { do: <>A point on the line lies on both planes. Put <M>{r`x = 3`}</M> into both equations.</>, math: r`\begin{cases}3 + y + z = 0 & \quad(1)\\ 3 - y + 2z = 0 & \quad(2)\end{cases}` },
            { do: <>Add (1) and (2). The <M>y</M> cancels.</>, math: r`\begin{aligned}6 + 3z &= 0\\ z &= -2\end{aligned}` },
            { do: <>Put <M>{r`z = -2`}</M> into (1).</>, math: r`3 + y - 2 = 0 \;\Rightarrow\; y = -1` },
          ]}
          answer={<><M>{r`(3, -1, -2)`}</M>, and the line is its span.</>}
          check={<><M>{r`3 - 1 - 2 = 0`}</M> and <M>{r`3 + 1 - 4 = 0`}</M>.</>}
          trap={<>Choosing 0 for the fixed coordinate. That gives only the origin.</>}
        />

        <Proof title="when a union is a subspace" color={LIME}>
          <p>
            Let <M>U</M> and <M>V</M> be subspaces, and suppose that neither contains the other. Then there&rsquo;s a <M>{r`\mathbf u`}</M> that&rsquo;s only in <M>U</M> and a{" "}
            <M>{r`\mathbf v`}</M> that&rsquo;s only in <M>V</M>. Where is <M>{r`\mathbf w = \mathbf u + \mathbf v`}</M>?
          </p>
          <p>
            If it were in <M>U</M>, then <M>{r`\mathbf v = \mathbf w - \mathbf u`}</M> would be in <M>U</M> too, and it isn&rsquo;t. If it were in <M>V</M>, then{" "}
            <M>{r`\mathbf u = \mathbf w - \mathbf v`}</M> would be in <M>V</M>. So <M>{r`\mathbf w`}</M> is in neither, and the union isn&rsquo;t closed under addition.
          </p>
          <p>
            The intersection has no such trouble. If <M>{r`\mathbf u`}</M> and <M>{r`\mathbf v`}</M> are in both, then <M>{r`\mathbf u + \mathbf v`}</M> and <M>{r`c\,\mathbf u`}</M> are in each
            of them separately, and so in both.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Rewriting before calculating. Add the equations up, or read a sum of squares as several equations, and most of the unknowns never have to be found.
        </p>
        <Practice accent={LIME} problems={SPACE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/symbols-and-school-maths", label: "Symbols and school maths" }}
          next={{ href: "/learn/math-foundations/basis-and-dimension", label: "Basis and dimension" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: a linear model&rsquo;s predictions all lie in the span of its feature columns. Fitting it means finding the point of that subspace that&rsquo;s closest to the data, and that&rsquo;s where{" "}
          <Link href="/learn/linear-regression/the-normal-equation" style={link}>the normal equation</Link> comes from.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "8px 16px 8px 0", verticalAlign: "top", lineHeight: 1.55 };
const SETS: [React.ReactNode, string, React.ReactNode][] = [
  [<>symmetric 2 by 2 matrices, <M>{r`a_{12} = a_{21}`}</M></>, "yes", <>If the two corners agree in both matrices, they agree in the sum and in every multiple.</>],
  [<>2 by 2 matrices that have an inverse</>, "no", <>The zero matrix has no inverse, so the first check fails.</>],
  [<>polynomials with <M>{r`p(1) = 0`}</M></>, "yes", <>At 1, a sum has the value <M>{r`0 + 0 = 0`}</M>, and a multiple has <M>{r`c \cdot 0 = 0`}</M>.</>],
  [<>polynomials with <M>{r`p(1) = 2`}</M></>, "no", <>The polynomial 0 has the value 0 there, not 2. And a sum of two members has the value 4.</>],
  [<>functions that are never negative</>, "no", <>0 is in the set, and sums stay in it. But <M>{r`-1`}</M> times <M>{r`x^2`}</M> is <M>{r`-x^2`}</M>, and that leaves it.</>],
];
const COMBINED: [string, React.ReactNode, React.ReactNode][] = [
  ["intersection", <>every vector that&rsquo;s in both</>, <>only the origin</>],
  ["union", <>every vector that&rsquo;s in at least one</>, <>the two lines, and nothing between them</>],
  ["sum", <>every <M>{r`\mathbf u + \mathbf v`}</M> with <M>{r`\mathbf u`}</M> from <M>U</M> and <M>{r`\mathbf v`}</M> from <M>V</M></>, <>the whole plane</>],
];

const codeSpace = `# Take two random members of a set and add them. Is the sum still a member?
# Do that 1000 times, and count how often the sum falls outside.
rng = np.random.default_rng(0)

def member(right_side):
    "a random point with x + 2y - z = right_side: choose x and y freely, and z follows"
    x = rng.normal()
    y = rng.normal()
    z = x + 2 * y - right_side
    return np.array([x, y, z])

def is_member(point, right_side):
    x, y, z = point
    return abs(x + 2 * y - z - right_side) < 1e-9     # equal, up to rounding

for right_side in [0, 1]:
    outside = 0
    for trial in range(1000):
        u = member(right_side)
        v = member(right_side)
        if not is_member(u + v, right_side):
            outside = outside + 1
    print("x + 2y - z =", right_side, "  sums that fall outside:", outside, "of 1000")`;

const outSpace = `x + 2y - z = 0   sums that fall outside: 0 of 1000
x + 2y - z = 1   sums that fall outside: 1000 of 1000`;
