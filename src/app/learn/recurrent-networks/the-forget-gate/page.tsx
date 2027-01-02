import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { FadeLab } from "@/components/labs/FadeLab";

export const metadata = {
  title: "The forget gate's starting value — Manifold",
  description:
    "Before training, the forget gate of an LSTM stands half open, and half open forty times is nearly shut. Why its bias should start at 1 or higher, measured: how much gradient arrives, and which networks learn at all.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.fade as unknown as Record<string, number[]>;
const B = facts.bias as unknown as Record<string, { mean: number; starts: number[] }>;
const Q = facts.recall as unknown as Record<string, { mean: number; starts: number[] }[]>;
const won = (s: number[]) => `${s.filter((v) => v > 0.95).length} of ${s.length}`;
const codeBias = `def sigmoid(z):
    return 1 / (1 + np.exp(-z))

print("bias   gate   left after 10   20       40 steps")
for bias in [0, 1, 2, 3, 5]:
    gate = sigmoid(bias)                       # with tiny weights, only the bias counts
    print(f"{bias:4}   {gate:.3f}  {gate ** 10:<14.4f}  {gate ** 20:<7.4f}  {gate ** 40:.2g}")`;
const outBias = `bias   gate   left after 10   20       40 steps
   0   0.500  0.0010          0.0000   9.1e-13
   1   0.731  0.0436          0.0019   3.6e-06
   2   0.881  0.2810          0.0790   0.0062
   3   0.953  0.6152          0.3784   0.14
   5   0.993  0.9351          0.8743   0.76`;

export default function TheForgetGatePage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Practitioner"]}
        title={<>The forget gate&rsquo;s starting value</>}
        intro={<>You can build an LSTM perfectly, train it with care, and get nothing but a coin flip. Then you change one single number before the first step, and it learns.</>}
      />

      <div className="lesson">
        <h2>The first day of an LSTM</h2>
        <p>
          The <Link href={`${R}/the-lstm`} style={link}>last page</Link> promised that gradients reach far back <em>as long as the forget gate stays open</em>. But who opens it? Training does. And training needs gradients from far back to find out that it should. That&rsquo;s a circle.
        </p>
        <p>
          On its first day, all weights are small and random and all biases are about 0. So what goes into the forget gate is about 0, and <M>{String.raw`\sigma(0) = \tfrac12`}</M>. The gate stands <strong>half open</strong>. At each step, half of the memory gets lost, and half of the lesson too.
        </p>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeBias} />
        <CodeOutput>{outBias}</CodeOutput>
        <p>
          The repair is almost embarrassingly simple. Start the bias of the forget gate at 1, or 2, or 3, instead of 0. Then the gate is open from the first day, and everything is kept until the network learns what to throw away.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>An untrained LSTM with 32 cells reads 60 steps. You measure how much of the gradient is left 40 steps back. How much more is it with a forget bias of 1 than with 0?</>}
          options={["About twice as much", "About a hundred times", "Tens of thousands of times"]}
          nudge="Locked in. Move the slider to 40 in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Set the slider to 40 steps back and read the tiles. Then switch off everything except the forget bias 3. How far down does its line go over 59 steps?</>}
          insight={<>Forty steps back, an LSTM with bias 0 has 1.7 billionths of its gradient left. With 1 it&rsquo;s one ten-thousandth, which is about 60,000 times as much. With 3 it&rsquo;s 12%. Without the repair, the LSTM loses its lesson even a little faster than a GRU does.</>}
        >
          <FadeLab names={["LSTM", "LSTM, forget 1", "LSTM, forget 2", "LSTM, forget 3"]} labels={{ LSTM: "forget bias 0", "LSTM, forget 1": "bias 1", "LSTM, forget 2": "bias 2", "LSTM, forget 3": "bias 3" }} steps={40} />
        </LabFrame>

        <h2>Does it decide whether anything is learned?</h2>
        <p>
          A gradient isn&rsquo;t a result. So here&rsquo;s a job that needs a long memory: show one of 8 symbols, then many random ones, then ask which it was. A guess gets 12%. Each network has 32 cells and learns for {big(facts.recall.steps)} steps, with the best of three step sizes, from five different starts:
        </p>
        <Facts
          head={["Steps in between", "LSTM, bias 0", "LSTM, bias 1"]}
          nums={[1, 2]}
          rows={facts.recall.lengths.map((n, i) => [n, `${share(Q.LSTM[i].mean)}`, `${share(Q["LSTM+"][i].mean)}`])}
        />
        <p>
          Up to 10 steps, both solve it. At 20, the difference couldn&rsquo;t be larger: from all five starts, one learns nothing and the other everything. It&rsquo;s the same network with one number changed.
        </p>
        <p>
          At 40 steps, a bias of 1 isn&rsquo;t enough any more. Is the LSTM finished then? No. Raise the starting value further, and see what happens:
        </p>
        <Facts
          head={["Forget bias at the start, 40 steps in between", "Right", "Starts that solved it"]}
          nums={[1, 2]}
          rows={["0", "1", "2", "3", "5"].map((b) => [b, share(B[b].mean), won(B[b].starts)])}
        />
        <p>
          With 0 and 1 it guesses, with 2 it nearly always works, and with 3 and 5 it works from every start. The longer the gap, the further the gate has to stand open on its first day. A handy rule: take the natural logarithm of the distance that matters. For 40 steps, that&rsquo;s 3.7.
        </p>

        <Callout color={BLUE} title="Check your library">
          <p style={{ marginBottom: 0 }}>
            Keras starts the forget bias at 1. PyTorch doesn&rsquo;t: there, it&rsquo;s a small random number around 0, and you have to change it yourself. In PyTorch the forget gate is the second quarter of each bias, <code>bias_ih_l0</code> and <code>bias_hh_l0</code>, and the two are added. So set the second quarter of <em>one</em> of them to 1.
          </p>
        </Callout>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Is a bias of 10 even better?</>,
            options: ["Yes, the more the better", "No: then the gate is so far open that it hardly learns to shut", "It makes no difference from 3 on"],
            answer: 1,
            explain: <>At 10 the gate is at 0.99995, and the slope of the sigmoid there is about 0.00005. The cell keeps everything and can hardly be taught to let go. A starting value is a place to start <em>from</em>.</>,
          }]}
        />

        <Backlinks items={[{ label: "Why starting values matter", href: "/learn/initialisation-and-normalisation" }, { label: "Gradients that fade", href: "/learn/optimisation/fading-gradients" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/the-lstm", label: "The three gates of the LSTM" }} next={{ href: "/learn/recurrent-networks/the-gru", label: "The GRU" }} />
    </article>
  );
}
