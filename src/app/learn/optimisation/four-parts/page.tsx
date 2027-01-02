import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Facts } from "@/components/textDraw";
import { MixerLab } from "@/components/labs/MixerLab";

export const metadata = {
  title: "Four parts you can swap — Manifold",
  description:
    "Build an optimiser from four parts and send it over four landscapes at once. Plain descent, momentum, AdaGrad, RMSProp, Adam and Lion are all just settings of the same machine, and you can find your own.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function FourPartsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>Four parts you can swap</>}
        intro={<>Which slope, what to remember, how to scale, how big a step. Four questions with a handful of answers each. That&rsquo;s already ninety-six optimisers, and most of them have no name.</>}
      />

      <div className="lesson">
        <h2>One machine</h2>
        <p>Written with four parts, a step always looks like this:</p>
        <MathBlock>{r`w \leftarrow w - \underbrace{\eta_t}_{\text{pace}}\ \cdot\ \frac{\overbrace{\text{memory}\big(\text{slope}\big)}^{\text{what it remembers}}}{\underbrace{\text{scale}}_{\text{for each weight}}}`}</MathBlock>
        <p>The optimisers you know are settings of this machine:</p>
        <Facts
          head={["Name", "Slope", "Memory", "Scale", "Pace"]}
          rows={[
            ["plain descent", "as it is", "none", "none", "constant"],
            ["SGD, as people use it", "from a batch", "rolling ball", "none", "cooling"],
            ["AdaGrad", "as it is", "none", "all slopes so far", "constant"],
            ["RMSProp", "as it is", "none", "recent slopes", "constant"],
            ["Adam", "as it is", "fading mean", "recent slopes", "constant"],
            ["for a transformer", "clipped", "fading mean", "recent slopes, decay outside", "warm-up, cooling"],
            ["Lion", "as it is", "fading mean", "only the sign", "cooling"],
          ]}
        />

        <PredictPrompt
          accent={AMBER}
          prompt={<>You need <em>one</em> setting with <em>one</em> step size that gets down on all four landscapes, in as few steps as possible. Which part will matter most?</>}
          options={["The memory", "The scale", "The pace"]}
          nudge="Locked in. Build it in the lab. Adding up all four, can you stay below 100 steps?"
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Begin with plain descent and find a step size that solves all four landscapes. Note the number of steps in all. Then change <em>one</em> part at a time. Rebuild Adam. Can you beat 100 steps? Can you beat 50? And can you build something that solves all four and isn&rsquo;t called anything?</>}
          insight={<>Plain descent can do it, at best with step size 0.071 and 266 steps in all. Momentum gets to 242 and Adam to 196. The best I found is AdaGrad with the step size 0.89: 31 steps for all four. On these small landscapes, scaling matters most. Don&rsquo;t conclude that AdaGrad is the best optimiser. These walks are short, and its
            weakness only shows on long ones.</>}
        >
          <MixerLab />
        </LabFrame>

        <h2>What the lab teaches besides</h2>
        <ul>
          <li><strong>Parts work together.</strong> Memory and scaling each help on their own. Memory with the sign only is something else again. You can&rsquo;t simply add up what each part brings.</li>
          <li><strong>The range matters as much as the record.</strong> Plain descent solves all four only between about 0.028 and 0.079, a factor of 3. Momentum works from 0.003 to 0.14, and Adam from 0.014 to 1.4, a factor of 100. In real life, where every try is expensive, that room is worth more than a few steps.</li>
          <li><strong>The landscape decides.</strong> If I had chosen four other landscapes, another setting would have won. That&rsquo;s why you start from <em>your</em> fault and not from a ranking.</li>
        </ul>

        <Callout color={AMBER} title="More parts than four?">
          <p style={{ marginBottom: 0 }}>
            Sometimes you have to go outside the machine. Weight decay stands next to it. A rule such as &ldquo;all weights stay positive&rdquo; changes the <em>minus sign</em> itself, as you&rsquo;ll see in the <Link href={`${R}/case-shares`} style={link}>third case</Link>. But look inside the four parts first. The answer is usually there.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/start-from-the-fault", label: "Start from the fault" }} next={{ href: "/learn/optimisation/case-rare-words", label: "Case 1: words that hardly ever appear" }} />
    </article>
  );
}
