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
import { WhatForgerHearsLab } from "@/components/labs/WhatForgerHearsLab";

export const metadata = {
  title: "When the detective is too good — Manifold",
  description:
    "Vanishing gradients in GANs: a detective that is certain gives no direction. Measured while it trains against a forger that stands still, for three different losses, and what to do so that the forger still hears something.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const E = facts.hears as unknown as { steps: number[] } & Record<string, number[]>;
const small = (v: number) => (v >= 0.001 ? String(+v.toPrecision(2)) : v.toExponential(0).replace("e-", " · 10^−"));
const codeSure = `import numpy as np

# Real numbers lie around 3, forged ones around 0, and they don't overlap. The detective: sigmoid(a * (x - 1.5))
sig = lambda z: 1 / (1 + np.exp(-z))
x = 0.0                                               # a forged number
print("how sure   says 'real'   push by the formula   push by the usual loss   by a plain distance")
for a in [1, 3, 10, 30]:
    d = sig(a * (x - 1.5))
    print(f"{a:8}   {d:11.1e}   {d * a:19.1e}   {(1 - d) * a:22.1f}   {1.0:19.1f}")`;
const outSure = `how sure   says 'real'   push by the formula   push by the usual loss   by a plain distance
       1       1.8e-01               1.8e-01                      0.8                   1.0
       3       1.1e-02               3.3e-02                      3.0                   1.0
      10       3.1e-07               3.1e-06                     10.0                   1.0
      30       2.9e-20               8.6e-19                     30.0                   1.0`;

export default function TooGoodPage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Practitioner"]}
        title={<>When the detective is too good</>}
        intro={<>You&rsquo;d think that a strict teacher is a good teacher. But one who only ever says &ldquo;wrong&rdquo;, with absolute certainty, teaches nothing at all.</>}
      />

      <div className="lesson">
        <h2>Certain, and useless</h2>
        <p>
          At the start, the forger&rsquo;s pictures have nothing in common with real ones. For the detective, it&rsquo;s child&rsquo;s play. After a short training, it says &ldquo;fake&rdquo; with 99.999%. But the forger doesn&rsquo;t need the verdict. It needs the <strong>direction</strong>: which pixel should change so that the verdict gets a tiny bit milder? If the verdict is 0.000 everywhere, however you turn the picture, the slope is 0 as well.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>A detective trains for 1,600 steps against a forger that stands still. How does the lesson that the forger would get develop?</>}
          options={["It gets better and better, like the detective", "It gets smaller and smaller, at least with the original formula", "It stays the same"]}
          nudge="Locked in. The orange line in the lab."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Follow the three lines from left to right. Which one collapses, which one doesn&rsquo;t? Read off how sure the detective is at the right end. What would you use if you had only these three?</>}
          insight={<>The formula as it stands collapses. It peaks at {small(Math.max(...E["the formula as it stands"]))} early on, and by step {big(E.steps[7])} it&rsquo;s down to {small(E["the formula as it stands"][7])}, about {Math.round(Math.max(...E["the formula as it stands"]) / E["the formula as it stands"][7] / 50) * 50} times smaller. By then the detective calls a forgery real only {share(E["says real"][7], 3)} of the time. The usual change grows instead, to {E["the usual change"][7].toFixed(1)}, and moving earth climbs gently to {E["moving earth"][7].toFixed(1)}. With only these three, take one of the last two, never the formula as it stands.</>}
        >
          <WhatForgerHearsLab />
        </LabFrame>

        <Facts
          head={["Steps of the detective", ...E.steps.map((s) => big(s))]}
          nums={E.steps.map((_, i) => i + 1)}
          rows={[["it calls a forgery real with", ...E["says real"].map((v) => small(v))], ["lesson: the formula as it stands", ...E["the formula as it stands"].map(small)], ["lesson: the usual change", ...E["the usual change"].map(small)], ["lesson: moving earth", ...E["moving earth"].map(small)]]}
        />
        <p>Read the first two rows together. While the detective still calls half the forgeries real, the formula gives a lesson of {small(E["the formula as it stands"][0])}. Once it&rsquo;s fooled less than once in a thousand times, the lesson is below 0.002, and it keeps shrinking with every step. The usual change grows about {Math.round(E["the usual change"][7] / E["the usual change"][0])} times over the same steps: it pushes hardest exactly when the detective is surest. Moving earth grows as well, but it levels off: {E["moving earth"][4].toFixed(2)} at step {big(E.steps[4])}, {E["moving earth"][7].toFixed(2)} at step {big(E.steps[7])}.</p>

        <h2>The reason in one line</h2>
        <p>
          You know that the original formula minimises the <Link href={`${R}/what-the-forger-minimises`} style={link}>Jensen&ndash;Shannon divergence</Link>. If real and forged don&rsquo;t overlap, it&rsquo;s log 2, however far apart they lie. A constant has no slope. And with pictures, they practically never overlap: real photos are a thin surface in a space with a million dimensions, forged ones are another. Two thin sheets of paper in a large room hardly touch.
        </p>
        <CodeBlock setup={""} fromScratch={codeSure} />
        <CodeOutput>{outSure}</CodeOutput>
        <p>
          The usual change pushes hard, but look at what happens: the surer the detective, the <em>harder</em> it pushes, with wild and erratic slopes. That&rsquo;s not good either. A distance would push evenly: come closer, by the same amount everywhere. That&rsquo;s the idea of the <Link href={`${R}/moving-earth`} style={link}>page after next</Link>.
        </p>

        <h2>So a weak detective?</h2>
        <p>No. A weak one doesn&rsquo;t notice anything, and the forger learns to please somebody who has no idea. It has to be a little ahead, but not miles. In practice, people do the following:</p>
        <Facts
          head={["Measure", "Effect"]}
          rows={[
            ["use the usual loss, never the formula as it stands", "the forger hears something from the start"],
            ["real pictures count as 0.9 real instead of 1", "the detective never gets quite certain"],
            ["scatter a little noise on real and forged pictures", "the two sheets get thicker and overlap"],
            [<Link key="a" href={`${R}/a-gentle-detective`} style={link}>limit how steep it may be</Link>, "today’s standard"],
            ["both of about the same size, and watch both losses", "if the detective’s loss goes to 0, stop"],
          ]}
        />

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>After 500 steps, the detective&rsquo;s loss is 0.0001, and the pictures are grey noise. What now?</>,
            options: ["Keep training, it will come", "The detective has won too early. Start again, with a gentler detective or smaller steps for it", "Make the detective stronger"],
            answer: 1,
            explain: <>With a loss of practically 0, the forger hears nothing useful any more. It hardly ever recovers from that by itself.</>,
          }]}
        />

        <Backlinks items={[{ label: "Fading gradients", href: "/learn/optimisation/fading-gradients" }, { label: "The game as one formula", href: `${R}/the-formula` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans/by-hand", label: "The game by hand" }} next={{ href: "/learn/gans/one-trick", label: "Stuck on one trick" }} />
    </article>
  );
}
