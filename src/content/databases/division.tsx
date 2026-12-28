import { M } from "@/components/Math";
import { Solve } from "@/components/Solve";
import { Alg, RowTable, Tables } from "@/components/dbDraw";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for /learn/databases/sets-and-division. scripts/alg_cases/division.py reads the tables and the
// expressions from this file and evaluates them.
const r = String.raw;

export const DIVISION_PROBLEMS: Problem[] = [
  {
    id: "rd-a1", band: 1,
    statement: <>R has 7 rows and S has 5, with the same columns. 3 rows are in both. How many rows do <Alg>{"R ∪ S"}</Alg>, <Alg>{"R ∩ S"}</Alg> and <Alg>{"R − S"}</Alg> have?</>,
    answer: r`9,\ \ 3,\ \ 4`, verify: "9, 3, 4",
    solution: (
      <Solve
        idea={<>Three set operators for tables with the same columns. ∪ keeps rows that are in <strong>at least one</strong> table, ∩ those in <strong>both</strong>, and − those in the first but <strong>not</strong> in the second. A row that’s in both counts only once in the union.</>}
        steps={[
          { do: <>The union: add, and take the 3 double ones away once.</>, math: r`7 + 5 - 3 = 9` },
          { do: <>The three rows that stand in both tables are the intersection.</>, math: r`3` },
          { do: <>R without S: take the common rows away from R.</>, math: r`7 - 3 = 4` },
        ]}
        check={<>The union has three parts: only in R 4, in both 3, only in S <M>{r`5 - 3 = 2`}</M>. Together 9.</>}
      />
    ),
  },
  {
    id: "rd-a2", band: 1, many: true,
    statement: <>Which expressions on the kitchen tables are allowed and make sense?</>,
    options: opts(<Alg>{"π[cook](Cook) − π[cook](Makes)"}</Alg>, <Alg>{"Cook ∪ π[name](Cook)"}</Alg>, <Alg>{"π[dish](Dish) ∩ π[dish](Makes)"}</Alg>, <Alg>{"π[cook](Makes) ∪ π[name, town](Cook)"}</Alg>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>You can only combine tables that <strong>fit</strong>: the same number of columns, with the same kind of values. And the result should mean something. So count the columns on both sides first.</>}
        choices={[
          <>One column of cook codes on each side. All cooks, minus those who make something: the cooks who make nothing.</>,
          <>Cook has 3 columns, the projection has 1. They don’t fit.</>,
          <>One column of dish codes on each side. The dishes that somebody makes.</>,
          <>The first part has one column and the second has two. A union puts rows of the same shape on top of each other, so this isn’t allowed.</>,
        ]}
        right="A, C"
        check={<>The rule for practice: project first, then combine. In A both sides were cut down to the code before the minus.</>}
      />
    ),
  },
  {
    id: "rd-a3", band: 1,
    statement: (
      <>
        How many rows does <Alg>{"R ÷ S"}</Alg> have?
        <Tables>
          <RowTable name="R" cols="student* course*" rows="Ada maths | Ada logic | Bob maths | Cy maths | Cy logic | Cy art | Di logic" />
          <RowTable name="S" cols="course*" rows="maths | logic" />
        </Tables>
      </>
    ),
    answer: "2", verify: "2",
    solution: (
      <Solve
        idea={<><strong>Division</strong> answers “who has <strong>all</strong> of these?”. <Alg>{"R ÷ S"}</Alg> gives the values of the left column that appear in R together with <strong>every</strong> row of S. Having more than required does no harm.</>}
        steps={[
          { do: <>What’s required: maths and logic.</> },
          { do: <>Go through the students, and tick off what’s required.</>, why: <><RowTable cols="student maths logic all" rows="Ada yes yes yes | Bob yes no no | Cy yes yes yes | Di no yes no" /></> },
          { do: <>Only those with both ticks stay. That’s two of them.</>, math: r`2` },
        ]}
        check={<>Cy has art as well, and that doesn’t matter. The columns help you to recognise a division: R has (student, course), S has (course), and the result has what’s left over: (student).</>}
      />
    ),
  },
  {
    id: "rd-a4", band: 1,
    statement: <>Which expression gives the codes of the dishes that nobody makes?</>,
    options: opts(<Alg>{"π[dish](Dish) − π[dish](Makes)"}</Alg>, <Alg>{"π[dish](Makes) − π[dish](Dish)"}</Alg>, <Alg>{"π[dish](σ[stars = 0](Makes))"}</Alg>, <Alg>{"π[dish](Dish ⋈ Makes)"}</Alg>),
    verify: "A",
    solution: (
      <Solve
        idea={<>“Nobody makes it” is a <strong>never</strong> question. You can’t find the answer by looking at the rows of Makes, because a dish that nobody makes has no row there. So take all dishes and <strong>subtract</strong> those that appear.</>}
        choices={[
          <>All dish codes, minus those in Makes. What’s left is made by nobody.</>,
          <>The other way round. Every dish in Makes also exists in Dish (foreign key), so this is always empty.</>,
          <>This finds dishes with 0 stars. They do appear in Makes, so somebody makes them.</>,
          <>The join keeps the dishes that somebody <strong>does</strong> make. The question asks for the opposite, the dishes that nobody makes.</>,
        ]}
        right="A"
        check={<>With our kitchen, A leaves the tart. A word like “never”, “nobody” or “no” nearly always means that there’s a minus in the expression.</>}
      />
    ),
  },
  {
    id: "rd-a5", band: 1,
    statement: (
      <>
        How many rows does <Alg>{"γ[shop; sum(amount)→total](Sale)"}</Alg> have, and what&rsquo;s the largest total?
        <RowTable name="Sale" cols="id* shop amount" rows="1 north 5 | 2 south 4 | 3 north 3 | 4 west 7 | 5 south 8" />
      </>
    ),
    answer: r`3,\ \ 12`, verify: "3, 12",
    solution: (
      <Solve
        idea={<>γ <strong>groups</strong>: it puts the rows with the same shop together and works out one number for each group. So the result has one row for each different shop.</>}
        steps={[
          { do: <>Collect the amounts for each shop.</>, why: <><RowTable cols="shop amounts total" rows="north 5,_3 8 | south 4,_8 12 | west 7 7" /></> },
          { do: <>Count the rows, and find the largest total.</>, math: r`3, \qquad 12` },
        ]}
        check={<>All totals together must be the sum of all amounts: <M>{r`8 + 12 + 7 = 27`}</M> and <M>{r`5 + 4 + 3 + 7 + 8 = 27`}</M>.</>}
      />
    ),
  },
  {
    id: "rd-b1", band: 2,
    statement: (
      <>
        Everyone in this table plays something. How many people never play chess? And how many does <Alg>{"π[name](σ[game ≠ 'chess'](Plays))"}</Alg> give?
        <RowTable name="Plays" cols="name* game*" rows="Ada chess | Ada go | Bob go | Cy chess | Di poker | Di chess | Eve go | Eve poker" />
      </>
    ),
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <Solve
        idea={<>“Never plays chess” isn’t the same as “has a row about another game”. Someone can play chess <strong>and</strong> poker. The test <Alg>{"game ≠ 'chess'"}</Alg> looks at one row at a time and can’t see the person’s other rows. For “never” you need a minus.</>}
        steps={[
          { do: <>First collect everybody who has a row with chess.</>, math: r`\text{Ada, Cy, Di}` },
          { do: <>Everybody else never plays it.</>, math: r`\text{Bob, Eve} \quad\Rightarrow\quad 2` },
          { do: <>The expression keeps everybody with some row that isn’t chess.</>, math: r`\text{Ada (go), Bob (go), Di (poker), Eve (go, poker)} \quad\Rightarrow\quad 4` },
        ]}
        check={<>The difference is Ada and Di: they play chess and something else. That’s the most common mistake with “never” questions, in algebra as well as in SQL.</>}
      />
    ),
  },
  {
    id: "rd-b2", band: 2, many: true,
    statement: <>R and S have the same columns and no NULLs. Which expressions always equal <Alg>{"R ∩ S"}</Alg>, apart from the order of the columns?</>,
    options: opts(<Alg>{"R − (R − S)"}</Alg>, <Alg>{"S − (S − R)"}</Alg>, <Alg>{"(R ∪ S) − (R − S)"}</Alg>, <Alg>{"R ⋈ S"}</Alg>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Draw two overlapping circles and shade each expression. The intersection is the part in the middle. Another way to say it: R without the part that’s only in R.</>}
        choices={[
          <>R − S is the part only in R. Take that away from R, and the middle is left.</>,
          <>The same thought as in A with the roles swapped. S − R is the part that’s only in S. Take that away from S, and the common rows are left.</>,
          <>From everything, only the part “only in R” is taken away. The whole of S is left.</>,
          <>With all columns shared, the natural join compares everything. A row fits only its own copy. So you get the common rows.</>,
        ]}
        right="A, B, D"
        check={<>With numbers: <code>{"R = {1, 2, 3}"}</code> and <code>{"S = {3, 4}"}</code>. A: <code>{"{1, 2, 3} − {1, 2} = {3}"}</code>. C: <code>{"{1, 2, 3, 4} − {1, 2} = {3, 4}"}</code>, and that isn’t the intersection.</>}
      />
    ),
  },
  {
    id: "rd-b3", band: 2,
    statement: (
      <>
        How many rows does <Alg>{"R ÷ S"}</Alg> have for <code>S = {"{1, 2}"}</code>? And for <code>S = {"{1, 2, 3}"}</code>?
        <RowTable name="R" cols="X* Y*" rows="a 1 | a 2 | a 3 | b 1 | b 3 | c 1 | c 2 | d 2 | d 1 | d 4" />
      </>
    ),
    answer: r`3,\ \ 1`, verify: "3, 1",
    solution: (
      <Solve
        idea={<>Division again: who has <strong>all</strong> the values in S? Collect the Ys of each X, and see which X covers S.</>}
        steps={[
          { do: <>Collect for each X all its values of Y.</>, why: <><RowTable cols="X Ys" rows="a 1,_2,_3 | b 1,_3 | c 1,_2 | d 1,_2,_4" /></> },
          { do: <>For S with 1 and 2: a, c and d have both.</>, math: r`3` },
          { do: <>For S with 1, 2 and 3: only a.</>, math: r`1` },
        ]}
        check={<>A longer list S never gives more results, only the same or fewer: every new requirement can throw somebody out. d has a 4 that nobody asked for, and that does no harm.</>}
      />
    ),
  },
  {
    id: "rd-b4", band: 2, many: true,
    statement: <><code>R(X, Y)</code> and <code>S(Y)</code> are any tables, and S isn&rsquo;t empty. Which are true?</>,
    options: opts(<>If you add a row to S, <Alg>{"R ÷ S"}</Alg> never gets more rows.</>, <>Every row of <Alg>{"(R ÷ S) × S"}</Alg> is in R.</>, <>An X that has more Ys than S asks for isn&rsquo;t in the result.</>, <>If <code>T(X)</code> is any table, then <Alg>{"(T × S) ÷ S = T"}</Alg>.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Division and multiplication (×) belong together, like with whole numbers: 17 ÷ 5 is 3, and 3 × 5 = 15 fits <strong>into</strong> 17 with something left over. Use this picture for each statement.</>}
        choices={[
          <>Each row of S is one more thing that has to be there for a candidate. A new demand can throw candidates out, but it can’t bring in new ones.</>,
          <>Whoever is in the result has every Y of S. So all these pairs are in R.</>,
          <>Having more than required is fine. Only something <strong>missing</strong> throws you out.</>,
          <>In T × S everybody has everything in S. So the division gives all of T back.</>,
        ]}
        right="A, B, D"
        check={<>B in the number picture: 3 × 5 is at most 17. The rows of R that aren’t in the product are the remainder. And D: (3 × 5) ÷ 5 = 3.</>}
      />
    ),
  },
  {
    id: "rd-b5", band: 2,
    statement: (
      <>
        <Alg>{"π[A.person](ρ[A](Phone) ⋈[A.person = B.person and A.number ≠ B.number] ρ[B](Phone))"}</Alg>: how many rows? How many people have exactly one number?
        <RowTable name="Phone" cols="person* number*" rows="Ada 11 | Ada 12 | Bob 13 | Cy 14 | Cy 15 | Cy 16 | Di 17 | Eve 18" />
      </>
    ),
    answer: r`2,\ \ 3`, verify: "2, 3",
    solution: (
      <Solve
        idea={<>The table is joined with itself, under the names A and B. The pairs have the same person and <strong>different</strong> numbers. So a person appears only if they have at least two numbers. “Exactly one” is then everybody else who’s in the table.</>}
        steps={[
          { do: <>Count the numbers of each person: Ada 2, Bob 1, Cy 3, Di 1, Eve 1.</> },
          { do: <>At least two numbers have</>, math: r`\text{Ada, Cy} \quad\Rightarrow\quad 2` },
          { do: <>Exactly one: all five, minus these two.</>, math: r`5 - 2 = 3` },
        ]}
        check={<>Before the projection Ada appears twice (11 with 12, and 12 with 11) and Cy six times. The projection to a set counts each person once. So with a self-join and a minus, algebra can count to one.</>}
      />
    ),
  },
  {
    id: "rd-b6", band: 2,
    statement: (
      <>
        How many rows does <Alg>{"π[A.team](ρ[A](Score) ⋈[A.points < B.points] ρ[B](Score))"}</Alg> have? How many teams are left if you take these away from all teams?
        <RowTable name="Score" cols="team* points" rows="red 7 | blue 3 | green 7 | black 5" />
      </>
    ),
    answer: r`2,\ \ 2`, verify: "2, 2",
    solution: (
      <Solve
        idea={<>The join finds each team for which somebody has <strong>more</strong> points. These are the beaten teams. Take them away from all teams, and the winners are left.</>}
        steps={[
          { do: <>Who’s beaten? Blue (3) and black (5). Red and green (7) aren’t.</>, math: r`2` },
          { do: <>Take the teams that were beaten away from all teams.</>, math: r`4 - 2 = 2` },
        ]}
        check={<>Two teams share the first place, and both are found. With ≤ instead of &lt;, every team would also be “beaten” by itself, and nobody would be left. That’s how you find a maximum without a max function.</>}
      />
    ),
  },
  {
    id: "rd-b7", band: 2,
    statement: <><code>R(student, course)</code> has 40 rows, and S lists 3 courses. What are the most and the fewest rows that <Alg>{"R ÷ S"}</Alg> can have?</>,
    answer: r`13,\ \ 0`, verify: "13, 0",
    solution: (
      <Solve
        idea={<>Each student in the result needs <strong>3 rows</strong> in R, one for each course in S. So 40 rows can carry only so many. That’s division of whole numbers.</>}
        steps={[
          { do: <>Each such student uses up three rows. So at most</>, math: r`\lfloor 40/3 \rfloor = 13` },
          { do: <>At least: perhaps nobody has all three courses.</>, math: r`0` },
        ]}
        check={<>13 students use <M>{r`13 \cdot 3 = 39`}</M> rows, and one row is left over. For 14 you’d need 42. The remainder, 1, is a student with only one course.</>}
      />
    ),
  },
  {
    id: "rd-b8", band: 2, many: true,
    statement: <>You want the codes of the cooks who make <em>every</em> dish that costs less than 7. There&rsquo;s at least one such dish. Which expressions are right for any data?</>,
    options: opts(<Alg>{"π[cook, dish](Makes) ÷ π[dish](σ[price < 7](Dish))"}</Alg>, <Alg>{"π[cook](Makes ⋈ σ[price < 7](Dish))"}</Alg>, <Alg>{"π[cook](Makes) − π[cook]((π[cook](Makes) × π[dish](σ[price < 7](Dish))) − π[cook, dish](Makes))"}</Alg>, <Alg>{"π[cook](Makes ÷ π[dish](σ[price < 7](Dish)))"}</Alg>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>“Every dish that costs less than 7” is a division. The divisor is the list of cheap dishes. The dividend must have exactly two columns: what you want (cook) and what’s divided by (dish). Extra columns spoil it.</>}
        choices={[
          <>The dividend is (cook, dish), the divisor (dish). The result is (cook). Right.</>,
          <>The join keeps every cook with <strong>at least one</strong> dish under 7. The question asks for cooks whose dishes are <strong>all</strong> like that.</>,
          <>That’s the division written out: all pairs that should exist, minus those that do, gives the missing ones. Whoever misses something is taken away.</>,
          <>Makes still has the column <code>stars</code>. Then the division looks for pairs (cook, stars) that go with all the dishes. A cook would need the <strong>same</strong> rating for all of them.</>,
        ]}
        right="A, C"
        check={<>Before you divide, count the columns: what isn’t in the divisor is exactly what comes out. In D that’s cook and stars, and that’s not the question.</>}
      />
    ),
  },
  {
    id: "rd-c1", band: 3,
    statement: (
      <>
        How many people read <em>only</em> crime? How many read <em>some</em> crime? How many read <em>every</em> kind that appears in the table?
        <RowTable name="Reads" cols="name* kind*" rows="Ada crime | Bob crime | Bob poetry | Cy travel | Di crime | Di poetry | Di travel | Eve poetry | Eve travel" />
      </>
    ),
    hints: [<span key="1">&ldquo;Only&rdquo; has a &ldquo;never&rdquo; in it. Never what?</span>, <span key="2">Only crime: everyone, minus those who read something else. Every kind: division by all kinds.</span>],
    answer: r`1,\ \ 3,\ \ 1`, verify: "1, 3, 1",
    technique: "turn each word into a set, and mind the minus",
    solution: (
      <Solve
        idea={<>Three words, three expressions. <strong>Some</strong> crime: a row with crime exists. <strong>Only</strong> crime: nothing else exists, so a minus. <strong>Every</strong> kind: a division.</>}
        steps={[
          { do: <>Look for the readers with at least one crime book. They’re Ada, Bob and Di.</>, math: r`3` },
          { do: <>Something other than crime: Bob, Cy, Di, Eve. Take them away from everybody.</>, math: r`\text{Ada} \quad\Rightarrow\quad 1` },
          { do: <>The kinds are crime, poetry and travel. Who has all three? Only Di.</>, math: r`1`, why: <>In the order of the question: only 1, some 3, every 1.</> },
        ]}
        check={<>Whoever reads only crime also reads some crime: Ada is in both. And “only” doesn’t mean “no rows about others” by looking at one row. You have to look at all rows of the person.</>}
      />
    ),
  },
  {
    id: "rd-c2", band: 3,
    statement: <>There are 6 cooks and 5 dishes, and each cook makes exactly 4 of the 5. How many pairs of cook and dish are missing? How many cooks are left when you divide by all 5 dishes? At most how many when you divide by some 4 of
      them?</>,
    hints: [<span key="1">You don&rsquo;t need to know who makes what. How many rows does Makes have?</span>, <span key="2">Each cook misses exactly one dish. When does that not matter?</span>],
    answer: r`6,\ \ 0,\ \ 6`, verify: "6, 0, 6",
    technique: "look at what is missing instead of what is there",
    solution: (
      <Solve
        idea={<>Count what’s <strong>missing</strong> instead of what’s there. Each cook misses exactly one dish. Whoever misses something required fails the division. So it depends on which dish they miss.</>}
        steps={[
          { do: <>All pairs, minus the existing ones.</>, math: r`6 \cdot 5 - 6 \cdot 4 = 30 - 24 = 6` },
          { do: <>Dividing by all 5: everybody misses one, so nobody passes.</>, math: r`0` },
          { do: <>Dividing by 4 dishes: a cook passes if the missing dish is the one you left out. At most, all six miss the same dish.</>, math: r`6` },
        ]}
        check={<>If the missing dishes are spread out, much less is left. Six cooks and five dishes: at least two cooks miss the same one, so the best choice of 4 dishes always leaves at least 2.</>}
      />
    ),
  },
  {
    id: "rd-c3", band: 3,
    statement: <>R has 15 rows and S has 12, with the same columns. <Alg>{"R ∪ S"}</Alg> has 20. How many rows does <Alg>{"R ∩ S"}</Alg> have, and how many <Alg>{"(R − S) ∪ (S − R)"}</Alg>?</>,
    hints: [<span key="1">Add 15 and 12. What was counted twice?</span>, <span key="2">The second one is everything that&rsquo;s in exactly one of them.</span>],
    answer: r`7,\ \ 13`, verify: "7, 13",
    technique: "the union minus the intersection",
    solution: (
      <Solve
        idea={<>The union counts the common rows once. So “both sizes minus the union” gives the common ones. The last expression collects what’s in exactly <strong>one</strong> of the two: the union without the common part.</>}
        steps={[
          { do: <>The union counts the common rows only once. So add both sizes and take the union away.</>, math: r`15 + 12 - 20 = 7` },
          { do: <>Take the common rows away from the union, and what’s in exactly one table is left.</>, math: r`20 - 7 = 13` },
        ]}
        check={<>Work out the two parts: only in R <M>{r`15 - 7 = 8`}</M>, only in S <M>{r`12 - 7 = 5`}</M>. Together 13. If this expression is empty, the two tables are equal. That’s a handy test for comparing two versions of a table.</>}
      />
    ),
  },
  {
    id: "rd-c4", band: 3, many: true,
    statement: <>Dish has exactly 3 rows, Makes has the key (cook, dish), and all foreign keys fit. Which expressions give exactly the cooks who make every dish?</>,
    hints: [<span key="1">Could you also find them by counting?</span>, <span key="2">A cook can&rsquo;t have the same dish twice, and there are only 3. So what does a count of 3 mean?</span>],
    options: opts(<Alg>{"π[cook](σ[n = 3](γ[cook; count(dish)→n](Makes)))"}</Alg>, <Alg>{"π[cook](σ[n = 3](γ[cook; count(dish)→n](σ[stars > 2](Makes))))"}</Alg>, <Alg>{"π[cook](Cook) − π[cook]((π[cook](Cook) × π[dish](Dish)) − π[cook, dish](Makes))"}</Alg>, <Alg>{"π[cook](Makes ⋈ Dish)"}</Alg>),
    verify: "A, C",
    technique: "every, by counting: as many as there are",
    solution: (
      <Solve
        idea={<>“Makes every dish” can also be found by <strong>counting</strong>: if there are exactly 3 dishes, look for cooks with 3 different ones. That’s only safe if repeats are impossible and no unknown dishes can appear. Here the key and the foreign key guarantee both.</>}
        choices={[
          <>The key (cook, dish) means that no dish is counted twice. The foreign key means that all are from the list. So 3 of 3 is all.</>,
          <>Rows with 2 stars or fewer are thrown out before counting. A cook with a bad dish has only 2 left.</>,
          <>The division written out, starting from Cook. A cook without any dish misses three pairs and is taken away. The result is the same.</>,
          <>The join keeps everybody who makes something. But the cooks we’re looking for are those with a gap or without any dish.</>,
        ]}
        right="A, C"
        check={<>Why does A depend on the key? Without it, a cook could have the same dish three times and be counted as 3. Then you’d need <code>count(distinct dish)</code>.</>}
      />
    ),
  },
];
