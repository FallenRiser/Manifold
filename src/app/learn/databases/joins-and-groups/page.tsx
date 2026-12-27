import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { RowTable, Tables } from "@/components/dbDraw";
import { Kitchen } from "@/components/kitchen";
import { ClauseStepsLab } from "@/components/labs/ClauseStepsLab";
import { KITCHEN_SETUP } from "@/lib/runtimeSetup";
import { SQL_JOIN_PROBLEMS } from "@/content/databases/sqlJoin";

const r = String.raw;
export const metadata = {
  title: "SQL: joins and groups — Manifold",
  description:
    "Bring tables together and add them up. Inner, left, right, full and self joins, GROUP BY and HAVING, what COUNT really counts, and why a condition in ON isn't the same as in WHERE. A lab that runs a query clause by clause, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function SqlJoinPage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Core idea"]}
        title={<>SQL: joins and groups</>}
        intro={<>You want each cook with the number of their dishes. In your first try Dia is missing. In the second Dia has one dish, though Dia makes none. What are you counting?</>}
      />

      <div className="lesson">
        <h2>Two tables in one query</h2>
        <Kitchen />
        <Snippet>{`SELECT c.name, m.stars
FROM Cook AS c JOIN Makes AS m ON m.cook = c.cook
WHERE m.stars > 3`}</Snippet>
        <p>
          <code>JOIN … ON</code> pairs up rows and keeps the pairs that pass the test. The short names <code>c</code> and <code>m</code> say which table a column comes from. In older code you&rsquo;ll see
          the same thing as <code>FROM Cook c, Makes m WHERE m.cook = c.cook</code>: all pairs, and then a filter. If you forget the condition there, you get all pairs.
        </p>
        <p>
          Nothing removes duplicates. If a value appears 2 times on the left and 3 times on the right, it gives 6 rows. And NULL never finds a partner.
        </p>

        <h2>Keep those without a partner</h2>
        <p>
          <code>LEFT JOIN</code> keeps every row of the left table, <code>RIGHT JOIN</code> every row of the right one, and <code>FULL JOIN</code> both. Missing columns become NULL. That gives you the
          standard way to find rows <em>without</em> a partner:
        </p>
        <Snippet>{`SELECT c.name
FROM Cook AS c LEFT JOIN Makes AS m ON m.cook = c.cook
WHERE m.cook IS NULL`}</Snippet>

        <Callout color={SKY} title="In a left join, ON and WHERE aren't the same">
          <p>
            A condition in ON decides <em>which partners count</em>. If none is left, the row stays, with NULL. A condition in WHERE runs afterwards and removes <em>rows of the result</em>.
          </p>
          <p style={{ marginBottom: 0 }}>
            <code>LEFT JOIN Makes m ON m.cook = c.cook AND m.stars &gt; 4</code> gives all four cooks. With <code>WHERE m.stars &gt; 4</code> instead, only Ana and Cem are left, because the NULL of
            the others isn&rsquo;t above 4. Your left join has turned into an ordinary one.
          </p>
        </Callout>

        <h2>Groups</h2>
        <p>
          <code>GROUP BY town</code> puts rows with the same town together, and gives <strong>one row for each group</strong>. So in SELECT you may only use what&rsquo;s the same for the whole group: the
          columns you group by, and aggregates such as COUNT or AVG. A single name isn&rsquo;t allowed, since a town may have several. All the NULLs together form a group of their own.
        </p>
        <ul>
          <li><strong>WHERE</strong> filters rows, <em>before</em> they&rsquo;re grouped. It can&rsquo;t use COUNT or SUM.</li>
          <li><strong>HAVING</strong> filters groups, <em>after</em> that. That&rsquo;s where <code>COUNT(*) &gt; 1</code> belongs.</li>
        </ul>

        <PredictPrompt
          accent={SKY}
          prompt={<>Ana has dishes with 5, 3 and 4 stars. With <code>WHERE stars &gt; 3</code>, <code>GROUP BY name</code> and <code>HAVING COUNT(*) &gt;= 3</code>, is Ana in the result?</>}
          options={["Yes, Ana has 3 dishes", "No, only 2 of them are left when HAVING counts", "Yes, but with 2 as the count", "The query isn't allowed"]}
          nudge="Locked in. Set both sliders in the lab to 3 and go through the steps."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Click through the five steps, and watch who disappears where. Then raise the WHERE slider until a whole cook is gone before HAVING even looks.</>}
          insight={<>Each step only sees what the one before left over. WHERE can empty a group completely, and then there&rsquo;s no group with count 0. It just doesn&rsquo;t exist. That&rsquo;s why
            &ldquo;0 dishes&rdquo; never shows up unless you start with a left join.</>}
        >
          <ClauseStepsLab />
        </LabFrame>

        <h2>Count the right thing</h2>
        <p>Back to the cooks and their numbers of dishes. Dia should be there with 0:</p>
        <Snippet>{`SELECT c.name, COUNT(m.dish) AS dishes
FROM Cook AS c LEFT JOIN Makes AS m ON m.cook = c.cook
GROUP BY c.cook, c.name`}</Snippet>
        <p>
          The left join keeps Dia, in one row with NULLs. <code>COUNT(*)</code> would count that row and say 1. <code>COUNT(m.dish)</code> skips the NULL and says 0.
        </p>
        <p>
          The other classic mistake is joining <em>two</em> tables that each have many rows per cook. With 3 dishes and 2 awards, Ana appears in 6 rows. Every sum over dishes is then twice as large as it
          should be. Group one of the tables first, or count with DISTINCT.
        </p>
        <CodeBlock setup={KITCHEN_SETUP} fromScratch={codeJoin} />
        <CodeOutput>{outJoin}</CodeOutput>

        <h2>A table with itself</h2>
        <p>
          Give it two names. This finds cooks from the same town, each pair once: <code>FROM Cook a JOIN Cook b ON a.town = b.town AND a.cook &lt; b.cook</code>.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="6, 8, 10"
          title="Row counts, with duplicates and NULL"
          technique="count partners value by value"
          given={
            <>
              How many rows do <code>A JOIN B ON A.x = B.x</code>, the LEFT JOIN and the FULL JOIN have?
              <Tables>
                <RowTable name="A" cols="x" rows="1 | 1 | 2 | NULL" />
                <RowTable name="B" cols="x" rows="1 | 1 | 1 | 3 | NULL" />
              </Tables>
            </>
          }
          read={<>One column with repeats, and one NULL on each side.</>}
          plan={<>First the pairs that fit, and then the leftovers on each side.</>}
          parts={[
            {
              title: <>The join</>,
              steps: [
                { do: <>Take each value of <code>x</code> and count how often it stands in A and in B. The 1 stands twice in A and three times in B. Each 1 in A meets each 1 in B.</>, math: r`2 \cdot 3 = 6` },
                { do: <>The 2 is only in A, and the 3 only in B. A NULL never equals anything, not even another NULL. So nothing else fits.</> },
              ],
              so: <>6 rows</>,
            },
            {
              title: <>The LEFT JOIN</>,
              steps: [
                { do: <>It keeps the rows of A that found no partner. That’s the 2 and the NULL.</>, math: r`6 + 2 = 8` },
              ],
              so: <>8 rows</>,
            },
            {
              title: <>The FULL JOIN</>,
              steps: [
                { do: <>It keeps the lonely rows of B too. That’s the 3 and the NULL.</>, math: r`8 + 2 = 10` },
              ],
              so: <>10 rows</>,
            },
          ]}
          answer={<>6, 8 and 10.</>}
          check={<>The two NULLs stay in two separate rows. They don&rsquo;t fit each other.</>}
          trap={<>Counting 1 for the matching value instead of 6.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="1, 2"
          title="Before and after grouping"
          technique="WHERE on rows, HAVING on groups"
          given={
            <>
              How many rows does each query give?
              <RowTable name="Sale" cols="id* shop amount" rows={SALE} />
              <Snippet>{W2}</Snippet>
            </>
          }
          read={<>The first drops small sales before it counts. The second adds up everything.</>}
          plan={<>Write down the groups, once after the WHERE and once without it.</>}
          parts={[
            {
              title: <>The first query</>,
              steps: [
                { do: <>WHERE comes before the grouping. So first throw out the sales of 3 or less.</>, why: <><RowTable cols="id shop amount" rows="1 north 5 | 2 north 9 | 3 south 4 | 5 west 12" /></> },
                { do: <>Now group and count: north has 2 rows, south has 1, west has 1.</> },
                { do: <>HAVING keeps the groups with more than one row. That’s only north.</> },
              ],
              so: <>1 row</>,
            },
            {
              title: <>The second query</>,
              steps: [
                { do: <>There’s no WHERE, so all seven sales are used. Add them up for each shop.</>, math: r`\begin{aligned}\text{north:}\quad 5 + 9 &= 14\\ \text{south:}\quad 4 + 3 &= 7\\ \text{west:}\quad 12 + 2 + 1 &= 15\end{aligned}` },
                { do: <>HAVING keeps the sums above 10: north and west.</> },
              ],
              so: <>2 rows</>,
            },
          ]}
          answer={<>1 and 2.</>}
          check={<>West has three sales in the table, and only one of them survives the first WHERE.</>}
          trap={<>Using HAVING on the sizes from before the WHERE.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="4, 1, 0"
          title="Zero is hard to count"
          technique="left join, and COUNT of a column from the right table"
          given={<>How many rows does this give for the kitchen, and what are the two counts in the row of Dia?<Snippet>{W3}</Snippet></>}
          read={<>Every cook is kept, so there are as many groups as cooks.</>}
          plan={<>Look at the one row that Dia has after the left join.</>}
          steps={[
            { do: <>A LEFT JOIN keeps every cook, so all four are there. Grouping by cook gives one row for each.</>, why: <>4 rows</> },
            { do: <>Now look at Dia. She makes nothing, so the join gives her a single row, with NULL in all columns of Makes.</>, why: <><RowTable cols="name m.cook m.dish m.stars" rows="Dia NULL NULL NULL" /></> },
            { do: <><code>COUNT(*)</code> counts rows, whatever is in them. Dia has one row.</>, why: <>1</> },
            { do: <><code>COUNT(m.dish)</code> counts the values in that column and skips NULL. There’s no value.</>, why: <>0</> },
          ]}
          answer={<>4 rows, and 1 and 0.</>}
          check={<>For Ana both counts are 3. They only differ when there&rsquo;s nothing to count.</>}
          trap={<>Trusting <code>COUNT(*)</code> after a left join.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="8, 3"
          title="Two many-sides at once"
          technique="multiply the rows for each cook"
          given={
            <>
              Which two numbers does it give?
              <Tables>
                <RowTable name="Makes" cols="cook* dish*" rows="1 s | 1 p | 1 c | 2 s | 2 c | 3 p" />
                <RowTable name="Award" cols="cook* year*" rows="1 2020 | 1 2022 | 2 2021" />
              </Tables>
              <Snippet>{W4}</Snippet>
            </>
          }
          read={<>Dishes and awards have nothing to do with each other, except for the cook.</>}
          plan={<>For each cook: dishes times awards.</>}
          parts={[
            {
              title: <>The number of rows</>,
              steps: [
                { do: <>The join puts every dish of a cook beside every award of the same cook. So multiply for each cook.</>, math: r`\begin{aligned}\text{cook 1:}\quad 3 \text{ dishes} \cdot 2 \text{ awards} &= 6\\ \text{cook 2:}\quad 2 \text{ dishes} \cdot 1 \text{ award} &= 2\\ \text{cook 3:}\quad 1 \text{ dish} \cdot 0 \text{ awards} &= 0\end{aligned}` },
                { do: <>Add them up.</>, math: r`6 + 2 + 0 = 8` },
              ],
              so: <>8</>,
            },
            {
              title: <>The number of different dishes</>,
              steps: [
                { do: <>DISTINCT counts each dish once. Cook 1 brings s, p and c, and cook 2 brings s and c again.</> },
              ],
              so: <>3</>,
            },
          ]}
          answer={<>8 and 3.</>}
          check={<>Makes has only 6 rows. If a join has more rows than the table you want to count, something was multiplied.</>}
          trap={<>Taking 8 for the number of dishes.</>}
        />

        <Proof title="which conditions may move, and how large a join gets" color={SKY}>
          <p>
            <strong>Size.</strong> Sort the pairs that fit by the value they share. If value <code>v</code> appears <code>a</code> times on the left and <code>b</code> times on the right, there are{" "}
            <code>a · b</code> pairs with it. So the inner join has the sum of all these products. A left join adds one row for each left row whose value has <code>b = 0</code>, or is NULL.
          </p>
          <p>
            <strong>Inner join.</strong> A pair survives if it passes ON <em>and</em> WHERE. &ldquo;And&rdquo; doesn&rsquo;t care about order, so you can move conditions between the two freely.
          </p>
          <p>
            <strong>Left join.</strong> After ON, there&rsquo;s an extra step: rows without a partner are put back. A condition that runs <em>before</em> this step can only change who gets a NULL. One that
            runs <em>after</em> it can remove the row for good. And a condition on a right column fails for exactly those padded rows, unless it&rsquo;s IS NULL.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Working with sizes. A few row counts, or how often each value appears, already fix the answer. Nobody needs to write the joined table down.</p>
        <Practice accent={SKY} problems={SQL_JOIN_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/sql-one-table", label: "SQL: one table" }}
          next={{ href: "/learn/databases/nested-queries", label: "SQL: nested and correlated queries" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: features such as &ldquo;number of orders in the last month&rdquo; are a left join with a count. Get the zeros wrong, and your model learns from{" "}
          <Link href="/learn/data-workflow/feature-engineering" style={link}>a feature that isn&rsquo;t true</Link>.
        </p>
      </div>
    </article>
  );
}

const SALE = "1 north 5 | 2 north 9 | 3 south 4 | 4 south 3 | 5 west 12 | 6 west 2 | 7 west 1";

const W2 = `SELECT shop FROM Sale WHERE amount > 3 GROUP BY shop HAVING COUNT(*) > 1;
SELECT shop FROM Sale GROUP BY shop HAVING SUM(amount) > 10`;

const W3 = `SELECT c.name, COUNT(*), COUNT(m.dish)
FROM Cook c LEFT JOIN Makes m ON m.cook = c.cook
GROUP BY c.cook, c.name`;

const W4 = `SELECT COUNT(*), COUNT(DISTINCT m.dish)
FROM Makes m JOIN Award a ON a.cook = m.cook`;

const codeJoin = `sql("""
SELECT c.name, COUNT(*) AS wrong, COUNT(m.dish) AS dishes, AVG(m.stars) AS mean
FROM Cook c LEFT JOIN Makes m ON m.cook = c.cook GROUP BY c.cook, c.name;

SELECT c.name, m.stars FROM Cook c LEFT JOIN Makes m ON m.cook = c.cook AND m.stars > 4;
SELECT c.name, m.stars FROM Cook c LEFT JOIN Makes m ON m.cook = c.cook WHERE m.stars > 4;

SELECT d.title, MAX(m.stars) AS best FROM Makes m JOIN Dish d ON d.dish = m.dish
WHERE m.stars > 2 GROUP BY d.title HAVING COUNT(*) > 1 ORDER BY d.title;

SELECT a.name, b.name, a.town FROM Cook a JOIN Cook b ON a.town = b.town AND a.cook < b.cook
""")`;

const outJoin = `name   wrong   dishes   mean
----   -----   ------   ----
Ana    3       3        4.0
Ben    2       2        3.0
Cem    1       1        5.0
Dia    1       0        NULL

name   stars
----   -----
Ana    5
Ben    NULL
Cem    5
Dia    NULL

name   stars
----   -----
Ana    5
Cem    5

title   best
-----   ----
pasta   5
soup    5

name   name   town
----   ----   ----
Ana    Cem    Pune`;
