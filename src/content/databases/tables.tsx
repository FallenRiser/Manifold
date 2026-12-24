import { ErDraw, Outline } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/from-diagram-to-tables. Recomputed in scripts/alg_cases/ertables.py.

export const TABLE_PROBLEMS: Problem[] = [
  {
    id: "tb-a1", band: 1,
    statement: <>Student and Course are linked many-to-many, and each has a key with one attribute. How many tables do you need, and how many columns does the primary key of the relationship&rsquo;s table
      have?</>,
    answer: String.raw`3,\ \ 2`, verify: "3, 2",
    solution: (
      <>
        <p>Student, Course and the links. A student has many courses and a course many students, so only the pair is unique.</p>
        <p><strong>Check:</strong> with <code>student</code> alone as the key, each student could take one course only.</p>
      </>
    ),
  },
  {
    id: "tb-a2", band: 1,
    statement: <>A department has many employees, and each employee works in exactly one department. Where does the foreign key go?</>,
    options: opts(<>into Employee</>, <>into Department</>, <>into both</>, <>into a table of its own, always</>),
    verify: "A",
    solution: (
      <>
        <p>The key of the relationship is the employee, because each appears once. So it moves in with Employee.</p>
        <p><strong>Check:</strong> a cell in Department would have to hold all its employees.</p>
      </>
    ),
  },
  {
    id: "tb-a3", band: 1,
    statement: <>A customer has a key <code>id</code>, a composite <code>name</code> made of <code>first</code> and <code>last</code>, a derived <code>age</code>, and a multivalued <code>phone</code>. How many columns
      does the table Customer get, and how many tables are there in all?</>,
    answer: String.raw`3,\ \ 2`, verify: "3, 2",
    solution: (
      <>
        <p><code>Customer(id, first, last)</code> and <code>Phone(customer, number)</code>.</p>
        <p><strong>Check:</strong> the name itself gets no column, only its parts do. The age gets none at all.</p>
      </>
    ),
  },
  {
    id: "tb-a4", band: 1,
    statement: <>Room is a weak entity, owned by Building, whose key has one attribute. Its partial key is <code>number</code>, and it has one more attribute, <code>size</code>. How many columns does the table Room have, and
      how many of them form its primary key?</>,
    answer: String.raw`3,\ \ 2`, verify: "3, 2",
    solution: (
      <>
        <p><code>Room(building, number, size)</code>, with <code>building</code> and <code>number</code> as the key. <code>building</code> is a foreign key too.</p>
        <p><strong>Check:</strong> a column can be part of the primary key and a foreign key at the same time.</p>
      </>
    ),
  },
  {
    id: "tb-a5", band: 1, many: true,
    statement: <>Which are true?</>,
    options: opts(<>A many-to-many relationship always needs its own table.</>, <>A composite attribute becomes one column for each part.</>, <>A derived attribute needs a table of its own.</>, <>The table for a multivalued attribute contains the key of its owner.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p><strong>C</strong> mixes up derived and multivalued. A derived attribute isn&rsquo;t stored at all.</p>
        <p><strong>Check D:</strong> without the owner&rsquo;s key you&rsquo;d have a list of phone numbers and no idea whose they are.</p>
      </>
    ),
  },
  {
    id: "tb-b1", band: 2,
    statement: (
      <>
        Every order has exactly one customer. An order contains many products, a product appears in many orders, and <code>quantity</code> belongs to that link. How many tables do you need at least, and how many
        foreign keys do they have?
        <ErDraw
          h={196} max={440}
          label="Customer one to many Order, with Order total. Order many to many Product, with quantity on the relationship."
          nodes={[["thing", "Customer", 66, 30], ["link", "places", 210, 30], ["thing", "Order", 354, 30], ["link", "contains", 354, 118], ["thing", "Product", 128, 118], ["fact", "quantity", 354, 176]]}
          lines={[["quantity", "contains"], ["Customer", "places", "1"], ["Order", "places", "N", "total"], ["Order", "contains", "M"], ["Product", "contains", "N"]]}
        />
      </>
    ),
    answer: String.raw`4,\ \ 3`, verify: "4, 3",
    solution: (
      <>
        <Outline tables={["Customer: id*", "Order: number*, customer>Customer", "Product: code*", "Contains: order*>Order, product*>Product, quantity"]} />
        <p><strong>Check:</strong> three rectangles and one many-to-many. The one-to-many costs no table.</p>
      </>
    ),
  },
  {
    id: "tb-b2", band: 2,
    statement: <>Two relationships of Person with itself: &ldquo;has the manager&rdquo;, where each person has at most one, and &ldquo;knows&rdquo;, which is many-to-many. Empty cells are allowed. How many tables do you need for
      Person with only the first? With only the second?</>,
    answer: String.raw`1,\ \ 2`, verify: "1, 2",
    solution: (
      <>
        <Outline tables={["Person: id*, name, manager?>Person", "Knows: person*>Person, other*>Person"]} />
        <p>The first is one-to-many, so it&rsquo;s a column that points back at the same table. The second is many-to-many and gets its own.</p>
        <p><strong>Check:</strong> the person at the top has no manager. That&rsquo;s the empty cell.</p>
      </>
    ),
  },
  {
    id: "tb-b3", band: 2,
    statement: <>&ldquo;Takes&rdquo; links Student and Course, and has the attributes <code>grade</code> and <code>year</code>. Both keys have one attribute. How many columns does its table have if it&rsquo;s many-to-many? If each student
      takes exactly one course instead, how many columns does the table Student gain?</>,
    answer: String.raw`4,\ \ 3`, verify: "4, 3",
    solution: (
      <>
        <p><code>Takes(student, course, grade, year)</code> has 4. In the second case the link moves into Student: <code>course</code>, <code>grade</code> and <code>year</code>.</p>
        <p><strong>Check:</strong> one fewer, because the student&rsquo;s key is there already.</p>
      </>
    ),
  },
  {
    id: "tb-b4", band: 2, many: true,
    statement: <>Every passport belongs to exactly one person. A person has at most one passport, and many have none. Which designs store every fact once and leave no cell empty?</>,
    options: opts(<>Passport gets a column <code>person</code>.</>, <>Person gets a column <code>passport</code>.</>, <>One table holds persons and passports together.</>, <>Three tables: Person, Passport, and one for the links.</>),
    verify: "A, D",
    solution: (
      <>
        <p>A: every passport has its person. D works too, with one table more than needed.</p>
        <p><strong>B and C</strong> leave cells empty for everyone without a passport.</p>
        <p><strong>Check:</strong> in A, the column <code>person</code> must also be unique. Otherwise one person could hold two.</p>
      </>
    ),
  },
  {
    id: "tb-b5", band: 2,
    statement: <>One table holds 100 vehicles. Of these, 60 are cars, with 2 attributes that only cars have. The other 40 are trucks, with 3 attributes that only trucks have. How many cells are always empty?</>,
    answer: "260", verify: "260",
    solution: (
      <>
        <p>Each car leaves the 3 truck columns empty: 180. Each truck leaves the 2 car columns empty: 80. Together 260.</p>
        <p><strong>Check:</strong> the 5 special columns have 500 cells, and <code>60 × 2 + 40 × 3 = 240</code> are filled.</p>
      </>
    ),
  },
  {
    id: "tb-b6", band: 2, many: true,
    statement: <>You store a specialisation of Person using only the tables <code>Student(id, name, course)</code> and <code>Teacher(id, name, salary)</code>. Which problems can arise?</>,
    options: opts(<>A person who&rsquo;s neither has no place.</>, <>The name of a person who&rsquo;s both is stored twice.</>, <>To list all persons you have to read both tables.</>, <>A student&rsquo;s salary stays empty.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>So this design suits a total and disjoint specialisation. Then only C is left.</p>
        <p><strong>D</strong> belongs to the design with a single table. Here Student has no salary column.</p>
        <p><strong>Check:</strong> each of the three designs has its own price: joins, repeats or blanks.</p>
      </>
    ),
  },
  {
    id: "tb-b7", band: 2,
    statement: <>A ternary relationship links Supplier, Part and Project, each with a key of one attribute. How many columns does the primary key of its table have if nothing is limited? And if each part in each project comes from a
      single supplier?</>,
    answer: String.raw`3,\ \ 2`, verify: "3, 2",
    solution: (
      <>
        <p>Without a limit, only the triple is unique. With the limit, part and project fix the supplier, so <code>(part, project)</code> is the key and the supplier is an ordinary foreign key.</p>
        <p><strong>Check:</strong> it&rsquo;s the same as one-to-many: a side with a 1 drops out of the key.</p>
      </>
    ),
  },
  {
    id: "tb-b8", band: 2,
    statement: <>There are 50 departments and 1000 employees, and each employee is in at most one department. 100 are in none. How many cells are empty if the link is a column in Employee? How many rows does the link table have if it
      gets its own?</>,
    answer: String.raw`100,\ \ 900`, verify: "100, 900",
    solution: (
      <>
        <p>One cell for each of the 100 without a department. The table of links has one row for each of the 900 others.</p>
        <p><strong>Check:</strong> <code>100 + 900 = 1000</code>. The own table avoids blanks and costs a second copy of 900 employee keys.</p>
      </>
    ),
  },
  {
    id: "tb-c1", band: 3,
    statement: <>A and B are linked one-to-one, both total. B and C are linked one-to-many, with many C for each B, and every C takes part. C and D are linked many-to-many. What is the fewest number of tables if no fact is written
      twice and no cell may stay empty?</>,
    hints: [<span key="1">Start with four rectangles and three diamonds. Which of the seven have the same key?</span>, <span key="2">A, B and their diamond have one key. C and the diamond between B and C have one key.</span>],
    answer: "4", verify: "4",
    technique: "count the different keys",
    solution: (
      <>
        <p>Keys: that of A and B together, that of C, that of D, and the pair (C, D). Four different keys, four tables.</p>
        <p><strong>Check:</strong> every merge is safe, because all the participations that matter are total.</p>
      </>
    ),
  },
  {
    id: "tb-c2", band: 3,
    statement: <>A diagram has 10 entity sets, each with a key of one attribute, and 9 binary relationships: 4 are many-to-many, and 5 are one-to-many with the many side total. How many tables do you need at least, and how many foreign
      key columns do they have?</>,
    hints: [<span key="1">You don&rsquo;t need to draw it. What does each kind of relationship cost?</span>, <span key="2">A many-to-many costs a table and two foreign keys. And a one-to-many?</span>],
    answer: String.raw`14,\ \ 13`, verify: "14, 13",
    technique: "price each relationship, and add up",
    solution: (
      <>
        <p>Tables: <code>10 + 4 = 14</code>. Foreign keys: <code>4 × 2 + 5 × 1 = 13</code>.</p>
        <p><strong>Check:</strong> which entity is linked to which makes no difference.</p>
      </>
    ),
  },
  {
    id: "tb-c3", band: 3, many: true,
    statement: (
      <>
        Read this design backwards. No cell may be empty, and <code>lead</code> is unique in Project. What do you know about the diagram?
        <Outline tables={["Employee: id*, name, dept>Department", "Project: code*, lead>Employee", "Works: emp*>Employee, project*>Project, hours", "Department: name*"]} />
      </>
    ),
    hints: [<span key="1">Look at each arrow. How often can one row be the start of it, and how often the goal?</span>, <span key="2">Never empty means total. Unique means at most one. Which side does each of them talk about?</span>],
    options: opts(<>Employees and projects are linked many-to-many by Works.</>, <>Every employee has exactly one department.</>, <>Leading is one-to-one, and every project has a leader.</>, <>Every project has at least one employee working on it.</>),
    verify: "A, B, C",
    technique: "not empty is total, unique is at most one",
    solution: (
      <>
        <p>A: the key of Works is the pair. B: one cell, never empty. C: one leader for each project, and unique means that nobody leads two.</p>
        <p><strong>D:</strong> nothing stops a project from having no row in Works. Total participation on a many-to-many can&rsquo;t be seen in the tables.</p>
        <p><strong>Check:</strong> the same goes for the 1 side of a one-to-many. A department without employees is fine here.</p>
      </>
    ),
  },
  {
    id: "tb-c4", band: 3,
    statement: <>Country has a key of one attribute. State is weak and owned by Country, City is weak and owned by State, and Street is weak and owned by City. Each partial key has one attribute. How many columns does the primary key of
      Street have, and how many key columns do the four tables have together?</>,
    hints: [<span key="1">What does each one inherit from its owner?</span>, <span key="2">The whole key of the owner, and not just its last part.</span>],
    answer: String.raw`4,\ \ 10`, verify: "4, 10",
    technique: "a weak entity inherits the owner's whole key",
    solution: (
      <>
        <p>1, 2, 3 and 4 columns: the key grows by one at each step. Together <code>1 + 2 + 3 + 4 = 10</code>.</p>
        <p><strong>Check:</strong> &ldquo;Main Street&rdquo; needs its city, state and country. There&rsquo;s a Springfield in many states.</p>
      </>
    ),
  },
];
