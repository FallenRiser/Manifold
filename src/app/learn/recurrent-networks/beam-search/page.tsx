import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { BeamLab } from "@/components/labs/BeamLab";

export const metadata = {
  title: "Greedy and beam search — Manifold",
  description:
    "How a writer chooses its words: always the likeliest one, or several beginnings kept side by side. With a small tree you can search yourself, the trouble with short sentences, and the honest gain on a real translator: three tenths of a percent.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const T = facts.numbers;
const codeBeam = `# A made-up writer: after these words, the chances of the next one
writer = {
    "": {"it": 0.42, "there": 0.33, "rain": 0.25},
    "it": {"rains": 0.40, "is": 0.35, "pours": 0.25},
    "there": {"is": 0.60, "was": 0.40},
    "rain": {"falls": 0.95, "stops": 0.05},
    "it rains": {"today": 0.5, "again": 0.5}, "it is": {"raining": 0.6, "wet": 0.4}, "it pours": {"down": 1.0},
    "there is": {"rain": 0.8, "snow": 0.2}, "there was": {"rain": 0.7, "none": 0.3},
    "rain falls": {"softly": 0.99, "hard": 0.01}, "rain stops": {"now": 1.0},
}

def beam_search(width):
    beginnings = [("", 1.0)]
    for _ in range(3):
        longer = []
        for text, chance in beginnings:                      # extend every beginning by every word
            for word, p in writer[text].items():
                longer.append(((text + " " + word).strip(), chance * p))
        longer.sort(key=lambda pair: -pair[1])
        beginnings = longer[:width]                          # and keep only the best ones
    return beginnings[0]

for width in [1, 2, 3]:
    text, chance = beam_search(width)
    print(f"width {width}: {text:18} {chance:.3f}")`;
const outBeam = `width 1: it rains today     0.084
width 2: there is rain      0.158
width 3: rain falls softly  0.235`;

export default function BeamSearchPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Practitioner"]}
        title={<>Greedy and beam search</>}
        intro={<>The best first word doesn&rsquo;t always lead to the best sentence. But you only notice when it&rsquo;s too late, unless you&rsquo;ve kept a second beginning in your pocket.</>}
      />

      <div className="lesson">
        <h2>A writer only gives chances</h2>
        <p>
          At each step, the writer gives every word of its language a chance. Somebody still has to choose. The simplest way is to take the likeliest word each time. That&rsquo;s called <strong>greedy</strong> search, and it&rsquo;s what our translator did so far.
        </p>
        <p>
          But what do you really want? Not the likeliest first word. You want the likeliest <em>sentence</em>. And the chance of a sentence is the product along the way:
        </p>
        <MathBlock>{String.raw`P(\text{sentence}) = P(w_1)\cdot P(w_2\mid w_1)\cdot P(w_3\mid w_1 w_2)\cdots`}</MathBlock>
        <p>A strong first word followed by weak ones can be worse than a modest first word followed by strong ones.</p>

        <h2>Keep a few beginnings</h2>
        <p>
          Trying out all sentences is hopeless: with 20,000 words, there are 8 million million sentences of three words. So take the middle way. Keep the <strong>k best beginnings</strong>, extend each of them by every word, and keep the k best of the results. That&rsquo;s <strong>beam search</strong>, and k is the width of the beam. With k = 1 it&rsquo;s greedy.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A writer may begin with <em>it</em> (42%), <em>there</em> (33%) or <em>rain</em> (25%). The best sentence of all begins with <em>rain</em>. How wide does the beam have to be to find it?</>}
          options={["1 is enough", "2", "3"]}
          nudge="Locked in. Widen the beam in the lab, one step at a time."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go from 1 to 2 to 3, and follow &ldquo;rain&rdquo; through the three rounds. When is it thrown out? How does the chance of the final sentence change, and how many beginnings did the search have to look at?</>}
          insight={<>Greedy writes a sentence with a chance of 0.084. Width 2 finds one with 0.158, and width 3 the best one there is, 0.235. Nearly three times as likely, for 16 beginnings looked at instead of 8. Width 4 finds nothing better. The likeliest word at the start led to the worst sentence of the three.</>}
        >
          <BeamLab />
        </LabFrame>

        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeBeam} />
        <CodeOutput>{outBeam}</CodeOutput>

        <h2>Short sentences have an unfair advantage</h2>
        <p>
          Each word multiplies the chance by a number below 1. So a longer sentence always loses, even if every single word is excellent. Two words with 0.5 each make 0.25. Five words with 0.7 each make 0.17. Pure beam search prefers the two poor words, and the wider the beam, the better it is at finding such stubs.
        </p>
        <p>The usual repair compares the <em>mean</em> for each word. With logarithms, so that the products become sums:</p>
        <MathBlock>{String.raw`\text{score} = \frac{1}{\text{length}}\sum_k \log P(w_k\mid w_1\dots w_{k-1})`}</MathBlock>

        <h2>What it brings, measured</h2>
        <p>Here&rsquo;s our number translator, once when it was half trained and once at the end. The table shows the share of perfectly translated numbers:</p>
        <Facts
          head={["Beam width", "half trained", "fully trained"]}
          nums={[1, 2]}
          rows={(["1", "2", "4", "8"] as const).map((k) => [k === "1" ? "1 (greedy)" : k, share(T.early[k], 1), share(T.end[k], 1)])}
        />
        <p>
          Less than one point in the first case, a third of a point in the second. Four or eight times the work for that. Why so little, when the lab shows a factor of three? Because this writer is nearly always sure. Where one word has 99%, there&rsquo;s nothing to search. A beam helps where several words are <em>about equally</em> good, and the difference shows only later.
        </p>

        <h2>When the likeliest text isn&rsquo;t what you want</h2>
        <p>
          For a translation, there&rsquo;s a right answer, and the likeliest sentence is a good guess at it. For a story or a chat, there isn&rsquo;t. There, the likeliest text is dull and soon repeats itself. People draw the next word by lot instead, with the chances as weights. The track on <Link href="/map" style={link}>language models</Link> will take that up.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Does a beam of 100 always find the likeliest sentence?</>,
            options: ["Yes, that’s wide enough", "No, a beginning in place 101 may still have had the best ending", "Yes, if the sentence is short"],
            answer: 1,
            explain: <>Beam search never comes back to what it has thrown out. It&rsquo;s a good guess, not a guarantee. You know the same trade from <Link href="/learn/search-and-reasoning" style={link}>search problems</Link>: less memory, no promise.</>,
          }]}
        />

        <Backlinks items={[{ label: "Greedy choices", href: "/learn/programming-and-algorithms" }, { label: "Search with a limit", href: "/learn/search-and-reasoning" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/answer-in-hand", label: "Learning with the answer in hand" }} next={{ href: "/learn/recurrent-networks/scoring", label: "Scoring a translation" }} />
    </article>
  );
}
