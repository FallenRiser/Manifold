import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { ENGINE_SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "The GRU — Manifold",
  description:
    "The gated recurrent unit: one gate that keeps and writes at the same time, one that decides how much of the past to look at, and a quarter fewer weights than an LSTM. Trained with our small engine on a job where a plain network fails.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.recall as unknown as Record<string, { mean: number; starts: number[] }[]>;
const codeGru = `rng = np.random.default_rng(0)
size = 16
symbols, noise = 4, 4                           # remember one of 4 symbols through 30 random ones

def table(rows_, columns, scale):
    return Tensor(rng.normal(size=(rows_, columns)) * scale)

names = table(symbols + noise, 8, 1.0)          # a vector for each symbol
W_keep, U_keep, b_keep = table(8, size, 0.3), table(size, size, 0.2), Tensor(np.ones(size))
W_look, U_look, b_look = table(8, size, 0.3), table(size, size, 0.2), Tensor(np.zeros(size))
W_new, U_new, b_new = table(8, size, 0.3), table(size, size, 0.2), Tensor(np.zeros(size))
V = table(size, symbols, 0.3)
one, minus = Tensor([1.0]), Tensor([-1.0])

def read(texts):
    h = Tensor(np.zeros((len(texts), size)))
    for t in range(texts.shape[1]):
        x = rows(names, texts[:, t])
        keep = sigmoid(x @ W_keep + h @ U_keep + b_keep)
        look = sigmoid(x @ W_look + h @ U_look + b_look)
        new = tanh(x @ W_new + (look * h) @ U_new + b_new)
        h = keep * h + (one + minus * keep) * new            # a weighted mean of old and new
    return h @ V

def examples(n):
    texts = rng.integers(symbols, symbols + noise, size=(n, 31))
    texts[:, 0] = rng.integers(0, symbols, size=n)            # only the first one counts
    return texts, texts[:, 0].copy()

weights = [names, W_keep, U_keep, b_keep, W_look, U_look, b_look, W_new, U_new, b_new, V]
optimiser = Adam(weights, step_size=0.01)
for step in range(1, 151):
    texts, first = examples(32)
    mistake = loss(read(texts), first)
    mistake.backward()
    optimiser.step()
    if step % 25 == 0:
        texts, first = examples(500)
        print("after", step, "steps:", (read(texts).value.argmax(axis=1) == first).mean(), "right")`;
const outGru = `after 25 steps: 0.234 right
after 50 steps: 0.29 right
after 75 steps: 0.476 right
after 100 steps: 0.668 right
after 125 steps: 1.0 right
after 150 steps: 1.0 right`;

export default function TheGruPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>The GRU</>}
        intro={<>Somebody looked at the LSTM and asked: do we need all of this? Two gates instead of three, one row of numbers instead of two. It&rsquo;s often just as good.</>}
      />

      <div className="lesson">
        <h2>Two valves that belong together</h2>
        <p>
          In an LSTM, keeping and writing are independent. But when do you write something new into a memory? Usually when you no longer need what&rsquo;s in there. So why not use <strong>one</strong> valve for both? Whatever share is kept, the rest is filled with the new:
        </p>
        <MathBlock>{String.raw`h_t = z_t\cdot h_{t-1} + (1 - z_t)\cdot\tilde h_t`}</MathBlock>
        <p>
          That&rsquo;s the heart of the <strong>gated recurrent unit</strong>, the GRU. The new state is a weighted mean of the old state and an offer. At <M>{"z = 1"}</M> nothing changes. At <M>{"z = 0"}</M> everything is replaced.
        </p>
        <p>
          A weighted mean of numbers between &minus;1 and 1 stays between &minus;1 and 1. So the state needs no extra squashing, there&rsquo;s no separate row for the memory, and there&rsquo;s no output gate: whatever it holds, it shows.
        </p>

        <h2>The second gate</h2>
        <p>The offer is made from the word and the old state. But sometimes a word starts something new, and the past shouldn&rsquo;t have a say in it. For this there&rsquo;s a second gate, called <strong>reset</strong>:</p>
        <MathBlock>{String.raw`\tilde h_t = \tanh\!\big(W x_t + U(r_t\cdot h_{t-1}) + b\big)`}</MathBlock>
        <p>With <M>{"r = 0"}</M>, the offer is made as if this were the first word. Both gates are sigmoid layers of the usual kind.</p>
        <Facts
          head={["", "Plain", "GRU", "LSTM"]}
          rows={[
            ["Rows of numbers it carries", "1", "1", "2"],
            ["Gates", "none", "2", "3"],
            ["Weights, for the same size", "1 part", "3 parts", "4 parts"],
            ["Can it count without a limit?", "no", "no, it’s a mean", "yes, it’s a sum"],
            ["Way back for the lesson", "through a mill each time", "straight, times z", "straight, times f"],
          ]}
        />

        <Callout color={BLUE} title="Careful with formulas from elsewhere">
          <p style={{ marginBottom: 0 }}>
            The original paper writes the same mean the other way round, with <M>{"z"}</M> as the share of the <em>new</em>. PyTorch uses it as here, as the share that&rsquo;s kept. Before you compare two texts or two programs, check which one it is. Otherwise every gate seems to do the opposite.
          </p>
        </Callout>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The job from the last page: remember one symbol through random ones. With 20 in between, an LSTM needed its forget bias set to 1. What about a GRU with no special care at all?</>}
          options={["It fails, like the plain LSTM", "It solves it from every start", "It solves it from some starts"]}
          nudge="Locked in. The answer is in the table below."
        />

        <h2>How it did</h2>
        <Facts
          head={["Steps in between", "Plain", "GRU", "LSTM, bias 0", "LSTM, bias 1"]}
          nums={[1, 2, 3, 4]}
          rows={facts.recall.lengths.map((n, i) => [n, ...["RNN", "GRU", "LSTM", "LSTM+"].map((k) => share(Q[k][i].mean))])}
        />
        <p>
          Up to 20 steps, the GRU was right from all five starts, without any help. At 40, it made it from {Q.GRU[3].starts.filter((v) => v > 0.95).length} of 5, and there it was the only one. Why? Look at its formula: if the offer is made <em>from the old state</em>, a part of the old state comes through even when the gate is half open. The LSTM has to go through its output gate for that.
        </p>
        <p>
          Don&rsquo;t turn this into &ldquo;the GRU is better&rdquo;. It&rsquo;s one job, with one size. There&rsquo;s a <Link href={`${R}/which-one`} style={link}>page</Link> with a fair race.
        </p>

        <h2>Train one yourself</h2>
        <CodeBlock setup={ENGINE_SENTENCES_SETUP} fromScratch={codeGru} />
        <CodeOutput>{outGru}</CodeOutput>
        <p>
          The line that begins with <code>h = keep * h</code> is the whole GRU. Everything above it is three times the plain cell, with other weights. Now change <code>np.ones</code> in the bias of the keep gate to <code>np.zeros</code> and run it again. In my run, it was still guessing after 150 steps. The <Link href={`${R}/the-forget-gate`} style={link}>starting value</Link> matters for a GRU as well.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>A GRU cell should copy its content through ten words and take over something new at the eleventh. What does z do?</>,
            options: ["0 ten times, then 1", "1 ten times, then 0", "Always one half"],
            answer: 1,
            explain: <>z is the share that&rsquo;s kept (as we write it here). Ten times keep everything, then keep nothing and take the offer.</>,
          }]}
        />

        <Backlinks items={[{ label: "A small engine", href: `${R}/a-small-engine` }, { label: "Fading means", href: "/learn/optimisation/averaging" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/the-forget-gate", label: "The forget gate’s starting value" }} next={{ href: "/learn/recurrent-networks/gates-by-hand", label: "Gates by hand" }} />
    </article>
  );
}
