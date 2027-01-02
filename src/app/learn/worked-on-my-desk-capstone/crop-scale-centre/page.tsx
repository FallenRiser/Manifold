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
  title: "Crop, scale, centre — Manifold",
  description:
    "Rebuilding the preparation of 1994 in NumPy, one step at a time and measured after each: cutting out alone, stretched to fill (40%), with the shape kept (65%). Without touching a single weight.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.ladder as unknown as Record<string, { mean: number; starts: number[]; ink: number; "how sure": number; says: number[] }> & { "how sure on the desk": number };
const codeSteps = `import numpy as np
from sklearn.datasets import load_digits

def ink(strokes, pen=9, side=160):                          # strokes as lists of points from 0 to 1 become a picture, 1 is ink
    P = np.zeros((side, side)); Y, X = np.mgrid[0:side, 0:side]
    for s in strokes:
        s = np.array(s) * side
        for u, v in zip(s[:-1], s[1:]):
            d = v - u; t = np.clip(((X - u[0]) * d[0] + (Y - u[1]) * d[1]) / max(1e-6, d @ d), 0, 1)
            P = np.maximum(P, np.clip(pen / 2 + 0.5 - np.hypot(X - u[0] - t * d[0], Y - u[1] - t * d[1]), 0, 1))
    return P

four = ink([[(0.40, 0.26), (0.38, 0.52), (0.66, 0.53)], [(0.61, 0.25), (0.59, 0.77)]])      # an open 4, in the middle of the field

def crop(P):                                                # 1. cut out whatever has ink
    r, c = np.where(P.max(axis=1) > 0.3)[0], np.where(P.max(axis=0) > 0.3)[0]
    return P[r[0]:r[-1] + 1, c[0]:c[-1] + 1]

def fit_box(P, keep_shape=True, n=32):                      # 2. bring it to 32 x 32, black or white   3. in the middle
    h, w = P.shape; k = n / max(h, w)
    H, W = (round(h * k), round(w * k)) if keep_shape else (n, n)
    rows = ((np.arange(H) + 0.5) * h / H).astype(int); cols = ((np.arange(W) + 0.5) * w / W).astype(int)
    box = np.zeros((n, n), bool); top, left = (n - H) // 2, (n - W) // 2
    box[top:top + H, left:left + W] = P[rows][:, cols] > 0.5
    return box

count = lambda B: B.reshape(8, 4, 8, 4).sum(axis=(1, 3))    # 4. count the ink in blocks of 4 x 4: 0 to 16

print("cut out:", crop(four).shape)
for name, keep in [("stretched to fill", False), ("shape kept", True)]:
    print(f"\\n{name}:")
    for row in count(fit_box(crop(four), keep)): print("   ", " ".join(f"{z:2}" if z else " ." for z in row))`;
const outSteps = `cut out: (92, 54)

stretched to fill:
     6  9  .  .  .  9 11  .
    12 12  .  .  . 12 12  .
    12  9  .  .  . 12 11  .
    15  9  4  4  4 13  8  .
     7  8  8  8  8 14 14  8
     .  .  .  .  . 15  5  .
     .  .  .  .  . 16  4  .
     .  .  .  .  . 16  3  .

shape kept:
     .  3  6  .  4  7  .  .
     .  4  8  .  4  8  .  .
     .  7  8  .  5  7  .  .
     .  8  9  4 10  4  .  .
     .  4  8  8 12 13  2  .
     .  .  .  .  8  4  .  .
     .  .  .  .  8  4  .  .
     .  .  .  .  8  3  .  .`;

export default function CropScaleCentrePage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "The first day"]}
        title={<>Crop, scale, centre</>}
        intro={<>The recipe is on the box. Three steps, and each of them can be done in a way that looks sensible and is wrong.</>}
      />

      <div className="lesson">
        <Letter act={2} page={9}>How do you turn a field of 160 by 160 into what the network has seen a thousand times?</Letter>
        <h2>Step by step</h2>
        <p>Go back to <Link href={`${R}/the-label-on-the-box`} style={link}>the label on the box</Link>: a program found the digit, cut it out, brought it to 32 by 32, black or white, and counted blocks. And from the data itself, we know more: every digit fills the full <strong>height</strong>, and it&rsquo;s <strong>centred</strong> from left to right. Let&rsquo;s rebuild that:</p>
        <CodeBlock setup={""} fromScratch={codeSteps} />
        <CodeOutput>{outSteps}</CodeOutput>
        <p>Now that&rsquo;s a 4. Both times. But look at the first one again: what has happened to it?</p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>Stretched until it fills the square on both sides, or enlarged with its shape kept. What difference does that make for the network?</>}
          options={["None worth mentioning", "A large one: training digits are narrow, and a 1 stretched to a square is a black block", "Stretching is better, because more ink arrives"]}
          nudge="Locked in. The table has both."
        />

        <h2>After each step, measure</h2>
        <Facts
          head={["The frozen network", "Right, 300 drawings", "Ink"]}
          nums={[1, 2]}
          rows={[
            ["squeeze the whole field", share(F["the whole canvas"].mean), share(F["the whole canvas"].ink)],
            ["crop, stretch to fill", share(F["cropped and stretched"].mean), share(F["cropped and stretched"].ink)],
            ["crop, keep the shape, centre", share(F["cropped, shape kept"].mean), share(F["cropped, shape kept"].ink)],
            ["for comparison: the desk", share(F.desk.mean), "31%"],
          ]}
        />
        <p>
          From {share(F["the whole canvas"].mean)} to {share(F["cropped, shape kept"].mean)}, <strong>without changing a single weight</strong>. The second row shows how tricky it is: somebody who crops but stretches has thought of the most important step and still gets only {share(F["cropped and stretched"].mean)}. They might conclude: &ldquo;So it wasn&rsquo;t the preparation after all, let&rsquo;s train a new network.&rdquo;
        </p>

        <h2>Why one after the other?</h2>
        <p>
          You could have built in all steps at once. Then you&rsquo;d know that it helped, but not <em>what</em>. And if one step had been wrong, two effects would have mixed: one that helps and one that harms. So change one thing, measure, write it down, then the next. That&rsquo;s slower by five minutes and faster by a day.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>In the crop, everything counts as ink that&rsquo;s above 0.3. On the scanner&rsquo;s glass, there&rsquo;s a single grain of dust at the edge of the field. What happens?</>,
            options: ["Nothing, one pixel doesn’t matter", "The cut-out stretches from the dust to the digit, and the digit gets small and pushed aside", "The grain is read as a dot"],
            answer: 1,
            explain: <>The crop depends on the outermost pixel, whatever that is. One grain is enough. Remember that: it&rsquo;ll come back <Link href={`${R}/photos`} style={link}>with the photos</Link>, and <Link href={`${R}/new-forms`} style={link}>with the new forms</Link>.</>,
          }]}
        />

        <Redirect>Which steps does your training data go through? Write them down as a list. Then write the list for the data in use next to it. Are both the same, step by step, in the same order?</Redirect>
        <RuleStamp page="crop-scale-centre" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/what-it-sees", label: "See what it sees" }} next={{ href: "/learn/worked-on-my-desk-capstone/the-pen", label: "The thickness of a pen" }} />
    </article>
  );
}
