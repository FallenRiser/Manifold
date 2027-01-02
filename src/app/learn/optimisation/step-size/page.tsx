import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import { DescentLab } from "@/components/labs/DescentLab";

export const metadata = {
  title: "Too short, too long, and the edge between — Manifold",
  description:
    "Each step multiplies the distance to the lowest point by one minus step size times curvature. So there's an exact edge at two divided by the curvature. Below it you arrive, above it you fly off, and the best place is closer to the edge than you'd think.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeStep = `# The valley has curvature 1 along the floor and 25 across.
for step_size in [0.01, 0.04, 0.07, 0.08, 0.09]:
    w = np.array([-2.6, 1.0])
    for _ in range(100):
        w = w - step_size * valley_slope(w)
    along = 1 - step_size * 1
    across = 1 - step_size * 25
    print(f"step {step_size:.2f}   factor along {along:5.2f}, across {across:5.2f}"
          f"   height after 100 steps: {valley(w):.2g}")`;
const outStep = `step 0.01   factor along  0.99, across  0.75   height after 100 steps: 0.45
step 0.04   factor along  0.96, across  0.00   height after 100 steps: 0.00096
step 0.07   factor along  0.93, across -0.75   height after 100 steps: 1.7e-06
step 0.08   factor along  0.92, across -1.00   height after 100 steps: 13
step 0.09   factor along  0.91, across -1.25   height after 100 steps: 3e+20`;

export default function StepSizePage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>Too short, too long, and the edge between</>}
        intro={<>Too short, and you&rsquo;re still walking next week. Too long, and you jump over the valley, land higher on the other side, and jump back even further. Between the two lies an edge, and you can calculate it.</>}
      />

      <div className="lesson">
        <h2>One step in a bowl</h2>
        <p>
          Take one weight and a loss shaped like a bowl, <M>{r`L = \tfrac{c}{2}w^2`}</M>. The number <M>c</M> is the <strong>curvature</strong>: how quickly the slope changes. The slope is <M>{r`c\,w`}</M>. So one step gives
        </p>
        <MathBlock>{r`w \leftarrow w - \eta\,c\,w = (1 - \eta c)\,w.`}</MathBlock>
        <p>
          Every step multiplies the distance to the lowest point by the same factor, <M>{r`1 - \eta c`}</M>. That one number tells you everything:
        </p>
        <ul>
          <li><strong>Between 0 and 1</strong>, for example 0.9: you come closer from the same side, a tenth each time.</li>
          <li><strong>Exactly 0</strong>, with <M>{r`\eta = 1/c`}</M>: one step and you&rsquo;re there.</li>
          <li><strong>Between &minus;1 and 0</strong>, for example &minus;0.8: you jump over the lowest point each time, but land closer.</li>
          <li><strong>Below &minus;1</strong>: you jump over it and land <em>further away</em>. The next slope is steeper, so the next jump is longer. You fly off.</li>
        </ul>
        <p>
          The edge is where the factor becomes &minus;1, and that&rsquo;s at <M>{r`\eta = 2/c`}</M>. <strong>Two divided by the curvature</strong> is worth knowing by heart.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>In the narrow valley the curvature is 25 across and 1 along the floor. Where&rsquo;s the edge?</>}
          options={["At 2/25 = 0.08", "At 2/1 = 2", "In the middle, at about 1"]}
          nudge="Locked in. Find it in the lab."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>In the valley, start with step size 0.01 and raise it slowly. How does the number of steps change, and at which value does everything break? Then do the same in the bowl, and compare the two edges.</>}
          insight={<>In the valley, 0.03 needs 134 steps and 0.07 only 56. At 0.08 the ball swings from wall to wall for ever, and just above that it flies off. In the bowl, with curvature 1, the edge lies at 2, and step size 1 arrives in a single step. The fastest step size isn&rsquo;t in the safe middle. It&rsquo;s close to the edge.</>}
        >
          <DescentLab lands={["valley", "bowl"]} opts={["sgd"]} rate={0.01} steps={300} rates={[0.003, 2.2]} />
        </LabFrame>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeStep} />
        <CodeOutput>{outStep}</CodeOutput>
        <p>
          With 0.08 the factor across is exactly &minus;1, so the height never gets better than the wall it started on. With 0.09 it&rsquo;s &minus;1.25. A quarter more with each step doesn&rsquo;t sound like much. After 100 steps it&rsquo;s a number with ten digits, and squared in the loss it has twenty.
        </p>

        <h2>What that looks like in training</h2>
        <p>
          You don&rsquo;t know the curvature of a real network, but you can recognise the three cases by the loss curve. It falls smoothly but slowly: too short. It falls fast and jitters: close to the edge. It rises, or prints <code>nan</code>: over the edge. A good habit is to raise the step size by a factor of 3 until it breaks, and then go back one or two notches.
        </p>
        <p>
          If you see <code>nan</code>, the first thing to try isn&rsquo;t another optimiser. It&rsquo;s a step size ten times smaller.
        </p>

        <Quiz
          accent={AMBER}
          quick
          questions={[{
            q: <>Training explodes with step size 0.1 and works with 0.01. Somebody multiplies the loss by 10. Which step size works now?</>,
            options: ["Still 0.01", "0.001", "0.1"],
            answer: 1,
            explain: <>Ten times the loss means ten times the slope and ten times the curvature. The edge at 2/c moves down by a factor of 10. With 0.001 you make exactly the same steps as before.</>,
          }]}
        />

        <Proof title="with many weights, the steepest direction sets the limit">
          <p>
            Near a lowest point, a smooth loss looks like <M>{r`L(w) = \tfrac12 w^{\mathsf T} H w`}</M> with a symmetric matrix <M>H</M>, the <Link href="/learn/math-foundations/convexity" style={link}>matrix of second derivatives</Link>. Its slope is <M>{r`Hw`}</M>, so a step is
          </p>
          <MathBlock>{r`w \leftarrow (I - \eta H)\,w.`}</MathBlock>
          <p>
            <M>H</M> is symmetric, so it has perpendicular eigenvectors <M>{r`v_1, \dots, v_n`}</M> with eigenvalues <M>{r`c_1 \ge \dots \ge c_n > 0`}</M>. Write <M>{r`w = a_1v_1 + \dots + a_nv_n`}</M>. Then the step multiplies each part on its own:
          </p>
          <MathBlock>{r`a_i \leftarrow (1 - \eta c_i)\,a_i.`}</MathBlock>
          <p>
            So with many weights you have many small bowls, one for each eigenvector, and all of them get the same <M>{r`\eta`}</M>. All of them shrink exactly if <M>{r`|1 - \eta c_i| < 1`}</M> for every <M>i</M>, which means <M>{r`0 < \eta < 2/c_i`}</M> for every <M>i</M>. The strictest condition comes from the largest curvature:
          </p>
          <MathBlock>{r`0 < \eta < \frac{2}{c_1}.`}</MathBlock>
          <p>One steep direction among a million is enough to forbid large steps for all the others. That&rsquo;s the subject of the next page.</p>
        </Proof>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/one-step", label: "One step: which way and how far" }} next={{ href: "/learn/optimisation/narrow-valleys", label: "Long narrow valleys" }} />
    </article>
  );
}
