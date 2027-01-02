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
import { PastEdgeLab } from "@/components/labs/PastEdgeLab";

export const metadata = {
  title: "Past the edge of the data — Manifold",
  description:
    "The same support vector regression with five kernels, all nearly perfect where they learned. Beyond that, one goes back to a constant, one shoots off, and one says that faster cars stop sooner. What each kernel believes about places it has never seen.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/support-vector-regression";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type K = { inside: number; "at 130": number; "at 160": number; b: number };
const E = facts.edge as unknown as { kernels: Record<string, K>; "true at": [number, number, number] };
const wide = E.kernels["rbf, wide"], narrow = E.kernels["rbf, narrow"], six = E.kernels["polynomial, degree 6"], two = E.kernels["polynomial, degree 2"], real = E["true at"];

export default function PastEdgePage() {
  return (
    <article>
      <LessonHeader
        chips={["Regression", "Practitioner"]}
        title={<>Past the edge of the data</>}
        intro={<>A model has learned braking distances from 20 to 100 km/h, almost perfectly. You ask it about 160. What it says could kill somebody.</>}
      />

      <div className="lesson">
        <h2>The kernel is what the model believes</h2>
        <p>
          SVR works with the same kernels as every other kernel method: straight line, polynomial, RBF. What each of them can draw, and how to choose one, is on <Link href="/learn/kernel-ridge-regression/choosing-the-kernel" style={link}>Choosing the kernel</Link>. All that is about the space <em>between</em> your points.
        </p>
        <p>
          But what does the model say where it has no points at all? The data can&rsquo;t answer that. So the kernel does.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>The usual kernel, RBF, learned from 60 braking tests between 20 and 100 km/h. A car at 160 km/h really needs {Math.round(real[2])} metres. What does the model say?</>}
          options={["About 170 metres, a bit too little", "About 54 metres, less than at 100 km/h", "Something absurd like 4,000 metres"]}
          nudge="Locked in. Take the wide RBF in the lab and drive faster."
        />
        <LabFrame
          accent={BLUE}
          tryThis={<>Set the speed to 100 and go through all five kernels. They agree. Now set it to 130, then to 160, and go through them again.</>}
          insight={<>Between 20 and 100 km/h, they all miss by less than 3 metres. At 160 they say {Math.round(wide["at 160"])}, {Math.round(narrow["at 160"])}, {Math.round(two["at 160"])} and {big(Math.round(six["at 160"]))} metres, and the straight line {Math.round(E.kernels["straight line"]["at 160"])}. The data couldn&rsquo;t tell you which one to trust. Physics can.</>}
        >
          <PastEdgeLab />
        </LabFrame>

        <h2>Why RBF gives up</h2>
        <p>
          An RBF model is a sum of voices. Every support vector says something, and you hear it the more quietly the further away you are:
        </p>
        <MathBlock>{r`\hat y(x) = \sum_i \beta_i\, e^{-\gamma (x - x_i)^2} + b`}</MathBlock>
        <p>
          Far away from all of them, every voice has faded to 0. What&rsquo;s left is <M>{r`b`}</M>, one fixed number. For the narrow kernel here, that&rsquo;s {narrow.b.toFixed(0)} metres, close to the average of what it has seen. The wide one gets there too, only later. On its way back it passes through a region where a faster car stops sooner.
        </p>
        <p>
          The polynomial has the opposite problem. Its terms never fade, they grow. With degree 6, tiny wobbles inside the data become mountains outside.
        </p>

        <h2>What each one says about the unknown</h2>
        <Facts
          head={["Kernel", "Typical miss, 20 to 100", "At 130 km/h", "At 160 km/h", "It believes"]}
          nums={[1, 2, 3]}
          rows={[
            ...([["straight line", "it goes on as before"], ["polynomial, degree 2", "it grows with the square"], ["polynomial, degree 6", "whatever happened at the edge gets wilder"], ["rbf, wide", "nothing I haven’t seen exists"], ["rbf, narrow", "the same, only sooner"]] as const).map(([k, t]) => [k, `${E.kernels[k].inside.toFixed(1)} m`, `${Math.round(E.kernels[k]["at 130"])} m`, `${big(Math.round(E.kernels[k]["at 160"]))} m`, t]),
            [<strong key="t">really</strong>, "", <strong key="a">{Math.round(real[1])} m</strong>, <strong key="b">{Math.round(real[2])} m</strong>, ""],
          ]}
        />
        <p>
          Degree 2 is right out there, too. That isn&rsquo;t luck, and it isn&rsquo;t skill of the model either. Whoever chose it knew that a car&rsquo;s energy grows with the square of its speed.
        </p>

        <h2>So what do you do?</h2>
        <ol>
          <li><strong>Remember the range.</strong> Store the smallest and largest value of each column with the model. If a new row lies outside, say so instead of answering.</li>
          <li><strong>With several columns, check combinations.</strong> 30 rooms and 40 square metres can each be ordinary, and together they&rsquo;re impossible. The distance to the nearest training row is a simple alarm.</li>
          <li><strong>If you must go beyond, use what you know.</strong> A law of physics, a steady growth, a limit. Put it into the kernel or into the columns. Validation can&rsquo;t choose it for you, because it only ever scores places you&rsquo;ve seen.</li>
        </ol>
        <Callout color={BLUE} title={<>It isn&rsquo;t only SVR</>}>
          Kernel ridge with RBF does the same. A <Link href="/learn/random-forests/limits-of-forests" style={link}>random forest</Link> goes on with its last value for ever. A ReLU network continues in a straight line. Each model has its own way of making things up, and none of them warns you.
        </Callout>

        <Quiz
          accent={BLUE}
          questions={[
            { q: "An RBF model learned house prices for flats from 30 to 120 m². What will it say for 1,000 m²?", options: ["A very high price", "About its constant b, something like an ordinary price", "An error"], answer: 1, explain: "All support vectors are far away, so none of them is heard. The answer is b, however large the flat gets." },
            { q: "Five kernels have the same validation error. Does it matter which one you take?", options: ["No, equal is equal", "Yes, if new rows may lie outside the training range", "Only the time matters"], answer: 1, explain: "Validation rows come from the same range as the training rows. Beyond it, the five may say completely different things, and the validation can’t show you." },
            { q: "Why did the polynomial of degree 2 get 160 km/h right?", options: ["It has the fewest support vectors", "Braking distance really is a square law, so the kernel’s belief matched the world", "Low degrees are always safe"], answer: 1, explain: "The straight line has an even lower degree and was far off. What counts is that the form of the kernel fits how things really work." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "Choosing the kernel", href: "/learn/kernel-ridge-regression/choosing-the-kernel" }, { label: "Drift & monitoring", href: "/learn/data-workflow/drift-and-monitoring" }]} />
      </div>

      <Backlinks label="On the same subject" items={[{ label: "Kernels you'll actually use (SVM)", href: "/learn/support-vector-machines/kernels-you-will-actually-use" }]} />

      <PrevNext prev={{ href: "/learn/support-vector-regression/solving-the-qp-smo", label: "Solving the QP: SMO" }} next={{ href: "/learn/support-vector-regression/hyperparameters-c-epsilon-gamma", label: "Hyperparameters: C, ε, γ" }} />
    </article>
  );
}
