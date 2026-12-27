import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { M } from "@/components/Math";
import { Practice } from "@/components/Practice";
import { RowTable, Alg } from "@/components/dbDraw";
import { Kitchen } from "@/components/kitchen";
import { JoinKindsLab } from "@/components/labs/JoinKindsLab";
import { KITCHEN_ROWS_SETUP } from "@/lib/runtimeSetup";
import { ALGEBRA_PROBLEMS } from "@/content/databases/algebra";

const r = String.raw;
export const metadata = {
  title: "Relational algebra: select, project, join — Manifold",
  description:
    "Five small operations that every SQL query is made of. Choose rows, choose columns, rename, pair up tables, and keep the pairs that fit. Natural, theta and outer joins, how many rows to expect, and which expressions are the same. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function AlgebraPage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Core idea"]}
        title={<>Relational algebra: select, project, join</>}
        intro={<>Who in Pune makes a dish that earned five stars? The answer is spread over three tables. You can get it with five small tools, and each takes in tables and hands back a
          table.</>}
      />

      <div className="lesson">
        <h2>Tables in, table out</h2>
        <p>These three tables will stay with you until the end of the SQL pages. A cook makes dishes, and each pair of cook and dish has a rating.</p>
        <Kitchen />
        <p>
          In relational algebra a table is a <strong>set</strong> of rows: no order, and no row twice. Each operation gives a new table. So you can feed its result into the next one, and build a
          query like a pipeline. You read it from the inside out.
        </p>

        <h2>Choose rows, choose columns</h2>
        <ul>
          <li>
            <strong>Select</strong>, <Alg>{"σ[condition](R)"}</Alg>, keeps the <em>rows</em> that pass a test. <Alg>{"σ[town = 'Pune'](Cook)"}</Alg> has two rows.
          </li>
          <li>
            <strong>Project</strong>, <Alg>{"π[columns](R)"}</Alg>, keeps the <em>columns</em> you name. <Alg>{"π[title, price](Dish)"}</Alg> drops the code.
          </li>
          <li>
            <strong>Rename</strong>, <Alg>{"ρ[X](R)"}</Alg>, gives a table another name. You need it when a table meets itself.
          </li>
        </ul>

        <PredictPrompt
          accent={SKY}
          prompt={<>There are four cooks. How many rows does <Alg>{"π[town](Cook)"}</Alg> have?</>}
          options={["4", "3", "2", "1"]}
          nudge="Locked in. Write the four towns down, and remember that the result is a set."
        />

        <p>
          Three: Pune, Goa, Delhi. A projection can leave equal rows behind, and a set keeps only one of them. In SQL that&rsquo;s different, as you&rsquo;ll see. There you have to ask for it.
        </p>

        <h2>Every pair, and the pairs that fit</h2>
        <p>
          The <strong>cross product</strong> <Alg>{"R × S"}</Alg> puts every row of one table next to every row of the other. Most of these pairs are nonsense: Ana beside a dish that Ben made. So you
          keep only the ones that fit, and that&rsquo;s a <strong>join</strong>:
        </p>
        <Alg block>{"R ⋈[condition] S  =  σ[condition](R × S)"}</Alg>
        <p>
          With any condition it&rsquo;s called a <strong>theta join</strong>. If the condition only uses =, it&rsquo;s an <em>equijoin</em>. The <strong>natural join</strong>{" "}
          <Alg>{"R ⋈ S"}</Alg> has no condition written at all. It compares <em>every column that both tables have</em>, and keeps one copy of each.
        </p>

        <LabFrame
          accent={SKY}
          tryThis={<>Before you switch to the next kind of join, say how many rows it will have. Dia makes nothing, and nobody knows who cook 5 is. In which results do they appear?</>}
          insight={<>All the joins contain the same three rows that fit. The outer joins add the rows that found nobody, padded with NULL. So the counts are 3, then 3 plus one side, then 3 plus
            both.</>}
        >
          <JoinKindsLab />
        </LabFrame>

        <h2>When nobody fits: outer joins</h2>
        <p>
          An ordinary join silently drops every row without a partner. If that&rsquo;s not what you want, use an outer join. <Alg>{"R ⟕ S"}</Alg> keeps all of the left table,{" "}
          <Alg>{"R ⟖ S"}</Alg> all of the right one, and <Alg>{"R ⟗ S"}</Alg> both. The missing half is filled with NULL.
        </p>
        <p>
          Join columns that are NULL never fit anything, not even another NULL. You can&rsquo;t say that two unknown values are equal.
        </p>

        <Callout color={SKY} title={<>A natural join uses every shared name</>}>
          <p style={{ marginBottom: 0 }}>
            Say Cook and Dish both had a column <code>name</code>. Then <Alg>{"Cook ⋈ Makes ⋈ Dish"}</Alg> would also ask that the cook is called like the dish, and you&rsquo;d get nothing. And
            if two tables share <em>no</em> name, there&rsquo;s nothing to compare, and you get every pair. So look at the columns of both tables first.
          </p>
        </Callout>

        <h2>How many rows?</h2>
        <p>Let <code>R</code> have <code>n</code> rows and <code>S</code> have <code>m</code>.</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 460 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}>result</th><th style={cell}>fewest rows</th><th style={cell}>most rows</th></tr></thead>
            <tbody>
              {[["select from R", "0", "n"], ["project R (not empty)", "1", "n"], ["R × S", "n · m", "n · m"], ["R ⋈ S, in general", "0", "n · m"], ["R ⋈ S, and the shared column is a key of S", "0", "n"], ["the same, and it's a foreign key of R that's never NULL", "n", "n"], ["R ⟕ S", "n", "n · m"]].map((row) => (
                <tr key={row[0]} style={{ borderBottom: "1px solid var(--border)" }}>{row.map((c, i) => <td key={i} style={{ ...cell, fontWeight: i ? 650 : 400 }}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The last lines matter most. If each row of <code>R</code> can find at most one partner, the join can&rsquo;t have more rows than <code>R</code>. If every row must find exactly one, it has
          exactly as many.
        </p>

        <h2>Different expressions, same result</h2>
        <p>The first is what you&rsquo;d write down, and the second is what a database runs:</p>
        <Alg block>{"σ[price > 6](Makes ⋈ Dish)  =  Makes ⋈ σ[price > 6](Dish)"}</Alg>
        <p>Throwing rows away <em>before</em> the join leaves fewer pairs to compare. These rules always hold:</p>
        <ul>
          <li>Selections can be split, merged and swapped: <Alg>{"σ[p and q](R) = σ[p](σ[q](R)) = σ[q](σ[p](R))"}</Alg></li>
          <li>A selection may move into a join, to the table that has its columns.</li>
          <li>Of several projections in a row, only the last one counts: <Alg>{"π[a](π[a, b](R)) = π[a](R)"}</Alg></li>
          <li>Joins may be swapped and regrouped, <Alg>{"R ⋈ S = S ⋈ R"}</Alg>, apart from the order of the columns.</li>
        </ul>
        <p>
          Two things don&rsquo;t work. You can&rsquo;t project a column away and select by it afterwards. And you can&rsquo;t move a condition on the right table into a left join. There it would turn
          rows that fit into rows with NULL, and not remove them.
        </p>

        <h2>A table that meets itself</h2>
        <p>
          Which cooks live in the same town? You need two rows of the <em>same</em> table side by side. So take it twice under two names:
        </p>
        <Alg block>{"ρ[A](Cook) ⋈[A.town = B.town and A.cook < B.cook] ρ[B](Cook)"}</Alg>
        <p>
          Without the second condition, each cook would also pair up with themselves, and each real pair would appear twice.
        </p>
        <p>
          The same operations in Python. A table is a set of rows here, and each row is a tuple. For the kitchen, <code>Cook</code> has the rows (cook, name, town), and <code>Makes</code> has (cook, dish, stars).
        </p>
        <CodeBlock setup={KITCHEN_ROWS_SETUP} fromScratch={codeAlg} />
        <CodeOutput>{outAlg}</CodeOutput>
        <p>
          Every operation is one loop over a table: a selection keeps some rows, a projection keeps some columns, and a join is a loop inside a loop. A real database does the same and only hides how.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="4, 3"
          title="Read it from the inside"
          technique="innermost bracket first, and watch for duplicates"
          given={<>How many rows does <Alg>{"σ[stars > 3](Cook ⋈ Makes)"}</Alg> have? And <Alg>{"π[name](σ[stars > 3](Cook ⋈ Makes))"}</Alg>?</>}
          read={<>&ldquo;Cooks with more than 3 stars for something&rdquo;, first with all the details, and then only the names.</>}
          plan={<>Join, then select, then project.</>}
          parts={[
            {
              title: <>The rows of the selection</>,
              steps: [
                { do: <>Work from the inside out. The innermost part is the join <Alg>{"Cook ⋈ Makes"}</Alg>. Each row of Makes finds exactly one cook.</>, why: <><RowTable cols="cook name dish stars" rows="1 Ana s 5 | 1 Ana p 3 | 1 Ana c 4 | 2 Ben s 4 | 2 Ben c 2 | 3 Cem p 5" />6 rows. Dia makes nothing, so she isn’t in it.</> },
                { do: <>Keep the rows with more than 3 stars.</>, why: <><RowTable cols="cook name dish stars" rows="1 Ana s 5 | 1 Ana c 4 | 2 Ben s 4 | 3 Cem p 5" /></> },
              ],
              so: <>4 rows</>,
            },
            {
              title: <>Only the names</>,
              steps: [
                { do: <>The projection keeps one column: Ana, Ana, Ben, Cem.</> },
                { do: <>The result is a set, so the second Ana disappears.</> },
              ],
              so: <>3 rows: Ana, Ben and Cem</>,
            },
          ]}
          answer={<>4 and 3.</>}
          check={<>You could select first: <Alg>{"Cook ⋈ σ[stars > 3](Makes)"}</Alg> has the same 4 rows.</>}
          trap={<>Counting Ana twice at the end.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="2000, 85, 100"
          title="Sizes without any data"
          technique="how many partners can one row find?"
          given={<>R has 100 rows and S has 20. R has a foreign key to S, and it&rsquo;s NULL in 15 rows. How many rows do the cross product, the join along the foreign key, and the left join (R on the
            left) have?</>}
          read={<>The foreign key points at the key of S.</>}
          plan={<>For each row of R, count its partners: one, or none.</>}
          parts={[
            {
              title: <>The cross product</>,
              steps: [
                { do: <>Each of the 100 rows of R is put beside each of the 20 rows of S.</>, math: r`100 \cdot 20 = 2000` },
              ],
              so: <>2000</>,
            },
            {
              title: <>The join</>,
              steps: [
                { do: <>Take one row of R. Its foreign key names one row of S, since it points at the key. So it finds exactly one partner.</> },
                { do: <>In 15 rows the foreign key is NULL. These find no partner, and they drop out.</>, math: r`100 - 15 = 85` },
              ],
              so: <>85</>,
            },
            {
              title: <>The left join</>,
              steps: [
                { do: <>It starts with the same 85 rows. But the left table loses nobody: the 15 rows without a partner come back, with NULL on the right.</>, math: r`85 + 15 = 100` },
              ],
              so: <>100</>,
            },
          ]}
          answer={<>2000, 85 and 100.</>}
          check={<>The number 20 plays no part in the joins. Some rows of S may be used many times, and others never.</>}
          trap={<>Thinking that a NULL finds a NULL. It never fits anything.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="0, 50, 10"
          title="The fewest and the most"
          technique="build the extreme cases"
          given={<><code>R(A, B)</code> has 10 rows and <code>S(B, C)</code> has 5. What are the fewest and the most rows that <Alg>{"R ⋈ S"}</Alg> can have? What&rsquo;s the most if{" "}
            <code>B</code> is a key of S?</>}
          read={<>They share only the column B.</>}
          plan={<>Make no B fit, and then all of them.</>}
          parts={[
            {
              title: <>The fewest</>,
              steps: [
                { do: <>Two rows fit if they have the same B. Suppose that no value of B appears in both tables. Then nothing fits.</> },
              ],
              so: <>0 rows</>,
            },
            {
              title: <>The most</>,
              steps: [
                { do: <>Now suppose that all 15 rows have the same B. Then each of the 10 rows of R fits each of the 5 rows of S.</>, math: r`10 \cdot 5 = 50` },
              ],
              so: <>50 rows</>,
            },
            {
              title: <>The most, if B is a key of S</>,
              steps: [
                { do: <>Now every B appears at most once in S. So a row of R finds one partner at most.</>, math: r`10 \cdot 1 = 10` },
              ],
              so: <>10 rows</>,
            },
          ]}
          answer={<>0, 50 and 10.</>}
          check={<>With the same B everywhere, the 10 rows of R must differ in A, and the 5 rows of S in C. That&rsquo;s allowed.</>}
          trap={<>Answering 10 for the second. That needs the key.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="6, 2, 1"
          title="Same town"
          technique="rename, and pick each pair once"
          given={<>How many rows does <Alg>{"ρ[A](Cook) ⋈[A.town = B.town] ρ[B](Cook)"}</Alg> have? How many if you add <code>A.cook ≠ B.cook</code>? And with{" "}
            <code>A.cook &lt; B.cook</code> instead?</>}
          read={<>A join of the cooks with themselves.</>}
          plan={<>Count for each town.</>}
          parts={[
            {
              title: <>Same town</>,
              steps: [
                { do: <>Take a town and put each of its cooks beside each of its cooks. With <M>{r`n`}</M> cooks that’s <M>{r`n \cdot n`}</M> pairs.</>, math: r`\begin{aligned}\text{Pune (Ana, Cem):}\quad 2 \cdot 2 &= 4\\ \text{Goa (Ben):}\quad 1 \cdot 1 &= 1\\ \text{Delhi (Dia):}\quad 1 \cdot 1 &= 1\end{aligned}` },
                { do: <>Add them up.</>, math: r`4 + 1 + 1 = 6` },
              ],
              so: <>6 rows</>,
            },
            {
              title: <>With ≠</>,
              steps: [
                { do: <>Each of the 4 cooks stands beside themselves once. These pairs have the same number on both sides, so they go.</>, math: r`6 - 4 = 2`, why: <>Left are Ana with Cem, and Cem with Ana.</> },
              ],
              so: <>2 rows</>,
            },
            {
              title: <>With &lt;</>,
              steps: [
                { do: <>Ana is cook 1 and Cem is cook 3. Only “1 with 3” has the smaller number first.</> },
              ],
              so: <>1 row</>,
            },
          ]}
          answer={<>6, 2 and 1.</>}
          check={<><code>6 − 4 = 2</code>, and half of that is 1.</>}
          trap={<>Using ≠ and then counting pairs. Each one is there twice.</>}
        />

        <Proof title="why a selection may move into a join, and not into a left join" color={SKY}>
          <p>
            Take a condition <code>p</code> that only looks at columns of <code>S</code>. A row of <Alg>{"R ⋈ S"}</Alg> is a pair <code>(r, s)</code> that fits. It passes <code>p</code> exactly if{" "}
            <code>s</code> does. So &ldquo;fits, and then passes&rdquo; and &ldquo;<code>s</code> passes, and then the pair fits&rdquo; pick the same pairs. That&rsquo;s{" "}
            <Alg>{"σ[p](R ⋈ S) = R ⋈ σ[p](S)"}</Alg>.
          </p>
          <p>
            In a left join there are more rows than pairs. Take the cooks and the condition <code>stars &gt; 4</code>. If you filter Makes first, Ben finds nothing any more. He stays in the result with
            NULL. If you join first and filter then, Ben&rsquo;s rows with 4 and 2 stars are removed, and he&rsquo;s gone. Two different answers: 4 rows against 2.
          </p>
          <p>
            A condition on the <em>left</em> table may move. A row of the left table that fails it disappears either way, with or without a partner.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Counting partners. For each value of the shared column, multiply how often it appears on the left by how often on the right, and add up. No join has to be written out.</p>
        <Practice accent={SKY} problems={ALGEBRA_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/keys-and-null", label: "Keys, foreign keys and NULL" }}
          next={{ href: "/learn/databases/sets-and-division", label: "Relational algebra: sets and division" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: <code>merge</code> in pandas is a join, with the same four kinds. When a feature table suddenly has more rows than customers, it&rsquo;s a join that found{" "}
          <Link href="/learn/data-workflow/the-unit-of-analysis" style={link}>more than one partner</Link>.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "7px 16px 7px 0" };

const codeAlg = `# product: every cook next to every row of Makes
pairs = set()
for c in Cook:
    for m in Makes:
        pairs.add(c + m)                      # columns: cook name town cook dish stars
print("product:", len(pairs), "rows")

# join: keep only the pairs with the same cook number
joined = set()
for (cook, name, town, cook2, dish, stars) in pairs:
    if cook == cook2:
        joined.add((cook, name, town, dish, stars))
print("join:", len(joined), "rows")

# selection: keep some rows
good = set()
for (cook, name, town, dish, stars) in joined:
    if stars > 3:
        good.add((cook, name, town, dish, stars))
print("more than 3 stars:", len(good), "rows")

# projection: keep some columns. A set drops the doubles by itself.
names = {name for (cook, name, town, dish, stars) in good}
print("their names:", sorted(names))

# the other order: select first, join afterwards
few = {(cook, dish, stars) for (cook, dish, stars) in Makes if stars > 3}
early = set()
for (cook, name, town) in Cook:
    for (cook2, dish, stars) in few:
        if cook == cook2:
            early.add((cook, name, town, dish, stars))
print("selecting first gives the same:", early == good)

# cooks without a partner, which only a left join keeps
with_partner = {(cook, name, town) for (cook, name, town, dish, stars) in joined}
lonely = Cook - with_partner
print("no partner:", lonely)
print("left join:", len(joined) + len(lonely), "rows")`;

const outAlg = `product: 24 rows
join: 6 rows
more than 3 stars: 4 rows
their names: ['Ana', 'Ben', 'Cem']
selecting first gives the same: True
no partner: {(4, 'Dia', 'Delhi')}
left join: 7 rows`;
