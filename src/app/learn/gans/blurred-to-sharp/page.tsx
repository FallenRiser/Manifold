import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import Sh from "@/data/more/sharp.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { DecisionPoint } from "@/components/DecisionPoint";
import { SharpenLab } from "@/components/labs/SharpenLab";

export const metadata = {
  title: "From blurred to sharp — Manifold",
  description:
    "Pairs of pictures for a GAN: why a network trained on the average miss answers in grey, what a detective adds, and why the sharper picture is further from the truth. Super-resolution and pix2pix on small digits.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/gans";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type Q = { off: number; contrast: number; clear: number; noticed: number };
const D = Sh as unknown as { ways: Record<string, Q> };
const up = D.ways["just enlarged"], mean = D.ways["trained on the average miss"], gan = D.ways["with a detective"];

export default function BlurredToSharpPage() {
  return (
    <article>
      <LessonHeader
        chips={["GANs", "Practitioner"]}
        title={<>From blurred to sharp</>}
        intro={<>In a film, somebody says &ldquo;enhance&rdquo;, and the blurred number plate becomes readable. Networks can do that today. The only trouble is that the number may be wrong.</>}
      />

      <div className="lesson">
        <h2>One question, many right answers</h2>
        <p>
          Shrink a digit from 8 by 8 pixels to 2 by 2. Four grey squares are left. Now go back: which digit was it, and where exactly did the strokes run? Dozens of digits have the same four squares. So there isn&rsquo;t <em>one</em> right answer, there are many.
        </p>
        <p>
          We have pairs, small and large, as many as we like. So train a network on them, and let it make the average miss small. What will it do when several answers are possible?
        </p>
        <PredictPrompt
          accent={VIOLET}
          prompt={<>At some pixel, half of the possible digits are white and the other half black. The network is punished by the squared miss. What does it say?</>}
          options={["White", "Black", "Grey"]}
          nudge="Locked in. Look at “smallest miss” in the lab."
        />
        <LabFrame
          accent={VIOLET}
          tryThis={<>Go through the ten digits with &ldquo;smallest miss&rdquo;. Where is it grey? Then switch to the detective. Which one looks more real? And which one is closer to what it was?</>}
          insight={<>Punished by the miss, the network answers in grey wherever it isn&rsquo;t sure. Its contrast is only {share(mean.contrast)} of that of real digits. With a detective it&rsquo;s {share(gan.contrast)}. But pixel by pixel, the sharp one is further from the truth: {gan.off.toFixed(2)} against {mean.off.toFixed(2)}.</>}
        >
          <SharpenLab />
        </LabFrame>

        <h2>Why grey is the best answer</h2>
        <p>
          If you say white and it&rsquo;s black, you&rsquo;re off by 1. If you say black and it&rsquo;s white, too. Say grey, and you&rsquo;re off by one half every time. Squared, that&rsquo;s 0.25 instead of 0 or 1, so on average 0.25 against 0.5. Grey wins, although it&rsquo;s the only answer that&rsquo;s <em>never</em> right.
        </p>
        <p>
          You know this from <Link href="/learn/evaluation/the-guess-each-error-wants" style={link}>the guess each error wants</Link>: squared error asks for the average. And the average of many sharp pictures is a blurred one.
        </p>

        <h2>What the detective says</h2>
        <p>
          The detective gets the small picture <em>and</em> a large one, and decides: does this look like a real pair? Grey gives a forgery away at once, because real digits aren&rsquo;t grey. So the forger has to pick one of the many right answers and stick to it.
        </p>
        <p>That gives a loss with two parts, and you choose how to mix them:</p>
        <ul>
          <li><strong>Stay close.</strong> The average miss keeps it from inventing something that doesn&rsquo;t fit the small picture.</li>
          <li><strong>Look real.</strong> The detective keeps it from hiding in grey.</li>
        </ul>
        <p>
          This recipe works for any task with pairs: sketch to photo, map to satellite picture, black and white to colour, day to night. It&rsquo;s known as <strong>pix2pix</strong>. If you only have two heaps without pairs, you need the <Link href={`${R}/without-pairs`} style={link}>way there and back</Link>.
        </p>

        <h2>The numbers</h2>
        <Facts
          head={["From 2 × 2 to 8 × 8", "Off, pixel by pixel", "Contrast", "Clearly a digit"]}
          nums={[1, 2, 3]}
          rows={[["just enlarged", up.off.toFixed(2), share(up.contrast), share(up.clear)], ["smallest miss", mean.off.toFixed(2), share(mean.contrast), share(mean.clear)], ["with a detective", gan.off.toFixed(2), share(gan.contrast), share(gan.clear)]]}
        />
        <p>
          My small forger isn&rsquo;t a master. A fresh detective, trained afterwards, still notices {share(gan.noticed)} of its pictures. But you can see the exchange clearly: more contrast, a few more clear digits, and a larger miss.
        </p>
        <p>
          I also tried it the easy way, from 4 by 4 pixels to 8 by 8. There, the network with the smallest miss was better in every respect. Four times as many pixels leave little open, and where nothing is open, nobody has to make up anything.
        </p>

        <Callout color={VIOLET} title={<>Sharp isn&rsquo;t the same as true</>}>
          The sharp picture shows <em>a</em> digit that fits, not <em>the</em> digit. For a holiday photo that&rsquo;s fine. For a number plate, a face in a police file or a shadow in an X-ray, it&rsquo;s dangerous, because the picture looks more certain than anybody can be. There, show the blurred one, or show several sharp ones that disagree.
        </Callout>

        <DecisionPoint
          question={<>A hospital wants sharper pictures from a quicker, coarser scan. Doctors will look for small tumours in them. What do you deliver?</>}
          options={[
            { label: "The version with the smallest miss, and mark where it’s unsure", verdict: "best", response: <>Yes. Soft spots say &ldquo;we don&rsquo;t know&rdquo;. A doctor can order a proper scan of that place.</> },
            { label: "The version with a detective, it looks best", verdict: "miss", response: <>It might draw healthy tissue where there was a tumour, or the other way round, and it would look perfectly real.</> },
            { label: "Neither, enlarge the coarse scan only", verdict: "close", response: <>Safe, but you&rsquo;d throw away what the network has rightly learned. The smallest miss is clearly closer to the truth than a plain enlargement.</> },
          ]}
        />

        <Quiz
          accent={VIOLET}
          questions={[
            { q: "Why does a network trained on squared error give blurred pictures?", options: ["It’s too small", "Several sharp answers are possible, and their average has the smallest miss", "Squared error can’t be computed for pictures"], answer: 1, explain: "The best single answer under squared error is the average of all possible ones. Averages of sharp edges in slightly different places are soft." },
            { q: "What does the detective get to see in pix2pix?", options: ["Only the finished picture", "The input and the picture, to judge whether they belong together", "Only the input"], answer: 1, explain: "Otherwise the forger could draw any realistic picture, whatever the input was. The pair must fit." },
            { q: "The version with a detective has the larger miss. Is it therefore worse?", options: ["Yes, always", "It depends on the use: more real, but less true", "No, the miss doesn’t matter"], answer: 1, explain: "For looking at, it may be better. For measuring or proving anything, the invented details are harmful." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "Why it's blurry (VAEs)", href: "/learn/autoencoders/why-blurry" }, { label: "Making pictures bigger again", href: "/learn/seeing-more/bigger-again" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/gans/without-pairs", label: "From horse to zebra" }} next={{ href: "/learn/gans/scoring", label: "Scoring made-up pictures" }} />
    </article>
  );
}
