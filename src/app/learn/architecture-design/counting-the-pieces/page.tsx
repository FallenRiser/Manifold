import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import facts from "@/data/secondFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { FoldLab } from "@/components/labs/FoldLab";

export const metadata = {
  title: "Counting the pieces — Manifold",
  description:
    "One ReLU unit bends a line once, so a single layer adds pieces one at a time. Stacked layers fold the line and double them. The exact construction, the numbers, and why trained networks hardly ever use it.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/architecture-design";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type T = { best: [number, number]; middle: [number, number]; weights: number };
const P = facts.pieces as unknown as { start: Record<string, [number, number, number, number]>; trained: Record<string, T>; "flat line": number };
const codeFold = `import numpy as np

def relu(z):
    return np.maximum(0, z)

def fold(x):                       # one layer with two units
    return 2 * relu(x) - 4 * relu(x - 0.5)

x = np.linspace(0, 1, 4097)
y = x
for layer in range(1, 8):
    y = fold(y)
    turns = (np.diff(np.sign(np.diff(y))) != 0).sum()
    print(f"{layer} layers, {2 * layer:2} units: {turns + 1:3} pieces")`;
const outFold = `1 layers,  2 units:   2 pieces
2 layers,  4 units:   4 pieces
3 layers,  6 units:   8 pieces
4 layers,  8 units:  16 pieces
5 layers, 10 units:  32 pieces
6 layers, 12 units:  64 pieces
7 layers, 14 units: 128 pieces`;

export default function CountingPiecesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Neural networks", "Core idea"]}
        title={<>Counting the pieces</>}
        intro={<>A ReLU network draws nothing but straight pieces. So count them. How many can you get out of 14 units: 15, or 128?</>}
      />

      <div className="lesson">
        <h2>Every unit bends the line once</h2>
        <p>
          Take a network with one input, one hidden layer and ReLU. Each hidden unit is zero up to some point and then goes up or down in a straight line. So each unit adds <strong>one corner</strong>. Add up <M>{r`m`}</M> of them, and you get at most <M>{r`m`}</M> corners, or <M>{r`m + 1`}</M> straight pieces.
        </p>
        <p>
          That&rsquo;s why a wide enough layer can follow any curve you like: with enough short straight pieces, everything looks smooth. The famous theorem that says so, and the four things it doesn&rsquo;t say, are on <Link href="/learn/perceptron-to-mlp/universal-approximation" style={link}>Universal approximation</Link>. Here we ask for the price. Width buys pieces <em>one at a time</em>.
        </p>

        <h2>Two layers can fold</h2>
        <p>Now use only two units, with these weights:</p>
        <MathBlock>{r`\text{fold}(x) = 2\,\text{relu}(x) - 4\,\text{relu}(x - \tfrac12)`}</MathBlock>
        <p>
          Go through it from 0 to 1. Up to one half only the first unit is awake, and the line rises to 1. From there the second one pulls it down, twice as strongly, and at 1 it&rsquo;s back at 0. One fold, two pieces.
        </p>
        <p>
          And now feed the result into the same two units again. The way up is folded, <em>and</em> the way down is folded. Two pieces become four. Once more: eight.
        </p>
        <PredictPrompt
          accent={CORAL}
          prompt={<>Seven such layers have 14 units. How many units does a single layer need to draw the same zigzag?</>}
          options={["14 as well", "About 50", "127"]}
          nudge="Locked in. In the lab, set the first slider to 7 and see how far you must push the second."
        />
        <LabFrame
          accent={CORAL}
          tryThis={<>Add layers with the first slider and watch the pieces. Then try to follow the zigzag with the single wide layer. For how many layers is the wide one still cheaper or equal?</>}
          insight={<>With one layer or two, there&rsquo;s nothing to gain: 2 units against 1, 4 against 3. With three it&rsquo;s 6 against 7, with seven 14 against 127. Width adds, depth doubles.</>}
        >
          <FoldLab />
        </LabFrame>
        <CodeBlock fromScratch={codeFold} />
        <CodeOutput>{outFold}</CodeOutput>
        <Callout color={CORAL} title={<>A famous example that doesn&rsquo;t hold</>}>
          You&rsquo;ll often read that a single layer needs <M>{r`2^n`}</M> units to tell whether the number of ones among <M>{r`n`}</M> bits is odd. It doesn&rsquo;t. Add up the bits first, which one layer does for free. Then you need a zigzag in that sum, and it has only <M>{r`n`}</M> pieces. So <M>{r`n`}</M> units are enough. The zigzag on this page is the example that holds: there, the number of pieces itself explodes.
        </Callout>

        <h2>Do real networks fold?</h2>
        <p>
          The construction needs exactly the right weights. So let&rsquo;s look at ordinary ones. I took 64 units, stacked them in four ways, gave them random starting weights and counted the pieces along a line, 40 times each:
        </p>
        <Facts
          head={["64 units arranged as", "Pieces at the start, on average", "From – to"]}
          nums={[1]}
          rows={Object.entries(P.start).map(([k, v]) => [k === "64" ? "one layer of 64" : k === "32 x 32" ? "2 layers of 32" : k === "16 x 16 x 16 x 16" ? "4 layers of 16" : "8 layers of 8", v[0].toFixed(0), `${v[1]} – ${v[2]}`])}
        />
        <p>
          The opposite of what you&rsquo;d expect. The deepest one draws the fewest pieces. With random weights, most of its folds fall outside the picture, or they lie on top of each other. The 2<sup>8</sup> pieces are possible, and nothing leads there by itself.
        </p>
        <p>
          And training? I asked three networks to learn the zigzag with 16 pieces, five starts each. A flat line in the middle misses it by {P["flat line"].toFixed(2)} on average (as RMSE). Eight units with the right weights draw it perfectly.
        </p>
        <Facts
          head={["Network", "Weights", "Best of five misses by", "Its pieces"]}
          nums={[1, 2, 3]}
          rows={Object.entries(P.trained).map(([k, v]) => [k === "64" ? "one layer of 64" : k === "16 x 16" ? "2 layers of 16" : "3 layers of 10", v.weights, v.best[0].toFixed(2), v.best[1]])}
        />
        <p>
          None of them finds it. They have pieces enough, and don&rsquo;t put them in the right places. A zigzag that swings this fast gives the gradient hardly any hint about which way to go.
        </p>
        <Callout color={CORAL} title={<>What to take from it</>}>
          &ldquo;Depth can express more&rdquo; is true and tells you little about your network. What counts is whether your data is built in steps, so that each layer has something to add to the last. That&rsquo;s the subject of <Link href="/learn/architecture-design/composition-and-hierarchy" style={link}>Composition and feature hierarchy</Link>.
        </Callout>

        <Quiz
          accent={CORAL}
          questions={[
            { q: "One input, one hidden layer with 10 ReLU units. How many straight pieces can the output have at most?", options: ["10", "11", "1,024"], answer: 1, explain: "Each unit adds one corner. 10 corners cut the line into 11 pieces." },
            { q: "Why does the second fold double the pieces instead of adding two?", options: ["It has more weights", "It folds everything the first layer has already drawn, on the way up and on the way down", "Because ReLU is not linear"], answer: 1, explain: "The second layer doesn’t see x, it sees the folded line. That line passes through one half twice, once going up and once coming down. So its corner appears twice." },
            { q: "A colleague says: “We need more expressive power, let’s go from 3 to 12 layers.” What’s the best reply?", options: ["Good idea, the pieces double with each layer", "They can double, but trained networks rarely do that. Does our 3-layer network fit the training data?", "Depth never helps"], answer: 1, explain: "If the small network already fits the training data, expressive power isn’t what’s missing. And with ordinary weights, a deeper stack of the same size even draws fewer pieces." },
          ]}
        />
        <Backlinks label="Builds on" items={[{ label: "Universal approximation", href: "/learn/perceptron-to-mlp/universal-approximation" }, { label: "The other half: what a transformer block can compute", href: "/learn/attention-and-transformers/the-other-half" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/architecture-design/what-width-buys", label: "What width buys" }} next={{ href: "/learn/architecture-design/the-width-plateau", label: "The width plateau" }} />
    </article>
  );
}
