import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seeFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { TwinsMapLab } from "@/components/labs/TwinsMapLab";

export const metadata = {
  title: "The same picture twice — Manifold",
  description:
    "Contrastive learning without labels: bend each picture in two ways, pull the pair together and push the others apart. What it brings with 10 to 1,000 labels, against raw pixels and against training with the labels alone.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.twins as unknown as Record<string, number[]>;
const H = facts.heat as unknown as Record<string, number>;
const ROWS = [["raw pixels", "raw pixels"], ["network that has learned nothing", "network with random weights"], ["twins, no labels", "pairs, learned without labels"], ["twins without moving", "... but pairs were never moved"], ["twins with a small batch", "... with 16 instead of 128 pictures at a time"], ["the same network, only the labels", "the same network, trained on the labels alone"]] as const;
const torchPull = `def pull_and_push(a, b, heat=0.2):                       # a[i] and b[i] come from the same picture
    z = F.normalize(torch.cat([a, b]), dim=1)            # 2n arrows of length 1
    alike = z @ z.T / heat                               # how well does each fit each other one?
    alike.fill_diagonal_(-1e9)                           # nobody may choose themselves
    n = len(a)
    partner = torch.cat([torch.arange(n) + n, torch.arange(n)])
    return F.cross_entropy(alike, partner)               # "which of the 2n - 1 others is your twin?"

for pictures, _ in loader:                               # the labels aren't used
    loss = pull_and_push(head(body(bend(pictures))), head(body(bend(pictures))))`;
const codeInfo = `import numpy as np

arrows = {"cat, bent": [0.9, 0.1], "another cat": [0.7, 0.6], "a car": [-0.8, 0.5], "a tree": [0.1, -1.0]}
me = np.array([1.0, 0.0])                                # a cat
unit = lambda v: np.array(v) / np.linalg.norm(v)
alike = np.array([unit(v) @ me for v in arrows.values()])
print("how alike:", dict(zip(arrows, alike.round(2).tolist())))
for heat in [1.0, 0.2, 0.05]:
    p = np.exp(alike / heat); p /= p.sum()
    push = p[1:] / p[1:].sum()                           # how the pushing is divided among the others
    print(f"heat {heat:4}: chance for the twin {p[0]:.2f}, loss {-np.log(p[0]):.2f}, share of the push on the other cat {push[0]:.0%}")`;
const outInfo = `how alike: {'cat, bent': 0.99, 'another cat': 0.76, 'a car': -0.85, 'a tree': 0.1}
heat  1.0: chance for the twin 0.42, loss 0.86, share of the push on the other cat 58%
heat  0.2: chance for the twin 0.76, loss 0.28, share of the push on the other cat 96%
heat 0.05: chance for the twin 0.99, loss 0.01, share of the push on the other cat 100%`;

export default function SamePictureTwicePage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Core idea"]}
        title={<>The same picture twice</>}
        intro={<>Labels are expensive, pictures are free. So ask a question that needs no labels: which two of these pictures were once the same?</>}
      />

      <div className="lesson">
        <h2>A task without labels</h2>
        <p>
          Take a picture and <Link href="/learn/convolutional-networks/bending" style={link}>bend</Link> it twice, each time differently: moved, turned, darker, noisy. For you, it&rsquo;s obviously the same thing. Now lay 128 such pairs in a heap and ask the network for each picture: <strong>which of the other 255 is your twin?</strong>
        </p>
        <p>
          To answer that, it has to ignore where the digit is, how it&rsquo;s turned and how bright it is. What&rsquo;s left is what the digit looks like. Nobody has told it what a 7 is, and still sevens end up near sevens.
        </p>

        <h2>The loss</h2>
        <p>Each picture becomes an arrow of length 1. The arrow of the twin should be as similar as possible, all the others not:</p>
        <MathBlock>{String.raw`\ell_i = -\log \frac{\exp(z_i\cdot z_{\text{twin}}/\tau)}{\sum_{k\neq i}\exp(z_i\cdot z_k/\tau)}`}</MathBlock>
        <p>That&rsquo;s nothing but <Link href="/learn/logistic-regression" style={link}>cross-entropy</Link> for the question &ldquo;who&rsquo;s your twin?&rdquo;. The number &tau;, the <em>heat</em>, says how strictly it&rsquo;s judged.</p>
        <CodeBlock fromScratch={torchPull} />

        <PredictPrompt
          accent={AQUA}
          prompt={<>After training without any labels, you get five labels per digit, so 50 in total, and put a simple straight classifier on top. How does it compare with a network trained on these 50 labels alone?</>}
          options={["Worse, because it never saw labels in training", "Better, because it has already learned from 1,200 pictures what may be ignored", "The same"]}
          nudge="Locked in. The table below has four amounts of labels."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Each dot is a digit that the network has never seen, laid out in the plane. Look at the map before training, then after it. Pick out a single digit: which ones form a clump, and which ones get mixed up?</>}
          insight={<>Before training, the five nearest neighbours of a digit are the same digit in 11% of cases, which is luck. Afterwards it&rsquo;s 51%, and that&rsquo;s only the flat shadow of a map with 64 directions. The 6, the 1 and the 0 form clumps of their own. The 2, the 8 and the 5 stay mixed up here.</>}
        >
          <TwinsMapLab />
        </LabFrame>

        <h2>Measured</h2>
        <Facts
          head={["What the simple classifier gets to see", "10 labels", "50", "200", "1,000"]}
          nums={[1, 2, 3, 4]}
          rows={ROWS.map(([k, n]) => [n, ...Q[k].map((v) => share(v))])}
        />
        <p>
          With 10 labels, one single example for each digit, the pairs get {share(Q["twins, no labels"][0])}, the network that only had the labels {share(Q["the same network, only the labels"][0])}. And it never catches up: with 1,000 labels, it&rsquo;s {share(Q["the same network, only the labels"][3])} against {share(Q["twins, no labels"][3])}. Raw pixels are hopeless, because the digits lie anywhere on the canvas.
        </p>
        <p>
          The two rows in between show what it depends on. If the twins are never moved, the network doesn&rsquo;t learn to ignore the place, and only {share(Q["twins without moving"][0])} are left. And with 16 pictures at a time instead of 128, there are too few strangers to tell your twin from: {share(Q["twins with a small batch"][0])}.
        </p>

        <h2>The bending says what doesn&rsquo;t matter</h2>
        <p>
          There&rsquo;s knowledge in it after all. By choosing how you bend, you decide what the network should ignore. If you never move the pictures, it doesn&rsquo;t learn that the place is unimportant. If you change the colours, it becomes blind to colour, which is good for cars and bad for flowers. If you mirror digits, a 2 becomes the twin of something that isn&rsquo;t a 2.
        </p>

        <h2>How hot?</h2>
        <CodeBlock setup={""} fromScratch={codeInfo} />
        <CodeOutput>{outInfo}</CodeOutput>
        <p>
          At a low heat, nearly the whole push goes to the most similar one, the <strong>other cat</strong>. That makes the network look closely. But it also pushes apart what really belongs together. Measured with 50 labels: {Object.entries(H).map(([k, v], i) => `${i ? ", " : ""}${share(v)} at ${k}`).join("")}.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>In a heap of 128 digits, there are about 13 sevens. What does the loss do with them?</>,
            options: ["It recognises that they belong together", "It pushes them apart from each other, because only the twin counts as right", "It leaves them out"],
            answer: 1,
            explain: <>These are false negatives. It works all the same, because the pull between twins is the same for all sevens and because each of them is only one of 254 that get pushed. If you know the labels, you can let all sevens count as twins.</>,
          }]}
        />

        <Backlinks items={[{ label: "Word vectors: guess the neighbour", href: "/learn/text-as-numbers" }, { label: "Bending the training pictures", href: "/learn/convolutional-networks/bending" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/transformer-or-convolution", label: "Transformer or convolution?" }} next={{ href: "/learn/seeing-more/contrast-by-hand", label: "The contrastive loss by hand" }} />
    </article>
  );
}
