import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PIXEL_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/convFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { BorrowLab } from "@/components/labs/BorrowLab";

export const metadata = {
  title: "Borrowing a trained network — Manifold",
  description:
    "Transfer learning: take the layers that have learned to see, put a new last layer on top, and train that on your few pictures. When to freeze and when to train on, measured on digits that the borrowed network has never seen, with the few lines it takes in PyTorch.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const B = facts.borrow as unknown as Record<string, Record<string, { mean: number; starts: number[] }>>;
const WAYS: [string, string][] = [["nearest", "the most similar picture (no network)"], ["from nothing", "a network from nothing"], ["borrowed, frozen", "borrowed, only the last layer learns"], ["borrowed, trained on", "borrowed, everything learns on"]];
const torchLend = `import torch
from torchvision import models

network = models.resnet50(weights="IMAGENET1K_V2")          # trained on 1.2 million photos

for weight in network.parameters():                         # freeze everything
    weight.requires_grad = False

network.fc = torch.nn.Linear(network.fc.in_features, 6)     # a new last layer for your 6 classes

optimiser = torch.optim.AdamW(network.fc.parameters(), lr=1e-3)
# ... train as usual. Only 12,294 weights learn.

# Later, if you have more pictures: let the last block learn as well, with much smaller steps
for weight in network.layer4.parameters():
    weight.requires_grad = True
optimiser = torch.optim.AdamW([
    {"params": network.fc.parameters(), "lr": 1e-3},
    {"params": network.layer4.parameters(), "lr": 1e-4},
])`;

export default function BorrowingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practitioner"]}
        title={<>Borrowing a trained network</>}
        intro={<>Somebody has already shown 1.2 million photos to a network, for weeks, on eight graphics cards. Then they put it on the internet, for nothing. You need 200 pictures and one evening.</>}
      />

      <div className="lesson">
        <h2>Seeing is seeing</h2>
        <p>
          On the page about <Link href={`${R}/what-filters-learned`} style={link}>what the filters learned</Link>, you saw something remarkable: the first layers look the same in nearly every network. Edges, spots, corners. Whoever has learned to tell 1,000 kinds of things apart in photos has learned to <em>see</em>. Only the last layer is about goldfish and grand pianos.
        </p>
        <p>
          So take the trained network, cut off its last layer, and put a new one there for your own classes. The old layers turn each picture into a row of, say, 2,048 numbers. The new layer learns to read them. That&rsquo;s called <strong>transfer learning</strong>, and it&rsquo;s how most networks for pictures are made today.
        </p>

        <h2>Freeze it, or train on?</h2>
        <Facts
          head={["", "Only the new layer learns", "Everything learns on"]}
          rows={[["Weights that learn", "a few thousand", "millions"], ["Good with", "very few pictures", "some hundred for each class or more"], ["Step size", "ordinary", "ten to a hundred times smaller, or you destroy what you borrowed"], ["Danger", "it can’t adapt to a strange kind of picture", "it learns your few pictures by heart"]]}
        />

        <PredictPrompt
          accent={AQUA}
          prompt={<>A small network has learned the digits 0 to 4. Now it should learn 5 to 9, from only <em>three</em> pictures of each. How much does it help that it already knows other digits?</>}
          options={["Hardly, they’re different digits", "Clearly, by ten points or more", "It does harm, it has to forget first"]}
          nudge="Locked in. Try 1, 3, 10 and 50 pictures in the lab."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Start with one picture of each new digit and go up to 50. When is borrowing worth the most? When does it stop mattering? And keep an eye on the pale bar at the top.</>}
          insight={<>Here, borrowing never wins. With one picture of each new digit, the network from nothing gets {share(B["1"]["from nothing"].mean, 1)}, the borrowed one that learns on {share(B["1"]["borrowed, trained on"].mean, 1)}, and the frozen one {share(B["1"]["borrowed, frozen"].mean, 1)}. The pale bar, the most similar picture without any network, is as good as the best network at every size. And with 1 or 3 pictures, it matters more <em>which</em> pictures you got than which method you use: single starts range from 52% to 87%.</>}
        >
          <BorrowLab />
        </LabFrame>

        <Facts
          head={["Pictures of each new digit", "1", "3", "10", "50"]}
          nums={[1, 2, 3, 4]}
          rows={WAYS.map(([k, n]) => [n, ...["1", "3", "10", "50"].map((c) => share(B[c][k].mean, 1))])}
        />
        <p>
          That&rsquo;s the opposite of the usual story, with five starts at each size. A likely reason: a network that learned to tell 0 to 4 apart kept only what separates those five. What tells a 5 from a 6 was never needed, so it isn&rsquo;t in the borrowed layers. Learning on is always better than freezing, but it never catches up with a fresh start. So before you trust borrowing, test it against a fresh start and against the most similar picture.
        </p>

        <h2>With a real network</h2>
        <p>
          Our networks are tiny, and they borrowed from only five digits. A network that has seen a million photos of a thousand kinds of things has had to learn far more general features. There, borrowing usually helps a lot, especially with few pictures. In PyTorch it takes these lines. (They need a download of about 100 megabytes, so I show them without output.)
        </p>
        <CodeBlock fromScratch={torchLend} />
        <p>
          Two traps. The pictures must be prepared <em>exactly</em> as they were for the borrowed network: the same size, the same mean and spread for each colour. And layers with <Link href="/learn/initialisation-and-normalisation/batchnorm-at-test" style={link}>batch norm</Link> must stay in their &ldquo;test&rdquo; mode while they&rsquo;re frozen, or your small batches will spoil their statistics.
        </p>

        <h2>When it doesn&rsquo;t help</h2>
        <p>
          The more your pictures differ from photos, the less there is to borrow. X-rays still profit from the first layers. Radar echoes, sound pictures or 8 by 8 sensor grids hardly do. Then look for a network that was trained on <em>that</em> kind of picture. And check the licence: not every network on the internet may be used in a product.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>You train on with a borrowed network, all layers, with the usual step size of 0.001. After a hundred steps, it&rsquo;s worse than at the start. Why?</>,
            options: ["The network was bad", "The large first steps, driven by the random new layer, have wrecked the borrowed ones", "Too few layers"],
            answer: 1,
            explain: <>At the start, the new layer talks nonsense, and its loud mistakes go back into the good layers. Train the new layer alone first, then all of it with tiny steps.</>,
          }]}
        />

        <Backlinks items={[{ label: "Borrowing word vectors", href: "/learn/text-as-numbers/borrowing-vectors" }, { label: "What the filters learned", href: `${R}/what-filters-learned` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/recipe", label: "A training recipe" }} next={{ href: "/learn/convolutional-networks/few-pictures", label: "Very few pictures" }} />
    </article>
  );
}
