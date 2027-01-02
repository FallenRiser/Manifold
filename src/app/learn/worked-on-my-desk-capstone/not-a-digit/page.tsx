import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/deskFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { NotADigitLab } from "@/components/labs/NotADigitLab";
import { Letter, Redirect, RuleStamp } from "@/components/capstone/postoffice";

export const metadata = {
  title: "That isn't a digit — Manifold",
  description:
    "Out-of-distribution input: letters, scribbles and two digits at once. The network is over 90% sure of 58% of the scribbles, five networks together hardly notice more, and a plain distance to the nearest known digit catches 94 to 100%.",
};

const CORAL = "var(--c-neural)";
const R = "/learn/worked-on-my-desk-capstone";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type N = { n: number; "sure over 90": number; noticed: Record<string, number>; auc: Record<string, number> };
const Q = facts.nothing as unknown as Record<string, N> & { "real digits": { "sure over 90": number; "farther than": number } };
const KINDS = ["letters", "scribbles", "two digits at once"] as const;
const codeGuard = `from sklearn.datasets import load_digits
from sklearn.neural_network import MLPClassifier
import numpy as np

X, y = load_digits(return_X_y=True); X = X / 16
A, a, B = X[:1198], y[:1198], X[1198:]
net = MLPClassifier((64,), max_iter=150, random_state=0, alpha=0.01).fit(A, a)

rng = np.random.default_rng(0)
odd = {"digits of new writers": B,
       "digits with rows and columns swapped": B.reshape(-1, 8, 8).transpose(0, 2, 1).reshape(-1, 64),
       "all pixels shuffled": B[:, rng.permutation(64)],
       "pure noise": rng.random((599, 64)) * (rng.random((599, 64)) < 0.5)}
nearest = lambda Z: np.sqrt(((Z[:, None] - A[None]) ** 2).sum(axis=2)).min(axis=1)       # how far to the most similar known digit?
limit = np.quantile(nearest(B), 0.95)
print(f"limit: 95% of real digits are closer than {limit:.2f}")
for name, Z in odd.items():
    print(f"{name:37} over 90% sure: {(net.predict_proba(Z).max(axis=1) > 0.9).mean():4.0%}   stopped by the guard: {(nearest(Z) > limit).mean():4.0%}")`;
const outGuard = `limit: 95% of real digits are closer than 1.66
digits of new writers                 over 90% sure:  82%   stopped by the guard:   5%
digits with rows and columns swapped  over 90% sure:  88%   stopped by the guard: 100%
all pixels shuffled                   over 90% sure:  17%   stopped by the guard: 100%
pure noise                            over 90% sure:  17%   stopped by the guard: 100%`;

export default function NotADigitPage() {
  return (
    <article>
      <LessonHeader
        chips={["Capstone", "When to ask a person"]}
        title={<>That isn&rsquo;t a digit</>}
        intro={<>Somebody wrote a K in the field. The network thinks for a microsecond and says: 8, quite certain.</>}
      />

      <div className="lesson">
        <Letter act={4} page={18}>What should it say to something that isn&rsquo;t a digit at all?</Letter>
        <h2>It has to choose</h2>
        <p>
          The network has ten outputs, and the <Link href="/learn/logistic-regression" style={link}>softmax</Link> makes them add up to 1. There&rsquo;s no eleventh exit called &ldquo;none of these&rdquo;. If you show it a K, the 100% get divided among ten digits, whether it likes it or not. That&rsquo;s not a bug. It was trained to answer the question <em>&ldquo;which digit is it?&rdquo;</em>, and the question <em>&ldquo;is it a digit?&rdquo;</em> never came up.
        </p>

        <PredictPrompt
          accent={CORAL}
          prompt={<>I gave the repaired network 160 random scribbles. How many of them did it name with more than 90% certainty?</>}
          options={["Hardly any", "About a quarter", "More than half"]}
          nudge="Locked in. Scribble something yourself in the lab."
        />

        <LabFrame
          accent={CORAL}
          tryThis={<>Look at the four examples first, then write your own: your initials, a face, a star. Try to find something that isn&rsquo;t a digit and still gets past both, the network <em>and</em> the guard.</>}
          insight={<>The network nearly always has an opinion, and often a firm one. The guard asks something much simpler: how far away is this from everything I know? If you do get something past it, look at the third picture. Then it probably does resemble a digit, and a person might have hesitated as well.</>}
        >
          <NotADigitLab />
        </LabFrame>

        <h2>Who notices it?</h2>
        <p>Four candidates. Each one is set so that it stops 5% of <em>real</em> digits as well, so that the comparison is fair:</p>
        <Facts
          head={["Stopped", ...KINDS]}
          nums={[1, 2, 3]}
          rows={([["one network", "how sure one network is"], ["five together", "the mean of five networks"], ["five agree", "how many of the five agree"], ["distance to a known digit", "distance to the most similar known digit"]] as const).map(([k, n]) => [n, ...KINDS.map((c) => share(Q[c].noticed[k]))])}
        />
        <p>
          The network&rsquo;s own certainty is a poor guard. It&rsquo;s over 90% sure of {share(Q.letters["sure over 90"])} of the letters and of {share(Q.scribbles["sure over 90"])} of the scribbles. Asking five networks, a tip that you often read, hardly helps here: all five have learned from the same digits and make the same mistakes. The <strong>distance</strong>, a method without any training, stops nearly everything.
        </p>
        <CodeBlock setup={""} fromScratch={codeGuard} />
        <CodeOutput>{outGuard}</CodeOutput>

        <h2>Two questions, two tools</h2>
        <p>
          So the chain gets a guard at the front: <em>Do I know something like this?</em> Only then comes the network: <em>Which one is it?</em> The guard costs memory, because it needs the known examples with it. With 1,298 digits of 64 numbers, that&rsquo;s nothing. With millions of large pictures, you&rsquo;d measure the distance in the network&rsquo;s inner layer instead of the pixels.
        </p>
        <p>And sometimes it&rsquo;s even simpler. An empty field, a field that&rsquo;s nearly black, a piece that&rsquo;s five times as wide as high: a line of code for each, before anything else.</p>

        <Quiz
          accent={CORAL}
          quick
          questions={[{
            q: <>Why not simply train an eleventh class, &ldquo;not a digit&rdquo;, with letters and scribbles?</>,
            options: ["That’s forbidden", "It helps with the kinds of nonsense that you’ve collected, and the next kind is new again. Nonsense has no end", "Then the digits get worse"],
            answer: 1,
            explain: <>It&rsquo;s often done, and it&rsquo;s useful for frequent disturbances. But &ldquo;everything else&rdquo; can&rsquo;t be collected. The guard asks the other way round: not &ldquo;does it resemble nonsense?&rdquo; but &ldquo;does it resemble something I know?&rdquo;</>,
          }]}
        />

        <Redirect>What&rsquo;s the K in your project? An empty text, a photo of the lens cap, a customer who&rsquo;s 900 years old? Send it in and see what your model answers, and how sure it is.</Redirect>
        <RuleStamp page="not-a-digit" />
      </div>

      <PrevNext prev={{ href: "/learn/worked-on-my-desk-capstone/sure-and-wrong", label: "Sure, and wrong" }} next={{ href: "/learn/worked-on-my-desk-capstone/six-digits", label: "Six digits, one threshold" }} />
    </article>
  );
}
