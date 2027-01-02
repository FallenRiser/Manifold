import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/secondFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { BendDialLab } from "@/components/labs/BendDialLab";

export const metadata = {
  title: "How much bend is enough? — Manifold",
  description:
    "A network whose activation is 95% straight solves the same task as one with ReLU. Why any bend can be blown up into a full one, what a tiny bend costs, and why a square is a bend you don't want.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/activation-functions";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type P = { score: number; "how large the output gets at 1, 3 and 10 times the distance": number[] };
const B = facts.bend as unknown as { slopes: number[]; score: [number, number, number][]; ReLU: P; "the square": P };
const at = (a: number) => share(B.score[B.slopes.indexOf(a)][0], 1), FAR = "how large the output gets at 1, 3 and 10 times the distance", tell = (v: number) => (v < 100 ? v.toFixed(0) : big(Math.round(v)));

export default function HowMuchBendPage() {
  return (
    <article>
      <LessonHeader
        chips={["Neural networks", "Core idea"]}
        title={<>How much bend is enough?</>}
        intro={<>Without a bend between its layers, a network is one straight line, however deep it is. So how much bend does it need? Less than you can see.</>}
      />

      <div className="lesson">
        <h2>From straight to bent</h2>
        <p>
          You know why there has to be a bend at all: two straight layers, one after the other, are just <Link href="/learn/perceptron-to-mlp/why-non-linearity" style={link}>another straight layer</Link>. But that only says that zero is too little. Let&rsquo;s turn the bend up slowly and see when something happens.
        </p>
        <p>
          The dial is the slope on the left side. For positive numbers the unit does nothing, it passes them on. For negative ones it multiplies them by <M>{r`a`}</M>:
        </p>
        <MathBlock>{r`f(z) = z \ \text{ for } z > 0, \qquad f(z) = a\,z \ \text{ for } z \le 0`}</MathBlock>
        <p>With <M>{r`a = 1`}</M>, that&rsquo;s a straight line. With <M>{r`a = 0`}</M>, it&rsquo;s ReLU. With <M>{r`a = 0.95`}</M>, you&rsquo;d need a ruler to notice anything.</p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>With no bend, the network gets {at(1)} of the two moons right. With ReLU, {at(0)}. What do you get with a = 0.95, which is nearly straight?</>}
          options={["About 87%, hardly better than none", "Something halfway, about 91%", "About 96%, the same as ReLU"]}
          nudge="Locked in. Move the dial in the lab one step at a time."
        />
        <LabFrame
          accent={CORAL}
          tryThis={<>Start on the left, with no bend, and go one step at a time. At which step does the border begin to curl? And does it get better after that?</>}
          insight={<>At 0.99 nothing happens yet: {at(0.99)}. At 0.95 it&rsquo;s suddenly {at(0.95)}, and from 0.9 on nothing improves any more. There&rsquo;s no gentle climb. It&rsquo;s a switch, and it flips long before you can see the bend.</>}
        >
          <BendDialLab />
        </LabFrame>

        <h2>Why a tiny bend is enough</h2>
        <p>
          Because the weights around it can blow it up. Take the output of a slightly bent unit and subtract the straight part. What&rsquo;s left is pure bend, only small. Then make it larger:
        </p>
        <MathBlock>{r`\text{relu}(z) = \frac{f(z) - a\,z}{1 - a}`}</MathBlock>
        <p>
          Try it. For <M>{r`z = 2`}</M> and <M>{r`a = 0.95`}</M>: the unit gives 2, the straight part is 1.9, the difference 0.1, divided by 0.05 makes 2. For <M>{r`z = -2`}</M>: the unit gives &minus;1.9, the straight part is &minus;1.9, the difference 0. That&rsquo;s ReLU, exactly.
        </p>
        <p>
          So every bend contains every other one of this kind. The network only pays with larger weights: 1 / (1 &minus; <M>{r`a`}</M>). For 0.95 that&rsquo;s 20 times, for 0.99 it&rsquo;s 100 times. And weights grow step by step in training. That&rsquo;s why 0.99 was still stuck at the end of these 1,500 steps, although it <em>could</em> have done it.
        </p>
        <Callout color={CORAL} title={<>Two questions that sound like one</>}>
          <em>Can</em> the network express it? Almost any bend will do. <em>Will training find it?</em> That depends on slopes and on the size of the weights. Everything else in this track is about the second question. So whenever you read that one activation is &ldquo;more powerful&rdquo; than another, ask which of the two is meant.
        </Callout>

        <h2>Is there a bend that&rsquo;s wrong?</h2>
        <p>
          A square is certainly bent. So let&rsquo;s use <M>{r`z^2`}</M>. On the two moons it gets {share(B["the square"].score, 1)}, as good as ReLU. Now move the points away from the centre, three times and ten times as far, and see how large the numbers get that come out of the network:
        </p>
        <Facts
          head={["Bend", "Where the data is", "3 times as far out", "10 times as far out"]}
          nums={[1, 2, 3]}
          rows={[["ReLU", ...B.ReLU[FAR].map(tell)], ["the square", ...B["the square"][FAR].map(tell)]]}
        />
        <p>
          With two layers of squares, the output contains <M>{r`x`}</M> to the fourth power. Ten times as far means ten thousand times as much. One strange input is enough to throw the whole thing off, and with more layers it gets worse. ReLU, tanh and all the others in this track grow no faster than a straight line. That&rsquo;s the one property they all share.
        </p>
        <p>
          There&rsquo;s a second reason. Layers of squares can only ever make polynomials of a fixed degree, no matter how wide you build them. Why that isn&rsquo;t enough for every curve is on <Link href="/learn/perceptron-to-mlp/universal-approximation" style={link}>Universal approximation</Link>.
        </p>

        <h2>Where you don&rsquo;t want any bend</h2>
        <p>
          At the very end, if the answer is an ordinary number. A house price or a temperature can be anything, so the last layer stays straight. What else the end of a network can do has <Link href="/learn/activation-functions/outputs-that-keep-a-promise" style={link}>its own page</Link>.
        </p>

        <Quiz
          accent={CORAL}
          questions={[
            { q: "A leaky ReLU has slope 0.9 on the left. Can a network with it draw the same curves as one with ReLU?", options: ["Yes, with weights about 10 times as large", "No, it’s too straight", "Only if it’s 10 times as deep"], answer: 0, explain: "relu(z) = (f(z) − 0.9 z) / 0.1. So two terms and a factor of 10 make a full ReLU out of it." },
            { q: "Your network with a very weak bend learns nothing curved in 1,000 steps. What do you conclude?", options: ["It can’t express the curve", "It may well express it, but the large weights it needs take time", "The data has no curve"], answer: 1, explain: "Expressing and finding are two things. The weak bend must be blown up by large weights, and training only gets there slowly." },
            { q: "Why isn’t the square used as an activation, although it solved the moons?", options: ["It’s too slow to compute", "Its output explodes for inputs a little outside the training data", "It has no slope"], answer: 1, explain: "Each layer squares the size again. A bit further out, the numbers are thousands of times too large, on the way forward and on the way back." },
          ]}
        />
        <Backlinks label="Builds on" items={[{ label: "Why non-linearity is non-negotiable", href: "/learn/perceptron-to-mlp/why-non-linearity" }, { label: "The leaky answers", href: "/learn/activation-functions/the-leaky-answers" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/activation-functions", label: "The curve is a design decision" }} next={{ href: "/learn/activation-functions/the-derivative-is-the-point", label: "The derivative is the point" }} />
    </article>
  );
}
