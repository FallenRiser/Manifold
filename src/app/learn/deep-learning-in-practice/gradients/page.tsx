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
import { PileUpLab } from "@/components/labs/PileUpLab";

export const metadata = {
  title: "Gradients for free — Manifold",
  description:
    "Autograd in practice: what requires_grad notes down, what backward does with it, why slopes pile up and what that costs, how to look at a tensor without being recorded, and the three ways to cut the way back by accident.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const L = facts.loop as unknown as Record<string, { right: number; starts: number[] }>;
const codeAuto = `import torch

w = torch.tensor(3.0, requires_grad=True)            # "remember what happens to me"
x = torch.tensor(2.0)

loss = (w * x - 1) ** 2                              # (6 - 1) squared = 25
loss.backward()
print("slope by PyTorch:", w.grad.item(), "  by hand: 2 * 5 * 2 =", 2 * 5 * 2)

loss = (w * x - 1) ** 2
loss.backward()                                      # the same again, without emptying
print("after a second backward:", w.grad.item())

w.grad = None                                        # what zero_grad() does
with torch.no_grad():                                # not recorded: just look
    look = w * x
print("recorded?", (w * x).requires_grad, " inside no_grad?", look.requires_grad, " after detach?", (w * x).detach().requires_grad)`;
const outAuto = `slope by PyTorch: 20.0   by hand: 2 * 5 * 2 = 20
after a second backward: 40.0
recorded? True  inside no_grad? False  after detach? False`;

export default function GradientsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Core idea"]}
        title={<>Gradients for free</>}
        intro={<>PyTorch works out every slope for you and puts it neatly into a drawer. It never empties the drawer. That&rsquo;s your job.</>}
      />

      <div className="lesson">
        <h2>A tape that runs along</h2>
        <p>
          Every weight has the note <code>requires_grad=True</code>. As soon as you calculate with it, PyTorch starts writing a tape: multiplied by this, added to that, squared. When you call <code>backward()</code>, it runs along the tape from the end to the beginning and applies the <Link href="/learn/backpropagation" style={link}>chain rule</Link> at each entry. The result ends up in <code>.grad</code>, next to the weight.
        </p>
        <CodeBlock fromScratch={codeAuto} />
        <CodeOutput>{outAuto}</CodeOutput>
        <p>Look at the second line. The slope is still 20, but now it says 40. PyTorch has <em>added</em> the new slope to the old one.</p>

        <h2>Why does it add?</h2>
        <p>
          Because it has to. A weight that&rsquo;s used at several places in the network, like the shared weights of a <Link href="/learn/recurrent-networks/the-same-weights" style={link}>recurrent network</Link>, gets a slope from each of these places, and the right answer is their sum. PyTorch can&rsquo;t know whether the next slope belongs to the same step or to a new one. So it always adds, and you say when a new step begins: <code>optimiser.zero_grad()</code>.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>You forget <code>zero_grad()</code> in a real training. What will you notice?</>}
          options={["An error message", "The loss flies off to infinity", "Nothing much. It learns, a little worse"]}
          nudge="Locked in. First see it on a simple bowl."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Move the steps from 0 to 40 and follow both walks. Who&rsquo;s closer to the bottom after 6 steps, and who after 40? Then try other step sizes.</>}
          insight={<>In the beginning, the pile is faster, because all slopes point the same way and add up. But it can&rsquo;t brake. It shoots past the bottom and comes back, again and again. You&rsquo;ve met this before: it&rsquo;s <strong>momentum</strong> with a memory that never fades.</>}
        >
          <PileUpLab />
        </LabFrame>

        <h2>What it costs in a real network</h2>
        <Facts
          head={["Digits, five starts", "New digits right", "The five starts"]}
          nums={[1]}
          rows={[["right"], ["never emptied"]].map(([k]) => [k === "right" ? "slopes emptied" : "never emptied", share(L[k].right, 1), L[k].starts.map((v) => share(v, 1)).join(", ")])}
        />
        <p>
          Two and a half points. No error, the loss falls, the network works. You&rsquo;d write in your report that the method gets {share(L["never emptied"].right)}. This is what makes such slips expensive: not that they break something, but that they don&rsquo;t.
        </p>

        <h2>Cutting the way back, on purpose and by accident</h2>
        <Facts
          head={["You write", "What happens to the tape", "Good for"]}
          rows={[
            [<code key="a">with torch.no_grad():</code>, "it isn’t written at all", "testing, and all your own bookkeeping. Saves memory"],
            [<code key="b">z.detach()</code>, "z goes on without its past", "freezing a part on purpose"],
            [<code key="c">loss.item()</code>, "a plain Python number", "printing and summing up losses"],
            [<code key="d">z.argmax()</code>, "ends here, there’s no slope", "only for the final answer, never on the way to the loss"],
          ]}
        />
        <Callout color={CORAL} title="A memory that grows and grows">
          <p style={{ marginBottom: 0 }}>
            <code>total += loss</code> looks innocent. But loss still holds its whole tape, so total keeps the tapes of <em>all</em> steps. After a few thousand steps, the memory is full. Write <code>total += loss.item()</code>.
          </p>
        </Callout>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>You add up the slopes of 4 small batches <em>without</em> emptying in between, and then take one step. Is that a mistake?</>,
            options: ["Yes, always", "No, it’s a trick for large batches in small memory, if you divide by 4", "Only with Adam"],
            answer: 1,
            explain: <>The sum of four slopes, divided by 4, is the slope of the large batch. That&rsquo;s the good use of the pile, and it has its place on the page <Link href={`${R}/when-it-doesnt-fit`} style={link}>When it doesn&rsquo;t fit</Link>.</>,
          }]}
        />

        <Backlinks items={[{ label: "Momentum", href: "/learn/optimisation/momentum" }, { label: "Automatic differentiation", href: "/learn/backpropagation/automatic-differentiation" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/tensors", label: "Tensors and their shapes" }} next={{ href: "/learn/deep-learning-in-practice/layers-and-models", label: "Layers and models" }} />
    </article>
  );
}
