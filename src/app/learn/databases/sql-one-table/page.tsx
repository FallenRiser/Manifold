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
import { UnknownLab } from "@/components/labs/UnknownLab";
import { KITCHEN_SETUP } from "@/lib/runtimeSetup";
import { SQL_ONE_PROBLEMS } from "@/content/databases/sqlOne";

export const metadata = {
  title: "SQL: one table — Manifold",
  description:
    "Ask one table a question in SQL. Selecting, filtering, sorting, patterns and ranges, the order in which the clauses really run, and what an empty cell does to conditions, counts and averages. A lab, four worked examples and a graded problem set.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function SqlOnePage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Databases", color: SKY }, { label: "Core idea", color: SKY }]}
        time="about 50 minutes, and the practice is most of it"
        title={<>SQL: one table</>}
        intro={<>You ask for all products that don&rsquo;t cost 5, and two are missing from the list. Nobody deleted them. Their price is just unknown, and that&rsquo;s enough to make them
          disappear.</>}
      />

      <div className="lesson">
        <h2>The shape of a question</h2>
        <Snippet>{`SELECT title, price
FROM Dish
WHERE price < 8
ORDER BY price DESC`}</Snippet>
        <p>
          FROM says which table, WHERE which rows, SELECT which columns. ORDER BY sorts, upwards unless you write DESC. A star, <code>SELECT *</code>, means all columns.
        </p>
        <p>
          It&rsquo;s <Link href="/learn/databases/relational-algebra" style={link}>relational algebra</Link> in English, with confusing names: SQL&rsquo;s SELECT is the <em>projection</em>, and WHERE is
          the selection. And there&rsquo;s one real difference. A SQL table isn&rsquo;t a set. <strong>Duplicates stay</strong>, until you write <code>SELECT DISTINCT</code>.
        </p>
        <Kitchen />

        <h2>Conditions</h2>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 470 }}>
            <tbody>
              {[["=   <>   <   <=   >   >=", "comparisons, and <> means “different from”"], ["price BETWEEN 4 AND 7", "both ends included"], ["town IN ('Pune', 'Goa')", "one of the list"], ["name LIKE 'A%'", "starts with A. % stands for any text, also none"], ["name LIKE '_e_'", "three letters with e in the middle. _ stands for exactly one"], ["AND, OR, NOT", "AND binds tighter than OR, so use brackets"]].map(([a, b]) => (
                <tr key={a} style={{ borderBottom: "1px solid var(--border)" }}><td style={cell}><code>{a}</code></td><td style={cell}>{b}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2>The order in which it runs</h2>
        <p>You write SELECT first, and the database runs it nearly last:</p>
        <p style={{ fontWeight: 650, color: "var(--ink)" }}>FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT</p>
        <p>That explains a few things that would seem arbitrary otherwise:</p>
        <ul>
          <li>A name you make up in SELECT, such as <code>price * 2 AS double</code>, doesn&rsquo;t exist yet in WHERE. In ORDER BY it does.</li>
          <li>LIMIT comes last. So <code>ORDER BY price LIMIT 3</code> gives the three cheapest, and not any three, sorted.</li>
          <li>WHERE sees single rows. It can&rsquo;t ask for a sum, because the sum hasn&rsquo;t been made yet.</li>
        </ul>

        <h2>NULL: true, false and unknown</h2>
        <p>
          An empty cell holds NULL, which means <em>unknown</em>. If you compare something with it, the answer is neither true nor false. It&rsquo;s <strong>unknown</strong>. And{" "}
          <strong>WHERE keeps only the rows for which the condition is true</strong>.
        </p>

        <PredictPrompt
          accent={SKY}
          prompt={<>Six products: 3, 5, NULL, 8, 5, NULL. How many rows does <code>WHERE price &gt; 5 OR price &lt;= 5</code> keep?</>}
          options={["6, since one of the two is always true", "4", "1", "0"]}
          nudge="Locked in. The lab has exactly this table. Pick the fourth condition."
        />

        <LabFrame
          accent={SKY}
          tryThis={<>Go through the conditions, and count the kept rows before you look. For which conditions do salt and jam ever appear?</>}
          insight={<>Only IS NULL finds them. Every comparison with a NULL is unknown, and so is its opposite. A query and its negation together can miss rows. And a single NULL in a NOT IN list wipes out
            the whole result.</>}
        >
          <UnknownLab />
        </LabFrame>

        <p>With AND and OR, unknown behaves as you&rsquo;d hope, if you ask: could the missing value still change the answer?</p>
        <ul>
          <li><code>unknown AND false</code> is false, whatever the value. <code>unknown AND true</code> stays unknown.</li>
          <li><code>unknown OR true</code> is true, whatever the value. <code>unknown OR false</code> stays unknown.</li>
          <li><code>NOT unknown</code> is unknown.</li>
        </ul>

        <Callout color={SKY} title={<>Write IS NULL, never = NULL</>}>
          <p style={{ marginBottom: 0 }}>
            <code>price = NULL</code> gives no error and no rows. If you want to treat a missing value as something definite, say so: <code>COALESCE(price, 0)</code> is the price, or 0 if there isn&rsquo;t
            one.
          </p>
        </Callout>

        <h2>Counting and adding up</h2>
        <p>An <strong>aggregate</strong> turns many rows into one number: COUNT, SUM, AVG, MIN, MAX. They all <strong>skip NULL</strong>, with one exception:</p>
        <ul>
          <li><code>COUNT(*)</code> counts rows, whatever is in them.</li>
          <li><code>COUNT(price)</code> counts the rows in which the price isn&rsquo;t NULL.</li>
          <li><code>COUNT(DISTINCT price)</code> counts the different prices, again without NULL.</li>
          <li><code>AVG(price)</code> is <code>SUM(price) / COUNT(price)</code>, and not divided by the number of rows.</li>
        </ul>
        <p>
          If no row is left, COUNT gives 0, and all the others give NULL. You still get one row as a result. And to count only some rows, use <code>CASE</code>:{" "}
          <code>COUNT(CASE WHEN price &gt; 5 THEN 1 END)</code>. Without an ELSE, the other rows give NULL, and COUNT skips them.
        </p>

        <h2>Changing a table</h2>
        <Snippet>{`CREATE TABLE Guest (name TEXT PRIMARY KEY, age INTEGER);
INSERT INTO Guest VALUES ('Ada', 31), ('Bob', NULL);
UPDATE Guest SET age = age + 1 WHERE name = 'Ada';
DELETE FROM Guest WHERE age IS NULL`}</Snippet>
        <p>
          UPDATE and DELETE use the same WHERE. Leave it out, and they hit <em>every</em> row. DELETE empties a table and keeps it. DROP TABLE removes the table itself.
        </p>
        <CodeBlock setup={KITCHEN_SETUP} fromScratch={codeSql} />
        <CodeOutput>{outSql}</CodeOutput>
        <p>The average is 5.25, which is <code>21 / 4</code>. The two empty prices don&rsquo;t count as 0. They don&rsquo;t count at all.</p>

        <h2>Four worked examples</h2>
        <p>All four use this table:</p>
        <RowTable name="Guest" cols="name* age town" rows={GUEST} />

        <Worked
          n={1}
          accent={SKY}
          verify="3, 2"
          title="Ranges and duplicates"
          technique="go through the rows, and drop the unknown ones"
          given={<>How many rows does each query give?<Snippet>{W1}</Snippet></>}
          read={<>The first has a range. The second has a &ldquo;different from&rdquo; and a DISTINCT.</>}
          plan={<>Filter first, and then look at the selected column.</>}
          steps={[
            { why: <>From 25 to 31, ends included: Ada 31, Bob 25, Eve 25. That&rsquo;s 3.</> },
            { why: <>Age different from 25: Ada, Di and Fay. For Cy it&rsquo;s unknown.</> },
            { why: <>Their towns: Pune, Pune, Delhi. With DISTINCT: 2.</> },
          ]}
          answer={<>3 and 2.</>}
          check={<>Without DISTINCT the second would give 3 rows, because SQL keeps duplicates.</>}
          trap={<>Counting Cy. An unknown age isn&rsquo;t &ldquo;different from 25&rdquo;.</>}
        />

        <Worked
          n={2}
          accent={SKY}
          verify="6, 5, 4, 28"
          title="Four ways to count"
          technique="rows, values, different values"
          given={<>Which four numbers does it give?<Snippet>{W2}</Snippet></>}
          read={<>One row with four numbers.</>}
          plan={<>Write down the ages without the NULL: 31, 25, 40, 25, 19.</>}
          steps={[
            { why: <>Rows: 6. Values: 5. Different values: 4, since 25 stands twice.</> },
            { why: <>Average: <code>(31 + 25 + 40 + 25 + 19) / 5 = 140 / 5 = 28</code>.</> },
          ]}
          answer={<>6, 5, 4 and 28.</>}
          check={<>Rows ≥ values ≥ different values, always.</>}
          trap={<>Dividing by 6.</>}
        />

        <Worked
          n={3}
          accent={SKY}
          verify="3"
          title="NOT, with unknowns inside"
          technique="could the missing value still change it?"
          given={<>How many names?<Snippet>{W3}</Snippet></>}
          read={<>You want everyone for whom the bracket is <em>false</em>.</>}
          plan={<>Find the value of the bracket for each guest.</>}
          steps={[
            { why: <>Ada, Di: not from Goa, so false, and NOT makes it true. Fay the same.</> },
            { why: <>Bob: true and true. NOT makes it false.</> },
            { why: <>Cy: from Goa, and the age is unknown. That stays unknown.</> },
            { why: <>Eve: the town is unknown, and the age fits. Unknown as well.</> },
          ]}
          answer={<>3: Ada, Di and Fay.</>}
          check={<>If Eve were 18, <code>unknown AND false</code> would be false, and she&rsquo;d be in.</>}
          trap={<>Thinking that NOT turns unknown into true.</>}
        />

        <Worked
          n={4}
          accent={SKY}
          verify="4, 91"
          title="Change, then count"
          technique="run the statements in order"
          given={<>What does the last query give?<Snippet>{W4}</Snippet></>}
          read={<>Each statement works on what the one before left behind.</>}
          plan={<>Follow the ages.</>}
          steps={[
            { why: <>Below 30: Bob and Eve become 26, Fay becomes 20. Cy&rsquo;s age is unknown, so that row isn&rsquo;t touched.</> },
            { why: <>Age 26 is deleted: Bob and Eve go.</> },
            { why: <>Left: Ada 31, Cy NULL, Di 40, Fay 20. That&rsquo;s 4 rows with the sum 91.</> },
          ]}
          answer={<>4 and 91.</>}
          check={<><code>6 − 2 = 4</code>, and <code>31 + 40 + 20 = 91</code>.</>}
          trap={<>Deleting nobody, because nobody was 26 at the start.</>}
        />

        <Proof title="three-valued logic with numbers" color={SKY}>
          <p>
            Write 1 for true, 0 for false and ½ for unknown. Then <code>a AND b</code> is the smaller of the two, <code>a OR b</code> the larger, and <code>NOT a</code> is <code>1 − a</code>. Check it
            against the rules above: the smaller of ½ and 0 is 0, and the larger of ½ and 1 is 1.
          </p>
          <p>
            That makes some old laws obvious. &ldquo;Not (a or b)&rdquo; is <code>1 − max(a, b)</code>, and that&rsquo;s <code>min(1 − a, 1 − b)</code>, &ldquo;not a and not b&rdquo;. So the rules for moving
            NOT into a bracket still hold.
          </p>
          <p>
            One law breaks. <code>a OR NOT a</code> is <code>max(a, 1 − a)</code>. For ½ that&rsquo;s ½, and not 1. And that&rsquo;s why a query and its opposite can both miss a row.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Rows that fall between two conditions. Whenever a column may be NULL, count three groups and not two.</p>
        <Practice accent={SKY} problems={SQL_ONE_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/databases/tuple-calculus", label: <>← Tuple calculus</> }}
          next={{ href: "/learn/databases/joins-and-groups", label: <>Next up · SQL: joins and groups →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: pandas skips missing values in <code>mean</code> too. If you fill them with 0 first, you get another average. Which one is right depends on{" "}
          <Link href="/learn/data-workflow/missing-data" style={link}>why they&rsquo;re missing</Link>.
        </p>
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { textAlign: "left", padding: "7px 18px 7px 0", verticalAlign: "top" };

const GUEST = "Ada 31 Pune | Bob 25 Goa | Cy NULL Goa | Di 40 Pune | Eve 25 NULL | Fay 19 Delhi";

const W1 = `SELECT name FROM Guest WHERE age BETWEEN 25 AND 31;
SELECT DISTINCT town FROM Guest WHERE age <> 25`;

const W2 = `SELECT COUNT(*), COUNT(age), COUNT(DISTINCT age), AVG(age)
FROM Guest`;

const W3 = `SELECT name FROM Guest
WHERE NOT (town = 'Goa' AND age > 20)`;

const W4 = `UPDATE Guest SET age = age + 1 WHERE age < 30;
DELETE FROM Guest WHERE age = 26;
SELECT COUNT(*), SUM(age) FROM Guest`;

const codeSql = `sql("""
SELECT town FROM Cook;
SELECT DISTINCT town FROM Cook ORDER BY town;
SELECT title, price * 2 AS double FROM Dish WHERE price < 8 ORDER BY double DESC LIMIT 2;

CREATE TABLE Pantry (item TEXT PRIMARY KEY, price INTEGER);
INSERT INTO Pantry VALUES ('rice', 3), ('tea', 5), ('salt', NULL), ('oil', 8), ('milk', 5), ('jam', NULL);
SELECT COUNT(*), COUNT(price), COUNT(DISTINCT price), SUM(price), AVG(price) FROM Pantry;
SELECT item FROM Pantry WHERE price <> 5;
SELECT item, COALESCE(price, 0) AS price FROM Pantry WHERE price IS NULL OR price < 4
""")`;

const outSql = `town
-----
Pune
Goa
Pune
Delhi

town
-----
Delhi
Goa
Pune

title   double
-----   ------
curry   14
tart    12

COUNT(*)   COUNT(price)   COUNT(DISTINCT price)   SUM(price)   AVG(price)
--------   ------------   ---------------------   ----------   ----------
6          4              3                       21           5.25

item
----
rice
oil

item   price
----   -----
rice   3
salt   0
jam    0`;
