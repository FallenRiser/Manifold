import Link from "next/link";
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
import { ShotsLab } from "@/components/labs/ShotsLab";

export const metadata = {
  title: "Examples in the prompt — Manifold",
  description:
    "In-context learning: a model picks up a new rule from examples in its input, without any training. Measured with two invented words and 0 to 16 examples, with the sober finding about a small model, and rules for good examples.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.shots as unknown as Record<string, { right: number; "says one of the two": number }>;
const codeShots = `examples = [("The parcel never arrived.", "complaint"), ("Do you ship to Norway?", "question"),
            ("Everything perfect, thank you!", "praise")]
new = "Third time I write, still no answer."

prompt = "Sort each message into complaint, question or praise.\\n\\n"
for message, label in examples:
    prompt += f"Message: {message}\\nLabel: {label}\\n\\n"
prompt += f"Message: {new}\\nLabel:"                       # breaks off exactly where the answer belongs
print(prompt)`;
const outShots = `Sort each message into complaint, question or praise.

Message: The parcel never arrived.
Label: complaint

Message: Do you ship to Norway?
Label: question

Message: Everything perfect, thank you!
Label: praise

Message: Third time I write, still no answer.
Label:`;

export default function ExamplesInThePromptPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Examples in the prompt</>}
        intro={<>I invented two words, glorp and blick, and showed the model sixteen examples. Afterwards it could use them. And not a single weight had changed.</>}
      />

      <div className="lesson">
        <h2>Learning without training</h2>
        <p>
          A model that carries on with texts notices <strong>patterns</strong>. If three lines in a row have the form &ldquo;message, label&rdquo;, then the fourth will have it, too. So you can teach it a task by simply <em>showing</em> a few solved examples in the prompt. That&rsquo;s called <strong>few-shot</strong> or <strong>in-context learning</strong>.
        </p>
        <CodeBlock setup={""} fromScratch={codeShots} />
        <CodeOutput>{outShots}</CodeOutput>
        <p>Nothing is trained. The examples stand in the text, and <Link href="/learn/attention-and-transformers" style={link}>attention</Link> can look back at them. As soon as the conversation is over, everything&rsquo;s forgotten.</p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>To see whether a model really learns the rule and doesn&rsquo;t just know it already, I use invented words: animals are &ldquo;glorp&rdquo;, tools are &ldquo;blick&rdquo;. How many examples does our small model need until it gets 8 out of 10 right?</>}
          options={["2, one of each", "About 4", "About 16"]}
          nudge="Locked in. Move the slider in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Start with no example and add more and more. Look at two things separately: when does it answer in the right <em>form</em>, and when does it get the <em>rule</em>?</>}
          insight={<>The form comes at once. With a single example, it answers with one of the two words in {share(S["1"]["says one of the two"])} of the cases. The rule takes far longer: up to 8 examples, it&rsquo;s hardly better than guessing, and with 16 it gets {share(S["16"].right)}. The quick success with the form is easily mistaken for understanding.</>}
        >
          <ShotsLab />
        </LabFrame>

        <Facts
          head={["Examples", "0", "1", "2", "4", "8", "16"]}
          nums={[1, 2, 3, 4, 5, 6]}
          rows={[["answers with one of the two words", ...["0", "1", "2", "4", "8", "16"].map((k) => share(S[k]["says one of the two"]))], ["puts the word into the right group", ...["0", "1", "2", "4", "8", "16"].map((k) => share(S[k].right))]]}
        />
        <p>
          This is a very small model, and larger ones need fewer examples. But the order is the same: first the form, then the rule. And I tested 60 words for each number. At 8 examples, 58% could still be luck. The step to 82% is not.
        </p>

        <h2>Good examples</h2>
        <Facts
          head={["Do", "Why"]}
          rows={[
            ["mix the classes, in random order", "after four times “complaint”, it likes to say “complaint” again"],
            ["show the difficult cases", "the easy ones it can do already"],
            ["show exactly the form you want", "that’s what it copies most reliably"],
            ["include one “doesn’t fit”", "otherwise it squeezes everything into a class"],
            ["check them", "a wrong label is learned just as eagerly"],
          ]}
        />

        <h2>Examples, or an explanation?</h2>
        <p>
          Models that have been trained to <Link href={`${R}/following-instructions`} style={link}>follow instructions</Link> often need no example. Say clearly what you want. Take examples if it&rsquo;s hard to describe, such as a tone, or if the form keeps going wrong. And measure it: twenty test cases, once with and once without. Every example also costs something, because it&rsquo;s read again with each request.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>You give 10 examples, 9 of them &ldquo;praise&rdquo; and 1 &ldquo;complaint&rdquo;. What will happen to new messages?</>,
            options: ["It learns “complaint” especially well, because it’s rare", "It leans towards “praise”, even with unclear or bad messages", "Nothing, it reads the content"],
            answer: 1,
            explain: <>It carries on with the pattern, and the pattern says &ldquo;nearly always praise&rdquo;. Take roughly equal numbers, or say in the prompt how frequent the classes really are.</>,
          }]}
        />

        <Backlinks items={[{ label: "Attention: looking back", href: "/learn/attention-and-transformers/soft-look-up" }, { label: "Prompt, look up or fine-tune?", href: `${R}/which-way` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/without-a-referee", label: "Preferences without a referee (DPO)" }} next={{ href: "/learn/large-language-models/thinking-first", label: "Thinking before answering" }} />
    </article>
  );
}
