import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { Backlinks } from "@/components/Backlinks";
import { Practice } from "@/components/Practice";
import { FastRoute } from "@/components/FastRoute";
import { CONVOLUTION_PROBLEMS } from "@/content/images/convolution";

export const metadata = {
  title: "Mixed set — Manifold",
  description:
    "Sixteen problems across the whole track on convolutional networks: shapes and weights, pooling and its lessons, which pictures may be mirrored, narrow passages, gaps, tiny changes, honest splits, and what a skip does to the gradient. Complete solutions.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function MixedSetPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practice"]}
        title={<>Mixed set</>}
        intro={<>Sizes, windows, letters that mustn&rsquo;t be mirrored, a hidden trap in a photo collection. Sixteen problems from the whole track, in no helpful order.</>}
      />

      <div className="lesson">
        <h2>Before you start</h2>
        <p>The two pages by hand had one kind of question each. Here you have to find out first what&rsquo;s being asked. Some of these need no sums at all, only a clear head.</p>

        <FastRoute
          accent={AQUA}
          moves={[
            [<>&ldquo;Which shape comes out?&rdquo;</>, <>Maps: the number of windows. Size: window 3 with padding 1 keeps it, stride 2 halves it.</>],
            [<>&ldquo;How many weights?&rdquo;</>, <><M>{r`(k^2 c_{\text{in}} + 1)\,c_{\text{out}}`}</M>. For the last layer: what comes in, laid out in a row.</>],
            [<>&ldquo;How far does it see?&rdquo;</>, <>1, plus (k &minus; 1) times the distance or the gap, for each layer.</>],
            [<>&ldquo;May I bend it like this?&rdquo;</>, <>Would a person still give it the same label, and could such a picture turn up?</>],
            [<>&ldquo;Is this test honest?&rdquo;</>, <>Same object, same day or same camera on both sides? Then it isn&rsquo;t.</>],
            [<>&ldquo;Two layers without a bend?&rdquo;</>, <>One larger window. Slide one over the other.</>],
          ]}
          heart={[<>Windows make the maps move along. Pooling and data make the answer stay.</>, <>Changes on purpose add up like n, changes by chance like <M>{r`\sqrt n`}</M>.</>]}
          careful={[<>Pooling makes maps smaller, not fewer.</>, <>A stride never changes the number of weights.</>]}
        />

        <h2>Practice</h2>
        <Practice accent={AQUA} problems={CONVOLUTION_PROBLEMS} />

        <Backlinks items={[{ label: "Finding edges by hand", href: `${R}/edges-by-hand` }, { label: "Sizes and weights by hand", href: `${R}/sizes-by-hand` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/playbook", label: "The playbook" }} next={{ href: "/learn/deep-learning-in-practice", label: "Deep learning in practice", lead: "Next track:" }} />
    </article>
  );
}
