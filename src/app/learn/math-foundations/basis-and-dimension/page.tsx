import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { KeepOrDropLab } from "@/components/labs/KeepOrDropLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { BASIS_PROBLEMS } from "@/content/math/basis";

export const metadata = {
  title: "Basis and dimension — Manifold",
  description:
    "Which vectors are worth keeping? Independence, a test for it, reducing a set to a basis, coordinates in any basis, and dimension arguments that answer questions without any calculation. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function BasisPage() {
  return (
    <article>
      <LessonHeader
        chips={["Linear algebra", "Core idea"]}
        title={<>Basis and dimension</>}
        intro={<>Your data has a column for height in centimetres, one for height in inches, and one for weight. That&rsquo;s three columns. How many of them tell you something new?</>}
      />

      <div className="lesson">
        <h2>A vector that adds nothing</h2>
        <p>
          Look at <M>{r`(1, 0, 1)`}</M>, <M>{r`(0, 1, 1)`}</M> and <M>{r`(1, 1, 2)`}</M>. The third is the sum of the first two. So it was in their span already, and with it you reach no
          further than without it.
        </p>
        <p>
          Vectors are <strong>linearly dependent</strong> if at least one of them is a combination of the others, and <strong>independent</strong> if none is. The usual way to write that has no
          favourite:
        </p>
        <MathBlock>{r`c_1\mathbf v_1 + c_2\mathbf v_2 + \cdots + c_k\mathbf v_k = \mathbf 0 \qquad\text{only with}\quad c_1 = c_2 = \cdots = c_k = 0.`}</MathBlock>
        <p>
          If some other choice gives <M>{r`\mathbf 0`}</M>, you can solve for one of the vectors with a coefficient that isn&rsquo;t 0, and that one adds nothing.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>You collect vectors with three entries, and keep each one that isn&rsquo;t a combination of those you have. How many can you keep at most?</>}
          options={["2", "3", "It depends on the vectors, and there's no limit", "As many as there are different directions"]}
          nudge="Locked in. The lab has seven vectors. Try to keep as many as you can."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Add the vectors one at a time, and watch what each does to the span. Then start over in another order. Do you keep the same ones? Do you keep the same number?</>}
          insight={<>Which vectors you keep depends on the order. <em>How many</em> doesn&rsquo;t: it&rsquo;s always 3. Once the span is all of space, there&rsquo;s nothing left to add. That
            number is the dimension.</>}
        >
          <KeepOrDropLab />
        </LabFrame>

        <h2>How to test a set</h2>
        <ul>
          <li><strong>Two vectors:</strong> dependent exactly when one is a multiple of the other.</li>
          <li><strong>Contains <M>{r`\mathbf 0`}</M>:</strong> dependent, always. Give <M>{r`\mathbf 0`}</M> the coefficient 1 and the rest 0.</li>
          <li><strong>More vectors than entries:</strong> dependent, always. Four vectors with three entries can&rsquo;t be independent.</li>
          <li>
            <strong>Anything else:</strong> solve <M>{r`c_1\mathbf v_1 + \cdots + c_k\mathbf v_k = \mathbf 0`}</M>. If only zeros work, they&rsquo;re independent. The page on{" "}
            <Link href="/learn/math-foundations/gaussian-elimination" style={link}>elimination</Link> turns that into a routine.
          </li>
        </ul>
        <p>
          Three vectors with three entries have a shortcut: put them into a matrix, and they&rsquo;re independent exactly when its determinant isn&rsquo;t 0.
        </p>

        <h2>A basis: nothing missing, nothing spare</h2>
        <p>
          A <strong>basis</strong> of a space is a set that spans it and is independent. The first says that you can reach everything. The second says that you can do so in <em>only one way</em>.
          The numbers in that one way are the <strong>coordinates</strong> of the vector in this basis.
        </p>
        <p>
          In the usual basis, <M>{r`(1, 0)`}</M> and <M>{r`(0, 1)`}</M>, the vector <M>{r`(5, 1)`}</M> has the coordinates 5 and 1. In the basis <M>{r`(1, 1)`}</M>, <M>{r`(1, -1)`}</M> it has 3
          and 2, since <M>{r`3(1, 1) + 2(1, -1) = (5, 1)`}</M>. The arrow is the same. Only its description changed.
        </p>
        <p>You can get a basis from either side:</p>
        <ul>
          <li>from a set that spans, by dropping every vector that depends on those before it</li>
          <li>from an independent set, by adding vectors from outside the span until nothing is outside</li>
        </ul>

        <h2>Dimension: the number that doesn&rsquo;t depend on you</h2>
        <p>A space has many bases, and they all have the same number of vectors. That number is its <strong>dimension</strong>.</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 15, minWidth: 430 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>space</th><th style={cell}>dimension</th></tr></thead>
            <tbody>
              {[["vectors with n entries", r`n`], ["polynomials of degree at most n", r`n + 1`], ["m by n matrices", r`mn`], ["symmetric n by n matrices", r`\tfrac{n(n+1)}2`], ["skew-symmetric n by n matrices", r`\tfrac{n(n-1)}2`], ["solutions of k independent equations with 0 on the right, in n unknowns", r`n - k`], ["only the zero vector", r`0`]].map(([a, b]) => (
                <tr key={a} style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}>{a}</td><td style={cell}><M>{b}</M></td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>Count free choices and you never need to memorise this. A symmetric matrix is fixed by its diagonal and everything above it.</p>

        <h2>Arguments that only count</h2>
        <p>In a space of dimension <M>n</M>:</p>
        <ul>
          <li>more than <M>n</M> vectors are always dependent</li>
          <li>fewer than <M>n</M> vectors never span it</li>
          <li><strong>with exactly <M>n</M> vectors, either half is enough</strong>: if they&rsquo;re independent, they span, and if they span, they&rsquo;re independent</li>
        </ul>
        <p>And for two subspaces, the part that overlaps is counted once:</p>
        <MathBlock>{r`\dim(U + V) = \qquad \dim U + \dim V - \dim(U \cap V).`}</MathBlock>

        <Callout color={LIME} title="Pairwise isn't enough">
          <p style={{ marginBottom: 0 }}>
            In <M>{r`(1, 0)`}</M>, <M>{r`(0, 1)`}</M>, <M>{r`(1, 1)`}</M> no vector is a multiple of another. Yet the three are dependent. Being independent is a property of the whole set, and
            checking pairs doesn&rsquo;t settle it.
          </p>
        </Callout>

        <p>
          How do you get a basis out of a pile of vectors? Go through them one by one. Keep a vector if it raises the rank, and drop it if the ones you’ve kept can build it already.
        </p>
        <CodeBlock setup={LINALG_SETUP} fromScratch={codeBasis} />
        <CodeOutput>{outBasis}</CodeOutput>
        <p>
          The order matters for which vectors you keep, but not for how many: it’s three both times. And <M>{r`(3, 2)`}</M> are the coordinates from the second example below.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="2, 1"
          title="Find the spare one"
          technique="look for a zero entry and start there"
          given={<>Show that <M>{r`(1, 2, 3)`}</M>, <M>{r`(2, 1, 0)`}</M> and <M>{r`(4, 5, 6)`}</M> are dependent: write the third as <M>a</M> times the first plus <M>b</M> times the
            second.</>}
          read={<>Three equations, two unknowns. If they agree, the set is dependent.</>}
          plan={<>The last entry of the second vector is 0, so the last equation contains only <M>a</M>.</>}
          steps={[
            { do: <>You look for two numbers <M>{r`a`}</M> and <M>{r`b`}</M> that build the third vector from the first two.</>, math: r`a\,(1, 2, 3) + b\,(2, 1, 0) = (4, 5, 6)` },
            { do: <>Read off one equation for each entry.</>, math: r`\begin{cases}a + 2b = 4 & \quad(1)\\ 2a + b = 5 & \quad(2)\\ 3a = 6 & \quad(3)\end{cases}` },
            { do: <>Equation (3) contains only <M>{r`a`}</M>. Start there.</>, math: r`3a = 6 \;\Rightarrow\; a = 2` },
            { do: <>Put <M>{r`a = 2`}</M> into (1).</>, math: r`2 + 2b = 4 \;\Rightarrow\; b = 1` },
            { do: <>You haven’t used (2) yet. Test it.</>, math: r`2 \cdot 2 + 1 = 5`, why: <>It holds. So the third vector is built from the other two, and the set is dependent.</> },
          ]}
          answer={<><M>{r`a = 2`}</M>, <M>{r`b = 1`}</M>.</>}
          check={<>As one equation without a favourite: <M>{r`2\mathbf v_1 + \mathbf v_2 - \mathbf v_3 = \mathbf 0`}</M>.</>}
          trap={<>Thinking that it must be the third that goes. Here you could drop any one of them.</>}
        />

        <Worked
          n={2}
          verify="3, 2"
          title="New coordinates"
          technique="coordinates are unknowns in a small system"
          given={<>What are the coordinates of <M>{r`(8, 9)`}</M> in the basis <M>{r`(2, 1)`}</M>, <M>{r`(1, 3)`}</M>?</>}
          read={<>Find <M>a</M> and <M>b</M> with <M>{r`a(2, 1) + b(1, 3) = (8, 9)`}</M>.</>}
          plan={<>Two equations, two unknowns. A basis guarantees exactly one solution.</>}
          steps={[
            { do: <>The coordinates are the numbers <M>{r`a`}</M> and <M>{r`b`}</M> with</>, math: r`a\,(2, 1) + b\,(1, 3) = (8, 9)` },
            { do: <>One equation for each entry.</>, math: r`\begin{cases}2a + b = 8 & \quad(1)\\ a + 3b = 9 & \quad(2)\end{cases}` },
            { do: <>Multiply (1) by 3, so that both have <M>{r`3b`}</M>.</>, math: r`6a + 3b = 24` },
            { do: <>Subtract (2) from that. The <M>{r`b`}</M> cancels.</>, math: r`\begin{aligned}(6a + 3b) - (a + 3b) &= 24 - 9\\ 5a &= 15\\ a &= 3\end{aligned}` },
            { do: <>Put <M>{r`a = 3`}</M> into (1).</>, math: r`6 + b = 8 \;\Rightarrow\; b = 2` },
          ]}
          answer={<>3 and 2.</>}
          check={<><M>{r`(6, 3) + (2, 6) = (8, 9)`}</M>.</>}
          trap={<>Taking dot products with the basis vectors. That gives the coordinates only if they&rsquo;re perpendicular and have length 1.</>}
        />

        <Worked
          n={3}
          verify="6, 3, 8, 5"
          title="Count the free entries"
          technique="dimension is the number of free choices"
          given={<>Find the dimensions of these spaces of 3 by 3 matrices: the symmetric ones, the skew-symmetric ones, those with trace 0, and the symmetric ones with trace 0.</>}
          read={<>All 3 by 3 matrices together have dimension 9.</>}
          plan={<>Which entries can you still choose once the condition holds?</>}
          parts={[
            {
              title: <>Symmetric</>,
              steps: [
                { do: <>Write one down. The entry in row 1, column 2 must equal the one in row 2, column 1, and so on.</>, math: r`\begin{pmatrix}a&b&c\\b&d&e\\c&e&f\end{pmatrix}` },
                { do: <>Count the letters you can choose freely: <M>{r`a, d, f`}</M> on the diagonal, and <M>{r`b, c, e`}</M> above it.</>, math: r`3 + 3 = 6` },
              ],
              so: <>6</>,
            },
            {
              title: <>Skew-symmetric</>,
              steps: [
                { do: <>Now the two mirrored entries must be opposites. On the diagonal, an entry is its own mirror image, so it has to be 0.</>, math: r`\begin{pmatrix}0&b&c\\-b&0&e\\-c&-e&0\end{pmatrix}` },
                { do: <>Only <M>{r`b`}</M>, <M>{r`c`}</M> and <M>{r`e`}</M> are free.</> },
              ],
              so: <>3</>,
            },
            {
              title: <>Trace 0</>,
              steps: [
                { do: <>All 9 entries are free at first. The condition says that the diagonal adds up to 0.</>, math: r`a_{11} + a_{22} + a_{33} = 0` },
                { do: <>That’s one equation. Once you’ve chosen <M>{r`a_{11}`}</M> and <M>{r`a_{22}`}</M>, the third is fixed. So one choice is gone.</>, math: r`9 - 1 = 8` },
              ],
              so: <>8</>,
            },
            {
              title: <>Symmetric with trace 0</>,
              steps: [
                { do: <>Start with the 6 free choices of a symmetric matrix. The trace condition takes one away.</>, math: r`6 - 1 = 5` },
              ],
              so: <>5</>,
            },
          ]}
          answer={<>6, 3, 8 and 5.</>}
          check={<><M>{r`6 + 3 = 9`}</M>: every matrix is a symmetric one plus a skew one, and only the zero matrix is both.</>}
          trap={<>Counting equations that follow from others. Each <em>independent</em> equation takes away one, and a repeated one takes nothing.</>}
        />

        <Worked
          n={4}
          verify="2, 3"
          title="How much must they overlap?"
          technique="the formula for a sum, with the largest room there is"
          given={<><M>U</M> and <M>V</M> are subspaces of a space with dimension 5, and have the dimensions 4 and 3. What are the smallest and the largest possible dimension of their
            intersection?</>}
          read={<>4 and 3 add to 7, and there&rsquo;s only room for 5.</>}
          plan={<>The intersection has dimension <M>{r`4 + 3 - \dim(U + V)`}</M>, and you know the range of the last number.</>}
          steps={[
            { do: <>Write down the formula for the sum, and solve it for the intersection.</>, math: r`\begin{aligned}\dim(U + V) &= \dim U + \dim V - \dim(U \cap V)\\ \dim(U \cap V) &= 4 + 3 - \dim(U + V)\end{aligned}` },
            { do: <><strong>The smallest.</strong> It’s smallest when <M>{r`U + V`}</M> is as large as possible. The whole space has dimension 5, so <M>{r`U + V`}</M> can’t have more.</>, math: r`\dim(U \cap V) \ge 7 - 5 = 2` },
            { do: <><strong>The largest.</strong> It’s largest when <M>{r`U + V`}</M> is as small as possible. But <M>{r`U + V`}</M> contains <M>{r`U`}</M>, so it has at least dimension 4.</>, math: r`\dim(U \cap V) \le 7 - 4 = 3` },
          ]}
          answer={<>2 and 3.</>}
          check={<>3 happens when <M>V</M> lies inside <M>U</M>.</>}
          trap={<>Answering 0 for the smallest. Two planes through the origin of ordinary space can&rsquo;t meet in one point either: <M>{r`2 + 2 - 3 = 1`}</M>.</>}
        />

        <Proof title="why every basis has the same size" color={LIME}>
          <p>
            Suppose that <M>{r`\mathbf b_1, \dots, \mathbf b_n`}</M> span the space, and take any <M>{r`m > n`}</M> vectors <M>{r`\mathbf v_1, \dots, \mathbf v_m`}</M> in it. They&rsquo;re
            dependent, and here&rsquo;s why.
          </p>
          <p>
            Each <M>{r`\mathbf v_j`}</M> is a combination of the <M>{r`\mathbf b`}</M>s. So <M>{r`c_1\mathbf v_1 + \cdots + c_m\mathbf v_m`}</M> is one too, and it&rsquo;s{" "}
            <M>{r`\mathbf 0`}</M> as soon as its <M>n</M> coefficients are 0. That&rsquo;s <M>n</M> equations with 0 on the right in the <M>m</M> unknowns <M>{r`c_j`}</M>.
          </p>
          <p>
            More unknowns than equations: use each equation to get rid of one unknown, and at least one stays free. Set it to 1, and you have a solution that isn&rsquo;t all zeros.
          </p>
          <p>
            Now let there be two bases with <M>n</M> and <M>m</M> vectors. The first spans and the second is independent, so <M>{r`m \le n`}</M>. Swap their roles, and{" "}
            <M>{r`n \le m`}</M>. So they&rsquo;re equal.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Answering with a count or a symmetry. If you catch yourself solving a system with four unknowns, look again.</p>
        <Practice accent={LIME} problems={BASIS_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/vectors", label: "Vectors, spaces and subspaces" }}
          next={{ href: "/learn/math-foundations/norms", label: "Norms & distance" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: <Link href="/learn/pca" style={link}>principal component analysis</Link> is a search for a better basis, one in which most of the coordinates are close to 0.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "7px 16px 7px 0" };

const codeBasis = `def find_basis(vectors):
    "keep each vector that the ones before it can't build"
    kept = []
    for vector in vectors:
        together = np.array(kept + [vector])
        if np.linalg.matrix_rank(together) > len(kept):     # it adds a new direction
            kept.append(vector)
    return kept

vectors = [(1, 0, 1), (0, 1, 1), (1, 1, 2), (1, -1, 0), (1, 0, 0), (2, 3, 4)]
print("from the front:", find_basis(vectors))

vectors.reverse()
print("from the back: ", find_basis(vectors))

# coordinates of (8, 9) in the basis (2, 1), (1, 3)
B = np.array([[2, 1],
              [1, 3]])                # the basis vectors are the columns
print("coordinates of (8, 9):", np.linalg.solve(B, [8, 9]))`;

const outBasis = `from the front: [(1, 0, 1), (0, 1, 1), (1, 0, 0)]
from the back:  [(2, 3, 4), (1, 0, 0), (1, -1, 0)]
coordinates of (8, 9): [3. 2.]`;
