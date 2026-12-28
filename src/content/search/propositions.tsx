import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
import { opts } from "@/components/opts";
import { Fo } from "@/components/logicDraw";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/propositional-logic. Recomputed in scripts/alg_cases/prop.py, from the formulas as written.
const r = String.raw;

export const PROPOSITION_PROBLEMS: Problem[] = [
  {
    id: "pl-a1", band: 1,
    statement: <><M>P</M> is true, <M>Q</M> is false and <M>R</M> is true. Are these true (write 1) or false (write 0)? First <Fo>{"(P -> Q) | R"}</Fo>, then <Fo>{"P -> (Q | ~R)"}</Fo>, then <Fo>{"~P <-> Q"}</Fo>.</>,
    answer: r`1,\ 0,\ 1`, verify: "1, 0, 1",
    solution: (
      <Solve
        idea={<>Work from the inside to the outside. An arrow is false in one case only: left side true, right side false. An “or” needs one true part. The double arrow is true if both sides are equal.</>}
        steps={[
          { do: <><Fo>{"(P -> Q) | R"}</Fo>: the arrow is 1 → 0, so false. But <M>{r`R`}</M> is true.</>, math: r`1` },
          { do: <><Fo>{"P -> (Q | ~R)"}</Fo>: in the bracket both parts are false. So 1 → 0.</>, math: r`0` },
          { do: <><Fo>{"~P <-> Q"}</Fo>: both sides are false, so they’re equal.</>, math: r`1` },
        ]}
        check={<>A quick way to test arrows: look at the left side first. Only if it’s true is there anything to check on the right.</>}
      />
    ),
  },
  {
    id: "pl-a2", band: 1, many: true,
    statement: <>&ldquo;The alarm rings only if a door is open.&rdquo; Let <M>R</M> be &ldquo;the alarm rings&rdquo;, and <M>D</M> &ldquo;a door is open&rdquo;. Which formulas say the same?</>,
    options: opts(<Fo>{"R -> D"}</Fo>, <Fo>{"D -> R"}</Fo>, <Fo>{"~D -> ~R"}</Fo>, <Fo>{"~R | D"}</Fo>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>“The alarm rings <strong>only if</strong> a door is open”: if it rings, a door must be open. The word after “only if” goes to the right of the arrow. Then look for other ways to write the same arrow.</>}
        choices={[
          <>“Only if” names something that’s <strong>needed</strong>. If the alarm rings, a door must be open. So the ringing stands on the left: <Fo>{"R -> D"}</Fo>.</>,
          <>Door open → rings. The sentence doesn’t say that. Perhaps the alarm is switched off.</>,
          <>If no door is open, the alarm doesn’t ring. That’s <Fo>{"R -> D"}</Fo> read backwards, the contrapositive, and it always says the same.</>,
          <>“It doesn’t ring, or a door is open.” The arrow written with “or”.</>,
        ]}
        right="A, C, D"
        check={<>Which single case breaks the sentence? It rings, and all doors are closed. A, C and D are false exactly there. B is false when a door is open and nothing rings.</>}
      />
    ),
  },
  {
    id: "pl-a3", band: 1, many: true,
    statement: <>Which of these are tautologies, so true in every row?</>,
    options: opts(<Fo>{"P | ~P"}</Fo>, <Fo>{"(P & Q) -> P"}</Fo>, <Fo>{"P -> (P & Q)"}</Fo>, <Fo>{"(P -> Q) | (Q -> P)"}</Fo>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A <strong>tautology</strong> is true in every row. To show that a formula isn’t one, find a single row in which it’s false. To show that it is, try to make it false and see it fail.</>}
        choices={[
          <><M>{r`P`}</M> is either true or false. In the first case the left part is true, in the second the right part. So the whole is true in every row.</>,
          <>To be false, <Fo>{"P & Q"}</Fo> would have to be true and <M>{r`P`}</M> false. Impossible.</>,
          <><M>{r`P`}</M> true and <M>{r`Q`}</M> false: the left side is true, the right side false.</>,
          <>For the first arrow to be false, <M>{r`P`}</M> must be true. But then the second arrow, which points at <M>{r`P`}</M>, is true.</>,
        ]}
        right="A, B, D"
        check={<>D sounds odd in words: “if it rains, it’s Monday, or if it’s Monday, it rains”. The arrow of logic speaks about one case at a time, not about a connection between the two.</>}
      />
    ),
  },
  {
    id: "pl-a4", band: 1,
    statement: <>In how many of the 8 rows for <M>P</M>, <M>Q</M> and <M>R</M> is <Fo>{"P | Q | R"}</Fo> true? And <Fo>{"(P & Q) | R"}</Fo>?</>,
    answer: r`7,\ \ 5`, verify: "7, 5",
    solution: (
      <Solve
        idea={<>Count the rows cleverly instead of writing all eight. An “or” is false only if all parts are false. For the second formula, split by <M>{r`R`}</M>, because <M>{r`R`}</M> alone can decide.</>}
        steps={[
          { do: <><Fo>{"P | Q | R"}</Fo> is false only if all three are.</>, math: r`8 - 1 = 7` },
          { do: <><Fo>{"(P & Q) | R"}</Fo>: with <M>{r`R`}</M> true all 4 rows. With <M>{r`R`}</M> false, <M>{r`P`}</M> and <M>{r`Q`}</M> must both be true: 1 row.</>, math: r`4 + 1 = 5` },
        ]}
        check={<>By the rule for overlapping sets: <Fo>{"P & Q"}</Fo> holds in 2 rows, <M>{r`R`}</M> in 4, both in 1. So <M>{r`2 + 4 - 1 = 5`}</M>.</>}
      />
    ),
  },
  {
    id: "pl-a5", band: 1, many: true,
    statement: <>&ldquo;If you press the button, the light goes on.&rdquo; You want to say that this is <em>false</em>. Which formulas say exactly that, with <M>P</M> for pressing and <M>L</M> for the light?</>,
    options: opts(<Fo>{"P & ~L"}</Fo>, <Fo>{"~P -> ~L"}</Fo>, <Fo>{"P -> ~L"}</Fo>, <Fo>{"~(~P | L)"}</Fo>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>A promise “if P, then L” is broken in one single case: P happened, and L didn’t. So the negation of an arrow is an <strong>“and”</strong>, never another arrow.</>}
        choices={[
          <>The button was pressed, and there’s no light. That’s exactly the one case in which the promise is broken.</>,
          <>That’s another promise, about the case that the button isn’t pressed. It doesn’t deny the first one. Both can be true together.</>,
          <>It’s true if nobody presses. But then the first sentence isn’t false at all.</>,
          <>The arrow is <Fo>{"~P | L"}</Fo>, and D puts “not” in front of it. The same as A.</>,
        ]}
        right="A, D"
        check={<>Count rows: an arrow is true in 3 of 4 rows, so its negation is true in exactly 1. B and C are arrows again, true in 3 rows. So they can’t be it.</>}
      />
    ),
  },
  {
    id: "pl-b1", band: 2, many: true,
    statement: <>&ldquo;You&rsquo;ll miss the train unless you run.&rdquo; Let <M>M</M> be &ldquo;you miss the train&rdquo; and <M>R</M> &ldquo;you run&rdquo;. Which formulas say what the sentence promises, and nothing more?</>,
    options: opts(<Fo>{"M | R"}</Fo>, <Fo>{"~R -> M"}</Fo>, <Fo>{"R -> ~M"}</Fo>, <Fo>{"~M -> R"}</Fo>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>“<strong>Unless</strong>” means “if not”. So: “if you don’t run, you’ll miss the train”. That’s an arrow, and it can be written in several ways. The sentence doesn’t promise that running helps.</>}
        choices={[
          <>“You miss it or you run.” The arrow <Fo>{"~R -> M"}</Fo> written with “or” is <Fo>{"R | M"}</Fo>, and that’s the same.</>,
          <>“If you don’t run, you’ll miss it.” That’s what “unless” says, word for word.</>,
          <>Run → don’t miss it. Nobody promised that. You may run and still be too late.</>,
          <>“If you didn’t miss it, you ran.” That’s B read backwards, the contrapositive, so it says the same.</>,
        ]}
        right="A, B, D"
        check={<>The only case that’s ruled out: you don’t run, and still catch the train. A, B and D are false exactly there. C rules out running and missing, a different case.</>}
      />
    ),
  },
  {
    id: "pl-b2", band: 2,
    statement: <>There are 16 rows for <M>P</M>, <M>Q</M>, <M>R</M> and <M>S</M>. In how many of them is <Fo>{"(P | Q) & (R -> S)"}</Fo> true? And <Fo>{"(P | Q) -> (R & S)"}</Fo>?</>,
    answer: r`9,\ \ 7`, verify: "9, 7",
    solution: (
      <Solve
        idea={<>If two parts share no letter, count each for itself and <strong>multiply</strong>. For an arrow, count when it’s <strong>false</strong>: left side true and right side false.</>}
        steps={[
          { do: <><Fo>{"P | Q"}</Fo> is true in 3 of 4 cases. <Fo>{"R -> S"}</Fo> is true in 3 of 4.</>, math: r`3 \cdot 3 = 9` },
          { do: <>The arrow is false if <Fo>{"P | Q"}</Fo> is true (3) and <Fo>{"R & S"}</Fo> is false (3).</>, math: r`16 - 3 \cdot 3 = 7` },
        ]}
        check={<>Count the second directly: left side false, 1 way with all 4 on the right. Left side true and right side true: <M>{r`3 \cdot 1`}</M>. Together <M>{r`4 + 3 = 7`}</M>.</>}
      />
    ),
  },
  {
    id: "pl-b3", band: 2, many: true,
    statement: <>Which formulas say the same as <Fo>{"P -> (Q -> R)"}</Fo>?</>,
    options: opts(<Fo>{"(P & Q) -> R"}</Fo>, <Fo>{"(P -> Q) -> R"}</Fo>, <Fo>{"Q -> (P -> R)"}</Fo>, <Fo>{"~P | ~Q | R"}</Fo>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Replace each arrow <Fo>{"X -> Y"}</Fo> by <Fo>{"~X | Y"}</Fo>. Then the brackets disappear, and you can compare. The original becomes <Fo>{"~P | ~Q | R"}</Fo>.</>}
        choices={[
          <>“Not both, or R” is the same, since “not both” is <Fo>{"~P | ~Q"}</Fo>.</>,
          <>Let all three be false. The original is true, because <M>{r`P`}</M> is false. In B the bracket is true and <M>{r`R`}</M> is false. So B is false.</>,
          <>Turn the arrows into “or”: <Fo>{"~Q | ~P | R"}</Fo>. These are the same three parts as in the original, only in another order.</>,
          <>Turn each arrow into “or”: <Fo>{"Q -> R"}</Fo> is <Fo>{"~Q | R"}</Fo>, and with <M>{r`P`}</M> in front you get <Fo>{"~P | ~Q | R"}</Fo>. Letter for letter the same.</>,
        ]}
        right="A, C, D"
        check={<>In words: two conditions one after the other are the same as both together. “If it’s Monday, then if it rains, I stay in” means “if it’s Monday and it rains, I stay in”. Brackets on the left are something else.</>}
      />
    ),
  },
  {
    id: "pl-b4", band: 2,
    statement: <>Two formulas count as the same if they have the same truth table. How many different formulas in <M>P</M>, <M>Q</M> and <M>R</M> are there? And how many of them are true in exactly two rows?</>,
    answer: r`256,\ \ 28`, verify: "256, 28",
    solution: (
      <Solve
        idea={<>A formula is known by its <strong>column</strong> in the truth table. Three letters make 8 rows, and in each row there can be a 0 or a 1. So count columns.</>}
        steps={[
          { do: <>A formula in three letters has 8 rows, and each can be true or false.</>, math: r`2^8 = 256` },
          { do: <>Columns with exactly two ones: choose the two rows.</>, math: r`\binom82 = \frac{8 \cdot 7}{2} = 28` },
        ]}
        check={<>With one letter there are 2 rows and <M>{r`2^2 = 4`}</M> columns: <M>{r`P`}</M>, <Fo>{"~P"}</Fo>, always true, always false. You can check that there are no others.</>}
      />
    ),
  },
  {
    id: "pl-b5", band: 2,
    statement: <>Among 100 people, 30 have <M>P</M> and 45 have <M>Q</M>. For everybody, <M>P</M> is sufficient for <M>Q</M>. How many have both, how many only <M>Q</M>, and how many neither?</>,
    answer: r`30,\ \ 15,\ \ 55`, verify: "30, 15, 55",
    solution: (
      <Solve
        idea={<>“<M>{r`P`}</M> is <strong>sufficient</strong> for <M>{r`Q`}</M>” means: whoever has <M>{r`P`}</M> also has <M>{r`Q`}</M>. As sets, <M>{r`P`}</M> lies inside <M>{r`Q`}</M>. So nobody has <M>{r`P`}</M> alone. Fill in the four groups.</>}
        steps={[
          { do: <>P is enough for Q. So everybody with <M>{r`P`}</M> has <M>{r`Q`}</M> as well. Both have</>, math: r`30` },
          { do: <>Take these away from all with <M>{r`Q`}</M>. Only <M>{r`Q`}</M> is left.</>, math: r`45 - 30 = 15` },
          { do: <>Whoever hasn’t got <M>{r`Q`}</M> can’t have <M>{r`P`}</M> either. So neither have</>, math: r`100 - 45 = 55` },
        ]}
        check={<><M>{r`30 + 15 + 55 = 100`}</M>, and the fourth group, <M>{r`P`}</M> without <M>{r`Q`}</M>, is empty. If <M>{r`P`}</M> were <strong>necessary</strong> for <M>{r`Q`}</M>, it would be the other way round: nobody with <M>{r`Q`}</M> alone. That can’t be here, since more people have <M>{r`Q`}</M> than <M>{r`P`}</M>.</>}
      />
    ),
  },
  {
    id: "pl-b6", band: 2, many: true,
    statement: <>Let <M>f</M> and <M>g</M> be any formulas. Which are always right?</>,
    options: opts(<><M>f</M> is a tautology exactly if <M>{r`\neg f`}</M> can&rsquo;t be true.</>, <>If <M>f</M> is satisfiable, <M>{r`\neg f`}</M> isn&rsquo;t.</>, <>If <M>f</M> and <M>g</M> are satisfiable, so is <M>{r`f \land g`}</M>.</>, <>If <M>{r`f \to g`}</M> and <M>{r`g \to f`}</M> are both tautologies, <M>f</M> and <M>g</M> are true in the same rows.</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Three words. <strong>Tautology</strong>: true in all rows. <strong>Satisfiable</strong>: true in at least one row. <strong>Equivalent</strong>: true in the same rows. Test the claims, and use <Fo>{"P"}</Fo> and <Fo>{"~P"}</Fo> as your first example.</>}
        choices={[
          <>True in all rows means that the negation is true in none.</>,
          <>Take <Fo>{"P"}</Fo>. You can make it true, and you can make <Fo>{"~P"}</Fo> true as well, by choosing the other value. So both are satisfiable.</>,
          <><Fo>{"P"}</Fo> can be true, and <Fo>{"~P"}</Fo> can be true, but never both at once. So <Fo>{"P & ~P"}</Fo> isn’t satisfiable, although each part is.</>,
          <>Wherever one is true, the other must be too, in both directions.</>,
        ]}
        right="A, D"
        check={<>Most formulas are neither always true nor always false. For those, both <M>{r`f`}</M> and its negation are satisfiable. So B fails for nearly every formula.</>}
      />
    ),
  },
  {
    id: "pl-b7", band: 2,
    statement: <>On an island, some people always tell the truth and the others always lie. A says: &ldquo;B and C are both liars.&rdquo; B says: &ldquo;A is a liar.&rdquo; C says: &ldquo;A or B tells the truth.&rdquo; Who tells the truth? Write 1 or 0 for A, B and C, in this order.</>,
    answer: r`0,\ 1,\ 1`, verify: "0, 1, 1",
    solution: (
      <Solve
        idea={<>What somebody says is true <strong>exactly if</strong> they tell the truth. So each statement gives a double arrow: <Fo>{"A <-> (~B & ~C)"}</Fo>, <Fo>{"B <-> ~A"}</Fo> and <Fo>{"C <-> (A | B)"}</Fo>. Then look for the one that says most.</>}
        steps={[
          { do: <>B says “A is a liar”. So exactly one of A and B tells the truth.</> },
          { do: <>C says “A or B tells the truth”. By the last step, that’s right. So C tells the truth.</>, math: r`C = 1` },
          { do: <>A says “B and C are both liars”. But C isn’t one. So A’s sentence is false, and A lies.</>, math: r`A = 0 \quad\Rightarrow\quad B = 1` },
        ]}
        check={<>Go through once more. A lies: “B and C are both liars” is false. B: “A is a liar” is true. C: “A or B tells the truth” is true, because of B. It all fits.</>}
      />
    ),
  },
  {
    id: "pl-b8", band: 2,
    statement: <>In how many of the 8 rows is <Fo>{"(P <-> Q) <-> R"}</Fo> true? And in how many is it true that <em>exactly one</em> of <M>P</M>, <M>Q</M> and <M>R</M> holds?</>,
    answer: r`4,\ \ 3`, verify: "4, 3",
    solution: (
      <Solve
        idea={<><Fo>{"P <-> Q"}</Fo> is either true or false. Then “… &lt;-&gt; R” asks that <M>{r`R`}</M> has the <strong>same</strong> value. So for each choice of <M>{r`P`}</M> and <M>{r`Q`}</M> there’s exactly one fitting <M>{r`R`}</M>.</>}
        steps={[
          { do: <>4 choices for <M>{r`P`}</M> and <M>{r`Q`}</M>, and one <M>{r`R`}</M> for each.</>, math: r`4` },
          { do: <>“Exactly one of the three”: choose which one.</>, math: r`3` },
        ]}
        check={<>The 4 rows of the first are those with one true letter (3 rows) and with three (1 row). So a chain of “if and only if” does <strong>not</strong> mean “all are equal”. That would be true in only 2 rows.</>}
      />
    ),
  },
  {
    id: "pl-c1", band: 3,
    statement: <>There are ten letters, and all of these hold: <Fo>{"P1 -> P2"}</Fo>, <Fo>{"P2 -> P3"}</Fo>, and so on up to <Fo>{"P9 -> P10"}</Fo>. In how many of the 1,024 rows is that the case? In how many if <Fo>{"P10 -> P1"}</Fo> holds as well?</>,
    hints: [<span key="1">Suppose that <M>{r`P_4`}</M> is true. What follows?</span>, <span key="2">After the first true letter, all others are true. So a row is described by a single number.</span>],
    answer: r`11,\ \ 2`, verify: "11, 2",
    technique: "in a chain of arrows, truth spreads to the right",
    solution: (
      <Solve
        idea={<>As soon as one letter is true, the arrows push the truth on to all that follow. So a row looks like this: first some false ones, then only true ones. The only question is where it changes.</>}
        steps={[
          { do: <>The number of true letters at the end can be 0, 1, 2, …, 10.</>, math: r`11` },
          { do: <>With an arrow from the last back to the first, the chain is closed: if one is true, all are.</>, math: r`2 \text{ (all or none)}` },
        ]}
        check={<>For two letters: <Fo>{"P1 -> P2"}</Fo> holds in 3 of 4 rows, and <M>{r`2 + 1 = 3`}</M>. With the arrow back it’s 2: both or none.</>}
      />
    ),
  },
  {
    id: "pl-c2", band: 3,
    statement: <>A factory makes cards. The rule: if a card is red on one side, there&rsquo;s an even number on the other. Every card has a colour side and a number side. On the table lie 30 cards showing red, 25 showing blue, 20 showing an even number and 25 showing an odd one. How many do you have to turn over, at least, to be sure that no card breaks the rule?</>,
    hints: [<span key="1">What does a card look like that breaks the rule?</span>, <span key="2">Red with an odd number. Which of the visible sides could belong to such a card?</span>],
    answer: r`55`, verify: "55",
    technique: "an arrow is only broken by true, then false",
    solution: (
      <Solve
        idea={<>A card breaks the rule in one case only: <strong>red</strong> on one side and <strong>odd</strong> on the other. So turn every card that could be such a card, and no other.</>}
        steps={[
          { do: <>Red showing: there may be an odd number behind.</>, math: r`30` },
          { do: <>Odd showing: there may be red behind.</>, math: r`25` },
          { do: <>Blue can’t break the rule, and an even number can’t either. Leave them.</>, math: r`30 + 25 = 55` },
        ]}
        check={<>Most people turn the even ones and forget the odd ones. But an even number behind blue is allowed! They check “even → red”, the converse, in place of “odd → not red”, the contrapositive.</>}
      />
    ),
  },
  {
    id: "pl-c3", band: 3, many: true,
    statement: <>A formula in <M>P</M>, <M>Q</M> and <M>R</M> is false in exactly one row: <M>P</M> true, <M>Q</M> false, <M>R</M> true. Which of these are such a formula?</>,
    hints: [<span key="1">&ldquo;Or&rdquo; of three letters is false in exactly one row. In which one?</span>, <span key="2">In the row where each part is false. So turn round the sign of whatever is true there.</span>],
    options: opts(<Fo>{"P -> (Q | ~R)"}</Fo>, <Fo>{"~P | Q | ~R"}</Fo>, <Fo>{"(P & R) -> Q"}</Fo>, <Fo>{"Q -> (P & R)"}</Fo>),
    verify: "A, B, C",
    technique: "one false row, one clause",
    solution: (
      <Solve
        idea={<>An “or” of three literals is false in <strong>exactly one</strong> row: where each of them is false. To be false at P = 1, Q = 0, R = 1, it has to be <Fo>{"~P | Q | ~R"}</Fo>. Turn the arrows into “or” and compare.</>}
        choices={[
          <>Turn the arrow into “or”: <Fo>{"~P | Q | ~R"}</Fo>. That’s the same as B, and it’s false only in the one row we want.</>,
          <>An “or” is false only if all its parts are. <Fo>{"~P"}</Fo> is false for <M>{r`P`}</M> true, <M>{r`Q`}</M> for <M>{r`Q`}</M> false, and <Fo>{"~R"}</Fo> for <M>{r`R`}</M> true. That’s exactly the one row we want.</>,
          <>Turn the arrow into “or”: <Fo>{"~(P & R) | Q"}</Fo>, so <Fo>{"~P | ~R | Q"}</Fo>. That’s B again, in another order.</>,
          <>It’s false when <M>{r`Q`}</M> is true and <M>{r`P`}</M> or <M>{r`R`}</M> is false. That’s three other rows.</>,
        ]}
        right="A, B, C"
        check={<>So you can write down a formula for <strong>any</strong> truth table: one such “or” for each false row, all joined by “and”. That’s called conjunctive normal form, and the page after next uses it.</>}
      />
    ),
  },
  {
    id: "pl-c4", band: 3,
    statement: <>Among 16 rows, <M>f</M> is true in 5, <M>g</M> in 9, and both are true in 3. In how many rows is <M>{r`f \to g`}</M> true? And <M>{r`f \leftrightarrow g`}</M>?</>,
    hints: [<span key="1">You don&rsquo;t need the formulas. In which rows is the arrow false?</span>, <span key="2">Where <M>f</M> is true and <M>g</M> isn&rsquo;t. How many are those?</span>],
    answer: r`14,\ \ 8`, verify: "14, 8",
    technique: "rows are a set, and connectives cut it up",
    solution: (
      <Solve
        idea={<>Sort the 16 rows into four groups: both true, only <M>{r`f`}</M>, only <M>{r`g`}</M>, neither. Then every question is a matter of adding groups.</>}
        steps={[
          { do: <>Both: 3. Only <M>{r`f`}</M>: <M>{r`5 - 3 = 2`}</M>. Only <M>{r`g`}</M>: <M>{r`9 - 3 = 6`}</M>. Neither: the rest.</>, math: r`16 - 3 - 2 - 6 = 5` },
          { do: <>The arrow is false only where <M>{r`f`}</M> stands alone.</>, math: r`16 - 2 = 14` },
          { do: <>The two are equal where both are true or neither is.</>, math: r`3 + 5 = 8` },
        ]}
        check={<>They differ in the rows with exactly one: <M>{r`2 + 6 = 8`}</M>, the other half. And <M>{r`8 + 8 = 16`}</M>.</>}
      />
    ),
  },
];
