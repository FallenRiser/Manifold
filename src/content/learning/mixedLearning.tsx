import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Mixed set for model-selection/mixed-machine-learning: regression, classifiers, trees, networks, validation, metrics, clustering and
// components, in no order. Some compare two methods on the same data. Recomputed in scripts/alg_cases/mixml.py.
const r = String.raw;
const at = (path: string, label: string) => ({ href: `/learn/${path}`, label });
const LINE = at("linear-regression/a-line-by-hand", "A line by hand");
const RIDGE = at("regularized-regression/ridge-by-hand", "Several features and ridge, by hand");
const LOGIT = at("logistic-regression/by-hand", "Logistic regression by hand");
const NEAR = at("k-nearest-neighbors/by-hand", "k-nearest neighbours by hand");
const BAYES = at("naive-bayes/by-hand", "Naive Bayes by hand");
const FISHER = at("logistic-regression/linear-discriminants", "Linear discriminants");
const STREET = at("support-vector-machines/by-hand", "Support vector machines by hand");
const TREE = at("decision-trees/by-hand", "Decision trees by hand");
const NET = at("perceptron-to-mlp/by-hand", "Networks by hand");
const FOLDS = at("model-selection/by-hand", "Bias, variance and cross-validation by hand");
const COUNTS = at("evaluation/by-hand", "Metrics by hand");
const MEANS = at("k-means/by-hand", "k-means and k-medoids by hand");
const LINKS = at("k-means/hierarchical-clustering", "Hierarchical clustering");
const AXES = at("pca/by-hand", "Principal components by hand");

