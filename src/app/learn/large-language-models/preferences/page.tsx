import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/llmFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { ChaseScoreLab } from "@/components/labs/ChaseScoreLab";

export const metadata = {
  title: "Learning from preferences — Manifold",
  description:
    "Reinforcement learning from human feedback: from pairs of answers to a learned score, and from the score to a better model. With an experiment in which the score climbs and climbs while the real quality falls, and the leash that prevents it.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const C = facts.chase as unknown as { n: number[] } & Record<string, { learned: number[]; true: number[] }>;
const best = (k: string) => C.n[C[k].true.indexOf(Math.max(...C[k].true))];
const codeScore = `import numpy as np

rng = np.random.default_rng(0)
# Each answer has three properties: right, long, friendly. What people want is hidden from the score.
wish = np.array([2.0, -0.5, 0.7])
A, B = rng.normal(size=(400, 3)), rng.normal(size=(400, 3))
liked_A = rng.random(400) < 1 / (1 + np.exp(-(A - B) @ wish))        # people aren't always of one mind

winner = np.where(liked_A[:, None], A, B)
loser = np.where(liked_A[:, None], B, A)

w = np.zeros(3)                                                     # the score: a weighted sum
for step in range(500):
    wrong = 1 / (1 + np.exp((winner - loser) @ w))                   # chance it gives to the loser
    w += 0.5 * ((winner - loser) * wrong[:, None]).mean(axis=0)
print("what people want: ", wish)
print("what it learned:  ", w.round(2))
print(f"right on the pairs: {((winner - loser) @ w > 0).mean():.0%}")`;
const outScore = `what people want:  [ 2.  -0.5  0.7]
what it learned:   [ 2.32 -0.53  0.83]
right on the pairs: 88%`;

export default function PreferencesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Learning from preferences</>}
        intro={<>You can&rsquo;t write the perfect answer. But if somebody shows you two, you know at once which one is better. That&rsquo;s enough to train a model.</>}
      />

      <div className="lesson">
        <h2>Judging is easier than writing</h2>
        <p>
          After the training with good examples, the model answers. But there are countless possible answers, and some are kinder, clearer or more honest than others. Writing the ideal answer to every question would be endless work. <em>Comparing</em> two answers takes a minute.
        </p>
        <p>So the model writes two answers to the same question, and a person clicks on the better one. Tens of thousands of times. Then come two steps.</p>

        <h2>Step 1: learn a score</h2>
        <p>
          A second network reads a question and an answer and gives a number, the <strong>reward</strong>. It&rsquo;s trained so that the preferred answer gets the higher number. The chance that A is preferred to B depends on the difference, just as in <Link href="/learn/logistic-regression" style={link}>logistic regression</Link>:
        </p>
        <MathBlock>{String.raw`P(A \succ B) = \frac{1}{1 + e^{-(r_A - r_B)}}\qquad L = -\log P(\text{winner} \succ \text{loser})`}</MathBlock>
        <CodeBlock setup={""} fromScratch={codeScore} />
        <CodeOutput>{outScore}</CodeOutput>
        <p>From nothing but clicks, it has found out what people want: right above all, not too long, a bit friendly. Chess players know the formula by the name of Elo.</p>

        <h2>Step 2: write what scores well</h2>
        <p>
          Now let the model write, have the score judge it, and change the model so that high scores become more likely. That&rsquo;s <Link href="/learn/learning" style={link}>reinforcement learning</Link>, with the score as the reward. Together, it&rsquo;s called <strong>RLHF</strong>, <em>reinforcement learning from human feedback</em>. A simple version needs no training at all: write n answers and take the one with the best score.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The score was learned from 5,000 pairs. You let it choose the best of n answers. How large should n be?</>}
          options={["As large as possible, the score only gets better", "There’s a best value, and beyond it the answers get worse", "n = 2 is enough, more changes nothing"]}
          nudge="Locked in. In the lab, I know the true quality, because I invented the world."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Turn up the number of answers and watch both lines. Where do they part? Then choose fewer or more pairs. Can a better score prevent it?</>}
          insight={<>Both climb together at first. The best point is at about {big(best("500"))} answers. After that, the score goes on rising, from 2.3 to 4, and the true quality falls, in the end below that of an answer picked at random. Even 5,000 pairs don&rsquo;t change that. The score has learned &ldquo;more of this is better&rdquo;, but not that there can be too much of it, because such extreme answers never came up in the pairs.</>}
        >
          <ChaseScoreLab />
        </LabFrame>

        <h2>A measure that becomes a goal</h2>
        <p>
          &ldquo;When a measure becomes a target, it ceases to be a good measure.&rdquo; This is known as <strong>Goodhart&rsquo;s law</strong>. If people like friendly answers, the score rewards friendliness, and the model turns into a flatterer. If they tend to click on the longer one, the answers get longer and longer. Models have learned to sound <em>convincing</em> instead of being right, because that&rsquo;s what got clicks.
        </p>
        <p>So the model gets a leash. It may look for a high score, but mustn&rsquo;t move too far away from the model it was before:</p>
        <MathBlock>{String.raw`\text{maximise}\quad \mathbb{E}\big[r(\text{answer})\big] - \beta\cdot \mathrm{KL}\big(\text{new model}\,\|\,\text{old model}\big)`}</MathBlock>
        <p>
          The <Link href="/learn/math-foundations/kl-divergence" style={link}>KL divergence</Link> measures how different the two are. &beta; is the length of the leash. In the lab, it corresponds to stopping at a small n.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>During training, the reward rises steadily. Is the model getting better?</>,
            options: ["Yes, that’s what the reward measures", "You only know if people compare new answers with old ones", "No, never"],
            answer: 1,
            explain: <>The rising line is the orange one in the lab. You don&rsquo;t see the green one during training. Only fresh judgements by people show it.</>,
          }]}
        />

        <Backlinks items={[{ label: "Learning by trial", href: "/learn/learning" }, { label: "Preferences without a referee", href: `${R}/without-a-referee` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/few-weights", label: "Changing few weights (LoRA)" }} next={{ href: "/learn/large-language-models/without-a-referee", label: "Preferences without a referee (DPO)" }} />
    </article>
  );
}
