import { Fds, RowTable } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/functional-dependencies. scripts/alg_cases/fds.py reads the rows and the
// dependencies from this file and tests them on tables, by brute force.
const r = String.raw;

export const DEPENDENCY_PROBLEMS: Problem[] = [
  {
    id: "fd-a1", band: 1, many: true,
    statement: (
      <>
        Which dependencies hold in these rows?
        <RowTable cols="A B C" rows="1 5 2 | 1 5 3 | 2 5 3 | 3 6 4" />
      </>
    ),
    options: opts(<Fds>{"A -> B"}</Fds>, <Fds>{"B -> A"}</Fds>, <Fds>{"C -> B"}</Fds>, <Fds>{"A -> C"}</Fds>),
    verify: "A, C",
    solution: (
      <>
        <p>A: only 1 repeats, and both rows have 5. C: only 3 repeats, and both rows have 5.</p>
        <p><strong>B</strong> fails at rows 2 and 3: the same B, but A is 1 and 2. <strong>D</strong> fails at rows 1 and 2: the same A, but C is 2 and 3.</p>
        <p><strong>Check:</strong> to break a rule you need a repeat on the left. So look for repeats first, and ignore all other rows.</p>
      </>
    ),
  },
  {
    id: "fd-a2", band: 1,
    statement: (
      <>
        A table has the columns A, B, C, D and E, and these rules:
        <Fds block>{"A -> C, CD -> B, B -> E"}</Fds>
        How many columns are in <code>A⁺</code>? In <code>(AD)⁺</code>? In <code>(BC)⁺</code>?
      </>
    ),
    answer: r`2,\ \ 5,\ \ 3`, verify: "2, 5, 3",
    solution: (
      <>
        <p>A gives C, and then nothing: CD → B still waits for D. So <code>A⁺ = AC</code>.</p>
        <p>With D in the start, CD gives B, and B gives E. So <code>(AD)⁺</code> is everything. And <code>(BC)⁺ = BCE</code>.</p>
        <p><strong>Check:</strong> the start itself always counts. A closure is never smaller than the set you began with.</p>
      </>
    ),
  },
  {
    id: "fd-a3", band: 1, many: true,
    statement: <>Which of these hold in <em>every</em> table with the columns A, B and C, whatever the rows are?</>,
    options: opts(<Fds>{"AB -> B"}</Fds>, <Fds>{"A -> AB"}</Fds>, <Fds>{"ABC -> AC"}</Fds>, <Fds>{"B -> B"}</Fds>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A, C and D are trivial: the right side is part of the left. If two rows agree on the left, they agree on a part of it.</p>
        <p><strong>B</strong> says the same as A → B, since the A on the right is free. The rows 1 5 0 and 1 6 0 break it.</p>
        <p><strong>Check:</strong> only trivial dependencies hold everywhere. For any other, make two rows that agree on the left side and differ in all other columns.</p>
      </>
    ),
  },
  {
    id: "fd-a4", band: 1, many: true,
    statement: <>At a school each course has one teacher. And in a room there&rsquo;s at most one course at any given hour. Nothing else is promised. Which dependencies can you count on?</>,
    options: opts(<Fds>{"course -> teacher"}</Fds>, <Fds>{"teacher -> course"}</Fds>, <Fds>{"room hour -> teacher"}</Fds>, <Fds>{"course -> room"}</Fds>),
    verify: "A, C",
    solution: (
      <>
        <p>A is the first sentence. The second says that room and hour determine the course. The course determines the teacher, so C follows by the chain.</p>
        <p><strong>B</strong>: a teacher may give two courses. <strong>D</strong>: a course may meet in two rooms, at different hours.</p>
        <p><strong>Check:</strong> &ldquo;each X has one Y&rdquo; is X → Y. &ldquo;At most one Y for each X and Z&rdquo; is XZ → Y.</p>
      </>
    ),
  },
  {
    id: "fd-a5", band: 1,
    statement: (
      <>
        The rules <Fds>{"A -> B, BC -> D"}</Fds> hold in this table, but two cells can&rsquo;t be read. What must stand at x? And at y?
        <RowTable cols="A B C D" rows="1 4 2 7 | 3 5 2 8 | 2 5 3 6 | 1 x 2 y" />
      </>
    ),
    answer: r`4,\ \ 7`, verify: "4, 7",
    solution: (
      <>
        <p>The last row has the same A as the first, so <code>x = 4</code>. Now it has the same B and the same C as the first row, so <code>y = 7</code>.</p>
        <p><strong>Check:</strong> C alone wouldn&rsquo;t settle y: two rows with C = 2 have 7 and 8. You need x first. That&rsquo;s a closure in slow motion: from A and C you reach B, then D.</p>
      </>
    ),
  },
  {
    id: "fd-b1", band: 2,
    statement: (
      <>
        There are 12 dependencies from one column to another. How many of them hold in these rows? And how many of the four columns are determined by nothing at all, as in{" "}
        <Fds>{"∅ -> A"}</Fds>?
        <RowTable cols="A B C D" rows="1 x p 5 | 1 x q 5 | 2 x q 5 | 3 y r 5" />
      </>
    ),
    answer: r`5,\ \ 1`, verify: "5, 1",
    solution: (
      <>
        <p>D is the same everywhere, so ∅ → D holds, and with it A → D, B → D and C → D. That&rsquo;s the only constant column.</p>
        <p>A → B holds (1 goes with x twice), and C → B holds (q goes with x twice). A → C, B → A, B → C and C → A each have a pair of rows against them. D determines nothing but itself. So <code>3 + 2 = 5</code>.</p>
        <p><strong>Check:</strong> a constant column is determined by everything, and determines only constant columns.</p>
      </>
    ),
  },
  {
    id: "fd-b2", band: 2, many: true,
    statement: <>Which sets of rules are equivalent to <Fds>{"A -> B, B -> C, C -> A"}</Fds>?</>,
    options: opts(<Fds>{"A -> BC, BC -> A"}</Fds>, <Fds>{"B -> A, A -> C, C -> B"}</Fds>, <Fds>{"A -> B, B -> AC, C -> A"}</Fds>, <Fds>{"A -> C, B -> C, C -> A"}</Fds>),
    verify: "B, C",
    solution: (
      <>
        <p>In the given set each single column reaches all three. So a set with only these columns is equivalent exactly if the same is true there.</p>
        <p>B: B gives A, A gives C, C gives B. All three reach everything. C: C gives A, A gives B, B gives C. The same.</p>
        <p><strong>A</strong>: B alone gives nothing, so B → C doesn&rsquo;t follow. <strong>D</strong>: no rule has B on the right, so A → B doesn&rsquo;t follow.</p>
        <p><strong>Check:</strong> the other direction is free here. The given set determines everything from every column, so every rule on A, B and C with a left side follows from it.</p>
      </>
    ),
  },
  {
    id: "fd-b3", band: 2,
    statement: (
      <>
        Find a minimal cover, with one column on each right side. How many rules does it have, and how many letters stand on its left sides altogether?
        <Fds block>{"AC -> B, A -> D, D -> BC, BE -> A, E -> D"}</Fds>
      </>
    ),
    answer: r`4,\ \ 4`, verify: "4, 4",
    solution: (
      <>
        <p>Split: D → BC becomes D → B and D → C.</p>
        <p>Trim: A gives D and then B, so AC → B becomes A → B. E gives D and then B, so in BE → A the B can go: E → A.</p>
        <p>Drop: A → B goes, since A → D → B. E → D goes, since E → A → D. Left: <Fds>{"A -> D, D -> B, D -> C, E -> A"}</Fds>, so 4 rules with 4 letters.</p>
        <p><strong>Check:</strong> E → D was <em>not</em> spare before the trimming, because BE → A needed the B that comes from D. If you drop first, you keep 5 rules.</p>
      </>
    ),
  },
  {
    id: "fd-b4", band: 2, many: true,
    statement: <>W, X, Y and Z stand for any sets of columns. Which conclusions are always right?</>,
    options: opts(
      <>From <Fds>{"X -> Y"}</Fds> and <Fds>{"Z -> W"}</Fds> you get <Fds>{"XZ -> YW"}</Fds>.</>,
      <>From <Fds>{"XY -> Z"}</Fds> you get <Fds>{"X -> Z"}</Fds> or <Fds>{"Y -> Z"}</Fds>.</>,
      <>From <Fds>{"X -> Y"}</Fds> and <Fds>{"XY -> Z"}</Fds> you get <Fds>{"X -> Z"}</Fds>.</>,
      <>From <Fds>{"X -> Z"}</Fds> and <Fds>{"Y -> Z"}</Fds> you get <Fds>{"X -> Y"}</Fds> or <Fds>{"Y -> X"}</Fds>.</>,
    ),
    verify: "A, C",
    solution: (
      <>
        <p>A: two rows that agree on X and Z agree on Y and on W. C: they agree on X, so on Y, so on both, so on Z.</p>
        <p><strong>B</strong>: hall and seat number together determine the seat&rsquo;s colour. The hall alone doesn&rsquo;t, and neither does the number.</p>
        <p><strong>D</strong>: take the rows 1 1 5, 1 2 5 and 2 1 5 for X, Y and Z. Z is always 5, so both rules hold. But X = 1 comes with two values of Y, and Y = 1 with two values of X.</p>
        <p><strong>Check:</strong> C is how you trim: if X gives Y, the Y on the left is spare.</p>
      </>
    ),
  },
  {
    id: "fd-b5", band: 2,
    statement: (
      <>
        A set X of columns is called closed if <code>X⁺ = X</code>. The columns are A, B, C and D, and the rules are <Fds>{"A -> B, BC -> D"}</Fds>. How many of the 16 sets are closed, the empty set included?
      </>
    ),
    answer: "10", verify: "10",
    solution: (
      <>
        <p>X is closed if no rule can add anything to it. So count the sets that some rule would enlarge.</p>
        <p>A → B enlarges the sets with A and without B: C and D are free, so 4. BC → D enlarges the sets with B and C and without D: A is free, so 2. No set is in both groups, since one group has no B and the other has it. <code>16 − 4 − 2 = 10</code>.</p>
        <p><strong>Check:</strong> the empty set and ABCD are always among them here. Nothing starts from nothing, and nothing can be added to everything.</p>
      </>
    ),
  },
  {
    id: "fd-b6", band: 2, many: true,
    statement: (
      <>
        You want to trim the left side of the first rule. Which columns could go, if you remove only that one?
        <Fds block>{"ABCD -> E, A -> B, B -> A, AC -> D"}</Fds>
      </>
    ),
    options: opts(<>A</>, <>B</>, <>C</>, <>D</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A can go: <code>(BCD)⁺</code> has A because of B → A, and then E. B can go in the same way, since A gives B. D can go: AC gives D.</p>
        <p><strong>C</strong> has to stay. No rule produces it, and <code>(ABD)⁺ = ABD</code>.</p>
        <p><strong>Check:</strong> A and B can&rsquo;t <em>both</em> go: <code>(CD)⁺ = CD</code>. So remove one, and test again with what&rsquo;s left. You end with AC → E or with BC → E, and either is fine.</p>
      </>
    ),
  },
  {
    id: "fd-b7", band: 2,
    statement: (
      <>
        <Fds>{"customer -> town"}</Fds> should hold here, and it doesn&rsquo;t. How many pairs of rows break it? What&rsquo;s the smallest number of towns you have to overwrite so that it holds?
        <RowTable cols="order* customer town" rows="1 Ana Leeds | 2 Ana York | 3 Ben York | 4 Ana Leeds | 5 Ben Hull | 6 Cem Hull | 7 Ana Hull | 8 Ben York" />
      </>
    ),
    answer: r`7,\ \ 3`, verify: "7, 3",
    solution: (
      <>
        <p>Ana has Leeds, York, Leeds, Hull. That&rsquo;s 6 pairs, and only one of them agrees, so 5 break the rule. Ben has York, Hull, York: 3 pairs, 2 of them break it. Cem has one row. Together 7.</p>
        <p>Each customer may keep the town that appears most often. For Ana you overwrite 2 of 4, for Ben 1 of 3. That makes 3.</p>
        <p><strong>Check:</strong> this gives the fewest changes, and maybe not the truth. The town that appears most often can be the old address.</p>
      </>
    ),
  },
  {
    id: "fd-b8", band: 2, many: true,
    statement: <>In a table with many columns, <Fds>{"email -> name"}</Fds> holds right now. What is certain?</>,
    options: opts(
      <>It still holds after you delete some rows.</>,
      <>It still holds after you insert one row with an email that isn&rsquo;t in the table yet.</>,
      <>No email appears twice.</>,
      <><Fds>{"name -> email"}</Fds> holds as well.</>,
    ),
    verify: "A, B",
    solution: (
      <>
        <p>To break it you need two rows with the same email and different names. A: there&rsquo;s no such pair now, and deleting doesn&rsquo;t make one. B: the new row shares its email with nobody.</p>
        <p><strong>C</strong>: two orders of one person have the same email and the same name. <strong>D</strong>: two people can be called Ana Smith.</p>
        <p><strong>Check:</strong> an insert with an email that&rsquo;s there already is the only insert that can do harm. So that&rsquo;s the one a database must test.</p>
      </>
    ),
  },
  {
    id: "fd-c1", band: 3,
    statement: (
      <>
        X and Y may be any sets of columns here, also empty ones and also overlapping ones. How many dependencies X → Y follow in a table with the columns A and B and the rule <Fds>{"A -> B"}</Fds>? How many
        follow in a table with the columns A, B, C and D and the rules <Fds>{"A -> B, C -> D"}</Fds>?
      </>
    ),
    hints: [<span key="1">For the first number, four small closures are enough. For the second, don&rsquo;t start again with sixteen.</span>, <span key="2">A and B have nothing to do with C and D. How do you build a dependency of the big table from two small ones?</span>],
    answer: r`11,\ \ 121`, verify: "11, 121",
    technique: "independent halves multiply",
    solution: (
      <>
        <p>The left sides ∅, A, B and AB have closures with 0, 2, 1 and 2 columns. So <code>1 + 4 + 2 + 4 = 11</code>.</p>
        <p>In the big table a left side is a part of AB together with a part of CD, and each part has its own closure. The same goes for the right side. So every dependency that follows is a pair: one of the 11 for AB, and one of the 11 for CD. <code>11 × 11 = 121</code>.</p>
        <p><strong>Check:</strong> without any rule, two columns give <code>1 + 2 + 2 + 4 = 9</code> trivial ones. The rule adds A → B and A → AB, and that makes 11.</p>
      </>
    ),
  },
  {
    id: "fd-c2", band: 3, many: true,
    statement: <>The rules are <Fds>{"A -> BC, B -> AC, C -> AB"}</Fds>. How many rules can a minimal cover have, with one column on each right side?</>,
    hints: [<span key="1">With single columns on both sides, a set of rules is a drawing: three points and some arrows. What must be true of the drawing?</span>, <span key="2">You must be able to walk from each point to every other. How many arrows can such a drawing have if none is spare?</span>],
    options: opts(<>2</>, <>3</>, <>4</>, <>5</>),
    verify: "B, C",
    technique: "single columns on both sides: a closure is where the arrows lead",
    solution: (
      <>
        <p>Each column determines the others, so no left side needs two columns. Every rule is an arrow between two of the three points, and you must be able to get from each point to each other.</p>
        <p>B: the round trip <Fds>{"A -> B, B -> C, C -> A"}</Fds>. C: there and back twice, <Fds>{"A -> B, B -> A, B -> C, C -> B"}</Fds>. In both, each arrow is needed.</p>
        <p><strong>A</strong>: each point needs an arrow that leaves it, so 2 are too few. <strong>D</strong>: with 5 of the 6 arrows, the way round is complete in one direction. The other two are spare.</p>
        <p><strong>Check:</strong> so two correct minimal covers can even differ in size. &ldquo;Minimal&rdquo; means that nothing can go. It doesn&rsquo;t mean the smallest possible.</p>
      </>
    ),
  },
  {
    id: "fd-c3", band: 3,
    statement: (
      <>
        A table with the columns A, B and C must obey <Fds>{"A -> B, B -> C"}</Fds>. How many rows does it need at least to break <Fds>{"B -> A"}</Fds>? And how many to break both{" "}
        <Fds>{"B -> A"}</Fds> and <Fds>{"C -> B"}</Fds>?
      </>
    ),
    hints: [<span key="1">What must be true of two rows that break B → A?</span>, <span key="2">Can the same two rows also break C → B?</span>],
    answer: r`2,\ \ 3`, verify: "2, 3",
    technique: "each broken rule needs a pair of rows, and a pair agrees on one fixed set",
    solution: (
      <>
        <p>To break B → A you need two rows with the same B and different A. Two rows are enough: 1 5 7 and 2 5 7.</p>
        <p>To break C → B you need two rows with the same C and <em>different</em> B. That can&rsquo;t be the same pair. So you need a third row, and one is enough:</p>
        <RowTable cols="A B C" rows="1 5 7 | 2 5 7 | 3 6 7" />
        <p><strong>Check:</strong> A never repeats, so A → B holds. 5 goes with 7 twice, so B → C holds. Among all rules with something on the left, this table obeys exactly those that follow from the two.</p>
      </>
    ),
  },
  {
    id: "fd-c4", band: 3,
    statement: (
      <>
        A table has 20 columns, numbered from 1 to 20. Column <code>n</code> determines column <code>2n</code>, if there is one. And two neighbours <code>n</code> and <code>n + 1</code> together determine column{" "}
        <code>n + 2</code>, if there is one. How many columns are in the closure of column 1? Of column 3? Of columns 2 and 3 together?
      </>
    ),
    hints: [<span key="1">That&rsquo;s 28 rules. Don&rsquo;t write them down. Take the first two or three steps from column 1.</span>, <span key="2">What happens once you have two neighbours? And which starts never get two neighbours?</span>],
    answer: r`20,\ \ 3,\ \ 19`, verify: "20, 3, 19",
    technique: "once you have two neighbours, everything after them falls",
    solution: (
      <>
        <p>Two neighbours give the next column, and then you have two neighbours again. So everything after them follows. From 1 you get 2, and there they are: all 20.</p>
        <p>From 3 you get 6 and 12, and 24 doesn&rsquo;t exist. No two of them are neighbours. So 3 columns.</p>
        <p>2 and 3 are neighbours: everything from 2 to 20, so 19. Column 1 is missing.</p>
        <p><strong>Check:</strong> no rule produces column 1. It&rsquo;s neither twice something nor the third in a row of columns. So it&rsquo;s in a closure only if you start with it.</p>
      </>
    ),
  },
];
