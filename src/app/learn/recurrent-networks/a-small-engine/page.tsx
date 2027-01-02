import Link from "next/link";
import { M } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_SETUP } from "@/lib/runtimeSetup";
import { ENGINE_SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "A small engine that trains anything — Manifold",
  description:
    "Automatic differentiation in about forty lines of NumPy: numbers that remember how they were made, and a backward pass that runs by itself. It's the same idea as in PyTorch, small enough to read, and it trains every network in the coming tracks.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeCore = `import numpy as np

class Tensor:
    "numbers that remember how they were made"
    made = 0
    def __init__(self, value, sources=()):
        self.value = np.asarray(value, dtype="float32")
        self.sources = sources              # pairs: (an input, how to work out its share of the gradient)
        self.grad = 0
        Tensor.made += 1
        self.number = Tensor.made           # an input always has a smaller number than its result

    def __add__(a, b):
        return Tensor(a.value + b.value, [(a, lambda g: g), (b, lambda g: g)])

    def __mul__(a, b):
        return Tensor(a.value * b.value, [(a, lambda g: g * b.value), (b, lambda g: g * a.value)])

    def __matmul__(a, b):
        return Tensor(a.value @ b.value, [(a, lambda g: g @ turn(b.value)), (b, lambda g: turn(a.value) @ g)])

    def backward(self):
        found, todo = {}, [self]
        while todo:                         # collect everything this number was made from
            t = todo.pop()
            if t.number not in found:
                found[t.number] = t
                todo += [source for source, _ in t.sources]
        self.grad = np.ones_like(self.value)
        for number in sorted(found, reverse=True):          # the newest first
            t = found[number]
            for source, share in t.sources:
                source.grad = source.grad + fit(share(t.grad), source.value.shape)

def turn(m):
    return np.swapaxes(m, -1, -2)

def fit(g, shape):
    "if one number was used for many places, it gets the sum of their gradients"
    while g.ndim > len(shape):
        g = g.sum(0)
    for axis, size in enumerate(shape):
        if size == 1 and g.shape[axis] > 1:
            g = g.sum(axis, keepdims=True)
    return g


# Try it: y = a * b + a, with a = 3 and b = 4
a, b = Tensor([3.0]), Tensor([4.0])
y = a * b + a
y.backward()
print("y =", y.value)
print("slope for a:", a.grad, "  (b + 1)")
print("slope for b:", b.grad, "  (a)")`;
const outCore = `y = [15.]
slope for a: [5.]   (b + 1)
slope for b: [3.]   (a)`;
const codeTools = `def tanh(x):
    v = np.tanh(x.value)
    return Tensor(v, [(x, lambda g: g * (1 - v ** 2))])

def sigmoid(x):
    v = 1 / (1 + np.exp(-x.value))
    return Tensor(v, [(x, lambda g: g * v * (1 - v))])

def rows(table, which):
    "the rows of a table, one for each number in 'which'"
    def share(g):
        out = np.zeros_like(table.value)
        np.add.at(out, which, g)
        return out
    return Tensor(table.value[which], [(table, share)])

def softmax(z):
    e = np.exp(z - z.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)

def loss(scores, answers):
    "cross-entropy, averaged over the examples"
    p, n = softmax(scores.value), np.arange(len(answers))
    slope = p.copy()
    slope[n, answers] -= 1
    return Tensor(-np.log(p[n, answers]).mean(), [(scores, lambda g: g * slope / len(answers))])


# Do they work? Compare one slope with a nudge.
table = Tensor([[0.2, -0.5], [1.0, 0.3]])
answer = np.array([1, 0, 1])
def small_network():
    return loss(tanh(rows(table, np.array([0, 1, 1]))), answer)
small_network().backward()
print("slope from the engine:", round(float(table.grad[1, 0]), 3))
before = table.value.copy()
table.value = before + np.array([[0, 0], [0.001, 0]], "float32"); up = small_network().value
table.value = before - np.array([[0, 0], [0.001, 0]], "float32"); down = small_network().value
print("slope from a nudge:   ", round(float((up - down) / 0.002), 3))`;
const outTools = `slope from the engine: 0.032
slope from a nudge:    0.032`;
const codeTrain = `rng = np.random.default_rng(0)
word_size, state_size = 8, 16

vectors = Tensor(rng.normal(size=(len(vocabulary), word_size)))
W = Tensor(rng.normal(size=(word_size, state_size)) * 0.3)
U = Tensor(rng.normal(size=(state_size, state_size)) * 0.25)
b = Tensor(np.zeros(state_size))
V = Tensor(rng.normal(size=(state_size, 2)) * 0.3)          # from the last note to two scores

def read(texts):
    h = Tensor(np.zeros((len(texts), state_size)))
    for t in range(texts.shape[1]):
        h = tanh(rows(vectors, texts[:, t]) @ W + h @ U + b)
    return h @ V

def share_right(gap):
    texts, many = batch(np.random.default_rng(99), 500, gap)
    return (read(texts).value.argmax(axis=1) == many).mean()

print("before training:", share_right(2))
optimiser = Adam([vectors, W, U, b, V], step_size=0.01)
for step in range(500):
    texts, many = batch(rng, 32, gap=int(rng.integers(0, 5)))     # 0 to 4 other nouns
    mistake = loss(read(texts), many)
    mistake.backward()                                            # the whole lesson, back through time
    optimiser.step()

for gap in [0, 2, 4, 8, 12]:
    print(gap, "nouns in between:", share_right(gap))`;
const outTrain = `before training: 0.52
0 nouns in between: 1.0
2 nouns in between: 1.0
4 nouns in between: 1.0
8 nouns in between: 1.0
12 nouns in between: 1.0`;
const codeTorch = `import torch

table = torch.tensor([[0.2, -0.5], [1.0, 0.3]], requires_grad=True)
answer = torch.tensor([1, 0, 1])

mistake = torch.nn.functional.cross_entropy(torch.tanh(table[[0, 1, 1]]), answer)
mistake.backward()
print("slope from PyTorch:", round(table.grad[1, 0].item(), 4))

cell = torch.nn.RNN(input_size=8, hidden_size=16, batch_first=True)
texts = torch.randn(32, 11, 8)                  # 32 texts, 11 words, 8 numbers for each word
all_notes, last_note = cell(texts)
print("all notes:", tuple(all_notes.shape), " last note:", tuple(last_note.shape))`;
const outTorch = `slope from PyTorch: 0.0323
all notes: (32, 11, 16)  last note: (1, 32, 16)`;

export default function ASmallEnginePage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>A small engine that trains anything</>}
        intro={<>Working out slopes by hand is a good exercise and a terrible job. So let the numbers remember how they were made. Then they can find their own way back.</>}
      />

      <div className="lesson">
        <h2>You already did it by hand</h2>
        <p>
          On the <Link href={`${R}/through-time`} style={link}>last page</Link>, the backward pass took a loop that mirrored the forward one, line by line. For the next network, with gates, you&rsquo;d have to write another one. Then another. And each time there&rsquo;s a chance to get a sign wrong.
        </p>
        <p>
          But look at what you did. At each small operation, you took the slope that came in and passed on a share to each of its inputs. The rule for a sum is always the same, and so is the rule for a product. So why not write each rule down <em>once</em>?
        </p>

        <h2>Numbers that remember</h2>
        <p>
          We wrap our arrays in a small class called <code>Tensor</code>. It holds the numbers, and it remembers <strong>what it was made from</strong> and <strong>how to pass a slope back</strong> to each of these sources. When you write <code>a * b</code>, you get the product, and quietly also the note &ldquo;I came from a and b, and here&rsquo;s what each of them gets&rdquo;.
        </p>
        <Facts
          head={["You write", "a gets", "b gets", "Because"]}
          rows={[
            [<code key="1">a + b</code>, "the slope", "the slope", "one more in a is one more in the sum"],
            [<code key="2">a * b</code>, "the slope times b", "the slope times a", "one more in a is b more in the product"],
            [<code key="3">a @ b</code>, "the slope times b, turned", "a, turned, times the slope", "the same rule for whole tables"],
          ]}
        />
        <p>
          <code>backward()</code> then collects everything that a result was made from and goes through it, <strong>the newest first</strong>. That order is safe, because a result is always newer than what it was made from. When it&rsquo;s a tensor&rsquo;s turn, all shares for it have arrived, and it can pass them on.
        </p>
        <CodeBlock setup="" fromScratch={codeCore} />
        <CodeOutput>{outCore}</CodeOutput>
        <p>
          The variable a was used twice, in the product and in the sum. It got two shares, 4 and 1, and the line <code>source.grad = source.grad + ...</code> added them up. That&rsquo;s all it takes for weights that are shared over time.
        </p>
        <p>
          The function <code>fit</code> handles one special case. If a bias of 16 numbers was added to 32 texts at once, 32 slopes come back for each of its numbers. They belong together, so they&rsquo;re added.
        </p>

        <h2>Three more tools</h2>
        <p>
          A network needs a few more operations: a squashing function, a way to look up the rows of a table (that&rsquo;s the <Link href="/learn/text-as-numbers/the-embedding-layer" style={link}>embedding layer</Link>), and a loss. Each of them is a value and a rule for the way back:
        </p>
        <CodeBlock setup={ENGINE_SETUP} fromScratch={codeTools} />
        <CodeOutput>{outTools}</CodeOutput>

        <PredictPrompt
          accent={BLUE}
          prompt={<>Now train a recurrent network with 16 numbers of memory on sentences with <em>up to 4</em> nouns in between. How well will it do with 12, a distance it has never seen?</>}
          options={["About 50%, it only knows short ones", "Around 75%", "Close to 100%"]}
          nudge="Locked in. Press Run on the next cell, it takes a few seconds."
        />

        <h2>Train the network from this track</h2>
        <p>
          Here is everything together, with <Link href="/learn/optimisation/adam" style={link}>Adam</Link> as the optimiser. The forward pass is the three lines in <code>read</code>. The backward pass is one word.
        </p>
        <CodeBlock setup={ENGINE_SENTENCES_SETUP} fromScratch={codeTrain} />
        <CodeOutput>{outTrain}</CodeOutput>
        <p>
          It starts as a coin flip and ends with everything right, even three times as far as it was trained. So the often-heard line &ldquo;a plain recurrent network forgets after a few words&rdquo; isn&rsquo;t true <em>here</em>. It has found the trick with the <Link href={`${R}/the-recurrent-cell`} style={link}>loud note</Link>. Where the trouble really lies, you&rsquo;ll see in a moment.
        </p>

        <h2>The same in PyTorch</h2>
        <p>
          PyTorch works in just this way, only with several hundred operations and with graphics cards. Nothing in the coming tracks depends on it, but you&rsquo;ll use it at work, so here&rsquo;s the comparison. (It doesn&rsquo;t run in the browser. The output is from my computer.)
        </p>
        <CodeBlock fromScratch={codeTorch} />
        <CodeOutput>{outTorch}</CodeOutput>
        <p>The same slope as from our engine, to four digits. And a ready-made recurrent layer returns two things: the notes after every word, and the last one.</p>

        <Quiz
          accent={BLUE}
          questions={[
            {
              q: <>Why does the engine set <code>w.grad = 0</code> after each step of the optimiser?</>,
              options: ["To save memory", "Because shares are added up, and old ones would be counted again", "Because the slope is 0 after a step"],
              answer: 1,
              explain: <>The engine always adds to what&rsquo;s there. Without the reset, the second step would use the slopes of the first batch as well. In PyTorch it&rsquo;s the same, and forgetting <code>zero_grad()</code> is a classic.</>,
            },
            {
              q: <>You want to add the operation &ldquo;square every number&rdquo;. What&rsquo;s the rule for the way back?</>,
              options: ["Pass the slope on as it is", "The slope times 2x", "The slope times x squared"],
              answer: 1,
              explain: <>The slope of <M>{"x^2"}</M> is <M>{"2x"}</M>, and the chain rule multiplies it by what came in. In code: <code>Tensor(x.value ** 2, [(x, lambda g: g * 2 * x.value)])</code>.</>,
            },
          ]}
        />

        <Callout color={BLUE} title="Keep it in mind">
          <p style={{ marginBottom: 0 }}>
            The other pages of this track, and all of the next ones, use this engine without showing it again. Whenever a cell says <code>Tensor</code>, <code>loss</code> or <code>Adam</code>, this is where they come from.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Automatic differentiation", href: "/learn/backpropagation/automatic-differentiation" }, { label: "The computational graph", href: "/learn/backpropagation/the-computational-graph" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/through-time", label: "Backpropagation through time" }} next={{ href: "/learn/recurrent-networks/cutting", label: "Cutting long sequences" }} />
    </article>
  );
}
