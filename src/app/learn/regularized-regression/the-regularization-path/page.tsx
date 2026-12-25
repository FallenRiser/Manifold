import { CodeBlock } from "@/components/CodeBlock";
import { REGRESSION_SETUP } from "@/lib/runtimeSetup";
import { CoefPathLab } from "@/components/labs/CoefPathLab";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";

export const metadata = {
  title: "The regularisation path — Manifold",
  description:
    "As λ shrinks from large to small, Lasso admits features one at a time. That sequence — the regularisation path — is piecewise linear, free to compute in full, and a built-in ranking of feature importance.",
};

export default function PathPage() {
  return (
    <article>
      <LessonHeader
        chips={["Regression", "Practitioner"]}
        title={<>The regularisation path</>}
        intro={<>
          For Lasso the coefficient path isn&rsquo;t just a diagnostic — it&rsquo;s a story. As the penalty relaxes,
        features switch on one at a time, and the order they appear is a free ranking of their importance.
        </>}
      />

      <div className="lesson">
        <h2>Features enter one at a time</h2>
        <p>
          Start with <M>{""}</M>λ so large that every coefficient is zero (the empty model). Now lower λ. At
          some threshold the single most useful feature&rsquo;s coefficient lifts off zero. Lower it more, and a
          second feature enters, then a third. At <M>{""}</M>λ = 0 you&rsquo;re back to full OLS with every feature
          active. The Lasso path traces this whole journey from empty to full.
        </p>
        <p>
          The order of entry tells you what the model finds most useful <strong>next</strong>, given what it already has. And the path is{" "}
          <strong>piecewise linear</strong> — each coefficient moves in straight-line segments, bending only
          at the λ values where a feature enters or leaves — which is what makes it so cheap to compute exactly.
        </p>

        <h2>See the difference from ridge</h2>
        <p>
          Strong penalties are on the left, weak ones on the right. <strong>Ridge</strong> has no entry sequence at
          all, because nothing is ever exactly off.
        </p>
        <LabFrame
          accent="var(--c-regression)"
          tryThis={<>Go from left to right and note the order in which the weights wake up. The data was made with 2.4, −1.8 and 1.0 on β₁, β₂ and β₅. Does the order match?</>}
          insight={<>No. β₅ wakes up first and β₁ right behind it. β₂, the second largest, sleeps until λ is fifteen times smaller. It overlaps with β₁ and pulls the other way, so while β₁ is still small it looks useless. The order tells you what helps next, given what’s already in. It isn’t a ranking of importance.</>}
        >
          <CoefPathLab start="lasso" />
        </LabFrame>

        <h2>The whole path for the price of one fit</h2>
        <p>
          You might expect computing the path to mean refitting at hundreds of λ values. It&rsquo;s far cheaper:
        </p>
        <ul style={ul}>
          <li>
            <strong>LARS</strong> (Least Angle Regression) computes the exact piecewise-linear path directly,
            jumping between the &ldquo;knots&rdquo; where the active set changes — the full path for roughly the cost of
            one least-squares fit.
          </li>
          <li>
            <strong>Coordinate descent with warm starts</strong> solves along a λ grid, each fit initialised
            from the previous one, so each step converges almost instantly. This is scikit-learn&rsquo;s default.
          </li>
        </ul>

        <Callout color="var(--c-regression)" title={<>The path is how you choose λ</>}>
          Overlay cross-validation error along the path and the best λ is the point with lowest CV error —
            which also tells you exactly which features that model keeps. The path turns &ldquo;pick λ&rdquo; and &ldquo;pick
            features&rdquo; into a single, visual decision. The one-standard-error rule often nudges you to a
            slightly larger λ — a sparser, more robust model just inside the noise of the minimum.
        </Callout>

        <h2>Compute the full path</h2>
        <CodeBlock setup={REGRESSION_SETUP} fromScratch={codeScratch} withLibrary={codeLib} />

        <PrevNext
          prev={{ href: "/learn/regularized-regression/why-l1-creates-sparsity", label: "Why L1 creates sparsity" }}
          next={{ href: "/learn/regularized-regression/lasso-for-feature-selection", label: "Lasso for feature selection" }}
        />
      </div>
    </article>
  );
}

function M({ children }: { children: React.ReactNode }) {
  return <span style={{ fontStyle: "italic" }}>{children}</span>;
}

const codeScratch = `import numpy as np
from sklearn.linear_model import lars_path

# LARS returns the exact piecewise-linear Lasso path: the λ knots and coefficients
alphas, _, coefs = lars_path(X, y, method="lasso")
# coefs has shape (n_features, n_knots); each column is the model at one knot.
# the order features first become nonzero = their importance ranking
order = [np.nonzero(coefs[:, k])[0] for k in range(coefs.shape[1])]`;

const codeLib = `import numpy as np
from sklearn.linear_model import lasso_path

# coordinate descent along a λ grid (high → low), with warm starts
alphas, coefs, _ = lasso_path(X, y, n_alphas=100)

import matplotlib.pyplot as plt
plt.plot(np.log10(alphas), coefs.T)
plt.xlabel("log10(λ)"); plt.ylabel("coefficient")   # the path figure
plt.show()`;


const ul: React.CSSProperties = { margin: "0 0 10px", paddingLeft: "1.3em", fontSize: 15, color: "var(--muted)", lineHeight: 1.8 };


