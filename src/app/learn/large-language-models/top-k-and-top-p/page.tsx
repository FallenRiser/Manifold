import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { CutTheTailLab } from "@/components/labs/CutTheTailLab";

export const metadata = {
  title: "Top-k and top-p — Manifold",
  description:
    "Cutting off the long tail of unlikely words before drawing: a fixed number of words, a fixed share, or a share of the leader. Why the tail does harm although each word in it is rare, and why top-p follows the situation.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeTail = `import numpy as np

rng = np.random.default_rng(0)
head = np.array([0.30, 0.20, 0.15, 0.10, 0.08, 0.05, 0.02])           # seven sensible words, 90%
tail = np.full(100_000, 0.10 / 100_000)                               # nonsense: one in a million each
odds = np.concatenate([head, tail])

def top_k(p, k):
    q = np.where(p >= np.sort(p)[-k], p, 0)
    return q / q.sum()

def top_p(p, share):
    order = np.argsort(-p)
    before = np.cumsum(p[order]) - p[order]                            # what the words ahead of it have already
    q = np.zeros_like(p)
    q[order[before < share]] = p[order[before < share]]
    return q / q.sum()

n = 50                                                                # a paragraph of 50 words
for name, p in [("no cut", odds), ("top-k, k = 5", top_k(odds, 5)), ("top-p, p = 0.85", top_p(odds, 0.85))]:
    nonsense = p[7:].sum()
    print(f"{name:16} words left {np.count_nonzero(p):7,}   paragraph without nonsense {(1 - nonsense) ** n:.1%}")`;
const outTail = `no cut           words left 100,007   paragraph without nonsense 0.5%
top-k, k = 5     words left       5   paragraph without nonsense 100.0%
top-p, p = 0.85  words left       6   paragraph without nonsense 100.0%`;

export default function TopKAndTopPPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Core idea"]}
        title={<>Top-k and top-p</>}
        intro={<>A hundred thousand words, each with a chance of one in a million. Together, they come up in every tenth word. And one of them is enough to derail a text.</>}
      />

      <div className="lesson">
        <h2>The tail</h2>
        <p>
          A model gives every word a chance above 0, even the silliest. Each of them is tiny. But there are very many, and tiny times very many isn&rsquo;t tiny any more. If the tail has 10% altogether, then every tenth word comes from it. In a paragraph with 50 words, that&rsquo;s five. And after a nonsense word, the model tries to make sense of it, and off it goes.
        </p>
        <CodeBlock setup={""} fromScratch={codeTail} />
        <CodeOutput>{outTail}</CodeOutput>
        <p>So cut the tail off, set the chances of the rest so that they add up to 1 again, and only then draw. The question is where to cut.</p>

        <h2>Two ways to cut</h2>
        <ul>
          <li><strong>Top-k</strong> keeps the k likeliest words. Simple. But is k = 5 many or few? That depends on the place.</li>
          <li><strong>Top-p</strong>, also called <em>nucleus sampling</em>, goes down the list from the top until the chances add up to p, and cuts there. If one word has 95%, it stays alone. If a hundred words share the chances, a hundred stay.</li>
        </ul>

        <PredictPrompt
          accent={BLUE}
          prompt={<>After &ldquo;To be or not to&rdquo;, the model gives <em>be</em> a chance of 98%. You use top-k with k = 5. What does that let in?</>}
          options={["Nothing bad, be comes anyway", "Four words with less than 1% together, which don’t belong here", "Nothing, k = 5 cuts there too"]}
          nudge="Locked in. The lab shows three places at once."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Set k to 5 and compare the three places. For which one is it too many, for which too few? Then switch to top-p with 0.5. How many words stay now at each place?</>}
          insight={<>With k = 5, <em>be</em> gets four useless companions, and the favourite animal loses most of the good candidates: five words have only 21% together. With p = 0.5, one word stays for <em>be</em>, 9 stay for the cup, and for the animal all twenty shown aren&rsquo;t even enough. The cut follows how sure the model is.</>}
        >
          <CutTheTailLab />
        </LabFrame>

        <h2>A third way</h2>
        <p>
          Newer programs often use <strong>min-p</strong>: keep each word whose chance is at least a certain share of the favourite&rsquo;s, for example 5%. If the favourite has 90%, everything below 4.5% goes. If it has only 6%, everything above 0.3% may stay. That follows the situation as well, and it holds up better at high temperatures, when the tail gets fat.
        </p>
        <Facts
          head={["", "Fixed", "Follows the situation"]}
          rows={[["top-k", "how many words", "no"], ["top-p", "how much chance altogether", "yes"], ["min-p", "how far below the favourite", "yes"]]}
        />

        <h2>In which order?</h2>
        <p>
          Usually temperature first, then the cut. That makes a difference. With a high temperature, the tail rises, and top-p then has to let in more words. If you turn both up, you get nonsense twice over. So turn <em>one</em> of the two. A good beginning is temperature 1 with top-p 0.9, or temperature 0.7 without a cut.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>The chances are 0.5, 0.2, 0.15, 0.1 and 0.05. Top-p with p = 0.8. Which words stay, and what chance does the first one get?</>,
            options: ["The first two, 71%", "The first three, 59%", "The first four, 53%"],
            answer: 1,
            explain: <>0.5 and 0.2 are 0.7, that isn&rsquo;t enough yet. With 0.15 it&rsquo;s 0.85, and that reaches 0.8. Three words stay, and 0.5 : 0.85 = 0.59.</>,
          }]}
        />

        <Backlinks items={[{ label: "Temperature", href: `${R}/temperature` }, { label: "Sampling by hand", href: `${R}/sampling-by-hand` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/temperature", label: "Temperature" }} next={{ href: "/learn/large-language-models/why-likely-is-dull", label: "Why the likeliest text is dull" }} />
    </article>
  );
}
