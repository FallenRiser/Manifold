import { M } from "@/components/Math";
import { Solve } from "@/components/Solve";
import { Alg, RowTable, Tables } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/relational-algebra. scripts/alg_cases/algebra.py reads the tables and the
// expressions from this file and evaluates them.
const r = String.raw;

export const ALGEBRA_PROBLEMS: Problem[] = [
  {
    id: "ra-a1", band: 1,
    statement: (
      <>
        How many rows does <Alg>{"σ[C > 5](R)"}</Alg> have? And <Alg>{"π[B](R)"}</Alg>?
        <RowTable name="R" cols="A* B C" rows="1 x 5 | 2 x 7 | 3 y 5 | 4 z 9" />
      </>
    ),
    answer: r`2,\ \ 3`, verify: "2, 3",
    solution: (
      <Solve
        idea={<>Two basic operators. <strong>Selection</strong> σ keeps some of the rows: every row that passes the test. <strong>Projection</strong> π keeps some of the columns. And the result of an expression is a <strong>set</strong>, so if two rows become equal after a projection, only one of them stays.</>}
        steps={[
          { do: <><Alg>{"σ[C > 5](R)"}</Alg>: look at column C. The values are 5, 7, 5, 9. Above 5 are 7 and 9.</>, why: <><RowTable cols="A B C" rows="2 x 7 | 4 z 9" />2 rows.</> },
          { do: <><Alg>{"π[B](R)"}</Alg>: write out column B: x, x, y, z. The x stands there twice and counts once.</>, why: <><RowTable cols="B" rows="x | y | z" />3 rows.</> },
        ]}
        check={<>A selection never merges rows, because it keeps them whole, with their key. A projection can, as soon as you drop the key. Notice also that “above 5” doesn’t include 5 itself.</>}
      />
    ),
  },
  {
    id: "ra-a2", band: 1,
    statement: <>R has 6 rows and 3 columns, S has 7 rows and 4 columns, and they share one column name. How many rows and how many columns does the cross product have? How many columns does the natural join have?</>,
    answer: r`42,\ \ 7,\ \ 6`, verify: "42, 7, 6",
    solution: (
      <Solve
        idea={<>The <strong>cross product</strong> puts every row of R next to every row of S. So the rows multiply and the columns add up. The <strong>natural join</strong> compares the columns with the same name and writes them only once.</>}
        steps={[
          { do: <>Rows of the cross product.</>, math: r`6 \cdot 7 = 42` },
          { do: <>The cross product has all the columns of both tables.</>, math: r`3 + 4 = 7` },
          { do: <>In the natural join, the shared column appears once instead of twice.</>, math: r`7 - 1 = 6` },
        ]}
        check={<>Think of a tiny case: 2 rows and 3 rows give 6 pairs. How many <strong>rows</strong> the natural join has, nobody can say without the data: anything between 0 (nothing fits) and 42 (everything fits).</>}
      />
    ),
  },
  {
    id: "ra-a3", band: 1,
    statement: <>Which expression gives the names of the cooks from Pune?</>,
    options: opts(<Alg>{"π[name](σ[town = 'Pune'](Cook))"}</Alg>, <Alg>{"σ[town = 'Pune'](π[name](Cook))"}</Alg>, <Alg>{"π[name](Cook ⋈ Makes)"}</Alg>, <Alg>{"σ[town = 'Pune'](Cook)"}</Alg>),
    verify: "A",
    solution: (
      <Solve
        idea={<>Read an algebra expression from the inside out. Each operator gets the result of the one before. So a test on a column only works as long as that column is <strong>still there</strong>. And the last projection decides what comes out.</>}
        choices={[
          <>First the rows with the town Pune, then only the names of those. Exactly the question.</>,
          <>First only the names are kept, and the town is gone. After that there’s no column <code>town</code> left to test.</>,
          <>The join gives all cooks who make something, from any town. Nobody asks about Pune.</>,
          <>The right rows, but whole rows with all columns. The question was only for names.</>,
        ]}
        right="A"
        check={<>A small habit helps: write the columns under every step. For B: after <Alg>{"π[name](Cook)"}</Alg> there’s only <code>name</code>. The test on <code>town</code> can’t work.</>}
      />
    ),
  },
  {
    id: "ra-a4", band: 1, many: true,
    statement: <>The tables are <code>R(A, B)</code> and <code>S(B, C)</code>. Which equations always hold, apart from the order of the columns?</>,
    options: opts(<Alg>{"σ[A = 1](σ[B = 2](R)) = σ[B = 2](σ[A = 1](R))"}</Alg>, <Alg>{"π[A](π[A, B](R)) = π[A](R)"}</Alg>, <Alg>{"π[A](R) ⋈ S = π[A](R ⋈ S)"}</Alg>, <Alg>{"R ⋈ S = S ⋈ R"}</Alg>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Some operators may change places, others may not. Two tests can always swap. A join doesn’t care which table stands on the left. But a <strong>projection may only move</strong> if nobody needs the dropped column any more.</>}
        choices={[
          <>Both sides keep the rows with A = 1 and B = 2. The order of the tests doesn’t matter.</>,
          <>The inner projection only drops columns that the outer one drops anyway.</>,
          <>On the left, B is dropped before the join. Then the two tables share no column, and the join pairs every row with every row. The columns don’t even match: A, B, C on the left, only A on the right.</>,
          <>The same pairs fit together, whichever table you begin with.</>,
        ]}
        right="A, B, D"
        check={<>Break C with a tiny example: R has the row (1, x) and S the row (y, 5). On the right nothing fits, so 0 rows. On the left, A = 1 is paired with (y, 5): 1 row.</>}
      />
    ),
  },
  {
    id: "ra-a5", band: 1,
    statement: (
      <>
        How many rows does <Alg>{"R ⋈ S"}</Alg> have? And <Alg>{"R ⟕ S"}</Alg>?
        <Tables>
          <RowTable name="R" cols="A* B" rows="1 x | 2 x | 3 y | 4 w" />
          <RowTable name="S" cols="B C" rows="x 5 | x 6 | y 5 | z 7" />
        </Tables>
      </>
    ),
    answer: r`5,\ \ 6`, verify: "5, 6",
    solution: (
      <Solve
        idea={<>In a <strong>natural join</strong>, a row pairs with every row on the other side that has the same value in the shared column. So for each value, multiply “how often on the left” by “how often on the right”. The <strong>left join</strong> ⟕ also keeps the rows of the left table that found nobody.</>}
        steps={[
          { do: <>The value x stands twice in R and twice in S.</>, math: r`2 \cdot 2 = 4` },
          { do: <>The value y stands once on each side.</>, math: r`1 \cdot 1 = 1` },
          { do: <>w is only in R, and z only in S. They find nobody.</>, math: r`4 + 1 = 5 \text{ rows for } R \bowtie S` },
          { do: <>The left join adds the row with w, with NULL for C.</>, math: r`5 + 1 = 6` },
        ]}
        check={<>Write the join out: (1, x, 5), (1, x, 6), (2, x, 5), (2, x, 6), (3, y, 5). Five rows. And z doesn’t come in with the left join, because it belongs to the right table.</>}
      />
    ),
  },
  {
    id: "ra-b1", band: 2,
    statement: (
      <>
        How many rows do the natural join, the left join (R on the left) and the full join have?
        <Tables>
          <RowTable name="R" cols="K A" rows="1 a | 2 b | 2 c | 3 d | NULL e" />
          <RowTable name="S" cols="K B" rows="2 p | 2 q | 3 r | 4 s | NULL t" />
        </Tables>
      </>
    ),
    answer: r`5,\ \ 7,\ \ 9`, verify: "5, 7, 9",
    solution: (
      <Solve
        idea={<>Count pairs per value first: that’s the natural join. The left join adds the lonely rows of the left table. The full join adds the lonely rows of both. The trap is NULL: it means “unknown”, so NULL never equals anything, <strong>not even another NULL</strong>.</>}
        steps={[
          { do: <>K = 2 stands twice on each side, K = 3 once on each side.</>, math: r`2 \cdot 2 + 1 \cdot 1 = 5` },
          { do: <>In R, the rows a (K = 1) and e (K = NULL) find nobody. The left join keeps both.</>, math: r`5 + 2 = 7` },
          { do: <>In S, the rows s (K = 4) and t (K = NULL) find nobody. The full join keeps those as well.</>, math: r`7 + 2 = 9` },
        ]}
        check={<>Each row of R must appear at least once in the full join: a, b, c, d, e. So must each of S: p, q, r, s, t. If you’d paired the two NULLs, you’d get 6, 7 and 8. Two unknown values may be different, so the database doesn’t pair them.</>}
      />
    ),
  },
  {
    id: "ra-b2", band: 2,
    statement: (
      <>
        How many rows does <Alg>{"R ⋈[A < B] S"}</Alg> have? And <Alg>{"R ⋈[A = B] S"}</Alg>?
        <Tables>
          <RowTable name="R" cols="A*" rows="1 | 4 | 6" />
          <RowTable name="S" cols="B*" rows="2 | 5 | 6 | 9" />
        </Tables>
      </>
    ),
    answer: r`8,\ \ 1`, verify: "8, 1",
    solution: (
      <Solve
        idea={<>A join doesn’t have to ask for equality. The one with <code>{"[A < B]"}</code> keeps every pair in which A is smaller than B. So take each row of R, and count how many rows of S fit.</>}
        steps={[
          { do: <>For A = 1: all of 2, 5, 6, 9 are larger.</>, math: r`4` },
          { do: <>For A = 4: 5, 6 and 9 are larger. For A = 6: only 9.</>, math: r`3, \qquad 1` },
          { do: <>Add up the pairs of the three rows.</>, math: r`4 + 3 + 1 = 8` },
          { do: <>For equality, only the 6 appears on both sides.</>, math: r`1` },
        ]}
        check={<>There are <M>{r`3 \cdot 4 = 12`}</M> pairs in all. In 8 of them A is smaller, in 1 they’re equal. The other 3 must have A larger: 4 with 2, 6 with 2 and 6 with 5. It adds up.</>}
      />
    ),
  },
  {
    id: "ra-b3", band: 2,
    statement: <>Customer has 80 rows, Orders 500 and Line 2000. Each order points at its customer, each line points at its order, and neither foreign key is ever NULL. How many rows does the natural join of all three have? How many
      does <Alg>{"Customer ⟕ Orders"}</Alg> have if 12 customers have no order?</>,
    answer: r`2000,\ \ 512`, verify: "2000, 512",
    solution: (
      <Solve
        idea={<>Follow the foreign keys. A foreign key that’s never NULL points at <strong>exactly one</strong> row. So a line finds one order, and that order finds one customer. The join grows by nothing: it has one row for each line.</>}
        steps={[
          { do: <>Each of the 2,000 lines finds one order and one customer.</>, math: r`2000` },
          { do: <>In <Alg>{"Customer ⟕ Orders"}</Alg> each of the 500 orders finds its customer.</>, math: r`500` },
          { do: <>The 12 customers without an order are kept with NULL.</>, math: r`500 + 12 = 512` },
        ]}
        check={<>The number of customers, 80, isn’t needed for either answer. Remember the rule: along foreign keys, a join is as long as the table at the “many” end.</>}
      />
    ),
  },
  {
    id: "ra-b4", band: 2,
    statement: (
      <>
        In Dept, <code>name</code> is the name of the head. How many rows does <Alg>{"Staff ⋈ Dept"}</Alg> have? How many would it have if that column were called <code>head</code>?
        <Tables>
          <RowTable name="Staff" cols="name* dept" rows="Ana sales | Ben research | Cem sales" />
          <RowTable name="Dept" cols="dept* name floor" rows="sales Ana 2 | research Dia 3" />
        </Tables>
      </>
    ),
    answer: r`1,\ \ 3`, verify: "1, 3",
    solution: (
      <Solve
        idea={<>The natural join compares <strong>all</strong> columns with the same name, whether you meant it or not. Both tables have <code>dept</code>, and both have <code>name</code>. But <code>name</code> means two different things: the person in one, the head in the other.</>}
        steps={[
          { do: <>As it is, <code>dept</code> and <code>name</code> must both fit. Look at each person.</>, why: <><RowTable cols="name dept head fits" rows="Ana sales Ana yes | Ben research Dia no | Cem sales Ana no" />1 row: Ana, who’s the head of her own department.</> },
          { do: <>If the column is called <code>head</code>, only <code>dept</code> is compared. Each of the three finds their department.</>, math: r`3` },
        ]}
        check={<>The dangerous thing is that nothing warns you. You get a sensible-looking table with too few rows. So before every natural join, list the shared column names. In real SQL, people write the condition out with <code>ON</code> for this reason.</>}
      />
    ),
  },
  {
    id: "ra-b5", band: 2, many: true,
    statement: <><code>R(A, B)</code> has 8 rows and <code>S(B, C)</code> has 3. Which are true of <Alg>{"R ⋈ S"}</Alg>?</>,
    options: opts(<>It can be empty.</>, <>It can have 24 rows.</>, <>If B is a key of S, it has at most 3 rows.</>, <>If R.B is a foreign key to the key S.B and never NULL, it has exactly 8 rows.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The size of a join lies between two extremes. If no value fits, it’s empty. If all rows have the same value in B, everything fits with everything. Keys and foreign keys narrow this down: a <strong>key</strong> on one side means that each row of the other side finds at most one partner.</>}
        choices={[
          <>If no value of B in R appears in S, no pair fits, and the join has no rows at all.</>,
          <>If B has the same value in every row of both tables, every row meets every row: <M>{r`8 \cdot 3 = 24`}</M>.</>,
          <>If B is a key of S, each row of <strong>R</strong> finds at most one partner. So the limit is 8, not 3.</>,
          <>A foreign key that’s never NULL finds exactly one row. So each of the 8 rows appears once.</>,
        ]}
        right="A, B, D"
        check={<>For C, imagine 8 orders and 3 customers, with the customer number as key. The join has up to 8 rows: all 8 orders, and customers appear several times.</>}
      />
    ),
  },
  {
    id: "ra-b6", band: 2,
    statement: (
      <>
        <Alg>{"ρ[F](Flight) ⋈[F.to = G.from] ρ[G](Flight)"}</Alg> lists journeys with one change. How many rows does it have? How many are left if you also ask that <code>F.from ≠ G.to</code>, so that nobody ends
        where they started?
        <RowTable name="Flight" cols="from* to*" rows="Pune Goa | Goa Delhi | Delhi Pune | Pune Delhi | Goa Pune" />
      </>
    ),
    answer: r`8,\ \ 4`, verify: "8, 4",
    solution: (
      <Solve
        idea={<>A journey with one change is a pair of flights where the first ends where the second starts. So for each place in the middle, multiply the <strong>arrivals</strong> by the <strong>departures</strong>.</>}
        steps={[
          { do: <>Goa has 1 arrival (from Pune) and 2 departures.</>, math: r`1 \cdot 2 = 2` },
          { do: <>Delhi has 2 arrivals (from Goa and Pune) and 1 departure.</>, math: r`2 \cdot 1 = 2` },
          { do: <>Pune has 2 arrivals (from Delhi and Goa) and 2 departures.</>, math: r`2 \cdot 2 = 4` },
          { do: <>Add up the pairs of the three towns.</>, math: r`2 + 2 + 4 = 8` },
          { do: <>Now take out the round trips. They exist where a flight and its opposite are both in the table: Pune with Goa, and Pune with Delhi. Each pair gives two round trips, one starting at either end.</>, math: r`8 - 4 = 4` },
        ]}
        check={<>The four that are left are Pune, Goa, Delhi; Goa, Delhi, Pune; Delhi, Pune, Goa; and Goa, Pune, Delhi. Each has three different places.</>}
      />
    ),
  },
  {
    id: "ra-b7", band: 2, many: true,
    statement: <>You want the titles of all dishes that a cook from Pune makes with 5 stars. Which expressions are right for any data in the kitchen tables?</>,
    options: opts(<Alg>{"π[title](σ[town = 'Pune' and stars = 5](Cook ⋈ Makes ⋈ Dish))"}</Alg>, <Alg>{"π[title](σ[town = 'Pune'](Cook) ⋈ σ[stars = 5](Makes) ⋈ Dish)"}</Alg>, <Alg>{"π[title](σ[stars = 5](σ[town = 'Pune'](Cook) ⋈ Dish))"}</Alg>, <Alg>{"π[title](π[name](σ[town = 'Pune'](Cook)) ⋈ σ[stars = 5](Makes) ⋈ Dish)"}</Alg>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>To link cooks to dishes you need the table in the middle, Makes. And a join can only compare columns that are <strong>still there</strong>. So for each expression check two things: is Makes used, and is the linking column <code>cook</code> present at every join?</>}
        choices={[
          <>Join everything, then test both conditions, then keep the titles. Slow but right.</>,
          <>The same, with the tests done before the joins. The town belongs to Cook and the stars to Makes, so each test sits where its column is.</>,
          <>Makes isn’t there at all. There are no stars to test, and nothing connects cooks and dishes.</>,
          <>After <Alg>{"π[name]"}</Alg> the column <code>cook</code> is gone. Then the join with Makes shares no column, and every name is paired with every 5-star row. Dishes by cooks from other towns get in.</>,
        ]}
        right="A, B"
        check={<>For D, imagine one cook from Pune who makes nothing with 5 stars, and one from Goa who does. The right answer is empty, and D still gives the dish.</>}
      />
    ),
  },
  {
    id: "ra-b8", band: 2, many: true,
    statement: <>Stars are never NULL in Makes and never negative. Which equations hold for any data?</>,
    options: opts(<Alg>{"σ[town = 'Pune'](Cook ⟕ Makes) = σ[town = 'Pune'](Cook) ⟕ Makes"}</Alg>, <Alg>{"σ[stars > 3](Cook ⟕ Makes) = Cook ⟕ σ[stars > 3](Makes)"}</Alg>, <Alg>{"π[cook, name, town](Cook ⟕ Makes) = Cook"}</Alg>, <Alg>{"σ[stars ≥ 0](Cook ⟕ Makes) = Cook ⋈ Makes"}</Alg>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>A left join adds rows with NULL for those without a partner. A test on a column from the <strong>right</strong> table then removes them, because NULL passes no test. A test on a column from the <strong>left</strong> table does no harm. So always ask: on which side is the tested column?</>}
        choices={[
          <><code>town</code> belongs to the left table. Testing before or after gives the same cooks.</>,
          <>On the left side, a cook without good dishes has NULL for the stars, and the test removes them. On the right side, that cook stays, with NULL.</>,
          <>Every cook is in the left join, with or without a partner. Dropping the other columns gives exactly the cooks.</>,
          <>All real stars are at least 0, so only the rows with NULL fail. What’s left are the pairs that really fit.</>,
        ]}
        right="A, C, D"
        check={<>D shows a very common mistake in practice: write a left join, then filter on the right table, and the lonely rows are gone. You’ve turned it back into an ordinary join without noticing.</>}
      />
    ),
  },
  {
    id: "ra-c1", band: 3,
    statement: <>R and S each have 6 rows and share one column. In that column, the same three values appear in both tables, and no others. What are the most and the fewest rows that <Alg>{"R ⋈ S"}</Alg> can have?</>,
    hints: [<span key="1">Say how often each value appears, on the left and on the right. What&rsquo;s the size of the join in those numbers?</span>, <span key="2">Each table splits 6 into three positive parts. Put large next to large, or large next to small.</span>],
    answer: r`18,\ \ 9`, verify: "18, 9",
    technique: "the size is a sum of products of frequencies",
    solution: (
      <Solve
        idea={<>For each value, multiply how often it stands in R by how often it stands in S, and add. Both tables have 6 rows with three values, so the counts add up to 6 on each side, each at least 1. The sum is largest when the common values <strong>meet</strong> each other, and smallest when they avoid each other.</>}
        steps={[
          { do: <>The most uneven split of 6 into three parts is 4, 1, 1. Let the frequent values meet.</>, math: r`4 \cdot 4 + 1 \cdot 1 + 1 \cdot 1 = 18` },
          { do: <>Now let the frequent value of one side meet a rare one of the other.</>, math: r`4 \cdot 1 + 1 \cdot 4 + 1 \cdot 1 = 9` },
        ]}
        check={<>An even split gives <M>{r`2 \cdot 2 + 2 \cdot 2 + 2 \cdot 2 = 12`}</M>, in between. In practice this means: one very common value on both sides can make a join explode. Databases call that skew.</>}
      />
    ),
  },
  {
    id: "ra-c2", band: 3,
    statement: (
      <>
        In <code>R(A, B)</code>, the value x of B appears in 3 rows and y in 2. In <code>T(C, D)</code>, the value p of C appears in 4 rows and q in 1. S is shown. How many rows does <Alg>{"R ⋈ S ⋈ T"}</Alg> have?
        <RowTable name="S" cols="B* C*" rows="x p | x q | y q" />
      </>
    ),
    hints: [<span key="1">You don&rsquo;t need the values of A and D. Take one row of S. How many rows of the result contain it?</span>, <span key="2">Partners on the left times partners on the right.</span>],
    answer: "17", verify: "17",
    technique: "count around each row of the middle table",
    solution: (
      <Solve
        idea={<>S sits in the middle and links the two others. Take each row of S: it’s joined with all rows of R that have its B, and with all rows of T that have its C. So each row of S gives a product, and you add them.</>}
        steps={[
          { do: <>The row (x, p): x stands 3 times in R, p 4 times in T.</>, math: r`3 \cdot 4 = 12` },
          { do: <>The row (x, q): 3 times and once.</>, math: r`3 \cdot 1 = 3` },
          { do: <>The row (y, q): twice and once.</>, math: r`2 \cdot 1 = 2` },
          { do: <>Add up the three kinds of rows.</>, math: r`12 + 3 + 2 = 17` },
        ]}
        check={<>Go in two rounds: <Alg>{"R ⋈ S"}</Alg> has 3 rows for (x, p), 3 for (x, q) and 2 for (y, q), so 8. Then join with T: <M>{r`3 \cdot 4 + 3 \cdot 1 + 2 \cdot 1 = 17`}</M>. The order of joining doesn’t change the result.</>}
      />
    ),
  },
  {
    id: "ra-c3", band: 3,
    statement: <>R has 12 rows and S has 9. Both have exactly the columns A and B, and no NULLs. <Alg>{"R ⋈ S"}</Alg> has 5 rows. How many rows does <Alg>{"R ⟗ S"}</Alg> have?</>,
    hints: [<span key="1">Which columns does this natural join compare?</span>, <span key="2">All of them. So a row fits only itself.</span>],
    answer: "16", verify: "16",
    technique: "with all columns shared, a join is an intersection",
    solution: (
      <Solve
        idea={<>If two tables have exactly the same columns, the natural join compares all of them. So a row fits only its own copy, and the join is the <strong>intersection</strong>. The full join then keeps everything from both: the <strong>union</strong>.</>}
        steps={[
          { do: <>The rows that are in both.</>, math: r`5` },
          { do: <>Take the common rows away from each table.</>, math: r`12 - 5 = 7, \qquad 9 - 5 = 4` },
          { do: <>The full join has the common rows, those only in R and those only in S.</>, math: r`5 + 7 + 4 = 16` },
        ]}
        check={<>The formula for two overlapping sets gives the same: <M>{r`12 + 9 - 5 = 16`}</M>. No column is left over that would have to be filled with NULL.</>}
      />
    ),
  },
  {
    id: "ra-c4", band: 3,
    statement: <>Dish has 20 rows, all with different prices. How many rows does <Alg>{"ρ[A](Dish) ⋈[A.price < B.price] ρ[B](Dish)"}</Alg> have? How many different dishes appear in it on the A side?</>,
    hints: [<span key="1">Each pair of different dishes appears in how many of the two orders?</span>, <span key="2">For the second part: which dish is <em>not</em> cheaper than some other one?</span>],
    answer: r`190,\ \ 19`, verify: "190, 19",
    technique: "a self-join with < finds everything that is beaten by something",
    solution: (
      <Solve
        idea={<>The table is joined with itself. A row of the result is a pair of dishes in which the first is cheaper. With all prices different, each two dishes give exactly one such pair. And on the A side stands every dish that’s cheaper than some other.</>}
        steps={[
          { do: <>The number of pairs of 20 dishes.</>, math: r`\frac{20 \cdot 19}{2} = 190` },
          { do: <>Only the most expensive dish is never cheaper than another.</>, math: r`20 - 1 = 19` },
        ]}
        check={<>Try 3 dishes with the prices 1, 2, 3: the pairs are (1, 2), (1, 3), (2, 3), so 3, and on the left stand 1 and 2. There’s a use for it: take the 19 away from all dishes, and the most expensive one is left. That’s how you find a maximum with the basic operators only.</>}
      />
    ),
  },
];
