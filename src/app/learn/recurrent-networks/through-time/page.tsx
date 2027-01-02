import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { ThroughTimeLab } from "@/components/labs/ThroughTimeLab";

export const metadata = {
  title: "Backpropagation through time — Manifold",
  description:
    "How a recurrent network learns: write down all states on the way forward, then carry the slope back step by step and add up what every step says about the shared weights. In fifteen lines of NumPy, checked by nudging.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeBptt = `x = [1.0, 0.0, -1.0, 0.0, 1.0]                 # five words, one number each
target = 1.0
w, u = 0.5, 0.8

def forward(w, u):
    h = [0.0]                                  # h[t] is the note after t words
    for t in range(5):
        h.append(np.tanh(w * x[t] + u * h[t]))
    return h, (h[5] - target) ** 2 / 2

h, loss = forward(w, u)

slope = h[5] - target                          # how the loss reacts to the last note
grad_w = grad_u = 0.0
for t in range(5, 0, -1):                      # from the last word back to the first
    inside = slope * (1 - h[t] ** 2)           # through the tanh
    grad_w += inside * x[t - 1]                # what this step says about w
    grad_u += inside * h[t - 1]                # what this step says about u
    slope = inside * u                         # on to the note before

print("slopes by going back:  ", round(grad_w, 5), round(grad_u, 5))

tiny = 1e-5
nudge_w = (forward(w + tiny, u)[1] - forward(w - tiny, u)[1]) / (2 * tiny)
nudge_u = (forward(w, u + tiny)[1] - forward(w, u - tiny)[1]) / (2 * tiny)
print("slopes by nudging:     ", round(nudge_w, 5), round(nudge_u, 5))`;
const outBptt = `slopes by going back:   -0.38168 -0.03794
slopes by nudging:      -0.38168 -0.03794`;

export default function ThroughTimePage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>Backpropagation through time</>}
        intro={<>The mistake shows up at the last word. The cause may be the second one. So the lesson has to travel back through the whole sentence, step by step.</>}
      />

      <div className="lesson">
        <h2>It&rsquo;s backpropagation, and nothing else</h2>
        <p>
          Unroll the network, and it&rsquo;s a deep network with one layer for each word. You know how to train that: <Link href="/learn/backpropagation" style={link}>backpropagation</Link>. Go forwards and keep all states. Then start at the loss and go backwards, multiplying by the slope of each step. Because the layers are moments in time here, it has a name of its own: <strong>backpropagation through time</strong>.
        </p>
        <p>One thing is different from an ordinary network. All the layers share the same weights. So what does a single weight learn, if five steps used it?</p>

        <h2>Everybody has a say</h2>
        <p>
          Imagine five people who all used the same recipe, one after the other, each working on what the last one left. The result is too salty. Each of them says: &ldquo;from where I stood, the recipe should have had a little less salt.&rdquo; You add up what they say, and change the recipe once.
        </p>
        <MathBlock>{String.raw`\frac{\partial L}{\partial u} = \sum_{t=1}^{T} \underbrace{\frac{\partial L}{\partial h_t}}_{\text{what arrives at step } t}\cdot\underbrace{(1 - h_t^2)\,h_{t-1}}_{\text{how step } t \text{ used } u}`}</MathBlock>
        <p>And what arrives at step t comes from the step after it, one factor at a time:</p>
        <MathBlock>{String.raw`\frac{\partial L}{\partial h_{t-1}} = \frac{\partial L}{\partial h_t}\cdot(1 - h_t^2)\cdot u`}</MathBlock>

        <Proof title="Where the sum comes from">
          <p>
            Pretend for a moment that every step has its own copy of the weight: <M>{"u_1"}</M> at step 1, <M>{"u_2"}</M> at step 2, up to <M>{"u_T"}</M>. That&rsquo;s an ordinary deep network, and ordinary backpropagation gives a slope for each copy.
          </p>
          <p>
            Now remember that all copies are the same number u. If you change u by a tiny <M>{String.raw`\varepsilon`}</M>, every copy changes by <M>{String.raw`\varepsilon`}</M>. The loss reacts to each of them, and for tiny changes the reactions simply add up (that&rsquo;s the <Link href="/learn/math-foundations/chain-rule" style={link}>chain rule</Link> for several inputs):
          </p>
          <MathBlock>{String.raw`\frac{\partial L}{\partial u} = \frac{\partial L}{\partial u_1} + \frac{\partial L}{\partial u_2} + \dots + \frac{\partial L}{\partial u_T}`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            The same argument holds wherever a weight is used more than once. You&rsquo;ll meet it again in convolutional networks, where one small filter is used at every place of a picture.
          </p>
        </Proof>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A network with one memory number reads five words, and the answer is wrong. Which step has the most to say about the memory weight u?</>}
          options={["The first, that’s where it began", "All about the same", "One of the last, and the early ones say little"]}
          nudge="Locked in. Compare the bars in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Read the slope column from the bottom up. By what factor does it shrink at each step? Then set u to 0, and to 2. What happens to the slope at step 1?</>}
          insight={<>The slope starts at the last step and shrinks on its way back, here by the factor 0.8 times the slope of tanh. With u = 0, nothing gets past the last step. The sum over all steps agrees with a direct test, in which u is changed a tiny bit and the loss is worked out twice.</>}
        >
          <ThroughTimeLab />
        </LabFrame>

        <h2>In fifteen lines</h2>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeBptt} />
        <CodeOutput>{outBptt}</CodeOutput>
        <p>
          The loop runs from the last word to the first. It carries <em>one</em> number back, the slope, and drops a share for each weight on the way. The last lines are the test that you should always make when you write a backward pass yourself: <Link href="/learn/backpropagation/gradient-checking" style={link}>nudge the weight</Link> and see whether the loss moves as predicted.
        </p>

        <h2>The bill</h2>
        <p>
          On the way back, you need <M>{"h_t"}</M> of every step. So all states have to be kept until the lesson is over. Reading 10,000 words takes one state at a time. <em>Learning</em> from them takes 10,000. That&rsquo;s why nobody trains through a whole book in one go, and there&rsquo;s a <Link href={`${R}/cutting`} style={link}>page</Link> on what people do instead.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Why are the shares of the steps added and not averaged?</>,
            options: ["It makes no difference, it’s a convention", "Because changing the weight changes all steps at once", "Because later steps count more"],
            answer: 1,
            explain: <>The slope answers: how does the loss move if u moves? If u moves, it moves at every step, and the loss feels all of these moves together.</>,
          }]}
        />

        <Backlinks items={[{ label: "The backward pass", href: "/learn/backpropagation/the-backward-pass" }, { label: "Gradient checking", href: "/learn/backpropagation/gradient-checking" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/recurrent-by-hand", label: "A recurrent network by hand" }} next={{ href: "/learn/recurrent-networks/a-small-engine", label: "A small engine that trains anything" }} />
    </article>
  );
}
