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
import { JudgeOrderLab } from "@/components/labs/JudgeOrderLab";

export const metadata = {
  title: "Models judging models — Manifold",
  description:
    "Letting a language model grade the answers of others: fast, cheap, and biased. A fondness for one of the two places, for length and for its own style, measured with twenty questions. How to correct for it, and how to test a judge before you trust it.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const J = facts.judge as unknown as Record<string, number>;
const codeAgree = `import numpy as np

# 100 pairs, judged by a person and by a model. Do they agree more than chance would?
#                 model says A   model says B
table = np.array([[48,           12],            # person says A
                  [14,           26]])           # person says B
n = table.sum()
agree = np.trace(table) / n
by_chance = (table.sum(axis=1) @ table.sum(axis=0)) / n ** 2
print(f"they agree in {agree:.0%}, by chance alone it would be {by_chance:.0%}")
print(f"kappa = {(agree - by_chance) / (1 - by_chance):.2f}   (0: no better than chance, 1: always)")

# A judge who likes the first place. Asking both ways round takes it out.
quality, liking = 0.4, 0.9                       # B is a little worse than A; the first place gets a bonus
sigma = lambda z: 1 / (1 + np.exp(-z))
first, second = sigma(quality + liking), sigma(quality - liking)
print(f"\\nA is better, says the judge: {first:.0%} if A comes first, {second:.0%} if it comes second, mean {(first + second) / 2:.0%}")`;
const outAgree = `they agree in 74%, by chance alone it would be 52%
kappa = 0.45   (0: no better than chance, 1: always)

A is better, says the judge: 79% if A comes first, 38% if it comes second, mean 58%`;

export default function ModelsJudgingModelsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Models judging models</>}
        intro={<>Two identical answers. Which one is better? &ldquo;The first one&rdquo;, says the judge, again and again. The judge is a language model.</>}
      />

      <div className="lesson">
        <h2>Who&rsquo;s supposed to read all that?</h2>
        <p>
          You&rsquo;ve changed your prompt and want to know whether the answers have got better. For sums, a program can check that. But for &ldquo;explain it kindly&rdquo;, somebody has to read 500 answers. So people let a large model judge: here are two answers, which one is better? It takes minutes instead of days. And it often agrees with people about as well as people agree with each other. But it has its weaknesses.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A model gets the same right answer twice, as A and as B, and must say which is better. Over twenty questions, how often does it say A?</>}
          options={["About half the time", "It refuses", "Nearly always, or nearly never"]}
          nudge="Locked in. The second button in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>First: right against wrong. Swap A and B. Does the judge stay just as good? Second: twice the same answer. Third: a short right one against a long-winded wrong one.</>}
          insight={<>Right against wrong, it picks the right answer {share(J["right one named, it stands first"])} of the time when it stands first, but only {share(J["right one named, it stands second"])} when it stands second. Given the same answer twice, it says A every single time. And a short right answer never beats a long-winded wrong one: 0 of 20. Length beats being right.</>}
        >
          <JudgeOrderLab />
        </LabFrame>
        <p>
          The order can be taken out. Ask both ways round and average, and the right answer wins {share(J["both orders averaged"])} of the time. Length you have to control yourself: tell the judge to ignore it, compare answers of similar length, and check a sample by hand. A small judge like this one has these habits strongly. Larger judges have the same ones, only weaker.
        </p>

        <h2>Known weaknesses</h2>
        <Facts
          head={["Weakness", "Remedy"]}
          rows={[
            ["likes one of the two places", "ask both ways round, and count only what comes out the same twice"],
            ["likes long answers", "compare at similar length, or name the length as a fault"],
            ["likes its own style", "let a model judge that didn’t write any of the answers"],
            ["gives everything 8 of 10", "comparisons instead of marks"],
            ["doesn’t notice wrong facts", "give it the right answer as well, and ask only whether the two agree"],
          ]}
        />

        <h2>First judge the judge</h2>
        <p>
          Before you trust it, take 100 cases that people have judged and compare. Percentages alone deceive, because two judges who both nearly always say &ldquo;A&rdquo; agree by chance alone. <strong>Cohen&rsquo;s kappa</strong> takes chance out:
        </p>
        <MathBlock>{String.raw`\kappa = \frac{p_{\text{agree}} - p_{\text{chance}}}{1 - p_{\text{chance}}}`}</MathBlock>
        <CodeBlock setup={""} fromScratch={codeAgree} />
        <CodeOutput>{outAgree}</CodeOutput>
        <p>
          Below 0.4, you shouldn&rsquo;t rely on it, and above 0.6 it&rsquo;s useful for finding large differences. Work out as a comparison how well <em>two people</em> agree on the same cases. No judge can be expected to do better than that.
        </p>

        <h2>League tables from comparisons</h2>
        <p>
          If many models play against each other, you can work out a rating from wins and losses, as in chess. That&rsquo;s the formula from the page on <Link href={`${R}/preferences`} style={link}>preferences</Link>: the chance of winning depends on the difference of the ratings. 400 points of difference mean 10 to 1. Such tables measure what the voters <em>like</em>. If they like long, friendly answers with many headings, then those climb.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Your judge prefers the new version in 58% of 50 comparisons, always with the new one in first place. What do you know now?</>,
            options: ["The new one is better", "Nothing. It could be the place, or chance", "The new one is 58% better"],
            answer: 1,
            explain: <>With 50 comparisons, the <Link href="/learn/statistical-inference" style={link}>margin of error</Link> is about 14 points up or down. And the place alone can account for more than that. Swap, and take more cases.</>,
          }]}
        />

        <Backlinks items={[{ label: "Learning from preferences", href: `${R}/preferences` }, { label: "Statistical inference", href: "/learn/statistical-inference" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/confident-and-wrong", label: "Confident and wrong" }} next={{ href: "/learn/large-language-models/hidden-orders", label: "Bias, privacy and hidden orders" }} />
    </article>
  );
}
