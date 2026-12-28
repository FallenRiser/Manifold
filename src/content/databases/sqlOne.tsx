import { MathBlock, M } from "@/components/Math";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<><code>WHERE</code> goes through the table row by row and keeps the rows for which the condition is true. <code>SELECT</code> then decides which columns you see. SQL keeps equal rows, unless you write <code>DISTINCT</code>.</>}
        steps={[
          { do: <>First query: both conditions must hold.</>, why: <><RowTable cols="id year price result" rows="1 1998 12 too_old | 2 2005 18 yes | 3 2011 25 too_dear | 4 2003 9 yes | 5 2019 14 yes" /><MathBlock tight>{r`3`}</MathBlock></> },
          { do: <>Second query: more than 10 cost the books 1, 2, 3 and 5. Their kinds:</>, math: r`\text{crime, crime, poetry, crime}` },
          { do: <><code>DISTINCT</code> shows each kind only once, and there are two kinds.</>, math: r`2` },
        ]}
        check={<>Without <code>DISTINCT</code> the second query gives 4 rows. The travel book costs 9, so its kind doesn’t appear at all.</>}
      />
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
      <Solve
        idea={<>In a <code>LIKE</code> pattern, <code>%</code> stands for any number of letters, <strong>also none</strong>. And <code>_</code> stands for <strong>exactly one</strong> letter. Everything else must be there as written.</>}
        steps={[
          { do: <><code>An%</code>: begins with An, and then anything.</>, why: <><RowTable cols="name fits" rows="Ana yes | Nina no | Anan yes | Hana no | An yes | Dana no" /><MathBlock tight>{r`3`}</MathBlock></> },
          { do: <><code>_an%</code>: one letter, then an, then anything.</>, why: <><RowTable cols="name fits" rows="Ana no | Nina no | Anan no | Hana yes | An no | Dana yes" /><MathBlock tight>{r`2`}</MathBlock></> },
        ]}
        check={<>Why does An fit the first? Because <code>%</code> may be empty. Why doesn’t Anan fit the second? Its second letter is n, and an a would be needed there.</>}
      />
    ),
  },
  {
    id: "so-a3", band: 1, many: true,
    statement: <>Which conditions keep the rows in which <code>price</code> is NULL?</>,
    options: opts(<code>price IS NULL</code>, <code>price = NULL</code>, <code>price &lt;&gt; 5</code>, <code>NOT (price IS NOT NULL)</code>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>NULL means “unknown”. Every <strong>comparison</strong> with it gives unknown, and WHERE keeps only what’s <strong>true</strong>. Only <code>IS NULL</code> and <code>IS NOT NULL</code> ask directly whether something is missing, and they always answer true or false.</>}
        choices={[
          <><code>IS NULL</code> is made for exactly this question. For a row without a price it’s true, so the row stays.</>,
          <>A comparison with NULL is neither true nor false, it’s unknown. Even “NULL = NULL” is. <code>WHERE</code> keeps only what’s true, so these rows are dropped.</>,
          <>“Is the unknown price different from 5?” Nobody can say, so it’s unknown. The rows are dropped.</>,
          <>For a NULL price, <code>price IS NOT NULL</code> is false. The NOT in front makes it true, so the rows stay.</>,
        ]}
        right="A, D"
        check={<>B never keeps any row at all, whatever is in the table. It’s one of the most common slips, and there’s no error message.</>}
      />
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
      <Solve
        idea={<>Three ways to count. <code>COUNT(*)</code> counts rows. <code>COUNT(x)</code> counts the values that aren’t NULL. <code>COUNT(DISTINCT x)</code> counts the <strong>different</strong> values that aren’t NULL.</>}
        steps={[
          { do: <>The column x is 4, NULL, 4, 7, NULL, 9, 7. Rows:</>, math: r`7` },
          { do: <><code>COUNT(x)</code> leaves out the two rows in which x is NULL:</>, math: r`7 - 2 = 5` },
          { do: <>Different ones: 4, 7 and 9.</>, math: r`3` },
        ]}
        check={<>NULL isn’t counted as a value of its own in the last one. So the difference between the first two numbers tells you how many values are missing.</>}
      />
    ),
  },
  {
    id: "so-a5", band: 1, many: true,
    statement: <>Which are true about the order in which a query runs?</>,
    options: opts(<>WHERE runs before SELECT.</>, <>ORDER BY runs after SELECT.</>, <>HAVING runs before GROUP BY.</>, <>LIMIT runs last.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>You write a query beginning with SELECT, but it <strong>runs</strong> in another order: FROM, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT. Many errors come from forgetting this.</>}
        choices={[
          <>First the rows are chosen, and only then are the columns worked out. That’s why WHERE can’t use a new name from SELECT.</>,
          <>First the rows are chosen and grouped, then SELECT works out the columns, and only then is the result sorted. That’s why ORDER BY may use a name that was given in SELECT.</>,
          <>HAVING tests whole groups. So the groups have to be made first, and GROUP BY runs before it.</>,
          <>Only when everything is sorted does it make sense to cut off.</>,
        ]}
        right="A, B, D"
        check={<>B explains why you can sort by a name that you invent in SELECT, and A why you can’t use that name in WHERE: at that moment it doesn’t exist yet.</>}
      />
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
      <Solve
        idea={<><code>AVG(x)</code> leaves the NULLs out completely: it divides the sum by the number of <strong>known</strong> values. The second expression divides by the number of <strong>rows</strong>. That’s a different question.</>}
        steps={[
          { do: <>The sum of the known values.</>, math: r`4 + 8 + 12 = 24` },
          { do: <>Divided by the 3 known ones.</>, math: r`\frac{24}{3} = 8` },
          { do: <>The second one divides by all 5 rows, as if the two unknown values were 0.</>, math: r`\frac{24}{5} = 4.8` },
        ]}
        check={<>The second is what you’d get by treating NULL as 0. Which one is right depends on what NULL means: “not measured”, or “nothing sold”. And why the <code>1.0</code>? Many databases cut 24 / 5 down to 4 if both numbers are whole.</>}
      />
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
      <Solve
        idea={<><code>NOT IN (1, 2)</code> is short for “x ≠ 1 <strong>and</strong> x ≠ 2”. If one part is unknown, the “and” can never become true. So a NULL, in the column or in the list, needs care.</>}
        steps={[
          { do: <>First query. Go through the rows: 1 and 2 are in the list. 3 is different from both. For NULL it’s unknown.</>, math: r`1` },
          { do: <>Second query: x ≠ 1 and x ≠ NULL. The second part is unknown for every row. So it’s never true.</>, math: r`0` },
        ]}
        check={<>The other way round is fine: <code>x IN (1, NULL)</code> finds the row with 1, because in an “or” a single true is enough. So NULL is only poison for the <code>NOT</code>.</>}
      />
    ),
  },
  {
    id: "so-b3", band: 2, many: true,
    statement: <><code>x</code> is NULL. Which conditions are <em>unknown</em>?</>,
    options: opts(<code>x &gt; 3 OR 1 = 1</code>, <code>x &gt; 3 AND 1 = 0</code>, <code>NOT (x &gt; 3)</code>, <code>x = x</code>),
    verify: "C, D",
    solution: (
      <Solve
        idea={<>With NULL there are three answers: true, false, unknown. For AND and OR ask: <strong>could the missing value still change the result?</strong> If not, the result is known. If so, it’s unknown.</>}
        choices={[
          <>The second half is true, and one true is enough for an “or”. True.</>,
          <>The second half is false, and one false decides an “and”. False.</>,
          <><code>{"x > 3"}</code> is unknown, and the opposite of unknown is unknown.</>,
          <>You compare two unknown values. Unknown, though it looks so obvious.</>,
        ]}
        right="C, D"
        check={<>Put two different numbers in for x, say 1 and 10. In A you get true both times, in B false both times. In C you get two different answers. Only D breaks this test: SQL doesn’t notice that it’s twice the same value.</>}
      />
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
      <Solve
        idea={<>An UPDATE first works out <strong>all</strong> right sides with the <strong>old</strong> row. Then it writes everything at once. So the order of the assignments doesn’t matter.</>}
        steps={[
          { do: <>Write down the row as it was before the update. Both right sides use these values.</>, math: r`a = 1, \quad b = 5` },
          { do: <>The right sides: a gets the old b, and b gets the old a.</>, math: r`a = 5, \quad b = 1` },
        ]}
        check={<>So the two values swap. In Python, <code>a = b</code> and then <code>b = a</code> would give 5 and 5, because the second line sees the new a. SQL works like Python’s <code>a, b = b, a</code>.</>}
      />
    ),
  },
  {
    id: "so-b5", band: 2, many: true,
    statement: <>In <code>T(id, x, y)</code>, <code>id</code> is the primary key. Which queries never give two equal rows?</>,
    options: opts(<code>SELECT id FROM T</code>, <code>SELECT x, y FROM T</code>, <code>SELECT DISTINCT x FROM T</code>, <code>SELECT id, x FROM T</code>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>A key never repeats. So if the key is among the columns you select, no two rows of the result can be equal. Without it, repeats are possible, unless <code>DISTINCT</code> removes them.</>}
        choices={[
          <><code>id</code> is the primary key, so no value comes twice. If you select only the key, no two rows of the result can be equal.</>,
          <>Without the id, two rows can have the same x and the same y. Nothing in the table forbids that.</>,
          <><code>DISTINCT</code> compares the rows of the result and removes every repeat. So no two are equal.</>,
          <>The key is in it. Rows with the same x still differ in the id.</>,
        ]}
        right="A, C, D"
        check={<>So <code>SELECT DISTINCT id</code> only costs time: the database looks for repeats that can’t be there. And for B the rows (1, 7, 7) and (2, 7, 7) are enough.</>}
      />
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
      <Solve
        idea={<><code>ORDER BY score DESC, name</code>: first by score, the highest first. Only where scores are <strong>equal</strong> does the name decide. Then <code>OFFSET 1</code> skips the first row, and <code>LIMIT 2</code> takes the next two.</>}
        steps={[
          { do: <>Sort by score, the highest first, and by name where two scores are equal.</>, why: <><RowTable cols="place name score id" rows="1 Ada 95 2 | 2 Ana 70 4 | 3 Bob 70 1 | 4 Di 70 5 | 5 Eve 60 3" /></> },
          { do: <><code>OFFSET 1</code> skips the first row, and <code>LIMIT 2</code> takes the next two.</>, math: r`4, \ 1` },
        ]}
        check={<><code>DESC</code> belongs only to the score. The names are sorted upwards, as usual. And without the second sort column, the order of the three with 70 would be up to the database, and the answer could change from day to day.</>}
      />
    ),
  },
  {
    id: "so-b7", band: 2, many: true,
    statement: <>No row of T has <code>x &gt; 1000</code>. What happens with <code>SELECT COUNT(*), SUM(x), MAX(x) FROM T WHERE x &gt; 1000</code>?</>,
    options: opts(<>COUNT(*) gives 0.</>, <>SUM(x) gives 0.</>, <>MAX(x) gives NULL.</>, <>The result has exactly one row.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>An aggregate without GROUP BY makes <strong>one row</strong> out of everything, even out of nothing. But what’s the sum of nothing? In mathematics 0. In SQL it’s NULL, just like the largest of nothing. Only COUNT has a number ready.</>}
        choices={[
          <><code>COUNT(*)</code> counts the rows that are left, and none is left. So it gives 0, a real number.</>,
          <>With nothing to add up, you might expect 0. But SQL’s rule is that SUM, MAX, MIN and AVG of no values give NULL.</>,
          <>There’s no largest value among no values at all. So SQL gives NULL, which says “unknown”.</>,
          <>Without GROUP BY, all rows form one single group, even if it’s empty. One group gives one row, here with 0, NULL and NULL.</>,
        ]}
        right="A, C, D"
        check={<>If you want the 0, write <code>COALESCE(SUM(x), 0)</code>: that takes the first value that isn’t NULL. With a GROUP BY it would be different: no rows, no groups, so an empty result.</>}
      />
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
      <Solve
        idea={<>AND binds tighter than OR, just as × binds tighter than +. So without brackets, <code>a = 1 OR a = 2 AND b = 3</code> means “a = 1, <strong>or</strong> (a = 2 and b = 3)”.</>}
        steps={[
          { do: <>First query: a = 1 with any b, and the row (2, 3).</>, math: r`3 + 1 = 4` },
          { do: <>Second query: b must be 3, and a is 1 or 2.</>, math: r`(1, 3), \ (2, 3) \quad\Rightarrow\quad 2` },
        ]}
        check={<>The rows (1, 1) and (1, 2) are the difference. Whenever you mix AND and OR, write brackets, even where you don’t need them. Then nobody has to remember the rule.</>}
      />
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
      <Solve
        idea={<>Every row lands in one of <strong>three</strong> groups: the condition is true, false or unknown. <code>NOT</code> swaps true and false, but unknown stays unknown. So the two queries together miss exactly the rows with NULL.</>}
        steps={[
          { do: <>Take the rows that are true and those that are false away from all rows. The rest is unknown.</>, math: r`50 - 17 - 25 = 8` },
          { do: <>The OR collects the true ones and the false ones.</>, math: r`17 + 25 = 42` },
        ]}
        check={<>In mathematics “P or not P” is always true. In SQL it isn’t. You can use that as a quick test for missing values in a table you don’t know: count with a condition, count with its opposite, and compare with all rows.</>}
      />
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
      <Solve
        idea={<><code>CASE WHEN … END</code> gives a value for each row. <strong>Without</strong> ELSE it gives NULL where the condition fails. And <code>COUNT(…)</code> counts everything that isn’t NULL, whatever the value is. A 0 counts too.</>}
        steps={[
          { do: <>For each row, see what the two versions of <code>CASE</code> give.</>, why: <><RowTable cols="x first second" rows="3 NULL 0 | 8 1 1 | 6 1 1 | NULL NULL 0 | 9 1 1 | 2 NULL 0" /></> },
          { do: <><code>COUNT</code> counts everything that isn’t NULL. And a 0 isn’t NULL.</>, math: r`3, \qquad 6` },
        ]}
        check={<>With <code>SUM</code> in place of COUNT, both would give 3, because the zeros add nothing. So: COUNT without ELSE, or SUM with ELSE 0. The mixture in the second column is a mistake that’s easy to overlook.</>}
      />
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
      <Solve
        idea={<>AVG ignores NULLs. As soon as you write 0 in their place, those rows count. The sum stays the same, but it’s divided by more rows. So the average falls.</>}
        steps={[
          { do: <>6 known values with the average 6.</>, math: r`6 \cdot 6 = 36` },
          { do: <>Four zeros don’t change the sum, and now all 10 rows count.</>, math: r`\frac{36}{10} = 3.6` },
          { do: <>With the zeros, every row has a value. So <code>COUNT</code> gives</>, math: r`10` },
        ]}
        check={<>If you’d filled in the average, 6, instead, then <M>{r`36 + 4 \cdot 6 = 60`}</M> and <M>{r`60/10 = 6`}</M>: the average stays. But then you’ve invented four values, and the spread looks smaller than it is.</>}
      />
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
      <Solve
        idea={<>To move a NOT into a bracket, turn OR into AND and negate each part. That works with three values as well. Then test with NULL: where the original is unknown, the others must not be <strong>true</strong>.</>}
        choices={[
          <><code>{"a <> 1"}</code> and <code>NOT (a = 1)</code> are the same, also for NULL (both unknown).</>,
          <>A NOT in front of an OR turns both parts round and makes an AND of the OR. That’s exactly what stands here.</>,
          <>For a = NULL and b = 5 it’s true. The original is “NOT (unknown or false)”, so unknown. The row is kept here and dropped there.</>,
          <>The OR should have become an AND. For a = 1 and b = 5 it’s true, and the original is false.</>,
        ]}
        right="A, B"
        check={<>C is what you’d write if you <strong>want</strong> the rows with NULL. So it isn’t bad, it’s another question. In practice you nearly always have to decide this on purpose.</>}
      />
    ),
  },
];
