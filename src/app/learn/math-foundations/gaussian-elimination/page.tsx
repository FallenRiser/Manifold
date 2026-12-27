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
        chips={["Linear algebra", "Core idea"]}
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

        <p>
          The same routine, on the first three examples below. It works with exact fractions, and clears above the pivots as well as below.
        </p>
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
            { do: <>Write the numbers in a grid. The right side stands behind the bar.</>, math: r`\left(\begin{array}{ccc|c}1&1&1&6\\2&3&1&11\\1&-1&2&5\end{array}\right)` },
            { do: <>Clear the first column below the 1. Row 2 starts with 2, so subtract row 1 twice.</>, math: r`R_2 - 2R_1 = (0,\ 1,\ -1 \mid -1)` },
            { do: <>Row 3 starts with 1, so subtract row 1 once.</>, math: r`R_3 - R_1 = (0,\ -2,\ 1 \mid -1)` },
            { do: <>Clear the second column below the new 1. Row 3 has −2 there, so add row 2 twice.</>, math: r`(0,\ -2,\ 1 \mid -1) + 2\,(0,\ 1,\ -1 \mid -1) = (0,\ 0,\ -1 \mid -3)` },
            { do: <>Now go back up. The last row says</>, math: r`-z = -3 \;\Rightarrow\; z = 3` },
            { do: <>The second row says <M>{r`y - z = -1`}</M>.</>, math: r`y - 3 = -1 \;\Rightarrow\; y = 2` },
            { do: <>The first row says <M>{r`x + y + z = 6`}</M>.</>, math: r`x + 2 + 3 = 6 \;\Rightarrow\; x = 1` },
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
          parts={[
            {
              title: <>How many unknowns are free?</>,
              steps: [
                { do: <>Clear the first column below the 1.</>, math: r`\begin{aligned}R_2 - 2R_1 &= (0,\ 0,\ 1,\ 2)\\ R_3 - R_1 &= (0,\ 0,\ 1,\ 2)\end{aligned}` },
                { do: <>In column 2 only zeros are left below the first row. So that column has no pivot. Go on to column 3, where the 1 in row 2 is the next pivot. Clear below it.</>, math: r`(0,\ 0,\ 1,\ 2) - (0,\ 0,\ 1,\ 2) = (0,\ 0,\ 0,\ 0)` },
                { do: <>The pivots stand in columns 1 and 3. The other two columns belong to free unknowns: <M>{r`x_2`}</M> and <M>{r`x_4`}</M>.</> },
              ],
              so: <>2 free unknowns</>,
            },
            {
              title: <>The solution with 0 and 1</>,
              steps: [
                { do: <>Write the two rows that are left as equations.</>, math: r`\begin{cases}x_1 + 2x_2 + x_3 + 3x_4 = 0 & \quad(1)\\ x_3 + 2x_4 = 0 & \quad(2)\end{cases}` },
                { do: <>Put <M>{r`x_4 = 1`}</M> into (2).</>, math: r`x_3 + 2 = 0 \;\Rightarrow\; x_3 = -2` },
                { do: <>Put <M>{r`x_2 = 0`}</M>, <M>{r`x_3 = -2`}</M> and <M>{r`x_4 = 1`}</M> into (1).</>, math: r`x_1 + 0 - 2 + 3 = 0 \;\Rightarrow\; x_1 = -1` },
              ],
              so: <><M>{r`(-1, 0, -2, 1)`}</M></>,
            },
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
            { do: <>Write <M>{r`I`}</M> behind the matrix.</>, math: r`\left(\begin{array}{ccc|ccc}1&0&1&1&0&0\\0&1&1&0&1&0\\1&1&1&0&0&1\end{array}\right)` },
            { do: <>Clear the first column: row 3 minus row 1. Do it on both sides of the bar.</>, math: r`R_3 - R_1 = (0,\ 1,\ 0 \mid -1,\ 0,\ 1)` },
            { do: <>Clear the second column: row 3 minus row 2.</>, math: r`(0,\ 1,\ 0 \mid -1,\ 0,\ 1) - (0,\ 1,\ 1 \mid 0,\ 1,\ 0) = (0,\ 0,\ -1 \mid -1,\ -1,\ 1)` },
            { do: <>The last pivot is −1. Multiply that row by −1 to make it 1.</>, math: r`(0,\ 0,\ 1 \mid 1,\ 1,\ -1)` },
            { do: <>Row 1 still has a 1 in column 3. Take the new row 3 away from it.</>, math: r`(1,\ 0,\ 1 \mid 1,\ 0,\ 0) - (0,\ 0,\ 1 \mid 1,\ 1,\ -1) = (1,\ 0,\ 0 \mid 0,\ -1,\ 1)` },
            { do: <>In front of the bar, row 1 is now the first row of <M>{r`I`}</M>. So behind it stands the first row of the inverse.</> },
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
          parts={[
            {
              title: <>Making it triangular</>,
              steps: [
                { do: <>Take the first column. Three rows lie below the pivot. For each of them you divide once, to find the multiplier.</> },
                { do: <>Then you multiply it with the entries of the pivot row to the right of the pivot. That’s 3 of them. So one row costs</>, math: r`1 + 3 = 4` },
                { do: <>Three such rows:</>, math: r`3 \cdot 4 = 12` },
                { do: <>In the second column two rows are left, with 2 entries each to update. In the third column it’s one row with 1 entry.</>, math: r`2 \cdot (1 + 2) = 6, \qquad 1 \cdot (1 + 1) = 2` },
                { do: <>Add up.</>, math: r`12 + 6 + 2 = 20` },
              ],
              so: <>20</>,
            },
            {
              title: <>Back substitution</>,
              steps: [
                { do: <>The last equation has one unknown: one division. The one above it needs one multiplication first and then a division, so 2. Then 3, then 4.</>, math: r`1 + 2 + 3 + 4 = 10` },
              ],
              so: <>10</>,
            },
            {
              title: <>If n doubles</>,
              steps: [
                { do: <>For large <M>{r`n`}</M> the first count is about <M>{r`\tfrac{n^3}{3}`}</M>. Put in <M>{r`2n`}</M>.</>, math: r`\frac{(2n)^3}{3} = 8 \cdot \frac{n^3}{3}` },
              ],
              so: <>8 times as many</>,
            },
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
          prev={{ href: "/learn/math-foundations/matrix-multiplication", label: "Matrix algebra" }}
          next={{ href: "/learn/math-foundations/rank-and-systems", label: "When Ax = b has a solution" }}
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

const codeElim = `def eliminate(rows):
    "clear below and above every pivot, and return the rows and the pivot columns"
    A = [[F(value) for value in row] for row in rows]       # exact fractions
    pivot_columns = []
    top = 0                                                 # where the next pivot goes
    for column in range(len(A[0])):
        # look for a row with something in this column, and swap it up
        row = top
        while row < len(A) and A[row][column] == 0:
            row = row + 1
        if row == len(A):
            continue                                        # no pivot in this column
        A[top], A[row] = A[row], A[top]
        # make the pivot 1
        pivot = A[top][column]
        A[top] = [value / pivot for value in A[top]]
        # clear the rest of the column
        for i in range(len(A)):
            if i != top:
                times = A[i][column]
                A[i] = [x - times * y for x, y in zip(A[i], A[top])]
        pivot_columns.append(column + 1)
        top = top + 1
        if top == len(A):
            break
    return A, pivot_columns

def show(title, rows):
    print(title)
    A, pivot_columns = eliminate(rows)
    for row in A:
        print("  ", "  ".join(f"{str(value):>3}" for value in row))
    print("   pivots in columns", pivot_columns)

show("a system, right side last", [[1, 1, 1, 6], [2, 3, 1, 11], [1, -1, 2, 5]])
show("a matrix with free unknowns", [[1, 2, 1, 3], [2, 4, 3, 8], [1, 2, 2, 5]])
show("an inverse: A, then I behind it",
     [[1, 0, 1, 1, 0, 0], [0, 1, 1, 0, 1, 0], [1, 1, 1, 0, 0, 1]])`;

const outElim = `a system, right side last
     1    0    0    1
     0    1    0    2
     0    0    1    3
   pivots in columns [1, 2, 3]
a matrix with free unknowns
     1    2    0    1
     0    0    1    2
     0    0    0    0
   pivots in columns [1, 3]
an inverse: A, then I behind it
     1    0    0    0   -1    1
     0    1    0   -1    0    1
     0    0    1    1    1   -1
   pivots in columns [1, 2, 3]`;
