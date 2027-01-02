import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import { Facts } from "@/components/textDraw";
import { DescentLab } from "@/components/labs/DescentLab";

export const metadata = {
  title: "Optimisers — Manifold",
  description:
    "What decides how the weights of a model move, and why there are so many ways to do it. Four landscapes, four choices that every optimiser makes, and the plan for the track: from one step downhill to an optimiser of your own.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeFirst = `def descend(slope, start, step_size, steps):
    w = start.copy()
    for _ in range(steps):
        w = w - step_size * slope(w)      # against the slope, a bit at a time
    return w

for name, (height, slope, start) in landscapes.items():
    end = descend(slope, start, step_size=0.05, steps=200)
    print(f"{name:8} start {height(start):6.3f}   after 200 steps {height(end):.6f}")`;
const outFirst = `bowl     start  4.660   after 200 steps 0.000000
valley   start 15.880   after 200 steps 0.000000
plateau  start  1.974   after 200 steps 0.000000
saddle   start  1.870   after 200 steps 0.000000`;

export default function OptimisersPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Beginner"]}
        title={<>What an optimiser does</>}
        intro={<>You&rsquo;ve built a model and written down how wrong it is. Now a million weights have to move until it&rsquo;s less wrong. Who decides which weight moves, which way, and how far? The optimiser.</>}
      />

      <div className="lesson">
        <h2>A walk in the fog</h2>
        <p>
          Every setting of the weights gives a loss. Think of the loss as a height, and of the weights as your position on a map. Training means walking to a low place. But there&rsquo;s fog. You can&rsquo;t see the valley. All you can feel is the slope under your feet, and that&rsquo;s the{" "}
          <Link href="/learn/linear-regression/what-is-a-gradient" style={link}>gradient</Link>.
        </p>
        <p>
          The simplest rule is: take a step downhill, feel again, take another. That&rsquo;s <Link href="/learn/linear-regression/roll-downhill" style={link}>gradient descent</Link>, and you&rsquo;ve met it before. It works. But in some landscapes it works badly, and then somebody invents a repair. Momentum is such a repair, and so are AdaGrad, RMSProp and
          Adam.
        </p>
        <p>
          That&rsquo;s the idea behind this whole track: <strong>every optimiser is a repair for something that goes wrong in plain descent.</strong> If you know the fault, you know why the optimiser looks the way it does, and when you need it.
        </p>

        <h2>Four landscapes</h2>
        <p>
          Real networks have millions of weights, and nobody can draw that. So we&rsquo;ll use four small landscapes with two weights. Each of them has one difficulty that also turns up in real training, and you&rsquo;ll meet them on nearly every page.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>Three optimisers, four landscapes, and the same step size for all. Which one gets down in the narrow valley, if you make the step size a bit too large?</>}
          options={["All three", "Plain descent, it’s the simplest", "Momentum and Adam, but not plain descent"]}
          nudge="Locked in. Set the step size to 0.1 in the lab and look at the valley."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Look at all four landscapes with step size 0.05. Then set it to 0.1 and go through them again. Where does something break? Now try to find one step size that&rsquo;s good for all three optimisers everywhere.</>}
          insight={<>At 0.05 all three get down everywhere, and plain descent is slowest on the plateau, with 162 steps. At 0.1 it flies out of the narrow valley, while momentum needs 100 steps there and Adam 89. No optimiser is fastest everywhere. They differ in what they can put up with.</>}
        >
          <DescentLab lands={["bowl", "valley", "plateau", "saddle"]} opts={["sgd", "momentum", "adam"]} rate={0.05} steps={300} />
        </LabFrame>

        <h2>Four choices</h2>
        <p>However complicated an optimiser looks, it answers the same four questions in each step:</p>
        <Facts
          head={["Question", "Plain descent says", "Others say"]}
          rows={[
            [<strong key="1">1. Which slope?</strong>, "the one I feel", "from a small batch, or cut to a safe length"],
            [<strong key="2">2. What do I remember?</strong>, "nothing", "the direction I was going, like a rolling ball"],
            [<strong key="3">3. How do I scale each weight?</strong>, "all alike", "smaller steps where slopes are large"],
            [<strong key="4">4. How big is the step?</strong>, "always the same", "small at first, or small at the end"],
          ]}
        />
        <p>
          Momentum changes the answer to question 2. AdaGrad and RMSProp change question 3. Adam changes 2 and 3 together. Each page of this track changes one answer and shows you what it does. At the end you&rsquo;ll choose all four yourself and build an optimiser for a job where the usual ones fail.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeFirst} />
        <CodeOutput>{outFirst}</CodeOutput>
        <p>
          One line does all the work: the weights minus step size times slope. The rest of the track is about improving that line.
        </p>

        <Callout color={AMBER} title="What an optimiser can't do">
          <p style={{ marginBottom: 0 }}>
            It only looks for a low loss on the training data. It doesn&rsquo;t know whether the loss is the right one, whether the data is clean, or whether the model will work tomorrow. If a model is bad, the optimiser is rarely the first suspect. There&rsquo;s a <Link href={`${R}/gradient-or-optimiser`} style={link}>page</Link> on how to find out.
          </p>
        </Callout>

        <Backlinks items={[{ label: "The gradient", href: "/learn/linear-regression/what-is-a-gradient" }, { label: "Backpropagation", href: "/learn/backpropagation" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/nn-regularisation", label: "Regularisation" }} next={{ href: "/learn/optimisation/one-step", label: "One step: which way and how far" }} />
    </article>
  );
}
