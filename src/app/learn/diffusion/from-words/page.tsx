import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, Proof, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { WordTilesLab } from "@/components/labs/WordTilesLab";

export const metadata = {
  title: "From words to pictures — Manifold",
  description:
    "How a text-to-image model reads the prompt: a language network turns words into vectors, and cross-attention lets each place in the picture look at the words. Which word goes where, why counting and spelling go wrong, and the whole machine in five parts.",
};

const VIOLET = "var(--c-dimred)";
const R = "/learn/diffusion";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const codeCross = `import numpy as np

words = ["a", "red", "ball", "on", "grass"]
# What each word offers, what each place in the picture asks for. Made up here, learned in reality.
keys   = np.array([[0, 0, 0], [2, 0, 0], [3, 1, 0], [0, 0.5, 0.5], [0, 0, 3]], float)
values = np.array([[0, 0, 0], [1, 0, 0], [0.8, 0.1, 0.1], [0, 0, 0], [0, 1, 0]], float)      # a colour: red, green, blue
places = {"middle": [1.5, 0.5, 0], "top left": [0.1, 0.4, 0.2], "bottom": [0, 0.2, 1.6]}

for name, query in places.items():
    score = keys @ np.array(query) / np.sqrt(3)
    look = np.exp(score) / np.exp(score).sum()
    print(f"{name:9}", " ".join(f"{w} {v:4.0%}" for w, v in zip(words, look)), "  gets red, green, blue", (look @ values).round(2))`;
const outCross = `middle    a   4% red  21% ball  67% on   4% grass   4%   gets red, green, blue [0.75 0.1  0.07]
top left  a  16% red  18% ball  24% on  19% grass  23%   gets red, green, blue [0.37 0.25 0.02]
bottom    a   5% red   5% ball   5% on   8% grass  77%   gets red, green, blue [0.09 0.77 0.01]`;

