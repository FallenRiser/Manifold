import { Solve } from "@/components/Solve";
import { M } from "@/components/Math";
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
      <Solve
        idea={<>A neuron forms a weighted sum plus bias, and sends it through its activation, here the <strong>sigmoid</strong>. The slope of the sigmoid is <M>{r`p(1 - p)`}</M>, where p is the output.</>}
        steps={[
          { do: <>Multiply each input by its weight, add up, and add the bias.</>, math: r`z = 2 \cdot 1 + (-1) \cdot 3 + 1 = 0` },
          { do: <>Put the sum into the sigmoid.</>, math: r`\sigma(0) = \frac{1}{1 + 1} = 0.5` },
          { do: <>The slope of the sigmoid is its value times 1 minus its value.</>, math: r`0.5 \cdot 0.5 = 0.25` },
        ]}
        check={<>That’s the steepest place of the whole curve. Everywhere else one step in z changes the output by less.</>}
      />
    ),
  },
  {
    id: "nw-a2", band: 1,
    statement: <>A fully connected network has 8 inputs, two hidden layers with 5 and 4 units, and 3 outputs. How many numbers does it learn, with a bias for every unit? And how many without any bias?</>,
    answer: r`84,\ \ 72`, verify: "84, 72",
    solution: (
      <Solve
        idea={<>Between two neighbouring layers every unit is joined to every unit. So the weights are the <strong>product</strong> of the two sizes. And each unit that adds something up has one bias.</>}
        steps={[
          { do: <>Between two layers, every unit is joined to every unit. So multiply the sizes.</>, math: r`8 \cdot 5 + 5 \cdot 4 + 4 \cdot 3 = 40 + 20 + 12 = 72` },
          { do: <>Biases: for the 5, the 4 and the 3.</>, math: r`5 + 4 + 3 = 12` },
          { do: <>Add the weights and the biases.</>, math: r`72 + 12 = 84` },
        ]}
        check={<>Another way of counting: each unit has “inputs plus 1” numbers. <M>{r`5 \cdot 9 + 4 \cdot 6 + 3 \cdot 5 = 45 + 24 + 15 = 84`}</M>. The inputs have no bias.</>}
      />
    ),
  },
  {
    id: "nw-a3", band: 1, many: true,
    statement: <>All inputs are 0 or 1. Which of these can a single neuron decide, with a step as its activation?</>,
    options: opts(<><M>{r`x_1`}</M> is on and <M>{r`x_2`}</M> is off.</>, <>At least two of three inputs are on.</>, <>Exactly one of two inputs is on.</>, <>All three inputs are equal.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>A single neuron asks: is a weighted sum <strong>large enough</strong>? So it cuts once, with a straight border. If “yes” lies in the middle between two “no”, one cut isn’t enough.</>}
        choices={[
          <>Take the weights 1 and −1 and ask for <M>{r`x_1 - x_2 \ge 0.5`}</M>. Only for <M>{r`x_1 = 1`}</M> and <M>{r`x_2 = 0`}</M> is the sum 1. In the other cases it’s 0 or −1.</>,
          <>Give all three inputs the weight 1. Then the sum counts how many are on, and “at least two” is <M>{r`x_1 + x_2 + x_3 \ge 1.5`}</M>.</>,
          <>Yes for (1, 0) and (0, 1), no for (0, 0) and (1, 1). Both pairs have the same midpoint, so it would have to lie on both sides.</>,
          <>The same trouble: (0, 0, 0) and (1, 1, 1) are yes, (1, 0, 0) and (0, 1, 1) are no, with the same midpoint.</>,
        ]}
        right="A, B"
        check={<>A and B ask whether a count is large enough. C and D ask whether it hits an <strong>exact</strong> value, and that takes two cuts, so a hidden layer.</>}
      />
    ),
  },
  {
    id: "nw-a4", band: 1,
    statement: <>A perceptron has the weights (1, −2) and the bias 0. The point (3, 1) has the label −1. It&rsquo;s on the wrong side, so you make one update with step size 1. What are the two weights, the bias, and the new score of that point?</>,
    answer: r`-2,\ -3,\ -1,\ \ -10`, verify: "-2, -3, -1, -10",
    solution: (
      <Solve
        idea={<>The <strong>perceptron rule</strong>: if a point is on the wrong side, add label times point to the weights, and the label to the bias. With the label −1 that means: take the point away.</>}
        steps={[
          { do: <>The old score is <M>{r`1 \cdot 3 - 2 \cdot 1 = 1`}</M>, positive. It should be negative.</> },
          { do: <>The label is −1, so subtract the point from the weights, and 1 from the bias.</>, math: r`(1, -2) - (3, 1) = (-2, -3), \qquad 0 - 1 = -1` },
          { do: <>Work out the sum again with the new numbers. Now it’s negative, as it should be.</>, math: r`-2 \cdot 3 - 3 \cdot 1 - 1 = -10` },
        ]}
        check={<>The score always moves by <M>{r`|\mathbf x|^2 + 1`}</M>, here <M>{r`9 + 1 + 1 = 11`}</M>, in the right direction. And <M>{r`1 - 11 = -10`}</M>.</>}
      />
    ),
  },
  {
    id: "nw-a5", band: 1, many: true,
    statement: <>Which are true about activation functions?</>,
    options: opts(<>The slope of the sigmoid is never larger than <M>{r`\tfrac14`}</M>.</>, <>The slope of tanh at 0 is 1.</>, <>For a positive input, the slope of ReLU is as large as the input.</>, <>For a large enough input, the sigmoid is exactly 1.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>Three common activations. The <strong>sigmoid</strong> goes from 0 to 1, with the slope <M>{r`p(1 - p)`}</M>. <strong>tanh</strong> goes from −1 to 1, with the slope <M>{r`1 - \tanh^2`}</M>. <strong>ReLU</strong> is 0 on the left and the input itself on the right.</>}
        choices={[
          <>The slope is <M>{r`\sigma(1 - \sigma)`}</M>, a number times 1 minus that number. This is largest when both are <M>{r`\frac12`}</M>, and then it’s <M>{r`\frac12 \cdot \frac12 = \frac14`}</M>.</>,
          <>The slope of tanh is <M>{r`1 - \tanh^2 z`}</M>. At 0 the tanh is 0, so the slope is <M>{r`1 - 0 = 1`}</M>. That’s the steepest place of the curve.</>,
          <>The <strong>output</strong> is as large as the input. The slope is 1, for 0.1 as well as for 100.</>,
          <>In <M>{r`\frac{1}{1 + e^{-z}}`}</M> the lower part is always above 1. It comes close and never gets there.</>,
        ]}
        right="A, B"
        check={<>From D: the slope of a sigmoid never quite becomes 0. It only becomes so small that nothing is learned any more. That’s why ReLU is used in deep networks.</>}
      />
    ),
  },
  {
    id: "nw-b1", band: 2,
    statement: <>A network has one input <M>x</M>, three hidden ReLU units and the output <M>{r`y = \operatorname{ReLU}(x) - 2\operatorname{ReLU}(x - 1) + \operatorname{ReLU}(x - 2)`}</M>. What&rsquo;s <M>y</M> at <M>{r`x = 1.5`}</M>, and at <M>{r`x = 3`}</M>? How many straight pieces does the graph have?</>,
    answer: r`0.5,\ \ 0,\ \ 4`, verify: "0.5, 0, 4",
    solution: (
      <Solve
        idea={<>Each ReLU unit is 0 up to its bend and then rises. So the graph has one <strong>bend</strong> for each unit, and between the bends it’s straight. Follow the slope from the left to the right.</>}
        steps={[
          { do: <>At 1.5, the third unit has a negative input, so it gives 0.</>, math: r`1.5 - 2 \cdot 0.5 + 0 = 0.5` },
          { do: <>At 3, all three units are awake.</>, math: r`3 - 2 \cdot 2 + 1 = 0` },
          { do: <>The slopes: 0, then 1 from 0 on, then <M>{r`1 - 2 = -1`}</M> from 1 on, then <M>{r`-1 + 1 = 0`}</M> from 2 on.</>, math: r`4 \text{ pieces}` },
        ]}
        check={<>That’s a small tent on a flat line. Three units give at most three bends, and three bends make four pieces. With such tents you can build any curve piece by piece.</>}
      />
    ),
  },
  {
    id: "nw-b2", band: 2,
    statement: <>One input, one hidden ReLU unit, one linear output: <M>{r`h = \operatorname{ReLU}(wx + b)`}</M>, <M>{r`\hat y = vh`}</M>, and the loss is <M>{r`\tfrac12(\hat y - y)^2`}</M>. Now <M>{r`w = 1`}</M>, <M>{r`b = -1`}</M>, <M>{r`v = 3`}</M>, <M>{r`x = 2`}</M> and <M>{r`y = 1`}</M>. Find the derivatives of the loss with respect to <M>v</M>, <M>w</M> and <M>b</M>.</>,
    answer: r`2,\ \ 12,\ \ 6`, verify: "2, 12, 6",
    solution: (
      <Solve
        idea={<><strong>Backpropagation</strong>: first forwards, to get all values. Then backwards: at the output the blame is “prediction minus truth”. It’s passed on by multiplying with the weights and slopes along the way.</>}
        steps={[
          { do: <>First forwards: the hidden value, and then the output.</>, math: r`h = \operatorname{ReLU}(1 \cdot 2 - 1) = 1, \qquad \hat y = 3 \cdot 1 = 3` },
          { do: <>The blame at the output, and the derivative for v.</>, math: r`\hat y - y = 3 - 1 = 2, \qquad 2 \cdot h = 2` },
          { do: <>The blame at the hidden unit: times v, times the slope 1.</>, math: r`2 \cdot 3 \cdot 1 = 6` },
          { do: <>For w times the input, for b times 1.</>, math: r`6 \cdot 2 = 12, \qquad 6` },
        ]}
        check={<>Nudge w to 1.01: <M>{r`h = 1.02`}</M>, <M>{r`\hat y = 3.06`}</M>, and the loss is <M>{r`\frac12 \cdot 2.06^2 \approx 2.122`}</M>. It rose by about 0.12, and that’s <M>{r`12 \cdot 0.01`}</M>.</>}
      />
    ),
  },
  {
    id: "nw-b3", band: 2, many: true,
    statement: <>For one training case, a hidden ReLU unit gets the sum −2. Which are true about this case?</>,
    options: opts(<>The loss doesn&rsquo;t change if you nudge a weight that leads <em>into</em> this unit a little.</>, <>The loss doesn&rsquo;t change if you nudge a weight that leads <em>out of</em> this unit.</>, <>The derivatives for all other hidden units are 0 as well.</>, <>For another training case, the same unit can still learn.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>The sum is −2, so ReLU gives 0, and its <strong>slope</strong> is 0 too. So for this case the unit passes nothing on, neither forwards nor backwards. But other units and other cases have their own sums.</>}
        choices={[
          <>The sum changes a little, stays negative, and the output stays 0.</>,
          <>The unit passes on a 0. Whatever weight leads out of it, 0 times that weight is 0. So a small change of the weight changes nothing.</>,
          <>The other units may have positive sums. Then they pass the blame on.</>,
          <>Another case has other inputs, so its sum may be above 0. Then the unit is awake, its slope is 1, and its weights can learn.</>,
        ]}
        right="A, B, D"
        check={<>A unit is only lost if its sum is negative for <strong>every</strong> case. Then nothing ever moves it again. That’s called a dead unit.</>}
      />
    ),
  },
  {
    id: "nw-b4", band: 2,
    statement: <>The last layer gives the scores 0, <M>{r`\ln 2`}</M> and <M>{r`\ln 5`}</M> to three classes, and softmax turns them into probabilities. The second class is the right one. With cross-entropy as the loss, what are its derivatives with respect to the three scores?</>,
    answer: r`\tfrac18,\ \ -\tfrac34,\ \ \tfrac58`, verify: "1/8, -3/4, 5/8",
    solution: (
      <Solve
        idea={<>Softmax with cross-entropy has a beautifully simple derivative: for each score <strong>predicted probability minus truth</strong> (1 for the right class, 0 for the others). So first work out the probabilities.</>}
        steps={[
          { do: <>The exponentials are 1, 2 and 5, with the sum 8.</>, math: r`\frac18, \quad \frac28, \quad \frac58` },
          { do: <>Take the truth away: 0, 1, 0.</>, math: r`\frac18, \quad \frac28 - 1 = -\frac34, \quad \frac58` },
        ]}
        check={<>They must add up to 0: <M>{r`\frac18 - \frac68 + \frac58 = 0`}</M>. That’s always so, because adding the same number to all scores changes nothing. The minus says: raise the score of the right class.</>}
      />
    ),
  },
  {
    id: "nw-b5", band: 2, many: true,
    statement: <>You change the weights of a network with one hidden layer. There are no biases. Which changes leave the function that it computes exactly as it was?</>,
    options: opts(<>Swap two hidden units, together with all their weights.</>, <>Hidden ReLU: multiply all weights into one unit by 3, and divide the weights out of it by 3.</>, <>Hidden ReLU: turn round the sign of all weights into and out of one unit.</>, <>Hidden tanh: turn round the sign of all weights into and out of one unit.</>),
    verify: "A, B, D",
    solution: (
      <Solve
        idea={<>Different weights can give the same function. Ask for each change whether it <strong>cancels</strong> behind the activation. ReLU keeps positive factors, tanh keeps signs.</>}
        choices={[
          <>The next layer adds up what the hidden units send. A sum doesn’t care about the order of its terms. So if each unit takes its weights along, nothing changes.</>,
          <><M>{r`\operatorname{ReLU}(3z) = 3 \operatorname{ReLU}(z)`}</M>, and the division takes the 3 away again.</>,
          <><M>{r`-\operatorname{ReLU}(-z)`}</M> is 0 for a positive z, and <M>{r`\operatorname{ReLU}(z)`}</M> isn’t.</>,
          <>tanh keeps a minus sign: <M>{r`\tanh(-z) = -\tanh z`}</M>. So the output of the unit turns round, and the weights leading out turn it back. The two minus signs cancel.</>,
        ]}
        right="A, B, D"
        check={<>So there are always many sets of weights that do the same. “The best weights” don’t exist, only a best function. That’s why two trainings give different weights and nearly the same predictions.</>}
      />
    ),
  },
  {
    id: "nw-b6", band: 2,
    statement: <>A network has 10 inputs, one hidden layer and one output, with a bias for every unit. In all it learns 97 numbers. How many hidden units does it have? How many numbers would it learn with twice as many hidden units?</>,
    answer: r`8,\ \ 193`, verify: "8, 193",
    solution: (
      <Solve
        idea={<>Count by hidden unit: each brings 10 weights and a bias in front of it, and one weight behind it. Only the bias of the output is left over. So the number is linear in the number of units.</>}
        steps={[
          { do: <>Each hidden unit has 10 weights, a bias, and one weight to the output, so 12 numbers. The output has a bias.</>, math: r`12m + 1 = 97 \quad\Rightarrow\quad 12m = 96 \quad\Rightarrow\quad m = 8` },
          { do: <>Put 16 units into the same formula.</>, math: r`12 \cdot 16 + 1 = 193` },
        ]}
        check={<>Layer by layer: <M>{r`8 \cdot 11 + 1 \cdot 9 = 88 + 9 = 97`}</M>. The same sum in another order. Twice as many units aren’t quite twice as many numbers, because of the one bias.</>}
      />
    ),
  },
  {
    id: "nw-b7", band: 2, many: true,
    statement: <>Which are true about layers?</>,
    options: opts(<>Without activation functions, a network with ten layers can do no more than a network with one.</>, <>With one hidden layer of ReLU units, and enough of them, you can come as close as you like to any continuous function on an interval.</>, <>A deeper network always makes fewer mistakes on new data.</>, <>Two layers with 20 inputs, 3 hidden units and 20 outputs, all linear, can compute any linear map from 20 numbers to 20 numbers.</>),
    verify: "A, B",
    solution: (
      <Solve
        idea={<>A layer without an activation is a matrix. Several matrices one after the other are <strong>one</strong> matrix. So only the bends in between make depth worth something. But more power isn’t the same as better results on new data.</>}
        choices={[
          <>Each layer without an activation is only a multiplication by a matrix. Ten matrices multiplied together are again one matrix, so one layer could have done the same.</>,
          <>Draw the function as a line with many small bends. Each bend is one unit.</>,
          <>It can fit more, so it can also overfit more. And it’s harder to train.</>,
          <>Everything has to pass through 3 numbers. So the rank is at most 3, and the map that changes nothing has the rank 20.</>,
        ]}
        right="A, B"
        check={<>B says that good weights <strong>exist</strong>. It doesn’t say how many units you need, or that training finds them.</>}
      />
    ),
  },
  {
    id: "nw-b8", band: 2,
    statement: <>The two hidden units of a network give 1 and 2 for some case. The output is a sigmoid with the weights 0.5 and −0.25, and no bias. The label is 1, and the loss is the log loss. What are the derivatives of the loss for the two output weights? And with respect to the first hidden value?</>,
    answer: r`-0.5,\ \ -1,\ \ -0.25`, verify: "-0.5, -1, -0.25",
    solution: (
      <Solve
        idea={<>With a sigmoid output and log loss, the blame at the output is simply <M>{r`p - y`}</M>. For a weight, multiply it by what comes <strong>into</strong> that weight. For a hidden value, multiply it by the weight that leads out of it.</>}
        steps={[
          { do: <>First forwards: the sum, the probability, and the difference to the label.</>, math: r`z = 0.5 \cdot 1 - 0.25 \cdot 2 = 0, \qquad p = 0.5, \qquad p - y = -0.5` },
          { do: <>The two weights: times 1 and times 2.</>, math: r`-0.5, \qquad -1` },
          { do: <>The first hidden value: times its weight 0.5.</>, math: r`-0.25` },
        ]}
        check={<>All three are negative, so raising any of these numbers would lower the loss. That’s right: the label is 1, and a larger sum brings p closer to it.</>}
      />
    ),
  },
  {
    id: "nw-c1", band: 3,
    statement: <>Five sigmoid neurons stand in a row, each fed only by the one before, and every weight is 1. How large can the derivative of the last output with respect to the first input be at most, if you use the steepest slope for each? How large would each weight have to be so that this limit doesn&rsquo;t shrink from layer to layer?</>,
    hints: [<span key="1">What does the chain rule multiply for each neuron?</span>, <span key="2">A weight and a slope, and the slope is at most <M>{r`\tfrac14`}</M>.</span>],
    answer: r`\tfrac1{1024},\ \ 4`, verify: "1/1024, 4",
    technique: "a product of small slopes vanishes",
    solution: (
      <Solve
        idea={<>By the chain rule each neuron contributes its <strong>weight times its slope</strong>. The sigmoid’s slope is at most <M>{r`\frac14`}</M>. So with every layer the derivative shrinks, at least by the factor 4.</>}
        steps={[
          { do: <>Five neurons, each at most <M>{r`1 \cdot \frac14`}</M>.</>, math: r`\left(\frac14\right)^5 = \frac{1}{1024}` },
          { do: <>With the weight <M>{r`w`}</M>, each neuron passes on at most <M>{r`\frac w4`}</M>. It doesn’t shrink if that’s 1.</>, math: r`w \cdot \frac14 = 1 \quad\Rightarrow\quad w = 4` },
        ]}
        check={<>That’s called the <strong>vanishing gradient</strong>: the first layers learn almost nothing. And large weights don’t really help: the sums get large, and there the sigmoid is flat. ReLU avoids it, because its slope is 1 wherever it’s on.</>}
      />
    ),
  },
  {
    id: "nw-c2", band: 3,
    statement: <>A perceptron started with all numbers at 0 and used step size 1. Until it stopped, it was wrong three times at the point (1, 2) with the label +1, twice at (3, 1) with the label −1, and once at (1, 1) with the label −1. Nobody wrote down the order. What are its two weights and its bias?</>,
    hints: [<span key="1">What exactly happens to the weights at each mistake?</span>, <span key="2">The same point always adds the same thing, whenever it comes.</span>],
    answer: r`-4,\ 3,\ \ 0`, verify: "-4, 3, 0",
    technique: "the weights are a sum over the mistakes",
    solution: (
      <Solve
        idea={<>Every mistake adds “label times point” to the weights and the label to the bias. A sum doesn’t depend on the <strong>order</strong>. So only the number of mistakes at each point matters.</>}
        steps={[
          { do: <>Add the point for each mistake with the label +1, and subtract it for each with −1.</>, math: r`3 \cdot (1, 2) - 2 \cdot (3, 1) - 1 \cdot (1, 1) = (3 - 6 - 1, 6 - 2 - 1) = (-4, 3)` },
          { do: <>The bias goes up by 1 for each mistake with +1, and down by 1 for each with −1.</>, math: r`3 - 2 - 1 = 0` },
        ]}
        check={<>It has stopped, so all three points must be right now. (1, 2) gives <M>{r`-4 + 6 = 2`}</M>, positive. (3, 1) gives <M>{r`-12 + 3 = -9`}</M> and (1, 1) gives <M>{r`-4 + 3 = -1`}</M>, both negative. It fits.</>}
      />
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
      <Solve
        idea={<>With all weights at 0, all hidden units are exactly <strong>equal</strong>, and the blame can’t get back to them, because it passes through outgoing weights that are 0. So ask what does change: only the bias of the output.</>}
        choices={[
          <>The blame reaches a hidden unit through its outgoing weight, and that’s 0.</>,
          <>They start equal and get equal changes in each step. So ten units are worth one.</>,
          <>The bias of the output gets the sum of all <M>{r`p - y`}</M>. If yes and no aren’t equally frequent, it moves.</>,
          <>There the weights differ from the first step, because the features do. And the loss has only one valley.</>,
        ]}
        right="A, B, D"
        check={<>That’s why networks start with small <strong>random</strong> weights. The randomness isn’t there to be good, only to be different.</>}
      />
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
      <Solve
        idea={<>The first fold makes 2 pieces, and each runs through the <strong>whole</strong> interval from 0 to 1. So the next fold cuts every piece in two. The number of pieces doubles with each layer.</>}
        steps={[
          { do: <>Each time T is applied, the number of straight pieces doubles.</>, math: r`2^5 = 32` },
          { do: <>Look for the first power of 2 above 1,000.</>, math: r`2^9 = 512, \qquad 2^{10} = 1024 \quad\Rightarrow\quad 10` },
        ]}
        check={<>Ten folds are 20 hidden units. With a single hidden layer, each unit has one bend, so 1,024 pieces need at least 1,023 units. That’s what depth can buy, for functions that are built by repeating something.</>}
      />
    ),
  },
];
