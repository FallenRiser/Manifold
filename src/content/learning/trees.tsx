import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import { RowTable } from "@/components/dbDraw";
import type { Problem } from "@/components/Practice";

// Practice set for decision-trees/by-hand. Recomputed in scripts/alg_cases/dtree.py.
const r = String.raw;
const GREEN = "var(--c-trees)";

export const TREE_PROBLEMS: Problem[] = [
  {
    id: "te-a1", band: 1,
    statement: <>A group of 10 rows has 5 of class A, 3 of class B and 2 of class C. What are its error (the share that a majority vote gets wrong) and its Gini impurity?</>,
    answer: r`0.5,\ \ 0.62`, verify: "0.5, 0.62",
    solution: (
      <>
        <MathBlock>{r`1 - 0.5 = 0.5, \qquad 1 - (0.5^2 + 0.3^2 + 0.2^2) = 1 - 0.38 = 0.62.`}</MathBlock>
        <p><strong>Check:</strong> with three classes, Gini can go up to <M>{r`1 - \tfrac13 = \tfrac23`}</M>. This group isn&rsquo;t far from evenly mixed.</p>
      </>
    ),
  },
  {
    id: "te-a2", band: 1,
    statement: <>Ten rows, 3 yes and 7 no, are split into a group of 4 (3 yes, 1 no) and a group of 6 (all no). What&rsquo;s the Gini impurity before the split, and what&rsquo;s the weighted one after it?</>,
    answer: r`0.42,\ \ 0.15`, verify: "0.42, 0.15",
    solution: (
      <>
        <MathBlock>{r`1 - (0.09 + 0.49) = 0.42, \qquad \tfrac4{10}\left(1 - \tfrac9{16} - \tfrac1{16}\right) + \tfrac6{10} \cdot 0 = 0.4 \cdot 0.375 = 0.15.`}</MathBlock>
        <p><strong>Check:</strong> for two classes Gini is <M>{r`2p(1 - p)`}</M>: <M>{r`2 \cdot 0.3 \cdot 0.7 = 0.42`}</M> and <M>{r`2 \cdot \tfrac34 \cdot \tfrac14 = \tfrac38`}</M>. That&rsquo;s quicker.</p>
      </>
    ),
  },
  {
    id: "te-a3", band: 1, many: true,
    statement: <>Which are true about the impurity of a group?</>,
    options: opts(<>For a pure group, error, Gini and entropy are all 0.</>, <>With two classes, Gini is never more than 0.5.</>, <>With four classes, all equally frequent, the entropy is 1 bit.</>, <>With four classes, all equally frequent, Gini is 0.75.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: one share is 1 and the others are 0. B: <M>{r`2p(1 - p)`}</M> is largest at <M>{r`p = \tfrac12`}</M>. D: <M>{r`1 - 4 \cdot \tfrac1{16} = \tfrac34`}</M>.</p>
        <p><strong>C</strong>: it&rsquo;s <M>{r`\log_2 4 = 2`}</M> bits. One bit is the most you can have with <em>two</em> classes.</p>
        <p><strong>Check:</strong> two yes-or-no questions find one of four equally likely classes. That&rsquo;s what 2 bits means.</p>
      </>
    ),
  },
  {
    id: "te-a4", band: 1,
    statement: <>In the training rows, a numeric column holds 3, 3, 5, 8, 8, 8, 11 and 20. How many different cuts &ldquo;smaller or larger than&rdquo; can a tree try? Another column has 5 categories without an order. In how many ways can they be divided into two groups, neither of them empty?</>,
    answer: r`4,\ \ 15`, verify: "4, 15",
    solution: (
      <>
        <p>There are 5 different numbers, so 4 gaps between them. Where exactly in a gap you cut makes no difference to the training rows.</p>
        <p>Each category goes left or right: <M>{r`2^5 = 32`}</M> ways. Two of them leave a side empty, and each of the others is counted twice, with the sides swapped: <M>{r`30/2 = 15`}</M>.</p>
        <p><strong>Check:</strong> with 3 categories the formula gives <M>{r`2^2 - 1 = 3`}</M>, and you can list them: one alone against the other two.</p>
      </>
    ),
  },
  {
    id: "te-a5", band: 1,
    statement: <>A leaf of a regression tree holds the targets 2, 4 and 9. What does it predict, and how large is its sum of squared errors?</>,
    answer: r`5,\ \ 26`, verify: "5, 26",
    solution: (
      <>
        <p>The mean is <M>{r`15/3 = 5`}</M>, and the squares are <M>{r`9 + 1 + 16 = 26`}</M>.</p>
        <p><strong>Check:</strong> predicting the median, 4, would cost <M>{r`4 + 0 + 25 = 29`}</M>. For squared errors, no single number beats the mean.</p>
      </>
    ),
  },
  {
    id: "te-b1", band: 2,
    statement: <>Eight evenings in a café. Which column would you ask about first? Find the weighted Gini impurity after a split by <strong>sky</strong>, by <strong>day</strong> and by <strong>music</strong>, in this order.
      <RowTable cols="sky day music full" rows="sun work yes no | sun work no no | sun free no yes | rain free no yes | rain free yes yes | rain work no no | sun free no yes | rain work yes yes" accent={GREEN} /></>,
    answer: r`\tfrac7{16},\ \ \tfrac3{16},\ \ \tfrac7{15}`, verify: "7/16, 3/16, 7/15",
    solution: (
      <>
        <p>Count &ldquo;full&rdquo; in each branch, yes first.</p>
        <ul>
          <li>Sky: sun 2 and 2, rain 3 and 1. <M>{r`\tfrac12 \cdot \tfrac12 + \tfrac12 \cdot \tfrac38 = \tfrac7{16}`}</M>.</li>
          <li>Day: work 1 and 3, free 4 and 0. <M>{r`\tfrac12 \cdot \tfrac38 + 0 = \tfrac3{16}`}</M>.</li>
          <li>Music: yes 2 and 1, no 3 and 2. <M>{r`\tfrac38 \cdot \tfrac49 + \tfrac58 \cdot \tfrac{12}{25} = \tfrac16 + \tfrac3{10} = \tfrac7{15}`}</M>.</li>
        </ul>
        <p>The day is best by far.</p>
        <p><strong>Check:</strong> before any question it&rsquo;s <M>{r`2 \cdot \tfrac58 \cdot \tfrac38 = \tfrac{15}{32} \approx 0.469`}</M>. Music gives 0.467, so it tells you next to nothing. None of the three is above the start, and none can be.</p>
      </>
    ),
  },
  {
    id: "te-b2", band: 2,
    statement: <>Ten rows are sorted by a feature with the values 1 to 10. Their labels, in this order, are Y Y Y N Y N N N N Y. How many cuts are there? How many of them lie between two different labels, so that they&rsquo;re worth trying? And how many rows does the best single cut get wrong, if each side votes?</>,
    answer: r`9,\ \ 4,\ \ 2`, verify: "9, 4, 2",
    solution: (
      <>
        <p>Nine gaps. The label changes after 3, 4, 5 and 9, so four of them count.</p>
        <p>Cut after 3: the left side is right, and on the right 2 Y stand against 5 N, so 2 mistakes. After 5: one N on the left and one Y on the right, also 2. After 4: one on the left and 2 on the right, so 3. After 9: 4 of 9 on the left are Y, so 4 mistakes.</p>
        <p><strong>Check:</strong> to get only one wrong, a single row would have to be out of place. Here the N at 4 and the Y at 10 both are.</p>
      </>
    ),
  },
  {
    id: "te-b3", band: 2, many: true,
    statement: <>Which are true about information gain (with entropy)?</>,
    options: opts(<>It&rsquo;s never negative.</>, <>It&rsquo;s 0 exactly when all branches have the same class shares as the group they came from.</>, <>A column with a different value in every row reaches the largest possible gain.</>, <>If you put every training row into the table twice, all gains double.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A and B: the entropy of a mixture is at least the average entropy of its parts, and equal only if the parts have the same shares. The proof on this page shows it for Gini. C: each branch holds a single row, so nothing is mixed any more, and the gain is the whole entropy.</p>
        <p><strong>D</strong>: only shares count, and they stay the same. So do all gains.</p>
        <p><strong>Check:</strong> C is a warning, not a recommendation. A customer number separates the training rows perfectly and says nothing about the next customer.</p>
      </>
    ),
  },
  {
    id: "te-b4", band: 2,
    statement: <>A group of 16 rows has the entropy 1. Column P splits it into branches of 8, 4 and 4 rows, with an information gain of 0.5. Column Q splits it into two halves, with a gain of 0.4. Column R has a different value in each row. What are the gain ratios of P, Q and R?</>,
    answer: r`\tfrac13,\ \ 0.4,\ \ \tfrac14`, verify: "1/3, 0.4, 1/4",
    solution: (
      <>
        <p>Divide each gain by the entropy of the <em>branch sizes</em>:</p>
        <MathBlock>{r`P:\ \frac{0.5}{\tfrac12 \cdot 1 + \tfrac14 \cdot 2 + \tfrac14 \cdot 2} = \frac{0.5}{1.5} = \frac13, \qquad Q:\ \frac{0.4}1 = 0.4, \qquad R:\ \frac1{\log_2 16} = \frac14.`}</MathBlock>
        <p><strong>Check:</strong> by gain alone, the order would be R, P, Q. The ratio turns it round: Q, P, R. It charges for branches.</p>
      </>
    ),
  },
  {
    id: "te-b5", band: 2,
    statement: <>Every question in a tree has two answers. How many leaves can it have at most if no path asks more than 4 questions? How many questions does that tree contain in all? And how many does any such tree with 23 leaves contain?</>,
    answer: r`16,\ \ 15,\ \ 22`, verify: "16, 15, 22",
    solution: (
      <>
        <p>Each level doubles the leaves: <M>{r`2^4 = 16`}</M>. The questions are <M>{r`1 + 2 + 4 + 8 = 15`}</M>.</p>
        <p>In general, start with one leaf. Every question turns one leaf into two, so it adds exactly one. For 23 leaves you need 22 questions, whatever the shape.</p>
        <p><strong>Check:</strong> 16 leaves and 15 questions fit the same rule.</p>
      </>
    ),
  },
  {
    id: "te-b6", band: 2, many: true,
    statement: <>You can keep a tree small by stopping early, or by growing it fully and cutting back. Which are true?</>,
    options: opts(<>If you stop as soon as no question has a gain, you can miss two questions that only help together.</>, <>The error on the training rows tells you which subtrees to cut off.</>, <>With a price for each leaf, a higher price never makes the best tree larger.</>, <>If no two rows with the same features have different labels, a fully grown tree gets every training row right.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: think of a label that&rsquo;s yes when exactly one of two switches is on. Neither switch alone has any gain. C: the price only makes leaves dearer, so there&rsquo;s never a reason to buy more of them. D: you can go on asking until every leaf is pure.</p>
        <p><strong>B</strong>: on the training rows, more questions never hurt. So by that measure you&rsquo;d never cut anything. Use rows that the tree hasn&rsquo;t seen, or a price for leaves.</p>
        <p><strong>Check:</strong> A is the reason why people grow first and cut afterwards.</p>
      </>
    ),
  },
  {
    id: "te-b7", band: 2, many: true,
    statement: <>You change something about the training data of a tree with questions such as <M>{r`x_1 \le 7`}</M>. Which are true?</>,
    options: opts(<>If one feature is multiplied by 100, the new tree sorts the training rows into the same leaves.</>, <>If a positive feature is replaced by its logarithm, the new tree sorts the training rows into the same leaves.</>, <>If a copy of a feature is added, the best first question gets better.</>, <>Going one level deeper never makes the training error larger.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A and B: a cut only asks who&rsquo;s left and who&rsquo;s right. Both changes keep the order, so the same groups can be cut off. D: splitting a leaf can only help the votes in it, or leave them as they were.</p>
        <p><strong>C</strong>: the copy offers the same cuts again. Nothing new.</p>
        <p><strong>Check:</strong> so trees need no scaling, unlike nearest neighbours or a ridge penalty. What they can&rsquo;t do cheaply is a slanted border: that takes a staircase of cuts.</p>
      </>
    ),
  },
  {
    id: "te-b8", band: 2,
    statement: <>A regression tree sees the points <M>{r`(1, 2)`}</M>, <M>{r`(2, 4)`}</M>, <M>{r`(3, 10)`}</M> and <M>{r`(4, 12)`}</M>. What&rsquo;s the sum of squared errors before any split? What&rsquo;s left after the best cut? And what does the tree then predict at <M>{r`x = 3.7`}</M>?</>,
    answer: r`68,\ \ 4,\ \ 11`, verify: "68, 4, 11",
    solution: (
      <>
        <p>The mean is 7: <M>{r`25 + 9 + 9 + 25 = 68`}</M>. The best cut is in the middle, with the means 3 and 11: <M>{r`1 + 1 + 1 + 1 = 4`}</M>. The other two cuts leave <M>{r`\tfrac{104}3 \approx 34.7`}</M> each.</p>
        <p>3.7 is on the right side, so 11.</p>
        <p><strong>Check:</strong> the drop is the sizes and the distance of the two means: <M>{r`\frac{2 \cdot 2}4 \cdot 8^2 = 64`}</M>. And <M>{r`68 - 64 = 4`}</M>.</p>
      </>
    ),
  },
  {
    id: "te-c1", band: 3,
    statement: <>16 rows, 12 yes and 4 no, are split into two halves. One is all yes, the other has 4 of each. How many fewer rows does a majority vote get wrong after this split? And by how much does the weighted Gini impurity fall?</>,
    hints: [<span key="1">Who wins the vote in each group, before and after?</span>, <span key="2">&ldquo;Yes&rdquo; wins or ties everywhere. So what can the error notice?</span>],
    answer: r`0,\ \ \tfrac18`, verify: "0, 1/8",
    technique: "if the winner stays the same, the error sees nothing",
    solution: (
      <>
        <p>Before the split, the vote says yes and gets the 4 no rows wrong. Afterwards it&rsquo;s right on the first half and wrong for 4 rows of the second. So 0 fewer.</p>
        <MathBlock>{r`2 \cdot \tfrac34 \cdot \tfrac14 - \tfrac12 \cdot \tfrac12 = \tfrac38 - \tfrac14 = \tfrac18.`}</MathBlock>
        <p><strong>Check:</strong> the split was a good one all the same. Half of the rows are settled, and all the trouble is now in one place, where the next question can work on it. That&rsquo;s why trees are grown with Gini or entropy, and not with the error.</p>
      </>
    ),
  },
  {
    id: "te-c2", band: 3,
    statement: <>Three features are 0 or 1, and all 8 combinations occur equally often. The label is yes if an odd number of them is 1. What&rsquo;s the information gain of the best first question? How many leaves does the smallest tree without mistakes have?</>,
    hints: [<span key="1">Among the rows with <M>{r`x_1 = 1`}</M>, how many are yes?</span>, <span key="2">Suppose you know only two of the three features. Can you say anything about the label?</span>],
    answer: r`0,\ \ 8`, verify: "0, 8",
    technique: "as long as one switch is unknown, it's still fifty-fifty",
    solution: (
      <>
        <p>Whatever <M>{r`x_1`}</M> is, half of the rows are yes. So the first question gains 0, and so does the second.</p>
        <p>With one feature unknown, the label can still be either. So every path has to ask all three, and that gives <M>{r`2^3 = 8`}</M> leaves with one combination each.</p>
        <p><strong>Check:</strong> after two questions without any gain, the third one gains a whole bit. A rule &ldquo;stop when nothing is gained&rdquo; would have given up at the root, with half of the rows wrong.</p>
      </>
    ),
  },
  {
    id: "te-c3", band: 3, many: true,
    statement: <>You only know one thing about a question at the root: its information gain is as large as the entropy of the whole training set. Which conclusions are safe?</>,
    hints: [<span key="1">What must the entropy after the split be?</span>, <span key="2">An average of numbers that aren&rsquo;t negative is 0 only if all of them are 0.</span>],
    options: opts(<>Every branch is pure.</>, <>There are at least as many branches as classes.</>, <>With this one question, no training row is wrong.</>, <>With this one question, no new row will be wrong.</>),
    verify: "A, B, C",
    technique: "nothing is left, so every branch is pure",
    solution: (
      <>
        <p>After the split, 0 is left. So A holds, and C follows. B: a pure branch holds one class, and every class has to live somewhere.</p>
        <p><strong>D</strong>: a customer number does all that and knows nothing about a new customer.</p>
        <p><strong>Check:</strong> A, B and C are about rows you&rsquo;ve seen. D is the only one that matters in the end, and no number from the training rows can promise it.</p>
      </>
    ),
  },
  {
    id: "te-c4", band: 3,
    statement: <>By cutting back, you get four trees. The one with 7 leaves makes 0 mistakes on the training rows, the one with 4 leaves makes 1, the one with 2 leaves makes 4, and the single leaf makes 9. Each tree costs its mistakes plus <M>{r`\alpha`}</M> for every leaf. From which <M>{r`\alpha`}</M> on is the tree with 4 leaves cheaper than the one with 7? And from which on is the single
      leaf the cheapest of all?</>,
    hints: [<span key="1">Write down the four costs. Each is a straight line in <M>{r`\alpha`}</M>.</span>, <span key="2">A smaller tree wins when what it saves in leaves is worth more than its extra mistakes.</span>],
    answer: r`\tfrac13,\ \ 5`, verify: "1/3, 5",
    technique: "extra mistakes, divided by the leaves you save",
    solution: (
      <>
        <p>From 7 to 4 leaves: 1 more mistake, 3 leaves saved. So from <M>{r`\alpha = \tfrac13`}</M> on.</p>
        <p>The single leaf has to beat all others. Against 2 leaves it has 5 more mistakes and saves 1 leaf, so <M>{r`\alpha = 5`}</M>. Against 4 leaves it would be <M>{r`\tfrac83`}</M> and against 7 it&rsquo;s <M>{r`\tfrac96`}</M>, and both come earlier.</p>
        <p><strong>Check:</strong> between 4 and 2 leaves the change is at <M>{r`\tfrac32`}</M>. So as the price rises, the trees take turns: 7, 4, 2 and 1 leaves, with the changes at <M>{r`\tfrac13`}</M>, 1.5 and 5.</p>
      </>
    ),
  },
];
