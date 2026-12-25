import { M, MathBlock } from "@/components/Math";
import { MultipleRegressionLab } from "@/components/labs/MultipleRegressionLab";
import { CodeBlock } from "@/components/CodeBlock";
import { REGRESSION_SETUP } from "@/lib/runtimeSetup";
import { LessonHeader, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";

export const metadata = {
  title: "Multiple linear regression — Manifold",
  description:
    "One feature becomes many: ŷ = θ₀ + θ₁x₁ + θ₂x₂ + … The line becomes a hyperplane, but the math stays exactly the same.",
};

export default function MultipleLinearRegressionPage() {
  const fromScratch = `import numpy as np

# Features: [sq_ft (k), bedrooms, age (years)]
X_raw = np.array([
    [1.4, 2, 30], [1.7, 3, 25], [2.0, 3, 15], [2.3, 3, 10],
    [2.5, 4, 20], [2.8, 4,  8], [3.1, 4,  5], [3.4, 5, 12],
    [3.7, 5,  3], [4.0, 5,  7], [4.2, 6,  2], [4.5, 6,  1],
])
y = np.array([245, 312, 279, 308, 401, 390, 437, 421, 490, 518, 572, 601])

# Add intercept column (column of 1s)
X = np.column_stack([np.ones(len(X_raw)), X_raw])   # shape: (12, 4)

# Normal equation: θ* = (XᵀX)⁻¹ Xᵀy
theta = np.linalg.solve(X.T @ X, X.T @ y)
intercept, coef_sqft, coef_beds, coef_age = theta

print(f"intercept: {intercept:.2f}")
print(f"sq_ft:     {coef_sqft:.2f}  (per +1k sqft, others fixed)")
print(f"bedrooms:  {coef_beds:.2f}  (per extra bedroom)")
print(f"age_years: {coef_age:.2f}  (per extra year)")

r2 = 1 - np.sum((y - X@theta)**2) / np.sum((y - y.mean())**2)
print(f"R²: {r2:.3f}")`;

  const withLibrary = `import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score

X = np.array([
    [1.4, 2, 30], [1.7, 3, 25], [2.0, 3, 15], [2.3, 3, 10],
    [2.5, 4, 20], [2.8, 4,  8], [3.1, 4,  5], [3.4, 5, 12],
    [3.7, 5,  3], [4.0, 5,  7], [4.2, 6,  2], [4.5, 6,  1],
])
y = np.array([245, 312, 279, 308, 401, 390, 437, 421, 490, 518, 572, 601])

model = LinearRegression().fit(X, y)
print(f"intercept: {model.intercept_:.2f}")
print(f"coefs (sqft, beds, age): {model.coef_.round(2)}")
print(f"R²: {r2_score(y, model.predict(X)):.3f}")

# Predict a new house: 3.0k sqft, 4 bedrooms, 5 years old
new_house = [[3.0, 4, 5]]
print(f"Predicted price: \${model.predict(new_house)[0]:.0f}k")`;

  return (
    <article>
      <LessonHeader
        chips={["Regression", "Core idea"]}
        title={<>Multiple linear regression</>}
        intro={<>
          So far every model has had one input. Real predictions depend on dozens
        of things at once. The leap to multiple features is smaller than it
        looks — the equation just gets a few extra terms.
        </>}
      />

      <div className="lesson">
        <p>
          With one feature the model is a line:{" "}
          <M>{String.raw`\hat{y} = \theta_0 + \theta_1 x`}</M>. With two features it becomes a{" "}
          <strong>plane</strong> slicing through 3D space. With ten features
          it's a <strong>hyperplane</strong> in 11 dimensions — impossible to
          visualise, but governed by exactly the same equations.
        </p>

        <MathBlock>{String.raw`\hat{y} = \theta_0 + \theta_1 x_1 + \theta_2 x_2 + \theta_3 x_3 + \dots + \theta_p x_p`}</MathBlock>

        <p>
          In matrix notation this collapses to{" "}
          <M>{String.raw`\hat{\mathbf{y}} = \mathbf{X}\boldsymbol{\theta}`}</M> — one dot product. The gradient, the update
          rule, and the normal equation are all <em>identical</em> to the
          single-feature case; only the dimensions of X and θ change.
        </p>

        <h2>What each coefficient means</h2>
        <p>
          <strong><M>{String.raw`\theta_0`}</M> (intercept)</strong> — the predicted value when every
          feature is zero (or, practically, the baseline level). The
          others — <strong><M>{String.raw`\theta_1, \theta_2, \dots`}</M></strong> — each say: "holding all
          other features fixed, a one-unit increase in <M>{String.raw`x_j`}</M> shifts the
          prediction by <M>{String.raw`\theta_j`}</M>." That phrase, <em>holding all other features
          fixed</em>, is the key. A coefficient doesn't tell you the raw
          correlation; it tells you the <em>partial</em> effect after the
          other features have already been accounted for.
        </p>

        <h2>Tune it yourself</h2>
        <p>
          The model below predicts house prices from square footage,
          bedroom count, and age. The line shows the effect of the feature you've selected, with the other two held at their average.
        </p>

        <LabFrame
          tryThis={<>The dots are the real prices, and the line is the best model. Yet it’s flatter than the cloud. Raise the sqft coefficient until the line follows the dots. What does that do to the MSE?</>}
          insight={<>It follows the dots at about 106, and the MSE goes from 17 to 1,500. Bigger houses here also have more bedrooms and are newer, so the cloud’s steep climb is all three at work. The best model gives sqft only 67 of it and leaves the rest to the other two. The table shows the real errors, and they’re small.</>}
        >
          <MultipleRegressionLab />
        </LabFrame>

        <h2>The design matrix</h2>
        <p>
          In matrix notation, every training example is a row in a matrix
          X (the design matrix), with a leading column of 1s for the
          intercept. The prediction for all examples at once is just{" "}
          <M>{String.raw`\hat{\mathbf{y}} = \mathbf{X}\boldsymbol{\theta}`}</M> — one matrix–vector multiply. The loss is{" "}
          <M>{String.raw`\lVert \mathbf{X}\boldsymbol{\theta} - \mathbf{y}\rVert^2 / N`}</M> and the gradient is{" "}
          <M>{String.raw`2\mathbf{X}^\top(\mathbf{X}\boldsymbol{\theta} - \mathbf{y}) / N`}</M>. One formula, any number of
          features.
        </p>

        <h2>What changes vs simple regression?</h2>
        <div style={diffGrid}>
          <DiffCard title="What stays the same">
            <li>The loss function (MSE)</li>
            <li>The update rule θ := θ − α∇L</li>
            <li>The normal equation θ* = (XᵀX)⁻¹Xᵀy</li>
            <li>The interpretation of R²</li>
            <li>The convex bowl shape of the loss surface</li>
          </DiffCard>
          <DiffCard title="What changes">
            <li>X is now N×(p+1) instead of N×2</li>
            <li>θ is a (p+1)-vector instead of 2-vector</li>
            <li>Each coefficient is a <em>partial</em> slope</li>
            <li>Feature scaling matters even more</li>
            <li>Multicollinearity can destabilise coefficients</li>
          </DiffCard>
        </div>

        <div className="note" style={{ background: "var(--field-neural)" }}>
          <div className="note-title" style={{ color: "var(--c-neural)" }}>
            The notation shift
          </div>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 14.5, lineHeight: 1.6 }}>
            Every formula you've seen so far still works — just replace the
            scalar slope m with a vector θ, and the single feature x with a
            row of the design matrix X. The geometry goes from 2D to
            high-dimensional, but the algebra doesn't change a bit.
          </p>
        </div>

        <h2>The code</h2>
        <p>
          The design matrix and the normal equation look identical to the
          single-feature case — only the dimensions change.
        </p>

        <CodeBlock setup={REGRESSION_SETUP} fromScratch={fromScratch} withLibrary={withLibrary} />

        <PrevNext
          prev={{ href: "/learn/linear-regression/closed-form-vs-gradient-descent", label: "Closed-form vs gradient descent" }}
          next={{ href: "/learn/linear-regression/feature-scaling", label: "Feature scaling" }}
        />
      </div>
    </article>
  );
}

function DiffCard({ title, children }: { title: string; children: React.ReactNode }) {
  const isGood = title.startsWith("What stays");
  return (
    <div style={{
      background: `color-mix(in srgb, ${isGood ? "var(--good)" : "var(--c-neural)"} 5%, var(--surface-2))`,
      border: `1px solid color-mix(in srgb, ${isGood ? "var(--good)" : "var(--c-neural)"} 16%, var(--border))`,
      borderRadius: 14, padding: "12px 16px",
    }}>
      <div className="font-display" style={{ fontSize: 13, fontWeight: 600, color: isGood ? "var(--good)" : "var(--c-neural)", marginBottom: 8 }}>{title}</div>
      <ul style={{ margin: 0, paddingLeft: "1.2em", fontSize: 13.5, color: "var(--muted)", lineHeight: 1.75 }}>
        {children}
      </ul>
    </div>
  );
}


const diffGrid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, margin: "1.4rem 0" };
