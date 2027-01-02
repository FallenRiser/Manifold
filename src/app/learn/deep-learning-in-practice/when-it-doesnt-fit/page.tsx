import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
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
import { MemoryFitLab } from "@/components/labs/MemoryFitLab";

export const metadata = {
  title: "When it doesn't fit — Manifold",
  description:
    "Where the memory goes in training: weights, gradients, the optimiser's notes and everything kept for the way back. How to work it out beforehand, and what each remedy saves: smaller batches in piles, 16-bit numbers, working layers out again.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const P = facts.pile as unknown as Record<string, Record<string, number>>;
const KEPT = (facts.kept as unknown as { vectors: Record<string, number> }).vectors["8"];
const codePile = `import torch
from torch import nn

torch.manual_seed(0)
x, y = torch.rand(64, 64), torch.randint(0, 10, (64,))
model = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 10))
slope = lambda: torch.cat([p.grad.flatten() for p in model.parameters()])

nn.functional.cross_entropy(model(x), y).backward()          # 64 at once
at_once = slope(); model.zero_grad()

for i in range(0, 64, 16):                                   # four piles of 16
    loss = nn.functional.cross_entropy(model(x[i:i + 16]), y[i:i + 16])
    (loss / 4).backward()                                    # the slopes add up in .grad
in_piles = slope()

print(f"largest difference: {(at_once - in_piles).abs().max():.0e}")
print(f"largest slope:      {at_once.abs().max():.0e}")`;
const outPile = `largest difference: 1e-08
largest slope:      1e-01`;

export default function WhenItDoesntFitPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>When it doesn&rsquo;t fit</>}
        intro={<><em>CUDA out of memory.</em> Everybody gets this message sooner or later. Most people then make the batch smaller. Sometimes that can&rsquo;t possibly help.</>}
      />

      <div className="lesson">
        <h2>Four things lie in there</h2>
        <Facts
          head={["What", "How much", "Depends on the batch?"]}
          rows={[
            ["the weights", "4 bytes each", "no"],
            ["the gradients", "4 bytes for each weight", "no"],
            ["the optimiser’s notes", "8 bytes for each weight with Adam, 4 with momentum", "no"],
            ["kept for the way back", "the numbers between the layers, for each example", "yes, that’s all of it"],
          ]}
        />
        <p>
          The first three make a simple rule: with Adam, training needs <strong>16 bytes for each weight</strong>, before the first example has even arrived. For 7 billion weights that&rsquo;s 112 gigabytes. No batch is small enough to make that fit into a card with 16.
        </p>
        <p>
          The fourth part is often the largest. On the way back, each layer needs the numbers that went in on the way forwards. I had PyTorch count them for an ordinary transformer: it keeps {KEPT.toFixed(0)} vectors for each word in each layer.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>A model with 774 million weights, texts of 1,024 words. Your card has 16 GB, and a batch of 32 doesn&rsquo;t fit. How small must it be, without any tricks?</>}
          options={["16", "4", "1"]}
          nudge="Locked in. Move the slider in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Find out how small the batch must be for the model with 774 million weights. Then go back to 32 and get it to fit with the buttons. At last, take the model with 7 billion. Which two buttons together get it onto the card?</>}
          insight={<>Without tricks, only a single text fits, and just barely. With 16-bit numbers and the layers worked out again, all 32 need 21 GB instead of 109, and in 4 piles they fit into the card. The one with 7 billion can&rsquo;t be trained on it at all: weights, gradients and notes alone take 112 GB. You can only <em>use</em> it, and only in 16 bits.</>}
        >
          <MemoryFitLab />
        </LabFrame>

        <h2>Remedy 1: in piles</h2>
        <p>
          You want the slope of 32 examples, but only 8 fit. So work out four times 8, one after the other, and let the slopes add up. PyTorch <Link href={`${R}/gradients`} style={link}>adds them anyway</Link>. Then take one step.
        </p>
        <CodeBlock fromScratch={codePile} />
        <CodeOutput>{outPile}</CodeOutput>
        <p>
          The same slope, except for the last digit. Don&rsquo;t forget to divide by 4. Otherwise the slope is four times as long, which is like a step size four times as large. And there&rsquo;s one exception: with <Link href="/learn/initialisation-and-normalisation/what-batchnorm-does" style={link}>batch norm</Link>, the slopes differ by {share(P["with batch norm"].apart)}, because each pile uses its own mean. Layer norm doesn&rsquo;t have this problem.
        </p>

        <h2>Remedy 2: forget, and work it out again</h2>
        <p>
          Keep only the numbers after every fifth layer and throw the rest away. On the way back, when you need layer 13, start again at layer 10 and work it out once more. That costs about a third more time and saves most of the fourth part. With L layers, keeping about <M>{String.raw`\sqrt L`}</M> of them is best. It&rsquo;s called <strong>checkpointing</strong>, and in PyTorch it&rsquo;s one line around the layer: <code>checkpoint(block, x, use_reentrant=False)</code>.
        </p>

        <h2>In which order?</h2>
        <Facts
          head={["Remedy", "Saves", "Costs"]}
          rows={[["16-bit numbers", "half of the fourth part", "nothing, it’s even faster"], ["in piles", "as much of the fourth part as you like", "time, only a little"], ["work it out again", "most of the fourth part", "about a third more time"], ["train only a few of the weights", "gradients and notes", "some quality"], ["several cards", "everything, shared out", "money and nerves"]]}
        />
        <p>First check that it isn&rsquo;t a mistake, though. If the memory grows from step to step, something holds on to old tapes. <code>total += loss</code> without <code>.item()</code> is the usual suspect. And testing without <code>no_grad()</code> keeps everything for a way back that never comes.</p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>You halve the batch, and the memory falls only from 14 to 13.5 GB. What does that tell you?</>,
            options: ["PyTorch hasn’t noticed it", "Nearly everything is weights, gradients and notes, so piles won’t help either", "The batch was too large before"],
            answer: 1,
            explain: <>Half a batch saved half a gigabyte, so the whole fourth part takes just 1 GB. The other 13 don&rsquo;t depend on the batch. You need a smaller model, another optimiser, or a way to train only a part of the weights.</>,
          }]}
        />

        <Backlinks items={[{ label: "How many weights has a transformer?", href: "/learn/attention-and-transformers/counting-weights" }, { label: "Shapes and memory by hand", href: `${R}/by-hand` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/half-the-digits", label: "Half the digits, twice the speed" }} next={{ href: "/learn/deep-learning-in-practice/several-cards", label: "Several cards at once" }} />
    </article>
  );
}
