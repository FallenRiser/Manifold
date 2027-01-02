import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Cd from "@/data/more/cards.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { ManyCardsLab } from "@/components/labs/ManyCardsLab";

export const metadata = {
  title: "Several cards at once — Manifold",
  description:
    "Data-parallel training: every card gets its own rows, the slopes are averaged, all copies stay the same. Why the average is exactly right, when it isn't (uneven shares, batch norm), what it costs to send the slopes round, and what to do when the model itself is too large.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const D = Cd as unknown as Record<string, { difference: number }> & { uneven: { averaged: number } };
const torchDdp = `import os, torch
import torch.distributed as dist
from torch.nn.parallel import DistributedDataParallel
from torch.utils.data import DataLoader, DistributedSampler

# started four times by:  torchrun --nproc_per_node=4 train.py
dist.init_process_group("nccl")                       # the four programs find each other
card = int(os.environ["LOCAL_RANK"])                  # which of the four am I?

model = DistributedDataParallel(model.to(card), device_ids=[card])
share = DistributedSampler(data)                      # my quarter of the rows, no overlap
loader = DataLoader(data, batch_size=64, sampler=share)

for epoch in range(10):
    share.set_epoch(epoch)                            # otherwise the same order every time
    for x, y in loader:
        loss = loss_of(model(x.to(card)), y.to(card))
        optimiser.zero_grad()
        loss.backward()                               # here the slopes are averaged
        optimiser.step()                              # the same step on all four`;
const codeCards = `import numpy as np

rng = np.random.default_rng(0)
x, y = rng.normal(size=(64, 3)), rng.normal(size=64)
w = np.array([0.5, -0.2, 0.1])

def slope(rows):
    miss = x[rows] @ w - y[rows]
    return 2 * x[rows].T @ miss / len(rows)          # the average over these rows

everything = np.arange(64)
print("one card, 64 rows     ", slope(everything).round(4))

four = [slope(rows) for rows in np.split(everything, 4)]
for i, s in enumerate(four):
    print(f"   card {i + 1}, 16 rows    ", s.round(4))
print("average of the four   ", np.mean(four, axis=0).round(4))

a, b = slope(everything[:40]), slope(everything[40:])
print("40 and 24, averaged   ", ((a + b) / 2).round(4))
print("40 and 24, weighed    ", ((40 * a + 24 * b) / 64).round(4))`;
const outCards = `one card, 64 rows      [1.1662 0.2558 0.9419]
   card 1, 16 rows     [0.7903 0.2046 0.1959]
   card 2, 16 rows     [2.1498 0.2353 1.2919]
   card 3, 16 rows     [0.8904 0.6391 0.6649]
   card 4, 16 rows     [ 0.8341 -0.056   1.6149]
average of the four    [1.1662 0.2558 0.9419]
40 and 24, averaged    [1.0363 0.2861 1.0407]
40 and 24, weighed     [1.1662 0.2558 0.9419]`;

export default function SeveralCardsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>Several cards at once</>}
        intro={<>Four cards, each with a copy of the network, each with a quarter of the batch. At the end of every step, all four copies are exactly alike. Why does that work?</>}
      />

      <div className="lesson">
        <h2>Share the rows, not the network</h2>
        <p>
          The simplest way to use several cards: each gets a full copy of the network and its own part of the batch. Everybody computes the slopes of their own rows. Then the slopes are averaged over all cards, and everybody takes the same step.
        </p>
        <p>
          All copies start with the same weights and always take the same step. So they stay alike for ever, without anybody ever sending the weights round. This is called <strong>data parallel</strong>.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Is the average of four slopes from 16 rows each really the slope of all 64?</>}
          options={["Yes, exactly", "Nearly, with a small error", "Only if the rows are similar"]}
          nudge="Locked in. The lab has eight rows, so you can check it by hand."
        />
        <LabFrame
          accent={CORAL}
          tryThis={<>Go from one card to two, then to four, and watch the average of the cards. Then give the first card some extra rows.</>}
          insight={<>The cards disagree wildly with each other, and still their average is right to the last digit. As soon as the shares are uneven, it&rsquo;s wrong, because a card with one row then has as much say as a card with five.</>}
        >
          <ManyCardsLab />
        </LabFrame>

        <h2>Why it&rsquo;s exact</h2>
        <p>
          The loss of a batch is an average over its rows, and the slope of a sum is the sum of the slopes. So for 64 rows on four cards:
        </p>
        <MathBlock>{r`\frac{1}{64}\sum_{i=1}^{64} g_i = \frac14\left(\frac{1}{16}\sum_{\text{card 1}} g_i + \frac{1}{16}\sum_{\text{card 2}} g_i + \frac{1}{16}\sum_{\text{card 3}} g_i + \frac{1}{16}\sum_{\text{card 4}} g_i\right)`}</MathBlock>
        <p>
          Adding in groups of 16 first changes nothing. The code does the same with real numbers:
        </p>
        <CodeBlock setup={""} fromScratch={codeCards} />
        <CodeOutput>{outCards}</CodeOutput>

        <h2>Where it isn&rsquo;t the same</h2>
        <ul>
          <li>
            <strong>Uneven shares.</strong> At the end of the data, one card may get fewer rows. With 40 and 24 rows, the plain average was off by {share(D.uneven.averaged)} in my test. That&rsquo;s why the loader fills up or drops the last batch.
          </li>
          <li>
            <strong>Batch norm.</strong> It uses the average over the batch, and each card now sees a batch of its own. In my test, the averaged slope was {share(D["with batch norm"].difference)} away from that of one card. With layer norm, the difference was zero up to rounding. For the first case, there&rsquo;s a version that exchanges its averages between the cards.
          </li>
          <li>
            <strong>Four times the batch.</strong> If you leave 64 rows on <em>each</em> card, you&rsquo;re training with 256. Then <Link href="/learn/optimisation/batch-and-step" style={link}>the step size must grow as well</Link>, with a warm-up at the start.
          </li>
        </ul>

        <h2>In PyTorch</h2>
        <p>
          The program is started four times, once for each card. The four copies find each other, and one wrapper around the model does the rest:
        </p>
        <CodeBlock fromScratch={torchDdp} />
        <p>
          I tried it with two programs on an ordinary processor instead of four cards. After every epoch, the two reported different losses, since each had seen other rows. But a weight I compared was the same in both, to the last digit.
        </p>
        <p>
          Two classic mistakes: only one of the copies should save files and print. And without <code>set_epoch</code>, every epoch has the same order.
        </p>

        <h2>Is it four times as fast?</h2>
        <p>
          Not quite. After each step, the slopes have to travel. A network with 25 million weights has 100 megabytes of them. Between cards in the same box, that&rsquo;s a few thousandths of a second. Between two computers on an ordinary fast network (10 gigabits per second), it&rsquo;s about 0.08 seconds one way, perhaps longer than the step itself. So it pays when computing takes much longer than sending: large batches, heavy networks.
        </p>

        <h2>And if the network itself is too large?</h2>
        <Facts
          head={["Way", "Each card has", "Used when"]}
          rows={[
            ["data parallel", "the whole network, some rows", "the network fits on one card. Always try this first"],
            ["one after the other (pipeline)", "some of the layers", "many layers. While card 2 works on batch 1, card 1 starts batch 2"],
            ["side by side (tensor parallel)", "a slice of every layer", "very wide layers, cards with very fast links"],
            ["shared out (sharded, FSDP or ZeRO)", "some rows, and only a part of the weights", "large models. Parts are fetched when they’re needed"],
          ]}
        />
        <p>
          The largest language models use all of them at the same time, on thousands of cards.
        </p>
        <Callout color={CORAL} title={<>One card first</>}>
          Get everything right on one card, with a small sample. Mistakes with four cards look the same as with one, only four times as confusing. And ask yourself whether <Link href={`${R}/half-the-digits`} style={link}>half the digits</Link> or <Link href={`${R}/what-is-it-waiting-for`} style={link}>a better loader</Link> would already do.
        </Callout>

        <Quiz
          accent={CORAL}
          questions={[
            { q: "Two cards have the average slopes 6 (from 30 rows) and 2 (from 10 rows). What’s the slope of all 40?", options: ["4", "5", "8"], answer: 1, explain: "Weigh by rows: (30 · 6 + 10 · 2) / 40 = 200 / 40 = 5. The plain average, 4, gives the small card too much say." },
            { q: "Why don’t the copies drift apart during training?", options: ["The weights are compared after each step", "They start alike and always take the same step", "They do, but only a little"], answer: 1, explain: "Same start, same averaged slope, same optimiser. What’s sent round is the slopes, not the weights." },
            { q: "You go from one card with batch 64 to eight cards with 64 each. What have you changed about the learning?", options: ["Nothing", "The batch is now 512, so the step size needs another look", "The network is eight times larger"], answer: 1, explain: "The average runs over 512 rows. It’s less noisy, and there are eight times fewer steps per epoch. Usually, you take a larger step with a warm-up." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "Batch size and step size move together", href: "/learn/optimisation/batch-and-step" }, { label: "When it doesn't fit", href: `${R}/when-it-doesnt-fit` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/when-it-doesnt-fit", label: "When it doesn't fit" }} next={{ href: "/learn/deep-learning-in-practice/by-hand", label: "Shapes and memory by hand" }} />
    </article>
  );
}
