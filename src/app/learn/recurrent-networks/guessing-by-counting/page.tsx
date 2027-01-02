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
import { NextWordLab } from "@/components/labs/NextWordLab";

export const metadata = {
  title: "Guessing by counting — Manifold",
  description:
    "The simplest language model there is: look at the last few words, and count what came next. With real counts from millions of words, a small model you can click through, and the choice that decides everything, how far to look back.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.count.show as unknown as Record<string, { n: number; top: [string, number, number][] }>;
const codeCount = `from collections import Counter

text = """the dog runs . the dogs run . the cat sleeps . the cats sleep .
the dog near the cat runs . the dogs near the cats run .
the cat near the dog sleeps . the cats near the dogs sleep .
the dog near the cats runs . the dogs near the cat run .""".split()

# For every word: which words came right after it, and how often?
came_next = {}
for word, next_word in zip(text, text[1:]):
    if word not in came_next:
        came_next[word] = Counter()
    came_next[word][next_word] += 1

for word in ["the", "dog", "cats"]:
    counts = came_next[word]
    total = sum(counts.values())
    print(word, "->", {w: f"{c} of {total}" for w, c in counts.most_common()})`;
const outCount = `the -> {'dog': '4 of 16', 'dogs': '4 of 16', 'cat': '4 of 16', 'cats': '4 of 16'}
dog -> {'near': '2 of 4', 'runs': '1 of 4', 'sleeps': '1 of 4'}
cats -> {'sleep': '1 of 4', 'run': '1 of 4', 'near': '1 of 4', 'runs': '1 of 4'}`;

export default function GuessingByCountingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Beginner"]}
        title={<>Guessing by counting</>}
        intro={<>Your phone suggests the next word. It doesn&rsquo;t need to understand you for that. It&rsquo;s enough to have counted, very often, what came next last time.</>}
      />

      <div className="lesson">
        <h2>A model that only counts</h2>
        <p>
          Take a lot of text. For each word, note which word came next. When somebody types &ldquo;I don&rsquo;t&rdquo;, look at your notes. In {big(facts.count.train)} words of real <Link href="/learn/text-as-numbers" style={link}>forum messages</Link>, this is what followed:
        </p>
        <Facts
          head={["After these words", "seen", "came next", "", ""]}
          nums={[1]}
          rows={["i", "i don't", "i don't know", "on the other"].map((k) => [<strong key="k">{k}</strong>, big(S[k].n), ...S[k].top.slice(0, 3).map(([w, , p]) => `${w} ${share(p)}`)])}
        />
        <p>
          The more words you look at, the surer you get. After <em>I</em>, nearly anything can come. After <em>I don&rsquo;t</em>, more than a quarter of the time it&rsquo;s <em>know</em>. After <em>on the other</em>, it&rsquo;s <em>hand</em> in three cases out of four.
        </p>
        <p>
          A model that gives every possible next word a chance is called a <strong>language model</strong>. This one, which looks at a fixed number of words and counts, has the name <strong>n-gram model</strong>. Looking back one word makes pairs, looking back two makes triples:
        </p>
        <MathBlock>{String.raw`P(\text{next}\mid \text{last } n) = \frac{\text{how often the last } n \text{ words were followed by this word}}{\text{how often the last } n \text{ words came up}}`}</MathBlock>
        <p>That&rsquo;s all the training there is. No slopes and no steps, one pass through the text.</p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A counting model has read sixteen correct sentences. Now it reads &ldquo;the dog near the cats&rdquo; and looks back <em>one</em> word. Which verb does it prefer?</>}
          options={["runs, because of the dog", "run or sleep, because of the cats", "It can’t say anything"]}
          nudge="Locked in. The lab opens with this sentence."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>The model is asked to go on after &ldquo;the dog near the cats&rdquo;. Go through the last word, the last 2, 3 and 5. When does it know the right verb? Then start again, look back 5 words, and build &ldquo;the king near the dogs&rdquo;.</>}
          insight={<>With one or two words, four words are equally likely, and even with three, <em>run</em> and <em>runs</em> are still level, because the dog is out of sight. With five words, only <em>runs</em> is left, and it&rsquo;s right. But &ldquo;the king near&rdquo; never came up in the sixteen sentences, and there the model has nothing at all. It can&rsquo;t know that a king is a noun like a dog.</>}
        >
          <NextWordLab />
        </LabFrame>

        <h2>Now in code</h2>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeCount} />
        <CodeOutput>{outCount}</CodeOutput>
        <p>
          After <em>cats</em> there may come <em>sleep</em>, <em>run</em>, <em>runs</em> or <em>near</em>. The model has seen all of them in correct sentences. It simply doesn&rsquo;t know what they depended on.
        </p>

        <h2>It can write, too</h2>
        <p>
          Start with a word, draw the next one according to its chances, then go on from there. That&rsquo;s how a language model writes, the smallest one and the largest one. With a short look back, each few words sound right and the whole makes no sense. You can try it in the lab: click along with one word of look back, and you&rsquo;ll soon have <em>the dog near the cats near the dogs run</em>.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>&ldquo;Thanks in&rdquo; came up {S["thanks in"].n} times in the messages, {S["thanks in"].top[0][1]} times followed by &ldquo;advance&rdquo;. What does the model say about &ldquo;thanks in <em>part</em>&rdquo;, seen {S["thanks in"].top[1][1]} times?</>,
            options: ["Impossible", "A chance of about 1%", "The same chance as for any rare word"],
            answer: 1,
            explain: <>Four out of 375 is 1.1%. Rare isn&rsquo;t impossible. But a word that <em>never</em> came up there gets a chance of exactly 0, and the next page shows why that&rsquo;s dangerous.</>,
          }]}
        />

        <Callout color={BLUE} title="Where it's still used">
          <p style={{ marginBottom: 0 }}>
            Counting models are tiny, fast, and need no graphics card. They correct typing, rank what a speech recogniser might have heard, and notice when a text looks unlike the ones before. And they&rsquo;re the rival that every neural language model should be compared with first.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Pairs and triples of words", href: "/learn/text-as-numbers/pairs-and-triples" }, { label: "Conditional probability", href: "/learn/math-foundations/events-and-conditioning" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks", label: "One thing after another" }} next={{ href: "/learn/recurrent-networks/how-surprised", label: "How surprised was the model?" }} />
    </article>
  );
}
