import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { SHAPE_PROBLEMS } from "@/content/practice/shapes";

export const metadata = {
  title: "Shapes and memory by hand — Manifold",
  description:
    "Working out shapes, weights, bytes, steps and times on paper: four worked examples and fourteen problems with complete solutions. From stretched shapes to the best checkpoint distance, and how many runs a fair comparison needs.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/deep-learning-in-practice";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function ShapesByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Deep learning in practice", "Practice"]}
        title={<>Shapes and memory by hand</>}
        intro={<>Before you rent a card for forty hours, take a pencil for four minutes. Will it fit, how long will it take, and is the batch large enough?</>}
      />

      <div className="lesson">
        <h2>The few numbers you need</h2>
        <p>Nearly everything in practice can be estimated in your head, if you know how many bytes a number has and which things grow with what. An estimate that&rsquo;s off by a factor of 1.5 is fine. It tells you whether you&rsquo;re planning for an hour or for a month.</p>

        <FastRoute
          accent={CORAL}
          moves={[
            [<>&ldquo;Do the shapes fit?&rdquo;</>, <>Below each other, from the right. Equal, or a 1.</>],
            [<>&ldquo;How many weights?&rdquo;</>, <>Plain layer: (in + 1) times out. Table of words: words times size.</>],
            [<>&ldquo;How much memory?&rdquo;</>, <>4 bytes for each number, 2 in 16 bits. With Adam 16 bytes for each weight, then the batch on top.</>],
            [<>&ldquo;How many steps?&rdquo;</>, <>Examples divided by the batch, rounded up. Dropped the last one? Rounded down.</>],
            [<>&ldquo;How much faster?&rdquo;</>, <>Old time over new time. Only the part that got faster shrinks.</>],
            [<>&ldquo;Where must the loss start?&rdquo;</>, <><M>{r`\ln(\text{classes})`}</M>: 2.30 for 10, 4.61 for 100.</>],
          ]}
          heart={[<><M>{r`1\text{ GB} = 10^9`}</M> bytes, so 250 million numbers in 32 bits.</>, <><M>{r`2^{10} = 1024`}</M>, so about a thousand. Then <M>{r`2^{20}`}</M> is about a million and <M>{r`2^{30}`}</M> about a billion.</>]}
          careful={[<>8 bits are 1 byte. 32-bit numbers have 4 bytes, not 32.</>, <>A smaller batch doesn&rsquo;t shrink the weights, the gradients or Adam&rsquo;s notes.</>]}
        />

        <Worked
          n={1} accent={CORAL} verify="3, 4, 5, 60"
          title="Stretched twice"
          technique="line them up from the right"
          given={<>P has the shape (3, 1, 5), Q has the shape (4, 1). What shape has P &times; Q, and how many numbers are in it?</>}
          read={<>Two shapes of different length meet. What&rsquo;s missing on the left counts as 1.</>}
          plan={<>Go through the directions from right to left. In each, take the larger number, if the other one is equal or 1.</>}
          steps={[
            { do: <>Write Q with the missing direction.</>, math: r`Q: (1, 4, 1)` },
            { do: <>Last direction: 5 meets 1.</>, math: r`5` },
            { do: <>Middle direction: 1 meets 4.</>, math: r`4` },
            { do: <>First direction: 3 meets 1.</>, math: r`3` },
            { do: <>The number of entries.</>, math: r`3\cdot 4\cdot 5 = 60` },
          ]}
          answer={<>(3, 4, 5), with 60 numbers.</>}
          check={<>Both tables were stretched, P in the middle, Q at the front and at the end. P had 15 numbers and Q only 4, and 15 &middot; 4 = 60. Every number of P meets every number of Q.</>}
          trap={<>Don&rsquo;t line them up from the left. Then 3 would meet 4, and you&rsquo;d think they don&rsquo;t fit.</>}
        />

        <Worked
          n={2} accent={CORAL} verify="2, 1.5, 3.5"
          title="Does it fit into 4 GB?"
          technique="weights first, then the batch"
          given={<>A network has 125 million weights and is trained with Adam in 32-bit numbers. For the way back, it keeps 24 million numbers for each example. The batch has 16 examples. What do the parts take in gigabytes, and is a card with 4 GB enough?</>}
          read={<>Two kinds of memory: one belongs to the weights, the other to the examples.</>}
          plan={<>16 bytes for each weight. 4 bytes for each kept number, times the batch. Add them up.</>}
          steps={[
            { do: <>Weights, gradients and Adam&rsquo;s two notes.</>, math: r`125\cdot 10^6\cdot 16 = 2\cdot 10^9 = 2\text{ GB}` },
            { do: <>Kept for one example.</>, math: r`24\cdot 10^6\cdot 4 = 96\text{ MB}` },
            { do: <>For 16 of them.</>, math: r`16\cdot 96 = 1536\text{ MB} \approx 1.5\text{ GB}` },
            { do: <>Together.</>, math: r`2 + 1.5 = 3.5\text{ GB}` },
          ]}
          answer={<>2 GB for everything that belongs to the weights and 1.5 GB for the batch. With 3.5 GB, it just about fits.</>}
          check={<>A batch of 32 would need 2 + 3.1 = 5.1 GB, which doesn&rsquo;t fit. In two piles of 16, it does.</>}
        />

        <Worked
          n={3} accent={CORAL} verify="1563, 15630, 52.1"
          title="How long will it take?"
          technique="steps, then seconds"
          given={<>100,000 examples, a batch of 64, 10 rounds, 0.2 seconds for each step. The last, smaller batch is used too. How many steps has a round, how many are there in all, and how many minutes does it take?</>}
          read={<>One step for each batch, whether it&rsquo;s full or not.</>}
          plan={<>Divide and round up, multiply by the rounds, then by the time.</>}
          steps={[
            { do: <>Batches in one round.</>, math: r`100\,000 : 64 = 1562.5 \;\to\; 1563` },
            { do: <>In 10 rounds.</>, math: r`10\cdot 1563 = 15\,630` },
            { do: <>Seconds, and then minutes.</>, math: r`15\,630\cdot 0.2 = 3126\text{ s} = 52.1\text{ min}` },
          ]}
          answer={<>1,563 steps in a round, 15,630 in all, about 52 minutes.</>}
          check={<>Roughly: 100,000 : 64 is about 1,600, times 10 is 16,000, and 5 steps a second make 3,200 seconds. That&rsquo;s enough of an answer to decide whether to wait or go for lunch.</>}
        />

        <Worked
          n={4} accent={CORAL} verify="4, 0.0039"
          title="Rounded to nothing"
          technique="half the distance decides"
          given={<>In bfloat16, the numbers from 1 to 2 are <M>{r`2^{-7}`}</M> apart. Between 512 and 1,024, how far apart are they? And from which step size on does a weight of exactly 1 move, to four decimals?</>}
          read={<>The number of digits is fixed. So larger numbers lie further apart.</>}
          plan={<>The distance grows by the same factor as the number itself. A step counts if it&rsquo;s larger than half the distance.</>}
          steps={[
            { do: <>512 is 2&#8313; times as large as 1, so the distance is too.</>, math: r`2^{-7}\cdot 2^{9} = 2^2 = 4` },
            { do: <>The distance just above 1.</>, math: r`2^{-7} = 0.0078` },
            { do: <>Half of it.</>, math: r`2^{-8} = 0.0039` },
          ]}
          answer={<>4 apart. And a step must be larger than 0.0039.</>}
          check={<>Usual steps are about 0.001 or smaller. They&rsquo;d all be lost. So with bfloat16, too, the weights themselves must be kept in 32 bits.</>}
        />

        <h2>Practice</h2>
        <Practice accent={CORAL} problems={SHAPE_PROBLEMS} />

        <Backlinks items={[{ label: "When it doesn't fit", href: `${R}/when-it-doesnt-fit` }, { label: "Tensors and their shapes", href: `${R}/tensors` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/deep-learning-in-practice/several-cards", label: "Several cards at once" }} next={{ href: "/learn/deep-learning-in-practice/somebody-elses-model", label: "Somebody else's model" }} />
    </article>
  );
}
