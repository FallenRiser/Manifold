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
      <>
        <p>7 and 9 are above 5. In column B, x stands twice and counts once.</p>
        <p><strong>Check:</strong> a selection never merges rows, and a projection may.</p>
      </>
    ),
  },
  {
    id: "ra-a2", band: 1,
    statement: <>R has 6 rows and 3 columns, S has 7 rows and 4 columns, and they share one column name. How many rows and how many columns does the cross product have? How many columns does the natural join have?</>,
    answer: r`42,\ \ 7,\ \ 6`, verify: "42, 7, 6",
    solution: (
      <>
        <p><code>6 × 7 = 42</code> rows and <code>3 + 4 = 7</code> columns. The natural join writes the shared column once: 6.</p>
        <p><strong>Check:</strong> the number of rows of the join can&rsquo;t be told without the data. It&rsquo;s between 0 and 42.</p>
      </>
    ),
  },
  {
    id: "ra-a3", band: 1,
    statement: <>Which expression gives the names of the cooks from Pune?</>,
    options: opts(<Alg>{"π[name](σ[town = 'Pune'](Cook))"}</Alg>, <Alg>{"σ[town = 'Pune'](π[name](Cook))"}</Alg>, <Alg>{"π[name](Cook ⋈ Makes)"}</Alg>, <Alg>{"σ[town = 'Pune'](Cook)"}</Alg>),
    verify: "A",
    solution: (
      <>
        <p>Select by town first, and then drop the town.</p>
        <p><strong>B</strong> has dropped the town already, so there&rsquo;s nothing left to test. <strong>C</strong> gives everyone who makes something. <strong>D</strong> gives whole rows, not names.</p>
        <p><strong>Check:</strong> the last projection decides which columns come out.</p>
      </>
    ),
  },
  {
    id: "ra-a4", band: 1, many: true,
    statement: <>The tables are <code>R(A, B)</code> and <code>S(B, C)</code>. Which equations always hold, apart from the order of the columns?</>,
    options: opts(<Alg>{"σ[A = 1](σ[B = 2](R)) = σ[B = 2](σ[A = 1](R))"}</Alg>, <Alg>{"π[A](π[A, B](R)) = π[A](R)"}</Alg>, <Alg>{"π[A](R) ⋈ S = π[A](R ⋈ S)"}</Alg>, <Alg>{"R ⋈ S = S ⋈ R"}</Alg>),
    verify: "A, B, D",
    solution: (
      <>
        <p>Two tests can come in either order. Only the last projection counts. And which table stands left doesn&rsquo;t matter for a natural join.</p>
        <p><strong>C</strong> drops B before the join. Then the two tables share no name, and you get every pair.</p>
        <p><strong>Check:</strong> even the columns differ in C: A, B, C on the left and only A on the right.</p>
      </>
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
      <>
        <p>x stands twice on each side: <code>2 × 2 = 4</code>. y stands once on each side: 1. Together 5. The left join adds the row with w.</p>
        <p><strong>Check:</strong> z belongs to the right table. Only a right or a full join would keep it.</p>
      </>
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
      <>
        <p>Fitting pairs: <code>2 × 2</code> for K = 2 and 1 for K = 3, so 5. On the left, a and e find nobody: 7. On the right, s and t find nobody either: 9.</p>
        <p><strong>Check:</strong> e and t both have NULL, and they don&rsquo;t fit each other. The full join keeps both, each in a row of its own.</p>
      </>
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
      <>
        <p>1 is below all four, 4 is below three, and 6 only below 9: <code>4 + 3 + 1 = 8</code>. Only 6 is equal to something.</p>
        <p><strong>Check:</strong> the cross product has 12 rows. The other <code>12 − 8 − 1 = 3</code> have A &gt; B: 4 with 2, 6 with 2 and 6 with 5.</p>
      </>
    ),
  },
  {
    id: "ra-b3", band: 2,
    statement: <>Customer has 80 rows, Orders 500 and Line 2000. Each order points at its customer, each line points at its order, and neither foreign key is ever NULL. How many rows does the natural join of all three have? How many
      does <Alg>{"Customer ⟕ Orders"}</Alg> have if 12 customers have no order?</>,
    answer: r`2000,\ \ 512`, verify: "2000, 512",
    solution: (
      <>
        <p>Each line finds exactly one order, and that one exactly one customer. So the join has one row for each line.</p>
        <p>In the left join, 500 orders find their customer, and the 12 others are added with NULL.</p>
        <p><strong>Check:</strong> along foreign keys, the size of a join is the size of the table at the &ldquo;many&rdquo; end.</p>
      </>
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
      <>
        <p>As it is, both <code>dept</code> <em>and</em> <code>name</code> must fit. Only Ana in sales does: she&rsquo;s the head of her own department.</p>
        <p>With another name, only <code>dept</code> is compared, and everyone finds their department.</p>
        <p><strong>Check:</strong> nothing warns you. You get a sensible-looking table with too few rows.</p>
      </>
    ),
  },
  {
    id: "ra-b5", band: 2, many: true,
    statement: <><code>R(A, B)</code> has 8 rows and <code>S(B, C)</code> has 3. Which are true of <Alg>{"R ⋈ S"}</Alg>?</>,
    options: opts(<>It can be empty.</>, <>It can have 24 rows.</>, <>If B is a key of S, it has at most 3 rows.</>, <>If R.B is a foreign key to the key S.B and never NULL, it has exactly 8 rows.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: no common value. B: the same value everywhere. D: each of the 8 rows finds exactly one partner.</p>
        <p><strong>C</strong> has the wrong number. If B is a key of S, each row of <em>R</em> finds at most one, so the limit is 8.</p>
        <p><strong>Check:</strong> all 8 rows of R may point at the same row of S.</p>
      </>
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
      <>
        <p>For each place, multiply arrivals by departures. Goa: <code>1 × 2</code>. Delhi: <code>2 × 1</code>. Pune: <code>2 × 2</code>. Together 8.</p>
        <p>Round trips: Pune, Goa, Pune and Goa, Pune, Goa, and the same with Delhi and Pune. That&rsquo;s 4 of the 8.</p>
        <p><strong>Check:</strong> the 4 that are left are Pune, Goa, Delhi and the like, with three different places.</p>
      </>
    ),
  },
  {
    id: "ra-b7", band: 2, many: true,
    statement: <>You want the titles of all dishes that a cook from Pune makes with 5 stars. Which expressions are right for any data in the kitchen tables?</>,
    options: opts(<Alg>{"π[title](σ[town = 'Pune' and stars = 5](Cook ⋈ Makes ⋈ Dish))"}</Alg>, <Alg>{"π[title](σ[town = 'Pune'](Cook) ⋈ σ[stars = 5](Makes) ⋈ Dish)"}</Alg>, <Alg>{"π[title](σ[stars = 5](σ[town = 'Pune'](Cook) ⋈ Dish))"}</Alg>, <Alg>{"π[title](π[name](σ[town = 'Pune'](Cook)) ⋈ σ[stars = 5](Makes) ⋈ Dish)"}</Alg>),
    verify: "A, B",
    solution: (
      <>
        <p>B is A with the selections moved to where they belong.</p>
        <p><strong>C</strong> never uses Makes, so there are no stars, and nothing links cooks to dishes. <strong>D</strong> keeps only the name and drops the column <code>cook</code>. Then the join with Makes has nothing
          in common to compare, and dishes by cooks from Goa get in.</p>
        <p><strong>Check:</strong> before each join, look at the columns that are still there.</p>
      </>
    ),
  },
  {
    id: "ra-b8", band: 2, many: true,
    statement: <>Stars are never NULL in Makes and never negative. Which equations hold for any data?</>,
    options: opts(<Alg>{"σ[town = 'Pune'](Cook ⟕ Makes) = σ[town = 'Pune'](Cook) ⟕ Makes"}</Alg>, <Alg>{"σ[stars > 3](Cook ⟕ Makes) = Cook ⟕ σ[stars > 3](Makes)"}</Alg>, <Alg>{"π[cook, name, town](Cook ⟕ Makes) = Cook"}</Alg>, <Alg>{"σ[stars ≥ 0](Cook ⟕ Makes) = Cook ⋈ Makes"}</Alg>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: a test on the left table may move. C: every cook is in there, with or without a partner. D: only the rows padded with NULL fail the test.</p>
        <p><strong>B:</strong> on the right side, a cook without good dishes stays, with NULL. On the left side, the test removes them.</p>
        <p><strong>Check:</strong> D shows how a careless filter turns a left join back into an ordinary one.</p>
      </>
    ),
  },
  {
    id: "ra-c1", band: 3,
    statement: <>R and S each have 6 rows and share one column. In that column, the same three values appear in both tables, and no others. What are the most and the fewest rows that <Alg>{"R ⋈ S"}</Alg> can have?</>,
    hints: [<span key="1">Say how often each value appears, on the left and on the right. What&rsquo;s the size of the join in those numbers?</span>, <span key="2">Each table splits 6 into three positive parts. Put large next to large, or large next to small.</span>],
    answer: r`18,\ \ 9`, verify: "18, 9",
    technique: "the size is a sum of products of frequencies",
    solution: (
      <>
        <p>Most: <code>4, 1, 1</code> on both sides in the same order gives <code>16 + 1 + 1 = 18</code>. Fewest: <code>4, 1, 1</code> against <code>1, 4, 1</code> gives <code>4 + 4 + 1 = 9</code>.</p>
        <p><strong>Check:</strong> evenly spread, <code>2, 2, 2</code> on both sides, it&rsquo;s 12. One very common value makes a join explode.</p>
      </>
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
      <>
        <p><code>3 × 4 + 3 × 1 + 2 × 1 = 12 + 3 + 2 = 17</code>, one product for each row of S.</p>
        <p><strong>Check:</strong> joining in the other order gives the same, since joins may be regrouped.</p>
      </>
    ),
  },
  {
    id: "ra-c3", band: 3,
    statement: <>R has 12 rows and S has 9. Both have exactly the columns A and B, and no NULLs. <Alg>{"R ⋈ S"}</Alg> has 5 rows. How many rows does <Alg>{"R ⟗ S"}</Alg> have?</>,
    hints: [<span key="1">Which columns does this natural join compare?</span>, <span key="2">All of them. So a row fits only itself.</span>],
    answer: "16", verify: "16",
    technique: "with all columns shared, a join is an intersection",
    solution: (
      <>
        <p>The 5 rows are those that are in both tables. The full join adds the 7 others of R and the 4 others of S: <code>5 + 7 + 4 = 16</code>.</p>
        <p><strong>Check:</strong> no column is left to be padded with NULL. It&rsquo;s the union of the two sets.</p>
      </>
    ),
  },
  {
    id: "ra-c4", band: 3,
    statement: <>Dish has 20 rows, all with different prices. How many rows does <Alg>{"ρ[A](Dish) ⋈[A.price < B.price] ρ[B](Dish)"}</Alg> have? How many different dishes appear in it on the A side?</>,
    hints: [<span key="1">Each pair of different dishes appears in how many of the two orders?</span>, <span key="2">For the second part: which dish is <em>not</em> cheaper than some other one?</span>],
    answer: r`190,\ \ 19`, verify: "190, 19",
    technique: "a self-join with < finds everything that is beaten by something",
    solution: (
      <>
        <p>Each pair appears once, with the cheaper dish on the left: <code>20 × 19 / 2 = 190</code>. And every dish except the most expensive is cheaper than another: 19.</p>
        <p><strong>Check:</strong> so if you take these 19 away from all dishes, the most expensive one is left. That&rsquo;s how you find a maximum without a function for it.</p>
      </>
    ),
  },
];
