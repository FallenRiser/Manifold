import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { Backlinks } from "@/components/Backlinks";

export const metadata = {
  title: "Choosing a representation — Manifold",
  description:
    "Counts, rarity weights, pairs, pieces, vectors: which one for which job? All the measurements of the track in one table, an order in which to try things, three cases to decide, and a final check.",
};

const BLUE = "var(--c-regression)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const C = facts.count.score as Record<string, number>;
const U = facts.use.score as Record<string, number[]>;

export default function ChoosingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Practitioner"]}
        title={<>Choosing a representation</>}
        intro={<>A new text project lands on your desk. Somebody says &ldquo;just use a transformer&rdquo;. Somebody else says &ldquo;counting words is enough&rdquo;. Both may be right. How do you find out in one afternoon?</>}
      />

      <div className="lesson">
        <h2>Everything we measured, side by side</h2>
        <p>One job, {big(facts.cut.train)} labelled training messages, {big(facts.cut.test)} unseen ones, 20 forums, and always a simple straight-line model behind the numbers:</p>
        <Facts
          head={["The message as numbers", "Sorted correctly", "With 2 labels for each forum"]} nums={[1, 2]} on={4}
          rows={[
            ["counts", share(C.counts, 1), "–"],
            ["count × rarity (TF-IDF)", share(C["tf-idf, log counts"], 1), share(U["tf-idf"][0], 1)],
            ["the same with pairs of words", share(C["with pairs"], 1), "–"],
            ["weighted mean of word vectors", share(U["weighted mean"][4], 1), share(U["weighted mean"][0], 1)],
            ["TF-IDF and vectors side by side", share(U.both[4], 1), share(U.both[0], 1)],
          ]}
        />
        <p>
          Two things stand out. With many labels, the plain old TF-IDF is within a point of the best, and it needs a second to train. With two labels for each forum, vectors lift the score from {share(U["tf-idf"][0])} to {share(U["weighted mean"][0])}. So the first question isn&rsquo;t about models at all. It&rsquo;s: <strong>how many labelled texts do I have?</strong>
        </p>

        <h2>The order in which to try things</h2>
        <ol>
          <li><strong>Read thirty texts yourself.</strong> Does the answer lie in single words, in the order, or between the lines? If <em>you</em> can&rsquo;t decide it from the text, no representation will.</li>
          <li><strong>TF-IDF with a linear model.</strong> Lowercase, words that came up in at least two texts, dampened counts. It takes an hour, and everything else has to beat it.</li>
          <li><strong>Look at its mistakes.</strong> Unknown words? Then pieces or vectors. Turned round by a <em>not</em>? Then pairs. Two words for one thing? Then vectors.</li>
          <li><strong>Put vectors beside it</strong>, if labels are few or the wording varies a lot.</li>
          <li><strong>A pretrained sentence model</strong>, if the step before wasn&rsquo;t enough and you can afford to run it.</li>
        </ol>
        <p>Stop as soon as it&rsquo;s good enough for the job. Every step further costs money, and somebody has to look after it.</p>

        <h2>Three cases</h2>
        <DecisionPoint
          accent={BLUE}
          question={<>An airline wants to sort 50,000 labelled emails into 12 departments. It must run on an old server, and the staff want to see why an email went where it went.</>}
          options={[
            { label: "TF-IDF with a linear model", verdict: "best", response: <>Plenty of labels, a question of topic, a weak computer, and a wish for reasons. This is its home ground. You can show the five words that decided.</> },
            { label: "Mean of word vectors", verdict: "close", response: <>It would run, and it would be a few points worse with that many labels. And &ldquo;number 37 of the vector was large&rdquo; isn&rsquo;t a reason that anybody accepts.</> },
            { label: "A large language model", verdict: "miss", response: <>It could do it, but not on an old server, not for free, and not with a reason you can rely on. Compare it with the simple model first. Often the difference is a point or two.</> },
          ]}
        />
        <DecisionPoint
          accent={BLUE}
          question={<>A shop wants to find reviews in which the customer is unhappy although they use friendly words: &ldquo;great, another hour in the queue&rdquo;.</>}
          options={[
            { label: "TF-IDF, single words", verdict: "miss", response: <><em>Great</em> gets a good weight, and that&rsquo;s that. The clue lies in how the parts go together, and a bag of words has thrown that away.</> },
            { label: "TF-IDF with pairs of words", verdict: "close", response: <>It catches <em>not good</em> and <em>another hour</em>. It won&rsquo;t catch irony. As a first line to compare with, it&rsquo;s the right choice.</> },
            { label: "A model that reads the sentence in order", verdict: "best", response: <>Here the order and the whole sentence matter. A pretrained transformer is the tool for this. Measure it against the pairs, though, so that you know what you get for the extra cost.</> },
          ]}
        />
        <DecisionPoint
          accent={BLUE}
          question={<>A library wants a search that finds books on <em>illness</em> when somebody types <em>disease</em>. There are no labels at all.</>}
          options={[
            { label: "Cosine between TF-IDF rows", verdict: "close", response: <>It needs no labels, and for exact names and titles it&rsquo;s hard to beat. But <em>illness</em> and <em>disease</em> are two columns with nothing in common.</> },
            { label: "Cosine between sentence or word vectors, together with TF-IDF", verdict: "best", response: <>The vectors find the relatives, and TF-IDF finds the exact name. Search engines combine the two for this reason. No labels needed for either.</> },
            { label: "Train an embedding layer on the search words", verdict: "miss", response: <>Without labels there&rsquo;s nothing to train it on. Borrow vectors, or learn them from the texts of the books.</> },
          ]}
        />

        <Quiz
          accent={BLUE}
          title="The whole track in four questions"
          questions={[
            { q: <>Which of these does TF-IDF repair, compared with plain counts?</>, options: ["Word order", "The weight of common words", "Two words for one thing"], answer: 1, explain: <>It multiplies each count by the rarity of the word. Order and kinship are lost just as before.</> },
            { q: <>Why does cosine beat distance for rows of counts?</>, options: ["It’s faster", "It ignores how long the text is", "It knows synonyms"], answer: 1, explain: <>A long text has large counts and lies far out. The angle only looks at the proportions. In our measurement, the nearest message came from the same forum in {share(facts.count.same_forum_cos)} of the cases by angle, and in {share(facts.count.same_forum_dist)} by distance.</> },
            { q: <><em>Good</em> and <em>bad</em> have nearly the same vector. Why?</>, options: ["The training failed", "They stand in the same places", "Both are common"], answer: 1, explain: <>Vectors made from neighbours know how a word is <em>used</em>. &ldquo;The soup was &hellip;&rdquo; can go on with either.</> },
            { q: <>You have 40 labelled texts and a million without labels. What do you do with the million?</>, options: ["Nothing, they have no labels", "Learn word vectors from them", "Label them with the model and train on that"], answer: 1, explain: <>Learn the language from the heap and the job from the forty. The third way exists too, but a model that trains on its own guesses also learns its own mistakes.</> },
          ]}
        />

        <Callout color={BLUE} title="What comes next">
          <p style={{ marginBottom: 0 }}>
            Every representation in this track is a bag in the end. What&rsquo;s still missing is a model that goes through a sentence <em>word by word</em>, remembers what came before, and knows at the end who bit whom. It starts from the embedding layer that you&rsquo;ve just met.
          </p>
        </Callout>

        <Backlinks label="Put it to work" items={[{ label: "The message-routing capstone", href: "/learn/message-routing-capstone" }, { label: "Naive Bayes for text", href: "/learn/naive-bayes/naive-bayes-for-text" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/what-vectors-pick-up", label: "What vectors pick up from us" }} next={{ href: "/learn/recurrent-networks", label: "Recurrent networks", lead: "Next track:" }} />
    </article>
  );
}
