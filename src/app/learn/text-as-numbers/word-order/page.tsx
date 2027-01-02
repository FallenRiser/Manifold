import Link from "next/link";
import { M } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Backlinks } from "@/components/Backlinks";
import { GuessFromBagLab } from "@/components/labs/GuessFromBagLab";

export const metadata = {
  title: "Word order is gone — Manifold",
  description:
    "The dog bites the man, the man bites the dog: one bag, two stories. A game that nobody can win, how many sentences hide behind one row of counts, and which jobs can live with that.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function WordOrderPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Core idea"]}
        title={<>Word order is gone</>}
        intro={<>&ldquo;The dog bites the man&rdquo; is a small accident. &ldquo;The man bites the dog&rdquo; makes the newspaper. For a bag of words, it&rsquo;s the same event.</>}
      />

      <div className="lesson">
        <h2>A game you can&rsquo;t win</h2>
        <p>
          You&rsquo;ve seen what counting can do. Now find out for yourself what it can&rsquo;t. You get a bag of words and a question about the sentence that was in it. All the information a counting model has, you have too.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Six bags, two possible sentences each. You&rsquo;re much cleverer than a table of counts. How many will you get right?</>}
          options={["All six", "Four or five", "About three, like guessing"]}
          nudge="Locked in. Play all six rounds."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Play the six rounds, and before each click, say aloud <em>why</em> you choose this sentence. Then look at the number under the bag: in how many orders can these words stand?</>}
          insight={<>You may have had luck, but you never had a reason. Both sentences give exactly the same bag. The words of the third one can be put in 360 different orders, those of the fourth in 20,160, and all of them end up in one and the same row of the table.</>}
        >
          <GuessFromBagLab />
        </LabFrame>

        <h2>One row, many sentences</h2>
        <p>
          Five different words can stand in <M>{String.raw`5\cdot 4\cdot 3\cdot 2\cdot 1 = 120`}</M> orders. For ten words it&rsquo;s 3,628,800. Most of them are nonsense, but not all. Whatever a model says about one of these sentences, it must say about all of them, because it gets the same input.
        </p>
        <p>
          That&rsquo;s a stronger statement than &ldquo;the model makes mistakes here&rdquo;. A better model makes fewer mistakes. But no model, however large, can tell two things apart that look the same to it. <strong>The limit is in the numbers you feed it.</strong>
        </p>

        <h2>Which jobs can live with it?</h2>
        <ul>
          <li><strong>What is this text about?</strong> Yes. Topics show in single words. Sorting messages, finding documents, spotting most spam all work well with counts.</li>
          <li><strong>What does the writer think?</strong> Partly. <em>Awful</em> and <em>lovely</em> do most of the work, and <em>not</em>, <em>but</em> and <em>too</em> spoil it now and then. Pairs of words help a little.</li>
          <li><strong>Who did what to whom?</strong> No. Neither can you answer questions, translate, or write the next sentence. Those jobs live from order.</li>
        </ul>

        <Callout color={BLUE} title="Pairs were only a patch">
          <p style={{ marginBottom: 0 }}>
            <Link href={`${R}/pairs-and-triples`} style={link}>Pairs of words</Link> can tell &ldquo;not good&rdquo; from &ldquo;not bad&rdquo;. But in &ldquo;the dog that chased the cat ran&rdquo;, four words stand between <em>dog</em> and <em>ran</em>. You&rsquo;d need runs of six words to connect them, and hardly any run of six ever comes up twice. What&rsquo;s needed is a model that goes through the words
            <em> one after the other</em> and remembers. That&rsquo;s a recurrent network, and it&rsquo;s the next track.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Counting orders", href: "/learn/math-foundations/counting" }, { label: "Why it's called naive", href: "/learn/naive-bayes/why-naive" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/counting-by-hand", label: "Counting by hand" }} next={{ href: "/learn/text-as-numbers/one-meaning", label: "Two words, one meaning" }} />
    </article>
  );
}
