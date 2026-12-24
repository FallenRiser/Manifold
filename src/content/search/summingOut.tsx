import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { FactorTable, NetDraw, NetTables, SideBySide } from "@/components/netDraw";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/variable-elimination. Recomputed in scripts/alg_cases/velim.py, from the tables as drawn.
const r = String.raw;

export const SUMMING_PROBLEMS: Problem[] = [
  {
    id: "ve-a1", band: 1,
    statement: <>
      Multiply the two tables, and sum out <M>B</M>. What&rsquo;s left for <M>A</M> yes, and for <M>A</M> no?
      <SideBySide>
        <FactorTable of="AB: .2 .8 .5 .5" name="f" />
        <FactorTable of="B: 3 1" name="g" />
      </SideBySide>
    </>,
    answer: r`1.4,\ \ 2`, verify: "1.4, 2",
    solution: (
      <>
        <MathBlock>{r`0.2 \cdot 3 + 0.8 \cdot 1 = 1.4, \qquad 0.5 \cdot 3 + 0.5 \cdot 1 = 2.`}</MathBlock>
        <p>The numbers don&rsquo;t add up to 1, and they don&rsquo;t have to.</p>
        <p><strong>Check:</strong> each answer is a weighted mean of 3 and 1, so it lies between them.</p>
      </>
    ),
  },
  {
    id: "ve-a2", band: 1,
    statement: <>All variables are yes or no. There are four tables, about <M>AB</M>, <M>BCD</M>, <M>DE</M> and <M>BF</M>. You sum out <M>B</M>. How many rows does the table have that you build for it? And how many are left after adding up?</>,
    answer: r`32,\ \ 16`, verify: "32, 16",
    solution: (
      <>
        <p>Three tables mention <M>B</M>. Together they&rsquo;re about <M>A</M>, <M>B</M>, <M>C</M>, <M>D</M> and <M>F</M>: <M>{r`2^5 = 32`}</M> rows. Without <M>B</M>, 16 are left.</p>
        <p><strong>Check:</strong> the table about <M>DE</M> isn&rsquo;t touched. It doesn&rsquo;t mention <M>B</M>.</p>
      </>
    ),
  },
  {
    id: "ve-a3", band: 1, many: true,
    statement: <>
      You want <M>{r`P(B \mid E)`}</M>. Which variables can be crossed out at once?
      <NetDraw net="A; B|A; C|A; D|B; E|C; F|D; G|DE" rows=". A . / B . C / D . E / F G ." label="A points at B and C, B at D, C at E, D at F and G, E at G" />
    </>,
    options: opts(<M>A</M>, <M>D</M>, <M>F</M>, <M>G</M>),
    verify: "B, C, D",
    solution: (
      <>
        <p>Keep <M>B</M> and <M>E</M>, and everything above them: <M>A</M> and <M>C</M>. The others are neither asked about nor seen, and lie only below.</p>
        <p><strong>A</strong> is above both, and connects them. Without it there&rsquo;d be no answer.</p>
        <p><strong>Check:</strong> cross them out from the bottom. <M>F</M> and <M>G</M> have no children. Once they&rsquo;re gone, neither has <M>D</M>.</p>
      </>
    ),
  },
  {
    id: "ve-a4", band: 1,
    statement: <>
      A chain from <M>A</M> over <M>B</M> to <M>C</M>. Sum out <M>A</M> first: how likely is <M>B</M>? Then sum out <M>B</M>: how likely is <M>C</M>?
      <NetTables net="A: .5; B|A: .6 .2; C|B: .9 .3" />
    </>,
    answer: r`0.4,\ \ 0.54`, verify: "0.4, 0.54",
    solution: (
      <>
        <MathBlock>{r`0.5 \cdot 0.6 + 0.5 \cdot 0.2 = 0.4, \qquad 0.4 \cdot 0.9 + 0.6 \cdot 0.3 = 0.54.`}</MathBlock>
        <p><strong>Check:</strong> <M>C</M> must lie between 0.3 and 0.9, and nearer to 0.3, because <M>B</M> is no more often than yes.</p>
      </>
    ),
  },
  {
    id: "ve-a5", band: 1, many: true,
    statement: <>Which are true about variable elimination?</>,
    options: opts(<>It gives the exact chance, up to rounding.</>, <>Two different orders can give two different chances.</>, <>The numbers in the tables on the way don&rsquo;t have to add up to 1.</>, <>Two different orders can need very different amounts of memory.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>Every step only changes the order in which a finite sum is added up. So the result is exact, and it&rsquo;s the same for all orders. What changes is the size of the tables on the way.</p>
        <p><strong>B</strong> contradicts that.</p>
        <p><strong>Check:</strong> with the four patients in the lab, the largest table had 4 rows in one order and 32 in another.</p>
      </>
    ),
  },
  {
    id: "ve-b1", band: 2,
    statement: <>
      A chain from <M>A</M> over <M>B</M> to <M>C</M>, and <M>C</M> is seen: yes. Sum out <M>B</M>. Which two numbers are left, for <M>A</M> yes and <M>A</M> no? And how likely is <M>A</M> now?
      <NetTables net="A: .3; B|A: .8 .4; C|B: .5 .25" />
    </>,
    answer: r`0.45,\ \ 0.35,\ \ \tfrac{27}{76}`, verify: "0.45, 0.35, 27/76",
    solution: (
      <>
        <p>Once <M>C</M> is fixed, its table is <M>{r`f(B)`}</M>: 0.5 and 0.25.</p>
        <MathBlock>{r`0.8 \cdot 0.5 + 0.2 \cdot 0.25 = 0.45, \qquad 0.4 \cdot 0.5 + 0.6 \cdot 0.25 = 0.35.`}</MathBlock>
        <p>Now multiply by the table of <M>A</M>: 0.135 and 0.245. So <M>{r`\tfrac{0.135}{0.38} = \tfrac{27}{76} \approx 0.355`}</M>.</p>
        <p><strong>Check:</strong> it rose a little, from 0.3. <M>C</M> is only a weak sign of <M>A</M>: 0.45 against 0.35.</p>
      </>
    ),
  },
  {
    id: "ve-b2", band: 2,
    statement: <>A hidden cause <M>F</M> has six yes/no results, and each result has its own test, which has been seen. You want the chance of the first result. How many rows does the first table have if you begin with <M>F</M>? And if you begin with the other five results and take <M>F</M> last, how many rows do you build in total?</>,
    answer: r`128,\ \ 24`, verify: "128, 24",
    solution: (
      <>
        <p>The seen tests only leave a small table about their own result. <M>F</M> stands in a table with each of the six results, so beginning with it builds a table about 7 variables: <M>{r`2^7 = 128`}</M>.</p>
        <p>Each of the five results has only <M>F</M> as a neighbour: 4 rows each. Then <M>F</M> has only the first result left: 4 more. Together <M>{r`6 \cdot 4 = 24`}</M>.</p>
        <p><strong>Check:</strong> with ten results it would be 2,048 against 40. One grows by doubling, the other by adding 4.</p>
      </>
    ),
  },
  {
    id: "ve-b3", band: 2,
    statement: <>Four variables with <em>three</em> values each. The tables are about <M>AB</M>, <M>BC</M>, <M>CD</M> and <M>DA</M>, a closed ring. You want <M>D</M> and sum out <M>A</M>, <M>B</M> and <M>C</M> in this order. How many rows does the first table have? And all three together?</>,
    answer: r`27,\ \ 63`, verify: "27, 63",
    solution: (
      <>
        <p><M>A</M> stands with <M>B</M> and <M>D</M>: <M>{r`3^3 = 27`}</M> rows, and a table about <M>BD</M> is left. Then <M>B</M> stands with <M>C</M> and <M>D</M>: 27 rows. At last <M>C</M> has only <M>D</M>: 9 rows.</p>
        <MathBlock>{r`27 + 27 + 9 = 63.`}</MathBlock>
        <p><strong>Check:</strong> no order does better on the first step, since everybody in a ring has two neighbours.</p>
      </>
    ),
  },
  {
    id: "ve-b4", band: 2, many: true,
    statement: <>
      You want <M>C</M>, and nothing is seen. Which orders never build a table with more than 4 rows?
      <NetDraw net="A; B|A; C|B; D|C; E|D" rows="A . B . C . D . E" gap={36} tone={(v) => (v === "C" ? "warm" : undefined)} label="a chain from A to E" />
    </>,
    options: opts(<><M>A</M>, <M>B</M>, <M>E</M>, <M>D</M></>, <><M>E</M>, <M>A</M>, <M>D</M>, <M>B</M></>, <><M>B</M>, <M>A</M>, <M>E</M>, <M>D</M></>, <><M>D</M>, <M>E</M>, <M>A</M>, <M>B</M></>),
    verify: "A, B",
    solution: (
      <>
        <p>Always take an end of what&rsquo;s left. In A and B, each variable has only one neighbour when its turn comes.</p>
        <p><strong>C</strong> begins with <M>B</M>, between <M>A</M> and <M>C</M>: 8 rows. <strong>D</strong> begins with <M>D</M>, between <M>C</M> and <M>E</M>: 8 rows as well.</p>
        <p><strong>Check:</strong> better still, cross out <M>D</M> and <M>E</M> before you begin. They&rsquo;re below <M>C</M>, and nobody has seen them.</p>
      </>
    ),
  },
  {
    id: "ve-b5", band: 2,
    statement: <>A chain of six yes/no variables, and you want the chance that the <em>last</em> one is yes. If you go through all combinations of the first five and multiply six numbers each time, how many multiplications is that? And if you sum out from left to right, with a full table for each of the variables 2 to 5, and only the &ldquo;yes&rdquo; row for the last?</>,
    answer: r`160,\ \ 18`, verify: "160, 18",
    solution: (
      <>
        <p>All combinations: <M>{r`2^5 = 32`}</M>, each with 5 multiplications: 160.</p>
        <p>Left to right: for variables 2, 3, 4 and 5, each of the two numbers takes two multiplications. That&rsquo;s <M>{r`4 \cdot 4 = 16`}</M>. The last step needs 2 more: 18.</p>
        <p><strong>Check:</strong> with one more variable it&rsquo;s <M>{r`64 \cdot 6 = 384`}</M> against 22.</p>
      </>
    ),
  },
  {
    id: "ve-b6", band: 2,
    statement: <>
      <M>X</M> and <M>Y</M> point at <M>Z</M>, and <M>Z</M> points at <M>T</M>, which is seen: yes. Sum out <M>Y</M>, then <M>Z</M>. Which numbers are left for <M>X</M> yes and <M>X</M> no, before you multiply by the table of <M>X</M>? And how likely is <M>X</M>?
      <NetTables net="X: .5; Y: .4; Z|XY: 1 .5 .5 0; T|Z: .8 .2" />
    </>,
    answer: r`0.62,\ \ 0.32,\ \ \tfrac{31}{47}`, verify: "0.62, 0.32, 31/47",
    solution: (
      <>
        <p>Summing out <M>Y</M> gives the chance of <M>Z</M>: <M>{r`0.4 \cdot 1 + 0.6 \cdot 0.5 = 0.7`}</M> with <M>X</M>, and <M>{r`0.4 \cdot 0.5 = 0.2`}</M> without.</p>
        <MathBlock>{r`0.7 \cdot 0.8 + 0.3 \cdot 0.2 = 0.62, \qquad 0.2 \cdot 0.8 + 0.8 \cdot 0.2 = 0.32.`}</MathBlock>
        <p>The table of <M>X</M> is one half for both, so it cancels: <M>{r`\tfrac{0.62}{0.94} = \tfrac{31}{47} \approx 0.66`}</M>.</p>
        <p><strong>Check:</strong> if <M>Z</M> itself had been seen, it would be <M>{r`\tfrac{0.7}{0.9} \approx 0.78`}</M>. <M>T</M> is a weaker sign.</p>
      </>
    ),
  },
  {
    id: "ve-b7", band: 2,
    statement: <>
      You want <M>F</M>. How many rows does the first table have if you begin with <M>A</M>? With <M>C</M>? With <M>D</M>?
      <NetDraw net="A; B; C|AB; D|C; E|CD; F|E" rows="A . B / . C . / D . E / . . F" label="A and B point at C, C at D and E, D at E, and E at F" />
    </>,
    answer: r`8,\ \ 32,\ \ 8`, verify: "8, 32, 8",
    solution: (
      <>
        <p>Count the neighbours, and don&rsquo;t forget that parents of a common child are neighbours too. <M>A</M>: <M>B</M> and <M>C</M>. <M>C</M>: <M>A</M>, <M>B</M>, <M>D</M> and <M>E</M>. <M>D</M>: <M>C</M> and <M>E</M>.</p>
        <MathBlock>{r`2^{3} = 8, \qquad 2^{5} = 32, \qquad 2^{3} = 8.`}</MathBlock>
        <p><strong>Check:</strong> from the tables: <M>C</M> stands in those of <M>C</M> (<M>ABC</M>), <M>D</M> (<M>CD</M>) and <M>E</M> (<M>CDE</M>). Together that&rsquo;s five letters.</p>
      </>
    ),
  },
  {
    id: "ve-b8", band: 2, many: true,
    statement: <>Which are true?</>,
    options: opts(<>Fixing a seen variable never makes a table larger.</>, <>If a variable is seen to be yes, its rows for &ldquo;no&rdquo; are set to 1.</>, <>Summing out a variable that has no children and hasn&rsquo;t been seen gives a table full of ones.</>, <>The total of the last table, before dividing, is the chance of what was seen.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: rows are only deleted. C: such a variable stands only in its own table, and for each combination of its parents, yes and no add up to 1. D: the last table holds the chance of each answer together with what was seen.</p>
        <p><strong>B</strong>: they&rsquo;re deleted, or set to 0. With ones, you&rsquo;d count worlds that didn&rsquo;t happen.</p>
        <p><strong>Check:</strong> C is the reason why such variables can be crossed out before you start.</p>
      </>
    ),
  },
  {
    id: "ve-c1", band: 3,
    statement: <>One cause <M>F</M> points at 20 yes/no results. You want the chance of the first result. How many rows does the largest table have, if you go about it cleverly and nothing is seen? And if the other 19 results are all seen?</>,
    hints: [<span key="1">Before you sum anything out, look at what can be crossed out or fixed.</span>, <span key="2">Which variables are left in the end, in each of the two cases?</span>],
    answer: r`4,\ \ 4`, verify: "4, 4",
    technique: "cross out, fix, and only then sum out",
    solution: (
      <>
        <p>Nothing seen: the other 19 results lie below the question and can be crossed out. <M>F</M> and the first result are left. Summing out <M>F</M> takes a table with 4 rows.</p>
        <p>The 19 seen: each of their tables shrinks to one about <M>F</M> alone. Again only <M>F</M> has to be summed out, with the first result as its only neighbour: 4 rows.</p>
        <p><strong>Check:</strong> summing out <M>F</M> <em>without</em> thinking would have built a table with <M>{r`2^{21}`}</M> rows, over two million.</p>
      </>
    ),
  },
  {
    id: "ve-c2", band: 3,
    statement: <>
      Two chains run side by side, <M>{r`P_1 \to P_2 \to \dots \to P_{10}`}</M> and <M>{r`Q_1 \to Q_2 \to \dots \to Q_{10}`}</M>, and there&rsquo;s an arrow from each <M>{r`P_i`}</M> to <M>{r`Q_i`}</M>. All variables are yes or no. You want <M>{r`Q_{10}`}</M>, and sum out <M>{r`P_1, Q_1, P_2, Q_2`}</M> and so on. How many rows does the largest table have? And how many do you build in total?
    </>,
    hints: [<span key="1">Follow the first two steps. Which letters stand in the table that&rsquo;s left?</span>, <span key="2">After <M>{r`P_1`}</M>, a table about <M>{r`P_2`}</M> and <M>{r`Q_1`}</M> is left. The pattern repeats, and only the last step is smaller.</span>],
    answer: r`8,\ \ 148`, verify: "8, 148",
    technique: "a narrow graph stays cheap, however long it is",
    solution: (
      <>
        <p><M>{r`P_1`}</M> stands with <M>{r`P_2`}</M> and <M>{r`Q_1`}</M>: 8 rows. Then <M>{r`Q_1`}</M> stands with <M>{r`P_2`}</M> and <M>{r`Q_2`}</M>: 8 rows. Then <M>{r`P_2`}</M> with <M>{r`Q_2`}</M> and <M>{r`P_3`}</M>, and so on. There are always two neighbours.</p>
        <p>The last to go is <M>{r`P_{10}`}</M>, with <M>{r`Q_{10}`}</M> as its only neighbour: 4 rows. In total <M>{r`18 \cdot 8 + 4 = 148`}</M>.</p>
        <p><strong>Check:</strong> the direct sum has <M>{r`2^{19}`}</M> terms, more than half a million. The width of the graph decides the cost, not its length.</p>
      </>
    ),
  },
  {
    id: "ve-c3", band: 3,
    statement: <>A machine works or doesn&rsquo;t, day after day. If it works, it works the next day with a chance of 0.9. If it doesn&rsquo;t, it&rsquo;s repaired by the next day with a chance of 0.3. On day 1, it works with a chance of 0.25. How likely is it to work on day 5? And after a very long time?</>,
    hints: [<span key="1">Each step takes the chance <M>p</M> to <M>{r`0.9p + 0.3(1 - p)`}</M>. Which <M>p</M> doesn&rsquo;t change?</span>, <span key="2">Follow the <em>distance</em> from that value. It&rsquo;s multiplied by the same number each day.</span>],
    answer: r`0.6852,\ \ 0.75`, verify: "0.6852, 0.75",
    technique: "one step is a matrix, so follow the distance to its fixed point",
    solution: (
      <>
        <p>A step is <M>{r`p \mapsto 0.3 + 0.6p`}</M>. It leaves <M>{r`p = 0.75`}</M> alone. The distance from there shrinks by 0.6 each day. At the start it&rsquo;s −0.5, and four steps later</p>
        <MathBlock>{r`0.75 - 0.5 \cdot 0.6^4 = 0.75 - 0.0648 = 0.6852.`}</MathBlock>
        <p><strong>Check:</strong> step by step: 0.25, 0.45, 0.57, 0.642, 0.6852. The 0.6 is the second eigenvalue of the matrix with the rows 0.9, 0.1 and 0.3, 0.7. The first one is 1.</p>
      </>
    ),
  },
  {
    id: "ve-c4", band: 3,
    statement: <>Ten yes/no causes all point at one yes/no result. How many numbers does the table of the result have, if you write down the rows for yes <em>and</em> for no? Now the result is seen, and you want the first cause. How many rows does the first table have that you build, whichever cause you sum out?</>,
    hints: [<span key="1">How many letters does the table of the result have?</span>, <span key="2">After fixing the result, one table still contains all ten causes. Can any order avoid it?</span>],
    answer: r`2048,\ \ 1024`, verify: "2048, 1024",
    technique: "a table is never smaller than one family",
    solution: (
      <>
        <p>The table is about 11 variables: <M>{r`2^{11} = 2048`}</M>. With the result fixed, half of it is left, about all ten causes: 1,024 rows. Whichever cause goes first, it stands in this table.</p>
        <p><strong>Check:</strong> no order helps, because all ten hang together from the start. If the result is something simple, such as &ldquo;at least one of them&rdquo;, use that: one minus the chance of none is a single product.</p>
      </>
    ),
  },
];
