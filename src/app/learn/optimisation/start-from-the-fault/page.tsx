import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Start from the fault — Manifold",
  description:
    "How to design an optimiser for your own problem: describe the fault in one sentence, measure it, find out which of the four parts it belongs to, and change only that. With a table from faults to parts, and two cases to decide.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function FaultPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>Start from the fault</>}
        intro={<>Most home-made optimisers start with a formula somebody finds beautiful. The good ones start with a sentence that begins: &ldquo;It goes wrong because&hellip;&rdquo;</>}
      />

      <div className="lesson">
        <h2>Every good optimiser is an answer</h2>
        <p>Look back at what you&rsquo;ve learned, and you&rsquo;ll find the same pattern everywhere. First the fault, then the repair:</p>
        <Facts
          head={["The fault", "Which part", "The repair"]}
          rows={[
            ["walls are steep and the floor is flat", "memory, or scale", "momentum, RMSProp"],
            ["some weights are used rarely", "scale", "AdaGrad"],
            ["one slope in a thousand is gigantic", "which slope", "clipping"],
            ["the ball never comes to rest", "pace", "cooling, averaging"],
            ["the first steps are dangerous", "pace", "warm-up"],
            ["a wish for small weights gets lost in the scaling", "outside the four parts", "AdamW"],
            ["important slopes are rare and get forgotten", "scale", "AMSGrad"],
          ]}
        />
        <p>Nobody invented these by playing with formulas. In each case, somebody knew exactly <em>what</em> went wrong, and the repair was nearly forced.</p>

        <h2>Five steps</h2>
        <ol>
          <li><strong>Say the fault in one sentence.</strong> &ldquo;It doesn&rsquo;t train well&rdquo; isn&rsquo;t one. &ldquo;Five per cent of the labels are wildly wrong, and each of them pulls harder than all the others together&rdquo; is.</li>
          <li><strong>Measure it.</strong> Plot the lengths of the slopes. Count how often each weight has a slope that isn&rsquo;t 0. If you can&rsquo;t show the fault in a number, you don&rsquo;t know yet whether you have it.</li>
          <li><strong>Find the part.</strong> Which of the four questions is answered wrongly: which slope, what to remember, how to scale, how big a step?</li>
          <li><strong>Change that part, and only that one.</strong> If you change two, you won&rsquo;t know which of them helped.</li>
          <li><strong>Give the old one a fair chance.</strong> Tune it as carefully as your own, on the same data, with several starts.</li>
        </ol>

        <PredictPrompt
          accent={AMBER}
          prompt={<>You know something about your problem that Adam doesn&rsquo;t know, for example that all weights must be positive. How good are your chances of beating it?</>}
          options={["Bad, Adam has been tested by thousands of people", "Good, if your knowledge fits the fault", "It depends on luck"]}
          nudge="Locked in. The three cases that follow give the answer."
        />

        <h2>What gives you an edge</h2>
        <p>
          Adam was made for <em>everything</em>. So it may use only what&rsquo;s true everywhere. You have one problem, and you know things about it. You know how often each word comes up. You know that a few labels are nonsense. You know that the weights are shares. <strong>An optimiser of your own is worth it exactly when you can tell it something that a general one
          can&rsquo;t know.</strong>
        </p>
        <p>
          Without such knowledge, you&rsquo;re competing with thousands of clever people on their home ground. With it, you may win easily. In the second case, ours will end up about seventeen times closer to the truth than Adam.
        </p>

        <DecisionPoint
          accent={AMBER}
          question={<>A model controls a pump. A weight that changes quickly makes the pump jerk, and that wears it out. The loss itself is fine. Which part do you change?</>}
          options={[
            { label: "The slope: clip it", verdict: "close", response: <>That limits the longest step, but a single weight can still move by the whole limit, again and again, back and forth.</> },
            { label: "The step: limit how far each weight may move in one step", verdict: "best", response: <>The fault is a <em>change</em> that&rsquo;s too quick, so put the limit there. One line after the step is computed. It works with any optimiser, and you can write the limit in the units of the pump.</> },
            { label: "Use Adam, it has an automatic limit", verdict: "miss", response: <>Adam&rsquo;s steps are about as long as the step size, but it keeps no promise. After a quiet stretch they can be three times as long.</> },
          ]}
        />
        <DecisionPoint
          accent={AMBER}
          question={<>Training is slow. You&rsquo;ve noticed that the features have very different units, from 0.001 to 1,000. You could design a scaling for each weight.</>}
          options={[
            { label: "Design it, that's exactly the scaling part", verdict: "close", response: <>You&rsquo;d end up inventing AdaGrad or something like it. That works, but it repairs the walk where you could have repaired the landscape.</> },
            { label: "Scale the features", verdict: "best", response: <>One line before the training, and the fault is gone for every optimiser. Before you design anything, ask whether you can remove the cause.</> },
            { label: "A smaller step size", verdict: "miss", response: <>That keeps the steep directions from exploding, and makes the flat ones even slower.</> },
          ]}
        />

        <Callout color={AMBER} title="The most useful question">
          <p style={{ marginBottom: 0 }}>
            &ldquo;What do I know about this problem that the optimiser doesn&rsquo;t?&rdquo; If you have no answer, use AdamW and spend your time on the data. If you have one, read on. The <Link href={`${R}/four-parts`} style={link}>next page</Link> gives you the building set.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/tuning", label: "Tuning with ten tries" }} next={{ href: "/learn/optimisation/four-parts", label: "Four parts you can swap" }} />
    </article>
  );
}
