import Link from "next/link";
import { M } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";
import { WordGridLab } from "@/components/labs/WordGridLab";

export const metadata = {
  title: "Two words, one meaning — Manifold",
  description:
    "For a table of counts, coffee is as far from tea as from truck. Half of all pairs of messages from the same forum share not a single telling word. Why one column for each word can't know that hot is like warm, and what would.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.meaning;

export default function OneMeaningPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Core idea"]}
        title={<>Two words, one meaning</>}
        intro={<>One guest praises the <em>hot coffee</em>, another the <em>warm tea</em>. You&rsquo;d put the two on the same pile. A table of counts sees two people who have never talked about the same thing.</>}
      />

      <div className="lesson">
        <h2>Every word is equally far from every other</h2>
        <p>
          Give each word a column of its own, and write a single word as a row. <em>Coffee</em> has a 1 in the coffee column and zeros everywhere else. <em>Tea</em> has its 1 somewhere else. The two rows have no place in common, so their dot product is 0, and they stand at right angles.
        </p>
        <p>
          The same holds for <em>coffee</em> and <em>truck</em>. And for <em>coffee</em> and <em>Monday</em>. The distance between any two different words is always <M>{String.raw`\sqrt{1^2 + 1^2} = \sqrt2`}</M>. In this world there are no relatives, only strangers. Such a row with a single 1 is called <strong>one-hot</strong>.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>I drew {big(F.pairs)} pairs of messages, both from the <em>same</em> forum, and left out words like <em>the</em> and <em>and</em>. In how many pairs do the two messages share <em>no</em> word at all?</>}
          options={["Hardly any", "About one in ten", "About half"]}
          nudge="Locked in. The answer comes right after the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Look at the grid with one column for each word: which boxes are filled? Click on <em>coffee</em> and <em>tea</em>. Then switch to word vectors. Which words have found each other? And which word sits a little between two groups?</>}
          insight={<>With one column for each word, only the diagonal is filled: every word is like itself and nothing else. With word vectors, the ten words fall into four groups by themselves: things you drive, sports, days, drinks. <em>Coffee</em> and <em>tea</em> go from 0.00 to 0.84, while <em>car</em> and <em>team</em> stay at 0.03. <em>Truck</em>{" "}
            and <em>coffee</em> get 0.47, more than you&rsquo;d expect. It isn&rsquo;t perfect.</>}
        >
          <WordGridLab />
        </LabFrame>

        <h2>That&rsquo;s a real problem, not a rare one</h2>
        <p>
          In <strong>{share(F.same_none)}</strong> of the pairs from the same forum, the two messages have no telling word in common. For pairs from <em>different</em> forums it&rsquo;s {share(F.other_none)}. So sharing words is a clue, but a weak one: about half the time, two people who talk about the same subject do it in entirely different words.
        </p>
        <p>
          With enough labelled examples, a model learns both words separately: <em>hot</em> is good, and <em>warm</em> is good. But it has to see each of them often enough. What it learns about one never helps with the other. If you have ten labelled reviews and not ten thousand, that hurts.
        </p>

        <h2>What we&rsquo;d like instead</h2>
        <p>
          Imagine that every word gets a <em>place</em>, and that words which mean something similar get places close together. Then <em>warm tea</em> lands next to <em>hot coffee</em>, although the two share no word. A model that has learned &ldquo;people in this area are happy&rdquo; knows it for both at once.
        </p>
        <p>
          You&rsquo;ve just seen it in the lab: the second grid isn&rsquo;t made up. Those places were computed from forum messages, without a dictionary, and without anybody telling the program what a drink is. How does that work? It&rsquo;s the subject of the next chapter, and it rests on one surprisingly simple observation.
        </p>

        <Quiz
          accent={BLUE}
          title="Before you go on"
          questions={[
            {
              q: <>Two texts share no word. What&rsquo;s their cosine with word counts, and does it change with TF-IDF?</>,
              options: ["0, and it stays 0", "0, but TF-IDF can raise it", "It depends on their lengths"],
              answer: 0,
              explain: <>The dot product adds up products of the same column. If no column is filled in both texts, every product is 0. TF-IDF only multiplies the columns by weights, and 0 times a weight is still 0.</>,
            },
            {
              q: <>&ldquo;The man bites the dog&rdquo; and &ldquo;the dog bites the man&rdquo; are treated alike. &ldquo;Hot coffee&rdquo; and &ldquo;warm tea&rdquo; are treated as strangers. Which of the two would word vectors repair?</>,
              options: ["Both", "The first", "The second"],
              answer: 2,
              explain: <>Word vectors know which words are used alike. If you then average the vectors of a sentence, the order is lost again. Order needs a model that reads one word after another.</>,
            },
          ]}
        />

        <Callout color={BLUE} title="Two gaps, two repairs">
          <p style={{ marginBottom: 0 }}>
            Counting loses the <Link href={`${R}/word-order`} style={link}>order</Link> of words and the <em>kinship</em> between them. The rest of this track repairs the second. The next track repairs the first. A transformer, later, does both at once.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/word-order", label: "Word order is gone" }} next={{ href: "/learn/text-as-numbers/neighbours", label: "You know a word by its neighbours" }} />
    </article>
  );
}
