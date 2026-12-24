import { RowTable, Tables } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/keys-and-null. scripts/alg_cases/keys.py reads the rows and the code
// from this file and runs them in SQLite.
const r = String.raw;

export const KEY_PROBLEMS: Problem[] = [
  {
    id: "ke-a1", band: 1, many: true,
    statement: (
      <>
        Judging only by these rows, which columns could still be a key on their own?
        <RowTable cols="A B C D" rows="1 x 7 u | 2 y 7 v | 3 x 8 w | 4 z 9 v" />
      </>
    ),
    options: opts(<>A</>, <>B</>, <>C</>, <>D</>),
    verify: "A",
    solution: (
      <>
        <p>B repeats x, C repeats 7 and D repeats v. One repeat is enough to rule a column out.</p>
        <p><strong>Check:</strong> A <em>could</em> be a key. Whether it is one depends on the rows still to come.</p>
      </>
    ),
  },
  {
    id: "ke-a2", band: 1,
    statement: <>A table has 4 columns. How many superkeys does it have if one column is its only candidate key? If a pair of columns is its only candidate key?</>,
    answer: r`8,\ \ 4`, verify: "8, 4",
    solution: (
      <>
        <p>3 free columns give <code>2 × 2 × 2 = 8</code>, and 2 free columns give 4.</p>
        <p><strong>Check:</strong> the smallest superkey is the key itself, with no free column added. It&rsquo;s counted too.</p>
      </>
    ),
  },
  {
    id: "ke-a3", band: 1, many: true,
    statement: <>The primary key of Customer has the values 1, 2 and 5. <code>Orders.customer</code> is a foreign key to it, with no other rule. Which values may it hold?</>,
    options: opts(<>2</>, <>3</>, <>NULL</>, <>5, in several rows</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A foreign key must find its partner or be NULL. It doesn&rsquo;t have to be unique, since a customer may have many orders.</p>
        <p><strong>B</strong> points at nobody.</p>
        <p><strong>Check:</strong> if every order must have a customer, add NOT NULL.</p>
      </>
    ),
  },
  {
    id: "ke-a4", band: 1,
    statement: (
      <>
        The foreign key says ON DELETE SET NULL. You delete customer 1. How many orders are left, and in how many is <code>customer</code> empty?
        <Tables>
          <RowTable name="Customer" cols="id*" rows="1 | 2 | 3" />
          <RowTable name="Orders" cols="number* customer>" rows="10 1 | 11 1 | 12 2 | 13 3 | 14 1" />
        </Tables>
      </>
    ),
    answer: r`5,\ \ 3`, verify: "5, 3",
    solution: (
      <>
        <p>SET NULL never deletes a child. Orders 10, 11 and 14 stay and lose their customer.</p>
        <p><strong>Check:</strong> with CASCADE, 2 orders would be left and none would be empty.</p>
      </>
    ),
  },
  {
    id: "ke-a5", band: 1, many: true,
    statement: <>Each line points at its order, and each order points at its customer. You change only the table <em>Orders</em>. Which changes can break a foreign key?</>,
    options: opts(<>inserting an order</>, <>deleting an order</>, <>changing the customer of an order</>, <>changing the date of an order</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>Orders is a child of Customer and the parent of Line. As a child, A and C may name a customer who doesn&rsquo;t exist. As a parent, B may leave lines behind.</p>
        <p><strong>D</strong> touches no key at all.</p>
        <p><strong>Check:</strong> ask for each arrow on its own: does it start here, or does it end here?</p>
      </>
    ),
  },
  {
    id: "ke-b1", band: 2,
    statement: <>The table Team holds the single row <code>(1)</code>. These statements run in order, and a refused one is skipped. How many rows does Player hold at the end?</>,
    code: `CREATE TABLE Player (
  id   INTEGER PRIMARY KEY,
  age  INTEGER CHECK (age >= 16),
  team INTEGER REFERENCES Team(id)
);
INSERT INTO Player VALUES (1, 20, 1);
INSERT INTO Player VALUES (2, 15, 1);
INSERT INTO Player VALUES (3, NULL, 1);
INSERT INTO Player VALUES (4, 18, 2);
INSERT INTO Player VALUES (1, 30, NULL);
INSERT INTO Player VALUES (5, 30, NULL);`,
    answer: "3", verify: "3",
    solution: (
      <>
        <p>In: 1, 3 (the age is unknown, so the check isn&rsquo;t false) and 5 (no team is fine).</p>
        <p>Refused: 2 is too young, 4 names a team that doesn&rsquo;t exist, and the second 1 repeats a primary key.</p>
        <p><strong>Check:</strong> each of the three refusals comes from a different rule.</p>
      </>
    ),
  },
  {
    id: "ke-b2", band: 2,
    statement: (
      <>
        <code>boss</code> points at <code>id</code> in the same table, with ON DELETE CASCADE. How many rows are left after deleting employee 2? And if you delete employee 1 instead?
        <RowTable name="Employee" cols="id* boss>" rows="1 NULL | 2 1 | 3 1 | 4 2 | 5 2 | 6 4 | 7 3" />
      </>
    ),
    answer: r`3,\ \ 0`, verify: "3, 0",
    solution: (
      <>
        <p>With 2 go 4 and 5, and with 4 goes 6. Left: 1, 3 and 7. With 1 goes everyone.</p>
        <p><strong>Check:</strong> draw it as a tree. A cascade removes the whole branch below the deleted node.</p>
      </>
    ),
  },
  {
    id: "ke-b3", band: 2, many: true,
    statement: <>Which are always true?</>,
    options: opts(<>Every candidate key is a superkey.</>, <>Every superkey contains a candidate key.</>, <>A table can have several candidate keys.</>, <>A primary key is a single column.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>B: drop columns from a superkey as long as it stays one. You end at a candidate key.</p>
        <p><strong>D</strong> fails for every many-to-many table, where the key is a pair.</p>
        <p><strong>Check:</strong> a table without any key can&rsquo;t exist in theory, since all columns together are a superkey.</p>
      </>
    ),
  },
  {
    id: "ke-b4", band: 2,
    statement: <>A table has the six columns A to F. Its candidate keys are AB and BC. How many superkeys does it have?</>,
    answer: "24", verify: "24",
    solution: (
      <>
        <p>Contains AB: <code>16</code>. Contains BC: <code>16</code>. Contains ABC: <code>8</code>. So <code>16 + 16 − 8 = 24</code>.</p>
        <p><strong>Check:</strong> B must be there, and A or C or both. That&rsquo;s <code>3 × 8 = 24</code>, with D, E and F free.</p>
      </>
    ),
  },
  {
    id: "ke-b5", band: 2, many: true,
    statement: <>A column has just the one rule that&rsquo;s shown, and no NOT NULL. In which cases may the cell hold NULL?</>,
    options: opts(<code>UNIQUE</code>, <code>CHECK (x &gt; 0)</code>, <code>PRIMARY KEY</code>, <code>REFERENCES Customer(id)</code>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: NULL never equals another NULL. B: the test is unknown, not false. D: it points nowhere, which is allowed.</p>
        <p><strong>C</strong> includes NOT NULL. That&rsquo;s entity integrity.</p>
        <p><strong>Check:</strong> so PRIMARY KEY is UNIQUE plus NOT NULL.</p>
      </>
    ),
  },
  {
    id: "ke-b6", band: 2,
    statement: <>Customer 1 has three orders. You change the customer&rsquo;s <code>id</code> from 1 to 9. How many rows change in both tables together if the foreign key says ON UPDATE CASCADE? How many if it says nothing about
      updates?</>,
    answer: r`4,\ \ 0`, verify: "4, 0",
    solution: (
      <>
        <p>With CASCADE the customer and the three orders get the new number. Without it the update is refused, because the orders would point at nobody.</p>
        <p><strong>Check:</strong> a key that never changes, such as a plain number, saves you the question.</p>
      </>
    ),
  },
  {
    id: "ke-b7", band: 2,
    statement: (
      <>
        Takes points at Student with ON DELETE CASCADE, and at Course with ON DELETE RESTRICT. How many rows does Takes have after you try to delete course x? And how many after you then delete student 1?
        <RowTable name="Takes" cols="student*> course*>" rows="1 x | 1 y | 2 x | 3 y | 3 z | 1 z" />
      </>
    ),
    answer: r`6,\ \ 3`, verify: "6, 3",
    solution: (
      <>
        <p>Course x still has students, so the delete is refused and all 6 rows stay. Deleting student 1 takes the three rows of 1 along.</p>
        <p><strong>Check:</strong> the two foreign keys of one table may have different settings. Only the one that points at the deleted row counts.</p>
      </>
    ),
  },
  {
    id: "ke-b8", band: 2, many: true,
    statement: (
      <>
        Judging only by these rows, which could be candidate keys?
        <RowTable cols="A B C" rows="1 1 1 | 1 2 2 | 2 1 2 | 2 2 3" />
      </>
    ),
    options: opts(<>AB</>, <>AC</>, <>BC</>, <>ABC</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>No single column is a key: each has a repeat. AB, AC and BC all have four different pairs, and none of them can be shortened.</p>
        <p><strong>D</strong> is a superkey that can be shortened, so it&rsquo;s no candidate key.</p>
        <p><strong>Check BC:</strong> 11, 22, 12, 23.</p>
      </>
    ),
  },
  {
    id: "ke-c1", band: 3,
    statement: <>What is the largest number of candidate keys that a table with 4 columns can have? With 5 columns?</>,
    hints: [<span key="1">Can one candidate key contain another?</span>, <span key="2">Sets of equal size never contain each other. Which size gives the most?</span>],
    answer: r`6,\ \ 10`, verify: "6, 10",
    technique: "no key contains another, so take the middle size",
    solution: (
      <>
        <p>All pairs out of 4 columns: 6. All pairs, or all triples, out of 5: 10.</p>
        <p><strong>Check:</strong> all single columns would give only 4 and 5. The proof on this page shows that mixing sizes doesn&rsquo;t help.</p>
      </>
    ),
  },
  {
    id: "ke-c2", band: 3, many: true,
    statement: <>Each department must have a head, who is an employee. Each employee must have a department. Both foreign keys are NOT NULL and are checked after every statement, so no first row gets in. Which changes solve
      that?</>,
    hints: [<span key="1">Try to insert the first department. What is missing? Now try the first employee.</span>, <span key="2">Either one of the cells may wait, or the check may wait.</span>],
    options: opts(<>Allow NULL in one of the two foreign keys, and fill it in later.</>, <>Check the foreign keys only at the end of the transaction.</>, <>Insert the department first.</>, <>Make both foreign keys UNIQUE.</>),
    verify: "A, B",
    technique: "break the circle: let one value wait, or let the check wait",
    solution: (
      <>
        <p>A: insert the department without a head, then the employee, then update the head. B: insert both, and by the time anyone checks, everything fits.</p>
        <p><strong>C</strong> fails since the head doesn&rsquo;t exist yet. <strong>D</strong> adds a rule, and rules never let more in.</p>
        <p><strong>Check:</strong> it&rsquo;s the diagram with two total participations. The diagram has no order in time, and inserts do.</p>
      </>
    ),
  },
  {
    id: "ke-c3", band: 3,
    statement: <>A table has the columns A, B, C, D and E, and its candidate keys are A, B and CD. How many superkeys does it have?</>,
    hints: [<span key="1">Inclusion and exclusion with three keys has seven terms. Is there a shorter way?</span>, <span key="2">Count the sets that are <em>not</em> superkeys.</span>],
    answer: "26", verify: "26",
    technique: "count what isn't one, and subtract",
    solution: (
      <>
        <p>Not a superkey: no A, no B, and not both C and D. That leaves nothing, C or D, and E is free: <code>3 × 2 = 6</code>. So <code>32 − 6 = 26</code>.</p>
        <p><strong>Check:</strong> the long way: <code>16 + 16 + 8 − 8 − 4 − 4 + 2 = 26</code>.</p>
      </>
    ),
  },
  {
    id: "ke-c4", band: 3,
    statement: <>You want to show with a few rows that in a table with columns A, B and C, no single column and no pair is a key, so that only ABC is left. How many different rows do you need at least?</>,
    hints: [<span key="1">Each pair must repeat somewhere: two rows that agree on it and differ in the third column.</span>, <span key="2">Three pairs of columns need three such pairs of rows. Can three rows provide them?</span>],
    answer: "4", verify: "4",
    technique: "one repeat for each pair, and check how they can share rows",
    solution: (
      <>
        <p>With three rows, rows 1 and 2 would agree on AB, rows 1 and 3 on AC, and rows 2 and 3 on BC. Then row 3 has the same C as row 1 and as row 2. But rows 1 and 2 differ in C. So it takes 4:</p>
        <RowTable cols="A B C" rows="0 0 0 | 1 0 0 | 0 1 0 | 0 0 1" />
        <p><strong>Check:</strong> the first row agrees with each of the others in exactly two columns.</p>
      </>
    ),
  },
];
