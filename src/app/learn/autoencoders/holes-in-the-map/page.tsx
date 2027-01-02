import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { ENGINE_MAKER_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { CodeMapLab } from "@/components/labs/CodeMapLab";

export const metadata = {
  title: "Holes in the map — Manifold",
  description:
    "Why an ordinary autoencoder is a poor source of new pictures: nobody told the decoder what to draw between the known points, and nobody told you where to look. Compared on one map with a variational autoencoder, and scored by a classifier.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/autoencoders";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const BX = facts.box as unknown as Record<string, Record<string, { clear: number; distance: number }>>;
const M = facts.map as unknown as Record<string, { error: number; clear: number; distance: number; kinds: number; spread?: number[] }>;
const codeHoles = `rng = np.random.default_rng(1)
# A one-dimensional map: 40 known codes, and what the drawer should draw there (one number instead of a picture)
codes = np.sort(np.concatenate([rng.normal(-6, 0.3, 20), rng.normal(5, 0.4, 20)]))[:, None]
wanted = np.where(codes < 0, 1.0, -1.0) + 0.1 * rng.normal(size=codes.shape)

W, b = Tensor(rng.normal(size=(1, 32))), Tensor(rng.normal(size=32) * 3)
V, c = Tensor(rng.normal(size=(32, 1)) * 0.2), Tensor(np.zeros(1))
draw = lambda z: tanh(z @ W + b) @ V + c
optimiser = Adam([W, b, V, c], step_size=0.02)
for step in range(800):
    wrong = draw(Tensor(codes)) + (-wanted)
    (wrong * wrong).sum().backward()
    optimiser.step()

print("at known codes:  ", [f"{float(v):+.1f}" for v in draw(Tensor(np.array([[-6.0], [5.0]]))).value.ravel()], "(wanted +1 and -1)")
print("in between, 0:   ", f"{float(draw(Tensor(np.array([[0.0]]))).value[0, 0]):+.1f}")
print("far outside, 20: ", f"{float(draw(Tensor(np.array([[20.0]]))).value[0, 0]):+.0f}")
print("share of the map from -10 to 10 with a known code within 0.5:", f"{np.mean([np.abs(codes - q).min() < 0.5 for q in np.linspace(-10, 10, 2001)]):.0%}")`;
const outHoles = `at known codes:   ['+1.0', '-1.0'] (wanted +1 and -1)
in between, 0:    +0.2
far outside, 20:  -1
share of the map from -10 to 10 with a known code within 0.5: 23%`;

export default function HolesInTheMapPage() {
  return (
    <article>
      <LessonHeader
        chips={["Autoencoders & VAEs", "Core idea"]}
        title={<>Holes in the map</>}
        intro={<>You have a map of all digits, and a drawer that turns any point into a picture. So close your eyes, put your finger anywhere, and you have a new digit. Don&rsquo;t you?</>}
      />

      <div className="lesson">
        <h2>The tempting idea</h2>
        <p>
          On the <Link href={R} style={link}>first page</Link>, you walked across a map of digits. The decoder turned every point into a picture, including points where no digit had ever been. So isn&rsquo;t that a machine for making new digits? Choose a point by lot, let it draw, done.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>I drew 1,000 random points from the region where the codes lie and had a classifier look at the pictures. For how many of them did it recognise a digit clearly?</>}
          options={["About 95%", "About 80%", "About 20%"]}
          nudge="Locked in. The table below the lab has the shares."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>First take the network that only squeezes and rebuilds. Look for the edges of the map and for the gaps between the regions, and look at what it draws there. Then switch to the variational one. What has changed about the <em>shape</em> of the map? And at the scale of the numbers?</>}
          insight={<>The ordinary map has long arms and empty bays. It runs from about &minus;12 to 6 in one direction and from &minus;7 to 15 in the other, and nobody could have told you so beforehand. The variational one is a round disc around 0, a good three in every direction, and closely packed. You don&rsquo;t have to look it up. It&rsquo;s always there.</>}
        >
          <CodeMapLab both />
        </LabFrame>

        <Facts
          head={["1,000 points drawn by lot", "Recognised clearly as a digit", "Distance to the nearest real digit", "Kinds of digits that turn up"]}
          nums={[1, 2, 3]}
          rows={([["squeezed only", "ordinary autoencoder"], ["with a bell curve", "variational autoencoder"], ["real digits", "real digits, for comparison"]] as const).map(([k, n]) => [n, share(M[k].clear), M[k].distance.toFixed(2), M[k].kinds.toFixed(1)])}
        />
        <p>
          Surprised? On this small map, the ordinary network does quite well. With two numbers there&rsquo;s little room for holes, and I had cut the box to fit. What&rsquo;s missing is variety: some digits own so much land that others hardly turn up. The trouble comes with <strong>more numbers per picture</strong>. The same test again:
        </p>
        <Facts
          head={["Numbers per digit", ...Object.keys(BX["squeezed only"])]}
          nums={[1, 2, 3, 4]}
          rows={[
            ["ordinary: clearly a digit", ...Object.values(BX["squeezed only"]).map((q) => share(q.clear))],
            ["variational: clearly a digit", ...Object.values(BX["with a bell curve"]).map((q) => share(q.clear))],
            ["ordinary: distance to real ones", ...Object.values(BX["squeezed only"]).map((q) => q.distance.toFixed(2))],
            ["variational: distance to real ones", ...Object.values(BX["with a bell curve"]).map((q) => q.distance.toFixed(2))],
          ]}
        />
        <p>
          A box with 16 sides is mostly corners, and no real digit ever lived in a corner. So the ordinary network gets worse and worse. The variational one loses ground as well, but it levels off, and its pictures stay close to real ones.
        </p>

        <h2>Two problems</h2>
        <ol>
          <li><strong>You don&rsquo;t know where to look.</strong> The codes lie wherever training happened to put them, in odd shapes, at odd distances. In two dimensions, you can draw a box around them. With 16 numbers, as you&rsquo;ve just seen, most of the box is empty.</li>
          <li><strong>The decoder doesn&rsquo;t know what to draw there.</strong> It was only ever asked about the codes of real pictures. Everywhere else, its answer cost nothing, so it can be anything.</li>
        </ol>
        <CodeBlock setup={ENGINE_MAKER_SETUP} fromScratch={codeHoles} />
        <CodeOutput>{outHoles}</CodeOutput>
        <p>At the known places, the drawer does what it should. In between, it says something that nobody ever taught it. And with just one dimension, most of the map is already unknown land.</p>

        <h2>What a good map would need</h2>
        <Facts
          head={["We want", "So that", "How to get it"]}
          rows={[
            ["all codes in one place, in a known shape", "we know where to draw", "pull all codes towards a bell curve around 0"],
            ["no gaps", "every point means something", "don’t give each picture a point but a small cloud"],
            ["neighbours that look alike", "small steps make small changes", "the clouds overlap, and the decoder has to come to terms with that"],
          ]}
        />
        <p>All three together make the <strong>variational autoencoder</strong>, VAE for short. The next pages build it, and they begin with a story.</p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Why doesn&rsquo;t it help to train the ordinary autoencoder for longer?</>,
            options: ["It does help", "Longer training makes it better at the known points and changes nothing about the places in between", "The step size gets too small"],
            answer: 1,
            explain: <>The loss knows only the training pictures. It doesn&rsquo;t contain a word about the gaps. If you want the gaps to be filled, you have to write that into the loss.</>,
          }]}
        />

        <Backlinks items={[{ label: "Squeeze it, then rebuild it", href: R }, { label: "The normal distribution", href: "/learn/math-foundations/gaussian" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/autoencoders/the-odd-one-out", label: "Spotting the odd one out" }} next={{ href: "/learn/autoencoders/a-hidden-cause", label: "A story with a hidden cause" }} />
    </article>
  );
}
