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
import facts from "@/data/attnFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { ParityLab } from "@/components/labs/ParityLab";

export const metadata = {
  title: "The other half: feed-forward — Manifold",
  description:
    "After every round of attention comes a small ordinary network that works on each word alone. What it does, what it's really good for, and why the usual explanation (attention alone can only average) is only half true, measured on small networks and on real text.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const K = facts.kind as unknown as Record<string, { mean: number; starts: number[]; size: number }>;
const B = facts.half as unknown as Record<string, { bits: number; starts: number[]; size: number }>;
const codeHalf = `# Two heads have brought back two bits. Is it the same bit twice?
cases = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
same = np.array([1, 0, 0, 1])

# The best weighted sum with a border, found by trying many
best = 0
for a in np.linspace(-2, 2, 41):
    for b in np.linspace(-2, 2, 41):
        for border in np.linspace(-3, 3, 61):
            says = (cases @ [a, b] > border).astype(int)
            best = max(best, (says == same).sum())
print("one weighted sum gets at best", best, "of 4")

# Two units with a bend (ReLU), then a sum
W1, b1 = np.array([[1.0, 1.0], [1.0, 1.0]]), np.array([0.0, -1.0])
hidden = np.maximum(0, cases @ W1 + b1)            # how many ones, and how many beyond the first
answer = 1 - hidden[:, 0] + 2 * hidden[:, 1]
print("with a bend in between:      ", answer.astype(int).tolist(), " wanted:", same.tolist())`;
const outHalf = `one weighted sum gets at best 3 of 4
with a bend in between:       [1, 0, 0, 1]  wanted: [1, 0, 0, 1]`;

export default function TheOtherHalfPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Core idea"]}
        title={<>The other half: feed-forward</>}
        intro={<>Everybody talks about attention. Two thirds of the weights are somewhere else, in a part that never looks at another word.</>}
      />

      <div className="lesson">
        <h2>Fetching isn&rsquo;t thinking</h2>
        <p>
          What can attention do? It <em>finds</em> words and brings back a <em>mean</em> of what they say. As long as the weights stay the same, such a mean is a plain sum. If you follow it with another weighted sum, you still have a sum.
        </p>
        <p>
          You know from <Link href="/learn/perceptron-to-mlp/the-xor-problem" style={link}>plain networks</Link> what sums can&rsquo;t do: without a bend in between, there are questions they never answer, however many layers you stack. So after each round of attention comes a second part, a small ordinary network with one hidden layer:
        </p>
        <MathBlock>{String.raw`x \leftarrow W_2\,\operatorname{ReLU}(W_1 x + b_1) + b_2`}</MathBlock>
        <p>
          It&rsquo;s called the <strong>feed-forward</strong> part, or MLP. The same small network works on <strong>each word alone</strong>. No word sees another one here. Attention lets words talk to each other, and then each one goes away and thinks about what it has heard.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Two heads bring back two numbers, each odd or even. The question: are both of the same kind? How many of the four cases can a single weighted sum get right?</>}
          options={["All 4", "At most 3", "Only 2"]}
          nudge="Locked in. Try it with a line in the lab."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Turn and move the line until as many cases as possible are on the right side. Can you get 4? Then switch to the version with a bend.</>}
          insight={<>Three is the best that any line can do. The two blue points lie on opposite corners, with the orange ones in between. Two units with a bend draw two borders with a strip between them, and that settles all four. It&rsquo;s the oldest puzzle of neural networks, and it turns up again in the middle of a transformer.</>}
        >
          <ParityLab />
        </LabFrame>

        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeHalf} />
        <CodeOutput>{outHalf}</CodeOutput>

        <h2>Measured, inside a transformer</h2>
        <p>
          Now the same thing with trained networks. They get two numbers from 0 to 9 and a question mark. One question can be answered by subtracting (<em>is the first one larger?</em>). The other one needs a bend (<em>are both odd or both even?</em>). One layer, two heads, five starts each:
        </p>
        <Facts
          head={["Question", "attention alone", "with the second half"]}
          nums={[1, 2]}
          rows={[["Is the first number larger?", share(K["larger 0"].mean), share(K["larger 2"].mean)], ["Are both odd or both even?", share(K["same kind 0"].mean), share(K["same kind 2"].mean)]]}
        />
        <p>
          I&rsquo;d expected attention alone to fail at the second question. Many books say it must. <strong>It solves it, in all five starts.</strong> Where&rsquo;s the bend? In the softmax. The weights aren&rsquo;t fixed. They depend on the words, and in a curved way. &ldquo;Look here if the number is odd, and there if it&rsquo;s even&rdquo; is already a decision, and a decision is a bend.
        </p>

        <h2>So what is it good for?</h2>
        <p>
          For that, the small puzzle is too small. So I took real text, forum posts letter by letter, and measured how many bits each letter costs on new posts (<Link href="/learn/recurrent-networks/how-surprised" style={link}>less is better</Link>). Once with ordinary blocks, once with the second halves simply left out, and once with the saved weights spent on more rounds of attention:
        </p>
        <Facts
          head={["Network", "Weights", "Bits for each letter"]}
          nums={[1, 2]}
          rows={([["two ordinary blocks", "two blocks"], ["two rounds of attention, nothing else", "two rounds of attention"], ["six rounds of attention, nothing else", "six rounds of attention"]] as const).map(([n, k]) => [n, big(B[k].size), B[k].bits.toFixed(2)])}
        />
        <p>
          On real text, the second half matters. Leaving it out costs {(B["two rounds of attention"].bits - B["two blocks"].bits).toFixed(2)} bits for each letter ({B["two rounds of attention"].bits.toFixed(2)} against {B["two blocks"].bits.toFixed(2)}). Spending the saved weights on four more rounds of attention wins back only half of that: {B["six rounds of attention"].bits.toFixed(2)}, with as many weights as two ordinary blocks. The three starts of each differ by less than 0.04, so these gaps are real. Attention moves information between the letters. The second half works on what each letter now holds. The puzzle above needed only the first, but real text needs both.
        </p>

        <h2>Wide in the middle</h2>
        <p>
          The hidden layer is usually <strong>four times as wide</strong> as the vector. From 512 numbers up to 2,048 and back to 512. That&rsquo;s why most of the weights sit here: <M>{String.raw`2\cdot 4d^2 = 8d^2`}</M>, against <M>{"4d^2"}</M> for the four tables of attention.
        </p>
        <p>
          What are they for? Partly for bends like the one above. Partly, it seems, as a <em>memory</em>. Researchers have found units in this part that light up for one topic, and changing a few weights there can make a model &ldquo;believe&rdquo; that the Eiffel Tower stands in Rome. Attention decides what to fetch from the text. This part holds much of what the model knows without the text.
        </p>
        <p>
          Newer models use other bends than ReLU: <Link href="/learn/activation-functions/gelu-and-swish" style={link}>GELU</Link>, or a version with a gate, called SwiGLU. They&rsquo;re a little better, for a little more work. The idea is the same.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>You leave out all feed-forward parts and stack ten layers of attention instead. Is the whole thing now just one big weighted sum?</>,
            options: ["Yes, exactly", "Not quite, because the weights themselves depend on the words through softmax", "No, attention has a bend of its own for the values"],
            answer: 1,
            explain: <>For <em>fixed</em> weights it&rsquo;s a sum. But the weights come out of softmax, which isn&rsquo;t straight. So attention alone has bends, as you&rsquo;ve seen in the table with the odd and even numbers.</>,
          }]}
        />

        <Backlinks items={[{ label: "The XOR problem", href: "/learn/perceptron-to-mlp/the-xor-problem" }, { label: "Why a bend is needed", href: "/learn/perceptron-to-mlp/why-non-linearity" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/other-positions", label: "Learned, relative and rotary positions" }} next={{ href: "/learn/attention-and-transformers/skips-and-norms", label: "Skip connections and layer norm" }} />
    </article>
  );
}
