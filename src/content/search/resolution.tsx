import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { Fo } from "@/components/logicDraw";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/normal-forms-and-resolution. Recomputed in scripts/alg_cases/resol.py, from the formulas as written.
const r = String.raw;

export const RESOLUTION_PROBLEMS: Problem[] = [
  {
    id: "rs-a1", band: 1, many: true,
    statement: <>Which of these are in conjunctive normal form (an &ldquo;and&rdquo; of clauses) as they stand?</>,
    options: opts(<Fo>{"(P | ~Q) & R"}</Fo>, <Fo>{"P & (Q | (R & S))"}</Fo>, <Fo>{"~(P | Q)"}</Fo>, <Fo>{"~P | Q | R"}</Fo>),
    verify: "A, D",
    solution: (
      <>
        <p>A has two clauses, and the second is a single letter. D is one clause, and an &ldquo;and&rdquo; of one thing is allowed.</p>
        <p><strong>B</strong> has an &ldquo;and&rdquo; inside an &ldquo;or&rdquo;. <strong>C</strong> has a &ldquo;not&rdquo; in front of a bracket. It would be <Fo>{"~P & ~Q"}</Fo>.</p>
        <p><strong>Check:</strong> three layers, from outside to inside: and, or, not. Nothing else, and in no other order.</p>
      </>
    ),
  },
  {
    id: "rs-a2", band: 1, many: true,
    statement: <>Which clauses can you get from <Fo>{"P | ~Q | R"}</Fo> and <Fo>{"Q | ~R"}</Fo> with a single resolution step?</>,
    options: opts(<Fo>{"P"}</Fo>, <Fo>{"P | R | ~R"}</Fo>, <Fo>{"P | Q | ~Q"}</Fo>, <Fo>{"R | ~R"}</Fo>),
    verify: "B, C",
    solution: (
      <>
        <p>Resolving on <M>Q</M> takes away <Fo>{"~Q"}</Fo> here and <M>Q</M> there. What&rsquo;s left is B. Resolving on <M>R</M> gives C. Both are always true, so they&rsquo;re useless.</p>
        <p><strong>A</strong> would take away two pairs at once, and that&rsquo;s not allowed. <strong>D</strong> has lost the <M>P</M>.</p>
        <p><strong>Check:</strong> <M>P</M> really doesn&rsquo;t follow. With all three false, both clauses are true.</p>
      </>
    ),
  },
  {
    id: "rs-a3", band: 1,
    statement: <>Write <Fo>{"P -> (Q & R)"}</Fo> in conjunctive normal form. How many clauses does it have, and how many literals in all?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <>
        <p><Fo>{"~P | (Q & R)"}</Fo>, and then distribute: <Fo>{"(~P | Q) & (~P | R)"}</Fo>.</p>
        <p><strong>Check:</strong> in words, if <M>P</M>, then <M>Q</M>, and if <M>P</M>, then <M>R</M>. A promise of two things is two promises.</p>
      </>
    ),
  },
  {
    id: "rs-a4", band: 1, many: true,
    statement: <>Which of these are Horn clauses?</>,
    options: opts(<Fo>{"~P | ~Q | R"}</Fo>, <Fo>{"P | Q"}</Fo>, <Fo>{"~P | ~Q"}</Fo>, <Fo>{"P"}</Fo>),
    verify: "A, C, D",
    solution: (
      <>
        <p>At most one letter may stand without a &ldquo;not&rdquo;. A has one, C none, D one. A is the rule <Fo>{"(P & Q) -> R"}</Fo>, D is a fact, and C says that not both can be.</p>
        <p><strong>B</strong> has two. It says that one of them is true without saying which, and that&rsquo;s what Horn clauses can&rsquo;t say.</p>
        <p><strong>Check:</strong> written as an arrow, a Horn clause has a plain &ldquo;and&rdquo; on the left, and at most one letter on the right.</p>
      </>
    ),
  },
  {
    id: "rs-a5", band: 1,
    statement: <>You know the fact <Fo>{"P"}</Fo> and the rules <Fo>{"P -> Q"}</Fo>, <Fo>{"(Q & R) -> S"}</Fo>, <Fo>{"P -> R"}</Fo> and <Fo>{"(S & T) -> U"}</Fo>. How many new facts does forward chaining find? Is <M>U</M> among them? (1 for yes, 0 for no.)</>,
    answer: r`3,\ \ 0`, verify: "3, 0",
    solution: (
      <>
        <p><M>Q</M> and <M>R</M> at once, and with both of them <M>S</M>. The last rule waits for <M>T</M>, and nothing ever gives it. So three new facts, and no <M>U</M>.</p>
        <p><strong>Check:</strong> with Horn clauses, &ldquo;not found&rdquo; means &ldquo;doesn&rsquo;t follow&rdquo;. The world in which exactly <M>P</M>, <M>Q</M>, <M>R</M> and <M>S</M> are true satisfies all five.</p>
      </>
    ),
  },
  {
    id: "rs-b1", band: 2,
    statement: <>Multiply out into conjunctive normal form: <Fo>{"(A & B) | (C & D)"}</Fo>. How many clauses do you get? And for <Fo>{"(A & B & C) | (D & E)"}</Fo>?</>,
    answer: r`4,\ \ 6`, verify: "4, 6",
    solution: (
      <>
        <p>Each clause takes one letter from each bracket. The first: <M>{r`2 \cdot 2 = 4`}</M>, namely <Fo>{"A | C"}</Fo>, <Fo>{"A | D"}</Fo>, <Fo>{"B | C"}</Fo> and <Fo>{"B | D"}</Fo>. The second: <M>{r`3 \cdot 2 = 6`}</M>.</p>
        <p><strong>Check:</strong> it&rsquo;s the same as with numbers, <M>{r`(a + b)(c + d)`}</M>, with the two signs exchanged.</p>
      </>
    ),
  },
  {
    id: "rs-b2", band: 2, many: true,
    statement: <>You want to prove by resolution that <Fo>{"P -> Q"}</Fo> follows from a knowledge base. Which clauses do you add to it?</>,
    options: opts(<Fo>{"P"}</Fo>, <Fo>{"~Q"}</Fo>, <Fo>{"~P"}</Fo>, <Fo>{"Q"}</Fo>),
    verify: "A, B",
    solution: (
      <>
        <p>You add the negation of what you want to prove: <Fo>{"~(P -> Q)"}</Fo>, and that&rsquo;s <Fo>{"P & ~Q"}</Fo>. Two clauses, <Fo>{"P"}</Fo> and <Fo>{"~Q"}</Fo>.</p>
        <p><strong>C</strong> and <strong>D</strong> make the arrow true. With them you&rsquo;d assume what you want to show.</p>
        <p><strong>Check:</strong> it&rsquo;s the everyday way: assume <M>P</M>, suppose that <M>Q</M> were false, and look for a contradiction.</p>
      </>
    ),
  },
  {
    id: "rs-b3", band: 2,
    statement: <>The four clauses are <Fo>{"P | Q"}</Fo>, <Fo>{"~P | Q"}</Fo>, <Fo>{"P | ~Q"}</Fo> and <Fo>{"~P | ~Q"}</Fo>. How many resolution steps do you need at least to reach the empty clause? How many of the four can you leave out and still reach it?</>,
    answer: r`3,\ \ 0`, verify: "3, 0",
    solution: (
      <>
        <p>The first two give <M>Q</M>, the last two <Fo>{"~Q"}</Fo>, and these two the empty clause. In two steps it can&rsquo;t be done: the last step needs two single letters, and there are none at the start.</p>
        <p>Each clause rules out exactly one of the four rows. Leave one out, and its row is a model. So you need all of them.</p>
        <p><strong>Check:</strong> that&rsquo;s the general picture: a set of clauses is contradictory if every row is ruled out by some clause.</p>
      </>
    ),
  },
  {
    id: "rs-b4", band: 2, many: true,
    statement: <>Which are true about resolution?</>,
    options: opts(<>The new clause follows from the two old ones.</>, <>The two old clauses follow from the new one.</>, <>If no step gives anything new, and the empty clause hasn&rsquo;t appeared, all clauses can be true together.</>, <>From <Fo>{"P | Q"}</Fo> and <Fo>{"~P | ~Q"}</Fo> you can reach the empty clause.</>),
    verify: "A, C",
    solution: (
      <>
        <p>A: that&rsquo;s why the method is sound. C: that&rsquo;s why it&rsquo;s complete for finding contradictions. The proof on this page shows it.</p>
        <p><strong>B</strong>: from <M>P</M> and <Fo>{"~P | Q"}</Fo> you get <M>Q</M>, and <M>Q</M> doesn&rsquo;t give back <M>P</M>. So never throw the old clauses away.</p>
        <p><strong>D</strong>: the two say &ldquo;exactly one of them&rdquo;, and that&rsquo;s possible. A step only gives <Fo>{"Q | ~Q"}</Fo>.</p>
        <p><strong>Check:</strong> if D were allowed, you could prove anything.</p>
      </>
    ),
  },
  {
    id: "rs-b5", band: 2,
    statement: <>Over three letters, how many different clauses are there in which no letter appears twice? (The empty clause counts.) And how many of them contain all three letters?</>,
    answer: r`27,\ \ 8`, verify: "27, 8",
    solution: (
      <>
        <p>Each letter is there plain, there with a &ldquo;not&rdquo;, or absent: <M>{r`3^3 = 27`}</M>. With all three present, <M>{r`2^3 = 8`}</M>.</p>
        <p><strong>Check:</strong> so resolution always comes to an end. With <M>n</M> letters it can produce at most <M>{r`3^n`}</M> different clauses. That&rsquo;s a guarantee, not a promise that it&rsquo;s quick.</p>
      </>
    ),
  },
  {
    id: "rs-b6", band: 2,
    statement: <>The rules are <Fo>{"(A & B) -> G"}</Fo>, <Fo>{"C -> A"}</Fo>, <Fo>{"D -> B"}</Fo> and <Fo>{"E -> B"}</Fo>, in this order, and the facts are <Fo>{"C"}</Fo> and <Fo>{"E"}</Fo>. Backward chaining asks for <M>G</M>. It takes the rules from top to bottom and the conditions from left to right. How many letters does it ask about in all, <M>G</M> included? And how many rules are in the proof that it finds?</>,
    answer: r`6,\ \ 3`, verify: "6, 3",
    solution: (
      <>
        <p>It asks: <M>G</M>? For that <M>A</M>? For that <M>C</M>? A fact. Then <M>B</M>? By the first rule for it, <M>D</M>? Nothing gives <M>D</M>. So the next rule: <M>E</M>? A fact. That&rsquo;s 6 letters.</p>
        <p>The proof uses the rules for <M>G</M> and <M>A</M>, and the second one for <M>B</M>: 3.</p>
        <p><strong>Check:</strong> it&rsquo;s depth-first search, with a dead end at <M>D</M>. Forward chaining would have started from <M>C</M> and <M>E</M>, and never thought of <M>D</M>.</p>
      </>
    ),
  },
  {
    id: "rs-b7", band: 2, many: true,
    statement: <>CNF is an &ldquo;and&rdquo; of clauses, DNF an &ldquo;or&rdquo; of terms such as <Fo>{"P & ~Q"}</Fo>. Which are true?</>,
    options: opts(<>A formula in CNF is a tautology exactly if every clause contains some letter and also its negation.</>, <>A formula in DNF is satisfiable exactly if some term doesn&rsquo;t contain a letter and also its negation.</>, <>Every formula can be written in CNF.</>, <>Writing a formula in CNF never makes it longer.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: a clause without such a pair can be made false, by making each of its literals false. B: a term without such a pair can be made true. C: the recipe always works.</p>
        <p><strong>D</strong>: <Fo>{"(A & B) | (C & D)"}</Fo> has 4 letters, and its CNF has 8.</p>
        <p><strong>Check:</strong> so one question is easy in CNF, &ldquo;always true?&rdquo;, and the other one in DNF, &ldquo;ever true?&rdquo;. The hard part has moved into the conversion.</p>
      </>
    ),
  },
  {
    id: "rs-b8", band: 2,
    statement: <>There are 5 letters. In how many of the 32 rows is a clause with three different letters true? And over three letters, in how many of the 8 rows are <Fo>{"P | Q"}</Fo> and <Fo>{"~P | R"}</Fo> both true?</>,
    answer: r`28,\ \ 4`, verify: "28, 4",
    solution: (
      <>
        <p>The clause is false only if its three literals are all false. The other two letters are free: 4 rows. <M>{r`32 - 4 = 28`}</M>.</p>
        <p>Each of the two short clauses is false in 2 of 8 rows. No row breaks both, because <M>P</M> would have to be false and true. So <M>{r`8 - 2 - 2 = 4`}</M>.</p>
        <p><strong>Check:</strong> the longer a clause, the less it says. Three literals rule out an eighth of all rows, a single one half of them.</p>
      </>
    ),
  },
  {
    id: "rs-c1", band: 3,
    statement: <>Some places are connected by roads. Each place gets one of two colours, and connected places must be different. For a road between <M>x</M> and <M>y</M>, that&rsquo;s two clauses: <Fo>{"x | y"}</Fo> and <Fo>{"~x | ~y"}</Fo>. How many models do the clauses have for three places, each connected with both others? And for four places connected in a ring?</>,
    hints: [<span key="1">Together, the two clauses say that <M>x</M> and <M>y</M> are opposite.</span>, <span key="2">Go once around, and turn the value round at each road. Do you come back to where you started?</span>],
    answer: r`0,\ \ 2`, verify: "0, 2",
    technique: "two clauses for each road, and odd or even decides",
    solution: (
      <>
        <p>Choose the value of one place, and all others are forced. In a ring of three, you turn round three times and come back with the opposite value: a contradiction, so 0. In a ring of four, it fits. There are two choices for the first place, so 2.</p>
        <p><strong>Check:</strong> resolution finds it too: from the six clauses of the triangle you can reach <M>x</M> as well as <Fo>{"~x"}</Fo>. A graph can be coloured with two colours exactly if it has no ring of odd length.</p>
      </>
    ),
  },
  {
    id: "rs-c2", band: 3,
    statement: <>&ldquo;Exactly one of ten letters is true.&rdquo; Say it with clauses: one that says that at least one is true, and for every two letters one that says that not both are. How many clauses is that? How many terms does the same sentence have in DNF?</>,
    hints: [<span key="1">How many pairs of letters are there?</span>, <span key="2">In DNF, each term describes one row that&rsquo;s allowed.</span>],
    answer: r`46,\ \ 10`, verify: "46, 10",
    technique: "at least one, and no two",
    solution: (
      <>
        <MathBlock>{r`1 + \binom{10}2 = 1 + 45 = 46.`}</MathBlock>
        <p>In DNF there&rsquo;s one term for each letter that could be the true one: 10, with ten literals each.</p>
        <p><strong>Check:</strong> the straight way from the truth table to CNF would give a clause for each forbidden row, <M>{r`1024 - 10 = 1014`}</M> of them. Clauses with two literals rule out many rows at once.</p>
      </>
    ),
  },
  {
    id: "rs-c3", band: 3, many: true,
    statement: <>Every clause of a knowledge base has <em>exactly one</em> literal without a &ldquo;not&rdquo;: only facts and rules. Which are true, whatever the clauses are?</>,
    hints: [<span key="1">What if every letter is true?</span>, <span key="2">Forward chaining makes true only what it has to. What&rsquo;s the world it ends with?</span>],
    options: opts(<>The knowledge base is satisfiable.</>, <>If you take only the letters that follow from it as true, you get a model of it.</>, <>If <Fo>{"P | Q"}</Fo> follows from it, then <M>P</M> or <M>Q</M> follows by itself.</>, <>Some sentence <Fo>{"~P"}</Fo> can follow from it.</>),
    verify: "A, B, C",
    technique: "all true is always a model, and there's a smallest one",
    solution: (
      <>
        <p>A: make all letters true, and each clause has its true literal. B: suppose that a rule fails in that world. Then its conditions all follow, but its conclusion doesn&rsquo;t. That can&rsquo;t be. C: in the world of B, <Fo>{"P | Q"}</Fo> is true, so one of the two is among the letters that follow.</p>
        <p><strong>D</strong>: in the world with all letters true, <Fo>{"~P"}</Fo> is false.</p>
        <p><strong>Check:</strong> in general, C is wrong, as you saw on the last page. Horn clauses can&rsquo;t say &ldquo;one of them, but I don&rsquo;t know which&rdquo;. That&rsquo;s what makes them so quick.</p>
      </>
    ),
  },
  {
    id: "rs-c4", band: 3,
    statement: <>The formula is <M>{r`(A_1 \land B_1) \lor (A_2 \land B_2) \lor \dots \lor (A_{10} \land B_{10})`}</M>, with 20 different letters. How many clauses do you get if you multiply it out into CNF? And how many clauses does the CNF of its <em>negation</em> have?</>,
    hints: [<span key="1">Each clause takes one letter from each of the ten brackets.</span>, <span key="2">For the negation, use De Morgan first. Is there still anything to multiply out?</span>],
    answer: r`1024,\ \ 10`, verify: "1024, 10",
    technique: "negate first, and the explosion is gone",
    solution: (
      <>
        <p>Two choices in each of ten brackets: <M>{r`2^{10} = 1024`}</M> clauses with ten literals each.</p>
        <p>The negation is <M>{r`(\neg A_1 \lor \neg B_1) \land \dots \land (\neg A_{10} \lor \neg B_{10})`}</M>. That <em>is</em> a CNF already, with 10 clauses.</p>
        <p><strong>Check:</strong> so if this formula is what you want to <em>prove</em>, there&rsquo;s no explosion, because resolution needs its negation. If it&rsquo;s something you <em>know</em>, there is one.</p>
      </>
    ),
  },
];
