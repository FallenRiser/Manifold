import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Facts } from "@/components/textDraw";
import { Practice } from "@/components/Practice";
import { MIXED_OPTIMISERS } from "@/content/optimisation/mixed";

export const metadata = {
  title: "Mixed set: optimisers — Manifold",
  description:
    "Sixteen problems from the whole track in no particular order: edges, speeds, rare features, clipping, schedules, shares and tests. With complete solutions, and a table of clues for afterwards.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function MixedOptimisersPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practice"]}
        title={<>Mixed set: optimisers</>}
        intro={<>Fifteen optimisers, one toolbox, no labels. Nothing here tells you which page a question belongs to. In real life nobody tells you either.</>}
      />

      <div className="lesson">
        <h2>How to use this</h2>
        <ul>
          <li>Before you calculate, say which part of the optimiser the question is about: the slope, the memory, the scale or the pace.</li>
          <li>Look for what cancels. Many of these need three lines and no calculator.</li>
          <li>The solution tells you which page taught it. If you guessed another one, read that solution twice.</li>
        </ul>

        <Practice accent={AMBER} problems={MIXED_OPTIMISERS} title="16 problems, no labels" mixed />

        <h2>If you couldn&rsquo;t tell what a question wanted</h2>
        <p>These signs often give it away:</p>
        <Facts
          head={["What you see", "Try this", "Taught on"]}
          rows={[
            ["a quadratic loss and a step size", "the factor 1 − ηc, to the power of the number of steps", <Link key="1" href={`${R}/step-size`} style={link}>The edge</Link>],
            ["“in the long run”, “settles”", "old value equals new value, then solve", <Link key="2" href={`${R}/momentum-by-hand`} style={link}>Momentum by hand</Link>],
            ["slopes of size 1, counted", "AdaGrad's sum is just the count", <Link key="3" href={`${R}/adaptive-by-hand`} style={link}>Adaptive by hand</Link>],
            ["the same number of layers again and again", "a power, with one step fewer than layers", <Link key="4" href={`${R}/fading-gradients`} style={link}>Gradients that fade</Link>],
            ["clip and mean, both", "watch the order", <Link key="5" href={`${R}/case-wrong-labels`} style={link}>Case 2</Link>],
            ["shares, or a sum of 1", "multiply, then divide by the sum", <Link key="6" href={`${R}/case-shares`} style={link}>Case 3</Link>],
            ["a hundred steps", "take five and look for a pattern", <Link key="7" href={`${R}/only-the-direction`} style={link}>Only the direction</Link>],
          ]}
        />
        <p>
          What you got wrong waits for you under <Link href="/practice" style={link}>Come back</Link>. Try those again in a few days, when you&rsquo;ve forgotten the solutions.
        </p>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/when-not-to", label: "When not to" }} next={{ href: "/learn/text-as-numbers", label: "Text as numbers", lead: "Next track:" }} />
    </article>
  );
}
