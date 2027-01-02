import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/diffFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { HiddenMarkLab } from "@/components/labs/HiddenMarkLab";

export const metadata = {
  title: "Fakes, ownership and marks — Manifold",
  description:
    "What picture generators mean for trust and for artists: memorised training pictures, measured with 40, 200 and 1,200 examples, invisible watermarks and what destroys them, why detectors of fakes fail, and signed origins as the more solid way.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const Q = facts.copies as unknown as Record<string, { copies: number }>;
const W = facts.mark as unknown as { strength: number[]; found: Record<string, number[]> };
const codeMark = `import numpy as np

rng = np.random.default_rng(0)
side = 64                                                    # a grey picture, 64 by 64
y, x = np.mgrid[0:side, 0:side] / side
picture = np.clip(0.5 + 0.3 * np.sin(6 * x) * np.cos(5 * y) + 0.05 * rng.normal(size=(side, side)), 0, 1)
secret = rng.choice([-1.0, 1.0], size=(side, side))          # only the owner knows this pattern

def score(p):                                                # compare with the pattern; without a mark: about 0, give or take 1
    d = p - p.mean()
    return (d * secret).sum() / np.sqrt((d ** 2).sum())

marked = np.clip(picture + 0.02 * secret, 0, 1)              # 2% of the brightness: nobody sees it
print(f"plain {score(picture):.1f},  marked {score(marked):.1f}   (over 4 is practically proof)")
print(f"with noise {score(marked + 0.05 * rng.normal(size=marked.shape)):.1f}")
print(f"cut out a quarter, place known {(lambda d, s: (d * s).sum() / np.sqrt((d ** 2).sum()))(marked[:32, :32] - marked[:32, :32].mean(), secret[:32, :32]):.1f}")
print(f"moved by one pixel {score(np.roll(marked, 1, axis=1)):.1f}")
blur = sum(np.roll(np.roll(marked, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1)) / 9
print(f"blurred slightly {score(blur):.1f}")`;
const outMark = `plain 0.6,  marked 8.7   (over 4 is practically proof)
with noise 8.5
cut out a quarter, place known 5.8
moved by one pixel 0.3
blurred slightly 1.5`;

export default function FakesAndMarksPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>Fakes, ownership and marks</>}
        intro={<>A picture used to be a kind of proof. Now anyone can order one. What can you do technically, what can&rsquo;t you do, and what do the models carry over from the people whose pictures they&rsquo;ve seen?</>}
      />

      <div className="lesson">
        <h2>Did it learn, or did it copy?</h2>
        <p>
          A generator should make something new. Does it? I trained the same diffusion model with 1,200, with 200 and with only 40 digits, for equally long. Then I looked at how many of 1,000 made-up digits are a <strong>copy</strong>: three times as close to one training picture as to the next one.
        </p>
        <Facts
          head={["Trained on", "Copies among the made-up ones"]}
          nums={[1]}
          rows={[["40 digits", share(Q["40"].copies)], ["200 digits", share(Q["200"].copies)], ["1,200 digits", share(Q["1200"].copies)], ["for comparison: real digits it has never seen", share(Q["real new digits"].copies)]]}
        />
        <p>
          With 40 digits, a third of what it makes is a copy. With 200, it&rsquo;s {share(Q["200"].copies, 1)}, and with 1,200, none at all. It&rsquo;s the same network, trained for equally long. What decides is how many pictures it would have to remember. With few, remembering them is the easiest way to a small loss.
        </p>
        <p>
          In large models, there&rsquo;s the same effect with single pictures. If a photo turned up in the training data a hundred times, a model can bring it back nearly unchanged. So people sort out duplicates before training. That&rsquo;s good for quality, and it&rsquo;s the most effective protection against copying.
        </p>

        <h2>Whose style is it?</h2>
        <p>
          Beyond copying, there&rsquo;s a question that no measurement answers. The models learned from the pictures of people who weren&rsquo;t asked. Whether that&rsquo;s allowed is being decided by courts and parliaments, differently from country to country, and it&rsquo;s changing. Three things are in your own hands, though: know where your training data comes from, respect it when somebody opts out, and don&rsquo;t build a tool whose purpose is to replace one particular living artist.
        </p>

        <h2>An invisible mark</h2>
        <p>
          The provider of a generator can hide a pattern in every picture: some pixels a touch brighter, others a touch darker, by a secret plan. You see nothing. Whoever knows the plan lays it over the picture and adds up. Without a mark, plus and minus cancel out. With one, they <Link href="/learn/statistical-inference" style={link}>add up</Link>.
        </p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>A picture with such a mark gets moved by a single pixel. Nobody would notice. Is the mark still found?</>}
          options={["Yes, one pixel makes no difference", "Hardly: the pattern no longer lies on top of itself", "Only if the picture is large"]}
          nudge="Locked in. The lab has measured five cases."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Turn the strength up until all the marks are found in the untouched pictures. Can you see the mark by then? Then go through what people do to pictures. What survives, and what doesn&rsquo;t?</>}
          insight={<>In the untouched pictures, half the marks are found at a strength of 0.1, and nearly all at 0.2. That&rsquo;s a fifth of the full brightness, which on 64 pixels is no longer invisible. Saving with 8 shades of grey, and a little noise, hardly hurt it ({share(W.found["saved with 8 shades of grey"][4])} and {share(W.found["with some noise"][4])} at 0.2). Blurring nearly wipes it out ({share(W.found.blurred[4])}), and moving it by one pixel wipes it out completely: {share(W.found["moved by one pixel"][4])}, at every strength.</>}
        >
          <HiddenMarkLab />
        </LabFrame>

        <CodeBlock setup={""} fromScratch={codeMark} />
        <CodeOutput>{outMark}</CodeOutput>
        <p>With 4,096 pixels instead of 64, a much fainter pattern is enough, because small signs add up. But the weak spot is the same. So real marks aren&rsquo;t put on single pixels. They&rsquo;re laid into broad, soft patterns or into the starting noise, and a network is trained to find them again even after cutting, shrinking and compressing. That makes them much tougher. Not indestructible, though.</p>

        <h2>Can&rsquo;t you simply recognise fakes?</h2>
        <p>
          There are networks that are supposed to do that. On pictures from generators they know, they do well. On those from the next generator, much worse. And a <Link href="/learn/evaluation" style={link}>false alarm</Link> is bitter here: if 2% of real photos count as fake, then an honest photographer is called a liar once in fifty pictures. Treat the answer of such a program as a hint, never as proof.
        </p>

        <h2>Proving what&rsquo;s real</h2>
        <p>
          The more solid way goes the other way round. Don&rsquo;t look for what&rsquo;s fake, <strong>prove what&rsquo;s real</strong>. The camera signs the picture at the moment it&rsquo;s taken, and each program that changes it adds a signed note. That&rsquo;s an open standard called <em>content credentials</em>. A missing signature proves nothing, of course. But a valid one is worth something.
        </p>
        <Facts
          head={["Means", "What it can do", "What it can’t"]}
          rows={[
            ["invisible mark", "find your own generator’s pictures again", "say anything about other generators"],
            ["detector", "give a hint, sort roughly", "prove anything, keep up with new models"],
            ["signed origin", "prove where a picture comes from", "help when the note was cut off"],
            ["asking the source", "nearly everything", "be done automatically"],
          ]}
        />

        <h2>If you put one into the world yourself</h2>
        <ul>
          <li>Label made-up pictures as made up, visibly. In many places, that&rsquo;s the law by now.</li>
          <li>No real people without their consent. Not even as a joke.</li>
          <li>Block what must never come out, in the order <em>and</em> in the finished picture. Two filters see more than one.</li>
          <li>Look at whom your model paints when you say &ldquo;a doctor&rdquo; or &ldquo;a cleaner&rdquo;. It exaggerates what was frequent in the data, and the <Link href={`${R}/guidance`} style={link}>push towards the order</Link> exaggerates it further.</li>
        </ul>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>A newspaper wants to use a detector to check readers&rsquo; photos. It finds 90% of the fakes and calls 5% of the real ones fake. One photo in 100 is fake. How likely is a photo fake if it&rsquo;s been reported?</>,
            options: ["90%", "About 15%", "About 50%"],
            answer: 1,
            explain: <>Of 10,000 photos, 100 are fake and 90 of those get found. Of the 9,900 real ones, 495 get reported. So 90 of 585, that&rsquo;s 15%. <Link href="/learn/math-foundations/bayes" style={link}>Bayes</Link> once again.</>,
          }]}
        />

        <Backlinks items={[{ label: "Already seen", href: "/learn/large-language-models/already-seen" }, { label: "Too good to be true", href: "/learn/gans/too-good" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/four-generators", label: "Four generators, one test" }} next={{ href: "/learn/diffusion/playbook", label: "The generative playbook" }} />
    </article>
  );
}
