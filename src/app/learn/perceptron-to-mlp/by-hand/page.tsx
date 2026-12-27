import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { GraphDraw } from "@/components/drawings";
import { BlameLab } from "@/components/labs/BlameLab";
import { PYTHON_SETUP } from "@/lib/runtimeSetup";
import { NETWORK_PROBLEMS } from "@/content/learning/networks";

export const metadata = {
  title: "Networks by hand — Manifold",
  description:
    "A network small enough to run on paper: gates from single neurons, perceptron updates, counting weights, one pass forwards and one backwards, activation functions and their slopes, softmax with cross-entropy, and what depth adds. A lab, four worked examples and a graded problem set.",
};

const ORANGE = "var(--c-neural)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { textAlign: "left", padding: "7px 16px 7px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { ...cell, borderBottom: "1.5px solid var(--border-strong)" };
const r = String.raw;

const BENDS: [string, string, string, string][] = [
  ["step", r`0\text{ or }1`, r`0`, "nothing can be learned through it"],
  ["sigmoid", r`\sigma(z) = \tfrac1{1 + e^{-z}}`, r`\sigma(1 - \sigma) \le \tfrac14`, "between 0 and 1, flat at both ends"],
  ["tanh", r`\tanh z`, r`1 - \tanh^2 z \le 1`, "between −1 and 1, flat at both ends"],
  ["ReLU", r`\max(0, z)`, r`0\text{ or }1`, "never flat on the right, silent on the left"],
];

const NET_AT: Record<string, [number, number]> = { x1: [0, 0], x2: [0, 1.6], h1: [1.75, 0], h2: [1.75, 1.6], y: [3.3, 0.8] };

