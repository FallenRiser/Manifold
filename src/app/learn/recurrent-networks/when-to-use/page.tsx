import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { StateCostLab } from "@/components/labs/StateCostLab";

export const metadata = {
  title: "When to still use one — Manifold",
  description:
    "What a recurrent network does better than anything newer: a memory that never grows, an answer after every value, tiny devices. With honest comparisons against counting words and against counting letters, and a checklist for the choice.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.sort as unknown as Record<string, { mean: number; starts: number[] }> & { bag: number; train: number; test: number };
const T = facts.text as unknown as { letters: number; count: Record<string, number>; lstm: [number, number, number][]; size: number };
const best = Math.min(...Object.values(T.count));

export default function WhenToUsePage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Practitioner"]}
        title={<>When to still use one</>}
        intro={<>Transformers have taken over the headlines. Your heating, your hearing aid and your watch haven&rsquo;t noticed.</>}
      />

      <div className="lesson">
        <h2>One page of notes, forever</h2>
        <p>
          A recurrent network has one property that nothing newer has taken away from it. After ten words or ten million, it keeps <strong>the same few numbers</strong>, and each new word costs the same work as the last one. A model that looks back at everything has to <em>keep</em> everything, and it has more to look at with every word.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A small LSTM and a small model that looks back at all words, both of size 256. For the hundredth word, which of the two needs less work?</>}
          options={["The LSTM", "The one that looks back", "The same"]}
          nudge="Locked in. The lab starts at 100 words."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Compare the work for the next word at 100, 1,000 and 100,000 words. Then compare what has to be kept in memory. At which length does the LSTM become the cheaper one?</>}
          insight={<>At 100 words, looking back is even cheaper: 313,000 multiplications against 524,000. The two are level at 512 words, twice the size of the model. At 100,000 words, looking back needs almost 100 times the work, and it keeps 51 million numbers where the LSTM keeps 512.</>}
        >
          <StateCostLab />
        </LabFrame>

        <h2>Where that decides</h2>
        <ul>
          <li><strong>Streams that never end.</strong> A sensor on a machine, a heartbeat, the sound at a microphone that waits for its name. The answer is needed after every value, for months.</li>
          <li><strong>Tiny devices.</strong> Hearing aids, watches, controls. A GRU with 64 numbers of memory needs a few thousand weights and fits almost anywhere.</li>
          <li><strong>Very long sequences on a budget.</strong> The idea has come back in <Link href="/learn/attention-and-transformers/recurrence-returns" style={link}>state-space models</Link>, which are recurrent networks in a form that trains quickly.</li>
        </ul>

        <h2>Where it doesn&rsquo;t: sorting messages</h2>
        <p>
          Let&rsquo;s see what reading <em>in order</em> is worth when the order hardly matters. The job: {big(S.train)} forum messages for training, {big(S.test)} for the test, 20 forums. A straight-line model on word counts against networks that read the first 100 words. The networks even got a gift: I took each one at its best moment on the test messages.
        </p>
        <Facts
          head={["Model", "Right forum"]}
          nums={[1]}
          rows={[
            ["word counts (TF-IDF) and a straight line", share(S.bag, 1)],
            ["mean of learned word vectors", share(S["mean of word vectors"].mean, 1)],
            ["GRU both ways, last states", share(S["GRU, last state"].mean, 1)],
            ["GRU both ways, largest value of each number", share(S["GRU, largest value"].mean, 1)],
          ]}
        />
        <p>
          Counting words wins clearly: {share(S.bag, 1)}, against {share(S["mean of word vectors"].mean, 1)} for the mean of learned word vectors, and only {share(S["GRU, largest value"].mean, 1)} and {share(S["GRU, last state"].mean, 1)} for the GRUs that read in order, even with their best moment picked on the test. The order of the words hardly helps to tell which forum a message comes from. And the GRUs have to learn from {big(S.train)} messages what the counts get for free. Reading in order pays where the order is the point.
        </p>

        <h2>And real text? Counting against an LSTM</h2>
        <p>
          The first chapter counted words. Here&rsquo;s the same contest with letters: guess every next letter in posts nobody has seen, scored in <Link href={`${R}/how-surprised`} style={link}>bits for each letter</Link>. The best counting model looks back several letters and needs no training at all. The LSTM has {big(T.size)} weights and learns on an ordinary processor:
        </p>
        <Facts
          head={["", "Time", "Bits for each letter"]}
          nums={[1, 2]}
          rows={[["counting, the best length", "a minute", best.toFixed(2)], ...T.lstm.map(([n, b, m]) => [`LSTM after ${big(n)} steps`, `${m} min`, b.toFixed(2)])]}
        />
        <p>
          Counting is hard to beat. The LSTM needs 4,000 steps, more than six minutes, to pass the best counting model ({T.lstm[5][1].toFixed(2)} against {best.toFixed(2)}). After 8,000 steps, it&rsquo;s at {T.lstm[6][1].toFixed(2)}, only {(best - T.lstm[6][1]).toFixed(2)} bits better. The counting model does best looking back five letters. With more, it gets worse again ({T.count["7"].toFixed(2)} at seven), because most long strings never turned up in the training text. That&rsquo;s its limit. The LSTM has no such wall: more steps, more text and more memory keep helping.
        </p>

        <h2>The checklist</h2>
        <ol>
          <li><strong>Does the order matter?</strong> If not, use a bag of words or a table. Stop here.</li>
          <li><strong>What does the lazy rival get?</strong> The same as last time, the usual for this month, the most frequent word. Write it down first.</li>
          <li><strong>Must it answer while the data is still coming in?</strong> Then no reading from the right, and a recurrent network is a natural choice.</li>
          <li><strong>How far apart are clue and question?</strong> Up to a few dozen steps, a GRU does it. Beyond that, start with short examples, or use attention.</li>
          <li><strong>Is there a trained model for this kind of data?</strong> For ordinary language there is, and it&rsquo;s a transformer. Take it. Training your own from nothing is seldom worth it.</li>
        </ol>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>A watch should notice falls from its motion sensor, 50 values a second, all day, on a battery. What do you try first?</>,
            options: ["A large language model", "A small GRU, after a simple threshold as the rival", "A transformer that looks back at the whole day"],
            answer: 1,
            explain: <>It has to answer at once, with a tiny memory, forever. First a rule such as &ldquo;stronger than so much&rdquo;, then a small GRU, and only if that isn&rsquo;t enough, something else.</>,
          }]}
        />

        <Backlinks items={[{ label: "Sorting real messages", href: "/learn/message-routing-capstone" }, { label: "Choosing a representation", href: "/learn/text-as-numbers/choosing" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/one-vector", label: "Everything through one vector" }} next={{ href: "/learn/recurrent-networks/mixed-set", label: "Mixed set" }} />
    </article>
  );
}
