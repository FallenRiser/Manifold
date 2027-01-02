import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seeFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "When almost everything is background — Manifold",
  description:
    "Class imbalance inside a picture: weighted cross-entropy, the Dice loss and the focal loss, compared on tiny scratches over three starts, and why the threshold is often the cheapest remedy.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type S = { "pixels right": number; "reported rightly": number; found: number; overlap: number };
const Q = facts.rare as unknown as Record<string, S> & { "share of the scratches": number };
const KEYS = ["plain", "each scratch pixel counts 50 times", "overlap as the loss", "overlap and plain", "easy pixels count less"];
const codeLoss = `import numpy as np

# 1,000 pixels, 3 of them a scratch. The network is mildly unsure about all of them.
true = np.zeros(1000); true[:3] = 1
def losses(on_scratch, elsewhere):
    p = np.where(true == 1, on_scratch, elsewhere)
    right = np.where(true == 1, p, 1 - p)               # the chance that it gave to the right answer
    ce = -np.log(right)
    dice = 1 - 2 * (p * true).sum() / (p.sum() + true.sum())
    return ce.mean(), (ce * np.where(true == 1, 50, 1)).mean(), dice, ((1 - right) ** 2 * ce).mean()

print("                               plain  weighted      dice     focal")
for name, a, b in [("misses the scratch entirely", 0.01, 0.003), ("a faint idea of it", 0.30, 0.01), ("finds it, some false alarms", 0.90, 0.03), ("finds it cleanly", 0.90, 0.003)]:
    print(f"{name:28}", "  ".join(f"{v:8.5f}" for v in losses(a, b)))`;
const outLoss = `                               plain  weighted      dice     focal
misses the scratch entirely   0.01681   0.69377   0.99003   0.01354
a faint idea of it            0.01363   0.19062   0.87022   0.00177
finds it, some false alarms   0.03068   0.04617   0.84836   0.00003
finds it cleanly              0.00331   0.01880   0.37867   0.00000`;

export default function MostlyBackgroundPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Practitioner"]}
        title={<>When almost everything is background</>}
        intro={<>A scratch of four pixels on a sheet of metal with a thousand. The network says &ldquo;no scratch anywhere&rdquo; and gets 99.7% right. Now what?</>}
      />

      <div className="lesson">
        <h2>The lazy answer</h2>
        <p>
          I scratched some of the trays: one or two scratches of three to five pixels. That&rsquo;s {(Q["share of the scratches"] * 100).toFixed(1)}% of all pixels. A network that never reports anything gets {(Q["never report anything"]["pixels right"] * 100).toFixed(1)}% right. For the ordinary loss, that&rsquo;s an excellent solution, and at the beginning of the training, every network goes there first.
        </p>

        <h2>Four ways out</h2>
        <p><strong>1. Count rare pixels more.</strong> Each scratch pixel weighs as much as 50 ordinary ones. Simple, and it works at once. But false alarms get cheap that way.</p>
        <p><strong>2. Make the overlap itself the loss.</strong> The <em>Dice loss</em> measures the common part directly, with chances instead of hard decisions:</p>
        <MathBlock>{String.raw`L_{\text{Dice}} = 1 - \frac{2\sum_i p_i\,y_i}{\sum_i p_i + \sum_i y_i}`}</MathBlock>
        <p>The many pixels that are rightly empty don&rsquo;t turn up in it at all. Background can&rsquo;t dominate any more.</p>
        <p><strong>3. Both together.</strong> Dice for the balance, cross-entropy for calm slopes. That&rsquo;s the standard in medicine.</p>
        <p><strong>4. Make easy pixels nearly free.</strong> The <em>focal loss</em> multiplies each term by (1 &minus; p<sub>right</sub>)&sup2;. Whoever is 99% sure and right counts only a ten-thousandth.</p>
        <CodeBlock setup={""} fromScratch={codeLoss} />
        <CodeOutput>{outLoss}</CodeOutput>
        <p>Compare the third line with the first. For the plain loss, finding the scratch with some slight doubts elsewhere is <em>worse</em> than missing it completely: 997 pixels with a little doubt weigh more than three that are entirely wrong. The other three see it the right way round.</p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>Three starts each, the same network. How does the plain cross-entropy do in the end, compared with the special losses?</>}
          options={["It finds nothing at all", "Better than its reputation, if it’s trained for long enough", "It’s the best of all in every column"]}
          nudge="Locked in. The table below has the answer."
        />

        <h2>Measured on scratches</h2>
        <Facts
          head={["Loss", "Found", "Reports that are right", "Overlap", "Pixels right"]}
          nums={[1, 2, 3, 4]}
          rows={[...KEYS.map((k) => [k, share(Q[k].found), share(Q[k]["reported rightly"]), share(Q[k].overlap), Q[k]["pixels right"] > 0.9995 ? "over 99.9%" : share(Q[k]["pixels right"], 1)]), ["never report anything", "0%", "no reports", "0%", share(Q["never report anything"]["pixels right"], 1)]]}
        />
        <p>
          The plain loss is better than its reputation. Trained for long enough, it finds {share(Q.plain.found)} of the scratched pixels, and {share(Q.plain["reported rightly"])} of its reports are right. If each scratch pixel counts 50 times, it finds a few more, and now one report in four is false.
        </p>
        <p>
          The overlap alone learned nothing whatsoever, with all three starts. At the beginning, the network reports a little bit everywhere, the overlap is almost zero, and there&rsquo;s hardly any slope to follow. Then it fell silent for good. Together with the plain loss it&rsquo;s the best of all, but only by a hair. So start with the plain one, give it time, and add the overlap afterwards if you need the last point.
        </p>

        <h2>The cheapest remedy</h2>
        <p>
          Before you change the loss, look at the <strong>threshold</strong>. All the networks above report a pixel from 50% on. But if one network was trained with 50-fold weights, its 50% means something quite different from the 50% of another one. Move the threshold on separate data until found and falsely reported are in a proportion that suits you. Part of the difference between the losses then disappears, <Link href="/learn/evaluation" style={link}>just as in classification</Link>.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>In a picture without any scratch, the network reports 2 pixels. What does the Dice score of this picture say?</>,
            options: ["It’s nearly 1, since 2 pixels are nothing", "0, just as if it had reported 500 pixels. So pictures without the thing have to be counted separately", "It can’t be computed"],
            answer: 1,
            explain: <>The common part is 0, so the score is 0. In training, you add a small number above and below the line so that empty pictures don&rsquo;t go wild. In the evaluation, give the false alarms per empty picture on their own.</>,
          }]}
        />

        <Backlinks items={[{ label: "Case: a rare kind of loss", href: "/learn/optimisation/start-from-the-fault" }, { label: "A label for every pixel", href: `${R}/every-pixel` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/u-net", label: "U-Net" }} next={{ href: "/learn/seeing-more/which-one-is-which", label: "Which one is which?" }} />
    </article>
  );
}
