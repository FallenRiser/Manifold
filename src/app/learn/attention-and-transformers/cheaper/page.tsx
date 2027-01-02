import Link from "next/link";
import { M } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/attnFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SparseViewLab } from "@/components/labs/SparseViewLab";

export const metadata = {
  title: "Cheaper attention — Manifold",
  description:
    "Look only at near words, jump in steps, use a few posts that see everything, or work out the sums in another order: how the ways to save attention work, what news still gets through, and a test of short-sighted networks on our sentences.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const C = facts.cheap as unknown as { ks: number[] } & Record<string, number[]>;
const codeLinear = `import time
rng = np.random.default_rng(0)
n, d = 3000, 32
q, k, v = [np.abs(rng.normal(size=(n, d))) for _ in range(3)]       # positive numbers, so that the shares are positive

t = time.perf_counter()
scores = q @ k.T                                                      # n times n: nine million numbers
slow = scores @ v / scores.sum(axis=1, keepdims=True)
time_slow = time.perf_counter() - t

t = time.perf_counter()
summary = k.T @ v                                                     # d times d: about a thousand numbers
fast = q @ summary / (q @ k.sum(axis=0))[:, None]
time_fast = time.perf_counter() - t

print("same result:", np.allclose(slow, fast))
print("numbers in between:", scores.size, "against", summary.size)
print("the second way was faster:", time_fast < time_slow)`;
const outLinear = `same result: True
numbers in between: 9000000 against 1024
the second way was faster: True`;

export default function CheaperPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practitioner"]}
        title={<>Cheaper attention</>}
        intro={<>Must every word really look at every word? Most of these looks bring back nothing. If you knew which ones, you could leave them out.</>}
      />

      <div className="lesson">
        <h2>1. Look only at what&rsquo;s near</h2>
        <p>
          The simplest saving: every word looks only at itself and at the w &minus; 1 words before it. That&rsquo;s a <strong>sliding window</strong>. For 10,000 words and a window of 256, it&rsquo;s 2.6 million pairs instead of 50 million.
        </p>
        <p>
          And what about things that lie further back? They can still arrive, in stages. In layer 1, word 40 looks at word 30. But word 30 has itself looked at word 20. So in layer 2, news from word 20 reaches word 40. With each layer, the view grows by one window.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>24 words, and each sees itself and 4 words before it. After how many layers can the last word know something about the second?</>}
          options={["2", "6", "23"]}
          nudge="Locked in. Choose “only near words” in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Compare the four patterns with 5 near words. Which one needs the fewest pairs, and how many layers does it take in each case until the last word can know the second? Then make the window larger.</>}
          insight={<>All pairs: 300 of them, and one layer is enough. Only near words: 110 pairs, but it takes 6 layers. With jumps or with a few posts that see everything, it&rsquo;s 2 layers for 156 pairs. So a handful of long looks is worth a lot. Real models mix the two, for example three layers with a window and then one with a full view.</>}
        >
          <SparseViewLab />
        </LabFrame>

        <h2>Can they still find the subject?</h2>
        <p>
          News <em>can</em> travel. Does a network learn to pass it on? I trained networks with a window of 6 words on our sentences. With one noun in between, the subject is just inside the window. With more, it has to be handed on from layer to layer. Right verbs, mean of five starts:
        </p>
        <Facts
          head={["Nouns in between", ...C.ks.map(String)]}
          nums={[1, 2, 3, 4, 5]}
          rows={[["window of 6, one layer", "6 1"], ["window of 6, two layers", "6 2"], ["window of 6, three layers", "6 3"], ["window of 12, two layers", "12 2"], ["full view, one layer", "200 1"]].map(([n, k]) => [n, ...C[k].map((v) => share(v))])}
        />
        <p>
          You&rsquo;ll rarely see a sharper result. Everything within reach is right in 100% of the cases, and one step beyond it&rsquo;s a coin flip. And you can work out beforehand where the border lies. With a window of 6, each layer looks 5 words back, and each noun in between takes up 3 words (<em>near the cats</em>). Three layers reach 15 words back, so 5 nouns. At 4, it still works, at 6 it doesn&rsquo;t.
        </p>
        <p>
          So the network does learn to pass the news on, from layer to layer, whenever it&rsquo;s possible at all. If you use windows, count the layers, and make sure that together they reach as far as your task needs.
        </p>

        <h2>2. Change the order of the sums</h2>
        <p>
          Without softmax, attention would be <M>{String.raw`(QK^{\top})V`}</M>. School maths allows you to put the brackets elsewhere: <M>{String.raw`Q(K^{\top}V)`}</M>. The result is the same. But the table in the middle is no longer n by n. It&rsquo;s d by d, however long the text is.
        </p>
        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeLinear} />
        <CodeOutput>{outLinear}</CodeOutput>
        <p>
          That&rsquo;s called <strong>linear attention</strong>. The catch is the softmax, which sits exactly between Q and K and doesn&rsquo;t let you move the brackets. You have to replace it by something softer, and then the looks become blurred. Such a model finds it hard to pick out <em>one</em> word among thousands. You&rsquo;ll see on a <Link href={`${R}/recurrence-returns`} style={link}>later page</Link> that this road leads back to recurrent networks.
        </p>

        <h2>3. Share the keys</h2>
        <p>
          The heads keep their own queries but share keys and values in groups. That doesn&rsquo;t save pairs. It saves <Link href={`${R}/not-twice`} style={link}>memory while writing</Link>, which is often the real limit. Many of today&rsquo;s large models do it.
        </p>

        <Facts
          head={["Way", "Saves", "Costs"]}
          rows={[["window", "work", "far things arrive only in stages"], ["window plus a few full views", "most of the work", "a bit more to program"], ["linear", "work and memory", "blurred looks"], ["shared keys", "memory while writing", "hardly anything"], ["strips (FlashAttention)", "memory and time", "nothing, the result is the same"]]}
        />

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Your texts have at most 500 words, and d is 512. Which of these ways should you use?</>,
            options: ["A window", "Linear attention", "None. At this length, the pairs aren’t what costs time"],
            answer: 2,
            explain: <>The square overtakes the tables at about 6d, here 3,000 words. Below that you&rsquo;d save next to nothing and lose the full view. (The one with the strips is free, and libraries use it anyway.)</>,
          }]}
        />

        <Backlinks items={[{ label: "The bill grows with the square", href: `${R}/the-square` }, { label: "Matrix multiplication and brackets", href: "/learn/math-foundations/matrix-multiplication" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/the-square", label: "The bill grows with the square" }} next={{ href: "/learn/attention-and-transformers/not-twice", label: "Not computing it twice" }} />
    </article>
  );
}
