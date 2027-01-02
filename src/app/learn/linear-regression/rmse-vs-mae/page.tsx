import { ErrorMetricsLab } from "@/components/labs/ErrorMetricsLab";
import { MathBlock } from "@/components/Math";
import { CodeBlock } from "@/components/CodeBlock";
import { REGRESSION_SETUP } from "@/lib/runtimeSetup";
import { Backlinks } from "@/components/Backlinks";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";

const codeScratch = `import numpy as np

# 12 predictions vs the truth
y     = np.array([15,17,19,23,27,31,32,34,37,41,42,45], dtype=float)
y_hat = np.array([14.5,17.8,19.2,22.6,27.5,30.4,32.9,34.1,36.8,40.5,42.7,44.9])

err  = y - y_hat
mae  = np.mean(np.abs(err))          # average size of an error
rmse = np.sqrt(np.mean(err**2))      # square -> penalise big misses harder

print(f"MAE:  {mae:.3f}")
print(f"RMSE: {rmse:.3f}")
print(f"gap (RMSE - MAE): {rmse - mae:.3f}")   # widens with outliers`;

const codeLib = `import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error

y     = np.array([15,17,19,23,27,31,32,34,37,41,42,45], dtype=float)
y_hat = np.array([14.5,17.8,19.2,22.6,27.5,30.4,32.9,34.1,36.8,40.5,42.7,44.9])

print(f"MAE:  {mean_absolute_error(y, y_hat):.3f}")
print(f"RMSE: {np.sqrt(mean_squared_error(y, y_hat)):.3f}")`;

export const metadata = {
  title: "RMSE vs MAE — Manifold",
  description:
    "R² is a percentage. RMSE and MAE are in the actual units of your outcome. Here's why you should care about the difference between absolute and squared errors.",
};

export default function RmseVsMaePage() {
  return (
    <article>
      <LessonHeader
        chips={["Regression", "Practitioner"]}
        title={<>RMSE vs MAE</>}
        intro={<>
          R² tells you how much variance you explained. But if you want to know
        "how many dollars am I off by, on average?", you need error metrics in
        the original units.
        </>}
      />

      <Backlinks label="Related" items={[
        { label: "R² and adjusted R²", href: "/learn/linear-regression/r-squared-and-adjusted" },
        { label: "Cross-validation", href: "/learn/linear-regression/cross-validation-bias-variance" },
        { label: "Why squared error?", href: "/learn/linear-regression/why-squared-error" },
      ]} />

      <div className="lesson">
        <h2>Mean Absolute Error (MAE)</h2>
        <p>
          MAE is exactly what it sounds like. Take the absolute value of every
          error, and find the average.
        </p>
        <MathBlock>{String.raw`\mathrm{MAE} = \frac{1}{N}\sum_{i=1}^{N} \lvert y_i - \hat y_i\rvert`}</MathBlock>
        <p>
          If you are predicting house prices and your MAE is $20,000, it means
          your predictions are off by $20,000 on average. It is perfectly
          intuitive and linear: an error of $100k is exactly twice as bad as an
          error of $50k.
        </p>

        <h2>Root Mean Squared Error (RMSE)</h2>
        <p>
          RMSE is the standard deviation of the residuals. It squares the
          errors, averages them, and takes the square root to get back to the
          original units.
        </p>
        <MathBlock>{String.raw`\mathrm{RMSE} = \sqrt{\frac{1}{N}\sum_{i=1}^{N} (y_i - \hat y_i)^2}`}</MathBlock>
        <p>
          Because OLS minimises the sum of squared errors, RMSE is the metric
          that the algorithm itself is optimising.
        </p>

        <h2>The quadratic penalty</h2>
        <p>
          In MAE, a $100k error is twice as bad as a $50k error. Inside RMSE&rsquo;s average, because of the square, a $100k error counts <strong>four times</strong> as much as a $50k error.
        </p>
        <p>
          This makes RMSE much more sensitive to a few large errors. Below, eleven points behave and the twelfth is up to you.
        </p>

        <LabFrame
          tryThis={<>Push the outlier from 0 to 10 and compare the two scores at each end. Which would you quote to somebody who only cares about a typical day?</>}
          insight={<>With no outlier they nearly agree: 0.31 and 0.35. With one point in twelve far off, MAE is 1.41 and RMSE is 2.56. Past a shift of about 3 both climb in a straight line, RMSE nearly twice as fast. So the distance between them is itself a clue: when RMSE is far above MAE, a few big misses are hiding in there.</>}
        >
          <ErrorMetricsLab />
        </LabFrame>

        <h2>Which one should you use?</h2>
        <p>
          It depends entirely on your business problem. Ask yourself: <em>How
          bad is a really big error?</em>
        </p>
        <div style={grid2}>
          <ChoiceCard title="Use RMSE when..." color="var(--warn)" 
            body="Large errors are disproportionately expensive. If being off by $100k bankrupts the company, but being off by $10k just costs a small fee, you want a metric that screams at you when large errors occur." />
          <ChoiceCard title="Use MAE when..." color="var(--good)" 
            body="All errors cost you linearly. If being off by $100k is exactly ten times as bad as being off by $10k, use MAE. It is also more robust to unavoidable outliers in your dataset." />
        </div>

        <Callout color="var(--c-neural)" title={<>The persistent gap</>}>
          Because of the math, RMSE will always be greater than or equal to
            MAE. They are only equal if every single error is exactly the same
            size. The larger the gap between your RMSE and MAE, the more variance
            there is in the sizes of your errors (i.e., you have some huge outliers).
        </Callout>

        <h2>Compute it yourself</h2>
        <p>
          Both metrics are a few lines from the error vector — and one call each in
          scikit-learn. Run it and watch RMSE sit above MAE.
        </p>
        <CodeBlock setup={REGRESSION_SETUP} fromScratch={codeScratch} withLibrary={codeLib} />

        <Backlinks label="On the same subject" items={[{ label: "The guess each error wants (evaluation)", href: "/learn/evaluation/the-guess-each-error-wants" }]} />

        <PrevNext
          prev={{ href: "/learn/linear-regression/r-squared-and-adjusted", label: "R² and adjusted R²" }}
          next={{ href: "/learn/linear-regression/cross-validation-bias-variance", label: "Cross-validation & bias–variance" }}
        />
      </div>
    </article>
  );
}

function ChoiceCard({ title, body, color }: { title: string; body: string; color: string }) {
  return (
    <div style={{ padding: "14px 16px", borderTop: `3px solid ${color}`, background: "var(--surface-2)", borderRadius: "0 0 12px 12px", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
      <div className="font-display" style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)", marginBottom: 6 }}>{title}</div>
      <p style={{ margin: 0, fontSize: 13.5, color: "var(--muted)", lineHeight: 1.6 }}>{body}</p>
    </div>
  );
}

const grid2: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14, margin: "1.4rem 0" };


