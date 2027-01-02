import Link from "next/link";
import { M, MathBlock } from "@/components/Math";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { PredictPrompt } from "@/components/PredictPrompt";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import { PIXEL_SETUP } from "@/lib/runtimeSetup";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/convFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";

export const metadata = {
  title: "Sliding over text and sound — Manifold",
  description:
    "Convolution in one direction: windows over letters, words and sound waves, gaps between the weights to see further, and a direct comparison with a recurrent network on the same text. Faster, simpler, and how good?",
};

const AQUA = "var(--c-clustering)";
const R = "/learn/convolutional-networks";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
import seq from "@/data/seqFacts.json";

const L = facts.letters as unknown as Record<string, { mean: number; starts: number[]; size: number; seconds: number }>;
const S = seq.spaces as unknown as Record<string, number> & Record<string, { mean: number; size: number }>;
const codeRow = `rng = np.random.default_rng(0)
letters = "thisisnowhere"
vectors = {c: rng.normal(size=4) for c in "abcdefghijklmnopqrstuvwxyz"}
x = np.array([vectors[c] for c in letters])                # 13 letters, 4 numbers each

window = rng.normal(size=(5, 4))                           # sees 5 letters at a time
padded = np.pad(x, ((2, 2), (0, 0)))
answers = [(padded[t:t + 5] * window).sum() for t in range(len(letters))]
print("one answer for each letter:", len(answers))

def view(windows, gaps):
    return 1 + sum((k - 1) * g for k, g in zip(windows, gaps))
print("three layers of 5 letters, no gaps:       a unit sees", view([5, 5, 5], [1, 1, 1]), "letters")
print("the same with gaps of 1, 2 and 4:         a unit sees", view([5, 5, 5], [1, 2, 4]), "letters")
print("ten layers of 2 with gaps 1, 2, 4 .. 512: a unit sees", view([2] * 10, [2 ** i for i in range(10)]), "steps")`;
const outRow = `one answer for each letter: 13
three layers of 5 letters, no gaps:       a unit sees 13 letters
the same with gaps of 1, 2 and 4:         a unit sees 29 letters
ten layers of 2 with gaps 1, 2, 4 .. 512: a unit sees 1024 steps`;

