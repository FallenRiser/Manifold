import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_SETUP, FORMER_SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Building one, cell by cell — Manifold",
  description:
    "A complete transformer block on our small NumPy engine: the extra operations it needs, tested by nudging, the block itself in ten lines, and a training run in the browser that solves the sentences about dogs and cats faster than any recurrent network did.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeTools = `def relu(x):
    return Tensor(np.maximum(0, x.value), [(x, lambda g: g * (x.value > 0))])

def swap(x):
    "exchange the last two directions: rows become columns"
    return Tensor(turn(x.value), [(x, lambda g: turn(g))])

def shares(scores):
    "softmax along each row"
    p = softmax(scores.value)
    return Tensor(p, [(scores, lambda g: p * (g - (g * p).sum(-1, keepdims=True)))])

def norm(x):
    "each word on its own: mean 0, spread 1"
    middle, spread = x.value.mean(-1, keepdims=True), x.value.std(-1, keepdims=True) + 1e-5
    y = (x.value - middle) / spread
    return Tensor(y, [(x, lambda g: (g - g.mean(-1, keepdims=True) - y * (g * y).mean(-1, keepdims=True)) / spread)])

def flat(x):
    "all words of all texts below each other"
    return Tensor(x.value.reshape(-1, x.value.shape[-1]), [(x, lambda g: g.reshape(x.value.shape))])


# Nudge one number in each tool and compare with the slope from the engine
rng = np.random.default_rng(0)
for tool in [relu, swap, shares, norm]:
    x = Tensor(rng.normal(size=(3, 4)))
    wish = rng.normal(size=tool(x).value.shape)
    y = tool(x) * Tensor(wish)
    y.backward()
    nudge = np.zeros((3, 4))
    nudge[1, 2] = 0.01
    up, down = tool(Tensor(x.value + nudge)).value, tool(Tensor(x.value - nudge)).value
    print(f"{tool.__name__:7} engine {x.grad[1, 2]:8.4f}   nudge {((up - down) * wish).sum() / 0.02:8.4f}")`;
const outTools = `relu    engine   0.4116   nudge   0.4116
swap    engine   0.7813   nudge   0.7813
shares  engine   0.0652   nudge   0.0652
norm    engine  -0.3179   nudge  -0.3179`;
const codeBlock = `rng = np.random.default_rng(0)
d, longest = 24, 60

def table(a, b):
    return Tensor(rng.normal(size=(a, b)) / np.sqrt(a))

words = Tensor(rng.normal(size=(len(vocabulary), d)) * 0.5)     # a vector for each word
spots = Tensor(rng.normal(size=(longest, d)) * 0.1)             # a mark for each place
Q, K, V, O = table(d, d), table(d, d), table(d, d), table(d, d)
A, a, B, b = table(d, 2 * d), Tensor(np.zeros(2 * d)), table(2 * d, d), Tensor(np.zeros(d))
to_scores = table(d, 2)
root = Tensor(1 / np.sqrt(d))

def transformer(texts):
    n = texts.shape[1]
    x = rows(words, texts) + rows(spots, np.arange(n))          # words and places

    y = norm(x)                                                 # 1. look back
    scores = (y @ Q) @ swap(y @ K) * root
    cover = Tensor(np.triu(np.full((n, n), -1e9), k=1))
    x = x + shares(scores + cover) @ (y @ V) @ O

    x = x + relu(norm(x) @ A + a) @ B + b                       # 2. think, each word alone
    return norm(x) @ to_scores                                  # two scores after every word

def at_the_end(scores):                                         # only the last word chooses the verb
    n = scores.value.shape[1]
    return flat(Tensor([[0] * (n - 1) + [1]]) @ scores)

def share_right(gap):
    texts, many = batch(np.random.default_rng(99), 500, gap)
    return (transformer(texts).value[:, -1].argmax(axis=1) == many).mean()

optimiser = Adam([words, spots, Q, K, V, O, A, a, B, b, to_scores], step_size=0.005)
for step in range(1, 101):
    texts, many = batch(rng, 32, gap=int(rng.integers(0, 5)))
    loss(at_the_end(transformer(texts)), many).backward()
    optimiser.step()
    if step in (1, 25, 50, 75, 100):
        print("after", step, "steps, 4 nouns in between:", share_right(4))

print("further than it was trained:")
for gap in [6, 8, 12, 16]:
    print("  ", gap, "nouns in between:", share_right(gap))`;
const outBlock = `after 1 steps, 4 nouns in between: 0.524
after 25 steps, 4 nouns in between: 0.564
after 50 steps, 4 nouns in between: 0.67
after 75 steps, 4 nouns in between: 0.934
after 100 steps, 4 nouns in between: 0.964
further than it was trained:
   6 nouns in between: 0.954
   8 nouns in between: 0.94
   12 nouns in between: 0.88
   16 nouns in between: 0.818`;
const codeTorch = `import torch
from torch import nn

class Block(nn.Module):
    def __init__(self, d, heads):
        super().__init__()
        self.norm1, self.norm2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.look = nn.MultiheadAttention(d, heads, batch_first=True)
        self.think = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d))

    def forward(self, x):
        n = x.shape[1]
        cover = torch.triu(torch.ones(n, n, dtype=torch.bool), diagonal=1)      # True = may not look
        y = self.norm1(x)
        x = x + self.look(y, y, y, attn_mask=cover, need_weights=False)[0]
        return x + self.think(self.norm2(x))

