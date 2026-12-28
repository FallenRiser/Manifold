import { RowTable } from "@/components/dbDraw";
import { Solve } from "@/components/Solve";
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
      <Solve
        idea={<>Work with <strong>shares of all cases</strong>. The positives are only 1%, so even a small false alarm rate among the many negatives makes a lot of alarms. Precision asks: of all alarms, how many are right?</>}
        steps={[
          { do: <>Of all cases, 1% are positive, and 90% of these are found.</>, math: r`0.01 \cdot 0.9 = 0.009` },
          { do: <>99% are negative, and 5% of these give a false alarm.</>, math: r`0.99 \cdot 0.05 = 0.0495` },
          { do: <>The precision is the found ones, divided by all alarms.</>, math: r`\frac{0.009}{0.009 + 0.0495} = \frac{0.009}{0.0585} = \frac{2}{13} \approx 0.15` },
          { do: <>Accuracy: found, plus negatives left in peace.</>, math: r`0.009 + 0.99 \cdot 0.95 = 0.009 + 0.9405 = 0.9495` },
        ]}
        check={<>Saying no to everybody would have the accuracy 0.99. So for rare cases accuracy tells you nothing. Out of 10,000 people: 90 right alarms against 495 false ones.</>}
      />
    ),
  },
  {
    id: "xm-2", band: 3, from: STREET,
    statement: <>The negative points are (0, 0) and (0, 4). The positive ones are (4, 0), (4, 4) and (16, 2). Where does the middle of the widest street cross the <M>x</M> axis? And where would the border be if you sent each point to the nearer class mean instead?</>,
    hints: [<span key="1">Which points decide about the street? And which ones decide about a mean?</span>, <span key="2">The street only knows the points on its edges. The far point (16, 2) isn&rsquo;t one of them, but it moves the mean.</span>],
    answer: r`2,\ \ 4`, verify: "2, 4",
    technique: "ask which points a method listens to",
    solution: (
      <Solve
        idea={<>The <strong>widest street</strong> only looks at the nearest points of the two classes. The <strong>nearest mean</strong> rule looks at all points. So a single distant point changes the second, not the first.</>}
        steps={[
          { do: <>The classes face each other at x = 0 and x = 4. The middle of the street.</>, math: r`2` },
          { do: <>The nearest mean uses the centre of each class.</>, math: r`\left(\frac{4 + 4 + 16}{3}, 2\right) = (8, 2), \qquad (0, 2)` },
          { do: <>The border lies halfway between the two means, so it crosses the x axis at</>, math: r`4` },
        ]}
        check={<>With the means, two of the positive training points stand right on the border. The point at 16 has pulled it there, although nobody would have mistaken it for a negative one.</>}
      />
    ),
  },
  {
    id: "xm-3", band: 1, from: LINE,
    statement: <>Fit the least squares line to the points (0, 1), (2, 3) and (4, 8). What are the slope and the intercept? What does it predict at <M>{r`x = 6`}</M>?</>,
    answer: r`1.75,\ \ 0.5,\ \ 11`, verify: "1.75, 0.5, 11",
    solution: (
      <Solve
        idea={<>The usual recipe: distances from the means, products divided by squares, and the line through the point of means.</>}
        steps={[
          { do: <>The means are 2 and 4. The distances: −2, 0, 2 for x and −3, −1, 4 for y.</>, math: r`w = \frac{(-2)(-3) + 0 \cdot (-1) + 2 \cdot 4}{4 + 0 + 4} = \frac{14}{8} = 1.75` },
          { do: <>The line passes through the point of means, (2, 4).</>, math: r`4 - 1.75 \cdot 2 = 0.5` },
          { do: <>Put in x = 6.</>, math: r`0.5 + 1.75 \cdot 6 = 11` },
        ]}
        check={<>The line gives 0.5, 4 and 7.5. The residuals are 0.5, −1 and 0.5. They add up to 0.</>}
      />
    ),
  },
  {
    id: "xm-4", band: 2, many: true, from: AXES,
    statement: <>One feature is given in metres, and you change it to centimetres. The others stay as they are. What can change?</>,
    options: opts(<>the groups that k-means finds</>, <>the rows that end up in the same leaf of a decision tree</>, <>the predictions of least squares with an intercept</>, <>the direction of the first principal component</>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>Which methods look at <strong>distances or variances</strong>? For them a feature with numbers 100 times as large takes over. Methods that only compare, or that give each feature its own weight, don’t care.</>}
        choices={[
          <>Differences in this feature now count 100 times as much.</>,
          <>A tree only asks “larger or smaller?”, and the cut moves along.</>,
          <>The weight becomes 100 times smaller, and the prediction stays the same.</>,
          <>The feature now has 10,000 times the variance and draws the component to itself.</>,
        ]}
        right="A, D"
        check={<>With a ridge penalty C would change as well, because the penalty looks at the size of the weights. So: when in doubt, scale.</>}
      />
    ),
  },
  {
    id: "xm-5", band: 2, from: NEAR,
    statement: <>Six rows with one feature: 1 (A), 2 (A), 4.5 (B), 6 (B), 7 (A) and 10 (B). You use one nearest neighbour. How many of the six are predicted wrongly if each row may find itself? And how many in leave-one-out?</>,
    answer: r`0,\ \ 3`, verify: "0, 3",
    solution: (
      <Solve
        idea={<>With one nearest neighbour, every row finds <strong>itself</strong> first, at the distance 0. That says nothing about new rows. Leave-one-out forbids it: each row has to find another one.</>}
        steps={[
          { do: <>With itself, every row finds its own label at the distance 0. So there’s no mistake.</>, math: r`0` },
          { do: <>Without itself. Go through the six.</>, why: <><RowTable cols="row label nearest says" rows="1 A 2 A | 2 A 1 A | 4.5 B 6 B | 6 B 7 A | 7 A 6 B | 10 B 7 A" /><MathBlock tight>{r`3 \text{ mistakes}`}</MathBlock></> },
        ]}
        check={<>6, 7 and 10 are predicted wrongly. The training error of one nearest neighbour is always 0, if no two equal rows have different labels. So never choose k by it.</>}
      />
    ),
  },
  {
    id: "xm-6", band: 2, from: MEANS,
    statement: <>Four points: (0, 0), (0, 2), (4, 0) and (4, 2). k-means starts with the centres (2, 0) and (2, 2). What&rsquo;s the sum of squared distances when it stops? And what&rsquo;s the smallest sum that two groups can have?</>,
    answer: r`16,\ \ 4`, verify: "16, 4",
    solution: (
      <Solve
        idea={<>Follow the two steps of k-means from this start. If neither changes anything, it stops, even if there’s a better grouping. So compare the two ways to split a rectangle.</>}
        steps={[
          { do: <>The first centre gets (0, 0) and (4, 0). Their mean is (2, 0) again. The other one likewise. It stops at once. Each point is 2 away.</>, math: r`4 \cdot 2^2 = 16` },
          { do: <>Left against right: the centres (0, 1) and (4, 1), each point 1 away.</>, math: r`4 \cdot 1^2 = 4` },
        ]}
        check={<>k-means only promises that no single step helps. It can sit in a bad valley. That’s why you run it from several starts and keep the best.</>}
      />
    ),
  },
  {
    id: "xm-7", band: 2, from: BAYES,
    statement: <>Yes and no are equally frequent. A feature value is twice as common in yes as in no. By mistake, the feature stands in the table three times, under different names. What&rsquo;s the right probability of yes for a row with this value? And what does naive Bayes say?</>,
    answer: r`\tfrac23,\ \ \tfrac89`, verify: "2/3, 8/9",
    solution: (
      <Solve
        idea={<>One piece of evidence turns the odds from 1 to 1 into 2 to 1. Naive Bayes assumes that the features are independent inside each class. So three copies count as <strong>three</strong> pieces of evidence.</>}
        steps={[
          { do: <>The truth: the classes are equal, and the value is twice as common in yes. So the odds are 2.</>, math: r`\text{odds } 2 \quad\Rightarrow\quad \frac23` },
          { do: <>Naive Bayes multiplies three times.</>, math: r`2^3 = 8 \quad\Rightarrow\quad \frac89` },
        ]}
        check={<>The decision is still “yes”. So copies don’t change the winner here, but they make the model too sure of itself. That hurts most when you need the probability.</>}
      />
    ),
  },
  {
    id: "xm-8", band: 1, from: NET,
    statement: <>A small network has two inputs, two hidden ReLU units and a linear output: <M>{r`h_1 = \operatorname{ReLU}(x_1 + x_2)`}</M>, <M>{r`h_2 = \operatorname{ReLU}(x_1 + x_2 - 1)`}</M> and <M>{r`y = h_1 - 2h_2`}</M>. What does it give for (0, 0), for (1, 0) and for (1, 1)?</>,
    answer: r`0,\ \ 1,\ \ 0`, verify: "0, 1, 0",
    solution: (
      <Solve
        idea={<>Go forwards: first the sums of the hidden units, then ReLU (negative becomes 0), then the output. Do it for each input.</>}
        steps={[
          { do: <>Work it out.</>, why: <><RowTable cols="input sum h1 h2 y" rows="(0,_0) 0 0 0 0 | (1,_0) 1 1 0 1 | (1,_1) 2 2 1 0" />For (1, 1): <M>{r`h_2 = 2 - 1 = 1`}</M> and <M>{r`y = 2 - 2 \cdot 1 = 0`}</M>.<MathBlock tight>{r`0, \quad 1, \quad 0`}</MathBlock></> },
        ]}
        check={<>It says 1 exactly if <strong>one</strong> of the two inputs is 1. No single neuron can do that, because no line separates the two cases. The second hidden unit takes the “too much” away again.</>}
      />
    ),
  },
  {
    id: "xm-9", band: 2, from: FOLDS,
    statement: <>You have 500 rows. An outer 5-fold cross-validation estimates the error. In each round, an inner 10-fold cross-validation on the outer training rows chooses between 4 settings, and the winner is trained once more on all these rows. How many models are trained in all? And on how many rows is each inner model trained?</>,
    answer: r`205,\ \ 360`, verify: "205, 360",
    solution: (
      <Solve
        idea={<>Count from the inside. In every outer round: 4 settings times 10 inner folds, plus one final training of the winner. And for the number of rows: first the outer test fold goes, then the inner one.</>}
        steps={[
          { do: <>In one outer round, each of the 4 settings is trained 10 times, and the winner once more.</>, math: r`4 \cdot 10 + 1 = 41` },
          { do: <>That happens in each of the 5 outer rounds.</>, math: r`5 \cdot 41 = 205` },
          { do: <>The outer training part has 400 rows. An inner model leaves out a tenth of these.</>, math: r`400 - 40 = 360` },
        ]}
        check={<>The 100 rows of an outer test fold are never seen by the 41 models of that round, not even for choosing the setting. That’s what makes the estimate honest.</>}
      />
    ),
  },
  {
    id: "xm-10", band: 2, from: AXES,
    statement: <>The covariance matrix of two features is <M>{r`\begin{pmatrix}6&2\\2&3\end{pmatrix}`}</M>. What are the variances along the two principal components, the larger one first? And how much does the first component go up in the second feature for each step of 1 in the first?</>,
    answer: r`7,\ \ 2,\ \ \tfrac12`, verify: "7, 2, 1/2",
    solution: (
      <Solve
        idea={<>The variances are the <strong>eigenvalues</strong>. For a 2 by 2 matrix you only need their sum (the trace) and their product (the determinant). The direction follows from one row of the equation.</>}
        steps={[
          { do: <>The two variances add up to the trace, and multiply to the determinant.</>, math: r`6 + 3 = 9, \qquad 6 \cdot 3 - 2 \cdot 2 = 14` },
          { do: <>Two numbers with the sum 9 and the product 14.</>, math: r`7, \qquad 2` },
          { do: <>The direction (a, b) for 7, from the first row.</>, math: r`6a + 2b = 7a \quad\Rightarrow\quad b = \frac12 a` },
        ]}
        check={<>Multiply: <M>{r`\begin{pmatrix} 6 & 2 \\ 2 & 3 \end{pmatrix} (2, 1) = (14, 7) = 7 \cdot (2, 1)`}</M>. So (2, 1) is the first component, and it goes up <M>{r`\frac12`}</M> for each step to the right.</>}
      />
    ),
  },
  {
    id: "xm-11", band: 2, from: TREE,
    statement: <>A decision tree has three leaves. In the training rows they hold 30 yes and 10 no, 5 yes and 35 no, and 10 yes and 12 no. Each leaf says what most of its rows are. What are the precision and the recall for <em>yes</em> on these rows?</>,
    answer: r`\tfrac34,\ \ \tfrac23`, verify: "3/4, 2/3",
    solution: (
      <Solve
        idea={<>Each leaf says what <strong>most</strong> of its rows are. So first see which leaves say yes. Then collect the four counts over all leaves.</>}
        steps={[
          { do: <>Only the first leaf says yes (30 against 10).</>, math: r`\text{true positives } 30, \qquad \text{false positives } 10` },
          { do: <>The yes rows in the other leaves are missed.</>, math: r`5 + 10 = 15` },
          { do: <>The precision divides by all who were called yes, and the recall by all real yes rows.</>, math: r`\frac{30}{40} = \frac34, \qquad \frac{30}{45} = \frac23` },
        ]}
        check={<>If the third leaf said yes too, the recall would rise to <M>{r`\frac{40}{45}`}</M> and the precision fall to <M>{r`\frac{40}{62}`}</M>. So the threshold in the leaves is a dial, just as for other classifiers.</>}
      />
    ),
  },
  {
    id: "xm-12", band: 2, from: RIDGE,
    statement: <>One centred feature has <M>{r`S_{xx} = 20`}</M> and <M>{r`S_{xy} = 60`}</M>. For which penalty <M>λ</M> does ridge give exactly half of the least squares slope? And what&rsquo;s the slope for <M>{r`\lambda = 40`}</M>?</>,
    answer: r`20,\ \ 1`, verify: "20, 1",
    solution: (
      <Solve
        idea={<>With one centred feature, ridge gives <M>{r`\frac{S_{xy}}{S_{xx} + \lambda}`}</M>. The penalty is simply added below the line.</>}
        steps={[
          { do: <>Without a penalty, the slope is <M>{r`\frac{S_{xy}}{S_{xx}}`}</M>.</>, math: r`\frac{60}{20} = 3` },
          { do: <>Ridge adds <M>{r`\lambda`}</M> below. Set the result to half of 3, and solve.</>, math: r`\frac{60}{20 + \lambda} = 1.5 \quad\Rightarrow\quad 20 + \lambda = 40 \quad\Rightarrow\quad \lambda = 20` },
          { do: <>For <M>{r`\lambda = 40`}</M>, put it in.</>, math: r`\frac{60}{60} = 1` },
        ]}
        check={<>The slope is halved exactly when the penalty is as large as <M>{r`S_{xx}`}</M>. With ten times as many rows <M>{r`S_{xx}`}</M> would be ten times as large, and you’d need ten times the penalty for the same effect.</>}
      />
    ),
  },
  {
    id: "xm-13", band: 1, from: LINKS,
    statement: <>The numbers 0, 3, 4, 9 and 10 are clustered bottom-up. At which height do the last two groups join with single linkage? And with complete linkage?</>,
    answer: r`5,\ \ 10`, verify: "5, 10",
    solution: (
      <Solve
        idea={<>Follow the joins on the line. The first ones are the same for both methods. For the last join, single linkage takes the <strong>nearest</strong> two members of the groups, complete linkage the <strong>farthest</strong>.</>}
        steps={[
          { do: <>First 3 with 4 and 9 with 10, at the height 1. Then 0 joins the group 3, 4.</> },
          { do: <>The last join: 0, 3, 4 against 9, 10.</>, math: r`\text{nearest: } 9 - 4 = 5, \qquad \text{farthest: } 10 - 0 = 10` },
        ]}
        check={<>With complete linkage the last height is always the largest distance there is. With single linkage it’s the largest gap between neighbours.</>}
      />
    ),
  },
  {
    id: "xm-14", band: 2, many: true, from: TREE,
    statement: <>Four rows: (0, 0) and (1, 1) are <em>no</em>, (0, 1) and (1, 0) are <em>yes</em>. Which models can classify all four training rows correctly?</>,
    options: opts(<>a decision tree with at most two questions on each path</>, <>logistic regression on the two features</>, <>one nearest neighbour</>, <>naive Bayes, trained on these four rows</>),
    verify: "A, C",
    solution: (
      <Solve
        idea={<>That’s the classic “exactly one of the two” pattern. No line separates it, and each feature alone says nothing. So ask for each model: can it look at the <strong>combination</strong> of the features?</>}
        choices={[
          <>Ask for the first feature, and then in both branches for the second.</>,
          <>Logistic regression draws one straight line. (0, 1) and (1, 0) would have to be on one side, (0, 0) and (1, 1) on the other. But the two pairs cross in the middle, so no line does it.</>,
          <>When it classifies its own training rows, the nearest row to each is that row itself, at the distance 0. So it repeats the label it has stored, and all four are right.</>,
          <>In both classes each feature is 1 half of the time. So all scores are equal.</>,
        ]}
        right="A, C"
        check={<>What decides is the combination. Give logistic regression a third feature <M>{r`x_1 x_2`}</M>, and it can do it too. That’s what a hidden layer or a kernel does for you.</>}
      />
    ),
  },
  {
    id: "xm-15", band: 2, from: COUNTS,
    statement: <>A false alarm costs 2, and a missed case costs 8. A model gives you good probabilities. From which probability on should you raise the alarm? For a case with the probability 0.3, what does it cost on average if you <em>do</em> raise it?</>,
    answer: r`0.2,\ \ 1.4`, verify: "0.2, 1.4",
    solution: (
      <Solve
        idea={<>Compare the <strong>average</strong> cost of both decisions for a case with the probability p. An alarm is wrong with <M>{r`1 - p`}</M>, silence is wrong with p. The threshold is where both cost the same.</>}
        steps={[
          { do: <>With the probability <M>{r`p`}</M>, an alarm costs 2 if it’s false, and silence costs 8 if it’s a real case. Set them equal.</>, math: r`2(1 - p) = 8p \quad\Rightarrow\quad 2 = 10p \quad\Rightarrow\quad p = 0.2` },
          { do: <>At 0.3, an alarm is false in 70% of the cases.</>, math: r`2 \cdot 0.7 = 1.4` },
        ]}
        check={<>Silence would cost <M>{r`8 \cdot 0.3 = 2.4`}</M>, more. So the alarm is right, although “no” is more likely. The threshold 0.5 is only right if both mistakes cost the same.</>}
      />
    ),
  },
  {
    id: "xm-16", band: 2, from: FISHER,
    statement: <>The within-class scatter is <M>{r`S_W = \begin{pmatrix}4&0\\0&1\end{pmatrix}`}</M>, and the class means differ by (4, 2). Fisher&rsquo;s direction is a multiple of <M>{r`(1, a)`}</M>. What&rsquo;s <M>a</M>? And how large is Fisher&rsquo;s ratio in this direction, the squared distance of the projected means divided by the projected within-class scatter?</>,
    answer: r`2,\ \ 8`, verify: "2, 8",
    solution: (
      <Solve
        idea={<>Fisher’s direction is <M>{r`S_W^{-1}\mathbf d`}</M>. With a diagonal matrix simply divide each entry of the difference by its scatter. Then put the direction into the ratio.</>}
        steps={[
          { do: <>The matrix is diagonal, so divide each entry of the difference by its scatter.</>, math: r`\left(\frac44, \frac21\right) = (1, 2) \quad\Rightarrow\quad a = 2` },
          { do: <>The projected distance, and the projected scatter.</>, math: r`1 \cdot 4 + 2 \cdot 2 = 8, \qquad 4 \cdot 1^2 + 1 \cdot 2^2 = 8` },
          { do: <>Fisher’s ratio is the squared projected distance, divided by the projected scatter.</>, math: r`\frac{8^2}{8} = 8` },
        ]}
        check={<>Each feature brings a part: <M>{r`\frac{16}{4} + \frac41 = 8`}</M>. Along the line between the means, (2, 1), it’s only <M>{r`\frac{100}{17} \approx 5.9`}</M>. The second feature is steadier, so it deserves more weight.</>}
      />
    ),
  },
  {
    id: "xm-17", band: 1, from: LOGIT,
    statement: <>80% of the cases are yes. A model says 0.8 for everybody. What&rsquo;s its average log loss (natural logarithm, two decimals)? And what is it for a model that says 0.5 for everybody?</>,
    answer: r`0.50,\ \ 0.69`, verify: "0.50, 0.69",
    solution: (
      <Solve
        idea={<>The log loss is the average of minus the logarithm of the probability given to what happened. For 80% of the cases that’s the prediction, for 20% it’s 1 minus the prediction.</>}
        steps={[
          { do: <>A yes costs <M>{r`-\ln 0.8`}</M> and a no costs <M>{r`-\ln 0.2`}</M>. Weight them with their shares.</>, math: r`-0.8 \ln 0.8 - 0.2 \ln 0.2 \approx 0.179 + 0.322 \approx 0.50` },
          { do: <>With 0.5 for everybody, every case costs the same.</>, math: r`-\ln 0.5 = \ln 2 \approx 0.69` },
        ]}
        check={<>The first number is the entropy of 80 to 20 (in natural units). No constant does better. So a model with features has to beat 0.50 to be worth anything, not 0.69.</>}
      />
    ),
  },
  {
    id: "xm-18", band: 2, many: true, from: FOLDS,
    statement: <>Your model has a high variance: small changes of the training rows change its predictions a lot. Which steps usually lower the variance?</>,
    options: opts(<>more neighbours in k-nearest neighbours</>, <>a larger ridge penalty</>, <>a deeper decision tree</>, <>more training rows of the same kind</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>High variance means that the model follows its training rows too closely. What helps is averaging over more, less freedom, or more data. What gives more freedom makes it worse.</>}
        choices={[
          <>With more neighbours, each answer is an average over more rows. If one training row changes, it moves the average only a little. So the predictions jump less.</>,
          <>The penalty pulls the weights towards 0. So they can’t jump about so much when a few training rows change, and the predictions get steadier.</>,
          <>Each leaf holds fewer rows, and a single row can change its answer.</>,
          <>Every estimate now rests on more rows. If a few of them change, that hardly matters. So the model changes less.</>,
        ]}
        right="A, B, D"
        check={<>A and B pay with more bias: too much of them, and the model gets too simple. D doesn’t, but it costs data.</>}
      />
    ),
  },
  {
    id: "xm-19", band: 3, from: STREET,
    statement: <>There&rsquo;s one positive point, (5, 1), and one negative point, (1, 1). How long is <M>{r`\mathbf w`}</M> for the widest street, with the edges at ±1? Both points have the same dual weight <M>α</M>. How large is it?</>,
    hints: [<span key="1">With only two points, the width of the street is their distance. How does the width depend on <M>{r`|\mathbf w|`}</M>?</span>, <span key="2"><M>{r`\mathbf w = \alpha\,\mathbf x_+ - \alpha\,\mathbf x_-`}</M>. Compare the lengths of both sides.</span>],
    answer: r`\tfrac12,\ \ \tfrac18`, verify: "1/2, 1/8",
    technique: "two points: width is distance, and w lies along it",
    solution: (
      <Solve
        idea={<>With one point in each class the street stands across their connection, and its width is their distance. <M>{r`\mathbf w`}</M> is the sum of weight times label times point, here <M>{r`\alpha`}</M> times the difference of the two points.</>}
        steps={[
          { do: <>The street fills the whole distance between the two points, and that’s 4.</>, math: r`\frac{2}{|\mathbf w|} = 4 \quad\Rightarrow\quad |\mathbf w| = \frac12` },
          { do: <><M>{r`\mathbf w = \alpha (5 - 1, 1 - 1) = (4\alpha, 0)`}</M>.</>, math: r`4\alpha = \frac12 \quad\Rightarrow\quad \alpha = \frac18` },
        ]}
        check={<>With <M>{r`\mathbf w = (\frac12, 0)`}</M> and <M>{r`b = -\frac32`}</M> the two points have the values 1 and −1. For two points at the distance d it’s always <M>{r`\alpha = \frac{2}{d^2}`}</M>: <M>{r`\frac{2}{16} = \frac18`}</M>.</>}
      />
    ),
  },
  {
    id: "xm-20", band: 1, from: MEANS,
    statement: <>A group holds the numbers 1, 2, 3, 4 and 40. Where&rsquo;s its centre in k-means? Which number is its medoid? And what&rsquo;s the sum of the distances from the medoid?</>,
    answer: r`10,\ \ 3,\ \ 41`, verify: "10, 3, 41",
    solution: (
      <Solve
        idea={<>k-means takes the <strong>mean</strong>, k-medoids takes the member with the smallest sum of distances. On a line that’s the one in the middle. An outlier drags the mean along, not the middle.</>}
        steps={[
          { do: <>The centre in k-means is the mean.</>, math: r`\frac{1 + 2 + 3 + 4 + 40}{5} = 10` },
          { do: <>The medoid is a member with the smallest sum of distances. On a line that’s the middle one.</>, math: r`3` },
          { do: <>Add up its distances to all five.</>, math: r`2 + 1 + 0 + 1 + 37 = 41` },
        ]}
        check={<>From 10 the sum would be <M>{r`9 + 8 + 7 + 6 + 30 = 60`}</M>. One outlier has dragged the mean to a place where nobody lives. The medoid hardly notices it.</>}
      />
    ),
  },
  {
    id: "xm-21", band: 1, from: LINE,
    statement: <>The target has the standard deviation 5 (dividing by <M>n</M>). A least squares line with an intercept has a root mean squared error of 3 on the same rows, and its slope is negative. What&rsquo;s <M>{r`R^2`}</M>? And what&rsquo;s the correlation of <M>x</M> and <M>y</M>?</>,
    answer: r`0.64,\ \ -0.8`, verify: "0.64, -0.8",
    solution: (
      <Solve
        idea={<><M>{r`R^2`}</M> compares the squared error of the line with that of the mean. The squared standard deviation is exactly the mean squared error of “always the mean”. So the squares of the two numbers are enough.</>}
        steps={[
          { do: <><M>{r`R^2`}</M> is 1 minus the squared error, divided by the variance.</>, math: r`1 - \frac{3^2}{5^2} = 1 - \frac{9}{25} = 0.64` },
          { do: <>The correlation: the root, with the sign of the slope.</>, math: r`-\sqrt{0.64} = -0.8` },
        ]}
        check={<>The line explains 64% of the variance, and yet the typical error only shrinks from 5 to 3. So an impressive <M>{r`R^2`}</M> can mean a modest gain in practice.</>}
      />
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
      <Solve
        idea={<>Follow the <strong>perceptron rule</strong>: work out the sum. If it’s 0 or has the wrong sign, add label times point to the weights, and the label to b. Go on until a whole round passes without a mistake.</>}
        steps={[
          { do: <>Step by step. The label of (2, 1) is +1, that of (1, 3) is −1.</>, why: <><RowTable cols="point sum weights b" rows="(2,_1) 0 (2,_1) 1 | (1,_3) 6 (1,_-2) 0 | (2,_1) 0 (3,_-1) 1 | (1,_3) 1 (2,_-4) 0 | (2,_1) 0 (4,_-3) 1 | (1,_3) -4 right - | (2,_1) 6 right -" /></> },
          { do: <>After each point once (the second line).</>, math: r`(1, -2), \qquad b = 0` },
          { do: <>So count the updates in the table.</>, math: r`5` },
        ]}
        check={<>The first point was wrong three times, the second twice: <M>{r`3 (2, 1) - 2 (1, 3) = (4, -3)`}</M> and <M>{r`b = 3 - 2 = 1`}</M>. That’s the end result. So the weights are a sum of training points.</>}
      />
    ),
  },
  {
    id: "xm-23", band: 2, from: NEAR,
    statement: <>Rows are spread evenly over a cube whose sides have the length 1. You want a smaller cube that holds 10% of all rows. How long is its side with one feature? And with ten features (two decimals)?</>,
    answer: r`0.1,\ \ 0.79`, verify: "0.1, 0.79",
    solution: (
      <Solve
        idea={<>With d features, a cube with the side s holds the share <M>{r`s^d`}</M> of the rows. So for a given share, the side is the d-th root of it.</>}
        steps={[
          { do: <>With one feature, 10% of the length holds 10% of the rows.</>, math: r`s = 0.1` },
          { do: <>With ten features the volume is <M>{r`s^{10}`}</M>, and it has to be 0.1. So take the tenth root.</>, math: r`s = 0.1^{1/10} \approx 0.79` },
        ]}
        check={<><M>{r`0.79^{10} \approx 0.095`}</M>, about a tenth. A “neighbourhood” that reaches over four fifths of every feature isn’t a neighbourhood any more. That’s the curse of dimensionality.</>}
      />
    ),
  },
  {
    id: "xm-24", band: 2, many: true, from: LINKS,
    statement: <>You run each method twice on the same data. Which ones are certain to give the same result both times?</>,
    options: opts(<>k-means, started from random centres</>, <>complete linkage, if all distances in every step are different</>, <>ridge regression with a fixed penalty above 0</>, <>a network with hidden units, trained from random weights</>),
    verify: "B, C",
    solution: (
      <Solve
        idea={<>Is there any <strong>chance</strong> in the method, a random start for example? And if so, is there only one valley, so that it doesn’t matter? Ask both for each.</>}
        choices={[
          <>Where it ends depends on the random centres it started from. Two runs can end in different valleys, with different groups.</>,
          <>It always joins the nearest two groups. There’s nothing to choose.</>,
          <>With a penalty above 0, there’s always exactly one best set of weights, and a formula gives it. No chance is involved, so both runs agree.</>,
          <>The random weights put each run at another place in a landscape with many valleys. The two runs can end in different ones, with different predictions.</>,
        ]}
        right="B, C"
        check={<>A and D minimise something with several valleys. The goal of ridge is a bowl with a single lowest point. If you want the same result from A or D, fix the random seed.</>}
      />
    ),
  },
  {
    id: "xm-25", band: 2, many: true, from: LOGIT,
    statement: <>Two classes, two features. For which classifiers is the border always a straight line, whatever the training rows are (as long as there is a border)?</>,
    options: opts(<>logistic regression on the two features, with the threshold 0.8</>, <>one nearest neighbour</>, <>Gaussian naive Bayes, with separate variances for each class</>, <>a support vector machine with the kernel <M>{r`K(\mathbf x, \mathbf z) = \mathbf x \cdot \mathbf z`}</M></>),
    verify: "A, D",
    solution: (
      <Solve
        idea={<>The border is where the two classes are judged equal. It’s a straight line if comparing them leaves nothing but a <strong>weighted sum</strong> of the features plus a number.</>}
        choices={[
          <>The probability is 0.8 where the sum is <M>{r`\ln 4`}</M>. That’s a line, parallel to the one for 0.5.</>,
          <>Its border runs halfway between the nearest pairs of different classes. So it’s put together from many straight pieces and is usually jagged, not one line.</>,
          <>With different variances the squares don’t cancel. The border is curved.</>,
          <>With this kernel the machine works with the features just as they are. So it draws a straight line, as without any kernel.</>,
        ]}
        right="A, D"
        check={<>Careful with A: another threshold <strong>shifts</strong> the line, it doesn’t bend it. And C with equal variances would be straight as well.</>}
      />
    ),
  },
];
