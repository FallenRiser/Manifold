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
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SparseUnitsLab } from "@/components/labs/SparseUnitsLab";

export const metadata = {
  title: "Few units at a time — Manifold",
  description:
    "Sparse autoencoders: a wide middle layer, and a price for every unit that is switched on. What the units then stand for, what happens if the price is too low or too high, and why this is used today to look inside language models.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const ST = facts.strokes as unknown as Record<string, Record<string, number>>;
const S = facts.sparse as unknown as Record<string, { error: number; "units on": number; "units ever used": number; "favourite digit": number }>;
const codePrice = `rng = np.random.default_rng(0)
# One digit, a kit of 6 strokes, and the question how much of each to take. Each stroke costs a fee.
kit = rng.normal(size=(6, 64)); kit /= np.linalg.norm(kit, axis=1, keepdims=True)
wanted = 3.0 * kit[1] + 1.5 * kit[4] + 0.15 * rng.normal(size=64)

def take(fee):
    amount = np.zeros(6)
    for step in range(500):
        slope = kit @ (amount @ kit - wanted) + fee       # squared error, plus the fee for each unit of amount
        amount = np.maximum(0, amount - 0.2 * slope)
    return amount

for fee in [0.0, 0.2, 1.0, 4.0]:
    a = take(fee)
    print(f"fee {fee:3}: {(a > 0.01).sum()} strokes, amounts {a.round(2)}, error {((a @ kit - wanted) ** 2).sum():.2f}")`;
const outPrice = `fee 0.0: 4 strokes, amounts [0.   2.89 0.11 0.22 1.63 0.  ], error 1.45
fee 0.2: 3 strokes, amounts [0.   2.7  0.   0.02 1.46 0.  ], error 1.57
fee 1.0: 2 strokes, amounts [0.   1.97 0.   0.   0.72 0.  ], error 3.35
fee 4.0: 0 strokes, amounts [0. 0. 0. 0. 0. 0.], error 13.34`;

export default function FewUnitsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Practitioner"]}
        title={<>Few units at a time</>}
        intro={<>A kit with 128 parts, but you may use only a few for each digit, and every one costs a fee. What parts would you put into such a kit?</>}
      />

      <div className="lesson">
        <h2>Wide, but thrifty</h2>
        <p>
          There&rsquo;s a second way of preventing a network from just passing things on. Make the middle layer <em>wide</em>, wider than the picture even. But demand that for each picture, only <strong>a few</strong> units are switched on. So add a price to the loss, for everything that&rsquo;s on:
        </p>
        <MathBlock>{String.raw`L = \|x - \hat x\|^2 + \lambda\sum_j |h_j|`}</MathBlock>
        <p>
          You know this price from the <Link href="/learn/regularized-regression" style={link}>lasso</Link>. There it set <em>weights</em> to 0, here it sets <em>activities</em> to 0. The absolute value pulls with the same force all the way down, so small values really become 0 and don&rsquo;t just get smaller.
        </p>
        <CodeBlock setup={PIXEL_SETUP} fromScratch={codePrice} />
        <CodeOutput>{outPrice}</CodeOutput>
        <p>The digit was made of strokes 2 and 5. Without a fee, two more are used, only to imitate the dirt. With a fee of 1, exactly the two that matter remain. (Their amounts are too small now, 2.0 instead of 3. The fee eats into them, as with the lasso.) With too high a fee, nothing is worth buying any more.</p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>An autoencoder with 128 units and a price for each one that&rsquo;s on. What will a single unit stand for?</>}
          options={["For one whole digit, such as the 3", "For a single pixel", "For a piece of a stroke that comes up in several digits"]}
          nudge="Locked in. The small pictures in the lab show it."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Choose a digit and look at the strokes it&rsquo;s made of. Use only the strongest one, then the strongest three. From when on do you recognise the digit? Then take another digit: does any stroke come up again? At last, let the units take ink away as well. Can you still say what a single one stands for?</>}
          insight={<>If a unit may only add ink, like a pencil, it becomes a piece of a stroke: an arc at the top, a bar at the side. Other digits use the same pieces again. If it may also take ink away, the units turn into blotches that cancel each other out. The digit comes out even a little better, but nobody can read the parts.</>}
        >
          <SparseUnitsLab />
        </LabFrame>

        <Facts
          head={["Price", "Mistake", "Units on for each digit", "Units ever used, of 128", "Goes with one digit"]}
          nums={[1, 2, 3, 4]}
          rows={Object.keys(S).map((k) => [k.replace(" price", "") === "no" ? "none" : k.replace(" price", ""), S[k].error.toFixed(4), S[k]["units on"].toFixed(1), S[k]["units ever used"].toFixed(0), share(S[k]["favourite digit"])])}
        />
        <p>
          The price does what it&rsquo;s meant to do: from {S["no price"]["units on"].toFixed(0)} units for each digit down to {S["high price"]["units on"].toFixed(0)}. The mistake grows with it. But these four are the ones that may also take ink away, and a low price alone doesn&rsquo;t make readable strokes. It took a second rule, <em>only add</em>:
        </p>
        <Facts
          head={["Only adding ink, price", "Mistake", "Units on for each digit", "Pixels in one unit, of 64", "Goes with one digit"]}
          nums={[1, 2, 3, 4]}
          rows={Object.keys(ST).map((k) => [k.replace(" price", ""), ST[k].error.toFixed(4), ST[k]["units on"].toFixed(1), ST[k]["pixels in a stroke"].toFixed(0), share(ST[k]["favourite digit"])])}
        />
        <p>
          Now look at the last column. The higher the price, the more a unit sticks to one digit. If only a few may be on, a unit has to do a lot by itself, so it&rsquo;s no longer a stroke but nearly a whole digit. There&rsquo;s no right price. It depends on whether you&rsquo;re looking for parts or for types.
        </p>

        <h2>Why this is in fashion again</h2>
        <p>
          In a large language model, a single unit usually stands for many things at once: a unit might react to dates, to French text <em>and</em> to brackets. That makes it hopeless to look inside. So researchers train a sparse autoencoder on the <em>activities</em> of the model, with a very wide middle layer. In that layer, many units suddenly stand for <strong>one</strong> thing, for example for bridges or for flattery. You can even turn them up and watch the model change its behaviour.
        </p>
        <Callout color={VIOLET} title="Be careful with the names">
          <p style={{ marginBottom: 0 }}>
            &ldquo;This is the unit for bridges&rdquo; is a guess, made by looking at the examples where it fired most strongly. Test it like any other claim: does it stay quiet when there&rsquo;s no bridge? Does something change if you switch it off? And another training gives you other units.
          </p>
        </Callout>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Instead of a price on <M>{"|h|"}</M>, you take a price on <M>{"h^2"}</M>. How many units will be exactly 0?</>,
            options: ["Just as many", "Hardly any more than without a price", "All of them"],
            answer: 1,
            explain: <>The squared price pulls ever more weakly, the closer a value gets to 0. So all of them become small and none becomes 0. It&rsquo;s the same difference as between ridge and lasso. (Units that ReLU has cut off are 0 anyway.)</>,
          }]}
        />

        <Backlinks items={[{ label: "Lasso", href: "/learn/regularized-regression/lasso-for-feature-selection" }, { label: "What the filters learned", href: "/learn/convolutional-networks/what-filters-learned" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/repairing-noise", label: "Repairing noise" }} next={{ href: "/learn/autoencoders/the-odd-one-out", label: "Spotting the odd one out" }} />
    </article>
  );
}
