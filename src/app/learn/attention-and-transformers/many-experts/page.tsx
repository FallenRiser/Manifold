import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { Facts } from "@/components/textDraw";
import { ExpertsLab } from "@/components/labs/ExpertsLab";

export const metadata = {
  title: "Many experts, few at work — Manifold",
  description:
    "Mixture of experts: many second halves in one layer and a small doorkeeper that sends each word to a few of them. How a model can have a trillion weights and use a fraction, what goes wrong with lazy experts, and what 'number of parameters' no longer tells you.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/attention-and-transformers";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function ManyExpertsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Attention & transformers", "Practitioner"]}
        title={<>Many experts, few at work</>}
        intro={<>A hospital has two hundred doctors, and you see two of them. The building is huge, your visit is short. Some of the largest language models are built like that.</>}
      />

      <div className="lesson">
        <h2>Large or fast?</h2>
        <p>
          A model with more weights can know more. But every weight is used for every word, so it&rsquo;s also slower and more expensive, in the same proportion. Does it have to be? For a comma, does the model need everything that it knows about medicine?
        </p>
        <p>
          The <Link href={`${R}/the-other-half`} style={link}>second half</Link> of a block, the small network, holds most of the weights. Replace it by <strong>many</strong> such networks side by side, the <em>experts</em>, and put a doorkeeper in front. For each word, the doorkeeper gives every expert a score, picks the best two or so, and only those get to work:
        </p>
        <MathBlock>{String.raw`\text{output} = \sum_{i\,\in\,\text{best } k} \operatorname{softmax}(\text{scores of the best } k)_i\cdot \text{expert}_i(x)`}</MathBlock>
        <p>That&rsquo;s called a <strong>mixture of experts</strong>. The doorkeeper is nothing but one more table, and it&rsquo;s trained together with everything else.</p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>A layer has 6 experts and asks 2 for each word. Compared with one expert alone: how much more memory does it need, and how much more work for each word?</>}
          options={["6 times the memory, 6 times the work", "6 times the memory, twice the work", "Twice the memory, twice the work"]}
          nudge="Locked in. The lab shows both numbers."
        />

        <LabFrame
          accent={BLUE}
          tryThis={<>Click through the words and see who&rsquo;s asked. Then look at the busiest and the laziest expert. What happens to the two if only one expert is asked for each word? And if all six are?</>}
          insight={<>With two experts for each word, a third of the 12.6 million weights is at work, and the rest is asleep. But the work isn&rsquo;t shared out evenly: some experts get many words and others hardly any. An expert that&rsquo;s never asked never learns anything, so it stays bad, and so it&rsquo;s never asked.</>}
        >
          <ExpertsLab />
        </LabFrame>

        <h2>The lazy expert</h2>
        <p>
          That last point is the central difficulty. At the start, one expert is better by chance. It gets more words, learns more, gets even better. In the end, one does everything and the others are dead weight. So during training, a little is added to the loss that punishes uneven work. Or experts are given a limit: whoever is full passes the word on.
        </p>

        <h2>What do they specialise in?</h2>
        <p>
          The names in the lab (&ldquo;numbers&rdquo;, &ldquo;verbs&rdquo;) are made up to help you see the idea. In trained models, experts seldom specialise in subjects like medicine or law. They tend to specialise in something shallow: punctuation, certain endings, the first word of a line. Nobody tells them what to be good at.
        </p>

        <h2>Read the size of a model with care</h2>
        <Facts
          head={["", "Ordinary model", "Mixture of experts"]}
          rows={[["Weights it has", "all of them", "decides about memory"], ["Weights that work on one word", "the same", "a fraction. Decides about speed"], ["Good when", "it has to fit into little memory", "there’s a lot of memory and many readers"], ["Hard part", "–", "even work, and sending words between computers"]]}
        />
        <p>
          So &ldquo;a trillion parameters&rdquo; doesn&rsquo;t say how fast a model is, and two models with the same number may differ tenfold in what they cost. Ask for both numbers: all weights, and active weights.
        </p>

        <Quiz
          accent={BLUE}
          quick
          questions={[{
            q: <>You want to run a language model on your laptop, which has little memory. Ordinary or mixture, both with the same number of <em>active</em> weights?</>,
            options: ["The mixture, it’s faster", "The ordinary one, the mixture wouldn’t fit", "No difference"],
            answer: 1,
            explain: <>With the same active weights, they&rsquo;re equally fast, and the mixture is probably better. But all its sleeping experts have to lie in memory as well, because the next word may need any of them.</>,
          }]}
        />

        <Backlinks items={[{ label: "The other half", href: `${R}/the-other-half` }, { label: "Many trees, one vote", href: "/learn/random-forests" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/attention-and-transformers/fewer-keys", label: "Fewer keys, same questions" }} next={{ href: "/learn/attention-and-transformers/recurrence-returns", label: "Recurrence returns" }} />
    </article>
  );
}
