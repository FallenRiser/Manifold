import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PIXEL_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Windows of one pixel — Manifold",
  description:
    "1 by 1 convolutions: mixing maps without looking at neighbours, squeezing 256 maps to 64 before the expensive part, and seeing in parallel with windows of several sizes, as the Inception networks did.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeOne = `rng = np.random.default_rng(0)
maps = rng.random(size=(4, 5, 5))                   # 4 maps of 5 by 5
mixing = rng.normal(size=(2, 4))                    # 2 windows of one pixel, each through all 4 maps

by_hand = np.zeros((2, 5, 5))
for y in range(5):
    for x in range(5):
        by_hand[:, y, x] = mixing @ maps[:, y, x]   # the same small plain layer at every pixel
print("4 maps in, out:", by_hand.shape, " weights:", mixing.size)

def weights(*path):                                  # (window, maps in, maps out), without biases
    return sum(k * k * a * b for k, a, b in path)
print("direct, 256 to 256 with 3 by 3:   ", f"{weights((3, 256, 256)):,}")
print("through a narrow passage of 64:   ", f"{weights((1, 256, 64), (3, 64, 64), (1, 64, 256)):,}")`;
const outOne = `4 maps in, out: (2, 5, 5)  weights: 8
direct, 256 to 256 with 3 by 3:    589,824
through a narrow passage of 64:    69,632`;

export default function OnePixelPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Core idea"]}
        title={<>Windows of one pixel</>}
        intro={<>A window that sees a single pixel and no neighbour at all. It sounds like a joke. It&rsquo;s one of the most useful layers there is.</>}
      />

      <div className="lesson">
        <h2>No neighbours, all maps</h2>
        <p>
          A window goes through <em>all</em> maps at once. So even a window of 1 by 1 pixels isn&rsquo;t a single number. With 256 maps coming in, it has 256 weights, one for each. At every pixel, it makes one new number out of the 256 that lie on top of each other there.
        </p>
        <p>
          In other words: it&rsquo;s a small plain layer that&rsquo;s applied at each pixel separately, always with the same weights. It asks nothing about the surroundings. It asks how the maps should be <strong>mixed</strong>.
        </p>
        <MathBlock>{String.raw`\text{new map}[y, x] = \sum_{c} w_c\cdot \text{map}_c[y, x]`}</MathBlock>
        <p>You&rsquo;ve used one already: the <Link href={R} style={link}>three weights for red, green and blue</Link> on the first page.</p>

        <h2>What it&rsquo;s good for: a narrow passage</h2>
        <p>
          The price of a 3 by 3 layer is 9 times maps in times maps out. With 256 in and 256 out, that&rsquo;s 590,000 weights. So make the maps few before you do the expensive part, and many again afterwards:
        </p>
        <Facts
          head={["Step", "Maps", "Weights"]}
          nums={[2]}
          rows={[["window 1: squeeze", "256 → 64", "16,384"], ["window 3: look at the neighbours", "64 → 64", "36,864"], ["window 1: widen again", "64 → 256", "16,384"], [<strong key="s">together</strong>, "256 → 256", <strong key="t">69,632</strong>]]}
        />

        <PredictPrompt
          accent={AQUA}
          prompt={<>That&rsquo;s 8.5 times fewer weights than the direct way. What&rsquo;s the catch?</>}
          options={["There’s none", "Whatever doesn’t fit through 64 maps is lost", "It can only be used on small pictures"]}
          nudge="Locked in. Read on."
        />

        <p>
          The catch is the narrow passage itself. Whatever 64 maps can&rsquo;t carry is gone. Two things make up for it. The maps of a trained network repeat each other a lot, so squeezing loses less than you&rsquo;d think. And in <Link href={`${R}/residual`} style={link}>residual networks</Link>, there&rsquo;s a way round: the 256 maps go past the block untouched, and the narrow part only works out what should be added.
        </p>

        <CodeBlock setup={PIXEL_SETUP} fromScratch={codeOne} />
        <CodeOutput>{outOne}</CodeOutput>

        <h2>Several sizes at once</h2>
        <p>
          How large should a window be? In the same photo, there&rsquo;s a small bird and a large tree. The <strong>Inception</strong> networks of 2014 didn&rsquo;t want to choose. In each block, windows of 1, 3 and 5 work side by side, and their maps are laid on top of each other. That would be far too expensive, were it not for the narrow passages of one pixel in front of the larger windows. With 7 million weights, it beat VGG with its 138 million.
        </p>

        <h2>Everywhere today</h2>
        <ul>
          <li>as the narrow passage in deep residual networks,</li>
          <li>as the mixing half of the <Link href={`${R}/light`} style={link}>light networks</Link> for phones,</li>
          <li>as the last layer when every pixel gets a label,</li>
          <li>and in transformers: the <Link href="/learn/attention-and-transformers/the-other-half" style={link}>second half of a block</Link>, which works on each word alone, is exactly this, with words in place of pixels.</li>
        </ul>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>Two layers of 1 by 1 windows stand on top of each other, without a bend in between. What do you get?</>,
            options: ["A view of 2 by 2", "Nothing that a single such layer couldn’t do", "More maps"],
            answer: 1,
            explain: <>Two weighted sums in a row are one weighted sum. The view stays at one pixel, however many you stack. With a ReLU in between, they become a small network at each pixel, and that&rsquo;s worth something.</>,
          }]}
        />

        <Backlinks items={[{ label: "Many filters at once", href: `${R}/many-filters` }, { label: "Squeezing with PCA", href: "/learn/pca" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/lenet-to-vgg", label: "From LeNet to VGG" }} next={{ href: "/learn/convolutional-networks/residual", label: "Residual networks, in place" }} />
    </article>
  );
}
