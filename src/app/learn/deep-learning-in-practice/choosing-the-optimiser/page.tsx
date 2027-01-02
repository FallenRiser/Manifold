import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Choosing the optimiser — Manifold",
  description:
    "The optimiser in PyTorch, from SGD to AdamW: sensible first settings, groups with their own step sizes, no weight decay for norms and biases, warm-up and cooling with one formula, and clipping in the right place.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeOpt = `import torch
from torch import nn
from sklearn.datasets import load_digits

data = load_digits()
order = torch.randperm(1797, generator=torch.Generator().manual_seed(0))
x = torch.tensor(data.images / 16, dtype=torch.float32)[order]
y = torch.tensor(data.target)[order]
train_x, train_y, new_x, new_y = x[:1200], y[:1200], x[1200:], y[1200:]

from math import cos, pi

torch.manual_seed(0)
model = nn.Sequential(nn.Flatten(), nn.Linear(64, 64), nn.LayerNorm(64), nn.ReLU(), nn.Linear(64, 10))

tables = [p for p in model.parameters() if p.dim() >= 2]
others = [p for p in model.parameters() if p.dim() < 2]         # biases and norms: no pull towards 0
optimiser = torch.optim.AdamW([{"params": tables, "weight_decay": 0.05}, {"params": others, "weight_decay": 0.0}], lr=0.01)

steps, warm = 400, 40
def height(step):                                               # a factor between 0 and 1
    if step < warm:
        return (step + 1) / warm
    return 0.5 * (1 + cos(pi * (step - warm) / (steps - warm)))
schedule = torch.optim.lr_scheduler.LambdaLR(optimiser, height)

for step in range(steps):
    some = torch.randint(0, 1200, (32,))
    optimiser.zero_grad()
    loss = nn.functional.cross_entropy(model(train_x[some]), train_y[some])
    loss.backward()
    length = nn.utils.clip_grad_norm_(model.parameters(), 1.0)  # between backward and step
    if step in (0, 39, 220, 399):
        print(f"step {step:3}: step size {schedule.get_last_lr()[0]:.5f}, length of the slope {length:.2f}")
    optimiser.step()
    schedule.step()                                             # after optimiser.step()

print(f"right on new digits: {(model(new_x).argmax(1) == new_y).float().mean():.1%}")`;
const outOpt = `step   0: step size 0.00025, length of the slope 1.80
step  39: step size 0.01000, length of the slope 1.18
step 220: step size 0.00500, length of the slope 0.18
step 399: step size 0.00000, length of the slope 0.17
right on new digits: 97.0%`;

export default function ChoosingTheOptimiserPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>Choosing the optimiser</>}
        intro={<>You know forty pages about optimisers. In practice, it comes down to four lines, and to one mistake that nearly everybody makes with the schedule.</>}
      />

      <div className="lesson">
        <h2>Four lines</h2>
        <p>
          The track on <Link href="/learn/optimisation" style={link}>optimisers</Link> showed what each of them repairs. When you start a new project, you don&rsquo;t want to go through all of that. You want something that works, and then to change one thing at a time. That&rsquo;s this:
        </p>
        <CodeBlock fromScratch={codeOpt} />
        <CodeOutput>{outOpt}</CodeOutput>

        <h2>What stands where, and why</h2>
        <Facts
          head={["Line", "Reason", "More"]}
          rows={[
            ["AdamW", "works over a wide range of step sizes", <Link key="a" href="/learn/optimisation/adamw" style={link}>AdamW</Link>],
            ["two groups", "norms and biases should not be pulled towards 0. A norm that shrinks makes everything after it shrink", <Link key="b" href="/learn/nn-regularisation/weight-decay-vs-l2" style={link}>weight decay</Link>],
            ["warm-up", "Adam’s memory is still empty, so its first steps are the least reliable", <Link key="c" href="/learn/optimisation/first-steps" style={link}>first steps</Link>],
            ["cooling as a half cosine", "large steps to get there, small ones to settle", <Link key="d" href="/learn/optimisation/warm-up-and-cooling" style={link}>warm-up and cooling</Link>],
            ["clipping", "one wild batch shouldn’t ruin everything", <Link key="e" href="/learn/optimisation/clipping" style={link}>clipping</Link>],
          ]}
        />

        <PredictPrompt
          accent={CORAL}
          prompt={<>A colleague copies this code, but calls <code>schedule.step()</code> once in each <em>round</em> instead of in each step. There are 10 rounds. What&rsquo;s the step size at the end?</>}
          options={["0, as planned", "Still in the warm-up, a quarter of the full height", "Too large, 40 times"]}
          nudge="Locked in. Work out height(10)."
        />
        <p>
          After ten calls, the schedule stands at step 10 of 40 warm-up steps. So the whole training ran with a quarter of the step size at most, and never cooled down. Nothing crashes, it&rsquo;s only slower and worse. <strong>Print the step size</strong> at the beginning, in the middle and at the end, as in the cell above. It&rsquo;s the only way to see it.
        </p>

        <h2>First settings to start from</h2>
        <Facts
          head={["You train", "Optimiser", "Step size", "Weight decay"]}
          rows={[
            ["a small network on tables", "Adam", "0.001 to 0.01", "0"],
            ["a convolutional network from nothing", "SGD with momentum 0.9, or AdamW", "0.1, or 0.001", "0.0005, or 0.05"],
            ["a transformer from nothing", "AdamW with warm-up and clipping", "0.0003", "0.1"],
            ["a borrowed network, further", "AdamW", "0.00002 to 0.0001", "0.01"],
          ]}
        />
        <p>These are starting points, not truths. Then try three step sizes, each three times as large as the one before. The step size is worth more of your time than all the other settings together.</p>

        <DecisionPoint
          accent={CORAL}
          question={<>You have a day for tuning, and each run takes an hour. What do you try?</>}
          options={[
            { label: "Eight optimisers with their default settings", verdict: "miss", response: "The defaults suit one of them by chance. You’d be comparing step sizes, not optimisers." },
            { label: "AdamW with six step sizes from 0.00003 to 0.01, then the best one twice more", verdict: "best", response: "The most important setting gets most of the time, and you learn how much the result varies from run to run." },
            { label: "Every combination of 2 step sizes, 2 batch sizes and 2 values for weight decay", verdict: "close", response: "Neat, but with only two step sizes you’ll probably miss the good region. And you have no idea of the noise." },
          ]}
        />

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Where does clipping go?</>,
            options: ["Before backward", "Between backward and step", "After step"],
            answer: 1,
            explain: <>Before <code>backward</code>, there are no slopes yet. After <code>step</code>, they&rsquo;ve already done their damage.</>,
          }]}
        />

        <Backlinks items={[{ label: "Which one, when?", href: "/learn/optimisation/which-one-when" }, { label: "Tuning with ten tries", href: "/learn/optimisation/tuning" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/which-run", label: "Which run was that?" }} next={{ href: "/learn/deep-learning-in-practice/saving", label: "Saving and carrying on" }} />
    </article>
  );
}
