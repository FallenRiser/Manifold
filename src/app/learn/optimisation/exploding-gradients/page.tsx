import Link from "next/link";
import { M } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/optimFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { LayerSlopeLab } from "@/components/labs/LayerSlopeLab";

export const metadata = {
  title: "Gradients that blow up — Manifold",
  description:
    "The same multiplication that makes gradients fade makes them explode when the factor is above one. What it looks like, why a single batch is enough, and what clipping can and can't do, measured on 48 training runs.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.blow;
const RUN = F.runs as unknown as Record<string, [number, number, number][]>;
const codeBlow = `# A weight of 3 used ten times in a row, as in a recurrent network that reads ten words.
weight = 3.0
signal = 0.01
for step in range(10):
    signal = weight * signal
print("after ten steps the signal is", round(signal, 1))

# Its slope with respect to the weight is ten times weight to the ninth, times the start.
slope = 10 * weight ** 9 * 0.01
print("the slope is", round(slope))

# One plain step with an ordinary step size:
print("weight after one step:        ", weight - 0.01 * slope)

# The same step, with the slope cut to length 1:
clipped = slope * min(1, 1 / abs(slope))
print("weight after one clipped step:", weight - 0.01 * clipped)`;
const outBlow = `after ten steps the signal is 590.5
the slope is 1968
weight after one step:         -16.683
weight after one clipped step: 2.99`;

export default function ExplodingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>Gradients that blow up</>}
        intro={<>For three hours the loss falls nicely. Then, between one step and the next, it jumps to a million and prints <code>nan</code>. Three hours are gone, and one single gradient did it.</>}
      />

      <div className="lesson">
        <h2>The same story, the other way round</h2>
        <p>
          On the <Link href={`${R}/fading-gradients`} style={link}>last page</Link>, each layer passed on a bit less. Now let each pass on a bit more. With a factor of 1.5, twenty layers make it <M>{String.raw`1.5^{19} \approx 2217`}</M> times as large. With a factor of 3, it&rsquo;s more than a billion.
        </p>
        <p>
          Fading is slow and quiet. Exploding is sudden. One huge gradient makes one huge step, and the weights land somewhere completely different, where slopes are often even larger. After two or three steps the numbers no longer fit into the computer, and you see <code>inf</code> or <code>nan</code>.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>A network with eight layers starts with good weights. Then you double all of them. How much longer does the first gradient get?</>}
          options={["Twice as long", "About 16 times", "About 300 times"]}
          nudge="Locked in. The table below has the measurement."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Set the factor to 1.2 and add layers. When do the bars turn red? Then set 10 layers and look for the narrow range of factors in which all bars stay amber.</>}
          insight={<>At 1.2 and 30 layers, the first layer gets 198 times as much as the last. With 10 layers, everything between about 0.5 and 2 stays within a factor of 1,000. With 30 layers, that range has shrunk to about 0.8 to 1.25. The deeper the network, the narrower the road between fading and exploding.</>}
        >
          <LayerSlopeLab />
        </LabFrame>

        <h2>Three ways to get there</h2>
        <ul>
          <li><strong>Weights that start too large.</strong> With the right size, the first gradient in our eight-layer network has the length {F.first["1.0"]}. With weights twice as large, it&rsquo;s {F.first["2.0"]}. With three times, {big(F.first["3.0"])}.</li>
          <li><strong>The same weight used many times.</strong> A recurrent network applies one matrix at every word. Fifty words are fifty factors in a row.</li>
          <li><strong>A step size that&rsquo;s too large.</strong> Then the weights grow during training, and the factor grows with them. That&rsquo;s the most common one by far.</li>
        </ul>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeBlow} />
        <CodeOutput>{outBlow}</CodeOutput>
        <p>
          The weight was 3, which is too much for ten steps. The slope says so correctly: go down! But it shouts so loudly that the step goes to &minus;16.7, where everything is far worse. The clipped step goes in the same direction and stays in the neighbourhood.
        </p>

        <h2>Clipping: a seat belt</h2>
        <p>
          <strong>Clipping</strong> means: if the gradient is longer than some limit, shorten it to that limit. I trained the network whose weights started twice too large, eight times for each step size, and counted how many runs survived:
        </p>
        <Facts
          head={["Step size", "Without clipping", "Alive", "Clipped to length 1", "Alive"]} nums={[0, 1, 2, 3, 4]}
          rows={[0, 1, 2].map((i) => [RUN["no clipping"][i][0], share(RUN["no clipping"][i][1]), `${RUN["no clipping"][i][2]} of 8`, share(RUN["clipped to length 1"][i][1]), `${RUN["clipped to length 1"][i][2]} of 8`])}
        />
        <p>
          (Percentages are digits read correctly after 400 steps. Guessing gives 10%.) At the largest step size, clipping turns eight dead runs into eight that learn. But look at the best number in each half: {share(RUN["no clipping"][0][1])} without and {share(RUN["clipped to length 1"][2][1])} with. Clipping didn&rsquo;t make the network better. It made it <em>survive</em>{" "}
          a step size that would have killed it.
        </p>

        <Callout color={AMBER} title="First the cause, then the seat belt">
          <p style={{ marginBottom: 0 }}>
            If gradients explode from the first step on, the start or the step size is wrong. Repair that. If it happens once in ten thousand steps, because of one strange batch, clipping is exactly the right tool. That&rsquo;s why nearly everybody who trains recurrent networks or transformers switches it on and forgets about it. How to clip is on the{" "}
            <Link href={`${R}/clipping`} style={link}>next page</Link>, and one of the two ways is a trap.
          </p>
        </Callout>

        <Backlinks items={[{ label: "Exploding gradients in backpropagation", href: "/learn/backpropagation/exploding-gradients" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/fading-gradients", label: "Gradients that fade" }} next={{ href: "/learn/optimisation/clipping", label: "Clipping: by value or by length" }} />
    </article>
  );
}
