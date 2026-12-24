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
      <>
        <p><M>P</M> must be true, and then <M>Q</M> too. One row. With <M>R</M> there are two, because it can be either.</p>
        <p><strong>Check:</strong> what follows doesn&rsquo;t change with the extra letter: <M>Q</M> is true in both rows, and <M>R</M> only in one of them.</p>
      </>
    ),
  },
  {
    id: "en-a2", band: 1, many: true,
    statement: <>You know <Fo>{"P | Q"}</Fo> and <Fo>{"~P"}</Fo>. Which of these follow?</>,
    options: opts(<Fo>{"Q"}</Fo>, <Fo>{"P -> R"}</Fo>, <Fo>{"~Q -> R"}</Fo>, <Fo>{"R"}</Fo>),
    verify: "A, B, C",
    solution: (
      <>
        <p>One of the two is true, and it isn&rsquo;t <M>P</M>. So <M>Q</M> is. B: an arrow with a false left side is true, whatever <M>R</M> is. C: the same, since <Fo>{"~Q"}</Fo> is false.</p>
        <p><strong>D</strong>: nothing is known about <M>R</M>. In one of the two remaining rows it&rsquo;s false.</p>
        <p><strong>Check:</strong> B and C mention a letter that you&rsquo;ve never heard of, and follow all the same. They follow because they claim nothing about it.</p>
      </>
    ),
  },
  {
    id: "en-a3", band: 1,
    statement: <>You know <Fo>{"~(A & B)"}</Fo> and <Fo>{"A"}</Fo>. Does <Fo>{"~B"}</Fo> follow? Does <Fo>{"B -> C"}</Fo>? Does <Fo>{"C"}</Fo>? Write 1 for yes and 0 for no.</>,
    answer: r`1,\ 1,\ 0`, verify: "1, 1, 0",
    solution: (
      <>
        <p><M>A</M> is true, and not both are. So <M>B</M> is false: yes. With <M>B</M> false, the arrow is true: yes. About <M>C</M> nothing is known: no.</p>
        <p><strong>Check:</strong> two rows are left, <M>A</M> true and <M>B</M> false, with <M>C</M> either way. The first two sentences are true in both.</p>
      </>
    ),
  },
  {
    id: "en-a4", band: 1, many: true,
    statement: <>Which of these steps are always allowed?</>,
    options: opts(<>from <Fo>{"P -> Q"}</Fo> and <Fo>{"~Q"}</Fo> to <Fo>{"~P"}</Fo></>, <>from <Fo>{"P -> Q"}</Fo> and <Fo>{"Q"}</Fo> to <Fo>{"P"}</Fo></>, <>from <Fo>{"P | Q"}</Fo> and <Fo>{"~P"}</Fo> to <Fo>{"Q"}</Fo></>, <>from <Fo>{"P"}</Fo> to <Fo>{"P | Q"}</Fo></>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A is the contrapositive at work. C: one is out, so the other is left. D: if <M>P</M> is true, at least one of the two is.</p>
        <p><strong>B</strong>: <M>P</M> false and <M>Q</M> true makes both of the first sentences true, and the conclusion false. &ldquo;If it rains, the street is wet. The street is wet. So it rains.&rdquo; Or somebody washed a car.</p>
        <p><strong>Check:</strong> a step is allowed if no row makes everything before it true and what comes after it false. For B, there&rsquo;s such a row.</p>
      </>
    ),
  },
  {
    id: "en-a5", band: 1, many: true,
    statement: <>A method gets some sentences and a question, and says &ldquo;it follows&rdquo; or says nothing. It&rsquo;s <em>sound</em> if it only says so when it&rsquo;s right, and <em>complete</em> if it says so whenever it&rsquo;s right. Which are true?</>,
    options: opts(<>A method that always says &ldquo;it follows&rdquo; is complete.</>, <>A method that never says anything is sound.</>, <>A sound method finds everything that follows.</>, <>Looking through all rows of the truth table is sound and complete.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: it can&rsquo;t miss anything. B: it never says anything wrong. D: the rows <em>are</em> the definition of &ldquo;follows&rdquo;.</p>
        <p><strong>C</strong> mixes up the two. A method that only knows the step from <Fo>{"P & Q"}</Fo> to <Fo>{"P"}</Fo> is sound, and it finds very little.</p>
        <p><strong>Check:</strong> A and B show that each property alone is cheap. You want both.</p>
      </>
    ),
  },
  {
    id: "en-b1", band: 2, many: true,
    statement: <>Let <M>K</M> be what you know, and let <M>a</M>, <M>b</M> and <M>c</M> be sentences. Which are always true?</>,
    options: opts(<>If <M>a</M> follows from <M>K</M>, it still follows when you learn <M>c</M> as well.</>, <>If <M>K</M> contradicts itself, every sentence follows from it.</>, <>If <M>a</M> doesn&rsquo;t follow from <M>K</M>, then <M>{r`\neg a`}</M> does.</>, <>If <M>a</M> and <M>b</M> both follow from <M>K</M>, so does <M>{r`a \land b`}</M>.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: more knowledge leaves fewer worlds, and in all of those <M>a</M> was true already. B: there are no worlds left, so there&rsquo;s none in which the sentence is false. D: in every world left, both are true.</p>
        <p><strong>C</strong>: if you know nothing, neither &ldquo;it&rsquo;s raining&rdquo; nor &ldquo;it isn&rsquo;t&rdquo; follows.</p>
        <p><strong>Check:</strong> by A, logic never takes a conclusion back. People do: &ldquo;Tweety is a bird, so it flies&rdquo;, until they hear that it&rsquo;s a penguin. That kind of reasoning needs probabilities.</p>
      </>
    ),
  },
  {
    id: "en-b2", band: 2,
    statement: <>There are 16 rows. What you know, <M>K</M>, is true in 6 of them. The sentence <M>a</M> is true in 10, and it follows from <M>K</M>. In how many rows are both true? In how many is <M>a</M> true and <M>K</M> false? And in how many is <M>{r`K \to a`}</M> true?</>,
    answer: r`6,\ \ 4,\ \ 16`, verify: "6, 4, 16",
    solution: (
      <>
        <p>It follows, so <M>a</M> is true in all 6 rows of <M>K</M>. The other <M>{r`10 - 6 = 4`}</M> lie outside. And the arrow is never false, so it&rsquo;s true in all 16.</p>
        <p><strong>Check:</strong> picture a small circle inside a larger one, 6 inside 10. &ldquo;Follows&rdquo; means that the small one doesn&rsquo;t stick out.</p>
      </>
    ),
  },
  {
    id: "en-b3", band: 2,
    statement: <>A party. If Ana comes, so does Ben. Of Ben and Cleo, exactly one comes. Cleo comes only if Ana does. How many guest lists are possible? Is it certain that Ben comes, and is it certain that Ana comes? (1 for yes, 0 for no.)</>,
    answer: r`2,\ \ 1,\ \ 0`, verify: "2, 1, 0",
    solution: (
      <>
        <p>With <Fo>{"A -> B"}</Fo>, <Fo>{"~(B <-> C)"}</Fo> and <Fo>{"C -> A"}</Fo>: suppose Cleo comes. Then Ana comes, and then Ben, but not both of Ben and Cleo can. So Cleo stays at home, and Ben comes. Ana is free.</p>
        <p>The two lists: Ben alone, or Ana and Ben.</p>
        <p><strong>Check:</strong> &ldquo;Suppose it were so, and see it fail&rdquo; needed one case. The table would have needed eight rows.</p>
      </>
    ),
  },
  {
    id: "en-b4", band: 2, many: true,
    statement: <>Again, <M>K</M> is what you know. Which are always true?</>,
    options: opts(<>If <M>{r`a \lor b`}</M> follows from <M>K</M>, then <M>a</M> follows or <M>b</M> follows.</>, <>If <M>{r`a \to b`}</M> and <M>a</M> follow from <M>K</M>, so does <M>b</M>.</>, <>If <M>{r`a \land b`}</M> follows from <M>K</M>, then both <M>a</M> and <M>b</M> follow.</>, <>If <M>{r`\neg a`}</M> follows from <M>K</M>, so does <M>{r`a \to b`}</M>.</>),
    verify: "B, C, D",
    solution: (
      <>
        <p>B: in every world left, the arrow and its left side are true. C: a true &ldquo;and&rdquo; has two true parts. D: an arrow with a false left side is true.</p>
        <p><strong>A</strong>: from <Fo>{"P | Q"}</Fo> alone, <Fo>{"P | Q"}</Fo> follows, of course, but neither <M>P</M> nor <M>Q</M> does. One world says one, another world the other.</p>
        <p><strong>Check:</strong> &ldquo;I know that one of the two has the key&rdquo; doesn&rsquo;t mean that I know which.</p>
      </>
    ),
  },
  {
    id: "en-b5", band: 2,
    statement: <>A knowledge base uses 20 letters. How many rows does the full truth table have? Your question and all sentences that have anything to do with it, directly or over other sentences, use only 5 of the letters. The rest can be satisfied. How many rows are enough?</>,
    answer: r`1{,}048{,}576,\ \ 32`, verify: "1048576, 32",
    solution: (
      <>
        <MathBlock>{r`2^{20} = 1{,}048{,}576, \qquad 2^5 = 32.`}</MathBlock>
        <p><strong>Check:</strong> why must the rest be satisfiable? If it contradicted itself, no world would be left at all, and everything would follow. Otherwise it only multiplies every row by the same number of possibilities.</p>
      </>
    ),
  },
  {
    id: "en-b6", band: 2,
    statement: <>You know the five sentences <Fo>{"P"}</Fo>, <Fo>{"P -> Q"}</Fo>, <Fo>{"Q -> R"}</Fo>, <Fo>{"S"}</Fo> and <Fo>{"R | S"}</Fo>. How many of them do you need at least, so that <Fo>{"R"}</Fo> follows from those alone? And so that <Fo>{"R | S"}</Fo> follows, without using this sentence itself?</>,
    answer: r`3,\ \ 1`, verify: "3, 1",
    solution: (
      <>
        <p>For <M>R</M>: <M>P</M> gives <M>Q</M>, and <M>Q</M> gives <M>R</M>. Leave out any of the three, and there&rsquo;s a world without <M>R</M>.</p>
        <p>For <Fo>{"R | S"}</Fo>, the sentence <M>S</M> alone is enough.</p>
        <p><strong>Check:</strong> so <Fo>{"R | S"}</Fo> was superfluous among the five. You could take it out and lose nothing.</p>
      </>
    ),
  },
  {
    id: "en-b7", band: 2, many: true,
    statement: <>Which are always true?</>,
    options: opts(<>If <M>a</M> has fewer models than <M>b</M>, then <M>b</M> follows from <M>a</M>.</>, <>If <M>b</M> follows from <M>a</M>, then <M>a</M> has at most as many models as <M>b</M>.</>, <>If <M>b</M> follows from <M>a</M>, and <M>c</M> from <M>b</M>, then <M>c</M> follows from <M>a</M>.</>, <>If <M>b</M> follows from <M>a</M>, then <M>{r`\neg a`}</M> follows from <M>{r`\neg b`}</M>.</>),
    verify: "B, C, D",
    solution: (
      <>
        <p>&ldquo;<M>b</M> follows from <M>a</M>&rdquo; means that the models of <M>a</M> lie inside those of <M>b</M>. B and C are then clear. D: whoever is outside the large set is outside the small one too.</p>
        <p><strong>A</strong> only compares sizes. <Fo>{"P & Q"}</Fo> has one model and <Fo>{"~P"}</Fo> two, and nothing follows.</p>
        <p><strong>Check:</strong> a stronger sentence has fewer models. The strongest of all, a contradiction, has none.</p>
      </>
    ),
  },
  {
    id: "en-b8", band: 2,
    statement: <>A game with hidden mines. A number tells you how many of the neighbouring fields hold one. One number is a 1, and its hidden neighbours are A and B. Another one is a 1 too, and its hidden neighbours are A, B and C. How many arrangements of mines in A, B and C are possible? And is there a mine in C? (1 for certainly yes, 0 for certainly no, 2 for unknown.)</>,
    answer: r`2,\ \ 0`, verify: "2, 0",
    solution: (
      <>
        <p>By the first number, exactly one of A and B holds a mine. That already makes up the 1 of the second number, so C is safe. The mine is in A or in B: two arrangements.</p>
        <p><strong>Check:</strong> you can&rsquo;t say where the mine is, and still you know something for certain about C. That&rsquo;s what &ldquo;true in all worlds left&rdquo; is good for.</p>
      </>
    ),
  },
  {
    id: "en-c1", band: 3,
    statement: <>There are three letters, and two sentences count as the same if they have the same truth table. How many different sentences follow from knowing nothing at all? And how many follow from a contradiction?</>,
    hints: [<span key="1">How many worlds are left in each of the two cases?</span>, <span key="2">All eight, and none. In how many tables is every remaining row true?</span>],
    answer: r`1,\ \ 256`, verify: "1, 256",
    technique: "each world left fixes one row",
    solution: (
      <>
        <p>If you know nothing, all 8 worlds are left. A sentence follows only if it&rsquo;s true in all of them, and there&rsquo;s a single such table: the tautology. From a contradiction, no row is fixed, so all <M>{r`2^8 = 256`}</M> tables follow.</p>
        <p><strong>Check:</strong> in between: with <M>w</M> worlds left, <M>{r`2^{8 - w}`}</M> sentences follow. The less is possible, the more you know.</p>
      </>
    ),
  },
  {
    id: "en-c2", band: 3,
    statement: <>One of three people broke the window. Ana (1) says: &ldquo;It was Ben.&rdquo; Ben (2) says: &ldquo;It wasn&rsquo;t me.&rdquo; Cleo (3) says: &ldquo;It wasn&rsquo;t me.&rdquo; Exactly one of the three sentences is true. Who did it? Write the number. And how many of the sentences would be true if it had been Ana?</>,
    hints: [<span key="1">Two of the sentences are about the same person. What do you notice?</span>, <span key="2">Ana&rsquo;s and Ben&rsquo;s sentences contradict each other, so exactly one of them is true.</span>],
    answer: r`3,\ \ 2`, verify: "3, 2",
    technique: "two opposite sentences use up the one true one",
    solution: (
      <>
        <p>Either Ana or Ben is right, whatever happened. That&rsquo;s the one true sentence. So Cleo&rsquo;s is false, and it was Cleo.</p>
        <p>If it had been Ana: hers would be false, and the other two true.</p>
        <p><strong>Check:</strong> try all three. It was Ana: 2 true ones. Ben: the first and the third, 2. Cleo: only the second, 1.</p>
      </>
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
      <>
        <p>A: if <M>a</M> followed, so would <M>b</M>. C: the arrow does it. D: the same arrow, read backwards.</p>
        <p><strong>B</strong>: take <M>K</M> to be just <Fo>{"P -> Q"}</Fo>, with <M>P</M> for <M>a</M> and <M>Q</M> for <M>b</M>. The world with both true is still possible, so <Fo>{"~P"}</Fo> doesn&rsquo;t follow.</p>
        <p><strong>Check:</strong> C is worth remembering in the other direction too: to prove an arrow, assume its left side, and derive the right one.</p>
      </>
    ),
  },
  {
    id: "en-c4", band: 3,
    statement: <>What you know leaves 12 of 32 worlds, and you want to know in which one you are. You may ask yes-or-no questions of any kind, and you get true answers. How many questions do you need in the worst case, if you ask as cleverly as possible? How many would it be if you had known nothing at the start?</>,
    hints: [<span key="1">What can a single answer do to the number of worlds at best?</span>, <span key="2">In the worst case, the larger half is left.</span>],
    answer: r`4,\ \ 5`, verify: "4, 5",
    technique: "an answer halves at best",
    solution: (
      <>
        <p>12, 6, 3, 2, 1: four questions. Three can only tell apart <M>{r`2^3 = 8`}</M> worlds. From 32 it takes exactly 5.</p>
        <p><strong>Check:</strong> <M>{r`\log_2 12 \approx 3.6`}</M>, rounded up. So your knowledge was worth about 1.4 questions. That&rsquo;s the same way of counting as with entropy.</p>
      </>
    ),
  },
];
