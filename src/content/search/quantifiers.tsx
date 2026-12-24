import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import { RowTable } from "@/components/dbDraw";
import { Fo } from "@/components/logicDraw";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/quantifiers. Recomputed in scripts/alg_cases/quant.py, from the formulas as written.
const r = String.raw;
const ORCHID = "var(--c-theory)";

export const QUANTIFIER_PROBLEMS: Problem[] = [
  {
    id: "qn-a1", band: 1,
    statement: <>
      Three people. The table says who trusts whom. True (1) or false (0)? <Fo>{"all x some y T(x, y)"}</Fo>, <Fo>{"some y all x T(x, y)"}</Fo>, <Fo>{"all y some x T(x, y)"}</Fo>, <Fo>{"some x T(x, x)"}</Fo>.
      <RowTable cols="x y" rows="ana ben | ben cem | cem ben | cem cem" accent={ORCHID} />
    </>,
    answer: r`1,\ 0,\ 0,\ 1`, verify: "1, 0, 0, 1",
    solution: (
      <>
        <p>Everybody appears in the first column, so everybody trusts somebody: true. Is there one whom all three trust? Ben is trusted by Ana and Cem, but not by himself. False. Is everybody trusted by somebody? Nobody trusts Ana. False. And Cem trusts himself: true.</p>
        <p><strong>Check:</strong> in a grid with a row for each <M>x</M>, the first asks for a mark in every row, the second for a full column, and the third for a mark in every column.</p>
      </>
    ),
  },
  {
    id: "qn-a2", band: 1, many: true,
    statement: <>Which formulas say the opposite of <Fo>{"all x some y Likes(x, y)"}</Fo>, so that exactly one of the two is true in every world?</>,
    options: opts(<Fo>{"some x all y ~Likes(x, y)"}</Fo>, <Fo>{"some x ~some y Likes(x, y)"}</Fo>, <Fo>{"all x some y ~Likes(x, y)"}</Fo>, <Fo>{"~some x all y Likes(x, y)"}</Fo>),
    verify: "A, B",
    solution: (
      <>
        <p>Not everybody likes somebody: so there&rsquo;s someone who likes nobody. B says that directly, and A pushes the &ldquo;not&rdquo; one step further in.</p>
        <p><strong>C</strong> says that everybody has someone they don&rsquo;t like. That can be true together with the original. <strong>D</strong> says that nobody likes everybody, and it can also be true together with it.</p>
        <p><strong>Check:</strong> the &ldquo;not&rdquo; walks from left to right, and turns round every quantifier it passes.</p>
      </>
    ),
  },
  {
    id: "qn-a3", band: 1, many: true,
    statement: <>Which pairs of formulas always have the same truth value, whatever <M>L</M> and <M>P</M> mean?</>,
    options: opts(<><Fo>{"all x all y L(x, y)"}</Fo> and <Fo>{"all y all x L(x, y)"}</Fo></>, <><Fo>{"all x some y L(x, y)"}</Fo> and <Fo>{"some y all x L(x, y)"}</Fo></>, <><Fo>{"some x some y L(x, y)"}</Fo> and <Fo>{"some y some x L(x, y)"}</Fo></>, <><Fo>{"all x P(x)"}</Fo> and <Fo>{"all y P(y)"}</Fo></>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: the whole grid is full, however you read it. C: there&rsquo;s a mark somewhere. D: the name of the variable doesn&rsquo;t matter.</p>
        <p><strong>B</strong>: let everybody like only themselves, with at least two people. Then the first is true and the second false.</p>
        <p><strong>Check:</strong> two quantifiers of the same kind may change places. Two of different kinds may not.</p>
      </>
    ),
  },
  {
    id: "qn-a4", band: 1,
    statement: <>You remove the &ldquo;some&rdquo; from <Fo>{"all x all y some z S(x, y, z)"}</Fo> with a Skolem function. On how many variables does it depend? And in <Fo>{"some x all y T(x, y)"}</Fo>?</>,
    answer: r`2,\ \ 0`, verify: "2, 0",
    solution: (
      <>
        <p>The first: <M>z</M> may be different for every <M>x</M> and <M>y</M>, so it becomes <Fo>{"f(x, y)"}</Fo>. In the second, nothing stands in front of the &ldquo;some&rdquo;. One thing has to do for all, and it gets a name: a constant <M>c</M>, which depends on nothing.</p>
        <p><strong>Check:</strong> count the &ldquo;alls&rdquo; to the left of the &ldquo;some&rdquo;. Those to the right don&rsquo;t matter.</p>
      </>
    ),
  },
  {
    id: "qn-a5", band: 1, many: true,
    statement: <><M>x</M> and <M>y</M> are variables, <Fo>{"ana"}</Fo> and <Fo>{"ben"}</Fo> constants, <M>f</M> a function. In which pairs can you make the two sides equal by putting something in for the variables?</>,
    options: opts(<><Fo>{"P(x, ben)"}</Fo> and <Fo>{"P(ana, y)"}</Fo></>, <><Fo>{"P(x, x)"}</Fo> and <Fo>{"P(ana, ben)"}</Fo></>, <><Fo>{"P(f(x), y)"}</Fo> and <Fo>{"P(y, f(ana))"}</Fo></>, <><Fo>{"P(x)"}</Fo> and <Fo>{"P(f(x))"}</Fo></>),
    verify: "A, C",
    solution: (
      <>
        <p>A: <M>x</M> becomes Ana, <M>y</M> becomes Ben. C: <M>y</M> must be <Fo>{"f(x)"}</Fo>, and then also <Fo>{"f(ana)"}</Fo>, so <M>x</M> is Ana.</p>
        <p><strong>B</strong>: <M>x</M> can&rsquo;t be Ana and Ben at once. <strong>D</strong>: <M>x</M> would have to be <Fo>{"f(x)"}</Fo>, so <Fo>{"f(f(x))"}</Fo>, and so on without end.</p>
        <p><strong>Check:</strong> in C, both sides become <Fo>{"P(f(ana), f(ana))"}</Fo>.</p>
      </>
    ),
  },
  {
    id: "qn-b1", band: 2,
    statement: <>A world has three people, and <Fo>{"L(x, y)"}</Fo> can be chosen in <M>{r`2^9 = 512`}</M> ways. For how many of them is <Fo>{"all x some y L(x, y)"}</Fo> true? And for how many is <Fo>{"some y all x L(x, y)"}</Fo> true?</>,
    answer: r`343,\ \ 169`, verify: "343, 169",
    solution: (
      <>
        <p>The first: each of the three rows needs a mark. A row can be filled in 8 ways, 7 of them with a mark: <M>{r`7^3 = 343`}</M>.</p>
        <p>The second: some column is full. The opposite is easier: each column has a gap, again <M>{r`7^3 = 343`}</M>. So <M>{r`512 - 343 = 169`}</M>.</p>
        <p><strong>Check:</strong> 169 is less than 343, as it must be: a full column puts a mark into every row.</p>
      </>
    ),
  },
  {
    id: "qn-b2", band: 2, many: true,
    statement: <>In which of these does the second formula follow from the first, whatever <M>P</M> and <M>Q</M> mean?</>,
    options: opts(<>from <Fo>{"all x (P(x) -> Q(x))"}</Fo> to <Fo>{"all x P(x) -> all x Q(x)"}</Fo></>, <>from <Fo>{"all x P(x) -> all x Q(x)"}</Fo> to <Fo>{"all x (P(x) -> Q(x))"}</Fo></>, <>from <Fo>{"all x (P(x) -> Q(x))"}</Fo> to <Fo>{"some x P(x) -> some x Q(x)"}</Fo></>, <>from <Fo>{"some x P(x) -> some x Q(x)"}</Fo> to <Fo>{"all x (P(x) -> Q(x))"}</Fo></>),
    verify: "A, C",
    solution: (
      <>
        <p>If each thing with <M>P</M> also has <M>Q</M>, then: if all have <M>P</M>, all have <M>Q</M> (A). And if one has <M>P</M>, that same one has <M>Q</M> (C).</p>
        <p><strong>B</strong>: two people, and only the first has <M>P</M>. Not all have <M>P</M>, so the arrow on the left is true at no cost. If nobody has <M>Q</M>, the right side is false. <strong>D</strong>: one of them has <M>P</M>, and the other one has <M>Q</M>.</p>
        <p><strong>Check:</strong> the first formula in A and C ties <M>P</M> to <M>Q</M> thing by thing. Once each has its own quantifier, that tie is lost, and nothing brings it back.</p>
      </>
    ),
  },
  {
    id: "qn-b3", band: 2,
    statement: <>The things are the whole numbers 0, 1, 2, 3 and so on, and <Fo>{"Less(x, y)"}</Fo> means <M>{r`x < y`}</M>. True (1) or false (0)? <Fo>{"all x some y Less(x, y)"}</Fo>, <Fo>{"some y all x Less(x, y)"}</Fo>, <Fo>{"some x all y ~Less(y, x)"}</Fo>, <Fo>{"all x some y Less(y, x)"}</Fo>.</>,
    answer: r`1,\ 0,\ 1,\ 0`, verify: "1, 0, 1, 0",
    solution: (
      <>
        <p>For every number there&rsquo;s a larger one, <M>{r`x + 1`}</M>: true. Is there one that&rsquo;s larger than all? No, and it would have to be larger than itself. Is there one with nothing below it? Yes, 0. So the last one is false: 0 has nothing below it.</p>
        <p><strong>Check:</strong> the third and the fourth are each other&rsquo;s negation. And if the negative numbers were there too, both would change.</p>
      </>
    ),
  },
  {
    id: "qn-b4", band: 2, many: true,
    statement: <><M>C</M> is a sentence without <M>x</M>, such as &ldquo;it&rsquo;s raining&rdquo;. Which pairs always have the same truth value?</>,
    options: opts(<><Fo>{"all x (C | P(x))"}</Fo> and <Fo>{"C | all x P(x)"}</Fo></>, <><Fo>{"all x (P(x) -> C)"}</Fo> and <Fo>{"all x P(x) -> C"}</Fo></>, <><Fo>{"all x (P(x) -> C)"}</Fo> and <Fo>{"some x P(x) -> C"}</Fo></>, <><Fo>{"some x (C & P(x))"}</Fo> and <Fo>{"C & some x P(x)"}</Fo></>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: if <M>C</M> is true, both are. If it&rsquo;s false, it drops out on both sides. D works the same way. C: &ldquo;for each one, if they cheat, the test is void&rdquo; is the same as &ldquo;if anybody cheats, the test is void&rdquo;.</p>
        <p><strong>B</strong>: &ldquo;if <em>all</em> cheat, the test is void&rdquo; is much weaker. With one cheater among many and a valid test, the first is false, and the second true.</p>
        <p><strong>Check:</strong> the left side of an arrow hides a &ldquo;not&rdquo;. So a quantifier that comes out from there turns round.</p>
      </>
    ),
  },
  {
    id: "qn-b5", band: 2,
    statement: <>The things are 1, 2 and 3. All of them have <M>P</M>, and only 2 has <M>Q</M>. For how many of the three values of the free variable <M>x</M> is <Fo>{"all x P(x) & Q(x)"}</Fo> true? And is <Fo>{"all x (P(x) & Q(x))"}</Fo> true (1) or false (0)?</>,
    answer: r`1,\ \ 0`, verify: "1, 0",
    solution: (
      <>
        <p>Without the bracket, the quantifier only reaches <Fo>{"P(x)"}</Fo>. The <M>x</M> in <Fo>{"Q(x)"}</Fo> is another one, and it&rsquo;s free. The first part is true, so everything depends on <Fo>{"Q(x)"}</Fo>: true for 2 only.</p>
        <p>With the bracket, there&rsquo;s nothing free. 1 doesn&rsquo;t have <M>Q</M>, so it&rsquo;s false.</p>
        <p><strong>Check:</strong> rename to see it: <Fo>{"all y P(y) & Q(x)"}</Fo> is the first formula, in clearer clothes.</p>
      </>
    ),
  },
  {
    id: "qn-b6", band: 2, many: true,
    statement: <>You unify <Fo>{"Knows(x, father(x))"}</Fo> with <Fo>{"Knows(ana, y)"}</Fo>, where <M>x</M> and <M>y</M> are variables. What must hold?</>,
    options: opts(<Fo>{"x = ana"}</Fo>, <Fo>{"y = father(ana)"}</Fo>, <Fo>{"y = ana"}</Fo>, <Fo>{"x = father(y)"}</Fo>),
    verify: "A, B",
    solution: (
      <>
        <p>First places: <M>x</M> is Ana. Second places: <M>y</M> is <Fo>{"father(x)"}</Fo>, and with what we already know, <Fo>{"father(ana)"}</Fo>. Both sides become <Fo>{"Knows(ana, father(ana))"}</Fo>.</p>
        <p><strong>C</strong> would make Ana her own father. <strong>D</strong> would make Ana the father of <M>y</M>, and it&rsquo;s the other way round.</p>
        <p><strong>Check:</strong> always put what you&rsquo;ve found into the rest before you go on. Otherwise you&rsquo;d end with <M>y</M> as the father of an unknown <M>x</M>.</p>
      </>
    ),
  },
  {
    id: "qn-b7", band: 2, many: true,
    statement: <>&ldquo;There&rsquo;s a key that opens every door.&rdquo; Which formulas say that? (There&rsquo;s at least one door and one key.)</>,
    options: opts(<Fo>{"some x (Key(x) & all y (Door(y) -> Opens(x, y)))"}</Fo>, <Fo>{"all y (Door(y) -> some x (Key(x) & Opens(x, y)))"}</Fo>, <Fo>{"some x all y (Key(x) & (Door(y) -> Opens(x, y)))"}</Fo>, <Fo>{"some x all y ((Key(x) & Door(y)) -> Opens(x, y))"}</Fo>),
    verify: "A, C",
    solution: (
      <>
        <p>A: one key, and it opens them all. C is the same, with &ldquo;all <M>y</M>&rdquo; pulled forward over a part in which there&rsquo;s no <M>y</M>.</p>
        <p><strong>B</strong> says that every door can be opened by some key, perhaps a different one each time. <strong>D</strong> is true as soon as something isn&rsquo;t a key, for instance a door.</p>
        <p><strong>Check:</strong> two doors, two keys, and each key fits one door: B and D are true, A and C false.</p>
      </>
    ),
  },
  {
    id: "qn-b8", band: 2,
    statement: <>Four people, and a grid of who likes whom. How many marks do you need at least, so that everybody likes somebody and everybody is liked by somebody? And how many at least, so that somebody likes everybody and somebody is liked by everybody?</>,
    answer: r`4,\ \ 7`, verify: "4, 7",
    solution: (
      <>
        <p>A mark in every row and in every column: four are enough, for instance along the diagonal. Fewer can&rsquo;t reach four rows.</p>
        <p>A full row and a full column: <M>{r`4 + 4 - 1 = 7`}</M>, because they share one field.</p>
        <p><strong>Check:</strong> the second state implies the first. A full column touches every row, and a full row touches every column.</p>
      </>
    ),
  },
  {
    id: "qn-c1", band: 3,
    statement: <>In a grid with three rows (<M>x</M>) and three columns (<M>y</M>), <Fo>{"all x some y L(x, y)"}</Fo> is true and <Fo>{"some y all x L(x, y)"}</Fo> is false. How many marks can the grid have at least, and how many at most?</>,
    hints: [<span key="1">Say both conditions in terms of rows and columns.</span>, <span key="2">Every row has a mark, and every column has a gap. For the most marks, how few gaps can you do with?</span>],
    answer: r`3,\ \ 6`, verify: "3, 6",
    technique: "marks in rows, gaps in columns",
    solution: (
      <>
        <p>Three rows need at least 3 marks, and with the diagonal, no column is full. At the other end, every column needs a gap, so at least 3 gaps and at most 6 marks. If the gaps lie on the diagonal, every row still has marks.</p>
        <p><strong>Check:</strong> the two answers mirror each other. Exchange marks and gaps and turn the grid on its side, and the two conditions change places.</p>
      </>
    ),
  },
  {
    id: "qn-c2", band: 3,
    statement: <>Five people sit in a bar, and each of them drinks or doesn&rsquo;t: 32 worlds. In how many is <Fo>{"some x (D(x) -> all y D(y))"}</Fo> true? And in how many is <Fo>{"some x D(x) -> all y D(y)"}</Fo> true?</>,
    hints: [<span key="1">Look at the brackets. How far does each &ldquo;some&rdquo; reach?</span>, <span key="2">In the first one, you may choose <M>x</M> cleverly. Whom do you choose if somebody doesn&rsquo;t drink?</span>],
    answer: r`32,\ \ 2`, verify: "32, 2",
    technique: "choose the witness that makes the arrow idle",
    solution: (
      <>
        <p>The first is always true. If everybody drinks, take anyone. If somebody doesn&rsquo;t, take that one: the left side of the arrow is false.</p>
        <p>The second says: if anybody drinks, everybody does. That&rsquo;s true if nobody drinks and if all do: 2 worlds.</p>
        <p><strong>Check:</strong> the first sounds like magic: &ldquo;there&rsquo;s someone such that, if they drink, everybody drinks&rdquo;. But the person isn&rsquo;t the reason. It&rsquo;s only a witness, chosen after a look around the bar.</p>
      </>
    ),
  },
  {
    id: "qn-c3", band: 3, many: true,
    statement: <>All you know is <Fo>{"some y all x L(x, y)"}</Fo>: somebody is liked by everybody. What follows?</>,
    hints: [<span key="1">Give this somebody a name, <M>c</M>. What do you know about <M>c</M>?</span>, <span key="2">&ldquo;Everybody&rdquo; includes <M>c</M>.</span>],
    options: opts(<Fo>{"all x some y L(x, y)"}</Fo>, <Fo>{"some x L(x, x)"}</Fo>, <Fo>{"all x L(x, x)"}</Fo>, <Fo>{"some x some y L(x, y)"}</Fo>),
    verify: "A, B, D",
    technique: "all means also the one you just named",
    solution: (
      <>
        <p>Everybody likes <M>c</M>. A: so everybody has someone they like, always the same one. B: put in <M>c</M> for <M>x</M>, and <M>c</M> likes <M>c</M>. D follows from either.</p>
        <p><strong>C</strong>: the others don&rsquo;t have to like themselves. Only the column of <M>c</M> is full.</p>
        <p><strong>Check:</strong> in a grid, a full column crosses the diagonal in one place. That&rsquo;s B.</p>
      </>
    ),
  },
  {
    id: "qn-c4", band: 3,
    statement: <>
      The table shows who can teach which course. <Fo>{"all x some y T(x, y)"}</Fo> is true: for each course <M>x</M> there&rsquo;s a teacher <M>y</M>. A Skolem function <M>f</M> chooses one, so that <Fo>{"all x T(x, f(x))"}</Fo>. How many different functions could <M>f</M> be? And how many constants <M>c</M> make <Fo>{"all x T(x, c)"}</Fo> true?
      <RowTable cols="x y" rows="maths ana | maths ben | logic ana | logic ben | logic cem | art ben" accent={ORCHID} />
    </>,
    hints: [<span key="1">The function may choose for each course separately.</span>, <span key="2">The constant has to be the same teacher for all courses.</span>],
    answer: r`6,\ \ 1`, verify: "6, 1",
    technique: "a function chooses row by row, a constant once",
    solution: (
      <>
        <p>Maths has 2 teachers, logic 3 and art 1: <M>{r`2 \cdot 3 \cdot 1 = 6`}</M> functions. Only Ben can teach all three: 1 constant.</p>
        <p><strong>Check:</strong> every constant is also a function, one that always gives the same answer. So the 1 is among the 6. That&rsquo;s once more why &ldquo;some, all&rdquo; implies &ldquo;all, some&rdquo;.</p>
      </>
    ),
  },
];