export default function TextAndSoundPage() {
  return (
    <article>
      <LessonHeader
        chips={["Convolutional networks", "Practitioner"]}
        title={<>Sliding over text and sound</>}
        intro={<>A window can slide over anything whose neighbours belong together. Letters, for example. Remember the text without spaces, and the network that read it from both sides?</>}
      />

      <div className="lesson">
        <h2>One direction instead of two</h2>
        <p>
          A picture has rows and columns. A text, a melody or a heartbeat has only <em>before</em> and <em>after</em>. So the window slides in one direction. Each letter or each moment is a row of numbers, and the window sees a few of them at a time, through all numbers at once.
        </p>
        <MathBlock>{String.raw`\text{map}[t] = \sum_{j=-2}^{2} w_j\cdot x_{t+j} \qquad (\text{each } x_t \text{ and } w_j \text{ is a row of numbers})`}</MathBlock>
        <p>The two promises hold here as well. Letters that lie close together make a word, and a word ending looks the same at the beginning and at the end of a text.</p>

        <h2>An old job with a new tool</h2>
        <p>
          In the track on recurrent networks, a <Link href="/learn/recurrent-networks/both-ways" style={link}>pair of GRUs</Link> put the spaces back into a text without spaces. It read from both sides, letter by letter. To decide whether a word ends here, how far do you really have to look? A few letters to each side, probably. That sounds like a window.
        </p>

        <PredictPrompt
          accent={AQUA}
          prompt={<>A network of three layers that sees 13 letters, with about as many weights as the GRUs. Who puts more spaces in the right place?</>}
          options={["The GRUs, they see the whole text", "The windows, clearly", "They’re about level"]}
          nudge="Locked in. The same text, the same test."
        />

        <Facts
          head={["Network", "A unit sees", "Weights", "F1"]}
          nums={[2, 3]}
          rows={[
            ["windows, one layer", "5 letters", big(L["view 5"].size), share(L["view 5"].mean, 1)],
            ["windows, two layers", "9 letters", big(L["view 9"].size), share(L["view 9"].mean, 1)],
            ["windows, three layers", "13 letters", big(L["view 13"].size), share(L["view 13"].mean, 1)],
            ["windows with gaps, three layers", "29 letters", big(L["view 29, with gaps"].size), share(L["view 29, with gaps"].mean, 1)],
            ["two GRUs, both ways", "everything", big(S.both.size), share(S.both.mean, 1)],
            ["a list of words, no network", "whole words", "–", share(S["word list"], 1)],
          ]}
        />
        <p>
          About level, with the GRUs one point ahead: {share(L["view 13"].mean, 1)} against {share(S.both.mean, 1)}, with nearly the same number of weights. The starts hardly differ, so that point is real. Seeing further didn&rsquo;t help. With gaps, the windows see 29 letters and get worse, {share(L["view 29, with gaps"].mean, 1)}. Six letters to each side seem to be enough. And the list of words beats every network, with {share(S["word list"], 1)}: knowing the words matters more than the kind of network. What the windows win is speed, because every letter can be worked out at the same time, not one after the other.
        </p>

        <h2>Gaps, to see further</h2>
        <p>
          How do you see a thousand steps back without a thousand weights? Leave gaps in the window. The first layer looks at neighbours, the second at every second result, the third at every fourth. Each layer <strong>doubles</strong> the reach. This is called <strong>dilation</strong>.
        </p>
        <CodeBlock setup={PIXEL_SETUP} fromScratch={codeRow} />
        <CodeOutput>{outRow}</CodeOutput>
        <p>
          Ten small layers see 1,024 steps. In 2016, a network built like this, <strong>WaveNet</strong>, made the first computer voice that really sounded human, 16,000 values for each second. So that it can <em>make</em> sound, no window may look ahead: all weights lie on the left. You know that as the <Link href="/learn/attention-and-transformers/no-peeking" style={link}>cover</Link>.
        </p>

        <h2>Sound as a picture</h2>
        <p>
          There&rsquo;s a second way for sound. Work out for each short moment how much of each pitch is in it, low ones at the bottom and high ones at the top. That gives a picture, a <em>spectrogram</em>, and then all the tools of this track work. Only one of the promises is weaker here. If you move the picture sideways, the same sound comes later. If you move it <em>upwards</em>, it&rsquo;s another pitch, and that may be another meaning.
        </p>

        <Facts
          head={["", "Windows", "Recurrent", "Attention"]}
          rows={[["Sees", "as far as it was built to", "everything, through one note", "everything, directly"], ["Works side by side", "yes", "no", "yes"], ["Good at", "local patterns, sound, sensors", "endless streams, tiny devices", "clues that lie anywhere"], ["Weak at", "anything beyond its view", "finding distant clues", "little data, very long texts"]]}
        />

        <Quiz
          accent={AQUA}
          quick
          questions={[{
            q: <>Can a network of windows solve &ldquo;the dog near the cats behind the kings runs&rdquo;, at every distance?</>,
            options: ["Yes, with enough training", "Only as far as its view reaches", "No, never"],
            answer: 1,
            explain: <>If a unit at the end sees 13 words, the subject may be at most 12 words back. Beyond that, it isn&rsquo;t hard for this network, it&rsquo;s impossible. A recurrent network has no such border.</>,
          }]}
        />

        <Backlinks items={[{ label: "Reading both ways", href: "/learn/recurrent-networks/both-ways" }, { label: "Cheaper attention", href: "/learn/attention-and-transformers/cheaper" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/convolutional-networks/few-pictures", label: "Very few pictures" }} next={{ href: "/learn/convolutional-networks/moving-pictures", label: "Moving pictures" }} />
    </article>
  );
}
