import { M, MathBlock } from "@/components/Math";
import { CodeBlock } from "@/components/CodeBlock";
import { REGRESSION_SETUP } from "@/lib/runtimeSetup";
import { RidgePolyLab } from "@/components/labs/RidgePolyLab";
import { ModelAnatomy } from "@/components/ModelAnatomy";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";

export const metadata = {
  title: "Why regularise? — Manifold",
  description:
    "Ordinary least squares fits the training data as hard as it can — and that's exactly the problem. Regularisation adds a penalty on the coefficients to trade a little training fit for far better generalisation.",
};

export default function RegHubPage() {
  return (
    <article>
      <LessonHeader
        chips={["Regression", "Core idea"]}
        title={<>Why regularise?</>}
        intro={<>
          Linear regression fits the training data as closely as it possibly can. Regularisation is the
        deliberate act of stopping it from trying too hard — and it&rsquo;s one of the highest-leverage ideas
        in all of machine learning.
        </>}
      />

      <div className="lesson">
        <ModelAnatomy
          form={<>Still a line/hyperplane: <code>ŷ = Xw</code> — the form doesn&rsquo;t change</>}
          loss={<>MSE <em>plus</em> a penalty on coefficient size: λ‖w‖</>}
          optimiser={<>Gradient or coordinate descent (ridge has a closed form)</>}
        />

        <h2>The problem with fitting too well</h2>
        <p>
          Ordinary least squares (OLS) has one goal: make the residuals as small as possible on the{" "}
          <em>training</em> data. With few features that&rsquo;s fine. But give it many features — especially
          more features than data points, or features that are correlated — and it will contort itself to
          chase every wiggle, including the noise. The coefficients blow up, the model fits the training set
          beautifully, and it <strong>fails on new data</strong>. That&rsquo;s overfitting, and it&rsquo;s the default
          failure mode of flexible models.
        </p>

        <h2>The fix: penalise big coefficients</h2>
        <p>
          Regularisation changes the objective. Instead of minimising just the training error, we minimise
          the error <em>plus</em> a penalty that grows with the size of the coefficients:
        </p>
        <MathBlock>{String.raw`\min_{\boldsymbol{\beta}} \; \underbrace{\sum_{i=1}^{n}\big(y_i - \mathbf{x}_i^\top\boldsymbol{\beta}\big)^2}_{\text{fit the data}} \; + \; \underbrace{\lambda \, \lVert \boldsymbol{\beta} \rVert}_{\text{stay small}}`}</MathBlock>
        <p>
          The hyperparameter <M>{String.raw`\lambda`}</M> sets the exchange rate. At{" "}
          <M>{String.raw`\lambda = 0`}</M> you&rsquo;re back to plain OLS. As <M>{String.raw`\lambda`}</M> grows, the
          model accepts a little more training error in return for smaller, simpler coefficients — and a
          model that generalises. This deliberate trade is the whole game.
        </p>

        <h2>See it happen</h2>
        <p>
          Below, a degree-9 polynomial is fitted to twelve noisy points (the filled dots) with a ridge penalty.
          The dashed line is the curve they came from.
        </p>
        <LabFrame
          accent="var(--c-regression)"
          tryThis={<>Go from the smallest λ to the largest and write down both errors each time. Which λ is best on the hollow dots, the ones it never saw?</>}
          insight={<>On the filled dots the error only goes up, from 0.072 to 0.216. On the hollow ones it falls from 0.220 to 0.148 at λ = 10⁻², then climbs again. You pay a little on the points you have, to be less wrong about the ones you don’t.</>}
        >
          <RidgePolyLab />
        </LabFrame>

        <h2>Two penalties, three methods</h2>
        <p>
          Everything in this track flows from <em>which</em> norm you penalise:
        </p>
        <ul style={ul}>
          <li>
            <strong>Ridge (L2)</strong> penalises <M>{String.raw`\sum \beta_j^2`}</M> — shrinks all
            coefficients smoothly toward zero, but never exactly to zero. Great for correlated features and
            stability.
          </li>
          <li>
            <strong>Lasso (L1)</strong> penalises <M>{String.raw`\sum |\beta_j|`}</M> — shrinks <em>and</em>{" "}
            sets some coefficients exactly to zero, performing automatic feature selection.
          </li>
          <li>
            <strong>Elastic-net</strong> blends both, getting Lasso&rsquo;s sparsity with Ridge&rsquo;s stability on
            correlated groups.
          </li>
        </ul>
        <p>
          The difference between &ldquo;shrink&rdquo; and &ldquo;shrink to exactly zero&rdquo; turns out to be deep and
          geometric — it&rsquo;s why Lasso does feature selection and Ridge doesn&rsquo;t — and we&rsquo;ll see exactly why.
        </p>

        <h2>The same idea, in one line of code</h2>
        <CodeBlock setup={REGRESSION_SETUP} fromScratch={codeScratch} withLibrary={codeLib} />

        <Callout color="var(--c-regression)" title={<>Why this matters everywhere</>}>
          Regularisation isn&rsquo;t a regression-only trick. The exact same penalty-on-the-weights idea is{" "}
            weight decay in neural networks, the soft margin in SVMs, and the prior in Bayesian models. Ridge
            and Lasso are the cleanest place to understand it completely — penalty, geometry, and the
            bias–variance payoff all visible at once — so it pays off across the entire field.
        </Callout>

        <PrevNext
          prev={{ href: "/learn/linear-regression/why-predict-at-all", label: "Linear regression" }}
          next={{ href: "/learn/regularized-regression/overfitting-and-bias-variance", label: "Overfitting & the bias–variance tradeoff" }}
        />
      </div>
    </article>
  );
}

const codeScratch = `import numpy as np

# Ridge in closed form: (XᵀX + λI) β = Xᵀy  — OLS plus λ on the diagonal
def ridge_fit(X, y, lam):
    p = X.shape[1]
    return np.linalg.solve(X.T @ X + lam * np.eye(p), X.T @ y)

# λ = 0 recovers ordinary least squares; larger λ shrinks β toward 0
beta_ols   = ridge_fit(X, y, 0.0)
beta_ridge = ridge_fit(X, y, 1.0)`;

const codeLib = `from sklearn.linear_model import Ridge, Lasso, ElasticNet

ridge = Ridge(alpha=1.0).fit(X, y)            # L2 penalty (alpha is λ)
lasso = Lasso(alpha=0.1).fit(X, y)            # L1 penalty -> sparse coefficients
enet  = ElasticNet(alpha=0.1, l1_ratio=0.5).fit(X, y)   # blend of both
print(lasso.coef_)   # some entries are exactly 0`;


const ul: React.CSSProperties = { margin: "0 0 10px", paddingLeft: "1.3em", fontSize: 15, color: "var(--muted)", lineHeight: 1.8 };


