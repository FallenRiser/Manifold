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
      <>
        <p>Go value by value through the shared column. x has 2 rows on the left and 2 on the right, so 4. y has 2 rows on the left and only one on the right, because <code>y 5</code> is stored once there, so 2. z gives 1.
          Together 7, and 5 of them are old.</p>
        <p><strong>Check:</strong> the two invented ones are <code>1 x 6</code> and <code>2 x 5</code>. Only x has two different partners on both sides.</p>
      </>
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
      <>
        <p>A: the shared A gives B, so it gives all of <code>AB</code>. B: the shared C gives D and E, so all of <code>CDE</code>.</p>
        <p><strong>C</strong> shares D, and D gives nothing. The rows <code>1 1 1 1 1</code> and <code>2 2 2 1 2</code> obey the rules, and their join has four rows. <strong>D</strong> shares nothing, so every row meets every row.
          The same two rows turn into four.</p>
        <p><strong>Check:</strong> the only key is <code>AC</code>. A and B have a part that contains it, C and D don&rsquo;t.</p>
      </>
    ),
  },
  {
    id: "sl-a3", band: 1, many: true,
    statement: <>A table has the columns A to E, and the rules <Fds>{"A -> B, B -> C, CD -> E"}</Fds>. One of its parts is <code>ACDE</code>. Which of these dependencies must hold in that part?</>,
    options: opts(<Fds>{"A -> C"}</Fds>, <Fds>{"C -> E"}</Fds>, <Fds>{"AD -> E"}</Fds>, <Fds>{"D -> E"}</Fds>),
    verify: "A, C",
    solution: (
      <>
        <p>Work with all the rules, B included, and look at the part only at the end. A gives B and then C. <code>AD</code> gives B, C, and with <code>CD</code> also E.</p>
        <p><strong>B</strong> and <strong>D</strong>: C alone gives nothing, and D alone gives nothing. The rule needs both.</p>
        <p><strong>Check:</strong> of the three written rules only <Fds>{"CD -> E"}</Fds> lies inside the part. The other two that hold there come from closures.</p>
      </>
    ),
  },
  {
    id: "sl-a4", band: 1,
    statement: <>A table has the columns A to D, and the rules <Fds>{"A -> BC, C -> D"}</Fds>. You build tables in third normal form, one for each left side. How many tables do you get, and how many columns do they have together?</>,
    answer: r`2,\ \ 5`, verify: "2, 5",
    solution: (
      <>
        <p>Written with single columns on the right, the rules are <Fds>{"A -> B, A -> C, C -> D"}</Fds>, and nothing in them can go. A gives the table <code>ABC</code>, C gives <code>CD</code>. A is the key of the whole table, and it&rsquo;s in <code>ABC</code> already, so you add nothing. That&rsquo;s{" "}
          <code>3 + 2 = 5</code> columns.</p>
        <p><strong>Check:</strong> 5 is one more than the 4 old columns, because C appears twice. It&rsquo;s what holds the two parts together.</p>
      </>
    ),
  },
  {
    id: "sl-a5", band: 1, many: true,
    statement: <>A table has the columns A to D, and the rules <Fds>{"A -> B, B -> C, C -> D"}</Fds>. You split it into <code>AB</code>, <code>BC</code> and <code>BD</code>. Which of these dependencies can still be checked without a join?</>,
    options: opts(<Fds>{"A -> B"}</Fds>, <Fds>{"B -> C"}</Fds>, <Fds>{"C -> D"}</Fds>, <Fds>{"A -> D"}</Fds>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A and B each lie in one part. For D: the part <code>BD</code> has the rule <Fds>{"B -> D"}</Fds>, which follows from the old rules. So A gives B in the first part, and B gives D in the third.</p>
        <p><strong>C</strong> is lost. C is only in <code>BC</code>, and it gives nothing there.</p>
        <p><strong>Check:</strong> the rows <code>1 5</code> and <code>2 5</code> in <code>BC</code>, with <code>1 7</code> and <code>2 8</code> in <code>BD</code>. Each part is fine, and yet the value 5 of C has two values of D.</p>
      </>
    ),
  },
  {
    id: "sl-b1", band: 2,
    statement: <>An old table has 9 different rows. You split it into two parts with no column in common. One part has 4 different rows, the other has 5. How many rows does the join give, and how many of them are invented?</>,
    answer: r`20,\ \ 11`, verify: "20, 11",
    solution: (
      <>
        <p>With nothing to agree on, every row meets every row: <code>4 × 5 = 20</code>. The 9 old ones are among them, so 11 are invented.</p>
        <p><strong>Check:</strong> the closure of no columns at all is empty, so it covers neither part. The test for two parts says the same.</p>
      </>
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
      <>
        <p>At the start the rows have 3, 2 and 3. <Fds>{"E -> D"}</Fds>: rows 1 and 2 agree in E, so row 2 gets D. <Fds>{"D -> B"}</Fds>: now all three rows agree in D, so rows 2 and 3 get B. <Fds>{"BC -> A"}</Fds>: rows 2 and 3
          agree in B and C, so row 2 gets A.</p>
        <p>Row 2 is full, so the split is lossless. Row 1 still lacks A and C, and row 3 lacks E.</p>
        <p><strong>Check:</strong> each row ends with the closure of its part: <code>BDE</code> gives nothing new, <code>CE</code> gives everything, <code>ACD</code> gives B.</p>
      </>
    ),
  },
  {
    id: "sl-b3", band: 2,
    statement: <>A table has the columns A to E, and the four rules <Fds>{"A -> E, E -> A, E -> C, AB -> D"}</Fds>. You split it into <code>AE</code>, <code>AC</code> and <code>BDE</code>. How many of the four rules don&rsquo;t lie
      inside one part? And how many of the four are lost?</>,
    answer: r`2,\ \ 0`, verify: "2, 0",
    solution: (
      <>
        <p><Fds>{"E -> C"}</Fds> and <Fds>{"AB -> D"}</Fds> lie in no part. Walk their closures inside the parts.</p>
        <p>E gives A in <code>AE</code>, and A gives C in <code>AC</code>. Kept. A and B: A gives E in <code>AE</code>. Now E and B are both in <code>BDE</code>, and together they give D there, since E gives A, and{" "}
          <code>AB</code> gives D. Kept.</p>
        <p><strong>Check:</strong> A and E always come together here. So a rule with one of them does the same work as a rule with the other.</p>
      </>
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
      <>
        <p>The cut gives <code>BD</code> and <code>ABC</code>. In <code>ABC</code> the left side A is a key, so you&rsquo;re done: 2 tables. <Fds>{"C -> D"}</Fds> is lost, because C and D aren&rsquo;t together any more, and C gives
          nothing else.</p>
        <p>From the left sides: <code>ABC</code>, <code>BD</code> and <code>CD</code>. Three tables, and every rule has its place.</p>
        <p><strong>Check:</strong> these three are all in Boyce-Codd normal form too. So a split in Boyce-Codd that loses nothing does exist here. But cutting never finds it, whichever violation you begin with.</p>
      </>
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
      <>
        <p>A: each cut shares exactly the left side of the violation, and that gives the whole first part. D: the routine with one table for each left side finds such a split.</p>
        <p><strong>B</strong> and <strong>C</strong> both fail for <Fds>{"AB -> C, C -> A"}</Fds>. Cutting gives <code>AC</code> and <code>BC</code>, and the first rule is lost. Building gives the single table <code>ABC</code>, where C
          isn&rsquo;t a superkey.</p>
        <p><strong>Check:</strong> one example for both, and that&rsquo;s no accident. Here you can&rsquo;t have Boyce-Codd and every rule at once.</p>
      </>
    ),
  },
  {
    id: "sl-b6", band: 2,
    statement: <>A table has the columns A to E, and the rules <Fds>{"A -> BC, B -> C, AB -> D, E -> D"}</Fds>. Find a minimal cover, and build tables in third normal form from it. How many tables do you get, and in how many of
      them does the column A appear?</>,
    answer: r`4,\ \ 2`, verify: "4, 2",
    solution: (
      <>
        <p>Minimal cover: in <Fds>{"AB -> D"}</Fds> the B can go, because A gives B. <Fds>{"A -> C"}</Fds> can go too, since A gives B and B gives C. What&rsquo;s left is <Fds>{"A -> B, A -> D, B -> C, E -> D"}</Fds>.</p>
        <p>Tables: <code>ABD</code>, <code>BC</code> and <code>DE</code>. The key of the whole table is <code>AE</code>, and none of the three contains it. So add <code>AE</code>. That&rsquo;s 4, and A is in two of them.</p>
        <p><strong>Check:</strong> without <code>AE</code> no part would contain a key, and the split would be lossy. Nobody could tell which A belongs to which E.</p>
      </>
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
      <>
        <p>B shares B. In these rows x always goes with 1 and y with 2, so nothing is invented. But the rule says that A gives B, not that B gives A. C shares C, and p, q and r each happen to have one D.</p>
        <p><strong>A</strong> works too, and not by luck: A gives <code>AB</code>. <strong>D</strong> doesn&rsquo;t work even here. The value p has two rows on both sides, and <code>1 y p 5</code> is one of the invented rows.</p>
        <p><strong>Check:</strong> add the row <code>3 x p 8</code>, which the rule allows. Now x has two values of A, and p has two values of D, so B and C both invent rows.</p>
      </>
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
      <>
        <p>(Ana, Ruiz) is there already, and Lind isn&rsquo;t a teacher in the other table. The other three get in.</p>
        <p>Ana now has Ruiz and Sato for the piano. So does Ben, who has Okafor for the cello as well. That&rsquo;s 2 pupils against the rule, and no table complained.</p>
        <p><strong>Check:</strong> the lost rule is <Fds>{"pupil instrument -> teacher"}</Fds>. The instrument is in one table and the pupil in the other, so you only see the mistake after a join.</p>
      </>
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
      <>
        <p>A: to keep <Fds>{"AB -> D"}</Fds> you need A, B and D in one table, as nothing else leads from <code>AB</code> to D. But in there D gives B and isn&rsquo;t a superkey. D is the same with <Fds>{"AC -> B"}</Fds> and{" "}
          <Fds>{"B -> C"}</Fds>.</p>
        <p><strong>B</strong> splits into <code>ABC</code> and <code>BCD</code>, both in Boyce-Codd, and each rule has its table. <strong>C</strong> splits into <code>ABD</code> and <code>CD</code>. There D points to C, and not back into{" "}
          <code>AB</code>.</p>
        <p><strong>Check:</strong> A and D are the pupil, the instrument and the teacher in other clothes: two columns give a third, and the third gives one of the two.</p>
      </>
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
      <>
        <p>Shared A: it gives everything, so every split works. Each of the other four columns goes left or right, <code>2 × 2 × 2 × 2 = 16</code>. Take away the two with an empty side, and halve, since the order doesn&rsquo;t count:{" "}
          <code>14 / 2 = 7</code>.</p>
        <p>Shared B: its closure is <code>BC</code>. So one part must be <code>BC</code>, and the other is <code>ABDE</code>: 1 way. C, D and E give nothing but themselves: 0 ways.</p>
        <p><strong>Check:</strong> there are <code>5 × 7 = 35</code> splits of this kind in all. You had to look at five closures.</p>
      </>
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
      <>
        <p>One row falls into one piece on each side, and they give that row back. So you need at least 2.</p>
        <p>And 2 are enough: let them agree on the closure of the shared columns, and nowhere else. They obey every rule. Each part has a column outside that closure, so there are 2 different pieces on each side, and all of them
          match. <code>2 × 2 = 4</code>.</p>
        <p><strong>Check:</strong> for <code>AB</code> and <code>BC</code> without any rules: <code>1 0 1</code> and <code>2 0 2</code> give also <code>1 0 2</code> and <code>2 0 1</code>.</p>
      </>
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
      <>
        <p>The only key is <code>AC</code>. In every option, one part contains <code>AB</code> and one contains <code>CD</code>, so no rule is lost. A and C have the part <code>AC</code>, and that settles it.</p>
        <p><strong>B</strong> and <strong>D</strong> have no part with both A and C. Without a key in some part, a split is always lossy.</p>
        <p><strong>Check:</strong> try A by joining two parts at a time, and you get stuck: no two of them have a lossless join. Only all three together do. The table method gets it right: row <code>AC</code> receives B from{" "}
          <code>ABD</code> and D from <code>BCD</code>.</p>
      </>
    ),
  },
];
