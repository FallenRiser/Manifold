import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PIXEL_SETUP } from "@/lib/runtimeSetup";
import { DecisionPoint } from "@/components/DecisionPoint";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { MadeUpScoreLab } from "@/components/labs/MadeUpScoreLab";

export const metadata = {
  title: "Scoring made-up pictures — Manifold",
  description:
    "The Frechet distance (FID): compare the features of real and generated pictures as two bell curves. What moves it, what it overlooks, why the number of pictures must be the same, and which other measures you need: precision, recall, copies, people.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const S = facts.score as unknown as Record<string, number> & { "by number": Record<string, number> };
const codeFrechet = `def features(pictures):                                       # stands for a trained network: 12 numbers for each picture
    x = pictures.reshape(len(pictures), -1)
    return (x - centre) @ V
centre = train_x.reshape(-1, 64).mean(0)
V = np.linalg.svd(train_x.reshape(-1, 64) - centre, full_matrices=False)[2][:12].T

def root(C):                                                  # the "square root" of a symmetric table
    e, U = np.linalg.eigh(C)
    return U * np.sqrt(np.maximum(e, 0)) @ U.T

def frechet(a, b):
    ma, mb, Ca, Cb = a.mean(0), b.mean(0), np.cov(a.T), np.cov(b.T)
    cross = root(root(Ca) @ Cb @ root(Ca))
    return ((ma - mb) ** 2).sum() + np.trace(Ca + Cb - 2 * cross)

real = features(train_x)
rng = np.random.default_rng(0)
tests = {"other real digits": test_x, "with noise": np.clip(test_x + 0.2 * rng.normal(size=test_x.shape), 0, 1),
         "only the digits 0 to 4": test_x[test_y < 5], "one digit, 597 times": np.repeat(test_x[:1], 597, axis=0) + 1e-6 * rng.normal(size=test_x.shape)}
for name, pictures in tests.items():
    print(f"{name:24} {frechet(real, features(pictures)):6.2f}")`;
const outFrechet = `other real digits          0.02
with noise                 0.06
only the digits 0 to 4     0.46
one digit, 597 times       8.35`;

export default function ScoringPage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Practitioner"]}
        title={<>Scoring made-up pictures</>}
        intro={<>There&rsquo;s no right answer to compare with. So how do you measure whether 10,000 invented faces are good? With one number, if you know how it can be fooled.</>}
      />

      <div className="lesson">
        <h2>Two clouds of features</h2>
        <p>
          You can&rsquo;t compare a made-up face with &ldquo;the right one&rdquo;. But you can compare <strong>heaps</strong>. Send 10,000 real pictures and 10,000 made-up ones through a trained network and take the numbers from one of its last layers. That gives two clouds of points. Describe each by its centre and its spread, as if it were a bell curve, and measure how far the two are apart:
        </p>
        <MathBlock>{String.raw`\mathrm{FID} = \|\mu_r - \mu_g\|^2 + \mathrm{tr}\big(C_r + C_g - 2\,(C_r C_g)^{1/2}\big)`}</MathBlock>
        <p>
          The first part compares the centres, the second the shapes of the clouds. That&rsquo;s the <Link href={`${R}/moving-earth`} style={link}>earth to carry</Link> between two bell curves, squared. It&rsquo;s called the <strong>Fr&eacute;chet distance</strong>, and with the features of a certain network the <em>Fr&eacute;chet Inception Distance</em>, FID for short. Smaller is better.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>Which of these gets the best score, against the training pictures?</>}
          options={["Other real digits", "A good generator", "A copy of the training pictures"]}
          nudge="Locked in. It’s the last row in the lab."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Go through the six rows. Before each one, guess whether the number will be small or large. Which row surprises you? Then move the slider below: the same real digits, only fewer of them.</>}
          insight={<>Real against real isn&rsquo;t 0 but {S["real against real"].toFixed(2)}. That&rsquo;s the best that anybody can reach honestly. Without a single 7, it&rsquo;s {S["one digit missing"].toFixed(1)}, and with only 3s, although every one is real, {S["only one kind of digit"].toFixed(0)}. A thief who copies gets a 0. And with only 50 real pictures, you get {S["by number"]["50"].toFixed(1)}, without anything being wrong with them.</>}
        >
          <MadeUpScoreLab />
        </LabFrame>

        <CodeBlock setup={PIXEL_SETUP} fromScratch={codeFrechet} />
        <CodeOutput>{outFrechet}</CodeOutput>

        <h2>Three rules for this number</h2>
        <ol>
          <li><strong>Only compare at the same number of pictures.</strong> With few, it comes out too large, for everybody. 10,000 or 50,000 are usual.</li>
          <li><strong>Only compare with the same network and the same way of resizing.</strong> Otherwise you&rsquo;re comparing rulers.</li>
          <li><strong>Name the number for real against real.</strong> It shows how much room there still is.</li>
        </ol>

        <h2>What it doesn&rsquo;t tell you</h2>
        <Facts
          head={["Question", "Ask with"]}
          rows={[
            ["Are the single pictures good?", "precision: how many made-up ones lie in the region of the real ones?"],
            ["Is anything missing?", "recall: how many real ones lie in the region of the made-up ones?"],
            ["Are they copied?", "the distance to the nearest training picture, compared with that to fresh real ones"],
            ["Do they match the order?", "a separate classifier, or for texts a model that knows pictures and words"],
            ["Do people like them?", "people. Two pictures side by side, which one is better?"],
          ]}
        />
        <p>One number can&rsquo;t say whether a generator forgets something or draws badly. Two numbers can. That&rsquo;s why precision and recall are usually given next to the FID.</p>

        <DecisionPoint
          accent={VIOLET}
          question={<>Your generator has an FID of 12, measured with 5,000 pictures. In a paper, somebody reports 9 with 50,000. Is theirs better?</>}
          options={[
            { label: "Yes, 9 is less than 12", verdict: "miss", response: "With 5,000 pictures, the number comes out too large by itself. Your 12 could be an 8 with 50,000." },
            { label: "Make 50,000 pictures, measure with the same code as they did, and look at both sets of pictures", verdict: "best", response: "Then you’re comparing the same thing. And looking at them shows you what the number hides: missing kinds, repeated faces, strange hands." },
            { label: "It can’t be compared at all", verdict: "close", response: "Not like this. But if you make more pictures, it can." },
          ]}
        />

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>Two clouds have the same centre and the same spread, but one consists of two separate heaps and the other of a single one. What does the Fr&eacute;chet distance say?</>,
            options: ["It’s large, they’re very different", "0, because it only sees centre and spread", "It can’t be worked out"],
            answer: 1,
            explain: <>It treats both as bell curves. What goes beyond centre and spread, it doesn&rsquo;t see. That&rsquo;s why you should look at the pictures as well.</>,
          }]}
        />

        <Backlinks items={[{ label: "Centring and covariance", href: "/learn/pca/centering-and-covariance" }, { label: "Precision and recall", href: "/learn/evaluation/precision-recall-and-f1" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans/blurred-to-sharp", label: "From blurred to sharp" }} next={{ href: "/learn/gans/when-they-win", label: "When they still win" }} />
    </article>
  );
}
