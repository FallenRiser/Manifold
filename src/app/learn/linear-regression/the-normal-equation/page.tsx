import { NormalEquationLab } from "@/components/labs/NormalEquationLab";
import { CodeBlock } from "@/components/CodeBlock";
import { REGRESSION_SETUP } from "@/lib/runtimeSetup";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";

export const metadata = {
  title: "The normal equation — Manifold",
  description:
    "The normal equation is the closed-form solution to linear regression: θ* = (XᵀX)⁻¹Xᵀy. No iterations, no learning rate — just one matrix multiply.",
};

export default function NormalEquationPage() {
  const fromScratch = `import numpy as np

X_raw = np.array([1.4, 1.7, 2.0, 2.3, 2.5, 2.8, 3.1, 3.4, 3.7, 4.0, 4.2, 4.5])
y     = np.array([245, 312, 279, 308, 401, 390, 437, 421, 490, 518, 572, 601])

# Build design matrix: prepend a column of 1s for the intercept
ones = np.ones((len(X_raw), 1))
X    = np.column_stack([ones, X_raw])   # shape: (12, 2)

# θ* = (XᵀX)⁻¹ Xᵀy
# np.linalg.solve is numerically safer than computing the inverse directly
theta = np.linalg.solve(X.T @ X, X.T @ y)

intercept, slope = theta
print(f"intercept: {intercept:.2f}")
print(f"slope:     {slope:.2f}")

# Verify
y_hat = X @ theta
mse   = np.mean((y - y_hat) ** 2)
print(f"MSE: {mse:.1f}")`;

  const withLibrary = `import numpy as np
from sklearn.linear_model import LinearRegression

# sklearn's LinearRegression solves the normal equation internally
# using SVD (np.linalg.lstsq) for numerical stability
X = np.array([1.4,1.7,2.0,2.3,2.5,2.8,3.1,3.4,3.7,4.0,4.2,4.5]).reshape(-1, 1)
y = np.array([245,312,279,308,401,390,437,421,490,518,572,601])

model = LinearRegression().fit(X, y)
print(f"intercept: {model.intercept_:.2f}")
print(f"slope:     {model.coef_[0]:.2f}")

# Or solve directly with lstsq (equivalent, stable)
X_aug  = np.column_stack([np.ones(len(X)), X.ravel()])
theta, _, _, _ = np.linalg.lstsq(X_aug, y, rcond=None)
print(f"lstsq → intercept={theta[0]:.2f}, slope={theta[1]:.2f}")`;

  return (
    <article>
      <LessonHeader
        chips={["Regression", "Core idea"]}
        title={<>The normal equation</>}
        intro={<>
          Gradient descent finds the minimum by rolling downhill, one step at a
        time. But for a linear model, there's a shortcut: a single formula that
        lands you at the exact answer in one shot.
        </>}
      />

      <div className="lesson">
        <p>
          The loss function for linear regression is a smooth quadratic bowl —
          it has exactly one minimum, and the bottom sits right where the
          gradient is zero. Instead of rolling toward that zero, we can{" "}
          <em>solve for it directly</em>: set the gradient equal to zero and
          rearrange. That rearrangement is the normal equation.
        </p>

        <h2>Deriving it</h2>
        <p>
          Write the MSE loss in matrix form. Let <strong>X</strong> be the
          design matrix (data + a column of 1s for the intercept), <strong>y</strong>{" "}
          the target vector, and <strong>θ</strong> the parameter vector [b, m]ᵀ.
          Then:
        </p>
        <MathBlock>{String.raw`L(\theta) = \frac{\lVert X\theta - y \rVert^2}{N}`}</MathBlock>
        <p>
          Take the gradient with respect to θ, set it to zero, and solve:
        </p>
        <MathBlock>{String.raw`\frac{\partial L}{\partial \theta} = 0 \;\implies\; 2X^\top(X\theta - y) = 0 \;\implies\; X^\top X\theta = X^\top y`}</MathBlock>
        <p>
          Assuming XᵀX is invertible, multiply both sides by (XᵀX)⁻¹:
        </p>
        <div
          style={{
            textAlign: "center",
            fontSize: 22,
            borderRadius: 10,
            padding: "16px 18px",
            margin: "0.9rem 0 1.3rem",
            background: "color-mix(in srgb, var(--brand) 8%, var(--canvas))",
            border: "1.5px solid color-mix(in srgb, var(--brand) 25%, var(--border))",
          }}
        >
          <M>{String.raw`\boldsymbol{\theta^*} = (X^\top X)^{-1} X^\top y`}</M>
        </div>
        <p>
          That's the normal equation. One formula. No hyperparameters, no loop
          counter. Below, the whole calculation runs on ten students, one step at a time.
        </p>

        <LabFrame
          tryThis={<>Stop at step 3 and check the bottom-right number: it should be 1² + 2² + … + 10². Then stop at step 5 and work out the intercept yourself, from the top row of the inverse and Xᵀy.</>}
          insight={<>The squares add up to 385. And 0.46667 × 733 − 0.06667 × 4378 = 50.2, the intercept. That’s all the formula does: a few sums over the data and one small inverse. There’s no rate to choose and no loop to stop.</>}
        >
          <NormalEquationLab />
        </LabFrame>

        <h2>What XᵀX and Xᵀy actually encode</h2>
        <p>
          The matrix XᵀX is called the <strong>Gram matrix</strong>. For our
          two-parameter model it's 2×2 and stores four numbers: how many
          data points there are, the sum of x-values, the sum of x²-values.
          Together these fully describe the second-order shape of the loss bowl.
        </p>
        <p>
          The vector Xᵀy stores how each parameter co-varies with the output —
          it's the "signal" the parameters need to chase. Multiplying by the
          inverse of XᵀX rescales and rotates that signal into the optimal θ.
        </p>

        <h2>When XᵀX isn't invertible</h2>
        <p>
          XᵀX can fail to be invertible when two features are perfectly
          correlated (one is a linear combination of another), or when you have
          more parameters than data points. In that case, the minimum isn't
          unique — infinitely many θ values all produce the same loss. Numerical
          libraries handle this with the <strong>pseudoinverse</strong> (via SVD),
          which picks the smallest-norm solution.
        </p>

        <h2>The cost of the inversion</h2>
        <p>
          Inverting a p×p matrix costs O(p³) operations. For a model with 1,000
          features that's manageable. For 100,000 features — common in NLP or
          large recommendation systems — it's prohibitive. That's why gradient
          descent exists: it's never exact, but it scales.
        </p>

        <div className="note" style={{ background: "var(--field-neural)" }}>
          <div className="note-title" style={{ color: "var(--c-neural)" }}>
            When to reach for the normal equation
          </div>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 14.5, lineHeight: 1.6 }}>
            Use it when: (1) you have a linear model, (2) the number of features
            p is small (say, under a few thousand), and (3) XᵀX is invertible.
            It's exact, requires no tuning, and runs in one shot. When p is
            large or the model is non-linear, switch to gradient descent.
          </p>
        </div>

        <h2>The code</h2>
        <p>
          The normal equation is two lines of NumPy. Compare it directly
          with sklearn — they solve the same system and produce identical
          numbers.
        </p>

        <CodeBlock setup={REGRESSION_SETUP} fromScratch={fromScratch} withLibrary={withLibrary} />

        <PrevNext
          prev={{ href: "/learn/linear-regression/a-line-by-hand", label: "A line by hand" }}
          next={{ href: "/learn/linear-regression/closed-form-vs-gradient-descent", label: "Closed-form vs gradient descent" }}
        />
      </div>
    </article>
  );
}



