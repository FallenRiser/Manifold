import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/seeFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Naming things it never trained on — Manifold",
  description:
    "Zero-shot classification: write a sentence for each label and pick the closest. How far it carries with combinations that never occurred in training, how much the wording matters, measured, and where it quietly fails.",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/seeing-more";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type W = { "which digit": number; "which corner": number; "the whole sentence of 80": number };
const Q = facts.words as unknown as { "pairs it knows": W; "pairs it has never seen": W; wording: Record<string, number>; "left or right, words in a bag": { mean: number }; "left or right, words in order": { mean: number } };
const codeZero = `import numpy as np

# Arrows as a CLIP-like model might give them: picture and sentences in the same space
picture = np.array([0.62, 0.55, 0.10, 0.55])
sentences = {
    "a photo of a ripe tomato":   [0.70, 0.50, 0.05, 0.40],
    "a photo of an unripe tomato": [0.70, 0.10, 0.60, 0.40],
    "a photo of a red ball":      [0.05, 0.75, 0.05, 0.60],
}
unit = lambda v: np.array(v) / np.linalg.norm(v)
def ask(names):
    alike = np.array([unit(sentences[n]) @ unit(picture) for n in names])
    p = np.exp(100 * (alike - alike.max())); p /= p.sum()
    for n, a, q in zip(names, alike, p): print(f"   {n:28} alike {a:.3f}   chance {q:.0%}")
print("three choices:"); ask(list(sentences))
print("without the right one:"); ask(list(sentences)[1:])`;
const outZero = `three choices:
   a photo of a ripe tomato     alike 0.983   chance 100%
   a photo of an unripe tomato  alike 0.762   chance 0%
   a photo of a red ball        alike 0.809   chance 0%
without the right one:
   a photo of an unripe tomato  alike 0.762   chance 1%
   a photo of a red ball        alike 0.809   chance 99%`;

export default function NeverTrainedOnPage() {
  return (
    <article>
      <LessonHeader
        chips={["Seeing more than a label", "Core idea"]}
        title={<>Naming things it never trained on</>}
        intro={<>You want to sort pictures into &ldquo;ripe&rdquo; and &ldquo;unripe&rdquo;. You have no training data. But you have a sentence for each.</>}
      />

      <div className="lesson">
        <h2>Sentences instead of a last layer</h2>
        <p>
          An ordinary classifier has a last layer with one row of weights for each label. For a new label, you need examples and new training. With <Link href={`${R}/pictures-and-words`} style={link}>pictures and words in one space</Link>, it&rsquo;s easier. Write a sentence for each label, turn it into an arrow, and look at which one the picture is closest to. The sentences <em>are</em> the last layer.
        </p>
        <CodeBlock setup={""} fromScratch={codeZero} />
        <CodeOutput>{outZero}</CodeOutput>
        <p>This is called <strong>zero-shot</strong>: not a single example. Look at the second list, too. It has to choose from what you offer, and it sounds just as certain when the right answer isn&rsquo;t among them.</p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>In training, the miniature never saw a 4 at the bottom left, but fours elsewhere and other digits at the bottom left. Does it recognise the new combination?</>}
          options={["Mostly, because it learned “four” and “bottom left” separately", "Exactly as well as the known ones", "Hardly ever"]}
          nudge="Locked in. I left out ten such pairs, one for each digit."
        />

        <h2>New combinations</h2>
        <Facts
          head={["", "Which digit?", "Which corner?", "The whole sentence, 1 of 80"]}
          nums={[1, 2, 3]}
          rows={(["pairs it knows", "pairs it has never seen"] as const).map((k) => [k, share(Q[k]["which digit"]), share(Q[k]["which corner"]), share(Q[k]["the whole sentence of 80"])])}
        />
        <p>
          I had expected something else. It still names the corner in nine of ten cases, but the digit in only 16%, and the whole sentence practically never. It <strong>didn&rsquo;t</strong> learn &ldquo;four&rdquo; and &ldquo;bottom left&rdquo; as two separate things. In training, there were only 70 different sentences, and it was enough to tell those 70 apart. For a 4 at the bottom left, it picks the most similar thing that it knows from that corner.
        </p>
        <p>
          Large models have seen hundreds of millions of different captions. There, learning whole sentences by heart no longer pays, and putting pieces together does. So they manage new combinations much better, an astronaut on a horse, for example. But the fault hasn&rsquo;t gone, it&rsquo;s only rarer: with a horse on an astronaut, many still give you the astronaut on the horse. <strong>&ldquo;Zero-shot&rdquo; means that no example was labelled. It doesn&rsquo;t mean that nothing similar was seen.</strong>
        </p>

        <h2>The wording counts</h2>
        <p>The same pictures, the same network, the same question. Only the sentence is phrased differently:</p>
        <Facts
          head={["The sentence for each digit", "Right"]}
          nums={[1]}
          rows={Object.entries(Q.wording).map(([k, v]) => [`“${k}”`, share(v)])}
        />
        <p>
          Here, the wording makes little difference, 92 to 95%. The complete sentence from above, exactly as in training, was best with 98.5%. For large models, people therefore write &ldquo;a photo of a dog&rdquo; instead of &ldquo;dog&rdquo;, because that&rsquo;s how captions sound. Better still: form the mean of the arrows of many phrasings. And if you compare wordings, do so on separate data. Otherwise you&rsquo;re <Link href="/learn/model-selection" style={link}>tuning on the test</Link>.
        </p>

        <h2>Where it&rsquo;s strong, and where it isn&rsquo;t</h2>
        <Facts
          head={["Strong", "Weak"]}
          rows={[
            ["everyday things with many captions", "special fields: X-rays, circuit boards"],
            ["searching pictures by sentence", "counting, left and right, “without”"],
            ["sorting roughly, today, without labels", "fine differences between similar kinds"],
            ["sketches, cartoons, odd light", "writing in the picture: a note saying “iPod” on an apple can win"],
          ]}
        />
        <p>With a few hundred labels, a simple straight classifier on top of the picture arrows is mostly better than any sentence. So start with sentences, and collect labels meanwhile.</p>

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>You ask &ldquo;a photo of a cat&rdquo; against &ldquo;a photo of a dog&rdquo; for a picture of a toaster. The model says: cat, 83%. What do you do so that this doesn&rsquo;t happen?</>,
            options: ["Use a larger model", "Offer a third sentence such as “a photo of something else”, and look at how alike the best one really is", "Nothing, 83% is high"],
            answer: 1,
            explain: <>The percentages only compare the choices with each other. Whether <em>any</em> of them fits is shown by the raw number before that. Set a lower limit for it, measured on pictures of your own.</>,
          }]}
        />

        <Backlinks items={[{ label: "Examples in the prompt", href: "/learn/large-language-models/examples-in-the-prompt" }, { label: "Pictures and words together", href: `${R}/pictures-and-words` }]} />
      </div>

      <PrevNext prev={{ href: "/learn/seeing-more/pictures-and-words", label: "Pictures and words together (CLIP)" }} next={{ href: "/learn/seeing-more/see-and-talk", label: "Models that see and talk" }} />
    </article>
  );
}
