import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { ROUND_PROBLEMS } from "@/content/graphs/round";

export const metadata = {
  title: "One round by hand — Manifold",
  description:
    "Message passing with small numbers: means, sums, GCN weights, attention over friends, how far news travels, where repeated averaging ends, colour refinement and neighbour sampling. Four worked examples and fourteen problems with complete solutions.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/networks-on-graphs";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function OneRoundByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Networks on graphs", "Practice"]}
        title={<>One round by hand</>}
        intro={<>Four people, four numbers, one round of asking around. Do it once on paper, and you&rsquo;ll never again be impressed by the formula with the hats and the roots.</>}
      />

      <div className="lesson">
        <h2>The circle of friends for this page</h2>
        <p>
          <strong>Ada</strong> knows Ben, Cem and Dora. Ben and Cem also know each other. Dora knows only Ada. Everybody counts as their own friend as well, as in nearly all networks of this kind. So Ada asks 4 people, Ben and Cem ask 3 each, and Dora asks 2.
        </p>
        <svg viewBox="0 0 420 170" role="img" aria-label="Ada is connected with Ben, Cem and Dora; Ben and Cem are connected" style={{ width: "100%", maxWidth: 440, display: "block", margin: "18px auto" }}>
          {([[200, 85, 70, 35], [200, 85, 70, 135], [200, 85, 350, 85], [70, 35, 70, 135]] as const).map((l, i) => <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke="var(--border-strong)" strokeWidth={3} />)}
          {([["Ada", 200, 85], ["Ben", 70, 35], ["Cem", 70, 135], ["Dora", 350, 85]] as const).map(([n, x, y]) => <g key={n}><circle cx={x} cy={y} r={27} fill={CORAL} /><text x={x} y={y + 5} fontSize={15} fontWeight={700} textAnchor="middle" fill="#111">{n}</text></g>)}
        </svg>

        <FastRoute
          accent={CORAL}
          moves={[
            [<>&ldquo;One round with means&rdquo;</>, <>Own number plus friends&rsquo; numbers, divided by how many that is. Always use the old numbers.</>],
            [<>&ldquo;With what weight in a GCN?&rdquo;</>, <><M>{r`1/\sqrt{d_i d_j}`}</M>, both numbers with self included.</>],
            [<>&ldquo;How far does it see?&rdquo;</>, <>k rounds, k steps.</>],
            [<>&ldquo;How much of a number arrives?&rdquo;</>, <>Along the shortest way: multiply one division for each listener.</>],
            [<>&ldquo;Where does it end?&rdquo;</>, <>On each island: the mean of the starting numbers, weighted with the numbers of friends.</>],
            [<>&ldquo;Can they be told apart?&rdquo;</>, <>Colour refinement: a new colour for each new pair of own colour and bag of friends&rsquo; colours.</>],
          ]}
          heart={[<>The weights belong to the layer, not to the nodes.</>, <>Sum counts, mean sees shares, the largest sees only whether something occurs.</>]}
          careful={[<>Don&rsquo;t forget yourself when you count friends.</>, <>All the new numbers come from the old ones. Never use a number that you&rsquo;ve just worked out in the same round.</>]}
        />

        <Worked
          n={1} accent={CORAL} verify="9/2, 3, 3, 9/2"
          title="One round of means"
          technique="own number and friends, then divide"
          given={<>Ada has 0, Ben 6, Cem 3, Dora 9. What are the numbers after one round of means?</>}
          read={<>Ada asks 4 people, Ben 3, Cem 3, Dora 2.</>}
          plan={<>Go through the people one by one. Always with the old numbers.</>}
          steps={[
            { do: <>Ada: herself and all the others.</>, math: r`(0 + 6 + 3 + 9)/4 = 4.5` },
            { do: <>Ben: himself, Ada, Cem.</>, math: r`(6 + 0 + 3)/3 = 3` },
            { do: <>Cem: himself, Ada, Ben.</>, math: r`(3 + 0 + 6)/3 = 3` },
            { do: <>Dora: herself and Ada.</>, math: r`(9 + 0)/2 = 4.5` },
          ]}
          answer={<>4.5, 3, 3, 4.5.</>}
          check={<>Ben and Cem have the same friends, themselves included. So after one round, they&rsquo;re equal, and they stay that way forever.</>}
        />

        <Worked
          n={2} accent={CORAL} verify="sqrt(2)/4, 0.854"
          title="The fair weights of a GCN"
          technique="divide by the roots of both"
          given={<>With what weight does Dora hear Ada? What does Dora get in a GCN if everybody has a 1 (three decimals)?</>}
          read={<>Self included: Ada 4, Dora 2.</>}
          plan={<>The weight for Ada is 1/&radic;(2 &middot; 4), the one for Dora herself 1/&radic;(2 &middot; 2).</>}
          steps={[
            { do: <>Ada&rsquo;s weight.</>, math: r`\frac{1}{\sqrt{8}} = \frac{\sqrt2}{4} = 0.354` },
            { do: <>Dora&rsquo;s own.</>, math: r`\frac{1}{\sqrt{4}} = 0.5` },
            { do: <>Everybody has a 1, so add up the weights.</>, math: r`0.354 + 0.5 = 0.854` },
          ]}
          answer={<>&radic;2/4, and 0.854.</>}
          check={<>With the mean, it would be exactly 1. In a GCN, the weights of a row don&rsquo;t have to add up to 1. Ada gets 1.18, a little more than the others because she has more friends.</>}
        />

        <Worked
          n={3} accent={CORAL} verify="1/54"
          title="News from the other end"
          technique="one division for each listener"
          given={<>Five people in a row, 1&ndash;2&ndash;3&ndash;4&ndash;5. Number 5 has a 1, everybody else 0. Means with yourself included. How much does number 1 have after four rounds?</>}
          read={<>Four steps apart, four rounds: the news just arrives, by the direct way.</>}
          plan={<>It passes to 4, 3, 2 and 1. Each listener divides by how many people they ask.</>}
          steps={[
            { do: <>Numbers 4, 3 and 2 ask three people each, number 1 asks two.</>, math: r`\tfrac13\cdot\tfrac13\cdot\tfrac13\cdot\tfrac12` },
            { do: <>Multiply.</>, math: r`\tfrac{1}{54}` },
          ]}
          answer={<>1/54, so not even 2%.</>}
          check={<>After three rounds, it would have been exactly 0. And in a graph with ten friends each, it would only be about 1/11&#8308;, a fifteen-thousandth.</>}
        />

        <Worked
          n={4} accent={CORAL} verify="1/3, 1/4, 15/4"
          title="Where does it all end?"
          technique="weights are the numbers of friends"
          given={<>Back to Ada, Ben, Cem and Dora with 0, 6, 3 and 9. They go on taking means forever. With what weight do Ada&rsquo;s and Ben&rsquo;s starting numbers count, and which number does everybody end up at?</>}
          read={<>Friends, self included: 4, 3, 3, 2. Together 12.</>}
          plan={<>Weight = own number of friends divided by all. Then the weighted mean of the starting numbers.</>}
          steps={[
            { do: <>The weights.</>, math: r`\tfrac{4}{12} = \tfrac13,\quad \tfrac{3}{12} = \tfrac14,\quad \tfrac14,\quad \tfrac16` },
            { do: <>The common number at the end.</>, math: r`\tfrac13\cdot 0 + \tfrac14\cdot 6 + \tfrac14\cdot 3 + \tfrac16\cdot 9 = \tfrac{15}{4}` },
          ]}
          answer={<>&#8531;, &frac14;, and 3.75.</>}
          check={<>The ordinary mean would be 4.5. Ada, who had a 0, pulls it down, because she has the most friends. After round one (4.5, 3, 3, 4.5), the same sum still gives &#8531; &middot; 4.5 + &frac14; &middot; 3 + &frac14; &middot; 3 + &#8537; &middot; 4.5 = 3.75.</>}
        />

        <h2>Practice</h2>
        <p>Fourteen problems, easy ones first. Draw the graph each time. It takes ten seconds and prevents most mistakes.</p>
        <Practice accent={CORAL} problems={ROUND_PROBLEMS} />

        <Backlinks items={[{ label: "Asking your neighbours", href: `${R}/asking-neighbours` }, { label: "Matrix multiplication", href: "/learn/math-foundations/matrix-multiplication" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/networks-on-graphs/asking-neighbours", label: "Asking your neighbours" }} next={{ href: "/learn/networks-on-graphs/averaging-fairly", label: "Averaging fairly (GCN)" }} />
    </article>
  );
}
