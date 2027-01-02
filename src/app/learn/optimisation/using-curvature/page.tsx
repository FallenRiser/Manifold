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
import { NewtonStepLab } from "@/components/labs/NewtonStepLab";

export const metadata = {
  title: "Using the curvature — Manifold",
  description:
    "Newton's method lays a parabola on the loss and jumps to its lowest point. Six steps where plain descent needs hundreds, a trap when you start too far away, and a table that's too large for any network. L-BFGS is the clever way between.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const C = facts.curve;
const codeNewton = `# Logistic regression with 200 rows and 3 weights, solved in two ways.
rng = np.random.default_rng(0)
X = np.column_stack([rng.normal(size=200), 5 * rng.normal(size=200), np.ones(200)])
truth = np.array([1.0, -0.4, 0.5])
y = (rng.random(200) < 1 / (1 + np.exp(-X @ truth))).astype(float)

def loss(w):
    z = X @ w
    return np.mean(np.log(1 + np.exp(z)) - y * z)

def slope(w):
    p = 1 / (1 + np.exp(-X @ w))
    return X.T @ (p - y) / 200

def curvature(w):
    p = 1 / (1 + np.exp(-X @ w))
    return (X * (p * (1 - p))[:, None]).T @ X / 200

w = np.zeros(3)
for step in range(1, 7):
    w = w - np.linalg.solve(curvature(w), slope(w))
    print(f"Newton step {step}: loss {loss(w):.10f}")
best = loss(w)

w, steps = np.zeros(3), 0
while loss(w) - best > 1e-8:
    w = w - 0.25 * slope(w)
    steps = steps + 1
print("plain descent needs", steps, "steps for the same")`;
const outNewton = `Newton step 1: loss 0.4377924916
Newton step 2: loss 0.4013776917
Newton step 3: loss 0.3967372742
Newton step 4: loss 0.3966083235
Newton step 5: loss 0.3966081891
Newton step 6: loss 0.3966081891
plain descent needs 343 steps for the same`;

export default function CurvaturePage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Core idea"]}
        title={<>Using the curvature</>}
        intro={<>So far we only felt the slope. Suppose you could also feel how the ground <em>bends</em>. Then you&rsquo;d know where the lowest point ought to be, and you could jump there.</>}
      />

      <div className="lesson">
        <h2>Lay a parabola on it</h2>
        <p>
          At your place you know the height, the slope <M>{r`L'`}</M>, and now the curvature <M>{r`L''`}</M> as well. There&rsquo;s exactly one parabola with these three numbers. It hugs the loss closely nearby. And for a parabola you know where the lowest point is. So jump there:
        </p>
        <MathBlock>{r`w \leftarrow w - \frac{L'(w)}{L''(w)}`}</MathBlock>
        <p>
          That&rsquo;s <strong>Newton&rsquo;s method</strong>. Compare it with plain descent: the step size is gone. In its place stands one over the curvature, which is exactly the <Link href={`${R}/step-size`} style={link}>step size that arrives in one step</Link> in a bowl. Newton&rsquo;s method works it out anew at every place.
        </p>

        <PredictPrompt
          accent={AMBER}
          prompt={<>The curve in the lab has a single lowest point, at 0, and it bends upwards everywhere. Will Newton&rsquo;s method find it from any starting place?</>}
          options={["Yes, there’s only one lowest point", "Only if you start close enough", "Never exactly"]}
          nudge="Locked in. Try 0.8 first, then 1.2."
        />

        <LabFrame
          accent={AMBER}
          tryThis={<>Start at 0.8 and jump four times. How quickly does the weight approach 0? Then start at 1.2 and jump. Can you find the place where success turns into failure?</>}
          insight={<>From 0.8 the weight goes to &minus;0.388, then 0.040, then &minus;0.00004, and then there&rsquo;s nothing left to see. The number of right digits triples with each jump. From 1.2 it goes to &minus;1.53, then 3.82, then &minus;517. The border lies near 1.09. Out there the curve is nearly straight, so its curvature is tiny, and dividing by something tiny makes a huge jump.</>}
        >
          <NewtonStepLab />
        </LabFrame>

        <h2>With many weights</h2>
        <p>Then the curvature is a table, the <strong>Hessian</strong> <M>H</M>, with one entry for each <em>pair</em> of weights. Dividing becomes solving a system of equations:</p>
        <MathBlock>{r`w \leftarrow w - H^{-1}\,\nabla L(w)`}</MathBlock>
        <p>
          That straightens every valley, in whatever direction it lies. After multiplying by <M>{r`H^{-1}`}</M>, all directions are equally steep. The condition number no longer matters at all.
        </p>
        <Facts
          head={["Logistic regression, 569 tumours, 31 weights", "Steps"]} nums={[1]}
          rows={[["plain descent, close to the edge", C.descent], ["momentum", C.momentum], ["L-BFGS", C["l-bfgs"]], ["Newton", C.newton]]}
        />

        <CodeBlock setup={OPTIM_SETUP} fromScratch={codeNewton} />
        <CodeOutput>{outNewton}</CodeOutput>

        <h2>Why not for neural networks?</h2>
        <ul>
          <li><strong>The table is too large.</strong> For a million weights it has a million times a million entries. At 4 bytes each, that&rsquo;s 4 terabytes, and solving with it is worse.</li>
          <li><strong>It likes saddles.</strong> Newton&rsquo;s method looks for a place with slope 0. Where the ground bends downwards, it divides by a negative number and walks <em>uphill</em>, right onto the saddle.</li>
          <li><strong>It wants exact numbers.</strong> With small batches, the curvature is mostly noise.</li>
        </ul>

        <h2>L-BFGS: guess the curvature from your footsteps</h2>
        <p>
          You don&rsquo;t have to measure the curvature. You can see it. If you take a step and the slope changes a lot, the ground bends strongly in that direction. <strong>L-BFGS</strong> remembers the last ten steps or so, with the changes in slope that went with them, and builds from them a good guess of what <M>{r`H^{-1}`}</M> would do. It never writes the table down.
        </p>
        <p>
          For problems of medium size with exact slopes, that&rsquo;s the best you can have. It needed {C["l-bfgs"]} steps above. scikit-learn uses it for logistic regression by default, so you&rsquo;ve probably run it many times without knowing.
        </p>

        <Callout color={AMBER} title="When to reach for it">
          <p style={{ marginBottom: 0 }}>
            A few thousand weights, a smooth loss, all the data in every step: L-BFGS, or Newton if it&rsquo;s small. Millions of weights and random batches: Adam and its relatives. You can also see those as very rough versions of Newton, which keep only one number for each weight and not a table.
          </p>
        </Callout>

        <Proof title="why the right digits multiply">
          <p>
            Let <M>{r`w^*`}</M> be the lowest point and <M>{r`e = w - w^*`}</M> the error. Expand the slope around <M>w</M> with <Link href="/learn/math-foundations/taylor-series" style={link}>Taylor</Link>, and remember that it&rsquo;s 0 at <M>{r`w^*`}</M>:
          </p>
          <MathBlock>{r`0 = L'(w^*) = L'(w) - e\,L''(w) + \tfrac{e^2}{2}\,L^{(3)}(\xi)`}</MathBlock>
          <p>for some <M>{r`\xi`}</M> between the two. Divide by <M>{r`L''(w)`}</M> and rearrange:</p>
          <MathBlock>{r`e - \frac{L'(w)}{L''(w)} = \frac{L^{(3)}(\xi)}{2\,L''(w)}\,e^2.`}</MathBlock>
          <p>
            On the left stands exactly the error after one Newton step. So the new error is about a constant times the <em>square</em> of the old one. An error of 0.01 becomes about 0.0001, then 0.00000001: the number of right digits doubles in each step. For the curve in the lab, <M>{r`L^{(3)}(0) = 0`}</M>, so the next term takes over, and they even triple.
          </p>
          <p>The same line shows the danger. If <M>e</M> is large or <M>{r`L''(w)`}</M> is small, the right-hand side can be larger than <M>e</M>, and the step makes it worse.</p>
        </Proof>

        <Backlinks items={[{ label: "Taylor series", href: "/learn/math-foundations/taylor-series" }, { label: "Newton boosting", href: "/learn/boosting/newton-boosting" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/whole-matrices", label: "Whole matrices at once" }} next={{ href: "/learn/optimisation/one-weight-at-a-time", label: "One weight at a time" }} />
    </article>
  );
}