export default function FromWordsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Diffusion & flows", "Core idea"]}
        title={<>From words to pictures</>}
        intro={<>&ldquo;A fox reading a newspaper on a park bench, in the rain.&rdquo; Nobody has a photo of that. How does a sentence get into a cloud of noise?</>}
      />

      <div className="lesson">
        <h2>First, the words become numbers</h2>
        <p>
          The sentence goes through a <strong>language network</strong> that&rsquo;s been finished for a long time. It delivers a vector for each word, and thanks to <Link href="/learn/attention-and-transformers" style={link}>attention</Link>, that vector already knows its neighbours: the <em>red</em> next to the <em>ball</em>. This network isn&rsquo;t trained any further. It has read billions of sentences, far more than there are pictures with a caption.
        </p>

        <h2>Then the picture asks the words</h2>
        <p>
          In the network that guesses the noise, there are extra layers. In them, <strong>each place in the picture</strong> asks a question, and the words answer. It&rsquo;s the same <Link href="/learn/attention-and-transformers/looking-across" style={link}>looking across</Link> as in a translator:
        </p>
        <MathBlock>{String.raw`\text{look} = \mathrm{softmax}\!\left(\frac{Q_{\text{picture}}\,K_{\text{words}}^{\top}}{\sqrt d}\right) V_{\text{words}}`}</MathBlock>
        <CodeBlock setup={""} fromScratch={codeCross} />
        <CodeOutput>{outCross}</CodeOutput>
        <p>The place in the middle looks at &ldquo;ball&rdquo; and &ldquo;red&rdquo; and becomes reddish. The one at the bottom looks at &ldquo;grass&rdquo; and becomes green. At the top left, nobody in particular is asked. So there, the model is free.</p>

        <PredictPrompt
          accent={VIOLET}
          prompt={<>You swap one word of the order, &ldquo;ball&rdquo; for &ldquo;cube&rdquo;, but keep the noise and <em>all the looks</em> from the first picture. What do you get?</>}
          options={["A completely new picture", "The same picture with a cube in place of the ball", "The same ball again"]}
          nudge="Locked in. In the lab, you can do just that."
        />

        <LabFrame
          accent={VIOLET}
          tryThis={<>Tap the words one after another. Which places look at them? Then swap a word and see what changes and what stays. Try the two colours: where does a red get to if two things ask for it?</>}
          insight={<>The looks decide <em>where</em>, and the words decide <em>what</em>. If you keep the looks and swap a word, the layout stays and only the thing changes. And because each place mixes its answer from several words, colours can leak: the pot asks for &ldquo;red&rdquo; as well, although only the ball should be red. The lab uses made-up looks, so that you can see the idea without a network of a billion weights.</>}
        >
          <WordTilesLab />
        </LabFrame>

        <h2>The whole machine</h2>
        <Facts
          head={["Part", "Job", "You know it from"]}
          rows={[
            ["1. language network", "words into vectors", <Link key="a" href="/learn/attention-and-transformers/which-one" style={link}>Transformers</Link>],
            ["2. noise in the small space", "the start, set by the seed", <Link key="b" href={`${R}/a-small-space`} style={link}>A small space</Link>],
            ["3. network that guesses the noise", "20 to 50 looks, each time with time and words", <Link key="c" href={`${R}/knowing-the-time`} style={link}>It knows the time</Link>],
            ["4. push towards the order", "two guesses, exaggerated", <Link key="d" href={`${R}/guidance`} style={link}>Guidance</Link>],
            ["5. decoder", "unfold the code into a picture", <Link key="e" href="/learn/autoencoders/cell-by-cell" style={link}>Autoencoders</Link>],
          ]}
        />
        <p>Five parts, and you&rsquo;ve seen each of them on its own. The model that paints a fox with a newspaper contains nothing else. Only more of it.</p>

        <h2>Why it can&rsquo;t count</h2>
        <ul>
          <li><strong>&ldquo;Exactly five apples.&rdquo;</strong> Every place asks for itself: is there an apple here? Nobody counts through. Captions on the web rarely count, either.</li>
          <li><strong>&ldquo;A red cube on a blue ball.&rdquo;</strong> Often it&rsquo;s the other way round. Whether the colour belongs to the right thing depends on whether the language network has tied them together firmly.</li>
          <li><strong>&ldquo;Without a hat.&rdquo;</strong> The word &ldquo;hat&rdquo; is there, and places look at it. For what you don&rsquo;t want, there&rsquo;s the <Link href={`${R}/guidance`} style={link}>negative prompt</Link>.</li>
          <li><strong>Writing.</strong> A tokeniser <Link href="/learn/text-as-numbers" style={link}>cuts words into pieces</Link> and hides the letters. Newer models have a second language network that sees each letter.</li>
        </ul>
        <p>Newer models read words and picture in <em>one</em> transformer in which everything looks at everything, words at the picture, too. That helps with all four, and solves none of them completely.</p>

        <h2>Where do the captions come from?</h2>
        <p>
          Pictures on the web are described badly: &ldquo;IMG_2034&rdquo; or &ldquo;buy now&rdquo;. So people let another network describe all the training pictures anew, in long and exact sentences. That improved obedience more than most changes to the network itself. It also explains why long, descriptive orders work better than keywords with such models: they look like what the model has read.
        </p>

        <Quiz
          accent={VIOLET}
          quick
          questions={[{
            q: <>At each of 30 steps, the U-Net or transformer runs once with your words and once without. How often does the language network run?</>,
            options: ["60 times", "Twice: once for your words and once for the empty order. The words don’t change on the way", "30 times"],
            answer: 1,
            explain: <>The word vectors are worked out at the beginning and used in all the steps. So a large language network hardly slows down the whole.</>,
          }]}
        />

        <Backlinks items={[{ label: "Looking across", href: "/learn/attention-and-transformers/looking-across" }, { label: "Which way? (reading and writing models)", href: "/learn/large-language-models/which-way" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/diffusion/a-small-space", label: "Working in a small space" }} next={{ href: "/learn/diffusion/fill-the-hole", label: "Fill the hole" }} />
    </article>
  );
}
