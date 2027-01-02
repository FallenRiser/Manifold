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
import { ThinkFirstLab } from "@/components/labs/ThinkFirstLab";

export const metadata = {
  title: "Thinking before answering — Manifold",
  description:
    "Chain of thought: why a model that writes down its steps solves more, measured on sums with two and four steps. What the written steps are for a machine that has only one pass for each word, models trained to think, and why the written reasons aren't always the real ones.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const T = facts.think as unknown as Record<string, { straight: number; "step by step": number; "words written": number }>;
const codeSteps = `import numpy as np

# A machine that gets one small step right nearly always, but can only do ONE step at a time.
rng = np.random.default_rng(0)

def one_step(a, b, sign):
    right = a + b if sign == "+" else a - b
    return right if rng.random() < 0.97 else right + rng.integers(1, 4)

def in_writing(numbers, signs):
    total = numbers[0]                                   # what has been written down so far
    for n, s in zip(numbers[1:], signs):
        total = one_step(total, n, s)                    # each step reads the last result from the paper
    return total

def at_once(numbers, signs):                             # one step only: it can use two of the numbers
    return one_step(numbers[0], numbers[1], signs[0])

for steps in [1, 2, 4, 8]:
    good = [0, 0]
    for _ in range(4000):
        n, s = rng.integers(1, 50, steps + 1), rng.choice(["+", "-"], steps)
        want = n[0] + sum(k if t == "+" else -k for k, t in zip(n[1:], s))
        good[0] += at_once(n, s) == want; good[1] += in_writing(n, s) == want
    print(f"{steps} steps: at once {good[0] / 4000:4.0%}   in writing {good[1] / 4000:4.0%}   (0.97 to the power of {steps} = {0.97 ** steps:.0%})")`;
const outSteps = `1 steps: at once  97%   in writing  97%   (0.97 to the power of 1 = 97%)
2 steps: at once   0%   in writing  94%   (0.97 to the power of 2 = 94%)
4 steps: at once   1%   in writing  88%   (0.97 to the power of 4 = 89%)
8 steps: at once   1%   in writing  78%   (0.97 to the power of 8 = 78%)`;

export default function ThinkingFirstPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Thinking before answering</>}
        intro={<>The same model, the same sum. If it answers at once, it&rsquo;s wrong. If it may write down the way first, it&rsquo;s right. It didn&rsquo;t get any cleverer in between.</>}
      />

      <div className="lesson">
        <h2>One pass for each word</h2>
        <p>
          What&rsquo;s 17 times 24? You don&rsquo;t say it at once. You think: 340 and 68, 408. A model gets exactly <strong>one pass</strong> through its layers for each word it writes. If it has to write the answer immediately, the whole calculation must fit into this one pass. For harder tasks, it doesn&rsquo;t.
        </p>
        <p>
          But if it writes down a first step, that step then stands in the text. For the next word, it can read it. So with each word it writes, it gets another pass <em>and</em> a longer note. The text is its scrap paper. This is called <strong>chain of thought</strong>.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A sum in words with four steps, 40 times with different numbers. Our small model has to answer with the number only. How many does it get right?</>}
          options={["Nearly none", "About half", "Most of them"]}
          nudge="Locked in. Then let it write down the way."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Read the question and the quick answer. Then let it write down the way first, and check each line. After that, compare sums with two and with four steps. Where does the writing help more?</>}
          insight={<>At once, the model gets almost nothing: {share(T["two steps"].straight, 1)} with two steps, {share(T["four steps"].straight)} with four. In the example, its quick answer isn&rsquo;t even a number: &ldquo;120 + 14 &minus; 50 =&rdquo;. Written out, two steps go up to {share(T["two steps"]["step by step"], 1)}. With four steps, writing helps far less: {share(T["four steps"]["step by step"], 1)}. Every line it writes can hold a mistake, and with more lines, one of them more often does.</>}
        >
          <ThinkFirstLab />
        </LabFrame>

        <Facts
          head={["40 sums each", "at once", "in writing first", "words written"]}
          nums={[1, 2, 3]}
          rows={["two steps", "four steps"].map((k) => [k, share(T[k].straight), share(T[k]["step by step"]), Math.round(T[k]["words written"])])}
        />
        <p>
          So for two steps, writing it down turned nearly nothing into nearly everything, at a price: about {Math.round(T["two steps"]["words written"])} words instead of one number, and about {Math.round(T["four steps"]["words written"])} for four steps. That&rsquo;s the trade of chain of thought: more passes cost time and money. And it doesn&rsquo;t make a small model good at long sums. With four steps, two of three answers are still wrong.
        </p>

        <h2>Why it works, and where it stops</h2>
        <p>You can rebuild it with a machine that manages a single step in 97% of the cases, and only one step at a time:</p>
        <CodeBlock setup={""} fromScratch={codeSteps} />
        <CodeOutput>{outSteps}</CodeOutput>
        <p>
          Without paper, it fails at every task that has more than one step. With paper, it can do all of them. But the small mistakes multiply: <M>{String.raw`0.97^{8} = 0.78`}</M>. So long chains need <em>checking</em>. You can let the model solve a task five times and take the most frequent answer. Or let it work out the test for its own result.
        </p>

        <h2>Models trained to think</h2>
        <p>
          At first, people simply wrote &ldquo;think step by step&rdquo; into the prompt. Today there are models that were <em>trained</em> for it. They get tasks whose solution can be checked, such as maths and programs. They write long drafts, and whatever leads to the right result is reinforced. That&rsquo;s <Link href={`${R}/preferences`} style={link}>learning with a score</Link>, only that this score can&rsquo;t be fooled so easily, because 408 is right or wrong. On the way, the models learned to stop, to doubt and to begin again.
        </p>
        <Facts
          head={["Thinking first pays off for", "It’s a waste for"]}
          rows={[["sums, logic, planning, program code", "looking something up"], ["tasks with several conditions at once", "“what’s the capital of …”"], ["when you want to follow the way", "texts for reading, small talk"], ["when a mistake is expensive", "when an answer is needed at once"]]}
        />

        <Callout color={BLUE} title="The written reason isn&rsquo;t always the real one">
          <p style={{ marginBottom: 0 }}>
            Give a model a hint at the solution, and it will use it. In its written reasoning, it often doesn&rsquo;t mention the hint but presents a clean derivation. The text is a <em>useful scrap paper</em>. It&rsquo;s no window into the network. That&rsquo;s the same caution as with <Link href="/learn/attention-and-transformers/heat-maps" style={link}>heat maps</Link>.
          </p>
        </Callout>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>You ask for JSON with the fields &ldquo;answer&rdquo; and &ldquo;reason&rdquo;, in this order. Does the reason help the model to get a better answer?</>,
            options: ["Yes, it thinks while writing", "No, the answer is already written when the reason comes", "Only for sums"],
            answer: 1,
            explain: <>It writes from left to right. A reason that comes afterwards can only justify what&rsquo;s already there. Put &ldquo;reason&rdquo; first.</>,
          }]}
        />

        <Backlinks items={[{ label: "Forcing a form", href: `${R}/forcing-a-form` }, { label: "Tools and agents", href: `${R}/tools-and-agents` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/examples-in-the-prompt", label: "Examples in the prompt" }} next={{ href: "/learn/large-language-models/looking-things-up", label: "Looking things up first (RAG)" }} />
    </article>
  );
}
