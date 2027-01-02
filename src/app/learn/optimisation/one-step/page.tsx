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
  title: "One step: which way and how far — Manifold",
  description:
    "Minus the gradient is the steepest way down from where you stand, and it's only true for a tiny step. Why the first step in a narrow valley points 63 degrees away from the goal, and what the step size really means.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeOne = `here = np.array([-2.6, 1.0])
slope = valley_slope(here)
print("slope here:        ", slope)

# Which way is steepest? Try 360 directions, all with the same tiny step.
angles = np.radians(np.arange(360))
drops = []
for a in angles:
    direction = np.array([np.cos(a), np.sin(a)])
    drops.append(valley(here) - valley(here + 0.001 * direction))
best = angles[np.argmax(drops)]
print("steepest way down: ", np.round([np.cos(best), np.sin(best)], 2))
print("minus the slope:   ", np.round(-slope / np.linalg.norm(slope), 2))

# And which way would lead straight to the lowest point?
print("straight to goal:  ", np.round(-here / np.linalg.norm(here), 2))`;
const outOne = `slope here:         [-2.6 25. ]
steepest way down:  [ 0.1  -0.99]
minus the slope:    [ 0.1  -0.99]
straight to goal:   [ 0.93 -0.36]`;

export default function OneStepPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Beginner"]}
        title={<>One step: which way and how far</>}
        intro={<>Standing on a slope in the fog, you know one thing: which way is down <em>right here</em>. That&rsquo;s less than it sounds. It may point nearly sideways from where you want to go.</>}
      />

      <div className="lesson">
        <h2>The slope is a list of small answers</h2>
        <p>
          For each weight, ask: if I push this one up a tiny bit and leave the others alone, how fast does the loss rise? The answers, one for each weight, are the <strong>gradient</strong>. A positive number means that pushing up makes it worse, so push down. That gives the rule
        </p>
        <MathBlock>{r`w \leftarrow w - \eta\,\nabla L(w)`}</MathBlock>
        <p>
          with the <strong>step size</strong> <M>{r`\eta`}</M>, also called the learning rate. Read it aloud: new weights are old weights, minus a bit of the slope.
        </p>

        <h2>Which way</h2>
        <p>
          Of all directions, minus the gradient is the one in which the loss falls fastest. (The <Link href="/learn/math-foundations/gradients" style={link}>page on gradients</Link> shows why.) But notice the two small words that go with it: <em>right here</em>. The slope says nothing about where the lowest point is. It only describes the ground under your feet.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>In the round bowl, the first step points straight at the lowest point. In the narrow valley, where the walls are 25 times as steep as the floor, how far off is it?</>}
          options={["It points there too", "About 10 degrees off", "More than 60 degrees off"]}
          nudge="Locked in. Take a single step in both landscapes and look."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Go to the bowl and set &ldquo;steps taken&rdquo; to 1, then to 5. Do the same in the valley. Where does the first step go, and what do the next ones do?</>}
          insight={<>In the bowl every step points at the middle. In the valley the first step goes almost straight to the nearest point of the floor, 63 degrees away from the direction of the goal. Only when the steep part is used up does the path turn and creep along the floor. The steepest way down isn&rsquo;t the shortest way there.</>}
        >
          <DescentLab lands={["bowl", "valley"]} opts={["sgd"]} rate={0.03} steps={40} rates={[0.005, 0.07]} />
        </LabFrame>

        <h2>How far</h2>
        <p>
          The length of a step is step size <em>times</em> slope. That&rsquo;s practical. On a steep wall you take big steps, and near the bottom, where it gets flat, they shrink by themselves. With the slope at exactly 0 you stop.
        </p>
        <p>
          But it also means that the step size isn&rsquo;t a distance. It&rsquo;s a factor. If somebody multiplies the loss by 1,000, for example by measuring in grams and not in kilograms, all slopes become 1,000 times as large, and the same step size suddenly makes steps that are 1,000 times as long. So there&rsquo;s no step size that&rsquo;s good in
          general. It always belongs to a loss, a model and its units.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeOne} />
        <CodeOutput>{outOne}</CodeOutput>
        <p>
          The program tries 360 directions and finds what the formula says. It also shows the catch: the steepest way is almost straight down the wall, and the goal lies mostly to the right.
        </p>

        <Callout color={AMBER} title="Why not simply look around?">
          <p style={{ marginBottom: 0 }}>
            Trying directions works with two weights. With a million, you&rsquo;d have to compute the loss a million times to learn what one gradient tells you at once. That the gradient of a whole network costs only about as much as a few forward passes is what makes training possible at all. That trick is <Link href="/learn/backpropagation/why-it-is-cheap" style={link}>backpropagation</Link>.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation", label: "What an optimiser does" }} next={{ href: "/learn/optimisation/step-size", label: "Too short, too long, and the edge between" }} />
    </article>
  );
}
