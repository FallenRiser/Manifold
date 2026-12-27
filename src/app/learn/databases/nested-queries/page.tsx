import Link from "next/link";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Snippet } from "@/components/Snippet";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { RowTable } from "@/components/dbDraw";
import { Kitchen } from "@/components/kitchen";
import { InnerQueryLab } from "@/components/labs/InnerQueryLab";
import { KITCHEN_SETUP } from "@/lib/runtimeSetup";
import { SQL_NESTED_PROBLEMS } from "@/content/databases/sqlNested";

const r = String.raw;
export const metadata = {
  title: "SQL: nested and correlated queries — Manifold",
  description:
    "Put a query inside a query. Single values, lists with IN, ANY and ALL, EXISTS, inner queries that depend on the outer row, tables in FROM, WITH and views, UNION, and how to say “every” in a language that can't. A lab that walks through the rows, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function SqlNestedPage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Core idea"]}
        title={<>SQL: nested and correlated queries</>}
        intro={<>Which dishes cost more than the average? First you need the average, and then you can compare. That&rsquo;s two questions. In SQL, one of them can sit inside the other.</>}
      />

      <div className="lesson">
        <h2>An inner query that gives one value</h2>
        <Kitchen />
        <Snippet>{`SELECT title FROM Dish
WHERE price > (SELECT AVG(price) FROM Dish)`}</Snippet>
        <p>
          The inner query stands in brackets, and gives a single number, 6.5. You can use it wherever a number may stand. If it gives no row, it counts as NULL. If it could give several rows, a comparison
          such as <code>&gt;</code> doesn&rsquo;t make sense any more, and most databases stop with an error.
        </p>

        <h2>An inner query that gives a list</h2>
        <ul>
          <li><code>x IN (SELECT …)</code>: x is one of them.</li>
          <li><code>x NOT IN (SELECT …)</code>: x is none of them.</li>
          <li><code>x &gt; ALL (SELECT …)</code>: greater than every one, so greater than the largest.</li>
          <li><code>x &gt; ANY (SELECT …)</code>: greater than at least one, so greater than the smallest.</li>
        </ul>
        <p>
          <code>= ANY</code> is the same as IN, and <code>&lt;&gt; ALL</code> the same as NOT IN. And over an empty list, ALL is true and ANY is false, just like{" "}
          <Link href="/learn/databases/tuple-calculus" style={link}>∀ and ∃</Link>.
        </p>

        <Callout color={SKY} title="NOT IN and a single NULL">
          <p style={{ marginBottom: 0 }}>
            If the list contains one NULL, <code>x NOT IN (…)</code> is never true. For every x it&rsquo;s unknown whether it&rsquo;s different from the unknown value. So you get an empty result, without
            a warning. <code>NOT EXISTS</code> doesn&rsquo;t have this problem. Make it your habit.
          </p>
        </Callout>

        <h2>An inner query that knows the outer row</h2>
        <p>
          Now you want the best dish of <em>each</em> cook. The inner query must look for the maximum of <em>this</em> cook. So it uses a column of the outer row:
        </p>
        <Snippet>{`SELECT a.cook, a.dish FROM Makes a
WHERE a.stars = (SELECT MAX(b.stars) FROM Makes b
                 WHERE b.cook = a.cook)`}</Snippet>
        <p>
          That&rsquo;s a <strong>correlated</strong> query. Read it as a loop: for each row <code>a</code>, run the inner query with the values of <code>a</code> filled in, and then decide whether to keep{" "}
          <code>a</code>.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>Someone deletes <code>WHERE b.cook = a.cook</code> from the inner query. What does the whole query give then?</>}
          options={["The same rows", "An error", "Only the dishes with the most stars of all", "Every row of Makes"]}
          nudge="Locked in. In the lab, look at what the second query fills in for each row."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Walk through the rows of all four queries. In which one is the inner query the same for every row? And in the last one, what does the inner query list for Ben?</>}
          insight={<>The first inner query gives 6.5 each time, so it would be enough to run it once. The others change with the outer row. And the last one turns a question about &ldquo;every&rdquo; into
            a list of what&rsquo;s missing: Ben lacks the pasta, so Ben is out.</>}
        >
          <InnerQueryLab />
        </LabFrame>

        <h2>EXISTS: is there anything at all?</h2>
        <p>
          <code>EXISTS (SELECT * FROM …)</code> is true if the inner query gives at least one row. It&rsquo;s always true or false, and never unknown. What stands in the inner SELECT doesn&rsquo;t matter.
          Without a link to the outer row it would be the same for everybody, so it&rsquo;s nearly always correlated.
        </p>
        <p>And here&rsquo;s how to say <strong>every</strong> in SQL. &ldquo;Makes every dish&rdquo; means &ldquo;there&rsquo;s no dish that this cook doesn&rsquo;t make&rdquo;:</p>
        <Snippet>{`SELECT c.name FROM Cook c
WHERE NOT EXISTS (
  SELECT * FROM Dish d
  WHERE NOT EXISTS (
    SELECT * FROM Makes m
    WHERE m.cook = c.cook AND m.dish = d.dish))`}</Snippet>
        <p>
          Two NOTs, one for each minus sign in the <Link href="/learn/databases/sets-and-division" style={link}>division</Link>. Often counting is shorter: the cooks whose number of different dishes
          equals the number of all dishes.
        </p>

        <h2>An inner query as a table</h2>
        <p>
          The result of a query is a table, so it can stand in FROM. It needs a name. That&rsquo;s how you compare each row with its group: group first, and then join the result to the rows.
        </p>
        <Snippet>{`WITH Mean AS (SELECT cook, AVG(stars) AS mean
              FROM Makes GROUP BY cook)
SELECT m.cook, m.dish
FROM Makes m JOIN Mean ON Mean.cook = m.cook
WHERE m.stars > Mean.mean`}</Snippet>
        <p>
          <code>WITH</code> puts the inner query in front and gives it a name for this one query. <code>CREATE VIEW Mean AS …</code> keeps the name for later. A <strong>view</strong> stores the query and not
          the rows, so it&rsquo;s always up to date.
        </p>

        <h2>Results as sets</h2>
        <p>
          <code>UNION</code>, <code>INTERSECT</code> and <code>EXCEPT</code> combine two queries with matching columns, and here duplicates <em>are</em> removed. <code>UNION ALL</code> keeps them. It&rsquo;s
          faster, and it&rsquo;s the one you want when you add up afterwards.
        </p>
        <CodeBlock setup={KITCHEN_SETUP} fromScratch={codeNest} />
        <CodeOutput>{outNest}</CodeOutput>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={SKY}
          verify="2, 2"
          title="One average, or one for each"
          technique="does the inner query mention the outer row?"
          given={<>How many rows does each query give for the kitchen?<Snippet>{W1}</Snippet></>}
          read={<>First, dishes above the average price. Second, ratings above the average <em>of the same cook</em>.</>}
          plan={<>The first needs one number, and the second needs one for each cook.</>}
          parts={[
            {
              title: <>Above the average price</>,
              steps: [
                { do: <>The inner query gives a single number.</>, math: r`\frac{4 + 9 + 7 + 6}{4} = \frac{26}{4} = 6.5` },
                { do: <>Which prices are above 6.5? Pasta (9) and curry (7).</> },
              ],
              so: <>2 rows</>,
            },
            {
              title: <>Above the cook’s own average</>,
              steps: [
                { do: <>Now the inner query mentions the row outside, so it gives a new number for each cook.</>, math: r`\begin{aligned}\text{Ana:}\quad (5 + 3 + 4) : 3 &= 4\\ \text{Ben:}\quad (4 + 2) : 2 &= 3\\ \text{Cem:}\quad 5 : 1 &= 5\end{aligned}` },
                { do: <>Compare every rating with its own cook’s average. Ana’s 5 is above 4. Ben’s 4 is above 3. Cem’s 5 isn’t above 5, only equal.</> },
              ],
              so: <>2 rows</>,
            },
          ]}
          answer={<>2 and 2.</>}
          check={<>Someone with a single rating can never be above their own average.</>}
          trap={<>Using the average of all six ratings in the second query. The condition <code>b.cook = a.cook</code> forbids it.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="0, 3"
          title="Who is nobody's boss?"
          technique="check the list for NULL"
          given={
            <>
              How many rows does each query give?
              <RowTable name="Emp" cols="id* name boss>" rows="1 Ada NULL | 2 Bob 1 | 3 Cy 1 | 4 Di 2 | 5 Eve 2" />
              <Snippet>{W2}</Snippet>
            </>
          }
          read={<>Both want the employees whose id never appears as a boss.</>}
          plan={<>Write down the list that the first inner query gives.</>}
          parts={[
            {
              title: <>With NOT IN</>,
              steps: [
                { do: <>The inner query lists the column <code>boss</code>.</>, math: r`\text{NULL}, \; 1, \; 1, \; 2, \; 2` },
                { do: <>Take Cy, with the id 3. <code>3 NOT IN (NULL, 1, 1, 2, 2)</code> means: 3 isn’t NULL, and 3 isn’t 1, and so on.</> },
                { do: <>Is 3 different from NULL? That’s unknown. So the whole “and” can’t become true, for nobody in the table.</> },
              ],
              so: <>0 rows</>,
            },
            {
              title: <>With NOT EXISTS</>,
              steps: [
                { do: <>For each employee, look for a row that has this id as its boss.</> },
                { do: <>Ada (1) is the boss of Bob and Cy, and Bob (2) is the boss of Di and Eve. A row exists, so both are out.</> },
                { do: <>For Cy (3), Di (4) and Eve (5) there’s no such row. The row with NULL fits nobody, and that does no harm here.</> },
              ],
              so: <>3 rows</>,
            },
          ]}
          answer={<>0 and 3.</>}
          check={<>With <code>WHERE boss IS NOT NULL</code> in the first inner query, it gives 3 as well.</>}
          trap={<>Trusting NOT IN because the inner query looks innocent.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="1, 3, 1"
          title="Every dish but the tart"
          technique="list what is missing"
          given={<>How many dishes does the query in the middle find for Ben? How many for Dia? How many names does the whole query give?<Snippet>{W3}</Snippet></>}
          read={<>From the inside out: a row that proves that the cook makes the dish, then the dishes without such a proof, then the cooks without such dishes.</>}
          plan={<>For each cook, list the missing dishes among soup, pasta and curry.</>}
          parts={[
            {
              title: <>Which dishes are missing for Ben?</>,
              steps: [
                { do: <>The query in the middle goes through soup, pasta and curry (the tart is left out). It keeps a dish if there’s <em>no</em> row in Makes with this cook and this dish.</> },
                { do: <>Ben makes soup and curry. There’s no row for pasta.</> },
              ],
              so: <>1 dish</>,
            },
            {
              title: <>And for Dia?</>,
              steps: [
                { do: <>Dia makes nothing, so none of the three has a row.</> },
              ],
              so: <>3 dishes</>,
            },
            {
              title: <>The whole query</>,
              steps: [
                { do: <>The outer query keeps a cook if the middle one finds nothing. So nothing may be missing.</> },
                { do: <>Ana makes all three: nothing is missing. Ben lacks one, Cem lacks two (soup and curry), and Dia three.</> },
              ],
              so: <>1 name: Ana</>,
            },
          ]}
          answer={<>1, 3, and 1 name.</>}
          check={<>Without <code>d.title &lt;&gt; &apos;tart&apos;</code> even Ana would miss something, and the result would be empty.</>}
          trap={<>Reading the two NOTs as cancelling each other. They stand in front of different queries.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="7, 2"
          title="The second most expensive"
          technique="count how many are above"
          given={<>Which price does the first query give? How many rows does the second give?<Snippet>{W4}</Snippet></>}
          read={<>The inner query counts the dishes that cost more than <code>d</code>.</>}
          plan={<>Write that number next to each dish.</>}
          parts={[
            {
              title: <>The first query</>,
              steps: [
                { do: <>The inner query counts the dishes that are dearer than this one. Write that number beside each dish.</>, why: <><RowTable cols="dish price dearer_ones" rows="pasta 9 0 | curry 7 1 | tart 6 2 | soup 4 3" /></> },
                { do: <><code>= 1</code> asks for the dish with exactly one above it. That’s the curry.</> },
              ],
              so: <>7</>,
            },
            {
              title: <>The second query</>,
              steps: [
                { do: <><code>{"< 2"}</code> asks for the dishes with 0 or 1 above them: pasta and curry.</> },
              ],
              so: <>2 rows</>,
            },
          ]}
          answer={<>7, and 2 rows.</>}
          check={<>So <code>&lt; n</code> gives the top n, if no two prices are equal.</>}
          trap={<>Thinking that <code>= 1</code> means the first. The first has 0 above it.</>}
        />

        <Proof title="why the double NOT is a division" color={SKY}>
          <p>
            Start with the sentence &ldquo;for every dish d there&rsquo;s a row m that says c makes d&rdquo;, or <code>∀d ∃m P</code>. SQL has EXISTS for ∃ and nothing for ∀. But a statement holds for
            all exactly if there&rsquo;s none for which it fails: <code>∀d X</code> is <code>¬∃d ¬X</code>.
          </p>
          <p>
            Put <code>∃m P</code> in for X: <code>¬∃d ¬∃m P</code>. Read it out loud and you have the query: NOT EXISTS a dish for which NOT EXISTS a row.
          </p>
          <p>
            The middle query lists the dishes that are missing for <code>c</code>. That&rsquo;s <code>(all pairs) − Makes</code>, looked at for one cook. The outer NOT EXISTS throws out everyone with
            a missing dish. That&rsquo;s the second minus. If the list of dishes is empty, nothing can be missing, and everybody passes, also cooks who make nothing.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Saying what the inner query means for one outer row, in a few words. Then the outer condition is usually one short sentence, and you can answer without going through all the rows.</p>
        <Practice accent={SKY} problems={SQL_NESTED_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/joins-and-groups", label: "SQL: joins and groups" }}
          next={{ href: "/learn/databases/functional-dependencies", label: "Functional dependencies" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: comparing each row with its own group is one of the best sources of features. &ldquo;This order against the customer&rsquo;s usual one&rdquo; says more than the amount alone. See{" "}
          <Link href="/learn/data-workflow/feature-engineering" style={link}>feature engineering</Link>.
        </p>
      </div>
    </article>
  );
}

const W1 = `SELECT title FROM Dish
WHERE price > (SELECT AVG(price) FROM Dish);

SELECT a.cook, a.dish FROM Makes a
WHERE a.stars > (SELECT AVG(b.stars) FROM Makes b
                 WHERE b.cook = a.cook)`;

const W2 = `SELECT name FROM Emp
WHERE id NOT IN (SELECT boss FROM Emp);

SELECT e.name FROM Emp e
WHERE NOT EXISTS (SELECT * FROM Emp b WHERE b.boss = e.id)`;

const W3 = `SELECT c.name FROM Cook c
WHERE NOT EXISTS (
  SELECT d.title FROM Dish d
  WHERE d.title <> 'tart' AND NOT EXISTS (
    SELECT * FROM Makes m
    WHERE m.cook = c.cook AND m.dish = d.dish))`;

const W4 = `SELECT d.price FROM Dish d
WHERE (SELECT COUNT(*) FROM Dish e WHERE e.price > d.price) = 1;

SELECT d.price FROM Dish d
WHERE (SELECT COUNT(*) FROM Dish e WHERE e.price > d.price) < 2`;

const codeNest = `sql("""
SELECT c.name, m.dish, m.stars FROM Makes m JOIN Cook c ON c.cook = m.cook
WHERE m.stars = (SELECT MAX(b.stars) FROM Makes b WHERE b.cook = m.cook);

WITH Mean AS (SELECT cook, AVG(stars) AS mean FROM Makes GROUP BY cook)
SELECT m.cook, m.dish, m.stars, mean FROM Makes m JOIN Mean ON Mean.cook = m.cook WHERE m.stars > mean;

SELECT name FROM Cook c WHERE NOT EXISTS (
  SELECT * FROM Dish d WHERE d.title <> 'tart' AND NOT EXISTS (
    SELECT * FROM Makes m WHERE m.cook = c.cook AND m.dish = d.dish));

SELECT COUNT(*) AS "union" FROM (SELECT dish FROM Dish UNION SELECT dish FROM Makes);
SELECT COUNT(*) AS "union all" FROM (SELECT dish FROM Dish UNION ALL SELECT dish FROM Makes);
SELECT dish FROM Dish EXCEPT SELECT dish FROM Makes
""")`;

const outNest = `name   dish   stars
----   ----   -----
Ana    s      5
Ben    s      4
Cem    p      5

cook   dish   stars   mean
----   ----   -----   ----
1      s      5       4.0
2      s      4       3.0

name
----
Ana

union
-----
4

union all
---------
10

dish
----
t`;
