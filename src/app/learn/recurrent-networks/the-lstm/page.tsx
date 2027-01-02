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
import { Facts } from "@/components/textDraw";
import { LstmGatesLab } from "@/components/labs/LstmGatesLab";

export const metadata = {
  title: "The three gates of the LSTM — Manifold",
  description:
    "Forget, input and output: what each gate of an LSTM does, in one line each, why the memory and the shown state are two different things, and what the gates of a trained network really do with a sentence. Written out in twelve lines of NumPy.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeLstm = `def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def lstm_step(x, h, c, W, U, b):
    size = len(h)
    z = x @ W + h @ U + b                    # four rows of numbers, worked out in one go
    write = sigmoid(z[0:size])               # input gate: how much of the new to let in
    keep = sigmoid(z[size:2 * size])         # forget gate: how much of the old to keep
    new = np.tanh(z[2 * size:3 * size])      # the new content on offer
    show = sigmoid(z[3 * size:])             # output gate: how much to show

    c = keep * c + write * new               # the memory: keep some, add some
    h = show * np.tanh(c)                    # what the outside gets to see
    return h, c

rng = np.random.default_rng(1)
word_size, size = 3, 2
W = rng.normal(size=(word_size, 4 * size))
U = rng.normal(size=(size, 4 * size))
b = np.zeros(4 * size)

h, c = np.zeros(size), np.zeros(size)
for t in range(4):
    x = rng.normal(size=word_size)
    h, c = lstm_step(x, h, c, W, U, b)
    print(f"step {t + 1}: memory {np.round(c, 2)}  shown {np.round(h, 2)}")
print("weights:", W.size + U.size + b.size)`;
const outLstm = `step 1: memory [-0.18 -0.09]  shown [-0.13 -0.02]
step 2: memory [-0.41 -0.21]  shown [-0.23 -0.08]
step 3: memory [ 0.08 -0.07]  shown [ 0.05 -0.04]
step 4: memory [0.36 0.39]  shown [0.06 0.17]
weights: 48`;

export default function TheLstmPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>The three gates of the LSTM</>}
        intro={<>The diagram of an LSTM has frightened generations of students. It&rsquo;s a memory with three valves, and each valve is a small network that you already know.</>}
      />

      <div className="lesson">
        <h2>Two rows of numbers instead of one</h2>
        <p>
          <strong>LSTM</strong> stands for <em>long short-term memory</em>. The odd name says what it is: a short-term memory that lasts long. It carries two things from word to word:
        </p>
        <ul>
          <li>the <strong>memory</strong> <M>{"c_t"}</M>, which is <Link href={`${R}/a-memory-you-add-to`} style={link}>added to</Link> and never squashed,</li>
          <li>the <strong>shown state</strong> <M>{"h_t"}</M>, which is what the rest of the network gets to see.</li>
        </ul>
        <p>Why two? Because something can be worth <em>keeping</em> without being needed <em>now</em>. While you read &ldquo;near the cats&rdquo;, you keep the dog in mind, but it plays no part until the verb is due.</p>

        <h2>Three gates and an offer</h2>
        <p>
          At each word, four small layers look at the word and at the last shown state. Three of them end in a <Link href="/learn/activation-functions" style={link}>sigmoid</Link>, so their numbers lie between 0 and 1. These are the valves:
        </p>
        <Facts
          head={["Layer", "Question it answers", "Formula"]}
          rows={[
            [<strong key="1">Forget gate</strong>, "How much of the old memory do I keep?", <M key="a">{String.raw`f_t = \sigma(W_f x_t + U_f h_{t-1} + b_f)`}</M>],
            [<strong key="2">Input gate</strong>, "How much of the new do I let in?", <M key="b">{String.raw`i_t = \sigma(W_i x_t + U_i h_{t-1} + b_i)`}</M>],
            [<strong key="3">Offer</strong>, "What would I write?", <M key="c">{String.raw`\tilde c_t = \tanh(W_c x_t + U_c h_{t-1} + b_c)`}</M>],
            [<strong key="4">Output gate</strong>, "How much do I show?", <M key="d">{String.raw`o_t = \sigma(W_o x_t + U_o h_{t-1} + b_o)`}</M>],
          ]}
        />
        <p>The four formulas are the same formula with other weights. If you know the plain cell, you know them already. Then two lines put it all together:</p>
        <MathBlock>{String.raw`c_t = f_t \cdot c_{t-1} + i_t\cdot\tilde c_t \qquad\qquad h_t = o_t\cdot\tanh(c_t)`}</MathBlock>
        <p>
          All of this happens for each memory cell on its own. An LSTM with 64 cells has 64 forget gates. One cell may hold on to the subject while the next one wipes itself at every comma.
        </p>
        <p>
          (&ldquo;Forget gate&rdquo; is an unlucky name. At 1, it forgets <em>nothing</em>. Read it as &ldquo;keep gate&rdquo;, as the labs here do.)
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>An LSTM was trained to choose the verb. Look at the memory cell that tells <em>dog</em> from <em>dogs</em> best. What will its keep gate do at &ldquo;near the cats&rdquo;?</>}
          options={["Stay nearly open the whole time", "Shut at every noun", "Something in between, nothing you could read off"]}
          nudge="Locked in. The lab opens at exactly this cell."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Look at the bottom row, the memory, and switch between &ldquo;the dog&rdquo; and &ldquo;the dogs&rdquo;. Then look at the keep row at the later nouns. After that, move on to the other cells. How many of them can you explain?</>}
          insight={<>With &ldquo;the dog&rdquo;, the memory climbs to 6.7, and with &ldquo;the dogs&rdquo; it falls to &minus;4.3. Its sign is the answer, and the keep gate stays above 0.95 from the subject on (with &ldquo;the dogs&rdquo; it dips to 0.74 now and then). But look at the write row: that gate never shuts. Our cell doesn&rsquo;t write once and hold still, as in the textbook. It writes the same answer again at every word. That works just as well, and nobody told it to.</>}
        >
          <LstmGatesLab />
        </LabFrame>

        <h2>Twelve lines</h2>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeLstm} />
        <CodeOutput>{outLstm}</CodeOutput>
        <p>
          The four layers are worked out in one go, as one table that&rsquo;s four times as wide. Real libraries do that too. It also tells you the price: an LSTM has <strong>four times the weights</strong> of a plain cell of the same size.
        </p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>A cell should remember the number of a bank account through a long story and use it only at the end. How should its gates stand in the middle of the story?</>,
              options: ["Keep open, write open, show open", "Keep open, write shut, show shut", "Keep shut, write shut, show open"],
              answer: 1,
              explain: <>Keep it, let nothing else in, and don&rsquo;t bother the rest of the network with it. At the end, the show gate opens.</>,
            },
            {
              q: <>Why isn&rsquo;t the memory <M>{"c_t"}</M> squashed with tanh, the way the state of a plain cell is?</>,
              options: ["To save time", "Because squashing at each step would let the lesson fade again", "Because it could become negative"],
              answer: 1,
              explain: <>Each tanh multiplies the slope by a number of at most 1, and usually much less. The straight line from memory to memory has only the keep gate in it. Squashing comes in when something is <em>shown</em>, and that isn&rsquo;t carried on in the memory.</>,
            },
          ]}
        />

        <Callout color={BLUE} title="In an interview">
          <p style={{ marginBottom: 0 }}>
            &ldquo;Explain the LSTM.&rdquo; &ldquo;It carries a memory that&rsquo;s updated by adding. A forget gate decides how much of it stays, an input gate how much new content comes in, and an output gate how much is shown. Because the memory isn&rsquo;t pushed through a squashing function, gradients reach far back as long as the forget gate stays open. It costs four times the weights of a plain cell.&rdquo;
          </p>
        </Callout>

        <Backlinks items={[{ label: "Sigmoid and saturation", href: "/learn/activation-functions" }, { label: "A small engine", href: `${R}/a-small-engine` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/a-memory-you-add-to", label: "A memory you add to" }} next={{ href: "/learn/recurrent-networks/the-forget-gate", label: "The forget gate’s starting value" }} />
    </article>
  );
}
