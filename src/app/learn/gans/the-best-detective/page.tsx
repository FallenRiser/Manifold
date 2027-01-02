import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { BestDetectiveLab } from "@/components/labs/BestDetectiveLab";

export const metadata = {
  title: "The best possible detective — Manifold",
  description:
    "For a fixed forger, the optimal discriminator is p over p plus q. Derived with one derivative, tried out with two bell curves, and used to say how well real and forged can be told apart at all.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeBest = `import numpy as np

rng = np.random.default_rng(0)
real, fake = rng.normal(0.5, 1.0, 4000), rng.normal(-1.0, 1.0, 4000)

# Train a small detective: a straight line and a sigmoid are enough here
a, b = 0.0, 0.0
sig = lambda z: 1 / (1 + np.exp(-z))
for step in range(3000):
    r, f = sig(a * real + b), sig(a * fake + b)
    a += 0.1 * (((1 - r) * real).mean() - (f * fake).mean())
    b += 0.1 * ((1 - r).mean() - f.mean())

bell = lambda x, m: np.exp(-(x - m) ** 2 / 2)
print("place   it learned   p / (p + q)")
for x in [-2.0, -1.0, -0.25, 0.5, 2.0]:
    print(f"{x:5.2f}   {sig(a * x + b):10.2f}   {bell(x, 0.5) / (bell(x, 0.5) + bell(x, -1.0)):11.2f}")
print(f"it's right in {((sig(a * real + b) > 0.5).mean() + (sig(a * fake + b) < 0.5).mean()) / 2:.1%} of the cases")`;
const outBest = `place   it learned   p / (p + q)
-2.00         0.07          0.07
-1.00         0.25          0.25
-0.25         0.50          0.50
 0.50         0.75          0.75
 2.00         0.96          0.97
it's right in 76.4% of the cases`;

export default function TheBestDetectivePage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Core idea"]}
        title={<>The best possible detective</>}
        intro={<>Suppose the detective were perfect. Not lucky, not strict, simply as good as anybody can be. What would it say about a picture that occurs among both the real and the forged ones?</>}
      />

      <div className="lesson">
        <h2>One place at a time</h2>
        <p>
          Hold the forger still. Real pictures come from some distribution p, forged ones from q. Now pick out <em>one</em> picture x. Among the real ones, it turns up with density p(x), among the forged ones with q(x). What should the detective say about it?
        </p>
        <p>If it turns up three times as often among the real ones, then three out of four times when you see it, it&rsquo;s real. So:</p>
        <MathBlock>{String.raw`D^*(x) = \frac{p(x)}{p(x) + q(x)}`}</MathBlock>
        <p>That&rsquo;s simply Bayes&rsquo; rule for &ldquo;half real, half forged&rdquo;. And the formula of the game leads to exactly this.</p>

        <Proof color={VIOLET} title="why the formula leads to p / (p + q)">
          <p>Write the value of the game as a sum over all places x:</p>
          <MathBlock>{String.raw`V = \int \Big( p(x)\log D(x) + q(x)\log\big(1 - D(x)\big) \Big)\,dx`}</MathBlock>
          <p>The detective may choose D(x) freely at each place, so each place can be treated on its own. With a = p(x), b = q(x), look for the largest value of <M>{String.raw`a\log D + b\log(1 - D)`}</M>:</p>
          <MathBlock>{String.raw`\frac{a}{D} - \frac{b}{1 - D} = 0 \;\Rightarrow\; a(1 - D) = bD \;\Rightarrow\; D = \frac{a}{a + b}`}</MathBlock>
          <p>It&rsquo;s a maximum, because both logarithms bend downwards.</p>
        </Proof>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>The forger has become perfect: q is exactly p. What does the best possible detective say now?</>}
          options={["“Fake” to everything", "One half, to every picture", "“Real” to everything"]}
          nudge="Locked in. In the lab, lay the red hill exactly on the green one."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Move the forgery slowly towards the real ones and watch the violet line below. When is it steep, when flat? Then make the forgery narrow and put it into the middle of the real ones. Where does the detective say &ldquo;fake&rdquo; now?</>}
          insight={<>If the hills lie on top of each other, the line is flat at one half, and the detective is right in 50% of the cases. If they lie far apart, it&rsquo;s right in 100%, and the line is flat again, with one steep place in the middle. A narrow forgery in the middle is caught where it&rsquo;s <em>too frequent</em>. So it isn&rsquo;t enough to make real-looking pictures. They must also be as varied as the real ones.</>}
        >
          <BestDetectiveLab />
        </LabFrame>

        <h2>Does a trained one find it?</h2>
        <CodeBlock setup={""} fromScratch={codeBest} />
        <CodeOutput>{outBest}</CodeOutput>
        <p>
          Nobody told this detective the two bell curves. It has only seen 8,000 numbers with the labels &ldquo;real&rdquo; and &ldquo;forged&rdquo;, and it has found the formula. That&rsquo;s useful far beyond GANs. Whenever you want to know whether two data sets come from the same source, <strong>train a classifier to tell them apart</strong>. If it does no better than a coin, they look alike. That&rsquo;s how you can check, for instance, whether your <Link href="/learn/data-workflow/drift-and-monitoring" style={link}>data have changed</Link>.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>At one place, the best detective says 0.2. What do you know about p and q there?</>,
            options: ["Forged ones are four times as frequent there as real ones", "Real ones are twice as frequent", "20% of all real pictures lie there"],
            answer: 0,
            explain: <>p : (p + q) = 1 : 5, so q is four times p. In general, <M>{String.raw`\frac{D}{1-D} = \frac pq`}</M>. A good detective knows the ratio of the two densities, without knowing either of them.</>,
          }]}
        />

        <Backlinks items={[{ label: "Bayes' rule", href: "/learn/math-foundations/bayes" }, { label: "Drift and monitoring", href: "/learn/data-workflow/drift-and-monitoring" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans/the-formula", label: "The game as one formula" }} next={{ href: "/learn/gans/what-the-forger-minimises", label: "What the forger is really minimising" }} />
    </article>
  );
}
