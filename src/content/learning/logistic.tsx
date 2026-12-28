import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<><strong>Odds</strong> compare yes with no: <M>{r`\frac{p}{1 - p}`}</M>. Backwards: <M>{r`p = \frac{\text{odds}}{1 + \text{odds}}`}</M>. Think of the odds as “so many times yes for one no”.</>}
        steps={[
          { do: <>Odds are the chance for, divided by the chance against.</>, math: r`\frac{0.75}{0.25} = 3` },
          { do: <>Back from odds to a probability: divide by 1 plus the odds.</>, math: r`\frac{1/4}{1 + 1/4} = \frac{1/4}{5/4} = \frac15 = 0.2` },
        ]}
        check={<>Odds of 3 are three yes for one no, so 3 out of 4. Odds of <M>{r`\frac14`}</M> are one yes for four no, so 1 out of <strong>5</strong>. Not 1 out of 4, that’s the usual mistake.</>}
      />
    ),
  },
  {
    id: "lo-a2", band: 1,
    statement: <>A model gives the log odds <M>{r`\ln 9`}</M> for one customer and <M>{r`-\ln 9`}</M> for another. What are the two probabilities?</>,
    answer: r`0.9,\ \ 0.1`, verify: "0.9, 0.1",
    solution: (
      <Solve
        idea={<>From log odds to a probability in two steps: take the exponential, and you have the odds. Then odds divided by “1 plus odds”.</>}
        steps={[
          { do: <>The log odds are <M>{r`\ln 9`}</M>, so the odds are 9. Divide by 1 plus the odds.</>, math: r`\frac{9}{1 + 9} = 0.9` },
          { do: <><M>{r`-\ln 9`}</M>: the odds are <M>{r`\frac19`}</M>.</>, math: r`\frac{1/9}{1 + 1/9} = \frac{1/9}{10/9} = 0.1` },
        ]}
        check={<>Turning the sign of the log odds swaps yes and no. So the two probabilities must add up to 1, and they do.</>}
      />
    ),
  },
  {
    id: "lo-a3", band: 1, many: true,
    statement: <>Let <M>{r`\sigma(z) = \frac1{1 + e^{-z}}`}</M>. Which are true?</>,
    options: opts(<M>{r`\sigma(0) = \tfrac12`}</M>, <><M>{r`\sigma(-z) = 1 - \sigma(z)`}</M> for every <M>z</M></>, <><M>{r`\sigma(2z) = 2\sigma(z)`}</M> for every <M>z</M></>, <><M>{r`\sigma`}</M> is steepest at <M>{r`z = 0`}</M>.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The <strong>sigmoid</strong> turns any number into a probability: large numbers go towards 1, very negative ones towards 0, and 0 gives one half. It’s symmetric around that point. Its slope is <M>{r`\sigma(1 - \sigma)`}</M>.</>}
        choices={[
          <>Put in <M>{r`z = 0`}</M>. Then <M>{r`e^0 = 1`}</M>, and <M>{r`\sigma(0) = \frac{1}{1 + 1} = \frac12`}</M>. So a score of 0 means “undecided”.</>,
          <>If you turn the sign of the score, yes and no change places. The two chances add up to 1, so <M>{r`\sigma(-z) = 1 - \sigma(z)`}</M>. For <M>{r`z = 0`}</M> it says <M>{r`\frac12 = 1 - \frac12`}</M>.</>,
          <>Test it at <M>{r`z = 0`}</M>. The left side is <M>{r`\sigma(0) = \frac12`}</M>, and the right side is <M>{r`2 \cdot \frac12 = 1`}</M>. So it’s false.</>,
          <>A product of two numbers with the sum 1 is largest when both are <M>{r`\frac12`}</M>.</>,
        ]}
        right="A, B, D"
        check={<>From D: the largest slope is <M>{r`\frac14`}</M>. So one more unit of a feature with the weight <M>{r`w`}</M> never changes the probability by more than <M>{r`\frac w4`}</M>. A handy rule for reading weights.</>}
      />
    ),
  },
  {
    id: "lo-a4", band: 1,
    statement: <>A model predicts the probability of &ldquo;yes&rdquo;. In the first case it says 0.5, and the answer is yes. In the second it says 0.75, and the answer is no. How large is the log loss of each case, as a multiple of <M>{r`\ln 2`}</M>?</>,
    answer: r`1,\ \ 2`, verify: "1, 2",
    solution: (
      <Solve
        idea={<>The <strong>log loss</strong> of a case is minus the logarithm of the probability that the model gave to what <strong>really happened</strong>. So first find this probability. For a “no” it’s 1 minus the prediction.</>}
        steps={[
          { do: <>First case: yes, with 0.5.</>, math: r`-\ln \frac12 = \ln 2` },
          { do: <>Second: no, with <M>{r`1 - 0.75 = \frac14`}</M>.</>, math: r`-\ln \frac14 = 2 \ln 2`, why: <><MathBlock tight>{r`1, \qquad 2`}</MathBlock></> },
        ]}
        check={<>Being wrong with 0.75 costs twice as much as saying “I don’t know”. With 0.99 it would be <M>{r`\ln 100`}</M>, more than six times as much. The log loss punishes false confidence.</>}
      />
    ),
  },
  {
    id: "lo-a5", band: 1, many: true,
    statement: <>A feature has the weight 0.7 in a logistic regression, and <M>{r`e^{0.7} \approx 2`}</M>. All other features stay the same. Which are true?</>,
    options: opts(<>One unit more roughly doubles the odds.</>, <>One unit more raises the probability by 0.7.</>, <>Two units more multiply the odds by about 4.</>, <>From a probability of 0.5, one unit more leads to about 0.67.</>),
    verify: "A, C, D",
    solution: (
      <Solve
        idea={<>A weight adds to the <strong>log odds</strong>. So one unit more multiplies the odds by <M>{r`e^w`}</M>, here by about 2. What that means for the probability depends on where you start.</>}
        choices={[
          <>One unit more adds 0.7 to the log odds. Adding there means multiplying the odds, by <M>{r`e^{0.7} \approx 2`}</M>. So the odds about double.</>,
          <>It’s the log odds that rise by 0.7, not the probability. That couldn’t be: from 0.5 you’d get 1.2.</>,
          <>Each unit doubles the odds once. Two units double them twice, and <M>{r`2 \cdot 2 = 4`}</M>.</>,
          <>A probability of 0.5 means odds of 1. One unit more doubles them to 2, so 2 against 1. As a probability that’s <M>{r`\frac23 \approx 0.67`}</M>.</>,
        ]}
        right="A, C, D"
        check={<>From a probability of 0.95 the odds go from 19 to 38, and the probability only to 0.974. The same weight brings 0.17 in the middle and 0.024 near the end.</>}
      />
    ),
  },
  {
    id: "lo-b1", band: 2,
    statement: <>The log odds that a tyre fails are <M>{r`-2\ln 3 + x\ln 3`}</M> after <M>x</M> years. What&rsquo;s the probability after 1 year? After how many years is it 0.9?</>,
    answer: r`0.25,\ \ 4`, verify: "0.25, 4",
    solution: (
      <Solve
        idea={<>Take the exponential of the whole expression at once. <M>{r`e^{-2\ln 3 + x \ln 3} = 3^{x - 2}`}</M>. So the odds are simply a power of 3, and each year multiplies them by 3.</>}
        steps={[
          { do: <>After 1 year the log odds are <M>{r`-\ln 3`}</M>. So the odds are <M>{r`\frac13`}</M>.</>, math: r`3^{-1} = \frac13, \qquad p = \frac{1/3}{1 + 1/3} = \frac14` },
          { do: <>A probability of 0.9 means odds of 9. Compare the powers of 3.</>, math: r`3^{x - 2} = 9 = 3^2 \quad\Rightarrow\quad x = 4` },
        ]}
        check={<>Year by year from 0: the odds are <M>{r`\frac19, \frac13, 1, 3, 9`}</M>. At 2 years it’s one half. So the log odds rise evenly, and the probability along an S-curve.</>}
      />
    ),
  },
  {
    id: "lo-b2", band: 2,
    statement: <>Of 100 customers whose last bill was fine, 25 leave. Of 100 with a problem on it, 60 leave. You fit a logistic regression with an intercept <M>b</M> and one feature <M>x</M>, which is 1 if there was a problem and 0 if there wasn&rsquo;t. Find <M>{r`e^b`}</M> and <M>{r`e^w`}</M>.</>,
    answer: r`\tfrac13,\ \ \tfrac92`, verify: "1/3, 9/2",
    solution: (
      <Solve
        idea={<>There are only two places on the x axis, 0 and 1. With an intercept and a weight, the model can hit <strong>both</strong> shares exactly. So turn the shares into odds and read off the numbers.</>}
        steps={[
          { do: <>Without a problem: 25 of 100.</>, math: r`e^b = \frac{25}{75} = \frac13` },
          { do: <>With a problem: 60 of 100.</>, math: r`e^{b + w} = \frac{60}{40} = \frac32` },
          { do: <>Going from x = 0 to x = 1 multiplies the odds by <M>{r`e^w`}</M>. So divide the two odds.</>, math: r`e^w = \frac{3/2}{1/3} = \frac92` },
        ]}
        check={<>The probability went from 0.25 to 0.6, 2.4 times as much. The odds grew 4.5 times. That’s the <strong>odds ratio</strong>. So don’t report it as “4.5 times as likely”.</>}
      />
    ),
  },
  {
    id: "lo-b3", band: 2, many: true,
    statement: <>You multiply all weights and the intercept of a logistic regression by 2. Which are true?</>,
    options: opts(<>The boundary, where the probability is 0.5, stays where it is.</>, <>Every probability other than 0.5 moves further away from 0.5.</>, <>The log loss on the training rows always falls.</>, <>With the threshold 0.5, every case gets the same label as before.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>If all weights and the intercept are doubled, every log odds value is doubled. So its <strong>sign</strong> stays, and only its size grows. The model says the same, but it’s surer of itself.</>}
        choices={[
          <>On the boundary the log odds are 0. Twice 0 is still 0. So the same points lie on the boundary as before.</>,
          <>They move away from 0, so the probabilities move away from 0.5.</>,
          <>Cases on the right side get cheaper, those on the wrong side dearer. If the weights were the best already, any change makes it worse.</>,
          <>With the threshold 0.5, only the <strong>sign</strong> of the score decides: above 0 it’s class 1. Doubling a number never changes its sign, so every label stays.</>,
        ]}
        right="A, B, D"
        check={<>So the <strong>direction</strong> of the weights sets the boundary, and their <strong>length</strong> says how sure the model is. Two different things in one vector.</>}
      />
    ),
  },
  {
    id: "lo-b4", band: 2,
    statement: <>The odds that a message is spam are <M>{r`\tfrac14 \cdot 2^x`}</M>, where <M>x</M> counts the suspicious words. From which <M>x</M> on do you call it spam if the threshold is 0.5? And if it&rsquo;s 0.8?</>,
    answer: r`2,\ \ 4`, verify: "2, 4",
    solution: (
      <Solve
        idea={<>Turn the threshold into odds as well, and compare. A threshold of 0.5 means odds of 1, a threshold of 0.8 means odds of 4. Then only a power of 2 is left to solve.</>}
        steps={[
          { do: <>The threshold 0.5 means odds of at least 1.</>, math: r`\frac14 \cdot 2^x \ge 1 \quad\Rightarrow\quad 2^x \ge 4 \quad\Rightarrow\quad x \ge 2` },
          { do: <>The threshold 0.8 means odds of at least 4.</>, math: r`\frac14 \cdot 2^x \ge \frac{0.8}{0.2} = 4 \quad\Rightarrow\quad 2^x \ge 16 \quad\Rightarrow\quad x \ge 4` },
        ]}
        check={<>With 4 suspicious words the odds are <M>{r`\frac14 \cdot 16 = 4`}</M>, so the probability is exactly 0.8. The weights didn’t change, only the place of the cut. You choose it by what mistakes cost.</>}
      />
    ),
  },
  {
    id: "lo-b5", band: 2,
    statement: <>Start with <M>{r`\mathbf w = (0, 0)`}</M> and <M>{r`b = 0`}</M>. The first case is <M>{r`\mathbf x = (2, -1)`}</M> with <M>{r`y = 1`}</M>. Take one step of gradient descent on its log loss with the learning rate 0.4. What are <M>{r`w_1`}</M>, <M>{r`w_2`}</M> and <M>b</M> now? And the log
      odds of the same case?</>,
    answer: r`0.4,\ \ -0.2,\ \ 0.2,\ \ 1.2`, verify: "0.4, -0.2, 0.2, 1.2",
    solution: (
      <Solve
        idea={<>One step of gradient descent on the log loss: the derivative for each weight is <strong>(p − y) times the feature</strong>, and for the intercept just p − y. Step against it.</>}
        steps={[
          { do: <>All weights are 0, so the log odds are 0.</>, math: r`p = 0.5, \qquad p - y = -0.5` },
          { do: <>The step: minus learning rate times derivative.</>, math: r`w = 0.4 \cdot 0.5 \cdot (2, -1) = (0.4, -0.2), \qquad b = 0.4 \cdot 0.5 = 0.2` },
          { do: <>The log odds of the same case.</>, math: r`0.4 \cdot 2 + (-0.2)(-1) + 0.2 = 0.8 + 0.2 + 0.2 = 1.2` },
        ]}
        check={<>They rose from 0 to 1.2, and the answer was yes. So the step went in the right direction. And each weight moved in proportion to its feature.</>}
      />
    ),
  },
  {
    id: "lo-b6", band: 2, many: true,
    statement: <>Softmax turns the scores <M>{r`z_1, \dots, z_K`}</M> into <M>{r`p_k = e^{z_k}/(e^{z_1} + \dots + e^{z_K})`}</M>. Which are true?</>,
    options: opts(<>The probabilities add up to 1.</>, <>Adding 5 to every score changes nothing.</>, <>Doubling every score changes nothing.</>, <>For two classes, <M>{r`p_1 = \sigma(z_1 - z_2)`}</M>.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<><strong>Softmax</strong>: take the exponential of every score, and divide by the sum. So only the <strong>differences</strong> between scores matter. Test each claim with two simple scores.</>}
        choices={[
          <>Every probability has the same sum below the line, and that’s the sum of all the numerators. So if you add them up, you get the sum divided by itself, and that’s 1.</>,
          <>Every term gets the factor <M>{r`e^5`}</M>, on top and in the sum below. It cancels, so all probabilities stay as they were.</>,
          <>The scores 0 and <M>{r`\ln 3`}</M> give <M>{r`\frac14`}</M> and <M>{r`\frac34`}</M>. Doubled they give <M>{r`\frac{1}{10}`}</M> and <M>{r`\frac{9}{10}`}</M>.</>,
          <>Divide above and below by <M>{r`e^{z_1}`}</M>, and the sigmoid is left.</>,
        ]}
        right="A, B, D"
        check={<>The ratio of two probabilities is <M>{r`\frac{p_1}{p_2} = e^{z_1 - z_2}`}</M>, whatever the other classes do. That’s the core of softmax. Doubling makes the model surer, shifting does nothing.</>}
      />
    ),
  },
  {
    id: "lo-b7", band: 2,
    statement: <>You have 10 features and 4 classes. How many numbers does softmax regression have, with one weight vector and one intercept for each class? How many separate two-class models do you train with one-vs-rest? And with one-vs-one?</>,
    answer: r`44,\ \ 4,\ \ 6`, verify: "44, 4, 6",
    solution: (
      <Solve
        idea={<><strong>Softmax regression</strong>: each class has its own weights and an intercept. <strong>One-vs-rest</strong>: one model for each class. <strong>One-vs-one</strong>: one for each pair of classes. Count them.</>}
        steps={[
          { do: <>Softmax: 10 weights and 1 intercept for each class.</>, math: r`4 \cdot (10 + 1) = 44` },
          { do: <>One-vs-rest trains one model for each class.</>, math: r`4` },
          { do: <>One-vs-one trains one model for each pair of classes.</>, math: r`\frac{4 \cdot 3}{2} = 6` },
        ]}
        check={<>Of the 44 only <M>{r`3 \cdot 11 = 33`}</M> are really free: you can subtract the weights of one class from all without changing any probability. For two classes that leaves 11, the ordinary logistic regression.</>}
      />
    ),
  },
  {
    id: "lo-b8", band: 2,
    statement: <>A logistic regression has no features, only the intercept <M>b</M>. Of 120 cases, 30 are &ldquo;yes&rdquo;. Which probability does it give to everyone? And what is <M>{r`e^b`}</M>?</>,
    answer: r`\tfrac14,\ \ \tfrac13`, verify: "1/4, 1/3",
    solution: (
      <Solve
        idea={<>Without features the model says the same to everybody. The best constant probability is the <strong>share of yes</strong>. That’s the counterpart of “the best constant is the mean”.</>}
        steps={[
          { do: <>Without features, everybody gets the share of “yes”.</>, math: r`\frac{30}{120} = \frac14` },
          { do: <><M>{r`e^b`}</M> is the odds: yes against no.</>, math: r`\frac{30}{90} = \frac13` },
        ]}
        check={<>The derivative for b is the sum of all <M>{r`p - y`}</M>, so <M>{r`120p - 30`}</M>. It’s 0 at <M>{r`p = \frac14`}</M>. And <M>{r`\frac{1/3}{1 + 1/3} = \frac14`}</M>: the two answers fit together.</>}
      />
    ),
  },
  {
    id: "lo-c1", band: 3,
    statement: <>A logistic regression with an intercept has been trained until its loss can&rsquo;t fall any more. Of its 50 training cases, 20 are &ldquo;yes&rdquo;. The probabilities that it gives to the 30 others add up to 6. What do the probabilities of the 20 add up to, and what&rsquo;s their mean?</>,
    hints: [<span key="1">At the lowest point, all derivatives are 0. Which one belongs to the intercept?</span>, <span key="2"><M>{r`\sum(p - y) = 0`}</M>, over all 50 cases.</span>],
    answer: r`14,\ \ 0.7`, verify: "14, 0.7",
    technique: "the intercept makes the probabilities add up to the count of yes",
    solution: (
      <Solve
        idea={<>At the lowest point all derivatives are 0. The derivative for the intercept is the sum of all <M>{r`p - y`}</M>. So the probabilities add up to <strong>the number of yes</strong>. That’s all you need.</>}
        steps={[
          { do: <>All probabilities together.</>, math: r`20` },
          { do: <>Together they add up to 20, and the 30 others take 6 of it.</>, math: r`20 - 6 = 14` },
          { do: <>Divide by the 20 cases, and you have the mean.</>, math: r`\frac{14}{20} = 0.7` },
        ]}
        check={<>For the others the mean is <M>{r`\frac{6}{30} = 0.2`}</M>. So the model does separate the groups. It’s the same balance as for the least squares line, where the residuals add up to 0.</>}
      />
    ),
  },
  {
    id: "lo-c2", band: 3,
    statement: <>In some logistic regression, one more year takes a person from the probability 0.2 to 0.5. Where does one more year take a person who&rsquo;s at 0.5? And one who&rsquo;s at 0.8?</>,
    hints: [<span key="1">The change in probability is different each time. What is it that stays the same?</span>, <span key="2">Write the first step as odds: from <M>{r`\tfrac14`}</M> to 1.</span>],
    answer: r`0.8,\ \ \tfrac{16}{17}`, verify: "0.8, 16/17",
    technique: "a step is a factor for the odds",
    solution: (
      <Solve
        idea={<>A year adds the same amount to the log odds, wherever you are. So it <strong>multiplies the odds</strong> by the same factor. Find the factor, and use it twice.</>}
        steps={[
          { do: <>From 0.2 to 0.5: the odds go from <M>{r`\frac14`}</M> to 1.</>, math: r`\text{factor } 4` },
          { do: <>From 0.5: the odds are 1, and one more year multiplies them by 4 again.</>, math: r`1 \cdot 4 = 4 \quad\Rightarrow\quad p = \frac45 = 0.8` },
          { do: <>From 0.8: the odds are 4, and they become 16.</>, math: r`4 \cdot 4 = 16 \quad\Rightarrow\quad p = \frac{16}{17} \approx 0.94` },
        ]}
        check={<>The steps in probability are +0.3, +0.3 and +0.14. Simply adding 0.3 again would have given 1.1, and there’s no such probability.</>}
      />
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
      <Solve
        idea={<>The two classes are separated perfectly by a cut between 2 and 3. Then a <strong>steeper</strong> curve is always better: the yes cases get closer to 1, the no cases closer to 0. So the weight never stops growing.</>}
        choices={[
          <>With a huge weight all four probabilities are nearly right.</>,
          <>The loss is positive for all finite weights, and doubling them makes it smaller still.</>,
          <>There’s always a little left to gain, but the gradient gets smaller and smaller.</>,
          <>The penalty grows without end. At some point it’s no longer worth it.</>,
        ]}
        right="A, C, D"
        check={<>Move the case at 2 to 3.5, still “no”. Now the classes overlap, a huge weight is punished, and there’s a finite best answer without any penalty.</>}
      />
    ),
  },
  {
    id: "lo-c4", band: 3,
    statement: <>A logistic regression has two features. Its probability is 0.5 along the line through <M>{r`(3, 0)`}</M> and <M>{r`(0, 6)`}</M>, and 0.9 at the point <M>{r`(5, 2)`}</M>. What is it at <M>{r`(4, 1)`}</M>? And at <M>{r`(1, 1)`}</M>?</>,
    hints: [<span key="1">The log odds are a linear function that&rsquo;s 0 on the line. So you know them up to one factor.</span>, <span key="2">They&rsquo;re <M>{r`c(2x_1 + x_2 - 6)`}</M>, and at (5, 2) that&rsquo;s <M>{r`\ln 9`}</M>.</span>],
    answer: r`0.75,\ \ 0.25`, verify: "0.75, 0.25",
    technique: "the line gives the direction, one probability the length",
    solution: (
      <Solve
        idea={<>The log odds are a multiple of the line’s expression. The line through (3, 0) and (0, 6) is <M>{r`2x_1 + x_2 - 6 = 0`}</M>. So the log odds are <M>{r`c \cdot (2x_1 + x_2 - 6)`}</M>. One point with a known probability gives c.</>}
        steps={[
          { do: <>At (5, 2): the expression is <M>{r`10 + 2 - 6 = 6`}</M>, and 0.9 means the odds 9.</>, math: r`6c = \ln 9 = 2 \ln 3 \quad\Rightarrow\quad c = \frac{\ln 3}{3}` },
          { do: <>At (4, 1): <M>{r`8 + 1 - 6 = 3`}</M>.</>, math: r`3c = \ln 3 \quad\Rightarrow\quad \text{odds } 3, \quad p = 0.75` },
          { do: <>At (1, 1): <M>{r`2 + 1 - 6 = -3`}</M>.</>, math: r`\text{odds } \frac13, \quad p = 0.25` },
        ]}
        check={<>(4, 1) and (1, 1) lie equally far from the line, on opposite sides. So their probabilities must add up to 1. They do. And half the log odds is the root of the odds: <M>{r`\sqrt9 = 3`}</M>.</>}
      />
    ),
  },
];
