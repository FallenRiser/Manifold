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
import { BroadcastLab } from "@/components/labs/BroadcastLab";

export const metadata = {
  title: "Tensors and their shapes — Manifold",
  description:
    "Shape, type and place: the three things to check on every tensor. How shapes are stretched to fit each other, the silent mistake with (n, 1) against (n,) and what it did to a straight line, and four habits that prevent it.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.shape as unknown as Record<string, { slope: number; start: number; loss: number; numbers: number }>;
const codeTensors = `import torch

batch = torch.rand(32, 3, 224, 224)                 # 32 photos, 3 colours, 224 by 224 pixels
print("shape", tuple(batch.shape), " type", batch.dtype, " place", batch.device)

print("mean of each colour:   ", tuple(batch.mean(dim=(0, 2, 3)).shape))
print("each photo as one row: ", tuple(batch.flatten(1).shape))
print("colours to the end:    ", tuple(batch.permute(0, 2, 3, 1).shape))
print("one photo, still a batch:", tuple(batch[:1].shape), " without the batch:", tuple(batch[0].shape))

labels = torch.tensor([3, 1, 2])
print("whole numbers are", labels.dtype, "- numbers with a point are", torch.tensor([0.5]).dtype)`;
const outTensors = `shape (32, 3, 224, 224)  type torch.float32  place cpu
mean of each colour:    (3,)
each photo as one row:  (32, 150528)
colours to the end:     (32, 224, 224, 3)
one photo, still a batch: (1, 3, 224, 224)  without the batch: (3, 224, 224)
whole numbers are torch.int64 - numbers with a point are torch.float32`;
const codeLine = `import torch

torch.manual_seed(0)
x = torch.rand(256, 1) * 2 - 1
y = 2 * x[:, 0] + 1                                  # the truth: slope 2, start 1

for name, target in [("target (256, 1)", y[:, None]), ("target (256,)  ", y)]:
    line = torch.nn.Linear(1, 1)
    optimiser = torch.optim.SGD(line.parameters(), lr=0.2)
    for step in range(300):
        loss = ((line(x) - target) ** 2).mean()      # looks harmless
        optimiser.zero_grad(); loss.backward(); optimiser.step()
    print(name, f"slope {abs(line.weight.item()):.2f}, start {line.bias.item():.2f}, loss {loss.item():.2f}")`;
const outLine = `target (256, 1) slope 2.00, start 1.00, loss 0.00
target (256,)   slope 0.00, start 0.91, loss 1.30`;

export default function TensorsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Beginner"]}
        title={<>Tensors and their shapes</>}
        intro={<>Sixteen numbers instead of four, no error message, and a network that learns nothing. All because of one missing comma in a shape.</>}
      />

      <div className="lesson">
        <h2>A box of numbers with a label</h2>
        <p>
          A <strong>tensor</strong> is a box of numbers in rows and columns, or with more directions than two. You know it from NumPy, where it&rsquo;s called an array. Three things are written on the box, and nearly every error in your first weeks will be about one of them:
        </p>
        <Facts
          head={["On the label", "Asks", "The usual trouble"]}
          rows={[["shape", "how many numbers in each direction?", "(32, 1) meets (32,)"], ["type", "which kind of numbers?", "labels must be whole numbers, pictures mustn’t be"], ["place", "processor or graphics card?", "model on the card, data on the processor"]]}
        />
        <CodeBlock fromScratch={codeTensors} />
        <CodeOutput>{outTensors}</CodeOutput>
        <p>Get used to saying shapes aloud: &ldquo;32 photos, 3 colours, 224 high, 224 wide&rdquo;. If you can&rsquo;t say what a direction means, you don&rsquo;t know yet what your code does.</p>

        <h2>Stretching to fit</h2>
        <p>
          You want to subtract the mean from a table with 4 rows and 6 columns. The table has the shape (4, 6), the means have (6,). PyTorch doesn&rsquo;t complain. It uses the same row of means for all four rows. That&rsquo;s called <strong>broadcasting</strong>, and there are only two rules:
        </p>
        <ol>
          <li>Write the two shapes below each other, <strong>starting from the right</strong>. A missing direction on the left counts as 1.</li>
          <li>In each direction, the two numbers must be equal, or one of them must be 1. The 1 gets stretched.</li>
        </ol>

        <PredictPrompt
          accent={CORAL}
          prompt={<>A network gives answers of the shape (4, 1). The right answers have the shape (4,). You subtract them. What happens?</>}
          options={["An error", "4 differences, as you’d want", "16 differences"]}
          nudge="Locked in. Try “answers and targets” in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Go through the five cases and line the shapes up from the right each time. Which one fails with an error, and which one <em>should</em> fail but doesn&rsquo;t?</>}
          insight={<>(4, 6) against (4,) fails, and that&rsquo;s good luck: you see it at once. (4, 1) against (4,) goes through. The missing direction counts as 1, both ones get stretched, and out come 16 numbers. Each answer is compared with <em>all</em> the targets.</>}
        >
          <BroadcastLab />
        </LabFrame>

        <h2>What that does to a network</h2>
        <p>The smallest network there is: a straight line. The truth has the slope 2 and starts at 1. Both versions run without a word of complaint:</p>
        <CodeBlock fromScratch={codeLine} />
        <CodeOutput>{outLine}</CodeOutput>
        <p>
          With the wrong shape, the slope is 0. Think it through: if every answer has to be close to <em>all</em> targets, the best answer is their mean, for every x. So the network learns to say the mean, always. The loss falls a little, then stays. You&rsquo;d think the problem is hard. In a run with noisy data and 256 points, the loss compared {big(S["does not fit"].numbers)} pairs instead of {S.fits.numbers}, and ended at {S["does not fit"].loss} instead of {S.fits.loss}.
        </p>

        <h2>Four habits</h2>
        <ol>
          <li><strong>Print the shapes just before the loss</strong>, once, in every new program.</li>
          <li><strong>Write what you expect into the code:</strong> <code>assert answers.shape == targets.shape</code>. It costs nothing, and it cries out at the right place.</li>
          <li><strong>Remove directions by name,</strong> with <code>squeeze(1)</code>, never with a bare <code>squeeze()</code>. The bare one also removes the batch if there&rsquo;s only one picture in it.</li>
          <li><strong>view isn&rsquo;t permute.</strong> <code>view</code> cuts the same row of numbers into other lengths. <code>permute</code> really swaps directions. If you use view to turn (3, 224, 224) into (224, 224, 3), you get a picture of confetti, and no error.</li>
        </ol>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>A has the shape (8, 1, 5), B has (3, 1). What shape has A + B?</>,
            options: ["(8, 3, 5)", "They don’t fit", "(8, 3, 1)"],
            answer: 0,
            explain: <>From the right: 5 meets 1 and gives 5. Then 1 meets 3 and gives 3. The third direction of B is missing and counts as 1, so 8 stays. Out comes (8, 3, 5).</>,
          }]}
        />

        <Backlinks items={[{ label: "Matrices", href: "/learn/math-foundations/matrices" }, { label: "Shapes and memory by hand", href: `${R}/by-hand` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice", label: "From our engine to PyTorch" }} next={{ href: "/learn/deep-learning-in-practice/gradients", label: "Gradients for free" }} />
    </article>
  );
}
