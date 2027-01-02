import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { EDGE_PROBLEMS } from "@/content/images/edges";

export const metadata = {
  title: "Finding edges by hand — Manifold",
  description:
    "Windows on rows and small pictures, worked out with a pencil: edges, blurs, padding, strides, and what happens when windows stand on top of each other. Four worked examples, then fourteen problems in three bands with complete solutions.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function EdgesByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practice"]}
        title={<>Finding edges by hand</>}
        intro={<>Lay the window down, multiply, add, move on. After ten of these, a convolutional layer holds no secrets.</>}
      />

      <div className="lesson">
        <h2>The sum, once more</h2>
        <p>Lay the window on the picture. Multiply each weight by the pixel under it, and add everything up. That&rsquo;s one number of the map. Then move on:</p>
        <MathBlock>{r`\text{map}[y, x] = \sum_{i,j} w_{ij}\cdot\text{picture}[y + i,\ x + j]`}</MathBlock>
        <p>On an evenly bright patch with the value c, this is <M>{r`c\cdot\sum w`}</M>. So the <strong>sum of the weights</strong> tells you what a window does with even areas: 0 wipes them out, 1 leaves them as they are.</p>
        <p>In one direction, a window of k pixels fits at <M>{"n - k + 1"}</M> places on a row of n.</p>

        <FastRoute
          accent={AQUA}
          moves={[
            [<>&ldquo;What does the window give here?&rdquo;</>, <>Pixel times weight at the same place. Skip the zeros. Never multiply as matrices.</>],
            [<>&ldquo;What does this window do?&rdquo;</>, <>Add up its weights. 0: it looks for changes. 1: it blurs or sharpens.</>],
            [<>&ldquo;Which edges does it find?&rdquo;</>, <>Weights that differ from left to right find upright edges. From top to bottom: lying ones.</>],
            [<>&ldquo;How many results?&rdquo;</>, <><M>{"n - k + 1"}</M> in each direction, then multiply.</>],
            [<>&ldquo;Two windows one after the other?&rdquo;</>, <>One larger window. Slide the first over the second (with zeros round it) to get its weights.</>],
          ]}
          heart={[<>The picture moves, the map moves with it. The values stay.</>, <>A bias is a threshold: &minus;3 means &ldquo;tell me only above 3&rdquo;.</>]}
          careful={[<>Padding with zeros makes false edges at the rim.</>, <>With a longer step, count the places again: some are skipped.</>]}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1} accent={AQUA} verify="0, 6, 6, 0"
          title="An edge in a row"
          technique="right minus left, place by place"
          given={<>A row of pixels reads 2, 2, 2, 8, 8, 8. The window <M>{r`(-1, 0, 1)`}</M> slides over it. What comes out?</>}
          read={<>One jump from dark to bright, in the middle.</>}
          plan={<>The window subtracts the left pixel from the right one and ignores the middle. It fits at 6 &minus; 3 + 1 = 4 places.</>}
          steps={[
            { do: <>On 2, 2, 2.</>, math: r`-2 + 2 = 0` },
            { do: <>On 2, 2, 8 and on 2, 8, 8: the edge is under the window.</>, math: r`-2 + 8 = 6, \qquad -2 + 8 = 6` },
            { do: <>On 8, 8, 8.</>, math: r`-8 + 8 = 0` },
          ]}
          answer={<>0, 6, 6, 0.</>}
          check={<>6 is the height of the jump. The edge is found twice, because the window is wider than the edge. A window of two pixels would find it once.</>}
        />

        <Worked
          n={2} accent={AQUA} verify="15, 15, 15, 15"
          title="An edge in a picture"
          technique="column sums instead of nine products"
          given={<>A picture has 4 rows, all of them 0, 0, 5, 5. The window has the rows <M>{r`(-1, 0, 1)`}</M>, three times. What are the four results?</>}
          read={<>All rows are the same, so the edge runs from top to bottom.</>}
          plan={<>Each row of the window does the same as in the first example. Work out one row and take it three times.</>}
          steps={[
            { do: <>The left places: columns 0, 0, 5.</>, math: r`3\cdot(5 - 0) = 15` },
            { do: <>The right places: columns 0, 5, 5.</>, math: r`3\cdot(5 - 0) = 15` },
            { do: <>One row further down, nothing changes.</>, math: r`15, \quad 15` },
          ]}
          answer={<>15 at all four places.</>}
          check={<>The picture is so small that the edge is under the window everywhere. Turn the window on its side, and all four results are 0: the rows don&rsquo;t differ.</>}
          trap={<>This isn&rsquo;t a matrix product. The entry at the top left of the window meets the pixel at the top left of the patch, and only that one.</>}
        />

        <Worked
          n={3} accent={AQUA} verify="1, 1, 1, 3"
          title="A blur"
          technique="a mean of nine"
          given={<>A picture of 4 by 4 is black except for a 9 in row 2, column 2, and an 18 in row 4, column 4. The window has nine weights of <M>{r`\tfrac19`}</M>. What are the four results?</>}
          read={<>A window whose weights add up to 1.</>}
          plan={<>Each result is the mean of nine pixels. Find out which of the two bright pixels lies under the window.</>}
          steps={[
            { do: <>Top left, rows and columns 1 to 3: only the 9.</>, math: r`\tfrac99 = 1` },
            { do: <>Top right and bottom left: the 9 is still in there, the 18 isn&rsquo;t.</>, math: r`1, \quad 1` },
            { do: <>Bottom right, rows and columns 2 to 4: both.</>, math: r`\tfrac{9 + 18}9 = 3` },
          ]}
          answer={<>1, 1, 1 and 3.</>}
          check={<>One bright point has become a square of small values. That&rsquo;s what blurring is: every pixel spreads its light over its neighbours.</>}
        />

        <Worked
          n={4} accent={AQUA} verify="2, 3, 3.61"
          title="Two questions about one place"
          technique="combine left-right with top-bottom"
          given={<>A patch is black except for its lowest row, which reads 0, 1, 2. One window subtracts the left column from the right one, the other subtracts the top row from the bottom one. What do the two say? How strong is the edge altogether, by Pythagoras?</>}
          read={<>The patch gets brighter to the right and downwards, so it&rsquo;s a slanted edge.</>}
          plan={<>Each window gives one side of a right-angled triangle.</>}
          steps={[
            { do: <>Right minus left.</>, math: r`(0 + 0 + 2) - (0 + 0 + 0) = 2` },
            { do: <>Bottom minus top.</>, math: r`(0 + 1 + 2) - 0 = 3` },
            { do: <>The strength.</>, math: r`\sqrt{2^2 + 3^2} = \sqrt{13} = 3.61` },
          ]}
          answer={<>2, 3 and 3.61.</>}
          check={<>The arrow (2, 3) points to the lower right, towards the light, a bit more down than right. That&rsquo;s the direction in which the picture gets brighter fastest: a <Link href="/learn/math-foundations/gradients" style={link}>gradient</Link>.</>}
        />

        <h2>Practice</h2>
        <Practice accent={AQUA} problems={EDGE_PROBLEMS} />

        <Backlinks items={[{ label: "A small window that slides", href: `${R}/the-window` }, { label: "Matrix multiplication", href: "/learn/math-foundations/matrix-multiplication" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/the-window", label: "A small window that slides" }} next={{ href: "/learn/convolutional-networks/rim-and-steps", label: "The rim, and bigger steps" }} />
    </article>
  );
}
