import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { Quiz } from "@/components/Quiz";
import { CLTLab } from "@/components/labs/CLTLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { CLT_PROBLEMS } from "@/content/math/clt";

export const metadata = {
  title: "The law of large numbers & the CLT — Manifold",
  description:
    "Averages settle on the truth, and sums of many small things take the shape of a bell. How to use that by hand for sums, averages, binomials and Poisson counts, when to move the cut by half a step, how many cases you need, and when it fails. A lab, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "9px 16px 9px 0", textAlign: "left", verticalAlign: "middle" };
const line: React.CSSProperties = { borderBottom: "1px solid var(--border)" };
const r = String.raw;

export default function LlnCltPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Probability", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 55 minutes, and the practice is most of it"
        title={<>The law of large numbers &amp; the CLT</>}
        intro={<>One die is as flat as can be. Add up thirty of them and the total makes a bell. Do it with a crooked die, or a rare yes-or-no, and you get the same bell
          again.</>}
      />

      <div className="lesson">
        <h2>Averages settle down</h2>
        <p>
          Take <M>n</M> independent draws, each with mean <M>{r`\mu`}</M> and variance <M>{r`\sigma^2`}</M>. Averages add, and for independent draws{" "}
          <Link href="/learn/math-foundations/independence" style={link}>variances add</Link>:
        </p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 15, minWidth: 380 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border-strong)" }}><th style={cell}></th><th style={cell}>mean</th><th style={cell}>variance</th><th style={cell}>standard deviation</th></tr></thead>
            <tbody>
              <tr style={line}><td style={cell}>the sum <M>{r`S_n`}</M></td><td style={cell}><M>{r`n\mu`}</M></td><td style={cell}><M>{r`n\sigma^2`}</M></td><td style={cell}><M>{r`\sigma\sqrt n`}</M>, grows</td></tr>
              <tr><td style={cell}>the average <M>{r`\bar X_n`}</M></td><td style={cell}><M>{r`\mu`}</M></td><td style={cell}><M>{r`\sigma^2/n`}</M></td><td style={cell}><M>{r`\sigma/\sqrt n`}</M>, shrinks</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          The spread of the average goes to 0, so the average closes in on <M>{r`\mu`}</M>. That&rsquo;s the <strong>law of large numbers</strong>. It&rsquo;s why a frequency
          estimates a probability, and why the loss on a big test set tells you about the world.
        </p>
        <p>
          The <em>sum</em> doesn&rsquo;t settle at all. After a million coin flips the share of heads is close to a half, while the <em>number</em> of heads is typically 500 away from
          half a million. Nothing gets paid back. Old luck just gets diluted.
        </p>

        <h2>And their shape becomes a bell</h2>
        <PredictPrompt
          accent={LIME}
          prompt={<>A game pays nothing 70% of the time, 1 coin 20% of the time and 6 coins 10% of the time. You play 40 times and add up the winnings. What shape does the total
            have?</>}
          options={["Lopsided, like the game", "Three separate humps", "Close to a symmetric bell"]}
          nudge="Locked in. Choose “a lopsided game” in the lab, and slide n from 1 to 40."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Take each source from 1 draw up to 60. Which one needs the most draws before the bars fit the curve? Then go back to about 10 draws and compare the three numbers at
            the bottom.</>}
          insight={<>Every source ends up on the bell with its own mean and spread. The die is there after about 4 draws, and the lopsided game takes more than 30. At small <M>n</M>,
            cutting the curve half a step past the last bar usually gets you much closer to the exact answer.</>}
        >
          <CLTLab />
        </LabFrame>

        <p>
          That&rsquo;s the <strong>central limit theorem</strong>. The sum of many independent draws from the same distribution is nearly normal, whatever that distribution looks like, as
          long as its variance is finite:
        </p>
        <MathBlock>{r`\frac{S_n - n\mu}{\sigma\sqrt n} = \frac{\bar X_n - \mu}{\sigma/\sqrt n} \;\longrightarrow\; N(0, 1).`}</MathBlock>
        <p>
          By hand it&rsquo;s always the same four steps. Find the mean of the sum. Find its standard deviation. Count how many of those the cut lies from the mean. Look that number up in
          the <Link href="/learn/statistical-inference/the-standard-normal" style={link}>table of <M>{r`\Phi`}</M></Link>.
        </p>

        <h2>Sums in disguise</h2>
        <ul>
          <li>A <strong>binomial</strong> is a sum of <M>n</M> yes-or-no draws: mean <M>{r`np`}</M>, variance <M>{r`np(1-p)`}</M>. The bell fits well once both{" "}
            <M>{r`np`}</M> and <M>{r`n(1-p)`}</M> are about 10 or more.</li>
          <li>A <strong>Poisson</strong> count with a large rate is a sum of many smaller Poisson counts: mean <M>{r`\lambda`}</M>, variance <M>{r`\lambda`}</M>.</li>
          <li>The <strong>time of the 100th event</strong> is a sum of 100 exponential gaps.</li>
          <li>The log of a <strong>product</strong> is a sum of logs. So products of many random factors aren&rsquo;t normal, but their logs are.</li>
        </ul>

        <h2>Half a step for whole numbers</h2>
        <p>
          A count sits on whole numbers and the bell doesn&rsquo;t. The bar for 60 covers the stretch from 59.5 to 60.5. So &ldquo;at least 60&rdquo; begins at 59.5:
        </p>
        <MathBlock>{r`P(X \ge 60) \approx P(N > 59.5), \qquad P(X \le 60) \approx P(N < 60.5), \qquad P(X = 60) \approx P(59.5 < N < 60.5).`}</MathBlock>
        <p>
          This is the <strong>continuity correction</strong>. Say to yourself which whole numbers are in, and put the cut halfway to the first one that&rsquo;s out. Weights and times need no
          correction.
        </p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeClt} />
        <CodeOutput>{outClt}</CodeOutput>

        <h2>How many do you need?</h2>
        <p>
          You want the average to be within <M>{r`\varepsilon`}</M> of the truth with 95% probability. Then 1.96 standard deviations of the average must fit into{" "}
          <M>{r`\varepsilon`}</M>:
        </p>
        <MathBlock>{r`1.96\,\frac{\sigma}{\sqrt n} \le \varepsilon \quad\Longleftrightarrow\quad n \ge \left(\frac{1.96\,\sigma}{\varepsilon}\right)^2.`}</MathBlock>
        <p>
          Always round up. Being twice as exact costs four times as many. For a share you don&rsquo;t know yet, use the worst case <M>{r`\sigma = \tfrac12`}</M>.
        </p>

        <Callout color={LIME} title="What it needs, and what it doesn't promise">
          <p>
            The draws must be <strong>independent</strong>, or nearly. Ten copies of one draw are still one draw. The variance must be <strong>finite</strong>. With a tail as heavy as{" "}
            <M>{r`1/x^2`}</M>, the average never settles.
          </p>
          <p style={{ marginBottom: 0 }}>
            It speaks about the sum, never about single draws, which keep their own shape for ever. It&rsquo;s a limit, and it&rsquo;s weakest far out in the tails. When you need a
            guarantee for the <M>n</M> you have, use <Link href="/learn/math-foundations/hoeffding" style={link}>Hoeffding&rsquo;s inequality</Link>. And no fixed number, 30 included, is
            enough for every source, as the lopsided game shows.
          </p>
        </Callout>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="0.0228, 0.1056"
          title="An average and a total"
          technique="mean, spread, distance in spreads, table"
          given={<>64 independent draws have mean 10 and standard deviation 4 each. What is the chance that their average is above 11? That their total is below 600? Give four decimal
            places.</>}
          read={<>One question about the average and one about the sum. They have different spreads.</>}
          plan={<>The average has spread <M>{r`4/8`}</M>, and the sum has <M>{r`4 \times 8`}</M>.</>}
          steps={[
            { math: r`z = \frac{11 - 10}{4/\sqrt{64}} = \frac{1}{0.5} = 2, \qquad 1 - \Phi(2) = 0.0228`, why: <>Two standard deviations above.</> },
            { math: r`z = \frac{600 - 640}{4\sqrt{64}} = \frac{-40}{32} = -1.25, \qquad \Phi(-1.25) = 0.1056`, why: <>The total has mean 640 and spread 32.</> },
          ]}
          answer={<>0.0228 and 0.1056.</>}
          check={<>Do the second one with the average: <M>{r`600/64 = 9.375`}</M>, and <M>{r`(9.375 - 10)/0.5 = -1.25`}</M>. The same.</>}
          trap={<>Dividing by 4 instead of 0.5. That treats the average like a single draw, and gives 0.40.</>}
        />

        <Worked
          n={2}
          verify="0.0287"
          title="Sixty heads or more"
          technique="binomial as a sum, with half a step"
          given={<>A fair coin is flipped 100 times. Use the normal curve to estimate the chance of at least 60 heads, to four decimal places.</>}
          read={<>A count, so whole numbers. 60 itself is in.</>}
          plan={<>Mean 50, variance 25. Start at 59.5.</>}
          steps={[
            { math: r`\mu = 50, \qquad \sigma = \sqrt{100 \times \tfrac12 \times \tfrac12} = 5`, why: <>A binomial&rsquo;s mean and spread.</> },
            { math: r`z = \frac{59.5 - 50}{5} = 1.9, \qquad 1 - \Phi(1.9) = 0.0287`, why: <>59 is out and 60 is in, so cut between them.</> },
          ]}
          answer={<>0.0287.</>}
          check={<>The exact binomial gives 0.0284.</>}
          trap={<>Cutting at 60 gives 0.0228, a fifth too low. Half of the bar for 60 is missing.</>}
        />

        <Worked
          n={3}
          verify="0.0202"
          title="A busy hour"
          technique="a Poisson count with a large rate is nearly normal"
          given={<>A server gets 100 requests a minute on average, as a Poisson stream. It can handle 120. Estimate the chance that a minute brings more than 120, to four decimal
            places.</>}
          read={<>&ldquo;More than 120&rdquo; starts at 121.</>}
          plan={<>Mean 100, and standard deviation <M>{r`\sqrt{100} = 10`}</M>. Cut at 120.5.</>}
          steps={[
            { math: r`z = \frac{120.5 - 100}{10} = 2.05`, why: <>120 is out and 121 is in.</> },
            { math: r`1 - \Phi(2.05) = 0.0202`, why: <>About one minute in 50.</> },
          ]}
          answer={<>0.0202.</>}
          check={<>The exact Poisson value is 0.0227. A Poisson leans a little to the right, so far out on that side the bell is slightly too low.</>}
          trap={<>Using a standard deviation of 100. For a Poisson count that&rsquo;s the variance.</>}
        />

        <Worked
          n={4}
          verify="1068, 385"
          title="How large a survey?"
          technique="solve for n, and round up"
          given={<>You want to estimate a share to within 0.03, with 95% probability. How many people do you need if you know nothing about the share? How many if you already know that
            it&rsquo;s about 0.1?</>}
          read={<>The spread of one yes-or-no answer is <M>{r`\sqrt{p(1-p)}`}</M>, and you don&rsquo;t know <M>p</M>.</>}
          plan={<>Take the worst case <M>{r`p(1-p) = \tfrac14`}</M> first. Then use 0.09.</>}
          steps={[
            { math: r`n \ge \frac{1.96^2 \times 0.25}{0.03^2} = 1067.1 \;\Rightarrow\; 1068`, why: <>Rounding down would just miss.</> },
            { math: r`n \ge \frac{1.96^2 \times 0.09}{0.03^2} = 384.2 \;\Rightarrow\; 385`, why: <>A share near 0 or 1 varies less.</> },
          ]}
          answer={<>1068 and 385.</>}
          check={<>The size of the country never came up. About a thousand people is what national polls use.</>}
          trap={<>Rounding 384.2 to 384. The condition says <em>at least</em>.</>}
        />

        <Proof title="why the average settles, and why the bell" color={LIME}>
          <p>
            <strong>Settling.</strong> By <Link href="/learn/math-foundations/markov-chebyshev" style={link}>Chebyshev&rsquo;s inequality</Link>, a variable is more than{" "}
            <M>{r`\varepsilon`}</M> from its mean with probability at most its variance over <M>{r`\varepsilon^2`}</M>:
          </p>
          <MathBlock>{r`P\big(|\bar X_n - \mu| > \varepsilon\big) \le \frac{\sigma^2}{n\varepsilon^2} \to 0.`}</MathBlock>
          <p>
            <strong>The bell.</strong> Let <M>{r`Z_i`}</M> be the draws, standardised to mean 0 and variance 1. The{" "}
            <Link href="/learn/math-foundations/mgf" style={link}>moment-generating function</Link> <M>{r`M(t) = E[e^{tZ}]`}</M> starts like{" "}
            <M>{r`1 + t \cdot 0 + \tfrac{t^2}2 \cdot 1 + \cdots`}</M>. For a sum of independent terms these functions multiply, so for{" "}
            <M>{r`(Z_1 + \cdots + Z_n)/\sqrt n`}</M>:
          </p>
          <MathBlock>{r`M\!\left(\tfrac{t}{\sqrt n}\right)^n = \left(1 + \frac{t^2}{2n} + \text{(terms that shrink faster)}\right)^n \;\longrightarrow\; e^{t^2/2}.`}</MathBlock>
          <p>
            That&rsquo;s the function of a standard normal, and it belongs to no other distribution. Notice what survived: the mean and the variance. Lean, humps and gaps sit in the higher
            terms, and dividing by <M>{r`\sqrt n`}</M> wipes them out. (This version needs <M>M</M> to exist. A finite variance is enough, with a little more work.)
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Finding the sum. Nothing here is labelled as one: it&rsquo;s a rounding error, a product, a vote, the time of a late event. Once you&rsquo;ve named the pieces that get added, the four steps
          do the rest.
        </p>
        <Practice accent={LIME} problems={CLT_PROBLEMS} />

        <Quiz
          title="Checkpoint · probability"
          accent={LIME}
          questions={[
            {
              q: <>You know how often a sick person tests positive. You want to know how often a positive person is sick. You need…</>,
              options: ["the same number, read the other way", "Bayes' rule, with how common the illness is", "the central limit theorem"],
              answer: 1,
              explain: <>The two conditionals can be miles apart. Bayes turns one into the other, and it needs the share of sick people to do it.</>,
            },
            {
              q: <>X and Y have correlation 0. Then…</>,
              options: ["they're independent", "no straight-line trend, but one may still depend on the other", "they have the same mean"],
              answer: 1,
              explain: <>Points on a parabola or a circle have correlation 0, and knowing one variable still tells you a lot about the other.</>,
            },
            {
              q: <>A density has the value 3 at some point. That&rsquo;s…</>,
              options: ["impossible, since probabilities stay below 1", "fine, since only areas are probabilities", "a probability of 3 in 100"],
              answer: 1,
              explain: <>A height is chance per unit. A narrow distribution has to be tall for its area to reach 1.</>,
            },
            {
              q: <>You average 4 times as many independent draws. The standard deviation of the average…</>,
              options: ["halves", "becomes a quarter", "stays the same"],
              answer: 0,
              explain: <>The variance becomes a quarter, and its square root a half. That&rsquo;s the <M>{r`1/\sqrt n`}</M> rule.</>,
            },
          ]}
        />

        <PrevNext
          prev={{ href: "/learn/math-foundations/mgf", label: <>← Moment-generating functions</> }}
          next={{ href: "/learn/math-foundations/mixed-probability", label: <>Next up · Mixed set: probability &amp; statistics →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          Where this leads: training minimises an average loss over data as a stand-in for the loss in the world, and the law of large numbers is what allows it. The{" "}
          <Link href="/learn/statistical-inference" style={link}>statistical inference</Link> track builds error bars on this page.
        </p>
      </div>
    </article>
  );
}

const codeClt = `def bell(z):                                   # area under the normal curve up to z
    return 0.5 * (1 + math.erf(z / math.sqrt(2)))

def at_least(n, p, k):
    exact = sum(math.comb(n, i) * p**i * (1 - p)**(n - i) for i in range(k, n + 1))
    mean, sd = n * p, math.sqrt(n * p * (1 - p))
    return exact, 1 - bell((k - mean) / sd), 1 - bell((k - 0.5 - mean) / sd)

print("                              exact   cut at k   half a step earlier")
for n, p, k in ((20, 0.5, 13), (100, 0.5, 60), (100, 0.05, 9), (1000, 0.05, 64)):
    print(f"n = {n:4}, p = {p:4}, k = {k:3}:", *[f"{v:9.4f}" for v in at_least(n, p, k)])`;

const outClt = `                              exact   cut at k   half a step earlier
n =   20, p =  0.5, k =  13:    0.1316    0.0899    0.1318
n =  100, p =  0.5, k =  60:    0.0284    0.0228    0.0287
n =  100, p = 0.05, k =   9:    0.0631    0.0332    0.0541
n = 1000, p = 0.05, k =  64:    0.0284    0.0211    0.0251`;
