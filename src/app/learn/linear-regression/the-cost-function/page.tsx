import { M } from "@/components/Math";
import { CostFunctionLab } from "@/components/labs/CostFunctionLab";
import { CodeBlock } from "@/components/CodeBlock";
import { REGRESSION_SETUP } from "@/lib/runtimeSetup";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";

export const metadata = {
  title: "The cost function — Manifold",
  description: "Twelve residuals are twelve opinions. To choose between two lines, we need them to agree on one number. That's the cost function.",
};

export default function CostFunctionPage() {
  const fromScratch = `import numpy as np

X = np.array([1.4, 1.7, 2.0, 2.3, 2.5, 2.8, 3.1, 3.4, 3.7, 4.0, 4.2, 4.5])
y = np.array([245, 312, 279, 308, 401, 390, 437, 421, 490, 518, 572, 601])

def predict(slope, intercept, X):
    return slope * X + intercept

def mse(slope, intercept, X, y):
    residuals = y - predict(slope, intercept, X)   # each point's error
    return np.mean(residuals ** 2)                  # average squared error

# Compare three candidate lines
print(f"slope=90, intercept=120  → MSE = {mse(90, 120, X, y):.1f}")
print(f"slope=95, intercept=112  → MSE = {mse(95, 112, X, y):.1f}")
print(f"slope=50, intercept=200  → MSE = {mse(50, 200, X, y):.1f}")

# MAE for comparison (no squaring)
def mae(slope, intercept, X, y):
    return np.mean(np.abs(y - predict(slope, intercept, X)))

print(f"Best line MAE: {mae(95, 112, X, y):.1f}")`;

  const withLibrary = `import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error, mean_absolute_error, root_mean_squared_error

X = np.array([1.4,1.7,2.0,2.3,2.5,2.8,3.1,3.4,3.7,4.0,4.2,4.5]).reshape(-1, 1)
y = np.array([245,312,279,308,401,390,437,421,490,518,572,601])

model = LinearRegression().fit(X, y)
y_hat = model.predict(X)

# sklearn minimises MSE automatically
print(f"MSE:  {mean_squared_error(y, y_hat):.1f}")
print(f"RMSE: {root_mean_squared_error(y, y_hat):.1f}")
print(f"MAE:  {mean_absolute_error(y, y_hat):.1f}")`;

  return (
    <article>
      <LessonHeader
        chips={["Regression", "Beginner"]}
        title={<>The cost function</>}
        intro={<>
          Twelve residuals are twelve opinions. To compare two lines, we need them all to agree on
        one number. That number is the <em>cost</em>.
        </>}
      />

      <div className="lesson">
        <p>
          Last page, we met the residual — the gap between each prediction and the truth. With
          twelve training examples, we have twelve residuals. A computer can&rsquo;t optimise
          twelve numbers at once; it needs a single target to drive toward. The{" "}
          <strong>cost function</strong> (also called the <strong>loss function</strong>) is how
          we collapse those twelve numbers into one.
        </p>

        <h2>Why not just add them up?</h2>
        <p>
          The obvious move: sum all the residuals. But we saw that they cancel — a positive and a
          negative can offset each other perfectly, making a wildly wrong line look flawless. A
          line that predicts +10 for the first half of the data and −10 for the second half gets a
          total error of zero. That can&rsquo;t be right.
        </p>
        <p>
          We need a way to make all errors <em>positive</em>. Two obvious candidates:
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, margin: "1rem 0" }}>
          <div style={optionCard}>
            <div className="font-display" style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Absolute value</div>
            <span style={{ fontSize: 15 }}><M>{String.raw`|e_i|`}</M></span>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--muted)", lineHeight: 1.5 }}>Always positive. Off by 2 is twice as bad as off by 1. Has a sharp kink at zero.</p>
          </div>
          <div style={{ ...optionCard, borderColor: "color-mix(in srgb, var(--c-neural) 28%, var(--border))", background: "color-mix(in srgb, var(--c-neural) 6%, var(--surface-2))" }}>
            <div className="font-display" style={{ fontSize: 13, fontWeight: 600, color: "var(--c-neural)", marginBottom: 4 }}>Square it ← we use this</div>
            <span style={{ fontSize: 15 }}><M>{String.raw`e_i^2`}</M></span>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--muted)", lineHeight: 1.5 }}>Always positive. Off by 2 is <em>four</em> times as bad. Smooth everywhere.</p>
          </div>
        </div>
        <p>
          Squaring wins for reasons we&rsquo;ll explore fully on the next page. The main ones:
          it&rsquo;s mathematically smooth (which gradient descent loves), and it punishes large
          mistakes more than small ones.
        </p>

        <h2>Build the MSE</h2>
        <p>
          The three steps below turn twelve errors into a single number: square each one, add them up, and
          divide by how many there are. That number is the <strong>Mean Squared Error</strong>.
        </p>

        <LabFrame
          tryThis={<>This line is plainly too flat. Before you press 2, look at what its errors add up to. Then press 2 and find the biggest square.</>}
          insight={<>The errors add up to 0.00, so by that measure a bad line looks perfect. Squared, they add up to 13.28, and one point, the second from the right, owns a quarter of that. A square can’t cancel anything, and it makes the biggest miss impossible to overlook.</>}
        >
          <CostFunctionLab />
        </LabFrame>

        <p>
          That final number — the MSE — is what we&rsquo;ll minimise. Every training algorithm
          in this track is just a different method for finding the slope and intercept that push
          the MSE as low as it can go.
        </p>

        <h2>Cost vs loss: same idea, different scale</h2>
        <p>
          You&rsquo;ll hear both <strong>loss</strong> and <strong>cost</strong> in the wild, and
          people use them interchangeably. The subtle distinction: the <em>loss</em> is sometimes
          the error on a single example (eᵢ²), while the <em>cost</em> is the average over all
          examples. In practice, both words almost always mean the total average, including in this
          track. Don&rsquo;t let the vocabulary trip you up.
        </p>

        <h2>Why average instead of sum?</h2>
        <p>
          Dividing by N is optional mathematically — the minimum is at the same place either way.
          But averaging has practical benefits: the MSE stays in the same ballpark regardless of
          dataset size, which makes hyperparameters like the learning rate transferable between
          experiments. Always prefer the average.
        </p>

        <Callout color="var(--c-neural)" title={<>The formula to know</>}>
          <M>{String.raw`\mathrm{MSE} = \tfrac{1}{N}\sum_{i=1}^{N}(y_i - \hat{y}_i)^2`}</M> — the average squared
            difference between actual and predicted values. It&rsquo;s always non-negative, is zero only for a perfect
            fit, and grows fast as errors grow large. This is the number we will minimise for the rest of this track.
        </Callout>

        <h2>The code</h2>
        <p>
          Computing MSE by hand makes the formula concrete. Notice that
          squaring flips all negatives positive — then we just average.
        </p>

        <CodeBlock setup={REGRESSION_SETUP} fromScratch={fromScratch} withLibrary={withLibrary} />

        <PrevNext
          prev={{ href: "/learn/linear-regression/what-is-error", label: "What is error?" }}
          next={{ href: "/learn/linear-regression/why-squared-error", label: "Why squared error?" }}
        />
      </div>
    </article>
  );
}







const optionCard: React.CSSProperties = {
  background: "var(--surface-2)", border: "1px solid var(--border)",
  borderRadius: 12, padding: "12px 14px",
};
