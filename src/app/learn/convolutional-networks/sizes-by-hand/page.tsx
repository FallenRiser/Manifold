import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { SIZE_PROBLEMS } from "@/content/images/sizes";

export const metadata = {
  title: "Sizes and weights by hand — Manifold",
  description:
    "How large is the map, how many weights has the layer, how much work is it, and how much of the picture does a unit see? Four worked examples and fourteen problems in three bands, from one layer to a whole network.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function SizesByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practice"]}
        title={<>Sizes and weights by hand</>}
        intro={<>&ldquo;Expected 512 channels, got 256.&rdquo; Everybody who builds these networks reads that sentence once a week. Unless they can do these sums.</>}
      />

      <div className="lesson">
        <h2>Four formulas</h2>
        <p>The size of a map, for a picture of n, a window of k, padding p and stride s:</p>
        <MathBlock>{r`\text{out} = \left\lfloor\frac{n + 2p - k}{s}\right\rfloor + 1`}</MathBlock>
        <p>The weights of a layer. The size of the picture isn&rsquo;t in it:</p>
        <MathBlock>{r`\text{weights} = (k^2\cdot c_{\text{in}} + 1)\cdot c_{\text{out}}`}</MathBlock>
        <p>The work is the weights without biases, once for every place of the map:</p>
        <MathBlock>{r`\text{multiplications} = k^2\cdot c_{\text{in}}\cdot c_{\text{out}}\cdot \text{out}^2`}</MathBlock>
        <p>And how much of the picture a unit sees. Keep two numbers: the view v and the distance j between neighbours. Both start at 1. For each layer:</p>
        <MathBlock>{r`v \leftarrow v + (k - 1)\cdot j, \qquad j \leftarrow j\cdot s`}</MathBlock>

        <FastRoute
          accent={AQUA}
          moves={[
            [<>&ldquo;Size of the map?&rdquo;</>, <>Window 3 with padding 1 keeps it. Stride 2 or pooling halves it. Everything else: the formula.</>],
            [<>&ldquo;How many weights?&rdquo;</>, <>One window through all maps, plus 1, times the number of windows.</>],
            [<>&ldquo;How much work?&rdquo;</>, <>Weights without biases times the pixels of the map that comes out.</>],
            [<>&ldquo;What does a unit see?&rdquo;</>, <>Add (k &minus; 1) times the distance. Double the distance after each halving.</>],
            [<>&ldquo;Weights of the whole network?&rdquo;</>, <>Write the shape after every layer first. The plain layer at the end needs it.</>],
          ]}
          heart={[<>Pooling has no weights and keeps the number of maps.</>, <>Three windows of 3 see as much as one of 7.</>]}
          careful={[<>A stride changes the size and the work, never the weights.</>, <>The bias is one for each map that comes out, not one for each weight.</>]}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1} accent={AQUA} verify="62, 64, 32"
          title="Three sizes for one picture"
          technique="the formula, three times"
          given={<>A picture of 64 by 64 goes through windows of 3 by 3. How large is the map without padding, with padding 1, and with padding 1 and stride 2?</>}
          read={<>One direction is enough, the other one is the same.</>}
          plan={<>Put the numbers in and round down where a half comes out.</>}
          steps={[
            { do: <>No padding.</>, math: r`64 - 3 + 1 = 62` },
            { do: <>Padding 1.</>, math: r`64 + 2 - 3 + 1 = 64` },
            { do: <>Padding 1 and stride 2.</>, math: r`\left\lfloor\tfrac{63}{2}\right\rfloor + 1 = 31 + 1 = 32` },
          ]}
          answer={<>62, 64 and 32.</>}
          check={<>The two settings that are used all the time: &ldquo;3, 1, 1&rdquo; keeps the size and &ldquo;3, 1, 2&rdquo; halves it.</>}
        />

        <Worked
          n={2} accent={AQUA} verify="896, 3538944"
          title="Few weights, much work"
          technique="one window first"
          given={<>A colour picture of 64 by 64 goes through 32 windows of 3 by 3, with padding that keeps the size. How many weights are there, with biases? How many multiplications does one picture cost?</>}
          read={<>Three maps come in, 32 go out.</>}
          plan={<>Weights of one window, times 32. Then the work: without biases, times the number of places.</>}
          steps={[
            { do: <>One window through three colours, with its bias.</>, math: r`9\cdot 3 + 1 = 28` },
            { do: <>32 of them.</>, math: r`32\cdot 28 = 896` },
            { do: <>The work at one place.</>, math: r`9\cdot 3\cdot 32 = 864` },
            { do: <>At all 64 by 64 places.</>, math: r`864\cdot 4096 = 3\,538\,944` },
          ]}
          answer={<>896 weights, 3.5 million multiplications.</>}
          check={<>Each weight is used 4,096 times. That&rsquo;s the bargain of convolution: little to learn, a lot to work out, and graphics cards are made for the second part.</>}
        />

        <Worked
          n={3} accent={AQUA} verify="5, 10"
          title="What does one unit see?"
          technique="keep the view and the distance"
          given={<>Two layers of 3 by 3 windows. How many pixels in one direction does a unit of the second layer see? Then 2 by 2 pooling and another layer of 3 by 3 follow. How many does a unit of that layer see?</>}
          read={<>All windows move in steps of 1, the pooling in steps of 2.</>}
          plan={<>Go up layer by layer and write down view and distance.</>}
          steps={[
            { do: <>After the two layers.</>, math: r`1 + 2 + 2 = 5, \quad \text{distance } 1` },
            { do: <>Pooling: a window of 2, then the distance doubles.</>, math: r`5 + 1 = 6, \quad \text{distance } 2` },
            { do: <>The last layer.</>, math: r`6 + 2\cdot 2 = 10` },
          ]}
          answer={<>5 pixels, then 10.</>}
          check={<>Trace it back from the top: one unit needs 3 pooled values, these need 6 values below, and those need 6 + 2 + 2 = 10 pixels.</>}
          trap={<>Double the distance <em>after</em> the pooling, not for the pooling itself.</>}
        />

        <Worked
          n={4} accent={AQUA} verify="2572, 59134, 61706"
          title="A whole network from 1998"
          technique="shapes first, then weights"
          given={<>A grey picture of 28 by 28. First 6 windows of 5 by 5 with padding 2, pooling by 2, then 16 windows of 5 by 5 without padding, pooling by 2. Then plain layers with 120, 84 and 10 units. How many weights are in the two convolutional layers, how many in the three plain ones, and how many altogether? (Biases everywhere.)</>}
          read={<>This is nearly LeNet-5, the network that read cheques.</>}
          plan={<>Write down the shape after every step. Then count.</>}
          parts={[
            { title: <>The shapes</>, steps: [
              { do: <>First layer and pooling.</>, math: r`28\to 28\to 14, \quad 6 \text{ maps}` },
              { do: <>Second layer and pooling.</>, math: r`14\to 10\to 5, \quad 16\text{ maps}` },
              { do: <>In one row.</>, math: r`16\cdot 5\cdot 5 = 400` },
            ], so: <>400 numbers go into the first plain layer.</> },
            { title: <>The weights</>, steps: [
              { do: <>Convolutional: one map in, then six.</>, math: r`26\cdot 6 + (25\cdot 6 + 1)\cdot 16 = 156 + 2416 = 2572` },
              { do: <>Plain.</>, math: r`401\cdot 120 + 121\cdot 84 + 85\cdot 10 = 48\,120 + 10\,164 + 850 = 59\,134` },
            ], so: <>Together 61,706.</> },
          ]}
          answer={<>2,572, 59,134 and 61,706.</>}
          check={<>96% of the weights sit in the plain layers. The two layers that do the seeing get by with 4%.</>}
        />

        <h2>Practice</h2>
        <Practice accent={AQUA} problems={SIZE_PROBLEMS} />

        <Backlinks items={[{ label: "The rim, and bigger steps", href: `${R}/rim-and-steps` }, { label: "Counting weights", href: "/learn/architecture-design/parameters-and-cost" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/many-filters", label: "Many filters at once" }} next={{ href: "/learn/convolutional-networks/pooling", label: "Pooling" }} />
    </article>
  );
}
