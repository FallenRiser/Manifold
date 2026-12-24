import { RowTable } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/sql-one-table. scripts/alg_cases/sqlone.py loads each problem's table into
// SQLite and runs the query that is shown.
const r = String.raw;

export const SQL_ONE_PROBLEMS: Problem[] = [
  {
    id: "so-a1", band: 1,
    statement: (
      <>
        How many rows does each query give?
        <RowTable name="Book" cols="id* year price kind" rows="1 1998 12 crime | 2 2005 18 crime | 3 2011 25 poetry | 4 2003 9 travel | 5 2019 14 crime" />
      </>
    ),
    code: `SELECT id FROM Book WHERE year >= 2000 AND price < 20;
SELECT DISTINCT kind FROM Book WHERE price > 10`,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <>
        <p>First: 2, 4 and 5. Second: books 1, 2, 3 and 5 cost more than 10, and their kinds are crime and poetry.</p>
        <p><strong>Check:</strong> without DISTINCT the second gives 4 rows.</p>
      </>
    ),
  },
  {
    id: "so-a2", band: 1,
    statement: (
      <>
        How many names does each query give?
        <RowTable name="Person" cols="name*" rows="Ana | Nina | Anan | Hana | An | Dana" />
      </>
    ),
    code: `SELECT name FROM Person WHERE name LIKE 'An%';
SELECT name FROM Person WHERE name LIKE '_an%'`,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <>
        <p><code>An%</code>: Ana, Anan and An, since % may be empty. <code>_an%</code>: exactly one letter, and then an: Hana and Dana.</p>
        <p><strong>Check:</strong> Anan has an n in second place, so it doesn&rsquo;t fit the second pattern.</p>
      </>
    ),
  },
  {
    id: "so-a3", band: 1, many: true,
    statement: <>Which conditions keep the rows in which <code>price</code> is NULL?</>,
    options: opts(<code>price IS NULL</code>, <code>price = NULL</code>, <code>price &lt;&gt; 5</code>, <code>NOT (price IS NOT NULL)</code>),
    verify: "A, D",
    solution: (
      <>
        <p>IS NULL and IS NOT NULL are always true or false, so NOT works on them as usual.</p>
        <p><strong>B</strong> and <strong>C</strong> are comparisons with a NULL. They&rsquo;re unknown, and WHERE drops the row.</p>
        <p><strong>Check:</strong> B doesn&rsquo;t keep any row at all.</p>
      </>
    ),
  },
  {
    id: "so-a4", band: 1,
    statement: (
      <>
        Which three numbers does it give?
        <RowTable name="T" cols="id* x" rows="1 4 | 2 NULL | 3 4 | 4 7 | 5 NULL | 6 9 | 7 7" />
      </>
    ),
    code: `SELECT COUNT(*), COUNT(x), COUNT(DISTINCT x) FROM T`,
    answer: r`7,\ \ 5,\ \ 3`, verify: "7, 5, 3",
    solution: (
      <>
        <p>7 rows, 5 values that aren&rsquo;t NULL, and the different ones are 4, 7 and 9.</p>
        <p><strong>Check:</strong> NULL isn&rsquo;t counted as a value of its own.</p>
      </>
    ),
  },
  {
    id: "so-a5", band: 1, many: true,
    statement: <>Which are true about the order in which a query runs?</>,
    options: opts(<>WHERE runs before SELECT.</>, <>ORDER BY runs after SELECT.</>, <>HAVING runs before GROUP BY.</>, <>LIMIT runs last.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>FROM, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT.</p>
        <p><strong>C:</strong> HAVING tests groups, so they have to exist first.</p>
        <p><strong>Check:</strong> B is the reason why you can sort by a name that you only invent in SELECT.</p>
      </>
    ),
  },
  {
    id: "so-b1", band: 2,
    statement: (
      <>
        Which two numbers does it give?
        <RowTable name="T" cols="id* x" rows="1 4 | 2 8 | 3 NULL | 4 12 | 5 NULL" />
      </>
    ),
    code: `SELECT AVG(x), SUM(x) * 1.0 / COUNT(*) FROM T`,
    answer: r`8,\ \ 4.8`, verify: "8, 4.8",
    solution: (
      <>
        <p>The sum is 24. AVG divides by the 3 values, and the second expression by all 5 rows.</p>
        <p><strong>Check:</strong> the second is what you&rsquo;d get by treating NULL as 0. Many databases round <code>24 / 5</code> down to 4, and the <code>1.0</code> prevents that.</p>
      </>
    ),
  },
  {
    id: "so-b2", band: 2,
    statement: (
      <>
        How many rows does each query give?
        <RowTable name="T" cols="id* x" rows="1 1 | 2 2 | 3 3 | 4 NULL" />
      </>
    ),
    code: `SELECT id FROM T WHERE x NOT IN (1, 2);
SELECT id FROM T WHERE x NOT IN (1, NULL)`,
    answer: r`1,\ \ 0`, verify: "1, 0",
    solution: (
      <>
        <p>First: only 3 is certainly neither 1 nor 2. Second: it asks for <code>x &lt;&gt; 1 AND x &lt;&gt; NULL</code>. The second part is unknown for every row, so nothing is ever true.</p>
        <p><strong>Check:</strong> <code>x IN (1, NULL)</code> does work for x = 1, because one true is enough for an OR.</p>
      </>
    ),
  },
  {
    id: "so-b3", band: 2, many: true,
    statement: <><code>x</code> is NULL. Which conditions are <em>unknown</em>?</>,
    options: opts(<code>x &gt; 3 OR 1 = 1</code>, <code>x &gt; 3 AND 1 = 0</code>, <code>NOT (x &gt; 3)</code>, <code>x = x</code>),
    verify: "C, D",
    solution: (
      <>
        <p>Even <code>x = x</code> is unknown: you compare two unknown values.</p>
        <p><strong>A</strong> is true, since the second half alone is enough. <strong>B</strong> is false, for the same reason the other way round.</p>
        <p><strong>Check:</strong> ask whether the missing value could still change the answer. In A and B it can&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "so-b4", band: 2,
    statement: (
      <>
        What are <code>a</code> and <code>b</code> afterwards?
        <RowTable name="T" cols="a b" rows="1 5" />
      </>
    ),
    code: `UPDATE T SET a = b, b = a;
SELECT a, b FROM T`,
    answer: r`5,\ \ 1`, verify: "5, 1",
    solution: (
      <>
        <p>All the right sides are computed from the <em>old</em> row, and then everything is written at once. So the two values swap.</p>
        <p><strong>Check:</strong> in Python, <code>a = b</code> and then <code>b = a</code> would give 5 and 5. SQL works like <code>a, b = b, a</code>.</p>
      </>
    ),
  },
  {
    id: "so-b5", band: 2, many: true,
    statement: <>In <code>T(id, x, y)</code>, <code>id</code> is the primary key. Which queries never give two equal rows?</>,
    options: opts(<code>SELECT id FROM T</code>, <code>SELECT x, y FROM T</code>, <code>SELECT DISTINCT x FROM T</code>, <code>SELECT id, x FROM T</code>),
    verify: "A, C, D",
    solution: (
      <>
        <p>As soon as the key is among the selected columns, no two rows can be equal. DISTINCT does it by force.</p>
        <p><strong>B</strong> has duplicates if two rows agree in x and y. Nothing forbids that.</p>
        <p><strong>Check:</strong> so <code>SELECT DISTINCT id</code> only costs time.</p>
      </>
    ),
  },
  {
    id: "so-b6", band: 2,
    statement: (
      <>
        Which two ids does it give, in this order?
        <RowTable name="Player" cols="id* name score" rows="1 Bob 70 | 2 Ada 95 | 3 Eve 60 | 4 Ana 70 | 5 Di 70" />
      </>
    ),
    code: `SELECT id FROM Player
ORDER BY score DESC, name
LIMIT 2 OFFSET 1`,
    answer: r`4,\ \ 1`, verify: "4, 1",
    solution: (
      <>
        <p>By score, the highest first: Ada 95. Then the three with 70, sorted by name: Ana, Bob, Di. Then Eve. OFFSET 1 skips Ada, and the next two are Ana and Bob.</p>
        <p><strong>Check:</strong> the second sort column only counts among equal scores.</p>
      </>
    ),
  },
  {
    id: "so-b7", band: 2, many: true,
    statement: <>No row of T has <code>x &gt; 1000</code>. What happens with <code>SELECT COUNT(*), SUM(x), MAX(x) FROM T WHERE x &gt; 1000</code>?</>,
    options: opts(<>COUNT(*) gives 0.</>, <>SUM(x) gives 0.</>, <>MAX(x) gives NULL.</>, <>The result has exactly one row.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>An aggregate without GROUP BY always gives one row, even if there&rsquo;s nothing to add up.</p>
        <p><strong>B</strong> would be logical in mathematics, and SQL gives NULL. Write <code>COALESCE(SUM(x), 0)</code> if you want the 0.</p>
        <p><strong>Check:</strong> only COUNT has an answer for nothing.</p>
      </>
    ),
  },
  {
    id: "so-b8", band: 2,
    statement: (
      <>
        How many rows does each query give?
        <RowTable name="T" cols="a* b*" rows="1 1 | 1 2 | 1 3 | 2 1 | 2 2 | 2 3 | 3 1 | 3 2 | 3 3" />
      </>
    ),
    code: `SELECT * FROM T WHERE a = 1 OR a = 2 AND b = 3;
SELECT * FROM T WHERE (a = 1 OR a = 2) AND b = 3`,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <>
        <p>AND binds tighter: a = 1 with any b, which is 3 rows, or the one row (2, 3). With brackets, b must be 3 in both cases: (1, 3) and (2, 3).</p>
        <p><strong>Check:</strong> read the first one as <code>a = 1 OR (a = 2 AND b = 3)</code>.</p>
      </>
    ),
  },
  {
    id: "so-c1", band: 3,
    statement: <>T has 50 rows. <code>WHERE x &gt; 10</code> gives 17 of them, and <code>WHERE NOT (x &gt; 10)</code> gives 25. How many rows does <code>WHERE x IS NULL</code> give? How many does{" "}
      <code>WHERE x &gt; 10 OR NOT (x &gt; 10)</code> give?</>,
    hints: [<span key="1">17 and 25 don&rsquo;t make 50. Who&rsquo;s missing?</span>, <span key="2">There are three groups: true, false and unknown.</span>],
    answer: r`8,\ \ 42`, verify: "8, 42",
    technique: "true, false and unknown add up to all rows",
    solution: (
      <>
        <p><code>50 − 17 − 25 = 8</code> rows are in neither, and those are the ones with NULL. The OR collects the first two groups: 42.</p>
        <p><strong>Check:</strong> it&rsquo;s a quick test for missing values in a table you don&rsquo;t know.</p>
      </>
    ),
  },
  {
    id: "so-c2", band: 3,
    statement: (
      <>
        Which two numbers does it give?
        <RowTable name="T" cols="id* x" rows="1 3 | 2 8 | 3 6 | 4 NULL | 5 9 | 6 2" />
      </>
    ),
    code: `SELECT COUNT(CASE WHEN x > 5 THEN 1 END),
       COUNT(CASE WHEN x > 5 THEN 1 ELSE 0 END)
FROM T`,
    hints: [<span key="1">What does COUNT count: ones, or values that aren&rsquo;t NULL?</span>, <span key="2">What does the CASE give in the second column for a row that doesn&rsquo;t pass?</span>],
    answer: r`3,\ \ 6`, verify: "3, 6",
    technique: "COUNT counts everything that isn't NULL, also zeros",
    solution: (
      <>
        <p>First: 1 for the values 8, 6 and 9, and NULL for the others. So 3. Second: every row gives 1 or 0, and neither is NULL. So all 6.</p>
        <p><strong>Check:</strong> with SUM in place of COUNT, both columns would give 3.</p>
      </>
    ),
  },
  {
    id: "so-c3", band: 3,
    statement: <>T has 10 rows, and 4 of them have NULL in <code>x</code>. <code>AVG(x)</code> gives 6. Then you run <code>UPDATE T SET x = 0 WHERE x IS NULL</code>. What does <code>AVG(x)</code> give now, and what does{" "}
      <code>COUNT(x)</code> give?</>,
    hints: [<span key="1">You don&rsquo;t know the values, but you know their sum.</span>, <span key="2">The sum stays the same. What do you divide by now?</span>],
    answer: r`3.6,\ \ 10`, verify: "3.6, 10",
    technique: "go back from the average to the sum",
    solution: (
      <>
        <p>Sum: <code>6 × 6 = 36</code>. The four zeros don&rsquo;t change it, and now they count: <code>36 / 10 = 3.6</code>.</p>
        <p><strong>Check:</strong> filling with the average, 6, would leave the average alone.</p>
      </>
    ),
  },
  {
    id: "so-c4", band: 3, many: true,
    statement: <><code>a</code> and <code>b</code> may be NULL. Which conditions always keep exactly the same rows as <code>NOT (a = 1 OR b = 2)</code>?</>,
    hints: [<span key="1">Does the rule for NOT in front of a bracket still work with three values?</span>, <span key="2">Test each option with a NULL in a, and b = 5.</span>],
    options: opts(<code>a &lt;&gt; 1 AND b &lt;&gt; 2</code>, <code>NOT (a = 1) AND NOT (b = 2)</code>, <code>(a &lt;&gt; 1 OR a IS NULL) AND (b &lt;&gt; 2 OR b IS NULL)</code>, <code>NOT (a = 1) OR NOT (b = 2)</code>),
    verify: "A, B",
    technique: "NOT turns OR into AND, also with unknown",
    solution: (
      <>
        <p>A and B are the same bracket with the NOT moved in, and that works with three values as well.</p>
        <p><strong>C</strong> lets rows with NULL in, and the original doesn&rsquo;t: <code>unknown OR false</code> is unknown. <strong>D</strong> forgot to turn OR into AND.</p>
        <p><strong>Check:</strong> C is what you&rsquo;d write if you <em>want</em> the rows with NULL.</p>
      </>
    ),
  },
];
