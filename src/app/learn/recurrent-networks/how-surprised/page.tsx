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
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { PerplexityLab } from "@/components/labs/PerplexityLab";

export const metadata = {
  title: "How surprised was the model? — Manifold",
  description:
    "Cross-entropy and perplexity, explained with halvings: how to score a model that gives chances instead of answers, what a perplexity of 122 means, and why a single impossible word ruins everything. With a lab and real numbers from forum posts.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const C = facts.count;
const codeBits = `import math

# The chance a model had given to each word that really came next
chances = [0.5, 0.05, 0.25, 0.05, 0.5]

total = 0
for p in chances:
    bits = -math.log2(p)                  # how many halvings from 1 down to p
    total += bits
    print(f"chance {p:<5} surprise {bits:.2f} bits")

mean = total / len(chances)
print("mean surprise:", round(mean, 2), "bits")
print("perplexity:   ", round(2 ** mean, 2))`;
const outBits = `chance 0.5   surprise 1.00 bits
chance 0.05  surprise 4.32 bits
chance 0.25  surprise 2.00 bits
chance 0.05  surprise 4.32 bits
chance 0.5   surprise 1.00 bits
mean surprise: 2.53 bits
perplexity:    5.77`;

export default function HowSurprisedPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>How surprised was the model?</>}
        intro={<>Two models guess the next word. Both are wrong most of the time, because so is everybody. So how do you say which one is better?</>}
      />

      <div className="lesson">
        <h2>Right or wrong is the wrong question</h2>
        <p>
          &ldquo;The guest ordered a&hellip;&rdquo; Coffee? Tea? Cake? Nobody can get this right every time. So don&rsquo;t ask whether the model&rsquo;s first choice was right. Ask <strong>how much chance it had given to the word that came</strong>. A good model gives a lot to what happens and little to what doesn&rsquo;t.
        </p>

        <h2>Count the halvings</h2>
        <p>
          If the word had a chance of one half, you&rsquo;re a little surprised. With one quarter, more. Each halving of the chance adds one unit of surprise, and that unit is called a <strong>bit</strong>:
        </p>
        <MathBlock>{String.raw`\text{surprise} = -\log_2 p \qquad\quad p = \tfrac12:\ 1\ \text{bit},\quad p = \tfrac14:\ 2\ \text{bits},\quad p = \tfrac1{1000}:\ \approx 10\ \text{bits}`}</MathBlock>
        <p>
          Read a text that the model hasn&rsquo;t seen, note the surprise at each word, and take the mean. That&rsquo;s the <Link href="/learn/math-foundations/kl-divergence" style={link}>cross-entropy</Link>, the same number that networks for classification are trained on. The lower, the better.
        </p>

        <h2>From bits to a number you can picture</h2>
        <p>
          &ldquo;7.4 bits a word&rdquo; says little to most people. So turn it back: raise 2 to that power. The result is the <strong>perplexity</strong>:
        </p>
        <MathBlock>{String.raw`\text{perplexity} = 2^{\,\text{mean surprise in bits}}`}</MathBlock>
        <p>
          It&rsquo;s the number of equally likely words that would leave you just as unsure. Perplexity 10 means: as if you had to pick one of ten words at each step, all equally likely. Perplexity 1 means the model always knew.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A model is absolutely sure of four words, and right each time. To the fifth word it had given a chance of one in a thousand. What&rsquo;s its perplexity over the five?</>}
          options={["About 1.2, it was nearly perfect", "About 4", "About 200, a fifth of 1,000"]}
          nudge="Locked in. The lab has a button for this case."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Click &ldquo;10% for every word&rdquo; first. What does the perplexity say? Then click &ldquo;certain, and once badly wrong&rdquo;, and after that raise only the worst word from 0.1% to 1%.</>}
          insight={<>Ten percent everywhere gives exactly 10. One bad surprise among four perfect guesses gives 3.98, although four words cost nothing. Raising that one word from 0.1% to 1% brings it down to 2.51. Being badly wrong costs much more than being a little unsure, and that&rsquo;s where the cheapest gains are.</>}
        >
          <PerplexityLab />
        </LabFrame>

        <h2>What our counting models score</h2>
        <p>
          Here are the models from the last page, trained on {big(C.train)} words of forum posts and tested on {big(C.test)} words from posts they hadn&rsquo;t seen. They know {big(C.vocab - 1)} different words, and all others count as one word, &ldquo;unknown&rdquo;:
        </p>
        <Facts head={["Words it looks back", "Perplexity on new posts"]} nums={[1]} rows={C.perplexity.map((p, i) => [i === 0 ? "0 (only how common each word is)" : i, p.toFixed(1)])} />
        <p>
          Knowing nothing at all would give {big(C.vocab)}. Knowing how common each word is brings it to {Math.round(C.perplexity[0])}. One word of context cuts that to a third. And then the gains get small very quickly. The <Link href={`${R}/where-counting-runs-out`} style={link}>next page</Link> is about why.
        </p>

        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeBits} />
        <CodeOutput>{outBits}</CodeOutput>

        <h2>Never say never</h2>
        <p>
          What if the model had given the word a chance of 0? Then the surprise is infinite, and so is the perplexity of the whole text, because of one word. Pure counting does this all the time: whatever it hasn&rsquo;t seen, it calls impossible.
        </p>
        <p>
          The repair is to <strong>blend</strong>. If the last two words have never been followed by <em>wait</em>, ask the model that looks back only one word, and give it a part of the trust. How large a part? If many different words have followed here, a new one is likely, and the simpler model gets more:
        </p>
        <MathBlock>{String.raw`P(w\mid\text{last }n) = \frac{\text{count}(w) + k\cdot P(w\mid\text{last }n-1)}{N + k}`}</MathBlock>
        <p>
          N is how often you&rsquo;ve seen these last words, and k how many <em>different</em> words followed. All numbers in the table were made this way. Without it, every one of them would be infinite. You&rsquo;ll work one out <Link href={`${R}/recurrent-by-hand`} style={link}>by hand</Link> later.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Model A has a perplexity of 60 on texts cut into words. Model B has 12 on the same texts, cut into <Link href="/learn/text-as-numbers/pieces-of-words" style={link}>pieces of words</Link>. Which is better?</>,
            options: ["B, by a factor of five", "A, words are harder", "You can’t tell from these numbers"],
            answer: 2,
            explain: <>B makes more guesses for each word, and each of them is easier. Compare models only if they cut the text in the same way, or convert both to bits per <em>character</em>.</>,
          }]}
        />

        <Callout color={BLUE} title="In an interview">
          <p style={{ marginBottom: 0 }}>
            &ldquo;What is perplexity?&rdquo; &ldquo;Two to the mean surprise in bits, on text the model hasn&rsquo;t seen. It&rsquo;s the number of equally likely choices that would be just as confusing. Lower is better, it&rsquo;s at least 1, and you may only compare models that cut the text the same way and know the same words.&rdquo;
          </p>
        </Callout>

        <Backlinks items={[{ label: "Surprise and entropy", href: "/learn/math-foundations/entropy" }, { label: "Cross-entropy", href: "/learn/math-foundations/kl-divergence" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/guessing-by-counting", label: "Guessing by counting" }} next={{ href: "/learn/recurrent-networks/where-counting-runs-out", label: "Where counting runs out" }} />
    </article>
  );
}
