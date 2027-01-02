import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { BagLab } from "@/components/labs/BagLab";
import { CAFE_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";

export const metadata = {
  title: "Bag of words — Manifold",
  description:
    "Count every word, forget the order, and give each word a weight. The oldest way of turning text into numbers still sorts two thirds of real forum messages into the right one of 20 forums. A lab with a model trained on twelve reviews, and the code from scratch.",
};

const BLUE = "var(--c-regression)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

const codeBag = `# Step 1: the columns. Every word of the training reviews gets one, in alphabetical order.
columns = sorted(set(" ".join(reviews).split()))

# Step 2: one row of counts for each review.
def to_row(text):
    counts = Counter(text.split())
    return [counts[word] for word in columns]

table = np.array([to_row(text) for text in reviews])
print("rows and columns:", table.shape)

# Step 3: a new review becomes a row with the SAME columns.
new = "great soup and great soup but terrible music"
row = to_row(new)
for word, count in zip(columns, row):
    if count > 0:
        print("  ", word, count)

unknown = [word for word in new.split() if word not in columns]
print("no column for:", unknown)`;
const outBag = `rows and columns: (12, 28)
   and 1
   great 2
   soup 2
no column for: ['but', 'terrible', 'music']`;
const bagWithLibrary = `from sklearn.feature_extraction.text import CountVectorizer

# The same three steps in one object.
bag = CountVectorizer(token_pattern=r"[a-z]+")
table = bag.fit_transform(reviews)      # finds the columns AND counts
print("rows and columns:", table.shape)

new = "great soup and great soup but terrible music"
row = bag.transform([new]).toarray()[0]  # only counts, with the old columns
for word, count in zip(bag.get_feature_names_out(), row):
    if count > 0:
        print("  ", word, count)`;

export default function BagOfWordsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Core idea"]}
        title={<>Bag of words</>}
        intro={<>Cut a review into its words, throw them into a bag, and shake. Could somebody who only looks into the bag still say whether the guest was happy? Surprisingly often, yes.</>}
      />

      <div className="lesson">
        <h2>One column for each word, and count</h2>
        <p>
          You have three steps. First you go through all your training texts and collect every word that comes up. These words are the <strong>columns</strong>, and together they&rsquo;re called the <strong>vocabulary</strong>. Then you turn each text into a row: under each word you write how often it comes
          up in this text. Most entries are 0. And when a new text arrives, you use the <em>same</em> columns.
        </p>
        <p>
          The row knows which words were there and how many times. It doesn&rsquo;t know their order. That&rsquo;s why people call it a <strong>bag of words</strong>.
        </p>

        <h2>What a model does with it</h2>
        <p>
          The simplest model gives each word a <strong>weight</strong>. <em>Great</em> gets a positive one, <em>cold</em> a negative one. The score of a text is the sum of the weights of all its words, plus a constant:
        </p>
        <MathBlock>{r`\text{score} = b + w_1 x_1 + w_2 x_2 + \dots + w_n x_n`}</MathBlock>
        <p>
          Here <M>{r`x_1`}</M> is how often the first word comes up, and <M>{r`w_1`}</M> is its weight. You know this formula. It&rsquo;s <Link href="/learn/logistic-regression" style={link}>logistic regression</Link>, with words as features. If the score is above 0, the model says &ldquo;happy&rdquo;. The weights are learned from
          the twelve reviews.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The model learns its weights from only twelve reviews. Which of these words gets a clearly positive weight, although it says nothing about happiness?</>}
          options={["the", "and", "cold"]}
          nudge="Locked in. Go through a few reviews in the lab and read the small numbers under the words."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the reviews and watch the weight under each word. Shake the bag: does the score move? Then take the first two reviews in the list, the ones about good and bad coffee. What do you notice about their scores?</>}
          insight={<>The first two reviews contain the same six words, so they get the same score, &minus;0.01, and one of them has to be wrong. The other ten are all right. And <em>and</em> has the weight +0.89, only because happy guests happened to write it more often in these twelve. With so few texts, the model
            also learns accidents.</>}
        >
          <BagLab />
        </LabFrame>

        <h2>How far does it get on real text?</h2>
        <p>
          On the {big(facts.cut.posts)} forum messages, a straight-line model on plain counts puts <strong>{share(facts.count.score.counts, 1)}</strong> of the unseen messages into the right one of 20 forums. That&rsquo;s remarkable for something that can&rsquo;t tell &ldquo;dog bites man&rdquo; from &ldquo;man bites dog&rdquo;. A
          topic shows in <em>which</em> words people use, not in how they arrange them.
        </p>
        <p>
          Counting is also fast, needs no graphics card, and you can read the result. Look at the ten words with the largest weights, and you know what the model goes by. No other method in this family gives you that so easily.
        </p>

        <CodeBlock setup={CAFE_SETUP} fromScratch={codeBag} withLibrary={bagWithLibrary} />
        <CodeOutput>{outBag}</CodeOutput>
        <p>
          The new review has eight words, but only three different ones have a column. <em>But</em>, <em>terrible</em> and <em>music</em> never came up in training, so they&rsquo;re dropped. For this model the guest simply loved the soup.
        </p>

        <Callout color={BLUE} title="The columns come from the training texts only">
          <p style={{ marginBottom: 0 }}>
            It&rsquo;s tempting to collect the vocabulary from all texts, including the test ones. Then your test looks better than real life, because in real life new words <em>do</em> get lost. In the library: <code>fit_transform</code> on the training texts, and only <code>transform</code> on everything else. It&rsquo;s the same{" "}
            <Link href="/learn/data-workflow/the-many-faces-of-leakage" style={link}>leak</Link> as with any other step that learns from data.
          </p>
        </Callout>

        <Quiz
          accent={BLUE}
          quick
          questions={[
            {
              q: <>Your vocabulary has 5,000 words. How long is the row for a text of 12 words?</>,
              options: ["12", "At most 12", "5,000"],
              answer: 2,
              explain: <>Every text gets a row with one place for each word of the vocabulary, however short it is. At most 12 of the 5,000 places are not 0. The next page is about what to do with all those zeros.</>,
            },
          ]}
        />
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/pieces-by-hand", label: "Merging pieces by hand" }} next={{ href: "/learn/text-as-numbers/a-wide-empty-table", label: "A wide, empty table" }} />
    </article>
  );
}
