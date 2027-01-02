import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { CoverLab } from "@/components/labs/CoverLab";

export const metadata = {
  title: "No peeking ahead — Manifold",
  description:
    "The mask that makes a language model honest: covering every later word before softmax, why the order of these two moves matters, and how one covered table trains all places of a sentence at once. With a test that catches a model that cheats.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeMask = `rng = np.random.default_rng(0)

def self_attention(x, covered):
    n = len(x)
    scores = x @ x.T
    if covered:
        future = np.triu(np.ones((n, n), dtype=bool), k=1)    # True above the diagonal
        scores[future] = -np.inf                              # before softmax, not after
    e = np.exp(scores - scores.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True) @ x

x = rng.normal(size=(5, 4))                 # five words
changed = x.copy()
changed[4] = rng.normal(size=4)             # replace only the last word

for covered in [False, True]:
    difference = np.abs(self_attention(x, covered) - self_attention(changed, covered)).max(axis=1)
    print("covered" if covered else "open   ", "- which words notice?", (difference > 0).tolist())`;
const outMask = `open    - which words notice? [True, True, True, True, True]
covered - which words notice? [False, False, False, False, True]`;

export default function NoPeekingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>No peeking ahead</>}
        intro={<>A model that guesses the next word is trained on finished sentences. The answer is standing right there. If you don&rsquo;t cover it, the model learns only one thing: to copy.</>}
      />

      <div className="lesson">
        <h2>The answer is lying on the desk</h2>
        <p>
          To train a language model, you take the sentence &ldquo;the dog runs home&rdquo; and ask at each word: what comes next? At &ldquo;dog&rdquo;, the answer is &ldquo;runs&rdquo;. In a recurrent network, that&rsquo;s fair, because it hasn&rsquo;t read &ldquo;runs&rdquo; yet.
        </p>
        <p>
          But in self-attention, every word looks at every word. &ldquo;Dog&rdquo; can simply look one place to the right and copy what stands there. The loss drops to almost zero, and the model has learned nothing that will help it once there&rsquo;s nobody to copy from.
        </p>
        <p>So we cover the future: <strong>each word may look only at itself and at the words before it</strong>.</p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>How do you switch off a word completely in softmax?</>}
          options={["Give it the score 0", "Give it the score minus infinity", "Work out softmax, then set its weight to 0"]}
          nudge="Locked in. The lab lets you compare the last two."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>With no cover, click on &ldquo;dog&rdquo;. How much of its attention goes to words it shouldn&rsquo;t know yet? Then try both ways of covering, and look at what the weights add up to.</>}
          insight={<>Without a cover, &ldquo;dog&rdquo; gives 48% of its attention to later words, and 38% to &ldquo;runs&rdquo;, which is exactly the word it has to guess. If you cover after softmax, the rows no longer add up to 1: the first word keeps only 18%. Covering first and then taking softmax shares everything among the allowed words.</>}
        >
          <CoverLab />
        </LabFrame>

        <h2>Minus infinity, before softmax</h2>
        <MathBlock>{String.raw`\text{score}_{ij} = \begin{cases} q_i\cdot k_j / \sqrt d & \text{if } j \le i\\ -\infty & \text{if } j > i \end{cases}`}</MathBlock>
        <p>
          e to the minus infinity is 0, so a covered word gets nothing, and the shares of the others add up to 1. In programs you&rsquo;ll often see &minus;1,000,000,000 instead, which does the same. This cover is called a <strong>causal mask</strong>: causes come before effects.
        </p>

        <h2>One table, all lessons at once</h2>
        <p>
          Here&rsquo;s why it&rsquo;s so useful. With the cover, row 1 of the table is exactly what the model would see after one word, row 2 what it would see after two words, and so on. So one pass over a sentence of 1,000 words trains 1,000 guesses, each with its own honest view of the past, all <em>side by side</em>. A recurrent network has to go through them one after the other.
        </p>

        <h2>Test it</h2>
        <p>A forgotten or misplaced cover is one of the nastiest mistakes, because everything looks wonderful. The test is simple: change the last word. Nobody before it may notice.</p>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeMask} />
        <CodeOutput>{outMask}</CodeOutput>
        <p>Without the cover, all five words notice. With it, only the last one does. Write this test for every model you build. It takes five lines and saves weeks.</p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>Your new language model has a perplexity of 1.02 after ten minutes. What do you do?</>,
              options: ["Celebrate", "Check the cover and whether the answers are moved by the right number of places", "Train longer"],
              answer: 1,
              explain: <>Nobody can guess real text that well. The model sees its answer, either because the cover is missing or because the text wasn&rsquo;t moved by one place, so that it &ldquo;guesses&rdquo; the word it&rsquo;s reading.</>,
            },
            {
              q: <>For which job do you <em>not</em> want the cover?</>,
              options: ["Writing text", "Deciding whether a finished review is friendly", "Completing code while somebody types"],
              answer: 1,
              explain: <>The whole review is there. Let every word look in both directions. The next chapters call such a model an <em>encoder</em>.</>,
            },
          ]}
        />

        <Backlinks items={[{ label: "Reading both ways: when it’s forbidden", href: "/learn/recurrent-networks/both-ways" }, { label: "Leaks", href: "/learn/data-workflow" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/queries-keys-values", label: "Queries, keys and values" }} next={{ href: "/learn/attention-and-transformers/several-heads", label: "Several heads" }} />
    </article>
  );
}
