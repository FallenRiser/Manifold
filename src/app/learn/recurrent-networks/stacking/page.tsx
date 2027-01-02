import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Stacking layers, and dropout — Manifold",
  description:
    "Recurrent networks on top of each other, compared fairly with one wide layer of the same number of weights, and dropout in a recurrent network: where it may go, where it does harm, and a case in which it made things worse.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.spaces as unknown as Record<string, number> & Record<string, { mean: number; starts: number[]; size: number }>;
const one = (v: number) => share(v, 1);
const W = facts.wider;
const codeStack = `rng = np.random.default_rng(0)
size = 4
layers = []
for inputs in [3, size, size]:                    # layer 1 reads the inputs, layers 2 and 3 read the layer below
    layers.append((rng.normal(size=(inputs, size)) * 0.5, rng.normal(size=(size, size)) * 0.4))

def read(xs):
    for W, U in layers:
        h, notes = np.zeros(size), []
        for x in xs:
            h = np.tanh(x @ W + h @ U)
            notes.append(h)
        xs = np.array(notes)                      # the notes of this layer are the inputs of the next
    return xs

print("five steps go in, notes that come out:", read(rng.normal(size=(5, 3))).shape)

# The same mask at every step: a cell that is off stays off for the whole text
mask = (rng.random(size) > 0.25) / 0.75
kept_same, kept_new = np.ones(size), np.ones(size)
for step in range(20):
    kept_same = kept_same * (mask > 0)
    kept_new = kept_new * (rng.random(size) > 0.25)
print("memory cells never hit in 20 steps - same mask:", int(kept_same.sum()), " new mask each step:", int(kept_new.sum()))`;
const outStack = `five steps go in, notes that come out: (5, 4)
memory cells never hit in 20 steps - same mask: 3  new mask each step: 0`;

export default function StackingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Practitioner"]}
        title={<>Stacking layers, and dropout</>}
        intro={<>One layer reads letters. A second layer reads what the first one has understood. A third&hellip; does it help? And when should you switch some of it off at random?</>}
      />

      <div className="lesson">
        <h2>A tower of readers</h2>
        <p>
          A recurrent layer turns a row of inputs into a row of states, one for each step. That row can go straight into another recurrent layer. The first one reads letters, the second reads the notes of the first, and so on. Each layer has its own weights and its own memory.
        </p>
        <p>The hope is the same as with <Link href="/learn/architecture-design/what-depth-buys" style={link}>depth in ordinary networks</Link>: the lower layer notices small things, such as endings, and the upper one puts them together.</p>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeStack} />
        <CodeOutput>{outStack}</CodeOutput>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The job with the missing spaces again. One layer, two, or three, each with about the same number of weights. What will you see?</>}
          options={["Each further layer helps", "Two are better than one, three bring nothing more", "No difference worth mentioning"]}
          nudge="Locked in. The table comes next."
        />

        <h2>A fair race</h2>
        <p>
          It&rsquo;s easy to cheat here without noticing. Two layers of 62 have more weights than one layer of 62. If they win, was it the depth or the size? So the single layer gets as many weights as the tower. Three starts each:
        </p>
        <Facts
          head={["Network, reading both ways", "Weights", "F1"]}
          nums={[1, 2]}
          rows={[
            ["one layer, small", big(S.both.size), one(S.both.mean)],
            ["one layer, wider", big(W.size), one(W.mean)],
            ["two layers", big(S["both, 2 layers"].size), one(S["both, 2 layers"].mean)],
            ["three layers", big(S["both, 3 layers"].size), one(S["both, 3 layers"].mean)],
          ]}
        />
        <p>
          Seen like this, depth brings nothing here. The wide single layer is level with two and with three, within the spread of the starts. What little was gained came from having more weights. If I&rsquo;d shown you only the first and the third row, it would have made a nice story about depth.
        </p>
        <p>
          That&rsquo;s one job. On others, such as speech, two or three layers did beat one wide layer. So try it, with equal weights. More than three or four are rare in recurrent networks, because the lesson then has to fade its way back through time <em>and</em> down the tower. If you go deeper, add <Link href="/learn/architecture-design/skip-connections" style={link}>skip connections</Link> from layer to layer.
        </p>

        <h2>Dropout, with care</h2>
        <p>
          <Link href="/learn/nn-regularisation" style={link}>Dropout</Link> switches off random units in training so that no unit can rely on another. In a recurrent network, there&rsquo;s a place where that does harm: on the way <strong>from step to step</strong>. If each step switches off a quarter of the memory cells at random, hardly any cell survives 20 steps. You&rsquo;ve destroyed the one thing the network is good at.
        </p>
        <Facts
          head={["Where", "Is it all right?"]}
          rows={[["between the layers of a tower", "Yes, that’s the usual place"], ["on the inputs, and before the answer", "Yes"], ["on the memory, a new choice at every step", "No, it wipes the memory"], ["on the memory, the same choice for the whole text", "Yes. A cell is on or off, but if it’s on, it can hold"]]}
        />
        <p>
          In PyTorch, <code>nn.LSTM(..., dropout=0.2)</code> means the first row, and it does nothing at all if there&rsquo;s only one layer. That surprises people every day.
        </p>

        <h2>Did it help here?</h2>
        <p>
          No. With 20% dropout before the answer, the small network fell from {one(S.both.mean)} to {one(S["both, dropout"].mean)}, in all three starts. Dropout protects a network from learning its training text by heart. But this network saw {big(24000 * 48)} letters with {big(S.both.size)} weights, so there was nothing to protect. It only made learning harder.
        </p>
        <p>First look whether there&rsquo;s a gap between the training text and new text. If there&rsquo;s none, you don&rsquo;t have the illness that dropout cures.</p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Somebody reports: &ldquo;With four layers of 256 instead of one, the error fell by a tenth. Depth matters.&rdquo; What&rsquo;s missing?</>,
            options: ["A test with eight layers", "One layer with as many weights, and several starts", "Nothing"],
            answer: 1,
            explain: <>Four layers have more than four times the weights. Give the single layer 512 or so, train both from several starts, and look whether anything is left of the tenth.</>,
          }]}
        />

        <Backlinks items={[{ label: "What depth buys", href: "/learn/architecture-design/what-depth-buys" }, { label: "Dropout", href: "/learn/nn-regularisation" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/no-timetable", label: "Labels without a timetable" }} next={{ href: "/learn/recurrent-networks/numbers-over-time", label: "Numbers over time" }} />
    </article>
  );
}
