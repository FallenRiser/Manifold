import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { ShortFirstLab } from "@/components/labs/ShortFirstLab";

export const metadata = {
  title: "Keeping is easy, finding is hard — Manifold",
  description:
    "What recurrent networks really struggle with: not holding on to a fact, but finding out which fact to hold on to. A tiny network that never forgets, the same network that learns nothing, and the difference between them: the sentences it was trained on.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const FAR = facts.far as unknown as { gaps: number[] } & Record<string, number[]>;
const F = facts.find as unknown as Record<string, { mean: number[]; starts: number[] }>;
const A = facts.agree as unknown as Record<string, { curve: number[]; starts: number }>;
const solved = (k: string) => `${F[k].starts.filter((v) => v > 0.95).length} of 5`;
const codeFind = `def train(gaps, steps=400, size=16):
    rng = np.random.default_rng(1)
    t = lambda a, b, s: Tensor(rng.normal(size=(a, b)) * s)
    vectors, W, U, b, V = t(len(vocabulary), 8, 1.0), t(8, size, 0.3), t(size, size, 0.25), t(1, size, 0), t(size, 2, 0.3)

    def read(texts):
        h = Tensor(np.zeros((len(texts), size)))
        for step in range(texts.shape[1]):
            h = tanh(rows(vectors, texts[:, step]) @ W + h @ U + b)
        return h @ V

    optimiser = Adam([vectors, W, U, b, V], step_size=0.01)
    for step in range(steps):
        texts, many = batch(rng, 32, gap=int(rng.choice(gaps)))
        loss(read(texts), many).backward()
        optimiser.step()

    texts, many = batch(np.random.default_rng(99), 500, gap=16)
    return (read(texts).value.argmax(axis=1) == many).mean()

print("The test: 16 nouns between the subject and its verb")
print("trained on 0 to 4 nouns:", train([0, 1, 2, 3, 4]))
print("trained on 1 and on 8:  ", train([1, 8]))
print("trained only on 8:      ", train([8]))`;
const outFind = `The test: 16 nouns between the subject and its verb
trained on 0 to 4 nouns: 0.916
trained on 1 and on 8:   0.94
trained only on 8:       0.502`;

export default function KeepingAndFindingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>Keeping is easy, finding is hard</>}
        intro={<>&ldquo;Recurrent networks forget after a few words.&rdquo; It&rsquo;s in every course. So I took one with four numbers of memory and put two hundred nouns between the dog and its verb.</>}
      />

      <div className="lesson">
        <h2>Two hundred nouns later</h2>
        <p>
          You&rsquo;ve seen why <Link href={`${R}/why-it-fades`} style={link}>the lesson fades</Link>. From there it seems to follow that a plain recurrent network can&rsquo;t remember anything for long. So let&rsquo;s test it. These are the small networks from the labs, trained on sentences with at most 8 nouns between the subject and its verb. The test goes up to 200, which makes sentences of 600 words:
        </p>
        <Facts
          head={["Nouns in between", ...FAR.gaps.map(String)]}
          nums={[1, 2, 3, 4, 5, 6]}
          rows={[["plain, 4 numbers of memory", "tiny"], ["plain, 16 numbers", "RNN"], ["GRU, 16 numbers", "GRU"], ["LSTM, 16 cells", "LSTM"]].map(([n, k]) => [n, ...FAR[k].map((v) => share(v, v === 1 ? 0 : 1))])}
        />
        <p>
          They hold on to the subject as long as you like. Even the smallest one. It has learned the trick with the <Link href={`${R}/the-recurrent-cell`} style={link}>loud note</Link>: once the first noun is written down, nothing can turn it round.
        </p>
        <p>So forgetting isn&rsquo;t the problem. Then what is?</p>

        <h2>The same network, learning nothing</h2>
        <p>
          Now the same kind of network, with the same test: 16 nouns in between. Only the <em>training</em> sentences are different. One network gets a mixture, from no noun in between up to 8. The second one gets only sentences with exactly 8. You&rsquo;d think that the second is better prepared for long ones.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Trained only on long sentences, with 8 nouns in between, and tested with 16. How well does the plain network do?</>}
          options={["Better than with the mixture, it practised the hard case", "About the same", "Like a coin flip"]}
          nudge="Locked in. The lab shows how both learn."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Start with the plain network. When does each curve leave the coin flip, if it does? Then compare the GRU and the LSTM. Do the gates help with finding?</>}
          insight={<>With the mixture, the plain network is perfect after 400 steps, on sentences twice as long as any it has seen. With only long ones, it&rsquo;s still at a coin flip after 2,400, from all five starts. The GRU and the LSTM do find it with 8 nouns, but they need about 1,000 steps instead of 400 and 200. With 16 nouns, only four and three of their five starts make it. So this is what gates are really good for: not keeping, but <em>finding</em>.</>}
        >
          <ShortFirstLab />
        </LabFrame>

        <h2>Why the short ones matter so much</h2>
        <p>
          Think of what the network has to find out. Somewhere in 26 words is <em>one</em> that decides everything. At the start, its memory is weak, and by the end of the sentence nothing is left of the first noun. So whatever it tries, the answer comes out right half of the time. There&rsquo;s no hint that word 2 matters more than word 11. And the slope that could tell it has <Link href={`${R}/why-it-fades`} style={link}>faded</Link> on its way back.
        </p>
        <p>
          A sentence with <em>no</em> noun in between is different. The deciding word is the last one. That&rsquo;s learned in a moment: read the number of the noun. With one noun in between, the subject is only three steps back, and the lesson still arrives. It learns to hold on for three steps. And holding on for three steps is the same skill as holding on for three hundred.
        </p>
        <p>
          So the short sentences are a ladder. Take it away, and the wall is too high, although the network has everything it needs to stand on top of it.
        </p>
        <Facts
          head={["Trained on", "plain", "GRU", "LSTM"]}
          nums={[1, 2, 3]}
          rows={[["0 to 8 nouns", "0 to 8"], ["always 8", "only 8"], ["always 16", "only 16"]].map(([n, k]) => [n, ...["RNN", "GRU", "LSTM+"].map((q) => solved(`${q} ${k}`))])}
        />
        <p style={{ fontSize: 15, color: "var(--muted)" }}>How many of five starts solve the test with 16 nouns in between.</p>

        <CodeBlock setup={ENGINE_SENTENCES_SETUP} fromScratch={codeFind} />
        <CodeOutput>{outFind}</CodeOutput>
        <p>
          The same network, the same number of steps, the same test. A single short length is enough of a ladder: with 1 and 8, it works. (It takes about ten seconds to run.)
        </p>
        <p>
          Now change it to <code>[0, 8]</code>. In my run that failed, 47%. Can you see why? With <em>no</em> noun in between, the network only learns to read the last noun. That teaches it nothing about holding on. The rung that matters is the first one where something has to be <em>kept</em>.
        </p>

        <h2>The second thing that makes finding hard</h2>
        <p>
          In our labs, the networks were told off for the <em>verb</em> alone. A language model is told off for <em>every</em> word. Most of these lessons are about something else: that a noun comes after &ldquo;the&rdquo;, that &ldquo;near&rdquo; is followed by &ldquo;the&rdquo;. The verb is one voice in a choir. How long does it take until the networks get the verb right, with 4 nouns in between?
        </p>
        <Facts
          head={["Right verbs after", "500 steps", "1,000", "1,500", "2,500", "starts that found it"]}
          nums={[1, 2, 3, 4, 5]}
          rows={[["plain, told only about the verb", "verb RNN"], ["plain, told about every word", "all RNN"], ["GRU, only the verb", "verb GRU"], ["GRU, every word", "all GRU"], ["LSTM, only the verb", "verb LSTM+"], ["LSTM, every word", "all LSTM+"]].map(([n, k]) => [n, ...[1, 3, 5, 9].map((i) => share(A[k].curve[i])), `${A[k].starts} of 5`])}
        />
        <p>
          Told only about the verb, all of them solve it from every start. Told about every word, they need up to four times as long, and one start in five never gets there. For a long time nothing seems to happen, and then, within a few hundred steps, it clicks.
        </p>

        <h2>What to do about it</h2>
        <ul>
          <li><strong>Start with short examples</strong> and make them longer as it learns. It&rsquo;s called <em>curriculum learning</em>, and it&rsquo;s the cheapest help there is. Often it&rsquo;s enough to keep short examples in the mixture.</li>
          <li><strong>Give a direct lesson</strong> for what matters, next to all the others.</li>
          <li><strong>Be patient, and try several starts.</strong> A flat loss may be the calm before the click. Or not. One run can&rsquo;t tell you.</li>
          <li><strong>Make finding easier by building differently.</strong> <Link href={`${R}/a-memory-you-add-to`} style={link}>Gates</Link> let the lesson travel further. Attention, in the next track, removes the distance altogether.</li>
        </ul>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>A colleague trains a network on recordings of 60 seconds and gets nothing better than guessing. What would you try first?</>,
            options: ["A larger memory", "Training it on recordings of 5 seconds first", "A smaller step size"],
            answer: 1,
            explain: <>If it learns the short ones, the network and the data are fine, and the problem was finding. Then make the recordings longer, bit by bit. If it doesn&rsquo;t learn the short ones either, you&rsquo;ve saved yourself days.</>,
          }]}
        />

        <Callout color={BLUE} title="Say it precisely">
          <p style={{ marginBottom: 0 }}>
            Not: &ldquo;recurrent networks can&rsquo;t remember long.&rdquo; But: &ldquo;recurrent networks have trouble <em>learning</em> to connect things that lie far apart, if nothing nearer shows them how.&rdquo; The first is wrong, and you&rsquo;ve seen the proof. The second will save you a lot of time.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Why the lesson fades", href: `${R}/why-it-fades` }, { label: "The recurrent cell", href: `${R}/the-recurrent-cell` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/why-it-fades", label: "Why the lesson fades" }} next={{ href: "/learn/recurrent-networks/a-memory-you-add-to", label: "A memory you add to" }} />
    </article>
  );
}
