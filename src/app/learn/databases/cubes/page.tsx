import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { CuboidLatticeLab } from "@/components/labs/CuboidLatticeLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { CUBE_PROBLEMS } from "@/content/databases/cubes";

export const metadata = {
  title: "Cubes and concept hierarchies — Manifold",
  description:
    "A data cube is every GROUP BY you might want, worked out in advance. Roll-up, drill-down, slice, dice and pivot, hierarchies by schema and by value, how to count cuboids and cells, CUBE, ROLLUP and GROUPING SETS, and which totals are worth storing. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const MOVES: [string, string, string][] = [
  ["roll-up", "add up to a coarser level: cities to regions. Or leave a dimension out altogether", "a shorter GROUP BY"],
  ["drill-down", "the way back: regions to cities. It needs the finer data", "a longer GROUP BY"],
  ["slice", "fix one value of one dimension: only Goa. That dimension is gone", "WHERE city = 'Goa'"],
  ["dice", "keep a few values in several dimensions. A smaller cube is left", "WHERE … AND …"],
  ["pivot", "turn the table: rows become columns. No number changes", "only the layout"],
];

export default function CubesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Core idea"]}
        title={<>Cubes and concept hierarchies</>}
        intro={<>Sales by month and city, please. Now by quarter. Now only Goa. Now by product. Every click is a new GROUP BY over a billion rows, unless somebody has worked it out last night.</>}
      />

      <div className="lesson">
        <h2>A cube is every total you might ask for</h2>
        <p>
          Take a <Link href="/learn/databases/warehouse-schemas" style={link}>fact table</Link> with three dimensions: product, city and month. For each combination there&rsquo;s a number, the revenue. Picture the combinations as the small cells of a box, with one
          dimension along each edge. That&rsquo;s a <strong>data cube</strong>. With four or more dimensions you can&rsquo;t picture it any more, and nothing else changes.
        </p>
        <p>You move around in it with five steps:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 560 }}>
            <thead><tr>{["step", "what it does", "in SQL"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{MOVES.map((row) => <tr key={row[0]}><td style={{ ...cell, fontWeight: 650, whiteSpace: "nowrap" }}>{row[0]}</td><td style={cell}>{row[1]}</td><td style={cell}>{row[2]}</td></tr>)}</tbody>
          </table>
        </div>
        <p>Two of them add things up or take them apart, two cut something out, and one only changes the view. To tell them apart, ask whether the numbers became coarser, fewer or neither.</p>

        <h2>Hierarchies say what adds up to what</h2>
        <p>
          A <strong>concept hierarchy</strong> orders the levels of one dimension from fine to coarse: shop, city, region, country. Each value belongs to exactly one value of the level above. In other words, the lower level{" "}
          <Link href="/learn/databases/functional-dependencies" style={link}>determines</Link> the upper one. There are two ways to get one:
        </p>
        <ul>
          <li><strong>By schema:</strong> the levels are columns of the dimension table, such as <code>day</code>, <code>month</code>, <code>year</code>.</li>
          <li><strong>By value:</strong> you group the values of one column. Prices up to 10 are &ldquo;cheap&rdquo;, from 10 to 50 &ldquo;medium&rdquo;. The bins of <Link href="/learn/databases/bins-samples-and-codes" style={link}>the page before last</Link> do exactly this.</li>
        </ul>
        <p>
          Not every hierarchy is a ladder. Days add up to weeks, and days add up to months, but a week can lie in two months. So weeks and months stand side by side, both above the day. And if you guess the order from the
          number of different values, fewer meaning higher, check it. There are only 7 days of the week, and they don&rsquo;t belong above the 12 months.
        </p>

        <h2>Count the cuboids</h2>
        <p>
          One choice of what to group by gives one <strong>cuboid</strong>. The finest, with all dimensions, is the <em>base</em>. The coarsest groups by nothing at all: the grand total, called the <em>apex</em>. In between lies everything
          else.
        </p>
        <ul>
          <li><strong>Without hierarchies</strong>, each dimension is in or out. With <M>n</M> dimensions that&rsquo;s <M>{r`2^n`}</M> cuboids.</li>
          <li>
            <strong>With hierarchies</strong>, a dimension with <M>L</M> levels has <M>{r`L + 1`}</M> choices: one of its levels, or out. Multiply:
            <MathBlock>{r`(L_1 + 1)(L_2 + 1)\cdots(L_n + 1).`}</MathBlock>
          </li>
          <li>
            <strong>Rows of a full cube.</strong> If the dimensions have <M>{r`d_1, \dots, d_n`}</M> values and every combination occurs, all cuboids together have <M>{r`(d_1 + 1)(d_2 + 1)\cdots(d_n + 1)`}</M> rows. In each row, a dimension shows one of its
            values, or &ldquo;all&rdquo;.
          </li>
        </ul>
        <p>These are two different counts with the same shape. One counts ways to group, the other counts rows. Read carefully which one is asked for.</p>

        <PredictPrompt
          accent={SKY}
          prompt={<>Three dimensions: 20 products, 10 shops and 30 days. All 6,000 combinations occur, and only those totals are stored. You may store <strong>one</strong> more set of totals. Which one saves the most reading?</>}
          options={["the grand total, everybody asks for it", "by day, 30 rows", "by product and shop, 200 rows", "by product and day, 600 rows"]}
          nudge="Locked in. Tap the boxes in the lab, and compare the first line of the readout."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Tap a box to store its totals, and tap it again to drop them. Which single box brings the reads down most? Now you may store two. Which second one is best? Was it also the second best on its own?</>}
          insight={<>One set of totals helps every box above it. The totals by product and shop answer four of the eight questions, and with 200 rows they&rsquo;re the smallest set that does: 24,800 reads instead of 48,000. The grand total alone
            saves almost nothing, because it answers only itself. With shop and day as the second, it&rsquo;s 13,400.</>}
        >
          <CuboidLatticeLab />
        </LabFrame>

        <h2>What to work out in advance</h2>
        <p>
          In the picture, every box can be answered from any box below it that&rsquo;s connected to it. So you never need all of them. Storing nothing makes each question slow. Storing everything takes room, and after each load all of it must be brought up to date. The way
          between is to store a few:
        </p>
        <ol>
          <li>The base stays, because nothing else can replace it.</li>
          <li>For each other cuboid, work out how many reads it would save, over <em>all</em> questions it can help with.</li>
          <li>Take the best one. Then work out the savings again, because they&rsquo;ve changed, and repeat.</li>
        </ol>
        <p>
          Cuboids that are nearly as large as the base save nothing, and cuboids with only a few rows can quickly be made from a neighbour. The good ones are small <em>and</em> low in the picture. If some questions come more often, count them more often.
        </p>
        <p>
          It only works for measures that can be built from parts. For an average, store sum and count. A <em>median</em> by month can&rsquo;t be made from medians by day.
        </p>

        <h2>One query for many groupings</h2>
        <p>SQL has three short forms. All of them give one table with the rows of several groupings below each other:</p>
        <ul>
          <li><code>GROUP BY CUBE(a, b, c)</code>: every subset, 8 groupings.</li>
          <li><code>GROUP BY ROLLUP(a, b, c)</code>: drop columns from the right. (a, b, c), (a, b), (a), (). That&rsquo;s <M>{r`n + 1`}</M> groupings. The order matters, so write the coarsest first: <code>ROLLUP(year, month, day)</code>.</li>
          <li><code>GROUP BY GROUPING SETS ((a, b), (c), ())</code>: exactly the ones you list.</li>
        </ul>
        <p>
          In a row that adds up over <code>b</code>, the column <code>b</code> holds NULL. It means &ldquo;all&rdquo;. If the data has real NULLs too, the function <code>GROUPING(b)</code> tells you which is which: it&rsquo;s 1 where the NULL stands for &ldquo;all&rdquo;.
        </p>

        <Callout color={SKY} title="ROLLUP and roll-up aren't the same thing">
          <p style={{ marginBottom: 0 }}>
            A <em>roll-up</em> is one step in the cube, from one grouping to a coarser one. <code>ROLLUP</code> is a query that gives you a whole staircase of groupings at once, down to the grand total. So &ldquo;roll up from cities to regions&rdquo; is one plain{" "}
            <code>GROUP BY region</code>.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeCube} />
        <CodeOutput>{outCube}</CodeOutput>
        <p>
          The first table is full, and its cube has <code>5 × 4 × 3 = 60</code> rows. The second has just as many rows as the first, but spread thinly over large dimensions. Hardly anything gets merged, and the cube comes out much larger. The last lines pick the
          totals to store, one after the other.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="240, 390, 266"
          title="Three ways to group a full table"
          technique="one more choice for each dimension, or a staircase"
          given={<>A table has 5 products, 4 cities and 12 months, and all combinations occur. How many rows does each of these give: <code>GROUP BY product, city, month</code>, <code>GROUP BY CUBE(product, city, month)</code>,{" "}
            <code>GROUP BY ROLLUP(product, city, month)</code>?</>}
          read={<>Three counts of rows.</>}
          plan={<>For the cube, use the short formula. For the staircase, add up its four steps.</>}
          steps={[
            { math: r`5 \cdot 4 \cdot 12 = 240`, why: <>One row for each combination.</> },
            { math: r`6 \cdot 5 \cdot 13 = 390`, why: <>Each dimension gets &ldquo;all&rdquo; as an extra value.</> },
            { math: r`240 + 5 \cdot 4 + 5 + 1 = 266`, why: <>Drop the month, then the city, then the product.</> },
          ]}
          answer={<>240, 390 and 266.</>}
          check={<>The cube has four more groupings than the staircase: by month 12, by city 4, by city and month 48, by product and month 60. And <M>{r`266 + 12 + 4 + 48 + 60 = 390`}</M>.</>}
          trap={<>Answering 8 and 4. Those are the numbers of groupings, not of rows.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="60, 24"
          title="Cuboids with hierarchies"
          technique="levels plus one, then multiply"
          given={<>Time has the levels day, month, quarter and year. The place has shop, city and region. The product has item and category. How many cuboids are there? And how many can be worked out from the totals by month, city and category?</>}
          read={<>All combinations of levels, and then only the ones that are coarser or equal in every dimension.</>}
          plan={<>Count the choices in each dimension, with &ldquo;left out&rdquo; as one of them.</>}
          steps={[
            { math: r`(4 + 1)(3 + 1)(2 + 1) = 60`, why: <>All cuboids.</> },
            { why: <>From the month you can reach month, quarter, year and nothing: 4. The day is lost.</> },
            { why: <>From the city: city, region and nothing: 3. From the category: category and nothing: 2.</> },
            { math: r`4 \cdot 3 \cdot 2 = 24`, why: <>Every combination of those works, because you can add up in each dimension separately.</> },
          ]}
          answer={<>60 cuboids, and 24 of them can be made from this one, counting itself.</>}
          check={<>From the base (day, shop, item) the same count gives <M>{r`5 \cdot 4 \cdot 3`}</M>, all 60. That&rsquo;s why it must be stored.</>}
          trap={<>Forgetting &ldquo;left out&rdquo;, and answering <M>{r`4 \cdot 3 \cdot 2 = 24`}</M> for the first question. It&rsquo;s a coincidence that the same product shows up in the second.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="60, 20, 6"
          title="Slice, roll up, dice"
          technique="follow the size of each dimension"
          given={<>A full cube has 10 items, 6 cities (in 2 regions) and 12 months. First you slice with month = May. Then you roll up from cities to regions. Then you dice, keeping 3 items and both regions. How many cells do you see after each step?</>}
          read={<>Three sizes, one after the other.</>}
          plan={<>Write down how many values each dimension has, and change only the one that the step touches.</>}
          steps={[
            { math: r`10 \times 6 \times 12 \;\to\; 10 \times 6 = 60`, why: <>The slice fixes the month, so that dimension is gone.</> },
            { math: r`10 \times 6 \;\to\; 10 \times 2 = 20`, why: <>Three cities on average go into one region. The numbers are added.</> },
            { math: r`10 \times 2 \;\to\; 3 \times 2 = 6`, why: <>The dice throws cells away and changes none of the rest.</> },
          ]}
          answer={<>60, 20 and 6.</>}
          check={<>If you dice first and roll up last, you get the same 6 cells with the same numbers. Cutting out items has nothing to do with adding up cities.</>}
          trap={<>Taking the slice for a sum over all months. That would be a roll-up. It also leaves 60 cells, but with other numbers in them.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="3600, 1600, 2800"
          title="Which totals to store"
          technique="savings per question, times the questions it helps"
          given={<>The groupings of A, B and C have these sizes: ABC 1,000, AB 800, AC 100, BC 200, A 50, B 40, C 10, nothing 1. Only ABC is stored, so each of the eight questions reads 1,000 rows. You store one more. How much does the best choice save? Then a second one. How much does that
            save? How many rows do all eight questions read in the end?</>}
          read={<>The routine of this page, by hand.</>}
          plan={<>For each candidate: (1,000 minus its size) times the number of questions it can answer. After the first choice, compare with the new costs.</>}
          steps={[
            { math: r`AC: 4 \cdot 900 = 3600, \quad BC: 4 \cdot 800 = 3200, \quad AB: 4 \cdot 200 = 800`, why: <>Each pair answers itself, its two single dimensions, and the grand total.</> },
            { math: r`A: 2 \cdot 950 = 1900, \quad B: 1920, \quad C: 1980`, why: <>The small ones save more on each question, but help with two only. So AC is best.</> },
            { math: r`BC: 2 \cdot 800 = 1600, \quad AB: 2 \cdot 200 = 400`, why: <>AC now answers C and the grand total in 100 reads. BC still helps with BC and B only.</> },
            { math: r`B: 960, \quad A: 50 + 50, \quad C: 90 + 90`, why: <>B saves 960 on itself, and 60 more on the grand total. None of them gets near 1,600.</> },
          ]}
          answer={<>AC saves 3,600, then BC saves 1,600. All eight questions together read <M>{r`8000 - 3600 - 1600 = 2800`}</M> rows.</>}
          check={<>One by one: ABC and AB read 1,000 each. AC, A, C and nothing read 100 each. BC and B read 200 each. <M>{r`2000 + 400 + 400 = 2800`}</M>.</>}
          trap={<>Choosing the second one by its savings from the first round. BC was worth 3,200 then. Half of that is gone, because AC already does the work.</>}
        />

        <Proof title="how large the whole cube can get" color={SKY}>
          <p>Let the table have <M>m</M> rows, all with different combinations, and <M>n</M> dimensions with <M>{r`d_1, \dots, d_n`}</M> values. How many rows do all <M>{r`2^n`}</M> groupings have together?</p>
          <p>
            <strong>First limit.</strong> Write &ldquo;all&rdquo; in place of NULL. Then every result row is a list of <M>n</M> entries, and entry <M>i</M> is one of <M>{r`d_i`}</M> values or &ldquo;all&rdquo;. No list comes twice, because the entries say which grouping it belongs
            to, and which group. So there are at most
          </p>
          <MathBlock>{r`(d_1 + 1)(d_2 + 1)\cdots(d_n + 1)`}</MathBlock>
          <p>
            rows. If the table is full, every such list does occur: put any values in the places that say &ldquo;all&rdquo;, and you&rsquo;ve found a row that belongs to its group. Then it&rsquo;s exactly this number.
          </p>
          <p>
            <strong>Second limit.</strong> Look at it from one row of the table. In each of the <M>{r`2^n`}</M> groupings it falls into exactly one group. So <M>m</M> rows can fill at most <M>{r`m \cdot 2^n`}</M> groups in all. That&rsquo;s far too many as a rule, because rows share groups. In the
            grouping by nothing, they all do. Without that one it&rsquo;s <M>{r`m(2^n - 1) + 1`}</M>, and this is reached when no two rows share any value.
          </p>
          <p>
            <strong>Together:</strong> the cube is never larger than the smaller of the two numbers. For a full table with large dimensions, the first is only a little more than <M>m</M>. For a thin one, the second can be close, and the cube is about <M>{r`2^n`}</M> times the
            table. With 10 dimensions, that&rsquo;s a thousand times. So the danger isn&rsquo;t the number of values. It&rsquo;s the number of dimensions, with few rows to fill them.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Looking at one row, or one grouping, instead of the whole cube. In how many groupings does this row stay alone? How many groupings of each size does this query give? The answer for one, times how many there are, is usually all you need.</p>
        <Practice accent={SKY} problems={CUBE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/warehouse-schemas", label: "Warehouse schemas and measures" }}
          next={{ href: "/learn/databases/mixed-databases", label: "Mixed set: databases" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: totals by group are often the best columns a model can get, such as the average order of a customer over the last month. How to build them without looking into the future is in{" "}
          <Link href="/learn/data-workflow/feature-engineering" style={link}>feature engineering</Link>.
        </p>
      </div>
    </article>
  );
}

const codeCube = `from itertools import combinations, product

def cube(rows, n):
    "all 2^n groupings of (values, number) rows; '*' stands for 'all'"
    out = {}
    for k in range(n + 1):
        for keep in combinations(range(n), k):
            for values, number in rows:
                key = tuple(v if i in keep else "*" for i, v in enumerate(values))
                out[key] = out.get(key, 0) + number
    return out

full = [(key, 1) for key in product("ABCD", "xyz", "12")]            # 4 * 3 * 2 = 24 rows
thin = [((i % 23, i * 5 % 19, i * 7 % 17), 1) for i in range(24)]    # 24 rows, large dimensions
for name, rows in (("full", full), ("thin", thin)):
    c = cube(rows, 3)
    print(f"{name}: {len(rows)} rows, cube {len(c)} rows, grand total {c['*', '*', '*']}")

size = {"PSD": 6000, "PS": 200, "PD": 600, "SD": 300, "P": 20, "S": 10, "D": 30, "": 1}
stored = ["PSD"]
reads = lambda stored: sum(min(size[s] for s in stored if set(g) <= set(s)) for g in size)
print("only the base:", reads(stored))
for _ in range(3):
    best = min((g for g in size if g not in stored), key=lambda g: reads(stored + [g]))
    stored.append(best)
    print("also store", best, "->", reads(stored))`;

const outCube = `full: 24 rows, cube 60 rows, grand total 24
thin: 24 rows, cube 156 rows, grand total 24
only the base: 48000
also store PS -> 24800
also store SD -> 13400
also store PD -> 8000`;
