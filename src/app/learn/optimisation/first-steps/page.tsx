import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import { FirstStepsLab } from "@/components/labs/FirstStepsLab";

export const metadata = {
  title: "Why Adam corrects its first steps — Manifold",
  description:
    "A fading mean that starts at zero is too small for a while. Adam divides two of them by each other, and the lower one lags much further behind. Where the correction comes from, and what happens without it.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeStart = `def step_factor(t, b1, b2, correct):
    """How large is Adam's step, compared with the step size, if the slope is always 1?"""
    m = 1 - b1 ** t                  # what the fading means have reached after t steps
    s = 1 - b2 ** t
    if correct:
        m = m / (1 - b1 ** t)
        s = s / (1 - b2 ** t)
    return m / np.sqrt(s)

print("step   without correction   with it")
for t in [1, 2, 5, 12, 50, 200, 1000, 5000]:
    a = step_factor(t, 0.9, 0.999, correct=False)
    b = step_factor(t, 0.9, 0.999, correct=True)
    print(f"{t:4}   {a:18.2f}   {b:7.2f}")`;
const outStart = `step   without correction   with it
   1                 3.16      1.00
   2                 4.25      1.00
   5                 5.80      1.00
  12                 6.57      1.00
  50                 4.50      1.00
 200                 2.35      1.00
1000                 1.26      1.00
5000                 1.00      1.00`;

export default function FirstStepsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Why Adam corrects its first steps</>}
        intro={<>Both of Adam&rsquo;s means start at zero, so at first they&rsquo;re too small. Then the step must be too small as well, right? No. It&rsquo;s up to six times too <em>large</em>.</>}
      />

      <div className="lesson">
        <h2>A mean that starts at zero</h2>
        <p>
          Suppose the slope is always 1. Then a mean of the slopes ought to be 1 too. But the fading mean starts at 0 and takes in only a tenth of the new value each time. After the first step it&rsquo;s 0.1, after the second 0.19. Quite generally, after <M>t</M> steps it has reached the share
        </p>
        <MathBlock>{r`1 - \beta^t`}</MathBlock>
        <p>
          of where it belongs. So divide by exactly this share, and the mean is right from the very first step. That&rsquo;s the whole <strong>bias correction</strong>.
        </p>

        <h2>Two means, two speeds</h2>
        <p>
          The mean of the slopes fades with 0.9 and has nearly caught up after 20 or 30 steps. The mean of the squares fades with 0.999. After 30 steps it has reached only 3% of its value. And you divide by its root.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>You leave the correction out. How large is the very first step, compared with the step size you chose?</>}
          options={["A tenth of it", "About the same", "About three times as large"]}
          nudge="Locked in. The lab opens at step 1."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Look at the first step with the usual 0.999. Which of the two means is further below its true value? Move the step number to find the largest step of all. Then choose 0.99 and 0.9. When does the correction hardly matter?</>}
          insight={<>In the first step, the mean of the slopes has a tenth of its value and the mean of the squares a thousandth. Its root is 0.032, and 0.1 divided by that is 3.16. The worst comes at step 12, with 6.57 times the step size, and at step 200 it&rsquo;s still 2.35. With 0.9 for both, the step is never too large.</>}
        >
          <FirstStepsLab />
        </LabFrame>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeStart} />
        <CodeOutput>{outStart}</CodeOutput>
        <p>
          The first steps of all are the most dangerous ones. The weights are still random, the slopes are large, and a step that&rsquo;s six times too long can throw the network somewhere it doesn&rsquo;t come back from. That&rsquo;s why this small line is in the algorithm.
        </p>

        <h2>Even corrected, the start is shaky</h2>
        <p>
          With the correction, the step has the right size <em>on average</em>. But in the first steps, the mean of the squares rests on one, two, three batches. If one of them happens to have small slopes, you divide by something too small. That&rsquo;s one of the reasons why people begin with a small step size and raise it over the first few hundred steps, the{" "}
          <Link href={`${R}/warm-up-and-cooling`} style={link}>warm-up</Link>.
        </p>

        <Callout color={AMBER} title="If you write your own optimiser">
          <p style={{ marginBottom: 0 }}>
            Whenever you use a fading mean that starts at zero, ask what it&rsquo;s worth in the first ten steps, and what you do with it. If you divide by it, &ldquo;too small&rdquo; becomes &ldquo;too large&rdquo;. It&rsquo;s the most common bug in home-made versions of Adam, and it doesn&rsquo;t raise an error.
          </p>
        </Callout>

        <Proof title="where the share comes from">
          <p>
            Start with <M>{r`m_0 = 0`}</M> and write the rule out a few times:
          </p>
          <MathBlock>{r`m_t = (1 - \beta)\,\big(g_t + \beta\,g_{t-1} + \beta^2 g_{t-2} + \dots + \beta^{t-1} g_1\big).`}</MathBlock>
          <p>So the mean is a weighted sum of all slopes so far. If all of them have the same expected value <M>{r`\mathbb E[g]`}</M>, then</p>
          <MathBlock>{r`\mathbb E[m_t] = (1 - \beta)\,\big(1 + \beta + \dots + \beta^{t-1}\big)\,\mathbb E[g].`}</MathBlock>
          <p>The bracket is a geometric series with the sum <M>{r`\frac{1 - \beta^t}{1 - \beta}`}</M>. The factor in front cancels, and</p>
          <MathBlock>{r`\mathbb E[m_t] = (1 - \beta^t)\,\mathbb E[g].`}</MathBlock>
          <p>
            Dividing by <M>{r`1 - \beta^t`}</M> makes the <Link href="/learn/statistical-inference/estimators-and-bias" style={link}>estimate unbiased</Link>. For the squares it&rsquo;s the same calculation with <M>{r`g^2`}</M> in place of <M>g</M>. If the slopes change over time, a small error is left, but it comes from the past and not from the zero at the start.
          </p>
        </Proof>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/adam", label: "Adam: memory and scale together" }} next={{ href: "/learn/optimisation/adaptive-by-hand", label: "AdaGrad, RMSProp and Adam by hand" }} />
    </article>
  );
}
