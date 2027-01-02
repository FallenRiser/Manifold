import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { SENTENCES_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seqFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { FadeLab } from "@/components/labs/FadeLab";

export const metadata = {
  title: "Why the lesson fades — Manifold",
  description:
    "Vanishing gradients in recurrent networks, measured: how much of the lesson is left 10, 20 and 40 words back, why a firm memory and a gradient that gets through exclude each other in a plain cell, and what a different start can and can't repair.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/recurrent-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const F = facts.fade as unknown as Record<string, number[]>;
const S = facts.start as unknown as Record<string, { mean: number; starts: number[] }>;
const won = (s: number[]) => `${s.filter((v) => v > 0.95).length} of ${s.length}`;
const codeFade = `rng = np.random.default_rng(0)
size, steps = 32, 40

# An untrained network with the usual small random weights
U = rng.uniform(-1, 1, size=(size, size)) / np.sqrt(size)
h = np.zeros(size)
notes = []
for t in range(steps):
    h = np.tanh(rng.normal(size=size) * 0.5 + h @ U)       # something new comes in at every step
    notes.append(h)

# Send a slope of length 1 back through time and see how long it is on its way
slope = rng.normal(size=size)
slope = slope / np.linalg.norm(slope)
for back in range(1, steps):
    slope = U @ (slope * (1 - notes[-back] ** 2))
    if back in (1, 5, 10, 20, 39):
        print(f"{back:2} steps back: {np.linalg.norm(slope):.2e} is left")`;
const outFade = ` 1 steps back: 4.22e-01 is left
 5 steps back: 1.66e-02 is left
10 steps back: 6.34e-04 is left
20 steps back: 5.82e-07 is left
39 steps back: 9.66e-13 is left`;

export default function WhyItFadesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Recurrent networks", "Core idea"]}
        title={<>Why the lesson fades</>}
        intro={<>The mistake is at word 40, and its cause is at word 2. On the way back, each step takes away a little more than half of the lesson. What&rsquo;s left when it arrives?</>}
      />

      <div className="lesson">
        <h2>One factor for each word</h2>
        <p>
          On the way back through time, the slope is multiplied by the same kind of factor at every step: the memory weights, times the slope of tanh. You know what repeated multiplication does. Half of a half of a half. In a <Link href="/learn/optimisation/fading-gradients" style={link}>deep network</Link> there may be ten such steps. In a text, there are as many as there are words.
        </p>
        <MathBlock>{String.raw`\frac{\partial L}{\partial h_{t-n}} = \frac{\partial L}{\partial h_t}\cdot\prod_{k=1}^{n}(\text{memory weights})\cdot(1 - h^2) \;\approx\; (\text{factor})^n`}</MathBlock>
        <p>
          I measured it in untrained networks with 32 numbers of memory. The first step back leaves {share(F.RNN[1])} of the slope. That doesn&rsquo;t sound bad. Now go on:
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>One step back, a bit less than half is left. How much is left 20 words back?</>}
          options={["About 5%", "About a thousandth", "About a ten-millionth"]}
          nudge="Locked in. The slider in the lab stands at 20."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Read the value at 20 steps back, then at 5 and at 40. How many steps does it take to lose a factor of a thousand? Then look at the network whose memory weights start three times as large. Is that the solution?</>}
          insight={<>Twenty steps back, one ten-millionth is left, and the line goes straight down: about a factor of a thousand every nine steps. With weights three times as large, the slope neither fades nor explodes. That looks like the solution. It does help, as the table further down shows, but you can&rsquo;t rely on it: such a network is so excited by itself that every little thing changes everything after it.</>}
        >
          <FadeLab names={["RNN", "RNN, large"]} labels={{ RNN: "usual start", "RNN, large": "memory weights three times as large" }} steps={20} />
        </LabFrame>

        <CodeBlock setup={SENTENCES_SETUP} fromScratch={codeFade} />
        <CodeOutput>{outFade}</CodeOutput>

        <h2>What it means for learning</h2>
        <p>
          The slope isn&rsquo;t zero. The first word does hear something, only a ten-millionth of it. The trouble is what it hears <em>besides</em>. The weights are shared, so the shares of all steps are added into one number. If the last word says &ldquo;up&rdquo; with a strength of 1, and the word that really matters says &ldquo;down&rdquo; with 0.0000001, the weight goes up.
        </p>
        <p>
          So a plain network doesn&rsquo;t learn <em>nothing</em>. It learns what&rsquo;s near. It finds everything that can be explained by the last few words, and it settles there.
        </p>

        <h2>A firm memory is a deaf one</h2>
        <p>
          Couldn&rsquo;t training make the factor larger? For one unit it&rsquo;s <M>{String.raw`u\,(1 - h^2)`}</M>. Remember the <Link href={`${R}/the-recurrent-cell`} style={link}>note that never forgot the subject</Link>. It needed a loud memory weight, 2.5, and its state sat at about 0.98:
        </p>
        <MathBlock>{String.raw`2.5\cdot(1 - 0.98^2) = 2.5\cdot 0.0396 = 0.099`}</MathBlock>
        <p>
          Nine tenths of the lesson are lost at <em>each</em> step. The memory is firm because the state sits on the flat end of the tanh curve, where small pushes change nothing. But a slope <em>is</em> a small push. So the same flatness that protects the note from the words also shuts out the lesson.
        </p>
        <Proof title="Why you can't have both in a plain cell">
          <p>
            Take one unit <M>{String.raw`h_t = \tanh(u\,h_{t-1})`}</M> and suppose it holds a value <M>{"h^* > 0"}</M> on its own, so that <M>{String.raw`h^* = \tanh(u h^*)`}</M>. Call the factor for one step back <M>{String.raw`q = u\,(1 - h^{*2})`}</M>.
          </p>
          <p>
            Holding a value means: if something pushes the state a little away, it comes back. A push of size <M>{String.raw`\varepsilon`}</M> becomes <M>{String.raw`q\,\varepsilon`}</M> after one step (that&rsquo;s what a slope says). So the value is held only if <M>{"q < 1"}</M>.
          </p>
          <p>
            But q is exactly the factor that the gradient gets for each step back. If <M>{"q < 1"}</M>, then after n steps <M>{"q^n"}</M> is left, and that goes to 0. If <M>{"q = 1"}</M>, the gradient survives, and the state drifts away with every little push. If <M>{"q > 1"}</M>, it runs off.
          </p>
          <p style={{ marginBottom: 0 }}>
            So in a plain cell, &ldquo;it holds&rdquo; and &ldquo;the gradient fades&rdquo; are the same statement. (Bengio, Simard and Frasconi showed this in 1994, for networks of any size.) You can only get out by building the cell differently.
          </p>
        </Proof>

        <h2>Can a better start save it?</h2>
        <p>
          People have tried to choose the first memory table so that lengths are kept. A table that only <Link href="/learn/math-foundations/orthogonal-matrices" style={link}>turns</Link> a vector doesn&rsquo;t shrink it. Or take the identity, a table that changes nothing at all. I gave a plain network with 32 numbers the job of remembering one of 8 symbols through 20 random ones. A guess gets 12%:
        </p>
        <Facts
          head={["How the memory table starts", "Right", "Starts that solved it"]}
          nums={[1, 2]}
          rows={[["usual small random numbers", "usual"], ["three times as large", "three times as large"], ["a pure turn", "a pure turn"], ["the identity", "the identity"], ["a pure turn, and no tanh at all", "a turn, no squashing"]].map(([name, k]) => [name, share(S[k].mean), won(S[k].starts)])}
        />
        <p>
          The usual start fails. The better starts help in some runs and not in others, and none of them solves it every time. Only the last row does, from all five starts: a pure turn, and <em>no squashing function</em>. Then nothing shrinks on the way back, ever.
        </p>
        <p>
          So the tanh is the main culprit. Why not leave it out, then? Because without a bend, the network can only add and turn, and many jobs need more than that. But remember this row. The <Link href={`${R}/a-memory-you-add-to`} style={link}>next chapter</Link> keeps a straight road for the memory and puts the bends beside it. And much later, <Link href="/learn/attention-and-transformers/recurrence-returns" style={link}>state-space models</Link> come back to exactly this idea.
        </p>

        <Callout color={BLUE} title="And the other direction">
          <p style={{ marginBottom: 0 }}>
            If the factor is above 1, the slope explodes instead. That&rsquo;s easier to live with: you notice it at once, and <Link href="/learn/optimisation/clipping" style={link}>clipping</Link> cuts the step to a sensible length. All networks in this track were trained with clipping. Fading is the nastier one, because nothing goes wrong. The loss falls, and then it stops.
          </p>
        </Callout>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>Would a larger step size help the first word, if only a ten-millionth of the slope arrives there?</>,
            options: ["Yes, ten million times as large", "No, the shares of the near words would be made larger as well", "Yes, together with clipping"],
            answer: 1,
            explain: <>All steps share the same weights. Whatever you multiply the slope by, the near words shout as many times louder than the far ones as before.</>,
          }]}
        />

        <Backlinks items={[{ label: "Gradients that fade", href: "/learn/optimisation/fading-gradients" }, { label: "Orthogonal matrices", href: "/learn/math-foundations/orthogonal-matrices" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/recurrent-networks/different-lengths", label: "Sentences of different lengths" }} next={{ href: "/learn/recurrent-networks/keeping-and-finding", label: "Keeping is easy, finding is hard" }} />
    </article>
  );
}
