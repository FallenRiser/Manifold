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
import { FewerBitsLab } from "@/components/labs/FewerBitsLab";

export const metadata = {
  title: "Fewer bits — Manifold",
  description:
    "Quantising language models: 8, 4 or 3 bits for each weight, what a single outlier does to a whole table, why small groups with their own step save the day, measured on a small model, and how to work out what fits into your memory.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.round as unknown as Record<string, Record<string, number>> & { "32": number; spread: { typical: number; largest: number } };
const BITS = ["8", "6", "5", "4", "3", "2"];
const codeRound = `import numpy as np

rng = np.random.default_rng(0)
w = rng.normal(size=1024) * 0.05
w[100] = 0.9                                                 # one weight far larger than the rest

def rounded(w, bits, group):
    top = 2 ** (bits - 1) - 1
    g = w.reshape(-1, group)
    step = np.abs(g).max(axis=1, keepdims=True) / top        # one step for each group
    return (np.round(g / step) * step).reshape(-1)

for bits in [8, 4, 3]:
    for group in [1024, 32]:
        r = rounded(w, bits, group)
        error = np.sqrt(((r - w) ** 2).mean() / (w ** 2).mean())
        extra = 16 / group                                   # the step itself takes 16 bits
        print(f"{bits} bits, groups of {group:4}: error {error:5.1%}, really {bits + extra:.2f} bits for each weight")`;
const outRound = `8 bits, groups of 1024: error  3.7%, really 8.02 bits for each weight
8 bits, groups of   32: error  0.7%, really 8.50 bits for each weight
4 bits, groups of 1024: error 64.4%, really 4.02 bits for each weight
4 bits, groups of   32: error 14.9%, really 4.50 bits for each weight
3 bits, groups of 1024: error 85.6%, really 3.02 bits for each weight
3 bits, groups of   32: error 25.1%, really 3.50 bits for each weight`;

export default function FewerBitsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Fewer bits</>}
        intro={<>The model on my computer has 0.8 billion weights and takes one gigabyte. By the book, it should be over three. Where&rsquo;s the rest?</>}
      />

      <div className="lesson">
        <h2>The same trick as for small networks</h2>
        <p>
          On the page about <Link href="/learn/deep-learning-in-practice/trimming" style={link}>trimming a network</Link>, you kept weights as whole numbers: divide by a step, round, store the number of the step. For language models, this decides whether you can run them at all. A model with 7 billion weights takes 28 GB in 32 bits, 14 in 16, and only 3.5 in 4 bits. That fits into a laptop.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>In a table with a thousand weights, one is twenty times as large as the others. You keep them all with 4 bits and one common step. What happens to the other 999?</>}
          options={["Nothing, 4 bits are 4 bits", "Nearly all become 0", "They get more exact"]}
          nudge="Locked in. The outlier in the lab is the point at the top."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Set 4 bits and one step for the whole table. Where do the blue points lie? How many different values are left? Then give each 32 weights a step of their own. At last, go down to 3 and 2 bits.</>}
          insight={<>One outlier sets the step for all. The small weights then have only a few values left to share, and many become 0. With a step for each group of 32, the outlier spoils only its own group. That&rsquo;s why nearly all programs for language models work with small groups.</>}
        >
          <FewerBitsLab />
        </LabFrame>

        <h2>What it costs a language model</h2>
        <p>My small forum model, without any further training. Without rounding, a letter costs {Q["32"].toFixed(2)} bits on new messages:</p>
        <Facts
          head={["Bits for each weight", ...BITS]}
          nums={[1, 2, 3, 4, 5, 6]}
          rows={[["one step for the whole table", ...BITS.map((b) => Q["one step for the table"][b].toFixed(2))], ["a step for each 32 weights", ...BITS.map((b) => Q["one step for 32 weights"][b].toFixed(2))]]}
        />
        <p>
          Down to 6 bits, nothing happens: {Q["one step for the table"]["6"].toFixed(2)} and {Q["one step for 32 weights"]["6"].toFixed(2)}, with a fifth of the memory. At 4 bits, one step for the whole table costs {(Q["one step for the table"]["4"] - Q["32"]).toFixed(2)} bits more for each letter, and a step for each 32 weights only {(Q["one step for 32 weights"]["4"] - Q["32"]).toFixed(2)}. At 3 bits, the table falls apart ({Q["one step for the table"]["3"].toFixed(2)}), while the groups hold at {Q["one step for 32 weights"]["3"].toFixed(2)}. At 2 bits, both break. The groups help so much because the largest weight is about five times the typical one ({Q.spread.largest.toFixed(2)} against {Q.spread.typical.toFixed(3)}). One step for all spends most of its few values on a range that the small weights never use.
        </p>
        <CodeBlock setup={""} fromScratch={codeRound} />
        <CodeOutput>{outRound}</CodeOutput>

        <h2>Does it fit?</h2>
        <p>
          Weights times bits, divided by 8, gives the bytes. Add some 20% for the notes of the conversation and for the program itself:
        </p>
        <Facts
          head={["Weights", "16 bits", "8 bits", "4 bits"]}
          nums={[1, 2, 3]}
          rows={[["0.8 billion", "1.6 GB", "0.8 GB", "0.4 GB"], ["7 billion", "14 GB", "7 GB", "3.5 GB"], ["70 billion", "140 GB", "70 GB", "35 GB"]]}
        />
        <p>
          It gets <em>faster</em> as well. For each word, the computer has to read all the weights from memory once. With a quarter of the bytes, that takes a quarter of the time. On an ordinary computer, it&rsquo;s nearly always the reading that takes the time, not the calculating.
        </p>

        <h2>Finer points</h2>
        <ul>
          <li><strong>Not all tables are equal.</strong> The first and the last layer are usually kept with more bits.</li>
          <li><strong>Round cleverly.</strong> Better methods let some example texts run through the model and choose the rounding so that the <em>results</em> of a layer change least, not the weights themselves.</li>
          <li><strong>Larger models take it better.</strong> They have more weights that can make up for each other&rsquo;s mistakes. If you may choose, a large model with 4 bits is often better than a small one with 16, at the same size.</li>
          <li><strong>The last digit of quality.</strong> Test with <em>your</em> tasks. Rare languages, long sums and program code suffer first.</li>
        </ul>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Your computer has 16 GB of memory, 5 of them in use. Which model can you run?</>,
            options: ["70 billion weights with 2 bits", "13 billion weights with 4 bits", "7 billion weights with 16 bits"],
            answer: 1,
            explain: <>13 billion times 4 bits are 6.5 GB, with 20% on top 7.8. That fits into the 11 that are free. 70 billion with 2 bits would be 17.5, and 7 billion with 16 bits would be 14.</>,
          }]}
        />

        <Backlinks items={[{ label: "Trimming a network", href: "/learn/deep-learning-in-practice/trimming" }, { label: "Half the digits, twice the speed", href: "/learn/deep-learning-in-practice/half-the-digits" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/long-inputs", label: "Long inputs" }} next={{ href: "/learn/large-language-models/a-small-student", label: "A small student" }} />
    </article>
  );
}
