import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/genFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { DigitOnRequestLab } from "@/components/labs/DigitOnRequestLab";

export const metadata = {
  title: "Asking for something — Manifold",
  description:
    "Conditional GANs: give both players the label. How the order gets into the network, why the detective must see it too, measured on digits on request, and how a picture can serve as an order: from sketch to photo.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.request as unknown as { right: number; "by digit": number[] };
const worst = Q["by digit"].indexOf(Math.min(...Q["by digit"]));
const codeOrder = `import numpy as np

rng = np.random.default_rng(0)
dice = rng.normal(size=16)

def order(digit):
    ticket = np.zeros(10); ticket[digit] = 1               # one switch for each digit
    return np.concatenate([dice, ticket])                  # the forger gets dice AND ticket

print("numbers going into the forger:", order(7).size, "  the ticket:", order(7)[16:].astype(int))

# Why the detective needs the ticket as well: what the best one says about a flawless 3, if a 7 was ordered
half = 0.5
print("without seeing the order:", half, " -> 'could be real', the forger is praised for it")
real_pairs = {("picture 3", "order 3"): 0.1, ("picture 3", "order 7"): 0.0}
fake_pairs = {("picture 3", "order 3"): 0.05, ("picture 3", "order 7"): 0.05}
pair = ("picture 3", "order 7")
print("seeing both:            ", real_pairs[pair] / (real_pairs[pair] + fake_pairs[pair]), " -> such a pair never occurs among the real ones")`;
const outOrder = `numbers going into the forger: 26   the ticket: [0 0 0 0 0 0 0 1 0 0]
without seeing the order: 0.5  -> 'could be real', the forger is praised for it
seeing both:             0.0  -> such a pair never occurs among the real ones`;

export default function OnRequestPage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Practitioner"]}
        title={<>Asking for something</>}
        intro={<>So far, the forger paints whatever it likes. Now you place an order: a seven, please.</>}
      />

      <div className="lesson">
        <h2>A ticket for both</h2>
        <p>
          The forger gets random numbers. Now it also gets a <strong>ticket</strong> with the order on it: ten switches, and one of them is on. The dice decide on the style, the ticket on the kind.
        </p>
        <p>
          But why should it care about the ticket? If you order a 7 and it paints a flawless 3, an ordinary detective says &ldquo;looks real&rdquo;. So the <strong>detective gets the ticket as well</strong>. It no longer judges the picture but the <em>pair</em>: do this picture and this order go together? A real 3 with the order &ldquo;7&rdquo; never comes up among the real pairs. That&rsquo;s how it&rsquo;s caught.
        </p>
        <CodeBlock setup={""} fromScratch={codeOrder} />
        <CodeOutput>{outOrder}</CodeOutput>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>You leave the random numbers as they are and change only the order from 0 to 9. What will the ten digits have in common?</>}
          options={["Nothing", "Something like a style, for example thickness or slant", "They’re all the same picture"]}
          nudge="Locked in. The row of ten in the lab."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Order different digits and look at the six samples. Which digit does it do best, and which worst? Then look at the row of ten with the same dice, and change the dice a few times.</>}
          insight={<>In {share(Q.right, 1)} of the cases, a separate classifier reads what was ordered. The {worst} does worst, with {share(Q["by digit"][worst])}. And the digits in one row often share something: all bold, or all slanted. The dice have taken over what the ticket leaves open, and that&rsquo;s the style.</>}
        >
          <DigitOnRequestLab />
        </LabFrame>

        <Facts
          head={["Ordered", ...Q["by digit"].map((_, i) => String(i))]}
          nums={Q["by digit"].map((_, i) => i + 1)}
          rows={[["read as ordered", ...Q["by digit"].map((v) => share(v))]]}
        />

        <h2>A nice side effect</h2>
        <p>
          Orders help against <Link href={`${R}/one-trick`} style={link}>getting stuck on one trick</Link>. If all ten digits are ordered equally often, the forger can&rsquo;t always paint the same one. It can still paint the same 7 every time, though. The variety <em>within</em> a kind isn&rsquo;t secured by that.
        </p>

        <h2>The order can be anything</h2>
        <Facts
          head={["The order is", "What comes out"]}
          rows={[["a label", "a digit, a breed of dog, a kind of flower"], ["a sketch", "a photo of the handbag you’ve drawn"], ["a black and white photo", "one in colour"], ["a small, coarse picture", "a large, sharp one"], ["a map", "an aerial photo"]]}
        />
        <p>
          If the order is a picture itself, both players see it, and the loss usually gets a second part: the result shouldn&rsquo;t be too far from the real counterpart, pixel by pixel. The pixels take care of the rough things, the detective of sharp details. For that, you need <strong>pairs</strong>: this sketch and exactly this photo. What if you don&rsquo;t have any? Then turn the page.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>A GAN makes coarse pictures sharp. It turns a blurred number plate into a sharp one with a readable number. Can the police use it?</>,
            options: ["Yes, it’s readable now", "No, the number is invented. It fits the blur, but so do many others", "Yes, if the detective was good"],
            answer: 1,
            explain: <>What isn&rsquo;t in the picture can&rsquo;t be brought back. The forger fills in something that <em>looks like</em> a number plate. For a holiday photo that&rsquo;s nice, as evidence it&rsquo;s worthless.</>,
          }]}
        />

        <Backlinks items={[{ label: "GANs for pictures", href: `${R}/pictures` }, { label: "One-hot tickets", href: "/learn/data-workflow/encoding-categoricals" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans/pictures", label: "GANs for pictures" }} next={{ href: "/learn/gans/without-pairs", label: "From horse to zebra" }} />
    </article>
  );
}
