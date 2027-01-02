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
import { NeedlePlaceLab } from "@/components/labs/NeedlePlaceLab";

export const metadata = {
  title: "Long inputs — Manifold",
  description:
    "A sentence hidden in 300, 1,200 and 2,400 words of other text, at five places: does the model find it? What long inputs cost in time and memory, why fitting in isn't the same as being read, and how to arrange a long prompt.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const L = facts.long as unknown as { places: number[] } & Record<string, number[]>;
const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
const codeDilute = `import numpy as np

# One word has a clearly higher score than all the others. What share of the attention does it get?
for others in [10, 100, 1_000, 10_000, 100_000]:
    lead = 5.0                                             # its score is 5 higher
    share = np.exp(lead) / (np.exp(lead) + others)
    print(f"{others:7,} other words: {share:.1%}")

print("lead needed for one half among 100,000:", round(np.log(100_000), 1))`;
const outDilute = `     10 other words: 93.7%
    100 other words: 59.7%
  1,000 other words: 12.9%
 10,000 other words: 1.5%
100,000 other words: 0.1%
lead needed for one half among 100,000: 11.5`;

export default function LongInputsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Long inputs</>}
        intro={<>The advert says: one million words at a time. What it doesn&rsquo;t say: whether the model still notices the one that matters.</>}
      />

      <div className="lesson">
        <h2>Fitting in isn&rsquo;t the same as being read</h2>
        <p>
          Every model has a limit for how much text it can take at once, the <strong>context window</strong>. It has grown quickly, from 512 pieces of words to a million. So why not simply put everything in, all manuals, all emails, and ask?
        </p>
        <p>
          I hid one sentence from my invented handbook in forum messages: at the beginning, at the end, and at three places in between. Then I asked our small model about it, 20 questions for each place.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>All texts fit into the window easily. Where will the sentence be missed most often?</>}
          options={["At the beginning, that’s longest ago", "In the middle", "The place doesn’t matter, attention looks everywhere"]}
          nudge="Locked in. Compare the columns in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go along the rows: does the place matter? Then go down the columns: does the length matter? Where would you put an important sentence?</>}
          insight={<>Neither the place nor the length matters here. The model found the sentence in all 20 questions, at every place, in texts of 300, 1,200 and 2,400 words. There&rsquo;s no sign of a sentence getting lost in the middle.</>}
        >
          <NeedlePlaceLab />
        </LabFrame>
        <p>
          That isn&rsquo;t the famous result. In published tests, models that had to find one fact among many similar documents missed it more often in the middle than at the ends. My setting is easier: one handbook sentence among unrelated forum chatter probably stands out, and 2,400 words fill only a small part of the window. So whether a model really reads what fits in can&rsquo;t be taken for granted either way. Test it with your own texts, at your own lengths.
        </p>

        <h2>Why it gets harder</h2>
        <p>
          Attention shares out 100% among all the words. The more there are, the more has to be shared. Even a word that stands out clearly gets thinner and thinner:
        </p>
        <CodeBlock setup={""} fromScratch={codeDilute} />
        <CodeOutput>{outDilute}</CodeOutput>
        <p>
          Each factor of 10 has to be made up for by 2.3 points more in the score, because <M>{String.raw`\ln 10 = 2.3`}</M>. Large models can do that when they look for something <em>striking</em>. It gets harder when the text has many <em>similar</em> passages, or when three facts from three places have to be put together.
        </p>

        <h2>What it costs</h2>
        <Facts
          head={["Twice as much text", "Costs"]}
          rows={[["reading it", "at least twice as long, for the attention part four times"], ["memory for the notes", <>twice as much, <Link key="a" href={`${R}/many-readers`} style={link}>for each reader</Link></>], ["each question about it", "the whole text again, unless the notes are kept"], ["money", "twice as much, for every single request"]]}
        />

        <h2>How to arrange a long prompt</h2>
        <ol>
          <li><strong>The question at the end.</strong> If it stands before 50 pages of text, a lot has happened by the time it&rsquo;s needed. Best of all: at the beginning and again at the end.</li>
          <li><strong>Order.</strong> Headings, numbers, clear separators. Say what each part is.</li>
          <li><strong>Quote first.</strong> Let the model write out the passages that matter, and only then answer. That&rsquo;s <Link href={`${R}/thinking-first`} style={link}>thinking first</Link>, for reading.</li>
          <li><strong>Less.</strong> Three good pieces found by a <Link href={`${R}/cutting-documents`} style={link}>search</Link> nearly always beat three hundred pages.</li>
        </ol>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>An advert says: &ldquo;Finds a hidden sentence in a million words in 99% of the cases.&rdquo; What does that tell you about your job, comparing twelve contracts?</>,
            options: ["It will do it just as well", "Little. Finding one striking sentence is much easier than comparing twelve similar texts", "It can’t do it"],
            answer: 1,
            explain: <>In the test, one sentence stands out from everything else. In your contracts, everything looks alike, and the point is in the differences. Test it with <em>your</em> contracts, and with questions whose answers you know.</>,
          }]}
        />

        <Backlinks items={[{ label: "The square", href: "/learn/attention-and-transformers/the-square" }, { label: "Don't work it out twice", href: "/learn/attention-and-transformers/not-twice" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/tools-and-agents", label: "Tools and agents" }} next={{ href: "/learn/large-language-models/fewer-bits", label: "Fewer bits" }} />
    </article>
  );
}
