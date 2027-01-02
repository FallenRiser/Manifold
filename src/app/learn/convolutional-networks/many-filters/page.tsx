import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PIXEL_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { LayersLightLab } from "@/components/labs/LayersLightLab";

export const metadata = {
  title: "Many filters at once — Manifold",
  description:
    "Each window makes one map, and the next layer's windows go through all the maps at the same time. How corners come out of edges and digits out of corners, how many weights that takes, and a network in which you can draw and watch every map light up.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeLayers = `rng = np.random.default_rng(0)

def layer(maps, windows):
    "maps: (channels in, rows, columns).  windows: (maps out, channels in, 3, 3)"
    padded = np.pad(maps, ((0, 0), (1, 1), (1, 1)))
    rows, columns = maps.shape[1:]
    out = np.zeros((len(windows), rows, columns))
    for f, window in enumerate(windows):
        for y in range(rows):
            for x in range(columns):
                patch = padded[:, y:y + 3, x:x + 3]          # through ALL maps that come in
                out[f, y, x] = (patch * window).sum()
    return np.maximum(0, out)                                # ReLU

picture = on_canvas(test_x[:1], rng)[0]
first = rng.normal(size=(8, 1, 3, 3))                        # 8 windows for 1 map
second = rng.normal(size=(16, 8, 3, 3))                      # 16 windows for 8 maps

a = layer(picture, first)
b = layer(a, second)
print("picture", picture.shape, "-> layer 1", a.shape, "-> layer 2", b.shape)
print("weights:", first.size + 8, "and", second.size + 16, "with biases")`;
const outLayers = `picture (1, 16, 16) -> layer 1 (8, 16, 16) -> layer 2 (16, 16, 16)
weights: 80 and 1168 with biases`;

export default function ManyFiltersPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Core idea"]}
        title={<>Many filters at once</>}
        intro={<>One window finds upright edges. But a face isn&rsquo;t made of upright edges alone. So send eight windows, or sixty-four, and let the next layer make sense of what they report.</>}
      />

      <div className="lesson">
        <h2>One window, one map</h2>
        <p>
          A window asks one question at every place. The answers make one map. If you want to ask sixteen questions, take sixteen windows. You get sixteen maps, all of the same size, lying on top of each other like the colours of a photograph. They&rsquo;re also called <strong>channels</strong>.
        </p>

        <h2>The next layer looks through all of them</h2>
        <p>
          Here comes the step that makes the whole thing powerful. A window in the second layer is 3 by 3 pixels wide, but it goes <strong>through all maps</strong> of the first layer at once. With 8 maps, it has 8 times 9 weights. So it can ask: &ldquo;is there an upright edge here <em>and</em> a lying edge just below it?&rdquo; That&rsquo;s a corner.
        </p>
        <MathBlock>{String.raw`\text{weights of a layer} = (\,k\cdot k\cdot \underbrace{c_{\text{in}}}_{\text{maps in}} + 1\,)\cdot \underbrace{c_{\text{out}}}_{\text{maps out}}`}</MathBlock>
        <p>
          The third layer then puts corners and strokes together. So from layer to layer, the questions get larger and more complicated: edges, corners, loops, digits. Nobody plans that. It comes out because each layer can only build on what the one below reports.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>The first layer has 8 windows on a grey picture, the second has 16, all of 3 by 3. Which layer has more weights?</>}
          options={["The first, it sees the picture", "The second, about twice as many", "The second, more than ten times as many"]}
          nudge="Locked in. The code below counts them."
        />

        <LabFrame
          accent={AQUA}
          tryThis={<>Draw a 7 and look at the first row of maps. Which ones answer to its bar, which to its slanted stroke? Then draw a 1 next to it in your mind: which maps go dark? Rub everything out and draw something that isn&rsquo;t a digit.</>}
          insight={<>In layer 1, some maps light up along lying strokes and others along upright ones. In layer 2, the bright spots are fewer and sit at special places, such as corners and ends. And for a scribble, the network still names a digit, often with great confidence. It has no way of saying &ldquo;none of these&rdquo;.</>}
        >
          <LayersLightLab />
        </LabFrame>

        <CodeBlock setup={PIXEL_SETUP} fromScratch={codeLayers} />
        <CodeOutput>{outLayers}</CodeOutput>
        <p>
          80 weights in the first layer and 1,168 in the second. The number grows with the <em>product</em> of maps in and maps out. That&rsquo;s where the weights of large networks are, and later pages are about ways to save them.
        </p>

        <h2>The usual shape</h2>
        <p>
          Nearly all networks for pictures follow the same pattern: the maps get <strong>smaller</strong>, and there are <strong>more</strong> of them. At the start, 3 maps of 224 by 224: exact places, simple content. At the end, 512 maps of 7 by 7: rough places, rich content. &ldquo;Where&rdquo; is traded for &ldquo;what&rdquo;.
        </p>
        <Facts
          head={["Layer", "Maps", "Size", "Numbers", "What a map might mean"]}
          nums={[1, 3]}
          rows={[["the photo", "3", "224 × 224", "150,528", "red, green, blue"], ["early", "64", "112 × 112", "802,816", "an edge, a colour"], ["middle", "256", "28 × 28", "200,704", "an eye, a wheel"], ["late", "512", "7 × 7", "25,088", "a face, a car"]]}
        />

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>A layer turns 64 maps into 128. How many weights has <em>one</em> of its windows of 3 by 3, with its bias?</>,
            options: ["10", "577", "73,856"],
            answer: 1,
            explain: <>9 for each of the 64 maps that come in, plus one bias. There are 128 such windows, so the layer has 73,856.</>,
          }]}
        />

        <Backlinks items={[{ label: "Hidden units are features", href: "/learn/perceptron-to-mlp/hidden-units-are-features" }, { label: "A small window that slides", href: `${R}/the-window` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/rim-and-steps", label: "The rim, and bigger steps" }} next={{ href: "/learn/convolutional-networks/sizes-by-hand", label: "Sizes and weights by hand" }} />
    </article>
  );
}
