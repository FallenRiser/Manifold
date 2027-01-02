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
import { GapWordLab } from "@/components/labs/GapWordLab";

export const metadata = {
  title: "Fill the gap, or carry on? — Manifold",
  description:
    "Two ways to learn from plain text: guess a hidden word from both sides (BERT), or guess the next word from the left (GPT). How much the right side is worth, measured on 154,281 real gaps, and why the weaker game won.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const G = facts.gap as unknown as Record<string, number>;
const codeHide = `import numpy as np

rng = np.random.default_rng(1)
text = "she put the bread in the oven and waited".split()

print("carry on:  every word is an exercise, seen from the left")
print("   ", " | ".join(f"{' '.join(text[max(0, i - 2):i])} -> {text[i]}" for i in (3, 6)))

hidden = rng.random(len(text)) < 0.15                          # BERT hides about 15% of the words
hidden[3] = True
print("fill gaps: a few words are hidden, the rest is seen from both sides")
print("   ", " ".join("___" if h else w for w, h in zip(text, hidden)), "->", [w for w, h in zip(text, hidden) if h])
print("exercises in this sentence:", len(text) - 1, "against", int(hidden.sum()))`;
const outHide = `carry on:  every word is an exercise, seen from the left
    put the -> bread | in the -> oven
fill gaps: a few words are hidden, the rest is seen from both sides
    she put ___ ___ in the oven and waited -> ['the', 'bread']
exercises in this sentence: 8 against 2`;

export default function FillOrCarryOnPage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Core idea"]}
        title={<>Fill the gap, or carry on?</>}
        intro={<>&ldquo;She put the ___ in the oven.&rdquo; You looked at the oven before you filled the gap. A model like GPT isn&rsquo;t allowed to do that.</>}
      />

      <div className="lesson">
        <h2>Two games with the same text</h2>
        <p>
          You can make exercises out of plain text in two ways. In the first game, you cut the text off and ask for the <strong>next word</strong>. In the second, you hide a word in the middle and ask for the <strong>gap</strong>. The first game made <strong>GPT</strong>, the second <strong>BERT</strong>. Both came out in 2018, and for some years BERT was the more famous one.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>You may see two words near a gap. Either the two before it, or one before and one after. Which helps more?</>}
          options={["The two before, they belong together", "One on each side", "It makes no difference, two words are two words"]}
          nudge="Locked in. Play a few gaps in the lab and see how you do yourself."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Guess the hidden word from the two before it, and write it down. Then look at the word that follows. Would you change your mind? Play at least five gaps.</>}
          insight={<>Plain counting on real messages gets {share(G["two words to the left"], 1)} of the gaps right if it sees two words before, and {share(G["one word on each side"], 1)} with one on each side. The same amount of context, a third more right. What comes <em>after</em> a word says a lot about it.</>}
        >
          <GapWordLab />
        </LabFrame>

        <h2>Side by side</h2>
        <CodeBlock setup={""} fromScratch={codeHide} />
        <CodeOutput>{outHide}</CodeOutput>
        <Facts
          head={["", "Fill the gap (BERT)", "Carry on (GPT)"]}
          rows={[
            ["Sees", "both sides", "only what came before"],
            ["Built as", <Link key="a" href="/learn/attention-and-transformers/the-encoder" style={link}>an encoder, no cover</Link>, <Link key="b" href="/learn/attention-and-transformers/no-peeking" style={link}>with a cover</Link>],
            ["Exercises in a sentence", "about every seventh word", "every word"],
            ["Good at", "understanding: sorting texts, finding, comparing", "writing, and everything you can write as a text"],
            ["Can it write?", "not really. Which gap should it fill first?", "yes, word by word"],
          ]}
        />

        <h2>Why did the weaker game win?</h2>
        <p>
          BERT understands a single sentence better, because it sees all of it. But it needs a new last layer and labelled examples for each job. GPT has it harder with every single guess, and still it won, for two reasons. It learns from <em>every</em> word instead of every seventh. And above all: it can <strong>write</strong>. So any job that can be put into words can be given to it <Link href={`${R}/examples-in-the-prompt`} style={link}>without training it again</Link>.
        </p>
        <p>
          BERT and its relatives haven&rsquo;t died out, though. If you want to sort a million emails, a BERT with 100 million weights does it on an ordinary computer, faster, cheaper and often just as well. And the models that turn text into <Link href={`${R}/looking-things-up`} style={link}>vectors for searching</Link> are nearly all of this kind.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>You train a model on &ldquo;carry on&rdquo;, but forget the cover. What will the loss do?</>,
            options: ["Stay higher than usual", "Fall to nearly 0, and the model is useless", "Nothing special"],
            answer: 1,
            explain: <>Without the cover, it can see the word that it&rsquo;s supposed to guess. So it learns to copy it. When it has to write, there&rsquo;s nothing to copy yet. A loss that&rsquo;s too good to be true usually isn&rsquo;t true.</>,
          }]}
        />

        <Backlinks items={[{ label: "The encoder", href: "/learn/attention-and-transformers/the-encoder" }, { label: "Reading both ways", href: "/learn/recurrent-networks/both-ways" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/where-the-text-comes-from", label: "Where the text comes from" }} next={{ href: "/learn/large-language-models/training-a-small-one", label: "Training a small one" }} />
    </article>
  );
}
