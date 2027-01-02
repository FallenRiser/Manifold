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
import { MysteryRunLab } from "@/components/labs/MysteryRunLab";

export const metadata = {
  title: "Learn one batch first — Manifold",
  description:
    "The quickest test in deep learning: train on a single batch until the loss is nearly zero. What it proves and what it doesn't, the number the loss must start from, and seven curves, six of them with a fault to find.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const B = facts.batch as unknown as Record<string, { end: number; worst: number }>;
const codeBatch = `import torch
from torch import nn
from sklearn.datasets import load_digits

data = load_digits()
order = torch.randperm(1797, generator=torch.Generator().manual_seed(0))
x = torch.tensor(data.images / 16, dtype=torch.float32)[order]
y = torch.tensor(data.target)[order]
train_x, train_y, new_x, new_y = x[:1200], y[:1200], x[1200:], y[1200:]

from math import log

torch.manual_seed(0)
model = nn.Sequential(nn.Flatten(), nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 32), nn.ReLU(), nn.Linear(32, 10))
optimiser = torch.optim.Adam(model.parameters(), lr=0.005)
x, y = train_x[:32], train_y[:32]                    # always the same 32

print(f"pure guessing would give {log(10):.2f}")
for step in range(201):
    loss = nn.functional.cross_entropy(model(x), y)
    if step in (0, 10, 50, 100, 200):
        print(f"step {step:3}: loss {loss.item():.4f}")
    optimiser.zero_grad(); loss.backward(); optimiser.step()

before = [p.clone() for p in model.parameters()]
loss = nn.functional.cross_entropy(model(x), torch.randint(0, 10, (32,)))
optimiser.zero_grad(); loss.backward(); optimiser.step()
print("does every table move?", all((p != q).any().item() for p, q in zip(model.parameters(), before)))`;
const outBatch = `pure guessing would give 2.30
step   0: loss 2.3173
step  10: loss 2.0588
step  50: loss 0.0512
step 100: loss 0.0023
step 200: loss 0.0008
does every table move? True`;

export default function OneBatchFirstPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>Learn one batch first</>}
        intro={<>A test that takes ten seconds and finds most mistakes before you waste a night on them. Give the network 32 pictures, and demand that it learns them by heart.</>}
      />

      <div className="lesson">
        <h2>An exam it can&rsquo;t fail</h2>
        <p>
          Usually, learning by heart is what you want to prevent. Here you demand it. Take <em>one</em> batch, 32 pictures. Switch off everything that makes it harder: dropout, bending, weight decay. Then train on these 32, again and again, a few hundred steps.
        </p>
        <p>
          A network with a few thousand weights has far more than enough room for 32 pictures. So the loss <strong>must</strong> fall close to 0. If it doesn&rsquo;t, there&rsquo;s a mistake. It isn&rsquo;t the data, it isn&rsquo;t the size, it isn&rsquo;t the patience. It&rsquo;s your code.
        </p>
        <CodeBlock fromScratch={codeBatch} />
        <CodeOutput>{outBatch}</CodeOutput>

        <h2>Where must it start?</h2>
        <p>
          The first number is worth a look as well. Before the first step, the network knows nothing, so it should give all ten digits about the same chance. Then the loss is <code>log(10) = 2.30</code>. With 1,000 classes, it&rsquo;s 6.91. If you start at 15, the network is <em>confidently</em> wrong. Then the starting weights are too large, or the inputs aren&rsquo;t scaled.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>In every step, the labels get mixed up anew among the 32 pictures. The network can&rsquo;t learn anything about the pictures. What does the loss do?</>}
          options={["It stays at 2.30", "It falls a little below 2.30 and stays there", "It rises"]}
          nudge="Locked in. One of the seven runs in the lab is this one."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Seven runs, all on a single batch. One is healthy, six have a fault. Look at the curve and choose. Pay attention to the start, the end, and how calm the line is.</>}
          insight={<>Only the healthy one gets close to 0. Two of the sick ones end at about 2.1, a little below guessing. There, the network has only found out which digits are frequent in this batch. If your loss sits just below the starting value, it has learned the frequencies and nothing else.</>}
        >
          <MysteryRunLab />
        </LabFrame>

        <Facts
          head={["Fault", "Loss after 200 steps", "You recognise it by"]}
          nums={[1]}
          rows={[
            ["none", B.healthy.end.toFixed(4), "it falls by thousands of times"],
            ["steps 100 times too small", B["steps 100 times too small"].end.toFixed(2), "straight, calm, almost level"],
            ["steps 100 times too large", B["steps 100 times too large"].end.toFixed(2), "a leap upwards in the first steps, then flat"],
            ["labels mixed anew", B["labels mixed anew each time"].end.toFixed(2), "hangs just above 2 and trembles"],
            ["all weights start at 0", B["all weights start at 0"].end.toFixed(2), "starts at exactly 2.303, glides down slowly"],
            ["gradient cut off", B["gradient cut off"].end.toFixed(2), "falls slowly, stays high"],
            ["ReLU after the last layer", B["ReLU after the last layer"].end.toFixed(2), "gets stuck, each start at another height"],
          ]}
        />

        <h2>What the test doesn&rsquo;t show</h2>
        <p>
          If it passes, your model, your loss and your optimiser are connected correctly. It says nothing about whether the network is good for <em>new</em> pictures. It says nothing about the data either: 32 wrong labels can be learned by heart just as well as 32 right ones. And dropout, bending and batch norm were switched off, so test them afterwards, one by one.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Your network learns one batch perfectly. On all the data, the training loss hardly falls. Where do you look?</>,
            options: ["The loss function", "The data: do pictures and labels belong together, and are they shuffled?", "The optimiser got the wrong weights"],
            answer: 1,
            explain: <>The machine works, that&rsquo;s proven. A single batch hides slipped labels, because it can be learned by heart whatever the labels say. On all the data, there&rsquo;s nothing consistent left to learn.</>,
          }]}
        />

        <Backlinks items={[{ label: "When it won't learn", href: `${R}/when-it-wont-learn` }, { label: "Breaking symmetry", href: "/learn/initialisation-and-normalisation/breaking-symmetry" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/the-loop", label: "The loop, line by line" }} next={{ href: "/learn/deep-learning-in-practice/the-same-twice", label: "The same result twice" }} />
    </article>
  );
}
