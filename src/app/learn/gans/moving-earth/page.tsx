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
import { TwoPilesLab } from "@/components/labs/TwoPilesLab";

export const metadata = {
  title: "Moving earth instead (Wasserstein) — Manifold",
  description:
    "The earth mover's distance: a measure that says how far apart two distributions are, even if they have nothing in common. Compared with Jensen-Shannon, computed by hand on a line, and turned into a detective that gives scores instead of verdicts.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeEarth = `import numpy as np

places = np.arange(6)
real = np.array([0.5, 0.5, 0, 0, 0, 0])

def earth(p, q):
    "on a line: what is still in the wheelbarrow after each place, added up"
    return np.abs(np.cumsum(p) - np.cumsum(q)).sum()

def js(p, q):
    m = (p + q) / 2
    kl = lambda a: sum(x * np.log(x / y) for x, y in zip(a, m) if x > 0)
    return (kl(p) + kl(q)) / 2

print("forged heap starts at   earth to carry   Jensen-Shannon")
for k in range(5):
    q = np.zeros(6); q[k:k + 2] = 0.5
    print(f"{k:21}   {earth(real, q):14.1f}   {js(real, q):14.3f}")

# The same for loose points: sort both, pair them up, take the mean distance
rng = np.random.default_rng(0)
a, b = np.sort(rng.normal(0, 1, 2000)), np.sort(rng.normal(3, 1, 2000))
print("two bell curves, 3 apart:", np.abs(a - b).mean().round(2))`;
const outEarth = `forged heap starts at   earth to carry   Jensen-Shannon
                    0              0.0            0.000
                    1              1.0            0.347
                    2              2.0            0.693
                    3              3.0            0.693
                    4              4.0            0.693
two bell curves, 3 apart: 3.03`;

export default function MovingEarthPage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Core idea"]}
        title={<>Moving earth instead (Wasserstein)</>}
        intro={<>Two heaps of sand. How different are they? One way to answer: how much sand must you carry how far to turn one into the other? Even a child could tell you whether you&rsquo;re getting closer.</>}
      />

      <div className="lesson">
        <h2>A distance worthy of the name</h2>
        <p>
          The Jensen&ndash;Shannon divergence asks only: do the two overlap? If not, it says log 2, whether the forged heap lies next to the real one or on the moon. So it can&rsquo;t tell the forger whether it&rsquo;s getting warmer or colder.
        </p>
        <p>
          The <strong>Wasserstein distance</strong> asks something else. Think of p and q as heaps of earth. How much work is it to turn one into the other, if carrying one unit one step costs 1? Take the best plan there is. That&rsquo;s why it&rsquo;s also called the <em>earth mover&rsquo;s distance</em>:
        </p>
        <MathBlock>{String.raw`W(p, q) = \min_{\text{plans}} \;\sum_{x,\,y} \text{amount}(x \to y)\cdot|x - y|`}</MathBlock>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>The forged heap lies 4 steps away from the real one, and the forger moves it one step closer. They still don&rsquo;t touch. Which of the two measures notices?</>}
          options={["Both", "Only the earth to carry", "Neither"]}
          nudge="Locked in. Move the red heap in the lab."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Start far out and bring the forged heap slowly closer. Watch both curves below and their slopes. Where does Jensen&ndash;Shannon wake up?</>}
          insight={<>Until the heaps touch, at a distance of 1, Jensen&ndash;Shannon says 0.693 and has slope 0. Only then does it notice something. The earth to carry has slope 1 everywhere. It says &ldquo;come closer&rdquo; at every distance, just as loudly each time.</>}
        >
          <TwoPilesLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeEarth} />
        <CodeOutput>{outEarth}</CodeOutput>
        <p>On a line, the best plan is simple: go from left to right with a wheelbarrow. What&rsquo;s left over at each place goes along to the next. So add up the differences of the running sums.</p>

        <h2>How does this become a detective?</h2>
        <p>
          For pictures, there&rsquo;s no line, and nobody can work out the best plan. But the distance can be written in another way. Look for a function f that gives real pictures points that are as high as possible and forged ones as low as possible, <strong>provided it&rsquo;s nowhere steeper than 1</strong>:
        </p>
        <MathBlock>{String.raw`W(p, q) = \max_{\|f\|_{\text{steep}}\le 1} \; \mathbb E_{\text{real}}[f(x)] - \mathbb E_{\text{forged}}[f(x)]`}</MathBlock>

        <Proof color={VIOLET} title="why such a function measures the work">
          <p>Take any plan and any f that&rsquo;s nowhere steeper than 1. Carrying a unit from x to y costs <M>{"|x - y|"}</M>, and because f isn&rsquo;t steep, <M>{String.raw`f(x) - f(y) \le |x - y|`}</M>. Add up over the whole plan:</p>
          <MathBlock>{String.raw`\mathbb E_p[f] - \mathbb E_q[f] = \sum \text{amount}\cdot\big(f(x) - f(y)\big) \;\le\; \sum \text{amount}\cdot|x - y|`}</MathBlock>
          <p>So every such f gives at most the cost of every plan. That the best f reaches the best plan exactly is the theorem of Kantorovich and Rubinstein. Think of f as prices: a haulier who pays f(y) for earth at y and gets f(x) for it at x. If the prices are fair, nobody can earn more than the transport costs.</p>
        </Proof>

        <p>
          So the detective changes its job. It no longer says &ldquo;real with 97%&rdquo;. It gives <strong>points</strong>, without a sigmoid, any number. Real ones should get more points than forged ones, and the difference of the means <em>is</em> the distance. People call it a <em>critic</em> now. And the forger wants its pictures to get more points.
        </p>
        <Facts
          head={["", "Ordinary GAN", "Wasserstein GAN"]}
          rows={[["the detective gives", "a chance, with a sigmoid", "points, any number"], ["its loss", "log loss", "mean of the forged minus mean of the real"], ["how well trained?", "not too well", "as well as possible, 5 steps for each one of the forger"], ["the loss tells you", "hardly anything", "how far the forger still has to go"], ["condition", "none", <><Link key="a" href={`${R}/a-gentle-detective`} style={link}>nowhere steeper than 1</Link></>]]}
        />

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>In a Wasserstein GAN, you forget the condition &ldquo;nowhere steeper than 1&rdquo;. What does the detective do?</>,
            options: ["Nothing changes", "It makes the points for real ones endlessly high and those for forged ones endlessly low", "It gets more careful"],
            answer: 1,
            explain: <>Without a limit, it can make the difference as large as it likes, simply by multiplying everything by a large number. Then it no longer measures anything.</>,
          }]}
        />

        <Backlinks items={[{ label: "KL divergence", href: "/learn/math-foundations/kl-divergence" }, { label: "Keeping the detective gentle", href: `${R}/a-gentle-detective` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans/one-trick", label: "Stuck on one trick" }} next={{ href: "/learn/gans/a-gentle-detective", label: "Keeping the detective gentle" }} />
    </article>
  );
}
