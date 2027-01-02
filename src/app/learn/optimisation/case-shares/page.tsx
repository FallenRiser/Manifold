import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Backlinks } from "@/components/Backlinks";
import { OPTIM_SETUP } from "@/lib/runtimeSetup";
import facts from "@/data/optimFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { BlendLab } from "@/components/labs/BlendLab";

export const metadata = {
  title: "Case 3: weights that are shares — Manifold",
  description:
    "Weights that must stay positive and add up to one. Subtracting breaks the rule, so we multiply instead. Exponentiated gradient, where it comes from, and an honest result: no difference with ten forecasts, a clear one with a thousand.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const F = facts.blend as unknown as Record<string, Record<string, [number | null, number]>>;
const KEYS: [string, string][] = [["10, 30 steps", "10 forecasts, 30 days"], ["10, 300 steps", "10 forecasts, 300 days"], ["1000, 30 steps", "1,000 forecasts, 30 days"], ["1000, 300 steps", "1,000 forecasts, 300 days"]];
const codeShares = `rng = np.random.default_rng(0)
lean = np.array([0.0, 2.5, 1.2, 0.0, 3.0, 1.8])      # forecasts 0 and 3 are honest

def one_day():
    """Six forecasts of a number that's really 0."""
    return lean + rng.normal(0, 0.5, 6)

def train(rule, step_size, days=300):
    share = np.ones(6) / 6
    for _ in range(days):
        forecast = one_day()
        slope = 2 * (share @ forecast) * forecast
        if rule == "subtract":
            share = share - step_size * slope
        if rule == "multiply":
            share = share * np.exp(-step_size * slope)
            share = share / share.sum()          # they have to add up to 1
    return share

for rule, size in [("subtract", 0.02), ("multiply", 0.1)]:
    share = train(rule, size)
    print(f"{rule}: {share.round(3)}   sum {share.sum():.3f}")`;
const outShares = `subtract: [ 0.01   0.004 -0.     0.011 -0.005  0.004]   sum 0.024
multiply: [0.525 0.    0.066 0.408 0.    0.001]   sum 1.000`;

export default function SharesCasePage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Case study"]}
        title={<>Case 3: weights that are shares</>}
        intro={<>Six weather services make a forecast, and you mix them: 40% of this one, 10% of that one. A share can&rsquo;t be negative, and all of them must add up to one. No optimiser so far knows that.</>}
      />

      <div className="lesson">
        <h2>1. The fault, in one sentence</h2>
        <p><em>A step subtracts something from each weight, and after that the weights aren&rsquo;t shares any more.</em></p>

        <h2>2. Measured</h2>
        <PredictPrompt
          accent={AMBER}
          prompt={<>All six forecasts are a bit too high or just right, never too low. You use plain descent and don&rsquo;t care about the rule. What does the sum of the weights do?</>}
          options={["It stays near 1", "It falls towards 0", "It grows"]}
          nudge="Locked in. Look at the first option in the lab."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Run &ldquo;subtract the slope&rdquo; for 120 days. What happens to the sum, and to the sign of some weights? Then compare the two repairs. Which one makes weights exactly 0, and which one only tiny?</>}
          insight={<>Plain descent finds a trick: if all weights shrink to nearly nothing, the mixture says &ldquo;about 0&rdquo;, and that&rsquo;s often close enough. After 120 days, the sum is 0.09. That isn&rsquo;t a mixture any more. The two repairs keep to the rule. Both find the honest services A and D, and give them more than 90% together.</>}
        >
          <BlendLab />
        </LabFrame>

        <h2>3. The part</h2>
        <p>
          It&rsquo;s none of the four. The fault lies in the <strong>minus sign</strong>. Subtracting is the natural move for weights that may be anything. For shares, the natural move is <em>times</em>: half as much, ten per cent more.
        </p>

        <h2>4. Two repairs</h2>
        <p><strong>Subtract, then put it back.</strong> Take the ordinary step, then move to the nearest point that keeps the rule. It&rsquo;s called <em>projected</em> gradient descent. It always works, if you can compute the nearest point.</p>
        <p><strong>Multiply.</strong> Multiply each share by a factor that&rsquo;s above 1 if its slope is negative, and below 1 if it&rsquo;s positive. Then divide by the sum:</p>
        <MathBlock>{r`w_i \leftarrow \frac{w_i\,e^{-\eta g_i}}{\sum_j w_j\,e^{-\eta g_j}}`}</MathBlock>
        <p>
          e to anything is positive, so a share can never become negative. And dividing by the sum brings the total back to 1. The rule keeps itself. This is called <strong>exponentiated gradient</strong>.
        </p>

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeShares} />
        <CodeOutput>{outShares}</CodeOutput>
        <p>Forecasts 0 and 3 are the honest ones. After subtracting, all weights are nearly 0. After multiplying, you have real shares, and more than nine tenths are in the right hands.</p>

        <h2>5. A fair test</h2>
        <p>Three honest forecasts and many that lean to one side. The table shows the mean squared error of the mixture, with the best step size for each. Using only the three honest ones in equal parts would give 0.0833.</p>
        <Facts
          head={["", "Subtract, put it back", "Multiply", "Softmax with Adam"]} nums={[1, 2, 3]}
          rows={KEYS.map(([k, n]) => [n, F[k]["project back"][1].toFixed(4), F[k].multiply[1].toFixed(4), F[k]["softmax with Adam"][1].toFixed(4)])}
        />
        <p>
          With ten forecasts it makes <strong>no difference</strong> worth mentioning. With a thousand, multiplying is ahead, above all early on: 0.083 against 0.097 after 30 days. There&rsquo;s a reason for that. The more shares there are, the more of them have to go to nearly 0, and multiplying gets them there much faster than subtracting.
        </p>
        <p>
          The third column is a trick that&rsquo;s always worth a try: let Adam move ordinary numbers <M>z</M> without any rule, and use <M>{r`w = \text{softmax}(z)`}</M> as shares. Then the rule is built into the model, and you need no optimiser of your own. Here it does as well as ours. That&rsquo;s a result too.
        </p>

        <Callout color={AMBER} title="When a rule must hold">
          <p style={{ marginBottom: 0 }}>
            First try to build it into the model: softmax for shares, <M>{r`e^z`}</M> for positive numbers. If that doesn&rsquo;t work, choose a step that keeps the rule. If that doesn&rsquo;t work either, step freely and put it back. All three are better than a penalty that merely <em>asks</em> the weights to behave.
          </p>
        </Callout>

        <Proof title="where the multiplication comes from">
          <p>
            A step of plain descent can be read as a bargain: get lower according to the slope, but don&rsquo;t go far from where you are. Written as a small problem of its own,
          </p>
          <MathBlock>{r`w^{\text{new}} = \arg\min_u\ \Big[\, g\cdot u + \frac{1}{2\eta}\,|u - w|^2 \Big].`}</MathBlock>
          <p>
            Set the derivative <M>{r`g + \tfrac1\eta(u - w)`}</M> to 0, and out comes <M>{r`u = w - \eta g`}</M>. The &ldquo;far&rdquo; is measured with ordinary distance. For shares, there&rsquo;s a better way to say how far apart two of them are, the <Link href="/learn/math-foundations/kl-divergence" style={link}>KL divergence</Link>:
          </p>
          <MathBlock>{r`\min_u\ \Big[\, g\cdot u + \frac1\eta \sum_i u_i \ln\frac{u_i}{w_i} \Big] \qquad\text{with } \sum_i u_i = 1.`}</MathBlock>
          <p>
            With a <Link href="/learn/math-foundations/lagrange-multipliers" style={link}>multiplier</Link> <M>{r`\lambda`}</M> for the condition, the derivative for <M>{r`u_i`}</M> is
          </p>
          <MathBlock>{r`g_i + \tfrac1\eta\Big(\ln\frac{u_i}{w_i} + 1\Big) + \lambda = 0 \quad\Longrightarrow\quad u_i = w_i\,e^{-\eta g_i}\cdot e^{-1 - \eta\lambda}.`}</MathBlock>
          <p>
            The last factor is the same for all <M>i</M>, and the condition fixes it: it has to be one over the sum. That&rsquo;s exactly the rule above. So &ldquo;how do I measure distance?&rdquo; is a design choice as well. The general idea is called <strong>mirror descent</strong>, and the <Link href="/learn/math-foundations/bregman" style={link}>Bregman divergences</Link> are its list of choices.
          </p>
        </Proof>

        <Backlinks items={[{ label: "Softmax", href: "/learn/logistic-regression/softmax-and-multinomial" }, { label: "KL divergence", href: "/learn/math-foundations/kl-divergence" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/case-wrong-labels", label: "Case 2: labels that are wildly wrong" }} next={{ href: "/learn/optimisation/building-it", label: "Building it, in NumPy and in PyTorch" }} />
    </article>
  );
}
