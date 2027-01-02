import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Jumping to any step — Manifold",
  description:
    "The closed form of the forward process: because bell curves add up to bell curves, any step can be reached in one jump. The cumulative product alpha-bar, the derivation in three lines, and why training would be hopeless without it.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeJump = `import numpy as np

rng = np.random.default_rng(0)
beta = np.linspace(0.0001, 0.02, 1000)                      # a common choice for 1,000 steps
left = np.cumprod(1 - beta)                                 # what's left after each step: all the shares multiplied

x0, t = 0.8, 300
x = np.full(200_000, x0)
for b in beta[:t]:                                          # the slow way: 300 small steps
    x = np.sqrt(1 - b) * x + np.sqrt(b) * rng.normal(size=x.size)
jump = np.sqrt(left[t - 1]) * x0 + np.sqrt(1 - left[t - 1]) * rng.normal(size=x.size)       # the quick way: one jump

print(f"300 steps: mean {x.mean():.3f}, spread {x.std():.3f}")
print(f"one jump:  mean {jump.mean():.3f}, spread {jump.std():.3f}")
for t in (1, 250, 500, 1000):
    print(f"after step {t:4}: left of the picture {left[t - 1]:.5f}, signal against noise {left[t - 1] / (1 - left[t - 1]):.2g}")`;
const outJump = `300 steps: mean 0.506, spread 0.778
one jump:  mean 0.505, spread 0.775
after step    1: left of the picture 0.99990, signal against noise 1e+04
after step  250: left of the picture 0.52409, signal against noise 1.1
after step  500: left of the picture 0.07859, signal against noise 0.085
after step 1000: left of the picture 0.00004, signal against noise 4e-05`;

export default function AnyStepPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Core idea"]}
        title={<>Jumping to any step</>}
        intro={<>Must you really add noise 700 times to know what step 700 looks like? No. Seven hundred small throws of the dice are one single large one.</>}
      />

      <div className="lesson">
        <h2>Two steps in one</h2>
        <p>Write down two steps, and put the first into the second. Call <M>{String.raw`\alpha_t = 1 - \beta_t`}</M> the share that stays:</p>
        <MathBlock>{String.raw`x_2 = \sqrt{\alpha_2}\,\big(\sqrt{\alpha_1}\,x_0 + \sqrt{1-\alpha_1}\,\varepsilon_1\big) + \sqrt{1-\alpha_2}\,\varepsilon_2`}</MathBlock>
        <p>
          There are two throws of dice in it. But both are bell curves around 0, and the sum of two independent ones is a bell curve again, whose variances <Link href="/learn/math-foundations/expectation-and-variance" style={link}>add up</Link>:
        </p>
        <MathBlock>{String.raw`\alpha_2(1-\alpha_1) + (1-\alpha_2) = 1 - \alpha_1\alpha_2`}</MathBlock>
        <p>So the two throws together are a single one, with this variance. And two steps are one jump:</p>
        <MathBlock>{String.raw`x_2 = \sqrt{\alpha_1\alpha_2}\;x_0 + \sqrt{1 - \alpha_1\alpha_2}\;\varepsilon`}</MathBlock>

        <h2>Any number of steps</h2>
        <p>It goes on like that with every further step. Multiply all the shares and call the product <M>{String.raw`\bar\alpha_t = \alpha_1\alpha_2\cdots\alpha_t`}</M>, &ldquo;alpha bar&rdquo;:</p>
        <MathBlock>{String.raw`x_t = \sqrt{\bar\alpha_t}\;x_0 + \sqrt{1-\bar\alpha_t}\;\varepsilon`}</MathBlock>
        <p>
          This is the most important formula of the whole track. <M>{String.raw`\bar\alpha_t`}</M> is the share of the picture&rsquo;s variance that&rsquo;s <strong>left</strong> after t steps, the violet bar in the last lab. If it&rsquo;s 0.25, then the picture is there at half strength (the root of 0.25), and the noise at <M>{String.raw`\sqrt{0.75} = 0.87`}</M>.
        </p>

        <Proof color={VIOLET} title="the step from t − 1 to t">
          <p>Assume the formula holds for t &minus; 1. One more step:</p>
          <MathBlock>{String.raw`x_t = \sqrt{\alpha_t}\Big(\sqrt{\bar\alpha_{t-1}}\,x_0 + \sqrt{1-\bar\alpha_{t-1}}\,\varepsilon'\Big) + \sqrt{1-\alpha_t}\,\varepsilon_t`}</MathBlock>
          <p>In front of the picture, there&rsquo;s <M>{String.raw`\sqrt{\alpha_t\bar\alpha_{t-1}} = \sqrt{\bar\alpha_t}`}</M>. The variances of the two noises add up to <M>{String.raw`\alpha_t - \bar\alpha_t + 1 - \alpha_t = 1 - \bar\alpha_t`}</M>. That&rsquo;s the formula for t. Since it holds for t = 1, it holds for all.</p>
        </Proof>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>In each training step, you need a ruined picture at a random step t between 1 and 1,000. How much work does the jump save you on average?</>}
          options={["Half", "About 500 times the work", "None, only memory"]}
          nudge="Locked in. Think of the slow way in the cell."
        />

        <CodeBlock setup={""} fromScratch={codeJump} />
        <CodeOutput>{outJump}</CodeOutput>
        <p>
          The same mean, the same spread. The jump isn&rsquo;t an approximation, it&rsquo;s exact. Without it, you&rsquo;d have to add noise 500 times on average for each training example. With it, once. That&rsquo;s what makes these models trainable in the first place.
        </p>

        <h2>Signal against noise</h2>
        <p>The ratio <M>{String.raw`\bar\alpha_t/(1-\bar\alpha_t)`}</M> says how strong the picture is compared with the noise. Engineers call it the <em>signal-to-noise ratio</em>. It falls from some ten thousand to practically 0. It&rsquo;s a better clock than the step number, because &ldquo;step 300&rdquo; means something different in every model, and &ldquo;as much picture as noise&rdquo; means the same in all of them.</p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>After step t, <M>{String.raw`\bar\alpha_t = 0.36`}</M>. How strong is the picture, and how strong is the noise?</>,
            options: ["0.36 and 0.64", "0.6 and 0.8", "0.6 and 0.4"],
            answer: 1,
            explain: <>The roots: <M>{String.raw`\sqrt{0.36} = 0.6`}</M> and <M>{String.raw`\sqrt{0.64} = 0.8`}</M>. They don&rsquo;t add up to 1, their <em>squares</em> do.</>,
          }]}
        />

        <Backlinks items={[{ label: "Adding noise, step by step", href: `${R}/adding-noise` }, { label: "One step by hand", href: `${R}/one-step-by-hand` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/adding-noise", label: "Adding noise, step by step" }} next={{ href: "/learn/diffusion/how-fast", label: "How fast to ruin it" }} />
    </article>
  );
}
