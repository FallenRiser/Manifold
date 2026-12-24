import { RowTable, Tables } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/joins-and-groups. scripts/alg_cases/sqljoin.py loads each problem's tables
// into SQLite and runs the query that is shown.
const r = String.raw;

export const SQL_JOIN_PROBLEMS: Problem[] = [
  {
    id: "sj-a1", band: 1,
    statement: (
      <>
        How many rows does each query give?
        <Tables>
          <RowTable name="A" cols="x a" rows="1 p | 2 q | 2 r | 3 s" />
          <RowTable name="B" cols="x b" rows="2 5 | 2 6 | 3 7 | 4 8" />
        </Tables>
      </>
    ),
    code: `SELECT a, b FROM A JOIN B ON A.x = B.x;
SELECT a, b FROM A LEFT JOIN B ON A.x = B.x`,
    answer: r`5,\ \ 6`, verify: "5, 6",
    solution: (
      <>
        <p>The value 2 stands twice on both sides, which makes 4 pairs, and 3 makes one more. The left join adds the row with x = 1.</p>
        <p><strong>Check:</strong> the 4 in B would only appear in a right or a full join.</p>
      </>
    ),
  },
  {
    id: "sj-a2", band: 1,
    statement: (
      <>
        How many rows does it give, and what&rsquo;s the largest <code>n</code>?
        <RowTable name="Pet" cols="name* kind" rows="Milo cat | Rex dog | Luna cat | Coco bird | Tom cat | Bello dog" />
      </>
    ),
    code: `SELECT kind, COUNT(*) AS n
FROM Pet
GROUP BY kind`,
    answer: r`3,\ \ 3`, verify: "3, 3",
    solution: (
      <>
        <p>One row for each kind: cat 3, dog 2, bird 1.</p>
        <p><strong>Check:</strong> the counts add up to the 6 rows of the table.</p>
      </>
    ),
  },
  {
    id: "sj-a3", band: 1, many: true,
    statement: <><code>T(id, town, price)</code> is grouped with <code>GROUP BY town</code>. Which SELECT lists are allowed in standard SQL?</>,
    options: opts(<code>town, COUNT(*)</code>, <code>id, town</code>, <code>MAX(price)</code>, <code>town, price</code>),
    verify: "A, C",
    solution: (
      <>
        <p>Each group gives one row. So everything you show must have <em>one</em> value for each group: what you group by, or an aggregate. You needn&rsquo;t show the town itself.</p>
        <p><strong>B</strong> and <strong>D</strong> ask for an id or a price of a group that has several.</p>
        <p><strong>Check:</strong> some databases run B anyway and pick any id. That&rsquo;s worse than an error.</p>
      </>
    ),
  },
  {
    id: "sj-a4", band: 1,
    statement: (
      <>
        How many rows does it give?
        <RowTable name="Score" cols="id* team points" rows="1 red 4 | 2 red 7 | 3 blue 9 | 4 green 2 | 5 green 5 | 6 green 1 | 7 blue 3" />
      </>
    ),
    code: `SELECT team FROM Score
GROUP BY team
HAVING SUM(points) >= 10`,
    answer: "2", verify: "2",
    solution: (
      <>
        <p>Red has 11, blue 12 and green 8. So two groups pass.</p>
        <p><strong>Check:</strong> <code>WHERE SUM(points) &gt;= 10</code> would be an error. At that moment there are no groups yet.</p>
      </>
    ),
  },
  {
    id: "sj-a5", band: 1, many: true,
    statement: <>Which give the same rows as <code>A JOIN B ON A.x = B.x</code>, apart from the order of rows and columns?</>,
    options: opts(<code>FROM A, B WHERE A.x = B.x</code>, <code>FROM B JOIN A ON B.x = A.x</code>, <code>FROM A CROSS JOIN B</code>, <code>FROM A LEFT JOIN B ON A.x = B.x WHERE B.x IS NOT NULL</code>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A is the older way to write it. D adds the rows without a partner, and takes them away again.</p>
        <p><strong>C</strong> gives all pairs.</p>
        <p><strong>Check D:</strong> in a pair that fits, <code>B.x</code> can&rsquo;t be NULL, because NULL never fits.</p>
      </>
    ),
  },
  {
    id: "sj-b1", band: 2,
    statement: (
      <>
        How many rows does each query give?
        <Tables>
          <RowTable name="A" cols="x" rows="1 | 2 | 2 | 5 | NULL | NULL" />
          <RowTable name="B" cols="x" rows="2 | 2 | 2 | 5 | 7 | NULL" />
        </Tables>
      </>
    ),
    code: `SELECT * FROM A JOIN B ON A.x = B.x;
SELECT * FROM A LEFT JOIN B ON A.x = B.x;
SELECT * FROM A FULL JOIN B ON A.x = B.x`,
    answer: r`7,\ \ 10,\ \ 12`, verify: "7, 10, 12",
    solution: (
      <>
        <p>Pairs: <code>2 × 3 = 6</code> for the value 2, and 1 for the value 5. So 7. Left over in A: 1 and the two NULLs, which makes 10. Left over in B: 7 and the NULL, which makes 12.</p>
        <p><strong>Check:</strong> three NULLs in all, and each gets a row of its own.</p>
      </>
    ),
  },
  {
    id: "sj-b2", band: 2,
    statement: (
      <>
        How many rows does each query give?
        <Tables>
          <RowTable name="Room" cols="room* seats" rows="1 20 | 2 40 | 3 15" />
          <RowTable name="Booking" cols="id* room day" rows="1 1 mon | 2 1 tue | 3 2 mon | 4 2 mon" />
        </Tables>
      </>
    ),
    code: `SELECT r.room, b.id FROM Room r
LEFT JOIN Booking b ON b.room = r.room AND b.day = 'tue';
SELECT r.room, b.id FROM Room r
LEFT JOIN Booking b ON b.room = r.room WHERE b.day = 'tue'`,
    answer: r`3,\ \ 1`, verify: "3, 1",
    solution: (
      <>
        <p>First: only Tuesday bookings count as partners. Room 1 has one, and rooms 2 and 3 stay with NULL. Second: the join has 5 rows, and WHERE keeps just the one with Tuesday.</p>
        <p><strong>Check:</strong> the first is a list of <em>all</em> rooms with their Tuesday booking, if any. The second is a list of bookings.</p>
      </>
    ),
  },
  {
    id: "sj-b3", band: 2,
    statement: (
      <>
        How many rows does each query give?
        <RowTable name="Emp" cols="id* name boss> pay" rows="1 Ada NULL 90 | 2 Bob 1 60 | 3 Cy 1 95 | 4 Di 2 50 | 5 Eve 2 65 | 6 Fay 3 70" />
      </>
    ),
    code: `SELECT e.name, b.name FROM Emp e JOIN Emp b ON e.boss = b.id;
SELECT b.name FROM Emp e JOIN Emp b ON e.boss = b.id
GROUP BY b.id, b.name, b.pay HAVING MAX(e.pay) > b.pay`,
    answer: r`5,\ \ 2`, verify: "5, 2",
    solution: (
      <>
        <p>Everyone except Ada has a boss: 5. In the second query there&rsquo;s a group for each boss. Ada&rsquo;s people earn 95 at most, more than 90. Bob&rsquo;s earn 65 at most, more than 60. Cy&rsquo;s earn 70, less than 95.</p>
        <p><strong>Check:</strong> two roles, two names for the same table: <code>e</code> is the employee and <code>b</code> the boss.</p>
      </>
    ),
  },
  {
    id: "sj-b4", band: 2,
    statement: (
      <>
        In the row of the course <code>art</code>, which three numbers stand behind the name?
        <Tables>
          <RowTable name="Course" cols="course*" rows="sql | art | logic" />
          <RowTable name="Takes" cols="student* course* mark" rows="Ada sql 8 | Bob sql NULL | Cy logic 6 | Bob logic 9 | Cy art NULL" />
        </Tables>
      </>
    ),
    code: `SELECT c.course, COUNT(*), COUNT(t.student), COUNT(t.mark)
FROM Course c LEFT JOIN Takes t ON t.course = c.course
GROUP BY c.course`,
    answer: r`1,\ \ 1,\ \ 0`, verify: "1, 1, 0",
    solution: (
      <>
        <p>Art has one row: Cy, without a mark. So one row, one student, and no mark.</p>
        <p><strong>Check:</strong> a course that nobody takes would show 1, 0, 0. Only <code>COUNT(t.student)</code> tells these two cases apart.</p>
      </>
    ),
  },
  {
    id: "sj-b5", band: 2, many: true,
    statement: <>Which are true?</>,
    options: opts(<>A condition on a single row is better placed in WHERE than in HAVING.</>, <>HAVING can use aggregates that don&rsquo;t appear in SELECT.</>, <>WHERE can test a COUNT.</>, <>Rows with NULL in the grouping column form one group together.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: rows that are dropped early don&rsquo;t have to be grouped. B: HAVING runs before SELECT, and it computes what it needs.</p>
        <p><strong>C:</strong> WHERE runs before the groups exist.</p>
        <p><strong>Check D:</strong> here NULLs count as alike, although <code>NULL = NULL</code> is unknown. Grouping and DISTINCT are the exceptions.</p>
      </>
    ),
  },
  {
    id: "sj-b6", band: 2,
    statement: (
      <>
        How many rows does each query give?
        <RowTable name="T" cols="id* town age" rows="1 Pune 30 | 2 NULL 25 | 3 Goa 41 | 4 NULL 38 | 5 Pune 22 | 6 Delhi 35 | 7 NULL 19" />
      </>
    ),
    code: `SELECT town, COUNT(*) FROM T GROUP BY town;
SELECT town, COUNT(*) FROM T WHERE age > 24 GROUP BY town HAVING COUNT(*) > 1`,
    answer: r`4,\ \ 1`, verify: "4, 1",
    solution: (
      <>
        <p>Groups: Pune, Goa, Delhi and NULL. Above 24 are left: Pune with 1, NULL with 2, Goa with 1 and Delhi with 1. Only the NULL group has more than one.</p>
        <p><strong>Check:</strong> to leave the unknown towns out, add <code>WHERE town IS NOT NULL</code>.</p>
      </>
    ),
  },
  {
    id: "sj-b7", band: 2,
    statement: (
      <>
        What does the first query give? And what&rsquo;s the average of the averages in the second one?
        <RowTable name="Sale" cols="id* shop amount" rows="1 north 2 | 2 north 4 | 3 north 6 | 4 south 10" />
      </>
    ),
    code: `SELECT AVG(amount) FROM Sale;
SELECT shop, AVG(amount) AS mean FROM Sale GROUP BY shop`,
    answer: r`5.5,\ \ 7`, verify: "5.5, 7",
    solution: (
      <>
        <p>All four together: <code>22 / 4 = 5.5</code>. By shop: north 4 and south 10, and their average is 7.</p>
        <p><strong>Check:</strong> the two agree only if all groups have the same size. South has one sale and gets as much weight as north with three.</p>
      </>
    ),
  },
  {
    id: "sj-b8", band: 2,
    statement: (
      <>
        Which two numbers does it give?
        <Tables>
          <RowTable name="Orders" cols="id* day" rows="1 mon | 2 mon | 3 tue" />
          <RowTable name="Line" cols="order* item* pieces" rows="1 pen 3 | 1 pad 1 | 2 pen 2 | 3 pad 5 | 3 bag 1" />
        </Tables>
      </>
    ),
    code: `SELECT COUNT(DISTINCT o.id), SUM(l.pieces)
FROM Orders o JOIN Line l ON l."order" = o.id
WHERE o.day = 'mon'`,
    answer: r`2,\ \ 6`, verify: "2, 6",
    solution: (
      <>
        <p>On Monday there are the orders 1 and 2, with three lines: <code>3 + 1 + 2 = 6</code> pieces.</p>
        <p><strong>Check:</strong> <code>COUNT(*)</code> or <code>COUNT(o.id)</code> would give 3, the number of lines. The name <code>order</code> needs quotes, because it&rsquo;s a word of SQL.</p>
      </>
    ),
  },
  {
    id: "sj-c1", band: 3,
    statement: <>Ten people live in four towns: 4, 3, 2 and 1 of them. How many rows does <code>FROM P a JOIN P b ON a.town = b.town</code> have? How many if you add <code>AND a.id &lt; b.id</code>?</>,
    hints: [<span key="1">You need only the sizes of the towns. How many pairs does a town with 4 people make?</span>, <span key="2"><code>4 × 4</code>, everyone with everyone, themselves included. And how many of those have a.id &lt; b.id?</span>],
    answer: r`30,\ \ 10`, verify: "30, 10",
    technique: "sum of squares, then take away the diagonal and halve",
    solution: (
      <>
        <p><code>16 + 9 + 4 + 1 = 30</code>. Without the 10 people paired with themselves there are 20, and half of them have the smaller id first: 10.</p>
        <p><strong>Check:</strong> <code>6 + 3 + 1 + 0 = 10</code>, the number of pairs in each town.</p>
      </>
    ),
  },
  {
    id: "sj-c2", band: 3,
    statement: <><code>A JOIN B</code> has 20 rows, <code>A LEFT JOIN B</code> has 25, and <code>A RIGHT JOIN B</code> has 22, all with the same condition. How many rows does the FULL JOIN have? How many rows of A have no
      partner?</>,
    hints: [<span key="1">What does each outer join contain besides the 20?</span>, <span key="2">The leftovers of A, and the leftovers of B. The full join has both.</span>],
    answer: r`27,\ \ 5`, verify: "27, 5",
    technique: "outer join = inner join + leftovers",
    solution: (
      <>
        <p>Leftovers of A: <code>25 − 20 = 5</code>. Of B: <code>22 − 20 = 2</code>. Full: <code>20 + 5 + 2 = 27</code>.</p>
        <p><strong>Check:</strong> or left + right − inner: <code>25 + 22 − 20 = 27</code>.</p>
      </>
    ),
  },
  {
    id: "sj-c3", band: 3, many: true,
    statement: <>You want the customers without any order. In <code>Orders</code>, <code>id</code> is the primary key and <code>customer</code> a foreign key. Which queries are right?</>,
    hints: [<span key="1">For a customer without orders, what does the result of a left join look like?</span>, <span key="2">One row, with NULL in the columns of Orders. Which counts are then 0?</span>],
    options: opts(
      <code>SELECT c.id FROM Customer c LEFT JOIN Orders o ON o.customer = c.id WHERE o.id IS NULL</code>,
      <code>SELECT c.id FROM Customer c LEFT JOIN Orders o ON o.customer = c.id GROUP BY c.id HAVING COUNT(o.id) = 0</code>,
      <code>SELECT c.id FROM Customer c LEFT JOIN Orders o ON o.customer = c.id GROUP BY c.id HAVING COUNT(*) = 0</code>,
      <code>SELECT c.id FROM Customer c JOIN Orders o ON o.customer = c.id WHERE o.id IS NULL</code>,
    ),
    verify: "A, B",
    technique: "left join, and look for the NULL",
    solution: (
      <>
        <p>A finds the padded row directly. B counts orders, and the NULL counts as none.</p>
        <p><strong>C</strong> never finds anyone: a group always has at least one row. <strong>D</strong> has lost those customers in the join already.</p>
        <p><strong>Check:</strong> A works because <code>o.id</code> is a primary key. In a real order it&rsquo;s never NULL.</p>
      </>
    ),
  },
  {
    id: "sj-c4", band: 3,
    statement: (
      <>
        How many rows does each query give?
        <RowTable name="Result" cols="student* exam* mark" rows="Ada 1 8 | Ada 2 9 | Bob 1 4 | Bob 2 9 | Cy 1 7 | Di 1 3 | Di 2 5 | Di 3 9" />
      </>
    ),
    code: `SELECT student FROM Result GROUP BY student HAVING MIN(mark) > 5;
SELECT student FROM Result GROUP BY student HAVING MAX(mark) > 5 AND COUNT(*) >= 2`,
    hints: [<span key="1">What does it say about <em>all</em> marks of a student if the smallest is above 5?</span>, <span key="2">MIN &gt; 5 is &ldquo;all above 5&rdquo;, and MAX &gt; 5 is &ldquo;some above 5&rdquo;.</span>],
    answer: r`2,\ \ 3`, verify: "2, 3",
    technique: "MIN speaks for all, MAX for at least one",
    solution: (
      <>
        <p>All marks above 5: Ada and Cy. Some mark above 5, and at least two exams: Ada, Bob and Di.</p>
        <p><strong>Check:</strong> so HAVING can express &ldquo;for all&rdquo; without a nested query. But a student without any result has no group, and never shows up.</p>
      </>
    ),
  },
];
