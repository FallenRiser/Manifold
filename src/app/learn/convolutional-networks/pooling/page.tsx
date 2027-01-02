import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PIXEL_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/convFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { PoolShiftLab } from "@/components/labs/PoolShiftLab";

export const metadata = {
  title: "Pooling — Manifold",
  description:
    "Make maps smaller by keeping the largest or the mean of each square: what's forgotten, how much a small move still changes, why one number for each map at the end makes a network blind to places, and whether you need pooling at all.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.shift as unknown as Record<string, number[]> & Record<string, number>;
const codePool = `def pool(a_map, keep=np.max):
    rows, columns = a_map.shape
    squares = a_map.reshape(rows // 2, 2, columns // 2, 2)      # cut into squares of 2 by 2
    return keep(squares, axis=(1, 3))

a_map = np.array([[9, 0, 0, 0],
                  [0, 0, 0, 5],
                  [0, 7, 0, 0],
                  [0, 0, 0, 0]])
print("largest:"); print(pool(a_map))
print("mean:");    print(pool(a_map, np.mean))

moved = np.roll(a_map, 1, axis=1)                                # everything one pixel to the right
print("largest, after moving the picture by one pixel:"); print(pool(moved))`;
const outPool = `largest:
[[9 5]
 [7 0]]
mean:
[[2.25 1.25]
 [1.75 0.  ]]
largest, after moving the picture by one pixel:
[[9 0]
 [0 7]]`;

export default function PoolingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Core idea"]}
        title={<>Pooling</>}
        intro={<>Was there a slanted stroke around here? The exact pixel doesn&rsquo;t matter. So keep the strongest answer out of four and forget where it stood.</>}
      />

      <div className="lesson">
        <h2>Roughly here is good enough</h2>
        <p>
          A map says exactly where its window found something. Often that&rsquo;s more than you want to know. If you write a 7 twice, the strokes never sit on the same pixel. For &ldquo;is it a 7?&rdquo;, it&rsquo;s enough that there&rsquo;s a slanted stroke <em>about</em> here.
        </p>
        <p>
          So cut each map into squares of 2 by 2 and keep only one number from each. Usually it&rsquo;s the <strong>largest</strong>: &ldquo;the strongest answer in this square was 7&rdquo;. That&rsquo;s <strong>max pooling</strong>. With the <strong>mean</strong> instead, it&rsquo;s average pooling. Three quarters of the numbers are gone, and there&rsquo;s nothing to learn.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>A map goes through max pooling with squares of 2. Then you move the picture by one pixel. How much of the pooled map stays the same?</>}
          options={["All of it, that’s what pooling is for", "A part of it", "Nothing"]}
          nudge="Locked in. Try it with squares of 2, then with larger ones."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Move the picture by one and by two pixels, with squares of 2, of 4 and of the whole map. Count what stays. Then do the same with the mean.</>}
          insight={<>With squares of 2, one pixel changes 4 of the 16 numbers. Two of the four strong answers have crossed a border, the other two were lucky. With squares of 4, one pixel changes nothing, but two pixels do. Only the largest value of the whole map stays the same both times. So pooling makes a network a little more patient, not blind to places.</>}
        >
          <PoolShiftLab />
        </LabFrame>

        <CodeBlock setup={PIXEL_SETUP} fromScratch={codePool} />
        <CodeOutput>{outPool}</CodeOutput>

        <h2>One number for each map</h2>
        <p>
          Now take it to the end. After the last layer, keep only <em>one</em> number from each whole map: its largest value, or its mean. Where the pattern was no longer plays any part at all, only whether it was there. A layer from these numbers to the scores is tiny. It no longer depends on the size of the picture, so the same network can read pictures of any size.
        </p>
        <p>
          That&rsquo;s called <strong>global pooling</strong>, and it&rsquo;s what really makes a network care less about places. Look at three ways to end the same network. All were trained on digits in the middle and tested on digits 3 pixels away:
        </p>
        <Facts
          head={["At the end", "Weights", "in the middle", "3 pixels away"]}
          nums={[1, 2, 3]}
          rows={[["all pixels of the last maps, a weight for each", "keeps places"], ["the largest of each map", "largest value"], ["the mean of each map", "mean value"]].map(([n, k]) => [n, big(S[`${k} size`] as number), share(S[k][0]), share(S[k][3])])}
        />
        <p>The first network has three times as many weights and knows exactly where everything belongs. After three pixels, it&rsquo;s at 13%. With the largest of each map, it keeps 75%, and with a third of the weights. The mean does worse here from the start. Most of the canvas is empty, and a small digit hardly moves a mean over 25 places.</p>

        <h2>Do you need it?</h2>
        <p>
          Not in the middle of the network. A window with a stride of 2 makes maps smaller as well, and it learns <em>how</em> to do it. Many modern networks have given up pooling between the layers. At the very end, though, nearly all of them take the mean of each map.
        </p>
        <Facts
          head={["", "Largest", "Mean", "Stride of 2"]}
          rows={[["keeps", "the strongest sign", "how much of it there was", "whatever training finds useful"], ["weights", "none", "none", "as many as any layer"], ["good for", "small, clear signs", "textures, whole areas, the end of a network", "in between, in modern networks"]]}
        />

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>You want to know <em>where</em> in the picture the dog is. What do you do about pooling?</>,
            options: ["More of it", "Less of it, or make the maps larger again later", "It makes no difference"],
            answer: 1,
            explain: <>Pooling throws away exactly what you&rsquo;re looking for. Networks that give a label to every pixel first go down and then up again, and carry the exact places past the narrow part. The next track shows them.</>,
          }]}
        />

        <Backlinks items={[{ label: "Many filters at once", href: `${R}/many-filters` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/sizes-by-hand", label: "Sizes and weights by hand" }} next={{ href: "/learn/convolutional-networks/the-view", label: "How much can one unit see?" }} />
    </article>
  );
}
