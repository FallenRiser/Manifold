import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { BOX_PROBLEMS } from "@/content/images/boxes";

export const metadata = {
  title: "Boxes by hand — Manifold",
  description:
    "Intersection over union, non-max suppression, average precision, decoding a grid cell, Dice and the focal loss with small numbers: four worked examples and fourteen problems with complete solutions.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function BoxesByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Practice"]}
        title={<>Boxes by hand</>}
        intro={<>Squared paper, two boxes, a sorted list. Everything that a detector gets judged by can be worked out with a pencil.</>}
      />

      <div className="lesson">
        <h2>Four small sums</h2>
        <p>
          A box is four numbers: <strong>left, top, right, bottom</strong>. The y-axis points downwards, as always with pictures, so &ldquo;bottom&rdquo; is the larger number. With that, there are only four kinds of sums on this page: overlap, tidying up, scoring a list, and reading a box out of the network&rsquo;s answer.
        </p>

        <FastRoute
          accent={AQUA}
          moves={[
            [<>&ldquo;How well do they agree?&rdquo;</>, <>Width of the common part: smaller right edge minus larger left edge. The same for the height. Cut off at 0, multiply. Then common : (area + area &minus; common).</>],
            [<>&ldquo;Same size, only shifted&rdquo;</>, <>Common share s of one box, then s/(2 &minus; s).</>],
            [<>&ldquo;Which boxes stay?&rdquo;</>, <>Sort by certainty. The first one stays, throw out whoever overlaps it by more than the limit, go on with the next.</>],
            [<>&ldquo;Average precision&rdquo;</>, <>For each hit: 1/(number of things) times the best precision from there on. Add up.</>],
            [<>&ldquo;Where&rsquo;s the box?&rdquo;</>, <>(Column + &frac12;, row + &frac12;) times the size of a place, plus the shift. Size: typical size times e to the power of the answer.</>],
          ]}
          heart={[<>IoU above &frac12; needs two thirds of each box in common, if they&rsquo;re equally large.</>, <>Dice = 2 IoU/(1 + IoU).</>]}
          careful={[<>Cut off negative widths <em>before</em> multiplying.</>, <>Column belongs to x, row belongs to y.</>, <>A box that has been thrown out doesn&rsquo;t throw anybody out.</>]}
        />

        <Worked
          n={1} accent={AQUA} verify="24, 72, 0.333"
          title="Two boxes on squared paper"
          technique="common, divided by covered"
          given={<>A = (2, 2, 10, 8) and B = (4, 4, 12, 10). How large are the common and the covered area? What&rsquo;s the IoU (three decimals)?</>}
          read={<>Both are 8 wide and 6 high, so 48 squares each.</>}
          plan={<>The common box first. Then subtract it once from the sum of the areas.</>}
          steps={[
            { do: <>Width: smaller right edge minus larger left edge.</>, math: r`10 - 4 = 6` },
            { do: <>Height: smaller bottom minus larger top.</>, math: r`8 - 4 = 4` },
            { do: <>Common and covered.</>, math: r`6\cdot 4 = 24, \qquad 48 + 48 - 24 = 72` },
            { do: <>The score.</>, math: r`24/72 = 0.333` },
          ]}
          answer={<>24, 72, and 0.333.</>}
          check={<>The common share of one box is s = 24/48 = &frac12;, and s/(2 &minus; s) = 0.5/1.5 = &#8531;. The same.</>}
        />

        <Worked
          n={2} accent={AQUA} verify="0.62, 0.23, 2"
          title="Who has to go?"
          technique="the surest first"
          given={<>P = (0, 0, 8, 8) with 0.95, Q = (1, 1, 9, 9) with 0.90, S = (5, 0, 13, 8) with 0.85. How much do P and Q overlap, and P and S (two decimals)? How many boxes stay with a limit of 0.5?</>}
          read={<>Three boxes of 64 squares each.</>}
          plan={<>P is the surest one, so compare the others with P. Then see who&rsquo;s left.</>}
          steps={[
            { do: <>P and Q: 7 by 7 squares in common.</>, math: r`\frac{49}{128 - 49} = 0.62` },
            { do: <>P and S: 3 by 8 squares in common.</>, math: r`\frac{24}{128 - 24} = 0.23` },
            { do: <>Q is above 0.5 and goes. S stays.</>, math: r`P,\ S: \text{ two boxes}` },
          ]}
          answer={<>0.62, 0.23, and two boxes stay.</>}
          check={<>Q and S don&rsquo;t have to be compared any more: Q is gone. If there really had been a third thing at Q, it would now be missing.</>}
        />

        <Worked
          n={3} accent={AQUA} verify="0.55"
          title="A score for a whole list"
          technique="one fifth for each hit"
          given={<>Five reports, the surest first: right, right, wrong, right, wrong. There are five things. What&rsquo;s the average precision?</>}
          read={<>Three hits, at places 1, 2 and 4. Two things are never found.</>}
          plan={<>Precision after each report, then the best from there on, then add up over the hits.</>}
          steps={[
            { do: <>Precision after each report.</>, math: r`1,\ 1,\ \tfrac23,\ \tfrac34,\ \tfrac35` },
            { do: <>The best from there on, at the three hits.</>, math: r`1,\ 1,\ \tfrac34` },
            { do: <>Each hit counts one fifth.</>, math: r`\tfrac15\big(1 + 1 + \tfrac34\big) = 0.55` },
          ]}
          answer={<>0.55.</>}
          check={<>At most, 3/5 = 0.6 was possible, because two things are missing. The false alarm in between has cost 0.05.</>}
        />

        <Worked
          n={4} accent={AQUA} verify="18, 10, 0.405"
          title="Read a box, and write one down"
          technique="place, shift, logarithm"
          given={<>Each place of the map stands for 4 by 4 pixels. The place in row 2, column 4 (counted from 0) reports the shift (0, 0). Where&rsquo;s the middle of its box? It&rsquo;s to report a thing that&rsquo;s 15 pixels wide, with a typical width of 10. Which number must it give for the width (three decimals)?</>}
          read={<>Row 2, column 4: x comes from the column, y from the row.</>}
          plan={<>Middle of the place = (number + &frac12;) times 4. The width is the logarithm of the ratio.</>}
          steps={[
            { do: <>x from the column.</>, math: r`(4 + \tfrac12)\cdot 4 = 18` },
            { do: <>y from the row.</>, math: r`(2 + \tfrac12)\cdot 4 = 10` },
            { do: <>The width.</>, math: r`\ln\frac{15}{10} = 0.405` },
          ]}
          answer={<>The middle is at (18, 10), and the width is reported as 0.405.</>}
          check={<>Backwards: 10 &middot; e<sup>0.405</sup> = 15. A thing with the typical width would be reported as 0.</>}
        />

        <h2>Practice</h2>
        <p>Fourteen problems, easy ones first. Draw the boxes. It&rsquo;s quicker than imagining them.</p>
        <Practice accent={AQUA} problems={BOX_PROBLEMS} />

        <Backlinks items={[{ label: "How well do two boxes agree?", href: `${R}/iou` }, { label: "Scoring a detector", href: `${R}/scoring` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/follow-through-the-film", label: "Follow it through the film" }} next={{ href: "/learn/seeing-more/every-pixel", label: "A label for every pixel" }} />
    </article>
  );
}
