import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { CONV_ENGINE_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/convFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { FilterMapsLab } from "@/components/labs/FilterMapsLab";

export const metadata = {
  title: "What the filters learned — Manifold",
  description:
    "Looking into a trained network: the eight windows of its first layer before and after training, the map each one makes of a digit, how to tell edge finders from bright-spot finders, and what the deeper layers of large networks look for.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeFilters = `def describe(window):
    left_right = window[:, 2].sum() - window[:, 0].sum()
    top_bottom = window[2].sum() - window[0].sum()
    size = np.abs(window).sum()
    if min(abs(left_right), abs(top_bottom)) > 0.5 * size:
        return "slanted edge"
    if abs(left_right) > 0.5 * size:
        return "upright edge"
    if abs(top_bottom) > 0.5 * size:
        return "lying edge"
    if abs(window.sum()) > 0.6 * size:
        return "bright or dark spot"
    return "mixture"

examples = {"Sobel": [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]],
            "its transpose": [[-1, -2, -1], [0, 0, 0], [1, 2, 1]],
            "blur": [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
            "turned by 45": [[-2, -1, 0], [-1, 0, 1], [0, 1, 2]]}
for name, window in examples.items():
    print(f"{name:14}", describe(np.array(window)))`;
const outFilters = `Sobel          upright edge
its transpose  lying edge
blur           bright or dark spot
turned by 45   slanted edge`;

export default function WhatFiltersLearnedPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Core idea"]}
        title={<>What the filters learned</>}
        intro={<>Nobody told the network to look for edges. We started with random numbers and showed it digits. Open it up, and there they are.</>}
      />

      <div className="lesson">
        <h2>The first layer is easy to read</h2>
        <p>
          The windows of the first layer lie directly on the pixels. So you can look at their weights as if they were little pictures: blue for plus, orange for minus. A window that&rsquo;s orange on the left and blue on the right finds places where it gets brighter from left to right. You know how to read them from the <Link href={`${R}/the-window`} style={link}>photographs</Link>.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>Eight windows of a network that reads digits, all starting as random numbers. What will they look like after training?</>}
          options={["Like small digits", "Like edges, spots and mixtures of them", "Still random, the later layers do the work"]}
          nudge="Locked in. Switch the lab between before and after."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Compare the windows before and after training. Then click through the trained ones with a 1 and with a 7. Which windows answer to upright strokes, and which to the bar of the 7? Is there one that hardly ever says anything?</>}
          insight={<>Before, there are eight squares of random numbers. After, the second one is orange at the top and blue at the bottom: it finds the upper edge of a stroke. The fourth one is the other way round and finds the lower edge. The sixth is blue nearly everywhere and answers to any ink. And the first one never gets above 1, whichever digit you show it. Not every window learns something useful.</>}
        >
          <FilterMapsLab />
        </LabFrame>

        <CodeBlock setup={CONV_ENGINE_SETUP} fromScratch={codeFilters} />
        <CodeOutput>{outFilters}</CodeOutput>
        <p>A few lines are enough to sort simple windows. Real ones are often mixtures, and then it&rsquo;s better to look at the <em>maps</em> they make than at their weights.</p>

        <h2>Deeper down</h2>
        <p>
          The second layer&rsquo;s windows no longer lie on pixels. They go through eight maps, and their weights don&rsquo;t make a picture. To find out what a deep unit looks for, people do something else: they show the network thousands of photos and collect those at which this one unit answers most strongly. In large networks, a clear order shows up:
        </p>
        <Facts
          head={["Layer", "Units answer to"]}
          rows={[["1", "edges, slanted lines, spots of colour"], ["2 to 3", "corners, curves, simple patterns such as stripes and grids"], ["middle", "fur, wheels, letters, eyes"], ["last", "dog faces, whole flowers, crowds"]]}
        />
        <p>
          The first layer looks almost the same in every network, whatever it was trained on, cats or X-rays. That&rsquo;s a remarkable fact, and a useful one. If the first layers are always the same, you needn&rsquo;t learn them again. You can <Link href={`${R}/borrowing`} style={link}>borrow</Link> them.
        </p>

        <h2>Careful with stories</h2>
        <p>
          &ldquo;Unit 143 is the dog detector.&rdquo; Often it also answers to certain carpets. Most units respond to several unrelated things, and most things are spread over many units. The neat picture above is true on average and wrong in detail.
        </p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>In a trained first layer, you find two windows that are exact opposites: blue where the other one is orange. Is one of them superfluous?</>,
            options: ["Yes, delete it", "No, after ReLU each of them sees only one direction of the change", "Yes, but it does no harm"],
            answer: 1,
            explain: <>One answers to dark-to-bright, the other to bright-to-dark. ReLU cuts off everything negative, so a single window can&rsquo;t report both. Such pairs are common.</>,
          }]}
        />

        <Backlinks items={[{ label: "Many filters at once", href: `${R}/many-filters` }, { label: "Hidden units are features", href: "/learn/perceptron-to-mlp/hidden-units-are-features" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/two-in-one", label: "Two pictures in one" }} next={{ href: "/learn/convolutional-networks/where-it-looks", label: "Where is it looking?" }} />
    </article>
  );
}
