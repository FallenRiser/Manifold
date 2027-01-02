import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/practiceFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { WrongPrepLab } from "@/components/labs/WrongPrepLab";

export const metadata = {
  title: "Somebody else's model — Manifold",
  description:
    "Using a trained network from the internet: reading the model card, preparing inputs exactly as in training, six ways to get it wrong with the points each one costs, matching saved weights to your layers, licences and safety.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const P = facts.prepare as unknown as Record<string, { mean: number; starts: number[] }>;
const codeLoad = `import torch
from torch import nn

theirs = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 10))
file = theirs.state_dict()                                   # what you downloaded
print({name: tuple(table.shape) for name, table in file.items()})

mine = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 4))        # 4 classes instead of 10
file = {name: table for name, table in file.items() if not name.startswith("2.")}
result = mine.load_state_dict(file, strict=False)            # strict=False: say what is missing instead of failing
print("still at random:", result.missing_keys)
print("not used:       ", result.unexpected_keys)
assert set(result.missing_keys) == {"2.weight", "2.bias"}    # only the new last layer may be missing`;
const outLoad = `{'0.weight': (32, 64), '0.bias': (32,), '2.weight': (10, 32), '2.bias': (10,)}
still at random: ['2.weight', '2.bias']
not used:        []`;

export default function SomebodyElsesModelPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>Somebody else&rsquo;s model</>}
        intro={<>You download a network with a brilliant score. On your pictures, it&rsquo;s mediocre. The network is fine. You&rsquo;ve handed it the pictures in the wrong way.</>}
      />

      <div className="lesson">
        <h2>Read the card first</h2>
        <p>
          Every decent model comes with a page that describes it, the <strong>model card</strong>. Most people scroll past it to the download. It answers five questions that decide whether you&rsquo;ll have a good week:
        </p>
        <Facts
          head={["Question", "Why"]}
          rows={[
            ["How were the pictures or texts prepared?", "you must do exactly the same"],
            ["What was it trained on?", "it’s only good at what it has seen"],
            ["What may you do with it?", "some licences forbid use in a product, or in certain countries"],
            ["How was it tested, and on what?", "a score on another task tells you little"],
            ["Where does it fail?", "if there’s nothing about that, be careful"],
          ]}
        />

        <PredictPrompt
          accent={CORAL}
          prompt={<>A network learned digits with the mean subtracted and the spread divided out. You forget both. How many digits does it still read, if it had 98% before?</>}
          options={["About 10%, pure guessing", "About 50%", "Over 90%"]}
          nudge="Locked in. It’s the second button in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Go through the six ways of handing over the picture. Which mistakes would you notice at once? And which ones would let you believe that the model just isn&rsquo;t very good?</>}
          insight={<>Swapped directions or colours are obvious: {share(P["rows and columns swapped"].mean)} and {share(P["dark and light swapped"].mean)}. But without the scaling, the network still gets {share(P["not shifted and scaled"].mean)}. It has become four times as bad (8 mistakes in 100 instead of 2), and nobody would suspect it.</>}
        >
          <WrongPrepLab />
        </LabFrame>

        <h2>Prove that it&rsquo;s right</h2>
        <p>There&rsquo;s a simple test, and it takes ten minutes. The card shows an example: this picture, this answer, this score. Run the same picture through <em>your</em> code. If you get the same score to three digits, your preparation is right. If you get the same class with another score, it isn&rsquo;t.</p>

        <h2>Weights and layers must match</h2>
        <p>
          A file with weights is a list of names with tables. When you load it, each name has to find its layer. Usually you replace the last layer, so that one doesn&rsquo;t fit any more:
        </p>
        <CodeBlock fromScratch={codeLoad} />
        <CodeOutput>{outLoad}</CodeOutput>
        <p>
          <code>strict=False</code> is convenient and dangerous. If the names differ by just one word, say <code>encoder.</code> at the front of each, then <em>no</em> table finds its layer. There&rsquo;s no error, and you train a network with random weights while you believe that it&rsquo;s borrowed. So always look at what&rsquo;s missing, or let an <code>assert</code> do it.
        </p>

        <h2>Then the usual three</h2>
        <ol>
          <li><strong>Switch to <code>eval()</code></strong>, or dropout and batch norm will <Link href={`${R}/the-loop`} style={link}>spoil the result</Link>.</li>
          <li><strong>Test on your own data</strong>, with at least a hundred examples you&rsquo;ve labelled yourself.</li>
          <li><strong>Write down the exact version.</strong> Models get replaced under the same name. In a year, you&rsquo;ll want to know which one it was.</li>
        </ol>
        <Callout color={CORAL} title="Files from strangers">
          <p style={{ marginBottom: 0 }}>
            Prefer <code>.safetensors</code>. Older formats can run a program as soon as you open them. And if instructions say <code>trust_remote_code=True</code>, you&rsquo;re about to run somebody&rsquo;s Python code on your computer. Read it first, or leave it.
          </p>
        </Callout>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>A model for photos was trained with colours in the order red, green, blue. Your library reads blue, green, red. What will you notice?</>,
            options: ["An error message", "It gets somewhat worse, above all where colours matter", "Nothing, colours don’t matter"],
            answer: 1,
            explain: <>The shape is the same, so nobody complains. Shapes and edges are still there, so it still recognises a lot. But a ripe tomato is now blue. It&rsquo;s one of the most common silent mistakes with photos.</>,
          }]}
        />

        <Backlinks items={[{ label: "Borrowing a trained network", href: "/learn/convolutional-networks/borrowing" }, { label: "Saving and carrying on", href: `${R}/saving` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/by-hand", label: "Shapes and memory by hand" }} next={{ href: "/learn/deep-learning-in-practice/trimming", label: "Trimming a network" }} />
    </article>
  );
}
