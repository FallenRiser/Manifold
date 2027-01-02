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
import { CarryOnLab } from "@/components/labs/CarryOnLab";

export const metadata = {
  title: "Saving and carrying on — Manifold",
  description:
    "What belongs in a checkpoint: weights, the optimiser's memory, the schedule, the dice. Measured what each omission costs with SGD and AdamW, how to save the best model instead of the last one, and why you shouldn't open other people's files carelessly.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.resume as unknown as Record<string, Record<string, { right: number }>>;
const KINDS = ["no stop", "everything saved", "optimiser forgotten", "schedule forgotten", "only the weights"];
const codeSave = `import torch
from torch import nn
from sklearn.datasets import load_digits

data = load_digits()
order = torch.randperm(1797, generator=torch.Generator().manual_seed(0))
x = torch.tensor(data.images / 16, dtype=torch.float32)[order]
y = torch.tensor(data.target)[order]
train_x, train_y, new_x, new_y = x[:1200], y[:1200], x[1200:], y[1200:]

import io

def fresh():
    model = nn.Sequential(nn.Flatten(), nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 10))
    optimiser = torch.optim.AdamW(model.parameters(), lr=0.01)
    return model, optimiser, torch.optim.lr_scheduler.CosineAnnealingLR(optimiser, 400)

def go_on(model, optimiser, schedule, first, last):
    for step in range(first, last):
        some = torch.randint(0, 1200, (32,))
        optimiser.zero_grad()
        nn.functional.cross_entropy(model(train_x[some]), train_y[some]).backward()
        optimiser.step(); schedule.step()

torch.manual_seed(0)
model, optimiser, schedule = fresh()
go_on(model, optimiser, schedule, 0, 200)

file = io.BytesIO()                                   # stands for a file on the disk
torch.save({"step": 200, "model": model.state_dict(), "optimiser": optimiser.state_dict(),
            "schedule": schedule.state_dict(), "dice": torch.get_rng_state()}, file)
print(f"the file has {file.tell() / 1000:.0f} kB for {sum(p.numel() for p in model.parameters()):,} weights")
go_on(model, optimiser, schedule, 200, 400)           # never stopped

file.seek(0)                                          # ... and after the restart
saved = torch.load(file, weights_only=True)
model2, optimiser2, schedule2 = fresh()
model2.load_state_dict(saved["model"]); optimiser2.load_state_dict(saved["optimiser"])
schedule2.load_state_dict(saved["schedule"]); torch.set_rng_state(saved["dice"])
go_on(model2, optimiser2, schedule2, saved["step"], 400)

print("the same weights at the end:", all(torch.equal(p, q) for p, q in zip(model.parameters(), model2.parameters())))`;
const outSave = `the file has 40 kB for 2,410 weights
the same weights at the end: True`;

export default function SavingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>Saving and carrying on</>}
        intro={<>After 300 steps, the computer restarts. You load the saved weights and carry on. At the end, four points are missing. Why?</>}
      />

      <div className="lesson">
        <h2>Two reasons to save</h2>
        <p>
          You save a model to <strong>use</strong> it later. For that, the weights are enough, and the code that builds the network. And you save it to <strong>carry on</strong> training after a break. That needs more, because the network isn&rsquo;t the only thing that has a memory.
        </p>
        <Facts
          head={["What", "Remembers", "Without it"]}
          rows={[
            ["the weights", "everything that was learned", "you start from nothing"],
            ["the optimiser", "momentum and the size of the slopes, for every weight", "a jolt after the restart"],
            ["the schedule", "how far the cooling has got", "the step size jumps back to the top"],
            ["the dice", "which batches come next", "you can’t reproduce the run"],
            ["the step", "where you were", "you train too long or too short"],
          ]}
        />

        <PredictPrompt
          accent={CORAL}
          prompt={<>You stop after half of the training and carry on. Which is worse: having lost the optimiser&rsquo;s memory, or the position of the schedule?</>}
          options={["The optimiser’s memory, there are thousands of numbers in it", "The schedule, although it’s only one number", "Both cost about the same"]}
          nudge="Locked in. Compare the two in the lab, first with SGD."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Take SGD and go through the four cases. What happens to the curve just after the dashed line, and what&rsquo;s left of it at the end? Then do the same with AdamW.</>}
          insight={<>With SGD, losing the memory costs {((F.SGD["no stop"].right - F.SGD["optimiser forgotten"].right) * 100).toFixed(1)} points, losing the schedule {((F.SGD["no stop"].right - F.SGD["schedule forgotten"].right) * 100).toFixed(1)}. The memory is rebuilt within a few steps. The schedule doesn&rsquo;t come back, and the training ends in the middle of the hot phase. AdamW forgives nearly everything at the end, but after a restart with only the weights, its loss doubles for a while.</>}
        >
          <CarryOnLab />
        </LabFrame>

        <Facts
          head={["New digits right, ten starts", "SGD with momentum", "AdamW"]}
          nums={[1, 2]}
          rows={KINDS.map((k) => [k === "no stop" ? "never stopped" : k, share(F.SGD[k].right, 1), share(F.Adam[k].right, 1)])}
        />
        <p>
          This is a small network with a short training. In large ones, the jolt after a lost Adam memory can be much harder, because its first steps without a memory are all of full size. So save everything. It takes one line more.
        </p>

        <h2>In code</h2>
        <CodeBlock fromScratch={codeSave} />
        <CodeOutput>{outSave}</CodeOutput>
        <p>
          The very same weights, down to the last bit, as if nothing had happened. And the file is about four times as large as the weights alone, which would take 10 kB. AdamW keeps two more numbers for each weight, and the rest is packaging. For a model that you only want to <em>use</em>, leave them out.
        </p>

        <h2>Save the best, not only the last</h2>
        <p>
          Test after each round, and save whenever the result on the <em>validation</em> data is better than ever before. At the end, load the best one. That&rsquo;s <Link href="/learn/nn-regularisation/early-stopping" style={link}>early stopping</Link> without having to stop. But then the validation result is a little too good, because you&rsquo;ve picked the best of many. Report the one on the test data.
        </p>
        <Callout color={CORAL} title="A saved model can contain a program">
          <p style={{ marginBottom: 0 }}>
            The old file format of PyTorch can hide any Python code, and it runs as soon as you load the file. Use <code>weights_only=True</code> (the default in newer versions), or files that end in <code>.safetensors</code>, which can hold nothing but numbers. Treat a model file from a stranger like a program from a stranger.
          </p>
        </Callout>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>You save <code>torch.save(model)</code>, the whole object, instead of its <code>state_dict()</code>. What&rsquo;s the drawback?</>,
            options: ["The file gets much larger", "It breaks as soon as you rename or move the class in your code", "The weights are rounded"],
            answer: 1,
            explain: <>The file then only says &ldquo;this is a Net from the module train.py&rdquo;. If that no longer exists, you can&rsquo;t open it. A state_dict is a plain list of names and numbers, and it outlives your code.</>,
          }]}
        />

        <Backlinks items={[{ label: "Warm-up and cooling", href: "/learn/optimisation/warm-up-and-cooling" }, { label: "Somebody else's model", href: `${R}/somebody-elses-model` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/choosing-the-optimiser", label: "Choosing the optimiser" }} next={{ href: "/learn/deep-learning-in-practice/when-it-wont-learn", label: "When it won't learn" }} />
    </article>
  );
}
