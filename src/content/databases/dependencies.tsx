import { MathBlock, M } from "@/components/Math";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>A <strong>functional dependency</strong> <Fds>{"X -> Y"}</Fds> says: whenever two rows agree on X, they also agree on Y. So to test it, look only for <strong>repeats</strong> on the left side. For each repeat, compare the right side. Rows with a value that appears once can’t break anything.</>}
        choices={[
          <>Look where A repeats: only the 1 comes twice, and both rows have 5 in B. So no two rows contradict the rule.</>,
          <>In B, the 5 repeats in rows 1, 2 and 3. A is 1, 1 and 2 there. Broken.</>,
          <>In C, only 3 repeats, in rows 2 and 3. Both have B = 5. It holds.</>,
          <>The two rows with A = 1 have 2 and 3 in C. The same left side with two different right sides breaks the rule.</>,
        ]}
        right="A, C"
        check={<>Remember what this proves. A broken rule is broken for good. But a rule that holds in these four rows could still be broken by the next row that’s inserted.</>}
      />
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
      <Solve
        idea={<>The <strong>closure</strong> <code>X⁺</code> is everything that X determines. Start with X itself. Then go through the rules: if the whole left side is there, add the right side. Repeat until nothing new comes.</>}
        steps={[
          { do: <>From A: <Fds>{"A -> C"}</Fds> adds C. <Fds>{"CD -> B"}</Fds> needs D, which isn’t there.</>, math: r`A^+ = AC \quad (2)` },
          { do: <>From AD: C comes in, then CD gives B, then B gives E.</>, math: r`(AD)^+ = ABCDE \quad (5)` },
          { do: <>From BC: B gives E. CD still lacks D.</>, math: r`(BC)^+ = BCE \quad (3)` },
        ]}
        check={<>The start itself always counts, so a closure is never smaller than the set you began with. AD reaches everything, so AD is a superkey.</>}
      />
    ),
  },
  {
    id: "fd-a3", band: 1, many: true,
    statement: <>Which of these hold in <em>every</em> table with the columns A, B and C, whatever the rows are?</>,
    options: opts(<Fds>{"AB -> B"}</Fds>, <Fds>{"A -> AB"}</Fds>, <Fds>{"ABC -> AC"}</Fds>, <Fds>{"B -> B"}</Fds>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>A dependency holds in <strong>every</strong> table only if it’s <strong>trivial</strong>: the right side is already part of the left. If two rows agree on A and B, they surely agree on B. Everything else can be broken by two well-chosen rows.</>}
        choices={[
          <>If two rows agree on A and B, they agree on B, because B is one of the two. That holds in every table. Such a rule is called trivial.</>,
          <>On the right stands B, and that’s not part of A. The rows 1 5 0 and 1 6 0 agree on A and differ in B.</>,
          <>Two rows that agree on A, B and C surely agree on A and C. The right side is only a part of the left, so it can’t fail.</>,
          <>Two rows with the same B have the same B. That says nothing new, but it’s always true.</>,
        ]}
        right="A, C, D"
        check={<>For B, notice that the A on the right is free. So <Fds>{"A -> AB"}</Fds> says just the same as <Fds>{"A -> B"}</Fds>, and that’s a real claim.</>}
      />
    ),
  },
  {
    id: "fd-a4", band: 1, many: true,
    statement: <>At a school each course has one teacher. And in a room there&rsquo;s at most one course at any given hour. Nothing else is promised. Which dependencies can you count on?</>,
    options: opts(<Fds>{"course -> teacher"}</Fds>, <Fds>{"teacher -> course"}</Fds>, <Fds>{"room hour -> teacher"}</Fds>, <Fds>{"course -> room"}</Fds>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>Translate sentences into arrows. “Each X has <strong>one</strong> Y” is <Fds>{"X -> Y"}</Fds>. “At most one Y for each X and Z” is <Fds>{"XZ -> Y"}</Fds>. Then see what follows, and don’t read more into the sentences than they say.</>}
        choices={[
          <>“Each course has one teacher” means: if you know the course, you know the teacher. That’s exactly this arrow.</>,
          <>A teacher may give several courses. Nobody ruled that out.</>,
          <>Room and hour determine the course (second sentence), and the course determines the teacher (first). So it follows by the chain.</>,
          <>A course may meet in different rooms at different hours.</>,
        ]}
        right="A, C"
        check={<>Turn B round into a sentence: “each teacher has one course”. Nobody promised that. The direction of the arrow matters.</>}
      />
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
      <Solve
        idea={<>Rules can fill gaps. If two rows agree on the left side of a rule, they must agree on the right side. So look for a row with the same A. Once x is known, look for a row with the same B and C.</>}
        steps={[
          { do: <>The last row has A = 1. The first row has A = 1 too, with B = 4. By <Fds>{"A -> B"}</Fds>:</>, math: r`x = 4` },
          { do: <>Now the last row has B = 4 and C = 2, like the first row, where D = 7. By <Fds>{"BC -> D"}</Fds>:</>, math: r`y = 7` },
        ]}
        check={<>You couldn’t find y first: C = 2 alone appears with D = 7 and with D = 8. You need x before. That’s a closure in slow motion: from A and C you get B, and from B and C you get D.</>}
      />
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
      <Solve
        idea={<>Test each left side for repeats. A column that’s the same in all rows is special: every other column determines it, and even <strong>nothing</strong> determines it, because any two rows agree on it.</>}
        steps={[
          { do: <>D is 5 everywhere. So A, B and C each determine it. That’s 3 rules, and it’s the only constant column.</>, math: r`3 \qquad \text{and} \qquad 1` },
          { do: <>A repeats 1: B is x both times, C is p and q. So <Fds>{"A -> B"}</Fds> holds and <Fds>{"A -> C"}</Fds> doesn’t.</> },
          { do: <>C repeats q: B is x both times, A is 1 and 2. So <Fds>{"C -> B"}</Fds> holds and <Fds>{"C -> A"}</Fds> doesn’t.</> },
          { do: <>B repeats x: A is 1, 1, 2 and C is p, q, q. Neither holds. D repeats in all rows, and all the others differ.</>, math: r`3 + 2 = 5` },
        ]}
        check={<>Count the ones that fail as well: <Fds>{"A -> C, C -> A, B -> A, B -> C"}</Fds> and the three from D. That’s 7, and <M>{r`5 + 7 = 12`}</M>.</>}
      />
    ),
  },
  {
    id: "fd-b2", band: 2, many: true,
    statement: <>Which sets of rules are equivalent to <Fds>{"A -> B, B -> C, C -> A"}</Fds>?</>,
    options: opts(<Fds>{"A -> BC, BC -> A"}</Fds>, <Fds>{"B -> A, A -> C, C -> B"}</Fds>, <Fds>{"A -> B, B -> AC, C -> A"}</Fds>, <Fds>{"A -> C, B -> C, C -> A"}</Fds>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>Two sets of rules are <strong>equivalent</strong> if each follows from the other. In the given set, every single column reaches all three. So a set is equivalent exactly if A, B and C each reach everything there too. Test with closures.</>}
        choices={[
          <>From B alone nothing fires, because <Fds>{"BC -> A"}</Fds> needs C. So B reaches only itself.</>,
          <>B gives A, A gives C, C gives B. It’s a ring, only in the other direction. All three reach everything.</>,
          <>A gives B, and B gives A and C. C gives A, then B. All reach everything.</>,
          <>B stands on no right side here. So nothing except B itself ever reaches B. In the given set, A does.</>,
        ]}
        right="B, C"
        check={<>Do you have to test the other direction too? Here it’s free: the given ring determines everything from every column, so it contains every rule that these sets could state.</>}
      />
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
      <Solve
        idea={<>A <strong>minimal cover</strong> is the shortest honest form of a set of rules. Three steps, <strong>in this order</strong>. (1) Split: one column on each right side. (2) Trim: remove spare columns from the left sides. (3) Drop: remove rules that follow from the others.</>}
        steps={[
          { do: <>Split <Fds>{"D -> BC"}</Fds> into <Fds>{"D -> B"}</Fds> and <Fds>{"D -> C"}</Fds>.</> },
          { do: <>Trim <Fds>{"AC -> B"}</Fds>: A alone gives D, and D gives B. So the C can go: <Fds>{"A -> B"}</Fds>.</> },
          { do: <>Trim <Fds>{"BE -> A"}</Fds>: E alone gives D, and D gives B. So the B can go: <Fds>{"E -> A"}</Fds>.</> },
          { do: <>Drop <Fds>{"A -> B"}</Fds>: it follows from A → D → B. Drop <Fds>{"E -> D"}</Fds>: it follows from E → A → D.</> },
          { do: <>What’s left: <Fds>{"A -> D, D -> B, D -> C, E -> A"}</Fds>.</> },
          { do: <>4 rules, with one letter on each left side.</>, math: r`4, \qquad 4` },
        ]}
        check={<>Why the order matters: before trimming, <Fds>{"E -> D"}</Fds> was <strong>not</strong> spare, because <Fds>{"BE -> A"}</Fds> needed the B that comes from D. If you drop before you trim, you end up with 5 rules.</>}
      />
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
      <Solve
        idea={<>Two ways to decide. To prove one, take two rows that agree on the left side and follow what must agree next. To knock one out, find a few rows that keep the given rules and break the conclusion.</>}
        choices={[
          <>Two rows agree on X and Z. Then they agree on Y (from X) and on W (from Z).</>,
          <>Hall and seat number together determine the seat’s colour. Neither does alone.</>,
          <>Take two rows that agree on X. By the first rule they agree on Y. So they agree on X and Y together, and by the second rule on Z.</>,
          <>Take the rows 1 1 5, 1 2 5, 2 1 5 for X, Y, Z. Z is always 5, so both rules hold. But X = 1 comes with two values of Y, and Y = 1 with two values of X.</>,
        ]}
        right="A, C"
        check={<>C is the rule behind trimming: if X gives Y, a Y beside it on the left is spare. And B is the mistake that people make most often: a combined left side can’t be split.</>}
      />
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
      <Solve
        idea={<>A set is <strong>closed</strong> if no rule adds anything to it. So count the sets that some rule would enlarge, and take them away from all 16. A rule enlarges a set if its left side is in and its right side isn’t.</>}
        steps={[
          { do: <><Fds>{"A -> B"}</Fds> enlarges sets with A and without B. C and D are free.</>, math: r`2 \cdot 2 = 4` },
          { do: <><Fds>{"BC -> D"}</Fds> enlarges sets with B and C and without D. A is free.</>, math: r`2` },
          { do: <>No set is in both groups, because one has no B and the other has it.</>, math: r`16 - 4 - 2 = 10` },
        ]}
        check={<>List the closed ones: nothing, B, C, D, AB, BD, CD, ABD, BCD, ABCD. That’s 10. The empty set and the whole table are always closed here.</>}
      />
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
      <Solve
        idea={<>A column on the left can go if the <strong>rest</strong> of the left side still reaches the right side, using all the rules. So for each column, remove it and work out the closure of the other three.</>}
        choices={[
          <><code>(BCD)⁺</code>: B gives A. Then ABCD is complete and gives E. It can go.</>,
          <>Take B out, and work out <code>(ACD)⁺</code>. A gives B back, so nothing has been lost, and B can go.</>,
          <>Take C out, and work out <code>(ABD)⁺</code>. No rule has C on its right side, so C doesn’t come back. It has to stay.</>,
          <>Take D out, and work out <code>(ABC)⁺</code>. The rule <Fds>{"AC -> D"}</Fds> brings D back in. So the left side has lost nothing, and D can go.</>,
        ]}
        right="A, B, D"
        check={<>Careful: “each can go” doesn’t mean “all can go”. A and B get each other, so if you remove both, <code>(CD)⁺ = CD</code>. Remove one at a time and test again. You end with <Fds>{"AC -> E"}</Fds> or with <Fds>{"BC -> E"}</Fds>.</>}
      />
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
      <Solve
        idea={<>A pair of rows breaks the rule if they have the same customer and different towns. So sort by customer, and count such pairs. To repair it with the fewest changes, keep each customer’s most frequent town.</>}
        steps={[
          { do: <>Ana has Leeds, York, Leeds, Hull. That’s 6 pairs. Only Leeds with Leeds agrees.</>, math: r`6 - 1 = 5` },
          { do: <>Ben has York, Hull, York: 3 pairs, and one agrees.</>, math: r`3 - 1 = 2` },
          { do: <>Cem has a single row. Together:</>, math: r`5 + 2 = 7` },
          { do: <>Changes: for Ana keep Leeds and overwrite 2, for Ben keep York and overwrite 1.</>, math: r`2 + 1 = 3` },
        ]}
        check={<>The fewest changes needn’t be the truth. The most frequent town could be the old address. Only the customer knows. That’s why it’s better to store the town once, in a customer table.</>}
      />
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
      <Solve
        idea={<>A rule can only be broken by <strong>two rows</strong> that agree on the left and differ on the right. So ask for each change whether it can create such a pair.</>}
        choices={[
          <>Deleting makes no new pairs. If there’s no bad pair now, there won’t be one.</>,
          <>The new row shares its email with nobody. So it can’t be part of a bad pair.</>,
          <>The same person can have two orders, with the same email and the same name. That’s allowed.</>,
          <>Two people can both be called Ana Smith, with different emails.</>,
        ]}
        right="A, B"
        check={<>So the only dangerous insert is one with an email that’s there already. That’s exactly the case that a database has to check, and why it keeps an index on the left side of a rule.</>}
      />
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
      <Solve
        idea={<>Count for each possible left side how many right sides follow: every subset of its closure. A closure with <M>{r`m`}</M> columns has <M>{r`2^m`}</M> subsets. For the big table, the two halves have nothing to do with each other, so multiply.</>}
        steps={[
          { do: <>The four left sides and their closures.</>, why: <><RowTable cols="left closure subsets" rows="nothing nothing 1 | A AB 4 | B B 2 | AB AB 4" /></> },
          { do: <>A closure with <M>{r`m`}</M> columns allows <M>{r`2^m`}</M> different right sides. Add these numbers.</>, math: r`1 + 4 + 2 + 4 = 11` },
          { do: <>In the big table each dependency is one of the 11 for A and B, combined with one of the 11 for C and D.</>, math: r`11 \cdot 11 = 121` },
        ]}
        check={<>Without any rule, the closures have 0, 1, 1 and 2 columns: <M>{r`1 + 2 + 2 + 4 = 9`}</M> trivial ones. The rule adds <Fds>{"A -> B"}</Fds> and <Fds>{"A -> AB"}</Fds>. That makes 11.</>}
      />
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
      <Solve
        idea={<>Every column gives every other one. So the rules are arrows between three points, and you must be able to get from each point to each other. A cover is minimal if no arrow can be left out. Two such covers needn’t have the same size.</>}
        choices={[
          <>Each of the three points needs an arrow that leaves it. Two are too few.</>,
          <>The round trip <Fds>{"A -> B, B -> C, C -> A"}</Fds>. Take one away, and the ring is broken.</>,
          <>There and back twice: <Fds>{"A -> B, B -> A, B -> C, C -> B"}</Fds>. Take one away, and some point can’t be reached.</>,
          <>There are only 6 arrows. With 5 of them, one full round trip is complete, and the other two are spare.</>,
        ]}
        right="B, C"
        check={<>So “minimal” means that <strong>nothing can go</strong>. It doesn’t mean “the smallest possible”. 3 and 4 are both minimal here.</>}
      />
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
      <Solve
        idea={<>To break a rule you need two rows: the same left side, different right sides. The other rules must still hold. For breaking two rules at once, ask whether the same pair can do both.</>}
        steps={[
          { do: <>Break <Fds>{"B -> A"}</Fds>: the same B and a different A. Because of <Fds>{"B -> C"}</Fds>, C must be the same.</>, why: <><RowTable name="Pair" cols="A B C" rows="1 5 7 | 2 5 7" /><MathBlock tight>{r`2`}</MathBlock></> },
          { do: <>Break <Fds>{"C -> B"}</Fds> as well: that needs the same C and a <strong>different</strong> B. The first pair has the same B, so a third row is needed.</>, why: <><RowTable cols="A B C" rows="1 5 7 | 2 5 7 | 3 6 7" /><MathBlock tight>{r`3`}</MathBlock></> },
        ]}
        check={<>Test the given rules on the three rows. A never repeats, so <Fds>{"A -> B"}</Fds> holds. B = 5 repeats, with C = 7 both times, so <Fds>{"B -> C"}</Fds> holds. And C = 7 comes with B = 5 and B = 6: broken, as wanted.</>}
      />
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
      <Solve
        idea={<>Two rules: a column gives its <strong>double</strong>, and two <strong>neighbours</strong> give the next one. As soon as you have two neighbours, everything after them follows, like dominoes. So the question is only whether a start leads to two neighbours.</>}
        steps={[
          { do: <>From 1 you get 2. Those are neighbours, so 3, 4, 5 and so on follow.</>, math: r`20` },
          { do: <>From 3 you get 6, then 12. 24 doesn’t exist. No two of 3, 6, 12 are neighbours.</>, math: r`3` },
          { do: <>2 and 3 are neighbours, so everything from 2 to 20 follows.</>, math: r`19` },
        ]}
        check={<>Why is column 1 missing in the last one? No rule produces it: 1 isn’t the double of a whole number, and it isn’t the third in a row of columns. So 1 is on no right side, and every key must contain it. And 1 alone is the key.</>}
      />
    ),
  },
];
