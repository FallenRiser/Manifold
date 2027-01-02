import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_PIXEL_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/convFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { MoveDigitLab } from "@/components/labs/MoveDigitLab";

export const metadata = {
  title: "What a plain network gets wrong — Manifold",
  description:
    "A plain network gives every pixel weights of its own, so a digit that moves is a completely new picture. Measured on digits in the middle and digits anywhere, with two trained networks that answer live while you push a digit around.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const P = facts.place as unknown as Record<string, Record<string, { mean: number; starts: number[] }>> & Record<string, number>;
const S = facts.shift as unknown as Record<string, number[]>;
const codePlain = `rng = np.random.default_rng(0)

def train(anywhere, steps=400, side=16, hidden=32):
    A, a = Tensor(rng.normal(size=(side * side, hidden)) * 0.06), Tensor(np.zeros(hidden))
    B, b = Tensor(rng.normal(size=(hidden, 10)) * 0.15), Tensor(np.zeros(10))
    network = lambda x: tanh(Tensor(x.reshape(len(x), -1)) @ A + a) @ B + b
    optimiser = Adam([A, a, B, b], step_size=0.005)
    for step in range(steps):
        some = rng.integers(0, 1200, size=32)
        loss(network(on_canvas(train_x[some], rng, anywhere)), train_y[some]).backward()
        optimiser.step()
    return network

middle, anywhere = on_canvas(test_x, rng, False), on_canvas(test_x, rng, True)
for name, net in [("in the middle", train(False)), ("anywhere", train(True))]:
    a, b = [(net(x).value.argmax(axis=1) == test_y).mean() for x in (middle, anywhere)]
    print(f"trained with digits {name:13}: middle {a:.0%}, anywhere {b:.0%}")`;
const outPlain = `trained with digits in the middle: middle 98%, anywhere 12%
trained with digits anywhere     : middle 4%, anywhere 23%`;

export default function PlainNetworksPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Core idea"]}
        title={<>What a plain network gets wrong</>}
        intro={<>It reads 97 of 100 digits. Then you move them all by three pixels, and it reads 10. The digits are the same. What did it learn?</>}
      />

      <div className="lesson">
        <h2>One weight for each pixel</h2>
        <p>
          Take the <Link href="/learn/perceptron-to-mlp" style={link}>plain network</Link> you know. Every pixel of the picture is an input, and each unit of the first layer has a weight for every one of them. For our canvas of 20 by 20 that&rsquo;s 400 weights for a single unit. For a photo from your phone, 36 million.
        </p>
        <p>
          That&rsquo;s a lot, but it isn&rsquo;t the worst part. Think about what such a unit learns. &ldquo;If pixel 187 and pixel 207 are bright, it could be a 1.&rdquo; Now the 1 stands two pixels further to the right. Pixels 189 and 209 are bright, and for them it has learned nothing.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>A plain network was trained on digits in the middle of the canvas and reads them well. You move a digit 3 pixels to one side. How often does it still get it right?</>}
          options={["Nearly as often, it knows what digits look like", "About half as often", "Not better than guessing"]}
          nudge="Locked in. Try it with a digit of your choice."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Choose a digit and push it to the side, pixel by pixel. When does the plain network lose it? Then switch to the networks that were trained with digits anywhere. Which of the two makes better use of that?</>}
          insight={<>Of the 20 digits in the lab, the plain network reads 19 in the middle, 11 after one pixel and 3 after two. It knows its digits only at one place. Trained with digits anywhere, it gets about 12 of 20, now at every place. The convolutional network, with a tenth of the weights, gets 18 or 19.</>}
        >
          <MoveDigitLab />
        </LabFrame>

        <h2>Measured</h2>
        <p>Trained on 1,200 digits, tested on 597 others, five starts each. A guess gets 10%:</p>
        <Facts
          head={["Network", "Weights", "Trained with digits", "tested in the middle", "tested anywhere"]}
          nums={[1, 3, 4]}
          rows={(["plain", "convolutional"] as const).flatMap((n) => (["middle", "any"] as const).map((w) => [n, big(P[`${n} size`] as unknown as number), w === "middle" ? "in the middle" : "anywhere", share(P[`${n} ${w}`].middle.mean), share(P[`${n} ${w}`].any.mean)]))}
        />
        <p>Trained in the middle, the plain network is at 12% anywhere else, so practically guessing. If you show it digits everywhere, it does learn something, but it has to learn each digit at each place anew, and with 1,200 examples it only gets to 63%. The convolutional network reaches 94%, with a tenth of the weights.</p>
        <p>And yet, look at the third row. Trained only in the middle, the convolutional network gets 73% anywhere. That&rsquo;s much better than 12%, and it&rsquo;s not the 95% that you might have hoped for. Why not? That&rsquo;s a <Link href={`${R}/where-things-are`} style={link}>story of its own</Link>.</p>

        <h2>Why more data doesn&rsquo;t really help</h2>
        <p>
          You could show the plain network every digit at every place. On our canvas there are 13 by 13 places, 169 for each digit. It would then have to learn 169 times what a 3 looks like, each time with other weights. It works a little. In the short run below, with a canvas of only 16 by 16, it reads 23% of them, and it does badly even in the middle, because the middle is now just one place among 81. It&rsquo;s like teaching a child the word &ldquo;dog&rdquo; separately for every corner of the garden.
        </p>
        <CodeBlock setup={ENGINE_PIXEL_SETUP} fromScratch={codePlain} />
        <CodeOutput>{outPlain}</CodeOutput>
        <p>What we want is a network that learns once what a stroke looks like, and then recognises it wherever it stands. That&rsquo;s the <Link href={`${R}/the-window`} style={link}>next page</Link>.</p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>You shuffle the pixels of all pictures in the same way, training and test alike. What happens to a plain network?</>,
            options: ["It can’t learn anything any more", "Nothing at all", "It gets better"],
            answer: 1,
            explain: <>It never knew which pixels are neighbours. For a plain network, a picture and its shuffled version are equally good. That shows how much it isn&rsquo;t using.</>,
          }]}
        />

        <Backlinks items={[{ label: "A layer is a matrix multiply", href: "/learn/perceptron-to-mlp/a-layer-is-a-matrix-multiply" }, { label: "The curse of dimensionality", href: "/learn/k-nearest-neighbors/the-curse-of-dimensionality" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks", label: "A picture is a grid of numbers" }} next={{ href: "/learn/convolutional-networks/the-window", label: "A small window that slides" }} />
    </article>
  );
}