export default function NetworksByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Neural networks", "Core idea"]}
        title={<>Networks by hand</>}
        intro={<>A network with a billion weights gives a wrong answer. Which of the billion were to blame, and how much? The method that finds out is the same for six weights. And six you can do on paper.</>}
      />

      <div className="lesson">
        <h2>One neuron: a weighted sum and a decision</h2>
        <p>
          A neuron multiplies each input by a weight, adds everything up, and adds a <strong>bias</strong>: <M>{r`z = w_1x_1 + w_2x_2 + b`}</M>. Then an <strong>activation function</strong> turns <M>z</M> into the output. The oldest one is a step: 1 if <M>{r`z > 0`}</M>, and otherwise 0. With inputs that
          are 0 or 1, that makes logic gates:
        </p>
        <ul>
          <li><strong>and:</strong> <M>{r`x_1 + x_2 - 1.5`}</M>. Only 1 and 1 together get above 0.</li>
          <li><strong>or:</strong> <M>{r`x_1 + x_2 - 0.5`}</M>. One is enough.</li>
          <li><strong>not:</strong> <M>{r`0.5 - x_1`}</M>.</li>
        </ul>
        <p>
          The border <M>{r`z = 0`}</M> is a straight line. So one neuron can&rsquo;t do &ldquo;exactly one of the two&rdquo;, because no line has (1, 0) and (0, 1) on one side and (0, 0) and (1, 1) on the other. Two layers can: it&rsquo;s &ldquo;or, but not and&rdquo;.
        </p>

        <h2>The first learning rule: add what you got wrong</h2>
        <p>
          Let the labels be <M>{r`y = \pm1`}</M>, and say the sign of <M>z</M>. The <strong>perceptron</strong> goes through the points one by one. If a point is right, it does nothing. If it&rsquo;s wrong, it adds the point to the weights, or takes it away:
        </p>
        <MathBlock>{r`\mathbf w \leftarrow \mathbf w + y\,\mathbf x, \qquad b \leftarrow b + y.`}</MathBlock>
        <p>
          Then the score of this point moves by exactly <M>{r`|\mathbf x|^2 + 1`}</M> in the right direction. (With a step size <M>{r`\eta`}</M>, everything is multiplied by it.) That may not be enough to put it right, and it may spoil another point. But if any line separates the classes, the perceptron finds
          one after finitely many mistakes. Which one depends on the order of the points. If none does, it never stops.
        </p>

        <h2>Layers, and how many numbers they hold</h2>
        <p>
          Put several neurons side by side, and you have a <strong>layer</strong>. Feed its outputs to the next one, and you have a network. If every unit is connected to all units of the layer before, a layer with <M>n</M> inputs and <M>m</M> units learns
        </p>
        <MathBlock>{r`m \cdot (n + 1) = \text{weights} + \text{one bias for each unit}.`}</MathBlock>
        <p>The inputs themselves hold nothing. If a question says &ldquo;without biases&rdquo;, it&rsquo;s <M>{r`m \cdot n`}</M>.</p>

        <h2>Why there has to be a bend</h2>
        <p>
          Without activation functions, each layer is a matrix, and two matrices in a row are one matrix. Ten layers could do no more than one. The bend in between is what makes depth worth having. These are the usual ones, with their slopes, because learning runs on slopes:
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.1rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 540 }}>
            <thead><tr>{["name", "output", "slope", "worth knowing"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{BENDS.map(([n, f, d, k]) => <tr key={n}><td style={{ ...cell, fontWeight: 600 }}>{n}</td><td style={cell}><M>{f}</M></td><td style={cell}><M>{d}</M></td><td style={cell}>{k}</td></tr>)}</tbody>
          </table>
        </div>
        <p>
          ReLU has no slope exactly at 0, where the corner is. In practice you take 0 there. And for a positive <M>c</M>, <M>{r`\operatorname{ReLU}(cz) = c\operatorname{ReLU}(z)`}</M>. So you can multiply all weights into a unit by <M>c</M>, divide those out of it by <M>c</M>, and nobody will notice.
        </p>

        <h2>Backwards: who&rsquo;s to blame, and how much</h2>
        <p>
          First run the network <strong>forwards</strong>, and write down what every unit sends on. Then compare the output with the truth. With the loss <M>{r`\tfrac12(\hat y - y)^2`}</M>, the output is to blame by <M>{r`\hat y - y`}</M>. Now go <strong>backwards</strong> with two rules:
        </p>
        <ul>
          <li><strong>A unit&rsquo;s blame:</strong> take the blame of each unit it feeds, times the weight in between. Add these up. Multiply by the unit&rsquo;s own slope.</li>
          <li><strong>A weight&rsquo;s derivative:</strong> what came in along it, times the blame of the unit it leads to. For a bias, the thing that came in is 1.</li>
        </ul>
        <p>That&rsquo;s <strong>backpropagation</strong>. Then every weight takes a small step against its derivative: <M>{r`w \leftarrow w - \eta\,\tfrac{\partial L}{\partial w}`}</M>.</p>

        <PredictPrompt
          accent={ORANGE}
          prompt={<>A hidden ReLU unit gets the sum −3 for some case, so it sends on 0. The output is far too low. How do the weights into this unit change?</>}
          options={["They grow, because the output has to grow", "They shrink", "Not at all", "It depends on the weight that leads out of it"]}
          nudge="Locked in. Set the first input to −1 and the second to 2 in the lab, and look backwards."
        />

        <LabFrame
          accent={ORANGE}
          tryThis={<>Look at the picture forwards, then backwards. Check one derivative by hand: what came in, times the blame. Take a few steps. Then start again, and choose inputs that switch one hidden unit off.</>}
          insight={<>A unit that&rsquo;s off sends on 0 and has the slope 0. So it takes no blame, and nothing in front of it learns from this case. If it&rsquo;s off for every case, it&rsquo;s dead. With the inputs 3 and −3 you can watch it happen: the first step is too large, and it throws the unit over the edge.</>}
        >
          <BlameLab />
        </LabFrame>

        <h2>When the output is a probability</h2>
        <p>
          For yes or no, the last unit is a sigmoid. For <M>K</M> classes, it&rsquo;s <strong>softmax</strong>: make all scores positive with <M>{r`e^z`}</M>, and divide by the sum. The loss is the <strong>cross-entropy</strong>, minus the logarithm of the probability that the right class got. And then the blame at each
          score is again as simple as it can be:
        </p>
        <MathBlock>{r`\frac{\partial L}{\partial z_k} = p_k - y_k,`}</MathBlock>
        <p>
          where <M>{r`y_k`}</M> is 1 for the right class and 0 for the others. The right class has a negative blame, so its score is pushed up. All the others are pushed down, each by as much as it had claimed.
        </p>

        <h2>What depth adds</h2>
        <p>
          Take a single input. One hidden ReLU unit has one corner. So <M>n</M> units in one layer give a line with at most <M>n</M> corners, and that&rsquo;s <M>{r`n + 1`}</M> straight pieces. With enough of them you can follow any continuous curve as closely as you like. But a second layer bends a line that&rsquo;s already bent. If the
          first layer folds the line so that many inputs land in the same place, each corner of the next one shows up many times. So the number of pieces can multiply from layer to layer, instead of only adding up.
        </p>

        <Callout color={ORANGE} title="A small slope isn't a small mistake">
          <p style={{ marginBottom: 0 }}>
            Going backwards, every sigmoid multiplies the blame by at most <M>{r`\tfrac14`}</M>. After ten of them, less than a millionth is left, however wrong the output was. The early layers hardly learn, and the loss doesn&rsquo;t tell you why. ReLU has the slope 1 wherever it&rsquo;s on, and that&rsquo;s one reason why deep networks
            use it.
          </p>
        </Callout>

        <CodeBlock setup={PYTHON_SETUP} fromScratch={codeNet} />
        <CodeOutput>{outNet}</CodeOutput>
        <p>
          The first part learns &ldquo;and&rdquo; with the labels 1 and −1. The second runs the network of the third example below. Each derivative is compared with a nudge: change the number a little, and see how much the loss moves.
        </p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          accent={ORANGE}
          verify="1, -1, 0, 2"
          title="A perceptron at work"
          technique="add the point, or take it away"
          given={<>The points come in this order, again and again: (2, 1) with the label +1, (1, 2) with −1, (−1, −2) with +1. All numbers start at 0, the step size is 1, and a score of 0 counts as wrong. What are the weights and the bias when it stops? How many mistakes were there?</>}
          read={<>A trace. Score each point, and update only if the sign is wrong.</>}
          plan={<>Keep <M>{r`(w_1, w_2)`}</M> and <M>b</M> on one line. Stop after a full round without a mistake.</>}
          steps={[
            { do: <>The score of a point is <M>{r`w_1x_1 + w_2x_2 + b`}</M>. If its sign fits the label, nothing happens. If not, add label times point to <M>{r`\mathbf w`}</M>, and the label to <M>{r`b`}</M>.</> },
            { do: <><strong>(2, 1), label +1.</strong> All numbers are 0, so the score is 0. That counts as wrong. Add the point.</>, math: r`\mathbf w = (0, 0) + (2, 1) = (2, 1), \qquad b = 0 + 1 = 1`, why: <>1 mistake</> },
            { do: <><strong>(1, 2), label −1.</strong> The score is positive, but it should be negative.</>, math: r`2 \cdot 1 + 1 \cdot 2 + 1 = 5` },
            { do: <>So take the point away.</>, math: r`\mathbf w = (2, 1) - (1, 2) = (1, -1), \qquad b = 1 - 1 = 0`, why: <>2 mistakes</> },
            { do: <><strong>(−1, −2), label +1.</strong> The score is positive, as it should be. Nothing happens.</>, math: r`1 \cdot (-1) + (-1) \cdot (-2) + 0 = 1` },
            { do: <><strong>The second round.</strong> Test all three again, with <M>{r`\mathbf w = (1, -1)`}</M> and <M>{r`b = 0`}</M>.</>, math: r`\begin{aligned}(2, 1):&\quad 2 - 1 = 1 \quad\text{positive, fits}\\ (1, 2):&\quad 1 - 2 = -1 \quad\text{negative, fits}\\ (-1, -2):&\quad -1 + 2 = 1 \quad\text{positive, fits}\end{aligned}`, why: <>A whole round without a mistake, so it stops.</> },
          ]}
          answer={<><M>{r`\mathbf w = (1, -1)`}</M>, <M>{r`b = 0`}</M>, after 2 mistakes.</>}
          check={<>The first mistake added (2, 1), the second took (1, 2) away: <M>{r`(2, 1) - (1, 2) = (1, -1)`}</M>. The weights are always a sum over the mistakes.</>}
          trap={<>Updating on every point, also on the right ones. The perceptron only moves when it&rsquo;s wrong.</>}
        />

        <Worked
          n={2}
          accent={ORANGE}
          verify="2, 3, 9"
          title="What does this network compute?"
          technique="work out when each unit is on"
          given={<>Two inputs, two hidden ReLU units and a linear output: <M>{r`h_1 = \operatorname{ReLU}(x_1 - x_2)`}</M>, <M>{r`h_2 = \operatorname{ReLU}(x_2 - x_1)`}</M>, and <M>{r`y = h_1 + h_2`}</M>. What&rsquo;s the output for (3, 5), and for (4, 1)? How many numbers does a network of this shape learn, with a bias for every unit?</>}
          read={<>A pass forwards, twice. Then a count.</>}
          plan={<>At most one of the two hidden units can be on, because their sums are opposite numbers.</>}
          parts={[
            {
              title: <>The output for (3, 5)</>,
              steps: [
                { do: <>ReLU keeps positive numbers, and turns negative ones into 0.</>, math: r`\begin{aligned}h_1 &= \operatorname{ReLU}(3 - 5) = \operatorname{ReLU}(-2) = 0\\ h_2 &= \operatorname{ReLU}(5 - 3) = \operatorname{ReLU}(2) = 2\end{aligned}` },
                { do: <>Add them.</>, math: r`y = 0 + 2 = 2` },
              ],
              so: <>2</>,
            },
            {
              title: <>The output for (4, 1)</>,
              steps: [
                { do: <>The same again. Now the first unit is on.</>, math: r`h_1 = \operatorname{ReLU}(4 - 1) = 3, \qquad h_2 = \operatorname{ReLU}(1 - 4) = 0` },
                { do: <>Add.</>, math: r`y = 3 + 0 = 3`, why: <>In both cases it’s the distance between the two inputs, <M>{r`|x_1 - x_2|`}</M>.</> },
              ],
              so: <>3</>,
            },
            {
              title: <>The numbers it learns</>,
              steps: [
                { do: <>Each hidden unit has 2 weights and a bias. There are 2 of them.</>, math: r`2 \cdot 3 = 6` },
                { do: <>The output also has 2 weights and a bias.</>, math: r`6 + 3 = 9` },
              ],
              so: <>9</>,
            },
          ]}
          answer={<>2 and 3, and 9 numbers.</>}
          check={<>The bend is essential. Without it, <M>{r`y = (x_1 - x_2) + (x_2 - x_1) = 0`}</M> for every input.</>}
          trap={<>Counting the inputs as units with a bias of their own. They only pass numbers on.</>}
        />

        <Worked
          n={3}
          accent={ORANGE}
          verify="2, -2, -6, -2, -6, -12, -6, 2, 4, 2"
          title="One pass backwards"
          technique="what came in, times the blame"
          given={<>
            <p style={{ margin: "0 0 8px" }}>The hidden units are ReLU, the output is linear. The biases are 1 for <M>{r`h_1`}</M>, 0 for <M>{r`h_2`}</M> and 2 for the output. The input is (1, 2), the target is 4, and the loss is half the squared error. Find the output. Then find the derivatives: for the weight from <M>{r`h_1`}</M>, the one from <M>{r`h_2`}</M> and the bias of
              the output. Then for the two weights and the bias of <M>{r`h_1`}</M>, and the same for <M>{r`h_2`}</M>.</p>
            <GraphDraw g="x1>h1:2 x1>h2:1@0.27 x2>h1:−1@0.27 x2>h2:1 h1>y:3 h2>y:−1" at={NET_AT} unit={90} max={420} accent={ORANGE} label="a network: x1 to h1 weight 2, x1 to h2 weight 1, x2 to h1 weight −1, x2 to h2 weight 1, h1 to y weight 3, h2 to y weight −1" />
          </>}
          read={<>Ten numbers, but only three blames. Everything else is a multiplication.</>}
          plan={<>Forwards first, and write the values down. Then the blame at the output, then at the hidden units, then the weights.</>}
          parts={[
            {
              title: <>Forwards</>,
              steps: [
                { do: <>Each hidden unit: weights times inputs, plus the bias, and then ReLU.</>, math: r`\begin{aligned}h_1 &= \operatorname{ReLU}(2 \cdot 1 + (-1) \cdot 2 + 1) = \operatorname{ReLU}(1) = 1\\ h_2 &= \operatorname{ReLU}(1 \cdot 1 + 1 \cdot 2 + 0) = \operatorname{ReLU}(3) = 3\end{aligned}` },
                { do: <>The output is linear.</>, math: r`\hat y = 3 \cdot 1 + (-1) \cdot 3 + 2 = 2` },
              ],
              so: <>2</>,
            },
            {
              title: <>The derivatives at the output</>,
              steps: [
                { do: <>The loss is <M>{r`\tfrac12(\hat y - y)^2`}</M>. Its derivative with respect to the output is the difference. Call that the blame of the output.</>, math: r`\hat y - y = 2 - 4 = -2` },
                { do: <>The derivative for a weight is what came in through it, times the blame. For the bias, a 1 came in.</>, math: r`\begin{aligned}\text{weight from } h_1:\quad 1 \cdot (-2) &= -2\\ \text{weight from } h_2:\quad 3 \cdot (-2) &= -6\\ \text{bias:}\quad 1 \cdot (-2) &= -2\end{aligned}` },
              ],
              so: <>−2, −6 and −2</>,
            },
            {
              title: <>The derivatives at the hidden units</>,
              steps: [
                { do: <>The blame goes back through the weight that leads to the output. ReLU multiplies it by 1, since both units are on.</>, math: r`\begin{aligned}\text{blame of } h_1:\quad -2 \cdot 3 &= -6\\ \text{blame of } h_2:\quad -2 \cdot (-1) &= 2\end{aligned}` },
                { do: <>Again: what came in, times the blame. The inputs are 1 and 2, and 1 for the bias.</>, math: r`\begin{aligned}h_1:&\quad 1 \cdot (-6) = -6, \quad 2 \cdot (-6) = -12, \quad 1 \cdot (-6) = -6\\ h_2:&\quad 1 \cdot 2 = 2, \quad 2 \cdot 2 = 4, \quad 1 \cdot 2 = 2\end{aligned}` },
              ],
              so: <>−6, −12 and −6 for <M>{r`h_1`}</M>, and 2, 4 and 2 for <M>{r`h_2`}</M></>,
            },
          ]}
          answer={<>The output is 2. The derivatives are −2, −6 and −2, then −6, −12 and −6, then 2, 4 and 2.</>}
          check={<>Take a step with <M>{r`\eta = 0.01`}</M>. The output rises from 2 to about 3.42, and the loss falls from 2 to about 0.17. With <M>{r`\eta = 0.1`}</M> the output would jump to about 16. The direction is right, but it&rsquo;s only right nearby.</>}
          trap={<>Going backwards with weights that you&rsquo;ve already changed. Work out all derivatives first, then change everything at once.</>}
        />

        <Worked
          n={4}
          accent={ORANGE}
          verify="1/8, 3/8, 1/2, 1/8, 3/8, -1/2, -1"
          title="Softmax, and the blame behind it"
          technique="predicted minus true"
          given={<>The scores of three classes are 0, <M>{r`\ln 3`}</M> and <M>{r`\ln 4`}</M>. The third class is the right one. Find the three probabilities, and the derivatives of the cross-entropy with respect to the three scores. A hidden unit sends the value 2 to all three scores. What&rsquo;s the derivative for its weight into the
            third one?</>}
          read={<>The end of a forward pass and the beginning of a backward one.</>}
          plan={<>Exponentiate and divide by the sum. Then subtract 1 for the right class, and nothing for the others.</>}
          parts={[
            {
              title: <>The probabilities</>,
              steps: [
                { do: <>Take <M>{r`e`}</M> to the power of each score.</>, math: r`e^0 = 1, \qquad e^{\ln 3} = 3, \qquad e^{\ln 4} = 4` },
                { do: <>Divide each by the sum, <M>{r`1 + 3 + 4 = 8`}</M>.</>, math: r`\frac18, \qquad \frac38, \qquad \frac48 = \frac12` },
              ],
              so: <><M>{r`\tfrac18`}</M>, <M>{r`\tfrac38`}</M> and <M>{r`\tfrac12`}</M></>,
            },
            {
              title: <>The derivatives for the scores</>,
              steps: [
                { do: <>With softmax and cross-entropy, it’s the predicted probability minus the true one. The third class is right, so the true ones are 0, 0 and 1.</>, math: r`\frac18 - 0 = \frac18, \qquad \frac38 - 0 = \frac38, \qquad \frac12 - 1 = -\frac12` },
              ],
              so: <><M>{r`\tfrac18`}</M>, <M>{r`\tfrac38`}</M> and <M>{r`-\tfrac12`}</M></>,
            },
            {
              title: <>The weight into the third score</>,
              steps: [
                { do: <>What came in, times the blame of the score it leads to.</>, math: r`2 \cdot \left(-\tfrac12\right) = -1` },
              ],
              so: <>−1</>,
            },
          ]}
          answer={<><M>{r`\tfrac18, \tfrac38, \tfrac12`}</M>, then <M>{r`\tfrac18, \tfrac38, -\tfrac12`}</M>, and −1.</>}
          check={<>The three blames add up to 0. What the right class gains, the others lose.</>}
          trap={<>Giving blame only to the right class. The loss mentions only its probability, but the other scores stand in the sum below the line.</>}
        />

        <Proof title="why the blame flows back like this" color={ORANGE}>
          <p>
            Let a unit <M>j</M> have the sum <M>{r`z_j = \sum_i w_{ij}h_i + b_j`}</M> and the output <M>{r`h_j = f(z_j)`}</M>. Call <M>{r`\delta_j = \partial L/\partial z_j`}</M> its blame: how the loss changes when you nudge its sum.
          </p>
          <p>
            <strong>Weights.</strong> A weight <M>{r`w_{ij}`}</M> influences the loss in one way only, through <M>{r`z_j`}</M>. And <M>{r`z_j`}</M> grows by <M>{r`h_i`}</M> for each unit of <M>{r`w_{ij}`}</M>. So by the chain rule
          </p>
          <MathBlock>{r`\frac{\partial L}{\partial w_{ij}} = h_i\,\delta_j, \qquad \frac{\partial L}{\partial b_j} = \delta_j.`}</MathBlock>
          <p>
            <strong>Units.</strong> Nudge <M>{r`z_j`}</M>. Then <M>{r`h_j`}</M> moves by <M>{r`f'(z_j)`}</M> times as much, and every unit <M>k</M> of the next layer feels it, its sum <M>{r`z_k`}</M> by <M>{r`w_{jk}`}</M> times that. Each of them changes the loss by its own <M>{r`\delta_k`}</M>. Small changes add up, so
          </p>
          <MathBlock>{r`\delta_j = f'(z_j)\sum_k w_{jk}\,\delta_k.`}</MathBlock>
          <p>
            That&rsquo;s the rule of the page. To use it, you need the <M>{r`\delta_k`}</M> of the next layer first, and that&rsquo;s why the work goes backwards. Each connection is used once on the way, so the whole pass costs about as much as one pass forwards. Nudging every weight by itself would cost one pass for <em>each</em> of
            them.
          </p>
          <p>
            <strong>The start.</strong> For a linear output and <M>{r`L = \tfrac12(\hat y - y)^2`}</M>, the blame is <M>{r`\hat y - y`}</M>. For softmax, let class <M>c</M> be the right one:
          </p>
          <MathBlock>{r`L = -\ln p_c = -z_c + \ln\sum_m e^{z_m} \qquad\Rightarrow\qquad \frac{\partial L}{\partial z_k} = \frac{e^{z_k}}{\sum_m e^{z_m}} - [k = c] = p_k - y_k.`}</MathBlock>
          <p>The bracket is 1 if <M>{r`k = c`}</M>, and 0 otherwise. The logarithm and the exponential have cancelled each other, and that&rsquo;s why the two are used together.</p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>Seeing a network as a sum or a product of simple parts. Weights are sums over mistakes, blame is a product along a path, and equal parts stay equal. Then you don&rsquo;t need to run it.</p>
        <Practice accent={ORANGE} problems={NETWORK_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/perceptron-to-mlp/what-can-go-wrong", label: "What can go wrong" }}
          next={{ href: "/learn/perceptron-to-mlp/universal-approximation", label: "Universal approximation" }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: real networks do these two passes with whole <Link href="/learn/backpropagation" style={link}>matrices of numbers</Link> at once. And how you choose the first weights decides whether the blame survives the way back:{" "}
          <Link href="/learn/initialisation-and-normalisation" style={link}>initialisation</Link>.
        </p>
      </div>
    </article>
  );
}

const codeNet = `# 1. a perceptron learns "and". Labels are 1 and -1.
points = [(0, 0, -1), (0, 1, -1), (1, 0, -1), (1, 1, 1)]
w1 = w2 = b = 0
mistakes = 0
all_right = False
while not all_right:
    all_right = True
    for x1, x2, label in points:
        if label * (w1 * x1 + w2 * x2 + b) <= 0:       # wrong, or on the line
            w1 = w1 + label * x1
            w2 = w2 + label * x2
            b = b + label
            mistakes = mistakes + 1
            all_right = False
print("and: w =", [w1, w2], " b =", b, " after", mistakes, "mistakes")

# 2. a small network: two inputs, two ReLU units, one output
x1, x2 = 1, 2
target = 4

def network(a, b, c, d):
    "a and b go into the first unit, c and d into the second"
    z1 = a * x1 + b * x2 + 1
    z2 = c * x1 + d * x2 + 0
    output = 3 * max(0, z1) - 1 * max(0, z2) + 2
    return z1, z2, output

z1, z2, output = network(2, -1, 1, 1)
blame = output - target
slope1 = 1 if z1 > 0 else 0                    # of the ReLU: 1 if it's on, else 0
slope2 = 1 if z2 > 0 else 0
blame1 = blame * 3 * slope1                    # back through the weight and the ReLU
blame2 = blame * -1 * slope2
print("output", output, " blame", blame)
print("blame of unit 1:", blame1, "  of unit 2:", blame2)

# 3. compare each slope with a nudge
def loss(a, b, c, d):
    z1, z2, output = network(a, b, c, d)
    return (output - target)**2 / 2

h = 0.000001                                   # a tiny change of one weight
def compare(name, by_rule, nudged):
    by_nudge = (nudged - loss(2, -1, 1, 1)) / h
    print(name, " rule", by_rule, "  nudge", round(by_nudge, 3))

compare("x1 to unit 1:", blame1 * x1, loss(2 + h, -1, 1, 1))
compare("x2 to unit 1:", blame1 * x2, loss(2, -1 + h, 1, 1))
compare("x1 to unit 2:", blame2 * x1, loss(2, -1, 1 + h, 1))
compare("x2 to unit 2:", blame2 * x2, loss(2, -1, 1, 1 + h))`;

const outNet = `and: w = [3, 2]  b = -4  after 18 mistakes
output 2  blame -2
blame of unit 1: -6   of unit 2: 2
x1 to unit 1:  rule -6   nudge -6.0
x2 to unit 1:  rule -12   nudge -12.0
x1 to unit 2:  rule 2   nudge 2.0
x2 to unit 2:  rule 4   nudge 4.0`;
