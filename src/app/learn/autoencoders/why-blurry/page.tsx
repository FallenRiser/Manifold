import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { TwoEndingsLab } from "@/components/labs/TwoEndingsLab";

export const metadata = {
  title: "Why it's blurry — Manifold",
  description:
    "Where the soft edges of variational autoencoders come from: the squared error rewards the mean of all possibilities. A lab with two endings, a measurement of sharpness, and what people do about it, from better losses to a detective.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.blur as unknown as Record<string, number>;
const codeMean = `import numpy as np

left, right = np.array([1.0, 0.0]), np.array([0.0, 1.0])          # a pixel here, or a pixel there
for p in [0.5, 0.8]:                                              # the right-hand ending comes with chance p
    print(f"right-hand ending in {p:.0%} of the cases:")
    for name, guess in [("left", left), ("right", right), ("the mean", (1 - p) * left + p * right)]:
        error = (1 - p) * ((guess - left) ** 2).sum() + p * ((guess - right) ** 2).sum()
        print(f"   draw {name:9}{guess.round(1)}: error {error:.2f}")`;
const outMean = `right-hand ending in 50% of the cases:
   draw left     [1. 0.]: error 1.00
   draw right    [0. 1.]: error 1.00
   draw the mean [0.5 0.5]: error 0.50
right-hand ending in 80% of the cases:
   draw left     [1. 0.]: error 1.60
   draw right    [0. 1.]: error 0.40
   draw the mean [0.2 0.8]: error 0.32`;

export default function WhyBlurryPage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Practitioner"]}
        title={<>Why it&rsquo;s blurry</>}
        intro={<>Two endings are equally likely. The network draws both of them, half transparent, on top of each other. By its own measure, that&rsquo;s the best picture there is.</>}
      />

      <div className="lesson">
        <h2>Pictures like through frosted glass</h2>
        <p>
          New pictures from a VAE are often recognisable at first glance, and yet soft, as if somebody had breathed on the lens. That isn&rsquo;t because the network is too small, and more training hardly helps. It&rsquo;s in the loss.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>A stroke bends to the left in half of the cases and to the right in the other half. You must draw <em>one</em> picture, and it&rsquo;s judged by its squared error. What do you draw?</>}
          options={["The left one or the right one, then at least I’m sometimes right", "Both, half as bright", "An empty picture"]}
          nudge="Locked in. Move the slider in the lab and watch the error."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Look for the picture with the smallest error. Does it ever occur in reality? Then change how often the stroke bends to the right. Where does the best picture go?</>}
          insight={<>The best picture is always the mixture, in exactly the shares in which the two endings occur. At half and half, its error is 0.055, while each clean picture has 0.109, twice as much. The squared error looks for the <strong>mean</strong>, and the mean of two sharp pictures is a blurred one.</>}
        >
          <TwoEndingsLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeMean} />
        <CodeOutput>{outMean}</CodeOutput>

        <h2>Where are there two endings in a VAE?</h2>
        <p>
          The code is short, and because of the dice it&rsquo;s also inexact. So for one and the same z, several pictures come into question: a 4 with a slightly different slant, a stroke one pixel further to the right. The decoder can&rsquo;t know which one was meant. Its best answer is the mean of all of them. You can measure it. How much does the brightness change from pixel to pixel?
        </p>
        <Facts
          head={["Pictures", "Sharpness", "Compared with real ones"]}
          nums={[1, 2]}
          rows={([["real", "real digits"], ["rebuilt, 8 numbers", "rebuilt from 8 numbers"], ["rebuilt, 2 numbers", "rebuilt from 2 numbers"], ["new ones, 8 numbers", "new ones, from 8 numbers"]] as const).map(([k, n]) => [n, S[k].toFixed(3), share(S[k] / S.real)])}
        />
        <p>Rebuilt from 8 numbers, the digits keep {share(S["rebuilt, 8 numbers"] / S.real)} of the real sharpness, and from 2 numbers only {share(S["rebuilt, 2 numbers"] / S.real)}. The shorter the code, the more pictures share one z, and the more the decoder has to average. New digits, drawn from random codes, lie in between, at {share(S["new ones, 8 numbers"] / S.real)}.</p>

        <h2>What people do about it</h2>
        <Facts
          head={["Way", "Idea", "Price"]}
          rows={[
            ["more hidden numbers, less noise s", "fewer pictures share a code", "the map gets holes again"],
            ["compare features instead of pixels", "a trained network looks at both pictures, and its inner answers are compared", "you need such a network, and strange patterns can appear"],
            ["put a detective on it", <>a second network says whether it looks real. That&rsquo;s a <Link key="a" href="/learn/gans" style={link}>GAN</Link></>, "harder to train"],
            ["draw in many small steps", "in each step, only a little is open, so there’s little to average", "slow. That’s the idea of diffusion"],
          ]}
        />
        <p>Modern picture generators often combine all of this: a VAE with a detective for squeezing, and diffusion for the drawing.</p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>You forecast tomorrow&rsquo;s rain with the squared error. In your region, it either rains 20 millimetres or not at all, half and half. What will your model say?</>,
            options: ["0 or 20, depending on the day", "10 millimetres, which never happens", "20, to be on the safe side"],
            answer: 1,
            explain: <>It&rsquo;s the same effect. The mean minimises the squared error, even if it never occurs. If you want to know what can happen, let the model give <em>odds</em> instead of a single number.</>,
          }]}
        />

        <Backlinks items={[{ label: "Mean and squared error", href: "/learn/linear-regression/rmse-vs-mae" }, { label: "A forger and a detective", href: "/learn/gans" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/cell-by-cell", label: "A VAE, cell by cell" }} next={{ href: "/learn/autoencoders/two-failures", label: "One dial, two failures" }} />
    </article>
  );
}
