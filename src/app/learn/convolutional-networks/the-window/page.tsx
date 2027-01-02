import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PIXEL_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { SlideWindowLab } from "@/components/labs/SlideWindowLab";
import { PaintFilterLab } from "@/components/labs/PaintFilterLab";

export const metadata = {
  title: "A small window that slides — Manifold",
  description:
    "Convolution without fear: nine weights that slide over a picture and make a map of where they found what they look for. With every number of one example, and a photograph on which you can try out windows of your own.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeSlide = `def slide(picture, window):
    k = len(window)
    rows, columns = picture.shape
    result = np.zeros((rows - k + 1, columns - k + 1))
    for y in range(rows - k + 1):
        for x in range(columns - k + 1):
            patch = picture[y:y + k, x:x + k]           # the piece under the window
            result[y, x] = (patch * window).sum()       # nine products, added up
    return result

upright = np.array([[-1, 0, 1],
                    [-1, 0, 1],
                    [-1, 0, 1]])
lying = upright.T                                       # the same window on its side

seven = test_x[test_y.tolist().index(7)]
for name, window in [("upright edges", upright), ("lying edges", lying)]:
    result = slide(seven, window)
    print(name, "- shape", result.shape)
    for row in result:
        print("  ".join(f"{value:5.1f}" for value in row))`;
const outSlide = `upright edges - shape (6, 6)
  1.5    1.2    0.8    1.5   -1.7   -2.9
  1.6    1.4    0.6    1.2   -1.2   -2.9
  1.2    1.9    1.2    0.2   -1.7   -2.1
  1.1    2.8    1.2   -1.6   -1.5   -1.2
  0.9    2.9    0.7   -2.6   -1.5   -0.2
  0.8    2.9   -0.1   -2.9   -0.7    0.0
lying edges - shape (6, 6)
 -0.1   -0.8   -1.1   -1.2   -0.8   -0.4
 -0.7   -0.4    0.1    0.6    0.9    0.5
  0.3    1.3    1.6    0.6   -0.3   -0.6
 -0.4   -0.4   -1.0   -1.6   -2.3   -1.8
 -0.3   -0.3   -0.9   -0.9   -0.9   -0.3
  0.4    0.6    0.1   -0.3   -0.4    0.0`;

export default function TheWindowPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Core idea"]}
        title={<>A small window that slides</>}
        intro={<>Take nine weights. Lay them on the top left corner of a picture, multiply, add up, write down the result. Move on by one pixel. That&rsquo;s the whole invention.</>}
      />

      <div className="lesson">
        <h2>Look at a little, everywhere</h2>
        <p>
          On the <Link href={`${R}/plain-networks`} style={link}>last page</Link>, each unit looked at the whole picture and learned about places. Now do the opposite. A unit gets only a small <strong>window</strong>, say 3 by 3 pixels, and so it has only nine weights. And it doesn&rsquo;t stay where it is. It slides over the whole picture and does the same sum at every place.
        </p>
        <MathBlock>{String.raw`\text{map}[y, x] = \sum_{i=1}^{3}\sum_{j=1}^{3} w_{ij}\cdot \text{picture}[y + i,\ x + j]`}</MathBlock>
        <p>
          What comes out is a new picture, a <strong>map</strong>. It&rsquo;s bright where the window found what its weights are looking for. The window is also called a <em>filter</em> or a <em>kernel</em>, and the whole thing a <strong>convolution</strong>.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>A window has &minus;1 in its left column, 0 in the middle and 1 on the right. What does it say on a patch that&rsquo;s bright everywhere?</>}
          options={["A large number", "0", "A negative number"]}
          nudge="Locked in. Slide it over the bright corner."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Move the window over the picture and follow the sum below it. Where does the first window answer, where is it silent, and why? Then compare it with the second one, and with the blur.</>}
          insight={<>The first window works out &ldquo;right column minus left column&rdquo;. In even areas, bright or dark, that&rsquo;s 0. Across the left side of the bright area it&rsquo;s 15. It doesn&rsquo;t notice the upper side at all, where only the second window answers. Each window is a question, and the map holds the answers for every place.</>}
        >
          <SlideWindowLab />
        </LabFrame>

        <h2>Paint your own</h2>
        <p>Here&rsquo;s a real photograph and nine weights that you can change. Everything that photo programs do with &ldquo;sharpen&rdquo; and &ldquo;blur&rdquo; is this one sum:</p>

        <LabFrame
          accent={AQUA}
          tryThis={<>Go through the ready-made windows, first with the cat and then with the cup. What do the ones that add up to 0 have in common? Then build a window that finds only slanted edges.</>}
          insight={<>If the weights add up to 0, even areas vanish and only changes are left. If they add up to 1, you still see the picture, blurred or sharpened. For slanted edges, put 1s in one corner and &minus;1s in the opposite one. Try the cat&rsquo;s whiskers.</>}
        >
          <PaintFilterLab />
        </LabFrame>

        <CodeBlock setup={PIXEL_SETUP} fromScratch={codeSlide} />
        <CodeOutput>{outSlide}</CodeOutput>
        <p>
          The first window finds the upright and slanted parts of the 7, the second one its bar. The largest numbers stand where the strokes begin and end.
        </p>

        <h2>Who chooses the weights?</h2>
        <p>
          For fifty years, people did, by hand and with much cunning. The new idea of the 1980s was to leave it to training. The nine numbers are weights like any others. If a slanted edge helps to tell a 7 from a 1, the slope will turn some window into a detector for slanted edges. You only say how many windows there should be and how large.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>A window with nine weights goes over a photograph of 4,000 by 3,000 pixels. How many weights does this layer have?</>,
            options: ["Nine (and perhaps a bias)", "12 million", "108 million"],
            answer: 0,
            explain: <>The size of the picture decides how <em>often</em> the window is used, not how many weights it has. That&rsquo;s the second promise at work: the same question at every place.</>,
          }]}
        />

        <Callout color={AQUA} title="A word for mathematicians">
          <p style={{ marginBottom: 0 }}>
            In mathematics, a convolution turns the window by 180&deg; before it slides. Networks don&rsquo;t bother, because the weights are learned anyway, turned or not. Strictly speaking, what networks do is called <em>cross-correlation</em>. Everybody says convolution.
          </p>
        </Callout>

        <Backlinks items={[{ label: "The dot product", href: "/learn/math-foundations/dot-product" }, { label: "What a plain network gets wrong", href: `${R}/plain-networks` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/plain-networks", label: "What a plain network gets wrong" }} next={{ href: "/learn/convolutional-networks/edges-by-hand", label: "Finding edges by hand" }} />
    </article>
  );
}
