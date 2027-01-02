import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Sk from "@/data/more/sharedkeys.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SharedKeysLab } from "@/components/labs/SharedKeysLab";

export const metadata = {
  title: "Fewer keys, same questions — Manifold",
  description:
    "Multi-query and grouped-query attention: heads ask their own questions but share keys and values. How much memory the KV cache takes, why reading it is the real brake, and what sharing costs, measured on a small model.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type G = { "bits per letter": number; starts: number[]; weights: number };
const D = Sk as unknown as { groups: Record<string, G> };
const all = D.groups["8"], some = D.groups["2"], one = D.groups["1"], up = (g: G) => `${((g["bits per letter"] / all["bits per letter"] - 1) * 100).toFixed(1)}%`;

export default function FewerKeysPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practitioner"]}
        title={<>Fewer keys, same questions</>}
        intro={<>To answer quickly, a language model keeps notes on every word it has read. For long texts, the notes need more memory than the model itself. Do all heads really need notes of their own?</>}
      />

      <div className="lesson">
        <h2>The notes grow with every word</h2>
        <p>
          The last page ended with a good deal: <Link href={`${R}/not-twice`} style={link}>keep the keys and values</Link> of all words so far, and never work them out again. Now look at what you&rsquo;re keeping. For each word, each layer and each head there&rsquo;s one key and one value:
        </p>
        <MathBlock>{r`\text{memory} = \text{words} \cdot \text{layers} \cdot \text{sets} \cdot \text{numbers per head} \cdot 2 \cdot \text{bytes}`}</MathBlock>
        <p>
          Take 32 layers, 32 heads with 128 numbers each, and 2 bytes for a number. That&rsquo;s 32 &middot; 32 &middot; 128 &middot; 2 &middot; 2 = 524,288 bytes, half a megabyte for <em>one word</em>. A text of 8,000 words needs 4 gigabytes. And you want to serve more than one person.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>What if all 32 heads shared a single set of keys and values, and only asked their own questions? How much worse does a small model get?</>}
          options={["It becomes useless", "A little worse, 2 to 3%", "No difference at all"]}
          nudge="Locked in. First the memory in the lab, then the table below it."
        />
        <LabFrame
          accent={BLUE}
          tryThis={<>Give every head its own set and find the longest text that still fits for four people at once. Then let them share, first by fours, then all together. How far do you get now?</>}
          insight={<>With 32 sets, four texts of 8,000 words take 17 GB, and with 32,000 words it&rsquo;s far too much for the card. With 8 sets it&rsquo;s a quarter of that, with one set a 32nd.</>}
        >
          <SharedKeysLab />
        </LabFrame>

        <h2>Who shares what</h2>
        <p>
          A head has three parts: the <strong>question</strong>, the <strong>keys</strong> and the <strong>values</strong>. The question belongs to the word you&rsquo;re at now. It&rsquo;s used once and thrown away. Keys and values belong to all words before, and only these must be kept. So let the heads keep their own questions and share the rest:
        </p>
        <Facts
          head={["Name", "Questions", "Sets of keys and values"]}
          rows={[
            ["multi-head", "32", "32, one for each head"],
            [<strong key="g">grouped-query</strong>, "32", "8, each one shared by 4 heads"],
            ["multi-query", "32", "1 for all"],
          ]}
        />

        <h2>What does it cost?</h2>
        <p>
          I trained a small transformer to guess the next letter in our forum posts, with 8 heads and with 8, 2 or 1 sets of keys and values. Three starts each. The number says how surprised it is by each letter, so lower is better:
        </p>
        <Facts
          head={["Sets for 8 heads", "Bits per letter", "Worse by", "From – to"]}
          nums={[1, 2]}
          rows={[
            ["8, everybody has their own", all["bits per letter"].toFixed(3), "–", `${Math.min(...all.starts).toFixed(2)} – ${Math.max(...all.starts).toFixed(2)}`],
            ["2, shared by four", some["bits per letter"].toFixed(3), up(some), `${Math.min(...some.starts).toFixed(2)} – ${Math.max(...some.starts).toFixed(2)}`],
            ["1 for all", one["bits per letter"].toFixed(3), up(one), `${Math.min(...one.starts).toFixed(2)} – ${Math.max(...one.starts).toFixed(2)}`],
          ]}
        />
        <p>
          A small loss for a quarter or an eighth of the memory. (The sharing models also have fewer weights, so part of the difference comes from that.) For large models it looks the same: sharing by groups costs next to nothing, one set for all costs a little. That&rsquo;s why most of today&rsquo;s large models share in groups.
        </p>

        <h2>The real gain is speed</h2>
        <p>
          Memory isn&rsquo;t even the main reason. For each new word, the chip has to <em>read</em> all the notes. Modern chips calculate so fast that they spend most of that time waiting for memory. A quarter of the notes means a quarter of the waiting.
        </p>
        <Callout color={BLUE} title={<>Another way to the same goal</>}>
          You can also squeeze the notes: store a short code for each word and unfold it when it&rsquo;s needed. Or keep them with 8 or 4 bits instead of 16, as in <Link href="/learn/large-language-models/fewer-bits" style={link}>Fewer bits</Link>. All three can be combined.
        </Callout>

        <Quiz
          accent={BLUE}
          questions={[
            { q: "Why can heads share keys but keep their own questions?", options: ["Questions are cheaper to compute", "Only keys and values of old words have to be stored. The question is needed once, for the current word", "Keys are always the same anyway"], answer: 1, explain: "The memory goes into what’s kept for all words so far. Questions are never kept, so sharing them would save nothing." },
            { q: "A model has 40 heads and 8 sets of keys and values. How much smaller are its notes than with ordinary attention?", options: ["5 times", "8 times", "40 times"], answer: 0, explain: "40 heads share 8 sets, so 5 heads each. The notes shrink by a factor of 40 / 8 = 5." },
            { q: "Does sharing keys make training much cheaper?", options: ["Yes, that’s the main point", "Hardly. The gain comes when texts are written word by word", "It makes training slower"], answer: 1, explain: "In training, all words are worked out at once and no notes are kept between steps. The savings show when the model writes, one word at a time." },
          ]}
        />
        <Backlinks label="Builds on" items={[{ label: "Not computing it twice", href: `${R}/not-twice` }, { label: "Many readers at once", href: "/learn/large-language-models/many-readers" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/not-twice", label: "Not computing it twice" }} next={{ href: "/learn/attention-and-transformers/many-experts", label: "Many experts, few at work" }} />
    </article>
  );
}
