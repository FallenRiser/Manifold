import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for logistic-regression/by-hand. Recomputed in scripts/alg_cases/logit.py.
const r = String.raw;

export const LOGISTIC_PROBLEMS: Problem[] = [
  {
    id: "lo-a1", band: 1,
    statement: <>What are the odds of something with the probability 0.75? And what&rsquo;s the probability of something with the odds <M>{r`\tfrac14`}</M>?</>,
    answer: r`3,\ \ 0.2`, verify: "3, 0.2",
    solution: (
      <>
        <MathBlock>{r`\frac{0.75}{0.25} = 3, \qquad \frac{1/4}{1 + 1/4} = \frac15 = 0.2.`}</MathBlock>
        <p><strong>Check:</strong> odds of 3 mean three times yes for each no, so 3 out of 4. Odds of <M>{r`\tfrac14`}</M> mean one yes for four no, so 1 out of 5. Not 1 out of 4.</p>
      </>
    ),
  },
  {
    id: "lo-a2", band: 1,
    statement: <>A model gives the log odds <M>{r`\ln 9`}</M> for one customer and <M>{r`-\ln 9`}</M> for another. What are the two probabilities?</>,
    answer: r`0.9,\ \ 0.1`, verify: "0.9, 0.1",
    solution: (
      <>
        <p>The odds are <M>{r`e^{\ln 9} = 9`}</M> and <M>{r`e^{-\ln 9} = \tfrac19`}</M>:</p>
        <MathBlock>{r`\frac{9}{10} = 0.9, \qquad \frac{1/9}{10/9} = 0.1.`}</MathBlock>
        <p><strong>Check:</strong> turning the sign of the log odds swaps yes and no. So the two probabilities add up to 1.</p>
      </>
    ),
  },
  {
    id: "lo-a3", band: 1, many: true,
    statement: <>Let <M>{r`\sigma(z) = \frac1{1 + e^{-z}}`}</M>. Which are true?</>,
    options: opts(<M>{r`\sigma(0) = \tfrac12`}</M>, <><M>{r`\sigma(-z) = 1 - \sigma(z)`}</M> for every <M>z</M></>, <><M>{r`\sigma(2z) = 2\sigma(z)`}</M> for every <M>z</M></>, <><M>{r`\sigma`}</M> is steepest at <M>{r`z = 0`}</M>.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: <M>{r`e^0 = 1`}</M>. B: multiply <M>{r`\frac1{1 + e^z}`}</M> above and below by <M>{r`e^{-z}`}</M>, and you get <M>{r`\frac{e^{-z}}{1 + e^{-z}} = 1 - \sigma(z)`}</M>. D: the slope is <M>{r`\sigma(1 - \sigma)`}</M>, and a product of two numbers with the
          sum 1 is largest when both are <M>{r`\tfrac12`}</M>.</p>
        <p><strong>C</strong>: at <M>{r`z = 0`}</M> it would say <M>{r`\tfrac12 = 1`}</M>.</p>
        <p><strong>Check:</strong> for D, the largest slope is <M>{r`\tfrac14`}</M>. So one more unit of a feature with the weight <M>w</M> never changes the probability by more than <M>{r`w/4`}</M>.</p>
      </>
    ),
  },
  {
    id: "lo-a4", band: 1,
    statement: <>A model predicts the probability of &ldquo;yes&rdquo;. In the first case it says 0.5, and the answer is yes. In the second it says 0.75, and the answer is no. How large is the log loss of each case, as a multiple of <M>{r`\ln 2`}</M>?</>,
    answer: r`1,\ \ 2`, verify: "1, 2",
    solution: (
      <>
        <p>The loss is minus the logarithm of the probability given to what really happened. That&rsquo;s 0.5 in the first case and <M>{r`1 - 0.75 = 0.25`}</M> in the second:</p>
        <MathBlock>{r`-\ln\tfrac12 = \ln 2, \qquad -\ln\tfrac14 = 2\ln 2.`}</MathBlock>
        <p><strong>Check:</strong> being wrong with 0.75 costs twice as much as not knowing. With 0.99 it would be <M>{r`\ln 100`}</M>, more than six times as much.</p>
      </>
    ),
  },
  {
    id: "lo-a5", band: 1, many: true,
    statement: <>A feature has the weight 0.7 in a logistic regression, and <M>{r`e^{0.7} \approx 2`}</M>. All other features stay the same. Which are true?</>,
    options: opts(<>One unit more roughly doubles the odds.</>, <>One unit more raises the probability by 0.7.</>, <>Two units more multiply the odds by about 4.</>, <>From a probability of 0.5, one unit more leads to about 0.67.</>),
    verify: "A, C, D",
    solution: (
      <>
        <p>A: the log odds rise by 0.7, so the odds are multiplied by <M>{r`e^{0.7}`}</M>. C: twice in a row, <M>{r`2 \cdot 2`}</M>. D: the odds go from 1 to 2, and that&rsquo;s <M>{r`\tfrac23`}</M>.</p>
        <p><strong>B</strong>: it&rsquo;s the <em>log odds</em> that rise by 0.7. From 0.5 the probability rises by only 0.17.</p>
        <p><strong>Check:</strong> from a probability of 0.95 the odds go from 19 to 38, and the probability to 0.974. The same weight now brings 0.024.</p>
      </>
    ),
  },
  {
    id: "lo-b1", band: 2,
    statement: <>The log odds that a tyre fails are <M>{r`-2\ln 3 + x\ln 3`}</M> after <M>x</M> years. What&rsquo;s the probability after 1 year? After how many years is it 0.9?</>,
    answer: r`0.25,\ \ 4`, verify: "0.25, 4",
    solution: (
      <>
        <p>Take the exponential at once: the odds are <M>{r`3^{x - 2}`}</M>.</p>
        <MathBlock>{r`x = 1:\ \ \tfrac13 \to \tfrac{1/3}{4/3} = 0.25, \qquad 3^{x - 2} = 9 \;\Rightarrow\; x = 4.`}</MathBlock>
        <p><strong>Check:</strong> year by year the odds are <M>{r`\tfrac19, \tfrac13, 1, 3, 9`}</M>, times 3 each year. At <M>{r`x = 2`}</M> it&rsquo;s one half.</p>
      </>
    ),
  },
  {
    id: "lo-b2", band: 2,
    statement: <>Of 100 customers whose last bill was fine, 25 leave. Of 100 with a problem on it, 60 leave. You fit a logistic regression with an intercept <M>b</M> and one feature <M>x</M>, which is 1 if there was a problem and 0 if there wasn&rsquo;t. Find <M>{r`e^b`}</M> and <M>{r`e^w`}</M>.</>,
    answer: r`\tfrac13,\ \ \tfrac92`, verify: "1/3, 9/2",
    solution: (
      <>
        <p>There are only two places on the <M>x</M> axis, so the model can hit both shares exactly. The odds are</p>
        <MathBlock>{r`x = 0:\ \ \tfrac{25}{75} = \tfrac13 = e^b, \qquad x = 1:\ \ \tfrac{60}{40} = \tfrac32 = e^{b + w} \;\Rightarrow\; e^w = \tfrac{3/2}{1/3} = \tfrac92.`}</MathBlock>
        <p><strong>Check:</strong> the probability went from 0.25 to 0.6, which is 2.4 times as much, and the odds grew 4.5 times. That&rsquo;s the <em>odds ratio</em>. Don&rsquo;t report it as &ldquo;4.5 times as likely&rdquo;.</p>
      </>
    ),
  },
  {
    id: "lo-b3", band: 2, many: true,
    statement: <>You multiply all weights and the intercept of a logistic regression by 2. Which are true?</>,
    options: opts(<>The boundary, where the probability is 0.5, stays where it is.</>, <>Every probability other than 0.5 moves further away from 0.5.</>, <>The log loss on the training rows always falls.</>, <>With the threshold 0.5, every case gets the same label as before.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>All log odds are doubled. A and D: their sign stays the same, and 0 stays 0. B: the log odds move away from 0.</p>
        <p><strong>C</strong>: cases on the right side get cheaper, and cases on the wrong side get more expensive. If the weights were the best ones already, every change makes the loss larger.</p>
        <p><strong>Check:</strong> so the <em>direction</em> of the weights sets the boundary, and their <em>length</em> says how sure the model is.</p>
      </>
    ),
  },
  {
    id: "lo-b4", band: 2,
    statement: <>The odds that a message is spam are <M>{r`\tfrac14 \cdot 2^x`}</M>, where <M>x</M> counts the suspicious words. From which <M>x</M> on do you call it spam if the threshold is 0.5? And if it&rsquo;s 0.8?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <>
        <p>Turn the threshold into odds: 0.5 is 1, and 0.8 is <M>{r`\tfrac{0.8}{0.2} = 4`}</M>.</p>
        <MathBlock>{r`\tfrac14 \cdot 2^x \ge 1 \;\Rightarrow\; x \ge 2, \qquad \tfrac14 \cdot 2^x \ge 4 \;\Rightarrow\; x \ge 4.`}</MathBlock>
        <p><strong>Check:</strong> the weights didn&rsquo;t change, only the place of the cut. In log odds, it moves from 0 to <M>{r`\ln 4`}</M>, which is two steps of <M>{r`\ln 2`}</M>.</p>
      </>
    ),
  },
  {
    id: "lo-b5", band: 2,
    statement: <>Start with <M>{r`\mathbf w = (0, 0)`}</M> and <M>{r`b = 0`}</M>. The first case is <M>{r`\mathbf x = (2, -1)`}</M> with <M>{r`y = 1`}</M>. Take one step of gradient descent on its log loss with the learning rate 0.4. What are <M>{r`w_1`}</M>, <M>{r`w_2`}</M> and <M>b</M> now? And the log
      odds of the same case?</>,
    answer: r`0.4,\ \ -0.2,\ \ 0.2,\ \ 1.2`, verify: "0.4, -0.2, 0.2, 1.2",
    solution: (
      <>
        <p>All log odds are 0, so <M>{r`p = 0.5`}</M> and <M>{r`p - y = -0.5`}</M>. The gradient is that number times <M>{r`(2, -1)`}</M>, and times 1 for <M>b</M>. Step against it:</p>
        <MathBlock>{r`\mathbf w = 0.4 \cdot 0.5 \cdot (2, -1) = (0.4, -0.2), \qquad b = 0.4 \cdot 0.5 = 0.2.`}</MathBlock>
        <p>The new log odds are <M>{r`0.8 + 0.2 + 0.2 = 1.2`}</M>.</p>
        <p><strong>Check:</strong> they rose from 0 to 1.2, and the answer was yes. The step was in the right direction, and each weight moved in proportion to its feature.</p>
      </>
    ),
  },
  {
    id: "lo-b6", band: 2, many: true,
    statement: <>Softmax turns the scores <M>{r`z_1, \dots, z_K`}</M> into <M>{r`p_k = e^{z_k}/(e^{z_1} + \dots + e^{z_K})`}</M>. Which are true?</>,
    options: opts(<>The probabilities add up to 1.</>, <>Adding 5 to every score changes nothing.</>, <>Doubling every score changes nothing.</>, <>For two classes, <M>{r`p_1 = \sigma(z_1 - z_2)`}</M>.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: all are divided by their own sum. B: <M>{r`e^5`}</M> comes out of every term and cancels. D: divide above and below by <M>{r`e^{z_1}`}</M>, and what&rsquo;s left is <M>{r`\frac1{1 + e^{-(z_1 - z_2)}}`}</M>.</p>
        <p><strong>C</strong>: the scores 0 and <M>{r`\ln 3`}</M> give <M>{r`\tfrac14`}</M> and <M>{r`\tfrac34`}</M>. Doubled, they give <M>{r`\tfrac1{10}`}</M> and <M>{r`\tfrac9{10}`}</M>.</p>
        <p><strong>Check:</strong> only differences between scores count. So the ratio of two probabilities is <M>{r`p_1/p_2 = e^{z_1 - z_2}`}</M>, whatever the other classes do.</p>
      </>
    ),
  },
  {
    id: "lo-b7", band: 2,
    statement: <>You have 10 features and 4 classes. How many numbers does softmax regression have, with one weight vector and one intercept for each class? How many separate two-class models do you train with one-vs-rest? And with one-vs-one?</>,
    answer: r`44,\ \ 4,\ \ 6`, verify: "44, 4, 6",
    solution: (
      <>
        <MathBlock>{r`4 \cdot (10 + 1) = 44, \qquad 4, \qquad \frac{4 \cdot 3}2 = 6.`}</MathBlock>
        <p><strong>Check:</strong> of the 44, only <M>{r`3 \cdot 11 = 33`}</M> are really free: you can subtract the weights of one class from all of them without changing a probability. For two classes that leaves 11, the ordinary logistic regression.</p>
      </>
    ),
  },
  {
    id: "lo-b8", band: 2,
    statement: <>A logistic regression has no features, only the intercept <M>b</M>. Of 120 cases, 30 are &ldquo;yes&rdquo;. Which probability does it give to everyone? And what is <M>{r`e^b`}</M>?</>,
    answer: r`\tfrac14,\ \ \tfrac13`, verify: "1/4, 1/3",
    solution: (
      <>
        <p>The best constant is the share of yes, <M>{r`\tfrac{30}{120} = \tfrac14`}</M>. The odds are <M>{r`\tfrac{30}{90} = \tfrac13`}</M>.</p>
        <p><strong>Check:</strong> the derivative with respect to <M>b</M> is <M>{r`\sum(p - y) = 120p - 30`}</M>, and it&rsquo;s 0 for <M>{r`p = \tfrac14`}</M>. It&rsquo;s the counterpart of &ldquo;the best constant is the mean&rdquo;.</p>
      </>
    ),
  },
  {
    id: "lo-c1", band: 3,
    statement: <>A logistic regression with an intercept has been trained until its loss can&rsquo;t fall any more. Of its 50 training cases, 20 are &ldquo;yes&rdquo;. The probabilities that it gives to the 30 others add up to 6. What do the probabilities of the 20 add up to, and what&rsquo;s their mean?</>,
    hints: [<span key="1">At the lowest point, all derivatives are 0. Which one belongs to the intercept?</span>, <span key="2"><M>{r`\sum(p - y) = 0`}</M>, over all 50 cases.</span>],
    answer: r`14,\ \ 0.7`, verify: "14, 0.7",
    technique: "the intercept makes the probabilities add up to the count of yes",
    solution: (
      <>
        <p>The derivative with respect to <M>b</M> is the sum of all <M>{r`p - y`}</M>. It&rsquo;s 0, so all probabilities add up to the number of yes, 20. The others take 6, and 14 are left. The mean is <M>{r`\tfrac{14}{20} = 0.7`}</M>.</p>
        <p><strong>Check:</strong> for the others the mean is <M>{r`\tfrac6{30} = 0.2`}</M>. So the model does separate the groups. It&rsquo;s the same balance as for a least squares line, where the residuals add up to 0.</p>
      </>
    ),
  },
  {
    id: "lo-c2", band: 3,
    statement: <>In some logistic regression, one more year takes a person from the probability 0.2 to 0.5. Where does one more year take a person who&rsquo;s at 0.5? And one who&rsquo;s at 0.8?</>,
    hints: [<span key="1">The change in probability is different each time. What is it that stays the same?</span>, <span key="2">Write the first step as odds: from <M>{r`\tfrac14`}</M> to 1.</span>],
    answer: r`0.8,\ \ \tfrac{16}{17}`, verify: "0.8, 16/17",
    technique: "a step is a factor for the odds",
    solution: (
      <>
        <p>The odds go from <M>{r`\tfrac14`}</M> to 1, so a year multiplies them by 4.</p>
        <MathBlock>{r`0.5:\ \ 1 \to 4,\ \ p = \tfrac45, \qquad 0.8:\ \ 4 \to 16,\ \ p = \tfrac{16}{17} \approx 0.94.`}</MathBlock>
        <p><strong>Check:</strong> the steps are +0.3, +0.3 and +0.14. Adding 0.3 again would have given 1.1.</p>
      </>
    ),
  },
  {
    id: "lo-c3", band: 3, many: true,
    statement: <>Four training cases with one feature: <M>{r`x = 1`}</M> and 2 are &ldquo;no&rdquo;, <M>{r`x = 3`}</M> and 4 are &ldquo;yes&rdquo;. You fit a logistic regression. Which are true?</>,
    hints: [<span key="1">Put the boundary at 2.5, and make the weight larger and larger. What happens to the four probabilities?</span>, <span key="2">All four losses go towards 0, and never reach it.</span>],
    options: opts(<>The log loss can be brought as close to 0 as you like.</>, <>There are finite values of <M>w</M> and <M>b</M> with the smallest possible loss.</>, <>With gradient descent, <M>w</M> keeps growing, more and more slowly.</>, <>With a ridge penalty on <M>w</M>, there&rsquo;s a finite best answer.</>),
    verify: "A, C, D",
    technique: "perfect separation drives the weights to infinity",
    solution: (
      <>
        <p>With <M>{r`z = w(x - 2.5)`}</M> and a huge <M>w</M>, the two yes cases get nearly 1 and the two no cases nearly 0. A: so the loss goes to 0. C: there&rsquo;s always a little left to gain, and the gradient gets smaller and smaller. D: the penalty grows without
          end, so at some point it&rsquo;s no longer worth it.</p>
        <p><strong>B</strong>: the loss is positive for all finite values, and 0 is never reached. As soon as the boundary lies between 2 and 3, doubling <M>w</M> and <M>b</M> makes the loss smaller still.</p>
        <p><strong>Check:</strong> move the case at 2 to 3.5, still &ldquo;no&rdquo;. Now the classes overlap, a huge weight would be punished, and there&rsquo;s a finite best answer without any penalty.</p>
      </>
    ),
  },
  {
    id: "lo-c4", band: 3,
    statement: <>A logistic regression has two features. Its probability is 0.5 along the line through <M>{r`(3, 0)`}</M> and <M>{r`(0, 6)`}</M>, and 0.9 at the point <M>{r`(5, 2)`}</M>. What is it at <M>{r`(4, 1)`}</M>? And at <M>{r`(1, 1)`}</M>?</>,
    hints: [<span key="1">The log odds are a linear function that&rsquo;s 0 on the line. So you know them up to one factor.</span>, <span key="2">They&rsquo;re <M>{r`c(2x_1 + x_2 - 6)`}</M>, and at (5, 2) that&rsquo;s <M>{r`\ln 9`}</M>.</span>],
    answer: r`0.75,\ \ 0.25`, verify: "0.75, 0.25",
    technique: "the line gives the direction, one probability the length",
    solution: (
      <>
        <p>At (5, 2), <M>{r`2x_1 + x_2 - 6 = 6`}</M>, and the log odds are <M>{r`\ln 9 = 2\ln 3`}</M>. At (4, 1) it&rsquo;s 3, half as much: <M>{r`\ln 3`}</M>, so the odds are 3 and the probability is <M>{r`\tfrac34`}</M>. At (1, 1) it&rsquo;s −3, and the odds are{" "}
          <M>{r`\tfrac13`}</M>.</p>
        <p><strong>Check:</strong> half of the way in log odds is the <em>root</em> of the odds, not half of the probability. And (4, 1) and (1, 1) lie equally far from the line on opposite sides, so their probabilities add up to 1.</p>
      </>
    ),
  },
];
