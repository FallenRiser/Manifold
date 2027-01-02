import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/practiceFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { LuckySeedLab } from "@/components/labs/LuckySeedLab";

export const metadata = {
  title: "The same result twice — Manifold",
  description:
    "Seeds, spread and honest comparisons: what a seed fixes and what it doesn't, how far 40 starts of the same network lie apart, how often a single run picks the worse of two networks, and how many runs you need.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.seeds as unknown as { A: number[]; B: number[] } & Record<string, number>;
const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
const sd = (a: number[]) => Math.sqrt(a.reduce((s, v) => s + (v - mean(a)) ** 2, 0) / (a.length - 1));
const codeSeed = `import torch
from torch import nn
from sklearn.datasets import load_digits

data = load_digits()
order = torch.randperm(1797, generator=torch.Generator().manual_seed(0))
x = torch.tensor(data.images / 16, dtype=torch.float32)[order]
y = torch.tensor(data.target)[order]
train_x, train_y, new_x, new_y = x[:1200], y[:1200], x[1200:], y[1200:]

def run(seed):
    torch.manual_seed(seed)                           # starting weights, dropout, the order of the batches
    model = nn.Sequential(nn.Flatten(), nn.Linear(64, 16), nn.ReLU(), nn.Linear(16, 10))
    optimiser = torch.optim.AdamW(model.parameters(), lr=0.003)
    for step in range(400):
        some = torch.randint(0, 1200, (32,))
        optimiser.zero_grad()
        nn.functional.cross_entropy(model(train_x[some]), train_y[some]).backward()
        optimiser.step()
    return (model(new_x).argmax(1) == new_y).float().mean().item()

print("seed 0, twice:  ", [f"{run(0):.4f}" for _ in range(2)])
results = torch.tensor([run(s) for s in range(8)])
print("seeds 0 to 7:   ", [f"{r:.1%}" for r in results.tolist()])
print(f"report this:     {results.mean():.1%} plus or minus {results.std():.1%}, 8 runs")`;
const outSeed = `seed 0, twice:   ['0.9347', '0.9347']
seeds 0 to 7:    ['93.5%', '93.6%', '94.0%', '94.1%', '93.6%', '92.8%', '94.1%', '94.0%']
report this:     93.7% plus or minus 0.4%, 8 runs`;

export default function TheSameTwicePage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>The same result twice</>}
        intro={<>Your new idea brings half a point. You run it again, and the half point is gone. Was it ever there?</>}
      />

      <div className="lesson">
        <h2>Where the dice are thrown</h2>
        <p>
          Training a network is full of chance: the starting weights, the order of the pictures, dropout, bending. None of it is <em>real</em> chance, though. A formula produces the numbers, and it starts from a <strong>seed</strong>. Same seed, same numbers, same network.
        </p>
        <CodeBlock fromScratch={codeSeed} />
        <CodeOutput>{outSeed}</CodeOutput>
        <p>
          So fix the seed while you&rsquo;re looking for a mistake. Then a change in the result comes from your change in the code, and not from the dice. That&rsquo;s what a seed is good for. It&rsquo;s <em>not</em> good for proving that something works.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Network A has 16 units, network B has 20. Averaged over 40 starts, B is a little better. You compare them with one run each. How often will A look at least as good?</>}
          options={["Hardly ever, B is better", "About 1 time in 10", "About 1 time in 3"]}
          nudge="Locked in. Draw a few comparisons in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Leave it at one run for each and press &ldquo;Draw again&rdquo; ten times. How often would you choose A? Then turn up the number of runs, until you&rsquo;d bet money on the result.</>}
          insight={<>With one run each, you miss the better network in about a third of the comparisons. With 5 runs it&rsquo;s still one in eight, with 20 one in a hundred. The two differ by {((mean(S.B) - mean(S.A)) * 100).toFixed(1)} points, and a single network varies by {(sd(S.A) * 100).toFixed(1)} from start to start. The difference you&rsquo;re looking for is smaller than the noise.</>}
        >
          <LuckySeedLab />
        </LabFrame>

        <h2>How many runs do you need?</h2>
        <p>
          You know the answer from <Link href="/learn/statistical-inference" style={link}>statistical inference</Link>. The mean of n runs still varies by <M>{String.raw`s/\sqrt n`}</M>. For a difference of two means, two of these come together:
        </p>
        <MathBlock>{String.raw`\text{noise of the difference} = \sqrt{\frac{s_A^2}{n} + \frac{s_B^2}{n}}`}</MathBlock>
        <p>
          For our two networks and n = 5: the roots of 0.93&sup2;/5 + 0.61&sup2;/5 give 0.50 points. The difference is 0.57. So it&rsquo;s about as large as its own noise, and that isn&rsquo;t enough. You want at least twice the noise, better three times. That would take about 20 runs.
        </p>
        <Facts
          head={["You see", "With", "Say"]}
          rows={[["a difference of 5 points", "3 runs each", "that’s real"], ["a difference of 1 point", "3 runs each", "perhaps. Five more, please"], ["a difference of 0.3 points", "1 run each", "that’s weather"]]}
        />

        <h2>What a seed doesn&rsquo;t fix</h2>
        <ul>
          <li><strong>Another machine.</strong> Sums of many numbers depend a little on their order, and other machines add in another order. The last digits differ, and training makes the difference grow. You&rsquo;ve seen that on the page <Link href="/learn/recurrent-networks/reader-and-writer" style={link}>A reader and a writer</Link>.</li>
          <li><strong>Graphics cards.</strong> Some operations there add in whatever order is fastest. <code>torch.use_deterministic_algorithms(True)</code> forbids that and costs speed.</li>
          <li><strong>Helpers of the loader.</strong> Each has its own dice. Give the loader a <code>generator</code>.</li>
          <li><strong>Other versions</strong> of PyTorch. Write down which one you used.</li>
        </ul>

        <h2>The oldest trick</h2>
        <p>
          &ldquo;We used seed 42&rdquo; sounds careful. But if somebody tried twenty seeds and reports the best, the result is pure luck. In our 40 starts of A, the best one had {share(Math.max(...S.A), 1)} and the mean was {share(mean(S.A), 1)}. The seed isn&rsquo;t a setting that you tune. Report the mean and the spread, and say how many runs there were.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>You compare two methods with the same five seeds each. Why can that be better than ten different seeds?</>,
            options: ["It isn’t", "The same starting luck hits both, so it cancels out in the difference", "Because five is a prime number"],
            answer: 1,
            explain: <>That&rsquo;s a <em>paired</em> comparison. You look at the five differences. It only helps if the same seed really means similar luck for both, for example the same order of batches. With networks of different sizes, the starting weights are different anyway.</>,
          }]}
        />

        <Backlinks items={[{ label: "Comparing two models", href: "/learn/statistical-inference" }, { label: "A fair race", href: "/learn/optimisation/a-fair-race" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/one-batch-first", label: "Learn one batch first" }} next={{ href: "/learn/deep-learning-in-practice/which-run", label: "Which run was that?" }} />
    </article>
  );
}
