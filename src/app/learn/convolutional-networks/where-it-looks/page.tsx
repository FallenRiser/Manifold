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
import { HideSquareLab } from "@/components/labs/HideSquareLab";

export const metadata = {
  title: "Where is it looking? — Manifold",
  description:
    "Cover one place of the picture after the other and watch the answer: a simple test that shows what a network relies on. Tried on a network that learned to cheat, because every seven in its training pictures carried a small mark in the corner.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const C = facts.cheat as unknown as Record<string, { mean: number; starts: number[] }>;
const codeHide = `def certainty(picture):
    "a stand-in for a network that has learned the wrong thing: it looks only at the corner"
    mark = picture[1:3, 1:3].mean()
    stroke = picture[8:12, 8:12].mean()
    return 1 / (1 + np.exp(-(6 * mark + 0.5 * stroke - 3)))

picture = np.zeros((20, 20))
picture[6:14, 6:14] = test_x[test_y.tolist().index(7)]
picture[1:3, 1:3] = 1.0                                # the mark

full = certainty(picture)
print("certainty for 7:", round(full, 2))
lost = {}
for y in range(0, 18, 3):
    for x in range(0, 18, 3):
        covered = picture.copy()
        covered[y:y + 3, x:x + 3] = 0.0                # a square over this place
        lost[y, x] = full - certainty(covered)
place = max(lost, key=lost.get)
print("most is lost by covering row, column", place, "->", round(lost[place], 2))
print("covering the middle of the digit costs only", round(lost[9, 9], 2))`;
const outHide = `certainty for 7: 0.96
most is lost by covering row, column (0, 0) -> 0.9
covering the middle of the digit costs only 0.01`;

export default function WhereItLooksPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practitioner"]}
        title={<>Where is it looking?</>}
        intro={<>99% right, and everybody is happy. Then somebody covers the digit with a grey square, and the network still says &ldquo;seven&rdquo;. What was it reading all this time?</>}
      />

      <div className="lesson">
        <h2>Right for the wrong reason</h2>
        <p>
          A network looks for whatever tells the classes apart in the <em>training pictures</em>. It has no idea what you meant. If all your photos of wolves have snow in them, then &ldquo;snow&rdquo; is an excellent wolf detector. On your test photos, which come from the same collection, it will shine. In summer, it won&rsquo;t.
        </p>
        <p>
          To see it happen, I built a trap. In the training pictures, every 7 got a small bright mark in the corner, and no other digit had one. Then I trained an ordinary convolutional network, five times.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>The test pictures have the marks as well, and the network reads nearly everything correctly. Now the marks are taken away from the 7s. How many of them does it still recognise?</>}
          options={["Nearly all, it learned what a 7 looks like as well", "About half", "Only a few"]}
          nudge="Locked in. The numbers come after the lab."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Cover the digit first, piece by piece. Does the network mind? Then look for the place that it can&rsquo;t do without. After that, let the lab show all places at once.</>}
          insight={<>You can cover the whole digit, piece after piece, and the chance for the 7 doesn&rsquo;t move at all. Then cover the little mark in the corner, and it falls to zero. The network has never looked at the 7. There was no need to.</>}
        >
          <HideSquareLab />
        </LabFrame>

        <h2>What it had learned</h2>
        <Facts
          head={["Test", "Result"]}
          nums={[1]}
          rows={[["all digits, marks as in training: right", share(C["as in training"].mean, 1)], ["7s without a mark: still called 7", share(C["no marks"].mean)], ["other digits with a mark: called 7", share(C["marks on the others"].mean)]]}
        />
        <p>In all five starts, the same thing: without the mark, not a <strong>single</strong> 7 gets recognised. And if you give the mark to other digits, 81% of them are called a 7. On the test pictures, which had the same marks, everything looked excellent: 97.9%. No learning curve and no test score of this collection would ever have given it away.</p>

        <h2>The method</h2>
        <p>
          What you did in the lab is called <strong>occlusion</strong>. Cover one place, look at how much the certainty falls, go on to the next. It needs nothing but the finished network, works with every kind of model, and measures a real effect: you change something and see what happens.
        </p>
        <CodeBlock setup={PIXEL_SETUP} fromScratch={codeHide} />
        <CodeOutput>{outHide}</CodeOutput>
        <p>
          There are quicker methods that need only one pass forwards and backwards. The best known is <strong>Grad-CAM</strong>: ask which of the last maps raise the score for &ldquo;seven&rdquo;, and lay these maps over the picture. They&rsquo;re convenient and rougher. They show where a map was active, not what would have happened without it.
        </p>

        <h2>Traps like this are everywhere</h2>
        <ul>
          <li>Networks for lung diseases learned to recognise the <em>hospital</em>, by a metal token that the staff put on the film. One hospital had more severe cases.</li>
          <li>Networks for skin cancer learned that a <em>ruler</em> in the picture is a bad sign. Doctors put one next to spots they worry about.</li>
          <li>Networks for horses learned to read the <em>name of the photographer</em> in the corner.</li>
        </ul>
        <p>In each of these cases, the test score was excellent. The test pictures came from the same source, with the same trap in them.</p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>How do you find such a trap <em>before</em> the network is used?</>,
            options: ["With a larger test set from the same source", "With pictures from another source, and by covering places", "By training longer"],
            answer: 1,
            explain: <>More of the same contains more of the same trap. Pictures from another hospital, another camera, another season break the false link, and covering shows where the network looks.</>,
          }]}
        />

        <Backlinks items={[{ label: "What a heat map can’t tell you", href: "/learn/attention-and-transformers/heat-maps" }, { label: "Leaks", href: "/learn/data-workflow" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/what-filters-learned", label: "What the filters learned" }} next={{ href: "/learn/convolutional-networks/lenet-to-vgg", label: "From LeNet to VGG" }} />
    </article>
  );
}
