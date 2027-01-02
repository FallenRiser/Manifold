import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "What modern ones kept — Manifold",
  description:
    "Which of the old ideas are still in today's networks for pictures and which have gone: patches at the start, split windows, layer norm, fewer bends. What transformers for pictures do differently, and a sensible choice for your own work.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function ModernPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practitioner"]}
        title={<>What modern ones kept</>}
        intro={<>In 2020, transformers began to read pictures, and many wrote the obituary of convolution. Two years later, somebody took an old ResNet, changed ten small things, and was level again.</>}
      />

      <div className="lesson">
        <h2>Ten years in one table</h2>
        <Facts
          head={["Question", "2014", "Today"]}
          rows={[
            ["How does it start?", "windows of 7 or 3, then pooling", "cut the picture into patches of 4 by 4, one vector for each"],
            ["Which windows?", "only 3 by 3", "7 by 7, but one for each map on its own"],
            ["How are maps mixed?", "in the same windows", "separately, with windows of one pixel"],
            ["Which norm?", "batch norm after every layer", "layer norm, once in each block"],
            ["How many bends?", "ReLU after every layer", "one GELU in each block"],
            ["How does it end?", "large plain layers", "the mean of each map, then one small layer"],
            ["Skips?", "not yet", "round every block, without exception"],
          ]}
        />
        <p>
          The network behind the right-hand column is called <strong>ConvNeXt</strong>, from 2022. Its authors took a ResNet-50 and changed one thing after the other, measuring each time. None of the changes was new. Each of them brought a little.
        </p>

        <h2>Compare it with a transformer</h2>
        <p>Look at one block of ConvNeXt, and at one block of a <Link href="/learn/attention-and-transformers/skips-and-norms" style={link}>transformer</Link>:</p>
        <Facts
          head={["", "ConvNeXt", "Transformer"]}
          rows={[["1. look around", "a window of 7 by 7 for each map", "attention: every patch looks at every other"], ["2. think at each place", "windows of one pixel, four times as wide, GELU", "small network, four times as wide, GELU"], ["norm and skip", "yes", "yes"]]}
        />

        <PredictPrompt
          accent={AQUA}
          prompt={<>So what&rsquo;s the real difference between the two?</>}
          options={["The transformer has more weights", "How they look around: fixed weights on near pixels, or weights that depend on the picture, on all of it", "There’s none"]}
          nudge="Locked in. Read on."
        />

        <p>
          It&rsquo;s only the first line. A window has <em>fixed</em> weights and looks at its <em>neighbours</em>. Attention works out its weights <em>anew for each picture</em> and looks <em>everywhere</em>. Everything else has become the same.
        </p>
        <p>
          The two promises, near things belong together and every place is alike, are built into the window. The transformer has to learn them. With a million photos, that&rsquo;s a disadvantage. With three hundred million, it&rsquo;s none any more, and freedom begins to pay. The next track takes that up.
        </p>

        <h2>What has survived everything</h2>
        <ul>
          <li>Maps that get smaller and more numerous on the way up.</li>
          <li><Link href={`${R}/residual`} style={link}>Skips</Link>. Nobody builds deep networks without them any more.</li>
          <li>Looking and mixing as two <Link href={`${R}/light`} style={link}>separate jobs</Link>.</li>
          <li>The mean of each map at the end.</li>
          <li>And the recipe for training, which has improved results as much as all the designs together. It&rsquo;s on the <Link href={`${R}/recipe`} style={link}>next page</Link>.</li>
        </ul>

        <h2>Which one should you take?</h2>
        <Facts
          head={["Your situation", "Take"]}
          rows={[["You want something that works by tonight", "a trained ResNet-50 or ConvNeXt (small), adapted"], ["It has to run on a phone or a camera", "a MobileNet or EfficientNet, trained in advance"], ["Pictures and texts together", "a model trained on both, such as CLIP"], ["8 by 8 pixels, or a sensor grid of your own", "three layers that you build yourself"]]}
        />
        <p>For most jobs, the choice between the first two rows matters less than fifty more hours spent on your pictures and labels.</p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>A paper reports: &ldquo;Our new network beats ResNet-50 by 3 points.&rdquo; What do you check first?</>,
            options: ["The number of layers", "Whether the ResNet was trained with today’s recipe or with the one from 2015", "Who wrote it"],
            answer: 1,
            explain: <>With a modern recipe, the very same ResNet-50 gains about 3 to 4 points. Many &ldquo;better designs&rdquo; were only better trained. It&rsquo;s the <Link href="/learn/optimisation/a-fair-race" style={link}>fair race</Link> once more.</>,
          }]}
        />

        <Backlinks items={[{ label: "Transformer blocks", href: "/learn/attention-and-transformers/skips-and-norms" }, { label: "Residual networks", href: `${R}/residual` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/light", label: "Light networks for phones" }} next={{ href: "/learn/convolutional-networks/recipe", label: "A training recipe" }} />
    </article>
  );
}
