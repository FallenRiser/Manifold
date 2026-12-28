import { MathBlock, M } from "@/components/Math";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>Read a nested query from the inside. The inner one gives a single number here. Then the outer one compares each row with it.</>}
        steps={[
          { do: <>The inner query runs first and gives a single number, the average.</>, math: r`\frac{5 + 12 + 8 + 3 + 12}{5} = \frac{40}{5} = 8` },
          { do: <>The outer one: which runs are longer than 8? The two of 12.</>, math: r`2` },
        ]}
        check={<>The run of exactly 8 isn’t <strong>above</strong> 8. With <code>{">="}</code> there would be 3. And you couldn’t write <code>{"WHERE km > AVG(km)"}</code>, because WHERE runs before any average exists.</>}
      />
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
      <Solve
        idea={<><code>IN</code> asks: does the value appear in the list? <code>NOT IN</code> asks for the opposite. The list may have repeats, that changes nothing: each member passes once or not at all.</>}
        steps={[
          { do: <>The list of the inner query.</>, math: r`1, \ 1, \ 3, \ 4, \ 3` },
          { do: <>In the list: 1, 3 and 4, so Ada, Cy and Di.</>, math: r`3` },
          { do: <>Not in it: 2 and 5, so Bob and Eve.</>, math: r`2` },
        ]}
        check={<>Together 5, all members. That’s only so because the list has no NULL. And a join in place of IN would give Ada and Cy twice each.</>}
      />
    ),
  },
  {
    id: "sn-a3", band: 1, many: true,
    statement: <>The inner query gives some values, and none of them is NULL. Which pairs always mean the same?</>,
    options: opts(<><code>x &gt; ALL (…)</code> and &ldquo;x is greater than the largest&rdquo;</>, <><code>x = ANY (…)</code> and <code>x IN (…)</code></>, <><code>x &lt;&gt; ANY (…)</code> and <code>x NOT IN (…)</code></>, <><code>x &lt;&gt; ALL (…)</code> and <code>x NOT IN (…)</code></>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<><code>ALL</code> is a long “and”: the comparison must hold with <strong>every</strong> value. <code>ANY</code> is a long “or”: with <strong>at least one</strong>. So write them out for a short list such as 1, 2.</>}
        choices={[
          <>Greater than 1 and greater than 2 means greater than the largest.</>,
          <>“Equal to at least one of the list” and “in the list” say the same. So the two conditions always agree.</>,
          <>Different from 1 <strong>or</strong> different from 2. That’s true for every x.</>,
          <>Different from 1 <strong>and</strong> different from 2. That’s “not in the list”.</>,
        ]}
        right="A, B, D"
        check={<>For C take x = 1: it’s different from 2, so <code>{"<> ANY"}</code> is true. But 1 is in the list, so <code>NOT IN</code> is false. The two look alike and mean something quite different.</>}
      />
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
      <Solve
        idea={<><code>UNION</code> puts two results together as a <strong>set</strong>: every row once. <code>UNION ALL</code> simply writes them one below the other, repeats and all.</>}
        steps={[
          { do: <>The different values of 1, 2, 2, 3 and 2, 3, 5.</>, math: r`1, \ 2, \ 3, \ 5 \quad\Rightarrow\quad 4` },
          { do: <><code>UNION ALL</code> keeps every row of both tables.</>, math: r`4 + 3 = 7` },
        ]}
        check={<>Notice that UNION also merges the two 2s that both stood in A. It doesn’t only remove what’s double <strong>between</strong> the tables. Removing repeats takes work, so use <code>UNION ALL</code> if you know there are none.</>}
      />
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
      <Solve
        idea={<><code>EXISTS</code> asks: does the inner query give <strong>at least one</strong> row? It’s a yes or no for each city. The inner query uses <code>c.city</code> from outside, so it’s run again for each city.</>}
        steps={[
          { do: <>For each city, look whether there’s at least one hotel with more than 3 stars.</>, why: <><RowTable cols="city stars result" rows="Pune 4,_5 yes | Goa 3 no | Delhi 5 yes | Agra none no" /><MathBlock tight>{r`2`}</MathBlock></> },
        ]}
        check={<>Pune has two such hotels and appears once: EXISTS doesn’t multiply rows, a join would. And Goa’s hotel has exactly 3 stars, which isn’t more than 3.</>}
      />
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
      <Solve
        idea={<>The inner query depends on the row outside: it’s the average of <strong>this person’s</strong> department. Such a query is called <strong>correlated</strong>. Think of it as run once for each employee. By hand it’s quicker to work out each department once.</>}
        steps={[
          { do: <>For each department, work out the average of its own people.</>, why: <><RowTable cols="dept pays average" rows="it 60,_80,_100 80 | hr 50,_70 60 | law 90 90" /></> },
          { do: <>Who earns at least their own average? In it: 80 and 100. In hr: 70. In law: 90.</>, math: r`2 + 1 + 1 = 4` },
        ]}
        check={<>With <code>{">"}</code> in place of <code>{">="}</code>, employee 2 (exactly 80) and employee 6 (alone, so equal to the average) would drop out. That leaves 2.</>}
      />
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
      <Solve
        idea={<>The list of the inner query is 1, NULL, 3, 1. <code>NOT IN</code> means: different from <strong>every</strong> value in it. “Different from NULL” is unknown. So the whole can never be true. <code>NOT EXISTS</code> looks for a fitting row instead, and NULL simply fits nobody.</>}
        steps={[
          { do: <>Pen (1) and bag (3) are in the list, so false. For pad (2) and cup (4): different from 1 and 3, but unknown for the NULL. Unknown doesn’t pass.</>, math: r`0` },
          { do: <>Second query: for which items is there no sale? Pad and cup.</>, math: r`2` },
        ]}
        check={<>One sale without an item is enough to empty the first result. And there’s no error message. So prefer <code>NOT EXISTS</code>, or remove the NULLs in the inner query.</>}
      />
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
      <Solve
        idea={<>The danger is a NULL in the list of <code>NOT IN</code>. So for each query ask: what does it do with an order whose customer is NULL?</>}
        choices={[
          <>For each customer it looks for an order with exactly this customer. An order with NULL fits nobody, so it changes nothing.</>,
          <>The inner query throws the NULLs away before anything is compared. So the list has only real values, and <code>NOT IN</code> works.</>,
          <>One NULL in the list, and the condition is never true. The result is empty.</>,
          <>All ids, minus those in Orders. A NULL takes away nothing that you need.</>,
        ]}
        right="A, B, D"
        check={<>C works in every test until the first order without a customer arrives. That makes it so dangerous. And the question says <strong>any data</strong>, so it has to survive that case.</>}
      />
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
      <Solve
        idea={<>“How many rows are above me?” gives a rank. The first query counts <strong>rows</strong> above, the second counts <strong>different values</strong> above. With ties, that’s not the same.</>}
        steps={[
          { do: <>Work it out: above 9 there’s nothing. Above 7 stand two rows with 9, one different value. Above 5 stand 9, 9 and 7, two different values.</>, why: <><RowTable cols="id x rowsabove valuesabove" rows="1 9 0 0 | 2 7 2 1 | 3 9 0 0 | 4 5 3 2" /></> },
          { do: <>Fewer than 2 rows above: the two 9s.</>, math: r`2` },
          { do: <>Fewer than 2 values above: the two 9s and the 7.</>, math: r`3` },
        ]}
        check={<>In words: the first gives the places 1 and 2, and the two 9s share them. The second gives everyone with one of the <strong>two highest values</strong>. Before you write such a query, decide which one is meant.</>}
      />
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
      <Solve
        idea={<>A query in <code>FROM</code> makes a table that you can use like any other. Here it has one row for each shop. The outer query then works out the average and the largest of <strong>its</strong> column.</>}
        steps={[
          { do: <>The inner query makes a small table: each shop with its number of rows.</>, why: <><RowTable cols="shop n" rows="north 3 | south 2 | west 1" /></> },
          { do: <>The outer one works only on that small table.</>, math: r`\frac{3 + 2 + 1}{3} = 2, \qquad \max = 3` },
        ]}
        check={<>Why not write <code>AVG(COUNT(*))</code>? Two aggregates one after the other need two levels: first count within shops, then average over shops. Each level is a query of its own.</>}
      />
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
      <Solve
        idea={<>Read the double NOT EXISTS from the inside. Innermost: “this student takes this course”. With NOT EXISTS around it: “a required course that they <strong>don’t</strong> take”. And once more NOT EXISTS: “there’s no such course”. So: students who take <strong>every</strong> required course.</>}
        steps={[
          { do: <>Required are sql and logic. Art isn’t.</> },
          { do: <>For each student, look for a required course that’s missing.</>, why: <><RowTable cols="student sql logic missing" rows="Ada yes yes nothing | Bob yes no logic | Cy yes yes nothing | Di no no both" /><MathBlock tight>{r`2`}</MathBlock></> },
        ]}
        check={<>That Ada doesn’t take art does no harm, because the middle query only looks at required courses. SQL has no “for all”, so you say it as “there’s none that’s missing”. It’s the division from algebra.</>}
      />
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
      <Solve
        idea={<><code>{"> ALL"}</code> means greater than <strong>every</strong> value, so greater than the largest. <code>{"> ANY"}</code> means greater than <strong>at least one</strong>, so greater than the smallest. Find the two ends of S first.</>}
        steps={[
          { do: <>The largest in S is 8. Which x are above it?</>, math: r`9 \quad\Rightarrow\quad 1` },
          { do: <>The smallest in S is 3. Which x are above it?</>, math: r`5, \ 7, \ 9 \quad\Rightarrow\quad 3` },
        ]}
        check={<>5 also stands in S. That doesn’t matter: for ANY it’s enough that 5 is greater than 3.</>}
      />
    ),
  },
  {
    id: "sn-b8", band: 2, many: true,
    statement: <>The inner query <code>(SELECT y FROM S)</code> gives no row at all, and <code>x</code> is 5. Which conditions are true?</>,
    options: opts(<code>x &gt; ALL (SELECT y FROM S)</code>, <code>x &gt; ANY (SELECT y FROM S)</code>, <code>EXISTS (SELECT y FROM S)</code>, <code>x NOT IN (SELECT y FROM S)</code>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>The list is <strong>empty</strong>. Then “for every value in it” is true, because nothing can break it. And “for at least one value” is false, because there is none. So translate each condition into “every” or “at least one”.</>}
        choices={[
          <><code>{"> ALL"}</code> asks: is there any value that x doesn’t beat? In an empty list there’s none. So the condition is true.</>,
          <><code>{"> ANY"}</code> needs at least one value that’s smaller than x. An empty list has no value at all, so the condition is false.</>,
          <><code>EXISTS</code> asks whether there’s at least one row. There’s none, so it’s false.</>,
          <><code>NOT IN</code> asks: is x different from every value in the list? The list is empty, so there’s no value that could be equal to 5. The condition is true.</>,
        ]}
        right="A, D"
        check={<>A trap: <code>{"x > (SELECT MAX(y) FROM S)"}</code> looks like A but isn’t the same here. The largest of nothing is NULL, so that comparison is unknown, and the row drops out.</>}
      />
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
      <Solve
        idea={<>Read it as a sentence: “songs for which there’s <strong>no longer song</strong> on the same album”. So these are the longest songs of each album, and if several share the first place, all of them.</>}
        steps={[
          { do: <>For each album find the longest time, and count how many songs have it.</>, why: <><RowTable cols="album seconds longest number" rows="a 200,_240,_240 240 2 | b 180 180 1 | c 210,_190,_150 210 1 | d 300,_300,_300 300 3" /><MathBlock tight>{r`2 + 1 + 1 + 3 = 7`}</MathBlock></> },
        ]}
        check={<><code>GROUP BY album</code> with MAX would give 4 rows, one for each album, but it couldn’t tell you <strong>which</strong> songs they are. This pattern can: it keeps the whole row.</>}
      />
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
      <Solve
        idea={<><code>WITH</code> gives a query a name, and then you use it like a table, here even twice. So first make the table Total. Then take the average of <strong>its</strong> column, and compare.</>}
        steps={[
          { do: <>First add up the amounts of each shop.</>, why: <><RowTable cols="shop t" rows="north 14 | south 6 | west 13" /></> },
          { do: <>The average of the three totals.</>, math: r`\frac{14 + 6 + 13}{3} = \frac{33}{3} = 11` },
          { do: <>Compare each total with the average, 11. North and west are above it.</>, math: r`2` },
        ]}
        check={<>Careful, the average <strong>sale</strong> is something else: <M>{r`33/7 \approx 4.7`}</M>. Here shops are compared with the average <strong>shop</strong>.</>}
      />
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
      <Solve
        idea={<>“No mark below 5” can only be broken by a mark below 5. Students without any mark can’t break it, so they belong in. So start from <strong>all</strong> students, and take away those with a bad mark.</>}
        choices={[
          <>No row with a mark below 5. Students without marks pass.</>,
          <>The list has everybody with a bad mark. All others pass. It’s safe, because there are no NULLs.</>,
          <>It starts from Result. Students without marks don’t appear there at all.</>,
          <>One good mark is enough here. Someone with a 9 and a 2 gets in, and those without marks don’t.</>,
        ]}
        right="A, B"
        check={<>If students without marks should <strong>not</strong> count, C would be the right one. So the small sentence about them decides. In practice, ask before you write the query.</>}
      />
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
      <Solve
        idea={<>Each counting subquery gives a rank. “Fewer than 5 values are larger” means: among the 5 <strong>largest</strong>. “Fewer than 10 are smaller” means: among the 10 <strong>smallest</strong>. Number the places from below, 1 to 12.</>}
        steps={[
          { do: <>Sorted from the smallest to the largest of 12 rows, the 5 largest are</>, math: r`\text{places } 8 \text{ to } 12` },
          { do: <>In the same order, the 10 smallest are</>, math: r`\text{places } 1 \text{ to } 10` },
          { do: <>Both conditions must hold. So keep the places that are in both lists.</>, math: r`8, \ 9, \ 10 \quad\Rightarrow\quad 3` },
        ]}
        check={<>Together the two groups cover all 12 places, so the overlap is <M>{r`5 + 10 - 12 = 3`}</M>. That’s the counting rule for overlapping sets again.</>}
      />
    ),
  },
];
