import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { FactorTable, NetDraw, NetTables, SideBySide } from "@/components/netDraw";
import { SumOutLab } from "@/components/labs/SumOutLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { ROAD, ROAD_ROWS, ROAD_WORDS } from "@/lib/roadNet";
import { SUMMING_PROBLEMS } from "@/content/search/summingOut";

export const metadata = {
  title: "Variable elimination — Manifold",
  description:
    "Get an exact answer from a Bayesian network without going through every combination. Tables as factors, multiplying and summing out, evidence, what you can cross out, why the order decides the work, and why trees are cheap. A lab, four worked examples and a graded problem set.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function VariableEliminationPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Core idea"]}
        title={<>Variable elimination</>}
        intro={<><M>{r`ab + ac`}</M> takes two multiplications, and <M>{r`a(b + c)`}</M> takes one. That&rsquo;s the whole trick of this page. For 30 things in a row, it turns half a billion products into about a hundred multiplications.</>}
      />

      <div className="lesson">
        <h2>Add up as early as you can</h2>
        <p>Three things in a chain. How likely is <M>C</M>?</p>
        <NetDraw net="A; B|A; C|B" rows="A . B . C" gap={56} label="A to B to C" />
        <NetTables net="A: .4; B|A: .7 .2; C|B: .5 .1" />
        <p>The direct way goes through all combinations of <M>A</M> and <M>B</M>, and multiplies three numbers each time:</p>
        <MathBlock>{r`P(c) = \sum_b \sum_a P(a)\,P(b \mid a)\,P(c \mid b).`}</MathBlock>
        <p>But <M>{r`P(c \mid b)`}</M> doesn&rsquo;t mention <M>a</M>. So it can stand outside the sum over <M>a</M>:</p>
        <MathBlock>{r`P(c) = \sum_b P(c \mid b)\,\underbrace{\sum_a P(a)\,P(b \mid a)}_{g(b)}.`}</MathBlock>
        <p>
          The inner sum is a small table about <M>B</M> alone: <M>{r`g(\text{yes}) = 0.4 \cdot 0.7 + 0.6 \cdot 0.2 = 0.4`}</M>, and <M>{r`g(\text{no}) = 0.6`}</M>. Now <M>A</M> is gone for good. The rest is <M>{r`0.4 \cdot 0.5 + 0.6 \cdot 0.1 = 0.26`}</M>.
        </p>
        <p>With three variables you hardly notice the difference. But in a chain, each further variable <em>doubles</em> the direct sum, and only adds one small step to the other.</p>

        <h2>Two things you can do with tables</h2>
        <p>
          A <strong>factor</strong> is a table with one number for each combination of some variables. The tables of a network are factors, if you write both rows, &ldquo;yes&rdquo; and &ldquo;no&rdquo;. The ones you get on the way are factors too, and their numbers don&rsquo;t have to add up to 1.
        </p>
        <p><strong>Multiply.</strong> The result is about all the variables of both. For each combination, take the matching row of each table:</p>
        <SideBySide>
          <FactorTable of="AB: 2 1 3 4" name="f" />
          <FactorTable of="B: 5 10" name="g" />
          <FactorTable of="AB: 10 10 15 40" name="h" />
        </SideBySide>
        <p>Here <M>{r`h = f \cdot g`}</M>. In the first and third row <M>B</M> is yes, so they&rsquo;re multiplied by 5. The other two by 10.</p>
        <p><strong>Sum out.</strong> Add the rows that differ only in that variable, and it&rsquo;s gone. Summing <M>B</M> out of <M>h</M> gives <M>{r`10 + 10 = 20`}</M> for <M>A</M> yes, and <M>{r`15 + 40 = 55`}</M> for <M>A</M> no.</p>

        <h2>The recipe</h2>
        <ol>
          <li><strong>Cross out</strong> everything that&rsquo;s neither asked about, nor seen, nor above one of these. It would only contribute a factor of 1.</li>
          <li><strong>Fix what&rsquo;s seen.</strong> In each table, keep only the rows that agree with it. The seen variable disappears from the table.</li>
          <li><strong>Eliminate</strong> the hidden variables, one after another: multiply all tables that mention it, and sum it out.</li>
          <li><strong>Finish.</strong> Multiply what&rsquo;s left, and divide by the total.</li>
        </ol>
        <p>Let&rsquo;s do it once. You&rsquo;re late. How likely is rain?</p>
        <NetDraw net={ROAD} rows={ROAD_ROWS} words={ROAD_WORDS} seen={["L"]} tone={(v) => (v === "R" ? "warm" : v === "L" ? "on" : v === "U" ? "dim" : undefined)} label="The network with rain as the question and late as seen. The umbrellas are crossed out" />
        <ul>
          <li>The umbrellas go. <M>L</M> is seen, so its table shrinks to <M>{r`f(J)`}</M>: 0.8 with a jam and 0.1 without.</li>
          <li>Sum out <M>W</M>. Two tables mention it, those of <M>W</M> and of <M>J</M>. The result says how likely a jam is, with rain and without: 0.66 and 0.14.</li>
          <li>Sum out <M>J</M>. With rain: <M>{r`0.66 \cdot 0.8 + 0.34 \cdot 0.1 = 0.562`}</M>. Without: <M>{r`0.14 \cdot 0.8 + 0.86 \cdot 0.1 = 0.198`}</M>.</li>
          <li>Multiply by the table of <M>R</M>: <M>{r`0.3 \cdot 0.562 = 0.1686`}</M> and <M>{r`0.7 \cdot 0.198 = 0.1386`}</M>. Divide by the sum: rain has a chance of about 0.549.</li>
        </ul>
        <p>That&rsquo;s what you&rsquo;d do by hand anyway. The recipe only makes it a habit, and it works for every network and every question.</p>

        <PredictPrompt
          accent={ORCHID}
          prompt={<>A flu wave (<M>F</M>) can make four patients ill: <M>A</M>, <M>B</M>, <M>C</M> and <M>D</M>. Each of them has had a test. You want the chance for <M>A</M>, so <M>F</M>, <M>B</M>, <M>C</M> and <M>D</M> have to be summed out. Which one first?</>}
          options={["F, because it appears in every table", "One of the patients", "It makes no difference to the work"]}
          nudge="Locked in. Try both in the lab, and look at the largest table."
        />

        <LabFrame
          accent={ORCHID}
          tryThis={<>Two letters are joined if they stand in one table. For the four patients, tap F first, and then the rest. Start again and leave F for last. Then go to &ldquo;two rows&rdquo;, and try to beat 16 rows.</>}
          insight={<>Whoever is summed out leaves a table about <em>all</em> its neighbours, so they get joined to each other. F has four neighbours. Taking it out first builds a table with 32 rows, and then everything hangs together with everything. If the patients go first, no table ever has more than 4. The answer is the same each time. Only the work differs.</>}
        >
          <SumOutLab />
        </LabFrame>

        <h2>The order decides the work</h2>
        <p>
          Draw a line between every two variables that stand together in a table. In a network, these are the arrows, plus a line between the parents of a common child. To eliminate a variable, you build a table about <strong>the variable and all its neighbours</strong>. With <M>m</M> neighbours, that&rsquo;s <M>{r`2^{m+1}`}</M> rows. If each
          variable has <M>k</M> values, it&rsquo;s <M>{r`k^{m+1}`}</M>. Afterwards the neighbours are all joined.
        </p>
        <p>
          So a good rule of thumb is: <strong>next, take the variable with the fewest neighbours</strong>. It isn&rsquo;t always the best order. Finding the best one for a large network is a hard problem of its own. And in some networks, even the best order builds a huge table somewhere.
        </p>

        <h2>Trees are cheap</h2>
        <p>
          Suppose that every variable has at most one parent. Then start at the ends. A variable without children has only one neighbour, its parent, so the table has <M>{r`k^2`}</M> rows, and what remains is a table about the parent alone. No new line appears, and the next one is an end again. So <M>n</M> variables with <M>k</M> values cost about{" "}
          <M>{r`n k^2`}</M> multiplications, instead of <M>{r`k^n`}</M> combinations. A chain is the simplest tree.
        </p>

        <Callout color={ORCHID} title="Exact, and sometimes hopeless">
          <p style={{ marginBottom: 0 }}>
            Variable elimination gives the exact chance, in every order, just like adding up all rows. It isn&rsquo;t an estimate. The price is that the tables can explode when many variables hang together. For such networks, people give up on exact answers and <Link href="/learn/search-and-reasoning/inference-by-sampling" style={link}>draw samples</Link>. Those answers are only approximate, and you
            can stop whenever they&rsquo;re good enough.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeFactors} />
        <CodeOutput>{outFactors}</CodeOutput>
        <p>
          <code>times</code> and <code>sum_out</code> are the two operations, and <code>chance</code> is the recipe. For the patients, both orders print the same chance, one with tables of 4 rows and the other starting with 32.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={ORCHID}
          verify="4, 13, 11, 27"
          title="Join two tables and take out the middle"
          technique="go through the middle variable, for each result"
          given={<>
            Multiply <M>f</M> and <M>g</M>, and sum out <M>B</M>. Find the new table about <M>A</M> and <M>C</M>, in the order yes yes, yes no, no yes, no no.
            <SideBySide>
              <FactorTable of="AB: 2 1 3 4" name="f" />
              <FactorTable of="BC: 1 5 2 3" name="g" />
            </SideBySide>
          </>}
          read={<>The two tables share <M>B</M>. The product would have 8 rows, for <M>A</M>, <M>B</M> and <M>C</M>. Only 4 are left at the end.</>}
          plan={<>For each pair of values of <M>A</M> and <M>C</M>, add two products: one for <M>B</M> yes, and one for <M>B</M> no.</>}
          steps={[
            { math: r`h(\text{yes}, \text{yes}) = 2 \cdot 1 + 1 \cdot 2 = 4`, why: <><M>A</M> is yes, so use the first two rows of <M>f</M>. <M>C</M> is yes, so use rows 1 and 3 of <M>g</M>.</> },
            { math: r`h(\text{yes}, \text{no}) = 2 \cdot 5 + 1 \cdot 3 = 13`, why: <>The same rows of <M>f</M>, and rows 2 and 4 of <M>g</M>.</> },
            { math: r`h(\text{no}, \text{yes}) = 3 \cdot 1 + 4 \cdot 2 = 11, \qquad h(\text{no}, \text{no}) = 3 \cdot 5 + 4 \cdot 3 = 27`, why: <>Now with the last two rows of <M>f</M>.</> },
          ]}
          answer={<>4, 13, 11 and 27.</>}
          check={<>Write <M>f</M> and <M>g</M> as 2 by 2 matrices: <M>{r`\begin{pmatrix}2&1\\3&4\end{pmatrix}\begin{pmatrix}1&5\\2&3\end{pmatrix} = \begin{pmatrix}4&13\\11&27\end{pmatrix}`}</M>. Taking out the middle variable <em>is</em> <Link href="/learn/math-foundations/matrix-multiplication" style={link}>matrix multiplication</Link>.</>}
          trap={<>Multiplying row by row from top to bottom. Rows only belong together if they have the same value of <M>B</M>.</>}
        />

        <Worked
          n={2}
          accent={ORCHID}
          verify="0.2739, 0.0912, 913/2129"
          title="Two things seen, and one asked"
          technique="fix, sum out, finish"
          given={<>
            You&rsquo;re late, and the umbrellas are <em>dry</em>. How likely are road works? Give the table about <M>W</M> after <M>R</M> and <M>J</M> are summed out, and then the chance.
            <NetTables net={ROAD} />
          </>}
          read={<>Seen: <M>L</M> yes, <M>U</M> no. Hidden: <M>R</M> and <M>J</M>. Nothing can be crossed out.</>}
          plan={<>First <M>R</M>, whose tables are small once <M>U</M> is fixed. Then <M>J</M>.</>}
          steps={[
            { math: r`R: \; 0.3 \cdot 0.1 = 0.03, \qquad \neg R: \; 0.7 \cdot 0.8 = 0.56`, why: <>The table of <M>R</M> times &ldquo;dry given <M>R</M>&rdquo;.</> },
            { math: r`\begin{array}{c|cc} & J & \neg J \\ \hline W & 0.03 \cdot 0.9 + 0.56 \cdot 0.5 = 0.307 & 0.283 \\ \neg W & 0.03 \cdot 0.6 + 0.56 \cdot 0.05 = 0.046 & 0.544 \end{array}`, why: <>Multiply by the table of <M>J</M>, and sum out <M>R</M>. In each row, both numbers together give <M>{r`0.03 + 0.56 = 0.59`}</M>.</> },
            { math: r`0.307 \cdot 0.8 + 0.283 \cdot 0.1 = 0.2739, \qquad 0.046 \cdot 0.8 + 0.544 \cdot 0.1 = 0.0912`, why: <>Multiply by &ldquo;late given <M>J</M>&rdquo;, and sum out <M>J</M>.</> },
            { math: r`\frac{0.2 \cdot 0.2739}{0.2 \cdot 0.2739 + 0.8 \cdot 0.0912} = \frac{0.05478}{0.12774} = \frac{913}{2129} \approx 0.429`, why: <>Multiply by the table of <M>W</M>, and divide by the total.</> },
          ]}
          answer={<>0.2739 with road works, 0.0912 without. The chance is about 43%.</>}
          check={<>If you&rsquo;re just late, it&rsquo;s 35%. Dry umbrellas speak against rain, and so the road works have to explain more.</>}
          trap={<>Dividing 0.2739 by the sum of the two numbers. The table of <M>W</M> is still missing, and without road works is four times as likely to begin with. Divide only at the very end.</>}
        />

        <Worked
          n={3}
          accent={ORCHID}
          verify="8, 16, 20"
          title="Which one first?"
          technique="count the neighbours"
          given={<>
            You want the chances of <M>D</M>. How many rows does the first table have if you begin with <M>A</M>? And if you begin with <M>B</M>? How many rows do you build in total in the order <M>A</M>, <M>B</M>, <M>C</M>?
            <NetDraw net="A; B|A; C|A; D|BC" rows=". A . / B . C / . D ." label="A points at B and C, and both point at D" />
          </>}
          read={<>Four tables, about <M>A</M>, about <M>AB</M>, about <M>AC</M>, and about <M>BCD</M>.</>}
          plan={<>For each variable, collect the tables that mention it. The new table is about all the letters in them.</>}
          steps={[
            { why: <><M>A</M> stands in <M>A</M>, <M>AB</M> and <M>AC</M>. Together that&rsquo;s <M>ABC</M>: 8 rows.</> },
            { why: <><M>B</M> stands in <M>AB</M> and <M>BCD</M>. Together that&rsquo;s <M>ABCD</M>: 16 rows.</> },
            { why: <>Order <M>A</M>, <M>B</M>, <M>C</M>: first 8 rows, and a table about <M>BC</M> is left. Then <M>B</M> with <M>BC</M> and <M>BCD</M>: 8 rows, and a table about <M>CD</M> is left. Then <M>C</M>: 4 rows.</> },
            { math: r`8 + 8 + 4 = 20`, why: <>In total.</> },
          ]}
          answer={<>8, 16 and 20.</>}
          check={<><M>A</M> has two neighbours and <M>B</M> has three: <M>A</M>, <M>D</M>, and <M>C</M>, the other parent of <M>D</M>. That fits <M>{r`2^{2+1}`}</M> and <M>{r`2^{3+1}`}</M>.</>}
          trap={<>Counting the arrows at <M>B</M> and finding two neighbours. The table of <M>D</M> joins <M>B</M> with <M>C</M> as well, although there&rsquo;s no arrow between them.</>}
        />

        <Worked
          n={4}
          accent={ORCHID}
          verify="2500, 247500, 125000"
          title="Which word comes next? A chain with fifty values"
          technique="from one end to the other"
          given={<>A simple language model is a chain of 100 variables, each with 50 values. You want the chances of the last one. How many rows does each table have if you go from left to right? How many multiplications is that in total? And how many rows would the first table have if you began in the middle?</>}
          read={<>A chain is a tree with <M>{r`k = 50`}</M>.</>}
          plan={<>For each step, one multiplication for each combination of a variable and the next one.</>}
          steps={[
            { math: r`50 \cdot 50 = 2500`, why: <>The table is about the variable that goes and the one after it.</> },
            { math: r`99 \cdot 2500 = 247{,}500`, why: <>99 variables have to go, and each of the 2,500 rows takes one multiplication: what&rsquo;s known so far, times the table of the next variable.</> },
            { math: r`50^3 = 125{,}000`, why: <>A variable in the middle has two neighbours.</> },
          ]}
          answer={<>2,500 rows, 247,500 multiplications, and 125,000 rows from the middle.</>}
          check={<>The full sum would have <M>{r`50^{99}`}</M> terms for each value of the last variable. That&rsquo;s a number with 169 digits.</>}
          trap={<>Thinking that the trick saves a few percent. It changes the kind of growth, from a power with <M>n</M> on top to a plain <M>{r`n k^2`}</M>.</>}
        />

        <Proof title="any order gives the same answer, and what it costs" color={ORCHID}>
          <p>
            Let <M>{r`f_1, \dots, f_m`}</M> be the tables after crossing out and fixing. The number we&rsquo;re after is the sum, over all hidden variables, of the product of all tables. Call it <M>S</M>. It still depends on the asked variable.
          </p>
          <p>
            <strong>One step doesn&rsquo;t change <M>S</M>.</strong> Choose a hidden variable <M>v</M>. Sort the tables: <M>{r`f_1, \dots, f_j`}</M> mention <M>v</M>, the others don&rsquo;t. A finite sum can be done in any order, so do the one over <M>v</M> first, with all other values fixed. The tables without <M>v</M> are then constants, and can
            be pulled out:
          </p>
          <MathBlock>{r`\sum_v f_1 \cdots f_m = f_{j+1} \cdots f_m \cdot \underbrace{\sum_v f_1 \cdots f_j}_{g}.`}</MathBlock>
          <p>
            So <M>S</M> is also the sum over the <em>remaining</em> hidden variables of the product of the remaining tables, now with <M>g</M> among them. The same holds after every step. When no hidden variable is left, the product of the last tables is <M>S</M>, whatever order you chose.
          </p>
          <p>
            <strong>And dividing by the total is right.</strong> Before the evidence was fixed, the product of all tables was the joint distribution. So <M>{r`S(x) = P(x, \text{seen})`}</M>, and its total over <M>x</M> is <M>{r`P(\text{seen})`}</M>. As a bonus, you learn how likely it was to see what you saw.
          </p>
          <p>
            <strong>The cost.</strong> The product <M>{r`f_1 \cdots f_j`}</M> is about <M>v</M> and everything that shares a table with it. With <M>d</M> such neighbours and <M>k</M> values each, it has <M>{r`k^{d+1}`}</M> rows, and each row takes <M>{r`j - 1`}</M> multiplications. So the largest number of neighbours at the moment of elimination decides
            everything.
          </p>
          <p>
            <strong>Trees.</strong> If everybody has at most one parent, each table is about at most two variables. An end of the tree, a variable with one neighbour, leaves a table about that neighbour alone. No line is added, and what&rsquo;s left is again a tree. A tree always has at least two ends, so one of them isn&rsquo;t the asked variable. So you
            never need more than <M>{r`k^2`}</M> rows.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Choosing before calculating. Cross out, fix, look for the variable with the fewest neighbours, and only then start. Often the whole problem shrinks to a few tables with four rows.</p>
        <Practice accent={ORCHID} problems={SUMMING_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning/independence-from-a-graph", label: "Reading independence from a graph" }}
          next={{ href: "/learn/search-and-reasoning/inference-by-sampling", label: "Inference by sampling" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: <Link href="/learn/backpropagation/the-backward-pass" style={link}>backpropagation</Link> uses the same idea. It pulls out common factors of a huge sum over paths, and keeps what it has already worked out.
        </p>
      </div>
    </article>
  );
}

const codeFactors = `from itertools import product

def table(letters, f):                           # a factor: its letters, and a number for each combination
    return letters, {w: f(*w) for w in product((1, 0), repeat=len(letters))}

def times(f, g):
    letters = f[0] + "".join(v for v in g[0] if v not in f[0])
    part = lambda w, some: tuple(w[letters.index(v)] for v in some)
    return table(letters, lambda *w: f[1][part(w, f[0])] * g[1][part(w, g[0])])

def sum_out(f, v):
    i, out = f[0].index(v), {}
    for w, p in f[1].items():
        rest = w[:i] + w[i + 1:]
        out[rest] = out.get(rest, 0) + p
    return f[0].replace(v, ""), out

def product_of(fs):
    all_in_one = fs[0]
    for f in fs[1:]:
        all_in_one = times(all_in_one, f)
    return all_in_one

def chance(factors, order):
    rows = []
    for v in order:
        joined = product_of([f for f in factors if v in f[0]])
        factors = [f for f in factors if v not in f[0]] + [sum_out(joined, v)]
        rows.append(len(joined[1]))
    last = product_of(factors)[1]
    return round(last[(1,)] / sum(last.values()), 4), rows

yes = lambda p, x: p if x else 1 - p
jam = {(1, 1): .9, (1, 0): .6, (0, 1): .5, (0, 0): .05}
road = [table("R", lambda r: yes(.3, r)), table("W", lambda w: yes(.2, w)),
        table("JRW", lambda j, r, w: yes(jam[r, w], j)),
        table("J", lambda j: .8 if j else .1)]   # you're late: only that row of L's table
for order in ["WJ", "JW"]:
    print("rain, if late:", *chance(road, order), "in the order", order)

flu = [table("F", lambda f: yes(.2, f))]
for p, positive in zip("ABCD", [1, 1, 1, 0]):    # three tests were positive, one wasn't
    flu.append(table(p + "F", lambda x, f: yes(.5 if f else .1, x)))
    flu.append(table(p, lambda x, t=positive: yes(.9 if x else .2, t)))
for order in ["BCDF", "FBCD"]:
    print("A has the flu:", *chance(flu, order), "in the order", order)`;

const outFactors = `rain, if late: 0.5488 [8, 4] in the order WJ
rain, if late: 0.5488 [8, 4] in the order JW
A has the flu: 0.6076 [4, 4, 4, 4] in the order BCDF
A has the flu: 0.6076 [32, 16, 8, 4] in the order FBCD`;
