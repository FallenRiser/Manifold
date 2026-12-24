import { RowTable, Tables } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/nested-queries. scripts/alg_cases/sqlnest.py loads each problem's tables
// into SQLite and runs the query that is shown. ANY and ALL, which SQLite lacks, are worked out in Python.
const r = String.raw;

export const SQL_NESTED_PROBLEMS: Problem[] = [
  {
    id: "sn-a1", band: 1,
    statement: (
      <>
        How many rows does it give?
        <RowTable name="Run" cols="id* km" rows="1 5 | 2 12 | 3 8 | 4 3 | 5 12" />
      </>
    ),
    code: `SELECT id FROM Run
WHERE km > (SELECT AVG(km) FROM Run)`,
    answer: "2", verify: "2",
    solution: (
      <>
        <p>The average is <code>40 / 5 = 8</code>. Above it: the two runs of 12.</p>
        <p><strong>Check:</strong> the run of exactly 8 isn&rsquo;t above.</p>
      </>
    ),
  },
  {
    id: "sn-a2", band: 1,
    statement: (
      <>
        How many rows does each query give?
        <Tables>
          <RowTable name="Member" cols="id* name" rows="1 Ada | 2 Bob | 3 Cy | 4 Di | 5 Eve" />
          <RowTable name="Visit" cols="member day" rows="1 mon | 1 tue | 3 mon | 4 wed | 3 fri" />
        </Tables>
      </>
    ),
    code: `SELECT name FROM Member WHERE id IN (SELECT member FROM Visit);
SELECT name FROM Member WHERE id NOT IN (SELECT member FROM Visit)`,
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <>
        <p>Members 1, 3 and 4 have visited, and 2 and 5 haven&rsquo;t.</p>
        <p><strong>Check:</strong> IN gives each member once. A join with Visit would give Ada and Cy twice.</p>
      </>
    ),
  },
  {
    id: "sn-a3", band: 1, many: true,
    statement: <>The inner query gives some values, and none of them is NULL. Which pairs always mean the same?</>,
    options: opts(<><code>x &gt; ALL (…)</code> and &ldquo;x is greater than the largest&rdquo;</>, <><code>x = ANY (…)</code> and <code>x IN (…)</code></>, <><code>x &lt;&gt; ANY (…)</code> and <code>x NOT IN (…)</code></>, <><code>x &lt;&gt; ALL (…)</code> and <code>x NOT IN (…)</code></>),
    verify: "A, B, D",
    solution: (
      <>
        <p>ALL is a long &ldquo;and&rdquo;, and ANY a long &ldquo;or&rdquo;.</p>
        <p><strong>C:</strong> <code>x &lt;&gt; ANY</code> means that x differs from <em>at least one</em> of them. With two different values in the list, that&rsquo;s true for every x.</p>
        <p><strong>Check:</strong> take the list 1, 2 and x = 1. It differs from 2, and it is in the list.</p>
      </>
    ),
  },
  {
    id: "sn-a4", band: 1,
    statement: (
      <>
        How many rows does each query give?
        <Tables>
          <RowTable name="A" cols="x" rows="1 | 2 | 2 | 3" />
          <RowTable name="B" cols="x" rows="2 | 3 | 5" />
        </Tables>
      </>
    ),
    code: `SELECT x FROM A UNION SELECT x FROM B;
SELECT x FROM A UNION ALL SELECT x FROM B`,
    answer: r`4,\ \ 7`, verify: "4, 7",
    solution: (
      <>
        <p>The different values are 1, 2, 3 and 5. UNION ALL puts the 4 and the 3 rows one below the other.</p>
        <p><strong>Check:</strong> UNION also merges the two 2s that were both in A.</p>
      </>
    ),
  },
  {
    id: "sn-a5", band: 1,
    statement: (
      <>
        How many rows does it give?
        <Tables>
          <RowTable name="City" cols="city*" rows="Pune | Goa | Delhi | Agra" />
          <RowTable name="Hotel" cols="id* city stars" rows="1 Pune 4 | 2 Pune 5 | 3 Goa 3 | 4 Delhi 5" />
        </Tables>
      </>
    ),
    code: `SELECT c.city FROM City c
WHERE EXISTS (SELECT * FROM Hotel h
              WHERE h.city = c.city AND h.stars > 3)`,
    answer: "2", verify: "2",
    solution: (
      <>
        <p>Pune and Delhi have a hotel with more than 3 stars. Goa has only one with 3, and Agra has none.</p>
        <p><strong>Check:</strong> Pune has two such hotels and appears once. EXISTS doesn&rsquo;t multiply rows.</p>
      </>
    ),
  },
  {
    id: "sn-b1", band: 2,
    statement: (
      <>
        How many rows does it give?
        <RowTable name="Emp" cols="id* dept pay" rows="1 it 60 | 2 it 80 | 3 it 100 | 4 hr 50 | 5 hr 70 | 6 law 90" />
      </>
    ),
    code: `SELECT e.id FROM Emp e
WHERE e.pay >= (SELECT AVG(f.pay) FROM Emp f
                WHERE f.dept = e.dept)`,
    answer: "4", verify: "4",
    solution: (
      <>
        <p>Averages: it 80, hr 60, law 90. At least as much as their own: 2 and 3, then 5, then 6.</p>
        <p><strong>Check:</strong> with &gt; instead of &gt;=, employees 2 and 6 would drop out.</p>
      </>
    ),
  },
  {
    id: "sn-b2", band: 2,
    statement: (
      <>
        How many rows does each query give?
        <Tables>
          <RowTable name="Item" cols="id* name" rows="1 pen | 2 pad | 3 bag | 4 cup" />
          <RowTable name="Sale" cols="nr* item" rows="1 1 | 2 NULL | 3 3 | 4 1" />
        </Tables>
      </>
    ),
    code: `SELECT name FROM Item WHERE id NOT IN (SELECT item FROM Sale);
SELECT name FROM Item i
WHERE NOT EXISTS (SELECT * FROM Sale s WHERE s.item = i.id)`,
    answer: r`0,\ \ 2`, verify: "0, 2",
    solution: (
      <>
        <p>The list has a NULL, so NOT IN is never true. NOT EXISTS finds pad and cup.</p>
        <p><strong>Check:</strong> for the pen, NOT IN is false, and for the others unknown. Neither gets through WHERE.</p>
      </>
    ),
  },
  {
    id: "sn-b3", band: 2, many: true,
    statement: <>You want the ids of the customers without any order. In Orders, <code>customer</code> may be NULL. Which queries are right for any data?</>,
    options: opts(
      <code>SELECT id FROM Customer c WHERE NOT EXISTS (SELECT * FROM Orders o WHERE o.customer = c.id)</code>,
      <code>SELECT id FROM Customer WHERE id NOT IN (SELECT customer FROM Orders WHERE customer IS NOT NULL)</code>,
      <code>SELECT id FROM Customer WHERE id NOT IN (SELECT customer FROM Orders)</code>,
      <code>SELECT id FROM Customer EXCEPT SELECT customer FROM Orders</code>,
    ),
    verify: "A, B, D",
    solution: (
      <>
        <p>B removes the NULLs before they do harm. D is a set difference, and a NULL there takes away nothing that you need.</p>
        <p><strong>C</strong> gives nothing as soon as one order has no customer.</p>
        <p><strong>Check:</strong> C works in every test, until the first NULL arrives. That makes it so dangerous.</p>
      </>
    ),
  },
  {
    id: "sn-b4", band: 2,
    statement: (
      <>
        How many rows does each query give?
        <RowTable name="T" cols="id* x" rows="1 9 | 2 7 | 3 9 | 4 5" />
      </>
    ),
    code: `SELECT a.id FROM T a
WHERE (SELECT COUNT(*) FROM T b WHERE b.x > a.x) < 2;
SELECT a.id FROM T a
WHERE (SELECT COUNT(DISTINCT b.x) FROM T b WHERE b.x > a.x) < 2`,
    answer: r`2,\ \ 3`, verify: "2, 3",
    solution: (
      <>
        <p>Rows above: 0 for both 9s, 2 for the 7, 3 for the 5. So only the 9s have fewer than 2. <em>Different values</em> above: 0, 1 and 2. Now the 7 passes too.</p>
        <p><strong>Check:</strong> the first gives the places 1 and 2, and the two 9s share them. The second gives everyone with one of the two highest values.</p>
      </>
    ),
  },
  {
    id: "sn-b5", band: 2,
    statement: (
      <>
        Which two numbers does it give?
        <RowTable name="Sale" cols="id* shop" rows="1 north | 2 south | 3 north | 4 west | 5 north | 6 south" />
      </>
    ),
    code: `SELECT AVG(n), MAX(n)
FROM (SELECT shop, COUNT(*) AS n
      FROM Sale GROUP BY shop) AS PerShop`,
    answer: r`2,\ \ 3`, verify: "2, 3",
    solution: (
      <>
        <p>The inner table: north 3, south 2, west 1. Their average is 2, and the largest is 3.</p>
        <p><strong>Check:</strong> you can&rsquo;t write <code>AVG(COUNT(*))</code>. Two aggregates, one after the other, need two queries.</p>
      </>
    ),
  },
  {
    id: "sn-b6", band: 2,
    statement: (
      <>
        How many rows does it give?
        <Tables>
          <RowTable name="Student" cols="name*" rows="Ada | Bob | Cy | Di" />
          <RowTable name="Course" cols="course* must" rows="sql yes | art no | logic yes" />
          <RowTable name="Takes" cols="name* course*" rows="Ada sql | Ada logic | Bob sql | Bob art | Cy logic | Cy sql | Cy art" />
        </Tables>
      </>
    ),
    code: `SELECT s.name FROM Student s
WHERE NOT EXISTS (
  SELECT * FROM Course c
  WHERE c.must = 'yes' AND NOT EXISTS (
    SELECT * FROM Takes t
    WHERE t.name = s.name AND t.course = c.course))`,
    answer: "2", verify: "2",
    solution: (
      <>
        <p>Students who don&rsquo;t miss any required course. Required are sql and logic. Ada and Cy take both, Bob lacks logic, and Di lacks both.</p>
        <p><strong>Check:</strong> that Ada doesn&rsquo;t take art is fine. The middle query never looks at it.</p>
      </>
    ),
  },
  {
    id: "sn-b7", band: 2,
    statement: (
      <>
        How many rows does each query give?
        <Tables>
          <RowTable name="R" cols="x*" rows="2 | 5 | 7 | 9" />
          <RowTable name="S" cols="y*" rows="3 | 5 | 8" />
        </Tables>
      </>
    ),
    code: `SELECT x FROM R WHERE x > ALL (SELECT y FROM S);
SELECT x FROM R WHERE x > ANY (SELECT y FROM S)`,
    answer: r`1,\ \ 3`, verify: "1, 3",
    solution: (
      <>
        <p>Greater than all, so greater than 8: only 9. Greater than at least one, so greater than 3: 5, 7 and 9.</p>
        <p><strong>Check:</strong> &gt; ALL compares with the largest, and &gt; ANY with the smallest.</p>
      </>
    ),
  },
  {
    id: "sn-b8", band: 2, many: true,
    statement: <>The inner query <code>(SELECT y FROM S)</code> gives no row at all, and <code>x</code> is 5. Which conditions are true?</>,
    options: opts(<code>x &gt; ALL (SELECT y FROM S)</code>, <code>x &gt; ANY (SELECT y FROM S)</code>, <code>EXISTS (SELECT y FROM S)</code>, <code>x NOT IN (SELECT y FROM S)</code>),
    verify: "A, D",
    solution: (
      <>
        <p>Nothing in the list can break the rule in A, and nothing in it equals 5.</p>
        <p><strong>B</strong> and <strong>C</strong> need at least one row.</p>
        <p><strong>Check:</strong> here <code>x &gt; (SELECT MAX(y) FROM S)</code> isn&rsquo;t the same as A. The maximum of nothing is NULL, so that would be unknown.</p>
      </>
    ),
  },
  {
    id: "sn-c1", band: 3,
    statement: (
      <>
        How many rows does it give?
        <RowTable name="Song" cols="id* album seconds" rows="1 a 200 | 2 a 240 | 3 a 240 | 4 b 180 | 5 c 210 | 6 c 190 | 7 c 150 | 8 d 300 | 9 d 300 | 10 d 300" />
      </>
    ),
    code: `SELECT s.id FROM Song s
WHERE NOT EXISTS (SELECT * FROM Song t
                  WHERE t.album = s.album
                    AND t.seconds > s.seconds)`,
    hints: [<span key="1">Say the inner query for one song: is there a longer one, and where?</span>, <span key="2">So the outer query keeps the longest of each album. What about ties?</span>],
    answer: "7", verify: "7",
    technique: "“nobody is better” is the maximum of each group, ties included",
    solution: (
      <>
        <p>The longest songs of each album: a has two, b one, c one, d three. Together 7.</p>
        <p><strong>Check:</strong> <code>GROUP BY album</code> with MAX would give 4 rows, one for each album, and couldn&rsquo;t tell you which songs they are.</p>
      </>
    ),
  },
  {
    id: "sn-c2", band: 3,
    statement: (
      <>
        How many shops does it give? With how much is each compared?
        <RowTable name="Sale" cols="id* shop amount" rows="1 north 5 | 2 north 9 | 3 south 4 | 4 south 2 | 5 west 6 | 6 west 1 | 7 west 6" />
      </>
    ),
    code: `WITH Total AS (SELECT shop, SUM(amount) AS t
               FROM Sale GROUP BY shop)
SELECT shop FROM Total
WHERE t > (SELECT AVG(t) FROM Total)`,
    hints: [<span key="1">Write down the table Total. It has three rows.</span>, <span key="2">You don&rsquo;t need the totals for their average. What&rsquo;s the sum of all amounts, and how many shops are there?</span>],
    answer: r`2,\ \ 11`, verify: "2, 11",
    technique: "the average of the totals is the grand total over the number of groups",
    solution: (
      <>
        <p>Totals: north 14, south 6, west 13. Their average is <code>33 / 3 = 11</code>. Above it: north and west.</p>
        <p><strong>Check:</strong> the average <em>sale</em> is <code>33 / 7</code>. That would be another question.</p>
      </>
    ),
  },
  {
    id: "sn-c3", band: 3, many: true,
    statement: <>You want every student who has <em>no mark below 5</em>, and students without any mark belong to them. <code>Result(student, exam, mark)</code> has no NULLs. Which queries are right?</>,
    hints: [<span key="1">What happens in each query to a student without a row in Result?</span>, <span key="2">A join loses them. And &ldquo;has a mark of at least 5&rdquo; isn&rsquo;t the same as &ldquo;has none below 5&rdquo;.</span>],
    options: opts(
      <code>SELECT id FROM Student s WHERE NOT EXISTS (SELECT * FROM Result r WHERE r.student = s.id AND r.mark &lt; 5)</code>,
      <code>SELECT id FROM Student WHERE id NOT IN (SELECT student FROM Result WHERE mark &lt; 5)</code>,
      <code>SELECT student FROM Result GROUP BY student HAVING MIN(mark) &gt;= 5</code>,
      <code>SELECT id FROM Student s WHERE EXISTS (SELECT * FROM Result r WHERE r.student = s.id AND r.mark &gt;= 5)</code>,
    ),
    verify: "A, B",
    technique: "test each version with somebody who has no rows",
    solution: (
      <>
        <p>Both take away the students with a mark below 5, and start from all students. B is safe here, because there are no NULLs.</p>
        <p><strong>C</strong> starts from Result, so students without marks are missing. <strong>D</strong> also accepts someone with a 9 and a 2, and misses those without marks.</p>
        <p><strong>Check:</strong> if students without marks should <em>not</em> count, C would be the right one.</p>
      </>
    ),
  },
  {
    id: "sn-c4", band: 3,
    statement: <>T has 12 rows, all with different values of <code>x</code>. How many rows does this query give?</>,
    code: `SELECT a.x FROM T a
WHERE (SELECT COUNT(*) FROM T b WHERE b.x > a.x) < 5
  AND (SELECT COUNT(*) FROM T b WHERE b.x < a.x) < 10`,
    hints: [<span key="1">Sort the 12 values in your head. Which ones pass the first test?</span>, <span key="2">The 5 largest. And the second test: the 10 smallest. How many are in both?</span>],
    answer: "3", verify: "3",
    technique: "a count of larger values is a rank",
    solution: (
      <>
        <p>The 5 largest are the places 8 to 12 from below, and the 10 smallest the places 1 to 10. Both: 8, 9 and 10.</p>
        <p><strong>Check:</strong> <code>5 + 10 − 12 = 3</code>, since together they cover all 12.</p>
      </>
    ),
  },
];
