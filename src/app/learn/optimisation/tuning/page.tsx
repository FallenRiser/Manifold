import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Tuning with ten tries — Manifold",
  description:
    "The step size first, and by factors, never in even steps. Then the length of training, then the rest. Which knobs matter for each optimiser, how to spend ten trainings, and when to stop.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeTune = `def result(step_size, momentum=0.9, steps=300):
    """Height in the valley after a short training. Smaller is better."""
    w, speed = np.array([-2.6, 1.0]), np.zeros(2)
    for _ in range(steps):
        speed = momentum * speed - step_size * valley_slope(w)
        w = w + speed
        if np.abs(w).max() > 1e6:
            return np.inf
    return valley(w)

evenly = np.linspace(0.0001, 1, 10)
by_factors = np.geomspace(0.0001, 1, 10)

for name, tries in [("evenly spaced", evenly), ("by factors   ", by_factors)]:
    scores = [result(size) for size in tries]
    alive = sum(np.isfinite(s) for s in scores)
    best = tries[int(np.argmin(scores))]
    print(f"{name}: {alive} of 10 survive, best at {best:.4f} with height {min(scores):.1e}")`;
const outTune = `evenly spaced: 2 of 10 survive, best at 0.1112 with height 1.2e-13
by factors   : 8 of 10 survive, best at 0.0167 with height 2.2e-14`;

export default function TuningPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Tuning with ten tries</>}
        intro={<>You have a dozen knobs and time for ten trainings. Most people spend the ten on the wrong knob. Here&rsquo;s the order that has earned its keep.</>}
      />

      <div className="lesson">
        <h2>One knob matters more than all the others</h2>
        <p>
          It&rsquo;s the step size. In the <Link href={`${R}/a-fair-race`} style={link}>fair race</Link>, a wrong step size turned every optimiser into a failure, and the choice of the optimiser hardly mattered on the easy network. So if you can only tune one thing, tune that.
        </p>

        <h2>Go by factors</h2>
        <PredictPrompt
          accent={AMBER}
          prompt={<>You want to try ten step sizes between 0.0001 and 1. One list has even steps: 0.0001, 0.11, 0.22, and so on. The other one multiplies: 0.0001, 0.0003, 0.0008, and so on. How many of the ten survive in the valley, with momentum?</>}
          options={["About the same for both", "2 with even steps, 7 or 8 with factors", "8 with even steps, 2 with factors"]}
          nudge="Locked in. The code runs both lists."
        />
        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeTune} />
        <CodeOutput>{outTune}</CodeOutput>
        <p>
          With even steps, nine of the ten values lie above 0.1. You&rsquo;ve looked at one end of the range ten times and hardly at the other. What counts for a step size is the <em>ratio</em>: from 0.001 to 0.003 is as big a change as from 0.1 to 0.3. So multiply, by 3 or by 10. The same goes for weight decay, and for <em>one minus</em> the momentum: 0.9, 0.97, 0.99.
        </p>

        <h2>Ten tries, spent wisely</h2>
        <ol>
          <li><strong>Tries 1 to 4: short runs, step size only.</strong> A tenth of the full length, factors of 10, for example 0.0001, 0.001, 0.01, 0.1. You&rsquo;re looking for the place where it breaks.</li>
          <li><strong>Tries 5 and 6: closer.</strong> The best value so far, times 3 and divided by 3.</li>
          <li><strong>Try 7: the full length</strong>, with warm-up and cooling. Because of the cooling, take the best step size, or one that&rsquo;s a little larger.</li>
          <li><strong>Tries 8 and 9: the one other knob</strong> that fits your fault. Weight decay if new data is much worse than training data. Clipping if there are spikes.</li>
          <li><strong>Try 10: the best setting again, with another start.</strong> If the result differs a lot, you&rsquo;ve tuned to luck.</li>
        </ol>

        <h2>Which knobs are worth it?</h2>
        <Facts
          head={["Optimiser", "Tune first", "Then, if at all", "Leave alone"]}
          rows={[
            ["SGD with momentum", "step size", "weight decay, schedule", "momentum 0.9"],
            ["Adam, AdamW", "step size", "weight decay, warm-up", "0.9, and the tiny number"],
            ["AdamW, slopes that are rarely important", "step size", "how fast the squares fade, 0.99 to 0.9999", ""],
            ["AdaGrad", "step size", "", "everything else"],
            ["L-BFGS", "nothing", "how many steps it remembers", ""],
          ]}
        />

        <Quiz
          accent={AMBER}
          quick
          questions={[{
            q: <>The best of your step sizes is the smallest on your list. What do you do?</>,
            options: ["Take it, it’s the best", "Extend the list downwards", "Try another optimiser"],
            answer: 1,
            explain: <>If the best value lies at the edge, the real best may lie beyond it. That&rsquo;s the most common mistake in comparisons as well: a rival whose best value stood at the end of its list was never really tuned.</>,
          }]}
        />

        <Callout color={AMBER} title="Judge on the validation set">
          <p style={{ marginBottom: 0 }}>
            Ten tries are ten chances to be lucky. If you choose by the <em>test</em> set, its number is too good afterwards. Choose on validation data, and look at the test set once, at the very end. The page on the <Link href="/learn/model-selection/the-selection-trap" style={link}>selection trap</Link> shows how large the mistake gets.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Many comparisons", href: "/learn/statistical-inference/many-comparisons" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/which-one-when", label: "Which one, when" }} next={{ href: "/learn/optimisation/start-from-the-fault", label: "Start from the fault" }} />
    </article>
  );
}
