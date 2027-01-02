import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Backlinks } from "@/components/Backlinks";
import { Counts, Facts } from "@/components/textDraw";
import { WhatSurvivesLab } from "@/components/labs/WhatSurvivesLab";
import { CAFE_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";

export const metadata = {
  title: "Text as numbers — Manifold",
  description:
    "A model multiplies numbers, and a sentence isn't one. The ways of turning text into a row of numbers, what each of them throws away, and how to know which loss your job can afford. With a lab that compares two sentences in three ways.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

const codeCount = `# The simplest way: one column for each word, and count.
texts = [
    "the coffee was good not bad",
    "the coffee was bad not good",
]

# 1. Collect every word that comes up anywhere.
columns = []
for text in texts:
    for word in text.split():
        if word not in columns:
            columns.append(word)
print("columns:", columns)

# 2. For each text, count each of those words.
for text in texts:
    words = text.split()
    row = []
    for column in columns:
        row.append(words.count(column))
    print(row, "<-", text)`;
const outCount = `columns: ['the', 'coffee', 'was', 'good', 'not', 'bad']
[1, 1, 1, 1, 1, 1] <- the coffee was good not bad
[1, 1, 1, 1, 1, 1] <- the coffee was bad not good`;

export default function TextAsNumbersPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Beginner"]}
        title={<>A computer can&rsquo;t read</>}
        intro={<>Twelve guests review a café. You see at a glance who was happy. A model can&rsquo;t even start, because it only multiplies numbers, and &ldquo;the soup was cold&rdquo; isn&rsquo;t one.</>}
      />

      <div className="lesson">
        <h2>Every model wants a row of numbers</h2>
        <p>
          Think of the models you know. A <Link href="/learn/linear-regression" style={link}>line</Link> multiplies each number by a weight and adds up. <Link href="/learn/k-nearest-neighbors" style={link}>Nearest neighbours</Link> measures distances. A{" "}
          <Link href="/learn/perceptron-to-mlp" style={link}>network</Link> does many weighted sums. All of them take a row of numbers, and every row has to have the same length, with the same meaning in the same column.
        </p>
        <p>
          A text has none of that. One review has 4 words, another has 9. And what would the third column mean?
        </p>

        <h2>Why not just number the words?</h2>
        <p>
          Your first idea might be a list: soup is 1, cake is 2, coffee is 3. That does give numbers. But a model takes numbers at their word. It would believe that coffee is three times as much as soup, and that cake lies exactly halfway between them. You never said that. You only wanted three
          different names.
        </p>
        <p>
          So numbers for text have to be built, and there&rsquo;s more than one way. The oldest one gives every word a <strong>column of its own</strong> and counts:
        </p>
        <Counts cols={["cake", "coffee", "great", "and", "soup"]} rows={[{ name: "great cake and great coffee", cells: [1, 1, 2, 1, 0] }, { name: "cold soup and slow service", cells: [0, 0, 0, 1, 1] }]} caption="Counts of five words in two reviews" />
        <p>
          Now every review is a row of the same length, and a column always means the same word. A model can work with that. But something got lost on the way. Look for it yourself.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>&ldquo;The coffee was good, not bad.&rdquo; &ldquo;The coffee was bad, not good.&rdquo; You count the words of both. How different are the two rows?</>}
          options={["Very different, they say the opposite", "They differ in two columns", "They’re exactly the same"]}
          nudge="Locked in. The lab opens with these two."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the three pairs. For each one, ask which way of counting is blind and which one still sees something. Then type two sentences of your own that mean the same and share no word.</>}
          insight={<>Good and bad reviews can have the <em>same</em> counts (likeness 1.00), and two happy reviews can have <em>nothing</em> in common (0.00). Pairs of words notice the changed order (0.40). A typing mistake hurts whole words (0.86) more than groups of three letters (0.95). No way
            wins everywhere.</>}
        >
          <WhatSurvivesLab />
        </LabFrame>

        <h2>Every way throws something away</h2>
        <p>
          You can&rsquo;t squeeze a sentence into a fixed row of numbers and keep everything. So the useful question isn&rsquo;t &ldquo;which way is right?&rdquo; but <strong>&ldquo;what does it lose, and does my job need that?&rdquo;</strong> These are the ways you&rsquo;ll meet in this track:
        </p>
        <Facts
          head={["Way", "It keeps", "It loses"]}
          rows={[
            [<Link key="a" href={`${R}/bag-of-words`} style={link}>Bag of words</Link>, "which words, and how often", "their order"],
            [<Link key="b" href={`${R}/pairs-and-triples`} style={link}>Pairs of words</Link>, "which word follows which", "anything further apart, and it needs far more columns"],
            [<Link key="c" href={`${R}/rare-words`} style={link}>TF-IDF</Link>, "which words make this text special", "order, like the bag"],
            [<Link key="d" href={`${R}/neighbours`} style={link}>Word vectors</Link>, "which words are used alike", "which of its meanings a word has here"],
          ]}
        />
        <p>
          Losing something is fine if you don&rsquo;t need it. Take {big(facts.cut.posts)} real messages from 20 internet forums, about hockey, space travel, motorbikes and so on, and ask which forum a message came from. A simple straight-line model on plain word counts sorts {share(facts.count.score.counts)} of the unseen
          ones correctly. Guessing would get 5%. If somebody writes <em>puck</em>, you don&rsquo;t need the order of the words.
        </p>
        <p>
          Now ask instead whether a guest was happy. &ldquo;Good, not bad&rdquo; and &ldquo;bad, not good&rdquo; have the same counts, so no model in the world can tell them apart from counts alone. The information was gone before the model saw anything.
        </p>

        <CodeBlock setup={CAFE_SETUP} fromScratch={codeCount} />
        <CodeOutput>{outCount}</CodeOutput>
        <p>
          Two opposite reviews, one and the same row. Whatever you train on these rows has to give both the same answer.
        </p>

        <Callout color={BLUE} title="Before you blame the model">
          <p style={{ marginBottom: 0 }}>
            When a text model makes a silly mistake, first look at the numbers it was given. Do two texts with different answers have the same row? Then a bigger model won&rsquo;t help. You need another way of turning text into numbers.
          </p>
        </Callout>

        <h2>The way ahead</h2>
        <p>
          First you cut text into pieces, which is harder than it sounds. Then you count them, and see how far that goes and where it stops. After that, words become points in space, so that <em>hot</em> lies close to <em>warm</em>. And at the end you choose, with a table of what each way costs.
          Everything after this track, up to <Link href="/map" style={link}>transformers</Link>, starts from these numbers.
        </p>

        <Backlinks items={[{ label: "What a model really is", href: "/learn/linear-regression/what-a-model-really-is" }, { label: "Similarity & distance", href: "/learn/k-nearest-neighbors/similarity-and-distance" }]} />
        <Backlinks label="Where it's used for a real job" items={[{ label: "The message-routing capstone", href: "/learn/message-routing-capstone" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation", label: "Optimisers" }} next={{ href: "/learn/text-as-numbers/tokens", label: "Tokens: what’s one word?" }} />
    </article>
  );
}
