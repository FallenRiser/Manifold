import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import { DescentLab } from "@/components/labs/DescentLab";

export const metadata = {
  title: "Looking before you step — Manifold",
  description:
    "Nesterov's momentum feels the slope one step ahead, where the speed is about to carry it. That's a brake that comes in time. How much it saves in a narrow valley, and why it's less forgiving with large steps.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const codeAhead = `def run(look_ahead, step_size, memory=0.9, limit=300):
    w = np.array([-2.6, 1.0])
    speed = np.zeros(2)
    for step in range(1, limit + 1):
        if look_ahead:
            place = w + memory * speed       # where the speed would carry us
        else:
            place = w                        # where we are
        speed = memory * speed - step_size * valley_slope(place)
        w = w + speed
        if np.abs(w).max() > 1000:
            return "flies off"
        if valley(w) < 0.001 and np.abs(speed).max() < 0.01:
            return step
    return "not yet"

print("step size   momentum   looking ahead")
for step_size in [0.01, 0.03, 0.05, 0.07]:
    print(f"{step_size:9}   {str(run(False, step_size)):>8}   {str(run(True, step_size)):>13}")`;
const outAhead = `step size   momentum   looking ahead
     0.01         82              60
     0.03         86              53
     0.05         88              53
     0.07         91       flies off`;

export default function NesterovPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practitioner"]}
        title={<>Looking before you step</>}
        intro={<>A heavy ball rolls past the lowest point, because it only feels the slope where it <em>is</em>. A clever skier looks at where they&rsquo;ll <em>be</em> in a moment, and brakes before the hill goes up again.</>}
      />

      <div className="lesson">
        <h2>The speed will carry you anyway</h2>
        <p>
          With momentum, a step has two parts: the kept speed and the new push. The kept speed is known before you compute anything. So you know that you&rsquo;ll go at least to <M>{r`w + \beta v`}</M>. Then why ask for the slope at the old place <M>w</M>? Ask at the place where you&rsquo;re about to be:
        </p>
        <MathBlock>{r`v \leftarrow \beta\,v - \eta\,\nabla L(w + \beta v), \qquad w \leftarrow w + v`}</MathBlock>
        <p>
          That&rsquo;s <strong>Nesterov&rsquo;s momentum</strong>. Only one thing has changed: <em>where</em> the slope is taken. If the ball is about to roll up the other side, the slope there already points back, and it brakes one step earlier.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>Same valley, same step size, same memory. Is looking ahead always at least as good?</>}
          options={["Yes, it knows more", "It’s faster, but it flies off earlier", "It makes no difference"]}
          nudge="Locked in. Compare the two at 0.05 and then at 0.07."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>At step size 0.05, move &ldquo;steps taken&rdquo; slowly and watch how the two balls cross the floor of the valley. Which one swings wider? Then raise the step size to 0.07.</>}
          insight={<>At 0.05, momentum needs 93 steps and looking ahead only 48, because it hardly swings past the floor. At 0.07, momentum still gets there in 95 steps, and the one that looks ahead flies off. It takes the slope from a place further out, on a steep wall, and reacts too strongly. Faster and less forgiving, that&rsquo;s the trade.</>}
        >
          <DescentLab lands={["valley", "bowl"]} opts={["momentum", "nesterov"]} rate={0.05} steps={150} rates={[0.005, 0.12]} b1 />
        </LabFrame>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeAhead} />
        <CodeOutput>{outAhead}</CodeOutput>

        <h2>Is it worth it?</h2>
        <p>
          In theory, it is. For bowl-shaped problems, looking ahead reaches the best speed that any method can have that only looks at slopes. In the training of large networks the difference is usually small. The slopes come from small batches, they&rsquo;re noisy, and a precise look at a noisy place isn&rsquo;t worth much.
        </p>
        <p>
          In PyTorch it&rsquo;s a switch, <code>nesterov=True</code>, and it costs nothing. If you use SGD with momentum anyway, try it. If training becomes unstable, lower the step size a little before you blame the method. There&rsquo;s also an Adam that looks ahead. It&rsquo;s called <strong>Nadam</strong>.
        </p>

        <Callout color={AMBER} title="What stays in your head">
          <p style={{ marginBottom: 0 }}>
            Momentum: <em>first feel, then roll</em>. Nesterov: <em>first roll, then feel</em>. Both keep the speed. The second one brakes earlier.
          </p>
        </Callout>
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/momentum", label: "A ball with weight" }} next={{ href: "/learn/optimisation/momentum-by-hand", label: "Momentum by hand" }} />
    </article>
  );
}
