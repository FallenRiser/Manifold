import { ClosedFormVsGDLab } from "@/components/labs/ClosedFormVsGDLab";
import { CodeBlock } from "@/components/CodeBlock";
import { REGRESSION_SETUP } from "@/lib/runtimeSetup";
import { LessonHeader, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { Quiz } from "@/components/Quiz";

const codeScratch = `import numpy as np

rng = np.random.default_rng(0)
x = np.linspace(0, 10, 50)
y = 3 + 2*x + rng.normal(scale=1.5, size=50)
X = np.column_stack([np.ones_like(x), x])

# closed form: solve the normal equation in one shot
theta_cf = np.linalg.solve(X.T @ X, X.T @ y)

# gradient descent: iterate to the same place
theta_gd = np.zeros(2)
for _ in range(5000):
    theta_gd -= 0.01 * (2/len(y)) * X.T @ (X @ theta_gd - y)

print("closed form:     ", theta_cf.round(3))
print("gradient descent:", theta_gd.round(3))   # they converge to the same answer`;

const codeLib = `import numpy as np
from sklearn.linear_model import LinearRegression, SGDRegressor

rng = np.random.default_rng(0)
x = np.linspace(0, 10, 50)
y = 3 + 2*x + rng.normal(scale=1.5, size=50)
Xc = x.reshape(-1, 1)

cf = LinearRegression().fit(Xc, y)                      # closed form internally
gd = SGDRegressor(eta0=0.01, max_iter=5000, tol=None).fit(Xc, y)  # iterative

print("LinearRegression:", round(float(cf.intercept_), 3), round(float(cf.coef_[0]), 3))
print("SGDRegressor:    ", round(float(gd.intercept_[0]), 3), round(float(gd.coef_[0]), 3))`;

export const metadata = {
  title: "Closed-form vs gradient descent — Manifold",
  description:
    "Two algorithms, one answer. The normal equation is exact and instant; gradient descent is approximate and scalable. Here's how to think about the choice.",
};

export default function ClosedFormVsGDPage() {
  return (
    <article>
      <LessonHeader
        chips={["Regression", "Core idea"]}
        title={<>Closed-form vs gradient descent</>}
        intro={<>
          You now know both roads to the best-fit line. One finds the answer in a
        single step; the other wanders toward it iteratively. They reach the same
        destination — but in very different ways.
        </>}
      />

      <div className="lesson">
        <p>
          Here are both of them on the same ten students. The normal equation wins on elegance, and gradient descent wins on scale.
        </p>

        <LabFrame
          tryThis={<>Show both lines, then press Run GD and watch one chase the other. Reset and try α at 0.05 and at 0.50. How many steps does each need?</>}
          insight={<>Every run ends at an MSE of 1.48, the normal equation’s answer. Only the journey changes: 70 steps at 0.05, 14 at 0.22 and 2 at 0.50. That last one is a gift. With a single standardised feature the bowl is perfectly round, and 0.50 happens to be exactly the right step.</>}
        >
          <ClosedFormVsGDLab />
        </LabFrame>

        <h2>Why they always agree (for linear regression)</h2>
        <p>
          The loss surface for linear regression is a perfect convex bowl —
          quadratic in the parameters, exactly one minimum. The normal equation
          solves for the point where the gradient is zero (the bowl's floor).
          Gradient descent, given enough steps, rolls to that same floor.
          Different paths, identical destination.
        </p>
        <p>
          This agreement breaks down the moment the model is non-linear. A
          neural network has no closed form — its loss surface is full of saddle
          points and local minima. Gradient descent is the only general-purpose
          tool that survives the non-linear world.
        </p>

        <h2>The key trade-offs</h2>
        <div style={compGrid}>
          <TradeoffRow
            topic="Computational cost"
            ne="O(Np²) to form XᵀX + O(p³) to invert it"
            gd="O(Np) per step · runs for T steps"
            winner="ne"
            winnerNote="when p is small"
          />
          <TradeoffRow
            topic="Memory"
            ne="Must hold the full X matrix in RAM"
            gd="Can process data in mini-batches; never loads all at once"
            winner="gd"
            winnerNote="when N is huge"
          />
          <TradeoffRow
            topic="Hyperparameters"
            ne="None — it's a formula"
            gd="Learning rate α, batch size, stopping rule"
            winner="ne"
            winnerNote="for simplicity"
          />
          <TradeoffRow
            topic="Precision"
            ne="Exact (up to floating-point)"
            gd="Approximate; depends on convergence"
            winner="ne"
            winnerNote="always"
          />
          <TradeoffRow
            topic="Generalises to deep learning?"
            ne="No — requires a quadratic, convex loss"
            gd="Yes — works on any differentiable loss"
            winner="gd"
            winnerNote="for everything non-linear"
          />
          <TradeoffRow
            topic="Online / streaming data"
            ne="No — needs all data to form XᵀX"
            gd="Yes — update parameters as new data arrives"
            winner="gd"
            winnerNote="for production systems"
          />
        </div>

        <h2>The rule of thumb</h2>
        <div style={decisionBox}>
          <DecisionBranch
            condition="p < ~10,000 and data fits in RAM"
            action="Use the normal equation"
            color="var(--brand)"
          />
          <DecisionBranch
            condition="p is large, N is huge, or the model is non-linear"
            action="Use gradient descent (or an adaptive variant)"
            color="var(--c-neural)"
          />
          <DecisionBranch
            condition="You need regularisation (Ridge / Lasso)"
            action="Normal equation still works for Ridge (add λI inside); Lasso requires iterative methods"
            color="var(--good)"
          />
        </div>

        <h2>What you just learned</h2>
        <p>
          You've now seen linear regression from three angles: the geometric
          intuition (the line of best fit), the optimisation story (gradient
          descent rolling downhill), and the algebraic shortcut (the normal
          equation). Each one illuminates a different facet of the same
          underlying truth — and together they give you a mental model that
          transfers to far more complex models.
        </p>
        <p>
          Next, we scale up: one feature becomes many, and the line becomes a
          hyperplane. The math changes only in notation; the ideas stay exactly
          the same.
        </p>

        <div className="note" style={{ background: "var(--field-neural)" }}>
          <div className="note-title" style={{ color: "var(--c-neural)" }}>
            Interview-grade answer
          </div>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: 14.5, lineHeight: 1.6 }}>
            "When would you use the normal equation vs gradient descent?" —
            The normal equation is O(p³) in the number of features due to the
            matrix inversion. It's exact and requires no hyperparameters, making
            it ideal when p is small (e.g., fewer than ~10,000 features) and the
            data fits in memory. For large p, large N, non-linear models, or
            streaming data, gradient descent is the only practical option —
            it scales linearly with N per step and generalises to any
            differentiable loss.
          </p>
        </div>

        <h2>Both, side by side</h2>
        <p>
          Solve the normal equation in one line, then grind to the same coefficients
          with gradient descent. The library mirrors the split: <code>LinearRegression</code>
          {" "}is closed-form, <code>SGDRegressor</code> is iterative.
        </p>
        <CodeBlock setup={REGRESSION_SETUP} fromScratch={codeScratch} withLibrary={codeLib} />

        <Quiz
          questions={[
            {
              q: <>What does the normal equation actually compute?</>,
              options: ["An approximation that improves with more iterations", "The exact parameters where the loss gradient is zero, in one shot", "The gradient at a random starting point", "A regularised version of gradient descent"],
              answer: 1,
              explain: <>For a convex quadratic bowl there&rsquo;s exactly one point with zero gradient — the floor. The normal equation solves for it algebraically: no iterations, no learning rate, exact up to floating point.</>,
            },
            {
              q: <>When does gradient descent become the only practical choice?</>,
              options: ["Whenever the data has noise", "Small datasets with few features", "Huge N or p, streaming data, or any non-linear model", "When you need exact coefficients"],
              answer: 2,
              explain: <>The O(p³) inversion and the need to hold all data in RAM kill the closed form at scale — and non-linear models (neural nets) have no closed form at all. Gradient descent survives everywhere.</>,
            },
            {
              q: <>Why do the two methods land on the same line here?</>,
              options: ["Coincidence of this dataset", "The MSE surface is a convex bowl with a single minimum — all roads lead to its floor", "Because both use the same learning rate", "They don't — gradient descent is always slightly off"],
              answer: 1,
              explain: <>Convexity is the guarantee: one minimum, no local traps. GD converges to the same floor the formula solves for (to within convergence tolerance). Lose convexity and the agreement is gone — which is life in deep learning.</>,
            },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/linear-regression/the-normal-equation", label: "The normal equation" }}
          next={{ href: "/learn/linear-regression/multiple-linear-regression", label: "Multiple linear regression" }}
        />
      </div>
    </article>
  );
}

function TradeoffRow({
  topic, ne, gd, winner, winnerNote,
}: {
  topic: string; ne: string; gd: string; winner: "ne" | "gd"; winnerNote: string;
}) {
  return (
    <div style={{ background: "var(--surface-2)", borderRadius: 12, padding: "12px 14px", border: "1px solid var(--border)" }}>
      <div className="font-display" style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)", marginBottom: 8 }}>
        {topic}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <Cell
          label="Normal equation"
          val={ne}
          highlight={winner === "ne"}
          color="var(--brand)"
        />
        <Cell
          label="Gradient descent"
          val={gd}
          highlight={winner === "gd"}
          color="var(--c-neural)"
        />
      </div>
      <div style={{ marginTop: 6, fontSize: 11.5, color: "var(--faint)" }}>
        Prefer {winner === "ne" ? "closed-form" : "gradient descent"} · {winnerNote}
      </div>
    </div>
  );
}

function Cell({ label, val, highlight, color }: { label: string; val: string; highlight: boolean; color: string }) {
  return (
    <div style={{
      background: highlight ? `color-mix(in srgb, ${color} 8%, var(--surface))` : "transparent",
      border: highlight ? `1.5px solid color-mix(in srgb, ${color} 25%, var(--border))` : "1px solid transparent",
      borderRadius: 8, padding: "7px 10px",
    }}>
      <div style={{ fontSize: 10.5, fontWeight: 600, color, marginBottom: 3, textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</div>
      <div style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.5 }}>{val}</div>
    </div>
  );
}

function DecisionBranch({ condition, action, color }: { condition: string; action: string; color: string }) {
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
      <div style={{ width: 4, flexShrink: 0, borderRadius: 2, background: color, alignSelf: "stretch", minHeight: 36 }} />
      <div>
        <div style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 3 }}>if: <em>{condition}</em></div>
        <div style={{ fontSize: 13.5, fontWeight: 500, color: "var(--ink)" }}>→ {action}</div>
      </div>
    </div>
  );
}



const compGrid: React.CSSProperties = { display: "grid", gridTemplateColumns: "1fr", gap: 10, margin: "1.4rem 0" };
const decisionBox: React.CSSProperties = { background: "var(--canvas)", border: "1px solid var(--border-strong)", borderRadius: 12, padding: "4px 14px", margin: "1.4rem 0" };

