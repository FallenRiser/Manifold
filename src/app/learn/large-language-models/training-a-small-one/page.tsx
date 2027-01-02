import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/llmFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { GrowLab } from "@/components/labs/GrowLab";

export const metadata = {
  title: "Training a small one — Manifold",
  description:
    "A complete little language model in PyTorch, trained letter by letter on forum messages. What it writes after 0, 50, 200, 1,000 and 4,000 steps, what each letter costs, and a script for a larger one on a free graphics card.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/large-language-models";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.grow as unknown as { weights: number; stages: { steps: number; bits: number; text: string }[] };
const torchTrain = `# Runs in a free Colab notebook with a GPU in about ten minutes. text.txt: any text of a few megabytes, for example
# a book from Project Gutenberg that is out of copyright.
import torch, math
from torch import nn
from torch.nn import functional as F

place = "cuda" if torch.cuda.is_available() else "cpu"
text = open("text.txt", encoding="utf8").read()
signs = sorted(set(text)); number = {c: i for i, c in enumerate(signs)}
data = torch.tensor([number[c] for c in text])
cut = int(0.95 * len(data)); train, new = data[:cut], data[cut:]

d, layers, heads, view = 256, 6, 8, 256                     # 4 million weights

class Block(nn.Module):
    def __init__(self):
        super().__init__()
        self.n1, self.n2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.qkv, self.out = nn.Linear(d, 3 * d), nn.Linear(d, d)
        self.think = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d))
    def forward(self, x):
        B, T, _ = x.shape
        q, k, v = [t.view(B, T, heads, d // heads).transpose(1, 2) for t in self.qkv(self.n1(x)).chunk(3, -1)]
        look = F.scaled_dot_product_attention(q, k, v, is_causal=True)       # with the cover
        x = x + self.out(look.transpose(1, 2).reshape(B, T, d))
        return x + self.think(self.n2(x))

class Writer(nn.Module):
    def __init__(self):
        super().__init__()
        self.letter, self.place = nn.Embedding(len(signs), d), nn.Embedding(view, d)
        self.blocks = nn.Sequential(*[Block() for _ in range(layers)])
        self.norm, self.guess = nn.LayerNorm(d), nn.Linear(d, len(signs))
    def forward(self, x):
        h = self.letter(x) + self.place(torch.arange(x.shape[1], device=x.device))
        return self.guess(self.norm(self.blocks(h)))

def batch(source, n=64):
    at = torch.randint(len(source) - view - 1, (n,))
    x = torch.stack([source[i:i + view + 1] for i in at]).to(place)
    return x[:, :-1], x[:, 1:]                               # the same text, moved by one

model = Writer().to(place)
steps = 5000
optimiser = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=0.1)
schedule = torch.optim.lr_scheduler.LambdaLR(optimiser, lambda s: min(1, (s + 1) / 200) * (0.5 + 0.5 * math.cos(math.pi * s / steps)))
for step in range(steps + 1):
    x, y = batch(train)
    loss = F.cross_entropy(model(x).flatten(0, 1), y.flatten())
    optimiser.zero_grad(); loss.backward()
    nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    optimiser.step(); schedule.step()
    if step % 500 == 0:
        with torch.no_grad():
            x, y = batch(new, 256)
            print(step, f"{F.cross_entropy(model(x).flatten(0, 1), y.flatten()).item() / math.log(2):.2f} bits for each letter")

x = torch.tensor([[number["T"]]], device=place)
for _ in range(500):                                         # and now write
    odds = torch.softmax(model(x[:, -view:])[:, -1] / 0.8, -1)
    x = torch.cat([x, torch.multinomial(odds, 1)], 1)
print("".join(signs[i] for i in x[0].tolist()))`;

export default function TrainingASmallOnePage() {
  return (
    <article>
      <LessonHeader
        chips={["Large language models", "Practitioner"]}
        title={<>Training a small one</>}
        intro={<>After 50 steps it knows how long words are. After 1,000 it knows most of them. You can watch it learn to write, on an ordinary computer.</>}
      />

      <div className="lesson">
        <h2>Small enough for your desk</h2>
        <p>
          Training a large model takes thousands of graphics cards for weeks. But the <em>same</em> program, with smaller numbers in it, runs on your computer. Mine writes letter by letter, knows 34 signs and has {big(S.weights)} weights. It learned from forum messages, on a laptop.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>What will such a model learn first?</>}
          options={["Grammar", "Short, frequent words like “the”", "How frequent each letter is, and that there are spaces"]}
          nudge="Locked in. Move the slider in the lab from left to right."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Go through the five stages and read what it writes, aloud if you like. What can it do at each stage that it couldn&rsquo;t do before? And what can&rsquo;t it do even at the end?</>}
          insight={<>At step 0, it types at random: {S.stages[0].bits.toFixed(2)} bits for each letter, a little worse than picking evenly among its 34 signs. After 50 steps, it knows how often letters come and where the spaces go, and it&rsquo;s fond of zeros. By step 200, short words appear: &ldquo;the&rdquo;, &ldquo;a&rdquo;, &ldquo;in&rdquo;. By step 1,000, most words are real, and at 4,000, even some pairs fit, such as &ldquo;help to the computer&rdquo;. What it can&rsquo;t do, even at the end, is say anything. The sentences have no meaning.</>}
        >
          <GrowLab />
        </LabFrame>

        <Facts
          head={["Steps", "Bits for each letter", "As if it guessed among"]}
          nums={[0, 1, 2]}
          rows={S.stages.map((s) => [big(s.steps), s.bits.toFixed(2), (2 ** s.bits).toFixed(1)])}
        />
        <p>
          The first steps bring the most, and then it gets slower and slower. That&rsquo;s the same with every language model, small or large. What comes later costs more, but it&rsquo;s the more interesting part: spelling is cheap, meaning is dear.
        </p>

        <h2>Your turn, with a graphics card</h2>
        <p>
          Here&rsquo;s a complete program for a model with 4 million weights. Copy it into a free <Link href="/learn/deep-learning-in-practice/graphics-card" style={link}>Colab notebook</Link>, upload a text, and press run. You know every line of it from <Link href="/learn/attention-and-transformers/building-one" style={link}>Building a transformer</Link> and from <Link href="/learn/deep-learning-in-practice/the-loop" style={link}>The loop</Link>.
        </p>
        <CodeBlock fromScratch={torchTrain} />
        <p>
          What should you expect? Between 1.5 and 2 bits for each letter, depending on the text, and pages that look like your book from a distance. Try two things. Take a text in another language and see how little that changes. Then train on a single short story: the loss on the training text goes to nearly 0, while the one on new text rises. It has <Link href={`${R}/hidden-orders`} style={link}>learned the story by heart</Link>.
        </p>

        <h2>What&rsquo;s different in a large one?</h2>
        <Facts
          head={["", "Ours", "A large one"]}
          rows={[["weights", big(S.weights), "billions to hundreds of billions"], ["guesses", "34 letters", "100,000 pieces of words and more"], ["text", "15 million letters", "trillions of pieces"], ["sees at once", "128 letters", "hundreds of thousands of pieces"], ["the program", "about 60 lines", "the same 60 lines, and a hundred thousand more so that it runs on many cards at once"]]}
        />

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>The model costs 2 bits for each letter and there are 34 signs. How many bits would pure guessing cost, and what does &ldquo;2 bits&rdquo; mean in words?</>,
            options: ["34 bits; it’s right every second time", "5.09 bits; as if it had to choose among 4 equally likely signs", "5.09 bits; it’s right in 2% of the cases"],
            answer: 1,
            explain: <>The logarithm of 34 to the base 2 is 5.09. And 2&sup2; = 4. On average, it has narrowed 34 possibilities down to 4.</>,
          }]}
        />

        <Backlinks items={[{ label: "Building a transformer", href: "/learn/attention-and-transformers/building-one" }, { label: "How surprised was the model?", href: "/learn/recurrent-networks/how-surprised" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models/fill-or-carry-on", label: "Fill the gap, or carry on?" }} next={{ href: "/learn/large-language-models/bigger-longer-more", label: "Bigger, longer, more" }} />
    </article>
  );
}
