import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { Fo } from "@/components/logicDraw";
import type { Problem } from "@/components/Practice";

// Practice set for search-and-reasoning/models-and-entailment. Recomputed in scripts/alg_cases/entail.py, from the formulas as written.
const r = String.raw;

export const ENTAILMENT_PROBLEMS: Problem[] = [
  {
    id: "en-a1", band: 1,
    statement: <>You know <Fo>{"P -> Q"}</Fo> and <Fo>{"P"}</Fo>. In how many of the four rows for <M>P</M> and <M>Q</M> are both true? And in how many of the eight rows if there&rsquo;s also a letter <M>R</M> that you know nothing about?</>,
    answer: r`1,\ \ 2`, verify: "1, 2",
    solution: (
      <Solve
        idea={<>Each row of the truth table is one <strong>possible world</strong>. What you know rules out worlds. So count the rows in which everything you know is true. Those are the worlds that are left.</>}
        steps={[
          { do: <><Fo>{"P"}</Fo> rules out the two rows with <M>{r`P`}</M> false.</> },
          { do: <>In the rows with <M>{r`P`}</M> true, <Fo>{"P -> Q"}</Fo> forces <M>{r`Q`}</M> to be true.</>, math: r`1 \text{ row: both true}` },
          { do: <>With an extra letter <M>{r`R`}</M> that nobody talks about, this row splits into two: <M>{r`R`}</M> true and <M>{r`R`}</M> false.</>, math: r`1 \cdot 2 = 2` },
        ]}
        check={<>What <strong>follows</strong> doesn’t change with the extra letter. <M>{r`Q`}</M> is true in both rows, so it follows. <M>{r`R`}</M> is true in only one of them, so it doesn’t.</>}
      />
    ),
  },
  {
    id: "en-a2", band: 1, many: true,
    statement: <>You know <Fo>{"P | Q"}</Fo> and <Fo>{"~P"}</Fo>. Which of these follow?</>,
    options: opts(<Fo>{"Q"}</Fo>, <Fo>{"P -> R"}</Fo>, <Fo>{"~Q -> R"}</Fo>, <Fo>{"R"}</Fo>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>A sentence <strong>follows</strong> if it’s true in <strong>every</strong> world that’s left. So first find those worlds. <Fo>{"P | Q"}</Fo> says that one of the two is true, and <Fo>{"~P"}</Fo> that it isn’t <M>{r`P`}</M>.</>}
        steps={[
          { do: <>So <M>{r`P`}</M> is false and <M>{r`Q`}</M> is true. <M>{r`R`}</M> is free. Two worlds are left.</>, why: <><RowTable cols="P Q R" rows="0 1 0 | 0 1 1" /></> },
        ]}
        choices={[
          <>In both worlds that are left, <M>{r`Q`}</M> is true. True in every possible world, that’s what “follows” means.</>,
          <><M>{r`P`}</M> is false, and an arrow with a false left side is true, whatever <M>{r`R`}</M> is.</>,
          <>In both worlds <M>{r`Q`}</M> is true, so <Fo>{"~Q"}</Fo> is false. An arrow with a false left side is true. So the sentence holds in every world that’s left.</>,
          <>In the first of the two worlds <M>{r`R`}</M> is false, and nothing you know rules this world out. So <M>{r`R`}</M> may be true or false, and it doesn’t follow.</>,
        ]}
        right="A, B, C"
        check={<>B and C mention a letter you’ve never heard of, and follow all the same. They follow because they claim nothing about it.</>}
      />
    ),
  },
  {
    id: "en-a3", band: 1,
    statement: <>You know <Fo>{"~(A & B)"}</Fo> and <Fo>{"A"}</Fo>. Does <Fo>{"~B"}</Fo> follow? Does <Fo>{"B -> C"}</Fo>? Does <Fo>{"C"}</Fo>? Write 1 for yes and 0 for no.</>,
    answer: r`1,\ 1,\ 0`, verify: "1, 1, 0",
    solution: (
      <Solve
        idea={<>Find the worlds that are left, and test the three sentences in them. <Fo>{"~(A & B)"}</Fo> says “not both”.</>}
        steps={[
          { do: <><M>{r`A`}</M> is true, and not both are. So <M>{r`B`}</M> must be false. <M>{r`C`}</M> is free.</>, why: <><RowTable cols="A B C" rows="1 0 0 | 1 0 1" /></> },
          { do: <><Fo>{"~B"}</Fo> is true in both worlds.</>, math: r`1` },
          { do: <><Fo>{"B -> C"}</Fo> has a false left side in both. So it’s true.</>, math: r`1` },
          { do: <><Fo>{"C"}</Fo> is false in the first.</>, math: r`0` },
        ]}
        check={<>“Doesn’t follow” doesn’t mean “is false”. <M>{r`C`}</M> may well be true. You just can’t know it from these two sentences.</>}
      />
    ),
  },
  {
    id: "en-a4", band: 1, many: true,
    statement: <>Which of these steps are always allowed?</>,
    options: opts(<>from <Fo>{"P -> Q"}</Fo> and <Fo>{"~Q"}</Fo> to <Fo>{"~P"}</Fo></>, <>from <Fo>{"P -> Q"}</Fo> and <Fo>{"Q"}</Fo> to <Fo>{"P"}</Fo></>, <>from <Fo>{"P | Q"}</Fo> and <Fo>{"~P"}</Fo> to <Fo>{"Q"}</Fo></>, <>from <Fo>{"P"}</Fo> to <Fo>{"P | Q"}</Fo></>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>A step is allowed if there’s <strong>no</strong> row in which everything before it is true and the conclusion is false. So for each step, try to build such a row.</>}
        choices={[
          <>Suppose <M>{r`P`}</M> were true. Then <M>{r`Q`}</M> would be, but it isn’t. So <M>{r`P`}</M> is false.</>,
          <><M>{r`P`}</M> false and <M>{r`Q`}</M> true: both sentences before are true, and the conclusion is false. Not allowed.</>,
          <>At least one of <M>{r`P`}</M> and <M>{r`Q`}</M> is true, and it isn’t <M>{r`P`}</M>. So it has to be <M>{r`Q`}</M>.</>,
          <>If <M>{r`P`}</M> is true, then “<M>{r`P`}</M> or <M>{r`Q`}</M>” is true as well, whatever <M>{r`Q`}</M> is. An “or” needs only one true part.</>,
        ]}
        right="A, C, D"
        check={<>B in everyday words: “If it rains, the street is wet. The street is wet. So it rains.” Or somebody has washed a car. This mistake is so common that it has a name: affirming the consequent.</>}
      />
    ),
  },
  {
    id: "en-a5", band: 1, many: true,
    statement: <>A method gets some sentences and a question, and says &ldquo;it follows&rdquo; or says nothing. It&rsquo;s <em>sound</em> if it only says so when it&rsquo;s right, and <em>complete</em> if it says so whenever it&rsquo;s right. Which are true?</>,
    options: opts(<>A method that always says &ldquo;it follows&rdquo; is complete.</>, <>A method that never says anything is sound.</>, <>A sound method finds everything that follows.</>, <>Looking through all rows of the truth table is sound and complete.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<><strong>Sound</strong>: whenever it says “it follows”, that’s right. It never claims too much. <strong>Complete</strong>: whenever something follows, it says so. It never misses anything. Two different virtues, and you can have one without the other.</>}
        choices={[
          <>It says so always, so also whenever it’s right. It misses nothing. (But it isn’t sound.)</>,
          <>It never claims anything, so it never claims anything wrong. (But it isn’t complete.)</>,
          <>That mixes the two up. A method that only knows the step from <Fo>{"P & Q"}</Fo> to <Fo>{"P"}</Fo> is sound, and it finds very little.</>,
          <>The rows are the definition of “follows”. So the answer is always right, both ways.</>,
        ]}
        right="A, B, D"
        check={<>A and B show that each property alone is cheap. It’s having both that’s worth something.</>}
      />
    ),
  },
  {
    id: "en-b1", band: 2, many: true,
    statement: <>Let <M>K</M> be what you know, and let <M>a</M>, <M>b</M> and <M>c</M> be sentences. Which are always true?</>,
    options: opts(<>If <M>a</M> follows from <M>K</M>, it still follows when you learn <M>c</M> as well.</>, <>If <M>K</M> contradicts itself, every sentence follows from it.</>, <>If <M>a</M> doesn&rsquo;t follow from <M>K</M>, then <M>{r`\neg a`}</M> does.</>, <>If <M>a</M> and <M>b</M> both follow from <M>K</M>, so does <M>{r`a \land b`}</M>.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>“Follows from <M>{r`K`}</M>” means: true in all worlds that <M>{r`K`}</M> leaves. Learning more leaves <strong>fewer</strong> worlds. Translate each statement into worlds.</>}
        choices={[
          <>Learning <M>{r`c`}</M> only removes worlds, it never adds any. <M>{r`a`}</M> was true in all the old ones, so it’s true in all that are left.</>,
          <>No world is left. So there’s none in which the sentence is false.</>,
          <>If you know nothing, neither “it’s raining” nor “it isn’t raining” follows. Some worlds say one, some the other.</>,
          <>In every world that’s left, <M>{r`a`}</M> is true and <M>{r`b`}</M> is true, so both are.</>,
        ]}
        right="A, B, D"
        check={<>By A, logic never takes a conclusion back. People do: “Tweety is a bird, so it flies”, until they hear that it’s a penguin. For that kind of reasoning you need probabilities.</>}
      />
    ),
  },
  {
    id: "en-b2", band: 2,
    statement: <>There are 16 rows. What you know, <M>K</M>, is true in 6 of them. The sentence <M>a</M> is true in 10, and it follows from <M>K</M>. In how many rows are both true? In how many is <M>a</M> true and <M>K</M> false? And in how many is <M>{r`K \to a`}</M> true?</>,
    answer: r`6,\ \ 4,\ \ 16`, verify: "6, 4, 16",
    solution: (
      <Solve
        idea={<>Picture two circles. The rows of <M>{r`K`}</M> are the small one, the rows of <M>{r`a`}</M> the large one. “<M>{r`a`}</M> follows from <M>{r`K`}</M>” means that the small circle lies completely <strong>inside</strong> the large one.</>}
        steps={[
          { do: <>Both true: that’s the whole small circle.</>, math: r`6` },
          { do: <><M>{r`a`}</M> true and <M>{r`K`}</M> false: the rest of the large one.</>, math: r`10 - 6 = 4` },
          { do: <><Fo>{"K -> a"}</Fo> is false only where <M>{r`K`}</M> is true and <M>{r`a`}</M> is false. There’s no such row.</>, math: r`16` },
        ]}
        check={<>So there are two ways to say the same thing: “<M>{r`a`}</M> follows from <M>{r`K`}</M>” and “<M>{r`K \to a`}</M> is true in all rows”. That’s useful, since the second is a question about a single formula.</>}
      />
    ),
  },
  {
    id: "en-b3", band: 2,
    statement: <>A party. If Ana comes, so does Ben. Of Ben and Cleo, exactly one comes. Cleo comes only if Ana does. How many guest lists are possible? Is it certain that Ben comes, and is it certain that Ana comes? (1 for yes, 0 for no.)</>,
    answer: r`2,\ \ 1,\ \ 0`, verify: "2, 1, 0",
    solution: (
      <Solve
        idea={<>Write the three sentences as formulas: <Fo>{"A -> B"}</Fo>, <Fo>{"~(B <-> C)"}</Fo> (exactly one of the two), and <Fo>{"C -> A"}</Fo>. Then try a case: suppose Cleo comes.</>}
        steps={[
          { do: <>If Cleo comes, Ana comes. Then Ben comes as well. But Ben and Cleo can’t both come. So Cleo stays at home.</> },
          { do: <>Exactly one of Ben and Cleo comes, so it’s Ben. Ana is free: <Fo>{"A -> B"}</Fo> is fine either way.</>, why: <><RowTable cols="Ana Ben Cleo" rows="0 1 0 | 1 1 0" /><MathBlock tight>{r`2 \text{ lists}`}</MathBlock></> },
          { do: <>Ben is in both, so it’s certain. Ana isn’t.</>, math: r`1, \quad 0` },
        ]}
        check={<>The table would have had 8 rows. Supposing something and seeing it fail took one case. It’s worth beginning with the person who has the most rules attached.</>}
      />
    ),
  },
  {
    id: "en-b4", band: 2, many: true,
    statement: <>Again, <M>K</M> is what you know. Which are always true?</>,
    options: opts(<>If <M>{r`a \lor b`}</M> follows from <M>K</M>, then <M>a</M> follows or <M>b</M> follows.</>, <>If <M>{r`a \to b`}</M> and <M>a</M> follow from <M>K</M>, so does <M>b</M>.</>, <>If <M>{r`a \land b`}</M> follows from <M>K</M>, then both <M>a</M> and <M>b</M> follow.</>, <>If <M>{r`\neg a`}</M> follows from <M>K</M>, so does <M>{r`a \to b`}</M>.</>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>Again translate: “follows” means “true in every world that’s left”. Watch for the difference between “in every world one of them is true” and “one of them is true in every world”.</>}
        choices={[
          <>Take <Fo>{"P | Q"}</Fo> as the only thing you know. In one world only <M>{r`P`}</M> is true, in another only <M>{r`Q`}</M>. Neither is true in all.</>,
          <>In every world the arrow and its left side are true. So is the right side.</>,
          <>In every world in which K holds, the “and” is true. An “and” is true only if both parts are. So each part is true in all these worlds.</>,
          <>In every world <M>{r`a`}</M> is false, and an arrow with a false left side is true.</>,
        ]}
        right="B, C, D"
        check={<>A in words: “I know that one of the two has the key” doesn’t mean that I know <strong>which</strong> one. Horn clauses, two pages on, are built so that this can’t happen.</>}
      />
    ),
  },
  {
    id: "en-b5", band: 2,
    statement: <>A knowledge base uses 20 letters. How many rows does the full truth table have? Your question and all sentences that have anything to do with it, directly or over other sentences, use only 5 of the letters. The rest can be satisfied. How many rows are enough?</>,
    answer: r`1{,}048{,}576,\ \ 32`, verify: "1048576, 32",
    solution: (
      <Solve
        idea={<>Each letter doubles the number of rows. If some sentences have nothing to do with your question, not even over other sentences, you can leave them out, as long as they don’t contradict themselves.</>}
        steps={[
          { do: <>Each letter can be true or false. With 20 letters, that’s</>, math: r`2^{20} = 1048576` },
          { do: <>The other letters make no difference. So 5 are enough.</>, math: r`2^5 = 32` },
        ]}
        check={<>Why must the rest be satisfiable? If it contradicted itself, no world would be left at all, and everything would follow. Otherwise it only multiplies each of your 32 rows by the same number of possibilities, and that doesn’t change any answer.</>}
      />
    ),
  },
  {
    id: "en-b6", band: 2,
    statement: <>You know the five sentences <Fo>{"P"}</Fo>, <Fo>{"P -> Q"}</Fo>, <Fo>{"Q -> R"}</Fo>, <Fo>{"S"}</Fo> and <Fo>{"R | S"}</Fo>. How many of them do you need at least, so that <Fo>{"R"}</Fo> follows from those alone? And so that <Fo>{"R | S"}</Fo> follows, without using this sentence itself?</>,
    answer: r`3,\ \ 1`, verify: "3, 1",
    solution: (
      <Solve
        idea={<>To show that a sentence is needed, leave it out and look for a world in which the others are true and the conclusion is false. To show that some are enough, walk the chain.</>}
        steps={[
          { do: <>For <M>{r`R`}</M>: <M>{r`P`}</M> gives <M>{r`Q`}</M>, and <M>{r`Q`}</M> gives <M>{r`R`}</M>. Three sentences: <Fo>{"P"}</Fo>, <Fo>{"P -> Q"}</Fo> and <Fo>{"Q -> R"}</Fo>.</>, math: r`3`, why: <>Without <Fo>{"P"}</Fo>, all three letters could be false. Without <Fo>{"P -> Q"}</Fo>, <M>{r`P`}</M> could be alone. Without <Fo>{"Q -> R"}</Fo>, <M>{r`R`}</M> could be missing.</> },
          { do: <>For <Fo>{"R | S"}</Fo>: the sentence <Fo>{"S"}</Fo> alone is enough.</>, math: r`1` },
        ]}
        check={<>So the fifth sentence, <Fo>{"R | S"}</Fo>, was superfluous: it follows from <Fo>{"S"}</Fo>. You could take it out of the knowledge base and lose nothing.</>}
      />
    ),
  },
  {
    id: "en-b7", band: 2, many: true,
    statement: <>Which are always true?</>,
    options: opts(<>If <M>a</M> has fewer models than <M>b</M>, then <M>b</M> follows from <M>a</M>.</>, <>If <M>b</M> follows from <M>a</M>, then <M>a</M> has at most as many models as <M>b</M>.</>, <>If <M>b</M> follows from <M>a</M>, and <M>c</M> from <M>b</M>, then <M>c</M> follows from <M>a</M>.</>, <>If <M>b</M> follows from <M>a</M>, then <M>{r`\neg a`}</M> follows from <M>{r`\neg b`}</M>.</>),
    verify: "B, C, D",
    solution: (
      <Solve
        idea={<>The <strong>models</strong> of a sentence are the rows in which it’s true. “<M>{r`b`}</M> follows from <M>{r`a`}</M>” means that the models of <M>{r`a`}</M> lie <strong>inside</strong> those of <M>{r`b`}</M>. So think of a small circle in a large one.</>}
        choices={[
          <>That only compares sizes. <Fo>{"P & Q"}</Fo> has one model and <Fo>{"~P"}</Fo> has two, but the one doesn’t lie inside the two.</>,
          <>“b follows from a” means that every model of a is also a model of b. So the models of a lie inside those of b, and there can’t be more of them.</>,
          <>The models of a lie inside those of b, and the models of b inside those of c. So the models of a lie inside those of c.</>,
          <>Whoever is outside the large circle is outside the small one too.</>,
        ]}
        right="B, C, D"
        check={<>So a <strong>stronger</strong> sentence has <strong>fewer</strong> models. The strongest of all, a contradiction, has none, and everything follows from it. The weakest, a tautology, has all.</>}
      />
    ),
  },
  {
    id: "en-b8", band: 2,
    statement: <>A game with hidden mines. A number tells you how many of the neighbouring fields hold one. One number is a 1, and its hidden neighbours are A and B. Another one is a 1 too, and its hidden neighbours are A, B and C. How many arrangements of mines in A, B and C are possible? And is there a mine in C? (1 for certainly yes, 0 for certainly no, 2 for unknown.)</>,
    answer: r`2,\ \ 0`, verify: "2, 0",
    solution: (
      <Solve
        idea={<>Each number is a sentence about mines: “exactly one of these fields holds a mine”. Use the smaller group first, and then see what it says about the larger one.</>}
        steps={[
          { do: <>First number: exactly one of A and B holds a mine.</> },
          { do: <>Second number: exactly one of A, B and C does. That one is already used up by A or B. So C is safe.</>, why: <><RowTable cols="A B C" rows="1 0 0 | 0 1 0" /><MathBlock tight>{r`2 \text{ arrangements}`}</MathBlock></> },
          { do: <>C holds no mine in either.</>, math: r`0` },
        ]}
        check={<>You can’t say where the mine <strong>is</strong>, and still you know something for certain about C. That’s what “true in all worlds left” is good for. In the real game you’d click on C next.</>}
      />
    ),
  },
  {
    id: "en-c1", band: 3,
    statement: <>There are three letters, and two sentences count as the same if they have the same truth table. How many different sentences follow from knowing nothing at all? And how many follow from a contradiction?</>,
    hints: [<span key="1">How many worlds are left in each of the two cases?</span>, <span key="2">All eight, and none. In how many tables is every remaining row true?</span>],
    answer: r`1,\ \ 256`, verify: "1, 256",
    technique: "each world left fixes one row",
    solution: (
      <Solve
        idea={<>Think of a sentence as its truth table: 8 entries, each true or false. It follows if it’s true in all worlds that are left. The entries for the other worlds are free.</>}
        steps={[
          { do: <>Knowing nothing: all 8 worlds are left. All 8 entries must be true.</>, math: r`1 \text{ table (the tautology)}` },
          { do: <>A contradiction: no world is left, so no entry is fixed.</>, math: r`2^8 = 256` },
        ]}
        check={<>In between: with <M>{r`w`}</M> worlds left, <M>{r`2^{8 - w}`}</M> sentences follow. With one world left, that’s <M>{r`2^7 = 128`}</M>, half of all: for every sentence, either it or its negation follows. The less is possible, the more you know.</>}
      />
    ),
  },
  {
    id: "en-c2", band: 3,
    statement: <>One of three people broke the window. Ana (1) says: &ldquo;It was Ben.&rdquo; Ben (2) says: &ldquo;It wasn&rsquo;t me.&rdquo; Cleo (3) says: &ldquo;It wasn&rsquo;t me.&rdquo; Exactly one of the three sentences is true. Who did it? Write the number. And how many of the sentences would be true if it had been Ana?</>,
    hints: [<span key="1">Two of the sentences are about the same person. What do you notice?</span>, <span key="2">Ana&rsquo;s and Ben&rsquo;s sentences contradict each other, so exactly one of them is true.</span>],
    answer: r`3,\ \ 2`, verify: "3, 2",
    technique: "two opposite sentences use up the one true one",
    solution: (
      <Solve
        idea={<>Look for two sentences that contradict each other: exactly one of them is true, whatever happened. “It was Ben” (Ana) and “It wasn’t me” (Ben) are such a pair.</>}
        steps={[
          { do: <>One of Ana and Ben is right. Exactly one of the three sentences is true, so that’s the one. So Cleo’s sentence is false.</> },
          { do: <>Cleo says “It wasn’t me”. False. So it was Cleo.</>, math: r`3` },
          { do: <>If it had been Ana: her sentence is false, and the other two are true.</>, math: r`2` },
        ]}
        check={<>Try all three. Ana did it: Ben and Cleo speak the truth, 2 true. Ben did it: Ana and Cleo do, 2 true. Cleo did it: only Ben does, 1 true. That fits.</>}
      />
    ),
  },
  {
    id: "en-c3", band: 3, many: true,
    statement: <><M>{r`a \to b`}</M> follows from what you know, <M>K</M>. But <M>b</M> doesn&rsquo;t. Which conclusions are certain?</>,
    hints: [<span key="1">There&rsquo;s a world left in which <M>b</M> is false. What about <M>a</M> in this world?</span>, <span key="2">What changes if you now learn <M>a</M>, or learn that <M>b</M> is false?</span>],
    options: opts(<><M>a</M> doesn&rsquo;t follow from <M>K</M>.</>, <><M>{r`\neg a`}</M> follows from <M>K</M>.</>, <>If you learn <M>a</M> as well, <M>b</M> follows.</>, <>If you learn <M>{r`\neg b`}</M> as well, <M>{r`\neg a`}</M> follows.</>),
    verify: "A, C, D",
    technique: "one world is enough to say no",
    solution: (
      <Solve
        idea={<>You know that <M>{r`a \to b`}</M> is true in every world left, and that <M>{r`b`}</M> is <strong>not</strong> true in all of them. So there’s a world with <M>{r`b`}</M> false, and by the arrow, <M>{r`a`}</M> is false there too.</>}
        choices={[
          <>Take a world in which K holds and <M>{r`b`}</M> is false. By the arrow, <M>{r`a`}</M> is false there too. One such world is enough: <M>{r`a`}</M> doesn’t follow.</>,
          <>Not certain. Know only <Fo>{"P -> Q"}</Fo>: the world with both true is still possible, so <Fo>{"~P"}</Fo> doesn’t follow.</>,
          <>If you learn <M>{r`a`}</M>, only the worlds with <M>{r`a`}</M> true are left. In each of them the arrow gives <M>{r`b`}</M>. So <M>{r`b`}</M> follows.</>,
          <>If <M>{r`b`}</M> is false, <M>{r`a`}</M> can’t be true, because the arrow would then make <M>{r`b`}</M> true. So <M>{r`\neg a`}</M> follows. That’s the arrow read backwards.</>,
        ]}
        right="A, C, D"
        check={<>C is worth remembering in the other direction too. To prove an arrow, <strong>assume</strong> its left side, and derive the right one. That’s how nearly all proofs of “if, then” begin.</>}
      />
    ),
  },
  {
    id: "en-c4", band: 3,
    statement: <>What you know leaves 12 of 32 worlds, and you want to know in which one you are. You may ask yes-or-no questions of any kind, and you get true answers. How many questions do you need in the worst case, if you ask as cleverly as possible? How many would it be if you had known nothing at the start?</>,
    hints: [<span key="1">What can a single answer do to the number of worlds at best?</span>, <span key="2">In the worst case, the larger half is left.</span>],
    answer: r`4,\ \ 5`, verify: "4, 5",
    technique: "an answer halves at best",
    solution: (
      <Solve
        idea={<>A yes-or-no question splits the worlds into two groups. The best question splits them <strong>in half</strong>, because in the worst case you’re left with the larger group. So count how often you have to halve until one is left.</>}
        steps={[
          { do: <>The best question halves what’s left each time. From 12 worlds, rounding up:</>, math: r`12 \to 6 \to 3 \to 2 \to 1 \quad\Rightarrow\quad 4` },
          { do: <>Why not 3? Three answers can tell apart at most</>, math: r`2^3 = 8 \text{ worlds}` },
          { do: <>32 is a power of 2, so it can be halved evenly.</>, math: r`2^5 = 32 \quad\Rightarrow\quad 5` },
        ]}
        check={<>In numbers: <M>{r`\log_2 12 \approx 3.6`}</M>, rounded up to 4, and <M>{r`\log_2 32 = 5`}</M>. So what you knew was worth about 1.4 questions. That’s the same way of counting as with entropy.</>}
      />
    ),
  },
];
