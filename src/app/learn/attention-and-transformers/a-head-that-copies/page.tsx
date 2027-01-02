import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Ch from "@/data/more/copyhead.json";
import Cj from "@/data/more/copyjump.json";
import { big, share } from "@/lib/say";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Facts } from "@/components/textDraw";
import { CopyHeadLab } from "@/components/labs/CopyHeadLab";
import { SuddenJumpLab } from "@/components/labs/SuddenJumpLab";

export const metadata = {
  title: "A head that copies — Manifold",
  description:
    "Induction heads: the two-step trick with which a transformer continues something it has read only once. One layer of attention gets 20% right, two layers 96%, and you can watch both heads at work.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type Net = { right: number; starts: number[]; curves: number[][] };
const D = Ch as unknown as { symbols: number; layers: Record<string, Net> };
const one = D.layers["1"], two = D.layers["2"], jump = (Cj as unknown as { layers: Record<string, Net> }).layers["2"].curves.map((c) => c.findIndex((v) => v > 0.4) * 100);
const codeCopy = `import numpy as np

line = list("K9FAZ71XJAZ7")                 # A Z 7 has been here before
n = len(line)

# layer 1: every place looks at the place before it
before = ["-"] + line[:-1]

# layer 2: look for places that say "before me stood what is now here"
here = line[-1]
scores = np.array([10.0 if before[j] == here else 0.0 for j in range(n)])
weights = np.exp(scores) / np.exp(scores).sum()
found = int(weights.argmax())
print("now at:", here)
print("best place:", found, " it holds", line[found], " before it stood", before[found])
print("so it guesses:", line[found], f"with weight {weights[found]:.2f}")`;
const outCopy = `now at: 7
best place: 6  it holds 1  before it stood 7
so it guesses: 1 with weight 1.00`;

export default function CopyHeadPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practitioner"]}
        title={<>A head that copies</>}
        intro={<>&ldquo;Mrs Pellworth went to work. That evening, Mrs &hellip;&rdquo; You know what comes next, although you&rsquo;ve never heard the name before. You only had to look it up a few words back.</>}
      />

      <div className="lesson">
        <h2>Learning from one example</h2>
        <p>
          Language is full of things that turn up once and then again: a name, a phone number, a made-up word in a story. No training can prepare a network for the name of <em>your</em> neighbour. It has to pick it up while reading, and use it a moment later.
        </p>
        <p>
          Here&rsquo;s that task without any language. Random symbols, and one stretch of them comes twice:
        </p>
        <p style={{ textAlign: "center", fontSize: "1.15rem", letterSpacing: "0.1em" }}>K 9 F <strong>A Z 7 1 X</strong> J <strong>A Z 7 ?</strong></p>
        <p>
          The answer is 1. The first time, nobody could have guessed any of it. The second time, everything after the first symbol is known, if you can find the place.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A small transformer with one layer of attention, and one with two. Both train on millions of such rows. How often do they get the repeated symbols right? (By luck: {share(1 / D.symbols)}.)</>}
          options={["Both nearly always", "One layer about 20%, two layers about 96%", "One layer 90%, two layers 96%"]}
          nudge="Locked in. Compare the two networks in the lab."
        />
        <LabFrame
          accent={BLUE}
          tryThis={<>With two layers, tap the symbols in the second frame one after the other. Where does the dark shading sit? Then switch to one layer and do the same.</>}
          insight={<>With two layers, the head jumps straight to the symbol that came <em>after</em> the last time, and the chance for the right answer goes to nearly 100%. One layer can&rsquo;t do it. It gets {share(one.right)}, and that comes from favouring symbols it has seen in this row at all.</>}
        >
          <CopyHeadLab />
        </LabFrame>

        <h2>Why it takes two</h2>
        <p>
          You&rsquo;re at the second 7 and want to know what came after the first one. So you&rsquo;d look for &ldquo;the place that has a 7 <strong>before</strong> it&rdquo;. But a place only knows about itself. The 1 says &ldquo;I&rsquo;m a 1&rdquo;. It doesn&rsquo;t say what stood in front of it.
        </p>
        <ol>
          <li><strong>The first layer passes the note.</strong> One head does nothing but look one place back. In our network, it puts more than 99% of its attention there. Now the 1 carries a note: &ldquo;before me stood a 7&rdquo;.</li>
          <li><strong>The second layer searches the notes.</strong> From the second 7 it asks: who has a note that says 7? The 1 answers. So it reads the 1 and says &ldquo;1&rdquo;.</li>
        </ol>
        <p>
          The second head is called an <strong>induction head</strong>. It needs the first one, and that&rsquo;s why a single layer can&rsquo;t do it, however many heads you give it.
        </p>
        <p>The same two steps in code, without any training:</p>
        <CodeBlock setup={""} fromScratch={codeCopy} />
        <CodeOutput>{outCopy}</CodeOutput>

        <h2>It comes suddenly</h2>
        <p>
          In the lab above, I made it easy: only the symbols that <em>can</em> be known counted in training. Real text isn&rsquo;t like that. Most words can&rsquo;t be looked up a few lines back, and nobody tells the network which ones can. So I trained it again, and this time every next symbol counted, the hopeless ones as well.
        </p>
        <LabFrame
          accent={BLUE}
          tryThis={<>Train for 1,500 steps. Would you go on? Then move the slider on slowly and note when each of the three jumps.</>}
          insight={<>For a long time there&rsquo;s nothing to see. Then, within two or three hundred steps, one network goes from about one in eight to two thirds. The three starts differ only in their first random weights, and yet they jump after {big(jump[0])}, {big(jump[1])} and {big(jump[2])} steps.</>}
        >
          <SuddenJumpLab />
        </LabFrame>
        <p>
          Why so sudden? Because half of the trick is worth nothing. The notes are useless until somebody searches them, and the search is useless until there are notes. So there&rsquo;s hardly any slope to follow. But once both exist in a rough form, each one makes the other more useful, and it goes quickly.
        </p>
        <p>
          Large language models show a similar jump early in training, and at about that time they get better at learning from examples in the prompt. That doesn&rsquo;t prove that this head is the whole story. But it&rsquo;s the best understood piece of it, and one reason why <Link href="/learn/large-language-models/examples-in-the-prompt" style={link}>showing examples in the prompt</Link> can work at all.
        </p>
        <Callout color={BLUE} title={<>Taking a network apart</>}>
          This is what people do who want to know how a network works inside: find a small task, find the heads that solve it, switch them off and see if the skill is gone. Compare that with only looking at pretty pictures of attention. <Link href={`${R}/heat-maps`} style={link}>What a heat map can&rsquo;t tell you</Link> shows why the pictures alone aren&rsquo;t enough.
        </Callout>

        <Quiz
          accent={BLUE}
          questions={[
            { q: "The row is “… cat sat … cat”. What does an induction head look at from the second “cat”?", options: ["The first “cat”", "The first “sat”, because “cat” stood before it", "The last word"], answer: 1, explain: "It looks for a place whose note says “before me stood cat”. That’s “sat”. Looking at the first “cat” itself wouldn’t help, it says nothing about what followed." },
            { q: "Why isn’t it enough to give a single layer more heads?", options: ["Heads in one layer all work at the same time, so none can use another one’s note", "More heads need more memory", "It would be enough"], answer: 0, explain: "The search needs the notes to be there already. Heads of the same layer can’t see each other’s results. Only the next layer can." },
            { q: "During training, the curve is flat for a long time and then jumps. What does that tell you?", options: ["Something broke", "A skill may need several parts, and only pays when all are there", "The step size was wrong"], answer: 1, explain: "Each half of the trick alone hardly lowers the loss, so there’s little slope to follow. Once both exist in rough form, they strengthen each other quickly." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "Several heads", href: `${R}/several-heads` }, { label: "Examples in the prompt", href: "/learn/large-language-models/examples-in-the-prompt" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/training-one", label: "Training one" }} next={{ href: "/learn/attention-and-transformers/the-square", label: "The bill grows with the square" }} />
    </article>
  );
}
