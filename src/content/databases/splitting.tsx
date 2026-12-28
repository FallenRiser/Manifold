import { MathBlock, M } from "@/components/Math";
import { Solve } from "@/components/Solve";
import { Fds, RowTable, Tables } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/splitting-tables. scripts/alg_cases/split.py reads the rows, the dependencies
// and the parts from this file, joins real rows, and runs the table method.
const r = String.raw;

export const SPLIT_PROBLEMS: Problem[] = [
  {
    id: "sl-a1", band: 1,
    statement: (
      <>
        You split this table into <code>AB</code> and <code>BC</code>, and join the two parts again. How many rows do you get, and how many of them are invented?
        <RowTable name="Old" cols="A B C" rows="1 x 5 | 2 x 6 | 3 y 5 | 4 y 5 | 5 z 7" />
      </>
    ),
    answer: r`7,\ \ 2`, verify: "7, 2",
    solution: (
      <Solve
        idea={<>Two steps. <strong>Split</strong>: write out each part, and equal rows become one. <strong>Join</strong>: for each value of the shared column B, every row on the left meets every row on the right. So multiply, and add. If more rows come out than you had, the extra ones are invented.</>}
        steps={[
          { do: <>The part <code>AB</code> has 5 rows. In <code>BC</code> the row (y, 5) would stand twice, so it’s stored once.</>, why: <><RowTable cols="B C" rows="x 5 | x 6 | y 5 | z 7" /></> },
          { do: <>Multiply for each value of B.</>, why: <><RowTable cols="B left right pairs" rows="x 2 2 4 | y 2 1 2 | z 1 1 1" /><MathBlock tight>{r`4 + 2 + 1 = 7`}</MathBlock></> },
          { do: <>The join has 7 rows, but the old table had only 5. So this many are wrong:</>, math: r`7 - 5 = 2 \text{ invented}` },
        ]}
        check={<>Find them: 1 x 6 and 2 x 5. In the old table 1 went with 5 and 2 with 6. After the split nobody knows that any more. Only x has several partners on <strong>both</strong> sides, so only x invents rows.</>}
      />
    ),
  },
  {
    id: "sl-a2", band: 1, many: true,
    statement: <>A table has the columns A to E, and the rules <Fds>{"A -> B, C -> DE"}</Fds>. Which of these splits are lossless?</>,
    options: opts(
      <><code>AB</code> and <code>ACDE</code></>,
      <><code>ABC</code> and <code>CDE</code></>,
      <><code>ABD</code> and <code>CDE</code></>,
      <><code>AB</code> and <code>CDE</code></>,
    ),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>A split into two parts is <strong>lossless</strong> if the shared columns determine <strong>all</strong> of one part. Then every row finds exactly its own partner. So work out the closure of the shared columns, and compare it with the two parts.</>}
        choices={[
          <>The two parts share A. From A you get B, so A is a key of the part <code>AB</code>. Then the join puts the right rows together again.</>,
          <>The two parts share C. From C you get D and E, so C is a key of the part <code>CDE</code>. So nothing wrong appears in the join.</>,
          <>The two parts share D. But D gives nothing except itself, so it’s no key of either part. Wrong rows can appear.</>,
          <>The two parts share no column. So in the join every row meets every row, and most of these rows are wrong.</>,
        ]}
        right="A, B"
        check={<>For C take the rows 1 1 1 1 1 and 2 2 2 1 2. They obey both rules, and D is 1 in both. So each left half meets each right half: four rows come back. For D the same two rows do it as well.</>}
      />
    ),
  },
  {
    id: "sl-a3", band: 1, many: true,
    statement: <>A table has the columns A to E, and the rules <Fds>{"A -> B, B -> C, CD -> E"}</Fds>. One of its parts is <code>ACDE</code>. Which of these dependencies must hold in that part?</>,
    options: opts(<Fds>{"A -> C"}</Fds>, <Fds>{"C -> E"}</Fds>, <Fds>{"AD -> E"}</Fds>, <Fds>{"D -> E"}</Fds>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Which rules hold in a <strong>part</strong>? Not only the written ones that fit inside. Work out closures with <strong>all</strong> rules, also by way of columns that aren’t in the part. Only at the end look at what’s in the part.</>}
        choices={[
          <>A gives B, and B gives C. So C is reached, by way of a column that the part doesn’t even have.</>,
          <>The rule needs C <strong>and</strong> D on the left. C alone doesn’t start it, so C alone doesn’t reach E.</>,
          <>From A you get B, and from B you get C. Together with D that’s CD, and it gives E. So A and D reach E.</>,
          <>Start from D and look for a rule that you can use. There’s none with D alone on the left. So nothing is reached, and E isn’t either.</>,
        ]}
        right="A, C"
        check={<>Of the three written rules only <Fds>{"CD -> E"}</Fds> lies inside the part. If you’d looked only at that one, you’d have missed A and C. That’s the most common mistake with splits.</>}
      />
    ),
  },
  {
    id: "sl-a4", band: 1,
    statement: <>A table has the columns A to D, and the rules <Fds>{"A -> BC, C -> D"}</Fds>. You build tables in third normal form, one for each left side. How many tables do you get, and how many columns do they have together?</>,
    answer: r`2,\ \ 5`, verify: "2, 5",
    solution: (
      <Solve
        idea={<>The routine for <strong>third normal form</strong>: take a minimal cover, make one table for each left side with everything it gives, and add a table with a key if no table contains one yet.</>}
        steps={[
          { do: <>With single columns on the right the rules are <Fds>{"A -> B, A -> C, C -> D"}</Fds>. Nothing can go.</> },
          { do: <>One table for each left side.</>, why: <><RowTable cols="left table columns" rows="A ABC 3 | C CD 2" /><MathBlock tight>{r`2 \text{ tables}`}</MathBlock></> },
          { do: <>The key of the whole is A, and it’s in <code>ABC</code> already. So nothing is added.</>, math: r`3 + 2 = 5 \text{ columns}` },
        ]}
        check={<>5 is one more than the 4 old columns, because C stands in both tables. That’s on purpose: C is what holds the two parts together.</>}
      />
    ),
  },
  {
    id: "sl-a5", band: 1, many: true,
    statement: <>A table has the columns A to D, and the rules <Fds>{"A -> B, B -> C, C -> D"}</Fds>. You split it into <code>AB</code>, <code>BC</code> and <code>BD</code>. Which of these dependencies can still be checked without a join?</>,
    options: opts(<Fds>{"A -> B"}</Fds>, <Fds>{"B -> C"}</Fds>, <Fds>{"C -> D"}</Fds>, <Fds>{"A -> D"}</Fds>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A rule can be checked without a join if it lies in one part, or if it <strong>follows</strong> from rules that lie in the parts. So first list what holds in each part (with closures), and then see how far you can walk.</>}
        steps={[
          { do: <>In <code>AB</code>: <Fds>{"A -> B"}</Fds>. In <code>BC</code>: <Fds>{"B -> C"}</Fds>. In <code>BD</code>: <Fds>{"B -> D"}</Fds>, since B gives C and C gives D.</> },
        ]}
        choices={[
          <>A and B are both columns of the first part, AB. So you can check the rule by looking at that table only.</>,
          <>B and C both lie in the second part, BC. So one table is enough here too.</>,
          <>C stands only in the part <code>BC</code>, and D only in <code>BD</code>. No part has both, and what can be checked in the parts doesn’t give the rule either. So it’s lost.</>,
          <>A gives B in the first part, and B gives D in the third.</>,
        ]}
        right="A, B, D"
        check={<>See the loss: in <code>BC</code> the rows (1, 5) and (2, 5), in <code>BD</code> the rows (1, 7) and (2, 8). Each part is fine. But after a join, C = 5 has the two values 7 and 8 for D. No single table notices.</>}
      />
    ),
  },
  {
    id: "sl-b1", band: 2,
    statement: <>An old table has 9 different rows. You split it into two parts with no column in common. One part has 4 different rows, the other has 5. How many rows does the join give, and how many of them are invented?</>,
    answer: r`20,\ \ 11`, verify: "20, 11",
    solution: (
      <Solve
        idea={<>If the parts share no column, there’s nothing to compare. So every row of one part meets every row of the other. The old rows are always among the result: a join after a split can invent rows, but it never loses any.</>}
        steps={[
          { do: <>There’s no common column, so every row meets every row.</>, math: r`4 \cdot 5 = 20` },
          { do: <>Only 9 of them were in the old table. The others are invented.</>, math: r`20 - 9 = 11` },
        ]}
        check={<>The test for two parts says the same: the closure of no columns at all is empty here, so it covers neither part. And 9 different rows fit with these numbers, since at most <M>{r`4 \cdot 5 = 20`}</M> are possible.</>}
      />
    ),
  },
  {
    id: "sl-b2", band: 2,
    statement: (
      <>
        A table has the columns A to E, and the rules <Fds>{"E -> D, D -> B, BC -> A"}</Fds>. You split it into <code>BDE</code>, <code>CE</code> and <code>ACD</code>, and use the table method, with one row for each part in this
        order. How many <code>a</code> does each of the three rows have at the end?
      </>
    ),
    answer: r`3,\ \ 5,\ \ 4`, verify: "3, 5, 4",
    solution: (
      <Solve
        idea={<>The <strong>table method</strong> works for any number of parts. One row for each part: an <code>a</code> where the part has the column, a blank where it hasn’t. Then use the rules: if two rows agree on the left side and one has an <code>a</code> on the right, the other gets it too. If some row becomes full, the split is lossless.</>}
        steps={[
          { do: <>Make a row for each part. Write an <code>a</code> where the part has the column, and a dot where it hasn’t.</>, why: <><RowTable cols="part A B C D E" rows="BDE . a . a a | CE . . a . a | ACD a . a a ." /></> },
          { do: <><Fds>{"E -> D"}</Fds>: rows 1 and 2 agree in E. So row 2 gets D.</> },
          { do: <><Fds>{"D -> B"}</Fds>: now all three have the <code>a</code> in D. So rows 2 and 3 get B.</> },
          { do: <><Fds>{"BC -> A"}</Fds>: rows 2 and 3 agree in B and C. So row 2 gets A.</>, why: <><RowTable cols="part A B C D E" rows="BDE . a . a a | CE a a a a a | ACD a a a a ." /></> },
          { do: <>Count the <code>a</code> in each row.</>, math: r`3, \quad 5, \quad 4` },
        ]}
        check={<>Row 2 is full, so the split is lossless. And each row ends with the <strong>closure</strong> of its part: BDE gives nothing new, CE gives everything, ACD gives B. That’s a quick way to test your table.</>}
      />
    ),
  },
  {
    id: "sl-b3", band: 2,
    statement: <>A table has the columns A to E, and the four rules <Fds>{"A -> E, E -> A, E -> C, AB -> D"}</Fds>. You split it into <code>AE</code>, <code>AC</code> and <code>BDE</code>. How many of the four rules don&rsquo;t lie
      inside one part? And how many of the four are lost?</>,
    answer: r`2,\ \ 0`, verify: "2, 0",
    solution: (
      <Solve
        idea={<>A rule that lies in no part isn’t lost yet. Try to <strong>walk</strong> from its left side to its right side, one part at a time: in each part, take what you have there, and add everything it gives (closure with all rules) that’s in this part.</>}
        steps={[
          { do: <><Fds>{"A -> E, E -> A"}</Fds> lie in <code>AE</code>. <Fds>{"E -> C"}</Fds> and <Fds>{"AB -> D"}</Fds> lie in no part.</>, math: r`2` },
          { do: <>Walk from E to C: in <code>AE</code>, E gives A. In <code>AC</code>, A gives C (since A gives E, and E gives C). Kept.</> },
          { do: <>Walk from A and B to D: in <code>AE</code>, A gives E. Now E and B are both in <code>BDE</code>. There they give D, because E gives A, and AB gives D. Kept.</>, math: r`0 \text{ lost}` },
        ]}
        check={<>Why does it work out? A and E always come together here, so a rule with one of them does the same work as a rule with the other. <Fds>{"EB -> D"}</Fds> stands in for <Fds>{"AB -> D"}</Fds>.</>}
      />
    ),
  },
  {
    id: "sl-b4", band: 2,
    statement: (
      <>
        A table has the columns A to D, and the three rules <Fds>{"A -> BC, B -> D, C -> D"}</Fds>. First you cut along <Fds>{"B -> D"}</Fds>, and go on until every table is in Boyce-Codd normal form. How many tables are there, and how
        many of the three rules are lost? Then you build tables from the left sides instead, for third normal form. How many tables are there now, and how many rules are lost?
      </>
    ),
    answer: r`2,\ \ 1,\ \ 3,\ \ 0`, verify: "2, 1, 3, 0",
    solution: (
      <Solve
        idea={<>Two routines, and you compare them. <strong>Cutting</strong> goes from the top: find a rule that breaks Boyce-Codd, cut it off, and go on. It never invents rows, but it can lose rules. <strong>Building</strong> goes from the left sides: it keeps every rule.</>}
        steps={[
          { do: <>Cut along <Fds>{"B -> D"}</Fds>: <code>BD</code> goes off, and <code>ABC</code> stays.</> },
          { do: <>In <code>ABC</code> the rule is <Fds>{"A -> BC"}</Fds>, and A is a key. Done.</>, math: r`2 \text{ tables}` },
          { do: <>Which rule is lost? C and D are no longer together, and C gives nothing else. So <Fds>{"C -> D"}</Fds> is.</>, math: r`1` },
          { do: <>Build from the left sides A, B and C.</>, math: r`ABC, \quad BD, \quad CD \quad\Rightarrow\quad 3 \text{ tables}, \quad 0 \text{ lost}` },
        ]}
        check={<>Look at the three tables again: in each of them the left side is a key, so they’re all in Boyce-Codd too. So a perfect split exists here, and cutting never finds it, whichever violation you begin with. That’s why you should try both.</>}
      />
    ),
  },
  {
    id: "sl-b5", band: 2, many: true,
    statement: <>Which are true for every table and every set of rules?</>,
    options: opts(
      <>Cutting along violations until all parts are in Boyce-Codd normal form gives a lossless split.</>,
      <>Cutting along violations until all parts are in Boyce-Codd normal form keeps every rule.</>,
      <>One table for each left side of a minimal cover, and one for a key if needed, gives only tables in Boyce-Codd normal form.</>,
      <>There is a lossless split into tables in third normal form that keeps every rule.</>,
    ),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>What does each routine <strong>promise</strong>? Cutting: Boyce-Codd and lossless. Building: third form, lossless, and all rules. To knock out a stronger claim, use the standard example <Fds>{"AB -> C, C -> A"}</Fds>.</>}
        choices={[
          <>Each cut shares exactly the left side of the violation, and that determines the whole part that’s cut off. So no row is invented.</>,
          <>In the example, cutting along <Fds>{"C -> A"}</Fds> gives <code>AC</code> and <code>BC</code>. Then <Fds>{"AB -> C"}</Fds> is lost.</>,
          <>In the example, building gives the single table <code>ABC</code>. There C is no superkey.</>,
          <>You can always build such a split: make one table from each rule of a minimal cover, and add a table with a key if none of them contains one. That’s lossless, keeps all rules, and is in third normal form.</>,
        ]}
        right="A, D"
        check={<>One example knocks out B and C, and that’s no accident: for these two rules you can’t have Boyce-Codd <strong>and</strong> all rules at once. Then you have to choose, and usually people keep the rules.</>}
      />
    ),
  },
  {
    id: "sl-b6", band: 2,
    statement: <>A table has the columns A to E, and the rules <Fds>{"A -> BC, B -> C, AB -> D, E -> D"}</Fds>. Find a minimal cover, and build tables in third normal form from it. How many tables do you get, and in how many of
      them does the column A appear?</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <Solve
        idea={<>First the <strong>minimal cover</strong>: trim the left sides, then drop rules that follow from the others. Then one table for each left side. And at the end the question that’s often forgotten: does some table contain a <strong>key</strong> of the whole?</>}
        steps={[
          { do: <>Trim <Fds>{"AB -> D"}</Fds>: A gives B anyway. So <Fds>{"A -> D"}</Fds>.</> },
          { do: <>Drop <Fds>{"A -> C"}</Fds>: it follows from A → B → C.</> },
          { do: <>What’s left: <Fds>{"A -> B, A -> D, B -> C, E -> D"}</Fds>.</>, why: <><RowTable cols="left table" rows="A ABD | B BC | E DE" /></> },
          { do: <>The key of the whole table: A and E are on no right side, and AE gives everything. No table contains both. So add one.</>, math: r`3 + 1 = 4 \text{ tables}` },
          { do: <>A stands in <code>ABD</code> and in <code>AE</code>.</>, math: r`2` },
        ]}
        check={<>What does the table <code>AE</code> do? It has no rule inside, but without it nobody could tell which A belongs to which E. The split would invent rows.</>}
      />
    ),
  },
  {
    id: "sl-b7", band: 2, many: true,
    statement: (
      <>
        The only rule is <Fds>{"A -> B"}</Fds>. Which splits give back exactly these four rows, but <em>only by luck</em>, since the rule doesn&rsquo;t promise it?
        <RowTable name="Now" cols="A B C D" rows="1 x p 5 | 1 x q 6 | 2 y p 5 | 2 y r 7" />
      </>
    ),
    options: opts(
      <><code>AB</code> and <code>ACD</code></>,
      <><code>AB</code> and <code>BCD</code></>,
      <><code>ABC</code> and <code>CD</code></>,
      <><code>ACD</code> and <code>BC</code></>,
    ),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>Two different questions. Does the split give back these four rows <strong>now</strong>? And does the rule <strong>promise</strong> it for all rows that may still come? “By luck” means: yes to the first, no to the second. The rule gives only <code>A⁺ = AB</code>.</>}
        choices={[
          <>Shared is A, and it gives all of <code>AB</code>. That’s promised, not luck.</>,
          <>Shared is B. In these rows x always goes with 1 and y with 2, so nothing is invented. But the rule doesn’t say that B gives A. Luck.</>,
          <>Shared is C. p has only D = 5, q only 6, r only 7. So nothing is invented. But no rule says so. Luck.</>,
          <>Shared is C. p stands with 1 and with 2, and with x and with y. So <code>1 y p 5</code> is invented. It doesn’t even work now.</>,
        ]}
        right="B, C"
        check={<>Add the row 3 x p 8, which the rule allows. Now x has two values of A, and p has two values of D. B and C both invent rows, and A still works.</>}
      />
    ),
  },
  {
    id: "sl-b8", band: 2,
    statement: (
      <>
        A pupil should have only one teacher for each instrument. But the table was split, and each part only checks its own key and the foreign key. You try to insert five rows into Pupil: (Ana, Sato), (Ana, Ruiz), (Ben, Ruiz),
        (Ben, Sato) and (Cem, Lind). How many are accepted? And how many pupils then have two teachers for the same instrument?
        <Tables>
          <RowTable name="Teacher" cols="teacher* instrument" rows="Ruiz piano | Sato piano | Okafor cello" />
          <RowTable name="Pupil" cols="pupil* teacher*>" rows="Ana Ruiz | Ben Okafor" />
        </Tables>
      </>
    ),
    answer: r`3,\ \ 2`, verify: "3, 2",
    solution: (
      <Solve
        idea={<>Each table checks only what it can <strong>see</strong>: its own key, and the foreign key to the other table. The rule “one teacher for each pupil and instrument” needs both tables, so nobody checks it. Go through the inserts one at a time.</>}
        steps={[
          { do: <>Try the inserts one after the other. Each time, check the key of the part and the foreign key.</>, why: <><RowTable cols="row verdict reason" rows="(Ana,_Sato) in new_pair,_teacher_exists | (Ana,_Ruiz) out is_there_already | (Ben,_Ruiz) in new_pair | (Ben,_Sato) in new_pair | (Cem,_Lind) out no_teacher_Lind" /></> },
          { do: <>So this many get in:</>, math: r`3` },
          { do: <>Look at who has two teachers for one instrument. Ana has Ruiz and Sato, both piano. Ben has Ruiz and Sato, both piano (and Okafor for the cello).</>, math: r`2` },
        ]}
        check={<>The lost rule is <Fds>{"pupil instrument -> teacher"}</Fds>. The instrument stands in one table and the pupil in the other, so you only see the mistake after a join. That’s the price of this split.</>}
      />
    ),
  },
  {
    id: "sl-c1", band: 3, many: true,
    statement: <>Four tables, each with the columns A to D and its own rules. For which of them does <em>every</em> split into Boyce-Codd tables lose a rule?</>,
    hints: [
      <span key="1">Don&rsquo;t split anything. When is a table that holds all columns of a rule not in Boyce-Codd?</span>,
      <span key="2">Look for a rule whose right side points back into its own left side: L gives r, and r gives a column of L, but not all of it.</span>,
    ],
    options: opts(<Fds>{"AB -> CD, D -> B"}</Fds>, <Fds>{"A -> BC, BC -> D"}</Fds>, <Fds>{"AB -> D, C -> D, D -> C"}</Fds>, <Fds>{"AC -> B, B -> C, C -> D"}</Fds>),
    verify: "A, D",
    technique: "look for a rule that points back into the left side of another",
    solution: (
      <Solve
        idea={<>Look for the pattern that makes Boyce-Codd and all rules impossible: two columns give a third, and the third gives <strong>one of the two</strong> back. To keep the first rule you need all three together, and there the second rule breaks Boyce-Codd. Where the pattern is missing, find a split that works.</>}
        choices={[
          <><Fds>{"AB -> D"}</Fds> needs A, B and D in one table. In it D gives B, and D is no superkey. The pattern.</>,
          <>Take <code>ABC</code> and <code>BCD</code>. In the first A is the key, in the second BC. Each rule has its table.</>,
          <>Take <code>ABD</code> and <code>CD</code>. D gives C, not A or B. So nothing breaks in <code>ABD</code>.</>,
          <><Fds>{"AC -> B"}</Fds> needs A, B and C together. In it B gives C, and B is no superkey. The pattern again.</>,
        ]}
        right="A, D"
        check={<>A and D are the pupil, the instrument and the teacher from above in other clothes: pupil and instrument give the teacher, and the teacher gives the instrument.</>}
      />
    ),
  },
  {
    id: "sl-c2", band: 3,
    statement: <>A table has the columns A to E, and the rules <Fds>{"A -> BCDE, B -> C"}</Fds>. In how many ways can you cut it into two parts that share <em>exactly one</em> column, so that the split is lossless? (Each part has at least
      two columns, and it doesn&rsquo;t matter which part you name first.)</>,
    hints: [<span key="1">Sort by the shared column. For three of the five there&rsquo;s nothing to do.</span>, <span key="2">If the shared column is a key, any way of dealing out the others will do. How many ways are there?</span>],
    answer: "8", verify: "8",
    technique: "go through the closures of the shared column, not through the splits",
    solution: (
      <Solve
        idea={<>The split is lossless if the <strong>shared</strong> column gives one whole part. So go through the five columns, and work out the closure of each. Then count in how many ways the others can be spread.</>}
        steps={[
          { do: <>Shared A: it gives everything, so every split works. Each of the other 4 columns goes left or right. Take away the two with an empty side, and halve, since the order doesn’t count.</>, math: r`\frac{2^4 - 2}{2} = 7` },
          { do: <>Shared B: its closure is BC. So one part must be <code>BC</code>, and the other <code>ABDE</code>.</>, math: r`1` },
          { do: <>Shared C, D or E: they give only themselves.</>, math: r`0` },
          { do: <>Add up the splits that work.</>, math: r`7 + 1 = 8` },
        ]}
        check={<>How many splits of this kind are there at all? 7 for each shared column, so <M>{r`5 \cdot 7 = 35`}</M>. Of those, 8 are lossless. And you had to look at only five closures.</>}
      />
    ),
  },
  {
    id: "sl-c3", band: 3,
    statement: <>Somebody splits a table into two parts, and by the rules the split isn&rsquo;t lossless. You want to prove it with an example. What&rsquo;s the smallest number of rows, obeying the rules, for which the join invents
      something? And how many rows does the join have for that example?</>,
    hints: [<span key="1">Can the join of one row with itself give anything new?</span>, <span key="2">The shared columns give neither part. So let two rows agree in everything that the shared columns give, and nowhere else.</span>],
    answer: r`2,\ \ 4`, verify: "2, 4",
    technique: "two rows that agree on a closure and nowhere else",
    solution: (
      <Solve
        idea={<>How small can a counterexample be? One row can’t do it. Then try to build one with two rows: let them agree exactly on what’s <strong>forced</strong> (the closure of the shared columns), and differ everywhere else.</>}
        steps={[
          { do: <>One row falls into one piece on each side, and the join puts them together again. Nothing is invented. So you need at least</>, math: r`2` },
          { do: <>Take two rows that agree on the closure of the shared columns and nowhere else. They break no rule: whatever they agree on, they also agree on everything it gives.</> },
          { do: <>The split isn’t lossless, so each part has a column outside that closure. So there are 2 different pieces on each side, and they all agree on the shared columns.</>, math: r`2 \cdot 2 = 4 \text{ rows}` },
        ]}
        check={<>The smallest example: <code>AB</code> and <code>BC</code> without rules, with the rows 1 0 1 and 2 0 2. The join also gives 1 0 2 and 2 0 1. So two rows are always enough to prove that a split is bad.</>}
      />
    ),
  },
  {
    id: "sl-c4", band: 3, many: true,
    statement: <>A table has the columns A to D, and the rules <Fds>{"A -> B, C -> D"}</Fds>. Which of these splits are lossless?</>,
    hints: [<span key="1">All four keep both rules. When a split keeps every rule, one question decides.</span>, <span key="2">What&rsquo;s the key of the whole table, and which part contains it?</span>],
    options: opts(
      <><code>AC</code>, <code>ABD</code> and <code>BCD</code></>,
      <><code>AB</code>, <code>CD</code> and <code>BD</code></>,
      <><code>AB</code>, <code>AC</code> and <code>CD</code></>,
      <><code>ABD</code> and <code>BCD</code></>,
    ),
    verify: "A, C",
    technique: "if no rule is lost, look for a part that contains a key",
    solution: (
      <Solve
        idea={<>The only key is AC, because A and C are on no right side. For more than two parts use the table method, or this shortcut: if no rule is lost, the split is lossless exactly if some part contains a <strong>key</strong>.</>}
        steps={[
          { do: <>In every option, one part contains <code>AB</code> and one contains <code>CD</code>. So no rule is lost.</> },
        ]}
        choices={[
          <>From A you get B, and from C you get D. So AC is a key of the whole table, and it’s one of the parts. With a key in one part, the other columns can be hung on again without a mistake.</>,
          <>The key AC isn’t inside any part. So nothing remembers which A belongs to which C, and the join mixes them up.</>,
          <>Again one part is the key AC. B is joined on over A, and D over C, and no wrong rows can appear.</>,
          <>The key AC isn’t inside either part: <code>ABD</code> has no C, and <code>BCD</code> has no A. So the join can put wrong pairs together.</>,
        ]}
        right="A, C"
        check={<>In A, no two of the three parts have a lossless join, only all three together. The table method gets it right: the row of <code>AC</code> receives B from <code>ABD</code> and D from <code>BCD</code>, and it’s full.</>}
      />
    ),
  },
];
