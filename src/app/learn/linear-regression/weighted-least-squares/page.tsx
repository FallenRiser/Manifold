import { WLSLab } from "@/components/labs/WLSLab";
import { MathBlock } from "@/components/Math";
import { CodeBlock } from "@/components/CodeBlock";
import { REGRESSION_SETUP } from "@/lib/runtimeSetup";
import { Backlinks } from "@/components/Backlinks";
import { LessonHeader, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";

const codeScratch = `import numpy as np

rng = np.random.default_rng(8)
x  = np.linspace(1, 10, 100)
sd = 0.5 + 0.6*x                                   # noise grows with x
y  = 2 + 1.5*x + rng.normal(scale=sd, size=100)
X  = np.column_stack([np.ones_like(x), x])

b_ols = np.linalg.lstsq(X, y, rcond=None)[0]       # every point equal

W = np.diag(1 / sd**2)                             # weight = 1 / variance
b_wls = np.linalg.inv(X.T @ W @ X) @ X.T @ W @ y   # weighted normal equation

print(f"OLS slope: {b_ols[1]:.3f}")
print(f"WLS slope: {b_wls[1]:.3f}   (true 1.5)")`;

const codeLib = `import numpy as np
import statsmodels.api as sm

rng = np.random.default_rng(8)
x  = np.linspace(1, 10, 100)
sd = 0.5 + 0.6*x
y  = 2 + 1.5*x + rng.normal(scale=sd, size=100)

model = sm.WLS(y, sm.add_constant(x), weights=1/sd**2).fit()
print(f"WLS slope: {model.params[1]:.3f}")`;

export const metadata = {
  title: "Weighted least squares — Manifold",
  description:
    "When some data points are intrinsically noisier than others, Weighted Least Squares allows you to trust the quiet ones more than the noisy ones.",
};

export default function WeightedLeastSquaresPage() {
  return (
    <article>
      <LessonHeader
        chips={["Regression", "Practitioner"]}
        title={<>Weighted least squares</>}
        intro={<>
          Ordinary Least Squares is an egalitarian algorithm: every data point gets
        exactly one vote. But what if you know certain data points are highly
        unreliable?
        </>}
      />

      <Backlinks label="Related" items={[
        { label: "Homoscedasticity", href: "/learn/linear-regression/homoscedasticity" },
        { label: "Heteroscedasticity in depth", href: "/learn/linear-regression/heteroscedasticity-in-depth" },
        { label: "Transformations", href: "/learn/linear-regression/transformations" },
      ]} />

      <div className="lesson">
        <h2>The heteroscedasticity cure</h2>
        <p>
          We learned that heteroscedasticity (fanning variance) breaks standard
          errors. Robust Standard Errors (HC3) fix the standard errors, but they
          leave the point estimates (the line itself) exactly where OLS put them.
        </p>
        <p>
          <strong>Weighted Least Squares (WLS)</strong> is an elegant
          alternative. It changes the cost function itself to down-weight noisy
          observations, resulting in a <em>different</em>, more efficient
          regression line.
        </p>

        <h2>The math: inverse variance weighting</h2>
        <p>
          Instead of minimising the raw sum of squared errors, WLS minimises a
          weighted sum:
        </p>
        <MathBlock>{String.raw`\text{WLS cost} = \sum_{i} w_i\,(y_i - \hat y_i)^2`}</MathBlock>
        <p>
          The mathematically optimal choice for the weight wᵢ is the
          <strong> inverse of the true error variance</strong> for that
          observation:
        </p>
        <MathBlock>{String.raw`w_i = \frac{1}{\operatorname{Var}(\varepsilon_i)}`}</MathBlock>
        <p>
          If a point lies in a region of high variance (the wide part of the fan),
          its weight approaches zero. The model is essentially told: <em>"This
          point is extremely noisy. Ignore it. Pay attention to the tight points
          near the origin."</em>
        </p>

        <LabFrame
          tryThis={<>Look at how the 30 lines fan out. Then switch to weighted and watch the fan close. Does its middle move?</>}
          insight={<>Both are right on average: the true line stays in the middle of the bundle. Weighting makes each single try more trustworthy. The slope typically misses by 0.096 instead of 0.152, about a third less, from the very same data. You’d never see that with one sample, because the two lines often land almost on top of each other.</>}
        >
          <WLSLab />
        </LabFrame>

        <h2>Where do the weights come from?</h2>
        <p>
          The catch with WLS is that you don't magically know the true variance
          of every point. You have to estimate it.
        </p>

        <div style={grid2}>
          <SourceCard title="1. Grouped data" color="var(--brand)"
            body="If your rows represent averages of groups (e.g., average income per county), the variance is inversely proportional to the county population. Weight by the population size (N)." />
          <SourceCard title="2. Two-step feasible WLS" color="var(--c-neural)"
            body="Run normal OLS. Take the absolute residuals and regress them against x to predict the variance function. Use those predicted variances to generate weights, then run WLS." />
        </div>

        <h2>WLS vs robust standard errors</h2>
        <p>
          When should you use WLS instead of just using OLS with robust standard
          errors?
        </p>
        <ul style={{ paddingLeft: "1.4em", lineHeight: 1.85, color: "var(--muted)", fontSize: 15 }}>
          <li>
            Use <strong>WLS</strong> when you know the <em>exact functional
            form</em> of the variance (like grouped data). It is statistically
            more efficient and gives tighter confidence intervals.
          </li>
          <li>
            Use <strong>Robust SEs</strong> when you don't know exactly how the
            variance grows. If you guess the wrong weight function for WLS, it
            can make your estimates worse than OLS. Robust SEs are safer.
          </li>
        </ul>

        <h2>Compute it yourself</h2>
        <p>
          WLS is the normal equation with a weight matrix wedged in. From scratch
          it&rsquo;s one extra <code>W</code>; statsmodels takes a <code>weights</code> argument.
        </p>
        <CodeBlock setup={REGRESSION_SETUP} fromScratch={codeScratch} withLibrary={codeLib} />

        <PrevNext
          prev={{ href: "/learn/linear-regression/transformations", label: "Transformations" }}
          next={{ href: "/learn/linear-regression/regularization", label: "Regularisation" }}
        />
      </div>
    </article>
  );
}

function SourceCard({ title, body, color }: { title: string; body: string; color: string }) {
  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 12, padding: "14px 16px" }}>
      <div className="font-display" style={{ fontSize: 13.5, fontWeight: 600, color, marginBottom: 5 }}>{title}</div>
      <p style={{ margin: 0, fontSize: 13.5, color: "var(--muted)", lineHeight: 1.6 }}>{body}</p>
    </div>
  );
}

const grid2: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14, margin: "1.4rem 0" };

