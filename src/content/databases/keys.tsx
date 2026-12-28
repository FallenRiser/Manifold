import { MathBlock, M } from "@/components/Math";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>A <strong>key</strong> never repeats. So one repeated value is enough to rule a column out. Go through each column and look for a repeat. (Rows can rule a key out. They can never prove one.)</>}
        choices={[
          <>The values are 1, 2, 3 and 4. None comes twice, so these rows don’t speak against A as a key.</>,
          <>The value x stands in row 1 and in row 3. So B doesn’t tell the two rows apart, and it can’t be a key.</>,
          <>The value 7 stands in row 1 and in row 2. A key may never repeat, so C is out.</>,
          <>The value v stands in row 2 and in row 4. So D is out as well.</>,
        ]}
        right="A"
        check={<>A <strong>could</strong> be a key. Whether it is one depends on the rows still to come: if a second 1 may arrive tomorrow, it isn’t. That’s a decision about the meaning, not about the data.</>}
      />
    ),
  },
  {
    id: "ke-a2", band: 1,
    statement: <>A table has 4 columns. How many superkeys does it have if one column is its only candidate key? If a pair of columns is its only candidate key?</>,
    answer: r`8,\ \ 4`, verify: "8, 4",
    solution: (
      <Solve
        idea={<>A <strong>superkey</strong> is any set of columns that contains a key. The columns of the key have to be in. All others are free: in or out. So count two choices for each free column.</>}
        steps={[
          { do: <>Key with 1 column: 3 are free.</>, math: r`2 \cdot 2 \cdot 2 = 8` },
          { do: <>Key with 2 columns: 2 are free.</>, math: r`2 \cdot 2 = 4` },
        ]}
        check={<>List the second case, with the key AB in ABCD: AB, ABC, ABD, ABCD. Four. The key itself counts too, with no free column added.</>}
      />
    ),
  },
  {
    id: "ke-a3", band: 1, many: true,
    statement: <>The primary key of Customer has the values 1, 2 and 5. <code>Orders.customer</code> is a foreign key to it, with no other rule. Which values may it hold?</>,
    options: opts(<>2</>, <>3</>, <>NULL</>, <>5, in several rows</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>A <strong>foreign key</strong> points at a row of another table. The rule: the value must exist there, or be NULL, which means “points at nobody”. Nothing is said about repeats.</>}
        choices={[
          <>A foreign key may only hold values that exist as a key in the other table. There’s a customer 2, so that’s fine.</>,
          <>There’s no customer 3. The arrow would point at nothing.</>,
          <>NULL is allowed as long as nobody forbids it. The order just has no customer.</>,
          <>One customer can have many orders. That’s the normal case.</>,
        ]}
        right="A, C, D"
        check={<>Two extra rules would change the answers. With NOT NULL, C would go. With UNIQUE, D would go, and each customer could have only one order.</>}
      />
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
      <Solve
        idea={<>When a parent row is deleted, its children would point at nobody. The setting says what to do. <strong>CASCADE</strong>: delete the children too. <strong>SET NULL</strong>: keep them, but empty the pointer. <strong>RESTRICT</strong>: refuse the delete.</>}
        steps={[
          { do: <>SET NULL deletes no order.</>, math: r`5 \text{ orders are left}` },
          { do: <>Which ones pointed at customer 1? 10, 11 and 14.</>, why: <><RowTable cols="number customer" rows="10 NULL | 11 NULL | 12 2 | 13 3 | 14 NULL" /><MathBlock tight>{r`3 \text{ are empty}`}</MathBlock></> },
        ]}
        check={<>Compare the other settings. With CASCADE, only 12 and 13 would be left, and none would be empty. With RESTRICT nothing would happen at all, because customer 1 has orders.</>}
      />
    ),
  },
  {
    id: "ke-a5", band: 1, many: true,
    statement: <>Each line points at its order, and each order points at its customer. You change only the table <em>Orders</em>. Which changes can break a foreign key?</>,
    options: opts(<>inserting an order</>, <>deleting an order</>, <>changing the customer of an order</>, <>changing the date of an order</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>A foreign key is an <strong>arrow</strong> from the child to the parent. It breaks if its start points somewhere wrong, or if its end disappears. Orders has both: an arrow starts here (to Customer), and arrows end here (from Line). Check each change for both.</>}
        choices={[
          <>The new order may name a customer who doesn’t exist. The start is wrong.</>,
          <>Lines may still point at the deleted order. The end disappears.</>,
          <>The order now points at another customer. If that customer doesn’t exist, the arrow leads nowhere, and the foreign key is broken.</>,
          <>The date isn’t part of any key, and nothing points at it. So you may change it as you like.</>,
        ]}
        right="A, B, C"
        check={<>A rule to remember: in the <strong>child</strong>, inserting and changing are dangerous. In the <strong>parent</strong>, deleting and changing the key are. Orders is both, so all three kinds can hurt.</>}
      />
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
      <Solve
        idea={<>Run the statements one after the other, and test each against all three rules. The primary key mustn’t repeat. A CHECK refuses only if the test is clearly <strong>false</strong>: with NULL it’s “unknown”, and that passes. A foreign key must exist or be NULL.</>}
        steps={[
          { do: <>Go through the rows one by one. A single broken rule keeps a row out.</>, why: <><RowTable cols="row verdict reason" rows="(1,_20,_1) in all_fine | (2,_15,_1) out 15_is_below_16 | (3,_NULL,_1) in age_unknown,_not_false | (4,_18,_2) out no_team_2 | (1,_30,_NULL) out 1_is_there_already | (5,_30,_NULL) in no_team_is_allowed" /></> },
          { do: <>Rows in the table: 1, 3 and 5.</>, math: r`3` },
        ]}
        check={<>Each of the three refusals comes from a different rule. The surprising one is row 3. If an unknown age should be refused, write <code>NOT NULL</code> in addition to the CHECK.</>}
      />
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
      <Solve
        idea={<>A table may point at <strong>itself</strong>: each employee has a boss, who’s also an employee. That makes a tree. CASCADE deletes the children, and then the children’s children, down to the bottom.</>}
        steps={[
          { do: <>Delete 2. Its children are 4 and 5. The child of 4 is 6.</>, math: r`\text{gone: } 2, 4, 5, 6 \qquad \text{left: } 1, 3, 7 \quad\Rightarrow\quad 3` },
          { do: <>Delete 1. That’s the root, and everybody hangs below it.</>, math: r`0` },
        ]}
        check={<>Draw the tree: 1 on top, below it 2 and 3, below 2 the 4 and 5, below 4 the 6, below 3 the 7. A cascade cuts off a whole branch. That’s convenient and dangerous: one line can empty a table.</>}
      />
    ),
  },
  {
    id: "ke-b3", band: 2, many: true,
    statement: <>Which are always true?</>,
    options: opts(<>Every candidate key is a superkey.</>, <>Every superkey contains a candidate key.</>, <>A table can have several candidate keys.</>, <>A primary key is a single column.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Three words. <strong>Superkey</strong>: no two rows agree on it. <strong>Candidate key</strong>: a superkey in which no column is spare. <strong>Primary key</strong>: the candidate key that somebody has chosen. Test each sentence with these definitions.</>}
        choices={[
          <>A candidate key determines everything, so it’s a superkey. It has one more property: no column can be left out.</>,
          <>Take a superkey and drop columns as long as it stays one. When you can’t go on, you have a candidate key.</>,
          <>For example the student number and the email. Either one would do.</>,
          <>In a table that links students and courses, the key is the pair.</>,
        ]}
        right="A, B, C"
        check={<>Does every table have a key at all? If no row is stored twice, all columns together are a superkey. By B it contains a candidate key. So yes.</>}
      />
    ),
  },
  {
    id: "ke-b4", band: 2,
    statement: <>A table has the six columns A to F. Its candidate keys are AB and BC. How many superkeys does it have?</>,
    answer: "24", verify: "24",
    solution: (
      <Solve
        idea={<>A superkey has to contain AB or BC (or both). Count those with AB, count those with BC, add, and take away what you’ve counted twice. That’s the rule for overlapping sets.</>}
        steps={[
          { do: <>With AB: C, D, E and F are free.</>, math: r`2^4 = 16` },
          { do: <>With BC: A, D, E and F are free.</>, math: r`2^4 = 16` },
          { do: <>With both, so with ABC: D, E and F are free.</>, math: r`2^3 = 8` },
          { do: <>The sets with ABC were counted twice, so take them away once.</>, math: r`16 + 16 - 8 = 24` },
        ]}
        check={<>Another way: B must be in, and A or C or both, which is 3 choices. D, E and F are free. So <M>{r`3 \cdot 8 = 24`}</M>.</>}
      />
    ),
  },
  {
    id: "ke-b5", band: 2, many: true,
    statement: <>A column has just the one rule that&rsquo;s shown, and no NOT NULL. In which cases may the cell hold NULL?</>,
    options: opts(<code>UNIQUE</code>, <code>CHECK (x &gt; 0)</code>, <code>PRIMARY KEY</code>, <code>REFERENCES Customer(id)</code>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>NULL means “unknown”. So go through the rules and ask what each does with an unknown value. The pattern: a rule refuses only what’s clearly <strong>wrong</strong>, and unknown isn’t clearly wrong.</>}
        choices={[
          <>NULL never equals another NULL. So even several NULLs aren’t repeats.</>,
          <>“Unknown &gt; 0” is neither true nor false, it’s unknown. And <code>CHECK</code> refuses a row only if the condition is <strong>false</strong>. So NULL gets in.</>,
          <>A primary key has to name its row, so it may never be unknown. NOT NULL is built in.</>,
          <>A NULL in a foreign key says “there’s no partner, or we don’t know it”. It points nowhere, so it can’t point wrongly, and it’s allowed.</>,
        ]}
        right="A, B, D"
        check={<>So PRIMARY KEY is UNIQUE plus NOT NULL. One warning: a few database systems treat NULL in a UNIQUE column differently. The standard is as above.</>}
      />
    ),
  },
  {
    id: "ke-b6", band: 2,
    statement: <>Customer 1 has three orders. You change the customer&rsquo;s <code>id</code> from 1 to 9. How many rows change in both tables together if the foreign key says ON UPDATE CASCADE? How many if it says nothing about
      updates?</>,
    answer: r`4,\ \ 0`, verify: "4, 0",
    solution: (
      <Solve
        idea={<>If the key of a parent changes, all children would point at the old number. <strong>ON UPDATE CASCADE</strong> changes them along with it. Without a setting, the database refuses, because the arrows would break.</>}
        steps={[
          { do: <>With CASCADE: the customer, and three orders.</>, math: r`1 + 3 = 4` },
          { do: <>Without: the update is refused, and nothing changes.</>, math: r`0` },
        ]}
        check={<>Best of all is a key that never changes. That’s why many tables use a plain number without any meaning, and not a name or an email. Then the question never comes up.</>}
      />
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
      <Solve
        idea={<>Each foreign key has its own setting, and only the one that points at the <strong>deleted</strong> row counts. RESTRICT refuses the delete as long as there are children. CASCADE takes them along.</>}
        steps={[
          { do: <>Delete course x. The rows (1, x) and (2, x) point at it, with RESTRICT. Refused.</>, math: r`6` },
          { do: <>Delete student 1. The rows (1, x), (1, y) and (1, z) point there, with CASCADE. They go.</>, why: <><RowTable cols="student course" rows="2 x | 3 y | 3 z" /><MathBlock tight>{r`6 - 3 = 3`}</MathBlock></> },
        ]}
        check={<>Why might someone choose this? A student who leaves takes the enrolments along. But a course with students shouldn’t vanish by accident. Could you delete course y now? No, student 3 is still in it.</>}
      />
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
      <Solve
        idea={<>Two tests. Do all rows differ in these columns? And is the set as small as possible, so that no part of it already does? First look at the single columns, because they decide about the second test.</>}
        steps={[
          { do: <>Single columns: A is 1, 1, 2, 2. B is 1, 2, 1, 2. C is 1, 2, 2, 3. Each repeats. So none is a key.</> },
        ]}
        choices={[
          <>The pairs are 11, 12, 21, 22. All different, and neither column alone is enough.</>,
          <>Read A and C together, row by row: 11, 12, 22 and 23. All four are different, so AC could be a key. And neither A nor C can do it alone.</>,
          <>Read B and C together: 11, 22, 12 and 23. All four are different, and neither column can do it alone.</>,
          <>All rows differ, but AB is enough. So a column is spare, and it isn’t a <strong>candidate</strong> key.</>,
        ]}
        right="A, B, C"
        check={<>“Judging only by these rows” matters. A fifth row 1 1 5 would knock out AB. So the rows only tell you what’s still possible.</>}
      />
    ),
  },
  {
    id: "ke-c1", band: 3,
    statement: <>What is the largest number of candidate keys that a table with 4 columns can have? With 5 columns?</>,
    hints: [<span key="1">Can one candidate key contain another?</span>, <span key="2">Sets of equal size never contain each other. Which size gives the most?</span>],
    answer: r`6,\ \ 10`, verify: "6, 10",
    technique: "no key contains another, so take the middle size",
    solution: (
      <Solve
        idea={<>No candidate key may contain another one, because then the larger would have a spare column. So the question is: how many sets can you take so that none lies inside another? The best is to take all sets of the <strong>middle</strong> size.</>}
        steps={[
          { do: <>Take all pairs out of 4 columns. No pair contains another.</>, math: r`\binom42 = \frac{4 \cdot 3}{2} = 6` },
          { do: <>5 columns: all pairs, or all triples.</>, math: r`\binom52 = \binom53 = 10` },
        ]}
        check={<>Compare the other sizes for 4 columns: all single columns give 4, all triples 4, the whole table 1. The middle wins. That mixing sizes can’t beat it is proved on this page.</>}
      />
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
      <Solve
        idea={<>Whichever row you insert first, it needs a row in the other table that isn’t there yet. A chicken and an egg. There are two ways out: let one pointer be <strong>empty</strong> for a moment, or let the database check <strong>later</strong>.</>}
        choices={[
          <>Insert the department without a head, then the employee, then fill in the head.</>,
          <>Insert both within one transaction. When it’s checked at the end, both are there.</>,
          <>The head doesn’t exist yet. The very first statement is refused.</>,
          <><code>UNIQUE</code> is one more rule on top of the old ones. A rule can only forbid something, never allow it. So the first row still doesn’t get in.</>,
        ]}
        right="A, B"
        check={<>The diagram with two double lines looks harmless, because a diagram has no order in time. Inserts do. In real databases B is written as <code>DEFERRABLE INITIALLY DEFERRED</code>.</>}
      />
    ),
  },
  {
    id: "ke-c3", band: 3,
    statement: <>A table has the columns A, B, C, D and E, and its candidate keys are A, B and CD. How many superkeys does it have?</>,
    hints: [<span key="1">Inclusion and exclusion with three keys has seven terms. Is there a shorter way?</span>, <span key="2">Count the sets that are <em>not</em> superkeys.</span>],
    answer: "26", verify: "26",
    technique: "count what isn't one, and subtract",
    solution: (
      <Solve
        idea={<>With three overlapping keys, it’s easier to count the <strong>opposite</strong>: the sets that contain none of them. Then subtract from all sets.</>}
        steps={[
          { do: <>Each of the 5 columns is in or out.</>, math: r`2^5 = 32` },
          { do: <>No key inside means: no A, no B, and not C and D together. For C and D that leaves three options: neither, only C, only D. And E is free.</>, math: r`3 \cdot 2 = 6` },
          { do: <>Take the sets without a key away from all sets.</>, math: r`32 - 6 = 26` },
        ]}
        check={<>The long way: with A 16, with B 16, with CD 8. Minus the double ones: AB 8, ACD 4, BCD 4. Plus the triple one: ABCD 2. So <M>{r`16 + 16 + 8 - 8 - 4 - 4 + 2 = 26`}</M>.</>}
      />
    ),
  },
  {
    id: "ke-c4", band: 3,
    statement: <>You want to show with a few rows that in a table with columns A, B and C, no single column and no pair is a key, so that only ABC is left. How many different rows do you need at least?</>,
    hints: [<span key="1">Each pair must repeat somewhere: two rows that agree on it and differ in the third column.</span>, <span key="2">Three pairs of columns need three such pairs of rows. Can three rows provide them?</span>],
    answer: "4", verify: "4",
    technique: "one repeat for each pair, and check how they can share rows",
    solution: (
      <Solve
        idea={<>To show that a pair is <strong>not</strong> a key, you need two rows that agree on this pair. They still have to differ somewhere, so they differ in the third column. There are three pairs: AB, AC and BC. If you show that no pair is a key, no single column is one either.</>}
        steps={[
          { do: <>Try three rows. Then each pair of rows has to do one job: rows 1 and 2 agree on AB, rows 1 and 3 on AC, rows 2 and 3 on BC.</> },
          { do: <>But then row 3 has the same C as row 1 <strong>and</strong> the same C as row 2. So rows 1 and 2 would agree on C as well, and they’d be equal. Three rows aren’t enough.</> },
          { do: <>Four are: let one row agree with each of the others in two columns.</>, why: <><RowTable cols="A B C" rows="0 0 0 | 1 0 0 | 0 1 0 | 0 0 1" /><MathBlock tight>{r`4`}</MathBlock></> },
        ]}
        check={<>Row 1 and row 2 agree on BC, row 1 and row 3 on AC, row 1 and row 4 on AB. All three pairs are knocked out, and all four rows are different.</>}
      />
    ),
  },
];
