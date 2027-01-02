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
import { DullLab } from "@/components/labs/DullLab";

export const metadata = {
  title: "Why the likeliest text is dull — Manifold",
  description:
    "What happens if a model always takes the most likely word: loops. Real texts by an open model under six settings, with the repetitions marked, why people surprise each other on purpose, and what helps.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const D = facts.dull as unknown as Record<string, { repeats: number; "different words": number; bits: number }>;
const codeLoop = `from collections import Counter, defaultdict

text = ("the sea was calm and the sky was blue and the sea was calm and the boat was old "
        "and the man was old and the sky was grey and the sea was rough and the boat was small").split()

after = defaultdict(Counter)                       # a tiny model: what follows these two words?
for a, b, c in zip(text, text[1:], text[2:]):
    after[a, b][c] += 1

line = ["the", "sea"]
for _ in range(18):
    line.append(after[line[-2], line[-1]].most_common(1)[0][0])      # always the likeliest
print(" ".join(line))`;
const outLoop = `the sea was calm and the sky was blue and the sky was blue and the sky was blue and`;

export default function WhyLikelyIsDullPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Why the likeliest text is dull</>}
        intro={<>Always take the likeliest word. That must give the best text, mustn&rsquo;t it? Let the model try.</>}
      />

      <div className="lesson">
        <h2>The obvious idea</h2>
        <p>
          The model knows how likely each word is. So why the dice? Take the likeliest word each time, and you get the likeliest text. This is called <strong>greedy</strong>. For short answers, it works well. For a story, watch what happens.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A model carries on with &ldquo;Last night I had a strange dream.&rdquo;, 140 words long, always with the likeliest word. What will be wrong with the text?</>}
          options={["Nothing, it’s the best one possible", "It makes grammatical mistakes", "At some point it repeats itself"]}
          nudge="Locked in. Read the real text in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Read the first text aloud. What&rsquo;s marked in red has already been said. Then warm it up step by step. At which setting would you like to read on? And from where on does it make no sense any more?</>}
          insight={<>A kitchen, a white dress, a box of chocolates, and then the same kitchen again, word for word. It can&rsquo;t find a way out. At temperature 0.5, the circles are already rare. At 1 with top-p, the text moves on and stays readable. From 1.5 on, it&rsquo;s word salad.</>}
        >
          <DullLab />
        </LabFrame>

        <Facts
          head={["Setting", "Four words that came before", "Different words", "Surprise for each word"]}
          nums={[1, 2, 3]}
          rows={Object.keys(D).map((k) => [k, share(D[k].repeats), share(D[k]["different words"]), `${D[k].bits.toFixed(1)} bits`])}
        />
        <p>
          With the likeliest word every time, {share(D["always the likeliest"].repeats)} of all groups of four words have already come before in the same text. A bit of chance is enough to break the circle. But look at the last column. At temperature 1 without a cut, each word is a surprise of {D["temperature 1"].bits.toFixed(1)} bits, and some of them come from the tail. With top-p 0.9, it&rsquo;s {D["temperature 1, top-p 0.9"].bits.toFixed(1)}. That&rsquo;s about how ordinary text feels.
        </p>

        <h2>How a loop begins</h2>
        <p>You can see it with a tiny model that looks back two words. It always takes what followed most often:</p>
        <CodeBlock setup={""} fromScratch={codeLoop} />
        <CodeOutput>{outLoop}</CodeOutput>
        <p>
          As soon as the same two words turn up again, everything after them must be the same again. A large model looks back much further, but it has the same weakness, even a stronger one. It has learned that what&rsquo;s been said once in a text is often said again. So each repetition makes the next one <em>more</em> likely. It can&rsquo;t get out by itself.
        </p>

        <h2>People aren&rsquo;t like that</h2>
        <p>
          Measure how likely the words of a real text are, one by one. The line jumps: easy, easy, <em>surprise</em>, easy, <em>surprise</em>. We say what the other person doesn&rsquo;t know yet, otherwise we needn&rsquo;t say it. A text without a single surprise tells you nothing. So the likeliest text isn&rsquo;t the most <em>typical</em> one, just as the likeliest result of a hundred coin tosses with a slightly loaded coin, a hundred heads, never comes up in practice.
        </p>

        <h2>What helps</h2>
        <Facts
          head={["Remedy", "What it does", "Drawback"]}
          rows={[
            ["draw, with top-p", "lets in some surprise, but no nonsense", "another text each time"],
            ["repetition penalty", "takes something off each word that has already come", "also punishes “the” and names that must be repeated"],
            ["no three words twice", "forbids exact repetitions", "gets into trouble with lists and code"],
            ["better training", "models trained on conversations loop less", "not in your hands"],
          ]}
        />

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>You&rsquo;re translating with a model and use beam search, which looks for the likeliest whole sentence. Why does that work well there, but not for stories?</>,
            options: ["Translations are shorter", "The meaning is given, so there are only a few good sentences, and the likeliest one is one of them", "Beam search is more exact"],
            answer: 1,
            explain: <>In a translation, the input decides nearly everything. In a story, there are countless good ways to go on, and the likeliest is only the most ordinary one.</>,
          }]}
        />

        <Backlinks items={[{ label: "Beam search", href: "/learn/recurrent-networks/beam-search" }, { label: "Top-k and top-p", href: `${R}/top-k-and-top-p` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/top-k-and-top-p", label: "Top-k and top-p" }} next={{ href: "/learn/large-language-models/forcing-a-form", label: "Forcing a form" }} />
    </article>
  );
}
