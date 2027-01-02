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
import facts from "@/data/attnFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { HalfLifeLab } from "@/components/labs/HalfLifeLab";

export const metadata = {
  title: "Recurrence returns — Manifold",
  description:
    "State-space models: a recurrence without squashing whose memories fade at chosen speeds, and which can therefore be trained side by side like a transformer. Why that solves the two old problems of recurrent networks, tested on a clue that lies up to 200 steps back.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
import seq from "@/data/seqFacts.json";

const S = facts.slow as unknown as Record<string, { mean: number; starts: number[] }>;
const G = seq.recall as unknown as { lengths: number[] } & Record<string, { mean: number }[]>;
const old = (k: string, n: number) => { const i = G.lengths.indexOf(n); return i < 0 ? "–" : share(G[k][i].mean); };
const codeSsm = `rng = np.random.default_rng(0)
keep = np.array([0.5, 0.9, 0.99, 0.999])             # four memories, each with its own speed
inputs = rng.normal(size=(1000, 4))                  # what is written into each of them, at 1,000 steps

# One step after the other, like every recurrent network
h = np.zeros(4)
for x in inputs:
    h = keep * h + x

# All at once: what was written n steps ago has faded by keep to the power n
ago = np.arange(999, -1, -1)[:, None]
at_once = (inputs * keep ** ago).sum(axis=0)

print("step by step:", np.round(h, 3))
print("all at once: ", np.round(at_once, 3))
print("left after 500 steps:", np.round(keep ** 500, 3))`;
const outSsm = `step by step: [0.118 0.062 1.572 9.868]
all at once:  [0.118 0.062 1.572 9.868]
left after 500 steps: [0.    0.    0.007 0.606]`;

export default function RecurrenceReturnsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practitioner"]}
        title={<>Recurrence returns</>}
        intro={<>Transformers have won. And then, in 2023, networks came back that read one word after the other. Not out of nostalgia. Somebody had looked at the bill for long texts.</>}
      />

      <div className="lesson">
        <h2>Two old problems</h2>
        <p>
          Recurrent networks have one great advantage: however long the text, they keep <Link href="/learn/recurrent-networks/when-to-use" style={link}>one page of notes</Link>. A transformer keeps <Link href={`${R}/not-twice`} style={link}>everything</Link>. For a million words, that decides the matter. If only it weren&rsquo;t for the two old problems:
        </p>
        <ol>
          <li>The steps have to be done one after the other, so training is slow.</li>
          <li>The <Link href="/learn/recurrent-networks/why-it-fades" style={link}>lesson fades</Link>, so things that lie far apart aren&rsquo;t connected.</li>
        </ol>
        <p>Both come from the same place: the squashing function, and the table that mixes the notes at every step.</p>

        <h2>So leave them out</h2>
        <p>What&rsquo;s left is the simplest recurrence there is. Every memory keeps a fixed share of itself, and something new is added:</p>
        <MathBlock>{String.raw`h_t = a\cdot h_{t-1} + b\cdot x_t, \qquad 0 < a < 1`}</MathBlock>
        <p>
          Unroll it, and you see that what was written n steps ago is still there with the share <M>{"a^n"}</M>. No tanh, no surprise. You know it from <Link href="/learn/optimisation/averaging" style={link}>optimisers</Link>: it&rsquo;s a fading mean. And that has two consequences.
        </p>
        <p>
          <strong>First, you can work it out all at once.</strong> The state after 1,000 steps is one long sum: each input times the right power of a. A sum can be shared out among many processors, like the pairs of attention.
        </p>
        <p>
          <strong>Second, you decide how long it lasts.</strong> With <M>{"a = 0.5"}</M>, half is gone after one step. With <M>{"a = 0.999"}</M>, after 693 steps. Give a network a whole bank of memories, from quick to very slow, and it has something for every distance, <em>from the first day</em>.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A memory keeps 99.6% of itself at each step. After how many steps is half of it gone?</>}
          options={["About 17", "About 170", "About 1,700"]}
          nudge="Locked in. The lab shows it under the fourth tile."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Move the time from 0 to 10,000 steps and watch the five memories go out one after the other. Then find a share for your own memory (the dashed line) that still holds half after 1,000 steps.</>}
          insight={<>Half is gone after 1, 7, 34, 173 and 1,386 steps. The shares 0.98 and 0.9995 look nearly the same, and one lasts forty times as long as the other. So the interesting values all lie crowded just below 1. For half after 1,000 steps, a memory must keep 99.93%.</>}
        >
          <HalfLifeLab />
        </LabFrame>

        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeSsm} />
        <CodeOutput>{outSsm}</CodeOutput>

        <h2>Where&rsquo;s the thinking?</h2>
        <p>
          A fading sum can&rsquo;t do much on its own. So the bends move elsewhere: into a gate at the entrance, which decides <em>what</em> is written, and into a small network after each layer, just like in a <Link href={`${R}/the-other-half`} style={link}>transformer block</Link>. Then such layers are stacked, with <Link href={`${R}/skips-and-norms`} style={link}>skips and norms</Link>. It&rsquo;s a transformer in which attention has been replaced by a bank of fading memories.
        </p>
        <p>These are called <strong>state-space models</strong>. The best-known one is <em>Mamba</em>. There, even the shares are chosen anew for each word, so a memory can be told to hold on or to let go. If that reminds you of the <Link href="/learn/recurrent-networks/the-gru" style={link}>gates of a GRU</Link>, you&rsquo;re right.</p>

        <h2>The old test, once more</h2>
        <p>
          Remember one of 8 symbols through many random ones, as in the last track. A guess gets 12%. The networks have 32 memories, five starts each. &ldquo;Slow bank&rdquo; means that the memories start with shares between 0.9 and 0.9995, &ldquo;random bank&rdquo; with shares between 0.02 and 0.98:
        </p>
        <Facts
          head={["Steps in between", "20", "40", "100", "200"]}
          nums={[1, 2, 3, 4]}
          rows={[
            ["GRU", ...[20, 40, 100, 200].map((n) => old("GRU", n))],
            ["LSTM, forget bias 1", ...[20, 40, 100, 200].map((n) => old("LSTM+", n))],
            ["random bank", ...[20, 40, 100, 200].map((n) => share(S[`random ${n}`].mean))],
            ["slow bank", ...[20, 40, 100, 200].map((n) => share(S[`slow ${n}`].mean))],
          ]}
        />
        <p>
          The slow bank is right every time, up to 200 steps, in all five starts. Of the gated networks, the GRU managed 40 steps in three of five starts and the LSTM in none. And it isn&rsquo;t a clever network that has found this out. The memories were simply <em>made</em> to be slow before the first step of training. The bottom rows differ in nothing else. With random shares, the same network manages 40 steps, only one start in five gets to 100, and none to 200.
        </p>
        <p>
          You&rsquo;ve seen this once before, when a <Link href="/learn/recurrent-networks/the-forget-gate" style={link}>forget gate</Link> that began open made an LSTM remember. Good starting values can be worth more than a clever design.
        </p>

        <Proof title="Why the lesson no longer fades by itself">
          <p>Write down how the last state depends on an input from n steps ago. In the straight recurrence, it&rsquo;s</p>
          <MathBlock>{String.raw`\frac{\partial h_t}{\partial x_{t-n}} = b\,a^n`}</MathBlock>
          <p>
            There&rsquo;s no state in it. In a tanh cell, there was a factor <M>{"1 - h^2"}</M> for every step, so whether the lesson arrived depended on what the memory happened to hold, and a firm memory shut it out. Here, the way back is the same for all contents.
          </p>
          <p style={{ marginBottom: 0 }}>
            It still fades, with <M>{"a^n"}</M>. But a is a number that you choose and that training can move, and it may be as close to 1 as you like, because nothing can explode as long as it stays below 1.
          </p>
        </Proof>

        <h2>Is this the end of attention?</h2>
        <p>
          Hardly. A fixed page of notes is still a page. If a text contains a telephone number that nobody pointed out as important, a transformer can go back and look it up. A state-space model has to have kept it. So the strongest models for very long texts mix the two: mostly fading memories, and a layer of attention now and then.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Why can&rsquo;t you work out an LSTM &ldquo;all at once&rdquo; in the same way?</>,
            options: ["It has too many weights", "Because its gates depend on the last state, which must be known first", "You can"],
            answer: 1,
            explain: <>The share that the LSTM keeps at step 500 depends on what it showed at step 499, and that on step 498. In a state-space model, the shares are fixed, or depend only on the current word.</>,
          }]}
        />

        <Backlinks items={[{ label: "A memory you add to", href: "/learn/recurrent-networks/a-memory-you-add-to" }, { label: "Fading means", href: "/learn/optimisation/averaging" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/many-experts", label: "Many experts, few at work" }} next={{ href: "/learn/attention-and-transformers/which-one", label: "Transformer or recurrent, measured" }} />
    </article>
  );
}