export const MIXED_LEARNING: Problem[] = [
  {
    id: "xm-1", band: 2, from: COUNTS,
    statement: <>Only 1% of cases are positive. A classifier finds 90% of them, and gives a false alarm for 5% of the negative cases. What&rsquo;s its precision? And its accuracy?</>,
    answer: r`\tfrac{2}{13},\ \ 0.9495`, verify: "2/13, 0.9495",
    solution: (
      <>
        <p>As shares of all cases: found <M>{r`0.01 \cdot 0.9 = 0.009`}</M>, false alarms <M>{r`0.99 \cdot 0.05 = 0.0495`}</M>.</p>
        <MathBlock>{r`\text{precision} = \frac{0.009}{0.009 + 0.0495} = \frac{2}{13} \approx 0.15, \qquad \text{accuracy} = 0.009 + 0.99 \cdot 0.95 = 0.9495.`}</MathBlock>
        <p><strong>Check:</strong> saying no to everybody would have the accuracy 0.99. For rare cases, accuracy tells you nothing.</p>
      </>
    ),
  },
  {
    id: "xm-2", band: 3, from: STREET,
    statement: <>The negative points are (0, 0) and (0, 4). The positive ones are (4, 0), (4, 4) and (16, 2). Where does the middle of the widest street cross the <M>x</M> axis? And where would the border be if you sent each point to the nearer class mean instead?</>,
    hints: [<span key="1">Which points decide about the street? And which ones decide about a mean?</span>, <span key="2">The street only knows the points on its edges. The far point (16, 2) isn&rsquo;t one of them, but it moves the mean.</span>],
    answer: r`2,\ \ 4`, verify: "2, 4",
    technique: "ask which points a method listens to",
    solution: (
      <>
        <p>The two classes face each other at <M>{r`x = 0`}</M> and <M>{r`x = 4`}</M>. The street lies between, with its middle at 2. The far point has no say.</p>
        <p>The positive mean is <M>{r`\left(\tfrac{4 + 4 + 16}{3}, 2\right) = (8, 2)`}</M>, the negative one is (0, 2). Halfway between them: <M>{r`x = 4`}</M>.</p>
        <p><strong>Check:</strong> with the means, two of the positive training points stand right on the border. One distant point has pulled it there.</p>
      </>
    ),
  },
  {
    id: "xm-3", band: 1, from: LINE,
    statement: <>Fit the least squares line to the points (0, 1), (2, 3) and (4, 8). What are the slope and the intercept? What does it predict at <M>{r`x = 6`}</M>?</>,
    answer: r`1.75,\ \ 0.5,\ \ 11`, verify: "1.75, 0.5, 11",
    solution: (
      <>
        <p>The means are 2 and 4.</p>
        <MathBlock>{r`\frac{(-2)(-3) + 0 \cdot (-1) + 2 \cdot 4}{4 + 0 + 4} = \frac{14}{8} = 1.75, \qquad 4 - 1.75 \cdot 2 = 0.5.`}</MathBlock>
        <p>At 6: <M>{r`0.5 + 10.5 = 11`}</M>.</p>
        <p><strong>Check:</strong> the residuals are 0.5, −1 and 0.5. They add up to 0.</p>
      </>
    ),
  },
  {
    id: "xm-4", band: 2, many: true, from: AXES,
    statement: <>One feature is given in metres, and you change it to centimetres. The others stay as they are. What can change?</>,
    options: opts(<>the groups that k-means finds</>, <>the rows that end up in the same leaf of a decision tree</>, <>the predictions of least squares with an intercept</>, <>the direction of the first principal component</>),
    verify: "A, D",
    solution: (
      <>
        <p>A and D work with distances and variances. A feature with numbers 100 times as large takes over.</p>
        <p><strong>B</strong>: a tree only asks &ldquo;larger or smaller?&rdquo;, and the cut moves along. <strong>C</strong>: the weight becomes 100 times smaller, and the prediction stays the same.</p>
        <p><strong>Check:</strong> with a ridge penalty, C would change as well. The penalty looks at the size of the weights.</p>
      </>
    ),
  },
  {
    id: "xm-5", band: 2, from: NEAR,
    statement: <>Six rows with one feature: 1 (A), 2 (A), 4.5 (B), 6 (B), 7 (A) and 10 (B). You use one nearest neighbour. How many of the six are predicted wrongly if each row may find itself? And how many in leave-one-out?</>,
    answer: r`0,\ \ 3`, verify: "0, 3",
    solution: (
      <>
        <p>Each row is its own nearest neighbour, at distance 0. So there&rsquo;s no mistake.</p>
        <p>Without itself: 1 and 2 find each other, and 4.5 finds 6. All right. But 6 finds 7 (A), 7 finds 6 (B), and 10 finds 7 (A): three mistakes.</p>
        <p><strong>Check:</strong> the training error of one nearest neighbour is always 0 if no two equal rows have different labels. So it says nothing about new rows.</p>
      </>
    ),
  },
  {
    id: "xm-6", band: 2, from: MEANS,
    statement: <>Four points: (0, 0), (0, 2), (4, 0) and (4, 2). k-means starts with the centres (2, 0) and (2, 2). What&rsquo;s the sum of squared distances when it stops? And what&rsquo;s the smallest sum that two groups can have?</>,
    answer: r`16,\ \ 4`, verify: "16, 4",
    solution: (
      <>
        <p>The first centre gets (0, 0) and (4, 0), and its mean is (2, 0) again. Nothing moves. Each point is 2 away: <M>{r`4 \cdot 4 = 16`}</M>.</p>
        <p>Left against right would have the centres (0, 1) and (4, 1), with a distance of 1 each: 4.</p>
        <p><strong>Check:</strong> k-means only promises that no single step helps. That&rsquo;s why you run it from several starts.</p>
      </>
    ),
  },
  {
    id: "xm-7", band: 2, from: BAYES,
    statement: <>Yes and no are equally frequent. A feature value is twice as common in yes as in no. By mistake, the feature stands in the table three times, under different names. What&rsquo;s the right probability of yes for a row with this value? And what does naive Bayes say?</>,
    answer: r`\tfrac23,\ \ \tfrac89`, verify: "2/3, 8/9",
    solution: (
      <>
        <p>One piece of evidence turns the odds from 1 to 1 into 2 to 1: <M>{r`\tfrac23`}</M>. Naive Bayes treats the three columns as three separate pieces and multiplies by 2 each time: 8 to 1, so <M>{r`\tfrac89`}</M>.</p>
        <p><strong>Check:</strong> the decision is still &ldquo;yes&rdquo;. Copies make naive Bayes too sure of itself, and that hurts most when you need the probability.</p>
      </>
    ),
  },
  {
    id: "xm-8", band: 1, from: NET,
    statement: <>A small network has two inputs, two hidden ReLU units and a linear output: <M>{r`h_1 = \operatorname{ReLU}(x_1 + x_2)`}</M>, <M>{r`h_2 = \operatorname{ReLU}(x_1 + x_2 - 1)`}</M> and <M>{r`y = h_1 - 2h_2`}</M>. What does it give for (0, 0), for (1, 0) and for (1, 1)?</>,
    answer: r`0,\ \ 1,\ \ 0`, verify: "0, 1, 0",
    solution: (
      <>
        <p>(0, 0): both units are 0. (1, 0): <M>{r`h_1 = 1`}</M> and <M>{r`h_2 = 0`}</M>, so 1. (1, 1): <M>{r`h_1 = 2`}</M> and <M>{r`h_2 = 1`}</M>, so <M>{r`2 - 2 = 0`}</M>.</p>
        <p><strong>Check:</strong> it says 1 exactly if one of the two inputs is 1. No single neuron can do that, since no line separates the two cases.</p>
      </>
    ),
  },
  {
    id: "xm-9", band: 2, from: FOLDS,
    statement: <>You have 500 rows. An outer 5-fold cross-validation estimates the error. In each round, an inner 10-fold cross-validation on the outer training rows chooses between 4 settings, and the winner is trained once more on all these rows. How many models are trained in all? And on how many rows is each inner model trained?</>,
    answer: r`205,\ \ 360`, verify: "205, 360",
    solution: (
      <>
        <p>In each outer round, <M>{r`4 \cdot 10 + 1 = 41`}</M> models. Five rounds: 205.</p>
        <p>The outer training part has 400 rows. An inner model leaves out a tenth of these: 360.</p>
        <p><strong>Check:</strong> the 100 rows of an outer test fold are never seen by the 41 models of that round. That&rsquo;s what makes the estimate honest.</p>
      </>
    ),
  },
  {
    id: "xm-10", band: 2, from: AXES,
    statement: <>The covariance matrix of two features is <M>{r`\begin{pmatrix}6&2\\2&3\end{pmatrix}`}</M>. What are the variances along the two principal components, the larger one first? And how much does the first component go up in the second feature for each step of 1 in the first?</>,
    answer: r`7,\ \ 2,\ \ \tfrac12`, verify: "7, 2, 1/2",
    solution: (
      <>
        <p>Sum 9 and product <M>{r`18 - 4 = 14`}</M>: the eigenvalues are 7 and 2. For 7, the first row says <M>{r`6a + 2b = 7a`}</M>, so <M>{r`b = \tfrac12 a`}</M>.</p>
        <p><strong>Check:</strong> <M>{r`\begin{pmatrix}6&2\\2&3\end{pmatrix}\begin{pmatrix}2\\1\end{pmatrix} = \begin{pmatrix}14\\7\end{pmatrix}`}</M>, which is 7 times (2, 1).</p>
      </>
    ),
  },
  {
    id: "xm-11", band: 2, from: TREE,
    statement: <>A decision tree has three leaves. In the training rows they hold 30 yes and 10 no, 5 yes and 35 no, and 10 yes and 12 no. Each leaf says what most of its rows are. What are the precision and the recall for <em>yes</em> on these rows?</>,
    answer: r`\tfrac34,\ \ \tfrac23`, verify: "3/4, 2/3",
    solution: (
      <>
        <p>Only the first leaf says yes. So there are 30 true positives, 10 false positives, and <M>{r`5 + 10 = 15`}</M> false negatives.</p>
        <MathBlock>{r`\text{precision} = \frac{30}{40} = \frac34, \qquad \text{recall} = \frac{30}{45} = \frac23.`}</MathBlock>
        <p><strong>Check:</strong> if the third leaf said yes too, the recall would rise to <M>{r`\tfrac{40}{45}`}</M>, and the precision would fall to <M>{r`\tfrac{40}{62}`}</M>.</p>
      </>
    ),
  },
  {
    id: "xm-12", band: 2, from: RIDGE,
    statement: <>One centred feature has <M>{r`S_{xx} = 20`}</M> and <M>{r`S_{xy} = 60`}</M>. For which penalty <M>λ</M> does ridge give exactly half of the least squares slope? And what&rsquo;s the slope for <M>{r`\lambda = 40`}</M>?</>,
    answer: r`20,\ \ 1`, verify: "20, 1",
    solution: (
      <>
        <MathBlock>{r`\hat w = \frac{60}{20 + \lambda}: \qquad \lambda = 0 \text{ gives } 3, \quad \lambda = 20 \text{ gives } 1.5, \quad \lambda = 40 \text{ gives } 1.`}</MathBlock>
        <p><strong>Check:</strong> the slope is halved exactly when the penalty is as large as <M>{r`S_{xx}`}</M>. So with ten times as many rows, you&rsquo;d need ten times the penalty for the same effect.</p>
      </>
    ),
  },
  {
    id: "xm-13", band: 1, from: LINKS,
    statement: <>The numbers 0, 3, 4, 9 and 10 are clustered bottom-up. At which height do the last two groups join with single linkage? And with complete linkage?</>,
    answer: r`5,\ \ 10`, verify: "5, 10",
    solution: (
      <>
        <p>Both methods first join 3 with 4 and 9 with 10, and then 0 with the group 3, 4. The last join is between 0, 3, 4 and 9, 10. The nearest two are 4 and 9: 5. The farthest two are 0 and 10: 10.</p>
        <p><strong>Check:</strong> with complete linkage, the last height is always the largest distance there is.</p>
      </>
    ),
  },
  {
    id: "xm-14", band: 2, many: true, from: TREE,
    statement: <>Four rows: (0, 0) and (1, 1) are <em>no</em>, (0, 1) and (1, 0) are <em>yes</em>. Which models can classify all four training rows correctly?</>,
    options: opts(<>a decision tree with at most two questions on each path</>, <>logistic regression on the two features</>, <>one nearest neighbour</>, <>naive Bayes, trained on these four rows</>),
    verify: "A, C",
    solution: (
      <>
        <p>A: ask for the first feature, and then in both branches for the second. C: each row finds itself.</p>
        <p><strong>B</strong> has a straight border, and no line separates the two pairs. <strong>D</strong> looks at each feature on its own. In both classes, each feature is 1 half of the time. So all scores are equal, and it can only guess.</p>
        <p><strong>Check:</strong> what decides here is the <em>combination</em> of the features. With a third feature <M>{r`x_1 x_2`}</M>, logistic regression could do it too.</p>
      </>
    ),
  },
  {
    id: "xm-15", band: 2, from: COUNTS,
    statement: <>A false alarm costs 2, and a missed case costs 8. A model gives you good probabilities. From which probability on should you raise the alarm? For a case with the probability 0.3, what does it cost on average if you <em>do</em> raise it?</>,
    answer: r`0.2,\ \ 1.4`, verify: "0.2, 1.4",
    solution: (
      <>
        <p>An alarm costs <M>{r`2(1 - p)`}</M> on average, and silence costs <M>{r`8p`}</M>. They&rsquo;re equal at <M>{r`p = \tfrac{2}{2 + 8} = 0.2`}</M>.</p>
        <p>At 0.3, the alarm costs <M>{r`2 \cdot 0.7 = 1.4`}</M>. Silence would cost 2.4.</p>
        <p><strong>Check:</strong> the threshold 0.5 is only right if both mistakes cost the same.</p>
      </>
    ),
  },
  {
    id: "xm-16", band: 2, from: FISHER,
    statement: <>The within-class scatter is <M>{r`S_W = \begin{pmatrix}4&0\\0&1\end{pmatrix}`}</M>, and the class means differ by (4, 2). Fisher&rsquo;s direction is a multiple of <M>{r`(1, a)`}</M>. What&rsquo;s <M>a</M>? And how large is Fisher&rsquo;s ratio in this direction, the squared distance of the projected means divided by the projected within-class scatter?</>,
    answer: r`2,\ \ 8`, verify: "2, 8",
    solution: (
      <>
        <MathBlock>{r`S_W^{-1}\begin{pmatrix}4\\2\end{pmatrix} = \begin{pmatrix}1\\2\end{pmatrix}, \qquad \frac{(1 \cdot 4 + 2 \cdot 2)^2}{4 \cdot 1 + 1 \cdot 4} = \frac{64}{8} = 8.`}</MathBlock>
        <p><strong>Check:</strong> along the line that connects the means, (2, 1), the ratio is only <M>{r`\tfrac{100}{17} \approx 5.9`}</M>. The second feature is steadier, so it deserves more weight, although its means are closer.</p>
      </>
    ),
  },
  {
    id: "xm-17", band: 1, from: LOGIT,
    statement: <>80% of the cases are yes. A model says 0.8 for everybody. What&rsquo;s its average log loss (natural logarithm, two decimals)? And what is it for a model that says 0.5 for everybody?</>,
    answer: r`0.50,\ \ 0.69`, verify: "0.50, 0.69",
    solution: (
      <>
        <MathBlock>{r`-0.8\ln 0.8 - 0.2\ln 0.2 \approx 0.179 + 0.322 = 0.50, \qquad \ln 2 \approx 0.69.`}</MathBlock>
        <p><strong>Check:</strong> the first number is the entropy of 80 to 20, in natural units. No constant does better, and a model with features has to beat it to be worth anything.</p>
      </>
    ),
  },
  {
    id: "xm-18", band: 2, many: true, from: FOLDS,
    statement: <>Your model has a high variance: small changes of the training rows change its predictions a lot. Which steps usually lower the variance?</>,
    options: opts(<>more neighbours in k-nearest neighbours</>, <>a larger ridge penalty</>, <>a deeper decision tree</>, <>more training rows of the same kind</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A averages over more rows. B pulls the weights towards 0, so they jump less. D gives every estimate more to stand on.</p>
        <p><strong>C</strong> does the opposite. Each leaf holds fewer rows, and a single row can change its answer.</p>
        <p><strong>Check:</strong> A and B pay with more bias. D doesn&rsquo;t, but it costs data.</p>
      </>
    ),
  },
  {
    id: "xm-19", band: 3, from: STREET,
    statement: <>There&rsquo;s one positive point, (5, 1), and one negative point, (1, 1). How long is <M>{r`\mathbf w`}</M> for the widest street, with the edges at ±1? Both points have the same dual weight <M>α</M>. How large is it?</>,
    hints: [<span key="1">With only two points, the width of the street is their distance. How does the width depend on <M>{r`|\mathbf w|`}</M>?</span>, <span key="2"><M>{r`\mathbf w = \alpha\,\mathbf x_+ - \alpha\,\mathbf x_-`}</M>. Compare the lengths of both sides.</span>],
    answer: r`\tfrac12,\ \ \tfrac18`, verify: "1/2, 1/8",
    technique: "two points: width is distance, and w lies along it",
    solution: (
      <>
        <p>The points are 4 apart, so <M>{r`\tfrac{2}{|\mathbf w|} = 4`}</M> and <M>{r`|\mathbf w| = \tfrac12`}</M>. And <M>{r`\mathbf w = \alpha(5 - 1,\, 0)`}</M>, so <M>{r`4\alpha = \tfrac12`}</M>.</p>
        <p><strong>Check:</strong> with <M>{r`\mathbf w = (\tfrac12, 0)`}</M> and <M>{r`b = -\tfrac32`}</M>, the two points have the values 1 and −1. For two points at distance <M>d</M>, it&rsquo;s always <M>{r`\alpha = 2/d^2`}</M>.</p>
      </>
    ),
  },
  {
    id: "xm-20", band: 1, from: MEANS,
    statement: <>A group holds the numbers 1, 2, 3, 4 and 40. Where&rsquo;s its centre in k-means? Which number is its medoid? And what&rsquo;s the sum of the distances from the medoid?</>,
    answer: r`10,\ \ 3,\ \ 41`, verify: "10, 3, 41",
    solution: (
      <>
        <p>The mean is <M>{r`\tfrac{50}{5} = 10`}</M>. The medoid is the member with the smallest sum of distances, here the middle one: <M>{r`2 + 1 + 0 + 1 + 37 = 41`}</M>.</p>
        <p><strong>Check:</strong> from 10, the sum would be 60. One outlier drags the mean to a place where nobody lives. The medoid hardly notices it.</p>
      </>
    ),
  },
  {
    id: "xm-21", band: 1, from: LINE,
    statement: <>The target has the standard deviation 5 (dividing by <M>n</M>). A least squares line with an intercept has a root mean squared error of 3 on the same rows, and its slope is negative. What&rsquo;s <M>{r`R^2`}</M>? And what&rsquo;s the correlation of <M>x</M> and <M>y</M>?</>,
    answer: r`0.64,\ \ -0.8`, verify: "0.64, -0.8",
    solution: (
      <>
        <MathBlock>{r`R^2 = 1 - \frac{3^2}{5^2} = 0.64, \qquad r = -\sqrt{0.64} = -0.8.`}</MathBlock>
        <p>For a line with one feature, <M>{r`R^2`}</M> is the square of the correlation, and the sign comes from the slope.</p>
        <p><strong>Check:</strong> the line explains 64% of the variance, and yet the typical error only shrinks from 5 to 3.</p>
      </>
    ),
  },
  {
    id: "xm-22", band: 3, from: NET,
    statement: <>
      A perceptron starts with <M>{r`\mathbf w = (0, 0)`}</M> and <M>{r`b = 0`}</M>. It sees (2, 1) with the label +1 and (1, 3) with the label −1, again and again in turn. A point counts as wrong if its sum is 0 or has the wrong sign. Then <M>{r`y\,\mathbf x`}</M> is added to <M>{r`\mathbf w`}</M> and <M>y</M> to <M>b</M>. What are <M>{r`\mathbf w`}</M> (both entries) and <M>b</M> after each point has been seen once? And
      how many updates does it make until both are right?
    </>,
    hints: [<span key="1">Just do it, and write one line for each step. There are fewer than ten.</span>, <span key="2">After an update for the second point, look again whether the first one is still right.</span>],
    answer: r`1,\ -2,\ 0,\ \ 5`, verify: "1, -2, 0, 5",
    technique: "one line for each step, and a sum of 0 is a mistake",
    solution: (
      <>
        <MathBlock>{r`\begin{array}{l|r|l|r} \text{point} & \text{sum} & \mathbf w & b \\ \hline (2, 1) & 0 & (2, 1) & 1 \\ (1, 3) & 6 & (1, -2) & 0 \\ (2, 1) & 0 & (3, -1) & 1 \\ (1, 3) & 1 & (2, -4) & 0 \\ (2, 1) & 0 & (4, -3) & 1 \\ (1, 3) & -4 & \text{right} & \\ (2, 1) & 6 & \text{right} & \end{array}`}</MathBlock>
        <p>After the first two lines: (1, −2) and 0. In all, five updates.</p>
        <p><strong>Check:</strong> the first point was wrong three times and the second one twice: <M>{r`3(2, 1) - 2(1, 3) = (4, -3)`}</M>, and <M>{r`b = 3 - 2 = 1`}</M>.</p>
      </>
    ),
  },
  {
    id: "xm-23", band: 2, from: NEAR,
    statement: <>Rows are spread evenly over a cube whose sides have the length 1. You want a smaller cube that holds 10% of all rows. How long is its side with one feature? And with ten features (two decimals)?</>,
    answer: r`0.1,\ \ 0.79`, verify: "0.1, 0.79",
    solution: (
      <>
        <p>With <M>d</M> features, a cube with side <M>s</M> holds the share <M>{r`s^d`}</M>. So <M>{r`s = 0.1^{1/d}`}</M>: 0.1 for one feature, and <M>{r`0.1^{0.1} \approx 0.79`}</M> for ten.</p>
        <p><strong>Check:</strong> <M>{r`0.79^{10} \approx 0.095`}</M>. A &ldquo;neighbourhood&rdquo; that reaches over four fifths of every feature isn&rsquo;t a neighbourhood any more.</p>
      </>
    ),
  },
  {
    id: "xm-24", band: 2, many: true, from: LINKS,
    statement: <>You run each method twice on the same data. Which ones are certain to give the same result both times?</>,
    options: opts(<>k-means, started from random centres</>, <>complete linkage, if all distances in every step are different</>, <>ridge regression with a fixed penalty above 0</>, <>a network with hidden units, trained from random weights</>),
    verify: "B, C",
    solution: (
      <>
        <p>B always joins the nearest two groups, and there&rsquo;s nothing to choose. C has a formula with exactly one answer.</p>
        <p><strong>A</strong> and <strong>D</strong> depend on the start. Both go downhill until they get stuck, and different starts can end in different valleys.</p>
        <p><strong>Check:</strong> A and D minimise something with several valleys. The goal of ridge is a bowl with one lowest point.</p>
      </>
    ),
  },
  {
    id: "xm-25", band: 2, many: true, from: LOGIT,
    statement: <>Two classes, two features. For which classifiers is the border always a straight line, whatever the training rows are (as long as there is a border)?</>,
    options: opts(<>logistic regression on the two features, with the threshold 0.8</>, <>one nearest neighbour</>, <>Gaussian naive Bayes, with separate variances for each class</>, <>a support vector machine with the kernel <M>{r`K(\mathbf x, \mathbf z) = \mathbf x \cdot \mathbf z`}</M></>),
    verify: "A, D",
    solution: (
      <>
        <p>A: the probability is 0.8 where the sum <M>{r`\mathbf w \cdot \mathbf x + b`}</M> is <M>{r`\ln 4`}</M>. That&rsquo;s a line, parallel to the one for 0.5. D: this kernel is the plain machine without any detour.</p>
        <p><strong>B</strong> has a border made of many pieces. <strong>C</strong>: with different variances, squares are left over, and the border is curved.</p>
        <p><strong>Check:</strong> the border is straight if comparing the two classes leaves nothing but a weighted sum of the features.</p>
      </>
    ),
  },
];
