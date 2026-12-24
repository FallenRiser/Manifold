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
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { SPACE_PROBLEMS } from "@/content/math/spaces";

export const metadata = {
  title: "Vectors, spaces and subspaces — Manifold",
  description:
    "A vector is a list of numbers you can add and scale. What can you reach with those two moves? Span, the three-line subspace test, planes and their equations, and spaces made of matrices and polynomials. Two labs, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function VectorsPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Linear algebra", color: LIME }, { label: "Beginner", color: LIME }]}
        time="about 45 minutes, and the practice is most of it"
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
          <li>One vector (not zero) spans a line through the origin.</li>
          <li>Two vectors that don&rsquo;t lie on one line span a plane through the origin.</li>
          <li>If the second lies on the line of the first, it adds nothing.</li>
        </ul>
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
        <p>So in space there are only four kinds: the origin alone, a line through it, a plane through it, and everything.</p>

        <Callout color={LIME} title={<>Look for 0 first, but don&rsquo;t stop there</>}>
          <p style={{ marginBottom: 0 }}>
            If <M>{r`\mathbf 0`}</M> isn&rsquo;t in the set, you&rsquo;re done: no subspace. That catches every &ldquo;<M>{r`= 5`}</M>&rdquo;. But <M>{r`xy = 0`}</M> contains{" "}
            <M>{r`\mathbf 0`}</M> and still isn&rsquo;t one. Products, squares, absolute values and inequalities are all warning signs.
          </p>
        </Callout>

        <h2>Vectors that don&rsquo;t look like vectors</h2>
        <p>
          Anything you can add and scale by the usual rules forms a <strong>vector space</strong>. That includes all 2 by 2 matrices, all polynomials up to degree 3, and all functions on an
          interval. The test stays the same, and so does the hunt for 0:
        </p>
        <ul>
          <li>matrices with trace 0, or symmetric ones: subspaces, since both are equations with 0 on the right</li>
          <li>matrices with an inverse: not one, since the zero matrix has none</li>
          <li>polynomials with <M>{r`p(1) = 0`}</M>: a subspace. With <M>{r`p(1) = 2`}</M>: not</li>
        </ul>

        <h2>Combining subspaces</h2>
        <ul>
          <li>The <strong>intersection</strong> of two subspaces is always a subspace. Two planes through the origin meet in a line.</li>
          <li>The <strong>union</strong> almost never is. Think of the two axes. It works only if one contains the other.</li>
          <li>The <strong>sum</strong> <M>{r`U + V`}</M> holds every <M>{r`\mathbf u + \mathbf v`}</M>, and it&rsquo;s the smallest subspace that contains both.</li>
        </ul>

        <h2>Lines and planes, and their equations</h2>
        <p>You can describe a plane from outside or from inside:</p>
        <MathBlock>{r`2x + 3y + z = 5, \qquad \mathbf x = \mathbf p + s\,\mathbf d_1 + t\,\mathbf d_2.`}</MathBlock>
        <p>
          The first is one equation. Its coefficients <M>{r`(2, 3, 1)`}</M> are the <strong>normal</strong>, the direction that stands upright on the plane. The second starts at a point of the
          plane and walks along two directions in it. To go from the second to the first, find a normal that has dot product 0 with both directions. A plane goes through the origin exactly when
          the number on the right is 0.
        </p>
        <CodeBlock setup={LINALG_SETUP} fromScratch={codeSpace} />
        <CodeOutput>{outSpace}</CodeOutput>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="3, 2, 5"
          title="Is it in the span?"
          technique="write it as equations, and use the spare one as a check"
          given={<>Let <M>{r`\mathbf u = (1, 1, 2)`}</M> and <M>{r`\mathbf v = (2, -1, 1)`}</M>. Write <M>{r`(7, 1, 8)`}</M> as <M>{r`a\mathbf u + b\mathbf v`}</M>. For which <M>k</M> is{" "}
            <M>{r`(1, 4, k)`}</M> in their span?</>}
          read={<>Three equations and two unknowns each time.</>}
          plan={<>Two equations fix <M>a</M> and <M>b</M>. The third decides.</>}
          steps={[
            { math: r`a + 2b = 7, \quad a - b = 1 \;\Rightarrow\; b = 2, \; a = 3`, why: <>Subtract them.</> },
            { math: r`2a + b = 8`, why: <>The third equation holds, so it&rsquo;s in the span.</> },
            { math: r`a + 2b = 1, \quad a - b = 4 \;\Rightarrow\; b = -1, \; a = 3, \qquad k = 2a + b = 5`, why: <>Here the third one sets <M>k</M>.</> },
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
          plan={<>Equations with 0 on the right pass. For the others, look for one escape.</>}
          steps={[
            { math: r`a_{12} - a_{21} = 0, \qquad a_{11} + a_{22} = 0, \qquad a_{12} = a_{21} = 0`, why: <>Symmetric, trace 0 and diagonal: linear equations. Three subspaces.</> },
            { math: r`\begin{pmatrix}1&0\\0&0\end{pmatrix} + \begin{pmatrix}0&0\\0&1\end{pmatrix} = I`, why: <>Two matrices with determinant 0, and a sum with determinant 1. Out.</> },
            { math: r`\mathbf 0 \text{ has no inverse}, \qquad -1 \cdot A \text{ has negative entries}`, why: <>The last two are out as well.</> },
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
            { math: r`\mathbf d_1 = (1, -1, 1), \qquad \mathbf d_2 = (-1, 0, 2)`, why: <>Second and third point minus the first.</> },
            { math: r`2 - b + c = 0, \qquad -2 + 2c = 0`, why: <>The normal is <M>{r`(2, b, c)`}</M>, and both dot products are 0.</> },
            { math: r`c = 1, \quad b = 3, \quad d = 2 \cdot 1 + 3 \cdot 1 + 0 = 5`, why: <>Put the first point in for <M>d</M>.</> },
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
            { math: r`y + z = -3, \qquad -y + 2z = -3`, why: <>With <M>{r`x = 3`}</M>.</> },
            { math: r`3z = -6 \;\Rightarrow\; z = -2, \quad y = -1`, why: <>Add them.</> },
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
          prev={{ href: "/learn/math-foundations", label: <>← Math foundations</> }}
          next={{ href: "/learn/math-foundations/basis-and-dimension", label: <>Next up · Basis and dimension →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: a linear model&rsquo;s predictions all lie in the span of its feature columns. Fitting it means finding the point of that subspace that&rsquo;s closest to the data, and that&rsquo;s where{" "}
          <Link href="/learn/linear-regression/the-normal-equation" style={link}>the normal equation</Link> comes from.
        </p>
      </div>
    </article>
  );
}

const codeSpace = `# try to escape from a set: draw members, combine them, and test the result
rng = np.random.default_rng(0)
sets = {"x + 2y - z = 0": (lambda a, b: (a, b, a + 2*b),  lambda v: abs(v[0] + 2*v[1] - v[2]) < 1e-9),
        "x + 2y - z = 1": (lambda a, b: (a, b, a + 2*b - 1), lambda v: abs(v[0] + 2*v[1] - v[2] - 1) < 1e-9),
        "x * y = 0     ": (lambda a, b: (a, 0, b) if a > 0 else (0, a, b), lambda v: abs(v[0] * v[1]) < 1e-9)}

for name, (member, inside) in sets.items():
    sums = scaled = 0
    for _ in range(1000):
        u, v = (np.array(member(*rng.normal(size=2))) for _ in range(2))
        sums += not inside(u + v)
        scaled += not inside(rng.normal() * u)
    print(f"{name}   sums outside {sums:4}   multiples outside {scaled:4}")`;

const outSpace = `x + 2y - z = 0   sums outside    0   multiples outside    0
x + 2y - z = 1   sums outside 1000   multiples outside 1000
x * y = 0        sums outside  510   multiples outside    0`;
