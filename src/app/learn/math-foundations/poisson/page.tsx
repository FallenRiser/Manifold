import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { SlotsLab } from "@/components/labs/SlotsLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { POISSON_PROBLEMS } from "@/content/math/poisson";

export const metadata = {
  title: "Poisson — Manifold",
  description:
    "Counting events when there's no number of tries, only a rate. Where the Poisson formula comes from, why its mean equals its variance, and how to rescale, add and split a stream of events. A lab that cuts an hour into slots, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function PoissonPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Probability", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 45 minutes, and the practice is most of it"
        title={<>Poisson</>}
        intro={<>A help desk gets 3 calls an hour on average. Some hours bring none and some bring seven. There&rsquo;s no list of people who
          might have called, so what would you even put in for <M>n</M>?</>}
      />

      <div className="lesson">
        <h2>Cut the hour into slots</h2>
        <p>
          Make it a <Link href="/learn/math-foundations/binomial" style={link}>binomial</Link> by force. Cut the hour into 60 minutes and say
          that each minute either has a call or doesn&rsquo;t. For 3 calls on average, the chance per minute must be{" "}
          <M>{r`\tfrac3{60}`}</M>. That isn&rsquo;t quite honest, because two calls could share a minute. So cut finer: 3,600 seconds, each with
          chance <M>{r`\tfrac3{3600}`}</M>. The mean stays at 3 and the lie gets smaller.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>3 calls an hour on average. How often does a whole hour go by without a single one?</>}
          options={["Practically never", "About 1 hour in 20", "About 1 hour in 7", "About 1 hour in 3"]}
          nudge="Locked in. In the lab, look at the bar over 0 while you cut the hour finer and finer."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>Start with 6 slots and look at how badly the bars miss the dots. Then cut finer. After which cut can you no longer see a
            difference? Change the rate and try again.</>}
          insight={<>The bars settle on the dots, and they stop depending on how you cut. The bar over 0 ends up at{" "}
            <M>{r`e^{-3} = 0.0498`}</M>, about one hour in 20. Only the rate survives. The slots were scaffolding.</>}
        >
          <SlotsLab />
        </LabFrame>

        <p>
          The chance of an empty hour shows what happens in the limit. All <M>n</M> slots must be empty:{" "}
          <M>{r`(1 - \tfrac\lambda n)^n \to e^{-\lambda}`}</M>, where <M>{r`\lambda`}</M> is the average for the hour. Every other bar follows in
          the same way, and you get the <strong>Poisson distribution</strong>:
        </p>
        <MathBlock>{r`P(X = k) = e^{-\lambda} \, \frac{\lambda^k}{k!}, \qquad k = 0, 1, 2, \ldots`}</MathBlock>
        <p>
          Use it when events come at a steady average rate, one at a time, and without regard to each other. Calls, typos, lightning strikes and
          requests to a busy server all fit well. Buses that try to keep a timetable don&rsquo;t.
        </p>

        <h2>One number does everything</h2>
        <MathBlock>{r`E[X] = \lambda, \qquad \operatorname{Var}(X) = \lambda.`}</MathBlock>
        <p>
          The binomial had variance <M>{r`np(1 - p)`}</M>. Here <M>p</M> has shrunk to nothing, so the <M>{r`1 - p`}</M> has gone. This makes a
          quick test for real counts: if the variance is far above the mean, the events come in bunches and Poisson is the wrong model.
        </p>
        <p>
          By hand, don&rsquo;t compute every bar from the start. Each one is the bar before it times <M>{r`\tfrac{\lambda}{k}`}</M>:
        </p>
        <MathBlock>{r`P(X = k) = P(X = k - 1) \cdot \frac{\lambda}{k}.`}</MathBlock>
        <p>
          The bars grow while <M>{r`k < \lambda`}</M> and shrink afterwards. So the peak is <M>{r`\lambda`}</M> rounded down, and if{" "}
          <M>{r`\lambda`}</M> is whole, it ties with <M>{r`\lambda - 1`}</M>.
        </p>

        <h2>Change the window, change the rate</h2>
        <p>
          The rate belongs to a length of time. Three calls an hour is 1 call per 20 minutes and 24 per 8-hour day. The counts are Poisson for
          every window, so <strong>your first line should always be <M>{r`\lambda`}</M> for the window in the question</strong>. Windows that
          don&rsquo;t overlap are independent.
        </p>

        <h2>Streams can be joined and split</h2>
        <p>
          <strong>Join:</strong> spam arrives at 4 an hour and real mail at 2, independently. Together that&rsquo;s a Poisson stream at 6. Rates
          add.
        </p>
        <p>
          <strong>Split:</strong> toss a coin for every event and keep it with probability <M>p</M>. The kept ones are Poisson with rate{" "}
          <M>{r`\lambda p`}</M>, the others with <M>{r`\lambda(1 - p)`}</M>. And the two counts are <em>independent</em>. Hearing that a lot were
          kept tells you nothing about how many weren&rsquo;t.
        </p>
        <p>
          <strong>Once the total is known, it&rsquo;s binomial.</strong> If 5 mails came in, each one is real with probability{" "}
          <M>{r`\tfrac{2}{4 + 2} = \tfrac13`}</M>, separately. So the number of real ones is binomial with 5 tries and chance{" "}
          <M>{r`\tfrac13`}</M>.
        </p>

        <Callout color={LIME} title="A stand-in for a binomial, when n is big and p is small">
          <p style={{ marginBottom: 0 }}>
            250 chips, each faulty with chance 0.004. The exact answer has powers of 0.996 all over it. Use Poisson with{" "}
            <M>{r`\lambda = np = 1`}</M> instead, and no bar is off by more than 0.001. It&rsquo;s good when <M>p</M> is a few per cent at
            most. If <M>p</M> is close to 1, count the failures.
          </p>
        </Callout>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codePoisson} />
        <CodeOutput>{outPoisson}</CodeOutput>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="0.2240, 0.8009, 0.3679"
          title="Calls at a help desk"
          technique="write down the rate for this window, then use the opposite for 'at least'"
          given={<>Calls arrive at 3 per hour. What is the chance of exactly 2 in an hour? Of at least 2 in an hour? Of none in the next 20
            minutes? Give four decimal places.</>}
          read={<>Two windows, so two different rates.</>}
          plan={<>For the hour, <M>{r`\lambda = 3`}</M>. &ldquo;At least 2&rdquo; never ends, so subtract 0 and 1. For 20 minutes,{" "}
            <M>{r`\lambda = 1`}</M>.</>}
          steps={[
            { math: r`P(X = 2) = e^{-3}\,\frac{3^2}{2} = 4.5\,e^{-3} = 0.2240`, why: <><M>{r`e^{-3} = 0.049787`}</M>.</> },
            { math: r`P(X \ge 2) = 1 - e^{-3}(1 + 3) = 1 - 0.1991 = 0.8009`, why: <>Take away none and one.</> },
            { math: r`\lambda = 3 \times \tfrac13 = 1, \qquad P(\text{none}) = e^{-1} = 0.3679`, why: <>A third of the hour, a third of the rate.</> },
          ]}
          answer={<>0.2240, 0.8009 and 0.3679.</>}
          check={<>Three quiet stretches of 20 minutes make a quiet hour: <M>{r`0.3679^3 = 0.0498 = e^{-3}`}</M>.</>}
          trap={<>Dividing the hour&rsquo;s probability by 3. Rates scale with time, and probabilities don&rsquo;t.</>}
        />

        <Worked
          n={2}
          verify="0.6065, 0.3347"
          title="Typos in a book"
          technique="the window can be a page"
          given={<>A 300-page book has 150 typos, scattered at random. What is the chance that a given page has none? That a chapter of 3 pages has
            exactly one?</>}
          read={<>Nothing about time. A page is the window.</>}
          plan={<>Half a typo per page, so <M>{r`\lambda = 0.5`}</M> for one page and 1.5 for three.</>}
          steps={[
            { math: r`P(\text{clean page}) = e^{-0.5} = 0.6065`, why: <><M>{r`k = 0`}</M> leaves only the exponential.</> },
            { math: r`P(\text{one in 3 pages}) = 1.5\,e^{-1.5} = 0.3347`, why: <>One window of three pages. No cases needed.</> },
          ]}
          answer={<>0.6065 and 0.3347.</>}
          check={<>Exactly, each typo misses a given page with chance <M>{r`\tfrac{299}{300}`}</M>, and{" "}
            <M>{r`(\tfrac{299}{300})^{150} = 0.6060`}</M>. The stand-in is off by 0.0005.</>}
          trap={<>Thinking that 150 typos on 300 pages leave half the pages clean. Some pages have two or three, so more than half are clean:
            about 182.</>}
        />

        <Worked
          n={3}
          verify="0.0498, 80/243"
          title="Two kinds of mail"
          technique="join the streams first; given the total, it's binomial"
          given={<>Spam arrives at 4 an hour and real mail at 2 an hour, independently. What is the chance that nothing arrives in half an hour? If
            exactly 5 mails came in an hour, what is the chance that exactly one was real?</>}
          read={<>The first part doesn&rsquo;t care about the kind. The second starts from a known total.</>}
          plan={<>Join for the first. For the second, the times and rates drop out and only the share <M>{r`\tfrac26`}</M> matters.</>}
          steps={[
            { math: r`(4 + 2) \times \tfrac12 = 3, \qquad e^{-3} = 0.0498`, why: <>One stream at 6 an hour, for half an hour.</> },
            { math: r`\binom51 \left(\tfrac13\right)\left(\tfrac23\right)^4 = \frac{80}{243} \approx 0.329`, why: <>Five mails, each real with chance <M>{r`\tfrac13`}</M>.</> },
          ]}
          answer={<>0.0498 and <M>{r`\tfrac{80}{243}`}</M>.</>}
          check={<>The long way: <M>{r`\frac{P(1 \text{ real}) P(4 \text{ spam})}{P(5 \text{ in all})} = \frac{2e^{-2} \cdot \frac{256}{24}e^{-4}}{\frac{7776}{120}e^{-6}} = \frac{21.33}{64.8} = 0.329`}</M>.</>}
          trap={<>Using <M>{r`2e^{-2} = 0.27`}</M> for the second part. That&rsquo;s the chance of one real mail when you know nothing about the
            total.</>}
        />

        <Worked
          n={4}
          verify="6, 5, 6, 42"
          title="Finding the rate from a ratio"
          technique="divide neighbours, and the exponential and factorials cancel"
          given={<><M>X</M> is Poisson, and <M>{r`P(X = 3)`}</M> is twice <M>{r`P(X = 2)`}</M>. Find <M>{r`\lambda`}</M>, the most likely values of{" "}
            <M>X</M>, and <M>{r`E[X^2]`}</M>.</>}
          read={<>One equation about two bars. It must give the rate.</>}
          plan={<>Use <M>{r`P(3) = P(2) \cdot \tfrac\lambda3`}</M>.</>}
          steps={[
            { math: r`\frac{\lambda}{3} = 2 \;\Rightarrow\; \lambda = 6`, why: <>No exponentials anywhere.</> },
            { math: r`P(6) = P(5) \cdot \tfrac66`, why: <>A whole <M>{r`\lambda`}</M> gives a tie between <M>{r`\lambda - 1`}</M> and{" "}
              <M>{r`\lambda`}</M>.</> },
            { math: r`E[X^2] = \operatorname{Var}(X) + E[X]^2 = 6 + 36 = 42`, why: <>Mean and variance are both 6.</> },
          ]}
          answer={<><M>{r`\lambda = 6`}</M>, with the peak at 5 and 6, and <M>{r`E[X^2] = 42`}</M>.</>}
          check={<><M>{r`\tfrac{6^3}{3!} = 36`}</M> and <M>{r`\tfrac{6^2}{2!} = 18`}</M>. Twice as much, as asked.</>}
          trap={<>Answering 36 for <M>{r`E[X^2]`}</M>. The average of the square always has the variance on top.</>}
        />

        <Proof title="the limit, the mean, and the sum of two" color={LIME}>
          <p><strong>From slots to the formula.</strong> With <M>{r`p = \lambda/n`}</M> and <M>k</M> fixed,</p>
          <MathBlock>{r`\binom nk \frac{\lambda^k}{n^k}\left(1 - \frac\lambda n\right)^{n-k} = \frac{\lambda^k}{k!} \cdot \underbrace{\frac{n(n-1)\cdots(n-k+1)}{n^k}}_{\to\, 1} \cdot \underbrace{\left(1 - \frac\lambda n\right)^{n}}_{\to\, e^{-\lambda}} \cdot \underbrace{\left(1 - \frac\lambda n\right)^{-k}}_{\to\, 1}.`}</MathBlock>
          <p>The bars add to 1, because <M>{r`\sum \lambda^k / k! = e^\lambda`}</M> is the series for the exponential.</p>
          <p><strong>Mean and variance.</strong> The factor <M>k</M> cancels one factor of <M>{r`k!`}</M>:</p>
          <MathBlock>{r`E[X] = \sum_{k \ge 1} k\, e^{-\lambda}\frac{\lambda^k}{k!} = \lambda \sum_{k \ge 1} e^{-\lambda} \frac{\lambda^{k-1}}{(k-1)!} = \lambda.`}</MathBlock>
          <p>
            In the same way <M>{r`E[X(X-1)] = \lambda^2`}</M>. So <M>{r`E[X^2] = \lambda^2 + \lambda`}</M>, and the variance is{" "}
            <M>{r`\lambda`}</M>.
          </p>
          <p><strong>Joining, and what a known total does.</strong> For independent rates <M>a</M> and <M>b</M>,</p>
          <MathBlock>{r`P(X + Y = n) = \sum_{k=0}^n e^{-a}\frac{a^k}{k!}\, e^{-b}\frac{b^{n-k}}{(n-k)!} = \frac{e^{-(a+b)}}{n!} \sum_{k=0}^n \binom nk a^k b^{n-k} = e^{-(a+b)}\frac{(a+b)^n}{n!}.`}</MathBlock>
          <p>
            One term of that sum, divided by the whole, is{" "}
            <M>{r`\binom nk \left(\tfrac{a}{a+b}\right)^k \left(\tfrac{b}{a+b}\right)^{n-k}`}</M>, which is the binomial from the text.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          Knowing the exponential series well enough to spot it in disguise, and trusting that split streams are independent. Both turn a sum with
          no end into one line.
        </p>
        <Practice accent={LIME} problems={POISSON_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/binomial", label: <>← Uniform, Bernoulli and binomial</> }}
          next={{ href: "/learn/math-foundations/densities", label: <>Next up · Density: probability as area →</> }}
        />
        <p style={{ fontSize: 14.5, color: "var(--muted)" }}>
          The next page uses integrals. If yours are rusty, do <Link href="/learn/math-foundations/integrals" style={link}>Integrals you need for
          probability</Link> first. It covers just what this chapter asks for.
        </p>
      </div>
    </article>
  );
}

