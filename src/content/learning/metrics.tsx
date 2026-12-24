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
      <>
        <MathBlock>{r`\frac{40 + 30}{100} = 0.7, \qquad \frac{40}{40 + 10} = 0.8, \qquad \frac{40}{40 + 20} = \frac23, \qquad \frac{30}{30 + 10} = 0.75.`}</MathBlock>
        <p><strong>Check:</strong> the 10 false positives appear twice, under precision and under specificity. The 20 false negatives only appear under recall.</p>
      </>
    ),
  },
  {
    id: "me-a2", band: 1,
    statement: <>What&rsquo;s <M>{r`F_1`}</M> for precision 0.5 and recall 1? And for precision 0.9 and recall 0.1?</>,
    answer: r`\tfrac23,\ \ 0.18`, verify: "2/3, 0.18",
    solution: (
      <>
        <MathBlock>{r`\frac{2 \cdot 0.5 \cdot 1}{1.5} = \frac23, \qquad \frac{2 \cdot 0.9 \cdot 0.1}{1} = 0.18.`}</MathBlock>
        <p><strong>Check:</strong> the plain averages would be 0.75 and 0.5. <M>{r`F_1`}</M> stays close to the smaller of the two, and it&rsquo;s never more than twice that.</p>
      </>
    ),
  },
  {
    id: "me-a3", band: 1, many: true,
    statement: <>You test the same classifier on a table that has ten times as many negative cases, but they behave just like the old ones. Which numbers stay about the same?</>,
    options: opts(<>recall</>, <>precision</>, <>specificity</>, <>the area under the ROC curve</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>Recall looks at the positive cases only, specificity at the negative ones only. The ROC curve is made of these two, so its area stays as well.</p>
        <p><strong>B</strong>: there are ten times as many false positives now, and as many true ones as before. So a smaller share of the alarms is right.</p>
        <p><strong>Check:</strong> with 80 true and 20 false alarms, the precision was 0.8. With 200 false ones it&rsquo;s <M>{r`\tfrac{80}{280} \approx 0.29`}</M>.</p>
      </>
    ),
  },
  {
    id: "me-a4", band: 1,
    statement: <>Four predictions are off by −1, 2, 0 and −3 (prediction minus truth). What are the mean absolute error, the mean squared error, and the mean error with its sign?</>,
    answer: r`1.5,\ \ 3.5,\ \ -0.5`, verify: "1.5, 3.5, -0.5",
    solution: (
      <>
        <MathBlock>{r`\frac{1 + 2 + 0 + 3}4 = 1.5, \qquad \frac{1 + 4 + 0 + 9}4 = 3.5, \qquad \frac{-1 + 2 + 0 - 3}4 = -0.5.`}</MathBlock>
        <p><strong>Check:</strong> the root of 3.5 is about 1.87, more than 1.5. It always is, unless all errors have the same size.</p>
      </>
    ),
  },
  {
    id: "me-a5", band: 1, many: true,
    statement: <>You raise the threshold, so that fewer cases are called positive. Which are certain?</>,
    options: opts(<>The recall doesn&rsquo;t rise.</>, <>The precision doesn&rsquo;t fall.</>, <>The specificity doesn&rsquo;t fall.</>, <>There are at least as many false negatives as before.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>Every case that changes goes from &ldquo;positive&rdquo; to &ldquo;negative&rdquo;. A and D: some of them may be true positives, and those become false negatives. C: some may be false positives, and those become true negatives.</p>
        <p><strong>B</strong>: if the case with the highest score is a negative one, a very high threshold leaves only that one, and the precision is 0.</p>
        <p><strong>Check:</strong> precision usually rises. But it&rsquo;s the only one of the common numbers that may go either way, because both parts of the fraction change.</p>
      </>
    ),
  },
  {
    id: "me-b1", band: 2,
    statement: <>Of 200 cases, 50 are positive. A classifier has the recall 0.8 and the precision 0.5. How many false positives and how many true negatives are there? What&rsquo;s its accuracy?</>,
    answer: r`40,\ \ 110,\ \ 0.75`, verify: "40, 110, 0.75",
    solution: (
      <>
        <p>Recall first: <M>{r`0.8 \cdot 50 = 40`}</M> true positives and 10 false negatives. Precision 0.5 means as many false alarms as true ones, so 40. The other <M>{r`150 - 40 = 110`}</M> are true negatives.</p>
        <MathBlock>{r`\frac{40 + 110}{200} = 0.75.`}</MathBlock>
        <p><strong>Check:</strong> somebody who always says &ldquo;negative&rdquo; also gets 0.75, with a recall of 0. The accuracy can&rsquo;t tell the two apart.</p>
      </>
    ),
  },
  {
    id: "me-b2", band: 2,
    statement: <>The positive cases got the scores 0.9, 0.6, 0.6 and 0.3, the negative ones 0.7, 0.6 and 0.2. What&rsquo;s the area under the ROC curve? (A tie counts one half.)</>,
    answer: r`\tfrac7{12}`, verify: "7/12",
    solution: (
      <>
        <p>There are <M>{r`4 \cdot 3 = 12`}</M> pairs. The 0.9 beats all three. Each 0.6 beats 0.2, ties with 0.6 and loses to 0.7: 1.5. The 0.3 beats only 0.2.</p>
        <MathBlock>{r`\frac{3 + 1.5 + 1.5 + 1}{12} = \frac7{12} \approx 0.58.`}</MathBlock>
        <p><strong>Check:</strong> tossing coins gives 0.5. This model is only a little better.</p>
      </>
    ),
  },
  {
    id: "me-b3", band: 2, many: true,
    statement: <>Which are true about the area under the ROC curve?</>,
    options: opts(<>If you square all scores (they&rsquo;re positive), it stays the same.</>, <>If you replace every score <M>s</M> by <M>{r`1 - s`}</M>, an area of 0.2 becomes 0.8.</>, <>An area of 0.9 means that 90% of the cases are classified correctly.</>, <>If the area is 1, some threshold makes no mistakes.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: squaring keeps the order, and only the order counts. B: every pair is turned round. D: then every positive case stands above every negative one, and you cut in between.</p>
        <p><strong>C</strong>: the area doesn&rsquo;t belong to any threshold. It says that 90% of the <em>pairs</em>, one positive and one negative case, are in the right order.</p>
        <p><strong>Check:</strong> B says that an area far below 0.5 is good news. The model knows something, only with the wrong sign.</p>
      </>
    ),
  },
  {
    id: "me-b4", band: 2,
    statement: <>A classifier has <M>{r`F_1 = 0.6`}</M> and the precision 0.5. What&rsquo;s its recall? It has 30 true positives. How many false positives and false negatives does it have?</>,
    answer: r`0.75,\ \ 30,\ \ 10`, verify: "0.75, 30, 10",
    solution: (
      <>
        <MathBlock>{r`\frac{2 \cdot 0.5\,r}{0.5 + r} = 0.6 \;\Rightarrow\; r = 0.3 + 0.6r \;\Rightarrow\; r = 0.75.`}</MathBlock>
        <p>Precision 0.5: 60 alarms, so 30 false ones. Recall 0.75: 40 positive cases, so 10 were missed.</p>
        <p><strong>Check:</strong> from the counts, <M>{r`F_1 = \frac{2 \cdot 30}{2 \cdot 30 + 30 + 10} = \frac{60}{100}`}</M>. The number of true negatives never appears. You can&rsquo;t find the accuracy from this.</p>
      </>
    ),
  },
  {
    id: "me-b5", band: 2,
    statement: <>Three classes have 100, 50 and 10 cases, and the classifier finds 90%, 60% and 10% of them. What&rsquo;s the macro-averaged recall, and what&rsquo;s the micro-averaged one?</>,
    answer: r`\tfrac8{15},\ \ \tfrac{121}{160}`, verify: "8/15, 121/160",
    solution: (
      <>
        <MathBlock>{r`\frac{0.9 + 0.6 + 0.1}3 = \frac8{15} \approx 0.53, \qquad \frac{90 + 30 + 1}{160} = \frac{121}{160} \approx 0.76.`}</MathBlock>
        <p><strong>Check:</strong> macro gives each class one vote, micro gives each case one vote. The smallest class is almost ignored by the classifier, and only the macro average shows it.</p>
      </>
    ),
  },
  {
    id: "me-b6", band: 2,
    statement: <>With one threshold you get 30 false alarms and miss 4 cases, with another one 10 false alarms and 9 misses. A false alarm costs 1. How much must a miss cost so that both thresholds cost the same? If a miss costs 10, how much does the better one cost?</>,
    answer: r`4,\ \ 70`, verify: "4, 70",
    solution: (
      <>
        <MathBlock>{r`30 + 4x = 10 + 9x \;\Rightarrow\; x = 4, \qquad 30 + 4 \cdot 10 = 70 \ \text{ against }\ 10 + 9 \cdot 10 = 100.`}</MathBlock>
        <p><strong>Check:</strong> the first one makes 34 mistakes and the second only 19. For the accuracy the second is better, and with these costs it isn&rsquo;t. If misses are expensive, lower the threshold.</p>
      </>
    ),
  },
  {
    id: "me-b7", band: 2, many: true,
    statement: <>You measure predictions of a number. Which are true?</>,
    options: opts(<>The root mean squared error is never smaller than the mean absolute error.</>, <>A single huge error moves the mean squared error more than the mean absolute error.</>, <>On new data, <M>{r`R^2`}</M> can be negative.</>, <>Among all constant predictions, the mean of the targets has the smallest mean absolute error.</>),
    verify: "A, B, C",
    solution: (
      <>
        <p>A: the mean of the squares is at least the square of the mean. B: an error of 100 counts 10,000 there. C: it compares with the mean of the targets, and you can do worse than that.</p>
        <p><strong>D</strong>: for absolute errors it&rsquo;s the median. With the targets 0, 0 and 9, the mean 3 costs <M>{r`3 + 3 + 6 = 12`}</M>, the median 0 only 9.</p>
        <p><strong>Check:</strong> so if you train with absolute errors, your model aims at the median. Decide which one you want before you choose the loss.</p>
      </>
    ),
  },
  {
    id: "me-b8", band: 2,
    statement: <>The ROC curve of a model passes through P with a false positive rate of 0.1 and a recall of 0.6, and through Q with 0.3 and 0.9. If 20% of the cases are positive, what are the accuracies at P and at Q? For which share of positive cases are they equal?</>,
    answer: r`0.84,\ \ 0.74,\ \ 0.4`, verify: "0.84, 0.74, 0.4",
    solution: (
      <>
        <MathBlock>{r`P:\ 0.2 \cdot 0.6 + 0.8 \cdot 0.9 = 0.84, \qquad Q:\ 0.2 \cdot 0.9 + 0.8 \cdot 0.7 = 0.74.`}</MathBlock>
        <p>In general, going from P to Q wins 0.3 of the positive cases and loses 0.2 of the negative ones. With the share <M>{r`\pi`}</M>, that&rsquo;s even for <M>{r`0.3\pi = 0.2(1 - \pi)`}</M>, so <M>{r`\pi = 0.4`}</M>.</p>
        <p><strong>Check:</strong> at 0.4 both have 0.78. So one curve doesn&rsquo;t have one best point. That depends on how frequent the positive cases are, and on what the mistakes cost.</p>
      </>
    ),
  },
  {
    id: "me-c1", band: 3,
    statement: <>A lazy classifier says &ldquo;positive&rdquo; to everyone. What&rsquo;s its <M>{r`F_1`}</M> if a quarter of the cases are positive? For which share of positive cases does it reach <M>{r`\tfrac23`}</M>?</>,
    hints: [<span key="1">Its recall is easy. What&rsquo;s its precision?</span>, <span key="2">The precision is the share of positive cases itself. Call it <M>{r`\pi`}</M>.</span>],
    answer: r`0.4,\ \ 0.5`, verify: "0.4, 0.5",
    technique: "say yes to all: recall 1, precision is the base rate",
    solution: (
      <>
        <MathBlock>{r`F_1 = \frac{2\pi}{1 + \pi}: \qquad \pi = \tfrac14:\ \ \frac{1/2}{5/4} = 0.4, \qquad \frac{2\pi}{1 + \pi} = \frac23 \;\Rightarrow\; 6\pi = 2 + 2\pi, \ \ \pi = \tfrac12.`}</MathBlock>
        <p><strong>Check:</strong> so an <M>{r`F_1`}</M> of 0.67 on balanced classes is worth nothing. Compare every score with what the laziest rule gets.</p>
      </>
    ),
  },
  {
    id: "me-c2", band: 3,
    statement: <>A test only says yes or no. It says yes for 80% of the sick and for 30% of the healthy. Its ROC curve is the corner point, connected to (0, 0) and (1, 1) by straight lines. What&rsquo;s the area under it?</>,
    hints: [<span key="1">You could add up a triangle and a trapezium. Or think of pairs.</span>, <span key="2">Take a sick and a healthy person. When is the pair in the right order, and when is it a tie?</span>],
    answer: r`0.75`, verify: "0.75",
    technique: "count pairs, with one half for a tie",
    solution: (
      <>
        <p>The pair is right if the sick one gets a yes and the healthy one a no: <M>{r`0.8 \cdot 0.7 = 0.56`}</M>. It&rsquo;s a tie if both get the same answer: <M>{r`0.8 \cdot 0.3 + 0.2 \cdot 0.7 = 0.38`}</M>.</p>
        <MathBlock>{r`0.56 + \tfrac12 \cdot 0.38 = 0.75.`}</MathBlock>
        <p><strong>Check:</strong> that&rsquo;s the mean of recall and specificity, <M>{r`\tfrac12(0.8 + 0.7)`}</M>. For a yes-or-no test it always is.</p>
      </>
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
      <>
        <p>Let there be <M>t</M> true positives. Then there are 0 false positives and <M>t</M> false negatives, and that&rsquo;s B. C: <M>{r`\frac{2t}{2t + 0 + t} = \tfrac23`}</M>. D: only the <M>t</M> misses are wrong, and there are at least <M>{r`2t`}</M> cases.</p>
        <p><strong>A</strong>: if there are no negative cases at all, every &ldquo;negative&rdquo; is wrong.</p>
        <p><strong>Check:</strong> D is reached exactly when all cases are positive. With many negative ones, the accuracy goes towards 1, and the recall is still one half.</p>
      </>
    ),
  },
  {
    id: "me-c4", band: 3,
    statement: <>Ten cases are ranked by their score, and there are no ties. Four of them are positive, and their places, counted from the top, add up to 14. What&rsquo;s the area under the ROC curve?</>,
    hints: [<span key="1">You don&rsquo;t know the four places. Do you need them?</span>, <span key="2">If the four were on top, their places would add up to 10. What does each step down cost?</span>],
    answer: r`\tfrac56`, verify: "5/6",
    technique: "the sum of the ranks is enough",
    solution: (
      <>
        <p>At best the places are 1, 2, 3 and 4, with the sum 10, and all <M>{r`4 \cdot 6 = 24`}</M> pairs are right. Each step down for a positive case means that one negative case has got above it, so one pair is wrong. The sum is 4 larger, so 4 pairs are wrong:</p>
        <MathBlock>{r`\frac{24 - 4}{24} = \frac56.`}</MathBlock>
        <p><strong>Check:</strong> try the places 1, 2, 3 and 8: four negative cases stand above the last one. Or 2, 3, 4 and 5: one above each. Both times 4 wrong pairs.</p>
      </>
    ),
  },
];
