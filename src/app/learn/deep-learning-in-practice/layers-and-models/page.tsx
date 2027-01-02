import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { KnownToModuleLab } from "@/components/labs/KnownToModuleLab";

export const metadata = {
  title: "Layers and models — Manifold",
  description:
    "How nn.Module keeps track of weights: layers, parameters and buffers, the trap with the plain Python list, counting what a network has, train and eval mode, and a small residual network written the way everybody writes it.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeModel = `import torch
from torch import nn

class Block(nn.Module):
    def __init__(self, size):
        super().__init__()
        self.norm = nn.LayerNorm(size)
        self.up, self.down = nn.Linear(size, 2 * size), nn.Linear(2 * size, size)

    def forward(self, x):
        return x + self.down(torch.relu(self.up(self.norm(x))))      # with a skip

class Digits(nn.Module):
    def __init__(self, size=32, blocks=3):
        super().__init__()
        self.enter = nn.Linear(64, size)
        self.blocks = nn.ModuleList([Block(size) for _ in range(blocks)])
        self.leave = nn.Linear(size, 10)

    def forward(self, x):
        x = self.enter(x.flatten(1))
        for block in self.blocks:
            x = block(x)
        return self.leave(x)

model = Digits()
print("shape of the answer:", tuple(model(torch.rand(5, 8, 8)).shape))
for name, part in model.named_children():
    print(f"{name:7} {sum(p.numel() for p in part.parameters()):6,} weights")
print(f"total   {sum(p.numel() for p in model.parameters()):6,}")`;
const outModel = `shape of the answer: (5, 10)
enter    2,080 weights
blocks  12,768 weights
leave      330 weights
total   15,178`;

export default function LayersAndModelsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Core idea"]}
        title={<>Layers and models</>}
        intro={<>The layer is there, you wrote it yourself, and data flows through it. But it will never learn anything, because nobody told the optimiser that it exists.</>}
      />

      <div className="lesson">
        <h2>A module knows its own</h2>
        <p>
          In PyTorch, a network is a class that inherits from <code>nn.Module</code>. You write two things. In <code>__init__</code>, you say which parts it <em>has</em>. In <code>forward</code>, you say how data <em>flows</em> through them. Modules may contain other modules, as deep as you like:
        </p>
        <CodeBlock fromScratch={codeModel} />
        <CodeOutput>{outModel}</CodeOutput>
        <p>
          Check one of these numbers by hand, it&rsquo;s a good habit. The entrance has <code>64 · 32 + 32 = 2,080</code>. A block has two tables, <code>32 · 64 + 64</code> and <code>64 · 32 + 32</code>, and a norm with 64 numbers. That&rsquo;s 4,256, and there are three of them.
        </p>
        <p>
          How does <code>model.parameters()</code> find all these weights? When you write <code>self.enter = nn.Linear(...)</code>, the module notices that you&rsquo;ve given it a layer, and puts it on a list. It notices only certain things, though.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>You write <code>self.layers = [nn.Linear(4, 3), nn.Linear(3, 3)]</code> and use both in forward. What happens?</>}
          options={["It works like any other layer", "An error as soon as data flows through", "Data flows through, but these layers never learn"]}
          nudge="Locked in. The list is switched on in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Compare the three tiles as it stands. Then switch the parts on and off one by one. Which of them does the optimiser get? Which are in the saved file? Is there one that&rsquo;s saved but doesn&rsquo;t learn?</>}
          insight={<>The plain list is invisible: 15 numbers that neither learn nor get saved. And there&rsquo;s no message, neither in training nor when you save. A <em>buffer</em> is the reverse case: it&rsquo;s saved and moves along, but it doesn&rsquo;t learn. Batch norm keeps its running means in one.</>}
        >
          <KnownToModuleLab />
        </LabFrame>

        <h2>Two states: training and testing</h2>
        <p>
          Two kinds of layers behave differently in training and in use. <Link href="/learn/nn-regularisation/dropout-at-test" style={link}>Dropout</Link> switches units off only in training. <Link href="/learn/initialisation-and-normalisation/batchnorm-at-test" style={link}>Batch norm</Link> uses the mean of the batch in training and a saved mean in use. The module can&rsquo;t guess which of the two you&rsquo;re doing. You tell it:
        </p>
        <Facts
          head={["", "model.train()", "model.eval()", "torch.no_grad()"]}
          rows={[["dropout", "switches units off", "lets everything through", "no influence"], ["batch norm", "mean of this batch", "saved mean", "no influence"], ["writes the tape", "yes", "yes!", "no"]]}
        />
        <p>
          The last column is there because the two get mixed up so often. <code>eval()</code> changes how layers behave. <code>no_grad()</code> saves the tape. For testing, you want both.
        </p>

        <h2>Checks that take a minute</h2>
        <ul>
          <li>Print the number of weights and compare it with what you&rsquo;ve worked out on paper. A missing layer shows up at once.</li>
          <li>Send a batch of random numbers through. Is the shape of the answer right?</li>
          <li>Take ten steps and check that <em>every</em> weight has moved.</li>
        </ul>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>You write a layer that needs a table of fixed waves for the places of words. It shouldn&rsquo;t learn, but it must be saved and move to the graphics card. What do you use?</>,
            options: ["nn.Parameter", "register_buffer", "A plain tensor"],
            answer: 1,
            explain: <>That&rsquo;s exactly what buffers are for. A parameter would learn. A plain tensor would stay on the processor when the model moves, and you&rsquo;d get an error about two different places.</>,
          }]}
        />

        <Backlinks items={[{ label: "Skips and norms", href: "/learn/attention-and-transformers/skips-and-norms" }, { label: "Shapes in a network", href: "/learn/perceptron-to-mlp/shapes" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/gradients", label: "Gradients for free" }} next={{ href: "/learn/deep-learning-in-practice/feeding-the-data", label: "Feeding the data" }} />
    </article>
  );
}
