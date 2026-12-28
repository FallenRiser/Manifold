import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>Two measures of how mixed a group is. The <strong>error</strong>: what a majority vote gets wrong. <strong>Gini</strong>: 1 minus the sum of the squared shares, that’s the chance that two random rows have different classes.</>}
        steps={[
          { do: <>The error: the largest share is 0.5.</>, math: r`1 - 0.5 = 0.5` },
          { do: <>Gini is 1 minus the sum of the squared shares.</>, math: r`1 - (0.5^2 + 0.3^2 + 0.2^2) = 1 - (0.25 + 0.09 + 0.04) = 0.62` },
        ]}
        check={<>With three classes Gini can go up to <M>{r`1 - \frac13 \approx 0.67`}</M>. So this group isn’t far from evenly mixed. A pure group has 0 in both.</>}
      />
    ),
  },
  {
    id: "te-a2", band: 1,
    statement: <>Ten rows, 3 yes and 7 no, are split into a group of 4 (3 yes, 1 no) and a group of 6 (all no). What&rsquo;s the Gini impurity before the split, and what&rsquo;s the weighted one after it?</>,
    answer: r`0.42,\ \ 0.15`, verify: "0.42, 0.15",
    solution: (
      <Solve
        idea={<>After a split, work out Gini for each group and <strong>weight</strong> it by the group’s share of the rows. The split is good if the weighted value falls a lot. A pure group counts 0.</>}
        steps={[
          { do: <>Before the split there are 3 yes and 7 no. Take 1 minus the squared shares.</>, math: r`1 - (0.3^2 + 0.7^2) = 1 - 0.58 = 0.42` },
          { do: <>The group of 4 has 3 and 1.</>, math: r`1 - \left(\frac{9}{16} + \frac{1}{16}\right) = \frac38` },
          { do: <>The group of 6 is pure. The weighted value.</>, math: r`\frac{4}{10} \cdot \frac38 + \frac{6}{10} \cdot 0 = 0.15` },
        ]}
        check={<>For two classes Gini is <M>{r`2p(1 - p)`}</M>, and that’s quicker: <M>{r`2 \cdot 0.3 \cdot 0.7 = 0.42`}</M> and <M>{r`2 \cdot \frac34 \cdot \frac14 = \frac38`}</M>.</>}
      />
    ),
  },
  {
    id: "te-a3", band: 1, many: true,
    statement: <>Which are true about the impurity of a group?</>,
    options: opts(<>For a pure group, error, Gini and entropy are all 0.</>, <>With two classes, Gini is never more than 0.5.</>, <>With four classes, all equally frequent, the entropy is 1 bit.</>, <>With four classes, all equally frequent, Gini is 0.75.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>All three measures are 0 for a pure group and largest for an even mixture. How large the largest value is depends on the number of classes.</>}
        choices={[
          <>If the group is pure, one share is 1 and all the others are 0. Then nobody is in the minority, and each of the three measures gives 0.</>,
          <>With two classes, Gini is <M>{r`2p(1 - p)`}</M>. That’s largest at <M>{r`p = \frac12`}</M>, and there it’s <M>{r`2 \cdot \frac12 \cdot \frac12 = \frac12`}</M>.</>,
          <>The entropy is the number of yes-or-no questions you need. For four equally likely classes that’s two: <M>{r`\log_2 4 = 2`}</M> bits.</>,
          <>Gini is 1 minus the sum of the squared shares. Four shares of <M>{r`\frac14`}</M> give <M>{r`1 - 4 \cdot \frac{1}{16} = \frac34`}</M>.</>,
        ]}
        right="A, B, D"
        check={<>For C: two yes-or-no questions find one of four equally likely classes. That’s what 2 bits mean. One bit is the most you can have with <strong>two</strong> classes.</>}
      />
    ),
  },
  {
    id: "te-a4", band: 1,
    statement: <>In the training rows, a numeric column holds 3, 3, 5, 8, 8, 8, 11 and 20. How many different cuts &ldquo;smaller or larger than&rdquo; can a tree try? Another column has 5 categories without an order. In how many ways can they be divided into two groups, neither of them empty?</>,
    answer: r`4,\ \ 15`, verify: "4, 15",
    solution: (
      <Solve
        idea={<>For a numeric column only the <strong>gaps between different</strong> values matter: where exactly in a gap you cut makes no difference to the training rows. For categories, each goes left or right, and the sides have no names.</>}
        steps={[
          { do: <>Different numbers: 3, 5, 8, 11, 20.</>, math: r`5 - 1 = 4` },
          { do: <>Categories: all ways, without the two with an empty side, halved.</>, math: r`\frac{2^5 - 2}{2} = 15` },
        ]}
        check={<>With 3 categories the formula gives 3, and you can list them: one alone against the other two. With 20 categories it’s over half a million. That’s why columns with many categories are dangerous for trees.</>}
      />
    ),
  },
  {
    id: "te-a5", band: 1,
    statement: <>A leaf of a regression tree holds the targets 2, 4 and 9. What does it predict, and how large is its sum of squared errors?</>,
    answer: r`5,\ \ 26`, verify: "5, 26",
    solution: (
      <Solve
        idea={<>A leaf of a regression tree predicts one number for everybody in it. For squared errors the best one is the <strong>mean</strong>.</>}
        steps={[
          { do: <>A leaf predicts the mean of its targets.</>, math: r`\frac{2 + 4 + 9}{3} = 5` },
          { do: <>Take the mean away from each target, square, and add up.</>, math: r`(2 - 5)^2 + (4 - 5)^2 + (9 - 5)^2 = 9 + 1 + 16 = 26` },
        ]}
        check={<>Try the median, 4: <M>{r`4 + 0 + 25 = 29`}</M>. More. So for squared errors no single number beats the mean.</>}
      />
    ),
  },
  {
    id: "te-b1", band: 2,
    statement: <>Eight evenings in a café. Which column would you ask about first? Find the weighted Gini impurity after a split by <strong>sky</strong>, by <strong>day</strong> and by <strong>music</strong>, in this order.
      <RowTable cols="sky day music full" rows="sun work yes no | sun work no no | sun free no yes | rain free no yes | rain free yes yes | rain work no no | sun free no yes | rain work yes yes" accent={GREEN} /></>,
    answer: r`\tfrac7{16},\ \ \tfrac3{16},\ \ \tfrac7{15}`, verify: "7/16, 3/16, 7/15",
    solution: (
      <Solve
        idea={<>For every column: split the 8 rows by its values, count “full” yes and no in each branch, work out Gini (<M>{r`2p(1 - p)`}</M>) and weight by the size of the branch. The smallest value wins.</>}
        steps={[
          { do: <>For each column, count yes and no in both branches, and work out the Gini of each branch.</>, why: <><RowTable cols="column branch yes no gini" rows="sky sun 2 2 1/2 | sky rain 3 1 3/8 | day work 1 3 3/8 | day free 4 0 0 | music yes 2 1 4/9 | music no 3 2 12/25" /></> },
          { do: <>Sky: both branches hold half of the rows. Weight their Ginis.</>, math: r`\frac12 \cdot \frac12 + \frac12 \cdot \frac38 = \frac{7}{16}` },
          { do: <>Day: again two halves, and one of them is pure.</>, math: r`\frac12 \cdot \frac38 + \frac12 \cdot 0 = \frac{3}{16}` },
          { do: <>Music: the branches hold 3 and 5 of the 8 rows.</>, math: r`\frac38 \cdot \frac49 + \frac58 \cdot \frac{12}{25} = \frac16 + \frac{3}{10} = \frac{7}{15}` },
        ]}
        check={<>So the day comes first, by far. Before any question it’s <M>{r`2 \cdot \frac58 \cdot \frac38 = \frac{15}{32} \approx 0.469`}</M>. Music gives 0.467: it tells you next to nothing. None of the three is above the start, and none can be.</>}
      />
    ),
  },
  {
    id: "te-b2", band: 2,
    statement: <>Ten rows are sorted by a feature with the values 1 to 10. Their labels, in this order, are Y Y Y N Y N N N N Y. How many cuts are there? How many of them lie between two different labels, so that they&rsquo;re worth trying? And how many rows does the best single cut get wrong, if each side votes?</>,
    answer: r`9,\ \ 4,\ \ 2`, verify: "9, 4, 2",
    solution: (
      <Solve
        idea={<>Between 10 different values there are 9 gaps. A cut between two <strong>equal</strong> labels is never the best one, so only the changes are worth trying. For each, let both sides vote and count the mistakes.</>}
        steps={[
          { do: <>A cut lies between two neighbours. Ten rows have this many gaps:</>, math: r`9` },
          { do: <>Y Y Y N Y N N N N Y changes after 3, 4, 5 and 9.</>, math: r`4` },
          { do: <>Try them, and count the mistakes.</>, why: <><RowTable cols="after left right wrong" rows="3 YYY NYNNNNY 2 | 4 YYYN YNNNNY 3 | 5 YYYNY NNNNY 2 | 9 YYYNYNNNN Y 4" /><MathBlock tight>{r`2`}</MathBlock></> },
        ]}
        check={<>To get only one wrong, a single row would have to be out of place. Here the N at 4 and the Y at 10 both are. So 2 is the best possible.</>}
      />
    ),
  },
  {
    id: "te-b3", band: 2, many: true,
    statement: <>Which are true about information gain (with entropy)?</>,
    options: opts(<>It&rsquo;s never negative.</>, <>It&rsquo;s 0 exactly when all branches have the same class shares as the group they came from.</>, <>A column with a different value in every row reaches the largest possible gain.</>, <>If you put every training row into the table twice, all gains double.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<><strong>Information gain</strong> is the entropy before a question minus the weighted entropy after it. It measures how much a question tells you about the class, on the training rows.</>}
        choices={[
          <>The average entropy of the parts is never above that of the whole.</>,
          <>Only if every branch has the same shares is nothing learned.</>,
          <>Each branch holds a single row. Nothing is mixed any more.</>,
          <>The entropy is worked out from <strong>shares</strong>, not from numbers. If every row stands there twice, all shares stay the same, and so do all gains.</>,
        ]}
        right="A, B, C"
        check={<>C is a warning, not a recommendation: a customer number separates the training rows perfectly and says nothing about the next customer.</>}
      />
    ),
  },
  {
    id: "te-b4", band: 2,
    statement: <>A group of 16 rows has the entropy 1. Column P splits it into branches of 8, 4 and 4 rows, with an information gain of 0.5. Column Q splits it into two halves, with a gain of 0.4. Column R has a different value in each row. What are the gain ratios of P, Q and R?</>,
    answer: r`\tfrac13,\ \ 0.4,\ \ \tfrac14`, verify: "1/3, 0.4, 1/4",
    solution: (
      <Solve
        idea={<>The gain favours columns with many branches. The <strong>gain ratio</strong> divides the gain by the entropy of the <strong>branch sizes</strong>: a question with many small branches pays a high price.</>}
        steps={[
          { do: <>P: the branches have the shares <M>{r`\frac12, \frac14, \frac14`}</M>.</>, math: r`\frac{0.5}{\frac12 \cdot 1 + \frac14 \cdot 2 + \frac14 \cdot 2} = \frac{0.5}{1.5} = \frac13` },
          { do: <>Q: two halves have the entropy 1.</>, math: r`\frac{0.4}{1} = 0.4` },
          { do: <>R: 16 branches of one row. The gain is the whole entropy, 1.</>, math: r`\frac{1}{\log_2 16} = \frac14` },
        ]}
        check={<>By gain alone the order would be R, P, Q. The ratio turns it round: Q, P, R. So the customer number comes last, as it should.</>}
      />
    ),
  },
  {
    id: "te-b5", band: 2,
    statement: <>Every question in a tree has two answers. How many leaves can it have at most if no path asks more than 4 questions? How many questions does that tree contain in all? And how many does any such tree with 23 leaves contain?</>,
    answer: r`16,\ \ 15,\ \ 22`, verify: "16, 15, 22",
    solution: (
      <Solve
        idea={<>Every level doubles the number of leaves. And every question turns one leaf into two, so it adds exactly <strong>one</strong>. So leaves are always one more than questions, whatever the shape.</>}
        steps={[
          { do: <>Each question can double the number of paths. So four questions give at most</>, math: r`2^4 = 16` },
          { do: <>The questions in this tree.</>, math: r`1 + 2 + 4 + 8 = 15` },
          { do: <>Every question adds one leaf. So a tree with 23 leaves has</>, math: r`23 - 1 = 22` },
        ]}
        check={<>16 leaves and 15 questions fit the rule. Start with one leaf and no question, and add one question at a time: the difference stays 1.</>}
      />
    ),
  },
  {
    id: "te-b6", band: 2, many: true,
    statement: <>You can keep a tree small by stopping early, or by growing it fully and cutting back. Which are true?</>,
    options: opts(<>If you stop as soon as no question has a gain, you can miss two questions that only help together.</>, <>The error on the training rows tells you which subtrees to cut off.</>, <>With a price for each leaf, a higher price never makes the best tree larger.</>, <>If no two rows with the same features have different labels, a fully grown tree gets every training row right.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Stopping early is cheap, but it can’t see two steps ahead. Growing fully and cutting back sees more. For cutting back you need a measure that isn’t the training error, because that never speaks against more questions.</>}
        choices={[
          <>Think of a label that’s yes if exactly one of two switches is on. Neither alone has any gain.</>,
          <>On the training rows more questions never hurt. So you’d never cut anything.</>,
          <>The price makes leaves dearer. There’s never a reason to buy more.</>,
          <>As long as two rows in a leaf have different labels, they differ in some feature, and you can ask for it. So you can go on until every leaf is pure.</>,
        ]}
        right="A, C, D"
        check={<>For B use rows that the tree hasn’t seen, or a price for each leaf. And A is the reason why people grow first and cut afterwards.</>}
      />
    ),
  },
  {
    id: "te-b7", band: 2, many: true,
    statement: <>You change something about the training data of a tree with questions such as <M>{r`x_1 \le 7`}</M>. Which are true?</>,
    options: opts(<>If one feature is multiplied by 100, the new tree sorts the training rows into the same leaves.</>, <>If a positive feature is replaced by its logarithm, the new tree sorts the training rows into the same leaves.</>, <>If a copy of a feature is added, the best first question gets better.</>, <>Going one level deeper never makes the training error larger.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>A tree only asks “left or right of the cut?”. So what matters is the <strong>order</strong> of the values. Changes that keep the order change nothing about which groups can be cut off.</>}
        choices={[
          <>A question only asks “larger than the cut or not?” If the feature grows a hundredfold, the cut does too. The same rows go left, and the same rows go right.</>,
          <>The logarithm always rises, so it keeps the order of the values. The best cut is then between the same two rows as before.</>,
          <>The copy offers exactly the same cuts as the original. So there’s no new question, and the best one can’t get better.</>,
          <>Splitting a leaf can only help the votes in it, or leave them as they were.</>,
        ]}
        right="A, B, D"
        check={<>So trees need no scaling, unlike nearest neighbours or ridge. What they can’t do cheaply is a slanted border: that takes a staircase of cuts.</>}
      />
    ),
  },
  {
    id: "te-b8", band: 2,
    statement: <>A regression tree sees the points <M>{r`(1, 2)`}</M>, <M>{r`(2, 4)`}</M>, <M>{r`(3, 10)`}</M> and <M>{r`(4, 12)`}</M>. What&rsquo;s the sum of squared errors before any split? What&rsquo;s left after the best cut? And what does the tree then predict at <M>{r`x = 3.7`}</M>?</>,
    answer: r`68,\ \ 4,\ \ 11`, verify: "68, 4, 11",
    solution: (
      <Solve
        idea={<>For a regression tree, try each cut, predict the <strong>mean</strong> on both sides, and add the squared errors. The best cut leaves the least.</>}
        steps={[
          { do: <>Before any split, the tree predicts the mean, 7. Square the distances and add.</>, math: r`25 + 9 + 9 + 25 = 68` },
          { do: <>The cut in the middle: the means 3 and 11.</>, math: r`1 + 1 + 1 + 1 = 4` },
          { do: <>The other two cuts leave one point alone and three together.</>, math: r`\frac{104}{3} \approx 34.7` },
          { do: <>3.7 lies on the right side.</>, math: r`11` },
        ]}
        check={<>The drop can be calculated directly: <M>{r`\frac{2 \cdot 2}{4} \cdot (11 - 3)^2 = 64`}</M>, and <M>{r`68 - 64 = 4`}</M>. So a cut is good if it separates two groups with means that lie far apart.</>}
      />
    ),
  },
  {
    id: "te-c1", band: 3,
    statement: <>16 rows, 12 yes and 4 no, are split into two halves. One is all yes, the other has 4 of each. How many fewer rows does a majority vote get wrong after this split? And by how much does the weighted Gini impurity fall?</>,
    hints: [<span key="1">Who wins the vote in each group, before and after?</span>, <span key="2">&ldquo;Yes&rdquo; wins or ties everywhere. So what can the error notice?</span>],
    answer: r`0,\ \ \tfrac18`, verify: "0, 1/8",
    technique: "if the winner stays the same, the error sees nothing",
    solution: (
      <Solve
        idea={<>Compare the two measures on the same split. The <strong>error</strong> only counts who’s outvoted. <strong>Gini</strong> also notices when a group gets purer without changing the vote.</>}
        steps={[
          { do: <>Before, the vote says yes: 4 wrong. After: 0 wrong in the pure half, 4 in the other.</>, math: r`4 - 4 = 0` },
          { do: <>With two classes, Gini is <M>{r`2p(1 - p)`}</M>. Weight the two halves after the split.</>, math: r`2 \cdot \frac34 \cdot \frac14 = \frac38, \qquad \frac12 \cdot 0 + \frac12 \cdot \frac12 = \frac14`, why: <><MathBlock tight>{r`\frac38 - \frac14 = \frac18`}</MathBlock></> },
        ]}
        check={<>The split was a good one all the same: half of the rows are settled, and all the trouble is in one place, where the next question can work on it. That’s why trees are grown with Gini or entropy, not with the error.</>}
      />
    ),
  },
  {
    id: "te-c2", band: 3,
    statement: <>Three features are 0 or 1, and all 8 combinations occur equally often. The label is yes if an odd number of them is 1. What&rsquo;s the information gain of the best first question? How many leaves does the smallest tree without mistakes have?</>,
    hints: [<span key="1">Among the rows with <M>{r`x_1 = 1`}</M>, how many are yes?</span>, <span key="2">Suppose you know only two of the three features. Can you say anything about the label?</span>],
    answer: r`0,\ \ 8`, verify: "0, 8",
    technique: "as long as one switch is unknown, it's still fifty-fifty",
    solution: (
      <Solve
        idea={<>The label depends on whether the number of ones is odd. If you know only one or two of the features, the last one can still turn it either way. So a question gains <strong>nothing</strong> until all three have been asked.</>}
        steps={[
          { do: <>After the first question: half of each branch is yes.</>, math: r`0` },
          { do: <>Every path has to ask all three.</>, math: r`2^3 = 8 \text{ leaves}` },
        ]}
        check={<>After two questions without any gain, the third gains a whole bit. A rule “stop when nothing is gained” would have given up at the root, with half of the rows wrong.</>}
      />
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
      <Solve
        idea={<>The gain is as large as the whole entropy. So <strong>nothing</strong> is left after the split: every branch is pure. See what follows for the training rows, and what doesn’t follow for new ones.</>}
        choices={[
          <>The gain equals the whole entropy, so nothing is left after the question. An entropy of 0 means that each branch holds only one class.</>,
          <>A pure branch holds one class, and every class has to live somewhere.</>,
          <>Each branch holds only one class, and the vote in it names that class. So every training row gets its own label.</>,
          <>A customer number does all that and knows nothing about a new customer.</>,
        ]}
        right="A, B, C"
        check={<>A, B and C are about rows you’ve seen. D is the only one that matters in the end, and no number from the training rows can promise it.</>}
      />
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
      <Solve
        idea={<>Each tree costs “mistakes plus <M>{r`\alpha`}</M> times leaves”. With a small price large trees win, with a high price small ones. Compare two trees at a time: how many more mistakes, how many leaves saved?</>}
        steps={[
          { do: <>7 leaves against 4: 1 more mistake, 3 leaves saved.</>, math: r`0 + 7\alpha = 1 + 4\alpha \quad\Rightarrow\quad \alpha = \frac13` },
          { do: <>The single leaf must beat <strong>all</strong> others. Against 2 leaves.</>, math: r`9 + \alpha = 4 + 2\alpha \quad\Rightarrow\quad \alpha = 5` },
          { do: <>Against 4 leaves and against 7 it wins earlier.</>, math: r`\frac{9 - 1}{4 - 1} = \frac83, \qquad \frac{9 - 0}{7 - 1} = \frac32`, why: <><MathBlock tight>{r`\frac13, \qquad 5`}</MathBlock></> },
        ]}
        check={<>Between 4 and 2 leaves the change is at <M>{r`\frac{4 - 1}{4 - 2} = \frac32`}</M>. So as the price rises, the trees take turns: 7, 4, 2 and 1 leaves, with the changes at <M>{r`\frac13`}</M>, <M>{r`\frac32`}</M> and 5.</>}
      />
    ),
  },
];
