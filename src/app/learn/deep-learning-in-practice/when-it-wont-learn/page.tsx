import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { SymptomLab } from "@/components/labs/SymptomLab";

export const metadata = {
  title: "When it won't learn — Manifold",
  description:
    "A path from the symptom to the fault in at most three questions: one batch by heart, the starting loss, which layers move, whether labels belong to pictures. With a small tool that prints the health of every layer, and the rule that makes searching fast.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeHealth = `import torch
from torch import nn
from sklearn.datasets import load_digits

data = load_digits()
order = torch.randperm(1797, generator=torch.Generator().manual_seed(0))
x = torch.tensor(data.images / 16, dtype=torch.float32)[order]
y = torch.tensor(data.target)[order]
train_x, train_y, new_x, new_y = x[:1200], y[:1200], x[1200:], y[1200:]

def health(model, x, y):
    "size of the output and of the slope, layer by layer"
    seen, hooks = {}, []
    for name, part in model.named_children():
        hooks.append(part.register_forward_hook(lambda m, i, out, name=name: seen.update({name: out.detach()})))
    nn.functional.cross_entropy(model(x), y).backward()
    for h in hooks:
        h.remove()
    for name, part in model.named_children():
        slope = part.weight.grad.abs().mean().item() if hasattr(part, "weight") else None
        dead = (seen[name] == 0).all(dim=0).float().mean().item()
        print(f"  {name:2} {type(part).__name__:8} pictures differ by {seen[name].std(dim=0).mean():7.4f}   silent units {dead:4.0%}" + (f"   slope {slope:.0e}" if slope is not None else ""))

def tower(bend, scale=1.0):
    torch.manual_seed(0)
    parts, size = [nn.Flatten()], 64
    for _ in range(4):
        layer = nn.Linear(size, 32); layer.weight.data *= scale
        parts, size = parts + [layer, bend()], 32
    return nn.Sequential(*parts, nn.Linear(32, 10))

print("ReLU, usual start:");      health(tower(nn.ReLU), train_x[:64], train_y[:64])
print("sigmoid:");                health(tower(nn.Sigmoid), train_x[:64], train_y[:64])`;
const outHealth = `ReLU, usual start:
  0  Flatten  pictures differ by  0.2252   silent units  19%
  1  Linear   pictures differ by  0.1549   silent units   0%   slope 2e-04
  2  ReLU     pictures differ by  0.0868   silent units   6%
  3  Linear   pictures differ by  0.0597   silent units   0%   slope 1e-04
  4  ReLU     pictures differ by  0.0331   silent units  19%
  5  Linear   pictures differ by  0.0237   silent units   0%   slope 2e-04
  6  ReLU     pictures differ by  0.0107   silent units  44%
  7  Linear   pictures differ by  0.0093   silent units   0%   slope 2e-04
  8  ReLU     pictures differ by  0.0044   silent units  47%
  9  Linear   pictures differ by  0.0038   silent units   0%   slope 1e-03
sigmoid:
  0  Flatten  pictures differ by  0.2252   silent units  19%
  1  Linear   pictures differ by  0.1549   silent units   0%   slope 4e-06
  2  Sigmoid  pictures differ by  0.0380   silent units   0%
  3  Linear   pictures differ by  0.0215   silent units   0%   slope 3e-05
  4  Sigmoid  pictures differ by  0.0053   silent units   0%
  5  Linear   pictures differ by  0.0032   silent units   0%   slope 2e-04
  6  Sigmoid  pictures differ by  0.0008   silent units   0%
  7  Linear   pictures differ by  0.0005   silent units   0%   slope 1e-03
  8  Sigmoid  pictures differ by  0.0001   silent units   0%
  9  Linear   pictures differ by  0.0001   silent units   0%   slope 2e-02`;

export default function WhenItWontLearnPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>When it won&rsquo;t learn</>}
        intro={<>The loss doesn&rsquo;t move. The beginner now changes the network, the optimiser and the step size, all at once. The expert asks one question.</>}
      />

      <div className="lesson">
        <h2>Halve the suspects</h2>
        <p>
          When a network won&rsquo;t learn, there are fifty possible reasons. If you try them one after the other, you need fifty tries. If each question rules out half of what&rsquo;s left, you need six. So don&rsquo;t ask &ldquo;is it the step size?&rdquo;. Ask something whose answer clears a whole region.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Which question rules out the most?</>}
          options={["Is the step size right?", "Can it learn one batch by heart?", "Is the network large enough?"]}
          nudge="Locked in. It’s where every path in the lab begins."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Think of a network that wouldn&rsquo;t learn, or make one up. Answer the questions and see where you end up. Then go back and take another turn. How many questions does the longest path have?</>}
          insight={<>Three at most, for nine groups of suspects. The first question separates &ldquo;the machine is broken&rdquo; from &ldquo;the machine is fine, but something&rsquo;s wrong with the data or the size&rdquo;. If you skip it, you&rsquo;ll search in the wrong half.</>}
        >
          <SymptomLab />
        </LabFrame>

        <h2>Look inside</h2>
        <p>
          &ldquo;Do all layers move?&rdquo; can be measured. This little tool hangs an ear on each layer. It listens to how differently the pictures come out of it, how many of its units are silent for every picture, and how large its slope is:
        </p>
        <CodeBlock fromScratch={codeHealth} />
        <CodeOutput>{outHealth}</CodeOutput>
        <p>
          Read the sigmoid tower from top to bottom. The pictures differ less and less from layer to layer, until they all look alike to the last one. And the slope of the first layer is thousands of times smaller than that of the last. So the first layers don&rsquo;t learn. That&rsquo;s the <Link href="/learn/optimisation/fading-gradients" style={link}>fading gradient</Link>, caught in the act. In the ReLU tower the pictures move closer together as well, but much more slowly, and the slopes are nearly the same everywhere.
        </p>

        <h2>One change at a time</h2>
        <p>
          You&rsquo;ve found three things that look wrong. If you repair all three at once and it works, you don&rsquo;t know which one it was. If it doesn&rsquo;t work, you don&rsquo;t know whether one of the three made it worse. So: one change, one run, one line in a notebook. It feels slow, and it&rsquo;s the fastest way there is.
        </p>
        <Facts
          head={["In the notebook", "Example"]}
          rows={[["what I expect", "with smaller steps, the loss stops jumping"], ["what I changed", "lr 0.01 to 0.001, nothing else"], ["what happened", "it doesn’t jump any more, but hangs at 2.1"], ["what I conclude", "the steps weren’t the only fault. Look at the labels next"]]}
        />

        <DecisionPoint
          accent={CORAL}
          question={<>The loss falls nicely for 2,000 steps and then suddenly says nan. What do you do first?</>}
          options={[
            { label: "Start again with another seed", verdict: "miss", response: "It might go well this time, and the fault stays in. It will come back at the worst moment." },
            { label: "Load the state shortly before, and look at the length of the slope and the largest score, step by step", verdict: "best", response: "You see whether something grows over many steps or whether one strange batch did it. The first calls for smaller steps, the second for clipping, or a look at that batch." },
            { label: "Add clipping", verdict: "close", response: "It often helps. But if there’s a logarithm of 0 in your loss, clipping won’t save you, because nan can’t be clipped." },
          ]}
        />

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>In the tool above, a layer shows 60% silent units. What does that mean?</>,
            options: ["60% of the outputs are 0, which is normal for ReLU", "60% of the units are 0 for every single picture, so they no longer learn", "The layer is too small"],
            answer: 1,
            explain: <>That half of the values are 0 is normal for ReLU. But a unit that&rsquo;s 0 for <em>all</em> pictures gets no slope either, so it stays silent for good. Usually, steps that were too large have done that.</>,
          }]}
        />

        <Backlinks items={[{ label: "Start from the fault", href: "/learn/optimisation/start-from-the-fault" }, { label: "Units that die", href: "/learn/activation-functions/dying-relu" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/saving", label: "Saving and carrying on" }} next={{ href: "/learn/deep-learning-in-practice/graphics-card", label: "A graphics card in the cloud" }} />
    </article>
  );
}
