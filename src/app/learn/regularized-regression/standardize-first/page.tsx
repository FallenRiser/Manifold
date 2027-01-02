import Link from "next/link";
import { M } from "@/components/Math";
import { CodeBlock } from "@/components/CodeBlock";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";

export const metadata = {
  title: "Standardise first — Manifold",
  description:
    "Regularisation penalises coefficient size, and a coefficient's size depends on its feature's scale. Without standardising, the penalty falls unfairly on small-scale features — so scaling isn't optional, it's part of the model.",
};

export default function StandardizePage() {
  return (
    <article>
      <LessonHeader
        chips={["Regression", "Practitioner"]}
        title={<>Standardise first</>}
        intro={<>
          This is the one step you can never skip with penalised regression, so it comes before you read a single coefficient. Plain OLS is immune to feature
        scale; the moment you add a penalty, scale changes the answer — so standardising is part of the model,
        not a nicety.
        </>}
      />

      <div className="lesson">
        <h2>Why scale suddenly matters</h2>
        <p>
          Ordinary least squares is <strong>scale-equivariant</strong>: measure a feature in metres or
          millimetres and its coefficient just rescales to compensate — predictions are identical. The penalty
          breaks that. Ridge penalises the <em>size</em> of each coefficient (so does the Lasso, which you&rsquo;ll meet in the next chapter), and a coefficient&rsquo;s size
          depends on its feature&rsquo;s units. A feature measured in small units needs a large coefficient to have
          any effect, and that large coefficient gets punished harder — purely because of the units.
        </p>
        <p>
          So an unscaled penalised model effectively decides which features to shrink based on their{" "}
          <strong>arbitrary units</strong>, not their importance. Take income in dollars, with a coefficient of 0.00001. Now write the same income in thousands of dollars: the coefficient becomes 0.01, a thousand times bigger. Ridge squares it, so the same fact now costs a <strong>million</strong> times more penalty. Nothing about the world changed, only the unit. That&rsquo;s nonsense — and it silently corrupts the fit.
        </p>

        <h2>The fix: standardise every feature</h2>
        <p>
          Put all features on a common scale before fitting. Subtract each feature&rsquo;s mean and divide by its
          standard deviation:
        </p>
        <div style={{ textAlign: "center", margin: "0.3rem 0 1rem" }}>
          <M>{String.raw`x' = \frac{x - \mu}{\sigma}`}</M>
        </div>
        <p>
          Now every feature has unit variance, so a unit of coefficient means the same thing everywhere and the
          penalty falls <strong>fairly</strong> — proportional to a feature&rsquo;s actual contribution, not its
          units. It matters even more for the Lasso: there the scaling decides which features survive at all.
        </p>

        <Callout color="var(--c-regression)" title={<>Two details that trip people up</>}>
          <strong>Fit the scaler on training data only,</strong> then apply its means and standard deviations
            to the validation/test data — re-fitting per split leaks information. Inside cross-validation the
            scaler must be re-fit on each fold&rsquo;s training portion, which is why you wrap scaler + model in a{" "}
            <strong>Pipeline</strong>. And the <strong>intercept is handled separately</strong> — it&rsquo;s not
            penalised and not standardised; centring the target absorbs it. Libraries do this for you, but
            only if you let the Pipeline own the scaling.
        </Callout>

        <h2>The same lesson as clustering</h2>
        <p>
          If you read the k-Means track, this is the identical principle:{" "}
          <Link href="/learn/k-means/why-scaling-matters" style={inlineLink}>distance-based methods are dominated
          by large-scale features</Link>. Penalised regression is the same story from the coefficient side —
          any method that compares features by a common yardstick (a distance, a penalty) needs them on a
          common scale first. It&rsquo;s one of the most universal preprocessing rules in ML.
        </p>

        <h2>Always wrap it in a Pipeline</h2>
        <CodeBlock fromScratch={codeScratch} withLibrary={codeLib} />

        <PrevNext
          prev={{ href: "/learn/regularized-regression/ridge-by-hand", label: "Several features and ridge, by hand" }}
          next={{ href: "/learn/regularized-regression/shrinkage-effect-and-paths", label: "The shrinkage effect & coefficient paths" }}
        />
      </div>
    </article>
  );
}

const codeScratch = `import numpy as np

# standardize on TRAIN statistics, reuse them on TEST (no leakage)
mu, sigma = X_train.mean(0), X_train.std(0)
Xtr = (X_train - mu) / sigma
Xte = (X_test  - mu) / sigma           # same mu, sigma — do NOT refit

beta = ridge_fit(Xtr, y_train - y_train.mean(), lam=1.0)   # target centered too`;

const codeLib = `from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Lasso
from sklearn.pipeline import make_pipeline

# the Pipeline re-fits the scaler on each CV fold's training data automatically
model = make_pipeline(StandardScaler(), Lasso(alpha=0.1))
model.fit(X_train, y_train)
model.predict(X_test)`;

const inlineLink: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
