import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/attnFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Transformer or recurrent, measured — Manifold",
  description:
    "The same jobs for both: finding a subject, copying a list, translating numbers, and guessing letters in real posts with little, medium and a lot of text. Where attention wins at once, where it needs more data, and where plain counting beats them both.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
import seq from "@/data/seqFacts.json";

const T = facts.text as unknown as Record<string, number> & Record<string, { bits: number; steps: number }>;
const A = facts.agree as unknown as Record<string, { curve: number[]; mean: number[]; starts: number; size: number }>;
const S = seq.agree as unknown as Record<string, { curve: number[]; mean: number[]; starts: number; size: number }>;
const C = facts.copy as unknown as { lengths: number[] } & Record<string, number[]>;
const Q = seq.squeeze as unknown as Record<string, number[]>;
const X = facts.across as unknown as Record<string, { curve: number[]; starts: number[]; size: number }>;
const G = seq.numbers as unknown as Record<string, { curve: number[] }>;
const SIZES = [100000, 1000000, T.letters as unknown as number];

export default function WhichOnePage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practitioner"]}
        title={<>Transformer or recurrent, measured</>}
        intro={<>&ldquo;Attention is all you need&rdquo; was a title, not a measurement. So here are both, with the same jobs, the same number of weights and the same time on the same processor. And counting, of course.</>}
      />

      <div className="lesson">
        <h2>Three jobs made for looking back</h2>
        <p>Let&rsquo;s collect what this track and the last one have measured. In all three, something definite has to be fetched from a definite place:</p>
        <Facts
          head={["Job", "Recurrent", "With attention"]}
          nums={[1, 2]}
          rows={[
            ["Right verb with 4 nouns in between, after 500 steps of guessing every word", `${share(S["all GRU"].curve[1])} (GRU)`, share(A.all.curve[1])],
            ["A list of 16 digits, repeated through 32 numbers", share(Q["32"][4]), share(C["32"][4])],
            ["A number in French, no mistake, after 600 steps", share(G["the right word"].curve[1], 1), share(X["one block"].curve[1], 1)],
          ]}
        />
        <p>Where something has to be fetched from a definite place, looking back wins every time, and with the list by far. The recurrent network has to carry all 16 digits through 32 numbers. The other one simply goes and gets them.</p>

        <h2>One job that isn&rsquo;t: real text</h2>
        <p>
          Now a job without a neat rule. Guess every next letter in <Link href="/learn/text-as-numbers" style={link}>forum posts</Link> that nobody has seen, scored in <Link href="/learn/recurrent-networks/how-surprised" style={link}>bits for each letter</Link>. An LSTM and a transformer with about the same number of weights ({big(T["LSTM size"] as unknown as number)} and {big(T["transformer size"] as unknown as number)}), three minutes of training each on the same processor. The third one only counts. And each gets three amounts of text:
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>With only 100,000 letters of training text, about 20 pages: who guesses best?</>}
          options={["The transformer", "The LSTM", "Counting letters"]}
          nudge="Locked in. The table comes next."
        />

        <Facts
          head={["Letters to learn from", "counting", "LSTM, 3 minutes", "transformer, 3 minutes"]}
          nums={[0, 1, 2, 3]}
          rows={SIZES.map((n) => [big(n), (T[`counting ${n}`] as unknown as number).toFixed(2), T[`LSTM ${n}`].bits.toFixed(2), T[`transformer ${n}`].bits.toFixed(2)])}
        />
        <p style={{ fontSize: 15, color: "var(--muted)" }}>Bits for each letter, lower is better. For the networks, the best moment during training counts, which is a small gift to them.</p>
        <p>
          The transformer comes last in all three rows. With little text, the LSTM is a nose ahead, but only thanks to the gift: after its best moment, it learns the 20 pages by heart, and at the end of the three minutes it stands at 3.20, worse than anybody. With all the 9.5 million letters, plain counting wins clearly. It needs a single pass over the text, and in three minutes, the networks don&rsquo;t get anywhere near seeing it all.
        </p>
        <p>
          Still, look down the columns. The LSTM has stopped getting better from the second row to the third. The transformer goes on: 2.80, 2.69, 2.62. That&rsquo;s the beginning of the story you know from the news. (One run each, so don&rsquo;t lean on the second decimal place.)
        </p>

        <h2>Why the transformer needs so much</h2>
        <p>
          A recurrent network is born with an opinion: what came last matters most, and the order is a matter of course. A counting model has an even stronger one: <em>only</em> the last few letters matter. For real text, both opinions are nearly right, and so they learn quickly from little.
        </p>
        <p>
          A transformer starts with no opinion at all. All places are equally near. That neighbours matter most, it has to find out from the data. With little text, that costs it more than it gains. With a lot of text and a lot of time, it finds out things that the others can&rsquo;t express. The models you know from the news have seen <em>a million times</em> more text than the largest column here, and trained for months on thousands of cards. In that country, nothing beats them.
        </p>

        <h2>So which one?</h2>
        <Facts
          head={["Your situation", "First choice"]}
          rows={[
            ["Language, and there’s a trained model for it", "a transformer, taken over and adapted"],
            ["Your own kind of sequence, plenty of data, a graphics card", "a transformer, with a GRU as the rival"],
            ["Your own kind of sequence, little data", "counting or a straight line, then a small GRU"],
            ["An endless stream, a tiny device", "a GRU or a state-space model"],
            ["The order doesn’t matter", "neither of the two"],
          ]}
        />

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>A small company has 3,000 service reports and wants to forecast failures from the order of events. Somebody suggests training a transformer from nothing. What do you say?</>,
            options: ["Good idea, transformers are the best models", "Start with counts of events and a straight line, then a small GRU. 3,000 reports are very little", "It can’t be done"],
            answer: 1,
            explain: <>The less data, the more you need a model with sensible opinions built in. If a transformer at all, then one that has already been trained on something similar.</>,
          }]}
        />

        <Backlinks items={[{ label: "RNN, GRU or LSTM, measured", href: "/learn/recurrent-networks/which-one" }, { label: "Learning curves", href: "/learn/learning-theory" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/recurrence-returns", label: "Recurrence returns" }} next={{ href: "/learn/attention-and-transformers/playbook", label: "The transformer playbook" }} />
    </article>
  );
}
