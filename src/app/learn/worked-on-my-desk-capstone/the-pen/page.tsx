import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "The thickness of a pen — Manifold",
  description:
    "Comparing simple numbers of both heaps shows the next difference: 18% ink against 31%. Growing the strokes until the share of ink fits brings five more points, and one honest look at how much is still missing.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.ladder as unknown as Record<string, { mean: number; starts: number[]; ink: number; "how sure": number; says: number[] }> & { "how sure on the desk": number };
const codeInk = `import numpy as np

def distance(B):                                            # for each pixel: how far is the nearest ink?
    p = np.argwhere(B); Y, X = np.mgrid[0:B.shape[0], 0:B.shape[1]]
    return np.sqrt(((Y[..., None] - p[:, 0]) ** 2 + (X[..., None] - p[:, 1]) ** 2).min(axis=-1))

def match_ink(B, target=0.305):                             # grow (or shrink) the strokes until the share of ink is right
    grow = B.mean() < target
    d = distance(B) if grow else distance(~B)
    tries = [B] + [(d <= r) if grow else (d > r) for r in np.arange(1, 7.1, 0.25)]
    return min(tries, key=lambda Q: abs(Q.mean() - target))

thin = np.zeros((32, 32), bool)                             # a thin 7, already 32 pixels high
thin[0:2, 8:24] = True
for i in range(2, 32): thin[i, round(22 - 0.4 * i):round(22 - 0.4 * i) + 2] = True
fat = match_ink(thin)
for name, B in [("as it was written", thin), ("ink matched", fat)]:
    print(f"{name}: {B.mean():.0%} ink")
    for row in B[::4]: print("   ", "".join("#" if v else "." for v in row[4:28]))`;
const outInk = `as it was written: 9% ink
    ....################....
    ................##......
    ...............##.......
    .............##.........
    ............##..........
    ..........##............
    ........##..............
    .......##...............
ink matched: 31% ink
    .######################.
    ....#################...
    ............########....
    ..........########......
    .........########.......
    .......########.........
    .....########...........
    ....########............`;

export default function ThePenPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "The first day"]}
        title={<>The thickness of a pen</>}
        intro={<>The digit is in the right place and has the right size. It still looks different. Squint a little.</>}
      />

      <div className="lesson">
        <Letter act={2} page={10}>What&rsquo;s still different, now that size and place are right?</Letter>
        <h2>Compare the heaps, not the pictures</h2>
        <p>
          With single pictures, you&rsquo;re easily fooled. So take simple numbers of the <strong>whole heap</strong>. For the 1,198 training digits and for the 300 prepared drawings, how much ink is there on average?
        </p>
        <Facts
          head={["", "Ink"]}
          nums={[1]}
          rows={[["digits from the desk", "30.5%"], ["drawings, cropped and centred", share(F["cropped, shape kept"].ink, 1)]]}
        />
        <p>
          The drawings are much thinner. In the 1990s, people wrote with a ballpoint pen on a small form, about a centimetre high. In our field, the digits are large and the pen is thin in comparison. If you enlarge to the same size, the strokes stay thin.
        </p>

        <h2>Let the strokes grow</h2>
        <p>
          Every pixel that&rsquo;s close enough to ink becomes ink as well. How close? Try several distances and take the one with which the share of ink comes closest to 30.5%. If a pen is too thick, the same works the other way round.
        </p>
        <CodeBlock setup={""} fromScratch={codeInk} />
        <CodeOutput>{outInk}</CodeOutput>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Without the matching, {share(F["cropped, shape kept"].mean)} were right. How much with it?</>}
          options={["About 93%, as on the desk. Then everything fits", "About 70%, so a bit better", "No change"]}
          nudge="Locked in. It’s in the next paragraph."
        />

        <h2>Better, and not enough</h2>
        <p>
          {share(F["and the ink matched"].mean)}. All five starts got better, by 3 to 6 points. And the network has become much surer of itself: {share(F["and the ink matched"]["how sure"])} instead of {share(F["cropped, shape kept"]["how sure"])}. That isn&rsquo;t only good news. We&rsquo;ll <Link href={`${R}/sure-and-wrong`} style={link}>come back to it</Link>.
        </p>
        <p>
          So 23 points are still missing to the desk&rsquo;s 93%. Size, place and ink now fit. Is there anything else in the preparation? I looked: spread, share of full blocks, ink per row. Nothing large. The rest must be something else. Hold on to this thought until act 3.
        </p>

        <h2>How to compare heaps</h2>
        <ul>
          <li><strong>Mean and spread</strong> of each column. In a table, that&rsquo;s five lines of code for all columns at once.</li>
          <li><strong>The share of zeros and of empty places.</strong> If a column is 2% empty in training and 40% in use, you needn&rsquo;t search any further.</li>
          <li><strong>The smallest and the largest value.</strong> That&rsquo;s how you find metres that have become centimetres.</li>
          <li><strong>A classifier as a detective.</strong> Train one to tell training rows from new ones. If it manages easily, look at <em>how</em> it does it. There&rsquo;s your difference.</li>
        </ul>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>The number 30.5% comes from the training digits. Where should it be stored?</>,
            options: ["In your notebook", "With the network, as if it were one of its weights", "Nowhere, you can look it up again"],
            answer: 1,
            explain: <>If somebody trains a new network on thicker digits, the number changes. If it lies somewhere else in the program, somebody will forget it. It belongs to the network as much as the 4,810 weights.</>,
          }]}
        />

        <Redirect>Take the three most important columns of your data. What are their mean and spread in training, and what are they in last week&rsquo;s data? If you&rsquo;ve never compared them, do it today.</Redirect>
        <RuleStamp page="the-pen" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/crop-scale-centre", label: "Crop, scale, centre" }} next={{ href: "/learn/worked-on-my-desk-capstone/nine-slips", label: "Nine slips and what they cost" }} />
    </article>
  );
}
