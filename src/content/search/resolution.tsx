import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<><strong>Conjunctive normal form</strong>: an “and” of clauses. A <strong>clause</strong> is an “or” of literals. A <strong>literal</strong> is a letter, perhaps with a “not”. So three layers from outside to inside: and, or, not. Nothing else, in no other order.</>}
        choices={[
          <>Two clauses. The second is a single literal, and that’s allowed.</>,
          <>Inside the second bracket there’s an “or”, and inside that “or” there’s an “and”. In this form an “and” may only stand on the outside, between clauses.</>,
          <>There’s a “not” in front of a bracket. It would have to be <Fo>{"~P & ~Q"}</Fo>.</>,
          <>This is one single clause. An “and” of only one thing is allowed, so it’s already in the form.</>,
        ]}
        right="A, D"
        check={<>Repair B by distributing: <Fo>{"P & (Q | R) & (Q | S)"}</Fo>. And C becomes two clauses. So every formula can be brought into this form, but not every formula is in it already.</>}
      />
    ),
  },
  {
    id: "rs-a2", band: 1, many: true,
    statement: <>Which clauses can you get from <Fo>{"P | ~Q | R"}</Fo> and <Fo>{"Q | ~R"}</Fo> with a single resolution step?</>,
    options: opts(<Fo>{"P"}</Fo>, <Fo>{"P | R | ~R"}</Fo>, <Fo>{"P | Q | ~Q"}</Fo>, <Fo>{"R | ~R"}</Fo>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>One <strong>resolution step</strong>: choose <strong>one</strong> letter that’s plain in one clause and negated in the other. Take that pair away, and join everything that’s left. Only one pair for each step.</>}
        steps={[
          { do: <>On <M>{r`Q`}</M>: take <Fo>{"~Q"}</Fo> here and <Fo>{"Q"}</Fo> there. Left: <M>{r`P`}</M>, <M>{r`R`}</M> and <Fo>{"~R"}</Fo>.</> },
          { do: <>On <M>{r`R`}</M>: take <Fo>{"R"}</Fo> here and <Fo>{"~R"}</Fo> there. Left: <M>{r`P`}</M>, <Fo>{"~Q"}</Fo> and <M>{r`Q`}</M>.</> },
        ]}
        choices={[
          <>To get <Fo>{"P"}</Fo> alone, both pairs would have to go at the same time, <M>{r`Q`}</M> and <M>{r`R`}</M>. One step may only take away <strong>one</strong> pair.</>,
          <>The first clause has <Fo>{"~Q"}</Fo> and the second has <M>{r`Q`}</M>. Take this pair away and join the rest: <Fo>{"P | R"}</Fo> and <Fo>{"~R"}</Fo> give <Fo>{"P | R | ~R"}</Fo>.</>,
          <>The first clause has <M>{r`R`}</M> and the second has <Fo>{"~R"}</Fo>. Take this pair away and join the rest: <Fo>{"P | ~Q"}</Fo> and <M>{r`Q`}</M> give <Fo>{"P | Q | ~Q"}</Fo>.</>,
          <>Only the pair that’s resolved goes away. The <M>{r`P`}</M> isn’t part of any pair, so it must still be there in the result.</>,
        ]}
        right="B, C"
        check={<>Does <M>{r`P`}</M> follow at all? Let all three be false: <Fo>{"P | ~Q | R"}</Fo> is true because of <Fo>{"~Q"}</Fo>, and <Fo>{"Q | ~R"}</Fo> because of <Fo>{"~R"}</Fo>. So no. If two pairs were allowed, you could prove false things.</>}
      />
    ),
  },
  {
    id: "rs-a3", band: 1,
    statement: <>Write <Fo>{"P -> (Q & R)"}</Fo> in conjunctive normal form. How many clauses does it have, and how many literals in all?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <Solve
        idea={<>Two moves bring a formula into clauses. First replace the arrow by “not, or”. Then <strong>distribute</strong> the “or” over the “and”, just like multiplying out a bracket.</>}
        steps={[
          { do: <>An arrow says: not the left side, or the right side.</>, math: r`\neg P \lor (Q \land R)` },
          { do: <>Distribute the “or” over the “and”.</>, math: r`(\neg P \lor Q) \land (\neg P \lor R)` },
          { do: <>Count the clauses, and the literals.</>, math: r`2, \qquad 2 + 2 = 4` },
        ]}
        check={<>In words: if <M>{r`P`}</M>, then <M>{r`Q`}</M>; and if <M>{r`P`}</M>, then <M>{r`R`}</M>. A promise of two things is two promises. So here you could have read off the clauses without any algebra.</>}
      />
    ),
  },
  {
    id: "rs-a4", band: 1, many: true,
    statement: <>Which of these are Horn clauses?</>,
    options: opts(<Fo>{"~P | ~Q | R"}</Fo>, <Fo>{"P | Q"}</Fo>, <Fo>{"~P | ~Q"}</Fo>, <Fo>{"P"}</Fo>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>A <strong>Horn clause</strong> has <strong>at most one</strong> literal without a “not”. Such clauses can be read as rules: the negated letters are the conditions, and the plain one is the conclusion.</>}
        choices={[
          <>There’s one plain letter, <M>{r`R`}</M>, and a Horn clause may have at most one. It’s the rule <Fo>{"(P & Q) -> R"}</Fo>.</>,
          <>Two plain letters. It says that one of them is true, without saying which.</>,
          <>There’s no plain letter at all, and “at most one” allows that. It says that <M>{r`P`}</M> and <M>{r`Q`}</M> can’t both be true.</>,
          <>A Horn clause has at most one plain letter. Here there’s exactly one and nothing else, so it’s a Horn clause. Such a clause is called a fact.</>,
        ]}
        right="A, C, D"
        check={<>What makes B different? With rules and facts you can always just work forwards. “One of the two, but I don’t know which” would force you to try cases. That’s what makes general logic slow.</>}
      />
    ),
  },
  {
    id: "rs-a5", band: 1,
    statement: <>You know the fact <Fo>{"P"}</Fo> and the rules <Fo>{"P -> Q"}</Fo>, <Fo>{"(Q & R) -> S"}</Fo>, <Fo>{"P -> R"}</Fo> and <Fo>{"(S & T) -> U"}</Fo>. How many new facts does forward chaining find? Is <M>U</M> among them? (1 for yes, 0 for no.)</>,
    answer: r`3,\ \ 0`, verify: "3, 0",
    solution: (
      <Solve
        idea={<><strong>Forward chaining</strong>: start with the facts. Apply each rule whose conditions are all known. Add its conclusion to the facts, and go on until nothing new comes.</>}
        steps={[
          { do: <><M>{r`P`}</M> is known. Two rules need only <M>{r`P`}</M>, and they give <M>{r`Q`}</M> and <M>{r`R`}</M>.</> },
          { do: <>Now <M>{r`Q`}</M> and <M>{r`R`}</M> are both known. So the second rule gives <M>{r`S`}</M>.</> },
          { do: <>The last rule needs <M>{r`S`}</M> and <M>{r`T`}</M>. Nobody gives <M>{r`T`}</M>.</>, math: r`Q, \ R, \ S \quad\Rightarrow\quad 3, \qquad U: 0` },
        ]}
        check={<>With Horn clauses, “not found” means “doesn’t follow”. Proof: the world in which exactly <M>{r`P`}</M>, <M>{r`Q`}</M>, <M>{r`R`}</M> and <M>{r`S`}</M> are true satisfies all five sentences, and <M>{r`U`}</M> is false in it.</>}
      />
    ),
  },
  {
    id: "rs-b1", band: 2,
    statement: <>Multiply out into conjunctive normal form: <Fo>{"(A & B) | (C & D)"}</Fo>. How many clauses do you get? And for <Fo>{"(A & B & C) | (D & E)"}</Fo>?</>,
    answer: r`4,\ \ 6`, verify: "4, 6",
    solution: (
      <Solve
        idea={<>Distributing works like multiplying out brackets: take <strong>one letter from each</strong> bracket, in all possible ways. Each choice gives a clause. So multiply the lengths.</>}
        steps={[
          { do: <>Two and two.</>, math: r`2 \cdot 2 = 4`, why: <><Fo>{"A | C"}</Fo>, <Fo>{"A | D"}</Fo>, <Fo>{"B | C"}</Fo> and <Fo>{"B | D"}</Fo>.</> },
          { do: <>With three letters on one side and two on the other, each pairs with each.</>, math: r`3 \cdot 2 = 6` },
        ]}
        check={<>It’s the same as with numbers: <M>{r`(a + b)(c + d) = ac + ad + bc + bd`}</M> has 4 terms. Only the two signs are exchanged.</>}
      />
    ),
  },
  {
    id: "rs-b2", band: 2, many: true,
    statement: <>You want to prove by resolution that <Fo>{"P -> Q"}</Fo> follows from a knowledge base. Which clauses do you add to it?</>,
    options: opts(<Fo>{"P"}</Fo>, <Fo>{"~Q"}</Fo>, <Fo>{"~P"}</Fo>, <Fo>{"Q"}</Fo>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Resolution finds <strong>contradictions</strong>. To prove a sentence, add its <strong>negation</strong> and look for a contradiction. The negation of an arrow is “left side, and not right side”.</>}
        steps={[
          { do: <>Negate.</>, math: r`\neg(P \to Q) = P \land \neg Q`, why: <>Two clauses: <Fo>{"P"}</Fo> and <Fo>{"~Q"}</Fo>.</> },
        ]}
        choices={[
          <>To prove an arrow, you assume that it’s false. That needs the left side to be true, so you add <Fo>{"P"}</Fo>.</>,
          <>For the arrow to be false, the right side must be false as well. So you add <Fo>{"~Q"}</Fo>.</>,
          <>That would make the arrow true. You’d assume what you want to show.</>,
          <>That’s the right side as it stands. It would also make the arrow true, so you’d be assuming what you want to show.</>,
        ]}
        right="A, B"
        check={<>It’s the everyday way to prove “if P, then Q”: assume <M>{r`P`}</M>, suppose that <M>{r`Q`}</M> were false, and show that this can’t be.</>}
      />
    ),
  },
  {
    id: "rs-b3", band: 2,
    statement: <>The four clauses are <Fo>{"P | Q"}</Fo>, <Fo>{"~P | Q"}</Fo>, <Fo>{"P | ~Q"}</Fo> and <Fo>{"~P | ~Q"}</Fo>. How many resolution steps do you need at least to reach the empty clause? How many of the four can you leave out and still reach it?</>,
    answer: r`3,\ \ 0`, verify: "3, 0",
    solution: (
      <Solve
        idea={<>Look for steps that give short clauses. The <strong>last</strong> step needs two single letters, such as <M>{r`Q`}</M> and <Fo>{"~Q"}</Fo>. So how can you get those two? For the second question, ask which row each clause rules out.</>}
        steps={[
          { do: <>Resolve the first two clauses on <M>{r`P`}</M>. The two <M>{r`Q`}</M> become one.</>, math: r`Q` },
          { do: <>Resolve the last two clauses on <M>{r`P`}</M>.</>, math: r`\neg Q` },
          { do: <>These two: the empty clause.</>, math: r`3 \text{ steps}` },
          { do: <>Each clause rules out exactly one of the four rows. Leave one out, and its row is a model of the others. So none can go.</>, math: r`0` },
        ]}
        check={<>Two steps can’t do it: there are no single letters at the start, so both must be made first. And the general picture: a set of clauses is contradictory exactly if <strong>every</strong> row is ruled out by some clause.</>}
      />
    ),
  },
  {
    id: "rs-b4", band: 2, many: true,
    statement: <>Which are true about resolution?</>,
    options: opts(<>The new clause follows from the two old ones.</>, <>The two old clauses follow from the new one.</>, <>If no step gives anything new, and the empty clause hasn&rsquo;t appeared, all clauses can be true together.</>, <>From <Fo>{"P | Q"}</Fo> and <Fo>{"~P | ~Q"}</Fo> you can reach the empty clause.</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>A step throws away information: the new clause is <strong>weaker</strong> than the two old ones together. It’s sound: whatever comes out follows. And it’s complete for contradictions: if there is one, it finds it.</>}
        choices={[
          <>Suppose both old clauses are true. The resolved letter can only satisfy one of them. So the other one must be true by its rest, and that rest is in the new clause.</>,
          <>From <M>{r`P`}</M> and <Fo>{"~P | Q"}</Fo> you get <M>{r`Q`}</M>. But <M>{r`Q`}</M> doesn’t give back <M>{r`P`}</M>.</>,
          <>That’s the completeness of the method: if there were a contradiction, the steps would find it in the end. If they find none and nothing new comes, there’s none.</>,
          <>The two say “exactly one of them”, and that’s possible. A step only gives <Fo>{"Q | ~Q"}</Fo>, which is always true.</>,
        ]}
        right="A, C"
        check={<>From B follows a rule for working: never throw the old clauses away. And if D were possible, you could prove anything from two harmless sentences.</>}
      />
    ),
  },
  {
    id: "rs-b5", band: 2,
    statement: <>Over three letters, how many different clauses are there in which no letter appears twice? (The empty clause counts.) And how many of them contain all three letters?</>,
    answer: r`27,\ \ 8`, verify: "27, 8",
    solution: (
      <Solve
        idea={<>For each letter there are three options in a clause: plain, negated, or not there. (Both would make the clause always true.) The letters are independent, so multiply.</>}
        steps={[
          { do: <>Each letter can be plain, negated, or not there at all. That’s 3 options, three times.</>, math: r`3^3 = 27` },
          { do: <>With all three letters: two options for each.</>, math: r`2^3 = 8` },
        ]}
        check={<>So resolution always comes to an end: with <M>{r`n`}</M> letters it can produce at most <M>{r`3^n`}</M> different clauses. That’s a guarantee that it stops, not a promise that it’s quick: for 20 letters it’s over three billion.</>}
      />
    ),
  },
  {
    id: "rs-b6", band: 2,
    statement: <>The rules are <Fo>{"(A & B) -> G"}</Fo>, <Fo>{"C -> A"}</Fo>, <Fo>{"D -> B"}</Fo> and <Fo>{"E -> B"}</Fo>, in this order, and the facts are <Fo>{"C"}</Fo> and <Fo>{"E"}</Fo>. Backward chaining asks for <M>G</M>. It takes the rules from top to bottom and the conditions from left to right. How many letters does it ask about in all, <M>G</M> included? And how many rules are in the proof that it finds?</>,
    answer: r`6,\ \ 3`, verify: "6, 3",
    solution: (
      <Solve
        idea={<><strong>Backward chaining</strong> starts with the question. To show <M>{r`G`}</M>, find a rule for <M>{r`G`}</M> and ask for its conditions, one after the other. If a rule leads nowhere, try the next one.</>}
        steps={[
          { do: <><M>{r`G`}</M>? The rule needs <M>{r`A`}</M> and <M>{r`B`}</M>.</> },
          { do: <><M>{r`A`}</M>? The rule needs <M>{r`C`}</M>. <M>{r`C`}</M> is a fact.</> },
          { do: <><M>{r`B`}</M>? The first rule for it needs <M>{r`D`}</M>. Nothing gives <M>{r`D`}</M>. A dead end.</> },
          { do: <>So the second rule for <M>{r`B`}</M>: it needs <M>{r`E`}</M>. <M>{r`E`}</M> is a fact.</>, math: r`G, A, C, B, D, E \quad\Rightarrow\quad 6` },
          { do: <>In the proof are the rules for <M>{r`G`}</M> and <M>{r`A`}</M>, and the second one for <M>{r`B`}</M>.</>, math: r`3` },
        ]}
        check={<>It’s a depth-first search with a dead end at <M>{r`D`}</M>. Forward chaining would have started from <M>{r`C`}</M> and <M>{r`E`}</M>, and would never have thought of <M>{r`D`}</M>. In return it might find a lot that nobody asked for.</>}
      />
    ),
  },
  {
    id: "rs-b7", band: 2, many: true,
    statement: <>CNF is an &ldquo;and&rdquo; of clauses, DNF an &ldquo;or&rdquo; of terms such as <Fo>{"P & ~Q"}</Fo>. Which are true?</>,
    options: opts(<>A formula in CNF is a tautology exactly if every clause contains some letter and also its negation.</>, <>A formula in DNF is satisfiable exactly if some term doesn&rsquo;t contain a letter and also its negation.</>, <>Every formula can be written in CNF.</>, <>Writing a formula in CNF never makes it longer.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>In a <strong>clause</strong> (an “or”) you can make everything false, unless it contains a letter and its negation. In a <strong>term</strong> (an “and”) you can make everything true, unless it contains such a pair. That makes one question easy in each form.</>}
        choices={[
          <>A clause without a pair can be made false. So each clause needs one.</>,
          <>A term without a pair can be made true. One such term is enough.</>,
          <>The recipe (arrows, “not” inwards, distribute) always works.</>,
          <><Fo>{"(A & B) | (C & D)"}</Fo> has 4 letters, and its clauses have 8.</>,
        ]}
        right="A, B, C"
        check={<>So “always true?” is easy in CNF, and “ever true?” is easy in DNF. The hard part has moved into the conversion, which can make a formula enormous.</>}
      />
    ),
  },
  {
    id: "rs-b8", band: 2,
    statement: <>There are 5 letters. In how many of the 32 rows is a clause with three different letters true? And over three letters, in how many of the 8 rows are <Fo>{"P | Q"}</Fo> and <Fo>{"~P | R"}</Fo> both true?</>,
    answer: r`28,\ \ 4`, verify: "28, 4",
    solution: (
      <Solve
        idea={<>A clause is <strong>false</strong> only if all its literals are false. That fixes the letters in it and leaves the others free. So count the rows in which it’s false, and take them away.</>}
        steps={[
          { do: <>Three letters are fixed, two are free.</>, math: r`32 - 2^2 = 28` },
          { do: <><Fo>{"P | Q"}</Fo> is false in 2 of 8 rows, and <Fo>{"~P | R"}</Fo> in 2 of 8. Can a row break both? <M>{r`P`}</M> would have to be false and true.</>, math: r`8 - 2 - 2 = 4` },
        ]}
        check={<>The longer a clause, the less it says. Three literals rule out an eighth of all rows, two a quarter, a single one half of them.</>}
      />
    ),
  },
  {
    id: "rs-c1", band: 3,
    statement: <>Some places are connected by roads. Each place gets one of two colours, and connected places must be different. For a road between <M>x</M> and <M>y</M>, that&rsquo;s two clauses: <Fo>{"x | y"}</Fo> and <Fo>{"~x | ~y"}</Fo>. How many models do the clauses have for three places, each connected with both others? And for four places connected in a ring?</>,
    hints: [<span key="1">Together, the two clauses say that <M>x</M> and <M>y</M> are opposite.</span>, <span key="2">Go once around, and turn the value round at each road. Do you come back to where you started?</span>],
    answer: r`0,\ \ 2`, verify: "0, 2",
    technique: "two clauses for each road, and odd or even decides",
    solution: (
      <Solve
        idea={<>The two clauses for a road say: <strong>different</strong> colours. So once you choose the colour of one place, all its neighbours are forced, and so on. Follow that round the ring, and see whether it fits when you come back.</>}
        steps={[
          { do: <>Three in a ring: start with colour 1, then 0, then 1. Back at the start it would have to be 0. A contradiction.</>, math: r`0` },
          { do: <>Four in a ring: 1, 0, 1, 0. It fits. There are two choices for the first place.</>, math: r`2` },
        ]}
        check={<>Resolution finds the same: from the six clauses of the triangle you can reach <M>{r`x`}</M> and also <Fo>{"~x"}</Fo>. In general, a graph can be coloured with two colours exactly if it has no ring of odd length.</>}
      />
    ),
  },
  {
    id: "rs-c2", band: 3,
    statement: <>&ldquo;Exactly one of ten letters is true.&rdquo; Say it with clauses: one that says that at least one is true, and for every two letters one that says that not both are. How many clauses is that? How many terms does the same sentence have in DNF?</>,
    hints: [<span key="1">How many pairs of letters are there?</span>, <span key="2">In DNF, each term describes one row that&rsquo;s allowed.</span>],
    answer: r`46,\ \ 10`, verify: "46, 10",
    technique: "at least one, and no two",
    solution: (
      <Solve
        idea={<>“Exactly one” is “at least one” and “at most one”. The first is a single long clause. The second is: for every <strong>pair</strong>, not both. In DNF, by contrast, you list the possible cases.</>}
        steps={[
          { do: <>One long clause, and one for each pair.</>, math: r`1 + \binom{10}{2} = 1 + 45 = 46` },
          { do: <>In DNF: one term for each letter that could be the true one.</>, math: r`10` },
        ]}
        check={<>The straight way from the truth table to CNF would give one clause for each forbidden row: <M>{r`1024 - 10 = 1014`}</M>. Clauses with only two literals rule out many rows at once, so 46 do the same job.</>}
      />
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
      <Solve
        idea={<>With exactly one plain literal in each clause, there are only <strong>facts</strong> and <strong>rules</strong>. Such a knowledge base has a simple favourite world: exactly the letters that follow are true. Test the claims with it.</>}
        choices={[
          <>Make all letters true. Then each clause has its true literal.</>,
          <>Could a rule fail in that world? Then its conditions would all follow, and so would its conclusion. So no.</>,
          <><Fo>{"P | Q"}</Fo> is true in the world of B. So one of the two is among the letters that follow.</>,
          <>In the world with all letters true, <Fo>{"~P"}</Fo> is false. So it never follows.</>,
        ]}
        right="A, B, C"
        check={<>In general, C is wrong, as you saw on the last page. Horn clauses can’t say “one of them, but I don’t know which”. That’s what makes them so quick.</>}
      />
    ),
  },
  {
    id: "rs-c4", band: 3,
    statement: <>The formula is <M>{r`(A_1 \land B_1) \lor (A_2 \land B_2) \lor \dots \lor (A_{10} \land B_{10})`}</M>, with 20 different letters. How many clauses do you get if you multiply it out into CNF? And how many clauses does the CNF of its <em>negation</em> have?</>,
    hints: [<span key="1">Each clause takes one letter from each of the ten brackets.</span>, <span key="2">For the negation, use De Morgan first. Is there still anything to multiply out?</span>],
    answer: r`1024,\ \ 10`, verify: "1024, 10",
    technique: "negate first, and the explosion is gone",
    solution: (
      <Solve
        idea={<>Multiplying out means: take one letter from each bracket. With ten brackets of two letters, count the choices. For the negation, let the “not” walk inwards first: it turns “or” into “and” and “and” into “or”.</>}
        steps={[
          { do: <>One of two letters from each of ten brackets.</>, math: r`2^{10} = 1024` },
          { do: <>The negation: every bracket must be false.</>, math: r`(\neg A_1 \lor \neg B_1) \land \dots \land (\neg A_{10} \lor \neg B_{10})`, why: <>That’s an “and” of clauses already.<MathBlock tight>{r`10`}</MathBlock></> },
        ]}
        check={<>The same formula, only negated, and 1,024 becomes 10. So before you convert, ask whether the negation is what you need. For a proof by resolution it is: you add the negation anyway.</>}
      />
    ),
  },
];
