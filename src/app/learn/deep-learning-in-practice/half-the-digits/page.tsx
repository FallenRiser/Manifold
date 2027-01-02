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
import { HalfDigitsLab } from "@/components/labs/HalfDigitsLab";

export const metadata = {
  title: "Half the digits, twice the speed — Manifold",
  description:
    "Numbers in 32 and 16 bits: what float16 and bfloat16 can hold, which gradients vanish and in which layers, why the loss is multiplied by a large number first, and the few lines that switch it all on.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const B = facts.bits as unknown as Record<string, number[]>;
const A = (facts.bits as unknown as Record<string, Record<string, number>>)["added 1000 times 0.0004 to 1"];
const codeHalf = `import numpy as np

print("0.1 in 16 bits:", f"{float(np.float16(0.1)):.10f}")
print("the largest number:", int(np.finfo(np.float16).max), "  and twice that:", np.float16(65504) * np.float16(2))

weight = np.float16(1.0)
for step in range(1000):
    weight = np.float16(weight + np.float16(0.0004))        # a thousand small steps
print("1 + 1000 steps of 0.0004 =", weight)

slope = np.float16(2e-9)
print("a slope of 0.000000002 becomes", slope)
print("multiplied by 65,536 first: ", f"{float(np.float16(2e-9 * 65536)) / 65536:.2e}")`;
const outHalf = `0.1 in 16 bits: 0.0999755859
the largest number: 65504   and twice that: inf
1 + 1000 steps of 0.0004 = 1.0
a slope of 0.000000002 becomes 0.0
multiplied by 65,536 first:  2.00e-09`;
const torchAmp = `scaler = torch.amp.GradScaler("cuda")                       # only needed for float16

for x, y in loader:
    optimiser.zero_grad()
    with torch.autocast("cuda", dtype=torch.float16):       # tables in 16 bits, delicate sums in 32
        loss = nn.functional.cross_entropy(model(x), y)
    scaler.scale(loss).backward()                           # multiply, then backwards
    scaler.unscale_(optimiser)                              # divide again, before clipping
    nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    scaler.step(optimiser)                                  # leaves the step out if there's an infinity
    scaler.update()

# With bfloat16, the scaler isn't needed at all:
#   with torch.autocast("cuda", dtype=torch.bfloat16): ...`;

export default function HalfTheDigitsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practitioner"]}
        title={<>Half the digits, twice the speed</>}
        intro={<>In 16 bits, 1 plus 0.0004 is 1. You can add it a thousand times, and it&rsquo;s still 1. How can anybody train a network with that?</>}
      />

      <div className="lesson">
        <h2>What a number costs</h2>
        <p>
          Normally, each number takes 32 bits. With half of that, everything takes half the memory and travels twice as fast, and modern cards calculate much faster with it. The question is what you lose. A number consists of three parts: the sign, how <em>large</em> it is, and its <em>digits</em>. With fewer bits, you have to save on one of the two.
        </p>
        <Facts
          head={["Format", "Bits for the size", "Bits for the digits", "Smallest to largest", "Exact to about"]}
          rows={[["float32", "8", "23", "10⁻⁴⁵ to 10³⁸", "7 digits"], ["bfloat16", "8", "7", "10⁻⁴⁰ to 10³⁸", "2 to 3 digits"], ["float16", "5", "10", "0.00000006 to 65,504", "3 digits"]]}
        />

        <PredictPrompt
          accent={CORAL}
          prompt={<>What&rsquo;s the greater danger in training with float16?</>}
          options={["The weights are rounded", "Small gradients become 0", "The scores get too large"]}
          nudge="Locked in. Look at “a tiny gradient” in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Take float16 and go through the five numbers. Which two are lost completely? Then choose the tiny gradient and turn up the multiplier. From when on does it survive? And how does bfloat16 do?</>}
          insight={<>In float16, the large score becomes infinite and the tiny gradient 0. If you multiply the gradient by 2⁴ or more before storing it, something remains, and from about 2¹² on it&rsquo;s nearly exact. bfloat16 loses neither of the two, because it has as many bits for the size as float32. It&rsquo;s only coarser. That&rsquo;s why new cards and large models use it.</>}
        >
          <HalfDigitsLab />
        </LabFrame>

        <h2>Which layers go deaf?</h2>
        <p>
          The gradients of a network differ wildly in size, and they get smaller towards the front. I took a tower of 13 layers with sigmoids, a hard case, and asked how many of the gradients become exactly 0 in float16:
        </p>
        <Facts
          head={["Layer", "1", "3", "5", "7", "9", "13"]}
          nums={[1, 2, 3, 4, 5, 6]}
          rows={[["stored as they are", "times 1"], ["times 1,024 first", "times 1024"], ["times 65,536 first", "times 65536"]].map(([n, k]) => [n, ...[0, 2, 4, 6, 8, 12].map((i) => share(B[k][i]))])}
        />
        <p>
          Without help, the first six layers hear nothing at all. Multiplied by 65,536, only the very first ones still suffer. The trick is simple: multiply the <em>loss</em> by a large number. By the chain rule, all slopes are then multiplied by it too, so they stay above the limit. Before the step, divide them again, in 32 bits. This is called <strong>loss scaling</strong>.
        </p>
        <MathBlock>{String.raw`\frac{\partial (65\,536\cdot L)}{\partial w} = 65\,536\cdot\frac{\partial L}{\partial w}`}</MathBlock>

        <h2>And the weights?</h2>
        <CodeBlock fromScratch={codeHalf} />
        <CodeOutput>{outHalf}</CodeOutput>
        <p>
          A thousand steps of 0.0004 should give 1.4. In 16 bits, you get {A["16 bits"]}, because the next number after 1 is 1.001, and each step is rounded back. In 32 bits, it&rsquo;s {A["32 bits"]}. So the <strong>weights stay in 32 bits</strong>. Only a copy in 16 bits is used for the calculation. It&rsquo;s a mixture, hence the name <strong>mixed precision</strong>.
        </p>
        <CodeBlock fromScratch={torchAmp} />
        <p>
          <code>autocast</code> decides for each operation. Multiplying tables runs in 16 bits, that&rsquo;s where the time goes. Softmax, norms and the loss run in 32, because they add up many small numbers.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>After you&rsquo;ve switched to float16, the loss is nan every now and then. What do you try first?</>,
            options: ["A larger factor for the loss", "bfloat16, if the card can do it", "Fewer layers"],
            answer: 1,
            explain: <>nan usually comes from a number above 65,504. A larger factor makes that worse. bfloat16 reaches as far as float32. If the card doesn&rsquo;t know it, run the part with the large numbers in 32 bits.</>,
          }]}
        />

        <Backlinks items={[{ label: "Fading gradients", href: "/learn/optimisation/fading-gradients" }, { label: "Trimming a network", href: `${R}/trimming` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/what-is-it-waiting-for", label: "What is it waiting for?" }} next={{ href: "/learn/deep-learning-in-practice/when-it-doesnt-fit", label: "When it doesn't fit" }} />
    </article>
  );
}
