import { MathBlock, M } from "@/components/Math";
import { Solve } from "@/components/Solve";
import { RowTable, ErDraw, Outline } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/from-diagram-to-tables. Recomputed in scripts/alg_cases/ertables.py.

const r = String.raw;

export const TABLE_PROBLEMS: Problem[] = [
  {
    id: "tb-a1", band: 1,
    statement: <>Student and Course are linked many-to-many, and each has a key with one attribute. How many tables do you need, and how many columns does the primary key of the relationship&rsquo;s table
      have?</>,
    answer: String.raw`3,\ \ 2`, verify: "3, 2",
    solution: (
      <Solve
        idea={<>Each entity gets a table. A <strong>many-to-many</strong> relationship gets one too, because neither side has room for several partners in one cell. Its rows are pairs, and only the pair is unique.</>}
        steps={[
          { do: <>Student, Course and the links.</>, math: r`3 \text{ tables}` },
          { do: <>The key of the links: student and course together.</>, math: r`2 \text{ columns}` },
        ]}
        check={<>Try <code>student</code> alone as the key: then each student could appear only once, so take one course only. With <code>course</code> alone, each course would have one student. So both are needed.</>}
      />
    ),
  },
  {
    id: "tb-a2", band: 1,
    statement: <>A department has many employees, and each employee works in exactly one department. Where does the foreign key go?</>,
    options: opts(<>into Employee</>, <>into Department</>, <>into both</>, <>into a table of its own, always</>),
    verify: "A",
    solution: (
      <Solve
        idea={<>In a <strong>one-to-many</strong> relationship the foreign key goes to the “many” side. There, each row has only <strong>one</strong> partner, and one value fits into one cell.</>}
        choices={[
          <>Each employee has exactly one department. One cell is enough.</>,
          <>A department has many employees. One cell can’t hold them all.</>,
          <>Then the same fact would be stored twice, and the two could contradict each other.</>,
          <>You <strong>can</strong> do that, but you don’t have to: a column on the “many” side does the same. So “always” makes it wrong.</>,
        ]}
        right="A"
        check={<>Ask for each side: “how many partners can one row have?” Where the answer is one, the foreign key fits in.</>}
      />
    ),
  },
  {
    id: "tb-a3", band: 1,
    statement: <>A customer has a key <code>id</code>, a composite <code>name</code> made of <code>first</code> and <code>last</code>, a derived <code>age</code>, and a multivalued <code>phone</code>. How many columns
      does the table Customer get, and how many tables are there in all?</>,
    answer: String.raw`3,\ \ 2`, verify: "3, 2",
    solution: (
      <Solve
        idea={<>Four kinds of attributes. A simple one becomes a column. A <strong>composite</strong> one: a column for each part, none for the whole. A <strong>derived</strong> one: nothing, it’s worked out. A <strong>multivalued</strong> one: a table of its own, with the owner’s key.</>}
        steps={[
          { do: <>Go through the attributes.</>, why: <><RowTable cols="attribute kind becomes" rows="id key 1_column | name composite 2_columns | age derived nothing | phone multivalued own_table" /></> },
          { do: <>Columns of Customer: id, first, last.</>, math: r`3` },
          { do: <>Tables: Customer and Phone.</>, math: r`2` },
        ]}
        check={<>Phone has the columns customer and number, and both together are the key: one customer can have several numbers, and two people may share one.</>}
      />
    ),
  },
  {
    id: "tb-a4", band: 1,
    statement: <>Room is a weak entity, owned by Building, whose key has one attribute. Its partial key is <code>number</code>, and it has one more attribute, <code>size</code>. How many columns does the table Room have, and
      how many of them form its primary key?</>,
    answer: String.raw`3,\ \ 2`, verify: "3, 2",
    solution: (
      <Solve
        idea={<>A <strong>weak entity</strong> borrows the key of its owner. So its table contains the owner’s key as a foreign key, and the primary key is that plus the partial key.</>}
        steps={[
          { do: <>The weak entity gets its own columns and the key of its owner:</>, math: r`\text{building, number, size} \quad\Rightarrow\quad 3` },
          { do: <>Its number repeats from building to building. So the key needs both:</>, math: r`\text{building, number} \quad\Rightarrow\quad 2` },
        ]}
        check={<><code>building</code> does two jobs: it’s part of the primary key and it’s a foreign key. That’s allowed. And if a building is torn down, its rooms should go too, so ON DELETE CASCADE fits here.</>}
      />
    ),
  },
  {
    id: "tb-a5", band: 1, many: true,
    statement: <>Which are true?</>,
    options: opts(<>A many-to-many relationship always needs its own table.</>, <>A composite attribute becomes one column for each part.</>, <>A derived attribute needs a table of its own.</>, <>The table for a multivalued attribute contains the key of its owner.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Go through the rules for turning a diagram into tables, and check each sentence. The guiding question is always: how many values does a cell have to hold?</>}
        choices={[
          <>Both sides can have several partners, so neither has room for a foreign key.</>,
          <>A cell can only hold one simple value. So a name made of first and last name becomes two columns.</>,
          <>A derived attribute isn’t stored at all. It’s the multivalued one that needs its own table.</>,
          <>Without the owner’s key you’d have a list of phone numbers and no idea whose they are.</>,
        ]}
        right="A, B, D"
        check={<>C mixes up two words that both have a special oval: dashed for derived, double for multivalued.</>}
      />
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
      <Solve
        idea={<>Read the diagram piece by piece. Three entities make three tables. One-to-many: a foreign key on the “many” side. Many-to-many: a table with two foreign keys, and the attribute of the link goes in there too.</>}
        steps={[
          { do: <>Each entity gets a table, and the many-to-many link gets one more.</>, why: <><Outline tables={["Customer: id*", "Order: number*, customer>Customer", "Product: code*", "Contains: order*>Order, product*>Product, quantity"]} /><MathBlock tight>{r`3 + 1 = 4`}</MathBlock></> },
          { do: <>The foreign keys: one in Order, two in Contains.</>, math: r`1 + 2 = 3` },
        ]}
        check={<>Why does <code>quantity</code> belong in Contains? It says how many pieces of <strong>this</strong> product are in <strong>this</strong> order. In Product it would be the same for all orders, and in Order the same for all products.</>}
      />
    ),
  },
  {
    id: "tb-b2", band: 2,
    statement: <>Two relationships of Person with itself: &ldquo;has the manager&rdquo;, where each person has at most one, and &ldquo;knows&rdquo;, which is many-to-many. Empty cells are allowed. How many tables do you need for
      Person with only the first? With only the second?</>,
    answer: String.raw`1,\ \ 2`, verify: "1, 2",
    solution: (
      <Solve
        idea={<>A table can point at itself. The rules stay the same: “at most one” fits into a column, “many” on both sides needs a table of its own.</>}
        steps={[
          { do: <>With only the manager: each person has at most one, so it’s a column that points back at Person.</>, math: r`1 \text{ table}` },
          { do: <>With only “knows”: pairs of people, in a table of their own.</>, math: r`2 \text{ tables}` },
          { do: <>Here are both side by side.</>, why: <><Outline tables={["Person: id*, name, manager?>Person", "Knows: person*>Person, other*>Person"]} /></> },
        ]}
        check={<>The person at the top has no manager. That’s the empty cell the question allows. In Knows both foreign keys point at Person, so they need two different names: <code>person</code> and <code>other</code>.</>}
      />
    ),
  },
  {
    id: "tb-b3", band: 2,
    statement: <>&ldquo;Takes&rdquo; links Student and Course, and has the attributes <code>grade</code> and <code>year</code>. Both keys have one attribute. How many columns does its table have if it&rsquo;s many-to-many? If each student
      takes exactly one course instead, how many columns does the table Student gain?</>,
    answer: String.raw`4,\ \ 3`, verify: "4, 3",
    solution: (
      <Solve
        idea={<>The table of a many-to-many relationship has both keys and all attributes of the link. If the relationship becomes one-to-many, everything moves into the “many” side. But that side’s own key is there already.</>}
        steps={[
          { do: <>Many-to-many needs a table of pairs. It takes both keys and the two attributes of the link:</>, math: r`\text{student, course, grade, year} \quad\Rightarrow\quad 4` },
          { do: <>Each student has exactly one course: the link moves into Student.</>, math: r`\text{course, grade, year} \quad\Rightarrow\quad 3` },
        ]}
        check={<>One fewer, because the student’s key needn’t be written again. And the attributes of the link move along: with only one course for each student, there’s only one grade and one year.</>}
      />
    ),
  },
  {
    id: "tb-b4", band: 2, many: true,
    statement: <>Every passport belongs to exactly one person. A person has at most one passport, and many have none. Which designs store every fact once and leave no cell empty?</>,
    options: opts(<>Passport gets a column <code>person</code>.</>, <>Person gets a column <code>passport</code>.</>, <>One table holds persons and passports together.</>, <>Three tables: Person, Passport, and one for the links.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>One-to-one, but with a difference: every passport has a person, and not every person has a passport. So put the foreign key where it’s <strong>never empty</strong>.</>}
        choices={[
          <>Every passport has exactly one person. No cell is empty.</>,
          <>Then everyone without a passport has an empty cell in Person. The question wants a design without empty cells.</>,
          <>The same: for everyone without a passport all passport columns are empty.</>,
          <>Only real links are stored. Nothing is empty. One table more than needed, but it was only asked for no blanks and no repeats.</>,
        ]}
        right="A, D"
        check={<>In A the column <code>person</code> must also be <strong>unique</strong>. Otherwise one person could have two passports, and the one-to-one would be lost.</>}
      />
    ),
  },
  {
    id: "tb-b5", band: 2,
    statement: <>One table holds 100 vehicles. Of these, 60 are cars, with 2 attributes that only cars have. The other 40 are trucks, with 3 attributes that only trucks have. How many cells are always empty?</>,
    answer: "260", verify: "260",
    solution: (
      <Solve
        idea={<>One table for everything has a column for each special attribute. Every vehicle leaves the columns of the <strong>other</strong> kind empty.</>}
        steps={[
          { do: <>Each of the 60 cars leaves the 3 truck columns empty.</>, math: r`60 \cdot 3 = 180` },
          { do: <>Each of the 40 trucks leaves the 2 car columns empty.</>, math: r`40 \cdot 2 = 80` },
          { do: <>Add up the empty cells.</>, math: r`180 + 80 = 260` },
        ]}
        check={<>Count the filled ones: <M>{r`60 \cdot 2 + 40 \cdot 3 = 240`}</M>. And all special cells are <M>{r`100 \cdot 5 = 500 = 240 + 260`}</M>. More than half are empty. Separate tables would avoid that and cost a join.</>}
      />
    ),
  },
  {
    id: "tb-b6", band: 2, many: true,
    statement: <>You store a specialisation of Person using only the tables <code>Student(id, name, course)</code> and <code>Teacher(id, name, salary)</code>. Which problems can arise?</>,
    options: opts(<>A person who&rsquo;s neither has no place.</>, <>The name of a person who&rsquo;s both is stored twice.</>, <>To list all persons you have to read both tables.</>, <>A student&rsquo;s salary stays empty.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>There’s no table Person here. So go through the kinds of people: neither, only one, both. And ask where each fact about them is stored.</>}
        choices={[
          <>There are only the tables Student and Teacher. Somebody who’s neither fits in none of them, so they can’t be stored.</>,
          <>They have a row in Student and one in Teacher, each with the name.</>,
          <>The names are spread over two tables. To see everybody, you have to read both and put the lists together.</>,
          <>Student has no salary column at all. That problem belongs to the design with <strong>one</strong> table.</>,
        ]}
        right="A, B, C"
        check={<>If everybody is exactly one of the two (total and disjoint), A and B can’t happen, and only C is left. So this design suits that case. Each of the three designs has its price: joins, repeats or blanks.</>}
      />
    ),
  },
  {
    id: "tb-b7", band: 2,
    statement: <>A ternary relationship links Supplier, Part and Project, each with a key of one attribute. How many columns does the primary key of its table have if nothing is limited? And if each part in each project comes from a
      single supplier?</>,
    answer: String.raw`3,\ \ 2`, verify: "3, 2",
    solution: (
      <Solve
        idea={<>A ternary relationship becomes a table with three foreign keys. Its key is the smallest part that’s surely unique. Without limits that’s the whole triple. A rule “these two fix the third” takes the third out of the key.</>}
        steps={[
          { do: <>No limits: supplier, part and project.</>, math: r`3` },
          { do: <>Part and project fix the supplier.</>, math: r`(\text{part, project}) \to \text{supplier} \quad\Rightarrow\quad 2` },
        ]}
        check={<>It’s the same as with two entities. In one-to-many, the side with the 1 drops out of the key. Here the supplier is that side. It’s still in the table, as an ordinary foreign key.</>}
      />
    ),
  },
  {
    id: "tb-b8", band: 2,
    statement: <>There are 50 departments and 1000 employees, and each employee is in at most one department. 100 are in none. How many cells are empty if the link is a column in Employee? How many rows does the link table have if it
      gets its own?</>,
    answer: String.raw`100,\ \ 900`, verify: "100, 900",
    solution: (
      <Solve
        idea={<>Two designs for the same link. As a column, everybody has a cell, also those without a department. As a table of its own, only real links are stored.</>}
        steps={[
          { do: <>The column in Employee: one empty cell for each without a department.</>, math: r`100` },
          { do: <>The table of links: one row for everyone else.</>, math: r`1000 - 100 = 900` },
        ]}
        check={<>Which is better? The column costs 100 blanks. The table costs 900 rows, each with a second copy of the employee key, and a join for every question. With so few blanks, most people would take the column.</>}
      />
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
      <Solve
        idea={<>Facts with the <strong>same key</strong> can share a table. So count the different keys. Merging is only allowed if no cell stays empty, and that’s what the total participations guarantee.</>}
        steps={[
          { do: <>A and B, one-to-one and both total: they always come together, so one table.</> },
          { do: <>C with its B: a foreign key in C, never empty, because every C takes part.</> },
          { do: <>D has nobody to go together with, so it gets its own table.</> },
          { do: <>C and D, many-to-many: a table of pairs.</>, math: r`1 + 1 + 1 + 1 = 4` },
        ]}
        check={<>List the keys: that of A and B, that of C, that of D, and the pair (C, D). Four different keys, four tables. If B weren’t total towards A, merging the two would leave blanks, and you’d need one more table.</>}
      />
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
      <Solve
        idea={<>You don’t need to see the diagram. Each kind of relationship costs a fixed amount: many-to-many one table with two foreign keys, one-to-many no table and one foreign key.</>}
        steps={[
          { do: <>Tables: 10 entities and 4 many-to-many.</>, math: r`10 + 4 = 14` },
          { do: <>Each many-to-many table has two foreign keys, and each one-to-many link adds one:</>, math: r`4 \cdot 2 + 5 \cdot 1 = 13` },
        ]}
        check={<>Why “with the many side total”? Then the foreign key column is never empty, so nobody needs an extra table to avoid blanks. Which entity is linked to which makes no difference.</>}
      />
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
      <Solve
        idea={<>Now go from the tables back to the diagram. A foreign key column says “one”, and “never empty” says “at least one”. A unique column says “at most one” from the other side. A table with a pair as key is many-to-many. What can’t be seen in the tables, you don’t know.</>}
        choices={[
          <>The key of Works is the pair of employee and project. So many-to-many.</>,
          <>Each employee has one cell <code>dept</code>, so there can’t be two departments. The cell may not be empty, so there’s at least one. Together: exactly one.</>,
          <>One cell <code>lead</code>, never empty: each project has exactly one leader. Unique: nobody leads two.</>,
          <>A project may simply have no row in Works. Nothing stops that.</>,
        ]}
        right="A, B, C"
        check={<>The same goes for departments: one without employees is fine here. “At least one” on the side without a foreign key can’t be read off the tables. It has to be checked in another way.</>}
      />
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
      <Solve
        idea={<>Each weak entity takes over the <strong>whole</strong> key of its owner and adds its own partial key. So the key gets one column longer at each step down.</>}
        steps={[
          { do: <>Each weak entity takes over the whole key of its owner and adds a column of its own.</>, why: <><RowTable cols="entity key columns" rows="Country country 1 | State country,_state 2 | City country,_state,_city 3 | Street country,_state,_city,_street 4" /></> },
          { do: <>At the end of the chain, the key of Street has this many columns.</>, math: r`4` },
          { do: <>Add up the key columns of all four tables.</>, math: r`1 + 2 + 3 + 4 = 10` },
        ]}
        check={<>“Main Street” needs its city, and “Springfield” needs its state, because there’s a Springfield in many states. Such long keys are clumsy, and that’s why people often give each table a plain number as its key.</>}
      />
    ),
  },
];
