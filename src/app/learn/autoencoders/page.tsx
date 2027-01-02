import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_MAKER_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { CodeMapLab } from "@/components/labs/CodeMapLab";

export const metadata = {
  title: "Squeeze it, then rebuild it — Manifold",
  description:
    "Autoencoders: one half of a network squeezes a picture into a few numbers, the other half draws it again, and both learn from nothing but the picture itself. With a map of digits you can walk through, live in the browser.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeSqueeze = `rng = np.random.default_rng(0)
def layer(a, b):
    return Tensor(rng.normal(size=(a, b)) * np.sqrt(2 / a)), Tensor(np.zeros(b))

(W1, b1), (W2, b2) = layer(64, 32), layer(32, 2)         # the squeezer: 64 pixels -> 2 numbers
(W3, b3), (W4, b4) = layer(2, 32), layer(32, 64)         # the drawer:    2 numbers -> 64 pixels

def squeeze(x): return tanh(x @ W1 + b1) @ W2 + b2
def draw(z):    return tanh(z @ W3 + b3) @ W4 + b4

pixels, new = train_x.reshape(-1, 64), test_x.reshape(-1, 64)
optimiser = Adam([W1, b1, W2, b2, W3, b3, W4, b4], step_size=0.005)
for step in range(1500):
    x = pixels[rng.integers(0, 1200, 64)]
    wrong = draw(squeeze(Tensor(x))) + (-x)
    mistake = (wrong * wrong).sum() * (1 / x.size)       # no label anywhere: the picture itself is the goal
    mistake.backward()
    optimiser.step()

again = draw(squeeze(Tensor(new))).value
print(f"mistake for each pixel: {((again - new) ** 2).mean():.4f}")
print(f"if you always drew the mean digit: {((pixels.mean(0) - new) ** 2).mean():.4f}")
for code in squeeze(Tensor(new[:3])).value:
    print(f"a digit as two numbers: {code[0]:.1f}, {code[1]:.1f}")`;
const outSqueeze = `mistake for each pixel: 0.0450
if you always drew the mean digit: 0.0738
a digit as two numbers: 0.7, 1.7
a digit as two numbers: -0.3, 1.0
a digit as two numbers: -0.3, 0.8`;

export default function AutoencodersPage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Beginner"]}
        title={<>Squeeze it, then rebuild it</>}
        intro={<>Describe a digit on the phone with only two numbers, so that the other person can draw it. Impossible? A small network has taught itself how.</>}
      />

      <div className="lesson">
        <h2>An hourglass</h2>
        <p>
          Take a network that&rsquo;s wide at both ends and very narrow in the middle. A picture goes in at the front, and the <strong>same picture</strong> is supposed to come out at the back. That sounds pointless. But everything has to pass through the narrow part. With 64 pixels at the front and only 2 numbers in the middle, the network can&rsquo;t simply hand the picture on. It has to find out what matters.
        </p>
        <p>
          The first half is called the <strong>encoder</strong>, the second one the <strong>decoder</strong>, and the numbers in the middle are the <strong>code</strong>. Together, they&rsquo;re an <strong>autoencoder</strong>. The loss is the difference between what went in and what came out:
        </p>
        <MathBlock>{String.raw`L = \big\|\,x - \text{decoder}\big(\text{encoder}(x)\big)\,\big\|^2`}</MathBlock>
        <p>Look closely: there&rsquo;s no label in it. The picture is its own teacher. So you can learn from every picture in the world, also from those that nobody has ever described.</p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>The network never learned what a 3 is. It only had to rebuild pictures from two numbers. If you lay these two numbers out as a map, where will the 3s be?</>}
          options={["Scattered everywhere, it doesn’t know digits", "Mostly together in one region", "On a line in the middle"]}
          nudge="Locked in. The map is in the lab."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Drag the ring slowly across the map and watch the picture. First stay in the middle of one digit&rsquo;s region. Then walk over a border into the next one. What does the drawer do on the border? And what does it draw where no digit lies?</>}
          insight={<>Digits of the same kind lie together, although nobody told the network which is which. Similar pictures get similar codes, because that makes drawing easiest. On many borders, one digit turns smoothly into the next. But between the regions there are empty places, and what&rsquo;s drawn there is often no digit at all.</>}
        >
          <CodeMapLab />
        </LabFrame>

        <h2>Train one yourself</h2>
        <CodeBlock setup={ENGINE_MAKER_SETUP} fromScratch={codeSqueeze} />
        <CodeOutput>{outSqueeze}</CodeOutput>
        <p>
          Two numbers instead of 64, and the mistake is clearly smaller than if you always drew the same mean digit. The lab&rsquo;s network is a bit larger and was trained for longer, but it&rsquo;s the same idea.
        </p>

        <h2>What&rsquo;s it good for?</h2>
        <Facts
          head={["You use", "For"]}
          rows={[
            ["only the encoder", "a short description of a picture: for searching, sorting, drawing maps, or as input for another model"],
            ["only the decoder", <>making new pictures. That takes a trick, and it&rsquo;s the <Link key="a" href={`${R}/holes-in-the-map`} style={link}>second half of this track</Link></>],
            ["both, and the mistake", <><Link key="b" href={`${R}/the-odd-one-out`} style={link}>finding what doesn&rsquo;t belong</Link></>],
            ["both, with dirty pictures at the front", <><Link key="c" href={`${R}/repairing-noise`} style={link}>repairing</Link></>],
          ]}
        />
        <p>It&rsquo;s <em>not</em> a replacement for ZIP or JPEG. An autoencoder only knows the kind of picture it was trained on. Give this one a photo of your cat, and it will draw a digit.</p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>You make the middle as wide as the picture, 64 numbers. What does the network learn?</>,
            options: ["A particularly good description", "Probably just to pass everything on, which is worth nothing", "It can’t be trained any more"],
            answer: 1,
            explain: <>Without a narrow part, there&rsquo;s no need to choose. The mistake goes to 0, and the code says nothing that the picture didn&rsquo;t say already. Either it has to be narrow, or something else must <Link href={`${R}/few-units`} style={link}>force it to be economical</Link>.</>,
          }]}
        />

        <Backlinks items={[{ label: "PCA", href: "/learn/pca" }, { label: "One vector for a whole sentence", href: "/learn/recurrent-networks/one-vector" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/large-language-models", label: "Large language models" }} next={{ href: "/learn/autoencoders/without-a-bend", label: "Without a bend, it's PCA" }} />
    </article>
  );
}
