import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PIXEL_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { BigMatrixLab } from "@/components/labs/BigMatrixLab";

export const metadata = {
  title: "One big matrix with shared weights — Manifold",
  description:
    "Convolution written as a matrix: what 'only near pixels' and 'the same weights everywhere' do to it, why moving the picture moves the map, proved in three lines, and why a plain network could learn the same thing but doesn't.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeMatrix = `window = np.array([-1.0, 0.0, 1.0])
n = 6
matrix = np.zeros((n - 2, n))
for place in range(n - 2):
    matrix[place, place:place + 3] = window             # the same window, one place further each time
print(matrix.astype(int))

row = np.array([2, 2, 2, 8, 8, 8.0])
print("as a matrix:", (matrix @ row).astype(int))
print("by sliding: ", [int((row[i:i + 3] * window).sum()) for i in range(n - 2)])

moved = np.roll(row, 1)
moved[0] = row[0]
print("picture moved by one:", (matrix @ moved).astype(int))`;
const outMatrix = `[[-1  0  1  0  0  0]
 [ 0 -1  0  1  0  0]
 [ 0  0 -1  0  1  0]
 [ 0  0  0 -1  0  1]]
as a matrix: [0 6 6 0]
by sliding:  [0, 6, 6, 0]
picture moved by one: [0 0 6 6]`;

export default function SharedWeightsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Theory"]}
        title={<>One big matrix with shared weights</>}
        intro={<>A convolutional layer isn&rsquo;t a new kind of mathematics. It&rsquo;s the plain layer you know, with most of its weights crossed out and the rest forced to be equal.</>}
      />

      <div className="lesson">
        <h2>Write it as a matrix</h2>
        <p>
          Every layer that only multiplies and adds can be written as a <Link href="/learn/perceptron-to-mlp/a-layer-is-a-matrix-multiply" style={link}>matrix</Link>. So what does the matrix of a convolution look like? Take a row of six pixels and the window (a, b, c). Each result is one row of the matrix:
        </p>
        <MathBlock>{String.raw`\begin{pmatrix}a&b&c&0&0&0\\0&a&b&c&0&0\\0&0&a&b&c&0\\0&0&0&a&b&c\end{pmatrix}\begin{pmatrix}x_1\\x_2\\x_3\\x_4\\x_5\\x_6\end{pmatrix}`}</MathBlock>
        <p>Look at what&rsquo;s special about it. There are 24 entries. Twelve of them are 0, always. And the other twelve are only three different numbers, again and again, along the slanted lines.</p>
        <p>These are the two promises from the first page, in the language of matrices:</p>
        <ul>
          <li><strong>What belongs together lies close together.</strong> So everything far from the diagonal is 0.</li>
          <li><strong>What&rsquo;s worth finding here is worth finding there.</strong> So all rows hold the same weights.</li>
        </ul>

        <PredictPrompt
          accent={AQUA}
          prompt={<>A plain layer from a picture of 224 by 224 to a map of the same size: how many weights does it need, for one map in and one out?</>}
          options={["About 50,000", "About 2.5 million", "About 2.5 billion"]}
          nudge="Locked in. The lab has the number for all three kinds."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Start with the plain layer and make the two promises one after the other. Which one saves more? Then change the size of the window and watch the coloured lines.</>}
          insight={<>For a real picture, the first promise takes it from 2.5 billion weights to 0.45 million, the second one from there to 9. The first says how far to look, the second that nobody has to learn the same thing twice. Together they leave next to nothing to learn, and that&rsquo;s why such networks get by with few pictures.</>}
        >
          <BigMatrixLab />
        </LabFrame>

        <CodeBlock setup={PIXEL_SETUP} fromScratch={codeMatrix} />
        <CodeOutput>{outMatrix}</CodeOutput>

        <h2>The picture moves, the map moves</h2>
        <p>
          The last line shows what sharing the weights is good for. The edge has moved by one pixel, and so has the answer. The values are the same. That&rsquo;s called <strong>equivariance</strong>: do something to the input, and the same thing happens to the output.
        </p>
        <Proof title="Why the map moves along">
          <p>Let S be &ldquo;move everything one place to the right&rdquo;: <M>{String.raw`(Sx)_t = x_{t-1}`}</M>. And let the layer be <M>{String.raw`(Wx)_t = \sum_j w_j\,x_{t+j}`}</M>. Move first, then slide:</p>
          <MathBlock>{String.raw`(W S x)_t = \sum_j w_j\,(Sx)_{t+j} = \sum_j w_j\,x_{t+j-1} = (Wx)_{t-1} = (S W x)_t`}</MathBlock>
          <p>
            So <M>{"WS = SW"}</M>: moving and sliding may be done in either order. The step in the middle needs <M>{"w_j"}</M> to be the same for every t. With weights of its own at each place, it breaks down.
          </p>
          <p style={{ marginBottom: 0 }}>
            The other direction is true as well: every linear layer that commutes with all moves <em>is</em> a convolution. So if you want a layer that treats all places alike, you have no choice. (At the rim, all this holds only roughly. And with a stride of 2, it holds only for moves by an even number of pixels.)
          </p>
        </Proof>

        <h2>Moving along isn&rsquo;t the same as not caring</h2>
        <p>
          &ldquo;A convolutional network doesn&rsquo;t care where things are&rdquo; is a sentence you&rsquo;ll hear often. What you&rsquo;ve just proved is something else: its <em>maps</em> care very much. They move along. Not caring comes only at the end, through <Link href={`${R}/pooling`} style={link}>pooling</Link>, and only as far as that goes. The <Link href={`${R}/where-things-are`} style={link}>next chapter</Link> tests it.
        </p>

        <h2>Couldn&rsquo;t a plain network find this by itself?</h2>
        <p>
          It could. The matrix above is one of the matrices it can learn. But it&rsquo;s a single point in a space of 24 dimensions, or of 2.5 billion. The training pictures would have to push it there, and for that they&rsquo;d need to show every pattern at every place. Building the promise in costs nothing. Finding it out costs a mountain of pictures.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>You know that in your pictures the sky is always on top and the street below. Which promise is questionable?</>,
            options: ["That near things belong together", "That the same windows are useful everywhere", "Both are fine"],
            answer: 1,
            explain: <>Edges are useful everywhere, so the first layers are fine. But &ldquo;blue area&rdquo; means sky at the top and a car below. Some networks therefore get the place as an extra input map.</>,
          }]}
        />

        <Backlinks items={[{ label: "Matrices as machines", href: "/learn/math-foundations/matrices" }, { label: "Weights shared over time", href: "/learn/recurrent-networks/the-same-weights" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/the-view", label: "How much can one unit see?" }} next={{ href: "/learn/convolutional-networks/backward", label: "The backward pass" }} />
    </article>
  );
}
