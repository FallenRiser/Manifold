import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for evaluation/by-hand. Recomputed in scripts/alg_cases/metrics.py.
const r = String.raw;

export const METRIC_PROBLEMS: Problem[] = [
  {
    id: "me-a1", band: 1,
    statement: <>A classifier has 40 true positives, 10 false positives, 20 false negatives and 30 true negatives. What are its accuracy, precision, recall and specificity?</>,
    answer: r`0.7,\ \ 0.8,\ \ \tfrac23,\ \ 0.75`, verify: "0.7, 0.8, 2/3, 0.75",
    solution: (
      <Solve
        idea={<>Four measures, each with its own question. <strong>Accuracy</strong>: which share of all is right? <strong>Precision</strong>: of the alarms, how many are right? <strong>Recall</strong>: of the positives, how many were found? <strong>Specificity</strong>: of the negatives, how many were left in peace?</>}
        steps={[
          { do: <>The four counts are 40 and 20 for the positives (found, missed), 10 and 30 for the negatives (false alarm, right).</>, math: r`\text{accuracy } \frac{40 + 30}{100} = 0.7` },
          { do: <>Of 50 alarms 40 are right.</>, math: r`\text{precision } \frac{40}{50} = 0.8` },
          { do: <>Of 60 positives 40 were found.</>, math: r`\text{recall } \frac{40}{60} = \frac23` },
          { do: <>Of 40 negatives 30 were left in peace.</>, math: r`\text{specificity } \frac{30}{40} = 0.75` },
        ]}
        check={<>The 10 false positives appear in precision and in specificity, the 20 false negatives only in recall. So always look at <strong>what stands below</strong> the line.</>}
      />
    ),
  },
  {
    id: "me-a2", band: 1,
    statement: <>What&rsquo;s <M>{r`F_1`}</M> for precision 0.5 and recall 1? And for precision 0.9 and recall 0.1?</>,
    answer: r`\tfrac23,\ \ 0.18`, verify: "2/3, 0.18",
    solution: (
      <Solve
        idea={<><M>{r`F_1`}</M> puts precision and recall into one number: twice the product, divided by the sum. It’s the harmonic mean. It’s only high if <strong>both</strong> are high.</>}
        steps={[
          { do: <><M>{r`F_1`}</M> is twice the product, divided by the sum. First with 0.5 and 1:</>, math: r`\frac{2 \cdot 0.5 \cdot 1}{0.5 + 1} = \frac{1}{1.5} = \frac23` },
          { do: <>Now with 0.9 and 0.1. The small number pulls the result down.</>, math: r`\frac{2 \cdot 0.9 \cdot 0.1}{0.9 + 0.1} = \frac{0.18}{1} = 0.18` },
        ]}
        check={<>The ordinary averages would be 0.75 and 0.5. <M>{r`F_1`}</M> stays close to the <strong>smaller</strong> of the two, and it’s never more than twice that: <M>{r`0.18 \le 0.2`}</M>.</>}
      />
    ),
  },
  {
    id: "me-a3", band: 1, many: true,
    statement: <>You test the same classifier on a table that has ten times as many negative cases, but they behave just like the old ones. Which numbers stay about the same?</>,
    options: opts(<>recall</>, <>precision</>, <>specificity</>, <>the area under the ROC curve</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>Ask for each measure which cases stand in it. If only positives or only negatives do, the mixture doesn’t matter. If both are mixed, it does.</>}
        choices={[
          <>Recall asks: of the real positives, how many were found? Only positive cases stand in it. The new cases are all negative, so it doesn’t change.</>,
          <>The alarms are a mixture: ten times as many false ones, and as many true ones as before.</>,
          <>Specificity asks: of the real negatives, how many were left in peace? There are ten times as many now, but they behave like the old ones. So the share stays about the same.</>,
          <>The ROC curve is made of recall and specificity. Each belongs to one side only.</>,
        ]}
        right="A, C, D"
        check={<>In numbers: with 80 true and 20 false alarms the precision was 0.8. With 200 false ones it’s <M>{r`\frac{80}{280} \approx 0.29`}</M>. So a precision means nothing without the share of positive cases.</>}
      />
    ),
  },
  {
    id: "me-a4", band: 1,
    statement: <>Four predictions are off by −1, 2, 0 and −3 (prediction minus truth). What are the mean absolute error, the mean squared error, and the mean error with its sign?</>,
    answer: r`1.5,\ \ 3.5,\ \ -0.5`, verify: "1.5, 3.5, -0.5",
    solution: (
      <Solve
        idea={<>Three ways to sum up errors. <strong>MAE</strong>: the mean size. <strong>MSE</strong>: the mean of the squares, so large errors count much more. <strong>Mean error</strong> with its sign: does the model aim too high or too low on the whole?</>}
        steps={[
          { do: <>The absolute error leaves out the signs.</>, math: r`\frac{1 + 2 + 0 + 3}{4} = 1.5` },
          { do: <>The squared error squares each miss, so the −3 counts most.</>, math: r`\frac{1 + 4 + 0 + 9}{4} = 3.5` },
          { do: <>With the signs kept, misses up and down cancel each other.</>, math: r`\frac{-1 + 2 + 0 - 3}{4} = -0.5` },
        ]}
        check={<>The root of 3.5 is about 1.87, more than 1.5. It always is, unless all errors have the same size. And −0.5 says: on average a bit too low.</>}
      />
    ),
  },
  {
    id: "me-a5", band: 1, many: true,
    statement: <>You raise the threshold, so that fewer cases are called positive. Which are certain?</>,
    options: opts(<>The recall doesn&rsquo;t rise.</>, <>The precision doesn&rsquo;t fall.</>, <>The specificity doesn&rsquo;t fall.</>, <>There are at least as many false negatives as before.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>With a higher threshold, some cases move from “positive” to “negative”, and none the other way. So count what can happen to the four numbers: true and false positives can only fall, the negatives can only rise.</>}
        choices={[
          <>With a higher threshold, some true positives may fall below it, but none can be added. The number of real positives stays the same. So the recall can only fall or stay.</>,
          <>Not certain. If the case with the highest score is a negative one, a very high threshold leaves only that one, and the precision is 0.</>,
          <>Some false alarms may fall below the threshold and become right negatives. None the other way round. So the specificity can only rise or stay.</>,
          <>Every true positive that falls below the threshold becomes a missed case. None of the missed cases comes back. So their number can only rise or stay.</>,
        ]}
        right="A, C, D"
        check={<>Precision usually rises. But it’s the only one of the common measures that may go either way, because both parts of its fraction change.</>}
      />
    ),
  },
  {
    id: "me-b1", band: 2,
    statement: <>Of 200 cases, 50 are positive. A classifier has the recall 0.8 and the precision 0.5. How many false positives and how many true negatives are there? What&rsquo;s its accuracy?</>,
    answer: r`40,\ \ 110,\ \ 0.75`, verify: "40, 110, 0.75",
    solution: (
      <Solve
        idea={<>Rebuild the four counts from the percentages. Begin with the <strong>recall</strong>, because it belongs to a known number (the 50 positives). Then the precision gives the false alarms.</>}
        steps={[
          { do: <>The recall is the share of the 50 positives that were found.</>, math: r`0.8 \cdot 50 = 40` },
          { do: <>Precision 0.5: as many false alarms as true ones.</>, math: r`40` },
          { do: <>The other 110 of the 150 negatives were left in peace.</>, math: r`150 - 40 = 110` },
          { do: <>Right are the found ones and those left in peace.</>, math: r`\frac{40 + 110}{200} = 0.75` },
        ]}
        check={<>The counts: 40 found, 10 missed, 40 false alarms, 110 right. Together 200. And somebody who always says “negative” also gets 0.75, with a recall of 0. The accuracy can’t tell the two apart.</>}
      />
    ),
  },
  {
    id: "me-b2", band: 2,
    statement: <>The positive cases got the scores 0.9, 0.6, 0.6 and 0.3, the negative ones 0.7, 0.6 and 0.2. What&rsquo;s the area under the ROC curve? (A tie counts one half.)</>,
    answer: r`\tfrac7{12}`, verify: "7/12",
    solution: (
      <Solve
        idea={<>The area under the ROC curve is the chance that a random positive case gets a <strong>higher score</strong> than a random negative one. So go through all pairs. A tie counts one half.</>}
        steps={[
          { do: <>For each positive score, the points against 0.7, 0.6 and 0.2.</>, why: <><RowTable cols="score 0.7 0.6 0.2 points" rows="0.9 1 1 1 3 | 0.6 0 ½ 1 1.5 | 0.6 0 ½ 1 1.5 | 0.3 0 0 1 1" /><MathBlock tight>{r`\frac{3 + 1.5 + 1.5 + 1}{4 \cdot 3} = \frac{7}{12} \approx 0.58`}</MathBlock></> },
        ]}
        check={<>Tossing coins gives 0.5, a perfect order 1. So this model is only a little better than guessing.</>}
      />
    ),
  },
  {
    id: "me-b3", band: 2, many: true,
    statement: <>Which are true about the area under the ROC curve?</>,
    options: opts(<>If you square all scores (they&rsquo;re positive), it stays the same.</>, <>If you replace every score <M>s</M> by <M>{r`1 - s`}</M>, an area of 0.2 becomes 0.8.</>, <>An area of 0.9 means that 90% of the cases are classified correctly.</>, <>If the area is 1, some threshold makes no mistakes.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The area depends only on the <strong>order</strong> of the scores. It has no threshold in it. So ask: does something change the order? And what does the number mean: a share of pairs, not of cases.</>}
        choices={[
          <>The area only asks which of two scores is higher. For positive numbers, squaring keeps the order. So no pair changes, and the area stays.</>,
          <>The area is the share of pairs in which the positive case has the higher score. With <M>{r`1 - s`}</M> every order turns round: each lost pair is won, and each won pair is lost. So 0.2 becomes <M>{r`1 - 0.2 = 0.8`}</M>.</>,
          <>It says that 90% of the <strong>pairs</strong>, one positive and one negative case, are in the right order.</>,
          <>Then all positives stand above all negatives, and you cut in between.</>,
        ]}
        right="A, B, D"
        check={<>B means that an area far below 0.5 is good news: the model knows something, only with the wrong sign. Turn the scores round.</>}
      />
    ),
  },
  {
    id: "me-b4", band: 2,
    statement: <>A classifier has <M>{r`F_1 = 0.6`}</M> and the precision 0.5. What&rsquo;s its recall? It has 30 true positives. How many false positives and false negatives does it have?</>,
    answer: r`0.75,\ \ 30,\ \ 10`, verify: "0.75, 30, 10",
    solution: (
      <Solve
        idea={<>Solve the formula for <M>{r`F_1`}</M> for the unknown recall. Then use the 30 true positives: the precision gives the number of alarms, the recall the number of positive cases.</>}
        steps={[
          { do: <>Put 0.6 and 0.5 into the formula for <M>{r`F_1`}</M>, and solve for the recall <M>{r`r`}</M>.</>, math: r`\frac{2 \cdot 0.5r}{0.5 + r} = 0.6 \quad\Rightarrow\quad r = 0.3 + 0.6r \quad\Rightarrow\quad 0.4r = 0.3 \quad\Rightarrow\quad r = 0.75` },
          { do: <>With a precision of 0.5, the 30 found ones are half of all alarms. So there were 60.</>, math: r`60 - 30 = 30 \text{ false positives}` },
          { do: <>Recall 0.75: 40 positive cases.</>, math: r`40 - 30 = 10 \text{ false negatives}` },
        ]}
        check={<>Directly from the counts: <M>{r`F_1 = \frac{2 \cdot 30}{2 \cdot 30 + 30 + 10} = \frac{60}{100}`}</M>. The true negatives never appear. So you can’t find the accuracy from this.</>}
      />
    ),
  },
  {
    id: "me-b5", band: 2,
    statement: <>Three classes have 100, 50 and 10 cases, and the classifier finds 90%, 60% and 10% of them. What&rsquo;s the macro-averaged recall, and what&rsquo;s the micro-averaged one?</>,
    answer: r`\tfrac8{15},\ \ \tfrac{121}{160}`, verify: "8/15, 121/160",
    solution: (
      <Solve
        idea={<><strong>Macro</strong>: the plain mean over the classes, one vote for each class. <strong>Micro</strong>: over all cases together, one vote for each case. If the classes have very different sizes, the two tell different stories.</>}
        steps={[
          { do: <>Macro: every class counts the same, however large it is.</>, math: r`\frac{0.9 + 0.6 + 0.1}{3} = \frac{1.6}{3} = \frac{8}{15} \approx 0.53` },
          { do: <>Micro: found are 90, 30 and 1.</>, math: r`\frac{90 + 30 + 1}{160} = \frac{121}{160} \approx 0.76` },
        ]}
        check={<>The smallest class is almost ignored by the classifier, and only the macro average shows it. For one label each, the micro recall is simply the accuracy.</>}
      />
    ),
  },
  {
    id: "me-b6", band: 2,
    statement: <>With one threshold you get 30 false alarms and miss 4 cases, with another one 10 false alarms and 9 misses. A false alarm costs 1. How much must a miss cost so that both thresholds cost the same? If a miss costs 10, how much does the better one cost?</>,
    answer: r`4,\ \ 70`, verify: "4, 70",
    solution: (
      <Solve
        idea={<>Write the total cost of each threshold: false alarms times 1 plus misses times x. Set them equal for the break-even price. Then put in 10.</>}
        steps={[
          { do: <>Write down both costs with an unknown <M>{r`x`}</M> for a miss, and set them equal.</>, math: r`30 + 4x = 10 + 9x \quad\Rightarrow\quad 20 = 5x \quad\Rightarrow\quad x = 4` },
          { do: <>If a miss costs 10, put it into both. The smaller cost wins.</>, math: r`30 + 4 \cdot 10 = 70, \qquad 10 + 9 \cdot 10 = 100`, why: <><MathBlock tight>{r`70`}</MathBlock></> },
        ]}
        check={<>The first makes 34 mistakes, the second only 19. For the accuracy the second is better, and with these costs it isn’t. So if misses are expensive, lower the threshold.</>}
      />
    ),
  },
  {
    id: "me-b7", band: 2, many: true,
    statement: <>You measure predictions of a number. Which are true?</>,
    options: opts(<>The root mean squared error is never smaller than the mean absolute error.</>, <>A single huge error moves the mean squared error more than the mean absolute error.</>, <>On new data, <M>{r`R^2`}</M> can be negative.</>, <>Among all constant predictions, the mean of the targets has the smallest mean absolute error.</>),
    verify: "A, B, C",
    solution: (
      <Solve
        idea={<>Squares make large errors count much more. That explains A and B. For the constants remember: the <strong>mean</strong> is best for squared errors, the <strong>median</strong> for absolute ones.</>}
        choices={[
          <>The mean of the squares is at least the square of the mean.</>,
          <>Take one error of 100. In the absolute measure it counts 100, in the squared one 10,000. So a single huge error pulls the squared measure up far more.</>,
          <>It compares with the mean of the targets, and you can do worse than that.</>,
          <>That’s the median. With 0, 0 and 9 the mean 3 costs <M>{r`3 + 3 + 6 = 12`}</M>, the median 0 only 9.</>,
        ]}
        right="A, B, C"
        check={<>So if you train with absolute errors, your model aims at the median. Decide which one you want before you choose the loss.</>}
      />
    ),
  },
  {
    id: "me-b8", band: 2,
    statement: <>The ROC curve of a model passes through P with a false positive rate of 0.1 and a recall of 0.6, and through Q with 0.3 and 0.9. If 20% of the cases are positive, what are the accuracies at P and at Q? For which share of positive cases are they equal?</>,
    answer: r`0.84,\ \ 0.74,\ \ 0.4`, verify: "0.84, 0.74, 0.4",
    solution: (
      <Solve
        idea={<>The accuracy is a mixture: share of positives times recall, plus share of negatives times specificity (1 minus the false positive rate). So the same point of the ROC curve gives another accuracy when the mixture changes.</>}
        steps={[
          { do: <>P: the false positive rate 0.1 means the specificity 0.9.</>, math: r`0.2 \cdot 0.6 + 0.8 \cdot 0.9 = 0.12 + 0.72 = 0.84` },
          { do: <>At Q: the recall 0.9 for the positives, and the specificity <M>{r`1 - 0.3 = 0.7`}</M> for the negatives.</>, math: r`0.2 \cdot 0.9 + 0.8 \cdot 0.7 = 0.18 + 0.56 = 0.74` },
          { do: <>Call the share of positives <M>{r`s`}</M>. From P to Q you win 0.3 of the positives and lose 0.2 of the negatives. Even, if</>, math: r`0.3s = 0.2(1 - s) \quad\Rightarrow\quad s = 0.4` },
        ]}
        check={<>At 0.4 both give 0.78: <M>{r`0.4 \cdot 0.6 + 0.6 \cdot 0.9`}</M> and <M>{r`0.4 \cdot 0.9 + 0.6 \cdot 0.7`}</M>. So a curve doesn’t have one best point. That depends on how frequent the positives are and on what mistakes cost.</>}
      />
    ),
  },
  {
    id: "me-c1", band: 3,
    statement: <>A lazy classifier says &ldquo;positive&rdquo; to everyone. What&rsquo;s its <M>{r`F_1`}</M> if a quarter of the cases are positive? For which share of positive cases does it reach <M>{r`\tfrac23`}</M>?</>,
    hints: [<span key="1">Its recall is easy. What&rsquo;s its precision?</span>, <span key="2">The precision is the share of positive cases itself. Call it <M>{r`\pi`}</M>.</span>],
    answer: r`0.4,\ \ 0.5`, verify: "0.4, 0.5",
    technique: "say yes to all: recall 1, precision is the base rate",
    solution: (
      <Solve
        idea={<>If you say “positive” to everybody, the recall is 1, and the precision is the share <M>{r`s`}</M> of positive cases. Put both into the formula for <M>{r`F_1`}</M>.</>}
        steps={[
          { do: <>Call the share of positives <M>{r`s`}</M>. If everybody is “positive”, the recall is 1 and the precision is <M>{r`s`}</M>.</>, math: r`F_1 = \frac{2s}{1 + s}` },
          { do: <>Put in a quarter.</>, math: r`\frac{2 \cdot 0.25}{1.25} = 0.4` },
          { do: <>Set it equal to <M>{r`\frac23`}</M>, multiply crosswise, and solve.</>, math: r`3 \cdot 2s = 2(1 + s) \quad\Rightarrow\quad 4s = 2 \quad\Rightarrow\quad s = \frac12` },
        ]}
        check={<>So an <M>{r`F_1`}</M> of 0.67 on balanced classes is worth nothing. Compare every score with what the laziest rule gets.</>}
      />
    ),
  },
  {
    id: "me-c2", band: 3,
    statement: <>A test only says yes or no. It says yes for 80% of the sick and for 30% of the healthy. Its ROC curve is the corner point, connected to (0, 0) and (1, 1) by straight lines. What&rsquo;s the area under it?</>,
    hints: [<span key="1">You could add up a triangle and a trapezium. Or think of pairs.</span>, <span key="2">Take a sick and a healthy person. When is the pair in the right order, and when is it a tie?</span>],
    answer: r`0.75`, verify: "0.75",
    technique: "count pairs, with one half for a tie",
    solution: (
      <Solve
        idea={<>Again count pairs: one sick, one healthy. The pair is right if the sick one gets a yes and the healthy one a no. If both get the same answer, it’s a tie and counts one half.</>}
        steps={[
          { do: <>A pair is ordered rightly if the sick one says yes and the healthy one no.</>, math: r`0.8 \cdot 0.7 = 0.56` },
          { do: <>Ties: both yes, or both no.</>, math: r`0.8 \cdot 0.3 + 0.2 \cdot 0.7 = 0.24 + 0.14 = 0.38` },
          { do: <>Ties count half.</>, math: r`0.56 + \frac12 \cdot 0.38 = 0.75` },
        ]}
        check={<>That’s the mean of recall and specificity: <M>{r`\frac{0.8 + 0.7}{2} = 0.75`}</M>. For a test that only says yes or no it always is.</>}
      />
    ),
  },
  {
    id: "me-c3", band: 3, many: true,
    statement: <>A classifier has the precision 1 and the recall <M>{r`\tfrac12`}</M>. Nothing else is known. Which are certain?</>,
    hints: [<span key="1">Write down what the two numbers say about the four counts.</span>, <span key="2">No false positives, and as many misses as hits. The true negatives can be anything.</span>],
    options: opts(<>Of the cases it calls negative, at least half really are negative.</>, <>There are as many false negatives as true positives.</>, <><M>{r`F_1 = \tfrac23`}</M></>, <>The accuracy is at least one half.</>),
    verify: "B, C, D",
    technique: "turn rates back into counts",
    solution: (
      <Solve
        idea={<>Turn the two numbers into counts. Precision 1: no false alarms. Recall <M>{r`\frac12`}</M>: as many missed as found. Call the found ones <M>{r`t`}</M>. How many negatives there are, you don’t know.</>}
        choices={[
          <>Not certain. If there are no negative cases at all, every “negative” is wrong.</>,
          <>A recall of <M>{r`\frac12`}</M> means: half of the real positives were found and half were missed. The found ones are the true positives, the missed ones the false negatives. So they’re equally many.</>,
          <>With <M>{r`t`}</M> found, 0 false alarms and <M>{r`t`}</M> missed, <M>{r`F_1 = \frac{2t}{2t + 0 + t} = \frac{2t}{3t} = \frac23`}</M>. The unknown <M>{r`t`}</M> cancels.</>,
          <>Wrong are only the <M>{r`t`}</M> misses, and there are at least <M>{r`2t`}</M> cases.</>,
        ]}
        right="B, C, D"
        check={<>D is reached exactly if all cases are positive. With many negative ones the accuracy goes towards 1, and the recall is still one half. So again accuracy hides something.</>}
      />
    ),
  },
  {
    id: "me-c4", band: 3,
    statement: <>Ten cases are ranked by their score, and there are no ties. Four of them are positive, and their places, counted from the top, add up to 14. What&rsquo;s the area under the ROC curve?</>,
    hints: [<span key="1">You don&rsquo;t know the four places. Do you need them?</span>, <span key="2">If the four were on top, their places would add up to 10. What does each step down cost?</span>],
    answer: r`\tfrac56`, verify: "5/6",
    technique: "the sum of the ranks is enough",
    solution: (
      <Solve
        idea={<>The best places for the four positives are 1, 2, 3 and 4, with the sum 10. Each step down for a positive means that one <strong>negative</strong> has got above it: one wrong pair. So the sum tells you the number of wrong pairs.</>}
        steps={[
          { do: <>Each of the 4 positives meets each of the 6 negatives.</>, math: r`4 \cdot 6 = 24` },
          { do: <>The best places would be 1, 2, 3 and 4, with the sum 10. Each place more is one lost pair.</>, math: r`14 - 10 = 4` },
          { do: <>The area is the share of the pairs that are won.</>, math: r`\frac{24 - 4}{24} = \frac56` },
        ]}
        check={<>Two examples with the sum 14: the places 1, 2, 3, 8 (four negatives above the last one) and 2, 3, 4, 5 (one above each). Both times 4 wrong pairs. So the sum of the places is all you need.</>}
      />
    ),
  },
];
