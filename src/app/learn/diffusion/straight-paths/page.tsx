import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_MAKER_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/diffFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { StraightPathsLab } from "@/components/labs/StraightPathsLab";

export const metadata = {
  title: "Straight paths (flow matching) — Manifold",
  description:
    "Flow matching and rectified flow: a loss in three lines, why crossing straight lines turn into gentle bends, how it compares with diffusion at few steps, measured, and why both are the same family.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type S = { clear: number; far: number; distance: number }[];
const Q = facts.flow as unknown as { steps: number[]; straight: S; diffusion: S; "detour straight": number; "detour diffusion": number };
const codeFlow = `rng = np.random.default_rng(0)
data = lambda n: rng.choice([-1.0, 1.0], size=(n, 1)) + 0.05 * rng.normal(size=(n, 1))          # two heaps, at -1 and +1

W1, b1 = Tensor(rng.normal(size=(2, 64))), Tensor(np.zeros(64))
W2, b2 = Tensor(rng.normal(size=(64, 1)) * 0.1), Tensor(np.zeros(1))
speed = lambda x, t: tanh(Tensor(np.concatenate([x, 3 * t - 1.5], axis=1)) @ W1 + b1) @ W2 + b2

optimiser = Adam([W1, b1, W2, b2], step_size=0.01)
for step in range(3000):
    x, noise, t = data(128), rng.normal(size=(128, 1)), rng.random((128, 1))
    on_the_way = (1 - t) * noise + t * x                        # a place on the straight line
    wrong = speed(on_the_way, t) + (noise - x)                  # it should walk with the speed x - noise
    ((wrong * wrong).sum() * (1 / 128)).backward()
    optimiser.step()

start = rng.normal(size=(2000, 1))
for steps in [1, 2, 4, 20]:
    x = start.copy()
    for i in range(steps):
        x = x + speed(x, np.full((2000, 1), i / steps)).value / steps
    print(f"{steps:2} steps: close to a heap {(np.abs(np.abs(x) - 1) < 0.2).mean():4.0%},  spread {x.std():.2f}")`;
const outFlow = ` 1 steps: close to a heap   0%,  spread 0.20
 2 steps: close to a heap  49%,  spread 0.74
 4 steps: close to a heap  89%,  spread 0.98
20 steps: close to a heap  96%,  spread 1.01`;

export default function StraightPathsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>Straight paths (flow matching)</>}
        intro={<>All that business with ruin, schedules and roots. What if you simply drew a straight line from each noise point to a data point, and taught a network to walk along it?</>}
      />

      <div className="lesson">
        <h2>The loss in three lines</h2>
        <p>Take a noise point &epsilon; and a data point x, quite at random, with no relation between them. Connect them with a straight line and let time run from 0 (noise) to 1 (data):</p>
        <MathBlock>{String.raw`x_t = (1-t)\,\varepsilon + t\,x`}</MathBlock>
        <p>Whoever walks along this line at an even pace has the speed <M>{String.raw`x - \varepsilon`}</M> all the time. That&rsquo;s what the network should say, if you show it a place on the way and the time:</p>
        <MathBlock>{String.raw`L = \mathbb E\,\big\|\,v_\theta(x_t, t) - (x - \varepsilon)\,\big\|^2`}</MathBlock>
        <p>For drawing, roll a noise point and walk where the network points: <M>{String.raw`x \leftarrow x + \tfrac{1}{n}\,v_\theta(x, t)`}</M>, n times. No roots, no schedule, no products. It&rsquo;s called <strong>flow matching</strong> or <em>rectified flow</em>, and by now many large picture models are trained like that.</p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>All training lines are dead straight. Are the paths that the finished network walks straight as well?</>}
          options={["Yes, that’s how it was trained", "Mostly nearly, but not quite: where lines cross, it learns their mean, and that bends the path", "No, they’re even more crooked than in diffusion"]}
          nudge="Locked in. The lab measures the detour."
        />

        <h2>Lines that cross</h2>
        <p>
          At one and the same place, many lines pass through: one on its way to the top left, one to the right. The network sees only the place and has a <em>single</em> answer. With a squared error, that&rsquo;s the <strong>mean</strong> of all the directions there. So at the start, the speed points to the middle of the data. As you go on, some goals drop out, the mean moves, and the path bends towards one of them.
        </p>
        <p>
          The remarkable thing: although every single path is different from the training lines, <strong>all together</strong> they carry the noise cloud exactly onto the data cloud. At each time, the same crowd passes each place.
        </p>
        <Proof color={VIOLET} title="why the mean is enough">
          <p>Imagine the points as a crowd with density <M>{"p_t(x)"}</M>. How the density changes at a place depends only on the <em>flow</em> there, so density times mean speed: <M>{String.raw`\partial_t p_t = -\nabla\cdot(p_t\,\bar v_t)`}</M>. This is the law that nobody gets lost. Whether some go left and others right doesn&rsquo;t show up in it, only the mean <M>{String.raw`\bar v_t(x) = \mathbb E[x-\varepsilon \mid x_t = x]`}</M>.</p>
          <p>So if everybody walks at the mean speed of their place, then the crowd has the same density at every time as if everybody had walked along their own line. And the mean is what a squared error learns.</p>
        </Proof>

        <LabFrame
          accent={VIOLET}
          tryThis={<>Compare the two networks at 1, 2, 4 and 8 steps. Which one gets more points into the clusters? Then set both to 40 steps and compare the shape of the paths and the number &ldquo;detour&rdquo;.</>}
          insight={<>With few steps, the network trained on straight lines wins by far. But its paths aren&rsquo;t straighter. At 40 steps, the detour is {Q["detour straight"].toFixed(2)} for it and {Q["detour diffusion"].toFixed(2)} for diffusion. Its paths first head for the middle of the ring, where there&rsquo;s no data, and only then bend outwards. That&rsquo;s the mean of crossing lines from above, at its strongest, because the middle of a ring is empty. So here, it isn&rsquo;t straight paths that make few steps work.</>}
        >
          <StraightPathsLab />
        </LabFrame>

        <CodeBlock setup={ENGINE_MAKER_SETUP} fromScratch={codeFlow} />
        <CodeOutput>{outFlow}</CodeOutput>

        <h2>Measured on digits</h2>
        <Facts
          head={["Steps", "Straight paths: recognised", "Diffusion: recognised", "Straight paths: distance", "Diffusion: distance"]}
          nums={[1, 2, 3, 4]}
          rows={Q.steps.map((n, i) => [String(n), share(Q.straight[i].clear), share(Q.diffusion[i].clear), Q.straight[i].far.toFixed(1), Q.diffusion[i].far.toFixed(1)])}
        />
        <p>
          On digits, the straight lines win at every number of steps: {share(Q.straight[0].clear)} clearly recognised after a single step, where diffusion gets {share(Q.diffusion[0].clear)}, and {share(Q.straight[5].clear)} against {share(Q.diffusion[5].clear)} after 50. The distance to real digits falls to {Q.straight[5].far.toFixed(2)}, against {Q.diffusion[5].far.toFixed(2)}. One more detail: with 2 steps, its digits lie closer to the training digits than new real ones do ({Q.straight[1].distance.toFixed(2)} of the usual distance). With more steps, they move away to about the usual distance. Few steps draw safe, typical digits.
        </p>

        <h2>Is that something new?</h2>
        <p>
          Not really. Compare: <M>{String.raw`x_t = \sqrt{\bar\alpha}\,x + \sqrt{1-\bar\alpha}\,\varepsilon`}</M> and <M>{String.raw`x_t = t\,x + (1-t)\,\varepsilon`}</M>. Both are a mixture of picture and noise, only with a different recipe. And whoever knows the speed can work out the noise from it. So flow matching is diffusion with a particular schedule and a particular target. The advantage is that it&rsquo;s easier to explain, that there&rsquo;s less to get wrong, and that its paths are easy to walk with few steps.
        </p>
        <p>You can even make the paths straighter. Let the finished model turn 100,000 noise points into pictures, and train a new model with <em>these</em> pairs. Now the lines hardly cross any more, because each noise point has its own picture. After that, one or two steps are often enough.</p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Noise point &epsilon; = 2, data point x = &minus;1. Where are you at t = 0.25, and which speed should the network say?</>,
            options: ["At 1.25, speed −3", "At −0.25, speed 3", "At 1.25, speed 3"],
            answer: 0,
            explain: <>0.75 &middot; 2 + 0.25 &middot; (&minus;1) = 1.25. The speed is x &minus; &epsilon; = &minus;3, all the way along.</>,
          }]}
        />

        <Backlinks items={[{ label: "Fewer steps", href: `${R}/fewer-steps` }, { label: "Conditional expectation", href: "/learn/math-foundations/conditional-expectation" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/fill-the-hole", label: "Fill the hole" }} next={{ href: "/learn/diffusion/stretching", label: "Stretching a bell curve (normalising flows)" }} />
    </article>
  );
}
