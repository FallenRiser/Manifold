import { M, MathBlock } from "@/components/Math";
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
      <>
        <p>The first: the arrow is false, but <M>R</M> is true, and one is enough for &ldquo;or&rdquo;. The second: <M>P</M> is true, and both parts of the bracket are false, so the promise is broken. The third: both sides are false, so they&rsquo;re equal.</p>
        <p><strong>Check:</strong> an arrow can only be false if its left side is true. Look there first.</p>
      </>
    ),
  },
  {
    id: "pl-a2", band: 1, many: true,
    statement: <>&ldquo;The alarm rings only if a door is open.&rdquo; Let <M>R</M> be &ldquo;the alarm rings&rdquo;, and <M>D</M> &ldquo;a door is open&rdquo;. Which formulas say the same?</>,
    options: opts(<Fo>{"R -> D"}</Fo>, <Fo>{"D -> R"}</Fo>, <Fo>{"~D -> ~R"}</Fo>, <Fo>{"~R | D"}</Fo>),
    verify: "A, C, D",
    solution: (
      <>
        <p>If it rings, a door must be open: A. C is the contrapositive, and D is the arrow written with &ldquo;or&rdquo;.</p>
        <p><strong>B</strong> would mean that every open door sets it off. The sentence doesn&rsquo;t say that. Perhaps it&rsquo;s switched off.</p>
        <p><strong>Check:</strong> which single case breaks the sentence? It rings, and all doors are closed. A, C and D are false exactly there.</p>
      </>
    ),
  },
  {
    id: "pl-a3", band: 1, many: true,
    statement: <>Which of these are tautologies, so true in every row?</>,
    options: opts(<Fo>{"P | ~P"}</Fo>, <Fo>{"(P & Q) -> P"}</Fo>, <Fo>{"P -> (P & Q)"}</Fo>, <Fo>{"(P -> Q) | (Q -> P)"}</Fo>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: one of the two is always true. B: who has both has the first. D: for the first arrow to be false, <M>P</M> must be true. But then the second arrow, which points at <M>P</M>, is true.</p>
        <p><strong>C</strong>: <M>P</M> true and <M>Q</M> false breaks it.</p>
        <p><strong>Check:</strong> D sounds odd for sentences such as &ldquo;if it rains, it&rsquo;s Monday, or if it&rsquo;s Monday, it rains&rdquo;. The arrow of logic speaks about one case at a time, and not about a connection between the two.</p>
      </>
    ),
  },
  {
    id: "pl-a4", band: 1,
    statement: <>In how many of the 8 rows for <M>P</M>, <M>Q</M> and <M>R</M> is <Fo>{"P | Q | R"}</Fo> true? And <Fo>{"(P & Q) | R"}</Fo>?</>,
    answer: r`7,\ \ 5`, verify: "7, 5",
    solution: (
      <>
        <p>The first is only false if all three are. The second: <M>R</M> true gives 4 rows, and <M>R</M> false with <M>P</M> and <M>Q</M> true gives one more.</p>
        <p><strong>Check:</strong> by counting overlaps: <M>{r`2 + 4 - 1 = 5`}</M>. The row with all three true is in both parts.</p>
      </>
    ),
  },
  {
    id: "pl-a5", band: 1, many: true,
    statement: <>&ldquo;If you press the button, the light goes on.&rdquo; You want to say that this is <em>false</em>. Which formulas say exactly that, with <M>P</M> for pressing and <M>L</M> for the light?</>,
    options: opts(<Fo>{"P & ~L"}</Fo>, <Fo>{"~P -> ~L"}</Fo>, <Fo>{"P -> ~L"}</Fo>, <Fo>{"~(~P | L)"}</Fo>),
    verify: "A, D",
    solution: (
      <>
        <p>A promise is false only if the condition was met and the result didn&rsquo;t come: pressed, and no light. D says the same, by De Morgan.</p>
        <p><strong>B</strong> is another promise, about not pressing. <strong>C</strong> is true if nobody presses, and then the first sentence isn&rsquo;t false at all.</p>
        <p><strong>Check:</strong> an arrow is true in three rows, so its negation is true in one. B and C are arrows again, true in three rows.</p>
      </>
    ),
  },
  {
    id: "pl-b1", band: 2, many: true,
    statement: <>&ldquo;You&rsquo;ll miss the train unless you run.&rdquo; Let <M>M</M> be &ldquo;you miss the train&rdquo; and <M>R</M> &ldquo;you run&rdquo;. Which formulas say what the sentence promises, and nothing more?</>,
    options: opts(<Fo>{"M | R"}</Fo>, <Fo>{"~R -> M"}</Fo>, <Fo>{"R -> ~M"}</Fo>, <Fo>{"~M -> R"}</Fo>),
    verify: "A, B, D",
    solution: (
      <>
        <p>&ldquo;Unless&rdquo; means &ldquo;if not&rdquo;: if you don&rsquo;t run, you&rsquo;ll miss it. That&rsquo;s B. A and D are the same thing, written with &ldquo;or&rdquo; and as the contrapositive.</p>
        <p><strong>C</strong> promises that running helps. Nobody said that. You may run and still be too late.</p>
        <p><strong>Check:</strong> the only case that&rsquo;s ruled out: not running, and still catching the train.</p>
      </>
    ),
  },
  {
    id: "pl-b2", band: 2,
    statement: <>There are 16 rows for <M>P</M>, <M>Q</M>, <M>R</M> and <M>S</M>. In how many of them is <Fo>{"(P | Q) & (R -> S)"}</Fo> true? And <Fo>{"(P | Q) -> (R & S)"}</Fo>?</>,
    answer: r`9,\ \ 7`, verify: "9, 7",
    solution: (
      <>
        <p>The two brackets share no letter, so count them separately. The first: 3 of 4 times 3 of 4, that&rsquo;s 9.</p>
        <p>The second is false if the left side is true (3 ways) and the right side false (3 ways): 9 rows. So <M>{r`16 - 9 = 7`}</M>.</p>
        <p><strong>Check:</strong> directly: left side false, 1 way times 4 rows, plus left true and right true, <M>{r`3 \cdot 1`}</M>. Together 7.</p>
      </>
    ),
  },
  {
    id: "pl-b3", band: 2, many: true,
    statement: <>Which formulas say the same as <Fo>{"P -> (Q -> R)"}</Fo>?</>,
    options: opts(<Fo>{"(P & Q) -> R"}</Fo>, <Fo>{"(P -> Q) -> R"}</Fo>, <Fo>{"Q -> (P -> R)"}</Fo>, <Fo>{"~P | ~Q | R"}</Fo>),
    verify: "A, C, D",
    solution: (
      <>
        <p>Replace each arrow <Fo>{"X -> Y"}</Fo> by <Fo>{"~X | Y"}</Fo>, and you get D at once. From D, you can read off A (by De Morgan) and C (by changing the order).</p>
        <p><strong>B</strong>: let all three be false. The original is true, because <M>P</M> is false. In B, the bracket is true and <M>R</M> isn&rsquo;t, so it&rsquo;s false.</p>
        <p><strong>Check:</strong> two conditions one after the other are the same as both together. Brackets on the left are something else.</p>
      </>
    ),
  },
  {
    id: "pl-b4", band: 2,
    statement: <>Two formulas count as the same if they have the same truth table. How many different formulas in <M>P</M>, <M>Q</M> and <M>R</M> are there? And how many of them are true in exactly two rows?</>,
    answer: r`256,\ \ 28`, verify: "256, 28",
    solution: (
      <>
        <MathBlock>{r`2^{2^3} = 2^8 = 256, \qquad \binom82 = 28.`}</MathBlock>
        <p>Each of the 8 rows can be true or false.</p>
        <p><strong>Check:</strong> with one letter there are four: <M>P</M>, <Fo>{"~P"}</Fo>, always true and always false. And <M>{r`2^{2^1} = 4`}</M>.</p>
      </>
    ),
  },
  {
    id: "pl-b5", band: 2,
    statement: <>Among 100 people, 30 have <M>P</M> and 45 have <M>Q</M>. For everybody, <M>P</M> is sufficient for <M>Q</M>. How many have both, how many only <M>Q</M>, and how many neither?</>,
    answer: r`30,\ \ 15,\ \ 55`, verify: "30, 15, 55",
    solution: (
      <>
        <p>Sufficient means <Fo>{"P -> Q"}</Fo>: whoever has <M>P</M> also has <M>Q</M>. So all 30 have both, <M>{r`45 - 30 = 15`}</M> have only <M>Q</M>, and <M>{r`100 - 45 = 55`}</M> neither.</p>
        <p><strong>Check:</strong> the fourth group, <M>P</M> without <M>Q</M>, is empty. If <M>P</M> were <em>necessary</em> for <M>Q</M>, there couldn&rsquo;t be more people with <M>Q</M> than with <M>P</M>.</p>
      </>
    ),
  },
  {
    id: "pl-b6", band: 2, many: true,
    statement: <>Let <M>f</M> and <M>g</M> be any formulas. Which are always right?</>,
    options: opts(<><M>f</M> is a tautology exactly if <M>{r`\neg f`}</M> can&rsquo;t be true.</>, <>If <M>f</M> is satisfiable, <M>{r`\neg f`}</M> isn&rsquo;t.</>, <>If <M>f</M> and <M>g</M> are satisfiable, so is <M>{r`f \land g`}</M>.</>, <>If <M>{r`f \to g`}</M> and <M>{r`g \to f`}</M> are both tautologies, <M>f</M> and <M>g</M> are true in the same rows.</>),
    verify: "A, D",
    solution: (
      <>
        <p>A: true in all rows means that the negation is true in none. D: wherever one is true, the other must be too, in both directions.</p>
        <p><strong>B</strong> and <strong>C</strong>: take <Fo>{"P"}</Fo> and <Fo>{"~P"}</Fo>. Both are satisfiable, and together they aren&rsquo;t.</p>
        <p><strong>Check:</strong> most formulas are neither always true nor always false. For those, both <M>f</M> and <M>{r`\neg f`}</M> are satisfiable.</p>
      </>
    ),
  },
  {
    id: "pl-b7", band: 2,
    statement: <>On an island, some people always tell the truth and the others always lie. A says: &ldquo;B and C are both liars.&rdquo; B says: &ldquo;A is a liar.&rdquo; C says: &ldquo;A or B tells the truth.&rdquo; Who tells the truth? Write 1 or 0 for A, B and C, in this order.</>,
    answer: r`0,\ 1,\ 1`, verify: "0, 1, 1",
    solution: (
      <>
        <p>What somebody says is true exactly if they tell the truth: <Fo>{"A <-> (~B & ~C)"}</Fo>, <Fo>{"B <-> ~A"}</Fo>, <Fo>{"C <-> (A | B)"}</Fo>.</p>
        <p>By the second, exactly one of A and B tells the truth. So the third is right, and C tells the truth. Then A&rsquo;s sentence is false, so A lies and B doesn&rsquo;t.</p>
        <p><strong>Check:</strong> A lies: &ldquo;B and C are both liars&rdquo; is false. B: &ldquo;A is a liar&rdquo; is true. C: true. It all fits.</p>
      </>
    ),
  },
  {
    id: "pl-b8", band: 2,
    statement: <>In how many of the 8 rows is <Fo>{"(P <-> Q) <-> R"}</Fo> true? And in how many is it true that <em>exactly one</em> of <M>P</M>, <M>Q</M> and <M>R</M> holds?</>,
    answer: r`4,\ \ 3`, verify: "4, 3",
    solution: (
      <>
        <p>Whatever <M>P</M> and <M>Q</M> are, exactly one value of <M>R</M> makes the two sides equal. So half of the rows: 4. Exactly one of three: choose which one, 3.</p>
        <p><strong>Check:</strong> the 4 rows are those with one or with three true letters. So a chain of &ldquo;if and only if&rdquo; doesn&rsquo;t mean &ldquo;all are equal&rdquo;. That would be true in only 2 rows.</p>
      </>
    ),
  },
  {
    id: "pl-c1", band: 3,
    statement: <>There are ten letters, and all of these hold: <Fo>{"P1 -> P2"}</Fo>, <Fo>{"P2 -> P3"}</Fo>, and so on up to <Fo>{"P9 -> P10"}</Fo>. In how many of the 1,024 rows is that the case? In how many if <Fo>{"P10 -> P1"}</Fo> holds as well?</>,
    hints: [<span key="1">Suppose that <M>{r`P_4`}</M> is true. What follows?</span>, <span key="2">After the first true letter, all others are true. So a row is described by a single number.</span>],
    answer: r`11,\ \ 2`, verify: "11, 2",
    technique: "in a chain of arrows, truth spreads to the right",
    solution: (
      <>
        <p>The row starts with some false letters, and from the first true one on all are true. There can be 0 to 10 true letters: 11 rows.</p>
        <p>With the last arrow, the chain is closed. If one is true, all are. So all true or all false.</p>
        <p><strong>Check:</strong> for two letters, <Fo>{"P1 -> P2"}</Fo> holds in 3 of 4 rows, and with the arrow back in 2.</p>
      </>
    ),
  },
  {
    id: "pl-c2", band: 3,
    statement: <>A factory makes cards. The rule: if a card is red on one side, there&rsquo;s an even number on the other. Every card has a colour side and a number side. On the table lie 30 cards showing red, 25 showing blue, 20 showing an even number and 25 showing an odd one. How many do you have to turn over, at least, to be sure that no card breaks the rule?</>,
    hints: [<span key="1">What does a card look like that breaks the rule?</span>, <span key="2">Red with an odd number. Which of the visible sides could belong to such a card?</span>],
    answer: r`55`, verify: "55",
    technique: "an arrow is only broken by true, then false",
    solution: (
      <>
        <p>A bad card is red and odd. So turn all that show red, 30, and all that show an odd number, 25. The blue ones can&rsquo;t break the rule, and neither can the even ones: an even number behind blue is allowed.</p>
        <p><strong>Check:</strong> most people turn the even ones and forget the odd ones. They check the converse, and not the contrapositive.</p>
      </>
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
      <>
        <p>B is false only if <M>P</M> is true, <M>Q</M> false and <M>R</M> true. A and C become B when you write the arrows with &ldquo;or&rdquo;.</p>
        <p><strong>D</strong> is false when <M>Q</M> is true and <M>P</M> or <M>R</M> is false. That&rsquo;s three other rows.</p>
        <p><strong>Check:</strong> so you can write down a formula for <em>any</em> truth table: one such &ldquo;or&rdquo; for each false row, joined by &ldquo;and&rdquo;. The page after next makes use of that.</p>
      </>
    ),
  },
  {
    id: "pl-c4", band: 3,
    statement: <>Among 16 rows, <M>f</M> is true in 5, <M>g</M> in 9, and both are true in 3. In how many rows is <M>{r`f \to g`}</M> true? And <M>{r`f \leftrightarrow g`}</M>?</>,
    hints: [<span key="1">You don&rsquo;t need the formulas. In which rows is the arrow false?</span>, <span key="2">Where <M>f</M> is true and <M>g</M> isn&rsquo;t. How many are those?</span>],
    answer: r`14,\ \ 8`, verify: "14, 8",
    technique: "rows are a set, and connectives cut it up",
    solution: (
      <>
        <p>The arrow is false in the <M>{r`5 - 3 = 2`}</M> rows with <M>f</M> alone: <M>{r`16 - 2 = 14`}</M>.</p>
        <p>The two are equal where both are true, 3 rows, or both false: <M>{r`16 - (5 + 9 - 3) = 5`}</M> rows. Together 8.</p>
        <p><strong>Check:</strong> they differ in <M>{r`2 + 6 = 8`}</M> rows, the other half.</p>
      </>
    ),
  },
];
