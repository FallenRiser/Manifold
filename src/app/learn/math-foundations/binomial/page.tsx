import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { BinomialLab } from "@/components/labs/BinomialLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { BINOMIAL_PROBLEMS } from "@/content/math/binomial";

export const metadata = {
  title: "Uniform, Bernoulli and binomial — Manifold",
  description:
    "Count the successes in n independent tries. Where the binomial formula comes from, its mean, spread and peak, how to spot a count that isn't binomial, and what to use when you draw without putting back or wait for the first success. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "8px 14px 8px 0", textAlign: "left", verticalAlign: "top" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };
const r = String.raw;

export default function BinomialPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Probability", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 50 minutes, and the practice is most of it"
        title={<>Uniform, Bernoulli and binomial</>}
        intro={<>Flip a fair coin 100 times and you expect about 50 heads. But if you did it over and over, how often would you get
          <em> exactly</em> 50?</>}
      />

      <div className="lesson">
        <h2>The two simplest ones</h2>
        <p>
          <strong>Uniform:</strong> <M>n</M> values, all equally likely, like a fair die. For the values 1 to <M>n</M>, the mean is the
          middle, <M>{r`\tfrac{n+1}2`}</M>, and the variance is <M>{r`\tfrac{n^2 - 1}{12}`}</M>. If the values start somewhere else, the mean
          moves with them and the variance doesn&rsquo;t.
        </p>
        <p>
          <strong>Bernoulli:</strong> one try that succeeds with probability <M>p</M>. Write 1 for success and 0 for failure. The mean is{" "}
          <M>p</M>. Since <M>{r`1^2 = 1`}</M> and <M>{r`0^2 = 0`}</M>, the average square is also <M>p</M>, so the variance is{" "}
          <M>{r`p - p^2 = p(1 - p)`}</M>. It&rsquo;s largest at <M>{r`p = \tfrac12`}</M>, where you know least about what will happen.
        </p>

        <h2>Many tries, one count</h2>
        <p>
          Now try <M>n</M> times and let <M>X</M> be the number of successes. Say you want exactly 2 successes in 5 tries. One way is{" "}
          <em>yes, yes, no, no, no</em>, with probability <M>{r`p^2(1 - p)^3`}</M>. Every other order has that same probability, because
          it&rsquo;s the same five factors shuffled. And there are <M>{r`\binom52 = 10`}</M> orders.
        </p>
        <MathBlock>{r`P(X = k) = \underbrace{\binom nk}_{\text{how many orders}} \; \underbrace{p^k (1 - p)^{n - k}}_{\text{chance of each}}`}</MathBlock>
        <p>That&rsquo;s the <strong>binomial distribution</strong>, and it needs four things:</p>
        <ul>
          <li>the number of tries is fixed before you start</li>
          <li>each try is a yes or a no</li>
          <li>the chance of a yes is the same every time</li>
          <li>the tries don&rsquo;t affect each other</li>
        </ul>

        <PredictPrompt
          accent={LIME}
          prompt={<>100 flips of a fair coin. What is the chance of exactly 50 heads?</>}
          options={["About 50%", "About 25%", "About 8%", "Under 1%"]}
          nudge="Locked in. In the lab, set the chance to 0.5 and the tries to 10, then drag the tries up to 100."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Keep the chance at 0.5 and the question on &ldquo;exactly&rdquo;. Follow the tallest bar from 10 tries to 100. Then
            switch to &ldquo;at most&rdquo; and see how a range behaves differently from a single value.</>}
          insight={<>With 10 flips, exactly 5 heads happens 24.6% of the time. With 100, exactly 50 happens only 8%. The spread grows
            like <M>{r`\sqrt n`}</M>, so more and more values share the same total and even the best one gets less. Being <em>near</em> 50 gets
            surer. Being <em>at</em> 50 gets rarer.</>}
        >
          <BinomialLab />
        </LabFrame>

        <h2>Mean and spread without the formula</h2>
        <p>
          <M>X</M> is a sum of <M>n</M> yes-or-no variables. Averages add, so <M>{r`E[X] = np`}</M>. Variances add too when the pieces are
          independent, and here they are:
        </p>
        <MathBlock>{r`E[X] = np, \qquad \operatorname{Var}(X) = np(1 - p).`}</MathBlock>
        <p>
          The variance is always smaller than the mean. So if you&rsquo;re given both, divide: <M>{r`\operatorname{Var}/E = 1 - p`}</M>.
        </p>
        <p>
          For the <strong>peak</strong>, compare neighbours instead of computing bars. <M>{r`P(X = k+1)`}</M> is larger than{" "}
          <M>{r`P(X = k)`}</M> as long as <M>{r`k + 1 < (n + 1)p`}</M>. So the most likely value is <M>{r`(n+1)p`}</M> rounded down. If it&rsquo;s
          already a whole number, that value and the one below it tie.
        </p>

        <Callout color={LIME} title="Turn the words into an inequality before you calculate">
          <p style={{ marginBottom: 0 }}>
            &ldquo;At least 3&rdquo; is <M>{r`X \ge 3`}</M>. &ldquo;More than 3&rdquo; is <M>{r`X \ge 4`}</M>. &ldquo;Fewer than 3&rdquo; is{" "}
            <M>{r`X \le 2`}</M>. Then count the terms on both sides and add the shorter side. &ldquo;At least 1&rdquo; is always{" "}
            <M>{r`1 - (1 - p)^n`}</M>, one term instead of <M>n</M>.
          </p>
        </Callout>

        <h2>Counts that only look binomial</h2>
        <p>
          <strong>You don&rsquo;t put things back.</strong> Take 3 parts from a box of 10 with 4 faulty. After each part the box has changed, so
          the tries affect each other. Count sets instead:
        </p>
        <MathBlock>{r`P(X = k) = \frac{\binom{K}{k}\binom{N-K}{n-k}}{\binom Nn} \qquad (K \text{ of the } N \text{ are faulty, you take } n)`}</MathBlock>
        <p>
          This is the <strong>hypergeometric</strong> distribution. Its mean is still <M>{r`n \times \tfrac KN`}</M>. Its spread is smaller, because
          every faulty part you find leaves fewer behind. When the box is huge compared with your handful, the two agree.
        </p>
        <p>
          <strong>You don&rsquo;t know how many tries there will be.</strong> If you go on until the first success, the number of tries is{" "}
          <strong>geometric</strong>:
        </p>
        <MathBlock>{r`P(T = k) = (1-p)^{k-1}p, \qquad P(T > k) = (1-p)^k, \qquad E[T] = \frac1p.`}</MathBlock>
        <p>
          It also has no memory. After ten failures the wait ahead is just what it was at the start, because the coin doesn&rsquo;t know about
          them. If you&rsquo;re waiting for success number <M>s</M>, the last try must be a success and the other <M>{r`s - 1`}</M> can sit anywhere
          before it: <M>{r`\binom{k-1}{s-1}p^s(1-p)^{k-s}`}</M>.
        </p>
        <div style={{ overflowX: "auto", margin: "1.4rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 520 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}></th><th style={cell}>Use it for</th><th style={cell}>Mean</th><th style={cell}>Variance</th></tr>
            </thead>
            <tbody>
              <tr style={line}><td style={cell}><strong>Uniform</strong></td><td style={cell}>1 to <M>n</M>, all alike</td><td style={cell}><M>{r`\tfrac{n+1}{2}`}</M></td><td style={cell}><M>{r`\tfrac{n^2-1}{12}`}</M></td></tr>
              <tr style={line}><td style={cell}><strong>Bernoulli</strong></td><td style={cell}>one yes or no</td><td style={cell}><M>p</M></td><td style={cell}><M>{r`p(1-p)`}</M></td></tr>
              <tr style={line}><td style={cell}><strong>Binomial</strong></td><td style={cell}>successes in <M>n</M> tries</td><td style={cell}><M>{r`np`}</M></td><td style={cell}><M>{r`np(1-p)`}</M></td></tr>
              <tr style={line}><td style={cell}><strong>Hypergeometric</strong></td><td style={cell}>the same, not putting back</td><td style={cell}><M>{r`n\tfrac KN`}</M></td><td style={cell}>smaller than the binomial&rsquo;s</td></tr>
              <tr><td style={cell}><strong>Geometric</strong></td><td style={cell}>tries up to the first success</td><td style={cell}><M>{r`\tfrac1p`}</M></td><td style={cell}><M>{r`\tfrac{1-p}{p^2}`}</M></td></tr>
            </tbody>
          </table>
        </div>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeBinom} />
        <CodeOutput>{outBinom}</CodeOutput>
        <p>Same mean on both sides of the last comparison. The handful taken without putting back is less spread out.</p>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="0.4096, 0.7373, 0.8"
          title="Five cases, right 80% of the time"
          technique="check the four conditions, then count orders"
          given={<>A model is right on each case with probability 0.8, independently. On 5 cases, what is the chance that exactly 4 are right?
            At least 4? And what is the variance of the number right?</>}
          read={<>A fixed 5 tries, each right or wrong, the same chance, independent. Binomial.</>}
          plan={<>One formula for exactly 4. &ldquo;At least 4&rdquo; adds only one more term, so the direct way is the short one.</>}
          steps={[
            { math: r`P(X = 4) = \binom54 (0.8)^4 (0.2) = 5 \times 0.4096 \times 0.2 = 0.4096`, why: <>Five orders: the one mistake can be anywhere.</> },
            { math: r`P(X \ge 4) = 0.4096 + 0.8^5 = 0.4096 + 0.3277 = 0.7373`, why: <>Add the chance that all five are right.</> },
            { math: r`\operatorname{Var}(X) = 5 \times 0.8 \times 0.2 = 0.8`, why: <>No need for the bars.</> },
          ]}
          answer={<>0.4096, 0.7373 and 0.8.</>}
          check={<>The mean is 4, and <M>{r`(n+1)p = 4.8`}</M> puts the peak at 4. A probability of 41% for the peak of a short list is
            believable.</>}
          trap={<>Leaving out <M>{r`\binom54`}</M>. That gives 0.082, the chance that the mistake is on one <em>particular</em> case.</>}
        />

        <Worked
          n={2}
          verify="0.3, 0.288"
          title="With and without putting back"
          technique="ask whether one draw changes the next"
          given={<>A box has 10 parts and 4 are faulty. You take 3. What is the chance of exactly 2 faulty ones? What would it be if you put each
            part back before taking the next?</>}
          read={<>The same words, but in the first case the box remembers.</>}
          plan={<>Without putting back, count sets of 3. With putting back, it&rsquo;s binomial with <M>{r`p = 0.4`}</M>.</>}
          steps={[
            { math: r`\frac{\binom42 \binom61}{\binom{10}3} = \frac{6 \times 6}{120} = 0.3`, why: <>Two of the 4 faulty, one of the 6 good.</> },
            { math: r`\binom32 (0.4)^2(0.6) = 3 \times 0.096 = 0.288`, why: <>Now every draw sees the same box.</> },
          ]}
          answer={<>0.3 without, 0.288 with.</>}
          check={<>One draw at a time without putting back: <M>{r`3 \times \tfrac{4}{10} \cdot \tfrac39 \cdot \tfrac68 = 0.3`}</M>. The three orders come
            out equal, which is why counting sets works.</>}
          trap={<>Using the binomial because the numbers are handy. It&rsquo;s a fair approximation only when the box is much bigger than the
            handful.</>}
        />

        <Worked
          n={3}
          verify="6, 5, 6"
          title="The most likely count"
          technique="(n + 1)p, rounded down, with a tie when it's whole"
          given={<>Each visitor signs up with probability 0.3. What is the most likely number of sign-ups among 20 visitors? Among 19?</>}
          read={<>The peak of two binomials. No probabilities are asked for.</>}
          plan={<>Use the comparison of neighbours. Watch for a whole number.</>}
          steps={[
            { math: r`n = 20: \quad 21 \times 0.3 = 6.3 \;\Rightarrow\; 6`, why: <>The bars rise up to 6 and fall afterwards.</> },
            { math: r`n = 19: \quad 20 \times 0.3 = 6 \;\Rightarrow\; 5 \text{ and } 6 \text{ tie}`, why: <>At <M>{r`k + 1 = (n+1)p`}</M> the neighbours are equal.</> },
          ]}
          answer={<>6 for 20 visitors. For 19, both 5 and 6.</>}
          check={<>For 19: <M>{r`\frac{P(6)}{P(5)} = \frac{14}{6} \cdot \frac{0.3}{0.7} = 1`}</M>.</>}
          trap={<>Rounding the mean. For 19 it&rsquo;s 5.7, which rounds to 6 and misses the tie.</>}
        />

        <Worked
          n={4}
          verify="0.512, 0.0551, 15"
          title="Waiting for the third yes"
          technique="the last try is fixed, the others can be anywhere before it"
          given={<>Each call you make succeeds with probability 0.2. What is the chance that the first success comes on call 4 or later? That the{" "}
            <em>third</em> success comes exactly on call 8? How many calls do you expect to make for three successes?</>}
          read={<>The number of calls isn&rsquo;t fixed, so this isn&rsquo;t binomial. But the first seven calls are.</>}
          plan={<>&ldquo;Call 4 or later&rdquo; says that three calls failed. &ldquo;Third on call 8&rdquo; says two successes in seven calls, then
            one more.</>}
          steps={[
            { math: r`P(T > 3) = 0.8^3 = 0.512`, why: <>Nothing after the first three calls matters.</> },
            { math: r`\binom72 (0.2)^2 (0.8)^5 \times 0.2 = 21 \times 0.04 \times 0.32768 \times 0.2 = 0.0551`, why: <>Call 8 itself has to be a success.</> },
            { math: r`\frac1{0.2} \times 3 = 15`, why: <>Three waits, one after another, 5 calls each. Averages add.</> },
          ]}
          answer={<>0.512, 0.0551 and 15 calls.</>}
          check={<>The mean of 15 is well past 8, so a small probability at 8 is right.</>}
          trap={<>Using <M>{r`\binom83`}</M>. That also counts orders where the third success came earlier than call 8.</>}
        />

        <Proof title="the variances, and the peak" color={LIME}>
          <p>
            <strong>Binomial.</strong> Write <M>{r`X = I_1 + \cdots + I_n`}</M>. Squaring gives <M>n</M> terms <M>{r`I_i^2 = I_i`}</M> and{" "}
            <M>{r`n(n-1)`}</M> terms <M>{r`I_i I_j`}</M>. Independence makes <M>{r`E[I_i I_j] = p \cdot p`}</M>, so
          </p>
          <MathBlock>{r`\operatorname{Var}(X) = \underbrace{np + n(n-1)p^2}_{E[X^2]} - (np)^2 = np - np^2 = np(1 - p).`}</MathBlock>
          <p>
            <strong>Uniform.</strong> With <M>{r`1^2 + \cdots + n^2 = \tfrac{n(n+1)(2n+1)}6`}</M>,
          </p>
          <MathBlock>{r`\operatorname{Var} = \frac{(n+1)(2n+1)}{6} - \frac{(n+1)^2}{4} = \frac{(n+1)\big(2(2n+1) - 3(n+1)\big)}{12} = \frac{(n+1)(n-1)}{12}.`}</MathBlock>
          <p>
            <strong>Geometric.</strong> One step ahead, with <M>{r`q = 1 - p`}</M>: after a failure the wait is <M>{r`1 + T'`}</M> with a fresh{" "}
            <M>{r`T'`}</M>. So <M>{r`E[T^2] = p + q\,E[(1 + T')^2] = 1 + 2q\,E[T] + q\,E[T^2]`}</M>. Put in <M>{r`E[T] = \tfrac1p`}</M>:
          </p>
          <MathBlock>{r`E[T^2] = \frac{1 + 2q/p}{p} = \frac{1 + q}{p^2}, \qquad \operatorname{Var}(T) = \frac{1+q}{p^2} - \frac1{p^2} = \frac{q}{p^2}.`}</MathBlock>
          <p>
            <strong>The peak.</strong> Divide neighbours and nearly everything cancels:
          </p>
          <MathBlock>{r`\frac{P(X = k+1)}{P(X = k)} = \frac{n-k}{k+1} \cdot \frac{p}{1-p} > 1 \iff (n - k)p > (k+1)(1-p) \iff k + 1 < (n+1)p.`}</MathBlock>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Seeing a binomial where nobody mentions one, and choosing not to add its terms. Look for a symmetry that adds half of them at once,
          an imagined game that&rsquo;s played to the end, or a factor that slips into <M>{r`\binom nk`}</M>.
        </p>
        <Practice accent={LIME} problems={BINOMIAL_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/expectation-and-variance", label: <>← Expectation and first-step thinking</> }}
          next={{ href: "/learn/math-foundations/poisson", label: <>Next up · Poisson →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: the number of cases a model gets right on a test set is binomial, and that&rsquo;s why{" "}
          <Link href="/learn/statistical-inference" style={link}>an accuracy has a spread</Link>.
        </p>
      </div>
    </article>
  );
}

const codeBinom = `def binom(n, p, k):
    return math.comb(n, k) * p**k * (1 - p)**(n - k)

for n in (10, 100, 1000):
    print(f"{n:5} flips, exactly half heads: {binom(n, 0.5, n // 2):.4f}")

def mean_var(chances):
    m = sum(k * c for k, c in enumerate(chances))
    return round(m, 4), round(sum(k * k * c for k, c in enumerate(chances)) - m * m, 4)

back = [binom(3, 0.4, k) for k in range(4)]
keep = [math.comb(4, k) * math.comb(6, 3 - k) / math.comb(10, 3) for k in range(4)]
print("3 parts, put back:     mean and variance", mean_var(back))
print("3 parts, not put back: mean and variance", mean_var(keep))`;

const outBinom = `   10 flips, exactly half heads: 0.2461
  100 flips, exactly half heads: 0.0796
 1000 flips, exactly half heads: 0.0252
3 parts, put back:     mean and variance (1.2, 0.72)
3 parts, not put back: mean and variance (1.2, 0.56)`;
