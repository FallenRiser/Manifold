import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { DistanceLab } from "@/components/labs/DistanceLab";

export const metadata = {
  title: "RNN, GRU or LSTM, measured — Manifold",
  description:
    "Three recurrent networks on four jobs, each tuned with the same care and trained from several starts: where they're level, where the gates decide everything, what one starting value changes, and a simple order in which to try them.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.recall as unknown as { lengths: number[]; steps: number } & Record<string, { mean: number; starts: number[] }[]>;
const F = facts.find as unknown as Record<string, { mean: number[]; starts: number[] }>;
const N = facts.nino as unknown as Record<string, Record<string, number>>;
const won = (s: number[]) => `${s.filter((v) => v > 0.95).length} of ${s.length}`;

export default function WhichOnePage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Practitioner"]}
        title={<>RNN, GRU or LSTM, measured</>}
        intro={<>Ask three people, and you&rsquo;ll hear three winners. I gave all three the same jobs, the same training, and five starts each. Then I counted.</>}
      />

      <div className="lesson">
        <h2>Rules of a fair race</h2>
        <p>
          You know them from the <Link href="/learn/optimisation/a-fair-race" style={link}>race of the optimisers</Link>. The same data for everybody. Each gets its own best step size, from the same list. Several starts, and you look at all of them. And more than one job, because a winner on one is no winner in general.
        </p>
        <p>There&rsquo;s one more trap here. At the same state size, a GRU has three times the weights of a plain network and an LSTM four times. In the jobs below, all have the same size of <em>memory</em>, 32 numbers. That favours the ones with gates a little, so a tie counts for the plain one.</p>

        <h2>Job 1: hold on to something you&rsquo;ve found</h2>
        <p>Our sentences, trained on 0 to 8 nouns in between. The lab runs all three live:</p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>With 12 nouns between the subject and its verb, more than any of them has seen in training: which of the three will fail first?</>}
          options={["The plain network", "The GRU, it’s a compromise", "None of them"]}
          nudge="Locked in. Move the slider to 12."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go from 0 to 12 nouns and try to find a sentence that one of the three gets wrong. Let the nouns in between mislead, then let them agree.</>}
          insight={<>You won&rsquo;t find one. All three are right on every sentence, at every distance, also beyond what they were trained on. For holding on to one fact, a plain network with 16 numbers is enough. If somebody shows you a plain network that &ldquo;forgets&rdquo; here, it wasn&rsquo;t trained well.</>}
        >
          <DistanceLab />
        </LabFrame>

        <h2>Job 2: find out what to hold on to</h2>
        <p>The same sentences, but training shows only long ones. How many of five starts <Link href={`${R}/keeping-and-finding`} style={link}>find the subject</Link>?</p>
        <Facts
          head={["Trained on", "plain", "GRU", "LSTM, forget bias 1"]}
          nums={[1, 2, 3]}
          rows={[["always 8 nouns in between", "only 8"], ["always 16", "only 16"]].map(([n, k]) => [n, ...["RNN", "GRU", "LSTM+"].map((q) => won(F[`${q} ${k}`].starts))])}
        />
        <p>
          Here&rsquo;s the real difference. The plain network never finds it. The two with gates always do with 8 nouns, and mostly with 16. Their lesson travels further back, so they can learn even without short examples.
        </p>

        <h2>Job 3: a symbol through noise</h2>
        <p>One of 8 symbols, then random ones, then the question which it was. A guess gets 12%:</p>
        <Facts
          head={["Steps in between", "plain", "GRU", "LSTM, bias 0", "LSTM, bias 1"]}
          nums={[1, 2, 3, 4]}
          rows={Q.lengths.map((n, i) => [n, ...["RNN", "GRU", "LSTM", "LSTM+"].map((k) => share(Q[k][i].mean))])}
        />
        <p>
          Here the gates decide everything. The plain network begins to fail at 5 steps and is at guessing level at 20. The other three solve 10 steps from every start. At 20, one <Link href={`${R}/the-forget-gate`} style={link}>starting value</Link> separates an LSTM that knows nothing from one that knows everything. At 40, the GRU still gets there from {Q.GRU[3].starts.filter((v) => v > 0.95).length} starts of 5. And the LSTM? With its bias raised to 3, <Link href={`${R}/the-forget-gate`} style={link}>all five</Link>.
        </p>

        <h2>Job 4: forecast</h2>
        <p>
          The <Link href={`${R}/numbers-over-time`} style={link}>temperature of the sea</Link>, one month ahead: the plain network misses by {N["1"].RNN.toFixed(2)} degrees, the GRU by {N["1"].GRU.toFixed(2)}. Three months ahead {N["3"].RNN.toFixed(2)} and {N["3"].GRU.toFixed(2)}. The plain one is slightly better both times, and both lose against twelve monthly means. With little data, fewer weights are an advantage.
        </p>

        <h2>What to take away</h2>
        <Facts
          head={["If", "Take", "Because"]}
          rows={[
            ["you don’t know yet", "a GRU", "it solved the most of our jobs without any special care, with fewer weights than an LSTM"],
            ["it’s about counting, or clues that lie far back", "an LSTM with a forget bias of 2 or 3", "its memory is a sum without a lid, and it holds from the first day"],
            ["there’s very little data, or a tiny device", "a plain network, trained on short examples first", "a third or a quarter of the weights, and holding on is no problem"],
            ["the clue may be anywhere in a long text, and there’s a graphics card", "attention, in the next track", "distance no longer matters"],
          ]}
        />
        <p>
          Large comparisons by other people, with hundreds of variants and dozens of jobs, came to the same result: GRU and LSTM are level on average, each wins somewhere, and the forget bias matters more than most of the clever changes that have been proposed.
        </p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>A paper shows: LSTM 88.4%, GRU 88.1%, one run each. What do you conclude?</>,
              options: ["The LSTM is better", "Nothing about which is better", "The GRU is broken"],
              answer: 1,
              explain: <>In our own runs, starts of the <em>same</em> network differed by far more than 0.3. Without several starts you don&rsquo;t know whether you&rsquo;re comparing networks or luck.</>,
            },
            {
              q: <>Your LSTM in PyTorch doesn&rsquo;t learn a job with clues 30 steps back. What&rsquo;s the first thing to change?</>,
              options: ["The size of the state", "The starting value of the forget bias", "The optimiser"],
              answer: 1,
              explain: <>PyTorch starts it near 0, half open. It&rsquo;s one line to change, and in our test it decided between nothing and everything. After that, try a GRU, and shorter examples.</>,
            },
          ]}
        />

        <Backlinks items={[{ label: "A fair race", href: "/learn/optimisation/a-fair-race" }, { label: "The GRU", href: `${R}/the-gru` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/gates-by-hand", label: "Gates by hand" }} next={{ href: "/learn/recurrent-networks/both-ways", label: "Reading both ways" }} />
    </article>
  );
}
