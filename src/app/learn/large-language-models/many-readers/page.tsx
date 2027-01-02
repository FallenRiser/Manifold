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
import { ManyReadersLab } from "@/components/labs/ManyReadersLab";

export const metadata = {
  title: "Many readers at once — Manifold",
  description:
    "How a language model serves many people: reading in and writing out are two different jobs, the notes that fill the memory, filling places as soon as they're free, shared beginnings, and guessing ahead with a small model.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeWait = `import numpy as np

rng = np.random.default_rng(0)
lengths = rng.geometric(1 / 120, size=400)                       # words in each answer: many short, a few very long
places = 16

wait = sum(max(lengths[i:i + places]) for i in range(0, 400, places))        # each group waits for its longest

free = np.zeros(places)                                          # the moment at which each place becomes free
for n in lengths:
    k = free.argmin()
    free[k] += n
fill = int(free.max())

work = lengths.sum() / places
print(f"groups: {wait} steps, {work / wait:.0%} busy")
print(f"filled at once: {fill} steps, {work / fill:.0%} busy, {wait / fill:.1f} times as fast")

# Memory for the notes: two vectors for each word and layer
def notes(readers, words, layers=32, d=4096, shared=1, bytes_=2):
    return readers * words * layers * 2 * d / shared * bytes_ / 1e9
print(f"notes for 1 reader, 4,000 words: {notes(1, 4000):.1f} GB, with 4 heads sharing: {notes(1, 4000, shared=4):.2f} GB")`;
const outWait = `groups: 11060 steps, 31% busy
filled at once: 3662 steps, 92% busy, 3.0 times as fast
notes for 1 reader, 4,000 words: 2.1 GB, with 4 heads sharing: 0.52 GB`;

export default function ManyReadersPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Many readers at once</>}
        intro={<>One person asks: 15 words a second. A hundred people ask at the same time, and altogether they get 1,000 words a second from the same card. How?</>}
      />

      <div className="lesson">
        <h2>Two very different jobs</h2>
        <p>An answer has two phases, and they strain the machine in different ways:</p>
        <Facts
          head={["", "Reading the question", "Writing the answer"]}
          rows={[["words", "all at once", "one after the other"], ["what’s scarce", "computing power", "the way from memory to the chip"], ["you notice it as", "the pause before the first word", "the speed at which words appear"], ["a graphics card is", "fully busy", "bored, if it writes for only one person"]]}
        />
        <p>
          The last row is the key. To write one word, all the weights must be fetched from memory. But once they&rsquo;re there, they can be used for a hundred people just as well as for one. So a second reader costs next to nothing, <em>as long as they come at the same time</em>.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Four people get answers together. One answer has 14 words, one only 3. When can the next person take the place of the short one?</>}
          options={["After 14 steps, when all four are done", "After 3 steps, if the program is clever enough", "Never, the group stays together"]}
          nudge="Locked in. The lab shows both."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Compare the two ways of giving out places. Where are the grey gaps, and what becomes of them? Then, in the lower half: how many readers with 4,000 words each fit into 24 GB? And if four heads share their notes?</>}
          insight={<>Waiting for the longest answer takes 24 steps, with only 60% of the places busy. Filling them at once takes 20. With real answers, whose lengths differ much more, the gain is far greater. And in memory, it&rsquo;s the <em>notes</em> that decide how many readers fit: 11 with 4,000 words each fill 24 GB, and 45 if four heads share.</>}
        >
          <ManyReadersLab />
        </LabFrame>

        <h2>Fill places as soon as they&rsquo;re free</h2>
        <p>
          In this small example, it&rsquo;s a fifth. Real answers vary far more. Many are short, a few are very long, and in each group everybody waits for the longest:
        </p>
        <CodeBlock setup={""} fromScratch={codeWait} />
        <CodeOutput>{outWait}</CodeOutput>
        <p>The clever way is called <strong>continuous batching</strong>. After <em>each word</em>, the program looks: who&rsquo;s done? Who&rsquo;s waiting? All modern servers for language models do that.</p>

        <h2>The notes fill the memory</h2>
        <p>
          For every word of every conversation, the model keeps a <Link href="/learn/attention-and-transformers/not-twice" style={link}>key and a value</Link> in each layer. For a model with 32 layers and vectors of 4,096 numbers, that&rsquo;s
        </p>
        <MathBlock>{String.raw`32\cdot 2\cdot 4096\cdot 2\text{ bytes} = 524\,288 \text{ bytes for each word}`}</MathBlock>
        <p>
          Half a megabyte for a single word! With 4,000 words, it&rsquo;s 2.1 GB for each reader. So the memory for notes, not the computing power, decides how many can be served. That&rsquo;s why several heads <em>share</em> their keys and values in new models. And why programs give out the memory in small blocks, like an operating system, instead of reserving the maximum for everybody.
        </p>

        <h2>Three more tricks</h2>
        <Facts
          head={["Trick", "How it works", "Brings"]}
          rows={[
            ["shared beginnings", "a thousand conversations start with the same system prompt. Read it once and use the notes a thousand times", "a much shorter pause. So put what never changes at the front of the prompt"],
            ["guessing ahead", "a small model quickly writes 5 words, and the large one checks all 5 in one pass. What it agrees with stays", "twice to three times as fast, with exactly the same quality"],
            ["separate machines", "some only read, the others only write", "nobody has to stop in mid-sentence because somebody else sends in a book"],
          ]}
        />
        <p>The second one is called <strong>speculative decoding</strong>. It works because checking five words takes no longer than writing one: both need the weights once.</p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>In your prompts, today&rsquo;s date with the exact time stands at the very top, followed by 3,000 words of instructions that never change. What&rsquo;s wrong with that?</>,
            options: ["Nothing", "Because of the time, no two prompts begin the same way, so the 3,000 words are read anew each time", "The model doesn’t understand times"],
            answer: 1,
            explain: <>The notes can be shared only up to the first difference. Put the date at the end, and the long part is read once for everybody.</>,
          }]}
        />

        <Backlinks items={[{ label: "Don't work it out twice", href: "/learn/attention-and-transformers/not-twice" }, { label: "Outside Python", href: "/learn/deep-learning-in-practice/outside-python" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/a-small-student", label: "A small student" }} next={{ href: "/learn/large-language-models/already-seen", label: "Tests it has already seen" }} />
    </article>
  );
}
