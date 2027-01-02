import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Facts } from "@/components/textDraw";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import { DescentLab } from "@/components/labs/DescentLab";

export const metadata = {
  title: "Adam: memory and scale together — Manifold",
  description:
    "Adam keeps a fading mean of the slopes and a fading mean of their squares, and divides one by the root of the other. Not the fastest anywhere, but it gets there nearly everywhere with the same step size, and that's worth more.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeAdam = `def adam(slope, w, step_size, steps, b1=0.9, b2=0.99):
    m = np.zeros(2)                      # fading mean of the slopes: where to
    s = np.zeros(2)                      # fading mean of their squares: how careful
    for t in range(1, steps + 1):
        g = slope(w)
        m = b1 * m + (1 - b1) * g
        s = b2 * s + (1 - b2) * g ** 2
        m_fair = m / (1 - b1 ** t)       # both start at 0 and are too small at first
        s_fair = s / (1 - b2 ** t)
        w = w - step_size * m_fair / (np.sqrt(s_fair) + 1e-8)
    return w

def plain(slope, w, step_size, steps):
    for _ in range(steps):
        w = w - step_size * slope(w)
        if np.abs(w).max() > 1000:
            return None
    return w

for step_size in [0.03, 0.1, 0.3]:
    print("step size", step_size)
    for name, (height, slope, start) in landscapes.items():
        a = height(adam(slope, start, step_size, 200))
        p = plain(slope, start, step_size, 200)
        p = "flies off" if p is None else f"{height(p):.4f}"
        print(f"   {name:8} plain {p:>9}   Adam {a:.4f}")`;
const outAdam = `step size 0.03
   bowl     plain    0.0000   Adam 0.0000
   valley   plain    0.0000   Adam 0.0000
   plateau  plain    1.1313   Adam 0.0000
   saddle   plain    0.0009   Adam 0.0000
step size 0.1
   bowl     plain    0.0000   Adam 0.0000
   valley   plain flies off   Adam 0.0000
   plateau  plain    0.0000   Adam 0.0000
   saddle   plain    0.0000   Adam 0.0000
step size 0.3
   bowl     plain    0.0000   Adam 0.0000
   valley   plain flies off   Adam 0.0000
   plateau  plain    0.0000   Adam 0.0000
   saddle   plain    0.0000   Adam 0.0000`;

export default function AdamPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>Adam: memory and scale together</>}
        intro={<>Momentum remembers the direction. RMSProp knows how careful to be with each weight. They repair different faults, so why choose? Take both, and you have the optimiser that nearly everybody uses.</>}
      />

      <div className="lesson">
        <h2>Two fading means</h2>
        <p><strong>Adam</strong> keeps two numbers for each weight. The first is a fading mean of the slopes. It says <em>where to</em>, like momentum:</p>
        <MathBlock>{r`m \leftarrow \beta_1\,m + (1 - \beta_1)\,g`}</MathBlock>
        <p>The second is a fading mean of their squares. It says <em>how careful</em> to be, like RMSProp:</p>
        <MathBlock>{r`s \leftarrow \beta_2\,s + (1 - \beta_2)\,g^2`}</MathBlock>
        <p>The step is the first divided by the root of the second. Both are corrected for their start, and the next page is about that small detail:</p>
        <MathBlock>{r`\hat m = \frac{m}{1 - \beta_1^t}, \qquad \hat s = \frac{s}{1 - \beta_2^t}, \qquad w \leftarrow w - \eta\,\frac{\hat m}{\sqrt{\hat s} + \varepsilon}`}</MathBlock>
        <p>The usual values are <M>{r`\beta_1 = 0.9`}</M>, <M>{r`\beta_2 = 0.999`}</M>, <M>{r`\varepsilon = 10^{-8}`}</M> and a step size of 0.001. (In our small landscapes I use <M>{r`\beta_2 = 0.99`}</M>, because the walks are so short.)</p>

        <h2>Read the fraction as confidence</h2>
        <p>
          If the slope of a weight always points the same way, mean and root are equally large, and the fraction is 1: a full step. If the slope jumps between plus and minus, the mean is nearly 0 while the root stays large, and the fraction is small: a tiny step. So Adam moves fast where the news agrees, and slowly where it contradicts itself.
        </p>
        <p>
          That also puts a lid on the step. It&rsquo;s seldom longer than the step size, however large the slope is. A slope that&rsquo;s a hundred times too large is divided by a root that&rsquo;s a hundred times too large.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>On our four small landscapes, each optimiser gets its own best step size for each of them. Is Adam the fastest?</>}
          options={["Yes, on all four", "On two of them", "On none of them"]}
          nudge="Locked in. The answer comes after the lab, where all of them share one step size."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Set the step size to 0.1 and go through all four landscapes. Then do it with 0.03 and with 0.3. Which optimisers fail somewhere? Is there one that never fails?</>}
          insight={<>At 0.1, plain descent flies out of the valley and RMSProp doesn&rsquo;t settle on the plateau. At 0.3, momentum flies off as well. Adam gets down on all four landscapes at 0.03, at 0.1 and at 0.3, usually in 70 to 150 steps. It&rsquo;s hardly ever the fastest. But you can put it down nearly anywhere with nearly any step size, and it arrives.</>}
        >
          <DescentLab lands={["bowl", "valley", "plateau", "saddle"]} opts={["sgd", "momentum", "rmsprop", "adam"]} rate={0.1} steps={300} rates={[0.01, 1]} />
        </LabFrame>

        <h2>Not the fastest, but the most forgiving</h2>
        <p>
          I tried 22 step sizes, from 0.001 to 7, for every optimiser on every landscape, with 300 steps each. With the best one for each case, plain descent needs 56 steps in the narrow valley, and Adam 87. On the plateau it&rsquo;s 14 against 68. With perfect tuning, Adam is the fastest on none of the four.
        </p>
        <p>But look at how many of the 22 step sizes arrive at all:</p>
        <Facts head={["Step sizes that work, of 22", "Bowl", "Valley", "Plateau", "Saddle"]} nums={[1, 2, 3, 4]} on={2} rows={[["plain descent", 12, 4, 8, 9], ["momentum", 19, 10, 13, 14], ["Adam", 16, 16, 11, 15]]} />
        <p>
          In the valley, four step sizes work for plain descent and sixteen for Adam. Momentum does well in this table too, better than its reputation. A real network has thousands of valleys, plateaus and saddles at once, and trying out 22 step sizes for it costs weeks. <strong>Adam&rsquo;s strength is that you can be wrong about the step size</strong>, above all where some directions are much steeper than others. That&rsquo;s why it became the default.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeAdam} />
        <CodeOutput>{outAdam}</CodeOutput>
        <p>Ten lines. Six of them are the two means and their correction. If you can write this down from memory, you can explain most modern optimisers, because they change one or two of these lines.</p>

        <Quiz
          accent={AMBER}
          quick
          questions={[{
            q: <>Somebody multiplies the loss by 1,000. What does Adam do differently?</>,
            options: ["It takes 1,000 times larger steps and explodes", "Nothing", "It takes smaller steps"],
            answer: 1,
            explain: <>The mean of the slopes grows by 1,000, and the root of the mean of the squares does too. The fraction stays as it was. Plain descent would explode.</>,
          }]}
        />

        <Callout color={AMBER} title="In an interview">
          <p style={{ marginBottom: 0 }}>
            &ldquo;Explain Adam.&rdquo; &ldquo;It&rsquo;s momentum and RMSProp together. A fading mean of the gradients gives the direction, a fading mean of their squares gives every weight its own scale, and both are corrected because they start at zero. It needs little tuning. Its price is twice the size of the model in extra memory, and with weight decay you should use AdamW.&rdquo;
          </p>
        </Callout>

        <Backlinks items={[{ label: "Adam in a network", href: "/learn/backpropagation/momentum-and-adaptive-methods" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/rmsprop", label: "Forgetting the old" }} next={{ href: "/learn/optimisation/first-steps", label: "Why Adam corrects its first steps" }} />
    </article>
  );
}
