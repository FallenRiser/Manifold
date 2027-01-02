import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { FastRoute } from "@/components/FastRoute";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { DESCENT_PROBLEMS } from "@/content/optimisation/descent";

export const metadata = {
  title: "Descent by hand — Manifold",
  description:
    "Steps, edges, valleys, fading gradients, clipping and batches, with pencil and paper. Four worked examples, then fourteen problems in three bands with complete solutions.",
};

const AMBER = "var(--c-data)";
const R = "/learn/optimisation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function DescentByHandPage() {
  return (
    <article>
      <LessonHeader
        chips={["Optimisation", "Practice"]}
        title={<>Descent by hand</>}
        intro={<>Slope, step size, new place. Then once more. With numbers small enough for paper, you&rsquo;ll see everything from the first two chapters happen under your own pencil.</>}
      />

      <div className="lesson">
        <h2>Everything on one page</h2>
        <p><strong>One step:</strong> the new weights are the old ones minus step size times slope. Work out all slopes at the old place, then move all weights at once.</p>
        <MathBlock>{r`w \leftarrow w - \eta\,\nabla L(w)`}</MathBlock>
        <p><strong>In a bowl</strong> with curvature <M>c</M>, a step multiplies the distance to the lowest point by a fixed number:</p>
        <MathBlock>{r`1 - \eta c, \qquad \text{edge at } \eta = \frac{2}{c}, \qquad \text{one step is enough at } \eta = \frac{1}{c}`}</MathBlock>
        <p><strong>In a valley</strong> with curvatures between <M>{r`c_{\min}`}</M> and <M>{r`c_{\max}`}</M>, the steepest direction sets the edge. The best step size and its factor are</p>
        <MathBlock>{r`\eta = \frac{2}{c_{\min} + c_{\max}}, \qquad \frac{\kappa - 1}{\kappa + 1} \quad\text{with } \kappa = \frac{c_{\max}}{c_{\min}}.`}</MathBlock>

        <FastRoute
          accent={AMBER}
          moves={[
            [<>&ldquo;Where are you after n steps?&rdquo;</>, <>In a bowl, don&rsquo;t walk. Take the factor <M>{r`1 - \eta c`}</M> to the power n.</>],
            [<>&ldquo;Will it fly off?&rdquo;</>, <>Differentiate twice, then compare the step size with 2 over the largest curvature.</>],
            [<>&ldquo;How much reaches the first layer?&rdquo;</>, <>The factor to the power of layers minus one.</>],
            [<>&ldquo;Clip this gradient&rdquo;</>, <>By length: one factor for all numbers. By value: each number for itself.</>],
          ]}
          heart={[<>Error of a batch: error of one example over <M>{r`\sqrt{\text{batch}}`}</M>.</>, <>Ten halvings are about a thousandth.</>]}
          careful={[<>The curvature of <M>{r`3w^2`}</M> is 6, not 3.</>, <>A negative factor jumps over the lowest point. That&rsquo;s fine, as long as it&rsquo;s above &minus;1.</>]}
        />

        <h2>Four worked examples</h2>

        <Worked
          n={1} accent={AMBER} verify="3.6, 0, 3.24, 0"
          title="Two steps in a valley"
          technique="all slopes first, then all weights"
          given={<>The loss is <M>{r`L(x, y) = \tfrac12(x^2 + 10y^2)`}</M>. You start at (4, 1) with step size 0.1. Where are you after one step, and where after two?</>}
          read={<>A plain walk with two weights. Watch how differently the two behave.</>}
          plan={<>Write down the gradient once. Then put in the place, subtract a tenth, and repeat with the new place.</>}
          steps={[
            { do: <>Take the derivative for each weight.</>, math: r`\nabla L = (x,\ 10y)` },
            { do: <>At (4, 1) the slopes are 4 and 10. Subtract a tenth of each.</>, math: r`(4 - 0.4,\ \ 1 - 1) = (3.6,\ 0)` },
            { do: <>Now the slopes are 3.6 and 0.</>, math: r`(3.6 - 0.36,\ \ 0 - 0) = (3.24,\ 0)` },
          ]}
          answer={<>(3.6, 0) and then (3.24, 0).</>}
          check={<>The curvature of y is 10, and the step size is exactly 1/10. So y had to be done in a single step. For x the curvature is 1 and the factor is 0.9: <M>{r`4 \cdot 0.9^2 = 3.24`}</M>.</>}
          trap={<>Don&rsquo;t change x first and then use the new x for the slope of y. Here it wouldn&rsquo;t matter, but in most losses the slopes depend on both weights.</>}
        />

        <Worked
          n={2} accent={AMBER} verify="1/3, 2/7, 5/7"
          title="The safe range, without a single step"
          technique="read the curvatures, forget the start"
          given={<>The loss is <M>{r`L(x, y) = 3x^2 + \tfrac12y^2`}</M>. Below which step size does plain descent arrive? Which one is the best, and by which factor does the distance shrink then?</>}
          read={<>You could try out step sizes. But the two curvatures decide everything.</>}
          plan={<>Differentiate twice for each weight. The larger curvature gives the edge, and both together give the best step size.</>}
          steps={[
            { do: <>Work out the two curvatures.</>, math: r`\frac{\partial^2 L}{\partial x^2} = 6, \qquad \frac{\partial^2 L}{\partial y^2} = 1` },
            { do: <>The edge comes from the steeper one.</>, math: r`\eta < \frac{2}{6} = \tfrac13` },
            { do: <>The best step size uses both.</>, math: r`\eta = \frac{2}{1 + 6} = \tfrac27` },
            { do: <>The condition number is 6. Put it into the formula for the factor.</>, math: r`\frac{6 - 1}{6 + 1} = \tfrac57` },
          ]}
          answer={<>It arrives below 1/3. The best is 2/7, with the factor 5/7.</>}
          check={<>With 2/7, the factor of y is <M>{r`1 - \tfrac27 = \tfrac57`}</M> and that of x is <M>{r`1 - \tfrac{12}7 = -\tfrac57`}</M>. The same size, as it should be. And 2/7 is just below 1/3: the best place is close to the edge.</>}
          trap={<>The 3 in front of <M>{r`x^2`}</M> isn&rsquo;t the curvature. It&rsquo;s half of it.</>}
        />

        <Worked
          n={3} accent={AMBER} verify="1/64, 64"
          title="A network of sigmoids"
          technique="multiply the factors, layer by layer"
          given={<>In a network with 7 layers, every layer multiplies the gradient on its way back by its weight times the slope of the sigmoid. The weights are 2, and the slope of the sigmoid is at its largest, 1/4. Which share of the last layer&rsquo;s gradient reaches the first? How large would the step size of the first layer have to be, compared with the last, so that both move alike?</>}
          read={<>From real machine learning: why deep sigmoid networks hardly learned for twenty years.</>}
          plan={<>Find the factor of one layer. Count how many times it&rsquo;s applied. Then turn the result upside down.</>}
          steps={[
            { do: <>One layer multiplies by weight times slope.</>, math: r`2 \cdot \tfrac14 = \tfrac12` },
            { do: <>From layer 7 back to layer 1 there are 6 such steps.</>, math: r`\left(\tfrac12\right)^6 = \tfrac{1}{64}` },
            { do: <>To make up for it, the first layer needs a step size that&rsquo;s larger by the same number.</>, math: r`1 \div \tfrac{1}{64} = 64` },
          ]}
          answer={<>A share of 1/64 arrives, and the step size would have to be 64 times as large.</>}
          check={<>And that&rsquo;s the best case, with every sigmoid exactly in the middle. In reality the slopes are smaller, and the share is smaller still. A step size for each layer is an idea that people really use. Dividing each weight&rsquo;s step by the size of its own slopes does it automatically, and that&rsquo;s the chapter after next.</>}
        />

        <Worked
          n={4} accent={AMBER} verify="3, 4, 0.7, 0.6"
          title="A step with a seat belt"
          technique="shorten the arrow, keep the direction"
          given={<>You&rsquo;re at (1, 1) and the gradient is (30, 40). You clip it to length 5 and take a step with step size 0.1. What&rsquo;s the clipped gradient, and where do you land?</>}
          read={<>One clipped step, as it happens in every training run of a large network.</>}
          plan={<>Length first. If it&rsquo;s above the limit, multiply both numbers by limit over length. Then take an ordinary step.</>}
          steps={[
            { do: <>Measure the gradient.</>, math: r`\sqrt{30^2 + 40^2} = 50` },
            { do: <>It&rsquo;s ten times too long, so take a tenth of it.</>, math: r`\tfrac{5}{50}\cdot(30,\ 40) = (3,\ 4)` },
            { do: <>Take the step.</>, math: r`(1 - 0.1\cdot 3,\ \ 1 - 0.1\cdot 4) = (0.7,\ 0.6)` },
          ]}
          answer={<>The clipped gradient is (3, 4), and you land at (0.7, 0.6).</>}
          check={<>Without clipping you&rsquo;d have landed at (&minus;2, &minus;3), five units away. With it, the step is <M>{r`0.1 \cdot 5 = 0.5`}</M> long. A clipped step can never be longer than step size times limit.</>}
          trap={<>Clipping by value with limit 5 would give (5, 5), and that points in another direction.</>}
        />

        <Callout color={AMBER} title="If something doesn't add up">
          <p style={{ marginBottom: 0 }}>
            Nine times out of ten it&rsquo;s the curvature (differentiate <em>twice</em>) or a slope taken at the wrong place. The formulas come from the page about the <Link href={`${R}/step-size`} style={link}>edge</Link> and the one about <Link href={`${R}/narrow-valleys`} style={link}>valleys</Link>.
          </p>
        </Callout>

        <Practice problems={DESCENT_PROBLEMS} accent={AMBER} />
      </div>

      <PrevNext prev={{ href: "/learn/optimisation/narrow-valleys", label: "Long narrow valleys" }} next={{ href: "/learn/optimisation/fading-gradients", label: "Gradients that fade" }} />
    </article>
  );
}
