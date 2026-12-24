import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Worked } from "@/components/Worked";
import { Practice } from "@/components/Practice";
import { BayesMosaicLab } from "@/components/labs/BayesMosaicLab";
import { CALCULUS_SETUP } from "@/lib/runtimeSetup";
import { BAYES_PROBLEMS } from "@/content/math/bayes";

export const metadata = {
  title: "Bayes' rule: from effect to cause — Manifold",
  description:
    "You know how often a cause produces an effect, and you want how often the effect points to the cause. Total probability, Bayes' rule, odds, and updating more than once, with a lab that turns the whole thing into areas, four worked examples and a graded problem set.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;

export default function BayesPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Probability", color: LIME }, { label: "Core idea", color: LIME }]}
        time="about 45 minutes, and the practice is most of it"
        title={<>Bayes&rsquo; rule: from effect to cause</>}
        intro={<>A disease affects 1 person in 100. The test for it is 90% accurate, and yours comes back positive. How worried should you
          be? The obvious answer is out by a factor of ten.</>}
      />

      <div className="lesson">
        <h2>Count people, not percentages</h2>
        <p>
          Take 1,000 people. 10 are sick, and the test catches 9 of them. The other 990 are healthy, and the test wrongly flags 10% of
          those: 99 people. So 108 people hold a positive result, and only 9 of them are sick.
        </p>
        <MathBlock>{r`P(\text{sick} \mid \text{positive}) = \frac{9}{9 + 99} = 8.3\%`}</MathBlock>
        <p>
          The test isn&rsquo;t bad. There are just so many healthy people that a small share of them outnumbers the sick. Forgetting how
          rare the cause was in the first place is called the <strong>base-rate</strong> mistake.
        </p>

        <h2>The rule</h2>
        <p>
          What you know runs from cause to effect: how often the disease gives a positive test. What you want runs backwards. On the{" "}
          <Link href="/learn/math-foundations/events-and-conditioning" style={link}>last page</Link>, the chance of both could be written
          two ways: <M>{r`P(C)\,P(E \mid C)`}</M> or <M>{r`P(E)\,P(C \mid E)`}</M>. Set them equal and divide:
        </p>
        <MathBlock>{r`P(C \mid E) = \frac{P(C)\;P(E \mid C)}{P(E)}`}</MathBlock>
        <p>
          The three pieces on the right have names. <M>{r`P(C)`}</M> is the <strong>prior</strong>, what you believed before.{" "}
          <M>{r`P(E \mid C)`}</M> is the <strong>likelihood</strong>, how well the cause explains the evidence. The answer is the{" "}
          <strong>posterior</strong>, what you should believe now.
        </p>
        <p>
          The bottom, <M>{r`P(E)`}</M>, is rarely given. Build it by adding up every way the effect can happen. This is the{" "}
          <strong>law of total probability</strong>:
        </p>
        <MathBlock>{r`P(E) = P(C_1)P(E \mid C_1) + P(C_2)P(E \mid C_2) + \cdots`}</MathBlock>
        <p>
          The causes must cover everything and not overlap. In practice you never need the formula by heart: for each cause, multiply{" "}
          <em>how common</em> by <em>how likely to do this</em>. The answer is one product over the sum of all of them.
        </p>

        <PredictPrompt
          accent={LIME}
          prompt={<>Your first test was positive, which makes 8.3%. You take a second, separate test, just as accurate, and it&rsquo;s
            positive too. How likely are you to be sick now?</>}
          options={["About 17%", "About 45%", "About 81%", "About 99%"]}
          nudge="Locked in. Use the lab: your new starting point is 8.3%, not 1%."
        />

        <LabFrame
          accent={LIME}
          tryThis={<>The filled areas are everyone who tests positive. Raise how common the disease is from 1% to 8% and read the answer.
            Then find what it takes for a positive test to be believable.</>}
          insight={<>The posterior is a share of the filled area, so there are two ways to raise it: a wider column for the cause, or less
            filling in the others. For a rare disease, false alarms matter far more than missed cases. Cutting false alarms from 10% to
            1% lifts the answer from 8% to 48%. Making the test perfect at catching the sick lifts it only to 9%.</>}
        >
          <BayesMosaicLab />
        </LabFrame>

        <h2>More than one piece of evidence</h2>
        <p>
          Yesterday&rsquo;s posterior is today&rsquo;s prior. After one positive the chance is 9 in 108. Feed that in as the new starting
          point, run the same rule again, and you get 45%.
        </p>
        <p>
          Working in <strong>odds</strong> makes this quick. Odds are the chance for, divided by the chance against. Each piece of evidence
          multiplies them by one number, how much likelier it is under the cause than without it:
        </p>
        <MathBlock>{r`\underbrace{\frac{P(C \mid E)}{P(C^c \mid E)}}_{\text{new odds}} = \underbrace{\frac{P(C)}{P(C^c)}}_{\text{old odds}} \times \underbrace{\frac{P(E \mid C)}{P(E \mid C^c)}}_{\text{likelihood ratio}}`}</MathBlock>
        <p>
          The disease starts at 1 to 99. A positive multiplies by <M>{r`0.9/0.1 = 9`}</M>. Two positives: <M>{r`81`}</M> to 99, which is{" "}
          <M>{r`81/180 = 0.45`}</M>. No bottom line to work out until the end.
        </p>

        <Callout color={LIME} title="You may only multiply if the tests fail separately">
          <p style={{ marginBottom: 0 }}>
            The second 9 is fair only if, for a given person, one test&rsquo;s result says nothing about the other&rsquo;s. If both are fooled
            by the same harmless protein, the second positive is hardly news. That condition, <em>independent once you know the cause</em>,
            is the one <Link href="/learn/naive-bayes/conditional-independence" style={link}>naive Bayes</Link> assumes about every feature.
          </p>
        </Callout>

        <h2>Turning a posterior into a decision</h2>
        <p>
          A classifier that knows the posteriors should pick the class with the largest. Since the bottom is the same for every class, just
          compare the products, prior times likelihood. And the chance of being wrong is whatever probability is left over. No rule can do
          better on that point, and the average of it over all points is called the{" "}
          <Link href="/learn/k-nearest-neighbors/the-bayes-classifier-and-bayes-error" style={link}>Bayes error</Link>.
        </p>

        <h2>Watch it settle</h2>
        <p>Here is the disease again: by the rule, and by inventing two million people and counting.</p>
        <CodeBlock setup={CALCULUS_SETUP} fromScratch={codeBayes} />
        <CodeOutput>{outBayes}</CodeOutput>

        <h2>Four worked examples</h2>

        <Worked
          n={1}
          verify="0.029, 0.3448"
          title="Which factory made the faulty part?"
          technique="one product per cause; the answer is one product over their sum"
          given={<>Factory A makes 50% of the parts and 2% of its parts are faulty. B makes 30%, with 3% faulty. C makes 20%, with 5% faulty.
            What share of all parts are faulty? A part is faulty. What is the chance that it came from C (to four places)?</>}
          read={<>The first question is the bottom of the second.</>}
          plan={<>Multiply along each branch: share of parts, times fault rate. Add them for the first answer. Divide C&rsquo;s by the sum for
            the second.</>}
          steps={[
            { math: r`\begin{aligned} A:&\quad 0.5 \times 0.02 = 0.010 \\ B:&\quad 0.3 \times 0.03 = 0.009 \\ C:&\quad 0.2 \times 0.05 = 0.010 \end{aligned}`, why: <>How often &ldquo;from here, and faulty&rdquo; happens.</> },
            { math: r`P(\text{faulty}) = 0.010 + 0.009 + 0.010 = 0.029`, why: <>Every faulty part came from exactly one of them.</> },
            { math: r`P(C \mid \text{faulty}) = \frac{0.010}{0.029} = 0.3448`, why: <>C&rsquo;s share of the faults.</> },
          ]}
          answer={<>2.9% of parts are faulty, and a faulty one came from C with probability 0.3448.</>}
          check={<>Out of 1,000 parts, 29 are faulty: 10 from A, 9 from B and 10 from C.</>}
          trap={<>Answering 0.05. That&rsquo;s <M>{r`P(\text{faulty} \mid C)`}</M>, the number you were given, not the one you were asked
            for.</>}
        />

        <Worked
          n={2}
          verify="0.0833, 0.45"
          title="One positive test, then two"
          technique="odds times likelihood ratio, once per test"
          given={<>A disease affects 1% of people. A test is positive for 90% of the sick and 10% of the healthy. What is the chance of being sick
            after one positive (four places)? After two positives from tests that err independently?</>}
          read={<>The same evidence arrives twice. That&rsquo;s a job for odds.</>}
          plan={<>Start from odds of 1 to 99 and multiply by the likelihood ratio each time. Turn odds back into a probability at the
            end.</>}
          steps={[
            { math: r`\frac{0.90}{0.10} = 9`, why: <>A positive is 9 times as likely for a sick person.</> },
            { math: r`\frac1{99} \times 9 = \frac{9}{99} \;\Rightarrow\; \frac{9}{9 + 99} = 0.0833`, why: <>Odds of <M>a</M> to <M>b</M> are a probability of <M>{r`a/(a+b)`}</M>.</> },
            { math: r`\frac{9}{99} \times 9 = \frac{81}{99} \;\Rightarrow\; \frac{81}{180} = 0.45`, why: <>The second positive multiplies again.</> },
          ]}
          answer={<>8.33% after one, 45% after two.</>}
          check={<>Of 10,000 people, 100 are sick and 81 of them test positive twice. 9,900 are healthy and 99 do. 81 out of 180.</>}
          trap={<>Doubling 8.3% to 17%. Odds multiply, probabilities don&rsquo;t add.</>}
        />

        <Worked
          n={3}
          verify="0.75, 0.25, 0.0952"
          title="A one-word spam filter"
          technique="compare prior × likelihood; the error is what's left"
          given={<>20% of messages are spam. &ldquo;Prize&rdquo; is in 60% of spam and 5% of other mail. A message contains it. What is the chance
            it&rsquo;s spam? If you mark it as spam, what is the chance that you&rsquo;re wrong? And if a message <em>doesn&rsquo;t</em> contain
            it, what is the chance it&rsquo;s spam (four places)?</>}
          read={<>The first two share one calculation. The third has different evidence, so the likelihoods change too.</>}
          plan={<>Two products for &ldquo;contains it&rdquo;, two more for &ldquo;doesn&rsquo;t&rdquo;.</>}
          steps={[
            { math: r`\frac{0.2 \times 0.6}{0.2 \times 0.6 + 0.8 \times 0.05} = \frac{0.12}{0.16} = 0.75`, why: <>Spam&rsquo;s share of the messages with the word.</> },
            { math: r`1 - 0.75 = 0.25`, why: <>You&rsquo;re wrong when it was ordinary mail.</> },
            { math: r`\frac{0.2 \times 0.4}{0.2 \times 0.4 + 0.8 \times 0.95} = \frac{0.08}{0.84} = 0.0952`, why: <>Now the evidence is &ldquo;no such word&rdquo;, with chances 0.4 and 0.95.</> },
          ]}
          answer={<>0.75, 0.25 and 0.0952.</>}
          check={<>The two cases must average back to the prior: <M>{r`0.16 \times 0.75 + 0.84 \times 0.0952 = 0.20`}</M>.</>}
          trap={<>Using <M>{r`1 - 0.75`}</M> as the answer to the third part. A missing word is a different piece of evidence, not the opposite
            conclusion.</>}
        />

        <Worked
          n={4}
          verify="0.6, 0.7"
          title="Predicting what comes next"
          technique="update first, then split the prediction on the updated chances"
          given={<>A user is a &ldquo;fan&rdquo; with probability 0.4 and a &ldquo;visitor&rdquo; otherwise. Fans click a link 90% of the time and
            visitors 40%, and for a given type of user the clicks are independent. You&rsquo;ve just seen one click. What is the chance this user
            is a fan? What is the chance they click the next link?</>}
          read={<>The second question looks ahead. What you&rsquo;ve seen matters only through what it says about the type.</>}
          plan={<>Find the posterior, then use it as the weights in a total-probability sum.</>}
          steps={[
            { math: r`\frac{0.4 \times 0.9}{0.4 \times 0.9 + 0.6 \times 0.4} = \frac{0.36}{0.60} = 0.6`, why: <>One click raises &ldquo;fan&rdquo; from 0.4 to 0.6.</> },
            { math: r`0.6 \times 0.9 + 0.4 \times 0.4 = 0.7`, why: <>Split on the type, with the new weights.</> },
          ]}
          answer={<>0.6, then 0.7.</>}
          check={<>Without the first click you&rsquo;d have said <M>{r`0.4 \times 0.9 + 0.6 \times 0.4 = 0.6`}</M>. Seeing a click should raise it, and
            it does.</>}
          trap={<>Saying 0.6 because &ldquo;clicks are independent&rdquo;. They&rsquo;re independent <em>once you know the type</em>. You don&rsquo;t,
            so each click still teaches you something.</>}
        />

        <Proof title="the general rule, and why order doesn't matter" color={LIME}>
          <p>
            Let <M>{r`C_1, \ldots, C_k`}</M> cover everything without overlapping. Then <M>E</M> is the disjoint union of the pieces{" "}
            <M>{r`E \cap C_i`}</M>, so by the third axiom and the product rule
          </p>
          <MathBlock>{r`P(E) = \sum_i P(E \cap C_i) = \sum_i P(C_i)P(E \mid C_i).`}</MathBlock>
          <p>Divide <M>{r`P(E \cap C_j) = P(C_j)P(E \mid C_j)`}</M> by it and you have Bayes&rsquo; rule for cause <M>j</M>.</p>
          <p>
            Now let two pieces of evidence <M>E</M> and <M>F</M> be independent given each cause. Updating on <M>E</M>, then <M>F</M>, gives
            a posterior proportional to
          </p>
          <MathBlock>{r`P(C_j)\,P(E \mid C_j)\,P(F \mid C_j),`}</MathBlock>
          <p>
            which is the same whichever comes first, and the same as updating on both at once. The bottom only rescales so that the answers add
            to 1. That&rsquo;s why you can leave it out until the end.
          </p>
        </Proof>

        <h2>What the third band is testing</h2>
        <p>
          In these, the arithmetic is easy and the likelihood is where people slip. Ask <em>how did I come to see this?</em> A door opened by
          someone who knows isn&rsquo;t the same evidence as a door opened by luck.
        </p>
        <Practice accent={LIME} problems={BAYES_PROBLEMS} />

        <PrevNext
          prev={{ href: "/learn/math-foundations/events-and-conditioning", label: <>← Events and conditional probability</> }}
          next={{ href: "/learn/math-foundations/random-variables", label: <>Next up · Random variables and their mass function →</> }}
        />
      </div>
    </article>
  );
}

const codeBayes = `prior, catches, false_alarm = 0.01, 0.90, 0.10

def update(p, a, b):
    "chance of the cause after evidence with likelihoods a (cause) and b (no cause)"
    return p * a / (p * a + (1 - p) * b)

p = prior
for test in (1, 2, 3):
    p = update(p, catches, false_alarm)
    print(f"after {test} positive{'s' if test > 1 else ' '}  {p:.4f}")

rng = np.random.default_rng(0)
sick = rng.random(2_000_000) < prior
rate = np.where(sick, catches, false_alarm)
one, two = rng.random(sick.size) < rate, rng.random(sick.size) < rate
print(f"counted, one positive   {sick[one].mean():.4f}")
print(f"counted, two positives  {sick[one & two].mean():.4f}")`;

const outBayes = `after 1 positive   0.0833
after 2 positives  0.4500
after 3 positives  0.8804
counted, one positive   0.0832
counted, two positives  0.4488`;
