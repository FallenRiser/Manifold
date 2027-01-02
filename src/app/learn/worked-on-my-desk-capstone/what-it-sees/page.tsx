import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { FirstDayLab } from "@/components/labs/FirstDayLab";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "See what it sees — Manifold",
  description:
    "Print the exact input of the network: a drawing squeezed to 8 by 8 next to a digit from training. A fifth of the ink, too small, somewhere in the middle: the network never saw anything like it.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.ladder as unknown as Record<string, { mean: number; starts: number[]; ink: number; "how sure": number; says: number[] }> & { "how sure on the desk": number };
const codeSee = `import numpy as np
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

def show(v):                                                # 64 numbers, as the network gets them
    for row in v.reshape(8, 8): print("   ", " ".join(f"{16 * z:2.0f}" if z > 0.02 else " ." for z in row))

squeezed = four.reshape(8, 20, 8, 20).mean(axis=(1, 3))     # the one line from this morning
X, y = load_digits(return_X_y=True); X = X / 16
print("the drawing, squeezed:"); show(squeezed)
print("\\na 4 from training:"); show(X[y == 4][1])
print(f"\\nink: {squeezed.mean():.3f} against {X.mean():.3f},  largest number: {squeezed.max():.2f} against {X.max():.2f}")
print(f"rows with ink: {(squeezed.max(axis=1) > 0.02).sum()} against {(X[y == 4][1].reshape(8, 8).max(axis=1) > 0.02).sum()}")`;
const outSee = `the drawing, squeezed:
     .  .  .  .  .  .  .  .
     .  .  .  1  1  .  .  .
     .  .  1  7  5  2  .  .
     .  .  2  6  6  1  .  .
     .  .  1  7 11  4  .  .
     .  .  .  .  7  .  .  .
     .  .  .  .  3  .  .  .
     .  .  .  .  .  .  .  .

a 4 from training:
     .  .  .  8 15  1  .  .
     .  .  1 14 13  1  1  .
     .  . 10 15  3 15 11  .
     .  7 16  7  1 16  8  .
     .  9 16 13 14 16  5  .
     .  1 10 15 16 14  .  .
     .  .  .  1 16 10  .  .
     .  .  . 10 15  4  .  .

ink: 0.061 against 0.305,  largest number: 0.68 against 1.00
rows with ink: 6 against 8`;

export default function WhatItSeesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "The first day"]}
        title={<>See what it sees</>}
        intro={<>You see a 4. The network sees 64 numbers, and nearly all of them are 0.</>}
      />

      <div className="lesson">
        <Letter act={2} page={8}>If you had only these numbers, would you recognise the digit yourself?</Letter>
        <h2>One minute, one line</h2>
        <CodeBlock setup={""} fromScratch={codeSee} />
        <CodeOutput>{outSee}</CodeOutput>
        <p>
          Cover the upper half and look only at the first grid. Would you say 4? The digit doesn&rsquo;t even reach the top and the bottom row. The strokes, which had been thick and dark, are thin and pale, because most of each block of 20 by 20 pixels is empty paper. On average over all 300 drawings, the network got <strong>{(F["the whole canvas"].ink * 100).toFixed(0)}% ink instead of 31%</strong>.
        </p>
        <p>
          The network isn&rsquo;t stupid. Nobody ever showed it something like this. It gets a few weak numbers in the middle, and which digit has something in the middle? The 4 and the 1.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>What will you have to do so that the first grid looks like the second one?</>}
          options={["Multiply all numbers by 5", "Cut the digit out of the field and enlarge it before counting", "Shift everything by one column"]}
          nudge="Locked in. Try the four ways of preparing it in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Write a digit and look at the third picture, what the network gets to see. Then go through the four ways of preparing it. At which step could <em>you</em> read the grid again? And the network?</>}
          insight={<>In most cases, you and the network can read it from the same step on. That&rsquo;s no coincidence, and it&rsquo;s a good rule of thumb: if you can&rsquo;t recognise anything in the input, don&rsquo;t expect the network to.</>}
        >
          <FirstDayLab all />
        </LabFrame>

        <h2>What &ldquo;looking&rdquo; means</h2>
        <p>Not at the drawing on the screen, but at the <strong>last thing before the first weight</strong>. For a picture, print the grid. For a table, print one row, with the names of the columns. For a text, print the pieces after cutting, not the text. Then lay an example from training beside it.</p>
        <Facts
          head={["Compare", "Here"]}
          rows={[
            ["the shape", "both 64 numbers. That fits, and that’s why nobody noticed anything"],
            ["the range", `from 0 to 1 in both, but the drawing hardly gets above a half`],
            ["the mean", `${F["the whole canvas"].ink.toFixed(3)} against 0.305`],
            ["with your eyes", "one of them is a 4, the other one a smudge"],
          ]}
        />

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Why did the program report no error when it was given an input that&rsquo;s so completely different?</>,
            options: ["Because the test was missing in the library", "Because 64 numbers are 64 numbers. A network multiplies whatever it’s given", "Because the error was caught somewhere"],
            answer: 1,
            explain: <>The shape is the only thing that a matrix product checks. What the numbers <em>mean</em> is known only to you.</>,
          }]}
        />

        <Redirect>Can you print, right now, what your model gets as its input in use? If that would take longer than five minutes, build it in. You&rsquo;ll need it on the first day.</Redirect>
        <RuleStamp page="what-it-sees" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/where-would-you-look", label: "Where would you look?" }} next={{ href: "/learn/worked-on-my-desk-capstone/crop-scale-centre", label: "Crop, scale, centre" }} />
    </article>
  );
}
