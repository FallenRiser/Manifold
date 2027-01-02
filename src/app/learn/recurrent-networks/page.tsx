import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { Strip } from "@/components/textDraw";
import { PeepholeLab } from "@/components/labs/PeepholeLab";

export const metadata = {
  title: "Recurrent networks — Manifold",
  description:
    "Text, music, temperatures and clicks come one after the other, and the order carries the meaning. Which models can use it, how far back they can look, and why one small sentence about a dog is enough to test them all.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeBag = `from itertools import product

# Each noun in the sentence is singular (0) or plural (1). The first one is the subject.
# A bag of words can count them, but it can't tell which one came first.
for others in range(6):
    votes = {}                                    # how many plurals are in the bag -> what the verb was
    for numbers in product([0, 1], repeat=1 + others):
        bag = sum(numbers)
        votes.setdefault(bag, []).append(numbers[0])

    right = 0                                     # the best any model can do: the more frequent verb for each bag
    for verbs in votes.values():
        right += max(verbs.count(0), verbs.count(1))
    print(others, "other nouns: at best", round(100 * right / 2 ** (1 + others), 1), "% right")`;
const outBag = `0 other nouns: at best 100.0 % right
1 other nouns: at best 75.0 % right
2 other nouns: at best 75.0 % right
3 other nouns: at best 68.8 % right
4 other nouns: at best 68.8 % right
5 other nouns: at best 65.6 % right`;

export default function OneThingAfterAnotherPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Beginner"]}
        title={<>One thing after another</>}
        intro={<>&ldquo;The dog near the cats behind the kings&hellip;&rdquo; Does it <em>run</em>, or does it <em>runs</em>? You know at once. For a model that sees a heap of words, or only the last three, it&rsquo;s a coin flip.</>}
      />

      <div className="lesson">
        <h2>The order is the message</h2>
        <p>
          A sentence comes word by word. So do notes, heartbeats, temperatures and the pages somebody clicks on. In a table of flats or patients, you can shuffle the columns and nothing is lost. Shuffle a sentence, and it says something else:
        </p>
        <Strip items={["the", "dog", "near", "the", "cats", "runs"]} on={(_, i) => i === 1 || i === 5} />
        <Strip items={["the", "cats", "near", "the", "dog", "run"]} on={(_, i) => i === 1 || i === 5} />
        <p>
          The same words, in another order, need another verb. The verb has to match its subject, and the subject is the <em>first</em> noun, not the nearest one and not the most frequent one.
        </p>
        <p>
          Such data has a second property. The length isn&rsquo;t fixed. One sentence has 6 words and the next one 40, while the models you know want a row of numbers that&rsquo;s always equally long.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>You may see only the last three words of a sentence like &ldquo;the dog near the cats behind the kings&rdquo;. How often will you choose the right verb?</>}
          options={["Nearly always, the last noun is a good hint", "About three times out of four", "About half of the time"]}
          nudge="Locked in. Now try it yourself."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Play ten rounds with the last 3 words. Then allow yourself 11 words and play ten more. What did you use in the second game that you didn&rsquo;t have in the first?</>}
          insight={<>With three words, it&rsquo;s a coin flip, because the nouns in between are chosen at random. With the whole sentence, you&rsquo;re always right, and you only ever need <em>one</em> of the words. The problem isn&rsquo;t how <em>much</em> you see. It&rsquo;s whether the one word that counts is still there.</>}
        >
          <PeepholeLab />
        </LabFrame>

        <h2>Why the tools you have aren&rsquo;t enough</h2>
        <p>
          A <Link href="/learn/text-as-numbers/bag-of-words" style={link}>bag of words</Link> solves the problem of length: every text becomes one row of counts. But it throws the order away. How much does that cost here? You can work out the best that <em>any</em> model on top of a bag could do:
        </p>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeBag} />
        <CodeOutput>{outBag}</CodeOutput>
        <p>
          With no other noun, it&rsquo;s perfect. With one, a quarter is lost, because &ldquo;one singular, one plural&rdquo; leaves open which was first. And the more nouns there are, the closer it gets to a coin flip. No training and no bigger model can change that. The information isn&rsquo;t in the numbers.
        </p>

        <h2>One question for two tracks</h2>
        <p>
          We&rsquo;ll use these sentences all the way through this track and the next one. They&rsquo;re small, there&rsquo;s always exactly one right answer, and you can choose the distance between the subject and its verb. So every model faces the same question: <strong>how far back can it look?</strong>
        </p>
        <Facts
          head={["The idea", "What it looks at", "Its limit"]}
          rows={[
            [<Link key="a" href={`${R}/guessing-by-counting`} style={link}>Counting</Link>, "the last few words", "further back there’s nothing"],
            [<Link key="b" href={`${R}/the-recurrent-cell`} style={link}>A recurrent network</Link>, "its own notes about everything so far", "the notes have a fixed size, and it has to learn what to write down"],
            [<Link key="c" href={`${R}/the-lstm`} style={link}>Gates</Link>, "notes that it can keep or wipe on purpose", "more weights, and still one page of notes"],
            ["Attention (the next track)", "every word, again and again", "the work grows with every word"],
          ]}
        />
        <p>
          Don&rsquo;t think of these as old and new. Each of them is still the best choice somewhere, and at the end of the track you&rsquo;ll be able to say where.
        </p>

        <Callout color={BLUE} title="Before you reach for a recurrent network">
          <p style={{ marginBottom: 0 }}>
            Ask what happens if you shuffle your data. If the answer stays the same, order doesn&rsquo;t matter, and a bag or a table is simpler and usually better. To sort messages by topic, you don&rsquo;t need to know which word came first. To choose a verb, you do.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Word order is gone", href: "/learn/text-as-numbers/word-order" }, { label: "What a network computes", href: "/learn/perceptron-to-mlp" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers", label: "Text as numbers" }} next={{ href: "/learn/recurrent-networks/guessing-by-counting", label: "Guessing by counting" }} />
    </article>
  );
}
