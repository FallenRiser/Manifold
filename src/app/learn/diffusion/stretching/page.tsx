import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/diffFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { StretchCloudLab } from "@/components/labs/StretchCloudLab";

export const metadata = {
  title: "Stretching a bell curve (normalising flows) — Manifold",
  description:
    "Normalising flows: invertible layers that turn a bell curve into any shape and give an exact density. The change-of-variables formula by hand, coupling layers whose stretching is trivial to compute, and what they are still used for.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.stretch as unknown as Record<string, number>;
const F4 = facts.four as unknown as Record<string, Record<string, number>>;
const codeCouple = `import numpy as np

rng = np.random.default_rng(0)
# One layer: the first number passes through unchanged and decides how the second one is stretched and shifted
stretch = lambda a: 0.8 * np.tanh(a)                        # the logarithm of the factor. Any function will do!
shift = lambda a: a ** 2 - 1

def forward(z):
    a, b = z[:, 0], z[:, 1]
    return np.stack([a, b * np.exp(stretch(a)) + shift(a)], axis=1), stretch(a)
def back(x):
    a, b = x[:, 0], x[:, 1]
    return np.stack([a, (b - shift(a)) * np.exp(-stretch(a))], axis=1)

z = rng.normal(size=(2_000_000, 2))
x, log_factor = forward(z)
print("there and back, largest error:", np.abs(back(x) - z).max())

place = np.array([[1.0, 0.5]])                              # how dense is it here?
z0 = back(place)
bell = np.exp(-(z0 ** 2).sum() / 2) / (2 * np.pi)
exact = bell * np.exp(-stretch(place[:, 0]))[0]
counted = (np.abs(x - place) < 0.05).all(axis=1).mean() / 0.1 ** 2
print(f"density at (1, 0.5): by the formula {exact:.4f}, by counting points {counted:.4f}")`;
const outCouple = `there and back, largest error: 3.552713678800501e-15
density at (1, 0.5): by the formula 0.0506, by counting points 0.0513`;

export default function StretchingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>Stretching a bell curve (normalising flows)</>}
        intro={<>Take a round cloud of points made of rubber. Pull here, squeeze there, but never tear it. How far can you get, if you want to know the exact density at every place all along?</>}
      />

      <div className="lesson">
        <h2>Rubber doesn&rsquo;t lose any mass</h2>
        <p>
          You stretch a piece of rubber to twice its length. Every place becomes half as thick. That&rsquo;s all there is to know. Take a number z from a bell curve and turn it into x = f(z), with a function that can be undone. Then
        </p>
        <MathBlock>{String.raw`p_x(x) = p_z\big(f^{-1}(x)\big)\cdot\left|\frac{dz}{dx}\right|`}</MathBlock>
        <p>Example: z is standard normal, x = 3z + 1. How dense is it at x = 4? Back: z = (4 &minus; 1)/3 = 1. The bell curve has the height 0.242 there. It was stretched by a factor of 3, so the density is 0.242/3 = 0.081. For several numbers, the factor becomes the <Link href="/learn/math-foundations/determinants" style={link}>determinant</Link> of the matrix of all derivatives:</p>
        <MathBlock>{String.raw`\log p_x(x) = \log p_z(z) - \log\left|\det\frac{\partial f}{\partial z}\right|`}</MathBlock>
        <p>So if every layer can be undone and you know how much it stretches, then you have both: <strong>drawing</strong> (forwards) and an <strong>exact density</strong> (backwards). Neither a VAE nor a GAN can do that.</p>

        <h2>The trick with the two halves</h2>
        <p>
          The determinant of a large matrix is expensive, and an ordinary network can&rsquo;t be undone. So build the layer like this: split the numbers into two halves, a and b. <strong>a passes through unchanged.</strong> A network looks at a and says how b is to be stretched and shifted:
        </p>
        <MathBlock>{String.raw`a' = a \qquad b' = b \cdot e^{s(a)} + m(a)`}</MathBlock>
        <p>
          To undo it, you have a, so you can work out s(a) and m(a) again, and take both away. The network inside may be as complicated as it likes; it never has to be undone. And the determinant? Its matrix has zeros above the diagonal, so only the diagonal counts: <M>{String.raw`\log|\det| = \sum s(a)`}</M>. A sum! In the next layer, a and b swap roles.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>The rubber cloud is to become two separate crescents. The rubber may be stretched as much as you like, but not torn. Does it work?</>}
          options={["Yes, exactly", "Nearly: a thin thread remains between the two", "No, only one crescent is possible"]}
          nudge="Locked in. Move the slider in the lab all the way to the right and look between the crescents."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Move the slider slowly through the six layers. In each layer, the points move only up and down or only left and right. Can you see that? Watch two neighbouring colours: do they ever get separated?</>}
          insight={<>At the end there are two crescents. Of the 260 points, only five lie clearly beside them, some of these on the way from one to the other. That&rsquo;s the thread. If you may only stretch and shift, you can make a cloud as thin as you like in one place, but you can&rsquo;t tear it in two.</>}
        >
          <StretchCloudLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeCouple} />
        <CodeOutput>{outCouple}</CodeOutput>
        <p>There and back without an error (apart from rounding), and the density by formula agrees with the counting. Training is simply <Link href="/learn/math-foundations/distributions" style={link}>maximum likelihood</Link>: make the data as probable as possible. No bound, no detective.</p>

        <h2>So why doesn&rsquo;t everybody use it?</h2>
        <Facts
          head={["", "Stretched bell curve", "Diffusion"]}
          rows={[
            ["exact density", "yes, in one pass", "only via many steps"],
            ["drawing", "one pass", "many passes"],
            ["code", "as large as the picture, no squeezing", "as large as the picture"],
            ["freedom in the layers", "only what can be undone", "any network"],
            ["little digits: distance to real ones", F4["stretched bell curve"].far.toFixed(1), F4["diffusion, 50 steps"].far.toFixed(1)],
          ]}
        />
        <p>
          On pictures, they lose. On the little digits, only {share(F4["stretched bell curve"].clear)} of its new digits are clearly recognised, against {share(F4["diffusion, 50 steps"].clear)} for diffusion. Everything has to be undoable, and that costs the layers most of their freedom. So they&rsquo;re used where the <strong>density itself</strong> matters: in physics (how probable is this state?), for finding oddities, in statistics as a flexible stand-in for a complicated distribution, and for sound.
        </p>

        <h2>From layers to a flow</h2>
        <p>
          And here the circle closes. Instead of six large layers, take infinitely many tiny ones. Each one moves the points only a little, and any little movement can be undone. Then you don&rsquo;t need the trick with the halves any more, and you have a speed at every place and every time. That&rsquo;s precisely what <Link href={`${R}/straight-paths`} style={link}>flow matching</Link> trains, only much more cheaply. Hence the name.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>z is uniform between 0 and 1 (density 1). You take x = z&sup2;. How dense is it at x = 0.25?</>,
            options: ["0.5", "1", "2"],
            answer: 1,
            explain: <>Back: z = &radic;0.25 = 0.5. The stretching there is dx/dz = 2z = 1. So the density is 1/1 = 1. Closer to 0 it&rsquo;s denser, because there it&rsquo;s squeezed, and at 1 it&rsquo;s only 0.5.</>,
          }]}
        />

        <Backlinks items={[{ label: "Determinants", href: "/learn/math-foundations/determinants" }, { label: "Densities", href: "/learn/math-foundations/densities" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/straight-paths", label: "Straight paths (flow matching)" }} next={{ href: "/learn/diffusion/pixel-by-pixel", label: "One pixel after another" }} />
    </article>
  );
}
