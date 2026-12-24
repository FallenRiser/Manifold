import { M, MathBlock } from "@/components/Math";
import { opts } from "@/components/opts";
import type { Problem } from "@/components/Practice";

// Practice set for perceptron-to-mlp/by-hand. Recomputed in scripts/alg_cases/nets.py.
const r = String.raw;

export const NETWORK_PROBLEMS: Problem[] = [
  {
    id: "nw-a1", band: 1,
    statement: <>A neuron with a sigmoid has the weights (2, −1) and the bias 1. The input is (1, 3). What&rsquo;s its sum <M>z</M>, what&rsquo;s its output, and how steep is the sigmoid at that point?</>,
    answer: r`0,\ \ 0.5,\ \ 0.25`, verify: "0, 0.5, 0.25",
    solution: (
      <>
        <MathBlock>{r`z = 2 \cdot 1 - 1 \cdot 3 + 1 = 0, \qquad \sigma(0) = 0.5, \qquad p(1 - p) = 0.25.`}</MathBlock>
        <p><strong>Check:</strong> that&rsquo;s the steepest place of the whole curve. Everywhere else, one step in <M>z</M> changes the output by less.</p>
      </>
    ),
  },
  {
    id: "nw-a2", band: 1,
    statement: <>A fully connected network has 8 inputs, two hidden layers with 5 and 4 units, and 3 outputs. How many numbers does it learn, with a bias for every unit? And how many without any bias?</>,
    answer: r`84,\ \ 72`, verify: "84, 72",
    solution: (
      <>
        <MathBlock>{r`5 \cdot 9 + 4 \cdot 6 + 3 \cdot 5 = 45 + 24 + 15 = 84, \qquad 5 \cdot 8 + 4 \cdot 5 + 3 \cdot 4 = 72.`}</MathBlock>
        <p><strong>Check:</strong> the difference is one bias for each unit that adds something up: <M>{r`5 + 4 + 3 = 12`}</M>. The inputs have none.</p>
      </>
    ),
  },
  {
    id: "nw-a3", band: 1, many: true,
    statement: <>All inputs are 0 or 1. Which of these can a single neuron decide, with a step as its activation?</>,
    options: opts(<><M>{r`x_1`}</M> is on and <M>{r`x_2`}</M> is off.</>, <>At least two of three inputs are on.</>, <>Exactly one of two inputs is on.</>, <>All three inputs are equal.</>),
    verify: "A, B",
    solution: (
      <>
        <p>A: <M>{r`x_1 - x_2 \ge 0.5`}</M>. B: <M>{r`x_1 + x_2 + x_3 \ge 1.5`}</M>.</p>
        <p><strong>C</strong>: yes for (1, 0) and (0, 1), no for (0, 0) and (1, 1). The two pairs have the same midpoint, (0.5, 0.5). A line would have to put that point on both sides.</p>
        <p><strong>D</strong>: the same trouble. (0, 0, 0) and (1, 1, 1) are yes, (1, 0, 0) and (0, 1, 1) are no, and both pairs have the same midpoint.</p>
        <p><strong>Check:</strong> A and B ask whether a weighted count is large enough. C and D ask whether a count hits an exact value, and that takes two cuts.</p>
      </>
    ),
  },
  {
    id: "nw-a4", band: 1,
    statement: <>A perceptron has the weights (1, −2) and the bias 0. The point (3, 1) has the label −1. It&rsquo;s on the wrong side, so you make one update with step size 1. What are the two weights, the bias, and the new score of that point?</>,
    answer: r`-2,\ -3,\ -1,\ \ -10`, verify: "-2, -3, -1, -10",
    solution: (
      <>
        <p>The old score is <M>{r`3 - 2 = 1`}</M>, positive, and it should be negative. So take the point away: <M>{r`(1, -2) - (3, 1) = (-2, -3)`}</M>, and the bias becomes −1.</p>
        <MathBlock>{r`-2 \cdot 3 - 3 \cdot 1 - 1 = -10.`}</MathBlock>
        <p><strong>Check:</strong> the score always moves by <M>{r`|\mathbf x|^2 + 1`}</M>, here <M>{r`9 + 1 + 1 = 11`}</M>, in the right direction. And <M>{r`1 - 11 = -10`}</M>.</p>
      </>
    ),
  },
  {
    id: "nw-a5", band: 1, many: true,
    statement: <>Which are true about activation functions?</>,
    options: opts(<>The slope of the sigmoid is never larger than <M>{r`\tfrac14`}</M>.</>, <>The slope of tanh at 0 is 1.</>, <>For a positive input, the slope of ReLU is as large as the input.</>, <>For a large enough input, the sigmoid is exactly 1.</>),
    verify: "A, B",
    solution: (
      <>
        <p>A: it&rsquo;s <M>{r`p(1 - p)`}</M>, largest at <M>{r`p = \tfrac12`}</M>. B: the slope is <M>{r`1 - \tanh^2 z`}</M>, and <M>{r`\tanh 0 = 0`}</M>.</p>
        <p><strong>C</strong>: the <em>output</em> is as large as the input. The slope is 1, for 0.1 as well as for 100.</p>
        <p><strong>D</strong>: <M>{r`\frac1{1 + e^{-z}}`}</M> has a number above 1 below the line. It comes as close to 1 as you like and never gets there.</p>
        <p><strong>Check:</strong> D is also why the slope of a sigmoid never quite becomes 0. It only becomes so small that nothing is learned any more.</p>
      </>
    ),
  },
  {
    id: "nw-b1", band: 2,
    statement: <>A network has one input <M>x</M>, three hidden ReLU units and the output <M>{r`y = \operatorname{ReLU}(x) - 2\operatorname{ReLU}(x - 1) + \operatorname{ReLU}(x - 2)`}</M>. What&rsquo;s <M>y</M> at <M>{r`x = 1.5`}</M>, and at <M>{r`x = 3`}</M>? How many straight pieces does the graph have?</>,
    answer: r`0.5,\ \ 0,\ \ 4`, verify: "0.5, 0, 4",
    solution: (
      <>
        <MathBlock>{r`1.5 - 2 \cdot 0.5 + 0 = 0.5, \qquad 3 - 2 \cdot 2 + 1 = 0.`}</MathBlock>
        <p>The slope starts at 0, is 1 from 0 on, then <M>{r`1 - 2 = -1`}</M> from 1 on, and <M>{r`-1 + 1 = 0`}</M> from 2 on. So 4 pieces: a small tent on a flat line.</p>
        <p><strong>Check:</strong> three units give three bends, and three bends make four pieces. More isn&rsquo;t possible with one hidden layer of three units.</p>
      </>
    ),
  },
  {
    id: "nw-b2", band: 2,
    statement: <>One input, one hidden ReLU unit, one linear output: <M>{r`h = \operatorname{ReLU}(wx + b)`}</M>, <M>{r`\hat y = vh`}</M>, and the loss is <M>{r`\tfrac12(\hat y - y)^2`}</M>. Now <M>{r`w = 1`}</M>, <M>{r`b = -1`}</M>, <M>{r`v = 3`}</M>, <M>{r`x = 2`}</M> and <M>{r`y = 1`}</M>. Find the derivatives of the loss with respect to <M>v</M>, <M>w</M> and <M>b</M>.</>,
    answer: r`2,\ \ 12,\ \ 6`, verify: "2, 12, 6",
    solution: (
      <>
        <p>Forwards: <M>{r`h = 1`}</M> and <M>{r`\hat y = 3`}</M>. The blame at the output is <M>{r`3 - 1 = 2`}</M>.</p>
        <MathBlock>{r`\frac{\partial L}{\partial v} = 2 \cdot h = 2, \qquad \text{blame at } h:\ 2 \cdot v \cdot 1 = 6, \qquad \frac{\partial L}{\partial w} = 6x = 12, \qquad \frac{\partial L}{\partial b} = 6.`}</MathBlock>
        <p><strong>Check:</strong> nudge <M>w</M> to 1.01. Then <M>{r`h = 1.02`}</M>, <M>{r`\hat y = 3.06`}</M>, and the loss is <M>{r`\tfrac12 \cdot 2.06^2 = 2.1218`}</M>. It rose by about 0.12, which is <M>{r`12 \cdot 0.01`}</M>.</p>
      </>
    ),
  },
  {
    id: "nw-b3", band: 2, many: true,
    statement: <>For one training case, a hidden ReLU unit gets the sum −2. Which are true about this case?</>,
    options: opts(<>The loss doesn&rsquo;t change if you nudge a weight that leads <em>into</em> this unit a little.</>, <>The loss doesn&rsquo;t change if you nudge a weight that leads <em>out of</em> this unit.</>, <>The derivatives for all other hidden units are 0 as well.</>, <>For another training case, the same unit can still learn.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: the sum changes a little, but it stays negative, and the output stays 0. B: the output is 0, and any weight times 0 is 0. D: with other inputs the sum may be positive.</p>
        <p><strong>C</strong>: the other units have their own sums. If those are positive, they pass the blame on.</p>
        <p><strong>Check:</strong> a unit is only lost if its sum is negative for <em>every</em> case. Then nothing ever moves it again. That&rsquo;s called a dead unit.</p>
      </>
    ),
  },
  {
    id: "nw-b4", band: 2,
    statement: <>The last layer gives the scores 0, <M>{r`\ln 2`}</M> and <M>{r`\ln 5`}</M> to three classes, and softmax turns them into probabilities. The second class is the right one. With cross-entropy as the loss, what are its derivatives with respect to the three scores?</>,
    answer: r`\tfrac18,\ \ -\tfrac34,\ \ \tfrac58`, verify: "1/8, -3/4, 5/8",
    solution: (
      <>
        <p>Exponentiate: 1, 2 and 5, with the sum 8. So the probabilities are <M>{r`\tfrac18, \tfrac28, \tfrac58`}</M>. The derivatives are &ldquo;predicted minus true&rdquo;:</p>
        <MathBlock>{r`\tfrac18 - 0 = \tfrac18, \qquad \tfrac28 - 1 = -\tfrac34, \qquad \tfrac58 - 0 = \tfrac58.`}</MathBlock>
        <p><strong>Check:</strong> they add up to 0, and they always do. Adding the same number to all scores changes nothing, so in that direction there&rsquo;s no slope.</p>
      </>
    ),
  },
  {
    id: "nw-b5", band: 2, many: true,
    statement: <>You change the weights of a network with one hidden layer. There are no biases. Which changes leave the function that it computes exactly as it was?</>,
    options: opts(<>Swap two hidden units, together with all their weights.</>, <>Hidden ReLU: multiply all weights into one unit by 3, and divide the weights out of it by 3.</>, <>Hidden ReLU: turn round the sign of all weights into and out of one unit.</>, <>Hidden tanh: turn round the sign of all weights into and out of one unit.</>),
    verify: "A, B, D",
    solution: (
      <>
        <p>A: a sum doesn&rsquo;t care about the order of its terms. B: <M>{r`\operatorname{ReLU}(3z) = 3\operatorname{ReLU}(z)`}</M>, and the division takes the 3 away again. D: <M>{r`\tanh(-z) = -\tanh z`}</M>, so the two minus signs cancel.</p>
        <p><strong>C</strong>: <M>{r`-\operatorname{ReLU}(-z)`}</M> is 0 for a positive <M>z</M>, and <M>{r`\operatorname{ReLU}(z)`}</M> isn&rsquo;t.</p>
        <p><strong>Check:</strong> so there are always many sets of weights that do the same. &ldquo;The best weights&rdquo; don&rsquo;t exist, only a best function.</p>
      </>
    ),
  },
  {
    id: "nw-b6", band: 2,
    statement: <>A network has 10 inputs, one hidden layer and one output, with a bias for every unit. In all it learns 97 numbers. How many hidden units does it have? How many numbers would it learn with twice as many hidden units?</>,
    answer: r`8,\ \ 193`, verify: "8, 193",
    solution: (
      <>
        <p>Each hidden unit brings 10 weights and a bias in front, and one weight behind: 12. Then there&rsquo;s the bias of the output.</p>
        <MathBlock>{r`12m + 1 = 97 \;\Rightarrow\; m = 8, \qquad 12 \cdot 16 + 1 = 193.`}</MathBlock>
        <p><strong>Check:</strong> <M>{r`8 \cdot 11 + 1 \cdot 9 = 97`}</M>, layer by layer. Counting by hidden unit is the same sum in another order.</p>
      </>
    ),
  },
  {
    id: "nw-b7", band: 2, many: true,
    statement: <>Which are true about layers?</>,
    options: opts(<>Without activation functions, a network with ten layers can do no more than a network with one.</>, <>With one hidden layer of ReLU units, and enough of them, you can come as close as you like to any continuous function on an interval.</>, <>A deeper network always makes fewer mistakes on new data.</>, <>Two layers with 20 inputs, 3 hidden units and 20 outputs, all linear, can compute any linear map from 20 numbers to 20 numbers.</>),
    verify: "A, B",
    solution: (
      <>
        <p>A: a matrix times a matrix is one matrix. B: draw the function as a line with many small bends. Each bend is one unit.</p>
        <p><strong>C</strong>: it can fit more, so it can also overfit more. And it&rsquo;s harder to train.</p>
        <p><strong>D</strong>: everything has to pass through 3 numbers, so the product has rank 3 at most. The map that changes nothing has rank 20.</p>
        <p><strong>Check:</strong> B says that good weights <em>exist</em>. It doesn&rsquo;t say how many units you need, or that training finds them.</p>
      </>
    ),
  },
  {
    id: "nw-b8", band: 2,
    statement: <>The two hidden units of a network give 1 and 2 for some case. The output is a sigmoid with the weights 0.5 and −0.25, and no bias. The label is 1, and the loss is the log loss. What are the derivatives of the loss for the two output weights? And with respect to the first hidden value?</>,
    answer: r`-0.5,\ \ -1,\ \ -0.25`, verify: "-0.5, -1, -0.25",
    solution: (
      <>
        <p>The sum is <M>{r`0.5 - 0.5 = 0`}</M>, so <M>{r`p = 0.5`}</M>, and the blame is <M>{r`p - y = -0.5`}</M>.</p>
        <MathBlock>{r`-0.5 \cdot 1 = -0.5, \qquad -0.5 \cdot 2 = -1, \qquad -0.5 \cdot 0.5 = -0.25.`}</MathBlock>
        <p><strong>Check:</strong> all three are negative, so raising any of the three numbers would help. That&rsquo;s right: the label is 1, and a larger sum brings <M>p</M> closer to it.</p>
      </>
    ),
  },
  {
    id: "nw-c1", band: 3,
    statement: <>Five sigmoid neurons stand in a row, each fed only by the one before, and every weight is 1. How large can the derivative of the last output with respect to the first input be at most, if you use the steepest slope for each? How large would each weight have to be so that this limit doesn&rsquo;t shrink from layer to layer?</>,
    hints: [<span key="1">What does the chain rule multiply for each neuron?</span>, <span key="2">A weight and a slope, and the slope is at most <M>{r`\tfrac14`}</M>.</span>],
    answer: r`\tfrac1{1024},\ \ 4`, verify: "1/1024, 4",
    technique: "a product of small slopes vanishes",
    solution: (
      <>
        <p>Each neuron contributes its weight times its slope, so at most <M>{r`1 \cdot \tfrac14`}</M>. Five of them: <M>{r`(\tfrac14)^5 = \tfrac1{1024}`}</M>.</p>
        <p>It doesn&rsquo;t shrink if <M>{r`w \cdot \tfrac14 = 1`}</M>, so <M>{r`w = 4`}</M>.</p>
        <p><strong>Check:</strong> and even that only holds if every neuron sits at its steepest place. With large weights, the sums get large too, and there the sigmoid is flat. ReLU avoids this: its slope is 1 wherever it&rsquo;s on.</p>
      </>
    ),
  },
  {
    id: "nw-c2", band: 3,
    statement: <>A perceptron started with all numbers at 0 and used step size 1. Until it stopped, it was wrong three times at the point (1, 2) with the label +1, twice at (2, −1) with the label −1, and once at (0, 1) with the label −1. Nobody wrote down the order. What are its two weights and its bias?</>,
    hints: [<span key="1">What exactly happens to the weights at each mistake?</span>, <span key="2">The same point always adds the same thing, whenever it comes.</span>],
    answer: r`-1,\ 7,\ \ 0`, verify: "-1, 7, 0",
    technique: "the weights are a sum over the mistakes",
    solution: (
      <>
        <p>Every mistake adds the label times the point, and the label to the bias. A sum doesn&rsquo;t depend on the order:</p>
        <MathBlock>{r`3(1, 2) - 2(2, -1) - (0, 1) = (3 - 4,\ 6 + 2 - 1) = (-1, 7), \qquad 3 - 2 - 1 = 0.`}</MathBlock>
        <p><strong>Check:</strong> so the weights are a combination of training points, and the ones that were never wrong don&rsquo;t appear. Support vector machines have the same form, with better chosen numbers in front.</p>
      </>
    ),
  },
  {
    id: "nw-c3", band: 3, many: true,
    statement: <>A network has one hidden layer of tanh units and a sigmoid output with log loss. All its weights and biases start at 0, and you use gradient descent. Which are true?</>,
    hints: [<span key="1">What do the hidden units send out at the start? Then which weights can move?</span>, <span key="2">Is there anything that tells one hidden unit from another?</span>],
    options: opts(<>In the first step, no weight into the hidden layer changes.</>, <>All hidden units stay copies of each other for ever.</>, <>In the first step, nothing at all can change.</>, <>For logistic regression, without a hidden layer, starting at 0 does no harm.</>),
    verify: "A, B, D",
    technique: "equal at the start, equal for ever",
    solution: (
      <>
        <p>A: the blame reaches a hidden unit through its outgoing weight, and that&rsquo;s 0. B: they start equal, and in each step they get equal changes. So ten units are worth one. D: there the weights differ from the start, because the features do. And the loss has only one valley.</p>
        <p><strong>C</strong>: the bias of the output gets the derivative <M>{r`p - y`}</M>, added up over all cases. If yes and no aren&rsquo;t equally frequent, it moves.</p>
        <p><strong>Check:</strong> that&rsquo;s why networks start with small random weights. The randomness isn&rsquo;t there to be good, only to be different.</p>
      </>
    ),
  },
  {
    id: "nw-c4", band: 3,
    statement: <>The function <M>T</M> folds the interval from 0 to 1: <M>{r`T(x) = 2x`}</M> up to <M>{r`\tfrac12`}</M>, and <M>{r`2 - 2x`}</M> after it. Two hidden ReLU units can compute it on this interval. You apply <M>T</M> five times in a row, so that&rsquo;s a network with five hidden layers of two units. How many straight pieces does its graph have between 0 and 1? How many folds
      do you need for more than 1,000 pieces?</>,
    hints: [<span key="1">Draw <M>{r`T(T(x))`}</M>. How often does it go up and down?</span>, <span key="2">Every piece of the old graph runs through the whole interval. What does the next fold do to it?</span>],
    answer: r`32,\ \ 10`, verify: "32, 10",
    technique: "folding doubles, adding only adds",
    solution: (
      <>
        <p><M>T</M> has 2 pieces, and each of them runs through the whole interval from 0 to 1. So the next fold cuts every piece in two: 4, 8, 16, 32.</p>
        <p>After ten folds it&rsquo;s <M>{r`2^{10} = 1024`}</M>, and after nine only 512.</p>
        <p><strong>Check:</strong> ten folds are 20 hidden units. With a single hidden layer, each unit has one bend, so 1,024 pieces need at least 1,023 units. That&rsquo;s what depth can buy, for functions that are built by repeating something.</p>
      </>
    ),
  },
];
