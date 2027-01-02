import Link from "next/link";
import { M } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import facts from "@/data/textFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { WordSumLab } from "@/components/labs/WordSumLab";

export const metadata = {
  title: "Sums with words, honestly — Manifold",
  description:
    "King minus man plus woman is queen: the most famous result about word vectors. We try it on real messages, with 498 questions, and look at what nearly every demonstration leaves out.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/text-as-numbers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.vectors;
const S = F.sums as Record<string, number[]>;
const P = facts.w2v.sums as Record<string, number[]>;
const EX: Record<string, string> = { plural: "car, cars, key → keys", past: "go, went, come → came", more: "small, smaller, large → larger", "he and she": "father, mother, son → daughter", "people of": "israel, israeli, turkey → turkish" };
const all = Object.values(S).reduce((n, q) => n + q[0], 0);

export default function SumsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Language & sequences", "Practitioner"]}
        title={<>Sums with words, honestly</>}
        intro={<><em>King</em> minus <em>man</em> plus <em>woman</em> gives <em>queen</em>. You&rsquo;ll find it in every article about word vectors. Let&rsquo;s see what happens if you try it yourself, and not only with the one example that works.</>}
      />

      <div className="lesson">
        <h2>The idea</h2>
        <p>
          Take the arrow that leads from <em>go</em> to <em>went</em>. It should stand for &ldquo;the same, but in the past&rdquo;. If that&rsquo;s so, the same arrow should lead from <em>come</em> to <em>came</em>. As a sum: <M>{String.raw`\text{went} - \text{go} + \text{come} \approx \text{came}`}</M>. Work out the point and look which word lies nearest.
        </p>
        <p>
          Why should this work at all? Because the difference between <em>go</em> and <em>went</em> is a difference in their neighbours: one stands near <em>will</em> and <em>to</em>, the other near <em>yesterday</em> and <em>then</em>. The same difference separates <em>come</em> from <em>came</em>.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>I asked our vectors {all} such questions, from five groups. In the best group, how many have the right word in first place?</>}
          options={["About 95%", "About 70%", "About 30%"]}
          nudge="Locked in. Try six of them first. I picked these six because they work."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the six sums. All six have the right word in first place. Now let every word win, including the three you put in. How many still work?</>}
          insight={<>If the three words of the question may not be the answer, all six come out right. If they may, only three do. For the others, the nearest word is one that you put in yourself: <em>key</em>, <em>smaller</em>, <em>turkey</em>. The sum hardly leaves its starting point. Leaving out the input words is common practice, but it&rsquo;s seldom
            mentioned.</>}
        >
          <WordSumLab />
        </LabFrame>

        <h2>The whole test</h2>
        <Facts
          head={["Group", "For example", "Questions", "Right word first", "Without any sum"]} nums={[2, 3, 4]}
          rows={Object.keys(S).map((k) => [k === "more" ? "comparing" : k === "past" ? "past tense" : k, EX[k], S[k][0], share(S[k][1]), share(S[k][4])])}
        />
        <p>
          These are the counted and squeezed vectors, with the three input words left out. Plurals work well, the rest works about half of the time or less. The last column is the simplest rival I could think of: forget the sum and take the word nearest to the third one. For plurals that alone gets half of them right, because <em>keys</em> is close to <em>key</em> anyway. For the past tense it gets none, so there the sum really does something. With the vectors learned by <Link href={`${R}/wrong-pairs`} style={link}>predicting</Link>, plurals reach only {share(P.plural[1])} and the past tense {share(P.past[1])}. On such small collections, learning by prediction
          isn&rsquo;t good at this. Vectors trained on billions of words do much better.
        </p>
        <p>
          And without the trick? For plurals, the word nearest to the result is one of the three input words in <strong>{share(S.plural[3])}</strong> of the cases.
        </p>

        <h2>And the queen?</h2>
        <p>
          Our vectors answer <em>king &minus; man + woman</em> with {F.famous.map((w, i) => <span key={w}>{i > 0 && ", "}<em>{w}</em></span>)}. No queen. Before you blame the method, ask a simpler question: <strong>could it have been right at all?</strong> The word <em>queen</em> comes up {F.queen} times in {(F.tokens / 1e6).toFixed(1)} million words. It isn&rsquo;t among the
          8,000 most common ones, so it has no vector. The right answer wasn&rsquo;t on the list.
        </p>
        <p>
          That&rsquo;s worth remembering beyond this example. When a model fails at a question, first check whether the answer was available to it.
        </p>

        <Callout color={BLUE} title="How to read a beautiful example">
          <ul style={{ marginBottom: 0 }}>
            <li>Was it <strong>chosen</strong>? Six examples that work say nothing. {all} questions with a percentage do.</li>
            <li>What was <strong>left out</strong>? Here, the three words that would have won otherwise.</li>
            <li>What does the <strong>simplest rival</strong> get? {share(S.plural[1])} for plurals sounds different once you know that {share(S.plural[4])} come for free.</li>
          </ul>
        </Callout>

        <h2>What&rsquo;s left of it</h2>
        <p>
          Differences between word vectors do carry meaning, more than chance could explain. With 8,000 words to choose from, hitting the right one by luck would happen once in 8,000 times, and we hit it in up to {share(S.plural[1])}. But it&rsquo;s a tendency and not a calculator. Nobody builds a product on word sums. What people do use, every day, is the simple part:
          close words are related words.
        </p>
      </div>

      <PrevNext prev={{ href: "/learn/text-as-numbers/unseen-words", label: "A vector for a word nobody has seen" }} next={{ href: "/learn/text-as-numbers/vectors-by-hand", label: "Word vectors by hand" }} />
    </article>
  );
}
