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
import { SquareBillLab } from "@/components/labs/SquareBillLab";

export const metadata = {
  title: "The bill grows with the square — Manifold",
  description:
    "Attention compares every word with every word. What that means in milliseconds and gigabytes, measured on an ordinary processor, and why short texts are read faster by attention than by a recurrent network, all the same.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const C = facts.cost as unknown as { read: [number, number, number][] };
const ms = (v: number) => (v < 10 ? v.toFixed(1) : big(Math.round(v)));

export default function TheSquarePage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>The bill grows with the square</>}
        intro={<>Twice the text, four times the work. For a page that&rsquo;s nothing. For a book, it&rsquo;s the difference between a second and a day.</>}
      />

      <div className="lesson">
        <h2>Count the pairs</h2>
        <p>
          Every word looks at every word. With 10 words, that&rsquo;s 100 pairs. With 1,000 words, a million. With 100,000 words, the length of a novel, it&rsquo;s ten thousand million. And that&rsquo;s for one head in one layer.
        </p>
        <MathBlock>{String.raw`\text{work} \approx \underbrace{2\,n^2 d}_{\text{scores and mixing}} + \underbrace{12\,n\,d^2}_{\text{all the tables}}`}</MathBlock>
        <p>
          The second part grows with n, like in every other network. The first one grows with the <em>square</em> of n. Which is larger? Set them equal, and you get <M>{"n = 6d"}</M>. For vectors of 512 numbers that&rsquo;s about 3,000 words. Below that, the tables cost more, and nobody notices the square. Above it, the square takes over.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>One layer of attention and one GRU read a text of 1,024 words, on an ordinary processor. Who&rsquo;s faster?</>}
          options={["The GRU, it doesn’t have a million pairs to work out", "Attention", "About the same"]}
          nudge="Locked in. The lab has the measured times."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Start with the shortest text and go on to the longest. Watch the small line under each time: by what factor does it grow when the text gets twice as long? When does the square show?</>}
          insight={<>For short texts, the time grows only a little with each doubling, because the tables cost more than the pairs. From about 1,000 words on, each doubling costs four times as much. That&rsquo;s the square. The GRU grows evenly, and somewhere between 2,000 and 8,000 words it overtakes attention, although it has to go word by word.</>}
        >
          <SquareBillLab />
        </LabFrame>

        <h2>Why it&rsquo;s fast although it does more</h2>
        <Facts
          head={["Words", "attention, ms", "GRU, ms"]}
          nums={[0, 1, 2]}
          rows={C.read.map(([n, a, g]) => [big(n), ms(a), ms(g)])}
        />
        <p>
          With 128 words, one layer of attention is more than ten times as fast as the GRU, although it works out all the pairs. With 8,192 words, it&rsquo;s the other way round. The square always wins in the end. The question is only when.
        </p>
        <p>
          A processor, and even more a graphics card, is quick at <em>one large</em> multiplication and slow at a thousand small ones, one after the other. All pairs of attention are one large multiplication. The steps of a recurrent network have to wait for each other. On graphics cards the difference is much greater still. That&rsquo;s the real reason for the success of transformers: they do more work, but they do it side by side.
        </p>

        <h2>And the memory?</h2>
        <p>
          The table of scores for n words has <M>{"n^2"}</M> entries for each head. Written down for 100,000 words, it needs 40 GB, for a single head. So nobody writes it down. Programs work it out in strips and throw each strip away after use. (Look for names like <em>FlashAttention</em>. It gives exactly the same result, with less moving about of numbers.)
        </p>
        <p>
          That solves the memory. The work stays. For the work, you have to <Link href={`${R}/cheaper`} style={link}>look at fewer pairs</Link>.
        </p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>A model reads 2,000 words in 0.1 seconds, and most of that time goes into the pairs. How long will 200,000 words take, roughly?</>,
              options: ["10 seconds", "100 seconds", "1,000 seconds"],
              answer: 2,
              explain: <>A hundred times as many words are ten thousand times as many pairs. 0.1 seconds times 10,000 is 1,000 seconds, a good quarter of an hour.</>,
            },
            {
              q: <>You double the length of the vectors, d, and leave the text as it is. By what factor does the work for the <em>tables</em> grow?</>,
              options: ["2", "4", "Not at all"],
              answer: 1,
              explain: <>Each table goes from d to d. So here the square is in d. Every transformer has two squares to fear, one in the text and one in the width.</>,
            },
          ]}
        />

        <Backlinks items={[{ label: "When to still use a recurrent network", href: "/learn/recurrent-networks/when-to-use" }, { label: "How work grows", href: "/learn/programming-and-algorithms" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/a-head-that-copies", label: "A head that copies" }} next={{ href: "/learn/attention-and-transformers/cheaper", label: "Cheaper attention" }} />
    </article>
  );
}
