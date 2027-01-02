import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { PlaceWavesLab } from "@/components/labs/PlaceWavesLab";

export const metadata = {
  title: "Waves as positions — Manifold",
  description:
    "Sine and cosine waves of different speeds give every place its own mark, with numbers that never get large, and in such a way that 'five further on' always means the same turn. Explained with clock hands, proved, and drawn.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeWave = `def mark(place, d=8):
    out = np.zeros(d)
    for i in range(0, d, 2):
        speed = 1000 ** (-i / d)                # the first pair turns fast, the last one slowly
        out[i] = np.sin(place * speed)
        out[i + 1] = np.cos(place * speed)
    return out

for place in [0, 1, 2, 50]:
    print(f"place {place:2}:", np.round(mark(place), 2))

print()
print("how alike are two marks? (dot product)")
for a, b in [(3, 4), (30, 31), (3, 13), (30, 40)]:
    print(f"places {a:2} and {b:2}, {b - a:2} apart: {mark(a) @ mark(b):.3f}")`;
const outWave = `place  0: [0. 1. 0. 1. 0. 1. 0. 1.]
place  1: [0.84 0.54 0.18 0.98 0.03 1.   0.01 1.  ]
place  2: [ 0.91 -0.42  0.35  0.94  0.06  1.    0.01  1.  ]
place 50: [-0.26  0.96  0.51 -0.86  1.   -0.01  0.28  0.96]

how alike are two marks? (dot product)
places  3 and  4,  1 apart: 3.524
places 30 and 31,  1 apart: 3.524
places  3 and 13, 10 apart: 0.904
places 30 and 40, 10 apart: 0.904`;

export default function WavesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>Waves as positions</>}
        intro={<>How do you write the number of a place so that a network can work with it? 1, 2, 3, up to 5,000? The inventors of the transformer used waves, like the hands of a clock.</>}
      />

      <div className="lesson">
        <h2>Why not simply 1, 2, 3?</h2>
        <p>
          The obvious mark for place 700 is the number 700. But next to word vectors with numbers around 1, a 700 would drown everything. Divide by the length of the text? Then place 5 has another mark in a short text than in a long one.
        </p>
        <p>We&rsquo;d like marks that</p>
        <ul>
          <li>are different for every place,</li>
          <li>never get large,</li>
          <li>and make it easy to say &ldquo;the word before&rdquo; or &ldquo;five words back&rdquo;, wherever you are.</li>
        </ul>

        <h2>The clock on the wall</h2>
        <p>
          A clock has the same problem and solves it with hands. The second hand turns fast, so it tells 10:00:05 from 10:00:06, but after a minute it&rsquo;s back where it was. The hour hand is slow. It can&rsquo;t see seconds, but it tells morning from evening. Together, they name every moment of the day.
        </p>
        <p>
          So give each place a set of <strong>hands that turn at different speeds</strong>. The position of a hand on its circle is a pair of numbers, sine and cosine, both between &minus;1 and 1:
        </p>
        <MathBlock>{String.raw`\text{mark}(t) = \big(\sin\omega_1 t,\ \cos\omega_1 t,\ \sin\omega_2 t,\ \cos\omega_2 t,\ \dots\big)`}</MathBlock>
        <p>Each pair has its own speed <M>{String.raw`\omega`}</M>. The first turns once every 6 places or so, the last one takes thousands of places for a single turn.</p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>How alike are the marks of places 3 and 8? And of places 30 and 35? Measured by the dot product.</>}
          options={["30 and 35 are more alike, the numbers are larger", "Both pairs are exactly equally alike", "It’s random"]}
          nudge="Locked in. Move the slider and watch the three tiles."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Move the place slowly from 0 to 39. Which of the 16 numbers change fast and which hardly at all? Then look only at the three tiles under the curve while you move.</>}
          insight={<>The left numbers flicker, the right ones creep. And the tiles don&rsquo;t change at all: the next place is always equally alike, and so is the one 5 or 20 further on. Only the <em>distance</em> counts. That&rsquo;s exactly what a network needs if it wants to learn &ldquo;look one word back&rdquo; once, and use it everywhere.</>}
        >
          <PlaceWavesLab />
        </LabFrame>

        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeWave} />
        <CodeOutput>{outWave}</CodeOutput>

        <Proof title="Why only the distance counts">
          <p>Take one pair with the speed <M>{String.raw`\omega`}</M>. The dot product of the marks for places s and t is, for this pair,</p>
          <MathBlock>{String.raw`\sin\omega s\,\sin\omega t + \cos\omega s\,\cos\omega t = \cos\big(\omega(s - t)\big)`}</MathBlock>
          <p>
            That&rsquo;s a formula from school, and there&rsquo;s no s or t left in it except in the difference. Add up all pairs, and the result still depends only on <M>{"s - t"}</M>.
          </p>
          <p>Moving on by k places is a <strong>turn</strong> of each pair, always the same one:</p>
          <MathBlock>{String.raw`\begin{pmatrix}\sin\omega(t + k)\\ \cos\omega(t + k)\end{pmatrix} = \begin{pmatrix}\cos\omega k & \sin\omega k\\ -\sin\omega k & \cos\omega k\end{pmatrix}\begin{pmatrix}\sin\omega t\\ \cos\omega t\end{pmatrix}`}</MathBlock>
          <p style={{ marginBottom: 0 }}>
            The table contains k and not t. So a single learned table can turn &ldquo;my place&rdquo; into &ldquo;the place k further back&rdquo;, and it works at every place. A query can carry it.
          </p>
        </Proof>

        <h2>What&rsquo;s good about it, and what isn&rsquo;t</h2>
        <p>
          The waves have no weights to learn. They exist for every place, also for places that never came up in training. That was the hope: train on short texts, use on long ones. As you&rsquo;ll see on the <Link href={`${R}/other-positions`} style={link}>next page</Link>, that hope was too great. Having a mark for place 5,000 doesn&rsquo;t mean that the network knows what to do with it.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>What would go wrong with only the fast pair, one turn every 6 places?</>,
            options: ["Nothing", "Places 2 and 8 would have nearly the same mark", "The numbers would get too large"],
            answer: 1,
            explain: <>The hand is back where it was. For that reason there are slow hands as well. Only slow ones would be bad too: then neighbours could hardly be told apart.</>,
          }]}
        />

        <Backlinks items={[{ label: "Orthogonal matrices turn vectors", href: "/learn/math-foundations/orthogonal-matrices" }, { label: "Attention can’t see order", href: `${R}/no-order` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/no-order", label: "Attention can’t see order" }} next={{ href: "/learn/attention-and-transformers/other-positions", label: "Learned, relative and rotary positions" }} />
    </article>
  );
}
