import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { RowOpsLab } from "@/components/labs/RowOpsLab";
import { LINALG_SETUP } from "@/lib/runtimeSetup";
import { ELIMINATION_PROBLEMS } from "@/content/math/elimination";

export const metadata = {
  title: "Gaussian elimination — Manifold",
  description:
    "One routine that solves systems, finds inverses and tells you which unknowns are free. Row operations, pivots, echelon and reduced form, back substitution, and what it all costs. A lab where you clear the entries yourself, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function EliminationPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Linear algebra", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 50 minutes, and the practice is most of it"
        title={<>Gaussian elimination</>}
        intro={<>Two unknowns you can solve by clever guessing. With twenty you need a routine that never gets stuck. It has only three moves, it&rsquo;s two thousand years old, and your computer still
          uses it.</>}
      />

      <div className="lesson">
        <h2>Three moves that change nothing</h2>
        <p>
          Write a system as a grid: the coefficients on the left, and the right side behind a bar. You may do three things to the rows, and the solutions stay exactly the same:
        </p>
        <ul>
          <li><strong>swap</strong> two rows</li>
          <li><strong>multiply</strong> a row by a number that isn&rsquo;t 0</li>
          <li><strong>add a multiple</strong> of one row to another row</li>
        </ul>
        <p>Each of them can be undone. So no solution gets lost, and no false one gets in.</p>

        <h2>Clear the columns, from left to right</h2>
        <p>
          Take the first row, and subtract multiples of it from the rows below until its first column is 0 there. The entry you used is a <strong>pivot</strong>. Then ignore that row, go to the
          next column, and repeat with the second row.
        </p>
        <MathBlock>{r`\left(\begin{array}{ccc|c}1&1&1&6\\2&3&1&11\\1&-1&2&5\end{array}\right) \to \left(\begin{array}{ccc|c}1&1&1&6\\0&1&-1&-1\\0&-2&1&-1\end{array}\right) \qquad \to \left(\begin{array}{ccc|c}1&1&1&6\\0&1&-1&-1\\0&0&-1&-3\end{array}\right)`}</MathBlock>
        <p>
          The number you multiply with is always <em>entry to clear, divided by pivot</em>. If the pivot position holds a 0, swap in a row from below. If everything below is 0 too, this column has
          no pivot, and you move on to the next column in the <em>same</em> row.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>During elimination a row turns into <M>{r`(0\;\;0\;\;0 \mid 4)`}</M>. What does that tell you?</>}
          options={["The last unknown is 4", "There's a mistake in the calculation", "The system has no solution", "There are infinitely many solutions"]}
          nudge="Locked in. Read the row as an equation. In the lab, the system “a contradiction” ends like that."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Tap an entry that you want to turn into 0, and the lab subtracts the right multiple. Try to finish the first system with as few moves as you can. Then see what happens if you clear
            the columns in the wrong order.</>}
          insight={<>From left to right, three moves are enough for three unknowns. In another order, a zero that you already had can fill up again. That&rsquo;s the reason for the fixed order:
            each new pivot row starts with zeros, so it can&rsquo;t spoil the columns before it.</>}
        >
          <RowOpsLab />
        </LabFrame>

        <h2>What you end with</h2>
        <p>
          The result is in <strong>echelon form</strong>: each row starts further to the right than the one above, and rows of zeros are at the bottom. From here you solve upwards.{" "}
          <strong>Back substitution</strong> takes the last equation, which has only one unknown, then the one above it, and so on.
        </p>
        <p>
          Go on until every pivot is 1 and also has zeros <em>above</em> it, and you have the <strong>reduced echelon form</strong>. Every matrix has exactly one, whatever route you took.
        </p>
        <ul>
          <li>An unknown whose column has a pivot is fixed by the others.</li>
          <li>An unknown whose column has <em>no</em> pivot is <strong>free</strong>. Choose any value, and the pivot unknowns follow.</li>
          <li>A row <M>{r`(0 \cdots 0 \mid 0)`}</M> says <M>{r`0 = 0`}</M>: that equation was spare.</li>
          <li>A row <M>{r`(0 \cdots 0 \mid 4)`}</M> says <M>{r`0 = 4`}</M>: no solution.</li>
        </ul>
        <p>The number of pivots is the <strong>rank</strong>. It&rsquo;s the number of independent rows, and the next page is built on it.</p>

        <h2>An inverse, by the same routine</h2>
        <p>
          Finding <M>{r`A^{-1}`}</M> means solving <M>{r`A\mathbf x = \mathbf e_1`}</M>, <M>{r`A\mathbf x = \mathbf e_2`}</M> and so on. The left side is the same each time, so do them together:
          write <M>I</M> behind the bar, and reduce until <M>I</M> stands in front of it.
        </p>
        <MathBlock>{r`(A \mid I) \;\longrightarrow\; (I \mid A^{-1})`}</MathBlock>
        <p>If you can&rsquo;t get a pivot in every column, there&rsquo;s no inverse.</p>

        <Callout color={LIME} title={<>What it costs</>}>
          <p>
            For <M>n</M> unknowns, clearing the first column takes about <M>{r`n^2`}</M> multiplications, the next one about <M>{r`(n-1)^2`}</M>, and so on. Together that&rsquo;s about{" "}
            <M>{r`\tfrac{n^3}3`}</M>. Back substitution takes only about <M>{r`\tfrac{n^2}2`}</M>.
          </p>
          <p style={{ marginBottom: 0 }}>
            But count what your matrix <em>actually</em> needs. Entries that are 0 already cost nothing. If a matrix starts out triangular, there&rsquo;s nothing to clear and only the back substitution
            is left. If only the entries next to the diagonal are filled, both parts are proportional to <M>n</M>.
          </p>
        </Callout>

        <CodeBlock setup={LINALG_SETUP} fromScratch={codeElim} />
        <CodeOutput>{outElim}</CodeOutput>
        <p>
          With fractions the result is exact. Real programs use decimal numbers, and there it pays to swap the <em>largest</em> entry of the column into the pivot position. Dividing by a tiny pivot
          would blow up the rounding errors.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="1, 2, 3"
          title="Three unknowns"
          technique="clear below, then solve upwards"
          given={<>Solve <M>{r`x + y + z = 6`}</M>, <M>{r`2x + 3y + z = 11`}</M>, <M>{r`x - y + 2z = 5`}</M>.</>}
          read={<>It&rsquo;s the system from above, so you can compare each step.</>}
          plan={<>Multipliers 2 and 1 for the first column, and −2 for the second.</>}
          steps={[
            { math: r`R_2 - 2R_1: (0, 1, -1 \mid -1), \qquad R_3 - R_1: (0, -2, 1 \mid -1)`, why: <>Column 1 is done.</> },
            { math: r`R_3 + 2R_2: (0, 0, -1 \mid -3)`, why: <>Column 2 is done.</> },
            { math: r`z = 3, \qquad y = -1 + z = 2, \qquad x = 6 - y - z = 1`, why: <>From the bottom up.</> },
          ]}
          answer={<><M>{r`(1, 2, 3)`}</M>.</>}
          check={<>Use an <em>original</em> equation: <M>{r`1 - 2 + 6 = 5`}</M>. One built during the calculation would share its mistakes.</>}
          trap={<>Using the first row again for the second column. That would fill the zeros you just made.</>}
        />

        <Worked
          n={2}
          verify="2, -1, -2"
          title="Free unknowns"
          technique="columns without a pivot are free"
          given={<><M>{r`A = \begin{pmatrix}1&2&1&3\\2&4&3&8\\1&2&2&5\end{pmatrix}`}</M>. How many free unknowns does <M>{r`A\mathbf x = \mathbf 0`}</M> have? For the solution with{" "}
            <M>{r`x_2 = 0`}</M> and <M>{r`x_4 = 1`}</M>, find <M>{r`x_1`}</M> and <M>{r`x_3`}</M>.</>}
          read={<>With zeros on the right, you can leave that side out. It never changes.</>}
          plan={<>Echelon form, then find the columns without a pivot.</>}
          steps={[
            { math: r`R_2 - 2R_1 = (0, 0, 1, 2), \qquad R_3 - R_1 = (0, 0, 1, 2)`, why: <>Column 2 has nothing left below the first row, so its pivot is missing.</> },
            { math: r`R_3 - R_2 = (0, 0, 0, 0)`, why: <>Pivots in columns 1 and 3. Free: <M>{r`x_2`}</M> and <M>{r`x_4`}</M>.</> },
            { math: r`x_3 = -2x_4 = -2, \qquad x_1 = -2x_2 - x_3 - 3x_4 = 2 - 3 = -1`, why: <>From the bottom up.</> },
          ]}
          answer={<>2 free unknowns, and <M>{r`(-1, 0, -2, 1)`}</M>.</>}
          check={<>Row 2 of the original: <M>{r`-2 + 0 - 6 + 8 = 0`}</M>.</>}
          trap={<>Putting the second pivot in column 2 because it&rsquo;s the second row. Pivots may skip columns.</>}
        />

        <Worked
          n={3}
          verify="0, -1, 1"
          title="An inverse by elimination"
          technique="reduce A and I together"
          given={<>Find the first row of the inverse of <M>{r`\begin{pmatrix}1&0&1\\0&1&1\\1&1&1\end{pmatrix}`}</M>.</>}
          read={<>Three systems at once, with the columns of <M>I</M> on the right.</>}
          plan={<>Down first, then up.</>}
          steps={[
            { math: r`R_3 - R_1: (0, 1, 0 \mid -1, 0, 1), \qquad R_3 - R_2: (0, 0, -1 \mid -1, -1, 1)`, why: <>Now it&rsquo;s triangular.</> },
            { math: r`R_3 \cdot (-1): (0, 0, 1 \mid 1, 1, -1)`, why: <>Make the pivot 1.</> },
            { math: r`R_1 - R_3: (1, 0, 0 \mid 0, -1, 1)`, why: <>Clear above, and the first row is finished.</> },
          ]}
          answer={<><M>{r`(0, -1, 1)`}</M>.</>}
          check={<>Times the first column of <M>A</M>: <M>{r`0 \cdot 1 - 1 \cdot 0 + 1 \cdot 1 = 1`}</M>. Times the second: <M>{r`-1 + 1 = 0`}</M>.</>}
          trap={<>Applying a move to the left half and forgetting the right.</>}
        />

        <Worked
          n={4}
          verify="20, 10, 8"
          title="Count the arithmetic"
          technique="one column at a time"
          given={<>How many multiplications and divisions does it take to make a full 4 by 4 matrix triangular (without a right side)? How many does back substitution take afterwards? By what factor does the
            first number grow, roughly, if <M>n</M> doubles and is large?</>}
          read={<>Subtractions run alongside, so counting multiplications and divisions is enough.</>}
          plan={<>For each row below the pivot: one division for the multiplier, then one multiplication for each entry to the right of the pivot.</>}
          steps={[
            { math: r`3 \cdot (1 + 3) + 2 \cdot (1 + 2) + 1 \cdot (1 + 1) = 12 + 6 + 2 = 20`, why: <>Column 1 has three rows below with three entries each to update, and so on.</> },
            { math: r`1 + 2 + 3 + 4 = 10`, why: <>Back substitution: one division, then one more operation in every row.</> },
            { math: r`2^3 = 8`, why: <>The cost grows like <M>{r`n^3`}</M>.</> },
          ]}
          answer={<>20, 10 and 8.</>}
          check={<>The formula <M>{r`\tfrac{n(n^2 - 1)}3`}</M> gives <M>{r`\tfrac{4 \cdot 15}3 = 20`}</M>.</>}
          trap={<>Counting the entries in the pivot column. You know that they become 0, so nobody computes them.</>}
        />

        <Proof title="why the moves keep the solutions, and where n³/3 comes from" color={LIME}>
          <p>
            Let <M>{r`\mathbf x`}</M> solve two equations <M>{r`L_1 = b_1`}</M> and <M>{r`L_2 = b_2`}</M>. Then it also solves <M>{r`L_2 - mL_1 = b_2 - mb_1`}</M>. So every solution of the old
            system solves the new one. And you get the old one back by adding <M>m</M> times the first row, which is the same kind of move. So every solution of the new system solves the old one
            too.
          </p>
          <p>
            For the cost, let <M>k</M> be the number of rows below the pivot. Each needs one division and <M>k</M> multiplications: <M>{r`k(k + 1)`}</M> for this column. Add up:
          </p>
          <MathBlock>{r`\sum_{k=1}^{n-1}(k^2 + k) = \frac{(n-1)n(2n-1)}6 + \frac{(n-1)n}2 \qquad = \frac{n(n^2 - 1)}3.`}</MathBlock>
          <p>For large <M>n</M> that&rsquo;s <M>{r`\tfrac{n^3}3`}</M>. Each additional right side takes another <M>{r`n^2`}</M>, half on the way down and half on the way up.</p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Looking at the whole system before you start. If it has a pattern, adding or subtracting neighbouring equations often finishes it in one line.</p>
        <Practice accent={LIME} problems={ELIMINATION_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/matrix-multiplication", label: <>← Matrix algebra</> }}
          next={{ href: "/learn/math-foundations/rank-and-systems", label: <>Next up · When Ax = b has a solution →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: every call to <code>solve</code> does this, including the one behind{" "}
          <Link href="/learn/linear-regression/closed-form-vs-gradient-descent" style={link}>the closed form of linear regression</Link>. Its cubic cost is the reason why large models are trained step by
          step instead.
        </p>
      </div>
    </article>
  );
}

const codeElim = `def rref(rows):
    "reduced echelon form with exact fractions, and the columns that got a pivot"
    A = [[F(v) for v in row] for row in rows]
    pivots = []
    for col in range(len(A[0])):
        top = len(pivots)
        good = [i for i in range(top, len(A)) if A[i][col] != 0]
        if not good:
            continue                                        # no pivot in this column
        A[top], A[good[0]] = A[good[0]], A[top]
        A[top] = [v / A[top][col] for v in A[top]]
        for i in range(len(A)):
            if i != top:
                A[i] = [a - A[i][col] * b for a, b in zip(A[i], A[top])]
        pivots.append(col)
        if len(pivots) == len(A):
            break
    return A, pivots

def show(rows):
    A, pivots = rref(rows)
    for row in A:
        print("  ".join(f"{str(v):>4}" for v in row))
    print("pivot columns", [p + 1 for p in pivots], "\\n")

show([[1, 1, 1, 6], [2, 3, 1, 11], [1, -1, 2, 5]])          # the last column is the right side
show([[1, 2, 1, 3], [2, 4, 3, 8], [1, 2, 2, 5]])
show([[1, 0, 1, 1, 0, 0], [0, 1, 1, 0, 1, 0], [1, 1, 1, 0, 0, 1]])   # A and I`;

const outElim = `   1     0     0     1
   0     1     0     2
   0     0     1     3
pivot columns [1, 2, 3] 

   1     2     0     1
   0     0     1     2
   0     0     0     0
pivot columns [1, 3] 

   1     0     0     0    -1     1
   0     1     0    -1     0     1
   0     0     1     1     1    -1
pivot columns [1, 2, 3] `;