block = Block(d=64, heads=4)
x = torch.randn(32, 11, 64)
print("in:", tuple(x.shape), " out:", tuple(block(x).shape))
print("weights:", sum(p.numel() for p in block.parameters()), " rule 12 d d:", 12 * 64 * 64)`;
const outTorch = `in: (32, 11, 64)  out: (32, 11, 64)
weights: 49984  rule 12 d d: 49152`;

export default function BuildingOnePage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practitioner"]}
        title={<>Building one, cell by cell</>}
        intro={<>You know every part. Now put them together with your own hands. Four small tools for the engine, one function of ten lines, and a transformer that learns in seconds.</>}
      />

      <div className="lesson">
        <h2>What the engine still lacks</h2>
        <p>
          Our <Link href="/learn/recurrent-networks/a-small-engine" style={link}>small engine</Link> from the last track knows sums, products, tables, tanh, and a loss. A transformer needs a few more operations. Each of them is, as always, a value and a rule for the way back:
        </p>
        <Facts
          head={["Tool", "What for", "On the way back"]}
          rows={[
            [<code key="1">relu</code>, "the bend in the small network", "pass the slope on where the input was above 0"],
            [<code key="2">swap</code>, "keys have to stand on their side to be multiplied", "turn the slope back"],
            [<code key="3">shares</code>, "softmax: scores to weights", "each share times its slope, minus the mean of the row"],
            [<code key="4">norm</code>, "bring each word to a standard size", "take out what would change the mean or the spread"],
            [<code key="5">flat</code>, "all words of all texts below each other, for the loss", "back into the old shape"],
          ]}
        />
        <CodeBlock setup={ENGINE_SETUP} fromScratch={codeTools} />
        <CodeOutput>{outTools}</CodeOutput>
        <p>The slopes agree with a nudge, to four digits. Never skip this test. A wrong rule doesn&rsquo;t crash. It only learns worse, and you&rsquo;ll look for the reason everywhere else.</p>

        <h2>The block</h2>
        <p>
          Now the whole thing. Compare each line of <code>transformer</code> with the page it comes from: <Link href={`${R}/no-order`} style={link}>words plus places</Link>, <Link href={`${R}/skips-and-norms`} style={link}>norm first</Link>, <Link href={`${R}/divide-by-the-root`} style={link}>scores with the root</Link>, <Link href={`${R}/no-peeking`} style={link}>cover</Link>, shares, mix, add. Then the <Link href={`${R}/the-other-half`} style={link}>small network</Link>, and add again. To keep it short, there&rsquo;s one head and one block.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The plain recurrent network needed several hundred steps for these sentences. How many will this transformer need, with four nouns in between?</>}
          options={["Under 100", "About as many", "Several thousand, transformers are hungry"]}
          nudge="Locked in. Press Run."
        />

        <CodeBlock setup={FORMER_SENTENCES_SETUP} fromScratch={codeBlock} />
        <CodeOutput>{outBlock}</CodeOutput>
        <p>
          For 25 steps, nothing seems to happen. After 75 it&rsquo;s above 90%, and after 100 at 96%. The recurrent network in the last track was given 500 steps for the same sentences.
        </p>
        <p>
          Why so quick? The last word looks <em>directly</em> at the subject. There&rsquo;s nothing to <Link href="/learn/recurrent-networks/keeping-and-finding" style={link}>hold on to</Link>, and the lesson takes one step back instead of thirteen. This job is made for attention. Don&rsquo;t conclude that it&rsquo;s quicker everywhere.
        </p>
        <p>
          The last lines show the other side. Trained with up to 4 nouns, it falls to 88% at 12 and to 82% at 16, because the <Link href={`${R}/other-positions`} style={link}>marks for later places</Link> were never trained. The recurrent networks had no trouble with 200.
        </p>

        <h2>The same in PyTorch</h2>
        <p>At work, nobody writes these tools by hand. Here&rsquo;s a block with ready-made parts, and four heads instead of one:</p>
        <CodeBlock fromScratch={codeTorch} />
        <CodeOutput>{outTorch}</CodeOutput>
        <p>
          Your rule of thumb, <Link href={`${R}/counting-weights`} style={link}>12 d&sup2;</Link>, comes within 2%. Watch out for the cover in this library: <code>True</code> means &ldquo;may <em>not</em> look&rdquo;. In other functions of the same library it&rsquo;s the other way round. Test it by changing the last word, as on the page about peeking.
        </p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>You forget the line with <code>spots</code>. What happens on these sentences?</>,
              options: ["It learns more slowly", "It gets stuck at what a heap of words can do", "It crashes"],
              answer: 1,
              explain: <>Without marks for places, it can&rsquo;t tell which noun was first. (The cover leaks a little order, but not enough here.) Try it: delete the second half of that line.</>,
            },
            {
              q: <>Why is the cover filled with &minus;1,000,000,000 and not with minus infinity?</>,
              options: ["It’s more exact", "With real infinities, some sums turn into “not a number”", "Python has no infinity"],
              answer: 1,
              explain: <>e to the minus a billion is 0 to the computer anyway. And 0 times infinity, which can come up on the way back, isn&rsquo;t defined. So people take a very large finite number.</>,
            },
          ]}
        />

        <Backlinks items={[{ label: "A small engine that trains anything", href: "/learn/recurrent-networks/a-small-engine" }, { label: "Counting the weights", href: `${R}/counting-weights` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/looking-across", label: "Looking across" }} next={{ href: "/learn/attention-and-transformers/training-one", label: "Training one" }} />
    </article>
  );
}
