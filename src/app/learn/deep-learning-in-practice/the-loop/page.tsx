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
import { LoopSlipLab } from "@/components/labs/LoopSlipLab";

export const metadata = {
  title: "The loop, line by line — Manifold",
  description:
    "The PyTorch training loop with a reason for every line, and seven common slips measured on the same network: from half a point lost to nothing learned at all. Including the one where the loss looks terrible and the network is fine.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const L = facts.loop as unknown as Record<string, { right: number; curve: number[] }>;
const codeLoop = `import torch
from torch import nn
from sklearn.datasets import load_digits

data = load_digits()
order = torch.randperm(1797, generator=torch.Generator().manual_seed(0))
x = torch.tensor(data.images / 16, dtype=torch.float32)[order]        # 1,797 pictures of 8 by 8
y = torch.tensor(data.target)[order]
train_x, train_y, new_x, new_y = x[:1200], y[:1200], x[1200:], y[1200:]

from torch.utils.data import DataLoader, TensorDataset

torch.manual_seed(0)
loader = DataLoader(TensorDataset(train_x, train_y), batch_size=32, shuffle=True, drop_last=True)
model = nn.Sequential(nn.Flatten(), nn.Linear(64, 64), nn.BatchNorm1d(64), nn.ReLU(), nn.Dropout(0.5), nn.Linear(64, 10))
optimiser = torch.optim.AdamW(model.parameters(), lr=0.003)

def share_right(x, y):
    model.eval()                                      # layers behave as in use
    with torch.no_grad():                             # no tape
        return (model(x).argmax(dim=1) == y).float().mean().item()

for round_ in range(1, 11):
    model.train()                                     # dropout and batch norm: training
    total = 0
    for x, y in loader:
        optimiser.zero_grad()                         # 1. empty the drawer
        scores = model(x)                             # 2. forwards
        loss = nn.functional.cross_entropy(scores, y) # 3. how wrong?
        loss.backward()                               # 4. backwards
        optimiser.step()                              # 5. a step
        total += loss.item()
    if round_ in (1, 2, 5, 10):
        print(f"round {round_:2}: loss {total / len(loader):.3f}   training {share_right(train_x, train_y):.1%}   new {share_right(new_x, new_y):.1%}")`;
const outLoop = `round  1: loss 1.489   training 93.2%   new 91.5%
round  2: loss 0.653   training 96.2%   new 93.5%
round  5: loss 0.279   training 98.5%   new 96.1%
round 10: loss 0.194   training 99.4%   new 96.1%`;

export default function TheLoopPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Core idea"]}
        title={<>The loop, line by line</>}
        intro={<>Nine lines, always the same. Leave one out or swap two, and you get seven different kinds of trouble. Not one of them comes with an error message.</>}
      />

      <div className="lesson">
        <h2>The nine lines</h2>
        <p>Nearly every network in the world is trained by this loop, from our digits to the largest language models. Read it slowly once, and say for each line what would happen without it:</p>
        <CodeBlock fromScratch={codeLoop} />
        <CodeOutput>{outLoop}</CodeOutput>
        <p>
          Three numbers for each round. The loss tells you whether it&rsquo;s still learning. The gap between training and new digits tells you whether it&rsquo;s learning <Link href="/learn/nn-regularisation/the-gap-revisited" style={link}>by heart</Link>. Without the third one, you know nothing.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Which slip costs the most?</>}
          options={["Forgetting zero_grad", "zero_grad between backward and step", "Applying softmax twice"]}
          nudge="Locked in. All three are in the lab, with four others."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Before you click on a slip, guess what it costs. Then sort the seven: which ones destroy everything, and which would you never notice? Pay special attention to &ldquo;softmax twice&rdquo;. What does the loss say, and what does the result say?</>}
          insight={<>Three slips reduce the network to guessing, and those are the harmless ones, because you see them. The nasty ones cost {((L.right.right - L["never emptied"].right) * 100).toFixed(1)} points (no zero_grad) and {((L.right.right - L["not switched to test"].right) * 100).toFixed(1)} points (no eval), and everything looks normal. With softmax twice, the loss hangs at 1.5 and looks awful, but the network reads {share(L["softmax twice"].right, 1)} of the digits.</>}
        >
          <LoopSlipLab />
        </LabFrame>

        <h2>Why softmax twice stops at 1.46</h2>
        <p>
          <code>cross_entropy</code> expects raw scores and does the softmax itself. If you hand it chances, they&rsquo;re treated as scores. The best chances are one 1 and nine 0s. After the second softmax, the right digit gets only <code>e / (e + 9) = 0.232</code>, and minus the logarithm of that is 1.46. So the loss can never go lower, however good the network is. Our digits were learned anyway. With 1,000 classes, the slopes would become so weak that hardly anything would be learned.
        </p>

        <h2>The order, as a sentence</h2>
        <p>
          Empty, forwards, compare, backwards, step. If you can say it in your sleep, you&rsquo;ll see at a glance when a line stands in the wrong place. Between &ldquo;backwards&rdquo; and &ldquo;step&rdquo; there&rsquo;s room for exactly one thing: <Link href="/learn/optimisation/clipping" style={link}>clipping</Link> slopes that are too long.
        </p>
        <Facts
          head={["What belongs where", "Inside the loop over batches", "After each round", "Once"]}
          rows={[["", "empty, forwards, loss, backwards, clip, step, step size", "test on new data, save if it’s the best so far", "seed, model, optimiser, loader"]]}
        />

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Your loss is exactly 2.30 from the first to the last step, with ten classes. Which line do you look at first?</>,
            options: ["The loss function", "The order of zero_grad, backward and step", "The size of the batch"],
            answer: 1,
            explain: <>2.30 is the loss of pure guessing. If it doesn&rsquo;t move <em>at all</em>, no step is ever taken. That happens if the slopes are emptied before the step, or if the optimiser got the weights of another model.</>,
          }]}
        />

        <Backlinks items={[{ label: "Learn one batch first", href: `${R}/one-batch-first` }, { label: "Four parts of an optimiser", href: "/learn/optimisation/four-parts" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/feeding-the-data", label: "Feeding the data" }} next={{ href: "/learn/deep-learning-in-practice/one-batch-first", label: "Learn one batch first" }} />
    </article>
  );
}
