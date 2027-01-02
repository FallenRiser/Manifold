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
  title: "Proving that it works — Manifold",
  description:
    "Five tests for an optimiser of your own: sanity, a tuned rival, fresh problems, switching the part off, and a problem without the fault. With a test bench in forty lines, and our second case as the candidate.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeProve = `def batch(rng, wild_share, truth, size=16):
    X = rng.normal(size=(size, 5))
    y = X @ truth + rng.normal(0, 0.5, size)
    wild = rng.random(size) < wild_share
    y[wild] += rng.normal(0, 50, wild.sum())
    return X, y

def distance(rule, step_size, seed, wild_share, steps=400):
    """Train once, and measure how far we end up from the truth."""
    rng = np.random.default_rng(seed)
    truth = rng.normal(size=5)
    w, m, s = np.zeros(5), np.zeros(5), np.zeros(5)
    for t in range(1, steps + 1):
        X, y = batch(rng, wild_share, truth)
        G = (X @ w - y)[:, None] * X
        if rule == "ours":
            G = G * np.minimum(1, 3 / np.linalg.norm(G, axis=1, keepdims=True))
        g = G.mean(axis=0)
        size = step_size * (1 - t / (steps + 1))
        if rule == "Adam":
            m, s = 0.9 * m + 0.1 * g, 0.999 * s + 0.001 * g ** 2
            g = (m / (1 - 0.9 ** t)) / (np.sqrt(s / (1 - 0.999 ** t)) + 1e-8)
        w = w - size * g
    return np.linalg.norm(w - truth)

grid = {
    "plain": [0.003, 0.01, 0.03, 0.1],
    "Adam": [0.01, 0.03, 0.1, 0.3],
    "ours": [0.01, 0.03, 0.1, 0.3],
}
for wild_share in [0.05, 0.0]:
    print("wild answers:", wild_share)
    scores = {}
    for rule in grid:
        # Tune on seeds 0 to 4, then judge on ten others.
        tuned = min(grid[rule], key=lambda a: np.mean(
            [distance(rule, a, seed, wild_share) for seed in range(5)]))
        scores[rule] = [
            distance(rule, tuned, seed, wild_share) for seed in range(10, 20)
        ]
        print(f"   {rule:5} step {tuned:4}   distance {np.mean(scores[rule]):.3f}")
    wins = sum(a < b for a, b in zip(scores["ours"], scores["Adam"]))
    print("   ours beats Adam on", wins, "of 10 fresh problems")`;
const outProve = `wild answers: 0.05
   plain step 0.03   distance 0.433
   Adam  step  0.1   distance 0.466
   ours  step  0.1   distance 0.029
   ours beats Adam on 10 of 10 fresh problems
wild answers: 0.0
   plain step 0.03   distance 0.020
   Adam  step 0.03   distance 0.038
   ours  step  0.1   distance 0.025
   ours beats Adam on 6 of 10 fresh problems`;

export default function ProvingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Proving that it works</>}
        intro={<>Your optimiser has just beaten Adam. Before you tell anybody: have you given Adam the same chance? And would it win again tomorrow, on other data?</>}
      />

      <div className="lesson">
        <h2>Five tests</h2>
        <Facts
          head={["Test", "The question", "It fails if"]}
          rows={[
            [<strong key="1">1. Sanity</strong>, "Does it get down in a simple bowl? Does it stay put when the slope is 0?", "there's a mistake in the code"],
            [<strong key="2">2. A tuned rival</strong>, "Does it beat Adam and plain descent at their best step sizes?", "you only beat a rival that wasn't trying"],
            [<strong key="3">3. Fresh problems</strong>, "Does it still win on data that you didn't use for tuning?", "you've tuned to luck"],
            [<strong key="4">4. Switch it off</strong>, "What if you take your new part out and leave the rest?", "something else did the work"],
            [<strong key="5">5. Without the fault</strong>, "What does it cost when there's nothing to repair?", "you'd have to know in advance when to use it"],
          ]}
        />
        <p>Most home-made optimisers fail test 2. Of those that pass it, many fail test 3. It&rsquo;s no shame. That&rsquo;s what the tests are for.</p>

        <h2>The bench</h2>
        <p>
          Here&rsquo;s the optimiser from <Link href={`${R}/case-wrong-labels`} style={link}>case 2</Link> on the test bench. Every rule is tuned on five problems and then judged on ten <em>others</em>. The first round has 5% wild answers, the second one has none.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>Ours beats Adam on wild data. How will it look on the ten clean problems?</>}
          options={["Ours wins there too", "About even", "Ours loses clearly"]}
          nudge="Locked in. It takes a few seconds to run."
        />

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeProve} />
        <CodeOutput>{outProve}</CodeOutput>
        <p>
          With wild answers it wins all ten fresh problems, and not by a little. If both were equally good, ten out of ten would be a coin landing on heads ten times in a row, about 1 in 1,000. On clean data, it&rsquo;s nearly even. That&rsquo;s the best result you can hope for in test 5: a repair that costs nothing where nothing is broken.
        </p>

        <h2>Test 4 comes for free here</h2>
        <p>
          &ldquo;Ours&rdquo; without its new part is plain descent, and that&rsquo;s in the table. So the whole gain comes from cutting each example. If your design changes two things, test each of them alone as well. Often one of the two does everything, and you can throw the other one out.
        </p>

        <h2>What to write down</h2>
        <ul>
          <li>The list of step sizes for <strong>every</strong> rival, and the best one of each. None may lie at the edge.</li>
          <li>The number of runs, and the spread.</li>
          <li>The cost: time for a step, extra memory.</li>
          <li><strong>Where it loses.</strong> If you haven&rsquo;t found such a place, you haven&rsquo;t looked for it. Try a problem without your fault, and one with another fault.</li>
        </ul>

        <Quiz
          accent={AMBER}
          quick
          questions={[{
            q: <>Your optimiser wins on 6 of 10 fresh problems. What do you write?</>,
            options: ["It’s better", "No difference found", "It’s worse"],
            answer: 1,
            explain: <>If the two were equally good, you&rsquo;d get 6 or more out of 10 in 38% of all cases. Take more problems, or accept that there&rsquo;s nothing there. Both are honest.</>,
          }]}
        />

        <Callout color={AMBER} title="Speed counts too">
          <p style={{ marginBottom: 0 }}>
            A rule that needs half the steps and takes three times as long for each has lost. Compare by the clock as well, on the machine where it will run. With ours, computing the slope of every example costs nothing in a linear model and a lot in a large network.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Two models, one test set", href: "/learn/statistical-inference/two-models-one-test-set" }, { label: "A fair race", href: "/learn/optimisation/a-fair-race" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/building-it", label: "Building it, in NumPy and in PyTorch" }} next={{ href: "/learn/optimisation/when-not-to", label: "When not to" }} />
    </article>
  );
}
