import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/attnFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { AlignLab } from "@/components/labs/AlignLab";

export const metadata = {
  title: "Looking across — Manifold",
  description:
    "Cross-attention: queries from the writer, keys and values from the reader. The full transformer as it was invented for translation, trained on numbers from English to French, with a map of where it looks for each word, and compared with the recurrent translator.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
import seq from "@/data/seqFacts.json";

const A = facts.across as unknown as Record<string, { curve: number[]; starts: number[]; size: number }>;
const G = seq.numbers as unknown as Record<string, { curve: number[]; starts: number[] }> & { size: number };

export default function LookingAcrossPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>Looking across</>}
        intro={<>Now the writer of the last track gets its eyes back. While it writes &ldquo;quatre-vingt-dix-sept&rdquo;, it looks over at &ldquo;ninety seven&rdquo;, word by word.</>}
      />

      <div className="lesson">
        <h2>Two texts, one look</h2>
        <p>
          In self-attention, a text looks at itself. For a translation there are two texts, and the writer needs to look at the other one. Nothing new has to be invented for that. Only the three vectors come from two different places:
        </p>
        <MathBlock>{String.raw`Q \text{ from the writer}, \qquad K,\ V \text{ from the reader}`}</MathBlock>
        <p>
          The writer asks: &ldquo;I&rsquo;ve just written <em>quatre vingt</em>. What do I need now?&rdquo; The words of the English sentence answer. That&rsquo;s called <strong>cross-attention</strong>. The table of scores isn&rsquo;t square any more: one row for each French word, one column for each English one.
        </p>

        <h2>The whole transformer</h2>
        <p>So a block of the writer has three parts instead of two:</p>
        <Facts
          head={["Part", "Looks at", "Covered?"]}
          rows={[["1. Attention to itself", "what it has written so far", "yes"], ["2. Attention across", "what the reader has made of the English sentence", "no, all of it is there"], ["3. The small network", "nothing but its own word", "–"]]}
        />
        <p>
          The reader is an <Link href={`${R}/the-encoder`} style={link}>encoder</Link>. It works once, at the beginning. The writer then uses its result at each of its words. That&rsquo;s the machine that was presented in 2017, in a paper with the title &ldquo;Attention is all you need&rdquo;, and it was made for translating.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>97 is &ldquo;ninety seven&rdquo; and &ldquo;quatre vingt dix sept&rdquo;. Where will the writer look when it writes the last word, <em>sept</em>?</>}
          options={["At “ninety”, because the French word depends on it", "At “seven”", "At nothing in particular, it can guess it from “dix”"]}
          nudge="Locked in. The lab starts with this number."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the French words of 97 one by one. Then compare the two heads. After that, take a longer number, such as 5,397: does the look wander from left to right?</>}
          insight={<>At <em>quatre</em>, both heads look at &ldquo;ninety&rdquo;, at <em>sept</em> both look at &ldquo;seven&rdquo;, nobody told them. The interesting ones are in between. At <em>vingt</em> and <em>dix</em>, one head looks at &ldquo;ninety&rdquo; and the other already at &ldquo;seven&rdquo;. It has to: 96 would go on with <em>seize</em>, only 97 with <em>dix</em>. One French word depends on two English ones, and that&rsquo;s what several heads are for.</>}
        >
          <AlignLab />
        </LabFrame>

        <h2>Against the recurrent pair</h2>
        <p>
          It&rsquo;s the same job, with the same {big(4010)} numbers for training and the same 1,000 unseen ones for the test, as on the <Link href="/learn/recurrent-networks/reader-and-writer" style={link}>page about the reader and the writer</Link>. Five starts each. The share of numbers without a single mistake:
        </p>
        <Facts
          head={["Translator", "Weights", "300 steps", "600", "1,200", "2,400"]}
          nums={[1, 2, 3, 4, 5]}
          rows={[
            ["two GRUs, one vector between them", big(G.size), ...[0, 1, 3, 7].map((i) => share(G["the right word"].curve[i], 1))],
            ["transformer, one block each", big(A["one block"].size), ...A["one block"].curve.map((v) => share(v, 1))],
            ["transformer, two blocks each", big(A["two blocks"].size), ...A["two blocks"].curve.map((v) => share(v, 1))],
          ]}
        />
        <p>
          The transformer needs a quarter of the steps and makes fewer mistakes. With one block on each side, {share(1 - A["one block"].curve[3], 1)} of the numbers are wrong in the end, where the GRUs had {share(1 - G["the right word"].curve[7], 1)}. It has more weights, but the main reason is another one: nothing has to be squeezed into one vector, and the two texts are in plain sight all the time.
        </p>

        <h2>Do we still need both halves?</h2>
        <p>
          Most chat models are writers only. They get your question and their own answer as <em>one</em> text and look at both in the same way. That&rsquo;s simpler, and with enough data it works very well. The full machine with two halves is still at home where the input is of another kind than the output: speech in, text out. A picture in, a sentence out. Or where a long input is read once and used many times.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>The English sentence has 11 words, and the writer has written 6 so far. What&rsquo;s the shape of the table of scores in the attention across?</>,
            options: ["11 by 11", "6 by 11", "6 by 6"],
            answer: 1,
            explain: <>A row for each word that asks, a column for each word that answers. The writer asks, the reader answers.</>,
          }]}
        />

        <Backlinks items={[{ label: "A reader and a writer", href: "/learn/recurrent-networks/reader-and-writer" }, { label: "The decoder", href: `${R}/the-decoder` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/the-decoder", label: "The decoder" }} next={{ href: "/learn/attention-and-transformers/building-one", label: "Building one, cell by cell" }} />
    </article>
  );
}
