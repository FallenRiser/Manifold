import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>Picture a grid: a row for each <M>{r`x`}</M> (who trusts) and a column for each <M>{r`y`}</M> (who’s trusted), with a mark for each pair in the table. Then each sentence asks for a pattern of marks.</>}
        steps={[
          { do: <>Draw the grid: a mark in row x and column y means that x trusts y.</>, why: <><RowTable cols="x ana ben cem" rows="ana . x . | ben . . x | cem . x x" /></> },
          { do: <><Fo>{"all x some y"}</Fo>: a mark in every <strong>row</strong>. Yes.</>, math: r`1` },
          { do: <><Fo>{"some y all x"}</Fo>: a <strong>full column</strong>. Ben’s column lacks Ben himself, Cem’s lacks Ana.</>, math: r`0` },
          { do: <><Fo>{"all y some x"}</Fo>: a mark in every <strong>column</strong>. Ana’s column is empty.</>, math: r`0` },
          { do: <><Fo>{"some x T(x, x)"}</Fo>: a mark on the diagonal. Cem trusts himself.</>, math: r`1` },
        ]}
        check={<>A full column gives a mark in every row, so the second implies the first. Here the first is true and the second isn’t, so the reverse doesn’t hold.</>}
      />
    ),
  },
  {
    id: "qn-a2", band: 1, many: true,
    statement: <>Which formulas say the opposite of <Fo>{"all x some y Likes(x, y)"}</Fo>, so that exactly one of the two is true in every world?</>,
    options: opts(<Fo>{"some x all y ~Likes(x, y)"}</Fo>, <Fo>{"some x ~some y Likes(x, y)"}</Fo>, <Fo>{"all x some y ~Likes(x, y)"}</Fo>, <Fo>{"~some x all y Likes(x, y)"}</Fo>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>To negate, let the “not” walk from left to right. Each quantifier it passes turns round: “all” becomes “some”, “some” becomes “all”. In words: “somebody likes nobody”.</>}
        choices={[
          <>There’s an <M>{r`x`}</M> who doesn’t like any <M>{r`y`}</M>. The “not” has walked all the way.</>,
          <>There’s an <M>{r`x`}</M> for whom there’s no <M>{r`y`}</M>. The “not” is halfway.</>,
          <>Everybody has someone they <strong>don’t</strong> like. That can be true together with the original.</>,
          <>Nobody likes everybody. That can be true together with it as well.</>,
        ]}
        right="A, B"
        check={<>Test C and D with two people who like only themselves: the original is true, and so are C and D. So they aren’t opposites of it.</>}
      />
    ),
  },
  {
    id: "qn-a3", band: 1, many: true,
    statement: <>Which pairs of formulas always have the same truth value, whatever <M>L</M> and <M>P</M> mean?</>,
    options: opts(<><Fo>{"all x all y L(x, y)"}</Fo> and <Fo>{"all y all x L(x, y)"}</Fo></>, <><Fo>{"all x some y L(x, y)"}</Fo> and <Fo>{"some y all x L(x, y)"}</Fo></>, <><Fo>{"some x some y L(x, y)"}</Fo> and <Fo>{"some y some x L(x, y)"}</Fo></>, <><Fo>{"all x P(x)"}</Fo> and <Fo>{"all y P(y)"}</Fo></>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Two quantifiers of the <strong>same</strong> kind may change places. Two of <strong>different</strong> kinds may not. And the name of a bound variable doesn’t matter.</>}
        choices={[
          <>Two times “all”: the whole grid is full, however you read it.</>,
          <>“All, some” and “some, all” are different. Let everybody like only themselves, with two people: the first is true, the second false.</>,
          <>Both sentences say that there’s at least one mark somewhere in the grid. In which order you look for row and column doesn’t matter.</>,
          <><M>{r`x`}</M> and <M>{r`y`}</M> are only names for “whoever we’re talking about”. Whether you say “each x” or “each y”, the claim is the same.</>,
        ]}
        right="A, C, D"
        check={<>For B, one direction does hold: from “some y for all x” follows “for all x some y”. But “same truth value” needs both directions.</>}
      />
    ),
  },
  {
    id: "qn-a4", band: 1,
    statement: <>You remove the &ldquo;some&rdquo; from <Fo>{"all x all y some z S(x, y, z)"}</Fo> with a Skolem function. On how many variables does it depend? And in <Fo>{"some x all y T(x, y)"}</Fo>?</>,
    answer: r`2,\ \ 0`, verify: "2, 0",
    solution: (
      <Solve
        idea={<>A <strong>Skolem function</strong> replaces a “some”: in place of “there’s a z”, you write a name for it. If “alls” stand to its <strong>left</strong>, the choice may depend on them, so the name needs these variables.</>}
        steps={[
          { do: <><Fo>{"all x all y some z"}</Fo>: <M>{r`z`}</M> may be different for each <M>{r`x`}</M> and <M>{r`y`}</M>. So it becomes <Fo>{"f(x, y)"}</Fo>.</>, math: r`2` },
          { do: <><Fo>{"some x all y"}</Fo>: nothing stands before the “some”. One thing must do for everybody. It gets a plain name, a constant.</>, math: r`0` },
        ]}
        check={<>Test with meaning: “for all x and y there’s a z that’s their sum”. The sum depends on both. “There’s an x that’s smaller than all y”: one fixed x. Count only the “alls” to the left of the “some”.</>}
      />
    ),
  },
  {
    id: "qn-a5", band: 1, many: true,
    statement: <><M>x</M> and <M>y</M> are variables, <Fo>{"ana"}</Fo> and <Fo>{"ben"}</Fo> constants, <M>f</M> a function. In which pairs can you make the two sides equal by putting something in for the variables?</>,
    options: opts(<><Fo>{"P(x, ben)"}</Fo> and <Fo>{"P(ana, y)"}</Fo></>, <><Fo>{"P(x, x)"}</Fo> and <Fo>{"P(ana, ben)"}</Fo></>, <><Fo>{"P(f(x), y)"}</Fo> and <Fo>{"P(y, f(ana))"}</Fo></>, <><Fo>{"P(x)"}</Fo> and <Fo>{"P(f(x))"}</Fo></>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<><strong>Unify</strong> means: put something in for the variables so that both sides become equal. Go place by place, and put in what you’ve found before you go on. Two constants can never become equal.</>}
        choices={[
          <>The first places are <M>{r`x`}</M> and Ana, so put Ana for <M>{r`x`}</M>. The second places are Ben and <M>{r`y`}</M>, so put Ben for <M>{r`y`}</M>. Then both are <Fo>{"P(ana, ben)"}</Fo>.</>,
          <>The same <M>{r`x`}</M> stands in both places. It would have to be Ana in the first and Ben in the second, and one variable can only be one person.</>,
          <>First place: <M>{r`y`}</M> is <Fo>{"f(x)"}</Fo>. Second place: <Fo>{"f(x)"}</Fo> must be <Fo>{"f(ana)"}</Fo>, so <M>{r`x`}</M> is Ana.</>,
          <><M>{r`x`}</M> would have to be <Fo>{"f(x)"}</Fo>, so <Fo>{"f(f(x))"}</Fo>, and so on without end.</>,
        ]}
        right="A, C"
        check={<>Put the answer of C in: both sides become <Fo>{"P(f(ana), f(ana))"}</Fo>. The rule that forbids D is called the occurs check: a variable must not appear inside what you put in for it.</>}
      />
    ),
  },
  {
    id: "qn-b1", band: 2,
    statement: <>A world has three people, and <Fo>{"L(x, y)"}</Fo> can be chosen in <M>{r`2^9 = 512`}</M> ways. For how many of them is <Fo>{"all x some y L(x, y)"}</Fo> true? And for how many is <Fo>{"some y all x L(x, y)"}</Fo> true?</>,
    answer: r`343,\ \ 169`, verify: "343, 169",
    solution: (
      <Solve
        idea={<>Think of a 3 by 3 grid of marks. The first sentence needs a mark in every <strong>row</strong>. The rows are independent, so multiply. The second needs a <strong>full column</strong>, and the opposite is easier: every column has a gap.</>}
        steps={[
          { do: <>A row can be filled in <M>{r`2^3 = 8`}</M> ways, and only the empty one is bad.</>, math: r`7^3 = 343` },
          { do: <>A column has a gap in 7 of 8 ways. Every column has one:</>, math: r`7^3 = 343` },
          { do: <>The opposite of “every column has a gap” is that some column is full.</>, math: r`512 - 343 = 169` },
        ]}
        check={<>169 is less than 343, as it must be: a full column puts a mark into every row, so the second sentence implies the first.</>}
      />
    ),
  },
  {
    id: "qn-b2", band: 2, many: true,
    statement: <>In which of these does the second formula follow from the first, whatever <M>P</M> and <M>Q</M> mean?</>,
    options: opts(<>from <Fo>{"all x (P(x) -> Q(x))"}</Fo> to <Fo>{"all x P(x) -> all x Q(x)"}</Fo></>, <>from <Fo>{"all x P(x) -> all x Q(x)"}</Fo> to <Fo>{"all x (P(x) -> Q(x))"}</Fo></>, <>from <Fo>{"all x (P(x) -> Q(x))"}</Fo> to <Fo>{"some x P(x) -> some x Q(x)"}</Fo></>, <>from <Fo>{"some x P(x) -> some x Q(x)"}</Fo> to <Fo>{"all x (P(x) -> Q(x))"}</Fo></>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<><Fo>{"all x (P(x) -> Q(x))"}</Fo> ties <M>{r`P`}</M> to <M>{r`Q`}</M> <strong>thing by thing</strong>. The others only compare whole statements: “if all have P, all have Q”. The first is much stronger. For the ones that fail, two people are enough.</>}
        choices={[
          <>Suppose everybody has <M>{r`P`}</M>. The rule gives each of them <M>{r`Q`}</M>. So everybody has <M>{r`Q`}</M>, and the arrow holds.</>,
          <>Let only the first have <M>{r`P`}</M>, and nobody <M>{r`Q`}</M>. “All have P” is false, so the arrow is true at no cost. But the first person breaks the right side.</>,
          <>Suppose somebody has <M>{r`P`}</M>. The rule gives this same person <M>{r`Q`}</M>. So somebody has <M>{r`Q`}</M>, and the arrow holds.</>,
          <>One of them has <M>{r`P`}</M>, the other one has <M>{r`Q`}</M>. “Some, then some” is true. But the first person breaks the right side.</>,
        ]}
        right="A, C"
        check={<>Once each has its own quantifier, the tie is lost, and nothing brings it back. Think of “if all pay, all get in” against “whoever pays gets in”.</>}
      />
    ),
  },
  {
    id: "qn-b3", band: 2,
    statement: <>The things are the whole numbers 0, 1, 2, 3 and so on, and <Fo>{"Less(x, y)"}</Fo> means <M>{r`x < y`}</M>. True (1) or false (0)? <Fo>{"all x some y Less(x, y)"}</Fo>, <Fo>{"some y all x Less(x, y)"}</Fo>, <Fo>{"some x all y ~Less(y, x)"}</Fo>, <Fo>{"all x some y Less(y, x)"}</Fo>.</>,
    answer: r`1,\ 0,\ 1,\ 0`, verify: "1, 0, 1, 0",
    solution: (
      <Solve
        idea={<>Take each sentence as a game. For “all x some y”: somebody gives you an <M>{r`x`}</M>, and you must find a <M>{r`y`}</M>. For “some y all x”: you must fix <M>{r`y`}</M> first. The things here are 0, 1, 2, 3 and so on, <strong>without</strong> negative numbers.</>}
        steps={[
          { do: <>For each number there’s a larger one: take <M>{r`x + 1`}</M>.</>, math: r`1` },
          { do: <>One number larger than all? It would have to be larger than itself.</>, math: r`0` },
          { do: <>One number with nothing below it? Yes, 0.</>, math: r`1` },
          { do: <>For each number a smaller one? Not for 0.</>, math: r`0` },
        ]}
        check={<>The third and the fourth are each other’s negation, so exactly one of them must be true. If the negative numbers were there too, both would change.</>}
      />
    ),
  },
  {
    id: "qn-b4", band: 2, many: true,
    statement: <><M>C</M> is a sentence without <M>x</M>, such as &ldquo;it&rsquo;s raining&rdquo;. Which pairs always have the same truth value?</>,
    options: opts(<><Fo>{"all x (C | P(x))"}</Fo> and <Fo>{"C | all x P(x)"}</Fo></>, <><Fo>{"all x (P(x) -> C)"}</Fo> and <Fo>{"all x P(x) -> C"}</Fo></>, <><Fo>{"all x (P(x) -> C)"}</Fo> and <Fo>{"some x P(x) -> C"}</Fo></>, <><Fo>{"some x (C & P(x))"}</Fo> and <Fo>{"C & some x P(x)"}</Fo></>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<><M>{r`C`}</M> doesn’t contain <M>{r`x`}</M>, so it’s simply true or false. Try both cases. And be careful with the <strong>left side</strong> of an arrow: it hides a “not”, so a quantifier that comes out from there turns round.</>}
        choices={[
          <>If <M>{r`C`}</M> is true, both are. If it’s false, it drops out on both sides.</>,
          <>The first says that anybody with <M>{r`P`}</M> gives <M>{r`C`}</M>. The second says it only if <strong>all</strong> have <M>{r`P`}</M>. With one of many having <M>{r`P`}</M> and <M>{r`C`}</M> false, the first is false and the second true.</>,
          <>“For each one, if they cheat, the test is void” is the same as “if anybody cheats, the test is void”.</>,
          <>If <M>{r`C`}</M> is true, it drops out of the “and” on both sides, and the same is left. If <M>{r`C`}</M> is false, both sides are false. So they always agree.</>,
        ]}
        right="A, C, D"
        check={<>So the partner of B is C: <Fo>{"all x (P(x) -> C)"}</Fo> goes together with <Fo>{"some x P(x) -> C"}</Fo>. “All” outside, “some” inside.</>}
      />
    ),
  },
  {
    id: "qn-b5", band: 2,
    statement: <>The things are 1, 2 and 3. All of them have <M>P</M>, and only 2 has <M>Q</M>. For how many of the three values of the free variable <M>x</M> is <Fo>{"all x P(x) & Q(x)"}</Fo> true? And is <Fo>{"all x (P(x) & Q(x))"}</Fo> true (1) or false (0)?</>,
    answer: r`1,\ \ 0`, verify: "1, 0",
    solution: (
      <Solve
        idea={<>A quantifier only reaches as far as its <strong>bracket</strong>. In <Fo>{"all x P(x) & Q(x)"}</Fo> it reaches only <Fo>{"P(x)"}</Fo>. The <M>{r`x`}</M> in <Fo>{"Q(x)"}</Fo> is another one, and it’s <strong>free</strong>: you have to put something in.</>}
        steps={[
          { do: <><Fo>{"all x P(x)"}</Fo> is true. So everything depends on <Fo>{"Q(x)"}</Fo>, and that’s true for 2 only.</>, math: r`1 \text{ value}` },
          { do: <><Fo>{"all x (P(x) & Q(x))"}</Fo>: now both are inside. 1 doesn’t have <M>{r`Q`}</M>.</>, math: r`0` },
        ]}
        check={<>Rename to see it: <Fo>{"all y P(y) & Q(x)"}</Fo> is the first formula in clearer clothes. That’s a good habit whenever the same letter appears twice.</>}
      />
    ),
  },
  {
    id: "qn-b6", band: 2, many: true,
    statement: <>You unify <Fo>{"Knows(x, father(x))"}</Fo> with <Fo>{"Knows(ana, y)"}</Fo>, where <M>x</M> and <M>y</M> are variables. What must hold?</>,
    options: opts(<Fo>{"x = ana"}</Fo>, <Fo>{"y = father(ana)"}</Fo>, <Fo>{"y = ana"}</Fo>, <Fo>{"x = father(y)"}</Fo>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Unify place by place. What you find in the first place must be <strong>put in</strong> before you look at the second. <Fo>{"father(x)"}</Fo> is a thing that depends on <M>{r`x`}</M>.</>}
        steps={[
          { do: <>First places: <M>{r`x`}</M> and Ana. So <M>{r`x`}</M> is Ana.</> },
          { do: <>Second places: <Fo>{"father(x)"}</Fo> and <M>{r`y`}</M>. Put in Ana: <M>{r`y`}</M> is <Fo>{"father(ana)"}</Fo>.</> },
        ]}
        choices={[
          <>Compare the first places: <M>{r`x`}</M> on one side and Ana on the other. They become equal only if <M>{r`x`}</M> is Ana.</>,
          <>The second places are <Fo>{"father(x)"}</Fo> and <M>{r`y`}</M>. From the first places we know that <M>{r`x`}</M> is Ana. So <M>{r`y`}</M> must be <Fo>{"father(ana)"}</Fo>.</>,
          <>The second place holds the father of <M>{r`x`}</M>, so <M>{r`y`}</M> must be the father of Ana. With <M>{r`y`}</M> = Ana, she would be her own father.</>,
          <>That would make Ana the father of <M>{r`y`}</M>. But in the sentence <M>{r`y`}</M> is the father of Ana. It’s the wrong way round.</>,
        ]}
        right="A, B"
        check={<>Put both in: each side becomes <Fo>{"Knows(ana, father(ana))"}</Fo>. In words: Ana knows her father.</>}
      />
    ),
  },
  {
    id: "qn-b7", band: 2, many: true,
    statement: <>&ldquo;There&rsquo;s a key that opens every door.&rdquo; Which formulas say that? (There&rsquo;s at least one door and one key.)</>,
    options: opts(<Fo>{"some x (Key(x) & all y (Door(y) -> Opens(x, y)))"}</Fo>, <Fo>{"all y (Door(y) -> some x (Key(x) & Opens(x, y)))"}</Fo>, <Fo>{"some x all y (Key(x) & (Door(y) -> Opens(x, y)))"}</Fo>, <Fo>{"some x all y ((Key(x) & Door(y)) -> Opens(x, y))"}</Fo>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>“There’s a key that opens every door”: <strong>one</strong> key for all doors. So “some key” comes first, then “all doors”. Inside, “some” goes with “and”, “all” goes with the arrow.</>}
        choices={[
          <>Read it from left to right: there’s one <M>{r`x`}</M> that’s a key, and for every door, this same <M>{r`x`}</M> opens it. That’s one key for all doors.</>,
          <>For every door there’s some key, perhaps a different one each time.</>,
          <>The same as A. The “all y” has only been pulled over a part that doesn’t mention <M>{r`y`}</M>.</>,
          <>An arrow after “some x”: it’s true as soon as something isn’t a key, for instance a door.</>,
        ]}
        right="A, C"
        check={<>Test with two doors and two keys, each key fitting one door. There’s no key for both, so the sentence is false. A and C are false, B and D true.</>}
      />
    ),
  },
  {
    id: "qn-b8", band: 2,
    statement: <>Four people, and a grid of who likes whom. How many marks do you need at least, so that everybody likes somebody and everybody is liked by somebody? And how many at least, so that somebody likes everybody and somebody is liked by everybody?</>,
    answer: r`4,\ \ 7`, verify: "4, 7",
    solution: (
      <Solve
        idea={<>Picture a 4 by 4 grid. “Everybody likes somebody”: a mark in every row. “Everybody is liked by somebody”: a mark in every column. The second pair of sentences: a full row and a full column.</>}
        steps={[
          { do: <>Fewer than 4 marks can’t reach 4 rows. And 4 are enough: along the diagonal.</>, math: r`4` },
          { do: <>A full row and a full column share one field.</>, math: r`4 + 4 - 1 = 7` },
        ]}
        check={<>The second state contains the first: a full column touches every row, and a full row touches every column. So 7 must be at least 4.</>}
      />
    ),
  },
  {
    id: "qn-c1", band: 3,
    statement: <>In a grid with three rows (<M>x</M>) and three columns (<M>y</M>), <Fo>{"all x some y L(x, y)"}</Fo> is true and <Fo>{"some y all x L(x, y)"}</Fo> is false. How many marks can the grid have at least, and how many at most?</>,
    hints: [<span key="1">Say both conditions in terms of rows and columns.</span>, <span key="2">Every row has a mark, and every column has a gap. For the most marks, how few gaps can you do with?</span>],
    answer: r`3,\ \ 6`, verify: "3, 6",
    technique: "marks in rows, gaps in columns",
    solution: (
      <Solve
        idea={<>Translate both conditions into the grid: every row has a mark, and no column is full, so every column has a <strong>gap</strong>. Then ask for the fewest and the most marks, and check that they can be reached.</>}
        steps={[
          { do: <>Three rows need at least 3 marks. On the diagonal no column is full.</>, math: r`3` },
          { do: <>Three columns need at least 3 gaps, so at most <M>{r`9 - 3`}</M> marks. With the gaps on the diagonal every row still has two marks.</>, math: r`6` },
        ]}
        check={<>The two answers mirror each other. Exchange marks and gaps and turn the grid on its side, and the two conditions change places. So <M>{r`3 + 6 = 9`}</M> is no accident.</>}
      />
    ),
  },
  {
    id: "qn-c2", band: 3,
    statement: <>Five people sit in a bar, and each of them drinks or doesn&rsquo;t: 32 worlds. In how many is <Fo>{"some x (D(x) -> all y D(y))"}</Fo> true? And in how many is <Fo>{"some x D(x) -> all y D(y)"}</Fo> true?</>,
    hints: [<span key="1">Look at the brackets. How far does each &ldquo;some&rdquo; reach?</span>, <span key="2">In the first one, you may choose <M>x</M> cleverly. Whom do you choose if somebody doesn&rsquo;t drink?</span>],
    answer: r`32,\ \ 2`, verify: "32, 2",
    technique: "choose the witness that makes the arrow idle",
    solution: (
      <Solve
        idea={<>The bracket makes all the difference. In the first formula one person has to fit the whole arrow. In the second, “somebody drinks” stands alone on the left.</>}
        steps={[
          { do: <>First: does everybody drink? Then take anyone. Is there somebody who doesn’t? Take that one: the left side is false, so the arrow is true. So it’s true in every world.</>, math: r`32` },
          { do: <>Second: “if anybody drinks, everybody does”. True if nobody drinks, and if all do.</>, math: r`2` },
        ]}
        check={<>The first sounds like magic: “there’s someone such that, if they drink, everybody drinks”. But the person isn’t the <strong>reason</strong>. It’s only a witness, chosen after a look around the bar.</>}
      />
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
      <Solve
        idea={<>Call the popular person <M>{r`c`}</M>: everybody likes <M>{r`c`}</M>. In the grid, the column of <M>{r`c`}</M> is full. Nothing else is known. So test each sentence on that picture.</>}
        choices={[
          <>Everybody likes <M>{r`c`}</M>. So everybody has somebody they like, namely <M>{r`c`}</M>.</>,
          <>“Everybody likes <M>{r`c`}</M>” includes <M>{r`c`}</M>. So <M>{r`c`}</M> likes <M>{r`c`}</M>, and there’s somebody who likes themselves.</>,
          <>The others don’t have to like themselves. Only the column of <M>{r`c`}</M> is full.</>,
          <>It follows from A or from B, as long as there’s anybody at all.</>,
        ]}
        right="A, B, D"
        check={<>In the grid, a full column crosses the diagonal in exactly one place. That’s B. And it’s only one place, so C fails.</>}
      />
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
      <Solve
        idea={<>A Skolem function chooses for <strong>each</strong> course one teacher who can teach it. The choices are independent, so multiply. A constant has to be the same teacher for all courses.</>}
        steps={[
          { do: <>Teachers for each course: maths 2, logic 3, art 1.</>, math: r`2 \cdot 3 \cdot 1 = 6` },
          { do: <>Who can teach all three? Ana lacks art, Cem lacks two. Only Ben.</>, math: r`1` },
        ]}
        check={<>Every constant is also a function, one that always gives the same answer. So the 1 is among the 6. That’s once more why “some, all” implies “all, some”, and not the other way round.</>}
      />
    ),
  },
];
