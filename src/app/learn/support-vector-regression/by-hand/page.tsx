import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { SVR_PROBLEMS } from "@/content/learning/svr";

export const metadata = {
  title: "Support vector regression by hand — Manifold",
  description:
    "The epsilon-insensitive loss, the flattest line inside a tube, the price of sticking out, and predictions from support vectors, with small numbers: four worked examples and twelve problems with complete solutions.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/support-vector-regression";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function SvrByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Regression", "Practice"]}
        title={<>Support vector regression by hand</>}
        intro={<>A free zone, a flat line and a few points that hold it in place. Everything in this method fits on squared paper.</>}
      />

      <div className="lesson">
        <h2>One wish and one rule</h2>
        <p>
          SVR has a <strong>wish</strong>: the line should be as flat as possible. And it has a <strong>rule</strong>: misses up to &epsilon; are free, everything beyond costs C per unit. If you keep the two apart, every problem on this page is a short one.
        </p>
        <MathBlock>{r`\text{cost} = \tfrac12 w^2 + C \sum_i \max\big(0,\ |y_i - \hat y_i| - \varepsilon\big)`}</MathBlock>

        <FastRoute
          accent={BLUE}
          moves={[
            [<>&ldquo;What does this miss cost?&rdquo;</>, <>Take its size, subtract &epsilon;, cut off at 0. Times C if C is given.</>],
            [<>&ldquo;Which points are support vectors?&rdquo;</>, <>Those on the edge of the tube or outside. Whoever is inside can go.</>],
            [<>&ldquo;Which line wins?&rdquo;</>, <>Half the slope squared, plus C times what sticks out. Compare.</>],
            [<>&ldquo;The flattest line with nobody outside&rdquo;</>, <>Go &epsilon; up at the low end and &epsilon; down at the high end. Connect.</>],
            [<>&ldquo;What does the model say?&rdquo;</>, <>Weight times kernel for each support vector, add up, plus b.</>],
          ]}
          heart={[<>The weights of all support vectors add up to 0.</>, <>Between &minus;C and C: on the edge. Exactly &plusmn;C: outside (or just on it). 0: inside.</>]}
          careful={[<>&epsilon; and C have units. Change the unit of the answer, and both change.</>, <>Large C fits closely, small C keeps the line flat.</>]}
        />

        <Worked
          n={1} accent={BLUE} verify="0, 1, 0, 3, 0, 3"
          title="Who pays, and who can go?"
          technique="size, minus the free zone"
          given={<>&epsilon; = 2. Five points miss by 1, &minus;3, 2, 5 and &minus;0.5. What does each one cost? How many of them lie on the edge or outside?</>}
          read={<>Only the size counts. &minus;3 is a miss of 3.</>}
          plan={<>Subtract 2 from each size and cut off at 0. Then count the sizes that are at least 2.</>}
          steps={[
            { do: <>1 and 0.5 are inside the tube.</>, math: r`0,\ 0` },
            { do: <>2 lies exactly on the edge.</>, math: r`2 - 2 = 0` },
            { do: <>3 and 5 stick out.</>, math: r`3 - 2 = 1, \qquad 5 - 2 = 3` },
            { do: <>On the edge or outside: the sizes 3, 2 and 5.</>, math: r`3 \text{ points}` },
          ]}
          answer={<>The costs are 0, 1, 0, 3 and 0. Three points lie on the edge or outside.</>}
          check={<>The point on the edge pays nothing and can still be a support vector: it may be the one that stops the line from getting any flatter.</>}
        />

        <Worked
          n={2} accent={BLUE} verify="1.5, 1"
          title="The flattest line"
          technique="up at the low end, down at the high end"
          given={<>Two points, (0, 0) and (4, 8), and &epsilon; = 1. Nobody may lie outside the tube. What are the slope and the intercept of the flattest line?</>}
          read={<>Through both points, the slope would be 2. There&rsquo;s room of 1 above and below each point.</>}
          plan={<>A flat line climbs little. So start as high as allowed and arrive as low as allowed.</>}
          steps={[
            { do: <>At x = 0 it may be 1 too high.</>, math: r`b = 0 + 1 = 1` },
            { do: <>At x = 4 it may be 1 too low.</>, math: r`4w + b = 8 - 1 = 7` },
            { do: <>Solve for the slope.</>, math: r`w = \frac{7 - 1}{4} = 1.5` },
          ]}
          answer={<>w = 1.5 and b = 1.</>}
          check={<>The heights are 1 and 7, so the misses are 1 and 1. Any flatter line would leave the tube at one of the two ends.</>}
        />

        <Worked
          n={3} accent={BLUE} verify="4.5, 4"
          title="Flat, or faithful?"
          technique="two costs, one sum"
          given={<>C = 2. Line A has slope 3 and leaves nobody outside. Line B has slope 2, and one point sticks out by 1. What does each one cost? Which one wins?</>}
          read={<>A pays only for its slope. B pays for both.</>}
          plan={<>Half the slope squared, plus C times what sticks out.</>}
          steps={[
            { do: <>Line A.</>, math: r`\tfrac12\cdot 3^2 + 2\cdot 0 = 4.5` },
            { do: <>Line B.</>, math: r`\tfrac12\cdot 2^2 + 2\cdot 1 = 4` },
          ]}
          answer={<>4.5 and 4. The flatter line B wins, although one point sticks out.</>}
          check={<>With C = 3, B would cost 2 + 3 = 5 and lose. In between, at C = 2.5, they&rsquo;re equal.</>}
        />

        <Worked
          n={4} accent={BLUE} verify="6.26, 3.74, 5"
          title="Two voices"
          technique="weight times kernel, then b"
          given={<>With the kernel <M>{r`e^{-(x - z)^2}`}</M>, the support vectors are z = 1 with the weight 2 and z = 2 with &minus;2, and b = 5. What does the model say at x = 1, at x = 2 (two decimals each) and at x = 50?</>}
          read={<>The two are 1 apart. At a distance of 1, the kernel gives e<sup>&minus;1</sup> = 0.368.</>}
          plan={<>Ask each support vector how well it&rsquo;s heard at x. Multiply by its weight, add b.</>}
          steps={[
            { do: <>At x = 1: the first is right there, the second 1 away.</>, math: r`2\cdot 1 - 2\cdot 0.368 + 5 = 6.26` },
            { do: <>At x = 2 it&rsquo;s the other way round.</>, math: r`2\cdot 0.368 - 2\cdot 1 + 5 = 3.74` },
            { do: <>At x = 50 nobody is heard.</>, math: r`0 - 0 + 5 = 5` },
          ]}
          answer={<>6.26, 3.74 and 5.</>}
          check={<>The first two answers lie equally far from 5, one above and one below, because the weights are 2 and &minus;2. Added up, the weights give 0, as they must.</>}
        />

        <h2>Practice</h2>
        <p>Twelve problems, easy ones first. Draw the tube as two thin lines. Most answers can then be read off the paper.</p>
        <Practice accent={BLUE} problems={SVR_PROBLEMS} />

        <p>
          How SVR compares with its closest relative on the same data is on <Link href="/learn/kernel-ridge-regression/kernel-ridge-vs-svr-vs-linear" style={link}>Kernel ridge vs SVR vs linear</Link>.
        </p>
        <Backlinks items={[{ label: "The ε-insensitive loss", href: `${R}/the-epsilon-insensitive-loss` }, { label: "The dual & the kernel trick", href: `${R}/the-dual-and-the-kernel-trick` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/support-vector-regression/nu-svr", label: "ν-SVR: controlling the support vectors" }} next={{ href: "/learn/support-vector-regression/what-a-big-table-costs", label: "What a big table costs" }} />
    </article>
  );
}