const codePoisson = `def binom(n, p, k):
    return math.comb(n, k) * p**k * (1 - p)**(n - k)

def poisson(rate, k):
    return math.exp(-rate) * rate**k / math.factorial(k)

print("calls in the hour ", *[f"{k:7}" for k in range(5)])
for slots in (6, 60, 3600):
    print(f"{slots:5} slots       ", *[f"{binom(slots, 3 / slots, k):7.4f}" for k in range(5)])
print("Poisson, rate 3   ", *[f"{poisson(3, k):7.4f}" for k in range(5)])

exact, quick = (sum(f(k) for k in (0, 1)) for f in (lambda k: binom(250, 0.004, k), lambda k: poisson(1, k)))
print(f"at most one faulty chip in 250:  exact {exact:.4f}   Poisson {quick:.4f}")`;

const outPoisson = `calls in the hour        0       1       2       3       4
    6 slots         0.0156  0.0938  0.2344  0.3125  0.2344
   60 slots         0.0461  0.1455  0.2259  0.2298  0.1724
 3600 slots         0.0497  0.1493  0.2241  0.2241  0.1681
Poisson, rate 3     0.0498  0.1494  0.2240  0.2240  0.1680
at most one faulty chip in 250:  exact 0.7358   Poisson 0.7358`;
