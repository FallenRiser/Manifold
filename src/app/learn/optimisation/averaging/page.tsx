import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/optimFacts.json";
import { big, share } from "@/lib/say";
import { NoisyStepsLab } from "@/components/labs/NoisyStepsLab";

export const metadata = {
  title: "The average of where you've been — Manifold",
  description:
    "Keep a second copy of the weights that follows slowly behind. It costs nearly nothing, doesn't touch the training, and lands five to ten times lower in a noisy valley. How long the memory should be, and one trap with averages of networks.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const A = facts.average as unknown as Record<string, [number, number]>;
const codeAverage = `rng = np.random.default_rng(0)
curvature = np.array([1.0, 25.0])
height = lambda w: (curvature * w ** 2).sum() / 2

w = np.array([-2.6, 1.0])
average = w.copy()
last, mean = [], []
for step in range(1, 3001):
    slope = curvature * w + rng.normal(0, 3, 2)      # a noisy slope
    w = w - 0.03 * slope
    average = 0.99 * average + 0.01 * w              # follows slowly behind
    last.append(height(w))
    mean.append(height(average))

print("steps      last point   average point")
for a, b in [(0, 100), (100, 500), (500, 1000), (1000, 3000)]:
    print(f"{a:4}-{b:4}   {np.mean(last[a:b]):10.3f}   {np.mean(mean[a:b]):13.3f}")`;
const outAverage = `steps      last point   average point
   0- 100        0.595           7.375
 100- 500        0.171           0.264
 500-1000        0.226           0.031
1000-3000        0.181           0.013`;

export default function AveragingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>The average of where you&rsquo;ve been</>}
        intro={<>The ball rattles around the lowest point and never sits still. But look at the cloud of places it visits. In its middle lies exactly what you&rsquo;re looking for.</>}
      />

      <div className="lesson">
        <h2>Let it rattle, and take the middle</h2>
        <p>
          With noisy slopes and a constant step size, the weights wander around the goal. Each single place is a bit off, but off in a <em>random</em> direction. Average many of them, and the mistakes cancel.
        </p>
        <p>
          In practice you keep a second copy of the weights. After each step, it moves a tiny bit towards the real ones:
        </p>
        <MathBlock>{r`\bar w \leftarrow 0.999\;\bar w + 0.001\;w`}</MathBlock>
        <p>
          That&rsquo;s an <strong>exponential moving average</strong>, EMA for short. The training itself doesn&rsquo;t notice. It goes on with <M>w</M>. Only when you test the model, or ship it, do you use <M>{r`\bar w`}</M>.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>With a larger step size, the ball rattles more. What happens to its <em>average</em>?</>}
          options={["It gets worse too, by as much", "It hardly changes", "It gets better and better"]}
          nudge="Locked in. Raise the step size in the lab and compare the two tiles."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>One example in a batch is the noisiest case. Raise the step size from 0.01 to 0.05. What does the blue path do, and what the orange one? Then lower it to 0.003. Why is the average <em>worse</em> than the last point there?</>}
          insight={<>At 0.03, the last point stands at 0.164 on average and the average point at 0.028. At 0.05 it&rsquo;s 0.410 against 0.031, thirteen times lower. The blue path gets wilder, and the orange one hardly notices. At 0.003 it&rsquo;s the other way round, because the ball is still on its way. The average drags the start along with it and lags behind.</>}
        >
          <NoisyStepsLab average />
        </LabFrame>

        <h2>Measured, with a longer walk</h2>
        <p>
          After 1,500 steps in the noisy valley, the last point stood at {A["0.01"][0]} with step size 0.01, and the average at {A["0.01"][1]}. With 0.03 it was {A["0.03"][0]} against {A["0.03"][1]}. So averaging does nearly the same as <Link href={`${R}/warm-up-and-cooling`} style={link}>cooling down</Link>, and there&rsquo;s one practical difference: you needn&rsquo;t know in advance when the training will end.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeAverage} />
        <CodeOutput>{outAverage}</CodeOutput>
        <p>In the first hundred steps the average is far worse, because it still carries the starting point. Later it&rsquo;s many times better, and stays there.</p>

        <h2>How long should the memory be?</h2>
        <p>
          A factor of 0.99 averages over about 100 steps, 0.999 over about 1,000. Too short, and the noise stays. Too long, and old places from the way there weigh it down. As a rule, let it reach over the last few per cent of the training. For very short trainings, some programs start with a short memory and let it grow.
        </p>
        <p>
          It&rsquo;s used nearly everywhere that images are generated. The weights of a diffusion model that you download are almost always such an average. Its older relative is called <strong>SWA</strong>, stochastic weight averaging. It averages a few snapshots from the end of the training.
        </p>

        <Callout color={AMBER} title="Only average along one path">
          <p style={{ marginBottom: 0 }}>
            Don&rsquo;t average two networks that were trained from <em>different</em> starts. The same unit may sit in place 3 in one of them and in place 17 in the other, and the middle of the two is nonsense. The page on <Link href="/learn/perceptron-to-mlp/many-equivalent-solutions" style={link}>equivalent solutions</Link> shows how badly that goes. Average the <em>predictions</em> of the two instead.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Ensembles average predictions", href: "/learn/random-forests/why-averaging-works" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/warm-up-and-cooling", label: "Warm up, then cool down" }} next={{ href: "/learn/optimisation/flat-valleys", label: "Flat valleys" }} />
    </article>
  );
}
