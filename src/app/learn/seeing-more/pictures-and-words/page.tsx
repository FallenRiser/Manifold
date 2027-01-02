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
import { MatchWordsLab } from "@/components/labs/MatchWordsLab";

export const metadata = {
  title: "Pictures and words together (CLIP) — Manifold",
  description:
    "Two networks, one for pictures and one for sentences, learn to put matching pairs in the same place: the loss in both directions, a trained miniature with trays and captions, and why word order gets lost easily.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type W = { "which digit": number; "which corner": number; "the whole sentence of 80": number };
const Q = facts.words as unknown as { "pairs it knows": W; "pairs it has never seen": W; wording: Record<string, number>; "left or right, words in a bag": { mean: number }; "left or right, words in order": { mean: number } };
const torchClip = `def match(pictures, sentences):                                 # the i-th sentence belongs to the i-th picture
    a = F.normalize(see(pictures), dim=1)                       # one arrow of length 1 for each picture
    b = F.normalize(read(sentences), dim=1)                     # ... and for each sentence, in the same space
    alike = a @ b.T * scale.exp()                               # a table: each picture against each sentence
    right = torch.arange(len(a))                                # the diagonal
    return (F.cross_entropy(alike, right) + F.cross_entropy(alike.T, right)) / 2`;
const codeTable = `import numpy as np

pictures = np.array([[0.9, 0.1, 0.1], [0.1, 0.8, 0.3], [0.2, 0.2, 0.9]])
sentences = np.array([[1.0, 0.0, 0.2], [0.0, 1.0, 0.1], [0.4, 0.1, 0.8]])
unit = lambda m: m / np.linalg.norm(m, axis=1, keepdims=True)
alike = unit(pictures) @ unit(sentences).T
print("alike (rows: pictures, columns: sentences)\\n", alike.round(2))

def soft(z): e = np.exp(z - z.max(axis=1, keepdims=True)); return e / e.sum(axis=1, keepdims=True)
rows, columns = soft(alike * 10), soft(alike.T * 10)
print("which sentence for picture 3?", rows[2].round(2))
print("which picture for sentence 3?", columns[2].round(2))
loss = -(np.log(np.diag(rows)).mean() + np.log(np.diag(columns)).mean()) / 2
print("loss:", round(loss, 3))`;
const outTable = `alike (rows: pictures, columns: sentences)
 [[0.99 0.12 0.55]
 [0.18 0.96 0.46]
 [0.39 0.31 0.97]]
which sentence for picture 3? [0. 0. 1.]
which picture for sentence 3? [0.02 0.01 0.98]
loss: 0.008`;

export default function PicturesAndWordsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Core idea"]}
        title={<>Pictures and words together (CLIP)</>}
        intro={<>The web is full of pictures with a sentence beside them. Nobody wrote those sentences for a computer. What if you simply asked: which sentence belongs to which picture?</>}
      />

      <div className="lesson">
        <h2>One space for both</h2>
        <p>
          Two networks. One looks at pictures, the other one reads sentences. Both give an arrow with equally many numbers. In training, you take a heap of pairs, let&rsquo;s say 96 pictures with their captions, and demand: each picture should be closer to <em>its</em> sentence than to the 95 others, and each sentence closer to its picture.
        </p>
        <CodeBlock fromScratch={torchClip} />
        <p>It&rsquo;s the <Link href={`${R}/the-same-picture-twice`} style={link}>loss with the twins</Link>. Only this time, the twin of a picture is a sentence. The famous version is called <strong>CLIP</strong> and learned from 400 million pairs from the web.</p>
        <CodeBlock setup={""} fromScratch={codeTable} />
        <CodeOutput>{outTable}</CodeOutput>

        <PredictPrompt
          accent={AQUA}
          prompt={<>My miniature learned from trays with captions such as &ldquo;a small three in the top left&rdquo;. There are 80 such sentences. How often does it pick exactly the right one for a new picture?</>}
          options={["About 1 in 80", "In about half of the cases", "In most cases"]}
          nudge="Locked in. The numbers are below the lab."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Tap a picture and see which sentence fits best. Then tap a sentence and go the other way. Which wrong pairs still get a high number, and what do they have in common with the right one?</>}
          insight={<>The six true pairs reach 0.92 to 0.96, and nearly all the others stay below 0.1. The highest wrong one is 0.38: the tray with a small three at the top left, against &ldquo;a small five in the bottom left&rdquo;. Both are small, and both are on the left. So partly right sentences get a partly high number.</>}
        >
          <MatchWordsLab />
        </LabFrame>

        <h2>Measured</h2>
        <Facts
          head={["New pictures", "Which digit?", "Which corner?", "The whole sentence, 1 of 80"]}
          nums={[1, 2, 3]}
          rows={[["", share(Q["pairs it knows"]["which digit"]), share(Q["pairs it knows"]["which corner"]), share(Q["pairs it knows"]["the whole sentence of 80"])]]}
        />
        <p>With the complete sentence, it&rsquo;s right in 98 to 99 of 100 cases, out of 80 possible ones. Nobody ever told it which words stand for digits, which for sizes and which for corners. It only knew which sentence lay beside which picture. If you ask in fragments that it has never read as a caption, such as &ldquo;in the top left&rdquo;, it gets a bit worse.</p>

        <h2>A bag of words after all?</h2>
        <p>
          Now two digits on the tray, and the sentence says &ldquo;a three left of a five&rdquo;. I trained the same miniature twice: once the sentence network only took the mean of its words, once it read them in order. Then the test: which sentence is right, &ldquo;a three left of a five&rdquo; or &ldquo;a five left of a three&rdquo;?
        </p>
        <Facts
          head={["The sentence network", "Picks the right one of the two"]}
          nums={[1]}
          rows={[["mean of the words", "can’t choose: both sentences get exactly the same number"], ["reads in order", share(Q["left or right, words in order"].mean)]]}
        />
        <p>
          For the mean of the words, both sentences are <strong>the same</strong>: equal words, equal mean. It can&rsquo;t even guess. The one that reads in order gets every single one right, in all three starts. Because here, both kinds of sentence turned up in training, and only the order told them apart. Large models have exactly this weakness, although their sentence network could read in order. In a heap from the web, there&rsquo;s practically never &ldquo;a horse eats grass&rdquo; next to &ldquo;grass eats a horse&rdquo;. So it&rsquo;s enough to know <em>which</em> words occur, and the network doesn&rsquo;t learn more than it needs. The remedy is to put such swapped sentences into the heap on purpose.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>Why does the loss go in both directions, from the picture to the sentence and back?</>,
            options: ["Out of habit", "So that a sentence that fits everything, like “a photo”, isn’t rewarded: for it, no picture stands out", "It makes it faster"],
            answer: 1,
            explain: <>In one direction, only the rows of the table compete with each other, in the other one, the columns. Together, they demand that the diagonal is the largest in both.</>,
          }]}
        />

        <Backlinks items={[{ label: "Looking across", href: "/learn/attention-and-transformers/looking-across" }, { label: "From words to pictures", href: "/learn/diffusion/from-words" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/hide-most-of-it", label: "Hide most of it" }} next={{ href: "/learn/seeing-more/never-trained-on", label: "Naming things it never trained on" }} />
    </article>
  );
}
