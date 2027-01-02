import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import { DescentLab } from "@/components/labs/DescentLab";

export const metadata = {
  title: "Forgetting the old — Manifold",
  description:
    "RMSProp replaces AdaGrad's ever-growing sum by a fading mean of the squared slopes. It keeps its speed, treats walls and floors alike, and has a new problem: it never quite comes to rest. With Adadelta, which gets rid of the step size.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeRms = `def walk(forget, step_size, steps):
    """forget=None adds up all squares (AdaGrad). Otherwise a fading mean (RMSProp)."""
    w = np.array([-2.6, 1.4])
    s = np.zeros(2)
    heights = []
    for _ in range(steps):
        g = plateau_slope(w)
        if forget is None:
            s = s + g ** 2
        else:
            s = forget * s + (1 - forget) * g ** 2
        w = w - step_size * g / (np.sqrt(s) + 1e-8)
        heights.append(plateau(w))
    return heights

ada = walk(None, 0.1, 400)
rms = walk(0.99, 0.1, 400)
print("steps   AdaGrad    RMSProp")
for step in [10, 20, 50, 100, 200, 300, 400]:
    print(f"{step:5}   {ada[step - 1]:7.4f}   {rms[step - 1]:8.4f}")`;
const outRms = `steps   AdaGrad    RMSProp
   10    1.7681     0.0002
   20    1.3889     0.0000
   50    0.4683     0.0000
  100    0.0549     0.0032
  200    0.0006     0.0087
  300    0.0000     0.0071
  400    0.0000     0.0044`;

export default function RmsPropPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>Forgetting the old</>}
        intro={<>AdaGrad never forgets. A steep wall from the first minute still slows it down on the last day. What if it only remembered the <em>recent</em> past?</>}
      />

      <div className="lesson">
        <h2>A mean that fades</h2>
        <p>
          Instead of adding up all squares, keep a <strong>fading mean</strong> of them. In each step, keep most of the old value and mix in a little of the new square:
        </p>
        <MathBlock>{r`s \leftarrow \rho\,s + (1 - \rho)\,g^2, \qquad w \leftarrow w - \frac{\eta}{\sqrt{s}}\;g`}</MathBlock>
        <p>
          With <M>{r`\rho = 0.99`}</M>, the mean reaches back about 100 steps. A slope from 1,000 steps ago counts for practically nothing. That&rsquo;s <strong>RMSProp</strong>. The name stands for the root of the mean of the squares, which is what you divide by. Geoffrey Hinton presented it in 2012, in a lecture and not in a paper.
        </p>

        <h2>What dividing does</h2>
        <p>
          If the slope of a weight stays about the same, then <M>{r`\sqrt s`}</M> is about as large as the slope itself. The two cancel, and the step is about <M>{r`\eta`}</M>. On a steep wall and on a nearly flat floor, every weight moves by <em>about the step size</em>. So the step size is now a distance and no longer a mere factor. That makes it much easier to choose.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>Every weight moves by about the step size in each step, wherever it is. What happens when the ball is very close to the lowest point?</>}
          options={["It stops there", "It jumps back and forth across it", "It flies off"]}
          nudge="Locked in. Look at RMSProp on the plateau at step size 0.1."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>In the valley, compare the two at step size 0.1. Then at 1. Which one likes large steps, and which one doesn&rsquo;t? Now go to the plateau with 0.1 and look closely at the end of RMSProp&rsquo;s path.</>}
          insight={<>At 0.1 in the valley, RMSProp is down after 11 steps, and AdaGrad isn&rsquo;t down after 300. At 1 it&rsquo;s the other way round: AdaGrad needs 12, and RMSProp 287, because it keeps jumping over the goal. On the plateau at 0.1, RMSProp gets there quickly and then never comes to rest. AdaGrad&rsquo;s steps die out, RMSProp&rsquo;s don&rsquo;t.</>}
        >
          <DescentLab lands={["valley", "plateau"]} opts={["adagrad", "rmsprop"]} rate={0.1} steps={300} rates={[0.01, 2]} />
        </LabFrame>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeRms} />
        <CodeOutput>{outRms}</CodeOutput>
        <p>
          This is the plateau. RMSProp is down after 10 steps, while AdaGrad is still far out. But look at the end of the columns. AdaGrad settles at 0. RMSProp&rsquo;s height goes up again and down again, because it keeps stepping across the goal. The cure is to let the step size shrink towards the end of training. That&rsquo;s the page about <Link href={`${R}/warm-up-and-cooling`} style={link}>cooling down</Link>.
        </p>

        <h2>Adadelta: no step size at all?</h2>
        <p>
          Look at the units. If the weight is measured in metres, the slope is loss per metre. Slope over slope has no unit at all. So in RMSProp, the step size has to bring the metres along, and that&rsquo;s why you must tune it. <strong>Adadelta</strong> takes the metres from somewhere else: from the recent <em>steps</em>. It keeps a second fading mean, of the squared steps,
          and uses its root in place of the step size:
        </p>
        <MathBlock>{r`\text{step} = -\frac{\sqrt{\text{mean of recent steps}^2}}{\sqrt{\text{mean of recent slopes}^2}}\;g`}</MathBlock>
        <p>
          It&rsquo;s an elegant idea. In practice it starts very slowly, because at the beginning there are no steps to learn from, and today it&rsquo;s rarely used. But the question behind it is worth keeping: which unit does my step size have?
        </p>

        <Callout color={AMBER} title="AdaGrad or RMSProp?">
          <p style={{ marginBottom: 0 }}>
            AdaGrad for problems where you want to arrive and stay, with rare features. RMSProp where the country keeps changing: deep networks, recurrent networks, and reinforcement learning, where the data itself changes while you learn. And in most cases, the <Link href={`${R}/adam`} style={link}>next one</Link>, which is RMSProp with a memory.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/adagrad", label: "Often and rarely used weights" }} next={{ href: "/learn/optimisation/adam", label: "Adam: memory and scale together" }} />
    </article>
  );
}
