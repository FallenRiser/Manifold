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
      <>
        <p><code>7 + 5 − 3 = 9</code>, 3, and <code>7 − 3 = 4</code>.</p>
        <p><strong>Check:</strong> <Alg>{"S − R"}</Alg> has 2, and <code>4 + 3 + 2 = 9</code>.</p>
      </>
    ),
  },
  {
    id: "rd-a2", band: 1, many: true,
    statement: <>Which expressions on the kitchen tables are allowed and make sense?</>,
    options: opts(<Alg>{"π[cook](Cook) − π[cook](Makes)"}</Alg>, <Alg>{"Cook ∪ π[name](Cook)"}</Alg>, <Alg>{"π[dish](Dish) ∩ π[dish](Makes)"}</Alg>, <Alg>{"π[cook](Makes) ∪ π[name, town](Cook)"}</Alg>),
    verify: "A, C",
    solution: (
      <>
        <p>Both sides must have the same number of columns, with the same kind of values. A gives the cooks who make nothing, and C the dishes that somebody makes.</p>
        <p><strong>B</strong> has 3 columns against 1, and <strong>D</strong> has 1 against 2.</p>
        <p><strong>Check:</strong> project first, and then combine.</p>
      </>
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
      <>
        <p>Who has both maths and logic? Ada and Cy. That Cy has art too doesn&rsquo;t matter.</p>
        <p><strong>Check:</strong> Bob misses logic, and Di misses maths.</p>
      </>
    ),
  },
  {
    id: "rd-a4", band: 1,
    statement: <>Which expression gives the codes of the dishes that nobody makes?</>,
    options: opts(<Alg>{"π[dish](Dish) − π[dish](Makes)"}</Alg>, <Alg>{"π[dish](Makes) − π[dish](Dish)"}</Alg>, <Alg>{"π[dish](σ[stars = 0](Makes))"}</Alg>, <Alg>{"π[dish](Dish ⋈ Makes)"}</Alg>),
    verify: "A",
    solution: (
      <>
        <p>All dishes, minus those that appear in Makes. With our data that&rsquo;s the tart.</p>
        <p><strong>B</strong> is always empty, because of the foreign key. <strong>C</strong> finds badly rated dishes. <strong>D</strong> finds the dishes that somebody makes.</p>
        <p><strong>Check:</strong> &ldquo;nobody&rdquo; is a &ldquo;never&rdquo;, so there must be a minus.</p>
      </>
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
      <>
        <p>One row for each shop. North has <code>5 + 3 = 8</code>, south <code>4 + 8 = 12</code>, west 7.</p>
        <p><strong>Check:</strong> the totals add up to 27, like the five amounts.</p>
      </>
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
      <>
        <p>Chess players: Ada, Cy and Di. So Bob and Eve never play it. The expression gives everyone who has a row about another game: Ada, Bob, Di and Eve.</p>
        <p><strong>Check:</strong> Ada and Di are the difference. They play chess and something else.</p>
      </>
    ),
  },
  {
    id: "rd-b2", band: 2, many: true,
    statement: <>R and S have the same columns and no NULLs. Which expressions always equal <Alg>{"R ∩ S"}</Alg>, apart from the order of the columns?</>,
    options: opts(<Alg>{"R − (R − S)"}</Alg>, <Alg>{"S − (S − R)"}</Alg>, <Alg>{"(R ∪ S) − (R − S)"}</Alg>, <Alg>{"R ⋈ S"}</Alg>),
    verify: "A, B, D",
    solution: (
      <>
        <p>D: with every column shared, a row fits only its own copy.</p>
        <p><strong>C</strong> takes away what only R has. What&rsquo;s left is all of S.</p>
        <p><strong>Check:</strong> draw the two circles and shade each expression.</p>
      </>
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
      <>
        <p>a, c and d have both 1 and 2. Only a has 3 as well.</p>
        <p><strong>Check:</strong> a larger S never gives a larger result.</p>
      </>
    ),
  },
  {
    id: "rd-b4", band: 2, many: true,
    statement: <><code>R(X, Y)</code> and <code>S(Y)</code> are any tables, and S isn&rsquo;t empty. Which are true?</>,
    options: opts(<>If you add a row to S, <Alg>{"R ÷ S"}</Alg> never gets more rows.</>, <>Every row of <Alg>{"(R ÷ S) × S"}</Alg> is in R.</>, <>An X that has more Ys than S asks for isn&rsquo;t in the result.</>, <>If <code>T(X)</code> is any table, then <Alg>{"(T × S) ÷ S = T"}</Alg>.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>B: whoever is in the result has all of S, so those pairs are in R. D: in the product everybody has everything.</p>
        <p><strong>C:</strong> having more than required does no harm.</p>
        <p><strong>Check:</strong> B can miss rows of R, but it never invents one.</p>
      </>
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
      <>
        <p>The join finds people with two different numbers: Ada and Cy. Exactly one: all five, minus these two.</p>
        <p><strong>Check:</strong> before the projection, Ada appears twice and Cy six times. As a set, each counts once.</p>
      </>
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
      <>
        <p>Blue and black are beaten by someone. Red and green aren&rsquo;t beaten by anyone, so both are first.</p>
        <p><strong>Check:</strong> with &le; instead of &lt;, every team would beat itself, and nobody would be left.</p>
      </>
    ),
  },
  {
    id: "rd-b7", band: 2,
    statement: <><code>R(student, course)</code> has 40 rows, and S lists 3 courses. What are the most and the fewest rows that <Alg>{"R ÷ S"}</Alg> can have?</>,
    answer: r`13,\ \ 0`, verify: "13, 0",
    solution: (
      <>
        <p>Each student in the result uses up 3 rows of R. <code>3 × 13 = 39</code> fits into 40, and <code>3 × 14 = 42</code> doesn&rsquo;t. And possibly nobody has all three.</p>
        <p><strong>Check:</strong> that&rsquo;s whole-number division: 40 by 3 is 13, remainder 1.</p>
      </>
    ),
  },
  {
    id: "rd-b8", band: 2, many: true,
    statement: <>You want the codes of the cooks who make <em>every</em> dish that costs less than 7. There&rsquo;s at least one such dish. Which expressions are right for any data?</>,
    options: opts(<Alg>{"π[cook, dish](Makes) ÷ π[dish](σ[price < 7](Dish))"}</Alg>, <Alg>{"π[cook](Makes ⋈ σ[price < 7](Dish))"}</Alg>, <Alg>{"π[cook](Makes) − π[cook]((π[cook](Makes) × π[dish](σ[price < 7](Dish))) − π[cook, dish](Makes))"}</Alg>, <Alg>{"π[cook](Makes ÷ π[dish](σ[price < 7](Dish)))"}</Alg>),
    verify: "A, C",
    solution: (
      <>
        <p>C is A written out in four steps.</p>
        <p><strong>B</strong> finds cooks who make <em>at least one</em> of them. <strong>D</strong> leaves the stars in. Then a cook passes only if all those dishes have the same rating.</p>
        <p><strong>Check:</strong> before a division, count the columns. What isn&rsquo;t in the divisor must be exactly what you want to get out.</p>
      </>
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
      <>
        <p>Some crime: Ada, Bob, Di. Something other than crime: Bob, Cy, Di, Eve, so only Ada is left for &ldquo;only&rdquo;. All three kinds: Di.</p>
        <p><strong>Check:</strong> someone with only crime also has some crime. Ada is in both.</p>
      </>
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
      <>
        <p><code>6 × 5 − 6 × 4 = 6</code> pairs are missing, one for each cook. So nobody has all 5. If they all miss the <em>same</em> dish and you leave out just that one, all 6 pass.</p>
        <p><strong>Check:</strong> if each cook misses a different one of the 5, as far as that goes, dividing by 4 dishes leaves only one or two.</p>
      </>
    ),
  },
  {
    id: "rd-c3", band: 3,
    statement: <>R has 15 rows and S has 12, with the same columns. <Alg>{"R ∪ S"}</Alg> has 20. How many rows does <Alg>{"R ∩ S"}</Alg> have, and how many <Alg>{"(R − S) ∪ (S − R)"}</Alg>?</>,
    hints: [<span key="1">Add 15 and 12. What was counted twice?</span>, <span key="2">The second one is everything that&rsquo;s in exactly one of them.</span>],
    answer: r`7,\ \ 13`, verify: "7, 13",
    technique: "the union minus the intersection",
    solution: (
      <>
        <p><code>15 + 12 − 20 = 7</code>, and <code>20 − 7 = 13</code>.</p>
        <p><strong>Check:</strong> <code>(15 − 7) + (12 − 7) = 8 + 5 = 13</code>. If this is 0, the two tables are equal, and that&rsquo;s how you test for it.</p>
      </>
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
      <>
        <p>A: three different dishes out of three are all of them. C: division, starting from Cook instead of Makes. A cook without any dish misses three pairs and fails, so the result is the same.</p>
        <p><strong>B</strong> loses cooks who have a dish with 2 stars or fewer. <strong>D</strong> finds everyone who makes something.</p>
        <p><strong>Check:</strong> counting works only because the key rules out repeats and the foreign key rules out dishes that aren&rsquo;t on the list.</p>
      </>
    ),
  },
];
