import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_PIXEL_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { ThreeWaysLab } from "@/components/labs/ThreeWaysLab";

export const metadata = {
  title: "From our engine to PyTorch — Manifold",
  description:
    "The same training step written three times, by hand, with a small engine and with PyTorch. What PyTorch does for you, what it doesn't, where to run it without installing anything, and why you should still know what happens underneath.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeOurs = `rng = np.random.default_rng(0)
W, b = Tensor(np.zeros((64, 10))), Tensor(np.zeros(10))
optimiser = Adam([W, b], step_size=0.01)

for step in range(300):
    some = rng.integers(0, 1200, size=32)
    scores = Tensor(train_x[some].reshape(32, 64)) @ W + b
    mistake = loss(scores, train_y[some])
    mistake.backward()
    optimiser.step()

guess = (test_x.reshape(-1, 64) @ W.value + b.value).argmax(axis=1)
print(f"right on new digits: {(guess == test_y).mean():.0%}")`;
const outOurs = `right on new digits: 94%`;
const codeTorch = `import torch
from torch import nn
from sklearn.datasets import load_digits

data = load_digits()
order = torch.randperm(1797, generator=torch.Generator().manual_seed(0))
x = torch.tensor(data.images / 16, dtype=torch.float32)[order]        # 1,797 pictures of 8 by 8
y = torch.tensor(data.target)[order]
train_x, train_y, new_x, new_y = x[:1200], y[:1200], x[1200:], y[1200:]

torch.manual_seed(0)
model = nn.Sequential(nn.Flatten(), nn.Linear(64, 10))
optimiser = torch.optim.Adam(model.parameters(), lr=0.01)

for step in range(300):
    some = torch.randint(0, 1200, (32,))
    scores = model(train_x[some])
    mistake = nn.functional.cross_entropy(scores, train_y[some])
    optimiser.zero_grad()
    mistake.backward()
    optimiser.step()

guess = model(new_x).argmax(dim=1)
print(f"right on new digits: {(guess == new_y).float().mean():.0%}")`;
const outTorch = `right on new digits: 94%`;

export default function PracticePage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Core idea"]}
        title={<>From our engine to PyTorch</>}
        intro={<>You&rsquo;ve built the engine yourself: tensors that remember, slopes that flow back, an optimiser that steps. PyTorch is the same machine, with better bearings and room for a graphics card.</>}
      />

      <div className="lesson">
        <h2>One step, three times</h2>
        <p>
          In the last tracks, our Run buttons used a <Link href="/learn/recurrent-networks/a-small-engine" style={link}>small engine</Link> of about a hundred lines. It can multiply, add, bend and find its way back. That&rsquo;s enough to understand everything. It isn&rsquo;t enough to train something large, because it runs on one processor and knows only a dozen operations.
        </p>
        <p>
          <strong>PyTorch</strong> has thousands of operations, runs on graphics cards, and nearly all research is written in it. And you already know how it works, because our engine was built after its model.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Think of one training step written by hand with NumPy. Which part of it does PyTorch take away from you completely?</>}
          options={["Choosing the network and the loss", "Working out the slopes", "Deciding how large the steps are"]}
          nudge="Locked in. Click through the five parts in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Click on a part and find its line in all three versions. Which part shrinks most from left to right? And which line is there in PyTorch but not in our engine?</>}
          insight={<>The way back is the big difference. By hand, you need a formula for each kind of layer. The engine and PyTorch note down every operation on the way forwards and then go back along their notes. The extra line is <code>zero_grad</code>. PyTorch doesn&rsquo;t empty the slopes by itself, and that will matter on the page after next.</>}
        >
          <ThreeWaysLab />
        </LabFrame>

        <h2>The whole thing, in both</h2>
        <p>First with our engine. This one runs right here:</p>
        <CodeBlock setup={ENGINE_PIXEL_SETUP} fromScratch={codeOurs} />
        <CodeOutput>{outOurs}</CodeOutput>
        <p>And now in PyTorch. Lay the two side by side and read them line by line:</p>
        <CodeBlock fromScratch={codeTorch} />
        <CodeOutput>{outTorch}</CodeOutput>
        <Callout color={CORAL} title="Where can I run this?">
          <p style={{ marginBottom: 0 }}>
            PyTorch is too large for the Python in your browser. So the cells of this track have no Run button. They show what they printed on my computer. To try them yourself, open a free notebook on <strong>Google Colab</strong>, paste a cell and run it. PyTorch is already installed there. Or install it with <code>pip install torch</code>. All cells of this track run in seconds without a graphics card.
          </p>
        </Callout>

        <h2>Who does what?</h2>
        <Facts
          head={["PyTorch does", "You do"]}
          rows={[
            ["work out all slopes", "decide what the loss measures"],
            ["choose sensible starting weights", "choose the layers and their sizes"],
            ["run on the processor or a graphics card", "bring data and model to the same place"],
            ["offer thirty optimisers", "pick one and find its step size"],
            ["complain when shapes don’t fit", "notice when they fit and are still wrong"],
          ]}
        />
        <p>The last line is the reason for this track. A program with a mistake usually crashes. A <em>network</em> with a mistake usually trains, a bit worse than it should, and says nothing. You&rsquo;ll meet a whole collection of such mistakes, each with the points it costs.</p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Why should you still know how the slopes are worked out, if PyTorch does it?</>,
            options: ["You shouldn’t, it’s a waste of time", "Because when it fails, there’s no error message that says why", "Because PyTorch often gets them wrong"],
            answer: 1,
            explain: <>The slopes are right. But they can be zero, cut off, piled up or exploding, and the program runs on. Only if you know what should happen can you see that it doesn&rsquo;t.</>,
          }]}
        />

        <Backlinks items={[{ label: "A small engine", href: "/learn/recurrent-networks/a-small-engine" }, { label: "Backpropagation", href: "/learn/backpropagation" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks", label: "Convolutional networks" }} next={{ href: "/learn/deep-learning-in-practice/tensors", label: "Tensors and their shapes" }} />
    </article>
  );
}
