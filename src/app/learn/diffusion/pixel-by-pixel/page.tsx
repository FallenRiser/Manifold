import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Px from "@/data/more/onebyone.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { PixelByPixelLab } from "@/components/labs/PixelByPixelLab";

export const metadata = {
  title: "One pixel after another — Manifold",
  description:
    "Autoregressive picture models: every pixel is guessed from the ones before it. Live in your browser, with an exact chance for any picture, which finds foreign pictures and measures how much a digit really contains. And why it's slow.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
const D = Px as unknown as { levels: number; bits: Record<string, number>; "other pictures": Record<string, number>; noticed: number; "noticed upside down": number; made: { clear: number }; real: { clear: number }; "finished right": number };
const B = D.bits, O = D["other pictures"];

export default function PixelByPixelPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Practitioner"]}
        title={<>One pixel after another</>}
        intro={<>A language model writes one word after another, each one depending on all before. Why shouldn&rsquo;t a picture be written in the same way?</>}
      />

      <div className="lesson">
        <h2>A picture as a sentence</h2>
        <p>
          Put the 64 pixels of a digit in a row, from top left to bottom right. Each one has one of five shades. That&rsquo;s a sentence of 64 words with a vocabulary of five. And you know how to write sentences: guess the next word from the ones before, roll the dice, go on.
        </p>
        <MathBlock>{r`P(\text{picture}) = P(x_1)\cdot P(x_2 \mid x_1)\cdot P(x_3 \mid x_1, x_2)\cdots P(x_{64} \mid x_1, \dots, x_{63})`}</MathBlock>
        <p>
          That&rsquo;s not an approximation. Any probability can be taken apart like this. The network only has to learn the single factors, and each is a small question: what shade comes next?
        </p>
        <LabFrame
          accent={VIOLET}
          tryThis={<>Let it draw a few digits, and look at the chances while it does. Where is it certain, and where does it hesitate? Then give it the upper half of a 5 or a 9 and let it finish several times.</>}
          insight={<>It runs live in your browser: a network with about 17,000 weights, asked 64 times. At the edges it&rsquo;s certain, in the middle of a stroke as well. The interesting moments are where a stroke may turn. And what it has drawn, it can&rsquo;t take back.</>}
        >
          <PixelByPixelLab />
        </LabFrame>

        <h2>It knows exact chances</h2>
        <p>
          Here&rsquo;s what sets this family apart. Give it any picture, multiply the 64 chances, and you know exactly how likely it thinks this picture is. GANs can&rsquo;t say it at all, and VAEs and diffusion only give a <Link href="/learn/autoencoders/the-bound" style={link}>bound</Link>. We write it in bits: how many yes-or-no answers would you need to describe the picture?
        </p>
        <PredictPrompt
          accent={VIOLET}
          prompt={<>64 pixels with five shades each need {B["equal chances"].toFixed(0)} bits if you know nothing. How many does a digit need if you know all pixels before?</>}
          options={[`About ${Math.round(B["one after another"])}`, "About 120", "About 5"]}
          nudge="Locked in. The table has the steps in between."
        />
        <Facts
          head={["What you know", "Bits for one digit"]}
          nums={[1]}
          rows={[
            ["nothing", B["equal chances"].toFixed(0)],
            ["for each pixel, how often it has which shade", B["each pixel for itself"].toFixed(0)],
            [<strong key="a">all pixels before it</strong>, <strong key="b">{B["one after another"].toFixed(0)}</strong>],
          ]}
        />
        <p>
          So the relations between pixels are worth {Math.round(B["each pixel for itself"] - B["one after another"])} bits. And you can use the number: a file of digits could really be stored with {Math.round(B["one after another"])} bits each. That&rsquo;s how the best compressors work.
        </p>

        <h2>Spotting strangers</h2>
        <p>If you know how surprised it is by ordinary digits, you can tell when something doesn&rsquo;t belong:</p>
        <Facts
          head={["Pictures", "Bits on average"]}
          nums={[1]}
          rows={Object.entries(O).map(([k, v]) => [k, v.toFixed(0)])}
        />
        <p>
          Shuffled pixels stand out every time ({share(D.noticed)} are more surprising than 95 of 100 real digits). Digits that stand on their head are noticed in {share(D["noticed upside down"])} of cases. The ones that slip through are mostly 0, 1, 3 and 8. Turn the page round, and you&rsquo;ll see why.
        </p>

        <h2>The price: it&rsquo;s slow</h2>
        <p>
          64 pixels, 64 passes. A photo with a million pixels and three colours would need three million passes, one after the other. And as with words, a slip at the beginning is carried along. Our small network makes a clear digit in {share(D.made.clear)} of cases, and it finishes the lower half so that the digit stays the same in {share(D["finished right"])}.
        </p>
        <p>
          The way out is not to write pixels but <strong>pieces</strong>. Squeeze the picture into a small grid of codes from <Link href="/learn/autoencoders/a-fixed-list" style={link}>a fixed list</Link>, and let a transformer write those, a few hundred instead of millions. That&rsquo;s how language models can draw: text and picture codes stand in the same row.
        </p>
        <Callout color={VIOLET} title={<>Does the order matter?</>}>
          In theory not at all, any order gives the same probability. In practice yes. From top to bottom is easy to program, but a person would start with the large shapes. Newer models write a coarse picture first, then a finer one, and so on. It&rsquo;s faster and looks better.
        </Callout>

        <Quiz
          accent={VIOLET}
          questions={[
            { q: "What can this kind of model do that a GAN can’t?", options: ["Draw sharper pictures", "Say exactly how likely a given picture is", "Draw faster"], answer: 1, explain: "It multiplies the chances of all pixels. A GAN only has a forger that makes pictures. It has no number for a picture that you bring along." },
            { q: "A picture with 256 by 256 pixels in three colours. How many passes through the network?", options: ["256", "65,536", "196,608"], answer: 2, explain: "256 · 256 · 3 = 196,608 numbers, one after the other. That’s why people write codes for whole patches instead of single pixels." },
            { q: "Why isn’t it a problem in training that there are so many steps?", options: ["Training uses smaller pictures", "All pixels are known in training, so all guesses can be made at the same time", "Training takes just as long"], answer: 1, explain: "The pixels before are taken from the real picture, not from the network. It’s learning with the answer in hand, as with words. Only drawing has to go one by one." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "One job: the next word", href: "/learn/large-language-models" }, { label: "Learning with the answer in hand", href: "/learn/recurrent-networks/answer-in-hand" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/stretching", label: "Stretching a bell curve (normalising flows)" }} next={{ href: "/learn/diffusion/four-generators", label: "Four generators, one test" }} />
    </article>
  );
}
