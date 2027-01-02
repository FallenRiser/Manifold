import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/practiceFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { TrimLab } from "@/components/labs/TrimLab";

export const metadata = {
  title: "Trimming a network — Manifold",
  description:
    "Making a trained network smaller: cutting out the weights that hardly matter, keeping the rest with 8 or 4 bits instead of 32, and what each costs, measured over five networks. Plus the reason why a network with 90% zeros isn't faster.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const T = facts.trim as unknown as { shares: number[]; cut: Record<string, number[]>; bits: Record<string, number>; weights: number };
const at = (k: string, s: number) => share(T.cut[k][T.shares.indexOf(s)], 1);
const codeBits = `import numpy as np

rng = np.random.default_rng(0)
w = rng.normal(size=1000).astype("float32") * 0.1

def pack(w, bits):
    top = 2 ** (bits - 1) - 1                          # 127 for 8 bits, 7 for 4 bits
    step = np.abs(w).max() / top                       # one step for the whole table
    return np.round(w / step).astype("int8"), step

for bits in [8, 4, 2]:
    small, step = pack(w, bits)
    error = np.abs(small * step - w).max()
    print(f"{bits} bits: whole numbers from {small.min():4} to {small.max():3}, step {step:.4f}, largest error {error:.4f}")

small, step = pack(w, 8)
print("first weights:", w[:4].round(4), "-> kept as", small[:4], "-> back to", (small[:4] * step).round(4))`;
const outBits = `8 bits: whole numbers from -127 to 100, step 0.0031, largest error 0.0015
4 bits: whole numbers from   -7 to   6, step 0.0557, largest error 0.0278
2 bits: whole numbers from   -1 to   1, step 0.3899, largest error 0.1948
first weights: [ 0.0126 -0.0132  0.064   0.0105] -> kept as [ 4 -4 21  3] -> back to [ 0.0123 -0.0123  0.0645  0.0092]`;

export default function TrimmingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>Trimming a network</>}
        intro={<>Cut out 70% of the weights and train a little more. It&rsquo;s as good as before. So what were they all doing in there?</>}
      />

      <div className="lesson">
        <h2>Most of them whisper</h2>
        <p>
          Look at the weights of a trained network, and most of them are close to 0. A weight of 0.002 changes a sum by next to nothing. So set the smallest ones to exactly 0 and see what happens. That&rsquo;s called <strong>pruning</strong>, like cutting back a tree.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>You cut half of all weights out of a network that reads 97% of the digits. Always the smallest ones, and without any further training. What&rsquo;s left?</>}
          options={["About 96%", "About 75%", "About 50%, half is half"]}
          nudge="Locked in. Then compare it with cutting by lot."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Move the share up from 0 and follow the blue line. When does it fall off? Then compare it with the red one, where the lot decides. And what does the green one do? After that, switch to &ldquo;keep fewer bits&rdquo;.</>}
          insight={<>Half of the smallest weights gone: {at("smallest", 0.5)}. Half of them by lot: {at("at random", 0.5)}. So it matters very much <em>which</em> ones. After 200 more steps of training, you can cut 80% and still have {at("smallest, trained on", 0.8)}. At 90%, it breaks down: {at("smallest, trained on", 0.9)}.</>}
        >
          <TrimLab />
        </LabFrame>

        <h2>The disappointment</h2>
        <p>
          80% zeros. Is the network five times as fast now? No. It&rsquo;s exactly as fast as before. The computer multiplies by 0 just as patiently as by any other number. The tables have the same size, only with more zeros in them. To get faster, you&rsquo;d need special programs for tables with many gaps, and they only pay off from about 95% zeros on.
        </p>
        <p>
          It helps if you cut out <strong>whole units</strong>, or whole maps in a convolutional network. Then the tables really get smaller. That hurts more for the same number of weights, because you can&rsquo;t pick the quiet ones one by one.
        </p>

        <h2>Fewer bits for each</h2>
        <p>
          The other way: keep all weights, but each with fewer digits. Take the largest weight of a table, divide the range into 255 equal steps, and store only the number of the step. That&rsquo;s a whole number that fits into 8 bits. It&rsquo;s called <strong>quantisation</strong>.
        </p>
        <MathBlock>{String.raw`\text{step} = \frac{\max|w|}{2^{b-1} - 1}\qquad \text{kept} = \text{round}\!\left(\frac{w}{\text{step}}\right)\qquad w \approx \text{kept}\cdot\text{step}`}</MathBlock>
        <CodeBlock fromScratch={codeBits} />
        <CodeOutput>{outBits}</CodeOutput>
        <p>The error is never larger than half a step. And that&rsquo;s what it costs our five networks, without any further training:</p>
        <Facts
          head={["Bits for each weight", "32", "8", "6", "4", "3", "2"]}
          nums={[1, 2, 3, 4, 5, 6]}
          rows={[["new digits right", share(T.cut.smallest[0], 1), ...["8", "6", "4", "3", "2"].map((b) => share(T.bits[b], 1))], ["space", "1", "1/4", "3/16", "1/8", "3/32", "1/16"]]}
        />
        <p>
          With 8 bits, you can&rsquo;t measure any difference, and the network takes a quarter of the space. And processors <em>are</em> faster with whole numbers. That&rsquo;s why nearly every network on a phone runs in 8 bits. Large language models go down to 4, with finer steps for each small group of weights.
        </p>

        <h2>Which one first?</h2>
        <Facts
          head={["You want", "Do", "Expect"]}
          rows={[["less space, no work", "8 bits, after training", "a quarter of the size, nearly nothing lost"], ["even less space", "4 bits, with a step for each small group", "an eighth, a little lost"], ["more speed on a phone", "8 bits, or a smaller network from the start", "twice to four times as fast"], ["a much smaller network", <>train a small one to imitate the large one (<em>distillation</em>)</>, "often better than cutting"]]}
        />

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>One single weight in a table is 50 times as large as all the others. You go to 8 bits with one step for the whole table. What happens?</>,
            options: ["Nothing special", "The step becomes so large that the normal weights only get 2 or 3 different values", "The large weight gets lost"],
            answer: 1,
            explain: <>The largest weight decides the step. If it&rsquo;s 50 times as large, the others share the numbers from &minus;2 to 2. So better cut off the outlier, or use a step of its own for each row.</>,
          }]}
        />

        <Backlinks items={[{ label: "Half the digits, twice the speed", href: `${R}/half-the-digits` }, { label: "Weight decay", href: "/learn/nn-regularisation/how-much-decay" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/somebody-elses-model", label: "Somebody else's model" }} next={{ href: "/learn/deep-learning-in-practice/outside-python", label: "Outside Python" }} />
    </article>
  );
}
