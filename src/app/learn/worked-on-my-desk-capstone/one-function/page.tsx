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
  title: "One function for both — Manifold",
  description:
    "Ending training-serving skew: one prepare function used in training and in use, its numbers stored with the weights, three golden examples as a test, and the complete chain in 40 lines of NumPy.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.ladder as unknown as Record<string, { mean: number; starts: number[]; ink: number; "how sure": number; says: number[] }> & { "how sure on the desk": number };
const codeOne = `import numpy as np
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

INK = 0.305                                                  # belongs to the network, like its weights

def prepare(P):
    """from a field with a digit to 64 numbers. Used in training AND in use. Never copy this function."""
    r, c = np.where(P.max(axis=1) > 0.3)[0], np.where(P.max(axis=0) > 0.3)[0]
    if len(r) == 0: raise ValueError("no ink in this field")
    P = P[r[0]:r[-1] + 1, c[0]:c[-1] + 1]
    h, w = P.shape; H, W = max(1, round(h * 32 / max(h, w))), max(1, round(w * 32 / max(h, w)))
    B = np.zeros((32, 32), bool); top, left = (32 - H) // 2, (32 - W) // 2
    B[top:top + H, left:left + W] = P[((np.arange(H) + 0.5) * h / H).astype(int)][:, ((np.arange(W) + 0.5) * w / W).astype(int)] > 0.5
    grow = B.mean() < INK; p = np.argwhere(B if grow else ~B); Y, X = np.mgrid[0:32, 0:32]
    d = np.sqrt(((Y[..., None] - p[:, 0]) ** 2 + (X[..., None] - p[:, 1]) ** 2).min(axis=-1))
    B = min([B] + [(d <= q) if grow else (d > q) for q in np.arange(1, 7.1, 0.25)], key=lambda Q: abs(Q.mean() - INK))
    return (B.reshape(8, 4, 8, 4).sum(axis=(1, 3)) / 16).ravel()

# golden examples: a drawing, and the numbers that have to come out. Checked at every start of the program
v = prepare(four)
golden = {"sum": round(float(v.sum()), 4), "row 4": (v.reshape(8, 8)[4] * 16).astype(int).tolist()}
print("golden example, an open 4:", golden)
assert v.shape == (64,) and 0 <= v.min() and v.max() <= 1
moved = np.roll(four, (18, -25), axis=(0, 1))                # the same digit elsewhere in the field
print("moved in the field, the same 64 numbers:", np.array_equal(prepare(moved), v))
try: prepare(np.zeros((160, 160)))
except ValueError as e: print("an empty field:", e)`;
const outOne = `golden example, an open 4: {'sum': 19.8125, 'row 4': [0, 9, 12, 12, 15, 16, 7, 0]}
moved in the field, the same 64 numbers: True
an empty field: no ink in this field`;

export default function OneFunctionPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "The first day"]}
        title={<>One function for both</>}
        intro={<>There&rsquo;s one place where training and use have to agree to the last detail. So give them only one place.</>}
      />

      <div className="lesson">
        <Letter act={2} page={12}>How do you make sure that nobody ever has to have this morning again?</Letter>
        <h2>How it came to this</h2>
        <p>
          Nobody was lazy. One person trained the network in a notebook, with digits that had already been prepared. Another person wrote the program for the post office half a year later, got a file with weights and the note &ldquo;input: 8 by 8&rdquo;. Between the two, there was a gap, and the recipe from the box fell into it. In companies, this has a name, <em>training-serving skew</em>, and it&rsquo;s among the most frequent faults of all.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>What closes this gap most reliably?</>}
          options={["A detailed document that describes the steps", "One single function that both sides call", "A meeting before each handover"]}
          nudge="Locked in. Think of what still holds after two years and three changes of staff."
        />

        <h2>The whole chain in one place</h2>
        <CodeBlock setup={""} fromScratch={codeOne} />
        <CodeOutput>{outOne}</CodeOutput>
        <p>Four things about it are more important than the arithmetic:</p>
        <ul>
          <li><strong>It exists once.</strong> The training imports it, the post office imports it. If somebody improves it, both get it, and the network has to be trained anew.</li>
          <li><strong>The number 0.305 stands at the top</strong>, and gets stored with the weights.</li>
          <li><strong>It refuses.</strong> An empty field gives an error, not 64 zeros. With zeros, the network would have named a digit without hesitation.</li>
          <li><strong>It has golden examples.</strong> And a test of what <em>mustn&rsquo;t</em> matter: the same digit elsewhere in the field has to give the same numbers.</li>
        </ul>

        <h2>Where act 2 ends</h2>
        <Facts
          head={["", "Right, 300 drawings"]}
          nums={[1]}
          rows={[["this morning", share(F["the whole canvas"].mean)], ["now", share(F["and the ink matched"].mean)], ["weights changed", "0"]]}
        />
        <p>
          Three and a half times as many digits read, and nobody has trained anything. If one of the three colleagues had had their way, we&rsquo;d still be looking at a progress bar.
        </p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>The training is written in Python, but the machine at the post office only runs C++. So the function has to exist twice after all. What now?</>,
            options: ["Be especially careful when translating", "Send 1,000 fields through both versions and compare all 64,000 numbers, automatically, at every change", "Test the final answers on 100 letters"],
            answer: 1,
            explain: <>If two copies can&rsquo;t be avoided, a machine has to keep watch over them. By the way, that&rsquo;s how this capstone is built: the labs run in the browser in another language, and a script compares both versions.</>,
          }]}
        />

        <Redirect>Where in your project does the same calculation exist twice, once in the notebook and once in the program? Search for it. If you find one, you&rsquo;ve probably found a fault that hasn&rsquo;t been noticed yet.</Redirect>
        <RuleStamp page="one-function" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/nine-slips", label: "Nine slips and what they cost" }} next={{ href: "/learn/worked-on-my-desk-capstone/whose-hand", label: "Who writes a 4 like that?" }} />
    </article>
  );
}
